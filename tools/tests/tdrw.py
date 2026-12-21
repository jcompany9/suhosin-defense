import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await (await b.new_context(viewport={'width':390,'height':760},has_touch=True)).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/g4/index.html');await pg.wait_for_function("document.querySelector('#yard')&&!document.querySelector('#yard').hidden",timeout=60000)
    await pg.evaluate("(()=>{const Q=__g.Q;Q.S.story={c1o:1,c1o1:1,c1o2:1,c1o3:1,c1o4:1,s0:0,lv0:0,t11a:1,t11c:1,t11b:1,thj:1,tred:1,c12:1,c12a:1,c13:1,c14:1};Q.MS().st=2;Q.MS().cap=Math.max(Q.MS().cap||0,2);Q.S.scr2=3})()")
    await pg.click('[data-yd=go]');await pg.wait_for_timeout(3000)
    for i in range(5):
      try: await pg.click('#cskip',timeout=600)
      except: pass
      await pg.wait_for_timeout(400)
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/d0.png')
    await pg.click('#dtab [data-v=z]');await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/d1.png')
    print('drw',await pg.evaluate("JSON.stringify(__g.drw)"),await pg.evaluate("document.querySelectorAll('#bench .ib').length"),await pg.evaluate("(()=>{const e=document.querySelector('#bench .ib.on');if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).outerHTML.slice(0,60)]})()"))
    await pg.click('#bench .ib.on');await pg.wait_for_timeout(600);print('drw2',await pg.evaluate("JSON.stringify(__g.drw)"));await pg.screenshot(path='/tmp/d2.png')
    print('sheet in pn',await pg.evaluate("document.getElementById('sheet').parentNode.id"))
    await pg.click('#sheet [data-a=close]');await pg.wait_for_timeout(300)
    await pg.click('#dtab [data-v=i]');await pg.wait_for_timeout(300);await pg.click('#dinv .it');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/d3.png')
    t0=await pg.evaluate("__g.Q.B.t");await pg.wait_for_timeout(1500);print('runs while open',round(await pg.evaluate("__g.Q.B.t")-t0,2))
    await pg.click('#pzb');t0=await pg.evaluate("__g.Q.B.t");await pg.wait_for_timeout(1500);print('paused',round(await pg.evaluate("__g.Q.B.t")-t0,2));await pg.screenshot(path='/tmp/d4.png');await pg.click('#pzb')
    print('errs',errs);await b.close()
asyncio.run(main())
