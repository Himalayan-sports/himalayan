const db = require('../config/db');

function toSportData(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    shortDescription: row.short_description,
    image: row.image,
    icon: row.icon,
    featured: !!row.featured,
    priority: row.priority,
  };
}

const Sport = {
  all() {
    return db
      .prepare('SELECT * FROM club_sports ORDER BY priority ASC')
      .all()
      .map(toSportData);
  },

  findBySlug(slug) {
    const row = db.prepare('SELECT * FROM club_sports WHERE slug = ?').get(slug);
    return row ? toSportData(row) : null;
  },

  coachesFor(sportId) {
    return db
      .prepare('SELECT * FROM club_coaches WHERE sport_id = ?')
      .all(sportId)
      .map((c) => ({
        id: c.id,
        sportId: c.sport_id,
        name: c.name,
        role: c.role,
        image: c.image,
        description: c.description,
      }));
  },

  eventsFor(sportId) {
    return db
      .prepare('SELECT * FROM club_events WHERE sport_id = ? ORDER BY date ASC')
      .all(sportId)
      .map((e) => ({
        id: e.id,
        sportId: e.sport_id,
        title: e.title,
        date: e.date,
        location: e.location,
        description: e.description,
      }));
  },

  allEvents() {
    return db
      .prepare('SELECT * FROM club_events ORDER BY date ASC')
      .all()
      .map((e) => ({
        id: e.id,
        sportId: e.sport_id,
        title: e.title,
        date: e.date,
        location: e.location,
        description: e.description,
      }));
  },
};

module.exports = Sport;
