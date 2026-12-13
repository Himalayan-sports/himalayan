-- Club Platform database schema (SQLite)
-- One club per deployment, so most tables are simple flat lists keyed by id/slug.

PRAGMA foreign_keys = ON;

-- Roles a user account can hold.
CREATE TABLE IF NOT EXISTS club_roles (
  id          TEXT PRIMARY KEY,      -- VISITOR | MEMBER | COACH | ADMIN
  description TEXT
);

-- Member / admin accounts.
CREATE TABLE IF NOT EXISTS club_users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'MEMBER' REFERENCES club_roles(id),
  status        TEXT NOT NULL DEFAULT 'PENDING', -- PENDING | ACTIVE | SUSPENDED
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Sign-up requests waiting on admin approval (e.g. joining a sport).
CREATE TABLE IF NOT EXISTS club_registration_requests (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES club_users(id) ON DELETE CASCADE,
  sport_id    TEXT,
  message     TEXT,
  status      TEXT NOT NULL DEFAULT 'PENDING', -- PENDING | APPROVED | REJECTED
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Single-row table holding the club's editable profile/config.
CREATE TABLE IF NOT EXISTS club_profile (
  id                    INTEGER PRIMARY KEY CHECK (id = 1),
  club_name             TEXT NOT NULL,
  logo_url              TEXT,
  color_primary         TEXT,
  color_secondary       TEXT,
  hero_welcome_text     TEXT,
  hero_intro            TEXT,
  hero_cta_label        TEXT,
  footer_html           TEXT,
  community_title       TEXT,
  community_text        TEXT,
  community_subtext     TEXT,
  cta_title             TEXT,
  cta_text              TEXT,
  cta_button_label      TEXT
);

-- Free-form key/value settings not worth their own column.
CREATE TABLE IF NOT EXISTS club_settings (
  key   TEXT PRIMARY KEY,
  value TEXT
);

CREATE TABLE IF NOT EXISTS club_sports (
  id                 TEXT PRIMARY KEY,
  name               TEXT NOT NULL,
  slug               TEXT NOT NULL UNIQUE,
  description        TEXT,
  short_description  TEXT,
  image              TEXT,
  icon               TEXT,
  featured           INTEGER NOT NULL DEFAULT 0,
  priority           INTEGER NOT NULL DEFAULT 100
);

CREATE TABLE IF NOT EXISTS club_events (
  id          TEXT PRIMARY KEY,
  sport_id    TEXT REFERENCES club_sports(id) ON DELETE SET NULL,
  title       TEXT NOT NULL,
  date        TEXT NOT NULL,
  location    TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS club_coaches (
  id          TEXT PRIMARY KEY,
  sport_id    TEXT REFERENCES club_sports(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  role        TEXT,
  image       TEXT,
  description TEXT
);

CREATE TABLE IF NOT EXISTS club_gallery (
  id       TEXT PRIMARY KEY,
  sport_id TEXT REFERENCES club_sports(id) ON DELETE SET NULL,
  title    TEXT NOT NULL,
  image    TEXT NOT NULL,
  category TEXT
);

INSERT OR IGNORE INTO club_roles (id, description) VALUES
  ('VISITOR', 'Not signed in / public visitor'),
  ('MEMBER',  'Registered club member'),
  ('COACH',   'Coaching staff'),
  ('ADMIN',   'Club administrator');
