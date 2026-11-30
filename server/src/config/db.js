import 'dotenv/config';
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  // Online hosts run several copies of the server, so each keeps fewer connections.
  connectionLimit: process.env.VERCEL ? 3 : 10,
  // Online databases need an encrypted connection. Set DB_SSL=true for them.
  // DB_CA is the provider's certificate text, only if the provider gives you one.
  ...(process.env.DB_SSL === 'true' && {
    ssl: { rejectUnauthorized: true, ...(process.env.DB_CA && { ca: process.env.DB_CA }) },
  }),
  dateStrings: true, // keep dates as text, so there are no time zone surprises
  decimalNumbers: true, // AVG results arrive as numbers, not text
});

// Every connection uses Philippine time (UTC+8).
pool.on('connection', (connection) => {
  connection.query("SET time_zone = '+08:00'");
});

// Runs several queries as one unit: all succeed, or all are undone.
export async function withTransaction(work) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
