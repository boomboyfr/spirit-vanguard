/* Spirit Vanguard — UI shell: HUD, dock, overlays, input, audio prefs, main loop */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites, A = SV.Audio;
  const $ = (id) => document.getElementById(id);
  const STORE_BEST = 'sv_best_v1', STORE_PREFS = 'sv_prefs_v1';
  const ORDER_COLOR = { kaze: '#9ffcf1', ember: '#ffc09a', hex: '#dcc0ff', star: '#ffe9a8', storm: '#ffe98a', shrine: '#ffb8d2', mechanic: '#b9e8c4', outlaw: '#e8c08a' };
  const ROLE_SHORT = { kaze: 'SWIFT SWARM', ember: 'CLEAVE BURN', hex: 'SLOW SPLASH', star: 'LONG NUKER', storm: 'CHAIN STORM', shrine: 'DAMAGE AURA', mechanic: 'MINE LAYER', outlaw: 'BURST GUNNER' };
  const HERO = [
    { order: 'kaze', owner: 'RIN', title: 'Gale Shinobi', color: '#55f2dc', desc: 'Shuriken storms that fan out across the lane.', meta: '<b>60g</b> · swift swarm · physical' },
    { order: 'ember', owner: 'HANA', title: 'Ember Blade', color: '#ff9a5a', desc: 'Crimson slashes that cleave and set foes alight.', meta: '<b>90g</b> · cleave &amp; burn · physical' },
    { order: 'hex', owner: 'SORA', title: 'Veil Sorcerer', color: '#b77bff', desc: 'Homing eclipse orbs that slow, splash and mark.', meta: '<b>95g</b> · slow &amp; splash · spirit' },
    { order: 'star', owner: 'KAIO', title: 'Star Fist', color: '#ffe066', desc: 'Long-range ki lances and piercing supernovas.', meta: '<b>120g</b> · long-range nuker · spirit' },
    { order: 'storm', owner: 'RAIGA', title: 'Thunder Drummer', color: '#ffe45c', desc: 'Chain lightning leaps between clustered foes; higher ranks stun.', meta: '<b>120g</b> · chain storm · spirit' },
    { order: 'shrine', owner: 'MIYU', title: 'Shrine Maiden', color: '#ff9ec4', desc: 'Never attacks. Her aura amplifies nearby attack damage — not burn, mines or Spirit Arts.', meta: '<b>85g</b> · damage aura · support' },
    { order: 'mechanic', owner: 'JUZO', title: 'Clockwork Tinkerer', color: '#8fd9b8', desc: 'Deploys clockwork mines that crawl backward down the road, exploding for a share of a foe\'s health.', meta: '<b>115g</b> · mine layer · true' },
    { order: 'outlaw', owner: 'COLT', title: 'Wandering Gunslinger', color: '#e8a06a', desc: 'Quickdraw bullets; one path lassoes foes, the other fires in bigger bursts.', meta: '<b>115g</b> · burst gunner · physical' }
  ];

  /* Bestiary order + short roles. Numeric stats always come from SV.ENEMIES. */
  const FOE_ORDER = Object.keys(SV.ENEMIES);
  const FOE_ROLE = {
    imp: 'Basic oni footsoldier',
    wisp: 'Fast, fragile flyer',
    mite: 'Split-spawn from Hex Slimes',
    brute: 'Armored brute — leaks 2 lives',
    shade: 'Resists spirit damage',
    splitter: 'Splits into two Ash Mites; dying also slows the nearest tower’s fire rate',
    monk: 'Heals nearby allies',
    fox: 'At half HP, gains 55% speed until defeated.',
    kappa: 'Loses all armor at half HP. Use spirit damage first.',
    moth: 'Every 3.5s, grants nearby non-boss allies 30% speed for 1.5s.',
    oni_lord: 'Boss · war cry hastens allies',
    serpent: 'Boss · thunder-dashes the road',
    sovereign: 'Final boss · wards & summons at 66% / 33%'
  };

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
  const prefs = Object.assign({ musicLevel:80,effectLevel:80,shake:true,particles:true,quick:false,charm:0,muted: false, music: true, diff: 'vanguard' }, loadJSON(STORE_PREFS, {}));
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
  SV.setMap(prefs.map);
  SV.maps.forEach(map=>SV.World.buildBackground(map));
  paintMap($('crest'), ICONS.crest, 2);
  const logoCrest = $('logoCrest');
  if (logoCrest && S.logoCrest) {
    const emblem = S.logoCrest(8);
    logoCrest.width = emblem.width; logoCrest.height = emblem.height;
    const lx = logoCrest.getContext('2d'); lx.imageSmoothingEnabled = false; lx.drawImage(emblem, 0, 0);
  }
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

  /* Bestiary cards are generated from the live enemy table so the manual never drifts. */
  (function renderBestiary() {
    const wrap = $('foeList'); if (!wrap) return;
    FOE_ORDER.forEach((type) => {
      const def = SV.ENEMIES[type]; if (!def) return;
      const card = document.createElement('div');
      card.className = 'foe-card' + (def.boss ? ' boss' : '');
      card.appendChild(foeIconCanvas(type, def.boss ? 38 : 32));
      const body = document.createElement('div'); body.className = 'foe-body';
      const tags = foeTags(type).map((t) => '<em class="ftag ' + t[1] + '">' + t[0] + '</em>').join('');
      const res = Math.round((def.spiritResist || 0) * 100);
      body.innerHTML =
        '<div class="foe-top"><b>' + def.name + '</b>' + tags + '</div>' +
        '<div class="foe-role">' + (FOE_ROLE[type] || '') + '</div>' +
        '<div class="foe-stats"><span>HP <b>' + SV.fmt(def.hp) + '</b></span> · <span>SPD <b>' + def.speed + '</b></span> · <span>GOLD <b>' + def.gold + '</b></span> · <span>LEAK <b>' + (def.leak || 1) + '</b></span> · <span>ARM <b>' + (def.armor || 0) + '</b></span> · <span>RES <b>' + res + '%</b></span></div>';
      card.appendChild(body); wrap.appendChild(card);
    });
  })();

  /* ---------------- refs ---------------- */
  const stage = $('stage'), canvas = $('game');
  const titleScreen=$('titleScreen');
  function enterMenu(){
    titleScreen.classList.add('hidden');
    stage.inert=false;
    unlockAudio(); A.sfx('select');
  }
  titleScreen.onclick=enterMenu;
  $('backTitle').onclick=()=>{
    stage.inert=true;
    titleScreen.classList.remove('hidden');
  };
  const overlays = { menu: $('menu'), howto: $('howto'), pause: $('pause'), result: $('result') };
  const hud = {
    wave: $('hudWave'), lives: $('hudLives'), gold: $('hudGold'),
    spiritTxt: $('hudSpiritTxt'), spiritFill: $('hudSpiritFill'), spiritWrap: $('spiritWrap'),
    nextBtn: $('btnNext'), nextLabel: $('nextLabel'), nextVal: $('nextVal'),
    speed: $('btnSpeed'), statLives: $('statLives'), statGold: $('statGold')
  };
  const buildRow = $('buildRow'), artRow = $('artRow'), selPanel = $('selPanel'), statusBar = $('statusBar');
  let toastTimer = 0, manualFrom = 'menu', manualPage = 'basics', audioReady = false;
  let selRefs = { up: null, sell: null, tgt: null, cov: null, close: null };
  const prev = {};
  let menuDiff = prefs.diff;

  /* ============================================================
     MENU / PREFS
     ============================================================ */
  // Preserve existing village records under their original trial keys.
  // Keep the best campaign rating independent from the score (including endless runs).
  const ratings=loadJSON('sv_stars_v1',{})||{};
  function stars(id,diff){
    // Earlier score records retain victory but not remaining lives.
    const previous=bestData[id==='village'?diff:id+'_'+diff];
    const cleared=previous&&(previous.win||previous.wave>SV.FINAL_WAVE);
    return SV.clamp(Math.floor(Number(ratings[id+'_'+diff])||0),cleared?1:0,3);
  }
  function starCount(){
    let total=0;
    for(const m of SV.maps)for(const d of Object.keys(SV.DIFFICULTIES))total+=stars(m.id,d);
    return total;
  }
  if(!SV.charms[prefs.charm] || SV.charms[prefs.charm].stars>starCount())prefs.charm=0;
  function applySettings(){
    Object.assign(SV.settings,{shake:prefs.shake,particles:prefs.particles,quick:prefs.quick,charm:prefs.charm});
    A.setLevels(prefs.musicLevel/100,prefs.effectLevel/100);
  }
  applySettings();

  let panel=null, panelTrigger=null;
  function openPanel(id,trigger){
    panel=$(id);
    panelTrigger=trigger;
    for(const el of stage.children)if(el!==panel)el.inert=true;
    panel.classList.remove('hidden');
    panel.querySelector('button:not(:disabled),input').focus({preventScroll:true});
  }
  function closePanel(){
    if(!panel)return;
    const choice=panel.id==='pathPicker';
    panel.classList.add('hidden');
    for(const el of stage.children)el.inert=false;
    panel=null;
    if(choice){
      game.state='playing';
      A.duck(false);
      if(document.hidden||!document.hasFocus())pauseGame();
    }else if(panelTrigger)panelTrigger.focus({preventScroll:true});
  }
  for(const id of ['pathCancel','optionsDone','journalDone'])$(id).onclick=closePanel;
  for(const id of ['openOptions','pauseOptions'])$(id).onclick=()=>openPanel('options',$(id));
  for(const id of ['shake','particles','quick','musicLevel','effectLevel']){
    const input=$(id), slider=input.type==='range';
    if(slider)input.value=prefs[id];
    else input.checked=prefs[id];
    const sync=()=>{
      if(slider)input.nextElementSibling.textContent=input.value+'%';
    };
    sync();
    input.oninput=()=>{
      prefs[id]=slider?Number(input.value):input.checked;
      applySettings(); sync(); saveJSON(STORE_PREFS,prefs);
    };
    if(id==='effectLevel')input.onchange=()=>A.sfx('select');
  }

  function refreshCharms(){
    const total=starCount();
    $('openJournal').textContent='★ '+total+'/36 · '+(prefs.charm?SV.charms[prefs.charm].name:'Charms');
    $('starTotal').textContent=total+' / 36 stars earned';
    $('charmCards').replaceChildren();
    SV.charms.forEach((item,i)=>{
      const b=document.createElement('button');
      b.disabled=total<item.stars;
      b.setAttribute('aria-pressed',String(i===prefs.charm));
      b.innerHTML='<b>'+item.name+'</b><span>'+item.desc+'</span><strong>'+(b.disabled?'★ '+item.stars:i===prefs.charm?'Equipped':'Equip')+'</strong>';
      b.onclick=()=>{
        prefs.charm=i;
        applySettings();saveJSON(STORE_PREFS,prefs);
        refreshMenuDiff();A.sfx('select');
        $('charmCards').children[i].focus();
      };
      $('charmCards').append(b);
    });
  }
  $('openJournal').onclick=()=>openPanel('journal',$('openJournal'));

  function choosePath(t,cost){
    closeWavePreview(true);
    game.state='choosing'; A.duck(true);
    $('pathLabel').textContent=SV.TOWERS[t.order].short+' · RANK 3 · '+cost+' GOLD · PAUSED';
    const wrap=$('pathCards'); wrap.replaceChildren();
    SV.paths[t.order].forEach(([name,desc],i)=>{
      const b=document.createElement('button');
      b.className='path-option';
      const portrait=i?S.attackFrame((t.order==='outlaw'&&i===1)?'outlawShotgun':t.order,3,2):S.towerFrame(t.order,3,0);
      const cv=S.canvas(72,88), brush=cv.getContext('2d');
      if(i){brush.translate(72,0);brush.scale(-1,1);}
      brush.drawImage(portrait,0,0);
      b.innerHTML='<b>'+(i+1)+' · '+name+'</b><span>'+desc+'</span>';
      b.prepend(cv);
      b.onclick=()=>{
        closePanel();
        if(game.selectedTower===t && game.state==='playing')game.upgradeSelected(i);
      };
      wrap.append(b);
    });
    openPanel('pathPicker');
  }


  const recordKey=id=>SV.map.id==='village'?id:SV.map.id+'_'+id;
  const mapButtons=SV.maps.map(map=>{
    const b=document.createElement('button');
    b.type='button'; b.className='map-btn'; b.dataset.map=map.id;
    const preview=S.canvas(240,105), ctx=preview.getContext('2d');
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(map.background,0,0,240,105);
    b.append(preview,map.name);
    const rating=document.createElement('span');rating.className='map-rating';b.append(rating);
    b.addEventListener('click',()=>{
      if(game.state!=='menu') return;
      SV.setMap(map.id);
      prefs.map=map.id;
      saveJSON(STORE_PREFS,prefs);
      refreshMenuDiff();
      unlockAudio(); A.sfx('click');
    });
    $('mapRow').appendChild(b);
    return b;
  });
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
    for(const b of mapButtons) b.setAttribute('aria-pressed',String(b.dataset.map===SV.map.id));
    refreshCharms();
    for(const b of mapButtons){
      const n=stars(b.dataset.map,menuDiff);
      b.querySelector('.map-rating').innerHTML='★'.repeat(n)+'<span style="color:#637994">'+'★'.repeat(3-n)+'</span>';
      b.title=n+' of 3 stars on '+SV.DIFFICULTIES[menuDiff].name;
    }
    $('mapHint').textContent=SV.map.hint;
    Object.keys(diffButtons).forEach((k) => diffButtons[k].classList.toggle('sel', k === menuDiff));
    const d = {...SV.DIFFICULTIES[menuDiff]};
    const charm=SV.charms[prefs.charm];
    d.gold+=charm.gold||0;d.lives+=charm.lives||0;
    for(const [key,button] of Object.entries(diffButtons)){
      const trial=SV.DIFFICULTIES[key];
      button.querySelector('.d-tag').textContent=trial.label.toUpperCase()+' · '+(trial.lives+(charm.lives||0))+' LIVES';
    }
    $('diffDesc').innerHTML = d.name.toUpperCase() + ' — ' + d.desc + ' <span>' + d.gold + ' gold · ' + d.lives + ' lives · ' + Math.round(d.hp * 100) + '% foe HP</span>';
    updateBestLine();
  }
  function updateBestLine() {
    const parts = ['wanderer', 'vanguard', 'legend'].map((id) => {
      const rec = bestData[recordKey(id)], d = SV.DIFFICULTIES[id];
      return '<span class="bl-item">' + d.name.toUpperCase() + ': ' + (rec ? '<b>' + SV.fmt(rec.score) + '</b> (Wave ' + rec.wave + ')' : '—') + '</span>';
    });
    $('bestLine').innerHTML = '<span class="star">★</span> ' + parts.join('');
  }
  (function renderRoster() {
    const wrap = $('roster');
    HERO.forEach((h) => {
      const card = document.createElement('div'); card.className = 'roster-card'; card.style.setProperty('--c', h.color);
      const cv = S.towerPortrait(h.order, 3, 2.25); cv.className = 'px'; cv.style.width = '32px'; cv.style.height = '39px';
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
    txt.innerHTML = '<span class="bc-name">' + def.short + '</span><span class="bc-cost">' + def.cost + '</span>';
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

  /* Next-rank stat deltas (value + change vs the current rank) for the upgrade preview line. */
  function nextRankBits(order, cur, nxt) {
    if (order === 'shrine') {
      const a0 = Math.round(cur.aura * 100), a1 = Math.round(nxt.aura * 100);
      return [['AURA', '+' + a1 + '%', '+' + (a1 - a0) + '%'], ['RNG', nxt.range, '+' + (nxt.range - cur.range)]];
    }
    if (order === 'mechanic') {
      const bits = [['SPAWN', nxt.interval.toFixed(1) + 's', (nxt.interval - cur.interval).toFixed(1) + 's'], ['DMG%', Math.round(nxt.pct * 100) + '%', '+' + Math.round((nxt.pct - cur.pct) * 100) + '%']];
      if (nxt.charges !== cur.charges) bits.push(['CHARGES', nxt.charges, '+' + (nxt.charges - cur.charges)]);
      return bits;
    }
    const bits = [['DMG', nxt.dmg, '+' + (nxt.dmg - cur.dmg)], ['RNG', nxt.range, '+' + (nxt.range - cur.range)]];
    if (order === 'kaze') {
      bits.push(['FAN', '×' + (1 + (nxt.extra || 0)), '+' + (nxt.extra - (cur.extra || 0))]);
    } else if (order === 'ember') {
      if (nxt.cleave !== cur.cleave) bits.push(['CLEAVE', nxt.cleave, '+' + (nxt.cleave - cur.cleave)]);
      if (nxt.burnDps && nxt.burnDps !== cur.burnDps) bits.push(['BURN', nxt.burnDps + '/s', cur.burnDps ? '+' + (nxt.burnDps - cur.burnDps) : 'NEW']);
      if (nxt.spinEvery) bits.push(['SPIN', '1/' + nxt.spinEvery, 'NEW']);
    } else if (order === 'hex') {
      const s0 = Math.round(cur.slowPct * 100), s1 = Math.round(nxt.slowPct * 100);
      if (s1 !== s0) bits.push(['SLOW', s1 + '%', '+' + (s1 - s0) + '%']);
      if (nxt.mark) bits.push(['MARK', '+' + Math.round(nxt.mark * 100) + '%', 'NEW']);
      else if (nxt.splash !== cur.splash) bits.push(['SPLASH', nxt.splash, '+' + (nxt.splash - cur.splash)]);
    } else if (order === 'star') {
      if (!nxt.every) bits.push(['RATE', nxt.interval + 's', '']);
      else if (!cur.every) bits.push(['FINISHER', 'NOVA 1/' + nxt.every + ' (' + nxt.specialMult + '×)', 'NEW']);
      else bits.push(['NOVA', nxt.specialMult + '× every ' + nxt.every + ' shots', '+' + (nxt.specialMult - cur.specialMult).toFixed(1) + '×']);
    } else if (order === 'storm') {
      if (nxt.chain !== cur.chain) bits.push(['CHAIN', '×' + (1 + nxt.chain), '+' + (nxt.chain - cur.chain)]);
      if (nxt.stun) bits.push(['STUN', nxt.stun.toFixed(2) + 's', cur.stun ? '+' + (nxt.stun - cur.stun).toFixed(2) + 's' : 'NEW']);
    } else if (order === 'outlaw') {
      if (nxt.burst && nxt.burst !== cur.burst) bits.push(['BURST', '×' + nxt.burst, 'NEW']);
      if (nxt.lassoEvery && nxt.lassoEvery !== cur.lassoEvery) bits.push(['LASSO', '1/' + nxt.lassoEvery, 'NEW']);
    }
    return bits;
  }

  /* Context strip under the dock: armed hints, road-coverage scouting and idle tips.
     It lives outside the battlefield so it never hides a tile you could build on. */
  function renderStatusBar() {
    let html;
    if (game.buildMode) {
      const def = SV.TOWERS[game.buildMode];
      html = '<span class="sb-title" style="color:' + ORDER_COLOR[game.buildMode] + '">' + def.short + ' ARMED</span>' +
        '<span class="sb-sub">Place on a highlighted tile · <b>' + def.cost + 'g</b> · right-click or Esc cancels</span>' +
        '<span class="se-cov" id="seCoverage"></span>';
    } else if (game.artMode) {
      const art = SV.ARTS[game.artMode];
      html = '<span class="sb-title" style="color:' + art.color + '">' + art.name.toUpperCase() + ' ARMED</span>' +
        '<span class="sb-sub">' + art.desc + ' · click the road · Esc cancels</span>';
    } else if (game.selectedTower) {
      html = '<span class="sb-title" style="color:' + ORDER_COLOR[game.selectedTower.order] + '">TOWER SELECTED</span>' +
        '<span class="sb-sub">Upgrade, sell or retarget it here · click open ground or press <b>Esc</b> for the build bar</span>';
    } else {
      html = '<span class="sb-sub sb-idle">Arm an order with <b>1–8</b> or a Spirit Art with <b>Q W E R</b> · click a placed tower to inspect it · <b>V</b> scouts the next wave</span>';
    }
    statusBar.innerHTML = html;
    selRefs.cov = statusBar.querySelector('#seCoverage');
  }

  function renderSelPanel() {
    const t = game.selectedTower;
    selRefs = { up: null, sell: null, tgt: null, cov: null, close: null };
    delete prev.covKey;
    /* The tower inspector drops into the dock as a drawer, so while it is open
       it replaces the build bar instead of floating over the battlefield. */
    selPanel.classList.toggle('show', !!t);
    renderStatusBar();
    if (!t) { selPanel.innerHTML = ''; return; }
    const def = SV.TOWERS[t.order], st = game.towerStats(t), col = ORDER_COLOR[t.order];
    const isShrine = t.order === 'shrine';
    const isMechanic = t.order === 'mechanic';
    const maxed = t.lvl >= 3, cost = maxed ? 0 : def.upgradeCosts[t.lvl - 1];
    const refund = Math.floor(t.totalSpent * 7 / 10);
    const boost = (isShrine || isMechanic) ? 0 : game.auraBoost(t);
    const cov = isMechanic ? 0 : SV.roadCoverage(t.col, t.row, st.range).length;
    let statsHtml, infoTitle;
    if (isShrine) {
      const n = game.auraBoostedCount(t);
      statsHtml = '<span>AURA <b>+' + Math.round(st.aura * 100) + '%</b></span><span>RNG <b>' + st.range + '</b></span><span>BOOSTING <b>' + n + '</b></span><span>COVERS <b>' + cov + '</b></span>';
      infoTitle = 'Shrine aura: +' + Math.round(st.aura * 100) + '% attack damage to nearby attackers within range ' + st.range + ' (strongest aura applies; does not boost Ember burn, Forge mines or Spirit Arts) · covers ' + cov + ' road tiles · ' + t.kills + ' kills · ' + SV.fmt(t.damage) + ' damage dealt';
    } else if (isMechanic) {
      statsHtml = '<span>SPAWN <b>' + st.interval.toFixed(1) + 's</b></span><span>DMG% <b>' + Math.round(st.pct * 100) + '%</b></span><span>CHARGES <b>' + st.charges + '</b></span>';
      infoTitle = 'Deploys a mine every ' + st.interval.toFixed(1) + 's that rolls backward along the road, dealing ' + Math.round(st.pct * 100) + '% of a foe\'s current health as true damage on contact (up to ' + st.charges + ' hit' + (st.charges === 1 ? '' : 's') + ' before it burns out) · ' + t.kills + ' kills · ' + SV.fmt(t.damage) + ' damage dealt';
    } else {
      let extra;
      if (t.order === 'kaze') extra = 'FAN ×' + (1 + (st.extra || 0));
      else if (t.order === 'ember') extra = 'CLEAVE ' + st.cleave + (st.burnDps ? ' · BURN ' + st.burnDps + '/s' : '');
      else if (t.order === 'hex') extra = 'SLOW ' + Math.round(st.slowPct * 100) + '%' + (st.mark ? ' · MARK +' + Math.round(st.mark * 100) + '%' : '');
      else if (t.order === 'storm') extra = 'CHAIN ×' + (1 + st.chain) + (st.stun ? ' · STUN ' + st.stun + 's' : '');
      else if (t.order === 'star') extra = st.every ? 'NOVA 1/' + st.every : 'LONG RANGE';
      else if (t.order === 'outlaw') extra = st.lassoEvery ? 'LASSO 1/' + st.lassoEvery : st.burst > 1 ? 'BURST ×' + st.burst : 'QUICKDRAW';
      else extra = 'CLEAVE ' + st.cleave + (st.spinEvery ? ' · SPIN 1/' + st.spinEvery : '');
      statsHtml = '<span>DMG <b>' + st.dmg + (boost > 0 ? '<i class="boost">+' + Math.round(boost * 100) + '%</i>' : '') + '</b></span><span>RNG <b>' + st.range + '</b></span><span>' + extra + '</span><span>COVERS <b>' + cov + '</b></span>';
      infoTitle = 'Attack every ' + st.interval + 's · ' + st.dmg + ' ' + def.dmgType + ' dmg' + (boost > 0 ? ' (+' + Math.round(boost * 100) + '% shrine aura)' : '') + ' · range ' + st.range + ' · covers ' + cov + ' road tiles · ' + t.kills + ' kills · ' + SV.fmt(t.damage) + ' damage dealt';
    }
    let nextHtml, nextTitle;
    if (maxed) {
      nextHtml = '<span class="sn-tag max">PATH '+(t.branch+1)+'</span> '+SV.paths[t.order][t.branch][1];
      nextTitle = st.title + ' is at maximum rank.';
    } else {
      const nxt = def.levels[t.lvl];
      const bits = nextRankBits(t.order, st, nxt);
      nextTitle = 'Upgrade to Rank ' + (t.lvl + 1) + ' — ' + nxt.title + ' (' + cost + ' gold): ' + bits.map((b) => b[0] + ' ' + b[1] + (b[2] ? ' (' + b[2] + ')' : '')).join(' · ');
      nextHtml = '<span class="sn-tag">NEXT R' + (t.lvl + 1) + '</span> <span class="sn-name">' + nxt.title + '</span>' +
        bits.map((b) => ' <span class="sn-sep">·</span> ' + b[0] + ' <b>' + b[1] + '</b>' + (b[2] ? ' <i class="sn-d">' + b[2] + '</i>' : '')).join('');
    }
    const third = (isShrine || isMechanic)
      ? '<span class="sbtn aura" title="' + (isShrine ? 'Shrine Maidens never attack — their aura boosts nearby attack damage only' : 'Workshops deploy mines automatically — no target needed') + '">' + (isShrine ? 'AURA' : 'AUTO') + '</span>'
      : '<button class="sbtn tgt" id="btnTarget" type="button" title="Cycle targeting mode: First / Strong / Near (T)">' + game.targetName(t.targetMode).toUpperCase() + '</button>';
    selPanel.innerHTML =
      '<div class="sel">' +
        '<canvas class="sel-portrait px" width="108" height="132"></canvas>' +
        '<div class="sel-main">' +
          '<div class="sel-top"><span class="sel-name" style="color:' + col + '">' + def.short + '</span><span class="sel-rank">' + st.title + '</span><span class="sel-lvl">R' + t.lvl + '</span></div>' +
          '<div class="sel-stats" title="' + infoTitle + '">' + statsHtml + '</div>' +
          '<div class="sel-next" title="' + nextTitle + '">' + nextHtml + '</div>' +
          '<div class="sel-actions">' +
            '<button class="sbtn up' + (maxed ? ' maxed' : '') + '" id="btnUpgrade" type="button" title="' + nextTitle + (maxed ? '' : ' (U)') + '">' + (maxed ? 'MAX RANK' : (t.lvl===2?'PATH ':'UP ') + cost + 'g') + '</button>' +
            '<button class="sbtn sell" id="btnSell" type="button" title="Sell this tower for ' + refund + ' gold (X)">+' + refund + 'g</button>' +
            third +
          '</div>' +
        '</div>' +
        '<button class="sel-close" id="btnDeselect" type="button" title="Close the inspector and bring the build bar back (Esc)">✕ BUILD</button>' +
      '</div>';
    const pc = selPanel.querySelector('.sel-portrait');
    if (pc) { const pctx = pc.getContext('2d'); pctx.imageSmoothingEnabled = false; pctx.drawImage(S.towerFrame((t.order==='outlaw'&&t.branch===1)?'outlawShotgun':t.order,t.lvl,0),0,0,pc.width,pc.height); }
    selRefs.up = selPanel.querySelector('#btnUpgrade');
    selRefs.sell = selPanel.querySelector('#btnSell');
    selRefs.tgt = selPanel.querySelector('#btnTarget');
    selRefs.close = selPanel.querySelector('#btnDeselect');
    if (selRefs.up) selRefs.up.addEventListener('click', () => { unlockAudio(); game.upgradeSelected(); selRefs.up && selRefs.up.blur(); });
    if (selRefs.sell) selRefs.sell.addEventListener('click', () => { unlockAudio(); game.sellSelected(); });
    if (selRefs.tgt) selRefs.tgt.addEventListener('click', () => { unlockAudio(); game.cycleTarget(); selRefs.tgt && selRefs.tgt.blur(); });
    if (selRefs.close) selRefs.close.addEventListener('click', () => { unlockAudio(); game.cancelModes(); });
  }

  /* ============================================================
     HUD
     ============================================================ */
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
    // placement coverage readout while an order is armed
    if (selRefs.cov) {
      const bm = g.buildMode, cell = g.mouse.cell;
      const covKey = bm + '|' + (cell ? cell.c + ',' + cell.r : '-') + '|' + (g.gold >= SV.TOWERS[bm].cost ? 1 : 0) + '|' + (g.state === 'playing' ? 1 : 0);
      if (prev.covKey !== covKey) {
        prev.covKey = covKey;
        const def = SV.TOWERS[bm];
        let html;
        if (g.state !== 'playing') html = '';
        else if (!cell) html = 'Hover a tile to scout coverage';
        else if (!SV.isBuildable(cell.c, cell.r)) html = 'Blocked — pick open ground';
        else if (g.occupied.has(g.key(cell.c, cell.r))) html = 'Tile occupied';
        else if (g.gold < def.cost) html = 'Not enough gold for this order';
        else if (bm === 'mechanic') html = 'Rolls mines along the whole road';
        else {
          const n = SV.roadCoverage(cell.c, cell.r, def.levels[0].range).length;
          html = 'Covers <b>' + n + '</b> road tile' + (n === 1 ? '' : 's') + ' · range ' + def.levels[0].range;
        }
        selRefs.cov.innerHTML = html;
      }
    }
    if (waveOpen) renderWavePreview(false);
    canvas.classList.toggle('armed', !!(g.buildMode || g.artMode));
  }

  /* ---------------- toast ---------------- */
  function showToast(msg, type) {
    const el = $('toast'); el.textContent = msg; el.className = 'show ' + (type || 'info');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 1900);
  }
  function hideToast() { clearTimeout(toastTimer); $('toast').className = ''; }

  /* ============================================================
     WAVE PREVIEW + FOE ICONS (V / click WAVE in the HUD)
     ============================================================ */
  function foeTags(type) {
    const def = SV.ENEMIES[type] || {}, tags = [];
    if (def.boss) tags.push(['BOSS', 'boss']);
    if (def.flying) tags.push(['FLYER', 'fly']);
    if (def.splitInto) tags.push(['SPLITS ×' + (def.splitCount || 2), 'split']);
    if (def.heal) tags.push(['HEALER', 'heal']);
    if (def.sprint) tags.push(['SPRINT', 'fly']);
    if (def.shell) tags.push(['SHELL', 'split']);
    if (def.hasteRadius) tags.push(['HASTE', 'heal']);
    return tags;
  }
  function foeIconCanvas(type, cssH) {
    const frame = S.enemyFrame(type, 0);
    const def = SV.ENEMIES[type] || {};
    const c = S.canvas(frame.width, frame.height), x = c.getContext('2d');
    x.imageSmoothingEnabled = false; x.drawImage(frame, 0, 0);
    const h = cssH || (def.boss ? 34 : 28);
    c.style.height = Math.round(h) + 'px';
    c.style.width = Math.round(h * frame.width / frame.height) + 'px';
    c.className = 'px';
    return c;
  }

  let waveOpen = false, waveSig = '';

  function wavePreviewModel() {
    const g = game, diff = SV.DIFFICULTIES[g.diffId] || SV.DIFFICULTIES.vanguard;
    const active = g.state === 'playing' && g.phase === 'wave' && g.waveActive;
    const n = active ? g.wave : g.wave + 1;
    const wd = SV.getWave(n);
    const hpMult = SV.hpWaveMult(n) * diff.hp, spMult = SV.speedWaveMult(n) * diff.speed;
    const rows = new Map();
    const add = (type, count, hp, mult) => {
      if (!count || !SV.ENEMIES[type]) return;
      let r = rows.get(type);
      if (!r) { r = { type, count: 0, hp: 0, mult: 1 }; rows.set(type, r); }
      r.count += count;
      if (hp > r.hp) r.hp = hp;
      if ((mult || 1) > r.mult) r.mult = mult || 1;
    };
    if (active) {
      for (const q of g.spawnQueue) {
        const def = SV.ENEMIES[q.type], m = q.mult || 1;
        add(q.type, 1, def.hp * hpMult * m, m);
      }
      for (const e of g.enemies) if (!e.dead) add(e.type, 1, e.maxHp, e.rewardMult || 1);
    } else {
      for (const grp of wd.groups) {
        const def = SV.ENEMIES[grp.type], m = grp.endlessBoss || 1;
        add(grp.type, grp.count, def.hp * hpMult * m, m);
      }
    }
    const list = [...rows.values()].sort((a, b) => {
      const ba = SV.ENEMIES[a.type].boss ? 1 : 0, bb = SV.ENEMIES[b.type].boss ? 1 : 0;
      return ba - bb || FOE_ORDER.indexOf(a.type) - FOE_ORDER.indexOf(b.type);
    });
    return { active, n, wd, diff, hpMult, spMult, rows: list };
  }

  function renderWavePreview(force) {
    const g = game, m = wavePreviewModel();
    const alive = m.rows.reduce((a, r) => a + r.count, 0);
    const bonus = m.active ? 0 : Math.max(0, Math.min(10, Math.floor(g.prepTimer / 2)));
    const sig = [g.state, g.phase, g.diffId, m.n, m.wd.title, alive, g.spawnQueue.length, bonus, m.rows.length].join('|');
    if (!force && sig === waveSig) return;
    waveSig = sig;
    $('wpKicker').textContent = 'WAVE ' + m.n + (m.n > SV.FINAL_WAVE ? ' · ENDLESS' : ' / ' + SV.FINAL_WAVE) + (m.active ? ' · IN PROGRESS' : ' PREVIEW');
    $('wpTitle').textContent = m.wd.title;
    $('wpSub').textContent = m.active
      ? 'Remaining on the ' + m.diff.name + ' trial — queued spawns and living foes, splits included'
      : 'Incoming roster on the ' + m.diff.name + ' trial — ' + (g.phase === 'intermission' ? 'intermission' : 'preparation') + ' phase';
    const list = $('wpList'); list.innerHTML = '';
    let totalLeak = 0, slimes = 0, boss = null;
    m.rows.forEach((r) => {
      const def = SV.ENEMIES[r.type];
      totalLeak += r.count * (def.leak || 1);
      if (def.splitInto) slimes += r.count;
      if (def.boss) boss = r;
      const chip = document.createElement('div');
      chip.className = 'wp-foe' + (def.boss ? ' boss' : '');
      chip.appendChild(foeIconCanvas(r.type, def.boss ? 32 : 26));
      const body = document.createElement('div'); body.className = 'wp-foe-body';
      const tags = foeTags(r.type).map((t) => '<em class="wp-foe-tag ' + t[1] + '">' + t[0] + '</em>').join('');
      const stats = ['<span class="hp">HP <b>' + SV.fmt(r.hp) + '</b></span>', 'SPD <b>' + Math.round(def.speed * m.spMult) + '</b>', 'LEAK <b>' + (def.leak || 1) + '</b>'];
      if (def.armor) stats.push('ARM <b>' + def.armor + '</b>');
      if (def.spiritResist) stats.push('RES <b>' + Math.round(def.spiritResist * 100) + '%</b>');
      if (def.boss) stats.push('GOLD <b>' + def.gold + '</b>');
      body.innerHTML =
        '<div class="wp-foe-top"><span class="wp-foe-name">' + def.name + '</span><span class="wp-foe-count">×' + r.count + '</span>' + tags + '</div>' +
        '<div class="wp-foe-stats">' + stats.join(' · ') + '</div>' +
        '<div class="wp-foe-role">' + (FOE_ROLE[r.type] || '') + '</div>';
      chip.appendChild(body); list.appendChild(chip);
    });
    let foot = '<span><b>' + SV.fmt(alive) + '</b> foe' + (alive === 1 ? '' : 's') + ' · up to <b>' + SV.fmt(totalLeak) + '</b> ' + (totalLeak === 1 ? 'life' : 'lives') + ' at stake' + (slimes ? ' <span class="wp-note">(before splits)</span>' : '') + '</span>' +
      '<span>Foe HP ×<b>' + m.hpMult.toFixed(2) + '</b> · speed ×<b>' + m.spMult.toFixed(2) + '</b></span>';
    if (boss) {
      const bd = SV.ENEMIES[boss.type];
      foot += '<span class="wp-boss-warn">BOSS · ' + bd.name + (boss.mult > 1.01 ? ' (×' + boss.mult.toFixed(2) + ' HP)' : '') + ' — ' + (FOE_ROLE[boss.type] || '') + ' · leaks ' + (bd.leak || 1) + ' lives</span>';
    }
    foot += m.active
      ? '<span class="wp-call">Wave in progress — clear every foe to earn the wave bonus</span>'
      : '<span class="wp-call">Press Space or click NEXT to call early for +' + bonus + ' gold</span>';
    $('wpFoot').innerHTML = foot;
  }

  function openWavePreview() {
    if (game.state !== 'playing') return;
    waveOpen = true;
    hideToast();
    $('wavePreview').classList.remove('hidden');
    renderWavePreview(true);
    A.sfx('click');
  }
  function closeWavePreview(silent) {
    const was = waveOpen || !$('wavePreview').classList.contains('hidden');
    waveOpen = false;
    $('wavePreview').classList.add('hidden');
    if (was && !silent) A.sfx('click');
  }
  function toggleWavePreview() { if (waveOpen) closeWavePreview(); else openWavePreview(); }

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
    resetHudCache(); hideToast(); closeWavePreview(true);
    refreshMenuDiff(); renderSelPanel(); syncHUD();
  }
  function startRun(diffId) {
    unlockAudio(); A.sfx('click');
    hideAllOverlays(); hideToast(); closeWavePreview(true); waveSig = '';
    resetHudCache();
    const id = SV.DIFFICULTIES[diffId] ? diffId : menuDiff;
    if(panel)closePanel();
    A.duck(false);game.startRun(id);
    renderSelPanel(); syncHUD();
  }
  function pauseGame() {
    if (game.state !== 'playing') return;
    game.state = 'paused'; game.buildMode = null; game.artMode = null;
    closeWavePreview(true);
    A.duck(true);
    $('pauseSub').textContent = SV.map.name + ' · Wave ' + Math.max(1, game.wave) + ' · ' + (game.currentWaveTitle || 'The battle holds its breath.') + ' · ' + formatTime(game.time) + ' elapsed';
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
    const savedStars=stars(SV.map.id,info.difficulty);
    const earned=info.win?(info.leaks===0?3:game.lives>=game.startLives/2?2:1):0;
    if(Math.max(savedStars,earned)>(ratings[SV.map.id+'_'+info.difficulty]||0)){
      ratings[SV.map.id+'_'+info.difficulty]=Math.max(savedStars,earned);
      saveJSON('sv_stars_v1',ratings);
    }
    $('resStars').textContent=earned?'★'.repeat(earned)+'☆'.repeat(3-earned):'';
    const top=Object.entries(game.report.damage).sort((a,b)=>b[1]-a[1])[0];
    $('leader').textContent=(top?'Top order · '+SV.TOWERS[top[0]].short+' · '+SV.fmt(top[1])+' damage':'No tower damage')+
      '  /  '+game.towersBuilt+' built · '+game.report.upgrades+' upgrades';
    const prevRec = bestData[recordKey(info.difficulty)];
    const isBest = !prevRec || score > prevRec.score;
    if (isBest) {
      bestData[recordKey(info.difficulty)] = { score, wave: info.wave, win: !!info.win, kills: info.kills, date: Date.now() };
      saveJSON(STORE_BEST, bestData);
    }
    const diff = SV.DIFFICULTIES[info.difficulty], endless = !!info.endless, win = !!info.win;
    const rp = $('resultPanel'); rp.classList.toggle('defeat', !win);
    $('resKicker').textContent = win ? 'VICTORY · RIFT SEALED' : endless ? 'ENDLESS RIFT · RUN ENDED' : 'DEFEAT · THE VILLAGE FALLS';
    $('resTitle').textContent = win ? 'THE RIFT IS SEALED' : endless ? 'THE RIFT ENDURES' : 'THE VILLAGE FALLS';
    let sub;
    if (win) sub = 'All ' + SV.FINAL_WAVE + ' waves held on <b>' + diff.name + '</b>. The lanterns still burn.';
    else if (endless) sub = 'The vanguard pushed <b>' + Math.max(0, info.wave - SV.FINAL_WAVE) + '</b> endless wave' + (info.wave - SV.FINAL_WAVE === 1 ? '' : 's') + ' beyond the final wave on <b>' + diff.name + '</b>.';
    else sub = 'The road fell silent at <b>Wave ' + Math.max(1, info.wave) + '</b> on <b>' + diff.name + '</b>. Rally the orders and try again.';
    $('resSub').innerHTML = SV.map.name + ' · ' + sub;
    $('resScore').textContent = SV.fmt(score);
    $('resBadge').innerHTML = isBest ? '<span class="res-badge">NEW BEST!</span>' : '';
    const waveCell = info.wave > SV.FINAL_WAVE ? SV.FINAL_WAVE + ' (+' + (info.wave - SV.FINAL_WAVE) + ')' : Math.min(info.wave, SV.FINAL_WAVE) + ' / ' + SV.FINAL_WAVE;
    const cells = [
      ['WAVE REACHED', waveCell, ''],
      ['RIFT FOES SLAIN', SV.fmt(info.kills), 'teal'],
      ['GOLD EARNED', SV.fmt(info.goldEarned), 'gold'],
      ['LEAKS', SV.fmt(info.leaks), ''],
      ['TIME', formatTime(info.time), ''],
      ['TRIAL', diff.name.toUpperCase(), ''],
      ['DAMAGE',SV.fmt(game.damageDealt),'teal'],
      ['BOSSES SLAIN',game.report.bosses,'gold'],
      ['ARTS CAST',game.report.arts,'']
    ];
    $('resGrid').innerHTML = cells.map((c) => '<div class="res-stat"><span class="rs-k">' + c[0] + '</span><span class="rs-v ' + c[2] + '">' + c[1] + '</span></div>').join('');
    $('btnEndless').classList.toggle('hidden', !win);
    overlays.pause.classList.add('hidden'); overlays.howto.classList.add('hidden');
    overlays.result.classList.remove('hidden');
    hideToast(); closeWavePreview(true);
  }

  /* ============================================================
     GAME INSTANCE
     ============================================================ */
  const game = new SV.Game(canvas, {
    onModeChange: () => { renderSelPanel(); syncHUD(); },
    onToast: showToast,
    onTowerPlaced: () => { renderSelPanel(); syncHUD(); },
    onWaveClear: () => { bump(hud.statGold); },
    choosePath,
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
  $('statWave').addEventListener('click', () => {
    unlockAudio();
    if (game.state === 'playing') toggleWavePreview();
  });
  $('wpClose').addEventListener('click', () => closeWavePreview());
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
  const DIGIT_TO_ORDER = { Digit1: 'kaze', Digit2: 'ember', Digit3: 'hex', Digit4: 'star', Digit5: 'storm', Digit6: 'shrine', Digit7: 'mechanic', Digit8: 'outlaw', Numpad1: 'kaze', Numpad2: 'ember', Numpad3: 'hex', Numpad4: 'star', Numpad5: 'storm', Numpad6: 'shrine', Numpad7: 'mechanic', Numpad8: 'outlaw' };
  const KEY_TO_ART = { KeyQ: 'gale', KeyW: 'ember', KeyE: 'hex', KeyR: 'star' };
  window.addEventListener('keydown', (ev) => {
    if (screenHelp.open) return;
    if(!titleScreen.classList.contains('hidden')){
      if(['Space','Enter','NumpadEnter'].includes(ev.code)){
        ev.preventDefault();
        if(!ev.repeat)enterMenu();
      }
      return;
    }
    if(ev.repeat && game.state==='menu')return;
    if(panel){
      if(ev.code==='Escape'){ev.preventDefault();closePanel();}
      else if(panel.id==='pathPicker' && !ev.repeat && ['Digit1','Digit2'].includes(ev.code)){
        ev.preventDefault();$('pathCards').children[Number(ev.code.slice(-1))-1].click();
      }
      return;
    }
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
      else if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3' || code === 'Digit4') {
        ev.preventDefault(); showManualPage(['basics', 'orders', 'arts', 'bestiary'][+code.slice(-1) - 1]); A.sfx('click');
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
      case 'KeyV': ev.preventDefault(); toggleWavePreview(); break;
      case 'KeyP': ev.preventDefault(); pauseGame(); break;
      case 'Escape':
        ev.preventDefault();
        if (waveOpen) closeWavePreview();
        else if (game.buildMode || game.artMode || game.selectedTower) game.cancelModes();
        else pauseGame();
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
  window.addEventListener('blur', () => {
    if (game.state === 'playing') pauseGame();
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
    if(!stage.inert)game.render(now);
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
        state: game.state, phase: game.phase, map: SV.map.id, diff: game.diffId, wave: game.wave, gold: game.gold, lives: game.lives,
        spirit: +game.spirit.toFixed(1), enemies: game.enemies.filter((e) => !e.dead).length, towers: game.towers.length,
        kills: game.kills, leaks: game.leaks, speed: game.speed, prepTimer: +game.prepTimer.toFixed(2),
        buildMode: game.buildMode, artMode: game.artMode, queue: game.spawnQueue.length, endless: game.endlessMode,
        selected: game.selectedTower ? game.selectedTower.order + ' L' + game.selectedTower.lvl : null,
        best: JSON.parse(JSON.stringify(bestData))
      };
    }
  };
})();
