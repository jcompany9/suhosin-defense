import asyncio,random,sys,json
from playwright.async_api import async_playwright
SEED=int(sys.argv[1]);random.seed(SEED)
R="(()=>{const u=__g.Q.placed().find(x=>x.t==3);return u?__g.scr(u.x,0,u.y):null})()"
T="(()=>{if(__g.tseat<0)return null;const q=__g.Q.seats()[__g.tseat];return __g.scr(q[0],0,q[1])})()"
TXT="(()=>{const e=document.getElementById('tut');return e&&!e.hidden?e.querySelector('p').textContent:''})()"
async def drag(pg,a,b):
  await pg.mouse.move(a[0],a[1]);await pg.mouse.down();await pg.mouse.move((a[0]+b[0])/2,(a[1]+b[1])/2,steps=5);await pg.mouse.move(b[0],b[1],steps=5);await pg.mouse.up()
async def rnd(pg):
  k=random.random();x,y=random.uniform(5,385),random.uniform(5,755)
  if k<.4: await pg.mouse.click(x,y)
  elif k<.6: await drag(pg,(x,y),(random.uniform(5,385),random.uniform(5,755)))
  elif k<.75:
    a=await pg.evaluate(R)
    if a: await pg.mouse.click(a[0],a[1]-15)
  elif k<.85:
    S=await pg.evaluate("__g.Q.seats().map(s=>__g.scr(s[0],0,s[1]))");s=random.choice(S);await pg.mouse.click(s[0],s[1])
  else:
    a=await pg.evaluate(R);S=await pg.evaluate("__g.Q.seats().map(s=>__g.scr(s[0],0,s[1]))");s=random.choice(S)
    if a: await drag(pg,(a[0],a[1]-15),s)
async def good(pg,t):
  a=await pg.evaluate(R);b=await pg.evaluate(T)
  if '끌어' in t and a and b: await drag(pg,(a[0],a[1]-15),b)
  elif '클릭합니다' in t and a and b:
    if await pg.evaluate("__g.tuti")==0 or random.random()<.3: await pg.mouse.click(a[0],a[1]-15)
    else: await pg.mouse.click(b[0],b[1])
  elif ('눌러 봐' in t or '사거리' in t) and a: await pg.mouse.click(a[0],a[1]-15)
  elif '카드 한 장' in t:
    if not globals().get('cs'):
      globals()['cs']=1;await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/card2.png')
    for q in range(6):
      print('CARD',await pg.evaluate("(()=>{const c=document.getElementById('cards'),d=c&&c.querySelector('.cd'),r=d&&d.getBoundingClientRect(),cr=c.getBoundingClientRect();return [r&&[r.x,r.y,r.width,r.height],[cr.width,cr.height],document.elementFromPoint(195,380).id||document.elementFromPoint(195,380).className,getComputedStyle(c).visibility,c.parentNode.tagName,getComputedStyle(c.parentNode).display,c&&c.hidden,c&&c.className,c&&getComputedStyle(c).display,c&&getComputedStyle(c).opacity,document.querySelector('#tut p').textContent.slice(0,6),!document.getElementById('tut').hidden]})()"));await pg.wait_for_timeout(150)
    await pg.screenshot(path='/tmp/card.png');await pg.click('#cards .cd',timeout=2000)
  elif t=='정보 보기': await pg.click('#utip [data-a=uinfo]',force=True,timeout=2000)
  elif t=='정보창을 닫습니다.': await pg.click('#sheet [data-a=close]',force=True,timeout=2000)
  else:
    r=await pg.evaluate("(()=>{const h=document.querySelector('#tut .hl');if(h&&h.offsetParent){const r=h.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}return null})()")
    shots=globals().setdefault('shots',0)
    if (t[:10] not in globals().setdefault('shot_t',set())) and not globals()['shot_t'].add(t[:10]) and any(k in t for k in ['수호물이','큰 불도깨비','보스의','혼불이','혼불 ']): 
      await pg.screenshot(path=f'/tmp/nt{shots}.png');globals()['shots']=shots+1
    await pg.mouse.click(*(r or (195,380)))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await (await b.new_context(viewport={'width':390,'height':760})).new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:300]))
    await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.abort())
    await pg.goto('file:///home/claude/g4/index.html');await pg.wait_for_function("document.querySelector('#yard')&&!document.querySelector('#yard').hidden",timeout=60000)
    await pg.click('[data-yd=go]');await pg.wait_for_timeout(2500)
    await pg.add_style_tag(content='select,#hr button{}')
    await pg.evaluate("setInterval(()=>{document.querySelectorAll('button,select').forEach(e=>{if(/시험/.test(e.textContent))e.style.display='none'})},300)")
    if True:
      try: await pg.click('#cskip',timeout=2000)
      except: pass
    seen=[];last=None;since=0;stuck=[]
    for it in range(900):
      t=await pg.evaluate(TXT);ti=await pg.evaluate("__g.tuti")
      if t and (t,ti)!=last: seen.append(t[:14]);last=(t,ti);since=0
      elif t: since+=1
      if since>40:
        stuck.append(t);since=0
        if len(stuck)==3:
          print('STATE',await pg.evaluate("(()=>{const Q=__g.Q,u=Q.placed().find(x=>x.t==3);return JSON.stringify({u:u&&{s:u.s,x:u.x,y:u.y,on:u.on,hid:u.hidT},pl:Q.placed().length,pick:Q.S.m.pick,tseat:__g.tseat,tmv:__g.tmv,tuti:__g.tuti,fsel:__g.fsel,st:document.querySelector('#sheet')&&getComputedStyle(document.querySelector('#sheet')).display})})()"))
          print('R',await pg.evaluate(R),'T',await pg.evaluate(T))
          await pg.screenshot(path='/tmp/stuck.png');break
      for _ in range(0): 
        try: await rnd(pg)
        except Exception as e: pass
      if t:
        try: await good(pg,t)
        except Exception as e: pass
      await pg.wait_for_timeout(150)
      st=await pg.evaluate("(()=>{const B=__g.Q.B;return [B&&B.over,__g.Q.MS()&&__g.Q.MS().st,__g.Q.S.story.t11b||0]})()")
      if st[0] or (st[1] or 1)>1: break
    s=await pg.evaluate("JSON.stringify(__g.Q.S.story)")
    print('SEED',SEED,'it',it,'over/stage',st,'\n steps',seen,'\n stuck',stuck,'\n story',s,'\n errs',errs[:3]);await pg.screenshot(path=f'/tmp/mk{SEED}.png');await b.close()
asyncio.run(main())
