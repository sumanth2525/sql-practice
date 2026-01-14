# Port Configuration

## Current Port Setup

Since port 3000 is already in use, the app is configured to use:

- **Frontend**: Port **3002** (instead of 3000)
- **Backend**: Port **3001** (unchanged)

## Access URLs

- **Frontend App**: http://localhost:3002
- **Backend API**: http://localhost:3001/api
- **Backend Health**: http://localhost:3001/api/health

## To Change Ports

### Change Frontend Port

1. **Option 1: Command line**
   ```bash
   cd frontend
   npm run dev -- -p 3003
   ```

2. **Option 2: Update package.json**
   ```json
   "scripts": {
     "dev": "next dev -p 3002"
   }
   ```

3. **Option 3: Environment variable**
   ```bash
   $env:PORT=3002; npm run dev
   ```

### Change Backend Port

1. Update `backend/.env`:
   ```env
   PORT=3003
   ```

2. Update `frontend/.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3003/api
   ```

3. Restart both servers

## Port Conflicts

If you encounter port conflicts:

1. **Check what's using a port** (Windows):
   ```powershell
   netstat -ano | findstr :3000
   ```

2. **Kill process** (if needed):
   ```powershell
   taskkill /PID <process_id> /F
   ```

3. **Use different ports** as shown above

