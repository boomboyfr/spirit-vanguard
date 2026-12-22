/* Spirit Vanguard — native 120 × 128 boss portraits. */
(function () {
  'use strict';
  const S = window.SV.Sprites, { Pix, Pixel: FX } = S;
  const {ink,gold,sun,cream:bone,white,jewel}=S.Spirit, bronze='#b65927';
  const ivory = '#d99a62';
  const night = '#22213e', steel = '#474779', edge = '#878bc2';
  const wine = '#681937', red = '#d72e44', hot = '#ff6748';
  const cyan = '#56efff', ice = '#caffff', pink = '#ff6fab';

  // Larger eyes and a single square catchlight echo the road spirits.
  function gaze(p,color) {
    for(const side of [-1,1]) {
      const x=60+side*12;
      p.ell(x,36,8,8,ink).ell(x,37,5,5,color)
        .rect(x-3,32,4,4,white).rect(x+1,38,3,3,ink);
      p.line(60+side*4,33,60+side*21,26,ink,4);
    }
  }

  // Paint paired armor and facial features about the vertical centre line.
  function both(p, paint) {
    for (const side of [-1, 1]) {
      const map = pts => pts.map(([x,y]) => [60 + side*x, y]);
      paint((c,...pts) => p.poly(map(pts), c),
        (c,t,...pts) => p.stroke(map(pts), c, t), side);
    }
  }
  function portrait(ctx, f) {
    const canvas = new Pix(120,128);
    return {
      layer(draw, dy = 2*f, thickness = 2) {
        const p = new Pix(120,128);
        draw(p);
        p.stamp(canvas, ink, thickness, false, 0, dy);
      },
      finish() { canvas.commit(ctx); }
    };
  }

  S.enemyPaintersHD.oni_lord = function (ctx, f) {
    const {layer,finish} = portrait(ctx,f);
    // Wind-torn cloak, sabatons and lamellar skirt
    layer(p => both(p,(P,L,s) => {
      P(wine,[0,44],[37,44],[51,87],[55,115],[38,107],[34,116],[0,95]);
      P(red,[29,53],[42,72],[51,108-f*5],[37,92]);
      P(night,[4,88],[30,91],[32,111],[39,116],[39,122],[6,122]);
      P(steel,[9,112],[30,110],[36,116],[9,118]);
      L(gold,2,[10,107],[29,105]);
      P(ink,[0,80],[31,80],[38,104],[9,108],[0,99]);
      for(let i=0;i<3;i++){
        const y=83+7*i;
        P(i===2?wine:steel,[6,y],[29+i*2,y-2],[31+i*2,y+3],[8,y+6]);
        L(i===2?gold:edge,1,[7,y],[29+i*2,y-2]);
      }
    }),0);
    layer(p => {
      p.ell(60,68,32,25,night);
      both(p,(P,L) => {
        P(steel,[0,55],[29,50],[24,76],[0,82]);
        for(let y=61;y<=72;y+=9) L(ink,2,[0,y+6],[25,y]);
        L(gold,3,[0,68],[21,56]);
        P(wine,[0,79],[25,76],[26,86],[0,89]);
        L(hot,2,[0,80],[24,78]);
        P(ink,[21,51],[42,46],[54,68],[29,73]);
        for(let j=0;j<3;j++){
          let x=24+j*2,y=51+j*7;
          P(j===0?red:steel,[x,y],[x+16,y-4],[x+21,y+1],[x+2,y+6]);
          L(j===0?gold:edge,2,[x,y],[x+16,y-4]);
        }
      });
      jewel(p,60,81,11,gold); FX.gem(p,60,81,5,red); FX.gem(p,60,81,2,sun);
    });
    // Ivory mane and swept horns
    layer(p => {
      p.ell(60,34,33,26,bone);
      both(p,(P,L)=>{
        P('#a295b6',[14,25],[38,19],[34,35],[44,46],[33,44],[38,55],[24,50],[17,63],[12,41]);
        P(bone,[18,18],[35,23],[30,33],[40,42],[28,39],[32,50],[18,44]);
        P(ink,[12,25],[32,14],[43,2],[41,21],[24,35]);
        P(ivory,[15,25],[32,17],[41,6],[38,20],[23,32]);
        P(sun,[16,25],[33,17],[40,8],[35,19],[21,28]);
        L(bronze,2,[28,20],[32,24]);
      });
    });
    layer(p => {
      p.ell(60,37,25,23,wine).ell(60,35,23,20,red);
      both(p,(P,L)=>{
        P(hot,[0,19],[17,23],[21,32],[6,28],[0,35]);
        P(wine,[0,40],[5,43],[0,44]);
        L(hot,2,[13,43],[21,40]);
      });
      gaze(p,gold);
      p.ell(60,50,16,6,ink).rect(53,52,14,3,red);
      both(p,(P,L)=>{
        P(bone,[9,51],[15,51],[18,41]);
        P(bone,[3,46],[8,46],[6,50]);
        L(ink,3,[0,28],[19,21]);
        L(gold,2,[0,25],[18,19]);
      });
      jewel(p,60,22,8,gold);
    });
    // Studded iron club and fists
    layer(p=>{
      p.line(25,98,11,32,bronze,6).line(23,97,10,32,gold,2);
      p.poly([[4,29],[16,26],[22,61],[10,65]],night);
      p.line(6,31,12,62,steel,4);
      for(let i=0;i<4;i++){
        let y=33+i*8,x=6+i*2;
        p.line(x,y+2,x+11,y-1,edge,2);
        FX.gem(p,x,y,3,gold,sun); FX.gem(p,x+10,y-2,3,gold,sun);
      }
      p.line(11,65,22,62,gold,4);
    },f*4);
    layer(p=>{
      for(const x of [22,98]){
        p.ell(x,81,12,12,wine).ell(x,79,11,9,red);
        p.ell(x-2,76,7,4,hot).rect(x-6,74,6,2,'#ffb080');
        p.ell(x+(x<60?7:-7),85,5,4,hot);
      }
    });
    finish();
  };

  S.enemyPaintersHD.serpent = function (ctx, f) {
    const {layer,finish} = portrait(ctx,f);
    const deep='#1c346c', blue='#2669be', sky='#43bafa', teal='#1a9fc0';
    // Coil from tail to throat. Keep the bottom loop grounded.
    layer(p=>{
      const knots=[[99,57],[105,71],[102,85],[85,100],[55,106],[30,100],[21,86],[33,76],[58,77],[78,74],[83,61],[71,48],[59,45]];

      // Build each bend as one continuous form before crossing over it.
      for (const [start,end] of [[1,6],[7,10],[11,12]]) {
        for (const [inset,offset,color] of [[-2,0,ink],[0,0,deep],[2,-2,blue],[6,-5,sky]]) {
          for(let j=start;j<=end;j++){
            const [a,b]=knots[j-1], [c,d]=knots[j];
            for(let i=0;i<=12;i++){
              const x=a+(c-a)*i/12,y=b+(d-b)*i/12+f*Math.max(0,j-7)*0.4;
              const r=Math.min(16,j*4+i/3)-inset;
              if(r>0) p.ell(x,y+offset,r,r,color);
            }
          }
        }
        for(let j=start;j<=end;j++){
          const [x,y]=knots[j];
          if(j<2 || j===12) continue;
          p.stroke([[x-4,y],[x,y+3],[x+4,y]],deep,2);
          p.stroke([[x-4,y-2],[x,y+1],[x+4,y-2]],ice,1);
        }
      }
      p.poly([[96,61],[89,51],[100,54],[104,41],[109,60],[102,68]],cyan);
      p.poly([[99,61],[104,50],[104,60]],white);
      p.stroke([[41,112],[57,114],[76,111],[87,107]],teal,3);
      p.stroke([[48,112],[60,113],[72,111]],ice,2);
    },0);
    // Lightning antlers and fins
    layer(p=>both(p,(P,L)=>{
      P(bronze,[10,29],[22,14],[33,13],[41,3],[39,17],[28,18],[26,29]);
      L(sun,3,[13,28],[23,15],[34,15],[39,8]);
      P(deep,[15,31],[47,19],[41,32],[50,32],[34,42],[39,49],[18,47]);
      P(cyan,[20,32],[44,22],[33,34],[45,34],[30,41],[34,46],[17,39]);
      L(white,2,[24,32],[40,25]);
    }));
    layer(p=>{
      p.ell(60,34,25,22,deep).ell(60,31,23,19,blue);
      both(p,(P,L)=>{
        P(sky,[0,16],[18,23],[6,32],[0,41]);
        P(ice,[13,42],[28,37],[22,45],[31,47],[21,51],[25,58],[10,53]);
      });
      gaze(p,gold); jewel(p,60,20,9,cyan);
      p.ell(60,54,15,12,ink).ell(60,57,10,6,wine).ell(60,60,7,3,pink);
      p.ell(60,48,15,6,teal).ell(60,47,14,5,ice);
      both(p,(P,L,s)=>{
        P(ink,[4,47],[10,43],[8,48]);
        P(bone,[7,52],[13,50],[10,60]);
        const y=60+f*4;
        L(deep,5,[14,48],[27,54],[41,y],[50,y-6],[47,y-12]);
        L(cyan,3,[14,47],[27,53],[41,y-1],[50,y-7],[47,y-13]);
        L(white,1,[14,46],[27,52],[41,y-2]);
      });
    });
    layer(p=>{
      const y=43-f*5;
      p.stroke([[7,y-12],[13,y-4],[6,y-4],[12,y+5]],cyan,4)
       .stroke([[7,y-12],[13,y-4],[6,y-4],[12,y+5]],white,2);
      FX.spark4(p,105,105+f*4,4,cyan);
    },0,1);
    finish();
  };

  S.enemyPaintersHD.sovereign = function (ctx, f) {
    const {layer,finish} = portrait(ctx,f);
    const plum='#30225d', violet='#563090', lilac='#a56cff', shadow='#9887b0';
    // Split halo, torn mantle and floating pauldrons
    layer(p=>{
      for(const [r,c,t] of [[42,plum,5],[42,violet,2],[37,lilac,1]])
        FX.arc(p,60,48,r,r,-3.42,0.27,c,t,f*0.04,0.125);
      both(p,(P,L,s)=>{
        const glow=s<0?pink:cyan;
        P(plum,[0,39],[34,46],[47,88],[40,82],[46,112],[29,99],[24,118],[14,106],[0,123]);
        P(night,[0,53],[25,64],[38,102],[24,92],[19,111],[0,118]);
        P(violet,[22,66],[30,70],[42,105-f*7],[31,92]);
        P(glow,[9,91],[19,98],[21,110-f*6],[16,103]);
        P(ink,[16,48],[46,35],[43,51],[54,66],[22,72]);
        P(violet,[19,50],[43,39],[39,51],[49,63],[23,68]);
        P(plum,[24,53],[39,44],[36,53],[46,62],[26,65]);
        L(glow,2,[25,55],[35,52],[31,58],[42,60]);
      });
    });
    layer(p=>{
      both(p,(P,L,s)=>{
        P(steel,[0,48],[28,51],[19,81],[0,104]);
        P(ink,[0,54],[25,55],[14,82],[0,102]);
        for(let i=0;i<2;i++){
          let y=64+11*i;
          L(shadow,4,[7,y+7],[21-i*2,y]);
          L(bone,2,[7,y+5],[21-i*2,y-1]);
        }
      });
      for(const [r,c] of [[16,ink],[13,lilac],[9,cyan],[5,white]]) FX.gem(p,60,75,r,c);
    });
    layer(p=>{
      p.ell(60,36,25,24,shadow).ell(60,34,23,22,bone);
      both(p,(P,L,s)=>{
        const glow=s<0?pink:cyan;
        P(shadow,[13,24],[35,9],[31,29],[20,40]);
        P(bone,[15,26],[33,13],[28,28],[21,34]);
        P(bone,[0,43],[17,45],[11,59],[8,54],[5,62],[0,57]);
        P(ink,[0,44],[4,50],[0,49]);
        L(shadow,2,[6,52],[6,57]);
        P(plum,[0,31],[17,25],[21,6],[8,16],[0,2]);
        L(lilac,2,[0,30],[16,24],[19,11]);
      });
      for (const side of [-1,1]) {
        const x=60+side*12;
        p.ell(x,36,8,9,ink);
        FX.gem(p,x,36,6,side<0?pink:cyan);
        p.rect(x-1,33,2,6,white);
        p.line(60+side*4,34,60+side*21,26,ink,3);
      }
      jewel(p,60,19,9,pink);
    });
    layer(p=>both(p,(P,L,s)=>{
      const glow=s<0?pink:cyan;
      P(steel,[24,71],[43,60],[53,74],[45,86],[30,85]);
      P(shadow,[26,72],[42,64],[50,74],[39,81],[28,78]);
      L(bone,3,[28,72],[41,66],[48,72]);
      for(let i=0;i<3;i++){
        let x=33+i*9,y=77-i*3;
        L(ink,8,[x,y],[x+2,y+10],[x-3,y+17]);
        L(shadow,5,[x,y],[x+2,y+10],[x-3,y+17]);
        L(bone,3,[x,y],[x+1,y+7]);
        L(bone,2,[x+1,y+11],[x-3,y+17]);
      }
      FX.gem(p,60+s*39,73,6,ink); FX.gem(p,60+s*39,73,4,glow,white);
    }),4-f*4);
    finish();
  };
})();
