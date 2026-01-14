# Backend API

Express.js API server for SQL Practice App.

## Installation

```bash
npm install
```

## Configuration

Create a `.env` file with:

```env
DB_SERVER=localhost
DB_DATABASE=SqlPracticeDB
DB_USER=your_user
DB_PASSWORD=your_password
DB_PORT=1433
DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true

OPENAI_API_KEY=your_key
JWT_SECRET=your_secret
PORT=3001
```

## Running

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## API Endpoints

### Questions
- `GET /api/questions` - List questions
- `GET /api/questions/:id` - Get question
- `POST /api/questions/generate` - Generate AI question
- `POST /api/questions/:id/run` - Run query (test)
- `POST /api/questions/:id/submit` - Submit for grading
- `GET /api/questions/:id/hint` - Get hint
- `POST /api/questions/:id/explain` - Explain query

### Users
- `POST /api/users` - Create/get user
- `GET /api/users/:id/stats` - Get stats

## Security Features

- SQL injection protection
- Query validation (blocks DROP, ALTER, etc.)
- Timeout protection (5 seconds)
- Row limits (200 max)
- Rate limiting

