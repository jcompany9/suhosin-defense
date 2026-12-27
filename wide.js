/* ═════ 가로판 (주소 뒤에 ?wide): 마당 → 1-1 ~ 1-6. ?wide6 은 1-6 을 여섯 지신으로 겨루는 시험 ═════ */
/* 맵 그림: tools/tilemap.py 가 타일로 깔아 둔 것 (여백: 양옆 224, 위아래 128) */
import WM1 from './hub/wide_1_1.png';import WM2 from './hub/wide_1_2.png';import WM3 from './hub/wide_1_3.png';import WM4 from './hub/wide_1_4.png';import WM5 from './hub/wide_1_5.png';import WM6 from './hub/wide_1_6.png';import WMY from './hub/wide_yard.png';
const WIM=[WMY,WM1,WM2,WM3,WM4,WM5,WM6].map((s,i)=>{const m=new Image();if(WD){m.onload=()=>{if(!running&&!HUBON)return;if(i)setMap();else if(HUBON)ydPaint()};m.src=s}return m}),WEND=6/* 만든 데까지 */;
let RMASK=null/* 길만 주황색으로 칠한 그림: 지신을 옮길 때 때릴 수 있는 길을 보여 준다 */;
function roadMask(c){const P=Q.P(),x0=MW-160,w=P.W+320,h=P.H+80,y0=B0-40,s=c.getContext('2d').getImageData(x0,y0,w,h),a=s.data;for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],on=r>g+16&&g>b+8&&r>70&&r<200;a[i]=255;a[i+1]=158;a[i+2]=36;a[i+3]=on?255:0}/* 흙색만 골라 낸다 */
 const N=[];for(const k in P.R){const rt=P.R[k],L=rt.LEN*Q.KU;{const p=Q.at(rt,0);for(let x=0;x<160;x+=16)N.push([p[0]/K-x,p[1]/K])}/* 화면 왼쪽 밖까지 */for(let d=0;d<=L;d+=8){const p=Q.at(rt,d);N.push([p[0]/K,p[1]/K])}}const m=mk(c.width,c.height),g=m.getContext('2d');for(const[x,y]of N)g.fillRect(MW+x-17,B0+y-17,34,34);const t=mk(w,h);t.getContext('2d').putImageData(s,0,0);g.globalCompositeOperation='source-in';g.drawImage(t,x0,y0);return m}
function buildWide(){const P=Q.P(),m=WIM[Math.min(WEND,Q.MS().st)],c=mk(P.W+MW*2,B0+P.H+260),g=c.getContext('2d');g.fillStyle='#24492f';g.fillRect(0,0,c.width,c.height);if(m.complete&&m.width)g.drawImage(m,MW-(Q.MS().st==4?448:224)/* 1-4는 왼쪽 여백이 더 넓다 */,B0-128);try{RMASK=roadMask(c)}catch(e){RMASK=null}return c}

/* ───── 마당 (844×390): 왼쪽 원반, 오른쪽 수호물·지신 정보·장 고르기·시작 ───── */
const YW=844,YH=390;
function ydWide(el){const st=el.querySelector('#ydst');st.style.width=YW+'px';st.style.height=YH+'px';const dk=document.createElement('div');dk.id='yddk';dk.style.cssText='position:absolute;left:0;top:0;transform:translate(26px,-236px)';/* 원반과 지신들을 통째로 왼쪽 가운데로 */
 const at=(e,x,y)=>{if(e){e.style.left=x+'px';e.style.top=y+'px'}},q=s=>st.querySelector(s);
 for(const e of[...st.children]){if(e.classList.contains('ydfog')||(e.style.top=='150px'&&e.style.width=='180px')){e.remove();continue}if(e.style.top=='250px'){at(e,602,156);continue}if(e.style.top=='708px'){at(e,464,266);continue}
  if(/^yd(gd|g|s|inv|go|ms|ch)$/.test(e.id)||/^(sg|set|fs|inv|go|ms)$/.test(e.dataset.yd||'')||/영기|두루마리/.test(e.getAttribute('aria-label')||''))continue;dk.appendChild(e)}st.prepend(dk);
 at(q('#ydgd'),585,64);at(q('[data-yd=sg]'),605,70);at(q('[aria-label="영기"]'),16,12);at(q('[aria-label="두루마리"]'),110,12);at(q('[data-yd=set]'),778,10);at(q('[data-yd=fs]'),728,10);at(q('#ydinv'),INAPP?730:682,12);at(q('#ydms'),464,188);at(q('#ydgo'),464,324);q('#ydch').style.transform='translate(445px,200px)'}
function ydPaintW(){/* 마당 바탕: 타일로 깐 풀밭 한 장 */const el=$('yard'),W=el.clientWidth,H=el.clientHeight;if(!W)return;const s=Math.min(W/YW,H/YH),k=1.3*s,c=$('ydbg');c.width=Math.ceil(W/k);c.height=Math.ceil(H/k);const g=c.getContext('2d'),ox=(W-YW*s)/2/k,oy=(H-YH*s)/2/k;g.fillStyle='#24492f';g.fillRect(0,0,c.width,c.height);const m=WIM[0];if(m.complete&&m.width)g.drawImage(m,Math.round(ox-224),Math.round(oy-128));$('ydst').style.transform=`translate(${(W-YW*s)/2}px,${(H-YH*s)/2}px) scale(${s})`}

/* ───── 판 준비: 지신 여섯, 레벨은 늘 같게 (자리와 조합만 겨루게) ───── */
const WLV=13,WAT={3:[32,164],2:[32,228],6:[128,132],1:[32,100],9:[128,68],10:[256,164]}/* ?wide6 처음 앉는 곳 (일부러 입구 쪽에 몰아 둠) */,GRIDV=4/* 자리 칸이 바뀌면 올린다: 예전 자리 번호는 버린다 */;
function nearCell(x,z){let b=0,m=1e9;Q.seats().forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<m){m=d;b=i}});return b}
function wideInit(){const S=Q.S,m=S.m;if(m.gv!=GRIDV){m.gv=GRIDV;m.us=null}if(!WT6){/* 이야기대로: 기록 그대로 이어서 */m.mode='idle';m.map=0;const q=m.maps[0];q.st=Math.max(1,Math.min(WEND,q.st));q.farm=0;m.unl={spd:1};S.lab=null;Q.setWHP(1);return}m.mode='idle';m.map=0;m.maps[0].st=6;m.maps[0].farm=0;m.got=[...Array(12).keys()];const old=m.us;if(!old||!m.pick||m.pick.length<2){m.pick=Object.keys(WAT).map(Number);m.us={};for(const t in WAT)m.us[t]=nearCell(...WAT[t])}S.lv=Array(12).fill(WLV);m.xp=Array(12).fill(0);S.gold=0;S.tut=0;S.lab=null;m.unl={spd:1};S.spd=1;const f=STF();for(const k in DEVF)for(const x of DEVF[k])f[x]=1;f.c1t=f.c15r=f.c1r=1;Q.setWHP(WHPV)}
let WHPV=globalThis.WHPT||12;
function wideSeat(){/* 기억한 자리에 그대로 앉힌다 (자동 자리 정하기가 섞어 놓지 않게) */const m=Q.S.m,st=Q.MS().st;if(!WT6&&st>=5&&m.usm!=st){/* 새 판: 앞 판의 자리 번호는 뜻이 없다. 1-5는 무난한 자리에, 1-6부터는 입구에 세워 두고 직접 고르게 */m.usm=st;m.us={};Q.placed().forEach((u,i)=>{m.us[u.t]=nearCell(...(st==5?[[160,132],[288,164]]:[[32,164],[32,228]])[i%2])})}const us=m.us||{},L=Q.placed(),bz=new Set();for(const u of L){const s=us[u.t];if(s!=null&&Q.seats()[s]&&!bz.has(s)){bz.add(s);u._w=s}else u._w=-1}for(const u of L){if(u._w<0){u._w=Q.seats().findIndex((_,i)=>!bz.has(i));bz.add(u._w)}Q.sit(u,u._w);delete u._w}}
function wideGo(){wideUI();if(WT6){const t=$('title');t&&t.remove();running=1;wideSetup()}else A2.play()}
function wideSetup(){/* 판에 들어섬: 1-6부터는 자리를 먼저 고르고 시작을 누른다. 1-1~1-5는 이야기가 이끈다 */wideSeat();WREADY=WT6||Q.MS().st>=6?1:0;$('wend').hidden=true;if(!WT6)Q.setWHP(({5:1.3,6:1.25})[Q.MS().st]||1)/* 회오리가 일찍 열린 만큼 1-5부터 적을 튼튼하게 */;hud(1)}
function wideKeep(){/* 앉은 자리 기억 */const S=Q.S;S.m.us={};for(const u of Q.placed())S.m.us[u.t]=u.s}
function wideStart(){if(!Q.placed().length){sfx('fail');return}wideKeep();WREADY=0;DRW=0;if(DIN)close();drwApply();fsel=null;tipK='';sfx('great');save();hud(1)}
function wideEnd(w){wideKeep();sfx(w?'win':'lose');fsel=null;const B=Q.B,st=Q.MS().st,en=B.en/B.enm,wv=Math.min(Q.WVN(),B.h+1),more=w&&!WT6&&st<WEND,gd=Q.ROADM()?'길목':'수호물';
 if(WT6)wideInit();else if(more){Q.idleDay(1);Q.MS().farm=0}/* 이기면 다음 판. 지면 그 판을 다시 (앞 판으로 물러나지 않는다) */
 Q.idleUnits();Q.setB(null);setMap();size();if(more){wideSetup();save();banner('1-'+Q.MS().st,'',1500);return}
 wideSeat();WREADY=1;const e=$('wend');e.querySelector('b').textContent=w?'지켜냈다!':'무너졌다';e.querySelector('i').textContent=w?`${gd} ${Math.round(100*en)}%`:`1-${st} 웨이브 ${wv}/${Q.WVN()}`;e.classList.toggle('no',!w);$('why').hidden=WT6;e.hidden=false;save();hud(1)}
/* 왼쪽 지신 줄: 얼굴 여섯, 아래 막대는 스킬 준비 정도. 누르면 그 지신을 고른다. 빈 칸을 누르면 지신 창 */
function wideUI(){const w=$('w'),d=document.createElement('div');d.id='wui';d.innerHTML='<div id="wpt"></div><button id="wgo">시작</button><div id="wend" hidden><div><b></b><i></i><p><button id="wre">다시</button><button id="why">마당</button></p></div></div>';w.appendChild(d);
 $('wgo').onclick=wideStart;$('wre').onclick=()=>{sfx('put');wideSetup()};$('why').onclick=()=>{sfx('put');$('wend').hidden=true;showHub()};
 $('wpt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t===''){A2.dtab('z');return}const u=Q.placed().find(x=>x.t==+t);if(u){fsel=fsel==u?null:u;tipK='';sfx('put');hud(1)}};
 w.style.setProperty('--go',`url(${YD_GO})`);const rot=document.createElement('div');rot.id='wrot';rot.innerHTML='<p>화면을 가로로 돌려 주세요</p>';rot.onclick=()=>fsOn(1);document.body.appendChild(rot);setInterval(widePt,150)}
let wpK='';function widePt(){const L=[...Q.placed()].sort((a,b)=>Q.S.m.pick.indexOf(a.t)-Q.S.m.pick.indexOf(b.t)),k0=L.map(u=>u.t).join();let k=k0;const e=$('wpt');if(!e)return;$('wui').style.display=HUBON?'none':'';const NS=WT6?Q.shCap():Math.min(Q.shCap(),Q.S.m.got.length)/* 만난 지신 수만큼만 칸을 보인다 */;k+=NS;if(k!=wpK){wpK=k;e.innerHTML=Array.from({length:NS},(_,i)=>{const u=L[i];return u?`<button data-t="${u.t}" aria-label="${Q.TY[u.t].n}"><img src="${PF[u.t]}" alt=""><s><i></i></s></button>`:'<button data-t="" class="em" aria-label="지신 넣기">+</button>'}).join('')}
 L.forEach((u,i)=>{const b=e.children[i];if(!b)return;const p=u.uc>0?Math.max(0,1-u.uc/(Q.UCD*Q.stat(u.t).c)):1;b.querySelector('i').style.width=(p*100).toFixed(0)+'%';b.classList.toggle('rd',p>=1);b.classList.toggle('on',fsel==u)});$('wgo').hidden=!WREADY||!$('wend').hidden||!!DRW||!!open}

/* ───── 가로판 연출 ───── */
function blk(on,ms){/* 화면 전체 까만 막: 1이면 바로 까맣게, 0이면 ms 동안 서서히 걷힘 */let e=$('wblk');if(!e){e=document.createElement('div');e.id='wblk';e.style.cssText='position:fixed;inset:0;z-index:58;background:#000;pointer-events:none';document.body.appendChild(e)}e.style.transition=on?'':`opacity ${ms}ms linear`;e.style.opacity=on?1:0}
function wispLine(N,at){/* 연출용 도깨비불 N마리 */const W=[];for(let k=0;k<N;k++){Q.spawn(k%3==1?'n':'f');const e=Q.B&&Q.B.es[Q.B.es.length-1];if(!e)continue;e.cutL=1;e.cutF=1;at(e,k);W.push(e)}return W}
async function cut12W(u){/* 1-2: 어둠 속에서 도깨비불만 비추고, 길을 따라 걸어간다 → 밝아지며 오른쪽에서 토끼가 달려옴 → 자리 잡고 대사 → 그대로 시작 */const f=STF();f.c1w2=1;f.c1w=1;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);blk(1);hideU(u);camOff();
 const R0=Q.P().R[0],KU=Q.KU,on=R0.on*KU,s1=nearCell(192,108),[tx,tz]=Q.seats()[s1],N=8,rn=(a,b)=>a+Math.random()*(b-a);
 const W=wispLine(N,(e,k)=>{e.d=on+(20+(N-1-k)*17+rn(-4,4))*KU;e.oy=rn(-9,9)*KU;e.ox=rn(-5,5)*KU;e.lim=e.d+150*KU});let sp=1;
 const mv=()=>{for(const e of W){if(e.dead)continue;if(e.d<e.lim)e.d+=.95*sp*KU;const p=Q.at(Q.PR(e),e.d);e.x=p[0]+e.ox;e.y=p[1]+e.oy}};mv();const iv=setInterval(mv,33);
 cutMask(1,1);CMASK.spot=0;await wait(300);blk(0,CUTSKIP?1:700);await wait(2400);
 cutMask(0,CUTSKIP?1:900);
 if(!CUTSKIP){/* 토끼: 오른쪽 화면 밖에서 자리까지 */const rr=document.createElement('i');rr.className='rrun rrun2';rr.style.backgroundImage=`url(${RRUN_PNG})`;rr.style.zIndex=59;document.body.appendChild(rr);
  const x0=VW-ox+30,D=1500,t0=performance.now();while(!CUTSKIP){const v=Math.min(1,(performance.now()-t0)/D),x=x0+(tx-x0)*v,p=scr(x,0,tz),q=scr(x+K,0,tz);if(p&&q){const s=Math.abs(q[0]-p[0]);rr.style.left=p[0]+'px';rr.style.top=p[1]+'px';rr.style.transformOrigin='50% 88%';rr.style.transform=`translate(-50%,-88%) scale(${-s},${s})`}if(v>=1)break;await wait(16)}rr.remove()}
 if(CMASK){CMASK=null;$('cutm').hidden=true}showU(u,s1);u.f=-1;sp=.35;await wait(350);await say('c12a');
 clearInterval(iv);for(const e of W){e.cutL=0;e.cutF=0;e.ox=e.oy=0}/* 그대로 진짜 적이 되어 걸어간다 */blk(0,1);skipBtn(0);CUTSKIP=0;CUT=0;STY=0}
async function cut13W(u){/* 1-3: 맵은 완전히 까맣게, 도깨비불과 토끼만 보인다. 도깨비불이 이미 지나가는 중에 밝아짐 → 토끼가 화면 가운데로 떨어져 착지 → 연사로 정리 → 도트로 흩어져 사라짐 → 맵이 밝아지고 수호물 곁에 나타남 */const f=STF();f.c13w=1;f.c1a=1;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);DKM=1;Pp=[];blk(1);hideU(u);camOff();
 const PT=Q.P().PT,end=PT[PT.length-1],s1=nearCell(end[0]-8,end[1]+76),rn=(a,b)=>a+Math.random()*(b-a),cx=Math.round(VW/2-ox),cz=Math.round(VH/2-oy+18),N=14;
 const W=wispLine(N,(e,k)=>{e.x=cx-190+k*17+rn(-7,7);e.zz=cz+(k%2?1:-1)*rn(26,64)+(k%2?6:-6);e.y=e.zz;e.sp=rn(.75,1.15);e.ph=rn(0,6)});
 const iv=setInterval(()=>{for(const e of W)if(!e.dead){if(e.stop==null||e.x<e.stop)e.x+=e.sp;e.y=e.zz+Math.sin(performance.now()/300+e.ph)*2}},33);
 await wait(350);blk(0,CUTSKIP?1:800);await wait(1300);
 if(!CUTSKIP){/* 떨어져 착지 */const H=cz+oy+20,D=420,t0=performance.now();sfx('swd');while(!CUTSKIP){const v=Math.min(1,(performance.now()-t0)/D);RSIT={x:cx,z:cz,dir:1,h:H*(1-v*v)};if(v>=1)break;await wait(16)}
  if(!CUTSKIP){sfx('thud');shake=Math.max(shake||0,.35);burst(cx,2,cz,22,130,['#cfd8e8','#8a94a8','#ffffff'],{g:120,t:.45});await wait(450)}}
 RSIT=null;if(!CUTSKIP){CUTH=-1;u.hidT=0;u.x=cx;u.y=cz;u.f=1;await wait(250);Q.FX.on('yeonsa',u,{W:.55,n:36,gap:.035});await wait(550);
  for(let s=0;s<60&&!CUTSKIP;s++){const L=W.filter(e=>!e.dead);if(!L.length)break;const e=L.reduce((a,b)=>Math.hypot(a.x-cx,a.y-cz)<Math.hypot(b.x-cx,b.y-cz)?a:b);Q.FX.on('yshot',u,{x:e.x,y:e.y,fl:.1});e.hits=(e.hits||0)+1;await wait(35);if(e.hits>=2){e.dead=1;Q.FX.on('kill',e)}}
  await wait(500);await say('c13a');
  if(!CUTSKIP){/* 왼쪽에서 훨씬 큰 무리가 밀려온다: 토끼 둘레는 비워 둔다 */u.f=-1;sfx('fire');const H=wispLine(34,(e,k)=>{e.x=cx-VW/2-20-(k%9)*26-rn(0,40);e.zz=cz-VH*.42+(k*37%100)/100*VH*.8+rn(-6,6);e.y=e.zz;e.sp=rn(3.2,4.6);e.ph=rn(0,6);e.stop=cx-56-(k%7)*rn(16,24)});W.push(...H);await wait(900);shake=Math.max(shake||0,.3)}
  await say('c13b');await wait(150);
  if(!CUTSKIP){/* 도트로 흩어진다 */dotAway(cx,cz,()=>hideU(u));sfx('up');await wait(1100);for(const e of W){e.stop=null;e.sp=rn(9,13)}/* 토끼가 사라지자 그대로 밀고 지나간다 */sfx('fire');await wait(1100)}}
 clearInterval(iv);for(const e of W)e.dead=1;if(Q.B)Q.B.es=Q.B.es.filter(e=>!W.includes(e))/* 연출용이라 뒤처리 없이 뺀다 */;RSIT=null;DOTS=null;hideU(u);blk(0,1);
 if(!CUTSKIP){const t0=performance.now();while(!CUTSKIP&&DKM>0){DKM=1-Math.min(1,(performance.now()-t0)/900);await wait(16)}}DKM=0;
 CUTH=-1;showU(u,s1);await wait(300);Q.FX.on('sgglow',{});await wait(500);skipBtn(0);CUTSKIP=0;CUT=0;STY=0}
async function cut14W(u){/* 1-4: 앞으로 커질 맵을 넓게 보여 줌 → 왼쪽 시작점에서 씨름꾼이 나와 체력 도깨비를 던짐 → 날아가는 동안 화면이 1-4 맵으로 당겨짐 → 쿵 → 넷 더 → 시작 */const f=STF();f.c13t=1;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);blk(1);camOff();
 const PT=Q.P().PT,end=PT[PT.length-1],L=Q.P().R[0].LEN*Q.KU;Q.sit(u,nearCell(352,132));
 const fly=async(e,dur)=>{const t0=performance.now();while(!CUTSKIP&&e.tw){const v=Math.min(1,(performance.now()-t0)/dur),w=e.tw;w.q=v;e.x=w.x0+(w.x1-w.x0)*v;e.y=w.y0+(w.y1-w.y0)*v;if(v>=1)break;await wait(16)}Q.twLand(e)};
 if(!CUTSKIP){WVIEW=1.5;size();const XL=-OXV/* 화면 왼쪽 끝의 맵 좌표 */,z=42;await wait(150);blk(0,600);await wait(1200);
  const x0=XL-50,x1=XL+78;let t0=performance.now();while(!CUTSKIP){const v=Math.min(1,(performance.now()-t0)/1300);SSR={x:x0+(x1-x0)*v,z,f:Math.floor((performance.now()-t0)/110)%8};if(v>=1)break;await wait(16)}
  if(!CUTSKIP){SSR.f=8;sfx('thud');await wait(600)}
  if(!CUTSKIP){SSR.f=9;shake=Math.max(shake||0,.25);sfx('swd');const e=Q.throwIn('g',L*.8,SSR.x+40,SSR.z-70,1.8,130),p=fly(e,1800);await wait(450);
   /* 넓은 그림을 1-4 크기까지 당긴다: 다 당기면 평소 화면과 똑같은 자리 */const r=box.getBoundingClientRect(),k=VW/WV0[0];cvs.style.transformOrigin='0 0';cvs.style.transition='transform 1.3s cubic-bezier(.45,0,.35,1)';cvs.style.transform=`translate(${-(VW-WV0[0])/VW*r.width*k}px,${-(VH-WV0[1])/2/VH*r.height*k}px) scale(${k})`;await p;await wait(150)}}
 SSR=null;WVIEW=0;size();camOff();blk(0,1);await wait(300);await say('c14a');
 if(!CUTSKIP){const P=[];for(let k=0;k<4;k++){const[d,x,y]=Q.throwPick(),e=Q.throwIn('g',d,x,y,1,100);P.push(fly(e,900));await wait(260)}await Promise.all(P)}
 await wait(500);skipBtn(0);CUTSKIP=0;CUT=0;STY=0}
async function tigerHunt(tg,tx,ty,L){/* 1-4 끝: 호랑이는 안 보이는 채로 인게임과 똑같은 피의 사냥이 먼저 터진다 → 적이 다 쓰러진 뒤 호랑이가 날아와 착지 */
 const hx=tg.x,hy=tg.y;tg.x=tx;tg.y=ty;const go=Q.cutHunt(tg,L);tg.x=hx;tg.y=hy/* 큰 호랑이만 착지할 자리에 뜨고 지신은 아직 화면 밖 */;
 if(go){let last=performance.now(),end=.45;while(!CUTSKIP){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;const on=Q.cutStep(dt);if(on)end=.45;else if((end-=dt)<=0)break/* 할퀸 자국이 사라질 때까지 */;await wait(16)}}
 for(const e of L)if(!e.dead){e.dead=1;e.gone=1}tg.tc=null;tg.hold=0;if(Q.B){Q.B.nq=[];Q.B.tfx=[];Q.B.rake=[];Q.B.cutH=0}
 const im=document.createElement('img');im.src=TIGER_PNG;im.style.cssText='position:fixed;z-index:57;image-rendering:pixelated;pointer-events:none;transform-origin:50% 90%';document.body.appendChild(im);const t0=performance.now(),D=700;
 while(!CUTSKIP){const p=scr(tx,0,ty),q=scr(tx+K,0,ty),sc=p&&q?Math.abs(q[0]-p[0]):1,v=Math.min(1,(performance.now()-t0)/D);if(p){im.style.left=p[0]-innerWidth*.7*(1-v)+'px';im.style.top=p[1]-innerHeight*.45*(4*v*(1-v))-(1-v)*innerHeight*.15+'px';im.style.transform=`translate(-50%,-90%) scale(${sc})`}if(v>=1)break;await wait(16)}
 tg.x=tx;tg.y=ty;tg.f=1;shake=Math.max(shake||0,.5);burst(tx,6,ty,26,110,['#d8c8a8','#8a7050','#fff'],{g:20,t:.5});sfx('thud');await wait(450);im.remove();tg.hidT=0;await wait(350)}

/* 가로판 대사: 화면에 보이는 걸 설명하지 않는다. 한 줄씩 짧게 (토끼 = 욱하는 농부, 호랑이 = 뻔뻔한 이웃) */
if(WD)Object.assign(STL,{c11a:[['토끼','잘 컸다, 내 새끼들.','h']],c11b:[['토끼','……','o'],['토끼','어떻게 키웠는데!','a']],c11c:[['토끼','너네 다 이리 와.','a']],
 c12a:[['토끼','어디까지 도망가나 보자.','a'],['토끼','잠깐, 저 위는 수호물인데?','o']],
 c13a:[['토끼','후, 끝.','z']],c13b:[['토끼','끊임없이 몰려오는데?!','o']],
 c14a:[['토끼','뭐...뭐야?!','o']],c14L:[['토끼','당근도 못 지키고…','w'],['토끼','이것도 못 지키나.','w']],
 c14t:[['호랑이','여긴 도깨비냐?!'],['토끼','무슨 소리야?!','o']],c14u:[['호랑이','일단 저놈들부터 막자고.']]});
async function cut11W(u){/* 1-1: 제목 → 당근밭을 돌보는 토끼 → 도깨비불 떼가 밭을 태우며 지나감 → 맨 앞줄만 살아남음 → 욱해서 활을 들고 자리에 섬 → 바로 시작 */const S=Q.S,f=STF();f.c1o=1;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);blk(1);hideU(u);camOff();
 const X=stX(),Z=sty(),rn=(a,b)=>a+Math.random()*(b-a);FBX=-1e9;RSIT={x:X,z:Z-19,dir:0};const fp=scr(X,0,Z-8);camTo(fp,1.8,0);
 await chTitle('제1장','춘화산');blk(0,CUTSKIP?1:600);await wait(900);await say('c11a');await wait(250);
 if(!CUTSKIP){/* 왼쪽에서 날아와 밭 위를 지나 오른쪽 산으로 */const W=wispLine(11,(e,k)=>{e.x=X-150-k*17-rn(0,10);e.zz=Z-34+(k*5%11)*5.4;e.y=e.zz;e.sp=rn(4.4,5)});RSIT.dir=2;sfx('fire');let front=-1e9,snd=0;
  const iv=setInterval(()=>{for(const e of W)if(!e.dead){e.x+=e.sp;e.y=e.zz+Math.sin(e.x/16)*3;front=Math.max(front,e.x)}const x0=X-50,x1=X+50;if(front>x0){const p=FBX;FBX=Math.min(x1+10,Math.max(FBX,front-14));if(p<x1){for(let i=0;i<3;i++)burst(Math.min(x1,FBX)-rn(0,16),4,Z-30+rn(0,26),4,46,['#ffb040','#ff6a2a','#9ae0ff','#3a80ff'],{g:-60,t:.55});if(++snd%5==0)sfx('fire');shake=Math.max(shake||0,.12)}if(front>X&&RSIT)RSIT.dir=6}},33);
  await wait(2700);clearInterval(iv);for(const e of W)e.dead=1;if(Q.B)Q.B.es=Q.B.es.filter(e=>!W.includes(e));
  for(let i=0;i<5;i++)burst(X+rn(-40,40),4,Z-28+rn(0,22),3,16,['#6a6a72','#3a3a42','#8a8a92'],{g:-26,t:1});await wait(700)}
 FBX=null;await say('c11b');
 let s0=0,m=1e9;for(const i of openSeats()){const[x,z]=Q.seats()[i],d=Math.hypot(x-320,z-164)/* 밭이 안 닿는 오른쪽 자리: 밭이 맞으면 옮기는 걸 배운다 */;if(d<m){m=d;s0=i}}
 camTo(null,1,CUTSKIP?0:.7);const R0=Q.P().R[0],on=R0.on*Q.KU,LEN=R0.LEN*Q.KU;for(let k=0;k<9;k++){Q.spawn('f');const e=Q.B&&Q.B.es[Q.B.es.length-1];if(!e)continue;e.d=k<3?LEN*(.74+k*.035):on+10+(k-3)*(LEN*.36/6)/* 셋은 벌써 밭 가까이 */;const p=Q.at(Q.PR(e),e.d);e.x=p[0];e.y=p[1]}/* 또 몰려온다 */
 await wait(500);RSIT=null;showU(u,s0);u.f=-1;await wait(250);await say('c11c');camOff();blk(0,1);skipBtn(0);CUTSKIP=0;CUT=0;f.lv0=S.lv[3];f.s0=s0;STY=0;
 tutRun([{t:'지신을 클릭합니다.',on:()=>{fsel=null},at:()=>wpt(u.x,u.y,26),r:34,until:()=>fsel==u},
  {t:'원 안에 들어온 적을 공격합니다.',on:()=>{fsel=u},off:()=>{fsel=null},at:()=>wpt(u.x,u.y,0),r:()=>{const a=wpt(u.x,u.y,0),b=wpt(u.x+Q.rng(u),u.y,0);return a&&b?Math.abs(b[0]-a[0]):60},tap:1}],()=>{f.t11a=1})}
async function moreCome(){/* 1-4 끝: 화면이 물러나면 길 왼쪽에서 새 무리가 온다 → "일단 저놈들부터" */if(!CUTSKIP){camTo(null,1,.8);const R0=Q.P().R[0],KU=Q.KU,on=R0.on*KU,W=wispLine(10,(e,k)=>{e.d=on-(k*17)*KU;e.ox=(Math.random()-.5)*8*KU;e.oy=(Math.random()-.5)*14*KU});const mv=()=>{for(const e of W){e.d+=1.5*KU;const p=Q.at(Q.PR(e),Math.max(0,e.d));e.x=p[0]+e.ox-Math.max(0,-e.d);e.y=p[1]+e.oy}};mv();const iv=setInterval(mv,33);sfx('fire');await wait(1000);await say('c14u');setTimeout(()=>clearInterval(iv),1100)}}
