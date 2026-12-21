/* Spirit Vanguard — game data & balance tables */
(function () {
  'use strict';
  const SV = (window.SV = window.SV || {});

  SV.W = 480;
  SV.H = 210;
  SV.VIEW_W = 960;
  SV.VIEW_H = 420;
  SV.DESIGN_W = 960;
  SV.DESIGN_H = 604;
  SV.TOP_H = 52;
  SV.BOTTOM_H = 132;
  SV.CELL = 15;
  SV.COLS = 32;
  SV.ROWS = 14;
  SV.TAU = Math.PI * 2;

  SV.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  SV.lerp = (a, b, t) => a + (b - a) * t;
  SV.dist2 = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
  SV.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  SV.fmt = (n) => Math.round(n).toLocaleString('en-US');

  /* Deterministic RNG for map decoration */
  SV.mulberry32 = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* ---------------- Map ---------------- */
  SV.PATH_CELLS = [
    [-1, 2], [5, 2], [5, 6], [2, 6], [2, 10], [10, 10], [10, 4],
    [17, 4], [17, 9], [22, 9], [22, 3], [26, 3], [26, 10], [32, 10]
  ];

  SV.BLOCKS = {
    '0,0': 'trees', '1,0': 'trees', '2,0': 'trees', '0,1': 'trees', '1,1': 'trees',
    '7,0': 'bamboo', '8,0': 'bamboo', '7,1': 'bamboo', '8,1': 'bamboo',
    '12,11': 'water', '13,11': 'water', '14,11': 'water', '12,12': 'water', '13,12': 'water', '14,12': 'water',
    '19,12': 'dojo', '20,12': 'dojo', '21,12': 'dojo', '19,13': 'dojo', '20,13': 'dojo', '21,13': 'dojo',
    '29,1': 'sakura', '30,1': 'sakura', '29,2': 'sakura', '30,2': 'sakura',
    '23,12': 'rocks', '24,12': 'rocks', '23,13': 'rocks', '24,13': 'rocks'
  };

  SV.LANTERNS = [
    [4.5, 2.1], [5.6, 5.4], [1.5, 6.2], [2.3, 10.2], [10.4, 6.2], [16.5, 4.6],
    [17.5, 8.5], [21.5, 9.5], [22.5, 3.5], [26.6, 6.5], [29.0, 10.2], [9.5, 10.6]
  ];
  SV.LANTERN_POS = SV.LANTERNS.map(([c, r]) => ({ x: c * SV.CELL, y: r * SV.CELL }));

  SV.PATH = (function buildPath() {
    const pts = SV.PATH_CELLS.map(([c, r]) => ({ x: c * SV.CELL + SV.CELL / 2, y: r * SV.CELL + SV.CELL / 2 }));
    const segs = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      segs.push({ a, b, len, start: total, ang: Math.atan2(b.y - a.y, b.x - a.x) });
      total += len;
    }
    return { pts, segs, total };
  })();

  SV.pathPos = function (d) {
    const P = SV.PATH;
    if (d <= 0) return { x: P.pts[0].x, y: P.pts[0].y, ang: 0 };
    if (d >= P.total) return { x: P.pts[P.pts.length - 1].x, y: P.pts[P.pts.length - 1].y, ang: 0 };
    for (let i = 0; i < P.segs.length; i++) {
      const s = P.segs[i];
      if (d <= s.start + s.len) {
        const t = (d - s.start) / s.len;
        return { x: s.a.x + (s.b.x - s.a.x) * t, y: s.a.y + (s.b.y - s.a.y) * t, ang: s.ang };
      }
    }
    return { x: P.pts[P.pts.length - 1].x, y: P.pts[P.pts.length - 1].y, ang: 0 };
  };

  SV.pathCells = (function () {
    const set = new Set();
    for (let i = 0; i < SV.PATH_CELLS.length - 1; i++) {
      let [c, r] = SV.PATH_CELLS[i];
      const [c2, r2] = SV.PATH_CELLS[i + 1];
      const dc = Math.sign(c2 - c), dr = Math.sign(r2 - r);
      set.add(c + ',' + r);
      while (c !== c2 || r !== r2) { c += dc; r += dr; set.add(c + ',' + r); }
    }
    return set;
  })();

  SV.isPathCell = (c, r) => SV.pathCells.has(c + ',' + r);
  SV.isBlockedCell = (c, r) => Object.prototype.hasOwnProperty.call(SV.BLOCKS, c + ',' + r);
  SV.inBounds = (c, r) => c >= 0 && r >= 0 && c < SV.COLS && r < SV.ROWS;
  SV.isBuildable = (c, r) => SV.inBounds(c, r) && !SV.isPathCell(c, r) && !SV.isBlockedCell(c, r);

  /* ---------------- Difficulty ---------------- */
  SV.DIFFICULTIES = {
    wanderer: { id: 'wanderer', name: 'Wanderer', label: 'Relaxed', gold: 260, lives: 20, hp: 0.82, speed: 0.95, income: 1.1, desc: 'More gold. Forgiving foes.' },
    vanguard: { id: 'vanguard', name: 'Vanguard', label: 'Standard', gold: 220, lives: 15, hp: 1.0, speed: 1.0, income: 1.0, desc: 'The intended trial.' },
    legend:    { id: 'legend', name: 'Legend', label: 'Brutal', gold: 185, lives: 12, hp: 1.22, speed: 1.07, income: 0.95, desc: 'For seasoned commanders.' }
  };

  /* ---------------- Tower orders ---------------- */
  SV.STARTING_SPIRIT = 30;
  SV.MAX_SPIRIT = 100;
  SV.TOWERS = {
    kaze: {
      id: 'kaze', order: 'Gale Order', short: 'KAZE', owner: 'Rin', role: 'Swift Swarm',
      cost: 60, upgradeCosts: [75, 130], dmgType: 'phys', defaultTarget: 'first',
      blurb: 'Rapid shuriken. High ranks fan out to extra targets.',
      levels: [
        { title: 'Gale Dancer', dmg: 12, interval: 0.52, range: 62, extra: 0, extraMult: 0.6 },
        { title: 'Twin Gale',   dmg: 19, interval: 0.44, range: 68, extra: 1, extraMult: 0.6 },
        { title: 'Tempest Clone', dmg: 29, interval: 0.36, range: 74, extra: 2, extraMult: 0.65 }
      ]
    },
    ember: {
      id: 'ember', order: 'Ember Order', short: 'EMBER', owner: 'Hana', role: 'Cleave & Burn',
      cost: 90, upgradeCosts: [95, 165], dmgType: 'phys', defaultTarget: 'first',
      blurb: 'Cone slashes cut clustered foes and set them alight.',
      levels: [
        { title: 'Ember Slash', dmg: 30, interval: 0.95, range: 42, cleave: 2, burnDps: 0, burnDur: 0, spinEvery: 0 },
        { title: 'Flame Bloom', dmg: 50, interval: 0.86, range: 46, cleave: 3, burnDps: 8, burnDur: 2, spinEvery: 0 },
        { title: 'Dawn Reaper', dmg: 82, interval: 0.75, range: 50, cleave: 5, burnDps: 18, burnDur: 3, spinEvery: 5 }
      ]
    },
    hex: {
      id: 'hex', order: 'Veil Order', short: 'HEX', owner: 'Sora', role: 'Slow & Splash',
      cost: 105, upgradeCosts: [120, 200], dmgType: 'spirit', defaultTarget: 'first',
      blurb: 'Spirit orbs splash, slow, and later mark foes for +20% damage.',
      levels: [
        { title: 'Veil Orb', dmg: 22, interval: 1.3, range: 58, splash: 16, slowPct: 0.2, slowDur: 1.2, mark: 0, markDur: 0 },
        { title: 'Cursed Lotus', dmg: 36, interval: 1.2, range: 62, splash: 20, slowPct: 0.3, slowDur: 1.6, mark: 0, markDur: 0 },
        { title: 'Hollow Eclipse', dmg: 62, interval: 1.05, range: 68, splash: 24, slowPct: 0.4, slowDur: 2.2, mark: 0.2, markDur: 2.5 }
      ]
    },
    star: {
      id: 'star', order: 'Nova Order', short: 'STAR', owner: 'Kaio', role: 'Long-Range Nuker',
      cost: 135, upgradeCosts: [150, 240], dmgType: 'spirit', defaultTarget: 'strong',
      blurb: 'Long-range ki blasts. Higher ranks fire piercing finishers.',
      levels: [
        { title: 'Ki Bolt', dmg: 50, interval: 1.55, range: 78, every: 0, specialMult: 0, specialW: 0 },
        { title: 'Comet Barrage', dmg: 82, interval: 1.35, range: 82, every: 4, specialMult: 1.8, specialW: 9, specialRange: 86 },
        { title: 'Supernova', dmg: 125, interval: 1.15, range: 90, every: 5, specialMult: 2.6, specialW: 16, specialRange: 96 }
      ]
    },
    storm: {
      id: 'storm', order: 'Thunder Order', short: 'STORM', owner: 'Raiga', role: 'Chain Lightning',
      cost: 120, upgradeCosts: [130, 215], dmgType: 'spirit', defaultTarget: 'first',
      blurb: 'Chain lightning leaps between nearby foes. Higher ranks briefly stun.',
      levels: [
        { title: 'Spark Drum',       dmg: 32, interval: 1.20, range: 56, chain: 2, falloff: 0.72, chainRange: 42, stun: 0 },
        { title: 'Arc Pulse',        dmg: 50, interval: 1.08, range: 62, chain: 3, falloff: 0.75, chainRange: 46, stun: 0.18 },
        { title: 'Raijin Crescendo', dmg: 78, interval: 0.95, range: 68, chain: 4, falloff: 0.80, chainRange: 50, stun: 0.30 }
      ]
    },
    shrine: {
      id: 'shrine', order: 'Shrine Order', short: 'SHRINE', owner: 'Miyu', role: 'Damage Aura',
      cost: 85, upgradeCosts: [80, 140], dmgType: 'support', defaultTarget: 'first',
      blurb: 'Never attacks. Her aura amplifies the damage of nearby orders.',
      levels: [
        { title: 'Kagura Charm',   dmg: 0, interval: 1, range: 56, aura: 0.15 },
        { title: 'Sakura Ward',    dmg: 0, interval: 1, range: 62, aura: 0.22 },
        { title: 'Divine Festival', dmg: 0, interval: 1, range: 68, aura: 0.30 }
      ]
    }
  };
  SV.TOWER_ORDER = ['kaze', 'ember', 'hex', 'star', 'storm', 'shrine'];
  SV.TARGET_MODES = [
    { id: 'first', name: 'First' },
    { id: 'strong', name: 'Strong' },
    { id: 'near', name: 'Near' }
  ];

  /* ---------------- Spirit Arts (targeted abilities) ---------------- */
  SV.ARTS = {
    gale:  { id: 'gale', key: 'Q', name: 'Clone Cyclone', cost: 35, radius: 42, color: '#55f2dc', desc: '4s vortex: heavy damage over time and 45% slow.' },
    ember: { id: 'ember', key: 'W', name: 'Rising Sun', cost: 40, radius: 40, color: '#ff9a3d', desc: 'Instant searing slash + lingering burn.' },
    hex:   { id: 'hex', key: 'E', name: 'Eclipse Domain', cost: 45, radius: 48, color: '#b77bff', desc: 'Stuns briefly, then slows 55% with damage over time for 5s.' },
    star:  { id: 'star', key: 'R', name: 'Nova Lance', cost: 55, radius: 42, color: '#ffe066', desc: 'Colossal ki pillar. Huge burst damage and 1.8s stun.' }
  };
  SV.ART_ORDER = ['gale', 'ember', 'hex', 'star'];

  /* ---------------- Enemies ---------------- */
  SV.ENEMIES = {
    imp:      { id: 'imp', name: 'Ash Imp', hp: 44, speed: 36, gold: 7, armor: 0, spiritResist: 0, leak: 1, radius: 5 },
    wisp:     { id: 'wisp', name: 'Rift Wisp', hp: 26, speed: 58, gold: 6, armor: 0, spiritResist: 0, leak: 1, radius: 4, flying: true },
    mite:     { id: 'mite', name: 'Ash Mite', hp: 20, speed: 46, gold: 2, armor: 0, spiritResist: 0, leak: 1, radius: 4 },
    brute:    { id: 'brute', name: 'Iron Oni', hp: 150, speed: 24, gold: 14, armor: 4, spiritResist: 0, leak: 2, radius: 7 },
    shade:    { id: 'shade', name: 'Veil Wraith', hp: 96, speed: 34, gold: 11, armor: 0, spiritResist: 0.35, leak: 1, radius: 6 },
    splitter: { id: 'splitter', name: 'Hex Slime', hp: 82, speed: 30, gold: 10, armor: 0, spiritResist: 0, leak: 1, radius: 6, splitInto: 'mite', splitCount: 2 },
    monk:     { id: 'monk', name: 'Lantern Monk', hp: 120, speed: 27, gold: 16, armor: 0, spiritResist: 0, leak: 1, radius: 6, heal: 7, healRadius: 34 },
    oni_lord: { id: 'oni_lord', name: 'Crimson Oni Lord', hp: 900, speed: 21, gold: 120, armor: 6, spiritResist: 0, leak: 5, radius: 11, boss: true, slowResist: 0.5, ability: 'warcry', abilityEvery: 8 },
    serpent:  { id: 'serpent', name: 'Storm Serpent', hp: 2000, speed: 25, gold: 190, armor: 9, spiritResist: 0, leak: 8, radius: 12, boss: true, slowResist: 0.5, ability: 'dash', abilityEvery: 7 },
    sovereign:{ id: 'sovereign', name: 'Rift Sovereign', hp: 3600, speed: 18, gold: 350, armor: 12, spiritResist: 0.15, leak: 10, radius: 15, boss: true, slowResist: 0.6, ability: 'phases' }
  };

  /* ---------------- Waves ---------------- */
  /* groups: type, count, interval, delay */
  SV.WAVES = [
    { title: 'Ashes at the Gate', groups: [{ type: 'imp', count: 8, interval: 0.8, delay: 0 }] },
    { title: 'Wisps in the Pines', groups: [{ type: 'imp', count: 8, interval: 0.75, delay: 0 }, { type: 'wisp', count: 5, interval: 0.55, delay: 6.5 }] },
    { title: 'Iron on the Road', groups: [{ type: 'imp', count: 8, interval: 0.7, delay: 0 }, { type: 'brute', count: 2, interval: 3.2, delay: 7 }] },
    { title: 'Slime Tide', groups: [{ type: 'wisp', count: 10, interval: 0.5, delay: 0 }, { type: 'splitter', count: 3, interval: 2.4, delay: 6 }] },
    { title: 'The Crimson Oni Lord', boss: 'oni_lord', groups: [{ type: 'oni_lord', count: 1, interval: 1, delay: 3 }, { type: 'imp', count: 8, interval: 0.7, delay: 8 }, { type: 'wisp', count: 4, interval: 0.5, delay: 15 }] },
    { title: 'Veil and Iron', groups: [{ type: 'brute', count: 4, interval: 2.6, delay: 0 }, { type: 'shade', count: 4, interval: 1.5, delay: 5 }, { type: 'imp', count: 8, interval: 0.6, delay: 11 }] },
    { title: 'Lanterns in the Dark', groups: [{ type: 'monk', count: 2, interval: 4, delay: 0 }, { type: 'imp', count: 12, interval: 0.55, delay: 3 }, { type: 'wisp', count: 8, interval: 0.45, delay: 11 }] },
    { title: 'Splitting Shadows', groups: [{ type: 'splitter', count: 6, interval: 1.8, delay: 0 }, { type: 'shade', count: 6, interval: 1.2, delay: 5 }, { type: 'brute', count: 3, interval: 2.8, delay: 12 }] },
    { title: 'Rushing Storm', groups: [{ type: 'wisp', count: 16, interval: 0.38, delay: 0 }, { type: 'brute', count: 5, interval: 2.2, delay: 5 }, { type: 'monk', count: 2, interval: 4, delay: 13 }] },
    { title: 'The Storm Serpent', boss: 'serpent', groups: [{ type: 'serpent', count: 1, interval: 1, delay: 4 }, { type: 'shade', count: 6, interval: 1.2, delay: 10 }, { type: 'splitter', count: 4, interval: 1.8, delay: 16 }, { type: 'wisp', count: 8, interval: 0.4, delay: 22 }] },
    { title: 'March of the Oni', groups: [{ type: 'brute', count: 6, interval: 2.2, delay: 0 }, { type: 'shade', count: 6, interval: 1.3, delay: 6 }, { type: 'monk', count: 3, interval: 4, delay: 9 }, { type: 'imp', count: 10, interval: 0.5, delay: 15 }] },
    { title: 'Hexed Horizon', groups: [{ type: 'splitter', count: 8, interval: 1.5, delay: 0 }, { type: 'wisp', count: 14, interval: 0.35, delay: 4 }, { type: 'brute', count: 5, interval: 2.2, delay: 11 }, { type: 'shade', count: 5, interval: 1.4, delay: 17 }] },
    { title: 'Choir of Embers', groups: [{ type: 'monk', count: 4, interval: 3.5, delay: 0 }, { type: 'brute', count: 8, interval: 2, delay: 4 }, { type: 'shade', count: 8, interval: 1.1, delay: 10 }, { type: 'imp', count: 12, interval: 0.45, delay: 18 }] },
    { title: 'The Long Night', groups: [{ type: 'shade', count: 12, interval: 0.9, delay: 0 }, { type: 'splitter', count: 8, interval: 1.4, delay: 4 }, { type: 'wisp', count: 18, interval: 0.32, delay: 10 }, { type: 'brute', count: 6, interval: 2.1, delay: 16 }] },
    { title: 'The Rift Sovereign', boss: 'sovereign', groups: [{ type: 'sovereign', count: 1, interval: 1, delay: 4 }, { type: 'shade', count: 6, interval: 1.2, delay: 11 }, { type: 'monk', count: 3, interval: 3.5, delay: 17 }, { type: 'brute', count: 4, interval: 2.4, delay: 23 }, { type: 'wisp', count: 10, interval: 0.4, delay: 29 }] }
  ];
  SV.FINAL_WAVE = SV.WAVES.length;

  SV.hpWaveMult = function (wave) {
    let m = 1 + 0.13 * (wave - 1) + 0.011 * (wave - 1) * (wave - 1);
    if (wave > SV.FINAL_WAVE) m *= Math.pow(1.155, wave - SV.FINAL_WAVE);
    return m;
  };
  SV.speedWaveMult = function (wave) {
    let m = 1 + 0.006 * Math.min(wave - 1, 30);
    if (wave > SV.FINAL_WAVE) m *= 1 + 0.01 * (wave - SV.FINAL_WAVE);
    return m;
  };

  SV.getWave = function (wave) {
    if (wave <= SV.WAVES.length) return SV.WAVES[wave - 1];
    /* Endless composite waves */
    const extra = wave - SV.WAVES.length;
    const groups = [];
    const push = (type, count, interval, delay) => groups.push({ type, count, interval, delay });
    const base = 1 + extra * 0.32;
    push('imp', Math.round(10 + 2.2 * extra), 0.45, 0);
    push('wisp', Math.round(10 + 2.6 * extra), 0.33, 3 + (extra % 3));
    push('brute', Math.round(5 + 1.1 * extra), 1.9, 8 + (extra % 2));
    push('shade', Math.round(6 + 1.4 * extra), 1.0, 12);
    push('splitter', Math.round(4 + 0.9 * extra), 1.4, 16 + (extra % 4));
    push('monk', Math.round(2 + 0.5 * extra), 3.2, 20);
    const bossCycle = extra % 5;
    const bossType = bossCycle === 0 ? 'sovereign' : bossCycle === 2 ? 'serpent' : bossCycle === 4 ? 'oni_lord' : null;
    if (bossType) groups.unshift({ type: bossType, count: 1 + Math.floor(extra / 10), interval: 2.2, delay: 4, endlessBoss: 1 + extra * 0.25 * base });
    return { title: 'Endless Rift ' + extra, groups, endless: true };
  };
})();
