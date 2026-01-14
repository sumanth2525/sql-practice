const OpenAI = require('openai');
require('dotenv').config();
const { getTopicListForAI, getTopicsByDifficulty } = require('../config/topics');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/**
 * Generates a SQL practice question using ChatGPT with structured prompt
 * @param {Object} params - Generation parameters
 * @param {string} params.topic - Topic (e.g., 'JOIN', 'Window Functions')
 * @param {string} params.subtopic - Subtopic (e.g., 'Running Totals', 'INNER JOIN')
 * @param {string} params.difficulty - Difficulty level ('Basics', 'Intermediate', 'Advanced')
 * @param {string} params.schemaContext - Schema information (tables, columns)
 * @param {Array} params.mustUseKeywords - Keywords that must be used
 * @param {Array} params.forbiddenKeywords - Keywords that must not be used
 * @param {Array} params.previousQuestionsSummary - Summary of previously generated questions
 * @returns {Promise<Object>} - Generated question object
 */
async function generateQuestion(params) {
  const { 
    topic, 
    subtopic = null,
    difficulty, 
    schemaContext, 
    mustUseKeywords = [],
    forbiddenKeywords = [],
    previousQuestionsSummary = []
  } = params;

  // Map difficulty to standard format
  const difficultyMap = {
    'Basics': 'Easy',
    'Intermediate': 'Medium',
    'Advanced': 'Hard'
  };
  const mappedDifficulty = difficultyMap[difficulty] || difficulty;

  // Get schema text
  const schemaText = schemaContext || JSON.stringify({
    tables: ['Practice.Employees', 'Practice.Departments', 'Practice.Sales'],
    description: 'Practice schema with Employees, Departments, and Sales tables'
  });

  // Format previous questions summary
  const previousSummary = previousQuestionsSummary.length > 0
    ? previousQuestionsSummary.join('\n')
    : 'No previous questions generated yet.';

  // Format must-use keywords
  const mustUseText = mustUseKeywords.length > 0
    ? mustUseKeywords.join(', ')
    : 'None specified';

  // Format forbidden keywords
  const forbiddenText = forbiddenKeywords.length > 0
    ? forbiddenKeywords.join(', ')
    : 'None specified';

  const systemPrompt = `You are an expert SQL instructor and assessment designer.

Your task is to CREATE ONE NEW, ORIGINAL SQL PRACTICE QUESTION
for a LeetCode / freeCodeCamp–style platform.

IMPORTANT RULES:
- The question MUST be original (do NOT reuse common or famous problems).
- Do NOT repeat logic or wording from previously generated questions.
- Use SQL Server (T-SQL) syntax ONLY.
- The question MUST be solvable using the provided schema.
- The reference solution MUST be correct and executable.
- Follow the difficulty rules exactly.
- Return STRICT JSON ONLY. No extra text.

────────────────────────
DIFFICULTY DEFINITION
Easy:
- Single table
- No JOINs
- No subqueries
- No window functions

Medium:
- JOINs OR GROUP BY allowed
- No window functions
- No recursive CTEs

Hard:
- Window functions OR correlated subqueries OR CTEs
- Multiple conditions
- Real-world logic

────────────────────────
OUTPUT FORMAT (STRICT JSON)

{
  "title": "short descriptive title",
  "topic": "{{TOPIC}}",
  "subtopic": "{{SUBTOPIC}}",
  "difficulty": "{{DIFFICULTY}}",
  "prompt": "Clear problem statement describing the task",
  "tables_used": ["Table1", "Table2"],
  "constraints": {
    "must_use": ["keyword1", "keyword2"],
    "must_not_use": ["keyword3"],
    "notes": "any special rules"
  },
  "reference_solution_sql": "T-SQL query here",
  "expected_output_description": "Describe what the result set represents",
  "explanation": "Step-by-step explanation of how the solution works",
  "common_mistakes": ["Mistake 1", "Mistake 2"]
}

────────────────────────
QUALITY CHECK (MANDATORY BEFORE OUTPUT):
- The SQL must run in SQL Server
- The logic must match the prompt
- The difficulty must match the definition
- The solution must not violate constraints
- The question must be realistic and practical`;

  const userPrompt = `INPUT PARAMETERS
Topic: ${topic}
Subtopic: ${subtopic || topic}
Difficulty: ${mappedDifficulty}

Database Schema:
${typeof schemaText === 'string' ? schemaText : JSON.stringify(schemaText, null, 2)}

Previously Generated Question Summaries (DO NOT REPEAT):
${previousSummary}

Mandatory Requirements:
${mustUseText}

Forbidden Features:
${forbiddenText}

Generate a NEW, ORIGINAL question that:
1. Has NOT been asked before (check previous summaries)
2. Uses different logic/scenarios than previous questions
3. Follows the ${mappedDifficulty} difficulty rules exactly
4. Must use: ${mustUseText !== 'None specified' ? mustUseText : 'appropriate SQL for the topic'}
5. Must NOT use: ${forbiddenText !== 'None specified' ? forbiddenText : 'nothing forbidden'}
6. Is solvable with SELECT statements only (no DDL/DML)
7. Has a clear, testable solution

Return STRICT JSON ONLY. No markdown, no code blocks, just the JSON object.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.8, // Higher temperature for more variety
      max_tokens: 2500
    });

    let responseText = completion.choices[0].message.content.trim();
    
    // Remove markdown code blocks if present
    if (responseText.startsWith('```')) {
      responseText = responseText.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/```\s*$/, '');
    }
    
    const questionData = JSON.parse(responseText);

    // Map difficulty back if needed
    const difficultyMapReverse = {
      'Easy': 'Basics',
      'Medium': 'Intermediate',
      'Hard': 'Advanced'
    };
    const finalDifficulty = difficultyMapReverse[questionData.difficulty] || questionData.difficulty || difficulty;

    // Handle constraints - convert to old format for compatibility
    const constraints = questionData.constraints || {};
    const constraintsOld = {
      mustUseJoin: (constraints.must_use || []).some(k => k.toUpperCase().includes('JOIN')),
      mustUseGroupBy: (constraints.must_use || []).some(k => k.toUpperCase().includes('GROUP BY')),
      mustUseWindow: (constraints.must_use || []).some(k => k.toUpperCase().includes('OVER') || k.toUpperCase().includes('WINDOW')),
      mustUseCTE: (constraints.must_use || []).some(k => k.toUpperCase().includes('WITH') || k.toUpperCase().includes('CTE')),
      mustNotUseSelectStar: (constraints.must_not_use || []).some(k => k.toUpperCase().includes('SELECT *')),
      mustNotUseSubquery: (constraints.must_not_use || []).some(k => k.toUpperCase().includes('SUBQUERY')),
      mustUse: constraints.must_use || [],
      mustNotUse: constraints.must_not_use || []
    };

    // Validate required fields
    if (!questionData.reference_solution_sql) {
      throw new Error('Reference solution SQL is required');
    }
    if (!questionData.prompt) {
      throw new Error('Prompt is required');
    }

    // Validate and structure the response
    return {
      title: questionData.title || `${topic} Practice Question`,
      prompt: questionData.prompt,
      topic: questionData.topic || topic,
      subtopic: questionData.subtopic || subtopic || null,
      difficulty: finalDifficulty,
      schemaContext: schemaContext || JSON.stringify({
        tables: questionData.tables_used || ['Practice.Employees', 'Practice.Departments', 'Practice.Sales']
      }),
      referenceQuery: questionData.reference_solution_sql,
      constraints: JSON.stringify(constraintsOld),
      starterCode: null, // Can be added later if needed
      explanation: questionData.explanation || '',
      commonMistakes: Array.isArray(questionData.common_mistakes) 
        ? questionData.common_mistakes.join('\n') 
        : (questionData.common_mistakes || ''),
      expectedOutputDescription: questionData.expected_output_description || '',
      tablesUsed: questionData.tables_used || []
    };
  } catch (error) {
    console.error('Error generating question:', error);
    console.error('Response text:', completion?.choices[0]?.message?.content);
    throw new Error(`Failed to generate question: ${error.message}`);
  }
}

/**
 * Generates a hint for a SQL question
 * @param {string} questionPrompt - The question prompt
 * @param {string} topic - The topic
 * @returns {Promise<string>} - Hint text
 */
async function generateHint(questionPrompt, topic) {
  try {
    const topicList = getTopicListForAI();
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: `You are a helpful SQL tutor with expertise in all SQL topics. Provide hints that guide students without giving away the solution.

${topicList}

Your hints should:
- Reference the specific topic concept (${topic})
- Guide thinking without revealing syntax
- Suggest breaking down the problem
- Point to relevant SQL patterns or functions
- Be encouraging and educational`
        },
        {
          role: 'user',
          content: `Question: ${questionPrompt}\n\nTopic: ${topic}\n\nProvide a helpful hint (2-3 sentences) that guides the student toward the solution without revealing it completely. Reference the topic concept and suggest an approach.`
        }
      ],
      temperature: 0.7,
      max_tokens: 250
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error generating hint:', error);
    return 'Try breaking down the problem into smaller steps. Consider what SQL patterns are needed for this topic.';
  }
}

/**
 * Explains a user's SQL query
 * @param {string} query - User's SQL query
 * @param {string} questionPrompt - The question they're trying to solve
 * @returns {Promise<string>} - Explanation text
 */
async function explainQuery(query, questionPrompt) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a SQL tutor. Explain what a SQL query does in simple, clear terms.'
        },
        {
          role: 'user',
          content: `Question: ${questionPrompt}\n\nUser's Query:\n${query}\n\nExplain what this query does step by step.`
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error('Error explaining query:', error);
    return 'Unable to generate explanation at this time.';
  }
}

module.exports = {
  generateQuestion,
  generateHint,
  explainQuery
};

