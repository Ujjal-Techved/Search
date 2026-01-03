// Direct migration script with hardcoded values
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Explicitly set database connection
const pool = new Pool({
  host: '18.60.245.84',
  user: 'hola_dev_sql_user',
  password: '14ERK}9QKvnB',
  database: 'milisearch'
});

async function runMigrations() {
  try {
    console.log('Connecting to database: milisearch');
    
    // Test connection
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as time');
    console.log('Connection successful! Server time:', result.rows[0].time);
    client.release();
    
    // Run migrations
    const dir = path.resolve(__dirname, 'migrations');
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.sql')).sort();
    
    for (const file of files) {
      const sql = fs.readFileSync(path.join(dir, file), 'utf8');
      console.log(`Running migration: ${file}`);
      await pool.query(sql);
      console.log(`Completed migration: ${file}`);
    }
    
    console.log('All migrations completed successfully');
    
    // Create admin user
    const adminEmail = 'admin@milisearch.local';
    const adminPassword = '$2b$10$3euPcmQFCiblsZeEu5s7p.9wVsWGcVwZKWjUmLwLZWQZDpZ9VZ9nO'; // hashed 'Admin@12345'
    const adminName = 'Admin';
    
    const userExists = await pool.query('SELECT id FROM users WHERE email = $1', [adminEmail]);
    if (userExists.rows.length === 0) {
      await pool.query(
        `INSERT INTO users (name, email, password_hash, role, level, status)
         VALUES ($1, $2, $3, 'admin', 'admin', 'active')`,
        [adminName, adminEmail, adminPassword]
      );
      console.log('Admin user created:', adminEmail);
    } else {
      console.log('Admin user already exists:', adminEmail);
    }
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
