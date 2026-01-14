# SQL Topic Master List

This document outlines the complete SQL topic coverage in the SQL Practice App. The AI question generator uses this comprehensive list to create questions across all difficulty levels.

## Topic Categories

### 1. SQL Fundamentals
- **SELECT** - Basic SELECT statements
- **FROM** - Table selection
- **WHERE** - Row filtering
- **DISTINCT** - Remove duplicates
- **ORDER BY** - Sorting results (ASC/DESC)
- **TOP** - Limit result rows
- **Aliases** - Column and table aliases (AS)
- **Arithmetic Operations** - Mathematical operations in SELECT
- **Logical Operators** - AND, OR, NOT
- **Comparison Operators** - =, <>, <, >, <=, >=
- **NULL Handling** - IS NULL, IS NOT NULL, COALESCE

### 2. Data Types & Functions
- **Numeric Functions** - ROUND, CEILING, FLOOR, ABS
- **String Functions** - CONCAT, SUBSTRING, CHARINDEX, LEFT, RIGHT, TRIM, REPLACE, UPPER, LOWER, PATINDEX
- **Date Functions** - GETDATE, DATEADD, DATEDIFF, DATENAME, CAST, CONVERT
- **Type Conversion** - CAST, CONVERT between data types

### 3. Filtering & Conditions
- **LIKE** - Pattern matching with wildcards
- **BETWEEN** - Range filtering
- **IN** - Value list matching
- **EXISTS** - Existence checks
- **CASE WHEN** - Conditional logic
- **COALESCE** - NULL handling functions
- **Nested Conditions** - Complex WHERE clauses

### 4. Aggregations & Grouping
- **Basic Aggregations** - COUNT, SUM, AVG, MIN, MAX
- **GROUP BY** - Single and multi-column grouping
- **HAVING** - Filter aggregated results
- **Conditional Aggregation** - Aggregations with CASE WHEN
- **GROUPING SETS** - Multiple grouping levels
- **ROLLUP** - Hierarchical grouping
- **CUBE** - Multi-dimensional grouping

### 5. Joins (CRITICAL)
- **INNER JOIN** - Inner joins
- **LEFT JOIN** - Left outer joins
- **RIGHT JOIN** - Right outer joins
- **FULL OUTER JOIN** - Full outer joins
- **CROSS JOIN** - Cartesian products
- **SELF JOIN** - Joining table to itself
- **Multi-table Joins** - 3+ table joins
- **Join Filters** - ON vs WHERE clause placement

### 6. Subqueries
- **Scalar Subqueries** - Single-value subqueries
- **IN vs EXISTS** - Subquery existence checks
- **Correlated Subqueries** - Subqueries referencing outer query
- **Subqueries in SELECT** - Subqueries as columns
- **Subqueries in FROM** - Derived tables
- **Anti-joins** - NOT EXISTS patterns

### 7. Common Table Expressions (CTEs)
- **Non-recursive CTEs** - Basic WITH clauses
- **Multiple CTEs** - Chained CTEs
- **Recursive CTEs** - Hierarchical data traversal
- **Graph Queries** - Graph-style CTE patterns

### 8. Window Functions (ADVANCED CORE)
- **ROW_NUMBER** - Sequential numbering
- **RANK** - Ranking with gaps
- **DENSE_RANK** - Ranking without gaps
- **NTILE** - Bucket distribution
- **LAG / LEAD** - Previous/next row access
- **FIRST_VALUE / LAST_VALUE** - First/last in partition
- **Running Totals** - Cumulative aggregations
- **Moving Averages** - Window frame aggregations
- **Window Frames** - ROWS/RANGE specifications
- **PARTITION BY** - Window partitioning

### 9. Set Operations
- **UNION** - Union (distinct)
- **UNION ALL** - Union (all rows)
- **INTERSECT** - Set intersection
- **EXCEPT** - Set difference

### 10. Data Modification (Controlled)
- **INSERT** - Inserting rows
- **INSERT SELECT** - Bulk inserts
- **UPDATE** - Updating rows
- **DELETE** - Deleting rows
- **MERGE** - Upsert operations
- **Transactions** - BEGIN, COMMIT, ROLLBACK

### 11. Constraints & Keys
- **PRIMARY KEY** - Primary key constraints
- **FOREIGN KEY** - Referential integrity
- **UNIQUE** - Unique constraints
- **CHECK** - Check constraints

### 12. Indexes & Performance
- **Index Concepts** - Clustered vs non-clustered
- **SARGABILITY** - Search argument ability
- **Query Optimization** - Performance tuning
- **Execution Plans** - Reading query plans

### 13. Views
- **CREATE VIEW** - View creation
- **Indexed Views** - Materialized views

### 14. Stored Procedures & Functions
- **Stored Procedures** - Procedure creation
- **Functions** - Scalar and table-valued functions
- **Error Handling** - TRY/CATCH blocks

### 15. Advanced SQL Server Topics
- **PIVOT / UNPIVOT** - Data transformation
- **JSON Functions** - OPENJSON, FOR JSON
- **Dynamic SQL** - Dynamic query construction
- **Temp Tables** - Temporary tables vs variables

### 16. Analytics & Reporting
- **Cohort Analysis** - Cohort-based metrics
- **Retention Queries** - User retention analysis
- **Funnel Analysis** - Conversion funnels
- **Churn Detection** - Identifying churned users
- **De-duplication** - Removing duplicates
- **Time Series** - Time-based aggregations

### 17. Edge Cases & Traps
- **NULL Pitfalls** - Common NULL mistakes
- **COUNT vs COUNT(col)** - Counting differences
- **WHERE vs HAVING** - Filter placement
- **JOIN Filter Mistakes** - ON vs WHERE in joins
- **DISTINCT vs GROUP BY** - Deduplication methods

### 18. Real-World Case Studies
- **Payroll System** - Payroll calculations
- **HR Analytics** - Human resources reporting
- **Sales Reporting** - Sales metrics and KPIs
- **Financial Statements** - Financial reporting queries

## Difficulty Levels

Each topic is mapped to appropriate difficulty levels:

- **Basics**: Foundational concepts, simple queries
- **Intermediate**: Multi-step queries, joins, aggregations
- **Advanced**: Complex patterns, window functions, optimization

## Using Topics in Question Generation

### Via API

```javascript
// Generate question for specific topic
POST /api/questions/generate
{
  "topic": "INNER JOIN",
  "difficulty": "Intermediate"
}

// Get random topic
GET /api/questions/topics/random?difficulty=Advanced

// List all topics
GET /api/questions/topics/list?difficulty=Basics
GET /api/questions/topics/list?category=joins
```

### Via Script

```bash
# Generate 5 Basic questions
node scripts/generate-questions-by-topic.js --difficulty Basics --count 5

# Generate from joins category
node scripts/generate-questions-by-topic.js --category joins --count 3

# Generate specific topic
node scripts/generate-questions-by-topic.js --topic "Window Functions" --difficulty Advanced
```

## Topic Configuration

Topics are defined in `backend/src/config/topics.js`. You can:
- Add new topics
- Modify difficulty mappings
- Update descriptions
- Add new categories

The AI generator automatically uses this configuration when creating questions.

