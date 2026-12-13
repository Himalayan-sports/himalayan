const db = require('../config/db');

/**
 * @typedef {Object} ClubUser
 * @property {string} id
 * @property {string} email
 * @property {string} password_hash
 * @property {'VISITOR'|'MEMBER'|'COACH'|'ADMIN'} role
 * @property {'PENDING'|'ACTIVE'|'SUSPENDED'} status
 * @property {string} created_at
 */

const User = {
  findByEmail(email) {
    return db.prepare('SELECT * FROM club_users WHERE email = ?').get(email);
  },

  findById(id) {
    return db.prepare('SELECT * FROM club_users WHERE id = ?').get(id);
  },

  create({ id, email, passwordHash, role = 'MEMBER', status = 'PENDING' }) {
    db.prepare(
      'INSERT INTO club_users (id, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)'
    ).run(id, email, passwordHash, role, status);
    return User.findById(id);
  },

  toPublic(user) {
    if (!user) return null;
    const { password_hash, ...publicUser } = user;
    return publicUser;
  },
};

module.exports = User;
