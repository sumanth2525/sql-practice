/**
 * Complete SQL Topic Master List
 * Used by AI question generator to create questions across all difficulty levels
 */

const SQL_TOPICS = {
  // 1. SQL Fundamentals
  fundamentals: {
    'SELECT': { difficulty: ['Basics'], description: 'Basic SELECT statements' },
    'FROM': { difficulty: ['Basics'], description: 'Table selection' },
    'WHERE': { difficulty: ['Basics'], description: 'Row filtering' },
    'DISTINCT': { difficulty: ['Basics'], description: 'Remove duplicates' },
    'ORDER BY': { difficulty: ['Basics'], description: 'Sorting results (ASC/DESC)' },
    'TOP': { difficulty: ['Basics'], description: 'Limit result rows' },
    'Aliases': { difficulty: ['Basics'], description: 'Column and table aliases (AS)' },
    'Arithmetic Operations': { difficulty: ['Basics'], description: 'Mathematical operations in SELECT' },
    'Logical Operators': { difficulty: ['Basics'], description: 'AND, OR, NOT' },
    'Comparison Operators': { difficulty: ['Basics'], description: '=, <>, <, >, <=, >=' },
    'NULL Handling': { difficulty: ['Basics', 'Intermediate'], description: 'IS NULL, IS NOT NULL, COALESCE' }
  },

  // 2. Data Types & Functions
  dataTypes: {
    'Numeric Functions': { difficulty: ['Basics', 'Intermediate'], description: 'ROUND, CEILING, FLOOR, ABS' },
    'String Functions': { difficulty: ['Basics', 'Intermediate'], description: 'CONCAT, SUBSTRING, CHARINDEX, LEFT, RIGHT, TRIM, REPLACE, UPPER, LOWER, PATINDEX' },
    'Date Functions': { difficulty: ['Intermediate', 'Advanced'], description: 'GETDATE, DATEADD, DATEDIFF, DATENAME, CAST, CONVERT' },
    'Type Conversion': { difficulty: ['Intermediate'], description: 'CAST, CONVERT between data types' }
  },

  // 3. Filtering & Conditions
  filtering: {
    'LIKE': { difficulty: ['Basics', 'Intermediate'], description: 'Pattern matching with wildcards' },
    'BETWEEN': { difficulty: ['Basics'], description: 'Range filtering' },
    'IN': { difficulty: ['Basics', 'Intermediate'], description: 'Value list matching' },
    'EXISTS': { difficulty: ['Intermediate', 'Advanced'], description: 'Existence checks' },
    'CASE WHEN': { difficulty: ['Intermediate'], description: 'Conditional logic' },
    'COALESCE': { difficulty: ['Intermediate'], description: 'NULL handling functions' },
    'Nested Conditions': { difficulty: ['Intermediate'], description: 'Complex WHERE clauses' }
  },

  // 4. Aggregations & Grouping
  aggregations: {
    'Basic Aggregations': { difficulty: ['Basics'], description: 'COUNT, SUM, AVG, MIN, MAX' },
    'GROUP BY': { difficulty: ['Basics', 'Intermediate'], description: 'Single and multi-column grouping' },
    'HAVING': { difficulty: ['Intermediate'], description: 'Filter aggregated results' },
    'Conditional Aggregation': { difficulty: ['Intermediate', 'Advanced'], description: 'Aggregations with CASE WHEN' },
    'GROUPING SETS': { difficulty: ['Advanced'], description: 'Multiple grouping levels' },
    'ROLLUP': { difficulty: ['Advanced'], description: 'Hierarchical grouping' },
    'CUBE': { difficulty: ['Advanced'], description: 'Multi-dimensional grouping' }
  },

  // 5. Joins (CRITICAL)
  joins: {
    'INNER JOIN': { difficulty: ['Basics', 'Intermediate'], description: 'Inner joins' },
    'LEFT JOIN': { difficulty: ['Intermediate'], description: 'Left outer joins' },
    'RIGHT JOIN': { difficulty: ['Intermediate'], description: 'Right outer joins' },
    'FULL OUTER JOIN': { difficulty: ['Intermediate', 'Advanced'], description: 'Full outer joins' },
    'CROSS JOIN': { difficulty: ['Intermediate', 'Advanced'], description: 'Cartesian products' },
    'SELF JOIN': { difficulty: ['Intermediate', 'Advanced'], description: 'Joining table to itself' },
    'Multi-table Joins': { difficulty: ['Intermediate', 'Advanced'], description: '3+ table joins' },
    'Join Filters': { difficulty: ['Intermediate'], description: 'ON vs WHERE clause placement' }
  },

  // 6. Subqueries
  subqueries: {
    'Scalar Subqueries': { difficulty: ['Intermediate'], description: 'Single-value subqueries' },
    'IN vs EXISTS': { difficulty: ['Intermediate', 'Advanced'], description: 'Subquery existence checks' },
    'Correlated Subqueries': { difficulty: ['Advanced'], description: 'Subqueries referencing outer query' },
    'Subqueries in SELECT': { difficulty: ['Intermediate'], description: 'Subqueries as columns' },
    'Subqueries in FROM': { difficulty: ['Intermediate'], description: 'Derived tables' },
    'Anti-joins': { difficulty: ['Advanced'], description: 'NOT EXISTS patterns' }
  },

  // 7. Common Table Expressions (CTEs)
  ctes: {
    'Non-recursive CTEs': { difficulty: ['Intermediate'], description: 'Basic WITH clauses' },
    'Multiple CTEs': { difficulty: ['Intermediate', 'Advanced'], description: 'Chained CTEs' },
    'Recursive CTEs': { difficulty: ['Advanced'], description: 'Hierarchical data traversal' },
    'Graph Queries': { difficulty: ['Advanced'], description: 'Graph-style CTE patterns' }
  },

  // 8. Window Functions (ADVANCED CORE)
  windowFunctions: {
    'ROW_NUMBER': { difficulty: ['Intermediate', 'Advanced'], description: 'Sequential numbering' },
    'RANK': { difficulty: ['Intermediate', 'Advanced'], description: 'Ranking with gaps' },
    'DENSE_RANK': { difficulty: ['Intermediate', 'Advanced'], description: 'Ranking without gaps' },
    'NTILE': { difficulty: ['Advanced'], description: 'Bucket distribution' },
    'LAG / LEAD': { difficulty: ['Advanced'], description: 'Previous/next row access' },
    'FIRST_VALUE / LAST_VALUE': { difficulty: ['Advanced'], description: 'First/last in partition' },
    'Running Totals': { difficulty: ['Advanced'], description: 'Cumulative aggregations' },
    'Moving Averages': { difficulty: ['Advanced'], description: 'Window frame aggregations' },
    'Window Frames': { difficulty: ['Advanced'], description: 'ROWS/RANGE specifications' },
    'PARTITION BY': { difficulty: ['Intermediate', 'Advanced'], description: 'Window partitioning' }
  },

  // 9. Set Operations
  setOperations: {
    'UNION': { difficulty: ['Intermediate'], description: 'Union (distinct)' },
    'UNION ALL': { difficulty: ['Intermediate'], description: 'Union (all rows)' },
    'INTERSECT': { difficulty: ['Intermediate', 'Advanced'], description: 'Set intersection' },
    'EXCEPT': { difficulty: ['Intermediate', 'Advanced'], description: 'Set difference' }
  },

  // 10. Data Modification (Controlled)
  dataModification: {
    'INSERT': { difficulty: ['Basics', 'Intermediate'], description: 'Inserting rows' },
    'INSERT SELECT': { difficulty: ['Intermediate'], description: 'Bulk inserts' },
    'UPDATE': { difficulty: ['Intermediate'], description: 'Updating rows' },
    'DELETE': { difficulty: ['Intermediate'], description: 'Deleting rows' },
    'MERGE': { difficulty: ['Advanced'], description: 'Upsert operations' },
    'Transactions': { difficulty: ['Advanced'], description: 'BEGIN, COMMIT, ROLLBACK' }
  },

  // 11. Constraints & Keys
  constraints: {
    'PRIMARY KEY': { difficulty: ['Basics'], description: 'Primary key constraints' },
    'FOREIGN KEY': { difficulty: ['Intermediate'], description: 'Referential integrity' },
    'UNIQUE': { difficulty: ['Basics'], description: 'Unique constraints' },
    'CHECK': { difficulty: ['Intermediate'], description: 'Check constraints' }
  },

  // 12. Indexes & Performance
  performance: {
    'Index Concepts': { difficulty: ['Intermediate', 'Advanced'], description: 'Clustered vs non-clustered' },
    'SARGABILITY': { difficulty: ['Advanced'], description: 'Search argument ability' },
    'Query Optimization': { difficulty: ['Advanced'], description: 'Performance tuning' },
    'Execution Plans': { difficulty: ['Advanced'], description: 'Reading query plans' }
  },

  // 13. Views
  views: {
    'CREATE VIEW': { difficulty: ['Intermediate'], description: 'View creation' },
    'Indexed Views': { difficulty: ['Advanced'], description: 'Materialized views' }
  },

  // 14. Stored Procedures & Functions
  procedures: {
    'Stored Procedures': { difficulty: ['Advanced'], description: 'Procedure creation' },
    'Functions': { difficulty: ['Advanced'], description: 'Scalar and table-valued functions' },
    'Error Handling': { difficulty: ['Advanced'], description: 'TRY/CATCH blocks' }
  },

  // 15. Advanced SQL Server Topics
  advanced: {
    'PIVOT / UNPIVOT': { difficulty: ['Advanced'], description: 'Data transformation' },
    'JSON Functions': { difficulty: ['Advanced'], description: 'OPENJSON, FOR JSON' },
    'Dynamic SQL': { difficulty: ['Advanced'], description: 'Dynamic query construction' },
    'Temp Tables': { difficulty: ['Intermediate', 'Advanced'], description: 'Temporary tables vs variables' }
  },

  // 16. Analytics & Reporting
  analytics: {
    'Cohort Analysis': { difficulty: ['Advanced'], description: 'Cohort-based metrics' },
    'Retention Queries': { difficulty: ['Advanced'], description: 'User retention analysis' },
    'Funnel Analysis': { difficulty: ['Advanced'], description: 'Conversion funnels' },
    'Churn Detection': { difficulty: ['Advanced'], description: 'Identifying churned users' },
    'De-duplication': { difficulty: ['Intermediate', 'Advanced'], description: 'Removing duplicates' },
    'Time Series': { difficulty: ['Advanced'], description: 'Time-based aggregations' }
  },

  // 17. Edge Cases & Traps
  edgeCases: {
    'NULL Pitfalls': { difficulty: ['Intermediate', 'Advanced'], description: 'Common NULL mistakes' },
    'COUNT vs COUNT(col)': { difficulty: ['Intermediate'], description: 'Counting differences' },
    'WHERE vs HAVING': { difficulty: ['Intermediate'], description: 'Filter placement' },
    'JOIN Filter Mistakes': { difficulty: ['Intermediate', 'Advanced'], description: 'ON vs WHERE in joins' },
    'DISTINCT vs GROUP BY': { difficulty: ['Intermediate'], description: 'Deduplication methods' }
  },

  // 18. Real-World Case Studies
  realWorld: {
    'Payroll System': { difficulty: ['Intermediate', 'Advanced'], description: 'Payroll calculations' },
    'HR Analytics': { difficulty: ['Intermediate', 'Advanced'], description: 'Human resources reporting' },
    'Sales Reporting': { difficulty: ['Intermediate', 'Advanced'], description: 'Sales metrics and KPIs' },
    'Financial Statements': { difficulty: ['Advanced'], description: 'Financial reporting queries' }
  }
};

/**
 * Get all topics flattened with metadata
 */
function getAllTopics() {
  const topics = [];
  for (const category in SQL_TOPICS) {
    for (const topic in SQL_TOPICS[category]) {
      topics.push({
        name: topic,
        category: category,
        difficulty: SQL_TOPICS[category][topic].difficulty,
        description: SQL_TOPICS[category][topic].description
      });
    }
  }
  return topics;
}

/**
 * Get topics by difficulty level
 */
function getTopicsByDifficulty(difficulty) {
  return getAllTopics().filter(t => t.difficulty.includes(difficulty));
}

/**
 * Get topics by category
 */
function getTopicsByCategory(category) {
  if (!SQL_TOPICS[category]) return [];
  return Object.keys(SQL_TOPICS[category]).map(topic => ({
    name: topic,
    category: category,
    ...SQL_TOPICS[category][topic]
  }));
}

/**
 * Get random topic for question generation
 */
function getRandomTopic(difficulty = null) {
  const topics = difficulty ? getTopicsByDifficulty(difficulty) : getAllTopics();
  if (topics.length === 0) return null;
  return topics[Math.floor(Math.random() * topics.length)];
}

/**
 * Get topic list as formatted string for AI prompts
 */
function getTopicListForAI() {
  let list = 'COMPLETE SQL TOPIC MASTER LIST:\n\n';
  
  const categories = [
    { name: 'SQL Fundamentals', key: 'fundamentals' },
    { name: 'Data Types & Functions', key: 'dataTypes' },
    { name: 'Filtering & Conditions', key: 'filtering' },
    { name: 'Aggregations & Grouping', key: 'aggregations' },
    { name: 'Joins (CRITICAL)', key: 'joins' },
    { name: 'Subqueries', key: 'subqueries' },
    { name: 'Common Table Expressions (CTEs)', key: 'ctes' },
    { name: 'Window Functions (ADVANCED CORE)', key: 'windowFunctions' },
    { name: 'Set Operations', key: 'setOperations' },
    { name: 'Data Modification', key: 'dataModification' },
    { name: 'Constraints & Keys', key: 'constraints' },
    { name: 'Indexes & Performance', key: 'performance' },
    { name: 'Views', key: 'views' },
    { name: 'Stored Procedures & Functions', key: 'procedures' },
    { name: 'Advanced SQL Server Topics', key: 'advanced' },
    { name: 'Analytics & Reporting', key: 'analytics' },
    { name: 'Edge Cases & Traps', key: 'edgeCases' },
    { name: 'Real-World Case Studies', key: 'realWorld' }
  ];

  categories.forEach((cat, idx) => {
    list += `${idx + 1}. ${cat.name}\n`;
    const topics = SQL_TOPICS[cat.key];
    if (topics) {
      Object.keys(topics).forEach(topic => {
        list += `   - ${topic}: ${topics[topic].description} (${topics[topic].difficulty.join(', ')})\n`;
      });
    }
    list += '\n';
  });

  return list;
}

module.exports = {
  SQL_TOPICS,
  getAllTopics,
  getTopicsByDifficulty,
  getTopicsByCategory,
  getRandomTopic,
  getTopicListForAI
};

