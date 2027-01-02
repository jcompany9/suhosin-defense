"""정리하기 전과 뒤의 싸움이 똑같은지 재는 자. 같은 우연수로 열흘 × 지신 세 묶음을 돌려 걸음마다 상태를 맞춘다.
쓰는 법: python3 -B tools/same.py 앞.html 뒤.html  (7분쯤. 규칙이나 숫자를 일부러 바꿨을 때는 다르게 나오는 게 맞다)"""
import asyncio,sys,hashlib,os
from playwright.async_api import async_playwright
JS="""async([d,A])=>{const K=__g.kr,m=__g.Q.S.m;if(K.on)K.close();m.wmx=12;m.fd=A;m.fast=0;m.up={};m.tut=new Proxy({},{get:()=>1});for(const i in __g.Q.S.lv)__g.Q.S.lv[i]=3;for(const i in m.xp)m.xp[i]=0;window.__stop=1;__seed(11+d);K.open(d);if(K.pk!=null)K.pkGo();K.vlSkip();await new Promise(r=>setTimeout(r,500));__seed(11+d);for(let i=0;i<300;i++)K.run(1/30);const S=K.S;S.pause=0;__seed(77+d);S.gold=30000;const L=K.jkOn(),o=[];for(let i=0;i<K.map.plot.length;i++){K.build(i,L[i%L.length]);if(i%2)K.build(i)}
const R=v=>typeof v=='number'?+v.toFixed(3):v;for(let t=0;t<6000&&!S.over;t++){if(t%90==0)K.callWave();if(t%120==60)for(const i of K.us){const u=S.us[i],e=S.es.find(e=>!e.dead&&e.d>60);if(e&&!u.dead)K.cast(['rain','leap','anv','gun','solo','gaze','ils','sil','star','kick','mixer','bnty'][i],e.x,e.y)}K.step(1/30);if(t%60==0){S.fx=S.fx.slice(-40);if(t==0)S.gold=500;o.push([t,S.w,R(S.gold),R(S.life),S.es.map(e=>[e.k,e.l,R(e.d),R(e.hp),R(e.x),R(e.y)]),S.us.map(u=>[u.who,R(u.hp),R(u.mx),R(u.x),R(u.y),R(u.cd)]),S.tw.map(t=>[t.k,t.l])])}}
return JSON.stringify([d,A,S.over,S.kills,R(S.t),R(S.life),o])}"""
async def one(b,F):
  pg=await b.new_page(viewport={'width':844,'height':390});E=[];pg.on('pageerror',lambda e:E.append(str(e)[:200]))
  await pg.add_init_script("(()=>{let R=1;window.__seed=v=>{R=v};Math.random=()=>(R=R*16807%2147483647)/2147483647;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(n=>{if(window.__stop)return;f(n)})})()")
  await pg.goto('file://'+os.path.abspath(F));await pg.wait_for_timeout(2500);await pg.evaluate("CAMPT.act('go')");D={}
  for A in([0,1,2,3],[4,5,6,7],[8,9,10,11]):
    for d in range(1,11):D[f'{d}일째, 지신 {A}']=hashlib.md5((await pg.evaluate(JS,[d,A])).encode()).hexdigest()
  print(F,'오류',E);await pg.close();return D
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);a,c=[await one(b,f) for f in sys.argv[1:3]];await b.close()
  x=[k for k in a if a[k]!=c[k]];print('다른 판',x or '없음 (%d판 모두 같음)'%len(a))
asyncio.run(main())
