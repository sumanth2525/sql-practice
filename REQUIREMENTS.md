# Requirements & Setup Checklist

## What You Need

### 1. **Software Requirements**

#### Required:
- ✅ **Node.js** (v18 or higher)
  - Download from: https://nodejs.org/
  - Verify: `node --version`

- ✅ **SQL Server** (SQL Server Express or higher)
  - Download SQL Server Express (free): https://www.microsoft.com/en-us/sql-server/sql-server-downloads
  - Or use existing SQL Server instance
  - Verify: Connect via SQL Server Management Studio (SSMS)

- ✅ **SQL Server Management Studio (SSMS)** (Optional but recommended)
  - Download: https://docs.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms

- ✅ **OpenAI API Key**
  - Get from: https://platform.openai.com/api-keys
  - You need credits in your OpenAI account
  - Model: GPT-4 (recommended) or GPT-3.5-turbo

#### Optional:
- Git (for version control)
- Code editor (VS Code, etc.)

---

### 2. **Database Setup** (Required)

#### Step 1: Create Database
1. Open SQL Server Management Studio (SSMS)
2. Connect to your SQL Server instance
3. Open `database/schema.sql` or `database/QUICK_SETUP.sql`
4. Execute the script (F5)
5. Verify database `SqlPracticeDB` was created

#### Step 2: Verify Tables
Run this query to verify:
```sql
USE SqlPracticeDB;
SELECT name FROM sys.tables ORDER BY name;
```

You should see:
- Users
- Questions
- Attempts
- UserTopicStats
- Datasets
- QuestionDatasets

#### Step 3: Verify Practice Schema
```sql
SELECT TABLE_SCHEMA + '.' + TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'Practice';
```

Should show:
- Practice.Employees
- Practice.Departments
- Practice.Sales

---

### 3. **Backend Setup** (Required)

#### Step 1: Install Dependencies
```bash
cd backend
npm install
```

#### Step 2: Create `.env` File
Create `backend/.env` with:

```env
# Database Configuration
DB_SERVER=localhost
DB_DATABASE=SqlPracticeDB
DB_USER=your_sql_server_username
DB_PASSWORD=your_sql_server_password
DB_PORT=1433
DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true

# OpenAI API
OPENAI_API_KEY=sk-your-openai-api-key-here

# JWT Secret (any random string)
JWT_SECRET=your-random-secret-key-here-change-this

# Server Configuration
PORT=3001
NODE_ENV=development

# Query Execution Limits
MAX_QUERY_TIMEOUT_MS=5000
MAX_ROWS_RETURNED=200
```

**Important:**
- Replace `DB_USER` and `DB_PASSWORD` with your SQL Server credentials
- Replace `OPENAI_API_KEY` with your actual OpenAI API key
- Change `JWT_SECRET` to a random secure string

#### Step 3: Test Database Connection
```bash
cd backend
node -e "require('dotenv').config(); const {getPool} = require('./src/config/database'); getPool().then(() => {console.log('✅ Connected!'); process.exit(0);}).catch(e => {console.error('❌ Error:', e.message); process.exit(1);});"
```

#### Step 4: Start Backend
```bash
npm run dev
```

Should see: `Server running on port 3001`

---

### 4. **Frontend Setup** (Required)

#### Step 1: Install Dependencies
```bash
cd frontend
npm install
```

#### Step 2: Create `.env.local` File
Create `frontend/.env.local` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

#### Step 3: Start Frontend
```bash
npm run dev
```

Should see: `Ready on http://localhost:3000`

---

### 5. **First Question Generation** (Optional but Recommended)

#### Option A: Generate via API
```bash
curl -X POST http://localhost:3001/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "INNER JOIN",
    "difficulty": "Basics",
    "randomTopic": false
  }'
```

#### Option B: Generate via Script
```bash
cd backend
node scripts/generate-sample-question.js
```

#### Option C: Use Sample Questions
Run `database/sample-questions.sql` to insert manual questions.

---

## Quick Start Checklist

- [ ] Node.js installed (`node --version`)
- [ ] SQL Server running and accessible
- [ ] Database `SqlPracticeDB` created (run `database/schema.sql`)
- [ ] Backend `.env` file created with correct credentials
- [ ] Backend dependencies installed (`npm install` in `backend/`)
- [ ] Backend running (`npm run dev` in `backend/`)
- [ ] Frontend `.env.local` file created
- [ ] Frontend dependencies installed (`npm install` in `frontend/`)
- [ ] Frontend running (`npm run dev` in `frontend/`)
- [ ] OpenAI API key valid and has credits
- [ ] At least one question in database (generate or insert sample)

---

## Common Issues & Solutions

### Issue: "Cannot connect to SQL Server"
**Solution:**
- Verify SQL Server is running
- Check firewall allows port 1433
- Verify credentials in `.env`
- Try Windows Authentication vs SQL Authentication
- Test connection in SSMS first

### Issue: "OpenAI API Error"
**Solution:**
- Verify API key is correct
- Check you have credits in OpenAI account
- Verify API key has access to GPT-4
- Check rate limits

### Issue: "Port already in use"
**Solution:**
- Backend: Change `PORT=3001` in `.env` to different port
- Frontend: Change port with `npm run dev -- -p 3001`
- Update frontend `.env.local` to match

### Issue: "Module not found"
**Solution:**
- Run `npm install` in both `backend/` and `frontend/`
- Delete `node_modules` and `package-lock.json`, then reinstall

### Issue: "Database tables missing"
**Solution:**
- Re-run `database/schema.sql`
- Check you're connected to correct database
- Verify script executed without errors

---

## Testing the Setup

### 1. Test Backend API
```bash
curl http://localhost:3001/api/health
```
Should return: `{"status":"ok","timestamp":"..."}`

### 2. Test Database Connection
```bash
curl http://localhost:3001/api/questions
```
Should return: `{"success":true,"data":[...]}`

### 3. Test Frontend
- Open browser: `http://localhost:3000`
- Should see SQL Practice app interface

### 4. Test Question Generation
```bash
curl -X POST http://localhost:3001/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{"topic":"SELECT","difficulty":"Basics","randomTopic":false}'
```

---

## Next Steps After Setup

1. **Generate Initial Questions**
   ```bash
   cd backend
   node scripts/generate-questions-by-topic.js --difficulty Basics --count 5
   ```

2. **Test in UI**
   - Open `http://localhost:3000`
   - Select a question
   - Write and test SQL queries

3. **Generate More Questions**
   - Use keyword-based generation
   - Use topic-based generation
   - Use API endpoints

---

## Environment Variables Reference

### Backend (.env)
| Variable | Required | Description |
|----------|----------|-------------|
| `DB_SERVER` | Yes | SQL Server hostname |
| `DB_DATABASE` | Yes | Database name (SqlPracticeDB) |
| `DB_USER` | Yes | SQL Server username |
| `DB_PASSWORD` | Yes | SQL Server password |
| `DB_PORT` | No | Port (default: 1433) |
| `OPENAI_API_KEY` | Yes | OpenAI API key |
| `JWT_SECRET` | Yes | Random secret for JWT |
| `PORT` | No | Backend port (default: 3001) |
| `MAX_QUERY_TIMEOUT_MS` | No | Query timeout (default: 5000) |
| `MAX_ROWS_RETURNED` | No | Max rows (default: 200) |

### Frontend (.env.local)
| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API URL |

---

## Support

If you encounter issues:
1. Check error messages in console
2. Verify all requirements are met
3. Check database connection
4. Verify API keys are correct
5. Review logs for specific errors

