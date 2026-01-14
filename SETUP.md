# Quick Setup Guide

> **See `REQUIREMENTS.md` for complete requirements checklist**

## Prerequisites

- Node.js 18+ installed
- SQL Server running (Express or higher)
- OpenAI API key with credits
- SQL Server Management Studio (SSMS) - recommended

## Step 1: Database Setup

1. Open SQL Server Management Studio (SSMS)
2. Connect to your SQL Server instance
3. Open and execute `database/schema.sql`
4. Verify the database `SqlPracticeDB` was created
5. Verify the `Practice` schema exists with sample tables

## Step 2: Backend Configuration

1. Navigate to `backend` folder
2. Copy environment variables:
   ```bash
   # Create .env file with these values:
   DB_SERVER=localhost
   DB_DATABASE=SqlPracticeDB
   DB_USER=your_sql_server_username
   DB_PASSWORD=your_sql_server_password
   DB_PORT=1433
   DB_ENCRYPT=true
   DB_TRUST_CERTIFICATE=true
   
   OPENAI_API_KEY=sk-your-openai-api-key-here
   JWT_SECRET=your-random-secret-key-here
   PORT=3001
   NODE_ENV=development
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

## Step 3: Frontend Configuration

1. Navigate to `frontend` folder
2. Create `.env.local` file:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Step 4: Access the Application

Open your browser and navigate to: `http://localhost:3000`

## Troubleshooting

### Database Connection Issues
- Ensure SQL Server is running
- Check Windows Authentication vs SQL Authentication
- Verify firewall allows connections on port 1433
- Test connection in SSMS first

### OpenAI API Issues
- Get your API key from https://platform.openai.com/api-keys
- Ensure you have credits in your OpenAI account
- Check rate limits

### Port Conflicts
- Backend default: 3001 (change in backend/.env)
- Frontend default: 3000 (change in frontend/.env.local)

## First Question Generation

The app will automatically generate questions when you:
1. Use the API endpoint: `POST /api/questions/generate`
2. Or manually insert questions into the database

Example API call to generate a question:
```bash
curl -X POST http://localhost:3001/api/questions/generate \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "JOIN",
    "difficulty": "Basics",
    "schemaContext": "Practice schema with Employees, Departments, Sales tables"
  }'
```

