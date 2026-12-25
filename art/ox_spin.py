# 소 망치 돌리기 그림: 사용자 8방향 그림(art/ox_spin_src)에서 세로로 선 망치를 지우고, 손에서 옆으로 뻗은 가로 망치를 방향마다 그려 넣는다 → art/frames/5_w
import os,math,json
import numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
W,H,OX,OY=112,72,16,10       # 넓힌 도화지와 원래 그림을 놓을 자리
# 방향: 팔이 뻗은 화면 각도(도), 손 위치, 지울 네모들 [x0,y0,x1,y1), 망치가 몸 앞/뒤, 손을 새로 그릴지
D={'n':(0,(63,21),[(64,0,80,48)],1,1),'ne':(45,(59,26),[],1,1),'e':(90,(38,35),[(41,28,80,48),(0,30,31,38),(31,32,34,37)],1,1),'se':(135,(26,23),[(0,20,28,48)],1,1),
   's':(180,(19,20),[(0,0,18,48)],1,1),'sw':(225,(24,16),[(0,0,24,30)],0,1),'w':(270,(41,17),[(0,21,35,40),(49,27,80,33)],0,0),'nw':(315,(55,17),[(56,0,80,30)],0,1)}
ST=[(26,28,38),(50,52,68),(76,80,98),(106,112,132),(144,154,172),(204,216,224)];WD=[(48,24,18),(92,48,28),(134,74,40)];OR=[(150,70,20),(224,136,32),(255,206,96)];BK=(4,4,8)
SP,CP=.5,.87
def draw(ang,F,L=17,R=6.3,HL=8.5):
    a=math.radians(ang);d=np.array([math.cos(a),math.sin(a),0]);t=np.array([-math.sin(a),math.cos(a),0]);up=np.array([0,0,1.])
    col=np.zeros((H,W,4),np.uint8);zb=np.full((H,W),-1e9);LT=np.array([-.35,.45,.82])
    def put(P,n,pal,kind=0,u=0):
        x=F[0]+OX+P[0];y=F[1]+OY+P[1]*SP-P[2]*CP;z=P[1]*CP+P[2]*SP;i,j=int(math.floor(y+.5)),int(math.floor(x+.5))
        if not(0<=i<H and 0<=j<W) or z<=zb[i,j]:return
        zb[i,j]=z;l=max(0,min(.999,.34+.62*float(n@LT)));col[i,j]=(*pal[int(l*len(pal))],255)
    # 자루: 손 뒤로 조금 나오고 앞으로 L까지
    for r in np.arange(-4,L,.35):
        for q in np.arange(0,2*math.pi,.5):
            n=t*math.cos(q)+up*math.sin(q);put(d*r+n*1.3,n,WD)
    c=d*(L+R*.55)
    for v in np.arange(-HL,HL+.01,.3):
        e=abs(v)/HL;rr=R if e>.62 else R-1.2;pal=ST[1:]if e>.62 else OR if e<.2 else WD if e<.34 else ST[:5]
        for q in np.arange(0,2*math.pi,.05):
            n=d*math.cos(q)+up*math.sin(q);put(c+t*v+n*rr,n,pal)
    for s in(-1,1):
        for r in np.arange(0,R,.35):
            for q in np.arange(0,2*math.pi,.08):put(c+t*s*HL+(d*math.cos(q)+up*math.sin(q))*r,t*s*(.9 if r<R-1.6 else 1.25),ST)
    # 검은 테두리
    m=col[...,3]>0;o=np.zeros_like(m)
    o[1:]|=m[:-1];o[:-1]|=m[1:];o[:,1:]|=m[:,:-1];o[:,:-1]|=m[:,1:];o&=~m;col[o]=(*BK,255);return Image.fromarray(col)
src={k:Image.open(f'art/ox_spin_src/{k}.png').convert('RGBA') for k in D}
fist=src['ne'].crop((56,22,63,30))
os.makedirs('art/frames/5_w',exist_ok=True);J=json.load(open('art/frames.json'));out=[]
for i,(k,(ang,F,er,fr,fs)) in enumerate(D.items()):
    b=np.array(src[k])
    for x0,y0,x1,y1 in er:b[y0:y1,x0:x1]=0
    # 외톨이 점 지우기 (망치 지우고 남은 부스러기)
    A=b[...,3]>0
    from collections import deque
    S=np.zeros_like(A);best=None
    for yy,xx in zip(*np.where(A)):
        if S[yy,xx]:continue
        q=deque([(yy,xx)]);S[yy,xx]=1;L=[]
        while q:
            p=q.popleft();L.append(p)
            for dy in(-1,0,1):
                for dx in(-1,0,1):
                    r=(p[0]+dy,p[1]+dx)
                    if 0<=r[0]<48 and 0<=r[1]<80 and A[r] and not S[r]:S[r]=1;q.append(r)
        if best is None or len(L)>len(best):best=L
    M=np.zeros_like(A)
    for p in best:M[p]=1
    b[~M]=0
    if k=='e':# 망치에 가려 있던 다리: 반대쪽 그림(w)을 뒤집어 채운다
        w=np.array(src['w']);
        for x0,y0,x1,y1 in D['w'][2]:w[y0:y1,x0:x1]=0
        for yy in range(26,48):
            for xx in range(30,52):
                s_=81-xx
                if b[yy,xx,3]==0 and w[yy,s_,3]>0 and xx>33:b[yy,xx]=w[yy,s_]
    c=Image.new('RGBA',(W,H));B=Image.new('RGBA',(W,H));B.paste(Image.fromarray(b),(OX,OY));h=draw(ang,F)
    for q in((B,h) if fr else (h,B)):c.alpha_composite(q)
    if fs:c.alpha_composite(fist,(F[0]+OX-3,F[1]+OY-4))
    bb=c.getbbox();c.crop(bb).save(f'art/frames/5_w/{i}.png');out.append([f'{i}.png',bb[0]-OX-41,bb[1]-OY-43]);c.save(f'/tmp/ow_{i}.png')
J['FR']['5_w']=out;json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
