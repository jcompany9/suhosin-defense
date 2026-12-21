# 아래로 잘린 X자 칼날 끝을 이어 그린다 (검은 테두리 없이, 끝은 가늘고 하얗게)
from PIL import Image
p=Image.open('/mnt/user-data/uploads/5b8ac8cc-image.png').convert('RGBA');W,H=p.size;DN=7
N=Image.new('RGBA',(W,H+DN),(0,0,0,0));N.alpha_composite(p,(0,0));q=N.load()
def ext(xs,slope,L=6):
  row=[p.getpixel((x,H-1)) for x in xs]
  for k in range(1,L+1):
    y=H-1+k;w=len(xs)
    if k>L-3:w=max(1,w-(k-(L-3)))
    x0=xs[0]+round(slope*k)+(len(xs)-w)//2
    for i in range(w):
      c=row[min(i+(len(xs)-w)//2,len(xs)-1)]
      if k>=L-1:c=(230,250,255,255)
      q[x0+i,y]=c
ext([23,24,25],-1.0)
ext([34,35,36,37,38],1.0)
N.save('/home/claude/sheep/xdown.png');N.resize((W*8,(H+DN)*8),Image.NEAREST).save('/tmp/sw4.png');print(N.size)
