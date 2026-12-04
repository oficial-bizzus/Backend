import dotenv from 'dotenv';
import fs from 'fs';
import { Sequelize } from 'sequelize';

// En pruebas (NODE_ENV=test, que vitest define automáticamente) se usa
// .env.test si existe, para no tocar la base de datos de desarrollo.
const envFile =
  process.env.NODE_ENV === 'test' && fs.existsSync('.env.test')
    ? '.env.test'
    : '.env';

dotenv.config({ path: envFile });

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false
  }
);

export default sequelize;
