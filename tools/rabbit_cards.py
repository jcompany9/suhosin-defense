# 토끼 스킬 카드 4장 샘플 (52×52, 같은 금테). 바탕: 짙은 청록 + 가운데 초록빛
# 순서: 연사 · 화살비 · 바람 장벽 · 바람 덫 · 회오리
import math,random
from PIL import Image,ImageDraw
G='/home/claude/g4/'
src=open('/home/claude/suhosin-defense/tools/sd_cards.py').read();ns={};exec(src[:src.index('cards=[]')],ns)
base,frame,glow,paste,dot,line=ns['base'],ns['frame'],ns['glow'],ns['paste'],ns['dot'],ns['line']
N=52;rnd=random.Random(3);TEAL=((6,18,20),(24,74,66))
W1,W2,W3=(230,255,240,255),(150,240,190,255),(70,180,130,255)
def card(ga=.5,cy=26):c=base(*TEAL);glow(c,26,cy,20,(90,220,160),ga);return c
AR=Image.open(G+'hub/rb_arrow1.png').convert('RGBA');AR=AR.crop(AR.getbbox())  # 오른쪽 위를 보는 바람 화살
def wind(c,x0,y0,x1,y1,col=W3):  # 바람 줄기: 끝으로 갈수록 흐려지는 점선
  n=int(math.hypot(x1-x0,y1-y0))
  for i in range(n):
    if i%3==2:continue
    t=i/n;dot(c,x0+(x1-x0)*t,y0+(y1-y0)*t,col if t>.4 else W2)
cards=[]
# 1 연사: 사용자 그림(한 방향으로 몰려 나가는 바람 줄기)을 바람 초록으로 (hub/card_yeonsa_src.png)
c=card();im=Image.open(G+'hub/card_yeonsa_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,26);cards.append(c)
# 2 화살비: 위에서 비스듬히 쏟아지는 화살들 (화살을 위아래로 뒤집어 아래로 향하게)
c=card(.45,30);AD=AR.transpose(Image.FLIP_TOP_BOTTOM)
for x,y in [(14,12),(30,9),(42,18),(22,24),(37,32),(12,34),(27,40)]:
  wind(c,x-9,y-10,x-3,y-4);paste(c,AD,x,y)
for x in range(6,47,5):dot(c,x+rnd.randint(-1,1),46,(40,90,70,255))
cards.append(c)
# 3 바람 장벽: 사용자 그림(감싸 도는 바람 구슬=수호물)에서 위로 타오르던 불꽃을 지우고 바람 초록으로 (hub/card_wguard_src.png)
c=card(.5,26);im=Image.open(G+'hub/card_wguard_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,26)
def arc(cx,cy,r,a0,a1,th=1):  # 구슬 둘레를 감싸 도는 바람 줄기: 가운데 밝고 양끝으로 흐려짐
  n=int(abs(a1-a0)*r*1.2)+2
  for i in range(n+1):
    t=i/n;a=a0+(a1-a0)*t;x=cx+math.cos(a)*r;y=cy+math.sin(a)*r
    col=W1 if .3<t<.7 else (W2 if .12<t<.88 else W3)
    dot(c,x,y,col)
    if th>1 and .25<t<.75:dot(c,cx+math.cos(a)*(r-1),cy+math.sin(a)*(r-1),W3)
for cx,cy,r,a0,a1,th in [(26,26,18,-2.2,-1.2,2),(26,26,19,-.6,.3,1),(26,26,18,1.9,2.9,2),(26,26,21,-1.0,-.3,1),(26,26,21,2.6,3.3,1),(26,26,16,.9,1.7,1),(26,26,22,-2.6,-2.1,1)]:arc(cx,cy,r,a0,a1,th)
cards.append(c)
# 4 바람 덫: 사용자 소용돌이 그림을 바람 초록으로 바꿈 (hub/card_wtrap_src.png)
c=card(.5,26);im=Image.open(G+'hub/card_wtrap_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,26);cards.append(c)
# 5 회오리: 사용자 그림 그대로 (hub/card_tornado_src.png, 카드보다 커서 위아래 끝이 잘림)
c=card(.55,28);im=Image.open(G+'hub/card_tornado_src.png').convert('RGBA');paste(c,im.crop(im.getbbox()),26,27);cards.append(c)
for c in cards:frame(c)
S=Image.new('RGBA',(N*len(cards),N))
for i,c in enumerate(cards):S.paste(c,(i*N,0))
S.save(G+'hub/rabbit_cards.png');print(S.size)
