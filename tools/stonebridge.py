"""돌다리(가로): 코드로 찍은 도트. 길 폭을 꽉 채운다. tools/boards.py 가 냇가 건너는 곳에 놓는다 (2026-12-30, 사용자)"""
import random
from PIL import Image, ImageDraw
K=(38,24,34,255);C={'hi':(222,220,214,255),'l':(190,188,190,255),'m':(162,162,172,255),'d':(130,134,150,255),'dd':(98,92,112,255),'x':(66,54,74,255),'g':(122,176,92,255),'gd':(83,132,73,255)}
def stone_ew():
    """돌다리: 길 폭(43점)을 꽉 채우는 너럭돌 바닥, 위아래 낮은 돌난간, 앞쪽에 물이 지나는 무지개 구멍"""
    W,H=92,78;im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);r=random.Random(4);hump=lambda x:round(4*(1-((x-W/2)/(W/2))**2))  # 가운데가 살짝 솟음
    top,bot=16,58
    # 앞면(홍예): 바닥 아래로 드러난 돌벽
    for x in range(4,W-4):
        h=hump(x);y0=bot-h+4
        for y in range(y0,y0+13):
            c=C['d'] if (y-y0)<2 else C['dd']
            if (x+(((y-y0)//5)%2)*5)%10==0 or (y-y0)%5==4:c=C['x']
            im.putpixel((x,y),c)
        im.putpixel((x,y0+13),K)
    for cx in(46,):  # 물 구멍
        for x in range(cx-19,cx+20):
            q=1-((x-cx)/19.5)**2;hh=round(12*q**.5)if q>0 else 0
            for y in range(76-0-hh-4,76):
                if 0<=y<H:
                    e=y==76-hh-4
                    im.putpixel((x,y),K if e else (40,74,104,255) if y<76-hh+1 else (66,128,160,255) if y<72 else (0,0,0,0))
    # 바닥 너럭돌
    for x in range(3,W-3):
        h=hump(x)
        for y in range(top-h,bot-h+4):
            row=(y-(top-h))//11;off=(row%2)*8;q=(x+off)%17;s=(y-(top-h))%11
            n=(x+off)//17*7+row*13
            c=(C['l'],C['m'],C['l'],(176,172,176,255))[n%4]
            if q==0 or s==10:c=C['dd']
            elif q==1 or s==0:c=C['hi']
            elif q==16 or s==9:c=C['d']
            elif r.random()<.05:c=C['d']
            im.putpixel((x,y),c)
    # 난간: 돌기둥과 가로돌
    def rail(y,front):
        for x in range(3,W-3):
            h=hump(x);b=y-h
            for k,c in enumerate((K,C['hi'],C['l'],C['m'],C['d'],K)):im.putpixel((x,b+k),c)
            if front:
                im.putpixel((x,b+6),K)
        for px in(4,25,46,67,88):
            X=min(max(px,4),W-5);b=y-hump(X)
            d.rectangle((X-4,b-7,X+3,b+8),fill=K);d.rectangle((X-3,b-3,X+2,b+7),fill=C['m']);d.rectangle((X-3,b-3,X-2,b+7),fill=C['hi']);d.rectangle((X+2,b-3,X+2,b+7),fill=C['dd'])
            d.rectangle((X-3,b-8,X+2,b-4),fill=K);d.rectangle((X-2,b-7,X+1,b-5),fill=C['l']);d.point((X-2,b-7),fill=C['hi']);d.point((X-1,b-7),fill=C['hi'])  # 연꽃 봉오리
    rail(top-3,0);rail(bot,1)
    # 이끼
    for x,y,n in((10,56,5),(33,52,4),(60,53,6),(80,57,4),(20,13,4),(72,11,5),(52,30,3),(30,41,3),(9,66,6),(76,66,5)):
        for i in range(n):
            X,Y=x+i,y-hump(x)+4+(i%2)
            if im.getpixel((X,Y))[3]:im.putpixel((X,Y),C['g'] if i%3 else C['gd'])
    return im
