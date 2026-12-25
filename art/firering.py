"""불 고리(사용자 그림 art/firering_src.gif 64×64 아홉 장) → hub/firering.png 가로 한 줄. 크기 그대로"""
from PIL import Image
im=Image.open('art/firering_src.gif');n=im.n_frames;o=Image.new('RGBA',(64*n,64))
for k in range(n):im.seek(k);o.paste(im.convert('RGBA'),(64*k,0))
o.save('hub/firering.png');print(o.size)
