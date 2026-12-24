# 쥐 스킬 카드 6장 (52×52, 호랑이·양·용 카드와 같은 금테). 바탕: 검보라 + 가운데 보라빛
# 순서: 비수 폭풍 · 연막탄 · 잔영 · 살수 · 난무 (패시브 상처는 뺌)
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
GE,GE2=(120,255,150,255),(40,160,80,255)
def eyes(x,y,big=1):  # 초록 눈 한 쌍 (가운데 밝고 둘레 흐린 빛)
  if big:
    for i in (0,4):dot(c,x+i-1,y-1,GE2,3);dot(c,x+i,y,GE,1);dot(c,x+i,y-1,(220,255,230,255))
  else:
    for i in (0,3):dot(c,x+i,y,GE)
for dx in (-21,-12,0,12,21):eyes(ex+24+dx,ey+13,dx==0)  # 가운데 쥐와 그림자마다 눈
for x,y in [(9,8),(38,7),(11,42),(39,43)]:eyes(x,y,0)  # 어둠 속에 숨어 있는 눈들
cards.append(c)
# 4 살수: 시전 자세 쥐를 검은 그림자로, 초록 눈과 칼만 그대로 + 바닥에서 피어오르는 보라 도트
c=card((170,60,255),.65,30);C0=Image.open(G+'art/frames/4_c/3.png').convert('RGBA');C0=C0.crop(C0.getbbox());q=C0.load()
for y in range(C0.height):
  for x in range(C0.width):
    r,g,b,al=q[x,y]
    if not al:continue
    mx,mn=max(r,g,b),min(r,g,b)
    if g>r+40 and g>b+30:continue  # 초록 눈 빛
    if mn>150 and mx-mn<50:continue  # 하얀 칼날
    if b>g+12 and r>g+4 and mx>45:continue  # 보라 연기
    q[x,y]=(8,6,14,al)
for i in range(26):
  x=6+rnd.random()*40;y=46-rnd.random()*rnd.random()*38;s2=2 if rnd.random()<.4 else 1
  dot(c,x,y,(36,6,62,255),s2+1);dot(c,x,y,P1 if i%3 else P2,s2)
ol=tint(C0,(150,90,230),1.0)
for dx,dy in [(-1,0),(1,0),(0,-1),(0,1)]:paste(c,ol,26+dx,29+dy)  # 보라 테두리 한 칸
paste(c,C0,26,29);cards.append(c)
# 5 난무: 사용자 그림(가로 번개 베기)을 보라로 (hub/card_nanmu_src.png)
c=card();im=Image.open(G+'hub/card_nanmu_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,26);cards.append(c)
# 상처(패시브) 카드는 뺐다
for c in cards:frame(c)
S=Image.new('RGBA',(N*len(cards),N))
for i,c in enumerate(cards):S.paste(c,(i*N,0))
S.save(G+'hub/rat_cards.png');print(S.size)
