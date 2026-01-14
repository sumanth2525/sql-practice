/**
 * Test database connection script
 * Usage: node scripts/test-db-connection.js
 */

require('dotenv').config({ path: '../.env' });
const { getPool, sql } = require('../src/config/database');

async function testConnection() {
  console.log('🔍 Testing database connection...\n');
  console.log('Configuration:');
  console.log(`  Server: ${process.env.DB_SERVER || 'localhost'}`);
  console.log(`  Database: ${process.env.DB_DATABASE || 'SqlPracticeDB'}`);
  console.log(`  Port: ${process.env.DB_PORT || 1433}`);
  console.log(`  Windows Auth: ${process.env.DB_USE_WINDOWS_AUTH === 'true' || (!process.env.DB_USER && !process.env.DB_PASSWORD) ? 'Yes' : 'No'}`);
  console.log(`  User: ${process.env.DB_USER || '(Windows Auth)'}`);
  console.log('');

  try {
    console.log('⏳ Attempting to connect...');
    const pool = await getPool();
    console.log('✅ Connected to SQL Server!\n');

    // Test basic query
    console.log('📊 Testing basic query...');
    const result = await pool.request().query('SELECT @@VERSION AS Version, DB_NAME() AS CurrentDatabase, SYSTEM_USER AS CurrentUser');
    const info = result.recordset[0];
    
    console.log('✅ Query executed successfully!\n');
    console.log('Server Information:');
    console.log(`  SQL Server Version: ${info.Version.split('\n')[0]}`);
    console.log(`  Current Database: ${info.CurrentDatabase}`);
    console.log(`  Current User: ${info.CurrentUser}`);
    console.log('');

    // Check if SqlPracticeDB exists
    console.log('🔍 Checking if SqlPracticeDB exists...');
    const dbCheck = await pool.request().query(`
      SELECT name FROM sys.databases WHERE name = 'SqlPracticeDB'
    `);
    
    if (dbCheck.recordset.length > 0) {
      console.log('✅ SqlPracticeDB database exists!\n');
      
      // Switch to SqlPracticeDB and check tables
      await pool.request().query('USE SqlPracticeDB');
      console.log('📋 Checking tables in SqlPracticeDB...');
      
      const tables = await pool.request().query(`
        SELECT TABLE_SCHEMA, TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_TYPE = 'BASE TABLE'
        ORDER BY TABLE_SCHEMA, TABLE_NAME
      `);
      
      if (tables.recordset.length > 0) {
        console.log(`✅ Found ${tables.recordset.length} tables:\n`);
        tables.recordset.forEach(table => {
          console.log(`  - ${table.TABLE_SCHEMA}.${table.TABLE_NAME}`);
        });
      } else {
        console.log('⚠️  No tables found. Run database/schema.sql to create tables.');
      }
      
      // Check Practice schema
      console.log('\n🔍 Checking Practice schema...');
      const practiceTables = await pool.request().query(`
        SELECT TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_SCHEMA = 'Practice'
        ORDER BY TABLE_NAME
      `);
      
      if (practiceTables.recordset.length > 0) {
        console.log(`✅ Found ${practiceTables.recordset.length} Practice schema tables:\n`);
        practiceTables.recordset.forEach(table => {
          console.log(`  - Practice.${table.TABLE_NAME}`);
        });
      } else {
        console.log('⚠️  Practice schema not found. Run database/schema.sql to create it.');
      }
      
    } else {
      console.log('⚠️  SqlPracticeDB database does not exist.');
      console.log('   Please run database/QUICK_SETUP.sql or database/schema.sql to create it.\n');
    }

    await pool.close();
    console.log('\n✅ Database connection test completed successfully!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Database connection failed!\n');
    console.error('Error details:');
    console.error(`  Message: ${error.message}`);
    console.error(`  Code: ${error.code || 'N/A'}`);
    
    if (error.message.includes('Login failed')) {
      console.error('\n💡 Troubleshooting:');
      console.error('  - Check SQL Server credentials in backend/.env');
      console.error('  - Verify SQL Server is running');
      console.error('  - For Windows Auth, ensure your Windows user has SQL Server access');
    } else if (error.message.includes('Cannot open database')) {
      console.error('\n💡 Troubleshooting:');
      console.error('  - Database does not exist. Run database/QUICK_SETUP.sql');
      console.error('  - Check database name in backend/.env');
    } else if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
      console.error('\n💡 Troubleshooting:');
      console.error('  - SQL Server is not running');
      console.error('  - Check server name and port in backend/.env');
      console.error('  - Verify firewall allows connections on port 1433');
    }
    
    process.exit(1);
  }
}

testConnection();

