/* Spirit Vanguard — the six orders share a portrait grid and rank insignia. */
(function () {
  'use strict';
  const S=window.SV.Sprites, FX=S.Pixel;
  const {sprite,eye,jewel,flower,ink,gold,sun,cream,white}=S.Spirit;
  const skin='#ffdaaa', shadow='#ea926f', navy='#25254b';
  const teal='#25e2ce', red='#ef4053', pink='#ff78ac', violet='#a56cff';

  // Draw the garment and face on separate layers so the feet stay planted.
  S.orderPainter=function(id,colors,drawBack,drawHair,drawGear) {
    const [hair,shine,cloth,trim,accent]=colors;
    S.towerPaintersHD[id]=function(ctx,lvl,f,pose=0) {
      const {dst,layer}=sprite(88);
      const rank=lvl>1, royal=lvl===3, sway=f?3:-2;
      const args={layer,lvl,f,pose,rank,royal,sway,accent,hair,shine,cloth,trim};
      if(royal) layer(p=>{
        FX.arc(p,34,34,30,30,2.53,6.44,accent,3,f*.06,.125);
        FX.arc(p,34,34,27,27,2.7,5.94,gold,1);
      });
      drawBack(args);
      layer(p=>{
        for(const s of [-1,1]){
          const x=35+s*11;
          p.line(35+s*7,62,x,79,navy,13);
          p.line(35+s*8,65,x,75,cloth,7);
          p.ell(x+s*2,81,9,5,navy).rect(x-5,77,11,3,trim);
          p.rect(x-3+s*3,81,6,2,rank?gold:accent);
        }
      });
      layer(p=>{
        // Flared hems, crossover collar and a contrasting sash
        const hem=id==='shrine'?80:id==='hex'||id==='ember'?73:68;
        p.poly([[22,45],[47,45],[50,59],[56,hem],[41,hem],[35,hem-6],[29,hem],[14,hem],[20,60]],cloth);
        p.poly([[22,47],[35,52],[26,hem-3],[18,hem-3]],trim);
        p.poly([[39,51],[46,47],[52,hem-3],[44,hem-3]],trim);
        p.stroke([[17,hem-2],[28,hem-2],[35,hem-8],[42,hem-2],[53,hem-2]],rank?gold:accent,2);
        p.poly([[21,45],[48,45],[47,61],[22,61]],id==='shrine'||id==='ember'?cream:cloth);
        p.stroke([[24,47],[35,59],[46,47]],trim,5);
        p.stroke([[24,46],[35,57],[46,46]],rank?gold:accent,2);
        p.rect(20,59,30,6,navy).rect(21,60,28,3,accent);
        if (id==='hex') {
          p.poly([[26,49],[35,54],[44,49],[41,65],[46,76],[24,76],[29,65]],navy);
          p.line(35,56,35,74,rank?gold:violet,2);
        }
        if (id==='ember'||id==='shrine') {
          p.poly([[22,47],[30,51],[20,65],[10,62],[14,53]],cream);
          p.line(12,60,21,63,red,3);
        }
        if (id==='star') p.poly([[26,48],[44,48],[35,57]],skin);
        jewel(p,35,61,rank?6:5,rank?gold:trim);
      });
      layer(p=>{
        for(const s of [-1,1]){
          const reach=pose && s===1 ? [0,-5,7,4][pose] : 0;
          const x=35+18*s+reach, y=s===1?54-(pose===1?8:pose===2?4:0):59;
          const sleeve=id==='star'?skin:id==='ember'||id==='shrine'?cream:cloth;
          p.line(35+12*s,51,x,y,sleeve,11).ell(x,y,7,7,trim);
          p.ell(x+s*2,y+1,5,5,shadow).ell(x+s*2,y,4,4,skin);
          if (s<0 && id==='hex') p.line(x-2,y+3,x+2,y+3,violet,2);
        }
        if(rank){
          p.poly([[11,55],[15,47],[24,46],[26,53],[18,57]],gold);
          p.poly([[14,53],[17,49],[23,49],[23,52],[18,55]],royal?accent:cloth);
        }
      },f);
      layer(p=>{
        p.ell(35,28,23,22,hair);
        p.ell(35,33,20,16,shadow).ell(35,32,19,15,skin);
        for(const s of [-1,1]){
          eye(p,35+s*9,id==='kaze'?32:34,accent,s);
          p.ell(35+s*14,40,3,1.5,'#ff9982');
        }
        p.stroke([[33,42],[35,43],[37,42]],'#7e3546',1);
        drawHair(p,args);
      },f);
      if (!pose || id==='storm' || id==='shrine' || id==='mechanic') drawGear(args);
      else layer(p=>{
        const gunner=id==='outlaw'||id==='outlawShotgun';
        const x=gunner?54:[0,49,62,58][pose], y=gunner?50:[0,46,50,54][pose];
        if(id==='kaze'){
          p.line(20,46,36,50,red,5);
          if(rank) p.poly([[15,59],[20,65],[5,76]],white);
          p.line(47,50,x,y,teal,6);
          if(pose===1) p.poly([[44,46],[49,27],[52,43]],white);
          else p.stroke([[44,45],[54,48],[67,48]],teal,2);
        } else if(id==='ember'){
          // Three silhouettes take the katana from high guard to follow-through.
          const [tx,ty]=[[0,0],[26,5],[68,18],[67,79]][pose];
          p.line(x,y,tx,ty,'#9edbff',5).line(x-1,y,tx-1,ty,white,2);
          if(rank)p.line(x+3,y,tx+1,ty+2,'#ff8131',3);
          p.line(x-5,y-3,x+5,y-5,gold,3);
        } else if(id==='hex'){
          p.ell(14,59,6,6,violet);
          jewel(p,14,59,5,white);
          FX.arc(p,57,42,9,9,0,Math.PI*2,violet,2,pose*.12,.25);
          FX.spark4(p,57,42,pose===2?8:4,white);
        } else if(id==='outlaw'){
          // revolver: same gun in the same place every frame; recoil and muzzle flash only
          const d=pose===2?-1:0;
          p.poly([[46+d,50],[52+d,47],[57+d,58],[51+d,61]],'#1c1c1c');
          p.poly([[47+d,51],[51+d,49],[55+d,57],[51+d,59]],'#8a5a32');
          p.rect(50+d,41,2,3,'#5c6470');
          p.rect(50+d,43,11,9,'#8d96a0');
          p.rect(50+d,43,11,1,'#c3ccd5');
          p.ell(56+d,48,4,4,'#b4bec8');
          p.rect(60+d,45,12,4,'#c9d1d9');
          p.rect(60+d,45,12,1,'#eef3f7');
          p.rect(60+d,48,12,1,'#6b7480');
          if(pose===2) FX.spark4(p,70,44,3,'#ffe9c4');
        } else if(id==='outlawShotgun'){
          // shotgun: stock, long barrel and pump held in the hand
          p.poly([[x-11,y+1],[x-6,y-2],[x-4,y+3],[x-9,y+5]],'#6b4a2e');
          p.line(x-5,y-1,x+18,y-2,'#c9d1d9',3);
          p.rect(x+4,y,4,2,'#6b4a2e');
          if(pose===2) FX.spark4(p,x+19,y-2,6,'#ffe9c4');
        } else {
          p.ell(12,59,7,7,accent);
          p.line(46,53,x,y,skin,9);
          p.ell(x,y,pose===2?8:6,8,accent);
          FX.spark4(p,x,y,pose===2?6:4,white);
          return;
        }
        p.ell(x,y,5,5,shadow).ell(x-1,y-1,4,4,skin);
      });
      if(royal){
        jewel(dst,35,13+f,6,gold);
        FX.spark4(dst,8,34+sway,3,accent);
        FX.spark4(dst,62,69-sway,3,sun);
      }
      dst.commit(ctx);
    };
  };

  // Rin — windblown scarf and paired leaf blades
  S.orderPainter('kaze',['#9ab6dc',white,'#164366','#108d99',teal],
    ({layer,sway})=>layer(p=>{
      p.poly([[30,44],[18,42],[8,46],[3,44+sway],[6,56+sway],[17,54],[4,64+sway],[18,62],[30,51]],red);
      p.stroke([[6,49+sway],[15,49],[24,46]],'#ff9761',3);
    }),
    (p,{hair,shine,rank})=>{
      p.poly([[14,25],[6,22],[15,23],[10,11],[24,15],[25,4],[34,10],[45,3],[45,13],[57,9],[54,21],[59,20],[54,26]],hair);
      p.poly([[11,15],[25,18],[27,8],[34,14],[43,6],[42,16],[53,13],[46,21],[19,24]],shine);
      p.rect(13,19,44,6,navy).rect(22,18,26,8,rank?gold:'#cce8ff');
      p.stroke([[28,22],[35,22],[37,20],[41,20]],navy,2);
      p.poly([[14,24],[21,25],[18,34]],hair);
      p.poly([[50,24],[55,24],[52,35]],hair);
      p.poly([[15,37],[35,40],[54,37],[49,47],[36,51],[20,47]],'#087680');
      p.stroke([[17,38],[35,41],[52,38]],teal,3);
    },
    ({layer,rank,royal,f})=>{
      layer(p=>{
        p.stroke([[19,45],[34,50],[44,48]],red,5);
        p.line(54,55,61,36,navy,5);
        p.poly([[54,30],[64,royal?4:10],[68,28],[61,40]],'#75aece');
        p.poly([[54,30],[64,royal?4:10],[60,37]],white);
        p.line(54,36,66,40,rank?gold:teal,3);
        p.ell(56,50,5,5,shadow).ell(55,49,4,4,skin);
        FX.spark4(p,62,20+f*6,3,teal);
        if(rank) {
          p.poly([[15,59],[20,65],[5,76]],'#71ccef');
          p.line(6,74,14,62,white,2).line(12,59,20,66,gold,3);
        }
      },f);
    });

  // Hana — flame-edged katana, ponytail and plum blossom
  S.orderPainter('ember',['#64274d','#b34769','#9d2447',red,'#ff7950'],
    ({layer,sway})=>layer(p=>{
      p.poly([[31,18],[19,7],[8,8],[3,17],[7,39+sway],[11,32+sway],[16,41+sway],[22,24]],'#64274d');
      p.stroke([[7,23+sway],[10,14],[17,12],[23,17]],'#b34769',4);
    }),
    (p,{hair,shine})=>{
      p.poly([[13,35],[14,18],[28,9],[47,13],[55,21],[55,37],[44,22],[42,29],[33,20],[24,30],[24,24]],hair);
      p.stroke([[25,17],[32,13],[42,14],[48,18]],shine,4);
      flower(p,17,21,red);
    },
    ({layer,rank,royal,sway,f})=>layer(p=>{
      p.line(54,58,60,40,navy,5);
      p.poly([[56,40],[61,21],[65,5],[68,17],[65,41]],'#94badd');
      p.poly([[56,40],[61,21],[65,5],[61,40]],white);
      if(rank) p.poly([[56,38],[53,23+sway],[57,26],[57,14+sway],[61,23],[59,39]],'#ff5827');
      if(royal) p.poly([[61,37],[64,14],[67,20],[69,9+sway],[68,32]],gold);
      p.line(54,40,66,42,gold,3).ell(56,51,5,5,shadow).ell(55,50,4,4,skin);
      FX.spark4(p,62,24+sway,3,rank?sun:white);
    },f));

  // Sora — lunar cloak and eclipse focus
  S.orderPainter('hex',['#bb9ade','#ffedff','#35245f','#6443b6',violet],
    ({layer,sway,rank})=>layer(p=>{
      p.poly([[26,36],[5,66+sway],[14,65],[7,78+sway],[33,68],[50,74],[43,45]],'#39266c');
      p.stroke([[12,73+sway],[22,65],[28,55]],rank?gold:violet,3);
    }),
    (p,{hair,shine})=>{
      p.poly([[13,41],[12,25],[22,12],[44,10],[56,24],[54,36],[44,22],[36,29],[35,22],[23,29],[24,23]],hair);
      p.poly([[14,33],[15,20],[25,10],[40,9],[52,17],[55,25],[44,18],[37,23],[37,17],[24,24],[26,18]],shine);
      p.ell(24,18,5,6,violet).ell(26,16,4,5,shine);
    },
    ({layer,rank,royal,f})=>layer(p=>{
      const x=60,y=35-f*3,r=royal?9:rank?8:7;
      p.ell(x,y,r,r,rank?gold:violet).ell(x,y,r-2,r-2,'#321451');
      p.ell(x-1,y,r-3,r-3,violet).ell(x+2,y-2,r-4,r-4,'#321451');
      FX.spark4(p,x+2,y-2,3,white);
      if(rank) jewel(p,8,44+f*4,5,violet);
      FX.gem(p,58,46-f,2,violet,white);
    }));
})();
