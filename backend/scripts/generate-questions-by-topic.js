/**
 * Script to generate multiple questions from the topic master list
 * Usage: 
 *   node scripts/generate-questions-by-topic.js --difficulty Basics --count 5
 *   node scripts/generate-questions-by-topic.js --topic "INNER JOIN" --difficulty Intermediate
 *   node scripts/generate-questions-by-topic.js --category joins --count 3
 */

require('dotenv').config({ path: '../.env' });
const { generateQuestion } = require('../src/services/aiService');
const { getPool, sql } = require('../src/config/database');
const { 
  getAllTopics, 
  getTopicsByDifficulty, 
  getTopicsByCategory,
  getRandomTopic 
} = require('../src/config/topics');

// Parse command line arguments
const args = process.argv.slice(2);
const getArg = (name) => {
  const index = args.indexOf(`--${name}`);
  return index !== -1 && args[index + 1] ? args[index + 1] : null;
};

const topic = getArg('topic');
const difficulty = getArg('difficulty');
const category = getArg('category');
const count = parseInt(getArg('count') || '1');

async function generateQuestions() {
  try {
    console.log('🚀 Starting question generation...\n');

    // Determine which topics to use
    let topicsToGenerate = [];
    
    if (topic) {
      // Specific topic provided
      topicsToGenerate = [{ name: topic, difficulty: difficulty ? [difficulty] : ['Basics', 'Intermediate', 'Advanced'] }];
      console.log(`📌 Generating questions for topic: ${topic}`);
    } else if (category) {
      // Category provided
      topicsToGenerate = getTopicsByCategory(category);
      if (difficulty) {
        topicsToGenerate = topicsToGenerate.filter(t => t.difficulty.includes(difficulty));
      }
      console.log(`📁 Generating questions for category: ${category}`);
    } else if (difficulty) {
      // Difficulty level provided
      topicsToGenerate = getTopicsByDifficulty(difficulty);
      console.log(`📊 Generating questions for difficulty: ${difficulty}`);
    } else {
      // Random topics
      topicsToGenerate = [];
      for (let i = 0; i < count; i++) {
        const random = getRandomTopic();
        if (random) topicsToGenerate.push(random);
      }
      console.log(`🎲 Generating ${count} random questions`);
    }

    if (topicsToGenerate.length === 0) {
      console.error('❌ No topics found matching criteria');
      process.exit(1);
    }

    // Limit to count if specified
    if (count && topicsToGenerate.length > count) {
      topicsToGenerate = topicsToGenerate.slice(0, count);
    }

    console.log(`📝 Will generate ${topicsToGenerate.length} question(s)\n`);

    const pool = await getPool();
    const generated = [];
    const failed = [];

    for (let i = 0; i < topicsToGenerate.length; i++) {
      const topicData = topicsToGenerate[i];
      const topicName = topicData.name;
      const topicDifficulty = difficulty || (topicData.difficulty && topicData.difficulty[0]) || 'Basics';

      try {
        console.log(`[${i + 1}/${topicsToGenerate.length}] Generating: ${topicName} (${topicDifficulty})...`);

        const questionData = await generateQuestion({
          topic: topicName,
          difficulty: topicDifficulty,
          schemaContext: JSON.stringify({
            tables: ['Practice.Employees', 'Practice.Departments', 'Practice.Sales'],
            description: 'Practice schema with Employees, Departments, and Sales tables'
          })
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

        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.error(`   ❌ Failed: ${error.message}\n`);
        failed.push({ topic: topicName, error: error.message });
      }
    }

    // Summary
    console.log('\n' + '='.repeat(50));
    console.log('📊 GENERATION SUMMARY');
    console.log('='.repeat(50));
    console.log(`✅ Successfully generated: ${generated.length}`);
    console.log(`❌ Failed: ${failed.length}`);
    
    if (generated.length > 0) {
      console.log('\n📝 Generated Questions:');
      generated.forEach(q => {
        console.log(`   - Q${q.QuestionId}: ${q.Title}`);
      });
    }

    if (failed.length > 0) {
      console.log('\n❌ Failed Questions:');
      failed.forEach(f => {
        console.log(`   - ${f.topic}: ${f.error}`);
      });
    }

    await pool.close();
    process.exit(failed.length > 0 ? 1 : 0);

  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// Show usage if help requested
if (args.includes('--help') || args.includes('-h')) {
  console.log(`
Usage: node scripts/generate-questions-by-topic.js [options]

Options:
  --topic <name>        Generate question for specific topic (e.g., "INNER JOIN")
  --difficulty <level>  Filter by difficulty (Basics, Intermediate, Advanced)
  --category <name>     Generate from category (e.g., joins, windowFunctions)
  --count <number>      Number of questions to generate (default: 1)
  --help                Show this help message

Examples:
  # Generate 5 random Basic questions
  node scripts/generate-questions-by-topic.js --difficulty Basics --count 5

  # Generate question for specific topic
  node scripts/generate-questions-by-topic.js --topic "INNER JOIN" --difficulty Intermediate

  # Generate 3 questions from joins category
  node scripts/generate-questions-by-topic.js --category joins --count 3

  # Generate random question
  node scripts/generate-questions-by-topic.js --count 1
  `);
  process.exit(0);
}

generateQuestions();

