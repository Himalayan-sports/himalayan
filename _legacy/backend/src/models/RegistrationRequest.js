const db = require('../config/db');

const RegistrationRequest = {
  create({ id, userId, sportId = null, message = null }) {
    db.prepare(
      'INSERT INTO club_registration_requests (id, user_id, sport_id, message) VALUES (?, ?, ?, ?)'
    ).run(id, userId, sportId, message);
    return RegistrationRequest.findById(id);
  },

  findById(id) {
    return db.prepare('SELECT * FROM club_registration_requests WHERE id = ?').get(id);
  },

  allForUser(userId) {
    return db
      .prepare('SELECT * FROM club_registration_requests WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId);
  },
};

module.exports = RegistrationRequest;
