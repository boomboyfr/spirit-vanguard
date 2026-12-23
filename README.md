# Drift Den

A browser racing game built on a 960×540 canvas. Race around the Lantern Cup circuits, drift through corners, and use items to get ahead of the AI racers.

## Running it

Open `index.html` in a browser. If the fonts or images don't load when opened straight from disk, serve the folder with any local web server, for example `python -m http.server` and then visit `http://localhost:8000`.

## Controls

- Enter: start
- Arrow keys or A / D: steer
- W / Up: gas, S / Down: brake
- Space or Shift: drift (hold while turning)
- X: use item
- P or Esc: pause
- M: mute, F: fullscreen
- H: in-game guide

## Project layout

- `index.html`: page and canvas
- `styles.css`: page layout and canvas sizing
- `js/game.js`: game logic, rendering, input, and audio
- `js/drift_art.js`: native pixel sprite kit (takes priority over the flat-shape fallbacks in `game.js`)
- `js/drift_bg.js`: native pixel circuit backdrops, drawn 1:1 during a race (falls back to `assets/scenes.webp` if missing)
- `assets/`: fonts and images (`cover.webp`, `scenes.webp`, `faces.webp`, `font-title.woff2`, `font-small.woff2`)
- `tools/sprites.html`: sprite sheet preview (open it through the local server, e.g. `http://localhost:8000/tools/sprites.html`)
- `tools/backdrops.html`: all 12 circuit backdrops at 2× (`http://localhost:8000/tools/backdrops.html`)

## Pixel art

The sprites in `js/drift_art.js` follow the studio's Spirit Vanguard rules: deep ink outlines, grouped flat shading, stepped highlights and two-frame idle motion. Each sprite is authored pixel-by-pixel on a small `Pix` grid, outlined per layer, then cached as a canvas and drawn with image smoothing off.

- **Racers**: eight drivers, two frames each, 104×88 frames drawn at half size; garage skins (Gold / Ice paint) recolour the chassis and sleeves.
- **Props**: coin (4-frame spin), item box (2 frames), traffic cone, ramp / CUT ramp, boost pad (2 frames).
- **Scenery**: lantern, course pennant, and one roadside landmark per circuit — sakura tree, amber pine, harbour lighthouse, bamboo, lantern-village pagoda, cloudtop tree, crystal spire, and so on.
- **Boost flames**: separate overlay anchored to the kart's ground line.
- **Circuit backdrops**: `js/drift_bg.js` paints a bespoke 480×120 scene for each of the twelve circuits — Petal Pass dawn, Amber Ridge sunset, Moon Harbor night, Bamboo Bend karst mist, Lantern Village roofs, Cloudtop Gardens isles, Magma Motorway volcano, Sunset Canyon mesas, Thunder Temple storm, Neon District skyline, Phantom Circuit ruins and Starlight Summit aurora. Each scene is three cached canvases: a static dithered sky and two seamless 512px parallax strips (far hills at 0.34× `turn`, mid landmarks at 0.70× `turn`), blitted with image smoothing off and no scaling, so the backdrop stays as crisp as the sprites. Course palettes come from the `courses` table in `game.js`.

Each cached sprite / backdrop canvas gets one full `getImageData` readback right after it is painted (`spriteCanvas` in `drift_art.js`, `canvasOf` in `drift_bg.js`). Without it Chromium leaves the small canvas GPU-backed, and every `drawImage` that uses it as a source pays a synchronous GPU round-trip (~0.5 ms per sprite, ~20 ms per frame in a race); the readback moves it to CPU memory and the blits become effectively free.

Run `node --check js/drift_art.js`, `node --check js/drift_bg.js` and `node --check js/game.js` after editing, and reload `tools/sprites.html` / `tools/backdrops.html` to review the art before a race.

## Credits

Pixel font: Press Start 2P, Copyright 2012 The Press Start 2P Project Authors, licensed under the SIL Open Font License 1.1.
