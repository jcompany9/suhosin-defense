/* ───── 첫 화면과 야영지 (사용자가 준 Jisin_Camp_Source를 우리 게임에 이은 것. 가로판 전용) ─────
   마당(#yard)이 켜져 있는 동안 그 위에 덮는다. 전투 준비를 누르면 마당의 시작 단추를 대신 눌러 준다.
   자리는 세로 270칸 기준. 가로는 화면 비율만큼 늘어난다(가운데 기준 CX). 장승 도감이 있다. 지신·요괴 도감과 이야기·지도 메뉴는 나중에(사용자) */
import CP_TITLE from './art/camp/title.webp';import CP_BG from './art/camp/camp_chunhwa.webp';import CP_CAR from './art/camp/carrot.png';import CP_HEAD from './art/camp/heads.png';import CP_SERIF from './art/camp/serif.woff2';import CP_SANS from './art/camp/sans.woff2';
const CAMP=(()=>{if(!WD||WT6||WSW)return{sync(){},on:0};
const im=s=>{const i=new Image();i.src=s;return i},IT=im(CP_TITLE),IB=im(CP_BG),IC=im(CP_CAR),IH=im(CP_HEAD),R=Math.round,{sin,cos,PI}=Math,END=10/* 새 판이 있는 데까지 */;
for(const[n,u]of[['CampSerif',CP_SERIF],['CampSans',CP_SANS]])try{const f=new FontFace(n,`url(${u})`);f.load().then(f=>document.fonts.add(f)).catch(()=>{})}catch{}
const paper='#fff2cf',gold='#ffd17c',soft='#fff5d8',teal='#68ffdd',jade='#7af0cf',mid='#131c29',ink='#211526',red='#b43437';
let el=null,cv,g,W=480,H=270,CX=240,scene='title',pop='',clock=0,last=0,raf=0,sel=0,tip=null,flare=-20,bless=-20,HIT=[],BGC=null,PX=3,down='';
/* ── 도트 붓 ── */
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(R(x),R(y),R(w),R(h))}
const F={t:'CampSans,"Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif',s:'CampSerif,"Noto Serif CJK KR","AppleMyungjo","Batang",serif'};
function text(s,x,y,n=9,c=paper,a='center'){g.font=`bold ${n}px ${F.t}`;g.textAlign=a;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y-.3)}
function serif(s,x,y,n,c=soft,a='center'){g.font=`bold ${n}px ${F.s}`;g.textAlign=a;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y-.3)}
function cut(x,y,w,h,c,r=3){box(x+r,y,w-2*r,h,c);box(x,y+r,r,h-2*r,c);box(x+w-r,y+r,r,h-2*r,c);for(let i=1;i<r;i++){box(x+r-i,y+i,i,h-2*i,c);box(x+w-r,y+i,i,h-2*i,c)}}
function diamond(x,y,r,c){for(let i=-r;i<=r;i++){const w=r-Math.abs(i);box(x-w,y+i,2*w+1,1,c)}}
function ell(x,y,w,h,c){g.beginPath();g.ellipse(x,y,w,h,0,0,PI*2);g.fillStyle=c;g.fill()}
function disc(x,y,r,c){for(let i=-r;i<=r;i++){const a=R(Math.sqrt((r+.1)**2-i**2));box(x-a,y+i,2*a+1,1,c)}}
function spark(x,y,c){box(x-2,y,5,1,c);box(x,y-2,1,5,c);box(x,y,1,1,'#fff')}
function twig(x,y,X,Y,w,c){const d=Math.max(1,Math.abs(X-x),Math.abs(Y-y));for(let k=0;k<=d;k++)box(x+(X-x)*k/d-(w>>1),y+(Y-y)*k/d-(w>>1),w,w,c)}
function aura(x,y,r,col,h=r){g.save();g.translate(x,y);g.scale(1,h/r);const p=g.createRadialGradient(0,0,0,0,0,r);p.addColorStop(0,col);p.addColorStop(1,'#00000000');g.fillStyle=p;g.fillRect(-r,-r,2*r,2*r);g.restore()}
/* 붓으로 쓸어 칠한 띠 */
function wash(x,y,w,h,c){for(let j=0;j<h;j++){const a=R((1-j/h)*3+sin(j*3)*1.5+sin(j*13+1)),z=R(sin(j*5)*2+sin(j*2)+(j%6===3?-4:0));box(x+a,y+j,w-a+z,1,c)}box(x+w*.13,y-1,w*.56,1,c);box(x+w*.27,y+h,w*.67,1,c);box(x+w*.67,y+h+2,w*.12,1,c)}
function stamp(x,y,w,h,s,n=9){cut(x,y,w,h,'#89282b',2);cut(x+1,y,w-2,h-1,'#ce3b34',1);box(x+2,y+1,w-4,1,'#fb9877');box(x+2,y+h-3,w-4,1,'#f28363');box(x+1,y+2,1,h-4,'#ffac81');box(x+w-2,y+2,1,h-4,'#ffac81');serif(s,x+w/2,y+h/2,n)}
const hit=(k,x,y,w,h)=>HIT.push([k,x,y,w,h]);
function redBtn(k,x,y,w,h,label,sub,n=15){hit(k,x,y,w,h);const m=x+w/2,cy=y+h/2,p=down==k?1:0;y+=p;wash(x-1,y+2-p,w+2,h+1,'#251228dd');wash(x,y,w,h,'#8e202a');wash(x+1,y+1,w-2,h-4,p?'#a52a2a':'#bd302e');wash(x+3,y+2,w-7,3,'#d74231');box(x+10,y+1,w-23,1,'#ffbc72');box(x+19,y+h-3,w-27,1,'#ed8854');for(const a of[x+13,x+w-13]){diamond(a,cy-1+p,3,gold);diamond(a,cy-1+p,1,'#ac2926')}serif(label,m,cy+(sub?-6:0)+p,n);if(sub)text(sub,m,cy+10+p,9,'#ffedbc')}
function gear(x,y){disc(x,y,14,'#141628ed');for(let i=0;i<8;i++)box(R(x+7*cos(i*PI/4))-1,R(y+7*sin(i*PI/4))-1,3,3,paper);disc(x,y,6,paper);disc(x,y,3,mid)}
/* ── 바탕 ── 화면을 꽉 채우고 남는 위아래(또는 좌우)는 자른다. 매번 줄여 그리지 않게 한 장으로 굳혀 둔다 */
let BM=[1,0,0];const bx=x=>BM[1]+x*BM[0],by=y=>BM[2]+y*BM[0];
function back(i,ky,fit){if(!i.complete||!i.width){box(0,0,W,H,'#10152a');return}const k=fit?W/480:Math.max(W/480,H/270);BM=[k,(W-480*k)/2,(H-270*k)*ky];const key=i.src.length+'|'+cv.width+'x'+cv.height;if(!BGC||BGC.key!=key){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const q=c.getContext('2d')/* 빈 데는 비워 둔다 */;q.imageSmoothingQuality='high';q.drawImage(i,BM[1]*PX,BM[2]*PX,480*k*PX,270*k*PX);BGC={key,c}}g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(BGC.c,0,0);g.restore()}
function petals(n){if(Q.S.nofx)return;for(let i=0;i<n;i++){const a=clock*(.75+(i%5)*.12)+i*3.2,x=((i*139+488+clock*6+sin(a)*11)%(W+24))-12,y=(i*53+clock*(9+i%8))%(H+14)-7;if(scene=='title'&&x<bx(277)&&y<by(207))continue;const c=i%2?'#ffb2c9':'#ffdfec';box(x,y,2,1,c);box(x+R(sin(a)*1.5),y-1,i%3===1?2:1,1,c)}}
/* ── 첫 화면 ── */
function title(){/* 네모난 화면(태블릿·접는 폰): 제목이 안 잘리게 그림을 아래에 통째로 두고 위는 밤하늘로 채운다 */const sq=W/H<1.6;if(sq)box(0,0,W,H,'#0a1038');back(IT,sq?1:.35,sq);petals(19);const x=bx(141),y=by(143);for(const i of[-1,1]){const a=x+47*i;box(i===1?a:a-37,y,37,1,'#dbaa69');diamond(a,y,2,gold);diamond(a+40*i,y,1,gold)}['디','펜','스'].forEach((s,i)=>serif(s,x-24+i*24,y,12,gold));redBtn('go',x-66,Math.min(H-44,by(166)),132,36,'게임 시작')}
/* ── 야영지 ── 지신은 도트 1칸 = 화면 1칸으로 작게(사용자). 모닥불을 둘러앉는다 [지신, 가로, 세로] (불 자리 기준) */
const SEAT=[[4,-76,-29],[0,-40,-37],[3,40,-37],[7,77,-29],[5,-116,-4],[2,-74,8],[10,74,8],[6,116,-4],[8,-100,37],[1,-40,44],[11,40,44],[9,100,37]];
const REST=['엽전 세기','망치 손질','고기 굽기','당근 간식','기타 연주','기 모으기','찻잔 기울이기','방울 손질','바나나 까기','부채질','망원경으로 정찰','저녁 준비'],NAME=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
const FY=()=>Math.min(H-80,Math.max(150,by(151)+3));
function shrine(fy){const c=clock,p=R(3*sin(c*2)),pw=Q.S.nofx?0:Math.max(0,1-(c-bless)/1.6),y=fy-58;aura(CX,y-35,62+p,'#56fff97d');aura(CX,y,50,'#80fffc88',12);ell(CX,y+1,24,3,'#171733b0');if(IC.width)g.drawImage(IC,CX-43,y-78,86,86);for(let j=0;j<18+pw*26;j++){const ph=(c*(.22+pw*.2)+j*.618)%1,t=j*2.42+sin(c+j)*.13,x=CX+sin(t)*(28+pw*14+j%11);g.globalAlpha=Math.max(0,sin(ph*PI))*.94;if(j%5===0)spark(x,y-2-ph*75,'#98fff7');else box(x,y-2-ph*75,1,2,'#affeec')}g.globalAlpha=1;hit('car',CX-34,y-76,68,78)}
function fire(fy){const t=Math.floor(clock*13)/13,heat=Math.max(0,1-(clock-flare)/1.7),h=1+sin(t*8)*.04+heat*.28;g.save();g.translate(CX,fy);aura(0,-1,119*h,'#ff973e91',61);aura(0,-5,65*h,'#ff681bd9',33);ell(0,1,31,9,'#541e29a0');
 for(let j=0;j<15;j++){const a=j*PI*2/15,x=R(26*cos(a)),y=R(8*sin(a));cut(x-5,y-3,10,6,'#3d2332',2);cut(x-4,y-3,8,4,'#8e5549',1);box(x-2,y-3,4,1,'#ffb15e')}
 for(let j=0;j<26;j++)box(18*sin(j*3.2),6*cos(j*4.3),3,2,j%2?'#ff7421':'#ec4021');
 for(const[x,y,X,Y]of[[-18,4,14,-6],[17,5,-15,-5],[-11,7,11,-4],[12,7,-9,-4]]){twig(x,y,X,Y,7,'#462036');twig(x,y-1,X,Y-1,5,'#8b3823');twig(x,y-3,X,Y-3,2,'#d66a2b');disc(x,y,4,'#4e2731');disc(x,y,3,'#e29547');disc(x,y,2,'#9a4425');box(x-1,y-1,2,2,'#ffc65a')}
 aura(0,-14,42,'#ff9818c9');for(let l=0;l<4;l++){const ht=[33,29,23,14][l]*h,wd=[16,15,12,7][l];for(let k=0;k<ht;k+=2){const f=k/ht,dx=sin(7*f-t*6)*f*4+f*f*4*sin(4*t),w=R(wd*(1-f**1.5)*(1+.16*sin(t*10+f*13)));box(R(dx)-w,-1-k,w*2+1,2,['#ef3e15','#ff7617','#ffc425','#ffffa4'][l])}for(const j of[-1,1])for(let k=0;k<10-l*2;k++){const x=j*(13-l*3+2*sin(t*9+j+k*.7));box(x,-4-l-k*2,5-l,2,['#ff551a','#ff9817','#ffde42','#fffdb3'][l])}}
 for(let j=0;j<19;j++){const q=(j*.64+t*(.46+j%4*.12))%1;g.globalAlpha=1-q*q;box(19*sin(4*j+q*3),-9-q*(39+9*heat),1+j%2,2+j%2,j%2?'#fff591':'#ff9120')}g.restore();hit('fire',CX-26,fy-36,52,46)}
/* 앉은 지신: 얼굴은 진짜 도트(art/camp/heads.png, 48×28 한 칸), 몸과 도구는 코드로 그린다 */
const HP=[[-24,-39,20,-14],[-14,-33,16,-14],[-14,-33,18,-12],[-10,-33,15,-13],[-19,-33,11,-12],[-17,-33,9,-18],[-20,-33,13,-15],[-16,-33,14,-14],[-21,-36,11,-15],[-26,-34,11,-15],[-20,-33,14,-11],[-12,-33,15,-11]],SUIT=['#424366','#98502e','#98223a','#bc2431','#127179','#263249','#711631','#e14639','#f6ebdc','#346287','#ba3935','#f4d7a3'],FUR=['#84758b','#a25b2f','#f68b32','#fff1c9','#23ae94','#f2eee0','#6b3924','#ffedc2','#d69555','#ffe073','#e09548','#9e5532'];
function camper(id,x,y){const t=clock+id*.731,c=SUIT[id],paw=FUR[id],E='#201321',r=R(sin(t*2.4)*.68),wh=R(sin(t*4)*2),lift=R(Math.max(0,sin(t*2.1))**2*6),j0=tip&&tip.id===id?Math.max(0,1-(clock-tip.t)/.35):0;hit('h'+id,x-18,y-36,36,40);ell(x,y+1,18,4,'#32183550');ell(x,y,13,2.4,'#291126b0');g.save();g.translate(x,y-R(sin(j0*PI)*5));if(x>CX)g.scale(-1,1);
 const block=(x,y,w,h,c)=>{cut(x-1,y-1,w+2,h+2,E,2);cut(x,y,w,h,c,1)},limb=(a,b,X,Y,w,c)=>{twig(a,b,X,Y,w+2,E);twig(a,b,X,Y,w,c)},hand=(u,v,far)=>{limb(far?6:-6,-9+r,u,v,4,c);block(u-2,v-2,5,5,paw);box(u-1,v-2,3,1,'#ffcf87')},steam=(a,b)=>{for(let j=0;j<3;j++){const f=(t+j*.33)%1;box(a+sin(f*6)*2,b-10*f,2,2,`rgba(255,241,215,${.85-f*.8})`)}},music=(a,b)=>{const f=(t*.7)%1;box(a,b-f*9,1,5,gold);box(a,b-f*9,4,2,gold);box(a-2,b+4-f*9,3,2,gold)};
 if(id===2){limb(-7,-6,-18,-6,4,'#f68922');limb(-18,-6,-20,-14,4,'#f48823');box(-22,-12,5,2,E);box(-20,-9,4,2,E)}if(id===3)limb(-5,-11,-18,-6+r,3,'#bb1d24');
 if(id===7){limb(-15,0,-17,-26,2,'#854321');block(-21,-27,9,4,'#d4892d');disc(-17,-28,3,gold);box(-20,-25,7,2,red);box(-21,-22,2,9,'#ca2938');box(-15,-22,2,6,'#3388c9')}
 block(-8,-14+r,16,12-r,c);box(-7,-9,4,6,'#34142c66');box(2,-12,2,9,gold);box(5,-11,2,7,'#ffdc8277');for(const j of[-1,1]){const a=j===-1?-12:4;block(a,-6,9,6,'#372338');box(a+2,-6,6,2,c);box(a+1,-3,7,2,'#594055')}limb(-6,-2,5,-4,3,'#462d41');block(3,-4,6,4,E);box(4,-3,4,1,'#daa466');
 const[a,b,,v]=HP[id];if(IH.width)g.drawImage(IH,id*48,0,48,28,a,b-v-11+r,48,28)/* 목이 몸에 닿게 */;
 if(id===0){hand(8,-7,1);hand(-1,-7-lift);for(let j=0;j<4;j++){box(11,-2-j*2,9,2,'#923723');box(11,-2-j*2,9,1,'#ffbe3d')}box(-2,-14-lift,5,5,'#a7512e');box(-1,-13-lift,3,3,'#ffe684');if(lift===6)spark(4,-19,gold)}
 else if(id===1){hand(9,-6,1);limb(-9,-6,12,-6,2,'#985427');block(6,-11,10,10,'#545068');box(7,-10,8,2,'#cebfc0');box(9,-7,4,2,ink);hand(4+wh,-6);box(4+wh,-9,4,6,'#eab680');if(wh===2)spark(13,-12,gold)}
 else if(id===2){hand(7,-7,1);hand(-2,-6);limb(1,-6,48,-12+wh,1,'#ffb760');for(let j=0;j<3;j++){block(32+6*j,-13+wh,5,6,j===1?'#d55024':'#a5391f');box(33+6*j,-13+wh,4,2,'#ffa54d')}steam(41,-17)}
 else if(id===3){hand(8,-5,1);hand(3,-5-lift);limb(6,-4-lift,11,-9-lift,4,'#ff7625');box(7,-7-lift,3,1,'#ffeb8a');box(2,-4-lift,5,3,'#80b728');box(4,-2-lift,2,3,'#428832')}
 else if(id===4){hand(12,-10,1);limb(0,-5,18,-14,2,'#c77333');block(15,-17,6,4,'#b94232');block(-8,-10,12,10,'#1884a1');block(-4,-10,11,8,'#d72928');twig(-4,-4,15,-14,1,'#ffe47f');hand(-1,-6+wh);music(18,-20)}
 else if(id===5){hand(-9,-6-r);hand(10,-6-r,1);aura(11,-13-r,7,'#31fdd6bd');diamond(11,-13-r,2,'#7afee1');box(11,-14-r,1,2,soft)}
 else if(id===6){hand(-3,-5);hand(8,-5-lift,1);block(5,-10-lift,8,5,'#73c2c2');box(5,-10-lift,8,1,'#fff5c0');steam(9,-11-lift)}
 else if(id===7){hand(9,-6,1);hand(0,-7+wh);twig(2,-9+wh,12,-7,1,gold);disc(6,-6+wh,3,'#884124');disc(6,-7+wh,2,gold);box(6,-6+wh,1,2,E);if(wh===-2)spark(8,-12,soft)}
 else if(id===8){hand(8,-6,1);hand(2,-5-lift);limb(6,-5-lift,10,-12-lift,3,'#ffe05c');box(9,-13-lift,3,4,'#fff5bf');twig(6,-7-lift,11,-4-lift,2,'#efa025');twig(7,-7-lift,4,-10-lift,2,'#ffd247')}
 else if(id===9){hand(-4,-5);hand(9,-5,1);const q=.48+.45*sin(5*t);for(let j=-5;j<=5;j++){const n=q+j*.17;twig(11,-6,11+sin(n)*10,-6-cos(n)*10,2,j%3?'#ffe7b1':'#de6943')}box(10,-9,3,6,'#98411f')}
 else if(id===10){const k=R(8*Math.max(0,Math.min(1,sin(t*1.6)*2)));hand(16,-6-k,1);hand(6,-6-k);block(5,-10-k,17,5,'#535066');box(8,-10-k,2,5,gold);block(20,-11-k,4,7,'#916137');box(23,-10-k,1,5,'#82fff7')}
 else{hand(-3,-5);hand(9,-10+wh,1);limb(8,-14+wh,17+wh,-3,1,'#bd7546');block(10,-7,16,8,'#39283a');box(12,-2,12,2,E);box(9,-7,18,2,'#907379');box(11,-7,14,1,'#ffad43');box(12,-5,2,3,'#75646e');steam(20,-9)}
 g.restore()}
const top=()=>Math.min(END-1,wmTop());
function home(){back(IB,.3);petals(30);const fy=FY();shrine(fy);const L=SEAT.slice().sort((a,b)=>a[2]-b[2]);for(const s of L)if(s[2]<0)camper(s[0],R(CX+s[1]),fy+s[2]);fire(fy);for(const s of L)if(s[2]>=0)camper(s[0],R(CX+s[1]),fy+s[2]);
 if(tip&&clock-tip.t<2){const w=g.font&&(g.font=`bold 9px ${F.t}`,g.measureText(tip.s).width)+18,x=Math.max(w/2+4,Math.min(W-w/2-4,tip.x));wash(x-w/2,tip.y-8,w,16,'#0f1b2af1');text(tip.s,x,tip.y,9,tip.c||gold)}
 if(pop=='book')return;const n=KR.STG[sel+1],p=g.createLinearGradient(0,H-62,0,H);p.addColorStop(0,'#10142300');p.addColorStop(1,'#101423e8');g.fillStyle=p;g.fillRect(0,H-62,W,62);
 const l=SAFE[3],r=W-SAFE[1];wash(l+10,10,102,26,'#111626e8');stamp(l+15,13,32,20,'제1장',9);serif('춘화산',l+78,23,13);gear(r-24,24);hit('set',r-44,4,40,40);bookBtn(l);
 /* 전투 준비와 판 고르기 */const w=150,x=r-w-26,y=H-52-SAFE[2]*.5;redBtn('fight',x,y,w,42,'전투 준비',`${KR.DAYN[sel+1]}  ${n&&n.day?n.day.t.split(' · ')[1]:''}`);
 if(sel>0)arr('prev',x-15,y+20,-1);if(sel<top())arr('next',x+w+13,y+20,1);if(sel<wmDone())for(let i=0;i<1;i++){const a=x+w-30,b=y-3;cut(a,b,28,12,'#142a2aee',2);text('깬 판',a+14,b+6.3,7.5,jade)}}
function arr(k,x,y,d){hit(k,x-13,y-20,26,42);disc(x,y,10,down==k?'#8e202a':'#141628ed');for(let i=-4;i<=4;i++)box(x+d*(2-Math.abs(i))-1,y+i,2,1,gold)}
/* ── 장승 도감 ── 글과 숫자는 모두 jangseung.json 에서 읽는다(kr.js dogam). 왼쪽 여덟 칸, 오른쪽 큰 그림과 설명 */
let bk=0,bl=1,bt=0;const DG=KR.dogam;
function wrap(s,w,n){g.font=`bold ${n}px ${F.t}`;const o=[];let a='';for(const t of s.split(' ')){const b=a?a+' '+t:t;if(a&&g.measureText(b).width>w){o.push(a);a=t}else a=b}if(a)o.push(a);return o}
/* 지금 보일 장면 번호: 잠깐 서 있다가 한 번씩 공격한다 */
function bkN(k){const q=DG.seq(k),T=q.reduce((a,b)=>a+b[1],0);let t=(clock-bt)%(T+2.2);if(t<T)for(const[n,d]of q){if(t<d)return n;t-=d}return Math.floor(clock*7)%8}
const TALL={};function bkTall(k){if(TALL[k])return TALL[k];let m=60;for(let l=1;l<=3;l++)for(let i=0;i<20;i++){const q=DG.size(k,l,i);if(q)m=Math.max(m,q[5])}return TALL[k]=m}
function coin(x,y){disc(x,y,3,'#0c62d8');disc(x,y,2,'#30c8ff');box(x-1,y-1,2,2,'#ecffff')}
function book(){box(0,0,W,H,'#0c1023e0');HIT=[];hit('',0,0,W,H);const l=SAFE[3]+10,r=W-SAFE[1]-10,k=DG.ks[bk],t=DG.TW[k],h=H>300?272:H-44-SAFE[2]*.5,y0=R(Math.max(36,(H-h)/2+8));
 serif('장승 도감',l+4,y0-16,14,gold,'left');cut(r-26,y0-28,26,22,'#262a3c',3);for(let i=-4;i<=4;i++){box(r-14+i,y0-18+i,2,2,paper);box(r-14-i,y0-18+i,2,2,paper)}hit('x',r-40,y0-36,50,36);
 /* 왼쪽: 네 칸씩 두 줄 */const tw=R(Math.max(40,Math.min(58,(W-40)*.1))),th=R((h-4)/2);DG.ks.forEach((q,i)=>{const x=l+i%4*(tw+3),y=y0+(i>>2)*(th+4),on=i==bk;hit('b'+i,x-1,y-2,tw+3,th+4);cut(x,y,tw,th,on?'#d8a765':'#3a3f56',3);cut(x+1,y+1,tw-2,th-2,on?'#5a2430':'#1b2033',3);ell(x+tw/2,y+(th-18)/2+28,17,4,'#0a0c18a0');g.save();g.beginPath();g.rect(x+1,y+1,tw-2,th-2);g.clip();DG.pic(g,q,1,Math.floor(clock*7+i*3)%8,R(x+tw/2),R(y+(th-18)/2+27));g.restore();
  const n=q=='gr'?'할아버지':DG.TW[q].name.split(' ').pop();text(n,x+tw/2,y+th-11,n.length>4&&tw<50?7.5:8.5,on?gold:soft)});
 /* 오른쪽 */const X=l+4*(tw+3)+4,w=r-X,pw=R(Math.min(150,w*.44)),ph=h-(H>300?92:71),tx=X+pw+8,tr=r-10,TW2=tr-tx;cut(X,y0,w,h,'#d8a765',4);cut(X+1,y0+1,w-2,h-2,'#171b2df8',4);
 cut(X+7,y0+7,pw-6,ph-6,'#28344a',3);{const y=y0+7;box(X+9,y+ph-40,pw-10,30,'#33513f');box(X+9,y+ph-40,pw-10,1,'#5b7d52')}
 const px=R(X+4+pw/2),py=y0+ph-10,/* 입을 가장 크게 벌린 장면도 안 잘리게. 도트가 고르게 화면 점의 정수배로 */z=Math.min(2,Math.floor((ph-24)/bkTall(k)*PX)/PX);ell(px,py+2,34,7,'#10182080');g.save();g.beginPath();g.rect(X+8,y0+8,pw-8,ph-8);g.clip();DG.pic(g,k,bl,bkN(k),px,py,z);g.restore();hit('pic',X+7,y0+7,pw-6,ph-6);
 /* 단계 고르기 */const by=y0+ph+4,bw=R((pw-10)/3);for(let i=1;i<=3;i++){const x=X+7+(i-1)*(bw+2),on=i==bl;hit('l'+i,x-1,by-3,bw+2,28);cut(x,by,bw,21,on?'#bd302e':'#262a3c',3);if(on)box(x+3,by+1,bw-6,1,'#ffbc72');text(i+'단계',x+bw/2,by+11,9,on?paper:'#b9b5c4')}
 /* 글 */let y=y0+17;const nn=t.name.length>8&&TW2<130?10.5:13;serif(t.name,tx,y,nn,gold,'left');y+=15;text(t.abilityName,tx,y,9.5,jade,'left');g.font=`bold 9.5px ${F.t}`;const aw=g.measureText(t.abilityName).width+7;if(aw+50<TW2)text(t.attackType,tx+aw,y,8,'#a7a3b8','left');y+=14;
 for(const s of wrap(t.description,TW2,9)){text(s,tx,y,9,soft,'left');y+=12}y+=1;box(tx,y-4,TW2,1,'#735054');y+=5;
 const S=DG.stat(k,bl),P=bl>1?DG.stat(k,bl-1):S,rh=Math.min(13,(y0+ph+14-y)/(S.length+1));const row=(a,b,c,ic)=>{text(a,tx,y,8.5,'#c4bfd0','left');text(b,tr,y,9,c,'right');if(ic){g.font=`bold 9px ${F.t}`;coin(tr-g.measureText(b).width-6,y)}y+=rh};
 row(bl>1?`${bl}단계로 키우기`:'세우기',String(t.C[bl-1]),'#8fdcff',1);S.forEach((o,i)=>row(o[0],String(o[1]),o[1]!=P[i][1]?jade:paper));
 /* 아래: 놓을 자리와 옛이야기 */let ly=y0+ph+(H>300?40:36);box(X+8,ly-7,w-16,1,'#735054');ly+=2;const pl='어울리는 자리';text(pl,X+9,ly+1,8,gold,'left');g.font=`bold 8px ${F.t}`;text(t.placement,X+9+g.measureText(pl).width+6,ly+1,8.5,soft,'left');ly+=12;for(const s of wrap(t.lore,w-18,8)){text(s,X+9,ly,8,'#b9b0a8','left');ly+=10.5}}
/* 야영지 왼쪽 아래에 선 장승: 누르면 도감 */
function bookBtn(l){const x=l+40,y=H-22-SAFE[2]*.5,p=down=='book'?1:0;ell(x,y-4,24,5,'#2a1530a0');if(DG.ok)DG.pic(g,'ch',1,Math.floor(clock*7)%8,x,y-7+p);wash(x-31,y-3+p,62,16,'#111626f0');text('장승 도감',x,y+5+p,9.5,gold);hit('book',x-34,y-66,68,86)}
/* ── 설정 ── */
const VOL=v=>v==1?'보통':v?'작게':'꺼짐',cyc=v=>v==1?.4:v?0:1;
function setP(){box(0,0,W,H,'#0c1023bb');HIT=[];hit('x',0,0,W,H);const w=228,h=206,x=R(CX-w/2),y=R((H-h)/2),S=Q.S;hit('',x,y,w,h);cut(x,y,w,h,'#141627f7',4);box(x+4,y,w-8,1,'#d8a765');box(x+4,y+h-1,w-8,1,'#d8a765');serif('환경 설정',CX,y+20,14,gold);for(let i=-4;i<=4;i++){box(x+w-19+i,y+18+i,2,2,paper);box(x+w-19-i,y+18+i,2,2,paper)}hit('x',x+w-36,y,36,38);
 const L=[['snd','소리',VOL(S.snd),S.snd],['bgm','배경음',VOL(S.bgm??1),S.bgm??1],['fx','풍경 효과',S.nofx?'꺼짐':'켜짐',!S.nofx]];if(!INAPP)L.push(['fs','전체 화면',fsEl()?'켜짐':'꺼짐',!!fsEl()]);L.forEach(([k,n,v,on],i)=>{const q=y+50+i*(INAPP?31:27);text(n,x+24,q,10,soft,'left');hit(k,x+w-98,q-13,78,26);cut(x+w-92,q-10,68,20,on?'#1c6458':'#262a3c',3);text(v,x+w-58,q,10,on?jade:paper)});
 box(x+22,y+154,w-44,1,'#735054');hit('title',x+18,y+162,92,34);cut(x+22,y+166,86,26,'#262a3c',3);text('첫 화면',x+65,y+179,10);hit('more',x+118,y+162,92,34);cut(x+120,y+166,86,26,'#262a3c',3);text('시험판 메뉴',x+163,y+179,10)}
/* ── 누르기 ── */
const at=(x,y)=>{for(let i=HIT.length-1;i>=0;i--){const[k,a,b,w,h]=HIT[i];if(x>=a&&x<a+w&&y>=b&&y<b+h)return k}return null};
function act(k){const S=Q.S;if(!k)return;
 if(pop=='book'){if(k=='x')pop='';else if(k=='pic')bt=clock;else if(k[0]=='b'){bk=+k.slice(1);bl=1;const q=DG.seq(DG.ks[bk]).reduce((a,b)=>a+b[1],0);bt=clock-q-1.6}else if(k[0]=='l'){bl=+k[1];bt=clock}else return;sfx('put');return}
 if(pop){if(k=='x')pop='';else if(k=='snd'){S.snd=cyc(S.snd);sfx('sword')}else if(k=='bgm')S.bgm=cyc(S.bgm??1);else if(k=='fx')S.nofx=S.nofx?0:1;else if(k=='fs')fsToggle();else if(k=='title'){pop='';scene='title'}else if(k=='more'){pop='';V2D.menu();return}else return;sfx('put');save();return}
 if(k=='go'){scene='home';clock=0;tip=null;sfx('put')}else if(k=='set'){pop='set';sfx('put')}else if(k=='book'){pop='book';bl=1;bt=clock;sfx('put')}else if(k=='prev'||k=='next'){sel=Math.max(0,Math.min(top(),sel+(k=='next'?1:-1)));sfx('put')}
 else if(k=='fight'){sfx('great');wmSel(sel);$('ydgo').click();sync()}
 else if(k=='fire'){flare=clock;tip={s:'타닥타닥',x:CX,y:FY()+16,t:clock}}else if(k=='car'){bless=clock;tip={s:'당근 수호물',x:CX,y:FY()-50,t:clock,c:teal}}
 else if(k[0]=='h'){const id=+k.slice(1),s=SEAT.find(q=>q[0]===id);tip={id,s:`${'자축인묘진사오미신유술해'[id]}  ${NAME[id]} · ${REST[id]}`,x:CX+s[1],y:FY()+s[2]+10,t:clock}}}
/* ── 켜고 끄기 ── */
let SAFE=[0,0,0,0];
function size(){const w=innerWidth,h=innerHeight,u=Math.min(h/270,w/440),d=Math.min(3,devicePixelRatio||1);PX=Math.max(2,Math.min(4,Math.ceil(u*d)));W=Math.ceil(w/u);H=Math.ceil(h/u);CX=R(W/2);cv.width=W*PX;cv.height=H*PX;cv.style.width=W*u+'px';cv.style.height=H*u+'px';cv._u=u;BGC=null;const q=getComputedStyle(el);SAFE=['Top','Right','Bottom','Left'].map(k=>(parseFloat(q['padding'+k])||0)/u);g=cv.getContext('2d')}
function draw(){HIT=[];g.setTransform(PX,0,0,PX,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;if(scene=='title')title();else home();if(pop=='book')book();else if(pop)setP()}
function tick(n){raf=0;if(!sync())return;if(n-last>=30){clock+=Math.min(.06,(n-last)/1000);last=n;draw()}if(!raf)raf=requestAnimationFrame(tick)}
function make(){el=document.createElement('div');el.id='camp';el.style.cssText='position:absolute;inset:0;overflow:hidden;background:#10152a;touch-action:none;user-select:none;-webkit-user-select:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';cv=document.createElement('canvas');cv.style.cssText='position:absolute;left:0;top:0;cursor:pointer';cv.setAttribute('aria-label','십이지신 디펜스 야영지');el.appendChild(cv);$('yard').after(el);el.style.zIndex=getComputedStyle($('yard')).zIndex;
 const P=e=>{const r=cv.getBoundingClientRect();return at((e.clientX-r.left)/cv._u,(e.clientY-r.top)/cv._u)};cv.addEventListener('pointerdown',e=>{down=P(e)||''});cv.addEventListener('pointerup',e=>{const k=P(e),d=down;down='';if(k!=null&&k===d)act(k)});cv.addEventListener('pointercancel',()=>down='');addEventListener('resize',()=>{if(el&&!el.hidden)size()});
 addEventListener('keydown',e=>{if(!el||el.hidden||e.repeat||$('sheet').classList.contains('on'))return;const k=e.key;if(k=='Escape'){if(pop)pop='';else if(scene=='home')scene='title'}else if(k=='Enter'||k==' '){if(!pop)act(scene=='title'?'go':'fight')}else if(pop=='book'&&k.startsWith('Arrow')){if(k=='ArrowLeft'||k=='ArrowRight')act('b'+(bk+(k=='ArrowRight'?1:DG.ks.length-1))%DG.ks.length);else act('l'+Math.max(1,Math.min(3,bl+(k=='ArrowUp'?1:-1))))}else if(scene=='home'&&!pop&&(k=='ArrowLeft'||k=='ArrowRight'))act(k=='ArrowLeft'?'prev':'next');else return;e.preventDefault()});size()}
/* 마당이 켜져 있고 판이 안 열려 있을 때만 보인다 */
function sync(){const on=!!(HUBON&&$('yard')&&!KR.on);if(on&&!el)make();if(!el)return 0;if(on==el.hidden||on&&!raf&&!el._r){el.hidden=!on;if(on){el._r=1;size();last=performance.now()}else el._r=0}$('yard').style.visibility=on?'hidden':'';if(on&&!raf)raf=requestAnimationFrame(tick);return on}
return{sync,open(from){sel=Math.min(END-1,top());if(from!=null)scene='home';tip=null;sync()},get on(){return el&&!el.hidden?1:0},get st(){return{scene,pop,sel,HIT,W,H,u:cv&&cv._u,CX}},act,draw,set scene(v){scene=v},set clock(v){clock=v}}})();
globalThis.CAMPT=CAMP;
