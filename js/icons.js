/* Spirit Vanguard — small pixel icons for arts & UI */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites;

  function fromMap(rows, pal, scale, pad) {
    const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
    const c = S.canvas((w + pad * 2) * scale, (h + pad * 2) * scale);
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    // Use the same dark edge as the sprites, inside the existing icon bounds.
    const rim=Math.max(1,Math.floor(scale/2));
    x.fillStyle='#0c101e';
    rows.forEach((row,ry)=>{
      for(let rx=0;rx<row.length;rx++) if(pal[row[rx]]) {
        x.fillRect((rx+pad)*scale-rim,(ry+pad)*scale-rim,scale+2*rim,scale+2*rim);
      }
    });
    rows.forEach((row, ry) => {
      for (let rx = 0; rx < row.length; rx++) {
        const col = pal[row[rx]];
        if (col) { x.fillStyle = col; x.fillRect((rx + pad) * scale, (ry + pad) * scale, scale, scale); }
      }
    });
    return c;
  }

  const MAPS = {
    gale: [
      '.....cccc...', '...cwwwwcc..', '..cww...sc..', '.cw..cc..s..',
      '.c..cwwc...c', 'c..cw..wc..c', 'c..cw..wc..c', 'c...cwwc..c.',
      '..s..cc..wc.', '..cs...wwc..', '..ccwwwwc...', '...cccc.....'
    ],
    ember: [
      '......f.....', '.....fFf....', '....fFFf..f.', '....fFyFffF.',
      '.f.fFFyyFFf.', '.ffFFyWyyFf.', '.fFFyyWWyFFf', 'fFFyWWWWyyFf',
      'fFyyWWWWyFFf', '.fFyyWWyyFf.', '..fFFyyFFf..', '...ffffff...'
    ],
    hex: [
      '....pppp....', '..ppCCCCpp..', '.pCCmmmmCCp.', '.pCmPpppPCp.',
      'pCmwppppppCp', 'pCmwpWWpppCp', 'pCmwppWWppCp', 'pCmwwppppPCp',
      '.pCmwwwwmCp.', '.pCCmmmmCCp.', '..ppCCCCpp..', '....pppp....'
    ],
    star: [
      '.....gg.....', '.....GG.....', '.g..gWWg..g.', '..G.gWWg.G..',
      '..gGGWWGGg..', 'gGGGWWWWGGGg', 'gGGGWWWWGGGg', '..gGGWWGGg..',
      '..G.gWWg.G..', '.g..gWWg..g.', '.....GG.....', '.....gg.....'
    ]
  };
  const PALS = {
    gale: { c: '#25e2ce', w: '#d6fff9', s: '#0b5566' },
    ember: { f: '#cf2a42', F: '#ff6c2c', y: '#ffbc36', W: '#fff6d0' },
    hex: { p: '#241040', C: '#6d3ad6', m: '#a56cff', w: '#e9d9ff', P: '#ff4d9a', W: '#fff3c4' },
    star: { g: '#ff8432', G: '#ffd166', W: '#fff8d6' }
  };

  S.artIcon = function (id, scale, pad) {
    return fromMap(MAPS[id], PALS[id], scale || 2, pad == null ? 2 : pad);
  };

  /* Title emblem: a crimson torii framing a violet rift inside a gold ring,
     with the six order colours as a bead arc along the base. 48x48 grid. */
  S.logoCrest = function (u) {
    const N = 48, cell = u || 8;
    const c = S.canvas(N * cell, N * cell);
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    const TAU = Math.PI * 2;
    const R = (gx, gy, gw, gh, col) => { x.fillStyle = col; x.fillRect(gx * cell, gy * cell, gw * cell, gh * cell); };

    /* roundel: outer gold ring, inner bezel, dark field */
    for (let gy = 0; gy < N; gy++) for (let gx = 0; gx < N; gx++) {
      const dx = gx + 0.5 - 24, dy = gy + 0.5 - 24, d = Math.sqrt(dx * dx + dy * dy);
      if (d > 23.5) continue;
      let col;
      if (d > 21.5) col = (dx + dy < -7) ? '#fff3c4' : (dx * 0.6 + dy > 13) ? '#a86a2a' : '#ffd166';
      else if (d > 20.2) col = '#2c3f66';
      else col = dy > 5 ? '#0b1220' : '#0f1a30';
      R(gx, gy, 1, 1, col);
    }

    /* everything below is clipped inside the bezel */
    x.save();
    x.beginPath(); x.arc(24 * cell, 24 * cell, 20.2 * cell, 0, TAU); x.clip();

    /* sky stars */
    [[11, 11], [36, 10], [14, 26], [37, 25], [19, 7], [30, 7]].forEach(([sx, sy], i) => R(sx, sy, 1, 1, i % 2 ? '#7df5ff' : '#b9d4ef'));

    /* violet rift shard behind the gate */
    for (let gy = 5; gy <= 34; gy++) {
      const t = Math.abs(gy + 0.5 - 19.5) / 12.5;
      if (t >= 1) continue;
      const x0 = Math.round(24 - (1 - t) * 6.2), x1 = Math.round(24 + (1 - t) * 6.2);
      const col = t < 0.24 ? '#bff8ff' : t < 0.5 ? '#7df5ff' : t < 0.82 ? '#b77bff' : '#6d3ad6';
      R(x0, gy, x1 - x0, 1, col);
    }
    /* rift glow halo cells */
    [[14, 19], [33, 18], [15, 25], [32, 26]].forEach(([sx, sy]) => R(sx, sy, 1, 1, '#4a2a9e'));

    /* torii gate */
    R(13, 37, 6, 1, '#1a2438'); R(29, 37, 6, 1, '#1a2438');
    R(14, 21, 3, 17, '#c8384a'); R(14, 21, 1, 17, '#e25a66'); R(16, 21, 1, 17, '#7a1f2c');
    R(31, 21, 3, 17, '#c8384a'); R(31, 21, 1, 17, '#e25a66'); R(33, 21, 1, 17, '#7a1f2c');
    R(9, 14, 2, 3, '#c8384a'); R(11, 15, 26, 3, '#c8384a'); R(37, 14, 2, 3, '#c8384a');
    R(11, 15, 26, 1, '#ff7a86'); R(11, 18, 26, 1, '#7a1f2c');
    R(12, 21, 24, 2, '#b23a46'); R(12, 21, 24, 1, '#e25a66'); R(12, 23, 24, 1, '#7a1f2c');
    R(20, 16, 8, 5, '#2a2038'); R(21, 17, 6, 3, '#ffd166'); R(23, 17, 2, 3, '#7a1f2c');

    /* six order beads along the lower arc */
    const beads = ['#55f2dc', '#ff9a3d', '#b77bff', '#ffd166', '#ffe066', '#ff9ec4'];
    beads.forEach((col, i) => {
      const a = (54 + i * 14.4) * Math.PI / 180;
      const bx = Math.round(24 + Math.cos(a) * 15.6 - 1), by = Math.round(24 + Math.sin(a) * 15.6 - 1);
      R(bx, by, 2, 2, col);
      R(bx, by, 1, 1, '#ffffff');
    });

    /* inner vignette line at the bezel */
    x.strokeStyle = 'rgba(5, 8, 17, 0.55)'; x.lineWidth = cell;
    x.beginPath(); x.arc(24 * cell, 24 * cell, 20.2 * cell - cell * 0.5, 0, TAU); x.stroke();
    x.restore();
    return c;
  };
})();
