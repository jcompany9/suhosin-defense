/* 사용자가 준 시작 장면(Jisin_Ch01_Day01-03). drawFrame(그림판 1920×840, 그림들, 몇째 장면) */
// 춘화산 첫째 날 | 30 fps, 171 frames | 1920 x 840
const files='field forest final myo chaser straw bolt arrow bubble bang drops'.split(' ');
// 각 구간의 재생 프레임과 원본 동작 프레임을 연결합니다.
const tempo=[[0,0],[45,35],[68,51],[76,59],[109,79],[135,105],[163,128],[170,135]];
function pose(frame){
 for(let i=1;i<tempo.length;i++){
  const [end,v]=tempo[i],[start,u]=tempo[i-1];
  if(frame<=end)return u+(frame-start)*(v-u)/(end-start);
 }
 return 135
}
function drawFrame(g,a,frame){
const f=pose(frame);
const W=1920,H=840,F=a.final,pi=Math.PI;
const sat=t=>Math.min(1,Math.max(0,t)),ease=t=>1-(1-sat(t))**3;
const dark='#130b20';
function path(v){g.beginPath();for(let i=0;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);g.closePath()}
function fill(v,c){path(v);g.fillStyle=c;g.fill()}
function mask(v,fn){g.save();path(v);g.clip();fn();g.restore()}
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,pi*2);g.fill()}
function at(x,y,s,t,fn){g.save();g.translate(x,y);g.rotate(t);g.scale(s,s);fn();g.restore()}
function glow(x,y,r,core){let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,core);grad.addColorStop(1,core.slice(0,7)+'00');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
function spark(x,y,r,light){at(x,y,r,0,()=>{fill([0,-1,.21,-.24,.76,0,.18,.16,0,1,-.2,.18,-.8,0,-.2,-.2],dark);fill([0,-.76,.11,-.11,.5,0,.11,.09,0,.73,-.11,.1,-.52,0,-.12,-.12],light)})}
function cut(x,t){for(let [col,r] of [[dark,12],['#fffaf7',3.5]])fill([x-r,-2,x+r,-2,x+t+r,842,x+t-r,842],col)}
function petals(n,drift){
 for(let i=0;i<n;i++){
 const x=((i*391+1450-f*(2+i%4)+drift+2200)%2100)-80;
 const y=(i*193+f*(1.5+.6*(i%4))+16*Math.sin(i+f*.12)+125)%960-60;
 if(f>=48&&x>730&&x<1130&&y<570)continue;
 at(x,y,7+i%5*2,i+f*.07,()=>{
 g.beginPath();g.moveTo(-1,0);g.quadraticCurveTo(-.28,-.94,.98,-.25);g.lineTo(.75,-.09);g.lineTo(.97,.08);g.quadraticCurveTo(-.19,.98,-1,0);g.fillStyle='#ffb1df';g.fill();g.lineWidth=.13;g.strokeStyle='#381538';g.stroke()
 })
 }
}
g.save();g.clearRect(0,0,W,H)
if(f<40){
 const hits=[[33,202,587,1840,521],[39,457,483,1560,390],[45,421,265,1650,310]];
 let dx=0,dy=0;for(let [t] of hits){const d=frame-t;if(d>=0&&d<4){dx=[-13,9,-4,2][d];dy=[6,-5,3,-1][d]}}
 g.translate(960+dx,420+dy);g.scale(1.025,1.025);g.translate(-960,-420);
 g.drawImage(a.field,0,0)
 for(const [t,x,y,sx,sy] of hits){
 const d=frame-t;if(d< -12)continue;
 const k=Math.max(0,-d/12),xx=x+15+sx*k,yy=y-sy*k;
 if(d<0){
  glow(xx+30,yy-20,89,'#8dfaffcc');
  for(let j=0;j<4;j++){const l=156+61*j,h=yy-25-17*j;fill([xx+60,h,xx+l,h-(l-60)*sy/sx,xx+60,h+7],j%2?'#50caffba':'#fffde7cf')}
 }
 if(d>=0){
  at(x,y,d===0?1.6:d===1?1.25:1,(t-39)*.13333,()=>{
   const pts=[];for(let i=0;i<20;i++){const r=i%2?22:49+i%3*9;pts.push(r*Math.cos(i*pi/10),r*Math.sin(i*pi/10))}
   for(let [s,c] of [[1,dark],[.84,'#ffac00'],[.58,'#fffde8']])at(0,0,s,0,()=>fill(pts,c))
  })
  if(d<5){glow(x,y,116-d*15,'#fffec889');for(let j=0;j<7;j++){const r=83+12*d;spark(x+Math.cos(j*2.7)*r,y+Math.sin(j*2.7)*r,15-d*2,'#ffef76')}}
 }
 g.drawImage(a.bolt,xx,yy-99)
 }
 petals(16,-Math.max(0,f-23)*4)
 if(f>=35){const k=ease((f-35)/4);g.globalAlpha=k;mask([0,0,520,0,737,840,0,840],()=>g.drawImage(F,0,0));g.globalAlpha=1}
}else g.drawImage(F,0,0)
if(f>=35&&f<90){
 const x=531+1510*(1-ease((f-35)/6)),p=ease((f-37)/16),z=(1-p)*1070;
 mask([x,0,W,0,W,H,x+218,H],()=>{
  g.drawImage(a.forest,520,0)
  if(f<54){
   for(let j=0;j<13;j++){const yy=305+(j*113)%423,xx=841+(j*191+f*53)%1040;fill([xx,yy,xx+115+j%3*55,yy-9,xx+31,yy+4],'#ffe6ff8c')}
  }
  const beat=(f-37)*pi/6,step=Math.abs(Math.sin(beat)),stride=Math.cos(beat);
  const y=f<53?Math.round(19-36*step):0;
  const runX=z+Math.max(0,50-f)**2*1.62;
  function shadow(x,b,r){oval(x,b,r,7,'#291041bf');oval(x+7,b-1,r*.68,4,'#1b0528')}
  shadow(837+runX,721,70);shadow(1020+runX,727,52);
  for(let j=0;j<6;j++){let u=((f+j*3)%15)/15;const cx=(j%2?1066:883)+runX+101*u;const cy=718-42*u*u;g.save();g.globalAlpha=1-u;oval(cx,cy,4+14*u,6+9*u,dark);oval(cx,cy,2+13*u,4+9*u,'#ffe3df');g.restore()}
  const yy=f<53?Math.cos(beat)*12:3*Math.sin((f-53)*.26);
  at(1040+runX,633+yy,1,f<53?.105*stride:0,()=>g.drawImage(a.straw,-67,-88))
  const blueY=602+Math.sin((f-46)*.36)*14;
  glow(1144+runX,blueY+10,75,'#47faff91')
  g.drawImage(a.chaser,1100+runX,blueY-67)
  for(let j=0;j<4;j++)spark(1108+runX+j*32,555-j*19,13+3*Math.cos(f*.25+j),'#51fbff')
  const recoil=f>=51&&f<55?[12,8,4,1][f-51]:0;
  g.save();g.translate(runX-recoil,y)
  const head=[723,401,735,307,895,305,905,409,852,430,855,492,846,505,845,523,822,536,805,536,792,543,762,533,737,505,724,475];
  function rabbit(){g.drawImage(a.myo,713,310)}
  if(f<47){
   const upper=[708,304,723,304,723,475,737,505,762,533,792,543,805,536,822,536,845,523,846,505,855,492,852,430,906,409,906,304,1041,304,1041,573,882,569,873,576,865,565,828,580,792,611,709,624];
   const pants=[733,618,786,618,796,604,810,583,825,573,865,563,879,569,889,585,907,565,944,572,944,707,733,707];
   g.save()
   if(stride<0){g.translate(1674,0);g.scale(-1,1)}
   mask(pants,rabbit);g.restore()
   fill([785,527,816,508,843,496,858,500,848,542,803,543],"#0d0617")
   mask(upper,rabbit)
   g.save();g.translate(1598,4);g.scale(-1,1);mask(head,rabbit);g.restore()
  }else rabbit();
;
  g.restore()
  if(f>=47){g.drawImage(a.bang,698+runX,386+y);g.drawImage(a.drops,836+runX,384+y)}
  if(f>=51){const u=sat((f-51)/3),ax=922+76*u+runX-recoil;
   fill([ax-53,475+y,ax+42,469+y,ax+44,479+y],'#84f5ff');g.drawImage(a.arrow,ax,454+y)
   if(f<54){glow(943+runX,478+y,55,'#fffbaacd');spark(943+runX,478+y,36-(f-51)*9,'#ffea50')}
  }
  if(f>=55){
   const s=[.36,.78,1.07,1.025][f-55]||1;
   at(932,344,s,0,()=>g.drawImage(a.bubble,-98,-203))
  }
  petals(12,80)
 })
 cut(x,218)
}
if(f>=79){
 const x=1389+840*(1-ease((f-79)/7));
 const left=[0,0,x,0,x-218,840,0,840];
 if(f<90){g.save();g.globalAlpha=sat((f-79)/10);mask([0,0,1389,0,1171,840,0,840],()=>g.drawImage(F,0,0));g.restore()}
 const power=sat((f-95)/3);
 mask([x,0,W,0,W,H,x-218,H],()=>{
  g.drawImage(F,0,0);
  const lid=[1340,493,1416,474,1530,436,1693,386,1829,305,1841,367,1795,450,1683,536,1570,566,1445,550,1340,518];
  if(power<1){
  mask([1322,495,1385,469,1500,422,1632,376,1835,303,1860,370,1809,451,1727,527,1613,568,1474,565,1343,522],()=>{
   g.fillStyle='#10071a';g.fillRect(1290,280,600,320);
   fill(lid,'#211132')
   fill([1340,512,1486,503,1620,469,1760,402,1828,339,1777,449,1649,523,1545,542,1420,532],'#332053')
   fill([1345,504,1430,500,1560,480,1702,424,1775,378,1845,321,1795,390,1704,454,1553,502,1452,516],'#0d0618')
   if(power>0)mask([1340,503,1450,497-57*power,1565,462-71*power,1703,407-40*power,1848,300,1778,393+69*power,1711,443+76*power,1590,486+98*power,1458,517+49*power,1340,519],()=>g.drawImage(F,0,0))
  })}
  if(f>=96&&f<=115){
   const u=sat((f-96)/19),r=Math.sin(Math.min(1,(f-95)/3)*pi*.5)*(1-u)**2;
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=r;
   glow(1548,446,310,'#ff002ee0');glow(1548,446,97,'#ff5c00fd')
   at(1548,446,1,-.20,()=>{fill([-551,0,-35,-6,0,-17,42,-6,555,0,30,7,0,16,-37,7],'#ff1125');fill([-297,0,0,-5,315,0,0,4],'#ffca85')})
   g.restore()
  }
 })
 cut(x,-218)
 const fade=sat((f-83)/13)*(1-sat((f-104)/24))
 mask(left,()=>{g.fillStyle='rgba(19,5,37,'+fade*.43+')';g.fillRect(0,0,W,H)})
 if(f===97){g.fillStyle='#fff2d530';g.fillRect(0,0,W,H)}
}
if(f>=128)g.drawImage(F,0,0)
g.restore()
}
export{drawFrame,files};
