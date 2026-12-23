"use strict";
const v=document.querySelector('canvas'),screenCtx=v.getContext('2d'),cover=new Image,buffer=document.createElement('canvas');let S=pickScale();const field=buffer.getContext('2d');buffer.width=480*S;buffer.height=270*S;field.setTransform(S,0,0,S,0,0);field.imageSmoothingEnabled=false;v.height=270*S;let c=screenCtx;cover.src='assets/cover.webp';
function pickScale(){const px=Math.min(innerWidth,innerHeight*16/9)*(devicePixelRatio||1);return Math.max(2,Math.min(4,Math.round(px/480)))}
addEventListener('resize',()=>{const n=pickScale();if(n!==S){S=n;buffer.width=480*S;buffer.height=270*S;field.setTransform(S,0,0,S,0,0);field.imageSmoothingEnabled=false;v.height=270*S}});
const {sin,cos,abs,floor,round,min,max,PI}=Math,clamp=(x,l,h)=>min(h,max(l,x)),mod=(x,m)=>(x%m+m)%m;
const ink='#070b14',white='#f4efe2',gold='#ffd166',aqua='#55f2dc',rose='#ff6b7a',lav='#b5c8fa';
function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(round(x),round(y),round(w),round(h))}
function poly(k,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(round(p[i]),round(p[i+1]));c.closePath();c.fillStyle=k;c.fill()}
function oval(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fill()}
function txt(s,x,y,h=8,k=white,f='P',align='center'){c.save();c.textAlign=align;c.textBaseline='middle';c.font=h*S+'px '+f;c.scale(1/S,1/S);c.fillStyle=ink;c.fillText(s,round(x*S),round(y*S)+round(1.5*S));c.fillStyle=k;c.fillText(s,round(x*S),round(y*S));c.restore()}
function box(x,y,w,h,line='#52639c',bg='#101832ed'){r(x-1,y+2,w+2,h+1,ink);r(x,y,w,h,line);r(x+1,y+1,w-2,h-2,bg)}
const courses=[
['Petal Pass','#4034aa','#ff80a2','#ffca83','#503c9d','#a53683','#ff6fab','#ffb5cd','#22677d','#265976',420,1],
['Amber Ridge','#ae306f','#ff794b','#ffe795','#913559','#a32b3d','#ff6832','#ffca49','#a04b4b','#833e50',460,1.18],
['Moon Harbor','#090e49','#5940bd','#ee78ce','#262872','#093975','#1387a5','#55f2dc','#163469','#1e417b',500,1.33]];
const paint=['#ff3549','#13e8cf','#ffb527','#a674ff','#ff6fa6','#569aff'],fur=['#f34818','#6ace48','#ffbc38','#814ece','#ef719c','#6a92df'];
let lapStart=0,mode='title',idx=0,hero=0,t=0,track=courses[0],L=420,buttons=[],keys={},touch={},pointer={},hover=[-1,-1],record={},muted=false,ac,master,engine,hum,beat=0,notes=0;
try{record=JSON.parse(localStorage.driftDen1||'{}');muted=!!record.mute}catch{}
function save(){try{localStorage.driftDen1=JSON.stringify(record)}catch{}}
function unlock(){try{if(!ac){ac=new AudioContext;master=ac.createGain();master.connect(ac.destination);master.gain.value=muted?0:.36;engine=ac.createOscillator();engine.type='triangle';hum=ac.createGain();hum.gain.value=0;engine.connect(hum).connect(master);engine.start()}if(ac.state==='suspended')ac.resume()}catch{}}
function sound(n,d=.1,w='square',g=.09,end=n){if(!master||muted)return;g*=playingMusic?record.music:record.fx;if(g<=0)return;let a=ac.currentTime,o=ac.createOscillator(),e=ac.createGain();o.type=w;o.frequency.value=n;o.frequency.exponentialRampToValueAtTime(end,a+d);e.gain.setValueAtTime(g,a);e.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(e).connect(master);o.start();o.stop(a+d)}
let playingMusic=false;function audio(dt){if(!hum)return;let go=mode==='race'&&count<=0;hum.gain.setTargetAtTime(go?.12*record.fx:0,ac.currentTime,.03);engine.frequency.value=47+hero*4+speed*3+sin(t*37)*3;if(go&&(beat-=dt)<=0){playingMusic=true;beat=(lap===3?.106:.128)-idx*.0008;let b=2**(([0,2,-3,4,5,7,-5,3,-2,1,-4,6][idx])/12)*[146.83,116.54,174.61,130.81][floor(notes/16)%4];if(notes%2===0)sound(b/2,.21,'triangle',.21);if(notes%4===0)sound(108,.12,'sine',.36,35);if(notes%4===2)sound(7200,.035,'triangle',.05,1700);sound(b*[2,3,4,5,6,4,3,4,2,3,4,6,8,6,5,3][mod(notes++*(idx%3===0?1:idx%3===1?3:5),16)],.13,idx%2?'triangle':'square',.044);playingMusic=false}}
function mute(){record.mute=muted=!muted;save();if(master)master.gain.value=muted?0:.36;sound(550)}
function kart(x,y,z,id,lean=0,fire=false){
  // Native HD pixel sprites from js/drift_art.js (same 104x88 frames as tools/sprites.html).
  c.save();c.translate(round(x),round(y));c.scale(z,z);
  oval(0,0,25,4,'#09082591');
  c.translate(lean*3,0);c.rotate(.11*lean);
  let frame=(floor(t*7.5)+id)&1;
  if(window.DD){
    c.imageSmoothingEnabled=false;
    if(fire){c.drawImage(DD.flameCanvas(id,frame),-DD.KAX*.5,-DD.KAY*.5,DD.KW*.5,DD.FH*.5);}
    c.drawImage(DD.kartCanvas(id,frame,id===hero?record.skin|0:0),-DD.KAX*.5,-DD.KAY*.5,DD.KW*.5,DD.KH*.5);
    c.restore();return;
  }
  let color=id===hero&&record.skin?[0,gold,aqua][record.skin]:paint[id],coat=fur[id];
  r(-17,-17,34,12,ink);r(-16,-16,32,10,color);r(-14,-16,28,2,white);r(-16,-8,32,2,ink);r(-12,-19,24,9,'#212443');
  r(-12,-34,24,17,ink);r(-15,-30,30,10,ink);r(-10,-36,20,20,ink);r(-11,-32,22,14,coat);r(-13,-29,26,8,coat);r(-9,-34,18,12,coat);r(-8,-34,13,2,id===1?'#cfff60':'#ffb064');
  r(-14,-29,28,5,ink);r(-13,-28,26,1,'#6d5476');r(-4,-30,8,6,gold);r(-2,-29,4,4,ink);
  r(-20,-15,40,6,ink);r(-19,-14,38,3,color);r(-18,-14,36,1,white);r(-4,-14,8,3,white);r(-15,-10,30,8,ink);r(-14,-10,28,5,color);r(-6,-9,12,6,'#24253e');r(-4,-8,8,3,gold);r(-3,-7,6,1,ink);
  c.restore()}
let dist=0,lane=0,speed=0,count=3,clock=0,boost=0,charge=0,steer=0,lap=1,rank=6,item='',shield=0,notice='',life=0,ai=[],props=[],turn=0,stun=0,best=false,drifting=false,touchUI=matchMedia('(pointer: coarse)').matches;

// Courses retain the original record IDs.
const tour=[0,3,4,5,1,6,7,8,2,9,10,11],cups=['BLOSSOM','EMBER','MIDNIGHT'],drivers=['RUSTY','PIP','HONEY','PLUM','MOCHI','SKY','NOVA','FROST'],modes=['QUICK RACE','GRAND PRIX','TIME TRIAL','DAILY','MIRROR','KNOCKOUT','ENDLESS'];
paint.push('#fff35a','#9ef7ff');fur.push('#e32690','#e4ecff');
for(let [name,base,a,b,g,h,u,len,d] of [
['Bamboo Bend',0,'#186290','#64dfc4','#103f46','#2ba65f','#a1ed64',440,1.04],
['Lantern Village',0,'#301252','#ec4574','#932448','#fd6124','#ffdd67',470,1.1],
['Cloudtop Gardens',0,'#4280dc','#ffb5ea','#886cd2','#edbcff','#fffaf1',465,1.15],
['Magma Motorway',1,'#350c45','#f42b2e','#752247','#ff491c','#ffee49',460,1.19],
['Sunset Canyon',1,'#693097','#f08740','#6f214e','#be4831','#ffb961',490,1.23],
['Thunder Temple',1,'#130d49','#5a69c7','#21295f','#6744c6','#e28ffd',510,1.24],
['Neon District',2,'#121447','#ff35c9','#33125e','#e92eed','#52ffff',495,1.28],
['Phantom Circuit',2,'#080829','#2c967f','#16294d','#1ab48e','#aaffd5',520,1.33],
['Starlight Summit',2,'#25165c','#945dff','#231454','#8333c3','#ffe589',550,1.38]]){
let q=[name,a,b,u,g,g,h,u,g,g,len,d];q[9]=g.replace(/.$/,'f');courses.push(q)}
let bolt=null,wave=-5,kind=0,roundNo=0,points=[],wins=0,ghost=[],trace=[],day=0,seed=1,earned=0,coins=0,perfect=0,hits=0,finalRank=0,launch=false,prevKey=false,slide=0,roll=0,pull=0,kick=0,jump=0,spin=0,draft=0,rocket=0,magnet=0,phase=0,cut=0,elapsed=0,deadline=0,drop=0,out=false,finishAt=0,news=[],classification=[],seriesRank=0,slot=0;
record.xp??=0;record.bank??=0;record.awards??={};record.owned??={};record.skin??=0;record.trail??=0;record.fx??=1;record.music??=.75;
const tier=()=>charge>=1.12?3:charge>=.76?2:charge>=.34?1:0,colors=['#a0dbff','#49caff','#ff963a','#e387ff'],tierColor=()=>colors[tier()];
const keyFor=i=>kind===0||kind===1?i:kind===3?'daily'+day:kind+'_'+i;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function bend(s){let p=mod(s,L)/L;if(p<.05||p>.95)return 0;let x=(p-.05)/.9, k=tour.indexOf(idx),a=x*PI*2;
return (kind===4?-1:1)*track[11]*clamp(sin(a*(2+k%4)+sin(a*2)*(.13*k))*.93+.24*sin(a*(3+floor(k/4))),-1,1)}
function prep(){
if(kind===3){day=floor(Date.now()/86400000);select(tour[day%12]);hero=(day*5)%6}
if(kind===1)select(tour[floor(tour.indexOf(idx)/4)*4]);
roundNo=0;points=Array(8).fill(0);wins=0;start()}
function initRun(){lapStart=0;
bolt=null;wave=-5;seed=kind===3?day*73:Math.random()*1e9>>>0;
coins=perfect=hits=finalRank=slide=roll=pull=kick=jump=spin=draft=rocket=magnet=phase=cut=elapsed=0;
deadline=L/20+5;drop=14;out=launch=prevKey=false;news=[];trace=[];ghost=kind===2?record['ghost'+idx]||[]:[];
if(kind===2||kind===6){ai=[];rank=1}
for(let [i,o] of ai.entries()){o.id=Array.from({length:8},(_,i)=>i).filter(n=>n!==hero)[i];o.v=19.2+i*.6+tour.indexOf(idx)*.2;o.plan=4+i*1.42;o.guard=0;o.style=i}
for(let j=0;j<6;j++){
let s=24+j*L/6,side=Math.sign(bend(s+16))||1;
for(let k=0;k<4;k++)props.push({s:s+10+k*2.4,a:side*(.36+.09*k),type:'coin'});
if(j%2===idx%2)props.push({s:s+21,a:-side*.49,type:'cone'});
if(j===2||j===5)props.push({s:s+23,a:side*.63,type:'ramp'});
if(j===3)props.push({s:s+16,a:-.93*side,type:'cut'})
}}
function award(id){if(!record.awards[id]){record.awards[id]=1;news.push(id);record.bank+=30;earned+=30;toasts.push({text:'BADGE  '+id+'  +30',t:2.4})}}
function finish(){
mode='end';finishAt=t;let key=keyFor(idx);best=kind===6?dist>(record[key]||0):!out&&(!record[key]||clock<record[key]);
if(best){record[key]=kind===6?dist:clock;if(kind===2)record['ghost'+idx]=trace}
classification=[...ai,{id:hero,s:dist}].sort((a,b)=>b.s-a.s).map(a=>a.id);
if(kind===1){classification.forEach((id,i)=>points[id]+=[12,9,7,5,3,1][i]);wins+=rank===1?1:0;classification.sort((a,b)=>points[b]-points[a]);seriesRank=classification.indexOf(hero)+1;if(roundNo===3){let cup=floor(tour.indexOf(idx)/4),medal=wins===4?4:max(0,4-seriesRank);record['cup'+cup]=max(record['cup'+cup]||0,medal);if([0,1,2].every(i=>record['cup'+i]>=3))award('KING OF THE DEN')}}
earned=coins+max(4,28-rank*4)+perfect*2;record.bank+=earned;record.xp+=earned+15;
if(kind===3&&record.lastDay!==day){record.lastDay=day;record.bank+=50;earned+=50;news.push('DAILY BONUS')}
if(perfect>=10)award('DRIFT KING');
if(rank===1&&kind!==2&&kind!==6){if(finalRank===6)award('UNDERDOG');if(!hits)award('UNTOUCHABLE');if(idx===0)award('PETAL MASTER')}
save();[523,659,784,1046].forEach((f,i)=>setTimeout(()=>sound(f,.45),i*118))}
function again(){if(kind===1&&roundNo<3){roundNo++;select(tour[tour.indexOf(idx)+1]);start()}else prep()}
function impact(){
if(stun>0||shield>0||phase>0||jump>0||rocket>0)return;
hits++;hitstop=.08;chainN=0;chainT=-9;spin=.46;kick=.36;speed*=.65;charge=boost=0;stun=1.6;sound(245,.33,'sawtooth',.13,40);message('SPIN OUT')}
function use(){
if(!item||count>0||mode!=='race')return;
let front=ai.filter(o=>o.s>dist).sort((a,b)=>a.s-b.s);
if(item==='JET')turbo(2);
if(item==='ROCKET'){rocket=2.8;turbo(2.8)}
if(item==='MAGNET')magnet=9;
if(item==='GUARD')shield=7;
if(item==='PHANTOM'){phase=5;turbo(1.4)}
if(item==='LEAF'){let behind=ai.filter(o=>o.s<dist).sort((a,b)=>b.s-a.s)[0];if(behind&&dist-behind.s<2)behind.slow=1.6;props.push({type:'leaf',s:mod(dist-1,L),a:lane,at:dist-1})}
if(item==='FIRE'){if(!front.length)turbo(.9);else bolt={from:lane,to:front[0],time:clock}}
if(item==='PULSE'||item==='STORM')wave=clock
for(let o of ai)if((item==='PULSE'&&o.s>dist)||(item==='STORM'&&abs(o.s-dist)<15)||(item==='FIRE'&&o===front[0])){if(o.guard>0)o.guard=0;else o.slow=item==='FIRE'?3.1:item==='STORM'?2.6:1.45}
message(item+'!');item='';sound(940,.32,'triangle',.4,125)}
function drive(dt){
if(mode!=='race')return;
let pressed=held('drift')||held('gas');
if(count>0){if(pressed&&!prevKey&&count<.57)launch=true;prevKey=pressed;let n=Math.ceil(count);count-=dt;if(Math.ceil(count)!==n)sound(count>0?350:820,.27);if(count<=0&&launch){turbo(1.42);speed=12;message('PERFECT START')}return}
clock+=dt;life-=dt;shield-=dt;boost-=dt;stun-=dt;spin-=dt;kick-=dt;jump-=dt;rocket-=dt;magnet-=dt;phase-=dt;cut-=dt;
let dir=+!!held('right')-!!held('left'),b=bend(dist),drift=held('drift')&&speed>10&&abs(lane)<1.04&&spin<=0&&rocket<=0;
steer+=(dir-steer)*min(1,dt*12);
if(drift&&abs(b)>.13&&(dir*b>0||(!dir&&charge>0))){let n=tier();charge=min(1.4,charge+dt*(dir?1.42:.75)*(abs(lane)>.75&&abs(lane)<.99?1.35:1));if(tier()>n)sound(420+tier()*210,.19)}
if(!drift&&drifting){let n=tier();if(n&&abs(lane)<1.04){turbo([0,.65,1.14,1.83][n]*chainMul());message(['','BLUE BOOST','BLAZE BOOST','ULTRA BOOST'][n]+(chainN>1?'  CHAIN x'+chainN:''));if(n===3)perfect++}charge=0}
drifting=drift;
let dirt=abs(lane)>.99&&max(shield,phase,rocket,cut,jump)<=0;
draft=ai.some(o=>o.s>dist+1&&o.s<dist+7&&abs(o.a-lane)<.19)?min(1,draft+dt):max(0,draft-dt*2);
let target=rocket>0?35:held('brake')?8:dirt?11:boost>0?30:drift?20:20.5+draft*2.7;
speed+=clamp(target-speed,-dt*22,dt*(boost>0?33:10));
let desired=rocket>0?-lane*4:(steer*(drift?1.88:1.52)-b*min(speed,24)*.042)*min(1,speed/6);
slide+=(desired-slide)*min(1,dt*(drift?10:16));lane=clamp(lane+slide*dt,-1.19,1.19);
roll+=((steer*.019+b*.015)-roll)*dt*5;pull+=((boost>0?1:0)-pull)*dt*6;
dist+=speed*dt;turn+=b*speed*dt*2.1;
if(kind===2&&trace.length<floor(clock*10)+1)trace.push([round(dist*100),round(lane*100)]);
for(let o of ai){
o.slow-=dt;o.fast-=dt;o.guard-=dt;o.plan-=dt;let d=dist-o.s;
if(o.plan<=0){o.plan=6+rand()*6;if(o.style===1||o.style===3)o.guard=3;else if(d>1&&d<8&&abs(o.a-lane)<.24&&o.style===2)impact();else o.fast=.9}
let line=.46*bend(o.s+6)+.28*sin(o.s*.084+o.id*5);
for(let other of ai)if(other!==o&&other.s>o.s&&other.s-o.s<4&&abs(other.a-o.a)<.34)line=other.a>0?-.55:.55;
if(d>0&&d<4&&abs(lane-o.a)<.32)line=lane>0?-.6:.6;
o.a+=(clamp(line,-.83,.83)-o.a)*dt*(2+o.style*.32);
o.s+=dt*(o.slow>0?8:o.fast>0?26:o.v+sin(clock*2+o.id)*.58+clamp(d*.025,-.4,1.6))*min(1,clock*.65);
for(let p of props)if(p.type==='leaf'&&abs(o.s-p.at)<.7&&abs(o.a-p.a)<.33){o.slow=2;p.at=-999}
if(abs(d)<.66&&abs(o.a-lane)<.27&&stun<=0&&phase<=0&&jump<=0){
let sign=lane>o.a?1:-1;o.a-=sign*.2;if(boost>0||shield>0)o.slow=.9;else{slide+=sign*1.65;speed*=.94}hitstop=.05;kick=.16;stun=.52;sound(108,.12,'triangle',.35,45)}}
rank=1+ai.filter(o=>o.s>dist).length;
for(let o of props)if(abs(dist%L-o.s)<.72&&abs(lane-o.a)<(o.type==='coin'&&magnet>0?2.5:o.type==='cone'?.145:.235)&&o.used!==lap-1&&o.type!=='leaf'){
o.used=lap-1;
if(o.pad)turbo(.93);
else if(o.type==='coin'){coins++;sound(1060,.105,'sine',.3,1750)}
else if(o.type==='cone')impact();
else if(o.type==='cut'){cut=1.6;turbo(1.48);message('SHORTCUT')}
else if(o.type==='ramp'){jump=.81;turbo(1.17);message('AIR TIME')}
else if(!item){item=kind===2?'JET':['JET','GUARD','MAGNET','STORM','LEAF','FIRE','PHANTOM','PULSE','ROCKET'][floor(rand()*(rank===1?5:9))];sound(660,.25,'sine',.46,1320);message(item+' READY')}}
if(kind===5&&clock>=drop&&ai.length){drop+=11;if(rank===ai.length+1){out=true;finish();return}ai.sort((a,b)=>b.s-a.s).pop();if(!ai.length){rank=1;finish();return}message('RIVAL OUT')}
if(kind===6&&clock>=deadline){finish();return}
if(dist>=lap*L){if(lap===3&&kind!==6&&kind!==5){finish();return}let lt=clock-lapStart;lap++;lapStart=clock;let dl=bestLapRace?lt-bestLapRace:0;if(!bestLapRace||lt<bestLapRace)bestLapRace=lt;if(kind===6){props=props.filter(o=>o.type!=='leaf');}if(kind===6)deadline+=max(11,L/21-lap*.93);finalRank=rank;if(lap===3&&kind!==6&&kind!==5)banner={text:'FINAL LAP',t:1.6};message((lap===3&&kind!==6&&kind!==5?'FINAL LAP':'LAP '+lap)+(dl?'   '+(dl<0?'-':'+')+abs(dl).toFixed(2):''));sound(550,.4,'triangle',.4,1100)}}

function extra(p,x,y,w){
c.save();c.translate(round(x),round(y));c.scale(w/100,w/100);
if(window.DD){c.imageSmoothingEnabled=false;
 if(p.type==='coin'){oval(0,0,8,2.4,'#10102a80');c.drawImage(DD.coinCanvas(t*8+p.s*1.7),-7,-18,14,14)}
 else if(p.type==='cone'){oval(0,0,10,2.6,'#10102a70');c.drawImage(DD.coneCanvas(),-10,-23,20,23)}
 else if(p.type==='ramp'||p.type==='cut'){c.drawImage(DD.rampCanvas(p.type==='cut'),-24,-19,48,23);if(p.type==='cut')txt('CUT',0,-26,9,aqua)}
 c.restore();return}
if(p.type==='coin'){let a=3+abs(sin(t*5+p.s)) *4;oval(0,0,7,2,'#10102a80');oval(0,-10,a+1,9,'#a04414');oval(0,-11,a,8,gold);r(-2,-15,3,9,'#fff7b0')}
if(p.type==='cone'){r(-12,-3,24,4,ink);poly('#ff462a',-9,-3,0,-26,9,-3);r(-5,-14,10,4,white);r(-8,-6,16,3,white)}
if(p.type==='ramp'||p.type==='cut'){let h=p.type==='cut'?aqua:gold;poly(ink,-23,2,-21,-16,21,-16,23,2);for(let a of [-14,-7])poly(h,-20,a+5,0,a,20,a+5,20,a+8,0,a+3,-20,a+8);if(p.type==='cut')txt('CUT',0,-24,9,h)}
c.restore()}
function scenery(i){
if(track===courses[3]){for(let j=-1;j<=1;j++){r(j*12-4,-85,8,85,'#18533e');r(j*12-3,-84,4,82,'#7ecc4a');for(let k=0;k<5;k++){r(j*12-4,-k*17,8,2,ink);poly('#adef66',j*12,-k*17,j*12+15,-k*17-14,j*12+12,-k*17-4)}}return true}
if([4,8,9].includes(courses.indexOf(track))){r(-17,-74,34,74,ink);for(let j=0;j<5;j++){r(-16,-70+j*13,32,10,track[6]);for(let i=-1;i<=1;i++)r(9*i-3,-68+j*13,5,6,track[7]);if(track!==courses[9])poly(ink,-24,-70+j*13,0,-80+j*13,24,-70+j*13)}return true}
if([6,7,11].includes(courses.indexOf(track))){poly(track[5],-22,0,-14,-47,2,-78,22,0);poly(track[6],-22,0,2,-78,-3,-6);poly(track[7],-14,-44,2,-78,-4,-38);return true}return false}
function atmosphere(){
if(idx===2||idx===9)for(let j=0;j<16;j++){let y=101+j*4;for(let d of [-1,1])r(239+d*(195+sin(j*33+t)*19),y,2+j,1,j%2?'#ff8bcc77':'#7dfaff77')}

if([8,10,2].includes(idx))for(let j=0;j<70;j++){let x=mod(j*183-t*87,480),y=mod(j*73+t*214,270);poly('#bbecff66',x,y,x-2,y+8,x-3,y+8)}
if([4,6,9].includes(idx)&&dist%L>L*.56&&dist%L<L*.7){r(0,0,480,96,'#0b0a2488');for(let j=0;j<6;j++){let w=470/(mod(-dist,5)+j*5+1);if(w<21)continue;let h=96-w*.27;r(240-w,h,w*2,6,ink);r(240-w,h+4,w*2,2,track[7]);for(let d of [-1,1])r(240+d*w,h,5,w*.62,ink)}}
}
function car(){
let air=jump>0?sin(PI*jump/.81):0,y=214+sin(t*32)*speed/37-air*33;
if(air)oval(240,221,33,6,'#141427a0');
if(drifting)for(let d of [-1,1])poly('#130c29aa',240+d*25,216,240+d*33,216,240+d*42-slide*38,271,240+d*30-slide*38,271);
c.save();c.translate(240,y-24);c.rotate(spin>0?spin/.46*PI*2:steer*(drifting?.06:.024));if(phase>0)c.globalAlpha=.52;
kart(0,24,1.42-pull*.16,hero,steer*(drifting?1.3:.45),boost>0);c.restore();
if(boost>0&&record.trail)for(let i=0;i<30;i++){let f=mod(i*.117+t*3,1);r(240+(i%2?1:-1)*(16+f*(i%9)),y+f*32,3,4,[aqua,gold,rose][i%3])}
if(kick>0)for(let j=0;j<18;j++)r(240+sin(j*8)*52,200+cos(j*8)*25,4,3,gold)}
function ghostAt(){
let n=clock*10,i=floor(n),a=ghost[i],b=ghost[i+1]||a;if(!a)return;
return a.map((v,j)=>(v+(b[j]-v)*(n-i))/100)}
function driveHud(){

let msg=kind===5?'OUT IN '+Math.ceil(drop-clock):kind===6?Math.ceil(deadline-clock)+' SEC':kind===2?'GHOST':kind===1?'GP '+(roundNo+1)+'/4':'';
if(msg)txt(msg,240,55,9,white,'S');
let status=shield>0?'GUARD':phase>0?'PHANTOM':magnet>0?'MAGNET':draft>.38?'DRAFT':tier()?['','BLUE','BLAZE','ULTRA'][tier()]:'';
if(status)txt(status,240,143,8,tierColor());
if(kind===2&&ghostAt())txt((dist>=ghostAt()[0]?'+':'')+round(dist-ghostAt()[0])+' M',240,66,8,aqua);
}

function panel(){scene(idx,0,0,480,270);r(0,0,480,270,'#070c22a8')}
function fullscreen(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}catch{}}
function cycle(n){kind=mod(kind+n,7);if(kind===3){day=floor(Date.now()/86400000);select(tour[day%12]);hero=day*5%6}if(kind===1)select(tour[floor(tour.indexOf(idx)/4)*4])}
function page(n){if(kind!==3)select(tour[mod(floor(tour.indexOf(idx)/4)+n,3)*4])}
function racer(n){if(kind!==3){do hero=mod(hero+n,8);while(hero>=6&&!record.owned[hero-6])}}
const faces=new Image,scenes=new Image;
faces.src='assets/faces.webp';scenes.src='assets/scenes.webp';
const line='#2c3f66',dim='#93a8c8',panelBg='#111a2d';
let guideTab=0,guideReturn='select',popup=0;
function imageCell(im,i,cols,rows,x,y,w,h,top=0,part=1,shift=0,portion=1){
if(!im.naturalWidth)return;
let a=im.naturalWidth/cols,b=im.naturalHeight/rows;
c.save();c.imageSmoothingEnabled=true;
c.drawImage(im,(i%cols+shift)*a+3,(floor(i/cols)+top)*b+3,a*portion-6,b*part-6,x,y,w,h);c.restore()}
function face(i,x,y,w){imageCell(faces,i,4,2,x,y,w,w)}
function scene(i,x,y,w,h){imageCell(scenes,tour.indexOf(i),3,4,x,y,w,h,.04,.91)}
function target(x,y,w,h,fn){buttons.push({x,y,w,h,fn});return inside({x,y,w,h},...hover)}
function label(s,x,y,size=9,k=white){txt(s,x,y,size,k,'S','left')}
function checks(x,y,n,size,col){for(let a=0;a<n;a++)for(let j=0;j<3;j++)if((a+j)%2===0)r(x+a*size,y+j*size,size,size,col)}
function heading(s,x,y){r(x,y-4,2,8,aqua);label(s,x+6,y,9,aqua)}
function base(){
r(0,0,480,270,'#070b14');
for(let i=-270;i<480;i+=18)poly('#0c1322',i,0,i+8,0,i+278,270,i+270,270);
r(0,0,480,34,'#111a2d');r(0,33,480,1,line);
checks(12,10,5,4,white);
txt('DRIFT',40,18,13,white,'P','left');txt('DEN',110,18,13,gold,'P','left');
r(164,7,1,19,line);label('LV '+(1+floor(record.xp/150)),174,13,9,aqua);
r(174,21,45,3,line);r(174,21,45*(record.xp%150)/150,3,aqua);
oval(237,17,5,6,'#cc7c18');oval(237,16,4,5,gold);r(236,13,2,6,white);txt(''+record.bank,247,18,8,gold,'P','left')}
function guide(from){guideReturn=from;guideTab=0;mode='guide'}
function backGuide(){mode=guideReturn}
function keycap(k,x,y,w=16){box(x,y,w,13,'#52639c','#14203d');txt(k,x+w/2,y+7,6,white,'S')}
function lobby(){
base();let cup=floor(tour.indexOf(idx)/4);
btn('GUIDE',287,6,54,21,()=>guide('select'),false,'',7);
btn('GARAGE',346,6,59,21,()=>mode='shop',false,'',7);
btn('FS',410,6,25,21,fullscreen,false,'',7);
heading('CHOOSE YOUR CUP',12,46);
txt(['ROOKIE','EXPERT','MASTER'][cup],278,46,8,[aqua,gold,rose][cup],'S','right');
for(let j=0;j<3;j++){
let x=12+j*90,sel=cup===j,over=kind!==3&&target(x,55,86,20,()=>select(tour[j*4]));
box(x,55,86,20,sel?gold:over?aqua:line,sel?'#392945':panelBg);
txt(cups[j],x+43,66,7,sel?gold:white);
let medal=record['cup'+j];if(medal)r(x+2,57,4,16,['', '#e09059',dim,gold,aqua][medal])}
for(let j=0;j<4;j++){
let i=tour[cup*4+j],x=12+j%2*135,y=81+floor(j/2)*65,on=idx===i||kind===1,over=kind!==1&&kind!==3&&target(x,y,131,60,()=>select(i));
if(on)r(x-2,y-2,135,64,'#ffd76630');box(x,y,131,60,on?gold:over?aqua:line,on?'#352945':panelBg);
scene(i,x+2,y+2,127,42);
r(x+2,y+2,18,12,'#07102ad9');txt('0'+(j+1),x+11,y+9,6,white);
if(on){r(x+2,y+42,127,2,gold);checks(x+109,y+4,5,3,white)}
if(kind===3&&!on)r(x+1,y+1,129,58,'#070b16a0');
txt(courses[i][0].toUpperCase(),x+65,y+52,8,on?gold:white,'S')}
let score=record[keyFor(idx)];
label(kind===1?'4 RACES   /   12 PTS FOR FIRST':kind===6?'LONGEST   '+round(score||0)+' M':'BEST   '+time(score),13,216,8,dim);
if(kind!==1)txt(track[10]+' M / LAP',278,216,8,dim,'S','right');
r(286,41,1,177,line);
heading('RACE MODE',296,46);txt('Q / E',468,46,8,dim,'S','right');
btn('<',296,55,24,23,()=>cycle(-1));btn('>',444,55,24,23,()=>cycle(1));
let over=target(322,55,120,23,()=>cycle(1));box(322,55,120,23,over?aqua:line,panelBg);txt(modes[kind],382,67,8,gold);
txt(['3 LAPS  /  5 RIVALS','HIGHEST TOTAL WINS','CHASE YOUR BEST GHOST','FIXED GRID  /  +50 DAILY','REFLECTED CORNERS','LAST PLACE DROPS OUT','BEAT THE LAP CLOCK'][kind],382,89,8,dim,'S');
heading('DRIVER',296,105);txt(drivers[hero],468,105,8,gold,'P','right');
for(let i=0;i<8;i++){
let x=296+(i%4)*44,y=114+floor(i/4)*43,locked=i>=6&&!record.owned[i-6],over=kind!==3&&target(x,y,40,40,()=>{if(locked){mode='shop';popup=t+2}else{hero=i;sound(540+i*40)}});
box(x,y,40,40,hero===i?gold:over?aqua:line,ink);face(i,x+2,y+2,36);
if(locked){r(x+2,y+2,36,36,'#060b1dbb');r(x+16,y+13,8,7,gold);r(x+18,y+15,4,6,ink);r(x+14,y+19,12,9,gold);r(x+19,y+21,2,4,ink)}
if(hero===i){r(x+1,y+37,38,2,gold);poly(gold,x,y,x+9,y,x,y+9)}}
txt(kind===3?'DAILY DRIVER LOCKED':'PICK A PORTRAIT TO SWITCH',382,214,8,dim,'S');
r(0,225,480,45,'#111a2d');r(0,225,480,1,line);
if(touchUI)label('STEER WITH THE ARROWS',13,240,9,white);else{keycap('A',13,234);keycap('D',31,234);label('STEER',53,240,8,white);keycap('SPACE',96,234,30);label('DRIFT',134,240,8,white);keycap('X',182,234);label('ITEM',200,240,8,white)}
label('AUTO GAS   /   RELEASE DRIFT FOR BOOST',13,255,8,aqua);
r(291,227,182,40,(.5+.5*sin(t*4))>.5?'#ffd76633':'#ffd76618');btn(kind===1?'START CUP >':'START RACE >',296,232,172,30,prep,true,'',10)}
const chapters=[
[['START BOOST','Tap Drift in the last half-second before GO.'],['STEER','Use A / D or arrows. Gas is automatic. S brakes.'],['DRIFT','Hold Space or Drift while steering into a bend.'],['BOOST','Release on blue, orange or purple for more speed.'],['DRAFT','Follow close behind a rival to gain speed.'],['ROAD','Hit blue pads and gold ramps. Avoid cones.']],
[['JET / ROCKET','Boost forward. Rocket also steers for you.'],['GUARD','Blocks hits and protects your speed off-road.'],['FIRE / PULSE','Slow the nearest leader or everyone ahead.'],['STORM','Slows nearby rivals in both directions.'],['LEAF','Drop a trap behind you.'],['MAGNET / PHANTOM','Draw in coins or phase through rivals.']],
[['GRAND PRIX','Race four tracks. Place top three for a trophy.'],['PLATINUM','Win all four races in one cup.'],['TIME TRIAL','Finish once to save a ghost on this device.'],['DAILY','First finish each UTC day earns 50 extra coins.'],['KNOCKOUT','Last place drops at 14s, then every 11s.'],['ENDLESS','Finish each lap before your clock runs out.']],
[['DRIFT KING','Release ten purple boosts in a race.'],['UNDERDOG','Start the final lap last and finish first.'],['UNTOUCHABLE','Win without a spinout.'],['PETAL MASTER','Win a race on Petal Pass.'],['KING OF THE DEN','Take gold or platinum in all three cups.'],['GARAGE','Each new badge pays 30 coins. Buy gear there.']]];
function manual(){
base();btn('BACK',353,6,78,22,backGuide);heading('DRIVER GUIDE',12,46);
['DRIVING','ITEMS','MODES','BADGES'].forEach((n,i)=>btn(n,12+i*115,56,110,22,()=>guideTab=i,i===guideTab,false,8));
chapters[guideTab].forEach(([a,b],i)=>{let y=86+i*27;box(12,y,455,24,line,panelBg);label(a,20,y+12,8,record.awards[a]?gold:aqua);label(b,142,y+12,8,white)});
txt('P  PAUSE     M  MUTE     F  FULLSCREEN     ESC  BACK',240,258,8,dim,'S')}

function shop(){
base();btn('BACK',350,6,80,21,menu);
heading('PIT GARAGE',12,47);heading('YOUR DRIVER',284,47);
let goods=['NOVA','FROST','GOLD PAINT','ICE PAINT','COMET TRAIL'],cost=[90,170,55,70,110];
for(let i=0;i<5;i++){let y=57+i*31,active=i<2?hero===6+i:i===4?record.trail:record.skin===i-1,owned=record.owned[i];
box(12,y,257,28,active?gold:line,panelBg);
if(i<2)face(6+i,15,y+2,24);else for(let j=0;j<3;j++)poly(i===4?[aqua,rose,gold][j]:i===2?gold:aqua,16+j*6,y+21,21+j*6,y+8,25+j*6,y+8,20+j*6,y+21);
label(goods[i],47,y+14,9,white);
btn(i<2&&kind===3?'DAILY':!owned?cost[i]+' C':active?(i<2?'ACTIVE':'REMOVE'):'EQUIP',180,y+4,84,20,buy,!owned&&record.bank>=cost[i],false,7);
function buy(){if(i<2&&kind===3)return;if(!owned){if(record.bank<cost[i]){popup=t+2;sound(145);return}record.bank-=cost[i];record.owned[i]=1}
if(i<2)hero=6+i;else if(i===4)record.trail=!record.trail;else record.skin=active?0:i-1;save();sound(820)}}
box(284,57,183,81,line,panelBg);face(hero,288,61,73);kart(414,115+sin(t*3),1.12,hero,0,!!record.trail);txt(drivers[hero],414,128,8,gold);
heading('BADGES',284,151);
chapters[3].slice(0,5).forEach(([s],i)=>{label(s,284,165+i*12,8,record.awards[s]?gold:dim);txt(record.awards[s]?'WON':'--',465,165+i*12,8,record.awards[s]?aqua:dim,'S','right')});
label(t<popup?'EARN COINS TO UNLOCK NEW GEAR':'EARN COINS FROM RACES AND BADGES',12,222,8,t<popup?gold:dim);
for(let [i,s] of ['music','fx'].entries())btn(s.toUpperCase()+' '+round(record[s]*100)+'%',12+i*131,234,126,24,()=>{record[s]=mod(record[s]+.25,1.25);save()},false,'',7);
btn('BADGE GUIDE',284,234,183,24,()=>{guide('shop');guideTab=3},false,'',8)}
function raceBar(){
r(0,0,480,35,'#080e20ee');r(0,34,480,1,line);
face(hero,5,4,27);txt(kind===2?'TT':kind===6?'RUN':ord(rank),57,18,12,gold);
for(let x of [84,147,196,281])r(x,6,1,22,line);
txt('LAP',116,10,8,dim,'S');txt(lap+(kind===6||kind===5?'':' / 3'),116,23,8,white);
oval(160,17,5,6,gold);r(159,14,2,6,'#d38029');txt(''+coins,180,18,8,gold);
let arrow=bend(dist+10);txt(abs(arrow)>.5?(arrow>0?'>>>':'<<<'):'---',239,17,11,abs(arrow)>.5?aqua:dim);
txt(time(clock),326,18,9,white);
if(mode==='race'){btn('?',373,6,28,22,()=>{pause();guide('pause')});btn('II',444,6,30,22,pause)}
}
function dashboard(){
r(0,232,480,38,'#080e20ed');r(0,232,480,1,line);
btn(item?item+' [X]':'ITEM  -',8,239,94,24,use,!!item);
txt('DRIFT',151,245,8,dim,'S');
for(let j=0;j<3;j++){let x=121+j*23;r(x,253,21,4,line);r(x,253,21*clamp((charge-[0,.34,.76][j])/[.34,.42,.36][j],0,1),4,colors[j+1])}
txt(round(speed*8)+' KM/H',242,252,10,boost>0?aqua:white);
label(track[0].toUpperCase(),305,245,8,gold);
label(modes[kind],305,258,8,dim);
txt('LAP',443,245,8,dim,'S');txt(time(clock-lapStart),443,258,7,aqua)}

function results(){
panel();let gp=kind===1,solo=kind===2||kind===6;
let a=t-finishAt;
for(let j=0;j<64;j++)r(mod(j*61+sin(t+j)*12,480),mod(j*71+t*32,270),2,3,paint[j%6]);
box(54,12,372,246,gold);
txt(gp?cups[floor(tour.indexOf(idx)/4)]+' GP  '+(roundNo+1)+'/4':track[0].toUpperCase(),240,30,10,gold);
txt(out?'ELIMINATED':kind===6?round(dist)+' M':kind===2?time(clock):ord(rank)+' PLACE',240,53,14,white);
if(solo){face(hero,208,67,64);txt(best?'PERSONAL BEST':'TRY AGAIN',240,147,9,aqua)}
else{for(let i=0;i<min(3,classification.length);i++){let x=[240,141,339][i],y=[118,133,138][i],id=classification[i];box(x-24,y-48,48,48,[gold,lav,'#f19555'][i]);face(id,x-23,y-47,46);box(x-44,y,88,158-y,[gold,lav,'#f19555'][i]);txt((id===hero?'YOU':drivers[id])+(gp?' '+points[id]:' ' +ord(i+1)),x,y+10,7,id===hero?gold:white,'S')}}
txt(gp?'CUP '+ord(seriesRank)+'  /  '+points[hero]+' POINTS':(best?'NEW BEST  ':'')+time(clock)+'   '+perfect+' ULTRA',240,171,9,aqua,'S');
txt('+'+floor(earned*min(1,a*2))+' COINS   LV '+(1+floor(record.xp/150)),240,188,9,gold);
txt(news.length?news[floor(a)%news.length]:gp&&roundNo===3?['FINISHED','BRONZE','SILVER','GOLD','PLATINUM'][wins===4?4:max(0,4-seriesRank)]:'',240,203,8,white,'S');
btn(gp&&roundNo<3?'NEXT RACE':'RETRY',78,218,154,28,again,true);btn('CIRCUITS',248,218,154,28,menu)}

function sky(){
let g=c.createLinearGradient(0,0,0,99);[0,.65,1].forEach((v,i)=>g.addColorStop(v,track[i+1]));r(0,0,480,104,g);
for(let i=0;i<55;i++)r(mod(i*137-turn*.2,480),i*29%67,1,1,white);
let sun=mod(335-turn*.22,580)-50;oval(sun,59,24,24,'#fff1be36');oval(sun,59,18,18,'#fff4bd');
for(let i=0;i<14;i++){let u=mod(i*179-turn*.44-t*2,600)-70,h=18+i*17%51;r(u,h,51,2,'#ffd5ee85');r(u+15,h-3,20,3,'#ffbfe97a')}
for(let i=-1;i<5;i++){let u=i*170-mod(turn*.56,170),h=i%2?45:61;poly(track[4],u-106,101,u-34,h+23,u-5,h,u+6,h,u+43,h+30,u+110,101);poly('#453385',u-4,h,u+6,h,u+43,h+30,u+110,101,u+20,101);poly('#ffe3ea',u-27,h+18,u-5,h,u+6,h,u+30,h+20,u+9,h+12,u+11,h+20,u-4,h+9,u-10,h+17,u-10,h+12)}
for(let i=0;i<62;i++){let u=mod(i*13-turn,806)-15,h=77+(i*79%19);r(u,h,14,101-h,'#242251');for(let j=0;j<3;j++)r(u+2+j*4,h+3,2,3,j==1?rose:gold);if(i%12===2)for(let j=0;j<4;j++){let w=15-j*2;r(u-5,h-j*7,11,8,'#bd254f');r(u-3,h-j*7,7,4,gold);poly(ink,u-w,h-j*7,u,h-j*7-7,u+w,h-j*7)}}
}
const SCENERY=['tree','pine','lighthouse','bamboo','pagoda','tree','spire','spire','pagoda','spire','lighthouse','spire'];
function tree(x,y,z,i){
c.save();c.translate(round(x),round(y));c.scale(z,z);
if(window.DD){c.imageSmoothingEnabled=false;let cv;
 if(i%7===0)cv=DD.scnCanvas('flag',[track[6],track[7]],(i>>1)&1);
 else if(i%3===0)cv=DD.scnCanvas('lantern',null,(i>>1)&1);
 else cv=DD.scnCanvas(SCENERY[idx]||'tree',[track[5],track[6],track[7]],(i+floor(i/5))&1);
 if(cv){let k=.46;c.drawImage(cv,-cv.width*k/2,-cv.height*k+7,cv.width*k,cv.height*k)}
 c.restore();return}
if(i%7===0){for(let j=-1;j<=1;j++){let h=-12+sin(t*6+j*2)*2,u=j*13;r(u-5,h,10,-h,paint[mod(i+j,6)]);r(u-6,h-10,12,11,ink);r(u-5,h-9,10,8,fur[mod(i+j,6)]);r(u-3,h-6,2,2,ink);r(u+2,h-6,2,2,ink);r(u+6,h-16,2,18,white);r(u+8,h-16,8,6,gold)}c.restore();return}if(i%3!==0&&scenery(i)){c.restore();return}if(i%3===0){r(-2,-43,4,43,ink);r(-1,-42,1,40,'#a83857');r(-10,-43,20,3,ink);for(let u of [-8,8]){r(u-4,-40,8,14,ink);r(u-4,-38,8,10,'#ff463b');r(u-2,-37,4,8,gold);r(u-1,-36,2,5,white);r(u-1,-26,2,4,rose)}}else{
if(track===courses[1]){r(-4,-39,8,39,ink);for(let j=0;j<4;j++){let h=-19-j*11,w=24-j*4;poly(track[5],-w,h,0,h-26,w,h);poly(track[6],-w,h,0,h-26,5,h-5);poly(track[7],-w,h,0,h-26,-5,h-9)}c.restore();return}
if(track===courses[2]){r(-5,-60,10,60,ink);r(-3,-58,4,57,'#456aff');r(-13,-61,26,5,ink);r(-9,-76,18,15,ink);r(-7,-74,14,11,aqua);r(-2,-73,4,9,white);poly(ink,-16,-76,0,-89,16,-76);for(let j=0;j<3;j++)r(-5,-13-j*13,10,5,aqua);c.restore();return}
r(-4,-39,8,39,ink);r(-3,-39,3,39,'#76405a');poly(ink,-2,-14,-21,-32,-14,-31,2,-19,14,-38,18,-33);
for(let j=0;j<9;j++){let u=sin(j*2.4+i)*max(2,22-j*2.4),h=-31-j*3+cos(i+j)*4;r(u-12,h-6,24,14,track[5]);r(u-9,h-10,18,13,track[6]);r(u-13,h-6,23,5,track[6]);r(u-6,h-11,11,4,track[7]);r(u-9,h-6,4,3,track[7]);r(u+5,h-3,2,2,white)}}
c.restore()}
function world(){
let hill=round((4+idx%4*2)*sin(dist/L*PI*6)),horizon=96+hill,focal=330-2.64*hill;
r(0,0,480,20,track[1]);if(window.DD&&DD.bgDraw)DD.bgDraw(c,idx,track,turn,horizon);else{c.save();c.translate(0,hill);if(scenes.naturalWidth){imageCell(scenes,tour.indexOf(idx),3,4,0,0,480,101,.045,.59,.075+.065*sin(turn*.008),.85)}else sky();c.restore()}let offsets=[0],slope=0;for(let j=1;j<=165;j++){slope+=bend(dist+j-3)*.008;offsets.push(offsets[j-1]+slope)}
function pos(z,a){let w=370/z,i=floor(z);return [240+w*(a-lane+offsets[i]+(offsets[i+1]-offsets[i])*(z-i)),horizon+focal/z,w]}
for(let y=horizon+2;y<271;y++){let z=min(164,focal/(y-horizon)),[x,_,w]=pos(z,0),s=mod(dist+z-2.64,L),stripe=floor(s/2)%2;
r(0,y,480,1,track[8+stripe]);r(x-w*1.16,y,w*2.32,1,'#1e2045');r(x-w*1.13,y,w*2.26,1,stripe?'#ff4461':'#fff4d5');r(x-w,y,w*2,1,stripe?'#41405e':'#454463');
for(let d of [-1,1]){r(x+w*d*.954,y,w*.014+1,1,'#ffdda8');if(s%5<2)r(x+d*.34*w,y,w*.018+1,1,'#aba1bb');r(x+d*.76*w,y,.054*w,1,'#10163322')}
if(s<1.65)for(let j=0;j<20;j++)r(x-w+j*w*.1,y,w*.1+1,1,(j+floor(s*2))%2?white:ink)
}
let fog=c.createLinearGradient(0,horizon,0,horizon+58);fog.addColorStop(0,track[2]+'66');fog.addColorStop(.4,track[1]+'26');fog.addColorStop(1,track[1]+'00');r(0,horizon,480,58,fog);
let list=[];
for(let j=0;j<16;j++){
let s=(floor(dist/4)+j)*4,z=s-dist+2.64;if(z<1.46)continue;
for(let side of [-1,1]){
let [x,y,w]=pos(z,1.21*side),[xx,yy,ww]=pos(z+4,1.21*side);
if(min(x,xx)>520||max(x,xx)<-40)continue;
list.push([z+.1,()=>{
let h=w*.105,hh=ww*.105;
poly('#151939',x,y,xx,yy,xx,yy-hh,x,y-h);
poly(floor(s/4)%2?track[6]:track[7],x,y-h*.84,xx,yy-hh*.84,xx,yy-hh*.41,x,y-h*.41);
r(x-w*.012,y-h*1.25,w*.025+1,h*1.25,ink);
r(x-w*.012,y-h*1.25,w*.025+1,h*.28,gold);
let b=bend(s);if(abs(b)>.54&&side*b<0&&s%8===0){c.save();c.translate(x,y-h);c.scale(w/100,w/100);r(-11,-17,22,16,ink);for(let u of [-5,4]){let d=side*4;poly(gold,u+d,-15,u,-15,u-d,-9,u,-3,u+d,-3,u,-9)}c.restore()}
}])}}

for(let j=0;j<55;j++){let z=mod(j*3.41-dist,47)+2,[x,y,w]=pos(z,(j%2?1:-1)*(1.2+(j*7%21)*.19));if(x<0||x>480)continue;r(x,y,w*.16+1,max(1,w*.018),track===courses[2]?aqua:'#ffffff36')}
let lineZ=mod(-dist,L)+2.64;
if(lineZ<75){let [x,y,w]=pos(lineZ,0);list.push([lineZ,()=>{c.save();c.translate(x,y);c.scale(w/100,w/100);for(let d of [-1,1]){r(109*d-6,-106,12,106,ink);r(109*d-4,-105,7,100,'#d62e45');r(109*d-4,-38,7,4,gold)}r(-132,-110,264,12,ink);r(-125,-100,250,6,rose);r(-116,-95,232,20,ink);for(let j=0;j<3;j++)for(let k=0;k<36;k++)if((j+k)%2)r(-108+k*6,-94+j*6,6,6,white);box(-42,-100,84,28,gold);txt('FINISH',0,-85,11,gold);c.restore()}])}
for(let j=0;j<15;j++){let n=floor(dist/7)+j,z=n*7-dist+2.64;if(z<1.7)continue;for(let d of [-1,1]){let [x,y,w]=pos(z,1.34*d);if(x>-110&&x<590)list.push([z,()=>tree(x,y,w/64,n+d)])}}
for(let o of props){let z=mod(o.s-dist+3,L)-3+2.64;if(z<1.8||z>68||o.used===floor((dist+z-2.64+.1)/L))continue;let [x,y,w]=pos(z,o.a);if(o.type){if(o.type!=="leaf")list.push([z,()=>extra(o,x,y,w)]);continue}
list.push([z,()=>{c.save();c.translate(x,y);c.scale(w/100,w/100);if(window.DD){c.imageSmoothingEnabled=false;if(o.pad){c.drawImage(DD.padCanvas(t*6+o.s),-17,-7.5,34,13)}else{oval(0,0,10,2,'#10132780');c.translate(0,-11+sin(t*5+o.s)*2);c.drawImage(DD.boxCanvas(floor(t*3+o.s)),-12,-12,24,24)}}else if(o.pad){r(-20,-7,40,13,'#1d9ae2');for(let h of [-6,0])poly(aqua,-19,h+5,0,h,19,h+5,19,h+8,0,h+4,-19,h+8)}else{oval(0,0,10,2,'#10132780');c.translate(0,-13+sin(t*5+o.s)*2);c.rotate(.12*sin(t*4));box(-9,-9,18,18,white,'#803af6');r(-7,-7,14,2,rose);txt('?',0,1,12,gold)}c.restore()}])}
for(let p of props)if(p.rival){let z=p.at-dist+2.64;if(z>1.95&&z<77){let[x,y,w]=pos(z,p.a);list.push([z,()=>r(x-4*w/99,y-1,8*w/99,4*w/99,'#7ad17a')])}}
for(let o of ai){let z=o.s-dist+2.64;if(z<1.95||z>77)continue;let [x,y,w]=pos(z,o.a);list.push([z,()=>kart(x,y,w/99,o.id,0,o.fast>0)])}
let ghostPoint=ghostAt();if(kind===2&&ghostPoint){let z=ghostPoint[0]-dist+2.64;if(z>1.95&&z<75){let [x,y,w]=pos(z,ghostPoint[1]);list.push([z,()=>{c.save();c.globalAlpha=.42;kart(x,y,w/99,hero);c.restore()}])}}
list.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
for(let i=0;i<30;i++){let x=mod(i*71+t*23-turn*1.5,480),y=mod(i*19+t*16,165);r(x,y,2,1,track[7])}
if(boost>0)for(let i=0;i<36;i++){let a=i*34.62,u=mod(t*2+i*.137,1);poly('#b5ffff99',240+cos(a)*(190+u*90),139+sin(a)*(88+u*80),240+cos(a)*(231+u*90),139+sin(a)*(119+u*80),242+cos(a)*(190+u*90),140+sin(a)*(88+u*80))}
if(bolt&&clock-bolt.time<.38){let f=(clock-bolt.time)/.38,[x,y]=pos(min(150,2.64+max(0,bolt.to.s-dist)*f),bolt.from*(1-f)+bolt.to.a*f);for(let j=0;j<6;j++)oval(x, y-14+j*3,8-j,7-j,j===0?white:j<3?gold:rose)}
if(clock-wave<.45){c.strokeStyle=aqua;c.lineWidth=3;c.beginPath();c.ellipse(240,214,10+(clock-wave)*690,5+(clock-wave)*230,0,0,PI*2);c.stroke()}
atmosphere();if(shield>0)oval(240,193,44,39,'#55fffa55');
car();
if(drifting||abs(lane)>1)for(let i=0;i<24;i++){let u=mod(i*.13+t*3,1);r(240+(i%2?1:-1)*(24+u*(i%9)*3)-steer*u*18,210+u*(i%7)*4,2+u*2,3,abs(lane)>1?'#cea38a':tierColor())}
}
function message(a){notice=a;life=1.15}
function turbo(d){boost=max(boost,d);sound(135,.38,'sawtooth',.12,730)}

function start(){track=courses[idx];L=track[10];mode='race';count=3;fx=[];hitstop=0;lastRank=0;bestLapRace=0;banner={text:'',t:0};chainN=0;chainT=-9;lap=1;rank=6;dist=speed=turn=clock=lane=charge=boost=shield=life=steer=stun=notes=beat=0;drifting=false;item='';ai=[];props=[];keys={};touch={};sound(350,.24);
for(let i=0;i<5;i++)ai.push({s:3+i*2.3,a:i%2?.42:-.42,id:(hero+i+1)%6,v:19.2+i*.6+idx*.36,slow:0,fast:0});
for(let j=0;j<6;j++){let s=24+j*L/6;for(let a of [-.63,0,.63])props.push({s,a});props.push({s:s+32,a:Math.sign(bend(s+32))*.44,pad:true})}initRun()}
let hitstop=0,fx=[],lastRank=0,padPrev={},frameDt=0,toasts=[],banner={text:'',t:0},fadeT=0,lastMode='',bestLapRace=0,chainN=0,chainT=-9,itemKey='KeyX',rebind=null;
function chainMul(){if(clock-chainT<2.2)chainN=min(chainN+1,3);else chainN=1;chainT=clock;return 1+.25*(chainN-1)}
function keyName(c){return ({Space:'SPACE',ShiftLeft:'L-SHIFT',ShiftRight:'R-SHIFT',ControlLeft:'L-CTRL',ArrowLeft:'LEFT',ArrowRight:'RIGHT',ArrowUp:'UP',ArrowDown:'DOWN'})[c]||c.replace('Key','').replace('Digit','')}
function codesFor(a){return Object.keys(bindings).filter(k=>bindings[k]===a)}
function spawnFx(x,y,vx,vy,g,life,col,size){if(fx.length<400)fx.push({x,y,vx,vy,g,life,max:life,col,size})}
function ordinal(n){return ['','1ST','2ND','3RD','4TH','5TH','6TH','7TH','8TH'][n]||n+'TH'}
function getPad(){let list=navigator.getGamepads?navigator.getGamepads():[];for(let g of list)if(g&&g.connected)return g;return null}
function padBtn(g,i){return !!(g&&g.buttons[i]&&g.buttons[i].pressed)}
function padHeld(k){let g=getPad();if(!g)return false;let a=g.axes[0]||0;
 if(k==='left')return a<-.3||padBtn(g,14);
 if(k==='right')return a>.3||padBtn(g,15);
 if(k==='brake')return padBtn(g,6)||padBtn(g,13);
 if(k==='drift')return padBtn(g,0)||padBtn(g,1)||padBtn(g,4)||padBtn(g,5);
 if(k==='gas')return padBtn(g,7)||padBtn(g,0);
 return false}
function btnEdge(g,i){let now=padBtn(g,i),was=padPrev[i];padPrev[i]=now;return now&&!was}
function stepVol(v){return [0,.25,.5,.75,1][(floor(v*4+.01)+1)%5]}
function fxStep(dt){
 let g=getPad(),e0=false,e1=false,e2=false,e9=false;
 if(g){e0=btnEdge(g,0);e1=btnEdge(g,1);e2=btnEdge(g,2);e9=btnEdge(g,9)}
 if(g){
  if(mode==='title'&&e0){unlock();menu()}
  else if(mode==='select'&&e0){unlock();prep()}
  else if(mode==='settings'&&e1){mode='title'}
  else if(mode==='end'&&e0){again()}
  else if(mode==='race'){
   if(count>0&&count<.57&&(e0||e1))launch=true;
   if(count<=0&&e2)use();
   if(e9)pause()}
 }
 if(mode==='race'&&count<=0&&jump<=0){
  if(drifting&&speed>8&&Math.random()<.6)for(let d of [-1,1])spawnFx(240+d*26,266,d*(10+Math.random()*12),-(6+Math.random()*10),-20,.45,'#e4e6f2',4);
  if(boost>0&&Math.random()<.8)for(let d of [-1,1])spawnFx(240+d*18,262,d*(Math.random()*20-10),-(40+Math.random()*30),120,.3,Math.random()<.5?'#ffd76b':'#7af5ff',3);
  if(speed>17&&Math.random()<.5)spawnFx(Math.random()*480,44+Math.random()*60,0,260+Math.random()*200,0,.25,'#ffffff30',1.5);
  if(charge>0&&tier()>0&&Math.random()<.7)for(let d of [-1,1])spawnFx(240+d*24,266,d*(Math.random()*16-8),-(20+Math.random()*20),80,.25,tierColor(),2)}
 banner.t-=dt;if(mode==='race'&&count<=0){rivalPickups();rivalItems(dt);for(let p of props)if(p.rival&&abs(p.at-dist)<.7&&abs(p.a-lane)<.33){rivalHit('LEAF',.8);p.at=-999}props=props.filter(p=>!p.rival||p.at>dist-40)}for(let q of fx){q.life-=dt;q.x=(q.x||0);q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=q.g*dt}
 fx=fx.filter(q=>q.life>0);
 if(mode==='race'&&count<=0){if(lastRank&&life<=0){if(rank<lastRank)message('MOVED UP TO '+ordinal(rank));else if(rank>lastRank)message('DROPPED TO '+ordinal(rank))}lastRank=rank}else lastRank=0;
}
function drawFx(){for(let q of fx){let a=q.life/q.max,z=max(1,q.size*(.4+.6*a));r(q.x-z/2,q.y-z/2,z,z,q.col)}
 if(banner.t>0){let a=min(1,banner.t);c.globalAlpha=a;box(110,96,260,48,gold,'#0b0a24ee');txt(banner.text,240,120,20,gold);c.globalAlpha=1}}
function drawOverlays(){
 c=screenCtx;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;
 if(mode!==lastMode){fadeT=.3;lastMode=mode}
 if(fadeT>0){c.globalAlpha=min(1,fadeT/.3);c.fillStyle='#050a22';c.fillRect(0,0,v.width,v.height);fadeT-=frameDt;c.globalAlpha=1}
 c.setTransform(S,0,0,S,0,0);
 for(let i=toasts.length-1;i>=0;i--){toasts[i].t-=frameDt;if(toasts[i].t<=0)toasts.splice(i,1)}
 if(toasts.length&&mode!=='title'){let q=toasts[0];c.globalAlpha=min(1,q.t);box(96,46,288,22,gold,'#0b0a24ee');txt(q.text,240,57,8,gold,'S');c.globalAlpha=1}
 c.restore()}
function settings(){base();heading('SETTINGS',12,46);
 const toggle=(key)=>{record[key]=record[key]===0?1:0;save()};
 const rows=[
  ['MUSIC',round(record.music*100)+'%',()=>{record.music=stepVol(record.music);save()}],
  ['SOUND FX',round(record.fx*100)+'%',()=>{record.fx=stepVol(record.fx);save()}],
  ['SCREEN SHAKE',record.shake===0?'OFF':'ON',()=>toggle('shake')],
  ['DRIFT KEY',keyName(codesFor('drift')[0]||'?'),()=>rebind='drift'],
  ['ITEM KEY',keyName(itemKey),()=>rebind='item'],
  ['STEER LEFT',keyName(codesFor('left')[0]||'?'),()=>rebind='left'],
  ['STEER RIGHT',keyName(codesFor('right')[0]||'?'),()=>rebind='right']];
 rows.forEach(([name,val,fn],i)=>{let y=64+i*24,key=['DRIFT KEY','ITEM KEY','STEER LEFT','STEER RIGHT'][i-3];
  box(12,y,455,20,rebind&&key&&rebind===['drift','item','left','right'][i-3]?gold:line,panelBg);
  label(name,22,y+11,8,white);
  btn(rebind&&key&&rebind===['drift','item','left','right'][i-3]?'PRESS A KEY':val,300,y+2,156,16,fn,false,'',7)});
 btn('BACK',353,6,78,22,()=>{rebind=null;mode='title'},false,'',8);
 txt(rebind?'PRESS A KEY  /  ESC CANCELS':'ESC  BACK          CLICK A KEY ROW TO CHANGE IT',240,258,8,dim,'S')}
const RIVAL_ITEMS=['JET','ROCKET','MAGNET','GUARD','PHANTOM','FIRE','PULSE','STORM','LEAF'];
function pickRivalItem(){return RIVAL_ITEMS[floor(Math.random()*RIVAL_ITEMS.length)]}
// hit the player (speed penalty) or another rival (slow, or consumed by its guard)
function hitTarget(v,name,mult,slowT){
 if(v==='player'){if(shield>0||phase>0||stun>0)return;speed*=mult;kick=.2;hitstop=.04;sound(180,.2,'sawtooth',.1,90);message('HIT BY '+name+'!');return}
 if(v.guard>0)v.guard=0;else v.slow=max(v.slow||0,slowT)}
// racers ahead of o (rivals and the player) within range, nearest first
// rivals take an item only by driving over an item box, once per box per lap, and only while empty-handed and off cooldown
function rivalPickups(){
 for(let o of ai){
  if(o.item||(o.cool||0)>0)continue;
  let lapIdx=floor(o.s/L),here=mod(o.s,L);
  for(let p of props){
   if(p.type||p.pad||p.rival)continue;
   if(abs(here-p.s)<.72&&abs(o.a-p.a)<.235){
    p.taken=p.taken||{};
    if(p.taken[o.id]===lapIdx)continue;
    p.taken[o.id]=lapIdx;
    o.item=pickRivalItem();break;
   }
  }
 }
}
function targetsAhead(o,range){let list=ai.filter(v=>v!==o&&v.s>o.s&&v.s-o.s<range).map(v=>({v,d:v.s-o.s}));if(dist>o.s&&dist-o.s<range)list.push({v:'player',d:dist-o.s});return list.sort((a,b)=>a.d-b.d)}
// every rival item; rivals use them on the nearest racer in range
function rivalItems(dt){
 for(let o of ai){
  o.cool=(o.cool||0)-dt;
  if(o.item===undefined)o.item=null;
  if(!o.item||o.cool>0)continue;
  let gap=o.s-dist,ahead=gap<0,used=true;
  switch(o.item){
   case 'JET': if(ahead&&gap>-40)o.fast=1.1;else used=false;break;
   case 'ROCKET': if(ahead&&gap>-60)o.fast=1.5;else used=false;break;
   case 'MAGNET': if(ahead&&gap>-30)o.fast=.9;else used=false;break;
   case 'GUARD': if(ahead&&gap>-30)o.guard=5;else used=false;break;
   case 'PHANTOM': if(ahead&&gap>-30){o.fast=.9;o.guard=5}else used=false;break;
   case 'FIRE': {let t=targetsAhead(o,35);if(t.length)hitTarget(t[0].v,'FIRE',.72,3.1);else used=false;break}
   case 'PULSE': {let t=targetsAhead(o,60);if(t.length)t.forEach(x=>hitTarget(x.v,'PULSE',.85,1.45));else used=false;break}
   case 'STORM': {let hit=false;for(let v of ai)if(v!==o&&abs(v.s-o.s)<15){hitTarget(v,'STORM',.85,2.6);hit=true}if(abs(dist-o.s)<15){hitTarget('player','STORM',.85,0);hit=true}if(!hit)used=false;break}
   case 'LEAF': if(!ahead&&gap<40&&gap>0)props.push({type:'leaf',rival:1,at:o.s-1,a:o.a,s:o.s-1});else used=false;break;
  }
  if(used){o.item=null;o.cool=10+Math.random()*8}
 }
}
function held(k){return keys[k]||Object.values(touch).includes(k)||padHeld(k)}
function update(dt){drive(dt);fxStep(dt)}
function time(n){if(n!=null)n=round(n*100)/100;return n==null?'--:--.--':floor(n/60)+':'+(n%60).toFixed(2).padStart(5,'0')}
function ord(n){return n+(['','ST','ND','RD'][n]||'TH')}
function btn(s,x,y,w,h,fn,hot=false,key='',size=8){let over=hover[0]>=x&&hover[0]<x+w&&hover[1]>=y&&hover[1]<y+h;buttons.push({x,y,w,h,fn,key});if(hot){box(x,y,w,h,white,over?'#fff6a6':gold);r(x+1,y+h-4,w-2,3,'#e87d35');c.save();c.font=size*S+'px P';c.scale(1/S,1/S);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.fillText(s,(x+w/2)*S,(y+h/2)*S);c.restore()}else{box(x,y,w,h,over?aqua:'#6982b8',over?'#233670':'#0b1332e3');txt(s,x+w/2,y+h/2+1,size,over?aqua:white)}}
function menu(){if(kind===3)cycle(0);roll=pull=kick=spin=jump=phase=rocket=0;mode='select';ai=[];props=[];speed=0;keys={};touch={}}
function select(i){idx=mod(i,12);track=courses[idx];L=track[10];sound(440+idx*90)}
function pause(){if(mode==='race'){mode='pause';keys={};touch={}}else if(mode==='pause')mode='race'}
function draw(){
let title=mode==='title',width=(title?360:480)*S;
if(v.width!==width){v.width=width;v.style.width=title?'min(100vw,133.333333dvh)':''}

buttons=[];c.setTransform(S,0,0,S,title?-60*S:0,0);c.imageSmoothingEnabled=false;r(0,0,480,270,ink);
if(mode==='title'){
if(cover.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(cover,60,0,360,270)}else txt('DRIFT DEN',240,120,28,gold);
for(let j=0;j<34;j++){let y=mod(t*18+j*17,270);r(60+mod(j*83+t*11+sin(t+j)*11,360),y,2+sin(j+t),1.6,'#ff94cdbb')}
r(0,184,480,86,'#070b1c66');r(0,222,480,48,'#070b1ccc');r(0,184,480,1,gold);let pulse=.5+.5*sin(t*4);r(164,212,152,43,pulse>.5?'#ffd7663a':'#ffd76620');btn('PLAY  >',171,219,138,29,menu,true,'',11);btn('OPTIONS',318,219,94,29,()=>mode='settings',false,'',8);box(72,10,136,20,line,'#0b1224ee');txt('LV '+(1+floor(record.xp/150))+'   '+record.bank+' COINS',140,20,7,gold,'S');txt('ENTER  /  TAP TO START',240,259,8,pulse>.5?white:dim,'S')
 }else if(mode==='select'){lobby()
}else if(mode==='guide'){manual()}else if(mode==='settings'){settings()}else if(mode==='shop'){shop()
}else if(mode==='end'){results()

}else{
c=field;world();c=screenCtx;c.save();c.translate(240+(record.shake===0?0:max(0,kick)*sin(t*130)*7),135+sin(dist*.048)*3);c.rotate(roll);c.scale(1.068-pull*.02,1.068-pull*.02);c.translate(-240,-135);c.drawImage(buffer,0,0,480,270);c.restore();
let vg=c.createRadialGradient(240,135,150,240,135,340);vg.addColorStop(0,'#04060f00');vg.addColorStop(1,'#04060fb8');r(0,0,480,270,vg);
drawFx();raceBar();
let progress=s=>kind===5||kind===6?mod(s,L)/L:min(1,s/(L*3));r(0,35,480,9,ink);r(0,38,480,2,line);r(0,38,480*progress(dist),2,gold);
if(kind!==5&&kind!==6)for(let i of [1,2])r(480*i/3,36,1,7,white);
for(let o of ai)r(3+470*progress(o.s),37,4,4,paint[o.id]);r(2+470*progress(dist),36,6,6,white);r(3+470*progress(dist),37,4,4,gold);
if(mode==='race'){
driveHud();
if(count>0){r(0,0,480,270,'#050a2261');let n=Math.ceil(count),fr=count-floor(count);box(140,58,200,86,gold,'#0b0a24ee');txt('GET READY',240,74,7,aqua,'S');txt(n,240,106,24+round(12*fr),gold);box(110,150,260,34,'#52639c','#0b0a24ee');txt(touchUI?'STEER WITH THE ARROWS':'STEER WITH A D OR ARROWS',240,160,8,white,'S');txt(count<.57?'DRIFT NOW!':'TAP DRIFT JUST BEFORE GO',240,173,8,count<.57?gold:aqua,'S')}
else if(clock<.8){r(0,0,480,270,'#050a2240');box(160,96,160,56,aqua,'#0b0a24ee');txt('GO!',240,124,28,aqua)}
else if(life>0||abs(lane)>1&&shield<=0)txt(abs(lane)>1&&shield<=0?'OFF ROAD':notice,240,77,10,gold);

if(touchUI){btn('<',7,211,52,51,null,false,'left',17);btn('>',64,211,52,51,null,false,'right',17);btn('DRIFT',390,211,83,51,null,false,'drift',10);btn(item||'ITEM',390,167,83,37,use,!!item);btn('BRAKE',7,167,62,37,null,false,'brake')}
else dashboard();
}else{
r(0,0,480,270,'#050a22b5');let end=mode==='end';box(112,34,256,202,gold);txt(end?ord(rank)+' PLACE':'PAUSED',240,61,16,gold);
txt(end?track[0].toUpperCase()+'  '+time(clock):track[0].toUpperCase(),240,91,9,white,'S');
txt(end?(best?'NEW RECORD!':'BEST  '+time(record[idx])):'HOLD DRIFT WHILE TURNING',240,112,9,aqua,'S');
btn(end?'RACE AGAIN':'RESUME',144,128,192,29,end?start:pause,true);
btn(end?'NEXT CIRCUIT':'RESTART',144,165,192,25,end?()=>{select(idx+1);menu()}:start);
btn('CIRCUITS',144,198,100,25,menu,false,'',7);btn('GUIDE',248,198,88,25,()=>guide('pause'),false,'',7)
}}
btn(muted?'OFF':'SND',mode==='race'?405:title?379:439,6,35,22,mute,false,'',7);
v.style.cursor=buttons.some(b=>inside(b,...hover))?'pointer':'default'}
function inside(b,x,y){return x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h}
function xy(e){let b=v.getBoundingClientRect();return [(e.clientX-b.left)*v.width/S/b.width+(480-v.width/S)/2,(e.clientY-b.top)*270/b.height]}
v.onpointermove=e=>{hover=xy(e);if(touch[e.pointerId]&&['left','right'].includes(touch[e.pointerId])){let k=buttons.find(b=>inside(b,...hover))?.key;if(k==='left'||k==='right')touch[e.pointerId]=k}};
v.onpointerdown=e=>{v.focus();unlock();v.setPointerCapture(e.pointerId);if(e.pointerType==='touch')touchUI=true;let b=buttons.find(b=>inside(b,...xy(e)));if(b?.key){touch[e.pointerId]=b.key;if(b.key==='drift'&&count>0&&count<.57)launch=true;}else if(b){sound(660,.08);b.fn()}else if(mode==='title')menu();draw()};
v.onpointercancel=v.onlostpointercapture=v.onpointerup=e=>delete touch[e.pointerId];v.oncontextmenu=e=>e.preventDefault();
let bindings={KeyW:'gas',ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',ArrowDown:'brake',KeyS:'brake',Space:'drift',ShiftLeft:'drift'};
if(record.keys){bindings=record.keys.bindings;itemKey=record.keys.item}
window.onkeydown=e=>{let k=e.code;if(mode==='settings'&&rebind){if(k!=='Escape'){let a=rebind;if(a==='item')itemKey=k;else{codesFor(a).forEach(c=>delete bindings[c]);bindings[k]=a}record.keys={bindings,item:itemKey};save()}rebind=null;return}if(mode==='settings'&&(k==='Escape'||k==='Enter')){mode='title';return}if(e.metaKey||e.ctrlKey||e.altKey)return;if(bindings[k]||['Enter','ArrowUp',itemKey].includes(k))e.preventDefault();if(e.repeat)return;unlock();if(k==='KeyF')fullscreen();else if(k==='KeyM')mute();else if(mode==='guide'){if(k==='Escape'||k==='Enter')backGuide();if(k==='ArrowLeft'||k==='ArrowRight')guideTab=mod(guideTab+(k==='ArrowLeft'?-1:1),4)}else if(k==='KeyH'&&['race','select','pause'].includes(mode)){if(mode==='race')pause();guide(mode)}else if(mode==='shop'){if(k==='Escape'||k==='Enter')menu()}else if(k==='Escape'||k==='KeyP'){if(mode==='select')mode='title';else pause()}else if(k==='Enter'||(k==='Space'&&mode==='title')){if(mode==='title')menu();else if(mode==='pause')pause();else if(mode==='end')again();else if(mode==='select')prep()}else if(mode==='select'){if(k==='KeyQ'||k==='KeyE')cycle(k==='KeyE'?1:-1);
if(bindings[k]==='left'||bindings[k]==='right'){let n=bindings[k]==='left'?-1:1;if(kind===1)page(n);else if(kind!==3)select(tour[mod(tour.indexOf(idx)+n,12)])}
if(k==='ArrowUp'||k==='ArrowDown')racer(k==='ArrowUp'?1:-1)
}else if(mode==='race'){if(k===itemKey)use();if(bindings[k]){keys[bindings[k]]=true;if(['drift','gas'].includes(bindings[k])&&count>0&&count<.57)launch=true}}};
window.onkeyup=e=>keys[bindings[e.code]]=false;window.onblur=()=>{if(mode==='race')pause()};
let last=performance.now();function frame(now){let dt=clamp((now-last)/1000,0,.08);last=now;frameDt=dt;t+=dt;audio(dt);if(hitstop>0){hitstop-=dt;dt=0}while(dt>0){update(min(dt,1/90));dt-=1/90}draw();drawOverlays();requestAnimationFrame(frame)}requestAnimationFrame(frame)
