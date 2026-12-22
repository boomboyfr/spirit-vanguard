/* Ash Imp and Rift Wisp */
(function () {
  'use strict';
  const S=window.SV.Sprites, FX=S.Pixel;
  const {sprite,eye,jewel,ink,gold,sun,cream,white}=S.Spirit;
  S.enemyPaintersHD.imp=function(ctx,f){
    const {dst,layer}=sprite();
    const red='#f4473c', wine='#912038', hot='#ff8760';
    layer(p=>{
      for(const x of [21+5*f,45-4*f]){
        p.ell(x,61,7,6,wine).ell(x,60,6,4,red);
        p.rect(x-4,61,3,3,cream).rect(x+1,61,3,3,cream);
      }
    });
    layer(p=>{
      p.ell(33,47,16,14,wine).ell(32,46,14,12,red).ell(33,47,10,8,hot);
      p.ell(14,48,9,8,wine).ell(13,46,7,6,red).rect(9,43,8,3,hot);
      p.rect(18,50,30,8,gold);
      for (const x of [20,26,37,43]) p.poly([[x,50],[x+4,50],[x+2,56]],ink);
      jewel(p,33,54,6,red);
    },f);
    layer(p=>{
      p.ell(32,28,20,17,wine).ell(32,26,19,16,red);
      p.ell(32,34,12,8,hot);
      for(const side of [-1,1]){
        const P=(c,...pts)=>p.poly(pts.map(([x,y])=>[32+x*side,y]),c);
        P(wine,[16,25],[28,20],[23,32],[16,36]);
        P(cream,[9,16],[20,5],[17,20]);
        P(gold,[9,16],[15,14],[17,20]);
        eye(p,32+side*8,27,gold);
        p.line(32+side*4,24,32+side*14,19,wine,3);
      }
      p.ell(32,36,9,4,ink).rect(29,37,6,2,'#ff658a');
      for(const x of [25,35])p.poly([[x,36],[x+1,30],[x+4,36]],white);
      FX.gem(p,32,17,3,sun);
    },f*2);
    layer(p=>{
      p.line(52,55,62,15,'#804038',5);
      p.line(56,35,62,14,'#8d4738',11).line(54,34,60,13,'#da7743',5);
      for(const [x,y] of [[61,15],[57,22],[63,25],[56,30]]) FX.gem(p,x,y,3,gold,sun);
      p.line(51,35,61,38,gold,3);
      p.ell(54,46,7,7,wine).ell(53,44,6,5,red).rect(50,41,6,2,hot);
    },3*f);
    dst.commit(ctx);
  };

  S.enemyPaintersHD.wisp=function(ctx,f){
    const {dst,layer}=sprite(), sky='#46eaff', blue='#268bdf', ice='#bcffff';
    layer(p=>{
      p.poly([[24,40],[49,39],[43,53],[51,61],[40,60],[32,66],[32,58],[17,63-f*6],[25,53]],blue);
      p.poly([[28,43],[42,43],[37,56],[32,52],[22,59-f*6]],sky);
    });
    layer(p=>{
      for(const s of [-1,1]){
        const x=36+s*27;
        p.ell(x,41,6,5,blue).ell(x,40,5,4,sky);
        p.poly([[x-4,40],[x+s*5,31],[x+4,41]],sky);
        p.ell(x,40,2,2,white);
      }
    },-5*f);
    layer(p=>{
      p.ell(36,33,20,18,blue);
      p.poly([[18,32],[11,19],[24,25],[36-f*6,5],[46,25],[59,18],[53,36]],sky);
      p.ell(36,31,18,16,sky).ell(36,34,14,11,ice);
      p.poly([[30,23],[36-f*6,8],[39,19],[35,17]],white);
      for(const x of [28,44])eye(p,x,32,blue);
      p.ell(36,39,4,3,ink).rect(34,40,4,2,blue);
      jewel(p,36,49,5,sky);
    },f*2);
    FX.spark4(dst,11,53+f*3,3,ice);
    FX.spark4(dst,52,10+f*3,2,white);
    dst.commit(ctx);
  };
})();
