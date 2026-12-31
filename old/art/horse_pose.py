"""말 베기 자세 8방향(사용자 그림 art/horse8/*.png 76×76) → 7_h 여덟 장. 순서: 동·남동·남·남서·서·북서·북·북동. 크기 그대로"""
from PIL import Image
import json,os,shutil
J=json.load(open('art/frames.json'));k='7_h';shutil.rmtree(f'art/frames/{k}',ignore_errors=True);os.makedirs(f'art/frames/{k}');J['FR'][k]=[]
for i,n in enumerate(('east','se','south','sw','west','nw','north','ne')):
    f=Image.open(f'art/horse8/{n}.png').convert('RGBA');b=f.getbbox();f.crop(b).save(f'art/frames/{k}/{i}.png');J['FR'][k].append([f'{i}.png',b[0]-38,b[1]-58])
J['TIP'][k]=[[20,-22]]*8;json.dump(J,open('art/frames.json','w'),ensure_ascii=False);print(J['FR'][k])
