const { Pool } = require('pg');
const bcrypt = require('bcrypt');

// DB connection
const pool = new Pool({
  host: '18.60.245.84',
  user: 'hola_dev_sql_user',
  password: '14ERK}9QKvnB',
  database: 'milisearch'
});

async function checkAdmin() {
  try {
    console.log('Connecting to database to check admin user...');
    
    // Check if admin exists
    const result = await pool.query('SELECT * FROM users WHERE email = $1', ['admin@milisearch.local']);
    
    if (result.rows.length === 0) {
      console.log('Admin user not found in database');
      return;
    }
    
    const admin = result.rows[0];
    console.log('Admin user found:');
    console.log('- ID:', admin.id);
    console.log('- Name:', admin.name);
    console.log('- Email:', admin.email);
    console.log('- Role:', admin.role);
    console.log('- Password hash:', admin.password_hash);
    
    // Test password verification
    const testPassword = 'Admin@12345';
    const passwordMatch = await bcrypt.compare(testPassword, admin.password_hash);
    console.log(`Password verification for "${testPassword}": ${passwordMatch ? 'SUCCESS' : 'FAILED'}`);
    
    // Create a new admin with correct password if verification failed
    if (!passwordMatch) {
      console.log('Creating new password hash for admin...');
      const newHash = await bcrypt.hash(testPassword, 10);
      console.log('New hash:', newHash);
      
      await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, admin.id]);
      console.log('Admin password updated successfully');
    }
    
    await pool.end();
  } catch (error) {
    console.error('Error checking admin:', error);
  }
}

checkAdmin();
