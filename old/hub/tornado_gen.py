from PIL import Image
import math
W,H,N=48,66,6
O=(26,64,44,255);D=(48,112,78,255);M=(84,172,116,255);L=(146,222,168,255);P=(232,255,240,255);IN=(18,46,32,255);S=(196,172,140,255)
sheet=Image.new('RGBA',(W*N,H),(0,0,0,0))
def spine(t,ph): return W/2-1+math.sin(t*3.3+0.3)*8*t**1.2+math.sin(ph+t*6)*1.3*t
def rad(t): return 21*(1-t)**1.15+2
for f in range(N):
  ph=f/N*math.tau
  im=Image.new('RGBA',(W,H),(0,0,0,0));px=im.load()
  def put(x,y,c):
    x=int(round(x));y=int(round(y))
    if 0<=x<W and 0<=y<H: px[x,y]=c
  y0,y1=6,58
  for y in range(y0,y1+1):
    t=(y-y0)/(y1-y0);cx=spine(t,ph);rx=rad(t)
    for x in range(int(cx-rx)-1,int(cx+rx)+2):
      u=(x-cx)/rx
      if abs(u)>1: continue
      a=math.asin(u)
      sh=math.cos(a)                     # 가운데 밝고 가장자리 어둡게 (둥근 몸통)
      sw=math.sin(a*2.2+y*0.30-ph*2)     # 비스듬히 휘감기는 결
      v=sh*0.55+sw*0.45
      c=P if v>0.72 else L if v>0.38 else M if v>0.02 else D
      if abs(u)>0.93: c=O if abs(u)>0.98 else D
      put(x,y,c)
  # 맨 위 입: 벌어진 테와 안쪽 구멍
  cx=spine(0,ph);rx=rad(0);ry=rx*0.30
  for dy in range(-int(ry)-1,int(ry)+2):
    for dx in range(-int(rx)-1,int(rx)+2):
      e=(dx/rx)**2+(dy/ry)**2
      if e<=1:
        c=IN if (dx/(rx*.8))**2+((dy+.4)/(ry*.62))**2<=1 else (P if dy>0 else L)
        if e>0.86: c=O if dy<0 else L
        put(cx+dx,y0+dy,c)
  # 바람 조각
  for k in range(6):
    a=ph+k*1.05;ti=.06+.15*k;yy=y0+ti*(y1-y0);rr=rad(ti)+4
    x=spine(ti,ph)+math.cos(a)*rr;d=1 if math.sin(a)<0 else -1
    for i in range(3):put(x+i*d,yy+math.sin(a)*2,P if i==0 else L)
  bx=spine(1,ph)
  for i,(dx,dy) in enumerate([(-7,0),(-4,-1),(-1,0),(2,-1),(5,0),(7,1),(-5,1),(3,1)]):
    put(bx+dx+math.sin(ph+i),H-4+dy,S)
  sheet.paste(im,(f*W,0))
sheet.save('/home/claude/g4/hub/tornado.png')
big=sheet.resize((W*N*4,H*4),Image.NEAREST);bg=Image.new('RGBA',big.size,(40,90,50,255));bg.alpha_composite(big);bg.save('/tmp/tor_sheet.png')
