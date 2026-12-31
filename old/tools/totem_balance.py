# 장승 몫 재기(시험용): sets.json의 숫자로 여덟 장승을 하나씩 섞어 지어 승률을 견준다. python3 -B tools/totem_balance.py x 판수. 틀은 tools/balance.py에서 가져왔다
"""승률 맞추기와 재기. 피해를 어디서 줬는지 세는 시험용 빌드를 /tmp/w/tb에 따로 만든다. 놀이 손은 tools/balance_play.js
맞추기: python3 -B tools/balance.py fit 지신번호,번호 되풀이 판수 [판,판]  → /tmp/w/kh_out.json, 그 값을 kr_stage.json의 kh에 옮긴다 (앞 기록 /tmp/w/khd.json은 숫자를 바꾸면 지운다)
둘이서: python3 -B tools/balance.py pair .6 되풀이 판수 / pver [판수]  (지금 규칙. 아래 ver는 혼자일 때)
재기:   python3 -B tools/balance.py ver  → 노려 쓰기/막 쓰기/안 쓰기/장승 없이 승률과 장승이 준 피해 몫"""
import sys,os
os.makedirs('/tmp/w/tb/dist',exist_ok=True)
for q in('art','hub','node_modules','sfx','tools'):
  if os.path.exists('/home/claude/suhosin-defense/'+q) and not os.path.exists('/tmp/w/tb/'+q):os.symlink('/home/claude/suhosin-defense/'+q,'/tmp/w/tb/'+q)
import re,os,subprocess
R='/home/claude/suhosin-defense/';T='/tmp/w/tb/'
os.system(f'cd {R};cp *.js *.json *.html *.mjs *.png *.mp3 build.sh {T}')
ls=open(R+'kr.js').read().split('\n');fn=''
for i,l in enumerate(ls):
    out='';pos=0
    for m in re.finditer(r"function (\w+)\(|(?<![\w'.])hit\(",l):
        if m.group(1):fn=m.group(1);continue
        if l[max(0,m.start()-9):m.start()]=='function ':continue
        tag="'%s'"%fn
        if fn=='foe':tag="e.bn?'foebn':'foe'"
        if fn=='step':tag="'ms_'+b.k"
        out+=l[pos:m.start()]+f"(DS.s={tag},hit)(";pos=m.end()
    ls[i]=out+l[pos:]
s='\n'.join(ls);a="function hit(e,a,mg,q){"
s=s.replace(a,"const DS={s:'',m:{}};"+a+"const k=DS.s,h=e.hp;if(!e.dead)DS.m[k]=(DS.m[k]||0)+Math.min(Math.max(0,h),a*(1-(mg?0:EN[e.k].ar)));_hit(e,a,mg,q)}function _hit(e,a,mg,q){").replace("return{DAYN,","return{DS,DAYN,")
open(T+'kr.js','w').write(s);print(subprocess.run('npm run build 2>&1 | grep "완성\\|rror"',shell=True,cwd=T,capture_output=True,text=True).stdout)

import asyncio,json,time
from playwright.async_api import async_playwright
JS=open('/home/claude/suhosin-defense/tools/balance_play.js').read()
M={'노려':dict(sk=1,ns=1,am=1),'막':dict(sk=1,ns=1,sp=1),'안씀':dict(sk=1,ns=1),'장승없이':dict(sk=1,nt=1)}
PL=['mix','mag','foot']
def run(jobs,W=6):
  """jobs: dict 목록 → [(이김 별점, 피해 몫)]"""
  R=[None]*len(jobs)
  async def main():
    async with async_playwright() as p:
      b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);it=iter(enumerate(jobs))
      async def go():
        pg=await (await b.new_context(viewport={'width':844,'height':390})).new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
        await pg.goto('file:///tmp/w/tb/dist/index.html?wide');await pg.wait_for_function('window.__g&&__g.kr');await pg.wait_for_timeout(1200);await pg.evaluate("__g.Q.S.snd=0;__g.kr.open(0)");await pg.wait_for_timeout(400)
        for i,j in it:
          l=(await pg.evaluate(f"({JS})({json.dumps(j)})")).split(' | ');R[i]=(int(l[3]),json.loads(l[-1]),l[5],l[0])
      await asyncio.gather(*[go() for _ in range(W)]);await b.close()
  asyncio.run(main());return R
def jang(m):
  t=sum(m.values());return (m.get('twStep',0)+m.get('ms_tal',0)+m.get('foebn',0)+m.get('die',0))/max(t,1)


import random
a="[P.p].filter(k=>kit.includes(k))";assert JS.count(a)==1;JS=JS.replace(a,"[P.p]");JS=JS.replace("const pri={","const pri=P.pri||{");JS=JS.replace("K.load(n,P.z??0,P.z2);","K.kit=P.pri?[...new Set(P.pri)]:null;for(const k in P.tw||{})for(let i=0;i<3;i++)for(const v in P.tw[k])K.TW[k].levels[i][v]=P.tw[k][v][i];K.load(n,P.z??0,P.z2);")
a=" const O=[];const m=PL.length;";assert JS.count(a)==1;JS=JS.replace(a," if(P.nr){/* 만신은 지신이 서는 곳에서 가장 가까운 터에 */const RT0=K.STG[n].rt||[0],md=(RT0.length>1?(K.map.plaza?K.LEN-100*(P.h>.7?.6:1.6):K.LEN*P.h):K.LEN*P.h),q=K.at(RT0[0]*5+2,md),j=PL.reduce((a,b)=>Math.hypot(map.plot[b][0]-q[0],map.plot[b][1]-q[1])<Math.hypot(map.plot[a][0]-q[0],map.plot[a][1]-q[1])?b:a);PL.splice(PL.indexOf(j),1);PL.splice(1,0,j)}"+a)
SETS=json.load(open('/tmp/w/sets.json'))
KS=['ch','ji','ro','gr','bs','mb','bm','ms'];C=int(sys.argv[2]);random.seed(4)
PA=[random.sample(range(12),2) for _ in range(200)]
J=[]
for si,(X,tw) in enumerate(SETS):
  for n in (3,5,7,8,10):
    for i in range(C):
      o=['ch','ji'] if i%2 else ['ji','ch']
      if X=='-':pri=[o[0],o[1]]*4
      elif X=='ms':pri=[o[0],X,o[1],o[0],o[1],o[0],o[1],o[0],o[1],o[0]]
      elif X in('gr','bs1'):pri=[o[0],o[1],X[:2],o[0],o[1],o[0],o[1],o[0],o[1],o[0]]
      else:pri=[X,o[0],X,o[1],X,o[0]] if i%4<2 else [o[0],X,o[1],X,o[0],X]
      J.append(dict(n=n,z=PA[i][0],z2=PA[i][1],p='mix',pri=pri,h=[.62,.75][i%2],o=dict(kit=KS),tw=dict({k:v for k,v in (tw or {}).items()}),X=si,nr=1 if X=='ms' else 0,**M['노려']))
R=[None]*len(J)
# 판 사이에 숫자가 섞이지 않게 세트마다 따로 돌린다
for si in range(len(SETS)):
  I=[i for i,j in enumerate(J) if j['X']==si]
  for i,r in zip(I,run([J[i] for i in I])):R[i]=r
  W=lambda f:(lambda L:sum(L)*100//max(1,len(L)))([r[0]>0 for j,r in zip(J,R) if r and j['X']==si and f(j)])
  print('장승',SETS[si][0],json.dumps(SETS[si][1]),'→',W(lambda j:1),{n:W(lambda j:j['n']==n) for n in(3,5,7,8,10)},flush=True)
