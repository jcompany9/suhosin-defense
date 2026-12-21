import asyncio,sys,base64,json
from playwright.async_api import async_playwright
from PIL import Image
# 쓰는 법: t.py '[[자바스크립트, 이름], ...]'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=await b.new_context(viewport={'width':int(sys.argv[2]),'height':int(sys.argv[3])},device_scale_factor=2,has_touch=True);pg=await c.new_page();pg.set_default_timeout(150000);pg.on('pageerror',lambda e:print('ERR',str(e)[:700]));pg.on('console',lambda m:print('C',m.text[:500]) if m.type=='error' and 'ERR_' not in m.text else 0)
    await pg.route('**/cdn.jsdelivr.net/**',lambda r:r.fulfill(path='/home/claude/dark/package/dist/'+r.request.url.split('/')[-1],headers={'access-control-allow-origin':'*'}))
    await pg.goto('file:///home/claude/g4/index.html');await pg.wait_for_selector('#go:not([hidden])');await pg.evaluate("__g.auto=0;window.sim=(n,f)=>{for(let i=0;i<n;i++){__g.tick(1/30);if(i%6==0)__g.draw(1/30)}__g.draw(.01);__g.render()};window.wait=ms=>new Promise(r=>setTimeout(r,ms))")
    S=json.load(open(sys.argv[1]));L=[]
    for i,s in enumerate(S):
      r=await pg.evaluate('async()=>{'+s+'}');print(i,r) if r is not None else 0;await pg.evaluate('()=>{__g.draw(.001);__g.render()}');await pg.screenshot(path=f'p{i}.png');L.append(f'p{i}.png')
    await b.close();n=min(5,len(L));im=[Image.open(f).convert('RGB') for f in L];k=min(1,2000/(780*n));W,H=int(780*k),int(1520*k);o=Image.new('RGB',(W*n,H*((len(L)+n-1)//n)))
    for i,m in enumerate(im):o.paste(m.resize((W,H),Image.LANCZOS),(i%n*W,i//n*H))
    o.save('p.png')
asyncio.run(main())
