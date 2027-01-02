/* ═════ 뼈대: 저장, 소리, 전체 화면, 새 버전 확인. 화면은 kr.js(싸움터)와 camp.js(야영지)가 그린다 ═════ */
import SWDMP3 from './snd/swd.mp3';import CGHMP3 from './snd/cgh.mp3';import BELLMP3 from './snd/bell.mp3';import RAINMP3 from './snd/rain.mp3';import ELECMP3 from './snd/elec.mp3';
const $=i=>document.getElementById(i);
/* ── 기록 ── 이름과 모양은 예전 가로판 그대로라 하던 기록이 이어진다. m.wmx는 안쪽 번호(3을 건너뛴다: 셋째 날 = 4) */
const KEY='suhosin-wide-v2',ist=n=>n>=3?n+1:n,wno=st=>st>=4?st-1:st;
const Q=(()=>{const HRL=30,HRN=l=>180+35*l/* 다음 레벨까지 필요한 경험치 */,lvAt=n=>{/* 날 n개를 깼을 때의 레벨과 남은 경험치 */let x=n*100,l=0;while(l<HRL-1&&x>=HRN(l))x-=HRN(l++);return[l,x]},zero=()=>Array(12).fill(0),S={v:4,snd:1,bgm:1,lv:zero(),m:{wmx:1,xp:zero()}};
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.v==4){Object.assign(S,s);const m=S.m=s.m||{};if(!Array.isArray(S.lv)||S.lv.length<12)S.lv=zero();if(!Array.isArray(m.xp)||m.xp.length<12)m.xp=zero();const o=m.maps&&m.maps[0]&&m.maps[0].st;m.wmx=Math.max(1,m.wmx|0,o|0);if(m.wmx==3)m.wmx=4}}catch{}
 /* 한 번도 안 키운 지신은 깬 날 수만큼 채워 준다 */{const[l,x]=lvAt(wno(S.m.wmx)-1);for(let t=0;t<12;t++)if(!S.lv[t]&&!S.m.xp[t]){S.lv[t]=l;S.m.xp[t]=x}}
 return{S,HRL,HRN,lvAt}})();
const save=()=>{try{Q.S.m.last=Date.now();localStorage.setItem(KEY,JSON.stringify(Q.S))}catch{}};
/* 처음부터: 소리와 풍경 효과만 남기고 기록을 모두 비운 뒤 다시 연다 */const wipeAll=()=>{const S=Q.S;for(const k in S)if(!['v','snd','bgm','nofx'].includes(k))delete S[k];S.lv=Array(12).fill(0);S.m={wmx:1,xp:Array(12).fill(0)};save();location.reload()};
const wmTop=()=>wno(Q.S.m.wmx)-1/* 닿은 마지막 날 (0부터) */,wmDone=wmTop;
/* ── 별과 수호물 강화 ── (2027-01-02, 사용자) 별은 날마다 가장 많이 딴 수만 남는다(m.st). 강화는 별로 사고 그 장에서만 통한다(m.up[장]).
   N 이름, D 설명, V 단계마다의 값, 값은 UPC. 다른 장이 생기면 chOf만 맞추면 된다 */
const UPC=[1,2,4],UPG=[/* 야영지에서 이 차례로 시계처럼 놓인다. T는 값 대신 보일 글 */
 {k:'hp',N:'단단한 껍질',D:['돌당근 체력','+'],V:[15,30,50]},
 {k:'thorn',N:'돌가시',D:['돌당근을 때린 적에게 피해',''],V:[1,2,3]},
 {k:'root',N:'마지막 뿌리',D:['당근 체력 30%에서 모든 적 묶기','','초'],V:[4,6,8]},
 {k:'heal',N:'되찾는 숨',D:['웨이브마다 당근 체력 회복','+'],V:[3,5,8]},
 {k:'gold',N:'모인 혼불',D:['시작 혼불','+'],V:[40,80,130]},
 {k:'early',N:'이른 싸움',D:['웨이브를 일찍 부르면 혼불','','배'],V:[1.5,2,3]},
 {k:'first',N:'첫 장승',D:['처음 세우는 장승 값','-','%'],V:[.4,.7,1],T:{3:'공짜'}},
 {k:'tot',N:'장승의 기운',D:['장승 공격력','+','%'],V:[.05,.1,.15]},
 {k:'god',N:'지신의 기운',D:['지신 공격력과 체력','+','%'],V:[.05,.1,.15]},
 {k:'cd',N:'빠른 비기',D:['지신 비기 재사용 대기시간','-','%'],V:[.05,.1,.15]},
 {k:'call',N:'빠른 부름',D:['쓰러진 지신이 일어나는 시간','-','%'],V:[.2,.35,.5]},
 {k:'boss',N:'두목 사냥',D:['두목에게 주는 피해','+','%'],V:[.08,.16,.25]}],
 chOf=n=>1/* 열두 날이 한 장. 지금은 1장뿐 */,upBox=(c=1)=>{const m=Q.S.m;m.up=m.up||{};return m.up[c]=m.up[c]||{}},upLv=(k,c)=>Math.min(3,upBox(c)[k]|0),upV=(k,n)=>{const l=upLv(k,chOf(n));return l?UPG.find(u=>u.k==k).V[l-1]:0},
 stBox=()=>{const m=Q.S.m;if(!m.st){/* 별을 안 적던 때에 깬 날은 하나로 친다 */m.st={};for(let i=1;i<wno(m.wmx);i++)m.st[i]=1}return m.st},starOf=n=>stBox()[n]|0,redOf=n=>(Q.S.m.rs||{})[n]|0/* 빨간 별(0~2). 1 붉은 달을 깼다 */,redWin=(n,k)=>{const m=Q.S.m;m.rs=m.rs||{};m.rs[n]=Math.max(m.rs[n]|0,k)},starWin=(n,s)=>{const b=stBox();b[n]=Math.max(b[n]|0,s)},
 starAll=(c=1)=>Object.keys(stBox()).reduce((a,n)=>a+(chOf(+n)==c?stBox()[n]|0:0),0),starUsed=(c=1)=>UPG.reduce((a,u)=>{for(let i=0;i<upLv(u.k,c);i++)a+=UPC[i];return a},0),starLeft=c=>starAll(c)-starUsed(c),
 upBuy=(i,c=1)=>{const k=UPG[i].k,l=upLv(k,c);if(l>2||starLeft(c)<UPC[l])return 0;upBox(c)[k]=l+1;return 1},upReset=(c=1)=>{Q.S.m.up[c]={}};
/* 그날을 처음 이기면 다음 날이 열린다 */const winDay=n=>{if(n>=wno(Q.S.m.wmx)){Q.S.m.wmx=ist(n+1);return n}return null};
/* ── 소리 ── 합성음(SFX)과 소리 파일(SNDS) */
let ac=null,bus=null,wet=null,noise=null,lastS={};
function wire(){ // 전체 소리를 눌러 주는 장치와 짧은 울림
 const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.attack.value=.003;c.release.value=.16;bus=ac.createGain();bus.connect(c).connect(ac.destination);
 const n=ac.sampleRate,b=ac.createBuffer(2,n*.7,n);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){l+=((Math.random()*2-1)-l)*.28;d[i]=l*Math.pow(1-i/d.length,3.2)}}
 const v=ac.createConvolver();v.buffer=b;wet=ac.createGain();wet.gain.value=.5;wet.connect(v).connect(bus);
 noise=ac.createBuffer(1,n,n);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
const SFX=(()=>{let T=0,out,pit=1,vol=1;
 const env=(v,d,at,a)=>{const g=ac.createGain(),t=T+at;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
 const O=(f,f2,d,v,at=0,ty='sine',a=.003)=>{const o=ac.createOscillator(),t=T+at;o.type=ty;o.frequency.setValueAtTime(f*pit,t);o.frequency.exponentialRampToValueAtTime(f2*pit,t+d*.8);o.connect(env(v,d,at,a));o.start(t);o.stop(t+d+.03)};
 const N=(ty,f,f2,d,v,at=0,q=.8,a=.002)=>{const b=ac.createBufferSource(),l=ac.createBiquadFilter(),t=T+at;b.buffer=noise;b.loop=true;l.type=ty;l.Q.value=q;l.frequency.setValueAtTime(f*pit,t);l.frequency.exponentialRampToValueAtTime(f2*pit,t+d);b.connect(l).connect(env(v,d,at,a));b.start(t,Math.random()*.9);b.stop(t+d+.03)};
 const M=(f,v,at,d=.55)=>{O(f,f,d,v,at);O(f*3.99,f*3.99,.09,v*.22,at);N('bandpass',2600,1800,.02,v*.3,at)}; // 나무 건반
 const K={ // [같은 소리 사이 간격, 울림 양, 만드는 법]
  sword:[.08,.12,g=>{N('bandpass',1500,4200,.07,.2,0,1.1,.02);N('bandpass',4200,2600,.035,.2,.045);O(190,58,.13,.5,.045);N('lowpass',900,220,.09,.3,.045);if(g>2)O(2350,2300,.22,.025,.05)}],
  arrow:[.08,.1,g=>{N('bandpass',2400,1300,.03,.26);O(310,105,.085,.6);N('lowpass',1500,420,.06,.3);if(g>2)O(170,60,.14,.25)}],
  fire:[.11,.2,g=>{N('lowpass',2400,170,.32,.5,0,.6,.006);O(135,40,.28,.6);N('bandpass',3200,1500,.06,.12,.05);N('bandpass',2500,1200,.05,.09,.13)}],
  water:[.11,.28,g=>{O(380,1050,.08,.34);O(560,1500,.065,.24,.055);O(440,1200,.055,.17,.105);N('bandpass',1300,420,.22,.34,0,.7,.008);O(150,62,.15,.32)}],
  zap:[.09,.12,g=>{N('highpass',6000,2200,.09,.3,0,1.2,.002);O(1400,180,.09,.22,0,'sawtooth');N('bandpass',3200,900,.12,.22,.02,2);O(90,40,.12,.35,.01)}],/* 용 여의주 번개 */
  gun1:[.05,.06,g=>{N('highpass',3800,1400,.05,.3,0,.8,.001);O(300,70,.06,.34);N('lowpass',1800,300,.09,.26)}],/* 소총 */
  gun2:[.05,.05,g=>{N('bandpass',2600,900,.045,.34,0,.9,.001);O(210,60,.05,.36);N('lowpass',1200,240,.07,.24)}],/* 기관총 */
  gun3:[.1,.22,g=>{N('lowpass',5200,260,.3,.6,0,.7,.001);O(170,38,.26,.7);N('highpass',2600,1200,.07,.3);N('bandpass',1800,2400,.04,.2,.34,3);N('bandpass',2600,1700,.04,.22,.44,3)}],/* 샷건: 쾅, 철컥 */
  pump:[.1,.06,g=>{N('bandpass',1700,2300,.04,.26,0,3);N('bandpass',2700,1700,.05,.28,.09,3)}],/* 철컥 */
  fanw:[.1,.12,g=>{N('bandpass',500,2400,.16,.5,0,.9,.02);N('lowpass',900,300,.3,.34,.05);O(180,90,.2,.2,.04)}],/* 불부채 휙 */
  phx:[.3,.4,g=>{O(700,1750,.22,.2,0,'triangle',.02);O(1750,1150,.4,.2,.2,'triangle',.02);O(1400,2300,.18,.09,.22);N('bandpass',800,2600,.6,.22,0,.8,.08)}],/* 봉황 울음 */
  metf:[.2,.3,g=>{N('bandpass',2600,260,.8,.4,0,.7,.1);O(620,70,.8,.22,0,'triangle',.1)}],/* 메테오 떨어지는 소리 */
  flash:[.1,.4,g=>{N('highpass',7000,1800,.16,.6,0,.7,.001);O(180,50,.18,.6);N('lowpass',2400,200,.3,.35);O(5200,5000,1.1,.07,.05);O(6300,6150,.9,.035,.05)}],/* 섬광탄: 팡! 삐이- */
  boom2:[.1,.34,g=>{N('lowpass',3800,120,.6,.75,0,.7,.002);O(130,28,.5,.85);N('highpass',3000,900,.1,.3);N('lowpass',700,90,.7,.35,.08)}],/* 수류탄 */
  pop:[.07,.1,g=>{O(300,640,.06,.3);N('lowpass',1400,500,.05,.2)}],
  charge:[.3,.3,g=>{O(220,880,.34,.12,0,'triangle',.12);N('bandpass',900,4200,.36,.1,0,1.4,.16)}],
  ult0:[.2,.25,g=>{N('bandpass',5200,900,.22,.34,0,.8,.004);O(240,52,.26,.6);N('lowpass',1600,200,.2,.4,.03)}],
  ult1:[.2,.35,g=>{N('lowpass',3200,140,.7,.6,0,.6,.03);O(110,34,.6,.7);N('bandpass',2800,900,.3,.14,.2)}],
  ult2:[.2,.4,g=>{N('lowpass',900,260,.6,.4,0,1.6,.06);O(180,420,.12,.22,.1);O(150,360,.12,.2,.3);O(210,480,.1,.16,.5)}],
  ult3:[.2,.7,g=>{for(const[f,v]of[[196,.5],[392,.2],[523,.14],[784,.08]])O(f,f*.995,1.5,v,.28);N('bandpass',2400,1200,.05,.3,.28)}],
  thud:[.15,.35,g=>{O(120,30,.5,.95);N('lowpass',1300,90,.4,.7);N('bandpass',2600,700,.12,.2)}],
  bossdown:[.5,.5,g=>{O(120,28,1,.8);N('lowpass',2600,90,.9,.6,0,.5,.005);N('highpass',3000,1800,.12,.2);[392,523,659,784].forEach((f,i)=>M(f,.2,.35+i*.09,.8))}],
  leak:[.12,.2,g=>{O(190,70,.3,.5);O(142,52,.34,.3,.07);N('lowpass',600,160,.18,.3)}],
  drum:[.2,.3,g=>{O(155,62,.42,.7);N('lowpass',1100,200,.12,.35);O(155,62,.3,.4,.2);N('lowpass',1100,200,.09,.2,.2)}],
  boss:[.4,.5,g=>{for(const at of[0,.26,.52]){O(105,38,.6,.85,at);N('lowpass',700,110,.22,.45,at)}O(58,52,1.4,.3,.5,'triangle',.25)}],
  draw:[.05,.25,g=>{N('bandpass',1800,3600,.06,.14,0,1,.02);M(523*Math.pow(1.122,g*2),.26,.05)}],
  great:[.2,.5,g=>{[523,659,784,1047,1319].forEach((f,i)=>M(f,.24,i*.07,.8));N('highpass',5000,8000,.7,.035,.2,.6,.25);O(131,130,.8,.2)}],
  good:[.1,.35,g=>{O(120,60,.16,.35);M(523,.24,.03);M(784,.26,.12,.7)}],
  fail:[.1,.2,g=>{M(262,.24,0,.3);M(208,.24,.13,.45);N('lowpass',700,200,.16,.14,.13)}],
  win:[.5,.5,g=>{[523,659,784,1047].forEach((f,i)=>M(f,.26,i*.11,.8));[523,659,784].forEach(f=>M(f,.14,.5,1.2));O(131,130,1,.22,.5)}],
  lose:[.5,.5,g=>{[440,349,294].forEach((f,i)=>M(f,.24,i*.2,.9));O(147,73,1,.25,.4)}],
  up:[.05,.25,g=>{M(659,.2,0,.3);M(988,.2,.07,.5);N('bandpass',1500,5000,.16,.06,0,1,.06)}],
  /* 책장 넘기기: 사각 쓸리고 툭 내려앉는다 */page:[.05,.06,g=>{N('bandpass',1500,4600,.2,.13,0,.7,.07);N('highpass',5200,3000,.16,.06,.06,.6,.05);N('lowpass',900,260,.09,.24,.36)}],
  put:[.05,.1,g=>{O(260,120,.08,.42);N('lowpass',1200,400,.05,.22)}],
  /* 넷째 날 끝: 바람, 나무 갈라짐, 두억시니 괴성, 도약, 껍질 쩍, 조각 구르기 */
  wnd:[.5,.3,g=>{N('bandpass',380,720,1.7,.16,0,.6,.5)}],
  twig:[.1,.2,g=>{N('bandpass',1700,500,.06,.6);N('bandpass',2500,800,.045,.5,.06,2);N('bandpass',1400,420,.08,.5,.13);O(130,55,.2,.4,.1)}],
  grwl:[.5,.4,g=>{O(92,56,1,.5,0,'sawtooth',.14);O(61,44,1.1,.45,.04,'square',.12);N('lowpass',520,150,1,.5,0,1,.12)}],
  swoop:[.2,.15,g=>{N('bandpass',500,3200,.46,.7,0,.8,.14)}],
  shell:[.2,.35,g=>{N('highpass',2800,900,.05,.8);N('bandpass',1500,380,.13,.9,.03,1.5);N('bandpass',2300,700,.07,.6,.11,2);O(210,58,.14,.6,.02)}],
  rubb:[.3,.35,g=>{O(105,46,.24,.6);N('lowpass',900,180,.25,.6);for(let i=0;i<8;i++)N('bandpass',1900-i*90,620,.045,.34*.8**i,.34+i*.13+(i%3)*.02,1.6)}],
  coin:[.05,.25,g=>{M(1319,.13,0,.25);M(1760,.14,.06,.45)}]};
 return(k,x=180,g=0,when)=>{if(!K[k])return/* 없는 소리 이름은 그냥 넘김 */;const[gap,w,fn]=K[k];T=when??ac.currentTime;if(T-(lastS[k]??-9)<gap)return;lastS[k]=T;
  const hit=/sword|arrow|fire|water|pop/.test(k);pit=hit?(.93+Math.random()*.14)*(1-g*.035):1;vol=hit?.8+g*.06:.75;
  out=ac.createGain();let e=out;if(ac.createStereoPanner){e=ac.createStereoPanner();e.pan.value=Math.max(-.6,Math.min(.6,(x-180)/300));out.connect(e)}e.connect(bus);const r=ac.createGain();r.gain.value=w;e.connect(r).connect(wet);fn(g)}})();

const SKV=.55/* 효과음 전체 크기 */;
let ELB=null,elL=0,elT=0;function elecSnd(x){/* 번개(zap): 사용자가 준 전기 소리. 너무 잦으면 겹치지 않게 0.06초 간격 */const S=Q.S;if(ac.currentTime-elT<.06)return;elT=ac.currentTime;const go=()=>{const s=ac.createBufferSource(),g=ac.createGain();g.gain.value=S.snd*SKV*.24;s.buffer=ELB;s.connect(g).connect(ac.destination);s.start()};if(ELB)return go();if(elL)return;elL=1;Promise.resolve().then(()=>{const s=atob(ELECMP3.split(',')[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return ac.decodeAudioData(a.buffer)}).then(b=>{ELB=b;go()}).catch(()=>{elL=0})}
const SNDS={mbell:BELLMP3/* 무음참 방울 */,rain:RAINMP3/* 빗소리 (되풀이) */,swd:SWDMP3,cgh:CGHMP3/* 큰 것이 땅에 쿵 박힘 */},SVOL={mbell:.5,rain:.2,swd:.2,cgh:.32},SGAP={swd:.05,cgh:.07},SLT={},SRATE={swd:.15},SBUF={},SLD={};
function bufSnd(k,dur){/* 사용자가 준 소리 파일 재생. rain은 dur초 동안 되풀이하며 0.5초에 걸쳐 커졌다가 끝에 0.8초 잦아듦 */const S=Q.S;if(SGAP[k]){if(ac.currentTime-(SLT[k]||0)<SGAP[k])return;SLT[k]=ac.currentTime}const go=()=>{const s=ac.createBufferSource(),g=ac.createGain(),v=S.snd*SKV*SVOL[k],t0=ac.currentTime;s.buffer=SBUF[k];if(SRATE[k])s.playbackRate.value=1+(Math.random()*2-1)*SRATE[k];if(k=='rain'){s.loop=true;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.5);g.gain.setValueAtTime(v,t0+Math.max(.6,dur));g.gain.linearRampToValueAtTime(0,t0+Math.max(.6,dur)+.8);s.start(t0);s.stop(t0+Math.max(.6,dur)+.9)}else{g.gain.value=v;s.start(t0)}s.connect(g).connect(ac.destination)};if(SBUF[k])return go();if(SLD[k])return;SLD[k]=1;Promise.resolve().then(()=>{const s=atob(SNDS[k].split(',')[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return ac.decodeAudioData(a.buffer)}).then(b=>{SBUF[k]=b;go()}).catch(()=>{SLD[k]=0})}
function sndPre(){/* 전기·천둥·빗소리 파일을 미리 풀어 둔다 */const dec=d=>{const s=atob(d.split(',')[1]),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return ac.decodeAudioData(a.buffer)};if(!ELB&&!elL){elL=1;dec(ELECMP3).then(b=>{ELB=b}).catch(()=>{elL=0})}for(const k in SNDS)if(!SBUF[k]&&!SLD[k]){SLD[k]=1;dec(SNDS[k]).then(b=>{SBUF[k]=b}).catch(()=>{SLD[k]=0})}}
const MUTE=new Set(['ult0','ult1','ult2','ult3','great','good','up','coin','draw','put']);
const SFXL={};const sfx=(k,x,g)=>{const S=Q.S;if(!S.snd||!ac||ac.state!='running')return;{const n=performance.now();if(n-(SFXL[k]||0)<60)return;SFXL[k]=n}/* 같은 소리가 한꺼번에 몰리면 렉: 0.06초에 한 번만 */bus.gain.value=S.snd*SKV;if(k=='charge'||MUTE.has(k))return/* 기 모으는 소리와 띠로롱 하는 합성음(필살기 신호음·좋음·강화·동전 등)은 뺌 — 되살리려면 MUTE에서 지우면 됨 */;if(k=='zap')return elecSnd(x);if(SNDS[k])return bufSnd(k,x);SFX(k,x,g)};
addEventListener('pointerdown',()=>{try{if(!ac){ac=new (window.AudioContext||webkitAudioContext)();wire();setTimeout(sndPre,50);BGM.on=1/* 첫 터치 뒤부터 배경음 *//* 소리 파일 미리 읽어 두기 (첫 스킬부터 박자 맞게) */}ac.resume().catch(()=>{})}catch{}});
/* ── 배경음 ── 곡은 bgm/ 폴더에 따로 둔다. 없으면 조용하다. bgm_yard 야영지, bgm_ch1 싸움터, bgm_boss 두목 */
const BGM={on:0,k:null,a:null,g:null,miss:{},fade:[]};function bgmVol(){return(Q.S.bgm??1)*.5}
const bgmWant=()=>KR.hush?[]:KR.on&&KR.pk==null?KR.S&&KR.S.es.some(e=>!e.dead&&KR.EN[e.k].big)?['boss','ch1']:['ch1']:['yard'];
function bgmGain(a){/* 아이폰은 audio.volume이 안 먹어서 소리 길(Web Audio)로 크기를 조절 */if(ac)try{const s=ac.createMediaElementSource(a),g=ac.createGain();g.gain.value=0;s.connect(g);g.connect(ac.destination);return g}catch{}return null}
function bgmSet(o,v){if(o.g)o.g.gain.value=v;else o.a.volume=Math.max(0,Math.min(1,v))}
function bgmSwitch(k){/* 곡 바꾸기: 앞 곡은 0.8초 동안 작아지며 멈추고, 새 곡은 1초 동안 커진다 */if(BGM.a){const o={a:BGM.a,g:BGM.g,v:BGM.v||0,t:0};BGM.fade.push(o)}BGM.a=null;BGM.g=null;BGM.k=k;BGM.v=0;if(!k)return;const a=new Audio();a.src='bgm/bgm_'+k+'.mp3';a.loop=true;a.preload='auto';a.onerror=()=>{BGM.miss[k]=1;if(BGM.a==a){BGM.a=null;BGM.k=null}};BGM.a=a;BGM.g=bgmGain(a);bgmSet({a,g:BGM.g},0);a.play().catch(()=>{})}
function bgmTick(dt){if(!BGM.on)return;const L=bgmWant().filter(k=>!BGM.miss[k]),k=L[0]||null;if(k!=BGM.k)bgmSwitch(k);
 for(const o of BGM.fade){o.t+=dt;bgmSet(o,o.v*Math.max(0,1-o.t/.8));if(o.t>=.8){try{o.a.pause()}catch{}o.done=1}}BGM.fade=BGM.fade.filter(o=>!o.done);
 const a=BGM.a;if(!a)return;if(document.hidden){if(!a.paused)a.pause();return}if(a.paused&&bgmVol()>0)a.play().catch(()=>{});const tv=bgmVol();BGM.v=BGM.v<tv?Math.min(tv,BGM.v+dt/2):Math.max(tv,BGM.v-dt);bgmSet({a,g:BGM.g},BGM.v)}
/* ── 전체 화면 ── */
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement,INAPP=/SuhosinApp/.test(navigator.userAgent)/* 앱은 스스로 화면을 꽉 채운다 */;
function fsOn(){if(INAPP)return;const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;if(!f)return;try{const p=f.call(d,{navigationUI:'hide'});p&&p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch{}}).catch(()=>{})}catch{}}
function fsToggle(){if(fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else fsOn()}
let fsTried=0;addEventListener('pointerdown',()=>{if(fsTried||fsEl())return;fsTried=1;if(matchMedia('(pointer:coarse)').matches)fsOn()},{capture:true});$('wrot').onclick=fsOn;
/* ── 새 버전 ── 30초마다 보고, 싸우는 중이 아니면 바로 새로고침 */
let NEWV=0;function nvGo(){if(NEWV&&!KR.on){save();location.reload()}}
function nvCheck(){if(!/^https?:/.test(location.protocol))return;fetch('version.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.v&&j.v!==$('ver').textContent.trim()){NEWV=1;nvGo()}}).catch(()=>{})}
setTimeout(nvCheck,4000);setInterval(nvCheck,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)nvCheck()});
window.__g={Q};
