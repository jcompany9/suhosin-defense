"""장승 타워 그림: 지형 그림(장승·솟대)을 원래 크기 그대로 모아 붙인다 → hub/tw_js.png (한 칸 56×72, 1~3단계)
쓰는 법: python3 -B tools/jangseung.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import props, spring
S = {**props.all_props(), **spring.load()}
W, H = 56, 72; o = Image.new('RGBA', (W * 3, H))
def stones(im, xs, y):  # 밑동을 받치는 돌
    d = ImageDraw.Draw(im)
    for x, r in xs: d.ellipse((x - r - 1, y - 5, x + r + 1, y + 4), fill=(28, 24, 26, 255)); d.ellipse((x - r, y - 4, x + r, y + 3), fill=(122, 124, 126, 255)); d.ellipse((x - r + 1, y - 4, x + r - 2, y), fill=(168, 172, 170, 255))
for k in range(3):
    c = Image.new('RGBA', (W, H)); j = S['js']; put = lambda im, x, y: c.alpha_composite(im, (x, y - im.height))
    if k == 2: put(S['sd'], 14, H - 10)
    if k == 0: put(j, 18, H - 4)
    else: put(j, 6, H - 6); put(j.transpose(Image.FLIP_LEFT_RIGHT), 30, H - 6)
    stones(c, [(20, 5), (36, 5), (28, 6)] if k == 0 else [(8, 5), (48, 5), (18, 6), (38, 6), (28, 6)], H - 5)
    o.paste(c, (k * W, 0))
o.save('hub/tw_js.png'); o.resize((W * 12, H * 4), 0).save('/tmp/tw.png')
