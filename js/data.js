/* Spirit Vanguard — game data & balance tables */
(function () {
  'use strict';
  const SV = (window.SV = window.SV || {});

  SV.W = 480;
  SV.H = 210;
  SV.VIEW_W = 960;
  SV.VIEW_H = 420;
  SV.DESIGN_W = 960;
  SV.DESIGN_H = 632;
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
  /* Routes and terrain are compiled once. A map owns its collision data,
     lanterns, road coverage list and cached background. */
  function battlefield(id, name, hint, seed, route, areas, ground, road, motes) {
    const blocks = {}, cells = new Set(), segs = [], roadCells = [];
    const pts = route.map(([c,r]) => ({x:(c+0.5)*SV.CELL, y:(r+0.5)*SV.CELL}));
    let total = 0;
    for (let i=1; i<route.length; i++) {
      const a=pts[i-1], b=pts[i], dx=b.x-a.x, dy=b.y-a.y;
      if ((!dx) === (!dy)) throw Error('Invalid route segment in '+name);
      const len=Math.abs(dx)+Math.abs(dy);
      segs.push({a,b,len,start:total,ang:Math.atan2(dy,dx)});
      total+=len;
      for(let j=0;j<len/SV.CELL;j++) {
        const c=route[i-1][0]+Math.sign(dx)*j, r=route[i-1][1]+Math.sign(dy)*j;
        if(cells.has(c+','+r)) throw Error('Crossing road in '+name);
        cells.add(c+','+r);
        if(SV.inBounds(c,r)) roadCells.push([c,r]);
      }
    }
    cells.add(route[route.length-1].join(','));
    for(const [kind,x,y,w,h] of areas) {
      for(let c=x;c<x+w;c++) for(let r=y;r<y+h;r++) {
        const key=c+','+r;
        if(!SV.inBounds(c,r)||cells.has(key)||blocks[key]) throw Error(name+' terrain conflict at '+key);
        blocks[key]=kind;
      }
    }
    const pathPos=d=>{
      const t=SV.clamp(d,0,total);
      const s=segs.find(seg=>t<=seg.start+seg.len);
      const k=(t-s.start)/s.len;
      return {x:SV.lerp(s.a.x,s.b.x,k),y:SV.lerp(s.a.y,s.b.y,k),ang:s.ang};
    };
    const lanterns=route.slice(1,-1).map(([c,r],i)=>({
      x:(c+(route[i][0]<c||route[i+2][0]<c?1.08:-0.08))*SV.CELL,
      y:(r+(route[i][1]<r||route[i+2][1]<r?1.02:0.04))*SV.CELL
    }));
    return {id,name,hint,seed,areas,ground,road,motes,blocks,roadCells,pathPos,lanterns,
      path:{pts,segs,total}, isPathCell:(c,r)=>cells.has(c+','+r),
      entryY:pts[0].y,exitY:pts[pts.length-1].y};
  }

  SV.inBounds=(c,r)=>c>=0 && r>=0 && c<SV.COLS && r<SV.ROWS;
  SV.maps = [
    battlefield('village','Hoshimura','Village road · Watch the western bend.',20261220,
      [[-1,2],[5,2],[5,6],[2,6],[2,10],[10,10],[10,4],[17,4],[17,9],[22,9],[22,3],[26,3],[26,10],[32,10]],
      [['trees',0,0,3,1],['trees',0,1,2,1],['bamboo',7,0,2,2],['water',12,11,3,2],
       ['dojo',19,12,3,2],['sakura',29,1,2,2],['rocks',23,12,2,2]],
      ['#26493b','#294e3f','#224337','#2a5041','#1d3b31','#37634e','#47765a'],
      ['#c49a63','#bd915c','#c9a16b','#b88a56','#a97c4e','#b28757','#d9b582','#4f3a30','#8a6848'],
      ['#ffabc4','#ffd6e2']),
    battlefield('maple','Maple Pass','Autumn switchbacks · Cover both sides of the long bend.',817,
      [[-1,10],[6,10],[6,3],[13,3],[13,7],[9,7],[9,11],[21,11],[21,2],[27,2],[27,9],[32,9]],
      [['maple',0,0,4,3],['maple',1,5,3,3],['rocks',7,0,3,2],['maple',10,4,2,2],
       ['pond',15,4,4,5],['maple',16,0,3,2],['rocks',23,5,2,3],['maple',28,0,4,4],
       ['maple',24,11,4,3],['maple',4,12,3,2],['rocks',12,12,3,2]],
      ['#623d38','#684138','#5b3736','#653e38','#4a3034','#87503b','#ad6039'],
      ['#e0a458','#e1ae68','#d79d54','#dba45a','#bb7642','#bf8547','#f9cd86','#412535','#8a4939'],
      ['#ff9740','#ffdb65']),
    battlefield('frost','Frost Ridge','Frozen highlands · The shortest road rewards early damage.',139,
      [[-1,6],[4,6],[4,2],[11,2],[11,11],[17,11],[17,5],[24,5],[24,10],[28,10],[28,3],[32,3]],
      [['pine',0,0,3,4],['ice',1,9,7,3],['pine',6,4,3,3],['rocks',9,12,2,2],
       ['pine',13,0,3,5],['ice',13,7,3,2],['pine',19,8,3,4],['pine',21,0,5,3],
       ['rocks',25,11,3,2],['pine',29,7,3,5]],
      ['#476581','#506d86','#46627c','#496882','#334d6c','#7594ab','#a6d2e1'],
      ['#c5e6f2','#c9ecf6','#c0e1f1','#cdeaf6','#94bcd5','#9bbdd1','#f3ffff','#1d3454','#7296b9'],
      ['#e8ffff','#c1eeff']),
    battlefield('tide','Tide Shrine','Island crossings · Guard the bridge exits and inner turns.',432,
      [[-1,3],[4,3],[4,10],[13,10],[13,6],[10,6],[10,2],[20,2],[20,7],[17,7],[17,11],[27,11],[27,5],[32,5]],
      [['sea',6,0,3,10],['sea',6,11,3,3],['sea',22,0,3,11],['sea',22,12,3,2],
       ['sea',14,0,2,2],['sea',14,3,2,11],['shrine',0,7,3,3],['rocks',1,12,3,2],
       ['shrine',17,3,2,3],['pine',10,12,3,2],['rocks',26,1,2,2],['shrine',29,9,3,4]],
      ['#206061','#246966','#215c5e','#256260','#144348','#318277','#55ad8f'],
      ['#dbbc8c','#ceae85','#d4b58a','#dfc397','#ae936e','#b49878','#ffe1a8','#293746','#896354'],
      ['#67f5dc','#ffbad2'])
  ];
  SV.setMap = function(id) {
    const map=SV.maps.find(m=>m.id===id)||SV.maps[0];
    SV.map=map;
    SV.PATH=map.path;
    SV.pathPos=map.pathPos;
    SV.isPathCell=map.isPathCell;
    SV.roadCells=map.roadCells;
  };
  SV.setMap('village');
  SV.isBlockedCell=(c,r)=>!!SV.map.blocks[c+','+r];
  SV.isBuildable=(c,r)=>SV.inBounds(c,r)&&!SV.isPathCell(c,r)&&!SV.isBlockedCell(c,r);


  SV.roadCoverage = function (c, r, range) {
    const ox = c * SV.CELL + SV.CELL / 2, oy = r * SV.CELL + SV.CELL / 2 - 3, rr = range * range, out = [];
    for (let i = 0; i < SV.roadCells.length; i++) {
      const p = SV.roadCells[i], dx = p[0] * SV.CELL + SV.CELL / 2 - ox, dy = p[1] * SV.CELL + SV.CELL / 2 - oy;
      if (dx * dx + dy * dy <= rr) out.push(p);
    }
    return out;
  };

  /* ---------------- Difficulty ---------------- */
  SV.DIFFICULTIES = {
    wanderer: { id: 'wanderer', name: 'Wanderer', label: 'Relaxed', gold: 260, lives: 20, hp: 0.82, speed: 0.95, income: 1.1, desc: 'More gold. Forgiving foes.' },
    vanguard: { id: 'vanguard', name: 'Vanguard', label: 'Standard', gold: 220, lives: 15, hp: 1.0, speed: 1.0, income: 1.0, desc: 'The intended trial.' },
    legend:    { id: 'legend', name: 'Legend', label: 'Brutal', gold: 185, lives: 12, hp: 1.22, speed: 1.07, income: 0.95, desc: 'For seasoned commanders.' }
  };

  /* ---------------- Tower orders ---------------- */
  // Each path inherits the shared Rank 3 kit. Only the listed values change.
  SV.paths = {
    kaze: [
      ['Windrunner','Throw every 0.28s instead of 0.36s.',{interval:.28}],
      ['Five Winds','Throw five blades per volley instead of three.',{extra:4}]
    ],
    ember: [
      ['Sunwheel','Spin every third slash instead of every fifth.',{spinEvery:3}],
      ['Wildfire','Burn for 32 damage per second over four seconds.',{burnDps:32,burnDur:4}]
    ],
    hex: [
      ['Still Moon','Slow by 55% for 3 seconds.',{slowPct:.55,slowDur:3}],
      ['Black Lotus','Expand splash radius to 32 and mark for +25% damage.',{splash:32,mark:.25}]
    ],
    star: [
      ['Meteor','Raise base damage from 125 to 165.',{dmg:165}],
      ['Pulsar','Fire a piercing nova every third shot.',{every:3}]
    ],
    storm: [
      ['Sky Chain','Strike up to seven enemies with a jump range of 56.',{chain:6,chainRange:56}],
      ['Thunderclap','Stun each target for 0.5s before boss resistance.',{stun:.5}]
    ],
    shrine: [
      ['Sun Blessing','Boost damage by 40% at the standard 68 range.',{aura:.40}],
      ['Moon Garden','Extend the 30% blessing to 92 range.',{range:92}]
    ],
    mechanic: [
      ['Rapid Assembly','Cut the mine spawn interval by 30%.',{interval:5.6}],
      ['Reinforced Chassis','Double a mine\'s charges — it can detonate on two foes before it burns out.',{charges:4}]
    ],
    outlaw: [
      ['Lasso Rider','Every 6th attack lassoes a random non-boss foe in range other than its target for 1.6s; no effect without a second foe.',{lassoEvery:6,lassoDur:1.6}],
      ['Buckshot','Fire a 6-round burst instead of one shot, each round for 60% damage.',{burst:6,burstMult:.6,volley:1}]
    ]
  };
  SV.charms = [
    {name:'No charm',stars:0,desc:'Standard starting resources'},
    {name:'Lucky coin',stars:1,desc:'+15 starting gold',gold:15},
    {name:'Spirit bell',stars:3,desc:'+10 starting Spirit',spirit:10},
    {name:'Gate seal',stars:6,desc:'+2 starting lives',lives:2}
  ];
  SV.settings={shake:true,particles:true,quick:false};


  SV.STARTING_SPIRIT = 30;
  SV.MAX_SPIRIT = 100;
  SV.TOWERS = {
    kaze: {
      id: 'kaze', order: 'Gale Order', short: 'KAZE', owner: 'Rin', role: 'Swift Swarm',
      cost: 60, upgradeCosts: [75, 163], dmgType: 'phys', defaultTarget: 'first',
      blurb: 'Rapid shuriken. High ranks fan out to extra targets.',
      levels: [
        { title: 'Gale Dancer', dmg: 12, interval: 0.52, range: 62, extra: 0, extraMult: 0.6 },
        { title: 'Twin Gale',   dmg: 19, interval: 0.44, range: 68, extra: 1, extraMult: 0.6 },
        { title: 'Tempest Clone', dmg: 29, interval: 0.36, range: 74, extra: 2, extraMult: 0.65 }
      ]
    },
    ember: {
      id: 'ember', order: 'Ember Order', short: 'EMBER', owner: 'Hana', role: 'Cleave & Burn',
      cost: 90, upgradeCosts: [95, 206], dmgType: 'phys', defaultTarget: 'first',
      blurb: 'Cone slashes cut clustered foes and set them alight.',
      levels: [
        { title: 'Ember Slash', dmg: 30, interval: 0.95, range: 42, cleave: 2, burnDps: 0, burnDur: 0, spinEvery: 0 },
        { title: 'Flame Bloom', dmg: 50, interval: 0.86, range: 46, cleave: 3, burnDps: 8, burnDur: 2, spinEvery: 0 },
        { title: 'Dawn Reaper', dmg: 82, interval: 0.75, range: 50, cleave: 5, burnDps: 18, burnDur: 3, spinEvery: 5 }
      ]
    },
    hex: {
      id: 'hex', order: 'Veil Order', short: 'HEX', owner: 'Sora', role: 'Slow & Splash',
      cost: 95, upgradeCosts: [120, 250], dmgType: 'spirit', defaultTarget: 'first',
      blurb: 'Spirit orbs splash, slow, and later mark foes for +20% damage.',
      levels: [
        { title: 'Veil Orb', dmg: 22, interval: 1.3, range: 58, splash: 16, slowPct: 0.2, slowDur: 1.2, mark: 0, markDur: 0 },
        { title: 'Cursed Lotus', dmg: 36, interval: 1.2, range: 62, splash: 20, slowPct: 0.3, slowDur: 1.6, mark: 0, markDur: 0 },
        { title: 'Hollow Eclipse', dmg: 70, interval: 1.05, range: 68, splash: 24, slowPct: 0.4, slowDur: 2.2, mark: 0.2, markDur: 2.5 }
      ]
    },
    star: {
      id: 'star', order: 'Nova Order', short: 'STAR', owner: 'Kaio', role: 'Long-Range Nuker',
      cost: 120, upgradeCosts: [150, 300], dmgType: 'spirit', defaultTarget: 'strong',
      blurb: 'Long-range ki blasts. Higher ranks fire piercing finishers.',
      levels: [
        { title: 'Ki Bolt', dmg: 50, interval: 1.55, range: 78, every: 0, specialMult: 0, specialW: 0 },
        { title: 'Comet Barrage', dmg: 82, interval: 1.35, range: 82, every: 4, specialMult: 1.8, specialW: 9, specialRange: 86 },
        { title: 'Supernova', dmg: 125, interval: 1.15, range: 90, every: 5, specialMult: 2.6, specialW: 16, specialRange: 96 }
      ]
    },
    storm: {
      id: 'storm', order: 'Thunder Order', short: 'STORM', owner: 'Raiga', role: 'Chain Lightning',
      cost: 120, upgradeCosts: [130, 269], dmgType: 'spirit', defaultTarget: 'first',
      blurb: 'Chain lightning leaps between nearby foes. Higher ranks briefly stun.',
      levels: [
        { title: 'Spark Drum',       dmg: 32, interval: 1.20, range: 56, chain: 2, falloff: 0.72, chainRange: 42, stun: 0 },
        { title: 'Arc Pulse',        dmg: 50, interval: 1.08, range: 62, chain: 3, falloff: 0.75, chainRange: 46, stun: 0.18 },
        { title: 'Raijin Crescendo', dmg: 78, interval: 0.95, range: 68, chain: 4, falloff: 0.80, chainRange: 50, stun: 0.30 }
      ]
    },
    shrine: {
      id: 'shrine', order: 'Shrine Order', short: 'SHRINE', owner: 'Miyu', role: 'Damage Aura',
      cost: 85, upgradeCosts: [80, 175], dmgType: 'support', defaultTarget: 'first',
      blurb: 'Never attacks. Her aura amplifies nearby attack damage — not burn, mines or Spirit Arts.',
      levels: [
        { title: 'Kagura Charm',   dmg: 0, interval: 1, range: 56, aura: 0.15 },
        { title: 'Sakura Ward',    dmg: 0, interval: 1, range: 62, aura: 0.22 },
        { title: 'Divine Festival', dmg: 0, interval: 1, range: 68, aura: 0.30 }
      ]
    },
    mechanic: {
      id: 'mechanic', order: 'Forge Order', short: 'GEARS', owner: 'Juzo', role: 'Mine Layer',
      cost: 115, upgradeCosts: [125, 263], dmgType: 'true', defaultTarget: 'first',
      blurb: 'Deploys clockwork mines that crawl backward down the road, detonating for a share of a foe\'s current health.',
      levels: [
        { title: 'Tinkerer\'s Bench', interval: 10, pct: 0.16, charges: 1, robotSpeed: 50, range: 60 },
        { title: 'Field Workshop',   interval: 8.5, pct: 0.18, charges: 1, robotSpeed: 52, range: 60 },
        { title: 'Vanguard Foundry', interval: 8,  pct: 0.20, charges: 2, robotSpeed: 55, range: 60 }
      ]
    },
    outlaw: {
      id: 'outlaw', order: 'Drifter Order', short: 'OUTLAW', owner: 'Colt', role: 'Burst Gunner',
      cost: 115, upgradeCosts: [130, 275], dmgType: 'phys', defaultTarget: 'first',
      blurb: 'Quickdraw bullets. One path lassoes foes in range; the other fires in bigger bursts.',
      levels: [
        { title: 'Quickdraw',   dmg: 17, interval: 0.50, range: 66, burst: 1, burstMult: 1, volley: 2, lassoEvery: 0, lassoDur: 0 },
        { title: 'Deadeye',     dmg: 25, interval: 0.46, range: 72, burst: 1, burstMult: 1, volley: 2, lassoEvery: 0, lassoDur: 0 },
        { title: 'Trailblazer', dmg: 35, interval: 0.42, range: 78, burst: 1, burstMult: 1, volley: 2, lassoEvery: 0, lassoDur: 0 }
      ]
    }
  };
  SV.TOWER_ORDER = ['kaze', 'ember', 'hex', 'star', 'storm', 'shrine', 'mechanic', 'outlaw'];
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
    imp:      { id: 'imp', name: 'Ash Imp', hp: 48, speed: 36, gold: 7, armor: 0, spiritResist: 0, leak: 1, radius: 5 },
    wisp:     { id: 'wisp', name: 'Rift Wisp', hp: 29, speed: 58, gold: 6, armor: 0, spiritResist: 0, leak: 1, radius: 4, flying: true },
    mite:     { id: 'mite', name: 'Ash Mite', hp: 22, speed: 46, gold: 2, armor: 0, spiritResist: 0, leak: 1, radius: 4 },
    brute:    { id: 'brute', name: 'Iron Oni', hp: 165, speed: 24, gold: 14, armor: 4, spiritResist: 0, leak: 2, radius: 7 },
    shade:    { id: 'shade', name: 'Veil Wraith', hp: 106, speed: 34, gold: 11, armor: 0, spiritResist: 0.35, leak: 1, radius: 6 },
    splitter: { id: 'splitter', name: 'Hex Slime', hp: 90, speed: 30, gold: 10, armor: 0, spiritResist: 0, leak: 1, radius: 6, splitInto: 'mite', splitCount: 2, slimeOnDeath: true },
    monk:     { id: 'monk', name: 'Lantern Monk', hp: 132, speed: 27, gold: 16, armor: 0, spiritResist: 0, leak: 1, radius: 6, heal: 7, healRadius: 34 },
    fox:      { id: 'fox', name: 'Cinder Fox', hp: 62, speed: 41, gold: 9, armor: 0, spiritResist: 0, leak: 1, radius: 5, sprint: 1.55 },
    kappa:    { id: 'kappa', name: 'Jade Kappa', hp: 149, speed: 25, gold: 14, armor: 7, spiritResist: 0, leak: 2, radius: 7, shell: true },
    moth:     { id: 'moth', name: 'Moon Moth', hp: 83, speed: 32, gold: 12, armor: 0, spiritResist: 0, leak: 1, radius: 5, flying: true, hasteRadius: 36, hastePeriod: 3.5, hasteDuration: 1.5 },
    oni_lord: { id: 'oni_lord', name: 'Crimson Oni Lord', hp: 1000, speed: 21, gold: 120, armor: 6, spiritResist: 0, leak: 5, radius: 11, boss: true, slowResist: 0.5, ability: 'warcry', abilityEvery: 8 },
    serpent:  { id: 'serpent', name: 'Storm Serpent', hp: 2000, speed: 25, gold: 190, armor: 9, spiritResist: 0, leak: 8, radius: 12, boss: true, slowResist: 0.5, ability: 'dash', abilityEvery: 10 },
    sovereign:{ id: 'sovereign', name: 'Rift Sovereign', hp: 4000, speed: 18, gold: 350, armor: 12, spiritResist: 0.15, leak: 10, radius: 15, boss: true, slowResist: 0.6, ability: 'phases' }
  };

  /* ---------------- Waves ---------------- */
  /* groups: type, count, interval, delay. Bosses arrive on waves 10, 20 and 30. */
  SV.WAVES = [
    { title: 'Ashes at the Gate', groups: [{ type: 'imp', count: 8, interval: 0.8, delay: 0 }] },
    { title: 'Wisps in the Pines', groups: [{ type: 'imp', count: 8, interval: 0.75, delay: 0 }, { type: 'wisp', count: 5, interval: 0.55, delay: 6.5 }] },
    { title: 'Lantern Road', groups: [{ type: 'imp', count: 10, interval: 0.7, delay: 0 }, { type: 'wisp', count: 6, interval: 0.5, delay: 6 }] },
    { title: 'Iron on the Road', groups: [{ type: 'imp', count: 8, interval: 0.7, delay: 0 }, { type: 'brute', count: 2, interval: 3.2, delay: 7 }] },
    { title: 'Slime Tide', groups: [{ type: 'wisp', count: 10, interval: 0.5, delay: 0 }, { type: 'splitter', count: 3, interval: 2.4, delay: 6 }] },
    { title: 'Veil Wraiths', groups: [{ type: 'shade', count: 4, interval: 1.5, delay: 0 }, { type: 'imp', count: 8, interval: 0.6, delay: 5 }] },
    { title: 'Fox Trail', groups: [{ type: 'fox', count: 4, interval: 0.8, delay: 0 }, { type: 'wisp', count: 8, interval: 0.45, delay: 6 }, { type: 'imp', count: 6, interval: 0.6, delay: 14 }] },
    { title: 'Lanterns in the Dark', groups: [{ type: 'monk', count: 2, interval: 4, delay: 0 }, { type: 'imp', count: 12, interval: 0.55, delay: 3 }, { type: 'wisp', count: 8, interval: 0.45, delay: 11 }] },
    { title: 'Iron and Ash', groups: [{ type: 'brute', count: 4, interval: 2.6, delay: 0 }, { type: 'shade', count: 4, interval: 1.5, delay: 5 }, { type: 'imp', count: 6, interval: 0.6, delay: 11 }] },
    { title: 'The Crimson Oni Lord', boss: 'oni_lord', groups: [{ type: 'oni_lord', count: 1, interval: 1, delay: 3 }, { type: 'imp', count: 8, interval: 0.7, delay: 8 }, { type: 'wisp', count: 4, interval: 0.5, delay: 15 }] },
    { title: 'Splitting Shadows', groups: [{ type: 'splitter', count: 6, interval: 1.8, delay: 0 }, { type: 'shade', count: 6, interval: 1.2, delay: 5 }, { type: 'kappa', count: 3, interval: 2.8, delay: 12 }] },
    { title: 'Rushing Storm', groups: [{ type: 'wisp', count: 12, interval: 0.38, delay: 0 }, { type: 'fox', count: 4, interval: 0.65, delay: 5.4 }, { type: 'brute', count: 5, interval: 2.2, delay: 5 }, { type: 'monk', count: 2, interval: 4, delay: 13 }] },
    { title: 'Jade Shells', groups: [{ type: 'kappa', count: 5, interval: 2.4, delay: 0 }, { type: 'brute', count: 4, interval: 2.4, delay: 6 }, { type: 'fox', count: 5, interval: 0.7, delay: 12 }] },
    { title: 'March of the Oni', groups: [{ type: 'brute', count: 6, interval: 2.2, delay: 0 }, { type: 'shade', count: 4, interval: 1.3, delay: 6 }, { type: 'moth', count: 2, interval: 5, delay: 6.5 }, { type: 'monk', count: 3, interval: 4, delay: 9 }, { type: 'imp', count: 10, interval: 0.5, delay: 15 }] },
    { title: 'Hexed Horizon', groups: [{ type: 'splitter', count: 8, interval: 1.5, delay: 0 }, { type: 'wisp', count: 14, interval: 0.35, delay: 4 }, { type: 'kappa', count: 5, interval: 2.2, delay: 11 }, { type: 'shade', count: 5, interval: 1.4, delay: 17 }] },
    { title: 'Choir of Embers', groups: [{ type: 'monk', count: 4, interval: 3.5, delay: 0 }, { type: 'brute', count: 8, interval: 2, delay: 4 }, { type: 'shade', count: 8, interval: 1.1, delay: 10 }, { type: 'imp', count: 10, interval: 0.45, delay: 18 }, { type: 'moth', count: 2, interval: 3, delay: 17 }] },
    { title: 'Moon Hunt', groups: [{ type: 'moth', count: 3, interval: 3.5, delay: 0 }, { type: 'fox', count: 8, interval: 0.6, delay: 4 }, { type: 'wisp', count: 14, interval: 0.35, delay: 10 }, { type: 'splitter', count: 6, interval: 1.6, delay: 16 }] },
    { title: 'Iron Tide', groups: [{ type: 'brute', count: 10, interval: 1.8, delay: 0 }, { type: 'kappa', count: 6, interval: 2, delay: 6 }, { type: 'shade', count: 6, interval: 1.2, delay: 14 }] },
    { title: 'The Long Night', groups: [{ type: 'shade', count: 12, interval: 0.9, delay: 0 }, { type: 'splitter', count: 8, interval: 1.4, delay: 4 }, { type: 'wisp', count: 18, interval: 0.32, delay: 10 }, { type: 'kappa', count: 4, interval: 2.1, delay: 16 }, { type: 'fox', count: 2, interval: 1, delay: 24 }] },
    { title: 'The Storm Serpent', boss: 'serpent', groups: [{ type: 'serpent', count: 1, interval: 1, delay: 4 }, { type: 'shade', count: 6, interval: 1.2, delay: 10 }, { type: 'splitter', count: 4, interval: 1.8, delay: 16 }, { type: 'wisp', count: 8, interval: 0.4, delay: 22 }] },
    { title: 'Ember Vigil', groups: [{ type: 'monk', count: 5, interval: 3.2, delay: 0 }, { type: 'imp', count: 14, interval: 0.45, delay: 4 }, { type: 'brute', count: 6, interval: 2.2, delay: 10 }, { type: 'moth', count: 3, interval: 4, delay: 14 }] },
    { title: 'Storm Front', groups: [{ type: 'fox', count: 8, interval: 0.55, delay: 0 }, { type: 'wisp', count: 16, interval: 0.33, delay: 6 }, { type: 'kappa', count: 5, interval: 2, delay: 14 }] },
    { title: 'Blood Moon', groups: [{ type: 'shade', count: 10, interval: 1, delay: 0 }, { type: 'brute', count: 8, interval: 1.8, delay: 6 }, { type: 'splitter', count: 8, interval: 1.3, delay: 12 }, { type: 'moth', count: 2, interval: 3, delay: 16 }] },
    { title: 'Rift Chorus', groups: [{ type: 'monk', count: 4, interval: 3.2, delay: 0 }, { type: 'kappa', count: 6, interval: 2, delay: 5 }, { type: 'wisp', count: 16, interval: 0.3, delay: 12 }, { type: 'imp', count: 14, interval: 0.4, delay: 20 }] },
    { title: 'Hollow Shore', groups: [{ type: 'brute', count: 10, interval: 1.7, delay: 0 }, { type: 'shade', count: 10, interval: 1, delay: 6 }, { type: 'fox', count: 6, interval: 0.6, delay: 14 }, { type: 'splitter', count: 8, interval: 1.3, delay: 18 }] },
    { title: 'Dusk Legion', groups: [{ type: 'kappa', count: 8, interval: 1.8, delay: 0 }, { type: 'moth', count: 4, interval: 3, delay: 6 }, { type: 'shade', count: 8, interval: 1, delay: 12 }, { type: 'imp', count: 16, interval: 0.38, delay: 20 }] },
    { title: 'Relentless', groups: [{ type: 'fox', count: 10, interval: 0.5, delay: 0 }, { type: 'brute', count: 10, interval: 1.6, delay: 5 }, { type: 'monk', count: 4, interval: 3, delay: 10 }, { type: 'wisp', count: 20, interval: 0.28, delay: 18 }] },
    { title: 'Eclipse Road', groups: [{ type: 'splitter', count: 10, interval: 1.2, delay: 0 }, { type: 'shade', count: 12, interval: 0.9, delay: 4 }, { type: 'kappa', count: 6, interval: 1.8, delay: 14 }, { type: 'moth', count: 4, interval: 2.8, delay: 18 }] },
    { title: 'Vanguard Falls', groups: [{ type: 'brute', count: 8, interval: 1.5, delay: 0 }, { type: 'wisp', count: 20, interval: 0.28, delay: 4 }, { type: 'fox', count: 8, interval: 0.5, delay: 10 }, { type: 'shade', count: 10, interval: 0.9, delay: 18 }, { type: 'monk', count: 4, interval: 3, delay: 24 }] },
    { title: 'The Rift Sovereign', boss: 'sovereign', groups: [{ type: 'sovereign', count: 1, interval: 1, delay: 4 }, { type: 'shade', count: 6, interval: 1.2, delay: 11 }, { type: 'monk', count: 3, interval: 3.5, delay: 17 }, { type: 'brute', count: 4, interval: 2.4, delay: 23 }, { type: 'wisp', count: 10, interval: 0.4, delay: 29 }] }
  ];
  SV.FINAL_WAVE = SV.WAVES.length;

  /* The campaign curve is the old 15-wave curve stretched over 30 waves (x = 0.593 per wave),
     so wave 30 lands near 6.5x base HP, about 30% above the old finale. */
  SV.hpWaveMult = function (wave) {
    if (wave <= SV.FINAL_WAVE) {
      const m = (wave - 1) * 0.593;
      return 1 + 0.13 * m + 0.011 * m * m;
    }
    const capMult = SV.hpWaveMult(SV.FINAL_WAVE);
    return capMult * (1 + 0.10 * (wave - SV.FINAL_WAVE));
  };
  SV.speedWaveMult = function (wave) {
    let m = 1 + 0.0037 * Math.min(wave - 1, SV.FINAL_WAVE - 1);
    if (wave > SV.FINAL_WAVE) m = Math.min(1.5, m * (1 + 0.004 * (wave - SV.FINAL_WAVE)));
    return m;
  };
  /* Endless gold rises with endless HP so the economy keeps pace */
  SV.endlessGoldMult = function (wave) {
    return wave > SV.FINAL_WAVE ? 1 + 0.06 * (wave - SV.FINAL_WAVE) : 1;
  };

  SV.getWave = function (wave) {
    if (wave <= SV.WAVES.length) return SV.WAVES[wave - 1];
    /* Endless composite waves */
    const extra = wave - SV.WAVES.length;
    const groups = [];
    const push = (type, count, interval, delay) => groups.push({ type, count, interval, delay });
    const countMult = Math.min(1 + 0.03 * extra, 2.5);
    push('imp', Math.round(10 * countMult), 0.45, 0);
    push('wisp', Math.round(10 * countMult), 0.33, 3 + (extra % 3));
    push('brute', Math.round(5 * countMult), 1.9, 8 + (extra % 2));
    push('shade', Math.round(6 * countMult), 1.0, 12);
    push('splitter', Math.round(4 * countMult), 1.4, 16 + (extra % 4));
    push('monk', Math.round(2 * countMult), 3.2, 20);
    // Rotate a new contingent into each endless wave.
    const [baseType, type] = [['shade','moth'], ['imp','fox'], ['brute','kappa']][extra % 3];
    const source = groups.find(g => g.type === baseType);
    const count = Math.ceil(source.count / 3);
    source.count -= count;
    push(type, count, source.interval * 1.5, source.delay + source.interval / 2);
    const bossCycle = extra % 5;
    const bossType = bossCycle === 0 ? 'sovereign' : bossCycle === 2 ? 'serpent' : bossCycle === 4 ? 'oni_lord' : null;
    if (bossType) groups.unshift({ type: bossType, count: 1 + Math.floor(extra / 10), interval: 2.2, delay: 4, endlessBoss: 1 + extra * 0.06 });
    return { title: 'Endless Rift ' + extra, groups, endless: true };
  };
})();
