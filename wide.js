/* ═════ 가로판 (주소 뒤에 ?wide): 마당 → 1-1 ~ 1-6. ?wide6 은 1-6 을 여섯 지신으로 겨루는 시험 ═════ */
/* 맵 그림: tools/tilemap.py 가 타일로 깔아 둔 것 (여백: 양옆 224, 위아래 128) */
import WM1 from './hub/wide_1_1.png';import WM2 from './hub/wide_1_2.png';import WM3 from './hub/wide_1_3.png';import WM4 from './hub/wide_1_4.png';import WM5 from './hub/wide_1_5.png';import WM6 from './hub/wide_1_6.png';import WM7 from './hub/wide_1_7.png';import WM8 from './hub/wide_1_8.png';import WM9 from './hub/wide_1_9.png';import WM10 from './hub/wide_1_10.png';import WM11 from './hub/wide_1_11.png';import WM12 from './hub/wide_1_12.png';import WM13 from './hub/wide_1_13.png';import WM14 from './hub/wide_1_14.png';import WM15 from './hub/wide_1_15.png';import WM16 from './hub/wide_1_16.png';import WM17 from './hub/wide_1_17.png';import WM18 from './hub/wide_1_18.png';import WM19 from './hub/wide_1_19.png';import WM20 from './hub/wide_1_20.png';import WM21 from './hub/wide_1_21.png';import WMY from './hub/wide_yard.png';
const WIM=[WMY,WM1,WM2,WM3,WM4,WM5,WM6,WM7,WM8,WM9,WM10,WM11,WM12,WM13,WM14,WM15,WM16,WM17,WM18,WM19,WM20,WM21].map((s,i)=>{const m=new Image();if(WD){m.onload=()=>{if(!running&&!HUBON)return;if(i)setMap();else if(HUBON)ydPaint()};m.src=s}return m}),WEND=21/* 만든 데까지 (안쪽 번호. 화면 1-20) */;
let RMASK=null/* 길만 주황색으로 칠한 그림: 지신을 옮길 때 때릴 수 있는 길을 보여 준다 */;
function roadMask(c){const P=Q.P(),x0=MW-160,w=P.W+320,h=P.H+80,y0=B0-40,s=c.getContext('2d').getImageData(x0,y0,w,h),a=s.data;for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],on=r>g+16&&g>b+8&&r>70&&r<200;a[i]=255;a[i+1]=158;a[i+2]=36;a[i+3]=on?255:0}/* 흙색만 골라 낸다 */
 const N=[];for(const k in P.R){const rt=P.R[k],L=rt.LEN*Q.KU;{const p=Q.at(rt,0);for(let x=0;x<160;x+=16)N.push([p[0]/K-x,p[1]/K])}/* 화면 왼쪽 밖까지 */for(let d=0;d<=L;d+=8){const p=Q.at(rt,d);N.push([p[0]/K,p[1]/K])}}const m=mk(c.width,c.height),g=m.getContext('2d');for(const[x,y]of N)g.fillRect(MW+x-34,B0+y-34,68,68)/* 길 폭 두 칸 */;const t=mk(w,h);t.getContext('2d').putImageData(s,0,0);g.globalCompositeOperation='source-in';g.drawImage(t,x0,y0);return m}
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
const WLV=WSW?9:13,WAT={3:[32,164],2:[32,228],6:[128,132],1:[32,100],9:[128,68],10:[256,164]}/* ?wide6 처음 앉는 곳 (일부러 입구 쪽에 몰아 둠) */,GRIDV=6/* 자리 칸이 바뀌면 올린다: 예전 자리 번호는 버린다 */;
function wno(st){/* 화면에 보이는 판 번호: 가로판 이야기는 안쪽 3번을 건너뛰어 4번이 1-3이다 */return WD&&!WT6&&st>=4?st-1:st}
function nearCell(x,z){let b=0,m=1e9;Q.seats().forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<m){m=d;b=i}});return b}
function wideInit(){const S=Q.S,m=S.m;if(m.gv!=GRIDV){m.gv=GRIDV;m.us=null}if(!WT6){/* 이야기대로: 기록 그대로 이어서 */m.mode='idle';m.map=0;const q=m.maps[0];q.st=Math.max(1,Math.min(WEND,q.st));if(q.st==3)q.st=4;q.farm=0;m.unl={spd:1};S.lab=null;Q.setWHP(1);wideJoin(1);return}m.mode='idle';m.map=0;m.maps[0].st=6;m.maps[0].farm=0;m.got=WSW?[3,2,6,1,9,10]:[...Array(12).keys()];const old=m.us;if(!old||!m.pick||m.pick.length<2){m.pick=Object.keys(WAT).map(Number);m.us={};for(const t in WAT)m.us[t]=nearCell(...WAT[t])}S.lv=Array(12).fill(WLV);m.xp=Array(12).fill(0);S.gold=0;S.tut=0;S.lab=null;m.unl={spd:1};S.spd=1;const f=STF();for(const k in DEVF)for(const x of DEVF[k])f[x]=1;f.c1t=f.c15r=f.c1r=1;Q.setWHP(WHPV)}
let WHPV=globalThis.WHPT||(WSW?6.5:12);
function wideSeat(){/* 기억한 자리에 그대로 앉힌다 (자동 자리 정하기가 섞어 놓지 않게) */const m=Q.S.m,st=Q.MS().st;if(!WT6&&st>=5&&m.usm!=st){/* 새 판: 앞 판의 자리 번호는 뜻이 없다. 1-5는 무난한 자리에, 1-6부터는 입구에 세워 두고 직접 고르게 */m.usm=st;m.us={};Q.placed().forEach((u,i)=>{m.us[u.t]=nearCell(...(st==5?[[160,132],[288,164]]:[[32,164],[32,228]])[i%2])})}const us=m.us||{},L=Q.placed(),bz=new Set();for(const u of L){const s=us[u.t];if(s!=null&&Q.seats()[s]&&!bz.has(s)){bz.add(s);u._w=s}else u._w=-1}for(const u of L){if(u._w<0){u._w=Q.seats().findIndex((_,i)=>!bz.has(i));bz.add(u._w)}Q.sit(u,u._w);delete u._w}}
function wideGo(){wideUI();if(WT6){const t=$('title');t&&t.remove();running=1;wideSetup()}else A2.play()}
function wideSetup(){/* 판에 들어섬: 1-6부터는 자리를 먼저 고르고 시작을 누른다. 1-1~1-5는 이야기가 이끈다 */wideSeat();WREADY=WT6||Q.MS().st>=6?1:0;$('wend').hidden=true;if(!WT6)Q.setWHP(WHPS[Q.MS().st]||1)/* 판마다 적 체력 배수 */;hud(1)}
function wideKeep(){/* 앉은 자리 기억 */const S=Q.S;S.m.us={};for(const u of Q.placed())S.m.us[u.t]=u.s}
function wideStart(){if(!Q.placed().length){sfx('fail');return}wideKeep();WREADY=0;DRW=0;if(DIN)close();drwApply();fsel=null;tipK='';sfx('great');save();hud(1)}
let WTK=0/* 판 끝 대사 중 */;
function wideEnd(w){if(WTK)return;{const k='w'+Q.MS().st+'z';if(w&&!WT6&&STL[k]&&!STF()[k]){/* 이긴 뒤 대사가 먼저 */WTK=1;wideTalk(k).then(()=>{WTK=0;wideEnd(w)});return}}wideKeep();sfx(w?'win':'lose');fsel=null;const B=Q.B,st=Q.MS().st,en=B.en/B.enm,wv=Math.min(Q.WVN(),B.h+1),more=w&&!WT6&&st<WEND,gd=Q.ROADM()?'길목':'수호물';
 if(WT6)wideInit();else if(more){Q.idleDay(1);if(Q.MS().st==3)Q.MS().st=4/* 옛 1-3 판은 건너뛴다 (그 장면은 다음 판 첫머리로 옮김) */;Q.MS().farm=0;wideJoin()}/* 이기면 다음 판. 지면 그 판을 다시 (앞 판으로 물러나지 않는다) */
 Q.idleUnits();Q.setB(null);setMap();size();if(more){wideSetup();save();banner('1-'+wno(Q.MS().st),'',1500);return}
 wideSeat();WREADY=1;const e=$('wend');e.querySelector('b').textContent=w?'지켜냈다!':'무너졌다';e.querySelector('i').textContent=w?`${gd} ${Math.round(100*en)}%`:`1-${wno(st)} 웨이브 ${wv}/${Q.WVN()}`;e.classList.toggle('no',!w);$('why').hidden=WT6&&!WSW;if(WSW)$('why').textContent='나가기';e.hidden=false;save();hud(1)}
/* 왼쪽 지신 줄: 얼굴 여섯, 아래 막대는 스킬 준비 정도. 누르면 그 지신을 고른다. 빈 칸을 누르면 지신 창 */
function wideUI(){const w=$('w'),d=document.createElement('div');d.id='wui';d.innerHTML='<div id="wpt"></div><button id="wgo">시작</button><div id="wend" hidden><div><b></b><i></i><p><button id="wre">다시</button><button id="why">마당</button></p></div></div>';w.appendChild(d);
 $('wgo').onclick=wideStart;$('wre').onclick=()=>{sfx('put');wideSetup()};$('why').onclick=()=>{sfx('put');$('wend').hidden=true;showHub()};
 $('wpt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t===''){A2.dtab('z');return}const u=Q.placed().find(x=>x.t==+t);if(u){fsel=fsel==u?null:u;tipK='';sfx('put');hud(1)}};
 w.style.setProperty('--go',`url(${YD_GO})`);const rot=document.createElement('div');rot.id='wrot';rot.innerHTML='<p>화면을 가로로 돌려 주세요</p>';rot.onclick=()=>fsOn(1);document.body.appendChild(rot);setInterval(widePt,150)}
function swCards(){/* 쓸기 시험: 오른쪽 아래 스킬 카드. 지신마다 두 장. 누르면 그 지신을 고른다 */const e=$('wpt'),L=[...Q.placed()].sort((a,b)=>Q.S.m.pick.indexOf(a.t)-Q.S.m.pick.indexOf(b.t));$('wui').style.display=HUBON?'none':'';e.classList.add('sweep');document.documentElement.classList.add('swp');
 const k=L.map(u=>u.t+Q.SWSK[u.t].map(n=>SKC[n]?1:0).join('')).join();if(k!=wpK){wpK=k;e.innerHTML=L.map(u=>`<div>${Q.SWSK[u.t].map((n,i)=>`<button data-t="${u.t}" data-k="${i}" aria-label="${Q.TY[u.t].n} ${n}"><img src="${SKC[n]||PF[u.t]}" alt=""></button>`).join('')}<img class="fc" src="${PF[u.t]}" alt=""></div>`).join('')+(L.length<Q.shCap()?'<button data-t="" class="em" aria-label="지신 넣기">+</button>':'')}
 L.forEach((u,i)=>{const d=e.children[i];if(!d)return;d.classList.toggle('on',fsel==u);d.classList.toggle('bl',u.bld>0)/* 실명: 카드가 어두워진다 */;for(const q of[0,1]){const b=d.children[q],p=Q.B?Math.max(0,1-Q.swCd(u,q)):1;b.style.setProperty('--p',(p*100).toFixed(0)+'%');b.classList.toggle('rd',p>=1&&!WREADY)}});
 $('wgo').hidden=!WREADY||!$('wend').hidden||!!DRW||!!open}
let wpK='';function widePt(){wideTalks();if(WSW){if($('wpt'))swCards();return}/* 오른쪽 아래 한 줄: 지신마다 작은 얼굴 + 배운 스킬 카드. 쿨타임은 위에서부터 걷히는 그늘과 남은 초. 누르면 그 지신을 고른다 */
 const e=$('wpt');if(!e)return;const L=[...Q.placed()].sort((a,b)=>Q.S.m.pick.indexOf(a.t)-Q.S.m.pick.indexOf(b.t)),SK=u=>{const g=Q.BIGS[u.t],r=[Q.ulOf(u.t).n];if(g&&Q.S.lv[u.t]>=Q.BIGU&&Q.skHas(u.t,g.n))r.push(g.n);return r};
 $('wui').style.display=HUBON?'none':'';e.classList.add('sweep');const NS=WT6?Q.shCap():Math.min(Q.shCap(),Q.S.m.got.length)/* 만난 지신 수만큼만 칸을 보인다 */,k=NS+'/'+L.map(u=>u.t+SK(u).map(n=>n+(SKC[n]?1:0)).join('')).join();
 if(k!=wpK){wpK=k;e.innerHTML=L.map(u=>`<div>${SK(u).map((n,i)=>`<button data-t="${u.t}" data-k="${i}" aria-label="${Q.TY[u.t].n} ${n}"><img src="${SKC[n]||PF[u.t]}" alt=""><em></em></button>`).join('')}<img class="fc" src="${PF[u.t]}" alt=""></div>`).join('')+(L.length<NS?'<button data-t="" class="em" aria-label="지신 넣기">+</button>':'')}
 L.forEach((u,i)=>{const d=e.children[i];if(!d)return;d.classList.toggle('on',fsel==u);d.classList.toggle('bl',u.bld>0);[...d.querySelectorAll('button')].forEach((b,q)=>{const c=Math.max(0,(q?u.bc:u.uc)||0),m=q?Q.bigCd(u):Q.UCD*Q.stat(u.t).c,p=c>0?Math.max(0,1-c/m):1,t=c>0?Math.ceil(c)+'':'',x=b.querySelector('em');b.style.setProperty('--p',(p*100).toFixed(0)+'%');b.classList.toggle('rd',p>=1&&!WREADY);if(x.textContent!=t)x.textContent=t})});
 $('wgo').hidden=!WREADY||!$('wend').hidden||!!DRW||!!open}

/* ───── 판마다 적 체력 배수, 합류, 대사 ───── */
const WHPS={5:1.3,6:1.25,7:1.9,8:1,9:.5,10:.37,11:.5,12:1.15,13:.73,14:.75,15:.42,16:.35,17:.8,18:.5,19:.27,20:.28,21:.3}/* 자동 플레이(자리만 잘 잡고 안 옮김)로 맞춘 값: 보통 판은 돌이 반 넘게, 보스 판은 3할 넘게 남는다 */;
const WJOIN=[[2,5],[1,7],[10,12]]/* [지신, 함께 싸우기 시작하는 판(안쪽 번호)]: 호랑이 1-4, 소 1-6, 개 1-11 */;
const WLVS=N=>{/* 개발자 판 바로 가기: 그 판을 시작할 즈음의 레벨 (토끼, 호랑이, 소, 개) */const a=13+Math.round((N-7)*.85);return[a,a-2,a-3,a-3]};
function wideJoin(quiet){/* 이야기대로 지신이 늘어난다. 새로 온 지신은 가장 높은 지신보다 세 단계 아래에서 시작 */const S=Q.S,m=S.m,st=Q.MS().st;if(!m.got)m.got=[3];for(const[t,s]of WJOIN){if(st<s||m.got.includes(t))continue;const top=Math.max(...m.got.map(g=>S.lv[g]||0));m.got.push(t);if(!m.pick.includes(t))m.pick.push(t);S.lv[t]=Math.max(S.lv[t]||0,top-3);m.xp[t]=0}}
async function wideTalk(k){/* 대사 한 묶음: 한 번만 */if(!STL[k]||STF()[k])return;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);await say(k);skipBtn(0);CUTSKIP=0;CUT=0;STY=0;save()}
function wideTalks(){/* 때맞춰 나오는 대사: 판 첫머리(a), 몇 번째 웨이브(h숫자), 보스가 나타났을 때(b) */if(WT6||HUBON||CUT||STY||WTK||!running||open)return;const st=Q.MS().st,f=STF(),B=Q.B,go=k=>STL[k]&&!f[k]?(wideTalk(k),1):0;
 if(!B){if(WREADY&&$('wend').hidden)go('w'+st+'a');return}if(B.over)return;if(B.h>=0&&go('w'+st+'h'+B.h))return;if(B.es.some(e=>!e.dead&&'WMKJ'.includes(e.sw||'-')&&!e.tw&&e.x>40*K))go('w'+st+'b')/* 보스가 화면에 들어선 뒤에 */}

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
async function cut14W(u){/* 화면 1-3: 맵을 넓게 보여 줌 → 왼쪽에서 짚단 셋이 걸어 나오고 덩치가 뒤따라와 발로 참 → 날아가는 동안 화면이 맵으로 당겨짐 → 쿵 → 넷 더 날아옴 → 시작 */const f=STF();f.c13t=1;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);blk(1);camOff();
 const PT=Q.P().PT,end=PT[PT.length-1],L=Q.P().R[0].LEN*Q.KU;Q.sit(u,nearCell(368,132));
 const fly=async(e,dur)=>{const t0=performance.now();while(!CUTSKIP&&e.tw){const v=Math.min(1,(performance.now()-t0)/dur),w=e.tw;w.q=v;e.x=w.x0+(w.x1-w.x0)*v;e.y=w.y0+(w.y1-w.y0)*v;if(v>=1)break;await wait(16)}Q.twLand(e)};
 if(!CUTSKIP){WVIEW=1.5;size();const XL=-OXV/* 화면 왼쪽 끝의 맵 좌표 */,z=54/* 넓어진 길 한가운데 */;await wait(150);blk(0,600);await wait(1200);
  /* 짚단 셋이 먼저 걸어 나온다 → 덩치가 뒤따라 나온다 → 발로 뻥 차서 맵 안으로 날린다 */
  const ST=[0,1,2].map(i=>({x:XL-20-i*26,z:z+(i-1)*9}));SSR={x:XL-90,z,f:8,dc:1,st:ST};let t0=performance.now();
  while(!CUTSKIP){const t=(performance.now()-t0)/1000,v=Math.min(1,t/1.5);ST.forEach((s,i)=>{s.x=XL-20-i*26+(160+i*4)*v});if(v>=1)break;await wait(16)}
  t0=performance.now();while(!CUTSKIP){const t=(performance.now()-t0),v=Math.min(1,t/1300);SSR.x=XL-90+172*v;SSR.f=8+Math.floor(t/110)%8;if(v>=1)break;await wait(16)}
  if(!CUTSKIP){t0=performance.now();let hit=0,p=null;const KF=Q.KICK.f;
   while(!CUTSKIP){const t=(performance.now()-t0)/1000;let fi=0;for(const[a,n]of KF)if(t>=a)fi=n;SSR.f=fi;
    if(!hit&&t>=Q.KICK.hit){hit=1;shake=Math.max(shake||0,.4);sfx('thud');sfx('drum');const P=ST.map((s,i)=>fly(Q.strawIn(L*(.5+i*.13),s.x,s.z-8,1.6+i*.12,120+i*14),1600+i*120));SSR.st=[];p=Promise.all(P);await wait(350);
     /* 넓은 그림을 1-3 크기까지 당긴다: 다 당기면 평소 화면과 똑같은 자리 */const r=box.getBoundingClientRect(),k=VW/WV0[0];cvs.style.transformOrigin='0 0';cvs.style.transition='transform 1.3s cubic-bezier(.45,0,.35,1)';cvs.style.transform=`translate(${-(VW-WV0[0])/VW*r.width*k}px,${-(VH-WV0[1])/2/VH*r.height*k}px) scale(${k})`}
    if(t>=Q.KICK.end)break;await wait(16)}
   if(p){await p;await wait(150)}}}
 SSR=null;WVIEW=0;size();camOff();blk(0,1);await wait(300);await say('c14a');
 if(!CUTSKIP){const P=[];for(let k=0;k<4;k++){const[d,x,y]=Q.throwPick(),e=Q.strawIn(d,x,y,1,100);P.push(fly(e,900));await wait(260)}await Promise.all(P)}
 await wait(500);skipBtn(0);CUTSKIP=0;CUT=0;STY=0}
async function huntIn(rb){/* 화면 1-3 끝: 싸우던 그대로 멈춤 → 토끼 "이제 막을 수 없어…" → 호랑이가 뛰어내려 맵의 모든 적에게 피의 사냥 → 대사 → 새 무리 → 다음 판. 까만 화면·확대·쓰러진 토끼는 없다 */
 const f=STF(),B=Q.B;f.c14L=1;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);
 const fall=Promise.all(B.es.filter(e=>!e.dead&&e.tw).map(async e=>{/* 날아오던 짚단은 마저 떨어진다 */const w=e.tw,q0=w.q||0,t0=performance.now();while(!CUTSKIP&&e.tw){const v=Math.min(1,q0+(performance.now()-t0)/1000/w.T);w.q=v;e.x=w.x0+(w.x1-w.x0)*v;e.y=w.y0+(w.y1-w.y0)*v;if(v>=1)break;await wait(16)}if(e.tw)Q.twLand(e)}));
 await say('c14L');await fall;
 const tg=Q.storyJoin(2);if(tg){/* 토끼 가까운 빈 자리에 */const T=Q.seats(),used=Q.placed().filter(u=>u!=tg).map(u=>u.s);let b=-1,m=1e9;T.forEach(([x,z],i)=>{if(used.includes(i))return;const d=Math.hypot(x-rb.x,z-rb.y);if(d>=60*Q.KU&&d<m){m=d;b=i}});if(b>=0)Q.sit(tg,b);const tx=tg.x,ty=tg.y;
  if(!CUTSKIP){tg.hidT=1e9;tg.x=tg.y=-9e5;roarSnd();const im=document.createElement('img');im.src=TIGER_PNG;im.style.cssText='position:fixed;z-index:57;image-rendering:pixelated;pointer-events:none;transform-origin:50% 90%';document.body.appendChild(im);const t0=performance.now(),D=600;
   while(!CUTSKIP){const p=scr(tx,0,ty),q=scr(tx+K,0,ty),sc=p&&q?Math.abs(q[0]-p[0]):1,v=Math.min(1,(performance.now()-t0)/D);if(p){im.style.left=p[0]-innerWidth*.7*(1-v)+'px';im.style.top=p[1]-innerHeight*.45*(4*v*(1-v))-(1-v)*innerHeight*.15+'px';im.style.transform=`translate(-50%,-90%) scale(${sc})`}if(v>=1)break;await wait(16)}
   im.remove();tg.x=tx;tg.y=ty;tg.hidT=0;shake=Math.max(shake||0,.5);burst(tx/K,6,ty/K,26,110,['#d8c8a8','#8a7050','#fff'],{g:20,t:.5});sfx('thud');await wait(CUTSKIP?0:250)}
  const L=B.es.filter(e=>!e.dead);if(!CUTSKIP&&L.length&&Q.cutHunt(tg,L)){let last=performance.now(),end=.45;while(!CUTSKIP){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(Q.cutStep(dt))end=.45;else if((end-=dt)<=0)break/* 할퀸 자국이 사라질 때까지 */;await wait(16)}}
  tg.tc=null;tg.hold=0}
 for(const e of B.es)if(!e.dead){e.dead=1;e.gone=1}B.nq=[];B.tfx=[];B.rake=[];B.cutH=0;
 await wait(CUTSKIP?0:300);await say('c14t');if(tg)await moreCome();
 blk(1);await wait(CUTSKIP?0:300);f.c1t=1;f.c15r=1;const m=Q.MS();m.st=5;m.farm=0;Q.setB(null);setMap();Q.idleUnits();wideSetup()/* 다음 판 자리·적 체력 */;hud(1);await wait(300);blk(0,400);skipBtn(0);CUTSKIP=0;CUT=0;STY=0;toast('1-'+wno(5),1200)}

/* 가로판 대사: 화면에 보이는 걸 설명하지 않는다. 한 줄씩 짧게 (토끼 = 욱하는 농부, 호랑이 = 뻔뻔한 이웃) */
if(WD)Object.assign(STL,{c12a:[['토끼','어디까지 도망가나 보자.','a'],['토끼','잠깐, 저 위는 수호물인데?','o']],
 c13a:[['토끼','후, 끝.','z']],c13b:[['토끼','끊임없이 몰려오는데?!','o']],
 c14a:[['토끼','뭐...뭐야?!','o']],c14L:[['토끼','이제 막을 수 없어…','w']],
 c14t:[['호랑이','여긴 도깨비냐?!'],['토끼','무슨 소리야?!','o']],c14u:[['호랑이','일단 저놈들부터 막자고.']]
 /* 대본(일곱 장의 진실) 대사는 2026-12-28에 모두 뺐다. 다시 넣을 땐 열쇠를 w+안쪽 판 번호+때 (a 첫머리, h숫자 웨이브, b 보스 등장, z 이긴 뒤)로 적으면 wideTalks가 띄운다 */});
async function moreCome(){/* 1-4 끝: 화면이 물러나면 길 왼쪽에서 새 무리가 온다 → "일단 저놈들부터" */if(!CUTSKIP){camTo(null,1,.8);const R0=Q.P().R[0],KU=Q.KU,on=R0.on*KU,W=wispLine(10,(e,k)=>{e.d=on-(k*17)*KU;e.ox=(Math.random()-.5)*8*KU;e.oy=(Math.random()-.5)*14*KU});const mv=()=>{for(const e of W){e.d+=1.5*KU;const p=Q.at(Q.PR(e),Math.max(0,e.d));e.x=p[0]+e.ox-Math.max(0,-e.d);e.y=p[1]+e.oy}};mv();const iv=setInterval(mv,33);sfx('fire');await wait(1000);await say('c14u');setTimeout(()=>clearInterval(iv),1100)}}
if(window.__g)Object.assign(window.__g,{dgo:v=>A2.dgo(v),WHPS,wst:()=>({ready:WREADY,cut:CUT,sty:STY,hub:HUBON})})/* 시험 스크립트용 */;
