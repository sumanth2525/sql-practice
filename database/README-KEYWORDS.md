# SQL Keywords File

The `sql-keywords.txt` file contains a comprehensive list of SQL Server keywords and functions organized by category.

## File Structure

The file is organized into categories:
- Data Manipulation Keywords (SELECT, INSERT, UPDATE, etc.)
- Join Keywords (INNER JOIN, LEFT JOIN, etc.)
- Aggregate Functions (COUNT, SUM, AVG, etc.)
- String Functions (CONCAT, SUBSTRING, etc.)
- Date Functions (GETDATE, DATEADD, etc.)
- Window Functions (ROW_NUMBER, RANK, etc.)
- And many more...

## Using Keywords to Generate Questions

### Method 1: Generate from Specific Keyword

```bash
cd backend
node scripts/generate-questions-from-keywords.js --keyword "INNER JOIN" --difficulty Basics
```

### Method 2: Generate from Category

```bash
# Generate 5 questions from JOIN keywords
node scripts/generate-questions-from-keywords.js --category "JOIN" --count 5 --difficulty Intermediate

# Generate questions from window functions
node scripts/generate-questions-from-keywords.js --category "WINDOW" --difficulty Advanced --count 3
```

### Method 3: Generate from All Keywords

```bash
# Generate 10 questions from all keywords
node scripts/generate-questions-from-keywords.js --file database/sql-keywords.txt --count 10 --difficulty Intermediate
```

## Keyword Categories

The script recognizes these categories:
- **JOIN KEYWORDS** - All join types
- **AGGREGATE FUNCTIONS** - COUNT, SUM, AVG, etc.
- **STRING FUNCTIONS** - String manipulation
- **DATE AND TIME FUNCTIONS** - Date operations
- **WINDOW FUNCTIONS** - Advanced windowing
- **CONDITIONAL OPERATORS** - WHERE clause operators
- And more...

## Adding New Keywords

To add new keywords:
1. Open `database/sql-keywords.txt`
2. Add keywords under appropriate category
3. Use `--` for comments
4. One keyword per line

Example:
```
-- ============================================
-- NEW CATEGORY
-- ============================================
NEW_KEYWORD_1
NEW_KEYWORD_2
```

## Keyword to Topic Mapping

The script automatically maps keywords to topics:
- `INNER JOIN` → "INNER JOIN"
- `COUNT` → "Basic Aggregations"
- `ROW_NUMBER` → "ROW_NUMBER"
- `CONCAT` → "String Functions"
- etc.

This ensures questions are properly categorized in the database.

