/* ═════ 가로판 (주소 뒤에 ?wide): 마당 → 1-1 ~ 1-6. ?wide6 은 1-6 을 여섯 지신으로 겨루는 시험 ═════ */
/* 맵 그림: tools/tilemap.py 가 타일로 깔아 둔 것 (여백: 양옆 224, 위아래 128) */
import WLD from './hub/world1.json';import WLD_IMG from './hub/world1.webp';import PLATE_PNG from './hub/plate.png';import WM1 from './hub/wide_1_1.webp';import WM2 from './hub/wide_1_2.webp';import WM3 from './hub/wide_1_3.webp';import WM4 from './hub/wide_1_4.webp';import WM5 from './hub/wide_1_5.webp';import WM6 from './hub/wide_1_6.webp';import WM7 from './hub/wide_1_7.webp';import WM8 from './hub/wide_1_8.webp';import WM9 from './hub/wide_1_9.webp';import WM10 from './hub/wide_1_10.webp';import WM11 from './hub/wide_1_11.webp';import WM12 from './hub/wide_1_12.webp';import WM13 from './hub/wide_1_13.webp';import WM14 from './hub/wide_1_14.webp';import WM15 from './hub/wide_1_15.webp';import WM16 from './hub/wide_1_16.webp';import WM17 from './hub/wide_1_17.webp';import WM18 from './hub/wide_1_18.webp';import WM19 from './hub/wide_1_19.webp';import WM20 from './hub/wide_1_20.webp';import WM21 from './hub/wide_1_21.webp';import WMY from './hub/wide_yard.png';
const SCED=globalThis.SCED||0,MY=globalThis.MYMAP||null/* 맵 만들기에서 가져온 맵 (주소 ?wide&my) */;
const WIM=[WMY,WM1,WM2,WM3,WM4,WM5,WM6,WM7,WM8,WM9,WM10,WM11,WM12,WM13,WM14,WM15,WM16,WM17,WM18,WM19,WM20,WM21].map((s,i)=>{const m=new Image();if(WD){m.onload=()=>{if(!running&&!HUBON)return;if(i)setMap();else if(HUBON)ydPaint()};m.src=MY&&MY.st==i?MY.png:s}return m}),WEND=21/* 만든 데까지 (안쪽 번호. 화면 1-20) */;
let RMASK=null/* 길만 주황색으로 칠한 그림: 지신을 옮길 때 때릴 수 있는 길을 보여 준다 */;
function roadMask(c){const P=Q.P(),x0=MW-160,w=P.W+320,h=P.H+80,y0=B0-40,s=c.getContext('2d').getImageData(x0,y0,w,h),a=s.data;for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],on=r>g+16&&g>b+8&&r>70&&r<200;a[i]=255;a[i+1]=158;a[i+2]=36;a[i+3]=on?255:0}/* 흙색만 골라 낸다 */
 const N=[];for(const k in P.R){const rt=P.R[k],L=rt.LEN*Q.KU;{const p=Q.at(rt,0);for(let x=0;x<160;x+=16)N.push([p[0]/K-x,p[1]/K])}/* 화면 왼쪽 밖까지 */for(let d=0;d<=L;d+=8){const p=Q.at(rt,d);N.push([p[0]/K,p[1]/K])}}const m=mk(c.width,c.height),g=m.getContext('2d');for(const[x,y]of N)g.fillRect(MW+x-17,B0+y-17,34,34);const t=mk(w,h);t.getContext('2d').putImageData(s,0,0);g.globalCompositeOperation='source-in';g.drawImage(t,x0,y0);return m}
function buildWide(){const P=Q.P(),m=WIM[Math.min(WEND,Q.MS().st)],c=mk(P.W+MW*2,B0+P.H+260),g=c.getContext('2d');g.fillStyle='#24492f';g.fillRect(0,0,c.width,c.height);if(m.complete&&m.width)g.drawImage(m,MW-(Q.MS().st==4?448:224)/* 1-4는 왼쪽 여백이 더 넓다 */,B0-128);try{RMASK=roadMask(c)}catch(e){RMASK=null}return c}

/* ───── 마당 (844×390): 왼쪽 원반, 오른쪽 수호물·지신 정보·장 고르기·시작 ───── */
const YW=844,YH=390;
function ydWide(el){const st=el.querySelector('#ydst');wmBind(el);st.style.width=YW+'px';st.style.height=YH+'px';const dk=document.createElement('div');dk.id='yddk';dk.style.cssText='position:absolute;left:0;top:0;z-index:1;isolation:isolate';/* 원반과 지신들을 통째로 왼쪽 가운데로 */
 const at=(e,x,y)=>{if(e){e.style.left=x+'px';e.style.top=y+'px'}},q=s=>st.querySelector(s);
 for(const e of[...st.children]){if(e.classList.contains('ydfog')||(e.style.top=='150px'&&e.style.width=='180px')){e.remove();continue}if(e.style.top=='250px'){at(e,602,156);continue}if(e.style.top=='708px'){at(e,464,266);continue}
  if(/^yd(gd|g|s|inv|go|ms|ch)$/.test(e.id)||/^(sg|set|fs|inv|go|ms)$/.test(e.dataset.yd||'')||/영기|두루마리/.test(e.getAttribute('aria-label')||''))continue;dk.appendChild(e)}st.prepend(dk);
 /* 월드맵이 깔리면서 동상·정보창·장 고르는 줄은 뺐다 (지신 정보는 원반의 지신을 누르면 뜬다) */for(const s of['#ydgd','[data-yd=sg]','#ydms','#ydch'])q(s).style.setProperty('display','none','important');[...st.children].forEach(e=>{if(e.style.top=='266px'||e.style.top=='156px'&&e.style.left=='602px')e.style.display='none'});
 at(q('[aria-label="영기"]'),16,12);at(q('[aria-label="두루마리"]'),110,12);at(q('[data-yd=set]'),778,10);at(q('[data-yd=fs]'),728,10);at(q('#ydinv'),INAPP?730:682,12);for(const s of['[aria-label="영기"]','[aria-label="두루마리"]'])q(s).style.zIndex=5;at(q('#ydgo'),644,326);q('#ydgo').style.width='184px';
 const wm=document.createElement('div');wm.id='ydwm';wm.innerHTML=WLD.st.map((p,i)=>`<button class="ydb wmb" data-wm="${i}" style="left:${p[0]*1.3-36}px;top:${(p[1]+WMY0)*1.3-26}px"><b></b></button>`).join('');st.appendChild(wm);const hb=document.createElement('button');hb.className='yd ydb';hb.id='ydhome';hb.setAttribute('aria-label','마당으로');hb.innerHTML=`<img src="${YD_TG}" alt="">`;hb.onclick=()=>{sfx('put');wmGo(0)};st.appendChild(hb)}

/* ───── 월드맵: 마당 원반에서 길이 나와 오른쪽으로 1-1~1-20까지 이어진다 (그림·자리는 tools/worldmap.py) ───── */
const WMY0=12/* 맵을 이만큼 내려 그린다 (위쪽 단추에 안 가리게) */,WMI=new Image(),PLI=new Image(),WMR=new Image();if(WD){WMI.src=WLD_IMG;PLI.src=PLATE_PNG;WMR.src=YD_G3;WMI.onload=()=>HUBON&&ydPaintW()}
const ist=n=>n>=3?n+1:n/* 화면 번호 → 안쪽 번호 */;
let WX=0/* 밀린 만큼 (맵 점) */,WTX=null/* 저절로 가는 곳 */,WV=0,WMS=0/* 고른 판 (0부터) */,WMP=0/* 토끼가 서 있는 곳: 길 처음부터 걸은 거리 */,WMW=null/* 걷는 중 {a,b,t,d} */,WMT=0,WDG=null,WMV=0;
const wmTop=()=>{const m=Q.S.m;return wno(m.wmx||Q.MS().st)-1}/* 갈 수 있는 마지막 판 */,wmDone=()=>wmTop()+(STF().ch1?1:0),wmMax=()=>2048-650;
function wmAt(d){/* 길 위 한 점 */const P=WLD.road;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=l||i==P.length-1){const k=Math.min(1,d/l);return[P[i-1][0]+(P[i][0]-P[i-1][0])*k,P[i-1][1]+(P[i][1]-P[i-1][1])*k]}d-=l}}
const wmSee=i=>{const x=WLD.st[i][0]-(i>18?520:430);return x<130?0:Math.min(wmMax(),x)}/* 그 판이 잘 보이게 */,wmGo=x=>{WTX=x;WV=0};
function wmSel(i,walk){/* 판 고르기: 토끼가 그 판까지 걸어간다 */WMS=i;const b=WLD.st[i][2];if(walk&&Math.abs(b-WMP)>2)WMW={a:WMP,b,t:0,d:Math.min(2.2,Math.abs(b-WMP)/95)};else{WMP=b;WMW=null}wmUI()}
function wmUI(){const T=wmTop(),D=wmDone();document.querySelectorAll('.wmb').forEach((b,i)=>{b.className='ydb wmb'+(i<D?' dn':i==T?' nw':' lk')+(i%5==4?' bs':'');b.disabled=i>T;b.setAttribute('aria-label',`1-${i+1}`+(i>T?' (잠김)':''));const n=b.firstChild;n.textContent=i==WMS?'':i+1});$('ydgn').textContent=`1-${WMS+1} 시작`;$('ydgo').setAttribute('aria-label',`1-${WMS+1} 시작`)}
function wmOpen(from){/* 마당에 들어올 때. from: 방금 깬 판 → 거기서 다음 판으로 걸어간다 */const T=wmTop();if(from!=null&&from<T){wmSel(from);WX=wmSee(from);wmSel(T,1);wmGo(wmSee(T))}else{wmSel(T);WX=wmSee(T);WTX=null}WV=0;ydPaintW()}
function wmBind(el){/* 옆으로 밀기. 원반 위에서는 원반이 돈다 */const st=el.querySelector('#ydst'),sc=()=>st.getBoundingClientRect().width/YW*1.3;
 el.addEventListener('pointerdown',e=>{WMV=0;const b=e.target.closest('.ydb');if(b&&!b.classList.contains('wmb')||wmDisc(e))return;WDG={x:e.clientX,w:WX,px:e.clientX,t:performance.now()};WMV=0;WTX=null;WV=0});
 addEventListener('pointermove',e=>{if(!WDG)return;const k=sc(),dx=(e.clientX-WDG.x)/k;if(Math.abs(dx)>6)WMV=1;if(!WMV)return;const n=performance.now(),dt=Math.max(8,n-WDG.t);WV=WV*.6+(-(e.clientX-WDG.px)/k/dt*1000)*.4;WDG.px=e.clientX;WDG.t=n;WX=Math.max(0,Math.min(wmMax(),WDG.w-dx));ydPaintW()});
 const up=()=>{if(!WDG)return;if(performance.now()-WDG.t>90||!WMV)WV=0;WDG=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 el.addEventListener('click',e=>{if(WMV){WMV=0;e.stopPropagation();e.preventDefault();return}const b=e.target.closest('.wmb');if(b&&!b.disabled){sfx('put');wmSel(+b.dataset.wm,1)}},true);
 el.addEventListener('wheel',e=>{if(wmDisc(e))return;e.preventDefault();WTX=null;WX=Math.max(0,Math.min(wmMax(),WX+(e.deltaY||e.deltaX)*.6));ydPaintW()},{passive:false});
 let l=performance.now(),k=0;const tick=()=>{requestAnimationFrame(tick);const n=performance.now(),dt=Math.min(.05,(n-l)/1000);l=n;if(!HUBON)return;WMT+=dt;let dr=0;if(WTX!=null){WX+=(WTX-WX)*Math.min(1,dt*(WMW?2.4:7));if(Math.abs(WTX-WX)<.5){WX=WTX;WTX=null}dr=1}else if(!WDG&&Math.abs(WV)>8){WX=Math.max(0,Math.min(wmMax(),WX+WV*dt));WV*=Math.pow(.04,dt);dr=1}if(WMW){WMW.t+=dt;const v=Math.min(1,WMW.t/WMW.d);WMP=WMW.a+(WMW.b-WMW.a)*v;if(v>=1)WMW=null;dr=1}const q=Math.floor(WMT/.12);if(dr||q!=k){k=q;ydPaintW()}};requestAnimationFrame(tick)}
function wmDisc(e){const r=$('ydst').getBoundingClientRect(),q=r.width/YW,x=(e.clientX-r.left)/q+WX*1.3,y=(e.clientY-r.top)/q;return x<420&&y>40&&y<372}
function wmStart(){/* 고른 판으로 */const st=ist(WMS+1);if(Q.MS().st!=st||Q.B){Q.MS().st=st;Q.idleUnits();Q.setB(null);setMap();size()}wideSetup();save()}
function ydPaintW(){/* 마당 바탕 = 월드맵. 발판과 토끼도 여기에 그린다 */const el=$('yard'),W=el.clientWidth,H=el.clientHeight;if(!W)return;const s=Math.min(W/YW,H/YH),k=1.3*s,c=$('ydbg'),cw=Math.ceil(W/k),ch=Math.ceil(H/k);if(c.width!=cw||c.height!=ch){c.width=cw;c.height=ch}const g=c.getContext('2d'),wx=Math.round(WX),ox=Math.round((W-YW*s)/2/k)-wx,oy=Math.round((H-YH*s)/2/k)+WMY0;g.imageSmoothingEnabled=false;g.fillStyle='#24492f';g.fillRect(0,0,cw,ch);if(WMI.complete&&WMI.width)g.drawImage(WMI,ox-224,oy-128);
 const T=wmTop(),D=wmDone();if(PLI.width)WLD.st.forEach((p,i)=>{const x=ox+p[0]-32;if(x<-64||x>cw)return;g.drawImage(PLI,(i<D?0:i==T?1:2)*64,i%5==4?32:0,64,32,x,oy+p[1]-14,64,32)});
 {const q=wmAt(WMP),x=ox+Math.round(q[0]),y=oy+Math.round(q[1])+3;if(WMW){const f=wmAt(Math.max(0,WMP+(WMW.b>WMW.a?6:-6)))[0]-q[0];if(Math.abs(f)>1)WMW.f=f;const n=Math.floor(WMT*11)%8;g.save();g.translate(x,y);if((WMW.f||0)<0)g.scale(-1,1);if(RWALKI.width)g.drawImage(RWALKI,n*68,0,68,68,-34,-53,68,68);g.restore()}else if(WMR.width)g.drawImage(WMR,Math.floor(WMT/.12)%8*30,0,30,47,x-18,y-43,30,47)}
 $('ydst').style.transform=`translate(${(W-YW*s)/2}px,${(H-YH*s)/2}px) scale(${s})`;$('yddk').style.transform=`translate(${26-wx*1.3}px,-236px)`;$('yddk').style.visibility=wx>340?'hidden':'';$('ydwm').style.transform=`translateX(${-wx*1.3}px)`;$('ydhome').hidden=wx<200}

/* ───── 판 준비: 지신 여섯, 레벨은 늘 같게 (자리와 조합만 겨루게) ───── */
const WLV=WSW?9:13,WAT={3:[32,164],2:[32,228],6:[128,132],1:[32,100],9:[128,68],10:[256,164]}/* ?wide6 처음 앉는 곳 (일부러 입구 쪽에 몰아 둠) */,GRIDV=13/* 자리 칸이 바뀌면 올린다: 예전 자리 번호는 버린다 */;
function wno(st){/* 화면에 보이는 판 번호: 가로판 이야기는 안쪽 3번을 건너뛰어 4번이 1-3이다 */return WD&&!WT6&&st>=4?st-1:st}
function nearCell(x,z){let b=0,m=1e9;Q.seats().forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<m){m=d;b=i}});return b}
function wideInit(){const S=Q.S,m=S.m;if(m.gv!=GRIDV){m.gv=GRIDV;m.us=null}if(!WT6){/* 이야기대로: 기록 그대로 이어서 */m.mode='idle';m.map=0;const q=m.maps[0];q.st=Math.max(1,Math.min(WEND,q.st));if(q.st==3)q.st=4;m.wmx=Math.max(m.wmx||1,q.st)/* 갈 수 있는 마지막 판 (안쪽 번호) */;q.st=m.wmx;q.farm=0;m.unl={spd:1};S.lab=null;Q.setHR(1);if(S.tut==null)S.tut=1/* 안내는 1-1에서만, 묻지 않고 바로 */;Q.setWHP(1);wideJoin(1);wideReset();return}m.mode='idle';m.map=0;m.maps[0].st=6;m.maps[0].farm=0;m.got=WSW?[3,2,6,1,9,10]:[...Array(12).keys()];const old=m.us;if(!old||!m.pick||m.pick.length<2){m.pick=Object.keys(WAT).map(Number);m.us={};for(const t in WAT)m.us[t]=nearCell(...WAT[t])}S.lv=Array(12).fill(WLV);m.xp=Array(12).fill(0);S.gold=0;S.tut=0;S.lab=null;m.unl={spd:1};S.spd=1;const f=STF();for(const k in DEVF)for(const x of DEVF[k])f[x]=1;f.c1t=f.c15r=f.c1r=1;Q.setWHP(WHPV)}
let WHPV=globalThis.WHPT||(WSW?6.5:12);
function wideSeat(){/* 기억한 자리에 그대로 앉힌다 (자동 자리 정하기가 섞어 놓지 않게) */const m=Q.S.m,st=Q.MS().st;if(!WT6&&st>=5&&m.usm!=st){/* 새 판: 앞 판의 자리 번호는 뜻이 없다. 1-5는 무난한 자리에, 1-6부터는 입구에 세워 두고 직접 고르게 */m.usm=st;m.us={};Q.placed().forEach((u,i)=>{m.us[u.t]=nearCell(...(st==5?[[160,132],[288,164]]:[[32,164],[32,228]])[i%2])})}const us=m.us||{},L=Q.placed(),bz=new Set();for(const u of L){const s=us[u.t];if(s!=null&&Q.seats()[s]&&!bz.has(s)){bz.add(s);u._w=s}else u._w=-1}for(const u of L){if(u._w<0){u._w=Q.seats().findIndex((_,i)=>!bz.has(i));bz.add(u._w)}Q.sit(u,u._w);delete u._w}}
function wideGo(){wideUI();if(SCED){const t=$('title');t&&t.remove();running=1;scEdit();return}if(WT6){const t=$('title');t&&t.remove();running=1;wideSetup()}else if(MY){/* 만든 맵 해보기: 마당·장면·안내 없이 바로 그 판. 기록은 건드리지 않는다 */Q.S.tut=0;const t=$('title');t&&t.remove();running=1;const m=Q.S.m;m.mode='idle';m.map=0;Q.MS().st=MY.st;Q.MS().farm=0;const f=STF();for(const k of['hr0','hr1','hr1a','hr1b','hr3'])f[k]=1;m.gv=GRIDV;m.us=null;Q.setB(null);setMap();size();wideSetup();$('why').textContent='맵 고치기';$('why').hidden=false}else A2.play()}
const HR1={3:0,2:1,1:2,8:3,10:4,11:5}/* 처음 설 지신을 고르는 차례 */;
function wideReset(){/* 새 규칙: 매 판 레벨 1부터, 혼불은 정해진 만큼, 지신은 한 명만 서서 시작 (첫 지신은 공짜). 둘째 스킬도 다시 열린다 */const S=Q.S,m=S.m,f=STF();for(const k in DEVF)for(const x of DEVF[k])f[x]=1/* 옛 연출·안내는 모두 뺐다 (2026-12-28) */;
 S.lv=Array(12).fill(0);m.xp=Array(12).fill(0);S.gold=Q.HRS(Q.MS().st);if(S.skl)for(const t in Q.BIGS)delete S.skl[t+':'+Q.BIGS[t].n];const g=m.got,h=g.includes(m.hero)?m.hero:3;m.hero=h;m.pick=[h]}
function wideSetup(){/* 판에 들어섬: 첫 지신을 놓을 자리를 고르고 시작을 누른다 */if(WT6){wideSeat();WREADY=1;$('wend').hidden=true;hud(1);return}
 wideJoin(1);wideReset();Q.idleUnits();const u=Q.placed()[0],st=Q.MS().st;if(u){/* 첫 지신은 입구 쪽 자리에 */Q.sit(u,firstSeat(u))}WREADY=1;$('wend').hidden=true;Q.setWHP(WHPS[st]||1)/* 판마다 적 체력 배수 */;if(u&&scHas('enter')){if(st==1)STF().hr0=1;scRun('enter').then(()=>{if(scHas('tut')&&(st>1||S1TUT()))scRun('tut')})}else if(st==1&&!STF().hr0&&u)cut11W(u);else if(scHas('tut')&&(st>1||S1TUT()))scRun('tut');hud(1)}
const S1TUT=()=>Q.S.tut!==0&&!STF().hr1;
function seatCov(i){/* 그 자리에서 닿는 길의 양 */const q=Q.seats()[i],R0=Q.P().R[0];let n=0;for(let d=R0.on;d<R0.LEN;d+=16){const p=Q.at(R0,d);if(Math.hypot(p[0]-q[0],p[1]-q[1])<100)n++}return n}
function firstSeat(){let b=0,m=-1;Q.seats().forEach((q,i)=>{const v=seatCov(i);if(v>m){m=v;b=i}});return b}
function freeSeat(){/* 새로 부른 지신이 설 자리: 비어 있고 길이 가장 많이 닿는 곳 */const bz=new Set(Q.placed().map(u=>u.s));let b=-1,m=-1;Q.seats().forEach((q,i)=>{if(bz.has(i))return;const v=seatCov(i);if(v>m){m=v;b=i}});return b}
function callUp(t,seat){/* 지신 부르기: 얼굴을 누르거나 끌어다 놓는다. 시작 전에 다른 얼굴을 누르면 첫 지신이 바뀐다 */const S=Q.S,m=S.m;if(Q.placed().some(u=>u.t==t))return 0;
 if(WREADY&&m.pick.length==1&&S.gold<Q.sumCost()){const o=Q.placed()[0],a=seat!=null?seat:o.s;m.hero=t;m.pick=[t];Q.idleUnits();Q.sit(Q.placed()[0],a);sfx('put');fsel=Q.placed()[0];tipK='';skK='';save();hud(1);return 1}
 if(m.pick.length>=Q.shCap()||S.gold<Q.sumCost()){sfx('fail');return 0}const s=seat!=null&&!Q.placed().some(u=>u.s==seat)?seat:freeSeat();if(s<0||!Q.togglePick(t))return 0;Q.setB(Q.B);const u=S.units.find(x=>x.t==t);Q.sit(u,s);landed(u);fsel=u;tipK='';skK='';sfx('great');hud(1);return 1}
function wideKeep(){/* 앉은 자리 기억 */const S=Q.S;S.m.us={};for(const u of Q.placed())S.m.us[u.t]=u.s}
function wideStart(){if(!Q.placed().length||TUTS&&TUTS.i==0&&TSEAT>=0){sfx('fail');return}if(!Q.HR)wideKeep();WREADY=0;DRW=0;if(DIN)close();drwApply();fsel=null;tipK='';sfx('great');save();hud(1)}
let WTK=0/* 판 끝 대사 중 */;
let NEWZ=null;function newZ(t){/* 새 지신이 열림: 얼굴을 크게 보여 준다 */sfx('great');const e=document.createElement('div');e.id='wnew';e.innerHTML=`<img src="${PF[t]}" alt=""><b>${Q.TY[t].n}</b><p>${Q.BIGS[t]?Q.ulOf(t).n+' · '+Q.BIGS[t].n:''}</p>`;e.onclick=()=>e.remove();(HUBON?$('yard'):$('w')).appendChild(e);setTimeout(()=>e.remove(),2600)}
let LVG=0;function wideEnd(w){if(WTK)return;if(w&&scHas('win')){WTK=1;scRun('win').then(()=>{WTK=0;wideEnd(w)});return}{const k='w'+Q.MS().st+'z';if(w&&!WT6&&STL[k]&&!STF()[k]){/* 이긴 뒤 대사가 먼저 */WTK=1;wideTalk(k).then(()=>{WTK=0;wideEnd(w)});return}}{const st=Q.MS().st,P=w&&!WT6&&!LVG&&(MY||st<WEND&&st>=(Q.S.m.wmx||1))&&Q.wideExit(st);if(P){/* 처음 깼고 나가는 길목이 있는 판: 달려 나간 다음 월드맵으로 */WTK=1;sfx('win');fsel=null;scLeave(P).then(f=>{WTK=0;LVG=1;try{wideEnd(w)}finally{LVG=0;f()}});return}}if(!Q.HR)wideKeep();if(!LVG)sfx(w?'win':'lose');fsel=null;const B=Q.B,st=Q.MS().st,en=B.en/B.enm,wv=Math.min(Q.WVN(),B.h+1),more=w&&!WT6&&!MY&&st<WEND&&st>=(Q.S.m.wmx||1)/* 깬 판을 다시 한 것이면 진행은 그대로 */,gd=Q.ROADM()?'길목':'수호물';
 if(WT6)wideInit();else if(more){Q.idleDay(1);if(Q.MS().st==3)Q.MS().st=4/* 옛 1-3 판은 건너뛴다 (그 장면은 다음 판 첫머리로 옮김) */;Q.MS().farm=0;Q.S.m.wmx=Q.MS().st;NEWZ=wideJoin()}else if(w&&!WT6&&!MY&&st>=WEND){STF().ch1=1;const t=wideJoin();if(t!=null)setTimeout(()=>newZ(t),900)}/* 이기면 다음 판. 지면 그 판을 다시 (앞 판으로 물러나지 않는다) */
 Q.idleUnits();Q.setB(null);setMap();size();if(more){/* 이기면 월드맵으로: 토끼가 다음 판까지 걸어간다 */save();WREADY=0;showHub(wno(st)-1);if(NEWZ!=null){const t=NEWZ;NEWZ=null;setTimeout(()=>newZ(t),1700)}return}
 if(Q.HR)wideSetup();else wideSeat();WREADY=1;const e=$('wend');e.querySelector('b').textContent=w?'지켜냈다!':'무너졌다';e.querySelector('i').textContent=w?`${gd} ${Math.round(100*en)}%`:`1-${wno(st)} 웨이브 ${wv}/${Q.WVN()}`;e.classList.toggle('no',!w);$('why').hidden=WT6&&!WSW;if(WSW)$('why').textContent='나가기';e.hidden=false;save();hud(1)}
/* 왼쪽 지신 줄: 얼굴 여섯, 아래 막대는 스킬 준비 정도. 누르면 그 지신을 고른다. 빈 칸을 누르면 지신 창 */
function wideUI(){const w=$('w'),d=document.createElement('div');d.id='wui';d.innerHTML='<div id="wpt"></div><button id="wgo" aria-label="시작"><i></i><b>시작</b></button><div id="wend" hidden><div><b></b><i></i><p><button id="wre">다시</button><button id="why">마당</button></p></div></div>';w.appendChild(d);
 $('wgo').onclick=wideStart;$('wre').onclick=()=>{sfx('put');wideSetup()};$('why').onclick=()=>{sfx('put');if(MY){location.href='map.html#'+MY.st;return}$('wend').hidden=true;showHub()};
 $('wpt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t===''){A2.dtab('z');return}const u=Q.placed().find(x=>x.t==+t);if(u){fsel=fsel==u?null:u;tipK='';sfx('put');hud(1)}};
 w.style.setProperty('--go',`url(${YD_GO})`);const rot=document.createElement('div');rot.id='wrot';rot.innerHTML='<p>화면을 가로로 돌려 주세요</p>';rot.onclick=()=>fsOn(1);document.body.appendChild(rot);setInterval(widePt,150)}
function swCards(){/* 쓸기 시험: 오른쪽 아래 스킬 카드. 지신마다 두 장. 누르면 그 지신을 고른다 */const e=$('wpt'),L=[...Q.placed()].sort((a,b)=>Q.S.m.pick.indexOf(a.t)-Q.S.m.pick.indexOf(b.t));$('wui').style.display=HUBON?'none':'';e.classList.add('sweep');document.documentElement.classList.add('swp');
 const k=L.map(u=>u.t+Q.SWSK[u.t].map(n=>SKC[n]?1:0).join('')).join();if(k!=wpK){wpK=k;e.innerHTML=L.map(u=>`<div>${Q.SWSK[u.t].map((n,i)=>`<button data-t="${u.t}" data-k="${i}" aria-label="${Q.TY[u.t].n} ${n}"><img src="${SKC[n]||PF[u.t]}" alt=""></button>`).join('')}<img class="fc" src="${PF[u.t]}" alt=""></div>`).join('')+(L.length<Q.shCap()?'<button data-t="" class="em" aria-label="지신 넣기">+</button>':'')}
 L.forEach((u,i)=>{const d=e.children[i];if(!d)return;d.classList.toggle('on',fsel==u);d.classList.toggle('bl',u.bld>0)/* 실명: 카드가 어두워진다 */;for(const q of[0,1]){const b=d.children[q],p=Q.B?Math.max(0,1-Q.swCd(u,q)):1;b.style.setProperty('--p',(p*100).toFixed(0)+'%');b.classList.toggle('rd',p>=1&&!WREADY)}});
 $('wgo').hidden=!WREADY||!$('wend').hidden||!!DRW||!!open}
let skK='';function hrCol(){/* 오른쪽 아래 한 줄. 안 부른 지신은 얼굴과 값(누르거나 자리로 끌어서 부른다), 나와 있는 지신은 스킬 두 장. 쿨타임은 위에서부터 걷히는 그늘과 남은 초. 아직 안 열린 둘째는 어둡게. 누르면 그 지신을 고른다. 왼쪽 얼굴 줄은 없앴다 (2026-12-28) */
 $('wpt').hidden=true;$('wpt').style.display='none';let e=$('wsk');if(!e){e=document.createElement('div');e.id='wsk';$('wui').appendChild(e);
  e.onclick=v=>{const b=v.target.closest('button');if(!b)return;if(noClick){noClick=0;return}const t=+b.dataset.t;if(b.dataset.up&&!WREADY){if(!Q.lvBuy(t))sfx('fail');tipK='';hud(1);return}const u=Q.placed().find(x=>x.t==t);if(!u){callUp(t);return}fsel=fsel==u?null:u;tipK='';sfx('put');hud(1)};
  e.addEventListener('pointerdown',v=>{/* 안 부른 얼굴을 끌어다 자리에 놓기 */const b=v.target.closest('button.off');if(!b||dg)return;dg={id:v.pointerId,u:{t:+b.dataset.t,g:0,idle:1},x:v.clientX,y:v.clientY,bench:1,call:1,el:b};try{b.releasePointerCapture(v.pointerId)}catch{}})}
 const S=Q.S,full=S.m.pick.length>=Q.shCap(),c=full?0:Q.sumCost(),L=[...Q.placed()].sort((a,b)=>S.m.pick.indexOf(a.t)-S.m.pick.indexOf(b.t)),OFF=full&&!WREADY?[]:S.m.got.filter(t=>!L.some(u=>u.t==t))/* 다 부르면 남은 얼굴은 숨긴다 */,
  SK=u=>[Q.ulOf(u.t).n,...(Q.BIGS[u.t]?[Q.BIGS[u.t].n]:[])],k=OFF.join()+'|'+c+(WREADY&&!S.gold?'z':'')+'|'+L.map(u=>u.t+SK(u).map(n=>n+(SKC[n]?1:0)).join('')).join();e.hidden=!!DRW||!!open;
 if(k!=skK){skK=k;e.innerHTML=OFF.map(t=>`<button data-t="${t}" class="off" aria-label="${Q.TY[t].n} 부르기"><img src="${PF[t]}" alt="" draggable="false">${full||WREADY&&!S.gold?'':`<u>${c}</u>`}</button>`).join('')+L.map(u=>`<div>${SK(u).map((n,i)=>`<button data-t="${u.t}" data-k="${i}" aria-label="${Q.TY[u.t].n} ${n}"><img class="${SKC[n]?'':'ic'}" src="${SKC[n]||icon(ICN[n]||'star','#ffe9b0')}" alt="" draggable="false"><em></em></button>`).join('')}<button class="up" data-up="1" data-t="${u.t}" aria-label="${Q.TY[u.t].n} 레벨 올리기"><img src="${PF[u.t]}" alt="" draggable="false"><b></b><u></u></button></div>`).join('')}
 for(const b of e.querySelectorAll('.off'))b.classList.toggle('ok',!full&&S.gold>=c);
 L.forEach((u,i)=>{const d=e.children[OFF.length+i];if(!d)return;const sp=Q.terOf(u).cd||1;d.classList.toggle('on',fsel==u);d.classList.toggle('bl',u.bld>0);{const b=d.querySelector('.up'),v=Q.lvCost(u.t);put1(b.querySelector('b'),String(S.lv[u.t]+1));put1(b.querySelector('u'),v?'▲'+v:'');b.classList.toggle('ok',!!v&&!WREADY&&S.gold>=v)}[...d.querySelectorAll('button[data-k]')].forEach((b,q)=>{const lk=q&&S.lv[u.t]<Q.BIGU,c=lk?0:Math.max(0,(q?u.bc:u.uc)||0),m=q?Q.bigCd(u):Q.ucFull(u),p=lk?0:c>0?Math.max(0,1-c/m):1,t=lk?'Lv'+(Q.BIGU+1):c>0?String(Math.ceil(c/sp)):'';b.style.setProperty('--p',(p*100).toFixed(0)+'%');b.classList.toggle('lk',!!lk);b.classList.toggle('rd',p>=1&&!WREADY);put1(b.querySelector('em'),t)})});
 {const b=$('wgo');b.hidden=!WREADY||!$('wend').hidden||!!DRW||!!open;if(!b.hidden){/* 시작 단추: 적이 들어오는 길 입구에 (킹덤러쉬처럼) */const R0=Q.P().R[0];let p=null;for(let d=R0.on*Q.KU;d<R0.LEN*Q.KU*.5;d+=8){/* 입구가 위·아래·오른쪽이어도: 길을 따라 들어오다 단추가 다 보이는 첫 곳 */const q=Q.at(R0,d),z=Q.at(R0,d+8);b.style.setProperty('--ga',Math.atan2(z[1]-q[1],z[0]-q[0])+'rad');p=scr(q[0]/K,0,q[1]/K);if(p&&p[0]>=44&&p[0]<=innerWidth-(p[1]<215?92:44)&&p[1]>=66&&p[1]<=innerHeight-40)break}b.classList.add('gate');if(p){b.style.left=p[0]+'px';b.style.top=p[1]+'px'}}}let g=$('wsoul');if(!g){g=document.createElement('div');g.id='wsoul';g.innerHTML='<i></i><b></b>';$('w').appendChild(g)}g.style.display=HUBON?'none':'';put1(g.querySelector('b'),String(Math.floor(S.gold)))}
let wpK='';function widePt(){wideTalks();if(WSW){if($('wpt'))swCards();return}const L=[...Q.placed()].sort((a,b)=>Q.S.m.pick.indexOf(a.t)-Q.S.m.pick.indexOf(b.t)),k0=L.map(u=>u.t).join();let k=k0;const e=$('wpt');if(!e)return;$('wui').style.display=HUBON?'none':'';if(Q.HR){hrCol();return}const NS=WT6?Q.shCap():Math.min(Q.shCap(),Q.S.m.got.length)/* 만난 지신 수만큼만 칸을 보인다 */;k+=NS;if(k!=wpK){wpK=k;e.innerHTML=Array.from({length:NS},(_,i)=>{const u=L[i];return u?`<button data-t="${u.t}" aria-label="${Q.TY[u.t].n}"><img src="${PF[u.t]}" alt=""><s><i></i></s></button>`:'<button data-t="" class="em" aria-label="지신 넣기">+</button>'}).join('')}
 L.forEach((u,i)=>{const b=e.children[i];if(!b)return;const p=u.uc>0?Math.max(0,1-u.uc/(Q.UCD*Q.stat(u.t).c)):1;b.querySelector('i').style.width=(p*100).toFixed(0)+'%';b.classList.toggle('rd',p>=1);b.classList.toggle('on',fsel==u)});$('wgo').hidden=!WREADY||!$('wend').hidden||!!DRW||!!open}

/* ───── 판마다 적 체력 배수, 합류, 대사 ───── */
const WHPS={1:7.25,2:10.5,4:15,5:9.3,6:6.5,7:8,8:11,9:6.2,10:6.8,11:4.75,12:14,13:12.5,14:8.4,15:9.2,16:8.3,17:11.5,18:6.6,19:5.6,20:6.3,21:3.7}/* 자동 플레이로 맞춘 값 (2026-12-28, 맵을 전부 키우고 걸음을 0.75배로 늦춘 뒤): 지형 자리를 쓰면 돌이 4~9할 남는다. 맵이나 웨이브를 바꾸면 다시 맞춘다 */;
const WJOIN=[[2,4]/* 호랑이는 1-2 싸움 중에 나타난다 (tigerCome). 여기는 놓쳤을 때를 위한 것 */,[1,5],[8,7],[10,12],[11,17],[4,22]]/* [지신, 열리는 판(안쪽 번호)]: 처음 토끼·호랑이, 1-3 깨면 소, 1-5 깨면 원숭이, 1-10 개, 1-15 돼지, 1-20 용 */;
const WLVS=()=>[0,0,0,0];
function wideJoin(){/* 판을 깨면 지신이 하나씩 열린다. 새로 열린 지신 번호를 돌려준다 */const m=Q.S.m,st=Math.max(m.wmx||1,Q.MS().st),o=m.got||[3],g=[3,...WJOIN.filter(([t,s])=>st>=s||t==2&&STF().tg12).map(q=>q[0])];if(STF().ch1&&!g.includes(4))g.push(4)/* 1-20을 깨면 용 */;const n=g.find(t=>!o.includes(t));m.got=g;return n==null?null:n}
async function wideTalk(k){/* 대사 한 묶음: 한 번만 */if(!STL[k]||STF()[k])return;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);await say(k);skipBtn(0);CUTSKIP=0;CUT=0;STY=0;save()}
function wideTalks(){if(Q.HR){hrTick();return}/* 때맞춰 나오는 대사: 판 첫머리(a), 몇 번째 웨이브(h숫자), 보스가 나타났을 때(b) */if(WT6||HUBON||CUT||STY||WTK||!running||open)return;const st=Q.MS().st,f=STF(),B=Q.B,go=k=>STL[k]&&!f[k]?(wideTalk(k),1):0;
 if(!B){if(WREADY&&$('wend').hidden)go('w'+st+'a');return}if(B.over)return;if(B.h>=0&&go('w'+st+'h'+B.h))return;if(B.es.some(e=>!e.dead&&'WMKJ'.includes(e.sw||'-')&&!e.tw&&e.x>40*K))go('w'+st+'b')/* 보스가 화면에 들어선 뒤에 */}

/* ───── 1-1 안내: 자리 옮기기, 레벨 올리기. 혼불로 지신 부르기. 이 셋뿐이다 (2026-12-28) ───── */
function markUp(x,z,h,t='!'){/* 머리 위 느낌표 (scene.js의 EMO) */SCEL.push({x,z,up:h,id:t,t:.9,t0:performance.now()});sfx('charge')}
function cut11W(u){/* 1-1 첫 장면: 원래 연출 그대로 (어둠 속 당근밭 → 도깨비불 → 어둠이 걷힘). 대사 대신 물음표·느낌표. 끝나면 그대로 싸움이 이어진다 */STF().hr0=1;save();if(u.t!=3){Q.S.m.hero=3;Q.S.m.pick=[3];Q.idleUnits();u=Q.placed()[0]}WREADY=0;Q.begin();return cut11(u)}
function hrTut0(){/* 판에 들어온 뒤 안내 (scenes.json "1|tut"). 자리 옮기기 → 시작 */if(!TUTS&&scHas('tut'))scRun('tut')}
async function tigerCome(){/* 1-2 세 번째 웨이브: 토끼 혼자 버티는데 호랑이가 화면 밖에서 뛰어들어 도깨비들을 쓸어 버리고 함께 싸운다 (처음 한 번, 공짜) */const f=STF(),B=Q.B,rb=Q.placed()[0];f.tg12=1;fsel=null;CUT=1;STY=1;CUTSKIP=0;skipBtn(1);
 if(rb&&!CUTSKIP){markUp(rb.x/K,rb.y/K,46);await wait(700)}
 const tg=Q.storyJoin(2);if(tg){/* 토끼 가까운 빈 자리에 */const T=Q.seats(),used=Q.placed().filter(u=>u!=tg).map(u=>u.s);let b=-1,m=1e9;T.forEach(([x,z],i)=>{if(used.includes(i)||!rb)return;const d=Math.hypot(x-rb.x,z-rb.y);if(d>=50*Q.KU&&d<m){m=d;b=i}});if(b>=0)Q.sit(tg,b);const tx=tg.x,ty=tg.y;
  if(!CUTSKIP){tg.hidT=1e9;tg.x=tg.y=-9e5;roarSnd();const im=document.createElement('img');im.src=TIGER_PNG;im.style.cssText='position:fixed;z-index:57;image-rendering:pixelated;pointer-events:none;transform-origin:50% 90%';document.body.appendChild(im);const t0=performance.now(),D=600;
   while(!CUTSKIP){const p=scr(tx,0,ty),q=scr(tx+K,0,ty),sc=p&&q?Math.abs(q[0]-p[0]):1,v=Math.min(1,(performance.now()-t0)/D);if(p){im.style.left=p[0]-innerWidth*.7*(1-v)+'px';im.style.top=p[1]-innerHeight*.45*(4*v*(1-v))-(1-v)*innerHeight*.15+'px';im.style.transform=`translate(-50%,-90%) scale(${sc})`}if(v>=1)break;await wait(16)}
   im.remove();tg.x=tx;tg.y=ty;tg.hidT=0;shake=Math.max(shake||0,.5);burst(tx/K,6,ty/K,26,110,['#d8c8a8','#8a7050','#fff'],{g:20,t:.5});sfx('thud');await wait(CUTSKIP?0:250)}
  const L=B.es.filter(e=>!e.dead&&!e.tw);if(!CUTSKIP&&L.length&&Q.cutHunt(tg,L)){let last=performance.now(),end=.45;while(!CUTSKIP){const n=performance.now(),dt=Math.min(.05,(n-last)/1000);last=n;if(Q.cutStep(dt))end=.45;else if((end-=dt)<=0)break;await wait(16)}}
  tg.tc=null;tg.hold=0;tg.hidT=0;tg.x=tx;tg.y=ty;for(const e of L)if(!e.dead){e.dead=1;e.gone=1}}
 B.nq=[];B.tfx=[];B.rake=[];B.cutH=0;if(tg&&rb&&!CUTSKIP){markUp(tg.x/K,tg.y/K,46,':반짝');await wait(500)}skipBtn(0);CUTSKIP=0;CUT=0;STY=0;save();hud(1)}
function hrTick(){/* 싸움 중 안내: 혼불이 모이면 지신을 눌러 레벨을 올린다 */const f=STF(),B=Q.B;if(HUBON||open||TUTS||WREADY||CUT||STY||!B||B.over)return;if(B.h>=0){/* 만든 장면: 시작한 뒤, 몇 번째 웨이브 전 */if(scHas('start')){f.hr3=1;scRun('start');return}if(B.h>0&&scHas('w'+(B.h+1))){scRun('w'+(B.h+1));return}}if(Q.MS().st==2&&!f.tg12&&!MY&&B.h>=2&&!Q.S.m.got.includes(2)&&B.es.filter(e=>!e.dead&&!e.tw&&e.d>Q.PR(e).on*Q.KU+40*Q.KU).length>=3){tigerCome();return}
 if(Q.MS().st==4&&!f.hr3&&B.h>=0){/* 1-3 처음 한 번: 화면이 넓어지며 덩치가 짚단을 차 넣는다 (대사 없음) */f.hr3=1;save();cut14W(Q.placed()[0]);return}/* 처음 레벨을 올릴 수 있을 때, 처음 다른 지신을 부를 수 있을 때, 수호물이 처음 맞았을 때 (scenes.json) */const u=Q.placed()[0];
 if(u&&scHas('lvok')&&Q.lvCost(u.t)&&Q.S.gold>=Q.lvCost(u.t)){f.hr1=1;fsel=null;scRun('lvok');return}
 if(u&&!scHas('lvok')&&scHas('callok')){if(Q.S.m.pick.length>1){f['x'+Q.MS().st+'_callok']=1;return}if(Q.S.gold>=Q.sumCost()&&Q.S.m.got.length>Q.S.m.pick.length){f.hr1b=1;scRun('callok');return}}
 if(B.en<B.enm&&scHas('hurt'))scRun('hurt')}

/* ───── 가로판 옛 연출 (지금은 부르지 않는다. 다시 쓸 때를 위해 남겨 둠) ───── */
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
 const PT=Q.P().PT,end=PT[PT.length-1],L=Q.P().R[0].LEN*Q.KU;if(!Q.HR)Q.sit(u,nearCell(352,132));
 const fly=async(e,dur)=>{const t0=performance.now();while(!CUTSKIP&&e.tw){const v=Math.min(1,(performance.now()-t0)/dur),w=e.tw;w.q=v;e.x=w.x0+(w.x1-w.x0)*v;e.y=w.y0+(w.y1-w.y0)*v;if(v>=1)break;await wait(16)}Q.twLand(e)};
 if(!CUTSKIP){WVIEW=1.5;size();const XL=-OXV/* 화면 왼쪽 끝의 맵 좌표 */,z=42;await wait(150);blk(0,600);await wait(1200);
  /* 짚단 셋이 먼저 걸어 나온다 → 덩치가 뒤따라 나온다 → 발로 뻥 차서 맵 안으로 날린다 */
  const ST=[0,1,2].map(i=>({x:XL-20-i*26,z:z+(i-1)*9}));SSR={x:XL-90,z,f:8,dc:1,st:ST};let t0=performance.now();
  while(!CUTSKIP){const t=(performance.now()-t0)/1000,v=Math.min(1,t/1.5);ST.forEach((s,i)=>{s.x=XL-20-i*26+(160+i*4)*v});if(v>=1)break;await wait(16)}
  t0=performance.now();while(!CUTSKIP){const t=(performance.now()-t0),v=Math.min(1,t/1300);SSR.x=XL-90+172*v;SSR.f=8+Math.floor(t/110)%8;if(v>=1)break;await wait(16)}
  if(!CUTSKIP){t0=performance.now();let hit=0,p=null;const KF=Q.KICK.f;
   while(!CUTSKIP){const t=(performance.now()-t0)/1000;let fi=0;for(const[a,n]of KF)if(t>=a)fi=n;SSR.f=fi;
    if(!hit&&t>=Q.KICK.hit){hit=1;shake=Math.max(shake||0,.4);sfx('thud');sfx('drum');const P=ST.map((s,i)=>fly(Q.strawIn(L*(.5+i*.13),s.x,s.z-8,1.6+i*.12,120+i*14),1600+i*120));SSR.st=[];p=Promise.all(P);await wait(350);
     /* 넓은 그림을 1-3 크기까지 당긴다: 다 당기면 평소 화면과 똑같은 자리 */const r=box.getBoundingClientRect(),k=VW/WV0[0];cvs.style.transformOrigin='0 0';cvs.style.transition='transform 1.3s cubic-bezier(.45,0,.35,1)';cvs.style.transform=`translate(${-(VW-WV0[0])/VW*r.width*k}px,${-(OYB-WV0[2])/VH*r.height*k}px) scale(${k})`}
    if(t>=Q.KICK.end)break;await wait(16)}
   if(p){await p;await wait(150)}}}
 SSR=null;WVIEW=0;size();camOff();blk(0,1);await wait(300);if(!Q.HR)await say('c14a');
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
if(window.__g)Object.assign(window.__g,{wideEnd,dgo:v=>A2.dgo(v),callUp,seatCov,WHPS,wst:()=>({ready:WREADY,cut:CUT,sty:STY,hub:HUBON})})/* 시험 스크립트용 */;
