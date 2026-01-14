/**
 * Script to generate a sample question using the AI service
 * Usage: node scripts/generate-sample-question.js
 */

require('dotenv').config({ path: '../.env' });
const { generateQuestion } = require('../src/services/aiService');
const { getPool, sql } = require('../src/config/database');

async function generateAndSaveQuestion() {
  try {
    console.log('Generating question...');
    
    const questionData = await generateQuestion({
      topic: 'JOIN',
      difficulty: 'Basics',
      schemaContext: JSON.stringify({
        tables: ['Practice.Employees', 'Practice.Departments', 'Practice.Sales'],
        description: 'Employees table has DepartmentId, Departments table has DepartmentId. Sales table has EmployeeId.'
      })
    });

    console.log('Question generated, saving to database...');

    const pool = await getPool();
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

    console.log('✅ Question saved successfully!');
    console.log(`Question ID: ${result.recordset[0].QuestionId}`);
    console.log(`Title: ${result.recordset[0].Title}`);

    await pool.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

generateAndSaveQuestion();

