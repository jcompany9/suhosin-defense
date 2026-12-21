# 양·용 스킬 카드 10장 (52×52, 호랑이 카드와 같은 틀). 양: 짙은 남색 바탕 + 하늘빛 칼, 용: 짙은 보라 바탕 + 번개
import math,random
from PIL import Image,ImageDraw
G='/home/claude/g4/'
SW=Image.open(G+'hub/fsword.png').convert('RGBA')
N=52
def sw(ang,s=1.0):
  k=((round(ang/15)%24)+24)%24;im=SW.crop((k*36,0,k*36+36,36))
  if s!=1:im=im.resize((max(1,int(36*s)),max(1,int(36*s))),Image.NEAREST)
  return im
def base(c0,c1):
  c=Image.new('RGBA',(N,N));p=c.load()
  for y in range(N):
    for x in range(N):
      d=math.hypot(x-N/2+.5,y-N/2+.5)/(N/2);v=max(0,1-d*.9)
      p[x,y]=tuple(int(c0[i]+(c1[i]-c0[i])*v) for i in range(3))+(255,)
  return c
def frame(c):
  d=ImageDraw.Draw(c)
  d.rectangle((0,0,N-1,N-1),outline=(20,6,4,255));d.rectangle((1,1,N-2,N-2),outline=(200,150,60,255));d.rectangle((2,2,N-3,N-3),outline=(90,40,14,255))
  for x,y in [(1,1),(N-2,1),(1,N-2),(N-2,N-2)]:c.putpixel((x,y),(255,230,150,255))
  return c
def paste(c,im,cx,cy):
  w,h=im.size;L=Image.new('RGBA',(N,N));L.paste(im,(int(cx-w//2),int(cy-h//2)),im)
  m=Image.new('L',(N,N),0);ImageDraw.Draw(m).rectangle((3,3,N-4,N-4),fill=255)
  L.putalpha(Image.composite(L.getchannel('A'),Image.new('L',(N,N),0),m));c.alpha_composite(L)
def dot(c,x,y,col,s=1):
  x=int(round(x));y=int(round(y))
  for j in range(s):
    for i in range(s):
      if 3<=x+i<N-3 and 3<=y+j<N-3:c.putpixel((x+i,y+j),col)
def line(c,x0,y0,x1,y1,col,s=1):
  n=int(max(abs(x1-x0),abs(y1-y0)))+1
  for i in range(n+1):t=i/max(1,n);dot(c,x0+(x1-x0)*t,y0+(y1-y0)*t,col,s)
def glow(c,cx,cy,r,col,a=.6):
  p=c.load()
  for y in range(3,N-3):
    for x in range(3,N-3):
      d=math.hypot(x-cx,y-cy)/r
      if d<1:
        v=(1-d)**1.5*a;q=p[x,y];p[x,y]=tuple(int(q[i]+(col[i]-q[i])*v) for i in range(3))+(255,)
def zig(x0,y0,x1,y1,st,jt,rnd):
  L=math.hypot(x1-x0,y1-y0);ux,uy=(x1-x0)/L,(y1-y0)/L;P=[(x0,y0)];s=0
  while s<L-st*.6:
    s+=rnd.uniform(st*.7,st*1.3)
    if s>=L:break
    j=rnd.uniform(-jt,jt);P.append((x0+ux*s-uy*j,y0+uy*s+ux*j))
  P.append((x1,y1));return P
def bolt(c,P,outer,core,w=2):
  for i in range(1,len(P)):line(c,*P[i-1],*P[i],outer,w)
  for i in range(1,len(P)):line(c,*P[i-1],*P[i],core,1)
NAVY=((8,12,30),(30,60,110));BLUE=[(159,232,255,255),(255,255,255,255),(74,168,255,255),(200,244,255,255)]
PUR=((14,8,30),(50,30,90))
cards=[]
def stuck(c,cx,gy,s,depth=.35,tilt=90):
  """땅(gy)에 칼끝 쪽이 묻힌 칼: 칼을 그린 뒤 gy 아래는 안 그린다"""
  im=sw(tilt,s);w,h=im.size;cut=int(h*(1-depth))
  im=im.crop((0,0,w,cut));L=Image.new('RGBA',(N,N));L.paste(im,(int(cx-w//2),int(gy-cut)),im);c.alpha_composite(L)
  for i in range(-3,4):dot(c,cx+i,gy,(20,26,40,255))
  dot(c,cx-1,gy-1,(60,80,110,255))
def ground(c,gy,col=(16,24,44)):
  p=c.load()
  for y in range(gy,N-3):
    for x in range(3,N-3):p[x,y]=col+(255,)
  for x in range(3,N-3):p[x,gy]=(40,60,96,255)
# 1 오검: 손잡이를 아래 가운데에 모으고 칼날을 위로 부채꼴로 펼친다
c=base(*NAVY);r=random.Random(1);glow(c,26,22,20,(120,200,255),.45)
for a in [-148,-119,-90,-61,-32]:
  ar=math.radians(a);R=12;cx=26+math.cos(ar)*R;cy=42+math.sin(ar)*R
  for k in range(3):dot(c,cx+math.cos(ar)*(14+k*2),cy+math.sin(ar)*(14+k*2),BLUE[1] if k==0 else BLUE[0])
  paste(c,sw(a,.8),cx,cy)
cards.append(('오검',frame(c)))
# 2 난검: 바닥에 여러 자루가 제각각 박혀 있다
c=base(*NAVY);r=random.Random(2);ground(c,34);glow(c,26,30,22,(120,200,255),.3)
for cx,gy,s,t in [(10,36,.55,96),(19,40,.6,84),(28,35,.6,92),(37,41,.6,100),(44,36,.5,86),(15,46,.5,90),(33,47,.55,94),(24,44,.5,80)]:
  stuck(c,cx,gy,s*1.2,.32,t)
for i in range(10):dot(c,r.uniform(6,46),r.uniform(6,26),r.choice([BLUE[0],BLUE[3]]))
cards.append(('난검',frame(c)))
# 3 천검: 큰 검 하나가 갈라진 땅에 깊이 박혀 있다 + 흙·돌 더미 + 빛
c=base(*NAVY);r=random.Random(3);ground(c,38);glow(c,26,26,20,(160,220,255),.45)
stuck(c,26,40,1.45,.3,90)
for a in range(0,360,30):
  ar=math.radians(a+r.uniform(-8,8));line(c,26,40,26+math.cos(ar)*r.uniform(10,18),40+math.sin(ar)*4,(8,12,24,255))
for i in range(30):a=r.uniform(3.3,6.1);dd=r.uniform(3,10);dot(c,26+math.cos(a)*dd*1.3,40+math.sin(a)*dd*.45,r.choice([(90,82,68,255),(130,120,100,255),(60,52,40,255)]),2)
for i in range(8):dot(c,26+r.uniform(-12,12),r.uniform(8,30),BLUE[3])
cards.append(('천검',frame(c)))
# 4 검무: 다섯 자루가 가운데에서 서로 엇갈려 모여 있다 (칼날이 교차)
c=base(*NAVY);r=random.Random(4);glow(c,26,26,18,(140,210,255),.55)
for a in [-50,-70,-90,-110,-130]:paste(c,sw(a,.95),26,27)  # 다섯 자루가 한가운데에서 엇갈린다
for i in range(18):a=r.uniform(0,6.28);dd=r.uniform(14,21);dot(c,26+math.cos(a)*dd,26+math.sin(a)*dd,r.choice(BLUE))
dot(c,25,25,BLUE[1],3)
cards.append(('검무',frame(c)))
# 5 파검: 검이 푸른 조각·유리로 크게 터진다 (가운데 하얀 섬광 + 사방으로 뻗는 빛줄기 + 큰 조각)
c=base(*NAVY);r=random.Random(5);glow(c,26,26,24,(200,240,255),.95);glow(c,26,26,9,(255,255,255),1)
for a in range(0,360,22):
  ar=math.radians(a+r.uniform(-6,6));L=r.uniform(14,22);line(c,26+math.cos(ar)*5,26+math.sin(ar)*5,26+math.cos(ar)*L,26+math.sin(ar)*L,BLUE[1] if a%44==0 else BLUE[0])
for i in range(60):
  a=r.uniform(0,6.28);dd=r.uniform(8,23);x=26+math.cos(a)*dd;y=26+math.sin(a)*dd
  col=r.choice(BLUE+[(200,216,232,255)])
  if r.random()<.35:
    for k in range(3):dot(c,x+math.cos(a+1.6)*k*.7,y+math.sin(a+1.6)*k*.7,col,2)
  else:dot(c,x,y,col,r.choice([1,1,2]))
for a in [-60,30,150,230]:
  ar=math.radians(a);paste(c,sw(a,.45),26+math.cos(ar)*17,26+math.sin(ar)*17)
cards.append(('파검',frame(c)))
# 6 벼락: 먹구름에서 파란 번개가 내리꽂힘
c=base(*PUR);r=random.Random(6);d=ImageDraw.Draw(c)
for cx,cy,rr in [(14,8,8),(24,6,9),(36,8,8),(44,10,6),(30,12,7)]:d.ellipse((cx-rr,cy-rr*.6,cx+rr,cy+rr*.6),fill=(30,30,50,255))
glow(c,28,40,14,(120,200,255),.6)
P=zig(26,12,30,46,7,5,r);bolt(c,P,(90,180,255,255),(232,248,255,255),3)
for i in range(1,len(P)-1):
  if r.random()<.5:a=r.uniform(.3,1.3)*r.choice([-1,1]);line(c,*P[i],P[i][0]+math.sin(a)*8,P[i][1]+6,(90,180,255,255))
cards.append(('벼락',frame(c)))
# 7 연쇄 번개: 노란 번개가 세 점 사이를 튄다
c=base(*PUR);r=random.Random(7)
pts=[(10,38),(26,18),(42,36)]
for i in range(2):bolt(c,zig(*pts[i],*pts[i+1],5,4,r),(255,200,40,255),(255,248,200,255),2)
for x,y in pts:glow(c,x,y,8,(255,230,120),.7);dot(c,x-1,y-1,(255,255,255,255),3)
cards.append(('연쇄 번개',frame(c)))
# 8 소나기: 먹구름 + 빗방울 + 바닥 물결
c=base((8,14,30),(30,50,80));r=random.Random(8);d=ImageDraw.Draw(c)
for cx,cy,rr in [(12,9,8),(24,7,10),(38,9,9),(30,13,8),(18,13,7)]:d.ellipse((cx-rr,cy-rr*.6,cx+rr,cy+rr*.6),fill=(44,52,72,255))
for i in range(18):
  x=r.uniform(6,46);y=r.uniform(18,40);line(c,x,y,x-1,y+4,(156,196,240,255))
for x,y in [(14,44),(28,46),(40,43)]:
  for a in range(0,360,36):ar=math.radians(a);dot(c,x+math.cos(ar)*4,y+math.sin(ar)*1.6,(207,228,255,255))
for i in range(4):dot(c,r.uniform(8,44),r.uniform(20,40),(255,240,120,255))
cards.append(('소나기',frame(c)))
# 9 천둥: 가운데 여의주 + 퍼지는 충격 고리
c=base(*PUR);r=random.Random(9)
for k,rr in enumerate([20,15,10]):
  for a in range(0,360,6):
    if r.random()<.75:ar=math.radians(a);dot(c,26+math.cos(ar)*rr,26+math.sin(ar)*rr*.8,(216,224,255,255) if k%2 else (159,216,255,255))
glow(c,26,26,9,(160,220,255),.9);d=ImageDraw.Draw(c);d.ellipse((21,21,31,31),fill=(90,176,255,255));d.ellipse((22,22,27,27),fill=(224,244,255,255))
cards.append(('천둥',frame(c)))
# 10 천뢰: 진홍 번개 다섯 줄기가 한 묶음으로 내리꽂힘
c=base((24,4,8),(70,10,20));r=random.Random(10);glow(c,26,44,16,(255,80,100),.7)
for i in range(5):bolt(c,zig(14+i*6,4,26+r.uniform(-1,1),46,6,3,r),(224,26,58,255),(255,224,224,255),2)
for i in range(16):a=r.uniform(3.4,6);dot(c,26+math.cos(a)*r.uniform(6,16),46+math.sin(a)*r.uniform(2,8),r.choice([(255,122,138,255),(255,224,224,255)]))
cards.append(('천뢰',frame(c)))
import os
UA={'벼락':('hub/card_byeorak_src.png',(7,6,41,43)),'연쇄 번개':('hub/card_chain_src.png',(9,9,40,40)),'소나기':('hub/card_shower_src.png',(9,9,39,39)),'천둥':('hub/card_thunder_src.png',(5,5,46,46)),
 '난검':('hub/card_mangeom_src.png',(4,4,44,44)),'검무':('hub/card_geommu_src.png',None,NAVY),
 '천검':('hub/card_cheongeom2_src.png',(6,6,42,42)),'파검':('hub/card_pageom_src.png',(6,6,44,44)),
 '오검':('hub/card_ogeom_x.png','raw',NAVY),'천뢰':('hub/card_cheonroe_src.png',None,((24,4,8),(70,10,20)))}  # None: 바탕 없는 그림 → 우리 바탕 위에 가운데로
for i,(n,_) in enumerate(cards):
  if n in UA and os.path.exists(G+UA[n][0]):
    U=UA[n];im=Image.open(G+U[0]).convert('RGBA')
    if U[1]=='raw':   # 크기 그대로(깨지지 않게) 가운데에
      c=base(*U[2]);glow(c,N/2,N/2,20,(150,210,255),.45);c.alpha_composite(im,((N-im.width)//2,(N-im.height)//2))
    elif U[1]:
      src=im.crop(U[1]).resize((N-6,N-6),Image.NEAREST);c=Image.new('RGBA',(N,N),(0,0,0,255));c.alpha_composite(src,(3,3))
    else:
      art=im.crop(im.getbbox());w,h=art.size;k=min((N-10)/w,(N-10)/h);art=art.resize((max(1,round(w*k)),max(1,round(h*k))),Image.NEAREST)
      c=base(*U[2]);glow(c,N/2,N/2,20,(150,210,255) if n!='천뢰' else (255,80,100),.45);c.alpha_composite(art,((N-art.size[0])//2,(N-art.size[1])//2))
    cards[i]=(n,frame(c))
S=Image.new('RGBA',(N*len(cards),N))
for i,(n,cc) in enumerate(cards):S.alpha_composite(cc,(i*N,0))
S.save(G+'hub/sd_cards.png');S.resize((S.size[0]*3,N*3),Image.NEAREST).save('/home/claude/cards/sd_cards_preview.png')
print([n for n,_ in cards])
