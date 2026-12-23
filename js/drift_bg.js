/* Drift Den — native HD pixel backdrops for the twelve circuits.
   Three cached layers per circuit, drawn 1:1 into the 480 x 270 field with
   image smoothing off, so the horizon is as crisp as the sprites:
     sky  480 x 120  dithered gradient bands, stars, sun or moon, clouds
     far  512 x 120  tiles seamlessly; distant ranges, skyline or sea (slow parallax)
     mid  512 x 120  tiles seamlessly; nearer ridges, tree lines, landmarks
   Row HOR = 110 is the horizon line. Callers shift the stack with the course's
   horizon bob (horizon - HOR), so the bottom rows always meet the road. */
(function () {
  'use strict';
  const DD = window.DD, Pix = DD.Pix;
  const { floor, round, ceil, abs, sqrt, max, min, sin, cos, PI } = Math;
  const BW = 512, BH = 120, HOR = 110, TAU = PI * 2;
  const rgb = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + [0, 1, 2].map(i => round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (h, t) => mix(h, '#0b1024', t), lite = (h, t) => mix(h, '#fff4dc', t);
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  /* Pix stores colours as strings, so translucent pixels would punch holes in an
     opaque layer. These helpers mix into whatever is already on the grid instead. */
  function tint(p, x, y, col, a) {
    if (!p.in(x, y)) return; const i = y * p.w + x, cur = p.d[i];
    if (cur && cur[0] === '#') p.d[i] = mix(cur, col, a);
  }
  function tintRect(p, x, y, w, h, col, a) {
    for (let yy = round(y); yy < round(y) + round(h); yy++) for (let xx = round(x); xx < round(x) + round(w); xx++) tint(p, xx, yy, col, a);
  }
  function tintEll(p, cx, cy, rx, ry, col, a) {
    for (let y = floor(cy - ry) - 1; y <= ceil(cy + ry) + 1; y++) {
      const dy = (y + 0.5 - cy) / ry; if (abs(dy) >= 1) continue;
      const span = rx * sqrt(1 - dy * dy), x0 = ceil(cx - span - 0.5), x1 = floor(cx + span - 0.5);
      for (let x = x0; x <= x1; x++) tint(p, x, y, col, a);
    }
  }
  function tintLine(p, x0, y0, x1, y1, col, a, t) {
    t = t || 1; const dx = x1 - x0, dy = y1 - y0, n = max(1, Math.ceil(max(abs(dx), abs(dy)) * 2)), off = floor((t - 1) / 2);
    for (let i = 0; i <= n; i++) { const x = round(x0 + dx * i / n), y = round(y0 + dy * i / n); for (let yy = 0; yy < t; yy++) for (let xx = 0; xx < t; xx++) tint(p, x - off + xx, y - off + yy, col, a); }
  }

  /* ---------------------------------------------------------------- sky helpers */
  function grad(p, cols, y0, y1) {
    const n = cols.length;
    for (let i = 0; i < n; i++) { const a = round(y0 + (y1 - y0) * i / n), b = round(y0 + (y1 - y0) * (i + 1) / n); p.rect(0, a, 480, b - a, cols[i]); }
    for (let i = 0; i < n - 1; i++) {
      const yb = round(y0 + (y1 - y0) * (i + 1) / n), a = cols[i], b = cols[i + 1];
      for (let x = 0; x < 480; x++) {
        if ((x & 3) === (i & 1)) p.px(x, yb - 2, b);
        if (((x + i) & 1) === 0) p.px(x, yb - 1, b);
        if ((x & 3) === ((i + 1) & 1)) p.px(x, yb, a);
        if ((x & 3) === ((i + 2) & 1)) p.px(x, yb + 1, a);
      }
    }
  }
  /* top -> low gradient split in n flat bands, then a haze strip under HOR. */
  function skyRamp(p, top, low, haze, n) {
    n = n || 7; const cols = [];
    for (let i = 0; i < n; i++) cols.push(mix(top, low, i / (n - 1)));
    grad(p, cols, 0, HOR);
    p.rect(0, HOR, 480, BH - HOR, haze);
    for (let x = 0; x < 480; x++) {
      if (x & 1) p.px(x, HOR - 1, haze);
      if ((x & 3) === 1) p.px(x, HOR - 2, haze);
      if ((x & 3) === 3) p.px(x, HOR - 3, low);
    }
  }
  /* Stepped pixel disc with optional inner rings. */
  function disc(p, x, y, r, col, hi, hi2) {
    p.ell(x, y, r, r, col);
    if (hi) p.ell(x - r * 0.16, y - r * 0.16, r * 0.74, r * 0.74, hi);
    if (hi2) p.ell(x - r * 0.24, y - r * 0.24, r * 0.42, r * 0.42, hi2);
  }
  /* Soft stepped glow rings behind a sun / moon / crystal, tinted into the sky. */
  function glow(p, x, y, r, col, steps) {
    steps = steps || 3;
    for (let i = steps; i >= 1; i--) {
      const rx = r * (1 + i * 0.3);
      tintEll(p, x, y, rx, rx, col, 0.08 + (1 - i / steps) * 0.07);
    }
  }
  function stars(p, n, seed, cols, yTop, yBot, spark) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const x = floor(r() * 480), y = floor(yTop + r() * (yBot - yTop)), c = cols[floor(r() * cols.length)], k = r();
      p.px(x, y, c);
      if (spark && k > 0.88) { p.px(x - 1, y, c); p.px(x + 1, y, c); p.px(x, y - 1, c); p.px(x, y + 1, c); p.px(x, y, '#ffffff'); }
      else if (k > 0.7 && y + 1 < yBot) p.px(x, y + 1, cols[0]);
    }
  }
  /* Flat-bottomed puffy cloud: stacked stepped lobes, optional lit top. */
  function cloud(p, x, y, w, h, col, hi, shade) {
    if (shade) { p.ell(x + w * 0.04, y + h * 0.20, w * 0.44, h * 0.34, shade); p.rect(x - w * 0.44, y + h * 0.18, w * 0.88, h * 0.24, shade); }
    p.ell(x, y, w * 0.28, h * 0.56, col);
    p.ell(x - w * 0.25, y + h * 0.12, w * 0.21, h * 0.42, col);
    p.ell(x + w * 0.26, y + h * 0.10, w * 0.23, h * 0.44, col);
    p.ell(x + w * 0.07, y - h * 0.22, w * 0.19, h * 0.42, col);
    p.rect(x - w * 0.43, y + h * 0.12, w * 0.86, h * 0.34, col);
    if (hi) {
      p.ell(x - w * 0.05, y - h * 0.30, w * 0.12, h * 0.22, hi);
      p.ell(x - w * 0.27, y + h * 0.02, w * 0.11, h * 0.18, hi);
      p.ell(x + w * 0.20, y - h * 0.02, w * 0.10, h * 0.18, hi);
    }
  }

  /* ---------------------------------------------------------------- layer helpers */
  /* Periodic ridge line: integer frequencies over BW keep the tile seamless. */
  function wave(seed, base, parts) {
    const r = rng(seed), list = parts.map(([a, f]) => [a, f, r() * TAU]);
    return x => { let y = base; for (const [a, f, ph] of list) y += a * sin(TAU * f * x / BW + ph); return y; };
  }
  /* Fill from a ridge line down to the horizon seam (row 111). */
  function ridge(p, yf, col, x0, x1) {
    x0 = x0 == null ? 0 : x0; x1 = x1 == null ? BW : x1;
    for (let x = x0; x < x1; x++) { const y = round(yf(x)); p.rect(x, y, 1, HOR + 2 - y, col); }
  }
  /* Darken the body of a ridge below a lit top edge, or draw a 1px crest light. */
  function under(p, yf, col, dy) { for (let x = 0; x < BW; x++) { const y = round(yf(x)) + dy; p.rect(x, y, 1, HOR + 2 - y, col); } }
  function crest(p, yf, col, dy, dash, seed) {
    let on = 1;
    for (let x = 0; x < BW; x++) {
      if (dash && ((x + seed * 7) % dash === 0)) on = 1 - on;
      if (on) p.px(x, round(yf(x)) + (dy || 0), col);
    }
  }
  /* Stamp a small motif onto a tiled layer, wrapping across the seam. */
  function put(p, x, baseY, w, h, paint) {
    const t = new Pix(w, h); paint(t);
    const y = round(baseY - h + 2), ox = round(x - w / 2);
    p.blit(t, ox, y); p.blit(t, ox - BW, y); p.blit(t, ox + BW, y);
  }
  /* ---------------------------------------------------------------- motif tiles
     Each tile is painted bottom-anchored on its own small grid; stamp(p, kind, x,
     baseY, cols, variant) drops it onto a tiled far/mid layer with wrap-around. */
  const M = {
    conifer: [30, 54, (t, c) => {
      const [d, m, l] = c;
      t.rect(13, 40, 4, 13, '#2a1a2c'); t.rect(13, 40, 1, 11, m);
      t.poly([[15, 2], [22, 20], [8, 20]], d); t.poly([[15, 14], [26, 34], [4, 34]], d); t.poly([[15, 26], [29, 48], [1, 48]], d);
      t.poly([[15, 2], [20, 14], [15, 16], [12, 10]], m); t.poly([[15, 15], [23, 30], [15, 32], [11, 24]], m); t.poly([[15, 27], [25, 44], [15, 46], [10, 36]], m);
      t.poly([[15, 4], [19, 15], [15, 14]], l); t.poly([[12, 20], [18, 34], [15, 33]], l); t.poly([[9, 36], [16, 47], [13, 45]], l);
      t.px(15, 2, l); t.px(11, 21, l); t.px(6, 35, l);
    }],
    broadleaf: [34, 46, (t, c) => {
      const [d, m, l] = c;
      t.rect(15, 26, 4, 20, '#251a34'); t.rect(15, 28, 1, 15, m);
      t.ell(17, 20, 15, 12, d); t.ell(8, 25, 7, 8, d); t.ell(26, 25, 7, 8, d); t.ell(17, 10, 9, 8, d);
      t.ell(15, 15, 10, 7, m); t.ell(24, 24, 6, 6, m);
      t.ell(13, 11, 5, 3, l); t.ell(8, 22, 2, 2, l); t.px(25, 14, l); t.px(28, 28, l); t.px(5, 30, l);
    }],
    pagoda: [46, 68, (t, c) => {
      const [r, b, l, g] = c, cx = 23, rd = (y, hw, col) => t.rect(cx - hw, y, hw * 2, 1, col);
      t.rect(cx - 13, 52, 26, 13, b); t.rect(cx - 13, 52, 2, 13, l); t.rect(cx + 9, 52, 4, 13, r);
      [17, 19, 21, 21, 19, 18].forEach((hw, i) => rd(45 + i, hw, r));
      t.rect(cx - 16, 47, 10, 1, l); t.rect(cx - 20, 48, 40, 1, r); t.px(cx - 21, 46, l); t.px(cx + 21, 46, l);
      t.rect(cx - 10, 37, 20, 9, b); t.rect(cx - 10, 37, 2, 9, l); t.rect(cx + 7, 37, 3, 9, r);
      [12, 14, 16, 16, 15].forEach((hw, i) => rd(31 + i, hw, r));
      t.rect(cx - 11, 33, 7, 1, l); t.px(cx - 16, 32, l); t.px(cx + 16, 32, l);
      t.rect(cx - 7, 23, 14, 9, b); t.rect(cx - 7, 23, 2, 9, l); t.rect(cx + 5, 23, 2, 9, r);
      [8, 10, 11, 11, 10].forEach((hw, i) => rd(18 + i, hw, r));
      t.rect(cx - 7, 20, 5, 1, l); t.px(cx - 11, 19, l); t.px(cx + 11, 19, l);
      t.rect(cx - 4, 11, 8, 8, b); [5, 7, 8, 7, 6].forEach((hw, i) => rd(7 + i, hw, r));
      t.rect(cx, 1, 1, 7, r); t.px(cx, 0, g); t.px(cx, 3, g); t.px(cx - 1, 4, g); t.px(cx + 1, 4, g);
      t.rect(cx - 8, 56, 3, 4, g); t.rect(cx - 1, 56, 3, 4, g); t.rect(cx + 6, 56, 3, 4, g);
      t.rect(cx - 5, 40, 2, 3, g); t.rect(cx + 4, 40, 2, 3, g); t.rect(cx - 1, 26, 2, 3, g);
      t.rect(cx - 1, 60, 2, 5, r); t.px(cx - 8, 56, '#fff6d8'); t.px(cx - 1, 56, '#fff6d8'); t.px(cx + 6, 56, '#fff6d8');
    }],
    house: [28, 24, (t, c, v) => {
      const [wall, roof, lit] = c;
      t.rect(3, 12, 22, 12, wall); t.rect(19, 12, 6, 12, dark(wall, .35)); t.rect(2, 12, 24, 1, lite(wall, .28));
      t.rect(0, 9, 28, 2, roof); t.rect(2, 7, 24, 2, roof); t.rect(5, 5, 18, 2, roof); t.rect(9, 3, 10, 2, roof);
      t.rect(4, 7, 20, 1, lite(roof, .3)); t.rect(9, 3, 9, 1, lite(roof, .35)); t.px(0, 8, roof); t.px(27, 8, roof);
      t.rect(6, 15, 4, 4, lit); t.rect(16, 15, 4, 4, lit);
      if (v) t.rect(11, 18, 4, 6, '#1a1433'); else t.rect(11, 14, 4, 4, lit);
      t.px(6, 15, '#fffbe8'); t.px(16, 15, '#fffbe8');
    }],
    lighthouse: [20, 46, (t, c) => {
      const [w, b, g] = c;
      t.rect(3, 36, 14, 9, '#2a3763'); t.rect(5, 33, 10, 4, '#3b4c80');
      for (let y = 13; y < 34; y++) { const hw = 3 + round((y - 12) * 4 / 20); t.rect(10 - hw, y, hw * 2, 1, (y > 17 && y < 22) || (y > 26 && y < 31) ? b : w); t.px(9 + hw, y, dark(b, .3)); }
      t.rect(5, 10, 10, 3, b); t.rect(4, 9, 12, 1, lite(b, .3)); t.rect(6, 4, 8, 6, '#1d2b55'); t.rect(7, 5, 6, 4, g); t.rect(9, 5, 2, 4, '#ffffff');
      t.rect(6, 2, 8, 2, b); t.rect(8, 0, 4, 2, b); t.px(10, 3, g); t.px(10, 6, '#ffffff');
    }],
    mesa: [60, 36, (t, c, v) => {
      const [top, body, shade, st] = c, cx = 30, mixc = (a, b, k) => mix(a, b, k);
      t.rect(cx - 14, 5, 28, 31, body); t.rect(cx - 19, 11, 38, 25, body); t.rect(cx - 25, 22, 50, 14, body); t.rect(cx - 29, 30, 58, 6, body);
      t.rect(cx - 14, 4, 28, 2, top); t.rect(cx - 14, 6, 28, 1, mixc(body, top, .45));
      t.rect(cx + 5, 7, 9, 29, shade); t.rect(cx + 12, 22, 6, 14, shade); t.rect(cx + 19, 30, 10, 6, shade);
      t.rect(cx - 11, 4, 5, 1, '#fff3d6'); t.rect(cx - 18, 11, 4, 1, mixc(body, top, .6));
      t.rect(cx - 16, 16, 22, 1, st); t.rect(cx - 23, 26, 36, 1, st); t.rect(cx - 27, 32, 44, 1, st); t.rect(cx - 24, 23, 8, 1, st);
      if (v) { t.rect(cx - 20, 18, 3, 4, st); t.rect(cx - 21, 30, 4, 2, st); }
    }]
  };
  Object.assign(M, {
    peak: [46, 46, (t, c, v) => {
      const [body, lit, snow] = c, cx = 23, pk = 5 + v * 4;
      t.poly([[cx, pk], [cx + 22, 45], [cx - 22, 45]], body);
      t.poly([[cx, pk], [cx - 22, 45], [cx - 5, 45]], lit);
      if (snow) t.poly([[cx, pk], [cx + 6, pk + 10], [cx + 2, pk + 8], [cx - 1, pk + 12], [cx - 4, pk + 8], [cx - 8, pk + 11]], snow);
      t.px(cx, pk, '#ffffff'); t.px(cx + 1, pk + 2, lit);
    }],
    crystal: [32, 52, (t, c, v) => {
      const [b, f, g] = c, cx = 16;
      t.poly([[cx, 2], [cx + 9, 16], [cx + 6, 50], [cx - 6, 50], [cx - 9, 16]], b);
      t.poly([[cx, 2], [cx + 9, 16], [cx + 3, 30], [cx + 1, 50], [cx - 2, 50], [cx - 3, 18]], f);
      t.poly([[cx, 5], [cx + 3, 16], [cx, 26], [cx - 3, 16]], g);
      t.poly([[cx - 9, 22], [cx - 14, 30], [cx - 10, 50], [cx - 6, 50]], b); t.poly([[cx + 8, 26], [cx + 13, 34], [cx + 10, 50], [cx + 6, 50]], b);
      t.px(cx - 11, 34, g); t.px(cx + 11, 38, g); if (v) t.px(cx + 2, 12, '#ffffff');
    }],
    bamboo: [30, 60, (t, c, v) => {
      const [d, m, l] = c, xs = v ? [8, 15, 23] : [6, 14, 22, 27];
      for (let i = 0; i < xs.length; i++) {
        const x = xs[i], top = v ? 12 + i * 7 : 6 + (i % 3) * 9, w = i % 2 ? 3 : 2;
        t.rect(x, top, w, 60 - top, i % 2 ? m : d); t.rect(x, top, 1, 60 - top, l);
        for (let y = top + 6; y < 58; y += 9) { t.rect(x, y, w, 1, d); t.px(x + w, y + 1, l); }
        for (let k = 0, y = top + 4; y < 46; y += 14, k++) {
          const dir = k % 2 ? 1 : -1, bx = x + (dir > 0 ? w : 0);
          t.poly([[bx, y], [bx + dir * 8, y - 4], [bx + dir * 10, y - 1], [bx + dir * 4, y + 2]], l); t.px(bx + dir * 5, y - 1, m);
        }
      }
      t.rect(0, 58, 30, 2, dark(l, .45));
    }],
    crane: [46, 48, (t, c) => {
      const [b, l, g] = c;
      t.rect(8, 26, 4, 22, b); t.rect(28, 26, 4, 22, b); t.rect(14, 30, 3, 18, b); t.rect(24, 30, 3, 18, b);
      t.rect(6, 22, 30, 5, b); t.rect(6, 22, 30, 1, l);
      t.rect(18, 6, 5, 17, b); t.rect(18, 6, 1, 17, l);
      t.line(20, 6, 44, 16, b, 3); t.line(20, 4, 44, 14, l, 1); t.line(20, 8, 42, 18, b, 2); t.line(20, 5, 6, 10, b, 2);
      t.rect(36, 16, 1, 12, l); t.rect(36, 28, 9, 7, b); t.rect(37, 29, 7, 2, g); t.px(40, 27, l);
      t.rect(18, 20, 8, 4, b); t.rect(22, 21, 3, 2, g); t.rect(4, 44, 38, 2, dark(b, .3));
    }],
    tower: [28, 74, (t, c, v) => {
      const [b, s, w1, n] = c, r = rng(31 + v * 7), top = 8 + (v % 3) * 8, cx = 14, hw = 8 + (v % 2) * 2;
      t.rect(cx - hw, top, hw * 2, 74 - top, b); t.rect(cx + hw - 3, top, 3, 74 - top, s);
      if (v % 2) { t.rect(cx - hw + 2, top - 4, hw * 2 - 4, 4, b); t.rect(cx, top - 14, 1, 10, s); t.px(cx, top - 15, '#ff5f7a'); }
      else { t.rect(cx - 2, top - 9, 4, 9, s); t.rect(cx, top - 15, 1, 7, s); t.px(cx, top - 16, n); }
      for (let y = top + 4; y < 70; y += 5) for (let x = cx - hw + 3; x < cx + hw - 4; x += 4) { const k = r(); if (k > 0.42) t.rect(x, y, 2, 3, k > 0.86 ? n : w1); }
      if (v % 3 === 0) { t.rect(cx - hw + 1, top + 2, 1, 74 - top - 6, n); t.px(cx - hw + 1, top + 6, '#ffffff'); }
      if (v % 3 === 1) { t.rect(cx - hw + 4, top + 16, hw * 2 - 8, 1, n); t.rect(cx - hw + 4, top + 21, hw * 2 - 8, 1, n); }
    }],
    torii: [36, 32, (t, c) => {
      const [r, d, g] = c, cx = 18;
      t.rect(cx - 16, 0, 32, 2, d); t.rect(cx - 13, 2, 26, 3, d); t.rect(cx - 15, 2, 4, 1, g); t.px(cx - 17, 0, g); t.px(cx + 17, 0, g);
      t.rect(cx - 10, 5, 20, 2, r); t.rect(cx - 9, 5, 3, 27, r); t.rect(cx + 6, 5, 3, 27, r); t.rect(cx - 9, 5, 1, 27, lite(r, .35));
      t.rect(cx - 2, 8, 4, 7, d); t.rect(cx - 1, 10, 2, 2, g); t.rect(cx - 11, 29, 7, 3, d); t.rect(cx + 4, 29, 7, 3, d);
    }],
    ruin: [28, 52, (t, c, v) => {
      const [b, s, g] = c, top = v ? 16 : 8, hw = 5;
      t.rect(3, 45, 22, 6, b); t.rect(5, 42, 18, 4, b); t.rect(14 - hw, top, hw * 2, 44 - top, b);
      t.rect(14 - hw, top, 3, 44 - top, s); t.rect(14 + hw - 3, top, 3, 44 - top, dark(b, .32));
      for (let i = 0; i < 6; i++) t.rect(14 - hw + i * 2, top - [0, 2, 1][i % 3], 2, 4, b);
      t.rect(12, top + 12, 2, 5, g); t.rect(15, top + 26, 2, 4, g);
    }],
    sail: [44, 34, (t, c, v) => {
      const [h, s, l] = c, cx = 22;
      t.poly([[3, 26], [41, 26], [36, 33], [8, 33]], h); t.rect(6, 26, 32, 1, l);
      for (const [mx, mh] of [[cx - 8, 20], [cx + 5, 26]]) {
        t.rect(mx, 24 - mh, 1, mh, h);
        for (let i = 0; i < mh - 4; i += 3) { const w = 3 + i; t.rect(mx - w, 24 - mh + i + 2, w, 2, s); t.px(mx - w, 24 - mh + i + 2, l); }
      }
      t.px(cx + 5, 24 - 26, v ? l : '#ffffff');
    }],
    isle: [60, 34, (t, c, v) => {
      const [r, rd, g, gl] = c;
      t.poly([[3, 9], [12, 13], [20, 13], [26, 21], [30, 32], [36, 22], [44, 19], [50, 12], [57, 9]], r);
      t.poly([[30, 32], [36, 22], [44, 19], [50, 12], [57, 9], [50, 11], [40, 14], [33, 20]], rd);
      t.rect(4, 7, 52, 3, g); t.rect(2, 9, 56, 1, rd); t.rect(8, 5, 16, 2, g); t.rect(34, 5, 12, 2, g); t.rect(42, 3, 7, 2, g);
      t.rect(10, 10, 2, 5, gl); t.rect(11, 15, 1, 4, gl); t.px(11, 19, g);
      if (v) { t.rect(20, 1, 2, 5, '#5b3a63'); t.ell(21, 1, 3, 3, mix(g, '#ffffff', .35)); t.rect(40, 0, 2, 5, '#5b3a63'); t.ell(41, 0, 3, 3, gl); }
    }]
  });
  function stamp(p, kind, x, baseY, cols, variant) {
    const m = M[kind]; if (!m) return;
    put(p, x, baseY, m[0], m[1], t => m[2](t, cols, variant || 0));
  }
  /* ---------------------------------------------------------------- themes */
  const THEMES = [];
  /* 0 — PETAL PASS: blossom dawn over violet hills, pagodas and pink trees. */
  THEMES[0] = {
    sky(p, tr) {
      const L = tr[2], haze = mix(tr[7], '#ffe0b0', .5);
      skyRamp(p, '#2e2a9a', L, haze, 8);
      glow(p, 352, 78, 20, '#ffd9a0', 3);
      disc(p, 352, 78, 20, '#fff0c4', '#fff8e4', '#ffffff');
      const cc = mix(L, '#ffffff', .18), ch = mix(L, '#ffffff', .5), cs = mix(tr[6], L, .25);
      cloud(p, 78, 44, 96, 17, cc, ch, cs); cloud(p, 246, 26, 70, 12, mix(cc, tr[1], .25), ch, cs);
      cloud(p, 424, 34, 110, 18, cc, ch, cs); cloud(p, 168, 68, 118, 13, mix(cc, L, .35), ch, cs);
      cloud(p, 392, 66, 84, 11, mix(cc, L, .3), ch, cs);
      for (let i = 0; i < 18; i++) p.px([24, 150, 276, 330, 470][i % 5] + (i * 37 % 29), 14 + i * 3 % 52, tr[7]);
    },
    far(p, tr) {
      const [L, M1, M2, B] = [tr[2], tr[4], tr[5], tr[7]];
      const y0 = wave(11, 95, [[9, 1], [5, 3], [2, 7]]), y2 = wave(12, 102, [[5, 2], [3, 5]]);
      ridge(p, y0, mix(M1, L, .38)); under(p, y0, mix(M1, L, .16), 9); crest(p, y0, mix(B, '#ffffff', .25), 0, 0, 1);
      const pc = [mix(M1, '#2a1450', .3), mix(M1, L, .22), mix(B, L, .25), '#ffe6a8'];
      stamp(p, 'pagoda', 118, y0(118) + 2, pc, 0); stamp(p, 'pagoda', 392, y0(392) + 2, [pc[0], pc[1], pc[2], '#fff0c0'], 0);
      const tc = [mix(M1, L, .3), mix(M2, L, .3), mix(B, L, .4)];
      for (const x of [40, 70, 176, 224, 300, 330, 452, 486]) stamp(p, 'broadleaf', x, y0(x) + 3, tc, 0);
      ridge(p, y2, mix(M2, L, .42)); under(p, y2, mix(M2, tr[1], .3), 7); crest(p, y2, mix(B, L, .2), 0, 14, 2);
    },
    mid(p, tr) {
      const [M1, M2, B] = [tr[4], tr[5], tr[7]];
      const y = wave(13, 105, [[5, 1], [4, 3], [2, 6]]), body = mix(M1, '#2a1748', .42);
      ridge(p, y, body); under(p, y, mix(M1, '#1c0f36', .55), 10); crest(p, y, B, 0, 10, 3);
      const tc = [mix(M2, '#2a1748', .42), mix(M2, '#2a1748', .15), B];
      for (const [x, v] of [[34, 0], [104, 1], [186, 0], [286, 1], [352, 0], [446, 1], [474, 0]]) stamp(p, 'broadleaf', x, y(x) + 3, tc, v);
      for (const x of [140, 236, 318, 410]) { p.rect(x, y(x) - 1, 1, 7, '#2a1748'); p.rect(x - 2, y(x) + 6, 5, 3, '#ffd166'); p.px(x - 1, y(x) + 7, '#fff6d8'); }
    }
  };
  /* 1 — AMBER RIDGE: orange sunset, sun low over stepped mesas and dark pines. */
  THEMES[1] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], haze = mix(L, tr[3], .45);
      skyRamp(p, mix(T, '#7a1d5c', .35), L, haze, 8);
      glow(p, 296, 76, 27, tr[3], 3);
      disc(p, 296, 76, 27, '#ffe07a', '#fff2b4', '#fffbe6');
      const cc = mix(L, tr[3], .35), ch = mix(tr[3], '#ffffff', .3), cs = mix(tr[5], L, .35);
      cloud(p, 84, 40, 118, 14, mix(T, L, .35), cc, cs); cloud(p, 418, 30, 104, 14, mix(T, L, .3), cc, cs);
      cloud(p, 200, 22, 86, 10, mix(T, L, .45), cc, cs); cloud(p, 420, 66, 96, 10, cc, ch, cs); cloud(p, 120, 66, 80, 9, cc, ch, cs);
    },
    far(p, tr) {
      const [T, L, , M1, M2, , B] = [tr[1], tr[2], tr[3], tr[4], tr[5], tr[6], tr[7]];
      const y0 = wave(21, 95, [[7, 2], [5, 5], [2, 9]]), y2 = wave(22, 103, [[5, 1], [4, 4], [2, 7]]);
      ridge(p, y0, mix(M2, L, .34)); under(p, y0, mix(M1, L, .22), 8); crest(p, y0, mix(B, L, .3), 0, 12, 4);
      const mc = [mix(B, '#fff4dc', .3), mix(M2, L, .24), mix(M1, L, .24), mix(M1, T, .25)];
      for (const [x, v] of [[66, 0], [176, 1], [318, 0], [448, 1]]) stamp(p, 'mesa', x, y0(x) + 3, mc, v);
      const pk = [mix(M1, L, .3), mix(M2, L, .25), mix(B, L, .45)];
      for (const [x, v] of [[124, 0], [248, 1], [392, 0], [492, 1]]) stamp(p, 'peak', x, y0(x) + 4, pk, v);
      ridge(p, y2, mix(M1, M2, .4)); under(p, y2, mix(M1, '#2a122e', .3), 7); crest(p, y2, B, 0, 9, 5);
    },
    mid(p, tr) {
      const [M1, M2, B] = [tr[4], tr[5], tr[7]];
      const y = wave(23, 105, [[5, 2], [3, 5], [2, 9]]), body = mix(M1, '#2a122e', .45);
      ridge(p, y, body); under(p, y, mix(M1, '#1d0d26', .62), 9); crest(p, y, B, 0, 8, 6);
      const tc = [mix(M1, '#1d0d26', .52), mix(M2, '#1d0d26', .25), B];
      for (const [x, v] of [[26, 0], [70, 1], [112, 0], [214, 1], [262, 0], [338, 1], [408, 0], [452, 1], [494, 0]]) stamp(p, 'conifer', x, y(x) + 3, tc, v);
      const mc = [B, mix(M2, '#2a122e', .42), mix(M1, '#1d0d26', .55), mix(M2, '#1d0d26', .12)];
      stamp(p, 'mesa', 168, y(168) + 3, mc, 0);
    }
  };
  /* 2 — MOON HARBOR: indigo night, pink moon over a sea of lantern glints. */
  THEMES[2] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix('#1d3a8a', B, .25);
      skyRamp(p, T, mix(L, '#2b3fae', .4), haze, 9);
      stars(p, 110, 7, ['#ffffff', '#b5c8fa', B, '#ffe9a8'], 6, 86, true);
      glow(p, 352, 46, 24, '#ffd6ec', 3);
      disc(p, 352, 46, 24, '#ffe9f2', '#fff8fb', '#ffffff');
      p.ell(344, 40, 5, 4, '#f4b8e0'); p.ell(360, 52, 6, 4, '#f7c6e8'); p.ell(357, 36, 3, 2, '#f9d2ee'); p.ell(342, 54, 3, 2, '#f9d2ee');
      const c1 = mix(L, T, .25), c2 = mix(L, T, .5);
      cloud(p, 352, 68, 150, 9, c1, mix(L, B, .3), c2); cloud(p, 120, 38, 110, 12, mix(L, T, .42), mix(L, B, .18), c2);
      cloud(p, 460, 24, 90, 10, mix(L, T, .5), mix(L, B, .18), c2); cloud(p, 210, 76, 130, 10, c1, mix(L, B, .28), c2);
    },
    far(p, tr) {
      const [T, L, , M1, M2, A, B] = [tr[1], tr[2], tr[3], tr[4], tr[5], tr[6], tr[7]];
      const sea = mix(M2, T, .35), y0 = wave(31, 102, [[3, 2], [2, 5]]);
      p.rect(0, 99, BW, 13, sea); p.rect(0, 99, BW, 1, mix(sea, L, .45));
      for (let i = 0; i < 46; i++) { const x = (i * 97 + 23) % BW, y = 101 + (i * 3) % 10, w = 3 + (i % 5) * 2; p.rect(x, y, w, 1, i % 3 === 0 ? B : mix(sea, L, .45)); }
      ridge(p, y0, mix(M1, T, .3)); under(p, y0, mix(M1, T, .5), 3);
      const hc = [mix(M1, L, .2), mix(M1, '#1d1c52', .3), '#ffd67a'];
      for (const [x, v] of [[34, 0], [58, 1], [84, 0], [108, 1], [414, 0], [440, 1], [466, 0], [490, 1]]) stamp(p, 'house', x, y0(x) + 3, hc, v);
      stamp(p, 'lighthouse', 238, y0(238) + 4, ['#e9e3ea', mix(A, B, .35), '#b8fff4'], 0);
      const sc = [mix(M1, T, .25), mix(L, B, .35), B];
      stamp(p, 'sail', 146, 100, sc, 0); stamp(p, 'sail', 330, 99, sc, 1);
      for (const x of [196, 200, 204, 208, 268, 272, 276, 280]) { p.rect(x, 104, 2, 7, mix(M1, T, .35)); p.px(x, 104, mix(A, L, .5)); }
    },
    mid(p, tr) {
      const [T, L, M1, M2, A, B] = [tr[1], tr[2], tr[4], tr[5], tr[6], tr[7]];
      const y = wave(32, 106, [[3, 1], [2, 3]]), body = mix(M2, '#0a1030', .5);
      ridge(p, y, body); crest(p, y, mix(A, B, .4), 0, 18, 7);
      const cc = [mix(M1, T, .22), mix(A, L, .45), B];
      for (const [x, v] of [[64, 0], [286, 1], [430, 0]]) stamp(p, 'crane', x, 108, cc, v);
      const hc = [mix(M2, '#101640', .4), mix(M1, '#0a1030', .35), '#ffd67a'];
      for (const [x, v] of [[140, 0], [160, 1], [186, 0], [352, 1], [374, 0], [476, 1]]) stamp(p, 'house', x, y(x) + 4, hc, v);
      for (const x of [22, 98, 222, 250, 318, 396, 454, 500]) { p.rect(x, 103, 2, 7, '#0a0f2c'); p.rect(x - 1, 100, 4, 3, '#ffd67a'); p.px(x, 99, '#fff6d8'); tintRect(p, x - 3, 101, 8, 1, B, .35); }
    }
  };
  /* 3 — BAMBOO BEND: mint dawn, misty karst ridges, bamboo groves and fireflies. */
  THEMES[3] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], haze = mix(L, '#f0fff6', .38);
      skyRamp(p, mix(T, '#0f4a78', .35), mix(L, '#c8fff0', .18), haze, 8);
      glow(p, 112, 70, 17, '#e6ffd0', 3);
      disc(p, 112, 70, 17, '#f4ffd8', '#fbffea', '#ffffff');
      const c1 = mix(L, '#ffffff', .25), c2 = mix(L, T, .22), ch = mix(L, '#ffffff', .55);
      cloud(p, 268, 36, 96, 13, c1, ch, c2); cloud(p, 412, 56, 100, 12, mix(c1, L, .25), ch, c2);
      cloud(p, 64, 26, 70, 10, c1, ch, c2); cloud(p, 330, 76, 130, 9, mix(c1, L, .35), ch, c2);
      for (const [x, y] of [[300, 44], [318, 36], [286, 34], [210, 22]]) { p.px(x - 1, y - 1, '#0f3f5a'); p.px(x, y, '#0f3f5a'); p.px(x + 1, y - 1, '#0f3f5a'); }
    },
    far(p, tr) {
      const [T, L, M1, A, B] = [tr[1], tr[2], tr[4], tr[6], tr[7]];
      const y0 = wave(41, 84, [[15, 1], [8, 2], [4, 5]]), y2 = wave(42, 96, [[9, 2], [6, 3], [3, 7]]);
      ridge(p, y0, mix(A, L, .46)); under(p, y0, mix(A, L, .26), 8); crest(p, y0, mix(B, '#ffffff', .3), 0, 0, 1);
      const bc = [mix(A, L, .5), mix(M1, L, .32), mix(B, L, .35)];
      for (const x of [30, 62, 190, 250, 330, 470]) stamp(p, 'bamboo', x, y0(x) + 3, bc, 0);
      ridge(p, y2, mix(M1, A, .5)); under(p, y2, mix(M1, T, .35), 9); crest(p, y2, mix(B, L, .35), 0, 16, 2);
      const tc = [mix(M1, T, .3), mix(A, L, .25), mix(B, L, .4)];
      for (const x of [90, 150, 280, 370, 430, 500]) stamp(p, 'broadleaf', x, y2(x) + 3, tc, 0);
    },
    mid(p, tr) {
      const [T, L, M1, A, B] = [tr[1], tr[2], tr[4], tr[6], tr[7]];
      const y = wave(43, 105, [[5, 2], [3, 4], [2, 9]]), body = mix(M1, '#0b2a33', .42);
      ridge(p, y, body); under(p, y, mix(M1, '#07202a', .6), 9); crest(p, y, mix(B, A, .35), 0, 11, 3);
      const bc = [mix(M1, '#0b2a33', .35), mix(A, '#0b2a33', .3), mix(B, '#0b2a33', .02)];
      for (const [x, v] of [[34, 0], [92, 1], [150, 0], [330, 1], [398, 0], [464, 1], [498, 0]]) stamp(p, 'bamboo', x, y(x) + 3, bc, v);
      for (const x of [200, 250, 290]) { p.rect(x - 1, y(x) - 5, 1, 9, '#0b2a33'); p.rect(x - 3, y(x) - 6, 5, 2, '#0b2a33'); p.rect(x - 2, y(x) - 4, 3, 3, B); p.px(x - 1, y(x) - 4, '#ffffff'); }
      for (let i = 0; i < 14; i++) { const fx = (i * 83 + 17) % BW, fy = 62 + (i * 29) % 38; p.px(fx, fy, B); tint(p, fx + 1, fy + 1, B, .5); }
    }
  };
  /* 4 — LANTERN VILLAGE: violet night, tiered roofs and strings of warm lanterns. */
  THEMES[4] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, '#ffb15a', .5);
      skyRamp(p, mix(T, '#240a44', .3), L, haze, 8);
      stars(p, 60, 9, ['#ffe9a8', '#ff9bb5', '#ffffff', B], 6, 66, false);
      glow(p, 384, 38, 16, '#ffe9a8', 3);
      disc(p, 384, 38, 16, '#fff0c0', '#fff9e0', '#ffffff');
      p.ell(378, 34, 3, 2, '#f6d79a'); p.ell(388, 44, 4, 3, '#f6d79a'); p.ell(390, 32, 2, 2, '#f6d79a');
      const c1 = mix(tr[4], L, .3), c2 = mix(tr[4], T, .35), ch = mix(L, B, .3);
      cloud(p, 130, 46, 120, 13, c1, ch, c2); cloud(p, 300, 62, 100, 11, mix(c1, L, .2), ch, c2);
      cloud(p, 460, 26, 90, 10, c2, mix(c1, B, .25), c2); cloud(p, 46, 70, 90, 9, mix(c1, L, .25), ch, c2);
    },
    far(p, tr) {
      const [T, L, M1, A] = [tr[1], tr[2], tr[4], tr[6]];
      const y0 = wave(51, 91, [[8, 1], [5, 3], [2, 6]]), y2 = wave(52, 101, [[5, 2], [3, 4], [2, 7]]);
      ridge(p, y0, mix(M1, T, .25)); under(p, y0, mix(M1, T, .42), 8); crest(p, y0, mix(A, L, .35), 0, 14, 1);
      const pc = [mix(M1, T, .4), mix(M1, L, .1), mix(A, L, .22), '#ffe08a'];
      stamp(p, 'pagoda', 86, y0(86) + 4, pc, 0); stamp(p, 'pagoda', 316, y0(316) + 4, [pc[0], pc[1], pc[2], '#ffd166'], 0); stamp(p, 'pagoda', 452, y0(452) + 4, pc, 0);
      const hc = [mix(M1, L, .12), mix(M1, T, .45), '#ffe08a'];
      for (const [x, v] of [[150, 0], [172, 1], [196, 0], [222, 1], [250, 0], [372, 1], [398, 0], [490, 1]]) stamp(p, 'house', x, y0(x) + 4, hc, v);
      ridge(p, y2, mix(M1, '#2a0f3a', .4)); under(p, y2, mix(M1, T, .45), 7);
      for (let i = 0; i < 26; i++) { const x = (i * 71 + 9) % BW, yy = round(y2(x)) + (i % 3 === 0 ? 3 : 5); p.px(x, yy, i % 2 ? '#ffd166' : '#ff9a4a'); tint(p, x + 1, yy + 1, '#ffd166', .45); }
    },
    mid(p, tr) {
      const [T, L, M1, A] = [tr[1], tr[2], tr[4], tr[6]];
      const y = wave(53, 105, [[4, 1], [3, 4], [2, 8]]), body = mix('#3b143f', M1, .3);
      ridge(p, y, body); under(p, y, mix('#2a0f3a', M1, .2), 10); crest(p, y, mix(A, L, .25), 0, 9, 3);
      const hc = [mix(M1, T, .08), mix('#3b143f', '#1d0c2e', .35), '#ffdd67'];
      for (const [x, v] of [[22, 0], [66, 1], [108, 0], [148, 1], [330, 0], [372, 1], [414, 0], [474, 1], [502, 0]]) stamp(p, 'house', x, y(x) + 5, hc, v);
      for (const x of [180, 212, 246, 282, 308]) {
        const gy = round(y(x)); p.rect(x, gy - 14, 1, 16, '#2a1038'); p.rect(x, gy - 14, 6, 1, '#2a1038');
        p.rect(x + 4, gy - 12, 4, 6, '#ff8a3d'); p.rect(x + 5, gy - 11, 2, 4, '#ffe98a'); p.rect(x + 5, gy - 6, 2, 2, '#ff5279'); p.px(x + 5, gy - 10, '#fff8d6');
      }
    }
  };
  /* 5 — CLOUDTOP GARDENS: bright day, towering cumulus and floating garden isles. */
  THEMES[5] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, B, .55), M1 = tr[4];
      skyRamp(p, T, mix(L, '#ffe6f6', .25), haze, 8);
      glow(p, 110, 30, 13, '#fffbe8', 3);
      disc(p, 110, 30, 13, '#fffdf0', '#ffffff', '#ffffff');
      cloud(p, 378, 62, 170, 40, '#ffe9f8', '#ffffff', mix(M1, L, .35));
      cloud(p, 300, 42, 100, 26, '#ffe0f5', '#ffffff', mix(M1, L, .25));
      cloud(p, 80, 64, 130, 26, '#ffe4f6', '#ffffff', mix(M1, L, .3));
      cloud(p, 214, 26, 84, 15, '#f6e4ff', '#ffffff', mix(M1, L, .4));
      cloud(p, 450, 28, 90, 14, '#fce6ff', '#ffffff', mix(M1, L, .4));
      cloud(p, 30, 24, 70, 12, '#f2e0ff', '#ffffff', mix(M1, L, .45));
      for (let i = 0; i < 16; i++) { const x = (i * 131 + 40) % 480, yy = 10 + (i * 37) % 60; p.rect(x, yy, 2, 1, mix(B, L, .25)); }
    },
    far(p, tr) {
      const [T, L, M1, M2, B] = [tr[1], tr[2], tr[4], tr[5], tr[7]];
      const y0 = wave(61, 92, [[7, 2], [4, 5], [2, 11]]), y2 = wave(62, 101, [[5, 1], [4, 4], [2, 7]]);
      ridge(p, y0, mix(M1, L, .42)); under(p, y0, mix(M1, L, .2), 12); crest(p, y0, mix(B, '#ffffff', .4), 0, 0, 1);
      const ic = [mix(M1, T, .12), mix(M1, T, .42), '#8fdc8f', B];
      stamp(p, 'isle', 88, 58, ic, 1); stamp(p, 'isle', 216, 74, ic, 0); stamp(p, 'isle', 338, 50, [ic[0], ic[1], '#a8ec9a', B], 1); stamp(p, 'isle', 468, 72, ic, 0);
      const tc = [mix(M1, L, .35), mix(M2, L, .35), mix(B, L, .2)];
      for (const x of [40, 140, 270, 398, 500]) stamp(p, 'broadleaf', x, y0(x) + 3, tc, 0);
      ridge(p, y2, mix(M1, L, .2)); under(p, y2, mix(M2, M1, .35), 9); crest(p, y2, B, 0, 13, 2);
    },
    mid(p, tr) {
      const [M1, M2, B] = [tr[4], tr[5], tr[7]];
      const y = wave(63, 105, [[5, 2], [3, 5], [2, 9]]), body = mix(M1, '#3a2a7a', .38);
      ridge(p, y, body); under(p, y, mix(M1, '#2a1e62', .5), 10); crest(p, y, B, 0, 10, 3);
      const tc = [mix(M1, '#3a2a7a', .35), mix(M2, M1, .4), B];
      for (const [x, v] of [[30, 0], [98, 1], [176, 0], [258, 1], [322, 0], [404, 1], [472, 0]]) stamp(p, 'broadleaf', x, y(x) + 3, tc, v);
      const ic = [mix(M1, '#3a2a7a', .3), mix(M1, '#2a1e62', .55), '#9be08a', B];
      stamp(p, 'isle', 214, 92, ic, 1);
      for (const x of [60, 140, 230, 360, 440]) { p.px(x, 70 + (x % 17), '#ffffff'); p.px(x + 2, 74 + (x % 13), B); }
    }
  };
  /* 6 — MAGMA MOTORWAY: ash clouds, erupting cones and obsidian crystal spurs. */
  THEMES[6] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix('#ff5a2a', L, .35);
      skyRamp(p, T, mix(L, '#ff5a2a', .25), haze, 8);
      const c1 = mix(T, '#5a1a48', .5), c2 = mix(T, '#1d0a2a', .4), ch = mix(tr[4], L, .3);
      cloud(p, 96, 26, 150, 24, c1, ch, c2); cloud(p, 300, 18, 150, 22, mix(c1, c2, .3), mix(ch, L, .25), c2);
      cloud(p, 440, 40, 120, 20, c1, ch, c2); cloud(p, 180, 46, 100, 14, mix(c1, L, .2), mix(ch, L, .3), c2);
      stars(p, 46, 17, ['#ffb347', '#ffee49', '#ff6a3d', '#ff8a5a'], 24, 92, false);
      for (let i = 0; i < 16; i++) { const x = (i * 67 + 31) % 480, y = 30 + (i * 41) % 64; p.rect(x, y, 1, 2, i % 2 ? B : '#ff7a3a'); }
    },
    far(p, tr) {
      const [T, L, M1, M2, A, B] = [tr[1], tr[2], tr[4], tr[5], tr[6], tr[7]];
      const y0 = wave(71, 98, [[5, 2], [3, 5], [2, 9]]);
      ridge(p, y0, mix(M1, T, .28)); crest(p, y0, mix(M2, L, .25), 0, 13, 1);
      const body = mix(M1, T, .12), lit = mix(M1, M2, .35), shade = mix(M1, T, .42);
      for (const [cx, top, hw] of [[64, 62, 46], [446, 68, 42]]) {
        p.poly([[cx - hw, 104], [cx - 6, top], [cx, top - 3], [cx + 7, top], [cx + hw, 104]], body);
        p.poly([[cx, top - 3], [cx + 7, top], [cx + hw, 104], [cx + hw * 0.3, 104], [cx + 2, top + 14]], shade);
        p.poly([[cx - 8, top + 8], [cx - hw * 0.4, 104], [cx - hw * 0.6, 104], [cx - 14, top + 22]], lit);
        p.rect(cx - 4, top - 2, 8, 3, '#1a0c26'); p.rect(cx - 2, top - 2, 4, 2, B);
        p.rect(cx - 2, top + 4, 2, 14, A); p.rect(cx - 4, top + 18, 2, 8, '#ff8a2a');
      }
      const cx = 252;
      p.poly([[cx - 84, 104], [cx - 9, 44], [cx, 40], [cx + 10, 44], [cx + 78, 104]], body);
      p.poly([[cx, 40], [cx + 10, 44], [cx + 78, 104], [cx + 22, 104], [cx + 2, 56]], shade);
      p.poly([[cx - 12, 52], [cx - 44, 104], [cx - 62, 104], [cx - 20, 70]], lit);
      p.rect(cx - 6, 41, 12, 4, '#1a0c26'); p.rect(cx - 3, 41, 6, 3, B); p.rect(cx - 1, 40, 3, 1, '#fff8b0');
      p.stroke([[cx - 1, 45], [cx - 8, 62], [cx - 5, 74], [cx - 16, 90], [cx - 14, 104]], A, 2); p.stroke([[cx + 3, 45], [cx + 10, 60], [cx + 8, 72], [cx + 22, 86], [cx + 26, 104]], A, 2);
      p.px(cx - 8, 62, B); p.px(cx - 5, 74, B); p.px(cx + 10, 60, B); p.px(cx + 22, 86, B);
      for (const [x, y] of [[cx - 30, 86], [cx + 36, 92], [cx - 50, 98], [cx + 48, 100]]) { p.rect(x, y, 5, 2, A); p.px(x + 2, y, B); }
      for (let i = 0; i < 8; i++) { const sx = cx + 6 + i * 9 + sin(i * 1.3) * 4, sy = 36 - i * 4, sr = 5 + i * 2.1; p.ell(sx, sy, sr, sr * 0.72, mix('#5a1a48', T, .35 - i * 0.03)); if (i < 5) p.ell(sx - 2, sy - 2, sr * 0.55, sr * 0.36, mix('#ff5a2a', L, .35 - i * 0.05)); }
      const y2 = wave(72, 104, [[4, 1], [3, 4], [2, 8]]);
      ridge(p, y2, mix(M1, '#1d0a2a', .5)); crest(p, y2, mix(A, L, .3), 0, 7, 5);
    },
    mid(p, tr) {
      const [T, L, M1, A, B] = [tr[1], tr[2], tr[4], tr[6], tr[7]];
      const y = wave(73, 106, [[4, 2], [3, 5], [2, 11]]), body = mix(M1, '#160a24', .58);
      ridge(p, y, body); crest(p, y, mix(A, L, .25), 0, 6, 3);
      const cc = [mix(M1, T, .18), mix(M1, T, .46), B];
      for (const [x, v] of [[52, 0], [148, 1], [236, 0], [344, 1], [430, 0], [492, 1]]) stamp(p, 'crystal', x, y(x) + 4, cc, v);
      for (const x of [100, 190, 290, 390, 470]) { const gy = round(y(x)); p.rect(x, gy - 1, 5, 2, A); p.px(x + 2, gy - 2, B); p.px(x + 1, gy - 1, B); }
    }
  };
  /* 7 — SUNSET CANYON: low sun, sienna mesas and rim-lit pines. */
  THEMES[7] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, B, .5);
      skyRamp(p, mix(T, '#4a2278', .3), L, haze, 8);
      glow(p, 300, 78, 26, B, 3);
      disc(p, 300, 78, 26, '#ffd76a', '#fff0b0', '#fff9de');
      const c1 = mix(L, B, .35), cs = mix(tr[4], L, .35), ch = mix(B, '#ffffff', .25);
      cloud(p, 110, 36, 120, 12, mix(c1, T, .25), c1, cs); cloud(p, 408, 48, 96, 11, mix(c1, T, .15), ch, cs);
      cloud(p, 232, 22, 86, 9, mix(c1, T, .4), c1, cs); cloud(p, 70, 66, 90, 9, c1, ch, cs); cloud(p, 430, 72, 80, 8, c1, ch, cs);
      for (let i = 0; i < 10; i++) p.px((i * 59 + 17) % 480, 16 + (i * 23) % 44, B);
    },
    far(p, tr) {
      const [T, L, M1, M2, B] = [tr[1], tr[2], tr[4], tr[5], tr[7]];
      const y0 = wave(81, 96, [[6, 2], [4, 5], [2, 9]]), y2 = wave(82, 103, [[4, 1], [3, 4], [2, 8]]);
      ridge(p, y0, mix(M2, L, .3)); under(p, y0, mix(M1, L, .22), 9); crest(p, y0, mix(B, L, .25), 0, 16, 1);
      const mc = [mix(B, '#fff4dc', .3), mix(M2, L, .26), mix(M1, L, .22), mix(M1, T, .15)];
      for (const [x, v] of [[80, 0], [282, 1], [420, 0], [504, 1]]) stamp(p, 'mesa', x, y0(x) + 3, mc, v);
      const pk = [mix(M1, L, .28), mix(M2, L, .34), mix(B, L, .45)];
      for (const [x, v] of [[184, 0], [232, 1], [356, 0]]) stamp(p, 'peak', x, y0(x) + 4, pk, v);
      ridge(p, y2, mix(M1, M2, .38)); under(p, y2, mix(M1, '#2a1038', .35), 8); crest(p, y2, B, 0, 11, 2);
    },
    mid(p, tr) {
      const [M1, M2, B] = [tr[4], tr[5], tr[7]];
      const y = wave(83, 105, [[4, 2], [3, 5], [2, 9]]), body = mix(M1, '#2a1038', .42);
      ridge(p, y, body); under(p, y, mix(M1, '#1e0c2e', .58), 10); crest(p, y, B, 0, 9, 3);
      const mc = [B, mix(M2, '#2a1038', .32), mix(M1, '#2a1038', .5), mix(M2, '#2a1038', .12)];
      stamp(p, 'mesa', 132, y(132) + 4, mc, 0); stamp(p, 'mesa', 392, y(392) + 4, mc, 1);
      const tc = [mix(M1, '#1e0c2e', .5), mix(M2, '#1e0c2e', .28), B];
      for (const [x, v] of [[36, 0], [72, 1], [222, 0], [262, 1], [318, 0], [462, 1], [498, 0]]) stamp(p, 'conifer', x, y(x) + 3, tc, v);
      for (const x of [104, 182, 350, 444]) { p.rect(x, y(x) - 6, 2, 8, '#1e0c2e'); p.rect(x - 2, y(x) - 8, 6, 3, '#1e0c2e'); p.rect(x - 1, y(x) - 6, 4, 3, '#ffd166'); p.px(x, y(x) - 5, '#fff6d8'); }
    }
  };
  /* 8 — THUNDER TEMPLE: storm banks, forked lightning, torii and temple roofs. */
  function zap(p, pts, col, hi) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      tintLine(p, x0, y0, x1, y1, hi, .16, 5); tintLine(p, x0, y0, x1, y1, hi, .3, 3); p.line(x0, y0, x1, y1, col, 1);
    }
  }
  THEMES[8] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, B, .3);
      skyRamp(p, T, mix(L, B, .12), haze, 8);
      stars(p, 30, 19, ['#ffffff', B, '#b5c8fa'], 6, 50, false);
      const c1 = mix(tr[4], T, .2), c2 = mix(T, '#06062a', .35), ch = mix(tr[6], L, .3);
      cloud(p, 70, 24, 170, 26, c1, ch, c2); cloud(p, 250, 16, 160, 24, mix(c1, c2, .3), mix(ch, L, .2), c2);
      cloud(p, 420, 28, 150, 26, c1, ch, c2); cloud(p, 160, 42, 110, 14, mix(c1, L, .15), mix(ch, L, .3), c2); cloud(p, 360, 46, 100, 13, c1, ch, c2);
      zap(p, [[300, 28], [288, 44], [300, 52], [280, 66], [288, 76], [268, 92]], '#f4ecff', B);
      zap(p, [[284, 52], [268, 56], [262, 64]], B, B);
      zap(p, [[118, 32], [128, 48], [118, 58], [132, 70]], '#f4ecff', B);
      zap(p, [[444, 38], [436, 50], [446, 60], [434, 74]], B, B);
    },
    far(p, tr) {
      const [T, L, M1, M2, B] = [tr[1], tr[2], tr[4], tr[5], tr[7]];
      const y0 = wave(91, 94, [[9, 2], [6, 4], [3, 9]]), y2 = wave(92, 102, [[5, 1], [4, 3], [2, 7]]);
      ridge(p, y0, mix(M1, L, .32)); under(p, y0, mix(M1, T, .2), 9); crest(p, y0, mix(B, L, .3), 0, 12, 1);
      const pk = [mix(M1, L, .26), mix(M2, L, .32), mix(B, L, .38)];
      for (const [x, v] of [[44, 0], [232, 1], [292, 0], [466, 1]]) stamp(p, 'peak', x, y0(x) + 4, pk, v);
      const pc = [mix(M1, T, .25), mix(M1, L, .16), mix(M2, L, .3), B];
      stamp(p, 'pagoda', 132, y0(132) + 4, pc, 0); stamp(p, 'pagoda', 384, y0(384) + 4, [pc[0], pc[1], pc[2], '#f0c8ff'], 0);
      ridge(p, y2, mix(M1, T, .18)); under(p, y2, mix(M1, T, .42), 8); crest(p, y2, B, 0, 10, 4);
    },
    mid(p, tr) {
      const [T, L, M1, M2, A, B] = [tr[1], tr[2], tr[4], tr[5], tr[6], tr[7]];
      const y = wave(93, 105, [[4, 2], [3, 5], [2, 9]]), body = mix(M1, '#0d1038', .5);
      ridge(p, y, body); under(p, y, mix(M1, '#090b2a', .62), 10); crest(p, y, B, 0, 8, 3);
      const tc = [mix(M1, '#090b2a', .45), mix(M2, T, .3), mix(B, L, .25)];
      for (const [x, v] of [[24, 0], [52, 1], [196, 0], [236, 1], [330, 0], [372, 1], [480, 0]]) stamp(p, 'conifer', x, y(x) + 3, tc, v);
      const oc = [mix(A, '#c2489a', .4), '#170f3c', B];
      for (const [x, v] of [[90, 0], [150, 1], [280, 0], [430, 1]]) stamp(p, 'torii', x, y(x) + 4, oc, v);
      stamp(p, 'pagoda', 250, y(250) + 4, [mix(M1, T, .3), mix(M1, L, .1), mix(M2, L, .25), B], 0);
    }
  };
  /* 9 — NEON DISTRICT: striped synth sun over a lit two-layer skyline. */
  THEMES[9] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, tr[4], .45), low = mix(L, '#b52be0', .35);
      skyRamp(p, mix(T, '#1a1060', .3), low, haze, 8);
      glow(p, 240, 82, 33, tr[6], 3);
      p.ell(240, 82, 33, 33, '#ffd45a'); p.ell(240, 78, 30, 28, '#ff9a52'); p.ell(240, 72, 26, 22, '#ff5fa8');
      for (const [yy, h, inset] of [[74, 2, 3], [80, 3, 6], [87, 4, 10], [94, 5, 15], [101, 6, 21]]) {
        const dy = yy + h / 2 - 82; if (abs(dy) >= 33) continue;
        const hw = round(sqrt(33 * 33 - dy * dy)) - inset; if (hw < 3) continue;
        p.rect(240 - hw, yy, hw * 2, h, mix(T, low, yy / HOR));
      }
      stars(p, 24, 23, ['#ffffff', B, '#ff9af0'], 6, 44, false);
      const c1 = mix(T, tr[4], .55), ch = mix(tr[6], L, .35), c2 = mix(T, '#05061c', .4);
      cloud(p, 90, 34, 116, 12, c1, ch, c2); cloud(p, 402, 40, 110, 12, c1, ch, c2); cloud(p, 250, 20, 92, 10, c1, ch, c2);
    },
    far(p, tr) {
      const [T, L, M1, A, B] = [tr[1], tr[2], tr[4], tr[6], tr[7]];
      const base = mix(M1, '#1b134f', .35);
      p.rect(0, 103, BW, 9, mix(base, L, .22));
      const bc = [mix(base, T, .12), mix(base, T, .4), '#ff6fd6', B], bl = [mix(base, T, .12), mix(base, T, .4), '#ffd166', A];
      for (const [x, v, hot] of [[18, 0, 0], [50, 3, 1], [88, 1, 0], [128, 4, 1], [170, 2, 0], [204, 5, 1], [246, 0, 0], [286, 3, 1], [326, 1, 0], [366, 4, 1], [402, 2, 0], [440, 5, 1], [478, 0, 0], [506, 3, 1]]) stamp(p, 'tower', x, 106, hot ? bl : bc, v);
      for (let i = 0; i < 18; i++) { const x = (i * 61 + 11) % BW; p.px(x, 96 + (i % 3), i % 2 ? B : '#ff5f8a'); }
    },
    mid(p, tr) {
      const [M1, A, B] = [tr[4], tr[6], tr[7]];
      const y = wave(103, 106, [[2, 2], [1, 5]]), body = mix(M1, '#0c0a2c', .55);
      ridge(p, y, body); crest(p, y, mix(A, B, .3), 0, 22, 3);
      const b1 = ['#191345', '#0e0b2e', '#ffcf5a', B], b2 = ['#1d144e', '#100c34', '#ff6fd6', A], b3 = ['#141040', '#0b0928', '#9af7ff', B];
      for (const [x, v, cc] of [[28, 1, b1], [74, 4, b2], [122, 0, b3], [176, 3, b1], [232, 5, b2], [290, 2, b3], [338, 4, b1], [392, 1, b2], [444, 3, b3], [492, 0, b1]]) stamp(p, 'tower', x, 108, cc, v);
      for (let i = 0; i < 26; i++) { const x = (i * 41 + 7) % BW, yy = round(y(x)) + 1 + (i % 3); p.rect(x, yy, 4, 1, i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? A : B); }
    }
  };
  /* 10 — PHANTOM CIRCUIT: ghost moon, sunken ruins, a drifting ship and mist. */
  THEMES[10] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, B, .28);
      skyRamp(p, T, mix(L, '#0d3a4a', .28), haze, 9);
      stars(p, 90, 29, [B, '#ffffff', '#8adfff', '#d8fff0'], 4, 78, true);
      glow(p, 112, 40, 20, B, 3);
      disc(p, 112, 40, 20, '#c9ffe8', '#f4fff8', '#ffffff');
      p.ell(104, 34, 5, 4, '#8fdec6'); p.ell(120, 46, 6, 5, '#8fdec6'); p.ell(116, 30, 3, 2, '#a5e8d2'); p.ell(102, 48, 3, 2, '#a5e8d2');
      const c1 = mix(L, T, .35), c2 = mix(L, T, .6), ch = mix(L, B, .28);
      cloud(p, 112, 58, 140, 10, c1, ch, c2); cloud(p, 350, 32, 110, 12, mix(c1, T, .2), ch, c2);
      cloud(p, 220, 68, 120, 9, mix(c1, L, .25), ch, c2); cloud(p, 460, 54, 90, 10, c1, mix(L, B, .35), c2);
      tintLine(p, 62, 20, 86, 28, '#ffffff', .5, 1); p.rect(58, 18, 4, 2, '#ffffff'); p.px(64, 22, B);
    },
    far(p, tr) {
      const [T, L, M1, M2, B] = [tr[1], tr[2], tr[4], tr[5], tr[7]];
      const y0 = wave(111, 92, [[10, 1], [6, 3], [3, 7]]), y2 = wave(112, 102, [[5, 2], [3, 5], [2, 7]]);
      ridge(p, y0, mix(M1, L, .34)); under(p, y0, mix(M1, T, .3), 8); crest(p, y0, mix(B, L, .25), 0, 14, 1);
      const rc = [mix(M1, T, .1), mix(M1, L, .3), B];
      for (const [x, v] of [[48, 0], [96, 1], [180, 0], [336, 1], [410, 0], [466, 1]]) stamp(p, 'ruin', x, y0(x) + 4, rc, v);
      stamp(p, 'sail', 258, y0(258) + 2, [mix(M1, T, .2), mix(B, M1, .55), B], 0);
      ridge(p, y2, mix(M2, T, .55)); under(p, y2, mix(M2, T, .7), 6); crest(p, y2, B, 0, 20, 2);
      for (let k = 0; k < 3; k++) { const my = 96 + k * 4; for (let x = (k * 37) % 64; x < BW; x += 150) tintEll(p, x, my, 54 - k * 10, 3, B, .1); }
    },
    mid(p, tr) {
      const [T, L, M1, M2, B] = [tr[1], tr[2], tr[4], tr[5], tr[7]];
      const y = wave(113, 105, [[4, 1], [3, 4], [2, 9]]), body = mix(M1, '#06121f', .48);
      ridge(p, y, body); under(p, y, mix(M1, '#040c18', .62), 10); crest(p, y, mix(M2, B, .3), 0, 12, 3);
      const tc = [mix(M1, '#06121f', .52), mix(M1, M2, .35), mix(B, L, .15)];
      for (const [x, v] of [[34, 0], [84, 1], [132, 0], [222, 1], [264, 0], [352, 1], [402, 0], [470, 1]]) stamp(p, 'conifer', x, y(x) + 3, tc, v);
      const rc = [mix(M1, '#06121f', .35), mix(M1, L, .28), B];
      for (const [x, v] of [[178, 0], [312, 1], [438, 0]]) stamp(p, 'ruin', x, y(x) + 4, rc, v);
      for (let k = 0; k < 2; k++) { const my = 101 + k * 5; for (let x = (k * 41) % 70; x < BW; x += 130) tintEll(p, x, my, 46 - k * 8, 2.5, B, .1); }
      for (let i = 0; i < 12; i++) { const fx = (i * 79 + 13) % BW, fy = 70 + (i * 31) % 34; p.px(fx, fy, B); tint(p, fx - 1, fy + 1, B, .45); tint(p, fx + 1, fy + 1, B, .45); }
    }
  };
  /* 11 — STARLIGHT SUMMIT: aurora, a ringed planet and crystal-lit snow peaks. */
  THEMES[11] = {
    sky(p, tr) {
      const T = tr[1], L = tr[2], B = tr[7], haze = mix(L, B, .35), low = mix(L, '#7a4ae0', .25), top = mix(T, '#120a3c', .35);
      skyRamp(p, top, low, haze, 9);
      for (let k = 0; k < 3; k++) {
        const col = k === 1 ? '#ff8adf' : B;
        for (let x = 0; x < 250; x++) {
          const y = 30 + k * 9 + sin(x * 0.032 + k * 1.7) * 9 + sin(x * 0.071 + k) * 3;
          tintRect(p, x, y, 1, 7 + k * 2, col, 0.13); tint(p, x, round(y), col, 0.3);
          if ((x + k * 11) % 13 < 3) tintRect(p, x, y + 2, 1, 9, col, 0.1);
        }
      }
      stars(p, 120, 37, ['#ffffff', B, '#b5c8fa', '#d9b8ff'], 4, 88, true);
      glow(p, 366, 42, 15, '#d8b0ff', 3);
      p.ell(366, 42, 29, 8, mix(B, '#ff9ad5', .55)); p.ell(366, 42, 23, 4.5, mix(top, low, 0.42));
      disc(p, 366, 42, 15, '#c48bff', '#e8ccff', '#fff3ff');
      p.ell(360, 38, 4, 3, '#a86cf0'); p.ell(372, 48, 5, 3, '#b478f6');
      p.ell(452, 70, 8, 8, '#fff3b0'); p.ell(456, 67, 7, 7, mix(top, low, .55));
      tintLine(p, 88, 22, 110, 30, '#ffffff', .45, 1); p.rect(84, 20, 4, 2, '#ffffff');
      const c1 = mix(low, T, .35), ch = mix(L, B, .3), c2 = mix(T, '#0e082e', .35);
      cloud(p, 90, 70, 130, 11, c1, ch, c2); cloud(p, 320, 66, 110, 10, c1, ch, c2); cloud(p, 452, 86, 100, 9, c1, ch, c2);
    },
    far(p, tr) {
      const [T, M1, M2, B] = [tr[1], tr[4], tr[5], tr[7]];
      const y0 = wave(121, 96, [[8, 2], [5, 5], [3, 9]]), y2 = wave(122, 102, [[5, 1], [4, 4], [2, 8]]);
      ridge(p, y0, mix(M2, T, .42)); under(p, y0, mix(M2, T, .22), 9); crest(p, y0, mix(B, '#ffffff', .3), 0, 13, 1);
      const pk = [mix(M2, T, .3), mix(M2, T, .1), mix(B, '#ffffff', .35)];
      for (const [x, v] of [[56, 0], [146, 1], [236, 0], [322, 1], [404, 0], [482, 1]]) stamp(p, 'peak', x, y0(x) + 4, pk, v);
      ridge(p, y2, mix(M1, M2, .38)); under(p, y2, mix(M1, '#140c38', .45), 8); crest(p, y2, B, 0, 10, 2);
    },
    mid(p, tr) {
      const [M1, M2, B] = [tr[4], tr[5], tr[7]];
      const y = wave(123, 105, [[4, 2], [3, 5], [2, 9]]), body = mix(M1, '#0e0a2e', .42);
      ridge(p, y, body); under(p, y, mix(M1, '#0a0726', .58), 10); crest(p, y, B, 0, 9, 3);
      const tc = [mix(M1, '#0e0a2e', .4), mix(M2, '#0e0a2e', .28), B];
      for (const [x, v] of [[28, 0], [74, 1], [162, 0], [246, 1], [362, 0], [474, 1], [502, 0]]) stamp(p, 'conifer', x, y(x) + 3, tc, v);
      const cc = [mix(M1, M2, .32), mix(M2, '#0e0a2e', .34), B];
      for (const [x, v] of [[118, 0], [204, 1], [312, 0], [420, 1]]) stamp(p, 'crystal', x, y(x) + 4, cc, v);
      for (let i = 0; i < 16; i++) { const fx = (i * 67 + 23) % BW, fy = 64 + (i * 29) % 36; p.px(fx, fy, B); tint(p, fx, fy - 1, B, .5); tint(p, fx - 1, fy, B, .5); tint(p, fx + 1, fy, B, .5); tint(p, fx, fy + 1, B, .5); }
    }
  };

  /* ---------------------------------------------------------------- assembly */
  const cache = {};
  function canvasOf(w, h, paint) {
    const p = new Pix(w, h); paint(p);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; p.commit(x);
    x.getImageData(0, 0, w, h); // same one-time readback as drift_art.js: keep backdrop layers on the fast drawImage path
    return cv;
  }
  function build(idx, track) {
    const key = 'bg' + idx + ':' + track.join('');
    if (cache[key]) return cache[key];
    const th = THEMES[idx] || THEMES[0];
    return (cache[key] = {
      sky: canvasOf(480, BH, p => th.sky(p, track)),
      far: canvasOf(BW, BH, p => th.far(p, track)),
      mid: canvasOf(BW, BH, p => th.mid(p, track))
    });
  }
  const mod = (a, m) => ((a % m) + m) % m;
  /* Caller passes the field context and the current horizon row. Layers are
     painted at 1:1 in logical pixels; far and mid tiles wrap seamlessly. */
  function bgDraw(ctx, idx, track, turn, horizon) {
    const set = build(idx, track);
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(0, horizon - HOR);
    ctx.drawImage(set.sky, 0, 0);
    let ox = mod(turn * 0.34, BW);
    ctx.drawImage(set.far, -ox, 0); ctx.drawImage(set.far, BW - ox, 0);
    ox = mod(turn * 0.70, BW);
    ctx.drawImage(set.mid, -ox, 0); ctx.drawImage(set.mid, BW - ox, 0);
    ctx.restore();
  }
  if (window.DD) {
    window.DD.BG = { W: BW, H: BH, HOR: HOR, themes: THEMES, layers: (idx, track) => build(idx, track) };
    window.DD.bgDraw = bgDraw;
  }
})();
