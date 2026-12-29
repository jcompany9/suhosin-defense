/* ═════ 킹덤러쉬식 시험판 (1-4만, 2026-12-29) ═════
   장승이 기본, 지신(토끼)은 땅을 눌러 보내는 영웅. 옛 규칙(rule.js)과 완전히 따로 돈다.
   맵: tools/kr_map.py → hub/kr_1_4.webp + kr_map.json. 병사 그림: tools/kr_art.py. 끄려면 KR_ON=0 */
import KRMAP from './kr_map.json';import KRMAP_PNG from './hub/kr_1_4.webp';import MINI_PNG from './hub/mini.png';import MINI from './mini.json';import MINIT from './art/mini/rabbit/time.json';
const KR_ON=1;
const KR=(()=>{
const im=s=>{const i=new Image();i.src=s;return i},IM={map:im(KRMAP_PNG),mini:im(MINI_PNG)},MJ=MINI.f,MK=2/3/* 규칙 자리 → 도트 */,EY=.72/* 범위는 납작한 원 */,R2=(a,b)=>a+Math.random()*(b-a);
/* ── 표 ── */
const TW={
 ji:{n:'지하여장군',e:'부적을 빠르게 날린다',R:150,cd:.8,C:[70,110,160],D:[[4,7],[8,13],[14,20]]},
 ch:{n:'천하대장군',e:'쿵! 둘레를 한꺼번에',R:112,cd:2.8,C:[120,190,280],D:[[10,16],[22,34],[38,58]]},
 gr:{n:'할아버지 장승',e:'웃겨서 방심시킨다 (방어력 깎기)',R:138,cd:2.2,C:[100,160,240],D:[[9,16],[20,34],[36,56]],df:[.2,.3,.4]},
 ro:{n:'뿌리 장승',e:'나무 병사 셋이 길을 막는다',R:150,cd:10,C:[70,110,160],hp:[55,100,160],D:[[2,4],[4,7],[8,13]],ar:[0,.15,.3]}},KS=['ji','gr','ch','ro'],SELL=.6;
const EN={/* hp, sp 빠르기, ar 방어, D 때리는 힘, m 혼불, lf 새면 깎이는 목숨 */
 s:{n:'볏짚 도깨비',hp:24,sp:40,ar:0,D:[1,4],m:5,h:32,r:7},t:{n:'도깨비',hp:80,sp:33,ar:0,D:[4,8],m:11,h:44,r:9},h:{n:'솥뚜껑 도깨비',hp:95,sp:29,ar:.5,D:[5,9],m:16,h:46,r:10},
 f:{n:'여우',hp:40,sp:74,ar:0,D:[3,6],m:6,h:28,r:10},w:{n:'도깨비불',hp:46,sp:44,ar:0,D:[0,0],m:8,h:32,r:7,fly:1},b:{n:'큰 도깨비',hp:900,sp:21,ar:.1,D:[18,30],m:70,h:80,r:14,lf:5,big:1}};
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
const hurtU=(u,a)=>{if(u.dead)return;u.hp-=a*(1-u.ar);u.fl=.1;u.idl=0;if(u.hp<=0){u.ct=null;u.dead=u.hero?HERO.rs:u.tw?10:99;u.tg=null;u.hp=0;dust(u.x,u.y-10,10,u.hero?['#fff','#9ad','#c44']:['#a87040','#5a3820','#d8a860']);if(u.hero){sfx('leak');if(sel&&sel.t=='hero')sel=null}}};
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
function unit(u,dt){u.at+=dt;if(u.ct!=null&&(u.ct+=dt)>.9)u.ct=null;u.cd-=dt;u.fl=Math.max(0,(u.fl||0)-dt);
 if(u.dead){u.dead-=dt;if(u.dead<=0){u.dead=0;if(u.tmp){u.gone=1;return}u.hp=u.mx;u.tg=null;if(u.hero){fx('ring',u.x,u.y,.6,{R:40});sfx('great')}else{u.x=u.tw.x;u.y=u.tw.y+4;u.tw.at=0;fx('root',u.x,u.y,.5)}}return}
 if(u.tmp&&(u.tmp-=dt)<=0){u.gone=1;dust(u.x,u.y-8,8,['#a87040','#d8a860']);return}
 let e=u.tg;if(e&&(e.dead||e.out||ED(e,u.rx,u.ry)>u.eg+26))e=u.tg=null;
 const go=(x,y,v)=>{const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<=v*dt+.5){u.x=x;u.y=y;return 1}u.x+=dx/d*v*dt;u.y+=dy/d*v*dt;if(Math.abs(dx)>2)u.f=dx<0?-1:1;u.mv=1;return 0};u.mv=0;
 if(u.go){/* 가라고 한 곳까지는 싸우지 않고 간다 */u.idl=0;if(go(u.rx,u.ry,u.sp))u.go=0;return}
 if(!e){/* 아직 아무도 안 막은 적부터 */let b=null,m=-1e9;for(const o of G0.es){if(o.dead||EN[o.k].fly||o.d<90||ED(o,u.rx,u.ry)>u.eg)continue;const n=G0.us.filter(v=>v.tg==o).length,s=o.d-n*1000;if(n<3&&s>m){m=s;b=o}}if(b){e=u.tg=b;u.sd=G0.us.filter(v=>v.tg==b&&v!=u).length}}
 if(e){u.idl=0;const r=EN[e.k].r+11,s=[[1,0],[-1,1],[.6,9]][Math.min(2,u.sd)],X=e.x+s[0]*r,Y=e.y+s[1];const ok=u.eng?dist(u,{x:X,y:Y})<14||go(X,Y,u.sp*1.5):go(X,Y,u.sp*1.5);u.eng=ok?1:0;if(ok){u.f=e.x<u.x?-1:1;if(u.cd<=0){u.cd=u.hero?HERO.cd:1.1;u.at=0;const a=R2(...u.D);if(u.hero)G0.sh.push({k:'arw',x:u.x+10*u.f,y:u.y-20,e,v:520,a,w:.34});else u.hit=.16,u.ha=a;}}
  if(u.hit!=null&&(u.hit-=dt)<=0){u.hit=null;if(!e.dead){hit(e,u.ha);if(Math.random()<.4)sfx('swd')}}return}
 u.hit=null;u.eng=0;const home=go(u.rx,u.ry,u.sp);u.idl=(u.idl||0)+dt;if(u.idl>2.5&&u.hp<u.mx)u.hp=Math.min(u.mx,u.hp+u.mx*(u.hero?.05:.08)*dt);
 if(u.hero&&home&&u.cd<=0){/* 막는 적이 없으면 멀리서 쏜다 */let b=null;for(const o of G0.es)if(!o.dead&&o.d>70&&ED(u,o.x,o.y)<HERO.R&&(!b||o.d>b.d))b=o;if(b){u.cd=HERO.cd;u.at=0;u.idl=0;u.f=b.x<u.x?-1:1;G0.sh.push({k:'arw',x:u.x+10*u.f,y:u.y-20,e:b,v:520,a:R2(...u.D),w:.34})}}}
/* ── 적 ── */
function foe(e,dt){const m=EN[e.k];e.fl=Math.max(0,e.fl-dt);e.dft=Math.max(0,(e.dft||0)-dt);e.hop=Math.max(0,(e.hop||0)-dt);e.at+=dt;e.cd-=dt;
 const B=m.fly?null:G0.us.find(u=>u.tg==e&&!u.dead&&!u.go&&dist(u,e)<m.r+34);e.hold=!!B;
 if(B){e.f=B.x<e.x?-1:1;if(e.cd<=0&&dist(B,e)<m.r+20){e.cd=1.2;e.at=0;hurtU(B,R2(...m.D))}return}
 const x=e.x;e.d+=m.sp*dt;const p=at(e.l,e.d);e.x=p[0];e.y=p[1];if(Math.abs(e.x-x)>.05)e.f=e.x<x?-1:1;
 if(e.d>=LEN){e.out=e.dead=1;const l=m.lf||1;G0.life=Math.max(0,G0.life-l);G0.shk=.3;G0.hurt=.5;fx('minus',KRMAP.stone[0],KRMAP.stone[1]-84,1,{n:l});sfx('leak');if(!G0.life&&!G0.over)end(0)}}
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
function cast(k,x,y){if(G0.over)return 0;if(k=='rain'){if(G0.rn>0)return 0;G0.rn=RAINCD;{const h=G0.us[0];if(!h.dead&&!h.go){h.ct=0;h.at=9;h.cd=Math.max(h.cd,.9);if(Math.abs(x-h.x)>8)h.f=x<h.x?-1:1}}(G0.rains=G0.rains||[]).push({x,y,t:-.25/* 토끼가 기를 모으는 동안 */,n:0,A:[...Array(46)].map(()=>{const a=R2(0,6.28),r=Math.sqrt(Math.random())*70;return[Math.cos(a)*r,Math.sin(a)*r*EY,R2(.3,1.6)]})});sfx('great');return 1}
 if(G0.cl>0)return 0;const q=near(x,y);if(q[2]>38){x=q[0];y=q[1]}G0.cl=CALLCD;for(let j=0;j<2;j++){const X=x+(j?13:-13),Y=y+(j?5:-4);G0.us.push({tmp:20,x:X,y:Y,rx:X,ry:Y,l:1,hp:45,mx:45,D:[2,5],ar:0,at:9,cd:0,f:1,eg:58,sp:58});fx('root',X,Y,.5)}sfx('thud');return 1}
function heroGo(x,y){const h=G0.us[0];if(h.dead)return;const q=near(x,y);if(q[2]>96){const s=96/q[2];x=q[0]+(x-q[0])*s;y=q[1]+(y-q[1])*s}/* 숲으로는 못 간다 */x=Math.max(20,Math.min(940,x));y=Math.max(30,Math.min(530,y));h.rx=x;h.ry=y;h.tg=null;h.go=1;h.hit=null;fx('flag',x,y,.7);sfx('put')}
/* ── 화면 크기: 도트 하나가 폰 점 몇 개(S)인지. 세로 360칸이라 720·1080·1440·4K에 딱 떨어진다.
   그림 도트는 크지만 자리는 폰 점 단위(1/ML)로 움직여서 뚝뚝 끊기지 않는다 ── */
let S=3,S0=3,CX=480,CY=272,VW=0,VH=0,ML=1,PIN=0,TX=0,TY=0;
function fit(){const d=devicePixelRatio||1,W=el.clientWidth*d,H=el.clientHeight*d,raw=Math.min(H/360,W/620),r=Math.max(1,Math.round(raw));S0=H/r>=325&&H/r<=436&&W/r>=590?r:raw;S=Math.max(S0,Math.min(S0*2.5,S));view()}
function view(){const d=devicePixelRatio||1,W=el.clientWidth*d,H=el.clientHeight*d,int=Math.abs(S-Math.round(S))<.01;if(int)S=Math.round(S);ML=PIN?1:Math.min(int?S:Math.ceil(S),Math.max(1,Math.floor(2700/(W/S))));VW=Math.ceil(W/S);VH=Math.ceil(H/S);const w=VW*ML,h=VH*ML;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}cv.style.width=VW*S/d+'px';cv.style.height=VH*S/d+'px';cv.style.imageRendering=int||PIN?'pixelated':'auto';
 const cl=(c,v,a,b)=>v>=b-a?(a+b)/2:Math.max(a+v/2,Math.min(b-v/2,c)),vw=VW/MK,vh=VH/MK,z=S>S0*1.02;CX=cl(CX,vw,z?0:480-vw/2,z?960:480+vw/2);CY=cl(CY,vh,z?0:272-vh/2,z?544:272+vh/2)}
const toW=(x,y)=>{const r=cv.getBoundingClientRect();return[((x-r.left)/r.width*VW-VW/2)/MK+CX,((y-r.top)/r.height*VH-VH/2)/MK+CY]},toS=(x,y)=>{const r=cv.getBoundingClientRect();return[r.left+((x-CX)*MK+VW/2)/VW*r.width,r.top+((y-CY)*MK+VH/2)/VH*r.height]};
/* ── 그리기: 규칙은 960×544, 그림은 그 2/3 (MK). 아래 도구에 넘기는 x,y는 규칙 자리, dx,dy는 도트 ── */
const snap=v=>Math.round(v*ML)/ML,base=()=>g.setTransform(ML,0,0,ML,Math.round(TX*ML),Math.round(TY*ML));let LIT=null;
function lit(){/* 맞았을 때 번쩍이는 하얀 그림 */if(LIT)return LIT;const c=document.createElement('canvas');c.width=IM.mini.width;c.height=IM.mini.height;const q=c.getContext('2d');q.drawImage(IM.mini,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(255,255,255,.7)';q.fillRect(0,0,c.width,c.height);return LIT=c}
/* ── 햇빛: 해는 왼쪽 위. 서 있는 것마다 모양 그대로 눕힌 긴 그림자, 구름 그림자, 햇살 줄기, 따뜻한 빛 ── */
const SUN=[.62,.30]/* tools/mini.py 의 SX,SY 와 같게 */,mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};let SHD=0,SL=null,SG=null,DRK=null,CLD=null;
function dark(){if(DRK)return DRK;const c=mkc(IM.mini.width,IM.mini.height),q=c.getContext('2d');q.drawImage(IM.mini,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#223e5c';q.fillRect(0,0,c.width,c.height);return DRK=c}
function shadows(L){/* 한 겹에 모아 그린 뒤 옅게 덮는다 (겹쳐도 더 어두워지지 않게) */if(!IM.mini.width)return;if(!SL){SL=mkc(1,1);SG=SL.getContext('2d')}if(SL.width!=VW||SL.height!=VH){SL.width=VW;SL.height=VH}SG.setTransform(1,0,0,1,0,0);SG.clearRect(0,0,VW,VH);SG.imageSmoothingEnabled=false;SHD=1;for(const o of L)o.f();SHD=0;g.setTransform(ML,0,0,ML,0,0);g.globalAlpha=.34;g.drawImage(SL,0,0);g.globalAlpha=1;base()}
function cloud(){if(CLD)return CLD;const c=mkc(330,150),q=c.getContext('2d');q.fillStyle='#1c3a60';for(const[x,y,a,b]of[[90,80,82,44],[165,62,88,50],[240,86,80,42],[150,100,110,38],[55,96,46,26]])for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(1-(j/(b+.5))**2)+Math.sin(j*.7+x)*3);q.fillRect(x-w,y+j,w*2,1)}return CLD=c}
let SLOW=0,FMS=16;/* 화면이 계속 느리면(1초에 38장 아래) 햇살·구름을 끈다. 그림자는 남긴다 */function sunGround(){if(SLOW)return;/* 땅과 숲에만: 흘러가는 구름 그림자와 햇살 줄기. 캐릭터는 이 위에 그려서 또렷하다 */g.setTransform(ML,0,0,ML,0,0);
 g.globalAlpha=.15;for(const[o,y,v]of[[0,40,7],[520,190,5]]){const X=((tm*v+o)%1200)-260-(CX-480)*MK+(VW-640)/2,Y=y-(CY-272)*MK;g.drawImage(cloud(),snap(X),snap(Y))}g.globalAlpha=1;
 g.globalCompositeOperation='overlay';for(let i=0;i<6;i++){const x=VW*(-.16+i*.17)+Math.sin(tm*.13+i*2)*10,w=VW*[.06,.1,.045,.085,.05,.06][i],l=VH*[1.15,1.05,.95,1.05,.8,.7][i],a=.26+.1*Math.sin(tm*.45+i*1.9),q=g.createLinearGradient(x,0,x+l*.75,l);q.addColorStop(0,`rgba(255,236,160,${a*1.4})`);q.addColorStop(.65,`rgba(255,232,160,${a*.7})`);q.addColorStop(1,'rgba(255,232,160,0)');g.fillStyle=q;g.beginPath();g.moveTo(x,0);g.lineTo(x+w,0);g.lineTo(x+w*1.5+l*.75,l);g.lineTo(x+l*.75,l);g.fill()}
 g.globalCompositeOperation='source-over';base()}
function sunlight(){if(SLOW)return;/* 다 그린 위에: 왼쪽 위는 따뜻하게, 오른쪽 아래는 서늘하게 */g.setTransform(ML,0,0,ML,0,0);let q=g.createLinearGradient(0,0,VW,VH);q.addColorStop(0,'#fffaea');q.addColorStop(.5,'#fdf8f0');q.addColorStop(1,'#d3dcf0');g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(0,0,VW,VH);
 g.globalCompositeOperation='soft-light';q=g.createRadialGradient(0,0,0,0,0,VW*.8);q.addColorStop(0,'rgba(255,214,110,.75)');q.addColorStop(.5,'rgba(255,206,120,.3)');q.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=q;g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over';base()}
function sp(n,x,y,f,fl,dx=0,dy=0,a){const q=MJ[n];if(!q||!IM.mini.width)return;if(SHD){if(n=='plot')return;/* 키 h인 점은 오른쪽으로 h×SUN[0], 아래로 h×SUN[1] */const h=-dy;SG.setTransform(f<0?-1:1,0,-SUN[0],-SUN[1],Math.round(TX+x*MK+dx+h*SUN[0]),Math.round(TY+y*MK+h*SUN[1]));SG.drawImage(dark(),q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);return}g.setTransform(f<0?-ML:ML,0,0,ML,Math.round((TX+x*MK+dx)*ML),Math.round((TY+y*MK+dy)*ML));if(a!=null)g.globalAlpha=a;g.drawImage(fl?lit():IM.mini,q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);g.globalAlpha=1;base()}
const bx=(x,y,w,h,c)=>{if(SHD)return;g.fillStyle=c;g.fillRect(snap(x),snap(y),w,h)},
 disc2=(x,y,a,b,c)=>{/* 도트로 채운 납작 원 */if(SHD)return;g.fillStyle=c;x=x*MK;y=y*MK;b=Math.max(1,Math.round(b));for(let j=-b;j<=b;j++){const w=Math.round(a*Math.sqrt(1-(j/(b+.5))**2));g.fillRect(snap(x-w),snap(y+j),w*2,1)}},
 ringP=(x,y,a,b,c,dash)=>{/* 도트로 그린 납작 고리 */if(SHD)return;g.fillStyle=c;x*=MK;y*=MK;const n=Math.ceil(5.2*Math.max(a,b));let u,v;for(let i=0;i<n;i++){const t=i/n*6.2832,X=Math.round(Math.cos(t)*a),Y=Math.round(Math.sin(t)*b);if(X===u&&Y===v)continue;u=X;v=Y;if(dash&&Math.floor(i/5+tm*3)%2)continue;g.fillRect(snap(x+X),snap(y+Y),1,1)}},
 shade=(x,y,r)=>{g.globalAlpha=.24;disc2(x,y,r,Math.max(1,r*.32),'#28304a');g.globalAlpha=1},
 bar=(x,y,dy,w,q,c)=>{const X=x*MK-w/2,Y=y*MK+dy;bx(X-1,Y-1,w+2,3,'#261822');bx(X,Y,w,1,'#6a3a3a');bx(X,Y,Math.max(1,Math.round(w*q)),1,c)},
 range=(x,y,R,c)=>{g.globalAlpha=.16;disc2(x,y,R*MK,R*MK*EY,c);g.globalAlpha=1;ringP(x,y,R*MK,R*MK*EY,c,1);ringP(x,y,R*MK-1,(R*MK-1)*EY,c,1)};
const DG={0:'757577',1:'262227',2:'617247',3:'617117',4:'557111',5:'747117',6:'347577',7:'711224',8:'757577',9:'757117','+':'027200','-':'007000'};DG[0]='75557';DG[1]='26227';DG[2]='71747';DG[3]='71717';DG[4]='55711';DG[5]='74717';DG[6]='74757';DG[7]='71122';DG[8]='75757';DG[9]='75717';DG['+']='02720';DG['-']='00700';
function num(s,x,y,dy,c,k=1){/* 도트 숫자 */s=String(s);const X0=x*MK-(s.length*4-1)*k/2,Y0=y*MK+dy;for(const[o,col]of[[1,'#261822'],[0,c]])for(let i=0;i<s.length;i++)for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(+DG[s[i]][r]&(4>>b)){const X=X0+(i*4+b)*k,Y=Y0+r*k;o?bx(X-1,Y-1,k+2,k+2,col):bx(X,Y,k,k,col)}}
function plotB(x,y,ok){sp('plot',x,y);if(ok){g.globalAlpha=.55+Math.sin(tm*4)*.35;ringP(x,y,23,13,'#fff0a0');g.globalAlpha=1}}
const BH=[12,15,18];
function twP(t){/* 몸과 머리를 따로 움직인다: 덩실(대기), 뛰어 찍기, 뱉기, 땅 흔들기, 껄껄 */plotB(t.x,t.y);const a=t.at,p=t.bt;let hx=0,hy=Math.sin(tm*2.6+t.i)>.2?1:0,by=0,f='n';if((tm+t.i*1.7)%3.3<.14)f='b';
 if(p<.2)by=-Math.round((1-p/.2)*30);else if(p<.32)hy=3;
 else if(t.k=='ch'&&a<.62){if(a<.14)hy=3,f='b';else if(a<.33){const q=(a-.14)/.19;by=-Math.round(Math.sin(Math.min(1,q)*3.14)*15);hy=-1;f='a'}else hy=a<.42?4:a<.52?-1:0,f='a'}
 else if(t.k=='ji'&&a<.5){if(a<.19)hx=-2*t.f,f='b';else hx=(a<.36?3:1)*t.f,hy=0,f='a'}
 else if(t.k=='ro'&&a<.62){if(a<.2)hy=3,f='b';else if(a<.33)hy=-3,f='a';else hx=Math.floor(a*30)%2?1:-1,f='a'}
 else if(t.k=='gr'&&a<.86){hy=Math.round(-Math.abs(Math.sin(a*14))*3);f='a'}
 shade(t.x,t.y,by<0?7:10);sp(`b_${t.k}${t.l-1}`,t.x,t.y,1,0,0,4+by);sp(`h_${t.k}_${f}`,t.x,t.y,1,0,hx,4+by-BH[t.l-1]+hy+1)}
function manP(u){shade(u.x,u.y,6);const w=u.at<.13?4:u.at<.36?5:u.mv?Math.floor(tm*9+(u.j||0))%4:0;if(u.tmp&&u.tmp<3&&Math.floor(tm*8)%2)return;sp(`man${u.l-1}_${w}`,u.x,u.y,u.f,u.fl,0,!u.mv&&w<4&&Math.sin(tm*4+(u.j||0)*2)>.5?1:0);if(u.hp<u.mx)bar(u.x,u.y,-26,10,u.hp/u.mx,'#7ae06a')}
const RF=(k,t)=>{/* 토끼 장면: 지난 시간(초) → 몇째 장. 끝났으면 -1 */const L=MINIT[k];t*=1000;for(let i=0;i<L.length;i++){if(t<L[i])return i;t-=L[i]}return-1};
function heroP(u){const x=u.x,y=u.y;if(u.dead){const d=HERO.rs-u.dead,i=RF('down',d);if(u.dead>1||Math.floor(tm*9)%2)sp('rb_down'+(i<0?7:i),x,y,u.f);num(Math.ceil(u.dead),x,y,-26,'#ffe08a');return}
 if(sel&&sel.t=='hero')ringP(x,y,13+Math.round(Math.sin(tm*6)),6,'#c0f8ff');ringP(x,y,11,5,'#ffd860');shade(x,y,8);let n='idle'+Math.floor(tm*8)%8;const c=u.ct!=null?RF('skill',u.ct):-1,s=u.at<.6?RF('shoot',u.at*1.5):-1;if(u.mv)n='run'+Math.floor(tm*15)%8;else if(c>=0)n='skill'+c;else if(s>=0)n='shoot'+s;sp('rb_'+n,x,y,u.f,u.fl);bar(x,y,-35,18,u.hp/u.mx,'#6ae0f0')}
function foeP(e){const m=EN[e.k],fly=m.fly?-10-Math.round(Math.sin(tm*4+e.ph)*2):0,hop=e.hop>0?-Math.round(Math.sin(e.hop/.22*3.14)*7):0,lu=e.at<.24?Math.round(Math.sin(e.at/.24*3.14)*5)*e.f:0,jo=e.dft>0&&Math.sin(tm*22+e.ph)>0?1:0/* 방심: 들썩들썩 웃는다 */;shade(e.x,e.y,m.r*.8);sp(e.k+'_'+(e.hold?0:Math.floor(tm*(m.sp>60?14:8)+e.ph)%4),e.x,e.y,e.f,e.fl,lu,fly+hop+jo);const T0=fly-Math.round(m.h*MK);if(e.hp<e.mx)bar(e.x,e.y,T0-3,m.big?26:12,e.hp/e.mx,'#ff5a4a');
 if(e.dft>0){const X=e.x*MK-3,Y=e.y*MK+T0-12-Math.round(Math.abs(Math.sin(tm*8+e.ph))*2);bx(X-1,Y,9,7,'#261822');bx(X,Y-1,7,9,'#261822');bx(X,Y,7,7,'#ffd84a');bx(X+1,Y+2,2,1,'#261822');bx(X+4,Y+2,2,1,'#261822');bx(X+2,Y+4,3,2,'#c83a28')}}
function fxG(f){/* 바닥 효과 */const q=f.t/f.D,x=f.x*MK,y=f.y*MK;if(f.k=='slam'){const r=f.R*MK*(.3+.7*Math.min(1,q*1.5));g.globalAlpha=1-q*q;ringP(f.x,f.y,r,r*EY,'#fff0b0');ringP(f.x,f.y,r-1,(r-1)*EY,'#ffb850');ringP(f.x,f.y,r*.72,r*.72*EY,'#b07a48',1);for(let i=0;i<10;i++){const a=i*.63,R=r*.9,h=Math.round(Math.sin(q*3.14)*9);bx(x+Math.cos(a)*R-1,y+Math.sin(a)*R*EY-h,3,3,i%2?'#e0b078':'#a87448')}g.globalAlpha=1}
 else if(f.k=='root'){const h=Math.round(Math.sin(Math.min(1,q)*3.14)*11);for(const[i,k]of[[-8,.7],[-4,1],[1,.8],[5,1],[8,.6]]){bx(x+i-1,y-h*k-1,4,h*k+2,'#261822');bx(x+i,y-h*k,2,h*k+1,'#8a5a3a')}}
 else if(f.k=='ring'||f.k=='flag'){const r=f.k=='flag'?12*(1-q)+3:f.R*MK*q;g.globalAlpha=1-q;ringP(f.x,f.y,r,r*.5,'#c0f8ff');g.globalAlpha=1}}
function fxT(f){/* 위에 뜨는 효과 */const q=f.t/f.D,x=f.x*MK,y=f.y*MK;if(f.k=='bless')for(let i=0;i<9;i++){const a=i*2.4,s=(q*1.4+i*.11)%1;if(s<q*1.4)bx(x+Math.cos(a)*(8+s*5),y+8-s*24+Math.sin(a)*4,i%3?1:2,i%3?1:2,i%2?'#ffe070':'#fffbe0')}
 else if(f.k=='hit'){const r=3+q*8;g.globalAlpha=1-q*q;for(let i=0;i<8;i++){const a=i*.785;bx(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,q<.5?2:1,q<.5?2:1,i%2?'#ffd040':'#ff6a3a')}if(q<.3)bx(x-3,y-3,6,6,'#fffbe0');g.globalAlpha=1}
 else if(f.k=='coin'||f.k=='minus'){g.globalAlpha=Math.min(1,(1-q)*2.5);num((f.k=='coin'?'+':'-')+f.n,f.x,f.y,-q*13,f.k=='coin'?'#b8f0ff':'#ff7a5a',f.k=='coin'?1:2);g.globalAlpha=1}}
function flagP(x,y,c){x*=MK;y*=MK;bx(x-1,y-16,3,17,'#261822');bx(x,y-15,1,15,'#d8b080');bx(x+1,y-16,9,7,'#261822');bx(x+1,y-15,8,5,c)}
function draw(){const Z=G0,sk=()=>Z.shk>0?Math.round(R2(-1.4,1.4)):0;TX=snap(VW/2-CX*MK)+sk();TY=snap(VH/2-CY*MK)+sk();g.setTransform(ML,0,0,ML,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#7ab05c';g.fillRect(0,0,VW,VH);base();if(IM.map.width)g.drawImage(IM.map,-MINI.map[0],-MINI.map[1]);sunGround();
 KRMAP.plot.forEach((p,i)=>{if(!twAt(i))plotB(p[0],p[1],KS.some(k=>Z.gold>=cost(k,0))&&!Z.over)});
 const s=sel;if(s&&s.t=='plot'&&pick){const p=KRMAP.plot[s.i];range(p[0],p[1],TW[pick].R,TWC1[pick])}if(s&&s.t=='tw')range(s.o.x,s.o.y,TW[s.o.k].R,TWC1[s.o.k]);
 for(const f of Z.fx)fxG(f);for(const r of Z.rains||[]){g.globalAlpha=.22*Math.max(0,Math.min(1,(r.t+.3)*3,(2.2-r.t)*2));disc2(r.x,r.y,49,49*EY,'#0a4a44');g.globalAlpha=1;ringP(r.x,r.y,49,49*EY,'#6ef0d6',1)}
 if(s&&s.t=='tw'&&s.o.k=='ro')flagP(s.o.rx,s.o.ry,'#e8483a');
 /* 서 있는 것: 발이 아래인 것이 앞 */
 const L=[{y:KRMAP.stone[1]+8,f(){sp('stone'+Math.min(3,Math.floor((1-Z.life/LIFE)*4)),KRMAP.stone[0],KRMAP.stone[1]+14,1,0,Z.hurt>0?Math.round(R2(-2,2)):0)}}];for(const t of Z.tw)L.push({y:t.y,f:()=>twP(t)});for(const u of Z.us)if(!u.dead||u.hero)L.push({y:u.y,f:()=>u.hero?heroP(u):manP(u)});for(const e of Z.es)L.push({y:e.y,f:()=>foeP(e)});L.sort((a,b)=>a.y-b.y);shadows(L);for(const o of L)o.f();
 const rot=(b,f)=>{g.save();g.translate(snap(b.x*MK),snap(b.y*MK));g.rotate(b.an||0);f();g.restore()},R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(const b of Z.sh){if(b.w>0)continue;if(b.k=='tal')rot(b,()=>{const w=Math.floor(tm*16)%2;R(-6,-3,12,7,'#261822');R(-5,-2,10,5,'#ffe07a');R(-3,w-1,2,2,'#d83a2c');R(0,-w,2,2,'#d83a2c');R(3,w-1,1,2,'#d83a2c')});else if(b.k=='joy'){disc2(b.x,b.y,4,4,'#c88a20');disc2(b.x,b.y,3,3,'#ffd84a');disc2(b.x-1,b.y-1,1,1,'#fffbe0');if(Math.random()<.5)Z.pt.push({x:b.x,y:b.y,vx:R2(-14,14),vy:R2(-20,0),t:.3,c:'#ffd84a'})}else rot(b,()=>{R(-8,-1,16,3,'#1e968c');R(-8,0,13,1,'#6ef0d6');R(5,-1,3,3,'#ecfffa')})}
 for(const r of Z.rains||[])for(const[a,b,t]of r.A){const q=(r.t-t)/.14;if(q<0)continue;const X=(r.x+a)*MK,Y=(r.y+b)*MK;if(q<1){const h=(1-q)*110;bx(X-1,Y-h-12,3,13,'#1e968c');bx(X,Y-h-12,1,12,'#6ef0d6');bx(X,Y-h-2,1,3,'#ecfffa')}else if(q<4.5){bx(X-1,Y-7,3,7,'#1e968c');bx(X,Y-8,1,7,'#6ef0d6');if(q<2){bx(X-4,Y,3,1,'#ecfffa');bx(X+2,Y,3,1,'#ecfffa')}}}
 for(const p of Z.pt)bx(p.x*MK,p.y*MK,p.t>.25?2:1,p.t>.25?2:1,p.c);sunlight();for(const f of Z.fx)fxT(f);
 if(aim&&mode){if(mode=='rally')flagP(aim[0],aim[1],sel&&ED(sel.o,aim[0],aim[1])<=TW.ro.R?'#e8483a':'#888');else range(aim[0],aim[1],mode=='rain'?74:26,mode=='rain'?'#6ef0d6':'#e8c070')}
 g.setTransform(1,0,0,1,0,0)}
/* 단추에 넣는 작은 그림 */
function icon(n,w,h,x,y,f){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),m=MJ[n];if(f)f(q);if(m)q.drawImage(IM.mini,m[0],m[1],m[2],m[3],x-m[4],y-m[5],m[2],m[3]);return c}
const tIcon=(c,k,l)=>{const q=c.getContext('2d'),w=icon(`h_${k}_n`,34,32,17,k=='gr'?30:31);q.clearRect(0,0,34,32);q.drawImage(w,0,0);for(let i=0;i<l;i++){q.fillStyle='#261822';q.fillRect(i*6,27,5,5);q.fillStyle='#ffd84a';q.fillRect(1+i*6,28,3,3)}};
const iRain=q=>{for(const[x,y]of[[5,2],[13,0],[20,4],[9,11],[17,13]]){q.fillStyle='#1e968c';q.fillRect(x-1,y,3,11);q.fillStyle='#6ef0d6';q.fillRect(x,y,1,9);q.fillStyle='#ecfffa';q.fillRect(x-1,y+9,3,2)}};
/* ── 단추 ── */
const $k=s=>el.querySelector(s);
const HTML=`<canvas id="krc"></canvas><div id="kru">
<div class="krt"><span class="krl"><i></i><b></b></span><span class="krg"><i></i><b></b></span><span class="krw"></span></div>
<div class="krr"><button data-k="spd" title="빠르게 (F)">1x</button><button data-k="pause" title="멈춤 (스페이스)"><i class="ps"></i></button></div>
<div class="krb"><button data-k="hero" title="토끼 고르기 (H)"><canvas width="26" height="26"></canvas><u></u><s></s></button><button data-k="rain" title="화살비 (1)"><canvas width="26" height="26"></canvas><s></s></button><button data-k="call" title="나무 병사 부르기 (2)"><canvas width="26" height="26"></canvas><s></s></button></div>
<button class="krn" title="다음 웨이브 (N)" aria-label="다음 웨이브"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg><i></i><b></b></button><div class="krm" hidden></div>
<div class="kre" hidden><div><b></b><em></em><p></p></div></div></div>`;
function hud(){const Z=G0;$k('.krl b').textContent=Z.life;$k('.krg b').textContent=Math.floor(Z.gold);$k('.krw').textContent=`${Z.w}/${WV.length}`;$k('[data-k=spd]').textContent=Z.spd+'x';$k('[data-k=pause]').classList.toggle('on',!!Z.pause);
 const h=Z.us[0],hb=$k('[data-k=hero]');hb.classList.toggle('on',!!sel&&sel.t=='hero');hb.classList.toggle('no',!!h.dead);hb.querySelector('u').style.width=h.hp/h.mx*100+'%';hb.querySelector('s').textContent=h.dead?Math.ceil(h.dead):'';
 for(const[k,v,m]of[['rain',Z.rn,RAINCD],['call',Z.cl,CALLCD]]){const b=$k(`[data-k=${k}]`);b.style.setProperty('--p',v/m*100+'%');b.classList.toggle('no',v>0);b.classList.toggle('on',mode==k);b.querySelector('s').textContent=v>0?Math.ceil(v):''}
 const n=$k('.krn'),N=Z.nx;n.hidden=!N||!!Z.over;if(N){const e=WAY[0],p=toS(e[0],0),r=el.getBoundingClientRect();n.style.left=Math.max(40,Math.min(r.width-40,p[0]))+'px';n.style.top=Math.max(34,p[1]+34)+'px';n.style.setProperty('--q',Z.w?1-N.t/N.T:1);n.classList.toggle('fst',!Z.w);n.querySelector('b').textContent=WV[Z.w].reduce((a,o)=>a+o[1],0)}menuPos()}
let mKey='';function menu(){const m=$k('.krm'),s=sel;const key=!s||s.t=='hero'||mode?'':s.t=='plot'?'p'+s.i:'t'+s.o.i+s.o.l;if(!key){m.hidden=true;mKey='';return}
 if(mKey!=key){mKey=key;m.hidden=false;m.innerHTML=(s.t=='plot'?KS.map((k,i)=>`<button class="q${i}" data-b="${k}"><canvas width="34" height="32"></canvas><b>${cost(k,0)}</b></button>`).join(''):`${s.o.l<3?`<button class="up" data-b="up"><canvas width="34" height="32"></canvas><b>${cost(s.o.k,s.o.l)}</b></button>`:''}${s.o.k=='ro'?'<button class="rl" data-b="rally" aria-label="병사 모이는 곳"><svg viewBox="0 0 20 20"><path d="M5 2v17M5 3h11l-3 4 3 4H5"/></svg></button>':''}<button class="sl" data-b="sell"><svg viewBox="0 0 20 20"><path d="M4 6h12l-1.500 12h-9zM7 6V3h6v3"/></svg><b>+${Math.floor(s.o.sp*SELL)}</b></button>`)+'<p hidden></p>';
  m.querySelectorAll('canvas').forEach(c=>{const k=c.parentNode.dataset.b;k=='up'?tIcon(c,s.o.k,s.o.l+1):tIcon(c,k,0)})}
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
function frame(ms){raf=requestAnimationFrame(frame);{const d=ms-last*1000;if(last&&d>0&&d<200){FMS+=(d-FMS)*.02;if(FMS>26&&G0.t>4)SLOW=1}}const dt=Math.min(.05,ms/1000-last||0);last=ms/1000;if(!G0.man)run(dt);bgmTick(dt)}
function run(dt){tm+=dt;if(!G0.pause){for(let i=0;i<G0.spd;i++)step(Math.min(dt,.034));fxStep(dt)}draw();hud()}
function open(){if(el)return;auto=0;el=document.createElement('div');el.id='kr';el.innerHTML=HTML;document.body.appendChild(el);cv=$k('#krc');g=cv.getContext('2d');const pm=()=>{for(const[k,...a]of[['hero','rb_idle0',26,26,12,34],['rain','',26,26,0,0,iRain],['call','man1_0',26,26,12,25]])$k(`[data-k=${k}] canvas`).getContext('2d').drawImage(icon(...a),0,0)};IM.mini.complete?pm():IM.mini.onload=pm;S=0;start();size();bind();addEventListener('resize',size);addEventListener('keydown',key,true);last=0;raf=requestAnimationFrame(frame)}
function close(win){cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('keydown',key,true);el.remove();el=null;PT.clear();auto=1;WREADY=0;const st=Q.MS().st;let from=null;
 if(win&&st>=(Q.S.m.wmx||1)&&st<WEND){/* 처음 깼으면 다음 판을 연다 (wideEnd와 같은 일) */Q.idleDay(1);Q.MS().farm=0;Q.S.m.wmx=Q.MS().st;NEWZ=wideJoin();from=wno(st)-1}
 Q.idleUnits();Q.setB(null);setMap();window.dispatchEvent(new Event('resize'));save();if(from!=null){showHub(from);if(NEWZ!=null){const t=NEWZ;NEWZ=null;setTimeout(()=>newZ(t),1700)}}else showHub()}
return{open,close,get S(){return G0},get on(){return!!el},get slow(){return[SLOW,FMS]},build,sell,rally,cast,heroGo,callWave,step,draw,hud,run,at,LEN,TW,EN,WV,cost,view:()=>({S,S0,VW,VH,ML,CX,CY}),toS}})();
if(window.__g)window.__g.kr=KR;
