import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);c=await b.new_context(viewport={'width':390,'height':760},device_scale_factor=1);pg=await c.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e.stack)[:500]))
    await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/g4/index.html');await pg.wait_for_function("document.querySelector('#yard')&&!document.querySelector('#yard').hidden",timeout=60000)
    await pg.click('[data-yd=go]');await pg.wait_for_timeout(3000);await pg.click('#cskip');await pg.wait_for_timeout(1500)
    n=0;last=''
    for k in range(200):
      t=await pg.evaluate("(()=>{const e=document.getElementById('tut');return e&&!e.hidden?e.querySelector('p').textContent:''})()");ti=await pg.evaluate("__g.tuti")
      if t and (t,ti)!=last:
        n+=1;await pg.wait_for_timeout(450);await pg.screenshot(path=f'/tmp/tt_{n:02d}.png');print(n,t);last=(t,ti)
        if '클릭합니다' in t:
          R="(()=>{const u=__g.Q.placed()[0];return __g.scr(u.x,0,u.y)})()";T="(()=>{const q=__g.Q.seats()[__g.tseat];return __g.scr(q[0],0,q[1])})()"
          fs=await pg.evaluate("__g.Q.placed()[0].s")
          a=await pg.evaluate(R);b=await pg.evaluate(T)
          if not await pg.evaluate("!!document.querySelector('#utip')&&__g.tmv=='tap'&&typeof fsel!='undefined'"):pass
          # 먼저 끌어 보기 → 안 옮겨져야 함
          if 'tried' not in globals():
            globals()['tried']=1
            await pg.mouse.move(a[0],a[1]-15);await pg.mouse.down();await pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,steps=6);await pg.mouse.move(b[0],b[1],steps=6);await pg.mouse.up();await pg.wait_for_timeout(300)
            print('  tap-mode drag moved?',await pg.evaluate("__g.Q.placed()[0].s")!=fs)
            a=await pg.evaluate(R);await pg.mouse.click(a[0],a[1]-15);await pg.wait_for_timeout(300)
          else:
            await pg.mouse.click(b[0],b[1])
        elif '끌어' in t:
          R="(()=>{const u=__g.Q.placed()[0];return __g.scr(u.x,0,u.y)})()";T="(()=>{const q=__g.Q.seats()[__g.tseat];return __g.scr(q[0],0,q[1])})()"
          fs=await pg.evaluate("__g.Q.placed()[0].s");a=await pg.evaluate(R);b=await pg.evaluate(T)
          await pg.mouse.click(a[0],a[1]-15);await pg.wait_for_timeout(250);await pg.mouse.click(b[0],b[1]);await pg.wait_for_timeout(300)
          print('  drag-mode tap moved?',await pg.evaluate("__g.Q.placed()[0].s")!=fs)
          await pg.mouse.click(5,300);a=await pg.evaluate(R)
          await pg.mouse.move(a[0],a[1]-15);await pg.mouse.down();await pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,steps=6);await pg.mouse.move(b[0],b[1],steps=6);await pg.wait_for_timeout(100);await pg.mouse.up();await pg.wait_for_timeout(300)
          print('  drag moved?',await pg.evaluate("__g.Q.placed()[0].s")!=fs)
        elif '눌러 봐' in t or '사거리를 확인' in t:
          xy=await pg.evaluate("(()=>{const u=__g.Q.placed()[0];return __g.scr(u.x,0,u.y)})()");await pg.mouse.click(xy[0],xy[1]-15)
        elif t=='정보 보기':
          await pg.click('#utip [data-a=uinfo]',force=True)
        elif t in ('닫기','정보창을 닫습니다.'):
          await pg.click('#sheet [data-a=close]',force=True)
        else:
          await pg.mouse.click(195,380)
        await pg.wait_for_timeout(300);continue
      await pg.wait_for_timeout(300)
      if n>=13:break
    print(await pg.evaluate("JSON.stringify(__g.Q.S.story)"))
    xy=await pg.evaluate("(()=>{const u=__g.Q.placed()[0];return __g.scr(u.x,0,u.y)})()");await pg.mouse.click(xy[0],xy[1]-15);await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/sel.png')
    S=await pg.evaluate("__g.Q.seats().map(s=>__g.scr(s[0],0,s[1]))");cur=await pg.evaluate("__g.Q.placed()[0].s");tg=[i for i in range(len(S)) if i!=cur][2]
    await pg.mouse.click(S[tg][0],S[tg][1]);await pg.wait_for_timeout(500);print('free move',cur,'->',await pg.evaluate("__g.Q.placed()[0].s"),'target',tg);print('errs',errs[:3]);await b.close()
asyncio.run(main())
