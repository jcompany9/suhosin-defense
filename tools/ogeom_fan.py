# 난검 카드의 큰 칼을 떼어 내서 오검 카드용 부채꼴(손잡이 아래, 칼날 위로 펼침)을 만든다
import math,sys
from PIL import Image
G='/home/claude/g4/'
src=Image.open(G+'hub/card_mangeom_src.png').convert('RGBA')
H=(40.5,6.5);Tp=(7.5,40.5)   # 손잡이 끝, 칼끝
dx,dy=Tp[0]-H[0],Tp[1]-H[1];L=math.hypot(dx,dy);ux,uy=dx/L,dy/L
sw=Image.new('RGBA',src.size,(0,0,0,0))
for y in range(src.height):
  for x in range(src.width):
    r,g,b,a=src.getpixel((x,y))
    px,py=x+.5-H[0],y+.5-H[1];t=px*ux+py*uy;d=abs(px*uy-py*ux)
    if t<-1 or t>L+.5:continue
    w=4.2 if 7<t<13 else 2.6   # 코등이 부분은 넓게
    if d>w:continue
    if r+g+b<120 and not(r>g>b):continue   # 남색 바탕 빼기
    if b>r+60 and r<120 and t>L-10:continue   # 칼끝 옆 얼음 꼬리 빼기
    sw.putpixel((x,y),(r,g,b,a))
sw=sw.crop(sw.getbbox())
# 손잡이가 아래로, 칼끝이 위로 서게 돌림 (PIL rotate는 반시계)
S=4;big=sw.resize((sw.width*S,sw.height*S),Image.NEAREST)
a=math.degrees(math.atan2(uy,ux))   # 화면 기준 칼끝 각도(시계 방향)
up=big.rotate(a+90,Image.NEAREST,expand=True);up=up.crop(up.getbbox())
k=.8;s=up.resize((int(up.width*k),int(up.height*k)),Image.NEAREST)
C=max(s.width,s.height)*2+8
out=Image.new('RGBA',(46*S,46*S),(0,0,0,0));PX,PY=23*S,44*S
for deg in (-38,-19,0,19,38):
  cv=Image.new('RGBA',(C,C),(0,0,0,0));cv.alpha_composite(s,(C//2-s.width//2,C//2-s.height))   # 손잡이 끝 = 캔버스 가운데
  r=cv.rotate(-deg,Image.NEAREST)
  out.alpha_composite(r,(PX-C//2,PY-C//2)) if 0 else None
  tmp=Image.new('RGBA',out.size,(0,0,0,0));tmp.paste(r,(PX-C//2,PY-C//2),r);out.alpha_composite(tmp)
out=out.resize((46,46),Image.NEAREST)
out.save(G+'hub/card_ogeom_fan.png');out.resize((368,368),Image.NEAREST).save('/tmp/fan.png')
