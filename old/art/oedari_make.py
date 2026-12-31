"""외다리 도깨비(주황, 방망이): 큰 그림(440) 두 개를 게임 크기 도트로 옮겨 찍고 지신 화풍으로 칠한다.
 oedari2_hop.gif (콩콩 뛰기 8장) → 46_0의 0~8, oedari2_hit.gif (방망이 내려치기 8장) → 9~16
 원본은 왼쪽을 봐서 뒤집는다. 뛰는 그림은 장마다 발끝을 땅에 맞춘다 (뜨는 높이는 게임이 올린다)."""
import json,colorsys,os
from scipy import ndimage
from PIL import Image,ImageSequence
import numpy as np
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
OUT='art/frames/46_0/';INK=(10,6,12);H=56 # 서 있을 때 키(칸)
rd=lambda n:[np.array(f.convert('RGB')).astype(int) for f in ImageSequence.Iterator(Image.open('art/src_foe/'+n))]
def cut(a):# 회색 바탕 지우기: 가장자리와 이어진 회색만
    g=(a.max(2)-a.min(2)<22)&(np.abs(a.mean(2)-np.median(a[:10].mean(2)))<34);l,n=ndimage.label(g);e=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]);z=np.bincount(l.ravel())
    bg=np.isin(l,[i for i in range(1,n+1) if i in e or z[i]>400]);m=~bg;l,n=ndimage.label(m);z=np.bincount(l.ravel());return l==(1+np.argmax(z[1:]))
def small(a,m,S):
    hh,ww=int(440/S)+1,int(440/S)+1;o=np.zeros((hh,ww,4),np.uint8);lum=a@[.3,.59,.11]
    for y in range(hh):
        for x in range(ww):
            ys=slice(int(y*S),int((y+1)*S));xs=slice(int(x*S),int((x+1)*S));k=m[ys,xs]
            if k.size==0 or k.mean()<.5:continue
            v=a[ys,xs][k];d=lum[ys,xs][k]<50
            o[y,x]=(*INK,255) if d.mean()>.5 else (*np.median(v[~d],0).astype(int),255)
    l,n=ndimage.label(o[...,3]>0,np.ones((3,3)));z=np.bincount(l.ravel())
    for i in range(1,n+1):
        if z[i]<12:o[l==i]=0
    return o[:,::-1].copy() # 오른쪽을 보게
def key(c):
    h,s,v=colorsys.rgb_to_hsv(*[z/255 for z in c]);return 'k' if v<.2 else 'w' if s<.16 else int(h*10)
def paint(o):# 지신 화풍: 까만 테두리, 왼쪽 위 빛, 오른쪽 아래 촘촘한 그늘, 색은 조금 진하게
    h,w=o.shape[:2];op=lambda x,y:0<=x<w and 0<=y<h and o[y,x,3]>0;F={(x,y):key(o[y,x,:3]) for y in range(h) for x in range(w) if op(x,y)};r=o.copy()
    for (x,y),f in F.items():
        if f=='k' or any(not op(x+a,y+b) for a,b in((1,0),(-1,0),(0,1),(0,-1))):r[y,x]=(*INK,255);continue
        def run(dx,dy,n=5):
            for i in range(1,n+1):
                if F.get((x+dx*i,y+dy*i))!=f:return i
            return n+1
        ul=min(run(-1,0),run(0,-1));dr=min(run(1,0),run(0,1));sh=0
        if dr<=2 and ul>2:sh=-.26
        elif dr<=3 and ul>4 and (x+y)%2:sh=-.2
        elif ul<=2 and dr>3:sh=.14
        hh,s,v=colorsys.rgb_to_hsv(*[z/255 for z in o[y,x,:3]]);v=max(0,min(1,v*.97+sh*.8));s=min(1,s*1.08+(.08 if sh<0 else 0));hh=(hh+(-.01 if sh<0 else .01 if sh>0 else 0))%1
        r[y,x]=(*[round(z*255) for z in colorsys.hsv_to_rgb(hh,s,v)],255)
    return r
def quant(L,K=12):# 색 수를 줄인다 (두 그림 모두 같은 색으로)
    from scipy.cluster.vq import kmeans2
    P=np.vstack([o[(o[...,3]>0)&(o[...,:3].sum(2)>60)][:,:3] for o in L]).astype(float);c,l=kmeans2(P,K,minit='++',seed=3);c=np.array([np.median(P[l==i],0) for i in range(K) if (l==i).any()])
    for o in L:
        m=(o[...,3]>0)&(o[...,:3].sum(2)>60);v=o[m][:,:3].astype(float);o[m,:3]=c[((v[:,None]-c[None])**2).sum(2).argmin(1)]
if __name__=='__main__':
    A=rd('oedari2_hop.gif');B=rd('oedari2_hit.gif');MA=[cut(a) for a in A];MB=[cut(a) for a in B]
    ys=np.where(MA[0].any(1))[0];S=(ys[-1]-ys[0]+1)/H;LA=[small(a,m,S) for a,m in zip(A,MA)];LB=[small(a,m,S) for a,m in zip(B,MB)];quant(LA+LB);LA=[paint(o) for o in LA];LB=[paint(o) for o in LB]
    foot=lambda o:(np.where(o[...,3].any(1))[0][-1],int(np.median(np.where(o[np.where(o[...,3].any(1))[0][-1]-2:,:,3].any(0))[0])))
    fy0,fx0=foot(LA[0]);by0,bx0=foot(LB[0])
    for f in os.listdir(OUT):os.remove(OUT+f)
    R=[];seq=[(LA[i],None,fx0) for i in(0,1,2,3,4,4,5,6,7)]+[(o,by0,bx0) for o in LB]
    for i,(o,fy,fx) in enumerate(seq):
        t=Image.fromarray(o);b=t.getbbox();t.crop(b).save(OUT+f'{i}.png');fy_=foot(o)[0] if fy is None else fy;R.append([f'{i}.png',int(b[0]-fx),int(b[1]-fy_-1+3)])
    s=open('art/frames.json').read();J=json.loads(s);J['FR']['46_0']=R;open('art/frames.json','w').write(json.dumps(J,separators=(',',':') if '", ' not in s[:3000] else (', ',': '),ensure_ascii='\\u' in s));print(R)
