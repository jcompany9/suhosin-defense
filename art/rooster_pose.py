"""닭 스킬 자세: 부채 휘두르기(rooster_swing_src.gif 아홉 장 중 0·2·3·4만) → 10_f, 하늘 부르기(rooster_cast_src.png) → 10_c. 크기 그대로, 두 발 가운데를 자리에 맞춤"""
from PIL import Image
import json,os
J=json.load(open('art/frames.json'))
def add(key,L,cx,by):
    os.makedirs(f'art/frames/{key}',exist_ok=True);out=[]
    for i,f in enumerate(L):b=f.getbbox();f.crop(b).save(f'art/frames/{key}/{i}.png');out.append([f'{i}.png',b[0]-cx,b[1]-by])
    J['FR'][key]=out;J['TIP'][key]=[[20,-22]]*len(L);print(key,out)
im=Image.open('art/rooster_swing_src.gif');L=[]
for i in(0,2,3,4):im.seek(i);L.append(im.convert('RGBA'))
add('10_f',L,35,54)
for i,k in((2,-1),(3,-2)):J['FR']['10_f'][i][1]+=k   # 몸이 앞으로 쏠린 장은 머리·몸통 가운데가 맞게 당김
add('10_c',[Image.open('art/rooster_cast_src.png').convert('RGBA')],31,50)
json.dump(J,open('art/frames.json','w'),ensure_ascii=False)
