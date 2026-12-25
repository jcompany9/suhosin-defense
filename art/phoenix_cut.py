"""봉황: 날갯짓(art/phoenix_fly_src.gif) → hub/phoenix.png 116×92 아홉 칸 / 불바다(art/phoenix_src.gif 4~6번)만 떼어 → hub/phx_pool.png 106×46 세 칸. 크기는 그대로"""
from PIL import Image
im=Image.open('art/phoenix_fly_src.gif');s=Image.new('RGBA',(116*9,92))
for i in range(9):im.seek(i);s.paste(im.convert('RGBA').crop((8,17,124,109)),(i*116,0))
s.save('hub/phoenix.png')
im=Image.open('art/phoenix_src.gif');s=Image.new('RGBA',(106*3,46))
for k,i in enumerate((4,5,6)):
    im.seek(i);f=im.convert('RGBA')
    for y in range(132):
        for x in range(132):
            if y<(68 if i==4 else 77) or(y<88 and 43<x<89):f.putpixel((x,y),(0,0,0,0))   # 몸통·꼬리 빼고 불바다만
    s.paste(f.crop((12,68,118,114)),(k*106,0))
s.save('hub/phx_pool.png')
