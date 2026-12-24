# Spirit Vanguard — Balance Recommendations

> **Source and revision.** Derived from `EIGHT_ORDERS_ANALYSIS.md`, then re-verified directly against the live code (`js/data.js`, `js/game.js`, `js/ui.js`, `index.html`). This revision replaces the earlier draft: the DPS-per-gold table, the marginal-return comparison and the Outlaw/Forge arithmetic have been re-derived, and every recommendation has been re-scoped to match the corrected numbers.
>
> **How to read this.** Items are grouped by confidence and urgency, not by order. **Tier 0** are things I believe are bugs — places where the code's actual behavior fights the order's own stated design intent. **Tier 1** are balance judgment calls, with the corrected numbers attached. **Tier 2** are systemic/cross-cutting questions about rules that touch every order. **Tier 3** is polish and UI accuracy. A final section lists what I would *not* touch, and an appendix holds the reference figures every calculation in this document uses.
>
> **Implementation status.** Tier 0 items 0.1–0.3, the Tier 3 wording/documentation updates and the Forge R2 decision (1.4) have been applied to the live game (`js/game.js`, `js/data.js`, `js/ui.js`, `index.html`, `README.md`), and `EIGHT_ORDERS_ANALYSIS.md` has been updated to the post-fix figures. **Forge R2 uses Option B with an 8.5 s spawn interval:** R2 becomes 18% / 8.5 s = 2.12%/s single-target (7.1 mines/min), while charges stay 1 / 1 / 2 and Rapid Assembly and Reinforced Chassis are untouched. Remaining Tier 1 items were intentionally left unchanged pending playtesting: Star R1 (1.3), Outlaw R2 (1.2) and Kaze Five Winds (1.5).

## Summary of recommendations

| Item | Verdict | Action |
|---|---|---|
| 0.1 Burn tick timer resets on refresh | **Bug — fix** | Preserve tick phase when refreshing an active burn |
| 0.2 First targeting can be swayed by HP > 10,000 | **Bug — fix** | Clamp the HP term in `findTarget` |
| 0.3 Shrine `BOOSTING` counts Forge | **Bug — fix** | Exclude towers that receive no aura bonus |
| 1.1 Efficiency picture (corrected tables) | Reference | Use these corrected figures |
| 1.2 Outlaw: R1 strong, R2 "trap" | **Premise does not hold** | No change on current evidence; 25→27 is a benign optional buff, not a fix |
| 1.3 Star: R1 is a weak investment | **Soft — optional** | 50→58 damage; small, safe, low priority |
| 1.4 Forge: R2 needs a real payoff | **Resolved — Option B** | Applied: R2 interval 9 → 8.5 s; charges and both paths untouched |
| 1.5 Kaze: Five Winds efficiency | **Low confidence** | Leave alone unless playtesting shows dominance; if trimmed, 0.65→0.60 via a Five Winds path override |
| 1.6 Hex: orb responsiveness, path pick | **Drop** | Orb speed change is imperceptible; watch Still Moon vs Black Lotus pick rate |
| 1.7 Storm R1 | Keep | No change |
| 1.8 Ember after the 0.1 fix | Watch item | Re-derive efficiency after fixing burn before touching Ember |
| 2.1 Shrine's excluded sources | Design decision | Confirm intentional and document it; optional Forge rider only if playtesting demands it |
| 2.2 Strongest-only auras/marks | Keep | No change |
| 2.3 Armor model | Keep | No change |
| 3.x Manual / tooltip wording | Polish | Fix both duplicated manual passages and the listed tooltips |

---

## Tier 0 — Likely bugs (fix regardless of balance philosophy)

### 0.1 Ember's burn tick-reset undercuts Ember's own stated identity

**What happens:** `applyBurn` sets `burnTick = 0` whenever an equal-or-stronger burn is (re)applied. Burn ticks every 0.25 s, while Ember attacks every 0.75–0.95 s — that is 3–4 tick periods per attack, not a shorter interval — and because towers update before enemies each step, the tick that falls on the attack frame is discarded. Realized burn while Ember continuously attacks one target:

| Source | Attack interval | Ticks realized | Damage per tick | Realized DPS | Card value |
|---|---:|---:|---:|---:|---:|
| R2 Flame Bloom | 0.86 s | 3 (0.25, 0.50, 0.75 s) | 2 | **≈ 7.0** | 8 |
| R3 Dawn Reaper / Sunwheel | 0.75 s | 2 (0.25, 0.50 s; 0.75 s tick lost) | 5 (4.5 rounds up) | **≈ 13.3** | 18 |
| Wildfire | 0.75 s | 2 | 8 | **≈ 21.3** | 32 |

The full tick rate only runs when Ember stops hitting the target or the target leaves its 50 px reach — the opposite of the intended use case.

**Why it's a bug and not a balance nuance:** the entire pitch of burn is "ignores armor, so Ember can hurt armored/boss targets its slash can't." But the tick-reset penalty is *worst* exactly when Ember is doing what it is supposed to do (sustained fire on one tough target).

**Fix (pick one):**
- **A — preserve elapsed progress on refresh (recommended).** In the equal-or-stronger branch of `applyBurn`, only reset the accumulator when the previous burn was not active:

  ```js
  const wasBurning = e.burnUntil > this.time && e.burnDps > 0;
  if (dps >= e.burnDps || !wasBurning) {
    e.burnDps = Math.max(dps, wasBurning ? e.burnDps : 0);
    e.burnUntil = this.time + dur;
    if (!wasBurning) e.burnTick = 0; // fresh burn only; keep phase on refresh
    e.burnTower = tower;
  }
  else e.burnUntil = Math.max(e.burnUntil, this.time + dur * 0.5);
  ```

  The weaker-burn branch already leaves `burnTick` untouched, so this makes both branches consistent. Carrying the phase keeps ticks on their natural 0.25 s schedule regardless of how often the burn is refreshed.
- **B — separate phase timer from duration.** Give burn an independent tick accumulator that starts once per application and only extends expiry. Same observable result as A; cleaner if the codebase grows more damage-over-time effects.

**Validate after fixing:**
- Continuous-fire long-run rates become R2 ≈ 8.0, Sunwheel/R3 ≈ 20.0, Wildfire 32.0 DPS. R3 lands slightly *above* the card's 18 because `damageEnemy` rounds each 4.5-damage tick up to 5; that per-tick rounding is a separate minor display gap, not a reason to avoid the fix.
- Update `EIGHT_ORDERS_ANALYSIS.md` §2.5, §4, §2.6, §14 item 1 and §15.2 to the post-fix numbers.
- Re-check Ember's efficiency against the other orders afterwards (see 1.8).

### 0.2 First-targeting's HP term can override path-progress at extreme HP

**What happens:** `findTarget`'s First-mode score is `dist × 10000 + hp`. Once current HP exceeds ~10,000 (wave-30 Rift Sovereign, deep Endless waves), the `+ hp` term can outweigh a 1–2 px path-progress lead, so First stops being a pure "furthest along" sort exactly during the fight where leak prevention matters most.

**Fix:** clamp the HP component so it can never outweigh a full path-progress tier:

```js
if (t.targetMode === 'first') val = e.dist * 10000 + Math.min(e.hp, 9999);
```

(Or multiply `dist` by a larger constant; the clamp is the smaller diff.) This restores "furthest along wins, ties broken by HP" at every HP value.

**Priority:** low-to-medium. It is a single-boss edge case in the 30-wave campaign, but it will matter continuously in Endless once enemy HP routinely exceeds five digits.

**Related note (optional):** Strong's score, `maxHp × 10000 + (1 − hp/maxHp) × 1000 + dist × 0.01`, means a 0.1 max-HP difference equals the entire wounded-fraction tie-break range. That reads as an intentional "wounded tiebreak among near-equal-HP targets," but if you want Strong to be strictly "highest max HP first," widen the top term too.

### 0.3 Shrine's `BOOSTING` count includes Forge, which it never actually boosts

**What happens:** `auraBoostedCount` counts every non-Shrine tower in radius, Forge included, even though Forge's `auraBoost` is hard-coded to zero. A player can read the Shrine panel, see `BOOSTING 4`, and believe their Forge is getting +40% mine damage when it is getting nothing.

**Fix:** exclude towers whose aura boost resolves to zero from the counted set (equivalently: `t.order === 'shrine' || t.order === 'mechanic'`). If you want raw occupancy visible, add a separate `IN RANGE` count instead.

**Priority:** low; pure UI accuracy, zero gameplay impact.

---

## Tier 1 — Balance, order by order

### 1.1 The efficiency picture (corrected)

All figures are **single-target, raw, no aura/mark/resistance**, using the standard costs. Shrine has no DPS of its own; Forge is rated on percentage-health throughput in 1.4 and is not comparable on a DPS-per-gold axis. **Bold** marks the best path for that order.

| Order | R1 | R2 | R3 (best path) | R3 other path |
|---|---:|---:|---:|---:|
| Kaze | 0.385 | 0.512 | **0.973** Five Winds | 0.799 Windrunner |
| Ember | 0.351 | 0.314 direct / 0.358 with burn (0.352 pre-fix) | **0.362** Wildfire | 0.326 Sunwheel |
| Hex | 0.178 | 0.140 | 0.172 self-marked | 0.179 Black Lotus |
| Star | 0.269 | 0.270 | **0.332** Meteor | 0.292 Pulsar |
| Storm | 0.222 single / 0.497 full-chain | 0.185 single / 0.506 full-chain | **0.625** Sky Chain full-chain | 0.532 Thunderclap full-chain |
| Outlaw | **0.591** | 0.444 | 0.577 Buckshot | 0.321 Lasso Rider |

Notes on the table:
- **Ember's burn depends on the 0.1 fix.** R3/Sunwheel burn is 18 nominal (≈ 20 with per-tick rounding); Wildfire is 32. The 0.326 Sunwheel figure is nominal; with rounding it is ≈ 0.331.
- **Storm is the only multi-target number here.** Single-target rankings for Storm are 0.222 / 0.185 / 0.158; the full-chain figures only apply when 3–7 enemies stay packed within jump range. Do not compare Sky Chain's 0.625 with single-target figures without saying so.
- **Hex's low figure is not a balance failure.** It is the price of slow, splash and Mark; its value is not capturable on this axis.

**Marginal R1 → R2 return** (the number the earlier draft needed):

| Order | +DPS | +Gold | Marginal DPS/gold |
|---|---:|---:|---:|
| Kaze | +46.0 | 75 | 0.614 |
| Ember | +26.6 direct / +34.6 with nominal burn | 95 | 0.280 / 0.364 (0.353 pre-fix realized) |
| Hex | +13.1 | 120 | **0.109** |
| Star | +40.6 | 150 | 0.271 |
| Storm | +19.6 single / +66.9 full-chain | 130 | 0.151 / 0.515 |
| Outlaw | +40.7 | 130 | **0.313** |

**Reading the two tables:**
- Every order's R1 is its cheapest gold-per-DPS step; R2 is normally the least efficient step in raw-DPS terms. That is a natural cost-curve shape (later ranks buy multi-target, cadence and utility as well as raw DPS), not by itself a fault.
- **Outlaw R1 (0.591)** is the best R1 figure, but it is not "the best at any rank": Kaze Five Winds (0.973) and Windrunner (0.799) are both higher, and it is 1.54× Kaze R1, not "almost double."
- **Kaze R2 (0.512)** is the most efficient R2 total in the game; **Outlaw R2 (0.444)** is second. **Hex R2** is the lowest marginal step, and that is fine because it buys slow and splash.
- The real R3 efficiency outliers are **Kaze Five Winds (0.973 single-target)** and **Storm Sky Chain (0.625 full-chain, density-gated)** — plus Ember's multi-target direct damage, which is not on this table.

### 1.2 Outlaw: the "R2 trap" premise does not hold

**What the earlier draft claimed:** Outlaw R1 is the best buy in the game, R2 is a trap, and R2 should be buffed from 25 → 27 damage per bullet.

**What the corrected numbers show:**
- Outlaw R1 at 68 DPS / 115 gold = 0.591 is the best **R1** efficiency, but it is 1.54× Kaze R1, not almost double, and 115 gold is **more** than Hex (95), Ember (90), Shrine (85) and Kaze (60); Forge is also 115, and only Star and Storm (120) cost more.
- Outlaw R2 at 108.7 DPS / 245 gold = **0.444** total efficiency is the second-best R2 total after Kaze R2 (0.512), and it has the highest single-target DPS of any R2 tower. It is not "the most inefficient mid-investment tower."
- Its R1 → R2 marginal return (0.313 DPS/gold) is **above** Hex R2 (0.109), Storm R2's single-target (0.151) and Star R2 (0.271); it sits below Kaze (0.614) and Storm R2 full-chain (0.515), which is expected for an R2 layered on the game's strongest R1.
- Raising R2 damage 25 → 27 gives 27 × 2 / 0.46 = **117.4 DPS**, total efficiency **0.479**, marginal **0.380** — not "roughly 0.68." Reaching 0.68 marginal would require 68 + 0.68 × 130 = 156.4 DPS, i.e. **~36 damage per bullet** (total efficiency 0.639) — a very large buff.

**Recommendation:** **no change on current evidence.** If playtesting still finds Outlaw R2 unrewarding to build, the benign option is 25 → 27 (same bullet identity, +8.7% R2 DPS, +0.035 total efficiency); do not use the 0.68 figure, and do not raise R1's cost. There is no basis here for a 36-damage R2.

### 1.3 Star: R1 is a weak investment — optional small buff

**Corrected comparison:** Star R1 is 32.3 DPS for 120 gold (0.269 DPS/gold). It is not "worse than Storm's R1": Storm R1 is 26.7 DPS for the same 120 gold (0.222). Star R1 is actually the **second-highest single-target R1 DPS** in the game (Outlaw 68.0; Star 32.3; Ember 31.6; Storm 26.7; Kaze 23.1; Hex 16.9). Its real problem is efficiency relative to the cheaper openers: Outlaw 0.591, Kaze 0.385, Ember 0.351, then Star 0.269, Storm 0.222, Hex 0.178. Star also has the longest base range (78 px) and zero utility until R2.

**Recommendation (soft):** 50 → 58 damage. That is 37.4 DPS, R1 efficiency **0.312** — still below Kaze, Ember and Outlaw R1, so it does not disturb the opening hierarchy. Knock-on effects to accept: the R1 → R2 damage jump shrinks from 32 to 24, and the R1 → R2 marginal falls from 0.271 to **0.236**. Do not add an early Supernova proxy; keeping "Supernova starts at R2" clean is worth more than fixing R1 with a new rule. Low priority.

### 1.4 Forge: R2 needs a real payoff — but the charge reshuffle is incomplete as specified

> **Applied:** Option B was chosen, using the 8.5 s R2 interval (not 8.0 s). R2 is now 18% / 8.5 s = 2.12%/s single-target (+5.9% over the old 9.0 s, +32% over R1) with 7.1 mines/min; R3's +18% single-target step, second charge and both path specs are preserved. The analysis below is the original decision record.

**Observation (still valid):** R1 → R2 costs 125 gold for +2 percentage points (16 → 18%), −1 s interval (10 → 9 s) and +2 px/s mine speed. Throughput per second against a single target rises from 1.6%/s to 2.0%/s (+25%), for more than doubling the total investment (115 → 240). No other order's R2 adds so little structure. That part of the earlier draft stands.

**Problem with the original proposal (R1 = 1, R2 = 2, R3 = 3 charges):**

| Rank / path | Current charges | Proposed charges | Current charge-hits/min | Proposed charge-hits/min | Single-target hits/min (unchanged) |
|---|---:|---:|---:|---:|---:|
| R1 | 1 | 1 | 6.0 | 6.0 | 6.0 |
| R2 | 1 | 2 | 6.7 | **13.3** | 6.7 |
| R3 baseline | 2 | 3 | 15.0 | **22.5** | 7.5 |
| Rapid Assembly | 2 | 3 (inherits R3; 2 only if pinned) | 21.4 | **32.1** (21.4 only if pinned at 2) | 10.7 |
| Reinforced Chassis | 4 | **?** (override) | 30.0 | 30.0 if 4 / 37.5 if 5 / **45.0 if 6** | 7.5 |

- `Reinforced Chassis` is a flat `charges: 4` override. With R3 at 3 charges it becomes a 4/3 bump, not a doubling, and its tooltip ("Double a mine's charges") becomes false. You must decide between **4** (30 hits/min — now *below* Rapid Assembly's inherited 32.1 — and rewrite the tooltip to "adds one charge"), **5** (37.5, "adds two charges"), and **6** (45.0, keeps "double," now 1.40× Rapid Assembly's 32.1; re-check whether that is overtuned).
- `Rapid Assembly` only overrides `interval`, so under the reshuffle it inherits R3's third charge: 10.7 mines/min × 3 = **32.1 charge-hits/min** (up from 21.4). Either accept that or add `charges: 2` to its path override to hold it at 21.4.
- **Extra charges do nothing to a lone boss**: a mine can hit each enemy only once, so single-target hits/min stays 6.0 / 6.7 / 7.5 / 10.7. The reshuffle buffs crowd capacity at R2 and R3, not the boss case where Forge feels weakest early.
- R2 at 240 gold with two charges doubles its crowd-hit capacity (6.7 → 13.3 charge-hits/min). That is a large midgame buff; test it.

**Option A (original idea, fully specified):** R1 = 1, R2 = 2, R3 = 3; raise `Reinforced Chassis` to **6** charges to preserve "double," and re-derive its 45 charge-hits/min against Rapid Assembly's inherited 32.1 (or 21.4 if Rapid is pinned at 2). If 45 is too strong, use 5 charges (37.5, "adds two charges") or consider pinning Rapid Assembly at 2 charges so Reinforced at 4–5 still leads it.

**Option B (simpler, helps bosses too):** leave charges at 1 / 1 / 2 and move R2's interval toward R3's. For example, R2 interval 9 → 8.5 s gives 18% / 8.5 s = 2.12%/s (+5.9% over current R2, +32% over R1) while R3 stays at 20% / 8 s / 2 charges. If you use 8.0 s, R2 becomes 2.25%/s (+41% over R1) but R3's single-target gain shrinks to +11% plus one charge. Either way, `Reinforced Chassis` and Rapid Assembly specs are untouched.

**Do not touch the 5% boss cap.** It is doing real anti-snowball work and none of these options change it.

**Recommendation:** pick Option A or Option B and re-derive before implementing; do not ship the half-specified charge reshuffle.

### 1.5 Kaze: Five Winds' efficiency is an outlier — soft, leave unless playtesting confirms

Five Winds is 290 DPS / 298 gold = **0.973 DPS/gold**, a **69% lead** over Buckshot's 0.577 — not "within 10%." Windrunner is 0.799. After armor, Five Winds' per-gold lead persists, although Buckshot's larger 21-damage pellets suffer less from flat armor and can edge it in raw DPS at low armor; most of the efficiency gap comes from cost (298 vs 520 gold):

| Target armor | Five Winds DPS | Five Winds DPS/gold | Buckshot DPS | Buckshot DPS/gold |
|---|---:|---:|---:|---:|
| 4 (Iron Oni) | 234.4 | 0.787 | 242.9 | 0.467 |
| 6 (Oni Lord) | 206.7 | 0.694 | 214.3 | 0.412 |
| 7 (Jade Kappa) | 192.8 | 0.647 | 200.0 | 0.385 |
| 9 (Storm Serpent) | 165.0 | 0.554 | 171.4 | 0.330 |
| 12 (Rift Sovereign) | 123.3 | 0.414 | 128.6 | 0.247 |

(At armor 4, 6, 7, 9 and 12: Five Winds primary + 4 wings, and six Buckshot pellets.)

**Why I would still leave it alone:** Kaze pays for its efficiency with zero utility, short range (74 px), tiny packets and total reliance on partners for armor and spirit-resistant targets; and the game has other high-efficiency multi-target options (**Ember Sunwheel** deals 546.7 direct DPS across five targets for 391 gold if enemies stay in the cone; Storm Sky Chain reaches 0.625 full-chain per gold). Single-target DPS/gold is one axis, not the balance score.

**If you do trim it:** reduce the Five Winds wing multiplier from 0.65 → 0.60. That gives 29 + 4 × 17.4 = 98.6 per volley, **273.9 DPS**, **0.919 DPS/gold** — still the highest single-target efficiency in the game, just by a smaller margin. Implementation details:
- The 0.65 wing multiplier is a **level** stat, not a path stat; you need to add `extraMult: 0.60` to the Five Winds override in `SV.paths.kaze` (the generic path merge applies it). 0.60 matches R2's wing multiplier, not the R3 baseline (which is 0.65).
- After the trim, Windrunner (0.799) becomes the next-highest single-target efficiency. Decide whether that is acceptable rather than trimming again.
- Test in isolation; Kaze's R1/R2 are well tuned.

### 1.6 Hex: no numeric changes; the orb-speed idea is dropped

Hex's low raw DPS is correctly priced for slow, splash and Mark. The orb-speed suggestion (128 → 145 px/s) does not achieve the stated "more responsive" goal: at the actual ranges the saving is 58 px: 0.453 → 0.400 s; 62 px: 0.484 → 0.428 s; 68 px: 0.531 → 0.469 s — **0.05–0.06 s**, about 5–6% of the 1.05 s attack cycle. The speed is also hard-coded in the orb spawn, not a per-rank stat, so "R1/R2 only" would need new data plumbing for negligible gain. **Drop it** unless playtesting identifies Hex's cadence as a real problem, in which case the lever is the 1.05 s attack interval (e.g. 1.05 → 0.95 gives 73.7 raw / 88.4 self-marked DPS; 0.190 self-marked DPS/gold) — and then re-derive the Hex rows in 1.1.

**Open question worth watching — Still Moon vs Black Lotus:** the analysis calls Black Lotus the usual default pick (+25% Mark on every source, 32 px splash) while Still Moon's 55% slow is halved on the two slow-resistant bosses and cut to 22% on the Sovereign. If playtesting shows Still Moon is rarely chosen, that is the Hex path question to revisit; no change is proposed now.

### 1.7 Storm: leave R1 as-is

Storm R1 (no stun, 26.7 single-target DPS, 3-target cap, 59.7 full-chain DPS) looks weak alone, but Storm is explicitly a payoff tower whose identity is "mediocre alone, excellent in a cluster." Leave it unless playtesting shows Storm is literally never picked before wave density justifies it, which would be a wave-pacing issue rather than a tower-balance one.

### 1.8 Ember: re-check after the 0.1 fix

Ember's efficiency moves when the burn fix lands. Post-fix nominal single-target efficiency becomes **Sunwheel 0.326** (≈ 0.331 with tick rounding) and **Wildfire 0.362**, plus R2 at **0.358** (from 0.352 pre-fix). That moves Wildfire above Star Meteor (0.332) and Outlaw Lasso (0.321). Do not change Ember now; re-run these numbers after 0.1 lands and decide then whether Ember needs anything.

---

## Tier 2 — Systemic / cross-cutting questions

### 2.1 Shrine's excluded sources — confirm intent, then document it

**What is true:** Shrine boosts attack damage on every attacker — Kaze, Ember's direct slash/spin, Hex's orb, Star, Storm and Outlaw — and nothing else: not Ember's burn, not Forge's mines, not any Spirit Art. `auraBoost` is explicitly zero for Forge.

**Correction to the earlier framing:** this is not "literally nothing else" in every mixed build. A Sunwheel Ember hitting five targets deals 546.7 direct DPS, so Sun Blessing adds 546.7 × 0.40 = **+218.7 direct DPS** (burn unaffected). And because burn only exists on Ember, any build that has burn also has a boosted direct attacker. Only a lineup whose damage comes entirely from Forge mines and Spirit Arts — in practice, one with Forge as its only attacking tower — gets zero from Shrine, and in that lineup you simply do not buy Shrine. The `BOOSTING` count bug (0.3) makes it look worse than it is.

**Recommendation:** treat this as intentional. The clean "attack damage only" rule is easier to understand than exceptions, and it is what makes Forge a genuine alternative tech path. **Document it in the manual and Shrine tooltip** (Tier 3). If playtesting later shows Shrine never earns a slot alongside Forge, make any cross-tree effect an explicit, fully specified mechanic rather than a hidden rider. For reference, if both paths were to give nearby Forges +10% spawn rate: Rapid Assembly 5.6 → 5.09 s (10.7 → 11.8 mines/min; 21.4 → 23.6 charge-hits/min) and Reinforced Chassis 8 → 7.27 s (7.5 → 8.25 mines/min; 30 → 33.0 charge-hits/min) — plus tooltip and panel work. Do not ship it unannounced.

### 2.2 Mark and Shrine's "strongest only, no stacking" rule — keep

Both rules stop players from brute-forcing numerical advantage by spamming one tower type, and they make the two-path choices on Hex and Shrine matter. Do not touch.

### 2.3 Armor curve (0–12 flat subtraction, 15% floor) — keep

The per-packet armor model is what makes burn, Forge mines, spirit damage and Mark's pre-armor multiplier distinct tools instead of reskins. Do not touch it without re-deriving the entire matchup guide.

---

## Tier 3 — Polish / documentation, not gameplay

- **Mark wording (both copies).** `index.html` lines 145 and 212 (the manual text is duplicated) both say "Burn, marks and Spirit Arts ignore both." Correct to: burn and Spirit Arts ignore armor and spirit resistance; Mark multiplies damage *before* armor/resist is applied, so it does not bypass either.
- **Lasso Rider wording.** `index.html` line 208 and the `SV.paths.outlaw` description in `data.js` say "lassoes a random foe." State the real constraints: every 6th attack, a random non-boss enemy in range *other than the current target*; bosses are immune; does nothing if no eligible second enemy is in range.
- **Star manual text.** `index.html` line 188 ("Every 4th / 5th shot fires a piercing Supernova beam") applies only to R2 and the R3 baseline; add "Rank 1 has no Supernova; Pulsar fires one every 3rd shot."
- **Shrine exclusions.** Add one line to the manual/bestiary/tooltip: Shrine boosts attack damage only — it does **not** boost Ember's burn, Forge's mines, or Spirit Arts. This is the single most impactful undocumented fact for players, regardless of 2.1's outcome.
- **Conditional on 1.4:** if `Reinforced Chassis` becomes 5 or 6 charges, update its description in `data.js` and the manual's prospect list.

---

## What I would explicitly leave alone

- **Role separation across all eight orders.** None of the changes above touch an order's core identity.
- **Forge's placement independence and 5% boss cap.** Both do exactly the job they should.
- **Hex's damage/utility trade-off**, **Storm's cluster-tax identity**, **Kaze's R1/R2**, **Shrine's pure-multiplier role** (aside from documenting the exclusions).
- **The economy** (no upkeep, permanent towers, 70% sell refund, 3%-per-wave bounty growth).
- **The enemy roster's counters** (Veil Wraith spirit resistance, Jade Kappa's shell, Lantern Monk and Moon Moth support auras).
- **Outlaw R1, R3 and Buckshot numbers; Star R2/R3 numbers; Ember's numbers** (pending 0.1).

---

## Suggested implementation order

1. **Tier 0 fixes first** — 0.1 (burn phase), 0.2 (First-target clamp) and 0.3 (`BOOSTING` count). Only 0.1 changes any DPS figure; 0.2 and 0.3 do not, so the baseline re-derivation is narrower than the earlier draft implied.
2. **Re-derive the Ember tables** in `EIGHT_ORDERS_ANALYSIS.md` against the fixed code (§2.5, §4, §2.6, §14 item 1, §15.2), then re-check 1.8 and the 1.1 table.
3. **Tier 1, one at a time, in isolation:**
   - Star R1 50 → 58 (1.3) — optional, small.
   - Outlaw R2 25 → 27 (1.2) — only if playtesting still finds R2 unrewarding; expect 0.380 marginal, not 0.68.
   - Forge R2 (1.4) — choose Option A (charges, with Reinforced respecified) or Option B (interval), re-derive, test.
   - Kaze Five Winds trim (1.5) — only if playtesting shows dominance; 0.65 → 0.60 as a Five Winds path override.
4. **Resolve 2.1** (is Shrine's exclusion cliff intentional?) before writing any Forge-rider code.
5. **Tier 3** whenever convenient; zero gameplay risk.

---

## Appendix — Reference figures

Single-target raw DPS, no Shrine aura, no Mark, zero defenses, perfect cadence. Costs are cumulative build totals.

| Order / rank or path | Total gold | Raw figure | Source notes |
|---|---:|---|---|
| Kaze R1 | 60 | 23.1 DPS | 12 / 0.52 s, one blade |
| Kaze R2 | 135 | 69.1 DPS | 19 primary + 11.4 redirected wing per 0.44 s |
| Kaze R3 baseline | 298 | 185.3 DPS | 29 + 2 × 18.85 per 0.36 s |
| Kaze Windrunner | 298 | 238.2 DPS | same fan at 0.28 s |
| Kaze Five Winds | 298 | 290.0 DPS | 29 + 4 × 18.85 per 0.36 s |
| Ember R1 | 90 | 31.6 DPS | 30 / 0.95 s, cleave up to 2 |
| Ember R2 | 185 | 58.1 DPS + burn 8 nominal (≈ 7.0 pre-fix) | 50 / 0.86 s |
| Ember R3 baseline / Sunwheel | 391 | 109.3 DPS + burn 18 nominal (≈ 13.3 pre-fix; ≈ 20 post-fix) | 82 / 0.75 s, cleave up to 5 |
| Ember Wildfire | 391 | 109.3 DPS + burn 32 (≈ 21.3 pre-fix) | 82 / 0.75 s |
| Hex R1 | 95 | 16.9 DPS | 22 / 1.30 s |
| Hex R2 | 215 | 30.0 DPS | 36 / 1.20 s |
| Hex R3 | 465 | 66.7 first orb; 80.0 sustained self-marked | 70 × 1.20 / 1.05 s |
| Hex Black Lotus | 465 | 83.3 sustained | 70 × 1.25 / 1.05 s |
| Hex Still Moon | 465 | 80.0 sustained | slow only changes |
| Star R1 | 120 | 32.3 DPS | 50 / 1.55 s |
| Star R2 | 270 | 72.9 cycle (60.7 normal shots) | 82 / 1.35 s, nova every 4th: 147.6 |
| Star R3 baseline | 570 | 143.5 cycle (108.7 normal) | 125 / 1.15 s, nova every 5th: 325 |
| Star Meteor | 570 | 189.4 cycle (143.5 normal) | 165 / 1.15 s, nova 429 |
| Star Pulsar | 570 | 166.7 cycle (108.7 normal) | nova 325 every 3rd |
| Storm R1 | 120 | 26.7 single / 59.7 full-chain | 32 / 1.20 s, 3 targets, falloff 0.72 |
| Storm R2 | 250 | 46.3 single / 126.6 full-chain | 50 / 1.08 s, 4 targets, falloff 0.75 |
| Storm R3 baseline / Thunderclap | 519 | 82.1 single / 276.0 full-chain | 78 / 0.95 s, 5 targets, falloff 0.80 |
| Storm Sky Chain | 519 | 82.1 single / 324.4 full-chain | 7 targets, jump range 56 |
| Shrine R1 / R2 / R3 | 85 / 165 / 340 | aura +15% / +22% / +30% | radius 56 / 62 / 68 |
| Shrine Sun Blessing | 340 | aura +40% | radius 68 |
| Shrine Moon Garden | 340 | aura +30% | radius 92 |
| Forge R1 / R2 | 115 / 240 | 16% / 18% current HP per hit; 6.0 / 7.1 mines/min | 1 charge; 1.6 / 2.12 %-of-current-HP per second single-target (R2 at 8.5 s) |
| Forge R3 baseline | 503 | 20% per hit; 7.5 mines/min; 15.0 charge-hits/min | 2 charges; 2.5%/s single-target |
| Forge Rapid Assembly | 503 | 10.7 mines/min; 21.4 charge-hits/min | 3.57%/s single-target |
| Forge Reinforced Chassis | 503 | 7.5 mines/min; 30.0 charge-hits/min | 2.5%/s single-target |
| Outlaw R1 / R2 / R3 baseline / Lasso Rider | 115 / 245 / 520 | 68.0 / 108.7 / 166.7 DPS | 2 bullets per attack; 0.50 / 0.46 / 0.42 s |
| Outlaw Buckshot | 520 | 300.0 DPS | 6 × 21 / 0.42 s |

Forge boss hits are capped at 5% current HP at every rank and on both paths. Forge "charge-hits/min" assumes enough enemies to consume every charge; single-target hits/min is the mine spawn rate (a mine can hit each enemy only once).
