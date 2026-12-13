const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');
const { dbPath } = require('./env');

if (!fs.existsSync(dbPath)) {
  throw new Error(
    `Database file not found at ${dbPath}.\n` +
      'Run "npm install && npm run reset" inside the database/ folder first.'
  );
}

const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON');

module.exports = db;
