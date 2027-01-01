/* 사용자가 준 시작 장면(Jisin_Day04_Boss). drawFrame(그림판 1920×840, 그림들, 몇째 장면) */
// 춘화산 넷째 날 · 전투 전 / 1920 × 840 · 30fps
const files='field myo tiger red blue straw raise slam shade boom in_line myo_line'.split(' ');
const frameCount=216;
function drawFrame(g,a,f,showLines=true){
const W=1920,H=840,ink='#211422',pi=Math.PI,hit=114,d=f-hit;
const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),ease=x=>1-(1-sat(x))**3;
function at(x,y,s,angle,fn){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
function path(p){g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath()}
function poly(p,c){path(p);g.fillStyle=c;g.fill()}
function clip(p,fn){g.save();path(p);g.clip();fn();g.restore()}
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fill()}
function cut(x,t){for(let [c,w] of [[ink,12],['#fff8ed',4]])poly([x-w,-3,x+w,-3,x+t+w,H+2,x+t-w,H+2],c)}
function star(x,y,r){at(x,y,r,0,()=>{let p=[0,-1,.15,-.2,.8,0,.14,.2,0,1,-.19,.2,-.83,0,-.19,-.2];poly(p,ink);at(0,0,.67,0,()=>poly(p,'#ffdc51'))})}
function dust(x,y,r,b){
 at(x,y,r,b,()=>{for(let k=0;k<2;k++)for(let [i,j,m] of [[-24,2,10],[-12,-4,17],[4,-17,15],[17,-24,20],[20,-4,13],[0,1,12]])oval(i,j,m-k*3,m-k*3,k?'#fff5e3':ink)
 oval(1,2,11,4,'#ffcaa4');oval(-14,6,6,3,'#ffcaa4')})
}
function alert(x,y,s,flip=1){at(x,y,s,0,()=>{g.scale(flip,1);for(let i=0;i<3;i++)at(0,0,1,-1.17+i*.54,()=>{g.fillStyle=ink;g.beginPath();g.roundRect(10,-4,i===1?44:31,9,4);g.fill()})})}
function sweat(x,y,s){at(x,y,s,0,()=>{g.beginPath();g.moveTo(0,-19);g.bezierCurveTo(-5,-6,-19,10,-5,17);g.bezierCurveTo(18,22,12,-4,0,-19);g.lineWidth=4;g.strokeStyle=ink;g.fillStyle='#52d7ff';g.fill();g.stroke();oval(-4,6,2,4,'white')})}
function rock(x,y,r,angle){at(x,y,r,angle,()=>{poly([-1,-.3,-.49,-.97,.6,-.78,1,.25,.2,.82,-.76,.71],ink);poly([-.76,-.2,-.4,-.74,.47,-.63,.73,.18,.1,.57,-.59,.51],'#aa7067');poly([-.7,-.24,-.38,-.7,.45,-.57,.29,-.18,-.42,.14],'#eac2a2')})}
function petals(){
 for(let i=0;i<19;i++){
 const p=ease(d/31),x=((3500+i*617-f*(2.1+i%3)+(i%2?-1:1)*p*(215+i%7*69))%2100)-93;
 const y=((1670+i*347+f*(1.2+i%4*.34)+24*Math.sin(i+f*.06)-p*(177+i%4*67))%953)-52;
 if(x<630&&y<690||x>655&&x<1280&&y<476&&f>=89)continue;
 at(x,y,(7+i%5*2),i-f*.041+p*4,()=>{g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.45,-.98,.98,-.2);g.lineTo(.8,-.05);g.lineTo(1,.08);g.quadraticCurveTo(.25,.91,-1,0);g.fillStyle='#ffa7b8';g.fill();g.lineWidth=.15;g.strokeStyle=ink;g.stroke()})
 }
}
function heroes(){
 const jump=d>=0?Math.sin(pi*sat(d/10)):0,lift=Math.sin(f*.145)*2;
 const rx=28+6*smooth(f/24)-7*ease((f-107)/8);
 oval(rx+122,652,117,8,'#583240ae');oval(rx+121,651,92,5,ink)
 at(rx+121,650+lift-21*jump,1,-.084*jump,()=>g.drawImage(a.myo,-121,-291,232,292))
 if(f>=33&&f<48)alert(276,465,.86)
 if(f>=105&&f<139)alert(rx+213,494,.72)
 const walk=smooth((f-3)/24),tx=13+47*walk,ty=487;
 const tip=tx+10,ground=ty+292
 oval(tx+422,ty+297,127,11,'#59364592')
 oval(tx+417,ty+298,109,6,ink)
 oval(tx+101,ty+298,94,5,'#59364573')
 // The heel of the blade skims the dirt while the point scores a line.
 poly([-8,ground-2,tip+39,ground-1,tip+37,ground+9,tip-13,ground+4,-8,ground+5],'#904634')
 poly([0,ground,tip+30,ground+2,tip+30,ground+4,0,ground+2],ink)
 poly([3,ground+7,tip+18,ground+7,tip-4,ground+11],'#fff5e0')
 at(tx,ty,1,0,()=>{
   function tiger(){g.drawImage(a.tiger,0,0,556,300)}
   if(f<27){
    const p=smooth((f-2)/13),q=smooth((f-13)/14)
    clip([0,0,556,0,556,212,487,212,440,193,388,202,335,243,313,248,313,301,0,301],tiger)
    // The lead foot and trailing foot take the load in succession.
    function leg(left,shift,up){
     const x=left?384:470, y=222;
     const ang=-shift/103,edge=left?-7:12;
     at(x,y+76*(1-Math.cos(ang))-edge*Math.sin(ang),1,ang,()=>{
       g.translate(-x,y*-1-up*.43)
       const side=left?[314,278,350,236,384,215,403,196,434,204,428,247,407,300,316,300]:[453,195,479,199,509,211,531,246,556,285,556,300,451,300,449,247]
       clip(side,tiger)
     })
    }
    oval(436,218,51,20,'#291526')
    leg(false,47*(p-walk),Math.sin(p*pi)*18)
    leg(true,47*(q-walk),Math.sin(q*pi)*13)
    clip([285,190,321,150,490,166,497,220,467,224,461,240,418,241,401,211,384,227,300,230],tiger)
   }else tiger()
 })
 if(f>=4&&f<35){
   for(let j=0;j<8;j++){
     const u=(f-4-j*2.8)/9;if(u<0||u>=1)continue;
     const x=tip+14-u*(26+4*j),y=ground-2-(14+j%3*8)*4*u*(1-u);
     rock(x,y,(3+j%2)*(1-u*.6),u*5);
   }
   if(f<28)for(let j=0;j<3;j++){let u=(f+j*3)%9/9;g.save();g.globalAlpha=(1-u)*.82;dust(tip-u*37,ground-3-u*10,.28+.19*u,-.25);g.restore()}
 }
 if(f>10&&f<23)star(tip+10,ground-3,14*Math.sin(pi*(f-10)/13))
 if(f>=105&&f<139)alert(tx+479,ty-2,.84)
 if(f>=114&&f<169)sweat(tx+392,ty+81+sat(d/26)*18,.77)
 if(f>175)sweat(tx+392,ty+81+sat((f-176)/25)*19,.99)
}
function flee(){
 const group=[
 ['red',1797,164,1738,222,.12],['blue',1830,175,1712,255,.24],
 ['straw',1740,195,1612,274,.25],['red',1660,253,1534,333,.17],
 ['blue',1737,246,1683,334,.48],['straw',1638,299,1456,410,.48],
 ['red',1561,346,1506,509,.34],['blue',1720,406,1648,570,.98],
 ['straw',1545,474,1455,750,1.18],['red',1810,450,1780,570,.35]];
 for(let i=0;i<group.length;i++){
  const [n,x0,y0,x1,y1,sz]=group[i],u=smooth((f-29-i*2)/(88-i*1.5)),j=Math.sin(f*.49+i*2.8),k=1-smooth((f-103)/27);
  const x=x0+(x1-x0)*u+Math.sin(u*pi)*(i%2?-17:20),y=y0+(y1-y0)*u;
  const s=sz*(.68+.32*u),bob=s*(n==='straw'?Math.abs(j)*21:11+j*10)*k+(d>0?Math.sin(sat(d/16)*pi)*42*s:0);
  oval(x,y,Math.max(9,(n==='straw'?55:n==='blue'?33:68)*s),Math.max(3,6*s),ink)
  at(x,y-bob-8*s,s,(n==='straw'?.1:.13)*j*k,()=>{
   if(n==='straw'){
    if(j<0&&f<113){g.drawImage(a.straw,0,0,192,145,-96,-190,192,145);g.save();g.scale(-1,1);g.drawImage(a.straw,0,145,192,45,-96,-45,192,45);g.restore()}
    else g.drawImage(a.straw,-96,-190)
    sweat(-12,-94,.74)
    if(i===8||i===5)alert(68,-145,.85)
   }else{
    const img=a[n],w=img.width,h=img.height;
    if(i===9)g.scale(-1,1)
    g.drawImage(img,-w*.45,-h,w,h)
    if(i===7||i===6){sweat(w*.07,-h*.29,.53);alert(-w*.28,-h*.79,.6,-1)}
   }
  })
  if(i>3&&f>53){const phase=((f+i*3)%13)/13;g.save();g.globalAlpha=f>120?.85:1-phase;dust(x+65*s+phase*9,y-s*(4+phase*22),s*.5,-.14);g.restore()}
 }
}
function wake(){
 const rumble=smooth((f-26)/31);
 for(let i=0;i<15;i++){
 const x=704+((i*149)%540),y=708+((i*41)%123),lift=Math.abs(Math.sin(f*.34+i*32))*rumble;
 rock(x,y-(f<hit?lift*(7+i%3*8):0),4+i%5*.94,i+lift)
 }
}
function boss(){
 if(f<90)return;
 const x=967;
 const k=ease((f-90)/15);
 oval(x,758,216+k*118,28,'#392138a6')
 if(d<0){
  const y=773+Math.pow(1-k,2)*38
  const h=520+197*k+(d>-6?(-d-5)*10:0);
  const w=h*765/789;
  if(d>=-3){
    const tilt=(4+d)/3;
    for(let s of [-1,1])for(let i=0;i<6;i++){let xx=x+s*(218+i*18);poly([xx,128,xx-s*35,128+tilt*459,xx-s*34,tilt*668+87],i%2?'#330f23ac':'#7f452c8a')}
  }
  if(d< -2)g.drawImage(a.raise,x-w/2,y-h,w,h)
  else{
    // Bring each arm forward from the shoulder, keeping the hat and torso visible.
    at(x-w/2,y-h,w/410,0,()=>clip([0,312,77,213,54,168,81,164,105,109,135,111,137,66,159,68,167,80,204,69,268,70,320,124,332,159,352,177,332,228,410,315,410,425,0,425],()=>g.drawImage(a.raise,0,0,410,423)))
  }
  if(d>=-2){
   for(let s of [-1,1]){
    let v=d===-2?.36:.72;
    const xx=x+s*(276-144*v),yy=142+522*v;
    g.save();g.lineCap="round";g.lineJoin="round";for(const [color,sw] of [[ink,172],["#9c9637",143]]){g.beginPath();g.moveTo(x+178*s,471);g.lineTo(x+228*s,377+65*v);g.lineTo(xx,yy);g.lineWidth=sw;g.strokeStyle=color;g.stroke()}g.restore()
    g.save();g.translate(xx,yy);g.rotate(s*.22)
    for(let j=0;j<4;j++)poly([-84+47*j,-230,-82+47*j,-38,-75+47*j,-50],'#322431b8')
    oval(0,0,113,93,ink);oval(0,0,96,80,'#a19940')
    g.drawImage(a.slam,s===-1?161:468,627,286,216,-104,-79,208,158);g.restore()
   }
  }
  if(d<=-4){for(let i=0;i<2;i++)star(917+i*98,345,16+6*Math.sin(f*.44))}
 }else{
  const slow=1-sat(d/19),b=Math.sin(f*.14)*3;
  const w=703+32*slow,h=644-46*slow+b,y=777;
  for(let side of [-1,1]){
    const X=x+side*152;
    for(let j=0;j<7;j++){
     const angle=pi*.08+j*.47,length=49+(j*103)%149;
     const dx=Math.cos(angle)*length,dy=Math.sin(angle)*length*.31;
     poly([X,y-18,X+dx*.58,y-9+dy*.27,X+dx*.53,y-14+dy*.75,X+dx,y+dy,X+dx*.47,y-10+dy*.97,X+dx*.49,y+dy*.48],ink)
    }
  }
  g.drawImage(a.slam,x-w/2,y-h,w,h);
  if(d<11){
   const p=d/11;
   for(let j=0;j<22;j++){
    const A=pi*2*(j+.2)/22;
    at(x,474,1,A,()=>poly([345+60*p,-7*(1-p),740,0,354+78*p,7*(1-p)],j%3?'#5a2018c0':'#fff3da'))
   }
  }
  for(let i=0;i<28;i++){
    const u=sat(d/(17+i%7*3));if(u>=1)continue;
    rock(x+(i%2?1:-1)*(126+u*(39+i*91%290)),743-4*u*(1-u)*(72+i*67%402),Math.min(1,4-4*u)*(6+i%6*2),i+d*.19)
  }
  for(let i=0;i<10;i++){
   let v=sat(d/(22+i%5*2));
   g.save();g.globalAlpha=1-v*v
   dust(x+(i%2?1:-1)*(104+(87+(i*17)%110)*ease(v)),763-(18+i*47%113)*v,Math.sin(pi*v)*(1+i%3*.64)+.64*v,i*.71);g.restore()
  }
  if(d<24){const r=.81+Math.sin(sat(d/9)*pi)*.31;at(950,85,r,-.10,()=>{g.globalAlpha=sat((24-d)/7);g.drawImage(a.boom,-120,-75)})}
 }
}
function speech(){
 if(!showLines)return;
 // 묘가 덩치를 부른 뒤, 주먹이 땅에 꽂히고 인이 답한다.
 for(const [name,start,x,y,angle,cy] of [['myo_line',93,227,99,-.033,67],['in_line',135,342,259,.018,89]]){
  if(f<start)continue;
  const scale=[.54,.84,1.025,1.01][f-start]||1;
  at(x,y,scale,angle,()=>g.drawImage(a[name],-a[name].width*.5,-cy))
 }
}
const l=[0,0,563,0,646,840,0,840],mid=[563,0,1406,0,1281,840,646,840],right=[1406,0,1920,0,1920,840,1281,840];
const move=1-smooth((f-32)/36),kick=(d>=0?1-sat(d/12):0),vibe=smooth((f-23)/16)*(1-smooth((f-82)/18));
const z=1+.64*move+.06*kick+.009*vibe,amp=kick*17+vibe*3.7;
g.save();g.clearRect(0,0,W,H);
g.translate(960+Math.sin(f*4.1)*amp,420-209*move+Math.cos(f*3.4)*amp);g.scale(z,z);g.translate(-960+372*move,-420)
g.drawImage(a.field,0,0)
clip([9,765,50,721,147,722,171,676,278,676,268,827,154,837],()=>{g.drawImage(a.field,702,679,285,161,4,679,285,161)})
heroes()
wake()
const rightX=1406+800*(1-ease((f-43)/23));
clip([rightX,0,1920,0,1920,840,rightX-125,840],()=>{
 flee()
 if(f>=63&&d<0){
 const v=smooth((f-63)/24),r=1-smooth((f-90)/19)
 g.save();g.globalAlpha=.66*r;g.translate(1665,100+v*720);g.scale(1,-1);g.drawImage(a.shade,-505,0,1010,1010);g.restore()
 }
})
if(f>43)cut(rightX,-125)
if(f>=85){
 const p=ease((f-85)/8)
 clip(mid,()=>{
   if(f<96){g.save();g.globalAlpha=.52*p*(1-smooth((f-90)/6));g.drawImage(a.shade,970-335*p,769-692*p,670*p,692*p);g.restore()}
   boss()
 })
 clip([0,840*(1-p),1920,840*(1-p),1920,840,0,840],()=>cut(563,83))
}
petals()
if(d===0){g.fillStyle='#fffad980';g.fillRect(0,0,W,H)}
speech()
g.restore()
}
export{drawFrame,files};
