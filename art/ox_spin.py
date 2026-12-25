# 소 망치 돌리기 그림: 사용자 8방향 그림(art/ox_spin_src3)의 세로 망치 머리를 지우고, 같은 자리에 가로로 누운 머리를 그려 넣는다 → art/frames/5_w
# python3 art/ox_spin.py 세로  → 원본 그대로 넣기
import os,math,json,sys
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
RAW='세로' in sys.argv
W,H,OX,OY=116,84,16,16
# 방향(도는 순서): 화면 각도, 머리 가운데, 지울 네모, 몸 앞(1)/뒤(0)
D={'e':(0,(71,29),(64,18,84,40),1),'se':(45,(63,40),(58,31,84,48),1),'s':(90,(43,46),(38,41,50,48),1),'sw':(135,(20,40),(0,31,26,48),1),
   'w':(180,(12,29),(0,18,20,40),1),'nw':(225,(20,12),(0,0,25,21),1),'n':(270,(41,2),(36,0,48,5),0),'ne':(315,(63,12),(58,0,84,21),1)}
ST=[(26,28,38),(50,52,68),(76,80,98),(106,112,132),(144,154,172),(204,216,224)];WD=[(48,24,18),(92,48,28),(134,74,40)];OR=[(150,70,20),(224,136,32),(255,206,96)];BK=(4,4,8)
SP,CP=.6,.8
def head(ang,F,R=6.3,HL=8.5):
    a=math.radians(ang);d=np.array([math.cos(a),math.sin(a),0]);t=np.array([-math.sin(a),math.cos(a),0]);up=np.array([0,0,1.])
    col=np.zeros((H,W,4),np.uint8);zb=np.full((H,W),-1e9);LT=np.array([-.35,.45,.82])
    def put(P,n,pal):
        x=F[0]+OX+P[0];y=F[1]+OY+P[1]*SP-P[2]*CP;z=P[1]*CP+P[2]*SP;i,j=int(math.floor(y+.5)),int(math.floor(x+.5))
        if not(0<=i<H and 0<=j<W) or z<=zb[i,j]:return
        zb[i,j]=z;l=max(0,min(.999,.34+.62*float(n@LT)));col[i,j]=(*pal[int(l*len(pal))],255)
    for v in np.arange(-HL,HL+.01,.3):
        e=abs(v)/HL;rr=R if e>.62 else R-1.2;pal=ST[1:]if e>.62 else OR if e<.2 else WD if e<.34 else ST[:5]
        for q in np.arange(0,2*math.pi,.05):
            n=d*math.cos(q)+up*math.sin(q);put(t*v+n*rr,n,pal)
    for s in(-1,1):
        for r in np.arange(0,R,.35):
            for q in np.arange(0,2*math.pi,.08):put(t*s*HL+(d*math.cos(q)+up*math.sin(q))*r,t*s*(.9 if r<R-1.6 else 1.25),ST)
    m=col[...,3]>0;o=np.zeros_like(m);o[1:]|=m[:-1];o[:-1]|=m[1:];o[:,1:]|=m[:,:-1];o[:,:-1]|=m[:,1:];o&=~m;col[o]=(*BK,255);return Image.fromarray(col)
# 팔 더 뻗기: 원래 손 자리, 뻗을 길이(점). 손목 보호대와 주먹을 앞으로 빼고 자루·머리도 그만큼 밀어낸다
AR={'e':((54,28.5),8),'se':((46,32),7),'s':((43,33),4),'sw':((39,32),7),'w':((29,28.5),8),'nw':((27,18),6),'n':None,'ne':((56,18),6)}
SK=[(82,42,26),(120,66,38),(158,90,52),(190,118,72)]
def limb(im,A,B,r,pal,caps=1):
    '''두께 있는 막대: 위는 밝고 아래는 어둡게, 검은 테두리'''
    A=np.array(A,float);B=np.array(B,float);v=B-A;L=max(1e-6,np.hypot(*v));v/=L;nrm=np.array([-v[1],v[0]]);nrm=nrm if nrm[1]>0 or(nrm[1]==0 and nrm[0]>0) else -nrm
    a=np.array(im)
    for ps in(1,0):
        for y in range(H):
            for x in range(W):
                p=np.array([x,y])-A;t=p@v;tc=min(L,max(0,t));q=p-v*tc;ds=np.hypot(*q)
                if not caps and(t<-.4 or t>L+.4):continue
                if ps and ds<=r+1:a[y,x]=(*BK,255)
                elif not ps and ds<=r:a[y,x]=(*pal[max(0,min(len(pal)-1,int((.5-(p@nrm)/(2*r+.01))*len(pal))))],255)
    return Image.fromarray(a)
os.makedirs('art/frames/5_w',exist_ok=True);J=json.load(open('art/frames.json'));out=[]
for i,(k,(ang,F,E,fr)) in enumerate(D.items()):
    b=np.array(Image.open(f'art/ox_spin_src3/{k}.png').convert('RGBA'))
    if not RAW:b[E[1]:E[3],E[0]:E[2]]=0
    B=Image.new('RGBA',(W,H));B.paste(Image.fromarray(b),(OX,OY));c=Image.new('RGBA',(W,H))
    if RAW:c=B
    else:
        ar=AR[k];ext=ar[1] if ar else 3
        O=np.array([OX,OY],float);u=(np.array(F,float)-(np.array(ar[0]) if ar else np.array([41,20])));u/=np.hypot(*u);F=tuple(np.array(F)+u*ext)
        if ar:
            h0=np.array(ar[0])+O;h1=h0+u*ext
            B=limb(B,h1,np.array(F)+O-u*4,1,WD,0)                       # 자루
            B=limb(B,h0-u*3,h1-u*2.5,2.3,ST[1:],0)                      # 손목 보호대
            B=limb(B,h1-u*1.6,h1+u*1.4,2.7,SK)                          # 주먹
            a_=np.array(B);nx=np.array([-u[1],u[0]])
            for t_ in(-1.2,1.2):                                        # 손가락 마디
                for w_ in(-1.6,-.6,.4,1.4):
                    p=h1+u*t_+nx*w_;a_[int(round(p[1])),int(round(p[0]))]=(*SK[0],255)
            B=Image.fromarray(a_)
        h=head(ang,F)
        for q in((B,h) if fr else (h,B)):c.alpha_composite(q)
    bb=c.getbbox();c.crop(bb).save(f'art/frames/5_w/{i}.png');out.append([f'{i}.png',bb[0]-OX-42,bb[1]-OY-43]);c.save(f'/tmp/o{"r" if RAW else "h"}_{i}.png')
J['FR']['5_w']=out;json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
