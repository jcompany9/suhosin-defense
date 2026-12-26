/* ═════ 가로 시험판 (주소 뒤에 ?wide): 1-6 한 판만. 맵 그림, 왼쪽 지신 줄, 시작·결과 ═════ */
/* 맵 그림: tools/tilemap.py 가 타일로 깔아 둔 한 장 (여백: 양옆 224, 위아래 128) */
import W16_PNG from './hub/wide_1_6.png';
const W16=new Image();W16.onload=()=>{if(running)setMap()};W16.src=W16_PNG;
function buildWide(){const c=mk(512+MW*2,B0+288+260),g=c.getContext('2d');g.fillStyle='#24492f';g.fillRect(0,0,c.width,c.height);if(W16.complete&&W16.width)g.drawImage(W16,MW-224,B0-128);return c}

/* ───── 판 준비: 지신 여섯, 레벨은 늘 같게 (자리와 조합만 겨루게) ───── */
const WLV=13,WSET={3:0,2:1,6:2,1:3,9:4,10:5}/* 처음 앉는 자리 [지신:자리] */;
function wideInit(){const S=Q.S,m=S.m;m.mode='idle';m.map=0;m.maps[0].st=6;m.maps[0].farm=0;m.got=[...Array(12).keys()];const old=m.us;if(!old||!m.pick||m.pick.length<2){m.pick=Object.keys(WSET).map(Number);m.us={...WSET}}S.lv=Array(12).fill(WLV);m.xp=Array(12).fill(0);S.gold=0;S.tut=0;S.lab=null;m.unl={spd:1};S.spd=1;const f=STF();for(const k in DEVF)for(const x of DEVF[k])f[x]=1;f.c1t=f.c15r=f.c1r=1;Q.setWHP(WHPV)}
let WHPV=globalThis.WHPT||10;
function wideSeat(){/* 기억한 자리에 그대로 앉힌다 (자동 자리 정하기가 섞어 놓지 않게) */const us=Q.S.m.us||{},L=Q.placed(),bz=new Set();for(const u of L){const s=us[u.t];if(s!=null&&Q.seats()[s]&&!bz.has(s)){bz.add(s);u._w=s}else u._w=-1}for(const u of L){if(u._w<0){u._w=Q.seats().findIndex((_,i)=>!bz.has(i));bz.add(u._w)}Q.sit(u,u._w);delete u._w}}
function wideGo(){wideSeat();const t=$('title');t&&t.remove();running=1;WREADY=1;wideUI();hud(1)}
function wideKeep(){/* 앉은 자리 기억 */const S=Q.S;S.m.us={};for(const u of Q.placed())S.m.us[u.t]=u.s}
function wideStart(){if(!Q.placed().length){sfx('fail');return}wideKeep();WREADY=0;DRW=0;if(DIN)close();drwApply();fsel=null;tipK='';sfx('great');save();hud(1)}
function wideEnd(w){wideKeep();sfx(w?'win':'lose');const e=$('wend');e.querySelector('b').textContent=w?'지켜냈다!':'무너졌다';e.querySelector('i').textContent=w?`수호물 ${Math.round(100*Q.B.en/Q.B.enm)}%`:`웨이브 ${Math.min(Q.WVN(),Q.B.h+1)}/${Q.WVN()}`;e.classList.toggle('no',!w);e.hidden=false;fsel=null;wideInit();Q.idleUnits();wideSeat();Q.setB(null);setMap();WREADY=1;save();hud(1)}
/* 왼쪽 지신 줄: 얼굴 여섯, 아래 막대는 스킬 준비 정도. 누르면 그 지신을 고른다. 빈 칸을 누르면 지신 창 */
function wideUI(){const w=$('w'),d=document.createElement('div');d.id='wui';d.innerHTML='<div id="wpt"></div><button id="wgo">시작</button><div id="wend" hidden><div><b></b><i></i><button id="wre">다시</button></div></div>';w.appendChild(d);
 $('wgo').onclick=wideStart;$('wre').onclick=()=>{$('wend').hidden=true;sfx('put')};
 $('wpt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(t===''){A2.dtab('z');return}const u=Q.placed().find(x=>x.t==+t);if(u){fsel=fsel==u?null:u;tipK='';sfx('put');hud(1)}};
 w.style.setProperty('--go',`url(${YD_GO})`);const rot=document.createElement('div');rot.id='wrot';rot.innerHTML='<p>화면을 가로로 돌려 주세요</p>';rot.onclick=()=>fsOn(1);document.body.appendChild(rot);setInterval(widePt,150)}
let wpK='';function widePt(){const L=[...Q.placed()].sort((a,b)=>Q.S.m.pick.indexOf(a.t)-Q.S.m.pick.indexOf(b.t)),k=L.map(u=>u.t).join();const e=$('wpt');if(!e)return;if(k!=wpK){wpK=k;e.innerHTML=Array.from({length:Q.shCap()},(_,i)=>{const u=L[i];return u?`<button data-t="${u.t}" aria-label="${Q.TY[u.t].n}"><img src="${PF[u.t]}" alt=""><s><i></i></s></button>`:'<button data-t="" class="em" aria-label="지신 넣기">+</button>'}).join('')}
 L.forEach((u,i)=>{const b=e.children[i];if(!b)return;const p=u.uc>0?Math.max(0,1-u.uc/(Q.UCD*Q.stat(u.t).c)):1;b.querySelector('i').style.width=(p*100).toFixed(0)+'%';b.classList.toggle('rd',p>=1);b.classList.toggle('on',fsel==u)});$('wgo').hidden=!WREADY||!$('wend').hidden||!!DRW||!!open}
