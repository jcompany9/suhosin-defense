"""새 그림체(세로 360칸, 토끼 기준) 그림 묶음 → hub/mini.png + mini.json, 맵 hub/kr_1_4.webp
사용자 그림: art/mini/rabbit/*.png (한 칸 64×64, 발 (32,55)). 나머지(장승·병사·적·나무·맵)는 여기서 그리는 임시 그림이고,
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
# ── 장승: 몸(단계 셋)과 머리(보통 n, 눈 감음 b, 힘줌 a)를 따로 그려 게임에서 움직인다 ──
def body(c, l):
    h = (12, 15, 18)[l]; im, d = new(26, h + 2); x = 6; tri(d, x, 0, 14, h, c); R(d, x + 4, 1, 6, h - 2, (246, 234, 204))
    for j in range((h - 3) // 3): yy = 2 + j * 3; R(d, x + 5, yy, 4, 1, K); R(d, x + (6 if j % 2 else 5), yy + 1, 2, 1, K)
    if l:  # 2단계: 오색 끈
        for i in range(14): R(d, x + i, h - 5, 1, 2, ((206, 62, 52), (240, 190, 76), (58, 146, 166))[i // 2 % 3])
        R(d, x - 1, h - 5, 1, 4, RED); R(d, x + 14, h - 5, 1, 4, (58, 146, 166))
    if l == 2:  # 3단계: 양옆 깃발과 금테
        for s in (0, 1): X = 1 if s else 24; R(d, X, 0, 1, h, DK[2]); R(d, X + (1 if s else -4), 1, 4, 5, RED if s else (58, 110, 176)); R(d, X, 0, 1, 1, GOLD)
        R(d, x, h - 1, 14, 1, GOLD)
    return out(im)
def h_ch(f):
    im, d = new(32, 30); tri(d, 6, 12, 20, 17, RD); R(d, 7, 1, 18, 4, INK); R(d, 9, 0, 14, 9, INK); R(d, 10, 1, 3, 7, INK2); R(d, 4, 9, 24, 4, INK); R(d, 5, 9, 22, 1, INK2); R(d, 0, 7, 6, 3, INK); R(d, 26, 7, 6, 3, INK)
    if f == 'b': R(d, 8, 19, 6, 2, K); R(d, 18, 19, 6, 2, K)
    else:
        eye(d, 8, 16, 6, 1); eye(d, 18, 16, 6, 1)
        for i in range(6): R(d, 8 + i, 14 + i // 2, 1, 2, K); R(d, 23 - i, 14 + i // 2, 1, 2, K)
    R(d, 14, 19, 4, 4, RD[2]); R(d, 17, 19, 1, 4, RD[0])
    if f == 'a': R(d, 10, 23, 12, 5, K); R(d, 11, 23, 3, 2, W); R(d, 18, 23, 3, 2, W); R(d, 13, 26, 6, 2, (238, 108, 78))
    else: R(d, 9, 24, 14, 3, K); R(d, 10, 24, 3, 2, W); R(d, 19, 24, 3, 2, W)
    return out(im)
def h_ji(f):
    im, d = new(32, 30); H = (56, 40, 52); tri(d, 6, 12, 20, 17, LT); R(d, 4, 9, 24, 6, H); R(d, 4, 12, 4, 13, H); R(d, 24, 12, 4, 13, H); R(d, 8, 14, 3, 2, H); R(d, 21, 14, 3, 2, H); R(d, 7, 9, 7, 1, (104, 78, 96))
    R(d, 12, 4, 8, 6, GOLD); R(d, 8, 6, 16, 3, GOLD); R(d, 15, 1, 2, 4, GOLD); R(d, 15, 5, 2, 3, RED); R(d, 9, 7, 2, 1, (255, 240, 170)); R(d, 8, 9, 16, 1, (170, 110, 40))
    for x in (10, 18):
        if f == 'b': R(d, x, 20, 4, 1, K)
        else: eye(d, x, 18, 4, 0)
    R(d, 9, 23, 3, 2, (238, 120, 104)); R(d, 20, 23, 3, 2, (238, 120, 104)); R(d, 15, 15, 2, 2, RED)
    if f == 'a': R(d, 14, 24, 4, 4, K); R(d, 15, 25, 2, 2, RED)
    else: R(d, 14, 25, 4, 2, RED)
    return out(im)
def h_ro(f):
    im, d = new(32, 30); tri(d, 6, 12, 20, 17, DK); G = (128, 190, 84)
    for x, y, w, h in ((5, 7, 4, 7), (3, 4, 3, 5), (10, 4, 4, 9), (9, 1, 3, 4), (16, 5, 4, 8), (18, 1, 3, 5), (22, 7, 4, 7), (25, 3, 3, 5), (28, 2, 2, 3)): R(d, x, y, w, h, DK[1]); R(d, x, y, 1, h, DK[2])
    for x, y in ((1, 3), (8, 0), (20, 0), (28, 1)): R(d, x, y, 4, 2, G); R(d, x + 1, y + 1, 3, 1, (78, 140, 66))
    for x in (9, 18):
        if f == 'b': R(d, x, 20, 5, 1, K)
        else: eye(d, x, 16, 6, 1, 0 if f == 'a' else 3, DK[0])
    R(d, 14, 20, 3, 3, DK[2])
    if f == 'a': R(d, 12, 24, 8, 4, K); R(d, 13, 24, 2, 2, W)
    else: R(d, 11, 25, 10, 2, K); R(d, 13, 25, 2, 2, W)
    return out(im)
def h_gr(f):
    im, d = new(34, 34); B = (250, 246, 236); BS = (208, 204, 206); tri(d, 7, 12, 20, 14, LT); R(d, 10, 2, 14, 8, INK); R(d, 11, 3, 3, 6, INK2); R(d, 1, 9, 32, 3, INK); R(d, 4, 8, 26, 1, INK); R(d, 3, 9, 20, 1, INK2); R(d, 8, 12, 18, 1, LT[0])
    for x in (10, 19): R(d, x, 17, 5, 1, K); R(d, x - 1, 18, 1, 2, K); R(d, x + 5, 18, 1, 2, K); R(d, x - 1, 14 - (f == 'a'), 6, 2, B)
    R(d, 15, 18, 4, 4, LT[2]); R(d, 18, 18, 1, 4, LT[0]); R(d, 10, 21, 3, 2, (238, 120, 104)); R(d, 21, 21, 3, 2, (238, 120, 104))
    d.ellipse((8, 21, 25, 32), fill=BS); d.ellipse((8, 20, 23, 31), fill=B); R(d, 13, 30, 8, 3, B); R(d, 9, 21, 7, 3, B); R(d, 18, 21, 7, 3, B); R(d, 19, 28, 2, 4, BS)
    if f == 'a': R(d, 13, 23, 8, 5, K); R(d, 15, 25, 4, 3, RED)
    else: R(d, 14, 24, 6, 2, (170, 60, 60))
    return out(im)
for k, c, hf, ax, ay in (('ch', WD, h_ch, 17, 30), ('ji', WD, h_ji, 17, 30), ('ro', DK, h_ro, 17, 30), ('gr', LT, h_gr, 18, 30)):
    for l in range(3): im = body(c, l); add(f'b_{k}{l}', im, 14, im.height - 2)
    for f in 'nba': add(f'h_{k}_{f}', hf(f), ax, ay)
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
# ── 물건 ──
def plot(ok=0):
    im, d = new(42, 24); d.ellipse((1, 2, 40, 21), fill=(96, 78, 84)); d.ellipse((1, 1, 40, 19), fill=(158, 158, 170)); d.ellipse((5, 3, 36, 16), fill=(150, 98, 62)); d.ellipse((7, 3, 32, 13), fill=(182, 124, 80))
    for x, y in ((6, 4), (14, 1), (25, 1), (34, 5), (37, 11), (4, 12)): R(d, x, y, 2, 1, (206, 206, 214))
    return out(im)
add('plot', plot(), 22, 12)
def carrot(k):
    im, d = new(48, 62); G = ((112, 112, 128), (158, 160, 174), (204, 206, 214))
    for x, y, w, h in ((8, 6, 8, 12), (18, 0, 12, 18), (32, 5, 8, 12), (14, 12, 20, 8)): d.ellipse((x, y, x + w, y + h), fill=G[1]); d.ellipse((x + 1, y, x + w // 2, y + h - 3), fill=G[2])
    d.polygon([(8, 24), (12, 19), (35, 19), (40, 24), (38, 40), (30, 57), (18, 57), (10, 40)], fill=G[1]); d.polygon([(8, 24), (12, 19), (20, 19), (17, 38), (20, 57), (18, 57), (10, 40)], fill=G[2]); d.polygon([(40, 24), (36, 20), (34, 40), (28, 57), (30, 57), (38, 40)], fill=G[0])
    for x, y, w in ((12, 29, 7), (28, 34, 8), (15, 43, 6), (25, 48, 5)): R(d, x, y, w, 1, G[0])
    R(d, 14, 55, 21, 4, (86, 134, 76)); R(d, 11, 57, 27, 3, (86, 134, 76))
    for i in range(k):
        for x, y in (((20, 22), (22, 25), (20, 28), (23, 31)), ((30, 26), (28, 29), (31, 32), (29, 36)), ((16, 34), (19, 37), (17, 41), (21, 45)))[i]: R(d, x, y, 2, 4, K)
    return out(im)
for k in range(4): add(f'stone{k}', carrot(k), 25, 58)
def tree(c): 
    im, d = new(44, 48); R(d, 19, 32, 6, 14, DK[1]); R(d, 19, 32, 2, 14, DK[2]); R(d, 16, 44, 12, 2, DK[1]); B = [(22, 16, 14), (12, 22, 11), (32, 22, 11), (22, 26, 12)]
    for x, y, q in B: d.ellipse((x - q, y - q, x + q, y + q), fill=c[0])
    for x, y, q in B: d.ellipse((x - q + 1, y - q, x + q - 3, y + q - 4), fill=c[1])
    for x, y, q in B[:3]: d.ellipse((x - q + 3, y - q + 2, x + q - 9, y + q - 11), fill=c[2])
    return out(im, (96, 40, 72) if c[1][0] > 180 else (28, 60, 52))
TP, TG = tree(((196, 96, 130), (238, 148, 172), (255, 198, 208))), tree(((58, 118, 78), (86, 156, 90), (130, 194, 108)))
def rock(): im, d = new(18, 12); d.ellipse((0, 2, 16, 14), fill=(120, 128, 140)); d.ellipse((2, 2, 11, 9), fill=(170, 178, 184)); R(d, 3, 2, 6, 2, (128, 176, 92)); return out(im)
def bush(): im, d = new(22, 15); d.ellipse((0, 3, 20, 16), fill=(58, 118, 78)); d.ellipse((1, 1, 17, 12), fill=(86, 156, 90)); d.ellipse((4, 2, 11, 7), fill=(130, 194, 108)); [R(d, x, y, 2, 2, (255, 170, 184)) for x, y in ((5, 6), (12, 4), (14, 10), (8, 11))]; return out(im, (28, 60, 52))
def lamp(): im, d = new(16, 30); G = ((112, 112, 128), (158, 160, 174), (204, 206, 214)); R(d, 0, 5, 16, 3, G[1]); R(d, 3, 2, 10, 3, G[1]); R(d, 6, 0, 4, 2, G[1]); R(d, 1, 5, 9, 1, G[2]); R(d, 3, 8, 10, 7, G[1]); R(d, 5, 9, 6, 5, (255, 214, 110)); R(d, 2, 15, 12, 2, G[1]); R(d, 6, 17, 4, 9, G[1]); R(d, 6, 17, 1, 9, G[2]); R(d, 3, 26, 10, 3, G[0]); return out(im)
# ── 맵 ──
def board():
    m = json.load(open('kr_map.json')); k = 2 / 3; ox, oy = 150, 86; w, h = 640 + ox * 2, 363 + oy * 2; r = random.Random(7); G, GL, GD = (122, 176, 92), (132, 186, 98), (92, 148, 78)
    im = Image.new('RGBA', (w, h), G); d = ImageDraw.Draw(im); P = [(x * k + ox, y * k + oy) for x, y in m['way']]; P[0] = (P[0][0], -10); PL = [(x * k + ox, y * k + oy) for x, y in m['plot']]; sx, sy = m['stone'][0] * k + ox, m['stone'][1] * k + oy
    def dr(x, y):
        b = 1e9
        for (a, c), (e, f) in zip(P, P[1:]): t = max(0, min(1, ((x - a) * (e - a) + (y - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2))); b = min(b, math.hypot(x - a - (e - a) * t, y - c - (f - c) * t))
        return b
    for _ in range(90): x, y = r.randrange(w), r.randrange(h); a = r.randint(14, 36); d.ellipse((x - a, y - a // 2, x + a, y + a // 2), fill=GL)
    for _ in range(420): x, y = r.randrange(w), r.randrange(h); R(d, x, y, 1, 3, GD); R(d, x + 2, y - 1, 1, 4, GD); R(d, x + 4, y, 1, 3, GD)
    for c, q in (((92, 120, 66), 50), ((186, 132, 84), 46), ((222, 176, 122), 42)):
        for a, b in zip(P, P[1:]): d.line((*a, *b), fill=c, width=q)
        for p in P[1:]: d.ellipse((p[0] - q / 2, p[1] - q / 2, p[0] + q / 2 - 1, p[1] + q / 2 - 1), fill=c)
    for _ in range(1500):
        x, y = r.randrange(w), r.randrange(h); q = dr(x, y)
        if q < 17 and r.random() < .3: R(d, x, y, r.choice((2, 3)), 1, (198, 150, 100))
        elif q > 28 and r.random() < .09: c = r.choice(((255, 246, 236), (255, 214, 120), (255, 190, 204))); R(d, x, y, 2, 2, c); R(d, x, y + 2, 1, 2, GD)
    O = []
    def ok(x, y): return dr(x, y) > 34 and dr(x, y - 30) > 32 and all(abs(x - a) > 40 or not b - 24 < y < b + 58 for a, b in PL) and not (abs(x - sx) < 46 and sy - 70 < y < sy + 46)
    IN = (ox + 205, oy + 34, ox + 520, oy + 318)
    for _ in range(9000):
        x, y = r.randrange(-10, w + 10), r.randrange(0, h + 40); X, Y = x - ox, y - oy
        if IN[0] < x < IN[2] and IN[1] < y < IN[3] or ok(x, y) == 0: continue
        if -90 < X < 215 and 268 < Y < 400 or -90 < X < 150 and -30 < Y < 60 or 560 < X < 730 and -30 < Y < 62: continue
        if any(abs(x - a) < 23 and abs(y - b) < 13 for _, a, b in O): continue
        O.append((TG if r.random() < .22 else TP, x, y))
    for s, X, Y in ((rock(), 262, 252), (rock(), 380, 310), (bush(), 312, 162), (bush(), 396, 224), (bush(), 144, 138), (lamp(), 122, 296), (rock(), 452, 118), (bush(), 470, 160), (bush(), 250, 306), (lamp(), 560, 300)): O.append((s, X + ox, Y + oy))
    for s, x, y in sorted(O, key=lambda q: q[2]):
        q = Image.new('RGBA', (s.width + 8, 10)); ImageDraw.Draw(q).ellipse((4, 1, s.width + 3, 8), fill=(40, 60, 50, 80))
        for t, a, b in ((q, x - q.width // 2, y - 5), (s, x - s.width // 2, y - s.height + 1)):
            z = Image.new('RGBA', im.size); z.paste(t, (int(a), int(b))); im = Image.alpha_composite(im, z)
    im.convert('RGB').save('hub/kr_1_4.webp', lossless=True, quality=100, method=6); return im, ox, oy
if __name__ == '__main__':
    _, mx, my = board(); RB = {}
    for n in ('idle', 'run', 'shoot', 'skill', 'down'):
        im = Image.open(f'art/mini/rabbit/{n}.png').convert('RGBA'); RB[n] = im.width // 64
        for i in range(RB[n]): f = im.crop((i * 64, 0, i * 64 + 64, 64)); b = f.getbbox(); add(f'rb_{n}{i}', f.crop(b), 32 - b[0], (56 if n == 'skill' else 55) - b[1])
    x = y = rh = 0; J = {}; S = Image.new('RGBA', (768, 900))
    for n, (im, ax, ay) in sorted(A.items(), key=lambda t: -t[1][0].height):
        if x + im.width + 1 > 768: x = 0; y += rh + 1; rh = 0
        S.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; rh = max(rh, im.height)
    S = S.crop((0, 0, 768, y + rh)); S.save('hub/mini.png'); json.dump({'f': J, 'map': [mx, my]}, open('mini.json', 'w'), separators=(',', ':')); print(S.size, len(J))
    t = Image.new('RGBA', S.size, (122, 176, 92, 255)); t.alpha_composite(S); t.convert('RGB').save('/tmp/tw.png')
