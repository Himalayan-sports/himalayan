const db = require('../config/db');

function toGalleryItem(row) {
  return {
    id: row.id,
    sportId: row.sport_id,
    title: row.title,
    image: row.image,
    category: row.category,
  };
}

const Gallery = {
  all() {
    return db.prepare('SELECT * FROM club_gallery').all().map(toGalleryItem);
  },

  forSport(sportId) {
    return db
      .prepare('SELECT * FROM club_gallery WHERE sport_id = ?')
      .all(sportId)
      .map(toGalleryItem);
  },
};

module.exports = Gallery;
