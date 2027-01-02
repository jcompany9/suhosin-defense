"""노는 법마다 승률 재기(병사 없이, 비기 없이…). 먼저 balance.py 를 한 번 돌려 시험용 빌드(/tmp/w/tb)를 만든다.
쓰는 법: python3 tools/ways.py 설정.json 판수
설정 {"day":2,"V":{"이름":{"w":웨이브,"o":{"hp":1.2}}},"P":{"이름":{"p":"mix","am":1,"sk":1,"ns":1,"nc":1(병사 안 부름),"z":지신(없으면 돌아가며),"pri":[장승 차례]}}}"""
import asyncio,json,sys
from playwright.async_api import async_playwright
JS=open('/home/claude/suhosin-defense/tools/balance_play.js').read();C=json.load(open(sys.argv[1]));N=int(sys.argv[2]);R={};n=C['day']
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);it=iter([(v,k,i) for i in range(N) for v in C['V'] for k in C['P']])
    async def go():
      pg=await b.new_page(viewport={'width':844,'height':390});pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
      await pg.goto('file:///tmp/w/tb/dist/index.html');await pg.wait_for_timeout(2500);await pg.evaluate("__g.Q.S.snd=0;__g.kr.open(0);window.__o=JSON.parse(JSON.stringify(__g.kr.STG))")
      for v,k,i in it:
        q=dict(C['P'][k]);x=C['V'][v];z=q.pop('z',None);j=dict(n=n,z=i%12 if z is None else z,**({'z2':(i*5+3+i//12)%12 if (i*5+3+i//12)%12!=i%12 else (i+1)%12} if z is None and n>2 else {}),h=[.62,.75][i%2],**q);o=dict(x.get('o',{}))
        if x.get('w'):o['wv']=x['w']
        await pg.evaluate("n=>{for(const k in __g.kr.STG[n])delete __g.kr.STG[n][k];Object.assign(__g.kr.STG[n],JSON.parse(JSON.stringify(__o[n])))}",n);j['o']=o
        l=(await pg.evaluate(f"(P)=>{{const r=({JS})(P);return r+' | '+__g.kr.S.life}}",j)).split(' | ');R.setdefault((v,k),[]).append((l[2]=='이김',int(float(l[-1])),l[4],l[5],l[6],l[7],l[8]))
    await asyncio.gather(*[go() for _ in range(6)]);await b.close()
  for v in C['V']:
    print('##',v)
    for k in C['P']:
      L=R[v,k];W=[r[1] for r in L if r[0]];lo=[r for r in L if not r[0]];print(f"  {k:12} 이김 {len(W)*100//len(L):3}% | 별셋 {sum(x>=90 for x in W)} 둘 {sum(40<=x<90 for x in W)} 하나 {sum(x<40 for x in W)} | 진 웨이브 {sorted(r[2].split()[1] for r in lo)} | {L[0][3:]}")
asyncio.run(main())
