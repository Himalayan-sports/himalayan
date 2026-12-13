// Populates the database with the club's default demo content
// (sports, coaches, events, gallery, profile). Safe to re-run — uses
// INSERT OR REPLACE so it just refreshes the seed rows.
// Run with: npm run seed  (inside database/)
const { DatabaseSync } = require('node:sqlite');
const { DB_PATH } = require('./config');

const db = new DatabaseSync(DB_PATH);

const profile = {
  club_name: 'Club',
  logo_url: '/club-logo-placeholder.svg',
  color_primary: '#DC2626',
  color_secondary: '#2563EB',
  hero_welcome_text: 'Welcome to our Club',
  hero_intro: 'We are a community of sports enthusiasts. Join us to play, learn, and grow.',
  hero_cta_label: 'Join Us',
  footer_html: '<p>© Club. All rights reserved.</p>',
  community_title: 'More than a club',
  community_text:
    'We are a place where friendships grow, skills develop, and everyone – from 6 to 60 – finds their sporting home.',
  community_subtext:
    'Join over 500 members across 4 sports in our inclusive, family‑oriented community.',
  cta_title: 'Become part of our sports family',
  cta_text:
    'Whether you want to compete, learn, or just have fun – there is a place for you at the Club. Sign up today and discover your new sporting home.',
  cta_button_label: 'Join Us Now',
};

const sports = [
  {
    id: 'football', name: 'Football', slug: 'football',
    description: 'Our adult football programme offers competitive league play, weekly training, and a tight‑knit team atmosphere. Players of all skill levels are welcome.',
    short_description: 'Adult league, training, and community.',
    image: '/images/sports/football-hero.svg', icon: '/images/sports/football-icon.svg',
    featured: 1, priority: 1,
  },
  {
    id: 'kids-football', name: 'Kids Football', slug: 'kids-football',
    description: 'Fun, safe, and inclusive football for children aged 6–12. Our coaches focus on skill development, teamwork, and building confidence.',
    short_description: 'Ages 6–12 – fun, skills, and teamwork.',
    image: '/images/sports/kids-football-hero.svg', icon: '/images/sports/kids-football-icon.svg',
    featured: 0, priority: 2,
  },
  {
    id: 'volleyball-men', name: 'Volleyball Men', slug: 'volleyball-men',
    description: 'Men’s volleyball at competitive and recreational levels. Join a squad or drop in for open sessions.',
    short_description: 'Men’s teams, open sessions, and tournaments.',
    image: '/images/sports/volleyball-men-hero.svg', icon: '/images/sports/volleyball-men-icon.svg',
    featured: 0, priority: 3,
  },
  {
    id: 'volleyball-women', name: 'Volleyball Women', slug: 'volleyball-women',
    description: 'Women’s volleyball with a supportive, energetic community. Compete locally or just play for fitness.',
    short_description: 'Women’s teams, social play, and coaching.',
    image: '/images/sports/volleyball-women-hero.svg', icon: '/images/sports/volleyball-women-icon.svg',
    featured: 0, priority: 4,
  },
];

const coaches = [
  { id: 'coach-1', sport_id: 'football', name: 'Marco Rossi', role: 'Head Coach – First Team', image: '/images/coaches/marco-rossi.svg', description: 'UEFA B licensed, 12 years coaching adult league football.' },
  { id: 'coach-2', sport_id: 'kids-football', name: 'Emma Johansson', role: 'Junior Academy Coach', image: '/images/coaches/emma-johansson.svg', description: 'Specialises in ages 6–12, focused on fun-first skill development.' },
  { id: 'coach-3', sport_id: 'volleyball-men', name: 'Anders Lind', role: 'Head Coach – Men’s Volleyball', image: '/images/coaches/anders-lind.svg', description: 'Former national league player, now leading our men’s squad.' },
  { id: 'coach-4', sport_id: 'volleyball-women', name: 'Sofia Berg', role: 'Head Coach – Women’s Volleyball', image: '/images/coaches/sofia-berg.svg', description: 'Builds competitive teams with a strong, supportive culture.' },
];

const events = [
  { id: 'evt-1', sport_id: 'football', title: 'Football Open Training', date: '2026-10-10', location: 'Club Main Field', description: 'Come and train with the team. Open to all members.' },
  { id: 'evt-2', sport_id: 'kids-football', title: 'Kids Football Fun Day', date: '2026-10-24', location: 'Junior Pitch', description: 'Games, drills, and family fun for our youngest players.' },
  { id: 'evt-3', sport_id: 'volleyball-men', title: 'Men’s Volleyball Tournament', date: '2026-11-07', location: 'Sports Hall A', description: 'Annual inter‑club tournament. Spectators welcome!' },
  { id: 'evt-4', sport_id: null, title: 'Club Summer BBQ', date: '2026-11-21', location: 'Clubhouse Garden', description: 'All members and families are invited. Food, music, and games.' },
];

const gallery = [
  { id: 'gal-1', sport_id: 'football', title: 'First team celebration', image: '/images/gallery/football-celebration.svg', category: 'match' },
  { id: 'gal-2', sport_id: 'kids-football', title: 'Junior training session', image: '/images/gallery/kids-training.svg', category: 'training' },
  { id: 'gal-3', sport_id: 'volleyball-women', title: 'Ladies’ match action', image: '/images/gallery/volleyball-women.svg', category: 'match' },
  { id: 'gal-4', sport_id: null, title: 'Clubhouse renovation', image: '/images/gallery/clubhouse.svg', category: 'community' },
  { id: 'gal-5', sport_id: 'volleyball-men', title: 'Men’s squad photo', image: '/images/gallery/volleyball-men.svg', category: 'team' },
  { id: 'gal-6', sport_id: null, title: 'Family day 2025', image: '/images/gallery/family-day.svg', category: 'community' },
];

function run() {
  db.prepare(`
    INSERT INTO club_profile (id, club_name, logo_url, color_primary, color_secondary, hero_welcome_text, hero_intro, hero_cta_label, footer_html, community_title, community_text, community_subtext, cta_title, cta_text, cta_button_label)
    VALUES (1, @club_name, @logo_url, @color_primary, @color_secondary, @hero_welcome_text, @hero_intro, @hero_cta_label, @footer_html, @community_title, @community_text, @community_subtext, @cta_title, @cta_text, @cta_button_label)
    ON CONFLICT(id) DO UPDATE SET
      club_name=excluded.club_name, logo_url=excluded.logo_url,
      color_primary=excluded.color_primary, color_secondary=excluded.color_secondary,
      hero_welcome_text=excluded.hero_welcome_text, hero_intro=excluded.hero_intro, hero_cta_label=excluded.hero_cta_label,
      footer_html=excluded.footer_html, community_title=excluded.community_title, community_text=excluded.community_text,
      community_subtext=excluded.community_subtext, cta_title=excluded.cta_title, cta_text=excluded.cta_text, cta_button_label=excluded.cta_button_label
  `).run(profile);

  const insertSport = db.prepare(`INSERT OR REPLACE INTO club_sports (id, name, slug, description, short_description, image, icon, featured, priority) VALUES (@id, @name, @slug, @description, @short_description, @image, @icon, @featured, @priority)`);
  for (const s of sports) insertSport.run(s);

  const insertCoach = db.prepare(`INSERT OR REPLACE INTO club_coaches (id, sport_id, name, role, image, description) VALUES (@id, @sport_id, @name, @role, @image, @description)`);
  for (const c of coaches) insertCoach.run(c);

  const insertEvent = db.prepare(`INSERT OR REPLACE INTO club_events (id, sport_id, title, date, location, description) VALUES (@id, @sport_id, @title, @date, @location, @description)`);
  for (const e of events) insertEvent.run(e);

  const insertGallery = db.prepare(`INSERT OR REPLACE INTO club_gallery (id, sport_id, title, image, category) VALUES (@id, @sport_id, @title, @image, @category)`);
  for (const g of gallery) insertGallery.run(g);
}

db.exec('BEGIN');
try {
  run();
  db.exec('COMMIT');
} catch (err) {
  db.exec('ROLLBACK');
  throw err;
}
db.close();

console.log(`Seeded ${DB_PATH}`);
