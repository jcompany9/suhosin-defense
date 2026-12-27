"""달걀귀신: 큰 던지기 그림(4x4, 한 칸 312)을 걷기 그림 크기의 도트로 옮겨 찍고 색을 걷기 그림에 맞춘다.
둘 다 왼쪽을 보고 있어 뒤집되, 알 머리는 빛(왼쪽 위)이 그대로이게 다시 뒤집는다.
나오는 것: art/frames/49_0/0~7 걷기, 8~23 던지기"""
from PIL import Image,ImageSequence
import numpy as np,json,os
SRC='art/src_foe/';OUT='art/frames/49_0/';INK=(14,8,10)
walk=[f.convert('RGBA') for f in ImageSequence.Iterator(Image.open(SRC+'egg_walk.gif'))]
sheet=Image.open(SRC+'egg_throw.png').convert('RGBA')
P=np.unique(np.concatenate([np.array(f)[np.array(f)[...,3]>120][:,:3] for f in walk]),axis=0).astype(int)
P=np.vstack([P,[[255,255,255],[226,220,214]]])
lum=lambda c:(c*[.3,.59,.11]).sum(-1)
def ink(a):# 바깥 테두리는 까맣게
    m=a[...,3]>0;q=np.pad(m,1);e=m&~(q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:]);a[e]=(*INK,255);return a
def flip(a,neck):# 몸은 뒤집고 알은 제자리에서 다시 뒤집기
    a=a[:,::-1].copy();t=neck-16;x=np.where(a[t:t+11,:,3].any(0))[0];s=slice(x[0],x[-1]+1);a[:t+15,s]=a[:t+15,s][:,::-1].copy();return a
S=282/41;SACK=((186,148,96),(160,124,78),(120,90,58))
def small(cell):
    c=np.array(cell).astype(int);H=46;W=46;ys=296-41*S;xs=S*0;o=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        for x in range(W):
            y0=ys+(y-3)*S;x0=x*S;b=c[max(0,round(y0)):max(0,round(y0+S)),round(x0):round(x0+S)].reshape(-1,4)
            if len(b)<20:continue
            v=b[b[:,3]>120][:,:3]
            if len(v)<len(b)*.5:continue
            d=lum(v)<38;u=v if d.mean()>.41 else v[~d]
            if d.mean()>.41:o[y,x]=(*INK,255);continue
            m=np.median(u,0)
            if y>28 and 95<m[0]<222 and 40<m[0]-m[2] and m[1]>m[2]+22 and m[0]-m[1]<58 and lum(m)<172:o[y,x]=(*(SACK[0] if lum(m)>150 else SACK[1] if lum(m)>120 else SACK[2]),255);continue
            k=((u[:,None]-P[None])**2).sum(2).argmin(1);o[y,x]=(*P[np.bincount(k).argmax()],255)
    return o
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);R=[]
    for i,f in enumerate(walk):R.append((np.array(f),17))
    for i in range(16):
        x,y=i%4*312,i//4*312;R.append((small(sheet.crop((x,y,x+312,y+312))),0))
    L=[]
    for i,(a,_) in enumerate(R):
        a=a.copy();a[a[...,3]<=120]=0;a[...,3][a[...,3]>0]=255;a=ink(a)
        top=np.where(a[...,3].any(1))[0][0];a=flip(a,top+16)
        im=Image.fromarray(a);b=im.getbbox();im=im.crop(b);im.save(OUT+f'{i}.png');L.append([i,im.size,b])
    J=open('art/frames.json').read();j=json.loads(J)
    j['FR']['49_0']=[[f'{i}.png',b[0]-(31 if i<8 else 22),b[1]-(47 if i<8 else 42)] for i,_,b in L] # 머리 한가운데와 발바닥을 맞춘다
    open('art/frames.json','w').write(json.dumps(j,separators=(',',':') if '", ' not in J[:3000] else (', ',': '),ensure_ascii='\\u' in J))
