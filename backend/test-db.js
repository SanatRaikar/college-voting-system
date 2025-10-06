const pool = require('./config/database');

async function testConnection() {
  try {
    const [rows] = await pool.execute('SELECT 1 + 1 AS result');
    console.log('✅ Database connection successful');
    console.log('Test query result:', rows[0].result);
    
    // Test if tables exist
    const [tables] = await pool.execute('SHOW TABLES');
    console.log('Available tables:', tables.map(t => Object.values(t)[0]));
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
}

testConnection();