const { Pool } = require('pg');

// DB connection from environment variables
const pool = new Pool({
  host: '18.60.245.84',
  user: 'hola_dev_sql_user',
  password: '14ERK}9QKvnB',
  database: 'milisearch',
  ssl: false
});

async function verifyConnection() {
  try {
    console.log('Attempting to connect to PostgreSQL...');
    const client = await pool.connect();
    console.log('Connection successful!');
    
    const res = await client.query('SELECT NOW() as time');
    console.log('Database time:', res.rows[0].time);
    
    client.release();
    process.exit(0);
  } catch (error) {
    console.error('Connection failed:', error);
    process.exit(1);
  }
}

verifyConnection();
