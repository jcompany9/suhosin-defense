"""메테오: 떨어지는 그림(meteor_fall_src.gif) → hub/meteor.png 72×72 아홉 칸 / 깨지는 그림(meteor_hit_src.gif) → hub/meteor_hit.png 100×92 여덟 칸(1~8번).
   깨지는 그림 뒤쪽에 남는 빨간 동그라미는 지우고 연기와 조각만 남긴다. 크기는 그대로"""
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
    if k>=5:                                                     # 불꽃을 지워 너덜해진 연기 밑동을 같은 색 둥근 연기로 메움
        for y in range(58,95):
            for x in range(20,84):
                if math.hypot(x-cx,y-cy)<27 and f.getpixel((x,y))[3] and not(y>86):f.putpixel((x,y),(0,0,0,0))
        for px,py,R in((52,75,7),(62,72,8),(56,66,9),(66,62,9)):
            for y in range(128):
                for x in range(128):
                    d=math.hypot(x-px,y-py)
                    if d>R+1:continue
                    lt=(x-px)+(y-py)
                    f.putpixel((x,y),(22,12,14,255) if d>R-.2 else (44,28,30,255) if lt>R*.75 else (86,58,54,255) if lt<-R*.85 else (68,45,43,255))
    s.paste(f.crop((14,18,114,110)),((k-1)*100,0))
s.save('hub/meteor_hit.png')
