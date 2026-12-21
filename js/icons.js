/* Spirit Vanguard — small pixel icons for arts & UI */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites;

  function fromMap(rows, pal, scale, pad) {
    const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
    const c = S.canvas((w + pad * 2) * scale, (h + pad * 2) * scale);
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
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
      '....cccc....', '..ccwwwwcc..', '.cww....wwc.', '.cw..ss..wc.', 'cw..ssss..wc',
      'cw.ss.ss.swc', 'cw.ss.ss.swc', 'cw..ssss..wc', '.cw..ss..wc.', '.cww....wwc.',
      '..ccwwwwcc..', '....cccc....'
    ],
    ember: [
      '.....f......', '....ff..f...', '...fFF.fF...', '..fFFFfFFf..', '..fFFyFFFf..',
      '.fFFyyyFFFf.', '.fFFyWyyFFf.', '.fFFyyyyFFf.', '..fFFyyFFf..', '..fFFFFFFf..',
      '...fFFFFf...', '....ffff....'
    ],
    hex: [
      '....pppp....', '..ppCCCCpp..', '.pCCmmmmCCp.', '.pCmwwwwmCp.', 'pCmwPPPPwmCp',
      'pCmwPWWPwmCp', 'pCmwPWWPwmCp', 'pCmwPPPPwmCp', '.pCmwwwwmCp.', '.pCCmmmmCCp.',
      '..ppCCCCpp..', '....pppp....'
    ],
    star: [
      '.....gg.....', '....gGGg....', '....gWWg....', '.ggggWWgggg.', 'gGGGGWWGGGGg',
      '.gGGGWWGGGg.', '..gGGWWGGg..', '..gGGWWGGg..', '.gGGGWWGGGg.', '.gGGgWWgGGg.',
      '..gg.WW.gg..', '.....gg.....'
    ]
  };
  const PALS = {
    gale: { c: '#25c8c0', w: '#d6fff9', s: '#0b5566' },
    ember: { f: '#e8502a', F: '#ff9a3d', y: '#ffd166', W: '#fff6d0' },
    hex: { p: '#241040', C: '#6d3ad6', m: '#b77bff', w: '#e9d9ff', P: '#ff4d9a', W: '#fff3c4' },
    star: { g: '#f0a02e', G: '#ffd166', W: '#fff8d6' }
  };

  S.artIcon = function (id, scale, pad) {
    return fromMap(MAPS[id], PALS[id], scale || 2, pad == null ? 2 : pad);
  };
})();
