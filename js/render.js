/* Spirit Vanguard — canvas renderer
   Backing store 1920x840 (2x HiDPI). 960-space maps to the full canvas; the 480x210 pixel world is drawn at 4x. */
(function () {
  'use strict';
  const SV = window.SV, R = SV.Game.prototype, TAU = SV.TAU, C = SV.CELL, W = SV.W, H = SV.H;
  const S = SV.Sprites;
  const ORDER_COLOR = { kaze: '#55f2dc', ember: '#ff9a5a', hex: '#b77bff', star: '#ffe066', storm: '#ffe45c', shrine: '#ff9ec4', mechanic: '#8fd9b8', outlaw: '#e8a06a' };
  const BOSS_COLOR = { oni_lord: '#ff6b4a', serpent: '#55d7ff', sovereign: '#c06bff' };
  const rand = (a, b) => a + Math.random() * (b - a);

  R.render = function (now) {
    this.renderTime = now / 1000;
    const rt = this.renderTime, ctx = this.ctx;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#14261f'; ctx.fillRect(0, 0, 960, 420);
    ctx.save();
    const sh = SV.settings.shake && this.shake > 0 && this.state === 'playing' ? this.shake : 0;
    ctx.scale(2, 2);
    if (sh > 0) ctx.translate((Math.random() * 2 - 1) * sh * 0.55, (Math.random() * 2 - 1) * sh * 0.45);

    ctx.drawImage(SV.map.background, 0, 0);
    this.drawAmbient(ctx, rt);

    if (this.state === 'menu') {
      this.drawAttract(ctx, rt);
    } else {
      this.drawAurasGround(ctx, rt);
      this.drawZonesGround(ctx, rt);
      this.drawRangeAndGrid(ctx, rt);
      this.drawShadows(ctx);
      this.drawDepartures(ctx);
      this.drawActors(ctx, rt);
      this.drawGhost(ctx, rt);
      this.drawProjectiles(ctx, rt);
      this.drawEffects(ctx, rt);
      this.drawParticles(ctx);
      this.drawReticle(ctx, rt);
    }
    ctx.restore();

    // 960-space HUD overlays
    if (this.state !== 'menu') {
      this.drawBossBar(ctx);
      this.drawBanner(ctx);
      this.drawTexts(ctx);
      if (this.flashRed > 0) {
        ctx.fillStyle = 'rgba(255,45,70,' + (this.flashRed * 0.26).toFixed(3) + ')';
        ctx.fillRect(0, 0, 960, 420);
        const gr = ctx.createLinearGradient(0, 0, 0, 420);
        gr.addColorStop(0, 'rgba(255,30,60,' + (this.flashRed * 0.4).toFixed(3) + ')');
        gr.addColorStop(0.25, 'rgba(255,30,60,0)'); gr.addColorStop(0.75, 'rgba(255,30,60,0)');
        gr.addColorStop(1, 'rgba(255,30,60,' + (this.flashRed * 0.4).toFixed(3) + ')');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, 960, 420);
      }
      if (this.flashWhite > 0) {
        ctx.fillStyle = 'rgba(255,250,230,' + (this.flashWhite * 0.5).toFixed(3) + ')';
        ctx.fillRect(0, 0, 960, 420);
      }
    }
  };

  /* ---------------- ambient map life ---------------- */
  // Cached sprites break into a small grid of pieces. Armor falls, spirits rise.
  R.drawDepartures = function(ctx) {
    for(const d of this.departures) {
      const u=(this.time-d.start)/d.duration;
      if(u>=1)continue;
      const image=S.enemyFrame(d.type,0), n=d.boss?6:4;
      const w=image.width/n, h=image.height/n;
      ctx.save();
      ctx.translate(d.x,d.y+4);
      ctx.scale(d.facing,1);
      ctx.globalAlpha=0.87*(1-u);
      for(let i=0;i<n*n;i++){
        const c=i%n,r=Math.floor(i/n), drift=Math.sin(i*47+d.id);
        const dx=(c-n/2)*w*.3125+u*(drift*5+(c-n/2)*4);
        const dy=(r-n)*h*.3125+u*(d.heavy?17*u-11:-11)+drift*u*6;
        const k=1-u*u;
        ctx.drawImage(image,c*w,r*h,w,h,dx,dy,w*.3125*k,h*.3125*k);
      }
      ctx.restore();
    }
  };

  R.drawWeather = function(ctx,rt) {
    const m=SV.map;
    ctx.save();
    for(const [kind,c,r,w,h] of m.areas) {
      const x=c*C, y=r*C, width=w*C, height=h*C;
      if(kind==='sea'||kind==='pond'||kind==='water'){
        ctx.fillStyle='rgba(169,255,251,0.55)';
        for(let i=0;i<h;i++) {
          const px=x+5+Math.floor((rt*6+i*17)%(width-14));
          const py=y+6+i*C+Math.round(2*Math.sin(rt*2+i));
          ctx.fillRect(px,py,5,1);ctx.fillRect(px-3,py+2,2,1);
        }
      }
      if(kind==='maple'||kind==='sakura'||kind==='pine'||kind==='trees'||kind==='bamboo') {
        // Sample the existing canopy so swaying leaves match the map seed.
        const shift=Math.round(Math.sin(rt*1.7+c)*1.25);
        if(shift)ctx.drawImage(m.background,x,y,width,Math.floor(height*.46),x+shift,y,width,Math.floor(height*.46));
      }
      if(kind==='shrine'||kind==='dojo'){
        ctx.fillStyle='rgba(255,219,114,'+(.36+.24*Math.sin(rt*3+c))+')';
        ctx.fillRect(x+Math.floor(width/2)-4,y+Math.floor(height/2)+2,8,5);
      }
    }
    const snow=m.id==='frost';
    const count=SV.settings.particles?(snow?56:24):6;
    for(let i=0;i<count;i++){
      const depth=.5+(i%5)*.16;
      const x=(i*67+rt*depth*(snow?6:14)+Math.sin(i+rt*1.8)*4+W)%W;
      const y=(i*31+rt*depth*(snow?19:9))%H;
      ctx.fillStyle=m.motes[i%2];
      ctx.globalAlpha=.45+depth*.28;
      ctx.fillRect(Math.round(x),Math.round(y),snow?1:2,1);
      if(!snow&&Math.sin(i+rt*3)>.2)ctx.fillRect(Math.round(x)+1,Math.round(y)-1,1,1);
    }
    ctx.restore();
  };


  R.drawAmbient = function (ctx, rt) {
    this.drawWeather(ctx,rt);
    // lantern pools
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const L = SV.map.lanterns;
    for (let i = 0; i < L.length; i++) {
      const l = L[i], fl = 0.85 + Math.sin(rt * 5 + i * 1.7) * 0.12;
      const g = ctx.createRadialGradient(l.x + 1, l.y - 11, 1, l.x + 1, l.y - 11, 15);
      g.addColorStop(0, 'rgba(255,186,86,' + (0.26 * fl).toFixed(3) + ')');
      g.addColorStop(0.45, 'rgba(255,140,60,' + (0.1 * fl).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255,140,60,0)');
      ctx.fillStyle = g; ctx.fillRect(l.x - 15, l.y - 27, 32, 32);
      ctx.fillStyle = 'rgba(255,246,200,' + (0.55 + 0.4 * Math.abs(Math.sin(rt * 6 + i))) + ')';
      ctx.fillRect(l.x + 1, l.y - 12, 1, 1);
    }
    const {entryY,exitY}=SV.map;
    // entry rift pulse
    const rp = 0.75 + Math.sin(rt * 3.2) * 0.25;
    let g2 = ctx.createRadialGradient(2, entryY, 1, 2, entryY, 20);
    g2.addColorStop(0, 'rgba(255,90,160,' + (0.45 * rp).toFixed(3) + ')');
    g2.addColorStop(0.45, 'rgba(170,70,255,' + (0.24 * rp).toFixed(3) + ')');
    g2.addColorStop(1, 'rgba(120,50,255,0)');
    ctx.fillStyle = g2; ctx.fillRect(-10, entryY - 21, 32, 42);
    for (let i = 0; i < 4; i++) {
      const a = rt * 1.8 + i * 1.57, px = 3 + Math.cos(a) * 3, py = entryY + Math.sin(a) * 5;
      ctx.fillStyle = i % 2 ? 'rgba(255,140,190,0.9)' : 'rgba(200,120,255,0.85)';
      ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
    // torii plaque glint
    const tg = ctx.createRadialGradient(456, exitY-20, 1, 456, exitY-20, 15);
    tg.addColorStop(0, 'rgba(255,196,96,' + (0.16 + 0.06 * Math.sin(rt * 2.4)).toFixed(3) + ')');
    tg.addColorStop(1, 'rgba(255,160,80,0)');
    ctx.fillStyle = tg; ctx.fillRect(441, exitY-35, 30, 30);
    ctx.restore();

    // pond twinkles
    const tw = SV.map.glints;
    tw.forEach((p, i) => {
      const a = Math.abs(Math.sin(rt * 1.6 + i * 1.9));
      if (a > 0.35) { ctx.fillStyle = 'rgba(190,248,248,' + (a * 0.65).toFixed(2) + ')'; ctx.fillRect(p[0], p[1], 2 + (i % 2), 1); }
    });

    // Fireflies along the lanes.
    if(SV.settings.particles)for(let i=0;i<6;i++){
      ctx.fillStyle='rgba(255,232,140,'+(.55+.4*Math.sin(rt*2+i))+')';
      ctx.fillRect(Math.round((rt*4+i*79)%W),Math.round(17+i*34+Math.sin(rt+i)*8),1,1);
    }
  };

  R.drawAttract = function (ctx, rt) {
    const spots = [['kaze', 12, 6], ['ember', 15, 7], ['hex', 20, 6], ['star', 24, 5], ['storm', 24, 7], ['shrine', 28, 8], ['hex', 14, 11]];
    spots.forEach(([order, c, r], i) => {
      if (!SV.isBuildable(c,r)) return;
      const x = c * C + 7.5, y = r * C + 7.5;
      ctx.fillStyle = 'rgba(6,10,16,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + 8, 9, 3, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const col = ORDER_COLOR[order], gr = ctx.createRadialGradient(x, y - 2, 1, x, y - 2, 18);
      gr.addColorStop(0, hexA(col, 0.26)); gr.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = gr; ctx.fillRect(x - 18, y - 20, 36, 36); ctx.restore();
      const fr = S.towerFrame(order, 3, Math.floor(rt * 2 + i) % 2);
      ctx.drawImage(fr, 0, 0, S.TOWER_NW, S.TOWER_NH, x - S.TOWER_DW / 2, y + 9 - S.TOWER_DH, S.TOWER_DW, S.TOWER_DH);
    });
    // a few wisps drifting for life
    [140, 330, 520, 760, 940].forEach((d, i) => {
      const p = SV.pathPos((d + rt * 18 + i * 37) % SV.PATH.total);
      if (p.x < 40 || p.x > 440) return;
      const img = S.enemyFrame('wisp', Math.floor(rt * 6 + i) % 2);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(img, 0, 0, S.ENEMY_NW, S.ENEMY_NH, p.x - S.ENEMY_DW / 2, p.y + 6 - S.ENEMY_DH + Math.sin(rt * 4 + i) * 1.5, S.ENEMY_DW, S.ENEMY_DH);
      ctx.globalAlpha = 1;
    });
  };

  function hexA(hex, a) {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16), g = parseInt(h.substring(2, 4), 16), b = parseInt(h.substring(4, 6), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  /* ---------------- ground auras ---------------- */
  R.drawAurasGround = function (ctx, rt) {
    const now = this.time;
    ctx.save();
    // Shrine Order: rose-gold blessing aura around each shrine maiden
    for (const t of this.towers) {
      if (t.order !== 'shrine') continue;
      const sr = this.towerStats(t).range;
      const pulse = 0.5 + 0.5 * Math.sin(rt * 2.4 + t.id);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sg = ctx.createRadialGradient(t.x, t.y - 3, 4, t.x, t.y - 3, sr);
      sg.addColorStop(0, 'rgba(255,158,196,0.17)'); sg.addColorStop(0.55, 'rgba(255,120,170,0.07)'); sg.addColorStop(1, 'rgba(255,120,170,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(t.x, t.y - 3, sr, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,176,206,' + (0.26 + 0.18 * pulse).toFixed(2) + ')'; ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]); ctx.lineDashOffset = -rt * 6;
      ctx.beginPath(); ctx.arc(t.x, t.y - 3, sr - 1, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      const n = 3 + t.lvl;
      for (let k = 0; k < n; k++) {
        const a = rt * 0.7 + k * TAU / n + t.id;
        const px = t.x + Math.cos(a) * sr * 0.84, py = t.y - 3 + Math.sin(a) * sr * 0.46;
        ctx.fillStyle = k % 2 ? 'rgba(255,225,236,0.85)' : 'rgba(255,158,196,0.85)';
        ctx.fillRect(Math.round(px), Math.round(py), 2, 1);
      }
      ctx.restore();
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.type === 'monk') {
        const pulse = 0.5 + 0.5 * Math.sin(rt * 3 + e.id);
        ctx.fillStyle = 'rgba(120,235,150,0.06)'; ctx.beginPath(); ctx.arc(e.x, e.y + 1, 34, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(140,240,160,' + (0.25 + 0.18 * pulse).toFixed(2) + ')'; ctx.lineWidth = 1;
        ctx.setLineDash([2, 3]); ctx.beginPath(); ctx.arc(e.x, e.y + 1, 30 + pulse * 4, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    for (const e of this.enemies) {
      if (e.dead || !e.boss) continue;
      if (e.type === 'sovereign' || e.type === 'serpent' || e.type === 'oni_lord') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const col = e.type === 'sovereign' ? '190,100,255' : e.type === 'serpent' ? '80,190,255' : '255,110,70';
        const rad = e.type === 'sovereign' ? 22 : 18;
        const g = ctx.createRadialGradient(e.x, e.y + 2, 2, e.x, e.y + 2, rad);
        g.addColorStop(0, 'rgba(' + col + ',' + (0.3 + 0.1 * Math.sin(rt * 4 + e.id)).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(e.x, e.y + 2, rad, rad * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
    }
    ctx.restore();
  };

  R.drawZonesGround = function (ctx, rt) {
    const now = this.time;
    for (const z of this.zones) {
      const fade = Math.min(1, Math.max(0, (z.until - now) / 0.35));
      const t = rt;
      ctx.save();
      ctx.globalAlpha = fade;
      if (z.kind === 'cyclone') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(z.x, z.y, 2, z.x, z.y, z.r);
        g.addColorStop(0, 'rgba(160,255,245,0.32)'); g.addColorStop(0.65, 'rgba(60,200,210,0.13)'); g.addColorStop(1, 'rgba(40,160,190,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(130,250,235,0.55)'; ctx.lineWidth = 1;
        for (let k = 0; k < 3; k++) {
          const rr = z.r * (0.42 + k * 0.22), dir = k % 2 ? -1 : 1, a0 = z.spin * dir + k * 2.1;
          ctx.beginPath(); ctx.arc(z.x, z.y, rr, a0, a0 + 1.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(z.x, z.y, rr, a0 + Math.PI, a0 + Math.PI + 1.2); ctx.stroke();
          const ax = z.x + Math.cos(a0 + 1.9) * rr, ay = z.y + Math.sin(a0 + 1.9) * rr;
          ctx.fillStyle = 'rgba(214,255,249,0.95)'; ctx.fillRect(Math.round(ax), Math.round(ay), 2, 2);
        }
        ctx.restore();
      } else if (z.kind === 'scorch') {
        ctx.fillStyle = 'rgba(40,16,12,0.34)'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const pulse = 0.55 + 0.3 * Math.sin(t * 6);
        const g = ctx.createRadialGradient(z.x, z.y, 1, z.x, z.y, z.r);
        g.addColorStop(0, 'rgba(255,170,70,' + (0.28 * pulse).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,90,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,150,65,0.7)'; ctx.lineWidth = 1.2;
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26 + 0.4, r0 = z.r * 0.35, r1 = z.r * 0.86;
          ctx.beginPath(); ctx.moveTo(z.x + Math.cos(a) * r0, z.y + Math.sin(a) * r0 * 0.8); ctx.lineTo(z.x + Math.cos(a + 0.2) * r1, z.y + Math.sin(a + 0.2) * r1 * 0.8); ctx.stroke();
        }
        ctx.restore();
      } else if (z.kind === 'domain') {
        ctx.fillStyle = 'rgba(24,10,46,0.5)'; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(z.x, z.y, 2, z.x, z.y, z.r);
        g.addColorStop(0, 'rgba(150,80,255,0.26)'); g.addColorStop(0.7, 'rgba(90,40,180,0.12)'); g.addColorStop(1, 'rgba(60,20,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(183,123,255,0.85)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(z.x, z.y, z.r - 1, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,106,213,0.5)'; ctx.lineWidth = 1;
        for (let k = 0; k < 8; k++) {
          const a = t * 0.5 + k * TAU / 8, rx = z.x + Math.cos(a) * (z.r - 4), ry = z.y + Math.sin(a) * (z.r - 4);
          ctx.fillStyle = k % 2 ? 'rgba(255,170,240,0.9)' : 'rgba(190,140,255,0.9)';
          ctx.fillRect(Math.round(rx) - 1, Math.round(ry) - 1, 2, 2);
        }
        // watching eye sigil
        ctx.strokeStyle = 'rgba(255,120,220,0.75)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r * 0.42, z.r * 0.22, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(z.x, z.y, z.r * 0.14, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(255,225,250,0.95)'; ctx.fillRect(Math.round(z.x) - 1, Math.round(z.y) - 1, 2, 2);
        ctx.restore();
      }
      ctx.restore();
    }
  };

  /* ---------------- range rings, ghost, grid ---------------- */
  R.drawRangeAndGrid = function (ctx, rt) {
    const now = this.time, mouse = this.mouse;
    ctx.save();
    // selected tower range
    const sel = this.selectedTower;
    if (sel && sel.lvl) {
      const st = this.towerStats(sel), col = ORDER_COLOR[sel.order];
      this.drawRangeCircle(ctx, sel.x, sel.y - 3, st.range, col, 0.1, 0.8, true);
    }
    if (this.buildMode) {
      const def = SV.TOWERS[this.buildMode], st = def.levels[0], cost = def.cost;
      // grid of buildable cells
      for (let r = 0; r < SV.ROWS; r++) {
        for (let c = 0; c < SV.COLS; c++) {
          if (!SV.isBuildable(c, r)) continue;
          const occ = this.occupied.has(this.key(c, r));
          if (occ) continue;
          ctx.fillStyle = 'rgba(150,255,205,0.055)';
          ctx.fillRect(c * C + 1, r * C + 1, C - 2, C - 2);
          ctx.fillStyle = 'rgba(190,255,225,0.28)';
          ctx.fillRect(c * C + 1, r * C + 1, 2, 1); ctx.fillRect(c * C + 1, r * C + 1, 1, 2);
          ctx.fillRect(c * C + C - 3, r * C + 1, 2, 1); ctx.fillRect(c * C + C - 2, r * C + 1, 1, 2);
          ctx.fillRect(c * C + 1, r * C + C - 2, 2, 1); ctx.fillRect(c * C + 1, r * C + C - 3, 1, 2);
          ctx.fillRect(c * C + C - 3, r * C + C - 2, 2, 1); ctx.fillRect(c * C + C - 2, r * C + C - 3, 1, 2);
        }
      }
      if (mouse.cell) {
        const c = mouse.cell.c, r = mouse.cell.r;
        const valid = SV.isBuildable(c, r) && !this.occupied.has(this.key(c, r)) && this.gold >= cost;
        const cx = c * C + C / 2, cy = r * C + C / 2;
        ctx.fillStyle = valid ? 'rgba(120,255,190,0.15)' : 'rgba(255,90,100,0.2)';
        ctx.fillRect(c * C, r * C, C, C);
        ctx.strokeStyle = valid ? '#b8ffe0' : '#ff7a86'; ctx.lineWidth = 1;
        ctx.strokeRect(c * C + 0.5, r * C + 0.5, C - 1, C - 1);
        const rng = valid ? st.range : 0;
        if (valid) {
          // mark the road tiles this placement would cover
          const cov = SV.roadCoverage(c, r, rng);
          ctx.fillStyle = 'rgba(255, 225, 130, 0.15)';
          for (let i = 0; i < cov.length; i++) ctx.fillRect(cov[i][0] * C + 1, cov[i][1] * C + 1, C - 2, C - 2);
          ctx.fillStyle = 'rgba(255, 236, 160, 0.9)';
          for (let i = 0; i < cov.length; i++) ctx.fillRect(cov[i][0] * C + C / 2 - 1, cov[i][1] * C + C / 2 - 1, 2, 2);
          this.drawRangeCircle(ctx, cx, cy - 3, rng, ORDER_COLOR[this.buildMode], 0.08, 0.85, true);
        }
      }
    }
    if (this.artMode && mouse.inField) {
      const info = SV.ARTS[this.artMode];
      const pulse = 0.5 + 0.5 * Math.sin(rt * 6);
      this.drawRangeCircle(ctx, mouse.x, mouse.y, info.radius, info.color, 0.14 + pulse * 0.05, 0.95, true);
      ctx.strokeStyle = hexA(info.color, 0.45); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, info.radius * (0.45 + 0.1 * pulse), 0, TAU); ctx.stroke();
    }
    ctx.restore();
  };

  R.drawRangeCircle = function (ctx, x, y, r, color, fillA, strokeA, dash) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = hexA(color, fillA); ctx.fill();
    ctx.strokeStyle = hexA(color, strokeA); ctx.lineWidth = 1;
    if (dash) ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.restore();
  };

  R.drawShadows = function (ctx) {
    ctx.fillStyle = 'rgba(5,9,14,0.34)';
    for (const t of this.towers) {
      ctx.beginPath(); ctx.ellipse(t.x, t.y + 8, 9, 3, 0, 0, TAU); ctx.fill();
    }
    for (const r of this.robots) {
      if (r.dead) continue;
      ctx.beginPath(); ctx.ellipse(r.x, r.y + 7, 8.2, 2.6, 0, 0, TAU); ctx.fill();
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      const rx = e.boss ? (e.type === 'serpent' ? 15 : 12) : e.radius + 2.6;
      const ry = e.boss ? 5 : Math.max(2.2, e.radius * 0.52 + 1.2);
      ctx.beginPath(); ctx.ellipse(e.x, e.y + (e.def.flying ? 1 : 5), rx, ry, 0, 0, TAU); ctx.fill();
    }
  };

  /* ---------------- actors ---------------- */
  R.drawActors = function (ctx, rt) {
    const actors = [];
    for (const t of this.towers) actors.push({ y: t.y + 7, kind: 't', ref: t });
    for (const e of this.enemies) if (!e.dead) actors.push({ y: e.y + 5 + (e.boss ? 1 : 0), kind: 'e', ref: e });
    for (const r of this.robots) if (!r.dead) actors.push({ y: r.y + 4, kind: 'r', ref: r });
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) {
      if (a.kind === 't') this.drawTower(ctx, a.ref, rt);
      else if (a.kind === 'e') this.drawEnemy(ctx, a.ref, rt);
      else this.drawRobot(ctx, a.ref, rt);
    }
  };

  R.drawRobot = function (ctx, r, rt) {
    // Same 72px art grid as foes and towers; four-frame roll (treads, key, embers).
    const frame = S.robotFrame(Math.floor(rt * 8 + r.id * 0.5));
    const bx = Math.round(r.x), by = Math.round(r.y) + 4;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(-1, 1);
    ctx.drawImage(frame, 0, 0, S.ROBOT_NW, S.ROBOT_NH, -S.ROBOT_ANCHOR.x, -S.ROBOT_ANCHOR.y, S.ROBOT_DW, S.ROBOT_DH);
    ctx.restore();
  };

  R.drawTower = function (ctx, t, rt) {
    const col = ORDER_COLOR[t.order], def = SV.TOWERS[t.order];
    const vk = (t.order === 'outlaw' && t.branch === 1) ? 'outlawShotgun' : t.order;
    const swing=t.fireAnim>0 ? 1-t.fireAnim/t.swingLength : 0;
    const frame = t.fireAnim>0 ? S.attackFrame(vk,t.lvl,swing<.23?1:swing<.65?2:3)
      : S.towerFrame(vk,t.lvl,Math.floor(rt*2.2+t.id*.7)&1);
    // aura
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (t.lvl >= 2) {
      const rad = 14 + t.lvl * 2;
      const g = ctx.createRadialGradient(t.x, t.y - 2, 1, t.x, t.y - 2, rad);
      g.addColorStop(0, hexA(col, t.lvl === 3 ? 0.34 : 0.2)); g.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g; ctx.fillRect(t.x - rad, t.y - 2 - rad, rad * 2, rad * 2);
    }
    if (t.lvl === 3) {
      for (let k = 0; k < 3; k++) {
        const a = rt * 2 + k * 2.09 + t.id;
        const px = t.x + Math.cos(a) * 11, py = t.y + 2 + Math.sin(a) * 4.6;
        ctx.fillStyle = hexA(col, 0.8); ctx.fillRect(Math.round(px), Math.round(py), 1, 1);
      }
      ctx.strokeStyle = hexA(col, 0.45); ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(t.x, t.y + 7, 11, 3.4, 0, rt * 1.4, rt * 1.4 + 2.5); ctx.stroke();
    }
    ctx.restore();

    // selected brackets
    if (this.selectedTower === t) {
      const pulse = 0.55 + 0.4 * Math.abs(Math.sin(rt * 4));
      ctx.strokeStyle = 'rgba(255,224,102,' + pulse.toFixed(2) + ')'; ctx.lineWidth = 1.3;
      const x0 = t.col * C + 0.5, y0 = t.row * C + 0.5, L = 4;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + L); ctx.lineTo(x0, y0); ctx.lineTo(x0 + L, y0);
      ctx.moveTo(x0 + C - 1 - L, y0); ctx.lineTo(x0 + C - 1, y0); ctx.lineTo(x0 + C - 1, y0 + L);
      ctx.moveTo(x0, y0 + C - 1 - L); ctx.lineTo(x0, y0 + C - 1); ctx.lineTo(x0 + L, y0 + C - 1);
      ctx.moveTo(x0 + C - 1 - L, y0 + C - 1); ctx.lineTo(x0 + C - 1, y0 + C - 1); ctx.lineTo(x0 + C - 1, y0 + C - 1 - L);
      ctx.stroke();
    }

    let ox = Math.round(t.x), oy = Math.round(t.y) + 9;
    const aim=t.fireAnim>0?t.swingAngle:t.angle;
    if(t.fireAnim>0) {
      const kick=Math.sin(swing*Math.PI)*(t.order==='ember'?3:-1.6);
      ox+=Math.round(Math.cos(aim)*kick); oy+=Math.round(Math.sin(aim)*kick);
    }
    const flip=(t.target||t.fireAnim>0)&&Math.cos(aim)<-.15;
    ctx.save();
    ctx.translate(ox, oy);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(frame, 0, 0, S.TOWER_NW, S.TOWER_NH, -S.TOWER_DW / 2, -S.TOWER_DH, S.TOWER_DW, S.TOWER_DH);
    ctx.restore();

    if(t.order==='shrine' && this.auraBoostedCount(t)){
      const phase=(this.time*.7+t.id*.23)%1;
      ctx.save();ctx.globalAlpha=.65*(1-phase);
      ctx.strokeStyle='#ffadd5';ctx.lineWidth=1;
      ctx.beginPath();ctx.ellipse(ox,oy-2,6+phase*11,2+phase*5,0,0,TAU);ctx.stroke();ctx.restore();
    }
    if(t.branch!=null){
      ctx.fillStyle='#101426';ctx.fillRect(ox-4,oy-4,9,4);
      ctx.fillStyle=t.branch===0?'#6cf8ed':'#ffe469';
      if(!t.branch)ctx.fillRect(ox-2,oy-3,5,2);
      else {ctx.fillRect(ox-3,oy-3,2,2);ctx.fillRect(ox+2,oy-3,2,2);}
    }
    // rank pips
    if (t.lvl > 1 && this.selectedTower === t) {
      for (let i = 0; i < t.lvl; i++) {
        ctx.fillStyle = i < t.lvl ? '#ffe066' : '#4a4030';
        ctx.fillRect(Math.round(t.x) - 5 + i * 4, Math.round(t.y) + 9, 2, 2);
      }
    }
    // blessing spark above any order empowered by a Shrine aura
    if (t.order !== 'shrine' && this.auraBoost(t) > 0) {
      const bob = Math.round(Math.sin(rt * 3.2 + t.id * 1.3) * 1.2);
      const bx = Math.round(t.x), by = Math.round(t.y) - 25 + bob;
      ctx.fillStyle = '#ff9ec4'; ctx.fillRect(bx - 3, by, 7, 1); ctx.fillRect(bx, by - 3, 1, 7);
      ctx.fillStyle = '#fff3c4'; ctx.fillRect(bx, by, 1, 1);
      ctx.fillRect(bx - 1, by - 1, 1, 1); ctx.fillRect(bx + 2, by - 1, 1, 1); ctx.fillRect(bx - 1, by + 2, 1, 1); ctx.fillRect(bx + 2, by + 2, 1, 1);
      if (Math.floor(rt * 2 + t.id) % 3 === 0) { ctx.fillStyle = 'rgba(255,225,236,0.85)'; ctx.fillRect(bx + 5, by + 7, 1, 1); }
    }
  };

  R.drawEnemy = function (ctx, e, rt) {
    const isBoss = e.boss, anchor = isBoss ? S.BOSS_ANCHOR : S.ENEMY_ANCHOR;
    const frameIdx = Math.floor(rt * (e.def.flying ? 7 : 5) + e.id * 0.37) & 1;
    const frames = S.enemyFrame(e.type, frameIdx);
    const whites = S.whiteEnemies[e.type];
    const bx = Math.round(e.x), by = Math.round(e.y) + 5;
    let bob = 0;
    if (e.def.flying) bob = Math.round(Math.sin(rt * 4 + e.wobble) * 1.6);
    else if (isBoss) bob = Math.round(Math.sin(rt * 2.1 + e.id) * 0.9);
    else if (!['shade', 'splitter'].includes(e.type)) bob = 0;
    const stunned = e.stunUntil > this.time;
    const dw = isBoss ? S.BOSS_DW : S.ENEMY_DW, dh = isBoss ? S.BOSS_DH : S.ENEMY_DH;

    ctx.save();
    ctx.translate(bx, by + bob);
    if (stunned) ctx.rotate(0); // keep upright
    if (e.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(frames, 0, 0, frames.width, frames.height, -anchor.x, -anchor.y, dw, dh);
    if (e.hitFlash > 0.025 && whites) {
      ctx.globalAlpha = Math.min(0.82, e.hitFlash / 0.085);
      ctx.drawImage(whites[frameIdx], 0, 0, whites[frameIdx].width, whites[frameIdx].height, -anchor.x, -anchor.y, dw, dh);
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Two chevrons trail hastened units. The kappa's crack follows its shield.
    if ((e.buffUntil > this.time || (e.def.sprint && e.wounded)) && !stunned) {
      ctx.fillStyle = e.buffUntil > this.time ? '#ffabeb' : '#ffcd69';
      for (const offset of [11, 15]) {
        const x = bx - offset * e.facing;
        ctx.fillRect(x, by - 7, 1, 2);
        ctx.fillRect(x - e.facing, by - 8, 1, 1);
        ctx.fillRect(x - e.facing, by - 5, 1, 1);
      }
    }
    if (e.def.shell && e.wounded && e.hitFlash <= 0.025) {
      const x = bx - e.facing * 5, y = by - 7 - frameIdx;
      ctx.fillStyle = '#10131f';
      ctx.fillRect(x, y - 5, 1, 4);
      ctx.fillRect(x - 1, y - 2, 2, 2);
      ctx.fillRect(x - 1, y, 1, 4);
    }

    // burn flame pixels
    if (e.burnUntil > this.time) {
      for (let k = 0; k < 2; k++) {
        const fx = bx + Math.round(Math.sin(rt * 9 + k * 2.4 + e.id) * (isBoss ? 10 : 5));
        const fy = by - (isBoss ? 34 : 16) - ((Math.floor(rt * 10 + k * 3) % 4));
        ctx.fillStyle = k ? '#ff9a3d' : '#ffe066';
        ctx.fillRect(fx, fy, 1, 2);
      }
    }

    // status icons
    const headY = by - (isBoss ? (e.type === 'serpent' ? 34 : 38) : (e.def.flying ? 18 : 19));
    if (e.slowUntil > this.time && !stunned) {
      ctx.fillStyle = '#9fe8ff'; ctx.fillRect(bx - 10, by - 1, 2, 1); ctx.fillRect(bx - 12, by - 2, 1, 2); ctx.fillRect(bx + 9, by, 2, 1);
    }
    if (e.markUntil > this.time) {
      const my = headY - 5 + Math.round(Math.sin(rt * 5 + e.id) * 1.2);
      ctx.fillStyle = '#ff7ad9'; ctx.fillRect(bx - 1, my - 2, 2, 1); ctx.fillRect(bx - 2, my - 1, 4, 2); ctx.fillRect(bx - 1, my + 1, 2, 1);
      ctx.fillStyle = '#fff0fb'; ctx.fillRect(bx, my - 1, 1, 1);
    }
    if (stunned) {
      for (let k = 0; k < 3; k++) {
        const a = rt * 5 + k * 2.09, sx = bx + Math.cos(a) * (isBoss ? 12 : 8), sy = headY - 3 + Math.sin(a) * 2;
        ctx.fillStyle = '#ffe066'; ctx.fillRect(Math.round(sx) - 1, Math.round(sy), 2, 1); ctx.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 2);
      }
    }
    if (isBoss && e.shieldUntil > this.time) {
      const rem = e.shieldUntil - this.time;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(206,160,255,' + (0.55 + 0.3 * Math.abs(Math.sin(rt * 9))).toFixed(2) + ')'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(bx, by - 16, 20 + Math.sin(rt * 8) * 1.2, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(125,245,255,0.55)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(bx, by - 16, 22, rt * 2, rt * 2 + 2.0); ctx.stroke();
      ctx.restore();
      if (rem > 0) { /* remaining time shown by intensity */ }
    }

    // health bar
    if (e.hp < e.maxHp) {
      const w = isBoss ? 30 : e.type === 'brute' || e.type === 'monk' ? 17 : e.type === 'mite' ? 9 : 14;
      const hx = bx - Math.floor(w / 2), hy = by - (isBoss ? 46 : e.def.flying ? 24 : 25);
      ctx.fillStyle = 'rgba(8,10,18,0.88)'; ctx.fillRect(hx - 1, hy - 1, w + 2, 5);
      ctx.fillStyle = '#3b2730'; ctx.fillRect(hx, hy, w, 3);
      const ratio = Math.max(0, e.hp / e.maxHp);
      ctx.fillStyle = ratio > 0.5 ? '#6fe07a' : ratio > 0.25 ? '#ffd166' : '#ff5d6c';
      ctx.fillRect(hx, hy, Math.max(1, Math.round(w * ratio)), 3);
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(hx, hy, Math.max(1, Math.round(w * ratio)), 1);
    }
  };

  R.drawGhost = function (ctx, rt) {
    if (this.state !== 'playing' || !this.buildMode || !this.mouse.cell) return;
    const c = this.mouse.cell.c, r = this.mouse.cell.r;
    if (!SV.inBounds(c, r)) return;
    const def = SV.TOWERS[this.buildMode];
    const valid = SV.isBuildable(c, r) && !this.occupied.has(this.key(c, r)) && this.gold >= def.cost;
    const cx = c * C + 7.5, cy = r * C + 7.5;
    const frame = S.towerFrame(this.buildMode, 1, Math.floor(rt * 3) & 1);
    ctx.save();
    ctx.globalAlpha = valid ? 0.82 : 0.4;
    ctx.drawImage(frame, 0, 0, S.TOWER_NW, S.TOWER_NH, cx - S.TOWER_DW / 2, cy + 9 - S.TOWER_DH, S.TOWER_DW, S.TOWER_DH);
    ctx.globalAlpha = 1;
    if (!valid) {
      ctx.strokeStyle = '#ff6b78'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 7, cy - 7); ctx.lineTo(cx + 7, cy + 7); ctx.moveTo(cx + 7, cy - 7); ctx.lineTo(cx - 7, cy + 7); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(10,20,20,0.86)'; ctx.fillRect(Math.round(cx) - 16, r * C - 12, 32, 11);
      ctx.fillStyle = '#ffd166'; ctx.font = '700 8.5px Silkscreen, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(def.cost + 'g', Math.round(cx), r * C - 6);
    }
    ctx.restore();
  };

  R.drawReticle = function (ctx, rt) {
    const m = this.mouse;
    if (this.artMode && m.inField) {
      const info = SV.ARTS[this.artMode], col = info.color;
      const pulse = 0.5 + 0.5 * Math.sin(rt * 7);
      ctx.save(); ctx.strokeStyle = hexA(col, 0.95); ctx.lineWidth = 1.2;
      const r = info.radius;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + rt * 0.8;
        ctx.moveTo(m.x + Math.cos(a) * (r - 4), m.y + Math.sin(a) * (r - 4)); ctx.lineTo(m.x + Math.cos(a) * (r + 3), m.y + Math.sin(a) * (r + 3));
      }
      ctx.stroke();
      ctx.fillStyle = hexA(col, 0.9);
      ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) - 5, 2, 3); ctx.fillRect(Math.round(m.x) - 1, Math.round(m.y) + 3, 2, 3);
      ctx.fillRect(Math.round(m.x) - 5, Math.round(m.y) - 1, 3, 2); ctx.fillRect(Math.round(m.x) + 3, Math.round(m.y) - 1, 3, 2);
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(col, 0.1 + 0.08 * pulse);
      ctx.beginPath(); ctx.arc(m.x, m.y, r * 0.55, 0, TAU); ctx.fill();
      ctx.restore();
    } else if (this.selectedTower && m.inField) {
      // subtle hover info above other towers
    } else if (!this.buildMode && m.inField && m.cell) {
      const t = this.towerAt(m.cell.c, m.cell.r);
      if (t) {
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 1;
        const x0 = m.cell.c * C + 1, y0 = m.cell.r * C + 1;
        ctx.strokeRect(x0, y0, C - 2, C - 2); ctx.restore();
      }
    }
  };

  /* ---------------- projectiles / effects / particles ---------------- */
  R.drawProjectiles = function (ctx, rt) {
    for (const p of this.projectiles) {
      if (p.kind === 'shuriken') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin);
        ctx.fillStyle = '#0f1a24'; ctx.fillRect(-5, -1, 10, 2); ctx.fillRect(-1, -5, 2, 10);
        ctx.fillStyle = '#e8f4f6'; ctx.fillRect(-4, -1, 8, 2); ctx.fillRect(-1, -4, 2, 8);
        ctx.fillStyle = '#7df3df'; ctx.fillRect(-1, -1, 2, 2);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(-4, -1, 2, 1);
        ctx.restore();
      } else if (p.kind === 'hexorb') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 11);
        g.addColorStop(0, 'rgba(242,230,255,0.9)'); g.addColorStop(0.35, 'rgba(183,123,255,0.5)'); g.addColorStop(1, 'rgba(109,58,214,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 11, 0, TAU); ctx.fill(); ctx.restore();
        for (let i = 1; i < p.trail.length; i++) {
          const tr = p.trail[i]; ctx.fillStyle = 'rgba(160,100,255,' + (0.35 - i * 0.06).toFixed(2) + ')'; ctx.fillRect(Math.round(tr.x) - 1, Math.round(tr.y) - 1, 2, 2);
        }
        ctx.fillStyle = '#2a154a'; ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#b77bff'; ctx.beginPath(); ctx.arc(p.x, p.y, 3.1, 0, TAU); ctx.fill();
        ctx.fillStyle = '#f2e6ff'; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
        const a = rt * 7 + p.spin;
        ctx.fillStyle = '#ff9af0'; ctx.fillRect(Math.round(p.x + Math.cos(a) * 5), Math.round(p.y + Math.sin(a) * 5), 1, 1);
      } else if (p.kind === 'kibolt') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        if (p.trail.length > 1) {
          const last = p.trail[p.trail.length - 1];
          ctx.strokeStyle = 'rgba(110,235,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
        const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, 9);
        g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.3, 'rgba(140,245,255,0.75)'); g.addColorStop(0.65, 'rgba(255,214,102,0.35)'); g.addColorStop(1, 'rgba(255,180,64,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 1, 4, 2); ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 2, 2, 4);
      } else if (p.kind === 'bullet') {
        ctx.save();
        const ang = Math.atan2(p.vy, p.vx);
        ctx.translate(p.x, p.y); ctx.rotate(ang);
        ctx.fillStyle = '#2a1d12'; ctx.fillRect(-4, -1, 8, 2);
        ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-2, -1, 4, 2);
        ctx.fillStyle = '#fff3d6'; ctx.fillRect(2, -0.5, 2, 1);
        ctx.restore();
      }
    }
  };

  R.drawEffects = function (ctx, rt) {
    for (const e of this.effects) {
      if (e.life <= 0) continue;
      const t = 1 - e.life / e.maxLife, alpha = Math.max(0, 1 - t);
      if (e.kind === 'ring') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = alpha;
        ctx.strokeStyle = e.color; ctx.lineWidth = e.width || 1.5;
        ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(0.5, e.r0 + (e.r1 - e.r0) * (1 - Math.pow(1 - t, 2))), 0, TAU); ctx.stroke();
        ctx.restore();
      } else if (e.kind === 'slash' || e.kind === 'spin') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, alpha * 1.5);
        const rr = e.range * (0.62 + 0.38 * Math.min(1, t * 1.8));
        const layer = (lw, col, a) => {
          ctx.globalAlpha = Math.min(1, alpha * a); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(1, rr - lw * 0.5), e.ang - e.arc / 2 + t * 0.25, e.ang + e.arc / 2 + t * 0.25); ctx.stroke();
        };
        layer(e.big ? 5 : 3.4, hexA(e.color, 0.9), 0.45);
        layer(e.big ? 2.8 : 2, e.color, 0.95);
        layer(1, e.color2 || '#ffffff', 1);
        ctx.restore();
      } else if (e.kind === 'beam') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        ctx.translate(e.x, e.y); ctx.rotate(e.ang);
        const grow = Math.min(1, t * 5), w = e.w * (1 - t * 0.45);
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.7;
        ctx.fillStyle = hexA(e.color, 0.55); ctx.fillRect(0, -w * 0.9, e.len * grow, w * 1.8);
        ctx.globalAlpha = Math.max(0, 1 - t) * 0.95;
        ctx.fillStyle = e.color; ctx.fillRect(0, -w / 2, e.len * grow, w);
        ctx.fillStyle = e.core || '#fff'; ctx.fillRect(0, -w * 0.2, e.len * grow, w * 0.4);
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, w * 1.6);
        g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.4, hexA(e.color, 0.6)); g.addColorStop(1, hexA(e.color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w * 1.6, 0, TAU); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'pillar') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const w = e.w * (1 - t * 0.55), baseY = e.y, topY = e.y - e.h * Math.min(1, t * 5);
        const g = ctx.createLinearGradient(0, topY, 0, baseY);
        g.addColorStop(0, hexA(e.color, 0)); g.addColorStop(0.35, hexA(e.color, 0.32)); g.addColorStop(1, hexA(e.color, 0.7));
        ctx.globalAlpha = Math.max(0, 1 - t);
        ctx.fillStyle = g; ctx.fillRect(e.x - w, topY, w * 2, baseY - topY);
        const g2 = ctx.createLinearGradient(0, topY, 0, baseY);
        g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.4, 'rgba(255,255,255,0.55)'); g2.addColorStop(1, 'rgba(255,255,255,0.95)');
        ctx.fillStyle = g2; ctx.fillRect(e.x - w * 0.32, topY, w * 0.64, baseY - topY);
        ctx.fillStyle = e.core || '#ffffff'; ctx.fillRect(e.x - w * 0.5, baseY - 3, w, 2);
        // ground burst
        const gg = ctx.createRadialGradient(e.x, baseY, 1, e.x, baseY, w * 2.4);
        gg.addColorStop(0, 'rgba(255,255,255,0.85)'); gg.addColorStop(0.4, hexA(e.color, 0.55)); gg.addColorStop(1, hexA(e.color, 0));
        ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(e.x, baseY, w * 2.4, w * 1.1, 0, 0, TAU); ctx.fill();
        ctx.restore();
      } else if (e.kind === 'bolt') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass === 0 ? 'rgba(110,210,255,0.55)' : '#e8fbff';
          ctx.lineWidth = pass === 0 ? 3.2 : 1.2; ctx.globalAlpha = Math.max(0, 1 - t);
          ctx.beginPath();
          e.pts.forEach((p, i) => {
            const jx = (i % 2 ? 1 : -1) * 2.5 * Math.sin(t * 20 + i), jy = (i % 2 ? -1 : 1) * 2.2;
            if (i === 0) ctx.moveTo(p.x + jx, p.y + jy); else ctx.lineTo(p.x + jx, p.y + jy);
          });
          ctx.stroke();
        }
        ctx.restore();
      } else if (e.kind === 'chain') {
        // forking lightning: bright core + electric-yellow sheath + cyan halo
        const rem = Math.max(0, 1 - t), jit = 0.9 + 2.4 * rem;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let pass = 0; pass < 3; pass++) {
          ctx.strokeStyle = pass === 0 ? hexA(e.color2 || '#8ff4ff', 0.5) : pass === 1 ? (e.color || '#ffe45c') : '#fffbe0';
          ctx.lineWidth = pass === 0 ? 4.2 : pass === 1 ? 2.1 : 0.9;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.globalAlpha = Math.min(1, alpha * 2.2) * (pass === 0 ? 0.75 : 1);
          ctx.beginPath();
          for (let s = 0; s < e.pts.length - 1; s++) {
            const a = e.pts[s], b = e.pts[s + 1];
            if (s === 0) ctx.moveTo(a.x, a.y);
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len, ny = dx / len;
            const segs = Math.max(2, Math.min(6, Math.round(len / 9)));
            for (let k = 1; k <= segs; k++) {
              const f = k / segs;
              const off = k === segs ? 0 : Math.sin(e.seed + s * 3.1 + k * 2.7 + pass * 1.9 + rt * 15) * jit * Math.sin(f * Math.PI);
              ctx.lineTo(a.x + dx * f + nx * off, a.y + dy * f + ny * off);
            }
          }
          ctx.stroke();
        }
        ctx.globalAlpha = Math.min(1, alpha * 1.8);
        for (let i = 1; i < e.pts.length; i++) {
          const pt = e.pts[i];
          ctx.fillStyle = '#fffbe0'; ctx.fillRect(Math.round(pt.x - 2), Math.round(pt.y), 5, 1); ctx.fillRect(Math.round(pt.x), Math.round(pt.y - 2), 1, 5);
          ctx.fillStyle = '#ffe45c'; ctx.fillRect(Math.round(pt.x - 1), Math.round(pt.y - 1), 3, 3);
        }
        ctx.restore();
      }
    }
  };

  R.drawParticles = function (ctx) {
    for (const p of this.particles) {
      if (p.life <= 0) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife * 1.4));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  };

  /* ---------------- 960-space HUD elements drawn on canvas ---------------- */
  R.drawBossBar = function (ctx) {
    const b = this.bossRef;
    if (!b || b.dead) return;
    const w = 360, x = (960 - w) / 2, y = 22, ratio = Math.max(0, b.hp / b.maxHp), col = BOSS_COLOR[b.type] || '#ff6b4a';
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = "700 11px Silkscreen, monospace";
    ctx.fillStyle = 'rgba(8,10,18,0.7)'; ctx.fillRect(x - 46, y - 16, w + 56, 46);
    ctx.fillStyle = '#fff3e0'; ctx.textAlign='left'; ctx.fillText(b.name.toUpperCase(),x,y-9);
    ctx.fillStyle = 'rgba(8,10,18,0.92)'; ctx.fillRect(x - 3, y, w + 6, 14);
    ctx.fillStyle = '#2a1a26'; ctx.fillRect(x, y + 3, w, 8);
    const gr = ctx.createLinearGradient(x, 0, x + w, 0);
    gr.addColorStop(0, col); gr.addColorStop(1, '#ffe08a');
    ctx.fillStyle = gr; ctx.fillRect(x, y + 3, Math.round(w * ratio), 8);

    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y + 3, Math.round(w * ratio), 2);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 1; ctx.strokeRect(x - 2.5, y + 0.5, w + 5, 13);
    if (b.type === 'sovereign') {
      [0.33, 0.66].forEach((m) => { ctx.fillStyle = 'rgba(10,8,20,0.8)'; ctx.fillRect(Math.round(x + w * m), y + 3, 2, 8); });
    }
    const art=S.enemyFrame(b.type,Math.floor(this.time*3)%2);
    ctx.drawImage(art,x-44,y-15,36,38);
    ctx.font="700 10px Silkscreen, monospace";
    ctx.fillStyle='#fff4da';
    ctx.textAlign='right';
    ctx.fillText(SV.fmt(Math.ceil(b.hp))+' / '+SV.fmt(Math.ceil(b.maxHp)),x+w,y-9);
    ctx.textAlign='center';
    if(b.def.abilityEvery){
      const remaining=Math.max(0,b.abilityTimer);
      ctx.fillStyle=remaining<1.5?'#ff9677':'#ffdf92';
      ctx.fillText((b.ability==='dash'?'DASH':'WAR CRY')+'  '+remaining.toFixed(1)+'s',480,y+22);
      ctx.fillRect(x,y+15,w*(1-remaining/b.def.abilityEvery),2);
    } else if(b.shieldUntil<=this.time){
      ctx.fillText(b.enraged?'ENRAGED':'PHASE '+(b.phase+1)+' / 3',480,y+22);
    }
    if (b.shieldUntil > this.time) {
      ctx.font = "700 8px Silkscreen, monospace"; ctx.fillStyle = '#d9b8ff';
      ctx.fillText('RIFT WARD ' + Math.ceil(b.shieldUntil - this.time) + 's', 480, y + 20);
    }
    ctx.restore();
  };

  R.drawBanner = function (ctx) {
    const b = this.banner; if (!b) return;
    const rem = b.until - this.time; if (rem <= 0) return;
    const el = b.dur - rem;
    const a = Math.min(1, el / 0.22, rem / 0.32);
    if (a <= 0) return;
    const boss = b.kind === 'boss';
    const y = (this.bossRef && !this.bossRef.dead) ? (boss ? 72 : 58) : 14;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = "16px 'Press Start 2P', monospace";
    const w1 = ctx.measureText(b.text).width;
    ctx.font = '700 12px Silkscreen, monospace';
    const w2 = b.sub ? ctx.measureText(b.sub).width : 0;
    const pw = Math.max(w1, w2) + 64, ph = b.sub ? 56 : 38;
    const px = 480 - pw / 2, py = y - (1 - Math.min(1, el / 0.22)) * 10;
    ctx.fillStyle = boss ? 'rgba(38,8,16,0.86)' : 'rgba(7,12,22,0.82)';
    ctx.fillRect(px, py, pw, ph);
    ctx.fillStyle = boss ? '#ff6b5e' : '#ffd166';
    ctx.fillRect(px, py, pw, 2); ctx.fillRect(px, py + ph - 2, pw, 2);
    ctx.fillStyle = 'rgba(255,209,102,0.65)';
    ctx.fillRect(px + 8, py + 8, 3, 3); ctx.fillRect(px + pw - 11, py + 8, 3, 3);
    ctx.fillRect(px + 8, py + ph - 11, 3, 3); ctx.fillRect(px + pw - 11, py + ph - 11, 3, 3);
    ctx.font = "16px 'Press Start 2P', monospace";
    ctx.fillStyle = '#080b14'; ctx.fillText(b.text, 482, py + (b.sub ? 21 : 20) + 2);
    ctx.fillStyle = boss ? '#ff7a6b' : '#ffe9a8'; ctx.fillText(b.text, 480, py + (b.sub ? 21 : 20));
    if (b.sub) {
      ctx.font = '700 12px Silkscreen, monospace';
      ctx.fillStyle = boss ? '#ffc4b8' : '#bfe8e0'; ctx.fillText(b.sub, 480, py + 42);
    }
    ctx.restore();
  };

  R.drawTexts = function (ctx) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const t of this.texts) {
      if (t.life <= 0) continue;
      const a = Math.min(1, t.life / (t.maxLife * 0.35));
      ctx.globalAlpha = a;
      ctx.font = '700 ' + t.size + 'px Silkscreen, monospace';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(8,10,18,0.9)';
      ctx.strokeText(t.text, t.x * 2, t.y * 2);
      ctx.fillStyle = t.color; ctx.fillText(t.text, t.x * 2, t.y * 2);
    }
    ctx.restore();
  };
})();
