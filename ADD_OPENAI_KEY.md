# 🔑 How to Add Your OpenAI API Key

## Quick Steps

### 1. Get Your API Key
- Go to: https://platform.openai.com/api-keys
- Copy your full API key (starts with `sk-proj-` or `sk-`)

### 2. Add to Backend Configuration

**Option A: Edit the file directly**
1. Open `backend/.env` in a text editor
2. Find the line: `OPENAI_API_KEY=your_openai_api_key_here`
3. Replace `your_openai_api_key_here` with your actual API key
4. Save the file

**Option B: Use PowerShell**
```powershell
cd "C:\Users\suman\OneDrive\Desktop\Sql Practice\backend"
notepad .env
```
Then update the `OPENAI_API_KEY` line and save.

### 3. Verify the Key

After adding your key, test it:
```bash
cd backend
node -e "require('dotenv').config(); console.log('Key length:', process.env.OPENAI_API_KEY?.length || 0)"
```

Should show a number (key length), not 0.

## 📝 Example .env File

Your `backend/.env` should look like this:

```env
DB_SERVER=SUMANTH\SQLEXPRESS
DB_DATABASE=SqlPracticeDB
DB_USER=
DB_PASSWORD=
DB_PORT=1433
DB_ENCRYPT=true
DB_TRUST_CERTIFICATE=true
DB_USE_WINDOWS_AUTH=true

OPENAI_API_KEY=sk-proj-your-actual-full-api-key-here
JWT_SECRET=sql-practice-secret-key-change-in-production
PORT=3001
NODE_ENV=development

MAX_QUERY_TIMEOUT_MS=5000
MAX_ROWS_RETURNED=200
```

## ⚠️ Important Notes

1. **Full Key Required**: Make sure you copy the complete API key (usually 50+ characters)
2. **No Spaces**: Don't add spaces around the `=` sign
3. **No Quotes**: Don't wrap the key in quotes
4. **Restart Backend**: After updating, restart the backend server

## ✅ After Adding the Key

1. **Restart backend server**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Test AI generation**:
   ```bash
   node scripts/generate-sample-question.js
   ```

3. **Check for errors**: If you see API errors, verify:
   - Key is correct and complete
   - You have credits in your OpenAI account
   - Key has proper permissions

## 🔒 Security

- Never commit `.env` to git (it's already in `.gitignore`)
- Don't share your API key publicly
- Keep it secure

