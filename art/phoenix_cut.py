"""봉황: 날갯짓(phoenix_fly_src.gif) 아홉 칸 + 원본(phoenix_src.gif)의 1·2번(부리에 빛 모으기) → hub/phoenix.png 116×92 열한 칸
   불바다: 원본 4~8번에서 몸·꼬리를 빼고 땅 불만 → hub/phx_pool.png 106×46 다섯 칸. 크기는 그대로"""
from PIL import Image
im=Image.open('art/phoenix_fly_src.gif');o=Image.open('art/phoenix_src.gif');s=Image.new('RGBA',(116*11,92))
for i in range(9):im.seek(i);s.paste(im.convert('RGBA').crop((8,17,124,109)),(i*116,0))
for k,i in enumerate((1,2)):o.seek(i);s.paste(o.convert('RGBA').crop((8,17,124,109)),((9+k)*116,0))
s.save('hub/phoenix.png');s=Image.new('RGBA',(106*5,46))
for k,i in enumerate((4,5,6,7,8)):
    o.seek(i);f=o.convert('RGBA')
    for y in range(132):
        for x in range(132):
            if y<(68 if i==4 else 77) or(y<88 and 43<x<89):f.putpixel((x,y),(0,0,0,0))
    if i>=7:                                       # 꺼지는 장: 꼬리·남은 줄기 자리를 옆 색으로 메움
        for y in range(88,114):
            l=f.getpixel((46,y));r=f.getpixel((86,y))
            for x in range(47,86):
                c=l if x<66 else r
                if c[3]:f.putpixel((x,y),c)
    s.paste(f.crop((12,68,118,114)),(k*106,0))
s.save('hub/phx_pool.png')
