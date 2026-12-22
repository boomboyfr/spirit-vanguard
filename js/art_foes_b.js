/* Ash Mite and Iron Oni */
(function () {
  'use strict';
  const S=window.SV.Sprites, FX=S.Pixel;
  const {sprite,eye,jewel,ink,gold,sun,cream,white}=S.Spirit;
  S.enemyPaintersHD.mite=function(ctx,f){
    const {dst,layer}=sprite(), red='#cf2a42', fire='#ff6c2c';
    layer(p=>{
      for(const x of [24+f*5,47-f*5])p.ell(x,61,7,5,'#622338').rect(x-3,58,6,3,red);
    });
    layer(p=>{
      p.ell(36,44,19,16,red);
      for(const s of [-1,1]){
        const P=(c,...pts)=>p.poly(pts.map(([x,y])=>[36+x*s,y]),c);
        P(red,[13,40],[30,32+f*5],[26,46],[16,50]);
        P(gold,[13,39],[21,29],[19,42]);
      }
      p.ell(36,43,16,14,fire).ell(36,48,11,8,sun);
      p.poly([[27,33],[23,20],[33,25],[39-f*7,13],[42,25],[49,22],[44,34]],fire);
      p.poly([[30,31],[30,26],[35,29],[39-f*6,20],[42,31]],sun);
      eye(p,28,42,gold); eye(p,44,42,gold);
      p.stroke([[22,36],[32,39],[36,36],[40,39],[50,36]],'#982037',2);
      p.ell(36,50,3,2,ink);
    },-f*3);
    FX.spark4(dst,11,25+f*4,3,gold);
    FX.spark4(dst,60,51-f*5,2,sun);
    dst.commit(ctx);
  };

  S.enemyPaintersHD.brute=function(ctx,f){
    const {dst,layer}=sprite(), dark='#272845', steel='#575e92', light='#a4c5f3', red='#d93845';
    layer(p=>{
      for (const x of [20+4*f,48-3*f])p.ell(x,61,11,6,dark).rect(x-8,59,16,4,steel).rect(x-6,59,9,2,light);
    });
    layer(p=>{
      p.ell(33,45,23,17,dark);
      for (const y of [39,46]) {
        p.stroke([[16,y],[33,y+5],[50,y]],steel,6);
        p.stroke([[16,y-2],[33,y+3],[50,y-2]],light,2);
      }
      p.rect(15,54,36,4,'#91422d');
      jewel(p,33,54,6,gold);
      p.poly([[4,44],[9,30],[13,36],[23,36],[20,47]],steel);
      p.poly([[9,38],[5,26],[16,37]],light);
      p.ell(13,51,10,9,dark).ell(12,49,8,7,steel);
      for(const x of [7,12,17])p.rect(x,45,3,6,light);
    },f);
    layer(p=>{
      p.ell(32,25,19,18,dark).ell(32,25,17,16,red);
      p.ell(32,15,19,10,steel).rect(13,18,38,5,dark);
      p.rect(16,18,32,2,light);
      for(const s of [-1,1]){
        p.poly([[32+s*10,17],[32+s*24,5],[32+s*19,20]],cream);
        eye(p,32+s*8,28,gold);
        p.line(32+s*4,25,32+s*14,21,ink,2);
      }
      jewel(p,32,15,7,gold);
      p.ell(32,37,10,3,ink);
      for(const x of [23,36])p.poly([[x,38],[x+2,32],[x+5,38]],white);
    },f);
    layer(p=>{
      p.line(51,55,60,12,dark,6).line(55,34,60,12,steel,13).line(52,34,57,12,light,4);
      for(const y of [13,22,31]){
        const x=60-Math.floor((y-13)/4);
        p.line(x-6,y-1,x+6,y+2,dark,3);
        FX.gem(p,x,y,3,gold,sun);
      }
      p.ell(53,46,9,9,dark).ell(52,45,7,7,steel).rect(47,41,10,3,light);
    },f*3);
    dst.commit(ctx);
  };
})();
