# 양 그림 넣기 (2판): 대기=숨쉬기 8장, 기본 공격=칼 치켜든 X → 칼 내린 X, 스킬=X자 모아 내려치기 10장
import json
from PIL import Image,ImageSequence
G='/home/claude/g4/';S='/home/claude/sheep/'
gif=lambda f:[x.convert('RGBA') for x in ImageSequence.Iterator(Image.open(f))]
idle=gif('/mnt/user-data/uploads/2e1b506a-image.gif')
sk=gif('/mnt/user-data/uploads/09ea326b-image.gif')
# 기본 공격 두 장: 68×80 캔버스에 발(20,46 원본)을 (35,70)에 맞춘다
def put(src,fy):
  c=Image.new('RGBA',(68,80),(0,0,0,0));c.alpha_composite(Image.open(src).convert('RGBA'),(35-20,70-fy));return c
atk=[put(S+'spin_base.png',60),put(S+'xdown.png',46)]
sets=[('idle',idle,35,57),('sk',sk,35,57),('atk',atk,35,70)]
A=Image.open(G+'sp_atlas.png').convert('RGBA');AW,AH=A.size
def ubox(L):
  bb=[f.getbbox() for f in L];return min(b[0] for b in bb),min(b[1] for b in bb),max(b[2] for b in bb),max(b[3] for b in bb)
pl={};x=0;H=0
for nm,L,fx,fy in sets:
  x0,y0,x1,y1=ubox(L);w,h=x1-x0,y1-y0;H=max(H,h);pl[nm]=[]
  for f in L:pl[nm].append((x,AH+1,w,h,x0-fx,y0-fy+4));x+=w+1
NA=Image.new('RGBA',(AW,AH+H+2),(0,0,0,0));NA.alpha_composite(A,(0,0))
for nm,L,fx,fy in sets:
  x0,y0,x1,y1=ubox(L)
  for f,(px_,py_,w,h,ox,oy) in zip(L,pl[nm]):NA.alpha_composite(f.crop((x0,y0,x1,y1)),(px_,py_))
NA.save(G+'sp_atlas.png')
s=open(G+'data.js').read();i=s.find('export const FR=')+16;FR,_=json.JSONDecoder().raw_decode(s[i:]);j=s.find('export const TIP=')+17;TIP,_=json.JSONDecoder().raw_decode(s[j:])
fr=lambda nm,idx:[list(pl[nm][k]) for k in idx]
I0=list(range(8));A1=[0,0,0,0];AS=list(range(8))
for p in('','t0_','t2_'):FR[p+'8_0']=fr('idle',I0);FR[p+'8_1']=fr('sk',[0,2,4,6]);FR[p+'8_s']=fr('sk',AS)
def tip(f,fx,fy):
  best=None;bd=-1
  for y in range(f.size[1]):
    for x in range(f.size[0]):
      r,g,b,a=f.getpixel((x,y))
      if a and b>200 and g>170 and r<170:
        d=(x-fx)**2+(y-fy)**2
        if d>bd:bd=d;best=[x-fx,y-fy+4]
  return best or [16,-20]
TIP['8_0']=[[12,-38]]*8;TIP['8_1']=[[12,-38]]*4;TIP['8_s']=[[12,-38]]*8
open(G+'data.js','w').write(f'export const TIP={json.dumps(TIP,separators=(",",":"))};export const FR={json.dumps(FR,separators=(",",":"))};')
print(NA.size,pl['atk'],TIP['8_1'])
