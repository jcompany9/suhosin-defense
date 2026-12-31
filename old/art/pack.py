# 프레임 PNG들(art/frames/이름/번호.png) + art/frames.json → sp_atlas.png + data.js
# 새 그림 넣기: art/frames/<이름>/ 에 PNG를 넣고 frames.json의 FR에 ["파일",dx,dy] 를 추가한 뒤 python3 art/pack.py
#  dx,dy = 그림 왼쪽 위 모서리가 캐릭터 발밑(기준점)에서 얼마나 떨어졌는지. 보통 dx=-폭/2, dy=-높이+3
#  그림은 절대 늘리거나 줄이지 않는다 (원래 크기 그대로)
import json,os,numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
J=json.load(open('art/frames.json'));fr=[]
for n,L in J['FR'].items():
    for f,dx,dy in L:
        a=np.array(Image.open(f'art/frames/{n}/{f}').convert('RGBA'));fr.append((n,a,dx,dy))
AW=2048;GP=1;uq={};F={};L=[]
for n,s,dx,dy in fr:
    k=(s.shape,s.tobytes())
    if k not in uq:uq[k]=len(L);L.append(s)
    F.setdefault(n,[]).append([uq[k],dx,dy])
o=sorted(range(len(L)),key=lambda k:(-L[k].shape[0],-L[k].shape[1]));x=y=1;rh=0;P={}
for k in o:
    h,w=L[k].shape[:2]
    if x+w+1>AW:x=1;y+=rh+GP;rh=0
    P[k]=(x,y);x+=w+GP;rh=max(rh,h)
A=np.zeros((y+rh+1,AW,4),np.uint8)
for k,s in enumerate(L):h,w=s.shape[:2];A[P[k][1]:P[k][1]+h,P[k][0]:P[k][0]+w]=s
G={n:[[*P[k],L[k].shape[1],L[k].shape[0],dx,dy] for k,dx,dy in v] for n,v in F.items()}
Image.fromarray(A).save('sp_atlas.png',compress_level=9);d=lambda v:json.dumps(v,separators=(',',':'))
open('data.js','w').write(f'export const TIP={d(J["TIP"])};export const FR={d(G)};')
print('묶음 다시 만듦:',len(G),'개',A.shape[1],'x',A.shape[0])

# 맹수 호랑이의 빨간 그림판(hub/atlas_tred.png): 본 묶음과 칸 자리가 똑같아야 해서 여기서 늘 같이 만든다. 원본 art/frames_red/<이름>/<번호>.png
R=np.zeros_like(A)
for n in sorted(os.listdir('art/frames_red')):
    for (f,_,_),(x,y,w,h,_,_) in zip(J['FR'][n],G[n]):
        r=np.array(Image.open(f'art/frames_red/{n}/{f}').convert('RGBA'));assert r.shape[:2]==(h,w),(n,f,'빨간 그림 크기가 다름');R[y:y+h,x:x+w]=r
R=R[:np.flatnonzero(R[...,3].any(1))[-1]+1];Image.fromarray(R).save('hub/atlas_tred.png',compress_level=9);print('빨간 호랑이 판',R.shape[1],'x',R.shape[0])
