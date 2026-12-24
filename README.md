# Book Storage

A 3D, scroll-driven picture-book archive built with Next.js (App Router), React Three Fiber,
Motion, PostgreSQL and Drizzle ORM.

- Scroll through a paper-cut sky: night shelf, day shelf, and the full library.
- Open any book in 3D, flip the giant storybook, and download covers (one or ZIP).
- Keep favourite books; they are saved per visitor in PostgreSQL.

## Requirements

- Node.js 20.9 or newer
- PostgreSQL 14 or newer

## Setup

```bash
npm install
cp .env.example .env          # then set DATABASE_URL
npx drizzle-kit push          # optional: the app also creates its tables on first use
npm run dev                   # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

Health check: `GET /api/health` returns `{ "ok": true }` when the database is reachable.

## Project layout

```
src/
  app/                  Next.js routes: page, layout, globals.css, api/health, api/keeps
  components/           App shell, shelf, shared 3D buttons
  components/scene/     React Three Fiber scene: sky, books, giant storybook, reader
  data/library.json     Catalogue generated from the image folders (89 books)
  db/                   Drizzle client and schema (books, keeps)
  lib/                  Shared types, scene state, library loader, ZIP download
public/library/         Covers, thumbnails, the cover atlas and original images
scripts/build-library.mjs   Rebuilds public/library and src/data/library.json from the source folders
```

## Rebuilding the library

If you add or change book images, point the script at the folder that holds the two batch folders
(`25th dec night` and `25th december Day`):

```bash
node scripts/build-library.mjs /path/to/source
```

It writes covers, thumbnails, the GPU atlas and `src/data/library.json`. The atlas holds 90 books
at most; raise `COLS`/`ROWS` in the script and `ATLAS` in `src/lib/world.ts` to go higher.

## Original static site

The previous GitHub Pages site (with `index.html`) is in `original-repo/`.
Open `original-repo/index.html` or run `npx serve original-repo`.

## Notes

- Keep favourites are tied to an anonymous `bs_visitor` cookie.
- Motion can be paused from the header; it also starts paused when the device asks for reduced motion.
- If WebGL is unavailable, the site falls back to a plain, scrollable library.
