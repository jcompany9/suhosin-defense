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
# 2 연막탄: 누운 작은 연막탄 + 위로 피어오르는 흰 구름 덩어리 (사용자 연기 그림 조각, 크기 그대로)
c=card((170,160,200),.45,24);SP=Image.open(G+'hub/smoke_puffs.png').convert('RGBA');R=[[0,25,15,24],[16,31,14,18],[32,31,13,18],[47,31,12,18],[61,34,10,15],[73,37,9,12]]
pc=lambda k:SP.crop((R[k][0],R[k][1],R[k][0]+R[k][2],R[k][1]+R[k][3]))
for k,(x,y) in [(4,(15,17)),(5,(37,15)),(3,(14,27)),(2,(38,26)),(1,(26,14)),(1,(19,34)),(2,(33,35)),(0,(26,27))]:paste(c,pc(k),x,y)
B=[((24,41),(30,44),(58,72,40)),((24,42),(30,43),(90,110,58))]
d=ImageDraw.Draw(c);d.rectangle((22,40,31,45),fill=(26,30,20,255));d.rectangle((23,41,30,44),fill=(90,106,58,255));d.rectangle((23,41,30,41),fill=(122,138,74,255));d.rectangle((27,41,27,44),fill=(232,236,216,255));d.rectangle((31,41,32,44),fill=(30,28,26,255))
for i in range(6):dot(c,20+rnd.random()*14,10+rnd.random()*26,P3 if i%2 else P1)
cards.append(c)
# 3 잔영: 가운데 쥐 + 양옆 보라 분신 (흐려지며 퍼짐)
c=card();R0=Image.open(G+'art/frames/4_0/0.png').convert('RGBA')
for dx,a,col in [(-17,.35,(110,40,190)),(17,.35,(110,40,190)),(-10,.7,(150,70,230)),(10,.7,(150,70,230))]:paste(c,tint(R0,col,a),26+dx,28)
paste(c,R0,26,28);cards.append(c)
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
