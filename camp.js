/* ───── 첫 화면과 야영지 (사용자가 준 Jisin_Camp_Source를 우리 게임에 이은 것. 지신 동작과 장작불은 40판. 가로판 전용) ─────
   마당(#yard)이 켜져 있는 동안 그 위에 덮는다. 전투 준비를 누르면 마당의 시작 단추를 대신 눌러 준다.
   자리는 세로 270칸 기준. 가로는 화면 비율만큼 늘어난다(가운데 기준 CX). 장승 도감이 있다. 지신·요괴 도감과 이야기·지도 메뉴는 나중에(사용자) */
import CP_TITLE from './art/camp/title.webp';import CP_BG from './art/camp/camp_chunhwa.webp';import CP_CAR from './art/camp/carrot.png';import CG0 from './art/camp/god/0.webp';import CG1 from './art/camp/god/1.webp';import CG2 from './art/camp/god/2.webp';import CG3 from './art/camp/god/3.webp';import CG4 from './art/camp/god/4.webp';import CG5 from './art/camp/god/5.webp';import CG6 from './art/camp/god/6.webp';import CG7 from './art/camp/god/7.webp';import CG8 from './art/camp/god/8.webp';import CG9 from './art/camp/god/9.webp';import CG10 from './art/camp/god/10.webp';import CG11 from './art/camp/god/11.webp';import CF_L from './art/camp/fire_light.webp';import CF_R from './art/camp/fire_rear.webp';import CF_B from './art/camp/fire_base.webp';import CF_F from './art/camp/fire_fore.webp';import CP_SERIF from './art/camp/serif.woff2';import CP_SANS from './art/camp/sans.woff2';
const CAMP=(()=>{if(!WD||WT6||WSW)return{sync(){},on:0};
const im=s=>{const i=new Image();i.src=s;return i},IT=im(CP_TITLE),IB=im(CP_BG),IC=im(CP_CAR),GODS=[CG0,CG1,CG2,CG3,CG4,CG5,CG6,CG7,CG8,CG9,CG10,CG11].map(im),FIRE=[CF_L,CF_R,CF_B,CF_F].map(im),R=Math.round,{sin,cos,PI}=Math,END=10/* 새 판이 있는 데까지 */;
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
const SEAT=[[0,-63,-42],[3,61,-43],[4,-136,-37],[7,129,-33],[5,-178,2],[6,180,-1],[2,-72,6],[9,67,4],[8,-138,53],[10,131,41],[1,-57,57],[11,34,53]];
const REST=['엽전 튕기기','꿀잠','고기 굽기','당근 간식','기타 연주','석화 수련','찻잔 기울이기','방울 손질','태권도 품새','장작불에 부채질','별 관측','소와 마주 보고 쿨쿨'],NAME=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
const FY=()=>Math.min(H-80,Math.max(150,by(151)+3));
function shrine(fy){const c=clock,p=R(3*sin(c*2)),pw=Q.S.nofx?0:Math.max(0,1-(c-bless)/1.6),y=fy-58;aura(CX,y-35,62+p,'#56fff97d');aura(CX,y,50,'#80fffc88',12);ell(CX,y+1,24,3,'#171733b0');if(IC.width)g.drawImage(IC,CX-43,y-78,86,86);for(let j=0;j<18+pw*26;j++){const ph=(c*(.22+pw*.2)+j*.618)%1,t=j*2.42+sin(c+j)*.13,x=CX+sin(t)*(28+pw*14+j%11);g.globalAlpha=Math.max(0,sin(ph*PI))*.94;if(j%5===0)spark(x,y-2-ph*75,'#98fff7');else box(x,y-2-ph*75,1,2,'#affeec')}g.globalAlpha=1;hit('car',CX-34,y-76,68,78)}
/* 장작불(40판 그림): 조명 → 뒷불 → 장작과 돌 → 앞불. 48장, 1초에 20장. 닭이 부채질하는 때에 맞춰 불꽃이 왼쪽으로 눕는다 */
const GLOW=[.93,.966,.899,.844,.892,.972,.973,.906,.86,.839,.785,.719,.736,.837,.896,.848,.79,.828,.922,.965,.954,.955,.959,.897,.79,.754,.821,.876,.828,.748,.747,.814,.86,.881,.935,1.001,.984,.883,.824,.872,.93,.892,.798,.755,.766,.765,.761,.823];
function fire(fy){const ph=clock*20%48,puff=ph<15||ph>36?0:sin(PI*(ph-15)/21)**2,f=Math.floor(ph),sx=f%8*160,sy=(f>>3)*144,heat=Math.max(0,1-(clock-flare)/1.7),pw=GLOW[f]+heat*.32+puff*.09;
 for(let j=0;j<2;j++){const q=(ph-10-3*j)/10;if(q<=0||q>=1)continue;const x=R(CX+34-q*15),y=fy-12+j*5;g.globalAlpha=.33*sin(PI*q);box(x,y,3+j,1,'#ffe7ae');box(x+4+j,y-1,1,1,'#ffdfa4')}g.globalAlpha=1;
 g.save();g.translate(CX,fy);aura(0,-1,116*pw,'#ff963870',55);aura(0,-5,63*pw,'#ff691d87',30);g.scale(.5,.5);g.imageSmoothingEnabled=true;const L=(i,lean,up)=>{if(!FIRE[i].width)return;g.save();g.translate(0,-10);g.transform(1,0,lean,1+up,0,0);g.drawImage(FIRE[i],sx,sy,160,144,-80,-106,160,144);g.restore()};L(0,.06*puff,heat*.15+puff*.05);L(1,.23*puff,heat*.27+puff*.09);if(FIRE[2].width)g.drawImage(FIRE[2],-80,-116);L(3,.07*puff,heat*.09+puff*.025);g.restore();g.imageSmoothingEnabled=false;hit('fire',CX-32,fy-38,64,48)}
/* 앉은 지신: 저마다 야영 동작 시트(art/camp/god/번호.webp, 한 칸 128×72, 8칸씩). [장수, 기준 가로, 세로, 뒤집기]. 그림자는 SHA: [가로, 세로, 반지름 둘, 빛깔] */
const GOD=[[96,52,59],[64,50,61],[48,52,57],[96,54,57,1],[96,49,57],[120,56,58],[96,56,58,1],[96,56,58,1],[192,50,57],[96,56,58,1],[96,56,58,1],[128,56,58,1]],S1='#281328ab',S2='#170b1ec7',S3='#25142aa6',
SHA=[[[0,0,19,3.6,'#230f29a9'],[-17,5,23,2,'#190e25ba']],[[-2,-6,18,4,'#29142c72'],[-9,-6,9,2,'#221025a8'],[9,-8,8,2,'#29112482'],[13,-8,4,1.4,'#1c0d21b2'],[-1,-3,8,2,'#210f2596'],[1,-2,5,1.5,'#1b0f20bd'],[14,8,26,2.1,'#200f2085'],[33,8,7,2.5,'#200f20a0']],[[0,1,23,4,'#2711268a'],[0,1,16,2.4,'#1d0e22be'],[-39,2,12,2,'#21132796']],[[0,0,15,3.4,S1],[0,0,10,2.4,'#170b1e9c'],[0,3,6,1.2,'#190f2580'],[16,-6,9,1.7,S3],[16,-6,4,.95,'#1a0f1ce6'],[25,-1,9,1.7,S3],[25,-1,4,.95,'#1a0f1ce6']],[[0,0,17,3.4,S1],[0,0,12,2.4,'#170b1e9c'],[-7,1,6,1.4,'#1d102598']],[],[[0,0,18,3.3,S1],[0,0,12,2.5,S2],[17,0,8,1.7,S3],[24,0,7,1.5,'#23122cbd'],[24,0,3,1,'#140d1b']],[[0,1,17,3.1,S1],[0,1,12,2,S2],[19,1,5,1.5,'#25142ab5'],[19,0,2,1,'#150b1ccc']],[],[[0,1,17,3.1,S1],[1,1,12,2.3,S2],[14,-1,9,1.4,'#25142a75'],[-20,0,6,1.3,'#27132c42']],[[0,0,18,3.1,S1],[-2,0,13,2.4,S2],[-10,1,6,1.4,S3],[16,-1,7,1.4,'#27142b72']],[[-2,-2,18,3.9,S1],[2,-2,12,2.2,'#170b1eac'],[-16,-3,6,1.6,'#1f0f21a8'],[-9,1,6,1.1,'#150b20aa'],[-21,5,15,2.3,'#23112bbf'],[-15,9,15,2.5,'#1b1022ad']]];
function camper(id,x,y){const[n,ax,ay,fl]=GOD[id],f=Math.floor(clock*20)%n;hit('h'+id,x-26,y-42,52,48);if(id==8){/* 품새: 발을 드는 만큼 그림자가 줄어든다 */const d=f<96?1:-1,q=f%96,ft=[6,6,6,6,6,6,6,6,6,6,6,5,6,7,8,9,10][q]??(q>=87?[9,8,8,7,7,6,6,6,6][q-87]:10),up=Math.min(1,Math.max(0,Math.min((q-46)/5,(70-q)/4)));ell(x+d*(1-4*up),y+1,15-3*up,2.6,S1);ell(x-6*d,y+1,5,1.45,'#180b1fbf');if(up<1)ell(x+d*ft,y+1,5,1.45,`rgba(24,11,31,${.7*(1-up)})`)}else for(const[a,b,w,h,c]of SHA[id])ell(x+a,y+b,w,h,c);
 const i=GODS[id];if(!i.width)return;g.save();g.translate(x,y);if(fl)g.scale(-1,1);g.drawImage(i,f%8*128,(f>>3)*72,128,72,-ax,-ay,128,72);g.restore()}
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
