# Guide: Generating Questions from Keywords

This guide explains how to use SQL keywords to automatically generate practice questions.

## Quick Start

### 1. Generate Question for Single Keyword

```bash
cd backend
node scripts/generate-questions-from-keywords.js --keyword "INNER JOIN" --difficulty Basics
```

### 2. Generate Multiple Questions from Category

```bash
# Generate 5 questions from JOIN keywords
node scripts/generate-questions-from-keywords.js --category "JOIN" --count 5 --difficulty Intermediate
```

### 3. Generate from All Keywords

```bash
# Generate 10 questions from all keywords in file
node scripts/generate-questions-from-keywords.js --file database/sql-keywords.txt --count 10
```

## Keyword File Structure

The `sql-keywords.txt` file is organized into categories:

```
-- ============================================
-- JOIN KEYWORDS
-- ============================================
INNER JOIN
LEFT JOIN
RIGHT JOIN
...
```

## Available Categories

- **JOIN KEYWORDS** - All join types
- **AGGREGATE FUNCTIONS** - COUNT, SUM, AVG, MIN, MAX
- **STRING FUNCTIONS** - CONCAT, SUBSTRING, LEFT, RIGHT, etc.
- **DATE AND TIME FUNCTIONS** - GETDATE, DATEADD, DATEDIFF, etc.
- **WINDOW FUNCTIONS** - ROW_NUMBER, RANK, LAG, LEAD, etc.
- **CONDITIONAL OPERATORS** - LIKE, BETWEEN, IN, EXISTS
- **SET OPERATIONS** - UNION, INTERSECT, EXCEPT
- And many more...

## Examples

### Example 1: Generate JOIN Questions

```bash
# Generate 3 Basic JOIN questions
node scripts/generate-questions-from-keywords.js --category "JOIN" --count 3 --difficulty Basics
```

This will generate questions for:
- INNER JOIN
- LEFT JOIN  
- RIGHT JOIN

### Example 2: Generate Window Function Questions

```bash
# Generate Advanced window function questions
node scripts/generate-questions-from-keywords.js --category "WINDOW" --difficulty Advanced --count 5
```

This will generate questions for:
- ROW_NUMBER
- RANK
- DENSE_RANK
- LAG/LEAD
- Window frames

### Example 3: Generate String Function Questions

```bash
# Generate Intermediate string function questions
node scripts/generate-questions-from-keywords.js --category "STRING" --difficulty Intermediate --count 4
```

## Keyword to Topic Mapping

The script automatically maps keywords to appropriate topics:

| Keyword | Mapped Topic |
|---------|-------------|
| INNER JOIN | INNER JOIN |
| COUNT | Basic Aggregations |
| ROW_NUMBER | ROW_NUMBER |
| CONCAT | String Functions |
| GETDATE | Date Functions |
| WITH | Non-recursive CTEs |
| EXISTS | IN vs EXISTS |

## Adding Custom Keywords

1. Open `database/sql-keywords.txt`
2. Add keywords under appropriate category
3. Use `--` for comments
4. One keyword per line

Example:
```
-- ============================================
-- CUSTOM FUNCTIONS
-- ============================================
MY_CUSTOM_FUNCTION
ANOTHER_FUNCTION
```

## Best Practices

1. **Start Small**: Generate 1-2 questions first to test
2. **Use Appropriate Difficulty**: Match difficulty to keyword complexity
3. **Check Existing Questions**: Script skips duplicates automatically
4. **Rate Limiting**: Script includes delays to avoid API rate limits
5. **Review Generated Questions**: Always review AI-generated questions before using

## Troubleshooting

### "No keywords found"
- Check that `--file` path is correct
- Verify keyword file exists
- Check category name matches (case-insensitive partial match)

### "Question already exists"
- Script automatically skips duplicates
- This is normal behavior
- Use different difficulty or topic if needed

### API Rate Limits
- Script includes 2-second delays between requests
- If you hit limits, wait and retry
- Consider generating in smaller batches

## Output

The script provides:
- ✅ Successfully generated questions (with Question IDs)
- ⏭️ Skipped questions (already exist)
- ❌ Failed questions (with error messages)

Example output:
```
📊 GENERATION SUMMARY
============================================================
✅ Successfully generated: 3
⏭️  Skipped (already exist): 1
❌ Failed: 0

📝 Generated Questions:
   - Q1: Find Employees with Departments
   - Q2: Calculate Department Salaries
   - Q3: Rank Employees by Salary
```

## Next Steps

After generating questions:
1. Review questions in database
2. Test questions in the UI
3. Adjust difficulty if needed
4. Generate more questions for other keywords

