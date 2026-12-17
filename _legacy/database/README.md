# Club Platform — Database

Owns the schema, migrations and seed data. Storage engine is SQLite via
Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html) module
(Node 22.5+) — no native compiler/Visual Studio Build Tools required, and no
external services. The database is a single file at `database/data/club.sqlite`.

## Layout

```
database/
├── schema.sql   # table definitions (source of truth)
├── config.js    # resolves the .sqlite file path (shared with backend)
├── migrate.js   # applies schema.sql to the .sqlite file
├── seed.js      # inserts/refreshes demo content
└── data/        # generated — the actual .sqlite file lives here (gitignored)
```

## Usage

```bash
npm run migrate   # create/update tables
npm run seed       # insert demo club/sports/events/gallery/coaches
npm run reset       # migrate + seed in one go
```

No `npm install` needed here — there are no dependencies.

The backend (`../backend`) connects to `database/data/club.sqlite` for all
reads and writes — it never modifies `schema.sql` itself.

To point at a different file (e.g. for tests), set `CLUB_DB_PATH` before
running any script.
