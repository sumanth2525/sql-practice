const { getPool, sql } = require('../config/database');
const { validateQuery } = require('../middleware/sqlSafety');
const crypto = require('crypto');

const MAX_QUERY_TIMEOUT_MS = parseInt(process.env.MAX_QUERY_TIMEOUT_MS) || 5000;
const MAX_ROWS_RETURNED = parseInt(process.env.MAX_ROWS_RETURNED) || 200;

/**
 * Executes a SQL query safely with timeout and row limits
 * @param {string} query - SQL query to execute
 * @returns {Promise<Object>} - { success, data, rowsReturned, runtimeMs, error }
 */
async function executeQuery(query) {
  const startTime = Date.now();
  const pool = await getPool();

  // Validate query first
  const validation = validateQuery(query);
  if (!validation.isValid) {
    return {
      success: false,
      error: validation.error,
      status: 'Blocked',
      runtimeMs: 0,
      rowsReturned: 0
    };
  }

  // Add TOP clause if not present and limit rows
  let safeQuery = query.trim();
  const upperQuery = safeQuery.toUpperCase();
  if (!upperQuery.includes(' TOP ')) {
    // Insert TOP after SELECT (handles SELECT DISTINCT, SELECT ALL, etc.)
    const selectMatch = upperQuery.match(/^(\s*SELECT\s+(?:DISTINCT|ALL)?\s*)/i);
    if (selectMatch) {
      const selectPart = safeQuery.substring(0, selectMatch[0].length);
      const rest = safeQuery.substring(selectMatch[0].length);
      safeQuery = selectPart + `TOP ${MAX_ROWS_RETURNED} ` + rest;
    }
  }

  const request = pool.request();
  request.timeout = MAX_QUERY_TIMEOUT_MS;

  try {
    const result = await request.query(safeQuery);
    const runtimeMs = Date.now() - startTime;
    const rows = result.recordset || [];
    const rowsReturned = rows.length;

    // Limit rows in response
    const limitedRows = rows.slice(0, MAX_ROWS_RETURNED);

    // Generate hash of result for comparison
    const resultHash = generateResultHash(limitedRows);

    return {
      success: true,
      data: limitedRows,
      rowsReturned: rowsReturned,
      runtimeMs: runtimeMs,
      resultHash: resultHash,
      status: 'Success'
    };
  } catch (error) {
    const runtimeMs = Date.now() - startTime;
    
    // Check if it's a timeout
    if (error.code === 'ETIMEOUT' || runtimeMs >= MAX_QUERY_TIMEOUT_MS) {
      return {
        success: false,
        error: 'Query execution timeout. Query took longer than ' + MAX_QUERY_TIMEOUT_MS + 'ms.',
        status: 'Timeout',
        runtimeMs: runtimeMs,
        rowsReturned: 0
      };
    }

    return {
      success: false,
      error: error.message || 'Query execution failed',
      status: 'Error',
      runtimeMs: runtimeMs,
      rowsReturned: 0
    };
  }
}

/**
 * Compares two result sets for equivalence
 * @param {Array} actual - Actual query result
 * @param {Array} expected - Expected query result
 * @param {boolean} orderMatters - Whether row order matters
 * @returns {Object} - { isEqual, differences }
 */
function compareResults(actual, expected, orderMatters = false) {
  if (!Array.isArray(actual) || !Array.isArray(expected)) {
    return {
      isEqual: false,
      differences: 'Results must be arrays'
    };
  }

  // Normalize results: sort by all columns if order doesn't matter
  let actualNormalized = actual.map(row => ({ ...row }));
  let expectedNormalized = expected.map(row => ({ ...row }));

  if (!orderMatters) {
    // Sort by creating a composite key from all column values
    const sortKey = (row) => {
      return Object.keys(row)
        .sort()
        .map(key => String(row[key] || ''))
        .join('|');
    };
    actualNormalized.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
    expectedNormalized.sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  }

  // Check row count
  if (actualNormalized.length !== expectedNormalized.length) {
    return {
      isEqual: false,
      differences: `Row count mismatch: expected ${expectedNormalized.length}, got ${actualNormalized.length}`
    };
  }

  // Check columns
  const actualColumns = new Set(Object.keys(actualNormalized[0] || {}));
  const expectedColumns = new Set(Object.keys(expectedNormalized[0] || {}));
  
  if (actualColumns.size !== expectedColumns.size) {
    return {
      isEqual: false,
      differences: `Column count mismatch: expected ${expectedColumns.size}, got ${actualColumns.size}`
    };
  }

  for (const col of expectedColumns) {
    if (!actualColumns.has(col)) {
      return {
        isEqual: false,
        differences: `Missing column: ${col}`
      };
    }
  }

  // Compare rows
  for (let i = 0; i < expectedNormalized.length; i++) {
    const expectedRow = expectedNormalized[i];
    const actualRow = actualNormalized[i];

    for (const col of expectedColumns) {
      const expectedVal = expectedRow[col];
      const actualVal = actualRow[col];

      // Handle NULL comparisons
      if (expectedVal === null || expectedVal === undefined) {
        if (actualVal !== null && actualVal !== undefined) {
          return {
            isEqual: false,
            differences: `Row ${i + 1}, column ${col}: expected NULL, got ${actualVal}`
          };
        }
      } else if (String(expectedVal) !== String(actualVal)) {
        return {
          isEqual: false,
          differences: `Row ${i + 1}, column ${col}: expected "${expectedVal}", got "${actualVal}"`
        };
      }
    }
  }

  return {
    isEqual: true,
    differences: null
  };
}

/**
 * Generates a hash of the result set for quick comparison
 * @param {Array} rows - Result rows
 * @returns {string} - Hash string
 */
function generateResultHash(rows) {
  if (!rows || rows.length === 0) {
    return crypto.createHash('sha256').update('').digest('hex');
  }

  // Normalize and stringify
  const normalized = rows
    .map(row => {
      const sorted = Object.keys(row)
        .sort()
        .reduce((acc, key) => {
          acc[key] = row[key];
          return acc;
        }, {});
      return JSON.stringify(sorted);
    })
    .sort()
    .join('||');

  return crypto.createHash('sha256').update(normalized).digest('hex');
}

/**
 * Validates query against constraints (e.g., must use JOIN, must use GROUP BY)
 * @param {string} query - SQL query
 * @param {Object} constraints - Constraints object
 * @returns {Object} - { isValid, violations }
 */
function validateConstraints(query, constraints) {
  if (!constraints) {
    return { isValid: true, violations: [] };
  }

  const upperQuery = query.toUpperCase();
  const violations = [];

  if (constraints.mustUseJoin && !upperQuery.includes('JOIN')) {
    violations.push('Query must use JOIN');
  }

  if (constraints.mustUseGroupBy && !upperQuery.includes('GROUP BY')) {
    violations.push('Query must use GROUP BY');
  }

  if (constraints.mustUseWindow && !upperQuery.match(/\b(ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|SUM|AVG|COUNT)\s*OVER\b/i)) {
    violations.push('Query must use a window function');
  }

  if (constraints.mustUseCTE && !upperQuery.match(/\bWITH\s+\w+\s+AS\b/i)) {
    violations.push('Query must use a CTE (WITH clause)');
  }

  if (constraints.mustNotUseSelectStar && upperQuery.match(/\bSELECT\s+\*\b/i)) {
    violations.push('Query must not use SELECT *');
  }

  if (constraints.mustNotUseSubquery && upperQuery.match(/\bSELECT\s+[^)]+\s+FROM\s+\(/i)) {
    violations.push('Query must not use subqueries');
  }

  return {
    isValid: violations.length === 0,
    violations: violations
  };
}

module.exports = {
  executeQuery,
  compareResults,
  generateResultHash,
  validateConstraints
};

