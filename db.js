import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  port: process.env.DB_PORT || 3306,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'blog',
});

async function testConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    console.log(pool)
    conn.release();
    console.log('Database connesso con successo');
  } catch (err) {
    console.error('Errore connessione al database:', err.message);
  }
}

testConnection();

export default pool;
