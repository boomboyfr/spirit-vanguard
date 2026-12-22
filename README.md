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
- `assets/`: fonts and images (`cover.webp`, `scenes.webp`, `faces.webp`, `font-title.woff2`, `font-small.woff2`)
- `tools/`: helper scripts for the project

## Credits

Pixel font: Press Start 2P, Copyright 2012 The Press Start 2P Project Authors, licensed under the SIL Open Font License 1.1.
