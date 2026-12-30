"""지신별 이길 확률 맞추기(kh). python3 tools/balance.py 판,판 되풀이 판수 시간(초) [지신번호] → /tmp/w/kh.json, 그 값을 kr_stage.json의 kh에 옮긴다"""
import asyncio,sys,json
from playwright.async_api import async_playwright
JS=r'''(P)=>{const K=__g.kr,Q=__g.Q,n=P.n;const J=[1,1,1,1,1,1,1,1,1],T=[3,2,1,10,4,5,6,7,9];T.forEach((t,i)=>{const[l,x]=J[i]<=n?Q.lvAt(n-J[i]):[0,0];Q.S.lv[t]=l;Q.S.m.xp[t]=x});Object.assign(K.STG[n],P.o||{});if(P.k)Object.assign(K.SOLOU.k,P.k);K.load(n,P.z??0);const S=()=>K.S;S().dry=1;S().man=1;
 const map=K.map,LEN=K.LEN;const cov=p=>{let c=0;for(let d=100;d<LEN;d+=10){const q=K.at(2,d);if(Math.hypot(q[0]-p[0],(q[1]-p[1])/.72)<140)c+=.6+.4*d/LEN}return c};
 const PL=map.plot.map((p,i)=>[i,cov(p)]).sort((a,b)=>b[1]-a[1]).map(q=>q[0]);const kit=S().kit;
 const pri={mix:['ji','ch','bm','ro','ji','bs','ch','gr','mb'],mag:['ji','ji','ch','ji','bm','ji','ch'],foot:['ro','ch','ji','ro','bs','ch','ji'],}[P.p].filter(k=>kit.includes(k));
 const O=[];const m=PL.length;/* 두 개 짓고 키우고, 또 짓고 */let a=0;const put=()=>{if(a<m){O.push([PL[a],pri[a%pri.length]]);a++}};put();put();O.push([PL[0]]);put();O.push([PL[1]]);put();O.push([PL[0]]);O.push([PL[2]]);put();O.push([PL[1]]);O.push([PL[3]]);put();O.push([PL[2]]);while(a<m)put();for(const l of[1,2])for(let i=0;i<m;i++)O.push([PL[i]]);
 let ui=0,f=0,log=[],lw=0,stall=0;const at=i=>S().tw.find(t=>t.i==i);
 const mid=LEN*(P.h||.62);let hp=0;const ST=K.STG[n];K.us.forEach((i,k)=>{const q=K.at(2,mid-k*55);K.heroGo(q[0]+(i==0||i==3?20:0),q[1]+(i==0||i==3?30:0),i)});
 while(!S().over&&f<30*1100){f++;K.step(1/30);const Z=S();Z.fx=[];Z.pt=[];if(f%10)continue;
  while(ui<O.length){const[i,k]=O[ui],t=at(i);if(t&&t.l>=3||!t&&!k){ui++;continue}const c=t?K.cost(t.k,t.l):K.cost(k,0);if(Z.gold<c)break;K.build(i,k);ui++}
  if(Z.nx&&!Z.w&&f>60)K.callWave();if(Z.w!=lw){lw=Z.w;log.push(Z.life)}
  if(P.sk){const L=Z.es.filter(e=>!e.dead&&e.d>150),U=Z.us,ok=i=>!U[i].dead;const best=(R,F)=>{let b=null,m=0;for(const e of L){if(F&&!F(e))continue;const v=L.filter(o=>Math.hypot(o.x-e.x,(o.y-e.y)/.72)<R).reduce((a,o)=>a+Math.min(o.hp,90),0);if(v>m){m=v;b=e}}return[b,m]};
   if(ok(0)&&Z.rn<=0&&L.filter(e=>Math.hypot(e.x-U[0].x,e.y-U[0].y)<170).length>=4)K.cast('rain');
   if(ok(1)&&Z.ln<=0){const[b,m]=best(130,e=>Math.hypot(e.x-U[1].x,(e.y-U[1].y)/.72)<460);if(b&&m>200)K.cast('leap',b.x,b.y)}
   if(ok(2)&&Z.av<=0&&L.length>4){const h=U[2];if(h)K.cast('anv',h.x,h.y-16)}
   if(ok(3)&&Z.gn<=0){const[b,m]=best(110,e=>Math.hypot(e.x-U[3].x,e.y-U[3].y)<230&&Math.abs(e.y-U[3].y)<Math.abs(e.x-U[3].x));if(b&&m>200)K.cast('gun',b.x,b.y)}
   if(ok(4)&&Z.so<=0&&L.length>=6)K.cast('solo');
   if(ok(8)&&Z.ya<=0&&(L.length>=7||L.some(e=>K.EN[e.k].big)))K.cast('star');
   if(ok(7)&&Z.si<=0){const v=L.filter(e=>Math.hypot(e.x-U[7].x,(e.y-U[7].y)/.72)<330);if(v.length>=5||v.some(e=>K.EN[e.k].big))K.cast('sil')}
   {const sn=Z.es.filter(e=>e.sg&&!e.dead),H=U[K.us[0]],g=sn.length>0&&(!!Z.bg||sn.length>1||sn.some(e=>K.EN[e.k].big)||!L.some(e=>!e.sg&&Math.hypot(e.x-H.x,e.y-H.y)<130));if(g!=!!Z.bg){Z.bg=g;const q=g?K.at(2,LEN-70):K.at(2,mid);K.heroGo(q[0],q[1],K.us[0])}}
   if(ok(6)&&Z.il<=0){let b=null,m=0;for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const v=L.filter(e=>{const p=(e.x-U[6].x)*a+(e.y-U[6].y)*c,q=Math.abs((e.x-U[6].x)*c+(e.y-U[6].y)*a);return p>0&&p<195&&q<34}).reduce((s,o)=>s+Math.min(o.hp,110),0);if(v>m){m=v;b=[a,c]}}if(m>220)K.cast('ils',U[6].x+b[0]*50,U[6].y+b[1]*50)}
   if(ok(5)&&Z.gz<=0)for(const f of[1,-1]){const v=L.filter(e=>{const x=(e.x-U[5].x)*f,y=(e.y-U[5].y)/.72;return Math.hypot(x,y)<200&&Math.abs(Math.atan2(y,x))<1});if(v.length>=5||v.some(e=>K.EN[e.k].big)){K.cast('gaze',U[5].x+f*50,U[5].y);break}}
   if(Z.cl<=0){const g=L.filter(e=>e.k!='w'&&!e.hold&&e.d>LEN*.4).sort((a,b)=>b.d-a.d)[0];if(g){const p=K.at(2,Math.min(LEN-30,g.d+50));K.cast('call',p[0],p[1])}}}}
 const Z=S();return[n,P.p+(P.sk?'':' 스킬없이'),Z.over==1?'이김':'짐',Z.over==1?Math.max(1,Math.round(Z.life/5)):0,'웨이브 '+Z.w+'/'+K.WV.length,Math.round(Z.t)+'초','남은혼불 '+(Z.gold|0),log.join(' '),Z.tw.map(t=>t.k+t.l).join(' ')].join(' | ')}'''


import math,time
TG={1:15.5,2:14,3:12.5,4:11,5:11,6:9.5,7:9,8:8,9:7.5,10:7.5}
ZZ=[int(c) for c in sys.argv[5]] if len(sys.argv)>5 else range(9)
NS=[int(x) for x in sys.argv[1].split(',')];F='/tmp/w/kh.json'
try:KH=json.load(open(F))
except Exception:KH={}
K0=json.load(open('/home/claude/suhosin-defense/kr_stage.json'))
IT=int(sys.argv[2]);RP=int(sys.argv[3]);T0=time.time();LIM=float(sys.argv[4])
PS=[dict(p='mix'),dict(p='mag'),dict(p='foot'),dict(p='mix',h=.75)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);q=asyncio.Queue();[q.put_nowait((n,z)) for n in NS for z in ZZ]
    async def go():
        pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();pg.on('pageerror',lambda e:print('ERR',(e.stack or str(e))[:300]));S=pg.evaluate
        await pg.goto('file:///home/claude/suhosin-defense/dist/index.html?wide');await pg.wait_for_timeout(2500);await S("__g.Q.S.snd=0;__g.kr.open(0)");await pg.wait_for_timeout(500)
        while not q.empty():
            if time.time()-T0>LIM:return
            n,z=q.get_nowait();c=KH.setdefault(str(n),{}).setdefault(str(z),dict(P=[]));
            async def ev(k):
                a=[1]*9;a[z]=k;R=[]
                for _ in range(RP):
                    for x in PS:
                        l=(await S(f"({JS})({json.dumps(dict(n=n,z=z,sk=1,o=dict(kh=a),**x))})")).split(' | ');R.append(int(l[3]))
                return sum(R)/len(R),sum(v>0 for v in R),len(R)
            def fit():
                P=[[p[0],p[1]-6*(1-p[2]/p[3]),p[2],p[3]] for p in c['P']];w=sum(p[3] for p in P);X=sum(math.log(p[0])*p[3] for p in P)/w;Y=sum(p[1]*p[3] for p in P)/w;v=sum(p[3]*(math.log(p[0])-X)**2 for p in P);s=(sum(p[3]*(math.log(p[0])-X)*(p[1]-Y) for p in P)+w*.02*14)/(v+w*.02)
                s=max(6,min(40,s));return max(.45,min(3.2,math.exp(X+(TG[n]-Y)/s)))
            for _ in range(IT):
                k=fit() if c['P'] else K0[str(n)]['kh'][z]
                if c['P'] and len(c['P'])==1:k=max(.45,min(3.2,c['P'][0][0]*math.exp((TG[n]-c['P'][0][1])/16)))
                m,wn,N=await ev(k);c['P'].append([k,m,wn,N]);c['P']=c['P'][-9:]
            c['k']=round(fit(),2);json.dump(KH,open(F,'w'))
    await asyncio.gather(go(),go(),go());await b.close()
    for n in NS:print(n,' '.join(f"{'묘인축술진사오미유'[int(z)]}{c.get('k')}({c['P'][-1][1]:.0f},{c['P'][-1][2]}/{c['P'][-1][3]})" for z,c in sorted(KH.get(str(n),{}).items())),flush=True)
asyncio.run(main())
