import asyncio,sys
from playwright.async_api import async_playwright
ST=sys.argv[1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await (await b.new_context(viewport={'width':390,'height':760})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]+' @ '+(e.stack or '')[:400]) if len(errs)<2 else None)
    await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/g4/index.html');await pg.wait_for_function("document.querySelector('#yard')&&!document.querySelector('#yard').hidden",timeout=60000)
    await pg.evaluate("(()=>{const Q=__g.Q;const s={};for(const k of 'c1o c1o1 c1o2 c1o3 c1o4 t11a t11c t11b tred c1w c1w2 c12 t12 c13w c1a c1h c1t c15r t15 c1r'.split(' '))s[k]=1;Q.S.story=s;Q.MS().cap=9;Q.S.lv[3]=Math.max(Q.S.lv[3],12);Q.S.lv[2]=Math.max(Q.S.lv[2]||0,10)})()")
    await pg.click('[data-yd=go]');await pg.wait_for_timeout(1200);await pg.select_option('#tst',ST)
    for i in range(14):
      await pg.wait_for_timeout(2500)
      r=await pg.evaluate("(()=>{const B=__g.Q.B;return [B&&B.h,B&&B.amb&&B.amb.ev.map(e=>e.k+':'+Math.round(e.x)+','+Math.round(e.y)+(e.done?'d':'')),B&&B.es.filter(e=>!e.dead).length,B&&B.en,__g.Q.MS().st]})()")
      print(i,r)
      if r[1] and any(not s.endswith('d') for s in r[1]): await pg.screenshot(path=f'/tmp/amb{ST}_{i}.png')
    print('errs',errs);await b.close()
asyncio.run(main())
