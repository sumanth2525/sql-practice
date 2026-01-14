const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/database');
const { executeQuery, compareResults, validateConstraints } = require('../services/queryExecutor');
const { generateQuestion, generateHint, explainQuery } = require('../services/aiService');
const { sqlSafetyMiddleware } = require('../middleware/sqlSafety');
const { getAllTopics, getTopicsByDifficulty, getTopicsByCategory, getRandomTopic } = require('../config/topics');

// Get all questions (with optional filters)
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const { topic, difficulty, track } = req.query;

    let query = 'SELECT * FROM Questions WHERE IsActive = 1';
    const params = [];

    if (topic) {
      query += ' AND Topic = @topic';
      params.push({ name: 'topic', type: sql.NVarChar, value: topic });
    }

    if (difficulty) {
      query += ' AND Difficulty = @difficulty';
      params.push({ name: 'difficulty', type: sql.NVarChar, value: difficulty });
    }

    query += ' ORDER BY CreatedAt DESC';

    const request = pool.request();
    params.forEach(param => request.input(param.name, param.type, param.value));

    const result = await request.query(query);

    res.json({
      success: true,
      data: result.recordset
    });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch questions'
    });
  }
});

// Get a specific question by ID
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const request = pool.request();
    request.input('id', sql.Int, req.params.id);

    const result = await request.query('SELECT * FROM Questions WHERE QuestionId = @id AND IsActive = 1');

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Question not found'
      });
    }

    const question = result.recordset[0];

    // Parse JSON fields
    try {
      if (question.Constraints) {
        question.Constraints = JSON.parse(question.Constraints);
      }
      if (question.SchemaContext) {
        question.SchemaContext = JSON.parse(question.SchemaContext);
      }
    } catch (e) {
      // If parsing fails, keep as string
    }

    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch question'
    });
  }
});

// Get available topics
router.get('/topics/list', async (req, res) => {
  try {
    const { difficulty, category } = req.query;
    
    let topics;
    if (difficulty) {
      topics = getTopicsByDifficulty(difficulty);
    } else if (category) {
      topics = getTopicsByCategory(category);
    } else {
      topics = getAllTopics();
    }

    res.json({
      success: true,
      data: topics,
      count: topics.length
    });
  } catch (error) {
    console.error('Error fetching topics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch topics'
    });
  }
});

// Get random topic for question generation
router.get('/topics/random', async (req, res) => {
  try {
    const { difficulty } = req.query;
    const topic = getRandomTopic(difficulty || null);

    if (!topic) {
      return res.status(404).json({
        success: false,
        error: 'No topics found'
      });
    }

    res.json({
      success: true,
      data: topic
    });
  } catch (error) {
    console.error('Error getting random topic:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get random topic'
    });
  }
});

// Generate a new question using AI
router.post('/generate', async (req, res) => {
  try {
    let { 
      topic, 
      subtopic,
      difficulty, 
      schemaContext, 
      randomTopic,
      mustUseKeywords = [],
      forbiddenKeywords = []
    } = req.body;

    // If randomTopic is true and no topic provided, get a random one
    if (randomTopic && !topic) {
      const random = getRandomTopic(difficulty || null);
      if (random) {
        topic = random.name;
        if (!difficulty && random.difficulty.length > 0) {
          difficulty = random.difficulty[0]; // Use first available difficulty
        }
      }
    }

    if (!topic || !difficulty) {
      return res.status(400).json({
        success: false,
        error: 'Topic and difficulty are required. Use randomTopic: true to get a random topic.'
      });
    }

    // Get previous questions summary to avoid duplicates
    const pool = await getPool();
    const prevRequest = pool.request();
    prevRequest.input('topic', sql.NVarChar, topic);
    prevRequest.input('difficulty', sql.NVarChar, difficulty);
    const previousQuestions = await prevRequest.query(`
      SELECT TOP 10 Title, Prompt 
      FROM Questions 
      WHERE Topic = @topic AND Difficulty = @difficulty AND IsActive = 1
      ORDER BY CreatedAt DESC
    `);

    const previousQuestionsSummary = previousQuestions.recordset.map(q => 
      `${q.Title}: ${q.Prompt.substring(0, 100)}...`
    );

    const questionData = await generateQuestion({
      topic,
      subtopic,
      difficulty,
      schemaContext,
      mustUseKeywords: Array.isArray(mustUseKeywords) ? mustUseKeywords : [],
      forbiddenKeywords: Array.isArray(forbiddenKeywords) ? forbiddenKeywords : [],
      previousQuestionsSummary
    });

    // Save to database
    const request = pool.request();
    request.input('title', sql.NVarChar, questionData.title);
    request.input('topic', sql.NVarChar, questionData.topic);
    request.input('subtopic', sql.NVarChar, questionData.subtopic || null);
    request.input('difficulty', sql.NVarChar, questionData.difficulty);
    request.input('prompt', sql.NVarChar(sql.MAX), questionData.prompt);
    request.input('schemaContext', sql.NVarChar(sql.MAX), questionData.schemaContext);
    request.input('referenceQuery', sql.NVarChar(sql.MAX), questionData.referenceQuery);
    request.input('constraints', sql.NVarChar(sql.MAX), questionData.constraints);
    request.input('starterCode', sql.NVarChar(sql.MAX), questionData.starterCode || null);
    request.input('explanation', sql.NVarChar(sql.MAX), questionData.explanation);
    request.input('commonMistakes', sql.NVarChar(sql.MAX), questionData.commonMistakes);
    request.input('expectedOutputDescription', sql.NVarChar(sql.MAX), questionData.expectedOutputDescription || null);
    request.input('tablesUsed', sql.NVarChar(sql.MAX), questionData.tablesUsed ? JSON.stringify(questionData.tablesUsed) : null);

    const insertResult = await request.query(`
      INSERT INTO Questions (Title, Topic, Subtopic, Difficulty, Prompt, SchemaContext, ReferenceQuery, Constraints, StarterCode, Explanation, CommonMistakes, ExpectedOutputDescription, TablesUsed)
      OUTPUT INSERTED.*
      VALUES (@title, @topic, @subtopic, @difficulty, @prompt, @schemaContext, @referenceQuery, @constraints, @starterCode, @explanation, @commonMistakes, @expectedOutputDescription, @tablesUsed)
    `);

    res.json({
      success: true,
      data: insertResult.recordset[0]
    });
  } catch (error) {
    console.error('Error generating question:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate question'
    });
  }
});

// Run a query (test execution without submission)
router.post('/:id/run', sqlSafetyMiddleware, async (req, res) => {
  try {
    const { query } = req.body;
    const questionId = req.params.id;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query is required'
      });
    }

    // Execute the query
    const result = await executeQuery(query);

    res.json({
      success: result.success,
      data: result.data,
      rowsReturned: result.rowsReturned,
      runtimeMs: result.runtimeMs,
      status: result.status,
      error: result.error
    });
  } catch (error) {
    console.error('Error running query:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute query'
    });
  }
});

// Submit a query for grading
router.post('/:id/submit', sqlSafetyMiddleware, async (req, res) => {
  try {
    const { query, userId } = req.body;
    const questionId = parseInt(req.params.id);

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query is required'
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    const pool = await getPool();

    // Get question details
    const questionRequest = pool.request();
    questionRequest.input('id', sql.Int, questionId);
    const questionResult = await questionRequest.query(
      'SELECT ReferenceQuery, Constraints FROM Questions WHERE QuestionId = @id'
    );

    if (questionResult.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Question not found'
      });
    }

    const question = questionResult.recordset[0];
    const referenceQuery = question.ReferenceQuery;
    let constraints = {};
    if (question.Constraints) {
      try {
        constraints = typeof question.Constraints === 'string' 
          ? JSON.parse(question.Constraints) 
          : question.Constraints;
      } catch (e) {
        console.error('Error parsing constraints:', e);
        constraints = {};
      }
    }

    // Execute user query
    const userResult = await executeQuery(query);

    if (!userResult.success) {
      // Log failed attempt
      const insertRequest = pool.request();
      insertRequest.input('userId', sql.Int, userId);
      insertRequest.input('questionId', sql.Int, questionId);
      insertRequest.input('submittedQuery', sql.NVarChar(sql.MAX), query);
      insertRequest.input('status', sql.NVarChar, userResult.status);
      insertRequest.input('runtimeMs', sql.Int, userResult.runtimeMs);
      insertRequest.input('rowsReturned', sql.Int, userResult.rowsReturned);
      insertRequest.input('errorMessage', sql.NVarChar(sql.MAX), userResult.error);

      await insertRequest.query(`
        INSERT INTO Attempts (UserId, QuestionId, SubmittedQuery, Status, RuntimeMs, RowsReturned, ErrorMessage)
        VALUES (@userId, @questionId, @submittedQuery, @status, @runtimeMs, @rowsReturned, @errorMessage)
      `);

      return res.json({
        success: false,
        status: userResult.status,
        error: userResult.error,
        runtimeMs: userResult.runtimeMs
      });
    }

    // Execute reference query
    const referenceResult = await executeQuery(referenceQuery);

    if (!referenceResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Reference query execution failed'
      });
    }

    // Compare results
    const comparison = compareResults(userResult.data, referenceResult.data);
    
    // Validate constraints
    const constraintValidation = validateConstraints(query, constraints);

    // Determine final status
    let finalStatus = 'Wrong';
    if (comparison.isEqual && constraintValidation.isValid) {
      finalStatus = 'Accepted';
    }

    // Log attempt
    const insertRequest = pool.request();
    insertRequest.input('userId', sql.Int, userId);
    insertRequest.input('questionId', sql.Int, questionId);
    insertRequest.input('submittedQuery', sql.NVarChar(sql.MAX), query);
    insertRequest.input('status', sql.NVarChar, finalStatus);
    insertRequest.input('runtimeMs', sql.Int, userResult.runtimeMs);
    insertRequest.input('rowsReturned', sql.Int, userResult.rowsReturned);
    insertRequest.input('errorMessage', sql.NVarChar(sql.MAX), 
      !comparison.isEqual ? comparison.differences : 
      !constraintValidation.isValid ? constraintValidation.violations.join('; ') : null);
    insertRequest.input('resultPreviewJson', sql.NVarChar(sql.MAX), JSON.stringify(userResult.data.slice(0, 10)));
    insertRequest.input('expectedHash', sql.NVarChar, referenceResult.resultHash);
    insertRequest.input('actualHash', sql.NVarChar, userResult.resultHash);

    await insertRequest.query(`
      INSERT INTO Attempts (UserId, QuestionId, SubmittedQuery, Status, RuntimeMs, RowsReturned, ErrorMessage, ResultPreviewJson, ExpectedHash, ActualHash)
      VALUES (@userId, @questionId, @submittedQuery, @status, @runtimeMs, @rowsReturned, @errorMessage, @resultPreviewJson, @expectedHash, @actualHash)
    `);

    // Update user topic stats
    const statsRequest = pool.request();
    const topic = questionResult.recordset[0].Topic || 'General';
    const isAccepted = finalStatus === 'Accepted' ? 1 : 0;
    
    statsRequest.input('userId', sql.Int, userId);
    statsRequest.input('topic', sql.NVarChar, topic);
    statsRequest.input('runtimeMs', sql.Int, userResult.runtimeMs);
    statsRequest.input('isAccepted', sql.Bit, isAccepted);
    
    await statsRequest.query(`
      MERGE UserTopicStats AS target
      USING (SELECT @userId AS UserId, @topic AS Topic) AS source
      ON target.UserId = source.UserId AND target.Topic = source.Topic
      WHEN MATCHED THEN
        UPDATE SET 
          TotalAttempts = TotalAttempts + 1,
          AcceptedCount = AcceptedCount + @isAccepted,
          AvgRuntimeMs = (AvgRuntimeMs * (TotalAttempts - 1) + @runtimeMs) / TotalAttempts,
          LastAttemptAt = GETDATE()
      WHEN NOT MATCHED THEN
        INSERT (UserId, Topic, TotalAttempts, AcceptedCount, AvgRuntimeMs, LastAttemptAt)
        VALUES (@userId, @topic, 1, @isAccepted, @runtimeMs, GETDATE());
    `);

    res.json({
      success: finalStatus === 'Accepted',
      status: finalStatus,
      data: userResult.data,
      rowsReturned: userResult.rowsReturned,
      runtimeMs: userResult.runtimeMs,
      comparison: comparison,
      constraintViolations: constraintValidation.violations
    });
  } catch (error) {
    console.error('Error submitting query:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit query'
    });
  }
});

// Get hint for a question
router.get('/:id/hint', async (req, res) => {
  try {
    const pool = await getPool();
    const request = pool.request();
    request.input('id', sql.Int, req.params.id);

    const result = await request.query('SELECT Prompt, Topic FROM Questions WHERE QuestionId = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Question not found'
      });
    }

    const question = result.recordset[0];
    const hint = await generateHint(question.Prompt, question.Topic);

    res.json({
      success: true,
      hint: hint
    });
  } catch (error) {
    console.error('Error generating hint:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate hint'
    });
  }
});

// Explain a user's query
router.post('/:id/explain', async (req, res) => {
  try {
    const { query } = req.body;
    const questionId = req.params.id;

    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Query is required'
      });
    }

    const pool = await getPool();
    const request = pool.request();
    request.input('id', sql.Int, questionId);

    const result = await request.query('SELECT Prompt FROM Questions WHERE QuestionId = @id');

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Question not found'
      });
    }

    const explanation = await explainQuery(query, result.recordset[0].Prompt);

    res.json({
      success: true,
      explanation: explanation
    });
  } catch (error) {
    console.error('Error explaining query:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to explain query'
    });
  }
});

module.exports = router;

