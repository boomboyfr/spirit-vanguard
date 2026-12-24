/* Forge Order (Mechanic) and Drifter Order (Outlaw) - community-requested additions,
   painted with the same shared body template as the original six orders. */
(function () {
  'use strict';
  const S=window.SV.Sprites, FX=S.Pixel;
  const {jewel}=S.Spirit;

  // Juzo - clockwork tinkerer. Goggles, a patched mechanical leg, oil-stained coat.
  S.orderPainter('mechanic',['#5a4632','#8a6a46','#6b7d6e','#3f4f42','#b9e8c4'],
    ({layer,sway})=>layer(p=>{
      p.poly([[26,44],[16,47],[9,58+sway],[14,70+sway],[22,62],[31,72+sway],[36,54]],'#3f4f42');
      p.rect(13,50+sway,6,11,'#7c8a7e');
      p.rect(14,52+sway,4,3,'#b9e8c4');
    }),
    (p,{hair,shine})=>{
      p.poly([[16,22],[14,10],[24,6],[35,2],[46,7],[56,14],[54,24],[46,18],[40,24],[35,16],[28,23],[20,26]],hair);
      p.poly([[18,14],[27,9],[37,7],[46,12],[50,18],[42,14],[35,12],[27,16]],shine);
      // goggle strap + lenses, worn pushed up over the brow
      p.rect(15,29,40,6,'#2b2f33');
      p.ell(26,32,7,6,'#454d52'); p.ell(44,32,7,6,'#454d52');
      p.ell(26,32,5,4,'#8fe3c9'); p.ell(44,32,5,4,'#8fe3c9');
      p.rect(23,30,4,2,'#e9fff6'); p.rect(41,30,4,2,'#e9fff6');
      p.rect(33,33,4,2,'#454d52');
    },
    ({layer,rank,royal,f})=>layer(p=>{
      // one mechanical leg, patched together at the ankle
      p.rect(39,77,9,5,'#454d52'); p.rect(40,73,2,6,'#2b2f33'); p.rect(45,73,2,6,'#2b2f33');
      p.px(42,75,'#8fe3c9');
      // gear satchel and a hand-held remote on the free arm
      p.ell(59,51,7,8,'#3f4f42'); p.ell(59,51,5,6,'#6b7d6e');
      jewel(p,59,49,3,'#b9e8c4');
      p.line(53,44,61,56,'#2b2f33',3);
      if(rank) FX.spark4(p,59,51,3,'#b9e8c4');
      if(royal) jewel(p,12,57+f*2,5,'#b9e8c4');
    }));

  // Colt - wandering gunslinger. Bone-trimmed hat, red skull bandana, black trench coat.
  const OUTLAW_COLORS=['#4a3022','#7a5a3a','#241f1b','#6b4a2e','#e8c08a'];
  const outlawBack=({layer,sway})=>layer(p=>{
    p.poly([[26,46],[14,50],[6,64+sway],[11,78+sway],[20,68],[28,80+sway],[34,56]],'#241f1b');
    p.stroke([[12,63+sway],[20,56],[26,50]],'#6b4a2e',3);
  });
  const outlawHair=(p,{hair,shine})=>{
    p.ell(35,20,26,8,hair); p.ell(35,14,16,11,hair);
    p.poly([[20,17],[50,17],[47,10],[23,10]],shine);
    for (const bx of [16,23,30,40,47,54]) p.rect(bx,19,3,2,'#eee6d2');
    // red bandana worn over the nose and mouth: straight top edge, triangular point down the chest
    p.poly([[20,40],[50,40],[52,46],[46,52],[35,64],[24,52],[18,46]],'#b3262e');
    p.rect(20,40,30,1,'#5c1216');
    p.stroke([[24,52],[35,58],[46,52]],'#7a1a20',1);
    // white paisley-style print
    p.px(29,45,'#f2ecdc'); p.px(41,45,'#f2ecdc'); p.px(35,47,'#f2ecdc');
    p.px(27,50,'#f2ecdc'); p.px(43,50,'#f2ecdc'); p.px(35,54,'#f2ecdc'); p.px(31,58,'#f2ecdc'); p.px(39,58,'#f2ecdc');
  };
  // Idle: revolver held out at the right hand, in light metal so it reads against the coat
  const outlawRevolverGear=({layer,rank,royal,f})=>layer(p=>{
    // grip with wood highlight
    p.poly([[46,50],[52,47],[57,58],[51,61]],'#1c1c1c');
    p.poly([[47,51],[51,49],[55,57],[51,59]],'#8a5a32');
    p.line(48,52,51,50,'#b07a48',1);
    // hammer and frame
    p.rect(50,41,2,3,'#5c6470');
    p.rect(50,43,11,9,'#8d96a0');
    p.rect(50,43,11,1,'#c3ccd5');
    // cylinder with chamber marks
    p.ell(56,48,4,4,'#b4bec8');
    p.px(56,45,'#4a525c'); p.px(53,48,'#4a525c'); p.px(59,48,'#4a525c'); p.px(56,51,'#4a525c');
    // trigger guard
    p.stroke([[53,52],[56,56],[53,57]],'#5c6470',1);
    // barrel with highlight, shadow and front sight
    p.rect(60,45,12,4,'#c9d1d9');
    p.rect(60,45,12,1,'#eef3f7');
    p.rect(60,48,12,1,'#6b7480');
    p.px(71,44,'#1c1c1c');
    if(rank) jewel(p,12,57,2,'#e8c08a');
    if(royal) jewel(p,14,50+f,5,'#e8c08a');
  });
  // Idle: shotgun held out at the right hand, in light metal and wood
  const outlawShotgunGear=({layer,rank,royal,f})=>layer(p=>{
    p.poly([[44,50],[49,47],[51,53],[46,55]],'#8a5a32');
    p.rect(49,50,8,3,'#5a3a20');
    p.rect(56,47,14,2,'#e6ebf0');
    p.rect(56,49,14,1,'#6b7480');
    p.rect(62,50,4,2,'#8a5a32');
    if(rank) jewel(p,12,57,2,'#e8c08a');
    if(royal) jewel(p,14,50+f,5,'#e8c08a');
  });
  S.orderPainter('outlaw',OUTLAW_COLORS,outlawBack,outlawHair,outlawRevolverGear);
  // Buckshot path variant: same body, shotgun in hand and slung
  S.orderPainter('outlawShotgun',OUTLAW_COLORS,outlawBack,outlawHair,outlawShotgunGear);

  /* Clockwork mine-bot - the Forge Order's deployed minion.
     Authored on the same 72px grid as the rest of the cast, but kept to a few
     bold shapes so it stays legible at field size: tracked base, chunky boiler,
     big visor eyes and a wind-up key. Four-frame roll: tread lugs shift, wheels
     turn, key flutters, boiler rattles and the furnace pulses. Faces right
     (the renderer mirrors it because it rolls back toward the rift). */
  const RC = {
    ink:'#0c101e', deep:'#16262d', ironDk:'#283a44', iron:'#506570', steel:'#a8bec4',
    armorDk:'#224238', armor:'#52806a', armorLt:'#8fc2a0',
    brassDk:'#764924', brass:'#d0903f', brassLt:'#ffd37a',
    tealDk:'#0f4d59', teal:'#2fe0d0', tealLt:'#b8fff5', white:'#ffffff',
    emberDk:'#7c2e1e', ember:'#f06a2c', emberLt:'#ffd166', goldHi:'#fff4c8'
  };

  function robotLayers() {
    const dst = new S.Pix(72,72);
    function layer(draw, dy) {
      const p = new S.Pix(72,72);
      draw(p);
      p.stamp(dst, RC.ink, 2, false, 0, dy || 0);
    }
    return {dst, layer};
  }
  function robotEye(p, cx, cy, r) {
    p.ell(cx,cy,r+1.4,r+1.2,RC.tealDk);
    p.ell(cx,cy,r,r-0.2,RC.teal);
    p.ell(cx,cy,r-1.5,r-1.5,RC.tealLt);
    p.rect(cx-2,cy-2,2,2,RC.white);
  }
  function robotWheel(p, cx, cy, r, a) {
    p.ell(cx,cy,r,RC.ink);
    p.ell(cx,cy,r-1.2,RC.brassDk);
    p.ell(cx,cy,r-2.2,RC.brass);
    p.ell(cx,cy,r-4.9,RC.deep);
    p.line(cx-Math.cos(a)*(r-3),cy-Math.sin(a)*(r-3),cx+Math.cos(a)*(r-3),cy+Math.sin(a)*(r-3),RC.brassDk,2);
    p.ell(cx,cy,r-5.5,RC.brassLt);
    p.px(cx-1,cy-1,RC.goldHi);
  }

  const robotFrames = [0,1,2,3].map((f)=>{
    const {dst,layer} = robotLayers();
    const bob = f & 1;                 // upper chassis rattles 1px on odd frames
    const keyOpen = !(f & 1);          // wind-up key spins between flat and edge-on
    const ember = [0,1,2,1][f];        // furnace breathes over the four-frame loop

    /* 1. Wind-up key on the back, tucked behind the boiler. */
    layer(p=>{
      const ky = [0,1,0,-1][f];
      p.line(22,34,14,32+ky,RC.ink,8);
      p.line(21,34,14,32+ky,RC.brassDk,5);
      p.line(20,33,14,32+ky,RC.brass,2);
      if (keyOpen) {
        p.ell(9,ky+27,6,6,RC.brassDk); p.ell(9,ky+27,4.5,4.5,RC.brass); p.ell(9,ky+27,2.2,2.2,RC.deep);
        p.ell(9,ky+36.5,6,6,RC.brassDk); p.ell(9,ky+36.5,4.5,4.5,RC.brass); p.ell(9,ky+36.5,2.2,2.2,RC.deep);
        p.px(6,ky+24,RC.brassLt); p.px(6,ky+33,RC.brassLt);
      } else {
        p.ell(8,ky+32,6.6,3.5,RC.brassDk); p.ell(8,ky+32,5.2,2.2,RC.brass); p.ell(8,ky+32,2.2,1.0,RC.deep);
        p.line(4,ky+30,10,ky+30,RC.brassLt,2);
      }
    },bob);

    /* 2. Tracked undercarriage: one chunky belt, two big wheels and a brass bumper. */
    layer(p=>{
      // belt capsule
      p.rect(19,49,34,17,RC.ironDk);
      p.ell(19,57.5,10,9,RC.ironDk); p.ell(53,57.5,10,9,RC.ironDk);
      p.ell(19,57.5,7.4,6.4,RC.deep); p.ell(53,57.5,7.4,6.4,RC.deep); p.rect(19,52,34,11,RC.deep);
      // four bold lugs top and bottom, rolling with the frame
      for (let i=0;i<4;i++) {
        const xt = 21 + ((i*9 + f*3) % 30);
        p.rect(xt,47.5,5,3,RC.iron); p.rect(xt,47.5,5,1,RC.steel);
        const xb = 21 + ((i*9 - f*3 + 36) % 30);
        p.rect(xb,64,5,3,RC.iron); p.rect(xb,66,5,1,RC.steel);
      }
      // two brass-hubbed drive wheels
      robotWheel(p,23,57.5,7.2,-0.6+f*0.55);
      robotWheel(p,48,57.5,7.2,-0.6+f*0.55);
      // clean brass bumper with a single ember lamp
      p.poly([[56,52],[63,54],[67,59],[65,64],[58,64],[55,59]],RC.brassDk);
      p.poly([[58,54],[62,56],[65,59],[63,62],[59,62],[57,59]],RC.brass);
      p.line(59,56,62,58,RC.brassLt,2);
      p.rect(62,59,3,3,RC.ember);
    });

    /* 3. Rounded boiler torso, waist plate and glowing furnace porthole. */
    layer(p=>{
      p.ell(38,40.5,18.5,13.5,RC.armorDk); p.rect(20,38,36,12,RC.armorDk);
      p.ell(38,40,17,12,RC.armor); p.rect(22,39,32,10,RC.armor);
      // broad top-left sheen and a soft lower shadow
      p.ell(30,33,8.5,4.2,RC.armorLt); p.ell(27.5,31.5,4,2,RC.armorLt);
      p.ell(41,49.5,13,3.4,RC.armorDk);
      // waist band and buckle
      p.rect(25,50,27,4,RC.ironDk); p.rect(25,50,27,1,RC.iron);
      p.rect(35,50,6,4,RC.brass); p.rect(36,51,4,2,RC.brassLt);

      // furnace porthole: thick brass ring over an ember core
      p.ell(38,41,10.6,10.6,RC.deep);
      p.ell(38,41,9.6,9.6,RC.brassDk);
      p.ell(38,41,8.4,8.4,RC.brass);
      p.ell(38,41,6.8,6.8,RC.deep);
      p.ell(38,41,5.9,5.9,RC.emberDk);
      p.ell(38,41.5,4.5+ember*0.35,4.3+ember*0.25,RC.ember);
      p.ell(38,42,2.9+ember*0.2,2.7+ember*0.15,RC.emberLt);
      p.rect(37,41,2,2,RC.goldHi);
      // two bold grate bars
      p.rect(34,36,2.4,11,RC.brassDk); p.rect(40,36,2.4,11,RC.brassDk);
      p.rect(34,36,2.4,1,RC.brassLt); p.rect(40,36,2.4,1,RC.brassLt);
    },bob);

    /* 4. One articulated pincer arm reaching forward above the bumper. */
    layer(p=>{
      p.line(53,41,60,43,RC.ink,11); p.line(53,41,60,43,RC.ironDk,8); p.line(53,40,60,42,RC.steel,3);
      p.ell(60,43,5.3,5.3,RC.ink); p.ell(60,43,4.2,4.2,RC.brassDk); p.ell(60,43,2.8,2.8,RC.brass);
      p.line(60,43,64,48,RC.ink,10); p.line(60,43,64,48,RC.ironDk,7); p.line(60,43,64,47,RC.steel,3);
      p.ell(64,48,4.3,4.3,RC.ink); p.ell(64,48,3.3,3.3,RC.brassDk); p.ell(64,48,2,2,RC.brass);
      // open two-finger pincer
      p.stroke([[64,47],[67,42],[68,44]],RC.ink,6); p.stroke([[64,47],[67,42],[68,44]],RC.steel,3.5);
      p.stroke([[65,49],[68,50],[67,53]],RC.ink,6); p.stroke([[65,49],[68,50],[67,53]],RC.steel,3.5);
      // armored shoulder cap layered over the joint
      p.ell(53,40.5,7.4,7.4,RC.ink); p.ell(53,40.5,6.3,6.3,RC.armorDk); p.ell(53,40,5.3,5.3,RC.armor);
      p.ell(51,38,3,2.4,RC.armorLt);
      p.ell(53,41,2.1,2.1,RC.brassDk); p.ell(53,41,1.2,1.2,RC.brassLt);
    },bob);

    /* 5. Helmet head: brass brow, two big lens eyes, grille jaw and antenna. */
    layer(p=>{
      // antenna bulb and rod
      const ax = f===2 ? 1 : 0;
      p.line(27,12,25+ax,8,RC.ironDk,4); p.line(27,11,25+ax,8,RC.steel,2);
      p.ell(24.5+ax,7.5,3.4,3.4,RC.ironDk);
      p.ell(24.5+ax,7.5,2.5,2.5,RC.tealDk);
      p.ell(24.5+ax,7.5,1.7+(f&1?0.5:0),1.7+(f&1?0.5:0),RC.teal);
      p.px(24+ax,7,RC.white);

      // ear pods
      for (const ex of [20,54]) {
        p.ell(ex,23,4.8,5.8,RC.ironDk);
        p.ell(ex,23,3.5,4.5,RC.brassDk);
        p.ell(ex,23,2.2,3,RC.brass);
        p.px(ex-1,21,RC.brassLt);
      }

      // helmet shell
      p.ell(37,20,16,11.5,RC.armorDk); p.rect(21,20,32,8,RC.armorDk); p.ell(37,28,16,6,RC.armorDk);
      p.ell(37,19.8,14.2,10,RC.armor); p.rect(23,20,28,8,RC.armor); p.ell(37,27.6,14.2,5,RC.armor);
      p.ell(30,15,7.5,3.8,RC.armorLt); p.ell(27.5,13.6,3.6,1.7,RC.armorLt);

      // brass brow band with the order's diamond jewel
      p.rect(22,13,30,4,RC.brassDk); p.ell(22,15,2.8,3.4,RC.brassDk); p.ell(52,15,2.8,3.4,RC.brassDk);
      p.rect(23,13.5,28,2.3,RC.brass); p.line(27,14,36,14,RC.brassLt,1);
      FX.gem(p,37,15,4,RC.deep); FX.gem(p,37,15,3,RC.teal); p.px(36,14,RC.white);

      // visor housing and glass
      p.rect(25,18,26,10,RC.deep); p.ell(25,23,4.2,5,RC.deep); p.ell(51,23,4.2,5,RC.deep);
      p.rect(27,19.5,22,7,'#07131c'); p.ell(27,23,3,3.8,'#07131c'); p.ell(49,23,3,3.8,'#07131c');
      const er = f & 1 ? 3.6 : 3.9;
      robotEye(p,31.5,23,er); robotEye(p,43.5,23,er);

      // grille jaw
      p.rect(29,28,18,4.5,RC.ironDk);
      for (const jx of [31,35,39,43]) p.rect(jx,28,2,4,RC.steel);
    },bob);

    // single un-inked antenna glint on alternating frames
    if (f & 1) FX.spark4(dst,22+(f===3?1:0),5.5,2,RC.tealLt,RC.white);
    return dst;
  });

  // Compile the pixel buffers onto canvases and expose a wrapping getter.
  const robotCanvases = robotFrames.map((pix)=>{
    const c = S.canvas(S.ROBOT_NW,S.ROBOT_NH), x = c.getContext('2d');
    pix.commit(x);
    return c;
  });
  S.robotFrame = (f)=>robotCanvases[((f % robotCanvases.length) + robotCanvases.length) % robotCanvases.length];
})();
