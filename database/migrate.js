// Creates (or updates) the SQLite database file from schema.sql.
// Run with: npm run migrate  (inside database/)
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { DB_PATH, SCHEMA_PATH } = require('./config');

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new DatabaseSync(DB_PATH);
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');

db.exec(schema);
db.close();

console.log(`Migrated schema into ${DB_PATH}`);
