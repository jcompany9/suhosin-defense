import {plan,tileMap,CHAPTERS,setTW,TW,wideMap,wideHop,wideExit,widePlot} from './plan.js';
/*LOGIC*/
let L;const WD=!!globalThis.WIDE/* 가로 시험판 */;let WHP=1;const setWHP=v=>WHP=v/* 가로 시험판 적 체력 배수 */;
/* ───── 가로판 새 규칙 (2026-12-28): 매 판 레벨 1부터. 레벨은 싸우며 아주 천천히 오르고 다음 판에도 남는다. 혼불로는 지신을 부르고 장승을 세운다. 지형 옆자리가 힘을 준다 ───── */
let BIGU=3/* 가로판(HR)이면 0 */;let HR=0;const setHR=v=>{HR=v;BIGU=v?0:3/* 가로판: 큰 스킬은 처음부터 (레벨이 아주 천천히 오르니까) */};const HRL=30/* 최고 레벨 */,TER={high:{n:'언덕',rng:1.4},js:{n:'장승',atk:1.8},sd:{n:'솟대',spd:1.7},dt:{n:'돌탑',cd:2}}/* 사거리, 공격력, 공격 빠르기, 스킬이 차는 빠르기 */,
 terOf=u=>HR&&u.on&&(twNear(u)||TER[slotKind(u)])||{},LVC=[20,30,40,55,70,90,110,135,160]/* 혼불로 한 단계 올리는 값 (레벨 1→2부터) */,SMC=[0,50,80,120,170,230]/* 몇 번째 지신을 부르는 값 */,lvCost=t=>0/* 혼불로는 못 올린다 */,
 CAPW=st=>st<=5?3:st<=9?4:st<=14?5:6/* 판마다 부를 수 있는 지신 수 (맵이 클수록 많이) */,mlv=t=>HR?(S.lv[t]>=9?2:S.lv[t]>=6?1:0):0/* 레벨 7, 10에 스킬이 눈에 띄게 커진다 */,
 HRN=l=>180+35*l/* 다음 레벨까지 필요한 경험치. 레벨은 다음 판에도 남고, 정말 천천히 오른다: 1장 스무 판을 다 깨면 레벨 8쯤 (2026-12-28 사용자) */,HRX=100/* 판 하나에서 나오는 경험치. 깬 판을 다시 하면 넷 중 하나 */,lvAt=n=>{/* 판 n개를 깼을 때의 레벨과 남은 경험치 */let x=n*HRX,l=0;while(l<HRL-1&&x>=HRN(l))x-=HRN(l++);return[l,x]},HRG=st=>Math.round(96+st*16)/* 판 하나에서 나오는 혼불. 잡을 때마다가 아니라 세 마리에 한 번쯤 떨어진다 (2026-12-28 사용자: 많이 주지 말 것) */;
/* 가로판 1장 웨이브 (안쪽 판 번호. 3은 없다). 규칙: 새 적은 한 판에 하나, 한 판에 많아야 세 종류(보스 빼고), 첫 웨이브는 아는 적 → 새 적 하나만 → 섞기 → 마지막에 몰아치기.
   f 도깨비불, z 짚단, p 빨간 불(빠름), D 북, S 외눈박이, H 외다리, T 항아리, E 달걀귀신, B 빗자루, r 큰 불(1-1만), 보스 W 덩치 · M 대장장이 · K 두억시니 · J 장로, X 입구 덩치 발차기, 점 = 1초 쉼 */
const HRV={
 1:['f.f.f','ffffffff','ffffffffffffff','r.ffffff']/* 천천히 한 줄 → 빠르게 우르르(1.5배) → 떼(화살비로 쓸기) → 큰 불이 작은 불을 끌고 온다 */,
 2:['fff','z.zz','ffzzff','zzz.fff','zzzz.ffff','zzz.ff.zzzfff'],
 4:['zzz','p..zz','zzpzz','zzzz.pp','pp.zzzzz','zzzz.ppp','zzzpp.zzzzpp'],
 5:['zzzz','D..zzz','zzDzz','zzpp.zz','Dzzzz.pp','zzz.DzzzD','zzzzpp.Dzzz','zzDzz.zzDzzpp'],
 6:['zzX..zz','zzzX..zz','zzD.X..zz','zzDz.X..zzz','zz.W..zzz','zzzz.zDzzz','zzD.W..zzzDzz'],
 7:['zzzz','S..zzz','zzSzzz','zzzS.zzSzz','SS.zzzzz','zzSzz.zSzzz'],
 8:['zzzz','H..zzz','zzHzz','HH.zzzz','zzzHzz.H','HHzz.zzHzzH'],
 9:['HH','S..HH','HDH','SHHS','HHS.DHH','SS.HHHH','SHDH.HSHHD'],
 10:['zzzz','T..zz','zzpp','T.zzz.pp','ppzzzz','zzT.zzz.T','pppp.zzzz','zzT.pp.zzT.zzz'],
 11:['zzzz','zzSzz','Dzzzz','zSzzDzz','SSzzz.zzz','zzzzz.DzzzD','SzzSzz.Dzz','zzDSzz.M..zzzSzz.zzDzz'],
 12:['zzzz','E..zzz','zzEzz','zzzE.zzE','EE.zzzzz','zEzz.zzEzzE'],
 13:['zzHzz','zzE.HH','HHzz.E','zzzE.zHzH','EE.HHzzz','HzzH.zEzzE','zHHE.zzz.EHHzz'],
 14:['zzzzz','B..zzz','zzBzzz','zzz.BzzB','zzzzzz.B','BB.zzzzz','zzBzz.zBzzzB'],
 15:['ppp','B..pp','Dppp','BppB','pp.D.ppp','BB.Dpp','pppp.BpD','BDpp.pppBpp'],
 16:['zzzz','HHzzz','zBzzH','zzzzHH','HHH.zzzz','zzBzzB.HH','zzzzz.HBzzH','zHBzz.K..zzHHzz.Bzz'],
 17:['zzzzz','pppp','zzzzzzz','ppzzzzpp','zzzzzzzz','pppp.zzzzzz.pppp'],
 18:['zzzz','T.zzz','zEzzE','T.zzE.zz','EE.zzzz.T','zzT.zzT.E','zEzzE.T.zzzEz.T'],
 19:['zzzz','Szzz','Bzzz.S','zSzzB','SS.zzzB','zzBzzS.zz','BB.SzzzS','zSBzz.zzSBzz.B'],
 20:['HHH','E.HH','DHHH','HHE.HD','EE.HHH','HHHH.E.DH','EHHD.HEHH','DHEH.HHHE.HDHH'],
 21:['HHH','SHH','E.HHS','HHHE','SS.HH','HHE.SHH','SHHE.HHS','HSH.J..EHHS.HHESH']};
const HRGAP=c=>c=='.'?1:MS().st==1&&B&&B.h==2?.24:'WMKJX'.includes(c)?1.6:'DSBHE'.includes(c)?.95:c=='T'?.8:'fp'.includes(c)?.42:.6/* 다음 적까지 띄우는 시간: 큰 적일수록 넓게 */;
let HRT=0;const hrTot=()=>{/* 이 판 적들의 몫 합계: 적 수가 달라도 한 판에 얻는 경험치·혼불은 정해져 있다 */if(HRT)return HRT;let n=0;const st=MS().st;for(let h=0;h<WVN();h++)for(const c of waveOf(S.stage,h))n+=c=='T'?6:c=='X'?3:c=='.'?0:hrW(c);return HRT=Math.max(1,n)},hrW=c=>c=='D'||c=='S'||c=='B'||c=='E'||c=='H'?1.6:'WMKJ'.includes(c)?6:c=='y'?3:1;
function lvBuy(t){/* 혼불을 내고 바로 한 단계 */const c=lvCost(t);if(!HR||!c||S.gold<c)return 0;S.gold-=c;S.lv[t]++;FX.on('lvup',t);return 1}
const HRW=()=>{const n=WVN();return n<4||S.lab?1:.6+.55*Math.max(0,B.h)/(n-1)}/* 웨이브마다 적 체력: 지신이 적은 첫머리는 약하게, 다 모인 끝은 세게 (판 안에서 레벨이 안 오르니 차이를 줄임) */,HRS=st=>st<=1?0:st<=4?50:st<=9?100:st<=14?160:220/* 시작할 때 쥐여 주는 혼불: 둘째·셋째 지신을 부를 만큼 */;
const sumCost=()=>{const n=S.m.pick.length;return n>=shCap()?0:SMC[Math.min(n,SMC.length-1)]};
// ───── 기획서에 나온 확정값 ─────
let MAXP=10;const setP=v=>MAXP=v;const MAXS=50,LIFE=30,GR=['일반','희귀','영웅','전설','신화'],ODDS=[64,20,10,5,1],NEED=[3,3,3,2,2],BOSSX=20;
const upCost=n=>20+10*n; // 동물 하나의 강화 비용
// ───── 임시값 (기획서 14번 항목) ─────
const DRAW=100,GOLD0=0/* 혼불은 0에서 시작해 판 안에서 모은다 */,GMUL=[1,2,4,7.5,13],RATE=[.6,.45,.3,.2],HP0=52,HA=.45,HB=2.3,KG=.04,DN=100,DS=4.2,GK=.55,CG=100,CS=20;
const CLS=[ // 싸우는 방식 네 가지. rup: 등급이 하나 오를 때 늘어나는 사거리
 {p:1,cd:.8,rup:0},{p:1,cd:.85,rup:.12},{p:0,cd:1.4,rup:.1},{p:0,cd:1.5,rup:.1}];
const zo=(n,c,k,a0,c0,rng,aoe,d,q=Math.min(1.5,2.6/c0),atk=a0*q,cd=c0*q)=>({n,c,k,atk,cd,rng:rng<90?rng*1.22:rng*1.06,aoe,d,p:CLS[c].p,up:cd/CLS[c].cd,names:['아기 '+n,n+(c==1?' 궁수':c?' 도사':' 무사'),n+' 장군',n+' 대왕',n+' 신장']});
const TY=[
 zo('자',0,'단검',8,.75,66,0,'단검으로 재빠르게 베어 찌른다. 맞은 적에게 상처를 남겨 방어력을 깎는다')/* 근거리로 바꿈 */,
 zo('축',0,'전쟁 망치',14.5,1.25,66,0,'느리지만 한 방이 무겁다. 자리에 있는 동안 둘레 지신의 공격력을 15% 올린다'),
 zo('인',0,'환도',9.2,.8,70,0,'가까운 적을 세게 벤다'),
 zo('묘',1,'활',10.5,.62,122,0,'혼불 화살을 빠르게 쏜다')/* 한 발만 쏘는 대신 한 발이 두 배 */,
 zo('진',2,'여의주',8.2,2.2,108,32,'여의주로 큰 폭발을 일으킨다'),
 zo('사',2,'독 단검',5.2,1,94,24,'단검을 휘둘러 칼날의 독을 뿌린다. 맞은 적은 가끔 독에 걸려 계속 아파한다'),
 zo('오',1,'언월도',9,.95,128,0,'긴 창칼로 벤다. 벨 때마다 칼자국이 남고, 다섯 개가 되면 한꺼번에 벌어지며 크게 아프다'),
 zo('미',0,'마력 쌍검',5.2,.6,72,0,'푸른 마력 쌍검으로 빠르게 X자로 벤다')/* 근거리 마검사로 바꿈 (전엔 방울 마법) */,
 zo('신',1,'맨주먹',11.5,1.3,148,0,'주먹으로 때린다. 쉬지 않고 때릴수록 공격이 점점 빨라진다 (최대 +60%)'),
 zo('유',2,'불부채',7.4,1.35,96,28,'불바람을 일으켜 태운다. 한 번 맞은 적은 화상을 입고, 한 번 더 맞으면 5초 동안 화염에 휩싸여 훨씬 아프다'),
 zo('술',1,'조총',11,.95,118,0,'조총으로 멀리 있는 적을 쏜다. 적이 멀리 있을수록 더 아프다 (최대 +60%)'),
 zo('해',0,'쌍도끼',10,1.35,76,0,'쌍도끼를 X자로 내려찍는다. 12초마다 6초 동안 분노해 불타오르며, 공격 속도 +40%, 피해 +25%')];
const ZN=TY.length,anyZ=()=>Math.random()*ZN|0;
// 사거리: 근거리·원거리·마법 세 무리로 맞춘다
const KIND=['근거리','근거리','근거리','원거리','마법','원거리','근거리','마법','근거리','마법','원거리','근거리'],RANGE=[96,84,84,136,116,122,90,110,88,106,142,86];
TY.forEach((T,i)=>{T.rng=RANGE[i];T.kind=KIND[i]});
const NEAR_UP=1.25,HIGH_UP=1.2; // 붉은 자리(길 옆): 근거리 공격 +25%, 푸른 자리(높은 곳): 사거리 +20%
const slotKind=u=>u.on&&seats()[u.s]?seats()[u.s][3]:'';
const rng=u=>(1+upv(u.t,'rng'))*(slotKind(u)=='high'?HR?TER.high.rng:HIGH_UP:1)*Math.round(TY[u.t].rng*(1+CLS[TY[u.t].c].rup*u.g)*(1+atv(u.t,'far')/100));
const EN={
 n:{name:['처녀귀신','달걀귀신','꼬마 도깨비','꼬마 도깨비','빗자루 도깨비','북 치는 도깨비','짚단 도깨비','빗자루 도깨비','북 도깨비','달걀귀신'],tag:'일반',hp:1,v:44,def:0,g:6,r:13},
 f:{name:['여우 요괴','도깨비불','여우 요괴','도깨비불','외다리 도깨비','외다리 도깨비'],tag:'속도형',hp:.7,v:80,def:0,g:7,r:12},
 a:{name:['돌 요괴','솥뚜껑 도깨비','솥뚜껑 도깨비','외눈박이 도깨비'],tag:'방어형',hp:1.3,v:36,def:.4,g:9,r:14},
 s:{name:['두억시니','뿔도깨비','뿔도깨비','항아리 도깨비'],tag:'강력한 몬스터',hp:3,v:32,def:.2,g:14,r:17},
 b:{name:['보스'],tag:'보스',hp:BOSSX,v:30,def:0,g:150,r:27}};
const BOSS=['도깨비 대장','구미호','저승사자','불 도깨비왕','설산 구미호','그믐 저승사자','염라대왕','씨름꾼 도깨비','감투 도깨비','덩치 도깨비','두억시니','대장장이 도깨비','장로 도깨비'],LAND=['봄 들판','마른 들판','안개 숲','단풍 산','눈 덮인 들','어스름 숲','저승 들판'];
const HN=['자','축','인','묘','진','사','오','미','신','유','술','해'],HBOOST=2;let HL=9/* 한 시간 길이(초): 1-1은 6초로 짧게 */; // 열두 시간 이름, 한 시간 길이(초), 그 시간 동물의 공격력 배수
const KU=1,DAYS=12,chOf=s=>Math.floor((s-1)/DAYS),dayOf=s=>(s-1)%DAYS+1;
// ───── 맵 셋과 단계 셋 ─────
// mv: 그 맵에 나오는 요괴 모양, wt: 그 맵에서 떨어지는 무기 주인, base: 첫 단계 세기
const MAPS=[
 {n:'춘화산',land:0,path:0,boss:0,mv:{n:[3],f:[2],a:[2],s:[2]},wt:[0,1,2,3],base:1},
 {n:'안개 숲',land:2,path:2,boss:1,mv:{n:[0,1],f:[0,1],a:[0],s:[0]},wt:[4,5,6,7],base:4.9},
 {n:'눈 덮인 들',land:4,path:5,boss:2,mv:{n:[1,0],f:[1],a:[1,0],s:[0,1]},wt:[8,9,10,11],base:8.8}];
// 단계마다: 속성, 요괴 물빛, 보스가 더 쓰는 기술, 보스전 자리 수
// 챕터마다 길: [맵][챕터]
const CHP=[[0,4,10],[2,3,6],[5,1,11]];
const STG=[{el:'',tn:'',add:-1,seats:6},{el:'fire',tn:'#ff4a1a',add:3,seats:8},{el:'ice',tn:'#3a9cff',add:4,seats:10}],NST=STG.length;
const EL={'':'없음',fire:'불',ice:'얼음'},WEAK={fire:'ice',ice:'fire'};
const M=()=>S.m,MP=()=>MAPS[S.m.map],MS=()=>S.m.maps[S.m.map],ST=()=>STG[Math.min(NST,MS().st)-1];
// 세기: 맵 처음 세기 + 단계마다 +1.8, 보스전은 +1.4 더
let CHG=.55;const CHN=20;/* 챕터(맵)마다 스테이지 20개. 5·10·15는 작은 보스, 20은 챕터 보스 */
const bossSt=()=>{if(WD)return 0/* 가로판: 보스는 웨이브 글자로 온다 */;const s=Math.min(CHN,MS().st);return s==CHN?2:s%5==0&&!(S.m.map==0&&s==5)?1:0}/* 1-5는 따로 보스 없이 끝 웨이브의 빨간 큰 도깨비로 끝 */;const setCHG=v=>{CHG=v};
const lvOf=()=>S.m.mode=='boss'?MP().base+(Math.min(NST,MS().st)-1)*1.3+1.4:1+chIdx()*CHG;/* 방치 챕터: 챕터마다 고르게 세진다 */
const seg=()=>MP().land,mapOf=()=>S.m.mode=='boss'?7+S.m.map:WD?wideMap(MS().st):CHAPTERS[S.m.map]?tileMap(20+S.m.map*20+Math.min(CHN,MS().st)-1,CHAPTERS[S.m.map][Math.min(CHN,MS().st)-1])/* 챕터별 타일 맵 */:CHP[S.m.map][(Math.min(CHN,MS().st)-1)%3],bossOf=()=>MP().boss,eff=()=>lvOf();let DG=1.3,CHM=.42;const setT=(a,b)=>{DG=a;CHM=b}; // 땅은 5일마다, 보스와 길은 날마다 바뀐다
let WV=[.8,.88,.96,1.04,3.5, .8,.88,.96,1.04,1.55, .8,.88,.96,1.04,1.22, .8,.88,.96,1.04,1.25],WV20=1.25;/* 1장 약 3시간 (시뮬 195분): 5판 벽 약 8분, 10판 약 40분, 15판 약 1시간, 20판 약 1시간 10분 */const setWV=(a,b)=>{WV=a;WV20=b};
const wave=()=>{if(S.m.mode=='boss')return 1;const s=Math.min(CHN,MS().st);if(s==5&&S.m.map>0)return 1.8/* 첫 벽(3.5배)은 1장에서만. 다음 챕터는 자리 3칸부터라 이미 빡빡하다 */;return WV.length>=CHN?WV[s-1]:s==CHN?WV20:WV[(s-1)%5]};/* 물결: 다섯 판마다 쉬움→벽, 벽 넘으면 다시 쉬움 */
const PLAN=s=>plan(mapOf(s)),LENS=s=>PLAN(s).LEN/(PLAN(s).SPD||1)*KU/* 설계 길이 (화면 너비와 상관없이 같게) */,at=(P,d)=>{const q=P.at(d/KU);return[q[0]*KU,q[1]*KU,q[2]]};
const hpOf=s=>HP0*(1+HA*(eff()-1))**HB;
const goldOf=(k,s)=>Math.max(1,Math.round(EN[k].g*(1+(eff(s)-1)*KG)*(k=='b'?1:GK/CNT)));
const CNT=.85;
/* ───── 혼불 강화 카드 (뱀서처럼): 혼불 게이지가 차면 나와 있는 지신 카드 세 장 중 하나. 판이 끝나면 사라진다 ───── */
let CARDQ=0;const HJ=()=>{/* 혼불 레벨·게이지·가호(카드)는 챕터 동안 이어진다 (수호물의 가호). 챕터가 바뀌면 처음부터 */let j=S.m.hj;if(!j||j.map!==S.m.map){j=S.m.hj={map:S.m.map,hg:0,k:0,up:{}}}return j},upv=(t,k)=>{if(!S||!S.m||S.m.mode=='boss')return 0;const u=HJ().up;return(u[t]&&u[t][k])||0},hgNeed=k=>Math.max(8,Math.round(idleG({k:'n'})*6*(1+.6*k)))/* 혼불 레벨이 오를수록 잘 안 찬다 */;
const UPC=[/* k: 값 이름, v: 한 장에 오르는 양, d: 설명 */
 /* ── 호랑이 가호 (출혈 변형) ── */
 {k:'tbd',v:1,n:'깊은 상처',d:'기본 공격 출혈 피해 +15% (최대 3장)',t:2,mx:3,g:0},{k:'tbt',v:1,n:'긴 출혈',d:'출혈이 0.5초 더 이어짐 (최대 3장)',t:2,mx:3,g:0},
 {k:'thk',v:1,n:'사냥 본능',d:'출혈 중인 적에게 기본 공격 피해 +8% (최대 3장)',t:2,mx:3,g:1},{k:'tsm',v:1,n:'피 냄새',d:'출혈 중인 적이 쓰러지면 가까운 적 하나에게 출혈이 옮음 (최대 2마리)',t:2,mx:2,g:1},
 {k:'tpp',v:1,n:'피 터뜨리기',d:'기본 공격이 15% 확률로 남은 출혈을 한 번에 터뜨림',t:2,mx:1,g:2},{k:'tcl',v:1,n:'갈래 발톱',d:'기본 공격이 옆 적 하나도 함께 할퀴어 출혈 (50% 피해)',t:2,mx:1,g:3},
 /* ── 말 가호: 일섬 하나를 이섬→삼섬→사섬→오섬으로 잇는다. 순서대로만 나온다(at = 지금 단계). 일부러 다 모으기 어렵게 ── */
 {k:'hc',at:0,v:1,n:'이섬',d:'일섬 뒤에 X자 베기가 이어짐. 모든 베기 피해 +15%',t:6,ul:1,mx:1,g:0},{k:'hc',at:1,v:1,n:'삼섬',d:'이섬 뒤에 적 셋을 옮겨 다니며 베기가 이어짐. 모든 베기 피해 +15%',t:6,ul:1,mx:2,g:1},{k:'hc',at:2,v:1,n:'사섬',d:'삼섬 뒤에 가장 센 적을 사방에서 네 번 베기가 이어짐. 모든 베기 피해 +15%',t:6,ul:1,mx:3,g:2},{k:'hc',at:3,v:1,n:'오섬',d:'마지막에 세상이 멈추고 다섯 줄이 한꺼번에 벰. 모든 베기 피해 +15%',t:6,ul:1,mx:4,g:3},
 {k:'h4',v:1,n:'깊은 칼자국',d:'칼자국이 네 개만 모여도 터짐',t:6,mx:1,g:1},{k:'hq',v:1,n:'거두는 칼',d:'말의 스킬로 적을 쓰러뜨릴 때마다 다음 일섬이 1초 빨라짐 (한 번에 최대 5초)',t:6,ul:1,mx:1,g:1},{k:'hj',v:1,n:'옮는 칼자국',d:'칼자국이 터지면 둘레 적 셋에게 칼자국이 하나씩 옮음',t:6,mx:1,g:2},
 /* 공격력·공격속도·사거리·쿨타임 같은 숫자 카드는 뺐다: 가호는 변형만 */
 /* ── 토끼 가호 (변형만). 표식은 화살로만 쌓인다 ── */
 {k:'gd',v:1,n:'돌풍 강화',d:'돌풍 피해 +2%, 더 먹으면 +1%씩 (최대 +7%)',t:3,mx:6,g:0},{k:'gk',v:1,n:'돌풍 밀치기',d:'돌풍에 밀리는 거리 +1단계 (최대 +3단계)',t:3,mx:3,g:0},{k:'w2',v:1,n:'겹바람',d:'화살이 5% 확률로 표식을 2개 쌓음, 더 먹으면 +2%씩 (최대 15%)',t:3,mx:6,g:0},
 {k:'wa',v:1,n:'바람의 화살',d:'기본 공격이 25% 확률로 적을 밀어냄, 더 먹으면 +5%씩 (최대 50%)',t:3,mx:6,g:0},{k:'sa',v:1,n:'갈래 화살',d:'기본 공격 화살이 하나 더 나가 옆 적을 맞힘 (60% 피해, 최대 +2발)',t:3,mx:2,g:0},
 {k:'rr',v:1,n:'넓은 화살비',d:'화살비가 떨어지는 길이 넓어짐 (최대 3단계)',t:3,big:'화살비',mx:3,g:0},{k:'wtn',v:1,n:'바람 덫 하나 더',d:'바람 덫을 하나 더 깜 (최대 +2개)',t:3,big:'바람 덫',mx:2,g:0},
 {k:'ys',v:2,n:'연사 화살',d:'연사 화살 +2발 (최대 +10발)',t:3,ul:1,mx:10,g:1},{k:'ycd',v:.08,n:'연사 숨 고르기',d:'연사 재사용 대기시간 -8% (최대 -24%)',t:3,ul:1,mx:.24,g:1},
 {k:'pa',v:1,n:'꿰뚫는 화살',d:'기본 공격이 방어를 무시하고 단단한 적에게 +60%',t:3,mx:1,g:1},{k:'wgt',v:1,n:'긴 장벽',d:'바람 장벽 1초 더 (최대 +3초)',t:3,big:'바람 장벽',mx:3,g:1},{k:'tor',v:.8,n:'긴 회오리',d:'회오리 0.8초 더 (최대 +1.6초)',t:3,big:'회오리',mx:1.6,g:1},
 {k:'yw',v:1,n:'바람 연사',d:'연사 화살이 모두 바람 화살: 맞을 때마다 적을 밀어냄',t:3,ul:1,mx:1,g:2},{k:'wv',v:1,n:'바람 소용돌이',d:'바람 화살이나 돌풍이 10% 확률로 작은 회오리를 일으킴',t:3,mx:1,g:2},{k:'sp',v:1,n:'번지는 돌풍',d:'돌풍이 터지면 둘레 적에게 표식 1개',t:3,mx:1,g:2},
 {k:'rw',v:1,n:'바람비',d:'화살비 화살이 표식을 2개씩 쌓음',t:3,big:'화살비',mx:1,g:2},{k:'wgf',v:1,n:'날려 버리는 장벽',d:'바람 장벽에 밀린 적이 가끔 멀리 날아감',t:3,big:'바람 장벽',mx:1,g:2},{k:'wtg',v:1,n:'끌어모으는 덫',d:'덫이 터질 때 둘레 적을 끌어모아 다 같이 날려 버림',t:3,big:'바람 덫',mx:1,g:2},
 {k:'ys2',v:1,n:'폭풍 연사',d:'연사가 끝날 때 과녁 자리에 큰 돌풍',t:3,ul:1,mx:1,g:3},{k:'ye',v:1,n:'바람의 눈',d:'연사로 쓰러뜨린 적 하나마다 다음 연사 대기시간 -1초 (최대 -5초)',t:3,ul:1,mx:1,g:3},{k:'torn',v:1,n:'쌍회오리',d:'회오리가 하나 더 생김',t:3,big:'회오리',mx:1,g:3}]/* 스킬 강화는 작게, 두 번까지 */;
const GRN=['먹빛','쪽빛','금빛','적빛'],GRW=[10,6,3,1]/* 가호 등급: 검정·파랑·노랑·주황 (뒤로 갈수록 드묾) */;
function cardDeal3(){/* 1-3 첫 가호: 단단한 도깨비를 잡는 토끼 기본 공격 변형 셋 (무엇을 골라도 깰 수 있게) */return ['wa','pa','sa'].map(k=>({...UPC.find(c=>c.k==k),t:3})).filter(c=>!(upv(3,c.k)>=1))}
function cardDeal(){/* 나와 있는 지신 카드 + 가끔 회복 카드에서 세 장 (지신이 여럿이면 서로 다른 지신 먼저) */const P=[...new Set(placed().map(u=>u.t))],L=[];for(const t of P)for(const c of UPC){if(c.t!=null&&c.t!=t)continue;if(c.at!=null&&upv(t,c.k)!=c.at)continue;if(c.ul&&S.lv[t]<UNLOCK)continue;if(c.big&&!skHas(t,c.big))continue;if(c.mx&&upv(t,c.k)+c.v>c.mx+1e-9)continue;L.push({...c,t})}
 if(B.en<B.enm)L.push({k:'heal',t:-1,n:'회복',d:ROADM()?'길목 목숨 +1':'당근밭(수호물) 체력 +25%',g:0});const out=[];for(let i=0;i<3&&L.length;i++){const used=new Set(out.map(c=>c.t));let C=L.filter(c=>!used.has(c.t));if(!C.length)C=L;let tw=0;for(const x of C)tw+=GRW[x.g||0];let r=Math.random()*tw,c=C[0];for(const x of C){r-=GRW[x.g||0];if(r<=0){c=x;break}}/* 등급이 높을수록 덜 나온다 */out.push(c);L.splice(L.indexOf(c),1)}if(out.length&&!out.some(c=>cardPrice(c)<=S.gold)){/* 살 수 있는 카드가 하나는 있게: 먹빛으로 하나 바꿈 */const c0=L.find(c=>!(c.g>0));if(c0)out[out.length-1]=c0;else return []/* 먹빛을 다 모아 살 수 있는 게 없으면 아직 안 띄움: 혼불이 더 모이면 나온다 (안 그러면 아무것도 못 골라 게임이 멈춤) */}return out}
const GCM=[1,1.4,1.9,2.6]/* 등급별 혼불 값 배수: 먹빛·쪽빛·금빛·적빛 */,cardPrice=c=>Math.round(cardCost()*GCM[c.g||0]);
function cardPick(c){if(!B)return;{const j=HJ();S.gold=Math.max(0,S.gold-cardPrice(c));j.k++}/* 고르면 혼불을 쓴다 */if(c.k=='heal'){B.en=Math.min(B.enm,B.en+(ROADM()?1:Math.ceil(B.enm*.25)));return}const U=HJ().up;(U[c.t]=U[c.t]||{})[c.k]=upv(c.t,c.k)+c.v}
function cardReady(){/* 게이지가 찼나: 차면 혼불 레벨 +1 */if(WD||!B||S.m.mode=='boss'||B.over||S.lab||(S.m.map==0&&MS().st<=2))return 0;if(S.m.map==0&&((MS().st<=3&&!(S.story||{}).c13k)||(MS().st==4&&!(S.story||{}).c14b)))return 0/* 1-3 첫 가호는 보따리를 잡은 뒤, 1-4는 체력 도깨비를 맞힌 뒤 */;return S.gold>=cardCost()?1:0}
const cardCost=()=>{/* 가호 한 장 값 (혼불). 고를수록 비싸진다 */const k=HJ().k;return Math.round(hgNeed(k)*(S.m.map==0&&MS().st<=5?5:2))}
const hjFill=()=>{S.gold=Math.max(S.gold,cardCost())}/* 게이지를 꽉 채움 (1-3 첫 가호가 단단한 도깨비보다 먼저 오게) */;const hjInfo=()=>{const j=HJ();return{lv:j.k+1,p:Math.min(1,S.gold/cardCost())}};const TUTXW=[1,.5,.35,.75,1.3,1]/* 가로판 경험치 배수: 회오리(Lv5)가 1-3에서 열리게 */;const TUTW={2:['ffffzz','fqzzfqzf','yffzzzffzzff'],3:['fffqffffqf','ffqffffqffff','ffqffqfffqfffff'],4:['zzff','fzzqf','zzzff','zqzzqz','ffzzzff','zzzqqzz','zzfzzqfzz'],
 5:['zzzzffff','zzffqzzf','zzzDzzff','ffqqzzzz','zzDzzzffq','ppzzzzDzz','zzzzqqffzz','zDzzzDzzf','ffzzzzqqzz','zzDzzyzzDzff'],
 6:['zzX..zzfff','zzzzX..zzfff','HH.X..zzzff','pp.zX..zDzzff','zzff.W.zzzff'/* 다섯 번째 웨이브에 덩치가 걸어 나온다 */,'zzzDzzH','HHH.T.zzzzzff','zz.zzDzzzzfH','T.zzzzHzzff.HH.T','zzzzffzzff.T.pp.zzzzzff']/* X = 입구 덩치가 나와 짚단 셋을 차 넣고 들어간다 (1~4번째 웨이브) */,
 /* 아래부터 화면 1-6~1-20 (안쪽 7~21). S 외눈박이, E 달걀귀신, B 빗자루, M 대장장이, K 두억시니, J 장로. 보스는 마지막 웨이브에 정해 둔 부하와 함께 온다 */
 7:['zzzzzff','zzzzDzzff','S.zzzzff','zzSzzHzff','SS.zzzzDzzpp'],
 8:['zzzzff','Szzzzff','zzSzzSzz','zzzDzzSff','SzzHHzzSzz','SSzzzzDzzSzzpp'],
 9:['zzzzzzff','SzzDzzff','zzDzzSzzD','ppSzzzzDzz','HHzzSDzzzff','SzDzzSzDzzff','SSzzDzzT.zzDzzSpp'],
 10:['zzzzffff','Sffffzzz','SzzppffSzz','zzDzzSffff','HHSzzzzppff','T.SzzffffSzz','SDzzSffffzzHH','SSzzDzzppffff.T.SzzHH'],
 11:['zzzzzzff','SzzzDzz','zzSzzSzzff','DzzzSzzDzz','SSzzzzDzzff','zzHHzzSzzD','SzDzzSzDzzpp','SSzzDzzzSzzD','zzSzzDzzSzzDff','SzzDzz.M.zzSzzDzzSzz'],
 12:['zzzzzzff','zzEzzzz','SzzEzzff','zzDzzEzzHH','SEzzzzDzzEpp'],
 13:['zzzzEzff','EzzSzzE','zzDzzEzzSff','HHzzEzzEzz','SzzEDzzEzzpp','SSEzzDzzEzzT.Ezz'],
 14:['zzzzzzff','zzBzzzz','EzzBzzff','SzzBzzDzz','BzzEzzBzzpp','HHzzBzzSEzz','SBzzDzzEzzBzzT'],
 15:['zzzzHHff','BzzHzzz','HHzzBzzE','SzzHHzzBff','zzDzzHHBzzpp','EBzzHHHzzS','T.BzzHHzzEzzD','SSBzzHHHzzEzzDpp'],
 16:['zzzzzzff','HHzzzBzz','zzBzzHHzz','T.zzHHzzB','BzzSzzHHzzpp','EzzBzzHHHzz','T.T.zzBzzHH','SzzBDzzHHHzz','BBzzHHzzT.zzHH','HHzzB.K.T.zzHHBzzHH'],
 17:['zzzzzzzff','HHzzzzz','zzzHHzzzzff','HHHzzzzzzz','zzHHzzzHHzzpp','HHHHzzzzzzzzHHff'],
 18:['zzzzzzff','SzzzEzz','SzzSzzff','EzzSzzHHzz','SSzzDzzEzz','zzSzzBzzSzzpp','SSSzzEzzDzzHHzz'],
 19:['zzzzzHHff','BzzHHzz','zzBzzHHzzE','SzzBzzHHff','T.zzBzzHHHzz','EBzzSzzHHzzpp','BBzzHHHzzDzz','SBzzHHHzzEzzT.BzzHH'],
 20:['zzzzzzff','SzzEzzH','EzzSzzHH','SzzEzzHHff','HHzzSzzEzz','SEzzHHzzD','T.SzzEzzHH','SEzzHHzzBzz','SSEzzHHHzzDzzT.zzpp'],
 21:['zzzzzzzff','SzzEzzHH','zzSzzHHzzE','EzzSSzzHHzz','HHHzzEzzSzzpp','SzzEzzHHzzSzz','EESzzHHHzzzz','SSzzEzzHHzzEzz','HHSzzEzzSzzHHEzz','SzzEzz.J.HHzzSzzEzzHHzz']}/* 지금은 HRV를 쓴다. 이건 옛 웨이브 *//* 가로판 이야기 판 (안쪽 번호. 3은 건너뛴다): z 짚단, D 북, H 외다리, T 항아리, 점은 쉼 *//* 가로판: 연사가 처음부터 있으니 1-3은 떼로 몰려온다 (1-1은 첫 장면에서 이미 열한 마리가 늘어서 있어 그대로) */;const TUT1=['fff','ffnff','rff']/* 1-1: 적을 확 줄여 쉽게 끝나게 *//* 1-1 웨이브 5개 *//* 1-1 웨이브 7개 (n 도깨비불, f 작고 빠른 도깨비불, r 큰 불도깨비: 마무리) */;const TUT5A=['aff','afaf','aafaa','aaaa','aaaaa','aaaaaa','aaaaaaa'];const TUT234={/* 1-2 빨강·파랑 도깨비불 떼 (연사로 쓸기) / 1-3 진짜 도깨비(a) 등장 / 1-4 산신령 도착. q 빨간 도깨비불, p 작고 빠른 빨간 도깨비불 */2:['ffffff','fqffqff','yffffffffffff']/* 1-2: 첫 장면 도깨비불 9마리가 같이 오니 웨이브는 가볍게 *//* 1-2: 5웨이브로 짧게. 앞에서 몹을 쌓아 두고 Lv5 연사로 쓸기, 끝은 적게 *//* 1-2: 빨강·파랑 도깨비불 떼, 마지막에 빨간 작은 보스(y) */,3:['offqff','fqffqf','ffqqff']/* o: 보따리 도깨비불이 맨 먼저 *//* 1-3: 도깨비불만 3웨이브 (수호물·가호) *//* 1-3: 도깨비불만 (단단한 도깨비·첫 가호는 1-4) *//* 1-3: 앞 세 웨이브는 도깨비불만 (혼불 모아 첫 가호) → 단단한 도깨비 */,5:['ffffqfff','fxqffffngf','fffnqfyfff','ffxfqffqff','xffqnfffgx','ffqxffffff','fffqfrffff','fxffqfgfffx','ffqffxffff','ffffqffGfff']/* 1-5: 10웨이브 */,6:['ffffffff','fpffqffff','fxffpffqf','ffgfpffqff','ffpfyfffpf','xffqffgffx','ppffqffpff','ffgfxffqgf','fpffqffpffx','ffgfrffGffg']/* 1-6: 처음 두 칸. 긴 길로 빨간 빠른 도깨비불(p)·나눠지는 도깨비불(x)·던져지는 체력 도깨비, 5웨이브 빨간 도깨비불(y), 끝에 큰 도깨비불(r)+빨간 큰 도깨비(G) *//* 1-5: 물량으로 밀어붙이기. 체력 도깨비는 계속 던져지고, 중간 보스는 빨간 도깨비불(y)·보따리(o)·큰 도깨비불(r), 끝에 빨간 큰 도깨비(G). 단단한 도깨비는 없음 */,4:['','ffqff','fqffn','fgfqf','ppqqffpp','nfqgfq','ggffqgg']/* 날아오는 건 체력 도깨비 *//* 1-4: 첫 웨이브는 비움(날아온 단단한 도깨비) → … → 끝 웨이브에 큰 초록 도깨비(g) *//* 1-4: 산신령 앞을 빡세게 */}/* 작은 도깨비불 위주로 (쉽게) *//* 1-2~1-4 웨이브 7개 */,TUTA={3:[0,0,1,1,1,2,1,2,2,2,3,3],4:[0,1,1,1,2,2,1,2,2,3,3,3]}/* 1-3·1-4 웨이브마다 단단한 도깨비 수 */,TUTX=[1,1.1,.7,1.3,2.4,1]/* 웨이브가 줄어든 만큼 경험치 더 *//* 웨이브가 줄어든 만큼 경험치 올림 (1-1 7→5, 1-2~1-4 10→7) *//* 1-2~1-4는 웨이브 10개로 줄어 1.2배 *//* 1-1은 웨이브가 7개로 줄어 1.6배 *//* 1-1~1-4 경험치 배수: 1-2 중간에 Lv5, 1-4 중간에 Lv10 */,TUTN=[1,1,1,.55,.58]/* 1-3·1-4 도깨비불 수 줄임 (단단한 도깨비가 섞이니까) */;const MIX=['n','n','nf','nnf','nfa','nf','nfa','na','nas','fa','nfas','nfas'];
const waveOf=(s,h)=>{const id=S.m.mode!='boss';if(!id){const d=Math.min(eff(s),45),n=Math.round((DN+DS*d)/11*CNT*(h==11?.5:1)),m=eff(s)<3?MIX[h].replace(/[as]/g,'n'):MIX[h];return[...(h==11?['b']:[]),...Array.from({length:n},(_,i)=>m[i%m.length])]}
 if(SW)return ((globalThis.SWONLY?[globalThis.SWONLY]:SWV)[h]||'').split('');if(HR&&!S.lab)return (HRV[MS().st]||HRV[21])[h].split('');if(S.m.map==0&&MS().st==1&&!S.lab)return TUT1[h].split('')/* 1-1: 정해 둔 박자 (작게 시작 → 빠른 무리 → 큰 무리, 마지막에 몰아침) */;
 if(S.m.map==0&&MS().st==5&&!S.lab&&!(S.story||{}).c1t)return TUT5A[Math.min(h,TUT5A.length-1)].split('')/* 1-5 처음: 단단한 도깨비 떼 → 수호물 반쯤 → 호랑이 */;if(S.m.map==0&&MS().st>=2&&(MS().st<=6||WD)&&!S.lab&&(WD&&TUTW[MS().st]||TUT234[MS().st]))return ((WD&&TUTW[MS().st]||TUT234[MS().st])[h]||'').split('');
 if(S.m.map==0&&MS().st<=4&&!S.lab){/* 1장 튜토리얼 판(1-1~1-4): 도깨비불(n)만, 1-3부터 단단한 도깨비(a)를 섞는다. 정예 없음 */const st=MS().st,n=Math.max(2,Math.round((DN+DS*Math.min(eff(s),45))/11*CNT*WMUL[h]*TUTN[st])),k=(TUTA[st]||[])[h]||0,L=Array(n).fill('n');for(let i=0;i<k;i++)L.splice(Math.round((i+1)*n/(k+1))+i,0,'a');return L}
 /* 방치 웨이브 (킹덤러시·식물대좀비 참고): 약하게 시작해 오르다가 6·12번째에 큰 무리, 큰 무리 다음엔 숨 돌리는 웨이브.
    4번째는 여우 떼, 9번째는 솥뚜껑 행렬처럼 한 종류만 몰려오는 웨이브. 한 웨이브 안에서는 약한 것부터, 정예는 끝에 */
 const c=Math.floor(chIdx()/3),d=Math.min(eff(s),45),op=wOpen(c),tp=WTYPE(h,c),n=Math.max(2,Math.round((DN+DS*d)/11*CNT*WMUL[h])),sp=Math.min(.6,.07*h+.05*c),ks=['f','a','s'].filter(k=>h>=op[k]),L=[];
 for(let i=0;i<n;i++)L.push(tp!='n'&&tp!='h'?(Math.random()<.75?tp:'n'):ks.length&&Math.random()<sp?ks[Math.random()*ks.length|0]:'n');const R='nfas';L.sort((a,b)=>R.indexOf(a)-R.indexOf(b));
 return c==0&&h<2?L:tp=='h'?[...L,'e','e']:[...L,'e']};
/* ───── 쓸기 시험 (?wide&test): 토끼 회오리가 떼를 모으면 호랑이가 가르기로 쓴다 ───── */
/* 웨이브 글자: n 도깨비 f 빠른 도깨비불 p 빨간 도깨비불. 점 하나 = 1초 쉼.
   D 북 도깨비: 멈춰 서서 북을 치면 둘레가 한동안 빨라진다. 치는 동안 기절시키면 끊긴다 / T 체력 도깨비: 수호물 가까이 던져짐
   S 외눈박이 도깨비: 두 팔로 앞을 막아 앞에서 때리면 거의 안 아프다 → 지나간 뒤나 옆자리로
   B 빗자루 도깨비: 가까운 지신을 노리고 쓸어 기절시킨다 → 표시가 뜨면 피한다
   E 달걀귀신: 멀리서 계란을 던져 지신 얼굴을 덮는다 (평타는 그대로, 스킬만 못 쓴다) → 자리를 옮기면 피한다
   H 외다리 도깨비: 폴짝폴짝 뛰어 앞질러 간다 → 앞쪽에서 기다린다
   W 덩치: 앞에 세운 졸개를 발로 뻥 차 수호물 가까이 날린다
   M 대장장이 도깨비: 멈춰 서서 모루를 세 번 두드리면 모든 도깨비가 한동안 덜 아파한다. 치는 동안 기절시키면 끊긴다
   J 장로 도깨비(1-20 보스): 발을 굴러 지신 자리를 뒤섞고, 지팡이로 땅을 쳐 둘레 지신을 기절시키고, 포효해 체력을 되찾고 단단해진다
   K 두억시니(대장): 제자리에서 두 주먹으로 땅을 내려찍어 둘레 지신을 모두 기절시킨다 → 원이 뜨면 뺀다 */
const SWV=['nnnnnff','nnnnnnfff','SS..nnnnnff','pp..nnnDnnnff','nnnnBnnff','nnnEnn','HHH.T.nnnnnnff','SS.nnDnnnnfE.W','T.nnnnBnnEff.HH.M.SS','SSnnnnDnEnnfff.K.HH.Bpp','nnnnDnnff.J.SSnnnnEnn.HH'];
function swSpawn(c){if(c=='T'){/* 수호물 가까운 길에 떨어진다. 떨어질 곳을 미리 보여 준다 */const R0=P().R[0],d=(.58+Math.random()*.24)*R0.LEN*KU,p=at(R0,d),T=2.6;FX.on('swmark',{x:p[0],y:p[1],T});const e=throwIn('s',d,-90,40,T,150);e.v=3;e.sw='T';e.hp*=2.4;e.mx=e.hp;e.spm=.7;e.swt=99;e.tn='';return e}
 if(c=='D'){spawn('n');const e=B.es[B.es.length-1];e.v=8;e.sw='D';e.swt=1.5+Math.random();e.tn='';e.jx=e.jy=0;e.hp*=3.2;e.mx=e.hp;return e}
 const K={S:['a',3,2.2],B:['n',7,2.6],H:['f',5,1.7],W:['m',9,1.9]/* 덩치: 너무 쉽게 죽어서 체력을 올림 (2026-12-28) */,K:['m',10,2.1],M:['m',11,1.7],J:['m',12,3.2],E:['n',9,1.8]}[c];if(K){spawn(K[0]);const e=B.es[B.es.length-1];e.v=K[1];e.hp*=K[2];e.mx=e.hp;e.sw=c;e.swt=c=='B'?2:c=='W'||c=='M'||c=='J'?3:c=='S'?2.5:1.5;e.tn='';return e}
 const e=spawn(c),q=B.es[B.es.length-1];if(c=='n')q.v=6/* 졸개는 짚단 도깨비 (사용자 그림) */;else if(c=='f')q.wsp=1/* 푸른 도깨비불 */;return e}
function potIn(d,x0,y0,T,h){/* 항아리를 던져 넣는다 */const e=throwIn('s',d,x0,y0,T,h);e.v=3;e.sw='T';e.hp*=2.4;e.mx=e.hp;e.spm=.7;e.swt=99;e.tn='';return e}
function strawIn(d,x0,y0,T,h){/* 덩치가 찬 짚단이 날아와 길에 떨어진다 */const e=throwIn('n',d,x0,y0,T,h);e.v=6;e.zp=1;e.tn='';return e}
/* ───── 장승 타워 (해보는 중, 1-1만): 빈 터에 혼불로 세운다. 범위는 원 하나: 원 안의 적을 쿵 찍고, 원 안에 앉은 지신은 세진다 ───── */
const TWK={ch:{n:'천하대장군',e:'쿵 찍어 여럿을 때림 · 옆 지신 공격력',st:1,R:80,cd:2,C:[60,70,80],A:[16,26,40],atk:[1.4,1.5,1.6]},
 ji:{n:'지하여장군',e:'부적을 빠르게 날림 · 옆 지신 공격 속도',st:2,R:112,cd:.6,C:[60,70,80],A:[8,13,20],spd:[1.3,1.4,1.5]},
 ro:{n:'뿌리 장승',e:'뿌리로 발을 묶음 · 옆 지신 스킬 빨리 참',st:4,R:84,cd:2.4,C:[50,60,70],sl:[.6,.5,.4],cdr:[1.4,1.6,1.8]},
 gr:{n:'할아버지 장승',e:'여기서 잡으면 혼불을 더 떨어뜨림',st:5,R:92,cd:3,C:[40,60,80],up:[.6,.9,1.2]}}/* st: 열리는 판 (안쪽 번호), R: 원 */;
const twList=()=>HR&&!S.lab&&S.m.map==0?widePlot(MS().st):[],twKinds=()=>Object.keys(TWK).filter(k=>Math.max(MS().st,S.m.wmx||1)>=TWK[k].st);
let TW0=[]/* 시작을 누르기 전에 세운 장승 */;const twAll=()=>{if(!B)return TW0;if(!B.tw)B.tw=TW0,TW0=[];return B.tw},twReset=()=>{TW0=[]};
const twOn=i=>twAll().find(t=>t.i==i),twCost=(i,k)=>{const t=twOn(i);return t?TWK[t.k].C[t.l]||0:TWK[k||'ch'].C[0]};
function twBuild(i,k){/* 세우거나 한 단계 키운다 */let t=twOn(i);k=t?t.k:k||'ch';const c=twCost(i,k),p=twList()[i];if(B&&B.over||!p||!c||S.gold<c||!twKinds().includes(k))return 0;S.gold-=c;if(t)t.l++;else{t={i,k,x:p[0]*KU,y:p[1]*KU,l:1,cd:.9,at:9};twAll().push(t)}FX.on('twup',t);return 1}
const twIn=(t,o,m)=>Math.hypot(o.x-t.x,o.y-t.y)<=(TWK[t.k].R+(m||0))*KU;
const twNear=u=>{/* 원 안에 앉은 지신이 받는 힘. 여럿이면 종류마다 가장 센 것 */if(!u.on)return null;let r=null;for(const t of twAll())if(twIn(t,u,4)){const k=TWK[t.k],q=t.l-1;for(const[a,b]of[['atk',k.atk],['spd',k.spd],['cd',k.cdr]])if(b){r=r||{n:'장승'};r[a]=Math.max(r[a]||1,b[q])}}return r};
function jsStep(dt){for(const t of twAll()){t.at+=dt;t.cd-=dt;const k=TWK[t.k],q=t.l-1;if(t.k=='ro')for(const e of B.es)if(onP(e)&&twIn(t,e)){/* 뿌리: 원 안에 있는 동안 느리다. 큰 적은 덜 */e.rkt=B.t+.15;e.rkv=e.k=='b'||e.k=='s'?(1+k.sl[q])/2:k.sl[q]}
  if(t.cd>0)continue;const L=B.es.filter(e=>onP(e)&&twIn(t,e));if(!L.length)continue;t.cd=k.cd;t.at=0;
  if(t.k=='ch')later(.33/* 그림에서 땅에 닿는 때 */,()=>{if(!B||!twAll().includes(t))return;FX.on('twslam',t);for(const e of B.es)if(onP(e)&&twIn(t,e,8)){strike(e,k.A[q],2,null);if(!e.dead)e.sq=.2}});
  else if(t.k=='ji'){const pk=()=>{const L=B?B.es.filter(e=>onP(e)&&twIn(t,e,10)):[];return L.length?L.reduce((a,b)=>LR(b)-b.d<LR(a)-a.d?b:a):null}/* 가장 앞선 적 */;t.tx=pk().x;later(.27,()=>{const e=pk();if(!e||!twAll().includes(t))return;FX.on('twshot',t,e);later(.2,()=>{if(!B)return;FX.on('twhit',e);if(!e.dead)strike(e,k.A[q],2,null)})})}
  else later(t.k=='ro'?.33:.4,()=>{if(twAll().includes(t))FX.on(t.k=='ro'?'twroot':'twbless',t)})}}
const twSoul=e=>{let m=0;for(const t of twAll())if(t.k=='gr'&&twIn(t,e,6))m=Math.max(m,TWK.gr.up[t.l-1]);return m};
function stSpawn(c){const n0=B.es.length,q=stSpawn0(c);if(HR&&MS().st==1)for(const e of B.es.slice(n0)){if(B.h==1)e.spm=1.5;if(B.h==3&&c=='f')e.spm=.45/* 큰 불 뒤를 따라온다 */}return q}
function stSpawn0(c){/* 가로판 이야기 판: 새 도깨비 글자를 알아듣는다 */if(c=='.')return;if(c=='X'){/* 입구 덩치가 나와 짚단을 차 넣는다 */if(!B.pk)B.pk={t:0};return}if('TDSBHWKEMJ'.includes(c))return swSpawn(c);if(c=='z'){spawn('n');const q=B.es[B.es.length-1];q.v=6;q.zp=1/* 짚단: 도깨비불 그림으로 바꾸지 않는다 */;q.tn='';return q}const z=spawn(c),q=B.es[B.es.length-1];if(q&&(c=='f'||c=='p'||c=='q'))q.wsp=1/* 도깨비불 그림으로 */;return z}
function swBurst(e){B.bst0=B.t+.8/* 쏟아질 불이 다 나올 때까지는 판이 끝나지 않는다 */;/* 항아리가 깨지며 안에 있던 도깨비불이 쏟아진다 */FX.on('potbreak',e);const d=e.d,rt=e.rt;for(let i=0;i<5;i++)later(.22+i*.07,()=>{if(!B||B.over)return;spawn(Math.random()<.35?'p':'f'/* 든 도깨비불 색은 그때그때 다르다: 파랑, 가끔 빨강(더 단단하고 빠름) */,Math.max(PR(e).on*KU,d+(Math.random()-.5)*20*KU),rt);const q=B.es[B.es.length-1];q.wsp=1;q.hp*=.8;q.mx=q.hp;if(i%2)q.kf=(15+Math.random()*35)*KU;else q.kb=(15+Math.random()*35)*KU;FX.on('potwisp',q)})}
const ELDER={sk:[{f:[4,4,4,4,4,4,4,4,4,4,6,6,6,6,6,6,6,6],dt:.1,hit:1/* 그림은 둘뿐: 발을 든 채 뜸을 들이다가(4번) 터지는 순간 바닥을 디딘 그림(6번) */,end:1.8},{f:[0,1,2,3,4,4,4,5,6,7,8,8],dt:.16,hit:1.12/* 지팡이를 천천히 들어 올렸다가 내려친다 */,end:1.9},{f:[0,1,2,3,4,5,6,7,8,8],dt:.2,hit:.8/* 숨을 들이쉬고 포효 */,end:2}]/* 스킬마다 그림 순서, 한 장 시간, 터지는 때, 끝 (초). 0 발 구르기, 1 지팡이, 2 포효 */,R:150/* 지팡이 진동이 닿는 거리(칸) */,st:2.4/* 기절(초) */,heal:.12/* 포효로 되찾는 체력 */,arm:8/* 포효 뒤 단단해지는 시간(초) */,fly:.6/* 지신이 새 자리로 날아가는 시간 */,cd:8/* 다음 스킬까지(초) */}/* 장로 도깨비: 발 구르기 → 지팡이 → 포효 순서로 돈다 */,EKICK={hit:.45,end:.8,R:52,push:70,cd:5}/* 외눈박이 발차기: 발이 닿는 때, 끝, 앞으로 닿는 거리(칸), 밀어 주는 거리(칸), 다시 차기까지(초) */,FORGE={dt:.1,one:.9,n:3,def:.5,T:7,cd:13}/* 대장장이 모루질: 그림 한 장, 한 번 두드리는 시간, 횟수, 갑옷 입은 적이 받는 피해 배수, 이어지는 시간, 다시 치기까지(초) */;const EGG={dt:.1,go:1.15,fly:.75,R:250,T:3,cd:6.5}/* 계란 던지기: 그림 한 장, 손을 떠나는 때, 나는 시간, 닿는 거리, 실명 시간, 다시 던지기까지 (초) */,BEAT={f:[0,1,2,3,0,1,2,3,4,4,4],dt:.12,go:.96,R:120,sp:1.7,T:3.5,cd:5}/* 북 치기: 그림 순서, 한 장 시간, 북소리가 퍼지는 때, 닿는 거리, 빨라지는 배수, 이어지는 시간(초), 다시 치기까지 */,SLAM={up:1.5,land:2,end:2.5,R:104,at:1.2/* 수호물 앞에서 칠 때 기절 시간 */,aw:1.3/* 그때 원이 뜨는 시간 */}/* 두억시니 내려찍기: 주먹 들기 끝, 쿵, 끝(초), 닿는 거리 */,PUNCH=2.2/* 덩치가 수호물을 치는 간격(초) */,KICK={hit:.62,end:1.25,f:[[0,0],[.12,1],[.36,2],[.6,3],[.7,4],[.86,5],[1,6],[1.12,7]]}/* 발차기: 언제 맞고 언제 끝나나, 몇 초에 몇 번 그림 */;
function slamHit(e,T){/* 두억시니가 내려찍음: 원 안 지신은 모두 기절. 계란이 붙어 있으면 계란은 떨어진다 */let n=0;for(const u of placed())if(Math.hypot(u.x-e.x,(u.y-e.y)*1.25)<=SLAM.R*KU){u.bld=0;u.st=Math.max(u.st>0?u.st:0,T);u.sk0='stun';u.an=u.w8=u.ul=0;n++}return n}
const swAimed=u=>B.es.some(e=>!e.dead&&(e.brm&&e.brm.u==u||e.eg&&e.eg.m.u==u))||(B.egg||[]).some(m=>m.u==u);/* 빗자루나 계란이 이미 노리는 지신: 둘이 겹쳐 노리지 않는다 */
const HOPX={aw:.75/* 웅크리는 시간: 이때 원이 뜬다 */,fly:.7/* 날아가는 시간 */,zone:26/* 뜨는 곳 둘레 (칸) */};let HOPC=null;
function hopSpots(){/* 지금 맵의 넘는 곳을 길 위 거리로 바꿔 둔다 */const st=MS().st,key=st+':'+P().R[0].LEN;if(HOPC&&HOPC.key==key)return HOPC.L;const R0=P().R[0],L=[],near=(x,y)=>{let b=0,m=1e9;for(let d=R0.on*KU;d<R0.LEN*KU;d+=3*KU){const p=at(R0,d),v=Math.hypot(p[0]-x*KU,p[1]-y*KU);if(v<m){m=v;b=d}}return b};
 if(WD&&S.m.map==0)for(const[x0,y0,x1,y1]of wideHop(st)){const d1=near(x0,y0),d2=near(x1,y1);if(d2>d1)L.push({d1,d2,p:at(R0,d2)})}HOPC={key,L};return L}
const PEEK={in:.9,out:.9,n:3}/* 입구 덩치: 걸어 나오는 시간, 들어가는 시간, 차는 짚단 수 (초) */;
function peekStep(dt){/* 입구 덩치: 길 어귀로 걸어 나와 짚단을 뻥 차 넣고 다시 들어간다. 때릴 수 없고 길을 걷지도 않는다 */const k=B.pk,R0=P().R[0],a=PEEK.in,b=a+KICK.end,c=b+PEEK.out;k.t+=dt;const v=k.t<a?k.t/a:k.t<b?1:Math.max(0,1-(k.t-b)/PEEK.out),p=at(R0,Math.max(0,(R0.on-55+135*v)*KU));k.x=p[0];k.y=p[1];k.ph=k.t<a?0:k.t<b?1:2;k.kt=k.t-a;
 if(!k.go&&k.t>=a+KICK.hit){k.go=1;FX.on('kick',{x:k.x,y:k.y},{n:PEEK.n,f:1});for(let i=0;i<PEEK.n;i++){const d=(.28+Math.random()*.42)*R0.LEN*KU,q=at(R0,d);FX.on('swmark',{x:q[0],y:q[1],T:1.25+i*.12});strawIn(d,k.x+(30+i*9)*KU,k.y-6*KU,1.25+i*.12,120+i*18)}}
 if(k.t>=c)B.pk=null}
function swFoeStep(dt){/* 적마다 하는 짓 */const R0=P().R[0];if(B.pk)peekStep(dt);for(const e of B.es)if(e.arm>0)e.arm-=dt;for(const u of S.units)if(u.bld>0)u.bld-=dt;
 if(B.egg&&B.egg.length){for(const m of B.egg){m.f+=dt;m.q=Math.min(1,(EGG.go+m.f)/(EGG.go+EGG.fly));if(m.f>=EGG.fly){m.off=1;const hit=m.u.on&&m.u.s==m.s&&!(m.u.st>0)/* 기절한 지신엔 안 묻는다 */;if(hit)m.u.bld=EGG.T;FX.on('egghit',{x:m.x,y:m.y,hit,u:m.u})}}B.egg=B.egg.filter(m=>!m.off)}
 for(const e of B.es){if(!e.sw||e.dead||e.tw||e.air>0)continue;
  if(globalThis.SWONLY&&e.d>LR(e)-ST_GAP*KU-12*KU){/* 보스 하나만 시험: 수호물 앞까지 오면 길 처음으로 돌려보낸다 (스킬을 계속 볼 수 있게) */e.d=PR(e).on*KU;e.atS=0;e.jx=e.jy=0;continue}
  if(e.sw=='H'&&e.sc){/* 외다리 가로지르기: 웅크려 힘을 모았다가 길을 건너뛴다. 웅크린 동안 기절시키면 못 뛴다. 날아가는 동안은 안 맞는다 */const c=e.sc;c.t+=dt;e.spm=.001;
   if(!c.go){if(e.stn>0){e.sc=null;e.hp1=0;e.spm=1;continue}if(e.d<c.d0-18*KU){/* 밀려났으면 다시 와서 뛴다 */e.sc=null;e.scU&=~(1<<c.i);e.hp1=0;e.spm=1;continue}e.hp1=.25;if(c.t>=HOPX.aw){c.go=1;c.t=0;const p=at(PR(e),c.d2);c.j0=[e.jx||0,e.jy||0];c.o=[e.x-p[0]-c.j0[0],e.y-p[1]-c.j0[1]];e.d=c.d2;e.jx=c.j0[0]+c.o[0];e.jy=c.j0[1]+c.o[1];FX.on('swhop',e)}continue}
   e.d=c.d2/* 공중에선 밀리지 않는다 */;const q=Math.min(1,c.t/HOPX.fly);e.jx=c.j0[0]+c.o[0]*(1-q);e.jy=c.j0[1]+c.o[1]*(1-q);e.hp1=.3+.69*q;e.inv=Math.max(e.inv||0,.08);if(q>=1){e.sc=null;e.hp1=0;e.hpn=0;FX.on('swhop',e);FX.on('hopland',e)}continue}
  if(e.sw=='H'&&!e.atS&&!(e.stn>0)&&e.hp1!=null&&e.hp1<.3){/* 넘는 곳에 닿았나 (한 곳은 한 번만) */const HS=hopSpots();for(let i=0;i<HS.length;i++){const h=HS[i];if(e.d>=h.d1&&e.d<h.d1+HOPX.zone*KU&&!((e.scU||0)>>i&1)){e.scU=(e.scU||0)|1<<i;e.sc={t:0,d2:h.d2,i,d0:e.d};FX.on('swmark',{x:h.p[0],y:h.p[1],T:HOPX.aw+HOPX.fly,e});break}}if(e.sc)continue}
  if(e.sw=='H'){/* 외다리: 땅에 있을 땐 멈추고, 뛰어 있는 동안만 나아간다. 세 번째마다 크게 뛴다. hp: 한 번 뛰기의 진행 (0~1) */if(e.atS||e.stn>0){e.hp1=0;e.spm=1;continue}if(e.hp1==null){e.hp1=Math.random()*.2;e.hpn=0}const big=e.hpn%3==2;e.hp1+=dt/(big?1:.72);if(e.hp1>=1){e.hp1-=1;e.hpn++;FX.on('swhop',e)}const air=e.hp1>.3;e.spm=air?(big?2.6:1.35):.001;continue}
  if(e.kk){const k=e.kk;k.t+=dt;e.spm=.001;if(e.stn>0&&!k.go){for(const q of k.V)q.kkd=0;e.kk=null;e.spm=1;continue}
   if(!k.go){for(const q of k.V)if(!q.dead)q.stn=Math.max(q.stn||0,.2);if(k.t>=KICK.hit){k.go=1;const V=k.V.filter(q=>!q.dead&&!q.tw);FX.on('kick',e,{n:V.length,f:k.fx});V.forEach((q,i)=>{const d=Math.min(LR(e)-120*KU,Math.max(e.d+90*KU,(.45+Math.random()*.38)*R0.LEN*KU)),p=at(R0,d);q.stn=0;q.kkd=0;q.jx=(Math.random()-.5)*14;q.jy=(Math.random()-.5)*14;FX.on('swmark',{x:p[0],y:p[1],T:1.25+i*.12});twSet(q,d,e.x+k.fx*(30+i*9)*KU,e.y-6*KU,1.25+i*.12,120+i*18)})}}
   if(k.t>=KICK.end){e.kk=null;e.spm=1}continue}
  if(e.el){/* 장로 도깨비 스킬: 0 발 구르기(지신 자리를 뒤섞는다), 1 지팡이 내려치기(둘레 지신 기절), 2 포효(체력을 되찾고 단단해진다). 터지기 전에 기절시키면 끊긴다 */const k=e.el;k.t+=dt;e.spm=.001;if((e.stn>0||e.atS)&&!k.go){if(k.m)k.m.off=1;e.el=null;e.spm=1;e.swt=3;continue}
   if(!k.go&&k.t>=ELDER.sk[k.k].hit){k.go=1;if(k.m)k.m.off=1;
    if(k.k==0){/* 지신마다 아무 빈 자리로 날려 보낸다 (지금 자리는 빼고 고른다) */const L=placed().filter(u=>!u.jp&&!u.ul),fr=L.map(u=>[u.x,u.y]),old=L.map(u=>u.s),all=seats().map((_,i)=>i).filter(i=>seatOpen(i));let pick=null;
     for(let t=0;t<40&&!pick;t++){const P=all.slice();for(let i=P.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[P[i],P[j]]=[P[j],P[i]]}const c=P.slice(0,L.length);if(c.length==L.length&&c.every((v,i)=>v!=old[i]))pick=c}
     if(pick){const rest=placed().filter(u=>!L.includes(u)).map(u=>u.s);pick=pick.filter(v=>!rest.includes(v));if(pick.length==L.length){for(const u of L)u.s=-1-u.id/* 잠깐 비워 두고 */;L.forEach((u,i)=>sit(u,pick[i]));if(S.m.us)for(const u of L)S.m.us[u.t]=u.s}else pick=null}
     if(pick)for(const u of L)u.cd=Math.max(u.cd||0,ELDER.fly+.15)/* 날아가는 동안은 못 때린다 */;FX.on('elstomp',e,pick?L.map((u,i)=>({u,x0:fr[i][0],y0:fr[i][1],x:u.x,y:u.y})):[])}
    else if(k.k==1){let n=0;for(const u of placed())if(Math.hypot(u.x-e.x,(u.y-e.y)*1.25)<=ELDER.R*KU){u.bld=0;u.st=Math.max(u.st>0?u.st:0,ELDER.st);u.sk0='stun';u.an=u.w8=u.ul=0;n++}FX.on('slam',e,{n})}
    else{e.hp=Math.min(e.mx,e.hp+e.mx*ELDER.heal);e.arm=ELDER.arm;FX.on('elroar',e)}}
   if(k.t>=ELDER.sk[k.k].end){e.el=null;e.spm=1}continue}
  if(e.pk){/* 외눈박이 발차기: 앞에 선 도깨비들을 수호물 쪽으로 밀어 준다. 기절하면 끊긴다 */const k=e.pk;k.t+=dt;e.spm=.001;if(e.stn>0||e.atS){e.pk=null;e.spm=1;e.swt=3;continue}
   if(!k.go&&k.t>=EKICK.hit){k.go=1;let c=0;for(const q of B.es)if(q!=e&&!q.dead&&!q.tw&&!q.atS&&!(q.air>0)&&q.rt==e.rt&&q.k!='b'&&q.d>e.d-4*KU&&q.d<e.d+EKICK.R*KU){q.kf=Math.max(q.kf||0,Math.max(0,Math.min(EKICK.push*KU,LR(q)-90*KU-q.d)));q.sq=.2;c++}FX.on('ekick',e,c)}
   if(k.t>=EKICK.end){e.pk=null;e.spm=1}continue}
  if(e.fg){/* 대장장이 모루질: 멈춰 서서 모루를 세 번 두드리면 모든 도깨비가 쇠 갑옷을 입는다. 다 치기 전에 기절시키면 끊긴다 */const k=e.fg,hit=x=>Math.floor((x+FORGE.one-FORGE.dt*6)/FORGE.one),n0=hit(k.t);if(e.stn>0||e.atS){e.fg=null;e.spm=1;e.swt=4;continue}k.t+=dt;e.spm=.001;const n=hit(k.t);if(n!=n0&&n<=FORGE.n)FX.on('fgbeat',e,n);
   if(!k.go&&n>=FORGE.n){k.go=1;let c=0;for(const q of B.es)if(!q.dead){q.arm=FORGE.T;c++}FX.on('fgdone',e,c)}
   if(k.t>=FORGE.one*FORGE.n){e.fg=null;e.spm=1}continue}
  if(e.dr){/* 북 치는 중: 멈춰 선다 */const k=e.dr,n0=Math.floor(k.t/BEAT.dt);if(e.stn>0||e.atS){e.dr=null;e.spm=1;e.swt=2.5;continue}k.t+=dt;e.spm=.001;const n=Math.floor(k.t/BEAT.dt);if(n!=n0&&BEAT.f[n]==1)FX.on('beat',e);
   if(!k.go&&k.t>=BEAT.go){k.go=1;let c=0;for(const q of B.es)if(!q.dead&&!q.tw&&Math.hypot(q.x-e.x,(q.y-e.y)*1.25)<=BEAT.R*KU){q.dru=BEAT.T;c++}FX.on('beatgo',e,{R:BEAT.R,n:c})}
   if(k.t>=BEAT.f.length*BEAT.dt){e.dr=null;e.spm=1}continue}
  if(e.eg){/* 달걀귀신: 멈춰 서서 보따리를 뒤지고 던진다. 손을 떠난 뒤엔 죽어도 계란은 날아간다 */const k=e.eg,m=k.m;if((e.stn>0||e.atS)&&!k.go){m.off=1;e.eg=null;e.spm=1;e.swt=3;continue}k.t+=dt;e.spm=.001;if(!k.go){m.q=k.t/(EGG.go+EGG.fly);e.fx=m.x<e.x?-1:1}
   if(!k.go&&k.t>=EGG.go){k.go=1;m.f=0;m.x0=e.x+(e.fx||1)*18*KU;m.y0=e.y;(B.egg=B.egg||[]).push(m);FX.on('eggfly',e)}
   if(k.t>=16*EGG.dt){e.eg=null;e.spm=1}continue}
  if(e.sl){const k=e.sl;k.t+=dt;e.spm=.001;if(e.stn>0&&k.t<SLAM.up){k.m.off=1;e.sl=null;e.spm=1;e.swt=3;continue}
   if(!k.go&&k.t>=SLAM.land){k.go=1;k.m.off=1;const n=slamHit(e,2.8);FX.on('slam',e,{n})}
   if(k.t>=SLAM.end){e.sl=null;e.spm=1}continue}
  if(e.brm){const m=e.brm;m.t-=dt;if(e.stn>0||e.twV&&e.twI){e.brm=null;m.off=1;continue}if(m.t<=0){e.brm=null;m.off=1;const u=m.u,hit=u.on&&u.s==m.s&&!(u.bld>0)/* 계란이 붙은 동안엔 기절하지 않는다 */;FX.on('brhit',{x:m.x,y:m.y,hit});if(hit){u.st=2.6;u.sk0='stun';u.an=u.w8=u.ul=0}}}
  if((e.swt-=dt)>0||e.stn>0)continue;
  if(e.sw=='B'){let b=null,d0=100*KU;for(const u of placed()){const d=Math.hypot(u.x-e.x,u.y-e.y);if(d<d0&&!(u.st>0)&&!(u.bld>0)&&!swAimed(u)){d0=d;b=u}}if(!b){e.swt=.4;continue}e.swt=5.5;e.brm={u:b,s:b.s,x:b.x,y:b.y,t:1.5,T:1.5,e};FX.on('brmark',e.brm)}
  else if(e.sw=='E'){const L=placed().filter(u=>!(u.st>0)&&!(u.bld>0)&&!swAimed(u)&&Math.hypot(u.x-e.x,u.y-e.y)<EGG.R*KU);if(e.atS||!L.length){e.swt=.4;continue}const u=L[Math.random()*L.length|0];e.swt=EGG.cd;e.eg={t:0,go:0,m:{x:u.x,y:u.y,u,s:u.s,e,q:0,f:-1}};FX.on('eggmark',e.eg.m)}
  else if(e.sw=='J'){/* 장로: 스킬 셋을 차례로 */if(e.atS){e.swt=1;continue}e.eln=(e.eln||0);let k=e.eln%3;if(k==2&&e.hp>=e.mx*.97)k=0/* 안 다쳤으면 포효 대신 발 구르기 */;e.eln++;e.swt=ELDER.cd;e.el={t:0,go:0,k};if(k==1){e.el.m={x:e.x,y:e.y,e,R:ELDER.R};FX.on('elmark',e.el.m)}}
  else if(e.sw=='S'){/* 외눈박이: 바로 앞에 다른 도깨비가 있으면 발로 차서 밀어 준다 */if(e.atS||!B.es.some(q=>q!=e&&!q.dead&&!q.tw&&!q.atS&&q.rt==e.rt&&q.k!='b'&&q.d>e.d&&q.d<e.d+EKICK.R*KU)){e.swt=.5;continue}e.swt=EKICK.cd;e.pk={t:0,go:0}}
  else if(e.sw=='M'){/* 대장장이: 다른 도깨비가 둘은 있어야 모루를 꺼낸다 */if(e.atS||B.es.filter(q=>q!=e&&!q.dead).length<2){e.swt=.5;continue}e.swt=FORGE.cd;e.fg={t:0,go:0}}
  else if(e.sw=='D'){/* 북: 둘레에 도깨비가 둘은 있어야 친다 */if(e.atS||B.es.filter(q=>q!=e&&!q.dead&&!q.tw&&Math.hypot(q.x-e.x,(q.y-e.y)*1.25)<=BEAT.R*KU).length<2){e.swt=.4;continue}e.swt=BEAT.cd;e.dr={t:0,go:0}}
  else if(e.sw=='K'){/* 두억시니: 닿는 자리에 지신이 있으면 웅크린다 */if(e.atS||placed().filter(u=>!(u.st>0)&&Math.hypot(u.x-e.x,(u.y-e.y)*1.25)<=SLAM.R*KU).length<1){e.swt=.4;continue}e.swt=8;e.sl={t:0,go:0,m:{x:e.x,y:e.y,e,R:SLAM.R}};FX.on('slammark',e.sl.m)}
  else if(e.sw=='W'){/* 덩치: 가까운 졸개를 셋까지 앞에 세우고 발을 뒤로 뺀다 */if(e.atS){e.swt=1;continue}const full=B.es.filter(x=>!x.dead).length>30/* 너무 많으면 새로 만들지 않고 있는 졸개만 찬다 */,fx=e.fx||1;let V=B.es.filter(x=>x!=e&&!x.dead&&!x.tw&&!x.atS&&!(x.air>0)&&x.k=='n'&&!x.sw&&x.v==6&&Math.hypot(x.x-e.x,x.y-e.y)<75*KU).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y)).slice(0,3);if(full&&!V.length){e.swt=.5;continue}while(!full&&V.length<2){spawn('n',e.d,e.rt);const q=B.es[B.es.length-1];q.v=6;V.push(q)}
   e.swt=5.5;e.kk={t:0,V,go:0,fx};V.forEach((q,i)=>{q.d=e.d;q.jx=fx*(30+i*9)*KU;q.jy=(i-1)*5*KU;q.stn=1;q.kkd=1});FX.on('kickup',e)}}}
function swFront(e,u){/* 솥뚜껑: 앞(가는 쪽)에서 오는 공격인가 */const a=at(PR(e),e.d),b=at(PR(e),Math.min(e.d+10,LR(e)-1));return (u.x-e.x)*(b[0]-a[0])+(u.y-e.y)*(b[1]-a[1])>0}
const SWN=4/* 이만큼 모아 쓸면 쿨이 준다 */,SWM=n=>.6+.6*n/* 회오리에 n마리 모아 베면 이 배수로 아프다 (많이 모을수록 훨씬 세다) */,SWL=.6/* 안 모으고 베면 약하다 */,SWB=6/* 다섯 넘게 쓸면 둘 다 쿨이 이만큼(초) 줄어든다 */;
const swOn=t=>S.units.find(u=>u.on&&u.t==t),swTor=()=>(B.tor||[]).filter(o=>o.t>0&&!o.mini),swIn=o=>B.es.filter(e=>!e.dead&&e.twI==o.id).length;
const swReach=(u,o)=>Math.hypot(o.x-u.x,o.y-u.y)<=rng(u)*1.15;
const swFoes=(u,k=1)=>B.es.filter(e=>!e.dead&&!e.tw&&!(e.air>0)&&!(e.inv>0)&&e.d>=PR(e).on*KU-10&&Math.hypot(e.x-u.x,e.y-u.y)<=rng(u)*k);
function swPack(u,k){/* 사거리 안에서 가장 크게 뭉친 떼 */const L=swFoes(u,k).filter(e=>!e.fat&&e.sw!='T');let m=0,b=null;for(const e of L){let n=0;for(const x of L)if(Math.abs(x.d-e.d)<90*KU)n+=x.k=='s'?2:1;if(n>m){m=n;b=e}}return{n:m,e:b}}
const SWR={pull:130,sp:170,r:30}/* 쓸기 시험 회오리: 더 멀리서 더 빨리 빨아들인다 */;
/* 스킬은 지신마다 둘, 저절로 나간다. 쿨이 찼어도 앞에 떼가 있어야 터진다 → 준비된 지신을 떼 앞으로 옮기는 것이 곧 스킬 쓰기.
   한 번에 하나씩(SWGAP 간격) 나가고, 여럿이 준비됐으면 회오리와 가르기가 먼저다 */
const SWSK={3:['연사','회오리'],2:['가르기','포효'],6:['일섬','삼섬'],1:['대장간','지진'],9:['용암','메테오'],10:['난사','저격']},SWC={3:[13,15],2:[12,18],6:[11,15],1:[16,16],9:[13,18],10:[12,14]},SWN2={3:[2,4],2:[4,4],6:[4,3],1:[3,4],9:[3,4],10:[3,0]}/* 이만큼 모여야 쓴다 */,SWREST=1/* 옮긴 뒤 기본 공격을 쉬는 시간(초) */,SWGAP=.9;
const swId=(t,k)=>t*2+k,SWO=[swId(3,1),swId(2,0)]/* 여럿이 준비됐을 때 먼저 나가는 것: 회오리 → 가르기 */,swMax=(u,k)=>SWC[u.t][k]*(.5+.5*stat(u.t).c),swCd=(u,k)=>Math.max(0,(k?u.bc:u.uc)||0)/swMax(u,k)/* 남은 쿨 비율 */;
function swAim(u,k){/* 지금 쓸 만한가: 겨눌 적을 돌려준다 */const T=swTor().filter(o=>swReach(u,o));if(u.t==10&&k){/* 저격: 센 놈이 원 안에 있을 때 */return swFoes(u,1.15).filter(e=>e.sw=='T'||e.fat||e.sw=='B'||e.v==8&&e.k=='n'||e.k=='a'||e.k=='b').sort((a,b)=>b.hp-a.hp)[0]||null}
 if(u.t==2&&!k){/* 가르기: 회오리에 모인 떼가 먼저, 회오리가 솟는 중이면 잠깐 기다린다 */if(T.length)return T.some(o=>o.t<TOR.dur-1&&swIn(o)>=3)?swPack(u,1.2).e:null;if(B.swC!=null&&B.t-B.swC<2.4)return null}
 if((u.t==1||u.t==2)&&k&&swTor().length)return null/* 지진·포효는 회오리에 모인 떼를 흩지 않게 */;const q=swPack(u);return q.n>=SWN2[u.t][k]?q.e:null}
const swFree=u=>u.on&&!u.ul&&!u.w8&&!u.gw&&!u.roar&&!u.hs&&!(u.st>0)&&!(u.bld>0)&&!(u.hold>0);
function swGo(u,k,e){if(!k){if(castUl(u)!==1)return 0;u.uc=swMax(u,0);return 1}if(u.t==3){u.swE=e;B.swC=B.t}u.ux=e.x;u.uy=e.y;if(u.t==6){if(!cut3(u))return 0}else{FX.on('bigcast',u,BIGS[u.t]);ULF[BIGS[u.t].f](u)}u.bc=swMax(u,1);return 1}
function swStep(dt){swFoeStep(dt);if((B.swG=(B.swG||0)-dt)>0)return;const o=SWO,L=[];for(const u of S.units)if(SWSK[u.t]&&swFree(u))for(const k of[0,1])if(!(swCd(u,k)>0)){const i=o.indexOf(swId(u.t,k));L.push([i<0?99+u.t:i,u,k])}
 L.sort((a,b)=>a[0]-b[0]);for(const[,u,k]of L){const e=swAim(u,k);if(e&&swGo(u,k,e)){B.swG=SWGAP;return}}}
// 춘화산: 몇 스테이지부터 어떤 도깨비가 나오는지 [스테이지, 모양]
const DRUM_R=70,DRUM_V=1.4; // 북 소리가 닿는 거리, 빨라지는 배수
const ROST={n:[[1,3],[8,4],[14,5]],f:[[1,3],[11,4]],a:[[1,2]],s:[[1,2]]};
const mvOf=k=>{if(S.m.map||S.m.mode=='boss')return MP().mv[k]||[0];const st=Math.min(CHN,MS().st),L=(ROST[k]||[]).filter(q=>st>=q[0]).map(q=>q[1]);return L.length?L:MP().mv[k]||[0]};
const WMUL=[.3,.4,.5,.6,.7,1.15,.5,.75,.85,.95,.6,1.4],wOpen=c=>({f:Math.max(2,6-2*c),a:Math.max(4,10-2*c),s:c<1?99:Math.max(6,12-2*c)});
const WTYPE=(h,c)=>{const op=wOpen(c);if(h==5||h==11)return 'h';if(h==3&&op.f<=3)return 'f';if(h==8&&op.a<=8)return 'a';return 'n'};
const totalOf=s=>HN.reduce((a,_,h)=>a+waveOf(s,h).length,0);
const clearOf=s=>({g:Math.round(CG+CS*eff(s)),t:dayOf(s)%3==0?2:1});
const questOf=s=>{const g=dayOf(s)<4?1:dayOf(s)<7?2:dayOf(s)<10?3:4;return[
 {t:'강화 10번 하기',m:2,ok:r=>r.up>=10,p:r=>Math.min(r.up,10)+'/10'},
 {t:'희귀 이상 수호신 부르기',m:2,ok:r=>r.rare>0},
 {t:`몬스터 ${Math.floor(totalOf(s)*.9)}마리 잡기`,m:2,ok:r=>r.kills>=Math.floor(totalOf(s)*.9),p:r=>r.kills+'마리'},
 {t:'생명력 안 잃고 하루 버티기',m:3,end:1,ok:r=>r.lost==0},
 {t:`${GR[g]}${g<4?' 이상':''} 함께 하루 버티기`,m:3,end:1,ok:()=>S.units.some(u=>u.on&&u.g>=g)}][(s-1)%5]};
const fresh=()=>({m:{mode:'idle',map:0,maps:MAPS.map((_,i)=>({st:1,ok:0,open:i==0?1:0,days:0})),xp:Array(12).fill(0),pick:[3],got:[3]/* 이야기에서 만난 지신만 쓸 수 있다: 처음엔 토끼 하나 */},sh:1,v:4,stage:1,best:1,gold:GOLD0,tic:0,lv:Array(12).fill(0),units:[],seen:{},snd:1,spd:1,id:1,au:{d:0,u:0,b:0},sd:0,su:0,lose:0,w:[],eq:Array(12).fill(0),wid:1,yk:0,ykr:0,tg:{at:0,en:0,g:0}});
let S=fresh(),B=null;const FX={on(){}};let eid=0,HPK=.45,HPB=.95;const setHPK=(v,b)=>{HPK=v;if(b)HPB=b};
const newRun=()=>({up:0,rare:0,kills:0,lost:0});
let run=newRun();
const P=()=>PLAN(S.stage),PR=e=>{const L=PLAN(S.stage).R;return L[(e&&e.rt)||0]||L[0]},LR=e=>PR(e).LEN*KU; // PR: 그 요괴가 탄 갈래 길
const hourOf=()=>B&&B.h>=0?B.h%12:-1;
const GRO=[[0.08,0.042,0.012,0.064],[0.14,0.014,0.008,0.048],[0.12,0.028,0.01,0.048],[0.06,0.056,0.01,0.032],[0.08,0.014,0.01,0.096],[0.06,0.035,0.015,0.064],[0.1,0.042,0.008,0.032],[0.06,0.028,0.02,0.064],[0.1,0.028,0.012,0.08],[0.08,0.035,0.015,0.048],[0.08,0.056,0.01,0.032],[0.12,0.014,0.01,0.08]];
const SW=!!globalThis.SWEEP,UNLOCK=WD?0:4,UCD=36; // 첫 스킬: 가로판은 레벨 1부터 (세로는 레벨 5). 둘째(긴) 스킬은 레벨 5부터. 기본 36초마다 쓴다
const stat=t=>{const l=S.lv[t],g=GRO[t];return{a:1+g[0]*l,s:Math.min(3,1+g[1]*l),c:Math.max(.5,1-g[2]*l),p:1+g[3]*l}};
const POW=1.28*1.25/* 패시브를 뺀 만큼 기본 힘을 올림 */,atk=u=>(1+upv(u.t,'atk'))*POW*(terOf(u).atk||1)*TY[u.t].atk*stat(u.t).a*sgAtk(u.t)*(itOn(u,'fire')?1.6:1)*(itOn(u,'clone')?2:1)*(u.god!=null?GODP:u.sm||GMUL[u.g])*(1+ZUP*(u.z||0));
const placed=()=>S.units.filter(u=>u.on),bench=()=>S.units.filter(u=>!u.on);
const mk=(t,g,c)=>{const u={id:S.id++,t,g,c,on:0,x:0,y:0,cd:0};S.units.push(u);S.seen[t+'-'+g]=1;if(g>0)run.rare++;return u};
const rollG=()=>{let r=Math.random()*100;for(let g=0;g<5;g++)if((r-=ODDS[g])<0)return g;return 0};
let DSTEP=50;const setD=v=>DSTEP=v;
// 뽑기 값: 한 단계 안에서 뽑을수록 비싸진다
const drawCost=()=>Math.round((DRAW+DSTEP*(S.nd||0))/10)*10;
function draw(tic){const dc=drawCost();if(tic?S.tic<1:S.gold<dc)return null;if(tic)S.tic--;else{S.gold-=dc;S.sd+=dc;S.nd=(S.nd||0)+1}const u=mk(drawZ(),rollG(),dc);if(S.m.mode=='boss')return{t:u.t,g:u.g,m:[],u};const m=combine(u.t,u.g);seat();return{t:u.t,g:u.g,m}}
function combine(t,g){ // 같은 동물, 같은 등급이 모이면 바로 윗등급으로. 이어서 또 모이면 계속 합친다
 const out=[];while(g<4){const L=S.units.filter(u=>u.t==t&&u.g==g&&u.god==null&&!u.sm);if(L.length<NEED[g])break;const use=L.sort((a,b)=>b.on-a.on).slice(0,NEED[g]),spot=use.find(u=>u.on);
  S.units=S.units.filter(u=>!use.includes(u));const u=mk(t,g+1,use.reduce((a,x)=>a+x.c,0));if(spot&&!S.units.some(x=>x!=u&&x.on&&x.t==t&&x.g==g+1))Object.assign(u,{on:1,s:spot.s,x:spot.x,y:spot.y});out.push({t,g:g+1});g++}
 if(g==4){const L=S.units.filter(u=>u.t==t&&u.g==4&&u.god==null&&!u.sm);if(L.length>1){const a=L.find(u=>u.on)||L[0],x=L.filter(u=>u!=a);a.z=(a.z||0)+x.reduce((n,u)=>n+1+(u.z||0),0);a.c+=x.reduce((n,u)=>n+u.c,0);S.units=S.units.filter(u=>!x.includes(u));out.push({t,g:4,z:a.z})}}return out}
const ZUP=.1; // 초월 1번에 오르는 공격력
const seats=()=>P().spots;
// 화면이 바뀌어 맵 너비가 달라지면: 적은 같은 비율 지점으로, 지신은 같은 번호 자리로 옮긴다
function retile(w){const o=P().R.map(r=>r.LEN);if(!setTW(w))return 0;const n=P().R;if(B)for(const e of B.es){const i=e.rt||0;if(o[i]&&n[i])e.d*=n[i].LEN/o[i]}if(S)for(const u of S.units)if(u.on&&u.s!=null&&seats()[u.s])sit(u,u.s);return 1}
const sit=(u,i)=>{const q=seats()[i],X=q[0]*KU,Y=q[1]*KU,j=u.jp;if(j&&j.st){/* 제자리에서 쓰는 스킬 도중에 옮기면 몸도 같이 간다 */const a=X-j.x0,b=Y-j.y0;for(const k of['x0','x','tx'])j[k]+=a;for(const k of['y0','y','ty'])j[k]+=b}if(SW&&B&&!B.over&&B.h>=0&&u.on&&u.s!=i)u.cd=Math.max(u.cd||0,SWREST)/* 쓸기 시험: 옮기면 잠깐 못 때린다 */;u.on=1;u.s=i;u.x=X;u.y=Y};
function seat(){ // 같은 것은 하나만 싸우고, 나머지는 목록에서 합성을 기다린다
 if(S.m.mode=='boss'){for(const u of S.units)if(u.on&&!(u.s<MAXP))u.on=0;return} // 보스전: 자리는 손으로 정한다
 const Z=seats(),have={},top={},all=[];for(const u of [...S.units].sort((a,b)=>(b.god!=null)-(a.god!=null)||!!b.sm-!!a.sm||b.g-a.g||b.on-a.on)){const k=u.god!=null?500+u.god:u.sm?600+u.id:u.t*9+u.g;if(have[k]){u.on=0;continue}have[k]=1;all.push([u,u.g+(top[u.t]?0:100)]);top[u.t]=1}
 const pick=new Set(all.sort((a,b)=>b[1]-a[1]||b[0].on-a[0].on).slice(0,MAXP).map(q=>q[0])),left=[];for(const u of S.units)if(u.on&&!pick.has(u)){u.on=0;left.push(u.s)}
 for(const u of placed())if(!seatOpen(u.s))u.on=0;const used=new Set(placed().map(u=>u.s)),free=Z.map((_,i)=>i).filter(i=>!used.has(i)&&seatOpen(i));free.sort((a,b)=>Z[a][2]-Z[b][2]);const rest=[...pick].filter(u=>!u.on).sort((a,b)=>TY[a.t].rng-TY[b.t].rng);for(const u of rest){if(!free.length)break;/* 근거리는 붉은 자리, 원거리·마법은 푸른 자리부터 */const m=KIND[u.t]=='근거리',w=m?'near':'high';let j=free.findIndex(i=>Z[i][3]==w);if(j<0)j=m?0:free.length-1;sit(u,free.splice(j,1)[0])}}
const lowest=()=>{const L=[...new Set(placed().map(u=>u.t))];return L.length?L.reduce((a,b)=>S.lv[b]<S.lv[a]?b:a):-1}; // 자동 강화는 가장 낮은 동물부터
function autoStep(){const A=S.au,R={d:[],u:0};for(let i=0;i<10;i++){if(A.d&&S.tic){R.d.push(draw(1));continue}
 const k=lowest(),turn=A.u&&(!A.d||(S.units.length>=8&&(A.b||0)<=0)),g0=S.gold; // 뽑기와 강화에 골드를 나눠 쓴다
 if(turn){if(k<0||!upg(k))break;R.u++;A.b=(A.b||0)+g0-S.gold}else if(A.d){const d=draw();if(!d)break;R.d.push(d);A.b=(A.b||0)-(g0-S.gold)}else break}return R}
const UR=1;
const sellOf=u=>Math.floor(u.c/2);
function sell(u){S.gold+=sellOf(u);S.units=S.units.filter(x=>x!=u);seat()}
function upg(k){const c=upCost(S.lv[k]);if(S.gold<c)return 0;S.gold-=c;S.su+=c;S.lv[k]++;run.up++;return 1}
const ANT=[1.15,1.2,1.1,.95,1.35,1.3,1.05,1.3,1.1,1.2,1.0,1.2],HITT=[.48,.42,.41,.49,.48,.48,.41,.48,.41,.48,.41,.42];
function enter(s){const same=chOf(S.stage)==chOf(s),Z=plan(mapOf(s)).spots;S.stage=s;S.best=Math.max(S.best,s);run=newRun();B=null;S.units.forEach(u=>{u.an=u.ul=u.w8=u.ch=u.sk=u.st=u.slow=0;if(!same||!(u.s>=0)||u.s>=Z.length)u.on=0;else if(u.on)sit(u,u.s)});seat()}
// 새 단계: 지신, 강화, 골드는 처음부터. 무기와 도감은 그대로
function newStage(c){S.nd=0;S.units=[];S.lv=Array(12).fill(0);S.gold=GOLD0+c*100;S.tic=0;S.lose=0;S.au.b=0;enter(c*DAYS+1)}
function begin(){HRT=0;for(const u of S.units)u.bld=0;run.xp=0;CARDQ=0;HL=(S.m.mode!='boss'&&S.m.map==0&&MS().st==1)?6:9;if(HR)HL=MS().st==1?15:20/* 다 못 잡아도 이만큼 지나면 다음 웨이브 */;const enm=ROADM()?ROADL:enMax();B={en:enm,enm,gs:S.gold,life:LIFE,h:-1,q:[],gap:0,iv:1,es:[],sh:[],ul:[],tg:{},uq:2,t:0,over:0,laps:0};run.kills=run.lost=0}
/* ───── 1장 6~8판: 3번 칸 기습(1-6~) · 2번 칸 출발(1-7~) · 어둑시니가 도깨비를 던짐(1-8) ───── */
const B5=.25;const EZ68=[.7,.85,1];let YW=8;const AMB=()=>0&&S.m.mode!='boss'&&S.m.map==0&&!S.lab&&MS()&&(MS().st==4||MS().st>=6&&MS().st<=8)?MS().st:0/* 1-4부터 기습 (1-5는 감투 보스라 없음) */;
function dAtX(X){/* 길에서 가로 위치 X에 처음 닿는 거리 */const R=P().R[0];for(let d=R.on*KU;d<R.LEN*KU;d+=4){if(at(R,d)[0]>=X)return d}return R.LEN*KU*.7}
function ambTick(dt){const st=AMB();if(!st||!B||B.over||B.h<0||B.h>=WVN()-1)return;const A=B.amb||(B.amb={ev:[],cd:7});
 A.cd-=dt;if(A.cd<=0){const ks=['t3'];if(st>=8)ks.push('th','th');/* 기습은 3번 칸 한 자리만 */const k=ks[Math.floor(Math.random()*ks.length)];
  const PT=P().PT,lt=WD?-.17:Math.floor(PT[PT.length-1][0]/TW)/* 산신령이 있는 칸(맨 끝 칸) */,R0=P().R[0],d0=lt>0?dAtX(TW*lt):R0.on*KU,d1=R0.LEN*KU,d=d0+(d1-d0)*(k=='t3'?.5:.3+Math.random()*.3)/* 끝 칸 길의 가운데쯤 */,p=at(R0,d),T=k=='th'?1.4:2.8;
  const ev={k,d,x:p[0],y:p[1],t:T,T,n:k=='th'?1:2+(B.h>5?1:0)+(Math.random()<.4?1:0)};A.ev.push(ev);A.cd=k=='th'?5+Math.random()*3:10+Math.random()*5;FX.on(k=='th'?'dkthrow':'ambwarn',ev)}
 for(const e of A.ev){if(e.done)continue;e.t-=dt;if(e.t<=0){e.done=1;e.end=B.t;for(let i=0;i<e.n;i++){spawn(e.k=='th'?'a':'n',e.d+i*10,0)}FX.on('ambgo',e)}}A.ev=A.ev.filter(e=>!e.done||B.t-e.end<1)}
function spawn(k,d,rt){if(rt==null){const n=P().R.length;rt=k=='b'||HR&&MS().st==1&&!(B.h>0)/* 1-1 첫 웨이브는 토끼가 온 길로만 */?0:(B.rtn=(B.rtn||0)+1)%n}if(d==null)d=P().R[rt].on*KU-70;let el=0,mini=0,red=0,rq=0,spl=0;if(k=='x'){k='n';spl=1}let bag=0;if(k=='o'){k='n';bag=1}/* 보따리 도깨비불: 혼불을 가득 안고 온다 *//* 쪼개지는 도깨비불 */if(k=='r'){k='n';red=1}if(k=='y'){k='n';red=2}let fat=0;if(k=='g'){k='s';fat=1}if(k=='G'){k='s';fat=2}/* G: 빨간 큰 도깨비 (1-5 마지막) *//* 큰 초록 도깨비: 몸집 크고 살집 많음 (호랑이 출혈과 잘 맞게 체력 많음) *//* 빨간 작은 보스 (1-2 마무리) */if(k=='q'){k='n';rq=1}if(k=='p'){k='f';rq=1}/* 빨간 도깨비불: 조금 더 단단하고 빠르다 *//* 큰 불도깨비: 도깨비불인데 단단하고 느리다 */if(k=='e'){k='s';el=1}if(k=='m'){k='b';mini=1}const len=LENS(S.stage);let h=hpOf(S.stage)*wave()*Math.min(1,len/1060)*(k=='b'?1:1/CNT)*(S.m.mode=='boss'?HPB:HPK*(1+.7/eff())*Math.min(1,.55+.03*chIdx()))/* 처음 스테이지들은 쉽게 */*EN[k].hp*(WD?WHP*(HR&&B?HRW():1):1)*(mini?.32:k=='b'?1.7:1)*(el?3.2:1)*(S.m.mode!='boss'&&S.m.map==0&&!S.lab&&MS().st>=6&&MS().st<=8?EZ68[MS().st-6]:1)/* 1-6~1-8 (기습을 끈 뒤에도) */*(k=='b'&&S.m.mode!='boss'&&S.m.map==0&&MS().st==5?B5:1)/* 1-5 감투: 토끼·호랑이가 잡을 만큼 *//* 1-6~1-8: 토끼·호랑이 둘이서 깰 만큼 */;if(HR&&!S.lab)h=26*(1+.12*(MS().st-1))*EN[k].hp*WHP*HRW()*(mini?.32:1)/* 가로판: 판 번호로만 고르게 오른다. 옛 판별 보정은 안 쓴다 */;const p=at(P().R[rt],d),LN=HR&&k!='b'?((B.ln=(B.ln||0)+1)%3-1)*8*KU:0/* 가로판: 세 줄로 나눠 걸어 겹치지 않게 */,jx=k=='b'?0:HR?LN:(Math.random()-.5)*16,jy=k=='b'?0:HR?-LN:(Math.random()-.5)*16;p[0]+=jx;p[1]+=jy;B.es.push({k,rt,id:++eid,v:mini?[3,4,5][S.m.map]:k=='b'?(S.m.mode!='boss'&&S.m.map==0&&bossSt()==1?(MS().st==5||MS().st==10?8:7)/* 1-5·1-10 감투 도깨비 */:bossOf(S.stage)):(L=>L[Math.random()*L.length|0])(mvOf(k)),tn:el||mini?'#ffd040':S.m.mode=='boss'?ST().tn:''/* 방치 챕터에선 물빛 없음 (예전 단계 색 규칙은 보스전만) */,el2:el,...(el&&S.m.mode!='boss'&&Math.random()<elOdds()?(q=>({el:q,tn:q=='fire'?'#ff6a3a':'#7ad0ff'}))(Math.random()<.5?'fire':'ice'):{}),mini,jx,jy,hp:h,mx:h,d,x:p[0],y:p[1],hit:0,ph:Math.random()*6,...(mini?{sk:1e9,lord:0}:k=='b'?{sk:5,lord:1,sv:[bossOf()].concat(ST().add>=0?[ST().add]:[]),si:0,el:ST().el}:{})});{const q=B.es[B.es.length-1];if(spl)q.spl=1;if(q.el2&&q.el=='ice'){q.hp*=1.35;q.mx=q.hp}if(S.m.map==0&&S.m.mode!='boss'&&!S.lab&&MS().st==4&&!(k=='a'||fat)&&!q.tw){const PT=P().PT,lt=WD?-.17:Math.floor(PT[PT.length-1][0]/TW);if(lt>0){q.d=Math.max(q.d,dAtX(lt*TW)-30*KU);const pp=at(PR(q),q.d);q.x=pp[0];q.y=pp[1]}}/* 1-4: 도깨비불은 산신령 칸 입구에서 걸어 들어온다 */if(S.m.map==0&&S.m.mode!='boss'&&!S.lab&&(!WD||MS().st<6)&&(MS().st==4&&(k=='a'||fat)||(MS().st==5||MS().st==6)&&fat)){const[d1,x0,y0]=throwPick();twSet(q,d1,x0,y0,fat?1.3:1,fat?120:95)}/* 1-4: 도깨비는 걸어오지 않고 던져져 떨어진다 */if(bag){q.bag=1;q.bs=0;q.hp*=7;q.mx=q.hp;q.spm=.55}/* 큰 보따리 도깨비불: 단단하고 느리다 */if(fat){q.fat=fat;q.tn=fat==2?'#e02818':'#3ac040';q.hp*=fat==2?(S.m.map==0&&MS().st==5?1.1:4.5):(S.m.map==0&&MS().st==4?1.1:S.m.map==0&&MS().st==5?.8:2.6)/* 1-4: 처음 만나는 체력 도깨비는 조금 덜 단단하게 */;q.mx=q.hp;q.spm=fat==2?.6:.7}if(red){q.red=red;q.hp*=HR?7:(red==2?18:12)*(S.m.map==0&&MS().st==5?(red==1?.12:.22):S.m.map==0&&MS().st==6?(red==1?.2:.35):1)/* 1-5는 물량이 많아서 보스는 덜 단단하게 */;q.mx=q.hp;q.spm=red==2?.42:.55/* 빨간 보스는 느리게: 연사 쿨타임이 돌 즈음 사거리에 닿게 */}if(rq){q.rq=1;q.hp*=1.3;q.mx=q.hp;q.spm=1.12}if(S.m.mode!='boss'&&S.m.map==0&&!HR&&MS().st<=5&&!red&&(q.k=='n'||q.k=='f')){/* 1장 길잡이 판: 작은 도깨비불은 한 방, 보통·빨강은 두 방 */const rb=placed().find(u=>u.t==3);if(rb){q.hp=q.mx=atk(rb)*(q.k=='f'?.95:1.9)}}}if(HR&&!S.lab){const q=B.es[B.es.length-1];if(!mini)q.v=3/* 옛 요괴 그림·이름이 섞이지 않게. 새 도깨비는 swSpawn이 자기 번호를 넣는다 */}else if(S.m.mode!='boss'){const q=B.es[B.es.length-1],key=q.k+MP().n+q.v;if(!S.seen)S.seen={};if(!S.seen[key]&&q.k!='b'){S.seen[key]=1;FX.on('newfoe',q)}}return B.es[B.es.length-1]}
// ───── 무기: 동물마다 하나씩 끼운다. 같은 동물은 모두 함께 쓴다 ─────
const WG=['낡은','쓸 만한','빼어난','이름난','신령한'],WP=[6,11,18,30,48],WODD=[62,25,9,3.2,.8],WBOSS=[0,56,30,11,3],DROP={n:.012,f:.012,a:.017,s:.05,b:1},BAG=60;
const UNIQ=['저승 부적','천둥 도끼','사인검','달빛 활','붉은 여의주','구렁이 지팡이','바람 투창','넋 방울','하늘에 닿는 여의봉','해돋이 부채','달 삼킨 삼지창','산을 부순 철퇴'];
const AT={fire:{n:'불',c:'#ff8a2a',v:[0,20,30,45,70],d:v=>`맞은 적이 3초 동안 1초마다 공격력의 ${v}%만큼 탄다`},ice:{n:'얼음',c:'#9fdcff',v:[0,25,32,40,50],d:v=>`맞은 적이 ${v}% 느려진다 (보스는 절반)`},bolt:{n:'번개',c:'#fff08a',v:[0,20,26,33,45],d:v=>`${v}% 확률로 옆 적에게 피해의 60%가 튄다`},crit:{n:'급소',c:'#ff6a5a',v:[0,10,14,19,26],d:v=>`${v}% 확률로 세 배 피해`},greed:{n:'재물',c:'#ffd25a',v:[0,30,50,80,130],d:v=>`잡으면 골드 +${v}%`},fast:{n:'빠름',c:'#5cff4a',v:[0,10,15,21,30],d:v=>`공격 속도 +${v}%`},far:{n:'멀리',c:'#b078e8',v:[0,10,13,17,24],d:v=>`사거리 +${v}%`},psn:{n:'독',c:'#9cff6a',v:[0,15,22,30,40],d:v=>`맞은 적이 3초 동안 독에 걸린다 (${v}%)`},stun:{n:'기절',c:'#ffe060',v:[0,6,8,11,15],d:v=>`${v}% 확률로 잠깐 기절`},aura:{n:'격려',c:'#ffb0d0',v:[0,6,8,11,15],d:v=>`가까운 아군 공격력 +${v}%`},weak:{n:'약화',c:'#c080ff',v:[0,8,10,13,18],d:v=>`맞은 적이 2초 동안 받는 피해 +${v}%`}};
// ───── 패시브 스킬: 무기 대신. 지신마다 네 개를 레벨에 따라 배우고, 칸 수만큼 끼운다 ─────
const TREE=[['fast','crit','greed','far'],['stun','crit','fast','greed'],['crit','fast','stun','bolt'],['far','fast','crit','ice'],['bolt','fire','aura','crit'],['psn','weak','fast','ice'],['crit','far','fast','stun'],['ice','aura','weak','stun'],['crit','fast','bolt','greed'],['fire','fast','aura','crit'],['crit','weak','fast','far'],['stun','fire','greed','fast']];
const PLV=[2,7,14,24],SLV=[2,14,29];/* 배우는 레벨(0부터 셈), 칸이 열리는 레벨 */
// 스킬은 골드로 산다 (첫 패시브와 필살기 ①은 처음부터)
const PCOST=[0,150,400,1000],UCOST=[0,2,4,6]/* 필살기 갈래는 두루마리로 산다 (혼불=산신령, 두루마리=지신) */;
const pOpen=(t,i)=>i==0||!!(S.pb&&S.pb[t]&&S.pb[t].includes(TREE[t][i])),pSlots=t=>SLV.filter(l=>S.lv[t]>=l).length,pTier=t=>Math.min(4,1+Math.floor(S.lv[t]/10));
const psOf=t=>[]/* 패시브는 뺐다 (단순하게) */;
function togglePS(t,k){const L=psOf(t),i=L.indexOf(k);if(!S.pu)S.pu=Array.from({length:12},()=>[]);if(i>=0){L.splice(i,1);S.pu[t]=[...new Set([...(S.pu[t]||[]),k])];return 1}if(!pOpen(t,TREE[t].indexOf(k)))return 'lock';if(L.length>=pSlots(t))return 'full';L.push(k);S.pu[t]=(S.pu[t]||[]).filter(x=>x!=k);return 1}

const wOf=t=>null,atv=(t,k)=>psOf(t).includes(k)?AT[k].v[pTier(t)]:0,wName=w=>w.g>3?UNIQ[w.t]:`${WG[w.g]} ${TY[w.t].k}`,wSell=w=>Math.round([15,50,150,500,2000][w.g]*(1+eff(S.stage)*.04)),wOn=w=>S.eq[w.t]==w.id;
function forge(boss){const o=boss?WBOSS:WODD;let r=Math.random()*100,g=0;for(;g<4;g++)if((r-=o[g])<0)break;const ks=Object.keys(AT),W=MP().wt,w={id:S.wid++,t:W[Math.random()*W.length|0],g,a:g?ks[Math.random()*ks.length|0]:'',p:Math.round(WP[g]*(.85+Math.random()*.3)*(1+(eff()-1)*.09)),d:100};
 if(S.w.length>=BAG){const b=S.w.filter(x=>!wOn(x)).sort((a,b)=>a.g-b.g||a.p-b.p)[0];if(b)dropW(b)}
 S.w.push(w);if(!S.eq[w.t])S.eq[w.t]=w.id;return w}
function dropW(w){S.gold+=wSell(w);if(wOn(w))S.eq[w.t]=0;S.w=S.w.filter(x=>x!=w)}
const bestW=()=>{let n=0;for(let t=0;t<12;t++){const b=S.w.filter(w=>w.t==t).sort((a,b)=>b.p-a.p||b.g-a.g)[0];if(b&&S.eq[t]!=b.id){S.eq[t]=b.id;n++}}return n};
const weakW=()=>S.w.filter(w=>{const c=wOf(w.t);return c&&c!=w&&w.p<=c.p&&w.g<=c.g});
// 무기에 붙은 힘까지 실어서 때린다
const near=(e,r,n)=>B.es.filter(x=>x!=e&&!x.dead&&!(x.inv>0)&&Math.hypot(x.x-e.x,x.y-e.y)<r).sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y)).slice(0,n);
const SKILL=['터지면서 둘레를 함께 때린다','내리찍으면 둘레까지 절반 피해','휘둘러서 셋까지 한 번에 벤다','화살 두 발을 서로 다른 적에게 쏜다','가장 큰 불덩이. 대신 느리다','맞은 적이 3초 동안 독에 아파한다','뚫고 지나가며 뒤의 둘까지 맞힌다','맞은 적이 잠깐 느려진다','길게 늘어나 방어를 뚫고, 보스와 큰 요괴에게 1.5배','맞은 적을 조금 밀어낸다','가장 빠르게 찌르고 하나 더 꿴다','땅을 울려 가장 넓게 때린다'];
// ───── 필살기 ─────  k: 평소 몇 초치 힘인지, h: 맞는 때, r: 둥근 넓이, L·w: 길이와 폭, t: 그림이 남는 시간
const ULGAP=1.4,ULCH=9,HITQ=.36,ULT=1.25,UL=[
 {n:'튕김 베기',d:'적 사이를 튕기며 벤다',k:2.4,h:[.5],r:62,t:.95},
 {n:'지진',d:'길을 따라 땅이 솟구쳐 적을 밀어낸다',k:2.4,h:[.1,.28],L:190,w:26,t:1},
 {n:'포효',d:'포효로 밀치고, 가끔 기절시킨다',k:2.4,h:[.1,.34],r:50,t:.7},
 {n:'화살비',d:'길 위로 화살비를 쏟는다',k:2.4,h:[.22,.42,.62],r:60,t:.95},
 {n:'벼락',d:'3초 동안 벼락을 내리친다',k:2.6,h:[.28,.48,.68],r:46,t:1.1},
 {n:'전염병',d:'옮아가는 역병을 퍼뜨린다',k:2.8,h:[.3,.8,1.3,1.8,2.3,2.8],r:54,t:3.1},
 {n:'일섬',d:'길을 한 줄로 벤다',k:2.4,h:[.16],L:250,w:22,t:.6},
 {n:'잠의 종',d:'종에 맞은 적이 잠든다',k:2,h:[.3],r:66,t:1.15},
 {n:'분신술',d:'분신 여섯이 적을 두들긴다',k:3.4,h:[.24],r:34,t:.95},
 {n:'용암',d:'길에 용암을 뿜는다',k:2.4,h:[.2,.4],L:230,w:28,t:.8},
 {n:'저격',d:'가장 센 적을 저격한다',k:2.6,h:[.1,.22,.34,.46],r:44,t:.75},
 {n:'대지 강타',d:'세 번 뛰어 내려찍는다',k:2.2,h:[.36],r:68,t:1.1}];
// 가장 붐비는 곳을 노린다. 보스가 있으면 더 쳐 준다
function ultAim(u){const R=rng(u),L=B.es.filter(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU-10);let b=null,m=0;for(const e of L){if(Math.hypot(e.x-u.x,e.y-u.y)>R)continue;let s=0;for(const x of L)if(Math.hypot(x.x-e.x,x.y-e.y)<48)s+=x.k=='b'||x.red==2?5:x.k=='s'?2:1;if(s>m){m=s;b=e}}return b}
const power=u=>atk(u)*(u.t==hourOf()||(coop(u.t,'hour')&&hourOf()<2)?HBOOST:1)*(slotKind(u)=='near'&&TY[u.t].kind=='근거리'?NEAR_UP:1)*(u.ba>0?1+u.bav:1)*(u.fg>0?1+FRG.v:1)/* 대장간 */*(1+aura(u))*(u.ulCast?ulDmg(u.t)*(u.ulm||1):1);
// 격려 패시브: 가까운 아군 공격력을 올린다 (가장 큰 것 하나만)
const aura=u=>{if(!B)return 0;let m=0;for(const a of S.units){if(a==u||!a.on)continue;const v=atv(a.t,'aura');if(v>m&&Math.hypot(a.x-u.x,a.y-u.y)<90)m=v}return m/100+oxAura(u)};
const HIDE=new Set([0,2,3,4,5,7,8,9,10,11])/* 8: 원숭이 주먹은 날아가는 것 없이 바로 맞는다 */; // 날아가는 모습을 그리지 않는 발사체: 토끼 화살과 마법
function release(u){const T=TY[u.t];let b=B.tg[u.id];
 if(u.ul){let fk=ulOf(u.t).f;const sh=u.t==0&&B.shd&&B.shd.u==u;if(sh&&fk=='shade')fk=RATP/* 분신이 있는 동안엔 짝 필살기 */;const f=ULF[fk];u.ulCast=1;recast(u);try{if(f){f(u);if(sh&&fk!='shade')shdCast(fk,u)/* 분신들도 같이 */;if(!u.echoed&&ugv(u.t,'shape')==1){u.echo=.9}return}}finally{if(f)u.ulCast=0}}if(u.ul){const U=UL[u.t];u.ulCast=1;const s={z:u.t,g:u.g,x:u.ux,y:u.uy,sx:u.x,sy:u.y,a:power(u)/T.cd*U.k*2.5*stat(u.t).p/U.h.length,t:0,n:0,sz:ulSz(u.t)};u.ulCast=0;B.ul.push(s);FX.on('ult',s);if(!u.echoed&&ugv(u.t,'shape')==1)u.echo=.9;return}
 if(!b||b.dead||Math.hypot(b.x-u.x,b.y-u.y)>rng(u)+26){b=null;let bd=rng(u)+10;for(const e of B.es){if(e.dead||e.d<PR(e).on*KU-10)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<bd){bd=d;b=e}}if(!b)return}
 const a=power(u);if(T.c==0){if(u.t==7){if(u.swBusy&&u.swBusy===B)return/* 판이 바뀌면 저절로 풀린다. 검이 회전검·검무로 나가 있으면 기본 공격 안 함 */;/* 양: 가슴 앞 X자에서 마력 검이 뒤로 살짝 당겨졌다가 튕겨 나가 꽂힌다. 피해는 꽂히는 순간(0.40초 뒤) */u.fsw=((u.fsw|0)+2)%5/* 다섯 자루를 0,2,4,1,3 순으로 번갈아 */;const s=u.fsw,o={e:b,x:b.x,y:b.y,s,cr:0};FX.on('flysw',u,o);later(.24,()=>{if(b.dead)return;const c0=b.lcr;b.stn=Math.max(b.stn||0,.06);strike(b,a,u.t,u);skill(b,a,u.t);if(b.lcr!==c0)FX.on('flycr',b)});return}FX.on('slash',u,b);strike(b,a,u.t,u);skill(b,a,u.t);return}
 B.sh.push({t:T.c,z:u.t,aoe:T.aoe,g:u.g,x:u.x,y:u.y,u,e:b,a,tx:b.x,ty:b.y});
 if(u.t==4){const s=B.sh[B.sh.length-1];s.x=b.x;s.y=b.y;s.zap=1;if(u.dcl>0)later(.08,()=>{if(b.dead)return;skyB(b.x,b.y,0);strike(b,a*.6,4,u)})/* 뇌운: 구름에서 벼락 한 번 더 */}/* 진(용): 여의주에서 번개가 바로 꽂힌다 */FX.on('shoot',u,B.sh[B.sh.length-1]);if(u.t==3&&upv(3,'sa')){/* 갈래 화살: 옆 적에게 한두 발 더 (60%) */const L=foes(b.x,b.y,70*KU).filter(x=>x!=b).slice(0,upv(3,'sa'));for(const x of L){B.sh.push({t:T.c,z:u.t,g:u.g,x:u.x,y:u.y,u,e:x,a:a*.6,tx:x.x,ty:x.y});FX.on('shoot',u,B.sh[B.sh.length-1])}}}
// 닭 필살기 불길: 적이 지나갈 길 위에 4초 동안 불을 깐다
const FIRE_T=4.5,FIRE_B=55,FIRE_F=175;
// 용 필살기 벼락: 여의주를 들고 3초 동안 사거리 안 적에게 무작위로 벼락
const STORM_T=3,STORM_GAP=.17;
// 돼지 필살기 돌진: 길 끝(지키는 곳)에서 시작점까지 달리며 요괴를 모두 밀쳐 낸다
const RUSH_V=150,RUSH_KB=55,RUSH_STEP=.46; // 달리는 빠르기, 부딪힌 요괴가 밀려나는 거리
// 토끼 필살기 화살비: 적이 걷는 길을 따라 화살이 쏟아진다
const RAIN_W=1.0,RAIN_T=1.4,RAIN_GAP=.035,RAIN_B=70,RAIN_F=200;
// 쥐 필살기 튕김 베기: 적에게 튀어나가 다음 적, 다음 적으로 튕기며 베고 돌아온다
const BN=7,BSEG=.08/* 한 번 오가는 시간 (아주 빠르게) */,BHOP=150;
// 말 필살기 회오리 폴암: 맵 한가운데 거대한 폴암이 3초 동안 돌며 지나가는 적을 벤다
// 말 필살기 일섬: 적이 가장 많이 늘어선 한 줄을 고르고, 0.7초 뒤 그 줄의 적이 한꺼번에 베인다
// 개 필살기 저격: 조준경을 띄워 체력이 가장 많은 적을 찾고, 쏘면 그 옆 적들도 맞는다
const SN_AIM=.55,SN_FIRE=.9,SN_END=1.25,SN_R=46;
function snipe(u){let b=SW?swAim(u,1):null;if(!SW)for(const e of B.es){if(e.dead||e.inv>0||e.d<PR(e).on*KU-10)continue;if(!b||e.hp>b.hp)b=e}if(!b)return;u.hold=SN_END;B.snipe={u,e:b,t:0,fired:0,tx:b.x,ty:b.y,a:power(u)/TY[u.t].cd*UL[10].k*2.5*stat(u.t).p};FX.on('snipe',B.snipe)}
function snipeStep(dt){const s=B.snipe;if(!s)return;s.t+=dt;if(!s.e.dead){s.tx=s.e.x;s.ty=s.e.y}
 if(!s.fired&&s.t>=SN_FIRE){s.fired=1;if(!s.e.dead)strike(s.e,s.a*2.2,10,s.u);for(const e of B.es)if(e!=s.e&&!e.dead&&Math.hypot(e.x-s.tx,e.y-s.ty)<SN_R)strike(e,s.a*.6,10,s.u);FX.on('snipeshot',s)}
 if(s.t>=SN_END){B.snipe=null}}
const IAI_CUT=.75,IAI_END=1.1,IAI_W=20;
const HCM=.15/* 이어 벨 때마다 모든 베기 피해 */;function iai(u,lv){/* lv: 뒤에 몇 개가 이어지나 (가호 카드로 는다) */if(lv==null)lv=S.lab?0:upv(6,'hc');u.hqn=0;const L=(SW?swFoes(u,1.2):B.es).filter(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU-10);if(!L.length)return;let best=null,bs=-1;
 for(const c of L)for(let k=0;k<12;k++){const a=k/12*Math.PI,dx=Math.cos(a),dy=Math.sin(a);let s=0;for(const e of L){const X=e.x-c.x,Y=e.y-c.y;if(Math.abs(X*dy-Y*dx)<IAI_W)s+=e.k=='b'?4:e.k=='s'?2:1}if(s>bs){bs=s;best={x:c.x,y:c.y,dx,dy}}}
 const hit=L.filter(e=>Math.abs((e.x-best.x)*best.dy-(e.y-best.y)*best.dx)<IAI_W);for(const e of hit)e.hsz=IAI_CUT+.1;
 const ends=hit.map(e=>(e.x-best.x)*best.dx+(e.y-best.y)*best.dy),far=Math.max(...ends,0)+30;
 u.hold=IAI_END;B.iai={u,t:0,cut:0,...best,ex:best.x+best.dx*far,ey:best.y+best.dy*far,hit,lv,a:power(u)/TY[u.t].cd*UL[6].k*2.5*stat(u.t).p*1.1*(1+HCM*lv)};FX.on('iai',B.iai);return 1}
function iaiStep(dt){const s=B.iai;if(!s)return;s.t+=dt;if(!s.cut&&s.t>=IAI_CUT){s.cut=1;for(const e of s.hit)if(!e.dead)strike(e,s.a,6,s.u);FX.on('iaicut',s)}if(s.lv>0&&s.t>=IAI_CUT+.17){B.iai=null;if(!s.u.on||!hsNext(s.u,2,1+s.lv))FX.on('iaiend',s.u);return}if(s.t>=IAI_END){B.iai=null;FX.on('iaiend',s.u)}}
const SPIN_T=3,SPIN_W=6.283/.32,SPIN_FLY=.35,SPIN_BACK=.3;
function spinArm(u){const Q=P(),len=LENS(S.stage),pts=[];for(let q=0;q<=len;q+=len/24)pts.push(at(Q,q));let cx=0,cy=0;for(const p of pts){cx+=p[0];cy+=p[1]}cx/=pts.length;cy/=pts.length;let R2=0;for(const p of pts)R2=Math.max(R2,Math.hypot(p[0]-cx,p[1]-cy));
 u.hold=SPIN_T+.3;B.spin={u,hx:u.x,hy:u.y-40*KU/KU,tx:cx,ty:cy,x:u.x,y:u.y,R:R2*.5,Rc:0,a:0,t:0,m:SPIN_T,dmg:power(u)/TY[u.t].cd*UL[6].k*2.5*stat(u.t).p*.16,last:new Map()};FX.on('spin',B.spin)}
function spinStep(dt){const s=B.spin;if(!s)return;s.t+=dt;const e3=v=>1-Math.pow(1-v,3);let p;
 if(s.t<SPIN_FLY){p=e3(s.t/SPIN_FLY);s.x=s.hx+(s.tx-s.hx)*p;s.y=s.hy+(s.ty-s.hy)*p;s.Rc=s.R*(.12+.88*p)}
 else if(s.t>s.m-SPIN_BACK){p=e3((s.t-(s.m-SPIN_BACK))/SPIN_BACK);s.x=s.tx+(s.hx-s.tx)*p;s.y=s.ty+(s.hy-s.ty)*p;s.Rc=s.R*(1-.88*p)}
 else{s.x=s.tx;s.y=s.ty;s.Rc=s.R}
 s.a+=SPIN_W*dt;
 if(s.t>=SPIN_FLY&&s.t<=s.m-SPIN_BACK)for(const e of B.es){if(e.dead)continue;const dx=e.x-s.x,dy=e.y-s.y;if(Math.hypot(dx,dy)>s.Rc)continue;if((s.t-(s.last.get(e)||-9))>.3){s.last.set(e,s.t);strike(e,s.dmg,6);FX.on('spinhit',e)}}
 if(s.t>=s.m){B.spin=null;FX.on('spinend',s)}}
/* ───── 쥐 필살기: 단검 회오리 · 연막탄 · 그림자 분신 · 난도 베기 ───── */
let SHDX=0/* 분신이 또 분신을 부르지 않게 */;const RATA=u=>power(u)/TY[u.t].cd*UL[0].k*2.5*stat(u.t).p/* 쥐 필살기 한 방 기준 */;
function dstorm(u,o){o=o||u;/* 단검 회오리 (디아블로2 축복받은 망치처럼): 3.5초 동안 쥐 몸에서 단검이 쉬지 않고 하나씩 튀어나와, 제 몸을 빙글빙글 돌리며 바깥으로 휘도는 길(나선)을 따라 날아간다. 지나가며 닿는 적을 벤다 (한 자루가 한 적은 한 번) */const D=[],R=Math.random;let b=0,k=0;while(b<5){/* 첫 단검은 천천히, 갈수록 빨리빨리 → 다 빨라진 뒤에도 몇 초 더 쏟아진다. 방향·거리·빠르기는 제각각 */D.push({b,a0:R()*Math.PI*2,rs:.75+R()*.4,sw:5+R()*3,dl:DSL*(.85+R()*.4),hit:new Set()});b+=Math.max(.06+R()*.06,.5*Math.pow(.78,k))*(.7+R()*.6);k++}const bl=D[D.length-1].b;(B.ds=B.ds||[]).push({u,t:0,m:bl+DSL*1.25,R:rng(u)*1.1,D,a:RATA(u)*.22,x:o.x,y:o.y,c:o.cl?o:null,dl:DSL,sw:6.3});if(o==u){u.hold=bl+.2;FX.on('dstorm',u)}}
const DSL=1.1/* 한 자루가 날아가는 시간 */,dsPos=(s,d)=>{const q=(s.t-d.b)/d.dl;if(q<0||q>1)return null;const e=Math.pow(q,1.7)/* 몸에서 처음엔 천천히 나와 점점 빨라진다 */,r=s.R*d.rs*(.08+.92*e),a=d.a0+e*d.sw/* 휘돈다 (단검마다 다르게) */;return[s.x+Math.cos(a)*r,s.y+Math.sin(a)*r*.6,q,a]};
function smokeb(u,o){/* 연막탄: 적이 몰린 곳에 던진다 (0.3초 날아감) → 4초 동안 연기 안 적은 꼭 치명타. o: 분신이 던질 때 그 자리와 노릴 곳 */const sx=o?o.x:u.x,sy=o?o.y:u.y,tx=o?o.tx:u.ux,ty=o?o.ty:u.uy;(B.smks=B.smks||[]).push({x:tx,y:ty,r:62*KU,t:7,m:7/* 연막 7초 */,fly:1.1,fm:1.1/* 아주 천천히 날아간다 */,ux:sx,uy:sy});if(!o){u.f=u.ux<u.x?-1:1;FX.on('smkthrow',u)}}
function shade(u){/* 그림자 분신: 지신이 비어 있는 자리(가까운 곳부터 셋)로 분신이 휙 달려가 8초 동안 선다. 쥐가 벨 때 같이 베고, 분신이 있는 동안 쥐가 필살기를 쓰면 분신들도 같이 쓴다 */const Z=seats(),used=new Set(placed().map(x=>x.s)),fr=Z.map((q,i)=>[i,q]).filter(([i,q])=>!used.has(i)&&seatOpen(i)).map(([i,q])=>({i,x:q[0]*KU,y:q[1]*KU}));for(let i=fr.length-1;i>=0;i--)if(Math.hypot(fr[i].x-u.x,fr[i].y-u.y)>170*KU)fr.splice(i,1)/* 화면 안에서만 (너무 먼 자리 빼기) */;const pk=[],P=[{x:u.x,y:u.y}];while(pk.length<3&&fr.length){/* 멀리 흩어지게: 쥐와 이미 고른 자리에서 가장 먼 빈 자리부터 */let bi=0,bd=-1;fr.forEach((q,i)=>{const d=Math.min(...P.map(p=>Math.hypot(p.x-q.x,p.y-q.y)));if(d>bd){bd=d;bi=i}});const q=fr.splice(bi,1)[0];pk.push(q);P.push(q)}const C=(pk.length?pk:shdSpots(u)).map((q,k)=>({cl:1,k,tx:q.x,ty:q.y,sx:u.x,sy:u.y,x:u.x,y:u.y,mv:0,at:0,f:q.x<u.x?-1:1}));B.shd={u,t:8,m:8,C};u.uc=Math.min(u.uc||0,2.5)/* 분신이 있는 동안 짝 필살기를 또 쓸 수 있게 */;FX.on('shdin',B.shd)}
const RATP='dstorm'/* 분신이 있는 동안 쥐가 쓰는 짝 필살기 */,SHMV=.5/* 분신이 자리로 달려가는 시간 (멀리 가니 조금 길게) */;
function shdCast(fk,u){/* 분신들도 같은 필살기를 그 자리에서 쓴다 */for(const c of B.shd.C){if(c.mv<SHMV)continue;if(fk=='dstorm')dstorm(u,c);else if(fk=='smokeb'){let b=null,m=rng(u)*1.3;for(const e of B.es){if(e.dead||!onP(e))continue;const d=Math.hypot(e.x-c.x,e.y-c.y);if(d<m){m=d;b=e}}if(b)smokeb(u,{x:c.x,y:c.y,tx:b.x,ty:b.y})}else if(fk=='bounce'){/* 왕복 베기: 분신 자리에서 둘레 적에게 빛처럼 오가며 일곱 번 */const R2=rng(u)*1.5,C=B.es.filter(e=>!e.dead&&onP(e)&&Math.hypot(e.x-c.x,e.y-c.y)<=R2).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y)).slice(0,BN);if(C.length){const L=[];for(let k=0;k<BN;k++)L.push(C[k%C.length]);c.bn={L,i:0,t:0,seg:BSEG,hd:0,a:power(u)/TY[u.t].cd*UL[0].k*2.5*stat(u.t).p*.5,P:L.map(e=>[e.x,e.y])}}}else if(fk=='frenzy'){const b=fzPick(u,null,c);if(b)c.fz={e:b,i:0,t:0,n:10,seg:.075,a:RATA(u)*.4,P:[b.x,b.y]}}}}
function shdSpots(u){/* 빈 자리가 하나도 없을 때만: 쥐 둘레 아무 데나 *//* 분신 자리: 쥐 둘레 45~95칸 안 아무 데나, 서로 40칸 넘게 떨어지게 */const C=[];for(let k=0,g=0;k<3&&g<60;g++){const a=Math.random()*Math.PI*2,d=(45+Math.random()*50)*KU,x=u.x+Math.cos(a)*d,y=u.y+Math.sin(a)*d*.7;if(C.some(c=>Math.hypot(c.x-x,c.y-y)<40*KU))continue;C.push({x,y,k,at:0,f:Math.random()<.5?-1:1});k++}return C}
function shdCopy(a,t,u){SHDX=1;try{for(const c of B.shd.C){if(c.mv<SHMV||c.fz||c.bn)continue;let b=null,m=rng(u)*1.1;for(const o of B.es){if(o.dead||!onP(o))continue;const d=Math.hypot(o.x-c.x,o.y-c.y);if(d<m){m=d;b=o}}if(b){c.at=.25;c.f=b.x<c.x?-1:1;strike(b,a*.5,t,u);FX.on('shdhit',{x:b.x,y:b.y},c)}}}finally{SHDX=0}}
function fzPick(u,not,o){o=o||u;const R=rng(u)*1.6;let b=null,m=-1;for(const e of B.es){if(e.dead||e==not||!onP(e)||Math.hypot(e.x-o.x,e.y-o.y)>R)continue;const s=(e.k=='b'||e.red==2?1e7:0)+e.hp;if(s>m){m=s;b=e}}return b}
function frenzy(u){/* 난도 베기: 센 적 하나(보스·체력 많은 적)의 왼쪽 ↔ 오른쪽을 빛처럼 오가며 열 번 벤다 */const b=fzPick(u);if(!b)return;u.hold=99;u.fz={e:b,i:0,t:0,n:10,seg:.075,a:RATA(u)*.4,P:[b.x,b.y]};FX.on('bounce',u)}
function killer(u){/* 살수 (호랑이 맹수처럼): 7초 동안 쥐가 살수가 된다. 공격 속도 +60%, 치명타 +40%, 상처가 깊어진다 */u.kill=7;FX.on('killer',u)}
/* ───── 돼지 필살기: 쌍도끼 찍기 · 쇠사슬 · 철벽 ───── */
const PIGA=u=>power(u)/TY[u.t].cd*UL[11].k*2.5*stat(u.t).p/* 돼지 필살기 한 방 기준 */,IWD=80/* 철벽: 수호물에서 이만큼 앞 (2칸) */,IW_DR=.05/* 버티는 동안 1초마다 처음 체력의 5%씩 준다 */,IW_RG=.5/* 분노일 때 철벽 체력 더하기 */,IWB=.3/* 철벽에 튕기는 시간 */,RG_CD=12/* 분노: 이만큼 지나면 */,RG_T=6/* 이만큼 분노 */,TH_W=.2/* 던지는 자세로 뒤로 빼는 시간 */;let RGON=0/* 돼지가 지금 분노했나 */;
function axes(u){/* 쌍도끼 찍기: 앞쪽 적을 두 번 내려찍기 (두 번째는 더 아프고 밀침) */const R=rng(u)*1.1,a=PIGA(u),L=()=>B.es.filter(e=>!e.dead&&onP(e)&&Math.hypot(e.x-u.x,e.y-u.y)<R+EN[e.k].r*.5);if(!L().length)return;u.hold=.9;u.f=u.ux<u.x?-1:1;
 for(const e of L())strike(e,a*.6,11,u);FX.on('axes',u,{n:1});later(.38,()=>{for(const e of L()){strike(e,a*.95,11,u);e.kb=(e.kb||0)+(e.k=='b'?8:34)}FX.on('axes',u,{n:2})})}
function chainp(u){/* 쇠사슬: 사거리 안 적 최대 5마리를 돼지와 가장 가까운 길 위로 끌어온다 */const R=rng(u)*1.4,C=B.es.filter(e=>!e.dead&&!e.tw&&onP(e)&&Math.hypot(e.x-u.x,e.y-u.y)<=R).sort((a,b)=>(b.k=='b')-(a.k=='b')||Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)).slice(0,5);if(!C.length)return;u.hold=.6+TH_W;u.f=C[0].x<u.x?-1:1;
 for(const e of C){const Rt=PR(e),L=LR(e);let bd=e.d,bm=1e9;for(let d=PR(e).on*KU;d<=L;d+=6*KU){const p=at(Rt,d),m=Math.hypot(p[0]-u.x,p[1]-u.y);if(m<bm){bm=m;bd=d}}
  const to=e.k=='b'&&!e.mini?e.d+(bd-e.d)*.5:bd;(B.chs=B.chs||[]).push({u,e,t:-TH_W,m:.45});later(.12+TH_W,()=>{if(e.dead)return;if(e.k=='b'&&!e.mini){e.d=to}else twSet(e,to,e.x,e.y,.35,14);strike(e,PIGA(u)*.25,11,u)})}FX.on('chainp',u)}
const eAtk=e=>e.k=='b'&&!e.mini?(B.bw==2?30:20):e.sw=='K'?40:e.sw=='W'?26/* 덩치: 느리지만 묵직한 펀치 */:e.mini?15:e.el2?9:e.k=='s'?6:e.k=='a'?4:3/* 적의 공격력: 수호물을 때릴 때도, 철벽 돼지를 때릴 때도 이 값 */;
function iwall(u){/* 철벽: 몸을 두 배로 키워 수호물 앞 2칸 길에 버티고 선다. 정해진 시간은 없고, 체력이 다하면 돌아간다. 체력은 가만히 있어도 천천히, 적과 부딪히면 적 공격력만큼 준다 */const Rt=PR(null),d=LR(null)-ST_GAP*KU-IWD*KU,p=at(Rt,d),mx=Math.round(60+(S.lv[11]||1)*6);const g=.45,j=.45,b=.45,s=.35/* 제자리에서 커지기 → 뛰기 → (버티기) → 뛰어 돌아오기 → 작아지기 */,m=g+j+.2+b+s;B.iw={u,dr:mx*IW_DR,g,j,b,s,t:m,m,hp:mx,mx,x:p[0],y:p[1],sx:u.x,sy:u.y,at:.5,a:PIGA(u)*.35};u.hold=m+.1;FX.on('iwgrow',u)}
function axeb(u){/* 도끼 튕기기: 범위 안 적에게 차례로 튕기며 맞힌다 (한 적은 한 번). 더 없으면 돼지에게 돌아온다 */const R=rng(u)*1.3,e0=B.es.filter(e=>!e.dead&&onP(e)&&Math.hypot(e.x-u.x,e.y-u.y)<=R).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(!e0)return;u.hold=.5+TH_W;u.f=e0.x<u.x?-1:1;(B.axs=B.axs||[]).push({u,R,a:PIGA(u)*.5,hit:new Set(),x:u.x,y:u.y,sx:u.x,sy:u.y,tg:e0,t:-TH_W,seg:Math.min(.42,.2+Math.hypot(e0.x-u.x,e0.y-u.y)/KU/500)/* 포물선이 보이게 */,back:0,sp:0});FX.on('axeb',u)}
function axeStep(dt){if(!B.axs)return;for(const s of B.axs){s.sp+=dt;s.t+=dt;if(s.t<0)continue;/* 아직 던지는 자세 */const tg=s.back?{x:s.u.x,y:s.u.y}:s.tg,tx=tg.x,ty=tg.y,v=Math.min(1,s.t/s.seg);s.x=s.sx+(tx-s.sx)*v;s.y=s.sy+(ty-s.sy)*v;
 if(v>=1){if(s.back){s.done=1;continue}const e=s.tg;if(!e.dead){strike(e,s.a,11,s.u);FX.on('axehit',e)}s.hit.add(e);s.sx=s.x;s.sy=s.y;s.t=0;
  const n=B.es.filter(o=>!o.dead&&!s.hit.has(o)&&onP(o)&&Math.hypot(o.x-s.u.x,o.y-s.u.y)<=s.R).sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];if(n){s.tg=n;s.seg=Math.min(.36,.16+Math.hypot(n.x-s.x,n.y-s.y)/KU/500)}else{s.back=1;s.seg=Math.min(.42,.2+Math.hypot(s.u.x-s.x,s.u.y-s.y)/KU/500)}}
 else if(!s.back&&s.tg.dead){/* 가던 적이 죽으면 다음 적으로 */const n=B.es.filter(o=>!o.dead&&!s.hit.has(o)&&onP(o)&&Math.hypot(o.x-s.u.x,o.y-s.u.y)<=s.R)[0];if(n){s.sx=s.x;s.sy=s.y;s.t=0;s.tg=n}else{s.sx=s.x;s.sy=s.y;s.t=0;s.back=1}}}
 B.axs=B.axs.filter(s=>!s.done);if(!B.axs.length)B.axs=null}
function rageOn(u,t){/* 돼지 분노 시작 (이미 분노 중이면 시간만 늘림) */const nw=!(u.rg>0);u.rg=Math.max(u.rg||0,t);u.rgc=RG_CD;if(nw)FX.on('rage',u)}
function pigStep(dt){axeStep(dt);
 RGON=0;for(const u of S.units){if(u.t!=11||!u.on)continue;/* 패시브 분노: 일정 시간마다 저절로 */if(u.rg>0){u.rg-=dt;u.bs=.2;u.bsv=.4;RGON=1}else{u.rg=0;if(u.rgc==null)u.rgc=5;if((u.rgc-=dt)<=0)rageOn(u,RG_T)}}
 if(B.chs){for(const c of B.chs)c.t+=dt;B.chs=B.chs.filter(c=>c.t<c.m);if(!B.chs.length)B.chs=null}
 const w=B.iw;if(w){const e0=w.m-w.t,r0=w.t;w.t-=dt;if(w.u.rg>0&&!w.rb&&w.hp>0){/* 분노: 체력 +50% (버티는 도중 분노해도 그만큼 채워지고, 분노가 끝나도 줄지 않는다) */w.rb=1;const p=Math.round(w.mx*IW_RG);w.mx+=p;w.hp+=p}const el=w.m-w.t;if(e0<w.g&&el>=w.g)FX.on('iwin',w.u);w.up=el>=w.g+w.j&&w.hp>0/* 길에 서 있는 동안만 막는다 */;if(w.up){w.hp-=w.dr*dt;w.t=Math.max(w.t,w.b+w.s+.01);w.u.hold=w.t+.1}/* 철벽 중엔 공격하지 않고 막기만 한다 */
  if(w.hp<=0)w.t=Math.min(w.t,w.b+w.s-.01)/* 체력이 다하면 바로 자리로 뛰어 돌아간다 */;if(r0>w.s&&w.t<=w.s)FX.on('iwout',w);if(w.t<=0){w.u.hold=0;B.iw=null}}}
function ratStep(dt){mkStep(dt);dgStep(dt);hsStep(dt);ckStep(dt);oxStep(dt);for(const u of S.units)if(u.t==8&&u.mkn>0&&(u.mkt-=dt)<=0){u.mkn=0;u.mkt=0}
 for(const u of S.units)if(u.kill>0){u.kill-=dt;u.bs=.2;u.bsv=Math.max(u.bsv||0,.6);if(u.kill<=0)u.kill=0}

 if(B.ds){for(const s of B.ds){s.t+=dt;for(const d of s.D){const p=dsPos(s,d);if(!p)continue;for(const e of B.es){if(e.dead||d.hit.has(e)||Math.abs(e.x-p[0])>40||Math.abs(e.y-p[1])>40||!onP(e)||Math.hypot(e.x-p[0],e.y-p[1])>14*KU+EN[e.k].r*.5)continue;/* 배열을 새로 안 만들고 빠르게 */d.hit.add(e);strike(e,s.a,0,s.u);FX.on('dshit',e)}}}B.ds=B.ds.filter(s=>s.t<s.m);if(!B.ds.length)B.ds=null}
 if(B.smks){for(const s of B.smks){if(s.fly>0){s.fly-=dt;if(s.fly<=0)FX.on('smkpop',s)}else{s.t-=dt;for(const e of B.es)if(!e.dead&&Math.hypot(e.x-s.x,e.y-s.y)<=s.r+EN[e.k].r*.5)e.smk=.15}}B.smks=B.smks.filter(s=>s.fly>0||s.t>0);if(!B.smks.length)B.smks=null}
 if(B.shd){B.shd.t-=dt;for(const c of B.shd.C){if(c.at>0)c.at-=dt;if(c.mv<SHMV){c.mv=Math.min(SHMV,c.mv+dt);const v=c.mv/SHMV,e=1-Math.pow(1-v,3);c.x=c.sx+(c.tx-c.sx)*e;c.y=c.sy+(c.ty-c.sy)*e}{const q=c.bn;if(q){/* 분신 왕복 베기 */const n=q.L.length;q.L.forEach((e,k)=>{if(!e.dead)q.P[k]=[e.x,e.y]});q.t+=dt;for(;;){if(!q.hd&&q.t>=q.seg*.5&&q.i<n){const e=q.L[q.i];if(!e.dead)strike(e,q.a,0,B.shd.u);q.hd=1;FX.on('bhit',{x:q.P[q.i][0],y:q.P[q.i][1]},c)}if(q.t<q.seg)break;q.t-=q.seg;q.i++;q.hd=0;if(q.i>=n){c.bn=null;break}}}}const z=c.fz;if(z){/* 분신 난도 베기 */if(z.e.dead&&z.i<z.n){const o=fzPick(B.shd.u,z.e,c);if(o)z.e=o;else z.i=z.n}if(!z.e.dead)z.P=[z.e.x,z.e.y];z.t+=dt;while(z.t>=z.seg){z.t-=z.seg;z.i++;if(z.i<=z.n){if(!z.e.dead)strike(z.e,z.a,0,B.shd.u);FX.on('fzhit',{x:z.P[0],y:z.P[1],s:z.i%2?1:-1},B.shd.u)}if(z.i>z.n){c.fz=null;break}}}}if(B.shd.t<=0||!B.shd.u.on){FX.on('shdout',B.shd);B.shd=null}}
 for(const u of S.units){const z=u.fz;if(!z)continue;if(z.e.dead&&z.i<z.n){const o=fzPick(u,z.e);if(o)z.e=o;else z.i=z.n}if(!z.e.dead)z.P=[z.e.x,z.e.y];z.t+=dt;while(z.t>=z.seg){z.t-=z.seg;z.i++;if(z.i<=z.n){if(!z.e.dead)strike(z.e,z.a,0,u);FX.on('fzhit',{x:z.P[0],y:z.P[1],s:z.i%2?1:-1},u)}if(z.i>z.n){u.fz=null;u.hold=0;FX.on('bend',u);break}}}}
function bounce(u){/* 쥐 섬광 베기: 자리에서 사거리 안 적에게 빛처럼 튀어 가 베고 바로 자리로 돌아온다. 이걸 아주 빠르게 일곱 번 (적이 적으면 돌아가며 또 벤다) */const R2=rng(u)*1.5,C=B.es.filter(e=>!e.dead&&e.d>=PR(e).on*KU-10&&Math.hypot(e.x-u.x,e.y-u.y)<=R2).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)).slice(0,BN);if(!C.length)return;const L=[];for(let k=0;k<BN;k++)L.push(C[k%C.length]);
 u.hold=99;u.chain={L,i:0,t:0,seg:BSEG,hd:0,ht:[],a:power(u)/TY[u.t].cd*UL[0].k*2.5*stat(u.t).p*.5,P:L.map(e=>[e.x,e.y])};FX.on('bounce',u)}
function bounceStep(dt){for(const u of S.units){const c=u.chain;if(!c)continue;const n=c.L.length;c.L.forEach((e,k)=>{if(!e.dead)c.P[k]=[e.x,e.y]});c.t+=dt;for(;;){/* 가는 길 반쯤(적에 닿는 순간)에 벤다 */if(!c.hd&&c.t>=c.seg*.5&&c.i<n){const e=c.L[c.i];if(!e.dead)strike(e,c.a,0);c.ht[c.i]=c.t;c.hd=1;FX.on('bhit',{x:c.P[c.i][0],y:c.P[c.i][1]},u)}if(c.t<c.seg)break;c.t-=c.seg;c.i++;c.hd=0;if(c.i>=n){u.chain=null;u.hold=0;FX.on('bend',u);break}}}}
const MOM={v:.06,n:10,t:2.4}/* 원숭이 기본 능력: 한 대마다 공격 속도 +6%, 열 번까지, 이만큼 못 때리면 풀림 */,FLR={n:44,gap:.027,fl:.07,mv:.18/* 다음 적으로 옮겨 가는 시간 */,a:1.8,z:.6}/* 연타: 주먹 수 / 간격 / 자세 잡는 시간 / 주먹 나는 시간 / 주먹 모두의 힘 / 마지막 한 방 */;
/* 원숭이 스킬은 모두: 자리에서 준비 자세(MKJ.rd) → 점프해서 적 앞에 착지(MKJ.in) → 준비 자세(MKJ.po) → 스킬(C.hit에 맞고 C.end까지) → 점프해서 자리로(MKJ.bk) */
const MKJ={rd:.3/* 자리에서 준비 자세 */,in:.36,po:.2,bk:.32},MKP=.56,UCT={hit:.1,end:.7,a:1.4,T:1.5,n:2,r:30}/* 어퍼컷: 힘 / 적이 하늘에 있는 시간 / 같이 날아가는 옆 적 수·거리 */,VTC={hit:.2,end:.6,a:2.6,s:1.2,bs:.5}/* 급소타격 */,FKC={hit:.14,end:.44}/* 밀어차기(옛 이단 옆차기) */,CLC={hit:.05,end:.6}/* 분신술 */,FLC={hit:.05,end:0};
const mkTot=C=>MKP+C.end+MKJ.bk;
function mkGo(u,e,k,C,st){if(!e||u.jp)return 0;const f=e.x<u.x?-1:1;u.jp={k,t:-MKJ.rd,e,f,x0:u.x,y0:u.y,x:u.x,y:u.y,h:0,g:(k=='f'?48:22)*KU,tx:e.x-f*(k=='f'?48:22)*KU,ty:e.y+1,C:{...C}};if(st)Object.assign(u.jp,{st:1,ld:1,tx:u.x,ty:u.y});u.f=f;u.hold=MKJ.rd+mkTot(C)+.05;u.an=u.ad=.01;FX.on('mkrd',u);return 1}
const mkHold=(e,t)=>{stunE(e,t);e.mkh=Math.max(e.mkh||0,t)}/* 원숭이가 뛰어드는 동안 과녁은 제자리 (어지러운 별은 안 보임) */;
const upper=u=>mkGo(u,frontOf(u,rng(u)*1.6),'u',UCT),vital=u=>mkGo(u,strongOf(u,rng(u)*2),'v',VTC),flurry=u=>mkGo(u,ultAim(u)||frontOf(u,rng(u)*1.6),'f',FLC),clones=u=>mkGo(u,frontOf(u,rng(u)*1.6),'c',CLC,1)/* 분신술만 제자리에서 */,flykick=u=>mkGo(u,frontOf(u,rng(u)*1.7),'k',FKC);
function skyThrow(e){/* 하늘 높이 날아가 사라졌다가 길 시작점(보스는 조금 뒤)에 쿵 떨어진다 */const b=e.k=='b'&&!e.mini,on=PR(e).on*KU,d1=b?Math.max(on+16,e.d-(LR(e)-on)*.25):on+16/* 길 시작점, 눈에 보이는 곳 */;twSet(e,Math.min(e.d,d1),e.x,e.y,UCT.T,0);e.tw.sky=1;e.kb=0;e.kf=0}
function mkStep(dt){for(const e of B.es)if(e.mkh>0)e.mkh-=dt;for(const u of S.units){const j=u.jp;if(!j)continue;j.t+=dt;const C=j.C;let e=j.e;
  if(!j.tk){if(j.t<0){u.hold=mkTot(C)-j.t+.05;continue}/* 준비 자세가 끝나고 뛰어오르는 순간 */j.tk=1;if(j.st)j.t=MKJ.in;else{if(e.dead||e.tw||!onP(e)){e=frontOf(u,rng(u)*1.7);if(!e){u.jp=null;u.hold=0;continue}j.e=e;j.f=u.f=e.x<u.x?-1:1}mkHold(e,MKP+C.hit+.1);FX.on('mkgo',u,{k:j.k})}}
  let a=j.t-MKP;
  if(!j.st&&!j.hit&&a<C.hit&&!e.dead&&!e.tw){j.tx=e.x-j.f*j.g;j.ty=e.y+1}
  if(j.t<MKJ.in){const v=j.t/MKJ.in,q=v*v*(3-2*v);j.x=j.x0+(j.tx-j.x0)*q;j.y=j.y0+(j.ty-j.y0)*q;j.h=Math.sin(Math.PI*v)*52}
  else{if(!j.ld){j.ld=1;FX.on('mkland',u,{x:j.tx,y:j.ty})}
   if(!j.bk&&!j.fl){if(!j.hit){j.x=j.tx;j.y=j.ty}j.h=0}
   if(a>=0&&!j.go){j.go=1;if(!j.st&&(e.dead||e.tw)){/* 뛰어든 사이 과녁이 사라졌으면 가까운 적으로, 없으면 돌아간다 */const n=foes(j.x,j.y,80*KU)[0];if(n){j.e=e=n;j.f=n.x<j.x?-1:1;mkHold(n,C.hit+.1)}else{j.t=MKP+C.end;a=C.end;j.hit=1}}
    if(!j.hit&&j.k=='c')cloneGo(u)}
   if(j.k=='f'&&j.go&&!j.bk&&!(j.hit&&!j.fl)){j.hit=1;flurStep(u,j,dt,a)}
   if(!j.hit&&a>=C.hit){j.hit=1;if(!e.dead&&!e.tw){const A=dA(u)*(C.a||0);
     if(j.k=='u'){const L=[e,...foes(e.x,e.y,UCT.r*KU).filter(x=>x!=e&&x.k!='b').slice(0,Math.round(UCT.n*ulSz(u.t)))];FX.on('uphit',e,{f:j.f});L.forEach((x,i)=>{strike(x,i?A*.5:A,8,u);if(!x.dead&&!x.tw)skyThrow(x)})}
     else if(j.k=='v'){FX.on('vthit',e,{f:j.f});strike(e,A,8,u);if(!e.dead){stunE(e,e.k=='b'&&!e.mini?C.bs:C.s);e.sq=.35}}
     else if(j.k=='k')(WD&&!SW&&u.karm!=null?kickHit:fkHit)(u,{e,a:dA(u)*.25/* 피해는 약하게: 죽이기보다 밀어내는 기술 */,P:FK.push*ulSz(u.t)})}}
   if(a>=C.end){if(!j.bk){j.bk=1;j.x1=j.x;j.y1=j.y;FX.on('mkback',u)}const v=Math.min(1,(a-C.end)/MKJ.bk),q=v*v*(3-2*v);j.x=j.x1+(u.x-j.x1)*q;j.y=j.y1+(u.y-j.y1)*q;/* 지금 자리로 돌아온다 */j.h=Math.sin(Math.PI*v)*44}}
  if(j.k=='c'&&j.go&&B.cl&&B.cl.some(c=>c.u==u))C.end=Math.max(C.end,j.t-MKP+.05)/* 분신이 다 사라질 때까지 준비 자세 유지 */;
  const te=j.st?MKP+C.end:mkTot(C);u.hold=Math.max(0,te-j.t+.05);if(j.t>=te){u.jp=null;u.f=j.f}}}
function flurStep(u,j,dt,a){/* 연타: 주먹을 마구 날린다. 과녁이 쓰러지면 다음 적 앞으로 폴짝 옮겨 가 이어서 때린다. 마지막은 센 스트레이트 */
 const F=j.fl||(j.fl={e:j.e,i:0,ac:0,mv:0,w:0}),C=j.C,A=dA(u),N=FLR.n,ok=e=>e&&!e.dead&&onP(e);if(F.done)return;C.end=a+.1;
 if(!F.on){F.on=1;FX.on('flur',u,{n:N})}
 if(!ok(F.e)){const n=foes(j.x,j.y,lr(rng(u)*1.6)).sort((p,q)=>Math.hypot(p.x-j.x,p.y-j.y)-Math.hypot(q.x-j.x,q.y-j.y))[0];if(!n){F.done=1;C.end=a+.12;return}
  F.e=n;const f=n.x<j.x?-1:1,x1=n.x-f*j.g,y1=n.y+1;j.f=f;if(Math.hypot(x1-j.x,y1-j.y)>8*KU){F.mv=FLR.mv;F.x0=j.x;F.y0=j.y;F.x1=x1;F.y1=y1;FX.on('mkback',u)}mkHold(n,FLR.mv+.12)}
 if(F.mv>0){F.mv-=dt;const v=1-Math.max(0,F.mv)/FLR.mv,q=v*v*(3-2*v);j.x=F.x0+(F.x1-F.x0)*q;j.y=F.y0+(F.y1-F.y0)*q;j.h=Math.sin(Math.PI*v)*14;j.hop=F.mv>0;return}
 j.h=0;j.hop=0;const e=F.e;mkHold(e,.1);
 if(F.i<N){F.ac+=dt;while(F.ac>=FLR.gap&&F.i<N){F.ac-=FLR.gap;const i=F.i++;FX.on('fpun',u,{e,i});later(FLR.fl,()=>{if(e.dead)return;strike(e,A*FLR.a/N,8,u);if(e.dead)return;e.sq=.1;FX.on('fhit',e,{i})})}return}
 F.w+=dt;if(F.w<.16)return;F.done=1;C.end=a+.34;FX.on('fpun',u,{e,i:N,z:1});later(.05,()=>{if(e.dead)return;FX.on('ffin',e,{f:j.f});strike(e,A*FLR.z,8,u);if(e.dead)return;e.kb=(e.kb||0)+(e.k=='b'?2:14)*KU;e.sq=.3})}
/* ───── 닭: 화상, 불부채, 메테오 ───── */
const BRN={t:4/* 화상 시간 */,ft:5/* 화염 시간 (맞아도 안 늘어남) */,v:.13/* 화상 세기 */,fv:.36/* 화염 세기 */,gap:.3},burnAdd=(e,a,n=1)=>{/* 닭 불: 한 번 맞으면 화상(e.brn 1), 화상일 때 또 맞으면 화염(2). 화염은 정해진 시간만 타고 꺼진다. 한꺼번에 여러 발 맞아도 화상이 잠깐은 보이게 0.3초 틈을 둔다 */if(e.dead)return;const on=e.burn>0&&e.brn>0;if(!on){e.brn=0;e.brU=0;e.bd=0;e.brG=0}e.brU=Math.max(e.brU||0,a*BRN.v);if(e.brn>=2){e.bd=Math.max(e.bd||0,e.brU/BRN.v*BRN.fv);return}
 if(e.brn==1&&n<2&&e.brG>0){e.bd=Math.max(e.bd||0,e.brU);return}e.brn=Math.min(2,(e.brn||0)+n);e.brG=BRN.gap;if(e.brn>=2){e.burn=BRN.ft;e.bd=e.brU/BRN.v*BRN.fv;FX.on('ablaze',e)}else{e.burn=BRN.t;e.bd=e.brU}};
const CKF={h:[.5,1.2,1.9],end:2.45,n:4,fl:.46,r:26,a:.3,s:.14},CKM={go:.62,fl:.78,end:2.1/* 바위가 터지고 조각이 흩어질 때까지 */,r:74,a:3};
const ckGo=(u,k,e,m)=>{u.ck={k,t:0,i:0,e,m};u.f=e.x<u.x?-1:1;u.hold=m+.05;u.an=u.ad=.01;FX.on('ckup',u,{k});return 1};
function fanfire(u){const e=ultAim(u)||frontOf(u,lr(rng(u)*1.5));return e?ckGo(u,'f',e,CKF.end):0}
const CKL={go:.5,end:1.05}/* 용암: 부채를 크게 휘둘러 뿜는다 */;
function lavaCast(u){const e=ultAim(u)||frontOf(u,lr(rng(u)*1.5));return e?ckGo(u,'l',e,CKL.end):0}
function meteor(u){const e=SW?swPack(u).e:oxSpot(u,2.6)||foes(u.x,u.y,1e9)[0];return e?ckGo(u,'m',e,CKM.end):0}
const CKP={go:.5,end:1.05,r:[0,17,25,36],a:[0,.7,1.35,2.3]}/* 화상 부채질: 화상 겹친 수마다 번지는 넓이·힘 */,CKB={go:.45,end:4.05/* 봉황이 흩어질 때까지 하늘을 부른다 */,in:.75/* 도트가 모여 나타남 */,ch:.42/* 고개 젖히기 */,fr:1.35/* 불 뿜기 */,fd:.6,out:.55/* 도트로 흩어짐 */,r:58,n:5,a:.42};
const ckBurn=(u,R)=>foes(u.x,u.y,R).filter(e=>e.burn>0&&e.brn>0);
function fanburn(u){const R=lr(rng(u)*1.8),e=ckBurn(u,R)[0]||ultAim(u)||frontOf(u,R);return e?ckGo(u,'p',e,CKP.end):0}
function phoenix(u){const e=oxSpot(u,2.4)||frontOf(u,lr(rng(u)*1.8));return e?ckGo(u,'b',e,CKB.end):0}
const phxT=()=>CKB.in+CKB.ch;
function phxStep(dt){if(!B.phx)return;for(const p of B.phx){const q=p.t;p.t+=dt;if(q<CKB.in&&p.t>=CKB.in)FX.on('phxin',p);if(q<phxT()&&p.t>=phxT())FX.on('phxfire',p);while(p.n<CKB.n&&p.t>=phxT()+.28/* 내려앉아 불이 땅에 닿기까지 */+p.n*((CKB.fr-.1)/CKB.n)){p.n++;const R=CKB.r*KU*ulSz(9);for(const e of foes(p.x,p.y,R*1.05)){if(Math.abs(e.y-p.y)>R*.72)continue;strike(e,p.a,9,p.u);if(!e.dead)e.sq=.12}FX.on('phxburn',p)}}B.phx=B.phx.filter(p=>p.t<phxT()+CKB.fr+CKB.fd+CKB.out);if(!B.phx.length)B.phx=null}
function ckStep(dt){phxStep(dt);for(const e of B.es)if(e.brG>0)e.brG-=dt;for(const e of B.es)if(e.brn&&!(e.burn>0)){e.brn=0;e.brU=0;e.bd=0}
 for(const u of S.units){const o=u.ck;if(!o)continue;o.t+=dt;u.hold=Math.max(u.hold||0,o.m-o.t+.05);const ok=e=>e&&!e.dead&&onP(e);
  if(o.k=='f'){if(o.i<3&&(o.fi||0)<=o.i&&(!o.i||o.t>=CKF.h[o.i-1]+.21)){/* 부채를 들 때 적이 많은 쪽을 본다. 휘두르는 도중엔 안 돌아선다 */o.fi=o.i+1;const c=foes(u.x,u.y,lr(rng(u)*1.7)).reduce((s,e)=>s+(e.x<u.x?-1:1),0);if(c)u.f=c<0?-1:1}while(o.i<3&&o.t>=CKF.h[o.i]){const i=o.i++;FX.on('ckfan',u,{i});const L=foes(u.x,u.y,lr(rng(u)*1.7)).map(e=>[Math.random()-(e.k=='b'?.4:0)+(e.brn||0)*.2,e]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])/* 화상이 덜 붙은 적부터 */;if(!L.length)continue;const A=dA(u);
    for(let q=0;q<CKF.n;q++){const e=L[q%L.length],fl=CKF.fl+q*.05,b={e,x:e.x,y:e.y,fl,q,i};FX.on('ckball',u,b);later(fl,()=>{if(!e.dead&&!e.tw){b.x=e.x;b.y=e.y}FX.on('ckhit',{x:b.x,y:b.y});for(const z of foes(b.x,b.y,CKF.r*KU*ulSz(9))){strike(z,A*(z==e?CKF.a:CKF.s),9,u);if(!z.dead)z.sq=.15}})}}}
  else if(o.k=='p'){if(!o.i&&o.t>=CKP.go){o.i=1;const R=lr(rng(u)*1.8),A=dA(u);let L=ckBurn(u,R);FX.on('ckfan',u,{i:0,big:1});if(!L.length){/* 화상 입은 적이 없으면 가까운 셋에게 작은 불 */L=foes(u.x,u.y,R).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)).slice(0,3)}
    L.sort((a,b)=>(b.brn||0)-(a.brn||0)).slice(0,12).forEach((e,i)=>{const n=e.brn>=2?3:1/* 화염이면 크게, 화상이면 작게 */;later(.1+i*.055,()=>{if(e.dead||e.tw)return;const x=e.x,y=e.y,r=CKP.r[n]*KU*ulSz(9),bs=e.k=='b'&&!e.mini;FX.on('ckcol',e,{n,r});strike(e,A*CKP.a[n],9,u);if(!e.dead)e.sq=.2;for(const z of foes(x,y,r))if(z!=e&&!z.dead){strike(z,A*CKP.a[n]*.3,9,u);if(!z.dead)z.sq=.15}})})}}
  else if(o.k=='l'){if(!o.i&&o.t>=CKL.go){o.i=1;const e=ok(o.e)?o.e:ultAim(u)||frontOf(u,lr(rng(u)*1.5));if(e){u.ux=e.x;u.uy=e.y;u.f=e.x<u.x?-1:1;u.ulCast=1;try{fireRoad(u)}finally{u.ulCast=0}FX.on('ckfan',u,{i:0,big:2})}}}
  else if(o.k=='b'){if(!o.i&&o.t>=CKB.go){o.i=1;const e=ok(o.e)?o.e:oxSpot(u,2.4);if(e){const rt=PR(e),v=EN[e.k].v*(e.ice>0?e.ik:1)*(PR(e).SPD||1),q=!e.atS&&!(e.stn>0)?at(rt,Math.min(LR(e)-20*KU,e.d+v*(phxT()+.4))):[e.x,e.y],p={x:q[0],y:q[1],t:0,n:0,a:dA(u)*CKB.a,u};u.f=p.x<u.x?-1:1;(B.phx||(B.phx=[])).push(p);FX.on('ckburst',u);FX.on('phxgo',u,p)}}}
  else if(o.k=='m'){if(!o.i&&!ok(o.e)){const n=oxSpot(u,2.6)||foes(u.x,u.y,1e9)[0];if(n)o.e=n}
   if(!o.i&&o.t>=CKM.go){o.i=1;const e=o.e,rt=PR(e),v=EN[e.k].v*(e.ice>0?e.ik:1)*(PR(e).SPD||1),q=ok(e)&&!e.atS&&!(e.stn>0)?at(rt,Math.min(LR(e)-20*KU,e.d+v*CKM.fl*.8)):[e.x,e.y],x=q[0],y=q[1],A=dA(u)*CKM.a;u.f=x<u.x?-1:1;FX.on('ckburst',u);FX.on('metgo',u,{x,y,fl:CKM.fl,R:CKM.r*KU*ulSz(9)});
    later(CKM.fl,()=>{const R=CKM.r*KU*ulSz(9);FX.on('methit',{x,y},{R});for(const z of foes(x,y,R)){const bs=z.k=='b'&&!z.mini,n=1-Math.min(1,Math.hypot(z.x-x,z.y-y)/R);strike(z,A*(.55+.6*n),9,u);if(z.dead)continue;burnAdd(z,A*.35,3);z.up=bs?.2:.6;z.sq=.4;stunE(z,bs?.3:.9);z.kb=(z.kb||0)+(bs?6:24+24*n)*KU}})}}
  if(o.t>=o.m)u.ck=null}}
/* ───── 말: 이섬(X자) · 삼섬(셋을 옮겨 다님) · 사섬(한 놈 사방 네 번) · 오섬(다섯 줄 한꺼번에) ───── */
const HS2={h:[.34,.54],bm:.78/* 가운데가 터지는 때 */,end:1.15,L:92,w:17,a:.85,c:24,b:.9},HS3={h:[.34,.54,.74],end:1.12,a:2,s:.55,r:32},HS4={h:[.34,.5,.66,.92],end:1.35,a:[.9,1.2,1.7,3],P:[[-1,0],[1,0],[0,-1],[0,1]]/* 왼·오른·위·아래 */},HS5={rd:.5/* 자세 잡기 */,gp:.11/* 줄과 줄 사이 */,cut:1.4/* 칼을 거두는 때 */,end:2.05,w:22,a:.9};
const HSS={2:.2,3:.2,4:.2,5:.1}/* 이어 벨 땐 준비를 줄이고 이때부터 */,HSX={2:.95,3:.92,4:1.12}/* 다음 베기로 넘어가는 때 */;
function hsNext(u,k,mx){/* 다음 베기로 잇는다. 벨 적이 없으면 건너뛴다 */for(;k<=mx;k++)if([0,0,cut2,cut3,cut4,cut5][k](u,{ch:1,mx,nx:k<mx,mul:1+HCM*(mx-1)}))return 1;return 0}
const hsGo=(u,k,e,m,o)=>{const ch=o.ch;u.hs={k,t:ch?HSS[k]:0,i:0,e,m:o.nx?HSX[k]:m,...o};u.f=e.x<u.x?-1:1;m=u.hs.m;u.hold=m+.05;u.an=u.ad=.01;FX.on('hsup',u,{k,ch:o.ch});return 1};
function cut2(u,c){const e=oxSpot(u,c?99:2.4);return e?hsGo(u,2,e,HS2.end,{...c,x:e.x,y:e.y}):0}
function cut3(u,c0){/* 서로 떨어진 적 셋을 고른다. 모자라면 같은 적을 또 벤다 */const L=foes(u.x,u.y,c0?1e9:lr(rng(u)*(SW?1.2:2.4)));if(!L.length)return 0;const V=[];let c=u;for(let i=0;i<3;i++){let b=null,m=-1e9;for(const e of L){const n=V.filter(v=>v==e).length,ds=V.length?Math.min(...V.map(v=>Math.hypot(v.x-e.x,v.y-e.y))):0,s=-n*1000+(ds<55*KU&&V.length?-300:0)+Math.min(ds,130*KU)*.8-Math.hypot(e.x-c.x,e.y-c.y)*.3+(e.k=='b'?40:0);if(s>m){m=s;b=e}}V.push(b);c=b}return hsGo(u,3,V[0],HS3.end,{...c0,V})}
function cut4(u,c){const e=strongOf(u,c?1e9:rng(u)*2.4);return e?hsGo(u,4,e,HS4.end,{...c,x:e.x,y:e.y}):0}
function cut5(u,c0){/* 적이 많이 걸리는 줄 다섯 개를 하나씩 고른다. 이미 걸린 적은 덜 친다 */const L=B.es.filter(onP);if(!L.length)return 0;const W=new Map(L.map(e=>[e,e.k=='b'?4:e.k=='s'?2:1])),S5=[],w=HS5.w*KU;
 for(let i=0;i<5;i++){let b=null,bs=-1;for(const c of L)for(let k=0;k<12;k++){const an=(k+.5*(i%2))/12*Math.PI;if(S5.some(s=>{const d=Math.abs(s.an-an)%Math.PI;return Math.min(d,Math.PI-d)<.3}))continue;const dx=Math.cos(an),dy=Math.sin(an);let s=0;for(const e of L)if(Math.abs((e.x-c.x)*dy-(e.y-c.y)*dx)<w)s+=W.get(e);if(s>bs){bs=s;b={x:c.x,y:c.y,dx,dy,an}}}if(!b)break;b.hit=L.filter(e=>Math.abs((e.x-b.x)*b.dy-(e.y-b.y)*b.dx)<w);for(const e of b.hit)W.set(e,W.get(e)*.45);S5.push(b)}
 for(const e of L)if(!S5.some(s=>s.hit.includes(e))){/* 하나도 안 걸린 적은 가장 가까운 줄에 넣는다 */const D=s=>Math.abs((e.x-s.x)*s.dy-(e.y-s.y)*s.dx);S5.reduce((a,b)=>D(b)<D(a)?b:a).hit.push(e)}
 for(const e of L)e.hsz=HS5.cut+.1/* 멈춘 듯 거의 안 움직임 */;return hsGo(u,5,L[0],HS5.end,{...c0,S:S5})}
function hsStep(dt){for(const e of B.es)if(e.hsz>0)e.hsz-=dt;for(const e of B.es)if(e.ct>0&&(e.ctd-=dt)<=0){e.ct=0;e.cts=0}
 for(const u of S.units){const o=u.hs;if(!o)continue;o.t+=dt;u.hold=Math.max(u.hold||0,o.m-o.t+.05);const A=dA(u)*(o.mul||1),e=o.e,ok=e=>e&&!e.dead&&onP(e);
  if(o.k==2){if(o.t<HS2.h[0]-.1&&ok(e)){o.x=e.x;o.y=e.y}while(o.i<2&&o.t>=HS2.h[o.i]){const i=o.i++,an=i?-.62:.62,dx=Math.cos(an),dy=Math.sin(an);FX.on('hscut',u,{k:2,i,x:o.x,y:o.y,dx:i?-dx:dx,dy:i?-dy:dy,L:HS2.L*KU});for(const z of foes(o.x,o.y,HS2.L*KU)){const X=z.x-o.x,Y=z.y-o.y;if(Math.abs(X*dy-Y*dx)<HS2.w*KU){strike(z,A*HS2.a,6,u);if(!z.dead)z.sq=.2}}}
   if(!o.bm&&o.t>=HS2.bm){o.bm=1;FX.on('hsx',{x:o.x,y:o.y});for(const z of foes(o.x,o.y,HS2.c*KU)){strike(z,A*HS2.b,6,u);if(!z.dead)z.sq=.35}}}
  else if(o.k==3){while(o.i<3&&o.t>=HS3.h[o.i]){const i=o.i++;let z=o.V[i];if(!ok(z)){z=foes(u.x,u.y,o.ch?1e9:lr(rng(u)*2.4)).sort((a,b)=>o.V.includes(a)-o.V.includes(b))[0];o.V[i]=z}if(!z)continue;FX.on('hscut',u,{k:3,i,e:z,x:z.x,y:z.y});strike(z,A*HS3.a,6,u);if(!z.dead)z.sq=.3;for(const q of foes(z.x,z.y,HS3.r*KU))if(q!=z)strike(q,A*HS3.s,6,u)}}
  else if(o.k==4){if(!ok(o.e)&&o.i<4){const n=strongOf(u,o.ch?1e9:rng(u)*2.4);if(n)o.e=n}if(ok(o.e)){o.x=o.e.x;o.y=o.e.y}while(o.i<4&&o.t>=HS4.h[o.i]){const i=o.i++,z=o.e;FX.on('hscut',u,{k:4,i,e:z,x:o.x,y:o.y,p:HS4.P[i]});if(ok(z)){strike(z,A*HS4.a[i],6,u);if(!z.dead)z.sq=i==3?.45:.2}}}
  else if(o.k==5){while(o.i<o.S.length&&o.t>=HS5.rd+o.i*HS5.gp){const i=o.i++;FX.on('hsline',u,{i,s:o.S[i]})}if(!o.hit&&o.t>=HS5.cut){o.hit=1;FX.on('hs5',u,{S:o.S});for(const s of o.S)for(const z of s.hit)if(ok(z)){strike(z,A*HS5.a,6,u);if(!z.dead)z.sq=.4}}}
  if(o.t>=o.m){u.hs=null;if(o.nx&&!hsNext(u,o.k+1,o.mx))FX.on('iaiend',u)}}}
/* ───── 개: 소총 연사, 난사, 샷건, 수류탄 ───── */
const DGP=.6,DGR={w:.4,n:30,gap:.055,bk:.35,a:2.2},DGM={w:.5,n:70,gap:.046,bk:.4,a:3.4,ms:.22/* 빗나갈 확률 */},DGG={h:[.5,1.2,1.9],end:2.45,r:1.15,a:1.15,kb:46,cos:.55},DGF={r:84,a:.35,t:5,bt:2.5,sl:.45,bs:.75}/* 섬광탄: 넓이 / 힘 / 눈부신 시간(보스) / 걷는 빠르기(보스) */,DGN={go:.36,fl:.6,rl:.34,r:52,a:1.9,end:.95};
const dgGo=(u,k,e,m)=>{u.dg={k,t:0,i:0,ac:0,e,m};u.f=e.x<u.x?-1:1;u.hold=m+.05;u.an=u.ad=.01;FX.on('dgup',u,{k});return 1};
function dgrif(u){const e=ultAim(u)||frontOf(u,lr(rng(u)*1.3));return e?dgGo(u,'r',e,DGR.w+DGR.n*DGR.gap+DGR.bk):0}
function dgmg(u){const e=ultAim(u)||frontOf(u,lr(rng(u)*1.4));return e?dgGo(u,'m',e,DGM.w+DGM.n*DGM.gap+DGM.bk):0}
const dgNear=(u,R)=>foes(u.x,u.y,R).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];
function dgshot(u){const e=dgNear(u,lr(rng(u)*DGG.r));return e?dgGo(u,'g',e,DGG.end):0}
function dgnade(u){const e=oxSpot(u,2);return e?dgGo(u,'n',e,DGN.end):0}
const flAim=u=>{/* 수호물을 때리는 적이 있으면 거기부터, 없으면 몰린 곳. 이미 눈이 부신 적은 덜 친다 */const L=foes(u.x,u.y,lr(rng(u)*2.6));let b=null,m=0;for(const e of L){let n=0;for(const x of L)if(Math.hypot(x.x-e.x,x.y-e.y)<DGF.r*.8*KU)n+=(x.bln>1?.2:1)*(x.atS?3:1)*(x.k=='b'?3:1);if(n>m){m=n;b=e}}return b};
function dgflash(u){const e=flAim(u);return e?dgGo(u,'f',e,DGN.end):0}
function dgStep(dt){for(const e of B.es)if(e.bln>0)e.bln-=dt;for(const u of S.units){const o=u.dg;if(!o)continue;o.t+=dt;u.hold=Math.max(u.hold||0,o.m-o.t+.05);const ok=e=>e&&!e.dead&&onP(e),turn=e=>{if(Math.abs(e.x-u.x)>6)u.f=e.x<u.x?-1:1};
  if(o.k=='r'){const A=dA(u)*DGR.a/DGR.n;if(!ok(o.e)){const n=ultAim(u)||frontOf(u,lr(rng(u)*1.3));if(n)o.e=n}
    if(o.t>=DGR.w&&o.i<DGR.n){if(!ok(o.e)){if((o.idle=(o.idle||0)+dt)>.5)o.m=Math.min(o.m,o.t+DGR.bk),o.i=DGR.n}else{o.ac+=dt;while(o.ac>=DGR.gap&&o.i<DGR.n){o.ac-=DGR.gap;const i=o.i++,e=o.e;turn(e);FX.on('dgfire',u,{k:'r',x:e.x+(Math.random()-.5)*7*KU,y:e.y-(8+Math.random()*12)*KU,i});later(.05,()=>{if(e.dead)return;strike(e,A,10,u);if(e.dead)return;e.sq=.08;if(i%5==4)e.kb=(e.kb||0)+(e.k=='b'?1:5)*KU;FX.on('dghit',e,{k:'r'})})}}}}
  else if(o.k=='m'){const A=dA(u)*DGM.a/DGM.n;if(o.t>=DGM.w&&o.i<DGM.n){o.ac+=dt;while(o.ac>=DGM.gap&&o.i<DGM.n){o.ac-=DGM.gap;const i=o.i++;let L=foes(u.x,u.y,lr(rng(u)*1.5));const sd=L.filter(e=>(e.x-u.x)*u.f>-10);/* 몸을 자꾸 뒤집지 않게, 보는 쪽 적이 있으면 그쪽에만 */if(sd.length)L=sd;else if(L.length)turn(L[0]);if(!L.length)continue;const e=L[Math.random()*L.length|0],ms=Math.random()<DGM.ms,sx=(Math.random()-.5)*(ms?70:12)*KU,sy=(ms?(Math.random()-.5)*40:-(6+Math.random()*14))*KU;FX.on('dgfire',u,{k:'m',x:e.x+sx,y:e.y+sy,i,ms});if(ms)continue;later(.05,()=>{if(e.dead)return;strike(e,A,10,u);if(e.dead)return;e.sq=.08;e.kb=(e.kb||0)+(e.k=='b'?.4:2.6)*KU;FX.on('dghit',e,{k:'m'})})}}}
  else if(o.k=='g'){if(o.i<3&&o.t>=DGG.h[o.i]){const i=o.i++,R=lr(rng(u)*DGG.r)>1e8?rng(u)*1.8:rng(u)*DGG.r;let e=dgNear(u,R);if(!e&&ok(o.e))e=o.e;if(e){turn(e);const dx=e.x-u.x,dy=e.y-u.y,D=Math.hypot(dx,dy)||1,A=dA(u)*DGG.a;FX.on('dgfire',u,{k:'g',x:e.x,y:e.y-10*KU,i,R});for(const x of foes(u.x,u.y,R)){const ax=x.x-u.x,ay=x.y-u.y,d=Math.hypot(ax,ay)||1;if(x!=e&&d>26*KU&&(ax*dx+ay*dy)/(d*D)<DGG.cos)continue;const n=1-Math.min(1,d/R)/* 가까울수록 1 */;strike(x,A*(.45+.75*n),10,u);if(x.dead)continue;x.sq=.35;x.kb=(x.kb||0)+(x.k=='b'?5:DGG.kb*(.5+.7*n))*KU;stunE(x,x.k=='b'?.1:.3);FX.on('dghit',x,{k:'g'})}}}}
  else if(o.k=='n'||o.k=='f'){const F=o.k=='f';if(!o.i&&o.t<DGN.go&&!ok(o.e)){const n=F?flAim(u):oxSpot(u,2);if(n)o.e=n}if(!o.i&&o.t>=DGN.go){o.i=1;const e=o.e,rt=PR(e),v=EN[e.k].v*(e.ice>0?e.ik:1)*(PR(e).SPD||1),q=ok(e)&&!e.atS&&!(e.stn>0)?at(rt,Math.min(LR(e)-20*KU,e.d+v*(DGN.fl+DGN.rl)*.8)):[e.x,e.y],x=q[0],y=q[1];u.f=x<u.x?-1:1;FX.on('dgthrow',u,{x,y,fl:DGN.fl,rl:DGN.rl,F});if(F){const A=dA(u)*DGF.a;later(DGN.fl+DGN.rl,()=>{const R=DGF.r*KU*ulSz(10);FX.on('dgflash',{x,y},{R});for(const z of foes(x,y,R)){const bs=z.k=='b'&&!z.mini;strike(z,A,10,u);if(z.dead)continue;z.bln=z.blM=bs?DGF.bt:DGF.t;z.sq=.2;FX.on('blind',z)}});if(o.t>=o.m)u.dg=null;continue}const A=dA(u)*DGN.a;later(DGN.fl+DGN.rl,()=>{const R=DGN.r*KU*ulSz(10);FX.on('dgboom',{x,y},{R});for(const z of foes(x,y,R)){const bs=z.k=='b'&&!z.mini,n=1-Math.min(1,Math.hypot(z.x-x,z.y-y)/R);strike(z,A*(.7+.5*n),10,u);if(z.dead)continue;z.up=bs?.15:.5;z.sq=.3;stunE(z,bs?.2:.7);z.kb=(z.kb||0)+(bs?6:30+26*n)*KU}})}}
  if(o.t>=o.m)u.dg=null}}
/* ───── 소: 기세(둘레 지신 공격력), 하늘 망치, 황금 망치, 망치 돌리기 ───── */
const OXA={v:.15,r:1.9}/* 자리에 있으면 둘레 지신 공격력 +15%, 사거리의 몇 배까지 */,HMS={hit:.92,end:1.3,r:46,a:1.1,t:2,bt:.8}/* 하늘 망치: 떨어지는 순간 / 끝 / 넓이 / 힘 / 짜부된 시간(보스) */,HMG={hit:.95,end:1.35,r:42,a:1.6}/* 황금 망치 */,HSP={rd:.25,in:.4,sp:4.9/* 도는 시간 */,up:2.1/* 빨라지는 데 */,dn:1.4/* 천천히 멈추는 데 */,go:1.15,wk:44/* 길을 따라 떠도는 거리 */,bk:.36,r:58,a:.14,z:1.8,T:1.7,p:.2,pv:.3,kb:13/* 안 날아간 적이 밀리는 거리 */}/* p + pv×빠르기: 휘두를 때마다 날아갈 확률 (둘레에 있던 적의 절반쯤 날아감) *//* 망치 돌리기: 뛰어들기 / 도는 시간 / 이때부터 날려 버림 / 복귀 / 넓이 / 스칠 때 힘 / 날릴 때 힘 */;
const oxNear=(a,u)=>Math.hypot(a.x-u.x,a.y-u.y)<rng(a)*OXA.r,oxAura=u=>S.units.some(a=>a.t==1&&a.on&&a!=u&&oxNear(a,u))?OXA.v:0;
const oxSpot=(u,k)=>{/* 적이 가장 많이 몰린 곳 */const L=foes(u.x,u.y,lr(rng(u)*k));let b=null,m=0;for(const e of L){let n=0;for(const x of L)if(Math.hypot(x.x-e.x,x.y-e.y)<50*KU)n+=x.k=='b'?3:x.k=='s'?1.5:1;if(n>m){m=n;b=e}}return b};
const CLV={hit:.5,end:.85,bk:270,fw:46,sp:620/* 갈라지는 빠르기 */,t:4.5/* 틈이 남는 시간 */,a:1.25,tk:.09,sl:.45,w:20};
function cleave(u){/* 땅 가르기: 내려찍으면 발밑에서 금이 길로 달려가, 길을 따라 뒤쪽으로 쫙 갈라진다 */const e=oxSpot(u,2.4);if(!e)return 0;u.ox={k:'c',t:0,e,x:e.x,y:e.y,m:CLV.end};u.f=e.x<u.x?-1:1;u.hold=CLV.end+.05;u.an=u.ad=.01;FX.on('oxup',u,{k:'c'});return 1}
function cleaveGo(u,o){const e=o.e,rt=PR(e);let ds=e.tw?nearD(rt,o.x,o.y):e.d;for(const x of foes(o.x,o.y,70*KU))if(PR(x)===rt&&x.d>ds)ds=x.d;ds=Math.min(LR(e)-20*KU,ds+CLV.fw);const d1=Math.max(rt.on*KU,ds-CLV.bk*ulSz(1)),q=at(rt,ds),L0=Math.hypot(q[0]-u.x,q[1]-u.y),pts=[];for(let d=ds;d>=d1;d-=7){const p=at(rt,d);pts.push([p[0],p[1],(L0+ds-d)/CLV.sp])}
 const f={rt,ds,d1,L0,x0:u.x+u.f*14*KU,y0:u.y+3,qx:q[0],qy:q[1],t:0,m:(L0+ds-d1)/CLV.sp+CLV.t,a:dA(u)*CLV.a,hit:new Set(),tk:0,pts,u};(B.clv||(B.clv=[])).push(f);FX.on('cleave',u,f)}
function clvStep(dt){for(const e of B.es)if(e.clv>0)e.clv-=dt;if(!B.clv)return;for(const f of B.clv){f.t+=dt;f.tk-=dt;const front=f.ds-(f.t*CLV.sp-f.L0)/* 지금 갈라진 끝 */,tk=f.tk<=0;if(tk)f.tk=.5;for(const e of[...B.es]){if(e.dead||e.tw||e.inv>0||PR(e)!==f.rt||e.d>f.ds+8||e.d<f.d1-6||e.d<front)continue;const bs=e.k=='b'&&!e.mini;if(!f.hit.has(e)&&f.t<(f.L0+f.ds-f.d1)/CLV.sp+.15){f.hit.add(e);strike(e,f.a,1,f.u);if(e.dead)continue;e.up=bs?.2:.45;stunE(e,bs?.2:.55);e.sq=.3;FX.on('clvhit',e);continue}
   e.clv=.2;if(!(e.stn>0)){const k=bs?.75:CLV.sl;e.ik=e.ice>.2&&e.ik<k&&e.ik>0?e.ik:k;e.ice=Math.max(e.ice||0,.15)}if(tk)strike(e,f.a*CLV.tk,1,f.u)}}B.clv=B.clv.filter(f=>f.t<f.m);if(!B.clv.length)B.clv=null}
const HMQ={hit:1.05,end:1.55,r:48,a:.7}/* 지진: 큰 쇠망치 한 방 */,MOL={h:[.62,1.12,1.74]/* 내려치는 때 */,dl:[.34,.34,.46]/* 망치가 나타나 내려치기까지 */,a:[.8,.8,1.5],end:2.1,t:3,bt:1.4/* 박혀 있는 시간 (보스) */,pop:.66/* 튀어 오르는 시간 */,pa:.5};
const oxFront=(u,rt)=>{/* 소 앞자리: 소의 위·아래·왼쪽·오른쪽에 바로 붙은 길 한가운데. 여럿이면 수호물에서 가장 먼(길을 따라 재서) 곳. 없으면 가장 가까운 길 */const C=[],T=9*KU;let on=null;for(let d=rt.on*KU+8*KU;d<rt.LEN*KU-ST_GAP*KU;d+=3*KU){const q=at(rt,d),x=q[0]-u.x,y=q[1]-u.y,ax=Math.abs(x)<=T,ay=Math.abs(y)<=T;if(ax==ay){on=null;continue}const o=Math.min(Math.abs(x),Math.abs(y)),D=Math.max(Math.abs(x),Math.abs(y));if(!on||on.v!=ax){on={v:ax,o,D,d,q};C.push(on)}else if(o<on.o){on.o=o;on.D=D;on.d=d;on.q=q}}
 const m=Math.min(...C.map(c=>c.D));if(!C.length||m>90*KU){const q=at(rt,nearD(rt,u.x,u.y));return[q[0],q[1]]}const b=C.filter(c=>c.D<=m+15*KU).sort((a,b)=>a.d-b.d)[0];return[b.q[0],b.q[1]]};
function quake(u){/* 지진: 큰 쇠망치를 불러내 소 앞 길 한가운데를 내려친다. 거기서 땅이 양쪽으로 갈라져 길을 따라 퍼진다 */const e=oxSpot(u,2.4)||foes(u.x,u.y,1e9).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y))[0];if(!e)return 0;const p=oxFront(u,PR(e));u.f=(Math.abs(p[0]-u.x)>12*KU?p[0]:e.x)<u.x?-1:1;u.ox={k:'q',t:0,e,x:p[0],y:p[1],m:HMQ.end};u.hold=HMQ.end+.05;u.an=u.ad=.01;FX.on('oxup',u,{k:'q'});return 1}
const moleAim=u=>strongOf(u,rng(u)*2.4);
function mole(u){/* 두더지 잡기: 체력이 가장 많은 적 하나를 망치로 세 번 내려쳐, 칠 때마다 한 단씩 땅에 박는다. 한동안 박혀 있다가 튀어 오른다 */const e=moleAim(u);if(!e)return 0;u.ox={k:'m',t:0,n:0,w:0,e,x:e.x,y:e.y,m:MOL.end};u.f=e.x<u.x?-1:1;u.hold=MOL.end+.05;u.an=u.ad=.01;mkHold(e,MOL.h[0]+.1);FX.on('oxup',u,{k:'m'});return 1}
function moleStep(u,o){const ok=e=>!e.dead&&!e.tw;
 if(o.w<3&&o.t>=MOL.h[o.w]-MOL.dl[o.w]){if(!ok(o.e)){const n=moleAim(u);if(n)o.e=n}/* 치는 사이 쓰러지면 다음으로 센 적 */if(ok(o.e)){u.f=o.e.x<u.x?-1:1;mkHold(o.e,MOL.dl[o.w]+.1);FX.on('molup',o.e,{f:u.f,i:o.w})}o.w++}
 if(o.n<3&&o.t>=MOL.h[o.n]){const i=o.n++,e=o.e;if(!ok(e))return;FX.on('molhit',e,{i});strike(e,dA(u)*MOL.a[i],1,u);if(e.dead)return;const b=e.k=='b'&&!e.mini,last=i==2,t=last?(b?MOL.bt:MOL.t):.9;e.burP=e.bur>0?e.burL:0;e.burL=Math.min(3,e.burP+1);e.burS=0;e.bur=t;e.burU=u;stunE(e,t+.05)}}
function burStep(dt){for(const e of B.es){if(e.bur>0){e.bur-=dt;e.burS=(e.burS||0)+dt;if(e.tw){e.bur=0;continue}if(e.bur<=0){/* 뽕! 튀어 오른다 */e.popT=MOL.pop;stunE(e,MOL.pop+.35);e.popD=e.burL;e.burL=0;FX.on('molpop',e)}}
  if(e.popT>0){e.popT-=dt;if(e.popT<=0&&!e.tw){FX.on('tland',e);if(e.popD>=3)strike(e,dA(e.burU)*MOL.pa,1,e.burU)}}}}
const FRG={h:[.62,1.2,1.88],end:2.3,fly:.32/* 쇳불이 날아가는 시간 */,v:.5/* 공격력 +50% */,t:10/* 이만큼 유지 */};
function smith(u){/* 대장간: 모루를 세 번 두드려, 둘레에서 공격력이 가장 높은 지신의 무기를 달군다. 둘레에 없으면 자리에 있는 지신 중에서, 혼자면 자기 무기 */const all=placed().filter(a=>a!=u),L=all.filter(a=>oxNear(u,a)),pw=a=>power(a)/TY[a.t].cd/(a.fg>0?1+FRG.v:1),best=(L.length?L:all).sort((a,b)=>pw(b)-pw(a))[0]||u;
 u.ox={k:'f',t:0,n:0,a:best,m:FRG.end};u.f=best.x<u.x?-1:1;u.hold=FRG.end+.05;u.an=u.ad=.01;FX.on('oxup',u,{k:'f'});return 1}
function forgeStep(u,o){while(o.n<3&&o.t>=FRG.h[o.n]){const i=o.n++;FX.on('anvhit',u,{i,a:o.a});if(i==2){const a=o.a;later(FRG.fly,()=>{if(!a.on)return;a.fg=FRG.t;FX.on('fgon',a)})}}}
function skyham(u){const e=oxSpot(u,2.2);if(!e)return 0;u.ox={k:'s',t:0,e,x:e.x,y:e.y,m:HMS.end};u.f=e.x<u.x?-1:1;u.hold=HMS.end+.05;u.an=u.ad=.01;FX.on('oxup',u,{k:'s'});return 1}
function goldham(u){const e=oxSpot(u,2.2);if(!e)return 0;u.ox={k:'g',t:0,e,x:e.x,y:e.y,m:HMG.end};u.f=e.x<u.x?-1:1;u.hold=HMG.end+.05;u.an=u.ad=.01;FX.on('oxup',u,{k:'g'});return 1}
function hamspin(u){const e=oxSpot(u,2.6);if(!e)return 0;const m=HSP.rd+HSP.in+HSP.sp+HSP.bk;u.ox={k:'w',t:0,e,x0:u.x,y0:u.y,x:u.x,y:u.y,h:0,an:0,tk:0,m,tx:e.x,ty:e.y};u.f=e.x<u.x?-1:1;u.hold=m+.05;u.an=u.ad=.01;FX.on('oxup',u,{k:'w'});return 1}
const oxHon=(e,k)=>{/* 황금 망치에 맞은 적이 혼불을 조금 내뱉는다 */if(S.m.mode=='boss'||S.m.map==0&&MS().st<=2)return;const n=Math.max(1,Math.round(idleG(e)*k));if(!HR)S.gold+=n;FX.on('honspit',e,{n})};
function outThrow(e,dir){/* 맵 밖으로 날아갔다가 처음 나오는 곳에서 다시 걸어온다 */twSet(e,Math.min(e.d,PR(e).on*KU-70),e.x,e.y,HSP.T,0);e.tw.sky=1;e.tw.out=dir;e.tw.vy=-(120+Math.random()*420)*KU;e.kb=0;e.kf=0}
function oxStep(dt){for(const u of S.units)if(u.fg>0&&(u.fg-=dt)<=0){u.fg=0;FX.on('fgoff',u)}clvStep(dt);burStep(dt);for(const e of B.es)if(e.flt>0)e.flt-=dt;for(const u of S.units){const o=u.ox;if(!o)continue;const t0=o.t;o.t+=dt;const e=o.e;u.hold=Math.max(u.hold||0,o.m-o.t+.05);
  if(o.k=='c'){if(!o.hit&&o.t>=CLV.hit){o.hit=1;cleaveGo(u,o)}if(o.t>=o.m)u.ox=null;continue}
  if(o.k=='f'){forgeStep(u,o);if(o.t>=o.m)u.ox=null;continue}
  if(o.k=='m'){moleStep(u,o);if(o.t>=o.m)u.ox=null;continue}
  if(o.k!='w'){const C=o.k=='s'?HMS:o.k=='q'?HMQ:HMG,lk=C.hit-(o.k=='s'?.36:.3);if(o.k!='q'&&o.t<lk&&!e.dead&&!e.tw){o.x=e.x;o.y=e.y}/* 떨어지기 시작할 때 자리가 정해진다 */
    if(t0<lk&&o.t>=lk)FX.on('hamgo',u,{k:o.k,x:o.x,y:o.y});
    if(!o.hit&&o.t>=C.hit){o.hit=1;const A=dA(u)*C.a,L=foes(o.x,o.y,C.r*KU*ulSz(1));FX.on('hamhit',{x:o.x,y:o.y,t:1,f:u.f},{k:o.k,n:L.length});for(const x of L){const bs=x.k=='b'&&!x.mini;strike(x,A,1,u);if(o.k=='g')oxHon(x,bs?3:.5);if(x.dead||o.k=='q')continue;if(o.k=='s'){const w=bs?HMS.bt:HMS.t;x.flt=x.fltM=w;stunE(x,w)}else{stunE(x,bs?.2:.5);x.sq=.4}}if(o.k=='q')quakeGo(u,o)}
    if(o.t>=o.m)u.ox=null;continue}
  const t=o.t-HSP.rd;if(t<0)continue;if(t<HSP.in){if(!e.dead&&!e.tw){o.tx=e.x;o.ty=e.y}const v=t/HSP.in,q=v*v*(3-2*v);o.x=o.x0+(o.tx-o.x0)*q;o.y=o.y0+(o.ty-o.y0)*q;o.h=Math.sin(Math.PI*v)*56;continue}
  const a=t-HSP.in;if(!o.ld){o.ld=1;o.h=0;o.x=o.tx;o.y=o.ty;o.rt=PR(e);o.d0=e.tw?nearD(o.rt,o.x,o.y):e.d;FX.on('oxland',u,{x:o.x,y:o.y})}
  if(a<HSP.sp){{/* 토끼 회오리처럼 길을 따라 앞뒤로 슬슬 떠돈다 (빨라질수록 크게) */const k=Math.min(1,a/1.2),p=at(o.rt,Math.max(o.rt.on*KU+20,Math.min(LR(e)-30*KU,o.d0+(Math.sin(a*2.1)*.8+Math.sin(a*4.7)*.25)*k*HSP.wk*KU)));o.x+=(p[0]-o.x)*Math.min(1,dt*9);o.y+=(p[1]-o.y)*Math.min(1,dt*9)}const lf=HSP.sp-a,v=lf<HSP.dn?Math.pow(lf/HSP.dn,1.3):Math.min(1,a/HSP.up),w=lf<HSP.dn?1.2+28.8*v:4+26*v*v/* 점점 빨라졌다가, 끝에는 천천히 멈춘다 */,p0=o.an;o.an+=w*dt;o.v=v;const turn=Math.floor(o.an/Math.PI)>Math.floor(p0/Math.PI);if(turn)FX.on('oxturn',u,{v});
    if(turn){const A=dA(u),sd=Math.cos(o.an)<0?-1:1;let fl=0;for(const x of foes(o.x,o.y,HSP.r*KU*ulSz(1)).sort((p,q)=>Math.abs(p.x-o.x)-Math.abs(q.x-o.x))){const bs=x.k=='b'&&!x.mini;if(a>=HSP.go&&v>.25&&!bs){/* 한 번 휘두를 때마다 확률로 날려 버린다 */if(fl>=3||Math.random()>=HSP.p+HSP.pv*v){/* 못 날리면 얻어맞고 길 뒤로 밀쳐진다 */strike(x,A*HSP.a*1.5,1,u);if(!x.dead){x.sq=.25;stunE(x,.2);x.kb=(x.kb||0)+HSP.kb*KU;FX.on('oxpush',x)}continue}fl++;const dir=(x.x<o.x?-1:1)==sd||Math.abs(x.x-o.x)<12*KU?sd:-sd;strike(x,A*HSP.z,1,u);FX.on('oxfling',x,{dir});if(!x.dead)outThrow(x,dir)}else if(turn){strike(x,A*HSP.a*(bs?2:1),1,u);if(x.dead)continue;x.sq=.15;if(bs)x.kb=(x.kb||0)+2*KU;else stunE(x,.35)}}}}
  else{if(!o.bk){o.bk=1;o.x1=o.x;o.y1=o.y;FX.on('mkback',u)}const v=Math.min(1,(a-HSP.sp)/HSP.bk),q=v*v*(3-2*v);o.x=o.x1+(o.x0-o.x1)*q;o.y=o.y1+(o.y0-o.y1)*q;o.h=Math.sin(Math.PI*v)*46}
  if(o.t>=o.m)u.ox=null}}
const YS={n:36,gap:.035,w:.55,fl:.15}/* 연사: 발 수 / 간격 / 시전 자세로 기 모으는 시간 / 화살 나는 시간 */;
function yeonsa(u){/* 토끼 연사: 활을 당겨(0.3초) 한 적에게 화살 다섯 발을 0.13초 간격으로 쏜다. 과녁이 쓰러지면 다음 적. 한 발마다 바람 표식(기본) → 다섯 발이 다 맞으면 돌풍 */let e=ultAim(u)||frontOf(u,rng(u)*1.3);if(!e)return 0;const YN=YS.n+upv(3,'ys')+8*mlv(3),A=dA(u)*.42*5/YS.n/* 다섯 발 몫을 많은 화살로 나눔 (강화로 늘어난 화살은 덤) */,tot=YS.w+YN*YS.gap+.25;u.f=e.x<u.x?-1:1;u.hold=tot;u.an=u.ad=tot;FX.on('yeonsa',u,{W:YS.w,n:YN,gap:YS.gap});
 for(let i=0;i<YN;i++)later(YS.w+i*YS.gap,()=>{if(!e||e.dead||!onP(e))e=frontOf(u,rng(u)*1.4);if(!e)return;const t=e;u.f=t.x<u.x?-1:1;FX.on('yshot',u,{x:t.x,y:t.y,fl:YS.fl,i});later(YS.fl,()=>{if(t.dead)return;strike(t,A,3,u);if(t.dead){if(upv(3,'ye')&&(u.yeN||0)<5){u.yeN=(u.yeN||0)+1;u.yeC=(u.yeC||0)+1}/* 바람의 눈 */return}const yw=upv(3,'yw');t.kb=(t.kb||0)+(t.k=='b'?.4:yw?9:2.5);t.sq=.12;if(yw&&t.k!='b'&&Math.random()<.25)FX.on('wpush',t)/* 바람 연사 */})});u.yeN=0;const e0=e;later(tot,()=>{if(!B)return;if(upv(3,'ys2')&&e0){const cx=e0.x,cy=e0.y;FX.on('gust',{x:cx,y:cy,k:'n'});for(const x of foes(cx,cy,60*KU)){hurt(x,dA(u)*.6);if(x.k!='b')x.kb=(x.kb||0)+40}}/* 폭풍 연사 */if(u.yeC){u.uc=Math.max(0,(u.uc||0)-u.yeC);u.yeC=0}/* 바람의 눈 */});return 1}
const PC={w:.9,len:2.4,wd:14}/* 관통 화살: 기 모으는 시간 / 사거리 배수 / 화살 굵기(맞는 폭) */;
function pierce(u){/* 토끼 관통 화살: 적이 가장 많이 한 줄로 서는 쪽을 골라 0.9초 기를 모았다가(사용자 그림: 활을 끝까지 당김) 굵은 화살 한 발. 줄 위 적을 모두 꿰뚫고(가까운 순서로) 바람 표식 2개, 살짝 밀린다 */const R=rng(u)*1.5,L=foes(u.x,u.y,lr(R));if(!L.length)return 0;
 const D=R*PC.len,hitOn=(e,ux,uy)=>{const px=e.x-u.x,py=e.y-u.y,t=px*ux+py*uy;return t>=0&&t<=D&&Math.abs(px*uy-py*ux)<PC.wd*KU+EN[e.k].r*.4?t:-1};let best=null,bs=-1;
 for(const c of L){const dx=c.x-u.x,dy=c.y-u.y,m=Math.hypot(dx,dy)||1,ux=dx/m,uy=dy/m;let s=0;for(const e of B.es){if(e.dead||!onP(e))continue;if(hitOn(e,ux,uy)>=0)s+=e.k=='b'?3:1}if(s>bs){bs=s;best=[ux,uy]}}
 const[ux,uy]=best,A=dA(u)*1.1;u.f=ux<0?-1:1;u.hold=PC.w+.35;u.an=u.ad=PC.w+.5;FX.on('pcharge',u,{W:PC.w,ux,uy});
 later(PC.w,()=>{FX.on('pshot',u,{ux,uy,D});for(const e of B.es){if(e.dead||!onP(e))continue;const t=hitOn(e,ux,uy);if(t<0)continue;later(t/(1100*KU),()=>{if(e.dead)return;strike(e,A,3,u);wmAdd(e,1,A*.5)/* 표식 하나 더 (모두 2개) */;if(!e.dead){e.kb=(e.kb||0)+(e.k=='b'?3:12);e.sq=.25;FX.on('phit',e)}})}});return 1}
const WTP={n:3,spd:800,w:.15,plant:.07,life:14,r:14}/* 바람 덫: 개수 / 앉은 채 달리는 빠르기 / 시전 / 덫 놓는 시간 / 덫이 남는 시간 / 밟는 범위 */;
function wtrap(u){/* 토끼 바람 덫: 시전 핑 → 앉은 자세로 사거리 안 길 위 몇 곳(적이 곧 지나갈 자리)을 휙휙 돌며 덫을 놓고 → 제자리로 돌아온다. 덫을 밟은 적은 센 바람이 터져 길 뒤로 날아가 쓰러진다 */
 /* 덫 자리: 적이 오기 전에 미리 깐다. 다가오는 적들의 길에서 그 적보다 앞쪽(90~330)으로, 둘레(50)에 적이 하나도 없고, 토끼 사거리(×1.6) 안이며, 다른 덫과 떨어진 곳. 적 가까이·적 뒤는 안 된다 */
 const R=rng(u)*2,L=B.es.filter(e=>onP(e)&&Math.hypot(e.x-u.x,e.y-u.y)<R*1.3).sort((a,b)=>b.d/LR(b)-a.d/LR(a));if(!L.length)return 0;const S=[],far=(p,m)=>!S.some(s=>Math.hypot(s.x-p[0],s.y-p[1])<m),clear=p=>!B.es.some(e=>!e.dead&&Math.hypot(e.x-p[0],e.y-p[1])<50*KU);
 for(const off of[170,210,250,290,330,370,410])for(const e of L){if(S.length>=WTP.n+upv(3,'wtn'))break;const rt=PR(e),d=clampD(rt,e.d+off*KU);if(d<=e.d+60*KU)continue/* 길 끝에 막혀 적 바로 앞이면 안 됨 */;const p=at(rt,d);if(Math.hypot(p[0]-u.x,p[1]-u.y)>R||!clear(p)||!far(p,40))continue;S.push({rt,d,x:p[0],y:p[1]})}
 if(!S.length)return 0;
 let t=WTP.w,px=u.x,py=u.y;const seq=[];for(const s of S){const tr=Math.max(.07,Math.hypot(s.x-px,s.y-py)/WTP.spd);seq.push({x0:px,y0:py,x1:s.x,y1:s.y,t0:t,t1:t+tr,pl:1});t+=tr+WTP.plant;px=s.x;py=s.y}
 const tb=Math.max(.08,Math.hypot(u.x-px,u.y-py)/WTP.spd);seq.push({x0:px,y0:py,x1:u.x,y1:u.y,t0:t,t1:t+tb});t+=tb;
 u.hold=t+.05;u.an=u.ad=u.hold;u.f=S[0].x<u.x?-1:1;const A=dA(u)*.7;FX.on('wtrap',u,{seq,tot:t,W:WTP.w});
 seq.forEach((q,i)=>{if(!q.pl)return;const s=S[i];later(q.t1+.04,()=>{if(!B)return;zone({k:'wtrap',rt:s.rt,d:s.d,r:WTP.r,t:WTP.life,a:A});FX.on('wtplant',{x:s.x,y:s.y})})});return 1}
function wtBlow(e,z){/* 바람 덫이 터짐: 밟은 적 한 마리만 센 바람에 높이 솟구쳐 큰 포물선으로 길 뒤로 날아가 쓰러진다(회오리와 같은 눕기·멈춤), 바람 표식 2개. 보스는 살짝 밀리고 잠깐 멈춤 */FX.on('wtblow',{x:z.x,y:z.y});const t=e;strike(t,z.a,-1);const fly=x=>{if(x.dead)return;if(x.k=='b'){x.kb=(x.kb||0)+14*KU;stunE(x,.5);return}const L=LR(x),k=(.1+Math.random()*.1)*L;x.aD0=x.d;x.aD1=clampD(PR(x),x.d-k);x.twS=Math.random()<.5?-1:1;x.air=x.airM=WTA;x.airG=1/* 땅에서 솟구침 */;stunE(x,WTA+TORG+.45)};if(upv(3,'wtg'))for(const x of near(t,80*KU,6)){if(x.k=='b'||x.air>0||PR(x)!==PR(t))continue;x.d=t.d+(Math.random()-.5)*14*KU;strike(x,z.a*.6,-1);fly(x)}/* 끌어모으는 덫 */fly(t)}
const WTA=1.0/* 바람 덫에 날아가는 시간 (회오리보다 길고 높게) */;
const WGV={w:.6,dur:6,gap:95,cd:.5}/* 바람 장벽: 시전 / 지속 / 수호물에서 막는 거리(길 위) / 같은 적을 다시 때리는 간격 */;
function wguard(u){/* 토끼 바람 장벽(수비): 시전 자세로 바람을 모았다가 → 수호물 둘레에 큰 회오리 셋이 솟아 6초 동안 빙빙 돈다. 그동안 수호물 가까이(길 위 95 안)로 오는 적은 밀려나고, 0.5초마다 작은 피해 + 바람 표식 */if(!B.es.some(onP))return 0;u.hold=WGV.w+.1;u.an=u.ad=WGV.w+.4;FX.on('tcast',u,{W:WGV.w});later(WGV.w,()=>{if(!B)return;const D=WGV.dur+upv(3,'wgt');B.wg={t:D,m:D,a:dA(u)*.12};FX.on('wguard',{t:D})});return 1}
function wgStep(dt){if(!B||!B.wg)return;const g=B.wg;g.t-=dt;if(g.t<=0){B.wg=null;FX.on('wgend',{});return}
 for(const e of B.es){if(e.dead||!onP(e))continue;if(e.wgc>0)e.wgc-=dt;const lim=LR(e)-ST_GAP*KU-WGV.gap*KU;if(e.d<=lim)continue;e.d=lim;e.atS=0;e.kb=(e.kb||0)+(e.k=='b'?6:20)*KU;e.sq=.2;if(!(e.wgc>0)){e.wgc=WGV.cd;strike(e,g.a,-1);FX.on('wgpush',e);if(upv(3,'wgf')&&e.k!='b'&&!(e.air>0)&&Math.random()<.15){const L=LR(e),k=(.12+Math.random()*.1)*L;e.aD0=e.d;e.aD1=clampD(PR(e),e.d-k);e.twS=Math.random()<.5?-1:1;e.air=e.airM=WTA;e.airG=1;stunE(e,WTA+TORG+.45)}/* 날려 버리는 장벽 */}}}
// ───── 이야기 연출: 지신 합류, 연출 일격 ─────
function storyJoin(t){/* 지신이 이야기 속에서 합류: 만난 지신에 넣고, 고른 목록에 넣고(자리가 꽉 찼으면 한 칸 늘림) 바로 판에 세운다 */if(S.m.got&&!S.m.got.includes(t))S.m.got.push(t);const p=S.m.pick;if(!p.includes(t)){if(p.length>=shCap())MS().cap=shCap()+1;p.push(t)}let u=S.units.find(x=>x.t==t&&x.on);if(!u){if(!S.units.find(x=>x.t==t))mk(t,0,0);seat();u=S.units.find(x=>x.t==t&&x.on)}return u||null}
function storyHit(near,fb,fn){/* 연출 일격: 산신령 가까이 온 적(길 55% 넘게)만, 졸개는 최대 체력×fn, 보스는 ×fb 만큼 */if(!B)return;for(const e of B.es){if(e.dead||!onP(e))continue;if(near&&e.d<LR(e)*.55)continue;hurt(e,e.mx*(e.k=='b'?fb:fn)/(1-EN[e.k].def))}}
function rain(u){const Q=P();let e0=null,m=1e9;const ad=u.raD;u.raD=null;if(ad!=null){/* 손으로 겨눈 곳 */const p=at(Q,ad);e0={d:ad,x:p[0]}}else for(const e of B.es){if(e.dead||e.inv>0)continue;const d=Math.hypot(e.x-u.ux,e.y-u.uy);if(d<m){m=d;e0=e}}const d=e0?e0.d:0,n=Math.round(RAIN_T/RAIN_GAP);if(e0)u.f=e0.x<u.x?-1:1/* 화살비 쏠 쪽을 본다 */;u.hold=Math.max(u.hold||0,1.3);u.an=u.ad=1.3/* 자세 잡는 동안 기본 공격 안 함 */;(B.arw||(B.arw=[])).push({ux:u.x,w:RAIN_W,d0:Math.max(0,d-RAIN_B*(1+.3*upv(3,'rr')+.35*mlv(3))),d1:d+RAIN_F*(1+.3*upv(3,'rr')+.35*mlv(3))/* 넓은 화살비 */,t:RAIN_T,tk:0,a:power(u)/TY[u.t].cd*UL[3].k*2.5*stat(u.t).p*2.2/n,Q});FX.on('rain',u)}
function rainStep(dt){if(!B.arw||!B.arw.length)return;for(const s of B.arw){if(s.w>0){s.w-=dt;continue}s.t-=dt;s.tk-=dt;while(s.tk<=0&&s.t>0){s.tk+=RAIN_GAP;const L=B.es.filter(e=>!e.dead&&e.d>=s.d0&&e.d<=s.d1&&e.d>=PR(e).on*KU-10),aim=L.length&&Math.random()<.6?L[Math.random()*L.length|0]:null,dd=aim?aim.d:s.d0+Math.random()*(s.d1-s.d0),p=at(s.Q,dd),x=p[0]+(Math.random()-.5)*26,y=p[1]+(Math.random()-.5)*14;FX.on('arrowfall',{x,y,ux:s.ux});for(const e of B.es)if(!e.dead&&Math.hypot(e.x-x,e.y-y)<EN[e.k].r*.5+12){strike(e,s.a,3);if(upv(3,'rw'))wmAdd(e,1,s.a)/* 바람비 */}}}B.arw=B.arw.filter(s=>s.t>0)}
// 돼지 필살기 대지 강타: 적이 몰린 곳으로 뛰어올라 내려찍고, 주변 적을 밀쳐 낸다
const LP_UP=.45,LP_STAY=.18,LP_BACK=.45,LP_R=72,LP_N=3;
function lpPts(u){const L=B.es.filter(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU-10),pts=[];for(let k=0;k<LP_N;k++){let b=null,bs=-1;for(const c of L){if(pts.some(p=>Math.hypot(p[0]-c.x,p[1]-c.y)<LP_R*.9))continue;let s=0;for(const e of L)if(Math.hypot(e.x-c.x,e.y-c.y)<LP_R)s+=e.k=='b'?4:e.k=='s'?2:1;if(s>bs){bs=s;b=c}}if(!b){const p=pts.length?pts[pts.length-1]:[u.ux,u.uy];pts.push([p[0]+(Math.random()-.5)*60,p[1]+(Math.random()-.5)*30])}else pts.push([b.x,b.y])}
 if(Math.hypot(pts[0][0]-u.ux,pts[0][1]-u.uy)>1)pts.sort((a,b)=>Math.hypot(a[0]-u.x,a[1]-u.y)-Math.hypot(b[0]-u.x,b[1]-u.y));return pts}
// 호랑이 포효: 음파 세 번. 첫 음파에 맞은 적은 확률로 기절
const RO_W=[.45,1.02,1.2],RO_T=1.6/* 첫 울부짖음(0~0.9초)에 기를 모으고, 두 번째 울부짖음(1초쯤)에 한 번 타격 */,RO_ST={b:[.15,.8],s:[.35,1.4],n:[.5,1.8]};
function roar(u){u.hold=RO_T;u.roar={t:0,n:0,R:rng(u)*1.25*ulSz(u.t),a:power(u)/TY[u.t].cd*UL[2].k*2.5*stat(u.t).p*.4};FX.on('roar',u)}
function roarStep(dt){for(const u of S.units){const r=u.roar;if(!r)continue;r.t+=dt;
 while(r.n<RO_W.length&&r.t>=RO_W[r.n]){const st=[];/* 타격은 두 번째 울림에 한 번만 (세 번 몫을 한 번에) */if(r.n==1)for(const e of B.es){if(e.dead)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d>r.R+EN[e.k].r*.5)continue;strike(e,r.a*3,2);e.kb=(e.kb||0)+(e.k=='b'?6:Math.round(42*(1-d/(r.R*1.4))));e.sq=.35;
  {const[p,t]=RO_ST[e.k]||RO_ST.n;if(Math.random()<p){e.stn=Math.max(e.stn||0,t);e.ice=Math.max(e.ice||0,t);e.ik=0;st.push(e)}}}
  r.n++;FX.on('roarw',{x:u.x,y:u.y,R:r.R,n:r.n,st})}
 if(r.t>=RO_T){u.roar=null;u.cd=Math.max(u.cd||0,.5)/* 끝나면 기본 자세로 돌아가 잠깐 쉬었다가 공격 */}}}
function leap(u){const pts=lpPts(u);u.hold=LP_N*(LP_UP+LP_STAY)+LP_BACK;u.leap={P:[[u.x,u.y],...pts],t:0,n:0,a:power(u)/TY[u.t].cd*UL[11].k*2.5*stat(u.t).p*.45};FX.on('leap',u)}
function leapStep(dt){for(const u of S.units){const l=u.leap;if(!l)continue;if(l.n>0)l.P[0]=[u.x,u.y]/* 돌아올 땐 지금 자리로 */;l.t+=dt;const H=LP_UP+LP_STAY;
 while(l.n<LP_N&&l.t>=l.n*H+LP_UP){const p=l.P[l.n+1],big=l.n==LP_N-1,R2=LP_R*(big?1.25:1);for(const e of B.es){if(e.dead)continue;const d=Math.hypot(e.x-p[0],e.y-p[1]);if(d<R2+EN[e.k].r*.5){strike(e,l.a*(big?1.5:1)*(d<R2*.5?1.3:1),11);e.kb=(e.kb||0)+(e.k=='b'?12:Math.round((big?75:50)*(1-d/(R2*1.6))));e.sq=.3;e.ice=Math.max(e.ice||0,.4);e.ik=.2}}l.n++;FX.on('leapland',{tx:p[0],ty:p[1],big,n:l.n},u)}
 if(l.t>=LP_N*H+LP_BACK){u.leap=null;FX.on('leapend',u)}}}
const RUSH_D=240/* 한 번에 달리는 거리 (6칸) */,RUSH_J=.45/* 뛰어 들어가고 나오는 시간 */,RUSH_L=.18/* 내려찍고 달리기까지 */;
function rush(u){/* 멧돼지 돌진: 대지 강타 자세로 길에 뛰어내려, 정해진 거리만 거꾸로 달린 뒤 뛰어서 돌아온다. 적이 가장 많이 걸리는 자리를 고른다 */const L=B.es.filter(e=>!e.dead&&e.d>=PR(e).on*KU-10);let bst=null,bn=-1;
 for(const e of L){const st=e.d+30+EN[e.k].v*(RUSH_J+RUSH_L)*(PR(e).SPD||1);let n=0;for(const o of L)if((o.rt||0)==(e.rt||0)&&o.d<=e.d+18&&o.d>=st-RUSH_D)n+=o.k=='b'?3:1;if(n>bn||n==bn&&e.d>bst.d){bn=n;bst=e}}
 const Rt=PR(bst),d=bst?Math.min(LR(bst)-ST_GAP*KU,bst.d+30+EN[bst.k].v*(RUSH_J+RUSH_L)*(Rt.SPD||1)):LR(null)-ST_GAP*KU,p=at(Rt,d),e0=Math.max(0,d-RUSH_D);u.hold=99;
 u.rush={in:0,jv:0,R:Rt,rt:bst&&bst.rt||0,d,end:e0,v:RUSH_V,pz:0,x:u.x,y:u.y,ax:u.x,ay:u.y,bx:p[0],by:p[1],f:p[0]>=u.x?1:-1,hit:new Set(),a:power(u)/TY[u.t].cd*UL[11].k*2.5*stat(u.t).p*.55};FX.on('rush',u)}
function rushStep(dt){for(const u of S.units){const r=u.rush;if(!r)continue;
 if(r.in!=null||r.out!=null){/* 뛰어 들어가기·돌아오기 */const o=r.out!=null;if(o){r.bx=u.x;r.by=u.y}const t=o?(r.out+=dt):(r.in+=dt),v=Math.min(1,t/RUSH_J);r.jv=v;r.x=r.ax+(r.bx-r.ax)*v;r.y=r.ay+(r.by-r.ay)*v;if(v>=1){if(o){u.rush=null;u.hold=0;FX.on('rushend',u);continue}if(!r.ld){r.ld=1;FX.on('rushland',u)}if(t>=RUSH_J+RUSH_L){r.in=null;const q=at(r.R,Math.max(0,r.d-6));r.f=q[0]<r.x-.1?-1:q[0]>r.x+.1?1:r.f}}continue}
 r.ph=((r.ph||0)+dt/RUSH_STEP)%1;const land=r.ph<r.pp;r.pp=r.ph;if(land)FX.on('stomp',u);if(r.pz>0){r.pz-=dt;continue}const d0=r.d;r.d-=r.v*dt*(r.ph<.62?1.55:.12);const p=at(r.R,Math.max(0,r.d)),dx=p[0]-r.x;if(Math.abs(dx)>.2)r.f=dx<0?-1:1;r.x=p[0];r.y=p[1];
 for(const e of B.es){if(e.dead||r.hit.has(e)||(e.rt||0)!=r.rt&&Math.hypot(e.x-r.x,e.y-r.y)>40)continue;if(e.d<=d0+18&&e.d>=r.d-18){r.hit.add(e);strike(e,r.a,11);e.kb=(e.kb||0)+(e.k=='b'?18:RUSH_KB);e.sq=.25;r.pz=.1;e.ice=Math.max(e.ice||0,.6);e.ik=.15;FX.on('rushhit',e,u)}}
 if(r.d<=r.end){/* 정해진 거리를 다 달렸으면 뛰어서 제자리로 */r.out=0;r.jv=0;r.ax=r.x;r.ay=r.y;r.bx=u.x;r.by=u.y;r.f=u.x>=r.x?1:-1;FX.on('rushout',u)}}}
function storm(u){/* 용 벼락: 천뢰처럼 1.5초 준비(하늘 어두워짐·천천히 떠오름·여의주에 기 모음·터짐) 뒤에 3초 동안 벼락 */const n=Math.round(STORM_T/STORM_GAP),W=1.5;u.hold=W+STORM_T;u.an=0;FX.on('crup',u,{W,L:STORM_T,blue:1})/* 벼락은 파란 기 */;later(W,()=>{FX.on('crburst',u,{blue:1});(B.storm||(B.storm=[])).push({u,t:STORM_T,tk:0,a:power(u)/TY[u.t].cd*UL[4].k*2.5*stat(u.t).p*1.5/n});FX.on('storm',u)})}
function gswStep(dt){/* 땅에 박힌 검(난검 작은 검·천검 큰 검): 시간이 지나면 사라짐 */if(!B.gsw)return;for(const g of B.gsw)g.t-=dt;B.gsw=B.gsw.filter(g=>g.t>0)}
function gswPop(g,A){/* 파검: 땅에 박힌 검이 깨지며 터짐. 작은 검은 둘레 작게, 천검 큰 검은 넓고 세게. 길 막기도 끝난다 */if(!(g.t>0))return;g.t=0;g.ref.gone=1;if(g.zr){g.zr.t=0;for(const e of g.zr.fz||[])if(!e.dead&&e.frz>.05){e.frz=.05;e.stn=Math.min(e.stn,.05)}}const R=(g.big?52:20)*KU,D=A*(g.big?9:1.6);FX.on('gspop',null,{x:g.x,y:g.y,big:g.big});for(const e of foes(g.x,g.y,R)){strike(e,D,7,g.u);if(!e.dead&&e.k!='b'&&g.big){e.kb=(e.kb||0)+12*KU;e.sq=.3}}}
function stormStep(dt){if(!B.storm||!B.storm.length)return;for(const s of B.storm){s.t-=dt;s.tk-=dt;while(s.tk<=0&&s.t>0){s.tk+=STORM_GAP;const R=rng(s.u)*1.35,L=B.es.filter(e=>!e.dead&&e.d>=PR(e).on*KU-10&&Math.hypot(e.x-s.u.x,e.y-s.u.y)<R);if(L.length){const e=L[Math.random()*L.length|0];FX.on('thunder',{x:e.x,y:e.y,hit:1});WALL=1;strike(e,s.a,4);WALL=0;for(const x of B.es)if(x!=e&&!x.dead&&Math.hypot(x.x-e.x,x.y-e.y)<26)strike(x,s.a*.35,4)}else{const a=Math.random()*6.283,d=Math.random()*R;FX.on('thunder',{x:s.u.x+Math.cos(a)*d,y:s.u.y+Math.sin(a)*d*.8,hit:0})}}}B.storm=B.storm.filter(s=>s.t>0)}
function fireRoad(u){const Q=P();let e0=null,m=1e9;for(const e of B.es){if(e.dead||e.inv>0)continue;const d=Math.hypot(e.x-u.ux,e.y-u.uy);if(d<m){m=d;e0=e}}const d=e0?e0.d:0,d0=Math.max(0,d-FIRE_B),d1=d+FIRE_F,pts=[];for(let q=d0;q<=d1;q+=7){const p=at(Q,q);pts.push([p[0],p[1]])}
 const f={d0,d1,dc:d,ic:Math.round((d-d0)/7),sp:.035,t:FIRE_T,m:FIRE_T,a:power(u)/TY[u.t].cd*2.4*2.5*stat(u.t).p*.16,tk:0,pts};(B.fire||(B.fire=[])).push(f);FX.on('fireroad',f)}
// 소 지진: 내리찍은 자리에서 길을 따라 앞뒤로 금이 달려간다. 지나가며 치고, 끝에 여진이 한 번 더
const QK_KB=55/* 양쪽으로 미는 거리 */,QK_B=190/* 한쪽으로 뻗는 길이 */,QK_MX=320/* 노린 적까지는 여기까지 더 뻗는다 */,QK_SP=.042,QK_T=3,QK_AF=2.05;
function quakeGo(u,o){/* 친 자리(소 앞)에서 두 갈래로 갈라져, 가까운 길에 닿으면 길 앞뒤로 달려간다 */const e=o.e,rt=e&&!e.dead?PR(e):P(),z=ulSz(u.t),d=nearD(rt,o.x,o.y),q0=at(rt,d),gp=Math.max(12,Math.min(90,Math.hypot(q0[0]-o.x,q0[1]-o.y)))*KU/* 길까지 거리만큼 벌어지며 닿는다 */,rch=QK_B*z*KU,ed=e&&!e.dead?e.d-d:0,LN=LR(e||{})||1e9;
 const d0=Math.max(0,d-Math.max(rch,Math.min(QK_MX*KU,-ed+20))),d1=Math.min(LN,d+Math.max(rch,Math.min(QK_MX*KU,ed+20))),arm=s=>{const A=[],D=s<0?d-d0:d1-d,g=Math.min(gp,D),p=at(rt,d+s*g),L=Math.hypot(p[0]-o.x,p[1]-o.y),n=Math.max(1,Math.round(L/7));for(let i=1;i<=n;i++)A.push([o.x+(p[0]-o.x)*i/n,o.y+(p[1]-o.y)*i/n]);for(let q=g+7;q<=D;q+=7){const t=at(rt,d+s*q);A.push([t[0],t[1]])}return A},bk=arm(-1),pts=[...bk.reverse(),[o.x,o.y],...arm(1)];
 const f={d0,d1,dc:d,ic:bk.length,sp:QK_SP,t:0,m:QK_T,af:0,a0:QK_AF,hit:new Set(),a:power(u)/TY[u.t].cd*UL[1].k*2.5*stat(u.t).p,pts};(B.qk||(B.qk=[])).push(f);FX.on('quake',f)}
function quakeStep(dt){if(!B.qk||!B.qk.length)return;for(const f of B.qk){f.t+=dt;const lit=f.t/f.sp*7;
 for(const e of B.es){if(e.dead||f.hit.has(e)||e.d<f.d0||e.d>f.d1||Math.abs(e.d-f.dc)>lit)continue;f.hit.add(e);strike(e,f.a*.55,1);e.sq=.35;stunE(e,e.k=='b'?.4:1.1);/* 솟구친 땅에 떠올랐다 넘어지고, 뒤에 있던 적은 뒤로 밀린다 */const b=e.k=='b';e.up=b?.25:.45;/* 갈라지는 방향대로 민다: 친 자리보다 뒤에 있으면 뒤로, 앞에 있으면 앞(수호물 쪽)으로. 수호물에 바로 닿게는 안 민다 */const w=b?10:QK_KB;if(e.d<f.dc)e.kb=(e.kb||0)+w;else if(!e.atS)e.kf=Math.max(e.kf||0,Math.max(0,Math.min(w*pushF(e),LR(e)-90*KU-e.d)))}
 if(!f.af&&f.t>=QK_AF){f.af=1;for(const e of B.es)if(!e.dead&&e.d>=f.d0&&e.d<=f.d1){strike(e,f.a*.35,1);e.sq=.3}FX.on('quake2',f)}}
 B.qk=B.qk.filter(f=>f.t<f.m)}
// 원숭이 여의봉 난무: 커진 여의봉으로 왼쪽→오른쪽, 오른쪽→왼쪽 두 번 쓸고, 하늘 기둥으로 마무리
const SW_G=.22,SW_D=.34,SW_P=.12,SW_ARC=2.1,SW_END=1.35;
const swAng=s=>{const t=s.t,E=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,a0=s.c-SW_ARC/2,a1=s.c+SW_ARC/2;if(t<SW_G)return[a0,-1];if(t<SW_G+SW_D)return[a0+SW_ARC*E((t-SW_G)/SW_D),0];if(t<SW_G+SW_D+SW_P)return[a1,-1];if(t<SW_G+2*SW_D+SW_P)return[a1-SW_ARC*E((t-SW_G-SW_D-SW_P)/SW_D),1];return[a0,-1]};
function swing(u){const A=power(u)/TY[u.t].cd*UL[8].k*2.5*stat(u.t).p;u.hold=SW_END;u.sw={t:0,c:Math.atan2(u.uy-u.y,u.ux-u.x),L:rng(u)*1.9,A,hit:[new Set(),new Set()],tx:u.ux,ty:u.uy,done:0,ang:0,tr:[]};u.sw.ang=swAng(u.sw)[0];FX.on('swing',u)}
function swingStep(dt){for(const u of S.units){const s=u.sw;if(!s)continue;s.t+=dt;const[a,k]=swAng(s);s.tr.unshift(s.ang);s.tr.length=Math.min(s.tr.length,7);s.ang=a;
 if(k>=0){const s0=k?s.c+SW_ARC/2:s.c-SW_ARC/2,dir=k?-1:1,prog=(a-s0)*dir;for(const e of B.es){if(e.dead||s.hit[k].has(e))continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d>s.L+EN[e.k].r*.5||d<6)continue;let ea=Math.atan2(e.y-u.y,e.x-u.x)-s0;ea=Math.atan2(Math.sin(ea),Math.cos(ea))*dir;if(ea<-.15||ea>prog)continue;s.hit[k].add(e);strike(e,s.A*.28,8);e.sq=.25;e.kb=(e.kb||0)+(e.k=='b'?3:16);FX.on('swhit',e,u)}}
 if(!s.done&&s.t>=SW_G+2*SW_D+SW_P+.04){s.done=1;const t=B.es.find(e=>!e.dead&&Math.hypot(e.x-s.tx,e.y-s.ty)<40&&e.k=='b')||ultAim(u),x=t?t.x:s.tx,y=t?t.y:s.ty,q={z:8,g:u.g,x,y,sx:u.x,sy:u.y,a:s.A*.6,t:0,n:0};B.ul.push(q);FX.on('ult',q)}
 if(s.t>=SW_END)u.sw=null}}
// 원숭이 분신술: 털을 불면 분신 6마리가 무작위 적 옆에 펑 나타나 세 번 때리고 사라진다
const CL_GAPX=30/* 분신은 몹 옆에 선다 */,CL_N=6,CL_GAP=.05,CL_H=[.12,.36,.6],CL_END=.85,CL_BLOW=.1;/* 바로바로 튀어나오게 (기다림 짧게) */
const ulWind=u=>u.t==8||u.t==6&&ulOf(6).f!='iai'||u.t==9||u.t==1&&ulOf(1).f!='gen'?.12:u.t==0?1/* 쥐: 눈에 초록 불 붙는 시전 자세를 1초 보여준다 */:ULT*HITT[u.t];/* 분신술은 기 모으는 시간 없이 바로 */
function cloneGo(u){const L=B.es.filter(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU-10);if(!L.length)return;const A=power(u)/TY[u.t].cd*UL[8].k*2.5*stat(u.t).p;L.sort(()=>Math.random()-.5);u.hold=CL_BLOW+.25;
 for(let i=0;i<CL_N+Math.round((ulSz(u.t)-1)*5);i++){const e=L[i%L.length],f=Math.random()<.5?-1:1;(B.cl||(B.cl=[])).push({u,e,f,x:e.x-f*CL_GAPX,y:e.y+1,t:-CL_BLOW-i*CL_GAP,n:0,on:0,a:A*.11})}FX.on('blow',u)}

// ───── 원숭이 밀어차기(옛 이단 옆차기): 맨 앞 적에게 날아가 차고, 길을 따라 뒤로 줄줄이 밀어낸다 ─────
const FK={go:.24,kick:.3,back:.26,push:95,decay:.72,gap:30};
const WT={n:1,f:1.15,a:.45,s:.6,b:.12};
/* 근력: 밀치는 힘 대 버티는 힘. 지신 근력(STRG, 힘캐 소·원숭이·돼지만 높음)과 요괴 근력(ESTR)을 견줘서 밀리는 거리를 정한다. 같으면 그대로, 셀수록 더 밀림 (√비율, 0.2~2배) */
const STRG=[10,25,10,10,10,10,10,10,20,10,10,30],ESTR={n:10,f:8,a:25,s:30,b:80},strOf=t=>t!=null&&t>=0&&t<12?STRG[t]:10,pushF=e=>Math.max(.2,Math.min(2,Math.sqrt(strOf(e.kbg)/(ESTR[e.k]||10)))); // 무게: 낮을수록 덜 밀린다
const FK_BAND=18*KU;/* 가로 범위: 원숭이 자리에서 좌·우 일직선 안에 있는 적만 (위아래는 그림이 보기 불편해서 뺀다) */
const inCross=(u,e,R)=>Math.abs(e.y-u.y)<FK_BAND&&Math.abs(e.x-u.x)<=R;
// ───── 긴 쿨타임 스킬: 필살기와 따로, 쿨이 차고 조건이 맞으면 저절로 나간다 ─────
/* 밀치기는 모두 긴 쿨 스킬: 필살기와 따로 돌고, 조건이 맞을 때만 저절로 나간다 (물리 계열 = 밀치기 담당) */
const nearN=(u,R)=>{let n=0;for(const e of B.es)if(!e.dead&&e.d>=PR(e).on*KU-10&&Math.hypot(e.x-u.x,e.y-u.y)<=R)n+=e.k=='b'?3:e.k=='s'?2:1;return n};
const BIGS={
 1:{f:'quake',n:'지진',d:'큰 쇠망치로 앞길을 내려친다. 땅이 양쪽으로 갈라지며 길을 따라 퍼져, 적을 양쪽으로 밀어내고 넘어뜨린다',cd:28,need:u=>nearN(u,rng(u))>=2},
 2:{f:'roar',n:'포효',d:'범위 내 여러 적을 밀치고 15% - 50% 확률로 기절시킨다.'/* 졸개 50%·강한 적 35%·보스 15% (RO_ST) */,cd:26,need:u=>nearN(u,rng(u)*1.25)>=2},
 3:{f:'tornado',n:'회오리',d:'적이 몰린 길 위에 회오리가 5초 동안 서서 왔다 갔다 떠돈다. 둘레 졸개를 빨아들여 붙잡고, 도는 동안 계속 피해를 주며 바람 표식을 쌓는다. 사라질 때 사방으로 내던지며 남은 표식을 돌풍으로 터뜨리고, 땅에 떨어진 적은 두 번 더 아파한다. 보스는 느려지기만 한다',cd:22,need:u=>nearN(u,rng(u))>=3},
 5:{f:'cobra',n:'그림자 뱀',d:'체력이 가장 많은 적 발밑에서 그림자 뱀이 솟아 온몸을 휘감는다. 7초 동안 느리게 하면서 꽉꽉 조이고, 그 적이 쓰러지면 다음 적으로 옮겨 간다',cd:24,need:u=>!!cobAim(u.x,u.y,rng(u)*1.5)},
 /* 6(말)은 긴 쿨 스킬이 없다: 일섬 하나를 가호로 키운다 */
 8:{f:'flykick',n:'밀어차기',d:'맨 앞 적 앞으로 뛰어들어 힘껏 찬다. 뒤에 오던 적들까지 줄줄이 밀려난다',cd:30,need:u=>!!frontOf(u,rng(u)*1.7)},
 9:{f:'meteor',n:'메테오',d:'하늘에서 불타는 바위를 떨어뜨린다. 적이 가장 몰린 곳에 떨어져 둘레 적을 날려 버리고 바로 화염에 휩싸이게 한다',cd:28,need:u=>nearN(u,rng(u)*2)>=3||B.es.some(e=>!e.dead&&!(e.inv>0)&&e.k=='b'&&Math.hypot(e.x-u.x,e.y-u.y)<rng(u)*2)},
 10:{f:'snipe',n:'저격',d:'조준경으로 체력이 가장 많은 적을 찾아 한 발에 꿰뚫는다. 둘레 적도 함께 맞는다',cd:24,need:u=>B.es.some(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU+20)},
 11:{f:'leap',n:'대지 강타',d:'맵에 적이 몰려 있으면, 그쪽으로 세 번 뛰어 내려찍어 밀쳐낸다',cd:30,need:u=>nearN(u,1e9)>=4/* 맵 어디든 적이 몰려 있으면 뛰어간다 */}};
if(WD&&!SW)BIGS[3]={f:'rain',n:'화살비',d:'하늘로 화살을 쏘아 올려 적이 몰린 길 위에 화살비를 쏟는다. 맞은 적마다 바람 표식이 쌓인다',cd:20,need:u=>nearN(u,rng(u))>=3};
/* ───── 밀치기 방향 (가로판): 미는 스킬은 지신한테서 멀어지는 쪽으로 민다. 자리에 따라 되돌리기도, 수호물 쪽으로 보내기도 한다 ───── */
const KARM=1.55/* 사거리의 몇 배까지 뻗나 */,KBAND=20*KU/* 한 줄의 반너비 */,KDIR=[[1,0],[-1,0],[0,1],[0,-1]];
const inArm=(u,k,x,y)=>{const[a,b]=KDIR[k],X=x-u.x,Y=y-u.y,f=X*a+Y*b,s=Math.abs(X*b-Y*a);return f>4*KU&&f<=rng(u)*KARM&&s<=KBAND};
function pushDir(rt,d,ax,ay){/* 미는 방향 (ax,ay)이 길에서 앞(1)인지 뒤(-1)인지. 길과 엇갈리면 0 */const p=at(rt,Math.max(0,d-6*KU)),q=at(rt,Math.min(rt.LEN*KU,d+6*KU)),L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,c=((q[0]-p[0])*ax+(q[1]-p[1])*ay)/L;return c>.4?1:c<-.4?-1:0}
function kickArm(u){/* 원숭이: 가로세로 네 줄 가운데 적이 가장 많이 든 줄 */let b=-1,m=0;for(let k=0;k<4;k++){let n=0;for(const e of B.es)if(onP(e)&&inArm(u,k,e.x,e.y))n+=e.k=='b'?3:e.k=='s'?2:1;if(n>m){m=n;b=k}}return{k:b,n:m}}
function kickGo(u){const a=kickArm(u);if(a.k<0)return 0;let b=null,m=1e9;for(const e of B.es)if(onP(e)&&inArm(u,a.k,e.x,e.y)){const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<m){m=d;b=e}}u.karm=a.k;return mkGo(u,b,'k',FKC)}
function kickHit(u,k){/* 그 줄에 든 적을 모두 멀어지는 쪽으로 민다 */const[ax,ay]=KDIR[u.karm],P=130*KU*ulSz(8);FX.on('fkhit',k.e,u);const L=B.es.filter(e=>onP(e)&&(e==k.e||inArm(u,u.karm,e.x,e.y)));for(const e of L){strike(e,k.a,8,u);if(e.dead)continue;e.sq=.4;const s=pushDir(PR(e),e.d,ax,ay),w=WT[e.k]||1;if(s<0)e.kb=(e.kb||0)+P*w;else if(s>0&&!e.atS)e.kf=Math.max(e.kf||0,Math.max(0,Math.min(P*w*pushF(e),LR(e)-60*KU-e.d)));else stunE(e,e.k=='b'?.3:.9);if(e!=k.e)FX.on('fkchain',e)}}
function pushView(u){/* 고른 지신의 미는 스킬이 닿는 길과 방향: [x, y, 가는 쪽 x, y, 뒤로 -1 · 앞으로 1 · 0] 들 */const O=[],rt=P().R[0],L=rt.LEN*KU,k=BIGS[u.t];if(!k)return O;const add=(d,s)=>{const p=at(rt,d),q=at(rt,Math.min(L,d+6*KU));O.push([p[0],p[1],(q[0]-p[0])*(s||1),(q[1]-p[1])*(s||1),s])};
 if(k.f=='kickrow')for(let d=rt.on*KU;d<L-20*KU;d+=22*KU){const p=at(rt,d);for(let i=0;i<4;i++)if(inArm(u,i,p[0],p[1])){add(d,pushDir(rt,d,KDIR[i][0],KDIR[i][1]));break}}
 if(k.f=='quake'){const o=oxFront(u,rt),c=nearD(rt,o[0],o[1]);for(let i=1;i<=6;i++){if(c-i*22*KU>rt.on*KU)add(c-i*22*KU,-1);if(c+i*22*KU<L-30*KU)add(c+i*22*KU,1)}}
 return O}
if(WD&&!SW)Object.assign(BIGS[8],{f:'kickrow',d:'위아래·양옆 한 줄에 든 적을 힘껏 차서, 원숭이한테서 멀어지는 쪽으로 밀어낸다. 어느 쪽에 세우느냐에 따라 왔던 길로 돌려보내기도, 수호물 쪽으로 보내기도 한다',cd:22,need:u=>kickArm(u).n>=2});
const bigCd=u=>BIGS[u.t].cd*(.5+.5*stat(u.t).c)*skCdM(u.t,BIGS[u.t].n)*(1-upv(u.t,'cd'))/* 쿨 줄이기는 절반만 먹는다 */;
const bigOf=t=>BIGS[t],bigReady=u=>{const k=BIGS[u.t];return k&&u.on&&S.lv[u.t]>=BIGU&&skHas(u.t,k.n)&&!(u.bc>0)&&!u.ul&&!u.fk&&!(u.fkp>0)&&!(u.st>0)&&!(u.hold>0)};
/* 저절로 쓸 때 (가로판): 몇 마리 모였나 따지지 않는다. 닿는 적이 하나라도 있으면 차는 대로 쓴다 (2026-12-28 사용자) */
const NEAR1={quake:1,roar:1.25,rain:1e9/* 맵 어디든 떨어진다 */,meteor:2,leap:1e9},bigNeed=(u,k)=>!HR||S.lab?k.need(u):k.f=='kickrow'?kickArm(u).n>=1:NEAR1[k.f]?nearN(u,NEAR1[k.f]*rng(u))>=1:k.need(u);
/* 손으로 쓰는 큰 스킬: 지금은 1-1 토끼 화살비만 (해보는 중). S.m.ab = 1 이면 저절로 */
const bigHand=u=>!!(HR&&!S.lab&&u&&u.t==3&&MS().st==1),bigMan=u=>bigHand(u)&&!S.m.ab;
function bigSpot(){/* 적이 가장 몰린 길 위 거리. 떨어질 때까지 걸어올 만큼 앞을 겨눈다 */let b=null,m=0;for(const e of B.es){if(!onP(e)||e.rt)continue;let n=0;for(const q of B.es)if(onP(q)&&!q.rt&&q.d>=e.d-RAIN_B&&q.d<=e.d+RAIN_F)n+=q.k=='b'?3:q.k=='s'?2:1;if(n>m||n==m&&b&&e.d>b.d){m=n;b=e}}return b&&Math.min(LR(null)-30*KU,b.d+EN[b.k].v*(b.spm||1)*(PR(b).SPD||1)*RAIN_W*.8)}
function castBig(u,x,y){/* 카드를 누르거나(적이 몰린 곳) 끌어다 놓아(그 자리) 쓴다 */if(!B||B.over||!bigReady(u))return 0;const d=x==null?bigSpot():nearD(P().R[0],x,y);if(d==null)return 0;const p=at(P().R[0],d);u.raD=d;u.ux=p[0];u.uy=p[1];u.bc=bigCd(u);FX.on('bigcast',u,BIGS[u.t]);ULF[BIGS[u.t].f](u);return 1}
const rainLen=()=>[RAIN_B,RAIN_F];
const rowFoe=u=>{const R=rng(u)*1.7;return B.es.some(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU-10&&inCross(u,e,R))};
/* 자동 배우기 (방치): 두루마리가 모이면 나와 있는 지신의 필살기 갈래를 싼 것부터 */let alT=0;function autoLearn(dt){if(!S.au||!S.au.u||S.m.mode=='boss')return;alT+=dt;if(alT<1)return;alT=0;let best=null;
 for(const t of S.m.pick){if(S.lv[t]<UNLOCK||SKR[t])continue;const V=ULV[t];for(let i=1;i<V.length;i++){if(ulOpen(t,i))continue;if(i>1&&!ulOpen(t,i-1))break;if(!best||UCOST[i]<best.c)best={k:'u',t,i,c:UCOST[i]};break}}
 if(!best||(S.scr2||0)<best.c)return;buyU(best.t,best.i,0);FX.on('learn',best)}
function bigStep(u,dt){if(u.bc>0)u.bc-=dt*(terOf(u).cd||1);if(u.fkp>0){/* 준비 자세: 주먹 들고 기 모으기 → 팍 */u.fkp-=dt;if(u.fkp<=0){u.fkp=0;if(rowFoe(u))flykick(u)}return 1}if(S.lab||SW)return 0/* 시험장: 저절로 안 씀. 쓸기 시험: swStep 이 맡는다 */;const k=BIGS[u.t];if(bigReady(u)&&!bigMan(u)&&bigNeed(u,k)){u.bc=bigCd(u);if(HR&&!S.lab&&k.f=='rain')u.raD=bigSpot();FX.on('bigcast',u,k);if(k.prep){u.fkp=k.prep;return 1}
 /* 가장 가까운 적을 겨눈다 (지진이 쓰는 자리) */let m=1e9;for(const e of B.es){if(e.dead)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<m){m=d;u.ux=e.x;u.uy=e.y}}ULF[k.f](u);return 1}return 0}
function fkHit(u,k){/* 팍! 맨 앞 적을 차고, 같은 길 뒤쪽 적들에게 차례로 전한다 */const e=k.e;strike(e,k.a,8,u);const w=WT[e.k]||1;e.kb=(e.kb||0)+k.P*w;e.sq=.4;FX.on('fkhit',e,u);
   const L=B.es.filter(q=>!q.dead&&q!=e&&(q.rt||0)==(e.rt||0)&&q.d<e.d&&q.d>=PR(q).on*KU-10).sort((a,b)=>b.d-a.d);let prevNew=e.d-k.P*w,P=k.P*w,del=.06;B.fkq=B.fkq||[];
   for(const q of L){if(q.d<prevNew-FK.gap)break;P*=FK.decay*(WT[q.k]||1);if(P<6)break;const push=Math.max(P,q.d-(prevNew-FK.gap));B.fkq.push({q,t:del,push:Math.min(push,k.P),a:k.a*.35,u});prevNew=q.d-push;del+=.06}}
function fkStep(dt){if(B.fkq&&B.fkq.length){for(const j of B.fkq){j.t-=dt;if(j.t<=0&&!j.q.dead){j.q.kb=(j.q.kb||0)+j.push;strike(j.q,j.a,8,j.u);j.q.sq=.3;FX.on('fkchain',j.q)}}B.fkq=B.fkq.filter(j=>j.t>0)}}
function cloneStep(dt){if(!B.cl||!B.cl.length)return;for(const c of B.cl){c.t+=dt;if(c.t<0)continue;if(!c.on){c.on=1;FX.on('clpoof',c)}
 if(c.e.dead){let b=null,m=90;for(const e of B.es){if(e.dead)continue;const d=Math.hypot(e.x-c.x,e.y-c.y);if(d<m){m=d;b=e}}if(b)c.e=b}
 if(!c.e.dead){c.x=c.e.x-c.f*CL_GAPX;c.y=c.e.y+1}
 while(c.n<CL_H.length&&c.t>=CL_H[c.n]){c.n++;if(!c.e.dead){strike(c.e,c.a,8);c.e.sq=.25;if(c.e.k!='b')c.e.kb=(c.e.kb||0)+7/* 발차기에 살짝 밀린다 */;FX.on('clhit',c.e,c)}}
 if(c.t>=CL_END){c.dead=1;FX.on('clpoof',c)}}B.cl=B.cl.filter(c=>!c.dead)}
// 뱀 전염병: 처음 몇 마리에 걸고, 걸린 적이 옆으로 옮기고, 죽으면 터져서 퍼진다. 한 번에 최대 PL_CAP마리
const PL_T=1e6/* 죽을 때까지 */,PL_TK=.5,PL_SP=1.2/* 옮는 간격 */,PL_R=48,PL_BR=52,PL_CAP=99;
function infect(e,o){if(e.dead||e.pg>0||o.n>=PL_CAP)return 0;o.n++;e.pg=PL_T;e.po=o;e.pk=0;e.ps=PL_SP*(.7+Math.random()*.6);FX.on('plin',e);return 1}
/* 전염병 시전은 아래 뱀 묶음에 있다 */
function plBurst(e){/* 병에 걸린 적이 죽으면 가까운 적에게 병이 옮는다 */const o=e.po;e.pg=0;FX.on('plboom',e);for(const x of B.es)if(!x.dead&&Math.hypot(x.x-e.x,x.y-e.y)<PL_BR)infect(x,o)}
function plagueStep(dt){for(const e of B.es){if(e.dead||!(e.pg>0))continue;const o=e.po;if(!o){e.pg=0;continue}e.pg-=dt;e.pk+=dt;if(e.pk>=PL_TK){e.pk-=PL_TK;hurt(e,o.a*(e.k=='b'?1.6:1));if(e.dead)continue}
 e.ps-=dt;if(e.ps<=0){e.ps=PL_SP;let b=null,m=PL_R;for(const x of B.es){if(x.dead||x.pg>0)continue;const d=Math.hypot(x.x-e.x,x.y-e.y);if(d<m){m=d;b=x}}if(b&&infect(b,o))FX.on('plsp',e,b)}
 if(e.pg<=0)e.po=null}}
function fireStep(dt){if(!B.fire||!B.fire.length)return;for(const f of B.fire){f.t-=dt;f.tk+=dt;if(f.tk>=.5){f.tk-=.5;const lit=(f.m-f.t)/f.sp*7;for(const e of[...B.es])if(!e.dead&&e.d>=f.d0&&e.d<=f.d1&&Math.abs(e.d-f.dc)<=lit){strike(e,f.a,9)/* 화상은 strike에서 */}}}B.fire=B.fire.filter(f=>f.t>0)}
function ulStep(dt){for(const s of B.ul){const U=UL[s.z];s.t+=dt;while(s.n<U.h.length&&s.t>=U.h[s.n]){s.n++;FX.on('ulhit',s);const A=Math.atan2(s.y-s.sy,s.x-s.sx),cx=Math.cos(A),cy=Math.sin(A);
  for(const e of[...B.es]){if(e.dead)continue;const r=EN[e.k].r*.5;let ok;if(U.L){const X=e.x-s.sx,Y=e.y-s.sy,f=X*cx+Y*cy;ok=f>-6&&f<U.L*(s.sz||1)+r&&Math.abs(X*cy-Y*cx)<U.w*(s.sz||1)+r}else ok=Math.hypot(e.x-s.x,e.y-s.y)<U.r*(s.sz||1)+r;
   if(ok){if(s.z==7){/* 종에 맞으면 잠든다: 보스는 짧게 졸며 느려지기만 */const t=e.k=='b'?1.2:e.k=='s'?1.8:2.6;e.zz=Math.max(e.zz||0,t);e.ice=Math.max(e.ice||0,t);e.ik=e.k=='b'?.35:0}strike(e,s.a,s.z)}}}}
 B.ul=B.ul.filter(s=>s.t<UL[s.z].t)}
// 무기 고유 능력: 첫 대상 말고 더 맞는 요괴
function skill(e,a,t){const hit=(L,k)=>L.forEach(x=>strike(x,a*k,t));if(t==1)hit(near(e,38,5),.5);/* 호랑이(2)는 한 마리만 벤다: 여러 마리는 범 가르기 몫 */if(t==6)hit(near(e,52,2),.7);if(t==10)hit(near(e,32,1),.75)}

const ECT=3,ECV=.4,ECR=55/* 용 속성 감전: 남는 시간 / 옮겨 가는 피해 / 옮겨 가는 거리 */;
const zz=(x0,y0,x1,y1,n=6,w=10)=>{/* 지그재그 번개 점들 */const P=[[x0,y0]];for(let i=1;i<n;i++){const q=i/n;P.push([x0+(x1-x0)*q+(Math.random()-.5)*w*KU,y0+(y1-y0)*q+(Math.random()-.5)*w*.5*KU])}P.push([x1,y1]);return P};
function ecAdd(e,a){/* 용 속성 감전: 용 번개에 맞으면 3초 동안 감전(지직). 감전된 적이 또 맞으면 가장 가까운 다른 적에게 번개가 한 번 튀어 피해 40퍼센트 + 그 적도 감전 */if(e.ec>0){let c=null,cd=ECR*KU;for(const t of B.es){if(t==e||t.dead||!onP(t))continue;const d=Math.hypot(t.x-e.x,t.y-e.y);if(d<cd){cd=d;c=t}}if(c){bolt(zz(e.x,e.y-14,c.x,c.y-14,4,8),'#ffe85a');hurt(c,a*ECV*(c.wet>0?WETM:1));c.ec=ECT;FX.on('ecjump',c)}}e.ec=ECT}
const dA=u=>power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p;
const skyB=(x,y,big)=>{/* 하늘에서 벼락 */bolt(zz(x,y-170*KU,x,y-8,big?9:7,big?18:12),big?'#fff07a':'#ffe85a');FX.on('thhit',{x,y,big})};
function thund(u){/* 용 벼락: 0.3초 여의주에 전기를 모았다가 → 과녁에 굵은 벼락 + 둘레 반경 34에 전기가 퍼짐 */const e=ultAim(u)||frontOf(u,rng(u)*1.4);if(!e)return 0;const A=dA(u),R=34*ulSz(u.t)*KU;u.f=e.x<u.x?-1:1;u.hold=.4;FX.on('dgup',u);
 later(.3,()=>{const x=e.dead?e.x:e.x,y=e.y;skyB(x,y,1);for(const t of foes(x,y,R)){strike(t,t==e?A:A*.5,4,u);if(!t.dead)stunE(t,t.k=='b'?.15:.4)}});return 1}
function chainl(u){/* 용 연쇄 번개: 제자리에서(안 뜸) 0.8초 동안 여의주에 빨간 기가 모여 빨갛게 변하고 커짐 → 탁 터지며 굵은 빨간 번개 한 줄기가 첫 적으로 → 0.09초마다 아직 안 맞은 가장 가까운 적으로 튀며 최대 6마리, 튈수록 85퍼센트 */let e0=frontOf(u,rng(u)*1.4);if(!e0)return 0;const A=dA(u)*.55,W=1.4/* 준비를 넉넉히 */;u.f=e0.x<u.x?-1:1;u.hold=W+.08;u.an=u.ad=W+.5;u.nofly=1;later(W+1,()=>{u.nofly=0});FX.on('clup',u,{W,yel:1})/* 여의주가 노랗게 */;
 later(W,()=>{let e=e0.dead?frontOf(u,rng(u)*1.4):e0;FX.on('crburst',u,{red:1,ycol:1,tg:e})/* 터진 빨간 도트가 첫 적에게 날아간다 */;const hit=new Set();let px=u.x+(u.f||1)*10*KU,py=u.y-34*KU,k=1;
 const RN=B.rain>0/* 비 오는 중: 12마리까지, 더 멀리 튐 */,jump=n=>{if(!e||e.dead||n>=(RN?12:6))return;const t0=e;hit.add(t0);FX.on('rbolt',{x0:px,y0:py,x1:t0.x,y1:t0.y-14})/* 벼락과 같은 번개 그림, 빨갛게 */;WCOL='y';strike(t0,A*k,4,u);WCOL='b';FX.on('rcjump',t0);px=t0.x;py=t0.y-14;k*=RN?.92:.85;let c=null,cd=(RN?120:70)*KU;for(const t of B.es){if(hit.has(t)||!onP(t))continue;const d=Math.hypot(t.x-px,t.y-py);if(d<cd){cd=d;c=t}}e=c;if(e)later(.09,()=>jump(n+1))};later(.12,()=>jump(0))});return 1}
function thcloud(u){/* 용 뇌운(버프): 용 머리 위에 먹구름이 6초 동안 따라다닌다. 그동안 용 기본 공격마다 구름에서 과녁에 벼락이 한 번 더 떨어진다(기본 공격 피해의 60퍼센트, 감전도 붙음) */if(!frontOf(u,rng(u)*1.4))return 0;u.hold=.3;FX.on('dgup',u);u.dcl=(u.dcl||0)+1;FX.on('thcl',u,{u,t:6});later(6,()=>{u.dcl=Math.max(0,(u.dcl||1)-1)});return 1}
function ldragon(u){/* 용 뇌룡: 번개 용이 과녁 길을 따라 과녁 앞쪽(+90)에서 뒤쪽(-90)으로 1초에 휘감으며 날아간다. 몸통 근처(반경 22) 적은 한 번씩 피해 + 감전 + 0.5초 멈칫 */const e=frontOf(u,rng(u)*1.5);if(!e)return 0;const A=dA(u)*.7,rt=PR(e),d0=clampD(rt,e.d+90*KU),d1=clampD(rt,e.d-90*KU),o={rt,d0,d1,t0:0,hit:new Set(),pts:[]};u.hold=.35;FX.on('dgup',u);let tt=0;
 later(.3,()=>{FX.on('ldr',u,o);const step=()=>{tt+=.05;const q=Math.min(1,tt/1),d=d0+(d1-d0)*q,p=at(rt,d);o.x=p[0];o.y=p[1];for(const t of foes(p[0],p[1],22*KU)){if(o.hit.has(t))continue;o.hit.add(t);strike(t,A,4,u);if(!t.dead){t.ec=ECT;stunE(t,.5)}FX.on('ecjump',t)}if(q<1)later(.05,step)};step()});return 1}
function thunder(u){/* 용 천둥: 번개 없이 소리만. 0.35초 여의주에 기를 모았다가 → 쾅! 용 둘레(사거리 1.3배)로 공기 파동이 퍼지며 작은 피해 + 공포(졸개 2초·보스 0.6초): 공격을 멈추고 왔던 길로 뛰어 도망친다 */const R=lr(rng(u)*1.3),L=B.es.filter(e=>onP(e)&&Math.hypot(e.x-u.x,e.y-u.y)<R);if(!L.length)return 0;const A=dA(u)*.25,W=1.2/* 기 모으는 시간 */;u.hold=W+.25;u.an=u.ad=W+.25;u.nofly=1;later(W+.6,()=>{u.nofly=0})/* 천둥은 땅에 서서 */;FX.on('thpre',u,{R,t:W})/* 0.6초: 하늘이 어두워지고 땅이 우르릉, 기운이 용에게 빨려 든다 */;
 later(W,()=>{FX.on('thwave',u,{R});for(const e of B.es){if(!onP(e))continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d>R)continue;later(d/(R||1)*.25,()=>{if(e.dead)return;strike(e,A,4,u);const b=e.k=='b',ft=b?.5:1.5/* 잠시 멈춤 */;e.fear=Math.max(e.fear||0,ft);e.flee=ft;e.atS=0;FX.on('fearhit',e)})}});return 1}
const RNT=8/* 소나기 비 오는 시간 */,WETM=1.5/* 젖은 요괴가 번개에 받는 피해 배수 */;
let WCH=0,WALL=0/* 벼락·천뢰가 칠 때 1: 젖은 요괴 모두에게 퍼짐 */,WCOL='b'/* 퍼지는 번개 색 = 처음 맞힌 번개 색 (b 파랑·r 붉은·y 노랑) */;function wetChain(e0,a,u,all,col){/* 소나기 물 번개: 맞은 젖은 요괴에서 가장 가까운 젖은 요괴로 튄다. 기본 공격 등은 4번(거리 60 안), 벼락·천뢰는 거리 상관없이 젖은 요괴 모두(0.04초마다). 피해는 60%에서 시작해 튈 때마다 줄되 25% 밑으로는 안 내려감 */const hit=new Set([e0]);let p=e0,k=.6,n=0;const jump=()=>{if(!all&&n++>=4)return;let c=null,cd=all?1e9:60*KU;for(const t of B.es){if(hit.has(t)||!onP(t)||!(t.wet>0))continue;const d=Math.hypot(t.x-p.x,t.y-p.y);if(d<cd){cd=d;c=t}}if(!c)return;hit.add(c);FX.on('wbolt',{x0:p.x,y0:p.y-12*KU,x1:c.x,y1:c.y-12*KU,c:col||'b'});WCH=1;strike(c,a*k,4,u);WCH=0;p=c;k=Math.max(.25,k*(all?.9:.8));later(all?.04:.07,jump)};jump()}
function shower(u){/* 용 소나기(요괴 약화): 땅에 선 채 1.2초 여의주에 파란 기를 모으면 하늘이 어두워지고 → 팍 터지며 날씨가 바뀌어 8초 동안 온 화면에 비가 내린다. 비를 맞은 요괴는 젖고(비 그친 뒤에도 3초), 젖은 요괴는 번개 공격(용·감전)에 1.5배 피해 */if(!B.es.some(onP))return 0;const W=1.2;u.hold=W+.08;u.an=u.ad=W+.5;u.nofly=1;later(W+1,()=>{u.nofly=0});FX.on('clup',u,{W,blu:1});later(W,()=>{FX.on('crburst',u,{blue:1});B.rain=Math.max(B.rain||0,RNT);FX.on('shower',u,{t:RNT})});return 1}
function wetStep(dt){/* 비가 오는 동안 길 위 요괴는 모두 젖는다 */if(!(B.rain>0))return;B.rain-=dt;for(const e of B.es)if(onP(e))e.wet=3}
function thbless(u){/* 용 전격 가호(버프): 땅에 선 채 1.2초 동안 여의주에 노란 기가 모여 노랗게 물들고 커짐 → 팍 터지며 여의주에서 아군 하나하나에게 노란 번개가 0.06초 간격으로 꽂힌다 → 8초 동안 그 아군 기본 공격이 감전(ecAdd)을 건다 */const L=placed();if(!L.length)return 0;const W=1.2;u.hold=W+.08;u.an=u.ad=W+.5;u.nofly=1;later(W+1,()=>{u.nofly=0});FX.on('clup',u,{W,yel:1});
 later(W,()=>{FX.on('crburst',u,{yel:1});L.forEach((a,i)=>later(.06+i*.06,()=>{if(!a.on)return;a.ecb=8;FX.on('ybolt',u,{a})}))});return 1}
function cheonroe(u){/* 용 천뢰(보스 잡이): 가장 센 적(보스 먼저) 머리 위에 먹구름 표식 → 0~1.5초 하늘이 어두워지며 용이 떠올라 여의주에 기를 모음 → 1.5초 여의주가 터지며 번개 줄기를 하늘로 길게 쏘아 올림 → 1.9초 쾅! 하늘이 울림 → 2.45초 하늘이 쩍 갈라지며 굵은 번개 기둥 하나가 과녁에 꽂힌다. 피해는 한 적에게 몰빵(감전 중이면 1.5배), 둘레엔 작은 번개만 튄다 */const e=strongOf(u,rng(u)*1.8);if(!e)return 0;const A=dA(u)*4.5,W=1.5,W2=W+1.05/* 올라간 줄기들이 뭉쳐 떨어지는 때 */;u.hold=W2+.3;u.an=u.ad=u.hold;FX.on('crup',u,{W,L:1.9,crim:1});FX.on('crmark',u,{e,W:W2});for(const t of[.6,1.1])later(t,()=>{if(!e.dead)FX.on('crwarn',e)});
 later(W,()=>{FX.on('crburst',u,{crim:1});FX.on('crshoot',u)})/* 여의주가 터지며 붉은 번개를 화면 끝까지 쏘아 올렸다가 하늘로 빨려 올라감(0.65초) */;later(W2,()=>{const t=e.dead?strongOf(u,rng(u)*1.8):e;if(!t)return;const big=t.ec>0;FX.on('crpillar',t,{big});WALL=1;WCOL='r';strike(t,A*(big?1.5:1),4,u);WALL=0;WCOL='b';if(!t.dead){stunE(t,t.k=='b'?.5:1.2);t.ec=ECT}/* 둘레 작은 번개 줄기는 뺌 */});return 1}
const GKN=5,GKD=8,GKB=.6,GKS=.5,GKR=38/* 검기: 터지는 개수 / 안 맞으면 사라지는 시간(초) / 터질 때 피해(쌓인 피해의 60퍼센트) / 둘레 튀는 피해(그 50퍼센트) / 튀는 반경 */;
const CTN=5,CTD=6,CTB=.7/* 말 칼자국: 몇 개면 터지나 / 이만큼 안 맞으면 사라짐 / 쌓인 피해의 몇 배로 터지나 */;
function ctAdd(e,a){/* 말 기본 능력: 벨 때마다 칼자국이 하나 남고, 다섯이 되면 한꺼번에 벌어지며 크게 아프다 */if(e.dead)return;e.ct=(e.ct|0)+1;e.cts=(e.cts||0)+a;e.ctd=CTD;FX.on('ctadd',e);if(e.ct<CTN-(upv(6,'h4')?1:0))return;const D=e.cts*CTB;e.ct=0;e.cts=0;later(.12,()=>{if(e.dead)return;FX.on('ctpop',e);e.sq=.35;if(upv(6,'hj')&&!ctAdd.sp){ctAdd.sp=1;for(const x of near(e,50*KU,3))ctAdd(x,D*.25);ctAdd.sp=0}hurt(e,D)})}
function gkAdd(e,a,u){/* 양 속성 검기: 양에게 맞을 때마다 검이 몸에 꽂힌 채 남는다(= 표식, 4초 동안 안 맞으면 모두 사라짐). 다섯 개가 되면 터져서 쌓인 피해의 60퍼센트를 주고, 둘레 적에게 그 절반이 튄다 */e.gk=(e.gk|0)+1;e.gks=(e.gks||0)+a;e.gkd=GKD;FX.on('gkadd',e,{x:u.x,y:u.y})/* 검이 몸에 꽂힌 채 남는다 (그게 곧 표식) */;slowE(e,1.5,e.k=='b'?.8:.6)/* 얼음 속성: 맞으면 느려짐 */;if(e.gk<GKN)return;frzE(e,e.k=='b'?.5:1.6)/* 다섯 개 터지면 얼어붙음 */;gkPop(e,0)}
const WMN=5,WMD=4,WMB=.02/* 토끼 바람 표식: 최대 5개 / 4초 안 맞으면 사라짐 / 표식마다 토끼 공격 피해 +6% */;
function wmAdd(e,n,a){/* 바람 표식을 n개 쌓는다. 5개가 차면 돌풍: 표식을 모두 쓰고, 그 한 방의 80퍼센트를 더 주며 길 뒤로 밀려난다(보스는 조금) */if(e.dead)return;const WN=Math.max(3,WMN-upv(3,'wm'));e.wm=Math.min(WN,(e.wm|0)+n);e.wmd=WMD;FX.on('wmadd',e,{n:e.wm});if(e.wm<WN)return;e.wm=0;FX.on('gust',e);const ru=placed().find(x=>x.t==3),gk=1+.5*upv(3,'gk'),gd=upv(3,'gd');e.kb=(e.kb||0)+(e.k=='b'?10:26)*gk;e.sq=.3;hurt(e,(ru?power(ru):a)*(.10+(gd>0?(1+gd)/100:0)))/* 돌풍: 밀리고 + 토끼 공격력의 10% */;
 if(upv(3,'sp')&&!wmAdd.sp){wmAdd.sp=1;for(const x of near(e,46*KU,5))wmAdd(x,1,a);wmAdd.sp=0}/* 번지는 돌풍 */if(upv(3,'wv')&&ru&&Math.random()<.1)miniTor(e,ru)/* 바람 소용돌이 */}
function throwIn(k,d1,x0,y0,T,h){/* 도깨비를 던진다: 화면 밖 (x0,y0)에서 길 위 d1로 빙글빙글 돌며 포물선 → 떨어지면 누워 잠깐 기절 */spawn(k);const e=B.es[B.es.length-1];twSet(e,d1,x0,y0,T,h);return e}
function twSet(e,d1,x0,y0,T,h){const p=at(PR(e),d1);e.d=d1;e.tw={x0,y0,x1:p[0],y1:p[1],q:0,T:T||.9,h:h||90,s:Math.random()<.5?-1:1};e.twS=e.tw.s;e.x=x0;e.y=y0;e.fx=p[0]<x0?-1:1}
function twStep(e,dt){const w=e.tw;w.q=Math.min(1,w.q+dt/w.T);if(w.sky){const b=w.q>=.5;e.x=b?w.x1:w.x0+(w.out||0)*w.q*1300*KU;e.y=b?w.y1:w.y0+(w.vy||0)*w.q;if(w.q>=1)twLand(e);return}e.x=w.x0+(w.x1-w.x0)*w.q;e.y=w.y0+(w.y1-w.y0)*w.q;if(w.q>=1)twLand(e)}
function twLand(e){const w=e.tw;if(!w)return;e.tw=null;e.x=w.x1;e.y=w.y1;if(e.sw=='T'){/* 항아리: 땅에 떨어지는 순간 깨져서 도깨비불이 쏟아진다 */FX.on('twland',e);swBurst(e);e.dead=1;return}e.gnd=TORG;e.twl=1;const sd=e.fat?.8:.45/* 체력 도깨비는 일어나서 잠깐 서 있다가 걷는다 */;e.stn=Math.max(e.stn||0,TORG+sd);e.ice=Math.max(e.ice||0,TORG+sd);e.ik=0;FX.on('tland',e);FX.on('twland',e)}
function throwPick(){/* 1-4: 화면 밖 왼쪽에서 산신령 칸 길 위 아무 데로 */const R=P().R[0],PT=P().PT,lt=WD?-.17:Math.floor(PT[PT.length-1][0]/TW),bx=lt*TW,on=lt>0?dAtX(bx+10):R.on*KU,L=R.LEN*KU,d=on+(L-on)*(.12+Math.random()*.6),p=[bx-80-Math.random()*60,-60+Math.random()*220]/* 늘 왼쪽(1번 칸 쪽)에서 날아온다 */;return [d,p[0],p[1]]}
function miniTor(e,u){/* 작은 회오리 (2초): 바람 소용돌이 가호 */if(!B||e.dead||!u)return;const o={id:++eid,rt:PR(e),d:clampD(PR(e),e.d),t:2,a:power(u)*.3,ux:u.x,uy:u.y,mini:1};const p=at(o.rt,o.d);o.x=p[0];o.y=p[1];(B.tor=B.tor||[]).push(o);FX.on('tornado',o)}
function gkPop(e,ex){/* 꽂힌 검 폭발: 그 적에 쌓인 피해의 60퍼센트(+파검·검무 덤), 둘레 적에 그 절반. 검무에 찔리는 중이면 꽂힌 검 2자루가 남아 금방 다시 터진다 */const D=e.gks*GKB+ex,keep=e.bdU&&e.bdU.swBusy===B;e.gk=0;e.gks=0;FX.on('gkboom',e,{R:GKR*KU});if(keep){e.gk=2;e.gks=D*.4;e.gkd=GKD;for(let i=0;i<2;i++)FX.on('gkadd',e,{x:e.bdU.x,y:e.bdU.y})}const C={x:e.x,y:e.y};e.shat=C/* 이 폭발로 죽으면 그림이 도트로 산산조각 */;hurt(e,D);if(!e.dead)e.shat=null;for(const t of foes(e.x,e.y,GKR*KU)){if(t==e)continue;t.shat=C;hurt(t,D*GKS);if(!t.dead){t.shat=null;if(t.k!='b')t.sq=.25}}}
function strike(e,a,t,u){if(e.dead)return;if(SW&&e.sw=='S'&&u&&u.x!=null&&!(e.stn>0)&&swFront(e,u)){a*=.2;if(!(e.pbT>B.t)){e.pbT=B.t+.25;FX.on('potblk',e)}}if(u&&u.t==10&&!(u.dg&&u.dg.k=='g'))a*=1+DGP*Math.min(1,Math.hypot(e.x-u.x,e.y-u.y)/(rng(u)*1.1))/* 개: 멀수록 아프다 (샷건은 거꾸로) */;if(u&&u.fg>0&&!(u.fgk>0)){u.fgk=3;FX.on('fghit',e,u)}else if(u&&u.fgk>0)u.fgk--;if(t===8&&u){u.mkn=Math.min(MOM.n,(u.mkn||0)+1);u.mkt=MOM.t}/* 원숭이: 때릴수록 빨라진다 */;if(t===11&&RGON)a*=1.25/* 돼지 분노 */;if(u&&u.t==0&&!SHDX&&B.shd&&B.shd.u==u)shdCopy(a,t,u)/* 그림자 분신이 같이 벤다 */;if(u&&u.t==2&&t===2){/* 호랑이 공격은 출혈 (+가호) */if(e.bl>0)a*=1+.08*upv(2,'thk');if(e.bl>0&&upv(2,'tpp')&&Math.random()<.15){const left=e.bl*e.bld;e.bl=0;hurt(e,left);FX.on('bleedpop',e);if(e.dead)return}e.bl=Math.max(e.bl||0,2.5+.5*upv(2,'tbt'));e.bld=Math.max(e.bld||0,a*.2*(1+.15*upv(2,'tbd')));if(upv(2,'tcl')&&!TCL){const o=foes(e.x,e.y,40*KU).find(x=>x!=e&&!x.dead);if(o){TCL=1;hurt(o,a*.5);if(!o.dead){o.bl=Math.max(o.bl||0,2.5);o.bld=Math.max(o.bld||0,a*.1)}FX.on('gwhit',{x:o.x,y:o.y,f:u.f,e:o});TCL=0}}}if(t===4&&e.wet>0){a*=WETM/* 젖은 요괴는 번개에 더 아프다 */;if(!WCH&&!(e.wcd>0)){e.wcd=.25;const A0=a,all=WALL,col=WCOL;later(.05,()=>wetChain(e,A0,u,all,col))}/* 비에 젖었으면 번개가 젖은 요괴들 사이로 퍼진다 */}if(u&&u.t==7&&t===7)gkAdd(e,a,u);if(t===3){if(e.wm>0)a*=1+WMB*e.wm;const w2=upv(3,'w2');wmAdd(e,w2>0&&Math.random()<.05+.02*(w2-1)?2:1,a)}/* 화살: 바람 표식 (겹바람이면 가끔 2개) *//* 토끼 공격: 바람 표식 */if(u&&(u.t==4&&t===4||u.ecb>0&&t===u.t))ecAdd(e,a)/* 용 감전 (전격 가호를 받은 아군 기본 공격도) */;if(t!=null&&t>=0&&t<12)e.kbg=t/* 누가 쳤는지 (밀칠 때 근력) */;if(B&&B.sgc>0&&t!==-1)a*=B.sgcm;if(u&&u.it&&u.it.t>0)itHit(e,a,u);if(u&&u.t==6&&t===6)ctAdd(e,a);if(u&&u.souls)for(const q of u.souls){if(q==1&&Math.random()<.06&&e.k!='b'){e.ice=.7;e.ik=.1}if(q==5){e.psn=3;e.pd=Math.max(e.pd||0,a*.12)}if(q==7&&!(e.ice>0)){e.ice=.6;e.ik=.85}if(q==9){e.burn=2;e.bd=Math.max(e.bd||0,a*.1)}}if(e.el&&t>=0&&t<12){const L=[...psOf(t),...[,'fire','ice'][ugv(t,'el')]?[[,'fire','ice'][ugv(t,'el')]]:[]];if(L.includes(WEAK[e.el]))a*=1.6;else if(L.includes(e.el))a*=.6}if(t==5&&Math.random()<PSN_P)psnE(e,PSN_T,a*.6);/* 뱀 맹독 */if(t==7&&!(e.ice>0)){e.ice=.9;e.ik=e.k=='b'?.92:.8}if(t==9&&e.k!='b')e.d=Math.max(0,e.d-5);if(t===9)burnAdd(e,a)/* 닭: 화상 */;if(t==8){if(e.k=='b'||e.k=='s')a*=1.5;a/=1-EN[e.k].def}const V=k=>t!=null&&t>=0&&t<12?atv(t,k)+(ugv(t,'el')==1&&k=='fire'?25:ugv(t,'el')==2&&k=='ice'?25:0):0;if(t===0){e.wd=4;if(u&&u.kill>0)e.wdx=4}/* 쥐 패시브 상처: 쥐한테 맞으면 4초 동안 상처 (살수일 땐 깊은 상처) */;{const v=critOf(t);if(e.smk>0&&t!=null&&t>=0&&t<12||u&&u.kill>0&&t===0&&Math.random()<.4||v&&Math.random()*100<v){/* 연막 안의 적은 꼭 치명타 */a*=2;e.lcr=(e.lcr||0)+1;FX.on('crit',e,a)}}
 {const v=V('fire');if(v){e.burn=3;e.bd=Math.max(e.burn>0&&e.bd||0,a*v/100)}}{const v=V('ice');if(v){e.ice=1.6;e.ik=1-v/100*(e.k=='b'?.5:1)}}{const v=V('psn');if(v){e.psn=3;e.pd=Math.max(e.pd||0,a*v/100)}}{const v=V('weak');if(v){e.wk=2;e.wv=Math.max(e.wk>0&&e.wv||0,v/100)}}{const v=V('stun');if(v&&Math.random()*100<v*(e.k=='b'?.4:1)){e.stn=Math.max(e.stn||0,.6);e.ice=Math.max(e.ice||0,.6);e.ik=0}}
 const vb=V('bolt');if(u&&u.beast>0&&t==2&&!e.dead){/* 맹수 모드: 호랑이 공격이 출혈을 건다 */e.bl=Math.max(e.bl||0,3);e.bld=Math.max(e.bl>0&&e.bld||0,a*.35)}const wd=e.dead,hp0=e.hp;hurt(e,a,1+V('greed')/100+(t>=0&&t<12&&coop(t,'gold')?.2:0));if(u&&u.drain&&u.drain.t>0&&B.enm){const dmg=Math.max(0,hp0-Math.max(0,e.hp)),cap=B.enm*.3-u.drain.sum,h=Math.min(dmg*.1,Math.max(0,cap));if(h>0){u.drain.sum+=h;const real=Math.min(h,B.enm-B.en);B.en=Math.min(B.enm,B.en+h);u.drain.acc=(u.drain.acc||0)+(S.lab?h:real)/* 시험장은 산신령이 늘 꽉 차 있어 보여 주기용으로 */;(B.dst=B.dst||[]).push({x:e.x,y:e.y-20,t:0,m:.55,w:Math.min(3,1+Math.floor(h/4)),bd:(Math.random()-.5)*60,hit:0})}}/* 맹수: 잡을 때마다 시간 연장은 나중에 스킬 변형으로 넣기로 함 */if(vb&&Math.random()*100<vb){let b=null,d=80;for(const q of B.es)if(q!=e&&!q.dead){const z=Math.hypot(q.x-e.x,q.y-e.y);if(z<d){d=z;b=q}}if(b){FX.on('bolt',e,b);hurt(b,a*.6)}}}
// 방치에서 놓친 요괴는 골드를 훔쳐 간다: 잡을 때 주는 만큼 (금빛 3배, 작은 보스 5배)
const LEAKX=1,leakG=e=>{const g=Math.min(S.gold,Math.round(goldOf(e.k,S.stage)*(e.mini?5:e.el2?3:LEAKX)));S.gold-=g;return g};
function bagSplit(e){/* 보따리에서 혼불 실은 작은 도깨비불 둘이 튀어나온다 */FX.on('splpop',e);for(const dd of [12,-12]){spawn('f',Math.max(PR(e).on*KU,e.d+dd),e.rt);const c=B.es[B.es.length-1];c.bk=1;c.x=e.x+dd*.6;c.y=e.y+(Math.random()-.5)*10}}
function splitW(e){/* 쪼개지는 도깨비불: 죽으면 작은 도깨비불 둘 (작은 건 다시 안 쪼개짐) */e.spl=0;FX.on('splpop',e);for(const dd of [9,-9]){spawn('f',Math.max(PR(e).on*KU,e.d+dd),e.rt);const c=B.es[B.es.length-1];c.x=e.x+dd*.6;c.y=e.y+(Math.random()-.5)*8}}
let TCL=0/* 갈래 발톱이 또 갈라지지 않게 */;function devKill(){/* 개발자: 지금 나와 있는 적을 모두 쓰러뜨린다 (날아오는 중인 건 빼고) */if(!B)return 0;let n=0;for(const e of B.es)if(!e.dead&&!e.tw){hurt(e,1e12);n++}return n}
function hurt(e,a,m=1){if(e.dead)return;const n=a*(1-EN[e.k].def+(e.wd>0?(e.wdx>0?.4:.2):0)/* 쥐 상처: 방어력이 깎인다 (깊은 상처는 두 배) */)*(e.guard>0?.2:1)*(e.arm>0?FORGE.def:1)/* 대장장이가 벼려 준 쇠 갑옷 */*(1+(e.cs>0?e.cv:0)+(e.wk>0?e.wv:0));e.hp-=n;e.hit=.12;FX.on('hit',e,n);if(e.bag&&e.hp>0)while(e.bs<4&&e.hp/e.mx<.8-.2*e.bs){e.bs++;bagSplit(e)}/* 보따리: 맞아서 체력이 줄 때마다 작은 도깨비불이 떨어져 나온다 */
 if(e.hp<=0){e.dead=1;run.kills++;if(e.kbg===6&&upv(6,'hq'))for(const q of S.units)if(q.t==6&&(q.hs||B.iai&&B.iai.u==q)&&(q.hqn|0)<5){q.hqn=(q.hqn|0)+1;q.uc=Math.max(0,q.uc-1)}/* 거두는 칼 */if(e.bl>0&&upv(2,'tsm')){let n=upv(2,'tsm');for(const o of foes(e.x,e.y,50*KU)){if(n<=0)break;if(o==e||o.dead||o.bl>0)continue;o.bl=2.5;o.bld=e.bld;n--;FX.on('bleedpop',o)}}/* 피 냄새: 출혈이 옮는다 */if(S.m.map==0&&MS().st==4&&e.fat&&S.story&&S.story.c13t&&!S.story.c14b&&(S.story.c14n=(S.story.c14n||0)+1)>=2){S.story.c14b=1;hjFill();FX.on('sgglow',{})}/* 1-4: 체력 도깨비를 둘 쓰러뜨리면 첫 가호 */if(e.bag&&S.story&&!S.story.c13k){S.story.c13k=1;FX.on('sgglow',{})}/* 1-3: 보따리 도깨비불을 잡으면 첫 가호 */if(e.spl)splitW(e);if(e.sw=='T')swBurst(e);itDrop();if(S.m.mode!='boss')gainXP(XPM*(e.k=='s'?2.6:e.k=='a'?1.5:1)*(e.el2?6:e.mini?14:1)*(1+.42*(eff()-1)));const g=HR?0:S.m.mode=='boss'?Math.round(goldOf(e.k,S.stage)*m*(e.el2?5:e.mini?.5:1)):e.bag?(S.story&&!S.story.c13k?cardCost()-S.gold:10)/* 첫 가호 값에 딱 맞춤: 카드가 한 번만 뜨게 (넘친 건 깎음) */:(S.m.map==0&&MS().st<=2?0:idleG(e,m)*(e.bk?3:1));if(HR){const g=hrGain(e);S.gold+=g;B.sk=(B.sk||0)+1;if(g>0)FX.on('hrsoul',e,g)}/* 보따리에서 나온 애는 혼불 셋 *//* 수호물이 없는 1-1·1-2는 혼불이 안 모인다 *//* 보따리: 첫 가호 값이 딱 모일 만큼 쏟아진다 */;S.gold+=g;/* 1장은 산신령 앞에 서는 1-3부터 *//* 혼불은 수호물(산신령)이 있어야 모인다: 1장은 1-4부터 *//* 혼불 게이지: 1-1은 꽉 찬 채로 기다렸다가 1-2에서 카드 */;FX.on('kill',e,g);if(S.m.mode!='boss'&&e.el2&&Math.random()<SCR_P){S.scr2=(S.scr2||0)+1;FX.on('scroll',e)}skDrop(e);if(e.k=='b'&&!e.mini){B.over=1}if(e.pg>0&&e.po)plBurst(e)}}
const BSK=[{n:'방망이 내리치기',d:'가까운 지신 셋을 기절시킨다'},{n:'홀리기',d:'가장 센 지신 하나를 홀려 싸우지 못하게 한다'},{n:'되살리기',d:'쓰러진 적 넷을 다시 일으킨다'},{n:'불길',d:'가까운 지신 넷의 공격이 느려진다'},{n:'눈보라',d:'지신 다섯을 잠깐 얼린다'},{n:'그림자 숨기',d:'3초 동안 거의 다치지 않는다'},{n:'저승 심판',d:'가장 센 지신 둘을 묶고 부하를 부른다'},{n:'씨름 메치기',d:'가까운 지신을 메쳐 잠깐 기절시킨다'},{n:'감투 숨기',d:'감투를 써서 3초 동안 거의 다치지 않는다 (출혈 중엔 못 쓴다)'}];
// 보스전 수동 필살기: 게이지가 찬 지신을 누르면 바로 쓴다
const ulReady=u=>u&&u.on&&S.lv[u.t]>=UNLOCK&&!(u.uc>0)&&!u.ul&&!(u.hold>0)&&!(u.st>0)&&!u.w8;
function castUl(u){if(!B||!ulReady(u))return 'no';const e=ultAim(u)||(()=>{let b=null,m=1e9;for(const x of B.es){if(x.dead||x.d<PR(x).on*KU-10)continue;const d=Math.hypot(x.x-u.x,x.y-u.y);if(d<m&&d<rng(u)*1.6){m=d;b=x}}return b})();if(!e)return 'far';u.ul=1;u.ch=0;u.uc=UCD*stat(u.t).c*(coop(u.t,'cd')?.8:1)*ulCd(u.t)*(1-upv(u.t,'cd')-(u.t==3?upv(3,'ycd'):0));u.an=u.ad=ULT;u.w8=ulWind(u);u.cd=ULT;u.ux=e.x;u.uy=e.y;u.f=e.x<u.x?-1:1;B.lu=u.t;FX.on('charge',u);return 1}
// ───── 필살기 갈래: 지신마다 ①은 처음부터, ②는 Lv.12, ③은 보스 두루마리로 연다. 하나만 끼운다 ─────
const ULV=[
 [{f:'dstorm',n:'비수 폭풍',d:'쥐 몸 둘레로 단검 여섯 자루가 회오리처럼 돌며 퍼졌다 돌아온다. 닿는 적을 여러 번 벤다'},{f:'smokeb',n:'연막탄',d:'적이 몰린 곳에 연막탄을 던진다. 7초 동안 연기 안의 적은 모든 공격을 치명타로 맞는다'},{f:'shade',n:'잔영',d:'쥐 둘레에 분신 셋을 8초 동안 세운다. 쥐가 벨 때 분신도 같이 벤다'},{f:'killer',n:'살수',d:'7초 동안 살수가 된다. 공격 속도 +60%, 치명타 확률 +40%, 벤 적은 깊은 상처로 방어력이 두 배로 깎인다'}],
 [{f:'smith',n:'대장간',d:'모루를 깡, 깡, 깡! 두드려 둘레에서 공격력이 가장 높은 지신의 무기를 달군다. 10초 동안 그 지신의 공격력이 50% 오른다'}/* 땅 가르기(cleave)·두더지 잡기(mole)는 빼고 코드만 남겨 둠 */,{f:'skyham',n:'하늘 망치',d:'큰 망치가 거꾸로 하늘에서 떨어진다. 맞은 적은 납작하게 짜부되어 2초 동안 못 움직인다 (보스는 0.8초)'},{f:'goldham',n:'황금 망치',d:'큰 황금 망치를 불러내 적을 내려친다. 맞은 적은 혼불을 조금 내뱉는다'},{f:'hamspin',n:'망치 돌리기',d:'길로 뛰어들어 망치를 양손으로 들고 돈다. 맞은 적은 확률로 맵 밖으로 날아가고, 빨라질수록 더 잘 날아간다. 안 날아간 적은 뒤로 밀쳐진다. 살아남은 적은 시작점부터 다시 걸어온다 (보스는 안 날아감)'}]/* 황소 함성(rally)은 뺌, 코드는 남겨 둠 */,
 [{f:'gcut',n:'가르기',d:'범위 안의 여러 적을 베어 출혈을 입힌다.'},{f:'glare',n:'맹수',d:'6초 동안 베는 적에게 출혈을 입히고, 공격속도가 60% 증가한다.'},{f:'skDrain',n:'흡혈',d:'범위 안에 여러 적을 물어 뜯어 피해의 30% 만큼 수호물의 체력을 채운다.'},{f:'skHunt',n:'피의 사냥',d:'범위 안에 체력 30% 미만인 적을 할퀴어 즉사시킨다. 즉사한 적의 수만큼 8초 동안 공격력이 증가한다.'}],
 [{f:'yeonsa',n:'연사',d:'바람을 모았다가 한 적에게 바람 화살을 서른여섯 발 마구 퍼붓는다. 맞을 때마다 살짝 밀리고 바람 표식이 쌓여, 다섯 개마다 돌풍이 터진다'},{f:'rain',n:'화살비',d:'하늘로 화살을 쏘아 올려 길 위에 화살비를 쏟는다. 맞은 적마다 바람 표식이 쌓인다'},{f:'wguard',n:'바람 장벽',d:'수호물 둘레에 큰 회오리 셋을 일으킨다. 6초 동안 회오리가 수호물을 빙빙 돌며 다가오는 적을 밀어내 가까이 오지 못하게 하고, 밀린 적에게 바람 표식을 쌓는다'},{f:'wtrap',n:'바람 덫',d:'앉은 채 길 위를 휙휙 돌며 덫 세 개를 놓고 돌아온다. 덫을 밟은 적은 센 바람에 길 뒤로 날아가 쓰러지고 바람 표식이 2개 쌓인다'}]/* 화살 폭풍은 뺌, 달빛 가호(moon)는 나중에 다시 쓸 버프 스킬로 남겨 둠 */,
 [{f:'storm',n:'벼락',d:'떠올라 파란 기를 모았다가 3초 동안 벼락을 내리친다. 비에 젖은 적이 맞으면 젖은 적 모두에게 번개가 퍼진다'}/* 원래 있던 용 스킬을 기본으로 */,{f:'chainl',n:'연쇄 번개',d:'노란 번개가 적에서 적으로 튀며 최대 6마리를 잇달아 맞힌다. 비가 오면 12마리까지 더 멀리 튄다'},{f:'shower',n:'소나기',d:'날씨를 바꿔 8초 동안 길 위에 비를 내린다. 젖은 요괴는 번개 공격에 1.5배 아파하고, 맞으면 번개가 다른 젖은 요괴로 퍼진다'}/* 전격 가호(thbless)는 나중에 다시 쓸 버프 스킬로 남겨 둠 */,{f:'thunder',n:'천둥',d:'파란 기를 모았다가 쾅! 천둥소리가 둘레를 뒤흔든다. 맞은 적은 겁에 질려 1.5초 동안 그 자리에 멈춘다'},{f:'cheonroe',n:'천뢰',d:'붉은 번개 다섯 줄기를 하늘로 쏘아 올렸다가, 한 묶음으로 가장 센 적(보스 먼저)에게 내리꽂는다. 감전된 적에겐 1.5배'}],
 [{f:'swamp',n:'독 늪',d:'길을 따라 독을 깐다. 6초 동안 그 위를 걷는 적은 독에 걸리고 느려진다'},{f:'plague',n:'전염병',d:'칼에 병을 묻혀 한 적에게 옮긴다. 둘레 적에게 하나씩 번지고, 걸린 적은 죽을 때까지 낫지 않는다'},{f:'coil',n:'똬리',d:'큰 뱀이 길을 휘감아 안에 든 적을 4초 동안 한곳에 모아 조인다. 뒤에서 오는 적은 길이 막힌다 (보스는 느려지기만 함)'},{f:'petri',n:'석화',d:'메두사가 눈을 번쩍 뜨면 눈을 마주친 적들이 3초 동안 돌로 굳는다. 돌이 깨질 때 피해를 입는다 (보스는 1.5초)'}]/* 함정 구멍(pit)·저주 표식(curse)·마비 덫(ptrap)은 나중에 다시 쓸 수 있게 남겨 둠 */,
 [{f:'iai',n:'일섬',d:'적이 가장 많이 늘어선 한 줄을 단숨에 벤다. 싸우는 동안 가호 카드로 이섬, 삼섬, 사섬, 오섬을 얻으면 일섬 뒤에 차례로 이어진다'}]/* 말은 스킬이 일섬 하나뿐. 나머지는 가호 카드(UPC hc)로만 이어진다. 폴암 휘두르기·질풍·질풍 베기(gallop)는 코드만 남겨 둠 */,
 [{f:'ogeom',n:'오검',d:'검 다섯 자루가 차례로 적에게 꽂힌다. 적이 쓰러지면 남은 검은 바로 옆 적에게 날아간다. 꽂힌 검은 검기로 쌓인다'},{f:'mangeom',n:'난검',d:'검을 수없이 하늘로 쏘아 올리면, 넓은 곳에 화살비처럼 쏟아진다. 땅에 꽂힌 검은 8초 동안 남아, 그 위를 걷는 적을 베고 느리게 한다'},{f:'cheon',n:'천검',d:'검 다섯 자루를 하늘로 쏘아 올리면, 하나로 합쳐진 큰 검이 적 무리 가운데로 내리꽂힌다. 맞은 적은 1초 동안 멈추고, 꽂힌 검이 8초 동안 길을 막는다. 부딪힌 적은 검이 사라질 때까지 얼어붙는다'},{f:'swdance',n:'검무',d:'가장 센 적(보스 먼저) 머리 위에 검 다섯 자루가 서서 7초 동안 마구 찌른다(끝나갈수록 빨라진다). 그동안 검기가 터져도 2자루가 남아 계속 터지고, 끝에 다섯 자루가 한꺼번에 내리꽂혀 꽂힌 검기를 모두 터뜨린다'},{f:'pageom',n:'파검',d:'적 몸에 꽂힌 검과 땅에 박힌 난검·천검을 모두 깨뜨려 터뜨린다. 꽂힌 검이 많을수록 세게 터진다'}],
 [{f:'clones',n:'분신술',d:'제자리에서 분신 여섯을 불러낸다. 분신이 주먹과 발차기를 섞어 여러 적을 두들긴다'},{f:'upper',n:'어퍼컷',d:'맨 앞 적 앞으로 뛰어들어 하늘로 날려 버린다. 날아간 적은 길 시작점에 쿵 떨어진다. 바로 옆 적도 둘까지 같이 날아간다 (보스는 길의 4분의 1만큼만 돌아감)'},{f:'flurry',n:'연타',d:'적 앞으로 뛰어들어 주먹을 마흔 대 넘게 미친 듯이 날리고, 마지막에 센 한 방을 꽂는다. 맞힐 때마다 공격 속도도 빨라진다'},{f:'vital',n:'급소타격',d:'체력이 가장 많은 적 앞으로 뛰어들어 급소를 찬다. 아주 큰 피해를 입히고 1.2초 동안 휘청거리게 한다'}],
 [{f:'lavaCast',n:'용암',d:'길에 용암을 뿜는다. 밟은 적은 화상을 입는다'},{f:'fanfire',n:'불부채',d:'부채를 세 번 크게 휘두른다. 휘두를 때마다 화구 네 개가 적들에게 날아가 터지고 화상을 입힌다'},{f:'fanburn',n:'화상 부채질',d:'부채를 크게 부쳐 화상 입은 적의 불을 확 키운다. 화염에 휩싸인 적은 훨씬 크게 타오르고 아프다. 화상 입은 적이 없으면 가까운 적 셋에게 불을 붙인다'},{f:'phoenix',n:'봉황',d:'적이 몰린 곳 위에 봉황을 불러낸다. 불티가 모여 봉황이 되면 아래로 불을 뿜어 둘레 적을 태운다'}]/* 새벽 울음(dawn)은 나중에 쓸 버프로 남겨 둠 */,
 [{f:'dgmg',n:'난사',d:'기관총을 꺼내 마구 갈긴다. 총알 일흔 발이 사거리 안 적에게 아무렇게나 날아가 맞고, 맞은 적은 조금씩 밀려난다'},{f:'dgshot',n:'샷건',d:'앞으로 산탄을 세 번 쏜다. 가까운 적일수록 더 아프게 맞고 멀리 밀려난다'},{f:'dgnade',n:'수류탄',d:'적이 몰린 곳에 수류탄을 던진다. 펑 터지며 둘레 적을 날려 버린다'},{f:'dgflash',n:'섬광탄',d:'섬광탄을 던져 번쩍! 둘레 적의 눈을 멀게 한다. 5초 동안 공격하지 못하고 비틀거리며 느리게 걷는다 (보스는 2.5초). 수호물을 때리는 적부터 노린다'}]/* 소총 연사(dgrif)·약점 포착(mark)은 빼고 코드만 남겨 둠 */,
 [{f:'axeb',n:'도끼 튕기기',d:'도끼를 던진다. 도끼가 빙글빙글 돌며 범위 안 적들을 차례로 튕겨 맞히고, 더 맞힐 적이 없으면 돌아온다'},{f:'rush',n:'멧돼지 돌진',d:'적이 몰린 길로 뛰어내려 여섯 칸을 거꾸로 달리며 들이받아 밀친 뒤 제자리로 돌아온다'},{f:'chainp',n:'쇠사슬',d:'사슬을 던져 적 최대 다섯 마리를 돼지 앞 길로 끌어온다. 끌려온 적은 잠깐 쓰러진다 (보스는 반만 끌려옴)'},{f:'iwall',n:'철벽',d:'몸을 두 배로 키워 수호물 앞 길을 막고 선다. 돼지 체력이 남아 있는 동안 적이 지나가지 못한다. 체력은 천천히 줄고, 적과 부딪히면 적의 공격력만큼 더 준다. 분노하면 체력 +50% (보스는 느려지기만 함)'}]]/* 도발(taunt)은 놀이터 후보로 */;
// 버프와 저주 필살기
function qi(u){const R=rng(u)*1.6*ulSz(u.t),L=placed().filter(a=>Math.hypot(a.x-u.x,a.y-u.y)<R);for(const a of L){a.ba=8;a.bav=.3}u.hold=.5;FX.on('buff',u,{L,c:'#ffd070',n:'공격 UP'})}
function dawn(u){const L=placed();for(const a of L){a.bs=6;a.bsv=.35}u.hold=.5;FX.on('buff',u,{L,c:'#ff9a50',n:'속도 UP',cry:1})}
function bless(u){const L=placed();for(const a of L){a.st=0;a.imm=6}u.hold=.5;FX.on('buff',u,{L,c:'#bfe6ff',n:'보호'})}
function curse(u){const R=64*ulSz(u.t),L=B.es.filter(e=>!e.dead&&!(e.inv>0)&&Math.hypot(e.x-u.ux,e.y-u.uy)<R+EN[e.k].r*.5);for(const e of L){e.cv=Math.max(e.cs>0?e.cv:0,.4);e.cs=Math.max(e.cs||0,6)}u.hold=.4;FX.on('curse',{x:u.ux,y:u.uy,R,L},u)}
function mark(u){let b=null;for(const e of B.es){if(e.dead||e.inv>0||e.d<PR(e).on*KU-10)continue;if(!b||(e.k=='b')>(b.k=='b')||((e.k=='b')==(b.k=='b')&&e.hp>b.hp))b=e}if(!b)return;b.cv=Math.max(b.cs>0?b.cv:0,.8);b.cs=Math.max(b.cs||0,8);u.hold=.4;FX.on('curse',{x:b.x,y:b.y,R:24,L:[b],big:1},u)}
function rally(u){const L=placed();for(const a of L){a.ba=8;a.bav=Math.max(a.ba>0?a.bav||0:0,.2)}u.hold=.5;FX.on('buff',u,{L,c:'#ff7050',n:'공격 UP',cry:1})}
function gale(u){const R=rng(u)*1.6*ulSz(u.t),L=placed().filter(a=>Math.hypot(a.x-u.x,a.y-u.y)<R);for(const a of L){a.bs=6;a.bsv=.3}u.hold=.5;FX.on('buff',u,{L,c:'#8affd0',n:'속도 UP'})}
function moon(u){const L=placed().filter(a=>a!=u);for(const a of L)if(a.uc>0)a.uc=Math.max(0,a.uc-UCD*stat(a.t).c*.3);u.hold=.5;FX.on('buff',u,{L,c:'#e8e0ff',n:'달빛'})}
function glare(u){/* 맹수 모드: 붉은 기를 몸에 모았다가(0.75초) 붉은 눈 번쩍 → 6초 동안 맹수가 된다. 공격 속도 +60%, 기본 공격이 출혈을 건다 */u.sw=null;u.an=0;u.hold=GL_T+.6;u.cd=Math.max(u.cd||0,GL_T+.6);u.glw={t:0,R:rng(u)*1.3,done:0,sd:Math.random()*1000}}
function glwStep(dt){for(const u of S.units){const g=u.glw;if(g){g.t+=dt;u.cd=Math.max(u.cd||0,.2);if(!g.done&&g.t>=GL_T){g.done=1;FX.on('glare',{x:u.x,y:u.y,R:g.R,f:u.f});u.beast=6;u.cd=Math.min(u.cd,.3);u.hold=0}if(g.t>GL_T+.8)u.glw=null}
  if(u.beast>0){u.beast-=dt;u.bs=.2;u.bsv=Math.max(u.bsv||0,.6)/* 공격 속도 +60% */;if(u.beast<=0)u.beast=0}}}
const GL_T=.75/* 맹수의 눈: 고개 숙이고 눈에 기를 모으는 시간 */;
function taunt(u){const R=rng(u)*1.3*ulSz(u.t),L=B.es.filter(e=>!e.dead&&!(e.inv>0)&&Math.hypot(e.x-u.x,e.y-u.y)<R+EN[e.k].r*.5);for(const e of L){e.cv=Math.max(e.cs>0?e.cv:0,.2);e.cs=Math.max(e.cs||0,2);e.ice=Math.max(e.ice||0,e.k=='b'?.8:2);e.ik=e.k=='b'?.4:0}u.hold=.6;FX.on('curse',{x:u.x,y:u.y,R,L},u);FX.on('buff',u,{L:[u],c:'#ff7050',n:'도발!'})}
// ───── 협동: 둘 다 나가 있으면 켜진다 ─────
const COOP=[{n:'용호상박',a:4,b:2,k:'cd',d:'둘의 필살기 대기 -20%'},{n:'견원지간',a:10,b:8,k:'crit',d:'둘의 급소 확률 +10%'},{n:'첫 두 시간',a:0,b:1,k:'hour',d:'자시·축시에 둘 다 힘 2배'},{n:'새벽 종소리',a:9,b:7,k:'spd',d:'둘의 공격 속도 +12%'},{n:'달리기 시합',a:3,b:6,k:'spd',d:'둘의 공격 속도 +12%'},{n:'독식',a:5,b:11,k:'gold',d:'둘이 잡으면 골드 +20%'}];
const onT=t=>S.units.some(u=>u.on&&u.t==t),coopOn=c=>onT(c.a)&&onT(c.b),coop=(t,k)=>COOP.some(c=>c.k==k&&(c.a==t||c.b==t)&&coopOn(c));
/* 뱀 함정 구멍: 사거리 안에서 산신령에 가장 가까운 요괴 바로 앞 길에 구멍, 같은 길 뒤쪽(25~45%) 아무 데나 나오는 구멍. 5초 동안 지나가는 졸개는 빠져서 뒤로 */
const PIT={dur:5,r:16,back:[.25,.45]};function pit(u){const R=rng(u);let b=null,bp=-1;for(const e of B.es){if(e.dead||e.inv>0||e.d<PR(e).on*KU-10||e.k=='b')continue;if(Math.hypot(e.x-u.x,e.y-u.y)>R)continue;const p=e.d/LR(e);if(p>bp){bp=p;b=e}}if(!b)return;
 const rt=PR(b),L=LR(b),d=Math.min(L-ST_GAP*KU-20*KU,b.d+14*KU),od=Math.max(rt.on*KU+10*KU,d-L*(PIT.back[0]+Math.random()*(PIT.back[1]-PIT.back[0]))),p=at(rt,d),q=at(rt,od),o={id:++eid,rt,d,od,x:p[0],y:p[1],ox:q[0],oy:q[1],t:PIT.dur,n:0};(B.pits=B.pits||[]).push(o);FX.on('pitopen',o)}
function pitStep(dt){if(!B||!B.pits||!B.pits.length)return;for(const o of B.pits){o.t-=dt;if(o.t<=0)continue;for(const e of B.es){if(e.dead||e.k=='b'||PR(e)!==o.rt||e.atS)continue;if(Math.abs(e.d-o.d)<PIT.r*KU&&(e.pitL||0)!=o.id){e.pitL=o.id;e.d=o.od;e.kb=0;o.n++;FX.on('pitfall',{x:o.x,y:o.y,ox:o.ox,oy:o.oy})}}}B.pits=B.pits.filter(o=>o.t>0)}
/* 토끼 회오리(고정): 토끼 바로 앞 길(가장 가까운 점)에 5초 동안 서 있다. 둘레(52) 졸개는 살짝 빨려 오고, 닿으면(22) 0.4초 돌다가 같은 길 뒤쪽(10~35%) 아무 데나로 날아가 1초 기절 */
const TOR={dur:5,pull:90,r:28,hold:.4,back:[.1,.35],sp:75}/* pull·sp: 둘레에서 빨아들이는 거리와 빠르기 (길목 판에서 쓸모 있게 넓힘) */;function tornado(u){/* 토끼 회오리: 사거리 안에서 적이 가장 많이 몰린 곳(보스 5·강한 적 2·졸개 1)의 길 위, 그 무리 조금 앞에 선다 */const R=rng(u),L=B.es.filter(e=>!e.dead&&e.d>=PR(e).on*KU-10&&!e.atS);let b=null,bs=-1;for(const e of L){if(Math.hypot(e.x-u.x,e.y-u.y)>R)continue;let s=0;for(const x of L)if(PR(x)===PR(e)&&Math.abs(x.d-e.d)<TOR.pull*KU)s+=x.k=='b'||x.red==2?5:x.k=='s'?2:1;if(s>bs){bs=s;b=e}}if(SW&&u.swE&&!u.swE.dead)b=u.swE;u.swE=null;if(!b)return;
 const rt=PR(b),near=L.filter(x=>PR(x)===rt&&Math.abs(x.d-b.d)<TOR.pull*KU),dm=near.reduce((m,x)=>m+x.d,0)/near.length;const o={id:++eid,rt,d:clampD(rt,(SW?b.d+40*KU:dm+10*KU)),t:TOR.dur+upv(3,'tor'),a:power(u)*(SW?.35:.6),ux:u.x,uy:u.y};const p=at(rt,o.d);o.x=p[0];o.y=p[1];const W=1.1,FL=.22/* 기를 길게 모아 빠르게 팍 */;u.f=o.x<u.x?-1:1;u.hold=W+1.9/* 회오리가 다 솟을 때까지 시전 자세 (그 뒤엔 다시 활을 쏜다: 끝까지 붙들면 길목 판에서 오히려 손해) */;u.an=u.ad=u.hold;FX.on('tcast',u,{W})/* 화살비처럼 시전 자세로 바람을 모은다 */;later(W,()=>{if(!B)return;const q=at(o.rt,o.d);o.x=q[0];o.y=q[1];(B.tor=B.tor||[]).push(o);FX.on('tornado',o);if(upv(3,'torn')){const o2={...o,id:++eid,d:clampD(o.rt,o.d-60*KU)};const q2=at(o2.rt,o2.d);o2.x=q2[0];o2.y=q2[1];B.tor.push(o2);FX.on('tornado',o2)}/* 쌍회오리 */})/* 회오리 화살(tarrow)은 일단 뺌: 기를 다 모으면 그 자리에서 바로 솟는다 */}
const TORA=.65/* 내던져져 나는 시간 */,TORG=1.45/* 떨어져 누워 있다가(1.2초) 일어나는(0.25초) 시간 */;function torRelease(o){/* 회오리가 사라질 때: 붙잡힌 요괴를 길 앞뒤 사방으로 내던지고(포물선으로 날아가 1초 기절), 남은 바람 표식을 한꺼번에 돌풍으로 터뜨린다 */for(const e of B.es){if(e.twI!=o.id)continue;e.twI=0;e.twV=0;if(e.dead)continue;const L=LR(e),k=(SW?.05+Math.random()*.05/* 쓸기 시험: 던져서 시간 버는 건 조금만 */:.2+Math.random()*.15)*L;e.aD0=e.d;e.aD1=clampD(PR(e),e.d-k)/* 모두 길 뒤쪽(온 쪽)으로 날린다: 앞으로 날리면 오히려 길목을 빨리 지나가 버림 */;e.aS=Math.random()<.5?-1:1;e.air=TORA;e.lnd=o.a*.8/* 떨어질 때 두 번 아프다 */;stunE(e,TORA+TORG+.45)/* 날아가는 동안 + 떨어져 누워 있다 일어난 뒤 잠깐 멍하니 (그동안 못 걷는다) */;if(e.wm>0){const n=e.wm;e.wm=0;FX.on('gust',e);hurt(e,o.a*.25*n)}}FX.on('torend',o)}
function torStep(dt){if(!B)return;for(const e of B.es)if(e.air>0){e.air-=dt;if(e.aD0!=null){const q=1-Math.max(0,e.air)/(e.airM||TORA);e.d=e.aD0+(e.aD1-e.aD0)*q;e.kb=0;e.kf=0;if(e.air<=0){e.aD0=null;e.gnd=TORG;e.airG=0;e.airM=0;if(e.lnd){/* 회오리에 내던져져 땅에 쿵! → 0.3초 뒤 한 번 더 */const a=e.lnd;e.lnd=0;hurt(e,a);FX.on('tland',e);later(.3,()=>{if(!e.dead){hurt(e,a);FX.on('tland',e,{s:1})}})}}}}for(const e of B.es)if(e.gnd>0)e.gnd-=dt;if(!B.tor||!B.tor.length)return;for(const o of B.tor){o.t-=dt;if(o.t<=0){torRelease(o);continue}
 if(o.t<TOR.dur-1.9&&!SW/* 쓸기 시험: 제자리에 선다 */){/* 다 감겨 오른 뒤부터 *//* 다 솟은 뒤: 길을 따라 왔다 갔다 제멋대로 떠돈다 (처음 자리에서 앞뒤 70 안) */if(o.o0==null)o.o0=o.d;if((o.wt=(o.wt||0)-dt)<=0){o.wt=.5+Math.random()*.8;o.wv=(Math.random()<.5?-1:1)*(22+Math.random()*30)*KU;if(Math.abs(o.d-o.o0)>50*KU)o.wv=-Math.sign(o.d-o.o0)*Math.abs(o.wv)/* 너무 멀면 되돌아온다 */}o.d=clampD(o.rt,o.d+o.wv*dt);const p=at(o.rt,o.d);o.x=p[0];o.y=p[1]}
 if((o.tk=(o.tk==null?.3:o.tk)-dt)<=0){o.tk+=.5;for(const e of B.es){if(e.dead||PR(e)!==o.rt||Math.abs(e.d-o.d)>TOR.pull*KU)continue;strike(e,o.a*.3,-1);if(e.k=='b')slowE(e,.6,.55)}}/* 회오리 둘레: 0.5초마다 바람 표식 */
 for(const e of B.es){if(e.dead||e.k=='b'||PR(e)!==o.rt||e.atS||e.twD==o.id||SW&&(e.fat||e.sw=='T'||e.tw))continue;const gap=o.d-e.d;
  if(e.twI!=o.id){if(Math.abs(gap)<(SW?SWR.r:TOR.r)*KU){e.twI=o.id;e.tH=0}else{if(Math.abs(gap)<(SW?SWR.pull:TOR.pull)*KU)e.d+=Math.sign(gap)*Math.min(Math.abs(gap),(SW?SWR.sp:TOR.sp)*KU*dt)/* 둘레는 빨려 온다 */;continue}}
  e.d=o.d;e.kb=0;e.kf=0;e.twV=1;if(e.twS==null||e.twS2!==o.id){e.twS=Math.random()<.5?-1:1;e.twS2=o.id}/* 회오리 꼭대기에 누운 채 빙빙 돈다 (그림은 원래 모습 그대로) */;e.stn=Math.max(e.stn||0,.2)}}B.tor=B.tor.filter(o=>o.t>0)}
/* 말 질풍 베기: 사거리 안 적들이 선 길 구간을 따라 내달리며 그 구간 요괴를 모두 벤다(보스 포함). 벤 요괴는 출혈(4초, 벤 피해만큼 더). 이미 출혈 중이면 남은 출혈 ×1.5를 한 번에 터뜨린 뒤 다시 출혈 */
const GAL={k:1.3,bl:4,blk:1,pop:1.5,pad:16};function gallop(u){const R=rng(u),L=B.es.filter(e=>!e.dead&&!(e.inv>0)&&e.d>=PR(e).on*KU-10&&Math.hypot(e.x-u.x,e.y-u.y)<=R+EN[e.k].r*.5);if(!L.length)return;
 const cnt=new Map();for(const e of L)cnt.set(PR(e),(cnt.get(PR(e))||0)+1);let rt=null,m=0;for(const[k,v]of cnt)if(v>m){m=v;rt=k}const on=L.filter(e=>PR(e)===rt);let d0=Math.min(...on.map(e=>e.d))-GAL.pad*KU,d1=Math.max(...on.map(e=>e.d))+GAL.pad*KU;
 const hit=power(u)*GAL.k,pts=[];for(let d=d0;d<=d1;d+=8*KU)pts.push(at(rt,Math.max(rt.on*KU,d)));const V=B.es.filter(e=>!e.dead&&!(e.inv>0)&&PR(e)===rt&&e.d>=d0&&e.d<=d1);let pops=0;
 for(const e of V){if(e.bl>0){const left=e.bl*e.bld*GAL.pop;e.bl=0;hurt(e,left);pops++;FX.on('bleedpop',e)}if(e.dead||e.inv>0)continue;strike(e,hit,u.t,u);if(e.dead||e.inv>0)continue;e.bl=GAL.bl;e.bld=hit*GAL.blk/GAL.bl}
 FX.on('gallop',{u,pts,n:V.length,pops})}
const CGB=4/* 천검이 길을 막는 시간 */,CGW=.9,CGF=0,CGD=.32,CGOF=[[0,0]]/* 천검: 준비 / (안 씀) / 떨어지는 시간 / 꽂히는 자리 */;
function cheon(u){/* 양 천검: 0~0.45초 검 다섯 자루를 하나씩 하늘로 쏘아 올린다 → 하늘에서 하나로 합쳐진 큰 검이 적 무리 가운데로 내리꽂힌다(땅에 원 표시, 과녁을 따라가다 0.9초에 고정) → 둘레 적에게 큰 피해 + 1초 멈춤 + 밀침 */
 const e=ultAim(u)||frontOf(u,rng(u)*1.4);if(!e)return 0;const sz=ulSz(u.t),A=power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p*1.2,R=50*sz;
 u.f=e.x<u.x?-1:1;u.sw=null;const tot=CGW+CGD;u.hold=tot+.3;u.an=u.ad=tot+.25;u.cd=Math.max(u.cd||0,u.hold+.1);
 const o={e,x:e.x,y:e.y,SP:0,P:null,tot,R,sc:3.6};FX.on('cgup',u,o);
 later(CGW,()=>{if(!e.dead){o.rt=PR(e);o.d=e.d;const p=at(o.rt,clampD(o.rt,o.d));o.x=p[0];o.y=p[1]/* 길 한가운데에 박힌다 (요괴가 정면으로 부딪히게) */}o.P=[[o.x,o.y]];FX.on('cgfall',u,o)});
 later(CGW+CGD,()=>{FX.on('cghit',u,{o,i:0});(B.gsw=B.gsw||[]).push({x:o.x,y:o.y,t:CGK,ref:o,big:1,u,A,zr:null});if(o.rt){const Z={k:'swall',rt:o.rt,d:clampD(o.rt,o.d),r:14,t:CGK/* 검이 박혀 있는 동안 내내 길을 막는다 */,fz:new Set(),a:A*.12,tk:9,age:0,bt:new Map()};zone(Z);B.gsw[B.gsw.length-1].zr=Z}/* 꽂힌 큰 검이 길을 막는다 */;for(const t of foes(o.x,o.y,R)){strike(t,A,u.t,u);if(!t.dead){stunE(t,1);if(t.k!='b'){t.kb=(t.kb||0)+10*KU;t.sq=.35}}}});return 1}
const WWF=.5,WWT=.3,WWS=3,WWR=.35/* 휠윈드: 모으기 / 날아가기 / 돌며 베기 / 돌아오기 */;
function whirl(u){/* 양 회전검: 0~0.5초 머리 위에서 검 다섯 자루가 손잡이를 맞대며 바퀴 모양으로 모여 돌기 시작 → 0.3초 동안 적에게 날아감 → 3초 동안 빙글빙글 돌며 가까운 적을 쫓아 0.2초마다 둘레를 벤다(졸개는 살짝 밀림) → 양에게 돌아와 흩어진다. 그동안 양은 기본 공격을 안 한다 */
 const e=ultAim(u)||frontOf(u,rng(u)*1.4);if(!e)return 0;const sz=ulSz(u.t),R=30*sz*KU,A=power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p*.075,tot=WWF+WWT+WWS+WWR,DT=.05;
 u.f=e.x<u.x?-1:1;u.sw=null;u.hold=WWF+.1;u.an=u.ad=WWF;u.cd=Math.max(u.cd||0,tot);
 const o={x:u.x,y:u.y,tg:e,tot,R,h:1/* 1=머리 위, 0=땅 가까이 */};FX.on('wwup',u,o);u.swBusy=B;let tt=0,hk=0;
 const near=()=>{let c=null,cd=1e18;for(const t of B.es){if(!onP(t)||Math.hypot(t.x-u.x,t.y-u.y)>lr(rng(u)*2))continue;const d=Math.hypot(t.x-o.x,t.y-o.y);if(d<cd){cd=d;c=t}}return c};
 const go=(x,y,sp)=>{const dx=x-o.x,dy=y-o.y,d=Math.hypot(dx,dy);if(d<=sp*DT){o.x=x;o.y=y}else{o.x+=dx/d*sp*DT;o.y+=dy/d*sp*DT}};
 const step=()=>{tt+=DT;if(!B||!u.on){u.swBusy=0;FX.on('wwend',u,o);return}
  if(tt<WWF){o.x=u.x;o.y=u.y;o.h=1}
  else if(tt<WWF+WWT+WWS){if(!o.tg||o.tg.dead||!onP(o.tg))o.tg=near();o.h=Math.max(0,1-(tt-WWF)/WWT);if(o.tg)go(o.tg.x,o.tg.y,tt<WWF+WWT?420*KU:75*KU);
   if(tt>WWF+WWT*.5&&(hk+=DT)>=.2){hk=0;let n=0;for(const t of foes(o.x,o.y,R)){n++;strike(t,A,u.t,u);if(!t.dead&&t.k!='b')t.kb=(t.kb||0)+1.5*KU}if(n)FX.on('wwtick',u,o)}}
  else if(tt<tot){o.h=Math.min(1,(tt-WWF-WWT-WWS)/WWR);go(u.x,u.y,500*KU)}else{u.swBusy=0;FX.on('wwend',u,o);return}
  later(DT,step)};later(DT,step);return 1}
const BDW=.3/* 검무 출발 전 준비 (기 모으기) */,BDT=.35,BDS_=7,BDR=.35,BDG=.3/* 검무: 날아가기 / 에워싸고 찌르기 / 돌아오기 / 찌르기 간격 */;
function swdance(u){/* 양 검무(보스 잡이): 가장 센 적(보스 먼저)에게 검 다섯 자루가 날아가 둘레를 에워싸고 천천히 돈다 → 5초 동안 0.3초마다 한 자루씩 번갈아 파고들어 찌르고 제자리로 → 양에게 돌아온다. 과녁이 죽으면 다음으로 센 적에게 옮겨 간다. 그동안 양은 기본 공격을 안 한다 */
 const e=strongOf(u,rng(u)*3)/* 체력이 가장 많은 적(보스 먼저)을 넓게 찾아 집중 */;if(!e)return 0;const A=power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p*.13,tot=BDT+BDS_+BDR,DT=.05;
 u.f=e.x<u.x?-1:1;u.sw=null;u.hold=BDW+.2;u.an=u.ad=BDW+tot/* 검무 내내 기 모으는 자세 (손에 빛이 모임) */;u.cd=Math.max(u.cd||0,tot+BDW);
 const o={x:e.x,y:e.y,tg:e,tot};u.swBusy=B;let tt=0,gk=0,n=0;FX.on('bdpre',u,o)/* 출발 전 0.55초: 양 둘레 검이 솟아 빠르게 돌며 달아오르고 과녁을 겨눈다 */;
 const step=()=>{tt+=DT;if(!B||!u.on){u.swBusy=0;if(o.tg)o.tg.bdU=null;FX.on('bdend',u,o);return}
  if(tt<BDT+BDS_){if(!o.tg||o.tg.dead||!onP(o.tg)){if(o.tg)o.tg.bdU=null;o.tg=strongOf(u,rng(u)*2);if(o.tg)FX.on('bdmove',u,o)}if(o.tg){o.x=o.tg.x;o.y=o.tg.y;o.tg.bdU=u}
   if(tt>BDT&&(gk+=DT)>=(o.nx||BDG)&&o.tg){gk=0;{const p=Math.min(1,(tt-BDT)/BDS_);o.nx=(.1+Math.random()*.4)*(1-.72*p*p)/* 다음 찌르기까지 무작위, 끝나갈수록 빨라짐 (처음 평균 0.3초 → 끝 평균 0.08초) */};let s=Math.random()*5|0;if(s===o.ls)s=(s+1+(Math.random()*4|0))%5;o.ls=s/* 다섯 자루 가운데 아무거나 (같은 검 연달아 안 함) */;const t=o.tg;FX.on('bdstab',u,{o,s});later(.06,()=>{if(t.dead)return;const c0=t.lcr;strike(t,A,u.t,u);if(t.lcr!==c0)FX.on('bdcr',u,o)})}}
  else if(!o.fin){/* 마무리 일격: 다섯 자루가 한꺼번에 내리꽂히며 꽂힌 검기를 개수와 상관없이 모두 터뜨린다 */o.fin=1;const t=o.tg;FX.on('bdfin',u,o);later(.08,()=>{if(t&&!t.dead){t.bdU=null;gkPop(t,A*3)}})}
  else if(tt>=tot){u.swBusy=0;if(o.tg)o.tg.bdU=null;FX.on('bdend',u,o);return}
  later(DT,step)};later(BDW,()=>{if(!B||!u.on){u.swBusy=0;return}FX.on('bdup',u,o);later(DT,step)});return 1}
function pageom(u){/* 양 파검: 0~0.45초 손을 모아 기를 모으면 양 둘레 검과 사거리 안 적 몸에 꽂힌 검이 모두 푸르게 달아오르고 → 양 둘레 검 다섯 자루가 0.08초 간격으로 먼저 터진 뒤 → 가까운 적부터 0.07초 간격으로 꽂힌 검이 깨지며 터진다. 꽂힌 검 한 자루마다 덤 피해(공격력 기준)가 붙는다. 꽂힌 검이 없으면 쓰지 않는다 */
 const R=lr(rng(u)*2.2),ds=o=>Math.hypot(o.x-u.x,o.y-u.y),L=B.es.filter(e=>onP(e)&&e.gk>0&&ds(e)<=R).sort((a,b)=>ds(a)-ds(b)),GL=(B.gsw||[]).filter(g=>g.t>0)/* 땅에 박힌 검은 거리와 상관없이 모두 */.sort((a,b)=>ds(a)-ds(b))/* 땅에 박힌 난검·천검 검도 */;if(!L.length&&!GL.length)return 0;
 const A=power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p*.12,W=.45;u.sw=null;u.hold=W+.2;u.an=u.ad=W+.15;u.f=(L[0]||GL[0]).x<u.x?-1:1/* 몸에 꽂힌 적이 없으면 땅 검 쪽을 본다 */;for(const g of GL)g.t=Math.max(g.t,3)/* 파검이 터뜨릴 때까지 남아 있게 */;FX.on('pgup',u,{L,W,GL});
 const W2=W+5*.08+.12/* 양 둘레 검 다섯 자루가 먼저 차례로 터진 뒤 */;L.forEach((e,i)=>later(W2+i*.07,()=>{if(e.dead||!(e.gk>0))return;gkPop(e,A*e.gk)}));const W3=W2+L.length*.07+.05;{const SM=GL.filter(g=>!g.big),BG=GL.filter(g=>g.big);const SPN=Math.min(.9,.25+SM.length*.02)/* 터지는 데 걸리는 시간 (검이 많을수록 조금 길게) */;if(SM.length)later(W3,()=>FX.on('gsall',u,{n:SM.length}));for(const g of SM)later(W3+Math.random()*SPN,()=>gswPop(g,A))/* 난검 땅 검은 무작위 순서·무작위 때에 타다닥 터진다 */;BG.forEach((g,i)=>later(W3+(SM.length?SPN+.1:0)+i*.12,()=>gswPop(g,A)))/* 천검 큰 검은 그 뒤에 쾅 */}/* 그다음 땅에 박힌 검들이 가까운 것부터 우수수 터진다 */;u.hold=W2+.2;u.an=u.ad=W2+.15;return 1}
const MGF=8/* 난검: 땅에 꽂혀 있는 시간 (파검으로 터뜨릴 수 있게 길게) */,CGK=8/* 천검 큰 검이 박혀 있는 시간 (길 막기는 CGB초만) */,MGW=.7,MGP=.55,MGN=34,MGT=1.3,MGD=.24/* 만검: 쏘아 올리는 시간 / 다 올라간 뒤 쉬는 시간 / 검 수 / 쏟아지는 시간 / 한 자루 떨어지는 시간 */;
function mangeom(u){/* 양 만검: 0~0.6초 손에서 검이 끝없이 하늘로 쏘아 올라간다 → 땅에 넓은 원 표시(과녁을 따라가다 0.7초에 고정) → 1.3초 동안 검 서른네 자루가 원 안 아무 데나 화살비처럼 쏟아진다. 한 자루마다 작은 피해 */
 const e=ultAim(u)||frontOf(u,rng(u)*1.4);if(!e)return 0;const sz=ulSz(u.t),A=power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p*.1,R=60*sz*KU;
 u.f=e.x<u.x?-1:1;u.sw=null;const tot=MGW+MGP+MGT+MGD;u.hold=MGW+.1;u.an=u.ad=MGW;u.cd=Math.max(u.cd||0,tot);
 const o={e,x:e.x,y:e.y,R,D:null,tot};FX.on('mgup',u,o);
 const F={k:'swfield',x:e.x,y:e.y,t:MGP+MGT+MGD+MGF+.1,m:1,pts:[],a:power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p*.03,tk:0}/* 땅에 꽂힌 검들 위를 걷는 적은 지속 피해 */;(B.nz=B.nz||[]).push(F);o.F=F;
 const rt0=PR(e),d0=e.d;
 later(MGW,()=>{const rt=e.dead?rt0:PR(e),dc=e.dead?d0:e.d;if(!e.dead){o.x=e.x;o.y=e.y}o.D=[];for(let i=0;i<MGN;i++){/* 길 위에만: 과녁이 걷는 길을 따라 앞뒤로 흩뿌리고, 길 폭 안에서만 살짝 옆으로 */const dd=clampD(rt,dc+(Math.random()*2-1)*R*1.3),p=at(rt,dd),q=at(rt,clampD(rt,dd+4)),tx=q[0]-p[0],ty=q[1]-p[1],tl=Math.hypot(tx,ty)||1,side=(Math.random()*2-1)*7*KU;o.D.push({x:p[0]-ty/tl*side,y:p[1]+tx/tl*side,t:MGW+MGP+i/MGN*MGT+Math.random()*.05})}
  for(const s of o.D)later(s.t-MGW+MGD,()=>{const HL=foes(s.x,s.y,16*sz);s.hit=HL.length>0;{const g={x:s.x,y:s.y,t:MGF,ref:s,u,A};F.pts.push(g);(B.gsw=B.gsw||[]).push(g)}/* 땅에 꽂혀 MGF초 남는다 *//* 적에 맞으면 땅이 아니라 그 적 몸에 꽂힌다 */;FX.on('mghit',u,s);for(const t of HL){strike(t,A,u.t,u);if(!t.dead&&t.k!='b')t.sq=.2}});FX.on('mglock',u,o)});return 1}
const OGW=.6/* 오검 준비 시간 */;function ogeom(u){/* 양 오검: 검 다섯 자루가 0.1초 간격으로 차례로 날아가 꽂힌다(마지막 검은 1.6배).
   쏠 때마다 '앞서 쏜 검으로 이미 죽을 적'은 건너뛰고, 직전에 노린 자리에서 가장 가까운 적을 노린다 → 첫 적이 죽으면 남은 검은 바로 옆 적에게.
   날아가는 동안 과녁이 먼저 죽으면 그 자리에서 가장 가까운 적으로 방향을 틀어 조금 늦게 꽂힌다 */
 const R=rng(u)*1.4,b=frontOf(u,R);if(!b)return 0;const A=power(u)/TY[u.t].cd*UL[u.t].k*2.5*stat(u.t).p/5,ORD=[0,2,4,1,3],GAP=.1,pend=new Map();
 const ok=e=>e&&!e.dead&&e.d>=PR(e).on*KU-10&&Math.hypot(e.x-u.x,e.y-u.y)<lr(R),left=e=>e.hp-(pend.get(e)||0)>0;
 const near=(x,y,need)=>{let c=null,cd=1e18;for(const e of B.es){if(!ok(e)||(need&&!left(e)))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<cd){cd=d;c=e}}return c};
 let cur=b,lx=b.x,ly=b.y;u.f=b.x<u.x?-1:1;u.sw=null;u.hold=OGW+GAP*5+.35;u.an=u.ad=OGW+GAP*5+.3/* 손 모은 자세 유지 */;u.cd=Math.max(u.cd||0,OGW+GAP*5+.4);
 FX.on('ogup',u,{e:b})/* 0~0.6초: 검 다섯 자루가 머리 위로 솟아 부채꼴로 서고, 칼끝이 적을 겨눈다 */;later(OGW,()=>FX.on('oggo',u));
 ORD.forEach((s,i)=>later(OGW+i*GAP,()=>{if(!ok(cur)||!left(cur)){const n=near(lx,ly,1)||near(lx,ly,0);if(!n)return;cur=n}const e=cur,dm=A*(i==4?1.6:1);lx=e.x;ly=e.y;pend.set(e,(pend.get(e)||0)+dm);u.f=e.x<u.x?-1:1;
  const o={e,x:e.x,y:e.y,s,cr:0,fin:i==4};FX.on('flysw',u,o);
  const hit=(t,late)=>{pend.set(e,Math.max(0,(pend.get(e)||0)-dm));if(t.dead){if(late)return;const n=near(t.x,t.y,0);if(!n)return;if(o.ref){const f=o.ref;f.sx=t.x/KU;f.sy=t.y/KU-14;f.e=n;f.rq=1/* 빈 자리에서 옆 적으로 다시 날아간다 (시각은 그림 쪽에서 맞춘다) */}later(.12,()=>{if(!n.dead)hit(n,1)});return}const c0=t.lcr;strike(t,dm,u.t,u);if(t.lcr!==c0)FX.on('flycr',t);if(!t.dead&&t.k!='b')t.kb=(t.kb||0)+(i==4?6:2)*KU};
  later(.24,()=>hit(e,0))}));return 1}
function skDrain(u){return NSK['흡혈'].f(u)}function skHunt(u){return NSK['피의 사냥'].f(u)}
// ───── 뱀: 맹독(패시브), 독 늪, 전염병, 똬리, 마비 덫, 코브라 소환 ─────
const PSN_P=.35,PSN_T=4/* 맹독: 때릴 때 독에 걸릴 확률, 남는 시간 */,SWP={t:6,b:110,f:70}/* 독 늪: 시간 / 적 뒤로·앞으로 깔리는 길이 */,COI={t:4,r:64,rr:46,w:.6}/* 똬리: 시간 / 감길 때 고리 반지름 / 다 감긴 둘레 / 감기는 시간 */,PTR={n:3,t:2.5,r:15,life:14}/* 마비 덫: 개수 / 마비 시간 / 밟는 범위 / 남는 시간 */,COB={go:.35/* 발밑에 그림자가 고이는 시간 */,t:7,bt:1.1,slow:.35}/* 코브라: 시간 / 무는 간격 / 걷는 빠르기 */;
const psnE=(e,t,a)=>{const nw=!(e.psn>0);e.psn=Math.max(e.psn||0,t);e.pd=Math.max(e.pd||0,a);if(nw)FX.on('psnin',e)},paraE=(e,t)=>{stunE(e,t);e.para=Math.max(e.para||0,t)}/* 마비: 보스도 똑같이 걸린다 */;
const snkCast=(u,x,c)=>{u.hold=Math.max(u.hold||0,.45);if(x!=null)u.f=x<u.x?-1:1;FX.on('scast',u,c)};
function swamp(u){/* 독 늪: 겨눈 적 자리에서 길을 따라 앞뒤로 독이 번진다. 밟고 있는 동안 독에 걸리고 느려진다 */const e0=ultAim(u)||B.es.find(onP);if(!e0)return 0;const rt=PR(e0),z=ulSz(u.t),d=e0.d+12*KU,d0=Math.max(0,d-SWP.b*z),d1=Math.min(LR(e0)-ST_GAP*KU,d+SWP.f*z),pts=[];for(let q=d0;q<=d1;q+=7){const p=at(rt,q);pts.push([p[0],p[1]])}
 snkCast(u,e0.x);{const c=at(rt,d);FX.on('swthrow',u,{x:c[0],y:c[1]})}const A=dA(u);later(.45,()=>{if(!B)return;const f={rt,d0,d1,dc:d,ic:Math.round((d-d0)/7),sp:.035,t:SWP.t,m:SWP.t,a:A*.06,p:A*.1,tk:.3,pts};(B.pz=B.pz||[]).push(f);FX.on('swamp',f)});return 1}
function plague(u){/* 전염병: 칼에 묻힌 병을 한 적에게 옮긴다. 그 적에게서 둘레로 하나씩 번지고, 죽을 때까지 낫지 않는다 */const t=ultAim(u)||B.es.find(onP);if(!t)return 0;const o={n:0,a:dA(u)*.05};snkCast(u,t.x,'p');FX.on('plthrow',u,t);later(.45,()=>{if(!B||t.dead)return;strike(t,o.a*3,-1);const L=B.es.filter(e=>!e.dead&&e!=t).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y)).slice(0,Math.round((ulSz(u.t)-1)*5));for(const e of[t,...L])infect(e,o);FX.on('plague',t,u)});return 1}
const coiIn=(e,x,y,R)=>((e.x-x)/R)**2+((e.y-y)/(R*.4+10*KU))**2<1/* 눈에 보이는 고리(납작한 동그라미) 안인가 */;
function coil(u){/* 똬리: 적이 가장 많이 들어올 자리를 골라 큰 뱀 몸통이 빙 둘러 감는다. 감기는 순간 안에 있던 적만 가운데로 모아 조이고, 뒤에서 오는 적은 길이 막힌다. 앞서 간 적은 그냥 간다. 보스는 느려지기만 */const z=ulSz(u.t),R0=COI.r*KU*z,RG=lr(rng(u)*1.6);let bst=null,bn=-1;for(const e of B.es){if(!onP(e)||Math.hypot(e.x-u.x,e.y-u.y)>RG)continue;const rt=PR(e);for(const o of[14,-16]){const d=clampD(rt,e.d+o*KU),p=at(rt,d);let n=0;for(const q of B.es)if(!q.dead&&PR(q)===rt&&coiIn(q,p[0],p[1],R0-6*KU))n+=q.k=='b'?.5:q.k=='s'?1.6:1;if(n>bn||n==bn&&d>bst.d){bn=n;bst={rt,d,x:p[0],y:p[1]}}}}
 if(!bst)return 0;snkCast(u,bst.x);const A=dA(u);later(.25,()=>{if(!B)return;const{rt,d,x,y}=bst,rr=COI.rr*KU*z;let ln=d;while(ln>0&&d-ln<rr+8*KU){const p=at(rt,ln);if(!coiIn({x:p[0],y:p[1]},x,y,rr))break;ln-=2*KU}/* 고리 뒤쪽 끝: 여기서 길이 막힌다 */
  B.coil={u,rt,d,x,y,ln,z,t:COI.t+COI.w,m:COI.t+COI.w,a:A*.16,tk:.8,in:new Set(B.es.filter(e=>!e.dead&&PR(e)===rt&&coiIn(e,x,y,R0)))};FX.on('coil',B.coil)});return 1}
function ptrap(u){/* 마비 덫: 체력이 가장 많은 적부터 그 앞길에 덫을 던져 깐다. 밟으면 누구든(보스도) 마비 */const L=B.es.filter(onP).sort((a,b)=>b.hp-a.hp);if(!L.length)return 0;const G2=[];for(const e of L){if(G2.length>=PTR.n)break;const rt=PR(e),d=clampD(rt,e.d+EN[e.k].v*(PR(e).SPD||1)*.5+34*KU),p=at(rt,d);if(d<=e.d+6*KU||G2.some(s=>Math.hypot(s.x-p[0],s.y-p[1])<30*KU))continue;G2.push({rt,d,x:p[0],y:p[1]})}
 if(!G2.length)return 0;snkCast(u,G2[0].x,'y');const A=dA(u)*.3;G2.forEach((s,i)=>{FX.on('ptthrow',u,{x:s.x,y:s.y,w:.15+i*.1});later(.5+i*.1,()=>{if(!B)return;zone({k:'ptrap',rt:s.rt,d:s.d,r:PTR.r*KU,t:PTR.life,a:A});FX.on('ptset',s)})});return 1}
const PET={t:3,b:1.5,n:9,at:.4}/* 메두사가 .34초에 눈을 뜨고, at초부터 굳기 시작 */;
function petri(u){/* 석화: 큰 뱀 눈이 뜨이고, 눈을 마주친 적이 가까운 순서로 발끝부터 돌로 굳는다. 풀릴 때 돌이 깨지며 피해. 보스도 굳지만 짧다 */const R=lr(rng(u)*1.8),L=B.es.filter(e=>onP(e)&&!(e.stoP>0)&&Math.hypot(e.x-u.x,e.y-u.y)<=R).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)).slice(0,Math.round(PET.n*ulSz(u.t)));if(!L.length)return 0;u.eyT=1.2;u.hold=1.25;u.f=L[0].x<u.x?-1:1;const A=dA(u)*.35;FX.on('peye',u);L.forEach((e,i)=>later(PET.at+i*.05,()=>{if(!B||e.dead)return;const t=e.k=='b'&&!e.mini?PET.b:PET.t;stunE(e,t);e.stoP=e.stoM=t;e.stoA=A;FX.on('pet',e)}));return 1}
const cobAim=(x,y,R)=>{let b=null;for(const e of B.es)if(onP(e)&&Math.hypot(e.x-x,e.y-y)<=R&&(!b||e.hp>b.hp))b=e;return b};
function cobra(u){/* 그림자 뱀: 체력이 가장 많은 적 발밑에 그림자가 고이고, 거기서 까만 뱀이 솟는다. 휘감아 느리게 하면서 1.1초마다 꽉 조이고, 그 적이 죽으면 다음으로 체력 많은 적에게 기어간다. 지신은 제자리에서 계속 싸운다 */if(B.cob)return 0;const e=cobAim(u.x,u.y,lr(rng(u)*1.8));if(!e)return 0;snkCast(u,e.x,'d');B.cob={u,e,x:e.x,y:e.y,ux:u.x,uy:u.y,pre:COB.go,t:COB.t,m:COB.t,po:0,bt:1,mv:0,a:dA(u)*.36};FX.on('cobgo',u);return 1}
function snkStep(dt){
 for(const u of S.units)if(u.t==5){/* 똬리·그림자 뱀이 이어지는 동안 뱀은 기를 모은 채 서 있고 공격하지 않는다 */const on=B.coil&&B.coil.u==u||B.cob&&B.cob.u==u&&!(B.cob.po>0)||u.eyT>0;if(u.eyT>0)u.eyT-=dt;u.chn=on?1:0;if(on)u.hold=Math.max(u.hold||0,.12)}
 for(const e of[...B.es]){if(e.stoP>0){e.stoP-=dt;if(e.dead){e.stoP=0;FX.on('petbrk',e)}else if(e.stoP<=0){FX.on('petbrk',e);strike(e,e.stoA,-1)}else{e.stn=Math.max(e.stn||0,.05);e.ice=Math.max(e.ice||0,.05);e.ik=0}}if(e.para>0)e.para-=dt;if(e.coi>0)e.coi-=dt}
 if(B.pz){for(const f of B.pz){f.t-=dt;f.tk+=dt;if(f.tk<.5)continue;f.tk-=.5;const lit=(f.m-f.t)/f.sp*7;for(const e of[...B.es])if(!e.dead&&PR(e)===f.rt&&e.d>=f.d0&&e.d<=f.d1&&Math.abs(e.d-f.dc)<=lit){psnE(e,2.5,f.p);slowE(e,.6,e.k=='b'?.8:.6);strike(e,f.a,-1)}}B.pz=B.pz.filter(f=>f.t>0);if(!B.pz.length)B.pz=null}
 const c=B.coil;if(c){c.t-=dt;c.tk-=dt;const hit=c.tk<=0;if(hit){c.tk=1;FX.on('coilsq',c)}for(const e of[...B.es]){if(e.dead||e.tw||e.air>0||PR(e)!==c.rt)continue;const bs=e.k=='b'&&!e.mini;
   if(!c.in.has(e)){/* 똬리 밖: 앞서 간 적은 그냥 가고, 뒤에서 오는 적은 몸통에 막혀 더 못 온다 (보스는 느려지며 지나감) */const line=c.ln-EN[e.k].r*.4*KU;if(e.d<=line||e.d>c.d)continue;if(bs){slowE(e,.3,.4);continue}e.d=Math.max(line,e.d-260*KU*dt);if(e.d<=line+4&&!(e.iwb>0)){e.iwb=IWB;e.iwm=(7+Math.random()*7)*KU}continue}
   if(bs){if(Math.abs(e.d-c.d)<c.d-c.ln+10*KU)slowE(e,.3,.4);else continue}else{/* 똬리 안: 가운데로 스르르 끌려와 갇힌다 (적마다 조금씩 다른 자리) */const to=c.d+(((e.id||0)*37%5)-2)*.2*(c.d-c.ln);e.d+=(to-e.d)*Math.min(1,dt*4);e.ice=Math.max(e.ice||0,.12);e.ik=0;e.coi=.12}if(hit)strike(e,c.a,-1)}
  if(c.t<=0){FX.on('coilout',c);B.coil=null}}
 const w=B.cob;if(w){if(!w.u.on){B.cob=null;return}
  if(w.pre>0){w.pre-=dt;if(w.e.dead||w.e.gone){const n=cobAim(w.x,w.y,240*KU);if(n)w.e=n}w.x=w.e.x;w.y=w.e.y;if(w.pre<=0)FX.on('cobin',w.e);return}
  if(w.po>0){w.po-=dt;if(w.po<=0)B.cob=null;return}
  w.t-=dt;if(w.e.dead||w.e.gone){const n=cobAim(w.x,w.y,170*KU);if(!n)w.t=Math.min(w.t,.3);else{w.e=n;w.ox=w.x;w.oy=w.y;w.mv=.45;w.bt=.6}}
  if(!w.e.dead){if(w.mv>0){w.mv-=dt;const q=1-Math.max(0,w.mv)/.45;w.x=w.ox+(w.e.x-w.ox)*q;w.y=w.oy+(w.e.y-w.oy)*q}else{w.x=w.e.x;w.y=w.e.y;slowE(w.e,.25,COB.slow);w.e.coi=.12;if(w.t>.3&&(w.bt-=dt)<=0){w.bt=COB.bt;w.bT=1;strike(w.e,w.a,-1);w.e.sq=.3;FX.on('cobsq',w.e)}}}
  if(w.t<=0){FX.on('cobout',w);w.po=.05}}}
const ULF={kickrow:kickGo,cut2,cut3,cut4,cut5,lavaCast,fanburn,phoenix,fanfire,meteor,dgflash,dgrif,dgmg,dgshot,dgnade,smith,mole,cleave,skyham,goldham,hamspin,flurry,upper,vital,petri,swamp,coil,ptrap,cobra,axeb,axes,chainp,iwall,dstorm,smokeb,shade,frenzy,killer,wguard,wtrap,yeonsa,pierce,shower,thbless,thunder,thund,chainl,thcloud,ldragon,cheonroe,pageom,swdance,whirl,mangeom,cheon,ogeom,skDrain,skHunt,gcut,xcut,pit,gallop,tornado,flykick,rally,gale,moon,glare,taunt,qi,dawn,bless,curse,mark,bounce,quake,roar,rain,storm,plague,iai,clones,swing,fireRoad,snipe,leap,rush};
/* 뱀 시전: 먼저 멈춰 서서 독 연기를 피우고(SNG초), 그다음 칼을 휘둘러 스킬이 나간다. 그새 적이 사라졌으면 쿨을 돌려준다 */
const SNG=.6;for(const[f,c]of[['swamp','g'],['plague','d'],['coil','g'],['ptrap','g'],['petri','g'],['cobra','d']]){const fn=ULF[f];ULF[f]=u=>{if(u.t!=5)return fn(u);if(u.sng>0||!B.es.some(onP)||f=='cobra'&&B.cob)return 0;const B0=B;u.sng=1;u.hold=SNG+.1;FX.on('sngather',u,c);later(SNG,()=>{u.sng=0;if(B!==B0||!u.on)return;if(!fn(u)){if(f=='cobra')u.bc=Math.min(u.bc||0,1);else u.uc=Math.min(u.uc||0,1)}});return 1}}

/* ───── 스킬 두루마리: 스킬마다 정해진 두루마리를 주워서 배우고, 겹치면 레벨이 오른다 (지금은 호랑이만) ─────
   base: 처음부터 가진 기본 스킬. pool: 스테이지 번호 % 3 마다 떨어지는 두루마리 둘. SKLV: 레벨이 오르는 장 수 (1·3·6·10장). 레벨마다 재사용 -10% */
/* 제작: rc[스킬]=[두루마리 조각, 출혈석]. 조각은 공용 재료(S.scr2), 출혈석(S.bst)은 피 흘리는 적을 잡을 때만 가끔 나온다 */
const SKR={2:{base:'가르기',st:'bst'/* 출혈석 */,pool:[['가르기','맹수'],['포효','흡혈'],['피의 사냥','맹수']],rc:{'가르기':[8,0],'맹수':[10,1],'포효':[12,0],'흡혈':[12,2],'피의 사냥':[15,3]}},
 7:{base:'오검',st:'ist'/* 빙정석: 얼어붙은 요괴에게서 */,pool:[['오검','난검'],['천검','검무'],['파검','난검']],rc:{'오검':[8,0],'난검':[10,1],'천검':[12,1],'검무':[15,2],'파검':[12,2]}},
 3:{base:'연사',st:'wst'/* 풍정석: 바람 표식이 붙은 요괴에게서 */,pool:[['연사','화살비'],['바람 장벽','회오리'],['바람 덫','바람 장벽']]/* 폭풍의 눈은 다음에 */,rc:{'연사':[8,0],'화살비':[10,1],'바람 장벽':[12,1],'회오리':[12,2],'바람 덫':[12,2]}},
 4:{base:'벼락',st:'lst'/* 뇌정석: 감전되거나 젖은 요괴에게서 */,pool:[['벼락','연쇄 번개'],['소나기','천둥'],['천뢰','연쇄 번개']],rc:{'벼락':[8,0],'연쇄 번개':[10,1],'소나기':[12,1],'천둥':[12,1],'천뢰':[15,3]}}},
STN={bst:'출혈석',ist:'빙정석',lst:'뇌정석',wst:'풍정석'}/* 지신마다 특수 재료 */,STC={bst:e=>e.bl>0,ist:e=>e.frz>0||e.ice>0,lst:e=>e.ec>0||e.wet>0,wst:e=>e.wm>0||e.wmd>0}/* 그 재료가 떨어지는 요괴 */,SKLV=(()=>{/* Lv.1은 1장, Lv.L→L+1은 L/4 올림 장 (Lv.30까지 모두 121장). 값은 그 레벨에 필요한 누적 장 수 */const a=[1];for(let L=1;L<30;L++)a.push(a[L-1]+Math.ceil(L/4));return a})(),SKX=10,SKP_BOSS=.15,SKP_EL=.02,SKPITY=4,BST_P={n:.006,el:.08,b:.4};
function skCraft(t,n){const R=SKR[t]&&SKR[t].rc[n];if(!R)return 'no';const st=SKR[t].st||'bst';if((S.scr2||0)<R[0]||(S[st]||0)<R[1])return 'mat';S.scr2-=R[0];S[st]=(S[st]||0)-R[1];skGive(t,n,null);return 1}
/* 두루마리는 모아 두고(S.sk = 가진 장 수), 레벨업 단추로 써서 올린다(S.skl = 레벨). 기본 스킬은 Lv.1부터 */
function skMig(){if(S.skl)return;S.skl={};for(const k in (S.sk||{})){const[t,n]=k.split(':'),c=(SKR[t]&&SKR[t].base==n?1:0)+S.sk[k],L=SKLV.filter(x=>c>=x).length;S.skl[k]=L;S.sk[k]=Math.max(0,c-(L?SKLV[L-1]:0))}}
const skc=(t,n)=>{skMig();return(S.sk&&S.sk[t+':'+n])||0},skLv=(t,n)=>{skMig();const k=t+':'+n;return S.skl[k]!=null?S.skl[k]:(SKR[t]&&SKR[t].base==n?1:0)},skNeed=L=>L?Math.ceil(L/4):1,skStNeed=L=>Math.floor(L/5)/* 레벨 올릴 때 속성석: Lv1~4는 0개, 5~9는 1개 … 25~29는 5개 (높을수록 많이) */,skHas=(t,n)=>!SKR[t]||skLv(t,n)>=1,
skCdM=(t,n)=>SKR[t]?1-.01*Math.max(0,skLv(t,n)-1):1/* 레벨마다 재사용 -1% */,skDmM=(t,n)=>SKR[t]?1+.02*Math.max(0,skLv(t,n)-1):1/* 레벨마다 피해 +2% */;
const skPool=(t,st)=>{const P=SKR[t].pool;return P[((st==null?S.stage:st)||0)%P.length]};
function skGive(t,n,e){if(!S.sk)S.sk={};const k=t+':'+n;S.sk[k]=(S.sk[k]||0)+1;FX.on('skscroll',{t,n,e,lv:skLv(t,n),nw:0})}
function skUp(t,n){/* 레벨업: 두루마리 skNeed(L)장 + 그 지신 속성석 skStNeed(L)개를 써서 +1 (최대 30) */const L=skLv(t,n),c=skc(t,n),q=skNeed(L),st=SKR[t]&&SKR[t].st,sq=st?skStNeed(L):0;if(L>=30)return 'max';if(c<q||(S[st]||0)<sq)return 'mat';const k=t+':'+n;S.sk[k]=c-q;if(sq)S[st]-=sq;S.skl[k]=L+1;FX.on('skup',{t,n,lv:L+1});return 1}
function skDrop(e){/* 스킬 두루마리 통째로는 드물게 (보스 15%, 정예 2%, 보스 4번 꽝이면 다음은 꼭). 보스는 조각 1~2개. 피 흘리는 적은 출혈석 */if(S.lab)return;const boss0=e.k=='b'&&!e.mini;if(boss0){const n=1+(Math.random()<.4);S.scr2=(S.scr2||0)+n;FX.on('scroll',e)}
  for(const t in SKR){/* 특수 재료: 그 지신이 나와 있고, 요괴가 그 속성에 걸린 채 죽으면 (출혈·얼음·감전/젖음) */const st=SKR[t].st;if(!st||!STC[st](e)||!placed().some(u=>u.t==+t))continue;const p=boss0?BST_P.b:e.el2?BST_P.el:BST_P.n;if(Math.random()<p){S[st]=(S[st]||0)+1;FX.on('bstone',e,{st})}}for(const t in SKR){if(!placed().some(u=>u.t==+t))continue;const boss=e.k=='b'&&!e.mini;if(!boss&&!e.el2)continue;const p=boss?((S.skp||0)>=SKPITY?1:SKP_BOSS):SKP_EL;if(Math.random()<p){const P=skPool(+t);skGive(+t,P[Math.random()*P.length|0],e);if(boss)S.skp=0}else if(boss)S.skp=(S.skp||0)+1}}
/* 치명타: 확률은 지신 기본값(근거리 10%, 원거리 5%) + 급소 패시브 + 협동, 피해는 ×2 고정 *//* 능력치 갈래(GRP): 근=근거리(치명타) · 힘=힘캐(근력) · 원=원거리(사거리) · 마=마법(재시전) */const GRP=['원','힘','근','원','마','마','근','근','힘','마','원','힘'];
const critOf=t=>t!=null&&t>=0&&t<12?(GRP[t]=='근'?10:0)+atv(t,'crit')+(coop(t,'crit')?10:0):0;
/* 재시전(마법 지신): 필살기를 쓰면 recOf% 확률로 재사용 대기가 바로 0. 재시전으로 쓴 필살기에서는 다시 안 터진다 */const recOf=t=>t!=null&&t>=0&&t<12&&GRP[t]=='마'?5:0;function recast(u){if(!recOf(u.t))return;if(u.rcd){u.rcd=0;return}if(Math.random()*100<recOf(u.t)){u.rcd=1;later(.05,()=>{u.uc=0});FX.on('recast',u)}}
const UL2=11;/* ② 여는 레벨(0부터) */
const ulOpen=(t,i)=>SKR[t]?skHas(t,ULV[t][i].n):i==0||!!(S.ub&&S.ub[t]>=i),ulOf=t=>{const L=ULV[t];let i=(S.uv&&S.uv[t])||0;if(!L[i]||!ulOpen(t,i)||WD&&!SW&&t==3&&!S.lab)i=0/* 가로판 토끼: 연사 + 화살비로 정해져 있다 */;return L[i]},ulIdx=t=>ULV[t].indexOf(ulOf(t));
// ───── 두루마리로 필살기 강화: 지신마다 갈래별 단계 (피해·쿨·범위는 단계를 쌓고, 속성·변형은 하나를 고른다) ─────
const UG={dmg:{n:'피해',max:3,c:[1,2,3],d:l=>`필살기 피해 +${l*20}%`},cd:{n:'재사용',max:3,c:[1,2,3],d:l=>`필살기 대기 -${l*10}%`},sz:{n:'범위',max:2,c:[2,3],d:l=>`필살기 범위 +${l*25}%`},el:{n:'속성',max:2,pick:['불','얼음'],c:[3,3],d:l=>l==1?'모든 공격에 불 (화상, 얼음 요괴에 강함)':l==2?'모든 공격에 얼음 (느리게, 불 요괴에 강함)':'불 또는 얼음을 고른다'},shape:{n:'변형',max:2,pick:['메아리','집중'],c:[4,4],d:l=>l==1?'필살기가 잠시 뒤 60% 힘으로 한 번 더':l==2?'범위 -30%, 피해 +50%':'메아리 또는 집중을 고른다'}};
const ugv=(t,k)=>S.ug&&S.ug[t]&&S.ug[t][k]||0;
const ulDmg=t=>(1+.2*ugv(t,'dmg'))*(ugv(t,'shape')==2?1.5:1)*skDmM(t,ulOf(t).n)*(1+.25*mlv(t)),ulCd=t=>(1-.1*ugv(t,'cd'))*skCdM(t,ulOf(t).n),ulSz=t=>(1+.25*ugv(t,'sz'))*(ugv(t,'shape')==2?.7:1)*(1+.25*mlv(t));
function ugCost(t,k,pick){const g=UG[k],l=ugv(t,k);if(g.pick)return l?g.c[0]:g.c[0];return l>=g.max?null:g.c[l]}
function ugBuy(t,k,pick){const g=UG[k];if(!S.ug)S.ug=Array.from({length:12},()=>({}));const L=S.ug[t];const l=L[k]||0;const c=g.pick?g.c[0]:l<g.max?g.c[l]:null;if(c==null)return 'max';if(g.pick&&l==pick)return 'have';if((S.scr2||0)<c)return 'scroll';S.scr2-=c;L[k]=g.pick?pick:l+1;return 1}
function buyP(t,i,sc){if(pOpen(t,i))return 'have';const c=PCOST[i];if(sc&&S.scr2>0)S.scr2--;else{if(S.gold<c)return 'gold';S.gold-=c}if(!S.pb)S.pb=Array.from({length:12},()=>[]);S.pb[t].push(TREE[t][i]);return 1}
function buyU(t,i,sc){if(ulOpen(t,i))return 'have';if(SKR[t])return 'skr';if(i>1&&!ulOpen(t,i-1))return 'order';const c=UCOST[i];if((S.scr2||0)<c)return 'scroll';S.scr2-=c;if(!S.ub)S.ub=Array(12).fill(0);S.ub[t]=i;return 1}
// ───── 자리: 킹덤 러쉬처럼 맵마다 정해 둔 자리가 처음부터 다 열려 있다. 몇 명 세울지는 산신령 레벨(shCap)로만 정한다 ─────
const soOf=pi=>plan(pi).spots.map((_,i)=>i);
const seatOpen=i=>S.m.mode=='boss'||soOf(mapOf()).includes(i),seatCost=i=>{const n=soOf(mapOf()).length,k=seats()[i]&&seats()[i][3];return Math.round(60*Math.pow(1.3,n-2)*(k?1.5:1)*(1+.08*chIdx())/5)*5};
function buySeat(i){if(seatOpen(i))return 'have';const c=seatCost(i);if(S.gold<c)return 'gold';S.gold-=c;soOf(mapOf()).push(i);if(mapOf()>=20)S.son=Math.max(S.son||2,soOf(mapOf()).length);seat();return 1}
// 수호신당 기운과 챕터 보상
const WVN=()=>HR&&!S.lab?(HRV[MS().st]||HRV[21]).length:SW?(globalThis.SWONLY?1:SWV.length)/* 쓸기 시험: 적어 둔 웨이브만큼 */:WD&&S.m.mode!='boss'&&S.m.map==0&&!S.lab&&MS().st>=7&&TUTW[MS().st]?TUTW[MS().st].length/* 가로판 1-6부터: 적어 둔 웨이브만큼 */:S.m.mode!='boss'&&S.m.map==0&&!S.lab&&MS().st<=6?(MS().st<=3?3:MS().st>=5?10:7):12/* 1-1~1-3은 3웨이브 *//* 웨이브 수: 1-1은 7개 */,FARMM=()=>S.m.mode!='boss'&&S.m.map==0&&MS().st==1/* 1-1 당근밭 */,ROADM=()=>S.m.mode!='boss'&&S.m.map==0&&MS().st==2/* 길목 목숨 줄은 1-2만 *//* 1-2~1-4 산신령으로 오르는 길: 수호물 없음, 지나가면 목숨이 준다 */,ROADL=10/* 길목 체력: 지나갈 때마다 한 칸 (체력바로 보임) */,enMax=()=>(30+tgv('en'))*10/* 산신령 체력: 300 + 태극 (요괴가 앞에서 때려 깎는다) */,chIdx=()=>S.m.map*CHN+Math.min(CHN,MS().st)-1,clearG=()=>Math.round(40*Math.pow(1.1,chIdx())*(bossSt()==2?3:bossSt()==1?1.6:1));
// 방치 골드: 처치는 조금, 정예는 많이, 웨이브 끝마다 금화
const SCR_P=.1,idleG=(e,m=1)=>{const k=1+.1*chIdx();return Math.round((e.el2?22*(1+.13*chIdx()):(e.k=='s'?2:1)*k)*m)},waveG=()=>Math.round(6*(1+.12*chIdx()));
// 정예 속성: 처음 두 챕터는 없고, 챕터가 오를수록 잦아진다
const elOdds=()=>Math.max(0,Math.min(.85,(chIdx()-4)*.04));
function setUl(t,i){if(!ULV[t][i])return 0;if(!ulOpen(t,i))return 'lock';if(!S.uv)S.uv=Array(12).fill(0);S.uv[t]=i;return 1}
// 보스를 이기면 두루마리: 아직 안 열린 ③을 하나 연다 (없으면 골드로)
function scroll(){if(!S.scr)S.scr=Array(12).fill(0);const L=[];for(let t=0;t<12;t++)for(let i=2;i<ULV[t].length;i++)if(!ulOpen(t,i))L.push([t,i]);if(!L.length)return null;const[t,i]=L[Math.random()*L.length|0];S.scr[t]=Math.max(S.scr[t],i);return{t,i,n:ULV[t][i].n}}
// 다음 웨이브 일찍 부르기 (킹덤러시): 남은 초만큼 골드, 필살기 게이지도 그만큼 찬다
const canCall=()=>!!B&&S.m.mode!='boss'&&!B.over&&!B.bw&&B.h>=0&&B.h<11&&!B.q.length;
function callNext(){if(!canCall())return 0;const left=(B.h+1)*HL-B.t;if(left<.5)return 0;const g=Math.round(left*(1+.3*chIdx()));S.gold+=g;B.t=(B.h+1)*HL;for(const u of placed())if(u.uc>0)u.uc=Math.max(0,u.uc-left*.6);FX.on('called',g);return g}
function bossSkill(e){const L=placed().filter(u=>!(u.st>0)&&!(u.imm>0)),by=[...L].sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y)),top=[...L].sort((a,b)=>atk(b)/TY[b.t].cd-atk(a)/TY[a.t].cd),hold=(A,t,k)=>{for(const u of A){u.st=t;u.sk0=k;u.an=u.w8=u.ul=0}return A},back=(n,m)=>{const R=[];for(let i=0;i<n;i++){const q=spawn(i%3?'n':'f',Math.max(PR(e).on*KU,e.d-12-i*16),e.rt||0);q.hp*=m;R.push(q)}return R};let R=[];const v=e.sv?e.sv[(e.si++)%e.sv.length]:e.v;
 if(v==0)R=hold(by.slice(0,3),2.2,'stun');if(v==1)R=hold(top.slice(0,1),4.5,'charm');if(v==2)R=back(Math.min(4,run.kills),.6);if(v==3){R=by.slice(0,4);for(const u of R)u.slow=5}if(v==4)R=hold([...L].sort(()=>Math.random()-.5).slice(0,5),2.4,'ice');if(v==5)e.guard=3;if(v==8&&!(e.bl>0)){e.guard=3.5;e.inv=3.5}/* 감투 숨기: 출혈 중엔 못 쓴다 */;if(v==6){R=hold(top.slice(0,2),4,'seal');back(4,.8)}
 FX.on('bskill',{x:e.x,y:e.y,v,k:'b'},R)}
// ───── 산신령 (동상): 골드로 강화하고, 고유 스킬 둘 (가호=버프, 노여움=위기 때만) ─────
/* 산신령 고유 스킬 셋: 가호(지신 버프) · 저주(요괴 약화) · 산사태(졸개 쓸어버림). 쿨 3~4분, 쓸 때 혼불을 낸다. 산마다 센 스킬이 다르다 */
/* 산신령 고유 스킬 셋 = 산신령 지키기: 결계(몇 초 안 맞음) · 회복(체력 채움) · 대지 울림(붙은 요괴를 크게 밀어내고 기절, 화끈하게). 쿨 3~4분, 혼불로 쓴다. 공격은 지신 몫 */
const SGK={b:{n:'결계',e:'안 맞음',c:150,cd:180,dur:8},c:{n:'기운 회복',e:'체력 채움',c:150,cd:180},w:{n:'대지 울림',e:'크게 밀침',c:300,cd:240}};
const SGF=[{b:1.5,c:1,w:1},{b:1,c:1.5,w:1},{b:1,c:1,w:1.5}],sgf=k=>(SGF[S.m.map]||SGF[0])[k]/* 산마다 센 스킬: 1장 결계, 2장 회복, 3장 대지 울림 */;
const sgDesc=k=>{const f=sgf(k);return k=='b'?`${Math.round(SGK.b.dur*f)}초 동안 수호물이 맞아도 다치지 않는다`:k=='c'?`수호물 체력을 ${Math.round(25*f)}% 채운다`:`땅을 크게 울려 수호물 가까이 온 요괴를 멀리 밀어내고 ${f>1?3:2}초 기절시킨다. 졸개는 체력도 크게 깎인다`};
const SGU={},sgo=()=>{const o=S.sg||(S.sg={});o.cd=o.cd||{};for(const k in SGK)o.cd[k]=o.cd[k]||0;return o},SGL=k=>0,SGV=k=>0,sgCost=k=>Math.round(SGK[k].c*Math.pow(1.1,chIdx())/10)*10;
const sgBuff=()=>1,sgAtk=t=>(1+tgv('at')/100),sgSpd=()=>1;
function sgUp(){return 'no'}function sgLearn(){return 'have'}
function sgCast(k){const s=SGK[k],o=sgo();if(!B||B.over||FARMM()||ROADM())return 'no'/* 당근밭·길목엔 산신령이 없다 */;if(o.cd[k]>0)return 'cd';const c=sgCost(k);if(S.gold<c)return 'gold';S.gold-=c;o.cd[k]=s.cd;const f=sgf(k);
 if(k=='b'){B.sgbar=s.dur*f;B.sgbm=B.sgbar;FX.on('sgbarrier')}
 else if(k=='c'){const h=Math.round(B.enm*.25*f);B.en=Math.min(B.enm,B.en+h);FX.on('sgheal2',h)}
 else{const L=B.es.filter(e=>!e.dead&&e.d>=PR(e).on*KU-10&&e.d/(PR(e).LEN*KU)>.55);for(const e of L){const bs=e.k=='b';e.atS=0;e.stn=Math.max(e.stn||0,bs?1:(f>1?3:2));e.kb=(e.kb||0)+(bs?60:220)*f*KU;e.sq=.4;if(!bs)strike(e,.18*e.mx,-1)}FX.on('sgquake',L.length)}return 1}
/* 자동 진행 때 산신령 일: 2초마다 본다. 일부러 조금 둔하게 (30%는 넘긴다)
 ① 빈 자리가 있으면 쉬는 지신 중 레벨 높은 순으로 내보낸다
 ② 혼불이 '자리값 + 비상금(스킬 한 번 값)'을 넘으면 자리를 올린다
 ③ 스킬은 위기 때: 산사태=졸개가 많이 몰리거나 새기 직전 / 저주=보스나 큰 무리 / 가호=보스나 무리 + 지신 3명 이상
    자리가 덜 찼으면 위험하지 않을 땐 스킬보다 자리에 혼불을 아낀다 */
let asT=0;const ASG={every:2,skip:.3};
function autoSG(dt){return null/* 수호물 스킬은 뺐다 (혼불은 강화 카드에) */;if(S.lab)return null;if(!S.au||!S.au.p||S.m.mode=='boss'||!B||B.over)return null;if((asT-=dt)>0)return null;asT=ASG.every;const out={};
 if(S.m.pick.length<shCap()){const r=[...Array(12).keys()].filter(t=>!S.m.pick.includes(t)).sort((a,b)=>S.lv[b]-S.lv[a])[0];if(r!=null&&togglePick(r))out.put=r}
 const es=B.es.filter(e=>!e.dead&&e.d>PR(e).on*KU-10),boss=es.some(e=>e.k=='b'),lowL=B.en<=B.enm*.5,pg=e=>e.d/(PR(e).LEN*KU),leak=es.filter(e=>pg(e)>.7).length,n=es.filter(e=>e.k!='b').length,att=es.filter(e=>e.atS),an=att.filter(e=>e.k!='b').length,ab=att.some(e=>e.k=='b'),danger=lowL||leak>=3||att.length>0,farm=!!MS().farm;if(att.length)asT=1/* 산신령이 맞는 중: 1초마다 본다 */;
 if(shCap()<SH_MAX&&S.gold>=shCost()+(danger?sgCost('w'):sgCost('b'))&&Math.random()>ASG.skip&&shUp()===1)out.cap=shCap();
 if(!att.length&&(Math.random()<ASG.skip||(farm&&!lowL)))return out/* 산신령이 맞는 중엔 머뭇거리지 않는다 *//* 앞 판 반복 중엔 기운이 반 아래일 때만 */;const o=sgo(),ok=k=>!(o.cd[k]>0)&&S.gold>=sgCost(k);let k=null;
 if(ok('c')&&B.en<=B.enm*.45)k='c'/* 회복: 체력 반 아래 */;else if(ok('w')&&(an>=3||(att.length>=1&&lowL)||(leak>=4&&n>=5)))k='w'/* 대지 울림: 붙은 졸개가 몰리거나 위기 */;else if(ok('b')&&!(B.sgbar>0)&&(ab||att.length>=3))k='b'/* 결계: 보스가 때리거나 셋 이상 */;
 if(k&&!danger&&shCap()<SH_MAX&&S.gold-sgCost(k)<shCost())k=null;
 if(k&&sgCast(k)===1)out.sk=k;if(S.inv&&S.inv.length&&(n>=4||boss||att.length)){const k=S.inv[0],L=placed().filter(u=>!u.it);let best=null,bv=0;for(const u of L){const R=rng(u);let c=0,dp=0,bb=0;for(const e of es){if(Math.hypot(e.x-u.x,e.y-u.y)<=R+EN[e.k].r*.5){c+=e.atS?3:1;dp+=pg(e);if(e.k=='b')bb=1}}if(!c)continue;const pw=atk(u);const v=k=='rage'||k=='fire'||k=='clone'?pw*(1+bb)*Math.min(c,3):k=='bolt'?c*c*(1+bb):(c+dp*2)*(1+bb);if(v>bv&&(c>=2||bb)){bv=v;best=u}/* 산신령을 때리는 요괴는 3마리로 친다 */}if(best&&useIt(0,best))out.it=best}return out}
/* 아이템 구슬: 판 중 요괴를 잡으면 가끔(8%, 10초에 하나까지) 아래 칸(최대 6)에 쌓인다. 지신에게 놓으면 12초 동안 그 힘 */
const ITK={rage:{n:'광폭 부적',d:'3초 동안 공격 속도 +300%',c:'#ff6a6a',ic:'rush',dur:3},fire:{n:'불꽃 부적',d:'5초 동안 불주먹·불칼: 공격력 +60%, 맞은 적이 불탄다',c:'#ff8a50',ic:'fire',dur:5},bolt:{n:'번개 부적',d:'5초 동안 칠 때마다 옆 적에게 전기가 튄다',c:'#ffe08a',ic:'bolt',dur:5},ice:{n:'얼음 부적',d:'5초 동안 맞은 적이 크게 느려진다',c:'#9fe8ff',ic:'ice',dur:5},wind:{n:'바람 부적',d:'5초 동안 칠 때마다 적을 뒤로 밀친다',c:'#b0ffc8',ic:'wind',dur:5},clone:{n:'분신 부적',d:'5초 동안 지신이 둘이 되어 같이 때린다 (공격력 두 배)',c:'#c8a0ff',ic:'clone',dur:5}},IT_DUR=5,IT_MAX=4,IT_P=0/* 부적은 뺐다 (되살리려면 .08) */,IT_GAP=10;
/* 부적이 붙은 지신이 칠 때: 불=불태움, 얼음=느려짐, 번개=옆 요괴에게 튐(절반 피해), 바람=뒤로 밀침(보스는 조금) */
function itHit(e,a,u){const k=u.it.k;if(k=='fire'){e.burn=2;e.bd=Math.max(e.bd||0,a*.15);FX.on('ithit',{x:e.x,y:e.y,k})}else if(k=='ice'){if(!(e.ice>0)){e.ice=1.1;e.ik=e.k=='b'?.75:.45}FX.on('ithit',{x:e.x,y:e.y,k})}else if(k=='wind'){e.kb=(e.kb||0)+(e.k=='b'?10:45);e.sq=.25;FX.on('ithit',{x:e.x,y:e.y,k})}else if(k=='bolt'){let b=null,m=110;for(const o of B.es){if(o==e||o.dead||o.d<PR(o).on*KU-10)continue;const d=Math.hypot(o.x-e.x,o.y-e.y);if(d<m){m=d;b=o}}if(b){hurt(b,a*.5);FX.on('itzap',{x:e.x,y:e.y,x2:b.x,y2:b.y})}}}
function itOn(u,k){return !!(u&&u.it&&u.it.k==k&&u.it.t>0)}
function itDrop(){if(!B||S.m.mode=='boss')return;S.inv=S.inv||[];if(S.inv.length>=IT_MAX||(B.itc||0)>0||Math.random()>=IT_P)return;const ks=Object.keys(ITK),k=ks[Math.random()*ks.length|0];S.inv.push(k);B.itc=IT_GAP;FX.on('itget',k)}
function useIt(i,u){const k=(S.inv||[])[i];if(!k||!u||!u.on)return 0;S.inv.splice(i,1);const d=ITK[k].dur;u.it={k,t:d,m:d};FX.on('ituse',u);return 1}
/* 산신령 스스로 지키기: 3초마다 지팡이로 땅을 쳐서 앞에 붙은 요괴를 조금 깎고 살짝 밀어낸다 (아주 약하게 — 지신이 지켜야 한다) */const ST_GAP=54,SG_DEF={every:3,dmg:.05,boss:.015,kb:18};
function sgDefend(dt){if(!B||S.m.mode!='idle'||B.over||FARMM()||ROADM())return;if((B.sgd=(B.sgd==null?SG_DEF.every:B.sgd)-dt)>0)return;const L=B.es.filter(e=>!e.dead&&e.atS);if(!L.length){B.sgd=.5;return}B.sgd=SG_DEF.every;for(const e of L){const bs=e.k=='b';hurt(e,e.mx*(bs?SG_DEF.boss:SG_DEF.dmg));if(!bs){e.kb=(e.kb||0)+SG_DEF.kb*KU;e.atS=0}}FX.on('sgdef',L.length)}
/* ───── 스킬 시험장: 지신 하나만 놓고, 요괴가 길에 계속 나오고, 스킬 5개를 버튼으로 바로 터뜨린다 (쿨·조건 무시). 산신령은 안 다친다. 원래 판·레벨은 나갈 때 되돌린다 ───── */
/* ───── 새 스킬 시제품 22개: 시험장에서 눌러 보는 용도. 움직임·수치는 나중에 다듬는다 ───── */
const stunE=(e,t)=>{e.stn=Math.max(e.stn||0,t);e.ice=Math.max(e.ice||0,t);e.ik=0};
const slowE=(e,t,k)=>{if(!(e.ice>0)||e.ik>k)e.ik=k;e.ice=Math.max(e.ice||0,t)};
const frzE=(e,t)=>{/* 얼리기: 꼼짝 못 함(멈춤과 같음) + 얼음 그림 */const was=e.frz>0;stunE(e,t);if(!was)e.frzS=0;e.frz=Math.max(e.frz||0,t);if(!was)FX.on('frz',e)};
const onP=e=>!e.dead&&!e.tw&&!(e.inv>0)/* 감투로 숨은 적은 노릴 수 없다 */&&e.d>=PR(e).on*KU-10;
const foes=(x,y,R)=>B.es.filter(e=>onP(e)&&Math.hypot(e.x-x,e.y-y)<=R+EN[e.k].r*.5);
const lr=R=>S.lab?1e9:R/* 시험장: 사거리 무시 */;
const frontOf=(u,R)=>{let b=null,bp=-1;for(const e of foes(u.x,u.y,lr(R))){const p=e.d/LR(e);if(p>bp){bp=p;b=e}}return b};
const strongOf=(u,R)=>{let b=null,bs=-1;for(const e of foes(u.x,u.y,lr(R))){const s=(e.k=='b'?1e12:0)+e.hp;if(s>bs){bs=s;b=e}}return b};
function nearD(rt,x,y){let bd=rt.on*KU,bm=1e18;const L=rt.LEN*KU;for(let d=rt.on*KU;d<L-ST_GAP*KU;d+=4*KU){const q=at(rt,d),m=Math.hypot(q[0]-x,q[1]-y);if(m<bm){bm=m;bd=d}}return bd}
const clampD=(rt,d)=>Math.max(rt.on*KU,Math.min(rt.LEN*KU-ST_GAP*KU-6,d));
const zone=o=>{const p=at(o.rt,o.d);o.x=p[0];o.y=p[1];o.m=o.t;(B.nz=B.nz||[]).push(o);return o};
const later=(t,f)=>(B.nq=B.nq||[]).push({t,f});
const ring=(x,y,r,c,m=.45)=>(B.nr=B.nr||[]).push({x,y,r,c,t:m,m});
const bolt=(pts,c)=>(B.nl=B.nl||[]).push({pts,c,t:.3,m:.3});
const pop=(x,y,c,s,n,v)=>FX.on('nsk',{x,y,c,s,n,v});
const NSK={
 '이섬':{c:0,d:'가호 카드로 얻는다 (먹빛). 일섬 뒤에, 적이 몰린 곳을 X자로 두 번 벤다. 겹치는 가운데는 한 번 더 터진다',f:u=>iai(u,1)},
 '삼섬':{c:0,d:'이섬을 얻은 뒤 가호 카드로 얻는다 (쪽빛). 이섬 뒤에, 흩어진 적 셋 사이를 옮겨 다니며 하나씩 벤다',f:u=>iai(u,2)},
 '사섬':{c:0,d:'삼섬을 얻은 뒤 가호 카드로 얻는다 (금빛). 삼섬 뒤에, 가장 센 적 하나를 사방에서 네 번 벤다',f:u=>iai(u,3)},
 '오섬':{c:0,d:'사섬을 얻은 뒤 가호 카드로 얻는다 (적빛). 마지막에 온 세상이 멈추고 줄 다섯 개가 그어진 뒤, 칼을 거두는 순간 한꺼번에 베인다',f:u=>iai(u,4)},
 '도발':{c:'b',cd:20,d:'둘레 적을 2초 붙잡고 받는 피해 +20%',f(u){taunt(u);return 1}},
 '난무':{c:'b',cd:22,d:'제자리에서 빛처럼 적에게 오가며 일곱 번 벤다',f(u){bounce(u);return u.chain?1:0}},
 '연막탄':{c:'b',cd:26,d:'연기 속 적이 4초 동안 길을 잃고 제자리를 헤맨다',f(u){const b=frontOf(u,rng(u)*1.2);if(!b)return 0;const rt=PR(b);zone({k:'smoke',rt,d:b.d,r:42,t:4});pop(b.x,b.y,['#b8b0c0','#6a6470','#ffffff'],'pop',18,70);return 1}},
 '쥐떼':{c:'b',cd:28,d:'쥐 무리가 길을 따라 거꾸로 달리며 적을 갉아 먹는다',f(u){const b=frontOf(u,rng(u)*1.5);if(!b)return 0;const rt=PR(b),d0=clampD(rt,nearD(rt,u.x,u.y)+60*KU);zone({k:'rats',rt,d:d0,d1:rt.on*KU,sp:(d0-rt.on*KU)/2.6,r:18,t:2.6,a:power(u)*.5,hit:new Map()});return 1}},
 '뿔 받기':{c:'u',cd:12,d:'맨 앞 적을 뿔로 받아 길 뒤로 날린다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;u.f=b.x<u.x?-1:1;strike(b,power(u)*2.5,1,u);if(!b.dead){b.kb=(b.kb||0)+(b.k=='b'?40:170)*KU;b.atS=0;stunE(b,1)}pop(b.x,b.y,['#ffd070','#ffffff','#a06030'],'pop',14,120);ring(b.x,b.y,26,'#ffd070');return 1}},
 '철벽':{c:'b',cd:30,d:'소가 길로 나가 6초 동안 길을 막고 버틴다. 막힌 적을 되받아친다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;const rt=PR(b);zone({k:'wall',rt,d:clampD(rt,b.d+24*KU),r:16,t:6,a:power(u)*.6,tk:0});pop(b.x,b.y,['#c08040','#ffd070'],'charge',10,60);return 1}},
 '흡혈':{c:'u',cd:14,d:'범위 안에 여러 적을 물어 뜯어 피해의 30% 만큼 수호물의 체력을 채운다.',f(u){/* 칼날에 피가 차오르는 동안(0~0.4) 범위 안 요괴 위에 입 벌린 호랑이가 하나씩 뜬다 → 0.7초에 한꺼번에 콱 → 피 도트가 산신령으로 */const L=foes(u.x,u.y,lr(rng(u))).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)).slice(0,12);if(!L.length)return 0;u.sw=null;u.an=0;u.dr0={t:0};u.hold=.85;FX.on('drainon',{x:u.x,y:u.y});FX.on('chuff',{x:u.x,y:u.y});const gap=Math.min(.06,.42/L.length);
  L.forEach((e,i)=>later(.1+i*gap,()=>{if(e.dead)return;/* 호랑이가 뜬 요괴는 그 자리에 붙잡힌다 (그림이 밀리지 않게) */if(e.k!='b')stunE(e,.85-.1-i*gap+.4);FX.on('biteopen',{e,x:e.x,y:e.y})}));
  later(.85,()=>{u.dr0=null;u.hold=0/* 자세 끝: 칼끝 하늘빛 기운(hold 그림)이 안 남게 */;let sum=0;for(const e of L){if(e.dead)continue;const hp0=e.hp;strike(e,power(u)*2.2,2,u);e.sq=.45;e.fh=1;if(e.k!='b'&&!e.dead)stunE(e,.4);sum+=Math.max(0,hp0-Math.max(0,e.hp))}FX.on('bitesnap',{x:u.x,y:u.y});if(B.enm){const h=Math.min(sum*.3,B.enm*.25),real=Math.min(h,B.enm-B.en);B.en=Math.min(B.enm,B.en+h);later(.8,()=>FX.on('drainpop',{h:Math.round(S.lab?h:real)}))}});return 1}},
 '범의 도약(옛)':{c:'u',cd:14,d:'가장 센 적에게 뛰어들어 X자로 벤다. 잠시 뒤 X자가 갈라지며 한 번 더 터진다. 잡으면 옆 적으로 또 뛴다(최대 2번)',f:tLeap,f0(u){const b=strongOf(u,rng(u)*1.4);if(!b)return 0;u.f=b.x<u.x?-1:1;bolt([[u.x,u.y-10],[b.x,b.y-10]],'#ff6a3a');for(let i=0;i<3;i++)later(.1+.14*i,()=>{if(b.dead)return;strike(b,power(u)*1.6,2,u);pop(b.x+(Math.random()-.5)*14,b.y-8,['#ff3a2a','#ffffff'],'pop',8,90)});return 1}},
 '피의 사냥':{c:'b',cd:30,d:'범위 안에 체력 30% 미만인 적을 할퀴어 즉사시킨다. 즉사한 적의 수만큼 8초 동안 공격력이 증가한다.',f:tHunt,f0(u){u.hunt=8;u.hk=run.kills;ring(u.x,u.y,30,'#ff3a3a',.6);pop(u.x,u.y-20,['#ff3a3a','#ffd0d0'],'charge',14,60);return 1}},
 '달토끼 덫':{c:'b',cd:26,d:'길에 덫 3개를 놓는다. 밟은 적은 2초 묶인다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;const rt=PR(b);for(let i=0;i<3;i++)zone({k:'trap',rt,d:clampD(rt,b.d+(18+28*i)*KU),r:14,t:14});pop(b.x,b.y,['#fff4c0','#c0b080'],'pop',6,40);return 1}},
 '번개 사슬':{c:'b',cd:24,d:'번개가 적 다섯을 줄줄이 타고 튄다. 튈 때마다 세진다',f(u){let b=frontOf(u,rng(u)*1.3);if(!b)return 0;const seen=new Set(),pts=[[u.x,u.y-34]];let i=0;while(b&&i<5){seen.add(b);pts.push([b.x,b.y-10]);const e=b,k=i;later(.07*k,()=>{if(!e.dead)strike(e,power(u)*1.3*(1+.2*k),4,u);pop(e.x,e.y-10,['#fff8a0','#8ad8ff'],'zap',8,90)});i++;let n=null,m=95;for(const q of B.es){if(q.dead||seen.has(q)||!onP(q))continue;const dd=Math.hypot(q.x-e.x,q.y-e.y);if(dd<m){m=dd;n=q}}b=n}bolt(pts,'#bfe8ff');return 1}},
 '용오름':{c:'b',cd:28,d:'길을 따라 물기둥이 솟아 적을 2초 띄운다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;const rt=PR(b);for(let i=0;i<3;i++)later(.25*i,()=>zone({k:'spout',rt,d:clampD(rt,b.d-i*34*KU),r:26,t:2,a:power(u)*1.4,hit:new Set()}));return 1}},
 '미끼 허물':{c:'b',cd:26,d:'길에 독 허물을 놓는다. 적이 허물에 막혀 4초 동안 때리다 독에 걸린다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;const rt=PR(b);zone({k:'bait',rt,d:clampD(rt,b.d+26*KU),r:14,t:4,a:power(u)*.35});pop(b.x,b.y,['#7aff7a','#2a8a3a'],'pop',8,50);return 1}},
 '천마 돌격':{c:'b',cd:30,d:'수호물 앞에서 길을 거꾸로 끝까지 돌격해 졸개를 날린다. 보스는 크게 깎는다',f(u){const L=B.es.filter(onP);if(!L.length)return 0;const cnt=new Map();for(const e of L)cnt.set(PR(e),(cnt.get(PR(e))||0)+1);let rt=null,m=0;for(const[k,v]of cnt)if(v>m){m=v;rt=k}const d0=rt.LEN*KU-ST_GAP*KU;zone({k:'horse',rt,d:d0,d1:rt.on*KU-40,sp:(d0-rt.on*KU)/1.6,r:22,t:1.7,a:power(u),hit:new Set()});pop(u.x,u.y,['#ffffff','#c8e0ff'],'charge',12,80);return 1}},
 '메아리 방울':{c:'u',cd:12,d:'종소리가 세 번 퍼지며 피해를 준다',f(u){if(!S.lab&&!foes(u.x,u.y,110).length)return 0;for(let i=0;i<3;i++)later(.35*i,()=>{const R=60+22*i;ring(u.x,u.y,R,'#fff0a0',.4);for(const e of foes(u.x,u.y,R))strike(e,power(u)*.9,7,u);pop(u.x,u.y-24,['#fff0a0'],'pop',4,40)});return 1}},
 '양털 구름':{c:'b',cd:26,d:'길에 폭신한 구름을 깔아 지나는 적을 크게 느리게 한다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;zone({k:'cloud',rt:PR(b),d:b.d,r:48,t:6});return 1}},
 '꿈길':{c:'b',cd:28,d:'사거리 안 졸개가 4초 동안 길을 거꾸로 걷는다',f(u){const L=foes(u.x,u.y,S.lab?rng(u)*2.2:rng(u)*1.2).filter(e=>e.k!='b');if(!L.length&&!S.lab)return 0;for(const e of L){e.rev=4;e.atS=0}ring(u.x,u.y,rng(u)*1.2,'#d0a0ff',.7);pop(u.x,u.y-20,['#d0a0ff','#ffffff'],'charge',14,50);return 1}},
 '여의봉 던지기':{c:'u',cd:12,d:'여의봉을 부메랑처럼 던져 오가며 친다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;const dx=b.x-u.x,dy=b.y-u.y,dd=Math.hypot(dx,dy)||1,L=Math.max(dd*1.3,90);(B.nz=B.nz||[]).push({k:'staff',u,x0:u.x,y0:u.y-14,tx:u.x+dx/dd*L,ty:u.y-14+dy/dd*L,x:u.x,y:u.y,t:1,m:1,a:power(u)*1.3,h1:new Set(),h2:new Set()});return 1}},
 '근두운':{c:'b',cd:30,d:'구름을 타고 가장 붐빈 곳으로 날아가 내려찍고 돌아온다',f(u){let b=null,bn=0;for(const e of B.es){if(!onP(e))continue;const n=foes(e.x,e.y,40).length;if(n>bn){bn=n;b=e}}if(!b)return 0;(B.nz=B.nz||[]).push({k:'nimbus',u,x0:u.x,y0:u.y,tx:b.x,ty:b.y,x:u.x,y:u.y,t:1.4,m:1.4,a:power(u)*2.5,done:0});return 1}},
 '홰치기':{c:'b',cd:26,d:'날개를 쳐 8초 동안 둘레 지신 공격 속도 +40%',f(u){const R=rng(u)*1.6,L=placed().filter(a=>Math.hypot(a.x-u.x,a.y-u.y)<R);for(const a of L){a.bs=8;a.bsv=.4}FX.on('buff',u,{L,c:'#ffb040',n:'공격 속도 UP'});return 1}},
 '봉황 불길':{c:'b',cd:28,d:'길을 가로질러 5초 동안 불벽을 세운다. 지나가는 적이 불탄다',f(u){const b=frontOf(u,rng(u)*1.3);if(!b)return 0;const rt=PR(b);zone({k:'fire',rt,d:clampD(rt,b.d+16*KU),r:18,t:5,a:power(u)*.5});pop(b.x,b.y,['#ff8a2a','#ffd040'],'charge',14,80);return 1}},
 '물고 늘어지기':{c:'b',cd:24,d:'수호물을 때리는 적에게 달려가 물고 4초 동안 못 움직이게 한다',f(u){let b=null,bs=-1;for(const e of B.es){if(e.dead||!e.atS)continue;const s=(e.k=='b'?1e12:0)+e.hp;if(s>bs){bs=s;b=e}}b=b||frontOf(u,1e9);if(!b)return 0;stunE(b,4);b.bite=4;b.psn=4;b.pd=Math.max(b.pd||0,power(u)*.4);bolt([[u.x,u.y-8],[b.x,b.y-8]],'#ffd070');pop(b.x,b.y-8,['#ffffff','#ff6a5a'],'pop',10,80);return 1}},
 '사냥개 추적':{c:'b',cd:28,d:'적 하나(보스 먼저)에 표시. 10초 동안 받는 피해 +50%',f(u){const b=strongOf(u,1e9);if(!b)return 0;b.cs=10;b.cv=Math.max(b.cv||0,.5);b.hunted=10;ring(b.x,b.y,22,'#ff4a3a',.6);return 1}},
 '배치기':{c:'u',cd:12,d:'배로 쿵 들이받아 둘레를 크게 밀친다',f(u){const L=foes(u.x,u.y,50);if(!L.length&&!S.lab)return 0;for(const e of L){strike(e,power(u)*1.2,11,u);if(!e.dead){e.kb=(e.kb||0)+(e.k=='b'?20:120)*KU;e.atS=0}}ring(u.x,u.y,50,'#ffd0a0',.4);pop(u.x,u.y,['#c09060','#ffffff'],'pop',16,110);return 1}},
 '진흙탕':{c:'b',cd:28,d:'넓은 진흙 늪을 깐다. 적이 느려지고 돼지 쪽으로 끌려온다',f(u){const b=frontOf(u,rng(u)*1.4);if(!b)return 0;const rt=PR(b);zone({k:'mud',rt,d:nearD(rt,u.x,u.y),r:64,t:6});return 1}}};
function nskStep(dt){if(!B)return;mvStep(dt);huntStep(dt);if(B.nq&&B.nq.length){for(const q of B.nq){q.t-=dt;if(q.t<=0)q.f()}B.nq=B.nq.filter(q=>q.t>0)}
 if(B.nr)B.nr=B.nr.filter(o=>(o.t-=dt)>0);if(B.nl)B.nl=B.nl.filter(o=>(o.t-=dt)>0);
 for(const u of S.units){if(u.hunt>0){u.hunt-=dt;u.bs=.3;u.bsv=Math.min(1.5,.15*(run.kills-u.hk))}}
 for(const e of B.es){if(e.dead)continue;if(e.rev>0){e.rev-=dt;e.d=Math.max(PR(e).on*KU-10,e.d-EN[e.k].v*1.8*dt)}if(e.bite>0)e.bite-=dt;if(e.hunted>0)e.hunted-=dt}
 if(!B.nz||!B.nz.length)return;
 for(const z of B.nz){z.t-=dt;const live=B.es.filter(e=>!e.dead),inZ=e=>Math.hypot(e.x-z.x,e.y-z.y)<z.r+EN[e.k].r*.4;
  if(z.k=='smoke'){for(const e of live)if(inZ(e)){if(e.k=='b')slowE(e,.2,.5);else{stunE(e,.2);e.atS=0}}}
  else if(z.k=='rats'||z.k=='horse'){z.d-=z.sp*dt;if(z.d<z.d1){z.t=0;continue}const p=at(z.rt,z.d);z.x=p[0];z.y=p[1];
   for(const e of live){if(!inZ(e))continue;if(z.k=='rats'){const l=z.hit.get(e)||0;if(l>0){z.hit.set(e,l-dt);continue}z.hit.set(e,.3);strike(e,z.a*.4,0,null);e.psn=3;e.pd=Math.max(e.pd||0,z.a*.2)}else{if(z.hit.has(e))continue;z.hit.add(e);if(e.k=='b'){strike(e,z.a*4,6,null);pop(e.x,e.y,['#ff3a2a','#ffffff'],'pop',14,120)}else{strike(e,z.a,6,null);if(!e.dead){e.kb=(e.kb||0)+260*KU;e.atS=0;stunE(e,.8)}}}}}
  else if(z.k=='swfield'){/* 난검 검밭: 0.25초마다, 꽂힌 검(반경 12) 위에 있는 적에게 한 번씩 피해. 검 남은 시간은 gswStep 한 곳에서만 줄인다 (여기서도 줄이면 두 배로 빨리 사라져 그림과 어긋남) */z.pts=z.pts.filter(p=>p.t>0);if((z.tk-=dt)<=0){z.tk=.25;for(const e of live){if(!z.pts.some(p=>Math.hypot(e.x-p.x,e.y-p.y)<12*KU+EN[e.k].r*.5))continue;hurt(e,z.a);slowE(e,.6,e.k=='b'?.75:.5)/* 난검 밭을 밟으면 느려짐 */;FX.on('swfhit',e)}}}
   else if(z.k=='swall'){/* 천검이 박힌 길: 다가온 요괴는 검에 부딪혀 튕겨 나가며 피해 (한 요괴당 0.5초에 한 번) */z.age+=dt;for(const e of live){if(PR(e)!==z.rt)continue;if(e.d>z.d-z.r-6&&e.d<z.d+4){e.d=z.d-z.r-6;e.atS=0;const lt=z.bt.get(e);if(lt==null||z.age-lt>=.5){z.bt.set(e,z.age);hurt(e,z.a);e.kb=(e.kb||0)+(e.k=='b'?8:34)*KU;e.sq=.3;if(e.k=='b')frzE(e,.3);else{frzE(e,z.t);z.fz.add(e)}/* 천검에 부딪히면 검이 사라질 때까지 얼어붙음 (보스는 잠깐) */;FX.on('swbump',e)}}}}
   else if(z.k=='wall'||z.k=='bait'){z.tk-=dt;for(const e of live){if(PR(e)!==z.rt)continue;if(e.d>z.d-z.r-6&&e.d<z.d+4){e.d=z.d-z.r-6;e.kb=0;e.atS=0;if(z.k=='bait'){e.psn=3;e.pd=Math.max(e.pd||0,z.a)}}}
   if(z.k=='wall'&&(z.tk=(z.tk||0)-dt)<=0){z.tk=1;for(const e of live)if(PR(e)===z.rt&&e.d>z.d-z.r-14&&e.d<z.d+4){strike(e,z.a,1,null);pop(e.x,e.y-6,['#ffd070'],'',4,50)}}}
  else if(z.k=='wtrap'){for(const e of live)if(inZ(e)){z.t=0;wtBlow(e,z);break}}
  else if(z.k=='ptrap'){if(live.some(inZ)){z.t=0;FX.on('ptsnap',z);for(const e of live)if(Math.hypot(e.x-z.x,e.y-z.y)<z.r+12*KU+EN[e.k].r*.4){strike(e,z.a,-1);if(!e.dead)paraE(e,PTR.t)}}}
  else if(z.k=='trap'){for(const e of live)if(inZ(e)){stunE(e,e.k=='b'?.6:2);z.t=0;pop(z.x,z.y,['#fff4c0','#ffffff','#c0b080'],'pop',12,90);break}}
  else if(z.k=='spout'){for(const e of live)if(inZ(e)&&!z.hit.has(e)){z.hit.add(e);if(e.k!='b'){stunE(e,2);e.lift=2;e.atS=0}const a=z.a;later(Math.max(.05,z.t),()=>{if(!e.dead){strike(e,a,4,null);pop(e.x,e.y,['#8ad8ff','#ffffff'],'pop',8,70)}})}}
  else if(z.k=='cloud'){for(const e of live)if(inZ(e))slowE(e,.25,.3)}
  else if(z.k=='fire'){for(const e of live)if(inZ(e)){e.burn=3;e.bd=Math.max(e.bd||0,z.a)}}
  else if(z.k=='mud'){for(const e of live)if(PR(e)===z.rt&&Math.abs(e.d-z.d)<z.r){slowE(e,.25,.45);if(e.d>z.d)e.d-=Math.min(e.d-z.d,26*dt)}}
  else if(z.k=='staff'){const p=1-z.t/z.m,f=p<.5?p*2:2-p*2,S2=p<.5?z.h1:z.h2;z.x=z.x0+(z.tx-z.x0)*f;z.y=z.y0+(z.ty-z.y0)*f;if(p>=.5){z.x0=z.u.x;z.y0=z.u.y-14}for(const e of live)if(!S2.has(e)&&Math.hypot(e.x-z.x,e.y-10-z.y)<20){S2.add(e);strike(e,z.a,8,z.u);pop(e.x,e.y-10,['#ffd040','#ffffff'],'pop',6,80)}}
  else if(z.k=='nimbus'){const p=1-z.t/z.m;let f;if(p<.35)f=p/.35;else if(p<.65)f=1;else f=1-(p-.65)/.35;z.x=z.x0+(z.tx-z.x0)*f;z.y=z.y0+(z.ty-z.y0)*f-Math.sin(Math.min(1,f)*Math.PI)*0;if(!z.done&&p>=.4){z.done=1;ring(z.tx,z.ty,54,'#fff4c0',.5);pop(z.tx,z.ty,['#ffffff','#ffd070','#c0a080'],'pop',22,140);for(const e of foes(z.tx,z.ty,54)){strike(e,z.a,8,z.u);if(!e.dead){stunE(e,1);e.atS=0}}}}}
 B.nz=B.nz.filter(z=>z.t>0)}

/* ───── 호랑이: 자리에서 몸이 직접 움직이는 스킬 (뛰어들기·사냥 질주). u.mv에 다리(leg)를 차례로 쌓는다 ───── */
const claw=(e,big)=>(B.claw=B.claw||[]).push({x:e.x,y:e.y-10,a:Math.random()*.6-.3+(Math.random()<.5?0:Math.PI),t:.35,m:.35,big});
function mvGo(u,legs,end){u.mv={x:u.x,y:u.y,h:0,legs,i:-1,t:0,end};mvNext(u)}
function mvNext(u){const m=u.mv;m.i++;const L=m.legs[m.i];if(!L){m.done=1;return}m.t=0;m.sx=m.x;m.sy=m.y;const p=L.to?L.to():null;m.tx=p?p[0]:m.x;m.ty=p?p[1]:m.y;if(p)u.f=m.tx<m.sx?-1:1}
function mvStep(dt){if(B.bst){for(const b of B.bst){if(b.sp>0)b.sp-=dt;if(b.vt!=null){b.vt-=dt;if(b.vt<=0)b.gone=1}}B.bst=B.bst.filter(b=>!b.gone)}for(const u of [...S.units,...(B.bst||[])]){const m=u.mv;if(!m)continue;u.cd=Math.max(u.cd||0,.2);if(m.done){u.mv=null;if(m.end)m.end();continue}const L=m.legs[m.i];if(L.hm){m.tx=u.x;m.ty=u.y}/* 돌아올 땐 지금 자리로 (도중에 옮겼어도) */m.t+=dt;const v=Math.min(1,m.t/L.dur),e=v*v*(3-2*v);m.x=m.sx+(m.tx-m.sx)*e;m.y=m.sy+(m.ty-m.sy)*e;m.h=(L.hop||0)*Math.sin(Math.PI*v);m.atk=L.atk&&v>.3;if(L.at)for(const a of L.at)if(!a.d&&v>=a[0]){a.d=1;a[1](m)}if(v>=1){if(L.then)L.then(m);if(m.legs.length>m.i+1||L.more){if(L.more)L.more(m)}mvNext(u)}}}
const sideOf=(u,e)=>[e.x-(e.x>=u.x?1:-1)*16,e.y+1];
function tLeap(u){const R=lr(rng(u)*1.4);let b=strongOf(u,R);if(!b)return 0;const A=power(u)*1.6,L=40;let jumps=0;
 /* 가장 센 놈에게 뛰어들어 X자로 벤다. 잠시 뒤 X자가 갈라지며 한 번 더. 잡으면 옆 요괴로 또 뛴다 (최대 2번) */
 const hop=()=>({to:()=>b&&!b.dead?sideOf(u,b):[u.mv.x,u.mv.y],dur:.22,hop:26,then(){FX.on('nsk',{x:u.mv.x,y:u.mv.y,c:['#c8b090','#806040'],s:'',n:6,v:50})}});
 const xs=()=>{let hit,cut,X0,Y0;return[{dur:.1,atk:1,then(){if(!b||b.dead)return;X0=b.x;Y0=b.y-6;hit=new Set([b]);cut=xslash(u,X0,Y0,L,A,hit);cut(1)}},{dur:.12,atk:1,then(){if(cut){cut(-1);const h=hit,x=X0,y=Y0;later(.4,()=>xburst(u,x,y,L*1.2,A*1.6,h))}}},{dur:.08}]};
 const again={dur:.01,more(m){if(jumps<2&&(!b||b.dead)){let n=null,d0=110;for(const e of B.es){if(!onP(e))continue;const d=Math.hypot(e.x-m.x,e.y-m.y);if(d<d0){d0=d;n=e}}if(n){b=n;jumps++;m.legs.splice(m.i+1,0,hop(),...xs(),again)}}}};
 mvGo(u,[hop(),...xs(),again,{hm:1,to:()=>[u.x,u.y],dur:.26,hop:20}]);return 1}
function tHunt(u){/* 피의 사냥: 호랑이 지신이 시전 자세, 지신 위로 발톱 든 정면 호랑이 + 울부짖음(1.6초). 그동안 요괴마다 발톱 표시 → 울부짖음이 끝나면 가까운 놈부터 파바바박. 맞고 체력 30% 이하가 된 졸개는 즉사 (보스는 제외) */
 const R=B.cutH?1e9:lr(rng(u)*1.5),WK=e=>e.k!='b'&&!e.mini&&e.hp<e.mx*.3/* 체력 30% 미만 졸개만 노린다 */,L=foes(u.x,u.y,R).filter(WK);if(!L.length)return 0;const A=power(u)*2.4,H={k:0},T_RO=1.6;
 u.tc={t:0};u.hold=T_RO+.4;if(!(WD&&B.cutH))/* 가로판 호랑이 등장 장면: 머리 위 발톱 든 호랑이는 안 띄운다 */(B.tfx=B.tfx||[]).push({x:u.x,y:u.y-6,t:0,m:T_RO,e:{dead:1},own:1});FX.on('huntsnd',{x:u.x,y:u.y});FX.on('nsk',{x:u.x,y:u.y-30,c:['#ffffff','#ffd070','#ff6a3a'],s:'',n:14,v:90});
 let list=null;later(.45,()=>{list=foes(u.x,u.y,R).filter(WK).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y));list.forEach((e,i)=>{e.cmk=T_RO-.45+.3+i*.05;e.cmt=-i*.04/* 하나씩 차례로 붙는다 */})});
 later(T_RO,()=>{if(!list)return;const n=list.length;list.forEach((e,i)=>later(i*.05,()=>{if(e.cmk>0||!e.dead)(B.sealx=B.sealx||[]).push({x:e.x,y:e.y,t:.3,m:.3})/* 도장이 갈라진다 */;e.cmk=0;if(e.dead)return;const last=i==n-1;strike(e,A*(last?1.3:1),2,u);(B.rake=B.rake||[]).push({x:e.x,y:e.y-12,s:1,t:.4,m:.4,big:1})/* 한 방향 세 줄 (머리 위 표식과 같은 모양) */;e.sq=.45;e.fh=1;if(e.k!='b')e.kb=(e.kb||0)+(last?12:6)*KU;
   FX.on('nsk',{x:e.x,y:e.y-12,c:['#ffffff','#ff2a2a','#b01010','#ffd070'],s:'sword',n:last?20:12,v:last?170:120,sh:last?.4:.12});
   if(!e.dead&&e.k!='b'){/* 표시된 적(체력 30% 미만이던 졸개)은 즉사 */hurt(e,e.hp*20+1);FX.on('exe',{x:e.x,y:e.y})}if(e.dead)H.k++}));
  later(n*.05+.1,()=>{u.tc=null;const k=H.k;/* 잡은 수만큼 호랑이 공격력 잠시 증가 (한 마리당 +5%, 최대 +100%, 8초) */if(k>0){u.ba=8;u.bav=Math.max(u.ba>0&&u.bav||0,Math.min(1,.05*k));FX.on('buff',u,{L:[u],c:'#ff4a3a',n:`공격 +${Math.round(Math.min(100,5*k))}%`})}})});
 return 1}
function cutHunt(u,L){/* 연출: 진짜 피의 사냥을 이 적들에게 쓴다 (체력을 낮춰 모두 즉사 대상으로) */B.cutH=1;for(const e of L){e.hp=Math.min(e.hp,e.mx*.2);e.inv=0;e.tw=null;e.d=Math.max(e.d||0,PR(e).on*KU+1)}return tHunt(u)}
function cutStep(dt){/* 연출 중엔 판이 멈춰 있으니 스킬만 진행시킨다. 끝나면 0 */if(!B)return 0;for(const u of placed())if(u.hold>0)u.hold-=dt;for(const e of B.es)if(e.sq>0)e.sq-=dt;nskStep(dt);const on=(B.nq&&B.nq.length)||placed().some(u=>u.tc);if(!on)B.cutH=0;return on?1:0}
function huntStep(dt){if(B.dr0)0;for(const u of S.units)if(u.dr0)u.dr0.t+=dt;if(B.dst){for(const s of B.dst){s.t+=dt;if(!s.hit&&s.t>=.38){s.hit=1;FX.on('drainhit',{})}}B.dst=B.dst.filter(s=>s.t<s.m)}for(const u of S.units)if(u.drain){u.drain.t-=dt;u.drain.pt=(u.drain.pt||0)-dt;if(u.drain.pt<=0&&u.drain.acc>=1){u.drain.pt=.6;FX.on('drainpop',{h:Math.round(u.drain.acc)});u.drain.acc=0}if(u.drain.t<=0)u.drain=null}glwStep(dt);if(B.gbeam)B.gbeam=B.gbeam.filter(o=>(o.t-=dt)>0);for(const e of B.es)if(e.fear>0)e.fear-=dt;if(B.cut)B.cut=B.cut.filter(o=>(o.t-=dt)>0);gwStep(dt);if(B.sealx)B.sealx=B.sealx.filter(o=>(o.t-=dt)>0);if(B.pscar)B.pscar=B.pscar.filter(s=>(s.t+=dt)<s.m);for(const u of S.units)if(u.tc)u.tc.t+=dt;for(const e of B.es)if(e.cmk>0){e.cmk-=dt;e.cmt=(e.cmt||0)+dt}if(B.slit){for(const s of B.slit){s.t+=dt;if(s.sp)s.sp+=dt}B.slit=B.slit.filter(s=>!(s.sp>.35)&&s.t<3)}if(B.scar)B.scar=B.scar.filter(s=>(s.t-=dt)>0);if(B.tfx){for(const o of B.tfx){o.t+=dt;if(!o.e.dead){o.x=o.e.x;o.y=o.e.y}}B.tfx=B.tfx.filter(o=>o.t<o.m)}if(B.rake)B.rake=B.rake.filter(o=>(o.t-=dt)>0);gcStep(dt);if(B.xc)B.xc=B.xc.filter(o=>(o.t-=dt)>0);if(B.xb)B.xb=B.xb.filter(o=>(o.t-=dt)>0);for(const u of [...S.units,...(B.bst||[])])if(u.hunt2){u.hunt2.t-=dt;u.hunt2.all+=dt}if(B&&B.claw)B.claw=B.claw.filter(c=>(c.t-=dt)>0);for(const e of B.es)if(e.scare>0)e.scare-=dt}

/* 호랑이 십자 베기: 몰린 곳 옆으로 뛰어들어 ╲ ╱ 두 번 긋고 돌아온다. 0.45초 뒤 X자가 갈라지며 맞은 요괴에게 한 번 더 */
function xslash(u,X0,Y0,L,A,hit){const cut=(s)=>{const dx=Math.SQRT1_2*s,dy=Math.SQRT1_2;(B.xc=B.xc||[]).push({x:X0,y:Y0,dx,dy,L,t:.5,m:.5});for(const e of B.es){if(e.dead)continue;const X=e.x-X0,Y=e.y-6-Y0,f=X*dx+Y*dy,p=Math.abs(X*dy-Y*dx);if(Math.abs(f)<L+EN[e.k].r*.5&&p<14+EN[e.k].r*.5){strike(e,A,2,u);e.sq=.25;hit.add(e)}}FX.on('nsk',{x:X0,y:Y0,c:['#ffffff','#ffd070'],s:'pop',n:10,v:120})};return cut}
function xburst(u,X0,Y0,L,A,hit){(B.xb=B.xb||[]).push({x:X0,y:Y0,L,t:.45,m:.45});FX.on('nsk',{x:X0,y:Y0,c:['#ffffff','#ff6a3a','#ffd070'],s:'pop',n:22,v:170});for(const e of hit)if(!e.dead){strike(e,A,2,u);if(e.k!='b')e.kb=(e.kb||0)+10*KU}}
/* 호랑이 범 가르기: 몰린 쪽으로 초승달 칼바람이 부채꼴로 퍼진다 (각도 120°, 지나가며 한 번씩) */
function gcut(u){/* 범 가르기: 칼을 뒤로 번쩍 넘기고(0~0.15) 기를 살짝 모았다가(0.15~0.5) 팍! 휘둘러 초승달 칼바람을 부채꼴로 날린다 */let c=null,cn=0;for(const e of foes(u.x,u.y,lr(rng(u)*1.3))){const n=foes(e.x,e.y,45).length;if(n>cn){cn=n;c=e}}if(!c)return;const ang=Math.atan2(c.y-u.y,c.x-u.x),R=Math.max(rng(u)*1.4,Math.hypot(c.x-u.x,c.y-u.y)+40)*ulSz(u.t),A=power(u)/TY[u.t].cd*UL[2].k*2.5*stat(u.t).p*.9;
 u.f=c.x<u.x?-1:1;u.sw=null;u.an=0;u.hold=GW_T+.4;u.cd=Math.max(u.cd||0,GW_T+.5);u.gw={t:0,ang,R,A,done:0,sd:Math.random()*1000};FX.on('gwup',{x:u.x,y:u.y,f:u.f})}
function gwStep(dt){for(const u of S.units){const g=u.gw;if(!g)continue;g.t+=dt;u.cd=Math.max(u.cd||0,.2);if(!g.done&&g.t>=GW_T){g.done=1;FX.on('gwgo',{x:u.x,y:u.y,f:u.f});if(SW){const n=foes(u.x,u.y,g.R*.85).filter(e=>e.twI).length;g.swn=n;if(n>=3)FX.on('sweep',{x:u.x,y:u.y,n});if(n>=SWN){u.uc=Math.max(0,u.uc-SWB);const r=swOn(3);if(r)r.bc=Math.max(0,r.bc-SWB)}}/* 팍! 범위 안 요괴마다 가르기 자국이 그어진다 (가까운 놈부터 아주 살짝 늦게) */const L=foes(u.x,u.y,g.R*.85).sort((a,b)=>Math.hypot(a.x-u.x,a.y-u.y)-Math.hypot(b.x-u.x,b.y-u.y)),sl=u.f>0?-.45:.45;L.forEach((e,i)=>later(.02+i*.025,()=>{if(e.dead)return;FX.on('gwhit',{x:e.x,y:e.y,f:u.f,e})/* 기본 베기와 같은 대각선 베기 자국을 붉게 */;strike(e,g.A*(SW?e.twI?SWM(g.swn):SWL:1),2,u);if(!e.dead){/* 출혈 4초 (즉사는 나중에 스킬 변형으로 넣기로 함) */e.bl=Math.max(e.bl||0,4);e.bld=Math.max(e.bl>0&&e.bld||0,g.A*.12)}e.sq=.35;e.fh=1;if(e.k!='b')e.kb=(e.kb||0)+5*KU;0}))}if(g.t>GW_T+.4)u.gw=null}}
const GW_T=.9/* 범 가르기 시전 시간: 칼 넘기고 기 모으는 동안 */;
function gcStep(dt){if(!B.gc||!B.gc.length)return;for(const g of B.gc){g.t+=dt;g.r=14+(g.R-14)*Math.min(1,g.t/g.m);for(const e of B.es){if(e.dead||g.hit.has(e))continue;const X=e.x-g.x,Y=e.y-6-g.y,d=Math.hypot(X,Y);let da=Math.abs(Math.atan2(Y,X)-g.ang);if(da>Math.PI)da=2*Math.PI-da;if(d<g.r+EN[e.k].r*.5&&da<Math.PI/3+.15){g.hit.add(e);strike(e,g.A,2,g.u);e.sq=.25;if(e.k!='b')e.kb=(e.kb||0)+8*KU;FX.on('nsk',{x:e.x,y:e.y-10,c:['#ffffff','#ffb050'],s:'',n:5,v:90})}}}B.gc=B.gc.filter(g=>g.t<g.m+.15)}
function xcut(u){let c=null,cn=0;for(const e of foes(u.x,u.y,lr(rng(u)*1.3))){const n=foes(e.x,e.y,40).length;if(n>cn){cn=n;c=e}}if(!c)return;
 const A=power(u)/TY[u.t].cd*UL[2].k*2.5*stat(u.t).p*.55,L=58*ulSz(u.t),X0=c.x,Y0=c.y-6,hit=new Set();
 const cut=(s)=>{const dx=Math.SQRT1_2*s,dy=Math.SQRT1_2;(B.xc=B.xc||[]).push({x:X0,y:Y0,dx,dy,L,t:.5,m:.5});for(const e of B.es){if(e.dead)continue;const X=e.x-X0,Y=e.y-6-Y0,f=X*dx+Y*dy,p=Math.abs(X*dy-Y*dx);if(Math.abs(f)<L+EN[e.k].r*.5&&p<14+EN[e.k].r*.5){strike(e,A,2,u);e.sq=.25;hit.add(e)}}FX.on('nsk',{x:X0,y:Y0,c:['#ffffff','#ffd070'],s:'pop',n:10,v:120})};
 mvGo(u,[{to:()=>[X0-(X0>=u.x?1:-1)*26,Y0+8],dur:.18,hop:18},{dur:.1,atk:1,then(){cut(1)}},{dur:.12,atk:1,then(){cut(-1)}},{hm:1,to:()=>[u.x,u.y],dur:.24,hop:16}]);
 later(.75,()=>{(B.xb=B.xb||[]).push({x:X0,y:Y0,L,t:.45,m:.45});FX.on('nsk',{x:X0,y:Y0,c:['#ffffff','#ff6a3a','#ffd070'],s:'pop',n:22,v:170});for(const e of hit)if(!e.dead){strike(e,A*1.4,2,u);if(e.k!='b')e.kb=(e.kb||0)+10*KU}})}
const NEWSK=[['난무','쥐떼']/* 쥐: 옛 연막탄 후보는 필살기 연막탄으로 들어가서 뺌 */,[],['흡혈','피의 사냥'],['달토끼 덫'],['번개 사슬','용오름'],['미끼 허물'],['이섬','삼섬','사섬','오섬'],['메아리 방울','양털 구름','꿈길'],[],['홰치기','봉황 불길'],['물고 늘어지기','사냥개 추적'],['도발','배치기','진흙탕']];
function labSkills(t){const L=ULV[t].map((v,j)=>({k:'u',j,n:v.n,d:v.d}));if(BIGS[t])L.push({k:'b',n:BIGS[t].n,d:BIGS[t].d});for(const n of NEWSK[t]){if(L.length>=5)break;const z=NSK[n];L.push(z?{k:'n',c:z.c,n,d:z.d}:{k:'new',n,d:'아직 안 만듦'})}return L.slice(0,5)}
function labEnter(t){if(!S.lab)S.lab={prev:{map:S.m.map,mode:S.m.mode,pick:[...S.m.pick],lv:[...S.lv],st:MS().st,farm:MS().farm,cap:MS().cap,inv:[...(S.inv||[])]}};S.lab.t=t;S.lab.n=8;S.m.mode='idle';S.m.map=0;MS().st=6;MS().farm=0;MS().cap=Math.max(MS().cap||0,3);S.lv[t]=Math.max(S.lv[t],Math.max(UNLOCK,19));S.m.pick=[t];idleUnits();{/* 길 한가운데 가까운 자리에 앉힌다 */const R0=P().R[0],q=at(R0,R0.LEN*KU*.5),Z=seats(),u=placed()[0];let bi=-1,bm=1e18;Z.forEach((s,i)=>{if(!seatOpen(i))return;const m=Math.hypot(s[0]*KU-q[0],s[1]*KU-q[1]);if(m<bm){bm=m;bi=i}});if(u&&bi>=0)sit(u,bi)}B=null}
function labAdd(t){/* 놀이터: 지신을 더 세우거나(없으면) 고르기만(있으면) */if(!S.lab)return;S.lab.t=t;S.lv[t]=Math.max(S.lv[t],Math.max(UNLOCK,19));if(!S.m.pick.includes(t)){S.m.pick.push(t);MS().cap=Math.max(MS().cap||0,S.m.pick.length);idleUnits()}}
function labDel(t){/* 놀이터: 그 지신 빼기 (하나는 남김) */if(!S.lab||S.m.pick.length<=1)return 0;S.m.pick=S.m.pick.filter(x=>x!=t);idleUnits();S.lab.t=S.m.pick[S.m.pick.length-1];return 1}
function labSpawn(k,n){/* 놀이터: 고른 요괴 부르기 */if(!B||!S.lab)return;const R0=P().R[0],d0=S.lab.sd!=null?S.lab.sd:R0.on*KU+40;for(let i=0;i<n;i++)later(i*.18,()=>{if(B&&S.lab)spawn(k,d0+(Math.random()-.5)*30*KU,0)})}
function labAuto(){if(S.lab)S.lab.auto=S.lab.auto===0?1:0;return S.lab&&S.lab.auto!==0}
function labExit(){const p=S.lab&&S.lab.prev;if(p){S.m.map=p.map;S.m.mode=p.mode;S.lv=p.lv;MS().st=p.st;MS().farm=p.farm;MS().cap=p.cap;S.m.pick=p.pick;S.inv=p.inv}S.lab=null;idleUnits();B=null}
function labStep(dt){if(B.h<0)B.h=0;B.en=B.enm;B.q.length=0;B.t=Math.min(B.t,1);const n=B.es.filter(e=>!e.dead).length;B.lg=(B.lg||0)-dt;if(S.lab.auto!==0&&n<S.lab.n&&B.lg<=0){B.lg=.5;/* 지신 조금 앞(길 위)에서 나와 바로 보이게 */const u=placed()[0],R0=P().R[0];let d=null;if(u){if(S.lab.u!==u){S.lab.u=u;S.lab.sd=Math.max(R0.on*KU,nearD(R0,u.x,u.y)-150*KU)}d=S.lab.sd+(Math.random()-.5)*30*KU}spawn(Math.random()<.15?'s':'n',d,0)}}
function labCast(i){const t=S.lab&&S.lab.t,u=placed().find(x=>x.t==t);if(!u||!B)return 'no';const s=labSkills(t)[i];if(!s)return 'no';if(s.k=='new')return 'new';if(s.k=='n'){const ok=NSK[s.n].f(u);if(ok&&t==0&&B.shd&&B.shd.u==u&&s.n=='난무')shdCast('bounce',u)/* 분신들도 같이 */;return ok?1:'far'}
 let b=null,m=1e9;for(const e of B.es){if(e.dead||e.d<PR(e).on*KU-10)continue;const d=Math.hypot(e.x-u.x,e.y-u.y);if(d<m){m=d;b=e}}if(!b)return 'far';
 if(s.k=='u'){if(!S.uv)S.uv=Array(12).fill(0);S.uv[t]=s.j;u.uc=0;u.ul=0;u.hold=0;u.st=0;u.w8=0;const e=ultAim(u)||b;/* 시험장: 모으기 없이 그 자리에서 바로 터진다 */u.ch=0;u.uc=0;u.ux=e.x;u.uy=e.y;u.f=e.x<u.x?-1:1;B.lu=u.t;u.ul=1;let fk=ULV[t][s.j].f;const sh=t==0&&B.shd&&B.shd.u==u;if(sh&&fk=='shade')fk=RATP/* 분신이 있으면 짝 필살기 */;const f=ULF[fk]/* 시험장: 열렸는지 상관없이 고른 그 필살기 */;u.ulCast=1;try{if(f){f(u);if(sh&&fk!='shade')shdCast(fk,u)/* 분신들도 같이 */}else{const U=UL[u.t];const s2={z:u.t,g:u.g,x:u.ux,y:u.uy,sx:u.x,sy:u.y,a:power(u)/TY[u.t].cd*U.k*2.5*stat(u.t).p/U.h.length,t:0,n:0,sz:ulSz(u.t)};B.ul.push(s2);FX.on('ult',s2)}}finally{u.ulCast=0}u.ul=0;u.w8=0;if(!u.gw&&!u.mv&&!u.tc&&!(u.an>.3)){u.an=u.ad=.3;u.cd=.3}/* 자기 동작이 있는 스킬은 그대로 둔다 */return 1}
 const k=BIGS[t];u.ux=b.x;u.uy=b.y;u.bc=0;FX.on('bigcast',u,k);u.fkp=0;ULF[k.f](u)/* 시험장: 준비 자세 없이 바로 */;return 1}
function labBoss(){if(B&&S.lab)spawn('m',S.lab.sd,0)}
function sgStep(dt){nskStep(dt);sgDefend(dt);pitStep(dt);torStep(dt);wgStep(dt);if(B&&B.sgbar>0)B.sgbar-=dt;if(B&&B.itc>0)B.itc-=dt;for(const u of S.units)if(u.it){u.it.t-=dt;if(u.it.t<=0)u.it=null}const o=sgo();for(const k in o.cd)if(o.cd[k]>0)o.cd[k]=Math.max(0,o.cd[k]-dt);if(B&&B.sgb>0)B.sgb-=dt;if(B&&B.sgc>0)B.sgc-=dt}
function step(dt){ // 한 번에 조금씩 진행
 if(!B||B.over)return;if(S.lab)labStep(dt);if(WD)bigGrant();B.t+=dt;if(S.m.mode!='boss'&&S.m.map==0&&MS().st==4&&!S.lab&&(S.story||{}).c14r&&!(S.story||{}).c1t)B.t=Math.min(B.t,(B.h+1)*HL-.5);if(S.m.mode!='boss'&&S.m.map==0&&MS().st==4&&!S.lab&&!(S.story||{}).c14b)B.t=Math.min(B.t,HL-.5)/* 1-4: 가호 전엔 첫 웨이브(빈 웨이브)에 머문다 */;ambTick(dt);jsStep(dt);if(S.m.mode!='boss'&&S.m.map==0&&(HR||MS().st<=5||WD&&MS().st>=7)&&!S.lab&&!B.pk&&B.h>=0&&B.h<WVN()-(HR?0:1)/* 가로판: 마지막 웨이브도 다 잡으면 바로 끝 */&&!B.q.length&&!B.es.some(e=>!e.dead)){/* 1장 길잡이 판: 웨이브를 다 잡으면 기다리지 않고 바로 다음 웨이브 */B.clr=(B.clr||0)+dt;if(B.clr>(MS().st<=3?.35:.8)){B.t=Math.max(B.t,(B.h+1)*HL);B.clr=0}}else B.clr=0;const Q=P(),len=LENS(S.stage);
 const h=S.lab?B.h:Math.floor(B.t/HL);if(h>B.h){if(S.m.mode!='boss'&&B.h>=0&&B.h<WVN()){const g=HR||S.m.map==0&&MS().st<=2?0:waveG();S.gold+=g;FX.on('wavegold',g);const rg=SGV('rg');if(rg&&B.en<B.enm){B.en=Math.min(B.enm,B.en+rg);FX.on('sgheal',rg)}}B.h=h;if(h<WVN()){const w=waveOf(S.stage,h);B.q.push(...w);if(S.m.mode!='boss'){const tp=WTYPE(h,Math.floor(chIdx()/3));const tp2=HR?'n':S.m.map==0&&MS().st==1?(h==6?'h':h==2?'f':'n'):tp;if(tp2!='n')FX.on('wtype',tp2)}B.iv=HL*.92/B.q.length;if(S.m.mode!='boss'&&S.m.map==0&&MS().st<=3&&!S.lab)B.iv=Math.min(B.iv,.6)/* 1-1~1-3: 웨이브 적이 빨리빨리 나온다 */;B.gap=Math.min(B.gap,B.iv)}FX.on('hour',h)} // 시간은 멈추지 않고 흐른다
 if(SW&&B.q.length){B.gap-=dt;while(B.gap<=0&&B.q.length){const c=B.q.shift();if(c=='.')B.gap+=1;else{swSpawn(c);B.gap+=.26}}}else if(B.q.length){B.gap-=dt;if(B.gap<=0){const ry=B.q[0]=='y'&&placed().find(u=>u.t==3&&u.uc>YW)&&(B.ywT=(B.ywT||0)+.2)<5/* 기다려도 14초까지만 (그동안 나머지 적이 나온다) (연사 쿨이 안 돌 때 멈추지 않게) */;if(ry){if(B.q.length>1){(WD?stSpawn:spawn)(B.q.splice(1,1)[0]);B.gap+=B.iv}else B.gap=.2}/* 1-2 빨간 보스는 토끼 연사가 거의 다 돌았을 때 나온다 (쿨타임은 그대로). 기다리는 동안 나머지 적은 먼저 나온다 */else{const c=B.q.shift();if(WD)stSpawn(c);else spawn(c);B.gap+=HR&&!S.lab?HRGAP(c):B.iv}}}
 const hz=hourOf();
 if(SW||WD){/* 쓸기 시험·가로판: 북소리를 들은 뒤 남은 시간 동안만 */for(const e of B.es)e.drm=(e.dru=Math.max(0,(e.dru||0)-dt))>0?1:0}else{/* 북 치는 도깨비: 둘레 도깨비를 빠르게 */const DR=S.m.mode!='boss'&&S.m.map==0?B.es.filter(e=>!e.dead&&e.k=='n'&&(e.v==5||e.v==8)):[];for(const e of B.es)e.drm=0;for(const q of DR){q.dt=(q.dt||0)-dt;if(q.dt<=0){q.dt=1.2;FX.on('drum',q)}for(const e of B.es)if(e!=q&&!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<DRUM_R)e.drm=1}}
 for(const e of B.es){if(e.tw){twStep(e,dt);continue}/* 날아오는 중 */if(e.bl>0){e.bl-=dt;e.blt=(e.blt||0)+dt;if(e.blt>.5){e.blt-=.5;hurt(e,e.bld*.5)}if(e.dead)continue}if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>.5){e.bt-=.5;hurt(e,e.bd*.5)}if(e.dead)continue}if(e.psn>0){e.psn-=dt;e.pt=(e.pt||0)+dt;if(e.pt>.5){e.pt-=.5;hurt(e,e.pd*.5)}if(e.dead)continue}else e.pd=0;const r=(e.spm||1)*(e.rkt>B.t?e.rkv:1)*(e.k=='b'&&e.hp<e.mx/2?1.35:1)*(e.ice>0?e.ik:1)*(e.hsz>0?.03:1)*(e.bln>0?(e.k=='b'&&!e.mini?DGF.bs:DGF.sl):1)*(e.drm?SW||WD?BEAT.sp:DRUM_V:1)*(B.sgc>0?B.sgcs:1);e.ice-=dt;e.zz-=dt;e.stn-=dt;if(e.wd>0)e.wd-=dt;if(e.wdx>0)e.wdx-=dt;if(e.smk>0)e.smk-=dt;/* 쥐: 상처, 연막 */if(e.wet>0)e.wet-=dt;if(e.wcd>0)e.wcd-=dt;if(e.frz>0){e.frz-=dt;e.frzS+=dt;if(e.frz<=0)FX.on('thaw',e)/* 얼음이 깨지며 풀림 */}if(e.wmd>0&&(e.wmd-=dt)<=0)e.wm=0;if(e.gk>0&&(e.gkd-=dt)<=0){e.gk=0;e.gks=0}if(e.ec>0)e.ec-=dt;/* 검기 표식 사라짐 */e.cs-=dt;e.wk-=dt;if(e.k=='b'){e.guard-=dt;if(e.inv>0)e.inv=e.bl>0?0:e.inv-dt/* 피를 흘리면 감투가 벗겨진다 */;if(!(e.bln>0))e.sk-=dt;if(e.sk<1&&!e.cast){e.cast=1;FX.on('bcast',{x:e.x,y:e.y,v:e.sv?e.sv[e.si%e.sv.length]:e.v})}if(e.sk<=0){e.cast=0;e.sk=e.lord?6.5:8;bossSkill(e)}}if(e.up>0)e.up-=dt;if(e.kf>0){const s=Math.min(e.kf,200*dt);e.kf-=s;e.d+=s}{/* 새로 밀린 만큼만 근력 비율을 곱한다 */const p=e.kbp||0;if(e.kb>p)e.kb=p+(e.kb-p)*pushF(e)}let kbm=0;if(e.kb>0){kbm=1;const s=Math.min(e.kb,240*dt);e.kb-=s;e.d=Math.max(0,e.d-s)}e.kbp=e.kb>0?e.kb:0;if(!kbm&&e.flee>0&&e.fear>0){e.flee-=dt/* 천둥 공포: 겁에 질려 그 자리에 얼어붙듯 멈춤 (걷지 않음) */}else if(!kbm)e.d+=EN[e.k].v*r*dt*(e.el2&&e.el=='fire'?1.25:1)*(PR(e).SPD||1)/* 맵이 넓어진 만큼 빨리 걸어 도착 시간은 같게 */;e.hit-=dt;
  if(e.rt>0&&PR(e).mg&&LR(e)-e.d<=PR(e).mg*KU){/* 두 길이 합쳐진 뒤에는 첫 길에 있는 것으로 친다 (회오리·덫이 함께 걸리게) */e.d=LR(null)-(LR(e)-e.d);e.rt=0}if(e.lg>0)e.lg-=dt;if(ROADM()&&e.d>=LR(e)-ST_GAP*KU){/* 길목: 끝까지 가면 그냥 지나가 버린다 → 목숨 하나 */e.dead=1;e.gone=1;B.en=Math.max(0,B.en-1);FX.on('roadleak',e);if(B.en<=0&&!B.over)B.over=2;continue}if(B.iw&&B.iw.up&&!e.tw){const wd=LR(e)-ST_GAP*KU-IWD*KU-(26+EN[e.k].r*.5)*KU/* 큰 돼지 배 앞 */;if(e.d>=wd){if(e.k=='b'&&!e.mini){/* 철벽: 보스는 느려지기만 */e.d-=EN[e.k].v*dt*.65*(PR(e).SPD||1);if(e.d<wd+70*KU&&!(e.iwa>0)&&!(e.bln>0)){e.iwa=1.6;e.lg=.3;B.iw.hp-=eAtk(e);FX.on('iwhit',e,1)}}else{/* 철벽에 막혀 돼지를 때린다. 이미 지나간 적은 순간이동 말고 빠르게 밀려난다 */e.d=Math.max(wd,e.d-260*KU*dt);if(e.d<=wd+4&&!(e.iwb>0)){/* 배에 부딪혀 통! 살짝 튕겨 나간다 */e.iwb=IWB;e.iwm=(e.k=='s'||e.mini?10:14+Math.random()*10)*KU;e.sq=.15;const h=!(e.iwa>0)&&!(e.bln>0);if(h){e.iwa=1.2;e.lg=.3;B.iw.hp-=eAtk(e)}FX.on('iwhit',e,h)}}}}if(e.iwa>0)e.iwa-=dt;if(e.iwb>0){/* 튕기는 동안: 걷지 않고 뒤로 밀리며 폴짝 */const q=e.iwb/IWB;e.iwb-=dt;e.d=Math.max(0,e.d-EN[e.k].v*dt*(PR(e).SPD||1)-e.iwm*2*q*dt/IWB)}
  if(S.m.mode=='idle'&&e.d>=LR(e)-ST_GAP*KU){/* 산신령 앞(받침대 아래)에 멈춰 서서 죽을 때까지 때린다. 옆으로 퍼져 서서 동상·서로와 덜 겹친다. 졸개는 약하게, 보스는 세게 */e.d=LR(e)-ST_GAP*KU;if(e.sw=='T'&&!e.dead){/* 항아리: 수호물에 닿으면 저절로 깨지고 도깨비불이 쏟아진다 */swBurst(e);e.dead=1;e.potS=1}else if(!e.atS){e.atS=1;e.jxT=((B.stN=(B.stN||0)+1)%5-2)*14*KU+(Math.random()-.5)*4*KU;e.jyT=HR&&e.k!='b'?((Math.floor(B.stN/5)%3)-1)*10*KU:null/* 수호물 앞에 많이 모이면 앞뒤 세 줄로 */;if(e.sw=='W'||e.sw=='K'||e.sw=='M'||e.sw=='J')e.jxT=14*KU*(e.fx||1)/* 덩치: 주먹이 닿게 한 걸음 더 다가선다 */}e.jx+=((e.jxT||0)-e.jx)*Math.min(1,dt*6);if(e.jyT!=null)e.jy+=(e.jyT-e.jy)*Math.min(1,dt*6);if(e.sw=='K'&&e.sat!=null&&e.sat<SLAM.aw&&!e.smk0){e.smk0=1;FX.on('slammark',{at:1,e,R:SLAM.R})}if(!e.dead&&!(e.bln>0)/* 눈이 부시면 못 때린다 */&&(e.sat=(e.sat==null?e.sw=='W'||e.sw=='K'||e.sw=='M'||e.sw=='J'?1:.35:e.sat)-dt)<=0){const bs=e.k=='b'&&!e.mini,dm=eAtk(e);e.sat=e.sw=='W'||e.sw=='K'||e.sw=='M'||e.sw=='J'?PUNCH:bs?1.6:1.2;if(e.sw=='W')FX.on('punch',e);else if(e.sw=='K'){e.smk0=0;FX.on('slam',e,{n:slamHit(e,SLAM.at),s:1})}else e.lg=.3;if(B.sgbar>0){FX.on('sgblock',e);continue}const dmx=S.m.map==0&&MS().st==1&&!S.lab?.5:1/* 1-1 당근밭: 아슬아슬하게 깨질 만큼 덜 아프게 */;B.en=Math.max(0,B.en-dm*dmx);run.lost+=dm/10;FX.on('leak',e,-dm);if(B.en<=0&&!B.over){B.over=2;break}}}
  else if(e.d>=LR(e)){if(e.mini){e.dead=1;run.lost+=3;if(S.m.mode=='idle'){const c=e.el2?3:e.k=='s'?2:1;B.en=Math.max(0,B.en-c);FX.on('leak',e,-c);if(B.en<=0&&!B.over)B.over=2}else FX.on('leak',e);if(S.m.mode=='idle'){}else{B.life-=3;if(B.life<=0){B.over=2;break}}}else if(e.k=='b'&&B.bw){e.dead=1;B.over=2;FX.on('bfail',e);break}else if(e.k=='b'){e.d=PR(e).on*KU;B.laps++;B.q.push(...'nnnnnnnn'.slice(0,Math.min(8,4+B.laps)));FX.on('lap',e)}else{e.dead=1;run.lost++;if(S.m.mode=='idle'){const c=e.el2?3:e.k=='s'?2:1;B.en=Math.max(0,B.en-c);FX.on('leak',e,-c);if(B.en<=0&&!B.over)B.over=2}else FX.on('leak',e);if(S.m.mode=='idle'){}else{B.life--;if(B.life<=0){B.over=2;break}}}}
  const p=at(PR(e),e.d);p[0]+=e.jx;p[1]+=e.jy;if(e.x!=null&&Math.hypot(p[0]-e.x,p[1]-e.y)>40*KU&&!HR)FX.on('portal',{x0:e.x,y0:e.y,x1:p[0],y1:p[1]},e)/* 포탈로 순간이동 */;{/* 보는 방향: 길이 나아가는 쪽. 수호물 앞에 서면 수호물 쪽 (옆으로 비켜서거나 밀려도 안 뒤집힌다) */const L_=LR(e),d_=e.atS?L_-20*KU:Math.min(e.d,L_-9*KU),t_=at(PR(e),d_+8*KU)[0]-at(PR(e),d_)[0];e.fx=e.rev>0?(p[0]<e.x-.01?-1:p[0]>e.x+.01?1:e.fx||1):t_>2*KU?1:t_<-2*KU?-1:e.fx||1;if(e.atS&&P().ST){const q=P().ST[0]*KU-e.x;if(Math.abs(q)>10*KU)e.fx=q>0?1:-1}/* 수호물을 길 끝 옆에 따로 세운 맵: 수호물 쪽을 본다 */}e.x=p[0];e.y=p[1]}
 if(!B.over&&S.m.mode!='boss'&&B.h>=WVN()&&!B.q.length&&!B.pk&&!(HR&&B.bst0>B.t)&&!B.es.some(e=>!e.dead)&&!B.bw){/* 12웨이브를 다 막으면: 보스 스테이지면 보스가, 아니면 클리어 */const bs=bossSt();if(!bs)B.over=1;else{B.bw=bs;const q=spawn('b');if(bs==1){q.hp*=.45;q.mx=q.hp;q.half=1}else{q.hp*=.8;q.mx=q.hp}FX.on('bwave',bs)}}
 if(B.over==2&&S.m.mode!='boss'&&S.m.map==0&&MS().st==4&&!S.lab&&S.story&&!S.story.c1t){B.over=0;B.en=0;B.l14=1}/* 1-4: 지는 건 정해진 일 → 게임 오버 대신 연출로 */if(B.l14&&S.story&&S.story.c14r)B.t=Math.min(B.t,(B.h+1)*HL-.5)/* 몰려오는 동안 웨이브는 끝나지 않는다 */
 if(B.over){return}
 B.uq-=dt;let star=null;if(SW)swStep(dt);else if(WD&&!S.lab)swFoeStep(dt)/* 가로판 이야기 판: 새 도깨비들이 하는 짓 */;if(B.uq<=0&&!S.lab&&!SW&&!((S.m.mode=='boss'||B.bw)&&!S.m.bauto)){let m=0;for(const u of S.units)if(u.on&&!(u.st>0)&&u.cd<=dt&&!(u.sk>B.t)&&S.lv[u.t]>=UNLOCK&&!(u.uc>0)){const v=(u.t==B.lu?.5:1)*(1+Math.random());if(v>m){m=v;star=u}}}
 {/* 그림자 분신이 서 있는 동안: 쥐 필살기가 차면 다른 지신 차례를 기다리지 않고 바로 쓴다 (분신들도 같이) */const su=B.shd&&B.shd.u;if(su&&su.on&&!S.lab&&!(su.uc>0)&&!(su.st>0)&&!su.ul&&!(su.hold>0)&&!su.w8)star=su}
 for(const u of S.units){if(!u.on)continue;if(u.uc>0)u.uc-=dt*(terOf(u).cd||1);if(u.echo>0){u.echo-=dt;if(u.echo<=0&&B.es.some(e=>!e.dead)){const e=ultAim(u)||B.es.find(e=>!e.dead&&e.d>=PR(e).on*KU-10);if(e){u.ux=e.x;u.uy=e.y;u.ul=1;u.echoed=1;u.ulm=.6;release(u);u.ulm=1;u.echoed=0;u.ul=0;FX.on('echo',u)}}}u.bs-=dt;u.ba-=dt;u.imm-=dt;if(u.ecb>0)u.ecb-=dt;if(u.hold>0){u.hold-=dt;continue}if(u.roar||u.fk){u.an=0;continue}if(B&&bigStep(u,dt)){u.an=0;continue}/* 긴 쿨 스킬 준비 중엔 기본 공격 멈춤 *//* 포효하는 동안은 기본 공격을 하지 않는다 */if(u.st>0){u.st-=dt;continue}u.slow-=dt;u.cd-=dt*(u.slow>0?.5:1);u.an=Math.max(0,(u.an||0)-dt);if(u.w8>0&&(u.w8-=dt)<=0){u.w8=0;release(u)}if(u.cd>0)continue;const T=TY[u.t];
  if(u==star){const e=ultAim(u);if(e){u.ul=1;u.ch=0;u.uc=ucFull(u);u.an=u.ad=ULT;u.w8=ulWind(u);u.cd=ULT;u.ux=e.x;u.uy=e.y;u.f=e.x<u.x?-1:1;B.uq=ULGAP;B.lu=u.t;FX.on('charge',u);continue}u.sk=B.t+.7}
  let b=null,bd=rng(u);for(const e of B.es){if(e.dead||e.d<PR(e).on*KU-10)continue;const d=Math.hypot(e.x-u.x,e.y-u.y)-EN[e.k].r*.5;if(d<bd){bd=d;b=e}}
  if(!b)continue;u.ul=0;u.ch=(u.ch||0)+1;u.cd=T.cd/((1+upv(u.t,'spd'))*(1+atv(u.t,'fast')/100)*sgSpd()*(terOf(u).spd||1)*(itOn(u,'rage')?4:1)*stat(u.t).s*(u.bs>0?1+u.bsv:1)*(u.t==8?1+MOM.v*(u.mkn||0):1)*(coop(u.t,'spd')?1.12:1));u.an=u.ad=Math.min(ANT[u.t],u.cd*.96);u.w8=u.ad*HITT[u.t];B.tg[u.id]=b;u.ux=b.x;u.uy=b.y;u.f=b.x<u.x?-1:1}
 ulStep(dt);autoLearn(dt);sgStep(dt);fireStep(dt);stormStep(dt);gswStep(dt);wetStep(dt);rushStep(dt);leapStep(dt);roarStep(dt);swingStep(dt);cloneStep(dt);fkStep(dt);plagueStep(dt);quakeStep(dt);rainStep(dt);bounceStep(dt);ratStep(dt);pigStep(dt);snkStep(dt);spinStep(dt);iaiStep(dt);snipeStep(dt);
 for(const s of B.sh){if(!s.e.dead){s.tx=s.e.x;s.ty=s.e.y}const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy),v=(HIDE.has(s.z)?1100:s.t==1?520:300)*dt;
  if(d<=v){s.x=s.tx;s.y=s.ty;s.done=1;const R=s.aoe;if(R){FX.on('boom',s,R);for(const e of B.es)if(Math.hypot(e.x-s.tx,e.y-s.ty)<R+EN[e.k].r*.5)strike(e,s.a,s.z,s.u)}else{FX.on('arrow',s);let a=s.a;if(s.z===3&&s.u&&!s.e.dead){/* 토끼 기본 공격 가호: 바람·꿰뚫기·집중 */const U=HJ().up[3]||{},e=s.e;if(U.fa){if(s.u.ftg===e)s.u.fn=Math.min(6,(s.u.fn||0)+1);else{s.u.ftg=e;s.u.fn=0}a*=1+.15*s.u.fn}if(U.pa){const d=EN[e.k].def;if(d>0&&d<1)a/=1-d;if(e.k=='a'||e.k=='s')a*=1.6}if(U.wa&&Math.random()<.25+.05*(U.wa-1)&&e.k!='b'){e.kb=(e.kb||0)+30;FX.on('wpush',e);if(U.wv&&Math.random()<.1)miniTor(e,s.u)}}{strike(s.e,a,s.z,s.u);skill(s.e,a,s.z)}}}
  else{s.x+=dx/d*v;s.y+=dy/d*v;s.r=Math.atan2(dy,dx)}}
 B.sh=B.sh.filter(s=>!s.done);B.es=B.es.filter(e=>!e.dead)}
function reward(){const s=S.stage,c=clearOf(s),q=questOf(s),ok=q.ok(run);S.gold+=c.g;S.tic+=c.t;if(ok){S.gold+=c.g*q.m;S.tic+=c.t*q.m}S.best=Math.max(S.best,s+1);S.lose=0;const w=[];return{c,q,ok,w}}

// ───── 레벨: 경험치가 차면 오른다. 레벨은 영원히 남는다 ─────
let XPM=10,XPC=25,XPE=1.25;const setX=(m,c,e)=>{XPM=m;XPC=c;XPE=e};const LVMAX=60,need=l=>Math.round(XPC*(l+1)**XPE);
function hrGain(e){if(e.cutW)return 0/* 첫 장면의 도깨비불은 혼불을 안 준다 */;/* 적 하나를 잡은 몫의 혼불 */const w=(hrW(e.sw||(e.red==2?'y':'z'))*(e.spb?.4:1))/hrTot(),x=w*HRX*(MS().st<(S.m.wmx||1)?.25:1);/* 나와 있는 지신 모두 같은 경험치 (나눠 갖지 않는다) */for(const u of placed()){const t=u.t;S.m.xp[t]+=x;while(S.lv[t]<HRL-1&&S.m.xp[t]>=HRN(S.lv[t])){S.m.xp[t]-=HRN(S.lv[t]);S.lv[t]++;FX.on('lvup',t)}}/* 혼불: 몫을 모아 두다가 가끔 한꺼번에 떨어뜨린다. 언제 떨어질지는 모르지만 운이 나빠도 다섯 마리 안에는 나온다. 큰 적은 늘 떨어뜨린다 */const gm=twSoul(e)/* 할아버지 장승 곁 */;B.gf=(B.gf||0)+w*HRG(MS().st)*(1+gm);const u=HRG(MS().st)/hrTot();B.gn=B.gn||u*(1.6+Math.random()*2.8);if(gm)B.gn=Math.min(B.gn,u*2);if(B.gf<B.gn-1e-6)return 0;B.gn=0;const g=Math.floor(B.gf);B.gf-=g;return g}
function gainXP(x){if(HR)return;if(B&&B.cutH)return/* 연출로 잡은 적은 경험치 없음 */;const P=placed();if(!P.length)return;if(S.m.map==0&&S.m.mode!='boss'&&MS().st<=5)x*=(WD?TUTXW:TUTX)[MS().st];run.xp=(run.xp||0)+x;const q=x/P.length;for(const u of P){const t=u.t;S.m.xp[t]+=q;while(S.lv[t]<LVMAX-1&&S.m.xp[t]>=need(S.lv[t])){S.m.xp[t]-=need(S.lv[t]);S.lv[t]++;FX.on('lvup',t)}}}
// ───── 방치: 고른 지신이 한 명씩 선다 ─────
// 보스전 자리 놓기: 빈자리면 앉히고, 다른 지신이면 자리를 바꾸고, 같은 지신 같은 등급이면 합친다
function place(u,i){if(!u||!(i>=0&&i<MAXP))return{r:'no'};const v=placed().find(x=>x.s==i&&x!=u);
 if(v&&v.t==u.t&&v.g==u.g&&u.god==null&&v.god==null&&!u.sm&&!v.sm){const g=u.g;if(g==4){v.z=(v.z||0)+1+(u.z||0);v.c+=u.c;S.units=S.units.filter(x=>x!=u);return{r:'merge',u:v}}
  const L=S.units.filter(x=>x.t==u.t&&x.g==g&&x.god==null&&!x.sm);if(L.length<NEED[g])return{r:'need',n:NEED[g]-L.length};const use=[v,u,...L.filter(x=>x!=u&&x!=v).sort((a,b)=>a.on-b.on)].slice(0,NEED[g]);
  S.units=S.units.filter(x=>!use.includes(x));const n=mk(u.t,g+1,use.reduce((a,x)=>a+x.c,0));sit(n,i);return{r:'merge',u:n}}
 const from=u.on?u.s:-1;if(v){if(from>=0)sit(v,from);else v.on=0}sit(u,i);return{r:v?'swap':'ok'}}
function unplace(u){if(u){u.on=0}}
const seatN=()=>MAXP;
function idleUnits(){S.units=[];if(!(S.sh>=1)){S.sh=1;S.m.pk12=1}S.m.pick=S.m.pick.filter((t,i,a)=>a.indexOf(t)==i&&GOT(t)).slice(0,shCap());for(const t of S.m.pick)mk(t,0,0);MAXP=12;seat();if(S.m.us&&S.m.mode!='boss')for(const u of placed()){/* 앞 판에서 앉았던 자리 번호로 다시 앉힌다 (그 자리가 열려 있고 비어 있으면) */const s=S.m.us[u.t];if(s!=null&&seats()[s]&&seatOpen(s)&&!placed().some(x=>x!=u&&x.s==s))sit(u,s)}}
// 수호신당: 레벨이 오를수록 방치 맵에 내보낼 수 있는 지신이 늘어난다 (1레벨 2명 → 11레벨 12명)
const SH_MAX=12,CAP0=3,shCap=()=>HR?CAPW(MS().st):WD?6:Math.min(12,(MS()&&MS().cap)||CAP0)/* 지신 자리: 챕터마다 3명부터, 그 챕터 안에서만 혼불로 늘린다 */,shCost=()=>Math.round(120*Math.pow(1.75,shCap()-CAP0)*Math.pow(1.1,S.m.map*CHN)/10)*10;
function shUp(){if(shCap()>=SH_MAX)return 'max';const c=shCost();if(S.gold<c)return 'gold';S.gold-=c;MS().cap=shCap()+1;return 1}
const GOT=t=>!!S.lab||!S.m.got||S.m.got.includes(t)/* 만난 지신인가 */;function bigGrant(){/* 가로판: 레벨 5가 되면 둘째(긴) 스킬이 저절로 열린다 */for(const u of placed()){const k=BIGS[u.t];if(k&&S.lv[u.t]>=BIGU&&!skHas(u.t,k.n)){skLv(u.t,k.n);S.skl[u.t+':'+k.n]=1;FX.on('newsk',u,k.n)}}}
const ucFull=u=>(SW&&SWC[u.t]?SWC[u.t][0]:UCD)*stat(u.t).c*(coop(u.t,'cd')?.8:1)*skCdM(u.t,ulOf(u.t).n)*(1-upv(u.t,'cd')-(u.t==3?upv(3,'ycd'):0))/* 스킬 쿨타임 처음부터 */;
function togglePick(t){/* 지신을 빼거나 넣는다. 다른 지신은 손대지 않는다 (자리·스킬 쿨타임 그대로). 뺀 지신의 남은 쿨타임은 적어 두었다가 다시 넣을 때 이어 간다 */const p=S.m.pick,i=p.indexOf(t);
 if(HR){/* 가로판: 첫 지신은 공짜, 다음부터 혼불. 부른 지신은 내보내지 않는다 */if(i>=0||!GOT(t)||p.length>=shCap())return 0;const c=sumCost();if(S.gold<c)return 0;S.gold-=c}
 if(i>=0){p.splice(i,1);const u=S.units.find(x=>x.t==t);if(u&&B)(B.rest=B.rest||{})[t]={uc:u.uc||0,bc:u.bc||0,at:B.t};for(const x of S.units)if(x.t==t)x.on=0;S.units=S.units.filter(x=>x.t!=t);return 1}
 if(!GOT(t)||p.length>=shCap())return 0;p.push(t);const u=mk(t,0,0);seat();const s=(S.m.us||{})[t];if(s!=null&&seats()[s]&&seatOpen(s)&&!placed().some(x=>x!=u&&x.s==s))sit(u,s);
 const r=B&&B.rest&&B.rest[t];if(r){const d=B.t-r.at;if(r.uc>d)u.uc=r.uc-d;if(r.bc>d)u.bc=r.bc-d}
 else if(B&&!S.lab){/* 싸우는 중에 처음 들어온 지신은 쿨타임을 처음부터 기다린다 (새 지신으로 갈아 끼우며 스킬을 계속 쓰지 못하게). 시작 전에 앉힌 지신은 바로 쓸 수 있다 */u.uc=ucFull(u);if(BIGS[t])u.bc=bigCd(u)}return 1}
function goMap(i){if(!MAPS[i]||!S.m.maps[i].open)return 0;S.m.map=i;S.m.mode='idle';B=null;idleUnits();return 1}
// ───── 보스전: 뽑기로 새로 짜고, 들고 간 무기가 닳는다 ─────
const WEAR=.45,RP=[30,90,260,700,2000],repCost=w=>Math.ceil(RP[w.g]*(100-w.d)/100),wearOn=()=>[...new Set(placed().map(u=>u.t))].map(wOf).filter(Boolean);
function repair(w){const c=repCost(w);if(!c||S.gold<c)return 0;S.gold-=c;w.d=100;return 1}
function startBoss(){if(!MS().ok||MS().st>NST)return 0;S.m.mode='boss';S.m.g0=S.gold;S.units=[];S.nd=0;S.lose=0;MAXP=ST().seats;B=null;return 1}
function bossWear(dt){}
// 끝: r=1 이김, 2 짐, 3 도망. 결과를 돌려주고 방치로 돌아간다
function endBoss(r){const out={r,spent:S.m.g0-S.gold,w:[],broke:[]};const used=wearOn();
 if(r==1){const m=MS(),g=Math.round(260*eff());S.gold+=g;out.g=g;out.sc=scroll();m.st++;m.ok=0;m.days=0;if(m.st==3&&S.m.maps[S.m.map+1])S.m.maps[S.m.map+1].open=1;out.st=m.st}
 if(r==2)for(const w of used){w.d=0;out.broke.push(w)}
 S.m.mode='idle';B=null;S.lose=0;idleUnits();return out}

// ───── 영기(靈氣): 판(출정 → 챕터를 깨거나 질 때까지)이 끝나면 받는 재화. 마당의 태극 강화에 쓴다. 혼불은 판 안에서만 쓰고 끝나면 사라진다 ─────
const TGU={at:{n:'지신 공격력',u:'%',per:4,max:20,b:6},en:{n:'산신령 기운',u:'',per:2,max:10,b:8},g:{n:'시작 혼불',u:'',per:50,max:10,b:5}};
const tgo=()=>{if(!S.tg)S.tg={at:0,en:0,g:0};return S.tg},tgL=k=>tgo()[k]||0,tgv=k=>tgL(k)*TGU[k].per,tgLv=()=>1+Object.keys(TGU).reduce((a,k)=>a+tgL(k),0),
 tgCost=k=>Math.round(TGU[k].b*Math.pow(1.4,tgL(k))),ykSt=()=>2*(S.m.map+1),ykCh=()=>20*(S.m.map+1);
function tgUp(k){const g=TGU[k];if(!g)return 'no';if(tgL(k)>=g.max)return 'max';const c=tgCost(k);if((S.yk||0)<c)return 'yk';S.yk-=c;tgo()[k]++;return 1}
/* 판 정산: 모은 영기를 넣고, 혼불은 처음 값으로 */function chal(){const m=MS();if(!m.farm)return 0;m.farm=0;m.fw=0;m.st++;B=null;idleUnits();return 1}
function settle(){S.inv=[];const y=S.ykr||0;S.yk=(S.yk||0)+y;S.ykr=0;S.gold=GOLD0+tgv('g');return y}
// 방치 하루가 끝나면
function idleDay(win){if(S.m.mode!='boss'){S.m.us={};for(const u of placed())S.m.us[u.t]=u.s}/* 판이 끝날 때 앉은 자리 기억 */const m=MS();if(B&&B.t>20)S.m.rate={g:Math.max(0,S.gold-B.gs)/B.t,x:(run.xp||0)/B.t};
 if(!win){m.days++;const back=m.st>1&&!m.farm;if(back){m.st--;m.farm=1}m.fw=0;B=null;idleUnits();return{win:0,back,farm:!!m.farm}}/* 지면 앞 판으로 물러나 그 판을 돌며 큰다. 판은 안 끝난다 *//* 보스를 잡으면 챕터 클리어: 골드, 두루마리, 다음 챕터 */const g=HR?0:clearG(),bs=bossSt(),scN=bs==2?5:bs==1?2:0/* 두루마리: 챕터 보스 5, 작은 보스 2 */;S.gold+=g;S.scr2=(S.scr2||0)+scN;const sc=scN?{n:scN}:null;m.days=0;m.ok=0;S.ykr=(S.ykr||0)+ykSt();if(m.farm){m.fw=(m.fw||0)+1;if(S.au&&S.au.p&&m.fw>=3){m.farm=0;m.fw=0;m.st++}/* 자동이면 앞 판 세 번 깰 때마다 다시 도전 */B=null;idleUnits();return{win:1,g,sc,farm:!!m.farm,chal:!m.farm}}m.st++;let nx=null,yk=null;
 if(!WD&&m.st>CHN){S.ykr+=ykCh();yk=settle();const n=S.m.maps[S.m.map+1];if(n){n.open=1;S.m.map++;S.m.mode='idle';B=null;idleUnits();nx=MP().n}else m.st=CHN}else{B=null;idleUnits()}
 return{win:1,g,sc,nx,yk}}
// ───── 보스전 덱: 뽑기에 나올 지신을 여섯까지 고른다 ─────
const DECK=6,deckOf=()=>{const d=(S.m.deck||[]).filter((t,i,a)=>a.indexOf(t)==i).slice(0,DECK);return d.length?d:[...Array(12).keys()].sort((a,b)=>S.lv[b]-S.lv[a]).slice(0,DECK)};
const drawZ=()=>{if(S.m.mode!='boss')return anyZ();const d=deckOf();return d[Math.random()*d.length|0]};
function toggleDeck(t){const d=S.m.deck=deckOf().slice(),i=d.indexOf(t);if(i>=0){if(d.length>1)d.splice(i,1)}else if(d.length<DECK)d.push(t);else return 0;return 1}
// ───── 영혼 넣기: 다른 지신을 바쳐 한 지신을 신화만큼 키운다 ─────
const SMAX=GMUL[4],soulV=f=>GMUL[f.g]*.6;
function soul(h,f){if(!h||!f||h==f||h.god!=null||f.god!=null||(h.sm||GMUL[h.g])>=SMAX)return 0;h.sm=Math.min(SMAX,(h.sm||GMUL[h.g])+soulV(f));h.souls=(h.souls||[]).concat(f.t).slice(-8);S.units=S.units.filter(u=>u!=f);seat();return 1}
// ───── 조합 신화: 정해진 지신 넷을 모으면 사신이 내려온다 (영웅 이상) ─────
const GODP=22,GODS=[{n:'백호',base:2,need:[2,0,0,1],c:'#eef4ff',d:'흰 호랑이. 베는 힘이 아주 세다'},{n:'청룡',base:4,need:[4,5,5,6],c:'#3ad0ff',d:'푸른 용. 여의주가 하늘을 가른다'},{n:'주작',base:9,need:[9,7,8,9],c:'#ff5a2a',d:'붉은 새. 불바람이 길을 태운다'},{n:'현무',base:11,need:[11,10,3,11],c:'#8a6aff',d:'검은 거북뱀. 땅을 울려 모두 멈춘다'}];
function godParts(i){const G=GODS[i],used=[];for(const t of G.need){const u=S.units.filter(u=>u.t==t&&u.g>=2&&u.god==null&&!used.includes(u)).sort((a,b)=>a.g-b.g||!!a.sm-!!b.sm)[0];if(!u)return null;used.push(u)}return used}
function makeGod(i){const P=godParts(i);if(!P)return null;const spot=P.find(u=>u.on&&u.t==GODS[i].base)||P.find(u=>u.on);S.units=S.units.filter(u=>!P.includes(u));const g=mk(GODS[i].base,4,0);g.god=i;if(spot){g.on=1;g.s=spot.s;g.x=spot.x;g.y=spot.y}S.m.gods=S.m.gods||{};S.m.gods[i]=1;seat();return g}
// ───── 꺼둔 동안: 마지막 방치 하루의 절반 속도로 쌓인다 (최대 8시간) ─────
function offline(now){const L=S.m.last,R=S.m.rate;S.m.last=now;if(!L||!R||S.m.mode!='idle'||!placed().length)return null;const el=Math.min(8*3600,(now-L)/1000);if(el<60)return null;const g=Math.round(R.g*el*.5),b=S.lv.slice();S.gold+=g;gainXP(R.x*el*.5);return{el,g,up:S.lv.map((v,t)=>v-b[t])}}
export {lvAt,HRN,widePlot,TWK,twList,twKinds,twAll,twReset,twCost,twBuild,twNear,bigHand,bigMan,castBig,bigReady,nearD,rainLen,wideExit,HR,HRS,ucFull,setHR,HRL,TER,terOf,lvCost,lvBuy,sumCost,CAPW,mlv,pushView,kickArm,inArm,KDIR,KARM,KBAND,ELDER,EKICK,FORGE,potIn,strawIn,stSpawn,SW,EGG,BEAT,KICK,PUNCH,SLAM,SWSK,swCd,swOn,swAim,swPack,BIGU,cutHunt,cutStep,setWHP,HS2,HS3,HS4,HS5,CTN,CKL,CKP,CKB,phxT,CKF,CKM,BRN,DGF,DGR,DGM,DGG,DGN,FRG,CLV,HMQ,MOL,OXA,HMS,HMG,HSP,oxAura,MKJ,MKP,cardCost,cardPrice,throwIn,twLand,throwPick,GRN,hjFill,TW,dAtX,AMB,cardDeal3,WVN,hjInfo,cardDeal,cardPick,cardReady,upv,UPC,TUTA,TUTX,TUTN,GOT,FARMM,ROADM,ROADL,storyJoin,storyHit,devKill,TORG,TORA,WMN,skStNeed,STN,CGK,BDW,MGF,CGB,BDT,BDS_,BDR,WWF,CGW,CGF,CGD,CGOF,MGW,MGT,MGD,GRP,strOf,ESTR,recOf,critOf,POW,skUp,skNeed,skCraft,skDrop,SKR,SKLV,SKX,skc,skLv,skHas,skPool,skGive,GL_T,GW_T,NSK,labSkills,labEnter,labExit,labCast,labBoss,labAdd,labDel,labSpawn,labAuto,NEWSK,ITK,IT_DUR,IT_MAX,itOn,useIt,autoSG,ASG,sgf,sgDesc,SGF,CAP0,chal,wave,setWV,TGU,tgL,tgv,tgLv,tgCost,tgUp,settle,ykSt,SGU,SGK,sgo,SGL,SGV,sgCost,sgUp,sgLearn,sgCast,bigCd,BIGS,bigOf,retile,spawn,PR,CL_H,clones,roar,flykick,FK,inCross,FK_BAND,seatOpen,seatCost,buySeat,soOf,CHN,bossSt,UG,ugv,ugBuy,ulDmg,ulCd,ulSz,canCall,callNext,WTYPE,WMUL,elOdds,idleG,waveG,setCHG,PCOST,UCOST,buyP,buyU,enMax,chIdx,clearG,COOP,coopOn,coop,ULF,release,ULV,ulOf,ulIdx,ulOpen,setUl,UL2,scroll,ulReady,castUl,TREE,PLV,SLV,pOpen,pSlots,pTier,psOf,togglePS,SH_MAX,shCap,shCost,shUp,seatN,place,unplace,slotKind,NEAR_UP,HIGH_UP,KIND,DECK,deckOf,toggleDeck,SMAX,soul,soulV,GODP,GODS,godParts,makeGod,offline,stat,GRO,UNLOCK,UCD,setX,MAPS,STG,NST,EL,WEAK,M,MP,MS,ST,lvOf,need,LVMAX,gainXP,idleUnits,togglePick,goMap,WEAR,RP,repCost,repair,startBoss,bossWear,endBoss,idleDay,wearOn,setP,drawCost,setD,S,B,run,FX,newRun,fresh,GR,ODDS,NEED,LIFE,MAXP,BOSSX,upCost,DRAW,CLS,TY,rng,EN,BOSS,LAND,HN,HL,HBOOST,seg,bossOf,mapOf,KU,PLAN,LENS,at,P,hpOf,goldOf,waveOf,totalOf,clearOf,questOf,hourOf,atk,placed,bench,mk,draw,combine,ZUP,seats,sit,seat,lowest,autoStep,sellOf,sell,upg,ANT,HITT,enter,begin,WG,WP,WODD,WBOSS,UNIQ,AT,wOf,atv,wName,wSell,wOn,dropW,bestW,weakW,SKILL,ULCH,ULT,UL,power,strike,hurt,step,reward,forge,setHPK,setT,DAYS,chOf,dayOf,newStage,BSK};
export const setS=v=>{S=v},setB=v=>{B=v};
