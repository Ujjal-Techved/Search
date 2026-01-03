const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// DB connection from environment variables
const pool = new Pool({
  host: process.env.PGHOST || '18.60.245.84',
  user: process.env.PGUSER || 'hola_dev_sql_user',
  password: process.env.PGPASSWORD || '14ERK}9QKvnB',
  database: process.env.PGDATABASE || 'milisearch',
});

async function runMigrations() {
  try {
    const dir = path.resolve(__dirname, 'migrations');
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();
    
    for (const file of files) {
      const sql = fs.readFileSync(path.join(dir, file), 'utf8');
      console.log(`Running migration: ${file}`);
      await pool.query(sql);
      console.log(`Completed migration: ${file}`);
    }
    
    console.log('All migrations completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
