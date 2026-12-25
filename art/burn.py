"""화상 부채질 불(burn_src.gif 64×64 아홉 장) → hub/burn.png 27×37 아홉 칸. 크기 그대로, 떠 있는 까만 점 부스러기만 지움"""
from PIL import Image
im=Image.open('art/burn_src.gif');s=Image.new('RGBA',(27*9,37))
for i in range(9):
    im.seek(i);f=im.convert('RGBA');seen=set()
    for y0 in range(64):
        for x0 in range(64):
            if(x0,y0)in seen or not f.getpixel((x0,y0))[3]:continue
            q=[(x0,y0)];seen.add((x0,y0));L=[]
            while q:
                x,y=q.pop();L.append((x,y))
                for a in(-1,0,1):
                    for b in(-1,0,1):
                        p=(x+a,y+b)
                        if 0<=p[0]<64 and 0<=p[1]<64 and p not in seen and f.getpixel(p)[3]:seen.add(p);q.append(p)
            if len(L)<14 and all(max(f.getpixel(p)[:3])<60 for p in L):
                for p in L:f.putpixel(p,(0,0,0,0))
    s.paste(f.crop((18,13,45,50)),(i*27,0))
s.save('hub/burn.png')
