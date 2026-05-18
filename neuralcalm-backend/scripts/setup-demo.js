import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'neuralcalm_db';

const rootDir = path.resolve(process.cwd());
const schemaPath = path.resolve(rootDir, 'database', 'schema.sql');
const seedPath = path.resolve(rootDir, 'database', 'seed.sql');

function requireFile(p) {
  if (!fs.existsSync(p)) {
    throw new Error(`Missing required file: ${p}`);
  }
  return fs.readFileSync(p, 'utf8');
}

async function checkMySQL() {
  const conn = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD });
  await conn.query('SELECT 1');
  await conn.end();
}

async function run() {
  console.log('[setup-demo] Starting demo DB setup...');

  // 1) Check MySQL connectivity
  try {
    await checkMySQL();
  } catch (e) {
    console.error('[setup-demo] MySQL is not running or credentials are wrong.');
    console.error(e?.message || e);
    return;
  }

  // 2) Load SQL files
  const schemaSql = requireFile(schemaPath);
  const seedSql = requireFile(seedPath);

  // 3) Connect to MySQL (without db) and drop/create
  const conn = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD });

  console.log(`[setup-demo] Ensuring database ${DB_NAME} exists...`);
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);

  console.log('[setup-demo] Recreating schema (DROP + CREATE all tables via schema.sql)...');
  await conn.query(`USE \`${DB_NAME}\`;`);

  // schema.sql in this repo creates tables IF NOT EXISTS; requirement asks DROP + CREATE.
  // To honor requirement deterministically, we truncate by dropping tables explicitly first.
  // (If user later changes schema.sql to include DROP, this block still works.)
  const dropOrder = [
    'ai_chat_messages',
    'monthly_reports',
    'consultations',
    'realtime_sessions',
    'stress_analyses',
    'otp_verifications',
    'doctors',
    'users',
  ];
  for (const t of dropOrder) {
    await conn.query(`DROP TABLE IF EXISTS \`${t}\`;`);
  }

  // Now execute schema
  await conn.query(schemaSql);

  console.log('[setup-demo] Seeding demo data...');
  await conn.query(seedSql);

  await conn.end();

  // 4) Print seeded counts
  const countsConn = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD, database: DB_NAME });
  const tables = dropOrder;
  const counts = {};
  for (const t of tables) {
    const [rows] = await countsConn.query(`SELECT COUNT(*) AS count FROM \`${t}\``);
    counts[t] = rows?.[0]?.count ?? 0;
  }
  await countsConn.end();

  console.log('[setup-demo] Seeded counts:');
  console.log(counts);

  console.log('\n[setup-demo] Demo credentials (as seeded in database/seed.sql):');
  console.log('Patients (user): john.doe@example.com / Jane Smith / Mike / Sarah / David (password is bcrypt placeholder in seed.sql; use real login flow seeds only if you update hashes).');
  console.log('Doctors: robert.smith@example.com, emily.clarke@example.com, james.patel@example.com.');
  console.log('\n[setup-demo] NOTE: seed.sql uses placeholder bcrypt hashes. If your login expects real password hashes, update seed.sql to use hashes generated from known demo passwords.');
}

run().catch((e) => {
  console.error('[setup-demo] Setup failed:', e);
  process.exit(1);
});

