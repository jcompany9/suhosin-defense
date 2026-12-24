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
# 1 연사: 바람 화살이 줄줄이 한 방향으로
c=card()
for k,(x,y) in enumerate([(12,30),(22,38),(20,20),(30,28),(38,36),(30,12),(40,20)]):
  wind(c,x-14,y+8,x-4,y+2);wind(c,x-10,y+12,x-2,y+5)
  paste(c,AR,x,y)
cards.append(c)
# 2 화살비: 위에서 비스듬히 쏟아지는 화살들 (화살을 위아래로 뒤집어 아래로 향하게)
c=card(.45,30);AD=AR.transpose(Image.FLIP_TOP_BOTTOM)
for x,y in [(14,12),(30,9),(42,18),(22,24),(37,32),(12,34),(27,40)]:
  wind(c,x-9,y-10,x-3,y-4);paste(c,AD,x,y)
for x in range(6,47,5):dot(c,x+rnd.randint(-1,1),46,(40,90,70,255))
cards.append(c)
# 3 바람 장벽: 가운데 작은 돌 + 둘레를 도는 바람 고리 셋
c=card(.5,28);d=ImageDraw.Draw(c)
d.polygon([(22,36),(30,36),(29,24),(26,21),(23,24)],fill=(70,72,80,255));d.polygon([(23,35),(26,35),(25,25),(24,25)],fill=(120,124,134,255));d.rectangle((20,36,32,38),fill=(50,52,58,255))
def twister(cx,by,h):  # 작은 회오리: 아래는 좁고 위로 갈수록 넓은 타원 줄
  for j in range(h):
    w=1.5+j*.55;y=by-j
    for t in range(0,360,30):
      a=math.radians(t+j*25);x=cx+math.cos(a)*w
      if math.sin(a)>-.2:dot(c,x,y,W1 if (t//30+j)%4==0 else (W2 if j>h*.4 else W3))
for cx,by,h in [(11,40,14),(41,40,14),(26,20,10)]:twister(cx,by,h)
for i in range(46):  # 셋을 잇는 바람 고리
  a=i*.137;dot(c,26+math.cos(a)*18,30+math.sin(a)*9,W3 if i%3 else W2)
for i in range(6):dot(c,rnd.uniform(8,44),rnd.uniform(8,20),W2)
cards.append(c)
# 4 바람 덫: 덫 + 위로 솟는 바람
c=card(.45,30)
# 사용자 허락: 카드에서만 회오리·덫 그림을 줄여 씀 (게임 속 그림은 그대로)
TR=Image.open(G+'hub/rb_trap.png').convert('RGBA').reduce(2)  # 32칸 덫을 정확히 절반(16칸)으로: 2×2 섞기
TR.putalpha(TR.getchannel('A').point(lambda v:255 if v>110 else 0));TR=TR.crop(TR.getbbox())
TW=Image.open(G+'hub/rb_tornado.png').convert('RGBA').crop((7*64,0,8*64,64)).reduce(2)  # 64칸 한 장을 정확히 절반(32칸)으로: 2×2 칸을 섞어 덜 깨짐
TA=TW.getchannel('A').point(lambda v:255 if v>110 else 0);TW.putalpha(TA);TW=TW.crop(TW.getbbox())
paste(c,TW,26,24);paste(c,TR,26,39)  # 회오리 먼저, 덫을 앞에
cards.append(c)
# 5 회오리 (긴 쿨 스킬): 게임 속 토끼 회오리 그림 한 장 그대로 (카드보다 조금 커서 위아래 끝이 살짝 잘림)
c=card(.55,28);TW=Image.open(G+'hub/rb_tornado.png').convert('RGBA').crop((7*64,0,8*64,64));TW=TW.crop(TW.getbbox());paste(c,TW,26,28)
for i in range(8):dot(c,rnd.uniform(7,45),rnd.uniform(36,46),(150,200,170,255))
cards.append(c)
for c in cards:frame(c)
S=Image.new('RGBA',(N*len(cards),N))
for i,c in enumerate(cards):S.paste(c,(i*N,0))
S.save(G+'hub/rabbit_cards.png');print(S.size)
