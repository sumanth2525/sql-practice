/**
 * Generate SQL practice questions based on keywords from sql-keywords.txt
 * This script reads keywords and generates questions for each keyword/topic
 * 
 * Usage:
 *   node scripts/generate-questions-from-keywords.js --keyword "JOIN" --count 3
 *   node scripts/generate-questions-from-keywords.js --file database/sql-keywords.txt --difficulty Intermediate
 *   node scripts/generate-questions-from-keywords.js --category "JOIN KEYWORDS" --count 5
 */

require('dotenv').config({ path: '../.env' });
const fs = require('fs');
const path = require('path');
const { generateQuestion } = require('../src/services/aiService');
const { getPool, sql } = require('../src/config/database');
const { getTopicsByDifficulty } = require('../src/config/topics');

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 && args[index + 1] ? args[index + 1] : null;
};

const keyword = getArg('keyword');
const keywordFile = getArg('file') || path.join(__dirname, '../../database/sql-keywords.txt');
const category = getArg('category');
const difficulty = getArg('difficulty') || 'Intermediate';
const count = parseInt(getArg('count') || '1');

/**
 * Parse keywords from file
 */
function parseKeywordsFromFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const keywords = [];
    let currentCategory = 'General';
    
    for (const line of lines) {
      const trimmed = line.trim();
      
      // Skip comments and empty lines
      if (!trimmed || trimmed.startsWith('--') || trimmed.startsWith('=')) {
        // Check if it's a category header
        if (trimmed.includes('KEYWORDS') || trimmed.includes('FUNCTIONS')) {
          const match = trimmed.match(/--\s*(.+?)\s*(KEYWORDS|FUNCTIONS)/i);
          if (match) {
            currentCategory = match[1].trim();
          }
        }
        continue;
      }
      
      // Extract keyword (remove comments)
      const keywordMatch = trimmed.split('--')[0].trim();
      if (keywordMatch && !keywordMatch.startsWith('--')) {
        keywords.push({
          keyword: keywordMatch,
          category: currentCategory
        });
      }
    }
    
    return keywords;
  } catch (error) {
    console.error(`Error reading keywords file: ${error.message}`);
    return [];
  }
}

/**
 * Map keywords to topics
 */
function mapKeywordToTopic(keyword) {
  const keywordUpper = keyword.toUpperCase();
  
  // Join keywords
  if (keywordUpper.includes('JOIN')) {
    if (keywordUpper.includes('INNER')) return 'INNER JOIN';
    if (keywordUpper.includes('LEFT')) return 'LEFT JOIN';
    if (keywordUpper.includes('RIGHT')) return 'RIGHT JOIN';
    if (keywordUpper.includes('FULL')) return 'FULL OUTER JOIN';
    if (keywordUpper.includes('CROSS')) return 'CROSS JOIN';
    return 'INNER JOIN';
  }
  
  // Aggregate functions
  if (['COUNT', 'SUM', 'AVG', 'MIN', 'MAX'].includes(keywordUpper)) {
    return 'Basic Aggregations';
  }
  
  // Window functions
  if (['ROW_NUMBER', 'RANK', 'DENSE_RANK', 'LAG', 'LEAD', 'FIRST_VALUE', 'LAST_VALUE'].includes(keywordUpper)) {
    return keywordUpper.replace('_', ' ');
  }
  
  // String functions
  if (['CONCAT', 'SUBSTRING', 'LEFT', 'RIGHT', 'TRIM', 'REPLACE', 'UPPER', 'LOWER'].includes(keywordUpper)) {
    return 'String Functions';
  }
  
  // Date functions
  if (['GETDATE', 'DATEADD', 'DATEDIFF', 'DATENAME', 'DATEPART'].includes(keywordUpper)) {
    return 'Date Functions';
  }
  
  // CTE
  if (keywordUpper === 'WITH' || keywordUpper === 'CTE') {
    return 'Non-recursive CTEs';
  }
  
  // Subqueries
  if (['EXISTS', 'IN', 'ANY', 'ALL', 'SOME'].includes(keywordUpper)) {
    return 'IN vs EXISTS';
  }
  
  // Set operations
  if (['UNION', 'INTERSECT', 'EXCEPT'].includes(keywordUpper)) {
    return keywordUpper;
  }
  
  // Filtering
  if (['LIKE', 'BETWEEN', 'IN'].includes(keywordUpper)) {
    return keywordUpper;
  }
  
  // Grouping
  if (keywordUpper === 'GROUP BY') {
    return 'GROUP BY';
  }
  
  if (keywordUpper === 'HAVING') {
    return 'HAVING';
  }
  
  // Default: use keyword as topic
  return keyword;
}

async function generateQuestionsFromKeywords() {
  try {
    console.log('🚀 Starting question generation from keywords...\n');

    let keywordsToUse = [];

    if (keyword) {
      // Single keyword provided
      keywordsToUse = [{ keyword: keyword, category: 'Manual' }];
      console.log(`📌 Generating questions for keyword: ${keyword}`);
    } else if (category) {
      // Category provided - read from file and filter
      const allKeywords = parseKeywordsFromFile(keywordFile);
      keywordsToUse = allKeywords.filter(k => 
        k.category.toUpperCase().includes(category.toUpperCase())
      );
      console.log(`📁 Generating questions for category: ${category}`);
      console.log(`   Found ${keywordsToUse.length} keywords in category`);
    } else {
      // Read all keywords from file
      keywordsToUse = parseKeywordsFromFile(keywordFile);
      console.log(`📄 Reading keywords from: ${keywordFile}`);
      console.log(`   Found ${keywordsToUse.length} keywords`);
    }

    if (keywordsToUse.length === 0) {
      console.error('❌ No keywords found. Check your keyword file or parameters.');
      process.exit(1);
    }

    // Limit to count if specified
    if (count && keywordsToUse.length > count) {
      keywordsToUse = keywordsToUse.slice(0, count);
    }

    console.log(`📝 Will generate ${keywordsToUse.length} question(s) for difficulty: ${difficulty}\n`);

    const pool = await getPool();
    const generated = [];
    const failed = [];
    const skipped = [];

    for (let i = 0; i < keywordsToUse.length; i++) {
      const { keyword: kw, category: cat } = keywordsToUse[i];
      const topic = mapKeywordToTopic(kw);

      try {
        console.log(`[${i + 1}/${keywordsToUse.length}] Keyword: ${kw}`);
        console.log(`   Category: ${cat} → Topic: ${topic} → Difficulty: ${difficulty}`);

        // Check if question already exists for this topic
        const checkRequest = pool.request();
        checkRequest.input('topic', sql.NVarChar, topic);
        checkRequest.input('difficulty', sql.NVarChar, difficulty);
        const existing = await checkRequest.query(`
          SELECT COUNT(*) as count 
          FROM Questions 
          WHERE Topic = @topic AND Difficulty = @difficulty AND IsActive = 1
        `);

        if (existing.recordset[0].count > 0) {
          console.log(`   ⏭️  Skipped: Question already exists for ${topic} (${difficulty})\n`);
          skipped.push({ keyword: kw, topic: topic, reason: 'Already exists' });
          continue;
        }

        // Get previous questions for this topic to avoid duplicates
        const checkRequest2 = pool.request();
        checkRequest2.input('topic', sql.NVarChar, topic);
        checkRequest2.input('difficulty', sql.NVarChar, difficulty);
        const previousQuestions = await checkRequest2.query(`
          SELECT TOP 10 Title, Prompt 
          FROM Questions 
          WHERE Topic = @topic AND Difficulty = @difficulty AND IsActive = 1
          ORDER BY CreatedAt DESC
        `);

        const previousQuestionsSummary = previousQuestions.recordset.map(q => 
          `${q.Title}: ${q.Prompt.substring(0, 100)}...`
        );

        // Determine must-use and forbidden keywords based on topic
        const mustUseKeywords = [];
        const forbiddenKeywords = [];
        
        if (topic.includes('JOIN')) {
          mustUseKeywords.push('JOIN');
          if (difficulty === 'Basics') {
            forbiddenKeywords.push('GROUP BY', 'Window Functions');
          }
        }
        if (topic.includes('GROUP BY')) {
          mustUseKeywords.push('GROUP BY');
          forbiddenKeywords.push('Window Functions');
        }
        if (topic.includes('Window') || topic.includes('ROW_NUMBER') || topic.includes('RANK')) {
          mustUseKeywords.push('OVER', 'PARTITION BY');
          forbiddenKeywords.push('GROUP BY');
        }

        const questionData = await generateQuestion({
          topic: topic,
          subtopic: kw, // Use keyword as subtopic
          difficulty: difficulty,
          schemaContext: JSON.stringify({
            tables: ['Practice.Employees', 'Practice.Departments', 'Practice.Sales'],
            description: 'Practice schema with Employees, Departments, and Sales tables',
            keyword: kw,
            keywordCategory: cat
          }),
          mustUseKeywords: mustUseKeywords,
          forbiddenKeywords: forbiddenKeywords,
          previousQuestionsSummary: previousQuestionsSummary
        });

        // Save to database
        const request = pool.request();
        request.input('title', sql.NVarChar, questionData.title);
        request.input('topic', sql.NVarChar, questionData.topic);
        request.input('difficulty', sql.NVarChar, questionData.difficulty);
        request.input('prompt', sql.NVarChar(sql.MAX), questionData.prompt);
        request.input('schemaContext', sql.NVarChar(sql.MAX), questionData.schemaContext);
        request.input('referenceQuery', sql.NVarChar(sql.MAX), questionData.referenceQuery);
        request.input('constraints', sql.NVarChar(sql.MAX), questionData.constraints);
        request.input('starterCode', sql.NVarChar(sql.MAX), questionData.starterCode);
        request.input('explanation', sql.NVarChar(sql.MAX), questionData.explanation);
        request.input('commonMistakes', sql.NVarChar(sql.MAX), questionData.commonMistakes);

        const result = await request.query(`
          INSERT INTO Questions (Title, Topic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, StarterCode, Explanation, CommonMistakes)
          OUTPUT INSERTED.QuestionId, INSERTED.Title
          VALUES (@title, @topic, @difficulty, @prompt, @schemaContext, @referenceQuery, @constraints, @starterCode, @explanation, @commonMistakes)
        `);

        const saved = result.recordset[0];
        generated.push(saved);
        console.log(`   ✅ Saved: Q${saved.QuestionId} - ${saved.Title}\n`);

        // Delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        failed.push({ keyword: kw, topic: topic, error: error.message });
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('📊 GENERATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully generated: ${generated.length}`);
    console.log(`⏭️  Skipped (already exist): ${skipped.length}`);
    console.log(`❌ Failed: ${failed.length}`);
    
    if (generated.length > 0) {
      console.log('\n📝 Generated Questions:');
      generated.forEach(q => {
        console.log(`   - Q${q.QuestionId}: ${q.Title}`);
      });
    }

    if (skipped.length > 0) {
      console.log('\n⏭️  Skipped Questions:');
      skipped.forEach(s => {
        console.log(`   - ${s.keyword} (${s.topic}): ${s.reason}`);
      });
    }

    if (failed.length > 0) {
      console.log('\n❌ Failed Questions:');
      failed.forEach(f => {
        console.log(`   - ${f.keyword} (${f.topic}): ${f.error}`);
      });
    }

    await pool.close();
    process.exit(failed.length > 0 ? 1 : 0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Show usage
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Generate SQL practice questions from keywords file

Usage: node scripts/generate-questions-from-keywords.js [options]

Options:
  --keyword <name>        Generate question for specific keyword (e.g., "INNER JOIN")
  --file <path>           Path to keywords file (default: database/sql-keywords.txt)
  --category <name>       Generate from category (e.g., "JOIN KEYWORDS", "STRING FUNCTIONS")
  --difficulty <level>    Difficulty level (Basics, Intermediate, Advanced) (default: Intermediate)
  --count <number>        Number of questions to generate (default: 1)
  --help                  Show this help message

Examples:
  # Generate question for specific keyword
  node scripts/generate-questions-from-keywords.js --keyword "INNER JOIN" --difficulty Basics

  # Generate 5 questions from JOIN keywords category
  node scripts/generate-questions-from-keywords.js --category "JOIN" --count 5 --difficulty Intermediate

  # Generate questions from all keywords in file
  node scripts/generate-questions-from-keywords.js --file database/sql-keywords.txt --count 10

  # Generate Advanced questions for window functions
  node scripts/generate-questions-from-keywords.js --category "WINDOW" --difficulty Advanced --count 3
  `);
  process.exit(0);
}

generateQuestionsFromKeywords();

