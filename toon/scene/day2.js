/* 사용자가 준 시작 장면(Jisin_Ch01_Day01-03). drawFrame(그림판 1920×840, 그림들, 몇째 장면) */
// 춘화산 둘째 날 · 1920 × 840 · 30fps · 171 frames
const files='field final root body head anger bowL bowR red blue straw'.split(' ');
function drawFrame(g,a,f){
const W=1920,H=840,ink='#190f18',pi=Math.PI,hit=101,t=f-hit;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),ease=x=>1-(1-clamp(x))**3;
function at(x,y,s,r,fn){g.save();g.translate(x,y);g.rotate(r);g.scale(s,s);fn();g.restore()}
function points(p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
function shape(p,c){points(p);g.fillStyle=c;g.fill()}
function mask(p,fn){g.save();points(p);g.clip();fn();g.restore()}
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fill()}
function shine(x,y,r,c){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r)}
function slash(x,d){for(const [c,r] of [[ink,12],['#fffaf5',4]])shape([x-r,-2,x+r,-2,x+d+r,842,x+d-r,842],c)}
function star(x,y,s,c){at(x,y,s,0,()=>{const pts=[0,-1,.23,-.24,.9,0,.24,.18,0,1,-.22,.19,-.9,0,-.2,-.2];shape(pts,ink);at(0,0,.65,0,()=>shape(pts,c))})}
function dust(x,y,s){
 at(x,y,s,0,()=>{for(let j=0;j<2;j++)for(let [xx,yy,r] of [[-13,0,10],[3,-10,16],[18,-1,10],[0,0,10]])oval(xx,yy,r-2.2*j,r-2.2*j,j?'#fff3dc':ink);oval(4,3,10,3,'#facfaa')})
}
function hero(){
 const nod=1-smooth((f-25)/5),snap=Math.sin(clamp((f-29)/6)*pi),breathe=Math.sin(f*.17)
 const aim=smooth((f-131)/7)*(1-smooth((f-149)/9));
 oval(439,773,204,10,'#532f40a8');oval(433,773,163,7,'#261628bc')
 g.save();g.translate(225,255);
 const torso=()=>g.drawImage(a.body,0,0);
 if(!aim)torso()
 else{
  mask([0,0,425,0,425,364,330,372,303,383,281,410,277,420,220,429,167,411,139,379,107,367,0,369],torso)
  // Keep the tunic and feet planted as the sleeves turn.
  for(let [x,y] of [[159,451],[277,451]]){
   oval(x,y,40,32,ink);oval(x,y,35,27,'#035a30')
  }
  mask([88,499,120,478,147,472,155,458,138,440,171,408,253,393,299,441,294,465,329,480,345,492,365,529,76,530],torso)
  for(let side of [-1,1]){
   const x=side<0?113:329;
   const shoulder=side<0?144:298;
   at(shoulder,396,1,-side*aim*.52,()=>{
    g.translate(-shoulder,-396)
    oval(x-side*12,409,37,36,ink);oval(x-side*12,409,32,30,'#06442d')
    oval(x-side*5,412,32,33,ink);oval(x-side*5,412,28,28,'#ec9a08')
    at(x,410,1,-side*aim*.58,()=>{
     g.translate(-x,-410)
     if(side<0)mask([30,412,76,415,84,391,108,379,138,389,148,423,125,435,154,454,134,479,93,499,36,486],()=>g.drawImage(a.bowL,0,0))
     else mask([303,419,303,383,362,384,419,439,398,494,353,502,299,468,298,449,320,432],()=>g.drawImage(a.bowR,0,0))
    })
   })
  }
 }
 // Neck, mask and hinged ears
 shape([144,277,177,252,281,311,292,350,248,360,170,335,141,320],ink)
 at(207+4*nod,330+9*nod+breathe*1.2-3*snap,1,.275*nod-.051*snap,()=>{
  g.translate(-207,-330);g.drawImage(a.head,0,0)
  if(f<29){
   shape([256,261,315,285,311,318,268,315,256,300],'#e51216')
   shape([249,254,314,284,314,294,260,278,251,266],ink)
   shape([263,284,306,297,297,300,270,297],ink)
  }
 })
 if(f>=30){
  const v=1+Math.sin(clamp((f-30)/7)*pi)*.57+Math.max(0,.16*Math.sin(f*.44))
  at(319,222,v,0,()=>g.drawImage(a.anger,-22,-22))
  if(f<42){const k=clamp((f-30)/12);g.save();g.globalAlpha=1-k;shine(290,290,59,'#ffcc16ec');shape([231,294,286,285,368,281,293,293],'#fff9a5');g.restore()}
 }
 g.restore()
}
function horde(){
 const crowd=[
 ['blue',1815,185,.21,7,6],['red',1790,196,.16,9,8],['straw',1750,202,.22,19,9],
 ['blue',1706,258,.17,35,18],['red',1746,275,.13,24,23],['blue',1679,267,.43,39,27],['red',1623,281,.14,56,27],
 ['red',1500,352,.15,56,34],['straw',1556,355,.41,52,34],['red',1710,345,.2,26,37],
 ['blue',1660,418,.49,45,56],['straw',1472,451,.44,66,52],['red',1401,464,.19,77,51],['blue',1607,442,.95,62,72],
 ['straw',1708,597,.97,55,115],['red',1441,775,1,166,193]];
 crowd.forEach(([name,x,y,size,dx,dy],i)=>{
  const run=1-smooth((f-23-i%4*2)/(92+i%4*6)),rest=1-smooth((f-99)/34),phase=f*.38+i*2;
  const s=size*(1-run*.24),xx=x+dx*run,yy=y-dy*run;
  const dist=name==='straw'?Math.abs(Math.sin(phase))*18:8+Math.sin(phase*.62)*10
  const jump=rest*dist*s;
  oval(xx-(i===15?20:0),yy,Math.max(7,(name==='straw'?56:name==='red'?74:34)*s),Math.max(2,7*s),'#1d1420e8')
  const sprite=a[name]
  at(xx,yy-jump-s*(name==='straw'?103:name==='red'?163:68),s,(name==='straw'?.085:.04)*rest*Math.sin(phase),()=>{
   if(name==='straw'){
    if(Math.cos(phase)<0&&f<100){
     mask([-100,-96,100,-96,100,52,-100,52],()=>g.drawImage(sprite,-96,-93))
     g.save();g.scale(-1,1);g.drawImage(sprite,0,145,192,45,-96,52,192,45);g.restore()
    }else g.drawImage(sprite,-96,-93)
   }else g.drawImage(sprite,-sprite.width*.45,-sprite.height*.5)
  })
  if(i===15){
   star(xx-60,yy-232-jump,22+3*Math.sin(f*.4),'#ffd940');star(xx-95,yy-184-jump,18,'#ffd940');star(xx+151,yy-107-jump,18,'#ffd940')
   dust(xx+126,yy-40,.9)
  }
  if(i>8&&f<101){
   const ax=xx+(name==='blue'?53:name==='straw'?99:145)*s,ay=yy-jump-134*s;
   for(let j=0;j<2;j++){shape([ax,ay+j*17*s,ax+(22+5*Math.sin(phase))*s,ay-16*s+j*17*s,ax+26*s,ay-10*s+j*17*s,ax,ay+4*s+j*17*s],ink)}
  }
 })
}
function stones(){
 let q=clamp((f-77)/20)
 if(q<=0)return;
 at(964,767,q,0,()=>{
 shape([-305,15,-178,2,-198,-6,-88,-8,-11,-28,66,-9,190,-20,154,-8,290,5,123,1,161,15,27,1,-32,13,-129,-1],ink)
 shape([-45,-9,-169,-24,-188,-18,-237,-37,-185,-24,-170,-31,-29,-14],ink)
 shape([44,-9,162,-40,207,-36,248,-48,210,-30,171,-30,52,0],ink)
 })
 for(let i=0;i<11;i++){
  const x=962+(i%2?-1:1)*(80+i*11),y=772-12*Math.abs(Math.sin(f*.62+i))*q
  if(f<101)at(x,y,q*(6+i%4),i,()=>{shape([-1,0,-.6,-.75,.4,-1,1,0,.7,.6,-.5,1],ink);shape([-.7,0,-.36,-.6,.38,-.61,.7,0,0,.5],'#b17c68')})
 }
}
function guardian(){
 const rise=[590,421,235,82,-19,-8,4,0][t+4]??0
 const pulse=(x,y,r,moment)=>{let u=f-moment;
 if(u<0){
  g.save();points([x-r,y-r*.55,x-r*.77,y-r*.55,x-r*.77,y-r,x+r*.75,y-r,x+r*.75,y-r*.61,x+r,y-r*.61,x+r,y+r*.56,x+r*.69,y+r*.56,x+r*.69,y+r,x-r*.7,y+r,x-r*.7,y+r*.6,x-r,y+r*.6]);g.clip()
  g.fillStyle='#160d19';g.fillRect(x-r,y-r,2*r,2*r)
  g.fillStyle='#301b25';g.fillRect(x-r*.65,y-5,r*1.15,10)
  g.restore()
 }else if(u<16){
  g.save();g.globalCompositeOperation='screen';g.globalAlpha=(1-u/16)**2;shine(x,y,r*2.6,'#92ff0b');shape([x-123,y,x-4,y-7,x+139,y,x,y+7],'#dcff5a');g.restore()
 }}
 mask([520,0,1400,0,1400,798,520,798],()=>{
  g.save();g.translate(614,rise+80);g.drawImage(a.root,0,0)
  pulse(248,278,44,111);pulse(432,317,49,118);pulse(253,412,40,123);pulse(354,590,28,126);g.restore()
 })
 if(t<0)for(let i=0;i<12;i++){
 const x=781+(i*103)%366,y=rise+60+(i*67)%269;shape([x,y,x+2,y-196,x+6,y],i%2?'#80372b9e':'#231224be')}
 if(t>=-3&&t<30){
 const d=t+3;
 for(let i=0;i<25;i++){
  const u=clamp(d/(16+(i*23)%17)),v=1-u;
  if(u>=1)continue;
  const x=964+(i%2?-1:1)*(80+(70+i*17%139)*u),y=756-(105+i*97%335)*4*u*v
  at(x,y,(6+i%7)*Math.min(1,v*4),i+d*.18,()=>{shape([-1,-.3,-.55,-1,.39,-1,1,0,.52,1,-.49,.88],ink);shape([-.77,-.21,-.39,-.81,.3,-.8,.74,.11,.42,.7,-.27,.58],'#976562');shape([-.77,-.23,-.4,-.8,.32,-.8,.52,-.12,-.24,.3],'#ddb39e')})
 }
 for(let i=0;i<10;i++){
  const u=clamp(d/(20+(i*5)%11))
  g.save();g.globalAlpha=clamp(2-2*u)
  dust(960+(i%2?-1:1)*(61+(118+i%5*14)*ease(u)),765-(21+(i*47)%90)*u,Math.sin(pi*u)*(1+i%3*.49));g.restore()
 }
 }
}
g.save();g.clearRect(0,0,W,H)
if(f>=161){g.drawImage(a.final,0,0);g.restore();return}
const pan=smooth((f-37)/29),shock=clamp(1-Math.abs(t-1)/12),rumble=smooth((f-73)/24)*(1-smooth((f-98)/10)),z=1+.52*(1-pan)+shock*.032+rumble*.012
const shake=rumble*4+shock*11
g.translate(960+Math.sin(f*4.6)*shake,420+Math.cos(f*3)*shake-137*(1-pan));g.scale(z,z);g.translate(-960+321*(1-pan),-420)
g.drawImage(a.field,0,0)
hero()
if(f>=37){
 const x=1392+(1-ease((f-37)/17))*800
 mask([x,0,W,0,W,H,x-217,H],horde)
 slash(x,-217)
}
stones()
if(t>=-4)mask([502,0,1392,0,1175,840,749,840],guardian)
if(t>=-5){const y=840*(1-clamp((t+5)/4));mask([0,y,1920,y,1920,840,0,840],()=>slash(502,247))}
if(t===0){g.fillStyle='#fff4cc59';g.fillRect(0,0,W,H)}
for(let i=0;i<13;i++){
 const u=clamp((f-100)/26),drift=(i%2?1:-1)*260*ease(u)
 const x=((2110+328+i*409-f*(1.7+i%3*.6)+drift)%2080)-85;
 const y=((1100+i*107+f*(1+i%4*.4)-u*(317+i%3*75))%970)-80;
 if((x>257&&x<633&&y>326&&y<705)||(f>=96&&x>730&&x<1120&&y<570))continue
 at(x,y,10+(i%4)*2,i-f*.04+u*2,()=>{
  g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.2,-.86,1,-.08);g.lineTo(.84,.04);g.lineTo(1,.16);g.quadraticCurveTo(-.13,.91,-1,0);g.fillStyle='#ff9ea7';g.fill();g.lineWidth=.135;g.strokeStyle=ink;g.stroke()
 })
}
if(f>=157){
 g.globalAlpha=smooth((f-156)/4);g.drawImage(a.final,0,0)
}
g.restore()
}
export{drawFrame,files};
