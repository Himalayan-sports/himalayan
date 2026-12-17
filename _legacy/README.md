# Club Platform

A configurable sports-club website, split into three independent, separately
configured parts:

```
himalayan/
├── frontend/    # Next.js 14 + React 18 + Tailwind — the website (:3000)
├── backend/      # Express REST API — auth, club config, sports, gallery (:4000)
└── database/      # SQLite schema, migrations, seed data (a single .sqlite file)
```

Each has its own `package.json`, its own folder tree (`components/`,
`config/`, `routes/`, `models/`, …), and its own README with details. This
file only covers running the three together.

## Requirements

- Node.js 18.17+ (works on Node 24)
- npm 10+ (uses npm workspaces to link the three packages)

## First-time setup

From the repo root:

```bash
npm install          # installs frontend + backend + database in one pass
npm run db:reset      # creates database/data/club.sqlite and seeds it
```

Copy the example env files before the first run (they are not committed):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
```

The defaults work for local development. Set a strong `JWT_SECRET` in
`backend/.env` for any real deployment.

## Run everything on localhost

```bash
npm run dev
```

This starts both servers together (via `concurrently`):

| Service  | URL |
| -------- | --- |
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000/api |

Or run them separately in two terminals:

```bash
npm run dev:backend    # http://localhost:4000
npm run dev:frontend   # http://localhost:3000
```

## Other scripts

```bash
npm run build          # production build of the frontend
npm run start           # run both in production mode
npm run db:migrate       # (re)apply database/schema.sql
npm run db:seed           # refresh seed data only
```

## How the pieces connect

```
 browser
   │
   ▼
 frontend (Next.js, :3000)
   │  src/services/*.js  ──HTTP──►  backend (Express, :4000)
   │                                   │  src/models/*.js
   │                                   ▼
   │                               database/data/club.sqlite
   ▼
 src/config/* static defaults (used when no backend call is needed —
 keeps the public marketing pages workable and statically prerenderable
 even with the API offline)
```

See [frontend/README.md](frontend/README.md), [backend/README.md](backend/README.md)
and [database/README.md](database/README.md) for the full picture of each layer.
