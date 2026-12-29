"""킹덤러쉬식 시험판(1-4) 맵: 960×544 (타일 30×17), 길 폭 64 (타일 두 칸). hub/kr_1_4.webp + kr_map.json
길은 kr_map.json 의 way(가운데 줄, 점 단위)와 같다. 터(plot)는 발 자리.
쓰는 법: python3 -B tools/kr_map.py"""
import json, os, sys
from PIL import Image, ImageDraw, ImageEnhance
sys.path.insert(0, os.path.dirname(__file__))
import tilemap as M
T = 32
WAY = [(24, -5), (24, 12), (16, 12), (16, 4), (8, 4), (8, 11), (3, 11)]        # 길의 왼쪽 위 칸 (폭 두 칸)
PLOT = [(868, 214), (700, 322), (612, 206), (656, 482), (440, 322), (404, 82), (352, 224), (188, 288)]
def sh(a, b): return [(x + a, y + b) for x, y in WAY]
road = sh(0, 0) + sh(1, 0)[::-1] + sh(1, 1) + sh(0, 1)[::-1]                    # 네 줄로 훑어 두 칸 폭을 채운다
m = {'size': [30, 17], 'road': [list(p) for p in road], 'end': [70, 374], 'stone': [70, 374], 'statue': 1, 'seats': [], 'bush': [], 'spring': 1,
     'clear': [[x + d, y + e] for x, y in PLOT for d in (-26, 0, 26) for e in (-34, -10, 10)], 'keep': [[70, 372, 74, 70], [120, 510, 190, 40], [90, 30, 190, 46], [880, 24, 110, 40], [500, 262, 290, 208], [780, 300, 130, 190], [150, 250, 100, 60]],
     'deco': [['bigtree', 930, 420], ['flower', 330, 180 + 130], ['tall', 392, 214], ['bush0', 470, 236], ['rock0', 398, 372], ['flower', 648, 262], ['tall', 720, 214], ['bush0', 590, 330], ['stump', 676, 160], ['rock0', 566, 470], ['tall', 330, 440], ['flower', 420, 452], ['bush0', 214, 196], ['tall', 130, 230], ['lantern', 176, 440]]}
im, S, O, ox, oy = M.build(m, 5)
for n, x, y, w in O:                                                           # 그림자 → 물건
    t = S[n]; q = Image.new('RGBA', im.size)
    if n in ('bush0', 'bush1', 'rock0', 'lantern', 'stump', 'logh', 'logv', 'bigtree'):
        ImageDraw.Draw(q).ellipse((x - t.width * .38 + ox, y - 3 + oy, x + t.width * .38 + ox, y + 9 + oy), fill=(18, 34, 24, 120)); im = Image.alpha_composite(im, q); q = Image.new('RGBA', im.size)
    q.paste(t, (x - t.width // 2 + ox, y - t.height + 6 + oy)); im = Image.alpha_composite(im, q)
im = ImageEnhance.Color(im.convert('RGB')).enhance(.72)                        # 바닥은 차분하게: 캐릭터가 먼저 보이게
im = ImageEnhance.Brightness(im).enhance(.94)
im.save('hub/kr_1_4.webp', lossless=True, quality=100, method=6)
way = [[x * T + 16, y * T + 16] for x, y in WAY]; way[-1] = [112, 368]
json.dump({'w': 960, 'h': 544, 'ox': ox, 'oy': oy, 'way': way, 'plot': PLOT, 'stone': [70, 374]}, open('kr_map.json', 'w'))
d = ImageDraw.Draw(im); d.line([(x + ox, y + oy) for x, y in way], fill=(255, 0, 0)); [d.ellipse((x + ox - 20, y + oy - 11, x + ox + 20, y + oy + 11), outline=(255, 255, 0)) for x, y in PLOT]
d.rectangle((ox, oy, ox + 960, oy + 544), outline=(255, 255, 255)); im.save('/tmp/w/s.png'); print(im.size, os.path.getsize('hub/kr_1_4.webp'))
