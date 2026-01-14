# 🚀 Server Status & Instructions

## ✅ Setup Complete!

I've installed all dependencies and created configuration files.

## ⚠️ IMPORTANT: Update Your Credentials

Before the app will work, you need to update:

### 1. Backend Configuration (`backend/.env`)

Open `backend/.env` and update:
- `DB_USER` - Your SQL Server username (default: `sa`)
- `DB_PASSWORD` - Your SQL Server password
- `OPENAI_API_KEY` - Your OpenAI API key (get from https://platform.openai.com/api-keys)

### 2. Database Setup

Make sure you've run the database setup script:
- Open SQL Server Management Studio (SSMS)
- Run `database/QUICK_SETUP.sql` or `database/schema.sql`
- This creates the `SqlPracticeDB` database

## 🖥️ Servers Status

### Backend Server
- **Status**: Starting on port 3001
- **URL**: http://localhost:3001
- **Health Check**: http://localhost:3001/api/health

### Frontend Server  
- **Status**: Starting on port 3000
- **URL**: http://localhost:3000
- **Opens automatically in browser**

## 🔧 If Servers Don't Start

### Backend Issues:
1. Check `backend/.env` has correct SQL Server credentials
2. Verify SQL Server is running
3. Check port 3001 is not in use
4. View logs in the backend terminal

### Frontend Issues:
1. Check `frontend/.env.local` exists
2. Verify backend is running first
3. Check port 3000 is not in use
4. View logs in the frontend terminal

## 📝 Next Steps

1. **Update credentials** in `backend/.env`
2. **Set up database** (run `database/QUICK_SETUP.sql`)
3. **Generate first question**:
   ```bash
   cd backend
   node scripts/generate-sample-question.js
   ```
4. **Access the app** at http://localhost:3000

## 🛑 To Stop Servers

Press `Ctrl+C` in each terminal window running the servers.

## 📚 Documentation

- `QUICK_START.md` - Quick setup guide
- `REQUIREMENTS.md` - Complete requirements
- `README.md` - Full documentation

