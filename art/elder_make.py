"""장로 도깨비 (사용자 그림, 168칸 gif): 52_0의 0~7 걷기, 8~15 서 있기, 16~24 발 구르기, 25~33 포효, 34~42 지팡이 내려치기 (elder_grasp.gif는 안 씀). 크기·색은 그대로 쓴다 (이미 까만 테두리와 그늘이 있다)."""
import json,os
import numpy as np
from PIL import Image,ImageSequence
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
OUT='art/frames/52_0/';os.makedirs(OUT,exist_ok=True)
rd=lambda n:[np.array(f.convert('RGBA')) for f in ImageSequence.Iterator(Image.open(f'art/src_foe/elder_{n}.gif'))]
A=rd('walk')+rd('idle')+rd('stomp')+rd('roar')+rd('slam')
for a in A:a[...,3]=np.where(a[...,3]>120,255,0);a[a[...,3]==0]=0
foot=max(np.where(a[...,3].any(1))[0][-1] for a in A[8:16]);cx=int(np.mean([np.where(a[foot-2:foot+1,:,3].any(0))[0].mean() for a in A[8:16]]))
for f in os.listdir(OUT):os.remove(OUT+f)
L=[]
for i,a in enumerate(A):
    t=Image.fromarray(a);b=t.getbbox();t.crop(b).save(OUT+f'{i}.png');L.append([f'{i}.png',int(b[0]-cx),int(b[1]-foot-1+3)])
s=open('art/frames.json').read();J=json.loads(s);J['FR']['52_0']=L
open('art/frames.json','w').write(json.dumps(J,separators=(',',':') if '", ' not in s[:3000] else (', ',': '),ensure_ascii='\\u' in s));print(len(L),L[0],L[20],'발',foot,cx)
