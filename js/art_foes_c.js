/* Veil Wraith and Hex Slime */
(function () {
  'use strict';
  const S=window.SV.Sprites, FX=S.Pixel;
  const {sprite,eye,jewel,ink,cream,white}=S.Spirit;
  S.enemyPaintersHD.shade=function(ctx,f){
    const {dst,layer}=sprite(), dark='#30225d', plum='#593797', violet='#9567fa', ice='#75f5ff';
    layer(p=>{
      p.poly([[20,31],[51,31],[56,56],[62,62],[46,59],[42,67],[32,61],[22,66-f*4],[20,58],[9,63]],dark);
      p.poly([[23,33],[36,42],[29,55],[22,61],[24,51],[16,54]],plum);
      p.poly([[49,33],[36,42],[43,55],[49,59],[47,50],[56,55]],plum);
      for(const s of [-1,1]) p.line(36+s*12,39,36+s*23,46-f*7,plum,10);
    });
    layer(p=>{
      p.ell(36,26,21,19,dark);
      p.poly([[16,25],[25,10],[45+f*5,4],[42,10],[53,17],[57,30]],plum);
      p.stroke([[19,23],[28,12],[40,8]],violet,3);
      p.ell(36,30,17,14,violet).ell(36,31,16,13,ink);
      for(const s of [-1,1]){
        const x=36+s*8;
        p.ell(x,31,3,5,ice).rect(x-1,28,2,4,white);
        p.line(x-s*4,27,x+s*4,24,plum,2);
      }
      jewel(p,36,45,7,ice);
    },-f*2);
    layer(p=>{
      for(const s of [-1,1]){
        const x=36+s*24,y=48-f*13;
        p.ell(x,y,6,5,'#7496dc').ell(x,y-1,5,4,'#cbeaff');
        for(const d of [-1,0,1]){
          const b=y+(f?-1:1)*(d?8:11);
          p.line(x+3*d,y,x+5*d,b,'#b6cbff',3).rect(x+5*d-1,b,3,2,white);
        }
      }
    });
    FX.spark4(dst,9,20+f*4,2,ice);
    dst.commit(ctx);
  };

  S.enemyPaintersHD.splitter=function(ctx,f){
    const {dst,layer}=sprite(), green='#5fd342', deep='#229257', lime='#aeff57', violet='#a56cff';
    const y=39+f*8,w=21+f*5,h=26-f*8;
    layer(p=>{
      p.ell(36,y,w,h,deep).ell(35,y-3,w-2,h-3,green).ell(31,y-7,w-7,h-9,lime);
      p.ell(24,y-10,5,3,cream).rect(20,y-6,3,2,white);
      jewel(p,36,y-13,7,violet);
      eye(p,27,y+1,violet); eye(p,45,y+1,violet);
      p.ell(36,y+9,7,4,ink).rect(33,y+10,6,2,'#ff75ac');
      for(const x of [30,39])p.rect(x,y+6,3,3,white);
    });
    layer(p=>{
      for(const s of [-1,1]){
        const x=36+s*(27-f*4),b=49-f*27;
        p.ell(x,b,4,6,green).ell(x-1,b-2,2,2,cream);
        p.ell(36+s*10,8+f*7,3,3,lime);
      }
    });
    FX.spark4(dst,56,15+f*17,2,violet);
    dst.commit(ctx);
  };
})();
