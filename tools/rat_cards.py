# 쥐 스킬 카드 6장 (52×52, 호랑이·양·용 카드와 같은 금테). 바탕: 검보라 + 가운데 보라빛
# 순서: 비수 폭풍(사용자 그림 색 바꿈) · 연막탄 · 잔영 · 살수 · 난무 · 상처
import math,random
from PIL import Image,ImageDraw
G='/home/claude/g4/'
src=open('/home/claude/suhosin-defense/tools/sd_cards.py').read();ns={};exec(src[:src.index('cards=[]')],ns)
base,frame,glow,paste,dot,line=ns['base'],ns['frame'],ns['glow'],ns['paste'],ns['dot'],ns['line']
N=52;RAT=((10,6,18),(52,24,80));rnd=random.Random(7)
P1,P2,P3=(160,64,255,255),(106,26,184,255),(208,144,255,255)
def card(gc=(150,80,220),ga=.55,cy=26):
  c=base(*RAT);glow(c,26,cy,20,gc,ga);return c
def tint(im,col,a):
  o=im.copy();p=o.load()
  for y in range(o.height):
    for x in range(o.width):
      r,g,b,al=p[x,y]
      if al:p[x,y]=(col[0],col[1],col[2],int(al*a))
  return o
cards=[]
# 1 비수 폭풍
c=card();im=Image.open(G+'hub/card_dstorm_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,25);cards.append(c)
# 2 연막탄: 사용자 그림 (hub/card_smoke_src.png) 그대로
c=card();im=Image.open(G+'hub/card_smoke_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,26);cards.append(c)
# 3 잔영: 가운데 쥐는 검은 그림자 모습 (눈만 초록), 양옆으로 보라 그림자가 흐려지며 퍼짐
c=card((150,80,220),.65);R0=Image.open(G+'art/frames/4_0/0.png').convert('RGBA')
for dx,a,col in [(-21,.45,(120,50,200)),(21,.45,(120,50,200)),(-12,.8,(150,80,235)),(12,.8,(150,80,235))]:paste(c,tint(R0,col,a),26+dx,28)
blk=tint(R0,(8,6,14),1.0);paste(c,tint(R0,(150,90,230),1.0),25,28);paste(c,tint(R0,(150,90,230),1.0),27,28);paste(c,blk,26,28)  # 보라 테두리 한 칸
ex,ey=26-R0.width//2,28-R0.height//2
for x,y in [(ex+24,ey+13),(ex+27,ey+13)]:dot(c,x,y,(120,255,150,255))
cards.append(c)
# 4 살수: 시전 자세 쥐(초록 눈) + 바닥에서 피어오르는 보라 도트
c=card((170,60,255),.65,30);C0=Image.open(G+'art/frames/4_c/3.png').convert('RGBA');C0=C0.crop(C0.getbbox())
for i in range(26):
  x=6+rnd.random()*40;y=46-rnd.random()*rnd.random()*38;s=2 if rnd.random()<.4 else 1
  dot(c,x,y,(36,6,62,255),s+1);dot(c,x,y,P1 if i%3 else P2,s)
paste(c,C0,26,29);cards.append(c)
# 5 난무: 대각 단검 + 지그재그 보라 베기 + 도트 잔상
c=card()
Z=[(8,12),(40,18),(10,30),(42,38)]
for i in range(1,len(Z)):
  (x0,y0),(x1,y1)=Z[i-1],Z[i];line(c,x0,y0,x1,y1,(70,20,130,255),3);line(c,x0,y0,x1,y1,(190,120,255,255),1)
  for k in range(1,6):t=k/6;dot(c,x0+(x1-x0)*t+rnd.uniform(-3,3),y0+(y1-y0)*t+rnd.uniform(-4,4),P3 if k%2 else P1)
D=Image.open(G+'hub/dg45.png').convert('RGBA');paste(c,D,27,27);cards.append(c)
# 6 상처: 금 간 작은 방패 + 대각 베인 자국 + 보라 방울
c=card((150,60,220),.5,24);d=ImageDraw.Draw(c)
d.ellipse((12,10,40,38),fill=(40,32,30,255));d.ellipse((13,11,39,37),fill=(122,84,48,255));d.ellipse((15,13,37,35),fill=(150,104,60,255));d.ellipse((22,20,30,28),fill=(90,90,100,255));d.ellipse((23,21,28,26),fill=(150,150,160,255))
for i in range(-14,15):
  x=26+i;y=24+i
  for w in (-1,0,1):dot(c,x+w,y,(24,6,40,255))
  dot(c,x,y,P1 if abs(i)<9 else P2)
for x,y,n in [(20,24,3),(28,30,4),(33,35,3)]:
  for k in range(n):dot(c,x,y+4+k*3,P3 if k==0 else P1,2 if k<2 else 1)
cards.append(c)
for c in cards:frame(c)
S=Image.new('RGBA',(N*len(cards),N))
for i,c in enumerate(cards):S.paste(c,(i*N,0))
S.save(G+'hub/rat_cards.png');print(S.size)
