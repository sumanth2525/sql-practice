# 🚀 Running the Application

## Current Status

✅ **Backend**: Running on http://localhost:3001  
🔄 **Frontend**: Starting on http://localhost:3002

## Access the Application

The browser should open automatically to:
**http://localhost:3002**

If it doesn't open automatically, manually navigate to:
- Frontend: http://localhost:3002
- Backend API: http://localhost:3001/api

## Server Windows

Two PowerShell windows should have opened:
1. **Backend Server** - Running on port 3001
2. **Frontend Server** - Running on port 3002

## What You Should See

1. **Browser opens** to http://localhost:3002
2. **SQL Practice App** interface loads
3. **Left Panel**: Question area (empty until questions are loaded)
4. **Right Panel**: SQL Editor and Results area

## If You See Errors

### "No questions available"
- Generate a question first:
  ```bash
  cd backend
  node scripts/generate-sample-question.js
  ```

### "Failed to fetch questions"
- Check backend is running (http://localhost:3001/api/health)
- Check database connection
- Verify database exists (run `database/QUICK_SETUP.sql`)

### "Module not found" errors
- Restart frontend server
- Check all dependencies installed: `npm install` in frontend folder

## Quick Test

1. **Check Backend**: http://localhost:3001/api/health
   - Should return: `{"status":"ok"}`

2. **Check Frontend**: http://localhost:3002
   - Should show SQL Practice app

3. **Generate Question** (if none exist):
   ```bash
   cd backend
   node scripts/generate-sample-question.js
   ```

## Stopping Servers

Press `Ctrl+C` in each PowerShell window to stop the servers.

## Restarting

If you need to restart:
```bash
# Backend
cd backend
npm run dev

# Frontend (new terminal)
cd frontend
npm run dev
```

## 🎉 Enjoy Your SQL Practice App!

The application is now running and ready to use!

