import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('Falta DATABASE_URL. Copia backend/.env.example a backend/.env');
  process.exit(1);
}

function quoteIdent(name) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    throw new Error(`Nombre de base de datos no permitido: ${name}`);
  }
  return `"${name}"`;
}

const target = new URL(databaseUrl);
const dbName = decodeURIComponent(target.pathname.replace(/^\//, ''));
const maintenance = new URL(databaseUrl);
maintenance.pathname = '/postgres';

const maintainer = new pg.Client({ connectionString: maintenance.toString() });
await maintainer.connect();
const exists = await maintainer.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
if (exists.rowCount === 0) {
  await maintainer.query(`CREATE DATABASE ${quoteIdent(dbName)}`);
  console.log(`Base de datos creada: ${dbName}`);
}
await maintainer.end();

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();
const sql = fs.readFileSync(path.join(__dirname, '../sql/init.sql'), 'utf8');
await client.query(sql);
await client.end();

console.log('Esquema listo.');
console.log('Administrador de prueba: admin@unap.edu.pe / Admin123!');
