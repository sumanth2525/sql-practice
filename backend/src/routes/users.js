const express = require('express');
const router = express.Router();
const { getPool, sql } = require('../config/database');

// Get user stats
router.get('/:id/stats', async (req, res) => {
  try {
    const pool = await getPool();
    const userId = parseInt(req.params.id);

    // Get topic stats
    const statsRequest = pool.request();
    statsRequest.input('userId', sql.Int, userId);
    const statsResult = await statsRequest.query(`
      SELECT Topic, TotalAttempts, AcceptedCount, AvgRuntimeMs, LastAttemptAt
      FROM UserTopicStats
      WHERE UserId = @userId
      ORDER BY LastAttemptAt DESC
    `);

    // Get recent attempts
    const attemptsRequest = pool.request();
    attemptsRequest.input('userId', sql.Int, userId);
    const attemptsResult = await attemptsRequest.query(`
      SELECT TOP 10 
        a.AttemptId,
        a.QuestionId,
        q.Title,
        q.Topic,
        a.Status,
        a.RuntimeMs,
        a.CreatedAt
      FROM Attempts a
      INNER JOIN Questions q ON a.QuestionId = q.QuestionId
      WHERE a.UserId = @userId
      ORDER BY a.CreatedAt DESC
    `);

    res.json({
      success: true,
      data: {
        topicStats: statsResult.recordset,
        recentAttempts: attemptsResult.recordset
      }
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user stats'
    });
  }
});

// Create or get user
router.post('/', async (req, res) => {
  try {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({
        success: false,
        error: 'Email and name are required'
      });
    }

    const pool = await getPool();
    const request = pool.request();
    request.input('email', sql.NVarChar, email);
    request.input('name', sql.NVarChar, name);

    // Try to get existing user
    let result = await request.query('SELECT * FROM Users WHERE Email = @email');

    if (result.recordset.length > 0) {
      // Update last login
      await request.query('UPDATE Users SET LastLoginAt = GETDATE() WHERE Email = @email');
      return res.json({
        success: true,
        data: result.recordset[0],
        isNew: false
      });
    }

    // Create new user
    result = await request.query(`
      INSERT INTO Users (Email, Name)
      OUTPUT INSERTED.*
      VALUES (@email, @name)
    `);

    res.json({
      success: true,
      data: result.recordset[0],
      isNew: true
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create user'
    });
  }
});

module.exports = router;

