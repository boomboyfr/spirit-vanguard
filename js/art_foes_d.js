/* Lantern Monk — 72 × 72 */
(function () {
  'use strict';
  const S = window.SV.Sprites, { Pixel: FX } = S;
  S.enemyPaintersHD.monk = function(ctx, f) {
    const {dst,layer}=S.Spirit.sprite(), ink=FX.INK;
    const gold='#ffbd39', light='#fff29b', rust='#a44629', saffron='#ec7929';
    const brown='#59223a', skin='#f5b07d', pale='#ffdfae', jade='#49d8c7';

    layer(p=>{
      for (const x of [25+f*3,44-f*3]) {
        p.ell(x,64,7,4,brown).rect(x-5,62,9,2,pale).rect(x-2,62,2,2,rust);
      }
      p.poly([[25,26],[42,26],[55,59],[42,64],[14,60]],rust);
      p.poly([[26,29],[42,32],[47,58],[34,61],[19,57]],saffron);
      p.poly([[27,40],[33,43],[27,59],[20,57]],gold);
      p.poly([[34,45],[40,43],[43,60],[35,61]],rust);
      p.stroke([[17,57],[35,61],[51,58]],gold,2);
      p.line(25,31,42,46,brown,7).line(25,31,42,46,gold,4);
      p.line(42,31,23,47,rust,8).line(41,32,23,46,gold,4);
      p.rect(22,44,24,6,brown).rect(23,44,22,2,'#ba3551');
      FX.gem(p,34,47,4,ink); FX.gem(p,34,47,3,jade,light);
    });
    layer(p=>{
      p.ell(34,19,17,15,skin).ell(33,17,15,12,pale);
      for (const x of [17,51]) p.ell(x,22,3,5,skin).ell(x,26,2,2,gold);
      p.rect(26,8,6,2,'#fff8da').rect(24,10,3,2,'#fff8da');
      FX.gem(p,35,14,3,'#bf2740');
      for(const x of [24,39]){
        p.stroke([[x,20],[x+2,22],[x+5,22],[x+7,20]],ink,2);
        p.rect(x,17,6,1,rust).rect(x,24,5,2,'#ff936e');
      }
      p.ell(35,27,3,2,brown).rect(34,27,3,1,'#ff8d82');
    },f);
    layer(p=>{
      for(const x of [18,49]){
        p.ell(x,40,9,10,rust).ell(x,37,8,8,saffron);
        p.rect(x-5,34,10,4,gold);
      }
      for(let i=-2;i<=2;i++){
        const x=34+i*6,y=39-i*i;
        p.ell(x,y,4,4,brown).ell(x,y,3,3,jade).px(x-1,y-1,'#ffffff');
      }
      p.ell(53,34,5,4,skin).rect(50,31,6,3,pale);
    },f);
    layer(p=>{
      p.rect(8,21,4,46,rust).rect(8,23,1,42,gold);
      FX.arc(p,10,16,6,7,0,Math.PI*2,gold,3);
      FX.gem(p,10,15,3,jade,light);
      p.rect(6,23,8,3,gold).rect(6,24,7,1,light);
      p.ell(11,38,5,5,skin).rect(7,35,7,2,pale).rect(7,39,6,1,rust);
    },1-f);
    layer(p=>{
      p.stroke([[55,35],[60,31],[65,37]],gold,2);
      p.rect(59,55,3,6,'#ff3c4a').rect(58,59,5,3,rust);
      p.ell(60,46,9,10,'#c72c39').ell(60,46,7,9,saffron).ell(60,46,5,8,gold);
      for (const y of [38,54]) p.rect(53,y-1,14,3,brown).rect(55,y-1,10,1,gold);
      for (const y of [42,50]) p.rect(52,y,16,1,rust);
      FX.gem(p,60,46,6,light); FX.gem(p,60,46,4+f,'#ffffff');
    },2*f);
    dst.commit(ctx);
  };
})();

/* Road spirits — all frames use the same feet and facing as the original foes. */
(function () {
  'use strict';
  const S = window.SV.Sprites, { Pixel: FX } = S;
  const {sprite,ink,cream,gold,sun,white}=S.Spirit;

  S.enemyPaintersHD.fox = function(ctx,f) {
    const {dst,layer}=sprite();
    const red='#b22a39', fire='#f45a23', dark='#55203b';
    // Windblown tails with white tips
    layer(p=>{
      p.poly([[29,49],[14,46],[6,35],[4,17],[13,24],[16,18],[23,37]],red);
      p.poly([[6,22],[15,29],[16,23],[21,39],[12,34]],gold);
      p.poly([[32,46],[15,36],[5,37],[12,43],[4,45],[16,54],[30,54]],fire);
      p.poly([[5,37],[17,37],[14,42],[22,44],[15,49],[17,54],[4,45],[12,43]],cream);
    },f*3);
    layer(p=>{
      for(const [x,dx] of [[23,f?6:-8],[32,f?-8:5],[43,f?5:-4],[51,f?-3:8]]){
        p.line(x,51,x+dx,63,dark,6).line(x,51,x+dx/2,57,fire,5);
        p.rect(x+dx-2,62,8,4,dark).rect(x+dx+2,62,4,2,cream);
      }
    });
    layer(p=>{
      p.ell(37,49,19,11,red).ell(35,46,17,9,fire);
      p.poly([[33,45],[55,41],[50,56],[45,60],[46,54],[40,56]],cream);
      p.stroke([[31,42],[44,49],[55,45]],'#711d4c',4);
      FX.gem(p,45,50,4,gold,sun);
    },f);
    layer(p=>{
      p.ell(43,31,19,15,fire);
      for(const side of [-1,1]){
        const P=(color,...pts)=>p.poly(pts.map(([x,y])=>[43+x*side,y]),color);
        P(dark,[5,20],[19,5],[18,30]);
        P(fire,[6,20],[17,9],[16,28]);
        P(red,[10,21],[16,14],[15,24]);
        P(cream,[0,36],[9,33],[22,28],[19,35],[24,36],[11,43],[0,46]);
        P(ink,[3,30],[16,25],[12,33],[5,34]);
        P(sun,[6,31],[12,28],[10,32]);
        P(red,[9,36],[16,34],[11,38]);
      }
      FX.gem(p,43,24,4,cream); FX.gem(p,43,24,2,red);
      p.ell(44,39,3,2,ink).rect(43,38,2,1,white);
    },f*2);
    FX.spark4(dst,8+f*5,13-f*6,2,gold);
    dst.commit(ctx);
  };

  S.enemyPaintersHD.kappa = function(ctx,f) {
    const {dst,layer}=sprite();
    const pine='#11434b', jade='#118574', mint='#4ae498', lime='#b9f473', brass='#b56a29';
    layer(p=>{
      p.ell(30,42,26,23,pine).ell(30,41,24,21,gold).ell(30,41,22,19,jade);
      for (const x of [25+f*4,50-f*4]) p.ell(x,62,9,5,pine).ell(x+1,61,7,3,mint);
    });
    layer(p=>{
      p.ell(42,44,19,18,jade).ell(43,46,14,14,cream);
      for(const y of [44,49,54]) p.line(34,y,52,y,brass,2);
      p.ell(59,46,7,8,pine).ell(59,44,6,6,mint).rect(59,41,4,2,lime);
      p.ell(41,25,21,15,pine).ell(42,24,19,14,mint).ell(42,27,16,10,lime);
      for(const x of [31,48]) {
        p.ell(x+3,25,4,5,ink).rect(x+1,22,3,3,white).rect(x+2,27,3,2,jade);
      }
      p.ell(43,33,10,5,brass).ell(43,32,10,4,gold).rect(37,33,13,1,ink).rect(39,29,6,2,sun);
      p.poly([[21,16],[18,7],[31,13],[29,5],[40,11],[52,5],[50,13],[63,9],[59,18]],pine);
      p.ell(40,13,15,6,gold).ell(40,12,13,4,pine).ell(40,12,11,3,'#57ecff').rect(33,11,8,2,white);
    },f*2);
    // Hexagonal shield
    layer(p=>{
      for(const [r,c] of [[18,brass],[16,gold],[14,pine],[11,jade],[8,pine]]) {
        p.poly([[21,47-r],[21+r*.85,47-r/2],[21+r*.85,47+r/2],[21,47+r],[21-r*.85,47+r/2],[21-r*.85,47-r/2]],c);
      }
      p.stroke([[8,40],[21,32],[33,40]],sun,2);
      FX.gem(p,21,47,6,mint); FX.gem(p,21,47,3,cream);
    },-f*2);
    dst.commit(ctx);
  };

  S.enemyPaintersHD.moth = function(ctx,f) {
    const {dst,layer}=sprite();
    const violet='#563090', lilac='#a56cff', rose='#ff6fab', ice='#a8ffff';
    layer(p=>{
      for(const s of [-1,1]){
        const x=a=>36+s*a;
        const P=(c,...pts)=>p.poly(pts.map(([u,v])=>[x(u),v]),c);
        const y=7+f*13, w=32-f*4;
        P(violet,[4,35],[26,32],[28,49],[19,64-f*5],[18,54],[8,49]);
        P(rose,[6,38],[25,34],[24,47],[20,54],[18,48],[8,45]);
        FX.gem(p,x(18),43,4,cream);
        P(violet,[4,27],[19,y+4],[w,y],[w-2,y+16],[22,39],[5,44]);
        P(lilac,[6,30],[19,y+6],[w-2,y+3],[w-5,y+15],[21,36],[6,41]);
        P(ice,[7,31],[21,y+6],[w-3,y+3],[19,y+12]);
        p.ell(x(19),y+17-f*5,6,6,ink).ell(x(19),y+17-f*5,4,4,rose);
        FX.gem(p,x(19),y+17-f*5,2,white);
        p.line(x(4),25,x(9),12,cream,2);
        FX.gem(p,x(10),11,3,gold,sun);
      }
    });
    layer(p=>{
      p.ell(36,44,7,13,violet);
      for(const y of [44,49]) p.rect(31,y,10,2,rose);
      p.ell(36,36,12,8,cream).ell(36,29,11,10,violet).ell(36,31,9,7,ink);
      for(const x of [30,39]) p.rect(x,29,3,5,ice).rect(x,29,2,2,white);
      FX.gem(p,36,23,3,gold,sun); FX.gem(p,36,41,4,rose,cream);
    },f*2);
    FX.spark4(dst,7,48+f*6,2,ice); FX.spark4(dst,61,57-f*5,2,rose);
    dst.commit(ctx);
  };
})();

