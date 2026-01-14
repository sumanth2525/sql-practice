# Database Connection Troubleshooting Guide

## ❌ Current Issue: Connection Timeout

The database connection is timing out. This usually means SQL Server is not accessible via TCP/IP.

## ✅ Step-by-Step Fix

### Step 1: Verify SQL Server is Running

1. Open **Services** (Press `Win + R`, type `services.msc`, press Enter)
2. Look for these services:
   - **SQL Server (SQLEXPRESS)** - Should be **Running**
   - **SQL Server Browser** - Should be **Running** (important for named instances)

3. If not running:
   - Right-click the service → **Start**
   - Right-click → **Properties** → Set **Startup type** to **Automatic**

### Step 2: Enable TCP/IP Protocol

SQL Server Express often has TCP/IP disabled by default.

1. Open **SQL Server Configuration Manager**
   - Press `Win + R`, type `SQLServerManager16.msc` (or `SQLServerManager15.msc` for older versions)
   - Or search "SQL Server Configuration Manager" in Start menu

2. Navigate to:
   - **SQL Server Network Configuration** → **Protocols for SQLEXPRESS**

3. **Enable TCP/IP**:
   - Right-click **TCP/IP** → **Enable**
   - If already enabled, right-click → **Properties**

4. **Configure TCP/IP**:
   - Go to **IP Addresses** tab
   - Scroll to **IPAll** section
   - Note the **TCP Dynamic Ports** value (e.g., 49152)
   - Or set **TCP Port** to **1433** (if you want a fixed port)
   - Click **OK**

5. **Restart SQL Server**:
   - Go back to **SQL Server Services**
   - Right-click **SQL Server (SQLEXPRESS)** → **Restart**

### Step 3: Enable SQL Server Browser (For Named Instances)

1. In **SQL Server Configuration Manager**
2. Go to **SQL Server Services**
3. Find **SQL Server Browser**
4. Right-click → **Start** (if not running)
5. Right-click → **Properties** → Set **Startup type** to **Automatic**

### Step 4: Check Windows Firewall

1. Open **Windows Defender Firewall**
2. Click **Allow an app or feature through Windows Firewall**
3. Ensure **SQL Server** is checked for both **Private** and **Public**
4. If not listed, click **Allow another app** → Browse to SQL Server executable

### Step 5: Test Connection Again

After completing the above steps, test the connection:

```bash
cd backend
node scripts/test-db-connection.js
```

## 🔧 Alternative: Use Shared Memory (Local Only)

If TCP/IP doesn't work, you can try shared memory for local connections:

Update `backend/src/config/database.js` to add:
```javascript
config.options.enableImplicitTransactions = false;
// Try shared memory first
config.options.connectionString = `Server=${serverName};Database=master;Trusted_Connection=True;`;
```

## 📝 Quick Check Commands

### Check SQL Server Services (PowerShell):
```powershell
Get-Service | Where-Object {$_.DisplayName -like "*SQL*"}
```

### Check if SQL Server is listening:
```powershell
netstat -an | findstr :1433
```

### Test connection with sqlcmd (if installed):
```powershell
sqlcmd -S SUMANTH\SQLEXPRESS -E
```

## 🎯 Most Common Issues

1. **TCP/IP not enabled** - Most common for Express installations
2. **SQL Server Browser not running** - Required for named instances
3. **Firewall blocking** - Windows Firewall blocking SQL Server
4. **Wrong server name format** - Try `localhost\SQLEXPRESS` or `127.0.0.1\SQLEXPRESS`

## ✅ After Fixing

Once TCP/IP is enabled and services are running:

1. **Restart backend server**:
   ```bash
   cd backend
   npm run dev
   ```

2. **Test connection**:
   ```bash
   node scripts/test-db-connection.js
   ```

3. **Create database** (if not exists):
   - Run `database/QUICK_SETUP.sql` in SSMS

## 📞 Still Having Issues?

If SSMS can connect but Node.js cannot:
- Check the exact server name format that works in SSMS
- Try using `localhost` instead of machine name
- Verify the port number (check SQL Server Configuration Manager)
- Check Node.js mssql package version compatibility

