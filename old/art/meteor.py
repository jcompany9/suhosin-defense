"""메테오: 떨어지는 그림(meteor_fall_src.gif) → hub/meteor.png 72×72 아홉 칸 / 깨지는 그림(meteor_hit_src.gif) → hub/meteor_hit.png 100×92 여덟 칸(1~8번).
   깨지는 그림 뒤쪽에 남는 빨간 동그라미와 연기는 지우고 조각만 남긴다. 크기는 그대로"""
from PIL import Image
import math
im=Image.open('art/meteor_fall_src.gif');s=Image.new('RGBA',(72*9,72))
for i in range(9):im.seek(i);s.paste(im.convert('RGBA'),(i*72,0))
s.save('hub/meteor.png')
im=Image.open('art/meteor_hit_src.gif');s=Image.new('RGBA',(100*8,92))
for k in range(1,9):
    im.seek(k);f=im.convert('RGBA')
    if k>=4:
        cx,cy=47.5,82.5
        for y in range(128):
            for x in range(128):
                r,g,b,a=f.getpixel((x,y))
                if not a:continue
                d=math.hypot(x-cx,y-cy);fire=r>150 and r-b>70 and r-g>28          # 불색
                # 동그라미 테두리: 불색이고 원 둘레 근처. 5번부터는 원 위쪽 왕관 불꽃도 지운다
                if fire and (d<19 if k==4 else d<27) and not(k==4 and y<70):f.putpixel((x,y),(0,0,0,0))
                elif k>=5 and d<18.5 and r>90 and r-g>50 and r-b>50:f.putpixel((x,y),(0,0,0,0))
    if k==4:                                                     # 남은 노란 점선 테두리
        for y in range(128):
            for x in range(128):
                r,g,b,a=f.getpixel((x,y))
                if a and r>180 and g>120 and 10.5<math.hypot(x-cx,y-cy)<20.5:f.putpixel((x,y),(0,0,0,0))
    if k>=4:                                                     # 연기 빼기: 이어진 덩어리 가운데 큰 것(연기)을 지우고 조각·불티만 남김
        seen=set()
        for y0 in range(128):
            for x0 in range(128):
                if(x0,y0)in seen or not f.getpixel((x0,y0))[3]:continue
                q=[(x0,y0)];seen.add((x0,y0));L=[]
                while q:
                    x,y=q.pop();L.append((x,y))
                    for a in(-1,0,1):
                        for b in(-1,0,1):
                            p=(x+a,y+b)
                            if 0<=p[0]<128 and 0<=p[1]<128 and p not in seen and f.getpixel(p)[3]:seen.add(p);q.append(p)
                if len(L)>170 or min(y for _,y in L)<62 and len(L)>12 or(k>=5 and max(y for _,y in L)<84):
                    for p in L:f.putpixel(p,(0,0,0,0))
    s.paste(f.crop((14,18,114,110)),((k-1)*100,0))
s.save('hub/meteor_hit.png')
