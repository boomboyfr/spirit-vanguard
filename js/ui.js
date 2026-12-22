/* Spirit Vanguard — UI shell: HUD, dock, overlays, input, audio prefs, main loop */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites, A = SV.Audio;
  const $ = (id) => document.getElementById(id);
  const STORE_BEST = 'sv_best_v1', STORE_PREFS = 'sv_prefs_v1';
  const ORDER_COLOR = { kaze: '#9ffcf1', ember: '#ffc09a', hex: '#dcc0ff', star: '#ffe9a8', storm: '#ffe98a', shrine: '#ffb8d2' };
  const ROLE_SHORT = { kaze: 'SWIFT SWARM', ember: 'CLEAVE BURN', hex: 'SLOW SPLASH', star: 'LONG NUKER', storm: 'CHAIN STORM', shrine: 'DAMAGE AURA' };
  const HERO = [
    { order: 'kaze', owner: 'RIN', title: 'Gale Shinobi', color: '#55f2dc', desc: 'Shuriken storms that fan out across the lane.', meta: '<b>60g</b> · swift swarm · physical' },
    { order: 'ember', owner: 'HANA', title: 'Ember Blade', color: '#ff9a5a', desc: 'Crimson slashes that cleave and set foes alight.', meta: '<b>90g</b> · cleave &amp; burn · physical' },
    { order: 'hex', owner: 'SORA', title: 'Veil Sorcerer', color: '#b77bff', desc: 'Homing eclipse orbs that slow, splash and mark.', meta: '<b>105g</b> · slow &amp; splash · spirit' },
    { order: 'star', owner: 'KAIO', title: 'Star Fist', color: '#ffe066', desc: 'Long-range ki lances and piercing supernovas.', meta: '<b>135g</b> · long-range nuker · spirit' },
    { order: 'storm', owner: 'RAIGA', title: 'Thunder Drummer', color: '#ffe45c', desc: 'Chain lightning leaps between clustered foes; higher ranks stun.', meta: '<b>120g</b> · chain storm · spirit' },
    { order: 'shrine', owner: 'MIYU', title: 'Shrine Maiden', color: '#ff9ec4', desc: 'Never attacks. Her aura amplifies the damage of nearby orders.', meta: '<b>85g</b> · damage aura · support' }
  ];

  /* ---------------- storage ---------------- */
  function loadJSON(key, fallback) {
    try { const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw); } catch (e) { /* ignore */ }
    return fallback;
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* ignore */ }
  }
  let bestData = loadJSON(STORE_BEST, {});
  if (!bestData || typeof bestData !== 'object') bestData = {};
  const prefs = Object.assign({ muted: false, music: true, diff: 'vanguard' }, loadJSON(STORE_PREFS, {}));
  if (!SV.DIFFICULTIES[prefs.diff]) prefs.diff = 'vanguard';
  A.muted = !!prefs.muted;
  A.musicOn = prefs.music !== false;

  /* ---------------- tiny pixel icon maps ---------------- */
  const ICONS = {
    crest: {
      rows: ['.....g.....', '....gGg....', '...gGGGg...', '..gGGWGGg..', '.gGGWWWGGg.', 'gGGWWWWWGGg', '.gGGWWWGGg.', '..gGGWGGg..', '...gGGGg...', '....gGg....', '.....g.....'],
      pal: { g: '#8a5f1c', G: '#ffd166', W: '#fff6d0' }
    },
    heart: {
      rows: ['.rr...rr.', 'rRRr.rRRr', 'rRWRrRRRr', 'rRWRRRRRr', '.rRRRRRr.', '..rRRRr..', '...rRr...', '....r....'],
      pal: { r: '#8f1c2e', R: '#ff5d6c', W: '#ffd0d6' }
    },
    coin: {
      rows: ['...ggg...', '..gYYYg..', '.gYWYYYg.', 'gYWYYYyYg', 'gYYYyyyYg', 'gYYYyyyYg', '.gYYyyYg.', '..gYYYg..', '...ggg...'],
      pal: { g: '#7a4c12', Y: '#ffd166', W: '#fff6d0', y: '#c98f2e' }
    },
    spirit: {
      rows: ['....c....', '...cCc...', '...cCc...', '..cCCCc..', '..cCCCc..', '.cCCWCCc.', 'cCCWWWCc.', 'cCCWWWCCc', 'cCCWWWCCc', '.cCCWCCc.', '..ccccc..'],
      pal: { c: '#0b5a66', C: '#25c8c0', W: '#d6fff9' }
    }
  };
  function paintMap(cv, def, scale) {
    const rows = def.rows, w = rows[0].length, h = rows.length;
    cv.width = w * scale; cv.height = h * scale;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    for (let r = 0; r < h; r++) {
      for (let c = 0; c < w; c++) {
        const col = def.pal[rows[r][c]];
        if (col) { x.fillStyle = col; x.fillRect(c * scale, r * scale, scale, scale); }
      }
    }
  }

  /* ---------------- sprite / world boot ---------------- */
  S.build();
  if (!SV.World.background) SV.World.buildBackground();
  paintMap($('crest'), ICONS.crest, 2);
  paintMap($('icoHeart'), ICONS.heart, 2);
  paintMap($('icoCoin'), ICONS.coin, 2);
  paintMap($('icoSpirit'), ICONS.spirit, 2);
  document.querySelectorAll('canvas[data-portrait]').forEach((cv) => {
    const src = S.towerPortrait(cv.dataset.portrait, 3, 2);
    cv.width = src.width; cv.height = src.height;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
  });
  document.querySelectorAll('canvas[data-art]').forEach((cv) => {
    const src = S.artIcon(cv.dataset.art, 3, 0);
    cv.width = src.width; cv.height = src.height;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0);
  });

  /* ---------------- refs ---------------- */
  const stage = $('stage'), canvas = $('game');
  const overlays = { menu: $('menu'), howto: $('howto'), pause: $('pause'), result: $('result') };
  const hud = {
    wave: $('hudWave'), lives: $('hudLives'), gold: $('hudGold'),
    spiritTxt: $('hudSpiritTxt'), spiritFill: $('hudSpiritFill'), spiritWrap: $('spiritWrap'),
    nextBtn: $('btnNext'), nextLabel: $('nextLabel'), nextVal: $('nextVal'),
    speed: $('btnSpeed'), statLives: $('statLives'), statGold: $('statGold')
  };
  const buildRow = $('buildRow'), artRow = $('artRow'), selPanel = $('selPanel');
  let toastTimer = 0, manualFrom = 'menu', manualPage = 'basics', audioReady = false;
  let selRefs = { up: null, sell: null, tgt: null };
  let menuDiff = prefs.diff;

  /* ============================================================
     MENU / PREFS
     ============================================================ */
  const diffButtons = {};
  ['wanderer', 'vanguard', 'legend'].forEach((id) => {
    const d = SV.DIFFICULTIES[id];
    const b = document.createElement('button');
    b.className = 'diff-btn'; b.dataset.diff = id; b.type = 'button';
    b.innerHTML = '<span class="d-name">' + d.name.toUpperCase() + '</span><span class="d-tag">' + d.label.toUpperCase() + ' · ' + d.lives + ' LIVES</span>';
    b.addEventListener('click', () => { unlockAudio(); menuDiff = id; prefs.diff = id; saveJSON(STORE_PREFS, prefs); refreshMenuDiff(); A.sfx('click'); });
    $('diffRow').appendChild(b); diffButtons[id] = b;
  });
  function refreshMenuDiff() {
    Object.keys(diffButtons).forEach((k) => diffButtons[k].classList.toggle('sel', k === menuDiff));
    const d = SV.DIFFICULTIES[menuDiff];
    $('diffDesc').innerHTML = d.name.toUpperCase() + ' — ' + d.desc + ' <span>' + d.gold + ' gold · ' + d.lives + ' lives · ' + Math.round(d.hp * 100) + '% foe HP</span>';
    updateBestLine();
  }
  function updateBestLine() {
    const parts = ['wanderer', 'vanguard', 'legend'].map((id) => {
      const rec = bestData[id], d = SV.DIFFICULTIES[id];
      return '<span>' + d.name.toUpperCase() + ': ' + (rec ? '<b>' + SV.fmt(rec.score) + '</b> (Wave ' + rec.wave + ')' : '—') + '</span>';
    });
    $('bestLine').innerHTML = '<span class="star">★</span> ' + parts.join(' · ');
  }
  (function renderRoster() {
    const wrap = $('roster');
    HERO.forEach((h) => {
      const card = document.createElement('div'); card.className = 'roster-card'; card.style.setProperty('--c', h.color);
      const cv = S.towerPortrait(h.order, 3, 2.25); cv.className = 'px'; cv.style.width = '40px'; cv.style.height = '49px';
      const body = document.createElement('div'); body.className = 'rc-body';
      body.innerHTML = '<div class="rc-top"><span class="rc-order">' + SV.TOWERS[h.order].short + ' ORDER</span><span class="rc-owner">' + h.owner + ' · ' + h.title + '</span></div>' +
        '<div class="rc-desc">' + h.desc + '</div><div class="rc-meta">' + h.meta + '</div>';
      card.append(cv, body); wrap.appendChild(card);
    });
  })();

  /* ============================================================
     DOCK (build cards, art buttons, selection panel)
     ============================================================ */
  SV.TOWER_ORDER.forEach((order, i) => {
    const def = SV.TOWERS[order];
    const b = document.createElement('button');
    b.className = 'build-card'; b.dataset.order = order; b.type = 'button';
    b.title = def.order + ' — ' + def.blurb + '  (Hotkey ' + (i + 1) + ')';
    const key = document.createElement('span'); key.className = 'key'; key.textContent = String(i + 1);
    const port = S.towerPortrait(order, 3, 2.25); port.className = 'portrait px';
    const txt = document.createElement('span'); txt.className = 'bc-text';
    txt.innerHTML = '<span class="bc-name">' + def.short + '</span><span class="bc-role">' + ROLE_SHORT[order] + '</span><span class="bc-cost">' + def.cost + '</span>';
    b.append(key, port, txt);
    b.addEventListener('click', () => { unlockAudio(); game.selectBuild(order); b.blur(); });
    buildRow.appendChild(b);
  });
  SV.ART_ORDER.forEach((id) => {
    const info = SV.ARTS[id];
    const b = document.createElement('button');
    b.className = 'art-btn'; b.dataset.art = id; b.type = 'button';
    b.title = info.name + ' (' + info.key + ') — ' + info.desc + '  Cost: ' + info.cost + ' Spirit';
    const key = document.createElement('span'); key.className = 'key'; key.textContent = info.key;
    const ic = S.artIcon(id, 3, 0); ic.className = 'px';
    const nm = document.createElement('span'); nm.className = 'ab-name'; nm.textContent = info.name;
    const cs = document.createElement('span'); cs.className = 'ab-cost'; cs.textContent = String(info.cost);
    b.append(key, ic, nm, cs);
    b.addEventListener('click', () => { unlockAudio(); game.beginArt(id); b.blur(); });
    artRow.appendChild(b);
  });

  function renderSelPanel() {
    const t = game.selectedTower;
    selRefs = { up: null, sell: null, tgt: null };
    const show = !!(t || game.buildMode || game.artMode);
    selPanel.classList.toggle('show', show);
    if (!t) {
      if (!show) { selPanel.innerHTML = ''; return; }
      let title, sub;
      if (game.buildMode) {
        const def = SV.TOWERS[game.buildMode];
        title = '<span style="color:' + ORDER_COLOR[game.buildMode] + '">' + def.short + ' ORDER ARMED</span>';
        sub = 'Click a highlighted grass tile to place · <b>' + def.cost + 'g</b> · right-click / Esc cancels · <b>1–6</b> switch order';
      } else {
        const art = SV.ARTS[game.artMode];
        title = '<span style="color:' + art.color + '">' + art.name.toUpperCase() + ' ARMED</span>';
        sub = art.desc + ' · Click the road · Esc cancels';
      }
      selPanel.innerHTML = '<div class="sel-empty"><div class="se-title">' + title + '</div><div class="se-sub">' + sub + '</div></div>';
      return;
    }
    const def = SV.TOWERS[t.order], st = game.towerStats(t);
    const isShrine = t.order === 'shrine';
    const maxed = t.lvl >= 3, cost = maxed ? 0 : def.upgradeCosts[t.lvl - 1];
    const refund = Math.floor(t.totalSpent * 7 / 10);
    const boost = isShrine ? 0 : game.auraBoost(t);
    let statsHtml, infoTitle;
    if (isShrine) {
      const n = game.auraBoostedCount(t);
      statsHtml = '<span>AURA <b>+' + Math.round(st.aura * 100) + '%</b></span><span>RNG <b>' + st.range + '</b></span><span>BOOSTING <b>' + n + '</b></span>';
      infoTitle = 'Shrine aura: +' + Math.round(st.aura * 100) + '% damage to every other order within range ' + st.range + ' (strongest aura applies) · ' + t.kills + ' kills · ' + SV.fmt(t.damage) + ' damage dealt';
    } else {
      let extra;
      if (t.order === 'kaze') extra = 'FAN ×' + (1 + (st.extra || 0));
      else if (t.order === 'ember') extra = st.burnDps ? 'BURN ' + st.burnDps + '/s' : 'CLEAVE ' + st.cleave;
      else if (t.order === 'hex') extra = 'SLOW ' + Math.round(st.slowPct * 100) + '%' + (st.mark ? ' MARK +' + Math.round(st.mark * 100) + '%' : '');
      else if (t.order === 'storm') extra = 'CHAIN ×' + (1 + st.chain) + (st.stun ? ' · STUN ' + st.stun + 's' : '');
      else extra = st.every ? 'NOVA 1/' + st.every : 'LONG RANGE';
      statsHtml = '<span>DMG <b>' + st.dmg + (boost > 0 ? '<i class="boost">+' + Math.round(boost * 100) + '%</i>' : '') + '</b></span><span>RNG <b>' + st.range + '</b></span><span>' + extra + '</span>';
      infoTitle = 'Attack every ' + st.interval + 's · ' + st.dmg + ' ' + def.dmgType + ' dmg' + (boost > 0 ? ' (+' + Math.round(boost * 100) + '% shrine aura)' : '') + ' · range ' + st.range + ' · ' + t.kills + ' kills · ' + SV.fmt(t.damage) + ' damage dealt';
    }
    const third = isShrine
      ? '<span class="sbtn aura" title="Shrine Maidens never attack — their aura automatically boosts nearby orders">AURA</span>'
      : '<button class="sbtn tgt" id="btnTarget" type="button" title="Cycle targeting mode: First / Strong / Near (T)">' + game.targetName(t.targetMode).toUpperCase() + '</button>';
    selPanel.innerHTML =
      '<div class="sel">' +
        '<canvas class="sel-portrait px" width="108" height="132"></canvas>' +
        '<div class="sel-main">' +
          '<div class="sel-top"><span class="sel-name" style="color:' + ORDER_COLOR[t.order] + '">' + def.short + '</span><span class="sel-rank">' + st.title + '</span><span class="sel-lvl">R' + t.lvl + '</span></div>' +
          '<div class="sel-stats" title="' + infoTitle + '">' + statsHtml + '</div>' +
          '<div class="sel-actions">' +
            '<button class="sbtn up' + (maxed ? ' maxed' : '') + '" id="btnUpgrade" type="button" title="' + (maxed ? 'Max rank reached' : 'Upgrade to Rank ' + (t.lvl + 1) + ' — ' + def.upgradeCosts[t.lvl - 1] + ' gold (U)') + '">' + (maxed ? 'MAX RANK' : 'UP ' + cost + 'g') + '</button>' +
            '<button class="sbtn sell" id="btnSell" type="button" title="Sell this tower for ' + refund + ' gold (X)">+' + refund + 'g</button>' +
            third +
          '</div>' +
        '</div>' +
      '</div>';
    const pc = selPanel.querySelector('.sel-portrait');
    if (pc) { const pctx = pc.getContext('2d'); pctx.imageSmoothingEnabled = false; pctx.drawImage(S.towerPortrait(t.order, t.lvl, 3), 0, 0); }
    selRefs.up = selPanel.querySelector('#btnUpgrade');
    selRefs.sell = selPanel.querySelector('#btnSell');
    selRefs.tgt = selPanel.querySelector('#btnTarget');
    if (selRefs.up) selRefs.up.addEventListener('click', () => { unlockAudio(); game.upgradeSelected(); selRefs.up && selRefs.up.blur(); });
    if (selRefs.sell) selRefs.sell.addEventListener('click', () => { unlockAudio(); game.sellSelected(); });
    if (selRefs.tgt) selRefs.tgt.addEventListener('click', () => { unlockAudio(); game.cycleTarget(); selRefs.tgt && selRefs.tgt.blur(); });
  }

  /* ============================================================
     HUD
     ============================================================ */
  const prev = {};
  function resetHudCache() { Object.keys(prev).forEach((k) => { delete prev[k]; }); prev.spiritPct = -1; }
  function bump(el) { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  function syncHUD() {
    const g = game;
    const waveTxt = g.wave > SV.FINAL_WAVE ? '∞ ' + g.wave : g.wave + '/' + SV.FINAL_WAVE;
    if (prev.wave !== waveTxt) { prev.wave = waveTxt; hud.wave.textContent = waveTxt; }
    if (prev.lives !== g.lives) {
      if (prev.lives !== undefined && g.lives < prev.lives) bump(hud.statLives);
      prev.lives = g.lives; hud.lives.textContent = String(g.lives);
    }
    if (prev.gold !== g.gold) {
      if (prev.gold !== undefined && g.gold - prev.gold >= 20 && g.state === 'playing') bump(hud.statGold);
      prev.gold = g.gold; hud.gold.textContent = SV.fmt(g.gold);
    }
    const sp = Math.floor(g.spirit), sTxt = sp + ' / ' + g.maxSpirit;
    if (prev.spiritTxt !== sTxt) { prev.spiritTxt = sTxt; hud.spiritTxt.textContent = sTxt; }
    const pct = Math.max(0, Math.min(100, g.spirit / g.maxSpirit * 100));
    if (Math.abs(pct - prev.spiritPct) >= 0.4) {
      prev.spiritPct = pct; hud.spiritFill.style.width = pct.toFixed(1) + '%';
      hud.spiritWrap.classList.toggle('full', pct >= 99.5);
    }
    // speed
    if (prev.speed !== g.speed) {
      prev.speed = g.speed; hud.speed.textContent = g.speed + '×';
      hud.speed.classList.toggle('speed-on', g.speed > 1);
    }
    // next-wave button
    let label, val, callable = false, title;
    if (g.state === 'playing' && (g.phase === 'prep' || g.phase === 'intermission')) {
      label = 'NEXT'; const sec = Math.max(0, Math.ceil(g.prepTimer)); val = '0:' + String(sec).padStart(2, '0');
      callable = true; const bonus = Math.max(0, Math.min(10, Math.floor(g.prepTimer / 2)));
      title = 'Call Wave ' + (g.wave + 1) + ' early for +' + bonus + ' gold (Space)';
    } else if (g.phase === 'wave' || (g.state === 'paused' && g.waveActive)) {
      label = 'LEFT'; let left = g.spawnQueue.length;
      for (let i = 0; i < g.enemies.length; i++) if (!g.enemies[i].dead) left++;
      val = String(left); title = 'Enemies remaining in Wave ' + g.wave;
    } else {
      label = 'NEXT'; val = '--'; title = 'Call the next wave (Space)';
    }
    if (prev.nextLabel !== label) { prev.nextLabel = label; hud.nextLabel.textContent = label; }
    if (prev.nextVal !== val) { prev.nextVal = val; hud.nextVal.textContent = val; }
    if (prev.nextCallable !== callable) { prev.nextCallable = callable; hud.nextBtn.classList.toggle('callable', callable); }
    if (prev.nextTitle !== title) { prev.nextTitle = title; hud.nextBtn.title = title; }

    // dock affordability / armed states
    const cards = buildRow.children;
    for (let i = 0; i < cards.length; i++) {
      const b = cards[i], order = b.dataset.order;
      b.classList.toggle('active', g.buildMode === order);
      b.classList.toggle('poor', g.gold < SV.TOWERS[order].cost);
    }
    const arts = artRow.children;
    for (let i = 0; i < arts.length; i++) {
      const b = arts[i], id = b.dataset.art;
      b.classList.toggle('active', g.artMode === id);
      b.classList.toggle('poor', g.spirit < SV.ARTS[id].cost);
    }
    if (selRefs.up) {
      const t = g.selectedTower;
      if (t && t.lvl < 3) selRefs.up.classList.toggle('poor', g.gold < SV.TOWERS[t.order].upgradeCosts[t.lvl - 1]);
    }
    canvas.classList.toggle('armed', !!(g.buildMode || g.artMode));
  }

  /* ---------------- toast ---------------- */
  function showToast(msg, type) {
    const el = $('toast'); el.textContent = msg; el.className = 'show ' + (type || 'info');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 1900);
  }
  function hideToast() { clearTimeout(toastTimer); $('toast').className = ''; }

  /* ============================================================
     AUDIO PREFS
     ============================================================ */
  function unlockAudio() {
    if (audioReady) return;
    audioReady = true;
    A.unlock();
    A.setMuted(!!prefs.muted);
    A.setMusic(prefs.music !== false);
    A.setIntensity(game.state === 'playing' ? (game.bossRef && !game.bossRef.dead ? 2 : 1) : 0);
  }
  function applyAudioPrefs() {
    const musOn = !!A.musicOn, sndOn = !A.muted;
    $('btnMusic').classList.toggle('on', musOn);
    $('btnSound').classList.toggle('on', sndOn);
    $('btnMusic').title = musOn ? 'Music on — click to silence music' : 'Music off — click to enable music';
    $('btnSound').title = sndOn ? 'Sound on — click to mute all audio (M)' : 'Muted — click to unmute (M)';
    const pm = $('btnPMusic'), ps = $('btnPSound');
    pm.textContent = 'MUSIC: ' + (musOn ? 'ON' : 'OFF'); pm.classList.toggle('on', musOn); pm.classList.toggle('off', !musOn);
    ps.textContent = 'SOUND: ' + (sndOn ? 'ON' : 'OFF'); ps.classList.toggle('on', sndOn); ps.classList.toggle('off', !sndOn);
  }
  function toggleMusic() {
    unlockAudio();
    A.setMusic(!A.musicOn);
    prefs.music = !!A.musicOn; saveJSON(STORE_PREFS, prefs);
    applyAudioPrefs(); A.sfx('click');
  }
  function toggleSound() {
    unlockAudio();
    A.setMuted(!A.muted);
    prefs.muted = !!A.muted; saveJSON(STORE_PREFS, prefs);
    applyAudioPrefs(); if (!A.muted) A.sfx('select');
  }
  function toggleMute() { toggleSound(); }
  function cycleSpeed() {
    if (game.state !== 'playing') return;
    const order = [1, 2, 3];
    game.speed = order[(order.indexOf(game.speed) + 1) % order.length] || 1;
    A.sfx('click');
    showToast('Game speed: ' + game.speed + '×', 'info');
  }

  /* ============================================================
     SCREEN FLOW
     ============================================================ */
  function hideAllOverlays() {
    overlays.menu.classList.add('hidden'); overlays.howto.classList.add('hidden');
    overlays.pause.classList.add('hidden'); overlays.result.classList.add('hidden');
    stage.classList.remove('menu-mode');
  }
  function showMenu() {
    hideAllOverlays();
    game.resetWorld(menuDiff);
    game.state = 'menu'; game.phase = 'menu'; game.speed = 1;
    game.buildMode = null; game.artMode = null; game.selectedTower = null;
    game.bossRef = null;
    overlays.menu.classList.remove('hidden');
    stage.classList.add('menu-mode');
    A.setIntensity(0);
    if (A.ctx && A.musicGain) A.duck(false);
    resetHudCache(); hideToast();
    refreshMenuDiff(); renderSelPanel(); syncHUD();
  }
  function startRun(diffId) {
    unlockAudio(); A.sfx('click');
    hideAllOverlays(); hideToast();
    resetHudCache();
    const id = SV.DIFFICULTIES[diffId] ? diffId : menuDiff;
    if (overlays.menu && !overlays.menu.classList.contains('hidden')) { /* noop */ }
    game.startRun(id);
    renderSelPanel(); syncHUD();
  }
  function pauseGame() {
    if (game.state !== 'playing') return;
    game.state = 'paused'; game.buildMode = null; game.artMode = null;
    A.duck(true);
    $('pauseSub').textContent = 'Wave ' + Math.max(1, game.wave) + ' · ' + (game.currentWaveTitle || 'The battle holds its breath.') + ' · ' + formatTime(game.time) + ' elapsed';
    overlays.pause.classList.remove('hidden');
    A.sfx('click');
  }
  function resumeGame() {
    if (game.state !== 'paused') return;
    overlays.pause.classList.add('hidden'); overlays.howto.classList.add('hidden');
    game.state = 'playing';
    A.duck(false); A.sfx('click');
  }
  function showManualPage(page) {
    const pages = [...document.querySelectorAll('.manual-page')];
    if (!pages.some((el) => el.dataset.page === page)) page = 'basics';
    pages.forEach((el) => el.classList.toggle('active', el.dataset.page === page));
    document.querySelectorAll('.mtab').forEach((b) => {
      const on = b.dataset.page === page;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    manualPage = page;
    const body = document.querySelector('.manual-body');
    if (body) body.scrollTop = 0;
  }
  function openManual(from, page) {
    unlockAudio(); manualFrom = from;
    if (from === 'pause') overlays.pause.classList.add('hidden');
    overlays.howto.classList.remove('hidden');
    showManualPage(page || manualPage);
    A.sfx('click');
  }
  function closeManual() {
    overlays.howto.classList.add('hidden');
    A.sfx('click');
    if (manualFrom === 'pause' && game.state === 'paused') overlays.pause.classList.remove('hidden');
  }
  function formatTime(sec) {
    sec = Math.max(0, Math.floor(sec || 0));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function computeScore(info) {
    return Math.round(info.wave * 100 + info.kills * 8 + info.goldEarned * 0.5 + (info.win ? 750 : 0) - info.leaks * 5);
  }
  function handleGameEnd(info) {
    const score = Math.max(0, computeScore(info));
    const prevRec = bestData[info.difficulty];
    const isBest = !prevRec || score > prevRec.score;
    if (isBest) {
      bestData[info.difficulty] = { score, wave: info.wave, win: !!info.win, kills: info.kills, date: Date.now() };
      saveJSON(STORE_BEST, bestData);
    }
    const diff = SV.DIFFICULTIES[info.difficulty], endless = !!info.endless, win = !!info.win;
    const rp = $('resultPanel'); rp.classList.toggle('defeat', !win);
    $('resKicker').textContent = win ? 'VICTORY · RIFT SEALED' : endless ? 'ENDLESS RIFT · RUN ENDED' : 'DEFEAT · THE VILLAGE FALLS';
    $('resTitle').textContent = win ? 'THE RIFT IS SEALED' : endless ? 'THE RIFT ENDURES' : 'THE VILLAGE FALLS';
    let sub;
    if (win) sub = 'Fifteen waves held on <b>' + diff.name + '</b>. Hoshimura\'s lanterns still burn — for now.';
    else if (endless) sub = 'The vanguard pushed <b>' + Math.max(0, info.wave - SV.FINAL_WAVE) + '</b> endless wave' + (info.wave - SV.FINAL_WAVE === 1 ? '' : 's') + ' beyond the fifteenth on <b>' + diff.name + '</b>.';
    else sub = 'The road fell silent at <b>Wave ' + Math.max(1, info.wave) + '</b> on <b>' + diff.name + '</b>. Rally the orders and try again.';
    $('resSub').innerHTML = sub;
    $('resScore').textContent = SV.fmt(score);
    $('resBadge').innerHTML = isBest ? '<span class="res-badge">NEW BEST!</span>' : '';
    const waveCell = info.wave > SV.FINAL_WAVE ? SV.FINAL_WAVE + ' (+' + (info.wave - SV.FINAL_WAVE) + ')' : Math.min(info.wave, SV.FINAL_WAVE) + ' / ' + SV.FINAL_WAVE;
    const cells = [
      ['WAVE REACHED', waveCell, ''],
      ['RIFT FOES SLAIN', SV.fmt(info.kills), 'teal'],
      ['GOLD EARNED', SV.fmt(info.goldEarned), 'gold'],
      ['LEAKS', SV.fmt(info.leaks), ''],
      ['TIME', formatTime(info.time), ''],
      ['TRIAL', diff.name.toUpperCase(), '']
    ];
    $('resGrid').innerHTML = cells.map((c) => '<div class="res-stat"><span class="rs-k">' + c[0] + '</span><span class="rs-v ' + c[2] + '">' + c[1] + '</span></div>').join('');
    $('btnEndless').classList.toggle('hidden', !win);
    overlays.pause.classList.add('hidden'); overlays.howto.classList.add('hidden');
    overlays.result.classList.remove('hidden');
    hideToast();
  }

  /* ============================================================
     GAME INSTANCE
     ============================================================ */
  const game = new SV.Game(canvas, {
    onModeChange: () => { renderSelPanel(); syncHUD(); },
    onToast: showToast,
    onTowerPlaced: () => { renderSelPanel(); syncHUD(); },
    onWaveClear: () => { bump(hud.statGold); },
    onGameEnd: handleGameEnd
  });

  /* ============================================================
     BUTTON WIRING
     ============================================================ */
  $('btnStart').addEventListener('click', () => startRun(menuDiff));
  $('btnHowto').addEventListener('click', () => openManual('menu'));
  $('btnManualClose').addEventListener('click', closeManual);
  $('btnManualClose2').addEventListener('click', closeManual);
  document.querySelectorAll('.mtab').forEach((tab) => {
    tab.addEventListener('click', () => { A.sfx('click'); showManualPage(tab.dataset.page); });
  });
  $('btnResume').addEventListener('click', resumeGame);
  $('btnRestart').addEventListener('click', () => startRun(game.diffId));
  $('btnPauseHelp').addEventListener('click', () => openManual('pause'));
  $('btnQuit').addEventListener('click', () => { A.sfx('click'); showMenu(); });
  $('btnPMusic').addEventListener('click', toggleMusic);
  $('btnPSound').addEventListener('click', toggleSound);
  $('btnEndless').addEventListener('click', () => {
    unlockAudio(); A.sfx('click');
    overlays.result.classList.add('hidden');
    game.continueEndless();
    resetHudCache(); syncHUD();
  });
  $('btnAgain').addEventListener('click', () => startRun(game.diffId));
  $('btnResultMenu').addEventListener('click', () => { A.sfx('click'); showMenu(); });
  $('btnSpeed').addEventListener('click', () => { unlockAudio(); cycleSpeed(); });
  $('btnPause').addEventListener('click', () => { unlockAudio(); pauseGame(); });
  $('btnHelp').addEventListener('click', () => {
    unlockAudio();
    if (overlays.howto.classList.contains('hidden') === false) { closeManual(); return; }
    if (game.state === 'playing') pauseGame();
    openManual(game.state === 'paused' ? 'pause' : 'menu');
  });
  $('btnMusic').addEventListener('click', toggleMusic);
  $('btnSound').addEventListener('click', toggleSound);

  const screenHelp = $('screenHelp');
  const screenButtons = document.querySelectorAll('.fullscreen');
  function syncFullscreen() {
    const label = document.fullscreenElement ? 'Exit fullscreen (G)' : 'Enter fullscreen (G)';
    screenButtons.forEach(button => {
      button.title = label;
      button.setAttribute('aria-label', label);
    });
    resizeStage();
  }
  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) return await document.exitFullscreen();
      if (document.fullscreenEnabled) return await document.documentElement.requestFullscreen();
    } catch {
      if (document.fullscreenElement) return;
    }
    pauseGame();
    const embedded = window.self !== window.top;
    $('openGame').hidden = !embedded;
    $('openGame').href = location.href;
    $('screenMessage').textContent = embedded
      ? 'This page blocks fullscreen. Open a fresh game in a new tab and press G there. Your current run stays here.'
      : 'Your browser blocked fullscreen. Try the fullscreen option in your browser menu.';
    screenHelp.showModal();
  }
  screenButtons.forEach(button => button.addEventListener('click', toggleFullscreen));
  $('closeScreenHelp').addEventListener('click', () => screenHelp.close());
  $('openGame').addEventListener('click', () => screenHelp.close());
  document.addEventListener('fullscreenchange', syncFullscreen);
  syncFullscreen();
  $('btnNext').addEventListener('click', () => {
    unlockAudio();
    if (game.state === 'playing' && (game.phase === 'prep' || game.phase === 'intermission')) game.callNextWave();
  });

  /* ============================================================
     FIELD POINTER INPUT
     ============================================================ */
  function toWorld(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) / r.width * SV.W, y: (ev.clientY - r.top) / r.height * SV.H };
  }
  canvas.addEventListener('pointermove', (ev) => {
    const p = toWorld(ev); game.onMouseMove(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    game.mouse.inField = false; game.mouse.cell = null; game.mouse.x = -99; game.mouse.y = -99;
  });
  canvas.addEventListener('pointerdown', (ev) => {
    unlockAudio();
    const p = toWorld(ev);
    if (ev.button === 2) { ev.preventDefault(); game.onMouseMove(p.x, p.y); game.cancelModes(); return; }
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    ev.preventDefault();
    game.onMouseMove(p.x, p.y);
    game.onPointerDown(p.x, p.y, 0);
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  /* ============================================================
     KEYBOARD
     ============================================================ */
  const DIGIT_TO_ORDER = { Digit1: 'kaze', Digit2: 'ember', Digit3: 'hex', Digit4: 'star', Digit5: 'storm', Digit6: 'shrine', Numpad1: 'kaze', Numpad2: 'ember', Numpad3: 'hex', Numpad4: 'star', Numpad5: 'storm', Numpad6: 'shrine' };
  const KEY_TO_ART = { KeyQ: 'gale', KeyW: 'ember', KeyE: 'hex', KeyR: 'star' };
  window.addEventListener('keydown', (ev) => {
    if (screenHelp.open) return;
    if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
    const code = ev.code, key = ev.key;
    if (code === 'KeyG') {
      ev.preventDefault();
      if (!ev.repeat) toggleFullscreen();
      return;
    }
    const tgt = ev.target;
    // Let a keyboard-focused button activate natively on Enter / Space.
    if (tgt && tgt.tagName === 'BUTTON' && (code === 'Enter' || code === 'NumpadEnter' || code === 'Space')) return;
    const howtoOpen = !overlays.howto.classList.contains('hidden');
    if (howtoOpen) {
      if (code === 'Escape') { ev.preventDefault(); closeManual(); }
      else if (code === 'ArrowLeft' || code === 'ArrowRight') {
        ev.preventDefault();
        const tabs = [...document.querySelectorAll('.mtab')];
        const idx = Math.max(0, tabs.findIndex((b) => b.classList.contains('active')));
        const next = tabs[(idx + (code === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        if (next) { showManualPage(next.dataset.page); A.sfx('click'); }
      }
      else if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3') {
        ev.preventDefault(); showManualPage(['basics', 'orders', 'arsenal'][+code.slice(-1) - 1]); A.sfx('click');
      }
      return;
    }
    if (game.state === 'paused') {
      if (code === 'Escape' || code === 'KeyP' || code === 'Space') { ev.preventDefault(); resumeGame(); }
      else if (code === 'KeyM') { ev.preventDefault(); toggleMute(); }
      return;
    }
    if (game.state === 'menu') {
      if (code === 'Enter' || code === 'Space') { ev.preventDefault(); startRun(menuDiff); }
      return;
    }
    if (game.state === 'victory' || game.state === 'defeat') {
      if (code === 'Enter') { ev.preventDefault(); startRun(game.diffId); }
      else if (code === 'Space' && game.state === 'victory') { ev.preventDefault(); $('btnEndless').click(); }
      else if (code === 'Escape') { ev.preventDefault(); showMenu(); }
      return;
    }
    if (game.state !== 'playing') return;
    unlockAudio();
    if (DIGIT_TO_ORDER[code]) { ev.preventDefault(); game.selectBuild(DIGIT_TO_ORDER[code]); return; }
    if (KEY_TO_ART[code]) { ev.preventDefault(); game.beginArt(KEY_TO_ART[code]); return; }
    switch (code) {
      case 'Space': ev.preventDefault(); if (game.phase === 'prep' || game.phase === 'intermission') game.callNextWave(); break;
      case 'KeyU': ev.preventDefault(); game.upgradeSelected(); break;
      case 'KeyX': ev.preventDefault(); game.sellSelected(); break;
      case 'KeyT': ev.preventDefault(); game.cycleTarget(); break;
      case 'KeyF': ev.preventDefault(); cycleSpeed(); break;
      case 'KeyP': ev.preventDefault(); pauseGame(); break;
      case 'Escape':
        ev.preventDefault();
        if (game.buildMode || game.artMode || game.selectedTower) game.cancelModes(); else pauseGame();
        break;
      case 'KeyM': ev.preventDefault(); toggleMute(); break;
      default: break;
    }
  });
  window.addEventListener('pointerdown', () => unlockAudio(), { passive: true });
  // Mouse clicks shouldn't leave keyboard focus parked on a button, or hotkeys would activate it.
  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (b) b.blur();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'playing') pauseGame();
  });

  /* ============================================================
     STAGE SCALING + MAIN LOOP
     ============================================================ */
  function resizeStage() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const s = Math.max(0.25, Math.min(vw / SV.DESIGN_W, vh / SV.DESIGN_H));
    const x = Math.round((vw - SV.DESIGN_W * s) / 2), y = Math.round((vh - SV.DESIGN_H * s) / 2);
    stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')';
  }
  window.addEventListener('resize', resizeStage);
  resizeStage();

  let lastTs = performance.now();
  function frame(now) {
    const rawDt = Math.max(0, (now - lastTs) / 1000); lastTs = now;
    const dt = Math.min(rawDt, 0.05);
    if (game.state === 'playing') {
      let budget = dt * game.speed, guard = 0;
      while (budget > 0.0001 && guard++ < 10) {
        const step = Math.min(budget, 0.035);
        game.update(step);
        budget -= step;
        if (game.state !== 'playing') break;
      }
    }
    game.render(now);
    syncHUD();
    requestAnimationFrame(frame);
  }

  /* ============================================================
     BOOT + DEBUG HANDLE
     ============================================================ */
  applyAudioPrefs();
  showMenu();
  requestAnimationFrame(frame);

  window.__SV = {
    SV, game, startRun, showMenu, pauseGame, resumeGame, handleGameEnd,
    startWave(n) { game.startWave(n); renderSelPanel(); syncHUD(); },
    spawn(type, dist) { return game.spawnEnemy(type, { dist: dist == null ? 0 : dist }); },
    addGold(n) { game.gold += n; syncHUD(); },
    setSpirit(n) { game.spirit = Math.max(0, Math.min(game.maxSpirit, n)); syncHUD(); },
    win() { game.triggerVictory(); },
    lose() { game.triggerDefeat(); },
    snapshot() {
      return {
        state: game.state, phase: game.phase, diff: game.diffId, wave: game.wave, gold: game.gold, lives: game.lives,
        spirit: +game.spirit.toFixed(1), enemies: game.enemies.filter((e) => !e.dead).length, towers: game.towers.length,
        kills: game.kills, leaks: game.leaks, speed: game.speed, prepTimer: +game.prepTimer.toFixed(2),
        buildMode: game.buildMode, artMode: game.artMode, queue: game.spawnQueue.length, endless: game.endlessMode,
        selected: game.selectedTower ? game.selectedTower.order + ' L' + game.selectedTower.lvl : null,
        best: JSON.parse(JSON.stringify(bestData))
      };
    }
  };
})();
