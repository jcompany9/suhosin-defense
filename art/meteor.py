"""메테오 바위 그림(hub/meteor.png 48×48): 울퉁불퉁한 바위 + 달아오른 금 + 구덩이. 왼쪽 아래로 떨어지므로 그쪽이 가장 뜨겁다"""
from PIL import Image
import math,random
random.seed(5);S=48;c=(24,24);im=Image.new('RGBA',(S,S))
A=[random.uniform(-1.6,1.6) for _ in range(12)]
def rad(an):
    k=an/(2*math.pi)*12;i=int(k)%12;f=k-int(k);return 19+A[i]*(1-f)+A[(i+1)%12]*f
def inside(x,y):
    dx,dy=x-c[0],y-c[1];return math.hypot(dx,dy)<=rad(math.atan2(dy,dx)%(2*math.pi))
R=[(44,28,34),(70,44,46),(100,64,58),(134,90,72),(172,122,92)];H=[(255,250,214),(255,214,96),(255,146,44),(226,74,24),(140,30,20)]
pits=[(30,15,5),(19,13,3),(35,26,4),(24,25,4),(28,35,3),(14,22,3)]
for y in range(S):
    for x in range(S):
        if not inside(x,y):continue
        dx,dy=x-c[0],y-c[1];l=(dx-dy)/27                       # 오른쪽 위가 밝음
        v=2+l*1.5;q=R[max(0,min(4,int(round(v))))]
        for px,py,r in pits:
            d=math.hypot(x-px,y-py)
            if d<=r:q=R[0] if (x-px)-(y-py)>0 else R[1]
            elif d<=r+1.1 and (x-px)-(y-py)<0:q=R[4]
        h=(-dx+dy)/27                                            # 앞쪽(왼쪽 아래) 열기
        e=rad(math.atan2(dy,dx)%(2*math.pi))-math.hypot(dx,dy)
        g=h*7-e*.9
        if g>4.6:q=H[0]
        elif g>3.2:q=H[1]
        elif g>1.7:q=H[2]
        elif g>.3:q=H[3]
        im.putpixel((x,y),q+(255,))
# 달아오른 금
for sx,sy,a,n in((10,32,-.75,24),(18,40,-1.1,22),(8,22,-.25,16),(25,28,-.2,11)):
    x,y=sx,sy
    for i in range(n):
        a+=random.uniform(-.5,.5);x+=math.cos(a);y+=math.sin(a);X,Y=int(x),int(y)
        if inside(X,Y):
            im.putpixel((X,Y),(H[1] if i<n*.35 else H[2] if i<n*.7 else H[3])+(255,))
            if inside(X,Y+1) and i<n*.5:im.putpixel((X,Y+1),H[3]+(255,))
o=im.copy()
for y in range(S):
    for x in range(S):
        if im.getpixel((x,y))[3]==0 and any(0<=x+a<S and 0<=y+b<S and im.getpixel((x+a,y+b))[3] for a,b in((1,0),(-1,0),(0,1),(0,-1))):
            o.putpixel((x,y),((120,24,16) if (y-24)-(x-24)>6 else (12,8,12))+(255,))
o.crop(o.getbbox()).save('hub/meteor.png');print(o.getbbox())
