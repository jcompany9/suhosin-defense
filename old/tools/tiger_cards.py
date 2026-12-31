import json,math,random
from PIL import Image,ImageDraw,ImageFont
G='/home/claude/g4/'
s=open(G+'data.js').read();i=s.find('export const FR=')+16
FR,_=json.JSONDecoder().raw_decode(s[i:])
A=Image.open(G+'sp_atlas.png').convert('RGBA')
def fr(k,n=0):f=FR[k][n];return A.crop((f[0],f[1],f[0]+f[2],f[1]+f[3]))
GLF=Image.open(G+'hub/glare_face.png').convert('RGBA');BTF=Image.open(G+'hub/bite_face.png').convert('RGBA');TGX=Image.open(G+'hub/tiger_x.png').convert('RGBA')
N=52
def base(seed):
  c=Image.new('RGBA',(N,N),(0,0,0,0));p=c.load()
  for y in range(N):
    for x in range(N):
      d=math.hypot(x-N/2+.5,y-N/2+.5)/(N/2)
      v=max(0,1-d*.9);p[x,y]=(int(26+52*v),int(8+10*v),int(6+8*v),255)
  return c
def frame(c):
  d=ImageDraw.Draw(c)
  d.rectangle((0,0,N-1,N-1),outline=(20,6,4,255));d.rectangle((1,1,N-2,N-2),outline=(200,150,60,255));d.rectangle((2,2,N-3,N-3),outline=(90,40,14,255))
  for x,y in [(1,1),(N-2,1),(1,N-2),(N-2,N-2)]:c.putpixel((x,y),(255,230,150,255))
  return c
def paste(c,im,cx,cy):
  w,h=im.size;c.alpha_composite(im,(int(cx-w//2),int(cy-h//2)))
def dot(c,x,y,col,s=1):
  x=int(round(x));y=int(round(y))
  for j in range(s):
    for i in range(s):
      if 3<=x+i<N-3 and 3<=y+j<N-3:c.putpixel((x+i,y+j),col)
R=[(255,26,16,255),(200,12,8,255),(255,74,58,255),(255,208,192,255)]
cards=[]
# 1 가르기: 칼 뒤로 넘긴 호랑이 + 붉은 반달 궤적
c=base(1);random.seed(1)
# 캐릭터 없이 가르는 표시만: 두 원을 빼서 만든 굵은 붉은 반달 (왼쪽 아래로 불룩)
ox,oy,orr=25,27,20;ix,iy,ir=31,21,19
for y in range(3,N-3):
  for x in range(3,N-3):
    do=math.hypot(x-ox,y-oy);di=math.hypot(x-ix,y-iy)
    if do<=orr and di>ir:
      e=orr-do;th=di-ir
      col=R[3] if e<1.2 and th>2 else (255,90,70,255) if e<2.5 else R[0] if th>1.2 else R[1]
      dot(c,x,y,col)
for k,rr in enumerate((ir-3,ir-6)):
  for t in range(0,90):
    a=math.radians(120+t*1.6)
    if random.random()<.55-k*.15:dot(c,ix-3+math.cos(a)*rr,iy+3+math.sin(a)*rr,(150,20,14,255))
for i in range(28):
  a=math.radians(random.uniform(90,270));d=random.uniform(orr+2,orr+8);dot(c,ox+math.cos(a)*d,oy+math.sin(a)*d,random.choice(R[:3]),random.choice([1,1,2]))
cards.append(('가르기',frame(c)))
# 2 맹수: 붉은 눈 포효 얼굴 + 올라가는 피 도트
c=base(2);random.seed(2)
TR=Image.open(G+'hub/atlas_tred.png').convert('RGBA');f=FR['0_r'][6];P=TR.crop((f[0],f[1],f[0]+f[2],f[1]+f[3]))
for i in range(40):
  x=random.gauss(26,9);y=random.uniform(8,46)
  for k in range(random.randint(1,3)):dot(c,x,y-k*2,random.choice(R[:3]))
paste(c,P,26,29)
for i in range(16):
  x=random.gauss(26,7);y=random.uniform(6,24);dot(c,x,y,random.choice(R[:3]),random.choice([1,2]))
cards.append(('맹수',frame(c)))
# 3 포효: 울부짖는 얼굴 + 양옆 소리 물결(흰 먼지)
c=base(3)
paste(c,fr('0_m'),26,26)
cards.append(('포효',frame(c)))
# 4 흡혈: 입 쩍 벌린 호랑이 + 떨어지는 핏방울
c=base(4);random.seed(4);p=c.load()
for y in range(3,N-3):
  for x in range(3,N-3):
    d=math.hypot(x-26,y-26)/26;v=max(0,1-d)
    r,g,b,_=p[x,y];p[x,y]=(min(255,r+int(90*v)),g,b,255)
for i in range(46):
  a=random.uniform(0,6.28);d=random.uniform(17,25);dot(c,26+math.cos(a)*d,26+math.sin(a)*d,random.choice(R[:3]),random.choice([1,1,2]))
paste(c,BTF.crop((0,0,48,48)),26,24)
# 이빨에서 뚝뚝 떨어지는 피
for x0,y0,l in [(20,34,7),(24,36,9),(29,36,8),(33,34,6),(16,40,4),(37,40,5)]:
  for k in range(l):dot(c,x0,y0+k,R[0] if k<l-2 else R[1],2 if k>=l-2 else 1)
for x0,y0 in [(14,47),(22,48),(30,47),(38,48)]:
  for i in range(-2,3):dot(c,x0+i,y0,R[1])
cards.append(('흡혈',frame(c)))
# 5 피의 사냥: 발톱 든 호랑이 + 세 줄 붉은 발톱 자국
c=base(5);paste(c,TGX.crop((0,0,48,48)),26,28)
for j in range(3):
  for t in range(26):
    x=12+j*8+t*.9;y=8+t*1.4
    dot(c,x,y,(255,240,230,255) if 8<t<18 else R[0],2 if 5<t<21 else 1)
    dot(c,x+2,y,(122,6,4,255))
cards.append(('피의 사냥',frame(c)))
S=Image.new('RGBA',(N*5,N),(0,0,0,0))
for i,(n,c) in enumerate(cards):S.alpha_composite(c,(i*N,0));c.save(f'/home/claude/cards/tiger_card_{i+1}.png')
S.save('/home/claude/cards/tiger_cards.png')
# 미리보기 (4배, 이름)
F=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',22)
P=Image.new('RGBA',(N*4*5+60,N*4+50),(30,30,34,255));d=ImageDraw.Draw(P)
for i,(n,c) in enumerate(cards):
  P.alpha_composite(c.resize((N*4,N*4),Image.NEAREST),(10+i*(N*4+10),10))
  if F:d.text((10+i*(N*4+10)+N*2,N*4+28),n,font=F,fill=(240,230,210),anchor='mm')
P.save('/home/claude/cards/tiger_cards_preview.png')
print(bool(F))
