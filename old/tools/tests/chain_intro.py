import asyncio,sys,json
from playwright.async_api import async_playwright
STS=[int(x) for x in sys.argv[1].split(',')];LV=json.loads(sys.argv[2]) if len(sys.argv)>2 else None
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await (await b.new_context(viewport={'width':390,'height':760})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/g4/index.html');await pg.wait_for_function("document.querySelector('#yard')&&!document.querySelector('#yard').hidden",timeout=60000)
    await pg.evaluate("(LV)=>{const Q=__g.Q;const s={};for(const k of 'c1o c1o1 c1o2 c1o3 c1o4 t11a t11c t11b tred c13w c1a c1h c1t c15r t15 c1r'.split(' '))s[k]=1;Q.S.story=s;Q.MS().cap=9;if(LV){Q.S.lv[3]=LV[0];Q.S.lv[2]=LV[1]}}",LV)
    await pg.click('[data-yd=go]');await pg.wait_for_timeout(1000)
    for st in STS:
      await pg.select_option('#tst',str(st));await pg.wait_for_timeout(600)
      if st>=5: await pg.evaluate("__g.Q.storyJoin(2)")
      await pg.evaluate("(()=>{__g.Q.S.spd=3;document.querySelectorAll('#cards').forEach(c=>c.hidden=true)})()")
      prev=-1
      for k in range(400):
        await pg.wait_for_timeout(500)
        if await pg.evaluate("!!document.querySelector('#cards:not([hidden]) .cd')"):
          try: await pg.click('#cards .cd',timeout=1500)
          except Exception: pass
        elif await pg.evaluate("(()=>{const t=document.getElementById('tut');return t&&!t.hidden})()"):
          r0=await pg.evaluate("(()=>{const h=document.querySelector('#tut .hl');if(h&&h.offsetParent){const r=h.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}return null})()")
          await pg.mouse.click(*(r0 or (195,380)))
        if await pg.evaluate("(()=>{const s=document.getElementById('story');return s&&!s.hidden})()"): await pg.mouse.click(195,650)
        await pg.evaluate("__g.Q.S.spd=3")
        r=await pg.evaluate("(()=>{const Q=__g.Q,B=Q.B;return B?[B.over,B.h,Math.round(B.en/B.enm*100),Q.S.lv[3]+1,(Q.S.lv[2]||0)+1,Math.round(B.t),Q.placed().map(u=>u.t+'@'+u.s).join(' ')]:[9]})()")
        yb=await pg.evaluate("(()=>{const B=__g.Q.B,y=B&&B.es.find(e=>e.red==2);const r=__g.Q.placed().find(u=>u.t==3);return [y?(y.dead?'dead':Math.round(y.hp/y.mx*100)):'-',r?Math.round((r.uc||0)*10)/10:'-',B?B.h:-1]})()")
        if yb[0]!='-': print('Y',yb,flush=True)
        if r[0]: break
        if k%40==39 and r[5]==prev:
          await pg.screenshot(path=f"/tmp/stall{st}.png");print("STALL",r,await pg.evaluate("[document.querySelectorAll('#cards .cd').length,document.getElementById('cards')&&document.getElementById('cards').hidden,document.getElementById('tut')&&document.getElementById('tut').hidden,(document.getElementById('tut')||{}).textContent,(document.getElementById('story')||{}).hidden,__g.Q.S.spd]"),flush=True);break
        prev=r[5] if k%40==0 else prev
      print(st,'result',r,errs[:1],flush=True)
    await b.close()
asyncio.run(main())
