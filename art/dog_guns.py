"""개 총 그림: 소총(연사)·기관총(난사)·샷건을 점으로 직접 찍어, 기본 공격 자세(11_1)의 총과 바꿔 끼운다.
   만들어지는 것: art/frames/11_r(소총) 11_m(기관총) 11_g(샷건) 두 장씩(0 겨눔, 1 반동) + hub/gren.png, hub/flash.png"""
from PIL import Image
import json,os
C=dict(k=(0,0,0),n=(26,30,46),d=(56,64,86),m=(92,103,126),l=(141,152,173),h=(200,212,230),w=(244,249,255),B=(84,34,20),b=(142,64,28),o=(200,116,46),y=(240,176,98),g=(196,136,48),G=(255,222,132),R=(150,20,32),r=(226,44,52),q=(255,120,110),e=(40,62,40),E=(70,102,58),f=(112,150,80),F=(168,200,118),t=(40,120,170),T=(120,214,255))
W,H=60,56;OX,OY=8,8      # 여백
class Cv:
    def __init__(s):s.p={}
    def r(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w):s.p[x+i,y+j]=c
        return s
    def rows(s,x,y,w,cs):
        for j,c in enumerate(cs):s.r(x,y+j,w,1,c)
        return s
    def cut(s,*L):
        for q in L:s.p.pop(q,None)
        return s
    def outline(s):
        q=dict(s.p)
        for(x,y)in s.p:
            for a,b in((1,0),(-1,0),(0,1),(0,-1)):q.setdefault((x+a,y+b),'k')
        s.p=q;return s
    def paint(s,im,ox,oy):
        for(x,y),c in s.p.items():
            if 0<=x+ox<im.width and 0<=y+oy<im.height:im.putpixel((x+ox,y+oy),C[c]+(255,))
def stock(c,n=10,fat=0):
    """나무 개머리판: 뒤가 넓고 앞이 좁다. 위는 밝고 아래로 갈수록 어둡게, 끝엔 쇠판"""
    for x in range(n):
        b=5+fat-round(x*(3+fat)/n);cs=['y','o','o','b','b','B','B'][:b]+['B']
        if b<4:cs=['o','b','b','B'][:b+1]
        for j,k in enumerate(cs):c.p[x,j]=k
    c.r(0,0,1,6+fat,'d').r(0,1,1,2,'l');c.p[3,2]='b';c.p[4,2]='b';c.p[6,1]='y'
def rifle():
    c=Cv();stock(c)
    c.r(12,4,3,4,'b').r(12,4,1,4,'o').r(14,5,1,3,'B')                                   # 손잡이
    for j in range(7):x=17+(j+1)//3;c.r(x,4+j,4,1,'m');c.p[x,4+j]='l';c.p[x+3,4+j]='d'  # 휜 탄창
    c.r(17,6,4,1,'d').r(18,8,4,1,'d')
    c.rows(10,-1,12,'hlmmd').r(15,0,4,1,'n').r(15,1,4,1,'d');c.p[11,1]='G';c.p[20,2]='G';c.p[13,2]='n' # 몸통, 탄피 구멍, 못
    c.r(19,-2,2,1,'d')                                                                    # 가늠자
    c.rows(22,-1,10,'ml').rows(22,0,9,'yobB')
    for x in(24,27):c.r(x,1,2,1,'B').r(x,2,2,1,'B')
    c.r(31,0,1,4,'d').r(31,0,1,1,'l')
    c.rows(32,0,9,'hm').r(38,-2,1,2,'l').r(37,-1,1,1,'d')                                # 총열, 가늠쇠
    c.rows(41,-1,3,'lhmd').r(42,0,1,2,'n')                                                # 총구
    return c.outline(),(45,1)
def shotgun():
    c=Cv();stock(c,10,1)
    c.r(12,5,3,3,'b').r(12,5,1,3,'o')
    c.rows(10,-2,11,'hllmmd').r(11,-1,3,1,'w')
    for x in(11,14,17):c.r(x,1,2,2,'r').r(x,1,2,1,'q').r(x,3,2,1,'G')                    # 옆에 끼운 빨간 총알
    c.rows(21,-2,20,'hm').r(21,0,20,1,'n').rows(21,1,20,'ld')                           # 위아래 굵은 총열 둘
    c.rows(24,1,10,'yobbB')
    for x in range(25,34,2):c.r(x,2,1,3,'B')
    c.rows(39,-2,2,'lmnmd').r(40,-2,1,2,'n').r(40,1,1,2,'n');c.p[38,-3]='G'            # 총구, 금빛 가늠쇠
    return c.outline(),(42,0)
def mgun():
    c=Cv();stock(c,8)
    c.r(10,5,3,3,'b').r(10,5,1,3,'o')
    c.rows(8,-2,15,'hlmmmdd').r(10,-1,4,1,'w').r(15,-1,6,1,'n').r(16,0,5,1,'d')
    for q in((9,3),(13,3),(21,3),(21,-1)):c.p[q]='G'
    for y in range(-6,7):
        for x in range(-6,7):                                                             # 둥근 탄창
            z=x*x+y*y
            if z<=34:c.p[17+x,9+y]='d' if z>24 else('l' if x+y<-3 else 'm' if x+y<3 else 'd') if z>9 else('m' if z>4 else 'g')
    c.p[17,9]='G';c.p[16,8]='w';c.r(14,4,2,1,'h');c.p[13,5]='h';c.p[12,6]='h'
    for q in((17,4),(22,9),(17,14),(12,9)):c.p[q]='n'
    c.rows(23,-2,14,'hllmmdd')                                                            # 구멍 뚫린 굵은 총열
    for x in range(24,36,3):c.r(x,-1,2,2,'n');c.p[x,-1]='k';c.r(x+1,2,2,2,'n');c.p[x+1,2]='k'
    c.r(23,-2,1,7,'d').r(23,-2,1,2,'l').rows(37,-1,4,'hlmmd').rows(40,-2,3,'lhlmmdd').r(42,0,1,3,'n')
    c.r(33,5,1,3,'m').r(34,7,1,2,'d')                                                     # 접은 다리
    return c.outline(),(44,1)
src=Image.open('art/frames/11_1/0.png').convert('RGBA');base=Image.new('RGBA',(W,H));base.paste(src,(OX,OY))
hand=[]                                                                                    # 앞손·뒷손은 총 위에 다시 얹는다
for box in((18,21,24,26),(7,21,12,25)):hand.append((src.crop(box),box[0],box[1]))
for x in range(W):
    for y in range(H):
        a,b=x-OX,y-OY
        if(a>=26 and 17<=b<=25)or(a<=4 and 16<=b<=22)or(a==5 and b in(16,)):base.putpixel((x,y),(0,0,0,0))
J=json.load(open('art/frames.json'));dx,dy=J['FR']['11_1'][0][1:];dy_=dy
for key,fn,gx,gy,fh in(('11_r',rifle,-1,18,(22,21)),('11_g',shotgun,-1,18,(24,22)),('11_m',mgun,0,19,(25,22))):
    out=[];os.makedirs(f'art/frames/{key}',exist_ok=True);T=[]
    for i,k in enumerate((0,-2)):
        im=base.copy();g,tip=fn();g.paint(im,OX+gx+k,OY+gy)
        h,_,_=hand[0];im.alpha_composite(h,(OX+fh[0]+k,OY+fh[1]))
        bb=im.getbbox();im.crop(bb).save(f'art/frames/{key}/{i}.png');out.append([f'{i}.png',bb[0]-OX+dx,bb[1]-OY+dy]);T.append([gx+k+tip[0]+dx,gy+tip[1]+dy])
    J['FR'][key]=out;J['TIP'][key]=T;print(key,out,T)
json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
# 수류탄: 울퉁불퉁한 초록 몸통, 쇠 손잡이, 금빛 고리
c=Cv()
for y in range(-5,6):
    for x in range(-4,5):
        if x*x/17+y*y/27<=1:c.p[x,y]='F' if x+y<-4 else 'f' if x+y<-1 else 'E' if x+y<4 else 'e'
for x in(-2,1):
    for y in range(-5,6):
        if(x,y)in c.p:c.p[x,y]='e'
for y in(-2,1,4):
    for x in range(-4,5):
        if(x,y)in c.p:c.p[x,y]='e'
c.rows(-1,-8,3,'hmd').r(2,-8,2,1,'l').r(4,-7,1,2,'l').r(5,-5,1,3,'m');c.p[-2,-8]='G';c.p[-3,-7]='G';c.p[-3,-6]='g';c.p[-2,-6]='G'
im=Image.new('RGBA',(18,18));c.outline().paint(im,8,10);im.crop(im.getbbox()).save('hub/gren.png')
# 섬광탄: 쇠 통에 구멍, 하늘색 띠
c=Cv()
for x,k in zip(range(-3,4),'lhwlmdd'):c.r(x,-5,1,11,k)
c.r(-3,-1,7,2,'T').r(1,-1,3,2,'t').r(-3,-6,7,1,'d').r(-3,6,7,1,'d').r(-2,-6,3,1,'l')
for q in((-2,-4),(1,-4),(-2,3),(1,3)):c.r(q[0],q[1],2,2,'n')
c.rows(-1,-9,3,'hmd').r(2,-9,2,1,'l').r(4,-8,1,3,'l').r(5,-5,1,3,'m');c.p[-2,-9]='G';c.p[-3,-8]='G';c.p[-2,-7]='G'
im=Image.new('RGBA',(18,22));c.outline().paint(im,8,12);im.crop(im.getbbox()).save('hub/flash.png')
