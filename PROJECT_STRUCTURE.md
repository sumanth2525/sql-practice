# Project Structure

```
sql-practice-app/
│
├── backend/                    # Node.js/Express API
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js    # SQL Server connection
│   │   ├── middleware/
│   │   │   └── sqlSafety.js    # Query validation & safety
│   │   ├── routes/
│   │   │   ├── questions.js    # Question endpoints
│   │   │   └── users.js        # User endpoints
│   │   ├── services/
│   │   │   ├── aiService.js       # ChatGPT integration
│   │   │   └── queryExecutor.js # Query execution & grading
│   │   └── server.js           # Express app entry point
│   ├── scripts/
│   │   └── generate-sample-question.js
│   ├── package.json
│   └── README.md
│
├── frontend/                   # Next.js React app
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.jsx       # Main app page
│   │   │   ├── layout.jsx     # Root layout
│   │   │   └── globals.css    # Global styles
│   │   ├── components/
│   │   │   ├── SqlEditor.jsx  # Monaco SQL editor
│   │   │   ├── QuestionPanel.jsx # Question display
│   │   │   └── ResultPanel.jsx   # Results display
│   │   └── lib/
│   │       └── api.js         # API client
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── README.md
│
├── database/                   # SQL Server scripts
│   ├── schema.sql             # Main database schema
│   └── sample-questions.sql   # Manual sample questions
│
├── package.json               # Root package.json
├── README.md                  # Main documentation
├── SETUP.md                   # Setup instructions
├── CONTRIBUTING.md            # Contribution guidelines
└── PROJECT_STRUCTURE.md       # This file
```

## Key Components

### Backend (`backend/`)

**Database Configuration** (`config/database.js`)
- SQL Server connection pooling
- Connection management

**SQL Safety** (`middleware/sqlSafety.js`)
- Blocks dangerous keywords (DROP, ALTER, etc.)
- Validates query structure
- Sanitizes input

**Query Executor** (`services/queryExecutor.js`)
- Executes queries safely with timeout
- Compares results for grading
- Validates constraints (must use JOIN, etc.)

**AI Service** (`services/aiService.js`)
- Generates questions via ChatGPT
- Provides hints and explanations
- Uses GPT-4 for quality

**Routes**
- Questions: CRUD, generate, run, submit, hint, explain
- Users: Create, stats

### Frontend (`frontend/`)

**Main Page** (`app/page.jsx`)
- Orchestrates all components
- Manages state and API calls
- Handles user interactions

**SQL Editor** (`components/SqlEditor.jsx`)
- Monaco Editor integration
- Run/Submit/Explain buttons
- Format and reset functionality

**Question Panel** (`components/QuestionPanel.jsx`)
- Displays question, hints, explanations
- Tabbed interface
- Schema visualization

**Result Panel** (`components/ResultPanel.jsx`)
- Shows query results in table
- Displays errors and status
- Shows runtime and row counts

### Database (`database/`)

**Schema** (`schema.sql`)
- Core tables: Users, Questions, Attempts, Stats
- Practice schema with sample data
- Indexes for performance

**Sample Questions** (`sample-questions.sql`)
- Manual questions if AI unavailable
- Covers basics to advanced topics

## Data Flow

1. **User writes SQL** → Frontend sends to `/api/questions/:id/run`
2. **Backend validates** → SQL safety middleware checks query
3. **Query executes** → Safe execution with timeout/limits
4. **Results returned** → Frontend displays in ResultPanel
5. **User submits** → `/api/questions/:id/submit` grades query
6. **Grading** → Compare results + validate constraints
7. **Logging** → Save attempt to database
8. **Stats update** → Update user progress

## Security Layers

1. **Frontend**: Input validation
2. **Middleware**: SQL keyword blocking
3. **Executor**: Timeout, row limits, sandbox schema
4. **Database**: Restricted permissions (SELECT only)

## Extension Points

- Add new question types in `aiService.js`
- Add new constraints in `queryExecutor.js`
- Add UI features in `components/`
- Add analytics in `routes/users.js`

