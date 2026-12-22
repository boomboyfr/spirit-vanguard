/* Spirit Vanguard — native HD pixel canvas toolkit (crisp scanline shapes, hard outlines).
   Used by the HD sprite painters: every sprite is authored pixel-by-pixel on its final
   HD frame (72x88 towers, 72x72 foes, 120x128 bosses) instead of being upscaled. */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites;
  if (!S) return;

  function Pix(w, h) {
    this.w = w; this.h = h;
    this.d = new Array(w * h).fill(null);
  }
  const PP = Pix.prototype;

  PP.i = function (x, y) { return y * this.w + x; };
  PP.in = function (x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; };
  PP.get = function (x, y) { return this.in(x, y) ? this.d[y * this.w + x] : null; };
  PP.px = function (x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = col;
    return this;
  };
  PP.rect = function (x, y, w, h, col) {
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const x0 = Math.max(0, x), y0 = Math.max(0, y), x1 = Math.min(this.w, x + w), y1 = Math.min(this.h, y + h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) this.d[yy * this.w + xx] = col;
    }
    return this;
  };
  PP.clear = function (x, y, w, h) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
      if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h) this.d[yy * this.w + xx] = null;
    }
    return this;
  };
  /* Crisp integer-scanline ellipse; centre/radii may be fractional. */
  PP.ell = function (cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry) + 1; y++) {
      const dy = (y + 0.5 - cy) / ry;
      if (Math.abs(dy) >= 1) continue;
      const span = rx * Math.sqrt(1 - dy * dy);
      const x0 = Math.ceil(cx - span - 0.5), x1 = Math.floor(cx + span - 0.5);
      for (let x = x0; x <= x1; x++) if (x >= 0 && x < this.w && y >= 0 && y < this.h) this.d[y * this.w + x] = col;
    }
    return this;
  };
  /* Crisp scanline polygon; points are [[x,y],...] in pixel-edge coordinates. */
  PP.poly = function (pts, col) {
    let minY = Infinity, maxY = -Infinity;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(this.h - 1, Math.ceil(maxY));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.ceil(xs[k] - 0.5), xb = Math.floor(xs[k + 1] - 0.5);
        for (let x = Math.max(0, xa); x <= Math.min(this.w - 1, xb); x++) this.d[y * this.w + x] = col;
      }
    }
    return this;
  };
  /* Pixel line with square brush of size t (1 = single pixel). */
  PP.line = function (x0, y0, x1, y1, col, t) {
    t = t || 1;
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2));
    const off = Math.floor((t - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(x0 + dx * i / n), y = Math.floor(y0 + dy * i / n);
      for (let yy = 0; yy < t; yy++) for (let xx = 0; xx < t; xx++) this.px(x - off + xx, y - off + yy, col);
    }
    return this;
  };
  /* Stroke a closed/open polyline using a square brush. */
  PP.stroke = function (pts, col, t) {
    for (let i = 0; i + 1 < pts.length; i++) this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, t || 1);
    return this;
  };
  PP.blit = function (src, dx, dy) {
    dx = dx || 0; dy = dy || 0;
    for (let y = 0; y < src.h; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= this.h) continue;
      for (let x = 0; x < src.w; x++) {
        const col = src.d[y * src.w + x];
        if (!col) continue;
        const tx = x + dx;
        if (tx >= 0 && tx < this.w) this.d[ty * this.w + tx] = col;
      }
    }
    return this;
  };
  PP.blitPart = function (src, sx, sy, sw, sh, dx, dy) {
    for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
      const col = src.get(sx + x, sy + y);
      if (col) this.px(dx + x, dy + y, col);
    }
    return this;
  };
  /* Add an outline around every opaque pixel (t rings, 8- or 4-neighbourhood). */
  PP.outline = function (col, t, diag) {
    if (t == null) t = 1;
    if (diag == null) diag = true;
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const N8 = N4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    const N = diag ? N8 : N4;
    for (let pass = 0; pass < t; pass++) {
      const add = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        if (this.d[y * this.w + x]) continue;
        for (const [ox, oy] of N) {
          const nx = x + ox, ny = y + oy;
          if (nx >= 0 && ny >= 0 && nx < this.w && ny < this.h && this.d[ny * this.w + nx]) { add.push(y * this.w + x); break; }
        }
      }
      for (const idx of add) this.d[idx] = col;
    }
    return this;
  };
  PP.dilate = PP.outline;
  PP.replace = function (from, to) {
    for (let i = 0; i < this.d.length; i++) if (this.d[i] === from) this.d[i] = to;
    return this;
  };
  PP.count = function () { let n = 0; for (const c of this.d) if (c) n++; return n; };
  /* Commit to a canvas context with horizontal run grouping. */
  PP.commit = function (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.w, this.h);
    const d = this.d, w = this.w;
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < w) {
        const col = d[y * w + x];
        if (!col) { x++; continue; }
        let x2 = x + 1;
        while (x2 < w && d[y * w + x2] === col) x2++;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, x2 - x, 1);
        x = x2;
      }
    }
  };
  /* Convenience: outline a layer and composite it onto dst. */
  PP.stamp = function (dst, outlineCol, t, diag, dx, dy) {
    if (outlineCol) this.outline(outlineCol, t == null ? 2 : t, diag !== false);
    dst.blit(this, dx || 0, dy || 0);
    return this;
  };
  Pix.clone = function (src) { const p = new Pix(src.w, src.h); p.d = src.d.slice(); return p; };
  S.Pix = Pix;

  /* Shared art-direction helpers (single naming/outline/eye vocabulary across the cast). */
  const INK = '#0c101e';
  const Pixel = S.Pixel = { INK };
  /* Signature six-row eye: 2x2 key highlight, dark upper iris, glowing lower crescent. */
  Pixel.eye = function (p, x, y, o) {
    o = o || {};
    const L = o.lash || INK, I = o.iris || '#2bd9cd', D = o.dark || '#0f5a70', Lt = o.light || '#a6fff5', W = '#ffffff', soft = o.soft || '#3d4e6b';
    // Keep the lash and pupil legible when the frame is drawn at 5/8 scale.
    p.rect(x, y, 6, 2, L);
    p.rect(x, y + 1, 1, 4, L); p.rect(x + 5, y + 1, 1, 4, L);
    p.rect(x + 1, y + 1, 2, 2, W);
    p.px(x + 3, y + 1, D); p.px(x + 4, y + 1, D);
    p.px(x + 3, y + 2, L); p.px(x + 4, y + 2, I);
    p.rect(x + 1, y + 3, 4, 1, I); p.px(x + 3, y + 3, L); p.px(x + 4, y + 3, D);
    p.rect(x + 1, y + 4, 4, 1, Lt); p.px(x + 2, y + 4, I); p.px(x + 3, y + 4, I);
    p.px(x + 1, y + 5, L); p.px(x + 2, y + 5, Lt); p.px(x + 3, y + 5, Lt); p.px(x + 4, y + 5, L);
    p.px(x + 2, y + 6, soft); p.px(x + 3, y + 6, soft);
    return p;
  };
  /* Compact closed/narrow eye for squints, scowls and small foes. */
  Pixel.eyeNarrow = function (p, x, y, o) {
    o = o || {};
    const L = o.lash || INK, I = o.iris || '#2bd9cd', Lt = o.light || '#a6fff5';
    p.rect(x, y + 1, 5, 1, L);
    p.rect(x, y, 1, 1, L); p.rect(x + 4, y, 1, 1, L);
    p.rect(x + 1, y + 2, 3, 1, I); p.px(x + 2, y + 2, Lt); p.px(x + 4, y + 2, L);
    p.rect(x + 1, y + 3, 3, 1, Lt); p.px(x + 2, y + 3, '#ffffff');
    return p;
  };
  Pixel.spark4 = function (p, cx, cy, r, col, core) {
    cx = Math.round(cx); cy = Math.round(cy);
    for (let i = 1; i <= r; i++) {
      p.px(cx + i, cy, col); p.px(cx - i, cy, col); p.px(cx, cy + i, col); p.px(cx, cy - i, col);
      if (i <= r * 0.5) { p.px(cx + i, cy + i, col); p.px(cx - i, cy + i, col); p.px(cx + i, cy - i, col); p.px(cx - i, cy - i, col); }
    }
    p.px(cx, cy, core || '#ffffff');
    if (r >= 3) { p.rect(cx - 1, cy - 1, 2, 2, core || '#ffffff'); }
    return p;
  };
  Pixel.arc = function (p, cx, cy, rx, ry, a0, a1, col, t, phase, gap) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, u = i / n;
      if (gap && ((u + (phase || 0)) % gap) < gap * 0.22) continue;
      const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
      if (t && t > 1) p.rect(x - Math.floor((t - 1) / 2), y - Math.floor((t - 1) / 2), t, t, col);
      else p.px(x, y, col);
    }
    return p;
  };
  /* Small 4-point diamond gem (rank pips, ornaments, floating motes). */
  Pixel.gem = function (p, cx, cy, r, col, light) {
    for (let dy = -r; dy <= r; dy++) {
      const w = r - Math.abs(dy);
      p.rect(cx - w, cy + dy, w * 2 + 1, 1, col);
      if (light && dy <= 0) p.px(cx - Math.max(0, w - 0), cy + dy, light);
    }
    return p;
  };
})();

/* Road spirit style. Compose opaque shapes before inking each moving part. */
(function () {
  'use strict';
  const S = window.SV.Sprites, {Pix, Pixel: FX} = S;
  const ink=FX.INK, gold='#ffbc36', sun='#fff394', cream='#fff2ce', white='#ffffff';
  function sprite(height=72) {
    const dst=new Pix(72,height);
    function layer(draw,dy=0,dx=0) {
      const p=new Pix(72,height);
      draw(p);
      p.stamp(dst,ink,2,false,dx,dy);
    }
    return {dst,layer};
  }
  function eye(p,x,y,color,side=0) {
    p.ell(x,y,4.5,5.5,ink).rect(x-3,y+1,6,3,color)
      .rect(x-2,y-4,3,3,white).rect(x+1,y+1,2,2,white);
    if (side) p.line(x-side*2,y-4,x+side*5,y-5,ink,2);
  }
  function jewel(p,x,y,r,color) {
    FX.gem(p,x,y,r,ink);
    FX.gem(p,x,y,r-2,color);
    FX.gem(p,x,y,Math.max(1,r-4),white);
  }
  function flower(p,x,y,color) {
    for (const [a,b] of [[0,-4],[4,-1],[3,3],[-3,3],[-4,-1]]) p.ell(x+a,y+b,3,3,color);
    p.ell(x,y,3,'#993053').ell(x,y,2,2,sun);
  }
  S.Spirit={sprite,eye,jewel,flower,ink,gold,sun,cream,white};
})();
