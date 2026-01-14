const sql = require('mssql');
require('dotenv').config();

// Support Windows Authentication when user/password are not provided
const useWindowsAuth = process.env.DB_USE_WINDOWS_AUTH === 'true' || 
                       (!process.env.DB_USER && !process.env.DB_PASSWORD);

// For SQL Server Express, try different connection approaches
const serverName = process.env.DB_SERVER || 'localhost';
const port = parseInt(process.env.DB_PORT) || 1433;

const config = {
  server: serverName,
  database: process.env.DB_DATABASE || 'SqlPracticeDB',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true',
    trustServerCertificate: process.env.DB_TRUST_CERTIFICATE === 'true',
    enableArithAbort: true,
    // Increase timeout for connection
    connectTimeout: 30000,
    requestTimeout: 30000
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

// For named instances (like SQLEXPRESS), don't specify port
// The mssql driver handles named instances automatically via the server name
if (!serverName.includes('\\') && port) {
  config.port = port;
}

// Add authentication based on Windows Auth or SQL Auth
if (useWindowsAuth) {
  // Windows Authentication - use integrated security
  config.options.trustedConnection = true;
  // Alternative: use integratedSecurity for some drivers
  config.options.integratedSecurity = true;
} else {
  // SQL Server Authentication
  config.user = process.env.DB_USER;
  config.password = process.env.DB_PASSWORD;
}

let pool = null;

async function getPool() {
  if (!pool) {
    try {
      pool = await sql.connect(config);
      console.log('Connected to SQL Server');
    } catch (err) {
      console.error('Database connection error:', err);
      throw err;
    }
  }
  return pool;
}

async function closePool() {
  if (pool) {
    await pool.close();
    pool = null;
  }
}

module.exports = {
  getPool,
  closePool,
  sql
};

