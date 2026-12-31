"""스킬 카드 35장 (소·뱀·말·원숭이·닭·개·돼지) → hub/rest_cards.png. 기존 호랑이·토끼·쥐 카드처럼 붓결·음영·빛으로 그림 (tools/paint.py).
사용자 그림(메두사·봉황·운석·캐릭터·불)은 크기 그대로 얹는다"""
import os,sys,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
from paint import *
H=lambda f:Image.open(f'hub/{f}.png').convert('RGBA');F=lambda k,i:Image.open(f'art/frames/{k}/{i}.png').convert('RGBA')
OUT=[];ONLY=sys.argv[1:]
def card(n):
    def d(f):
        OUT.append((n,f()));return f
    return d
pi=math.pi;cs_=lambda a,r,x=26,y=26,ry=None:(x+math.cos(a)*r,y+math.sin(a)*(ry or r))
FIRE=('#3a0602','#a01c06','#f0500c','#ff9a20','#ffe070','#fffbe0');EMB=('#5a0c02','#d8380a','#ff8a1e','#ffd860','#fffbe0');IRON=('#05070c','#141a28','#303a50','#66748e','#b4c4dc','#ffffff');GOLD=('#2a1002','#6a3a04','#b87410','#f0b030','#ffe890')
WOOD=('#1a0a04','#4a2610','#8a5226','#d09050');RED=('#30040a','#8a0c18','#e81c28','#ff6a60','#ffffff','#ffffff');AIR=('#4a3018','#a87838','#f0c878','#ffffff');EM=['#ffe070','#ff9a20','#f0500c','#a01c06']
up=lambda t:max(0,math.sin(pi*min(1,.12+t*.88)))**.7*(1-t*.55)
def flames(L,xs,base,sc=1,cs=FIRE,seed=0):
    for k,(x,h,w,b) in enumerate(xs):L.brush([(x,base),(x+b*.5,base-h*.35),(x-b*.35,base-h*.7),(x+b*.7,base-h)],w,cs,fray=.35,prof=up,wob=.5,core=.1)
def hammer(L,x,y,a,s,H_,band,rune=None,grip=WOOD):
    r=lambda u,v:(x+(u*math.cos(a)-v*math.sin(a))*s,y+(u*math.sin(a)+v*math.cos(a))*s);P=lambda Q:L.poly([r(*q) for q in Q])
    L.solid(P([(-1.9,0),(1.9,0),(2.1,25),(-2.1,25)]),grip,bevel=1.6*s,rim='#0a0402');[L.solid(P([(-2.4,v),(2.4,v),(2.4,v+2),(-2.4,v+2)]),band,bevel=.8*s,shadow=0) for v in(6,14,23)]
    L.solid(P([(-15,-12.5),(15,-12.5),(16,-10.5),(16,-.5),(15,1.5),(-15,1.5),(-16,-.5),(-16,-10.5)]),H_,bevel=3*s,rim='#0a0402',spec=.55,tex=.08)
    for u in(-11.5,9):L.solid(P([(u,-13.4),(u+2.6,-13.4),(u+2.6,2.4),(u,2.4)]),band,bevel=1*s,shadow=.3,spec=.7)
    if rune:
        if H_ is IRON:L.glow(x,y-(-5.5*s if abs(a)>2 else 5.5*s),11*s,'#ff6a10',.45)
        for Q in([(-5,-9),(-5,-2.4)],[(-5,-5.7),(0,-8.8),(5,-5.7)],[(5,-9),(5,-2.4)],[(-2.4,-3.2),(2.4,-3.2)]):L.brush([r(*q) for q in Q],1.9*s,rune,fray=0,prof=lambda t:1,n=6,wob=0)
# ───── 소: 달군 쇠의 주황 ─────
OX=('#0c0503','#7a3a10')
@card('대장간')
def _():
    c=Card(*OX,26,26,32,11);L=c.L;L.glow(26,26,22,'#ff7a1e',.55)
    for k in range(15):a=-3.02+k*.205;q=L.r.uniform(15,25);L.brush([cs_(a,5,26,27),cs_(a+.05,q*.6,26,27),cs_(a+.12*(1 if a>-1.57 else -1),q,26,28)],L.r.uniform(1,2.6),EMB,fray=.2,head=-.3)
    A=[(10,31),(41,30),(45,32),(38,37),(33,38),(32,42),(38,46),(38,49),(14,49),(14,46),(20,42),(19,38),(13,36)];L.solid(L.poly(A),IRON,bevel=2.6,rim='#060404',spec=.5,tex=.1)
    L.solid(L.poly([(8,28.5),(38,26.5),(44,28),(38,30),(8,31)]),('#a01c06','#ff7a1a','#ffd860','#fffbe0'),bevel=1.4,shadow=0,spec=.8,amb=.5);L.glow(27,28,13,'#ffb040',.6,7)
    c.flush();L=c.L;hammer(L,32,15,.72,.62,IRON,('#2a1a08','#8a6020','#e0a840'),('#ff8a1e','#fff0a0'));c.flush();L=c.L
    for a in(0,1.57,3.14,4.71,.8,2.36,3.93,5.5):L.brush([(25,26),cs_(a,9 if a%1.57<.1 else 5,25,26)],2.2,('#ffb040','#ffffff'),fray=0,prof=lambda t:1-t)
    c.debris(24,EM,26,26,12,24,.35,-3.14,0);return c.done()
@card('하늘 망치')
def _():
    c=Card('#04060e','#34507e',26,34,36,12);L=c.L
    for x in(7,12,17,21,31,35,40,45):L.brush([(x,-2),(x+L.r.uniform(-.6,.6),12),(x,L.r.uniform(20,32))],L.r.uniform(1.5,3.4),('#0c1a34','#2c5a9a','#8ac4ff','#ffffff'),fray=.4,prof=lambda t:.3+t*.7,head=.3)
    L.glow(26,44,24,'#ffb060',.55,10);hammer(L,26,24,pi,1.12,IRON,('#0c1018','#4a566a','#a8b8d0'),('#f0500c','#ffb040','#fff4c0'));c.flush();L=c.L
    for s in(-1,1):
        for k in range(6):a=-.12-k*.2;L.brush([(26+s*13,42),(26+s*(13+math.cos(a)*7),42+math.sin(a)*6),(26+s*(13+math.cos(a)*(15-k)),43+math.sin(a)*(13-k))],3-k*.25,('#6a3a14','#e08a3a','#ffe0a0','#ffffff'),fray=.3,head=-.3)
    L.brush([(3,44),(26,46.5),(49,44)],4,('#6a3a14','#f0a050','#fff4d0'),fray=.1);[L.rock(x,y,r) for x,y,r in((8,46,3),(44,46,3.4),(16,48,2.4),(36,48,2.2))];c.debris(14,['#d8b890','#ffb050','#ffe0a0'],26,42,14,24,.4,-3.0,-.1);return c.done()
@card('황금 망치')
def _():
    c=Card('#120802','#a8700c',24,20,36,13);L=c.L
    for k in range(18):a=k*.349+.1;L.brush([cs_(a,8,24,20),cs_(a,L.r.uniform(24,38),24,20)],L.r.uniform(1,3),('#6a3c04','#d8901c','#ffe070'),fray=.3,al=.55)
    L.brush(arcp(24,22,23,-.35,1.75),6,GOLD,fray=.4,head=.2);L.brush(arcp(24,22,18.5,-.1,1.5),2.5,('#8a5208','#ffe070','#ffffff'),fray=.4)
    hammer(L,21,23,-.7,1.2,GOLD,('#3a1402','#a05810','#ffd870'),('#7a3a04','#5a2404'),('#2a0406','#8a1418','#e03a30','#ff9a80'));c.flush();L=c.L
    for x,y,r in((12,10,7),(39,12,5),(41,33,4)):
        for a in(0,1.57,3.14,4.71):L.brush([(x,y),cs_(a,r,x,y)],2,('#ffe070','#ffffff'),fray=0,prof=lambda t:1-t)
    c.debris(18,['#fffbe0','#ffe070','#f0a020'],26,28,14,25);return c.done()
@card('망치 돌리기')
def _():
    c=Card(*OX,26,28,32,14);L=c.L
    for r,w,a in((23,6,3.3),(18.5,4,3.6),(21,2,3.0)):L.brush(arcp(26,29,r,a,a+2.9,r*.62),w,('#4a1604','#c8560c','#ffb040','#fff4c0'),fray=.4,head=.25)
    ox=F('5_w',2);c.sprite(ox,26-ox.width/2,4);L=c.L
    for r,w,a,cs in((23,7,.15,('#4a1604','#e0680c','#ffc050','#fffbe0','#ffffff')),(18,3,.5,('#c8560c','#ffd070','#ffffff')),(25,2,.8,('#8a3208','#ff9a30'))):L.brush(arcp(26,31,r,a,a+2.6,r*.56),w,cs,fray=.45,head=-.2)
    c.debris(20,EM,26,32,18,25);return c.done()
@card('지진')
def _():
    c=Card('#0a0402','#6a2c0c',26,24,34,15);L=c.L;L.glow(26,28,24,'#ff5a10',.8,18)
    for k in range(11):x=8+k*3.6;h=24-abs(26-x)*.7;L.brush([(26+(x-26)*.75,32),(x,32-h*.5),(26+(x-26)*1.25,32-h)],L.r.uniform(2,4.4),('#5a0c02','#f0500c','#ffb040','#fff4c0'),fray=.4,prof=lambda t:1-t*.8,head=-.35)
    G=('#1a0e08','#4e3420','#8e6a46','#dcb888')
    L.solid(L.poly([(1,30),(9,24),(16,27),(21,33),(17,40),(12,52),(1,52)]),G,bevel=4,tex=.16,rim='#0a0402');L.solid(L.poly([(51,29),(44,23),(36,27),(31,34),(35,41),(41,52),(51,52)]),G,bevel=4,tex=.16,rim='#0a0402')
    L.solid(L.poly([(14,52),(19,43),(24,39),(27,41),(33,42),(39,52)]),G,bevel=3,tex=.16,rim='#0a0402')
    for P in([(26,34),(21,38),(17,43),(13,51)],[(27,34),(32,39),(36,44),(40,51)]):L.brush(P,4.5,('#a01c06','#ff7a1a','#ffe070','#ffffff'),fray=.05,prof=lambda t:1-t*.5)
    for P in([(6,33),(10,37),(8,43)],[(45,32),(41,37),(44,44)],[(26,44),(28,48)]):L.brush(P,1.4,('#140804','#2a140a'),fray=0,wob=.8)
    [L.rock(x,y,r) for x,y,r in((12,14,4.2),(39,12,5),(27,9,3),(20,20,2.6),(33,21,2.4),(6,20,2.2),(46,20,2.4))];c.debris(20,EM+['#d8b890'],26,22,10,23,.3,-3.1,0);return c.done()
# ───── 뱀: 독의 초록·보라 ─────
SN=('#030806','#14502c');TOX=('#04200c','#0e6a24','#3ac83a','#a8f850','#f8ffd0')
@card('독 늪')
def _():
    c=Card(*SN,26,32,34,21);L=c.L;L.glow(26,34,24,'#3ae040',.35,16)
    FU=('#031208','#0c3a1a','#1c6a30','#4aa84a');[L.puff(x,y,q,FU,6) for x,y,q in((8,20,6),(17,11,7),(28,15,7),(38,9,7),(46,19,6),(27,5,5))]
    L.solid(L.ell(26,36,23,11.5),('#021408','#0a4a1a','#1c8a2c'),bevel=3,tex=.05,rim='#010a04')
    for r,a,w in((21,.2,4),(21,2.3,4),(21,4.3,4),(14.5,1,3.6),(14.5,3.1,3.6),(14.5,5.2,3.6),(8,0,3),(8,3,3)):L.brush(arcp(26,36,r,a,a+1.75,r*.47),w,TOX,fray=.35,head=.2)
    L.glow(26,36,7,'#e8ff90',.7,4)
    for x,y,r in((15,33,3.6),(35,31,4.4),(28,41,3),(41,37,2.4),(20,26,2.2),(33,21,3),(14,17,2.2),(41,15,2.6),(23,10,1.8)):
        L.solid(L.ell(x,y,r),('#0e5a1c','#3ac83a','#b8ff70'),bevel=r,spec=1,shadow=.3,amb=.4)
    c.debris(16,['#a8f850','#3ac83a','#f8ffd0'],26,24,10,24,.2,-3.1,0);return c.done()
@card('전염병')
def _():
    c=Card('#060310','#4a1c6a',26,24,34,22);L=c.L
    for k in range(13):a=-3.3+k*.29;b=.5*(1 if k%2 else -1);L.brush([cs_(a,9,26,27),cs_(a+b*.35,17,26,25),cs_(a-b*.3,27,26,23)],L.r.uniform(4,7),('#14062a','#4a1c80','#a04ad8','#e0a0ff'),fray=.5,prof=lambda t:(1-t)**.5,wob=1.2)
    B=('#1a2a10','#5a7a34','#a8cc6a','#f0ffc8');m=L.ell(26,22,14.5,13)|L.poly([(16,28),(36,28),(34,37),(32,39),(20,39),(18,37)]);L.solid(m,B,bevel=6,tex=.1,rim='#0a0614',spec=.3)
    L.solid(L.poly([(18.5,40),(33.5,40),(32,46),(28,48),(24,48),(20,46)]),B,bevel=3,tex=.1,rim='#0a0614')
    for s in(-1,1):L.solid(L.ell(26+s*6.2,25,4.4,4.8,s*.3),('#060210','#14062a','#2a0c4a'),bevel=2,shadow=0,spec=0,light=(.5,.7));L.glow(26+s*6,25.5,4.4,'#d050ff',1,None,1.1);L.solid(L.ell(26+s*6,25.5,1.4),('#ff90ff','#ffffff'),bevel=1,shadow=0)
    L.solid(L.poly([(26,29),(28.2,33.5),(26,32.6),(23.8,33.5)]),('#060210','#14062a'),bevel=1,shadow=0,spec=0)
    for x in(20.5,24,28,31.5):L.brush([(x,35.5),(x,39)],1,('#1a2a10','#0a0614'),fray=0,prof=lambda t:1)
    L.brush([(18,39.4),(26,40.4),(34,39.4)],1.6,('#0a0614','#0a0614'),fray=0,prof=lambda t:1)
    L.brush([(33,11),(30,15),(32,18),(29,21)],1.2,('#1a2a10','#2a3a18'),fray=0);c.debris(26,['#c0f070','#e0a0ff','#a04ad8','#6a9a3a'],26,24,17,25);return c.done()
@card('똬리')
def _():
    c=Card(*SN,26,26,34,23);L=c.L;G=('#021008','#0c4a22','#26963a','#7ae070','#e8ffb0')
    def seg(P,w):
        m=L.tube(P,w);L.solid(m,G,bevel=(w if not callable(w) else 7)/2,rim='#010805',tex=.05,spec=.55);Q=spline(P,60)
        for k in range(2,len(Q)-2,4):
            x,y=Q[k];L.solid(L.poly([(x-1.6,y-1.5),(x,y-3),(x+1.6,y-1.5),(x,y)]),('#0a5a1c','#c8e840','#f8ffb0'),bevel=.8,shadow=0)
    for y,rx,ry,w in((42,20,5,8),(34.5,16.5,4.4,7.6),(27.5,12.5,3.6,7)):
        seg(arcp(26,y,rx,pi,2*pi,ry),w*.8);seg(arcp(26,y,rx,pi+.05,-.05,ry),w)
    m=L.tube([(33,25),(35,19),(28,16),(24,12)],lambda t:7-t*.6);L.solid(m,G,bevel=3.4,rim='#010805')
    L.solid(L.poly([(27,4),(20,4.5),(13,9),(12,12.5),(18,15.5),(26,16.5),(31,12),(31,7)]),G,bevel=4,rim='#010805',spec=.6);L.brush([(12.5,12.6),(19,13.4),(25,13)],1,('#021008','#021008'),fray=0)
    L.solid(L.ell(20,8.6,1.9),('#ffb000','#fff060','#ffffff'),bevel=1.4,shadow=0);L.brush([(20.4,7),(20,10.2)],.9,('#100400','#100400'),fray=0,n=3);L.glow(20,8.6,5,'#ffe040',.5)
    L.brush([(12,12),(8,13),(5,11)],1.2,('#c01020','#ff5060'),fray=0,prof=lambda t:1);L.brush([(8,13),(5,15.5)],1,('#c01020','#ff5060'),fray=0);c.debris(10,['#a8f850','#3ac83a'],26,24,18,25);return c.done()
@card('석화')
def _():
    c=Card('#030806','#1c6a4a',26,24,34,24);c.sprite(H('medusa').crop((64,0,128,64)),-6,-1);L=c.L
    for x in(20.5,31.5):
        x0=x;L.glow(x,24.5,8,'#d8ff50',.55);[L.brush([(x,24.5),cs_(a,q,x,24.5)],1.8,('#a8e020','#f8ffc0','#ffffff'),fray=0,prof=lambda t:1-t) for a,q in((0,7),(pi,7),(pi/2,3.5),(-pi/2,3.5))]
    c.flush();L=c.L;S_=('#1c2220','#5a6662','#a0aca6','#e8f0ea');[L.rock(x,y,r,S_) for x,y,r in((6,44,4.6),(13,48,3.6),(46,43,4.8),(39,48,3.6),(5,36,2.4),(47,34,2.4))]
    c.debris(14,['#a0aca6','#d8ff90','#5a6662'],26,30,18,25,.4);return c.done()
@card('그림자 뱀')
def _():
    c=Card('#020105','#4a1278',26,22,34,25);L=c.L;L.glow(26,20,22,'#8a30e0',.55)
    for k in range(12):x=5+k*3.9;b=4*(1 if k%2 else -1);L.brush([(x,50),(x+b,42),(x-b*.6,35),(x+b*.5,28-abs(26-x)*.3)],L.r.uniform(4,7),('#07020e','#2a0c4a','#6a28b0','#c080ff'),fray=.5,prof=lambda t:(1-t)**.6,wob=1)
    B=('#050209','#1a0a2e','#4a1e7a','#b070ff');L.solid(L.tube([(26,51),(23,43),(28,36),(26,28)],lambda t:11-t*1.5),B,bevel=4.5,rim='#a050ff',rimw=.4)
    L.solid(L.poly([(26,4),(33,6),(40,13),(43,22),(39,31),(33,36),(26,38),(19,36),(13,31),(9,22),(12,13),(19,6)]),B,bevel=6,rim='#b060ff',rimw=.6,spec=.25)
    for s in(-1,1):
        L.brush([(26+s*12,15),(26+s*14,23),(26+s*9,31)],2.6,('#1a0a2e','#7a3ac0','#d8a0ff'),fray=.2);L.brush([(26+s*9,14),(26+s*10.5,22),(26+s*7,30)],1.4,('#1a0a2e','#5a2a90'),fray=.2)
        L.glow(26+s*5.5,14.5,6.5,'#ff30d0',.9);L.solid(L.poly([(26+s*2.4,16.8),(26+s*8.8,11.8),(26+s*8,16.4),(26+s*4.4,18)]),('#ff40c0','#ffa0f0','#ffffff'),bevel=1.2,shadow=0,amb=.6)
    L.solid(L.poly([(20,22),(26,20.5),(32,22),(30.5,30),(26,33),(21.5,30)]),('#2a0212','#6a0a2a','#a01a3a'),bevel=2,shadow=0,rim='#050209',light=(.5,.7))
    for s in(-1,1):L.solid(L.poly([(26+s*5,21.6),(26+s*2.4,21.4),(26+s*3.4,28.6)]),('#c8b0e0','#ffffff','#ffffff'),bevel=1,shadow=.3)
    L.brush([(26,28),(26.6,33),(25.4,37),(23,40)],1.5,('#c01050','#ff5a90'),fray=0,prof=lambda t:1);L.brush([(25.4,37),(28.4,40)],1.2,('#c01050','#ff5a90'),fray=0);c.debris(18,['#b060ff','#ff70e0','#6a28b0'],26,24,18,25);return c.done()
# ───── 말: 핏빛 베기. 줄 수가 곧 이름 ─────
HO=('#080103','#6a0a16')
def cutb(L,P,w,fr=.42):L.brush(P,w*1.5,('#1a0206','#5a0810','#a01020'),fray=.6,al=.8,wob=.8);L.brush(P,w,RED,fray=fr,core=-.12)
RD=['#ff2a34','#ff8a80','#a01020','#ffffff']
def splash(L,x,y,n,r):
    for k in range(n):a=L.r.uniform(0,6.28);q=L.r.uniform(r*.5,r);L.brush([(x,y),cs_(a,q,x,y)],L.r.uniform(1,2.4),('#8a0c18','#ff3a40','#ffffff'),fray=.1,prof=lambda t:(1-t)*min(1,t*6+.2))
@card('일섬')
def _():
    c=Card(*HO,26,26,34,31);L=c.L;L.glow(26,26,20,'#ff2030',.35)
    for d,w in((-9,1.6),(-6,2.4),(7,2),(10,1.4)):L.brush([(4,41+d),(26,28+d*.7),(48,9+d*.5)],w,('#2a040a','#8a0c18','#e03040'),fray=.6)
    cutb(L,[(1,43),(16,35.5),(33,23),(51,6)],9);splash(L,33,23,9,9);c.debris(30,RD,28,25,8,24);return c.done()
@card('이섬')
def _():
    c=Card(*HO,26,26,34,32);L=c.L;L.glow(26,26,20,'#ff2030',.4);cutb(L,[(5,5),(20,17),(34,33),(48,48)],7);cutb(L,[(48,5),(34,17),(19,33),(4,48)],7.5);L.glow(26,25,10,'#ffd0c0',.8);splash(L,26.5,25,12,12);c.debris(28,RD,26,26,10,24);return c.done()
@card('삼섬')
def _():
    c=Card(*HO,26,26,34,33);L=c.L;P=[(4,14),(46,8),(8,33),(48,45)]
    for a,b in zip(P,P[1:]):m=((a[0]+b[0])/2,(a[1]+b[1])/2-2);cutb(L,[a,m,b],6,.3)
    for x,y in P[1:3]:L.glow(x,y,9,'#ff9a80',.8);splash(L,x,y,8,8)
    splash(L,45,43,7,6);c.debris(26,RD,26,26,10,24);return c.done()
@card('사섬')
def _():
    c=Card(*HO,26,26,34,34);L=c.L;L.glow(26,26,18,'#ff2030',.5)
    for k in range(4):a=k*pi/2+.35;L.brush(arcp(26+math.cos(a)*10,26+math.sin(a)*10,14.5,a-2.0,a+.75),7,RED,fray=.4,core=.45,head=-.15,prof=lambda t:max(0,math.sin(pi*t**.7))**.8);L.brush(arcp(26+math.cos(a)*9,26+math.sin(a)*9,18,a-1.7,a+.5),2,('#30040a','#b01424','#ff6a60'),fray=.6)
    L.glow(26,26,8,'#ffe0d8',.9);splash(L,26,26,9,9);c.debris(26,RD,26,26,16,25);return c.done()
@card('오섬')
def _():
    c=Card('#020001','#4a0612',26,27,32,35);L=c.L;P=[cs_(-pi/2+k*2*pi/5,24.5,26,27.5) for k in range(5)];L.glow(26,27,17,'#ff1828',.6)
    for a,b in((0,2),(2,4),(4,1),(1,3),(3,0)):
        d=lambda p,q,k:(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k);cutb(L,[d(P[a],P[b],-.08),d(P[a],P[b],.5),d(P[a],P[b],1.08)],4.8,.3)
    for p in P:L.glow(*p,5,'#ff8a80',.7)
    c.debris(34,RD,26,27,6,25,.3);return c.done()
# ───── 원숭이: 금빛 기 ─────
MO=('#0a0502','#7a4a0c');KI=('#3a1c02','#a8640c','#ffb428','#ffe890','#ffffff')
@card('분신술')
def _():
    c=Card(*MO,26,24,34,41);L=c.L;L.glow(26,20,20,'#c87a18',.3);m=F('9_0',0)
    for k in range(16):a=-3.1+k*.2;L.brush([cs_(a,14,26,34),cs_(a,L.r.uniform(26,38),26,34)],L.r.uniform(1.5,3.5),('#3a1c02','#b8740c','#ffd860'),fray=.4,al=.6)
    for x,y,k in((-17,0,.85),(29,0,.85)):c.sprite(m,x,y,.75,('#7a4208',k),'#ffb040')
    for x,y in((-7,3),(20,3)):c.sprite(m,x,y,1,('#d88a18',.6),'#ffe890')
    c.sprite(m,6,6,1,None,'#fff4c0');L=c.L;Q=('#6a5a48','#b0a088','#efe6d0','#ffffff');[L.puff(x,y,r,Q,6) for x,y,r in((6,47,6),(16,49,4.6),(37,49,5),(47,46,6),(27,50.5,4))];c.debris(14,['#ffe890','#ffb428','#ffffff'],26,20,16,25,.3,-3.1,0);return c.done()
@card('어퍼컷')
def _():
    c=Card(*MO,30,16,36,42);L=c.L;L.glow(34,10,20,'#ffb030',.6)
    L.brush([(8,46),(26,50),(43,38),(45,20),(36,4)],11,('#3a1c02','#a8540c','#ff9a18','#ffd860','#ffffff'),fray=.45,core=.4,head=.15);L.brush([(14,44),(30,45),(39,32),(39,18)],3,('#a8640c','#ffe890','#ffffff'),fray=.5)
    for x in(5,9,13,18):L.brush([(x,50),(x,L.r.uniform(18,34))],2,('#3a1c02','#d8901c','#ffe890'),fray=.3,al=.8)
    m=F('9_u',4);c.sprite(m,26-m.width/2-3,50-m.height,1,None,'#ffe090');L=c.L
    for k in range(10):a=-2.9+k*.33;L.brush([(33,8),cs_(a,L.r.uniform(7,13),33,8)],2.4,('#ffb428','#fff4c0','#ffffff'),fray=.1,prof=lambda t:1-t)
    c.debris(20,['#ffe890','#ffb428','#ffffff'],30,16,12,24);return c.done()
@card('연타')
def _():
    c=Card('#0c0302','#8a2e0a',34,26,36,43);L=c.L;L.glow(40,26,20,'#ff8a20',.7);fi=H('fist');E=[(33,7),(43,14),(30,17),(45,25),(34,27),(42,35),(29,37),(37,45)]
    for k,(x,y) in enumerate(E):L.brush([(4,26+(y-26)*.35),(18,26+(y-26)*.7),(x,y)],6,('#3a0c02','#c8480c','#ff9a30','#ffe0a0'),fray=.4,prof=lambda t:.25+t*.75,head=.25)
    m=F('9_1',2);c.sprite(m,-14,5);c.flush();L=c.L
    for x,y in E:L.glow(x+3,y,6,'#fff0c0',.85);[L.brush([(x+4,y),cs_(a,6,x+4,y)],1.4,('#ffd070','#ffffff'),fray=0,prof=lambda t:1-t) for a in(-1.1,-.4,.4,1.1)]
    for x,y in E:c.sprite(fi,x-5,y-3)
    c.debris(20,['#ffe0a0','#ff9a30','#ffffff'],38,26,8,22);return c.done()
@card('급소타격')
def _():
    c=Card('#0a0104','#7a0e22',38,20,36,44);L=c.L;L.glow(38,20,20,'#ff3040',.6);x,y=38,20
    for k in range(16):a=k*.393+.1;L.brush([cs_(a,4,x,y),cs_(a,L.r.uniform(13,28) if k%2 else 11,x,y)],L.r.uniform(2,4.4),('#5a0614','#e02838','#ff9a80','#ffffff'),fray=.1,prof=lambda t:(1-t)**.8,head=-.2)
    L.brush(arcp(x,y,11.5,.4,3.4),2.6,('#8a0c1c','#ff5060','#ffffff'),fray=.3);L.brush(arcp(x,y,11.5,3.7,6.6),2.6,('#8a0c1c','#ff5060','#ffffff'),fray=.3)
    m=F('9_v',6);c.sprite(m,1,50-m.height-1,1,None,'#ff9a90');L=c.L;L.glow(39,19,7,'#ffffff',.9)
    for a in(0,1.57,3.14,4.71):L.brush([(39,19),cs_(a,11,39,19)],2.4,('#ffc0a0','#ffffff'),fray=0,prof=lambda t:1-t)
    c.debris(20,['#ff5060','#ffc0a0','#ffffff'],38,20,8,20);return c.done()
@card('밀어차기')
def _():
    c=Card(*MO,40,24,36,45);L=c.L;L.glow(40,22,18,'#ffb030',.6)
    for r,w,k in((25,6,1),(19,5,.9),(13.5,4,.8)):L.brush(arcp(22,23,r,-1.05*k,1.05*k),w,KI,fray=.35,core=.4)
    for y,q in((8,20),(14,12),(41,18),(46,26)):L.brush([(2,y),(q*.6,y+.4),(q,y)],2.4,('#3a1c02','#d8901c','#ffe890'),fray=.4)
    m=F('9_h',3);c.sprite(m,-8,4,1,None,'#ffe090');L=c.L
    for k in range(9):a=-1.3+k*.33;L.brush([(37,21),cs_(a,L.r.uniform(6,12),37,21)],2.2,('#ffb428','#fff4c0','#ffffff'),fray=.1,prof=lambda t:1-t)
    c.debris(20,['#ffe890','#ffb428','#ffffff'],36,23,8,19,.35,-1.4,1.4);return c.done()
# ───── 닭: 불 ─────
RO=('#0c0201','#7a1c04')
@card('용암')
def _():
    c=Card(*RO,26,36,38,51);L=c.L;L.glow(26,38,26,'#ff5a10',.6,22)
    flames(L,[(9,24,7,3),(43,26,7,-3),(17,32,9,-4),(35,34,9,4)],42,cs=('#2a0402','#8a1604','#e04a0a','#ff9a20'));flames(L,[(26,40,13,4),(13,18,6,-3),(39,20,6,3),(21,28,7,3),(32,27,7,-3)],43)
    L.solid(L.ell(26,43,25,8),('#3a0602','#a01c06','#f0500c'),bevel=3,tex=.1,shadow=.2)
    for r,a in((22,.2),(22,2.4),(22,4.4),(14,1),(14,3.3),(7,0),(7,3)):L.brush(arcp(26,43,r,a,a+1.8,r*.3),2.8,EMB,fray=.3)
    [L.rock(x,y,r,('#0a0403','#2a120a','#6a3018','#d86a2a')) for x,y,r in((9,44,3.4),(41,46,3.8),(28,48,3),(18,40,2),(36,40,2.2))]
    for x,y,r in((14,12,1.8),(38,9,2.2),(44,20,1.5),(8,22,1.6)):L.solid(L.ell(x,y,r),('#d8380a','#ffb040','#fffbe0'),bevel=r,shadow=0)
    c.debris(22,EM,26,24,12,24,.3,-3.1,0);return c.done()
@card('불부채')
def _():
    c=Card(*RO,26,30,36,52);L=c.L;x,y=26,45;L.glow(26,22,26,'#ff6a18',.6)
    for k in range(17):a=-2.85+k*.159;b=.18*(1 if k%2 else -1);L.brush([cs_(a,20,x,y),cs_(a+b,29,x,y),cs_(a-b*.6,L.r.uniform(36,46),x,y)],L.r.uniform(8,12),FIRE,fray=.35,prof=lambda t:(1-t)**.8,head=-.3)
    n=9
    for k in range(n):
        a=-2.72+k*.258;b=a+.262;m=(a+b)/2;cs=('#3a0404','#a01810','#e8401c','#ff9a50') if k%2 else ('#2a0204','#7a0e0c','#c02a14','#f06a30')
        L.solid(L.poly([cs_(a,8,x,y),cs_(a,27,x,y),cs_(m,28.6,x,y),cs_(b,27,x,y),cs_(b,8,x,y)]),cs,bevel=1.8,shadow=.25,tex=.06,rim='#1a0202',rimw=.25);L.brush([cs_(a+.03,3,x,y),cs_(a+.05,18,x,y)],1.4,('#5a2a0c','#d89040','#ffe0a0'),fray=0,prof=lambda t:1)
    for r,w in((26,2.4),(18.5,1.6)):L.brush(arcp(x,y,r,-2.72,-.42),w,GOLD,fray=0,prof=lambda t:1)
    L.solid(L.ell(x,y,3),GOLD,bevel=2,rim='#1a0202');L.brush([(26,47),(28,50),(26,52)],2,('#8a1410','#ff5a30'),fray=0);c.debris(20,EM,26,20,14,24,.35,-3.1,0);return c.done()
@card('화상 부채질')
def _():
    c=Card(*RO,26,32,36,53);L=c.L;L.glow(26,30,24,'#ff6a18',.7)
    L.brush([(44,44),(50,28),(38,10),(24,6),(12,14)],7,('#3a0602','#c8380a','#ff9a20','#ffe890'),fray=.5,head=-.2);L.brush([(8,44),(1,30),(8,16),(18,9)],6,('#3a0602','#a01c06','#f0500c','#ffb040'),fray=.5,head=-.2)
    flames(L,[(14,26,8,-4),(39,27,8,4),(20,34,10,5),(33,35,10,-5)],46,cs=('#3a0602','#a01c06','#f0500c','#ffb040'));flames(L,[(26,41,14,5)],47,cs=('#a01c06','#ff6a10','#ffc040','#fff4c0','#ffffff'));flames(L,[(19,20,6,-3),(34,20,6,3)],47,cs=('#f0500c','#ffb040','#fffbe0'))
    for r,ry,w,a in((23,7,4,.35),(16,4.5,2.6,.6),(25,9,1.8,.2)):L.brush(arcp(26,41,r,a,pi-a,ry),w,('#8a4a2a','#f0c8a0','#ffffff'),fray=.45)
    c.debris(26,EM,26,24,12,25,.35,-3.1,0);return c.done()
@card('봉황')
def _():
    c=Card(*RO,26,22,36,54);L=c.L;L.glow(26,20,24,'#ff8a20',.7)
    for k in range(18):a=k*.349;L.brush([cs_(a,10,26,22),cs_(a+.15,20,26,22),cs_(a-.05,L.r.uniform(28,38),26,22)],L.r.uniform(3,6),FIRE[:5],fray=.5,prof=lambda t:(1-t)**.5,al=.75)
    c.sprite(H('phoenix').crop((0,0,116,92)),-32.5,-5,1,None,'#ffe070');L=c.L;flames(L,[(6,15,6,2),(14,11,5,-2),(38,11,5,2),(46,15,6,-2),(26,9,6,2)],51);c.debris(18,EM,26,24,16,25);return c.done()
@card('메테오')
def _():
    c=Card('#060206','#7a2606',18,34,40,55);L=c.L;L.glow(20,32,26,'#ff6a18',.6)
    for k in range(9):o=-14+k*3.6;L.brush([(20+o*.6,32+o*.6),(36+o*.8,16+o*.8),(54+o,-2+o)],L.r.uniform(3,6),('#3a0602','#c8380a','#ff9a20','#ffe070'),fray=.4,prof=lambda t:(1-t)**.4,al=.8)
    c.sprite(H('meteor').crop((0,0,72,72)),1,-20);c.debris(26,EM+['#fffbe0'],20,32,16,30);return c.done()
# ───── 개: 쇠와 화약 ─────
DO=('#050706','#3c4a34');GUN=('#5a1c04','#e0640c','#ffb838','#fff0a0','#ffffff')
@card('난사')
def _():
    c=Card(*DO,38,24,36,61);L=c.L;L.glow(42,24,20,'#ff9a30',.8)
    for k in range(9):a=-.62+k*.155;L.brush([(38,25),(47,25+math.sin(a)*12),(56,25+math.sin(a)*26)],2.6,GUN,fray=.3)
    m=F('11_m',0);c.sprite(m,-4,5,1,None,'#ffd890');L=c.L
    for k in range(11):a=-1.5+k*.3;q=15 if abs(a)<.2 else L.r.uniform(6,11);L.brush([(39,25),cs_(a,q,39,25)],4.5,GUN,fray=.15,prof=lambda t:(1-t)**.7)
    L.glow(40,25,7,'#ffffff',.9)
    for x,y,a in((20,10,.5),(27,5,1.2),(13,5,2.1),(33,12,.2)):L.solid(L.poly([cs_(a+q,r,x,y) for q,r in((.5,2.6),(-.5,2.6),(pi+.5,2.6),(pi-.5,2.6))]),GOLD,bevel=1,rim='#1a0a02')
    c.debris(18,['#fff0a0','#ffb838','#e0640c'],40,25,6,18,.3,-1.5,1.5);return c.done()
@card('샷건')
def _():
    c=Card(*DO,30,22,38,62);L=c.L;x,y=20,33;L.glow(30,22,26,'#ff8a20',.8)
    SM=('#0c0806','#3a2a20','#7a6452','#c8ac90');[L.puff(cs_(a,q,x,y)[0],cs_(a,q,x,y)[1],w,SM,6) for a,q,w in((-1.6,27,6),(-1.15,31,7),(-.75,33,7),(-.35,31,7),(.05,27,6))]
    for k in range(11):a=-1.6+k*.165;L.brush([(x,y),cs_(a+.1*(k%2-.5),14,x,y),cs_(a-.12*(k%2-.5),L.r.uniform(24,34),x,y)],L.r.uniform(8,11),FIRE,fray=.35,prof=lambda t:min(1,t*2.4+.25)*(1-t)**.65,head=-.55)
    L.glow(24,29,13,'#fff0c0',1)
    r=lambda u,v:(x+(u*math.cos(-.79)-v*math.sin(-.79)),y+(u*math.sin(-.79)+v*math.cos(-.79)))
    for v in(-3.4,3.4):L.solid(L.poly([r(-34,v-3.3),r(2,v-3.3),r(2,v+3.3),r(-34,v+3.3)]),IRON,bevel=3.2,rim='#050608',spec=.7);L.solid(L.ell(*r(2,v),1.6,3.3,-.79),('#5a667c','#c8d4e8'),bevel=1,shadow=0);L.solid(L.ell(*r(2.2,v),1,2.2,-.79),('#ff9a30','#fff0a0','#ffffff'),bevel=1,shadow=0)
    L.solid(L.poly([r(-13,-7.5),r(-9.5,-7.5),r(-9.5,7.5),r(-13,7.5)]),GOLD,bevel=1.6,rim='#050608')
    for q in range(12):a=-1.6+q*.15;R_=L.r.uniform(17,29);px_,py_=cs_(a,R_,x,y);L.solid(L.ell(px_,py_,1.5),('#8a3a08','#ffd860','#ffffff'),bevel=1.2,rim='#3a1002',rimw=.35,shadow=0)
    c.debris(16,['#fff0a0','#ffb838','#e0640c'],20,33,16,34,.2,-1.7,.1);return c.done()
@card('수류탄')
def _():
    c=Card('#080402','#7a3a0c',26,26,36,63);L=c.L;L.glow(26,24,26,'#ff7a18',.8)
    for k in range(20):a=k*.314;L.brush([cs_(a,10,26,27),cs_(a,L.r.uniform(22,34),26,27)],L.r.uniform(3,7),('#3a0c02','#c8480c','#ffa030','#ffe890'),fray=.35,prof=lambda t:(1-t)**.5,al=.85)
    SM=('#1a100c','#4a382e','#8a7464','#d0bca8');[L.puff(x,y,q,SM,6) for x,y,q in((6,9,6),(46,8,6),(5,42,6),(47,43,6),(26,3,5))]
    G=('#0a1406','#26421a','#4e7c30','#a4d068');m=L.ell(25,32,13,15);L.solid(m,G,bevel=11,rim='#050a03',spec=.45,tex=.08)
    for yy in(24,30.5,37,43):L.brush([(13,yy),(25,yy+1.6),(37,yy)],1.3,('#0a1406','#16280e'),fray=0,prof=lambda t:1,al=.85)
    for xx,b in((17,-2.5),(25,0),(33,2.5)):L.brush([(xx,18),(xx+b,32),(xx,46)],1.3,('#0a1406','#16280e'),fray=0,prof=lambda t:1,al=.85)
    L.solid(L.poly([(19.5,12),(30.5,12),(32,19),(18,19)]),IRON,bevel=2,rim='#050608');L.solid(L.poly([(21,8),(33,8),(40,13),(42,26),(39.5,27),(37,15.5),(31,12),(21,12)]),IRON,bevel=1.6,rim='#050608',spec=.8)
    m=L.ell(14,12,5.4)&~L.ell(14,12,3.4);L.solid(m,GOLD,bevel=1,rim='#1a0a02',spec=.8);c.debris(22,EM,26,27,18,25);return c.done()
@card('섬광탄')
def _():
    c=Card('#0a1424','#b8dcff',26,26,36,64);L=c.L;L.glow(26,26,26,'#e8f6ff',.9)
    for k in range(26):a=k*.2417;q=L.r.uniform(30,40) if k%2 else L.r.uniform(17,24);L.brush([cs_(a,4,26,26),cs_(a,q,26,26)],L.r.uniform(2.5,6),('#5aa0f0','#c0e4ff','#ffffff','#ffffff'),fray=.15,prof=lambda t:min(1,t*2+.3)*(1-t)**.6)
    for r,w in((20,2.4),(14.5,1.6)):
        for a in(.3,2.4,4.5):L.brush(arcp(26,26,r,a,a+1.6),w,('#4a90e0','#b0dcff','#ffffff'),fray=.4)
    L.glow(26,26,13,'#ffffff',1,None,.8);m=L.poly([(21,18),(31,18),(31,38),(21,38)]);L.solid(m,('#1c2430','#4a5a72','#9ab0cc','#f0f8ff'),bevel=4,rim='#1a2a44',spec=.7);L.solid(L.poly([(20.6,25),(31.4,25),(31.4,30),(20.6,30)]),('#0a4a9a','#3aa0ff','#c0ecff'),bevel=2,shadow=0);L.solid(L.poly([(22.5,14),(29.5,14),(30,18),(22,18)]),IRON,bevel=1.4,rim='#1a2a44');L.solid(L.poly([(28,13),(34,16),(35,27),(33,27),(32,18)]),IRON,bevel=1,rim='#1a2a44')
    c.debris(20,['#ffffff','#c0e4ff'],26,26,14,25);return c.done()
@card('저격')
def _():
    c=Card('#020304','#141c22',26,26,34,65);L=c.L;L.solid(L.ell(26,26,23.5),IRON,bevel=2.6,rim='#000000',spec=.7);L.solid(L.ell(26,26,20.6),('#0c1418','#24404a','#4a7a84','#8ab8bc'),bevel=20,shadow=0,spec=0,tex=.05,rim='#000000',rimw=.5)
    c.flush();g=F('20_0',0);t=Image.new('RGBA',(N,N));t.paste(g,(11,11));q=t.load()
    for y in range(N):
        for x in range(N):
            if math.hypot(x-25.5,y-25.5)>19:q[x,y]=(0,0,0,0)
    c.im.alpha_composite(t);L=c.L;v=np.clip((np.hypot(XX-26,YY-26)-10)/11,0,1)*(np.hypot(XX-26,YY-26)<20.6);L.over(v*.45,(2,6,8))
    L.glow(26,19,8,'#ff2010',.6);R_=('#8a0c08','#ff3020','#ff9a80')
    for a in(0,pi/2,pi,-pi/2):L.brush([cs_(a,3.6,26,19) if a!=pi/2 else (26,22.6),(26+math.cos(a)*20,19+math.sin(a)*(26 if a>0 else 13))],1.1,R_,fray=0,prof=lambda t:1,n=4)
    L.brush(arcp(26,19,7,0,6.283),1.2,R_,fray=0,prof=lambda t:1);L.solid(L.ell(26,19,1.2),('#ff6040','#ffffff'),bevel=1,shadow=0)
    L.brush(arcp(26,26,17,-2.7,-1.5),3.4,('#5a9ab0','#d8f4ff','#ffffff'),fray=.4,al=.5);c.debris(6,['#ff3020'],26,19,8,12,0);return c.done()
# ───── 돼지: 멧돼지의 갈색·핏빛 ─────
PI_=('#0a0302','#7a2a10')
def axe(L,x,y,a,s=1):
    r=lambda u,v:(x+(u*math.cos(a)-v*math.sin(a))*s,y+(u*math.sin(a)+v*math.cos(a))*s);P=lambda Q:L.poly([r(*q) for q in Q])
    L.solid(P([(-1.7,-15),(1.7,-15),(1.9,20),(-1.9,20)]),WOOD,bevel=1.5*s,rim='#0a0402');[L.solid(P([(-2.2,v),(2.2,v),(2.2,v+2.4),(-2.2,v+2.4)]),('#3a0806','#a02018','#ff7a50'),bevel=.8,shadow=0) for v in(8,12.5,17)]
    for q in(-1,1):
        L.solid(P([(q*1.5,-12),(q*7,-14),(q*12,-19),(q*15.4,-12),(q*16,-7),(q*15.4,-2),(q*12,5),(q*7,0),(q*1.5,-2)]),IRON,bevel=4.5*s,rim='#06080c',spec=.6,tex=.1);L.brush([r(q*12.4,-18),r(q*15.2,-7),r(q*12.4,4)],1.9*s,('#98a6bc','#ffffff','#ffffff'),fray=.05)
    L.solid(P([(-2.8,-13),(2.8,-13),(2.8,-1),(-2.8,-1)]),('#2a1408','#8a5a24','#ffd070'),bevel=1.6*s,rim='#0a0402')
@card('도끼 튕기기')
def _():
    c=Card(*PI_,26,26,34,71);L=c.L;L.glow(26,24,22,'#ff7a30',.4);SP=('#3a1206','#b04a18','#ffb070','#ffffff')
    for r,w,a in((23,7,.2),(23,7,3.35),(17.5,3.4,.7),(17.5,3.4,3.85)):L.brush(arcp(26,26,r,a,a+2.1),w,SP,fray=.45,core=.4,head=.25)
    axe(L,24.5,29.5,.72,1.02)
    for x,y in((7,9),(45,43)):L.glow(x,y,8,'#ffc060',.8);[L.brush([(x,y),cs_(k*.785+.2,8 if k%2 else 5,x,y)],1.8,('#ffb040','#ffffff'),fray=0,prof=lambda t:1-t) for k in range(8)]
    c.debris(18,['#ffe0b0','#ff9a50','#ffffff'],26,26,17,25);return c.done()
@card('멧돼지 돌진')
def _():
    c=Card(*PI_,34,24,36,72);L=c.L;L.glow(38,24,20,'#ff6a20',.5)
    for y,q,w in((6,34,5),(13,26,6),(21,30,7),(29,24,7),(36,30,6),(42,22,4)):L.brush([(-3,y+1.5),(q*.5,y+.5),(q,y)],w,('#2a0a04','#a83a10','#ff8a3a','#ffe0b0'),fray=.5,prof=lambda t:.25+.75*t**.6,head=.2)
    m=F('12_s',5);c.sprite(m,48-m.width,46-m.height,1,None,'#ffb070');L=c.L;Q=('#4a3222','#9a7452','#dcb88e','#fff0d8');[L.puff(x,y,q,Q,6) for x,y,q in((5,45,6),(14,47,5),(22,48.5,4),(2,37,4))]
    [L.rock(x,y,q) for x,y,q in((31,47,2.4),(38,48,2),(45,46,2.6))];L.brush(arcp(34,24,16,-1.0,.9),3.6,('#a83a10','#ffb070','#ffffff'),fray=.4,al=.9);c.debris(14,['#ffe0b0','#ff8a3a','#dcb88e'],40,28,8,20,.3,-1.4,1.4);return c.done()
@card('쇠사슬')
def _():
    c=Card(*PI_,30,22,36,73);L=c.L;L.glow(34,20,22,'#ff6a30',.45)
    for d,w in((-7,3),(7,3.4),(-11,1.8),(11,2)):L.brush([(-2+d*.7,54+d*.7),(14+d*.7,38+d*.7),(28+d*.7,24+d*.7)],w,('#2a0a04','#a03410','#ff9a50'),fray=.5,al=.85)
    a=-pi/4
    for k in range(6):
        x,y=2+k*5.4,50-k*5.4;f=k%2;m=L.ell(x,y,5.4,3.5 if not f else 1.6,a)
        if not f:m=m&~L.ell(x,y,3.2,1.5,a)
        L.solid(m,IRON,bevel=1.4,rim='#06080c',spec=.8,tex=.08)
    L.solid(L.ell(30.5,21.5,3.4)&~L.ell(30.5,21.5,1.4),IRON,bevel=1.3,rim='#06080c',spec=.8)
    m=L.tube([(31,19),(28,11),(33,5.5),(41,6.5),(45,14),(42,22),(35,25.5)],lambda t:5.2-t*2.6);L.solid(m,IRON,bevel=2.5,rim='#06080c',spec=.9,tex=.08);L.solid(L.poly([(37,22),(30,28.5),(39,28),(40,25)]),IRON,bevel=1.4,rim='#06080c',spec=.9)
    L.glow(31,28,5,'#ffffff',.7);[L.brush([(31,28),cs_(q,7,31,28)],1.6,('#ffb070','#ffffff'),fray=0,prof=lambda t:1-t) for q in(0,1.57,3.14,4.71)];c.debris(18,['#ffe0b0','#ff9a50','#98a6bc'],26,26,14,25);return c.done()
@card('철벽')
def _():
    c=Card('#050508','#4a3a5a',26,24,36,74);L=c.L;L.glow(26,22,26,'#ff9a50',.35)
    for k in range(14):a=k*.449+.2;L.brush([cs_(a,18,26,25),cs_(a,L.r.uniform(27,36),26,25)],L.r.uniform(2,4),('#3a1a10','#c86a30','#ffd8a0'),fray=.3,prof=lambda t:(1-t)**.6)
    sh=lambda k,o=0:[(26+x*k,25+y*k+o) for x,y in((0,-22),(10,-19),(20,-18),(20,-2),(16,10),(9,18),(0,24),(-9,18),(-16,10),(-20,-2),(-20,-18),(-10,-19))]
    L.solid(L.poly(sh(1)),IRON,bevel=3.4,rim='#040508',spec=.8,tex=.1);L.solid(L.poly(sh(.78)),('#1a0604','#5a1c10','#a03c1e','#e07a48'),bevel=2.4,rim='#0a0402',tex=.12)
    B=('#3a1408','#9a5030','#e09a70','#ffd8b8');L.solid(L.poly([(19,14),(26,17),(33,14),(35,20),(33,28),(30,34),(22,34),(19,28),(17,20)]),B,bevel=4,rim='#1a0604',tex=.1)
    for s in(-1,1):L.solid(L.poly([(26+s*6,15),(26+s*11.5,9.5),(26+s*10.5,18)]),B,bevel=1.6,rim='#1a0604');L.brush([(26+s*3.4,22.4),(26+s*7,20.4)],1.8,('#ffb020','#fff0a0'),fray=0,prof=lambda t:1);L.solid(L.tube([(26+s*4,32),(26+s*10,31),(26+s*11.5,23.5)],lambda t:3.6-t*2.8),('#8a7450','#e8d8a8','#ffffff'),bevel=1.6,rim='#1a0604',spec=.8)
    L.solid(L.ell(26,31,4.8,3.4),('#5a2414','#d07a5a','#ffc0a0'),bevel=2,rim='#1a0604',rimw=.3);[L.solid(L.ell(26+s*1.8,31,.9,1.3),('#1a0604','#2a0a06'),bevel=1,shadow=0,spec=0) for s in(-1,1)]
    [L.solid(L.ell(x,y,1.5),IRON,bevel=1.3,rim='#040508',rimw=.3,spec=1) for x,y in((9,10),(43,10),(9,23),(43,23),(13.5,34),(38.5,34),(26,45.5),(26,5.6))];L.brush([(9,8),(12,20),(11,28)],1.6,('#e4ecf8','#ffffff'),fray=.3,al=.8);c.debris(14,['#ffd8a0','#ffffff','#c86a30'],26,25,21,25);return c.done()
@card('대지 강타')
def _():
    c=Card(*PI_,26,34,38,75);L=c.L;L.glow(26,36,26,'#ff5a18',.6,22)
    for k in range(17):a=-3.0+k*.18;L.brush([cs_(a,8,26,46),cs_(a,L.r.uniform(24,40),26,46)],L.r.uniform(3,6),('#3a0a04','#c0400c','#ff9a3a','#ffe8b0'),fray=.4,prof=lambda t:min(1,t*3+.2)*(1-t)**.5,al=.9)
    m=F('12_ri',3);c.sprite(m,26-m.width/2,46-m.height,1,None,'#ffb070');L=c.L;G=('#1a0e08','#4e3420','#9a7248','#ecc894')
    for x,h,w in((5,17,9),(12,10,7),(47,17,9),(40,10,7),(20,5,6),(32,5,6)):s=-1 if x<26 else 1;L.solid(L.poly([(x-w/2,51),(x-w*.2+s*h*.2,51-h),(x+w*.25+s*h*.15,51-h*.75),(x+w/2,51)]),G,bevel=2,tex=.14,rim='#0a0402')
    L.brush([(3,48),(26,50),(49,48)],3,('#5a1c08','#ff8a2a','#fff0c0'),fray=.1);c.debris(20,['#ecc894','#ff9a3a','#ffe8b0'],26,42,14,28,.4,-3.0,-.1);return c.done()
sheet=Image.new('RGBA',(N*len(OUT),N))
for k,(n,i) in enumerate(OUT):sheet.paste(i,(k*N,0))
sheet.save('hub/rest_cards.png');print(len(OUT),','.join(n for n,_ in OUT))
