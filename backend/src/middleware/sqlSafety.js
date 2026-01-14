// SQL Safety Middleware - Blocks dangerous SQL operations

const BLOCKED_KEYWORDS = [
  'DROP', 'ALTER', 'TRUNCATE', 'DELETE', 'UPDATE', 'INSERT',
  'EXEC', 'EXECUTE', 'SP_', 'XP_', 'CREATE', 'GRANT', 'REVOKE',
  'DENY', 'BACKUP', 'RESTORE', 'SHUTDOWN', 'KILL'
];

const ALLOWED_KEYWORDS = ['SELECT'];

/**
 * Validates SQL query for safety
 * @param {string} query - SQL query to validate
 * @returns {Object} { isValid: boolean, error: string }
 */
function validateQuery(query) {
  if (!query || typeof query !== 'string') {
    return { isValid: false, error: 'Query must be a non-empty string' };
  }

  const upperQuery = query.toUpperCase().trim();

  // Check for blocked keywords
  for (const keyword of BLOCKED_KEYWORDS) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'i');
    if (regex.test(query)) {
      return {
        isValid: false,
        error: `Blocked keyword detected: ${keyword}. Only SELECT queries are allowed.`
      };
    }
  }

  // Ensure query starts with SELECT
  if (!upperQuery.startsWith('SELECT')) {
    return {
      isValid: false,
      error: 'Only SELECT queries are allowed. Query must start with SELECT.'
    };
  }

  // Check for semicolon injection attempts
  if (query.includes(';') && query.split(';').length > 2) {
    return {
      isValid: false,
      error: 'Multiple statements detected. Only single SELECT queries are allowed.'
    };
  }

  // Check query length (prevent extremely long queries)
  if (query.length > 10000) {
    return {
      isValid: false,
      error: 'Query exceeds maximum length of 10,000 characters.'
    };
  }

  return { isValid: true, error: null };
}

/**
 * Sanitizes query by removing comments and extra whitespace
 * @param {string} query - SQL query to sanitize
 * @returns {string} - Sanitized query
 */
function sanitizeQuery(query) {
  // Remove SQL comments (-- and /* */)
  let sanitized = query
    .replace(/--.*$/gm, '') // Remove single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, ''); // Remove multi-line comments

  // Normalize whitespace
  sanitized = sanitized.replace(/\s+/g, ' ').trim();

  return sanitized;
}

/**
 * Middleware to validate SQL queries before execution
 */
function sqlSafetyMiddleware(req, res, next) {
  if (req.body.query || req.body.submittedQuery) {
    const query = req.body.query || req.body.submittedQuery;
    const validation = validateQuery(query);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: validation.error,
        status: 'Blocked'
      });
    }

    // Attach sanitized query to request
    req.body.sanitizedQuery = sanitizeQuery(query);
  }

  next();
}

module.exports = {
  validateQuery,
  sanitizeQuery,
  sqlSafetyMiddleware,
  BLOCKED_KEYWORDS
};

