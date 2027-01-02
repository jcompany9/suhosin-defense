"""승률 맞추기와 재기. 피해를 어디서 줬는지 세는 시험용 빌드를 /tmp/w/tb에 따로 만든다. 놀이 손은 tools/balance_play.js
맞추기: python3 -B tools/balance.py fit 지신번호,번호 되풀이 판수 [판,판]  → /tmp/w/kh_out.json, 그 값을 kr_stage.json의 jisinTune에 옮긴다 (앞 기록 /tmp/w/khd.json은 숫자를 바꾸면 지운다)
둘이서: python3 -B tools/balance.py pair curve 되풀이 판수 [판,판] (날마다 목표는 CV. 숫자를 주면 모두 같게) / pver [판수]  (지금 규칙. 아래 ver는 혼자일 때)
재기:   python3 -B tools/balance.py ver  → 노려 쓰기/막 쓰기/안 쓰기/장승 없이 승률과 장승이 준 피해 몫"""
import sys,os
os.makedirs('/tmp/w/tb/dist',exist_ok=True)
for q in('art','hub','node_modules','snd','tools','toon'):
  if os.path.exists('/home/claude/suhosin-defense/'+q) and not os.path.exists('/tmp/w/tb/'+q):os.symlink('/home/claude/suhosin-defense/'+q,'/tmp/w/tb/'+q)
import re,os,subprocess
R='/home/claude/suhosin-defense/';T='/tmp/w/tb/'
os.system(f'cd {R};cp *.js *.json *.html *.mjs {T}')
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
s=s.replace(a,"const DS={s:'',m:{}};"+a+"const k=DS.s,h=e.hp;if(!e.dead)DS.m[k]=(DS.m[k]||0)+Math.min(Math.max(0,h),a*(1-(mg?0:EN[e.k].ar)));_hit(e,a,mg,q)}function _hit(e,a,mg,q){").replace("return{set slow","return{DS,set slow").replace("return{set moon(v)","return{DS,set moon(v)")
open(T+'kr.js','w').write(s);print(subprocess.run('npm run build 2>&1 | grep "완성\\|rror"',shell=True,cwd=T,capture_output=True,text=True).stdout)

import asyncio,json,time
from playwright.async_api import async_playwright
JS=open('/home/claude/suhosin-defense/tools/balance_play.js').read()
M={'노려':dict(sk=1,ns=1,am=1),'막':dict(sk=1,ns=1,sp=1),'안씀':dict(sk=1,ns=1),'장승없이':dict(sk=1,nt=1)}
PL=['mix','mag','foot']
def run(jobs,W=6):
  """jobs: dict 목록 → [(이김 별점, 피해 몫)]"""
  R=[None]*len(jobs)
  if os.environ.get('MOON'):jobs=[{**j,'moon':1,'o':{('rh' if k=='hp' else k):v for k,v in j.get('o',{}).items()}} for j in jobs]  # MOON=1: 붉은 달로. pair는 redHp를 맞춘다
  # 수호물 강화: UP=3 이면 열두 가지 모두 3단계, UP=hp:3,gold:1 처럼 골라서도
  if os.environ.get('UP'):jobs=[{**j,'up':({k:int(v) for k,v in(q.split(':') for q in os.environ['UP'].split(','))} if ':' in os.environ['UP'] else {k:int(os.environ['UP']) for k in('hp','thorn','root','heal','gold','early','first','tot','god','cd','call','boss')})} for j in jobs]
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

if sys.argv[1]=='pair':
  # 지신 둘(교대)로 판마다 이길 확률을 맞춘다. 적 체력에 곱할 값을 찾는다: pair 목표(.6) 되풀이 판수 → /tmp/w/hp_out.json
  import math,random
  # 날마다 목표 승률(사용자: 쉬웠다가 어려웠다가). pair curve 로 쓴다
  CV={1:.9,2:.8,3:.7,4:.45,5:.6,6:.75,7:.65,8:.55,9:.5,10:.35};GS=sys.argv[2];G=.6 if GS=='curve' else float(GS);IT=int(sys.argv[3]);N=int(sys.argv[4]);H0={n:json.load(open('/home/claude/suhosin-defense/kr_stage.json'))['days'][str(n)]['redHp' if os.environ.get('MOON') else 'enemyHp'] for n in ([int(c) for c in sys.argv[5].split(",")] if len(sys.argv)>5 else range(1,11))};D={n:[] for n in H0};X={n:math.log(1.12) for n in H0};lg=lambda p:math.log(p/(1-p));SL=7
  for it in range(IT):
    J=[]
    for n in H0:
      for i in range(N):
        a,b,c3,c4=random.sample(range(12),4);x=X[n]+random.uniform(-.06,.06);J.append(dict(n=n,z=a,z2=b,z3=c3,z4=c4,p=PL[i%3],h=[.62,.75][i%2],o=dict(hp=H0[n]*math.exp(x)),**M['노려'],_x=x))
    for j,r in zip(J,run(J)):D[j['n']].append((j['_x'],r[0]>0))
    for n in H0:
      # 기울기는 정해 두고(SL) 위치만 맞춘다. 사전값 두 판 몫
      lo,hi=-6,6
      for _ in range(40):
        a=(lo+hi)/2;g=sum(w-1/(1+math.exp(-(a-SL*x))) for x,w in D[n])-.15*(a-lg(.75))
        if g>0:lo=a
        else:hi=a
      X[n]=max(-.7,min(1.2,(a-lg(CV[n] if GS=='curve' else G))/SL))
    print(it,{n:round(math.exp(v),2) for n,v in X.items()},'이번 승률',sum(r[0]>0 for r in [])or '',{n:round(sum(w for _,w in D[n][-N:])/N,2) for n in H0},flush=True)
  json.dump({n:round(math.exp(v),3) for n,v in X.items()},open('/tmp/w/hp_out.json','w'));sys.exit()
if sys.argv[1]=='pver':
  # 둘 데려가기 승률: 노려/막/교대·스킬 안 씀/혼자
  import random
  Z=int(sys.argv[2]) if len(sys.argv)>2 else 8;NN='묘인축술진사오미유신해자';J=[]
  for n in range(*(map(int,sys.argv[3].split("-")) if len(sys.argv)>3 else (1,11))):
    for a in range(12):
      for m,c in(('노려',Z),('막',2),('안씀',1),('혼자',1)):
        for r in range(c):J.append(dict(n=n,z=a,p=PL[r%3],h=[.62,.75][r%2],_m=m,**({} if m=='혼자' else dict(zip(('z2','z3','z4'),random.sample([q for q in range(12) if q!=a],3)))),**M['노려' if m=='혼자' else m]))
  random.shuffle(J);R=run(J);W=lambda f:(lambda L:f"{sum(L)*100//max(1,len(L))}%")([r[0]>0 for j,r in zip(J,R) if f(j)])
  for m in('노려','막','안씀','혼자'):print(m,' '.join(f"1-{n}:{W(lambda j:j['n']==n and j['_m']==m)}" for n in range(1,11)),'전체',W(lambda j:j['_m']==m))
  print('지신(어느 쪽으로든 낀 판)',' '.join(f"{NN[a]}{W(lambda j:j['_m']=='노려' and a in(j['z'],j['z2']))}" for a in range(12)));sys.exit()
if sys.argv[1]=='fit':
  sys.argv.pop(1)
  # 지신·판마다 '노려 쓰기' 승률을 80%로: python3 fit.py 번호들 되풀이 판수
  import math,os
  NS=[int(c) for c in sys.argv[4].split(',')] if len(sys.argv)>4 else range(1,11);Z=[int(c) for c in sys.argv[1].split(',')];IT=int(sys.argv[2]);N=int(sys.argv[3]);F='/tmp/w/khd.json'
  D=json.load(open(F)) if os.path.exists(F) else {}
  B=5;lg=lambda p:math.log(p/(1-p))
  def fit(L):
    if not L:return 1
    lo,hi=-8,8
    # 사전값: k=1에서 80% 언저리(두 판 몫)
    T=[(0,.8,2)]+[(math.log(k),w,1) for k,w in L]
    for _ in range(50):
      a=(lo+hi)/2;g=sum(c*(w-1/(1+math.exp(-(a+B*x)))) for x,w,c in T)
      if g>0:lo=a
      else:hi=a
    return max(.45,min(2.6,math.exp((lg(TG.get(NN,.8))-a)/B)))
  TG={1:.9,2:.88,3:.85,4:.85,5:.83,6:.8,7:.8,8:.78,9:.76,10:.75};NN=1
  for it in range(IT):
    J=[]
    for n in NS:
      NN=n
      for z in Z:
        k=fit(D.get(f'{n},{z}',[]))
        for i in range(N):
          a=[1]*12;a[z]=k;J.append(dict(n=n,z=z,p=PL[i%3],h=[.62,.62,.62,.75][i%4],o=dict(kh=a),**M['노려'],_k=k))
    for j,r in zip(J,run(J)):D.setdefault(f"{j['n']},{j['z']}",[]).append([j['_k'],int(r[0]>0)])
    json.dump(D,open(F,'w'))
  K={}
  for n in NS:
    NN=n;K[n]={z:round(fit(D[f'{n},{z}']),2) for z in Z};print(n,K[n],flush=True)
  json.dump(K,open('/tmp/w/kh_out.json','w'))

else:
  import random
  NN='묘인축술진사오미유신해자';J=[dict(n=n,z=z,p=PL[r%3],h=[.62,.75][r%2],**M[m],_m=m) for n in range(1,11) for z in range(12) for m,c in(('노려',6),('막',3),('안씀',2),('장승없이',2)) for r in range(c)]
  random.shuffle(J);R=run(J);Q=lambda f:[r for j,r in zip(J,R) if f(j)];W=lambda L:f"{sum(r[0]>0 for r in L)*100//len(L)}%"
  for m in M:print(m,' '.join(f"1-{n}:{W(Q(lambda j:j['n']==n and j['_m']==m))}" for n in range(1,11)),'전체',W(Q(lambda j:j['_m']==m)))
  print('장승 몫',' '.join(f"1-{n}:{sum(jang(r[1]) for r in Q(lambda j:j['n']==n and j['_m']=='노려'))*100/72:.0f}%" for n in range(1,11)))
  for z in range(12):print(NN[z],*[m+' '+W(Q(lambda j:j['z']==z and j['_m']==m)) for m in M])

