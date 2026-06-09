const fs = require('fs');
const path = require('path');
const { open } = require('sqlite');
const sqlite3 = require('sqlite3');

let db;

async function getDb() {
  if (db) return db;
  const dbFile = process.env.DB_FILE || './database/arablingo.sqlite';
  const absoluteDbFile = path.resolve(process.cwd(), dbFile);
  fs.mkdirSync(path.dirname(absoluteDbFile), { recursive: true });

  db = await open({
    filename: absoluteDbFile,
    driver: sqlite3.Database,
  });
  await db.exec('PRAGMA foreign_keys = ON;');
  return db;
}

async function setupDatabase() {
  const database = await getDb();
  const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  await database.exec(schema);
}

module.exports = { getDb, setupDatabase };
