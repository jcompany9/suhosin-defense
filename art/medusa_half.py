# 메두사 그림(64×64 두 장)을 정확히 절반(32×32)으로 줄인다. 머리카락은 한 칸 건너 뽑기, 얼굴은 밝은 쪽 고르기 → hub/medusa_s.png
from PIL import Image
import numpy as np
a=np.array(Image.open('hub/medusa.png').convert('RGBA')).astype(int)
o=a[0::2,0::2].copy()
def con(x,y):
    b=a[y*2:y*2+2,x*2:x*2+2].reshape(4,4);v=b[b[:,3]>100][:,:3]
    if len(v)<2:return None
    L=v.sum(1);m=v.mean(0)
    if L.mean()>300 or (L>330).sum()>=2:return v[L.argmax()]
    if (L<70).sum()>=2:return v[L.argmin()]
    return v[((v-m)**2).sum(1).argmin()]
# 얼굴·목: 눈 뜬 그림 얼굴을 두 장 모두에 쓴다 (얼굴이 흔들리지 않게)
for y in range(9,28):
    for x in range(10,20):
        if y>19 and not 12<=x<=17:continue
        c=con(32+x,y)
        if c is None:continue
        for f in(0,32):o[y,f+x]=[*c,255]
SK=[178,214,190];SH=[92,132,110];DK=[0,12,4]
def p(f,x,y,c):o[y,f+x]=[*c,255]
for f in(0,32):                             # 얼굴 가운데는 x=15·16 사이
    for y in(11,12,13,14,15,16):
        for x in range(13,19):p(f,x,y,SK)
    for x in range(14,18):p(f,x,17,SK);p(f,x,18,SK)
    for x in(13,14,17,18):p(f,x,12,DK)      # 눈썹 그늘
    for y in(13,14,15):p(f,12,y,SH);p(f,19,y,SH)
    p(f,13,16,SH);p(f,18,16,SH);p(f,13,17,DK);p(f,18,17,DK)
    p(f,15,17,DK);p(f,16,17,DK)             # 입
    p(f,14,18,SH);p(f,17,18,SH)             # 턱 그늘
    p(f,13,18,DK);p(f,18,18,DK)
    p(f,14,19,DK);p(f,17,19,DK);p(f,15,19,SH);p(f,16,19,SH)
for x in(13,14,17,18):p(0,x,13,SH);p(0,x,14,DK) # 감은 눈
for x in(13,14,17,18):
    for y in(13,14):p(32,x,y,[200,255,40])  # 뜬 눈
p(32,14,14,[244,255,208]);p(32,17,14,[244,255,208])
o[...,3]=np.where(o[...,3]>100,255,0)
Image.fromarray(o.astype('uint8')).save('hub/medusa_s.png')
