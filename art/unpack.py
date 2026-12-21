# 그림 묶음(sp_atlas.png + data.js)을 프레임 하나하나 PNG로 풀어 놓는다 (한 번만 쓰면 됨)
import json,os,re,sys
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
s=open('data.js').read();TIP=json.loads(re.search(r'TIP=(\{.*?\});export',s).group(1));FR=json.loads(re.search(r'FR=(\{.*\});',s).group(1))
A=Image.open('sp_atlas.png').convert('RGBA');out={}
for n,L in FR.items():
    os.makedirs(f'art/frames/{n}',exist_ok=True);out[n]=[]
    for i,(x,y,w,h,dx,dy) in enumerate(L):
        A.crop((x,y,x+w,y+h)).save(f'art/frames/{n}/{i}.png');out[n].append([f'{i}.png',dx,dy])
json.dump({'TIP':TIP,'FR':out},open('art/frames.json','w'),ensure_ascii=False,indent=0)
print(len(FR),'묶음',sum(len(v) for v in FR.values()),'프레임')
