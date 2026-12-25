# Book Storage

A 3D picture-book cover library with 89 original JPEGs, two interactive shelves, a turning storybook, cover previews, favourites and ZIP downloads. This is an image archive, not the interior text of the books.

## Which files do I publish?

**For the easiest upload:** use `book-storage-website.zip`. Extract it first. Keep `index.html` and the entire `web/` folder together. Double-click `index.html` to test, then upload those two items to a **clean** static site. You do not need npm, a database, internet access at runtime, or a GitHub API key. The images are embedded in `web/library.js` and the numbered `web/media-*.js` packs, not omitted. Their filenames and relative paths matter.

- **GitHub Pages:** create a clean repo or publishing branch, commit the extracted contents with `index.html` at the top level. Choose Settings → Pages → Deploy from a branch → that branch → `/(root)`. Do not upload the ZIP itself. The portable package fits in one browser upload.
- **Vercel, static website only:** use a clean repo containing only the two items above. Preset **Other**, root `./`, no build command, no custom output directory. Do not mix the static ZIP with old Next.js files.

**For the editable full-stack app:** use `book-storage-complete.zip`. Extract it to a clean working folder. This archive contains the actual Next.js app, all the raw assets, the standalone web entry, a file inventory and the earlier static site. Use Git or GitHub Desktop, not the browser's 100-file upload, to commit **the contents** to a fresh branch. Keep the repository's own `.git` directory if working in an existing checkout. Back up your previous branch; don't nest this project under another `Storage-Books` folder. No hidden `.env` or existing saved favourites are included.

**For a GitHub browser upload to Vercel:** `book-storage-github.zip` is a third, compact option. It includes the lockfile, app, finished intro films and media manifest but *not* the original image or web bundles. Unzip it, upload all the contents to the repository root, and deploy with the Next.js settings below. The first build needs network access to GitHub: it downloads the pinned earlier release, checks the JPEGs against their SHA-256 hashes and creates the rest of the library. This kit is not for static hosting or opening directly offline. If GitHub access is restricted, use the complete ZIP.

## Vercel: full-stack deployment

1. Import the branch with `package.json`, `package-lock.json`, `src/`, `scripts/`, `public/` and `vercel.json` together at its root. The old nested `storage-books-github/` is not the app.
2. In **Settings → Build and Deployment**, use **Next.js** as the framework, root `./`, Node.js 22, and leave **Output Directory** at its Next.js default (disable any override such as `public`, `out`, or `web`). Install with `npm ci`, build with `npm run build`. This site needs no special rewrite file or static export setting.
3. Optional: add a private `DATABASE_URL` for a fresh PostgreSQL database. Without it favourites work in browser storage. When configured, the server creates and seeds the `books` and `keeps` tables on first use; grant that database user access to create tables and indexes. Visitor identity is per browser via an HTTP-only cookie, not an account.
4. Deploy. Check the Vercel deployment URL, `/api/health` and `/library/atlas.webp` first. Attach the custom domain to the working production deployment under **Settings → Domains**. A whole-site Vercel `NOT_FOUND` is different from a missing cover: check the selected project, branch, root, framework and output settings, then redeploy. Uploading files alone does not change DNS or production aliases.

## Local development (Node.js 22 recommended)

```sh
npm ci
npm run dev
```

Open http://localhost:3000. You can leave `.env` absent. For database use only, copy `.env.example` to `.env` and set the private PostgreSQL connection string. Do not commit `.env`. No PostgreSQL dump is needed. `npx drizzle-kit push` is optional for a configured database.

```sh
node scripts/verify-library.mjs --archive
npm run lint
npx next typegen
npm run typecheck
npm run build
npm run start
```

## Five-second cinematic opening

An original, ray-traced 3D shot follows a gilded book from its closed cover through two page turns to a miniature castle. The library opens automatically after five seconds. Use **Skip intro** or **Escape** at any time, and the circular replay control in the header or **Replay intro** at the end of the shelf to watch again. Audio starts muted; the speaker switches on a short, original score and page sounds for this play. The cube button switches the interactive library view independently of the film. In the development preview, choose **Website files → Intro MP4** for either clean camera export without the live title and player controls.

- Two local films in `public/splash/` use the same 150-frame animation with different portrait and landscape compositions. The renderer uses up to 4096-pixel source textures; web playback is 30 fps Full HD. No separate video service or real-time shader compilation is required for the opening.
- The initial frame, title and matching alternate shots are embedded in `src/art/cinema-*.css`. Browsers that block playback (or exports without MP4 files) get the animated three-shot fallback. Reduced motion, a saved pause setting and direct links to a section skip automatic playback. Manual replay is an explicit opt-in.
- The full Project ZIP includes the original artwork and editable Blender production scripts in `film/`. Those tools are optional. See `film/README.md` to re-render the movie. The GitHub and portable Website ZIPs include both finished films. Keep them when uploading.

## File inventory and recovery

- `PROJECT-FILES.txt` lists the SHA-256 of every other file in the full ZIP. From a fresh extraction on macOS or Linux: `shasum -a 256 -c PROJECT-FILES.txt`.
- `public/library/manifest.json` lists all 268 media files: 45 originals in `night/`, 44 in `day/`, 89 WebP `covers/`, 89 `thumbs/` and one 3200 × 3600 GPU `atlas.webp`. `src/data/library.json` supplies book titles. `src/art/` holds the illustrated scenes. The 4096px-wide book spreads are drawn at runtime from `src/components/scene/bookArt.ts` and the atlas.
- The editor's text-only file list may not show binary images or generated lockfiles. They are in the complete ZIP. If a code-only copy lost the lockfile, use `npm install` once and commit the generated lockfile.
- `node scripts/verify-library.mjs` checks the entire catalogue, hashes and image decodes. `node scripts/verify-library.mjs --repair --archive` can recover the shipped media from the included originals or, if those too were dropped, a pinned public GitHub snapshot verified against `scripts/archive-integrity.json`. It also restores missing configuration, explanatory text and icons. The intro movies are not part of the historic snapshot: use a current download for both MP4 files. The Next.js build/dev checks for missing runtime files automatically. With intact assets it doesn't need GitHub.
- `original-repo/` is a separate historical snapshot (120 files from `5c00f8c4e783ed69c34dbe786e7fe5209953d80a` plus an explanatory README). Its own `index.html` is the old folder UI, not the 3D app. Its historical scripts are not deployment steps. Its test suite is `cd original-repo && npm test`.
- `FILES.md` gives a human-readable inventory. The Project ZIP includes every path it lists. The smaller build kit includes the source only and will restore the pictures on the first build.

## Rebuilding the portable website

The root `index.html` in the source edition uses `web/` and the raw `public/library/` paths over HTTP. Use Next.js for local development. For full offline use including bulk downloads, use the separate portable edition. To regenerate after edits:

```sh
node scripts/package-website.mjs
```

This refreshes `web/` and writes `out/book-storage-website.zip` from the same React components. Add `--all` for the full project, inventory and smaller GitHub build kit too. Run `node scripts/verify-library.mjs --repair --archive` first to recover historical files. Building the complete hand-off requires the full film sources from the Project ZIP. `out/` is not deployed. The preview's **Website files** button only appears where the project and website ZIPs and file list have been explicitly placed in `public/downloads/`. Published copies show **Surprise me** instead. None of the ZIPs contains other ZIPs, settings from `.env`, `node_modules`, database rows or `.git` history.

If intentionally changing the 25 December images, keep a separate copy of the original archive, update the input directories and run `node scripts/build-library.mjs /path/to/input` to rebuild the images and manifest. The shipped stage and illustrated text are curated for these 89 entries; the current atlas has 90 slots. Rebuild the portable site after changes.
