/**
 * Diagnostic script to help troubleshoot SQL Server connection
 */

require('dotenv').config({ path: '../.env' });
const sql = require('mssql');

const serverName = process.env.DB_SERVER || 'localhost';
console.log('🔍 SQL Server Connection Diagnostics\n');
console.log('Current Configuration:');
console.log(`  Server: ${serverName}`);
console.log(`  Database: ${process.env.DB_DATABASE || 'SqlPracticeDB'}`);
console.log(`  Port: ${process.env.DB_PORT || 1433}`);
console.log(`  Windows Auth: ${process.env.DB_USE_WINDOWS_AUTH === 'true' || (!process.env.DB_USER && !process.env.DB_PASSWORD) ? 'Yes' : 'No'}\n`);

// Test different connection methods
const connectionTests = [
  {
    name: 'Method 1: Named Instance (no port)',
    config: {
      server: serverName,
      database: 'master', // Try master first
      options: {
        trustedConnection: true,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 10000
      }
    }
  },
  {
    name: 'Method 2: localhost with instance',
    config: {
      server: 'localhost\\SQLEXPRESS',
      database: 'master',
      options: {
        trustedConnection: true,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 10000
      }
    }
  },
  {
    name: 'Method 3: 127.0.0.1 with instance',
    config: {
      server: '127.0.0.1\\SQLEXPRESS',
      database: 'master',
      options: {
        trustedConnection: true,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 10000
      }
    }
  },
  {
    name: 'Method 4: With dynamic port (no port specified)',
    config: {
      server: serverName,
      database: 'master',
      options: {
        trustedConnection: true,
        trustServerCertificate: true,
        enableArithAbort: true,
        connectTimeout: 10000,
        instanceName: 'SQLEXPRESS'
      }
    }
  }
];

async function testConnection(test) {
  try {
    console.log(`Testing: ${test.name}...`);
    const pool = await sql.connect(test.config);
    const result = await pool.request().query('SELECT @@VERSION AS Version, @@SERVERNAME AS ServerName');
    console.log(`✅ SUCCESS! Connected to: ${result.recordset[0].ServerName}`);
    console.log(`   Version: ${result.recordset[0].Version.split('\n')[0]}\n`);
    await pool.close();
    return { success: true, config: test.config };
  } catch (error) {
    console.log(`❌ Failed: ${error.message}\n`);
    return { success: false, error: error.message };
  }
}

async function runDiagnostics() {
  console.log('Testing different connection methods...\n');
  
  for (const test of connectionTests) {
    const result = await testConnection(test);
    if (result.success) {
      console.log('\n✅ Found working connection method!');
      console.log('\nUpdate your backend/.env with:');
      if (test.config.server.includes('localhost') || test.config.server.includes('127.0.0.1')) {
        console.log(`DB_SERVER=${test.config.server}`);
      } else {
        console.log(`DB_SERVER=${test.config.server}`);
      }
      console.log('DB_USE_WINDOWS_AUTH=true');
      console.log('DB_ENCRYPT=true');
      console.log('DB_TRUST_CERTIFICATE=true\n');
      process.exit(0);
    }
    await new Promise(resolve => setTimeout(resolve, 1000)); // Small delay between tests
  }
  
  console.log('\n❌ All connection methods failed.\n');
  console.log('💡 Troubleshooting Steps:');
  console.log('1. Verify SQL Server is running:');
  console.log('   - Open Services (services.msc)');
  console.log('   - Check "SQL Server (SQLEXPRESS)" is Running');
  console.log('   - Check "SQL Server Browser" is Running (for named instances)\n');
  console.log('2. Enable TCP/IP Protocol:');
  console.log('   - Open SQL Server Configuration Manager');
  console.log('   - SQL Server Network Configuration > Protocols for SQLEXPRESS');
  console.log('   - Enable TCP/IP protocol\n');
  console.log('3. Check Firewall:');
  console.log('   - Windows Firewall should allow SQL Server');
  console.log('   - Port 1433 (or dynamic port) should be open\n');
  console.log('4. Test connection in SSMS:');
  console.log('   - Try connecting to SUMANTH\\SQLEXPRESS in SSMS');
  console.log('   - If SSMS works but this doesn\'t, check connection string format\n');
  
  process.exit(1);
}

runDiagnostics();

