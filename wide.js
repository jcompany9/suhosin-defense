/* ═════ 가로판 (주소 뒤에 ?wide): 마당 → 1-1 ~ 1-6. ?wide6 은 1-6 을 여섯 지신으로 겨루는 시험 ═════ */
/* 맵 그림: tools/tilemap.py 가 타일로 깔아 둔 것 (여백: 양옆 224, 위아래 128) */
import WM1 from './hub/wide_1_1.png';import WM2 from './hub/wide_1_2.png';import WM3 from './hub/wide_1_3.png';import WM4 from './hub/wide_1_4.png';import WM5 from './hub/wide_1_5.png';import WM6 from './hub/wide_1_6.png';import WMY from './hub/wide_yard.png';
const WIM=[WMY,WM1,WM2,WM3,WM4,WM5,WM6].map((s,i)=>{const m=new Image();if(WD){m.onload=()=>{if(!running&&!HUBON)return;if(i)setMap();else if(HUBON)ydPaint()};m.src=s}return m}),WEND=6/* 만든 데까지 */;
function buildWide(){const P=Q.P(),m=WIM[Math.min(WEND,Q.MS().st)],c=mk(P.W+MW*2,B0+P.H+260),g=c.getContext('2d');g.fillStyle='#24492f';g.fillRect(0,0,c.width,c.height);if(m.complete&&m.width)g.drawImage(m,MW-224,B0-128);return c}

/* ───── 마당 (844×390): 왼쪽 원반, 오른쪽 수호물·지신 정보·장 고르기·시작 ───── */
const YW=844,YH=390;
function ydWide(el){const st=el.querySelector('#ydst');st.style.width=YW+'px';st.style.height=YH+'px';const dk=document.createElement('div');dk.id='yddk';dk.style.cssText='position:absolute;left:0;top:0;transform:translate(26px,-236px)';/* 원반과 지신들을 통째로 왼쪽 가운데로 */
 const at=(e,x,y)=>{if(e){e.style.left=x+'px';e.style.top=y+'px'}},q=s=>st.querySelector(s);
 for(const e of[...st.children]){if(e.classList.contains('ydfog')||(e.style.top=='150px'&&e.style.width=='180px')){e.remove();continue}if(e.style.top=='250px'){at(e,602,156);continue}if(e.style.top=='708px'){at(e,464,266);continue}
  if(/^yd(gd|g|s|inv|go|ms|ch)$/.test(e.id)||/^(sg|set|fs|inv|go|ms)$/.test(e.dataset.yd||'')||/영기|두루마리/.test(e.getAttribute('aria-label')||''))continue;dk.appendChild(e)}st.prepend(dk);
 at(q('#ydgd'),585,64);at(q('[data-yd=sg]'),605,70);at(q('[aria-label="영기"]'),16,12);at(q('[aria-label="두루마리"]'),110,12);at(q('[data-yd=set]'),778,10);at(q('[data-yd=fs]'),728,10);at(q('#ydinv'),INAPP?730:682,12);at(q('#ydms'),464,188);at(q('#ydgo'),464,324);q('#ydch').style.transform='translate(445px,200px)'}
function ydPaintW(){/* 마당 바탕: 타일로 깐 풀밭 한 장 */const el=$('yard'),W=el.clientWidth,H=el.clientHeight;if(!W)return;const s=Math.min(W/YW,H/YH),k=1.3*s,c=$('ydbg');c.width=Math.ceil(W/k);c.height=Math.ceil(H/k);const g=c.getContext('2d'),ox=(W-YW*s)/2/k,oy=(H-YH*s)/2/k;g.fillStyle='#24492f';g.fillRect(0,0,c.width,c.height);const m=WIM[0];if(m.complete&&m.width)g.drawImage(m,Math.round(ox-224),Math.round(oy-128));$('ydst').style.transform=`translate(${(W-YW*s)/2}px,${(H-YH*s)/2}px) scale(${s})`}

/* ───── 판 준비: 지신 여섯, 레벨은 늘 같게 (자리와 조합만 겨루게) ───── */
const WLV=13,WAT={3:[32,140],2:[32,236],6:[96,172],1:[32,108],9:[128,140],10:[64,236]}/* ?wide6 처음 앉는 곳 (일부러 입구 쪽에 몰아 둠) */,GRIDV=2/* 자리 칸이 바뀌면 올린다: 예전 자리 번호는 버린다 */;
function nearCell(x,z){let b=0,m=1e9;Q.seats().forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<m){m=d;b=i}});return b}
function wideInit(){const S=Q.S,m=S.m;if(m.gv!=GRIDV){m.gv=GRIDV;m.us=null}if(!WT6){/* 이야기대로: 기록 그대로 이어서 */m.mode='idle';m.map=0;const q=m.maps[0];q.st=Math.max(1,Math.min(WEND,q.st));q.farm=0;m.unl={spd:1};S.lab=null;Q.setWHP(1);return}m.mode='idle';m.map=0;m.maps[0].st=6;m.maps[0].farm=0;m.got=[...Array(12).keys()];const old=m.us;if(!old||!m.pick||m.pick.length<2){m.pick=Object.keys(WAT).map(Number);m.us={};for(const t in WAT)m.us[t]=nearCell(...WAT[t])}S.lv=Array(12).fill(WLV);m.xp=Array(12).fill(0);S.gold=0;S.tut=0;S.lab=null;m.unl={spd:1};S.spd=1;const f=STF();for(const k in DEVF)for(const x of DEVF[k])f[x]=1;f.c1t=f.c15r=f.c1r=1;Q.setWHP(WHPV)}
let WHPV=globalThis.WHPT||10;
function wideSeat(){/* 기억한 자리에 그대로 앉힌다 (자동 자리 정하기가 섞어 놓지 않게) */const m=Q.S.m,st=Q.MS().st;if(!WT6&&st>=5&&m.usm!=st){/* 새 판: 앞 판의 자리 번호는 뜻이 없다. 1-5는 무난한 자리에, 1-6부터는 입구에 세워 두고 직접 고르게 */m.usm=st;m.us={};Q.placed().forEach((u,i)=>{m.us[u.t]=nearCell(...(st==5?[[160,140],[288,204]]:[[32,140],[32,236]])[i%2])})}const us=m.us||{},L=Q.placed(),bz=new Set();for(const u of L){const s=us[u.t];if(s!=null&&Q.seats()[s]&&!bz.has(s)){bz.add(s);u._w=s}else u._w=-1}for(const u of L){if(u._w<0){u._w=Q.seats().findIndex((_,i)=>!bz.has(i));bz.add(u._w)}Q.sit(u,u._w);delete u._w}}
function wideGo(){wideUI();if(WT6){const t=$('title');t&&t.remove();running=1;wideSetup()}else A2.play()}
function wideSetup(){/* 판에 들어섬: 1-6부터는 자리를 먼저 고르고 시작을 누른다. 1-1~1-5는 이야기가 이끈다 */wideSeat();WREADY=WT6||Q.MS().st>=6?1:0;$('wend').hidden=true;if(!WT6)Q.setWHP(Q.MS().st==5?.88:1)/* 1-5는 살짝 약하게 */;hud(1)}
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
