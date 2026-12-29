/* ═════ 킹덤러쉬식 시험판 (1-4만, 2026-12-29) ═════
   장승이 기본, 지신(토끼)은 땅을 눌러 보내는 영웅. 옛 규칙(rule.js)과 완전히 따로 돈다.
   맵: tools/kr_map.py → hub/kr_1_4.webp + kr_map.json. 병사 그림: tools/kr_art.py. 끄려면 KR_ON=0 */
import KRMAP from './kr_map.json';import KRMAP_PNG from './hub/kr_1_4.webp';import KRMAN_PNG from './hub/kr_man.png';import KRRAIN_PNG from './hub/card_rain_src.png';
const KR_ON=1;
const KR=(()=>{
const im=s=>{const i=new Image();i.src=s;return i},IM={map:im(KRMAP_PNG),man:im(KRMAN_PNG)},EY=.72/* 범위는 납작한 원 */,R2=(a,b)=>a+Math.random()*(b-a);
/* ── 표 ── */
const TW={
 ji:{n:'지하여장군',e:'부적을 빠르게 날린다',R:150,cd:.8,C:[70,110,160],D:[[4,7],[8,13],[14,20]]},
 ch:{n:'천하대장군',e:'쿵! 둘레를 한꺼번에',R:112,cd:2.8,C:[120,190,280],D:[[10,16],[22,34],[38,58]]},
 gr:{n:'할아버지 장승',e:'웃겨서 방심시킨다 (방어력 깎기)',R:138,cd:2.2,C:[100,160,240],D:[[9,16],[20,34],[36,56]],df:[.2,.3,.4]},
 ro:{n:'뿌리 장승',e:'나무 병사 셋이 길을 막는다',R:150,cd:10,C:[70,110,160],hp:[55,100,160],D:[[2,4],[4,7],[8,13]],ar:[0,.15,.3]}},KS=['ji','gr','ch','ro'],SELL=.6;
const EN={/* g 그림, hp, sp 빠르기, ar 방어, D 때리는 힘, m 혼불, lf 새면 깎이는 목숨 */
 s:{n:'볏짚 도깨비',g:'42_0',hp:24,sp:40,ar:0,D:[1,4],m:5,h:28,r:7},t:{n:'도깨비',g:'30_0',hp:80,sp:33,ar:0,D:[4,8],m:11,h:44,r:9},h:{n:'솥뚜껑 도깨비',g:'31_0',hp:95,sp:29,ar:.5,D:[5,9],m:16,h:42,r:10},
 f:{n:'여우',g:'15_0',hp:40,sp:74,ar:0,D:[3,6],m:6,h:28,r:10},w:{n:'도깨비불',g:'16_0',hp:46,sp:44,ar:0,D:[0,0],m:8,h:24,r:7,fly:1},b:{n:'큰 도깨비',g:'36_0',hp:900,sp:21,ar:.1,D:[18,30],m:70,h:58,r:14,lf:5,big:1}};
const WV=[/* 웨이브: [적, 수, 사이(초), 처음 기다림] */
 [['s',6,1.2,0]],[['s',11,.8,0]],[['t',3,2,0],['s',8,.7,3]],[['f',8,.9,0]],[['t',6,1.6,0],['w',5,1.4,4]],[['h',4,2.4,0],['s',14,.55,3]],[['f',8,.8,0],['t',6,1.5,4],['w',7,1.1,8]],[['h',5,2,0],['t',8,1.3,5],['s',12,.5,8],['b',1,1,16],['w',6,1,20]]];
const GOLD0=280,LIFE=20,HERO={hp:220,D:[9,15],R:150,sp:112,cd:1,rs:15},SPD=[1,2];
/* ── 길 ── */
const WAY=KRMAP.way,LANE=[-20,-10,0,10,20].map(o=>WAY.map((p,i)=>{const n=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},A=i?n(WAY[i-1],p):n(p,WAY[1]),B=i<WAY.length-1?n(p,WAY[i+1]):A;/* 꺾이는 곳은 두 방향을 더한 만큼 */return i&&i<WAY.length-1?[p[0]+(A[0]+B[0])*o,p[1]+(A[1]+B[1])*o]:[p[0]+A[0]*o,p[1]+A[1]*o]}));
const SEG=WAY.slice(1).map((p,i)=>Math.hypot(p[0]-WAY[i][0],p[1]-WAY[i][1])),LEN=SEG.reduce((a,b)=>a+b,0);
function at(l,d){let i=0;while(i<SEG.length-1&&d>SEG[i])d-=SEG[i++];const q=Math.max(0,d/SEG[i]),a=LANE[l][i],b=LANE[l][i+1];return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]}
function near(x,y){/* 길 가운데 줄에서 가장 가까운 점 */let r=null,m=1e9;for(let i=1;i<WAY.length;i++){const a=WAY[i-1],b=WAY[i],dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy))),X=a[0]+dx*q,Y=a[1]+dy*q,d=Math.hypot(x-X,y-Y);if(d<m){m=d;r=[X,Y,d]}}return r}
const ED=(a,x,y)=>Math.hypot(a.x-x,(a.y-y)/EY),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* ── 상태 ── */
let G0=null/* 이번 판 */,el=null,cv=null,g=null,raf=0,last=0,sel=null/* {t:'plot'|'tw'|'hero'} */,pick=null,mode=null/* 'rain'|'call'|'rally' */,aim=null,hov=-1,tm=0,sig='';
const fresh=()=>({t:0,gold:GOLD0,life:LIFE,w:0,nx:null,q:[],es:[],tw:[],us:[],sh:[],fx:[],pt:[],rn:0,cl:0,spd:1,pause:0,over:0,shk:0,kills:0});
function mkHero(){return{hero:1,x:210,y:372,rx:210,ry:372,hp:HERO.hp,mx:HERO.hp,D:HERO.D,ar:.1,cd:0,at:9,f:1,eg:46,sp:HERO.sp}}
const fx=(k,x,y,D,m)=>G0.fx.push({k,x,y,t:0,D,...m}),dust=(x,y,n,c,v=60)=>{for(let i=0;i<n;i++)G0.pt.push({x:x+R2(-6,6),y:y+R2(-3,3),vx:R2(-v,v),vy:R2(-v*1.1,-8),t:R2(.25,.6),c:c[Math.random()*c.length|0]})};
/* ── 때리기 ── */
function hit(e,a,mg){/* mg: 방어력을 뚫는다. 방심하면 방어력이 0 밑으로도 깎여 더 아프다 */if(e.dead)return;const ar=EN[e.k].ar-(e.dft>0?e.df*(EN[e.k].big?.5:1):0);a*=1-(mg?Math.min(0,ar):ar);e.hp-=a;e.fl=.1;if(e.hp<=0){e.dead=1;const m=EN[e.k];G0.gold+=m.m;G0.kills++;fx('coin',e.x,e.y-m.h,.8,{n:m.m});dust(e.x,e.y-m.h*.4,m.big?26:9,['#f0e0b0','#8a6a40','#ffffff'],m.big?120:70);sfx(m.big?'boom2':'pop')}}
const hurtU=(u,a)=>{if(u.dead)return;u.hp-=a*(1-u.ar);u.fl=.1;u.idl=0;if(u.hp<=0){u.dead=u.hero?HERO.rs:u.tw?10:99;u.tg=null;u.hp=0;dust(u.x,u.y-10,10,u.hero?['#fff','#9ad','#c44']:['#a87040','#5a3820','#d8a860']);if(u.hero){sfx('leak');if(sel&&sel.t=='hero')sel=null}}};
/* ── 장승 ── */
const twAt=i=>G0.tw.find(t=>t.i==i),cost=(k,l)=>TW[k].C[l];
function build(i,k){const p=KRMAP.plot[i],t=twAt(i);if(t){const c=cost(t.k,t.l);if(!c||G0.gold<c){sfx('fail');return 0}G0.gold-=c;t.sp+=c;t.l++;t.bt=0;if(t.k=='ro')for(const u of G0.us)if(u.tw==t){setMan(u,t);u.hp=u.mx}}
 else{const c=cost(k,0);if(G0.gold<c){sfx('fail');return 0}G0.gold-=c;const n={i,k,x:p[0],y:p[1],l:1,cd:.5,at:9,bt:0,sp:c,f:1};G0.tw.push(n);if(k=='ro'){const q=near(p[0],p[1]);n.rx=q[0];n.ry=q[1];for(let j=0;j<3;j++){const u={tw:n,j,x:n.x,y:n.y+4,at:9,cd:0,f:1,eg:62,sp:58};setMan(u,n);u.hp=u.mx;G0.us.push(u)}rally(n,q[0],q[1]);n.at=0}}
 sfx('thud');setTimeout(()=>G0&&dust(p[0],p[1],16,['#d8c8a8','#8a7050','#fff'],80),180);return 1}
function setMan(u,t){const k=TW.ro,q=t.l-1;u.l=t.l;u.mx=k.hp[q];u.D=k.D[q];u.ar=k.ar[q]}
function rally(t,x,y){const q=near(x,y);if(ED(t,x,y)>TW.ro.R)return 0;/* 길에서 너무 멀면 길 위로 당긴다 */if(q[2]>34){x=q[0];y=q[1]}t.rx=x;t.ry=y;for(const u of G0.us)if(u.tw==t){const o=[[-15,-7],[15,-3],[0,12]][u.j];u.rx=x+o[0];u.ry=y+o[1];u.tg=null}return 1}
function sell(t){G0.gold+=Math.floor(t.sp*SELL);G0.tw=G0.tw.filter(o=>o!=t);G0.us=G0.us.filter(u=>u.tw!=t);dust(t.x,t.y-16,18,['#d8c8a8','#8a7050','#c08040'],80);sfx('coin')}
function twStep(t,dt){t.at+=dt;t.cd-=dt;t.bt+=dt;if(t.wt!=null&&(t.wt-=dt)<=0){t.wt=null;t.go()}
 if(t.k=='ro'){return}if(t.cd>0||t.bt<.3)return;const k=TW[t.k],q=t.l-1,L=G0.es.filter(e=>!e.dead&&e.d>70&&ED(t,e.x,e.y)<=k.R&&!(t.k=='ch'&&EN[e.k].fly));if(!L.length)return;
 const one=()=>{const L=G0.es.filter(e=>!e.dead&&ED(t,e.x,e.y)<=k.R+12);return L.length?L.reduce((a,b)=>b.d>a.d?b:a):null};t.cd=k.cd;t.at=0;t.f=one().x<t.x?-1:1;
 if(t.k=='ch'){t.wt=.33;t.go=()=>{fx('slam',t.x,t.y,.47,{R:k.R});G0.shk=.16;sfx('thud');for(const e of G0.es)if(!e.dead&&!EN[e.k].fly&&ED(t,e.x,e.y)<=k.R+6){hit(e,R2(...k.D[q]));e.hop=.22}}}
 else if(t.k=='ji'){t.wt=.27;t.go=()=>{const e=one();if(e){G0.sh.push({k:'tal',x:t.x+12*t.f,y:t.y-22,e,v:430,a:R2(...k.D[q])});sfx('put')}}}
 else{t.wt=.4;t.go=()=>{const e=one();if(!e)return;fx('bless',t.x,t.y-33,.76);G0.sh.push({k:'joy',x:t.x,y:t.y-34,e,v:330,a:R2(...k.D[q]),df:k.df[q]});sfx('charge')}}}
/* ── 병사와 영웅 ── */
function unit(u,dt){u.at+=dt;u.cd-=dt;u.fl=Math.max(0,(u.fl||0)-dt);
 if(u.dead){u.dead-=dt;if(u.dead<=0){u.dead=0;if(u.tmp){u.gone=1;return}u.hp=u.mx;u.tg=null;if(u.hero){fx('ring',u.x,u.y,.6,{R:40});sfx('great')}else{u.x=u.tw.x;u.y=u.tw.y+4;u.tw.at=0;fx('root',u.x,u.y,.5)}}return}
 if(u.tmp&&(u.tmp-=dt)<=0){u.gone=1;dust(u.x,u.y-8,8,['#a87040','#d8a860']);return}
 let e=u.tg;if(e&&(e.dead||e.out||ED(e,u.rx,u.ry)>u.eg+26))e=u.tg=null;
 const go=(x,y,v)=>{const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<=v*dt+.5){u.x=x;u.y=y;return 1}u.x+=dx/d*v*dt;u.y+=dy/d*v*dt;if(Math.abs(dx)>2)u.f=dx<0?-1:1;u.mv=1;return 0};u.mv=0;
 if(u.go){/* 가라고 한 곳까지는 싸우지 않고 간다 */u.idl=0;if(go(u.rx,u.ry,u.sp))u.go=0;return}
 if(!e){/* 아직 아무도 안 막은 적부터 */let b=null,m=-1e9;for(const o of G0.es){if(o.dead||EN[o.k].fly||o.d<90||ED(o,u.rx,u.ry)>u.eg)continue;const n=G0.us.filter(v=>v.tg==o).length,s=o.d-n*1000;if(n<3&&s>m){m=s;b=o}}if(b){e=u.tg=b;u.sd=G0.us.filter(v=>v.tg==b&&v!=u).length}}
 if(e){u.idl=0;const r=EN[e.k].r+11,s=[[1,0],[-1,1],[.6,9]][Math.min(2,u.sd)],X=e.x+s[0]*r,Y=e.y+s[1];const ok=u.eng?dist(u,{x:X,y:Y})<14||go(X,Y,u.sp*1.5):go(X,Y,u.sp*1.5);u.eng=ok?1:0;if(ok){u.f=e.x<u.x?-1:1;if(u.cd<=0){u.cd=u.hero?HERO.cd:1.1;u.at=0;const a=R2(...u.D);if(u.hero)G0.sh.push({k:'arw',x:u.x+10*u.f,y:u.y-20,e,v:520,a,w:.16});else u.hit=.16,u.ha=a;}}
  if(u.hit!=null&&(u.hit-=dt)<=0){u.hit=null;if(!e.dead){hit(e,u.ha);if(Math.random()<.4)sfx('swd')}}return}
 u.hit=null;u.eng=0;const home=go(u.rx,u.ry,u.sp);u.idl=(u.idl||0)+dt;if(u.idl>2.5&&u.hp<u.mx)u.hp=Math.min(u.mx,u.hp+u.mx*(u.hero?.05:.08)*dt);
 if(u.hero&&home&&u.cd<=0){/* 막는 적이 없으면 멀리서 쏜다 */let b=null;for(const o of G0.es)if(!o.dead&&o.d>70&&ED(u,o.x,o.y)<HERO.R&&(!b||o.d>b.d))b=o;if(b){u.cd=HERO.cd;u.at=0;u.idl=0;u.f=b.x<u.x?-1:1;G0.sh.push({k:'arw',x:u.x+10*u.f,y:u.y-20,e:b,v:520,a:R2(...u.D),w:.16})}}}
/* ── 적 ── */
function foe(e,dt){const m=EN[e.k];e.fl=Math.max(0,e.fl-dt);e.dft=Math.max(0,(e.dft||0)-dt);e.hop=Math.max(0,(e.hop||0)-dt);e.at+=dt;e.cd-=dt;
 const B=m.fly?null:G0.us.find(u=>u.tg==e&&!u.dead&&!u.go&&dist(u,e)<m.r+34);e.hold=!!B;
 if(B){e.f=B.x<e.x?-1:1;if(e.cd<=0&&dist(B,e)<m.r+20){e.cd=1.2;e.at=0;hurtU(B,R2(...m.D))}return}
 const x=e.x;e.d+=m.sp*dt;const p=at(e.l,e.d);e.x=p[0];e.y=p[1];if(Math.abs(e.x-x)>.05)e.f=e.x<x?-1:1;
 if(e.d>=LEN){e.out=e.dead=1;const l=m.lf||1;G0.life=Math.max(0,G0.life-l);G0.shk=.3;G0.hurt=.5;fx('minus',KRMAP.stone[0],KRMAP.stone[1]-70,1,{n:l});sfx('leak');if(!G0.life&&!G0.over)end(0)}}
/* ── 웨이브 ── */
function callWave(){if(G0.over||G0.w>=WV.length||!G0.nx)return;const n=G0.nx;if(G0.w>0&&n.t<n.T){const b=Math.max(0,Math.round(n.T-n.t));if(b>1){G0.gold+=b;fx('coin',WAY[0][0],40,1,{n:b})}G0.rn=Math.max(0,G0.rn-b);G0.cl=Math.max(0,G0.cl-b)}
 for(const[k,c,gap,w]of WV[G0.w])for(let i=0;i<c;i++)G0.q.push({k,t:G0.t+w+i*gap,l:c<4?2:(i*2+(i/5|0))%5});G0.q.sort((a,b)=>a.t-b.t);G0.w++;G0.nx=null;sfx(G0.w==WV.length?'boss':'drum')}
function step(dt){const S=G0;S.t+=dt;S.rn=Math.max(0,S.rn-dt);S.cl=Math.max(0,S.cl-dt);
 while(S.q.length&&S.q[0].t<=S.t){const o=S.q.shift(),m=EN[o.k],p=at(o.l,0);S.es.push({k:o.k,l:o.l,d:0,x:p[0],y:p[1],hp:m.hp,mx:m.hp,f:-1,at:9,cd:.6,fl:0,ph:Math.random()*9})}
 if(!S.nx&&S.w<WV.length&&!S.q.length){S.nx={t:0,T:S.w?20:1e9}}if(S.nx&&S.w){S.nx.t+=dt;if(!S.es.length&&S.nx.t<S.nx.T-6&&S.nx.t>1)S.nx.t=S.nx.T-6/* 다 잡았으면 금방 온다 */;if(S.nx.t>=S.nx.T)callWave()}
 for(const e of S.es)if(!e.dead)foe(e,dt);for(const u of S.us)unit(u,dt);for(const t of S.tw)twStep(t,dt);
 for(const b of S.sh){if(b.w>0){b.w-=dt;continue}const e=b.e,X=e.x,Y=e.y-EN[e.k].h*.45-(EN[e.k].fly?16:0),dx=X-b.x,dy=Y-b.y,d=Math.hypot(dx,dy);b.an=Math.atan2(dy,dx);if(d<=b.v*dt+4){b.end=1;if(!e.dead){if(b.df){e.df=Math.max(e.dft>0?e.df:0,b.df);e.dft=4;hit(e,b.a,1);fx('smile',X,Y-14,.6)}else{hit(e,b.a);if(b.k=='tal')fx('hit',X,Y,.32)}}}else{b.x+=dx/d*b.v*dt;b.y+=dy/d*b.v*dt}}
 for(const r of S.rains||[]){r.t+=dt;if(r.t>.45&&r.n<5&&r.t>.45+r.n*.26){r.n++;for(const e of S.es)if(!e.dead&&ED(e,r.x,r.y)<=74)hit(e,R2(13,20),1);G0.shk=Math.max(G0.shk,.08)}}S.rains=(S.rains||[]).filter(r=>r.t<2.2);
 S.es=S.es.filter(e=>!e.dead);S.us=S.us.filter(u=>!u.gone);S.sh=S.sh.filter(b=>!b.end);
 if(!S.over&&S.w>=WV.length&&!S.q.length&&!S.es.length&&!S.nx)end(1)}
function fxStep(dt){const S=G0;for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.D);for(const p of S.pt){p.t-=dt;p.vy+=190*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}S.pt=S.pt.filter(p=>p.t>0);S.shk=Math.max(0,S.shk-dt);S.hurt=Math.max(0,(S.hurt||0)-dt)}
/* ── 스킬 ── */
const RAINCD=45,CALLCD=16;
function cast(k,x,y){if(G0.over)return 0;if(k=='rain'){if(G0.rn>0)return 0;G0.rn=RAINCD;(G0.rains=G0.rains||[]).push({x,y,t:0,n:0,A:[...Array(46)].map(()=>{const a=R2(0,6.28),r=Math.sqrt(Math.random())*70;return[Math.cos(a)*r,Math.sin(a)*r*EY,R2(.3,1.6)]})});sfx('great');return 1}
 if(G0.cl>0)return 0;const q=near(x,y);if(q[2]>38){x=q[0];y=q[1]}G0.cl=CALLCD;for(let j=0;j<2;j++){const X=x+(j?13:-13),Y=y+(j?5:-4);G0.us.push({tmp:20,x:X,y:Y,rx:X,ry:Y,l:1,hp:45,mx:45,D:[2,5],ar:0,at:9,cd:0,f:1,eg:58,sp:58});fx('root',X,Y,.5)}sfx('thud');return 1}
function heroGo(x,y){const h=G0.us[0];if(h.dead)return;const q=near(x,y);if(q[2]>96){const s=96/q[2];x=q[0]+(x-q[0])*s;y=q[1]+(y-q[1])*s}/* 숲으로는 못 간다 */x=Math.max(20,Math.min(940,x));y=Math.max(30,Math.min(530,y));h.rx=x;h.ry=y;h.tg=null;h.go=1;h.hit=null;fx('flag',x,y,.7);sfx('put')}
/* ── 화면 크기: 도트 하나가 폰 점 몇 개(S)인지. 딱 떨어지는 수를 먼저 쓴다 ── */
let S=2,S0=2,CX=480,CY=272,VW=0,VH=0,ML=1,PIN=0;
function fit(){const d=devicePixelRatio||1,W=el.clientWidth*d,H=el.clientHeight*d,raw=Math.min(H/540,W/940),r=Math.max(1,Math.round(raw));S0=H/r>=492&&H/r<=640&&W/r>=900?r:raw;S=Math.max(S0,Math.min(S0*2.5,S));view()}
function view(){const d=devicePixelRatio||1,W=el.clientWidth*d,H=el.clientHeight*d,int=Math.abs(S-Math.round(S))<.01;if(int)S=Math.round(S);ML=int||PIN?1:Math.ceil(S);VW=Math.ceil(W/S);VH=Math.ceil(H/S);const w=VW*ML,h=VH*ML;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}cv.style.width=VW*S/d+'px';cv.style.height=VH*S/d+'px';cv.style.imageRendering=int||PIN?'pixelated':'auto';
 const cl=(c,v,a,b)=>v>=b-a?(a+b)/2:Math.max(a+v/2,Math.min(b-v/2,c));const z=S>S0*1.02;CX=cl(CX,VW,z?0:480-VW/2,z?960:480+VW/2);CY=cl(CY,VH,z?0:272-VH/2,z?544:272+VH/2)}
const toW=(x,y)=>{const r=cv.getBoundingClientRect();return[(x-r.left)/r.width*VW-VW/2+CX,(y-r.top)/r.height*VH-VH/2+CY]},toS=(x,y)=>{const r=cv.getBoundingClientRect();return[r.left+(x-CX+VW/2)/VW*r.width,r.top+(y-CY+VH/2)/VH*r.height]};
/* ── 그리기 ── */
const spr=(k,i,x,y,f,fl,sq)=>{const L=FR[k],q=L[i%L.length];g.save();g.translate(Math.round(x),Math.round(y));if(f<0)g.scale(-1,1);if(sq)g.scale(1+sq*.12,1-sq*.12);if(fl)g.filter='brightness(1.9)';g.drawImage(AT.image,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3]);g.restore()},
 el2=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},shade=(x,y,r)=>{g.globalAlpha=.32;el2(x,y,r,r*.42,'#0a0e10');g.globalAlpha=1},
 bar=(x,y,w,q,c)=>{x=Math.round(x-w/2);y=Math.round(y);g.fillStyle='#140c0a';g.fillRect(x-1,y-1,w+2,4);g.fillStyle='#4a2a24';g.fillRect(x,y,w,2);g.fillStyle=c;g.fillRect(x,y,Math.max(1,Math.round(w*q)),2)},
 fxS=(n,f,x,y)=>{const e=TWE[n];g.drawImage(TWX,f*e[1],e[0],e[1],e[2],Math.round(x)-e[3],Math.round(y)-e[4],e[1],e[2])},
 range=(x,y,R,c)=>{g.save();g.globalAlpha=.14;g.fillStyle=c;g.beginPath();g.ellipse(x,y,R,R*EY,0,0,7);g.fill();g.globalAlpha=.9;g.strokeStyle=c;g.lineWidth=2;g.setLineDash([7,5]);g.lineDashOffset=-tm*14;g.stroke();g.restore()},
 txt=(s,x,y,c,z=11)=>{g.font=z+'px G11B,G11,sans-serif';g.textAlign='center';g.lineWidth=3;g.strokeStyle='#160c08';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
function plotB(x,y,ok){el2(x,y,25,13,'#3a2818');el2(x,y,22,11,'#7a5030');el2(x-2,y-1,15,6.5,'#8f6240');for(let k=0;k<10;k++){const a=k/10*6.283+.2,X=Math.round(x+Math.cos(a)*23),Y=Math.round(y+Math.sin(a)*12);g.fillStyle='#2a2628';g.fillRect(X-4,Y-4,8,7);g.fillStyle='#9a9e9c';g.fillRect(X-3,Y-3,6,5);g.fillStyle='#c4c8c8';g.fillRect(X-3,Y-3,6,2)}if(ok){g.globalAlpha=.45+Math.sin(tm*4)*.3;g.strokeStyle='#ffe090';g.lineWidth=2;g.beginPath();g.ellipse(x,y,29,16,0,0,7);g.stroke();g.globalAlpha=1}}
function twP(t){plotB(t.x,t.y);const p=t.bt,dy=p<.22?Math.round((1-p/.22)*-46):0,a=twFr(TWM[t.k],t.at),f=a>=0?4+a:twFr(TWM.i,(tm+t.i*.37)%1);g.save();g.translate(t.x,t.y+4+dy);g.scale(t.k=='ji'&&a>=0?t.f:1,1);g.drawImage(TWI,Math.max(0,f)*64,(TWR[t.k]*3+t.l-1)*80,64,80,-32,-80,64,80);g.restore()}
function manP(u){const x=u.x,y=u.y;shade(x,y,8);let f=u.mv?2+Math.floor(tm*9+(u.j||0))%4:Math.floor(tm*2+(u.j||0)*.7)%2;if(u.at<.4)f=u.at<.13?6:u.at<.26?7:8;g.save();g.translate(Math.round(x),Math.round(y)+2);if(u.f<0)g.scale(-1,1);if(u.fl)g.filter='brightness(1.8)';if(u.tmp&&u.tmp<3&&Math.floor(tm*8)%2)g.globalAlpha=.5;g.drawImage(IM.man,f*28,(u.l-1)*30,28,30,-14,-30,28,30);g.restore();if(u.hp<u.mx)bar(x,y-32,16,u.hp/u.mx,'#6ad05a')}
function heroP(u){const x=u.x,y=u.y;if(u.dead){g.globalAlpha=.5;el2(x,y,12,5,'#1a1410');g.globalAlpha=1;txt(Math.ceil(u.dead),x,y-6,'#ffd890',12);return}if(sel&&sel.t=='hero'){g.strokeStyle='#8af0ff';g.lineWidth=2;g.beginPath();g.ellipse(x,y,17+Math.sin(tm*6),8,0,0,7);g.stroke()}else{g.globalAlpha=.8;g.strokeStyle='#e0b050';g.lineWidth=2;g.beginPath();g.ellipse(x,y,15,7,0,0,7);g.stroke();g.globalAlpha=1}shade(x,y,11);
 if(u.mv&&RRUNI.width){g.save();g.translate(Math.round(x),Math.round(y));if(u.f<0)g.scale(-1,1);g.drawImage(RRUNI,Math.floor(tm*13)%8*68,0,68,68,-34,-53,68,68);g.restore()}else if(u.at<.42)spr('1_1',Math.min(2,Math.floor(u.at/.14)),x,y,u.f,u.fl);else spr('1_0',Math.floor(tm*7),x,y,u.f,u.fl);bar(x,y-54,26,u.hp/u.mx,'#5ad8e8')}
function foeP(e){const m=EN[e.k],fly=m.fly?16+Math.sin(tm*4+e.ph)*3:0,hop=e.hop>0?Math.sin(e.hop/.22*3.14)*9:0,lu=e.at<.24?Math.sin(e.at/.24*3.14)*6*e.f:0,jo=e.dft>0?Math.round(Math.sin(tm*22+e.ph)):0/* 방심: 들썩들썩 웃는다 */,x=e.x+lu,y=e.y-fly-hop+(jo>0?1:0);shade(e.x,e.y,m.r*1.1);spr(m.g,e.hold?0:Math.floor(tm*(m.sp>60?13:9)+e.ph),x,y,e.f,e.fl,0);if(e.hp<e.mx)bar(e.x,y-m.h-4,m.big?34:18,e.hp/e.mx,'#f0503c');
 if(e.dft>0){const X=Math.round(e.x),Y=Math.round(y-m.h-13+Math.abs(Math.sin(tm*8+e.ph))*-3);g.fillStyle='#2a1808';g.fillRect(X-5,Y-4,10,9);g.fillRect(X-4,Y-5,8,11);g.fillStyle='#ffd84a';g.fillRect(X-4,Y-4,8,9);g.fillStyle='#2a1808';g.fillRect(X-3,Y-2,2,1);g.fillRect(X+1,Y-2,2,1);g.fillStyle='#c02818';g.fillRect(X-2,Y+1,4,2)}}
function draw(){const Z=G0,sx=Z.shk>0?Math.round(R2(-2,2)):0,sy=Z.shk>0?Math.round(R2(-2,2)):0;g.setTransform(ML,0,0,ML,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#24402a';g.fillRect(0,0,VW,VH);g.translate(Math.round(VW/2-CX)+sx,Math.round(VH/2-CY)+sy);if(IM.map.complete)g.drawImage(IM.map,-KRMAP.ox,-KRMAP.oy);
 /* 바닥 */
 KRMAP.plot.forEach((p,i)=>{if(!twAt(i))plotB(p[0],p[1],KS.some(k=>Z.gold>=cost(k,0))&&!Z.over)});
 const s=sel;if(s&&s.t=='plot'){const p=KRMAP.plot[s.i];if(pick)range(p[0],p[1],TW[pick].R,TWC1[pick])}if(s&&s.t=='tw'){range(s.o.x,s.o.y,TW[s.o.k].R,TWC1[s.o.k])}
 for(const f of Z.fx){const q=f.t/f.D;if(f.k=='slam'){g.globalAlpha=(1-q)*.6;g.strokeStyle='#ffd890';g.lineWidth=3;g.beginPath();g.ellipse(f.x,f.y,f.R*(.4+.6*Math.min(1,q*1.6)),f.R*EY*(.4+.6*Math.min(1,q*1.6)),0,0,7);g.stroke();g.globalAlpha=1;const n=twFr(TWE.slam[5],f.t);if(n>=0)fxS('slam',n,f.x,f.y)}else if(f.k=='root'){fxS('roots',q<.6?Math.floor(q/.2):q<.8?6:7,f.x,f.y+3)}else if(f.k=='ring'||f.k=='flag'){g.globalAlpha=1-q;g.strokeStyle='#8af0ff';g.lineWidth=2;const r=f.k=='flag'?18*(1-q)+4:f.R*q;g.beginPath();g.ellipse(f.x,f.y,r,r*.5,0,0,7);g.stroke();g.globalAlpha=1}}
 for(const r of Z.rains||[]){g.globalAlpha=.25*Math.min(1,(2.2-r.t)*2);el2(r.x,r.y,74,74*EY,'#0a3028');g.globalAlpha=1}
 if(s&&s.t=='tw'&&s.o.k=='ro'){g.fillStyle='#2a1810';g.fillRect(s.o.rx-1,s.o.ry-22,3,24);g.fillStyle='#e04030';g.fillRect(s.o.rx+2,s.o.ry-21,12,8)}
 /* 서 있는 것: 발이 아래인 것이 앞 */
 const L=[{y:KRMAP.stone[1]+8,f(){const h=Z.hurt>0?Math.round(R2(-2,2)):0;if(SGC.width)g.drawImage(SGC,Math.min(3,Math.floor((1-Z.life/LIFE)*4))*128,0,128,128,KRMAP.stone[0]-64+h,KRMAP.stone[1]+26-125,128,128)/* 돌당근: 목숨이 줄면 금이 간다 */}}];for(const t of Z.tw)L.push({y:t.y,f:()=>twP(t)});for(const u of Z.us)if(!u.dead||u.hero)L.push({y:u.y,f:()=>u.hero?heroP(u):manP(u)});for(const e of Z.es)L.push({y:e.y,f:()=>foeP(e)});L.sort((a,b)=>a.y-b.y);for(const o of L)o.f();
 for(const b of Z.sh){if(b.w>0)continue;if(b.k=='tal'){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.an||0);fxS('tal',Math.floor(tm/.05)%4,0,0);g.restore()}else if(b.k=='joy'){el2(b.x,b.y,6,6,'rgba(255,216,90,.45)');el2(b.x,b.y,3.5,3.5,'#fff6c0');if(Math.random()<.6)Z.pt.push({x:b.x,y:b.y,vx:R2(-14,14),vy:R2(-20,0),t:.3,c:'#ffd84a'})}else{g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.an||0);g.fillStyle='#0c2a24';g.fillRect(-9,-2,18,4);g.fillStyle='#7af0c8';g.fillRect(-8,-1,14,2);g.fillStyle='#fff';g.fillRect(4,-1,5,2);g.restore()}}
 for(const r of Z.rains||[])for(const[a,b,t]of r.A){const q=(r.t-t)/.16;if(q<0)continue;const X=Math.round(r.x+a),Y=Math.round(r.y+b);if(q<1){const h=(1-q)*150;g.fillStyle='#0c2a24';g.fillRect(X-2,Y-h-16,4,18);g.fillStyle='#7af0c8';g.fillRect(X-1,Y-h-15,2,16)}else if(q<4.5){g.fillStyle='#0c2a24';g.fillRect(X-2,Y-11,4,12);g.fillStyle='#4ab898';g.fillRect(X-1,Y-10,2,10);if(q<1.8){g.fillStyle='#e0fff4';g.fillRect(X-4,Y-1,9,2)}}}
 for(const p of Z.pt){g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),2,2)}
 for(const f of Z.fx){const q=f.t/f.D;if(f.k=='bless'){const n=twFr(TWE.bless[5],f.t);if(n>=0)fxS('bless',n,f.x,f.y)}else if(f.k=='hit'){const n=twFr(TWE.hit[5],f.t);if(n>=0)fxS('hit',n,f.x,f.y)}else if(f.k=='coin'){g.globalAlpha=Math.min(1,(1-q)*2);txt('+'+f.n,f.x,f.y-q*18,'#9ae8ff');g.globalAlpha=1}else if(f.k=='minus'){g.globalAlpha=Math.min(1,(1-q)*2);txt('-'+f.n,f.x,f.y-q*20,'#ff6a50',16);g.globalAlpha=1}}
 if(aim&&mode){const R=mode=='rain'?74:mode=='call'?26:0;if(mode=='rally'){const ok=sel&&ED(sel.o,aim[0],aim[1])<=TW.ro.R;g.fillStyle=ok?'#e04030':'#666';g.fillRect(aim[0]-1,aim[1]-22,3,24);g.fillRect(aim[0]+2,aim[1]-21,12,8)}else range(aim[0],aim[1],R,mode=='rain'?'#7af0c8':'#d8b060')}
 g.setTransform(1,0,0,1,0,0)}
/* ── 단추 ── */
const $k=s=>el.querySelector(s);
const HTML=`<canvas id="krc"></canvas><div id="kru">
<div class="krt"><span class="krl"><i></i><b></b></span><span class="krg"><i></i><b></b></span><span class="krw"></span></div>
<div class="krr"><button data-k="spd" title="빠르게 (F)">1x</button><button data-k="pause" title="멈춤 (스페이스)"><i class="ps"></i></button></div>
<div class="krb"><button data-k="hero" title="토끼 고르기 (H)"><img alt="토끼"><u></u><s></s></button><button data-k="rain" title="화살비 (1)"><img alt="화살비"><s></s></button><button data-k="call" title="나무 병사 부르기 (2)"><canvas width="28" height="30"></canvas><s></s></button></div>
<button class="krn" title="다음 웨이브 (N)" aria-label="다음 웨이브"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg><i></i><b></b></button><div class="krm" hidden></div>
<div class="kre" hidden><div><b></b><em></em><p></p></div></div></div>`;
function hud(){const Z=G0;$k('.krl b').textContent=Z.life;$k('.krg b').textContent=Math.floor(Z.gold);$k('.krw').textContent=`${Z.w}/${WV.length}`;$k('[data-k=spd]').textContent=Z.spd+'x';$k('[data-k=pause]').classList.toggle('on',!!Z.pause);
 const h=Z.us[0],hb=$k('[data-k=hero]');hb.classList.toggle('on',!!sel&&sel.t=='hero');hb.classList.toggle('no',!!h.dead);hb.querySelector('u').style.width=h.hp/h.mx*100+'%';hb.querySelector('s').textContent=h.dead?Math.ceil(h.dead):'';
 for(const[k,v,m]of[['rain',Z.rn,RAINCD],['call',Z.cl,CALLCD]]){const b=$k(`[data-k=${k}]`);b.style.setProperty('--p',v/m*100+'%');b.classList.toggle('no',v>0);b.classList.toggle('on',mode==k);b.querySelector('s').textContent=v>0?Math.ceil(v):''}
 const n=$k('.krn'),N=Z.nx;n.hidden=!N||!!Z.over;if(N){const e=WAY[0],p=toS(e[0],0),r=el.getBoundingClientRect();n.style.left=Math.max(40,Math.min(r.width-40,p[0]))+'px';n.style.top=Math.max(34,p[1]+34)+'px';n.style.setProperty('--q',Z.w?1-N.t/N.T:1);n.classList.toggle('fst',!Z.w);n.querySelector('b').textContent=WV[Z.w].reduce((a,o)=>a+o[1],0)}menuPos()}
let mKey='';function menu(){const m=$k('.krm'),s=sel;const key=!s||s.t=='hero'||mode?'':s.t=='plot'?'p'+s.i:'t'+s.o.i+s.o.l;if(!key){m.hidden=true;mKey='';return}
 if(mKey!=key){mKey=key;m.hidden=false;m.innerHTML=(s.t=='plot'?KS.map((k,i)=>`<button class="q${i}" data-b="${k}"><canvas width="40" height="36"></canvas><b>${cost(k,0)}</b></button>`).join(''):`${s.o.l<3?`<button class="up" data-b="up"><canvas width="40" height="36"></canvas><b>${cost(s.o.k,s.o.l)}</b></button>`:''}${s.o.k=='ro'?'<button class="rl" data-b="rally" aria-label="병사 모이는 곳"><svg viewBox="0 0 20 20"><path d="M5 2v17M5 3h11l-3 4 3 4H5"/></svg></button>':''}<button class="sl" data-b="sell"><svg viewBox="0 0 20 20"><path d="M4 6h12l-1.500 12h-9zM7 6V3h6v3"/></svg><b>+${Math.floor(s.o.sp*SELL)}</b></button>`)+'<p hidden></p>';
  m.querySelectorAll('canvas').forEach(c=>{const k=c.parentNode.dataset.b;k=='up'?twIcon(c,s.o.k,s.o.l):twIcon(c,k,0)})}
 m.querySelectorAll('button').forEach(b=>{const k=b.dataset.b,c=k=='up'?cost(s.o.k,s.o.l):TW[k]?cost(k,0):0;b.classList.toggle('no',G0.gold<c);b.classList.toggle('on',pick==k)});
 const p=m.querySelector('p');if(pick){const k=pick=='up'?s.o.k:pick;const t=TW[k]?`<b>${TW[k].n}${pick=='up'?' '+(s.o.l+1)+'단계':''}</b>${pick=='up'?diff(s.o):TW[k].e}`:pick=='sell'?'<b>되팔기</b>':'<b>모이는 곳</b>';if(p.dataset.v!=t){p.dataset.v=t;p.innerHTML=t}p.hidden=false}else p.hidden=true}
const diff=t=>{const k=TW[t.k],a=k.D[t.l-1],b=k.D[t.l],s=[`피해 ${a[0]}~${a[1]} → ${b[0]}~${b[1]}`];if(k.df)s.push(`방심 ${k.df[t.l-1]*100|0} → ${k.df[t.l]*100|0}%`);if(k.hp)s.push(`체력 ${k.hp[t.l-1]} → ${k.hp[t.l]}`);return s.join('<br>')};
function menuPos(){menu();const m=$k('.krm');if(m.hidden)return;const q=sel.t=='plot'?KRMAP.plot[sel.i]:[sel.o.x,sel.o.y],p=toS(q[0],q[1]-(sel.t=='tw'?26:0)),r=el.getBoundingClientRect(),u=UU,pad=84*u;m.style.left=Math.max(pad,Math.min(r.width-pad,p[0]))+'px';m.style.top=Math.max(pad,Math.min(r.height-pad,p[1]))+'px';m.classList.toggle('dn',p[1]>r.height*.62)}
function act(k){const s=sel;if(k=='rally'){mode='rally';pick=null;return}if(k=='sell'){sell(s.o);sel=null}else if(k=='up'){if(build(s.o.i))sel=null}else if(build(s.i,k))sel=null;pick=null}
const setMode=k=>{if(k&&(k=='rain'?G0.rn:G0.cl)>0){sfx('fail');return}mode=mode==k?null:k;aim=null;sel=null;pick=null;if(k)sfx('put')},
 heroSel=()=>{mode=null;pick=null;if(G0.us[0].dead)return;sel=sel&&sel.t=='hero'?null:{t:'hero'};sfx('put')},pause=v=>{if(G0.over)return;G0.pause=v??!G0.pause;const e=$k('.kre');if(G0.pause){e.hidden=false;e.className='kre ps';e.querySelector('b').textContent='잠깐 멈춤';e.querySelector('em').innerHTML='';e.querySelector('p').innerHTML='<button data-e="go">계속</button><button data-e="re">다시</button><button data-e="out">지도로</button>'}else e.hidden=true};
function end(w){const Z=G0;Z.over=w?1:2;sel=null;mode=null;pick=null;sfx(w?'win':'lose');const n=w?(Z.life>=18?3:Z.life>=8?2:1):0;setTimeout(()=>{if(G0!=Z||!el)return;const e=$k('.kre');e.hidden=false;e.className='kre '+(w?'win':'no');e.querySelector('b').textContent=w?'지켜냈다!':'무너졌다';e.querySelector('em').innerHTML=w?[0,1,2].map(i=>`<i class="${i<n?'on':''}" style="animation-delay:${i*.18}s">★</i>`).join(''):`${Z.w}/${WV.length}`;e.querySelector('p').innerHTML='<button data-e="re">다시</button><button data-e="'+(w?'win':'out')+'">지도로</button>'},900)}
/* ── 누르기 ── */
function tap(x,y,tp){const[X,Y]=toW(x,y);if(G0.pause||G0.over)return;
 if(mode){if(mode=='rally'){if(rally(sel.o,X,Y)){fx('flag',X,Y,.6);sfx('put');mode=null;sel=null}else sfx('fail')}else if(cast(mode,X,Y))mode=null;aim=null;return}
 const h=G0.us[0],on=(o,a,b,c)=>Math.abs(X-o[0])<a&&Y-o[1]>-b&&Y-o[1]<c;let b=null;KRMAP.plot.forEach((p,i)=>{const t=twAt(i);if(on(p,30,t?62:22,18))b=t?{t:'tw',o:t}:{t:'plot',i}});
 if(!h.dead&&on([h.x,h.y],18,50,10)&&!(sel&&sel.t=='hero')){heroSel();return}
 if(b&&!(sel&&sel.t=='hero'&&b.t=='tw')){const same=sel&&sel.t==b.t&&(b.t=='plot'?sel.i==b.i:sel.o==b.o);sel=same?null:b;pick=null;sfx('put');return}
 if(sel&&sel.t=='hero'){heroGo(X,Y);if(tp!='mouse')sel=null;return}sel=null;pick=null}
let UU=1;const PT=new Map();
function bind(){let D=null;const c=cv,P=()=>[...PT.values()];
 c.addEventListener('pointerdown',e=>{if(e.button==2)return;try{c.setPointerCapture(e.pointerId)}catch{}PT.set(e.pointerId,{x:e.clientX,y:e.clientY});if(PT.size==1)D={x:e.clientX,y:e.clientY,mv:0,cx:CX,cy:CY};else if(PT.size==2){const[a,b]=P();D={z:Math.hypot(a.x-b.x,a.y-b.y),s:S,w:toW((a.x+b.x)/2,(a.y+b.y)/2),mv:1};PIN=1}if(mode)aim=toW(e.clientX,e.clientY)});
 c.addEventListener('pointermove',e=>{if(mode)aim=toW(e.clientX,e.clientY);const p=PT.get(e.pointerId);if(!p||!D)return;p.x=e.clientX;p.y=e.clientY;if(PT.size==2&&D.z){const[a,b]=P();S=Math.max(S0,Math.min(S0*2.5,D.s*Math.hypot(a.x-b.x,a.y-b.y)/D.z));zoomAt((a.x+b.x)/2,(a.y+b.y)/2,D.w)}else if(!D.z&&!mode){const dx=e.clientX-D.x,dy=e.clientY-D.y;if(Math.hypot(dx,dy)>9)D.mv=1;if(D.mv&&S>S0*1.02){const k=(devicePixelRatio||1)/S;CX=D.cx-dx*k;CY=D.cy-dy*k;view()}}});
 const up=e=>{const p=PT.get(e.pointerId);PT.delete(e.pointerId);if(!p)return;if(D&&!D.mv&&e.type=='pointerup')tap(e.clientX,e.clientY,e.pointerType);if(!PT.size){if(PIN){PIN=0;const r=Math.round(S);if(S<S0*1.12)S=S0;else if(r>=S0)S=r;view()}D=null}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('contextmenu',e=>{e.preventDefault();if(G0.pause||G0.over)return;if(mode||sel&&sel.t!='hero'){mode=null;sel=null;pick=null;return}heroGo(...toW(e.clientX,e.clientY))});
 c.addEventListener('wheel',e=>{e.preventDefault();const w=toW(e.clientX,e.clientY),r=Math.round(S),n=e.deltaY<0?(S<r-.01?r:r+1):Math.ceil(S-1.001);S=Math.max(S0,Math.min(Math.max(S0*2.5,S0+1),n));zoomAt(e.clientX,e.clientY,w)},{passive:false});
 /* 스킬 단추: 누르고 맵을 누르거나, 끌어다 놓는다 */
 let SD=null;el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k=rain],[data-k=call]');if(b){SD={k:b.dataset.k,x:e.clientX,y:e.clientY,id:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch{}}});
 el.addEventListener('pointermove',e=>{if(!SD||SD.id!=e.pointerId)return;if(!SD.on&&Math.hypot(e.clientX-SD.x,e.clientY-SD.y)>22&&!(SD.k=='rain'?G0.rn:G0.cl)&&!G0.pause){SD.on=1;mode=SD.k;sel=null}if(SD.on)aim=toW(e.clientX,e.clientY)});
 el.addEventListener('pointerup',e=>{if(!SD)return;const q=SD;SD=null;if(q.on){SKIP=performance.now();const o=document.elementFromPoint(e.clientX,e.clientY);if(o==cv&&cast(q.k,...toW(e.clientX,e.clientY)));mode=null;aim=null}});let SKIP=0;
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(performance.now()-SKIP<80)return;const k=b.dataset.k,q=b.dataset.b,z=b.dataset.e;
  if(z){sfx('put');if(z=='go')pause(0);else if(z=='re')start();else close(z=='win');return}if(b.classList.contains('krn')){callWave();return}if(k=='pause'){pause();return}if(G0.pause||G0.over)return;
  if(k=='spd'){G0.spd=G0.spd==1?2:1;sfx('put')}else if(k=='hero')heroSel();else if(k)setMode(k);
  else if(q){/* 손가락: 한 번 누르면 설명과 범위, 한 번 더 누르면 세운다. 마우스: 올리면 설명, 누르면 바로 */if(e.pointerType=='mouse'||pick==q||q=='rally')act(q);else{pick=q;sfx('put')}}});
 el.addEventListener('pointerover',e=>{if(e.pointerType!='mouse')return;const b=e.target.closest('.krm button');if(b)pick=b.dataset.b;else if(!e.target.closest('.krm')&&pick)pick=null})}
function zoomAt(x,y,w){view();const q=toW(x,y);CX+=w[0]-q[0];CY+=w[1]-q[1];view()}
function key(e){if(!el||e.repeat)return;const k=e.code,E=()=>{e.preventDefault();e.stopPropagation()};if(k=='Space'){E();pause()}else if(k=='Escape'){E();if(mode||sel){mode=null;sel=null;pick=null}else pause()}else if(G0.pause||G0.over)return;else if(k=='Digit1')setMode('rain');else if(k=='Digit2')setMode('call');else if(k=='KeyH')heroSel();else if(k=='KeyN')callWave();else if(k=='KeyF')G0.spd=G0.spd==1?2:1}
/* ── 열고 닫기 ── */
function size(){if(!el)return;UU=Math.max(.82,Math.min(2.4,Math.min(el.clientWidth/844,el.clientHeight/390)*(el.clientHeight>600?.8:1)));el.style.setProperty('--u',UU);fit()}
function start(){G0=fresh();G0.us.push(mkHero());sel=null;pick=null;mode=null;mKey='';$k('.kre').hidden=true;$k('.krm').hidden=true}
function frame(ms){raf=requestAnimationFrame(frame);const dt=Math.min(.05,ms/1000-last||0);last=ms/1000;if(!G0.man)run(dt);bgmTick(dt)}
function run(dt){tm+=dt;if(!G0.pause){for(let i=0;i<G0.spd;i++)step(Math.min(dt,.034));fxStep(dt)}draw();hud()}
function open(){if(el)return;auto=0;el=document.createElement('div');el.id='kr';el.innerHTML=HTML;document.body.appendChild(el);cv=$k('#krc');g=cv.getContext('2d');$k('[data-k=hero] img').src=PF[3];$k('[data-k=rain] img').src=KRRAIN_PNG;const mc=$k('[data-k=call] canvas').getContext('2d');const pm=()=>mc.drawImage(IM.man,0,0,28,30,0,0,28,30);IM.man.complete?pm():IM.man.onload=pm;S=0;start();size();bind();addEventListener('resize',size);addEventListener('keydown',key,true);last=0;raf=requestAnimationFrame(frame)}
function close(win){cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('keydown',key,true);el.remove();el=null;PT.clear();auto=1;WREADY=0;const st=Q.MS().st;let from=null;
 if(win&&st>=(Q.S.m.wmx||1)&&st<WEND){/* 처음 깼으면 다음 판을 연다 (wideEnd와 같은 일) */Q.idleDay(1);Q.MS().farm=0;Q.S.m.wmx=Q.MS().st;NEWZ=wideJoin();from=wno(st)-1}
 Q.idleUnits();Q.setB(null);setMap();window.dispatchEvent(new Event('resize'));save();if(from!=null){showHub(from);if(NEWZ!=null){const t=NEWZ;NEWZ=null;setTimeout(()=>newZ(t),1700)}}else showHub()}
return{open,close,get S(){return G0},get on(){return!!el},build,sell,rally,cast,heroGo,callWave,step,draw,hud,run,at,LEN,TW,EN,WV,cost,view:()=>({S,S0,VW,VH,ML,CX,CY}),toS}})();
if(window.__g)window.__g.kr=KR;
