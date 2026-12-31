// 2D 길과 자리 (화면 점 단위)
const EN=[150,120],G=[150,86];
export const PATHS=[
 [[-40,320],[262,320],[262,220],[38,220],[38,120],EN,G],
 [[340,320],[38,320],[38,220],[262,220],[262,120],EN,G],
 [[-40,124],[34,124],[34,320],[266,320],[266,120],EN,G],
 [[340,124],[266,124],[266,320],[34,320],[34,120],EN,G],
 [[150,520],[150,320],[262,320],[262,220],[38,220],[38,120],EN,G],
 [[150,520],[150,320],[38,320],[38,220],[262,220],[262,120],EN,G],
 [[-40,130],[34,130],[34,320],[266,320],[266,220],[150,220],G],
 // 보스전 맵 (더 크고 길다): 봄 들판, 안개 숲, 눈 덮인 들
 [[-40,432],[256,432],[256,346],[44,346],[44,258],[256,258],[256,172],[150,172],EN,G],
 [[22,520],[22,168],[104,168],[104,440],[196,440],[196,168],[278,168],[278,124],EN,G],
 [[340,440],[40,440],[40,362],[262,362],[262,282],[40,282],[40,202],[262,202],[262,134],EN,G],
 // 챕터 1-3, 3-3
 [[-40,330],[268,330],[268,262],[92,262],[92,192],[268,192],[268,120],EN,G],
 [[340,150],[252,150],[252,330],[150,330],[150,200],[48,200],[48,120],EN,G]];
// 자리는 줄을 맞춘다: [가로, 세로]
const row=(y,...x)=>x.map(v=>[v,y]);
const SEAT=[ // 방치 자리: 붉은(near)=길 바로 옆 굽은 곳, 푸른(high)=여러 줄을 내려다보는 곳 (tools/seats.py로 고름)
 [[96,188,'near'],[198,290,'near'],[174,248,'near'],[222,248,'near'],[66,152,'near'],[186,164,'high'],[234,164,'high'],[210,122,'high'],[282,164,'high'],[108,254],[132,158],[144,284],[60,254],[24,284],[258,122]],
 [[102,290,'near'],[204,188,'near'],[78,248,'near'],[126,248,'near'],[234,152,'near'],[114,164,'high'],[66,164,'high'],[90,122,'high'],[18,164,'high'],[174,254],[162,164],[222,254],[270,254],[42,122]],
 [[234,182,'near'],[66,254,'near'],[96,290,'near'],[204,290,'near'],[234,254,'near'],[150,236,'high'],[198,224,'high'],[144,188,'high'],[102,212,'high'],[186,164],[84,164],[144,284],[96,116]],
 [[66,182,'near'],[66,254,'near'],[96,290,'near'],[204,290,'near'],[234,254,'near'],[150,236,'high'],[102,224,'high'],[144,188,'high'],[192,206,'high'],[108,158],[216,164],[144,284],[204,116],[168,146]],
 [[198,290,'near'],[96,188,'near'],[222,248,'near'],[174,248,'near'],[66,152,'near'],[108,278,'high'],[186,164,'high'],[60,278,'high'],[84,320,'high'],[132,158],[234,182],[18,248],[282,188],[204,116],[258,140]],
 [[96,290,'near'],[204,188,'near'],[120,248,'near'],[72,248,'near'],[234,152,'near'],[192,278,'high'],[114,164,'high'],[240,278,'high'],[210,326,'high'],[162,164],[66,182],[282,248],[18,188],[96,116],[144,290]],
 [[210,290,'near'],[234,248,'near'],[186,248,'near'],[108,290,'near'],[66,260,'near'],[90,218,'high'],[90,170,'high'],[246,164,'high'],[90,122,'high'],[138,254],[198,182],[204,134],[282,194],[42,104],[282,134]],
 // 보스전 자리: 앞의 6·8·10개를 단계마다 쓴다
 [[100,389],[200,389],[100,302],[200,302],[284,389],[16,302],[60,150],[284,215],[150,215],[240,130]],
 [[63,300],[150,300],[237,300],[63,400],[290,300],[240,140],[63,215],[237,215],[150,390],[150,200]],
 [[100,401],[200,401],[100,322],[200,322],[290,322],[20,130],[100,242],[200,242],[290,401],[290,242]],
[[174,224,'near'],[186,290,'near'],[192,164,'near'],[222,230,'near'],[138,290,'near'],[36,248,'high'],[90,134,'high'],[36,200,'high'],[42,152,'high'],[234,296],[90,296],[144,158],[282,224],[42,296],[240,164]],
[[180,260,'near'],[114,170,'near'],[222,284,'near'],[222,218,'near'],[180,194,'near'],[90,260,'high'],[90,308,'high'],[42,260,'high'],[210,110,'high'],[174,146],[18,104],[18,218],[258,116],[282,242],[222,170]]];
const C={};
const SQ=(y,pi)=>pi>=7&&pi<10&&y>120?120+(y-120)*.84:y; // 보스 맵: 대기 칸이 커진 만큼 세로를 조금 눌러 담는다
// 길 하나를 재는 도구: 점 목록 → 구간, 길이, 거리로 자리 찾기
function route(PT0,pi,W,H){const PT=PT0.map(([x,y])=>[x,SQ(y,pi)]),SG=[];let LEN=0;for(let i=1;i<PT.length;i++){const[a,b]=[PT[i-1],PT[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);SG.push([a,b,LEN,l]);LEN+=l}
 const at=d=>{const s=SG.find(s=>d<s[2]+s[3])||SG[SG.length-1],t=Math.max(0,Math.min(1,(d-s[2])/s[3]));return[s[0][0]+(s[1][0]-s[0][0])*t,s[0][1]+(s[1][1]-s[0][1])*t,(s[1][0]-s[0][0])/s[3]]};
 const inn=d=>{const[x,z]=at(d);return x>-6&&x<W+6&&z>-6&&z<(H?H-8:pi>=7&&pi<10?470:372)};let on=0;while(on<LEN&&!inn(on))on+=4;return{PT,SG,LEN,at,on}}
// 여러 갈래 길: RTS[pi] = [갈래1, 갈래2, ...] (모두 동상으로 모인다). 없으면 PATHS[pi] 하나
export const RTS={},WID={},HGT={},META={};
export function addMap(pi,routes,seats,w,h,meta){RTS[pi]=routes;PATHS[pi]=routes[0];SEAT[pi]=seats;WID[pi]=w;HGT[pi]=h;META[pi]=meta;delete C[pi]}
export function plan(pi){if(C[pi])return C[pi];const W=WID[pi]||300,H=HGT[pi],M=META[pi]||{},R=(RTS[pi]||[PATHS[pi]]).map((p,i)=>{const r=route(p,pi,W,H);r.SPD=(M.L0?r.LEN/M.L0[i]:1)*(M.spd||1)/* 맵마다 걷는 빠르기 */;if(M.on!=null)r.on=M.on;if(i&&M.mg)r.mg=M.mg;return r}),m=R[0];
 const pathD=(x,z)=>{let mm=1e9;for(const r of R)for(const[a,b,,l]of r.SG){const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(l*l)));mm=Math.min(mm,Math.hypot(x-a[0]-t*(b[0]-a[0]),z-a[1]-t*(b[1]-a[1])))}return mm};
 return C[pi]={...m,R,W,H,G:M.G,ST:M.ST||null/* 수호물 자리 [x,y]. 없으면 길 끝 */,pathD,spots:SEAT[pi].map(([x,z0,k0,rw])=>{const z=SQ(z0,pi);const d=pathD(x,z);return[x,z,d,k0!=null?k0:pi>=7&&pi<10?(d<34?'near':d>=60?'high':''):'',!!rw]})}}

// ───── 타일 맵: 한 화면짜리 타일을 가로·세로 격자로 붙인다 ─────
// 설계는 타일 하나 300×360칸으로 하고, 실제 너비(TW)는 화면 비율에 맞춰 300~370칸으로 옆으로만 펼친다 (그림은 안 늘어나고 땅만 넓어진다)
export let TW=300;export const TH=360;
export function setTW(w){w=Math.round(Math.max(300,Math.min(420,w))/2)*2;if(w==TW)return 0;TW=w;for(const k in META){const s=META[k].spec;delete C[k];delete META[k];tileMap(+k,s)}return 1}
// 문: Lb/Lm 왼쪽(아래 320·가운데 220), Rb/Rm 오른쪽, B 아래(가운데 150), T 위(가운데 150). S는 동상
const DOOR={Lb:[0,320],Lm:[0,220],Rb:[300,320],Rm:[300,220],B:[150,360],T:[150,0]},START={Lb:[-40,320],Lm:[-40,220],B:[150,410]},SG0=[[150,120],[150,56]];/* 산신령은 길 끝(56): 위로 올려 둘레 칸을 자리로 쓴다 */
/* ───── 맵 설계도: 타일 하나 = 가로 6칸 × 세로 7칸 바둑판 (칸 하나 50칸, 가로 x=0·50…250, 세로 z=20·70…320) ─────
 #  길 (적이 다니는 길)          +  옆 입구 길 (아래에서 들어오는 갈래만)
 .  자리 (지신을 세울 수 있는 칸)  ,  빈 풀밭 (못 세움)
 T  나무   R  바위   S  산신령
 i/o는 들어오고 나가는 문 (Lb 왼쪽 아래, Lm 왼쪽 가운데, Rb·Rm 오른쪽, B 아래, T 위). ex:1은 아래에서 들어오는 갈래가 하나 더 있다는 뜻
 글자만 바꾸면 길·자리·장식이 같이 바뀐다 */
const TG={
 S_b:{i:'Lb',g:['T....T','...S..','.###..','.#....','.#####','.....#','######']},
 S_m:{i:'Lm',g:['TR....','T..S..','...###','.....#','####.#','...#.#','...###']},
 S_B:{i:'B',g:['T,....','T..S..','R..###','.....#','.#####','.#....','.###..']},
 U_bb:{i:'Lb',o:'Rb',g:['T,...T','R.....','..###.','..#.#.','..#.#.','..#.#.','###.##']},
 U_mm:{i:'Lm',o:'Rm',g:['T,,,,T',',,,R,,','..,,,.','...,..','##...#','.#...#','.#####']},
 Z_bm:{i:'Lb',o:'Rm',g:['T,,...','TR....',',..###',',..#.#','...#.#','...#..','####..']},
 Z_mb:{i:'Lm',o:'Rb',g:['T,...T','R.....','..###.','..#.#.','###.#.','....#.','....##']},
 Y_bb:{i:'Lb',o:'Rb',g:['T,,R,T',',.....','......','.#####','.#...#','.#...#','######']},
 J_mm:{i:'Lm',o:'Rm',ex:1,g:['T,,,,T',',R,,,,','......','......','######','...+..','...+..']},
 X_mm:{i:'Lm',o:'Rm',ex:1,g:['T,R...','T,....','...+++','...+.+','######','...+..','...+..']},
 V_bt:{i:'B',o:'T',g:['T..#..','T..###','.....#','.#####','.#....','.#....','.###..']},
 W_bt:{i:'B',o:'T',g:['...#..','.###..','.#....','.#####','.....#','T..###','T..#..']},
 N_bt:{i:'B',o:'T',g:['T..#..','T..###','.....#','.#####','.#....','.###..','...#..']},
 Q_bt:{i:'B',o:'T',g:['T..#..','T..#..','R..###','.....#','.#####','.#....','.###..']},
 L_mt:{i:'Lm',o:'T',g:['T..#..','T..#..','...##.','....#.','###.#.','..#.#.','..###.']},
 L_bt:{i:'Lb',o:'T',g:['T..#..','..##..','..#...','..####','.....#','.....#','######']},
 R_bm:{i:'B',o:'Rm',g:['T....T','......','.####.','.#..#.','.#..##','.###..','...#..']},
 R_bb:{i:'B',o:'Rb',g:['T,,R,T',',.....','......','.#####','.#...#','.#...#','.###.#']},
};
/* 설계도에서 적이 다니는 길(점 잇기)을 읽어 낸다 */
const DPT={Lb:[[0,320],[0,6]],Lm:[[0,220],[0,4]],B:[[150,360],[3,6]],Rb:[[300,320],[5,6]],Rm:[[300,220],[5,4]],T:[[150,0],[3,0]]};
function tgRoutes(t){const g=t.g,at=(c,r)=>r>=0&&r<7&&c>=0&&c<6?g[r][c]:'',X=c=>c*50,Z=r=>20+r*50;
 const paths=(s,e,ok)=>{const out=[],seen=new Set();const go=(c,r,acc)=>{if(out.length>12)return;if(c==e[0]&&r==e[1]){out.push(acc.slice());return}for(const[dc,dr]of[[1,0],[0,-1],[-1,0],[0,1]]){const nc=c+dc,nr=r+dr,k=nc+','+nr;if(seen.has(k)||!ok(at(nc,nr)))continue;seen.add(k);acc.push([nc,nr]);go(nc,nr,acc);acc.pop();seen.delete(k)}};seen.add(s[0]+','+s[1]);go(s[0],s[1],[s]);return out};
 const poly=(p0,cells,p1)=>{const P=[p0,...cells.map(([c,r])=>[X(c),Z(r)]),...p1];const Q=[];for(const q of P){const L=Q[Q.length-1];if(L&&L[0]==q[0]&&L[1]==q[1])continue;if(Q.length>=2){const A=Q[Q.length-2];if((A[0]==L[0]&&L[0]==q[0])||(A[1]==L[1]&&L[1]==q[1])){Q[Q.length-1]=q;continue}}Q.push(q)}return Q};
 const[sp,sc]=DPT[t.i],end=t.o?DPT[t.o]:null,ec=end?end[1]:(()=>{for(let r=0;r<7;r++)for(let c=0;c<6;c++)if(at(c,r)=='S')return[c,r+1]})(),tail=end?[end[0]]:[[150,56]];
 const br=paths(sc,ec,ch=>ch=='#').sort((a,b)=>b.length-a.length).slice(0,4).map(p=>poly(sp,p,tail));
 let ex=null;if(t.ex){const P=paths([3,6],ec,ch=>ch=='#'||ch=='+').map(p=>[p,p.filter(([c,r])=>at(c,r)=='+').length]).sort((a,b)=>b[1]-a[1]);if(P.length)ex=[poly([150,410],P[0][0],tail)]}
 const deco=[],seat=[];for(let r=0;r<7;r++)for(let c=0;c<6;c++){const ch=at(c,r);if(ch=='T'||ch=='R')deco.push([X(c),Z(r),ch]);if(ch=='.')seat.push([X(c),Z(r)])}
 return{i:t.i,o:t.o,br,ex,deco,seat}}
const TL=Object.fromEntries(Object.entries(TG).map(([k,t])=>[k,tgRoutes(t)]));
// 챕터별 스테이지 배치: [타일, 가로칸, 세로칸] (마지막이 동상 타일)
const H1=a=>a.map((n,i)=>[n,i,0]),V1=a=>a.map((n,i)=>[n,0,a.length-1-i]);
export const CHAPTERS=[
 // 1장 춘화산: 왼쪽에서 오른쪽으로
 [['S_b'],['U_bb'],['S_m'],['U_bb','Z_bm','S_m'],['S_m'],/* 1-3 산신령 칸(수호물·가호) / 1-4 세 칸이지만 화면은 산신령 칸에 고정 (첫 장면에서만 1번 칸까지 훑음) / 1-5 산신령 칸 */['U_bb','S_b'],/* 1-1 당근밭 / 1-2 왼쪽 칸만 / 1-3~1-5 세 칸 / 1-6~1-8 2·3번 칸 두 칸 */['Z_mb','S_b'],['U_mm','S_m'],['Y_bb','S_b'],['Z_bm','S_m'],['J_mm','S_m'],['Y_bb','S_b'],['X_mm','S_m'],['Z_mb','U_bb','S_b'],['U_mm','J_mm','S_m'],['Y_bb','Z_bm','S_m'],['X_mm','Z_mb','S_b'],['U_bb','Y_bb','S_b'],['J_mm','X_mm','S_m'],['Z_mb','Y_bb','S_b']].map(H1),
 // 2장: 아래에서 위로 산을 오른다
 [['S_B'],['S_B'],['S_B'],['S_B'],['S_B'],['V_bt','S_B'],['W_bt','S_B'],['N_bt','S_B'],['Q_bt','S_B'],['V_bt','S_B'],['W_bt','S_B'],['N_bt','S_B'],['Q_bt','S_B'],['V_bt','W_bt','S_B'],['N_bt','V_bt','S_B'],['W_bt','Q_bt','S_B'],['Q_bt','N_bt','S_B'],['V_bt','Q_bt','S_B'],['N_bt','W_bt','S_B'],['Q_bt','V_bt','S_B']].map(V1),
 // 3장: 꺾이는 길 (ㄱ자·ㄴ자·계단)
 [['S_b'],['S_B'],['S_m'],['S_B'],['S_b'],[['L_mt',0,1],['S_B',0,0]],[['R_bm',0,0],['S_m',1,0]],[['L_bt',0,1],['S_B',0,0]],[['R_bb',0,0],['S_b',1,0]],[['V_bt',0,1],['R_bm',0,0],['S_m',1,0]].slice(1),
  [['V_bt',0,1],['R_bm',0,0],['S_m',1,0]],[['U_bb',0,1],['L_bt',1,1],['S_B',1,0]],[['Z_mb',0,1],['L_bt',1,1],['S_B',1,0]],[['W_bt',0,1],['R_bb',0,0],['S_b',1,0]],[['U_mm',0,1],['L_mt',1,1],['S_B',1,0]],
  [['V_bt',0,2],['R_bm',0,1],['L_mt',1,1],['S_B',1,0]],[['U_bb',0,2],['L_bt',1,2],['R_bb',1,1],['S_b',2,1]],[['N_bt',0,2],['R_bm',0,1],['L_mt',1,1],['S_B',1,0]],[['Z_mb',0,1],['L_bt',1,1],['R_bm',1,0],['S_m',2,0]],[['W_bt',0,2],['R_bb',0,1],['L_bt',1,1],['S_B',1,0]]]
  .map(s=>typeof s[0]=='string'?[[s[0],0,0]]:s)];
const off=(p,X,Y)=>p.map(([x,y])=>[x+X,y+Y]),cat=(a,b)=>{const q=[...a];for(const p of b)if(!q.length||q[q.length-1][0]!=p[0]||q[q.length-1][1]!=p[1])q.push(p);return q};
// 자리 고르기 (설계 좌표에서): 길에서 알맞게 떨어진 곳 중, 길을 많이 내려다보는 곳부터
export const GRID=50;
function autoSeats(R,spec,stx,sty){/* 자리 = 설계도의 '.' 칸 (맨 위 타일 윗줄·산신령 둘레·맵 양 끝은 뺀다) */const pts=[];for(const r of R)for(let d=0;d<r.LEN;d+=8){const p=r.at(d);pts.push(p)}
 const uq=[];for(const p of pts)if(!uq.some(q=>Math.abs(q[0]-p[0])<4&&Math.abs(q[1]-p[1])<4))uq.push(p);
 const rowCov=(x,z)=>uq.filter(p=>Math.abs(p[1]-z)<16&&Math.abs(p[0]-x)<=150).length,ROWMIN=9;
 const cols=Math.max(...spec.map(s=>s[1]))+1,has=(a,b)=>spec.some(s=>s[1]==a&&s[2]==b),out=[];
 for(const[n,gx,gy]of spec)for(const[x0,z0]of TL[n].seat){if(x0==0||z0<60)continue/* 타일 경계 줄(맨 왼쪽 칸)과 맨 윗줄은 두 화면에 걸쳐 잘리니 자리로 안 쓴다 */;const x=gx*300+x0,z=gy*TH+z0;if(x<GRID||x>cols*300-GRID)continue;if(!has(gx,gy-1)&&z0<120)continue;if(Math.abs(x-stx)<=GRID&&z<sty+30)continue;const c=[x,z,0,0];c[5]='';c.rw=rowCov(x,z)>=ROWMIN;out.push(c)}
 out.sort((a,b)=>Math.hypot(a[0]-stx,a[1]-sty)-Math.hypot(b[0]-stx,b[1]-sty));{const i=out.findIndex(c=>c.rw);if(i>2){const[c]=out.splice(i,1);out.splice(2,0,c)}}return out.map(c=>[c[0],c[1],c[5],c.rw?1:0])}
export function tileMap(pi,spec){if(C[pi])return pi;const gy0=Math.min(...spec.map(s=>s[2]));spec=spec.map(([n,x,y])=>[n,x,y-gy0]);
 const cols=Math.max(...spec.map(s=>s[1]))+1,rows=Math.max(...spec.map(s=>s[2]))+1,has=(x,y)=>spec.some(s=>s[1]==x&&s[2]==y);let rs=[];
 // 설계 좌표(300×360 타일)로 길을 잇는다
 spec.forEach(([nm,gx,gy],k)=>{const T=TL[nm],X=gx*300,Y=gy*TH;
  if(k==0)rs=T.br.map(b=>cat([START[T.i]],off(b,X,Y)));else{const nx=[];for(const r of rs)for(const b of T.br)nx.push(cat(r,off(b,X,Y)));rs=nx.slice(0,4)}
  if(T.ex&&!has(gx,gy+1))for(const e of T.ex)rs.push(off(e,X,Y))});
 // 중간 입구 갈래는 뒤 타일들을 이어서 완성
 rs=rs.map(r=>{let q=r;const L=r[r.length-1];if(spec.length&&L[1]==spec[spec.length-1][2]*TH+56&&Math.abs(L[0]-(spec[spec.length-1][1]*300+150))<1)return q;const k0=spec.findIndex(([n,gx,gy])=>L[0]>=gx*300&&L[0]<=gx*300+300&&L[1]>=gy*TH&&L[1]<=gy*TH+TH&&TL[n].o&&Math.hypot(L[0]-(gx*300+DOOR[TL[n].o][0]),L[1]-(gy*TH+DOOR[TL[n].o][1]))<1);for(let k=k0+1;k>0&&k<spec.length;k++){const[n,gx,gy]=spec[k];q=cat(q,off(TL[n].br[0],gx*300,gy*TH))}return q});
 const[ln,sgx,sgy]=spec[spec.length-1],stx=sgx*300+150,sty=sgy*TH+70,RD=rs.map(p=>route(p,pi,cols*300,rows*TH)),seats=autoSeats(RD,spec,stx,sty);
 // 실제 너비로 옆으로 펼친다
 const k=TW/300,RW=rs.map(p=>p.map(([x,y])=>[x*k,y]));addMap(pi,RW,seats.map(([x,y,t,w])=>[x*k,y,t,w]),cols*TW,rows*TH,{spec,L0:RD.map(r=>r.LEN),G:{cols,rows,cells:spec.map(s=>[s[1],s[2]]),st:[sgx,sgy],TW,TH,deco:spec.flatMap(([n,gx,gy])=>TL[n].deco.map(([x,z,ch])=>[(x+gx*300)*k,z+gy*TH,ch]))}});return pi}

/* ───── 가로 맵 (?wide): 한 화면에 다 보이는 판. 길·자리·크기는 maps_wide.json 한 곳에만 적고, 그림(tools/tilemap.py)도 같은 파일을 읽는다 ───── */
import MWIDE from './maps_wide.json' with {type:'json'};
if(globalThis.MYMAP)MWIDE['1-'+globalThis.MYMAP.st]={...MWIDE['1-'+globalThis.MYMAP.st],...globalThis.MYMAP.m,hop:globalThis.MYMAP.m.hop||[]}/* 직접 만든 맵으로 해보기 */;
export const WID0=900;
function rounded(P,r){/* 꺾이는 곳을 둥글게: 모서리마다 짧은 점 여섯 개로 휜다 */const O=[P[0]];for(let i=1;i<P.length-1;i++){const[a,b,c]=[P[i-1],P[i],P[i+1]],u=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l]},A=u(b,a),B=u(b,c),s=[b[0]+A[0]*r,b[1]+A[1]*r],e=[b[0]+B[0]*r,b[1]+B[1]*r];for(let k=0;k<=6;k++){const t=k/6,m=1-t;O.push([m*m*s[0]+2*m*t*b[0]+t*t*e[0],m*m*s[1]+2*m*t*b[1]+t*t*e[1]])}}O.push(P[P.length-1]);return O}
export const wideHop=st=>((MWIDE['1-'+st]||{}).hop||[]).map(h=>h.map(v=>v*32))/* 뛰는 적이 길을 가로질러 넘는 곳: [뜨는 곳 x,y, 내리는 곳 x,y] */;
export const widePlot=st=>((MWIDE['1-'+st]||{}).plot||[]).map(([i,j])=>[i*32,j*32])/* 타워를 세울 수 있는 빈 터 [x, z] */;
export function wideExit(st){/* 나가는 길목(foe 0): 두 길이 만나는 곳에서 화면 밖까지 [x,z]들. 없으면 null */const q=MWIDE['1-'+st];if(!q||!q.road2||!q.foe||q.foe[0]&&q.foe[1])return null;const A=q.foe[0]?q.road2:q.road,B=q.foe[0]?q.road:q.road2;let k=0;while(k<A.length&&k<B.length&&A[A.length-1-k][0]==B[B.length-1-k][0]&&A[A.length-1-k][1]==B[B.length-1-k][1])k++;const P=A.slice(0,A.length-k+1).reverse().map(([x,y])=>[x*32,y*32]);if(P.length<2)return null;const R=rounded(P,16);R.E=B.slice(0,B.length-k+1).map(([x,y])=>[x*32,y*32])/* 적이 오는 길, 갈림길까지 */;return R}
export function wideMap(st){/* 1-st 판 (안쪽 번호 1~21. 화면에는 3을 건너뛰어 1-1~1-20) */const n=Math.max(1,Math.min(21,st)),id=WID0+n;if(!C[id]){const q=MWIDE['1-'+n],W=q.size[0]*32,H=q.size[1]*32,P=q.road.map(([x,y])=>[x*32,y*32]);P[P.length-1]=q.end;
  let P2=null,mg=0;if(q.road2){/* 다른 입구에서 와서 합쳐지는 길. mg: 끝에서 이만큼 남으면 첫 길과 똑같다 (그때부터 한 길로 친다) */P2=q.road2.map(([x,y])=>[x*32,y*32]);P2[P2.length-1]=q.end;let k=0;while(k<P.length&&k<P2.length&&P[P.length-1-k][0]==P2[P2.length-1-k][0]&&P[P.length-1-k][1]==P2[P2.length-1-k][1])k++;const t=rounded(P.slice(-k),16);mg=t.reduce((s,p,i)=>i?s+Math.hypot(p[0]-t[i-1][0],p[1]-t[i-1][1]):0,0)-22}
  addMap(id,P2?[P,P2].filter((_,i)=>!q.foe||q.foe[i])/* 적이 나오는 입구만. 나머지는 그림뿐인 길목 */.map(p=>rounded(p,16)):[rounded(P,16)],q.seats.map(([x,z,k])=>[x,z,k||'',0]),W,H,{on:180,L0:q.L0?[q.L0+256]:null,spd:q.spd,mg,ST:q.stone||null,G:{cols:1,rows:1,cells:[[0,0]],st:[0,0],TW:W,TH:H}});}return id}
