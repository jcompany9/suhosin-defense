# 만화풍으로 뽑힌 적을 지신 화풍으로 다시 칠한다: 까만 테두리 + 색 계단(RAMP) + 왼쪽 위 빛 그늘. 크기와 모양은 그대로. 덩치(47_0)에 썼다. 다른 적은 fam()과 RAMP에 색을 더해서 쓴다 (주의: 이미 칠한 그림에 또 돌리지 말고 art/src_foe 원본에서 시작)
import json,colorsys,sys
from PIL import Image
from collections import Counter
import os;R=os.path.dirname(os.path.abspath(__file__))+'/';J=json.load(open(R+'frames.json'))['FR']
MIX=.42 # 다시 칠한 색을 얼마나 섞나 (1이면 형광펜처럼 과했다)
def lum(c):return .3*c[0]+.59*c[1]+.11*c[2]
def fam(c):
    h,s,v=colorsys.rgb_to_hsv(*[x/255 for x in c]);h*=360
    if v<.17:return 'k'
    if 110<h<200 and s>.12:return 'skin'
    if (h<18 or h>340) and s>.5:return 'red'
    if 18<=h<60 and v>.55:return 'cloth'
    return 'brown'
# 색 계단: 지신 그림처럼 어두운 쪽은 더 어둡고 차게, 밝은 쪽은 더 밝고 따뜻하게
RAMP={'skin':[(10,22,30),(18,50,56),(28,84,80),(48,124,104),(88,164,124),(150,208,150)],
 'red':[(40,6,18),(96,14,26),(164,28,34),(220,62,48),(250,128,84)],
 'cloth':[(62,36,30),(124,80,52),(186,136,82),(230,192,128),(255,238,196)],
 'brown':[(16,8,12),(38,20,22),(70,38,34),(112,66,48),(164,108,72)]}
def ramp(L,t):
    t=max(0,min(1,t))*(len(L)-1);i=min(int(t),len(L)-2);f=t-i
    return L[i+1] if f>.5 else L[i]
def fix(m,RG):
    m=m.convert('RGBA');w,h=m.size;p=m.load();o=Image.new('RGBA',(w,h));q=o.load()
    op=lambda x,y:0<=x<w and 0<=y<h and p[x,y][3]>120
    F={(x,y):fam(p[x,y][:3]) for y in range(h) for x in range(w) if op(x,y)}
    Lm={k:lum(p[k][:3]) for k in F}
    # 부드럽게 편 밝기: 큰 덩어리의 둥근 모양을 어림한다
    for (x,y),f in F.items():
        c=p[x,y][:3]
        edge=any(not op(x+a,y+b) for a,b in((1,0),(-1,0),(0,1),(0,-1)))
        if edge or f=='k':q[x,y]=(8,5,10,255);continue
        lo,hi=RG[f];t=(Lm[x,y]-lo)/max(1,hi-lo)
        # 같은 색 덩어리 안에서 테두리까지 거리로 그늘을 만든다: 왼쪽 위에서 빛
        def run(dx,dy,n):
            for i in range(1,n+1):
                if F.get((x+dx*i,y+dy*i))!=f:return i
            return n+1
        n=5;ul=min(run(-1,0,n),run(0,-1,n));dr=min(run(1,0,n),run(0,1,n))
        sh=0
        if dr<=2 and ul>2:sh=-.24
        elif dr<=3 and ul>4 and (x+y)%2:sh=-.2
        elif ul<=2 and dr>3:sh=.2
        elif ul==3 and dr>5 and (x+y)%2==0:sh=.14
        r=ramp(RAMP[f],.08+t*.84+sh);q[x,y]=(*[round(c[i]*(1-MIX)+r[i]*MIX) for i in range(3)],255)
    return o
def rng(L):
    D={}
    for m in L:
        for c in (z for z in m.convert('RGBA').get_flattened_data() if z[3]>120):D.setdefault(fam(c[:3]),[]).append(lum(c[:3]))
    return {f:(sorted(v)[int(len(v)*.03)],sorted(v)[int(len(v)*.97)]) for f,v in D.items()}
if __name__=='__main__':
    A=[Image.open(R+f'src_foe/deongchi_raw/{i}.png') for i in range(25)];RG=rng(A);print(RG)
    B=[fix(m,RG) for m in A]
    for i,b in enumerate(B):b.save(f'{R}frames/47_0/{i}.png')
    k=5;L=[Image.open(R+f'frames/{n}/{J[n][0][0]}').convert('RGBA') for n in('5_0','12_0')]+[A[8].convert('RGBA'),B[8],B[3],B[23],B[12]]
    W=sum(m.width*k+30 for m in L);o=Image.new('RGB',(W,96*k),(74,120,72));x=10
    for m in L:
        b=m.resize((m.width*k,m.height*k),0);o.paste(b,(x,94*k-b.height),b);x+=b.width+30
    o.save('/tmp/foe_cmp.png');print(o.size)
