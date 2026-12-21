# 픽셀랩 검 24방향 판 (개선): 8배로 키워 돌린 뒤, 8x8 칸마다 '가장 많은 색'을 골라 줄인다 → 도트가 덜 깨진다
import sys
from PIL import Image
from collections import Counter
SC=float(sys.argv[1]);out=sys.argv[2]
s=Image.open('/mnt/user-data/uploads/8dd77a40-image.png').convert('RGBA')
BASE=-45;N=24;U=8
C=int(round(32*SC*1.45))//2*2
big=s.resize((32*U,32*U),Image.NEAREST)
sheet=Image.new('RGBA',(C*N,C),(0,0,0,0))
for k in range(N):
  ang=k*360/N
  r=big.rotate(-(ang-BASE),resample=Image.NEAREST,expand=True)
  B=U/SC  # 원본 1칸 → 결과 SC칸
  w=int(r.size[0]/B);h=int(r.size[1]/B)
  px=r.load();sm=Image.new('RGBA',(w,h),(0,0,0,0));sp=sm.load()
  for y in range(h):
    for x in range(w):
      c=Counter()
      for yy in range(int(y*B),int((y+1)*B)):
        for xx in range(int(x*B),int((x+1)*B)):
          p=px[xx,yy];c[p if p[3]>=128 else (0,0,0,0)]+=1
      tot=sum(c.values());op=[(n,p) for p,n in c.items() if p[3]]
      if op and sum(n for n,p in op)>=tot*.4:sp[x,y]=max(op)[1]
  bb=sm.getbbox();sm=sm.crop(bb);w,h=sm.size
  sheet.alpha_composite(sm,(k*C+(C-w)//2,(C-h)//2))
sheet.save(out);print(C,sheet.size)
