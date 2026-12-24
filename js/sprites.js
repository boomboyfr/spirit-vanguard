/* Spirit Vanguard — sprite core & registry (native pixel frames) */
(function () {
  'use strict';
  const SV = window.SV;
  const S = (SV.Sprites = window.SV.Sprites || {});

  S.canvas = function (w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    return c;
  };
  S.P = function (c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); };
  S.TOWER_NW=72; S.TOWER_NH=88;
  S.ENEMY_NW=72; S.ENEMY_NH=72;
  S.BOSS_NW=120; S.BOSS_NH=128;
  S.ROBOT_NW=72; S.ROBOT_NH=72;

  /* On-field footprint in world pixels (1 world px = 2 CSS px). +25% size, finer pixel density. */
  S.TOWER_DW = 22.5; S.TOWER_DH = 27.5;
  S.ENEMY_DW = 22.5; S.ENEMY_DH = 22.5;
  S.BOSS_DW = 37.5; S.BOSS_DH = 40;
  S.ROBOT_DW = 26; S.ROBOT_DH = 26;
  S.ENEMY_ANCHOR = { x: 11.25, y: 21.5 };
  S.BOSS_ANCHOR = { x: 18.75, y: 39 };
  S.ROBOT_ANCHOR = { x: 13, y: 23 };

  S.towerPaintersHD = {};
  S.enemyPaintersHD = {};
  S.towers = {};
  // Cache the extra poses only for orders and ranks actually in play.
  const attacks = new Map();
  S.attackFrame = (id,lvl,pose)=>{
    const key=id+lvl+pose;
    if(!attacks.has(key)){
      const frame=S.canvas(S.TOWER_NW,S.TOWER_NH);
      S.towerPaintersHD[id](frame.getContext('2d'),lvl,pose===1?1:0,pose);
      attacks.set(key,frame);
    }
    return attacks.get(key);
  };
  S.enemies = {};
  S.whiteEnemies = {};

  S.build = function () {
    Object.keys(S.towerPaintersHD).forEach((id) => {
      const hd = S.towerPaintersHD[id];
      S.towers[id] = [];
      for (let lvl = 1; lvl <= 3; lvl++) {
        const frames = [];
        for (let f = 0; f < 2; f++) {
          const fr = S.canvas(S.TOWER_NW, S.TOWER_NH);
          hd(fr.getContext('2d'), lvl, f);
          frames.push(fr);
        }
        S.towers[id][lvl] = frames;
      }
    });
    Object.keys(SV.ENEMIES).forEach((id) => {
      const boss = SV.ENEMIES[id].boss;
      const hd = S.enemyPaintersHD[id];
      S.enemies[id] = [];
      for (let f = 0; f < 2; f++) {
        const fr = S.canvas(boss ? S.BOSS_NW : S.ENEMY_NW, boss ? S.BOSS_NH : S.ENEMY_NH);
        hd(fr.getContext('2d'), f);
        S.enemies[id].push(fr);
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
     pixel density is HD (4x native); CSS controls the displayed size. */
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
