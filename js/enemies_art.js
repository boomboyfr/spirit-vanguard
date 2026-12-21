/* Spirit Vanguard — pixel painters for rift enemies & bosses */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites, P = S.P, O = S.OUT;

  const RED = '#d94b3d', RD = '#8f2635', RL = '#ff7a5c', HORN = '#f3e2c2', HORND = '#c2a67f';
  const EYE = '#ffe066', MOUTH = '#2b1420', TOOTH = '#fff4e0', CLOTH = '#3a2a4f';

  S.enemyPainters.imp = function (c, f) {
    // legs
    P(c, 6, 13, 3, 4, O); P(c, 10, 13, 3, 4, O);
    P(c, 6, 14, 2, 2, RD); P(c, 10, 14, 2, 2, RD);
    P(c, 6, 16, 2, 1, '#4a2433'); P(c, 10, 16, 2, 1, '#4a2433');
    // torso
    P(c, 4, 8, 10, 7, O); P(c, 5, 9, 8, 4, RED); P(c, 11, 9, 2, 4, RD); P(c, 6, 10, 2, 2, RL);
    P(c, 5, 12, 8, 1, '#4a355f'); P(c, 7, 13, 4, 1, CLOTH); P(c, 8, 13, 1, 1, '#6a5590');
    // club arm
    const b = f ? 1 : 0;
    P(c, 12, 9 + b, 3, 2, O); P(c, 13, 9 + b, 2, 1, RD);
    P(c, 15 - (f ? 1 : 0), 1 + b, 3, 10, O);
    P(c, 16 - (f ? 1 : 0), 2 + b, 1, 8, '#9a6742');
    P(c, 15, 1 + b, 2, 1, '#b98358');
    P(c, 14 - (f ? 1 : 0), 3 + b, 1, 1, '#aebbd0'); P(c, 17 - (f ? 1 : 0), 5 + b, 1, 1, '#aebbd0'); P(c, 14 - (f ? 1 : 0), 7 + b, 1, 1, '#aebbd0');
    // horns
    P(c, 3, 1, 2, 2, HORN); P(c, 4, 3, 2, 2, HORN); P(c, 3, 1, 1, 1, HORND);
    P(c, 13, 1, 2, 2, HORN); P(c, 12, 3, 2, 2, HORN); P(c, 14, 1, 1, 1, HORND);
    // head
    P(c, 3, 4, 12, 6, O); P(c, 4, 5, 10, 4, RED); P(c, 11, 5, 3, 4, RD); P(c, 5, 5, 3, 1, RL);
    P(c, 7, 3, 4, 2, O); P(c, 8, 4, 2, 1, RD);
    // eyes
    P(c, 5, 6, 3, 2, MOUTH); P(c, 10, 6, 3, 2, MOUTH);
    P(c, 6, 6, 2, 1, EYE); P(c, 11, 6, 2, 1, EYE);
    // grin
    P(c, 7, 8, 4, 1, MOUTH); P(c, 7, 8, 1, 1, TOOTH); P(c, 10, 8, 1, 1, TOOTH);
  };

  S.enemyPainters.mite = function (c, f) {
    const y = f ? 0 : 1;
    P(c, 7, 10 + y, 1, 2, HORN); P(c, 10, 10 + y, 1, 2, HORN);
    P(c, 6, 12 + y, 6, 5, O); P(c, 7, 13 + y, 4, 3, RED); P(c, 10, 14 + y, 1, 2, RD); P(c, 7, 13 + y, 1, 1, RL);
    P(c, 8, 14 + y, 1, 1, EYE); P(c, 10, 14 + y, 1, 1, EYE);
    P(c, 6, 16, 2, 1, RD); P(c, 10, 16, 2, 1, RD);
  };

  S.enemyPainters.wisp = function (c, f) {
    const CC = '#58e6ff', CD = '#2f9fdc', CP = '#1d5ea8', CL = '#d6fbff', DK = '#10223a';
    // flickering top
    P(c, 9 + (f ? -1 : 0), 1, 2, 2, CL); P(c, 8, 3, 4, 2, CC);
    // body
    P(c, 7, 4, 6, 1, CD); P(c, 5, 5, 9, 3, CC); P(c, 4, 8, 11, 4, CC); P(c, 5, 12, 9, 2, CD);
    // shading & highlight
    P(c, 11, 7, 3, 5, CD); P(c, 6, 6, 2, 3, CL); P(c, 5, 9, 2, 2, CD); P(c, 9, 6, 2, 1, CL);
    // face
    P(c, 7, 8, 1, 2, DK); P(c, 10, 8, 1, 2, DK); P(c, 8, 11, 2, 1, DK); P(c, 12, 9, 1, 1, CP);
    // arms
    P(c, 2, 8 + (f ? 1 : 0), 2, 1, CD); P(c, 14, 8 + (f ? 0 : 1), 2, 1, CD);
    // tail wisps
    if (f === 0) { P(c, 5, 14, 2, 2, CD); P(c, 11, 13, 2, 2, CP); P(c, 8, 14, 3, 1, CD); P(c, 8, 15, 2, 1, CP); }
    else { P(c, 6, 14, 2, 2, CP); P(c, 10, 14, 2, 1, CD); P(c, 9, 15, 2, 1, CD); }
    // outline hints
    P(c, 3, 10, 1, 2, CP); P(c, 14, 10, 1, 2, CP);
  };

  S.enemyPainters.brute = function (c, f) {
    const AR = '#7d8aa0', AL = '#aebbd0', AD = '#48536a', GOLD = '#e0aa4a', R = '#b23a3a', RDD = '#7e2333';
    // legs
    P(c, 3, 14, 5, 3, O); P(c, 10, 14, 5, 3, O); P(c, 4, 14, 3, 3, AD); P(c, 11, 14, 3, 3, AD); P(c, 4, 15, 3, 1, AR);
    // weapon behind
    const b = f ? 1 : 0;
    P(c, 15, 1 + b, 3, 12, O); P(c, 16, 2 + b, 1, 10, '#5a6478'); P(c, 15, 1 + b, 2, 1, '#8d99ad');
    P(c, 14, 3 + b, 1, 1, AL); P(c, 17, 5 + b, 1, 1, AL); P(c, 14, 7 + b, 1, 1, AL); P(c, 17, 9 + b, 1, 1, AL);
    // body armor
    P(c, 2, 7, 14, 8, O); P(c, 3, 8, 12, 6, AR); P(c, 4, 8, 2, 6, AL); P(c, 12, 8, 3, 6, AD);
    P(c, 3, 12, 12, 2, AD); P(c, 7, 8, 4, 1, GOLD); P(c, 8, 9, 2, 2, GOLD); P(c, 9, 10, 1, 1, '#fff3c4');
    P(c, 4, 14, 8, 1, '#3a4258');
    // pauldrons
    P(c, 0, 6, 4, 4, O); P(c, 1, 7, 2, 2, AL); P(c, 1, 9, 2, 1, AD); P(c, 0, 5, 1, 1, GOLD);
    P(c, 14, 6, 4, 4, O); P(c, 15, 7, 2, 2, AR); P(c, 15, 9, 2, 1, AD); P(c, 17, 5, 1, 1, GOLD);
    // head
    P(c, 4, 1, 2, 2, HORN); P(c, 12, 1, 2, 2, HORN); P(c, 4, 1, 1, 1, HORND); P(c, 13, 1, 1, 1, HORND);
    P(c, 5, 2, 8, 6, O); P(c, 6, 3, 6, 4, R); P(c, 11, 3, 2, 4, RDD); P(c, 6, 3, 3, 1, '#d65a4a');
    P(c, 5, 4, 8, 1, AD); P(c, 6, 5, 1, 1, TOOTH); P(c, 11, 5, 1, 1, TOOTH);
    P(c, 7, 5, 2, 1, MOUTH); P(c, 10, 5, 1, 1, MOUTH); P(c, 7, 5, 1, 1, EYE); P(c, 10, 5, 1, 1, EYE);
    P(c, 7, 6, 4, 1, MOUTH); P(c, 8, 6, 1, 1, TOOTH);
    // arm to club
    P(c, 12, 10, 3, 2, O); P(c, 13, 10, 2, 1, RDD);
  };

  S.enemyPainters.shade = function (c, f) {
    const CL = '#35275a', SH = '#221a42', TR = '#8f5cff', IN = '#0d0b1c', CY = '#6ff3ff';
    const b = f ? 0 : 1;
    // tattered bottom
    P(c, 4, 13, 3, 2 + b, O); P(c, 8, 13, 3, 3, O); P(c, 12, 13, 3, 1 + b, O);
    P(c, 5, 13, 1, 1, CL); P(c, 9, 13, 1, 2, CL); P(c, 12, 13, 1, 1, CL);
    // cloak
    P(c, 6, 1, 6, 1, O); P(c, 4, 2, 10, 2, O); P(c, 3, 4, 12, 6, O); P(c, 4, 10, 10, 4, O);
    P(c, 6, 2, 6, 1, CL); P(c, 5, 3, 8, 2, CL); P(c, 4, 5, 10, 5, CL); P(c, 5, 10, 8, 3, CL);
    P(c, 11, 4, 3, 6, SH); P(c, 5, 10, 2, 3, SH);
    P(c, 5, 3, 2, 1, '#5a4596'); P(c, 11, 3, 2, 1, '#5a4596');
    // hood void & glowing eyes
    P(c, 6, 4, 6, 5, IN); P(c, 7, 3, 4, 1, IN); P(c, 6, 9, 6, 1, SH);
    P(c, 7, 6, 1, 2, CY); P(c, 10, 6, 1, 2, CY);
    if (f) { P(c, 7, 7, 1, 1, '#d6fbff'); P(c, 10, 7, 1, 1, '#d6fbff'); }
    // trim tatters
    P(c, 5, 11, 1, 2, TR); P(c, 12, 11, 1, 2, TR); P(c, 8, 12, 1, 2, SH);
    // spectral hands
    P(c, 1, 8 + (f ? 1 : 0), 3, 2, O); P(c, 2, 8 + (f ? 1 : 0), 1, 1, '#5a4596');
    P(c, 14, 8 + (f ? 0 : 1), 3, 2, O); P(c, 15, 8 + (f ? 0 : 1), 1, 1, '#5a4596');
  };

  S.enemyPainters.splitter = function (c, f) {
    const GR = '#5bd36a', GD = '#2a8a52', GL = '#b8ff8a', GP = '#b06cff', GPD = '#6d3ad6', DK = '#173a30';
    if (!f) {
      P(c, 6, 6, 6, 1, O); P(c, 4, 7, 10, 2, O); P(c, 3, 9, 12, 7, O); P(c, 4, 16, 10, 1, O);
      P(c, 6, 7, 6, 1, GL); P(c, 5, 8, 8, 1, GR); P(c, 4, 9, 10, 6, GR); P(c, 11, 9, 3, 5, GD); P(c, 5, 8, 2, 3, GL);
      // hex core
      P(c, 8, 9, 2, 1, GP); P(c, 7, 10, 4, 2, GP); P(c, 8, 12, 2, 1, GPD); P(c, 8, 10, 2, 1, '#f2e6ff');
      // eyes & mouth
      P(c, 7, 13, 1, 1, DK); P(c, 10, 13, 1, 1, DK); P(c, 8, 14, 2, 1, GD);
      // drips
      P(c, 2, 11, 2, 2, GR); P(c, 14, 12, 2, 1, GD);
    } else {
      P(c, 5, 7, 8, 1, O); P(c, 3, 8, 12, 2, O); P(c, 2, 10, 14, 6, O); P(c, 3, 16, 12, 1, O);
      P(c, 5, 8, 8, 1, GL); P(c, 4, 9, 10, 1, GR); P(c, 3, 10, 12, 6, GR); P(c, 12, 10, 3, 5, GD); P(c, 4, 8, 2, 3, GL);
      P(c, 8, 10, 2, 1, GP); P(c, 7, 11, 4, 2, GP); P(c, 8, 13, 2, 1, GPD); P(c, 8, 11, 2, 1, '#f2e6ff');
      P(c, 6, 14, 1, 1, DK); P(c, 10, 14, 1, 1, DK); P(c, 8, 15, 2, 1, GD);
      P(c, 1, 13, 2, 2, GR); P(c, 15, 11, 2, 2, GD);
    }
  };

  S.enemyPainters.monk = function (c, f) {
    const RB = '#e09a3a', RD = '#a55b2c', RL = '#ffd27a', SK = '#f0bd8a', SKD = '#c88a5f', WOOD = '#6b4630';
    const b = f ? 1 : 0;
    // staff & lantern
    P(c, 15, 2, 2, 15, O); P(c, 16, 3, 1, 14, WOOD);
    P(c, 12, 2, 5, 1, O); P(c, 12, 6, 5, 1, O);
    P(c, 13, 3 + b, 3, 3, O); P(c, 14, 3 + b, 1, 3, '#ffd166'); P(c, 13, 4 + b, 3, 1, '#ffb347'); P(c, 14, 4 + b, 1, 1, '#fff3c4');
    P(c, 14, 1 + b, 1, 2, '#6b4630');
    // robe
    P(c, 4, 8, 10, 8, O); P(c, 5, 9, 8, 6, RB); P(c, 11, 9, 2, 5, RD); P(c, 6, 9, 1, 3, RL);
    P(c, 5, 12, 8, 1, '#7a3b28'); P(c, 9, 12, 1, 1, '#ffd166'); P(c, 6, 15, 2, 1, RD); P(c, 9, 15, 2, 1, RD);
    // arm & hand to staff
    P(c, 12, 9 + b, 4, 2, O); P(c, 13, 9 + b, 2, 1, RB); P(c, 15, 10 + b, 1, 1, SK);
    // head
    P(c, 6, 2, 6, 1, O); P(c, 5, 3, 8, 5, O); P(c, 6, 4, 6, 3, SK); P(c, 10, 4, 2, 3, SKD); P(c, 7, 3, 2, 1, '#ffe2bd');
    P(c, 7, 5, 2, 1, '#4a2a25'); P(c, 10, 5, 1, 1, '#4a2a25'); P(c, 8, 6, 2, 1, SKD);
    // prayer beads
    P(c, 6, 8, 6, 1, '#5a3a2e'); P(c, 7, 8, 1, 1, '#ffd166'); P(c, 9, 8, 1, 1, '#ffd166'); P(c, 11, 8, 1, 1, '#ffd166');
    // feet
    P(c, 6, 16, 2, 1, '#4a2a25'); P(c, 10, 16, 2, 1, '#4a2a25');
  };

  /* ---------------- BOSS: Crimson Oni Lord (30x32) ---------------- */
  S.enemyPainters.oni_lord = function (c, f) {
    const R = '#c33d3d', RD = '#7e2333', RL = '#ee6a55', AR = '#3b3f55', AL = '#6a7392', AD = '#23263a', G = '#ffd166', GD = '#b7852f', HR = '#f2efe6', HRD = '#c2b6a0';
    const b = f ? 1 : 0;
    // flowing cape
    P(c, 3, 12, 7, 14, '#3a1524'); P(c, 0, 18, 6, 10, '#2a1020'); P(c, 4, 26, 7, 4, '#3a1524'); P(c, 1, 24, 3, 3, '#2a1020');
    P(c, 0, 18, 2, 1, '#7a2a3d'); P(c, 2, 27, 2, 1, '#7a2a3d');
    // legs
    P(c, 8, 24, 6, 7, O); P(c, 16, 24, 6, 7, O); P(c, 9, 25, 4, 4, AD); P(c, 17, 25, 4, 4, AD);
    P(c, 9, 27, 4, 1, G); P(c, 17, 27, 4, 1, G); P(c, 8, 28, 6, 3, O); P(c, 16, 28, 6, 3, O);
    P(c, 9, 29, 4, 1, AR); P(c, 17, 29, 4, 1, AR); P(c, 10, 29, 1, 1, AL); P(c, 18, 29, 1, 1, AL);
    // torso armor
    P(c, 7, 13, 16, 13, O); P(c, 8, 14, 14, 11, AR); P(c, 9, 15, 3, 8, AL); P(c, 19, 14, 3, 11, AD);
    P(c, 8, 22, 14, 3, AD); P(c, 8, 14, 14, 1, G);
    // chest glow
    P(c, 13, 16, 4, 4, '#3a1524'); P(c, 14, 17, 2, 2, '#ff8a3c'); P(c, 14, 17, 1, 1, '#ffe066'); P(c, 13, 19, 4, 1, GD);
    P(c, 10, 15, 2, 2, G); P(c, 18, 15, 2, 2, G);
    // pauldrons
    P(c, 2, 11, 7, 6, O); P(c, 3, 12, 5, 4, AR); P(c, 3, 12, 3, 2, AL); P(c, 3, 15, 5, 1, G);
    P(c, 21, 11, 7, 6, O); P(c, 22, 12, 5, 4, AR); P(c, 22, 12, 2, 2, AL); P(c, 22, 15, 5, 1, G);
    P(c, 2, 9, 2, 2, G); P(c, 5, 8, 2, 3, G); P(c, 23, 8, 2, 3, G); P(c, 26, 9, 2, 2, G);
    // left arm & claw
    P(c, 2, 17, 6, 6, O); P(c, 3, 18, 4, 4, R); P(c, 6, 19, 1, 3, RD); P(c, 2, 23, 5, 3, O); P(c, 3, 23, 3, 2, RD);
    // right arm holding kanabo
    P(c, 22, 16, 6, 6, O); P(c, 23, 17, 3, 4, R); P(c, 23, 17, 1, 3, RL);
    // kanabo behind hand
    const kx = 24, ky = 1 + b;
    P(c, kx, ky, 5, 20, O); P(c, kx + 1, ky + 1, 3, 18, '#6b4a3a'); P(c, kx + 1, ky + 1, 1, 16, '#8b644c');
    P(c, kx + 1, ky + 3, 3, 1, G); P(c, kx + 1, ky + 8, 3, 1, G); P(c, kx + 1, ky + 13, 3, 1, G);
    P(c, kx - 1, ky + 4, 1, 2, '#d5dbe8'); P(c, kx + 5, ky + 5, 1, 2, '#d5dbe8'); P(c, kx - 1, ky + 10, 1, 2, '#d5dbe8'); P(c, kx + 5, ky + 11, 1, 2, '#d5dbe8');
    P(c, kx + 2, ky, 2, 1, '#8b644c');
    P(c, 23, 19, 5, 4, O); P(c, 24, 20, 3, 2, R); P(c, 24, 20, 1, 1, RL);
    // mane behind head
    P(c, 6, 5, 4, 8, HRD); P(c, 20, 5, 4, 8, HRD); P(c, 5, 7, 2, 5, HRD); P(c, 23, 7, 2, 5, HRD);
    P(c, 7, 6, 2, 5, HR); P(c, 21, 6, 2, 5, HR);
    // horns
    P(c, 7, 1, 3, 3, O); P(c, 8, 0, 2, 2, HORN); P(c, 9, 2, 2, 5, HORN); P(c, 8, 0, 1, 1, HORND);
    P(c, 20, 1, 3, 3, O); P(c, 20, 0, 2, 2, HORN); P(c, 19, 2, 2, 5, HORN); P(c, 21, 0, 1, 1, HORND);
    // head
    P(c, 9, 5, 12, 1, O); P(c, 8, 6, 14, 7, O); P(c, 9, 13, 12, 2, O);
    P(c, 10, 6, 10, 1, R); P(c, 9, 7, 12, 6, R); P(c, 18, 7, 3, 6, RD); P(c, 10, 7, 4, 2, RL);
    // gold brow / circlet
    P(c, 10, 6, 10, 1, G); P(c, 14, 5, 2, 2, G); P(c, 14, 5, 1, 1, '#fff3c4');
    // brows & burning eyes
    P(c, 10, 8, 4, 1, '#3a1018'); P(c, 16, 8, 4, 1, '#3a1018');
    P(c, 11, 9, 3, 2, '#2b0d14'); P(c, 16, 9, 3, 2, '#2b0d14'); P(c, 12, 9, 2, 1, '#ffe066'); P(c, 16, 9, 2, 1, '#ffe066');
    // nose & snarling mouth
    P(c, 14, 10, 2, 2, RD);
    P(c, 11, 12, 8, 2, MOUTH); P(c, 12, 12, 1, 1, TOOTH); P(c, 15, 13, 1, 1, TOOTH); P(c, 18, 12, 1, 1, TOOTH);
    P(c, 12, 13, 6, 1, RD);
  };

  /* ---------------- BOSS: Storm Serpent (30x32) ---------------- */
  S.enemyPainters.serpent = function (c, f) {
    const BL = '#3a8fd0', BLT = '#8fe1ff', BD = '#1d4b8a', OO = '#0c1b35', BEL = '#f0e0b8', BELD = '#c9b088', G = '#ffd166', GD = '#b7852f', MN = '#f4f8ff', MN2 = '#b9d4ef', EY = '#ffe066', LT = '#d8fbff';
    const s = f ? 1 : 0;
    // lightning sparks
    P(c, 2, 9 + s, 2, 1, LT); P(c, 1, 11 + s, 1, 2, BLT); P(c, 27, 3 + s, 1, 2, LT); P(c, 25, 2 + s, 2, 1, BLT); P(c, 28, 20 - s, 2, 1, LT);
    // tail tip curling
    P(c, 0, 24 + s, 3, 2, OO); P(c, 1, 24 + s, 2, 1, BLT); P(c, 2, 26, 3, 2, OO); P(c, 3, 26, 2, 1, BL);
    // main coil
    P(c, 8, 21, 12, 2, OO); P(c, 5, 23, 18, 2, OO); P(c, 3, 25, 23, 5, OO); P(c, 5, 30, 20, 2, OO);
    P(c, 6, 24, 16, 1, BLT); P(c, 4, 26, 21, 1, BL); P(c, 4, 27, 21, 2, BL); P(c, 17, 27, 8, 2, BD); P(c, 5, 29, 19, 1, BD);
    P(c, 6, 23, 12, 1, BD);
    // coil stripes & belly
    P(c, 7, 26, 2, 1, BLT); P(c, 11, 26, 2, 1, BLT); P(c, 15, 26, 1, 1, BLT); P(c, 12, 27, 1, 2, BEL); P(c, 14, 27, 1, 2, BELD); P(c, 22, 28, 2, 1, BLT);
    // upper loop
    P(c, 5, 16, 13, 2, OO); P(c, 3, 18, 16, 5, OO); P(c, 5, 23, 12, 1, OO);
    P(c, 6, 17, 10, 1, BLT); P(c, 4, 19, 13, 3, BL); P(c, 5, 22, 11, 1, BD); P(c, 14, 18, 4, 4, BD);
    P(c, 7, 19, 2, 1, BLT); P(c, 11, 19, 2, 1, BLT); P(c, 8, 21, 3, 1, BEL); P(c, 12, 21, 2, 1, BELD);
    // neck rising
    P(c, 18, 12, 9, 12, OO); P(c, 19, 13, 7, 2, OO);
    P(c, 19, 15, 6, 8, BL); P(c, 24, 15, 2, 8, BD); P(c, 19, 15, 1, 7, BLT); P(c, 20, 17, 2, 1, BEL); P(c, 20, 20, 2, 1, BELD); P(c, 22, 14, 2, 1, BL);
    // white mane streaming left
    P(c, 11, 7, 6, 2, MN); P(c, 8, 9, 8, 2, MN); P(c, 10, 11, 6, 2, MN2); P(c, 7, 13, 8, 2, MN); P(c, 10, 15, 5, 2, MN2); P(c, 5, 10, 4, 1, MN2); P(c, 6, 14, 3, 1, MN);
    P(c, 12, 8, 6, 1, MN2); P(c, 9, 12, 5, 1, MN);
    // horns
    P(c, 17, 3 + s, 2, 4, OO); P(c, 18, 4 + s, 2, 3, G); P(c, 15, 4 + s, 2, 2, G); P(c, 20, 2 + s, 2, 2, OO); P(c, 21, 3 + s, 2, 2, G);
    // head
    P(c, 16, 6, 10, 2, OO); P(c, 14, 8, 14, 5, OO); P(c, 15, 13, 12, 2, OO);
    P(c, 17, 7, 8, 1, BLT); P(c, 15, 9, 12, 3, BL); P(c, 23, 9, 4, 3, BLT); P(c, 16, 12, 10, 1, BD);
    // eye
    P(c, 19, 9, 3, 2, OO); P(c, 20, 9, 2, 1, EY); P(c, 20, 10, 1, 1, '#ff8a3c');
    // snout & open jaw
    P(c, 24, 11, 5, 3, OO); P(c, 23, 12, 3, 1, '#7e1f35'); P(c, 25, 11, 3, 1, MN); P(c, 26, 13, 2, 1, MN); P(c, 23, 13, 1, 1, TOOTH);
    // whiskers
    P(c, 27, 9, 3, 1, G); P(c, 28, 13, 2, 1, GD); P(c, 29, 8, 1, 1, G);
    // fin spikes
    P(c, 25, 6, 2, 2, BLT); P(c, 27, 7, 2, 1, G);
  };

  /* ---------------- BOSS: Rift Sovereign (30x32) ---------------- */
  S.enemyPainters.sovereign = function (c, f) {
    const RB = '#2a1f4a', RD = '#170f30', RL = '#3d2d6e', M = '#b44bff', MD = '#6b3ad6', G = '#ffd166', GD = '#b7852f', BONE = '#f2e6d0', BONED = '#c9b896', V = '#0a0716', CY = '#7df5ff', RED = '#ff4d7a';
    const b = f ? 1 : 0;
    // floating rift shards
    P(c, 0, 8 + b, 3, 1, MD); P(c, 1, 7 + b, 1, 3, M); P(c, 0, 9 + b, 1, 1, CY);
    P(c, 27, 5 + (1 - b), 3, 1, MD); P(c, 28, 4 + (1 - b), 1, 3, M); P(c, 29, 6 + (1 - b), 1, 1, CY);
    P(c, 27, 15 - b, 2, 2, MD); P(c, 28, 14 - b, 1, 1, CY);
    // tattered cloak silhouette
    P(c, 10, 5, 10, 2, V); P(c, 7, 7, 16, 3, V); P(c, 5, 10, 20, 5, V); P(c, 3, 15, 24, 8, V);
    P(c, 1, 20, 6, 7, V); P(c, 23, 20, 6, 7, V);
    // cloak strips trailing at bottom
    P(c, 4, 27, 4, 3 + b, V); P(c, 10, 28, 4, 3, V); P(c, 16, 28, 4, 3 - b, V); P(c, 22, 27, 4, 3 + b, V);
    // robe fill
    P(c, 9, 6, 12, 4, RB); P(c, 7, 10, 16, 6, RB); P(c, 5, 16, 20, 8, RB); P(c, 3, 21, 5, 5, RB); P(c, 22, 21, 5, 5, RB);
    // folds & shade
    P(c, 11, 12, 2, 13, RL); P(c, 17, 12, 2, 12, RD); P(c, 14, 22, 2, 6, RD); P(c, 6, 17, 2, 8, RD); P(c, 22, 17, 2, 8, RD);
    P(c, 9, 8, 3, 2, RL); P(c, 11, 8, 2, 2, RL);
    // magenta inner lining
    P(c, 8, 26, 3, 2, MD); P(c, 13, 27, 4, 2, M); P(c, 19, 26, 3, 2, MD);
    // gold hem hints
    P(c, 4, 26, 3, 1, GD); P(c, 11, 27, 2, 1, G); P(c, 17, 27, 2, 1, G); P(c, 23, 26, 3, 1, GD);
    // shoulder collars
    P(c, 2, 11, 7, 7, V); P(c, 4, 12, 4, 4, RB); P(c, 2, 11, 2, 2, M); P(c, 6, 12, 1, 4, RL);
    P(c, 21, 11, 7, 7, V); P(c, 22, 12, 4, 4, RB); P(c, 26, 11, 2, 2, M); P(c, 23, 12, 1, 4, RD);
    // sleeves & clawed hands
    P(c, 1, 16, 6, 9, V); P(c, 2, 17, 4, 6, RB); P(c, 2, 22, 4, 1, MD);
    P(c, 23, 16, 6, 9, V); P(c, 24, 17, 4, 6, RB); P(c, 24, 22, 4, 1, MD);
    P(c, 2, 25, 4, 3, V); P(c, 3, 25, 3, 2, BONED); P(c, 2, 27, 1, 1, BONED); P(c, 5, 27, 1, 1, BONED);
    P(c, 24, 25, 4, 3, V); P(c, 25, 25, 3, 2, BONED); P(c, 25, 27, 1, 1, BONED); P(c, 28, 27, 1, 1, BONED);
    // orb in right claw
    P(c, 26, 23 + b, 2, 2, CY); P(c, 25, 24 + b, 1, 1, M); P(c, 27, 22 + b, 1, 1, M);
    // hood void
    P(c, 9, 6, 12, 10, V); P(c, 10, 6, 10, 1, RB); P(c, 8, 8, 2, 7, V); P(c, 20, 8, 2, 7, V);
    P(c, 9, 7, 2, 1, RL); P(c, 19, 7, 2, 1, RD);
    // bone mask
    P(c, 11, 9, 8, 2, BONE); P(c, 11, 11, 3, 3, BONE); P(c, 16, 11, 3, 3, BONE); P(c, 14, 9, 2, 5, BONED);
    P(c, 13, 13, 4, 2, V); P(c, 14, 13, 2, 1, BONE);
    // eyes: two main magenta, third eye cyan, small lower pair
    P(c, 11, 10, 3, 2, V); P(c, 16, 10, 3, 2, V); P(c, 12, 10, 2, 1, RED); P(c, 16, 10, 2, 1, RED);
    P(c, 14, 8, 2, 2, V); P(c, 14, 8, 1, 1, CY); P(c, 15, 9, 1, 1, M);
    P(c, 12, 12, 1, 1, CY); P(c, 17, 12, 1, 1, CY);
    // crown of horns
    P(c, 8, 3, 2, 5, V); P(c, 20, 3, 2, 5, V); P(c, 10, 2, 2, 5, V); P(c, 18, 2, 2, 5, V); P(c, 13, 0, 4, 6, V);
    P(c, 9, 4, 1, 3, G); P(c, 11, 3, 1, 3, G); P(c, 19, 4, 1, 3, G); P(c, 18, 3, 1, 3, G);
    P(c, 14, 1, 2, 4, G); P(c, 14, 2, 1, 2, '#fff3c4'); P(c, 12, 1, 1, 2, GD); P(c, 17, 1, 1, 2, GD);
    P(c, 13, 5, 4, 1, G); P(c, 15, 5, 1, 1, M);
  };
})();
