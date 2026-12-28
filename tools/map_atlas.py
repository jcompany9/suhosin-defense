"""맵 만들기 화면(map_ed)이 쓰는 그림 묶음: 타일·나무·지형 → map_ed/atlas.png, atlas.json
쓰는 법: python3 -B tools/map_atlas.py (타일이나 나무 그림을 바꿨을 때만)"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import tiles, props, spring
S = {**tiles.main(), **props.all_props(), **spring.load()}
S['stone'] = Image.open('hub/sg_carrot.png').convert('RGBA').crop((0, 0, 128, 128))
S['king'] = Image.open('hub/sg_king.png').convert('RGBA').crop((0, 0, 128, 128))
import numpy as np
for d in range(1, 15):  # 물이나 절벽 위로 지나는 길: 흙만 남긴 타일
    t = S[f'dirt{d:02d}'].copy(); t.putalpha(Image.fromarray(((tiles.corner_field(d)[3:-3, 3:-3] > .5) * 255).astype('uint8'))); S[f'dm{d:02d}'] = t
S['dm15'] = S['dirt15']
N = [f'dm{d:02d}' for d in range(1, 16)] + [f'{k}{d:02d}' for k in ('water', 'cliff') for d in range(1, 16)] + ['brh', 'brv', 'fall'] + [f'grass{k}' for k in range(4)] + [f'dirt{m:02d}{v}' for m in range(1, 16) for v in ('', 'b', 'c')] + ['white', 'yellow', 'petal', 'pink', 'deep', 'wood', 'bush0', 'bush1', 'rock0', 'bigtree', 'lantern', 'stump', 'logh', 'logv', 'flower', 'tall', 'petals', 'hill', 'mound', 'js', 'sd', 'dt', 'stone', 'king']
x = y = h = 0; J = {}; o = Image.new('RGBA', (640, 1024))
for n in sorted(N, key=lambda n: -S[n].height):
    t = S[n]
    if x + t.width > 640: x, y, h = 0, y + h, 0
    o.paste(t, (x, y)); J[n] = [x, y, t.width, t.height]; x += t.width; h = max(h, t.height)
os.makedirs('map_ed', exist_ok=True); o.crop((0, 0, 640, y + h)).save('map_ed/atlas.png'); json.dump(J, open('map_ed/atlas.json', 'w'), separators=(',', ':')); print(len(J), y + h)
