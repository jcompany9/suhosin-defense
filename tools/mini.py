"""새 그림체(세로 360칸, 토끼 기준) 그림 묶음 → hub/mini.png + mini.json, 맵 hub/kr_1_4.webp
사용자 그림: 토끼 art/mini/myo/*.png (한 칸 64×64, 발 (32,54)). 장승은 art/mini/totem, 물건과 바닥은 art/mini/map. 병사와 적은 여기서 그리는 임시 그림이고,
정식 그림이 오면 art/mini/<이름>/ 에 넣고 load()로 바꿔 끼운다. 맵 길과 터는 kr_map.json (tools/kr_map.py 의 WAY·PLOT, 960×544) 을 2/3 로 줄여 쓴다.
쓰는 법: python3 -B tools/mini.py"""
import json, math, random
from PIL import Image, ImageDraw
K = (38, 24, 34); INK = (52, 48, 64); INK2 = (92, 88, 110); W = (255, 250, 238); RED = (206, 62, 52); GOLD = (240, 190, 76)
WD = ((142, 86, 48), (190, 124, 68), (226, 168, 102)); DK = ((78, 48, 42), (116, 72, 54), (154, 100, 70)); RD = ((150, 34, 40), (206, 62, 52), (238, 108, 78)); LT = ((186, 132, 88), (226, 178, 124), (246, 212, 164))
def new(w, h): im = Image.new('RGBA', (w, h)); return im, ImageDraw.Draw(im)
def out(im, c=K):
    w, h = im.size; o = Image.new('RGBA', (w + 2, h + 2)); a = im.load(); p = o.load()
    for y in range(h):
        for x in range(w):
            if a[x, y][3]:
                for dx, dy in ((0, 1), (2, 1), (1, 0), (1, 2)): p[x + dx, y + dy] = (*c, 255)
    o.alpha_composite(im, (1, 1)); return o
def R(d, x, y, w, h, c): d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)
def tri(d, x, y, w, h, c): R(d, x, y, w, h, c[1]); R(d, x, y, 2, h, c[2]); R(d, x + w - 3, y, 3, h, c[0])
def eye(d, x, y, s=5, look=0, lid=0, lc=None):
    R(d, x, y, s, s, W); R(d, x + 1 + look, y + 1, 3, s - 1, K); R(d, x + 1 + look, y + 1, 1, 1, (255, 255, 255))
    if lid: R(d, x, y, s, lid, lc)
A = {}  # 이름 → (그림, 기준점 x, y)
def add(n, im, ax, ay): A[n] = (im, ax, ay)
# ── 장승: 사용자 그림 art/mini/totem/totem_*.png (한 칸 96×96, 4×5, 발 (48,88), 0~7 대기, 8~19 공격) ──
def key(f, c):  # 바탕색을 지우고 읽는다
    im = Image.open(f).convert('RGBA'); im.putdata([(0, 0, 0, 0) if q[:3] == c else q for q in im.getdata()]); return im
import os
for t in json.load(open('jangseung.json'))['totems']:  # 단계 그림은 totem_이름_2.png, _3.png. 없으면 1단계 그림을 쓴다 (kr.js 가 발밑 장식을 붙인다)
    for l in (1, 2, 3):
        f = t['spritePath'] if l == 1 else t['spritePath'].replace('.png', f'_{l}.png')
        if not os.path.exists(f): continue
        _im = key(f, (0, 255, 0))
        for i in range(20):
            c = _im.crop((i % 4 * 96, i // 4 * 96, i % 4 * 96 + 96, i // 4 * 96 + 96))
            b = c.getbbox(); add(f"{t['id']}{l}_{i}", c.crop(b), 48 - b[0], 88 - b[1])
for l in (1, 2, 3):  # 나무 병사 정식 그림(한 칸 64×64, 4×7, 발 (32,55))이 오면 이걸 쓴다
    f = f'art/mini/minion/minion_{l}.png'
    if os.path.exists(f):
        _im = key(f, (0, 255, 0))
        for i in range(28):
            c = _im.crop((i % 4 * 64, i // 4 * 64, i % 4 * 64 + 64, i // 4 * 64 + 64)); b = c.getbbox()
            if b: add(f'mn{l - 1}_{i}', c.crop(b), 32 - b[0], 55 - b[1])
# ── 병사와 적: p 는 걷기 0~3, 머리는 바퀴마다 한 칸 들썩 ──
LG = ((-2, 2, 0, 0), (0, 0, 1, 0), (2, -2, 0, 0), (0, 0, 0, 1)); BB = (0, -1, 0, -1)
def man(l, p, at=0):
    im, d = new(26, 25); b = BB[p] + 3; a = LG[p]; x = 5
    R(d, x + 2 + a[0], 20 - a[2], 3, 4, WD[0]); R(d, x + 7 + a[1], 20 - a[3], 3, 4, WD[0]); tri(d, x, 3 + b, 12, 15, WD); R(d, x, 2 + b, 12, 3, WD[2]); R(d, x + 3, 2 + b, 5, 1, WD[0])
    eye(d, x + 2, 9 + b, 3); eye(d, x + 7, 9 + b, 3); R(d, x + 4, 14 + b, 4, 1, K)
    if l == 0: R(d, x + 6, 0 + b, 1, 2, (78, 140, 66)); R(d, x + 7, -1 + b, 3, 2, (128, 190, 84))
    else: R(d, x, 5 + b, 12, 2, RED); R(d, x - 2, 6 + b, 2, 1, RED); R(d, x - 3, 7 + b, 2, 1, RED)
    if l == 2: R(d, x - 2, 2 + b, 16, 2, INK); R(d, x + 2, -2 + b, 8, 4, INK); R(d, x + 3, -2 + b, 2, 3, INK2)
    if at: X = 14 if at == 1 else 12; R(d, X - (0 if at == 2 else 8), 13 + b, 14 if at == 2 else 12, 1, DK[2]); R(d, 23 if at == 2 else 16, 13 + b, 3, 1, (236, 240, 244)); R(d, x + 11, 12 + b, 2, 2, WD[1])
    else: R(d, 20, 3 + b, 1, 18, DK[2]); R(d, 20, 0 + b, 1, 4, (236, 240, 244)); R(d, 18, 11 + b, 2, 2, WD[1])
    return out(im)
for l in range(3):
    for p in range(4): add(f'man{l}_{p}', man(l, p), 12, 25)
    add(f'man{l}_4', man(l, 0, 1), 12, 25); add(f'man{l}_5', man(l, 0, 2), 12, 25)
def straw(p):
    im, d = new(22, 24); Y = ((176, 120, 44), (226, 172, 70), (250, 216, 124)); b = BB[p] + 2; a = LG[p]
    R(d, 6 + a[0], 18 - a[2], 3, 5, Y[0]); R(d, 13 + a[1], 18 - a[3], 3, 5, Y[0])
    for x, h in ((4, 5), (7, 2), (10, 0), (13, 3), (16, 5)): R(d, x, h + b, 2, 8, Y[1]); R(d, x, h + b, 1, 8, Y[2])
    d.rounded_rectangle((3, 6 + b, 18, 16 + b), 3, fill=Y[1]); R(d, 4, 8 + b, 2, 7, Y[2]); R(d, 16, 8 + b, 3, 8, Y[0]); eye(d, 7, 9 + b, 4, 1); eye(d, 13, 9 + b, 4, 1); R(d, 4, 15 + b, 14, 2, RED); return out(im)
def dok(p, c, lid=0):
    im, d = new(32, 33); b = BB[p] + 2; a = LG[p]; H = (44, 40, 60); x = 3
    R(d, x + 9 + a[0], 26 - a[2], 4, 5, c[1]); R(d, x + 16 + a[1], 26 - a[3], 4, 5, c[0]); d.rounded_rectangle((x + 5, 7 + b, x + 21, 19 + b), 4, fill=c[1]); R(d, x + 6, 9 + b, 2, 8, c[2]); R(d, x + 19, 9 + b, 3, 9, c[0])
    if lid: IR = ((44, 48, 62), (78, 84, 104), (134, 144, 166)); d.ellipse((x + 2, 0 + b, x + 24, 14 + b), fill=IR[1]); R(d, x + 2, 8 + b, 23, 3, IR[0]); d.arc((x + 5, 2 + b, x + 18, 12 + b), 180, 270, fill=IR[2]); R(d, x + 11, -1 + b, 5, 3, IR[0]); R(d, x + 3, 11 + b, 21, 1, c[1])
    else: R(d, x + 5, 6 + b, 17, 5, H); R(d, x + 4, 9 + b, 3, 5, H); R(d, x + 8, 4 + b, 4, 3, H); R(d, x + 15, 4 + b, 5, 3, H); R(d, x + 12, 0 + b, 3, 6, (255, 226, 150)); R(d, x + 14, 1 + b, 1, 5, (214, 160, 80))
    eye(d, x + 10, 12 + b, 4, 1); eye(d, x + 17, 12 + b, 4, 1); R(d, x + 11, 17 + b, 8, 1, K); R(d, x + 17, 16 + b, 2, 2, W); tri(d, x + 8, 19 + b, 11, 6, c); R(d, x + 8, 23 + b, 11, 3, (226, 150, 60)); R(d, x + 9, 24 + b, 2, 1, (120, 66, 30)); R(d, x + 14, 24 + b, 2, 1, (120, 66, 30))
    if lid: d.ellipse((x + 14, 15 + b, x + 26, 28 + b), fill=IR[0]); d.ellipse((x + 15, 16 + b, x + 25, 27 + b), fill=IR[1]); d.arc((x + 16, 17 + b, x + 23, 25 + b), 160, 280, fill=IR[2]); R(d, x + 19, 20 + b, 3, 3, IR[2])
    else: R(d, x + 19, 19 + b, 3, 4, c[0]); R(d, x + 1, 8 + b, 5, 9, DK[2]); R(d, x + 1, 8 + b, 1, 9, (196, 140, 98)); R(d, x + 3, 17 + b, 2, 7, DK[1]); R(d, x + 2, 10 + b, 1, 1, K); R(d, x + 4, 13 + b, 1, 1, K); R(d, x + 2, 19 + b, 5, 4, c[1])
    return out(im)
def fox(p):
    im, d = new(34, 21); O = ((196, 84, 40), (238, 130, 58), (255, 176, 96)); b = (0, -1, 0, 1)[p] + 1; e = ((0, 6), (3, 3), (6, 0), (3, 3))[p]
    for x, q in ((9, e[0]), (12, e[1]), (19, e[1]), (22, e[0])): R(d, x + q - 3, 15, 2, 5 if p % 2 else 4, O[0]); R(d, x + q - 3, 18, 2, 2, INK)
    d.ellipse((0, 3 + b, 11, 11 + b), fill=O[1]); R(d, 0, 4 + b, 4, 5, W); d.rounded_rectangle((8, 8 + b, 24, 16 + b), 3, fill=O[1]); R(d, 9, 9 + b, 14, 2, O[2]); R(d, 12, 15 + b, 10, 2, W)
    d.rounded_rectangle((19, 4 + b, 30, 14 + b), 3, fill=O[1]); R(d, 20, 1 + b, 3, 5, O[1]); R(d, 26, 1 + b, 3, 5, O[1]); R(d, 21, 2 + b, 1, 3, INK); R(d, 27, 2 + b, 1, 3, INK); R(d, 24, 11 + b, 8, 3, W); R(d, 32, 10 + b, 1, 2, K); R(d, 26, 7 + b, 1, 3, K); return out(im)
def wisp(p):
    im, d = new(18, 24); B = ((40, 100, 210), (66, 150, 240), (140, 220, 255)); s = (0, 1, 0, -1)[p]
    d.ellipse((2, 9, 15, 21), fill=B[1]); R(d, 6 + s, 3, 5, 9, B[1]); R(d, 8 + s * 2, 0, 2, 5, B[1]); R(d, 3 - s, 7, 2, 4, B[1]); R(d, 13 - s, 6, 2, 5, B[1]); d.ellipse((4, 11, 13, 20), fill=B[2]); d.ellipse((5, 12, 12, 19), fill=(238, 252, 255)); R(d, 7, 14, 1, 3, K); R(d, 11, 14, 1, 3, K); return out(im, (24, 50, 120))
def boss(p):
    im, d = new(58, 56); c = RD; b = BB[p] * 1 + 3; a = LG[p]; H = (44, 40, 60)
    R(d, 18 + a[0] * 2, 44 - a[2] * 2, 9, 10, c[0]); R(d, 32 + a[1] * 2, 44 - a[3] * 2, 9, 10, c[0]); d.ellipse((12, 22 + b, 46, 48 + b), fill=c[0]); d.ellipse((12, 21 + b, 43, 46 + b), fill=c[1]); d.ellipse((17, 26 + b, 36, 42 + b), fill=c[2])
    R(d, 14, 41 + b, 31, 7, (240, 170, 60))
    for x in (17, 23, 30, 37, 42): R(d, x, 41 + b, 2, 4, (110, 62, 30))
    d.rounded_rectangle((16, 5 + b, 42, 25 + b), 6, fill=c[1]); R(d, 17, 9 + b, 2, 12, c[2]); R(d, 39, 9 + b, 3, 13, c[0]); R(d, 17, 5 + b, 25, 5, H); R(d, 25, -1 + b, 8, 7, H); R(d, 26, 2 + b, 6, 1, RED); R(d, 18, 0 + b, 3, 7, (255, 226, 150)); R(d, 38, 0 + b, 3, 7, (255, 226, 150))
    eye(d, 24, 12 + b, 6, 1); eye(d, 34, 12 + b, 6, 1); R(d, 24, 10 + b, 7, 2, H); R(d, 34, 10 + b, 7, 2, H); R(d, 24, 20 + b, 15, 3, K); R(d, 26, 19 + b, 2, 3, W); R(d, 35, 19 + b, 2, 3, W)
    R(d, 2, 4 + b, 9, 20, DK[2]); R(d, 2, 4 + b, 2, 20, (196, 140, 98)); R(d, 5, 24 + b, 4, 12, DK[1])
    for x, y in ((0, 8), (0, 16), (11, 6), (11, 14), (11, 21)): R(d, x, y + b, 2, 2, (190, 196, 210))
    R(d, 4, 28 + b, 10, 8, c[1]); R(d, 42, 27 + b, 7, 12, c[0]); return out(im)
T = ((34, 96, 122), (58, 146, 166), (112, 200, 204)); BG = ((62, 82, 118), (96, 122, 158), (146, 174, 200))
for p in range(4):
    for n, im, ax, ay in (('s', straw(p), 11, 24), ('t', dok(p, T), 17, 32), ('h', dok(p, BG, 1), 17, 32), ('f', fox(p), 17, 21), ('w', wisp(p), 9, 23), ('b', boss(p), 30, 55)): add(f'{n}_{p}', im, ax, ay)
# ── 물건: 사용자 그림 art/mini/map/objects.png (한 칸 64×64, 초록 바탕, 4×5) ──
ON = ('pink1', 'pink2', 'pink3', 'young', 'green', 'pine', 'bush', 'bushf', 'rock', 'rocks', 'stump', 'log', 'lamp', 'pagoda', 'fence', 'plot', 'stone0', 'stone1', 'stone2', 'stone3')
OB = {}; _im = Image.open('art/mini/map/objects.png').convert('RGBA'); _im.putdata([(0, 0, 0, 0) if q[:3] == (0, 255, 0) else q for q in _im.getdata()])
for i, n in enumerate(ON): c = _im.crop((i % 4 * 64, i // 4 * 64, i % 4 * 64 + 64, i // 4 * 64 + 64)); OB[n] = c.crop(c.getbbox())
add('plot', OB['plot'], OB['plot'].width // 2, OB['plot'].height // 2)
for k in range(4): add(f'stone{k}', OB[f'stone{k}'], OB[f'stone{k}'].width // 2, OB[f'stone{k}'].height - 3)
# ── 바닥 조각: 사용자 그림 art/mini/map/ground.png (한 칸 32×32, 자홍 바탕, 8×5: 풀·꽃·꽃잎·길·얼룩) ──
GR = []; _im = Image.open('art/mini/map/ground.png').convert('RGBA'); _im.putdata([(0, 0, 0, 0) if q[:3] == (255, 0, 255) else q for q in _im.getdata()])
for i in range(40): c = _im.crop((i % 8 * 32, i // 8 * 32, i % 8 * 32 + 32, i // 8 * 32 + 32)); GR.append(c.crop(c.getbbox()))
# ── 맵 ──
SX, SY = .62, .30  # 그림자 기울기: 키 1점마다 오른쪽·아래로 (kr.js 의 SUN 과 같게)
def board():
    m = json.load(open('kr_map.json')); k = 2 / 3; ox, oy = 150, 86; w, h = 640 + ox * 2, 363 + oy * 2; r = random.Random(7); G, GL, GD = (122, 176, 92), (132, 186, 98), (92, 148, 78)
    im = Image.new('RGBA', (w, h), G); d = ImageDraw.Draw(im); P = [(x * k + ox, y * k + oy) for x, y in m['way']]; P[0] = (P[0][0], -10); PL = [(x * k + ox, y * k + oy) for x, y in m['plot']]; sx, sy = m['stone'][0] * k + ox, m['stone'][1] * k + oy
    def dr(x, y):
        b = 1e9
        for (a, c), (e, f) in zip(P, P[1:]): t = max(0, min(1, ((x - a) * (e - a) + (y - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2))); b = min(b, math.hypot(x - a - (e - a) * t, y - c - (f - c) * t))
        return b
    def lay(n, x, y, flip=0): t = GR[n].transpose(0) if flip else GR[n]; X, Y = int(x - t.width // 2), int(y - t.height // 2); im.paste(t, (X, Y), t)
    for _ in range(150):  # 풀밭 얼룩: 밝은 것 여럿, 어두운 것 조금. 두세 개씩 겹쳐 큰 모양으로
        x, y = r.randrange(w), r.randrange(h); n = r.choice((32, 33, 34, 32, 33, 34, 35, 36))
        for _ in range(r.choice((1, 2, 3))): lay(n if n > 34 else r.choice((32, 33, 34)), x + r.randint(-16, 16), y + r.randint(-6, 6), r.random() < .5)
    # 길: 점마다 가운데 줄까지 거리를 재고, 가장자리를 1~2점씩 구불구불하게. 안쪽 모서리도 둥글린다
    def ds(x, y):
        L = sorted(math.hypot(x - a - (e - a) * t, y - c - (f - c) * t) for (a, c), (e, f) in zip(P, P[1:]) for t in (max(0, min(1, ((x - a) * (e - a) + (y - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2))),))
        a, b = L[0], L[1]; k = 9; m = max(k - abs(a - b), 0) / k; return a - m * m * k * .25 * (a > 12)  # 두 길이 만나는 안쪽을 부드럽게
    px = im.load()
    for y in range(h):
        for x in range(w):
            q = ds(x, y)
            if q > 28: continue
            q += 1.1 * math.sin(x / 7.3 + y / 11.1) + .8 * math.sin(y / 5.1 - x / 13.7) + .5 * math.sin(x / 2.9 + y / 3.3)
            if q < 20.6: px[x, y] = (222, 176, 122, 255)
            elif q < 21.8: px[x, y] = (206, 156, 104, 255)
            elif q < 23.4: px[x, y] = (178, 126, 80, 255)
            elif q < 25: px[x, y] = (92, 142, 78, 255)
    used = []
    def free(x, y, g): 
        if any(abs(x - a) < g and abs(y - b) < g * .7 for a, b in used): return False
        used.append((x, y)); return True
    for _ in range(5200):
        x, y = r.randrange(w), r.randrange(h); q = dr(x, y); f = r.random() < .5
        if q < 14 and r.random() < .5:  # 길 위: 자갈·납작돌·금. 바퀴 자국은 가로로 뻗은 길에만
            lv = abs(x - ox - 230) < 60 and abs(y - P[3][1]) < 6 or abs(x - ox - 440) < 60 and abs(y - P[1][1]) < 6
            n = r.choice((30, 31)) if lv and r.random() < .6 else r.choice((24, 25, 24, 25, 26, 27, 28, 29))
            if free(x, y, 30): lay(n, x, y, f)
        elif 24 < q < 28 and free(x, y, 11): lay(r.choice((0, 1, 2, 3, 4)), x, y, f)  # 길가에 돋은 풀
        elif q > 32:
            k = r.random()
            if k < .5 and free(x, y, 17): lay(r.choice((0, 1, 2, 3, 4, 5, 6, 7)), x, y, f)
            elif k < .62 and free(x, y, 24):
                n = r.randrange(8, 16)
                for a, b in ((0, 0), (11, 4), (-8, 7))[:r.choice((1, 2, 3))]: lay(n, x + a, y + b, f)
            elif k < .625 and free(x, y, 46): lay(r.choice((37, 38, 39)), x, y, f)
    O = []
    def ok(x, y): return dr(x, y) > 33 and dr(x, y - 30) > 34 and dr(x, y - 44) > 27 and all(abs(x - a) > 42 or not b - 26 < y < b + 60 for a, b in PL) and not (abs(x - sx) < 50 and sy - 74 < y < sy + 60)
    IN = (ox + 190, oy + 30, ox + 520, oy + 330)
    KIND = ('pink1',) * 9 + ('pink2',) * 4 + ('pink3',) * 3 + ('green',) * 3 + ('pine',) * 2 + ('young',) * 2
    grove = lambda x, y: math.sin(x / 61 + 1.3) * math.cos(y / 47) + .55 * math.sin((x + y) / 33)  # 무리 지어 자라고 사이사이 빈 풀밭
    for _ in range(14000):
        x, y = r.randrange(-10, w + 10), r.randrange(0, h + 50); X, Y = x - ox, y - oy
        if IN[0] < x < IN[2] and IN[1] < y < IN[3] or not ok(x, y): continue
        if -90 < X < 215 and 262 < Y < 400 or -90 < X < 150 and -30 < Y < 74 or 560 < X < 730 and -30 < Y < 74: continue
        far = min(X, 640 - X, Y, 363 - Y) < -14
        if not far and grove(x, y) < -.25: continue
        n = r.choice(KIND); gx, gy = (25, 17) if far else (30, 21)
        if any(abs(x - a) < gx and abs(y - b) < gy for _, a, b in O): continue
        O.append((n, x, y))
    TR = list(O)
    for n, X, Y in (('rocks', 262, 250), ('rock', 398, 306), ('bushf', 312, 166), ('bush', 396, 226), ('bush', 150, 150), ('lamp', 124, 300), ('pagoda', 24, 200), ('stump', 452, 122), ('bushf', 474, 176), ('log', 262, 322), ('fence', 150, 288), ('fence', 181, 288), ('rock', 214, 178), ('bushf', 330, 24), ('young', 352, 36), ('rocks', 224, 30)): O.append((n, X + ox, Y + oy))
    for n, x, y in TR:  # 벚나무 아래 떨어진 꽃잎
        if n[:4] == 'pink' or n == 'young':
            lay(r.choice((20, 21, 22, 23) if n != 'young' else (16, 17)), x + r.randint(-6, 6), y + 5, r.random() < .5)
            for _ in range(2): lay(r.choice((16, 17, 18, 19)), x + r.randint(-24, 24), y + r.randint(0, 13), r.random() < .5)
    # 해는 왼쪽 위: 물건 모양을 눕혀(SX, SY) 오른쪽 아래로 긴 그림자. 겹쳐도 더 어두워지지 않게 한 겹으로
    mk = Image.new('L', im.size); mp = mk.load()
    for n, x, y in O:
        s = OB[n]; a = s.getchannel('A').load(); x0 = int(x - s.width // 2)
        for j in range(s.height):
            H = s.height - 3 - j
            if H < 0: continue
            for i in range(s.width):
                if a[i, j]:
                    X, Y = int(x0 + i + H * SX), int(y + H * SY)
                    if 0 <= X < w and 0 <= Y < h: mp[X, Y] = 255
                    if 0 <= X + 1 < w and 0 <= Y < h: mp[X + 1, Y] = 255
    im = Image.composite(Image.blend(im.convert('RGB'), Image.new('RGB', im.size, (34, 62, 92)), .34).convert('RGBA'), im, mk)
    for n, x, y in sorted(O, key=lambda q: q[2]):
        s = OB[n]; z = Image.new('RGBA', im.size); z.paste(s, (int(x - s.width // 2), int(y - s.height + 1))); im = Image.alpha_composite(im, z)
    im.convert('RGB').save('hub/kr_1_4.webp', lossless=True, quality=100, method=6); return im, ox, oy
if __name__ == '__main__':
    _, mx, my = board(); RB = {}
    # 토끼(귀면토끼 묘 2단계): art/mini/myo, 한 칸 64×64, 4칸씩 여러 줄, 발 (32,54). idle_1·idle_3 은 다음 단계용으로 넣어만 둔다
    def myo(f): im = Image.open(f'art/mini/myo/{f}.png').convert('RGBA'); return [im.crop((x, y, x + 64, y + 64)) for y in range(0, im.height, 64) for x in range(0, 256, 64)]
    def put(n, i, f, ay=54): b = f.getbbox(); add(f'rb_{n}{i}', f.crop(b), 32 - b[0], ay - b[1])
    for n, f in (('idle', 'idle_2'), ('run', 'run_2'), ('shoot', 'attack_2')):
        L = myo(f); RB[n] = len(L)
        for i, c in enumerate(L): put(n, i, c)
    # 광란의 윤무: 한 칸 128×96, 8칸씩, 발 (64,70). 화살은 32×32, 화살촉 (16,16), 방향마다 따로 그려져 있어 돌리지 않는다
    im = Image.open('art/mini/myo/whirl_2.png').convert('RGBA')
    for i in range(96): c = im.crop((i % 8 * 128, i // 8 * 96, i % 8 * 128 + 128, i // 8 * 96 + 96)); b = c.getbbox(); add(f'rb_whirl{i}', c.crop(b), 64 - b[0], 70 - b[1])
    im = Image.open('art/mini/myo/whirl_bolts.png').convert('RGBA')
    for i in range(57): c = im.crop((i % 8 * 32, i // 8 * 32, i % 8 * 32 + 32, i // 8 * 32 + 32)); b = c.getbbox(); add(f'wb{i}', c.crop(b), 16 - b[0], 16 - b[1])
    # 호랑이(귀안검 인 1단계): art/mini/tiger. 이동 96×96 발 (48,78), 사복검 160×96 발 (48,78), 도약베기 128×160 발 (56,144). 4칸씩 여러 줄
    for n, f, w, h, px, py in (('idle', 'idle', 96, 96, 48, 78), ('run', 'run', 96, 96, 48, 78), ('whip', 'whip', 160, 96, 48, 78), ('sky', 'sky', 128, 160, 56, 144)):
        im = Image.open(f'art/mini/tiger/{f}.png').convert('RGBA')
        L = [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
        for i, c in enumerate(L): b = c.getbbox(); add(f'tg_{n}{i}', c.crop(b), px - b[0], py - b[1])
    # 시전 신호 16장: 이어 붙인 시트의 앞 16칸
    for p, f, w, h, px, py, n in (('rb', 'myo/castwhirl_2', 128, 96, 64, 70, 8), ('tg', 'tiger/castsky', 128, 160, 56, 144, 4)):
        im = Image.open(f'art/mini/{f}.png').convert('RGBA')
        for i in range(16): c = im.crop((i % n * w, i // n * h, i % n * w + w, i // n * h + h)); b = c.getbbox(); add(f'{p}_cast{i}', c.crop(b), px - b[0], py - b[1])
    # 소(축): 시전+모루 강타 160×112, 8칸씩 88장, 발 (68,92). 
    im = Image.open('art/mini/ox/skill.png').convert('RGBA')
    for i in range(88): c = im.crop((i % 8 * 160, i // 8 * 112, i % 8 * 160 + 160, i // 8 * 112 + 112)); b = c.getbbox(); add(f'ox_sk{i}', c.crop(b), 68 - b[0], 92 - b[1])
    # 서기·달리기 96×96, 4칸씩, 발 (48,78).
    # 내려찍기(평소 공격) 128×112, 4칸씩 44장, 발 (56,92)
    im = Image.open('art/mini/ox/slam.png').convert('RGBA')
    for i in range(44): c = im.crop((i % 4 * 128, i // 4 * 112, i % 4 * 128 + 128, i // 4 * 112 + 112)); b = c.getbbox(); add(f'ox_slam{i}', c.crop(b), 56 - b[0], 92 - b[1])
    def ox(f): im = Image.open(f'art/mini/ox/{f}.png').convert('RGBA'); return [im.crop((x, y, x + 96, y + 96)) for y in range(0, im.height, 96) for x in range(0, 384, 96)]
    def putx(n, i, f, ay=78): b = f.getbbox(); add(f'ox_{n}{i}', f.crop(b), 48 - b[0], ay - b[1])
    for n in ('idle', 'run'):
        for i, c in enumerate(ox(n)): putx(n, i, c)
    im = Image.open('art/mini/ox/Anvil_Spin.png').convert('RGBA')
    for i in range(24): c = im.crop((i % 8 * 28, i // 8 * 28, i % 8 * 28 + 28, i // 8 * 28 + 28)); b = c.getbbox(); add(f'anv{i}', c.crop(b), 14 - b[0], 14 - b[1])
    im = Image.open('art/mini/ox/Buff_Up.png').convert('RGBA')
    for i in range(8): c = im.crop((i % 4 * 20, i // 4 * 28, i % 4 * 20 + 20, i // 4 * 28 + 28)); b = c.getbbox(); add(f'bup{i}', c.crop(b), 10 - b[0], 20 - b[1])
    im = Image.open('art/mini/ox/Buff_Flash.png').convert('RGBA')  # 별빛 두 장만. 뒤쪽 장은 퍼지는 고리라 안 쓴다
    for i in range(2): c = im.crop((i * 64, 0, i * 64 + 64, 64)); b = c.getbbox(); add(f'bfl{i}', c.crop(b), 32 - b[0], 32 - b[1])
    im = Image.open('art/mini/ox/Buff_Ring.png').convert('RGBA')  # 고리는 빼고 위로 오르는 반짝이만
    for i in range(16): c = im.crop((i % 4 * 48, i // 4 * 80, i % 4 * 48 + 48, i // 4 * 80 + 58)); b = c.getbbox() or (24, 57, 25, 58); add(f'bsp{i}', c.crop(b), 24 - b[0], 68 - b[1])
    # 개(술, 귀안기관총): art/mini/dog, 한 칸 96×96, 4칸씩, 발 (48,78). awaken 은 귀안개방(5초 난사) 160장, skill 은 옛 8연발(안 씀)
    def dg(f): im = Image.open(f'art/mini/dog/{f}.png').convert('RGBA'); return [im.crop((x, y, x + 96, y + 96)) for y in range(0, im.height, 96) for x in range(0, 384, 96)]
    def putd(n, i, f, ay=78): b = f.getbbox(); add(f'dg_{n}{i}', f.crop(b), 48 - b[0], ay - b[1])
    for n, f in (('idle', 'idle'), ('run', 'run'), ('atk', 'attack'), ('awk', 'awaken')):
        for i, c in enumerate(dg(f)): putd(n, i, c)
    # 용(진, 뇌명금): art/mini/jin, 한 칸 96×96, 4칸씩, 발 (48,78). 효과: jk 감전, jl 이어지는 전류, js 벼락, jt 벼락 줄기 (구름 그림은 안 쓴다)
    def cells(f, w, h): im = Image.open(f'art/mini/jin/{f}.png').convert('RGBA'); return [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    for n, f in (('idle', 'idle'), ('run', 'run'), ('atk', 'attack'), ('solo', 'skill')):
        for i, c in enumerate(cells(f, 96, 96)): b = c.getbbox(); add(f'jn_{n}{i}', c.crop(b), 48 - b[0], 78 - b[1])
    for i, c in enumerate(cells('shock', 40, 40)[:12]): b = c.getbbox(); add(f'jk{i}', c.crop(b), 20 - b[0], 20 - b[1])
    for i, c in enumerate(cells('link', 64, 32)): add(f'jl{i}', c.crop((5, 4, 59, 28)), 0, 12)
    for i, c in enumerate(cells('strike', 64, 80)[:6]):  # 바닥에 둥글게 퍼지는 물결은 지운다 (원 효과 금지). 물결만 남는 뒤 두 장은 안 쓴다
        for y in range(62, 80):
            for x in range(64):
                if abs(x - 32) > 7: c.putpixel((x, y), (0, 0, 0, 0))
        b = c.getbbox(); add(f'js{i}', c.crop(b), 32 - b[0], 72 - b[1])
    for i, (c, m, t) in enumerate(zip(cells('strike', 64, 80), (30, 32, 31, 28, 29), (5, 6, 6, 6, 6))): add(f'jt{i}', c.crop((m - 9, t, m + 10, t + 12)), 9, 12)  # 하늘 끝까지 위로 이어 붙이는 줄기 한 토막
    for n in ('rb', 'tg', 'ox', 'dg', 'jn'): im = Image.open(f'art/mini/fall/{n}.png').convert('RGBA'); b = im.getbbox(); add(f'fall_{n}', im.crop(b), 24 - b[0], 42 - b[1])  # 쓰러진 자리의 무기 (tools/fall.py)
    im = Image.open('art/mini/myo/bolt.png').convert('RGBA'); add('bolt', im, 8, 3)
    x = y = rh = 0; J = {}; S = Image.new('RGBA', (1024, 4000))
    for n, (im, ax, ay) in sorted(A.items(), key=lambda t: -t[1][0].height):
        if x + im.width + 1 > 1024: x = 0; y += rh + 1; rh = 0
        S.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; rh = max(rh, im.height)
    assert y + rh <= 4000, '그림 묶음이 넘침'
    S = S.crop((0, 0, 1024, y + rh)); S.save('hub/mini.png'); json.dump({'f': J, 'map': [mx, my]}, open('mini.json', 'w'), separators=(',', ':')); print(S.size, len(J))
    t = Image.new('RGBA', S.size, (122, 176, 92, 255)); t.alpha_composite(S); t.convert('RGB').save('/tmp/tw.png')
