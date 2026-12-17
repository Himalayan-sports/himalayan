# Club Platform — Backend

Express REST API. Reads and writes the SQLite database owned by `../database`.

## Layout

```
backend/
├── src/
│   ├── server.js         # entry point — starts the HTTP listener
│   ├── app.js             # express app: middleware + route mounting
│   ├── config/
│   │   ├── env.js         # reads .env, exposes port/secrets/db path
│   │   └── db.js          # opens the shared better-sqlite3 connection
│   ├── models/            # data access layer (one file per table group)
│   ├── controllers/       # request handlers, call into models
│   ├── routes/             # express routers, map URLs to controllers
│   └── middleware/         # auth (JWT) + centralized error handling
└── .env.example
```

## Usage

```bash
npm install
copy .env.example .env      # (Linux/macOS: cp .env.example .env)
npm run dev                  # http://localhost:4000, auto-restarts on change
```

Requires the database to already exist — run `npm install && npm run reset`
inside `../database` first (see `../database/README.md`).

## API

All routes are prefixed with `/api`.

| Method | Path                     | Auth        | Description |
| ------ | ------------------------ | ----------- | ----------- |
| GET    | `/health`                 | —           | Liveness check |
| POST   | `/auth/register`          | —           | Create an account, returns `{ user, token }` |
| POST   | `/auth/login`              | —           | `{ user, token }` |
| GET    | `/auth/me`                  | Bearer      | Current user |
| GET    | `/club/config`             | —           | Club profile (name, hero, footer, …) |
| PUT    | `/club/config`              | Bearer, ADMIN | Update club profile |
| GET    | `/sports`                    | —           | All sports |
| GET    | `/sports/events`             | —           | All events, soonest first |
| GET    | `/sports/:slug`               | —           | `{ sport, coaches, events }` |
| GET    | `/gallery`                     | —           | All gallery items |
| GET    | `/gallery/sport/:sportId`      | —           | Gallery items for one sport |

Auth uses a `Bearer <token>` header with a JWT issued at register/login.
