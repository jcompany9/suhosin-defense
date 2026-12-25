"""카드 그리는 도구: 8배로 크게 칠한 뒤 도트로 모은다(직접 그리는 것만. 사용자 그림은 원래 크기로 얹음).
brush 붓결 / solid 입체 음영 덩어리 / glow 빛 / puff 연기 / debris 파편"""
import math,random
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
N=52;S=8;W=N*S
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
def ramp(cs):
    A=np.array([hx(c) for c in cs],float)
    def f(v):
        v=np.clip(np.asarray(v,float),0,1)*(len(A)-1);i=np.minimum(v.astype(int),len(A)-2);t=(v-i)[...,None];return A[i]*(1-t)+A[i+1]*t
    return f
YY,XX=np.mgrid[0:W,0:W];XX=(XX+.5)/S;YY=(YY+.5)/S
def spline(P,n=60):
    P=[np.array(p,float) for p in P]
    if len(P)==2:return np.array([P[0]+(P[1]-P[0])*i/n for i in range(n+1)])
    Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];O=[];m=len(P)-1
    for k in range(m):
        a,b,c,d=Q[k:k+4]
        for i in range(n//m):
            t=i/(n//m);O.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    O.append(P[-1]);return np.array(O)
def arcp(x,y,rx,a0,a1,ry=None,n=24,rot=0):
    ry=ry or rx;O=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n;u,v=math.cos(a)*rx,math.sin(a)*ry;O.append((x+u*math.cos(rot)-v*math.sin(rot),y+u*math.sin(rot)+v*math.cos(rot)))
    return O
class Layer:
    def __init__(s,bg=None,seed=1):
        s.r=random.Random(seed);s.n=np.random.RandomState(seed)
        s.rgb=np.zeros((W,W,3));s.a=np.zeros((W,W))
        if bg:
            c0,c1,cx,cy,rad=bg;v=np.clip(1-np.hypot(XX-cx,YY-cy)/rad,0,1)**1.3;v=v+nd.gaussian_filter(s.n.rand(W,W)-.5,S*2)*1.2*v
            s.rgb=ramp([c0,c1])(v);s.a[:]=1
    def over(s,al,col):
        al=np.clip(al,0,1);o=al+s.a*(1-al);k=np.where(o>0,al/np.maximum(o,1e-6),0)[...,None];s.rgb=s.rgb*(1-k)+np.asarray(col,float)*k;s.a=o
    def glow(s,x,y,r,c,a=.7,ry=None,p=1.6):
        v=np.clip(1-np.hypot((XX-x)/r,(YY-y)/(ry or r)),0,1)**p*a;C=np.array(hx(c),float)
        if s.a.min()>=1:s.rgb=np.clip(s.rgb+C*v[...,None],0,255)
        else:s.over(v,C)
    def poly(s,P):
        i=Image.new('L',(W,W));ImageDraw.Draw(i).polygon([(x*S,y*S) for x,y in P],fill=255);return np.asarray(i)>0
    def ell(s,x,y,rx,ry=None,rot=0):
        ry=ry or rx;c,q=math.cos(rot),math.sin(rot);u=(XX-x)*c+(YY-y)*q;v=-(XX-x)*q+(YY-y)*c;return (u/rx)**2+(v/ry)**2<=1
    def tube(s,P,w,n=80):
        """굵기 있는 줄. w: 숫자나 함수"""
        i=Image.new('L',(W,W));d=ImageDraw.Draw(i);Q=spline(P,n)
        for k,(x,y) in enumerate(Q):
            r=(w(k/(len(Q)-1)) if callable(w) else w)/2;d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=255)
        return np.asarray(i)>0
    def solid(s,m,cs,bevel=2.5,light=(-.55,-.75),spec=.5,tex=.06,rim=None,rimw=.55,shadow=.45,flat=0,amb=.32):
        """덩어리: 가장자리에서 둥글게 솟은 것처럼 빛을 받는다"""
        if not m.any():return
        if shadow:s.over(nd.gaussian_filter(np.roll(m.astype(float),(int(S*1.1),int(S*.8)),(0,1)),S*1.1)*shadow,(0,0,0))
        if rim:s.over(nd.binary_dilation(m,iterations=max(1,int(S*rimw))).astype(float),hx(rim))
        d=nd.distance_transform_edt(m)/S;h=np.sqrt(np.clip(1-(1-np.clip(d/bevel,0,1))**2,0,1))*bevel;h=nd.gaussian_filter(h,S*.35)
        gy,gx=np.gradient(h*S);nz=1/np.sqrt(gx**2+gy**2+1);nx,ny=-gx*nz,-gy*nz;lz=.65;L=math.sqrt(light[0]**2+light[1]**2+lz*lz)
        li=(nx*light[0]+ny*light[1]+nz*lz)/L;v=amb+(1-amb)*np.clip(li,0,1)*.92+flat*((YY-26)/52)
        if tex:v=v+nd.gaussian_filter(s.n.rand(W,W)-.5,S*.45)*tex*9
        col=ramp(cs)(v);sp=np.clip(li,0,1)**16*spec;col=col+(255-col)*sp[...,None];s.over(m.astype(float),col)
    def brush(s,P,w,cs,n=None,fray=.3,prof=None,core=.0,al=1,wob=.25,head=0):
        """붓결: 결마다 길이·밝기가 달라 끝이 갈라진다. core: 밝은 결의 자리(-1~1), head: 끝으로 갈수록 밝게"""
        Q=spline(P,64);T=np.gradient(Q,axis=0);T/=np.maximum(np.hypot(T[:,0],T[:,1])[:,None],1e-6);Nn=np.stack([-T[:,1],T[:,0]],1);prof=prof or(lambda t:max(0,math.sin(math.pi*t))**.65)
        i=Image.new('RGBA',(W,W));d=ImageDraw.Draw(i);R=ramp(cs);n=n or max(8,int(w*3.2));m=len(Q)-1
        order=sorted(range(n),key=lambda k:-abs(-1+2*k/(n-1)-core))
        for k in order:
            o=-1+2*k/(n-1);e=abs(o-core);b=1-min(1,e/(1+abs(core)));b=b**.8+s.r.uniform(-.13,.13);f=fray*(.25+.75*abs(o));t0=s.r.random()*f;t1=1-s.r.random()*f;ph=s.r.uniform(0,6);lw=max(1,int(w*S/n*1.7))
            pts=[]
            for j in range(m+1):
                t=j/m
                if t0<=t<=t1:q=Q[j]+Nn[j]*(o*w/2*prof(t)+math.sin(t*7+ph)*wob*.4);pts.append((q[0]*S,q[1]*S,t))
            for j in range(0,len(pts)-1,3):
                seg=pts[j:j+4];t=seg[0][2];ed=min(1,(t-t0)/.08+.35,(t1-t)/.08+.35);c=R(np.clip(b*ed+head*(t-.5),0,1));d.line([(x,y) for x,y,_ in seg],fill=tuple(int(v) for v in c)+(255,),width=lw)
        A=np.asarray(i).astype(float);s.over(A[...,3]/255*al,A[...,:3])
    def puff(s,x,y,r,cs,k=7,spec=.0,amb=.35):
        for j in range(k):
            a=j/k*6.28+s.r.random();q=r*(.35+.3*s.r.random());s.solid(s.ell(x+math.cos(a)*r*.55,y+math.sin(a)*r*.45,q*1.1,q),cs,bevel=q,spec=spec,tex=.05,shadow=.18,amb=amb)
        s.solid(s.ell(x,y-r*.1,r*.62,r*.55),cs,bevel=r*.55,spec=spec,tex=.05,shadow=0,amb=amb)
    def rock(s,x,y,r,cs=('#1c120c','#5a4230','#a08060','#ecd0a4'),rot=None):
        rot=s.r.random()*6 if rot is None else rot;P=[(x+math.cos(rot+k*6.283/7)*r*s.r.uniform(.72,1.1),y+math.sin(rot+k*6.283/7)*r*s.r.uniform(.65,1)) for k in range(7)];s.solid(s.poly(P),cs,bevel=r*.45,spec=.15,tex=.12,rim='#0c0604',rimw=.4)
    def out(s,sharp=.35,colors=0):
        a=s.a.reshape(N,S,N,S).mean((1,3));p=(s.rgb*s.a[...,None]).reshape(N,S,N,S,3).mean((1,3))/np.maximum(a,1e-4)[...,None]
        if sharp:b=nd.gaussian_filter(p,(.8,.8,0));p=p+(p-b)*sharp*1.6
        a=np.where(a>.5,np.minimum(1,a*1.25),a);return Image.fromarray(np.dstack([np.clip(p,0,255),np.clip(a*255,0,255)]).astype(np.uint8),'RGBA')
class Card:
    def __init__(s,c0,c1,cx=26,cy=26,rad=32,seed=1):
        s.seed=seed;s.r=random.Random(seed);s.L=Layer((c0,c1,cx,cy,rad),seed);s.im=None
    def flush(s):
        """지금까지 칠한 것을 도트로 모으고 새 층을 연다"""
        o=s.L.out();
        if s.im is None:s.im=o.convert('RGBA');s.im.putalpha(255)
        else:s.im.alpha_composite(o)
        s.seed+=1;s.L=Layer(None,s.seed)
    def sprite(s,im,x,y,a=1,tint=None,rimc=None):
        s.flush();im=im.convert('RGBA');A=np.asarray(im).astype(float).copy()
        if tint:c,k=tint;A[...,:3]=A[...,:3]*(1-k)+np.array(hx(c))*k
        A[...,3]*=a;im=Image.fromarray(A.astype(np.uint8),'RGBA');L=Image.new('RGBA',(N,N));L.paste(im,(round(x),round(y)))
        if rimc:
            m=np.asarray(L)[...,3]>120;e=nd.binary_dilation(m)&~m;q=np.zeros((N,N,4),np.uint8);q[e]=hx(rimc)+(75,);s.im.alpha_composite(Image.fromarray(q,'RGBA'))
        s.im.alpha_composite(L)
    def debris(s,n,cs,cx=26,cy=26,r0=14,r1=24,big=.35,a0=0,a1=6.283):
        s.flush()
        for _ in range(n):
            a=s.r.uniform(a0,a1);q=s.r.uniform(r0,r1);x,y=int(cx+math.cos(a)*q),int(cy+math.sin(a)*q);w=2 if s.r.random()<big else 1;c=hx(s.r.choice(cs))
            for j in range(w):
                for i in range(w):
                    if 3<=x+i<49 and 3<=y+j<49:s.im.putpixel((x+i,y+j),c+(255,))
    def px(s,P,c):
        s.flush()
        for x,y in P:
            if 3<=x<49 and 3<=y<49:s.im.putpixel((x,y),hx(c)+(255,))
    def done(s):
        s.flush();i=s.im;d=ImageDraw.Draw(i);h=lambda c:hx(c)+(255,)
        d.rectangle((0,0,51,51),outline=h('#140604'));d.rectangle((1,1,50,50),outline=h('#c8963c'));d.rectangle((2,2,49,49),outline=h('#5a280e'))
        for q in((1,1),(50,1),(1,50),(50,50)):i.putpixel(q,h('#ffe696'))
        return i
