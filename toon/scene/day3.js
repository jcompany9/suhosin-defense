/* 사용자가 준 시작 장면(Jisin_Ch01_Day01-03). drawFrame(그림판 1920×840, 그림들, 몇째 장면) */
/* 셋째 날 | 1920 × 840 · 30 fps · 128 frames · impact frame 55 */
const files=['field','door_A','door_B','02_in','03_impact'];
function drawFrame(g,a,f){
const W=1920,H=840, hit=55, dt=f-hit;
const clamp=u=>Math.max(0,Math.min(1,u));
g.save();g.clearRect(0,0,W,H);
function poly(points,color){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill()}
function ellipse(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill()}
function petal(x,y,r,b){g.save();g.translate(x,y);g.rotate(b);g.scale(r,r);g.beginPath();g.moveTo(-1,0);g.bezierCurveTo(-.4,-.7,.45,-.7,1,-.08);g.lineTo(.78,0);g.lineTo(.86,.16);g.quadraticCurveTo(.1,.92,-1,0);g.fillStyle='#ffb5c5';g.fill();g.lineWidth=.105;g.strokeStyle='#361727';g.stroke();g.restore()}
if(dt<0){
 g.drawImage(a.field,0,0);
 const walk=Math.min(48,f), step=Math.floor(walk/12), phase=(walk%12)/12;
 const x=1314-walk*2.75, up=Math.sin(phase*Math.PI);
 ellipse(x+310,767,184-up*14,9,'#2c1820c0');
 g.save();g.translate(x+315,767-up*11);g.rotate((step%2?1:-1)*up*.038);g.drawImage(a[step%2?'door_B':'door_A'],-315,-494);g.restore();
 if(step>0 && f<58){
 const u=(f%12)/12;
 for(let j=0;j<4;j++){g.save();g.globalAlpha=(1-u)*.9;ellipse(x+445+j*14+u*62,764-u*(j+1)*11,6+u*9,5+u*5,'#bf825e');g.restore()}
 }
 const s=clamp(1+dt/5), tip=Math.round(-28+746*(.80*s+.20*s*s));
 if(dt>=-4){
 g.save();g.globalAlpha=.19*clamp(s*3);ellipse(1010,731,140*s+10,7*s+1,'#472737');g.restore();
 for(let j=0;j<19;j++){
 const x0=650+(j*123)%608, lo=tip-70-(j*71)%350;
 poly([[x0,-5],[x0+3+(j%3),-5],[x0+1,lo]],j%3===0?'#71263190':'#32192973');
 }
 g.drawImage(a['02_in'],676,tip-770)
 }
}else{
 const k=clamp(1-dt/11);
 const z=1+.043*k;
 g.translate(960+Math.sin(dt*4)*13*k,420+Math.cos(dt*3)*12*k);g.scale(z,z);g.translate(-960,-420);
 g.drawImage(a['03_impact'],0,0);
 if(dt===0){g.fillStyle='#ffe2a34d';g.fillRect(0,0,W,H)}
 if(dt<18){
   g.save();g.beginPath();g.moveTo(434,0);g.lineTo(1480,0);g.lineTo(1215,840);g.lineTo(711,840);g.clip();
   for(let j=0;j<18;j++){
    const u=dt/18, dx=(j%2?-1:1)*(40+(j*83)%313), dy=120+(j*93)%550;
    const x=1097+dx*u,y=711-dy*u+540*u*u;
    g.globalAlpha=clamp((1-u)*2);
    const r=3+j%6;poly([[x-r,y],[x-2,y-r],[x+r,y-2],[x+2,y+r]],j%2?'#874937':'#321927')
   }
   g.restore()
 }
}
for(let i=0;i<8;i++){
 const speed=2.2+(i%4)*.68,lead=Math.max(0,dt),drift=dt>0?125*(1-Math.exp(-lead/12)):0;
 const x=(2050+350+i*389-f*speed+(i%2?drift:-drift))%2050-40;
 const y=(i*263+34+f*(1+i%3*.33)+22*Math.cos(f*.07+i)-drift*.66+900)%900-36;
 if(y>280&&y<663&&((x<550)||(x>1360)))continue;
 petal(x,y,9+i%4*3,-.6+i+f*.052)
}
g.restore()
}
export{drawFrame,files};
