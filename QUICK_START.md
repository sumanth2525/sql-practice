# 🚀 Quick Start Guide

Get the SQL Practice App running in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js
node --version  # Should be 18+

# Check npm
npm --version
```

## 1️⃣ Database Setup (2 minutes)

1. Open SQL Server Management Studio (SSMS)
2. Connect to your SQL Server
3. Open `database/QUICK_SETUP.sql`
4. Execute (F5)
5. ✅ Done! Database created with sample data

## 2️⃣ Backend Setup (2 minutes)

```bash
cd backend

# Install dependencies
npm install

# Create .env file
# Copy the template below and fill in your values
```

Create `backend/.env`:
```env
DB_SERVER=localhost
DB_DATABASE=SqlPracticeDB
DB_USER=your_username
DB_PASSWORD=your_password
DB_PORT=1433
DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true

OPENAI_API_KEY=sk-your-key-here
JWT_SECRET=change-this-to-random-string
PORT=3001
```

```bash
# Start backend
npm run dev
```

✅ Backend running on http://localhost:3001

## 3️⃣ Frontend Setup (1 minute)

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:3001/api" > .env.local

# Start frontend
npm run dev
```

✅ Frontend running on http://localhost:3000

## 4️⃣ Generate First Question

Open new terminal:

```bash
cd backend
node scripts/generate-sample-question.js
```

Or use the API:
```bash
curl -X POST http://localhost:3001/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{"topic":"SELECT","difficulty":"Basics"}'
```

## 5️⃣ Test It!

1. Open browser: http://localhost:3000
2. You should see the SQL Practice app
3. Select a question
4. Write SQL and test!

---

## Troubleshooting

**Backend won't start?**
- Check `.env` file exists and has correct values
- Verify SQL Server is running
- Check port 3001 is not in use

**Frontend won't start?**
- Check `.env.local` exists
- Verify backend is running first
- Check port 3000 is not in use

**No questions showing?**
- Generate a question (step 4)
- Or run `database/sample-questions.sql`

**Database connection error?**
- Verify SQL Server credentials in `.env`
- Test connection in SSMS first
- Check firewall settings

---

## What's Next?

- Generate more questions: `node scripts/generate-questions-by-topic.js --difficulty Basics --count 5`
- Explore topics: See `TOPICS.md`
- Generate from keywords: See `database/README-KEYWORDS.md`

For detailed requirements, see `REQUIREMENTS.md`

