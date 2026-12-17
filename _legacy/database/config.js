const path = require('path');

// Single source of truth for where the SQLite file lives on disk.
// Both `database/` scripts and the backend API import this so they
// can never disagree about the path.
const DB_PATH = process.env.CLUB_DB_PATH || path.join(__dirname, 'data', 'club.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

module.exports = { DB_PATH, SCHEMA_PATH };
