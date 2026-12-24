# Spirit Vanguard — The Eight Orders: A Complete Analysis

> **Scope and source.** This document analyses the current eight-order, 30-wave version of Spirit Vanguard in `spirit-vanguard/`. Every stat and interaction was checked against the live data and combat code (`js/data.js`, `js/game.js`, `js/ui.js`) rather than copied from the in-game manual. The older six-order snapshot under `Game Design Library/Spirit Vanguard/` is **not** the subject of this analysis.
>
> Raw stats are shown before trial difficulty, wave scaling, Shrine auras, marks and enemy defenses unless explicitly stated. Distances are in logical pixels; one battlefield tile is **15 px**.

## Contents

1. [At a glance](#1-at-a-glance)
2. [Core rules and how to read the numbers](#2-core-rules-and-how-to-read-the-numbers)
3. [KAZE — Gale Order](#3-kaze--gale-order)
4. [EMBER — Ember Order](#4-ember--ember-order)
5. [HEX — Veil Order](#5-hex--veil-order)
6. [STAR — Nova Order](#6-star--nova-order)
7. [STORM — Thunder Order](#7-storm--thunder-order)
8. [SHRINE — Shrine Order](#8-shrine--shrine-order)
9. [FORGE / GEARS — Forge Order](#9-forge--gears--forge-order)
10. [OUTLAW — Drifter Order](#10-outlaw--drifter-order)
11. [Enemy matchup guide](#11-enemy-matchup-guide)
12. [Synergy, economy and battle plans](#12-synergy-economy-and-battle-plans)
13. [Battlefield notes](#13-battlefield-notes)
14. [Implementation quirks and wording notes](#14-implementation-quirks-and-wording-notes)
15. [Quick reference and sources](#15-quick-reference-and-sources)

---

## 1. At a glance

| # | Order (dock name) | Hero / title | Role | Damage | Default target | Build → R3 total | R3 paths (1 / 2) |
|---|---|---|---|---|---|---|---|
| 1 | **Gale Order** (`KAZE`) | Rin — Gale Shinobi | Swift Swarm | Physical | First | 60 → 298 | Windrunner / Five Winds |
| 2 | **Ember Order** (`EMBER`) | Hana — Ember Blade | Cleave & Burn | Physical direct + burn | First | 90 → 391 | Sunwheel / Wildfire |
| 3 | **Veil Order** (`HEX`) | Sora — Veil Sorcerer | Slow & Splash | Spirit | First | 95 → 465 | Still Moon / Black Lotus |
| 4 | **Nova Order** (`STAR`) | Kaio — Star Fist | Long-Range Nuker | Spirit | **Strong** | 120 → 570 | Meteor / Pulsar |
| 5 | **Thunder Order** (`STORM`) | Raiga — Thunder Drummer | Chain Lightning | Spirit | First | 120 → 519 | Sky Chain / Thunderclap |
| 6 | **Shrine Order** (`SHRINE`) | Miyu — Shrine Maiden | Damage Aura | Support | None (auto) | 85 → 340 | Sun Blessing / Moon Garden |
| 7 | **Forge Order** (`GEARS`) | Juzo — Clockwork Tinkerer | Mine Layer | True (% current HP) | None (auto) | 115 → 503 | Rapid Assembly / Reinforced Chassis |
| 8 | **Drifter Order** (`OUTLAW`) | Colt — Wandering Gunslinger | Burst Gunner | Physical | First | 115 → 520 | Lasso Rider / Buckshot |

### One-line verdicts

- **Kaze** is the cheapest way to put a lot of physical hits on the road. Five Winds is the raw-damage ceiling; Windrunner is the faster, lower-overkill cadence pick. Armor is its hard counter.
- **Ember** is a short-range area shredder whose burn ignores armor. Wildfire is the boss/armored/single-target pick; Sunwheel is the dense-wave spin-freak pick.
- **Hex** is the utility engine: homing splash, the strongest slow, and the game's only widespread damage-mark. Still Moon is control; Black Lotus is the team's damage multiplier.
- **Star** is the premium long-range boss and line breaker. Meteor is better into one big target; Pulsar is better when beams can pierce a queue of enemies.
- **Storm** is a cluster tax: mediocre single-target damage, excellent total damage and stun when packs are stacked. Sky Chain adds targets; Thunderclap doubles the stun.
- **Shrine** has no attack of its own. It turns a tight cluster of damage dealers into a stronger kill zone. Sun Blessing is the stronger, shorter aura; Moon Garden is the wider, weaker one.
- **Forge** places no tower DPS in the ordinary sense: it emits percentage-health mines from the exit end of the road, wherever the tower stands. Rapid Assembly is for bosses; Reinforced Chassis is for crowded lanes. Shrine does **not** boost it.
- **Outlaw** is the dedicated single-target physical gunner. Lasso Rider trades raw output for repeatable non-boss lockdown; Buckshot trades lockdown for a large boss-melting damage increase.

---

## 2. Core rules and how to read the numbers

### 2.1 Ranks, paths and refunds

Every order is built at **Rank 1**, upgraded to **Rank 2**, then upgraded a second time to **Rank 3**. The R2 → R3 purchase includes a permanent choice between that order's two paths. Both paths have the same price, inherit the normal Rank 3 kit, and overwrite only the listed properties. There is no respec; selling and rebuilding is the only way to change a path, at a 30% loss.

The "R3 baseline" used in some tables below is the shared Rank 3 kit *before* a path it overrides. It is not a state you can actually play, because every live Rank 3 tower has a path.

| Order | Build | R2 upgrade | R3 upgrade (either path) | Total at R1 / R2 / R3 | Sell refund at R1 / R2 / R3 |
|---|---:|---:|---:|---:|---:|
| Kaze | 60 | 75 | 163 | 60 / 135 / 298 | 42 / 94 / 208 |
| Ember | 90 | 95 | 206 | 90 / 185 / 391 | 62 / 129 / 273 |
| Hex | 95 | 120 | 250 | 95 / 215 / 465 | 66 / 150 / 325 |
| Star | 120 | 150 | 300 | 120 / 270 / 570 | 84 / 189 / 399 |
| Storm | 120 | 130 | 269 | 120 / 250 / 519 | 84 / 175 / 363 |
| Shrine | 85 | 80 | 175 | 85 / 165 / 340 | 59 / 115 / 237 |
| Forge | 115 | 125 | 263 | 115 / 240 / 503 | 80 / 168 / 352 |
| Outlaw | 115 | 130 | 275 | 115 / 245 / 520 | 80 / 171 / 364 |

Selling refunds `floor(0.70 × total gold spent on that tower)`. Totals above already include the build cost plus both upgrades.

### 2.2 Geometry and range

The battlefield is a 480 × 210 logical-pixel world on a 32 × 14 grid of 15 px cells. Every tower's range is a circle measured from the tower's anchor `(x, y − 3)`. An enemy is in range when

```
distance(tower anchor, enemy centre) ≤ range + 0.7 × enemy radius
```

So the listed range is not a hard edge: normal enemies (radius 4–7) add roughly **2.8–4.9 px** of effective reach, and bosses (radius 11–15) add **7.7–10.5 px**. To convert a nominal range to tiles, divide by 15:

| Range (px) | 42 | 50 | 56 | 62 | 68 | 74 | 78 | 90 | 92 | 96 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Tiles | 2.8 | 3.3 | 3.7 | 4.1 | 4.5 | 4.9 | 5.2 | 6.0 | 6.1 | 6.4 |

Road coverage depends on the map and tile, because ranges are circles and roads bend. The UI's `COVERS` number is the count of road cells whose centres fall inside the nominal circle.

### 2.3 Targeting

Attackers re-check targets continuously and can cycle modes with `T`:

| Mode | How the target is chosen |
|---|---|
| **First** | Farthest along the path (`dist × 10000 + min(hp, 9999)`); ties go to the higher-HP enemy. |
| **Strong** | Highest **maximum** HP; ties go to the most-wounded fraction, then farther along the path. |
| **Near** | Shortest centre distance to the tower; ties go to the enemy farther along the path. |

- **Star** defaults to Strong; every other attacker defaults to First. Kaze, Ember, Hex, Storm and Outlaw can cycle. **Shrine and Forge cannot target at all**; pressing `T` only produces an explanatory toast.
- **First's score is `dist × 10000 + min(hp, 9999)`.** The HP tiebreak is clamped below 10,000, so it can never outweigh a 1-px path lead. The wave-30 Rift Sovereign (roughly 26,000 HP on Vanguard) and heavily scaled Endless enemies therefore cannot pull First off the most advanced enemy; within the same integer path position, the higher-HP enemy still wins the tie. Strong is unaffected, because maximum HP is its primary key.
- Projectile attacks (Kaze shurikens, Hex orbs, Star ki bolts, Outlaw bullets) lock onto the target picked when they fire. If that target dies, ordinary projectiles **do not retarget**: shurikens, ki bolts and bullets fly on and expire, while a Hex orb continues to the target's last position and explodes there.
- Storm's chain and Star's Supernova beam resolve instantly. Storm picks each jump during resolution; Star's beam hits every enemy currently lying on the line.
- Ember chooses its cone direction from its current target at attack time. Kaze chooses its extra fan targets at attack time.

### 2.4 Damage formula and defenses

For a normal tower attack, the outgoing packet is

```
outgoing = listed base damage × (1 + strongest Shrine aura affecting this tower)
```

For each enemy that is actually hit, `damageEnemy` then applies Mark and the defense matching that damage type:

| Type | Formula after Mark | Notes |
|---|---|---|
| **Physical** | `max(0.15 × amount, amount − armor)` | Flat armor; each hit pays armor separately. The 15% floor applies even above armor. |
| **Spirit** | `amount × (1 − spiritResist)` | Percentage resistance. |
| **True** | `amount` | Used by Forge mines and Spirit Arts. |
| **Fire** | `amount` | Used by burn. Ignores armor and spirit resistance. |

The result is rounded to the nearest integer, with a minimum of 1. An enemy inside Rift Sovereign's phase ward takes **0** from everything, including burn and mines. Mark is applied **before** the type formula, so a marked physical hit is still cut by armor and a marked spirit hit is still scaled by spirit resistance; Mark is a multiplier, not an armor/resist bypass.

Armor values in the game range from 0 to 12. A physical tower does not just lose raw DPS proportional to the target's armor — it loses it **per packet**. For example, an R3 Kaze primary blade goes from 29 to 25 against Iron Oni (armor 4) and to 17 against the Rift Sovereign (armor 12). An R3 Buckshot pellet goes from 21 to 17 / 9. Burn, mines, Spirit Arts, and all spirit damage ignore armor; only Veil Wraith (35%), Rift Sovereign (15%) and nothing else resist spirit damage. Current enemy armor never exceeds 12, so the 15% physical floor only matters for the smallest physical packets (for example, an R1 Kaze blade against the Sovereign).

### 2.5 Status effects and auras

- **Burn** (Ember R2+, Rising Sun): one burn per enemy; the highest-DPS burn wins. Applying an equal-or-stronger burn replaces the rate and resets the duration; it preserves elapsed tick progress when the target was already burning, and resets the tick timer only when starting a fresh burn. A weaker burn leaves the stronger rate in place, leaves the tick progress untouched, and only raises the remaining duration to at least half of the weaker burn's own duration. Burn ticks every 0.25 s, deals `dps × 0.25` as fire damage (rounded per tick), ignores armor and spirit resistance, is amplified by Mark, and earns damage/kill credit for the tower that owns the winning burn. Burn DPS is **not** amplified by Shrine.
- **Slow** (Hex, certain Arts): effective slow is `listed percentage × (1 − boss slowResist)`. Normal enemies take the full value. Crimson Oni Lord and Storm Serpent have 0.5 slow resistance (half the listed slow); Rift Sovereign has 0.6 (only 40% of the listed slow gets through). Slows do not stack; only the strongest active slow applies, and a new slow must be at least as strong as (or arrive after) the current one to take over.
- **Stun** (Storm R2+, Eclipse Domain, Nova Lance): sets `stunUntil` to the later of current and new expiry. Bosses receive **40%** of any ordinary stun duration. A stunned enemy does not move and its movement-based ability timers do not tick. Lantern Monk healing is resolved outside the stun check and continues while stunned.
- **Lasso** (Outlaw Lasso Rider): a 1.6 s stun applied through the same stun timer, but bosses are excluded from the target pool entirely, so there is no 40% reduction — it simply cannot affect them. It does not stack, only refreshes.
- **Mark** (Hex R3, 2.5 s): multiplies all damage taken by that enemy by `1 + markPct`. The highest percentage applies; a new Mark refreshes the 2.5 s duration. Rank 3 Hex's standard Mark is +20%; Black Lotus raises it to +25%. Multiple Hexes do not add their percentages together. Mark amplifies every damage source: tower hits, burn, mines, and Spirit Arts.
- **Shrine aura**: an always-on bonus to **tower attack damage only**, using the single highest aura percentage among Shrines whose radius reaches the tower. Auras do not stack. A Shrine never buffs another Shrine, never buffs itself, and never directly deals damage. It does **not** boost burn, Forge mines or Spirit Arts. See [Shrine](#8-shrine--shrine-order) for the full rules.

### 2.6 DPS convention and comparison

Except where another condition is stated, **single-target DPS** below means:

> Raw outgoing damage that one tower applies to one target that stays in range and survives, divided by the attack interval; no Shrine aura, no Mark, zero armor and zero spirit resistance, perfect cadence, no projectile travel time or attack wind-up. Listed intervals are the long-run cycle lengths.

Order-specific conventions:

- **Kaze:** includes fan blades redirected to the primary target when fewer than 1 + `extra` enemies are in range. Those redirected blades deal `extraMult` damage, just like blades aimed at other enemies.
- **Ember:** first number is the direct slash; `(+X)` is the **nominal** burn DPS while a burn is active. Because refreshing a burn keeps its tick phase, a continuously attacking Ember delivers burn at full cadence: R2 ≈ 8.0, R3/Sunwheel ≈ 20.0 (18 nominal; each 4.5-per-tick hit rounds up to 5), Wildfire 32.0. Section 14 has the rounding detail.
- **Hex:** R1 and R2 are raw orb DPS. R3 and both paths show **sustained self-marked** DPS; the first orb in a fresh engagement deals unmarked damage (66.7 DPS at R3, before enemy resistance).
- **Star:** R2 and R3 cycle DPS includes the piercing finisher on its cadence. "Normal" shot DPS without the finisher is lower.
- **Storm:** single-target DPS counts only the primary hit. Chain totals count every jump when enough enemies are in jump range.
- **Shrine:** never deals damage. Its numbers are the damage multiplier it grants.
- **Forge:** no ordinary DPS figure; it is rated by spawn rate, charges and percentage-health hits.
- **Outlaw:** assumes every bullet in the attack's volley or burst lands on the surviving target.

| Order | R1 | R2 | R3 baseline (pre-path) | Path 1 | Path 2 |
|---|---:|---:|---:|---|---|
| **Kaze** | 23.1 | 69.1 | 185.3 | **Windrunner:** 238.2 | **Five Winds:** 290.0 |
| **Ember** | 31.6 | 58.1 (+8 burn) | 109.3 (+18 burn) | **Sunwheel:** 109.3 (+18 burn) | **Wildfire:** 109.3 (+32 burn) |
| **Hex** | 16.9 | 30.0 | 80.0 (first orb 66.7) | **Still Moon:** 80.0 | **Black Lotus:** 83.3 |
| **Star** | 32.3 | 72.9 (normal 60.7) | 143.5 (normal 108.7) | **Meteor:** 189.4 | **Pulsar:** 166.7 |
| **Storm** | 26.7 | 46.3 | 82.1 | **Sky Chain:** 82.1 | **Thunderclap:** 82.1 |
| **Shrine** | 0 | 0 | 0 (+30% aura) | **Sun Blessing:** 0 (+40% aura) | **Moon Garden:** 0 (+30% aura, range 92) |
| **Forge** | — | — | — | **Rapid Assembly:** 10.7 single-target mine hits/min | **Reinforced Chassis:** 7.5 single-target, up to 30 charge-hits/min across targets |
| **Outlaw** | 68.0 | 108.7 | 166.7 | **Lasso Rider:** 166.7 | **Buckshot:** 300.0 |

Forge's rates assume continuous uptime, no mine expiring early and enough targets to consume charges; see [Forge](#9-forge--gears--forge-order).

With the burn tick phase preserved on refresh, Ember's burn realizes full cadence while continuously attacking: R2 8.0 DPS, R3/Sunwheel ≈ 20.0 DPS (nominal 18, rounded per tick), Wildfire 32.0 DPS. The table lists nominal burn values.

---

## 3. KAZE — Gale Order

**Hero:** Rin, the Gale Shinobi · **Dock:** `KAZE` · **Hotkey:** `1` · **Role:** Swift Swarm · **Damage:** Physical · **Default target:** First · **Cost:** 60 → 298 total

Kaze is the cheapest attacker in the game and the purest expression of "many small physical packets". Every attack throws a fan of shurikens: the first blade hits the current target for full damage, and higher ranks add blades that either hit other enemies in range or, if none are available, pile onto the same target for reduced damage.

### Rank table

| Rank | Title | Cost (total invested) | Damage | Interval | Range | Fan | Per-blade DPS | Single-target DPS |
|---|---|---|---:|---:|---:|---|---:|---:|
| R1 | Gale Dancer | 60 (60) | 12 | 0.52 s | 62 px / 4.1 tiles | 1 blade | 23.1 | **23.1** |
| R2 | Twin Gale | +75 (135) | 19 | 0.44 s | 68 px / 4.5 tiles | 2 blades; extra ×0.60 | primary 43.2; wing 25.9 | **69.1** |
| R3 | Tempest Clone | +163 (298) | 29 | 0.36 s | 74 px / 4.9 tiles | 3 blades; extra ×0.65 | primary 80.6; each wing 52.4 | **185.3** |

### Rank 3 paths

| Path | What changes | Total cost | Single-target DPS | Fan damage per volley | Best for |
|---|---|---:|---:|---:|---|
| **Windrunner** | Interval 0.36 → **0.28 s**; everything else is R3 baseline | 298 | **238.2** (+28.6%) | 29 + 2 × 18.85 = 66.7 | Faster cadence, fewer queued blades to waste when a target dies, quicker response on fast enemies; still caps at 3 targets. |
| **Five Winds** | Extra blades 2 → **4** (five blades total); everything else is R3 baseline | 298 | **290.0** (+56.5%) | 29 + 4 × 18.85 = 104.4 | Higher raw throughput, five-target coverage and better scaling with Shrine aura; the default damage pick. |

### How Kaze actually works

- On each attack, Kaze picks its primary target using the selected mode (First by default). It then gathers every other living enemy inside its normal attack range that is not the primary and sorts them by path progress, farthest first. The first `extra` of those receive a wing shuriken at `0.60×` base damage at R2 and `0.65×` at R3; both R3 paths keep the 0.65× wing multiplier.
- If there are fewer than `1 + extra` valid targets, the missing blades are **all aimed at the primary target** for the wing multiplier. Against a lone enemy, R2 therefore throws two blades at it and R3 throws three. This is why Kaze's single-target DPS is the full fan total, not just the primary blade.
- Each blade is a separate homing projectile at speed 240 px/s with a 1.6 s lifetime, and each is a separate physical hit. Armor is subtracted from every blade individually. If a target dies before its assigned blade arrives, that blade is lost; leftover blades never retarget.
- There is no slow, burn, mark, stun, splash or team buff. Kaze's contribution is damage and nothing else.
- A Shrine aura multiplies **every blade** by `1 + aura` before armor. A Black Lotus Mark multiplies every blade's damage before armor. Both together stack multiplicatively with each other (but each aura/mark type only once).

### Strengths

- Unbeatable entry price (60 gold) and a strong R2 spike at 135 total.
- Outstanding raw DPS per gold at Rank 3: Five Winds reaches 290 raw single-target DPS for 298 gold (about 0.97 DPS per gold), the second-highest raw single-target R3 figure in the game behind Buckshot's 300 — which costs 520 gold.
- Five Winds spreads across five targets without needing enemies to be inside a splash radius or chain distance; it only needs them inside Kaze's range at fire time.
- Wing blades make it excellent at finishing stragglers while the primary blade continues on the leader, and the full fan onto one target means it does not need a crowd to justify its damage.
- Fast projectiles and short intervals make it responsive against fast enemies such as Cinder Foxes and Rift Wisps.
- Scales very efficiently with Shrine because the aura multiplies all three to five blades, and with Mark because Mark multiplies every packet.

### Weaknesses

- **Armor is the counter.** Kaze's packets are small (12/19/29 primary; 60–65% wings), and armor is paid per blade. Iron Oni (4), Jade Kappa (7 before its shell cracks), Crimson Oni Lord (6), Storm Serpent (9) and Rift Sovereign (12) all blunt it noticeably.
- No utility at all: no slow, no AoE tag, no control, no team amplification. If enemies are not in range, Kaze does nothing to help the rest of the defence.
- The fan can overcommit: when a primary target dies after the first blade lands, the remaining blades in that volley can be wasted. Windrunner loses less per volley; Five Winds has more raw output but also more follow-up projectiles in flight.
- Its range is only average-to-short (62 → 74 px), so it wants bends rather than long open stretches.
- Redundant crowd-clear towers (more Kaze) do not solve armored waves; it needs a burn, true-damage, or spirit-damage partner.

### Using it well

- **Placement:** put Kaze on the inside of bends where the road re-enters its 68–74 px circle two or three times. The primary blade hits the selected target while the extra blades automatically pick the next-farthest enemies along the path, so Kaze peels the front of a pack even without a cone or splash.
- **Targeting:** First is usually correct. Strong can be useful when a high-HP target enters alongside fodder, because it redirects the full-damage primary without changing the wing logic. Near is rarely worth it.
- **Teammates:** Shrine is the obvious multiplier; Hex with Black Lotus adds Mark and slows targets so they stay in range longer; Ember's burn or Forge's mines handle armored targets that Kaze cannot efficiently cut.
- **Spirit Art pairings:** Clone Cyclone (45% slow vortex) holds a pack inside Kaze's short fan range; Eclipse Domain does the same with a stun; Rising Sun adds true-damage burst and burn when armor is the problem; Nova Lance covers boss bursts.
- **Upgrade rhythm:** R1 at 60 is a fine opener. R2 at 135 total is one of the best early power spikes in the game. R3 costs 163 more; commit to Five Winds if the goal is raw damage, or Windrunner if you specifically want the faster cadence and lower per-volley overkill.

---

## 4. EMBER — Ember Order

**Hero:** Hana, the Ember Blade · **Dock:** `EMBER` · **Hotkey:** `2` · **Role:** Cleave & Burn · **Damage:** Physical direct + burn · **Default target:** First · **Cost:** 90 → 391 total

Ember is a short-range melee-area attacker. Its normal slash cuts a cone toward its target; on every fifth attack (or every third with Sunwheel) it spins for a full circle and hits everything in reach. From Rank 2 onward, every enemy hit is set on fire, and burn ignores armor and spirit resistance.

### Rank table

| Rank | Title | Cost (total invested) | Direct damage | Interval | Range | Cleave / spin | Burn | Single-target DPS |
|---|---|---|---:|---:|---:|---|---|---:|
| R1 | Ember Slash | 90 (90) | 30 | 0.95 s | 42 px / 2.8 tiles | Cleave up to 2; no spin | — | **31.6** direct |
| R2 | Flame Bloom | +95 (185) | 50 | 0.86 s | 46 px / 3.1 tiles | Cleave up to 3; no spin | 8/s for 2 s | **58.1** direct; up to 66.1 with burn |
| R3 | Dawn Reaper | +206 (391) | 82 | 0.75 s | 50 px / 3.3 tiles | Cleave up to 5; spin every 5th attack | 18/s for 3 s | **109.3** direct; 127.3 nominal / ≈129.3 realized with burn |

### Rank 3 paths

| Path | What changes | Total cost | Single-target DPS | Spin frequency | Best for |
|---|---|---:|---:|---|---|
| **Sunwheel** | Spin every 5th → **every 3rd** attack; all other stats are R3 baseline | 391 | 109.3 direct + 18 nominal burn (≈20.0 realized) = **127.3** nominal / ≈129.3 realized | 33.3% of attacks | Dense waves, 360° coverage, chokepoints where five targets are often in range. |
| **Wildfire** | Burn 18/s for 3 s → **32/s for 4 s**; spin stays every 5th attack | 391 | 109.3 direct + 32 burn = **141.3** (realized 32.0) | 20% of attacks | Bosses, Iron Oni, Jade Kappa, single targets, and targets that leave Ember's short range while still burning. |

### How Ember actually works

- **Normal slash:** on each attack, the cone is centred on the primary target's direction and covers `±0.9` radians (about 103° total). Every living enemy inside Ember's range and inside that cone is a candidate. Candidates are sorted by distance to the primary target and the first `cleave` enemies are hit. The cleave count includes the primary, so R1 hits at most 2, R2 at most 3, and R3 at most 5. If more than `cleave` enemies are in the cone, the ones closest to the primary are chosen.
- **Spin:** every Nth attack (5th at R3 baseline, 3rd with Sunwheel and fifth with Wildfire) replaces the cone with a full 360° strike. It hits **every** living enemy within `range + 2` (with the normal radius grace), not just five. The spin also applies burn to every surviving target. It uses the same damage and interval as a normal slash; its only difference is area. Spin timing is counted in attacks actually made (`attackCount` increments when Ember fires), so a spin is the 5th/3rd attack that actually occurs, not a timer that runs while idle. A spin cannot be saved.
- **Burn:** any enemy hit at R2+ takes direct physical damage first; if it survives, burn is applied. Burn is fire damage: it ignores armor and spirit resistance, is amplified by Mark, and is not boosted by Shrine. One burn per enemy; the strongest DPS wins. Wildfire's 32/s beats Ember's other burns, but a sufficiently scaled Rising Sun burn can still overwrite it. Refreshing an active burn preserves its tick phase, so sustained fire keeps ticks on their natural 0.25 s schedule: R2 realizes 8.0 DPS, Wildfire 32.0, and R3/Sunwheel ≈ 20.0 DPS because each nominal 4.5-damage tick (18 × 0.25) is rounded up to 5 by `damageEnemy`.
- **Shrine interaction:** the direct slash/spin damage is multiplied by `1 + aura`; the applied burn remains the unboosted listed value (8/18/32). Shrine is therefore less valuable to Ember than to Kaze, Storm or Outlaw, especially once burn is a large share of Ember's output.
- **Mark interaction:** Mark amplifies both the direct slash and every burn tick, making Black Lotus a strong partner despite the overlap in support roles.

### Multi-target ceilings (nominal burn rates)

| Rank / path | Enemies hit by a normal attack | Direct damage across those targets (DPS) | Burn DPS across those targets | Spin |
|---|---|---|---|---|
| R1 | up to 2 | 60 per 0.95 s = 63.2 | 0 | none |
| R2 | up to 3 | 150 per 0.86 s = 174.4 | up to 24 (3 × 8) | none |
| R3 baseline | up to 5 | 410 per 0.75 s = 546.7 | up to 90 (5 × 18) | every 5th hits all in range |
| Sunwheel | up to 5 | 546.7 | up to 90 | every 3rd hits all in range |
| Wildfire | up to 5 | 546.7 | up to 160 (5 × 32) | every 5th hits all in range |

These are ceilings assuming five burning targets remain in the cone, using nominal burn DPS. In practice the cone and target spacing matter; with the tick phase preserved on refresh, sustained burn ticks at full cadence (R3's 18/s realizes ≈ 20/s from per-tick rounding). See Section 14.

### Strengths

- Very strong area damage for its price: R3 cleave hits up to five targets per 0.75 s in a 50 px cone, with a full-circle hit every fifth (or third) attack.
- Burn is armor-independent and spirit-resistance-independent, so Ember remains useful against Iron Oni, Jade Kappa and the armored bosses even when its physical slashes are being reduced.
- Burn continues after a target leaves Ember's 50 px reach, giving Ember cleanup value beyond its actual circle. Wildfire's four-second duration is especially forgiving.
- R2 at 185 total already provides cleave 3 and burn; it is a complete midgame unit, not just a stepping stone.
- The spin ignores the cone and target-angle restrictions, so a Sunwheel Ember placed in a dense bend can hit enemies that are not the primary target at all.

### Weaknesses

- **Shortest range among the attackers** (42 → 50 px). On a long straight or if enemies are spread out, Ember will often be out of range or catch only one target.
- The normal cone is narrow enough that target selection and enemy spacing matter. If the primary is on the edge of a pack, the cone may miss enemies behind it; First targeting aims at the leader, which is usually what you want, but not always.
- Direct damage is physical and pays armor on every slash. Burn compensates but does not make the slash itself armor-piercing.
- Only R2 onward gets burn, so an R1 Ember is a modest 31.6-DPS two-target slash with a 42 px reach.
- Shrine's aura only boosts the direct portion; do not evaluate Ember purely by multiplying its full DPS by aura. Burn refreshes preserve tick phase, so a continuous burn runs at full cadence (R3's 18/s actually realizes ≈ 20/s because of per-tick rounding).
- Needs enemies to come to it; it cannot contribute to a wave that dies at the far end of the map.

### Using it well

- **Placement:** Ember wants the sharpest bend, hairpin or bridge exit on the map, ideally with the road inside its 50 px circle for as long as possible. Maple Pass's switchbacks, Tide Shrine's bridge landings and Hoshimura's central S-bends are natural homes. A 50 px radius is only 3.3 tiles, so place Ember where the path doubles back through its circle.
- **Teammates:** slows are the best investment around Ember. Still Moon Hex (55% for 3 s), Clone Cyclone (45%) and Eclipse Domain (55%) keep packs inside the cone. Storm, Kaze or Star can catch what leaks past. Shrine still helps the direct slash, especially Sunwheel's frequent spins, but is not as high a priority as for multi-hit ranged towers.
- **Targeting:** First is normal so the cone faces the leading pack. Strong can aim the cone at a high-HP target in the middle of a pack; Near is useful when you want the cone aimed at the closest cluster around a corner.
- **Spirit Art pairings:** Clone Cyclone and Eclipse Domain are the best setup; Rising Sun gives a large true-damage blast and burn on clumped enemies; Nova Lance covers boss bursts and stuns.
- **Path choice:** take **Sunwheel** when the lane reliably supplies three or more enemies in range and you want more frequent 360° hits. Take **Wildfire** when bosses, armored enemies, or single high-HP targets are the concern, or when enemies often leave range with burn still ticking. Both paths cost the same 391 total.

---

## 5. HEX — Veil Order

**Hero:** Sora, the Veil Sorcerer · **Dock:** `HEX` · **Hotkey:** `3` · **Role:** Slow & Splash · **Damage:** Spirit · **Default target:** First · **Cost:** 95 → 465 total

Hex is a support-damage hybrid. It fires slow homing orbs that explode in a small area, damaging and slowing every enemy hit. At Rank 3 the explosions also apply Mark, and the two paths choose between much stronger control (Still Moon) or much stronger team amplification and splash (Black Lotus).

### Rank table

| Rank | Title | Cost (total invested) | Damage | Interval | Range | Splash radius | Slow | Mark | Single-target DPS |
|---|---|---|---:|---:|---:|---:|---|---|---:|
| R1 | Veil Orb | 95 (95) | 22 | 1.30 s | 58 px / 3.9 tiles | 16 px | 20% for 1.2 s | — | **16.9** |
| R2 | Cursed Lotus | +120 (215) | 36 | 1.20 s | 62 px / 4.1 tiles | 20 px | 30% for 1.6 s | — | **30.0** |
| R3 | Hollow Eclipse | +250 (465) | 70 | 1.05 s | 68 px / 4.5 tiles | 24 px | 40% for 2.2 s | +20% for 2.5 s | **66.7** first orb; **80.0** sustained self-marked |

### Rank 3 paths

| Path | What changes | Total cost | Slow on normal / bosses (Oni, Serpent / Sovereign) | Mark | Splash | Best for |
|---|---|---:|---|---|---:|---|
| **Still Moon** | Slow 40% / 2.2 s → **55% / 3 s**; rest is R3 baseline | 465 | **55%** / 27.5% / 22% | +20% | 24 px | Control-first builds, fast enemies, bosses, keeping packs in Ember/Star/Storm zones. |
| **Black Lotus** | Splash 24 → **32 px**; Mark +20% → **+25%**; rest is R3 baseline | 465 | 40% / 20% / 16% | **+25%** | **32 px** | Team-damage builds, dense swarms, Forge boss compositions; the usual default pick. |

### How Hex actually works

- Hex picks a primary target in range (First by default) and launches a homing orb at 128 px/s with a 4 s lifetime. It is not a hitscan shot and can be in flight for a noticeable time. If the primary dies while the orb is in flight, the orb keeps travelling to the target's **last position** and explodes there, so it still splashes other enemies.
- On detonation, every living enemy whose centre is within `splash + enemy radius` of the explosion centre is hit for spirit damage. Targets outside Hex's original range can be caught if they are close to the explosion. There is no cap on how many enemies one orb can splash.
- After damage, each surviving target is slowed and — at R3, including both paths — Marked. Because damage is resolved before the slow and Mark are applied, **an orb does not benefit from the Mark it applies itself**. The first orb in an engagement is unmarked; subsequent orbs benefit from the Mark left by earlier orbs (and from every other tower's hits during the 2.5 s window).
- Slow is applied as `listed × (1 − slowResist)`. Bosses therefore receive much less movement reduction than their stat card might suggest: see the path table. Slow does not stack with other Hexes or Art slows; only the strongest gets through.
- Mark is 2.5 s, refreshed by every R3 orb explosion, and the highest Mark percentage wins. A Still Moon Hex marks for +20%; a Black Lotus Hex marks for +25%. Multiple Hexes do not sum: a +25% Mark from one Black Lotus dominates a +20% Mark from anywhere else, but every Hex's damage still lands and every Hex can refresh the Mark.
- Shrine aura multiplies the orb's base damage before spirit resistance; it does not change slow, splash radius or Mark. Mark amplifies Hex's own later orbs as well as all other damage sources, including burn, mines and Spirit Arts.

### Strengths

- The best all-round utility tower in the game: ranged slow, area damage, and from R3 a team-wide +20–25% damage multiplier.
- Homing orbs still explode usefully when their target dies, and the splash can hit enemies slightly outside Hex's attack range. This makes Hex reliable at corners and against clustered targets.
- Slows make every other tower better by extending time in range: Ember's short cone, Star's beam lines, Storm's chain clusters, Forge's mine hits and Kaze's fan windows all benefit from enemies spending longer on the road.
- Black Lotus Mark is one of the largest force multipliers available. It is applied before armor/resist, so it multiplies burn, mines, Spirit Arts, and physical and spirit hits alike. Against armored targets the effective final-damage gain can even be slightly above the nominal percentage because armor is subtracted after the multiplier.
- Still Moon is one of the few reliable answers to fast Cinder Foxes and packed Wisps, and it meaningfully slows every boss.
- R2 at 215 total is a cheap, broad upgrade: more damage, a larger splash and a 30% slow.

### Weaknesses

- Low direct DPS for its cost: 16.9 at R1 and 30.0 at R2; even sustained self-marked R3 is only about 80–83 DPS, below every pure attacker. Hex pays for utility in gold and damage.
- Veil Wraith takes 35% less spirit damage, so Hex's orbs deal about 46 damage to it at R3 before Mark. Rift Sovereign takes 15% less spirit damage. Hex's utility still works, but its damage is poor into those targets.
- Its slow does not stack; stacking Still Moon Hexes gives overlapping control but no additive slow. Its Mark does not stack additively either.
- Boss slow resistance halves or worse the movement control that is Hex's main selling point; Still Moon's 55% becomes only 27.5% against Oni Lord and Storm Serpent, and 22% against the Sovereign.
- Orb travel time and the 1.05 s attack interval mean Hex responds slowly to sudden emergencies; a target can leave the splash area or die to something else before the orb arrives.
- A Black Lotus sacrifices a large amount of slow (55% → 40% base) for its extra splash and 5 percentage points of Mark. If your defence relies on keeping enemies inside Ember's cone or a Storm cluster, that lost slow can matter more than the extra Mark.

### Using it well

- **Placement:** Hex wants a long bend or a double-back where the splash radius overlaps the road more than once, and where its 68 px range covers the kill zone rather than the map entrance. Hoshimura's centre bends, Maple Pass's hairpin and Tide Shrine's bridge exits are ideal.
- **Targeting:** First is the default and usually right because the leading enemy is the one about to leak. Strong is useful on boss waves so the orb lands on the boss, and Mark/slow apply where the big damage is. Near can catch a different cluster but is usually not worth losing forward progress.
- **Teammates:** Black Lotus pairs with everything, especially Forge (Mark amplifies mine hits by 25%, so R3's 20% becomes 25% of current HP; the 5% boss hit becomes 6.25%), Star, Storm, Kaze and Buckshot Outlaw. Still Moon pairs with Ember, Storm and area Arts. Multiple Hexes can be worthwhile for more orbs/Mark refresh/splash, but do not expect their slows or Marks to add.
- **Spirit Art pairings:** Eclipse Domain gives a 1.3 s stun and a 55% slow field, but remember slows do not stack: its 55% is essentially the same control as Still Moon, while Clone Cyclone's 45% is weaker than either. Rising Sun and Nova Lance provide damage Hex lacks; Nova Lance on a Marked boss is excellent.
- **Path choice:** **Black Lotus** is the better general-purpose and team pick: bigger splash catches more targets and +25% Mark is a large, permanent multiplier for every source. **Still Moon** is the pick when enemies are escaping your damage zone rather than dying inside it, or when you need more boss slow. Both cost 465 total.

---

## 6. STAR — Nova Order

**Hero:** Kaio, the Star Fist · **Dock:** `STAR` · **Hotkey:** `4` · **Role:** Long-Range Nuker · **Damage:** Spirit · **Default target:** Strong · **Cost:** 120 → 570 total

Star is the premium ranged damage tower. It has the longest base range among attackers, defaults to Strong targeting, fires heavy spirit bolts, and from Rank 2 onward replaces every Nth shot with a piercing Supernova beam. It is expensive, slow-firing, and the game's best conventional answer to high-HP and armored single targets.

### Rank table

| Rank | Title | Cost (total invested) | Damage | Interval | Range | Nova finisher | Normal-shot DPS | Cycle DPS incl. finisher |
|---|---|---|---:|---:|---:|---|---:|---:|
| R1 | Ki Bolt | 120 (120) | 50 | 1.55 s | 78 px / 5.2 tiles | none | **32.3** | **32.3** |
| R2 | Comet Barrage | +150 (270) | 82 | 1.35 s | 82 px / 5.5 tiles | Every 4th attack: 1.8× = **147.6**, width 9 px, length 86 px | 60.7 | **72.9** |
| R3 | Supernova | +300 (570) | 125 | 1.15 s | 90 px / 6.0 tiles | Every 5th attack: 2.6× = **325**, width 16 px, length 96 px | 108.7 | **143.5** |

"Cycle DPS" averages `(every − 1)` normal bolts and one finisher across `every × interval` seconds. For R2 that is three 82-damage bolts plus one 147.6 beam every 5.4 s; for R3 baseline it is four 125-damage bolts plus one 325 beam every 5.75 s.

### Rank 3 paths

| Path | What changes | Total cost | Normal bolt | Finisher | Cycle DPS incl. finisher | Best for |
|---|---|---:|---:|---|---:|---|
| **Meteor** | Base damage 125 → **165**; nova stays every 5th, 2.6× | 570 | 143.5 DPS | Every 5th: **429**; width 16, length 96 | **189.4** | Single bosses, Iron Oni/Jade Kappa/elites, maximum priority-target burst. |
| **Pulsar** | Nova cadence every 5th → **every 3rd**; base damage stays 125 | 570 | 108.7 DPS | Every 3rd: **325**; width 16, length 96 | **166.7** | Piercing lines of enemies, dense lanes, maps/positions where the beam regularly hits several targets. |

### How Star actually works

- **Ki bolt (normal shot):** R1, and every non-finisher attack from R2 onward, launches a homing spirit projectile toward the current target at 285 px/s with a 3 s lifetime. It deals the listed damage to that one target. If the target dies first, the bolt does not retarget.
- **Supernova beam (finisher):** when `attackCount` reaches a multiple of `every` (4th at R2, 5th at R3 baseline/Meteor, 3rd at Pulsar), the attack fires a straight beam instead of a bolt. The beam starts at `(tower x, tower y − 7)` in the direction of the current primary target (with a slight upward aim bias, roughly 6 px above the target's centre at the target's x-coordinate) and is evaluated instantly. Every living enemy satisfying both of these is hit:
  - projection along the beam is between `−6` and `specialRange + enemy radius`;
  - perpendicular distance from the beam centreline is at most `specialW / 2 + 0.75 × enemy radius`.
  
  The beam pierces every qualifying enemy for `base damage × specialMult` as spirit damage. It can hit enemies up to 96 px from the tower (farther than normal R3 range of 90), including enemies that were not the primary target and enemies on either side of the line. It cannot hit enemies behind the tower start (projection −6 allows only a tiny margin), and it is not a projectile that can miss after launch.
- The finisher is one attack, not an extra attack. Cadence continues from the same interval; `attackCount` increments once per attack, including finisher attacks. Star must have a valid target in normal range to start any attack; the beam itself may then hit others outside that range.
- **Shrine:** multiplies base damage before both normal hits and the finisher multiplier, so Sun Blessing's +40% applies to the full 325/429 beam. **Mark:** multiplies all beam and bolt damage before spirit resistance. Veil Wraith's 35% spirit resistance and Rift Sovereign's 15% spirit resistance apply to both.
- Star's default targeting is **Strong**, which is usually what you want: it avoids wasting a 325/429 beam on a nearly dead fodder unit and tends to line the beam through the biggest threat. First can be manually selected to snipe a leaking enemy.
- R1 has no finisher at all. R2 is where the identity begins; R1 at 120 gold is a very expensive 32.3-DPS single-target bolt with no area effect.

### Strengths

- Longest attacker range in the game: 78 px at R1, 82 at R2, 90 at R3; the beam reaches 96 px. Star can cover multiple bends from a central island of open ground.
- Spirit damage ignores the flat armor that troubles Kaze, Ember's direct hits and Outlaw. Against Iron Oni, Jade Kappa, Storm Serpent and the armored bosses, every Star hit goes through at full raw value (before any spirit resistance).
- The Supernova line is effectively unlimited-target area damage when enemies queue along its path. At R3 it is 325 damage to every target on the line; on a clump or bridge exit, that can dwarf its single-target DPS.
- Strong default targeting plus very high per-hit damage makes Star an excellent boss and elite executioner, especially against targets that must die before they reach the gate.
- Scales superbly with Shrine and Mark because every point of base damage is multiplied before the finisher's 2.6×. A Sun Blessed, Black Lotus Marked Meteor beam is one of the largest single hits available outside Spirit Arts.
- Pulsar raises beam frequency to about once every 2.9 s of continuous fire, making it a genuine multi-target DPS tower when lines are reliable.

### Weaknesses

- The most expensive R3 investment in the game at **570 gold total**, with a 300-gold final upgrade. Buying Star early delays the rest of the defence substantially.
- R1 is poor value (32.3 DPS for 120 gold); R2 costs 270 total before it gets its first beam. Star is a commitment, not a cheap splash.
- Slow base cadence (1.15–1.55 s) means overkill and wasted shots on fodder are real, especially at R1/R2. Strong targeting mitigates but does not eliminate this.
- Spirit resistance hurts: Veil Wraith takes 35% less from every bolt and beam and appears in many mid/late waves; Rift Sovereign takes 15% less.
- Single-target damage without its finisher is mediocre per gold; Pulsar's raw single-target cycle is only 166.7, and Pulsar gives up 22.7 cycle DPS to Meteor for its extra beams.
- The beam must be aimed through enemies. If the Strong target is isolated off to the side of a pack, the beam may hit only that target; the player cannot freely aim the beam independently of target mode.
- No slow, stun, Mark or team utility of its own; Star needs other towers to hold enemies in the line and to clean up leaks.

### Using it well

- **Placement:** Star wants a central, high-coverage tile that can see long stretches or stacked lanes — corners that cover the road two or three times, or a bend where the beam line along one leg passes through a queue. Because range is measured as a circle, 90 px from the centre of the map often covers more total road than placing at the entrance. Remember the beam can reach 6 px farther than the displayed range and can hit slightly outside the circle.
- **Targeting:** keep **Strong** for bosses, armored elites and dense lanes. Use **First** manually when a fast enemy is about to leak and must be removed immediately, or when you want to re-aim the beam toward the leading queue. Near is rarely useful for Star.
- **Teammates:** slows and stuns (Hex, Storm Thunderclap, Clone Cyclone, Eclipse Domain) keep enemies in range and lined up for beams. A Shrine is extremely valuable because Star's damage is high and all of it is attack damage. Black Lotus Mark turns a Meteor beam into a boss-deleting event. Kaze/Outlaw/Ember cover the fast, low-HP enemies Star overkills.
- **Spirit Art pairings:** Eclipse Domain or Clone Cyclone bunches and holds enemies for a beam; Nova Lance adds a huge true-damage stun nuke, often best used on the boss right after a Mark is applied; Rising Sun clears clumps Star cannot target efficiently.
- **Path choice:** **Meteor** for boss damage, armored elites and single-target priority; **Pulsar** when you can reliably line up three or more enemies (bridge exits, stacked bends, heavy swarm waves) or when the rest of your defence already handles bosses. Both cost 570 total.

---

## 7. STORM — Thunder Order

**Hero:** Raiga, the Thunder Drummer · **Dock:** `STORM` · **Hotkey:** `5` · **Role:** Chain Lightning · **Damage:** Spirit · **Default target:** First · **Cost:** 120 → 519 total

Storm calls down an instant lightning bolt that jumps from enemy to enemy. Each jump deals less damage than the one before it, but total damage rises sharply with the number of targets packed within jump range. From Rank 2 onward every enemy struck is briefly stunned. Storm is the classic "cluster tax": weak against a lone target for its price, excellent against a tight pack.

### Rank table

| Rank | Title | Cost (total invested) | Damage (first hit) | Interval | Range | Max targets | Jump range | Falloff per jump | Stun | Single-target DPS | Full-chain damage / DPS |
|---|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|
| R1 | Spark Drum | 120 (120) | 32 | 1.20 s | 56 px / 3.7 tiles | 3 | 42 px | 0.72 | — | **26.7** | 71.6 / 59.7 |
| R2 | Arc Pulse | +130 (250) | 50 | 1.08 s | 62 px / 4.1 tiles | 4 | 46 px | 0.75 | 0.18 s | **46.3** | 136.7 / 126.6 |
| R3 | Raijin Crescendo | +269 (519) | 78 | 0.95 s | 68 px / 4.5 tiles | 5 | 50 px | 0.80 | 0.30 s | **82.1** | 262.2 / 276.0 |

### Rank 3 paths

| Path | What changes | Total cost | Max targets | Jump range | Per-jump damage (7 / 5 values) | Full-chain total / DPS | Stun on normal / bosses | Best for |
|---|---|---:|---:|---:|---|---:|---|---|
| **Sky Chain** | Extra jumps 4 → **6** (7 targets total); jump range 50 → **56 px** | 519 | **7** | 56 px | 78, 62.4, 49.9, 39.9, 32.0, 25.6, 20.5 | **308.2 / 324.4** | 0.30 s / 0.12 s | Dense packs, long chains, maximum total damage on crowded waves. |
| **Thunderclap** | Stun 0.30 s → **0.50 s**; all other stats are R3 baseline | 519 | 5 | 50 px | 78, 62.4, 49.9, 39.9, 32.0 | 262.2 / 276.0 | **0.50 s / 0.20 s** | Lockdown: fast enemies, holding packs inside Ember/Star/Forge kill zones, delaying boss abilities and dashes for longer. |

Both paths have the same single-target DPS (82.1); the choice is purely "more targets" versus "longer stun".

### How Storm actually works

- Storm selects a primary target in range (First by default) and builds its chain **before any damage is applied**: the chain starts at the primary target, then each next jump goes to the nearest living enemy not already in the chain that is within `chainRange + 0.6 × enemy radius` of the previous target. Jump distance does not affect damage; only jump index does. Jumps can reach enemies far outside Storm's normal 68 px attack range, and each jump can leapfrog through a pack.
- When no eligible enemy remains in range, or the target cap is reached, the chain stops. A chain can be shorter than the maximum. An enemy cannot be hit twice by the same bolt.
- Damage on jump `i` (the primary is `i = 0`) is `base damage × (1 + Shrine aura) × falloff^i`, as spirit damage. At R3 that gives 78, 62.4, 49.92, 39.936, 31.949… for each successive target. Shrine's aura multiplies the base before falloff, so it scales the whole chain. Mark applies to each target independently before spirit resistance.
- Stun is applied to each target that survives its hit, for `stun × 0.4` on bosses. R1 has no stun. R2's 0.18 s is very short (0.072 s on bosses); R3's 0.30 s is meaningful; Thunderclap's 0.50 s is nearly a half-second lock on every non-boss in the chain.
- Because the chain's membership is fixed before any damage is dealt (jumps have no splash), the full set of jumps is resolved against who was alive and within jump range at fire time; killing one chained enemy does not make the bolt look for a replacement target.
- Storm's targeting mode chooses only the **first** target. All subsequent jumps are automatic "nearest unhit to the previous target" hops, not selected by First/Strong/Near.
- Full-chain figures assume a perfect world where every jump finds a target in jump range and all targets survive. That is optimistic on open straight roads and realistic only where the road bunches enemies together.

### Strengths

- Excellent total damage when 3–7 enemies are near each other: R3 baseline 262 damage per attack across five targets, Sky Chain 308 across seven, for 276–324 DPS before defenses. At 519 gold, that is strong area efficiency if density is consistent.
- The jumps reach outside Storm's own range and into un-targeted enemies, so a primary just inside the 68 px circle can chain deep into a pack.
- R2 introduces stun and a fourth target at only 250 total; it is a strong midgame purchase.
- Stun is a real defensive layer, not just damage: it delays progress and pauses movement-based ability timers. Thunderclap's 0.50 s stun on five targets every 0.95 s can hold a pack in a kill box and buys time for Ember spins, Star beams and Forge collisions.
- Spirit damage ignores armor, so Storm is much less bothered by Iron Oni, Jade Kappa and armored bosses than Kaze or Outlaw.
- Scales very well with Shrine: the aura multiplies every jump, and Black Lotus Mark applies to every enemy hit. A Storm firing into a slowed, Marked cluster is one of the highest-throughput area-damage sources against regular enemies in the game.

### Weaknesses

- **Single-target damage is poor for the price:** 82.1 DPS at 519 gold, 46.3 at 250 and 26.7 at 120. If enemies are spread out or only one target is in range, Storm underperforms badly.
- Short-to-medium range (56 → 68 px) and First targeting mean it wants to be placed at the front or middle of a bend, not on a long straight.
- Veil Wraith's 35% spirit resistance and Rift Sovereign's 15% apply to every jump. Against a lone Veil Wraith, Storm is especially inefficient.
- Jump chaining is spatial and can break early if enemies are spaced more than 50–56 px apart; on wide-open lanes or after a slow expires, chains may only hit two or three targets.
- Boss stun is heavily reduced by the 40% boss multiplier: 0.30 s becomes 0.12 s and Thunderclap's 0.50 s becomes 0.20 s. It is still useful, but not a hard lock.
- No slow, no Mark, no armor-independent DoT; Storm depends on other towers or Arts to create density and keep it dense.

### Using it well

- **Placement:** choose bends where two lanes of the road pass within roughly 50 px of each other, or where Hex/Arts already group enemies. If the pack is clustered around Storm's primary, the chain can fan out to targets beyond its range.
- **Targeting:** First is fine to start chains at the leading edge of a pack. Strong can start the chain on a tank in the middle of a group, which often puts more enemies within jump range of the first few hops. Near is a niche option when a pack is passing close on both sides.
- **Teammates:** Hex (any slow helps; Black Lotus Mark is ideal) is Storm's best friend because it keeps packs together and amplifies every jump. A Shrine nearby multiplies the entire chain. Ember, Kaze and Outlaw benefit from Storm's stun holding targets inside their own range; Star can use the same cluster for a beam. Multiple Storms are viable in cluster-heavy builds but do not solve spread-out waves.
- **Spirit Art pairings:** Clone Cyclone and Eclipse Domain are the premier setup tools, since they both pull/keep enemies in a tight area and slow them. Rising Sun and Nova Lance add the burst Storm lacks on bosses and small groups.
- **Path choice:** **Sky Chain** when you regularly see five or more enemies bunched and want maximum coverage and chain damage. **Thunderclap** when survival or kill-box uptime is the priority, when enemies are fast (Foxes), or when you want more boss ability delay. Both cost 519 total; Sky Chain's full-chain advantage is about 17.5% over Thunderclap, while Thunderclap's stun is 67% longer.

---

## 8. SHRINE — Shrine Order

**Hero:** Miyu, the Shrine Maiden · **Dock:** `SHRINE` · **Hotkey:** `6` · **Role:** Damage Aura · **Damage:** Support · **Default target:** None · **Cost:** 85 → 340 total

Shrine is the only order that never attacks. Miyu stands where placed and projects a circular aura that increases the attack damage of every other order within range. It is a pure force multiplier: its value is entirely determined by how much unboosted attack damage is standing inside its circle. It is cheap to build and upgrade, but only pays off once there are attackers to amplify.

### Rank table

| Rank | Title | Cost (total invested) | Aura damage bonus | Radius | Radius in tiles | Circle area | Notes |
|---|---|---|---:|---:|---:|---:|---|
| R1 | Kagura Charm | 85 (85) | **+15%** | 56 px | 3.7 | 9,852 px² | Cheapest way to add a small boost to an early pair of towers. |
| R2 | Sakura Ward | +80 (165) | **+22%** | 62 px | 4.1 | 12,076 px² | +7 percentage points and +6 px radius for 80 gold. |
| R3 | Divine Festival | +175 (340) | **+30%** | 68 px | 4.5 | 14,527 px² | +8 percentage points and +6 px radius. Both paths inherit this kit. |

### Rank 3 paths

| Path | What changes | Total cost | Aura bonus | Radius | Radius in tiles | Circle area | Best for |
|---|---|---:|---:|---:|---:|---:|---|
| **Sun Blessing** | Aura 30% → **40%**; radius stays 68 px | 340 | **+40%** | 68 px | 4.5 | 14,527 px² | Tight kill boxes: 2–5 high-DPS towers packed inside 68 px. Stronger as a pure multiplier and at boosting a small number of expensive towers. |
| **Moon Garden** | Radius 68 → **92 px**; aura stays **30%** | 340 | +30% | **92 px** | 6.1 | 26,590 px² | Spread layouts, long-range towers placed apart, or bridging two clusters that cannot both fit in 68 px. Area is 83% larger than Sun Blessing's. |

### How Shrine actually works

- Shrine has no attack, no cooldown that matters and no target. Pressing `T` on it only explains that auras need no target. It cannot be silenced, disabled or destroyed by enemies; only selling it removes its aura.
- Aura strength is checked when an attacker fires, not cached at placement. Every attacker except Shrine gets the single highest aura percentage among all Shrines within whose radius it stands. Two R1 Shrines grant +15%, not +30%; a Sun Blessing and a Moon Garden together grant +40% inside the Sun Blessing and +30% only where the Moon Garden reaches.
- Shrine never buffs another Shrine (so there is no aura-amplifying-aura loop), and never buffs itself.
- Range is measured between tower anchors, with no target-radius bonus. The aura circle is around the Shrine on the buildable grid; it does not need to cover the road at all, only the attackers that do. Build placement is otherwise unrestricted, just like any other tower.
- The bonus multiplies **base attack damage before all per-hit multipliers**. That means it flows into Kaze's wing multiplier, Star's 2.6× Supernova multiplier, Storm's falloff chain, Outlaw's burst multiplier and Hex's orb damage. It is applied before Mark and before armor/resist.
- It does **not** amplify:
  - Ember's burn;
  - Forge's mines;
  - any Spirit Art (Clone Cyclone, Rising Sun, Eclipse Domain, Nova Lance);
  - non-damage effects such as slow, Mark, stun or lasso.
- Forge's own `auraBoost` is forced to zero. A Forge standing inside a Shrine circle gets nothing and is excluded from the Shrine's `BOOSTING` count (Section 14).
- A Shrine's own panel `COVERS` value counts road tiles inside its radius, but that is informational only: Shrine does not need road coverage and gains nothing from it.

### What the bonus is actually worth

The extra DPS an aura adds is simply:

```
added DPS ≈ aura percentage × total unboosted attack DPS of every beneficiary in range
```

Only the attack-damage portion of each beneficiary counts. For example, a Sun Blessing (+40%) covering a Meteor Star (189.4 cycle DPS), a Buckshot Outlaw (300 DPS) and a Five Winds Kaze (290 DPS) adds about `0.40 × 779.4 ≈ 311.8` raw DPS before defenses. The same Shrine covering three R3 Forges adds zero. Moon Garden at +30% covering those same three attackers would add about 233.8 DPS; Sun Blessing adds 78 more if all three fit inside 68 px. If a fourth attacker can only be reached by Moon Garden's 92 px radius, or the layout forces towers apart, Moon Garden can close or reverse that gap.

The practical consequence is that Shrine is **not** an early-game tower. An R1 Shrine beside a single R1 Kaze (+15% of 23 DPS ≈ 3.5 DPS) is terrible value. The same 340-gold Sun Blessing beside several Rank 3 attackers is one of the strongest purchases in the game.

### Synergy ranking of beneficiaries

| Beneficiary | Does Shrine boost it? | Notes |
|---|---|---|
| **Kaze** | Yes — every blade | Very high value: cheap, high raw DPS, and all fan blades are multiplied, including those redirected to a single target. |
| **Storm** | Yes — every chain jump | High value in dense waves: multiplies the full chain total, not just the first hit. |
| **Outlaw** | Yes — every bullet | Excellent: Buckshot's 300 raw DPS and Lasso Rider's full output are multiplied. |
| **Star** | Yes — normal bolts and Supernovae | Excellent with Meteor's 165 base and 2.6× finisher; very high per-gold return once Star is already built. |
| **Hex** | Yes — orb explosion damage | Good, but Hex's low base DPS and utility role mean the aura adds less than it does for pure attackers. |
| **Ember** | Yes — direct slash/spin only | Partial: burn (a large share at R3/Wildfire) is not boosted. Sunwheel benefits more because spins hit many targets. |
| **Forge** | **No** | Mines deal percentage-health true damage and ignore auras entirely. Do not place a Shrine for Forge. |
| **Other Shrines** | **No** | Auras never buff Shrines. |

### Strengths

- Cheap entry (85 gold) and cheap total investment (340 gold) relative to the damage it can add.
- +22% at R2 for only 80 gold is very efficient if two or more attackers are already clustered.
- Sun Blessing's +40% is the largest generic damage multiplier in the game that applies continuously, to every attack packet, with no cooldown or resource cost.
- Moon Garden's 92 px radius (6.1 tiles) covers a huge area and can reach long-range towers placed on separate islands, or two kill zones separated by a bend.
- Works with every attacker's targeting mode and every map; its position is chosen purely by where your damage towers stand, not by road geometry.
- No maintenance, no targeting, no attack cadence to manage.

### Weaknesses

- Zero damage on its own. Gold spent on Shrine does nothing if it is placed before there are attackers to benefit, or far from them.
- Auras do not stack, so multiple Sun Blessings in the same cluster waste most of their value; multiple Shrines only help if they cover different groups of towers.
- Cannot boost Forge, burn, or Spirit Arts, which are major damage sources in some compositions. A Forge + burn-heavy Ember + Art build gets little from Shrine.
- Sun Blessing's 68 px radius is only 4.5 tiles, so a spread-out set of towers may leave one or two outside. Moon Garden gives up 10 percentage points for reach.
- Because it adds a percentage of existing attack DPS, its value falls off if your attackers are mostly utility (Hex, Forge, Lasso Rider) or if the layout keeps the real damage dealers outside its circle. Towers cannot be destroyed, so the limitation is geometry and composition, not survival.

### Using it well

- **Placement:** build Shrine after your first two or three attackers are placed, and put it on an open tile where its circle covers those specific towers. With Sun Blessing, aim for three or more attackers whose combined raw attack DPS is high. With Moon Garden, place it centrally enough to bridge clusters or cover long-range towers on separate tiles. `COVERS` is irrelevant; count the attackers in the circle instead.
- **Timing:** a reasonable rule is to wait until you have at least two R2/R3 attackers near each other before buying Shrine. R2 Shrine at 165 total is a low-risk test; the R3 path at 340 total should be a deliberate choice between concentrating damage (Sun Blessing) and extending reach (Moon Garden).
- **Teammates:** Sun Blessing loves Five Winds Kaze, Buckshot/Lasso Outlaw, Meteor/Pulsar Star, Sky Chain/Thunderclap Storm and (partially) Sunwheel Ember. It is nearly wasted on Forge. Moon Garden is best when your damage core is spread across two areas or includes long-range Star towers placed away from the main cluster.
- **Spirit Art pairings:** none directly — Arts are never boosted by Shrine. Spirit is better spent on Arts that keep enemies inside the Shrine-boosted attackers' range (Clone Cyclone, Eclipse Domain) rather than expecting synergy with the aura.
- **Path choice:** **Sun Blessing** when you can fit your main attackers inside 68 px; the +40% is a large jump over +30% and scales with every attacker and every Shrine-built tower. **Moon Garden** when 68 px cannot hold your damage core, when towers must be spread across lanes, or when you want one Shrine to support both an early kill zone and a later one. Both cost 340 total. In mixed-Shrine layouts, Sun Blessing's 40% overrides Moon Garden's 30% wherever both overlap.

---

## 9. FORGE / GEARS — Forge Order

**Hero:** Juzo, the Clockwork Tinkerer · **Dock:** `GEARS` · **Hotkey:** `7` · **Role:** Mine Layer · **Damage:** True (% of current HP) · **Default target:** None · **Cost:** 115 → 503 total

Forge is the most unusual order. It does not shoot enemies, does not care where on the map it is placed, and does not use its listed 60 px range. Instead it regularly deploys a clockwork mine at the **exit end** of the road (the torii side); the mine rolls backward toward the spawn entrance and detonates on the first enemies it touches. Mine damage is a percentage of the victim's **current** health, making Forge the game's premier percentage-health and anti-armor tower.

### Rank table

| Rank | Title | Cost (total invested) | Spawn interval | Damage on hit (non-boss) | Boss cap | Charges per mine | Mine speed | Mine lifetime with no hit (Hoshimura → Tide Shrine) |
|---|---|---|---:|---:|---:|---:|---:|---|
| R1 | Tinkerer's Bench | 115 (115) | 10.0 s | **16%** of current HP | 5% of current HP | 1 | 50 px/s | 19.1–22.4 s |
| R2 | Field Workshop | +125 (240) | 8.5 s | **18%** of current HP | 5% of current HP | 1 | 52 px/s | 18.4–21.6 s |
| R3 | Vanguard Foundry | +263 (503) | 8.0 s | **20%** of current HP | 5% of current HP | **2** | 55 px/s | 17.4–20.4 s |

### Rank 3 paths

| Path | What changes | Total cost | Spawn interval | Non-boss hit | Boss hit | Charges | Theoretical output |
|---|---|---:|---:|---:|---:|---:|---|
| **Rapid Assembly** | Spawn interval 8.0 → **5.6 s** (−30%) | 503 | **5.6 s** | 20% current HP | 5% current HP | 2 | 10.7 mines/min; 10.7 single-target hits/min; 21.4 charge-hits/min with enough targets. |
| **Reinforced Chassis** | Charges 2 → **4** per mine | 503 | 8.0 s | 20% current HP | 5% current HP | **4** | 7.5 mines/min; 7.5 single-target hits/min; **30** charge-hits/min with enough targets. |

"Charge-hits per minute" assumes continuous uptime and enough enemies to consume every charge. A mine can hit each enemy only once, so extra charges are useless against a lone target.

Rank 2's 8.5 s interval gives **7.1 mines/min** and **18% / 8.5 s = 2.12% of current HP per second** against a single target: +5.9% throughput over the old 9.0 s interval, +32% over R1, while R3's 20% / 8.0 s / 2 charges remains an +18% single-target step plus the second charge and path choice. R2 still has one charge and the same 5% boss cap, so the single-target gain also helps the boss case without changing either path.

### How Forge actually works

- **No range, no target, no placement dependence.** The `range: 60` value exists in the data table but is never read for Forge combat, and the UI does not show range/coverage for Forge. A Forge built anywhere on any valid tile feeds the same mine stream to the same exit point. Its tile matters only for occupying a build spot (and for visuals).
- **Spawning:** every Forge has a cooldown that starts at zero, so its first mine is spawned on the first simulation update after placement. It then spawns one mine every `interval` seconds, continuously, during both waves and intermissions. Mines are not stockpiled: each rolls down the road immediately and is removed when it reaches the entrance (path distance ≤ 1) or exhausts its charges.
- **Travel:** a mine spawns at path distance `totalPathLength − 2` and moves toward the entrance at the listed mine speed. If it hits nothing, it travels `totalPathLength − 3` px before expiring. Hoshimura, Maple Pass, Frost Ridge and Tide Shrine have path lengths of 1065, 1080, 960 and 1125 px respectively, giving the lifetimes in the rank table. There is no way to speed up, slow down or redirect a mine.
- **Collision:** each simulation step after enemies move, every live mine checks for a living enemy it has not already hit whose centre is within `enemy.radius + 5` px. On contact it deals true damage equal to `round(currentHP × pct)`, except bosses use `min(pct, 0.05)` — so **every rank and both paths are capped at 5% of a boss's current HP per hit**. It then consumes one charge, adds that enemy to its personal hit set, and keeps rolling if charges remain. A mine with charges left can hit a different enemy later; it can never hit the same enemy twice.
- **"Current HP":** damage is computed from the enemy's HP at the moment of collision, not its maximum HP. At 20%, a hit on a full-health 1000-HP enemy deals 200; the next hit on the remaining 800 deals 160; the next on 640 deals 128, and so on. On its own, one mine can never kill a target at full health (it leaves 84%, 82% or 80% depending on rank), but it becomes a powerful finisher as HP falls and has no armor or spirit-resistance interaction beyond Mark.
- **Mark and cap:** mine damage goes through the normal `damageEnemy` pipeline, so a Marked target takes `1 + markPct` times the mine's computed damage. Black Lotus (+25%) turns a 20% current-HP mine hit into 25% of current HP, and a boss hit from 5% into 6.25%. A Rift Sovereign phase ward still blocks mine damage completely while active.
- **Shrine and other buffs:** none apply. Shrine's `auraBoost` is explicitly zero for Forge. Slow, stun and lasso do not change mine damage or speed; they only affect how long enemies stay on the road and thus indirectly how many mine collisions happen.
- **Splash:** none. A mine damages only the one enemy it collides with per charge, even though its explosion has a visual ring. Multiple mines from one or many Forges each have their own hit sets and can hit the same enemy independently on the same or different frames.
- **Credit:** damage and kills from mines are attributed to the Forge that spawned them in the tower panel and the end-of-run damage ledger. Since mines are normally the first thing to touch enemies at the exit end of the road, Forge often intercepts the front of a leak rather than the bulk of a wave.
- **R1 → R2 is a modest upgrade:** +125 gold buys +2 percentage points, −1.5 s spawn interval (9.0 → 8.5 s) and +2 px/s mine speed; the charge count stays at 1 and the boss cap stays at 5%. Throughput rises from 16% / 10 s = 1.6%/s to 18% / 8.5 s = 2.12%/s (+32%). R2 → R3 costs 263 but adds a second charge and +2 percentage points; it is the major power jump. If gold is tight, saving for R3 rather than buying R2 early is still often reasonable.

### Strengths

- Percentage-health true damage is one of the most reliable answers to high-HP targets and every boss. Armor, spirit resistance and massive HP pools do not blunt it; only the 5% boss cap does.
- Completely independent of road geometry and placement: anywhere legal works, and every map has the same mine stream from the same exit. Hoshimura and Frost Ridge benefit just as much as Tide Shrine, with only the travel time differing.
- Strong synergy with Mark, especially Black Lotus: the mine's percentage-health chunk is multiplied for every source on the target, and Forge provides a constant stream of Mark beneficiaries.
- Reinforced Chassis gives the highest theoretical hit capacity of any damage source in the game (30 charge-hits/min), and each hit is true percentage damage. In dense waves, mines can delete large chunks from four enemies each.
- Rapid Assembly makes Forge a genuine boss DPS source: 10.7 mines per minute means 10.7 separate 5% current-HP chunks per minute per Forge, unaffected by boss armor.
- Mines keep spawning during intermission, so a Forge is already producing road coverage before the next wave starts; it never needs to "warm up" after placement beyond the first immediate mine.
- No targeting decision, no micro, no danger of mis-aiming; the tower panel's `AUTO` button replaces target cycling.

### Weaknesses

- **No immediate impact at wave start unless pre-built:** mines must travel from the exit backward along the road to meet enemies. Built mid-wave, the first mine takes time to reach the front; built at the start of a prep break, the earliest mines may expire at the entrance before enemies arrive. Continuous spawning mitigates this, but timing matters.
- **Mines cannot choose their victim.** They hit the first enemy they touch. In swarm waves a low-HP Imp, Wisp or Ash Mite can consume a mine (or several charges) that would have been better spent on a boss or brute. This is especially painful at R1/R2 with one charge and at Reinforced Chassis if weak enemies walk ahead of the boss.
- **Weak finisher from full HP:** a mine only removes 16–20% of current HP; it cannot kill a healthy enemy by itself. Forge needs other towers to actually kill what it softens, or many repeated mine hits.
- **Boss cap:** 5% per hit at every rank means R3's 20% is irrelevant against bosses. The R3 percentage gain only matters against regular enemies, and the boss value is mostly the extra charge/Rapid Assembly fire rate.
- **Forge is a poor opener:** 115 gold for a 10 s, one-charge, 16% mine that trickles in from the exit end. It pays off as a complement to real damage, not as a standalone early defence.
- **Zero Shrine synergy and zero burn/Art synergy.** It also has no slow, stun or Mark of its own; its only utility is damage.
- **Upgrade efficiency is awkward:** R2 is still a modest improvement for 125 gold (2.12%/s single-target vs 1.6%/s at R1, with no extra charge). The tower only feels complete at R3 (503 total).
- Because mines expire at the entrance end and spawn at the exit end, mines spawned during a long prep break can be "out of position" when the wave begins; the stream is continuous, not stored.

### Using it well

- **Placement:** any legal tile is functionally identical for the mine stream. Choose a tile that does not block a better spot for an attacker, and keep in mind that Forge does not need road coverage, Shrine range or a bend. If you are stacking Shrines, do not count a Forge as a beneficiary.
- **Timing:** build Forge during a wave or immediately after a wave starts rather than at the very start of a long prep, so the mines are not wasted burning out at the entrance before enemies appear. Once built, it keeps cycling through every intermission.
- **Targeting:** none. `T` only shows a message. Its output cannot be aimed at bosses; positioning other towers to slow/kill front-runner fodder helps keep mines available for big targets (though mines still hit whichever enemy they touch first).
- **Teammates:** Black Lotus Hex is the standout partner: Mark amplifies mines (bosses 5% → 6.25%, normal R3 20% → 25%), while slow keeps enemies on the road. Star, Storm and Ember provide the burst/finish that turns 20% chunks into kills; Kaze and Outlaw clear the weak enemies that would otherwise eat charges. Multiple Forges are viable in long endless runs or boss-heavy builds, but they compete for gold and all emit mines independently.
- **Spirit Art pairings:** Clone Cyclone and Eclipse Domain slow and stun enemies, giving the continuous mine stream more collision time; Nova Lance or Rising Sun finish targets whose HP has been chunked down by mines. Arts do not boost mine damage, only help the overall defence.
- **Path choice:** **Rapid Assembly** when the concern is bosses, single high-HP targets or reliable single-target mine volume (10.7 hits/min vs 7.5). **Reinforced Chassis** when waves are dense and multiple enemies regularly walk into the same mine, giving up to 30 charge-hits/min. Both cost 503 total. A reasonable default is Rapid Assembly for boss-focused builds and Reinforced Chassis for swarm-heavy maps/endless waves.

---

## 10. OUTLAW — Drifter Order

**Hero:** Colt, the Wandering Gunslinger · **Dock:** `OUTLAW` · **Hotkey:** `8` · **Role:** Burst Gunner · **Damage:** Physical · **Default target:** First · **Cost:** 115 → 520 total

Outlaw is the dedicated single-target physical gunner. It fires two-shot quickdraw volleys at long range, scales into a very high-DPS R3, and then chooses between repeatable non-boss lasso lockdown (Lasso Rider) or a six-round burst that more than doubles its raw output (Buckshot). At 520 gold it has the second-highest Rank 3 total in the game, behind only Star's 570.

### Rank table

| Rank | Title | Cost (total invested) | Bullets per attack | Damage per bullet | Interval | Range | Single-target DPS |
|---|---|---|---:|---:|---:|---:|---:|
| R1 | Quickdraw | 115 (115) | 2 (0.1 s apart) | 17 | 0.50 s | 66 px / 4.4 tiles | **68.0** |
| R2 | Deadeye | +130 (245) | 2 (0.1 s apart) | 25 | 0.46 s | 72 px / 4.8 tiles | **108.7** |
| R3 | Trailblazer | +275 (520) | 2 (0.1 s apart) | 35 | 0.42 s | 78 px / 5.2 tiles | **166.7** |

### Rank 3 paths

| Path | What changes | Total cost | Bullets per attack | Raw damage per attack | Single-target DPS | Special effect | Best for |
|---|---|---:|---:|---:|---:|---|---|
| **Lasso Rider** | Every 6th attack lassos a random eligible enemy in range (not the primary, not a boss) for 1.6 s | 520 | 2 | 70 | **166.7** | Repeatable 1.6 s hard stun on a non-boss | Control, fast non-boss elites, holding a second target inside Ember/Star zones; same bullet DPS as Trailblazer. |
| **Buckshot** | Fires one 6-round burst instead of two 2-shot volleys; each round deals 60% damage (21) | 520 | **6** (all at once) | **126** | **300.0** | No lasso | Bosses, high-HP elites, pure single-target physical damage; the highest raw R3 figure in the game with perfect hits. |

### How Outlaw actually works

- **Normal volley (Quickdraw, Deadeye, Trailblazer and Lasso Rider):** each attack fires its first bullet immediately and schedules one additional bullet 0.1 s later at the same target. The attack interval (0.50 → 0.46 → 0.42 s) starts from the first bullet. If the target dies before the second shot is fired, the second shot is cancelled and `volleyLeft` is cleared; there is no retarget. `attackCount` increments once per volley/attack, not once per bullet.
- **Bullets:** each bullet is a separate homing physical projectile at 320 px/s with a 1.2 s lifetime. It tracks the chosen target until impact or until that target dies, after which it keeps its last velocity and expires without dealing damage. Armor is subtracted from **each bullet separately**, making Outlaw more sensitive to armor than its large per-attack total might suggest.
- **Buckshot:** `fireOutlawShot` creates all six bullets in one attack, each with `damage × 0.6` (35 × 0.6 = 21 raw). There is no second 0.1 s volley; `volley` becomes 1. All six rounds target the same primary enemy. If the first few rounds kill it, the remaining rounds in flight do not retarget and are wasted. The per-bullet `spread` value is cosmetic only; every bullet homes to the target and there is no accuracy loss. `attackCount` increments once per six-round burst.
- **Lasso Rider:** the lasso check happens at attack start when `attackCount` is a multiple of 6 (6th, 12th, 18th… attack). It builds a pool of every living enemy in Outlaw's normal range that is **not the primary target and not a boss**, picks one uniformly at random, and sets its stun timer to 1.6 s. If the pool is empty (only a boss, only the primary, or no other enemies in range), no lasso occurs; the attack counter still advances. Lasso is a hard stun for non-bosses with no 40% reduction and no boss immunity workaround — bosses are simply not eligible. It does not deal damage, slow, or Mark. At R3's 0.42 s interval, six attacks take about 2.52 s of continuous fire, so Lasso Rider produces one 1.6 s lasso roughly every 2.52 s while a valid secondary target is in range.
- **Shrine and Mark:** every bullet's damage is multiplied by `1 + Shrine aura` before armor; Mark multiplies before armor as well. A Sun Blessed Buckshot round is `21 × 1.4 = 29.4` raw per pellet before armor, and a Black Lotus Mark raises that further. The lasso itself is unaffected by either.
- **Armor reality:** at R3, a Lasso Rider bullet goes from 35 to 31 / 28 / 23 raw after armor 4 / 7 / 12 (Iron Oni, full-shell Jade Kappa, Rift Sovereign). A Buckshot pellet goes from 21 to 17 / 14 / 9. Six Buckshot pellets still out-damage two Lasso bullets against those targets, but armor eats a notably larger share of Buckshot's total (for example, 102 vs 62 against armor 4; 54 vs 46 against armor 12).
- **Default target:** First. Because Buckshot's entire damage is tied to one target, **Strong** is often the better manual mode for Buckshot, especially on boss waves or when a tank enters with weaker fodder. Lasso Rider can stay on First (to kill the leader) while lassoing a random enemy behind it.

### Strengths

- High and consistent single-target physical DPS at a long 78 px range; R1 is already 68 DPS for 115 gold, one of the better early damage values.
- Buckshot's 300 raw single-target DPS (before armor) is the highest raw R3 DPS of any order when all six pellets connect, and it is concentrated in one attack at one target, making it ideal for burst-killing bosses and elites.
- Lasso Rider adds a strong 1.6 s lockdown on non-boss enemies without giving up Trailblazer's 166.7 DPS. It is one of the best "security" upgrades for fast leaks, dangerous packs or a second front while the primary target is being shot.
- Long range lets Outlaw cover bends from relative safety or reach across two lanes, and 78 px is second only to Star's 90 px (and Star's 96 px beam).
- Scales very well with Shrine (+40% on every bullet and on all six Buckshot pellets) and Black Lotus Mark, because all its damage is repeated attack damage.
- R2 at 245 total is a solid midgame spike, and unlike several orders Outlaw gets its full identity at R1 — Buckshot/Lasso are refinements, not the first time the tower works.

### Weaknesses

- **Armor per bullet** is Outlaw's main weakness: physical packets of 17/25/35 (or 21 for Buckshot) are reduced individually. High-armor targets (Jade Kappa before its shell cracks, bosses) cut its efficiency more than a single-hit big-number tower would suffer. Spirit damage, burn and true damage complement it.
- **Overkill on swarms:** normal volleys and especially Buckshot dump all damage into one enemy. A six-pellet burst that kills an Ash Imp on the first pellet wastes the other five. Buckshot should be aimed with Strong targeting or used when the defence already clears fodder.
- **Lasso is random and conditional:** it cannot pick a specific key enemy, excludes bosses entirely, excludes the primary target, and does nothing if no other non-boss is in range. Its 1.6 s duration is excellent on Foxes, Kappa and mixed packs, but it is not reliable single-target boss control.
- **Buckshot's burst is locked to a single attack:** because all six bullets are created at once, killing the target mid-burst wastes the remaining projectiles. It also has no AoE, no slow, no Mark and no team utility.
- **Very high total cost** (520 gold for R3, with a 275-gold final upgrade), and Lasso Rider's path adds no damage at all over Trailblazer.
- Physical damage is fully effective against Veil Wraith (0% spirit resistance, 0 armor), so Outlaw actually handles Wraiths better than spirit towers — armor is its only damage-type problem.

### Using it well

- **Placement:** Outlaw's 78 px range is forgiving; place it on a bend or long straight where it can hold one target under fire for many seconds, ideally near (but not required to be near) the front so it starts shooting before enemies leave the kill zone. For Buckshot, a tile covering the approach to the gate is excellent insurance against leaks and bosses.
- **Targeting:** First for Lasso Rider (maximizes lasso opportunities when several enemies are in range and lets the volley finish the leader). Strong for Buckshot, especially against bosses or tanky elites, so pellets are not wasted on a nearly dead small enemy. Cycle manually as the wave composition changes; `T` is a core Outlaw control.
- **Teammates:** Hex Black Lotus is exceptional: its Mark multiplies every pellet and its slow keeps the primary in range. Shrine Sun Blessing is a natural fit because all of Outlaw's damage is attack damage. Ember, Storm or Hex should handle dense swarms so Outlaw can focus on the big target. Forge's percentage-health softening also pairs well: Outlaw finishes what mines start.
- **Spirit Art pairings:** Clone Cyclone helps hold the target in range; Eclipse Domain slows packs and gives Lasso Rider more time to trigger; Rising Sun clears the fodder that would waste Buckshot; Nova Lance provides a huge true-damage burst alongside a Buckshot boss burn-down.
- **Path choice:** **Buckshot** when you want raw single-target damage and boss killing, and your defence can handle the swarms without Outlaw's help. **Lasso Rider** when you need repeatable hard control on non-boss enemies, when bosses are already handled elsewhere, or when you value the same 166.7 DPS with added safety. Both cost 520 total.

---

## 11. Enemy matchup guide

Base stats are shown before wave HP/speed scaling and trial modifiers. Gold is the base bounty before wave, trial and endless multipliers. "Flying" is a visual/tag property only: every order can target and hit flyers, and Forge mines collide with them normally. Bosses take 40% of ordinary stun durations and are immune to Lasso.

| Enemy | Base HP / speed / gold / leak | Armor / spirit res | Behavior that matters | Orders that shine | Orders that struggle or waste gold |
|---|---|---|---|---:|---|
| **Ash Imp** | 48 / 36 / 7 / 1 | 0 / 0% | Basic swarm fodder in large groups. | Kaze, Ember, Hex splash, Storm chains, cheap Forge hits. | Star bolts/beams and Buckshot overkill; Forge's percentage hit is wasted on a 48-HP target. |
| **Rift Wisp** | 29 / 58 / 6 / 1 | 0 / 0% | Fast, fragile flyer; appears in dense packs from wave 2. | Kaze (fast projectiles), Hex slow, Storm on clumped packs, Ember if they pass through its circle. | Meteor Star, Buckshot, single-target Hex orbs; Snaring them is often better than chasing them. |
| **Ash Mite** | 22 / 46 / 2 / 1 | 0 / 0% | Tiny swarmer; spawned in pairs when Hex Slime dies. | Kaze, Ember, Hex splash, Storm. | Forge mines (percentage of 22 HP), Star, Buckshot. |
| **Iron Oni** | 165 / 24 / 14 / 2 | 4 / 0% | Slow armored brute; leaks 2 lives. | Ember's burn, Star, Storm, Hex, Forge (% HP), Buckshot with Mark. | Base Kaze blades lose 4 per hit; base Outlaw bullets lose 4 each; Hex/Star still outrange and outscale it. |
| **Veil Wraith** | 106 / 34 / 11 / 1 | 0 / 35% | Spirit-resistant mid-game enemy; frequent from wave 6 onward. | Outlaw (full physical), Kaze, Ember direct + burn, Forge, any tower with Black Lotus Mark. | Hex, Star and Storm lose 35% of their damage; still usable with Mark, but don't rely on them alone. |
| **Hex Slime** | 90 / 30 / 10 / 1 | 0 / 0% | On death splits into two Ash Mites at 30% of its max HP (minimum 12 HP). Its death also "slimes" the nearest tower within 70 px (the game's floating text reads `SLIMED!`), slowing that tower's fire rate by 30% for 3 s. | Ember (cleave/burn), Kaze, Hex splash, Storm; anything that clears the mites too. | Star/Buckshot single-target overkill; Forge gets poor value from both parent and children; low-rate towers are hurt most by the 30% attack-speed slow if they are nearest. |
| **Lantern Monk** | 132 / 27 / 16 / 1 | 0 / 0% | Every 1 s heals non-boss allies within ±38 path distance of itself for `7 × 1.15 × (1 + 0.055 × wave)`. Does not heal bosses. Healing continues while stunned. | Focused high damage: Strong Star, Buckshot Outlaw, Ember burn, Forge chunks, Nova Lance. Kill it before it erases your chip damage. | Kaze chip damage, Hex/Storm splash without follow-up, pure slow builds with low DPS. It can out-heal low DPS while standing behind brutes. |
| **Cinder Fox** | 62 / 41 / 9 / 1 | 0 / 0% | Once, when it first falls to ≤50% HP, it gains ×1.55 movement speed. | Kaze, Storm, Hex Still Moon, Thunderclap, Lasso Rider, Eclipse Domain/Clone Cyclone. | Slow-firing single-target towers that let it sprint through the kill zone; Star often overkills its low HP anyway. |
| **Jade Kappa** | 149 / 25 / 14 / 2 | 7 / 0% | Once, when it first falls to ≤50% HP, its shell cracks and armor becomes 0. Leaks 2 lives. | Ember burn, Star, Storm, Hex, Forge, Black Lotus Mark. | Kaze and Outlaw before the shell cracks (29 → 22 per Kaze primary, 21 → 14 per Buckshot pellet); Burn/spirit bypass the shell entirely. |
| **Moon Moth** | 83 / 32 / 12 / 1 | 0 / 0% | Every 3.5 s grants non-boss allies within 36 px +30% movement speed for 1.5 s. Does not buff bosses. | Strong-target Star, Buckshot Outlaw, Lasso Rider (it is a non-boss), Hex slow, Storm chains. Killing it removes the speed aura. | Slow damage that lets the aura buff a whole pack for several cycles; ignoring it while it sits behind brutes. |
| **Crimson Oni Lord** (wave 10 boss) | 1000 / 21 / 120 / 5 | 6 / 0% | Slow resistance 0.5. Warcry every 8 s gives all enemies within 72 px +30% speed for 2.8 s. | Star (Meteor), Hex (Black Lotus/Still Moon), Storm (Thunderclap), Ember burn, Forge, Outlaw Buckshot with Mark, Nova Lance. | Lasso Rider (boss immune); physical Kaze/Outlaw bullets before Mark; relying on slow alone (half value). |
| **Storm Serpent** (wave 20 boss) | 2000 / 25 / 190 / 8 | 9 / 0% | Slow resistance 0.5. Thunder Dash every 10 s advances it 78 px instantly along the path. | Star, Storm, Hex Still Moon, Ember burn, Forge, Black Lotus Mark, Nova Lance. Stun delays the next dash. | Lasso Rider (immune); slow-only plans; low burst that cannot punish its dash; Kaze physical base. |
| **Rift Sovereign** (wave 30 boss) | 4000 / 18 / 350 / 10 | 12 / 15% | Slow resistance 0.6. At 66% HP: 2 s phase ward, summons 3 Veil Wraiths. At 33% HP: 2 s ward, summons 4 Rift Wisps, then permanently enrages (+25% speed). | Forge (% true damage, 5% cap), Ember burn, Star with Black Lotus Mark, Storm, Nova Lance, Rising Sun. | Lasso (immune); Kaze's physical blades; Hex/Star/Storm without Black Lotus Mark (its 15% spirit resistance reduces their damage); everything during its two 2 s wards. |

### What the roster means for order choice

- **Armor is common enough to plan for:** Iron Oni from wave 4, Jade Kappa from wave 11 and all three bosses have armor. Physical towers are not unusable, but a defence made only of Kaze and Outlaw will slow down noticeably in the second half. Ember's burn, Hex's Mark/slow, Star, Storm and Forge are the natural complements.
- **Spirit resistance is rare and concentrated:** Veil Wraiths (35%) begin at wave 6 and appear often; Rift Sovereign has 15%. Physical towers and Forge are therefore the answer to Veil Wraith packs, while Hex's Mark still multiplies the whole team's damage against them.
- **Swarm waves and boss waves ask different questions.** Kaze, Ember, Hex and Storm answer density; Star, Forge, Buckshot Outlaw and Black Lotus answer large health bars. A balanced R3 defence usually has at least one of each role, plus Hex's slow/Mark as glue.
- **Healing and speed buffs are force multipliers for the enemy.** Lantern Monk (wave 8 onward) and Moon Moth (wave 14 onward) reward focused single-target fire (Star/Outlaw) and control; they are another reason not to build only low-packet damage.

---

## 12. Synergy, economy and battle plans

### 12.1 Economy in one paragraph

Starting gold is 260 on Wanderer, 220 on Vanguard and 185 on Legend; income multipliers are 1.1×, 1.0× and 0.95×. Kill bounties grow by 3% per wave, and clearing wave `w` pays `round((25 + 5 × w) × income)` (endless waves add further gold scaling). Calling a wave early adds `min(10, floor(prepTimer / 2))` gold; with short 4 s breaks, the cap falls naturally to 2. Towers are permanent and only selling recovers gold (70%, floored). There are no upkeep costs, so every gold spent on a tower is a one-time investment in future waves and every upgrade is a permanent power increase.

### 12.2 Key upgrade breakpoints

| Order | Breakpoint | Total gold | What you get |
|---|---|---:|---|
| Kaze | R2 | 135 | Two blades, 19 damage, 0.44 s, 68 px: 69.1 raw DPS on a single target. Best early spike in the game. |
| Shrine | R2 | 165 | +22% aura in 62 px. Only worth it once at least two attackers are in range. |
| Ember | R2 | 185 | Cleave 3, 50 damage, 0.86 s, first burn (8/s). Becomes a real area unit. |
| Hex | R2 | 215 | 36 damage, 20 px splash, 30% slow for 1.6 s. Cheap utility jump. |
| Outlaw | R2 | 245 | 25 × 2 every 0.46 s (108.7 DPS) at 72 px. Solid midgame. |
| Storm | R2 | 250 | Four targets, 0.75 falloff, first stun (0.18 s). Becomes worthwhile in packs. |
| Star | R2 | 270 | First Supernova finisher every 4th attack, 82 damage, 82 px. Star becomes Star here. |
| Kaze | R3 | 298 | 185.3 baseline; 238.2 Windrunner or 290.0 Five Winds. Cheapest full R3 in the game. |
| Shrine | R3 | 340 | +40% Sun Blessing in 68 px, or +30% Moon Garden in 92 px. |
| Ember | R3 | 391 | 109.3 direct plus burn; Sunwheel or Wildfire. |
| Hex | R3 (either path) | 465 | 70 damage, Mark +20% (+25% Black Lotus), 68 px. Utility completes. |
| Forge | R3 | 503 | Second charge, 20%, 8 s, 55 px/s; Rapid Assembly or Reinforced Chassis. R2 (240, 8.5 s, 2.12%/s) is still a modest step; plan to reach R3. |
| Storm | R3 | 519 | 82.1 single-target, up to 276–324 full-chain DPS; Sky Chain or Thunderclap. |
| Outlaw | R3 (either path) | 520 | 166.7 DPS plus Lasso or 300 DPS Buckshot at 78 px. |
| Star | R3 (either path) | 570 | 125/165 damage, 90 px, 2.6× finisher every 5th or 3rd attack. Late-game carry. |

A practical reading: Kaze R2 (135), Ember R2 (185), Hex R2 (215), Outlaw R2 (245) and Storm R2 (250) are the efficient midgame anchors. Star R2 (270) is the first point at which Star is worth its price. Shrine should follow attackers, not precede them. Forge is best treated as a 503-gold R3 project or a late complement rather than an early 115/240-gold investment.

### 12.3 Synergy map

- **Kaze** ← Shrine, Black Lotus Mark, slows that hold packs in range. Pairs with Ember/Forge/Star to cover armor.
- **Ember** ← slows (Still Moon, Clone Cyclone, Eclipse Domain), Black Lotus Mark, Storm stun to keep packs in the cone. Wants little from Shrine unless Sunwheel spam is the plan.
- **Hex** ← benefits from anything that adds damage while it supplies slow/Mark. Its best partners are high-DPS multi-hit towers and Forge: Kaze, Storm, Star, Buckshot Outlaw, Forge. Its biggest anti-synergy is stacking slows: multiple slows do not add.
- **Star** ← Shrine, Black Lotus Mark, slows/stuns/pulls to line up beams, and a cheap swarm-clearer. Star is the payload; everything else is setup.
- **Storm** ← density creators (Hex slow, Clone Cyclone, Eclipse Domain, chokepoint), Shrine, Black Lotus Mark. Sky Chain wants many targets; Thunderclap wants targets that must be held still.
- **Shrine** ← any cluster of Kaze, Storm, Outlaw, Star (and, partially, Ember). It has no synergy with Forge, burn, or Spirit Arts and wastes value when alone.
- **Forge** ← Black Lotus Mark, slows/stuns, and finishers (Buckshot Outlaw, Ember burn, Star beams, Nova Lance). It has anti-synergy with Shrine and with defenses that let weak enemies reach the mines first.
- **Outlaw** ← Shrine, Black Lotus Mark, slows that keep the primary in range, and a wave-clearer to stop Buckshot overkill. Lasso Rider additionally likes other towers (Ember/Star/Storm) that can punish a randomly held enemy.

### 12.4 Battle-plan archetypes

These are composition patterns, not guaranteed build orders; adapt to the map, trial and what the wave preview shows.

**A. Cheap swarm core (early/mid game, low Shrine reliance).** Kaze (R2 → Five Winds later) + Ember (R2, Wildfire or Sunwheel) + Hex R2. Kaze covers fast single targets and spread; Ember cuts packs and burns armor; Hex slows the pack and splashes. Add Storm R2 when waves become dense. Cost: 135 + 185 + 215 = 535 for the core; add 250 for Storm R2. It struggles against heavy spirit-resistant Veil Wraith packs only if Kaze/Ember have no support, which they do not.

**B. Black Lotus kill box (mid/late game).** Hex **Black Lotus** + Storm (Sky Chain for dense, Thunderclap for control) + Kaze **Five Winds** or Outlaw **Buckshot** + **Sun Blessing** Shrine. Hex slows and Marks everything; Storm chains through the Marked pack; Kaze/Buckshot apply boosted damage; Sun Blessing multiplies all of it. A full R3 version costs 465 + 519 + 298 (or 520) + 340 = 1,622–1,844 gold, so it is a late-game plan; build it incrementally and keep a cheap Kaze/Ember core alive first. On boss waves, the Black Lotus Mark is also multiplying Forge mines and Spirit Arts if you add them.

**C. Boss deletion (late game / endless).** Hex **Black Lotus** + Forge (**Rapid Assembly**, or Reinforced Chassis if adds are dense) + Star **Meteor** + Outlaw **Buckshot** + Shrine **Sun Blessing**. Hex Mark is the common multiplier: Forge takes 6.25% current HP per boss mine hit, Meteor beams hit for `165 × 1.4 × 1.25 × 2.6 = 750.75` raw before the Sovereign's 15% spirit resistance, and Buckshot fires six boosted pellets. Cost: 465 + 503 + 570 + 520 + 340 = 2,398 gold at full R3; this is an endless/late-campaign target, not an opening. Support it with a cheap Kaze/Ember/Storm clear for swarm waves.

**D. Control web.** Hex **Still Moon** + Storm **Thunderclap** + Outlaw **Lasso Rider** + Ember **Sunwheel** + Star **Meteor** (or Pulsar). Still Moon and Thunderclap slow/stun the pack; Lasso Rider repeatedly stuns a random non-boss; Sunwheel spins through the held cluster; Star executes the biggest target. This build has less raw boss damage than the boss-deletion plan, because Lasso does not affect bosses and Still Moon's slow is halved; it is strongest against fast, dangerous non-boss waves (Foxes, Kappa, Slime splits).

**E. No-Shrine / percentage core.** Kaze or Storm + Ember + Hex Black Lotus + Forge + Star. If you skip Shrine entirely, lean on Black Lotus's +25% Mark and Forge's percentage-health true damage as the "multipliers". This is especially reasonable when Veil Wraiths or Rift Sovereign make spirit damage less efficient, because Ember burn and Forge bypass resistances entirely.

### 12.5 Spirit Arts and how they support orders

Spirit starts at 30/100, regenerates 0.55/s, gains +1.8 per kill (0.6 for Ash Mites), and refills completely when a boss dies. All Arts deal true damage, scale with the current wave number (`w = max(1, wave)`), ignore armor/resist, and are **not** boosted by Shrine.

| Art | Key / cost | Effect (radius in px) | Best used with |
|---|---|---|---|
| **Clone Cyclone** | `Q` / 35 Spirit | Radius 42, 4 s vortex: `8 + 2.2w` true damage every 0.35 s and a 45% slow refreshed on each tick. | Ember (holds packs in cone), Storm (keeps chains connected), Kaze, Forge (more collision time), any short-range kill box. |
| **Rising Sun** | `W` / 40 Spirit | Radius 40: `75 + 18w` true burst, burn `15 + 4.5w`/s for 4 s to survivors, plus a scorch pool (radius 32) for 3.5 s dealing `5 + 1.4w` every 0.5 s. | Clumped waves before an Ember/Forge/Outlaw finisher; the burn gives armor-independent damage and can overwrite Ember's burn when stronger. |
| **Eclipse Domain** | `E` / 45 Spirit | Radius 48: `30 + 8w` true burst and a 1.3 s stun, then 5 s of `8 + 2.2w` true damage every 0.5 s with a 55% slow. | Storm (clumps and holds for full chains), Star (lines up Supernova beams), Ember, Forge, or as an emergency stop when something is about to leak. Its slow does not stack with Hex's; use it for the stun/damage if Still Moon already covers the area. |
| **Nova Lance** | `R` / 55 Spirit | Radius 42: `180 + 46w` true damage and a 1.8 s stun (0.72 s on bosses). | Boss burst and dense-pack emergency. Best cast after Black Lotus Mark is applied and while targets are held in a kill zone; independent of Shrine. |

---

## 13. Battlefield notes

| Battlefield | Path length | Readout / feel | Order notes |
|---|---:|---|---|
| **Hoshimura** | 1065 px (71 tiles) | The original village road: a long sequence of S-bends through the west, centre and east, with the pond in the south-centre. Balanced, with several double-backs. | Kaze and Ember thrive on the west and central bends. Hex and Storm want the middle where two legs of the road run near each other. Star can sit centrally and cover several turns. Forge mine lifetime at R1/R2/R3 is about 21.2 / 20.4 / 19.3 s (same 17.4–22.4 s range across maps). |
| **Maple Pass** | 1080 px (72 tiles) | Autumn switchbacks around a central pond; the hint is "Cover both sides of the long bend." Long looping legs create repeat visits to the same circle. | The hairpin near the pond is a natural Ember/Hex/Storm kill box; Sunwheel Ember and Still Moon Hex are especially comfortable here. Shrine can often cover towers on both sides of a bend. Star's 90 px range covers large sections of the loops. Forge is placement-independent as always. |
| **Frost Ridge** | 960 px (64 tiles) | The shortest road; the hint is "The shortest road rewards early damage." Enemies reach the exit sooner, so early R1/R2 tempo and forward coverage matter more than late-game luxury. | Kaze R2 (135) and Ember R2 (185) are strong early purchases. Storm/Hex still work at the central bends but there is less time to set up. Star's range is valuable because it can cover the shorter route from the middle. Forge mines have the shortest lifetimes (19.1 / 18.4 / 17.4 s), but enemies also reach the exit sooner, so its effective 5% boss chunks remain attractive. |
| **Tide Shrine** | 1125 px (75 tiles) | The longest road, crossing several bridges and winding around water; the hint is "Guard the bridge exits and inner turns." More total time on the road rewards slows, Star coverage, and persistent effects. | Still Moon Hex, Storm and Clone Cyclone/Eclipse Domain are strongest here because enemies spend longer in kill zones. Forge mines have the longest lifetimes (22.4 / 21.6 / 20.4 s). Star and Buckshot Outlaw can cover bridge exits and turning points from central islands. Ember needs the bridge exits or inner bends where the route folds back, not long bridge straights. |

General map rules that apply to every order:

- Buildable cells exclude the road and fixed terrain (trees, water, dojo, shrine, rocks, etc.), and each open cell holds one tower. Placement cannot block the path; enemies always follow the fixed route from left to right.
- `COVERS` counts *road tiles* in the circle, not enemies or value. It is a useful placement aid for attackers, but Shrine and Forge do not care about it.
- Wave HP scales with `SV.hpWaveMult(wave)` and trial HP, and enemy speed scales with `SV.speedWaveMult(wave)` and trial speed. Order stats do not change per map or trial, so the relative comparisons in this document hold everywhere; only enemy effective HP, speed, gold income and available build space differ.
- Bosses arrive on waves 10, 20 and 30; wave 30 is the Rift Sovereign. Victory unlocks Endless Rift, where waves are composite groups with increasing count, HP and gold multipliers; percentage-health Forge and multiplicative Shrine/Black Lotus scaling become increasingly valuable there.

---

## 14. Implementation quirks and wording notes

These are places where the live code is more specific than the manual, README or UI text — useful for balancing, tooltips, or anyone doing further analysis.

1. **Burn's tick phase is preserved when a burn is refreshed.** `applyBurn` resets `burnTick` only when starting a fresh burn on an enemy that was not already burning; refreshing an equal-or-stronger burn keeps elapsed progress, and the weaker-burn branch leaves it untouched. Burn ticks every 0.25 s, and towers update before enemies each step; with the phase carried across refreshes, a continuously attacking, unslowed Ember lands ticks on their natural schedule. Continuous-fire long-run burn rates are R2 ≈ **8.0 DPS**, R3/Sunwheel ≈ **20.0 DPS** (18 nominal; each 0.25 s tick is 4.5, which `damageEnemy` rounds up to 5), and Wildfire **32.0 DPS**. Once Ember stops hitting that target, or the target leaves range, the remaining burn runs out on the same schedule. Nominal burn rates are 8/18/32; Section 4's ceilings use nominal burn unless marked realized. A stronger Rising Sun burn replaces Ember's burn and becomes an Art-owned burn (its ticks no longer credit Ember's tower damage/kill stats).
2. **Kaze's "single-target DPS" uses the whole fan.** Missing wing blades are aimed back at the primary target at `extraMult`, so a lone enemy takes 12 (R1), 19 + 11.4 (R2), and 29 + 2 × 18.85 (R3). The fan multiplier is 0.60 at R2 and 0.65 at R3; both paths keep 0.65. The UI's `FAN ×3` means total blades, not "primary plus three extras" — Five Winds is five blades total (primary + four extras).
3. **Shrine's `BOOSTING` count excludes towers that receive no aura bonus.** `auraBoost` returns zero for Shrine and Forge, and `auraBoostedCount` counts only towers in radius whose aura boost is greater than zero. Forge is therefore not counted, so the panel's `BOOSTING` number matches the towers actually receiving a damage bonus; `COVERS` remains a separate road-tile count for reference only.
4. **Burn, Spirit Arts and Mark wording.** Burn and Spirit Arts ignore armor/resist. Mark does not deal damage and does not bypass defenses; it multiplies the incoming amount by `1 + markPct` **before** armor is subtracted or spirit resistance is applied. A Marked physical hit is still reduced by armor, and a Marked spirit hit is still reduced by spirit resistance. Its final effect is usually close to +20/+25%, and can be slightly higher against flat-armored targets because armor is subtracted after the Mark multiplier. The manual, README and status reference now state this distinction.
5. **Lasso Rider triggers on every sixth attack, not every sixth bullet, and excludes the primary target and all bosses.** Normal Outlaw attacks are two-bullet volleys; `attackCount` increments once per volley. On attacks 6, 12, 18… it picks a **random non-boss enemy in range other than the current primary target** and stuns it for 1.6 s. If no such enemy exists, nothing happens. It cannot hold the target Outlaw is actually shooting, and it does nothing at all if only a boss or a single enemy is present. The manual, README and path picker now state these constraints.
6. **Forge's 60 px `range` is unused.** Forge has no targeting, no range checks, no `COVERS`, and its placement tile does not change where mines spawn or how fast they travel. The mine spawns at the road exit and rolls to the entrance on every map. Bosses are capped at 5% current HP per mine hit at every rank and on both paths; R3's 20% only applies to non-bosses.
7. **Star's Supernova cadence.** Rank 1 has **no** Supernova at all; R2 fires one every 4th attack, R3 baseline and Meteor every 5th, and Pulsar every 3rd. The manual and README now state this. The beam is aimed with a slight upward bias relative to the target's centre (roughly 6 px high at the target's x-coordinate), though its width and the target-radius grace normally still cover the intended primary target. The beam is instant and does not retarget or miss like a projectile.
8. **"Every 3rd" and "every 5th" spin/shot counters advance only on attacks that actually fire.** A tower with no target does not attack, so it does not advance `attackCount`; it also does not "store" extra spins/novas beyond the normal cadence when it finds a target again. The first eligible attack after a gap may be a spin/finisher if the counter says so, because the counter is per attack, not per second.
9. **Cleave and chain are capped, but Hex's splash and Ember's spin are not.** Hex's explosion hits every enemy in its radius; Ember's spin hits every enemy in range, with no five-target cap. Storm is capped by its chain count, Kaze by its blade count, and Star's beam is uncapped along its line.
10. **Auras and Marks do not stack additively from multiple copies.** Use the strongest Shrine aura and the strongest Mark on each target. Multiple Slows likewise use only the strongest effective slow. Multiple Hexes/Shrines can still be useful for coverage, damage instances, splash, or Mark refresh, but not for summing percentages.
11. **Tower damage/kill attribution follows the tower, even after selling.** End-of-run results count damage actually dealt (overkill excluded), including damage/kill credit from towers that have since been sold. Shrine's own panel always shows 0 kills and 0 damage because it never attacks. Burn from an Art has no tower owner and is not credited to an Ember tower even if the target was previously burning from Ember.
12. **First targeting's HP tiebreak is clamped.** `findTarget` scores First targets as `e.dist * 10000 + Math.min(e.hp, 9999)`, so raw current HP can never outweigh a 1-px path lead even when an enemy's HP exceeds 10,000 (the wave-30 Rift Sovereign, or late Endless waves). First stays a pure "furthest along" sort at every HP value, with ties broken by higher HP; Star's default Strong mode does not use this score.

---

## 15. Quick reference and sources

### 15.1 Path and spend cheat sheet

| Order | Take Path 1 when… | Take Path 2 when… | Typical first big breakpoint |
|---|---|---|---:|
| **Kaze** | You want the faster cadence, lower per-volley overkill and quicker retarget at the cost of raw DPS — **Windrunner**. | You want maximum raw swarm damage, five targets and the best Shrine scaling — **Five Winds**. | R2 at 135 |
| **Ember** | Enemies come in dense, sustained packs through a bend — **Sunwheel**. | Bosses, armored targets or single targets matter more; the bigger burn is worth fewer spins — **Wildfire**. | R2 at 185 |
| **Hex** | You need stronger slow and boss control more than team damage — **Still Moon**. | You want the general-purpose team amplifier and bigger splash — **Black Lotus**. | R2 at 215 |
| **Star** | One big target is the problem — **Meteor**. | Enemies line up and you want beams far more often — **Pulsar**. | R2 at 270 |
| **Storm** | Packs reliably have five-plus enemies near each other — **Sky Chain**. | You need longer stuns or boss-ability delay — **Thunderclap**. | R2 at 250 |
| **Shrine** | Your damage core fits inside 68 px — **Sun Blessing**. | Your towers are spread out or you need to bridge clusters — **Moon Garden**. | R2 at 165, after attackers |
| **Forge** | Bosses/single high-HP targets are the bottleneck — **Rapid Assembly**. | Dense waves let every mine spend all its charges — **Reinforced Chassis**. | R3 at 503 |
| **Outlaw** | You want control and don't want to give up base R3 DPS — **Lasso Rider**. | You want maximum single-target/boss burst and have swarm clear elsewhere — **Buckshot**. | R2 at 245 |

### 15.2 Order strengths at a glance

| Order | Strongest at | Weakest at | Signature interaction |
|---|---|---|---|
| Kaze | Cheap early tempo; low-armor swarms; single-target fan damage; Shrine scaling. | High armor; utility; very fast leaks outside its range. | Missing fan blades refocus on the primary target. |
| Ember | Dense bends, cleave, full-circle spins, armor-independent burn. | Long straight lanes, spread enemies, and the modest R1 before burn unlocks. | Spin every 5th/3rd attack hits all in range; burn ignores armor and keeps its tick phase when refreshed. |
| Hex | Slow, splash, Mark, team amplification, boss support. | Being the sole damage dealer; spirit-resistant Veil Wraiths; bosses that shrug off slow. | Black Lotus Mark amplifies every damage source by 25%; Still Moon gives the strongest slow. |
| Star | Long range, armored/high-HP single targets, line piercing with Meteor/Pulsar. | Cheap early defence; spread fast swarms; Veil Wraith/Rift Sovereign spirit resistance. | Supernova beam replaces every Nth shot and pierces every enemy on the line. |
| Storm | Clustered waves, multi-target stun, Shrine/Mark scaling. | Lone targets, spread packs, spirit-resistant targets. | Jumps to the nearest unhit enemy near the previous target; falloff and stun. |
| Shrine | Multiplying a cluster of high-DPS attackers. | Alone, with Forge/burn-heavy/Art-heavy plans, spread layouts. | Strongest aura only; never boosts burn, mines or Spirit Arts. |
| Forge | Bosses, armored/high-HP targets, placement-independent percentage damage. | Swarm fodder eating one-charge mines; Shrine synergy; early-game tempo. | 5% boss cap (6.25% under Black Lotus); one hit per enemy per mine. |
| Outlaw | Single-target physical DPS, boss burst (Buckshot), non-boss lockdown (Lasso Rider). | Swarms, high armor per bullet, and lasso against bosses/single targets. | Six 60%-damage pellets (Buckshot) or every-6th-attack non-boss lasso (Lasso Rider). |

### 15.3 Sources checked

- `js/data.js` — `SV.TOWERS`, `SV.paths`, `SV.ARTS`, `SV.ENEMIES`, `SV.WAVES`, map routes and wave-scaling helpers.
- `js/game.js` — placement, upgrade/path selection, selling, targeting (`findTarget`), Shrine aura (`auraBoost`, `auraBoostedCount`), all order attacks (`towerAttack`, `fireOutlawShot`), Forge mines (`spawnRobot`, `updateRobots`), projectiles and Hex explosions (`updateProjectiles`, `explodeHex`), zones, Spirit Arts (`castArt`), status effects, damage and death handling, and economy/wave flow.
- `js/ui.js` — roster/dock text, path picker, next-rank preview and selected-tower panel calculations (`nextRankBits`, `renderSelPanel`), bestiary descriptions, hotkeys and the update loop.
- `README.md`, `index.html` — published descriptions, manual text and controls. The older six-order material under `Game Design Library/Spirit Vanguard/` was deliberately excluded.

Numbers in this document were cross-checked by evaluating the live data tables in Node and by tracing the combat functions above. No game balance files were modified to produce this analysis. The Tier 0 fixes (burn tick phase, First-target HP clamp, Shrine `BOOSTING` count) and Tier 3 wording updates from `BALANCE_RECOMMENDATIONS.md` have since been applied, and the affected sections above reflect the post-fix code.

