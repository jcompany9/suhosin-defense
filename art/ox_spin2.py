# 소 망치 돌리기 그림 (팔을 어깨부터 일자로 뻗은 판) → art/frames/5_w
# 몸통: 사용자 그림(art/ox_spin_src: 팔 벌린 8방향, 옆모습은 art/ox_spin_src3)에서 팔·망치를 지운 것. 팔·자루·망치는 여기서 그린다. 왼쪽 방향들은 오른쪽을 뒤집어 쓴다
import os,math,json,sys
import numpy as np
from PIL import Image,ImageOps
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
sys.argv=['x'];exec(open('art/ox_spin.py').read().split("os.makedirs('art/frames/5_w'")[0].split("W,H,OX,OY=")[0])
W,H,OX,OY=144,96,30,24
src=open('art/ox_spin.py').read()
exec("ST="+src.split("\nST=")[1].split("\ndef head")[0]);exec("def head"+src.split("\ndef head")[1].split("# 팔 더 뻗기")[0]);exec("SK="+src.split("\nSK=")[1].split("os.makedirs")[0])
CX,SY=42,23           # 몸 가운데, 어깨 높이
HAND,HEAD=23,38       # 가운데에서 손·망치 머리까지 (바닥에 누인 거리)
def base(k):
    if k=='e':
        b=np.array(Image.open('art/ox_spin_src3/e.png').convert('RGBA'))
        o=b.copy();b[20:33,47:84]=0;b[18:40,56:84]=0
        # 팔이 지나던 옆구리를 갑옷으로 메움
        for y in range(22,30):
            for x in range(35,48):
                if x>=46-(y>27):b[y,x]=(4,4,8,255) if x==46-(y>27) else 0
                else:
                    t=(x-35)/11;b[y,x]=(*ST[[1,2,3,4,3,2][min(5,int(t*6))]],255)
        for x in range(35,46):b[29,x]=(*[(48,24,18),(92,48,28)][x%3>0],255)
        b[22:29,34]=(4,4,8,255);return b
    b=np.array(Image.open(f'art/ox_spin_src/{k}.png').convert('RGBA'))
    for x0,y0,x1,y1 in {'s':[(0,0,28,34),(57,0,80,34),(0,21,33,29),(53,21,80,29)],'n':[(0,0,24,31),(55,0,80,31),(0,20,31,27),(48,20,80,27)],'se':[(0,0,30,48),(55,8,80,30),(0,21,32,31)],'ne':[(0,0,30,30),(50,18,80,34),(0,20,31,29)]}[k]:b[y0:y1,x0:x1]=0
    # 잘린 자리에 검은 테두리
    m=b[...,3]>0;p=np.pad(m,1);ed=m&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:]);b[ed]=(4,4,8,255);return b
SH={'e':((39,21),(47,20)),'se':((34,20),(53,19)),'s':((33,20),(52,20)),'ne':((49,19),(36,17))}
def band(im,q,v):
    '''보호대 끝의 어두운 띠'''
    nx=np.array([-v[1],v[0]])
    for w_ in np.arange(-2.4,2.5,.5):
        p=q+nx*w_;im.putpixel((int(round(p[0])),int(round(p[1]))),(*ST[1 if abs(w_)>1 else 2],255))
    return im
def make(k,ang):
    a=math.radians(ang);d=np.array([math.cos(a),math.sin(a)*SP]);O=np.array([OX,OY],float);c=np.array([CX,SY],float)+O
    hand=c+d*HAND;hd=c+d*HEAD;u=d/np.hypot(*d);A=Image.new('RGBA',(W,H))
    if k!='n':
        A=limb(A,hand-u*2,hd,1,WD,0)
        for n,s in reversed(list(enumerate(SH[k]))):   # 먼 팔 먼저
            s=np.array(s)+O;tgt=hand+u*(1.5 if n==0 else -2.5);v=tgt-s;L=np.hypot(*v);v/=L
            b0,b1=s+v*L*.4,s+v*(L-3.2)
            A=limb(A,s-v*1,s+v*L*.5,2.2,SK,0);A=limb(A,b0,b1,2.7,ST[1:],0)          # 위팔, 손목 보호대
            for q in(b0+v*.4,b1-v*.4):A=limb(A,q,q+v*.8,2.4,[ST[1],ST[2],ST[4]],0) if 0 else band(A,q,v)
            A=limb(A,tgt-v*1.4,tgt+v*.6,2.6,SK)
            for g in(-1,1):                                                          # 손가락 마디
                nx=np.array([-u[1],u[0]])
                for w_ in(-1.4,-.4,.6):
                    p=tgt+u*g*1.1+nx*w_;A.putpixel((int(round(p[0])),int(round(p[1]))),(*SK[0],255))
    h=head(ang,tuple(hd-O));b=Image.new('RGBA',(W,H));b.paste(Image.fromarray(base(k)),(OX,OY));o=Image.new('RGBA',(W,H))
    L=[A,h] if k in('e','se','s') else [h,A]
    if k in('e','se','s'):o.alpha_composite(b);[o.alpha_composite(q) for q in L]
    else:[o.alpha_composite(q) for q in L];o.alpha_composite(b)
    return o
mir=lambda im:ImageOps.mirror(im).transform((W,H),Image.AFFINE,(1,0,W-1-2*(CX+OX),0,1,0))
R={k:make(k,g) for k,g in(('e',0),('se',45),('s',90),('n',270),('ne',315))}
R.update(sw=mir(R['se']),w=mir(R['e']),nw=mir(R['ne']))
J=json.load(open('art/frames.json'));out=[]
for i,k in enumerate(('e','se','s','sw','w','nw','n','ne')):
    c=R[k];bb=c.getbbox();c.crop(bb).save(f'art/frames/5_w/{i}.png');out.append([f'{i}.png',bb[0]-OX-CX,bb[1]-OY-43]);c.save(f'/tmp/o2_{i}.png')
J['FR']['5_w']=out;json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
