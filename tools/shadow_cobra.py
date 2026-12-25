# 그림자 뱀 머리 (옆모습 코브라) 도트 만들기 → hub/shcobra.png  (3칸: 노려봄, 입 벌림, 내리꽂아 묾)  한 칸 80×80, 목 아래 끝 = (44,70)
import math,random,numpy as np
from PIL import Image,ImageDraw
W=80;BX,BY=44,70
C=dict(body='#0c0814',mid='#171022',lit='#2a1c40',rim='#6a4a9c',edge='#040208',belly='#1b1428',line='#2f2146',mark='#38265a',mouth='#3c0a16',throat='#170308',fang='#efe6cf',fangd='#9a8d78',eye='#ffd050',eyed='#c04a10')
hood=[(15,16),(28,10),(37,14),(44,22),(47,31),(44,39),(37,47),(31,55),(31,60),(18,60),(18,55),(12,47),(6,39),(3,31),(6,23)]
belly=[(17,22),(24,22),(29,30),(29,40),(27,50),(26,60),(20,60),(18,50),(14,40),(13,31)]
closed=[(1,15),(3,12),(9,8),(15,4),(22,3),(28,5),(32,10),(31,16),(26,20),(18,21),(10,20),(3,18)]
up=[(0,8),(3,5),(9,2),(15,-1),(22,-1),(28,2),(32,8),(31,14),(25,16),(19,14),(12,11),(4,11)]
low=[(31,14),(30,22),(23,27),(13,30),(5,30),(2,27),(4,26),(11,26),(18,22),(21,15)]
mouth=[(7,11),(12,11),(19,14),(25,16),(20,23),(12,27),(8,27),(11,19)]
def frame(op,ang,seed,BX=BX):
    a=math.radians(ang);R=lambda p:(BX+(p[0]-24.5)*math.cos(a)-(p[1]-60)*math.sin(a),BY+(p[0]-24.5)*math.sin(a)+(p[1]-60)*math.cos(a))
    im=Image.new('RGBA',(W,W));d=ImageDraw.Draw(im)
    P=lambda pts,c:d.polygon([R(p) for p in pts],fill=c)
    L=lambda p,q,c,w=1:d.line([R(p),R(q)],fill=c,width=w)
    P(hood,C['body'])
    # 후드 결: 목에서 부채처럼 퍼지는 갈비 줄
    for k,x in enumerate((6,9,12,34,38,42)):L((24+(x-24)*.35,18),(x,34),C['mid']);L((x,34),(24+(x-24)*.45,54),C['mid'])
    P(belly,C['belly'])
    for y in range(25,60,4):
        t=(y-22)/38;w=(4+7*math.sin(math.pi*min(1,.25+t*.75)));cx=20.5+2*t;L((cx-w,y+1),(cx+w,y),C['line'])
    # 후드 뒤 안경 무늬 (희미하게)
    for x in(35,):L((x,24),(x+2,28),C['mark'],2);L((x+2,28),(x,32),C['mark'],2)
    if not op:
        P(closed,C['body']);L((2,17),(12,18),C['edge']);L((12,18),(24,17),C['edge']);L((6,12),(14,7),C['lit']);L((14,6),(24,6),C['mid'])
        ey=(13,11)
    else:
        P(mouth,C['throat']);P([(10,13),(19,15),(18,20),(11,22)],C['mouth']);P(low,C['body']);P(up,C['body'])
        L((5,28),(14,28),C['mid']);L((14,28),(22,25),C['mid']);L((5,7),(14,2),C['lit']);L((14,1),(24,1),C['mid']);ey=(13,6)
        for(x,l)in((4,11),(9,8)):
            P([(x,9),(x+2.4,9),(x+2.6,9+l*.6),(x+2.2,9+l),(x+.9,9+l*.6)],C['fang']);L((x+2.4,10),(x+2.4,9+l*.7),C['fangd'])
        P([(6,27),(7.6,27),(6.8,22)],C['fangd'])
    # 눈: 가늘게 찢어진 눈 + 눈두덩 그늘
    ex,ey0=ey;L((ex-2,ey0-2),(ex+6,ey0-1),C['edge'],2);L((ex,ey0),(ex+4,ey0+1),C['eye']);L((ex+4,ey0+1),(ex+5,ey0+1),C['eyed'])
    A=np.array(im);al=A[...,3]>0;hx=lambda c:[int(c[i:i+2],16) for i in(1,3,5)]+[255]
    pad=np.pad(al,1);l=pad[1:-1,:-2];t=pad[:-2,1:-1];r=pad[1:-1,2:];b=pad[2:,1:-1]
    y,x=np.mgrid[:W,:W];rim=al&(~t|~l)&((x+y)%7!=0);eg=al&(~r|~b)&~rim
    base=(np.abs(y-BY)<(3 if not ang else 8))&(np.abs(x-BX)<(9 if not ang else 4))
    A[eg&~base]=hx(C['edge']);A[rim&~base]=hx(C['rim'])
    # 비늘 점
    rnd=random.Random(seed);body=np.array(hx(C['body']))
    for yy in range(0,W,3):
        for xx in range((yy//3%2)*2,W,4):
            if (A[yy,xx]==body).all() and rnd.random()<.75:A[yy,xx]=hx(C['mid'])
    return Image.fromarray(A)
S=Image.new('RGBA',(W*3,W))
for i,(o,a) in enumerate(((0,0),(1,0),(1,-62))):S.paste(frame(o,a,i+3,(44,44,76)[i]),(i*W,0))
S.save('hub/shcobra.png')
v=Image.new('RGB',(W*3,W),'#4a7a48');v.paste(S,(0,0),S);v.resize((W*3*7,W*7),0).save('/tmp/z.png')
