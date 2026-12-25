# The Keeper of Stars · Book Storage opening

The site plays the finished five-second render. **No Python, Blender, FFmpeg or render farm is needed to install or deploy the website.** This directory is the editable film source, included in the Project ZIP only. The other editions contain the finished movies and embedded fallback plates.

## How it is built

- `maps.py` prepares full-size surface plates from the supplied artwork: a 3072 × 4096 cover with registered metallic and bump maps, two 4096 × 2730 illustrated spreads, and an original two-page short story. It combines scaled art with procedural grain and relief. These are source texture sizes, not the resolution of the movie.
- `book.py` builds the padded covers, gold hardware, spine, page blocks, double-sided turning leaves and fabric bookmark. In binding coordinates **X** crosses the fold, **Y** follows the spine and **Z** is height. The front board and its pages rotate together. The two loose leaves follow the leading free edge at staggered times.
- `kingdom.py` models the seven towers, pennants, illuminated clock and arched gate, landscape, moon and floating stars. The map settles before the buildings rise. `studio.py` holds the common mesh and material helpers.
- `render.py` evaluates 150 frames at 30 fps with Blender Cycles, a continuously moving camera, smoothed lens planning and soft studio lights. Each transparent PNG has a matching JSON file with projected markers. The renderer resumes at frames without a completed JSON marker.
- `finish.py` lights and composites the floating book into two different library settings. The tall shot has a separately composed background, shadow, particle placement and book scale, not a center crop of the landscape shot. `lettering.py` extrudes the same Caprasimo font the site uses, and `sound.py` synthesizes a stereo music-box phrase and paper rustle.
- `encode.py` outputs two five-second H.264/AAC films, 1920 × 1080 and 1080 × 1920, plus seven small, self-contained CSS plates (title and three shots per orientation). Live title ornaments, playback, keyboard controls, the timeline and the transition into the app are handled by the React components `Splash` and `SplashScene`.

## Optional re-render on Linux

Use Python 3.11, the system font DejaVu Serif, a recent `ffmpeg` with `libx264`, and the root npm dependencies (`npm ci` for the font). The Blender Python wheel requires the usual Linux graphics libraries even for a CPU render. Run these commands from the **project root**, in an isolated Python environment. The working directory can be changed with `WORK`; the default is `frames/`. Allow several GB of free disk space and time for a CPU render. Use a fresh working directory after geometry or camera changes.

```sh
python -m pip install -r film/requirements.txt
export OPENBLAS_NUM_THREADS=1
python film/maps.py frames
python film/lettering.py
python film/sound.py
# Optional quick test images go into frames/proof/ instead of frames/beauty/:
PREVIEW=1 SPP=3 WIDTH=720 python film/render.py 0 30 49 75 95 115 149
# The first half does not need the castle geometry.
BOOK_ONLY=1 STOP=75 python film/render.py
START=75 SPP=22 python film/render.py
python film/finish.py
python film/encode.py
node scripts/package-website.mjs --all
```

The generated films live in `public/splash/`. `src/art/cinema-*.css` contains only web-sized flattened frames for the first paint and devices that block inline playback. Regenerate both together after changing the film. The default web and GitHub builds never run these Python files.