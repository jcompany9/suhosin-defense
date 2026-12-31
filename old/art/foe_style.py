"""적 그림을 지신 화풍으로 칠한다: 까만 테두리, 왼쪽 위 빛, 오른쪽 아래 촘촘한 그늘 (칠하는 법은 oedari_make.paint).
처음 돌릴 때 지금 그림을 art/src_foe/raw/<이름>/ 에 원본으로 남기고, 늘 그 원본에서 다시 칠한다 (여러 번 돌려도 같은 결과).
그림을 새로 뽑았으면 raw/<이름>을 지우고 돌린다. 크기와 기준점은 그대로라 frames.json은 안 바뀐다. 끝나면 python3 art/pack.py"""
import os,shutil,sys
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from oedari_make import paint
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
SETS=['42_0','43_0','45_0','45_1','48_0','49_0'] # 짚단, 빗자루, 북, 항아리(둘), 두억시니, 달걀귀신. 덩치(47)는 foe_repaint.py, 외다리(46)는 oedari_make.py
import json
from PIL import ImageSequence
def nolegs(a):# 항아리: 다리를 잘라 내고 밑을 둥글게 채운다 → 떠다니는 솥
    m=a[...,3]>120;H,W=m.shape
    def run(y):# 그 줄에서 가장 긴 덩어리
        b=(0,0,-1);x=0
        while x<W:
            if m[y,x]:
                e=x
                while e<W and m[y,e]:e+=1
                if e-x>b[0]:b=(e-x,x,e-1)
                x=e
            else:x+=1
        return b
    wmax=max(run(y)[0] for y in range(H));yb=max(y for y in range(H) if run(y)[0]>=wmax*.6);_,x0,x1=run(yb)
    o=np.zeros((yb+5,W,4),np.uint8);o[:yb+1]=a[:yb+1]
    for k,ins in enumerate((2,5,8,12)):o[yb+1+k,x0+ins:x1+1-ins]=(23,22,36,255)
    return o
def drum():# 북: 다리 없는 원본(buk_beat.gif, 사용자 그림)으로 떠다니는 북을 만든다. 0~8 떠다니기, 9~13 북 치기
    F=[np.array(f.convert('RGBA')) for f in ImageSequence.Iterator(Image.open('art/src_foe/buk_beat.gif'))]
    for f in F:f[...,3]=np.where(f[...,3]>120,255,0);f[f[...,3]==0]=0
    al=np.max([f[...,3] for f in F],0);ys,xs=np.where(al>0);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    seq=[0,0,0,1,2,3,2,1,0]+[0,1,2,3,4];d='art/frames/44_0/'
    for f in os.listdir(d):os.remove(d+f)
    for i,k in enumerate(seq):Image.fromarray(paint(F[k][y0:y1,x0:x1])).save(d+f'{i}.png')
    s=open('art/frames.json').read();J=json.loads(s);J['FR']['44_0']=[[f'{i}.png',int(-(x1-x0)//2),int(-(y1-y0))] for i in range(len(seq))]
    open('art/frames.json','w').write(json.dumps(J,separators=(',',':') if '", ' not in s[:3000] else (', ',': '),ensure_ascii='\\u' in s));print('44_0 북',len(seq),'장',(x1-x0,y1-y0))
drum()
for n in SETS:
    src=f'art/frames/{n}/';raw=f'art/src_foe/raw/{n}/'
    if not os.path.isdir(raw):shutil.copytree(src,raw)
    for f in sorted(os.listdir(raw)):
        a=np.array(Image.open(raw+f).convert('RGBA'));a[...,3]=np.where(a[...,3]>120,255,0);a[a[...,3]==0]=0
        if n=='45_0' or n=='45_1' and int(f.split('.')[0])<3:a=nolegs(a)
        Image.fromarray(paint(a)).save(src+f)
    print(n,len(os.listdir(raw)),'장')
