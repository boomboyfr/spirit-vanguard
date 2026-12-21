/* Spirit Vanguard — pixel painters for the six tower orders */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites, P = S.P, O = S.OUT;

  /* ---------------- KAZE — Gale Shinobi ---------------- */
  S.towerPainters.kaze = function (c, lvl, frame) {
    const h = '#eef6f4', H = '#9db9c6', s = '#f6c99b', d = '#cf936c', k = '#16212e';
    const t = '#1db6aa', T = '#0d6a76', l = '#7df3df', r = '#ff6b4a', R = '#b23a35';
    const p = '#1b2f49', b = '#31496a', m = '#dbe3ee', M = '#7f8fa5', g = '#ffd166', G = '#b7852f';
    // scarf tails behind
    if (frame === 0) {
      P(c, 1, 8, 4, 2, r); P(c, 0, 10, 5, 2, R); P(c, 0, 12, 3, 1, R); P(c, 1, 11, 3, 1, r);
    } else {
      P(c, 0, 9, 4, 2, R); P(c, 1, 8, 4, 2, r); P(c, 0, 11, 2, 2, r); P(c, 1, 12, 3, 1, R);
    }
    // legs & sandals
    P(c, 7, 17, 3, 4, O); P(c, 10, 17, 3, 4, O);
    P(c, 7, 17, 2, 3, p); P(c, 11, 17, 2, 3, p);
    P(c, 8, 18, 1, 2, b); P(c, 11, 18, 1, 2, b);
    P(c, 7, 20, 3, 1, M); P(c, 10, 20, 3, 1, M); P(c, 8, 20, 1, 1, m); P(c, 11, 20, 1, 1, m);
    // torso
    P(c, 5, 11, 9, 7, O);
    P(c, 6, 12, 7, 5, t); P(c, 11, 12, 2, 4, T); P(c, 7, 13, 1, 3, l);
    P(c, 6, 15, 7, 1, O); P(c, 7, 15, 1, 1, g); P(c, 8, 15, 1, 1, G); P(c, 11, 15, 1, 1, g);
    P(c, 7, 16, 5, 1, T); P(c, 8, 16, 1, 1, t);
    // left arm
    P(c, 2, 12, 4, 5, O); P(c, 3, 13, 2, 2, t); P(c, 4, 13, 1, 2, T); P(c, 3, 15, 2, 1, s); P(c, 4, 15, 1, 1, d);
    // right sleeve
    P(c, 12, 11, 4, 4, O); P(c, 13, 12, 2, 2, t); P(c, 14, 13, 1, 1, T);
    // kunai
    P(c, 15, 1, 2, 6, m); P(c, 15, 1, 1, 4, '#ffffff'); P(c, 16, 4, 1, 3, M); P(c, 16, 0, 1, 1, m);
    P(c, 14, 7, 4, 1, g); P(c, 14, 8, 1, 1, G); P(c, 15, 8, 2, 3, R); P(c, 15, 8, 1, 3, O); P(c, 16, 9, 1, 2, R);
    // hand
    P(c, 14, 9, 3, 2, O); P(c, 15, 9, 1, 1, s); P(c, 15, 10, 1, 1, d);
    // head base
    P(c, 6, 1, 6, 1, O); P(c, 5, 2, 8, 1, O); P(c, 4, 3, 10, 6, O); P(c, 5, 9, 8, 1, O);
    // spiky silver hair
    P(c, 7, 0, 2, 2, h); P(c, 10, 1, 2, 2, H); P(c, 5, 1, 2, 2, h); P(c, 12, 1, 2, 2, H);
    P(c, 6, 2, 6, 1, h); P(c, 5, 3, 8, 1, h); P(c, 4, 5, 1, 2, H); P(c, 13, 5, 1, 2, H);
    // face
    P(c, 5, 5, 8, 3, s); P(c, 11, 5, 2, 3, d);
    // bangs
    P(c, 5, 4, 2, 2, h); P(c, 8, 4, 1, 2, h); P(c, 11, 4, 2, 2, h);
    // forehead protector
    P(c, 6, 3, 6, 2, M); P(c, 6, 3, 6, 1, m); P(c, 6, 4, 1, 1, M); P(c, 11, 3, 1, 1, M);
    P(c, 8, 3, 1, 2, '#31506a'); P(c, 9, 3, 1, 1, '#31506a');
    // eyes
    P(c, 6, 6, 2, 2, k); P(c, 6, 6, 1, 1, '#bff8ff'); P(c, 10, 6, 2, 2, k); P(c, 10, 6, 1, 1, '#bff8ff');
    // mask
    P(c, 5, 8, 8, 3, O); P(c, 6, 8, 6, 2, t); P(c, 8, 9, 2, 1, T); P(c, 9, 8, 1, 1, T);
    // scarf band
    P(c, 5, 10, 9, 2, O); P(c, 6, 10, 7, 1, r); P(c, 6, 11, 7, 1, R); P(c, 12, 10, 1, 1, r);
    // rank accents
    if (lvl === 2) {
      P(c, 1, 11, 4, 3, O); P(c, 2, 11, 2, 1, m); P(c, 2, 12, 2, 1, M); P(c, 9, 3, 1, 1, '#31506a');
    } else if (lvl === 3) {
      P(c, 1, 11, 4, 3, O); P(c, 2, 11, 2, 1, g); P(c, 2, 12, 2, 1, G);
      P(c, 6, 12, 1, 3, g); P(c, 12, 13, 1, 2, g); P(c, 8, 8, 1, 2, l); P(c, 0, 8, 1, 2, l);
    }
  };

  /* ---------------- EMBER — Ember Blade ---------------- */
  S.towerPainters.ember = function (c, lvl, frame) {
    const h = '#3a2233', H = '#6b3d55', s = '#f6c99b', d = '#cf936c';
    const w = '#f4efe2', sw = '#c7bba8', n = '#2b2a46', N = '#1a192e', r = '#ff5d73', R = '#a82d4d';
    const f = '#ffb347', F = '#ff6a2b', m = '#eef3fb', M = '#94a7c2', g = '#ffd166', G = '#b7852f', bt = '#5a3a35';
    // trailing ponytail + ribbon
    P(c, 3, 4, 2, 2, R);
    if (frame === 0) {
      P(c, 0, 5, 4, 2, h); P(c, 1, 7, 3, 3, h); P(c, 0, 10, 3, 2, H); P(c, 2, 12, 2, 2, h);
    } else {
      P(c, 0, 4, 3, 2, h); P(c, 0, 6, 4, 3, h); P(c, 1, 9, 3, 3, H); P(c, 0, 12, 3, 2, h);
    }
    // legs & boots
    P(c, 7, 17, 3, 4, O); P(c, 10, 17, 3, 4, O);
    P(c, 7, 17, 2, 3, n); P(c, 11, 17, 2, 3, n);
    P(c, 7, 19, 2, 1, bt); P(c, 11, 19, 2, 1, bt); P(c, 7, 20, 3, 1, O); P(c, 10, 20, 3, 1, O);
    P(c, 8, 20, 1, 1, bt); P(c, 11, 20, 1, 1, bt);
    // dark hakama under haori
    P(c, 6, 15, 7, 2, N); P(c, 8, 16, 1, 1, n); P(c, 11, 16, 1, 1, n);
    // haori torso
    P(c, 5, 10, 9, 8, O);
    P(c, 6, 11, 7, 6, w); P(c, 11, 11, 2, 6, sw);
    P(c, 8, 11, 2, 2, n); P(c, 9, 13, 1, 4, n); P(c, 7, 11, 1, 3, sw); P(c, 10, 11, 1, 3, sw);
    // flame hem
    P(c, 6, 15, 2, 2, F); P(c, 8, 15, 1, 2, f); P(c, 10, 15, 2, 2, F); P(c, 11, 15, 1, 1, f);
    // left arm
    P(c, 2, 11, 4, 6, O); P(c, 3, 12, 2, 3, w); P(c, 4, 12, 1, 3, sw); P(c, 3, 15, 2, 2, s); P(c, 3, 16, 1, 1, d);
    // katana: blade, guard, grip
    P(c, 15, 1, 2, 9, m); P(c, 15, 1, 1, 5, '#ffffff'); P(c, 16, 2, 1, 8, M); P(c, 16, 0, 1, 1, m);
    P(c, 14, 10, 4, 1, g); P(c, 14, 10, 4, 1, g); P(c, 15, 11, 2, 3, O); P(c, 15, 11, 1, 2, R); P(c, 16, 12, 1, 2, R);
    // hand & sleeve
    P(c, 14, 11, 2, 2, O); P(c, 14, 11, 1, 1, s); P(c, 14, 12, 1, 1, d);
    P(c, 12, 12, 4, 4, O); P(c, 13, 13, 2, 2, w); P(c, 14, 14, 1, 1, sw);
    // head
    P(c, 6, 0, 6, 1, O); P(c, 5, 1, 8, 1, O); P(c, 4, 2, 10, 6, O); P(c, 5, 8, 8, 2, O);
    P(c, 3, 7, 2, 5, O); P(c, 4, 8, 1, 3, h);
    // hair top
    P(c, 6, 1, 6, 1, h); P(c, 5, 2, 8, 3, h); P(c, 7, 1, 2, 1, H);
    // face
    P(c, 6, 5, 6, 3, s); P(c, 11, 5, 1, 3, d);
    // bangs & side locks
    P(c, 5, 4, 3, 2, h); P(c, 9, 4, 2, 2, h); P(c, 11, 5, 1, 2, H);
    P(c, 5, 6, 1, 3, h); P(c, 12, 6, 1, 3, h); P(c, 6, 3, 1, 1, H); P(c, 10, 3, 1, 1, H);
    // eyes
    P(c, 7, 6, 2, 2, '#24162e'); P(c, 7, 6, 1, 1, '#ff8aa6'); P(c, 10, 6, 2, 2, '#24162e'); P(c, 10, 6, 1, 1, '#ff8aa6');
    P(c, 9, 8, 1, 1, '#b5445e');
    // flower ornament
    P(c, 4, 2, 2, 2, g); P(c, 5, 3, 1, 1, r); P(c, 4, 2, 1, 1, '#fff3c4');
    // rank accents
    if (lvl === 2) {
      P(c, 16, 3, 1, 5, f); P(c, 0, 11, 2, 1, r); P(c, 12, 11, 2, 1, f); P(c, 6, 16, 1, 1, g);
    } else if (lvl === 3) {
      P(c, 16, 2, 1, 7, '#ffcf5a'); P(c, 16, 4, 1, 3, '#ffffff'); P(c, 15, 10, 2, 1, '#ffe9a8');
      P(c, 6, 16, 1, 1, g); P(c, 11, 16, 1, 1, g); P(c, 12, 11, 2, 1, g); P(c, 7, 11, 1, 1, g); P(c, 10, 11, 1, 1, g);
      P(c, 0, 9, 2, 2, R); P(c, 4, 1, 1, 1, f); P(c, 5, 2, 1, 1, f);
    }
  };

  /* ---------------- HEX — Veil Sorcerer ---------------- */
  S.towerPainters.hex = function (c, lvl, frame) {
    const h = '#ece9ff', H = '#a99bd6', s = '#f6c99b', d = '#cf936c';
    const t = '#272b58', T = '#151834', l = '#454b8c', cV = '#b77bff', C = '#6d3ad6', cw = '#f2e6ff', g = '#ffd166', G = '#b7852f';
    // coat tails behind
    if (frame === 0) {
      P(c, 1, 12, 4, 2, T); P(c, 0, 14, 4, 3, t); P(c, 1, 17, 3, 2, T); P(c, 0, 19, 3, 1, C);
    } else {
      P(c, 1, 11, 4, 2, t); P(c, 0, 13, 4, 3, T); P(c, 1, 16, 3, 3, t); P(c, 0, 19, 4, 1, C);
    }
    // legs
    P(c, 7, 17, 3, 4, O); P(c, 10, 17, 3, 4, O);
    P(c, 7, 17, 2, 3, T); P(c, 11, 17, 2, 3, T);
    P(c, 7, 20, 3, 1, '#3a3f73'); P(c, 10, 20, 3, 1, '#3a3f73'); P(c, 8, 20, 1, 1, l); P(c, 11, 20, 1, 1, l);
    // torso coat
    P(c, 5, 10, 9, 8, O);
    P(c, 6, 11, 7, 6, t); P(c, 11, 11, 2, 5, T); P(c, 6, 11, 1, 4, l);
    P(c, 6, 14, 7, 1, '#8a5cff'); P(c, 9, 14, 1, 1, cw); P(c, 8, 15, 3, 1, C);
    P(c, 6, 16, 2, 1, cV); P(c, 10, 16, 3, 1, C);
    // left arm & open hand
    P(c, 2, 11, 4, 5, O); P(c, 3, 12, 2, 3, t); P(c, 4, 14, 1, 1, T);
    P(c, 2, 15, 3, 2, O); P(c, 3, 15, 1, 1, s); P(c, 3, 16, 2, 1, C);
    // right arm raised
    P(c, 12, 11, 4, 4, O); P(c, 13, 12, 2, 2, t); P(c, 14, 13, 1, 1, T);
    P(c, 14, 9, 3, 3, O); P(c, 15, 10, 1, 1, s); P(c, 15, 11, 1, 1, d);
    // head
    P(c, 6, 1, 6, 1, O); P(c, 5, 2, 8, 1, O); P(c, 4, 3, 10, 6, O); P(c, 5, 9, 8, 1, O);
    // messy white hair
    P(c, 4, 2, 2, 2, h); P(c, 12, 2, 2, 2, h); P(c, 8, 0, 2, 2, h); P(c, 6, 1, 1, 2, H); P(c, 12, 1, 1, 2, H);
    P(c, 6, 2, 6, 1, h); P(c, 5, 3, 8, 2, h); P(c, 5, 5, 1, 3, h); P(c, 12, 5, 1, 3, H);
    // face
    P(c, 6, 5, 6, 3, s); P(c, 11, 5, 1, 3, d);
    // bangs
    P(c, 5, 4, 2, 2, h); P(c, 9, 4, 2, 2, h); P(c, 11, 4, 1, 2, H); P(c, 7, 4, 1, 1, cw);
    // glowing violet eyes
    P(c, 6, 6, 2, 2, '#241a40'); P(c, 6, 7, 2, 1, cV); P(c, 6, 6, 1, 1, cw);
    P(c, 10, 6, 2, 2, '#241a40'); P(c, 10, 7, 2, 1, cV); P(c, 10, 6, 1, 1, cw);
    // high collar
    P(c, 5, 8, 8, 3, O); P(c, 6, 9, 6, 1, t); P(c, 7, 8, 4, 1, t); P(c, 8, 9, 2, 1, cV); P(c, 6, 9, 1, 1, l);
    // floating veil orb
    if (lvl === 1) {
      P(c, 13, 4, 2, 1, C); P(c, 12, 5, 4, 1, cV); P(c, 12, 6, 4, 1, C); P(c, 13, 7, 2, 1, C);
      P(c, 12, 5, 1, 1, cw); P(c, 13, 6, 1, 1, cw);
    } else if (lvl === 2) {
      P(c, 13, 3, 2, 1, C); P(c, 12, 4, 4, 2, cV); P(c, 12, 6, 4, 1, C); P(c, 13, 7, 2, 1, C);
      P(c, 12, 5, 1, 1, cw); P(c, 13, 4, 1, 1, cw); P(c, 16, 6, 1, 1, cV); P(c, 11, 7, 1, 1, C);
    } else {
      P(c, 13, 2, 2, 1, g); P(c, 12, 3, 4, 1, C); P(c, 11, 4, 6, 2, cV); P(c, 12, 6, 4, 1, C); P(c, 13, 7, 2, 1, '#3b1d8f');
      P(c, 12, 4, 1, 2, cw); P(c, 13, 3, 1, 1, cw); P(c, 16, 6, 1, 1, g); P(c, 11, 7, 1, 1, g); P(c, 15, 3, 1, 1, cw);
      P(c, 12, 11, 2, 1, g); P(c, 9, 4, 1, 1, g);
    }
  };

  /* ---------------- STAR — Nova Fist ---------------- */
  S.towerPainters.star = function (c, lvl, frame) {
    const h = '#e84a5f', H = '#ff8a7a', HD = '#a82446', s = '#f6c08a', d = '#cf8a5f';
    const t = '#263c6b', T = '#172447', l = '#3e5a94', g = '#ffd166', G = '#b7852f', p = '#1b1e33';
    const w = '#f4efe2', cY = '#6ff3ff', CY = '#2b9fe0';
    // legs & boots
    P(c, 6, 17, 3, 4, O); P(c, 9, 17, 3, 4, O);
    P(c, 6, 17, 2, 3, p); P(c, 10, 17, 2, 3, p);
    P(c, 6, 19, 2, 2, T); P(c, 10, 19, 2, 2, T); P(c, 6, 20, 2, 1, l); P(c, 10, 20, 2, 1, l);
    // torso battle vest
    P(c, 5, 11, 9, 7, O);
    P(c, 6, 12, 7, 5, t); P(c, 11, 12, 2, 4, T); P(c, 7, 13, 1, 3, l);
    P(c, 8, 12, 3, 2, s); P(c, 9, 14, 1, 1, d);
    P(c, 6, 12, 1, 4, g); P(c, 12, 12, 1, 4, g);
    P(c, 6, 16, 7, 1, O); P(c, 7, 16, 1, 1, g); P(c, 11, 16, 1, 1, g); P(c, 9, 16, 1, 1, '#fff3c4');
    // left arm & fist with ki
    P(c, 2, 12, 4, 5, O); P(c, 3, 13, 2, 3, s); P(c, 4, 14, 1, 2, d); P(c, 3, 16, 2, 1, g);
    P(c, 1, 14, 1, 2, cY); P(c, 2, 14, 1, 1, cY); P(c, 1, 16, 2, 1, CY);
    // right arm raised & fist with ki
    P(c, 13, 11, 3, 4, O); P(c, 14, 12, 1, 3, s); P(c, 14, 11, 2, 1, g);
    P(c, 13, 7, 4, 4, O); P(c, 14, 8, 2, 2, s); P(c, 15, 9, 1, 1, d);
    P(c, 16, 7, 2, 2, cY); P(c, 15, 6, 3, 1, cY); P(c, 17, 9, 1, 2, CY); P(c, 13, 6, 1, 1, CY); P(c, 16, 10, 1, 1, CY);
    // head
    P(c, 6, 1, 6, 1, O); P(c, 5, 2, 8, 1, O); P(c, 4, 3, 10, 6, O); P(c, 5, 9, 8, 1, O);
    // flame-crimson spiky hair
    P(c, 7, 0, 2, 2, h); P(c, 10, 1, 2, 2, h); P(c, 5, 1, 2, 2, H); P(c, 12, 1, 2, 2, HD);
    P(c, 3, 3, 2, 3, h); P(c, 13, 3, 2, 3, HD); P(c, 6, 2, 6, 1, h); P(c, 5, 3, 8, 2, h); P(c, 7, 2, 2, 1, H);
    // face
    P(c, 6, 5, 6, 4, s); P(c, 11, 5, 1, 4, d);
    // bangs
    P(c, 5, 4, 2, 2, h); P(c, 8, 4, 1, 2, h); P(c, 10, 4, 2, 2, h); P(c, 6, 4, 1, 1, H);
    // fierce eyes & grin
    P(c, 5, 5, 2, 1, HD); P(c, 10, 5, 2, 1, HD);
    P(c, 6, 6, 2, 1, '#10222e'); P(c, 7, 6, 1, 1, cY); P(c, 10, 6, 2, 1, '#10222e'); P(c, 10, 6, 1, 1, cY);
    P(c, 8, 8, 2, 1, '#6b2a35'); P(c, 9, 8, 1, 1, w);
    // rank accents
    if (lvl === 2) {
      P(c, 2, 10, 4, 2, O); P(c, 3, 10, 2, 1, g); P(c, 5, 0, 1, 1, H); P(c, 17, 5, 1, 1, cY);
    } else if (lvl === 3) {
      P(c, 2, 10, 4, 2, O); P(c, 3, 10, 2, 1, g); P(c, 12, 11, 2, 1, g);
      P(c, 16, 6, 1, 2, cY); P(c, 17, 8, 1, 2, CY); P(c, 0, 15, 1, 2, cY); P(c, 8, 13, 1, 1, g); P(c, 10, 13, 1, 1, g);
      P(c, 5, 0, 2, 1, H); P(c, 11, 0, 1, 1, h);
    }
  };

  /* ---------------- STORM — Thunder Drummer ---------------- */
  S.towerPainters.storm = function (c, lvl, frame) {
    const h = '#272154', H = '#4c43a0';
    const s = '#f6c99b', d = '#cf936c';
    const t = '#262e6c', T = '#161a45', l = '#4354ad';
    const y = '#ffd84a', Y = '#fff3a8', YD = '#c98a1e';
    const cY = '#7df9ff', CY = '#22a9d6';
    const w = '#f4efe2', r = '#e0503a', R = '#8e2a20', g = '#e8c07a', G = '#a87b35';
    // haori tail fluttering behind (viewer's left)
    if (frame === 0) {
      P(c, 0, 13, 3, 2, T); P(c, 0, 15, 2, 3, t); P(c, 0, 18, 2, 1, y);
    } else {
      P(c, 0, 14, 3, 2, t); P(c, 0, 16, 2, 3, T); P(c, 1, 19, 2, 1, Y);
    }
    // legs & straw sandals
    P(c, 8, 17, 3, 4, O); P(c, 11, 17, 3, 4, O);
    P(c, 8, 17, 2, 3, t); P(c, 12, 17, 2, 3, t);
    P(c, 8, 19, 2, 1, r); P(c, 12, 19, 2, 1, r);
    P(c, 8, 20, 3, 1, g); P(c, 11, 20, 3, 1, g); P(c, 9, 20, 1, 1, Y); P(c, 12, 20, 1, 1, Y);
    // torso
    P(c, 7, 10, 8, 7, O);
    P(c, 8, 11, 6, 5, t); P(c, 13, 11, 1, 5, T); P(c, 8, 11, 1, 3, l);
    // lightning sash
    P(c, 9, 11, 1, 1, y); P(c, 10, 12, 1, 1, Y); P(c, 11, 13, 1, 1, y); P(c, 12, 14, 1, 1, y); P(c, 10, 11, 1, 1, y);
    // obi belt
    P(c, 8, 15, 6, 1, g); P(c, 10, 15, 2, 1, y); P(c, 8, 16, 6, 1, T);
    // taiko drum (viewer's left)
    P(c, 2, 10, 5, 1, O); P(c, 1, 11, 1, 5, O); P(c, 7, 11, 1, 5, O); P(c, 2, 16, 5, 1, O);
    P(c, 2, 11, 5, 5, y); P(c, 2, 11, 1, 5, YD); P(c, 6, 11, 1, 5, YD);
    P(c, 3, 12, 3, 3, w); P(c, 3, 12, 3, 1, '#fffdf2');
    P(c, 4, 13, 1, 1, T); P(c, 3, 14, 1, 1, t); P(c, 5, 13, 1, 1, t);
    P(c, 3, 11, 1, 1, Y); P(c, 5, 11, 1, 1, Y); P(c, 3, 15, 1, 1, YD); P(c, 5, 15, 1, 1, YD);
    // left hand on drum head
    P(c, 5, 9, 2, 2, s); P(c, 6, 10, 1, 1, d);
    // right arm raised with drumstick
    P(c, 14, 10, 4, 5, O);
    P(c, 15, 11, 2, 2, t); P(c, 16, 12, 1, 1, T); P(c, 15, 11, 1, 1, l);
    P(c, 15, 2, 2, 9, O);
    P(c, 15, 3, 2, 7, g); P(c, 16, 3, 1, 7, G); P(c, 15, 3, 1, 3, Y);
    P(c, 14, 1, 1, 2, CY); P(c, 17, 1, 1, 1, CY); P(c, 15, 0, 2, 3, cY); P(c, 15, 1, 1, 1, '#ffffff'); P(c, 16, 0, 1, 1, Y);
    P(c, 14, 10, 2, 2, s); P(c, 15, 11, 1, 1, d);
    // spiky hair behind head
    P(c, 7, 0, 2, 2, h); P(c, 10, 0, 2, 1, H); P(c, 12, 1, 2, 2, h);
    P(c, 4, 2, 2, 3, h); P(c, 3, 4, 2, 2, h); P(c, 4, 3, 1, 1, H);
    P(c, 14, 2, 2, 3, H); P(c, 14, 4, 1, 2, h);
    P(c, 9, 1, 1, 2, y); P(c, 10, 2, 1, 1, Y);
    // head outline
    P(c, 8, 1, 4, 1, O); P(c, 6, 2, 8, 1, O); P(c, 5, 3, 10, 5, O); P(c, 6, 8, 8, 1, O);
    // hair top
    P(c, 7, 2, 6, 1, h); P(c, 6, 3, 2, 2, h); P(c, 12, 3, 2, 2, h); P(c, 8, 2, 1, 1, H);
    // face
    P(c, 7, 4, 7, 4, s); P(c, 13, 4, 1, 4, d);
    // bangs
    P(c, 7, 3, 1, 1, h); P(c, 9, 3, 2, 2, h); P(c, 12, 3, 1, 1, h);
    // hachimaki headband with fluttering tails
    P(c, 6, 4, 8, 1, y); P(c, 9, 4, 2, 1, Y); P(c, 13, 4, 1, 1, YD);
    if (frame === 0) { P(c, 3, 4, 3, 1, Y); P(c, 2, 5, 2, 1, y); P(c, 1, 6, 2, 1, YD); }
    else { P(c, 3, 5, 3, 1, y); P(c, 2, 6, 2, 1, Y); P(c, 1, 7, 2, 1, y); }
    // eyes & grin
    P(c, 7, 5, 2, 2, O); P(c, 7, 5, 1, 1, cY); P(c, 11, 5, 2, 2, O); P(c, 11, 5, 1, 1, cY);
    P(c, 9, 7, 2, 1, '#5a2a22'); P(c, 10, 7, 1, 1, w);
    // red scarf collar
    P(c, 7, 9, 6, 1, r); P(c, 8, 9, 2, 1, R); P(c, 11, 9, 2, 1, R);
    // rank accents
    if (lvl === 2) {
      P(c, 16, 9, 1, 1, cY); P(c, 1, 8, 1, 1, cY); P(c, 2, 7, 1, 1, CY); P(c, 17, 2, 1, 1, cY);
      P(c, 8, 10, 2, 1, y); P(c, 8, 10, 1, 1, Y);
    } else if (lvl === 3) {
      P(c, 16, 9, 1, 1, cY); P(c, 17, 2, 1, 1, cY); P(c, 17, 0, 1, 1, '#ffffff');
      P(c, 2, 8, 1, 2, cY); P(c, 1, 9, 1, 1, cY); P(c, 3, 7, 1, 1, CY); P(c, 0, 8, 1, 1, Y);
      P(c, 17, 5, 1, 2, cY); P(c, 14, 0, 1, 1, y); P(c, 10, 13, 2, 2, y); P(c, 11, 13, 1, 1, Y);
      P(c, 8, 10, 2, 1, y); P(c, 9, 10, 1, 1, Y);
    }
  };

  /* ---------------- SHRINE — Shrine Maiden ---------------- */
  S.towerPainters.shrine = function (c, lvl, frame) {
    const h = '#2c2552', H = '#4f4588', hh = '#6d60aa';
    const s = '#f6c99b', d = '#cf936c';
    const w = '#f7f3ea', W = '#c9c2b2';
    const r = '#e0485a', R = '#982b3f', l = '#ff7d8e';
    const y = '#ffd166', Y = '#fff3c4', YD = '#b7852f';
    const pk = '#ff9ec4', PK = '#ff6fa5', pw = '#ffe1ec';
    const g = '#e8c07a', G = '#a87b35';
    // long hair tail behind, swaying
    if (frame === 0) {
      P(c, 3, 8, 2, 5, h); P(c, 2, 10, 2, 4, H); P(c, 2, 14, 2, 3, h); P(c, 1, 17, 2, 2, H); P(c, 0, 19, 2, 1, h); P(c, 2, 9, 1, 2, hh);
    } else {
      P(c, 3, 8, 2, 4, h); P(c, 2, 11, 2, 4, H); P(c, 1, 15, 2, 3, h); P(c, 0, 18, 2, 2, H); P(c, 1, 13, 1, 2, hh); P(c, 0, 14, 1, 1, hh);
    }
    // white tabi under the hakama
    P(c, 4, 20, 1, 1, O); P(c, 5, 20, 4, 1, w); P(c, 6, 20, 2, 1, W);
    P(c, 9, 20, 1, 1, O); P(c, 10, 20, 4, 1, w); P(c, 11, 20, 2, 1, W); P(c, 14, 20, 1, 1, O);
    // hakama skirt (pleated crimson)
    P(c, 4, 14, 1, 3, O); P(c, 13, 14, 1, 3, O);
    P(c, 3, 17, 1, 3, O); P(c, 14, 17, 1, 3, O);
    P(c, 5, 14, 8, 4, r); P(c, 4, 17, 10, 3, r);
    P(c, 6, 15, 1, 4, R); P(c, 8, 15, 1, 4, R); P(c, 10, 15, 1, 4, R); P(c, 12, 15, 1, 4, R);
    P(c, 5, 14, 1, 3, l); P(c, 4, 17, 1, 2, l); P(c, 7, 17, 1, 2, R); P(c, 11, 17, 1, 2, R);
    P(c, 4, 19, 10, 1, R); P(c, 7, 14, 1, 1, l); P(c, 11, 14, 1, 1, l);
    // kosode torso
    P(c, 4, 9, 1, 4, O); P(c, 13, 9, 1, 4, O);
    P(c, 5, 10, 8, 3, w); P(c, 12, 10, 1, 3, W); P(c, 5, 10, 1, 2, W);
    // red collar V
    P(c, 6, 10, 1, 1, r); P(c, 7, 11, 1, 1, r); P(c, 8, 12, 1, 1, r);
    P(c, 11, 10, 1, 1, r); P(c, 10, 11, 1, 1, r); P(c, 9, 12, 1, 1, r);
    // gold obi sash with pink cord
    P(c, 4, 13, 1, 1, O); P(c, 13, 13, 1, 1, O);
    P(c, 5, 13, 8, 1, y); P(c, 5, 13, 1, 1, Y); P(c, 12, 13, 1, 1, YD); P(c, 8, 13, 2, 1, R); P(c, 9, 13, 1, 1, PK);
    // left hanging sleeve with hand
    P(c, 1, 10, 4, 6, O);
    P(c, 2, 11, 2, 3, w); P(c, 3, 11, 1, 3, W); P(c, 2, 13, 2, 1, W);
    P(c, 2, 14, 2, 1, r); P(c, 3, 14, 1, 1, R);
    P(c, 2, 15, 2, 1, s);
    // gohei wand raised on the right
    P(c, 15, 0, 2, 10, O);
    P(c, 15, 1, 2, 8, g); P(c, 16, 1, 1, 8, G); P(c, 15, 1, 1, 3, Y);
    P(c, 15, 0, 2, 1, y); P(c, 15, 0, 1, 1, Y); P(c, 16, 0, 1, 1, YD);
    // zigzag paper streamers (shide)
    P(c, 13, 1, 2, 1, w); P(c, 14, 1, 1, 1, W);
    P(c, 12, 2, 2, 1, W); P(c, 13, 2, 1, 1, w);
    P(c, 12, 3, 2, 1, w); P(c, 13, 3, 1, 1, '#ffffff');
    P(c, 13, 4, 2, 1, W); P(c, 14, 4, 1, 1, w);
    P(c, 13, 5, 2, 1, w); P(c, 14, 5, 1, 1, W);
    P(c, 17, 2, 1, 1, w); P(c, 17, 3, 1, 1, W); P(c, 17, 4, 1, 1, w); P(c, 17, 5, 1, 1, W);
    // right arm & hand gripping the wand
    P(c, 12, 11, 4, 4, O); P(c, 13, 12, 2, 2, w); P(c, 14, 13, 1, 1, W);
    P(c, 14, 9, 3, 3, O); P(c, 15, 10, 1, 1, s); P(c, 15, 11, 1, 1, d);
    // head outline
    P(c, 7, 1, 4, 1, O); P(c, 5, 2, 8, 1, O); P(c, 4, 3, 1, 6, O); P(c, 13, 3, 1, 6, O);
    P(c, 5, 9, 8, 1, O);
    // hair top & straight hime bangs
    P(c, 6, 2, 6, 1, h); P(c, 5, 3, 8, 1, h); P(c, 7, 3, 2, 1, H); P(c, 10, 3, 1, 1, hh);
    P(c, 5, 4, 8, 1, h); P(c, 6, 4, 1, 1, H); P(c, 11, 4, 1, 1, H);
    // face
    P(c, 5, 5, 8, 4, s); P(c, 11, 5, 2, 4, d);
    // side locks framing the face
    P(c, 5, 5, 1, 4, h); P(c, 12, 5, 1, 4, h); P(c, 5, 8, 1, 1, H);
    // eyes
    P(c, 7, 6, 2, 2, '#3a2148'); P(c, 7, 7, 2, 1, PK); P(c, 7, 6, 1, 1, pw);
    P(c, 10, 6, 2, 2, '#3a2148'); P(c, 10, 7, 2, 1, PK); P(c, 10, 6, 1, 1, pw);
    // blush & smile
    P(c, 6, 8, 1, 1, '#ff9eb5'); P(c, 11, 8, 1, 1, '#e88a9e'); P(c, 8, 8, 2, 1, '#b5445e');
    // neck
    P(c, 7, 9, 2, 1, s); P(c, 9, 9, 1, 1, d);
    // sakura kanzashi ornament (viewer's left)
    P(c, 2, 3, 2, 2, pk); P(c, 3, 2, 1, 2, pw); P(c, 3, 4, 2, 1, PK); P(c, 4, 3, 1, 1, y);
    // drifting petals
    if (frame === 0) { P(c, 12, 6, 1, 1, pw); P(c, 0, 11, 1, 1, pk); }
    else { P(c, 13, 6, 1, 1, pw); P(c, 12, 8, 1, 1, pk); P(c, 0, 12, 1, 1, pw); }
    // rank accents
    if (lvl === 2) {
      P(c, 1, 8, 1, 1, pk); P(c, 2, 7, 1, 1, pw); P(c, 16, 6, 1, 1, pk); P(c, 13, 7, 1, 1, pw);
      P(c, 6, 12, 1, 1, y); P(c, 11, 12, 1, 1, y); P(c, 0, 8, 1, 1, PK);
    } else if (lvl === 3) {
      P(c, 1, 8, 1, 1, pk); P(c, 2, 7, 1, 1, pw); P(c, 0, 8, 1, 1, PK); P(c, 16, 6, 1, 1, pk);
      P(c, 13, 7, 1, 1, pw); P(c, 16, 8, 1, 1, y); P(c, 17, 7, 1, 1, Y); P(c, 17, 6, 1, 1, pk);
      P(c, 15, 2, 1, 1, pw); P(c, 16, 2, 1, 1, PK);
      P(c, 6, 12, 1, 1, y); P(c, 11, 12, 1, 1, y); P(c, 5, 15, 1, 1, y); P(c, 12, 15, 1, 1, y);
      P(c, 8, 17, 1, 1, y); P(c, 4, 18, 1, 1, y);
    }
  };
})();
