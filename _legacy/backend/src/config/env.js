const path = require('path');
require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  // Defaults to the sibling ../database/data/club.sqlite file so the API
  // works out of the box without a .env, but can be overridden.
  dbPath: process.env.CLUB_DB_PATH
    ? path.resolve(__dirname, '../../', process.env.CLUB_DB_PATH)
    : path.resolve(__dirname, '../../../database/data/club.sqlite'),
};
