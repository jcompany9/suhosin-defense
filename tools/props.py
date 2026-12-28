"""지형 그림: 장승(받은 그림), 솟대·돌탑(여기서 그린 임시 그림), 낮은 언덕. 나무는 art/props 의 받은 그림."""
import math, os, random
from PIL import Image, ImageDraw
from tiles import ST, WD, GR, ball, pnoise
D = os.path.join(os.path.dirname(__file__), '..', 'art', 'props')
OUT = (24, 18, 22, 255)
SHADOW = ('js', 'sd', 'dt', 'pink', 'deep', 'wood')  # 그림에 그림자가 없어서 맵에 깔아 주는 것


def load(n): return Image.open(os.path.join(D, n + '.png')).convert('RGBA')


def line_out(im):
    """바깥에 어두운 테두리 한 줄"""
    o = im.copy(); p, q = im.load(), o.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            if not p[x, y][3] and any(0 <= x + a < W and 0 <= y + b < H and p[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = OUT
    return o


def sotdae():
    """솟대: 긴 장대 끝에 나무 새"""
    im = Image.new('RGBA', (30, 52)); d = ImageDraw.Draw(im)
    for y in range(13, 50):
        for x, c in ((14, WD[4]), (15, WD[3]), (16, WD[1])): im.putpixel((x + (1 if y > 34 else 0), y), c + (255,))
    for y in (22, 23, 24): d.line((13, y, 17, y), fill=((206, 60, 48) if y != 23 else (240, 226, 190)) + (255,))  # 오방색 천
    d.polygon([(18, 23), (23, 27), (19, 27)], fill=(206, 60, 48, 255)); d.polygon([(18, 25), (22, 33), (19, 31)], fill=(70, 110, 190, 255))
    d.polygon([(4, 9), (9, 7), (21, 7), (25, 10), (18, 13), (9, 13)], fill=WD[4] + (255,))  # 몸
    d.line((9, 13, 19, 13), fill=WD[2] + (255,)); d.line((9, 7, 19, 7), fill=WD[5] + (255,)); d.line((3, 8, 8, 9), fill=WD[3] + (255,)); d.line((2, 7, 6, 8), fill=WD[3] + (255,))  # 꼬리
    d.rectangle((21, 3, 25, 8), fill=WD[4] + (255,)); d.line((21, 3, 25, 3), fill=WD[5] + (255,)); d.line((26, 5, 28, 6), fill=(224, 170, 70, 255)); im.putpixel((24, 5), OUT)
    return line_out(im)


def doltap():
    """돌탑: 납작한 돌을 쌓아 올린 탑"""
    im = Image.new('RGBA', (36, 48)); px = im.load(); r = random.Random(7)
    for cx, cy, rx, ry in ((18, 41, 15, 6), (17, 33, 12, 5), (19, 26, 10, 5), (17, 19, 8, 4), (18, 13, 6, 3), (18, 8, 4, 3)):
        for y in range(cy - ry - 1, cy + ry + 2):
            for x in range(cx - rx - 1, cx + rx + 2):
                if not (0 <= x < 36 and 0 <= y < 48): continue
                k = math.hypot((x - cx) / (rx + .3), (y - cy) / (ry + .3))
                if k > 1: continue
                v = 3.2 - (y - cy) / ry * 1.6 - (x - cx) / rx * .8 + r.uniform(-.35, .35)
                px[x, y] = (ST[max(1, min(5, int(v)))] if k < .9 or y < cy else ST[1]) + (255,)
        if rx > 7: px[cx + rx // 2, cy - 1] = GR[3] + (255,); px[cx + rx // 2 + 1, cy - 1] = GR[4] + (255,)
    return line_out(im)


def mound():
    """낮은 바위 언덕 (72×52): 큰 바위를 놓을 데가 없는 판에"""
    W, H = 72, 52; im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(4); n = pnoise(61, 4, W, H); cx = 35.5
    F = [(8, 30, 3), (20, 38, 4), (33, 34, 3), (46, 40, 2), (58, 32, 1), (66, 38, 1)]
    ins = lambda x, y, cy, rx, ry: math.hypot((x - cx) / rx, (y - cy) / ry) <= 1 + .07 * math.sin(math.atan2(y - cy, x - cx) * 5 + 1)
    for y in range(H):
        for x in range(W):
            if ins(x, y, 15, 27, 11):
                c = 4 if n[y, x] > .3 else 3
                if not ins(x, y + 1, 15, 27, 11): c = 5
                elif not ins(x, y - 1, 15, 27, 11): c = 2
                px[x, y] = ST[c] + (255,)
            elif any(ins(x, y, 15 + k, 27 + 5 * k / 20, 11) for k in range(1, 21)):
                L = sorted((abs(x - a + (n[y, x] - .5) * 6) + abs(y - b) * .4, c) for a, b, c in F); c = L[0][1]
                if L[1][0] - L[0][0] < 1.2: c = 1
                elif n[y, x] > .74: c += 1
                if y > 38: c = max(0, c - 1)
                px[x, y] = ST[min(5, c)] + (255,)
    for x in range(3, 69):
        low = max((y for y in range(H) if px[x, y][3]), default=0)
        if low and r.random() < .6:
            for k in range(r.randrange(2, 6)):
                if low + 2 - k < H: px[x, low + 2 - k] = GR[1 if k == 0 else 2 if k < 3 else 4] + (255,)
    for _ in range(5):
        x, y = r.randrange(16, 54), r.randrange(9, 20)
        for _ in range(6): px[x + r.randrange(-2, 3), y + r.randrange(-1, 2)] = GR[r.choice((3, 4))] + (255,)
    return im


def all_props(): return dict(js=load('jangseung'), sd=sotdae(), dt=doltap(), mound=mound(), pink=load('cherry_light'), deep=load('cherry_deep'), wood=load('forest'))


if __name__ == '__main__':
    P = all_props(); o = Image.new('RGBA', (420, 80), (52, 92, 58, 255)); x = 6
    for k, v in P.items(): o.alpha_composite(v, (x, 74 - v.height)); x += v.width + 8
    o.resize((1260, 240), 0).save('/tmp/w/props.png')
