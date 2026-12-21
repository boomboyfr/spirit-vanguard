/* Spirit Vanguard — sprite core & registry (HD 2x detail pipeline) */
(function () {
  'use strict';
  const SV = window.SV;
  const S = (SV.Sprites = window.SV.Sprites || {});
  S.OUT = '#10131f';

  S.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return c;
  };
  S.P = function (c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); };
  S.px = function (c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); };

  /* Source-pixel sizes. Painters draw on this grid; frames are rebuilt at 2x for HD detail. */
  S.TOWER_W = 18; S.TOWER_H = 22;
  S.ENEMY_W = 18; S.ENEMY_H = 18;
  S.BOSS_W = 30; S.BOSS_H = 32;
  S.HD = 2;
  S.TOWER_NW = S.TOWER_W * S.HD; S.TOWER_NH = S.TOWER_H * S.HD;
  S.ENEMY_NW = S.ENEMY_W * S.HD; S.ENEMY_NH = S.ENEMY_H * S.HD;
  S.BOSS_NW = S.BOSS_W * S.HD; S.BOSS_NH = S.BOSS_H * S.HD;

  /* On-field footprint in world pixels (1 world px = 2 CSS px). +25% size, finer pixel density. */
  S.TOWER_DW = 22.5; S.TOWER_DH = 27.5;
  S.ENEMY_DW = 22.5; S.ENEMY_DH = 22.5;
  S.BOSS_DW = 37.5; S.BOSS_DH = 40;
  S.ENEMY_ANCHOR = { x: 11.25, y: 21.5 };
  S.BOSS_ANCHOR = { x: 18.75, y: 39 };

  /* Painters are registered by towers_art.js and enemies_art.js.
     Detail hooks (towerDetails / enemyDetails) paint extra HD pixels on the 2x frame. */
  S.towerPainters = S.towerPainters || {};
  S.enemyPainters = S.enemyPainters || {};
  S.towerDetails = S.towerDetails || {};
  S.enemyDetails = S.enemyDetails || {};
  S.towers = {};
  S.enemies = {};
  S.whiteEnemies = {};
  S.artIcons = {};

  /* Smooth diagonal pixel stairs while keeping hard pixel-art edges (Scale2x / EPX). */
  S.scale2x = function (src) {
    const sw = src.width, sh = src.height;
    const sd = src.getContext('2d').getImageData(0, 0, sw, sh);
    const s32 = new Uint32Array(sd.data.buffer);
    const out = S.canvas(sw * 2, sh * 2);
    const octx = out.getContext('2d');
    const od = octx.createImageData(sw * 2, sh * 2);
    const o32 = new Uint32Array(od.data.buffer);
    const ow = sw * 2;
    const at = (x, y) => (x < 0 || y < 0 || x >= sw || y >= sh) ? 0 : s32[y * sw + x];
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const P = s32[y * sw + x];
        const o = (y * 2) * ow + x * 2;
        if (P === 0) continue;
        const A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
        o32[o] = (C === A && C !== D && A !== B) ? C : P;
        o32[o + 1] = (A === B && A !== C && B !== D) ? A : P;
        o32[o + ow] = (D === C && D !== B && C !== A) ? C : P;
        o32[o + ow + 1] = (B === D && B !== A && D !== C) ? B : P;
      }
    }
    octx.putImageData(od, 0, 0);
    return out;
  };

  function finishFrame(src, detail) {
    const hi = S.scale2x(src);
    if (detail) {
      const hx = hi.getContext('2d');
      hx.imageSmoothingEnabled = false;
      detail(hx);
    }
    return hi;
  }

  S.build = function () {
    ['kaze', 'ember', 'hex', 'star', 'storm', 'shrine'].forEach((id) => {
      S.towers[id] = [];
      for (let lvl = 1; lvl <= 3; lvl++) {
        const frames = [];
        for (let f = 0; f < 2; f++) {
          const src = S.canvas(S.TOWER_W, S.TOWER_H);
          S.towerPainters[id](src.getContext('2d'), lvl, f);
          const detail = S.towerDetails[id];
          frames.push(finishFrame(src, detail ? (x) => detail(x, lvl, f) : null));
        }
        S.towers[id][lvl] = frames;
      }
    });
    ['imp', 'wisp', 'mite', 'brute', 'shade', 'splitter', 'monk', 'oni_lord', 'serpent', 'sovereign'].forEach((id) => {
      const boss = ['oni_lord', 'serpent', 'sovereign'].includes(id);
      S.enemies[id] = [];
      for (let f = 0; f < 2; f++) {
        const src = S.canvas(boss ? S.BOSS_W : S.ENEMY_W, boss ? S.BOSS_H : S.ENEMY_H);
        S.enemyPainters[id](src.getContext('2d'), f);
        const detail = S.enemyDetails[id];
        S.enemies[id].push(finishFrame(src, detail ? (x) => detail(x, f) : null));
      }
      const whites = S.enemies[id].map((src) => {
        const wc = S.canvas(src.width, src.height), wx = wc.getContext('2d');
        wx.imageSmoothingEnabled = false;
        wx.drawImage(src, 0, 0);
        wx.globalCompositeOperation = 'source-in';
        wx.fillStyle = '#fff6ec';
        wx.fillRect(0, 0, wc.width, wc.height);
        return wc;
      });
      S.whiteEnemies[id] = whites;
    });
    if (S.paintArtIcons) S.paintArtIcons();
  };

  S.towerFrame = function (order, lvl, frame) {
    const frames = S.towers[order] && S.towers[order][lvl];
    return frames ? frames[frame & 1] : null;
  };
  S.enemyFrame = function (type, frame) {
    const frames = S.enemies[type];
    return frames ? frames[frame & 1] : null;
  };

  /* DOM canvas portrait of a tower for menus/UI. Returns a backing-store canvas whose
     pixel density is HD (2x native); CSS controls the displayed size. */
  S.towerPortrait = function (order, lvl, scale, flip) {
    const src = S.towerFrame(order, lvl || 1, 0);
    const sc = scale || 1;
    const c = S.canvas(Math.round(S.TOWER_NW * sc), Math.round(S.TOWER_NH * sc));
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    if (flip) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(src, 0, 0, S.TOWER_NW, S.TOWER_NH, 0, 0, c.width, c.height);
    return c;
  };
})();
