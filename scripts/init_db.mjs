import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const require = createRequire(import.meta.url);
const dotenv = require(path.join(ROOT_DIR, 'backend', 'node_modules', 'dotenv'));
const mysql = require(path.join(ROOT_DIR, 'backend', 'node_modules', 'mysql2', 'promise.js'));

const envPath = path.join(ROOT_DIR, 'backend', '.env');
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD ?? '';
const DB_NAME = process.env.DB_NAME || 'webdoanvat';

async function main() {
  const schemaPath = path.join(ROOT_DIR, 'database', 'schema.sql');
  const seedPath = path.join(ROOT_DIR, 'database', 'seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  console.log(`Dang ket noi MySQL tai ${DB_USER}@${DB_HOST}:${DB_PORT}...`);

  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    allowPublicKeyRetrieval: true,
    charset: 'utf8mb4',
    multipleStatements: true,
  });

  try {
    console.log('1/2 Dang chay database/schema.sql...');
    await conn.query(schemaSql);

    await conn.changeUser({ database: DB_NAME });

    console.log('2/2 Dang chay database/seed.sql...');
    await conn.query(seedSql);

    const [[prodCount]] = await conn.query('SELECT COUNT(*) AS total FROM products');
    const [[ordCount]] = await conn.query('SELECT COUNT(*) AS total FROM orders');
    const [[userCount]] = await conn.query('SELECT COUNT(*) AS total FROM users');

    console.log(
      `HOAN TAT! DB "${DB_NAME}" da san sang (${prodCount.total} products, ${ordCount.total} orders, ${userCount.total} users).`
    );
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  if (err.code === 'ECONNREFUSED') {
    console.error(
      `\nKhong ket noi duoc MySQL tai ${DB_HOST}:${DB_PORT}. Hay bat MySQL (XAMPP / MySQL Server / Docker Desktop) roi chay lai!`
    );
  } else {
    console.error('\nLoi khoi tao MySQL:', err.message);
  }
  process.exit(1);
});
