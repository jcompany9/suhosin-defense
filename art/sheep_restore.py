"""양(마검사) 그림을 옛 묶음(커밋 7e9a0ff의 sp_atlas.png·data.js)에서 꺼내 art/frames에 넣는다. pack.py가 다시 만들어도 안 사라지게.
쓰는 법: python3 art/sheep_restore.py 옛data.js 옛sp_atlas.png"""
import json,os,shutil,sys
from PIL import Image
s=open(sys.argv[1]).read();A=Image.open(sys.argv[2]).convert('RGBA')
def g(n):i=s.find(f'export const {n}=')+len(f'export const {n}=');return json.JSONDecoder().raw_decode(s[i:])[0]
F,T=g('FR'),g('TIP');J=json.load(open('art/frames.json'))
for k in [p+q for p in('','t0_','t2_') for q in('8_0','8_1','8_s')]:
    shutil.rmtree(f'art/frames/{k}',ignore_errors=True);os.makedirs(f'art/frames/{k}');J['FR'][k]=[]
    for i,(x,y,w,h,dx,dy) in enumerate(F[k]):A.crop((x,y,x+w,y+h)).save(f'art/frames/{k}/{i}.png');J['FR'][k].append([f'{i}.png',dx,dy])
    if k in T:J['TIP'][k]=T[k]
json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
