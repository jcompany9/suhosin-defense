"""봉황: 날갯짓(phoenix_fly_src.gif) 아홉 칸 + 원본(phoenix_src.gif)의 1·2번(부리에 빛 모으기) → hub/phoenix.png 116×92 열한 칸
   불 뿜기: 원본 3~8번을 손대지 않고 그대로 → hub/phx_fire.png 106×92 여섯 칸"""
from PIL import Image
im=Image.open('art/phoenix_fly_src.gif');o=Image.open('art/phoenix_src.gif');s=Image.new('RGBA',(116*11,92))
for i in range(9):im.seek(i);s.paste(im.convert('RGBA').crop((8,17,124,109)),(i*116,0))
for k,i in enumerate((1,2)):o.seek(i);s.paste(o.convert('RGBA').crop((8,17,124,109)),((9+k)*116,0))
s.save('hub/phoenix.png');s=Image.new('RGBA',(106*6,92))
for k in range(6):o.seek(3+k);s.paste(o.convert('RGBA').crop((12,22,118,114)),(k*106,0))
s.save('hub/phx_fire.png')
