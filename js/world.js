/* Spirit Vanguard — hand-built pixel-art background for each battlefield */
(function () {
  'use strict';
  const SV = window.SV, S = SV.Sprites, P = S.P;
  const W = SV.W, H = SV.H, C = SV.CELL;
  const Wd = (SV.World = SV.World || {});

  // Terrain footprints double as the no-build mask in data.js.
  function terrain(x,map,rng) {
    const pix=new S.Pix(W,H), ice=map.id==='frost';
    const stone=ice?'#425883':'#494052', light=ice?'#efffff':'#b39a86';
    const glints=map.glints;
    for(const [kind,col,row,w,h] of map.areas){
      const a=col*C,b=row*C,width=w*C,height=h*C;
      const cx=a+Math.floor(width/2),cy=b+Math.floor(height/2);
      if(kind==='sea'||kind==='pond'||kind==='ice'){
        const frozen=kind==='ice';
        pix.rect(a,b,width,height,'#122e48')
          .rect(a+1,b+1,width-2,height-2,frozen?'#b4e6ff':'#50c2b8')
          .rect(a+3,b+3,width-6,height-6,frozen?'#77bade':'#237f94')
          .rect(a+6,b+6,width-12,height-12,frozen?'#5597cb':'#1e5d84');
        for(let i=0;i<w*h*2;i++){
          const u=a+4+Math.floor(rng()*(width-11)), v=b+4+Math.floor(rng()*(height-9));
          pix.rect(u,v,2+Math.floor(rng()*4),1,frozen?'#97dff4':'#348eac');
          if(i%5===0)glints.push([u,v]);
        }
        if(kind==='sea') {
          // Short crests and foam follow the edges of the tidal channels.
          for(let y=b+7;y<b+height-5;y+=9){
            const u=a+7+Math.floor(rng()*(width-18));
            pix.stroke([[u-3,y],[u,y-2],[u+3,y],[u+6,y-2]],'#46b5c9',1);
            pix.rect(u-1,y-2,2,1,'#a1f1e7');
            pix.rect(a+1,y,2,4,'#9de7d6').rect(a+width-3,y-3,2,3,'#8ad9ce');
          }
        }
        if(frozen)pix.stroke([[a+4,b+5],[cx,cy],[cx-5,cy+3],[cx+5,b+height-4]],'#cfffff',1);
        if(kind==='pond')for(const [u,v] of [[cx-10,cy+15],[cx+9,cy-18],[cx+12,cy+20]]){
          pix.ell(u,v,6,3,'#19655c').ell(u,v-1,4,2,'#66b774').ell(u,v-3,2,2,'#ff99ae');
        }
        continue;
      }
      pix.rect(a,b,width,height,map.ground[4]);
      for(let i=0;i<w*h*5;i++) pix.rect(a+Math.floor(rng()*(width-1)),b+Math.floor(rng()*height),2,1,map.ground[1]);
      if(kind==='maple'||kind==='pine'){
        const maple=kind==='maple';
        for(let j=0;j<Math.ceil(h/2);j++) for(let i=0;i<Math.ceil(w/2);i++){
          const tx=a+Math.round((i+.5)*width/Math.ceil(w/2));
          const ty=b+Math.floor((j+1)*height/Math.ceil(h/2))-2;
          const size=(0.83+0.17*rng())*Math.min(1,(ty-b)/28,width/Math.ceil(w/2)/24);
          pix.ell(tx,ty-1,11*size,3,'#172637').rect(tx-2,ty-14,5,13,'#422b35').rect(tx-1,ty-12,2,10,'#965439');
          if(maple){
            const leaf=rng()<.5?'#ffab32':'#f05c2b';
            for(const [dx,dy,r] of [[0,-13,10],[-6,-15,7],[6,-16,7],[0,-21,7]]){
              const u=tx+dx*size,v=ty+dy*size;
              pix.ell(u,v,r*size,r*size*.88,'#772533').ell(u,v-1,(r-1)*size,(r-1)*size*.8,leaf)
                .ell(u-2,v-2,3*size,2*size,'#ffd45b');
            }
          }else{
            for(let k=0;k<3;k++){
              const y=ty-(5+6*k)*size, r=(11-2*k)*size;
              pix.poly([[tx-r,y],[tx,y-12*size],[tx+r,y]],'#173550');
              pix.poly([[tx-r+2,y-2],[tx,y-12*size],[tx+r-2,y-2]],ice?'#6ba3bf':'#31937d');
              pix.poly([[tx-r*.7,y-4],[tx,y-12*size],[tx+r*.6,y-5],[tx+1,y-6]],ice?'#e6faff':'#7adcaa');
            }
          }
        }
      } else if(kind==='rocks'){
        for(let i=0;i<w*h;i++){
          const u=a+7+i%w*C+Math.floor(rng()*3)-1,v=b+9+Math.floor(i/w)*C+Math.floor(rng()*4)-2;
          pix.ell(u,v,8,6,'#1d2539').ell(u,v-2,7,5,stone).ell(u-2,v-5,4,2,light);
        }
      } else if(kind==='shrine'){
        const red='#dc4350', roof='#19243c';
        pix.rect(cx-12,cy-6,24,19,red).rect(cx-9,cy-5,18,17,'#691f3f')
          .rect(cx-6,cy,12,10,'#ffcf69').rect(cx-1,cy,2,12,roof).rect(cx-8,cy+4,16,1,roof);
        for(const dy of [-8,0]){
          pix.poly([[cx-15,cy+dy-5],[cx,cy+dy-14],[cx+15,cy+dy-5]],roof)
            .rect(cx-14,cy+dy-6,28,2,'#436085').rect(cx-12,cy+dy-4,24,2,red);
        }
        pix.rect(cx-14,cy+12,28,3,roof).rect(cx-10,cy+12,20,1,'#ffbd57');
        S.Pixel.gem(pix,cx,cy-16,2,'#ffe69a');
      }
    }
    const surface=S.canvas(W,H);
    pix.commit(surface.getContext('2d'));
    x.drawImage(surface,0,0);
  }



  function blob(c, cx, cy, rx, ry, cols, rng, density) {
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1) continue;
        if (rng() > (density || 0.9)) continue;
        P(c, cx + x, cy + y, 1, 1, cols[Math.floor(rng() * cols.length)]);
      }
    }
  }

  Wd.buildBackground = function (map=SV.map) {
    if (map.background) return map.background;
    map.glints=[];
    const village=map.id==='village';
    const c = S.canvas(W, H), x = c.getContext('2d');
    const rng = SV.mulberry32(map.seed);
    const GRASS=map.ground.slice(0,4), [,,,,GDARK,GLIGHT,GLIGHT2]=map.ground;

    /* ---- grass base ---- */
    for (let r = 0; r < SV.ROWS; r++) {
      for (let col = 0; col < SV.COLS; col++) {
        P(x, col * C, r * C, C, C, GRASS[Math.floor(rng() * GRASS.length)]);
      }
    }
    // dither + tufts + tiny flowers on open ground
    for (let r = 0; r < SV.ROWS; r++) {
      for (let col = 0; col < SV.COLS; col++) {
        if (map.isPathCell(col, r) || map.blocks[col+','+r]) continue;
        const bx = col * C, by = r * C;
        for (let i = 0; i < 7; i++) {
          const px = bx + Math.floor(rng() * C), py = by + Math.floor(rng() * C);
          P(x, px, py, rng() < 0.25 ? 2 : 1, 1, rng() < 0.5 ? GDARK : GLIGHT);
        }
        const t = rng();
        if (t < 0.34) {
          const tx = bx + 2 + Math.floor(rng() * 11), ty = by + 9 + Math.floor(rng() * 4);
          P(x, tx, ty, 1, 2, GLIGHT); P(x, tx + 2, ty, 1, 2, GLIGHT); P(x, tx + 1, ty + 1, 1, 2, GLIGHT2);
        }
        if (t > 0.94) {
          const fx = bx + 3 + Math.floor(rng() * 9), fy = by + 3 + Math.floor(rng() * 8);
          const fc = rng() < 0.5 ? '#ffd6e2' : '#ffe08a';
          P(x, fx, fy, 1, 1, fc); P(x, fx + 1, fy, 1, 1, '#ff9ab5'); P(x, fx, fy + 1, 1, 1, '#3d7a58');
        }
      }
    }

    if (!village) terrain(x,map,rng);
    else {
      map.glints=[[189,172],[196,190],[204,185],[211,180],[218,173],[184,182],[223,187]];
      /* ---- water pond ---- */
      const wx = 12 * C, wy = 11 * C, ww = 3 * C, wh = 2 * C;
      P(x, wx - 3, wy - 2, ww + 6, wh + 4, '#2b3f36');
      P(x, wx - 1, wy - 3, ww + 2, wh + 6, '#2b3f36');
      P(x, wx - 2, wy, ww + 4, wh, '#173e52');
      P(x, wx, wy - 1, ww, wh + 2, '#173e52');
      P(x, wx + 1, wy + 1, ww - 2, wh - 2, '#1f5c74');
      P(x, wx + 4, wy + 3, ww - 10, wh - 7, '#277890');
      P(x, wx + 9, wy + 5, ww - 22, wh - 12, '#2f8ea2');
      P(x, wx + 6, wy + 6, 6, 1, '#69d4d8'); P(x, wx + 21, wy + 14, 8, 1, '#58bccb'); P(x, wx + 13, wy + 23, 5, 1, '#4baec0');
      P(x, wx + 28, wy + 8, 4, 1, '#8fe8e6'); P(x, wx + 3, wy + 18, 5, 1, '#4193ae');
      // stones along rim
      const rim = ['#586b67', '#7a8d86', '#3e5150'];
      for (let i = 0; i < 26; i++) {
        const side = i % 4, t = rng();
        let sx, sy;
        if (side === 0) { sx = wx - 2 + t * (ww + 4); sy = wy - 3 + (rng() < 0.5 ? 0 : 1); }
        else if (side === 1) { sx = wx - 2 + t * (ww + 4); sy = wy + wh + 1 + (rng() < 0.5 ? 0 : 1); }
        else if (side === 2) { sx = wx - 3 + (rng() < 0.5 ? 0 : 1); sy = wy + t * wh; }
        else { sx = wx + ww + 1 + (rng() < 0.5 ? 0 : 1); sy = wy + t * wh; }
        P(x, Math.floor(sx), Math.floor(sy), 2, 1, rim[i % 3]); if (i % 3 === 0) P(x, Math.floor(sx), Math.floor(sy) - 1, 1, 1, rim[1]);
      }
      // lily pads + lotus
      P(x, wx + 8, wy + 10, 6, 4, '#2f6b4c'); P(x, wx + 10, wy + 9, 3, 1, '#479163'); P(x, wx + 9, wy + 11, 3, 1, '#3d8259'); P(x, wx + 13, wy + 12, 2, 1, '#214f3f');
      P(x, wx + 25, wy + 18, 7, 4, '#2f6b4c'); P(x, wx + 28, wy + 17, 3, 1, '#479163'); P(x, wx + 26, wy + 19, 4, 1, '#3d8259'); P(x, wx + 32, wy + 21, 2, 1, '#1d4438');
      P(x, wx + 20, wy + 14, 4, 2, '#356f50'); P(x, wx + 21, wy + 13, 2, 1, '#4b9868');
      P(x, wx + 11, wy + 10, 1, 1, '#ffd6e2'); P(x, wx + 10, wy + 11, 1, 1, '#ff9ab5'); P(x, wx + 12, wy + 11, 1, 1, '#ffe08a'); P(x, wx + 11, wy + 12, 1, 1, '#ff7fa4');
      // reeds
      P(x, wx - 1, wy + 3, 1, 7, '#3d7a58'); P(x, wx, wy + 1, 1, 8, '#4f9b6b'); P(x, wx - 2, wy + 5, 1, 6, '#2f6248'); P(x, wx, wy, 1, 2, '#8a5a3c');
      P(x, wx + ww, wy + 20, 1, 7, '#3d7a58'); P(x, wx + ww + 2, wy + 18, 1, 8, '#4f9b6b'); P(x, wx + ww - 1, wy + 22, 1, 5, '#2f6248');

      /* ---- top-left forest ---- */
      function tree(tx, ty, sc, leafCols, trunk) {
        P(x, tx - 3 * sc, ty - 3 * sc, 6 * sc, 7 * sc, trunk);
        P(x, tx - 2 * sc, ty - 2 * sc, 2 * sc, 6 * sc, '#4a342b');
        P(x, tx + 1 * sc, ty - 1 * sc, 2 * sc, 6 * sc, '#2f231f');
        blob(x, tx, ty - 8 * sc, 10 * sc, 7 * sc, leafCols, rng, 0.94);
        blob(x, tx - 2 * sc, ty - 11 * sc, 5 * sc, 3 * sc, [leafCols[2], leafCols[3], leafCols[1]], rng, 0.85);
        // blocky highlights
        P(x, tx - 2 * sc, ty - 12 * sc, 3 * sc, 2, leafCols[3]); P(x, tx + 3 * sc, ty - 7 * sc, 2 * sc, 2 * sc, leafCols[0]);
      }
      x.save(); x.beginPath(); x.rect(0, 0, 45, 30); x.clip();
      P(x, 0, 0, 45, 30, '#203f34');
      tree(12, 25, 2, ['#1f4638', '#2c6349', '#41855c', '#63a873'], '#3b2b25');
      tree(34, 22, 1.5, ['#1c4034', '#285b44', '#3b7a55', '#5a9b6b'], '#33251f');
      x.restore();

      /* ---- bamboo grove ---- */
      x.save(); x.beginPath(); x.rect(105, 0, 30, 30); x.clip();
      P(x, 105, 0, 30, 30, '#234538');
      const stalks = [[109, 30, 20], [114, 30, 25], [119, 30, 18], [124, 30, 27], [129, 30, 22], [133, 30, 17]];
      stalks.forEach(([sx, sb, sh], i) => {
        const top = sb - sh;
        P(x, sx, top, 2, sh, i % 2 ? '#3f8f58' : '#54a868'); P(x, sx, top, 1, sh, '#8bd17f');
        for (let yy = top + 5; yy < sb; yy += 7) { P(x, sx, yy, 2, 1, '#2a6244'); P(x, sx - 1, yy + 1, 1, 1, '#2a6244'); }
        P(x, sx - 4, top + 4, 4, 1, '#3f8f58'); P(x, sx - 5, top + 3, 2, 1, '#6bb87a'); P(x, sx + 3, top + 8, 4, 1, '#2f704c'); P(x, sx + 4, top + 7, 2, 1, '#6bb87a');
        P(x, sx - 3, top + 12, 3, 1, '#2f704c'); P(x, sx + 2, top + 1, 3, 1, '#6bb87a');
      });
      x.restore();

      /* ---- collapsed rocks (bottom) ---- */
      P(x, 344, 201, 32, 9, '#1c3831');
      // boulder 1
      P(x, 348, 190, 10, 12, '#3a4b4d'); P(x, 350, 188, 6, 2, '#3a4b4d'); P(x, 349, 190, 4, 4, '#718684'); P(x, 352, 191, 3, 2, '#9aada8'); P(x, 355, 195, 3, 6, '#263638'); P(x, 348, 200, 10, 2, '#223133');
      P(x, 347, 187, 2, 2, '#3d7a55'); P(x, 350, 187, 3, 1, '#5fa66e');
      // boulder 2
      P(x, 361, 195, 9, 10, '#33464a'); P(x, 362, 193, 5, 2, '#33464a'); P(x, 362, 195, 3, 3, '#657a7b'); P(x, 365, 196, 1, 1, '#93a7a4'); P(x, 367, 199, 3, 5, '#243437'); P(x, 360, 192, 3, 2, '#3d7a55');
      // small stones
      P(x, 356, 203, 5, 4, '#2c3f42'); P(x, 357, 202, 3, 1, '#4f6567'); P(x, 369, 190, 3, 3, '#3a4b4d'); P(x, 370, 189, 1, 1, '#6d8280'); P(x, 342, 204, 4, 3, '#2c3f42'); P(x, 343, 203, 2, 1, '#566c6c');

      /* ---- dojo ---- */
      (function dojo() {
        const dx = 285, dy = 180;
        // foundation & walls
        P(x, dx + 3, dy + 22, 39, 8, '#2c2628'); P(x, dx + 4, dy + 22, 37, 2, '#5a4a45');
        P(x, dx + 6, dy + 9, 33, 14, '#3a2824'); P(x, dx + 7, dy + 10, 31, 12, '#6a4634'); P(x, dx + 8, dy + 11, 29, 10, '#9a6c46');
        // timber frame
        P(x, dx + 7, dy + 10, 2, 12, '#3a2824'); P(x, dx + 36, dy + 10, 2, 12, '#3a2824'); P(x, dx + 19, dy + 10, 2, 12, '#4a3229'); P(x, dx + 28, dy + 10, 2, 12, '#4a3229');
        // paper windows
        P(x, dx + 10, dy + 12, 8, 7, '#f2d79a'); P(x, dx + 21, dy + 12, 6, 7, '#f2d79a'); P(x, dx + 31, dy + 12, 5, 7, '#e8b96f');
        P(x, dx + 13, dy + 12, 1, 7, '#4a3229'); P(x, dx + 10, dy + 15, 8, 1, '#4a3229'); P(x, dx + 24, dy + 12, 1, 7, '#4a3229'); P(x, dx + 21, dy + 15, 6, 1, '#4a3229'); P(x, dx + 33, dy + 12, 1, 7, '#4a3229');
        // glowing doorway
        P(x, dx + 17, dy + 12, 8, 10, '#2b1c1d'); P(x, dx + 18, dy + 13, 6, 9, '#ff9a3d'); P(x, dx + 19, dy + 14, 4, 7, '#ffd166'); P(x, dx + 20, dy + 15, 2, 5, '#fff3c4');
        // steps
        P(x, dx + 13, dy + 29, 16, 2, '#6d625f'); P(x, dx + 12, dy + 31, 18, 2, '#4f4645');
        // roof
        P(x, dx + 1, dy + 4, 43, 6, '#2a1f2c'); P(x, dx - 1, dy + 5, 47, 4, '#8e3037'); P(x, dx, dy + 6, 45, 2, '#c14a42'); P(x, dx + 2, dy + 3, 41, 2, '#6e252f'); P(x, dx + 4, dy + 2, 37, 1, '#e6a24a');
        P(x, dx - 2, dy + 3, 4, 2, '#6e252f'); P(x, dx + 44, dy + 3, 4, 2, '#6e252f'); P(x, dx + 1, dy + 2, 3, 1, '#c14a42'); P(x, dx + 44, dy + 2, 3, 1, '#c14a42');
        for (let i = 0; i < 10; i++) P(x, dx + 3 + i * 4, dy + 5, 1, 5, '#6e252f');
        P(x, dx + 20, dy + 4, 5, 2, '#ffe08a');
      })();

    }

    const pathBase=map.road.slice(0,4);
    const [,,,,joint,seam,highlight,border,edge]=map.road;
    for (let r = 0; r < SV.ROWS; r++) {
      for (let col = 0; col < SV.COLS; col++) {
        if (!map.isPathCell(col, r)) continue;
        const bx = col * C, by = r * C;
        P(x, bx, by, C, C, pathBase[(col * 3 + r * 5) % pathBase.length]);
        if(map.blocks[col+','+(r-1)]==='sea' && map.blocks[col+','+(r+1)]==='sea'){
          // The crossing is a walkable road tile, bordered by open water.
          P(x,bx,by,C,C,'#693934');
          for(let offset=0;offset<C;offset+=5)P(x,bx+offset,by+2,4,11,'#df9151');
          for(const offset of [0,13]){
            P(x,bx,by+offset,C,2,'#dc4142');
            P(x,bx,by+offset,2,2,'#ffd675');
          }
          continue;
        }
        // slab joints
        if ((col + r) % 2 === 0) { P(x, bx, by + 14, C, 1, joint); P(x, bx + 7, by, 1, 15, seam); }
        else { P(x, bx, by + 7, C, 1, joint); P(x, bx + 3, by, 1, 8, seam); P(x, bx + 11, by + 7, 1, 8, seam); }
        // pebbles & wear (deterministic, no RNG to keep tile seams clean)
        const hsh = (col * 73 + r * 151) % 11;
        P(x, bx + 2 + (hsh % 5), by + 2 + (hsh % 4), 2, 1, highlight);
        P(x, bx + 9 - (hsh % 3), by + 10 + (hsh % 3), 1, 1, joint);
        if (hsh % 3 === 0) { P(x, bx + 4, by + 11, 3, 1, joint); P(x, bx + 7, by + 12, 1, 1, joint); }
        // borders against grass
        const up = !map.isPathCell(col, r - 1), dn = !map.isPathCell(col, r + 1);
        const lf = !map.isPathCell(col - 1, r), rt = !map.isPathCell(col + 1, r);
        if (up) { P(x, bx, by, C, 2, border); P(x, bx, by + 2, C, 1, edge); }
        if (dn) { P(x, bx, by + 13, C, 2, border); P(x, bx, by + 12, C, 1, edge); }
        if (lf) { P(x, bx, by, 2, C, border); P(x, bx + 2, by, 1, C, edge); }
        if (rt) { P(x, bx + 13, by, 2, C, border); P(x, bx + 12, by, 1, C, edge); }
        // rounded outer corners
        if (up && lf) { P(x, bx, by, 2, 2, GRASS[0]); P(x, bx, by + 2, 1, 1, GRASS[0]); }
        if (up && rt) { P(x, bx + 13, by, 2, 2, GRASS[0]); P(x, bx + 14, by + 2, 1, 1, GRASS[0]); }
        if (dn && lf) { P(x, bx, by + 13, 2, 2, GRASS[0]); P(x, bx, by + 12, 1, 1, GRASS[0]); }
        if (dn && rt) { P(x, bx + 13, by + 13, 2, 2, GRASS[0]); P(x, bx + 14, by + 12, 1, 1, GRASS[0]); }
        // inner shadow lines for corner cells where road turns
        if (!up && (lf || rt)) P(x, bx + (lf ? 2 : 12), by, 1, 2, joint);
      }
    }
    // direction chevrons along the road
    x.save();
    for (let d = 38; d < map.path.total - 22; d += 46) {
      const p = map.pathPos(d);
      if (p.x < 6 || p.x > W - 8) continue;
      x.save(); x.translate(Math.round(p.x), Math.round(p.y)); x.rotate(p.ang);
      x.fillStyle = 'rgba(100,70,44,0.72)';
      x.fillRect(-2, -4, 2, 2); x.fillRect(0, -2, 2, 2); x.fillRect(1, 0, 2, 1); x.fillRect(0, 2, 2, 2); x.fillRect(-2, 4, 2, 2);
      x.fillStyle = 'rgba(242,214,167,0.45)';
      x.fillRect(-1, -4, 1, 1); x.fillRect(1, -1, 1, 1); x.fillRect(-1, 4, 1, 1);
      x.restore();
    }
    x.restore();

    if(village) {
      /* ---- sakura tree (right) ---- */
      x.save(); x.beginPath(); x.rect(432, 8, 40, 38); x.clip();
      // ground shadow
      P(x, 438, 39, 24, 5, '#1e3c32');
      // trunk & roots
      P(x, 446, 27, 6, 15, '#3a2a2a'); P(x, 448, 26, 3, 15, '#5a3f3a'); P(x, 444, 39, 4, 3, '#3a2a2a'); P(x, 451, 39, 4, 3, '#3a2a2a'); P(x, 449, 30, 1, 8, '#2a1d22');
      P(x, 443, 23, 4, 3, '#3a2a2a'); P(x, 452, 21, 4, 4, '#3a2a2a');
      // canopy blobs
      blob(x, 451, 20, 17, 12, ['#c75d86', '#e57a9d', '#ff9ab5', '#ffb7c9', '#ffd0dc'], rng, 0.93);
      blob(x, 443, 16, 9, 6, ['#ff9ab5', '#ffb7c9', '#ffd0dc', '#e57a9d'], rng, 0.9);
      blob(x, 458, 23, 8, 5, ['#c75d86', '#e57a9d', '#b94b76'], rng, 0.88);
      blob(x, 447, 26, 8, 4, ['#a53f69', '#c75d86', '#e57a9d'], rng, 0.9);
      // stray petals on grass
      for (let i = 0; i < 22; i++) {
        const px = 427 + Math.floor(rng() * 48), py = 34 + Math.floor(rng() * 24);
        if (!map.isPathCell(Math.floor(px / C), Math.floor(py / C))) P(x, px, py, rng() < 0.4 ? 2 : 1, 1, rng() < 0.5 ? '#ff9ab5' : '#ffc4d3');
      }
      x.restore();

    }
    x.save();
    x.translate(0,map.entryY-37.5);
    /* ---- entry rift (left) ---- */
    P(x, 0, 31, 5, 13, '#2a1638'); P(x, 1, 30, 4, 15, '#3d1d55'); P(x, 0, 33, 3, 9, '#5c2b7a');
    P(x, 1, 34, 2, 7, '#9c3fb0'); P(x, 2, 35, 2, 5, '#ff5e8a'); P(x, 3, 36, 1, 3, '#ffc1d6');
    P(x, 4, 32, 1, 3, '#c05cff'); P(x, 5, 31, 1, 1, '#8f47d6'); P(x, 4, 41, 1, 3, '#c05cff'); P(x, 5, 44, 1, 1, '#8f47d6');
    P(x, 0, 30, 2, 1, '#6a3b8a'); P(x, 0, 44, 2, 1, '#6a3b8a');

    x.restore();
    /* ---- exit torii gate (right) ---- */
    (function torii() {
      const gx = 443, gy = Math.round(map.exitY-26.5);
      // pillars (left 443..449, right 463..469) straddling the exit road
      [0, 20].forEach((off) => {
        const px = gx + off;
        P(x, px, gy + 8, 6, 40, '#2b1c22'); P(x, px + 1, gy + 9, 3, 38, '#b83a3e');
        P(x, px + 1, gy + 9, 1, 38, '#e05a4d'); P(x, px + 4, gy + 9, 1, 38, '#7e2530');
        P(x, px + 1, gy + 8, 4, 2, '#ffd166'); P(x, px + 1, gy + 43, 4, 2, '#3a2a2a');
        P(x, px - 1, gy + 44, 8, 2, '#241a20');
      });
      // top beam with upturned ends
      P(x, gx - 3, gy + 1, 4, 3, '#2b1c22'); P(x, gx - 2, gy, 2, 2, '#7e2530');
      P(x, gx, gy, 28, 4, '#2b1c22'); P(x, gx + 1, gy + 1, 26, 2, '#d14a45'); P(x, gx + 2, gy + 1, 24, 1, '#f06a55');
      P(x, gx + 28, gy + 1, 3, 3, '#2b1c22'); P(x, gx + 29, gy, 2, 2, '#7e2530');
      // second beam
      P(x, gx + 2, gy + 8, 24, 3, '#2b1c22'); P(x, gx + 3, gy + 9, 22, 1, '#c4403f');
      // plaque
      P(x, gx + 10, gy + 3, 7, 8, '#2b1c22'); P(x, gx + 11, gy + 4, 5, 6, '#ffd166');
      P(x, gx + 13, gy + 5, 2, 4, '#3a2a2a'); P(x, gx + 13, gy + 4, 1, 1, '#fff3c4'); P(x, gx + 14, gy + 8, 1, 1, '#fff3c4');
      // rope tassels
      P(x, gx + 7, gy + 11, 1, 5, '#f0e0b8'); P(x, gx + 23, gy + 11, 1, 5, '#f0e0b8');
      P(x, gx + 7, gy + 15, 2, 2, '#ffd166'); P(x, gx + 22, gy + 15, 2, 2, '#ffd166');
      // hanging paper lanterns from the beam
      [gx + 3, gx + 24].forEach((lx) => {
        P(x, lx, gy + 4, 1, 3, '#241a20'); P(x, lx - 1, gy + 7, 4, 4, '#241a20');
        P(x, lx, gy + 8, 2, 2, '#ffb347'); P(x, lx, gy + 8, 1, 1, '#fff3c4'); P(x, lx, gy + 11, 2, 1, '#c4602d');
      });
    })();

    /* ---- lantern posts ---- */
    map.lanterns.forEach((l) => {
      const bx = Math.round(l.x), by = Math.round(l.y);
      P(x, bx - 2, by - 1, 6, 2, '#16241f');
      P(x, bx, by - 9, 2, 9, '#3a2824'); P(x, bx, by - 9, 1, 8, '#6b4634');
      P(x, bx - 3, by - 16, 8, 2, '#241a20'); P(x, bx - 4, by - 15, 10, 1, '#3b2a2e');
      P(x, bx - 3, by - 14, 8, 6, '#241a20'); P(x, bx - 2, by - 13, 6, 4, '#ffb347'); P(x, bx - 1, by - 13, 4, 2, '#ffe08a'); P(x, bx, by - 12, 2, 2, '#fff3c4'); P(x, bx - 2, by - 9, 6, 1, '#c4602d');
      P(x, bx - 3, by - 8, 8, 1, '#241a20'); P(x, bx, by - 7, 2, 1, '#c4602d');
    });

    /* rim vignette dither (subtle) */
    P(x, 0, 0, W, 1, 'rgba(8,12,18,0.5)'); P(x, 0, H - 1, W, 1, 'rgba(8,12,18,0.45)');

    map.background = c;
    return c;
  };
})();
