# Himalayan Sports Club website

A static website built with [Astro](https://astro.build) (plain HTML, CSS and vanilla JS). Content lives in JSON files.

## Folders

- `src/data/` – JSON content files (site settings, navigation, sports, coaches, events, gallery).
- `src/lib/` – `data.js`, the one place that reads the JSON files.
- `src/layouts/` – the page shell shared by all pages.
- `src/components/` – reusable building blocks, grouped by area.
- `src/pages/` – one file per page (`sports/[slug].astro` makes a page per sport).
- `src/scripts/` – small vanilla JS files.
- `src/styles/` – CSS files, starting with `theme.css` design tokens.
- `public/` – files copied as-is (images, favicon, robots.txt).
- `.github/workflows/` – automatic deployment to GitHub Pages.
- `_legacy/` – the archived old code (Next.js + Express + SQLite), kept for reference and to be deleted in a later phase.

## Running the project

Requires Node (see `.nvmrc`). To run the site on your computer:

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (the site is served under `/himalayan`).

```bash
npm run build
```

## Data shapes

`src/data/achievements.json` is an array. It is empty until real results are supplied (do not invent results). Each item:

```json
{ "id": "", "title": "", "sport": "", "team": "", "year": "", "result": "", "description": "", "image": "" }
```

`sport` is a sport slug from `sports.json`. `team` is the team name (for example "Red"). If no upcoming events exist, the site shows past achievements instead.

`src/data/events.json` is an array of public, announced events (never private matches). Each item: `{ "id", "title", "sport" (slug), "date" (YYYY-MM-DD), "endDate" (optional), "time", "location", "description", "image" }`. "Upcoming" is worked out when the site is built.

`src/data/gallery.json` items have `id`, `title`, `type` ("image" | "video"), `src`, `sport`, `year`, `event`, `category` ("sport" | "event" | "achievement").

## How content is organised

- **Public data** (sports, coaches, events, achievements, gallery, site settings) lives in `src/data/*.json`.
- **Private data** lives in a private Google Sheet, read only through Google Apps Script by signed-in users with the right role.

**Private data rule:** training days, times, locations, internal matches, friendly matches and unannounced tournaments are PRIVATE. They must never be in any committed file or in a public or published Sheet. See [docs/roles-and-access.md](docs/roles-and-access.md).

## How to edit content

1. Edit the matching file in `src/data/` (for example `sports.json` for a sport description).
2. Keep the shapes described in this README. Leave a value empty if it is not known, and add it to [docs/open-items.md](docs/open-items.md).
3. Put images in `public/images/` and refer to them as `/images/...`.
4. Run `npm run build` to check, then commit.

## How to add gallery photos

1. Put the photo file in `public/images/gallery/` (keep each photo under about 400 KB).
2. Add an entry to `src/data/gallery.json` with `title`, `type`, `src` (for example `/images/gallery/my-photo.jpg`), `sport`, `year`, `event` and `category`.
3. Run `npm run build` to check.

Items whose `src` is empty or an `.svg` file are shown as calm placeholder tiles; photos are shown cropped to fill the tile.

## Logo

The logo path is one value: `logo` in `src/data/site.json`. It is used in the navbar, footer and as the favicon. To use the real logo, put it at `public/images/logo.png` (or `logo.svg`) and set `"logo": "/images/logo.png"`.

## Backend

The private backend is a Google Apps Script web app in `apps-script/` (join requests, Google sign-in, request review, private training and match data). It uses one private Google Sheet.

- [Setup guide for beginners](docs/apps-script-setup.md)
- [API reference with examples](docs/apps-script-api.md)

## Docs

- [Roles and access](docs/roles-and-access.md)
- [Google Sheets plan](docs/google-sheets-plan.md)
- [Apps Script setup guide](docs/apps-script-setup.md)
- [Apps Script API](docs/apps-script-api.md)
- [Join request form](docs/join-request-form.md)
- [Privacy notes (draft)](docs/privacy-notes.md)
- [Open items](docs/open-items.md)

## Phases

1. **Phase 1** – skeleton. Done.
2. **Phase 2** – real content and data. Done.
3. **Phase 3** – design and code. Done.
4. **Phase 4** – Google Apps Script backend.
