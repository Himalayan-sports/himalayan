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

Requires Node (see `.nvmrc`).

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

## Data shapes

`src/data/achievements.json` is an array. It is empty until real results are supplied (do not invent results). Each item:

```json
{ "id": "", "title": "", "sport": "", "team": "", "year": "", "result": "", "description": "", "image": "" }
```

`sport` is a sport slug from `sports.json`. `team` is the team name (for example "Red"). If no upcoming events exist, the site shows past achievements instead.

`src/data/gallery.json` items have `id`, `title`, `type` ("image" | "video"), `src`, `sport`, `year`, `event`, `category` ("sport" | "event" | "achievement").

## Phases

1. **Phase 1** – skeleton (this).
2. **Phase 2** – real content and data.
3. **Phase 3** – design and code.
4. **Phase 4** – Google Apps Script backend.
