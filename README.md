# SPIRIT VANGUARD — Rift of the Oni King

A hand-crafted pixel-art tower defense game in pure HTML, CSS and vanilla JavaScript. Eight spirit orders, four Spirit Arts, thirty waves, three bosses and an endless rift.

![Spirit Vanguard title screen](assets/title.png)

## Play

Click or tap the title screen, or press Enter or Space. Choose a map and trial, then select **Start Defense**. The **Title Screen** button returns to the cover.

For GitHub Pages, keep index.html at the repository root alongside assets, js and styles.css. Publish the branch root as a static site. Browser saves are local to the site and do not transfer from an offline copy.


Open **`index.html`** directly in a modern browser (`file://` works). There is no build step, no server, no package install and no network access at runtime — fonts, artwork and audio are all local or generated in code.

## Battlefields

Pick a map on the title screen, then choose a trial. The game remembers both selections. Restarts and Endless Rift keep the active road. Best scores are separate for each map and trial. Older records belong to Hoshimura.

- **Hoshimura** keeps the original village road and pond.
- **Maple Pass** winds through autumn groves. Cover the hairpin near the pond.
- **Frost Ridge** has the shortest route. Put damage near the entrance.
- **Tide Shrine** crosses three bridges. Build beside their exits to cover the approach.

## Stars and charms

A victory earns one star. Keep at least half your starting lives for two, or finish without leaks for three. Each battlefield and trial keeps its highest rating, up to 36 stars in total. Earlier winning records grant one star because the old scores did not record remaining lives. Ratings are saved under `sv_stars_v1`. Keep using the same browser and project location to retain local saves.

Use **Charms** on the title screen to equip one optional starting bonus. Unlock Lucky Coin (+15 gold) at one star, Spirit Bell (+10 Spirit) at three and Gate Seal (+2 lives) at six. Stars are never spent.

## Rank 3 paths

Upgrade a Rank 2 tower with **U** or the **Path** button. Combat pauses for the choice. Press **1** or **2** to specialize, or **Esc** to cancel without spending gold. A turquoise dash or two gold marks at the tower's feet identify its path.

| Order | First path | Second path |
| --- | --- | --- |
| Kaze | Windrunner shoots every 0.28s | Five Winds throws five blades |
| Ember | Sunwheel spins every third slash | Wildfire burns for 32 damage per second for four seconds |
| Hex | Still Moon slows by 55% for three seconds | Black Lotus expands splash and marks for 25% more damage |
| Star | Meteor deals 165 base damage | Pulsar fires a nova every third shot |
| Storm | Sky Chain strikes up to seven enemies | Thunderclap stuns for 0.5s before resistance |
| Shrine | Sun Blessing increases attack damage by 40% | Moon Garden extends the 30% attack-damage aura to range 92 |
| Forge | Rapid Assembly cuts mine spawn time by 30% | Reinforced Chassis doubles each mine's charges |
| Drifter | Lasso Rider lassoes a random non-boss foe in range other than its target for 1.6s on every sixth attack (no second foe in range: no effect) | Buckshot fires a 6-round burst at 60% damage each |

## Settings and combat feedback

Open **Settings** from the menu or pause screen for music and effect levels, screen shake, particles and four-second intermissions. Short breaks reduce the maximum early-call bonus to two gold between waves. Map themes change during boss waves. Boss portraits show health and ability timing. Results count damage actually dealt, excluding overkill, and include contributions from sold towers.

## How a run works

- **Goal:** survive 30 waves on your chosen battlefield. Bosses arrive on waves 10, 20 and 30. Every foe that reaches the torii gate costs lives (1 by default, 2 for Iron Oni, 5/8/10 for bosses). Lose all lives and the village falls.
- **Build:** pick one of eight orders from the dock (or press `1`–`8`), hover an open tile to scout its range and road coverage, then click to place. Upgrades go up to Rank 3.
- **Economy:** gold comes from kills and wave clears. Calling a wave early (Space / NEXT button) pays a bonus of up to +10 gold, depending on how much prep time is left.
- **Spirit:** starts at 30 / 100, regenerates slowly, gains +1.8 per kill and refills fully when a boss dies. It fuels the four Spirit Arts (`Q W E R`), which deal true damage that armor and spirit resist never reduce, and scale with the current wave number.
- **Difficulty trials:** Wanderer (260 gold, 20 lives, 82% foe HP, 95% speed, 1.1× income), Vanguard (220 gold, 15 lives, standard), Legend (185 gold, 12 lives, 122% foe HP, 107% speed, 0.95× income).
- **Endless:** winning unlocks *Enter the Endless Rift*. Bosses in endless waves gain extra HP multipliers.
- **Scores:** personal bests per battlefield and trial (score, wave, kills) are saved to `localStorage` under `sv_best_v1`; audio, map and trial preferences under `sv_prefs_v1`.

## Controls

| Input | Action |
| --- | --- |
| `1`–`8` / click dock order | Arm an order for placement (click again or `Esc` cancels) |
| `Q` `W` `E` `R` / click dock art | Arm a Spirit Art, hover the road for the radius, click to cast |
| `U` | Upgrade the selected tower |
| `X` | Sell the selected tower for 70% of gold spent |
| `T` | Cycle targeting: First / Strong / Near |
| `Space` | Call the next wave early (bonus gold) |
| `F` | Cycle game speed 1× / 2× / 3× |
| `V` / click **WAVE** in the HUD | Toggle the wave preview panel |
| `P` `Esc` | Pause; `Esc` closes the panel or armed mode first |
| `M` | Mute / unmute audio |
| `G` | Toggle fullscreen |
| `←` `→` / `1`–`4` in the manual | Switch manual tabs |

Buttons drop focus after a click, so hotkeys keep working even after pressing Play, a dock card or a panel button. The game auto-pauses when the window loses focus.

## The eight orders

| Key | Order | Hero | Role | Cost | Damage |
| --- | --- | --- | --- | --- | --- |
| `1` | KAZE — Gale Shinobi | Rin | Swift swarm; shuriken storms that fan out across the lane | 60 | Physical |
| `2` | EMBER — Ember Blade | Hana | Crimson slashes with cleave and lingering burn | 90 | Physical |
| `3` | HEX — Veil Sorcerer | Sora | Homing eclipse orbs that slow, splash and mark | 95 | Spirit |
| `4` | STAR — Star Fist | Kaio | Long-range ki bolts; R2/R3 fire piercing supernovas (Pulsar: every 3rd shot) | 120 | Spirit |
| `5` | STORM — Thunder Drummer | Raiga | Chained lightning bolts that can stun | 120 | Spirit |
| `6` | SHRINE — Shrine Maiden | Miyu | Never attacks; her aura amplifies nearby attack damage only (not burn, mines or Spirit Arts) | 85 | Support |
| `7` | GEARS — Forge Order | Juzo | Mine layer; clockwork mines roll backward down the road and detonate for a share of each foe's current health | 115 | True |
| `8` | OUTLAW — Drifter Order | Colt | Burst gunner; quickdraw bullets with a lasso or buckshot path | 115 | Physical |

Every order upgrades twice through named ranks (R1 → R2 → R3). The selected-tower panel shows live stats, the road tiles covered, kills and total damage, plus a **next-rank preview** with exact stat deltas (e.g. `NEXT R3 · DMG 29 +10 · RNG 74 +6 · FAN ×3 +1`).

For the full breakdown — every rank and R3 path, DPS math, targeting and damage formulas, placement notes, matchups, synergies and implementation quirks — see [EIGHT_ORDERS_ANALYSIS.md](EIGHT_ORDERS_ANALYSIS.md).

## Spirit Arts

| Key | Art | Cost | Effect |
| --- | --- | --- | --- |
| `Q` | Clone Cyclone | 35 | Radius 42, 4s vortex: 8 + 2.2×wave every 0.35s and a 45% slow |
| `W` | Rising Sun | 40 | Radius 40: burst 75 + 18×wave, burn 15 + 4.5×wave/s for 4s, then a scorch pool for 3.5s |
| `E` | Eclipse Domain | 45 | Radius 48: burst 30 + 8×wave + 1.3s stun, then 5s of 8 + 2.2×wave every 0.5s and a 55% slow |
| `R` | Nova Lance | 55 | Radius 42: 180 + 46×wave and a 1.8s stun |

Status effects: **Slimed** (a dying Hex Slime) slows the nearest tower's fire rate by 30% for 3s; **Burn** ignores armor and spirit resist and does not stack; **Mark** (Rank 3 Hex) multiplies damage to a foe by +20% for 2.5s, applied before armor/resist so it does not bypass them; **Slow** never stacks, strongest wins, and bosses shrug off 50–60%; **Stun** halts movement and attacks, and bosses only suffer 40% of its duration.

## Tower-defense features built in

- **Wave preview (`V` or click WAVE):** a scouting panel listing every foe type in the incoming wave (or remaining foes mid-wave) with count, effective HP, speed, leak cost, armor, spirit resist, boss bounty and role tags. It also shows total foes, lives at stake before splits, HP/speed multipliers for the current trial and wave, a boss callout, the early-call bonus, and updates live while a wave is in progress.
- **Next-rank upgrade preview:** the selection panel shows the next rank's name and each stat's new value and change; maxed towers read `RANK 3 MASTERED`.
- **Placement coverage readout:** while an order is armed, the panel shows how many road tiles the tile under the cursor would cover, and those tiles are highlighted on the field alongside the range ring.
- **Bestiary tab:** generated at boot from the live `SV.ENEMIES` table so numeric stats (HP, speed, gold, leak, armor, spirit resist) and abilities never drift from the game.
- **Spirit Arts tab:** exact numbers for every art, channeling rules, status-effect reference and field tips.
- **Readable feedback:** floating damage/gold text, range rings, boss banners, wave banners, low-gold states on upgrade buttons, auto-pause on blur, endless mode after victory, map and trial best scores.

## Presentation and art

- **Stage:** logical 960×604 layout — HUD 52 px, battlefield 420 px, dock 132 px. The `#game` canvas backing store is 1920×840 (960×420 CSS), drawn with `ctx.setTransform(2,0,0,2,0,0)` and `ctx.scale(2,2)` into the 480×210 world (4× backing resolution).
- **Sprites** are painted at 72×88 for heroes, 72×72 for enemies and 120×128 for bosses. Preview both frames of each rank in `tools/sprites.html`.
- **Logo lockup:** the menu pairs the `SPIRIT VANGUARD` title with a canvas crest painted from `S.logoCrest(8)` (gold ring, crimson torii, violet/teal rift, six order beads).
- **Banner:** `assets/banner.png` (1280×640) is key art built procedurally from the game's own sprites and fonts; `index.html` references it through `og:image`. It can be regenerated with `tools/banner.html` (referenced paths are relative to the project root).

## Project layout

| Path | Purpose |
| --- | --- |
| `index.html` | Stage markup: HUD, wave preview, selection panel, dock, overlays, field manual |
| `styles.css` | Full 960×604 layout, panels, dock cards, manual typography |
| `js/data.js` | Constants, path, road-coverage helper, difficulty trials, tower/art tables, enemy table, wave generator |
| `js/audio.js` | WebAudio SFX and procedural music |
| `js/sprites.js`, `js/pixel_kit.js` | Sprite registry, animation frames and pixel drawing helpers |
| `js/art_*.js` | Eight orders, ten regular enemies and three bosses |
| `js/icons.js` | Icon set, art icons, logo crest painter |
| `js/world.js` | Map tiles, road, lanterns, torii, decor |
| `js/game.js` | Simulation: placement, combat, targeting, auras, statuses, arts, waves, endless |
| `js/render.js` | Field, sprite, range-ring, coverage-highlight and FX renderer |
| `js/ui.js` | HUD sync, dock, selection panel, wave preview, manual tabs, bestiary, hotkeys, main loop |
| `assets/title.png` | Opening artwork (1448×1086) |
| `assets/banner.png` | Key-art banner (1280×640) |
| `assets/fonts.css`, `assets/fonts/` | Embedded `Press Start 2P` and `Silkscreen` |
| `tools/banner.html` | Procedural banner generator (dev tool, not needed to play) |

## Development notes

- No dependencies or build tools. After editing any script, run `node --check js/*.js` (or check each file) to catch syntax errors.
- See `index.html` for script loading order. Terrain footprints and routes live in `js/data.js`, and `js/world.js` paints each background.
- A debug handle `window.__SV` exposes the game instance and helpers (`SV`, `game`, `startRun`, `snapshot`, …) for console testing.
- All characters, orders, foes and names are original to this project.
