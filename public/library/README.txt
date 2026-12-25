Book Storage library assets
===========================

45 original JPEGs in night/
44 original JPEGs in day/
89 full-size WebP previews in covers/
89 WebP shelf thumbnails in thumbs/
1 3200 x 3600 cover sheet for 3D rendering: atlas.webp

The file manifest.json lists all 268 media paths, byte counts and SHA-256 values.
The complete project includes them all. A compact GitHub kit restores them during
its first build. From the project root, after dependency installation, run:

  node scripts/verify-library.mjs              Check media
  node scripts/verify-library.mjs --repair     Restore missing media

The standalone, serverless edition embeds the same images in its web/ folder.
