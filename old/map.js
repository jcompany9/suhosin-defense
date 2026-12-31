/* ───── 납작한 2D 맵: 땅마다 색표 하나로 미리 한 장 그려 둔다 ───── */
// g 풀 넷, s 돌 넷, j 돌 틈, l 나뭇잎 셋, m 산 셋, k 하늘, t 덧씌우는 색, w 날씨
const PAL=[
 {g:['#3a6438','#447440','#52884a','#70a858'],s:['#8a8e88','#969a92','#7a7e7a','#a8aaa0'],j:'#4a4e4c',l:['#c45a80','#ec88a4','#fcc4d0'],m:['#4e7a78','#62908a','#7ca89c'],k:'#9cc8d4',t:'#f4f6ff',w:'petal'},
 {g:['#54421f','#645027','#766030','#98803e'],s:['#86755a','#928064','#786850','#9c8a6c'],j:'#4a3c28',l:['#6a4a22','#94702e','#c09a48'],m:['#3a2c20','#50402c','#68563a'],k:'#a08658',t:'#fff0d8',w:'dust'},
 {g:['#1c3840','#23434a','#2b5256','#3c6c68'],s:['#566870','#61747a','#4c5d66','#6c7e80'],j:'#2a383e',l:['#1c4a48','#2a6a62','#4a9486'],m:['#172a34','#203a44','#2c4c56'],k:'#4c707a',t:'#dcf0ff',w:'fog'},
 {g:['#42301f','#503b26','#614a2c','#80633a'],s:['#74665f','#80716a','#685b55','#8c7c72'],j:'#3e322e',l:['#8e2c1c','#d05426','#f49a40'],m:['#33201e','#4a2e28','#663f30'],k:'#a86844',t:'#fff0e4',w:'maple'},
 {g:['#8298ac','#92a8ba','#a4b9c8','#c8dae4'],s:['#5c6c7e','#687888','#526272','#748492'],j:'#36424e',l:['#8aa4b8','#c4d8e4','#f4fbff'],m:['#44586c','#5c7488','#8098aa'],k:'#a8c0d0',t:'#dce8ff',w:'snow'},
 {g:['#2a2244','#322850','#3d3160','#584686'],s:['#544e70','#5f587c','#4a4464','#6c658a'],j:'#282240',l:['#482a70','#6e44a4','#a878e0'],m:['#1c1734','#282048','#362c5c'],k:'#4c3e78',t:'#e8dcff',w:'fly'},
 {g:['#241214','#2e1618','#3a1c1c','#582624'],s:['#443438','#4e3d40','#3a2c30','#5a484a'],j:'#f0581c',l:['#5a1014','#9c1e1c','#e04a28'],m:['#1a0c10','#2a1216','#3e1a1a'],k:'#702420',t:'#ffe0d8',w:'ember',lava:1}];
const BW=300,BH=900,B0=270; // B0: 맵 좌표 0이 그림에서 놓이는 높이
const LPS=[[104,104],[196,104]];
function buildMap(li,pi){const PL=Q.PLAN(Q.S.stage),W=PL.W||300,GG=PL.G,TW=GG?GG.TW:300,KX=TW/300,NT=GG?GG.cols:Math.round(W/300),HH=PL.H||372,BH=B0+HH+260,SX=PL.PT[PL.PT.length-1][0]-150/* 동상 위치 */,SY=PL.PT[PL.PT.length-1][1]-86,P=PAL[li],c=mk(W,BH),g=c.getContext('2d'),PT=Q.PLAN(Q.S.stage).PT;let sd=li*97+pi*13+5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,ri=(a,b)=>a+(r()*(b-a)|0),R=(x,y,w,h,f)=>{g.fillStyle=f;g.fillRect(x|0,y|0,w|0,h|0)},E=(x,y,a,b,f)=>{g.fillStyle=f;for(let j=-b;j<=b;j++){const w=Math.sqrt(Math.max(0,1-j*j/(b*b)))*a|0;g.fillRect(x-w|0,y+j|0,w*2+1,1)}};
 R(0,0,W,BH,P.g[1]);g.save();g.translate(0,B0);const FARM=Q.S.m.map==0&&Q.S.m.mode!='boss'&&Q.MS().st==1/* 1-1: 하늘·산 없이 맵 전체를 풀밭으로 */;
 // 뒤쪽 산
 if(!FARM){R(0,-B0,W,B0+44,P.k);for(let k=0;k<3;k++){const b=-26+k*22;for(let x=0;x<W;x++){const h=34-k*8+Math.sin(x*.021+k*2.2+li)*16+Math.sin(x*.052+k*4+li*2)*8+(x*7%5<2?1:0);R(x,b-h,1,h+70,P.m[2-k])}}
 for(let i=0;i<46*NT;i++){const x=ri(-6,W+6),y=ri(22,34),h=ri(14,30);for(let j=0;j<h;j++)R(x-j*.22,y-h+j,j*.44+1,1,j%6<2?P.m[1]:P.m[0])}
 R(0,52,W,BH,P.g[1])}else R(0,-B0,W,BH,P.g[1]);
 // ── 바닥: 16칸 타일마다 조금씩 다른 풀 무늬 (같은 무늬가 반복돼 보이지 않게) ──
 const T16=16;for(let ty=FARM?-B0:56;ty<HH+240;ty+=T16)for(let tx=0;tx<W;tx+=T16){R(tx,ty,T16,T16,P.g[1]);
  for(let i=0;i<10;i++)R(tx+ri(0,T16),ty+ri(0,T16),ri(1,3),1,P.g[ri(0,2)?0:2]); // 얼룩
  for(let i=0;i<5;i++){const x=tx+ri(1,T16-1),y=ty+ri(3,T16),f=P.g[ri(2,4)];R(x,y-3,1,3,f);R(x-1,y-2,1,2,f);R(x+1,y-2,1,1,f)} // 풀잎
  if(r()<.12){const x=tx+ri(3,13),y=ty+ri(4,13),f=P.l[ri(1,3)];R(x-1,y,3,1,f);R(x,y-1,1,3,f);R(x,y,1,1,'#fff4c8')} // 꽃
  if(r()<.06){const x=tx+ri(3,12),y=ty+ri(4,12);R(x,y,2,1,P.g[0]);R(x+2,y-1,1,1,P.g[3]);R(x-1,y-1,1,1,P.g[3])}} // 토끼풀
 for(let i=0;i<70*NT*(GG?GG.rows:1)*(FARM?1.6:1);i++)E(ri(0,W),ri(FARM?-B0:60,HH+240),ri(8,26),ri(3,9),P.g[[0,0,2][ri(0,3)]]+'');
 // ── 길 모양 ──
 const m=mk(W,BH),q=m.getContext('2d');const road=(w,f)=>{q.fillStyle=f;for(const PT of PL.R.map(r=>r.PT))for(let i=1;i<PT.length;i++){const[a,b]=[PT[i-1],PT[i]],x0=Math.min(a[0],b[0])-w,x1=Math.max(a[0],b[0])+w,y0=Math.min(a[1],b[1])-w+B0,y1=Math.max(a[1],b[1])+w+B0;q.fillRect(x0+3,y0,x1-x0-6,y1-y0);q.fillRect(x0,y0+3,x1-x0,y1-y0-6);q.fillRect(x0+1,y0+1,x1-x0-2,y1-y0-2)}};
 road(19,'#00f');road(16,'#f00');const M=q.getImageData(0,0,W,BH).data,on=(x,y)=>x<0||y<0||x>=W||y>=BH?0:M[((y+B0)*W+x)*4]>99?2:M[((y+B0)*W+x)*4+2]>99?1:0;
 const DIRT=Q.S.m.map==0&&Q.S.m.mode!='boss'/* 1장 춘화산은 모두 흙길 */,DJ=DIRT?'#4a3018':P.j;
 // ── 돌길: 크기가 제각각인 둥근 돌 (가까운 점끼리 묶어 돌 한 개) ──
 const CS=10,cells={},cell=(cx,cy)=>{const k=cx+','+cy;return cells[k]||(cells[k]={x:cx*CS+2+r()*(CS-4),y:cy*CS+2+r()*(CS-4),f:P.s[ri(0,4)],moss:r()<.18,crk:r()<.15})};
 const own=[];for(let y=56;y<HH+240;y++)for(let x=0;x<W;x++){if(on(x,y)<1)continue;const cx=Math.floor(x/CS),cy=Math.floor(y/CS);let b=null,d1=1e9,d2=1e9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=cell(cx+i,cy+j),d=(c.x-x)**2+(c.y-y)**2*1.25;if(d<d1){d2=d1;d1=d;b=c}else if(d<d2)d2=d}own.push([x,y,b,Math.sqrt(d2)-Math.sqrt(d1)])}
 const hs=(a,b)=>{let h=(a*374761393+b*668265263+li*97)|0;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967295},vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),p=hs(a,b),q=hs(a+1,b),s=hs(a,b+1),t=hs(a+1,b+1);return p+(q-p)*sx+(s-p)*sy+(p-q-s+t)*sx*sy}/* 흙 얼룩 */,DC=['#6e4a28','#7c5630','#8a6238','#9a7044'];
 if(DIRT){/* 흙길: 큰 얼룩 + 잔 얼룩 4색, 자갈, 가장자리는 풀이 덮고 조금 어둡다 */for(const[x,y]of own){const o=on(x,y);if(o==1){R(x,y,1,1,on(x,y-2)==0?P.g[3]:P.g[0]);continue}const v=vn(x/9,y/9)*.65+vn(x/3,y/3)*.35;R(x,y,1,1,DC[Math.min(3,Math.max(0,(v*4.4-.6)|0))]);const h=hs(x,y);if(h<.012)R(x,y,1,1,'#b09878');else if(h<.02)R(x,y,1,1,'#4e3420')}}else
 for(const[x,y,b,e]of own){const o=on(x,y);if(o==1){R(x,y,1,1,on(x,y-2)==0?P.g[3]:P.g[0]);continue}if(e<1.3){R(x,y,1,1,P.j);continue}
  const up=y-b.y<-2.5&&e<3.4,dn=y-b.y>2.5&&e<3;R(x,y,1,1,up?P.s[3]:dn?P.s[2]:b.f);if(b.moss&&!P.lava&&e<2.6&&r()<.5)R(x,y,1,1,P.g[2]);if(b.crk&&Math.abs(x-b.x-(y-b.y)*.6)<.6&&e>2)R(x,y,1,1,P.j)}
 // 길 가장자리: 그늘과 풀이 살짝 덮인다
 for(let y=60;y<HH+240;y++)for(let x=0;x<W;x++){const o=on(x,y);if(o==2&&on(x,y-3)<2){g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,y,1,1)}if(o==2&&on(x,y+1)<2)R(x,y,1,1,DJ)}
 if(!P.lava)for(let y=60;y<HH+240;y+=2)for(let x=0;x<W;x+=2)if(on(x,y)==1&&on(x,y+3)==2&&r()<.35){const f=P.g[ri(2,4)];R(x,y+1,1,3,f);R(x+1,y+2,1,2,P.g[0])}
 if(P.lava)for(const[x,y,b,e]of own)if(on(x,y)==2&&e<1.3&&r()<.5)R(x,y,1,1,r()<.5?'#ff8a30':'#f0581c');
 // ── 소품: 덤불·바위·꽃무리를 길과 자리를 피해 흩뿌린다 ──
 const SP=Q.PLAN(Q.S.stage).spots,free=(x,y,rr)=>{for(let j=-rr;j<=rr;j+=3)for(let i=-rr;i<=rr;i+=3)if(on(x+i,y+j))return 0;return !SP.some(s=>Math.hypot(s[0]-x,s[1]-y)<rr+12)&&y>(FARM?-B0+10:70)};
 const bush=(x,y,s)=>{E(x,y+2,10*s,3,'#00000040');for(const[k,dy,n]of[[0,0,7],[2,-2,6],[3,-4,3]])for(let i=0;i<n;i++)E(x+(r()-.5)*12*s,y-4*s+dy+(r()-.5)*4,ri(3,6)*s,ri(3,5)*s,P.w=='snow'?['#8aa0b0','#a8bccc','#c8dae4','#f4fbff'][k]:P.g[k]);for(let i=0;i<3;i++)R(x+(r()-.5)*10*s,y-6*s+(r()-.5)*4,1,1,P.l[ri(1,3)]);if(P.w=='petal'&&r()<.6)for(let i=0;i<4;i++)R(x+(r()-.5)*12*s,y-6*s+(r()-.5)*5,1,1,'#fff4f8')};
 const rock=(x,y,s)=>{E(x,y+2,8*s+2,3,'#00000040');E(x,y-2,7*s,5*s,P.s[2]);E(x-1,y-3,6*s,4*s,P.s[1]);E(x-2,y-5,4*s,2,P.s[3]);if(P.w=='snow')E(x-1,y-6,5*s,2,'#f4fbff');else if(r()<.5)R(x+1,y-6,2,1,P.g[2])};
 const flo=(x,y)=>{for(let i=0;i<7;i++){const a=x+(r()-.5)*14,b=y+(r()-.5)*7,f=P.l[ri(1,3)];R(a,b-2,1,2,P.g[3]);R(a-1,b-3,3,1,f);R(a,b-4,1,3,f);R(a,b-3,1,1,'#fff4c8')}};
 for(let i=0;i<90*NT*(GG?GG.rows:1)*(FARM?1.5:1);i++){const x=ri(6,W-6),y=ri(FARM?-B0+10:70,HH+200),k=r();if(k<.4){if(free(x,y,9))bush(x,y,.8+r()*.5)}else if(k<.7){if(free(x,y,7))rock(x,y,.6+r()*.6)}else if(free(x,y,8))flo(x,y)}
 // ── 산마루: 담과 신당 대신 바위 능선, 소나무, 구름 (1-1 풀밭 맵엔 없음) ──
 if(!FARM){
 for(let x=0;x<W;x++){const h=10+Math.sin(x*.09)*4+Math.sin(x*.23+li)*3+(x*13%7<2?2:0);R(x,58-h,1,h,P.s[2]);R(x,58-h,1,2,P.s[3]);if(x%9<2)R(x,60-h,1,h-2,P.s[1])}R(0,56,W,3,'#00000044');
 for(let i=0;i<14;i++){const x=ri(0,W),y=ri(46,56);E(x,y,ri(4,9),ri(2,4),P.s[ri(1,3)])}
 const pine=(x,y,s)=>{E(x,y+1,9*s,3,'#00000044');R(x-1,y-26*s,3,26*s,'#3a2a22');for(let k=0;k<4;k++){const w=(11-k*2.4)*s,yy=y-10*s-k*6*s;E(x,yy,w,3*s,P.w=='snow'?'#c8dae4':'#1e3a30');E(x-1,yy-1,w-2,2*s,P.w=='snow'?'#f4fbff':'#2e5a44')}};
 for(let t=0;t<NT;t++)for(const[x,y,z]of[[14,58,1],[38,52,.8],[262,54,.85],[288,58,1.05],[84,50,.6],[220,50,.65]])pine((x+t*300)*KX,y,z);
 g.globalAlpha=.55;for(let i=0;i<9*NT;i++){const x=ri(-20,W),y=ri(4,40),w=ri(30,70);E(x,y,w,ri(3,6),'#e8eef4');E(x+8,y-2,w*.6,ri(2,4),'#ffffff')}g.globalAlpha=1}
 // ── 동상 제단: 둥근 돌단과 금줄 ──
 /* 동상 그림에 돌 받침이 들어 있어서, 맵에 따로 제단을 그리지 않는다 */
 // 돌탑 (예전 석등 자리)
 for(const[x0,y0]of LPS){const x=150+SX+(x0-150)*KX,y=y0+SY;E(x,y+1,9,3,'#00000044');let w=8;for(let k=0;k<5;k++){E(x+(k%2?1:-1)*(k>0),y-2-k*4,w,2.6,P.s[k%2?2:1]);E(x+(k%2?1:-1)*(k>0)-1,y-3-k*4,w-2,1.4,P.s[3]);w-=1.3}R(x-1,y-24,2,2,P.s[3])}
 const tree=(x,y,s)=>{E(x,y,20*s,5,'#00000044');R(x-3,y-30*s,6,30*s,'#3e2a2c');R(x-3,y-30*s,2,30*s,'#5c4040');R(x+1,y-34*s,9*s,3,'#3e2a2c');for(const[k,o,n]of[[0,5,14],[1,0,13],[2,-5,8]])for(let i=0;i<n;i++){const a=r()*TAU,d=r()*19*s,w=ri(5,10)*(k==2?.65:1);E(x+Math.cos(a)*d-(k==2?3:0),y-42*s+Math.sin(a)*d*.72+o,w,w*.8|0,P.l[k])}for(let i=0;i<26;i++)R(x+(r()-.5)*44*s,y-42*s+(r()-.5)*30*s,2,1,P.l[ri(1,3)])};
 if(GG&&GG.deco){/* 설계도의 나무(T)·바위(R) 칸에 장식 */for(const[x,y,ch]of GG.deco){if(ch=='T')tree(x,y+16,1.15);else rock(x,y+8,1.4)}}else for(const[gx,gy]of(GG?GG.cells:[...Array(NT)].map((_,t)=>[t,0])))for(const[x0,y0,z]of[[16,84,1.2],[286,86,1.25],[-2,370,1],[304,372,1],[20,470,1.2],[270,480,1.2],[300,230,1],[0,260,1.1]]){const x=(x0+gx*300)*KX,y=y0+gy*(GG?GG.TH:0);if(gy>0&&y0<120)continue;if(!on(x|0,y|0)&&!on(x+8|0,y-6|0)&&!on(x-8|0,y-6|0)&&!PL.spots.some(q=>Math.hypot(q[0]-x,q[1]-y+10)<26))tree(x,y,z)}
 if(FARM)for(const[x,y,z]of[[30,-150,1.3],[110,-190,1.1],[200,-160,1.25],[280,-200,1.15],[60,-60,1.2],[250,-50,1.3],[-4,20,1.1],[306,30,1.1],[150,-90,1],[90,-20,.9],[215,-10,.95]])tree(x*KX,y,z)/* 하늘 자리에 벚나무 숲 */;
 try{if(Q.S.m.map==0&&Q.S.m.mode!='boss'){/* 1장 춘화산: 지신을 못 세우는 빈 땅마다 벚나무를 더 심는다 (길·자리·수호물은 피함) */const PT=Q.P().PT,en=PT[PT.length-1],L=[];for(let i=0;i<70*NT*(GG?GG.rows:1);i++){const x=ri(8,W-8),y=ri(FARM?-B0+46:96,HH+220);let ok=!PL.spots.some(q=>Math.hypot(q[0]-x,q[1]-(y-10))<44)&&Math.hypot(en[0]-x,en[1]+22-y)>70&&!L.some(t=>Math.hypot(t[0]-x,(t[1]-y)*1.3)<38);for(let dy=0;ok&&dy<=46;dy+=8)for(let dx=-14;dx<=14;dx+=7)if(on(x+dx|0,y-dy|0)){ok=false;break}if(ok)L.push([x,y,.85+r()*.35])}L.sort((a,b)=>a[1]-b[1]);for(const[x,y,z]of L)tree(x,y,z)}}catch(err){console.error('TREEERR',err&&err.message)}
 if(!(GG&&GG.deco))for(const[x,y]of[[8,262],[294,176],[290,272],[10,168]]){if(on(x,y))continue;const w=ri(6,10);E(x,y+2,w+2,3,'#00000040');E(x,y-2,w,5,P.s[2]);E(x-1,y-4,w-3,3,P.s[3])}
 g.restore();return c}
function shrine(g,R,P){const c=150,snow=P.w=='snow';
 R(c-66,78,132,10,'#84847e');R(c-66,78,132,1,'#b0b0a4');for(let x=c-66;x<c+66;x+=12)R(x,79,1,8,'#686a68');R(c-66,87,132,2,'#0005');
 R(c-56,42,112,36,'#5c2420');for(const x of[-50,-28,16,38]){R(c+x,48,13,26,'#f4c878');R(c+x+1,49,11,24,'#ffe0a0');for(const i of[0,4,8,12])R(c+x+i,48,1,26,'#7a3c28');for(const j of[48,54,61,67,73])R(c+x,j,13,1,'#7a3c28')}
 R(c-12,46,24,32,'#2c1214');R(c-11,47,22,31,'#ffb860');R(c-8,50,16,28,'#ffd890');R(c-4,62,8,16,'#a04a30');R(c-2,58,4,4,'#a04a30');R(c-3,55,6,3,'#c86a40');
 for(const x of[-58,-34,-15,12,31,54]){R(c+x,43,4,35,'#a8302a');R(c+x,43,1,35,'#dc5a48');R(c+x,76,4,2,'#6a6a66')}
 R(c-60,38,120,6,'#2c6a60');for(let x=-58;x<58;x+=8){R(c+x,39,4,4,'#e07a50');R(c+x+1,40,2,2,'#ffe0a0');R(c+x+4,39,2,4,'#3c9484')}
 for(let y=0;y<34;y++){const v=y/33,w=52+y*.55+Math.pow(Math.max(0,v-.45)/.55,2)*13,up=Math.pow(Math.max(0,v-.75)*4,2)*0;for(let x=-w|0;x<=w;x++){const lift=Math.pow(Math.abs(x)/w,6)*(v>.6?5*(v-.6)/.4:0),k=((x+200)%6);R(c+x,5+y-lift,1,2,snow&&(y<16||(y+k)%7<4)?(k<2?'#d4e4ee':'#f0f8fc'):k==0?'#1c2a3a':k==1?'#5c7a94':k<4?'#3a5068':'#2c3e52')}}
 for(let x=-74;x<=74;x+=6){const l=Math.pow(Math.abs(x)/78,6)*5;R(c+x,37-l,4,3,'#7e94a4');R(c+x+1,38-l,2,1,'#2c3e52')}
 R(c-54,1,108,5,snow?'#fff':'#c4c8c0');R(c-54,5,108,1,'#1c2a3a');for(const s of[-1,1]){R(c+s*55-3,-4,6,10,'#c4c8c0');R(c+s*57-2,-7,4,4,'#a4a8a0')}
 R(c-19,22,38,13,'#14181c');R(c-18,23,36,11,'#5a3a2c');R(c-16,25,32,7,'#1c2420');g.fillStyle='#f0d090';const Z=['0111110 0100010 0111110 0001000 0111110','1001111 1111010 1001110 1111010 1001111','0101110 1111010 0101110 1111000 0101000'];Z.forEach((s,i)=>s.split(' ').forEach((l,y)=>[...l].forEach((b,x)=>+b&&g.fillRect(c-13+i*9+x,26+y,1,1))));
 R(c-18,86,36,5,'#a0a098');R(c-18,86,36,1,'#c4c4b8');R(c-21,91,42,6,'#8a8a84');R(c-21,91,42,1,'#b0b0a4');R(c-21,97,42,2,'#0004')}

/* ───── 공중에 뜬 섬: 방마다 섬 하나, 둘레는 하늘과 구름 바다 ───── */
const ISL={x0:6,x1:294,y0:56,y1:354}; // 방 안 섬 범위 (맵 좌표)
function islPoly(i,sd,top){/* 섬 테두리: 둥근 사각형에 울퉁불퉁 (top: 동상 섬은 위쪽이 더 올라온다) */let s=sd;const r=()=>(s=(s*16807)%2147483647)/2147483647,X=i*300,P=[],{x0,x1,y1}=ISL,y0=top??ISL.y0,cr=26;
 const edge=(ax,ay,bx,by,n,j)=>{for(let k=0;k<n;k++){const t=k/n;P.push([ax+(bx-ax)*t+(k?(r()-.5)*j:0),ay+(by-ay)*t+(k?(r()-.5)*j:0)])}};
 const arc=(cx,cy,a0)=>{for(let k=0;k<6;k++){const a=a0+k/6*Math.PI/2;P.push([cx+Math.cos(a)*cr,cy+Math.sin(a)*cr])}};
 edge(X+x0+cr,y0,X+x1-cr,y0,14,3);arc(X+x1-cr,y0+cr,-Math.PI/2);edge(X+x1,y0+cr,X+x1,y1-cr,14,3);arc(X+x1-cr,y1-cr,0);edge(X+x1-cr,y1,X+x0+cr,y1,14,3);arc(X+x0+cr,y1-cr,Math.PI/2);edge(X+x0,y1-cr,X+x0,y0+cr,14,3);arc(X+x0+cr,y0+cr,Math.PI);return P}
function floatIsl(src,PL,li){const W=src.width,H=src.height,c=mk(W,H),g=c.getContext('2d'),N=PL.ROOMS;let sd=li*31+N*7+3;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 // 하늘: 위는 맑은 파랑, 아래로 갈수록 옅게
 const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#7ec4e8');gr.addColorStop(.45,'#b8e2f4');gr.addColorStop(1,'#e8f6fc');g.fillStyle=gr;g.fillRect(0,0,W,H);
 const puff=(x,y,w,a)=>{g.globalAlpha=a;for(let k=0;k<5;k++){const rx=w*(.35+r()*.35),ry=rx*.55;g.fillStyle=k%2?'#ffffff':'#eef7fc';g.beginPath();g.ellipse(x+(r()-.5)*w,y+(r()-.5)*w*.25,rx,ry,0,0,6.3);g.fill()}g.globalAlpha=1};
 for(let k=0;k<10*N;k++)puff(r()*W,B0+r()*40,40+r()*50,.5); // 위쪽 구름
 for(let k=0;k<26*N;k++)puff(r()*W,B0+390+r()*140,60+r()*60,.9); // 아래 구름 바다
 for(let i=0;i<N;i++){const P=islPoly(i,sd+i*101,i==N-1?30:null),Y=v=>v+B0,X=i*300;
  // 섬 아랫면: 바위와 흙이 거꾸로 된 산처럼 매달려 있다
  g.save();g.beginPath();const bot=P.filter(p=>p[1]>ISL.y1-30);g.moveTo(X+ISL.x0,Y(ISL.y1-24));for(const p of P)if(p[1]>ISL.y1-30)g.lineTo(p[0],Y(p[1]));const tips=7;for(let k=tips;k>=0;k--){const x=X+ISL.x0+8+(ISL.x1-ISL.x0-16)*k/tips,d=18+Math.sin(k*1.7+i)*10+(k>1&&k<tips-1?20+r()*24:0);g.lineTo(x,Y(ISL.y1+d))}g.closePath();
  const ug=g.createLinearGradient(0,Y(ISL.y1-10),0,Y(ISL.y1+60));ug.addColorStop(0,'#6a4a30');ug.addColorStop(.5,'#4a3424');ug.addColorStop(1,'#2e2018');g.fillStyle=ug;g.fill();g.clip();
  for(let k=0;k<40;k++){g.fillStyle=k%3?'#5a3e28':'#7a5a3c';g.fillRect(X+ISL.x0+r()*(ISL.x1-ISL.x0),Y(ISL.y1+r()*50),6+r()*16,2)} // 흙 결
  for(let k=0;k<14;k++){g.fillStyle='#8a8a84';const x=X+ISL.x0+r()*(ISL.x1-ISL.x0),y=Y(ISL.y1+4+r()*40);g.fillRect(x,y,4+r()*6,3+r()*3);g.fillStyle='#a8a8a0';g.fillRect(x+1,y,3,1)} // 박힌 돌
  g.restore();
  for(let k=0;k<10;k++){const x=X+ISL.x0+20+r()*(ISL.x1-ISL.x0-40);let y=Y(ISL.y1+4);g.fillStyle='#3a5a2a';for(let j=0;j<8+r()*14;j++){g.fillRect(x+Math.sin(j*.7)*1.5,y,1,2);y+=2}} // 늘어진 뿌리·덩굴
  // 섬 윗면: 원래 그림(풀·길·나무)을 섬 모양으로 오려 붙인다
  g.save();g.beginPath();P.forEach((p,k)=>k?g.lineTo(p[0],Y(p[1])):g.moveTo(p[0],Y(p[1])));g.closePath();g.clip();g.drawImage(src,0,0);
  // 가장자리 안쪽 그늘
  g.lineWidth=6;g.strokeStyle='rgba(20,30,10,.25)';g.stroke();g.restore();
  // 가장자리 테두리: 아래쪽은 흙벽, 위쪽은 풀 끝
  g.beginPath();P.forEach((p,k)=>k?g.lineTo(p[0],Y(p[1])):g.moveTo(p[0],Y(p[1])));g.closePath();g.lineWidth=2;g.strokeStyle='#2e3a1c';g.stroke();
  g.lineWidth=4;g.strokeStyle='#6a4a30';g.beginPath();let st=0;for(const p of P){if(p[1]>ISL.y1-34){st?g.lineTo(p[0],Y(p[1])+3):g.moveTo(p[0],Y(p[1])+3);st=1}}g.stroke()}
 return c}
