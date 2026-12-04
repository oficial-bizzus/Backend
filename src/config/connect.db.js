
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

const envFile =
  process.env.NODE_ENV === 'test'
    ? '.env.test'
    : '.env';

dotenv.config({ path: envFile });

const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306
});

console.log(`Base de datos conectada: ${process.env.DB_NAME}`);

export default db;
