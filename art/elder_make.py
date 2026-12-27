"""장로 도깨비 (사용자 그림, 168칸 gif): 52_0의 0~7 걷기, 8~15 서 있기, 16~24 발 구르기, 25~33 포효, 34~42 지팡이 내려치기 (elder_grasp.gif는 안 씀). 크기·색은 그대로 쓴다 (이미 까만 테두리와 그늘이 있다)."""
import json,os
import numpy as np
from PIL import Image,ImageSequence
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
OUT='art/frames/52_0/';os.makedirs(OUT,exist_ok=True)
rd=lambda n:[np.array(f.convert('RGBA')) for f in ImageSequence.Iterator(Image.open(f'art/src_foe/elder_{n}.gif'))]
A=rd('walk')+rd('idle')+rd('stomp')+rd('roar')+rd('slam')
for a in A:a[...,3]=np.where(a[...,3]>120,255,0);a[a[...,3]==0]=0
def ground(a):# 발 디딘 자리: 맨 아래 12줄에서 왼발·오른발 바닥을 따로 찾아 그 한가운데 (비스듬히 선 그림은 앞발과 뒷발 높이가 다르다)
    m=a[...,3]>0;bot=np.where(m.any(1))[0][-1];band=m[bot-11:bot+1];xs=np.where(band.any(0))[0];x0,x1=xs[0],xs[-1];mid=(x0+x1)//2
    yb=lambda c:max(np.where(m[:,x])[0][-1] for x in range(c[0],c[1]+1) if m[:,x].any())
    return (x0+x1)/2,(yb((x0,mid))+yb((mid+1,x1)))/2
G=[ground(a) for a in A];CUT=[0,8,16,25,34,43];AN=[]
for k in range(5):# 동작마다 기준점 하나 (장마다 바꾸면 덜덜 떨린다). 서 있기 기준을 발 구르기·포효·지팡이에도 쓴다
    q=G[CUT[k]:CUT[k+1]] if k<2 else G[8:16];AN+=[(int(round(np.median([g[0] for g in q]))),int(round(np.median([g[1] for g in q]))))]*(CUT[k+1]-CUT[k])
for f in os.listdir(OUT):os.remove(OUT+f)
L=[]
for i,a in enumerate(A):
    t=Image.fromarray(a);b=t.getbbox();t.crop(b).save(OUT+f'{i}.png');L.append([f'{i}.png',int(b[0]-AN[i][0]),int(b[1]-AN[i][1]-1+3)])
print('기준점 걷기',AN[0],'서 있기',AN[8])
s=open('art/frames.json').read();J=json.loads(s);J['FR']['52_0']=L
open('art/frames.json','w').write(json.dumps(J,separators=(',',':') if '", ' not in s[:3000] else (', ',': '),ensure_ascii='\\u' in s))
