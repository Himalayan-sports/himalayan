# Club Platform — Frontend

Next.js 14 (App Router), React 18, Tailwind CSS, plain JavaScript (JS/JSX).

## Layout

```
frontend/
├── src/
│   ├── app/             # routes (App Router) — folders map to URLs
│   ├── views/             # page-level compositions imported by app/*/page.jsx
│   ├── components/
│   │   ├── common/        # ClubButton, ClubInput, ClubModal, ClubLoader
│   │   ├── forms/          # ClubLoginForm, ClubRegistrationForm
│   │   ├── cards/           # ClubCard, ClubSportCard
│   │   ├── hero/, layout/, sections/, sports/
│   ├── config/             # static defaults: clubConfig, clubTheme, clubNavigation, clubSettings, defaults/*
│   ├── context/             # ClubProvider (static config) + AuthProvider (backend session)
│   ├── hooks/                 # useAuth, useRole, useClubConfig
│   ├── services/               # fetch wrappers calling the backend API
│   ├── state/                   # clubStore — small non-React shared state
│   ├── types/                     # JSDoc typedefs
│   ├── utils/                      # constants, helpers
│   └── styles/                      # global.css, variables.css
└── public/                            # static assets (placeholder SVGs)
```

## Usage

```bash
npm install
copy .env.local.example .env.local   # (Linux/macOS: cp .env.local.example .env.local)
npm run dev                            # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` points at the backend (`../backend`, default
`http://localhost:4000/api`).

## Two data sources, on purpose

- **Public marketing pages** (`/`, `/sports/[slug]`, `/gallery`) render from
  the static config in `src/config/` — no backend required, and Next can
  still statically prerender them at build time.
- **Auth** (`/login`, `/signup`) and anything that needs a live session
  goes through `src/services/*` to the backend API in `../backend`.

`src/services/clubService.js` also exposes `getClubConfig()` /
`updateClubConfig()` for a future admin screen to edit the live config
stored in the database, without touching the static fallback.
