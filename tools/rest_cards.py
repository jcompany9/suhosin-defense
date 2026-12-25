"""스킬 카드 35장 (52×52, 기존 카드와 같은 금테): 소·뱀·말·원숭이·닭·개·돼지 → hub/rest_cards.png 가로 한 줄.
사용자 그림(망치·메두사·봉황·운석·불·캐릭터)은 크기 그대로 잘라 쓰고, 나머지는 도트로 직접 그림. 쓰는 법: python3 tools/rest_cards.py"""
import math,random,os
from PIL import Image,ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
N=52;R=random.Random(7);OUT=[]
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))+(255,)
class C:
    def __init__(s,c0,c1,cx=26,cy=26,r=30):
        s.im=Image.new('RGBA',(N,N));p=s.im.load();a,b=hx(c0),hx(c1)
        for y in range(N):
            for x in range(N):
                v=max(0,1-math.hypot(x-cx,y-cy)/r);v=int(v*7+((x+y)%2)*.5)/7;p[x,y]=tuple(int(a[i]+(b[i]-a[i])*v) for i in range(3))+(255,)
    def dot(s,x,y,c,w=1):
        c=hx(c) if isinstance(c,str) else c;x=round(x);y=round(y)
        for j in range(w):
            for i in range(w):
                if 0<=x+i<N and 0<=y+j<N:s.im.putpixel((x+i,y+j),c)
    def line(s,x0,y0,x1,y1,c,w=1):
        n=int(max(abs(x1-x0),abs(y1-y0)))+1
        for i in range(n+1):s.dot(x0+(x1-x0)*i/n-(w-1)/2,y0+(y1-y0)*i/n-(w-1)/2,c,w)
    def disc(s,x,y,rx,c,ry=None):
        ry=ry or rx
        for j in range(int(-ry)-1,int(ry)+2):
            for i in range(int(-rx)-1,int(rx)+2):
                if (i/rx)**2+(j/ry)**2<=1:s.dot(x+i,y+j,c)
    def arc(s,x,y,r,a0,a1,c,w=1,ry=None,taper=0):
        ry=ry or r;n=int(abs(a1-a0)*max(r,ry))+2
        for i in range(n+1):
            v=i/n;a=a0+(a1-a0)*v;q=max(1,round(w*(math.sin(math.pi*v) if taper==1 else v if taper==2 else 1)));s.dot(x+math.cos(a)*r-(q-1)/2,y+math.sin(a)*ry-(q-1)/2,c,q)
    def poly(s,P,c,o=None):ImageDraw.Draw(s.im).polygon([tuple(map(round,p)) for p in P],fill=hx(c),outline=hx(o) if o else None)
    def put(s,im,x,y,a=1,tint=None,flip=0):
        im=im.convert('RGBA')
        if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
        if tint:
            t,k=hx(tint[0]),tint[1];q=im.load()
            for j in range(im.height):
                for i in range(im.width):
                    r=q[i,j]
                    if r[3]:q[i,j]=tuple(int(r[z]+(t[z]-r[z])*k) for z in range(3))+(int(r[3]*a),)
        elif a<1:im.putalpha(im.getchannel('A').point(lambda v:int(v*a)))
        L=Image.new('RGBA',(N,N));L.paste(im,(round(x),round(y)));s.im.alpha_composite(L)
    def spark(s,x,y,r,c='#ffffff',c2=None):
        for a in range(4):
            dx,dy=[(1,0),(0,1),(-1,0),(0,-1)][a]
            for i in range(r+1):
                s.dot(x+dx*i,y+dy*i,c if i<r*.6 or not c2 else c2)
                if i<r*.35:s.dot(x+dx*i+dy,y+dy*i+dx,c)
    def slash(s,x0,y0,x1,y1,W,cs=('#4a0408','#ff2430','#ffffff')):
        L=math.hypot(x1-x0,y1-y0)
        for k,c in enumerate(cs):
            q=0
            while q<=L:
                v=q/L;w=round(W*math.sin(math.pi*v)**.7+(len(cs)-1-k)*2*math.sin(math.pi*v)**.35-(.4 if k==len(cs)-1 else 0))
                if w>0:s.dot(x0+(x1-x0)*v-(w-1)/2,y0+(y1-y0)*v-(w-1)/2,c,w)
                q+=.5
    def dots(s,n,cs,x0=4,y0=4,x1=48,y1=48,w=(1,1,2)):
        for _ in range(n):s.dot(R.uniform(x0,x1),R.uniform(y0,y1),R.choice(cs),R.choice(w))
    def out(s,name):
        d=ImageDraw.Draw(s.im);d.rectangle((0,0,51,51),outline=hx('#140604'));d.rectangle((1,1,50,50),outline=hx('#c8963c'));d.rectangle((2,2,49,49),outline=hx('#5a280e'))
        for x,y in((1,1),(50,1),(1,50),(50,50)):s.im.putpixel((x,y),hx('#ffe696'))
        OUT.append((name,s.im))
H=lambda f:Image.open(f'hub/{f}.png').convert('RGBA')
F=lambda k,i:Image.open(f'art/frames/{k}/{i}.png').convert('RGBA')
FIRE=['#fff2a8','#ffc038','#ff7a1a','#c8320f']
def flame(c,x,y,h,w,seed=0):
    """아래가 넓고 위가 뾰족한 도트 불꽃"""
    for col,k in(('#7a1206',1.25),('#e0400e',1),('#ff8a1e',.72),('#ffd048',.45),('#fff6c0',.2)):
        for j in range(int(h*k)+1):
            v=j/max(1,h*k);ww=w*k*(math.sin(math.pi*min(1,.28+v*.72))**.8)*(1-v*.25);ox=math.sin(v*4+seed)*w*.28*v
            c.line(x+ox-ww/2,y-j,x+ox+ww/2,y-j,col)
def outl(c,fn,*a):
    t=C('#000000','#000000');t.im=Image.new('RGBA',(N,N));fn(t,*a);al=t.im.getchannel('A').load()
    for y in range(N):
        for x in range(N):
            if not al[x,y] and any(0<=x+i<N and 0<=y+j<N and al[x+i,y+j] for i,j in((1,0),(-1,0),(0,1),(0,-1))):c.dot(x,y,'#120604')
    c.im.alpha_composite(t.im)
def ham(c,x,y,a,s,P):
    """망치: 점마다 돌려서 그린다. P=[머리 밝은·중간·어두운, 띠, 자루 밝은·어두운]"""
    ca,sa=math.cos(a),math.sin(a)
    for j in range(-34,35):
        for i in range(-34,35):
            u=(i*ca+j*sa)/s;v=(-i*sa+j*ca)/s;col=None
            if abs(u)<=1.9 and -1<=v<=24:col=P[4] if u<.3 else P[5]
            if abs(u)<=1.9 and v>5 and int(v)%5==0:col=P[3]
            if abs(u)<=2.6 and 21<=v<=25:col=P[3]
            if abs(u)<=15 and -13<=v<=1:
                col=P[0] if v<-10 else P[2] if v>-3 else P[1]
                if 9.5<abs(u)<11.5:col=P[3]
                if abs(u)>13:col=P[0] if u<0 else P[2]
                if abs(u)<7 and (abs(abs(u)-4)<.8 and -9<v<-3 or abs(v+6)<.8 and abs(u)<4.5):col=P[6]
            if col:c.dot(x+i,y+j,col)
IRON=['#c8d0dc','#7a8698','#454e60','#2a3040','#8a5a30','#5a3418','#ff9a30'];GOLD=['#fff0a0','#f0b830','#a86a14','#7a4408','#c83a28','#7a1a14','#fffbe0']
# ── 소 ──
OX=('#120a06','#6a3a14')
c=C(*OX,26,26,32)
for k in range(13):
    a=-2.95+k*.235;r0=10+k%2*3;r1=r0+4+k%3*3;c.line(26+math.cos(a)*r0,25+math.sin(a)*r0,26+math.cos(a)*r1,25+math.sin(a)*r1,FIRE[k%3],1+(k%4==0))
c.disc(26,46,15,'#1a0c06',2.5);c.put(H('anvil'),14,24);c.line(19,27,33,27,'#ff9a30',2);c.line(20,26,32,26,'#fff6c0');outl(c,ham,33,15,.95,.62,IRON);c.spark(25,25,6,'#ffffff','#ffc040');c.out('대장간')
c=C('#0a0a14','#4a5c84',26,40,38);[c.line(x,3,x,3+l,'#8aa0c8') for x,l in((6,20),(11,11),(16,16),(36,16),(41,11),(46,20))]
c.line(4,46,47,46,'#d8b890');c.line(4,48,47,48,'#4a3018',4);outl(c,ham,26,30,math.pi,1.1,IRON)
for s_ in(-1,1):
    for k,(dx,dy) in enumerate(((21,2),(20,7),(17,3))):c.line(26+s_*15,45,26+s_*dx,45-dy,['#fff0c8','#ffb050','#d8b890'][k],1+(k==0))
c.out('하늘 망치')
c=C('#1a0e02','#8a5e14',24,20,34);[c.line(21+math.cos(a)*18,18+math.sin(a)*18,21+math.cos(a)*36,18+math.sin(a)*36,'#c8901c') for a in [k*math.tau/14+.1 for k in range(14)]]
outl(c,ham,24,24,-.62,1.22,GOLD);[c.spark(x,y,r,'#ffffff','#ffe070') for x,y,r in((10,13,4),(41,12,5),(12,41,3))];c.out('황금 망치')
c=C(*OX,26,28,30);
for r,col,w in((22,'#c87a2a',3),(19,'#ffd890',2)):c.arc(26,29,r,.3,3.0,col,w,r*.62,1);c.arc(26,29,r,3.5,6.1,col,w,r*.62,1)
ox=F('5_w',2);c.put(ox,26-ox.width/2,4);c.arc(26,31,22,.5,2.7,'#ffffff',2,14,1);c.out('망치 돌리기')
c=C('#4a2e18','#8a6240',26,26,34);[c.dot(R.uniform(3,48),R.uniform(3,48),R.choice(['#6a4628','#a07850','#5a3a20']),R.choice((1,2,2))) for _ in range(90)]
U=[(3,25),(9,22),(13,25),(19,18),(23,21),(26,14),(30,21),(34,17),(39,24),(43,21),(49,25)];D=[(49,27),(43,28),(39,32),(33,29),(30,37),(26,32),(22,38),(18,30),(13,33),(9,28),(3,28)]
sh=lambda P,k:[(x,26+(y-26)*k) for x,y in P];c.poly([(x,y+2) for x,y in sh(U,1.3)+sh(D,1.35)],'#c89a68');c.poly(sh(U+D,1.25),'#2a1408');c.poly(sh(U+D,.98),'#0a0402');c.poly(sh(U+D,.5),'#c8320f');c.poly(sh(U+D,.26),'#ffb040')
for a,b in(((26,12),(24,4)),((19,17),(14,9)),((34,16),(40,8)),((22,39),(18,47)),((30,38),(35,47)),((39,33),(45,40)),((13,34),(7,41))):
    m_=((a[0]+b[0])/2+2,(a[1]+b[1])/2);c.line(*a,*m_,'#1a0a04',2);c.line(*m_,*b,'#1a0a04')
for x,y,q in((9,13,4),(44,15,4),(31,6,3),(8,46,3),(43,45,4),(26,45,3)):c.poly([(x-q,y+q),(x-q+1,y-q+1),(x+1,y-q),(x+q,y),(x+q-1,y+q)],'#a88460','#1c1010');c.line(x-q+2,y-q+2,x+1,y-q+1,'#e8c8a0')
c.out('지진')
# ── 뱀 ──
SN=('#060a0a','#1c4a2c')
c=C(*SN,26,30,30)
for rx,ry,y,col in((22,12,34,'#0c2a10'),(20,10.5,33,'#2a7a1e'),(17,8.5,32,'#4ab82a'),(12,5.5,31,'#8ae83a')):c.disc(26,y,rx,col,ry)
for x,y,r in((15,32,4),(33,28,5),(25,36,3),(38,36,2.5),(21,26,2.5)):c.disc(x,y,r,'#1c5a14');c.disc(x,y,r-1,'#b8f860');c.dot(x-r*.4,y-r*.4,'#ffffff',2 if r>3 else 1)
for x,y,r in((14,14,2.5),(24,9,1.6),(36,15,3),(30,19,1.6),(42,8,1.6)):c.disc(x,y,r,'#8ae83a');c.dot(x-1,y-1,'#f0ffd0')
c.out('독 늪')
SK=['..#######..','.#########.','###########','###########','#...###...#','#...###...#','#####.#####','.###...###.','..#######..','..#.#.#.#..','..#######..','...#####...']
def skull(c,x,y,s,body,sh,eye):
    for j,r in enumerate(SK):
        for i,ch in enumerate(r):
            if ch=='#':
                for d in((-1,0),(1,0),(0,-1),(0,1)):c.dot(x+i*s+d[0],y+j*s+d[1],'#08100a',s)
    for j,r in enumerate(SK):
        for i,ch in enumerate(r):
            if ch=='#':c.dot(x+i*s,y+j*s,sh if i>8 or j>9 else body,s)
            elif 3<j<6 and 0<i<10:c.dot(x+i*s,y+j*s,eye,s)
c=C('#0a0612','#4a2260',26,24,30);[c.disc(26+math.cos(a)*17,25+math.sin(a)*15,4+k%3,['#3a1a50','#54307a','#2a5a24'][k%3]) for k,a in enumerate([i*.63 for i in range(10)])];skull(c,10,11,3,'#c8f08a','#7ab84a','#a020c0');c.dots(16,['#a0f050','#c060f0','#5a9a30'],4,4,47,47);c.out('전염병')
c=C(*SN,26,26,30)
def snake(c,P,W,o,b,l,belly):
    n=len(P)
    for k,(x,y) in enumerate(P):c.disc(x,y,W(k/n)+1.3,o)
    for k,(x,y) in enumerate(P):
        w=W(k/n);c.disc(x,y,w,b);c.disc(x-w*.25,y-w*.35,w*.55,l)
        if k%7<3 and w>2:c.dot(x+w*.3,y+w*.2,belly,2)
for ry0,yy,rx in((7,40,20),(6,31,16),(5,23,12)):
    P=[(26+math.cos(a/40*math.tau+1.57)*rx,yy+math.sin(a/40*math.tau+1.57)*ry0) for a in range(41)];P=sorted(P[:-1],key=lambda q:q[1])
    snake(c,P,lambda v:3.6,'#04140a','#2a8a3c','#6ad86a','#d8e87a')
snake(c,[(26+math.sin(k/14*3)*4,21-k*.75) for k in range(15)],lambda v:3.8,'#04140a','#2a8a3c','#6ad86a','#d8e87a');c.disc(29,10,6.5,'#04140a',5);c.disc(29,10,5.4,'#3aa84a',4);c.dot(31,8,'#ffee40',2);c.dot(32,8,'#200808',1);c.line(34,12,39,13,'#ff3a4a');c.dot(40,12,'#ff3a4a');c.dot(40,14,'#ff3a4a');c.out('똬리')
c=C('#060a0a','#1e5a40',26,24,32);c.put(H('medusa').crop((64,0,128,64)),-6,-2);[c.disc(x,24,3.5,'#c8ff4a') or c.disc(x,24,1.8,'#ffffff') for x in()];c.out('석화')
c=C('#040208','#4a1a6a',26,22,30)
hood=[(26,5),(33,7),(41,15),(43,24),(37,33),(32,37),(34,48),(18,48),(20,37),(15,33),(9,24),(11,15),(19,7)];c.poly([(26+(x-26)*1.1,26+(y-26)*1.08) for x,y in hood],'#a040e0');c.poly(hood,'#160a24');[c.line(26+s_*7,16,26+s_*13,20,'#3a1c5a',2) or c.line(26+s_*8,24,26+s_*11,30,'#3a1c5a',2) for s_ in(-1,1)]
for s_ in(-1,1):c.line(26+s_*3,17,26+s_*8,14,'#ff40ff',2);c.line(26+s_*4,17,26+s_*7,15,'#ffffff')
[c.line(21,y,31,y,'#2c1444') for y in(34,38,42,46)];c.poly([(21,23),(31,23),(29,29),(23,29)],'#50103a');c.line(22,23,23,27,'#ffffff',1);c.line(30,23,29,27,'#ffffff',1);c.line(26,28,26,34,'#ff3a6a');c.dot(25,35,'#ff3a6a');c.dot(27,35,'#ff3a6a');c.dots(12,['#a040e0','#e090ff'],4,4,47,47);c.out('그림자 뱀')
# ── 말 ── 벤 줄의 수가 곧 이름
HO=('#0a0204','#5a0a14')
def hs(n,L,W,name,bg=HO):
    c=C(*bg,26,26,32)
    for q in L:c.slash(*q,W)
    c.dots(16,['#ff2430','#a00c18','#ffb0a0']);
    if n!=2:pass
    c.out(name)
hs(1,[(3,38,49,14)],7,'일섬');hs(2,[(6,7,45,45),(45,7,6,45)],6,'이섬');hs(3,[(5,20,30,5),(8,38,44,15),(22,47,48,31)],5,'삼섬')
hs(4,[(26,3,26,49),(3,26,49,26),(8,8,44,44),(44,8,8,44)],4.4,'사섬')
c=C('#050104','#2a0610',26,26,34);P5=[(26+math.cos(-math.pi/2+k*math.tau/5)*25,27+math.sin(-math.pi/2+k*math.tau/5)*25) for k in range(5)]
for a,b in((0,2),(2,4),(4,1),(1,3),(3,0)):c.slash(*P5[a],*P5[b],3.6)
c.dots(18,['#ff2430','#ffb0a0']);c.out('오섬')
# ── 원숭이 ──
MO=('#100a04','#6a4a14')
c=C(*MO);m=F('9_0',0);[c.put(m,x,y,.75,('#ffb040',.72)) for x,y in((-8,3),(20,3))];c.put(m,6,5);c.dots(12,['#ffd870','#ffffff'],4,4,47,14);c.out('분신술')
c=C(*MO,30,16,32);
for r,w,col in((22,5,'#a86a14'),(21,4,'#ffc040'),(20,2,'#fffbe0')):c.arc(22,27,r,1.4,-1.0,col,w,None,1)
m=F('9_u',4);c.put(m,26-m.width/2-3,49-m.height+1);c.spark(35,9,8,'#ffffff','#ffd040');[c.line(x,48,x,40-k*3,'#ffd870') for k,x in enumerate((7,11,42,46))];c.out('어퍼컷')
c=C('#140604','#8a2a10');fi=H('fist')
for k in range(15):
    y=6+(k*17%40);x=5+(k*23%26);c.line(3,y+3,x,y+3,'#ff9a3a' if k%2 else '#ffd890');c.put(fi,x,y)
for x,y,r in((40,14,6),(37,34,8),(43,44,4)):c.spark(x,y,r,'#ffffff','#ffc040')
c.out('연타')
c=C('#14040a','#7a1424',38,16,34);m=F('9_v',6);c.put(m,2,49-m.height-1);
for r in(9,6):c.arc(39,20,r,0,math.tau,'#ff3a3a')
[c.line(39+dx*4,20+dy*4,39+dx*12,20+dy*12,'#ff6a5a') for dx,dy in((1,0),(-1,0),(0,1),(0,-1))];c.spark(39,20,5,'#ffffff','#ffd040');c.out('급소타격')
c=C(*MO,40,26,34);m=F('9_h',3);[c.arc(28,24,r,-.75,.75,col,w,None,1) for r,col,w in((20,'#ffffff',3),(15,'#ffd870',2),(10,'#ffb040',2))];c.put(m,-7,3);[c.line(3,y,3+l,y,'#ffd890') for y,l in((9,7),(15,4),(46,9))];c.out('밀어차기')
# ── 닭 ──
RO=('#140402','#7a2008')
c=C(*RO,26,40,36);[flame(c,x,34,h,w,x) for x,h,w in((10,14,8),(42,16,8),(18,20,9),(34,22,9),(26,28,11))]
for rx,ry,y,col in((23,8,41,'#5a0c04'),(22,7,41,'#d83a0c'),(18,5,41,'#ff8a1e'),(11,3,41,'#ffe070')):c.disc(26,y,rx,col,ry)
[c.disc(x,y,2.6,'#3a1008',1.6) or c.dot(x-1,y-1,'#7a2a14',2) for x,y in((13,42),(38,40),(30,45))];c.dots(12,FIRE,5,4,47,20);c.out('용암')
def fan(c,cx,cy,r,a0,a1):
    n=9
    for k in range(400):
        a=a0+(a1-a0)*k/399;seg=(k*n//400);fr=(k*n/400)%1
        for q in range(int(r*.24),int(r)+1):
            v=q/r;col='#7a1208' if fr<.12 else ('#ffc038' if v>.9 else '#e8471a' if fr<.55 else '#b82a10')
            if .62<v<.7:col='#ffd860'
            c.dot(cx+math.cos(a)*q,cy+math.sin(a)*q,col)
    for k in range(n+1):a=a0+(a1-a0)*k/n;c.line(cx,cy,cx+math.cos(a)*r*.55,cy+math.sin(a)*r*.55,'#5a2a10')
    c.arc(cx,cy,r+1,a0,a1,'#2a0804');c.disc(cx,cy,2.2,'#ffd860')
c=C(*RO,26,30,34);[flame(c,x,y,h,w,x) for x,y,h,w in((8,24,14,7),(18,15,11,7),(34,15,11,7),(44,24,14,7),(26,13,9,6))];fan(c,26,42,28,-2.75,-.39);c.dots(8,FIRE,5,40,47,48);c.out('불부채')
bu=Image.open('/home/claude/suhosin-defense/art/burn_src.gif' if not os.path.exists('art/burn_src.gif') else 'art/burn_src.gif').convert('RGBA');b=bu.getbbox();bu=bu.crop(b)
c=C(*RO,26,32,34);[c.put(bu,x,y) for x,y in((3,6),(22,6),(12,12))]
for y,l in((42,20),(46,14)):c.arc(26,y-7,l,.35,2.8,'#fff2d8',2,7,1)
for s_ in(-1,1):c.arc(26+s_*17,40,5,0 if s_>0 else math.pi*.5,math.pi*.5 if s_>0 else math.pi,'#fff2d8')
c.dots(12,FIRE,6,4,46,14);c.out('화상 부채질')
c=C(*RO,26,24,34);c.put(H('phoenix').crop((0,0,116,92)),-32.5,-6);c.dots(8,FIRE,4,38,47,48);c.out('봉황')
c=C('#0c0408','#7a2a0a',18,34,36);c.put(H('meteor').crop((0,0,72,72)),1,-20);c.out('메테오')
# ── 개 ──
DO=('#080a08','#3a4a2a')
c=C(*DO,34,26,34);m=F('11_m',0);c.put(m,-5,5);[c.line(37+k%3,y,48,y+(y-26)*.35,'#ffd860' if k%2 else '#fff4c0') for k,y in enumerate((12,16,20,24,28,33,38,43))];c.spark(40,25,8,'#ffffff','#ffb040');[c.dot(8+k*5,44+(k%2)*2,'#d8a040',2) for k in range(6)];c.out('난사')
c=C(*DO,18,36,34)
for k in range(11):
    a=-1.45+k*.13;r=30+k%3*5;c.line(14+math.cos(a)*14,40+math.sin(a)*14,14+math.cos(a)*r,40+math.sin(a)*r,'#a86a1c');c.dot(14+math.cos(a)*r,40+math.sin(a)*r-1,'#fff4c0',2)
def shell(c,x,y):
    c.poly([(x,y),(x+10,y),(x+10,y+19),(x,y+19)],'#c8281c','#1a0604');c.line(x+2,y+2,x+2,y+12,'#ff7a5a',2);[c.line(x+1,y+j,x+9,y+j,'#8a1810') for j in(4,8)];c.poly([(x-1,y+13),(x+11,y+13),(x+11,y+20),(x-1,y+20)],'#d8a040','#1a0604');c.line(x+1,y+15,x+1,y+18,'#fff0a0',2)
shell(c,7,25);shell(c,21,27);c.spark(16,20,5,'#ffffff','#ffc040');c.out('샷건')
c=C(*DO,24,28,34);[c.arc(25,30,r,-2.6+k*.3,-.6+k*.2,'#5a6a3a') for k,r in enumerate((21,24))]
c.disc(25,31,13.5,'#0c1408',15.5);c.disc(25,31,12,'#3a6a2a',14);c.disc(22,27,7.5,'#5a9a3a',9)
for j in(22,28,34,40):c.line(13,j,37,j,'#1c3a14')
for i in(18,25,32):c.line(i,18,i,44,'#1c3a14')
c.disc(20,24,1.8,'#a8e07a');c.poly([(20,11),(30,11),(30,18),(20,18)],'#8a92a0','#14181c');c.line(29,11,40,15,'#c8d0dc',3);c.line(40,15,42,27,'#c8d0dc',2);c.arc(15,12,4.5,0,math.tau,'#ffd860',2);c.out('수류탄')
c=C('#1a2028','#c8e0ff',26,26,34)
for k in range(24):a=k/24*math.tau;r=24 if k%2 else 15;c.line(26,26,26+math.cos(a)*r,26+math.sin(a)*r,'#ffffff' if k%2 else '#fff4c0',2 if k%6==1 else 1)
c.disc(26,26,11,'#fffbe0');c.disc(26,26,8,'#ffffff');fl=H('flash');c.put(fl,26-fl.width/2,18);c.out('섬광탄')
c=C('#040606','#0c1410');c.disc(26,26,20,'#1c2a30');c.disc(26,26,18,'#5a7c8c');c.disc(24,23,11,'#7a9cac')
g=F('20_0',0);t=Image.new('RGBA',(N,N));t.paste(g,(11,12));q=t.load()
for y in range(N):
    for x in range(N):
        if math.hypot(x-26,y-26)>18:q[x,y]=(0,0,0,0)
c.im.alpha_composite(t)
c.arc(26,26,19.5,0,math.tau,'#0a0c0e',3);c.arc(26,26,17.5,0,math.tau,'#8a98a0')
[c.line(26+dx*5,26+dy*5,26+dx*17,26+dy*17,'#ff3a2a') for dx,dy in((1,0),(-1,0),(0,1),(0,-1))];[c.dot(26+dx*r-1*(dy!=0),26+dy*r-1*(dx!=0),'#ff3a2a',2) for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) for r in(9,13)];c.dot(25,25,'#ffffff',2);c.out('저격')
# ── 돼지 ──
PI=('#100604','#6a2414')
def axe(c,x,y,a,s=1):
    """양날 도끼: 점마다 돌려서 그린다"""
    ca,sa=math.cos(a),math.sin(a)
    for j in range(-22,23):
        for i in range(-22,23):
            u=(i*ca+j*sa)/s;v=(-i*sa+j*ca)/s;col=None
            if abs(u)<=1.6 and -15<=v<=17:col='#8a5a30' if u<.5 else '#5a3418'
            w=abs(u);hh=3+w*.62
            if 1.5<w<=13 and abs(v+8)<=hh and w<=13-abs(v+8)**2*.05:col='#f4f8ff' if w>10.5-abs(v+8)**2*.05 else '#a8b4c4' if u<0 else '#7a8698'
            if col:c.dot(x+i,y+j,col)
c=C(*PI,30,22,34);P=[(5,45),(14,20),(24,44),(34,14)]
for k in range(3):
    (x0,y0),(x1,y1)=P[k],P[k+1]
    for q in range(16):v=q/15;c.dot(x0+(x1-x0)*v,y0+(y1-y0)*v-math.sin(math.pi*v)*5,'#ffd890' if q%2 else '#c86a2a',2)
c.spark(14,20,4,'#ffffff','#ffc040');c.spark(24,44,4,'#ffffff','#ffc040');outl(c,axe,33,22,.6,.95);c.arc(33,20,17,-1.9,-.3,'#ffffff',2,None,1);c.out('도끼 튕기기')
c=C(*PI,34,28,34);[c.line(3,y,3+l,y,col,w) for y,l,col,w in((10,16,'#ffb070',1),(17,10,'#ff7a3a',2),(25,14,'#ffd8b0',1),(33,9,'#ff7a3a',2),(39,13,'#ffb070',1))];m=F('12_s',5);c.put(m,50-m.width,46-m.height);[c.disc(x,y,r,'#c8a080') or c.disc(x-1,y-1,r*.6,'#f0d8b8') for x,y,r in((8,45,4),(15,46,3),(3,42,3),(21,47,2))];c.out('멧돼지 돌진')
c=C(*PI,26,26,32)
for k in range(6):
    x,y=6+k*6.1,45-k*6.1
    if k%2==0:
        for r,col in((5.2,'#10141a'),(4.2,'#a8b4c4')):c.arc(x,y,r,0,math.tau,col,2)
        c.arc(x,y,4.4,-2.6,-1.2,'#f4f8ff')
    else:c.line(x-3,y+3,x+3,y-3,'#10141a',5);c.line(x-3,y+3,x+3,y-3,'#7a8698',3);c.line(x-3,y+2,x+2,y-3,'#dce4f0')
for w,col in((6,'#10141a'),(4,'#a8b4c4'),(1,'#ffffff')):c.arc(38,20,8.5,-2.4,2.0,col,w)
c.poly([(29,25),(37,24),(34,32)],'#dce4f0','#10141a');c.out('쇠사슬')
c=C('#0a0a10','#4a4a64',26,22,34)
sh=[(26,5),(44,10),(44,27),(37,39),(26,47),(15,39),(8,27),(8,10)];c.poly([(26+(x-26)*1.09,26+(y-26)*1.06) for x,y in sh],'#0c0e14');c.poly(sh,'#8a94a8');c.poly([(26,5),(26,47),(15,39),(8,27),(8,10)],'#b8c2d4');c.poly([(26,11),(39,14),(39,26),(33,35),(26,41),(19,35),(13,26),(13,14)],'#5a2a1c','#2a100a');c.poly([(26,11),(26,41),(19,35),(13,26),(13,14)],'#7a3a26')
[c.disc(x,y,1.5,'#f4f8ff') for x,y in((11,13),(41,13),(11,26),(41,26),(26,8),(26,44))]
pg=Image.open('hub/pf/11.png').convert('RGBA') if 0 else None
for s_ in(-1,1):c.arc(26+s_*5,27,5,.2 if s_>0 else math.pi-.2,1.9 if s_<0 else math.pi-1.9,'#fff4d8',2)
c.disc(26,24,6.5,'#d8906a',4.5);c.dot(22,23,'#5a2418',2);c.dot(28,23,'#5a2418',2)
for s_ in(-1,1):c.line(26+s_*6,27,26+s_*10,20,'#fffbe8',2)
c.line(12,10,8,20,'#ffffff');c.out('철벽')
c=C(*PI,26,40,36);[c.line(26+math.cos(a)*18,44+math.sin(a)*8,26+math.cos(a)*30,44+math.sin(a)*(24+k%2*10),'#c87a4a' if k%2 else '#ffb070') for k,a in enumerate([-2.9+i*.29 for i in range(10)])];m=F('12_ri',3);c.put(m,26-m.width/2,47-m.height);c.line(4,47,47,47,'#3a1a0e',3);[c.poly([(x-3,46),(x-1,46-h),(x+1,46-h+1),(x+3,46)],'#8a6a48','#1c1010') for x,h in((7,8),(13,5),(39,5),(45,9))];c.out('대지 강타')
S=Image.new('RGBA',(N*len(OUT),N))
for k,(n,i) in enumerate(OUT):S.paste(i,(k*N,0))
S.save('hub/rest_cards.png');print(len(OUT),','.join(n for n,_ in OUT))
