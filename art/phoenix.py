"""봉황 그림 (hub/phoenix.png: 96×80 여섯 칸, 오른쪽 보기). 날개 깃은 어깨에서 부채꼴로 펴지고, 꼬리 깃 끝엔 푸른 눈무늬"""
from PIL import Image
import math
W,H,N=104,92,6
P=dict(k=(58,14,18),D=(122,24,24),r=(196,44,30),o=(240,110,34),y=(255,178,58),Y=(255,222,112),w=(255,248,214),t=(38,140,170),T=(132,232,240),g=(214,150,40))
def frame(q):
    a=q/N*2*math.pi;im=Image.new('RGBA',(W,H));bob=round(-math.sin(a)*2)
    def dot(L,x,y,r,c):
        for j in range(-math.ceil(r),math.ceil(r)+1):
            for i in range(-math.ceil(r),math.ceil(r)+1):
                X,Y=int(round(x))+i,int(round(y))+j
                if i*i+j*j<=r*r+.3 and 0<=X<W and 0<=Y<H:L[X,Y]=c
    def put(L,ol='k'):
        for(x,y)in list(L):
            for i,j in((1,0),(-1,0),(0,1),(0,-1)):
                X,Y=x+i,y+j
                if(X,Y)not in L and 0<=X<W and 0<=Y<H:im.putpixel((X,Y),P[ol]+(255,))
        for(x,y),c in L.items():im.putpixel((x,y),P[c]+(255,))
    cx,cy=62,48+bob
    def wing(far):
        th=math.sin(a)                                   # 1: 위로, -1: 아래로
        sx,sy=(cx+1,cy-4) if not far else(cx+6,cy-5);L=7 if not far else 5
        for i in range(L):                               # 뒤쪽 깃부터
            v=i/(L-1);up=-(66 if th>0 else 40)*th;ang=math.radians(180+(-up*-1 if 0 else 0)+ (12-46*v)*1.0+ (62*th if th>0 else 58*th))
            ang=math.radians(196+62*th-(34-60*v)*(1 if th>-.2 else -1)*.9);ln=(25+15*math.sin(v*2.6+.25))*(1 if not far else .84);F={}
            for s in range(int(ln*2)):
                u=s/(ln*2);b=ang+u*u*.35*(1 if th>0 else -1);x=sx-(-math.cos(b))*ln*u if 0 else sx+math.cos(b)*ln*u;y=sy+math.sin(b)*ln*u
                r=2.9*(1-u)**.42 if u<.96 else .5
                c=('D' if u<.25 else 'r' if u<.55 else 'o' if u<.8 else 'y') if far else('r' if u<.22 else 'o' if u<.5 else 'y' if u<.8 else 'Y')
                dot(F,x,y,r,c)
            for s in range(int(ln*1.2)):                 # 깃대 밝은 줄
                u=.12+s/(ln*2);b=ang+u*u*.35*(1 if th>0 else -1);X,Y=int(round(sx+math.cos(b)*ln*u)),int(round(sy+math.sin(b)*ln*u))
                if(X,Y)in F and not far:F[X,Y]='Y' if u<.55 else 'w'
            put(F)
        for i in range(5):                               # 어깨 쪽 짧은 덮깃 한 겹
            v=i/4;ang=math.radians(196+62*th-(30-54*v)*(1 if th>-.2 else -1)*.9);F={}
            for s in range(26):
                u=s/25;x=sx+math.cos(ang)*13*u;y=sy+math.sin(ang)*13*u;dot(F,x,y,2.6*(1-u)**.4 if u<.95 else .5,('D' if u<.6 else 'r') if far else('r' if u<.62 else 'o'))
            put(F)
    wing(1)
    for i,(ln,dy,ph)in enumerate(((44,13,0),(50,4,1.1),(42,-5,2.2))):   # 꼬리
        F={}
        for s in range(ln*2):
            u=s/(ln*2);x=cx-8-u*ln;y=cy+3+dy*u+math.sin(u*5.2-a+ph)*4.2*u;r=1.3-.5*u if u<.68 else 3.5*math.sin(min(1,(u-.6)/.4)*math.pi)**.8
            dot(F,x,y,max(.5,r),'r' if u<.22 else 'o' if u<.5 else 'y')
            if .3<u<.66 and s%7<2:                       # 가는 곁깃
                dot(F,x-1,y-2,.6,'o');dot(F,x-1,y+2,.6,'o')
        for s in range(int(ln*1.7)):
            u=s/(ln*2);X,Y=int(round(cx-8-u*ln)),int(round(cy+3+dy*u+math.sin(u*5.2-a+ph)*4.2*u))
            if(X,Y)in F and u>.2:F[X,Y]='Y'
        put(F);F={}
        x=cx-8-.8*ln;y=cy+3+dy*.8+math.sin(.8*5.2-a+ph)*4.2*.8
        G={};dot(G,x,y,2,'D');dot(G,x,y,1.4,'t');dot(G,x,y,.6,'T')
        for(X,Y),c in G.items():im.putpixel((X,Y),P[c]+(255,))
    F={}
    for s in range(30):                                  # 몸통
        u=s/29;x=cx-10+u*20;y=cy+2-u*3;dot(F,x,y,2.2+4.6*math.sin(min(1,u*.9+.12)*math.pi)**.7,'o')
    for s in range(24):                                  # 목
        u=s/23;x=cx+8+u*11;y=cy-2-u*15+math.sin(u*math.pi)*3;dot(F,x,y,4-u*1.4,'o')
    hx,hy=cx+20,cy-18;dot(F,hx,hy,3.6,'o')
    for(x,y)in list(F):
        if(x,y+2)not in F or(x,y+1)not in F:F[x,y]='r'
        elif(x,y-1)not in F or(x,y-2)not in F:F[x,y]='y'
    for s in range(16):                                  # 가슴·목 앞 노란 털
        u=s/15;x=cx+9+u*9;y=cy+2-u*13;dot(F,x+1,y,1.3-u*.4,'Y')
    put(F)
    F={};dot(F,hx+4,hy+1,1,'g');F[hx+6,hy+2]='g';F[hx+6,hy+1]='g';F[hx+7,hy+3]='g';put(F)
    im.putpixel((hx+1,hy-1),(24,10,14,255));im.putpixel((hx+2,hy-1),(255,255,255,255));im.putpixel((hx-1,hy+1),P['r']+(255,))
    for i,(an,ln)in enumerate(((228,11),(206,13),(186,10))):            # 볏
        F={}
        for s in range(ln):
            u=s/ln;b=math.radians(an+math.sin(a)*6);dot(F,hx-2+math.cos(b)*ln*u,hy-3+math.sin(b)*ln*u+u*u*3,1 if u<.7 else .6,'r' if u<.4 else 'y')
        put(F);x,y=hx-2+math.cos(b)*ln,hy-3+math.sin(b)*ln+3;im.putpixel((int(x),int(y)),P['T']+(255,))
    wing(0);return im
s=Image.new('RGBA',(W*N,H))
for q in range(N):s.paste(frame(q),(q*W,0))
s.save('hub/phoenix.png')
c=Image.new('RGB',(W*N//2*6,H*12),(70,120,70))
for q in range(N):
    f=frame(q).resize((W*6,H*6),0);c.paste(f,((q%3)*W*6,(q//3)*H*6),f)
c.save('/tmp/z.png')
