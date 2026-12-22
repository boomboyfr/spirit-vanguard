/* Nova, Thunder and Shrine orders. */
(function () {
  'use strict';
  const S=window.SV.Sprites, FX=S.Pixel;
  const {flower,jewel,ink,gold,sun,cream,white}=S.Spirit;
  const navy='#25254b', blue='#48469f', cyan='#56efff', pink='#ff78ac', red='#e53252';

  S.orderPainter('star',['#b92649','#ff623e',navy,'#4456ab',cyan],
    ({layer,sway})=>layer(p=>{
      p.poly([[32,57],[20,59],[4,72+sway],[16,71],[13,79],[33,65]],red);
      p.line(12,70+sway,22,63,gold,3);
    }),
    (p,{shine,hair})=>{
      p.poly([[15,34],[5,22],[16,22],[10,9],[26,14],[31,3],[39,12],[52,5],[51,16],[63,15],[54,33],[45,23],[37,30],[31,22],[24,28],[22,22]],hair);
      p.poly([[16,14],[28,18],[32,7],[39,17],[50,9],[47,19],[58,17],[51,25],[44,19],[37,25],[31,18],[23,24]],shine);
      p.stroke([[20,27],[29,30]],hair,2).line(41,30,50,27,hair,2);
    },
    ({layer,rank,royal,f})=>layer(p=>{
      jewel(p,35,53,5,gold);
      for(const [x,y,r] of [[60,41-f*2,royal?9:rank?8:7],[12,60+f*2,royal?9:6]]){
        p.ell(x,y,r,r,'#2579cc').ell(x,y,r-2,r-2,cyan);
        if(royal||x===60){
          p.ell(x,y,r-4,r-4,'#c4ffff');
          FX.spark4(p,x,y,r-3,white);
        } else p.ell(x,y,4,4,'#ffbf82');
        if(rank) p.poly([[x-r+3,y],[x-r+1,y-r-4],[x-1,y-r+2]],cyan);
      }
    }));

  S.orderPainter('storm',['#302772','#6253d2','#29255d',blue,gold],
    ({layer,sway,royal})=>layer(p=>{
      p.ell(24,12,10,9,navy).ell(23,10,7,6,blue);
      p.poly([[18,16],[4,23+sway],[12,25],[5,37+sway],[23,24]],gold);
      if(royal) p.line(8,25,28,55,gold,4);
    }),
    (p,{hair,shine})=>{
      p.poly([[14,34],[8,20],[18,23],[17,12],[39,9],[54,16],[59,31],[46,24],[25,26]],hair);
      p.poly([[16,20],[27,10],[44,11],[51,18],[39,15],[39,19],[30,15]],shine);
      p.rect(14,21,42,6,gold).rect(17,21,35,2,sun);
      jewel(p,35,24,5,'#ee5037');
    },
    ({layer,f,rank,royal,sway,pose})=>layer(p=>{
      // Festival taiko and its braided ropes
      p.rect(4,49,24,18,'#9e4229').ell(16,66,12,5,'#9e4229');
      p.rect(5,51,21,14,'#de7040');
      for(let i=6;i<24;i+=6) p.stroke([[i,52],[i+3,64],[i+6,52]],sun,2);
      p.ell(16,49,12,5,cream).line(6,66,25,66,gold,3);
      if(rank) jewel(p,16,58,6,cyan);
      p.ell(19,47,5,4,'#ffbd83');
      if(pose){
        const [x,y]=[[0,0],[39,18],[21,48],[25,34]][pose];
        p.line(55,52,x,y,'#a1542e',5).line(55,51,x,y,gold,2);
        p.ell(55,51,5,5,'#ffbe88').ell(x,y,4,4,cream);
        FX.spark4(p,x,y,pose===2?8:4,cyan);
        return;
      }
      p.line(55,55,64,13,'#a1542e',5).line(55,54,63,15,gold,2);
      p.ell(55,51,5,5,'#ffbe88').ell(64,13,4,5,cream);
      p.poly([[62,6],[54,21+sway],[62,19],[55,34],[69,15],[63,15],[68,6]],royal?gold:cyan);
      FX.spark4(p,63,14+sway,3,white);
    },f));

  S.orderPainter('shrine',['#382358','#8153ac','#bc284e','#f44365',pink],
    ({layer,sway})=>layer(p=>{
      p.poly([[18,21],[52,22],[60,66],[49,59],[39,71],[20,57],[7,69+sway]],'#382358');
      p.line(16,37,12,59+sway,'#8153ac',3);
    }),
    (p,{hair,shine})=>{
      p.poly([[12,39],[14,18],[30,9],[47,13],[57,25],[53,42],[46,24],[45,28],[29,28],[30,22],[25,28],[21,27]],hair);
      p.stroke([[20,19],[31,13],[42,14],[49,19]],shine,4);
      flower(p,16,24,pink);
    },
    ({layer,rank,royal,sway,f})=>layer(p=>{
      p.poly([[14,48],[24,55],[17,72],[5,68]],cream);
      p.line(7,66,16,69,red,3);
      flower(p,12,54+f,pink);
      p.line(55,58,63,12,'#9c452e',5).line(55,56,63,12,gold,2);
      p.ell(56,50,5,4,'#ffbd8d');
      p.stroke([[58,16],[55,26],[60,25],[57,36+sway]],white,4);
      if(rank) p.stroke([[65,15],[67,24],[64,25],[66,32+sway]],cream,3);
      flower(p,61,12,royal?gold:pink);
      if(royal) flower(p,53,72-f*3,pink);
    }));
})();
