# Spirit Vanguard — Rift of the Oni King

A complete, hand-crafted pixel-art tower defense game that runs entirely in the browser. Build six original spirit orders along a winding valley road, channel targeted Spirit Arts, and hold Hoshimura Village against fifteen waves of oni — then push into the Endless Rift.

No build step, no server, no external network requests. Open `index.html` and play.

## Quick start

1. Open `index.html` in a modern browser (Chrome, Edge, Firefox, or Safari). Double-clicking the file works.
2. Pick a trial (Wanderer / Vanguard / Legend), optionally read the Field Manual, and press **Start Defense**.
3. Survive all 15 waves. Bosses arrive on waves 5, 10, and 15. Victory unlocks **Continue Endless**.

Best scores and audio/difficulty preferences are saved in the browser's `localStorage`.

## Features

- **Six original orders**, each with three ranks and a distinct role:
  - **Kaze — Gale Order (Rin, 60g):** fast shuriken that fan out to extra targets at higher ranks. Physical damage.
  - **Ember — Ember Order (Hana, 90g):** close-range cleaving cone slash, burn at ranks 2–3, and a 360° spin every fifth slash at rank 3. Physical damage.
  - **Hex — Veil Order (Sora, 105g):** homing orbs with splash and slow; rank 3 marks enemies for +20% damage taken. Spirit damage.
  - **Star — Nova Order (Kaio, 135g):** long-range ki bolts; every 4th/5th shot fires a piercing Supernova beam. Spirit damage.
  - **Storm — Thunder Order (Raiga, 120g):** chain lightning that leaps to 2–4 nearby foes with falloff per jump; ranks 2–3 add a brief stun. Spirit damage.
  - **Shrine — Shrine Order (Miyu, 85g):** never attacks. Her rose-gold aura boosts the damage of every other order in range by +15% / +22% / +30% (strongest aura applies, auras do not stack). Support.
- **Terrain & positioning:** place towers only on grass beside the road. Towers can be selected, upgraded, sold for 70% of gold spent, and retargeted between First / Strong / Near. Shrine Maidens show an AURA tag instead of a targeting control.
- **Spirit Arts:** one shared Spirit pool refills over time and with every kill. Arm an art, preview its radius on the road, and click to cast:
  - **Q — Clone Cyclone (35):** lingering vortex with damage over time and slow.
  - **W — Rising Sun (40):** instant burst plus lingering burn and a scorch zone.
  - **E — Eclipse Domain (45):** brief stun, then slow and damage over time.
  - **R — Nova Lance (55):** huge burst damage with a 1.8s stun.
- **Enemies & bosses:** Ash Imps, Rift Wisps, Iron Oni (armor, costs 2 lives), Veil Wraiths (spirit resistance), Hex Slimes (split into mites when killed), and Lantern Monks (heal nearby allies). The Crimson Oni Lord buffs allies with a war cry, the Storm Serpent thunder-dashes down the road, and the Rift Sovereign raises wards and summons reinforcements at 66% and 33% health.
- **15 handcrafted waves** with a boss every fifth wave, plus procedurally generated **Endless Rift** waves after victory.
- **Three trials:** Wanderer (more gold, 20 lives), Vanguard (standard, 15 lives), Legend (brutal, 12 lives, tougher foes).
- **Full game flow:** title menu, Field Manual, difficulty select, HUD, build dock, pause menu with audio toggles, speed control (1× / 2× / 3×), early wave calls for bonus gold, victory/defeat results with stats, per-difficulty best scores, play again, and return to menu.
- **Procedural presentation:** every character, enemy, boss, tree, lantern, building, projectile, and effect is drawn in code. Music and sound effects are synthesized with the Web Audio API.

## Controls

| Input | Action |
| --- | --- |
| `1` `2` `3` `4` `5` `6` | Arm a build card: Kaze, Ember, Hex, Star, Storm, Shrine (press again to cancel) |
| Left click grass | Place an armed tower |
| Left click tower | Select it and open its floating upgrade/sell/target panel |
| Left click road with art armed | Cast the armed Spirit Art |
| Right click | Cancel the armed mode / selection |
| `Q` `W` `E` `R` | Arm Clone Cyclone / Rising Sun / Eclipse Domain / Nova Lance, then click the road |
| `U` | Upgrade selected tower |
| `X` | Sell selected tower (70% refund) |
| `T` | Cycle targeting mode: First → Strong → Near |
| `Space` | Call the next wave early (up to +10 bonus gold) |
| `F` | Cycle game speed: 1× → 2× → 3× |
| `P` / `Esc` | Pause, or cancel the armed mode / selection |
| `M` | Mute / unmute all audio |
| `Esc` / `Enter` | Close the Field Manual / native button activation |

When paused: `P`, `Esc`, or `Space` resumes, `M` toggles mute. On the title menu, `Enter` or `Space` starts a run when no button has keyboard focus. Touch input is supported through pointer events.

## How scoring works

Score is awarded at the end of a run:

```
score = wave × 100 + kills × 8 + goldEarned × 0.5 + (win ? 750 : 0) − leaks × 5
```

The best score for each difficulty is stored locally and shown on the title menu. The **NEW BEST!** badge appears when a run beats the stored score.

## Project layout

```
index.html            Stage markup: HUD, canvas, dock, menu, manual, pause, result
styles.css            Stage layout, HUD/dock, overlays, buttons, pixel-art styling
assets/fonts.css      @font-face rules with fonts embedded as base64 data URIs
assets/fonts/*.woff2  Press Start 2P and Silkscreen font files
js/data.js            Constants, map path, tower/art/enemy tables, waves, endless generator
js/audio.js           Procedural Web Audio SFX and eight-bar chiptune sequencer
js/sprites.js         Sprite registry and pre-rendered atlases
js/towers_art.js      Pixel painters for the six tower orders (3 ranks × 2 frames)
js/enemies_art.js     Pixel painters for enemies and three bosses
js/icons.js           Pixel icons for the four Spirit Arts
js/world.js           Pre-rendered valley background and lantern positions
js/game.js            Rules, combat, economy, waves, bosses, Spirit Arts, targeting
js/render.js          Canvas renderer: battlefield, actors, effects, particles, HUD-space overlays
js/ui.js              Boot, screen flow, dock/HUD wiring, input, prefs/best storage, main loop
```

### Technical notes

- **Stage:** a fixed 960×540 stage is centered and scaled with a CSS transform to fit the viewport. The battlefield canvas is 960×420 CSS pixels and renders a 480×210 world at 2× with image smoothing disabled.
- **Loop:** `requestAnimationFrame` drives rendering. Simulation uses a fixed slice budget scaled by game speed so 2× and 3× remain stable.
- **Dock:** six build cards, a floating context panel (shown only while a tower is selected or an order/art is armed), and four Spirit Art buttons.
- **No dependencies:** plain HTML, CSS, and classic `<script>` files so everything runs from `file://`. There is no bundler, package manager, image loading, or network request.
- **Persistence:** `sv_prefs_v1` stores `{ muted, music, diff }`; `sv_best_v1` stores per-difficulty best records.
- **Debug handle:** `window.__SV` exposes the game, snapshot helper, and screen helpers for quick console testing.

## Credits

- Game design, code, pixel art, and procedural audio: original work for this project.
- **Press Start 2P** by CodeMan38 — SIL Open Font License 1.1.
- **Silkscreen** by Jason Kottke — SIL Open Font License 1.1.

All characters, orders, enemy names, and settings are original. The game is inspired by shonen anime archetypes (ninja, swordswoman, sorcerer, ki martial artist, thunder drummer, shrine maiden) without using any copyrighted names, characters, or assets.
