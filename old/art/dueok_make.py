"""두억시니 걷기(옆모습): 큰 그림(440)을 게임 크기 도트로 옮겨 찍는다. 48_0의 0·1 서 있기(걷기 한 장으로 만든 숨쉬기), 2~9 걷기, 10~17 내려치기(dueok_slam.gif, 몸이 작게 그려져 있어 덜 줄인다).
색 바탕은 처음 두억시니(art/src_foe/dueok_idle.gif)에서 가져온다"""
import json,colorsys,os
from scipy import ndimage
from PIL import Image,ImageSequence
import numpy as np
from collections import deque
OUT='art/frames/48_0/';INK=(12,7,16)
rd=lambda n:[np.array(f.convert('RGB')).astype(int) for f in ImageSequence.Iterator(Image.open('art/src_foe/'+n))]
F=rd('dueok_walk2.gif');F2=rd('dueok_slam.gif')
def viv(p):# 갈기는 밝게, 색은 조금 진하게
    h,s,v=colorsys.rgb_to_hsv(*[c/255 for c in p]);v=max(0,min(1,(v-.45)*1.14+.47+(.07 if s<.14 and v>.7 else 0)));return [round(c*255) for c in colorsys.hsv_to_rgb(h,min(1,s*1.1),v)]
_q=[np.array(f.convert('RGBA')) for f in ImageSequence.Iterator(Image.open('art/src_foe/dueok_idle.gif'))]
P=np.concatenate([a[a[...,3]>120][:,:3] for a in _q])
u,c=np.unique(P,axis=0,return_counts=True);P=u[np.argsort(-c)][:70];P=np.array([viv(p) for p in P]);P=np.vstack([P,[[190,60,60],[140,40,50]]])
def cut(a):# 배경 지우기: 비슷한 회색 덩어리만
    g=(np.abs(a-np.median(np.vstack([a[:14,:60].reshape(-1,3),a[:14,-60:].reshape(-1,3)]),0)).max(2)<17)&(a.max(2)-a.min(2)<16);m=np.zeros(g.shape,bool);s=np.zeros(g.shape,bool);H,W=g.shape
    for y0 in range(H):
        for x0 in range(W):
            if g[y0,x0] and not s[y0,x0]:
                q=deque([(y0,x0)]);s[y0,x0]=1;L=[];e=0
                while q:
                    y,x=q.popleft();L.append((y,x));e|=y in(0,H-1) or x in(0,W-1)
                    for v,w in((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                        if 0<=v<H and 0<=w<W and g[v,w] and not s[v,w]:s[v,w]=1;q.append((v,w))
                if e or len(L)>60:
                    for y,x in L:m[y,x]=1
    return ~m
M=[cut(a) for a in F];top=min(np.where(m.any(1))[0][0] for m in M);bot=max(np.where(m.any(1))[0][-1] for m in M)
def small(a,m,h,S=0,top=top):
    S=S or (bot-top)/h;W=int(440/S);o=np.zeros((h+2,W+2,4),np.uint8);lum=a@[.3,.59,.11]
    for y in range(h+1):
        for x in range(W):
            ys=slice(int(top+y*S),int(top+(y+1)*S));xs=slice(int(x*S),int((x+1)*S));k=m[ys,xs]
            if k.size==0 or k.mean()<.5:continue
            v=a[ys,xs][k];d=lum[ys,xs][k]<42
            if d.mean()>.5:o[y,x]=(*INK,255);continue
            v=np.array(viv(np.median(v[~d],0)));o[y,x]=(*P[((v-P)**2).sum(1).argmin()],255)
    l,n=ndimage.label(o[...,3]>0,np.ones((3,3)));z=np.bincount(l.ravel())
    for i in range(1,n+1):
        if z[i]<12:o[l==i]=0 # 떨어진 점 지우기
    n=o[...,3]>0;q=np.pad(n,1);e=n&~(q[:-2,1:-1]&q[2:,1:-1]&q[1:-1,:-2]&q[1:-1,2:]);o[e]=(*INK,255)
    return Image.fromarray(o[:,::-1].copy())
if __name__=='__main__':
    A=[np.array(small(a,m,92)) for a,m in zip(F,M)]
    I=A[1];B=I.copy();cut_=58;B[1:cut_]=I[:cut_-1];B[0]=0 # 숨쉬기: 허리 위를 한 칸 내린다
    S2=3.85;t2=430-110*S2;A2=[np.array(small(a,cut(a),110,S2,t2)) for a in F2] # 430: 원본에서 발바닥 줄
    for f in os.listdir(OUT):os.remove(OUT+f)
    L=[]
    for i,a in enumerate([I,B]+A):
        t=Image.fromarray(a);b=t.getbbox();t.crop(b).save(OUT+f'{i}.png');L.append([f'{i}.png',b[0]-47,b[1]-88])
    for i,a in enumerate(A2,10):
        t=Image.fromarray(a);b=t.getbbox();t.crop(b).save(OUT+f'{i}.png');L.append([f'{i}.png',b[0]-(t.width-round(245/S2)),b[1]-106])
    S=open('art/frames.json').read();J=json.loads(S);J['FR']['48_0']=L
    open('art/frames.json','w').write(json.dumps(J,separators=(',',':') if '", ' not in S[:3000] else (', ',': '),ensure_ascii='\\u' in S));print(L)
