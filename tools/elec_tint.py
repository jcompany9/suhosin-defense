# 번개 마디 그림을 파랑·빨강·진홍·노랑 네 줄로 (밝기는 그대로, 색상만 바꿈)
import colorsys
from PIL import Image
src=Image.open('/mnt/user-data/uploads/621979fb-image.png').convert('RGBA').crop((0,16,64,48))
HUE={'blue':None,'red':0/360,'crim':350/360,'yel':50/360}
out=Image.new('RGBA',(64,32*4))
for k,(n,h) in enumerate(HUE.items()):
  im=src.copy();px=im.load()
  for y in range(32):
    for x in range(64):
      r,g,b,a=px[x,y]
      if a==0 or h is None:continue
      H,S,V=colorsys.rgb_to_hsv(r/255,g/255,b/255)
      if n=='crim':V*=.85
      if n=='yel':V=min(1,V*1.15)
      R,G,B=colorsys.hsv_to_rgb(h,S,V);px[x,y]=(int(R*255),int(G*255),int(B*255),a)
  out.paste(im,(0,k*32))
out.save('/home/claude/g4/hub/elec.png')
out.resize((256,512),0).save('/tmp/el/view.png')
