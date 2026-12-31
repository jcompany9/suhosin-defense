# 소 망치 돌리기 그림 (팔을 어깨부터 일자로 뻗은 판) → art/frames/5_w
# 몸통: 사용자 그림(art/ox_spin_src: 팔 벌린 8방향, 옆·정면·뒤는 art/ox_spin_src3)에서 팔·망치를 지운 것. 팔도 사용자 그림의 쭉 뻗은 팔을 떼어 각도만 맞춰 붙인다. 자루·망치 머리만 여기서 그린다. 왼쪽 방향들은 오른쪽을 뒤집어 쓴다
import os,math,json,sys
import numpy as np
from PIL import Image,ImageOps
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
sys.argv=['x'];exec(open('art/ox_spin.py').read().split("os.makedirs('art/frames/5_w'")[0].split("W,H,OX,OY=")[0])
W,H,OX,OY=144,96,30,24
src=open('art/ox_spin.py').read()
exec("ST="+src.split("\nST=")[1].split("\ndef head")[0]);exec("def head"+src.split("\ndef head")[1].split("# 팔 더 뻗기")[0]);exec("SK="+src.split("\nSK=")[1].split("os.makedirs")[0])
CX,SY=42,22           # 몸 가운데, 팔 높이
HEAD=33               # 가운데에서 망치 머리까지 (바닥에 누인 거리)
def base(k):
    if k in('s','n'):# 앞·뒤: 두 손을 앞으로 모은 원래 그림을 그대로 쓰고 망치만 지운다
        b=np.array(Image.open(f'art/ox_spin_src3/{k}.png').convert('RGBA'));x0,y0,x1,y1=(38,41,50,48) if k=='s' else (36,0,48,5);b[y0:y1,x0:x1]=0;return b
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
def crop(f,x0,y0,x1,y1,cut=()):
    b=np.array(Image.open(f).convert('RGBA'))
    for a in cut:b[a[1]:a[3],a[0]:a[2]]=0
    return Image.fromarray(b).crop((x0,y0,x1,y1))
def longer(im,cols):
    """세로줄을 겹쳐 넣어 팔을 늘인다"""
    a=np.array(im);return Image.fromarray(np.concatenate([np.repeat(a[:,x:x+1],2 if x in cols else 1,1) for x in range(a.shape[1])],1))
def rot(im,ang,p):
    """점이 뭉개지지 않게 8배로 키워 돌린 뒤 되돌림. p = 돌리는 축. (그림, 축 위치)"""
    S=64;c=Image.new('RGBA',(S,S));c.paste(im,(S//2-int(p[0]),S//2-int(p[1])));b=c.resize((S*8,S*8),0).rotate(-ang,Image.NEAREST);a=np.array(b)[4::8,4::8];a[a[...,3]<128]=0;return Image.fromarray(a),(S//2,S//2)
ARM=longer(crop('art/ox_spin_src/s.png',50,12,75,25),(9,10,14))          # 어깨까지 있는 가로 팔
FORE=crop('art/ox_spin_src/s.png',57,15,75,25)                            # 어깨 뺀 팔
DIAG=crop('art/ox_spin_src/sw.png',46,13,69,32,[(0,0,47,48),(0,25,51,48),(0,12,52,15)])   # 비스듬히 내려가는 팔
def make(k,ang):
    a=math.radians(ang);d=np.array([math.cos(a),math.sin(a)*SP]);O=np.array([OX,OY],float);c=np.array([CX,SY],float)+O
    hd=c+d*HEAD;u=d/np.hypot(*d);h=head(ang,tuple(hd-O));B=Image.new('RGBA',(W,H));B.paste(Image.fromarray(base(k)),(OX,OY));o=Image.new('RGBA',(W,H))
    P=lambda im,x,y:o.alpha_composite(im,(int(x)+OX,int(y)+OY));hn=lambda x,y:o.paste(limb(o,np.array([x,y])+O,hd-u*(5 if k=='ne' else 0),1,WD,0))
    if k=='e':
        P(FORE,45,16);o.alpha_composite(B);hn(59,22);P(ARM,35,13);o.alpha_composite(h)
    elif k=='se':
        o.alpha_composite(B);f,p=rot(FORE,68,(1,5));P(f,52-p[0],19-p[1]);hn(51,27);P(DIAG,29,14);o.alpha_composite(h)
    elif k=='s':
        o.alpha_composite(B);o.alpha_composite(h)
    elif k=='ne':
        o.alpha_composite(h);hn(60,11);f,p=rot(FORE,-24,(1,5));P(f,41-p[0],14-p[1]);f,p=rot(FORE,-31,(1,5));P(f,48-p[0],19-p[1]);o.alpha_composite(B)
    else:o.alpha_composite(h);o.alpha_composite(B)
    # 잘려 나간 바깥쪽 점은 검은 테두리로
    b=np.array(o);m=b[...,3]>0;p=np.pad(m,1);ed=m&~(p[:-2,1:-1]&p[2:,1:-1]&p[1:-1,:-2]&p[1:-1,2:])&(b[...,:3].astype(int).sum(2)>110);b[ed]=(4,4,8,255);return Image.fromarray(b)
mir=lambda im:ImageOps.mirror(im).transform((W,H),Image.AFFINE,(1,0,W-1-2*(CX+OX),0,1,0))
R={k:make(k,g) for k,g in(('e',0),('se',45),('s',90),('n',270),('ne',315))}
R.update(sw=mir(R['se']),w=mir(R['e']),nw=mir(R['ne']))
J=json.load(open('art/frames.json'));out=[]
for i,k in enumerate(('e','se','s','sw','w','nw','n','ne')):
    c=R[k];bb=c.getbbox();c.crop(bb).save(f'art/frames/5_w/{i}.png');out.append([f'{i}.png',bb[0]-OX-CX,bb[1]-OY-43]);c.save(f'/tmp/o2_{i}.png')
J['FR']['5_w']=out;json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
