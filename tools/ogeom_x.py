# 오검 카드: 칼 한 자루 + 좌우 뒤집은 칼을 X자로 겹치고, 얼음 기운 효과를 넣는다 (점 크기 그대로)
import random
from PIL import Image,ImageOps
G='/home/claude/g4/hub/'
s=Image.open(G+'card_ogeom_one.png').convert('RGBA');s=s.crop(s.getbbox());m=ImageOps.mirror(s);W,H=s.size
N=46;x0=(N-W)//2;y0=(N-H)//2
sw=Image.new('RGBA',(N,N));sw.alpha_composite(m,(x0,y0));sw.alpha_composite(s,(x0,y0))
fx=Image.new('RGBA',(N,N));P=fx.load();A=sw.load()
def put(x,y,c):
  if 0<=x<N and 0<=y<N:
    o=P[x,y];a=c[3]/255;P[x,y]=(int(o[0]*(1-a)+c[0]*a),int(o[1]*(1-a)+c[1]*a),int(o[2]*(1-a)+c[2]*a),max(o[3],c[3]))
# 1) 베는 바람 줄기: 칼날 방향을 따라 뒤쪽으로 흐르는 얇은 선
for (sx,sy,dx,dy,n) in [(6,30,1,-1,9),(9,35,1,-1,7),(40,30,-1,-1,9),(37,35,-1,-1,7),(14,8,1,-1,5),(32,8,-1,-1,5)]:
  for i in range(n):put(sx+dx*i,sy+dy*i,(150,220,255,int(230*(1-i/n))))
# 2) 칼날 둘레 푸른 빛: 칼날(푸른 점)에서 2칸 안은 진하게, 3~4칸은 옅게
BL=[(x,y) for y in range(N) for x in range(N) if A[x,y][3]>0 and A[x,y][2]>A[x,y][0]+30 and A[x,y][2]>90]
D={}
for (bx,by) in BL:
  for j in range(-4,5):
    for i in range(-4,5):
      x,y=bx+i,by+j
      if 0<=x<N and 0<=y<N and A[x,y][3]==0:
        d=round((i*i+j*j)**.5);D[(x,y)]=min(D.get((x,y),9),d)
for (x,y),d in D.items():
  put(x,y,(120,210,255,(170,170,110,60,30)[d] if d<5 else 0))
# 3) 칼날 엇갈린 곳 흰 번쩍임
cx,cy=N//2,23
for i in range(-4,5):
  a=255-abs(i)*45;put(cx+i,cy,(230,250,255,a));put(cx,cy+i,(230,250,255,a))
for i in(-1,1):put(cx+i,cy+i,(200,240,255,160));put(cx+i,cy-i,(200,240,255,160))
# 4) 얼음 반짝이
random.seed(5)
for (x,y,b) in [(8,12,1),(37,11,1),(5,22,0),(41,21,0),(14,40,0),(33,41,1),(22,5,0),(28,4,0)]:
  put(x,y,(235,250,255,255))
  if b:
    for i,j in((1,0),(-1,0),(0,1),(0,-1)):put(x+i,y+j,(140,210,255,170))
out=Image.new('RGBA',(N,N));out.alpha_composite(fx)
out.alpha_composite(sw)
# 번쩍임은 칼 위에도 보이게 다시 한 번(중심 주변만)
top=Image.new('RGBA',(N,N));T=top.load()
for i in range(-6,7):
  a=max(0,255-abs(i)*35);T[cx+i,cy]=(240,252,255,a);T[cx,cy+i]=(240,252,255,a)
for i in(-1,1):
  for j in(-1,1):T[cx+i,cy+j]=(235,250,255,240)
for i in(-2,2):
  for j in(-2,2):T[cx+i,cy+j]=(170,225,255,120)
out.alpha_composite(top)
out.save(G+'card_ogeom_x.png')
