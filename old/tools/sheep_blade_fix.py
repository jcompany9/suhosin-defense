# 위로 잘린 두 칼날을 이어 그린다: 캔버스를 위로 14칸 늘리고, 맨 윗줄 칼날 색을 칼 기울기대로 올려 쌓은 뒤 끝을 뾰족하게
from PIL import Image
p=Image.open('/mnt/user-data/uploads/23d449e9-image.png').convert('RGBA');W,H=p.size;UP=14
N=Image.new('RGBA',(W,H+UP),(0,0,0,0));N.alpha_composite(p,(0,UP));q=N.load()
O=(14,10,20,255)
def blade(xs,slope,L=11):
  # xs: 0번 줄(잘린 곳)의 칼날 칸들, slope: 한 줄 올라갈 때 x 변화
  row=[p.getpixel((x,0)) for x in xs];row2=[p.getpixel((x,1)) for x in range(xs[0]-(1 if slope>0 else -1),xs[-1]+1-(1 if slope>0 else -1))]
  for k in range(1,L+1):
    y=UP-k;sh=round(slope*k);w=len(xs)
    if k>L-3:w=max(1,w-(k-(L-3)))  # 끝 세 줄은 점점 가늘게
    x0=xs[0]+sh+(len(xs)-w)//2+(1 if slope>0 and w<len(xs) else 0)
    src=row if k%2 else row
    for i in range(w):
      c=src[min(i+(len(xs)-w)//2,len(xs)-1)]
      if k>=L-1:c=(230,250,255,255)  # 끝은 하얗게 반짝
      q[x0+i,y]=c
    # 양옆 테두리
    pass  # 검은 테두리 없이 칼날만
  # 맨 끝 위 테두리
  yt=UP-L-1;xt=xs[0]+round(slope*(L+1))+len(xs)//2-1
blade([18,19,20,21],0.8)
blade([31,32,33,34],-0.8)
N.save('/home/claude/sheep/spin_base.png')
N.resize((W*8,(H+UP)*8),Image.NEAREST).save('/tmp/sw2.png')
print(N.size)
