/* Drift Den — native HD pixel sprites.
   Same house rules as Spirit Vanguard: deep ink outline, grouped flat shadows,
   one or two bright accents per sprite. Frames are authored pixel-by-pixel at
   2x the field grid (52 x 44 logical units from a 104 x 88 frame). */
(function () {
  'use strict';
  const INK = '#0b1024';
  const { floor, round, ceil, abs, sqrt, max, min } = Math;

  /* ---------------------------------------------------------------- pixel kit */
  class Pix {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
    in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    get(x, y) { return this.in(x, y) ? this.d[y * this.w + x] : null; }
    px(x, y, c) {
      x = round(x); y = round(y);
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
      return this;
    }
    rect(x, y, w, h, c) {
      x = round(x); y = round(y); w = round(w); h = round(h);
      const x0 = max(0, x), y0 = max(0, y), x1 = min(this.w, x + w), y1 = min(this.h, y + h);
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.d[yy * this.w + xx] = c;
      return this;
    }
    ell(cx, cy, rx, ry, c) {
      for (let y = floor(cy - ry) - 1; y <= ceil(cy + ry) + 1; y++) {
        const dy = (y + 0.5 - cy) / ry;
        if (abs(dy) >= 1) continue;
        const span = rx * sqrt(1 - dy * dy);
        const x0 = ceil(cx - span - 0.5), x1 = floor(cx + span - 0.5);
        for (let x = x0; x <= x1; x++) if (this.in(x, y)) this.d[y * this.w + x] = c;
      }
      return this;
    }
    poly(pts, c) {
      let lo = Infinity, hi = -Infinity;
      for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
      const y0 = max(0, floor(lo)), y1 = min(this.h - 1, ceil(hi));
      for (let y = y0; y <= y1; y++) {
        const sy = y + 0.5, xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
        xs.sort((a, b) => a - b);
        for (let k = 0; k + 1 < xs.length; k += 2) {
          const xa = ceil(xs[k] - 0.5), xb = floor(xs[k + 1] - 0.5);
          for (let x = max(0, xa); x <= min(this.w - 1, xb); x++) this.d[y * this.w + x] = c;
        }
      }
      return this;
    }
    line(x0, y0, x1, y1, c, t) {
      t = t || 1;
      const dx = x1 - x0, dy = y1 - y0, n = max(1, ceil(max(abs(dx), abs(dy)) * 2)), off = floor((t - 1) / 2);
      for (let i = 0; i <= n; i++) {
        const x = round(x0 + dx * i / n), y = round(y0 + dy * i / n);
        for (let yy = 0; yy < t; yy++) for (let xx = 0; xx < t; xx++) this.px(x - off + xx, y - off + yy, c);
      }
      return this;
    }
    stroke(pts, c, t) { for (let i = 0; i + 1 < pts.length; i++) this.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], c, t || 1); return this; }
    blit(src, dx, dy) {
      dx = dx || 0; dy = dy || 0;
      for (let y = 0; y < src.h; y++) {
        const ty = y + dy; if (ty < 0 || ty >= this.h) continue;
        for (let x = 0; x < src.w; x++) {
          const c = src.d[y * src.w + x]; if (!c) continue;
          const tx = x + dx; if (tx >= 0 && tx < this.w) this.d[ty * this.w + tx] = c;
        }
      }
      return this;
    }
    outline(c, t, diag) {
      if (t == null) t = 2; if (diag == null) diag = true;
      const N = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      if (diag) N.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
      for (let pass = 0; pass < t; pass++) {
        const add = [];
        for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
          if (this.d[y * this.w + x]) continue;
          for (const [ox, oy] of N) {
            const nx = x + ox, ny = y + oy;
            if (nx >= 0 && ny >= 0 && nx < this.w && ny < this.h && this.d[ny * this.w + nx]) { add.push(y * this.w + x); break; }
          }
        }
        for (const i of add) this.d[i] = c;
      }
      return this;
    }
    commit(ctx) {
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, this.w, this.h);
      const d = this.d, w = this.w;
      for (let y = 0; y < this.h; y++) {
        let x = 0;
        while (x < w) {
          const c = d[y * w + x]; if (!c) { x++; continue; }
          let x2 = x + 1; while (x2 < w && d[y * w + x2] === c) x2++;
          ctx.fillStyle = c; ctx.fillRect(x, y, x2 - x, 1); x = x2;
        }
      }
    }
  }
  const mirror = (pts) => pts.map(([x, y]) => [104 - x, y]);
  function spriteCanvas(w, h, draw) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    draw(ctx);
    /* One full readback keeps this small canvas CPU-backed in Chromium; drawing
       an untouched GPU-backed canvas as a drawImage source then costs a per-call
       GPU sync (~0.5 ms each), which added ~20 ms per frame in a race. */
    ctx.getImageData(0, 0, w, h);
    return cv;
  }
  /* Draw a part on its own layer, ink it, then stamp it onto the frame. */
  function layer(dst, fn, t) {
    const p = new Pix(dst.w, dst.h); fn(p); p.outline(INK, t == null ? 2 : t, true); dst.blit(p); return dst;
  }
  function detail(dst, fn) { fn(dst); return dst; }

  /* ---------------------------------------------------------------- palette */
  const D = [
    { /* 0 RUSTY — red panda, red scarf, checkered-white trim */
      paint: '#ff3549', paintD: '#b01c37', paintL: '#ff8b73', trim: '#ffd166', trimD: '#a56a1f', stripe: '#fff2da',
      fur: '#f26a22', furD: '#b23e1d', furL: '#ffa34d', furLL: '#ffd39b', cream: '#fff2da',
      strap: '#ffd166', strapD: '#20284a', buckle: '#55f2dc', goggle: '#55f2dc',
      scarf: '#ef4053', scarfD: '#a31c38', scarfL: '#ff9277', arm: '#ef4053', armD: '#a31c38', hand: '#f26a22', handD: '#b23e1d'
    },
    { /* 1 PIP — frog, teal jacket with cream collar */
      paint: '#13e8cf', paintD: '#0a8f95', paintL: '#9afff2', trim: '#ffd166', trimD: '#a56a1f', stripe: '#f4efe2',
      fur: '#7bd94c', furD: '#3d8f3f', furL: '#c4f57a', furLL: '#ecffc2', cream: '#f4efe2',
      strap: '#ffd166', strapD: '#20284a', buckle: '#fff2da', goggle: '#ffd166',
      scarf: '#f4efe2', scarfD: '#93a8c8', scarfL: '#ffffff', arm: '#13e8cf', armD: '#0a8f95', hand: '#7bd94c', handD: '#3d8f3f'
    },
    { /* 2 HONEY — bear, orange jacket, round silhouette */
      paint: '#ffb527', paintD: '#c97616', paintL: '#ffe27a', trim: '#ff6a3d', trimD: '#a83d22', stripe: '#fff2da',
      fur: '#ffb53c', furD: '#c87a1c', furL: '#ffdf80', furLL: '#fff2c2', cream: '#fff0cf',
      strap: '#ff6a3d', strapD: '#20284a', buckle: '#ffd166', goggle: '#ff8d4a',
      scarf: '#fff0cf', scarfD: '#c98a55', scarfL: '#ffffff', arm: '#ff6a3d', armD: '#a83d22', hand: '#ffb53c', handD: '#c87a1c'
    },
    { /* 3 PLUM — cat, violet jacket with pink trim */
      paint: '#a674ff', paintD: '#5a34b8', paintL: '#d6bcff', trim: '#ff6fd0', trimD: '#9c2f83', stripe: '#ffd6f2',
      fur: '#9a65f0', furD: '#5c36a8', furL: '#d4b6ff', furLL: '#f0e2ff', cream: '#ffd6f2',
      strap: '#ff6fd0', strapD: '#20284a', buckle: '#ffd166', goggle: '#ff6fd0',
      scarf: '#ff6fd0', scarfD: '#9c2f83', scarfL: '#ffb3e6', arm: '#a674ff', armD: '#5a34b8', hand: '#9a65f0', handD: '#5c36a8'
    },
    { /* 4 MOCHI — bunny, pink jacket with cream trim */
      paint: '#ff6fa6', paintD: '#c53677', paintL: '#ffb8d4', trim: '#fff0f6', trimD: '#b78598', stripe: '#fff0f6',
      fur: '#ff8cc0', furD: '#c94c8d', furL: '#ffd0e3', furLL: '#fff0f6', cream: '#fff0f6',
      strap: '#ffbd3e', strapD: '#5b2d63', buckle: '#fff0f6', goggle: '#ff8cc0',
      scarf: '#fff0f6', scarfD: '#c98aa3', scarfL: '#ffffff', arm: '#ff6fa6', armD: '#c53677', hand: '#ff8cc0', handD: '#c94c8d'
    },
    { /* 5 SKY — blue bird, white collar, tail feathers */
      paint: '#569aff', paintD: '#2b52c4', paintL: '#a3d4ff', trim: '#fff0d6', trimD: '#b99a6b', stripe: '#f4efe2',
      fur: '#4d8cf0', furD: '#2849a8', furL: '#9bc8ff', furLL: '#e0f0ff', cream: '#f4efe2',
      strap: '#55f2dc', strapD: '#1f2748', buckle: '#ffd166', goggle: '#55f2dc',
      scarf: '#fff0d6', scarfD: '#b99a6b', scarfL: '#ffffff', arm: '#4d8cf0', armD: '#2849a8', hand: '#9bc8ff', handD: '#4d8cf0'
    },
    { /* 6 NOVA — electric hedgehog, gold kart, black/violet kit */
      paint: '#ffd23e', paintD: '#c17c18', paintL: '#fff2a6', trim: '#2a1f4d', trimD: '#16102f', stripe: '#2a1f4d',
      fur: '#e6288f', furD: '#8f185c', furL: '#ff75bf', furLL: '#ffd0e8', cream: '#ffe14a',
      strap: '#ffe14a', strapD: '#2a1f4d', buckle: '#2a1f4d', goggle: '#ffe14a',
      scarf: '#2a1f4d', scarfD: '#16102f', scarfL: '#ffe14a', arm: '#3a2a63', armD: '#1f173c', hand: '#e6288f', handD: '#8f185c'
    },
    { /* 7 FROST — arctic fox, ice jacket, blue scarf */
      paint: '#e8f3ff', paintD: '#7e9ed6', paintL: '#ffffff', trim: '#3f9dff', trimD: '#2159a8', stripe: '#62b8ff',
      fur: '#e8edff', furD: '#9d9ed6', furL: '#ffffff', furLL: '#ffffff', cream: '#f4efe2',
      strap: '#3f9dff', strapD: '#20284a', buckle: '#ffd166', goggle: '#62b8ff',
      scarf: '#3f9dff', scarfD: '#2159a8', scarfL: '#9edbff', arm: '#dfeaff', armD: '#8ca4d4', hand: '#e8edff', handD: '#9d9ed6'
    }
  ];
  const KW = 104, KH = 88, KAX = 52, KAY = 84;

  /* ---------------------------------------------------------------- kart parts */
  function tire(p, x, y, w, h, small, accent) {
    const rub = '#252846', rubD = '#111326', rubL = '#49507e', hi = '#727fb5';
    p.rect(x + 1, y, w - 2, h, rub); p.rect(x, y + 2, w, h - 4, rub);
    // grouped tread blocks
    for (let ty = y + 5; ty < y + h - 5; ty += 6) {
      p.rect(x + 2, ty, w - 4, 3, rubD);
      p.rect(x + 4, ty + 1, w - 8, 1, '#34385e');
    }
    // rounded shoulder light
    p.rect(x + 1, y + 2, 2, h - 4, rubL);
    p.rect(x + 2, y + 1, w - 4, 1, rub);
    if (!small) {
      p.rect(x + 3, y + 1, 4, 2, hi);
      p.rect(x + 2, y + 3, 1, 4, hi);
      p.rect(x + w - 4, y + 2, 2, h - 8, rubD);
      // team-coloured hub bar on the outside shoulder
      const side = x < 52 ? x + 1 : x + w - 4;
      p.rect(side, y + 11, 3, 8, INK);
      p.rect(side + (x < 52 ? 1 : 0), y + 12, 2, 6, accent || '#ffd166');
      p.rect(side + (x < 52 ? 1 : 0), y + 12, 2, 2, '#ffffff');
      p.rect(x + 5, y + h - 3, w - 10, 2, rubD);
    }
  }
  function exhaust(p, x, y, k) {
    p.rect(x, y, 7, 16, '#7b83a8'); p.rect(x + 1, y, 2, 16, '#c7cde6'); p.rect(x + 4, y + 1, 2, 15, '#4a5075');
    p.rect(x - 1, y + 13, 9, 4, '#3a3f5e'); p.rect(x, y + 14, 7, 2, '#14162b'); p.rect(x + 1, y + 14, 2, 2, '#ffd166');
  }
  function kartBody(dst, k, num) {
    /* floor pan + suspension arms */
    detail(dst, p => {
      p.rect(24, 64, 56, 6, '#14172c');
      p.rect(26, 62, 9, 5, '#2a2e4d'); p.rect(69, 62, 9, 5, '#2a2e4d');
    });
    layer(dst, p => {
      // lower bumper / diffuser
      p.poly([[17, 75], [21, 68], [83, 68], [87, 75], [85, 80], [19, 80]], k.paintD);
      p.rect(21, 69, 62, 7, k.paintD);
      p.rect(17, 75, 70, 4, k.paint);
      p.rect(18, 74, 68, 2, k.paintL);
      p.rect(21, 79, 62, 1, k.paintD);
      // mid body
      p.poly([[26, 58], [78, 58], [84, 69], [20, 69]], k.paint);
      p.rect(24, 58, 56, 5, k.paint);
      p.poly([[72, 59], [78, 58], [84, 69], [77, 69]], k.paintD);
      // top deck
      p.poly([[33, 54], [71, 54], [76, 60], [28, 60]], k.paint);
      p.rect(33, 54, 38, 3, k.paintL);
      p.rect(35, 54, 34, 1, '#ffffff');
      // side intakes
      p.rect(25, 63, 6, 3, k.paintD); p.rect(73, 63, 6, 3, '#14162b');
      p.rect(74, 63, 3, 1, k.trim);
    }, 2);
    detail(dst, p => {
      // racing stripe / centre panel on the deck
      p.rect(46, 55, 12, 4, k.stripe);
      p.rect(48, 55, 8, 1, '#ffffff');
      p.rect(45, 59, 14, 1, k.paintD);
      // licensed checker bumper strip
      const cx = 40, cy = 72, cs = 3;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) {
        if ((i + j) % 2 === 0) p.rect(cx + i * cs, cy + j * cs, cs, cs, k.stripe);
        else p.rect(cx + i * cs, cy + j * cs, cs, cs, '#161a30');
      }
      p.rect(cx - 2, cy - 1, 28, 1, INK); p.rect(cx - 2, cy + 6, 28, 1, INK);
      p.rect(cx - 2, cy - 1, 1, 8, INK); p.rect(cx + 25, cy - 1, 1, 8, INK);
      // tail lights
      for (const [x, flip] of [[23, 1], [69, -1]]) {
        p.rect(x, 64, 12, 5, '#1a1226');
        p.rect(x + 1, 65, 10, 3, '#ff4d5f'); p.rect(x + 1, 65, 10, 1, '#ffb199');
        if (flip > 0) p.rect(x + 7, 65, 3, 3, '#fff2b0'); else p.rect(x + 2, 65, 3, 3, '#fff2b0');
      }
      // centre badge
      p.rect(48, 64, 8, 5, INK); p.rect(49, 65, 6, 3, k.trim); p.rect(51, 66, 2, 1, '#fff8d6');
      // exhaust tips at the diffuser corners
      for (const x of [29, 68]) { p.rect(x, 78, 7, 3, '#1a1c30'); p.rect(x + 1, 78, 5, 2, '#9aa3cc'); p.rect(x + 1, 78, 2, 1, '#eef2ff'); p.rect(x + 3, 79, 3, 1, '#353a5c'); }
      // number tag on the right rear panel
      if (num != null) {
        p.rect(75, 71, 9, 7, '#f4efe2'); p.rect(75, 71, 9, 1, '#cbbfa0'); p.rect(75, 77, 9, 1, '#a79a82');
        const digits = { 0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'] };
        const s = '' + num, pat = digits[s] || digits[0];
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (pat[j][i] === '1') p.px(78 + i, 72 + j, INK);
      }
      // light glints on the bumper corners
      p.px(19, 76, '#fff8d6'); p.px(20, 75, '#fff8d6'); p.px(86, 76, k.paintL);
    });
  }
  function spoiler(dst, k) {
    layer(dst, p => {
      // supports
      p.rect(39, 49, 5, 8, '#252a4b'); p.rect(60, 49, 5, 8, '#252a4b');
      p.rect(40, 49, 2, 6, '#4a5280'); p.rect(61, 49, 2, 6, '#4a5280');
      // wing blade
      p.poly([[28, 45], [76, 45], [80, 49], [76, 53], [28, 53], [24, 49]], k.paint);
      p.rect(28, 46, 48, 3, k.paintL);
      p.rect(29, 45, 46, 1, '#ffffff');
      p.rect(28, 51, 48, 2, k.paintD);
      // endplates
      p.rect(24, 43, 7, 12, k.paintD); p.rect(73, 43, 7, 12, k.paintD);
      p.rect(25, 43, 5, 2, k.paintL); p.rect(74, 43, 5, 2, k.paintL);
      // centre brake light / trim chip
      p.rect(45, 47, 14, 4, k.trimD); p.rect(46, 48, 12, 2, k.trim);
    }, 2);
    detail(dst, p => {
      p.px(31, 47, '#ffffff'); p.px(72, 50, k.paintD);
      p.rect(49, 48, 6, 1, '#fff8d6');
      // checker tab on wing left
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) p.rect(33 + i * 3, 49 + j * 2, 3, 2, k.stripe);
    });
  }
  function torso(dst, k) {
    layer(dst, p => {
      // shoulders
      p.poly([[33, 43], [71, 43], [75, 58], [29, 58]], k.arm);
      p.rect(33, 43, 38, 4, k.arm);
      p.rect(33, 44, 38, 2, k.paintL);
      p.rect(29, 53, 46, 3, k.armD);
      // shoulders / sleeves reaching forward for the wheel
      p.ell(25, 50, 6, 6, k.arm); p.ell(79, 50, 6, 6, k.arm);
      p.ell(27, 51, 4, 4, k.armD); p.ell(77, 51, 4, 4, k.armD);
      p.ell(22, 52, 4.5, 4.5, k.hand); p.ell(82, 52, 4.5, 4.5, k.hand);
      p.ell(22, 53, 2.5, 2.5, k.handD); p.ell(82, 53, 2.5, 2.5, k.handD);
    }, 2);
    detail(dst, p => {
      // collar
      p.poly([[35, 42], [69, 42], [66, 47], [52, 50], [38, 47]], k.scarf);
      p.rect(37, 43, 30, 2, k.scarfL);
      p.px(52, 47, k.scarfD); p.px(52, 48, k.scarfD);
      // sleeve highlights
      p.rect(33, 43, 6, 2, k.arm);
      p.px(21, 50, '#ffffff'); p.px(81, 50, '#ffffff');
    });
  }
  function strapGoggles(dst, k, cy, opt) {
    opt = opt || {};
    detail(dst, p => {
      // dark goggle strap wraps the back of the head with a bright buckle
      const y = cy - 4;
      p.rect(38, y, 28, 5, k.strapD);
      p.rect(38, y, 28, 1, '#3d4c78');
      p.rect(37, y + 1, 2, 3, k.strap); p.rect(65, y + 1, 2, 3, k.strap);
      p.rect(48, y - 1, 8, 7, INK);
      p.rect(49, y, 6, 5, k.buckle);
      p.rect(50, y + 1, 2, 2, '#ffffff');
      p.px(53, y + 3, k.strapD);
      // goggles perched on top of the head
      if (!opt.noTop) {
        const ty = cy - 14;
        p.rect(41, ty, 8, 4, INK); p.rect(55, ty, 8, 4, INK);
        p.rect(42, ty + 1, 6, 2, k.goggle); p.rect(56, ty + 1, 6, 2, k.goggle);
        p.px(43, ty + 1, '#ffffff'); p.px(57, ty + 1, '#ffffff');
        p.rect(49, ty + 1, 6, 2, k.strap);
      }
    });
  }

  /* ---------------------------------------------------------------- eight racers */
  const BUILD = [
    /* 0 RUSTY */
    function (k, f, dst) { const d = k;
      // big striped tail + streaming red scarf behind the kart
      layer(dst, p => {
        const w = f ? 1 : 0;
        p.ell(29, 57, 12, 8, d.furD); p.ell(28, 56, 12, 7, d.fur);
        p.ell(19, 52, 9, 8, d.fur); p.ell(13, 45, 7, 8, d.fur); p.ell(10, 38 + w, 5, 7, d.fur);
        p.ell(30, 56, 6, 3, d.furL);
        // dark bands and cream tip
        p.ell(20, 50, 4, 6, d.furD); p.ell(14, 43, 3, 5, d.furD);
        p.ell(9, 36 + w, 4, 4, d.cream); p.ell(8, 34 + w, 2, 2, '#ffffff');
        p.px(22, 47, d.furL); p.px(16, 40, d.furL);
      }, 2);
      layer(dst, p => {
        const s = f ? 1 : 0;
        p.poly([[42, 43], [28, 39 + s], [18, 41 - s], [9, 36 + s], [11, 44], [4, 50 + s], [15, 48 + s], [24, 47], [40, 49]], d.scarf);
        p.poly([[15, 48 + s], [24, 47], [40, 49], [40, 46], [24, 43], [15, 45]], d.scarfD);
        p.stroke([[38, 43], [28, 41 + s], [19, 42 - s], [11, 39 + s]], d.scarfL, 2);
        p.rect(6, 48 + s, 6, 2, d.scarfD);
      }, 2);
      layer(dst, p => {
        // ears behind the head
        p.poly([[39, 22], [33, 7], [46, 15]], d.furD); p.poly([[37, 20], [34, 11], [43, 15]], d.fur);
        p.poly([[38, 18], [36, 13], [41, 15]], d.cream);
        p.poly(mirror([[39, 22], [33, 7], [46, 15]]), d.furD); p.poly(mirror([[37, 20], [34, 11], [43, 15]]), d.fur);
        p.poly(mirror([[38, 18], [36, 13], [41, 15]]), d.cream);
        // head
        p.ell(52, 29, 16, 14, d.fur);
        p.ell(52, 33, 15, 10, d.fur); p.ell(42, 35, 6, 7, d.fur); p.ell(62, 35, 6, 7, d.fur);
        // grouped shadow and top light
        p.ell(58, 34, 9, 8, d.furD); p.ell(52, 35, 12, 7, d.fur);
        p.ell(49, 21, 11, 5, d.furL); p.rect(44, 18, 10, 2, d.furLL);
        // cheek tufts
        p.poly([[35, 34], [29, 37], [36, 39]], d.cream); p.poly([[69, 34], [75, 37], [68, 39]], d.cream);
        // white brows / mask marks on the back of the head
        p.ell(43, 25, 4, 3, d.cream); p.ell(61, 25, 4, 3, d.cream);
      }, 2);
      torso(dst, k); strapGoggles(dst, k, 29);
      detail(dst, p => { p.rect(45, 27, 3, 3, d.furLL); p.px(63, 27, d.furD); p.px(64, 33, d.furL); });
    },
    /* 1 PIP */
    function (k, f, dst) { const d = k;
      // frog eye dome bulges read even from behind
      layer(dst, p => {
        const b = f ? 1 : 0;
        p.ell(40, 18 - b, 8, 8, d.fur); p.ell(64, 18 - b, 8, 8, d.fur);
        p.ell(40, 19 - b, 6, 5, d.furD); p.ell(64, 19 - b, 6, 5, d.furD);
        p.ell(39, 16 - b, 5, 4, d.fur); p.ell(63, 16 - b, 5, 4, d.fur);
        p.rect(37, 13 - b, 3, 2, d.furLL); p.rect(61, 13 - b, 3, 2, d.furLL);
        // head
        p.ell(52, 30, 17, 13, d.fur);
        p.ell(52, 35, 16, 8, d.furD); p.ell(52, 34, 15, 8, d.fur);
        p.ell(48, 21, 12, 4, d.furL); p.rect(44, 20, 9, 2, d.furLL);
        // cheek spots
        p.ell(39, 34, 3, 3, '#ff9a7a'); p.ell(65, 34, 3, 3, '#ff9a7a');
      }, 2);
      torso(dst, k);
      // yellow goggles across the eye domes
      detail(dst, p => {
        p.rect(34, 20 - (f ? 1 : 0), 36, 4, d.strapD);
        p.rect(35, 20 - (f ? 1 : 0), 34, 1, '#46568a');
        p.rect(34, 21 - (f ? 1 : 0), 3, 3, d.goggle); p.rect(67, 21 - (f ? 1 : 0), 3, 3, d.goggle);
        p.rect(47, 18 - (f ? 1 : 0), 10, 8, INK); p.rect(48, 19 - (f ? 1 : 0), 8, 6, d.strap);
        p.rect(49, 20 - (f ? 1 : 0), 2, 2, '#ffffff'); p.rect(53, 22 - (f ? 1 : 0), 2, 2, '#b07620');
        p.rect(37, 15 - (f ? 1 : 0), 6, 2, d.goggle); p.rect(61, 15 - (f ? 1 : 0), 6, 2, d.goggle);
        p.rect(39, 15 - (f ? 1 : 0), 2, 1, '#ffffff'); p.rect(63, 15 - (f ? 1 : 0), 2, 1, '#ffffff');
      });
    },
    /* 2 HONEY */
    function (k, f, dst) { const d = k;
      layer(dst, p => {
        // little round tail poking out
        p.ell(30, 57, 7, 7, d.furD); p.ell(29, 56, 6, 6, d.fur); p.ell(27, 54, 3, 3, d.furL);
      }, 2);
      layer(dst, p => {
        const b = f ? 1 : 0;
        p.ell(35, 15 - b, 8, 8, d.furD); p.ell(69, 15 - b, 8, 8, d.furD);
        p.ell(35, 16 - b, 6, 6, d.fur); p.ell(69, 16 - b, 6, 6, d.fur);
        p.ell(35, 17 - b, 3.5, 3.5, d.furD); p.ell(69, 17 - b, 3.5, 3.5, d.furD);
        p.rect(33, 11 - b, 3, 2, d.furLL); p.rect(67, 11 - b, 3, 2, d.furLL);
        // round bear head
        p.ell(52, 30, 17, 15, d.fur);
        p.ell(52, 35, 16, 10, d.furD); p.ell(52, 34, 15, 10, d.fur);
        p.ell(48, 20, 12, 5, d.furL); p.rect(43, 18, 10, 2, d.furLL);
        // side tufts
        p.poly([[36, 32], [31, 35], [37, 37]], d.fur); p.poly([[68, 32], [73, 35], [67, 37]], d.fur);
        p.poly([[40, 22], [44, 26], [46, 21]], d.furL);
      }, 2);
      torso(dst, k);
      strapGoggles(dst, k, 29, { noTop: true });
      detail(dst, p => {
        // orange goggle lenses sit high on the crown
        p.rect(40, 17, 9, 4, INK); p.rect(55, 17, 9, 4, INK);
        p.rect(41, 18, 7, 2, d.goggle); p.rect(56, 18, 7, 2, d.goggle);
        p.rect(42, 18, 2, 1, '#ffe0a0'); p.rect(57, 18, 2, 1, '#ffe0a0');
        p.rect(49, 18, 6, 2, d.strap);
      });
    },
    /* 3 PLUM */
    function (k, f, dst) { const d = k;
      // thin curling tail with pink tip
      layer(dst, p => {
        const s = f ? 1 : 0;
        p.stroke([[87, 66], [95, 61], [99, 53 + s]], d.furD, 5);
        p.stroke([[87, 66], [95, 61], [99, 53 + s], [97, 46 + s], [91, 43 + s]], d.fur, 4);
        p.ell(91, 43 + s, 3, 3, d.trim); p.px(90, 42 + s, d.scarfL);
      }, 2);
      layer(dst, p => {
        // tall cat ears
        p.poly([[39, 22], [33, 5], [48, 14]], d.furD); p.poly([[38, 19], [35, 9], [45, 15]], d.fur);
        p.poly([[39, 17], [37, 11], [43, 15]], d.trim);
        p.poly(mirror([[39, 22], [33, 5], [48, 14]]), d.furD); p.poly(mirror([[38, 19], [35, 9], [45, 15]]), d.fur);
        p.poly(mirror([[39, 17], [37, 11], [43, 15]]), d.trim);
        // sleek cat head with sharp cheek tufts
        p.ell(52, 30, 15, 14, d.fur);
        p.ell(52, 35, 14, 9, d.furD); p.ell(52, 34, 13, 9, d.fur);
        p.poly([[37, 33], [29, 37], [37, 40]], d.fur); p.poly([[67, 33], [75, 37], [67, 40]], d.fur);
        p.poly([[38, 34], [33, 37], [38, 38]], d.furLL); p.poly([[66, 34], [71, 37], [66, 38]], d.furLL);
        p.ell(48, 21, 11, 4, d.furL); p.rect(44, 19, 9, 2, d.furLL);
        // centre fur tuft
        p.poly([[49, 17], [52, 13], [55, 17]], d.fur);
      }, 2);
      torso(dst, k);
      detail(dst, p => {
        // pink goggle strap + gold buckle
        p.rect(38, 25, 28, 5, d.strapD); p.rect(38, 25, 28, 1, '#47578c');
        p.rect(37, 26, 2, 3, d.strap); p.rect(65, 26, 2, 3, d.strap);
        p.rect(48, 24, 8, 7, INK); p.rect(49, 25, 6, 5, d.buckle); p.rect(50, 26, 2, 2, '#ffffff'); p.px(53, 28, '#9c6b1e');
        // goggle lenses peeking over the crown
        p.rect(41, 16, 8, 4, INK); p.rect(55, 16, 8, 4, INK);
        p.rect(42, 17, 6, 2, d.goggle); p.rect(56, 17, 6, 2, d.goggle);
        p.px(43, 17, '#ffffff'); p.px(57, 17, '#ffffff');
        // whisker dots
        p.rect(36, 36, 2, 2, d.furD); p.rect(66, 36, 2, 2, d.furD);
      });
    },
    /* 4 MOCHI */
    function (k, f, dst) { const d = k;
      const s = f ? 1 : 0;
      // fluffy tail pom + tall bunny ears behind the head
      layer(dst, p => {
        p.ell(30, 57, 8, 8, d.furD); p.ell(29, 56, 7, 7, d.cream); p.ell(27, 54, 3, 3, '#ffffff');
        p.ell(42, 11 - s, 6, 14, d.furD); p.ell(62, 12 + s, 6, 14, d.furD);
        p.ell(42, 11 - s, 4.5, 12, d.fur); p.ell(62, 12 + s, 4.5, 12, d.fur);
        p.ell(42, 12 - s, 2.5, 9, d.furL); p.ell(62, 13 + s, 2.5, 9, d.furL);
      }, 2);
      layer(dst, p => {
        p.ell(52, 32, 16, 14, d.fur);
        p.ell(52, 37, 15, 9, d.furD); p.ell(52, 36, 14, 9, d.fur);
        p.ell(48, 23, 11, 4, d.furL); p.rect(44, 21, 9, 2, d.furLL);
        // soft cheek tufts
        p.ell(37, 36, 4, 4, d.fur); p.ell(67, 36, 4, 4, d.fur);
        p.px(34, 37, d.furLL); p.px(69, 37, d.furLL);
        // hair tuft
        p.poly([[47, 19], [52, 15], [57, 19], [53, 18], [50, 20]], d.furL);
      }, 2);
      torso(dst, k);
      detail(dst, p => {
        // gold/lilac goggle strap
        p.rect(38, 27, 28, 5, d.strapD); p.rect(38, 27, 28, 1, '#8e6b9b');
        p.rect(37, 28, 2, 3, d.strap); p.rect(65, 28, 2, 3, d.strap);
        p.rect(48, 26, 8, 7, INK); p.rect(49, 27, 6, 5, d.buckle); p.rect(50, 28, 2, 2, '#d9a6bd');
        // pink lenses peeking at the top
        p.rect(40, 19, 8, 4, INK); p.rect(56, 19, 8, 4, INK);
        p.rect(41, 20, 6, 2, d.goggle); p.rect(57, 20, 6, 2, d.goggle);
        p.px(42, 20, '#ffffff'); p.px(58, 20, '#ffffff');
        p.rect(49, 20, 6, 2, d.strap);
      });
    },
    /* 5 SKY */
    function (k, f, dst) { const d = k;
      const s = f ? 1 : 0;
      // tail feathers and crest behind the kart
      layer(dst, p => {
        p.poly([[36, 58], [18, 52 - s], [8, 55 - s], [17, 59], [7, 63 + s], [19, 63], [10, 68 + s], [26, 65], [38, 63]], d.furD);
        p.poly([[34, 58], [20, 54 - s], [12, 56 - s], [21, 59], [11, 62 + s], [24, 62], [36, 61]], d.fur);
        p.stroke([[30, 57], [19, 55 - s]], d.furL, 2);
        p.stroke([[28, 60], [18, 61 + s]], d.furLL, 1);
      }, 2);
      layer(dst, p => {
        // swept feather crest
        p.poly([[43, 22], [38, 9 - s], [50, 16]], d.furD);
        p.poly([[49, 20], [51, 4 + s], [57, 18]], d.furD);
        p.poly([[58, 21], [67, 10 - s], [62, 19]], d.furD);
        p.poly([[44, 21], [40, 12 - s], [49, 17]], d.fur);
        p.poly([[50, 19], [51, 7 + s], [55, 18]], d.fur);
        p.poly([[59, 21], [65, 13 - s], [61, 20]], d.fur);
        p.stroke([[50, 16], [51, 9 + s]], d.furLL, 2);
        // head
        p.ell(52, 31, 15, 13, d.fur);
        p.ell(52, 36, 14, 8, d.furD); p.ell(52, 35, 13, 8, d.fur);
        p.ell(48, 22, 10, 4, d.furL); p.rect(44, 20, 9, 2, d.furLL);
        // little side feather tufts
        p.poly([[37, 34], [30, 36], [37, 39]], d.furD); p.poly([[67, 34], [74, 36], [67, 39]], d.furD);
        p.px(32, 36, d.furL); p.px(72, 37, d.fur);
      }, 2);
      torso(dst, k);
      detail(dst, p => {
        p.rect(38, 26, 28, 5, d.strapD); p.rect(38, 26, 28, 1, '#3b5a8c');
        p.rect(37, 27, 2, 3, d.strap); p.rect(65, 27, 2, 3, d.strap);
        p.rect(48, 25, 8, 7, INK); p.rect(49, 26, 6, 5, d.buckle); p.rect(50, 27, 2, 2, '#ffffff'); p.px(53, 29, '#a56a1f');
        p.rect(40, 17, 9, 4, INK); p.rect(55, 17, 9, 4, INK);
        p.rect(41, 18, 7, 2, d.goggle); p.rect(56, 18, 7, 2, d.goggle);
        p.rect(42, 18, 2, 1, '#ffffff'); p.rect(57, 18, 2, 1, '#ffffff');
        p.rect(49, 18, 6, 2, d.strap);
        // white feather collar marks
        p.rect(35, 44, 8, 2, d.cream); p.rect(61, 44, 8, 2, d.cream);
      });
    },
    /* 6 NOVA */
    function (k, f, dst) { const d = k;
      const s = f ? 1 : 0;
      // electric quills flaring out behind the head
      layer(dst, p => {
        p.poly([[43, 26], [26, 20 - s], [37, 31], [24, 32 + s], [36, 37], [28, 45 + s], [40, 41]], d.furD);
        p.poly([[61, 26], [78, 20 - s], [67, 31], [80, 32 + s], [68, 37], [76, 45 + s], [64, 41]], d.furD);
        p.poly([[42, 28], [30, 23 - s], [39, 32], [28, 33 + s], [38, 37], [32, 43 + s], [41, 39]], d.fur);
        p.poly([[62, 28], [74, 23 - s], [65, 32], [76, 33 + s], [66, 37], [72, 43 + s], [63, 39]], d.fur);
        p.stroke([[39, 30], [32, 24 - s]], d.furL, 2); p.stroke([[65, 30], [72, 24 - s]], d.furL, 2);
        // lightning zig-zags on the quills
        p.poly([[31, 36], [36, 33], [35, 36], [39, 35], [35, 40]], d.cream);
        p.poly([[73, 36], [68, 33], [69, 36], [65, 35], [69, 40]], d.cream);
      }, 2);
      layer(dst, p => {
        // pointed ears
        p.poly([[39, 21], [34, 5], [48, 15]], d.furD); p.poly([[38, 18], [36, 9], [45, 15]], d.fur);
        p.poly([[39, 16], [37, 11], [43, 15]], d.cream);
        p.poly(mirror([[39, 21], [34, 5], [48, 15]]), d.furD); p.poly(mirror([[38, 18], [36, 9], [45, 15]]), d.fur);
        p.poly(mirror([[39, 16], [37, 11], [43, 15]]), d.cream);
        // head
        p.ell(52, 30, 15, 14, d.fur);
        p.ell(52, 35, 14, 9, d.furD); p.ell(52, 34, 13, 9, d.fur);
        p.ell(48, 21, 11, 4, d.furL); p.rect(44, 19, 9, 2, d.furLL);
        // swept-back fringe
        p.poly([[42, 18], [52, 15], [62, 18], [56, 22], [52, 19], [48, 23]], d.furD);
        p.poly([[46, 18], [52, 16], [58, 18], [53, 19]], d.furL);
      }, 2);
      torso(dst, k);
      detail(dst, p => {
        // gold goggle strap
        p.rect(38, 25, 28, 5, d.strapD); p.rect(38, 25, 28, 1, '#4c3d82');
        p.rect(37, 26, 2, 3, d.strap); p.rect(65, 26, 2, 3, d.strap);
        p.rect(47, 23, 10, 8, INK); p.rect(48, 24, 8, 6, d.strap);
        p.rect(49, 25, 3, 2, '#ffffff'); p.rect(53, 27, 2, 2, '#a56a1f');
        // dark centre spine stripe on the head
        p.rect(51, 31, 2, 6, d.furD);
        // gold bolt crest above
        p.poly([[49, 16], [53, 13], [52, 16], [57, 15], [52, 19]], d.cream);
        // gold collar studs
        p.rect(38, 45, 4, 2, d.cream); p.rect(62, 45, 4, 2, d.cream);
      });
    },
    /* 7 FROST */
    function (k, f, dst) { const d = k;
      const s = f ? 1 : 0;
      // fluffy arctic tail + scarf streaming right
      layer(dst, p => {
        p.ell(29, 57, 12, 8, d.furD); p.ell(28, 56, 12, 7, d.fur);
        p.ell(19, 51, 9, 8, d.fur); p.ell(13, 44, 7, 8, d.fur); p.ell(10, 37 + s, 5, 7, d.fur);
        p.ell(30, 56, 6, 3, d.furL); p.ell(20, 51, 3, 5, d.furL); p.ell(14, 43, 2, 4, d.furL);
        p.ell(9, 35 + s, 3, 4, d.furL); p.px(8, 32 + s, '#ffffff');
        // cool blue shadow notches near the base
        p.ell(30, 60, 8, 3, d.furD); p.ell(16, 49, 3, 2, '#8ca4d4');
      }, 2);
      layer(dst, p => {
        p.poly([[64, 43], [78, 39 + s], [88, 41 - s], [97, 35 + s], [95, 44], [102, 50 + s], [91, 48 + s], [82, 47], [64, 49]], d.scarf);
        p.poly([[82, 47], [91, 48 + s], [102, 50 + s], [97, 45], [88, 45], [77, 45]], d.scarfD);
        p.stroke([[66, 43], [78, 41 + s], [88, 42 - s], [96, 39 + s]], d.scarfL, 2);
        p.rect(93, 48 + s, 6, 2, d.scarfD);
      }, 2);
      layer(dst, p => {
        // tall wolf ears
        p.poly([[39, 22], [34, 5], [48, 14]], d.furD); p.poly([[38, 19], [35, 9], [45, 15]], d.fur);
        p.poly([[39, 17], [37, 11], [43, 15]], d.scarfL);
        p.poly(mirror([[39, 22], [34, 5], [48, 14]]), d.furD); p.poly(mirror([[38, 19], [35, 9], [45, 15]]), d.fur);
        p.poly(mirror([[39, 17], [37, 11], [43, 15]]), d.scarfL);
        // head
        p.ell(52, 30, 16, 14, d.fur);
        p.ell(52, 36, 15, 9, d.furD); p.ell(52, 35, 14, 9, d.fur);
        // fluffy cheek fur
        p.poly([[37, 32], [28, 36], [37, 40]], d.fur); p.poly([[67, 32], [76, 36], [67, 40]], d.fur);
        p.poly([[37, 35], [32, 37], [37, 38]], d.furL); p.poly([[67, 35], [72, 37], [67, 38]], d.furL);
        // grouped cool shadow under the crown and bright top
        p.ell(48, 22, 11, 5, d.fur); p.rect(43, 19, 11, 2, '#ffffff');
        p.ell(58, 36, 7, 6, d.furD); p.ell(52, 36, 13, 8, d.fur);
        // diamond crystal mark on the back of the head
        p.poly([[52, 32], [56, 36], [52, 40], [48, 36]], d.scarfL);
        p.poly([[52, 34], [54, 36], [52, 38], [50, 36]], '#ffffff');
      }, 2);
      torso(dst, k);
      detail(dst, p => {
        p.rect(38, 26, 28, 5, d.strapD); p.rect(38, 26, 28, 1, '#3b5a8c');
        p.rect(37, 27, 2, 3, d.strap); p.rect(65, 27, 2, 3, d.strap);
        p.rect(48, 25, 8, 7, INK); p.rect(49, 26, 6, 5, d.buckle); p.rect(50, 27, 2, 2, '#ffffff'); p.px(53, 29, '#a56a1f');
        p.rect(41, 17, 8, 4, INK); p.rect(55, 17, 8, 4, INK);
        p.rect(42, 18, 6, 2, d.goggle); p.rect(56, 18, 6, 2, d.goggle);
        p.px(43, 18, '#ffffff'); p.px(57, 18, '#ffffff');
        p.rect(49, 18, 6, 2, d.strap);
        p.rect(33, 45, 7, 2, d.scarfL); p.rect(64, 45, 7, 2, d.scarfL);
      });
    }
  ];

  /* Garage paint skins (1 = Gold, 2 = Ice) recolour the chassis and sleeves. */
  const SKINS = [null, ['#ffd166', '#a56a1f', '#fff3b0'], ['#55f2dc', '#127f8f', '#ccfffa']];
  function palFor(id, skin) {
    const base = D[id & 7], s = SKINS[skin & 3];
    if (!s) return base;
    return Object.assign({}, base, { paint: s[0], paintD: s[1], paintL: s[2], arm: s[0], armD: s[1] });
  }
  /* Ordered frame: wheels + exhaust -> back accessories, torso, head -> spoiler -> body. */
  function paintKart(id, f, skin) {
    id &= 7; f &= 1;
    const k = palFor(id, skin || 0), dst = new Pix(KW, KH);
    // far-side front tyres peek out behind the rear wheels
    layer(dst, p => { tire(p, 4, 51, 11, 15, true, k.trim); tire(p, 89, 51, 11, 15, true, k.trim); }, 2);
    detail(dst, p => {
      p.rect(5, 54, 2, 8, '#34385a'); p.rect(97, 54, 2, 8, '#34385a');
      p.rect(6, 51, 4, 1, '#596499'); p.rect(94, 51, 4, 1, '#596499');
    });
    // rear tyres
    layer(dst, p => { tire(p, 4, 55, 22, 28, false, k.trim); tire(p, 78, 55, 22, 28, false, k.trim); }, 2);
    // driver, accessories and head
    BUILD[id](k, f, dst);
    // wing and chassis
    spoiler(dst, k);
    kartBody(dst, k, id + 1);
    return dst;
  }

  /* Boost flames: overlay frame, anchored on the same ground line as the kart. */
  const FH = 112;
  function paintFlame(k, f) {
    const p = new Pix(KW, FH), len = f ? 16 : 23, side = f ? 4 : -3;
    // soft speed motes behind the bumper
    p.rect(14, 84, 3, 4, '#55f2dc'); p.rect(86, 86, 3, 3, '#ffd166'); p.rect(47, 90, 2, 3, '#ff6b7a'); p.rect(57, 88, 2, 2, '#ffffff');
    for (const [x, dir] of [[32.5, -1], [71.5, 1]]) {
      // outer blue tongue, cyan body, white core
      p.poly([[x - 6, 79], [x + 6, 79], [x + 4, 89], [x + 1.5, 79 + len], [x - 1, 79 + len * 0.82], [x - 4, 89]], '#2e7dff');
      p.poly([[x - 4.5, 79], [x + 4.5, 79], [x + 3, 88], [x + 1, 78 + len * 0.8], [x - 0.5, 78 + len * 0.66], [x - 3, 87]], '#55f2dc');
      p.poly([[x - 2.5, 79], [x + 2.5, 79], [x + 1.5, 86], [x + 0.5, 81 + len * 0.48], [x - 1.5, 86]], '#fff8d6');
      // stray sparks
      p.px(x + dir * 6, 95 + (f ? 3 : 0), '#55f2dc'); p.px(x + dir * 5, 100 - (f ? 0 : 4), '#ffd166');
      p.rect(x - 1, 80, 2, 3, '#ffffff');
    }
    return p;
  }
  function flameCanvas(id, f) {
    const key = 'f' + (id & 7) + (f & 1);
    if (!cache[key]) cache[key] = spriteCanvas(KW, FH, ctx => paintFlame(D[id & 7], f).commit(ctx));
    return cache[key];
  }

  /* ================================================================ props */
  function hexRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function mix(a, b, t) { const A = hexRgb(a), B = hexRgb(b); return '#' + [0, 1, 2].map(i => round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join(''); }
  function lum(h) { const [r, g, b] = hexRgb(h); return r * 0.299 + g * 0.587 + b * 0.114; }
  function sortCols(cols) { const s = cols.filter(x => /^#[0-9a-fA-F]{3,6}$/.test(x)).slice().sort((a, b) => lum(a) - lum(b)); return [s[0] || '#555577', s[Math.floor(s.length / 2)] || '#8888aa', s[s.length - 1] || '#ddddff']; }

  function paintCoin(f) {
    const p = new Pix(28, 28), cx = 14, cy = 14, rx = [9.4, 6.6, 3.2, 6.6][f];
    p.ell(cx, cy, rx + 2.3, 11.6, INK);
    p.ell(cx, cy, rx + 1.3, 10.6, '#a56a1f');
    p.ell(cx - 0.4, cy - 0.4, rx + 0.3, 9.7, '#ffd166');
    p.ell(cx + 1.2, cy + 1.4, max(0.8, rx - 1.6), 7.8, '#e89a2c');
    p.ell(cx - 0.5, cy - 0.5, max(0.6, rx - 1.9), 7.9, '#ffd166');
    if (f === 2) { p.rect(13, 5, 2, 18, '#fff2a6'); p.px(13, 6, '#ffffff'); return p; }
    const sx = f === 3 ? -1 : 1;
    // inner face + star stamp
    p.rect(cx - 1, cy - 4, 3, 8, '#c78625'); p.rect(cx - 1, cy - 3, 2, 5, '#fff2a6'); p.px(cx, cy - 4, '#ffe07a'); p.px(cx, cy + 4, '#ffe07a');
    if (f === 0) { p.rect(cx - 2, cy - 1, 1, 3, '#c78625'); p.rect(cx + 2, cy - 1, 1, 3, '#c78625'); }
    // bright rim glints
    p.rect(cx - sx * 5 - 1, cy - 8, 2, 3, '#fff7c8'); p.rect(cx - sx * 6, cy - 5, 1, 2, '#fff7c8'); p.px(cx + sx * 4, cy + 7, '#c78625');
    return p;
  }
  function paintBox(f) {
    const dst = new Pix(48, 48);
    // sparkles orbiting the cube
    const sp = f ? [[3, 13], [44, 6], [43, 40], [5, 39]] : [[44, 14], [4, 7], [5, 42], [42, 42]];
    detail(dst, p => {
      for (const [x, y] of sp) { p.rect(x, y, 2, 2, '#fff8d6'); p.px(x - 1, y, '#ffd166'); p.px(x + 2, y + 1, '#ffd166'); }
      p.px(24, 2, '#55f2dc'); p.px(24, 45, '#55f2dc');
    });
    // gold cube frame
    layer(dst, p => {
      p.rect(8, 10, 32, 28, '#ffd166'); p.rect(10, 8, 28, 32, '#ffd166');
    }, 2);
    detail(dst, p => {
      p.rect(10, 8, 28, 2, '#fff3b0'); p.rect(8, 10, 2, 28, '#ffe692'); p.rect(37, 10, 3, 28, '#b7852f'); p.rect(10, 37, 28, 3, '#96621c');
      p.rect(11, 11, 3, 3, '#fff8d6'); p.rect(34, 11, 3, 3, '#fff8d6'); p.rect(11, 34, 3, 3, '#ffe692'); p.rect(34, 34, 3, 3, '#fff8d6');
      p.px(13, 12, '#ffffff'); p.px(12, 13, '#ffffff');
    });
    // violet crystal face
    layer(dst, p => {
      p.rect(14, 13, 20, 22, '#7f3df2'); p.rect(13, 15, 23, 18, '#7f3df2');
    }, 2);
    detail(dst, p => {
      p.rect(15, 15, 18, 2, '#c79bff'); p.rect(14, 17, 2, 12, '#9a5cff'); p.rect(32, 16, 3, 16, '#5222ae'); p.rect(17, 32, 14, 3, '#5222ae');
      p.rect(16, 17, 4, 2, '#f1e2ff'); p.px(15, 18, '#f1e2ff');
      if (f) { p.rect(30, 18, 2, 2, '#ffd166'); p.rect(18, 30, 2, 2, '#55f2dc'); }
    });
    // question mark, 2px grid
    const glyph = ['01110', '10001', '10001', '00001', '00010', '00100', '00000', '00100'];
    detail(dst, p => {
      for (let j = 0; j < glyph.length; j++) for (let i = 0; i < 5; i++) if (glyph[j][i] === '1') {
        p.rect(19 + i * 2 + 1, 16 + j * 2 + 2, 2, 2, '#37146e'); p.rect(19 + i * 2, 16 + j * 2, 2, 2, '#fff5da');
      }
      p.rect(21, 16, 2, 2, '#ffffff');
    });
    return dst;
  }
  function paintCone() {
    const dst = new Pix(40, 46);
    layer(dst, p => {
      p.poly([[20, 5], [29, 32], [11, 32]], '#ff5a2e');
      p.ell(20, 8, 3.2, 3.2, '#ff7d45');
      p.rect(7, 31, 26, 9, '#c5341f');
    }, 2);
    detail(dst, p => {
      // shadow side and highlight strip
      p.poly([[22, 8], [28, 31], [22, 31]], '#c5341f');
      p.poly([[17, 12], [18, 12], [15, 27], [13, 27]], '#ffb36b');
      // reflective cream bands following the taper
      p.poly([[15, 18], [25, 18], [26, 22], [13, 22]], '#f4efe2');
      p.poly([[21, 18], [25, 18], [26, 22], [21, 22]], '#c9c5c0');
      p.poly([[12, 26], [28, 26], [29, 30], [11, 30]], '#f4efe2');
      p.poly([[21, 26], [28, 26], [29, 30], [21, 30]], '#c9c5c0');
      // base lip
      p.rect(9, 32, 22, 2, '#ff7d45'); p.rect(9, 37, 22, 2, '#8f2318'); p.rect(9, 34, 3, 3, '#ff9a5a');
      p.px(16, 13, '#ffe0c2');
    });
    return dst;
  }
  function paintRamp(cut) {
    const C = cut ? { base: '#0d7f99', mid: '#55f2dc', light: '#e8fffa', dark: '#0a4b70' } : { base: '#a56a1f', mid: '#ffd166', light: '#fff3b0', dark: '#6b3c14' };
    const dst = new Pix(96, 46);
    layer(dst, p => {
      p.poly([[5, 39], [13, 11], [83, 11], [91, 39]], C.mid);
      p.rect(14, 9, 68, 5, C.mid);
      p.rect(5, 36, 86, 5, C.base);
    }, 2);
    detail(dst, p => {
      // outer body shading
      p.poly([[13, 13], [83, 13], [86, 22], [10, 22]], C.light);
      p.poly([[8, 30], [88, 30], [90, 38], [6, 38]], C.base);
      p.poly([[83, 13], [90, 38], [84, 38], [78, 13]], C.dark);
      // dark deck
      p.poly([[13, 35], [18, 16], [78, 16], [83, 35]], '#141b36');
      p.rect(19, 16, 58, 2, '#26325c');
      // nested chevrons pointing down-track
      const chev = (cx, ty, hw, th, col) => p.poly([[cx - hw, ty + 12], [cx, ty], [cx + hw, ty + 12], [cx + hw - 5, ty + 12], [cx, ty + 5], [cx - hw + 5, ty + 12]], col);
      chev(48, 18, 25, 5, C.mid); chev(48, 23, 21, 5, C.light); chev(48, 28, 17, 5, C.mid);
      // side lamps
      for (const x of [15, 77]) { p.rect(x, 22, 4, 3, INK); p.rect(x + 1, 23, 2, 1, C.light); }
      p.rect(7, 37, 82, 2, C.light); p.px(8, 37, '#ffffff'); p.px(87, 37, C.base);
    });
    return dst;
  }
  function paintPad(f) {
    const dst = new Pix(68, 26), hi = f ? '#d6fffb' : '#8afff1', mid = f ? '#55f2dc' : '#27c9d6';
    layer(dst, p => {
      p.poly([[5, 22], [14, 5], [54, 5], [63, 22]], '#1d9ae2');
      p.rect(5, 21, 58, 4, '#0d5da8');
    }, 2);
    detail(dst, p => {
      p.poly([[8, 20], [15, 7], [53, 7], [60, 20]], '#0e2f63');
      p.rect(16, 7, 36, 2, '#2b6fd0');
      const chev = (ty, hw, col) => p.poly([[34 - hw, ty + 7], [34, ty], [34 + hw, ty + 7], [34 + hw - 5, ty + 7], [34, ty + 3], [34 - hw + 5, ty + 7]], col);
      chev(9, 18, mid); chev(14, 12, hi);
      p.rect(17, 20, 3, 2, mid); p.rect(48, 20, 3, 2, mid);
      p.px(34, 8, '#ffffff');
    });
    return dst;
  }

  /* ================================================================ trackside scenery */
  const SCENE = {};

  function paintTree(cols, variant) {
    const [d, m, l] = sortCols(cols);
    const dk = mix(d, '#0a0e22', 0.35), lt = mix(l, '#fff8ec', 0.45);
    const W = 76, H = 112, dst = new Pix(W, H), cx = 38;
    const trunk = '#4b2948', trunkD = '#2a1734', trunkL = '#8f5a78';
    // roots and trunk silhouette
    layer(dst, p => {
      p.poly([[cx - 3, 102], [cx - 2, 84], [cx - 2, 62], [cx + 2, 62], [cx + 2, 84], [cx + 4, 102]], trunk);
      p.poly([[cx - 1, 78], [cx - 14, 64], [cx - 12, 60], [cx - 1, 70]], trunk);
      p.poly([[cx + 1, 82], [cx + 15, 66], [cx + 13, 62], [cx + 1, 74]], trunk);
      p.poly([[cx - 3, 102], [cx - 10, 100], [cx - 13, 103]], trunk);
      p.poly([[cx + 3, 102], [cx + 11, 99], [cx + 14, 103]], trunk);
    }, 2);
    detail(dst, p => {
      // lit edge of trunk + roots
      p.rect(cx - 1, 66, 2, 32, trunkL); p.rect(cx - 2, 88, 1, 10, trunkL);
      p.stroke([[cx - 3, 76], [cx - 10, 67]], trunkL, 2); p.stroke([[cx + 3, 81], [cx + 11, 70]], trunkL, 2);
      p.px(cx + 1, 92, trunkD); p.px(cx, 96, trunkD); p.px(cx - 9, 101, trunkL); p.px(cx + 10, 101, trunkL);
      p.rect(cx - 10, 103, 21, 2, '#141a33');
    });
    // canopy clusters: [centre x, y, rx, ry]
    const layout = variant
      ? [[37, 42, 21, 17], [21, 47, 12, 12], [54, 45, 13, 13], [25, 31, 11, 11], [47, 27, 12, 11], [37, 21, 11, 11], [56, 32, 8, 8]]
      : [[37, 40, 22, 18], [21, 49, 13, 13], [54, 49, 13, 13], [25, 29, 12, 11], [48, 29, 12, 11], [37, 22, 11, 10], [18, 39, 8, 8]];
    layer(dst, p => {
      for (const [x, y, rx, ry] of layout) p.ell(x, y, rx, ry, d);
      // underside dark lobes
      p.ell(24, 55, 10, 7, dk); p.ell(53, 55, 10, 7, dk); p.ell(38, 58, 10, 6, dk);
    }, 2);
    detail(dst, p => {
      // grouped mid tone shifted up-left
      for (const [x, y, rx, ry] of layout) p.ell(x - 1.2, y - 3.2, max(2, rx - 2.2), max(2, ry - 2.4), m);
      for (const [x, y, rx, ry] of layout) p.ell(x + 4, y + 3, max(1, rx - 5), max(1, ry - 5), d);
      // grouped light cap
      for (const [x, y, rx, ry] of layout) p.ell(x - 3.2, y - 6.2, max(1.5, rx - 5), max(1.5, ry - 5.4), l);
      for (const [x, y, rx, ry] of layout.slice(0, 4)) p.ell(x - 4.4, y - 7.6, max(1.2, rx - 7), max(1.2, ry - 7.4), lt);
      // leaf shadow notches under the canopy for a scalloped edge
      for (let i = 0; i < 8; i++) {
        const x = 10 + ((i * 13 + (variant ? 5 : 0)) % 50), y = 56 - (i % 3) * 3;
        p.px(x, y, d); p.px(x + 1, y + 1, dk); p.px(x + 2, y, d);
      }
      // loose petals / leaves
      const dots = [[6, 24], [66, 20], [70, 38], [5, 52], [61, 62], [14, 68], [69, 54], [9, 35]];
      for (let i = 0; i < dots.length; i++) {
        const [x, y] = dots[i]; const col = i % 3 === 0 ? lt : i % 3 === 1 ? l : m;
        p.px(x + (variant ? 1 : 0), y, col); p.px(x + 1 + (variant ? 1 : 0), y + (i % 2 ? 0 : 1), col);
      }
      // tiny blooms on the crown
      p.rect(25, 26, 2, 2, lt); p.rect(44, 22, 2, 2, lt); p.px(34, 34, '#ffffff'); p.px(53, 38, lt); p.px(19, 44, l); p.px(28, 48, '#ffffff');
    });
    // grass tufts at the base
    detail(dst, p => {
      p.rect(cx - 12, 103, 3, 3, m); p.rect(cx - 15, 102, 2, 2, l); p.rect(cx + 10, 103, 3, 2, d); p.rect(cx + 14, 102, 2, 2, m);
    });
    return dst;
  }

  function paintLantern(variant) {
    const W = 52, H = 110, dst = new Pix(W, H), cx = 26;
    // warm halo stamped first
    detail(dst, p => {
      p.ell(cx, 42, 25, 24, 'rgba(255,190,90,0.10)'); p.ell(cx, 62, 22, 16, 'rgba(255,170,80,0.16)');
      p.ell(13, 64, 10, 12, 'rgba(255,200,100,0.22)'); p.ell(39, 64, 10, 12, 'rgba(255,200,100,0.22)');
    });
    const wood = '#4c2f58', woodL = '#8c5d98', woodD = '#2d1b3f', stone = '#3f4c75', stoneL = '#8094c6', stoneD = '#252f52';
    layer(dst, p => {
      // stone foot
      p.rect(cx - 10, 98, 20, 8, stoneD); p.rect(cx - 8, 94, 16, 6, stone);
      // post and cap
      p.rect(cx - 3, 54, 6, 42, wood); p.rect(cx - 6, 46, 12, 5, woodD);
      p.rect(cx - 9, 39, 18, 5, woodL); p.rect(cx - 13, 42, 26, 4, wood);
      p.ell(cx, 35, 4, 4, woodD);
      // cross arm
      p.rect(cx - 20, 48, 40, 5, wood); p.rect(cx - 17, 46, 34, 2, woodL);
    }, 2);
    detail(dst, p => {
      p.rect(cx - 2, 57, 2, 36, woodL); p.rect(cx - 7, 94, 14, 2, stoneL); p.rect(cx - 9, 99, 18, 2, stoneD);
      p.rect(cx - 18, 49, 2, 2, woodL); p.rect(cx + 16, 49, 2, 2, woodL);
      p.rect(cx - 2, 35, 2, 2, '#ffd166'); p.px(cx, 33, '#fff3b0');
    });
    // two hanging lanterns
    const bob = variant ? 1 : 0;
    for (const side of [-1, 1]) {
      const lx = cx + side * 13, ty = 52 + (side > 0 ? bob : -bob);
      layer(dst, p => {
        p.rect(lx - 3, ty, 6, 4, woodD);
        p.ell(lx, ty + 12, 7.5, 10, '#ff8a3d');
        p.rect(lx - 5, ty + 18, 10, 4, '#c7422e');
        p.rect(lx - 3, ty + 22, 6, 3, '#7c2030');
      }, 2);
      detail(dst, p => {
        p.ell(lx - 0.5, ty + 12, 5.6, 8, '#ffc857'); p.ell(lx - 1, ty + 11, 3.6, 5.6, '#ffe98a');
        p.rect(lx - 2, ty + 7, 3, 4, '#fff8d6'); p.rect(lx - 4, ty + 11, 8, 2, '#ff9a4a');
        p.rect(lx - 5, ty + 3, 10, 2, '#ffe692'); p.rect(lx - 3, ty + 4, 6, 1, '#a56a1f');
        // glowing tassel
        p.rect(lx - 1, ty + 25, 2, 5 + (variant && side > 0 ? 1 : 0), '#ff5279'); p.px(lx - 1 + side, ty + 29, '#ff92a8');
        p.rect(lx - 6, ty + 12, 2, 3, '#ff9a4a'); p.px(lx + 4, ty + 14, '#d66a26');
      });
      // hanging chain
      detail(dst, p => { p.rect(lx - 1, 51, 2, 3, woodL); p.px(lx, 50, '#ffd166'); });
    }
    return dst;
  }

  function paintFlag(cols, variant) {
    const W = 64, H = 110, dst = new Pix(W, H), cx = 24;
    const cA = cols[0] || '#ff3549', cB = cols[1] || '#55f2dc';
    const pole = '#4b315f', poleL = '#9a79b5', poleD = '#2a1a3d', cream = '#f4efe2';
    layer(dst, p => {
      // base block + pole
      p.rect(cx - 8, 100, 16, 7, '#2a3358'); p.rect(cx - 5, 95, 10, 6, '#4a5d94');
      p.rect(cx - 2, 12, 4, 86, pole);
      p.ell(cx, 10, 3.5, 3.5, '#ffd166');
      // waving checker flag
      p.poly([[cx + 2, 14], [54, 17 + (variant ? 1 : 0)], [58, 24], [55, 36 - (variant ? 0 : 2)], [cx + 2, 34]], cream);
    }, 2);
    detail(dst, p => {
      // checker on the top flag
      const cs = 4;
      for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) {
        const x = cx + 3 + i * cs, y0 = 16 + j * cs, yy = y0 + (i > 3 ? (variant ? 1 : -1) : 0);
        if (i < 7 && y0 + cs <= 34) { if ((i + j) % 2 === 0) p.rect(x, yy, cs, cs, '#161a30'); }
      }
      // clean white border marks
      p.rect(cx + 3, 15, 29, 1, '#ffffff'); p.rect(cx + 2, 12, 4, 4, '#ffd166');
      // lower team pennants
      p.poly([[cx + 2, 40], [49, 46 + (variant ? 1 : 0)], [cx + 2, 54]], cA);
      p.poly([[cx + 2, 42], [42, 46 + (variant ? 1 : 0)], [cx + 2, 51]], mix(cA, '#ffffff', 0.28));
      p.poly([[cx + 2, 58], [43, 63], [cx + 2, 70]], cB);
      p.poly([[cx + 2, 60], [37, 63], [cx + 2, 67]], mix(cB, '#ffffff', 0.3));
      p.rect(cx + 2, 38, 3, 3, '#ffd166'); p.rect(cx + 2, 56, 3, 3, '#ffd166');
      // pole highlight + ties
      p.rect(cx - 1, 16, 2, 78, poleL); p.rect(cx - 1, 46, 4, 2, '#ffd166'); p.rect(cx - 1, 64, 4, 2, '#ffd166');
      p.rect(cx - 7, 102, 3, 3, '#4a5d94'); p.px(cx + 5, 100, '#4a5d94');
      // tiny lantern bell on the left
      p.rect(cx - 7, 17, 5, 2, poleL); p.rect(cx - 7, 19, 5, 7, '#ff8a3d'); p.rect(cx - 6, 21, 3, 3, '#ffe98a'); p.rect(cx - 5, 26, 2, 3, '#ff5279');
    });
    return dst;
  }

  function paintBamboo(variant) {
    const W = 76, H = 114, dst = new Pix(W, H);
    const d = '#17614c', m = '#45b86b', l = '#b9ef78', hi = '#f0ffb3', dk = '#0f3f45';
    // back grass
    layer(dst, p => {
      p.ell(38, 106, 30, 6, dk);
      for (const [x, h] of [[8, 26], [68, 30], [22, 14], [55, 18]]) p.poly([[x - 2, 106], [x, 106 - h], [x + 3, 106 - h + 4], [x + 5, 106]], d);
    }, 2);
    detail(dst, p => { p.rect(12, 105, 52, 2, d); p.px(18, 98, m); p.px(59, 95, m); });
    const stalks = variant ? [[16, 18], [37, 4], [58, 28]] : [[19, 28], [37, 8], [56, 22]];
    for (let si = 0; si < 3; si++) {
      const [x, top] = stalks[si], hw = si === 1 ? 5 : 4;
      layer(dst, p => {
        p.rect(x - hw, top, hw * 2, 108 - top, m);
      }, 2);
      detail(dst, p => {
        // shaded right side + highlight strip
        p.rect(x + hw - 2, top + 1, 2, 106 - top, d); p.rect(x - hw + 1, top + 1, 2, 106 - top, l);
        // segment joints
        for (let y = top + 11; y < 105; y += 15) {
          p.rect(x - hw, y, hw * 2, 2, dk); p.rect(x - hw + 1, y + 2, hw * 2 - 2, 1, hi); p.px(x - hw, y, l); p.px(x + hw - 1, y + 1, d);
        }
        // leafy sprigs at joints
        const dirs = si % 2 ? [1, -1, 1, -1] : [-1, 1, -1, 1];
        for (let k = 0, y = top + 24; y < 96; y += 24, k++) {
          const dir = dirs[k % 4];
          const bx = x + dir * (hw + 1), by = y;
          p.poly([[bx, by + 3], [bx + dir * 11, by - 5], [bx + dir * 14, by - 2], [bx + dir * 7, by + 4]], l);
          p.poly([[bx, by + 5], [bx + dir * 9, by + 5], [bx + dir * 12, by + 9], [bx + dir * 4, by + 8]], m);
          p.stroke([[bx + dir * 2, by + 2], [bx + dir * 10, by - 3]], hi, 1);
          p.px(bx + dir * 5, by + 6, d); p.px(bx + dir * 8, by + 6, l);
        }
        p.rect(x - hw + 2, 105, hw * 2 - 4, 1, dk);
      });
    }
    // glowing motes
    detail(dst, p => { p.px(10, 44, hi); p.px(64, 38, hi); p.px(31, 16, hi); p.px(46, 56, l); p.px(24, 72, l); });
    return dst;
  }

  function paintPagoda(cols, variant) {
    const [d, m, l] = sortCols(cols), roofD = mix(d, '#0a0e22', 0.35), roofM = mix(m, '#0a0e22', 0.08), roofL = mix(m, '#ffffff', 0.3);
    const W = 82, H = 116, dst = new Pix(W, H), cx = 41;
    const windows = ['#ffe98a', l, '#ffd166'], stone = '#343b62', stoneL = '#6e7fae';
    // glow halo behind lantern windows
    detail(dst, p => { p.ell(cx, 64, 32, 44, 'rgba(255,200,110,0.08)'); p.ell(cx, 84, 24, 15, 'rgba(255,190,90,0.12)'); });
    layer(dst, p => {
      // stone plinth
      p.rect(cx - 27, 103, 54, 8, stone); p.rect(cx - 31, 108, 62, 4, stoneL);
      // five tiers, bottom to top
      const tiers = [[19, 86, 86], [24, 73, 84], [29, 61, 72], [33, 50, 60], [36, 40, 47]];
      // top finial
      p.rect(cx - 2, 16, 4, 26, roofD);
      for (const y of [20, 25]) { p.ell(cx, y, 5, 2.5, roofL); }
      p.ell(cx, 12, 4, 4, l);
      // draw each tier body + curved eave
      for (let i = 0; i < tiers.length; i++) {
        const [half, y, roofY] = tiers[i];
        p.rect(cx - half, y, half * 2, 17, m);
        if (i < tiers.length - 1) p.rect(cx + half - 7, y, 7, 17, roofM);
        // roof band with upturned tips
        const hw = half + 9;
        p.poly([[cx - hw - 3, roofY + 3], [cx - hw + 2, roofY], [cx - hw + 8, roofY - 3], [cx + hw - 8, roofY - 3], [cx + hw - 2, roofY], [cx + hw + 3, roofY + 3], [cx + hw - 3, roofY + 6], [cx - hw + 3, roofY + 6]], roofD);
      }
    }, 2);
    // tier highlights, roofs, windows
    detail(dst, p => {
      p.rect(cx - 2, 16, 2, 24, roofM); p.rect(cx - 4, 19, 8, 2, l); p.px(cx - 2, 11, '#ffffff');
      const tiers = [[19, 86, 86], [24, 73, 84], [29, 61, 72], [33, 50, 60], [36, 40, 47]];
      for (let i = 0; i < tiers.length; i++) {
        const [half, y, roofY] = tiers[i], hw = half + 9;
        // body left highlight + foot shadow
        p.rect(cx - half + 1, y + 1, 3, 14, l);
        p.rect(cx - half, y + 14, half * 2, 3, roofM);
        p.rect(cx - half + 2, y + 3, half * 2 - 6, 1, roofL);
        if (i < tiers.length - 1) p.rect(cx + half - 7, y, 1, 14, d);
        // roof top highlight and lip
        p.rect(cx - hw + 8, roofY - 2, hw * 2 - 16, 2, roofL);
        p.rect(cx - hw + 4, roofY + 2, hw * 2 - 8, 1, i % 2 ? roofM : roofD);
        p.rect(cx - hw - 2, roofY + 1, 4, 2, l); p.rect(cx + hw - 2, roofY + 1, 4, 2, l);
        p.rect(cx - hw + 6, roofY + 4, hw * 2 - 12, 1, roofD);
        // lit windows
        const wy = y + 5, n = [3, 3, 2, 2, 1][i], gap = [10, 9, 9, 8, 0][i], wsize = [4, 4, 4, 3, 3][i];
        for (let k = 0; k < n; k++) {
          const wx = cx - ((n - 1) * gap) / 2 + k * gap - wsize / 2;
          const col = windows[(k + i + (variant ? 1 : 0)) % windows.length];
          p.rect(wx - 1, wy - 1, wsize + 2, 6, roofD); p.rect(wx, wy, wsize, 4, col); p.px(wx, wy, '#fff8d6'); p.rect(wx, wy + 3, wsize, 1, '#d69a3a');
        }
        // door on the base tier
        if (i === 0) { p.rect(cx - 4, y + 7, 8, 10, roofD); p.rect(cx - 3, y + 8, 6, 9, colDoor(windows)); p.rect(cx - 1, y + 8, 2, 9, roofD); p.px(cx - 2, y + 12, '#ffd166'); p.px(cx + 1, y + 12, '#ffd166'); p.rect(cx - 6, y + 15, 12, 2, roofM); }
      }
      // stone joints
      p.rect(cx - 24, 106, 48, 1, stone); p.rect(cx - 30, 109, 3, 5, stoneL); p.rect(cx + 27, 109, 3, 5, stoneL); p.px(cx - 20, 105, stoneL); p.px(cx + 22, 105, stoneL);
    });
    function colDoor(ws) { return '#ffb85a'; }
    return dst;
  }

  function paintSpire(cols, variant) {
    const [d, m, l] = sortCols(cols), body = mix('#11142e', d, 0.55), body2 = mix(d, '#0b1024', 0.35), facet = mix(m, '#ffffff', 0.18), glow = mix(l, '#ffffff', 0.35);
    const W = 80, H = 116, dst = new Pix(W, H), cx = 40;
    detail(dst, p => { p.ell(cx, 96, 34, 14, 'rgba(180,120,255,0.10)'); });
    layer(dst, p => {
      if (variant) {
        // twin peaks
        p.poly([[6, 106], [18, 70], [26, 30], [34, 48], [42, 8], [50, 40], [58, 28], [66, 64], [74, 106]], body);
      } else {
        // jagged ridge with a tall central spire
        p.poly([[5, 106], [14, 74], [24, 52], [30, 20], [36, 34], [42, 10], [49, 44], [58, 36], [66, 66], [75, 106]], body);
      }
    }, 2);
    detail(dst, p => {
      // lit facets
      if (variant) {
        p.poly([[42, 8], [46, 42], [42, 62], [36, 44]], body2);
        p.poly([[26, 30], [32, 54], [27, 86], [22, 54]], body2);
        p.poly([[58, 28], [64, 62], [60, 92], [54, 56]], body2);
        p.poly([[42, 10], [45, 40], [42, 36], [39, 42]], facet);
        p.poly([[42, 12], [44, 30], [42, 28], [40, 30]], glow);
        p.poly([[26, 32], [30, 50], [27, 48], [24, 54]], facet);
        p.poly([[58, 30], [62, 52], [59, 50], [56, 56]], facet);
      } else {
        p.poly([[42, 10], [47, 44], [43, 74], [37, 46]], body2);
        p.poly([[42, 10], [45, 42], [42, 50], [39, 42]], facet);
        p.poly([[42, 12], [44, 34], [42, 42], [40, 34]], glow);
        p.poly([[30, 20], [35, 48], [31, 72], [26, 50]], body2);
        p.poly([[30, 22], [34, 44], [31, 42], [28, 48]], facet);
        p.poly([[58, 36], [63, 66], [60, 88], [55, 64]], body2);
        p.poly([[58, 38], [61, 60], [57, 58], [55, 62]], facet);
      }
      // heat/neon fissures
      p.stroke([[14, 98], [24, 80], [22, 72], [32, 62]], m, 2); p.stroke([[56, 94], [62, 80], [60, 72]], m, 2);
      p.px(24, 80, l); p.px(32, 62, l); p.px(62, 80, l);
      p.rect(29, 72, 3, 2, l); p.rect(38, 86, 4, 2, l); p.rect(48, 70, 3, 2, l); p.rect(18, 90, 3, 2, m);
      p.rect(43, 98, 10, 3, body2); p.rect(19, 100, 12, 3, body2); p.rect(51, 100, 14, 3, body2);
      p.rect(42, 102, 10, 2, m); p.rect(21, 103, 8, 1, l); p.rect(53, 103, 10, 1, m);
      // crystal satellite motes
      p.rect(11, 42, 2, 2, l); p.rect(68, 30, 2, 2, l); p.rect(70, 52, 2, 1, m); p.rect(9, 62, 1, 2, m);
    });
    return dst;
  }

  function paintLighthouse(cols, variant) {
    const [d, m, l] = sortCols(cols), white = '#f4efe2', stone = '#2c3760', stoneL = '#6177ad';
    const W = 64, H = 118, dst = new Pix(W, H), cx = 32;
    detail(dst, p => {
      p.ell(cx, 38, 29, 29, 'rgba(85,242,220,0.12)');
      // sweeping lamp beam
      p.poly([[34, 34], [62, 22 + (variant ? 2 : 0)], [62, 30 + (variant ? 2 : 0)], [34, 42]], 'rgba(85,242,220,0.28)');
      p.poly([[34, 36], [62, 25 + (variant ? 2 : 0)], [62, 28 + (variant ? 2 : 0)], [34, 39]], 'rgba(220,255,250,0.35)');
    });
    layer(dst, p => {
      // rocks and tower
      p.poly([[10, 110], [18, 104], [46, 104], [54, 110]], stone);
      p.poly([[cx - 11, 104], [cx - 7, 50], [cx + 7, 50], [cx + 11, 104]], white);
      // gallery deck
      p.rect(cx - 13, 46, 26, 5, d);
      // lamp room
      p.rect(cx - 8, 30, 16, 16, '#20305c');
      // roof
      p.poly([[cx - 10, 30], [cx, 16], [cx + 10, 30]], m);
      p.rect(cx - 2, 12, 4, 5, d); p.ell(cx, 11, 2.5, 2.5, l);
    }, 2);
    detail(dst, p => {
      // painted bands
      p.rect(cx - 10, 94, 21, 9, m); p.rect(cx - 8, 70, 17, 8, m); p.rect(cx - 7, 52, 15, 4, d);
      p.poly([[cx + 2, 55], [cx + 9, 52], [cx + 11, 103], [cx + 4, 104]], d);
      p.rect(cx - 10, 93, 2, 9, l); p.rect(cx - 8, 69, 2, 8, l);
      // lit lamp panes and core
      p.rect(cx - 6, 33, 12, 10, '#0e1838'); p.rect(cx - 4, 34, 8, 8, l); p.rect(cx - 2, 35, 4, 6, '#ffffff');
      p.rect(cx - 1, 32, 2, 12, '#20305c'); p.rect(cx - 6, 38, 12, 1, '#20305c');
      p.rect(cx - 13, 45, 26, 2, l);
      // roof light and door
      p.poly([[cx - 1, 19], [cx, 16], [cx + 2, 28], [cx - 4, 28]], l); p.rect(cx - 2, 11, 2, 2, '#ffffff');
      p.rect(cx - 3, 96, 6, 8, d); p.rect(cx - 2, 97, 4, 7, '#ffd166'); p.rect(cx - 1, 100, 2, 2, d);
      // rocks
      p.rect(12, 107, 8, 2, stoneL); p.rect(44, 108, 7, 2, stoneL); p.rect(16, 111, 32, 2, '#1a2244'); p.px(22, 106, m); p.px(41, 105, m);
      // sparkle
      p.px(cx - 16, 30, l); p.px(cx + 15, 56, l); p.px(cx - 19, 62, m);
    });
    return dst;
  }

  /* Conifer: stacked, drooping tiers in warm ridge colours. */
  function paintPine(cols, variant) {
    const [d, m, l] = sortCols(cols), dk = mix(d, '#0a0e22', 0.38), lt = mix(l, '#fff8ec', 0.35);
    const W = 76, H = 114, dst = new Pix(W, H), cx = 38;
    const trunk = '#4a2a3e', trunkL = '#93606c', trunkD = '#281425';
    layer(dst, p => {
      p.rect(cx - 4, 92, 8, 16, trunk); p.rect(cx - 7, 104, 14, 4, trunkD);
      // four stacked boughs, bottom widest
      p.poly([[cx, 4 + (variant ? 2 : 0)], [cx + 13, 34], [cx - 13, 34]], m);
      p.poly([[cx, 22], [cx + 19, 54], [cx - 19, 54]], m);
      p.poly([[cx, 42], [cx + 25, 74], [cx - 25, 74]], m);
      p.poly([[cx, 60], [cx + 31, 94], [cx - 31, 94]], m);
    }, 2);
    detail(dst, p => {
      // right-hand shadow planes
      for (const [y, hw, tx] of [[6, 12, 33], [24, 18, 53], [44, 24, 73], [62, 30, 93]]) {
        p.poly([[cx, y], [cx + hw, tx], [cx + hw * 0.35, tx], [cx + 2, y + (tx - y) * 0.55]], d);
      }
      // grouped light on the left of each tier + bright tips
      for (const [y, hw, tx] of [[6, 11, 32], [24, 17, 52], [44, 23, 72], [62, 29, 92]]) {
        p.poly([[cx, y + 4], [cx - hw * 0.62, tx - 4], [cx - hw * 0.22, tx - 4], [cx - 1, y + 16]], l);
        p.poly([[cx - hw * 0.62, tx - 6], [cx - hw * 0.42, tx - 6], [cx - hw * 0.58, tx - 1]], lt);
        // scalloped droop shadow under each bough
        p.rect(cx - hw + 6, tx - 3, hw * 2 - 12, 3, dk);
        for (let k = -2; k <= 2; k++) p.ell(cx + k * hw * 0.36, tx, hw * 0.24, 3.4, k < 0 ? m : d);
      }
      // snow / ember flecks on the crown
      p.rect(cx - 2, 8, 3, 3, lt); p.rect(cx - 6, 26, 2, 2, lt); p.rect(cx + 7, 46, 2, 2, m);
      p.px(cx - 1, 6, '#ffffff'); p.px(cx + 9, 70, lt); p.px(cx - 12, 68, l);
      // trunk light and roots
      p.rect(cx - 3, 94, 2, 12, trunkL); p.rect(cx - 6, 106, 3, 2, trunkL); p.rect(cx + 4, 106, 4, 2, trunkD);
      p.rect(cx - 12, 109, 24, 2, '#141a33');
      p.rect(cx - 16, 108, 3, 3, m); p.rect(cx + 13, 108, 3, 3, d);
    });
    // drifting embers / snow
    detail(dst, p => {
      const dots = [[8, 34], [68, 44], [4, 64], [71, 78], [11, 92], [64, 98]];
      for (let i = 0; i < dots.length; i++) { const [x, y] = dots[i]; p.px(x + (variant ? 2 : 0), y, i % 2 ? lt : m); p.px(x + 1 + (variant ? 2 : 0), y + 1, i % 2 ? l : lt); }
    });
    return dst;
  }

  /* ================================================================ cached canvases */
  const cache = {};
  function cached(key, w, h, make) {
    if (!cache[key]) cache[key] = spriteCanvas(w, h, ctx => make().commit(ctx));
    return cache[key];
  }
  function kartCanvas(id, f, skin) {
    id &= 7; f &= 1; skin = (skin | 0) % 3;
    return cached('k' + id + f + 's' + skin, KW, KH, () => paintKart(id, f, skin));
  }
  function flameCanvas(id, f) {
    id &= 7; f &= 1;
    return cached('fl' + id + f, KW, FH, () => paintFlame(D[id], f));
  }
  /* Top-level draw: sprites are authored at 2 px per logical unit, so callers draw
     them at half size. Anchors: [ax, ay, w, h] in logical units. */
  const PROP = {
    coin: { w: 28, h: 28, ax: 0, ay: 0 },
    box: { w: 48, h: 48, ax: 0, ay: 0 },
    cone: { w: 40, h: 46, ax: 0, ay: 0 },
    ramp: { w: 96, h: 46, ax: 0, ay: 0 },
    pad: { w: 68, h: 26, ax: 0, ay: 0 }
  };
  function coinCanvas(f) { f = abs(floor(f)) & 3; return cached('coin' + f, 28, 28, () => paintCoin(f)); }
  function boxCanvas(f) { f &= 1; return cached('box' + f, 48, 48, () => paintBox(f)); }
  function coneCanvas() { return cached('cone', 40, 46, paintCone); }
  function rampCanvas(cut) { cut = cut ? 1 : 0; return cached('ramp' + cut, 96, 46, () => paintRamp(cut)); }
  function padCanvas(f) { f &= 1; return cached('pad' + f, 68, 26, () => paintPad(f)); }
  /* kind: 'tree' | 'pine' | 'pagoda' | 'spire' | 'lighthouse' | 'bamboo' | 'lantern' | 'flag' */
  const SCN = {
    tree: [76, 112, paintTree], pine: [76, 114, paintPine], pagoda: [82, 116, paintPagoda],
    spire: [80, 116, paintSpire], lighthouse: [64, 118, paintLighthouse],
    bamboo: [76, 114, paintBamboo], lantern: [52, 110, paintLantern], flag: [64, 110, paintFlag]
  };
  function scnCanvas(kind, cols, variant) {
    const def = SCN[kind]; if (!def) return null;
    const ck = (cols && cols.join('')) || '', variantN = variant ? 1 : 0;
    const key = 's' + kind + ck + variantN;
    return cached(key, def[0], def[1], () => def[2](cols || [], variantN));
  }

  /* ---------------------------------------------------------------- export */
  window.DD = {
    Pix, INK, D, KW, KH, FH, KAX, KAY, paintKart, kartCanvas, paintFlame, flameCanvas,
    coinCanvas, boxCanvas, coneCanvas, rampCanvas, padCanvas, scnCanvas,
    props: function (el) {
      const add = (label, cv, scale) => {
        const d = document.createElement('div'); d.className = 'field';
        const c2 = document.createElement('canvas'); c2.width = cv.width * scale; c2.height = cv.height * scale;
        const x = c2.getContext('2d'); x.imageSmoothingEnabled = false; x.fillStyle = '#1c2348'; x.fillRect(0, 0, c2.width, c2.height);
        x.drawImage(cv, 0, 0, c2.width, c2.height);
        const s = document.createElement('span'); s.textContent = label; d.append(c2, s); el.append(d);
      };
      add('COIN ×4', coinCanvas(0), 2); add('BOX', boxCanvas(0), 2); add('CONE', coneCanvas(), 2);
      add('RAMP', rampCanvas(false), 1); add('CUT', rampCanvas(true), 1); add('PAD', padCanvas(0), 2);
      const G = ['#0e2f4a', '#1f8f8a', '#7cf5d6'];
      const R = ['#3a1b4a', '#c23a52', '#ffb35c'];
      for (const [k, cols, v] of [['tree', R, 0], ['pine', R, 1], ['pagoda', ['#3b1a5c', '#b23c78', '#ffcf87'], 0], ['spire', G, 0], ['lighthouse', G, 0], ['bamboo', null, 0], ['lantern', null, 0], ['flag', ['#ff3549', '#55f2dc'], 0]]) add(k.toUpperCase(), scnCanvas(k, cols, v), 2);
    }
  };
})();
