# SQL Practice App

A LeetCode-style SQL practice application built with Next.js, Node.js, SQL Server, and ChatGPT integration.

## Features

- **AI-Generated Questions**: Automatically generates SQL practice questions using ChatGPT
- **Comprehensive Topic Coverage**: 20+ topic categories covering SQL fundamentals to advanced concepts
- **Safe Query Execution**: Sandboxed SQL execution with security checks
- **Real-time Validation**: Compares your queries against reference solutions
- **Progress Tracking**: Tracks your attempts, scores, and topic mastery
- **Interactive UI**: Split-panel interface with SQL editor and results
- **Hints & Explanations**: Get AI-powered hints and query explanations
- **Topic Master List**: Complete SQL curriculum from beginner to expert level

## Architecture

- **Frontend**: Next.js 14 with React, Monaco Editor, Tailwind CSS
- **Backend**: Node.js/Express API
- **Database**: SQL Server (with practice schema)
- **AI**: OpenAI GPT-4 for question generation

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- SQL Server (local or remote)
- OpenAI API key

### 1. Database Setup

1. Open SQL Server Management Studio (SSMS)
2. Run the schema script:
   ```sql
   -- Execute database/schema.sql
   ```
3. This creates:
   - `SqlPracticeDB` database
   - All required tables (Users, Questions, Attempts, etc.)
   - Sample practice data in `Practice` schema

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env` file from `.env.example`:
```env
DB_SERVER=localhost
DB_DATABASE=SqlPracticeDB
DB_USER=your_sql_user
DB_PASSWORD=your_sql_password
DB_PORT=1433
DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true

OPENAI_API_KEY=your_openai_api_key_here
JWT_SECRET=your_jwt_secret_key_here
PORT=3001
```

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

Start the frontend:
```bash
npm run dev
```

Visit `http://localhost:3000` in your browser.

## Usage

### For Students

1. **Select a Track**: Choose Basics, Intermediate, or Advanced
2. **Read the Question**: Understand what the query should do
3. **Write SQL**: Use the Monaco editor to write your solution
4. **Run**: Test your query without submitting
5. **Submit**: Submit for grading and track your progress
6. **Get Help**: Use hints and explanations when stuck

### For Admins

- Manage questions via API endpoints
- View analytics in the database
- Generate new questions using AI

## API Endpoints

### Questions
- `GET /api/questions` - List all questions
- `GET /api/questions/:id` - Get question details
- `POST /api/questions/generate` - Generate new question (AI)
- `POST /api/questions/:id/run` - Execute query (test)
- `POST /api/questions/:id/submit` - Submit for grading
- `GET /api/questions/:id/hint` - Get hint
- `POST /api/questions/:id/explain` - Explain query

### Topics
- `GET /api/questions/topics/list` - Get all available topics (optional: ?difficulty=Basics&category=joins)
- `GET /api/questions/topics/random` - Get random topic (optional: ?difficulty=Intermediate)

### Users
- `POST /api/users` - Create/get user
- `GET /api/users/:id/stats` - Get user statistics

## Security Features

- **Query Validation**: Blocks DROP, ALTER, DELETE, etc.
- **Sandbox Execution**: Queries run in isolated Practice schema
- **Timeout Protection**: 5-second query timeout
- **Row Limits**: Maximum 200 rows returned
- **SQL Injection Protection**: Parameterized queries and validation

## Database Schema

### Core Tables
- `Users` - User accounts
- `Questions` - Practice questions
- `Attempts` - User submission history
- `UserTopicStats` - Progress tracking
- `Datasets` - Managed datasets

### Practice Schema
- `Practice.Employees` - Sample employee data
- `Practice.Departments` - Department data
- `Practice.Sales` - Sales transaction data

## SQL Topics Covered

The app includes a **complete SQL topic master list** with 20+ categories:

1. **SQL Fundamentals** - SELECT, WHERE, ORDER BY, DISTINCT, TOP, Aliases
2. **Data Types & Functions** - Numeric, String, Date/Time functions
3. **Filtering & Conditions** - LIKE, BETWEEN, IN, EXISTS, CASE WHEN
4. **Aggregations & Grouping** - COUNT, SUM, AVG, GROUP BY, HAVING
5. **Joins (CRITICAL)** - INNER, LEFT, RIGHT, FULL OUTER, CROSS, SELF joins
6. **Subqueries** - Scalar, correlated, IN vs EXISTS, anti-joins
7. **Common Table Expressions (CTEs)** - Non-recursive, recursive, graph queries
8. **Window Functions** - ROW_NUMBER, RANK, LAG/LEAD, running totals, frames
9. **Set Operations** - UNION, INTERSECT, EXCEPT
10. **Data Modification** - INSERT, UPDATE, DELETE, MERGE, Transactions
11. **Constraints & Keys** - PRIMARY KEY, FOREIGN KEY, UNIQUE, CHECK
12. **Indexes & Performance** - Clustered/non-clustered, SARGABILITY, optimization
13. **Views** - CREATE VIEW, indexed views
14. **Stored Procedures & Functions** - Procedures, functions, error handling
15. **Advanced SQL Server** - PIVOT/UNPIVOT, JSON, Dynamic SQL, Temp tables
16. **Analytics & Reporting** - Cohort analysis, retention, funnels, churn
17. **Edge Cases & Traps** - NULL pitfalls, COUNT differences, WHERE vs HAVING
18. **Real-World Case Studies** - Payroll, HR, Sales, Financial reporting

## Question Generation

### Method 1: Generate from Topics

Generate questions using the topic master list:

```bash
# Generate a random question
curl -X POST http://localhost:3001/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{"randomTopic": true, "difficulty": "Intermediate"}'

# Generate for specific topic
curl -X POST http://localhost:3001/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{"topic": "INNER JOIN", "difficulty": "Basics"}'

# Using the script (generates multiple)
cd backend
node scripts/generate-questions-by-topic.js --difficulty Basics --count 5
node scripts/generate-questions-by-topic.js --category joins --count 3
node scripts/generate-questions-by-topic.js --topic "Window Functions" --difficulty Advanced
```

### Method 2: Generate from SQL Keywords

Generate questions based on SQL keywords from `database/sql-keywords.txt`:

```bash
# Generate question for specific keyword
cd backend
node scripts/generate-questions-from-keywords.js --keyword "INNER JOIN" --difficulty Basics

# Generate 5 questions from JOIN keywords category
node scripts/generate-questions-from-keywords.js --category "JOIN" --count 5 --difficulty Intermediate

# Generate questions from all keywords
node scripts/generate-questions-from-keywords.js --file database/sql-keywords.txt --count 10 --difficulty Intermediate

# Generate Advanced questions for window functions
node scripts/generate-questions-from-keywords.js --category "WINDOW" --difficulty Advanced --count 3
```

The keyword file (`database/sql-keywords.txt`) contains 200+ SQL keywords organized by category. See `database/README-KEYWORDS.md` for details.

## Development Roadmap

### MVP ✅
- [x] Basic UI with editor
- [x] Question generation via ChatGPT
- [x] Comprehensive topic master list (20+ categories)
- [x] Safe query execution
- [x] Result comparison
- [x] Attempt logging
- [x] Topic-based question generation

### V2 (Next)
- [ ] Topic tracks + difficulty selection UI
- [ ] Hints + solution explanations
- [ ] User progress dashboard with topic mastery
- [ ] Daily challenges
- [ ] Topic filtering in UI

### V3 (Future)
- [ ] Adaptive learning (weak-topic targeting)
- [ ] Spaced repetition
- [ ] Timed contests
- [ ] Leaderboards
- [ ] Topic-specific learning paths

## Troubleshooting

### Database Connection Issues
- Verify SQL Server is running
- Check firewall settings
- Ensure SQL authentication is enabled
- Verify credentials in `.env`

### OpenAI API Errors
- Check API key is valid
- Verify you have credits
- Check rate limits

### Query Execution Errors
- Ensure Practice schema exists
- Check query syntax
- Verify user has SELECT permissions

## License

MIT

## Contributing

Contributions welcome! Please open issues or pull requests.

