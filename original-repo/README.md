# Historical Book Storage site

This folder holds the original static site from [owaiskhan-ash/Storage-Books](https://github.com/owaiskhan-ash/Storage-Books/tree/5c00f8c4e783ed69c34dbe786e7fe5209953d80a) in the full Project ZIP. The 120 files from that revision are kept unmodified, alongside this note. Its own `index.html` is the earlier folder interface and its live catalogue lookup still points at GitHub, not the 3D app.

The small GitHub build kit does not ship those 120 historical files. To restore the exact snapshot, run `node scripts/verify-library.mjs --repair --archive` after `npm ci`, from the project root. To run the historical tests, enter this folder and run `npm test`. Do not use the historical maintenance scripts to deploy the current site.

**For the 3D website, start at the project root**, not in this folder. The ready-to-publish Website ZIP runs directly from its own `index.html`. The Next.js application uses the media in `public/library/`. See the main README for setup instructions.
