/* Spirit Vanguard — game rules, combat, economy, abilities & waves */
(function () {
  'use strict';
  const SV = window.SV, C = SV.CELL, W = SV.W, H = SV.H, TAU = SV.TAU;
  const rand = (a, b) => a + Math.random() * (b - a);

  class Game {
    constructor(canvas, cb) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.cb = cb || {};
      SV.World.buildBackground();
      this.state = 'menu';
      this.difficulty = 'vanguard';
      this.speed = 1;
      this.renderTime = 0;
      this.resetWorld('vanguard');
      this.state = 'menu';
      this.phase = 'menu';
    }

    resetWorld(diffId) {
      const diff = SV.DIFFICULTIES[diffId] || SV.DIFFICULTIES.vanguard;
      this.diffId = diff.id;
      this.time = 0;
      this.wave = 0;
      this.waveActive = false;
      this.phase = 'prep';
      this.prepTimer = 24; this.prepTotal = 24;
      this.lives = diff.lives; this.gold = diff.gold;
      this.spirit = SV.STARTING_SPIRIT; this.maxSpirit = SV.MAX_SPIRIT;
      this.departures=[];
      this.report={bosses:0,arts:0,upgrades:0,damage:{}};
      this.kills = 0; this.leaks = 0; this.goldEarned = 0; this.towersBuilt = 0; this.damageDealt = 0;
      this.towers = []; this.enemies = []; this.projectiles = []; this.zones = []; this.robots = [];
      this.effects = []; this.particles = []; this.texts = [];
      this.occupied = new Map();
      this.bossRef = null;
      this.spawnQueue = []; this.waveTime = 0; this.waveTotalSpawn = 0; this.waveSpawned = 0;
      this.nextId = 1;
      this.endlessMode = false;
      this.buildMode = null; this.artMode = null; this.selectedTower = null;
      this.mouse = { x: -99, y: -99, inField: false, cell: null };
      this.banner = null;
      this.flashRed = 0; this.flashWhite = 0; this.shake = 0;
      this.currentWaveTitle = '';
      this.bossWarned = false;
      this.ambient = { t: 0 };
    }

    startRun(diffId) {
      this.resetWorld(diffId || this.diffId);
      const charm=SV.charms[SV.settings.charm]||SV.charms[0];
      this.gold+=charm.gold||0;
      this.lives+=charm.lives||0;
      this.spirit+=charm.spirit||0;
      this.startLives=this.lives;
      this.state = 'playing';
      this.speed = 1;
      SV.Audio.setIntensity(1);
      this.showBanner('HOLD THE LINE', 'Defend ' + SV.map.name, 2.6, 'wave');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    continueEndless() {
      if (this.state !== 'victory') return;
      this.state = 'playing';
      this.endlessMode = true;
      this.phase = 'intermission';
      this.waveActive = false;
      this.prepTotal = 14; this.prepTimer = 14;
      this.banner = null;
      this.enemies = []; this.projectiles = []; this.spawnQueue = []; this.robots = [];
      SV.Audio.setIntensity(1);
      this.showBanner('ENDLESS RIFT', 'The Rift does not sleep...', 2.6, 'wave');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    /* ---------------- helpers ---------------- */
    key(c, r) { return c + ',' + r; }
    towerStats(t) { return t.specialty || SV.TOWERS[t.order].levels[t.lvl - 1]; }
    towerAt(c, r) { return this.occupied.get(this.key(c, r)) || null; }
    inField(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }

    showBanner(text, sub, dur, kind) {
      this.banner = { text, sub: sub || '', until: this.time + (dur || 2.2), dur: dur || 2.2, kind: kind || 'wave' };
    }

    addText(x, y, text, color, opts) {
      opts = opts || {};
      if(opts.towerId)this.texts=this.texts.filter(label=>label.towerId!==opts.towerId);
      if (this.texts.length > 70) this.texts.shift();
      const life = opts.life || 0.65;
      this.texts.push({ x, y, towerId:opts.towerId, text: String(text), color: color || '#fff', size: opts.size || 10, life, maxLife: life, vy: opts.vy || 20, vx: opts.vx || rand(-6, 6) });
    }

    addParticles(x, y, n, colors, speed, life, opts) {
      opts = opts || {};
      if(!SV.settings.particles) return;
      if (this.particles.length > 620) this.particles.splice(0, 120);
      for (let i = 0; i < n; i++) {
        const a = opts.ang != null ? opts.ang + rand(-(opts.spread || 0.5), opts.spread || 0.5) : rand(0, TAU);
        const sp = rand(speed * 0.35, speed);
        const lf = life * rand(0.55, 1.1);
        this.particles.push({
          x: x + rand(-2, 2), y: y + rand(-2, 2), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (opts.up || 0),
          life: lf, maxLife: lf, size: opts.size || (Math.random() < 0.3 ? 2 : 1),
          color: colors[(Math.random() * colors.length) | 0], drag: opts.drag == null ? 0.94 : opts.drag,
          grav: opts.grav == null ? 24 : opts.grav
        });
      }
    }

    addRing(x, y, r0, r1, life, color, opts) {
      opts = opts || {};
      this.effects.push({ kind: 'ring', x, y, r0, r1, life, maxLife: life, color, width: opts.width || 1.5, fill: opts.fill || 0 });
    }

    /* ---------------- placement & selection ---------------- */
    towerAtCell(c, r) { return this.towerAt(c, r); }

    selectBuild(order) {
      if (this.state !== 'playing') return;
      if (!SV.TOWERS[order]) return;
      if (this.gold < SV.TOWERS[order].cost) { this.notify('Not enough gold for ' + SV.TOWERS[order].short, 'error'); SV.Audio.sfx('error'); return; }
      this.buildMode = this.buildMode === order ? null : order;
      this.artMode = null; this.selectedTower = null;
      SV.Audio.sfx('select');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    beginArt(id) {
      if (this.state !== 'playing' || !SV.ARTS[id]) return;
      if (this.spirit < SV.ARTS[id].cost) { this.notify('Not enough Spirit for ' + SV.ARTS[id].name, 'error'); SV.Audio.sfx('error'); return; }
      this.artMode = this.artMode === id ? null : id;
      this.buildMode = null; this.selectedTower = null;
      SV.Audio.sfx('select');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    cancelModes() {
      if (this.buildMode || this.artMode || this.selectedTower) {
        this.buildMode = null; this.artMode = null; this.selectedTower = null;
        SV.Audio.sfx('click');
        if (this.cb.onModeChange) this.cb.onModeChange();
      }
    }

    selectTower(t) {
      this.selectedTower = t; this.buildMode = null; this.artMode = null;
      SV.Audio.sfx('select');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    notify(msg, type) {
      if (this.cb.onToast) this.cb.onToast(msg, type || 'info');
    }

    tryPlace(order, c, r) {
      const def = SV.TOWERS[order];
      if (!SV.isBuildable(c, r)) { this.notify('Cannot build there', 'error'); SV.Audio.sfx('error'); this.addRing((c + 0.5) * C, (r + 0.5) * C, 8, 10, 0.2, '#ff5d6c'); return null; }
      if (this.occupied.has(this.key(c, r))) { this.notify('Tile occupied', 'error'); SV.Audio.sfx('error'); return null; }
      if (this.gold < def.cost) { this.notify('Not enough gold', 'error'); SV.Audio.sfx('error'); return null; }
      this.gold -= def.cost;
      const t = {
        id: this.nextId++, order, col: c, row: r, x: c * C + C / 2, y: r * C + C / 2, lvl: 1,
        cooldown: 0, angle: order === 'ember' ? Math.PI / 2 : 0, targetMode: def.defaultTarget,
        attackCount: 0, fireAnim: 0, totalSpent: def.cost, kills: 0, damage: 0, target: null
      };
      this.towers.push(t); this.occupied.set(this.key(c, r), t); this.towersBuilt++;
      this.addRing(t.x, t.y + 2, 4, 18, 0.35, def.color || '#9fe8d8');
      this.addParticles(t.x, t.y + 2, 10, ['#d9c7a3', '#8a6848', '#fff3c4'], 42, 0.5, { grav: 60 });
      this.addText(t.x, t.y - 12, def.short + ' READY', '#d6fff9', { towerId:t.id,size: 8, life: 0.75 });
      SV.Audio.sfx('place');
      if (this.cb.onTowerPlaced) this.cb.onTowerPlaced(t);
      return t;
    }

    upgradeSelected(branch) {
      const t = this.selectedTower; if (!t || this.state !== 'playing') return;
      if (t.lvl >= 3) { this.notify('Already at max rank', 'info'); SV.Audio.sfx('error'); return; }
      const def = SV.TOWERS[t.order]; const cost = def.upgradeCosts[t.lvl - 1];
      if (this.gold < cost) { this.notify('Need ' + cost + ' gold to rank up', 'error'); SV.Audio.sfx('error'); return; }
      if(t.lvl===2) {
        if(branch!==0 && branch!==1){
          if(this.cb.choosePath)this.cb.choosePath(t,cost);
          return;
        }
        const [title,,changes]=SV.paths[t.order][branch];
        t.branch=branch;
        t.specialty={...def.levels[2],...changes,title};
      }
      this.report.upgrades++;
      this.gold -= cost; t.lvl++; t.totalSpent += cost;
      const st = this.towerStats(t);
      this.addRing(t.x, t.y + 1, 5, 24, 0.45, '#ffe066', { width: 2 });
      this.addText(t.x, t.y - 16, 'RANK ' + t.lvl + ' — ' + st.title, '#ffe066', { towerId:t.id,size: 9, life: 1.0 });
      this.addParticles(t.x, t.y, 16, ['#ffe066', '#fff3c4', def.color || '#9fe8d8'], 55, 0.7, { up: 20 });
      SV.Audio.sfx('upgrade');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    sellSelected() {
      const t = this.selectedTower; if (!t || this.state !== 'playing') return;
      const refund = Math.floor(t.totalSpent * 7 / 10);
      this.gold += refund;
      this.occupied.delete(this.key(t.col, t.row));
      this.towers = this.towers.filter((x) => x !== t);
      this.selectedTower = null;
      this.addRing(t.x, t.y + 1, 4, 15, 0.3, '#ffd166');
      this.addText(t.x, t.y - 10, '+' + refund + 'g', '#ffd166', { size: 10, life: 0.8 });
      this.addParticles(t.x, t.y, 12, ['#ffd166', '#c7bba8', '#f4efe2'], 45, 0.55, { up: 12 });
      SV.Audio.sfx('sell');
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    cycleTarget() {
      const t = this.selectedTower; if (!t || this.state !== 'playing') return;
      if (t.order === 'shrine') { this.notify('Shrine auras need no target — they boost nearby attack damage only', 'info'); return; }
      if (t.order === 'mechanic') { this.notify('Workshops deploy mines automatically — no target needed', 'info'); return; }
      const i = SV.TARGET_MODES.findIndex((m) => m.id === t.targetMode);
      t.targetMode = SV.TARGET_MODES[(i + 1) % SV.TARGET_MODES.length].id;
      SV.Audio.sfx('click');
      this.addText(t.x, t.y - 18, 'TARGET: ' + this.targetName(t.targetMode).toUpperCase(), '#bff8ff', { size: 8, life: 0.8 });
      if (this.cb.onModeChange) this.cb.onModeChange();
    }
    targetName(id) { const m = SV.TARGET_MODES.find((x) => x.id === id); return m ? m.name : 'First'; }

    /* ---------------- pointer / input ---------------- */
    onMouseMove(x, y) {
      this.mouse.x = x; this.mouse.y = y;
      this.mouse.inField = this.inField(x, y);
      this.mouse.cell = this.mouse.inField ? { c: Math.floor(x / C), r: Math.floor(y / C) } : null;
    }

    onPointerDown(x, y, button) {
      if (this.state !== 'playing') return;
      if (button === 2) { this.cancelModes(); return; }
      this.onMouseMove(x, y);
      if (!this.mouse.inField) return;
      const c = Math.floor(x / C), r = Math.floor(y / C);
      if (this.artMode) {
        const id = this.artMode, info = SV.ARTS[id];
        if (this.spirit < info.cost) { this.notify('Not enough Spirit', 'error'); SV.Audio.sfx('error'); this.artMode = null; if (this.cb.onModeChange) this.cb.onModeChange(); return; }
        this.artMode = null;
        this.castArt(id, SV.clamp(x, 5, W - 5), SV.clamp(y, 5, H - 5));
        if (this.cb.onModeChange) this.cb.onModeChange();
        return;
      }
      if (this.buildMode) {
        const existing = this.towerAt(c, r);
        if (existing) { this.selectTower(existing); return; }
        this.tryPlace(this.buildMode, c, r);
        return;
      }
      const t = this.towerAt(c, r);
      if (t) this.selectTower(t); else { this.selectedTower = null; if (this.cb.onModeChange) this.cb.onModeChange(); }
    }

    /* ---------------- arts ---------------- */
    castArt(id, x, y) {
      const info = SV.ARTS[id]; if (!info || this.spirit < info.cost) return false;
      this.report.arts++;
      this.spirit -= info.cost;
      const wave = Math.max(1, this.wave), r = info.radius;
      this.shake = Math.max(this.shake, id === 'star' ? 9 : id === 'ember' ? 6 : 3.5);
      if (id === 'gale') {
        this.zones.push({ kind: 'cyclone', x, y, r, until: this.time + 4.0, nextTick: this.time + 0.22, tick: 0.35, dmg: 8 + wave * 2.2, color: info.color, spin: 0 });
        this.addRing(x, y, 6, r + 10, 0.45, info.color, { width: 2 });
        this.addParticles(x, y, 24, ['#d6fff9', '#55f2dc', '#2aa9d6'], 65, 1.0, { grav: -12 });
        SV.Audio.sfx('artGale');
      } else if (id === 'ember') {
        const dmg = 75 + wave * 18, burn = 15 + wave * 4.5;
        this.enemies.slice().forEach((e) => {
          if (e.dead) return;
          if (SV.dist(e.x, e.y, x, y) <= r + e.radius) {
            this.damageEnemy(e, dmg, 'true', { color: '#ffd166', size: 13 });
            if (!e.dead) this.applyBurn(e, burn, 4.0, null);
          }
        });
        this.zones.push({ kind: 'scorch', x, y, r: r * 0.8, until: this.time + 3.5, nextTick: this.time + 0.45, tick: 0.5, dmg: 5 + wave * 1.4, color: '#ff9a3d' });
        this.effects.push({ kind: 'slash', x, y, y0: y, ang: -0.6, range: r + 10, arc: 5.2, life: 0.38, maxLife: 0.38, color: '#ff9a3d', color2: '#fff3c4', big: true });
        this.effects.push({ kind: 'slash', x, y, ang: 2.3, range: r + 4, arc: 4.0, life: 0.3, maxLife: 0.3, color: '#ffd166', color2: '#ffffff', big: true });
        this.effects.push({ kind: 'pillar', x, y: y, h: 110, w: 20, life: 0.42, maxLife: 0.42, color: '#ff9a3d', core: '#fff3c4' });
        this.addRing(x, y, 8, r + 14, 0.5, '#ffd166', { width: 2.5 });
        this.addParticles(x, y, 34, ['#fff3c4', '#ffd166', '#ff9a3d', '#ff5d3a'], 95, 0.9, { grav: 30, up: 20 });
        SV.Audio.sfx('artEmber'); SV.Audio.sfx('fire');
      } else if (id === 'hex') {
        const castDmg = 30 + wave * 8;
        this.enemies.slice().forEach((e) => {
          if (e.dead) return;
          if (SV.dist(e.x, e.y, x, y) <= r + e.radius) {
            this.damageEnemy(e, castDmg, 'true', { color: '#e6ccff', size: 11 });
            if (!e.dead) this.applyStun(e, 1.3);
          }
        });
        this.zones.push({ kind: 'domain', x, y, r, until: this.time + 5.0, nextTick: this.time + 0.5, tick: 0.5, dmg: 8 + wave * 2.2, color: info.color });
        this.addRing(x, y, 6, r + 12, 0.55, '#b77bff', { width: 2.5 });
        this.addRing(x, y, 4, r, 0.4, '#ff6ad5', { width: 1.5 });
        this.addParticles(x, y, 28, ['#f2e6ff', '#b77bff', '#6d3ad6', '#ff6ad5'], 70, 1.2, { grav: -8 });
        SV.Audio.sfx('artHex');
      } else if (id === 'star') {
        const dmg = 180 + wave * 46;
        this.enemies.slice().forEach((e) => {
          if (e.dead) return;
          if (SV.dist(e.x, e.y, x, y) <= r + e.radius) {
            this.damageEnemy(e, dmg, 'true', { color: '#fff3c4', size: 15 });
            if (!e.dead) this.applyStun(e, 1.8);
            this.addParticles(e.x, e.y, 8, ['#fff8d6', '#ffe066', '#6ff3ff'], 90, 0.6, { grav: 0 });
          }
        });
        this.effects.push({ kind: 'pillar', x, y, h: 160, w: 30, life: 0.6, maxLife: 0.6, color: '#ffd23f', core: '#ffffff' });
        this.addRing(x, y, 8, r + 22, 0.6, '#ffe066', { width: 3 });
        this.addRing(x, y, 2, r + 8, 0.4, '#6ff3ff', { width: 2 });
        this.addParticles(x, y, 40, ['#ffffff', '#ffe066', '#ffb347', '#6ff3ff'], 125, 1.1, { grav: 12 });
        this.flashWhite = Math.max(this.flashWhite, 0.5);
        SV.Audio.sfx('artStar'); SV.Audio.sfx('boom');
      }
      return true;
    }

    /* ---------------- status effects ---------------- */
    applyBurn(e, dps, dur, tower) {
      if (e.dead) return;
      const wasBurning = e.burnUntil > this.time && e.burnDps > 0;
      if (dps >= e.burnDps || !wasBurning) {
        e.burnDps = Math.max(dps, wasBurning ? e.burnDps : 0);
        e.burnUntil = this.time + dur;
        if (!wasBurning) e.burnTick = 0; // fresh burn only; keep phase on refresh
        e.burnTower = tower;
      } else e.burnUntil = Math.max(e.burnUntil, this.time + dur * 0.5);
    }
    applySlow(e, pct, dur) {
      if (e.dead) return;
      const eff = pct * (1 - (e.def.slowResist || 0));
      if (eff <= 0.01) return;
      if (e.slowUntil <= this.time || eff >= e.slowPct) { e.slowPct = eff; e.slowUntil = this.time + dur; }
    }
    applyStun(e, dur) {
      if (e.dead) return;
      const eff = dur * (e.boss ? 0.4 : 1);
      e.stunUntil = Math.max(e.stunUntil, this.time + eff);
    }
    applyMark(e, pct, dur) {
      if (e.dead) return;
      if (e.markUntil <= this.time) e.markPct = 0;
      e.markPct = Math.max(e.markPct, pct); e.markUntil = this.time + dur;
    }
    applyLasso(e, dur) {
      if (e.dead || e.boss) return;
      e.stunUntil = Math.max(e.stunUntil, this.time + dur);
    }

    /* ---------------- damage / death ---------------- */
    damageEnemy(e, amount, type, opts) {
      opts = opts || {};
      if (!e || e.dead) return 0;
      if (e.shieldUntil > this.time) {
        if (opts.text !== false && !opts.silent) this.addText(e.x + rand(-4, 4), e.y - 22, 'WARDED', '#d6b8ff', { size: 9, life: 0.45 });
        return 0;
      }
      let amt = amount;
      if (e.markUntil > this.time) amt *= 1 + e.markPct;
      if (type === 'phys') amt = Math.max(amt * 0.15, amt - e.armor);
      else if (type === 'spirit') amt *= 1 - e.spiritResist;
      const final = Math.max(1, Math.round(amt));
      const dealt=Math.min(final,e.hp);
      e.hp -= final; e.hitFlash = 0.085;
      if(opts.tower){
        opts.tower.damage+=dealt;
        const ledger=this.report.damage, key=opts.tower.order;
        ledger[key]=(ledger[key]||0)+dealt;
      }
      this.damageDealt+=dealt;
      if (opts.text !== false && !opts.silent) {
        const col = opts.color || (type === 'spirit' ? '#dbc6ff' : type === 'fire' ? '#ffb347' : '#ffffff');
        this.addText(e.x + rand(-5, 5), e.y - 13 - (e.boss ? 15 : 0) - (opts.lift || 0), opts.label || final, col, { size: opts.size || 10, life: opts.life || 0.55 });
      }
      if (e.hp <= 0) this.killEnemy(e, opts);
      else if (e.type === 'sovereign') this.checkSovereignPhase(e);
      else if (e.hp <= e.maxHp / 2 && !e.wounded && (e.def.sprint || e.def.shell)) {
        // A monk can restore health, but the threshold only triggers once.
        e.wounded = true;
        const shell = e.def.shell, color = shell ? '#92ffd1' : '#ffbd55';
        if (shell) e.armor = 0;
        else e.speed *= e.def.sprint;
        this.addText(e.x, e.y - 18, shell ? 'CRACK!' : 'SPRINT!', color, {size: 9, life: 0.65});
        this.addParticles(e.x, e.y - 6, 7, [color, '#fff6cd'], 36, 0.4, {grav: 45});
      }
      return final;
    }

    checkSovereignPhase(e) {
      if (e.dead) return;
      const ratio = e.hp / e.maxHp, marks = [0.66, 0.33];
      while (e.phase < 2 && ratio <= marks[e.phase] && e.hp > 0) {
        const idx = e.phase++;
        e.shieldUntil = this.time + 2.0;
        if (idx === 1) e.enraged = true;
        const count = idx === 0 ? 3 : 4, stype = idx === 0 ? 'shade' : 'wisp';
        for (let i = 0; i < count; i++) this.spawnEnemy(stype, { dist: Math.max(1, e.dist - 10 - i * 7), isSummon: true });
        this.addRing(e.x, e.y - 4, 10, 74, 0.65, idx === 0 ? '#b77bff' : '#ff4d7a', { width: 3 });
        this.addParticles(e.x, e.y - 10, 30, ['#b77bff', '#ff6ad5', '#f2e6ff', '#6ff3ff'], 85, 1.0, { grav: 0 });
        this.addText(e.x, e.y - 34, idx === 0 ? 'RIFT WARD!' : 'ENRAGED!', idx === 0 ? '#d9b8ff' : '#ff7a9c', { size: 13, life: 1.3, vy: 10 });
        this.shake = Math.max(this.shake, 8);
        SV.Audio.sfx('boss');
      }
    }

    killEnemy(e, opts) {
      if (e.dead) return;
      e.dead = true;
      const wasBoss = e.boss;
      if(wasBoss)this.report.bosses++;
      if(SV.settings.particles){
        if(this.departures.length>=24)this.departures.shift();
        this.departures.push({id:e.id,type:e.type,boss:e.boss,x:e.x,y:e.y,facing:e.facing,
          heavy:e.def.armor>0,start:this.time,duration:e.boss ? .8 : .38});
      }
      this.kills++;
      if (opts && opts.tower) opts.tower.kills++;
      const inc = SV.DIFFICULTIES[this.diffId].income;
      const reward = Math.max(1, Math.round(e.gold * (1 + 0.03 * Math.max(0, this.wave - 1)) * inc * SV.endlessGoldMult(this.wave) * Math.pow(e.rewardMult || 1, 0.5)));
      this.gold += reward; this.goldEarned += reward;
      this.spirit = Math.min(this.maxSpirit, this.spirit + (wasBoss ? this.maxSpirit : e.type === 'mite' ? 0.6 : 1.8));
      this.addText(e.x, e.y - (wasBoss ? 26 : 16), '+' + reward, '#ffd166', { size: wasBoss ? 14 : 10, life: wasBoss ? 1.3 : 0.65, vy: 18 });
      const pal = this.enemyBurstPalette(e.type);
      this.addParticles(e.x, e.y - 5, wasBoss ? 55 : e.type === 'mite' ? 5 : 12, pal, wasBoss ? 130 : 62, wasBoss ? 1.3 : 0.55, { up: 18, grav: 55 });
      if (wasBoss) {
        this.addRing(e.x, e.y, 8, 85, 0.75, '#ffd166', { width: 3 });
        this.addRing(e.x, e.y, 4, 55, 0.5, e.type === 'sovereign' ? '#b77bff' : '#ff8a3d', { width: 2 });
        this.shake = Math.max(this.shake, 10); this.flashWhite = Math.max(this.flashWhite, 0.3);
        if (this.bossRef === e) this.bossRef = this.enemies.find(a=>a.boss&&!a.dead)||null;
        SV.Audio.sfx('boom');
      } else SV.Audio.enemyDown(e.type);
      if (e.splitInto && e.splitCount && !e.isSplit) {
        for (let i = 0; i < e.splitCount; i++) {
          const d = SV.clamp(e.dist + (i === 0 ? -4 : 4), 1, SV.PATH.total - 4);
          this.spawnEnemy(e.splitInto, { dist: d, hpOverride: Math.max(12, e.maxHp * 0.3), isSplit: true });
        }
        this.addParticles(e.x, e.y - 4, 10, ['#b8ff8a', '#5bd36a', '#b06cff'], 55, 0.5, { up: 10 });
      }
      if (e.def.slimeOnDeath) {
        let nearest = null, nd = Infinity;
        for (const tw of this.towers) {
          const d2 = SV.dist2(tw.x, tw.y, e.x, e.y);
          if (d2 < nd) { nd = d2; nearest = tw; }
        }
        if (nearest && nd <= 70 * 70) {
          nearest.slimedUntil = this.time + 3;
          this.addText(nearest.x, nearest.y - 20, 'SLIMED!', '#b8ff8a', { size: 8, life: 0.6 });
          this.addParticles(nearest.x, nearest.y - 4, 8, ['#b8ff8a', '#5bd36a'], 40, 0.4, { grav: 10 });
        }
      }
    }

    enemyBurstPalette(type) {
      const map = {
        imp: ['#ff7a5c', '#d94b3d', '#ffd166', '#3a2a4f'], mite: ['#ff7a5c', '#d94b3d', '#ffd166'],
        wisp: ['#d6fbff', '#58e6ff', '#2f9fdc'], brute: ['#aebbd0', '#7d8aa0', '#e0aa4a', '#b23a3a'],
        shade: ['#8f5cff', '#5a4596', '#6ff3ff'], splitter: ['#b8ff8a', '#5bd36a', '#b06cff'],
        fox: ['#ff7524', '#ffcd56', '#fff6ce'], kappa: ['#118574', '#87efae', '#ffd166'],
        moth: ['#a56cff', '#ff86bd', '#a8ffff'],
        monk: ['#ffd166', '#e09a3a', '#fff3c4'], oni_lord: ['#ffd166', '#ee6a55', '#c33d3d', '#f2efe6'],
        serpent: ['#d8fbff', '#8fe1ff', '#3a8fd0', '#ffd166'], sovereign: ['#b44bff', '#7df5ff', '#ffd166', '#ff4d7a', '#f2e6d0']
      };
      return map[type] || ['#fff'];
    }

    leakEnemy(e) {
      if (e.dead) return;
      e.dead = true; this.leaks++;
      if(this.bossRef===e)this.bossRef=this.enemies.find(a=>a.boss&&!a.dead)||null;
      this.lives = Math.max(0, this.lives - e.leak);
      this.flashRed = Math.max(this.flashRed, 0.8);
      this.shake = Math.max(this.shake, e.boss ? 10 : 5.5);
      this.addText(W - 10, e.y - 16, '-' + e.leak, '#ff5d6c', { size: e.boss ? 16 : 13, life: 1.0, vx: -18 });
      this.addParticles(W - 6, e.y, 14, ['#ff5d6c', '#ffb3a8', '#ffe066'], 70, 0.6, { up: 20 });
      SV.Audio.sfx('leak');
      if (this.lives <= 0) this.triggerDefeat();
    }

    triggerVictory() {
      if (this.state !== 'playing') return;
      this.state = 'victory'; this.waveActive = false; this.phase = 'won';
      this.buildMode = null; this.artMode = null; this.selectedTower = null;
      SV.Audio.setIntensity(0); SV.Audio.sfx('victory');
      if (this.cb.onGameEnd) this.cb.onGameEnd({ win: true, wave: this.wave, kills: this.kills, goldEarned: this.goldEarned, time: this.time, difficulty: this.diffId, leaks: this.leaks, endless: false });
    }

    triggerDefeat() {
      if (this.state !== 'playing') return;
      this.state = 'defeat'; this.waveActive = false; this.phase = 'lost';
      this.buildMode = null; this.artMode = null; this.selectedTower = null;
      SV.Audio.setIntensity(0); SV.Audio.sfx('defeat');
      if (this.cb.onGameEnd) this.cb.onGameEnd({ win: false, wave: this.wave, kills: this.kills, goldEarned: this.goldEarned, time: this.time, difficulty: this.diffId, leaks: this.leaks, endless: this.endlessMode });
    }

    /* ---------------- wave flow ---------------- */
    callNextWave() {
      if (this.state !== 'playing') return;
      if (this.phase !== 'prep' && this.phase !== 'intermission') return;
      const early = Math.max(0, Math.min(10, Math.floor(this.prepTimer / 2)));
      if (early > 0) {
        this.gold += early; this.goldEarned += early;
        this.notify('Early call bonus: +' + early + ' gold', 'gold');
        this.addText(240, 96, '+' + early + ' EARLY BONUS', '#ffd166', { size: 11, life: 1.0 });
      }
      this.startWave(this.wave + 1);
    }

    startWave(n) {
      this.wave = n; this.waveActive = true; this.phase = 'wave';
      this.waveTime = 0; this.waveSpawned = 0;
      const wd = SV.getWave(n); this.currentWaveTitle = wd.title;
      const q = [];
      wd.groups.forEach((g) => { for (let i = 0; i < g.count; i++) q.push({ time: g.delay + i * g.interval, type: g.type, mult: g.endlessBoss || 1 }); });
      q.sort((a, b) => a.time - b.time);
      this.spawnQueue = q; this.waveTotalSpawn = q.length;
      const hasBoss = wd.groups.some((g) => SV.ENEMIES[g.type].boss);
      this.showBanner('WAVE ' + n + (this.endlessMode || n > SV.FINAL_WAVE ? ' · ENDLESS' : ' / ' + SV.FINAL_WAVE), wd.title, hasBoss ? 2.2 : 1.9, 'wave');
      SV.Audio.sfx('wave');
      SV.Audio.setIntensity(hasBoss ? 2 : 1);
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    onWaveComplete() {
      this.waveActive = false; this.phase = 'intermission'; this.spawnQueue = [];
      const inc = SV.DIFFICULTIES[this.diffId].income;
      const bonus = Math.round((25 + this.wave * 5) * inc * SV.endlessGoldMult(this.wave));
      this.gold += bonus; this.goldEarned += bonus;
      this.addText(240, 84, 'WAVE CLEAR  +' + bonus + ' GOLD', '#ffe066', { size: 13, life: 1.4, vy: 14 });
      SV.Audio.sfx('coin');
      if (this.wave >= SV.FINAL_WAVE && !this.endlessMode) { this.triggerVictory(); return; }
      this.prepTotal = SV.settings.quick?4:16; this.prepTimer = this.prepTotal;
      SV.Audio.setIntensity(1);
      if (this.cb.onWaveClear) this.cb.onWaveClear(this.wave, bonus);
      if (this.cb.onModeChange) this.cb.onModeChange();
    }

    spawnEnemy(type, opts) {
      opts = opts || {};
      const def = SV.ENEMIES[type]; if (!def) return null;
      const wave = Math.max(1, this.wave), diff = SV.DIFFICULTIES[this.diffId];
      let hp;
      if (opts.hpOverride != null) hp = opts.hpOverride;
      else hp = def.hp * SV.hpWaveMult(wave) * diff.hp;
      if (type === 'sovereign' && opts.isSummon) hp = def.hp * SV.hpWaveMult(wave) * diff.hp;
      const mult = opts.mult || 1;
      if (mult > 1) hp *= mult;
      const speed = def.speed * SV.speedWaveMult(wave) * diff.speed;
      const dist = opts.dist != null ? opts.dist : 0;
      const pos = SV.pathPos(dist);
      const e = {
        id: this.nextId++, type, def, name: def.name, hp, maxHp: hp, speed, armor: def.armor || 0,
        spiritResist: def.spiritResist || 0, leak: def.leak || 1, gold: def.gold || 1, radius: def.radius || 5,
        boss: !!def.boss, dist, x: pos.x, y: pos.y, facing: 1, slowPct: 0, slowUntil: 0,
        markUntil: 0, markPct: 0, burnDps: 0, burnUntil: 0, burnTick: 0, burnTower: null,
        stunUntil: 0, buffUntil: 0, shieldUntil: 0, hitFlash: 0, healTimer: 0.5 + Math.random() * 0.5,
        abilityTimer: def.abilityEvery || def.hastePeriod || 999999, ability: def.ability || null, phases: 0, phase: 0, enraged: false, rewardMult: mult,
        dead: false, splitInto: def.splitInto || null, splitCount: def.splitCount || 0, isSplit: !!opts.isSplit,
        isSummon: !!opts.isSummon, wobble: Math.random() * TAU
      };
      this.enemies.push(e);
      if (e.boss && !opts.isSummon) {
        this.bossRef = e;
        this.showBanner('BOSS', def.name.toUpperCase(), 3.0, 'boss');
        SV.Audio.sfx('boss'); this.shake = Math.max(this.shake, 5);
      }
      return e;
    }

    /* ---------------- tower combat ---------------- */
    inTowerRange(t, e, range) {
      const dx = e.x - t.x, dy = e.y - (t.y - 3);
      return dx * dx + dy * dy <= (range + e.radius * 0.7) * (range + e.radius * 0.7);
    }

    /* Shrine Order: strongest nearby aura amplifies attack damage (auras do not stack) */
    auraBoost(t) {
      if (!t || t.order === 'shrine' || t.order === 'mechanic') return 0;
      let best = 0;
      for (const s of this.towers) {
        if (s.order !== 'shrine' || s === t) continue;
        const st = this.towerStats(s);
        if (SV.dist(s.x, s.y - 3, t.x, t.y - 3) <= st.range) best = Math.max(best, st.aura || 0);
      }
      return best;
    }
    auraBoostedCount(s) {
      let n = 0;
      const st = this.towerStats(s);
      for (const t of this.towers) {
        if (this.auraBoost(t) <= 0) continue;
        if (SV.dist(s.x, s.y - 3, t.x, t.y - 3) <= st.range) n++;
      }
      return n;
    }

    findTarget(t, st) {
      let best = null, bestVal = -Infinity, bestD = Infinity;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i]; if (e.dead) continue;
        const dx = e.x - t.x, dy = e.y - (t.y - 3), d2 = dx * dx + dy * dy;
        if (d2 > (st.range + e.radius * 0.7) * (st.range + e.radius * 0.7)) continue;
        let val;
        if (t.targetMode === 'first') val = e.dist * 10000 + Math.min(e.hp, 9999);
        else if (t.targetMode === 'strong') val = e.maxHp * 10000 + (1 - e.hp / e.maxHp) * 1000 + e.dist * 0.01;
        else val = -Math.sqrt(d2) * 10000 + e.dist;
        if (val > bestVal) { bestVal = val; best = e; bestD = d2; }
      }
      return best;
    }

    updateTowers(dt) {
      for (const t of this.towers) {
        const st = this.towerStats(t);
        if (t.fireAnim > 0) t.fireAnim -= dt;
        if (t.order === 'shrine') { t.target = null; t.cooldown = 0; continue; }
        if (t.order === 'mechanic') {
          t.target = null;
          if (t.cooldown > 0) t.cooldown -= dt;
          if (t.cooldown <= 0) { this.spawnRobot(t, st); t.cooldown = st.interval; }
          continue;
        }
        if (t.volleyLeft > 0) {
          t.volleyTimer -= dt;
          if (t.volleyTimer <= 0) {
            if (t.volleyTarget && !t.volleyTarget.dead) { this.fireOutlawShot(t, st, t.volleyTarget); t.volleyLeft--; t.volleyTimer = 0.1; }
            else t.volleyLeft = 0;
          }
        }
        if (t.cooldown > 0) t.cooldown -= dt;
        const target = this.findTarget(t, st);
        t.target = target;
        if (target) {
          t.angle = Math.atan2(target.y - (t.y - 3), target.x - t.x);
          if (t.cooldown <= 0) {
            this.towerAttack(t, st, target); t.swingLength=t.fireAnim; t.swingAngle=t.angle;
            let eff = st.interval;
            if (t.slimedUntil > this.time) eff *= 1.3;
            t.cooldown = Math.max(eff, 0.05);
          }
        } else if (t.cooldown < 0) t.cooldown = 0;
      }
    }

    fireOutlawShot(t, st, target) {
      const dmg = st.dmg * (1 + this.auraBoost(t));
      const shots = st.burst || 1, bmul = shots > 1 ? (st.burstMult || 1) : 1;
      for (let i = 0; i < shots; i++) {
        const spread = shots > 1 ? (i - (shots - 1) / 2) * 5 : 0;
        this.projectiles.push({ kind: 'bullet', x: t.x + 2, y: t.y - 8, target, dmg: dmg * bmul, dmgType: 'phys', speed: 320, tower: t, life: 1.2, spread, vx: 0, vy: 0, trail: [] });
      }
      this.addParticles(t.x + 3, t.y - 8, 3, ['#ffe9a8', '#caa968', '#fff3d6'], 48, 0.25, { ang: t.angle, spread: 0.3, grav: 0 });
      SV.Audio.sfx('shoot');
      t.fireAnim = 0.2;
    }

    spawnRobot(t, st) {
      const dist = SV.PATH.total - 2, pos = SV.pathPos(dist);
      this.robots.push({
        id: this.nextId++, x: pos.x, y: pos.y, dist, speed: st.robotSpeed || 50,
        charges: st.charges || 1, pct: st.pct || 0.16, tower: t, hit: new Set(), dead: false
      });
      this.addRing(t.x, t.y - 2, 4, 16, 0.3, '#caa968', { width: 2 });
      this.addParticles(t.x, t.y - 4, 8, ['#caa968', '#8a6848', '#fff3d6'], 40, 0.4, { grav: 20 });
      SV.Audio.sfx('place');
    }

    updateRobots(dt) {
      if (!this.robots.length) return;
      for (const r of this.robots) {
        if (r.dead) continue;
        r.dist -= r.speed * dt;
        if (r.dist <= 1) { r.dead = true; continue; }
        const pos = SV.pathPos(r.dist);
        r.x = pos.x; r.y = pos.y;
        for (const e of this.enemies) {
          if (e.dead || r.hit.has(e.id)) continue;
          if (SV.dist(e.x, e.y, r.x, r.y) <= e.radius + 5) {
            const dmg = Math.max(1, Math.round(e.hp * (e.boss ? Math.min(r.pct, 0.05) : r.pct)));
            this.damageEnemy(e, dmg, 'true', { tower: r.tower, color: '#ffd9a8', size: 10 });
            r.hit.add(e.id); r.charges--;
            this.addRing(r.x, r.y, 2, 16, 0.3, '#ffb347', { width: 2 });
            this.addParticles(r.x, r.y - 2, 10, ['#ffb347', '#caa968', '#fff3d6'], 55, 0.45, { grav: 20 });
            SV.Audio.sfx('hit');
            if (r.charges <= 0) r.dead = true;
            break;
          }
        }
      }
      if (this.robots.some((r) => r.dead)) this.robots = this.robots.filter((r) => !r.dead);
    }

    towerAttack(t, st, target) {
      const order = t.order; t.fireAnim = order==='hex' ? .28 : .22; t.attackCount++;
      // Shrine Order blessing: strongest nearby aura amplifies all outgoing damage.
      const dmg = st.dmg * (1 + this.auraBoost(t));
      if (order === 'kaze') {
        const inR = this.enemies.filter((e) => !e.dead && e !== target && this.inTowerRange(t, e, st.range));
        inR.sort((a, b) => b.dist - a.dist);
        const targets = [target].concat(inR.slice(0, st.extra || 0));
        while (targets.length < 1 + (st.extra || 0)) targets.push(target);
        targets.forEach((e, i) => {
          this.projectiles.push({ kind: 'shuriken', x: t.x + 2, y: t.y - 7, target: e, dmg: dmg * (i === 0 ? 1 : st.extraMult), dmgType: 'phys', speed: 240, tower: t, life: 1.6, spin: i, vx: 0, vy: 0, trail: [] });
        });
        this.addParticles(t.x + 3, t.y - 7, 2, ['#d6fff9', '#7df3df'], 26, 0.25, { ang: t.angle, spread: 0.4, grav: 0 });
        SV.Audio.sfx('shoot');
      } else if (order === 'ember') {
        const spin = st.spinEvery && t.attackCount % st.spinEvery === 0;
        const ang = Math.atan2(target.y - (t.y - 3), target.x - t.x);
        let hits = [];
        if (spin) {
          hits = this.enemies.filter((e) => !e.dead && this.inTowerRange(t, e, st.range + 2));
          hits.sort((a, b) => SV.dist2(a.x, a.y, t.x, t.y) - SV.dist2(b.x, b.y, t.x, t.y));
        } else {
          hits = this.enemies.filter((e) => {
            if (e.dead || !this.inTowerRange(t, e, st.range)) return false;
            const ea = Math.atan2(e.y - (t.y - 3), e.x - t.x);
            let diff = Math.abs(ea - ang); if (diff > Math.PI) diff = TAU - diff;
            return diff <= 0.9;
          });
          hits.sort((a, b) => SV.dist2(a.x, a.y, target.x, target.y) - SV.dist2(b.x, b.y, target.x, target.y));
          hits = hits.slice(0, st.cleave || 2);
        }
        hits.forEach((e) => {
          this.damageEnemy(e, dmg, 'phys', { tower: t, color: st.burnDps ? '#ffd9a8' : '#fff3d6', size: spin ? 12 : 10 });
          if (!e.dead && st.burnDps) this.applyBurn(e, st.burnDps, st.burnDur, t);
          this.addParticles(e.x, e.y - 4, spin ? 3 : 4, st.burnDps ? ['#ffe066', '#ff9a3d', '#ffffff'] : ['#fff3d6', '#ffd166'], 55, 0.4, { grav: 10 });
          if (!e.dead && st.burnDps && Math.random() < 0.5) this.addText(e.x + rand(-4, 4), e.y - 20, 'BURN', '#ffb347', { size: 7, life: 0.4 });
        });
        this.effects.push({ kind: spin ? 'spin' : 'slash', x: t.x, y: t.y - 4, ang, range: st.range + (spin ? 3 : 0), arc: spin ? TAU : 1.85, life: spin ? 0.34 : 0.2, maxLife: spin ? 0.34 : 0.2, color: st.burnDps ? '#ff9a3d' : '#ffd166', color2: st.burnDps ? '#fff3c4' : '#ffffff', big: spin });
        if (spin) this.addRing(t.x, t.y - 2, 6, st.range + 4, 0.32, '#ffb347', { width: 2 });
        t.fireAnim = spin ? 0.3 : 0.2;
        SV.Audio.sfx('slash');
        if (st.burnDps && Math.random() < 0.35) SV.Audio.sfx('fire');
      } else if (order === 'hex') {
        this.projectiles.push({ kind: 'hexorb', x: t.x + 2, y: t.y - 7, target, lastTX: target.x, lastTY: target.y - 3, dmg: dmg, tower: t, speed: 128, life: 4, stats: st, spin: Math.random() * TAU, trail: [] });
        this.addParticles(t.x + 3, t.y - 8, 4, ['#f2e6ff', '#b77bff', '#6d3ad6'], 30, 0.4, { grav: -6 });
        SV.Audio.sfx('hex');
      } else if (order === 'star') {
        t.fireAnim = 0.22;
        if (st.every && t.attackCount % st.every === 0) {
          const ox = t.x, oy = t.y - 7, ang = Math.atan2(target.y - (t.y - 3) - 2, target.x - t.x);
          const range = st.specialRange || st.range, width = st.specialW || 8;
          const dx = Math.cos(ang), dy = Math.sin(ang);
          const list = this.enemies.filter((e) => !e.dead);
          let count = 0;
          list.forEach((e) => {
            const rx = e.x - ox, ry = e.y - oy;
            const proj = rx * dx + ry * dy, perp = Math.abs(rx * dy - ry * dx);
            if (proj >= -6 && proj <= range + e.radius && perp <= width / 2 + e.radius * 0.75) {
              this.damageEnemy(e, dmg * st.specialMult, 'spirit', { tower: t, color: '#b8f8ff', size: 13 });
              this.addParticles(e.x, e.y - 4, 6, ['#ffffff', '#6ff3ff', '#ffe066'], 80, 0.5, { grav: 0 });
              count++;
            }
          });
          this.effects.push({ kind: 'beam', x: ox, y: oy, ang, len: range, w: width, life: 0.36, maxLife: 0.36, color: '#55dff5', core: '#ffffff' });
          this.addRing(t.x, t.y - 5, 4, 18, 0.3, '#6ff3ff', { width: 2 });
          this.shake = Math.max(this.shake, 3.2);
          SV.Audio.sfx('ki');
          if (count > 0) this.addText(t.x, t.y - 22, 'SUPERNOVA!', '#b8f8ff', { size: 8, life: 0.6 });
        } else {
          this.projectiles.push({ kind: 'kibolt', x: t.x + 3, y: t.y - 8, target, dmg: dmg, dmgType: 'spirit', speed: 285, tower: t, life: 3, vx: 0, vy: 0, trail: [] });
          this.addParticles(t.x + 4, t.y - 8, 4, ['#ffffff', '#6ff3ff', '#ffe066'], 45, 0.3, { ang: t.angle, spread: 0.35, grav: 0 });
          SV.Audio.sfx('ki');
        }
      } else if (order === 'storm') {
        // Chain lightning: jump to the nearest unhit foe near the last struck target.
        const hit = [target];
        let prev = target;
        while (hit.length < 1 + (st.chain || 0)) {
          let best = null, bestD = Infinity;
          for (const e of this.enemies) {
            if (e.dead || hit.indexOf(e) !== -1) continue;
            const d = SV.dist(prev.x, prev.y - 3, e.x, e.y - 3);
            if (d <= (st.chainRange || 44) + e.radius * 0.6 && d < bestD) { bestD = d; best = e; }
          }
          if (!best) break;
          hit.push(best); prev = best;
        }
        const pts = [{ x: t.x + 1, y: t.y - 9 }];
        hit.forEach((e, i) => {
          pts.push({ x: e.x, y: e.y - 4 });
          const amt = dmg * Math.pow(st.falloff || 0.75, i);
          this.damageEnemy(e, amt, 'spirit', { tower: t, color: i === 0 ? '#fff7b0' : '#bff8ff', size: i === 0 ? 10 : 9 });
          if (!e.dead && st.stun) { this.applyStun(e, st.stun); this.addText(e.x, e.y - 21, 'STUN', '#ffe45c', { size: 7, life: 0.38 }); }
          this.addParticles(e.x, e.y - 4, 5, ['#fff7b0', '#ffe45c', '#8ff4ff'], 62, 0.35, { grav: 0 });
        });
        this.effects.push({ kind: 'chain', pts, life: 0.26, maxLife: 0.26, color: '#ffe45c', color2: '#8ff4ff', seed: Math.random() * 100 });
        this.addRing(target.x, target.y - 2, 3, 13, 0.24, '#ffe45c', { width: 1.5 });
        this.shake = Math.max(this.shake, hit.length > 2 ? 2.4 : 1.6);
        t.fireAnim = 0.24;
        SV.Audio.sfx('thunder');
      } else if (order === 'outlaw') {
        this.fireOutlawShot(t, st, target);
        t.volleyLeft = (st.volley || 1) - 1; t.volleyTimer = 0.1; t.volleyTarget = target;
        if (st.lassoEvery && t.attackCount % st.lassoEvery === 0) {
          const pool = this.enemies.filter((e) => !e.dead && !e.boss && e !== target && this.inTowerRange(t, e, st.range));
          if (pool.length) {
            const victim = pool[(Math.random() * pool.length) | 0];
            this.applyLasso(victim, st.lassoDur);
            this.effects.push({ kind: 'bolt', pts: [{ x: t.x, y: t.y - 10 }, { x: victim.x, y: victim.y - 4 }], life: 0.3, maxLife: 0.3, color: '#caa968' });
            this.addText(victim.x, victim.y - 24, 'LASSOED!', '#e8c08a', { size: 8, life: 0.6 });
            this.addRing(victim.x, victim.y - 2, 4, 16, 0.3, '#caa968', { width: 2 });
            SV.Audio.sfx('click');
          }
        }
        t.fireAnim = 0.2;
      }
    }

    /* ---------------- enemy update ---------------- */
    updateEnemies(dt) {
      const now = this.time;
      const list = this.enemies;
      for (let i = 0; i < list.length; i++) {
        const e = list[i]; if (e.dead) continue;
        if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
        // burn damge over time
        if (e.burnUntil > now && e.burnDps > 0) {
          e.burnTick += dt;
          while (e.burnTick >= 0.25 && !e.dead) {
            e.burnTick -= 0.25;
            this.damageEnemy(e, e.burnDps * 0.25, 'fire', { tower: e.burnTower || null, silent: true, text: Math.random() < 0.25 });
            if (Math.random() < 0.45) this.addParticles(e.x + rand(-4, 4), e.y - 2, 1, ['#ffb347', '#ff6a2b', '#ffe066'], 20, 0.4, { grav: -22, size: 1 });
          }
          if (e.dead) continue;
        }
        const stunned = e.stunUntil > now;
        if (!stunned) {
          let mul = 1;
          if (e.buffUntil > now) mul *= 1.3;
          if (e.enraged) mul *= 1.25;
          const slow = e.slowUntil > now ? e.slowPct : 0;
          e.dist += e.speed * mul * (1 - slow) * dt;
          const pos = SV.pathPos(e.dist);
          e.x = pos.x; e.y = pos.y;
          const ca = Math.cos(pos.ang);
          if (ca > 0.25) e.facing = 1; else if (ca < -0.25) e.facing = -1;
          if (e.dist >= SV.PATH.total - 2) { this.leakEnemy(e); if (this.state !== 'playing') return; continue; }
          if (e.def.hasteRadius) {
            e.abilityTimer -= dt;
            if (e.abilityTimer <= 0) {
              e.abilityTimer += e.def.hastePeriod;
              for (const ally of list) {
                if (ally.dead || ally.boss || ally === e) continue;
                if (SV.dist(ally.x, ally.y, e.x, e.y) <= e.def.hasteRadius) {
                  ally.buffUntil = Math.max(ally.buffUntil, now + e.def.hasteDuration);
                }
              }
              this.addRing(e.x, e.y, 3, e.def.hasteRadius, 0.45, '#ff91df');
            }
          }
          if (e.ability) {
            e.abilityTimer -= dt;
            if (e.abilityTimer <= 0) this.triggerBossAbility(e);
          }
        }
        // healer aura
        if (e.def.heal && !e.dead) {
          e.healTimer -= dt;
          if (e.healTimer <= 0) {
            e.healTimer = 1.0;
            const amt = e.def.heal * 1.15 * (1 + 0.055 * this.wave);
            let healed = false;
            for (const a of this.enemies) {
              if (a.dead || a === e || a.boss) continue;
              if (Math.abs(a.dist - e.dist) <= 38 && a.hp < a.maxHp) {
                a.hp = Math.min(a.maxHp, a.hp + amt); healed = true;
                if (Math.random() < 0.25) this.addText(a.x + rand(-3, 3), a.y - 16, '+' + Math.round(amt), '#9df2a6', { size: 8, life: 0.45, vy: 14 });
              }
            }
            if (healed) this.effects.push({ kind: 'ring', x: e.x, y: e.y - 2, r0: 6, r1: 34, life: 0.5, maxLife: 0.5, color: '#8ff0a0', width: 1 });
          }
        }
      }
    }

    triggerBossAbility(e) {
      const def = e.def; if (!def.ability) return;
      if (def.ability === 'warcry') {
        e.abilityTimer = def.abilityEvery;
        for (const a of this.enemies) {
          if (a.dead) continue;
          if (SV.dist(a.x, a.y, e.x, e.y) <= 72) a.buffUntil = this.time + 2.8;
        }
        this.addRing(e.x, e.y - 4, 8, 60, 0.55, '#ff9a3d', { width: 2.5 });
        this.addParticles(e.x, e.y - 8, 20, ['#ffe066', '#ff9a3d', '#ff6a2b'], 75, 0.8, { grav: 0 });
        this.addText(e.x, e.y - 28, 'WAR CRY!', '#ffb347', { size: 12, life: 1.0, vy: 12 });
        this.shake = Math.max(this.shake, 4);
        SV.Audio.sfx('roar');
      } else if (def.ability === 'dash') {
        e.abilityTimer = def.abilityEvery;
        const old = SV.pathPos(e.dist);
        const nd = Math.min(SV.PATH.total - 3, e.dist + 78);
        const pts = [];
        for (let d = e.dist + 10; d < nd; d += 12) { const p = SV.pathPos(d); pts.push({ x: p.x, y: p.y }); }
        e.dist = nd; const np = SV.pathPos(nd); e.x = np.x; e.y = np.y;
        this.effects.push({ kind: 'bolt', pts, life: 0.45, maxLife: 0.45, color: '#bfe9ff' });
        this.addRing(old.x, old.y, 4, 26, 0.35, '#8fe1ff', { width: 2 });
        this.addRing(np.x, np.y, 4, 26, 0.35, '#ffe066', { width: 2 });
        this.addParticles(old.x, old.y - 6, 14, ['#d8fbff', '#8fe1ff', '#ffe066'], 80, 0.6, { grav: 0 });
        this.addParticles(np.x, np.y - 6, 14, ['#d8fbff', '#8fe1ff', '#ffe066'], 80, 0.6, { grav: 0 });
        this.addText(e.x, e.y - 30, 'THUNDER DASH!', '#bfe9ff', { size: 11, life: 0.9, vy: 12 });
        this.shake = Math.max(this.shake, 4.5);
        SV.Audio.sfx('roar'); SV.Audio.sfx('ki');
      }
    }

    /* ---------------- projectile & zone update ---------------- */
    updateProjectiles(dt) {
      for (const p of this.projectiles) {
        if (p.done) continue;
        p.life -= dt;
        if (p.life <= 0) { p.done = true; continue; }
        if (p.trail) { p.trail.unshift({ x: p.x, y: p.y }); if (p.trail.length > 5) p.trail.pop(); }
        const alive = p.target && !p.target.dead;
        if (p.kind === 'shuriken') {
          if (alive) {
            const tx = p.target.x, ty = p.target.y - 3;
            const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
            const step = p.speed * dt;
            if (d <= step + 4 + p.target.radius * 0.4) {
              this.damageEnemy(p.target, p.dmg, p.dmgType, { tower: p.tower, color: '#fff6e6', size: 10 });
              this.addParticles(tx, ty, 4, ['#ffffff', '#d6fff9', '#ffe066'], 50, 0.3, { grav: 0 });
              SV.Audio.sfx('hit');
              p.done = true; continue;
            }
            p.vx = (dx / d) * p.speed; p.vy = (dy / d) * p.speed;
          }
          p.x += p.vx * dt; p.y += p.vy * dt; p.spin += dt * 17;
          if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) p.done = true;
        } else if (p.kind === 'hexorb') {
          if (alive) { p.lastTX = p.target.x; p.lastTY = p.target.y - 3; }
          const dx = p.lastTX - p.x, dy = p.lastTY - p.y, d = Math.hypot(dx, dy) || 1;
          const step = p.speed * dt;
          if (d <= step + 3) { this.explodeHex(p); p.done = true; continue; }
          p.x += (dx / d) * step; p.y += (dy / d) * step; p.spin += dt * 5;
        } else if (p.kind === 'kibolt') {
          if (alive) {
            const tx = p.target.x, ty = p.target.y - 3;
            const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
            const step = p.speed * dt;
            if (d <= step + 4 + p.target.radius * 0.4) {
              this.damageEnemy(p.target, p.dmg, p.dmgType, { tower: p.tower, color: '#b8f8ff', size: 11 });
              this.addParticles(tx, ty, 6, ['#ffffff', '#6ff3ff', '#ffe066'], 65, 0.35, { grav: 0 });
              this.addRing(tx, ty, 2, 12, 0.22, '#6ff3ff', { width: 1.5 });
              SV.Audio.sfx('hit');
              p.done = true; continue;
            }
            p.vx = (dx / d) * p.speed; p.vy = (dy / d) * p.speed;
          }
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) p.done = true;
        } else if (p.kind === 'bullet') {
          if (alive) {
            const tx = p.target.x, ty = p.target.y - 3;
            const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1;
            const step = p.speed * dt;
            if (d <= step + 4 + p.target.radius * 0.4) {
              this.damageEnemy(p.target, p.dmg, p.dmgType, { tower: p.tower, color: '#fff3d6', size: 9 });
              this.addParticles(tx, ty, 3, ['#fff3d6', '#ffd97a'], 45, 0.25, { grav: 0 });
              SV.Audio.sfx('hit');
              p.done = true; continue;
            }
            p.vx = (dx / d) * p.speed; p.vy = (dy / d) * p.speed;
          }
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -10 || p.x > W + 10 || p.y < -10 || p.y > H + 10) p.done = true;
        }
      }
      if (this.projectiles.some((p) => p.done)) this.projectiles = this.projectiles.filter((p) => !p.done);
    }

    explodeHex(p) {
      const st = p.stats, x = p.lastTX, y = p.lastTY, r = st.splash;
      const list = this.enemies.slice();
      let any = false;
      for (const e of list) {
        if (e.dead) continue;
        if (SV.dist(e.x, e.y - 2, x, y) <= r + e.radius) {
          any = true;
          this.damageEnemy(e, p.dmg, 'spirit', { tower: p.tower, color: '#e6ccff', size: 10 });
          if (!e.dead) {
            this.applySlow(e, st.slowPct, st.slowDur);
            if (st.mark && st.mark > 0) this.applyMark(e, st.mark, st.markDur);
          }
          this.addParticles(e.x, e.y - 4, 2, ['#f2e6ff', '#b77bff', '#6d3ad6'], 35, 0.45, { grav: -6 });
        }
      }
      this.addRing(x, y, 2, r, 0.32, '#b77bff', { width: 2 });
      this.addRing(x, y, 1, r * 0.55, 0.22, '#ff9af0', { width: 1.5 });
      this.addParticles(x, y, 10, ['#f2e6ff', '#b77bff', '#6d3ad6', '#ff9af0'], 50, 0.55, { grav: -4 });
      if (any) SV.Audio.sfx('hit');
    }

    updateZones(dt) {
      const now = this.time;
      for (const z of this.zones) {
        if (now >= z.until) continue;
        let guard = 0;
        while (now >= z.nextTick && now < z.until && guard++ < 4) {
          z.nextTick += z.tick;
          const list = this.enemies.slice();
          for (const e of list) {
            if (e.dead) continue;
            if (SV.dist(e.x, e.y - 1, z.x, z.y) > z.r + e.radius * 0.6) continue;
            if (z.kind === 'cyclone') {
              this.damageEnemy(e, z.dmg, 'true', { silent: Math.random() > 0.45, color: '#bffcf3', size: 9 });
              if (!e.dead) this.applySlow(e, 0.45, 0.8);
            } else if (z.kind === 'scorch') {
              this.damageEnemy(e, z.dmg, 'true', { silent: Math.random() > 0.3, color: '#ffb347', size: 9 });
            } else if (z.kind === 'domain') {
              this.damageEnemy(e, z.dmg, 'true', { silent: Math.random() > 0.3, color: '#d9b8ff', size: 9 });
              if (!e.dead) this.applySlow(e, 0.55, 0.9);
            }
          }
        }
      }
      if (this.zones.some((z) => now >= z.until)) this.zones = this.zones.filter((z) => now < z.until);
    }

    /* ---------------- main tick ---------------- */
    update(dt) {
      if (this.state !== 'playing') return;
      this.time += dt;
      if(this.departures.length)this.departures=this.departures.filter(d=>this.time-d.start<d.duration);
      this.spirit = Math.min(this.maxSpirit, this.spirit + 0.55 * dt);
      if (this.flashRed > 0) this.flashRed = Math.max(0, this.flashRed - dt * 1.8);
      if (this.flashWhite > 0) this.flashWhite = Math.max(0, this.flashWhite - dt * 1.7);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 22);

      // prep / intermission timer
      if (this.phase === 'prep' || this.phase === 'intermission') {
        this.prepTimer -= dt;
        if (this.prepTimer <= 0) this.startWave(this.wave + 1);
      }
      if (this.state !== 'playing') return;

      // spawn queued wave groups
      if (this.phase === 'wave') {
        this.waveTime += dt;
        while (this.spawnQueue.length && this.spawnQueue[0].time <= this.waveTime) {
          const s = this.spawnQueue.shift();
          this.spawnEnemy(s.type, { mult: s.mult || 1 });
          this.waveSpawned++;
        }
      }

      this.updateTowers(dt);
      this.updateProjectiles(dt);
      if (this.state !== 'playing') return;
      this.updateEnemies(dt);
      if (this.state !== 'playing') return;
      this.updateRobots(dt);
      if (this.enemies.some((e) => e.dead)) this.enemies = this.enemies.filter((e) => !e.dead);
      this.updateZones(dt);
      if (this.state !== 'playing') return;

      // fx timers
      for (const e of this.effects) e.life -= dt;
      if (this.effects.length && Math.random() < 0.35) this.effects = this.effects.filter((e) => e.life > 0);
      for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(p.drag, dt * 60); p.vy = p.vy * Math.pow(p.drag, dt * 60) + p.grav * dt; p.life -= dt; }
      if (this.particles.length > 80 && Math.random() < 0.4) this.particles = this.particles.filter((p) => p.life > 0);
      for (const t of this.texts) { t.x += t.vx * dt; t.y -= t.vy * dt; t.life -= dt; }
      if (this.texts.length > 20 && Math.random() < 0.5) this.texts = this.texts.filter((t) => t.life > 0);
      for (const z of this.zones) if (z.kind === 'cyclone') z.spin = (z.spin || 0) + dt * 7;

      // ambient sparks for zones
      if (Math.random() < 0.5) {
        for (const z of this.zones) {
          if (z.kind === 'scorch' && Math.random() < 0.4) this.addParticles(z.x + rand(-z.r, z.r) * 0.7, z.y + rand(-z.r, z.r) * 0.5, 1, ['#ffb347', '#ff6a2b', '#ffe066'], 28, 0.5, { grav: -28, size: 1 });
          if (z.kind === 'domain' && Math.random() < 0.25) this.addParticles(z.x + rand(-z.r, z.r) * 0.8, z.y + rand(-z.r, z.r) * 0.6, 1, ['#b77bff', '#ff6ad5', '#e6ccff'], 18, 0.7, { grav: -14, size: 1 });
          if (z.kind === 'cyclone' && Math.random() < 0.4) this.addParticles(z.x + rand(-z.r, z.r) * 0.8, z.y + rand(-z.r, z.r) * 0.6, 1, ['#d6fff9', '#55f2dc', '#2aa9d6'], 26, 0.6, { grav: -18, size: 1 });
        }
      }

      // wave cleared?
      if (this.phase === 'wave' && this.spawnQueue.length === 0 && this.enemies.length === 0) {
        this.onWaveComplete();
      }
    }
  }

  SV.Game = Game;
})();
