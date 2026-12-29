/* ═════ 킹덤러쉬식 시험판 (1-4만, 2026-12-29) ═════
   장승이 기본, 지신(토끼)은 땅을 눌러 보내는 영웅. 옛 규칙(rule.js)과 완전히 따로 돈다.
   장승 여덟의 이름·설명·능력치: jangseung.json. 그림: tools/mini.py. 길과 터: tools/kr_map.py. 끄려면 KR_ON=0 */
import KRMAP from './kr_map.json';import KRMAP_PNG from './hub/kr_1_4.webp';import MINI_PNG from './hub/mini.png';import MINI from './mini.json';import JSD from './jangseung.json';import MINIT from './art/mini/myo/time.json';import TIGT from './art/mini/tiger/time.json';import OXT from './art/mini/ox/time.json';import DGT from './art/mini/dog/time.json';
const KR_ON=1;
const KR=(()=>{
const im=s=>{const i=new Image();i.src=s;return i},IM={map:im(KRMAP_PNG),mini:im(MINI_PNG)},MJ=MINI.f,MK=2/3/* 규칙 자리 → 도트 */,EY=.72/* 범위는 납작한 원 */,R2=(a,b)=>a+Math.random()*(b-a);
/* ── 표 ── */
/* 장승 여덟: 이름·설명·값·능력치는 모두 jangseung.json. lv(장승)=지금 단계의 능력치 */
const TW={},RU=JSD.rules,SELL=JSD.sellRate;for(const t of JSD.totems)TW[t.id]={...t,n:t.name,e:t.description,C:[t.installCost,...t.upgradeCost]};
const KS=JSD.totems.map(t=>t.id),LV=(k,l)=>TW[k].levels[l-1],lv=t=>LV(t.k,t.l),COL=k=>TW[k].color,kit=()=>G0.kit;
const EN={/* hp, sp 빠르기, ar 방어, D 때리는 힘, m 혼불, lf 새면 깎이는 목숨 */
 s:{n:'볏짚 도깨비',hp:48,sp:40,ar:0,D:[1,4],m:3,h:32,r:7},t:{n:'도깨비',hp:170,sp:33,ar:0,D:[4,8],m:8,h:44,r:9},h:{n:'솥뚜껑 도깨비',hp:195,sp:29,ar:.5,D:[5,9],m:11,h:46,r:10},
 f:{n:'여우',hp:80,sp:74,ar:0,D:[3,6],m:4,h:28,r:10},w:{n:'도깨비불',hp:95,sp:44,ar:0,D:[0,0],m:5,h:32,r:7,fly:1},b:{n:'큰 도깨비',hp:1900,sp:21,ar:.1,D:[18,30],m:50,h:80,r:14,lf:5,big:1}};
const WV=[/* 웨이브: [적, 수, 사이(초), 처음 기다림] */
 [['s',9,.95,0]],[['s',18,.55,0]],[['t',5,1.6,0],['s',16,.5,3]],[['f',15,.6,0]],[['t',11,1.1,0],['w',9,1,4]],[['h',8,1.6,0],['s',28,.36,3]],[['f',16,.5,0],['t',12,.95,4],['w',12,.8,8]],[['h',10,1.3,0],['t',15,.85,5],['s',26,.3,8],['b',2,6,14],['w',12,.7,20]]];
const GOLD0=330,LIFE=20,HERO={hp:220,D:[9,15],R:150,sp:112,cd:1,rs:15},
/* 광란의 윤무: 겨누지 않고 사방으로 쏜다. 화살은 곧게 날다가 처음 부딪힌 적만 맞힌다. v 빠르기, D 피해, 마지막 두 발은 v2·D2로 N마리까지 꿰뚫는다. R 둘레 안을 sp로 휘젓고 다닌다 */
WHIRL={cd:34,v:525,D:[18,25],R:150,sp:300,v2:850,D2:[44,60],N:5},
/* 호랑이: 사복검으로 앞쪽 여럿을 벤다(닿는 길이 W, 위아래 H, 한 번에 N마리). 도약베기: 뛰는 거리 R, 내려찍는 넓이 r */
TIGER={hp:300,D:[15,22],sp:135,cd:1.6,rs:15,W:104,H:32,N:3},LEAP={cd:24,R:460,r:130,D:[44,60]},
/* 소: 느리고 튼튼하다. 귀골봉으로 앞쪽 N마리를 치고 맨 앞 적은 stun초 기절. 모루 강타: 고른 지신의 공격력을 atk만큼 dur초 올린다 */
OX={hp:430,D:[30,42],sp:112,cd:2.5,rs:18,W:86,H:36,N:4,stun:.7},ANV={cd:30,atk:.6,dur:12},
/* 개: 길가에서 멀리 쏜다. 한 번에 다섯 발, D는 한 발 피해. 귀안개방: 고른 쪽으로 5초 동안 125발, 한 발이 N마리까지 꿰뚫는다. R 닿는 길이, w 줄 굵기, A 위아래로 겨눌 수 있는 각도 */
DOG={hp:200,D:[4,6],R:215,sp:125,cd:1.9,rs:15},GUN={cd:36,R:400,D:[3.2,4.8],N:3,w:17,A:.7},SPD=[1,2];
/* ── 길 ── */
const WAY=KRMAP.way,LANE=[-20,-10,0,10,20].map(o=>WAY.map((p,i)=>{const n=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},A=i?n(WAY[i-1],p):n(p,WAY[1]),B=i<WAY.length-1?n(p,WAY[i+1]):A;/* 꺾이는 곳은 두 방향을 더한 만큼 */return i&&i<WAY.length-1?[p[0]+(A[0]+B[0])*o,p[1]+(A[1]+B[1])*o]:[p[0]+A[0]*o,p[1]+A[1]*o]}));
const SEG=WAY.slice(1).map((p,i)=>Math.hypot(p[0]-WAY[i][0],p[1]-WAY[i][1])),LEN=SEG.reduce((a,b)=>a+b,0);
function at(l,d){let i=0;while(i<SEG.length-1&&d>SEG[i])d-=SEG[i++];const q=Math.max(0,d/SEG[i]),a=LANE[l][i],b=LANE[l][i+1];return[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]}
function near(x,y){/* 길 가운데 줄에서 가장 가까운 점 */let r=null,m=1e9;for(let i=1;i<WAY.length;i++){const a=WAY[i-1],b=WAY[i],dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy))),X=a[0]+dx*q,Y=a[1]+dy*q,d=Math.hypot(x-X,y-Y);if(d<m){m=d;r=[X,Y,d]}}return r}
const ED=(a,x,y)=>Math.hypot(a.x-x,(a.y-y)/EY),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* ── 상태 ── */
let G0=null/* 이번 판 */,el=null,cv=null,g=null,raf=0,last=0,sel=null/* {t:'plot'|'tw'|'hero'} */,pick=null,mode=null/* 'leap'|'anv'|'gun'|'call'|'rally' */,aim=null,hov=-1,tm=0,sig='',HI=0/* 마지막에 고른 지신: 0 토끼 1 호랑이 2 소 3 개 */;
const fresh=()=>({t:0,gold:GOLD0,life:LIFE,w:0,nx:null,q:[],es:[],tw:[],us:[],sh:[],fx:[],pt:[],rn:0,cl:0,ln:0,av:0,gn:0,spd:1,pause:0,over:0,shk:0,kills:0,burnt:0,kit:KIT&&JSD.pick.on?KIT.slice(0,JSD.pick.count):KS.slice()/* 이 판에 가져온 장승. 셋 고르기를 켜면 KIT만 */});let KIT=null;
/* 지신마다: 규칙, 방어, 막으러 나가는 거리(토끼는 길가에 서면 안 막고 쏘기만 한다), 처음 자리 */
const HS={rb:[HERO,.1,32,198,372],tg:[TIGER,.2,54,258,372],ox:[OX,.3,54,276,290],dg:[DOG,.1,32,276,215]},HN=['rb','tg','ox','dg'],HB=['hero','hero1','hero2','hero3'];
function mkHero(w){const[h,ar,eg,x,y]=HS[w];return{hero:1,who:w,K:h,mel:w=='tg'||w=='ox',rs:h.rs,x,y,rx:x,ry:y,hp:h.hp,mx:h.hp,D:h.D,ar,cd:0,at:9,f:1,eg,sp:h.sp}}
const fx=(k,x,y,D,m)=>G0.fx.push({k,x,y,t:0,D,...m}),dust=(x,y,n,c,v=60)=>{for(let i=0;i<n;i++)G0.pt.push({x:x+R2(-6,6),y:y+R2(-3,3),vx:R2(-v,v),vy:R2(-v*1.1,-8),t:R2(.25,.6),c:c[Math.random()*c.length|0]})};
/* 땅 솟기: 넓이 R 안의 바닥을 2도트 조각으로 떠서 저마다 다른 때에 튀어 올린다. den 촘촘함, H 가운데 높이(도트) */
let MPX=null;function quake(x,y,R,den,H){if(!MPX){if(!IM.map.width)return;const c=document.createElement('canvas');c.width=IM.map.width;c.height=IM.map.height;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(IM.map,0,0);MPX=q.getImageData(0,0,c.width,c.height)}
 const C=[],X=Math.round(x*MK),Y=Math.round(y*MK),r=R*MK,W=MPX.width,p=MPX.data,k=(q,m)=>`rgb(${Math.min(255,p[q]*m)|0},${Math.min(255,p[q+1]*m)|0},${Math.min(255,p[q+2]*m)|0})`;if(SLOW)den*=.5;
 const PL=KRMAP.plot.map(p=>[p[0]*MK,p[1]*MK]);for(let j=-Math.ceil(r*EY/2);j<=r*EY/2;j++)for(let i=-Math.ceil(r/2);i<=r/2;i++){const d=Math.hypot(i*2,j*2/EY)/r;if(d>1||Math.random()>den*(1.25-d))continue;const a=X+i*2,b=Y+j*2;if(PL.some(p=>Math.abs(a-p[0])<24&&Math.abs(b-p[1])<14))continue;const q=((b+MINI.map[1])*W+a+MINI.map[0])*4;if(q<0||a+MINI.map[0]<0||a+MINI.map[0]>=W||q>=p.length)continue;{/* 흙길과 풀밭만. 나무·꽃·돌은 그대로 둔다 */const R=p[q],G=p[q+1],B=p[q+2],road=R>150&&R>G+22&&G>B+22&&G>105,grass=G>R+14&&G>B+22&&G>104&&R>55;if(!road&&!grass)continue}C.push({x:a,y:b,w:d*.1+Math.random()*.13,l:R2(.26,.46),h:H*(1.1-d*.75)*R2(.45,1.1),c:k(q,1.17),s:k(q,.74),k:k(q,.66)})}
 fx('quake',x,y,.72,{C})}
/* ── 때리기 ── */
const res=(e)=>EN[e.k].big;
function cc(e,k,d){/* 기절(stn)·석화(pet). 우두머리는 짧게, 풀린 뒤 잠깐은 다시 안 걸리고 걸릴수록 그 시간이 길어진다 */if(e.dead||e.ci>0)return 0;if(res(e))d*=RU.bossCc;e.cn=(e.cn||0)+1;e[k]=d;e.c0=0;e.ci=d+Math.min(RU.ccMax,RU.ccGap+RU.ccGrow*(e.cn-1));return 1}
const held=e=>e.stn>0||e.pet>0;
function ignite(e,b,gen){/* 불은 더 센 것으로 갈아 붙고, 겹쳐 붙지 않는다 */if(e.dead)return;const o=e.bn;if(o&&o.dps>b.burn){o.t=Math.max(o.t,b.duration);return}e.bn={t:b.duration,dps:b.burn,b,gen:o?Math.min(o.gen,gen):gen,tk:.5}}
function die(e){const S=G0,m=EN[e.k];e.dead=1;let g=m.m;S.kills++;
 /* 혼넋잔치: 여러 할아버지가 겹쳐도 가장 큰 것 하나만 */let b=null;for(const t of S.tw)if(t.k=='gr'&&ED(t,e.x,e.y)<=lv(t).range&&(!b||lv(t).souls>lv(b).souls))b=t;
 S.gold+=g;fx('coin',e.x,e.y-m.h,.8,{n:g});if(b){const x=g*lv(b).souls;S.gold+=x;S.extra=(S.extra||0)+x;if(b.at>.95)b.at=0;/* 웃는 중이면 처음부터 다시 웃지 않는다 */S.sh.push({k:'soul',x:e.x,y:e.y-m.h*.5,to:b,v:240});if(x>=1)fx('coin',e.x+16,e.y-m.h-10,.9,{n:Math.round(x),c:'#ffe070'})}
 /* 귀화전염: 옮겨 갈 때마다 gen이 오르고 burnGen에서 멈춘다 */if(e.bn&&e.bn.t>0){const q=e.bn.b,n=e.bn.gen;if(n<RU.burnGen){if(q.explode[1]){fx('boom',e.x,e.y-8,.4,{R:q.spreadRange});sfx('burst');for(const o of S.es)if(!o.dead&&ED(e,o.x,o.y)<=q.spreadRange)hit(o,R2(...q.explode),1)}
  if(q.spread){fx('jump',e.x,e.y-m.h*.4,.5);S.es.filter(o=>!o.dead&&!(o.bn&&o.bn.t>0)&&ED(e,o.x,o.y)<=q.spreadRange).sort((a,b)=>ED(e,a.x,a.y)-ED(e,b.x,b.y)).slice(0,q.spread).forEach(o=>{S.burnt++;S.sh.push({k:'seed',x:e.x,y:e.y-12,e:o,v:260,bn:q,gen:n+1,big:1})})}}}
 dust(e.x,e.y-m.h*.4,m.big?26:9,e.pet>0?['#b8b4b0','#8a8684','#e0dcd8']:['#f0e0b0','#8a6a40','#ffffff'],m.big?120:70);sfx(m.big?'boom2':'pop')}
function hit(e,a,mg,q){/* mg: 방어력을 뚫는다. q: 조용히(불) */if(e.dead)return;a*=1-(mg?0:EN[e.k].ar);if(e.pet>0&&e.pv)a*=1+e.pv;e.hp-=a;if(!q)e.fl=.1;if(e.hp<=0)die(e)}
const hurtU=(u,a)=>{if(u.dead||u.lp)return;/* 뛰는 중엔 안 맞는다 */u.hp-=a*(1-u.ar);u.fl=.1;u.idl=0;if(u.hp<=0){u.wh=null;u.an=null;u.gn=null;u.bf=0;u.dead=u.hero||u.tw?u.rs:99;u.tg=null;u.hp=0;dust(u.x,u.y-10,10,u.hero?['#fff','#9ad','#c44']:['#a87040','#5a3820','#d8a860']);if(u.hero){sfx('leak');if(sel&&sel.t=='hero'&&G0.us[sel.i]==u)sel=null}}};
/* ── 장승 ── */
const twAt=i=>G0.tw.find(t=>t.i==i),cost=(k,l)=>TW[k].C[l];
function build(i,k){const p=KRMAP.plot[i],t=twAt(i);if(t){const c=cost(t.k,t.l);if(!c||G0.gold<c){sfx('fail');return 0}G0.gold-=c;t.sp+=c;t.l++;t.bt=0;if(t.k=='ro')for(const u of G0.us)if(u.tw==t){setMan(u,t);u.hp=u.mx}}
 else{const c=cost(k,0);if(G0.gold<c){sfx('fail');return 0}G0.gold-=c;const n={i,k,x:p[0],y:p[1],l:1,cd:.5,at:9,bt:0,sp:c,f:1};G0.tw.push(n);if(k=='ro'){const q=near(p[0],p[1]);n.rx=q[0];n.ry=q[1];for(let j=0;j<3;j++){const u={tw:n,j,x:n.x,y:n.y+4,at:9,cd:0,f:1,eg:62,sp:58};setMan(u,n);u.hp=u.mx;G0.us.push(u)}rally(n,q[0],q[1]);n.at=0;n.ar=1}}
 sfx('thud');setTimeout(()=>G0&&dust(p[0],p[1],16,['#d8c8a8','#8a7050','#fff'],80),180);return 1}
function setMan(u,t){const k=lv(t);u.l=t.l;u.mx=k.hp;u.D=k.damage;u.ar=k.armor;u.pi=k.pierce;u.rs=k.cooldown}
function rally(t,x,y){const q=near(x,y);if(ED(t,x,y)>lv(t).range)return 0;/* 길에서 너무 멀면 길 위로 당긴다 */if(q[2]>34){x=q[0];y=q[1]}t.rx=x;t.ry=y;for(const u of G0.us)if(u.tw==t){const o=[[-15,-7],[15,-3],[0,12]][u.j];u.rx=x+o[0];u.ry=y+o[1];u.tg=null}return 1}
function sell(t){spit(t);G0.gold+=Math.floor(t.sp*SELL);G0.tw=G0.tw.filter(o=>o!=t);G0.us=G0.us.filter(u=>u.tw!=t);G0.sh=G0.sh.filter(b=>b.to!=t);dust(t.x,t.y-16,18,['#d8c8a8','#8a7050','#c08040'],80);sfx('coin')}
/* 공격 장면 12장의 시간(천분의 초)과 때리는 순간(초). 쉬는 시간이 장면보다 짧으면 장면도 그만큼 빨리 돈다 */
const TT={ch:[60,70,45,60,70,45,90,70,70,70,80,80],ji:[45,45,45,75,60,50,50,55,50,50,50,50],ro:[70,70,70,90,110,90,90,90,80,70,70,70],gr:[70,80,70,80,110,70,110,70,110,80,90,80],bs:[80,80,80,110,140,100,90,80,60,60,60,60],mb:[60,60],bm:[70,70,70,90,120,90,80,70,60,60,60,60],ms:[80,80,80,90,130,120,110,90,80,70,70,70]},
HITT={ch:.35,ji:.22,ro:.3,gr:.3,bs:.35,mb:.14,bm:.3,ms:.33},TSUM=k=>TT[k].reduce((a,b)=>a+b,0)/1000;
const HEAD={bs:[[-9,-41],[-8,-47],[-7,-53]],bm:[[0,-58],[0,-63],[0,-70]]}/* 눈·불꽃이 나오는 자리 (발에서 도트) */,hd=(t,k)=>{const q=HEAD[t.k][t.l-1];return[t.x+q[0]*(t.f||1)/MK,t.y+(q[1]+3)/MK]};
/* 먹보: 삼킨 적은 G0.es에서 빠져 t.eat에 들어 있다(아무도 못 때림). 빨아들임 MI초 → hold초 우물우물 → 벌림 MB초 → 날아가 떨어짐 MO초 */
const MI=.55,MB=.14,MO=.42,mawY=t=>t.y-[36,42,48][t.l-1];
function spit(t){/* 뱉기 전에 장승을 거두면 바로 내려놓는다 */if(!t.eat)return;for(const o of t.eat.L)land(o.e);t.eat=null}
function land(e){const p=at(e.l,e.d=e.to);e.x=p[0];e.y=p[1];e.pg=RU.pullGap;e.at=9;e.f=-1;G0.es.push(e)}
function eatStep(t,dt){const m=t.eat,a=m.t;m.t+=dt;const T1=MI+m.hold,T2=T1+MB,on=v=>a<v&&m.t>=v;
 if(on(MI)){G0.shk=Math.max(G0.shk,.09);sfx('thud');fx('chomp',t.x,mawY(t),.3);dust(t.x,mawY(t),8,['#ffe5ad','#f76b43','#832132'],70)}
 if(m.t>MI&&m.t<T1&&Math.floor(a/.32)!=Math.floor(m.t/.32))dust(t.x+R2(-14,14),t.y-28,2,['#d8f0a0','#a8d060'],30);
 if(on(T2)){sfx('put');for(const o of m.L){const p=at(o.e.l,o.e.to);o.X=p[0];o.Y=p[1]}dust(t.x,mawY(t),14,['#d8f0a0','#a8d060','#f0ffd0'],110)}
 if(m.t>=T2+MO){for(const o of m.L){land(o.e);dust(o.e.x,o.e.y+3,8,['#c08a58','#e0b078','#d8f0a0'],60)}sfx('thud');t.eat=null}}
/* 삼킨 적이 지금 보일 자리(제자리에서 팽이처럼 돈다: 들어갈 때 두 바퀴 반, 나올 때 두 바퀴 돌고 똑바로 선다): [x,y,크기,돌기] 또는 null(뱃속) */
function eatP(t,o,T=t.eat.t){const m={t:T,hold:t.eat.hold},T2=MI+m.hold+MB,mx=t.x,my=mawY(t)+10;if(m.t<MI){const q=Math.max(0,Math.min(1,m.t/(MI*.92))),k=q*q;return[o.x+(mx-o.x)*k,o.y+(my-o.y)*k-Math.sin(k*3.14)*16,1-.55*k,(q*.4+k*.6)*15.7*(o.i%2?-1:1)]}
 if(m.t<T2)return null;const q=Math.min(1,(m.t-T2)/MO);return[mx+(o.X-mx)*q,my+(o.Y-my)*q-Math.sin(q*3.14)*46,.45+.55*Math.min(1,q*1.8),(1-q)*-12.57*(o.i%2?-1:1)]}
/* 먹보 그림 번호 */
function mawN(t){const m=t.eat;if(!m)return t.wt!=null?8:t.eb>0?(t.eb>.1?18:19):-1;if(m.t<MI)return 9+Math.floor(m.t*18)%2;const a=m.t-MI;if(a<.07)return 11;if(a<.15)return 12;if(a<m.hold)return 13+[0,1,2,1][Math.floor(a*7)%4];if(a<m.hold+MB)return 16;return a<m.hold+MB+.24?17:18}
function twStep(t,dt){const k=lv(t),S=G0;if(t.eat){eatStep(t,dt);if(!t.eat)t.eb=.2}else t.eb=Math.max(0,(t.eb||0)-dt);t.at+=dt*(t.ar||1);t.cd-=dt;t.bt+=dt;if(t.wt!=null&&(t.wt-=dt)<=0){t.wt=null;t.go()}
 if(t.k=='ro'||t.k=='gr'||t.cd>0||t.bt<.3)return;
 const inR=(e,p=0)=>!e.dead&&e.d>70&&ED(t,e.x,e.y)<=k.range+p,far=L=>L.length?L.reduce((a,b)=>b.d>a.d?b:a):null,fire=(f,go)=>{t.cd=k.cooldown;t.ar=Math.max(1,TSUM(t.k)/(k.cooldown*.95));t.at=0;t.f=f;t.wt=HITT[t.k]/t.ar;t.go=go};
 if(t.k=='ms'){/* 신내림: 효과는 늘 켜져 있고, 지신이 있으면 때때로 방울을 흔든다 */if(S.us.some(u=>u.hero&&!u.dead&&ED(t,u.x,u.y)<=k.range))fire(1,()=>{for(const u of S.us)if(u.hero&&!u.dead&&ED(t,u.x,u.y)<=k.range){fx('bless',u.x,u.y-26,.8);}sfx('charge')});return}
 if(t.k=='ch'){if(!S.es.some(e=>inR(e)&&!EN[e.k].fly))return;fire(1,()=>{quake(t.x,t.y+4,k.range*.8,.2,7);S.shk=.16;sfx('thud');for(const e of S.es)if(inR(e,6)&&!EN[e.k].fly){hit(e,R2(...k.damage));e.hop=.22;if(k.stun)cc(e,'stn',k.stun)}});return}
 if(t.k=='ji'){const e=far(S.es.filter(e=>inR(e)));if(!e)return;fire(e.x<t.x?-1:1,()=>{for(let i=0;i<k.shots;i++){const e=far(S.es.filter(e=>inR(e,12)));if(e)S.sh.push({k:'tal',x:t.x+31*t.f,y:t.y-35,e,v:430,a:R2(...k.damage),w:i*.11,re:t})}sfx('put')});return}
 if(t.k=='bs'){/* 굳어라: 이미 굳었거나 방금 풀린 적은 건너뛴다. 센 적부터 */const pk=()=>S.es.filter(e=>inR(e,4)&&!(e.ci>0)).sort((a,b)=>b.hp-a.hp||b.d-a.d).slice(0,k.targetCount),L=pk();if(!L.length)return;fire(L[0].x>t.x?-1:1,()=>{const[x,y]=hd(t);for(const e of pk())if(cc(e,'pet',k.duration)){e.pv=k.vulnerable;fx('gaze',x,y,.32,{e})}sfx('charge')});return}
 if(t.k=='mb'){/* 꿀꺽퉤: 앞을 지나간 적을 삼켰다가 걸어온 길 뒤쪽에 뱉는다 */const nd=t.nd??=nearD(t.x,t.y),pk=()=>S.es.filter(e=>inR(e)&&!res(e)&&!(e.pg>0)&&(e.pn||0)<RU.pullMax&&!e.hold&&e.d>nd+12).sort((a,b)=>b.d-a.d).slice(0,k.targetCount),L=pk();if(!L.length)return;fire(L[0].x>t.x?-1:1,()=>{const L=pk();if(!L.length){t.cd=.5;return}
   t.eat={t:0,hold:k.hold,L:L.map((e,i)=>({e,x:e.x,y:e.y,i}))};for(const e of L){e.pn=(e.pn||0)+1;e.to=Math.max(75,e.d-k.pull);e.hold=!1;for(const u of S.us)if(u.tg==e)u.tg=null}S.es=S.es.filter(e=>!L.includes(e));sfx('swd')});return}
 if(t.k=='bm'){/* 귀화전염: 아직 불이 안 붙은 적부터 */const pk=()=>{const L=S.es.filter(e=>inR(e,4)),N=L.filter(e=>!(e.bn&&e.bn.t>0)&&!S.sh.some(b=>b.k=='seed'&&b.e==e));return far(N)||(L.length?L.reduce((a,b)=>(b.bn?b.bn.t:0)<(a.bn?a.bn.t:0)?b:a):null)},e=pk();if(!e)return;fire(1,()=>{const e=pk();if(e){const[x,y]=hd(t);S.sh.push({k:'seed',x,y,e,v:250,bn:k,gen:0,big:1});sfx('charge')}})}}
function nearD(x,y){/* 장승 앞을 지나는 때의 길 거리 */let b=0,m=1e9;for(let d=0;d<=LEN;d+=6){const p=at(2,d),q=ED({x,y},p[0],p[1])/* 범위와 같은 납작한 거리 */;if(q<m){m=q;b=d}}return b}
/* ── 병사와 영웅 ── */
const CAST=.6;/* 기술 앞에 붙는 시전 신호(초). 셋 다 같다 */
/* 지신은 길로만 다닌다. WALK: 길 가운데에서 벗어날 수 있는 거리. 호랑이는 길 위, 토끼는 길가 풀밭까지. DASH: 가라고 했을 때 달리는 배수 */
const WALK={rb:56,tg:24,ox:24,dg:56},DASH=1.5;
function road(x,y){/* 길 가운데 줄에서 가장 가까운 곳: 걸어온 거리 d, 옆으로 벗어난 만큼 o(왼쪽 −, 오른쪽 +), 그 점 X,Y */let b=null,m=1e9,D=0;for(let i=1;i<WAY.length;i++){const a=WAY[i-1],L=SEG[i-1],ux=(WAY[i][0]-a[0])/L,uy=(WAY[i][1]-a[1])/L,q=Math.max(0,Math.min(L,(x-a[0])*ux+(y-a[1])*uy)),X=a[0]+ux*q,Y=a[1]+uy*q,w=Math.hypot(x-X,y-Y);if(w<m){m=w;b={d:D+q,o:(x-X)*-uy+(y-Y)*ux,X,Y,w}}D+=L}return b}
function onRoad(x,y,W){let q=road(x,y);if(W>30&&KRMAP.plot.some(p=>Math.abs(x-p[0])<36&&Math.abs(y-p[1])<26))W=28;/* 장승 터는 비켜 선다 */const k=q.w>W?W/q.w:1;return[Math.max(20,Math.min(940,q.X+(x-q.X)*k)),Math.max(34,Math.min(530,q.Y+(y-q.Y)*k))]}
function route(u,x,y){/* 지금 자리에서 (x,y)까지 길을 따라가는 꺾임 자리들 */const A=road(u.x,u.y),B=road(x,y),P=[];let D=0;const c=v=>Math.max(-22,Math.min(22,v));for(let i=1;i<WAY.length-1;i++){D+=SEG[i-1];if(D>Math.min(A.d,B.d)+4&&D<Math.max(A.d,B.d)-4){const t=(D-A.d)/(B.d-A.d),o=c(A.o)+(c(B.o)-c(A.o))*t,p=WAY[i],n=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[-(b[1]-a[1])/l,(b[0]-a[0])/l]},M=n(WAY[i-1],p),N=n(p,WAY[i+1]);P.push([D,p[0]+(M[0]+N[0])*o,p[1]+(M[1]+N[1])*o])}}if(A.d>B.d)P.reverse();const R=P.map(p=>[p[1],p[2]]);if(A.w>40)R.unshift([A.X+(u.x-A.X)*22/A.w,A.Y+(u.y-A.Y)*22/A.w]);R.push([x,y]);return R}
/* 토끼 광란의 윤무: 그림에 적힌 때마다 그 자리에서 그 방향으로 한 발씩 */
/* 도는 구간(그림 0.6~2.6초)을 두 배로 빨리, 두 번 되풀이한다: 2초에 여덟 바퀴. 화살도 두 번 나간다 */
const whirlTau=t=>t<.6||t>=2.6?t:.6+(t-.6)*2%2,WB=(()=>{const B=MINIT.bolts,S=B.filter(b=>b[6]!=56);return[...[0,1].flatMap(k=>S.map(b=>[.6+(b[0]-.6)/2+k,...b.slice(1)])),...B.filter(b=>b[6]==56)]})();
function whirlStep(u,dt){const w=u.wh;w.t+=dt;
 if(w.t>.6&&w.t<2.6){/* 처음 자리 둘레 R 안에서 아무 데로나 미끄러지듯 옮겨 다닌다. 끝나면 제자리로 걸어 돌아간다 */
  if(!w.to||Math.hypot(w.to[0]-u.x,w.to[1]-u.y)<8){let q;for(let i=0;i<12;i++){const a=R2(0,6.283),d=R2(.45,1)*WHIRL.R;q=roadside(u.rx+Math.cos(a)*d,u.ry+Math.sin(a)*d*EY);if(Math.hypot(q[0]-u.x,q[1]-u.y)>70)break}w.to=q}
  const dx=w.to[0]-u.x,dy=w.to[1]-u.y,d=Math.hypot(dx,dy)||1,v=Math.min(d,WHIRL.sp*dt);u.x+=dx/d*v;u.y+=dy/d*v;if(Math.random()<dt*30)dust(u.x,u.y+4,1,['#e0c090','#c8a070','#f4e4c0'],40)}
 for(;w.i<WB.length&&WB[w.i][0]<=w.t;w.i++){const[,x,y,a,b,k,n]=WB[w.i],L=n==56,v=L?WHIRL.v2:WHIRL.v*k;G0.sh.push({k:'wild',x:u.x+x*u.f/MK,y:u.y+y/MK,z:-y/MK,vx:a*u.f*v,vy:b*v,f:u.f,n,a:R2(...(L?WHIRL.D2:WHIRL.D))*(1+(u.ab||0)),N:L?WHIRL.N:1,H:[]});if(L||w.i%4==0)sfx('put')}
 if(w.t>=3.23){u.wh=null;u.cd=.3}}
/* 아무 데나 날아가는 화살: 발밑 자리(y+z)가 적과 겹치면 맞는다 */
function wildStep(b,dt){for(let i=0;i<2&&!b.end;i++){b.x+=b.vx*dt/2;b.y+=b.vy*dt/2;for(const e of G0.es)if(!e.dead&&e.d>30&&!b.H.includes(e)&&Math.abs(b.x-e.x)<EN[e.k].r+7&&Math.abs(b.y+b.z-e.y)<14){b.H.push(e);hit(e,b.a*(held(e)?RU.shatter:1));fx('hit',b.x,b.y,.22);if(b.H.length>=b.N){b.end=1;break}}}
 if(b.x<-60||b.x>1020||b.y<-60||b.y>620)b.end=1}
/* 호랑이 사복검: 앞쪽으로 칼이 닿는 곳까지, 노린 적 먼저 */
const WSP=1.25,/* 소 내려찍기: 그림보다 OXS배 빠르게. 1.36/OXS초에 땅에 닿는다 */OXS=1.15,OXAT=2.12/OXS,swT=u=>u.who=='ox'?OXAT:1.06/WSP,swH=u=>u.who=='ox'?1.36/OXS:.7/WSP;
function whipHit(u){const K=u.K,L=G0.es.filter(o=>!o.dead&&o.d>70&&(o.x-u.x)*u.f>-10&&Math.abs(o.x-u.x)<K.W&&Math.abs(o.y-u.y)<K.H).sort((a,b)=>(b==u.ht)-(a==u.ht)||b.d-a.d).slice(0,K.N);for(const o of L){hit(o,u.ha*(held(o)?RU.shatter:1));fx('hit',o.x,o.y-EN[o.k].h*.4,.25)}if(u.who=='ox'){if(L[0]){cc(L[0],'stn',K.stun);}G0.shk=Math.max(G0.shk||0,.1);quake(u.x+57*u.f,u.y+2,50,.5,9);dust(u.x+57*u.f,u.y+2,10,['#ffd27a','#ff9a4a','#c08a58'],110);for(const o of L)o.hop=.2;sfx('thud')}else sfx('swd')}
/* 호랑이 도약베기: 0.35초 웅크림 → 난다(멀수록 오래, 높이) → 내려찍기 → 추스름. tau는 그림 시트의 시간 */
const roadside=(x,y)=>{/* 숲으로는 못 간다 */const q=near(x,y);if(q[2]>96){const s=96/q[2];x=q[0]+(x-q[0])*s;y=q[1]+(y-q[1])*s}return[Math.max(20,Math.min(940,x)),Math.max(30,Math.min(530,y))]};
function leapTo(u,x,y){/* 뛸 수 있는 거리 안으로 당긴 내려찍을 자리 */const d=ED(u,x,y);if(d>LEAP.R){const k=LEAP.R/d;x=u.x+(x-u.x)*k;y=u.y+(y-u.y)*k}return onRoad(x,y,WALK.tg)}
/* 그림에 든 높이(66) 말고 더 띄울 높이. 위쪽 길에서는 머리가 화면 밖으로 안 나가게 도로 내린다 */
const leapH=(p,q,y)=>{const w=Math.sin(q*3.1416);const b=66*Math.min(1,w*1.4);return Math.min(p.H*w,Math.max(-b,y*MK+TY-b-48))};
const leapTau=p=>p.t<.35?p.t:p.t<.35+p.A?.35+(p.t-.35)/p.A*.41:.76+p.t-.35-p.A;
function leapStep(u,dt){const p=u.lp,a=leapTau(p);p.t+=dt;const T=leapTau(p);p.q=Math.max(0,Math.min(1,(T-.32)/.44));u.x=p.x0+(p.x1-p.x0)*p.q;u.y=p.y0+(p.y1-p.y0)*p.q;p.h=leapH(p,p.q,u.y);
 if(a<.35&&T>=.35){quake(p.x0,p.y0,52,.45,8);dust(p.x0,p.y0+3,16,['#c08a58','#e0b078','#fff0d0'],110);sfx('swd')}
 if(a<.76&&T>=.76){G0.shk=.24;sfx('thud');sfx('great');quake(p.X,p.Y,LEAP.r,.42,16);dust(p.X,p.Y+3,30,['#c08a58','#e0b078','#8a5c38','#ffd27a'],170);for(const e of G0.es)if(!e.dead&&ED(e,p.X,p.Y)<=LEAP.r){e.hop=.22;hit(e,R2(...LEAP.D)*(1+(u.ab||0))*(held(e)?RU.shatter:1))}}
 if(T>=1.34){u.lp=null;u.at=9;u.cd=.2}}
/* 토끼 쌍쇠뇌: 한 번에 당근 화살 두 발, 피해는 반씩. ASP: 공격 장면 빠르기, 때는 그림의 7·16번째 장, 자리는 그 장의 쇠뇌 끝 */
const shoot=(u,e,a,hs)=>u.who=='dg'?gunB(u,a,hs):bolts(u,e,a,hs),ASP=1.27,bolts=(u,e,a,hs)=>{for(const[t,x,y]of[[.37,31,-18],[.79,25,-12]])G0.sh.push({k:'arw',x:u.x,y:u.y,e,v:560,a:a/2,w:t/ASP/hs,hr:u,ox:x,oy:y})};
/* 소 모루 강타: 시전 0.6초 → 모루가 날아들고 → 받아쳐서 → 고른 지신에게. 시트 시간 tau는 시전 뒤로 1.5배 빠르다 */
const ANS=1.5,anvTau=t=>t<CAST?t:CAST+(t-CAST)*ANS;
/* 누른 곳에서 가장 가까운, 서 있는 지신 */
function anvTo(x,y){let b=null,m=1e9;for(const i of[0,1,3]){const u=G0.us[i];if(u.dead)continue;const d=Math.hypot(u.x-x,u.y-16-y);if(d<m){m=d;b=u}}return b}
function anvStep(u,dt){const p=u.an,a=anvTau(p.t);p.t+=dt;const T=anvTau(p.t);if(p.u.x!=u.x)u.f=p.u.x<u.x?-1:1;
 if(a<2.31&&T>=2.31){if(p.u.dead)p.u=anvTo(u.x,u.y)||u;const x=u.x+53*u.f/MK,y=u.y-26/MK;G0.sh.push({k:'anv',x,y,x0:x,y0:y,e:{dead:0},u:p.u,t:0,D:.3+Math.hypot(p.u.x-x,p.u.y-y)/1100});G0.shk=.14;sfx('thud');sfx('great');dust(x,y,16,['#ffd27a','#ff8a34','#ffffff'],190)}
 if(T>=3.6){u.an=null;u.at=9;u.cd=.2}}
function anvFly(b,dt){b.t+=dt;const q=Math.min(1,b.t/b.D),u=b.u,X=u.x,Y=u.y-24-(u.lp?(u.lp.h+60*Math.sin(u.lp.q*3.14))/MK:0);b.x=b.x0+(X-b.x0)*q;b.y=b.y0+(Y-b.y0)*q-Math.sin(q*3.1416)*(34+b.D*60);if(Math.random()<dt*40)dust(b.x,b.y,1,['#ff9a4a','#ffd27a'],30);if(q>=1){b.end=1;if(u.dead)return;u.bf=ANV.dur;u.bt0=0;fx('buff',u.x,u.y-22,.12);dust(u.x,u.y-20,18,['#ffe070','#fff6c0','#ff9a4a'],150);sfx('great')}}
/* 개 평소 사격: 그림의 다섯 발 때마다 한 발. 쏘는 순간 가장 앞선 적을 노린다 */
const DGA=1.1,DGF=[.24,.4,.56,.72,.88],gunB=(u,a,hs)=>{for(let i=0;i<5;i++)G0.sh.push({k:'gun',x:u.x,y:u.y,e:{dead:0},wt:DGF[i]/DGA/hs,u,a,t:0})};
function gunStep(b,dt){const u=b.u;if(b.wt>0){b.wt-=dt;if(b.wt>0)return;if(u.dead||u.mv||u.gn){b.end=1;return}let e=null;for(const o of G0.es)if(!o.dead&&o.d>60&&ED(u,o.x,o.y)<DOG.R+20&&(!e||o.d>e.d))e=o;if(!e){b.end=1;return}u.f=e.x<u.x?-1:1;b.x0=u.x+26*u.f/MK;b.y0=u.y-18/MK;b.x1=e.x+R2(-4,4);b.y1=e.y-EN[e.k].h*.4+R2(-4,4);hit(e,b.a*(held(e)?RU.shatter:1));fx('hit',b.x1,b.y1,.14);if(Math.random()<.6)sfx('put')}b.t+=dt;if(b.t>.07)b.end=1}
/* 개 귀안개방: 0.75초 고글 → 5초 난사(0.04초마다 한 발) → 1초 식히기. 쏘는 쪽은 처음에 정한 그대로 */
const gunA=(u,x,y)=>{const f=x<u.x?-1:1,a=Math.atan2(y-u.y,Math.abs(x-u.x));return[f,Math.max(-GUN.A,Math.min(GUN.A,a))]};
function gunRay(u,f,a){/* 줄 위의 적을 가까운 차례로 */const c=Math.cos(a)*f,s=Math.sin(a),L=[];for(const e of G0.es){if(e.dead||e.d<30)continue;const dx=e.x-u.x,dy=e.y-u.y,q=dx*c+dy*s,w=Math.abs(-dx*s+dy*c);if(q>14&&q<GUN.R&&w<GUN.w+EN[e.k].r*.4)L.push([q,e])}return L.sort((p,q)=>p[0]-q[0])}
function gunFire(u,dt){const p=u.gn;p.t+=dt;while(p.i<125&&p.t>=.75+p.i*.04){const L=gunRay(u,p.f,p.a),H=L.slice(0,GUN.N);p.L=L.length>=GUN.N?H[GUN.N-1][0]:GUN.R;for(const[q,e]of H){hit(e,R2(...GUN.D)*(1+(u.ab||0))*(held(e)?RU.shatter:1));if(Math.random()<.35)fx('hit',e.x+R2(-6,6),e.y-EN[e.k].h*R2(.2,.6),.14)}if(p.i%3==0)sfx('put');if(p.i%8==0)G0.shk=Math.max(G0.shk||0,.05);p.i++}
 if(p.t>=6.75){u.gn=null;u.at=9;u.cd=.3}}
function unit(u,dt){if(u.hero){/* 신내림: 겹치지 않고 가장 센 것 하나 */let h=0,a=0;for(const t of G0.tw)if(t.k=='ms'&&t.bt>.3&&ED(t,u.x,u.y)<=lv(t).range){h=Math.max(h,lv(t).haste);a=Math.max(a,lv(t).attack)}u.sb=h;u.bf=Math.max(0,(u.bf||0)-dt);u.ab=a+(u.bf>0?ANV.atk:0);u.ma=a}const hs=1+(u.sb||0);u.at+=dt*(u.hero?hs:1);u.st=(u.st||0)+dt;u.cd-=dt;u.fl=Math.max(0,(u.fl||0)-dt);
 if(u.dead){const d0=u.rs-u.dead;u.dead-=dt;if(u.hero&&d0<FALL[1]&&u.rs-u.dead>=FALL[1]){/* 무기가 땅에 꽂히는 순간 */G0.shk=Math.max(G0.shk||0,.13);sfx('thud');quake(u.x,u.y+2,38,.5,9);dust(u.x,u.y+2,9,['#c08a58','#e0b078','#8a5c38'],110)}if(u.dead<=0){u.dead=0;if(u.tmp){u.gone=1;return}u.hp=u.mx;u.tg=null;if(u.hero){/* 쿵 */fx('bless',u.x,u.y-20,.8);sfx('thud');sfx('great');G0.shk=Math.max(G0.shk||0,.2);quake(u.x,u.y+2,64,.5,13);dust(u.x,u.y+3,18,['#c08a58','#e0b078','#fff0d0'],150)}else{u.x=u.tw.x;u.y=u.tw.y+4;u.tw.at=0;u.st=0;fx('root',u.x,u.y,.5)}}return}
 if(u.lp){leapStep(u,dt);return}if(u.wh){whirlStep(u,dt);return}if(u.an){anvStep(u,dt);return}if(u.gn){gunFire(u,dt);return}if(u.mel&&u.hit!=null&&(u.hit-=dt)<=0){u.hit=null;whipHit(u)}
 if(u.tmp&&(u.tmp-=dt)<=0){u.gone=1;dust(u.x,u.y-8,8,['#a87040','#d8a860']);return}
 let e=u.tg;if(e&&(e.dead||e.out||ED(e,u.rx,u.ry)>u.eg+26))e=u.tg=null;
 const go=(x,y,v)=>{if(u.mel&&!u.go&&u.at<swT(u))return 0;/* 휘두르는 동안은 제자리 */const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);if(d<=v*dt+.5){u.x=x;u.y=y;return 1}u.x+=dx/d*v*dt;u.y+=dy/d*v*dt;if(Math.abs(dx)>2)u.f=dx<0?-1:1;u.mv=1;return 0};u.mv=0;
 if(u.go){/* 가라고 한 곳까지는 싸우지 않고 간다 */u.idl=0;const P=u.path,q=P&&P[0]||[u.rx,u.ry];if(go(q[0],q[1],u.sp*(u.hero?DASH:1))){if(P)P.shift();if(!P||!P.length)u.go=0}return}
 if(!e){/* 아직 아무도 안 막은 적부터 */let b=null,m=-1e9;for(const o of G0.es){if(o.dead||EN[o.k].fly||o.d<90||ED(o,u.rx,u.ry)>u.eg)continue;const n=G0.us.filter(v=>v.tg==o).length,s=o.d-n*1000;if(n<3&&s>m){m=s;b=o}}if(b){e=u.tg=b;u.sd=G0.us.filter(v=>v.tg==b&&v!=u).length}}
 if(e){u.idl=0;const r=EN[e.k].r+11,s=[[1,0],[-1,1],[.6,9]][Math.min(2,u.sd)],X=e.x+s[0]*r,Y=e.y+s[1];const ok=u.eng?dist(u,{x:X,y:Y})<14||go(X,Y,u.sp*1.5):go(X,Y,u.sp*1.5);u.eng=ok?1:0;if(ok){u.f=e.x<u.x?-1:1;if(u.cd<=0){u.cd=u.hero?u.K.cd/hs:1.1;u.at=0;const a=R2(...u.D)*(1+(u.ab||0));if(u.mel)u.hit=swH(u)/hs,u.ha=a,u.ht=e;else if(u.hero)shoot(u,e,a,hs);else u.hit=.16,u.ha=a;}}
  if(!u.mel&&u.hit!=null&&(u.hit-=dt)<=0){u.hit=null;if(!e.dead){/* 삼지창: 찌르는 쪽에 겹쳐 선 적까지 */const L=[e];if(u.pi>1)for(const o of G0.es)if(o!=e&&!o.dead&&!EN[o.k].fly&&L.length<u.pi&&(o.x-u.x)*u.f>-4&&Math.abs(o.x-u.x)<52&&Math.abs(o.y-u.y)<24)L.push(o);if(L.length>1)fx('stab',u.x+18*u.f,u.y-14,.2,{f:u.f});for(const o of L)hit(o,u.ha);if(Math.random()<.4)sfx('swd')}}return}
 if(!u.mel)u.hit=null;u.eng=0;const home=go(u.rx,u.ry,u.sp);u.idl=(u.idl||0)+dt;if(u.idl>2.5&&u.hp<u.mx)u.hp=Math.min(u.mx,u.hp+u.mx*(u.hero?.05:.08)*dt);
 if(u.mel){if(home&&u.cd<=0){const K=u.K;/* 막는 적이 없어도 칼이 닿으면 벤다 */let b=null;for(const o of G0.es)if(!o.dead&&o.d>70&&Math.abs(o.x-u.x)<K.W&&Math.abs(o.y-u.y)<K.H&&(!b||o.d>b.d))b=o;if(b){u.cd=K.cd/hs;u.at=0;u.idl=0;u.f=b.x<u.x?-1:1;u.hit=swH(u)/hs;u.ha=R2(...u.D)*(1+(u.ab||0));u.ht=b}}return}
 if(u.hero&&home&&u.cd<=0){/* 막는 적이 없으면 멀리서 쏜다 */let b=null;for(const o of G0.es)if(!o.dead&&o.d>70&&ED(u,o.x,o.y)<u.K.R&&(!b||o.d>b.d))b=o;if(b){u.cd=u.K.cd/hs;u.at=0;u.idl=0;u.f=b.x<u.x?-1:1;shoot(u,b,R2(...u.D)*(1+(u.ab||0)),hs)}}}
/* ── 적 ── */
function foe(e,dt){const m=EN[e.k];e.fl=Math.max(0,e.fl-dt);e.ci=Math.max(0,(e.ci||0)-dt);e.pg=Math.max(0,(e.pg||0)-dt);
 if(e.bn){e.bn.t-=dt;if((e.bn.tk-=dt)<=0){e.bn.tk+=.5;hit(e,e.bn.dps*.5,1,1);if(e.dead)return}if(e.bn.t<=0)e.bn=null}
 if(held(e)){e.c0=(e.c0||0)+dt;const w=e.pet>0;e.stn=Math.max(0,(e.stn||0)-dt);e.pet=Math.max(0,(e.pet||0)-dt);if(w&&!(e.pet>0)){dust(e.x,e.y-m.h*.4,10,['#b8b4b0','#8a8684','#e0dcd8'],55);e.pv=0}e.hop=Math.max(0,(e.hop||0)-dt);return}
 e.hop=Math.max(0,(e.hop||0)-dt);e.at+=dt;e.cd-=dt;
 const B=m.fly?null:G0.us.find(u=>u.tg==e&&!u.dead&&!u.go&&dist(u,e)<m.r+34);e.hold=!!B;
 if(B){e.f=B.x<e.x?-1:1;if(e.cd<=0&&dist(B,e)<m.r+20){e.cd=1.2;e.at=0;hurtU(B,R2(...m.D))}return}
 const x=e.x;e.d+=m.sp*dt;const p=at(e.l,e.d);e.x=p[0];e.y=p[1];if(Math.abs(e.x-x)>.05)e.f=e.x<x?-1:1;
 if(e.d>=LEN){e.out=e.dead=1;const l=m.lf||1;G0.life=Math.max(0,G0.life-l);G0.shk=.3;G0.hurt=.5;fx('minus',KRMAP.stone[0],KRMAP.stone[1]-84,1,{n:l});sfx('leak');if(!G0.life&&!G0.over)end(0)}}
/* ── 웨이브 ── */
function callWave(){if(G0.over||G0.w>=WV.length||!G0.nx)return;const n=G0.nx;if(G0.w>0&&n.t<n.T){const b=Math.max(0,Math.round(n.T-n.t));if(b>1){G0.gold+=b;fx('coin',WAY[0][0],40,1,{n:b})}G0.rn=Math.max(0,G0.rn-b);G0.cl=Math.max(0,G0.cl-b);G0.ln=Math.max(0,G0.ln-b);G0.av=Math.max(0,G0.av-b);G0.gn=Math.max(0,G0.gn-b)}
 for(const[k,c,gap,w]of WV[G0.w])for(let i=0;i<c;i++)G0.q.push({k,t:G0.t+w+i*gap,l:c<4?2:(i*2+(i/5|0))%5});G0.q.sort((a,b)=>a.t-b.t);G0.w++;G0.nx=null;sfx(G0.w==WV.length?'boss':'drum')}
function step(dt){const S=G0;S.t+=dt;S.rn=Math.max(0,S.rn-dt);S.cl=Math.max(0,S.cl-dt);S.ln=Math.max(0,S.ln-dt);S.av=Math.max(0,S.av-dt);S.gn=Math.max(0,S.gn-dt);
 while(S.q.length&&S.q[0].t<=S.t){const o=S.q.shift(),m=EN[o.k],p=at(o.l,0);S.es.push({k:o.k,l:o.l,d:0,x:p[0],y:p[1],hp:m.hp,mx:m.hp,f:-1,at:9,cd:.6,fl:0,ph:Math.random()*9})}
 if(!S.nx&&S.w<WV.length&&!S.q.length){S.nx={t:0,T:S.w?20:1e9}}if(S.nx&&S.w){S.nx.t+=dt;if(!S.es.length&&!S.tw.some(t=>t.eat)&&S.nx.t<S.nx.T-6&&S.nx.t>1)S.nx.t=S.nx.T-6/* 다 잡았으면 금방 온다 */;if(S.nx.t>=S.nx.T)callWave()}
 for(const e of S.es)if(!e.dead)foe(e,dt);for(const u of S.us)unit(u,dt);for(const t of S.tw)twStep(t,dt);
 for(const b of S.sh){if(b.w>0){b.w-=dt;if(b.hr&&!(b.w>0)){/* 쏘는 순간의 쇠뇌 끝에서. 그새 움직였거나 쓰러졌으면 안 나간다 */const u=b.hr;if(u.dead||u.mv||u.wh){b.end=1;continue}b.x=u.x+b.ox*u.f;b.y=u.y+b.oy;if(b.e.dead||!S.es.includes(b.e)){const L=S.es.filter(e=>!e.dead&&e.d>70&&ED(u,e.x,e.y)<HERO.R);if(!L.length){b.end=1;continue}b.e=L.reduce((a,c)=>c.d>a.d?c:a);u.f=b.e.x<u.x?-1:1}sfx('put')}continue}if(b.k=='wild'){wildStep(b,dt);continue}if(b.k=='anv'){anvFly(b,dt);continue}if(b.k=='gun'){gunStep(b,dt);continue}if(b.k=='soul'){/* 돌아온 넋: 할아버지 입으로 */const dx=b.to.x+4-b.x,dy=b.to.y-60-b.y,d=Math.hypot(dx,dy);if(d<=b.v*dt+4)b.end=1;else{b.x+=dx/d*b.v*dt;b.y+=dy/d*b.v*dt}continue}
  if(b.re&&b.e.dead){/* 연달아 뱉은 부적은 다른 적으로 */const L=S.es.filter(e=>!e.dead&&ED(b.re,e.x,e.y)<=lv(b.re).range+12);if(L.length)b.e=L.reduce((a,c)=>c.d>a.d?c:a)}
  if(!b.e.dead&&!S.es.includes(b.e)){/* 먹보가 삼켜서 놓침 */b.end=1;fx('puff',b.x,b.y,.3);continue}
  const e=b.e,X=e.x,Y=e.y-EN[e.k].h*.45-(EN[e.k].fly?16:0),dx=X-b.x,dy=Y-b.y,d=Math.hypot(dx,dy);b.an=Math.atan2(dy,dx);if(d<=b.v*dt+4){b.end=1;if(!e.dead){if(b.bn){ignite(e,b.bn,b.gen);fx('puff',X,Y,.3)}else{hit(e,b.a*(b.k=='arw'&&held(e)?RU.shatter:1));if(b.k=='tal')fx('hit',X,Y,.32)}}}else{b.x+=dx/d*b.v*dt;b.y+=dy/d*b.v*dt}}
 S.es=S.es.filter(e=>!e.dead);S.us=S.us.filter(u=>!u.gone);S.sh=S.sh.filter(b=>!b.end);
 if(!S.over&&S.w>=WV.length&&!S.q.length&&!S.es.length&&!S.tw.some(t=>t.eat)&&!S.nx)end(1)}
function fxStep(dt){const S=G0;for(const f of S.fx)f.t+=dt;S.fx=S.fx.filter(f=>f.t<f.D);for(const p of S.pt){p.t-=dt;p.vy+=190*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}S.pt=S.pt.filter(p=>p.t>0);S.shk=Math.max(0,S.shk-dt);S.hurt=Math.max(0,(S.hurt||0)-dt)}
/* ── 스킬 ── */
const CALLCD=16;
function cast(k,x,y){if(G0.over)return 0;
 if(k=='leap'){const h=G0.us[1];if(G0.ln>0||h.dead||h.lp)return 0;[x,y]=leapTo(h,x,y);G0.ln=LEAP.cd;h.f=x<h.x?-1:1;const[x1,y1]=onRoad(x-34*h.f,y,WALK.tg)/* 칼끝이 그 자리에 꽂히게 조금 못 미쳐, 길 위에 내린다 */,D=Math.hypot(x1-h.x,y1-h.y)*MK,k=Math.max(.85,Math.min(1.75,(D/128)**.6));h.lp={x0:h.x,y0:h.y,x1,y1,X:x,Y:y,t:-CAST,q:0,h:0,A:.41*k,H:Math.max(0,k-1)*46};h.tg=null;h.go=0;h.hit=null;h.eng=0;h.rx=x1;h.ry=y1;sfx('charge');return 1}
 if(k=='gun'){const h=G0.us[3];if(G0.gn>0||h.dead||h.gn)return 0;const[f,a]=gunA(h,x,y);G0.gn=GUN.cd;h.f=f;h.gn={t:0,i:0,f,a,L:GUN.R};h.go=0;h.tg=null;h.eng=0;h.rx=h.x;h.ry=h.y;h.at=9;sfx('charge');return 1}
 if(k=='anv'){const h=G0.us[2],u=anvTo(x,y);if(G0.av>0||h.dead||h.an||!u)return 0;G0.av=ANV.cd;h.an={t:0,u};h.go=0;h.eng=0;h.rx=h.x;h.ry=h.y;h.hit=null;h.at=9;sfx('charge');return 1}
 if(k=='rain'){const h=G0.us[0];if(G0.rn>0||h.dead||h.wh)return 0;G0.rn=WHIRL.cd;h.wh={t:-CAST,i:0};h.go=0;h.tg=null;h.eng=0;h.rx=h.x;h.ry=h.y;h.hit=null;h.at=9;sfx('charge');return 1}
 if(G0.cl>0)return 0;const q=near(x,y);if(q[2]>38){x=q[0];y=q[1]}G0.cl=CALLCD;for(let j=0;j<2;j++){const X=x+(j?13:-13),Y=y+(j?5:-4);G0.us.push({tmp:20,x:X,y:Y,rx:X,ry:Y,l:1,hp:45,mx:45,D:[2,5],ar:0,at:9,cd:0,f:1,eg:58,sp:58});fx('root',X,Y,.5)}sfx('thud');return 1}
function heroGo(x,y,i=0){const h=G0.us[i];if(h.dead||h.lp||h.wh||h.an||h.gn)return;[x,y]=onRoad(x,y,WALK[h.who]);h.path=route(h,x,y);h.rx=x;h.ry=y;h.tg=null;h.go=1;h.hit=null;fx('flag',x,y,.7);sfx('put')}
/* ── 화면 크기: 도트 하나가 폰 점 몇 개(S)인지. 세로 360칸이라 720·1080·1440·4K에 딱 떨어진다.
   그림 도트는 크지만 자리는 폰 점 단위(1/ML)로 움직여서 뚝뚝 끊기지 않는다 ── */
let S=3,S0=3,CX=480,CY=272,VW=0,VH=0,ML=1,PIN=0,TX=0,TY=0;
function fit(){const d=devicePixelRatio||1,W=el.clientWidth*d,H=el.clientHeight*d,raw=Math.min(H/360,W/620),r=Math.max(1,Math.round(raw));S0=H/r>=325&&H/r<=436&&W/r>=590?r:raw;S=Math.max(S0,Math.min(S0*2.5,S));view()}
function view(){const d=devicePixelRatio||1,W=el.clientWidth*d,H=el.clientHeight*d,int=Math.abs(S-Math.round(S))<.01;if(int)S=Math.round(S);ML=PIN?1:Math.min(int?S:Math.ceil(S),Math.max(1,Math.floor(2700/(W/S))));VW=Math.ceil(W/S);VH=Math.ceil(H/S);const w=VW*ML,h=VH*ML;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}cv.style.width=VW*S/d+'px';cv.style.height=VH*S/d+'px';cv.style.imageRendering=int||PIN?'pixelated':'auto';
 const cl=(c,v,a,b)=>v>=b-a?(a+b)/2:Math.max(a+v/2,Math.min(b-v/2,c)),vw=VW/MK,vh=VH/MK,z=S>S0*1.02;CX=cl(CX,vw,z?0:480-vw/2,z?960:480+vw/2);CY=cl(CY,vh,z?0:272-vh/2,z?544:272+vh/2)}
const toW=(x,y)=>{const r=cv.getBoundingClientRect();return[((x-r.left)/r.width*VW-VW/2)/MK+CX,((y-r.top)/r.height*VH-VH/2)/MK+CY]},toS=(x,y)=>{const r=cv.getBoundingClientRect();return[r.left+((x-CX)*MK+VW/2)/VW*r.width,r.top+((y-CY)*MK+VH/2)/VH*r.height]};
/* ── 그리기: 규칙은 960×544, 그림은 그 2/3 (MK). 아래 도구에 넘기는 x,y는 규칙 자리, dx,dy는 도트 ── */
const snap=v=>Math.round(v*ML)/ML,base=()=>g.setTransform(ML,0,0,ML,Math.round(TX*ML),Math.round(TY*ML));let LIT=null,GRY=null;
function lit(){/* 맞았을 때 번쩍이는 하얀 그림 */if(LIT)return LIT;const c=document.createElement('canvas');c.width=IM.mini.width;c.height=IM.mini.height;const q=c.getContext('2d');q.drawImage(IM.mini,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(255,255,255,.7)';q.fillRect(0,0,c.width,c.height);return LIT=c}
function gray(){/* 돌로 굳은 그림 */if(GRY)return GRY;const c=mkc(IM.mini.width,IM.mini.height),q=c.getContext('2d');q.drawImage(IM.mini,0,0);const d=q.getImageData(0,0,c.width,c.height),p=d.data;for(let i=0;i<p.length;i+=4)if(p[i+3]){const v=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)*.78+42;p[i]=v+4;p[i+1]=v;p[i+2]=v+2}q.putImageData(d,0,0);return GRY=c}
function spG(n,x,y,f,dx,dy,h){/* 발끝부터 h(0~1)만큼 돌빛 */const q=MJ[n];if(!q||SHD||h<=0)return;const k=Math.ceil(q[3]*Math.min(1,h)),o=q[3]-k;g.setTransform(f<0?-ML:ML,0,0,ML,Math.round((TX+x*MK+dx)*ML),Math.round((TY+y*MK+dy)*ML));g.drawImage(gray(),q[0],q[1]+o,q[2],k,-q[4],-q[5]+o,q[2],k);if(h<1){g.fillStyle='#e8d0ff';g.fillRect(-q[4]+3,-q[5]+o,q[2]-6,1)}base()}
/* ── 햇빛: 해는 왼쪽 위. 서 있는 것마다 모양 그대로 눕힌 긴 그림자, 구름 그림자, 따뜻한 빛 ── */
const SUN=[.62,.30]/* tools/mini.py 의 SX,SY 와 같게 */,mkc=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};let SHD=0,SL=null,SG=null,DRK=null,CLD=null;
function dark(){if(DRK)return DRK;const c=mkc(IM.mini.width,IM.mini.height),q=c.getContext('2d');q.drawImage(IM.mini,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#223e5c';q.fillRect(0,0,c.width,c.height);return DRK=c}
function shadows(L){/* 한 겹에 모아 그린 뒤 옅게 덮는다 (겹쳐도 더 어두워지지 않게) */if(!IM.mini.width)return;if(!SL){SL=mkc(1,1);SG=SL.getContext('2d')}if(SL.width!=VW||SL.height!=VH){SL.width=VW;SL.height=VH}SG.setTransform(1,0,0,1,0,0);SG.clearRect(0,0,VW,VH);SG.imageSmoothingEnabled=false;SHD=1;for(const o of L)o.f();SHD=0;g.setTransform(ML,0,0,ML,0,0);g.globalAlpha=.34;g.drawImage(SL,0,0);g.globalAlpha=1;base()}
function cloud(){if(CLD)return CLD;const c=mkc(420,230),q=c.getContext('2d');for(const[x,y,a]of[[120,120,95],[205,100,105],[295,125,95],[170,140,85],[250,140,85]]){/* 가장자리가 흐린 덩어리 */const r=q.createRadialGradient(x,y,a*.1,x,y,a);r.addColorStop(0,'rgba(28,58,96,.55)');r.addColorStop(.5,'rgba(28,58,96,.32)');r.addColorStop(1,'rgba(28,58,96,0)');q.fillStyle=r;q.fillRect(0,0,420,230)}return CLD=c}
let SLOW=0,FMS=16;/* 화면이 계속 느리면(1초에 38장 아래) 햇살·구름을 끈다. 그림자는 남긴다 */function sunGround(){if(SLOW)return;/* 땅과 숲에만: 흘러가는 구름 그림자 (햇살 줄기는 뾰족해 보여서 뺐다). 캐릭터는 이 위에 그려서 또렷하다 */g.setTransform(ML,0,0,ML,0,0);
 g.globalAlpha=.15;for(const[o,y,v]of[[0,40,7],[520,190,5]]){const X=((tm*v+o)%1200)-260-(CX-480)*MK+(VW-640)/2,Y=y-(CY-272)*MK;g.drawImage(cloud(),snap(X),snap(Y))}g.globalAlpha=1;
 base()}
function sunlight(){if(SLOW)return;/* 다 그린 위에: 왼쪽 위는 따뜻하게, 오른쪽 아래는 서늘하게 */g.setTransform(ML,0,0,ML,0,0);let q=g.createLinearGradient(0,0,VW,VH);q.addColorStop(0,'#fffaea');q.addColorStop(.5,'#fdf8f0');q.addColorStop(1,'#d3dcf0');g.globalCompositeOperation='multiply';g.fillStyle=q;g.fillRect(0,0,VW,VH);
 g.globalCompositeOperation='soft-light';q=g.createRadialGradient(0,0,0,0,0,VW*.8);q.addColorStop(0,'rgba(255,214,120,.5)');q.addColorStop(.5,'rgba(255,206,130,.22)');q.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=q;g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over';base()}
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
const tn=(k,l,n)=>MJ[`${k}${l}_${n}`]?`${k}${l}_${n}`:`${k}1_${n}`/* 그 단계 그림이 없으면 1단계 */;
function twP(t){const x=t.x,y=t.y,p=t.bt,l=t.l,X=x*MK,Y=y*MK,c=COL(t.k);plotB(x,y);let q=t.at*1000,n=-1;if(p>.3)for(let i=0;i<12;i++){if(q<TT[t.k][i]){n=8+i;break}q-=TT[t.k][i]}if(n<0)n=Math.floor(tm*7+t.i*3)%8;if(t.k=='mb'){const w=mawN(t);if(w>=0&&p>.3)n=w}
 const by=p<.2?-Math.round((1-p/.2)*34):0,own=!!MJ[`${t.k}${l}_0`];
 /* 단계 그림이 아직 없는 장승은 발밑 장식으로: 2단계 부적 깃발, 3단계 촛불 */
 if(l>1&&!own)for(const f of[-1,1]){const a=X+f*18,b=Y-1;bx(a-1,b-17,3,19,'#261822');bx(a,b-16,1,17,'#c89058');const w=Math.round(Math.sin(tm*3+f+t.i));bx(a+(f>0?1:-6)+0,b-17,6,11,'#261822');bx(a+(f>0?1:-5),b-16,4,9+(w>0?1:0),'#fff0cc');bx(a+(f>0?2:-4),b-14,2,1,'#c8302c');bx(a+(f>0?2:-4),b-12,2,1,'#c8302c');bx(a+(f>0?2:-4),b-10,1,1,'#c8302c')}
 if(!SHD){/* 뒤에 누가 가려지면 살짝 비친다 */const h=o=>!o.dead&&o.y<y-6&&o.y>y-88&&Math.abs(o.x-x)<34;t.al=(t.al??1)+((G0.us.some(h)||G0.es.some(h)?.55:1)-(t.al??1))*.15}shade(x,y,by<0?5:8);sp(tn(t.k,l,n),x,y,t.k=='ji'||t.k=='mb'||t.k=='bs'&&n>7?t.f:1,0,0,3+by,t.al<.98?t.al:null);
 if(t.k=='mb')swirl(t);
 if(l>2&&!own)for(const f of[-1,1]){const a=X+f*11,b=Y+9,h=2+Math.floor(tm*9+f)%2;bx(a-2,b-4,5,6,'#261822');bx(a-1,b-4,3,5,'#fff0dc');bx(a-1,b-6-h,3,h+2,'#ff9a30');bx(a,b-6,1,2,'#fff6c0')}}
/* 도깨비불 도트: 1 짙은 파랑 2 하늘빛 3 흰빛. 큰 것·중간·작은 것 */
const FLM=[['...1....','...11...','..111...','..1211..','.112211.','.1222211','11223221','12233321','12333321','.123321.','..1111..'],['..1..','.11..','.121.','11221','12321','12331','.111.'],['.1.','121','131','.1.']],FLC={1:'#0c62d8',2:'#30c8ff',3:'#ecffff'};
function flame(x,y,k,fl,a){/* 밑동 가운데가 (x,y) */if(SHD)return;const P=FLM[k],w=P[0].length;if(a!=null)g.globalAlpha=a;for(let j=0;j<P.length;j++)for(let i=0;i<w;i++){const c=P[j][fl?w-1-i:i];if(c!='.')bx(x-(w>>1)+i,y-P.length+j,1,1,FLC[c])}g.globalAlpha=1}
/* 삼켜지거나 뱉어지는 적: 빙글 돌며 작아졌다 커진다 */
function eatD(t){if(SHD)return;for(const o of t.eat.L)for(let i=6;i>=0;i--){/* 뒤에서부터: 잔상 여섯(멀수록 옅고 희게) → 본모습 */const T=t.eat.t-i*.035,p=T<0||T<MI!=t.eat.t<MI?null:eatP(t,o,T);if(!p)continue;const q=MJ[o.e.k+'_1'],k=p[2],h=q[3]/2;g.setTransform(ML,0,0,ML,Math.round((TX+p[0]*MK)*ML),Math.round((TY+p[1]*MK-h*k)*ML));g.rotate(Math.round(p[3]/.3927)*.3927);if(i)g.globalAlpha=.5-i*.065;g.drawImage(i>2?lit():IM.mini,q[0],q[1],q[2],q[3],-q[2]/2*k,-h*k,q[2]*k,q[3]*k);g.globalAlpha=1;base()}}
const MC=[[-26,6,8],[-33,7,11],[-37,9,13]];/* 쩍 벌린 입 안: 발에서 가운데까지, 가로 반지름, 세로 반지름 */
function swirl(t){/* 입 안의 흰 먼지 회오리: 바깥에서 돌며 안으로 말려 든다. 벌리는 동안 커졌다가 닫히기 직전 잦아든다 */if(SHD)return;const T=t.wt!=null?0:t.eat?t.eat.t:9;if(t.wt==null&&!t.eat||T>=MI)return;const[c,rx,ry]=MC[t.l-1],X=t.x*MK,Y=t.y*MK+c,A=t.wt!=null?.4:Math.min(1,.5+T*4)*Math.min(1,(MI-T)*9);
 for(let a=0;a<3;a++)for(let i=0;i<26;i++){const r=1-i/26,w=a*2.094+i*.17+tm*14,z=i<9?3:i<19?2:1;g.globalAlpha=A*(.45+.55*(i/26));bx(X+Math.cos(w)*(rx-1)*r-(z>>1),Y+Math.sin(w)*(ry-1)*r-(z>>1),z,Math.max(1,z-1),a==1?'#cfc6e2':'#ffffff')}bx(X-1,Y-1,2,2,'#ffffff')
 for(let i=0;i<14;i++){/* 입 둘레에서 빨려 드는 먼지 뭉치 */const q=(tm*1.7+i*.137)%1,w=i*2.4+q*3.6,r=1+(1-q)*1.1;g.globalAlpha=A*Math.sin(q*3.14)*.75;const z=q<.5?4:3,x=X+Math.cos(w)*(rx+3)*r,y=Y+Math.sin(w)*(ry+1)*r;bx(x-1,y,z+1,z-1,'#e8e2ee');bx(x,y-1,z-1,z,'#ffffff')}g.globalAlpha=1}
function suckP(t){/* 적 쪽에서 입으로 휘감겨 오는 바람: 가까울수록 좁아지는 나선 */if(SHD||t.eat.t>=MI)return;const X=t.x*MK,Y=t.y*MK+MC[t.l-1][0];for(const o of t.eat.L){const x0=o.x*MK,y0=o.y*MK-9;for(let s=0;s<2;s++)for(let i=0;i<22;i++){const q=(i/22+t.eat.t*1.6)%1,k=q*q,w=q*9+s*3.14-tm*9,R=9*(1-q)+2;g.globalAlpha=Math.sin(q*3.14)*.7;bx(x0+(X-x0)*k+Math.cos(w)*R*.6,y0+(Y-y0)*k+Math.sin(w)*R,q<.6?2:1,1,i%3?'#ffffff':'#d6cfe6')}}g.globalAlpha=1}
function manP(u){shade(u.x,u.y,6);if(MJ['mn0_0']){/* 정식 병사 그림: 0~3 서기, 4~11 걷기, 12~19 찌르기, 20~23 솟기 */const L=`mn${MJ[`mn${u.l-1}_0`]?u.l-1:0}_`,n=(u.st||0)<.5?20+Math.min(3,Math.floor((u.st||0)*8)):u.at<.5?12+Math.floor(u.at*16):u.mv?4+Math.floor(tm*12+(u.j||0))%8:Math.floor(tm*6+(u.j||0))%4;if(!(u.tmp&&u.tmp<3&&Math.floor(tm*8)%2))sp(L+n,u.x,u.y,u.f,u.fl);if(u.hp<u.mx)bar(u.x,u.y,-28,10,u.hp/u.mx,'#7ae06a');return}const w=u.at<.13?4:u.at<.36?5:u.mv?Math.floor(tm*9+(u.j||0))%4:0;if(u.tmp&&u.tmp<3&&Math.floor(tm*8)%2)return;sp(`man${u.l-1}_${w}`,u.x,u.y,u.f,u.fl,0,!u.mv&&w<4&&Math.sin(tm*4+(u.j||0)*2)>.5?1:0);if(u.hp<u.mx)bar(u.x,u.y,-26,10,u.hp/u.mx,'#7ae06a')}
const RF=(k,t,M=MINIT)=>{/* 지신 장면: 지난 시간(초) → 몇째 장. 끝났으면 -1 */const L=M[k];t*=1000;for(let i=0;i<L.length;i++){if(t<L[i])return i;t-=L[i]}return-1};
/* 쓰러짐: 몸이 2도트 조각으로 흩어져 바람에 날리고(위에서부터), 하늘에서 떨어진 무기가 그 자리에 꽂힌다. 일어날 땐 GATH초 동안 조각난 몸이 하늘에서 뚝 떨어져 쿵 내려선다 */
const GATH=.42,FALL=[.14,.32],DOTS={};
function dots(w){if(DOTS[w])return DOTS[w];const q=MJ[w+'_idle0'],c=document.createElement('canvas');c.width=q[2];c.height=q[3];const k=c.getContext('2d',{willReadFrequently:true});k.drawImage(IM.mini,q[0],q[1],q[2],q[3],0,0,q[2],q[3]);const d=k.getImageData(0,0,q[2],q[3]).data,L=[];let n=0;for(let y=0;y<q[3];y+=2)for(let x=0;x<q[2];x+=2){const i=(y*q[2]+x)*4;if(d[i+3]<128)continue;const a=(n*.61803)%1,b=(n*.75488+.3)%1;n++;L.push([x-q[4],y-q[5],`rgb(${d[i]},${d[i+1]},${d[i+2]})`,y/q[3]*.42+a*.16,a,b])}return DOTS[w]=L}
function downP(u,P){const w=P.slice(0,2),x=u.x,y=u.y,d=u.rs-u.dead,X=Math.round(x*MK),Y=Math.round(y*MK),back=u.dead<GATH;
 if(d>FALL[0]&&u.dead>.05){const q=Math.min(1,(d-FALL[0])/(FALL[1]-FALL[0]));sp('fall_'+w,x,y,u.f,0,q>=1&&d<.44?Math.round(Math.sin(d*90)):0,-Math.round((1-q)*(1-q)*90))}
 if(SHD)return;
 if(back){/* 떨어지는 몸: 아래쪽 조각이 먼저 닿고 위쪽은 길게 늘어져 뒤따른다 */const q=1-u.dead/GATH;for(const[a,b,c,s,m,n]of dots(w)){const k=Math.max(0,Math.min(1,q*1.35-s*.6)),h=1-k*k;bx(X+(u.f<0?-a-2:a)+(m-.5)*h*22,Y+b-h*(190+n*50),2,h>.05?3+Math.round(h*3):2,c)}return}
 /* 쓰러지자마자 터지듯 흩어진다: 머리와 발의 차이는 0.1초뿐, 처음부터 바로 움직인다 */if(d<.8)for(const[a,b,c,s,m,n]of dots(w)){const p=(d-s*.18)/.62;if(p>=1)continue;const k=Math.max(0,p),z=p>.6?1:2,e=k*(.6+k*.4);bx(X+(u.f<0?-a-2:a)-u.f*(e*(26+m*34)+Math.sin(k*5+n*6)*3*k),Y+b-e*(14+n*30)+k*3,z,z,c)}
 if(d>.6)num(Math.ceil(u.dead),x,y,-52,'#ffe08a')}
function heroP(u){if(u.who=='tg')return tigerP(u);if(u.who=='ox')return oxP(u);if(u.who=='dg')return dogP(u);const x=u.x,y=u.y;if(u.dead)return downP(u,'rb_');
 if(sel&&sel.t=='hero'&&sel.i==0)ringP(x,y,13+Math.round(Math.sin(tm*6)),6,'#c0f8ff');ringP(x,y,11,5,'#ffd860');shade(x,y,8);let n='idle'+Math.floor(tm*9)%24;const c=u.wh?RF('whirl',whirlTau(u.wh.t)):-1,s=u.at<1.22/ASP?RF('shoot',u.at*ASP):-1;if(u.wh&&u.wh.t<0)n='cast'+Math.max(0,RF('cast',u.wh.t+CAST,OXT));else if(c>=0)n='whirl'+c;else if(u.mv)n='run'+Math.floor(tm*(u.go?26:20))%12;else if(s>=0)n='shoot'+s;sp('rb_'+n,x,y,u.f,u.fl);bar(x,y,c>=0?-46:-38,18,u.hp/u.mx,'#6ae0f0');blessP(u)}
function blessP(u){const x=u.x,y=u.y;if(u.bf>0&&!SHD){/* 모루를 받은 지신: 오르는 반짝이와 머리 위 화살표. 끝나기 2초 전부터 깜박인다 */sp('bsp'+Math.floor(tm*14)%16,x,y);if(u.bf>2||Math.floor(tm*8)%2)sp('bup'+Math.floor(tm*9)%8,x,y,1,0,0,u.lp?-60:-46)}if(u.sb){/* 신내림 표시: 금빛 방울과 반짝이 */const X=x*MK+13,Y=y*MK-42;bx(X-1,Y-1,7,8,'#261822');bx(X+1,Y,3,1,'#ffd84a');bx(X,Y+1,5,4,'#ffd84a');bx(X,Y+1,1,3,'#fff6c0');bx(X+2,Y+5,1,1,'#c8302c');if(u.ma){bx(X+7,Y,3,1,'#ff8a50');bx(X+8,Y-1,1,5,'#ff8a50')}const a=tm*3;bx(x*MK+Math.cos(a)*11,y*MK-10-(tm*14)%18,1,1,'#ffe070');bx(x*MK-Math.cos(a)*11,y*MK-10-(tm*14+9)%18,1,1,'#fff6c0')}}
function tigerP(u){const x=u.x,y=u.y;if(u.dead)return downP(u,'tg_');const p=u.lp;
 if(p){const T=leapTau(p),n=p.t<0?'tg_cast'+Math.max(0,RF('cast',p.t+CAST,OXT)):'tg_sky'+Math.max(0,RF('sky',T,TIGT));if(p.q>0&&p.q<1)shade(x,y,7);else shade(x,y,8);
  if(!SHD&&p.q>.02&&p.q<1)for(let i=4;i>0;i--){/* 잔상 */const t={...p,t:p.t-i*.045},b=leapTau(t);if(b<.33)continue;const q=Math.max(0,Math.min(1,(b-.32)/.44));sp('tg_sky'+Math.max(0,RF('sky',b,TIGT)),p.x0+(p.x1-p.x0)*q,p.y0+(p.y1-p.y0)*q,u.f,i>2,0,-Math.round(leapH(p,q,p.y0+(p.y1-p.y0)*q)),.34-i*.06)}
  sp(n,x,y,u.f,0,0,-Math.round(p.h));if(T>1)bar(x,y,-40,20,u.hp/u.mx,'#6ae0f0');return}
 if(sel&&sel.t=='hero'&&sel.i==1)ringP(x,y,13+Math.round(Math.sin(tm*6)),6,'#c0f8ff');ringP(x,y,11,5,'#ff9a50');shade(x,y,8);const hs=1+(u.sb||0),s=u.at<1.06/WSP?RF('whip',u.at*WSP,TIGT):-1;let n;if(u.mv)n='run'+Math.floor(tm*(u.go?24:17))%12;else if(s>=0)n='whip'+s;else n='idle'+Math.max(0,RF('idle',tm%1.8,TIGT));sp('tg_'+n,x,y,u.f,u.fl);bar(x,y,-40,20,u.hp/u.mx,'#6ae0f0');blessP(u)}
function oxP(u){const x=u.x,y=u.y;if(u.dead)return downP(u,'ox_');if(sel&&sel.t=='hero'&&sel.i==2)ringP(x,y,14+Math.round(Math.sin(tm*6)),6,'#c0f8ff');ringP(x,y,12,5,'#ff6a50');shade(x,y,10);let n;const p=u.an;
 if(p){const T=anvTau(p.t);n='sk'+Math.max(0,RF('skill',T,OXT));if(!SHD&&T<2.31){/* 날아드는 모루: 그림에 적힌 길 그대로 */const i=RF('skill',T,OXT),q=OXT.path.find(q=>q[0]==i);if(q)sp('anv'+q[3],x+q[1]*u.f/MK,y+q[2]/MK,u.f)}}
 else if(u.mv)n='run'+Math.floor(tm*(u.go?22:16))%12;else if(u.at<OXAT)n='slam'+Math.max(0,RF('slam',u.at*OXS,OXT));else n='idle'+Math.max(0,RF('idle',tm%1.8,OXT));
 sp('ox_'+n,x,y,u.f,u.fl);bar(x,y,-48,22,u.hp/u.mx,'#6ae0f0');blessP(u)}
/* 총알 자국: 두 점 사이를 q(0~1)만큼 간 짧은 빛줄 */
function tracer(x0,y0,x1,y1,q,L){const D=Math.hypot(x1-x0,y1-y0)||1,c=(x1-x0)/D,s=(y1-y0)/D;for(let i=0;i<L;i++){const d=q*D-i;if(d<0||d>D)continue;bx(x0+c*d,y0+s*d,i<3?2:1,1,i<3?'#fff6c0':i<6?'#ffc040':'#ff7a2a')}}
function dogP(u){const x=u.x,y=u.y;if(u.dead)return downP(u,'dg_');if(sel&&sel.t=='hero'&&sel.i==3)ringP(x,y,13+Math.round(Math.sin(tm*6)),6,'#c0f8ff');ringP(x,y,11,5,'#7ae08a');shade(x,y,8);let n;const p=u.gn;
 if(p){n='awk'+Math.max(0,RF('awk',p.t,DGT));if(!SHD&&p.t>.75&&p.t<5.75){const c=Math.cos(p.a)*p.f,s=Math.sin(p.a),X=x*MK+27*p.f,Y=y*MK-15,D=p.L*MK-20;for(let i=0;i<9;i++){const w=((i*7+p.i*3)%5-2)*1.3;tracer(X,Y,X+c*D-s*w,Y+s*D+c*w,(tm*5+i/9)%1,16)}}}
 else if(u.mv)n='run'+Math.floor(tm*(u.go?24:17))%12;else if(u.at<1.28/DGA)n='atk'+Math.max(0,RF('attack',u.at*DGA,DGT));else n='idle'+Math.max(0,RF('idle',tm%1.32,DGT));
 sp('dg_'+n,x,y,u.f,u.fl);bar(x,y,p?-50:-42,18,u.hp/u.mx,'#6ae0f0');blessP(u)}
function foeP(e){const m=EN[e.k],fly=m.fly?-10-Math.round(Math.sin(tm*4+e.ph)*2):0,hop=e.hop>0?-Math.round(Math.sin(e.hop/.22*3.14)*7):0,lu=e.at<.24?Math.round(Math.sin(e.at/.24*3.14)*5)*e.f:0,st=held(e),n=e.k+'_'+(e.hold||st?0:Math.floor(tm*(m.sp>60?14:8)+e.ph)%4);shade(e.x,e.y,m.r*.8);const fy=e.pet>0?(m.fly?-10:0):fly+hop;sp(n,e.x,e.y,e.f,e.fl,st?0:lu,fy);const T0=fly-Math.round(m.h*MK),X=e.x*MK,Y=e.y*MK;
 if(e.pet>0)spG(n,e.x,e.y,e.f,0,fy,Math.min(1,(e.c0||0)/.22));
 if(e.bn&&!SHD){/* 푸른 불: 발밑 빛, 몸 둘레로 타오르는 불꽃, 머리 위 도깨비불 */g.globalAlpha=.3+Math.sin(tm*9+e.ph)*.08;disc2(e.x,e.y,m.r*1.25,m.r*.5,'#40b8ff');g.globalAlpha=1;const N=m.big?10:6;for(let i=0;i<N;i++){const f=(tm*1.3+i/N+e.ph)%1,a=i*2.4+e.ph,x=X+Math.round(Math.cos(a)*m.r*.8+Math.sin(tm*7+i)),y=Y+fly+1-Math.round(f*m.h*MK*.8);flame(x,y,f<.7?1:2,Math.floor(tm*10+i)%2,f>.8?.5:1)}
  flame(X,Y+T0-3-Math.round(Math.abs(Math.sin(tm*6+e.ph))),0,Math.floor(tm*9+e.ph)%2)}
 if(e.stn>0)for(let i=0;i<3;i++){const a=tm*5+i*2.1;bx(X+Math.cos(a)*7-1,Y+T0-3+Math.sin(a)*2,3,1,'#ffe070');bx(X+Math.cos(a)*7,Y+T0-4+Math.sin(a)*2,1,3,'#ffe070')}
 if(e.hp<e.mx)bar(e.x,e.y,T0-(e.bn?1:3)-(e.stn>0?6:0),m.big?26:12,e.hp/e.mx,'#ff5a4a')}
function fxG(f){/* 바닥 효과 */const q=f.t/f.D,x=f.x*MK,y=f.y*MK;if(f.k=='quake'){/* 땅이 작은 도트로 솟았다 가라앉는다. 그 자리 바닥 색을 그대로 떠서 쓴다 */for(const c of f.C){const p=(f.t-c.w)/c.l;if(p<=0||p>=1)continue;const h=Math.round(Math.sin(p*3.1416)*c.h);if(h<1)continue;bx(c.x,c.y,2,2,c.k);bx(c.x,c.y-h+1,2,h,c.s);bx(c.x,c.y-h-1,2,2,c.c)}}
 else if(f.k=='buff')sp('bfl'+(q<.5?0:1),f.x,f.y);
 else if(f.k=='chomp'){/* 콱! 양옆으로 튀는 짧은 금 */for(const s of[-1,1])for(let i=0;i<3;i++){const X=x+s*(15+q*12),L=Math.round((1-q)*7);bx(X-(s<0?L:0),y+1+(i-1)*(5+q*5),L,1,'#fff6c0')}}
 else if(f.k=='root'){const h=Math.round(Math.sin(Math.min(1,q)*3.14)*11);for(const[i,k]of[[-8,.7],[-4,1],[1,.8],[5,1],[8,.6]]){bx(x+i-1,y-h*k-1,4,h*k+2,'#261822');bx(x+i,y-h*k,2,h*k+1,'#8a5a3a')}}
 else if(f.k=='flag'){/* 갈 곳: 콕 찍히는 화살표 */const h=Math.round(Math.abs(Math.cos(q*7))*(1-q)*9);if(q<.85)for(let i=0;i<5;i++){bx(x-4+i-1,y-7-h+i-1,10-i*2+1,3,'#261822')}if(q<.85)for(let i=0;i<5;i++)bx(x-4+i,y-7-h+i,9-i*2,1,i<1?'#fff6d8':'#ffd070')}
 else if(f.k=='boom'){/* 도깨비불 터짐: 둘레에 불꽃이 들쭉날쭉 솟는다 */const R=f.R*MK;for(let i=0;i<11;i++){const a=i*2.4,d=R*(.15+(i*53%17)/20)*Math.min(1,q*3),k=(q-(i%4)*.06)/.76;if(k>0&&k<1)flame(x+Math.cos(a)*d,y+4+Math.sin(a)*d*EY-Math.round(Math.sin(k*3.14)*6),k<.5?0:k<.8?1:2,i%2,k>.8?.5:1)}}}
function fxT(f){/* 위에 뜨는 효과 */const q=f.t/f.D,x=f.x*MK,y=f.y*MK;if(f.k=='bless')for(let i=0;i<9;i++){const a=i*2.4,s=(q*1.4+i*.11)%1;if(s<q*1.4)bx(x+Math.cos(a)*(8+s*5),y+8-s*24+Math.sin(a)*4,i%3?1:2,i%3?1:2,i%2?'#ffe070':'#fffbe0')}
 else if(f.k=='hit'){const r=3+q*8;g.globalAlpha=1-q*q;for(let i=0;i<8;i++){const a=i*.785;bx(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,q<.5?2:1,q<.5?2:1,i%2?'#ffd040':'#ff6a3a')}if(q<.3)bx(x-3,y-3,6,6,'#fffbe0');g.globalAlpha=1}
 else if(f.k=='gaze'){/* 벅수의 눈빛 */const e=f.e,m=EN[e.k],x1=e.x*MK,y1=e.y*MK-m.h*MK*.5-(m.fly?10:0),n=Math.ceil(Math.hypot(x1-x,y1-y)/2);g.globalAlpha=1-q;for(const[w,c]of[[5,'#6a2ab0'],[3,'#c080ff'],[1,'#ffffff']])for(let i=0;i<=n;i++)bx(x+(x1-x)*i/n-(w-1)/2,y+(y1-y)*i/n-(w-1)/2,w,w,c);g.globalAlpha=1}
 else if(f.k=='jump'){/* 전염: 죽은 자리에서 푸른 불길이 치솟는다 */for(let i=0;i<7;i++){const a=i*.9,d=4+q*13;flame(x+Math.cos(a)*d,y+9+Math.sin(a)*d*.6-Math.sin(q*3.14)*7,q<.35?0:q<.7?1:2,i%2,q>.75?.5:1)}flame(x,y+8-q*12,q<.5?0:1,0);}
 else if(f.k=='puff'){for(let i=0;i<6;i++){const a=i*1.05,r=2+q*7;bx(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1-q*4,2,2,i%2?'#50d8ff':'#e0ffff')}}
 else if(f.k=='stab'){g.globalAlpha=1-q;for(const d of[-3,0,3])bx(x+(f.f>0?0:-16),y+d,16,1,d?'#d8f0c0':'#ffffff');g.globalAlpha=1}
 else if(f.k=='coin'||f.k=='minus'){g.globalAlpha=Math.min(1,(1-q)*2.5);num((f.k=='coin'?'+':'-')+f.n,f.x,f.y,-q*13,f.k=='coin'?f.c||'#b8f0ff':'#ff7a5a',f.k=='coin'?1:2);g.globalAlpha=1}}
function flagP(x,y,c){x*=MK;y*=MK;bx(x-1,y-16,3,17,'#261822');bx(x,y-15,1,15,'#d8b080');bx(x+1,y-16,9,7,'#261822');bx(x+1,y-15,8,5,c)}
function draw(){const Z=G0,sk=()=>Z.shk>0?Math.round(R2(-1.4,1.4)):0;TX=snap(VW/2-CX*MK)+sk();TY=snap(VH/2-CY*MK)+sk();g.setTransform(ML,0,0,ML,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#7ab05c';g.fillRect(0,0,VW,VH);base();if(IM.map.width)g.drawImage(IM.map,-MINI.map[0],-MINI.map[1]);sunGround();
 KRMAP.plot.forEach((p,i)=>{if(!twAt(i))plotB(p[0],p[1],kit().some(k=>Z.gold>=cost(k,0))&&!Z.over)});
 const s=sel;if(s&&s.t=='plot'&&pick){const p=KRMAP.plot[s.i];range(p[0],p[1],LV(pick,1).range,COL(pick))}if(s&&s.t=='tw'){range(s.o.x,s.o.y,lv(s.o).range,COL(s.o.k));if(pick=='up'&&LV(s.o.k,s.o.l+1).range!=lv(s.o).range){const R=LV(s.o.k,s.o.l+1).range*MK;ringP(s.o.x,s.o.y,R,R*EY,'#ffffff',1)}}
 for(const f of Z.fx)fxG(f);
 if(s&&s.t=='tw'&&s.o.k=='ro')flagP(s.o.rx,s.o.ry,'#e8483a');
 /* 서 있는 것: 발이 아래인 것이 앞 */
 const L=[{y:KRMAP.stone[1]+8,f(){sp('stone'+Math.min(3,Math.floor((1-Z.life/LIFE)*4)),KRMAP.stone[0],KRMAP.stone[1]+14,1,0,Z.hurt>0?Math.round(R2(-2,2)):0)}}];for(const t of Z.tw){L.push({y:t.y,f:()=>twP(t)});if(t.eat)L.push({y:t.y+(t.eat.t<MI?1:60),f:()=>{suckP(t);eatD(t)}})}for(const u of Z.us)if(!u.dead||u.hero)L.push({y:u.y,f:()=>u.hero?heroP(u):manP(u)});for(const e of Z.es)L.push({y:e.y,f:()=>foeP(e)});L.sort((a,b)=>a.y-b.y);shadows(L);for(const o of L)o.f();
 const rot=(b,f)=>{g.save();g.translate(snap(b.x*MK),snap(b.y*MK));g.rotate(b.an||0);f();g.restore()},R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(const b of Z.sh){if(b.w>0)continue;if(b.k=='tal')rot(b,()=>{const w=Math.floor(tm*16)%2;R(-6,-3,12,7,'#261822');R(-5,-2,10,5,'#ffe07a');R(-3,w-1,2,2,'#d83a2c');R(0,-w,2,2,'#d83a2c');R(3,w-1,1,2,'#d83a2c')});else if(b.k=='soul'){disc2(b.x,b.y,3,3,'#c88a20');disc2(b.x,b.y,2,2,'#ffe070');if(Math.random()<.4)Z.pt.push({x:b.x,y:b.y,vx:R2(-12,12),vy:R2(-16,0),t:.3,c:'#ffd84a'})}else if(b.k=='gun'){if(b.x1!=null)tracer(b.x0*MK,b.y0*MK,b.x1*MK,b.y1*MK,b.t/.07,9)}else if(b.k=='anv'){sp('anv'+Math.floor(tm*36)%24,b.x,b.y,b.x0<b.u.x?1:-1);for(let i=1;i<6;i++){const q=Math.max(0,b.t-i*.022)/b.D,X=b.x0+(b.u.x-b.x0)*q,Y=b.y0+(b.u.y-24-b.y0)*q-Math.sin(q*3.1416)*(34+b.D*60);bx(X*MK-1,Y*MK-1,i<3?3:2,i<3?3:2,i<3?'#ffd27a':'#ff7a3a')}}else if(b.k=='wild'){const q=MJ['wb'+b.n];g.setTransform(b.f<0?-ML:ML,0,0,ML,Math.round((TX+b.x*MK)*ML),Math.round((TY+b.y*MK)*ML));g.drawImage(IM.mini,q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);base();for(let i=1;i<4;i++)bx(b.x*MK-b.vx*MK*(.018+i*.008),b.y*MK-b.vy*MK*(.018+i*.008),i<2?2:1,1,i<2?'#ffd890':'#ff9a4a')}else if(b.k=='seed'){flame(b.x*MK,b.y*MK+5,b.big?0:1,Math.floor(tm*14)%2);if(Math.random()<.5)Z.pt.push({x:b.x,y:b.y,vx:R2(-14,14),vy:R2(-20,0),t:.4,c:'#50d8ff'},{x:b.x,y:b.y,vx:R2(-8,8),vy:R2(-8,4),t:.3,c:'#b8f4ff'})}else rot(b,()=>{const q=MJ.bolt;g.drawImage(IM.mini,q[0],q[1],q[2],q[3],-q[4],-q[5],q[2],q[3]);R(-14,0,5,1,'#ffe0a0');R(-18,0,3,1,'#ff9a4a')})}
 for(const p of Z.pt)bx(p.x*MK,p.y*MK,p.t>.25?2:1,p.t>.25?2:1,p.c);sunlight();for(const f of Z.fx)fxT(f);
 if(sel&&sel.t=='hero'&&!mode){/* 지신을 고르면 갈 수 있는 길을 점으로 보여 준다 */for(let d=20;d<LEN;d+=22){const p=at(2,d+tm*20%22);bx(p[0]*MK-2,p[1]*MK-2,4,4,'#261822');bx(p[0]*MK-1,p[1]*MK-1,2,2,['#ffe8a0','#ffb060','#ff8a70','#a0f0b0'][sel.i])}}
 if(mode=='gun'){/* 귀안개방: 쏠 줄을 화살촉으로 보여 준다 */const u=Z.us[3];if(!u.dead){const[f,a]=aim?gunA(u,...aim):[u.f,0],c=Math.cos(a)*f,s=Math.sin(a),n=Math.floor(GUN.R/20);for(const w of[-GUN.w,GUN.w])for(let d=24;d<GUN.R;d+=9)bx((u.x+c*d-s*w)*MK,(u.y+s*d+c*w)*MK,2,2,d/9%2<1?'#ffb060':'#3a2420');for(let i=2;i<n;i++){const d=i*20+tm*40%20;if(d>GUN.R)continue;for(let k=-3;k<=3;k++){const q=d-Math.abs(k)*2.4;bx((u.x+c*q-s*k*3)*MK,(u.y+s*q+c*k*3)*MK,2,2,'#ffe070')}}}}
 if(mode=='anv'){/* 모루 강타: 받을 수 있는 지신 머리 위에 화살표, 고른 쪽은 크게 */const w=aim&&anvTo(...aim);for(const i of[0,1,3]){const u=Z.us[i];if(u.dead)continue;const X=Math.round(u.x*MK),Y=Math.round(u.y*MK)-46-Math.round(Math.abs(Math.sin(tm*5))*4),k=u==w?5:3;for(let j=0;j<k;j++)bx(X-k+j-1,Y-k+j,(k-j)*2+3,2,'#261822');for(let j=0;j<k;j++)bx(X-k+j,Y-k+j,(k-j)*2+1,1,u==w?'#ffe070':'#c8a050')}}
 if(mode=='leap'){/* 도약베기: 뛸 수 있는 거리, 내려찍을 넓이, 날아갈 길 */const h=Z.us[1];if(!h.dead){aimR(h.x,h.y,LEAP.R,'#ffd070',0);if(aim){const[a,b]=leapTo(h,...aim),D=Math.hypot(a-h.x,b-h.y),H=46+D*.12;aimR(a,b,LEAP.r,'#ff5a2a',.26);for(let i=1;i<14;i++){const q=(i+tm*3%1)/15;const X=Math.round((h.x+(a-h.x)*q)*MK),Y=Math.round((h.y+(b-h.y)*q)*MK-Math.sin(q*3.14)*H-8);bx(X-2,Y-2,5,5,'#261822');bx(X-1,Y-1,3,3,'#ffd070');bx(X-1,Y-1,1,1,'#fff6d8')}}}}
 else if(aim&&mode){if(mode=='rally')flagP(aim[0],aim[1],sel&&ED(sel.o,aim[0],aim[1])<=lv(sel.o).range?'#e8483a':'#888');else range(aim[0],aim[1],26,'#e8c070')}
 g.setTransform(1,0,0,1,0,0)}
/* 조준 테두리: 어두운 테 두른 굵은 점선이 천천히 돈다 */
function aimR(x,y,R,c,a){const X=x*MK,Y=y*MK,r=R*MK,n=Math.round(r*6.28/9);if(a){g.fillStyle=c;g.globalAlpha=a;for(let j=-Math.floor(r*EY);j<=r*EY;j++){const w=Math.sqrt(1-(j/(r*EY))**2)*r;g.fillRect(Math.round(X-w),Math.round(Y+j),Math.round(w*2),1)}g.globalAlpha=1}for(const[o,k]of[[1,'#261822'],[0,c]])for(let i=0;i<n;i++)for(let s=0;s<4;s++){const w=(i+s*.15)/n*6.2832+tm*.25;bx(X+Math.cos(w)*r-1-(o?1:0),Y+Math.sin(w)*r*EY-1-(o?1:0),o?4:2,o?4:2,k)}}
/* 단추에 넣는 작은 그림 */
function icon(n,w,h,x,y,f){const c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),m=MJ[n];if(f)f(q);if(m)q.drawImage(IM.mini,m[0],m[1],m[2],m[3],x-m[4],y-m[5],m[2],m[3]);return c}
const tIcon=(c,k,l)=>{const q=c.getContext('2d'),w=icon(tn(k,Math.max(1,l),0),48,43,k=='ji'?26:24,{ch:56,ji:56,ro:56,gr:56}[k]||[0,60,65,74][Math.max(1,l)]);q.clearRect(0,0,48,43);q.drawImage(w,0,0);for(let i=0;i<l;i++){q.fillStyle='#261822';q.fillRect(i*8,36,7,7);q.fillStyle='#ffd84a';q.fillRect(1+i*8,37,5,5)}};
const iRain=q=>{/* 사방으로 튀는 당근 화살 */for(let i=0;i<8;i++){const a=i*.785+.2,c=Math.cos(a),s=Math.sin(a);for(let k=4;k<12;k++){q.fillStyle=k<6?'#5ac040':k<10?(k%2?'#ff8a34':'#ffb060'):'#fff0b8';const z=k<10&&k>5?2:1;q.fillRect(Math.round(13+c*k-z/2),Math.round(13+s*k-z/2),z,z)}}q.fillStyle='#c8302c';q.fillRect(11,11,4,4);q.fillStyle='#ffd84a';q.fillRect(12,12,2,2)};
const iLeap=q=>{/* 초승달 칼자국과 갈라진 땅 */const M=['..........1111......','.......11122221.....','......1.....12321...','.............12331..','..............12331.','..............123331','...............12331','...............12331','..............12331.','..............12331.','.............1233...','............1231....','..........1221......','....1..1111.........','4..44..44.4..44..4..','.4444444444444444...','...4..44..4..4.4....'],C={1:'#ff7a3a',2:'#ffd890',3:'#ffffff',4:'#c08a58'};M.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!='.'){q.fillStyle=C[c];q.fillRect(i+3,j+5,1,1)}}))};
const iGun=q=>{const m=MJ.dg_awk60;q.drawImage(IM.mini,m[0]+m[4]-12,m[1],30,26,-1,1,30,26)};
const iAnv=q=>{const d=(n,x,y)=>{const m=MJ[n];q.drawImage(IM.mini,m[0],m[1],m[2],m[3],x-m[4],y-m[5],m[2],m[3])};d('anv1',12,18);d('bup0',15,14)};
/* ── 단추 ── */
const $k=s=>el.querySelector(s);
const HTML=`<canvas id="krc"></canvas><div id="kru">
<div class="krt"><span class="krl"><i></i><b></b></span><span class="krg"><i></i><b></b></span><span class="krw"></span></div>
<div class="krr"><button data-k="spd" title="빠르게 (F)">1x</button><button data-k="pause" title="멈춤 (스페이스)"><i class="ps"></i></button></div>
<div class="krb"><button data-k="hero" title="토끼 고르기 (H)" style="--c:#ffd860"><canvas width="26" height="26"></canvas><u></u><s></s></button><button data-k="hero1" title="호랑이 고르기 (T)" style="--c:#ff9a50"><canvas width="26" height="26"></canvas><u></u><s></s></button><button data-k="hero2" title="소 고르기 (O)" style="--c:#ff6a50"><canvas width="26" height="26"></canvas><u></u><s></s></button><button data-k="hero3" title="개 고르기 (G)" style="--c:#7ae08a"><canvas width="26" height="26"></canvas><u></u><s></s></button></div><div class="krb krs"><button data-k="rain" title="광란의 윤무 (1)" style="--c:#ffd860"><canvas width="26" height="26"></canvas><s></s></button><button data-k="leap" title="도약베기 (2)" style="--c:#ff9a50"><canvas width="26" height="26"></canvas><s></s></button><button data-k="anv" title="모루 강타 (3)" style="--c:#ff6a50"><canvas width="26" height="26"></canvas><s></s></button><button data-k="gun" title="귀안개방 (4)" style="--c:#7ae08a"><canvas width="26" height="26"></canvas><s></s></button><button data-k="call" title="나무 병사 부르기 (5)" style="--c:#c08a58"><canvas width="26" height="26"></canvas><s></s></button></div>
<button class="krn" title="다음 웨이브 (N)" aria-label="다음 웨이브"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19"/></svg><i></i><b></b></button><div class="krm" hidden></div>
<div class="kre" hidden><div><b></b><em></em><p></p></div></div></div>`;
function hud(){const Z=G0;$k('.krl b').textContent=Z.life;$k('.krg b').textContent=Math.floor(Z.gold);$k('.krw').textContent=`${Z.w}/${WV.length}`;$k('[data-k=spd]').textContent=Z.spd+'x';$k('[data-k=pause]').classList.toggle('on',!!Z.pause);
 for(const i of[0,1,2,3]){const h=Z.us[i],hb=$k(`[data-k=${HB[i]}]`);hb.classList.toggle('on',!!sel&&sel.t=='hero'&&sel.i==i);hb.classList.toggle('no',!!h.dead);hb.querySelector('u').style.width=h.hp/h.mx*100+'%';hb.querySelector('s').textContent=h.dead?Math.ceil(h.dead):''}$k('[data-k=gun]').style.opacity=Z.us[3].dead?.45:1;$k('[data-k=anv]').style.opacity=Z.us[2].dead?.45:1;$k('[data-k=leap]').style.opacity=Z.us[1].dead?.45:1;$k('[data-k=rain]').style.opacity=Z.us[0].dead?.45:1;
 for(const[k,v,m]of[['rain',Z.rn,WHIRL.cd],['leap',Z.ln,LEAP.cd],['anv',Z.av,ANV.cd],['gun',Z.gn,GUN.cd],['call',Z.cl,CALLCD]]){const b=$k(`[data-k=${k}]`);b.style.setProperty('--p',v/m*100+'%');b.classList.toggle('no',v>0);b.classList.toggle('on',mode==k);b.querySelector('s').textContent=v>0?Math.ceil(v):''}
 const n=$k('.krn'),N=Z.nx;n.hidden=!N||!!Z.over;if(N){const e=WAY[0],p=toS(e[0],0),r=el.getBoundingClientRect();n.style.left=Math.max(40,Math.min(r.width-40,p[0]))+'px';n.style.top=Math.max(34,p[1]+34)+'px';n.style.setProperty('--q',Z.w?1-N.t/N.T:1);n.classList.toggle('fst',!Z.w);n.querySelector('b').textContent=WV[Z.w].reduce((a,o)=>a+o[1],0)}menuPos()}
let mKey='';function menu(){const m=$k('.krm'),s=sel;const key=!s||s.t=='hero'||mode?'':s.t=='plot'?'p'+s.i:'t'+s.o.i+s.o.l;if(!key){m.hidden=true;mKey='';return}
 if(mKey!=key){mKey=key;m.hidden=false;m.innerHTML=(s.t=='plot'?kit().map((k,i,A)=>`<button style="--c:${(i%4-(Math.min(4,A.length-(i>>2)*4)-1)/2)};--r:${A.length>4?(i>>2)-.5:0}" class="q" data-b="${k}"><canvas width="48" height="43"></canvas><b>${cost(k,0)}</b></button>`).join(''):`${s.o.l<3?`<button class="up" data-b="up"><canvas width="48" height="43"></canvas><b>${cost(s.o.k,s.o.l)}</b></button>`:''}${s.o.k=='ro'?'<button class="rl" data-b="rally" aria-label="병사 모이는 곳"><svg viewBox="0 0 20 20"><path d="M5 2v17M5 3h11l-3 4 3 4H5"/></svg></button>':''}<button class="sl" data-b="sell"><svg viewBox="0 0 20 20"><path d="M4 6h12l-1.500 12h-9zM7 6V3h6v3"/></svg><b>+${Math.floor(s.o.sp*SELL)}</b></button>`)+'<p hidden></p>';
  m.querySelectorAll('canvas').forEach(c=>{const k=c.parentNode.dataset.b;k=='up'?tIcon(c,s.o.k,s.o.l+1):tIcon(c,k,0)})}
 m.querySelectorAll('button').forEach(b=>{const k=b.dataset.b,c=k=='up'?cost(s.o.k,s.o.l):TW[k]?cost(k,0):0;b.classList.toggle('no',G0.gold<c);b.classList.toggle('on',pick==k)});
 const p=m.querySelector('p');if(pick){const k=pick=='up'?s.o.k:pick;const t=TW[k]?`<b>${TW[k].n}${pick=='up'?' '+(s.o.l+1)+'단계':''}</b>${pick=='up'?diff(s.o):`<i>${TW[k].abilityName}</i>${TW[k].e}<small>${stat(k,1).map(o=>`<u>${o.join(' ')}</u>`).join(' · ')}</small>`}`:pick=='sell'?'<b>되팔기</b>':'<b>모이는 곳</b>';if(p.dataset.v!=t){p.dataset.v=t;p.innerHTML=t}p.hidden=false}else if(s.t=='tw'){const k=TW[s.o.k],t=`<b>${k.n} ${s.o.l}단계</b><i>${k.abilityName}</i>${k.lore}`;if(p.dataset.v!=t){p.dataset.v=t;p.innerHTML=t}p.hidden=false}else p.hidden=true}
const pc=v=>Math.round(v*100)+'%',stat=(k,l)=>{/* 능력치를 사람 말로 */const q=LV(k,l),o=[];if(q.damage)o.push(['피해',q.damage.join('~')+(q.shots>1?'×'+q.shots:'')]);if(q.hp)o.push(['체력',q.hp]);if(q.pierce)o.push(['관통',q.pierce+'마리']);if(q.burn)o.push(['초당 불',q.burn]);if(q.spread!=null)o.push(['전염',q.spread?q.spread+'마리':'없음']);if(q.explode)o.push(['폭발',q.explode[1]?q.explode.join('~'):'없음']);if(k=='bs')o.push(['석화',q.duration+'초'],['굳은 적 피해','+'+pc(q.vulnerable)]);if(k=='ch')o.push(['기절',q.stun?q.stun+'초':'없음']);if(q.pull)o.push(['머금기',q.hold+'초'],['되돌리는 거리',q.pull],['마릿수',q.targetCount]);if(q.souls)o.push(['혼불','+'+pc(q.souls)]);if(q.haste!=null)o.push(['지신 공격속도','+'+pc(q.haste)],['지신 공격력','+'+pc(q.attack)]);if(q.cooldown)o.push([k=='ro'?'다시 나오기':'간격',q.cooldown+'초']);o.push(['범위',q.range]);return o},
 diff=t=>{const a=stat(t.k,t.l),b=stat(t.k,t.l+1);return b.filter((o,i)=>o[1]!=a[i][1]).map(o=>`${o[0]} ${a.find(p=>p[0]==o[0])[1]} → ${o[1]}`).join('<br>')};
function menuPos(){menu();const m=$k('.krm');if(m.hidden)return;const q=sel.t=='plot'?KRMAP.plot[sel.i]:[sel.o.x,sel.o.y],p=toS(q[0],q[1]-(sel.t=='tw'?40:0)),r=el.getBoundingClientRect(),u=UU,pad=84*u,px=(sel.t=='plot'?116:84)*u;m.style.left=Math.max(px,Math.min(r.width-px,p[0]))+'px';m.style.top=Math.max(pad,Math.min(r.height-pad,p[1]))+'px';{/* 설명 창: 아래가 모자라면 위로 */const b=m.querySelector('p'),T=Math.max(pad,Math.min(r.height-pad,p[1])),d=(sel.t=='plot'?78:104)*u;if(!b.hidden)m.classList.toggle('dn',T+d+b.offsetHeight>r.height-4&&T-d-b.offsetHeight>0||T>r.height*.62)}}
function act(k){const s=sel;if(k=='rally'){mode='rally';pick=null;return}if(k=='sell'){sell(s.o);sel=null}else if(k=='up'){if(build(s.o.i))sel=null}else if(build(s.i,k))sel=null;pick=null}
const cdOf=k=>k=='rain'?(G0.us[0].dead||G0.us[0].wh?1:G0.rn):k=='gun'?(G0.us[3].dead||G0.us[3].gn?1:G0.gn):k=='anv'?(G0.us[2].dead||G0.us[2].an||!anvTo(0,0)?1:G0.av):k=='leap'?(G0.us[1].dead||G0.us[1].lp?1:G0.ln):G0.cl;
const setMode=k=>{if(k&&cdOf(k)>0){sfx('fail');return}if(k=='rain'){/* 겨누지 않고 바로 */cast(k);mode=null;sel=null;pick=null;return}mode=mode==k?null:k;aim=null;sel=null;pick=null;if(k)sfx('put')},
 heroSel=(i=0)=>{mode=null;pick=null;if(G0.us[i].dead)return;HI=i;sel=sel&&sel.t=='hero'&&sel.i==i?null:{t:'hero',i};sfx('put')},pause=v=>{if(G0.over)return;G0.pause=v??!G0.pause;const e=$k('.kre');if(G0.pause){e.hidden=false;e.className='kre ps';e.querySelector('b').textContent='잠깐 멈춤';e.querySelector('em').innerHTML='';e.querySelector('p').innerHTML='<button data-e="go">계속</button><button data-e="re">다시</button><button data-e="out">지도로</button>'}else e.hidden=true};
function end(w){const Z=G0;Z.over=w?1:2;sel=null;mode=null;pick=null;sfx(w?'win':'lose');const n=w?(Z.life>=18?3:Z.life>=8?2:1):0;setTimeout(()=>{if(G0!=Z||!el)return;const e=$k('.kre');e.hidden=false;e.className='kre '+(w?'win':'no');e.querySelector('b').textContent=w?'지켜냈다!':'무너졌다';e.querySelector('em').innerHTML=w?[0,1,2].map(i=>`<i class="${i<n?'on':''}" style="animation-delay:${i*.18}s">★</i>`).join(''):`${Z.w}/${WV.length}`;e.querySelector('p').innerHTML='<button data-e="re">다시</button><button data-e="'+(w?'win':'out')+'">지도로</button>'},900)}
/* ── 누르기 ── */
function tap(x,y,tp){const[X,Y]=toW(x,y);if(G0.pause||G0.over)return;
 if(mode){if(mode=='rally'){if(rally(sel.o,X,Y)){fx('flag',X,Y,.6);sfx('put');mode=null;sel=null}else sfx('fail')}else if(cast(mode,X,Y))mode=null;aim=null;return}
 const on=(o,a,b,c)=>Math.abs(X-o[0])<a&&Y-o[1]>-b&&Y-o[1]<c;let b=null;KRMAP.plot.forEach((p,i)=>{const t=twAt(i);if(on(p,30,t?84:22,18))b=t?{t:'tw',o:t}:{t:'plot',i}});
 if(!mode)for(const i of[0,1,2,3]){const h=G0.us[i];if(!h.dead&&!h.lp&&on([h.x,h.y],20,50,10)&&!(sel&&sel.t=='hero'&&sel.i==i)){heroSel(i);return}}
 if(b&&!(sel&&sel.t=='hero'&&b.t=='tw')){const same=sel&&sel.t==b.t&&(b.t=='plot'?sel.i==b.i:sel.o==b.o);sel=same?null:b;pick=null;sfx('put');return}
 if(sel&&sel.t=='hero'){heroGo(X,Y,sel.i);if(tp!='mouse')sel=null;return}sel=null;pick=null}
let UU=1;const PT=new Map();
function bind(){let D=null;const c=cv,P=()=>[...PT.values()];
 c.addEventListener('pointerdown',e=>{if(e.button==2)return;try{c.setPointerCapture(e.pointerId)}catch{}PT.set(e.pointerId,{x:e.clientX,y:e.clientY});if(PT.size==1)D={x:e.clientX,y:e.clientY,mv:0,cx:CX,cy:CY};else if(PT.size==2){const[a,b]=P();D={z:Math.hypot(a.x-b.x,a.y-b.y),s:S,w:toW((a.x+b.x)/2,(a.y+b.y)/2),mv:1};PIN=1}if(mode)aim=toW(e.clientX,e.clientY)});
 c.addEventListener('pointermove',e=>{if(mode)aim=toW(e.clientX,e.clientY);const p=PT.get(e.pointerId);if(!p||!D)return;p.x=e.clientX;p.y=e.clientY;if(PT.size==2&&D.z){const[a,b]=P();S=Math.max(S0,Math.min(S0*2.5,D.s*Math.hypot(a.x-b.x,a.y-b.y)/D.z));zoomAt((a.x+b.x)/2,(a.y+b.y)/2,D.w)}else if(!D.z&&!mode){const dx=e.clientX-D.x,dy=e.clientY-D.y;if(Math.hypot(dx,dy)>9)D.mv=1;if(D.mv&&S>S0*1.02){const k=(devicePixelRatio||1)/S;CX=D.cx-dx*k;CY=D.cy-dy*k;view()}}});
 const up=e=>{const p=PT.get(e.pointerId);PT.delete(e.pointerId);if(!p)return;if(D&&!D.mv&&e.type=='pointerup')tap(e.clientX,e.clientY,e.pointerType);if(!PT.size){if(PIN){PIN=0;const r=Math.round(S);if(S<S0*1.12)S=S0;else if(r>=S0)S=r;view()}D=null}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('contextmenu',e=>{e.preventDefault();if(G0.pause||G0.over)return;if(mode||sel&&sel.t!='hero'){mode=null;sel=null;pick=null;return}heroGo(...toW(e.clientX,e.clientY),HI)});
 c.addEventListener('wheel',e=>{e.preventDefault();const w=toW(e.clientX,e.clientY),r=Math.round(S),n=e.deltaY<0?(S<r-.01?r:r+1):Math.ceil(S-1.001);S=Math.max(S0,Math.min(Math.max(S0*2.5,S0+1),n));zoomAt(e.clientX,e.clientY,w)},{passive:false});
 /* 스킬 단추: 누르고 맵을 누르거나, 끌어다 놓는다 */
 let SD=null;el.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-k=leap],[data-k=anv],[data-k=gun],[data-k=call]');if(b){SD={k:b.dataset.k,x:e.clientX,y:e.clientY,id:e.pointerId};try{b.setPointerCapture(e.pointerId)}catch{}}});
 el.addEventListener('pointermove',e=>{if(!SD||SD.id!=e.pointerId)return;if(!SD.on&&Math.hypot(e.clientX-SD.x,e.clientY-SD.y)>22&&!(cdOf(SD.k)>0)&&!G0.pause){SD.on=1;mode=SD.k;sel=null}if(SD.on)aim=toW(e.clientX,e.clientY)});
 el.addEventListener('pointerup',e=>{if(!SD)return;const q=SD;SD=null;if(q.on){SKIP=performance.now();const o=document.elementFromPoint(e.clientX,e.clientY);if(o==cv&&cast(q.k,...toW(e.clientX,e.clientY)));mode=null;aim=null}});let SKIP=0;
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(performance.now()-SKIP<80)return;const k=b.dataset.k,q=b.dataset.b,z=b.dataset.e;
  if(z){sfx('put');if(z=='go')pause(0);else if(z=='re')start();else close(z=='win');return}if(b.classList.contains('krn')){callWave();return}if(k=='pause'){pause();return}if(G0.pause||G0.over)return;
  if(k=='spd'){G0.spd=G0.spd==1?2:1;sfx('put')}else if(HB.includes(k))heroSel(HB.indexOf(k));else if(k)setMode(k);
  else if(q){/* 손가락: 한 번 누르면 설명과 범위, 한 번 더 누르면 세운다. 마우스: 올리면 설명, 누르면 바로 */if(e.pointerType=='mouse'||pick==q||q=='rally')act(q);else{pick=q;sfx('put')}}});
 el.addEventListener('pointerover',e=>{if(e.pointerType!='mouse')return;const b=e.target.closest('.krm button');if(b)pick=b.dataset.b;else if(!e.target.closest('.krm')&&pick)pick=null})}
function zoomAt(x,y,w){view();const q=toW(x,y);CX+=w[0]-q[0];CY+=w[1]-q[1];view()}
function key(e){if(!el||e.repeat)return;const k=e.code,E=()=>{e.preventDefault();e.stopPropagation()};if(k=='Space'){E();pause()}else if(k=='Escape'){E();if(mode||sel){mode=null;sel=null;pick=null}else pause()}else if(G0.pause||G0.over)return;else if(k=='Digit1')setMode('rain');else if(k=='Digit2')setMode('leap');else if(k=='Digit3')setMode('anv');else if(k=='Digit4')setMode('gun');else if(k=='Digit5')setMode('call');else if(k=='KeyH')heroSel(0);else if(k=='KeyT')heroSel(1);else if(k=='KeyO')heroSel(2);else if(k=='KeyG')heroSel(3);else if(k=='KeyN')callWave();else if(k=='KeyF')G0.spd=G0.spd==1?2:1}
/* ── 열고 닫기 ── */
function size(){if(!el)return;UU=Math.max(.82,Math.min(2.4,Math.min(el.clientWidth/844,el.clientHeight/390)*(el.clientHeight>600?.8:1)));el.style.setProperty('--u',UU);fit()}
function start(){G0=fresh();G0.us.push(...HN.map(mkHero));HI=0;sel=null;pick=null;mode=null;mKey='';$k('.kre').hidden=true;$k('.krm').hidden=true}
function frame(ms){raf=requestAnimationFrame(frame);{const d=ms-last*1000;if(last&&d>0&&d<200){FMS+=(d-FMS)*.02;if(FMS>26&&G0.t>4)SLOW=1}}const dt=Math.min(.05,ms/1000-last||0);last=ms/1000;if(!G0.man)run(dt);bgmTick(dt)}
function run(dt){tm+=dt;if(!G0.pause){for(let i=0;i<G0.spd;i++)step(Math.min(dt,.034));fxStep(dt)}draw();hud()}
function open(){if(el)return;auto=0;el=document.createElement('div');el.id='kr';el.innerHTML=HTML;document.body.appendChild(el);cv=$k('#krc');g=cv.getContext('2d');const pm=()=>{for(const[k,...a]of[['hero','rb_idle0',26,26,11,36],['rain','',26,26,0,0,iRain],['hero1','tg_idle0',26,26,12,36],['leap','',26,26,0,0,iLeap],['hero2','ox_idle0',26,26,10,39],['anv','',26,26,0,0,iAnv],['hero3','dg_idle0',26,26,11,37],['gun','',26,26,0,0,iGun],['call','man1_0',26,26,12,25]])$k(`[data-k=${k}] canvas`).getContext('2d').drawImage(icon(...a),0,0)};IM.mini.complete?pm():IM.mini.onload=pm;S=0;start();size();bind();addEventListener('resize',size);addEventListener('keydown',key,true);last=0;raf=requestAnimationFrame(frame)}
function close(win){cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('keydown',key,true);el.remove();el=null;PT.clear();auto=1;WREADY=0;const st=Q.MS().st;let from=null;
 if(win&&st>=(Q.S.m.wmx||1)&&st<WEND){/* 처음 깼으면 다음 판을 연다 (wideEnd와 같은 일) */Q.idleDay(1);Q.MS().farm=0;Q.S.m.wmx=Q.MS().st;NEWZ=wideJoin();from=wno(st)-1}
 Q.idleUnits();Q.setB(null);setMap();window.dispatchEvent(new Event('resize'));save();if(from!=null){showHub(from);if(NEWZ!=null){const t=NEWZ;NEWZ=null;setTimeout(()=>newZ(t),1700)}}else showHub()}
return{LEAP,TIGER,WHIRL,OX,ANV,GUN,road,open,close,set kit(v){KIT=v},JSD,ignite,cc,lv,get S(){return G0},get on(){return!!el},get slow(){return[SLOW,FMS]},build,sell,rally,cast,heroGo,callWave,step,draw,hud,run,at,LEN,TW,EN,WV,cost,view:()=>({S,S0,VW,VH,ML,CX,CY}),toS}})();
if(window.__g)window.__g.kr=KR;
