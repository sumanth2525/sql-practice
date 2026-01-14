/**
 * Example script using the new structured prompt template
 * This demonstrates how to use the enhanced question generation
 */

require('dotenv').config({ path: '../.env' });
const { generateQuestion } = require('../src/services/aiService');
const { getPool, sql } = require('../src/config/database');

async function generateExample() {
  try {
    const pool = await getPool();
    
    // Example 1: Window Functions with specific requirements
    console.log('Generating Window Function question...');
    const q1 = await generateQuestion({
      topic: 'Window Functions',
      subtopic: 'Running Totals',
      difficulty: 'Advanced',
      schemaContext: JSON.stringify({
        tables: ['Practice.Employees', 'Practice.Sales'],
        description: 'Employees table has EmployeeId, Salary. Sales table has EmployeeId, SaleDate, Amount.'
      }),
      mustUseKeywords: ['SUM', 'OVER', 'PARTITION BY', 'ORDER BY'],
      forbiddenKeywords: ['GROUP BY'],
      previousQuestionsSummary: []
    });
    
    console.log('Generated:', q1.title);
    console.log('Topic:', q1.topic, '- Subtopic:', q1.subtopic);
    
    // Save to database
    const request = pool.request();
    request.input('title', sql.NVarChar, q1.title);
    request.input('topic', sql.NVarChar, q1.topic);
    request.input('subtopic', sql.NVarChar, q1.subtopic);
    request.input('difficulty', sql.NVarChar, q1.difficulty);
    request.input('prompt', sql.NVarChar(sql.MAX), q1.prompt);
    request.input('schemaContext', sql.NVarChar(sql.MAX), q1.schemaContext);
    request.input('referenceQuery', sql.NVarChar(sql.MAX), q1.referenceQuery);
    request.input('constraints', sql.NVarChar(sql.MAX), q1.constraints);
    request.input('explanation', sql.NVarChar(sql.MAX), q1.explanation);
    request.input('commonMistakes', sql.NVarChar(sql.MAX), q1.commonMistakes);
    request.input('expectedOutputDescription', sql.NVarChar(sql.MAX), q1.expectedOutputDescription);
    request.input('tablesUsed', sql.NVarChar(sql.MAX), q1.tablesUsed ? JSON.stringify(q1.tablesUsed) : null);
    
    const result = await request.query(`
      INSERT INTO Questions (Title, Topic, Subtopic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, Explanation, CommonMistakes, ExpectedOutputDescription, TablesUsed)
      OUTPUT INSERTED.QuestionId
      VALUES (@title, @topic, @subtopic, @difficulty, @prompt, @schemaContext, @referenceQuery, @constraints, @explanation, @commonMistakes, @expectedOutputDescription, @tablesUsed)
    `);
    
    console.log('✅ Saved with ID:', result.recordset[0].QuestionId);
    
    await pool.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

generateExample();

