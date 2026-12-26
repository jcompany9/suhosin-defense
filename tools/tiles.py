"""1장 춘화산 타일 한 벌을 그린다 → art/tiles/ch1/*.png
타일 32×32. 이음 타일은 네 모서리(왼위 1, 오른위 2, 왼아래 4, 오른아래 8)에 무엇이 있는지로 16장.
같은 무늬가 32칸마다 되풀이되게 만들어서 어떻게 붙여도 이어진다."""
import math, os, random
import numpy as np
from PIL import Image

T = 32
OUT = os.path.join(os.path.dirname(__file__), '..', 'art', 'tiles', 'ch1')
hexc = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
GR = [hexc(h) for h in ('#24492f', '#2f5c37', '#3b6f3d', '#4a8344', '#639a4d', '#86b45c')]
DT = [hexc(h) for h in ('#4a301d', '#66442a', '#7d5635', '#926a42', '#a98052', '#c4a070')]
WT = [hexc(h) for h in ('#1f4a63', '#2c6480', '#3c7f9b', '#58a0b6', '#8fcad2', '#d4f0ec')]
SN = [hexc(h) for h in ('#6e5a3c', '#94794f', '#b59a68')]
ST = [hexc(h) for h in ('#2e3236', '#4b5154', '#6c7372', '#8f9690', '#b1b6aa', '#d2d4c4')]
WD = [hexc(h) for h in ('#33200f', '#573719', '#7a5028', '#9a6a38', '#b98a50', '#d9b078')]
PK = [hexc(h) for h in ('#7a2f55', '#a8446c', '#cf6488', '#ea8ba6', '#f8b7c5', '#ffe3e6')]
BK = [hexc(h) for h in ('#2a1a1e', '#432c2e', '#614441', '#80605a')]


def pnoise(seed, cell, w=T, h=T):
    """되풀이되는 부드러운 얼룩 (0~1)"""
    r = np.random.RandomState(seed)
    gx, gy = w // cell, h // cell
    g = r.rand(gy, gx)
    y, x = np.mgrid[0:h, 0:w]
    fx, fy = (x + .5) / cell, (y + .5) / cell
    ix, iy = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - ix, fy - iy
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    p = lambda a, b: g[b % gy, a % gx]
    return (p(ix, iy) * (1 - tx) + p(ix + 1, iy) * tx) * (1 - ty) + (p(ix, iy + 1) * (1 - tx) + p(ix + 1, iy + 1) * tx) * ty


def grass(seed):
    """풀밭: 바탕 얼룩은 모든 장이 같고(이어지게) 풀포기 자리만 다르다"""
    n = pnoise(11, 16) * .6 + pnoise(12, 8) * .4
    a = np.zeros((T, T, 3), np.uint8)
    for y in range(T):
        for x in range(T):
            a[y, x] = GR[2] if n[y, x] > .42 else tuple((np.array(GR[1]) * .45 + np.array(GR[2]) * .55).astype(int))
    r = random.Random(seed)
    for _ in range(9):  # 풀포기는 칸 안쪽에만 둬서 옆 칸에서 잘리지 않게
        x, y = r.randrange(1, T - 3), r.randrange(4, T)
        for dx, dy, c in ((0, 0, 1), (1, 0, 1), (2, 0, 1), (0, -1, 3), (1, -1, 3), (2, -1, 2), (0, -2, 4), (2, -2, 3), (1, -3, 4)):
            a[(y + dy) % T, (x + dx) % T] = GR[c]
    for _ in range(12):
        a[r.randrange(T), r.randrange(T)] = GR[r.choice((1, 3, 3))]
    return a


def dirt(seed=5):
    """흙길: 큰 얼룩은 반복이 눈에 띄어서 잔 얼룩만 옅게 쓴다"""
    n = pnoise(21, 4) * .6 + pnoise(22, 8) * .4
    mid = tuple((np.array(DT[2]) * .45 + np.array(DT[3]) * .55).astype(int)); lit = tuple((np.array(DT[3]) * .6 + np.array(DT[4]) * .4).astype(int))
    a = np.zeros((T, T, 3), np.uint8)
    for y in range(T):
        for x in range(T):
            a[y, x] = mid if n[y, x] < .40 else lit if n[y, x] > .66 else DT[3]
    r = random.Random(seed)
    for _ in range(3):  # 자갈: 위는 밝고 아래는 그늘
        x, y = r.randrange(2, T - 3), r.randrange(2, T - 4)
        for dx, dy, c in ((0, 0, DT[5]), (1, 0, DT[5]), (0, 1, DT[4]), (1, 1, DT[2]), (0, 2, DT[1]), (1, 2, DT[1])):
            a[(y + dy) % T, (x + dx) % T] = c
    for _ in range(14):
        x, y = r.randrange(T), r.randrange(T)
        a[y, x] = DT[2]; a[y, (x + 1) % T] = DT[2]
    return a


def water():
    a = np.zeros((T, T, 3), np.uint8)
    n = pnoise(31, 8) * .6 + pnoise(32, 16) * .4
    for y in range(T):
        for x in range(T):
            a[y, x] = WT[1] if n[y, x] < .45 else WT[2]
    for y0, x0, w in ((4, 3, 9), (11, 18, 11), (18, 6, 8), (25, 21, 9), (29, 9, 6)):  # 물결 줄
        for i in range(w):
            y = y0 + round(math.sin(i / w * math.pi) * 1.6)
            a[y % T, (x0 + i) % T] = WT[4] if 1 < i < w - 2 else WT[3]
            a[(y + 1) % T, (x0 + i) % T] = WT[3]
    return a


def corner_field(m):
    v = [(m >> k) & 1 for k in range(4)]
    y, x = np.mgrid[-3:T + 3, -3:T + 3]
    u, w = (x + .5) / T, (y + .5) / T
    f = (v[0] * (1 - u) + v[1] * u) * (1 - w) + (v[2] * (1 - u) + v[3] * u) * w
    wob = (pnoise(41, 8) - .5) * .13 + (pnoise(42, 4) - .5) * .11
    return f + np.pad(wob, 3, mode='wrap')


def join(kind, m, seed=1):
    """풀밭(바깥)과 흙·물(안쪽)을 잇는 한 장"""
    f = corner_field(m)
    ins = f > .5
    I = lambda y, x: ins[y + 3, x + 3]
    G, B = grass(seed), dirt(seed) if kind == 'dirt' else water()
    a = G.copy()
    for y in range(T):
        for x in range(T):
            up, up2, up3 = I(y - 1, x), I(y - 2, x), I(y - 3, x)
            dn, lf, rt = I(y + 1, x), I(y, x - 1), I(y, x + 1)
            if I(y, x):
                c = B[y, x]
                if kind == 'dirt':
                    if not up: c = DT[0]
                    elif not up2: c = DT[1]
                    elif not up3: c = DT[1] if (x + y) % 2 else DT[2]
                    elif not lf or not rt: c = DT[1]
                    elif not dn: c = DT[2]
                else:
                    if not up: c = WT[0]
                    elif not up2 or not up3: c = WT[0] if (x // 2 + y) % 3 else WT[1]
                    elif not dn: c = WT[4]
                    elif not lf or not rt: c = WT[3]
                a[y, x] = c
            elif kind == 'dirt':
                if dn: a[y, x] = GR[4] if (x * 7) % 5 else GR[5]      # 길 위쪽 풀 끝은 밝게
                elif I(y + 2, x): a[y, x] = GR[3]
                elif up: a[y, x] = GR[0]
                elif lf or rt: a[y, x] = GR[1]
            else:
                near = f[y + 3, x + 3] > .33
                if up: a[y, x] = SN[0]
                elif dn: a[y, x] = SN[2]
                elif near: a[y, x] = SN[1] if (x * 5 + y * 3) % 7 else SN[2]
                elif f[y + 3, x + 3] > .28: a[y, x] = GR[1]
    return a


def ball(px, W, H, cx, cy, rx, ry, pal, rnd, lo=0, dith=.13):
    """왼쪽 위에서 빛을 받는 둥근 덩어리"""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if not (0 <= x < W and 0 <= y < H): continue
            u, v = (x - cx) / rx, (y - cy) / ry
            d = u * u + v * v + (rnd.random() - .5) * .16
            if d > 1: continue
            z = math.sqrt(max(0, 1 - u * u - v * v))
            l = -.45 * u - .68 * v + .5 * z + (rnd.random() - .5) * dith
            k = 0 if l < -.38 else 1 if l < -.05 else 2 if l < .36 else 3 if l < .70 else 4
            px[x, y] = pal[min(len(pal) - 1, k + lo)] + (255,)


def shadow(px, W, H, cx, cy, rx, ry):
    for y in range(H):
        for x in range(W):
            if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1: px[x, y] = (14, 28, 20, 105)


def tree(W, H, seed, big=False, pal=PK):
    im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(seed)
    cx = W / 2; base = H - 7
    shadow(px, W, H, cx, base, W * .36, 6 if not big else 9)
    tw = 5 if not big else 11
    top = int(H * .45)
    for y in range(top, base + 1):  # 줄기: 아래로 갈수록 굵고 살짝 휜다
        k = (y - top) / (base - top); w = tw * (.75 + .5 * k ** 3) + (3 if big and k > .93 else 0)
        c = cx + math.sin(k * 3) * (1.5 if not big else 4)
        for x in range(int(c - w / 2), int(c + w / 2) + 1):
            u = (x - c) / w + .5
            px[x, y] = BK[3 if u < .22 else 2 if u < .55 else 1 if u < .85 else 0] + (255,)
            if r.random() < .10: px[x, y] = BK[0] + (255,)
    if big:
        for s in (-1, 1):  # 굵은 가지
            for i in range(26):
                x, y = int(cx + s * i), int(H * .60 - i * .62)
                for d in range(5 - i // 7): px[x, y + d] = BK[2 if d == 0 else 1] + (255,)
    R = W * .36; cy = H * .35
    L = []
    n = 13 if not big else 24
    for i in range(n):
        a = i / n * math.tau * 2.6 + r.random() * .5; d = math.sqrt((i + .5) / n)
        L.append((cx + math.cos(a) * d * R * .86, cy + math.sin(a) * d * R * .62))
    L.sort(key=lambda q: -q[1])  # 아래 덩어리부터 그려 위 덩어리가 덮는다
    s = R * (.44 if not big else .36)
    for i, (x, y) in enumerate(L):
        ball(px, W, H, x, y + 2, s * 1.05, s * .92, [pal[0]] * 5, r)
        ball(px, W, H, x, y, s * (.9 + r.random() * .25), s * (.78 + r.random() * .2), pal, r)
    for _ in range(30 if big else 10):  # 삐져나온 꽃잎
        a = r.random() * math.tau
        x, y = int(cx + math.cos(a) * R * 1.12), int(cy + math.sin(a) * R * .88)
        if 0 <= x < W - 1 and 0 <= y < H: px[x, y] = pal[3] + (255,); px[x + 1, y] = pal[2] + (255,)
    return im


def rock(W, H, seed):
    im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(seed)
    shadow(px, W, H, W / 2, H - 4, W * .46, 3.5)
    ball(px, W, H, W * .60, H * .58, W * .32, H * .34, ST, r, 0, .05)
    ball(px, W, H, W * .38, H * .50, W * .32, H * .40, ST, r, 0, .05)
    for _ in range(W // 3):
        x = r.randrange(W); y = int(H * .2) + r.randrange(int(H * .3))
        if px[x, y][3] == 255: px[x, y] = GR[3] + (255,)
    return im


def bush(seed):
    W, H = 32, 24; im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(seed)
    shadow(px, W, H, 16, 20, 14, 3)
    for x, y, s in ((8, 14, 7), (24, 14, 7), (16, 11, 9), (12, 15, 6), (20, 16, 6)): ball(px, W, H, x, y, s, s * .8, GR[:5], r)
    return im


def seat():
    """지신 자리: 이끼 낀 둥근 돌판"""
    W, H = 44, 24; im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(3)
    E = lambda cy, rx, ry, c: [px.__setitem__((x, y), c + (255,)) for y in range(H) for x in range(W) if ((x + .5 - W / 2) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1]
    shadow(px, W, H, W / 2, 14, 21, 9)
    E(13.5, 20, 8.5, ST[0]); E(12.5, 19.5, 8.5, ST[1]); E(10.5, 19.5, 8.5, ST[2]); E(10, 18.5, 7.6, ST[3]); E(10, 14, 5.4, ST[1]); E(10.4, 13.4, 5, ST[3])
    for y in range(H):
        for x in range(W):
            if px[x, y][:3] == ST[3] and r.random() < .13: px[x, y] = ST[r.choice((2, 4))] + (255,)
    for k in range(8):  # 가장자리 돌 이음새
        a = k / 8 * math.tau + .2
        for q in range(14, 19): px[int(W / 2 + math.cos(a) * q), int(10 + math.sin(a) * q * .41)] = ST[1] + (255,)
    for _ in range(26):
        a = r.random() * math.tau; x, y = int(W / 2 + math.cos(a) * 19), int(11 + math.sin(a) * 8)
        if 0 <= x < W - 1 and 0 <= y < H: px[x, y] = GR[r.choice((2, 3, 4))] + (255,); px[x + 1, y] = GR[2] + (255,)
    return im


def bridge():
    """나무다리: 가로 2칸, 길 너비에 맞춘다"""
    W, H = 64, 48; im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(8)
    def R(x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                if 0 <= i < W and 0 <= j < H: px[i, j] = c + (255,)
    for x in range(2, 62):
        for y in range(43, 47): px[x, y] = (12, 34, 46, 130)
    for i, x in enumerate(range(2, 62, 6)):
        lift = round(math.sin((x + 3) / W * math.pi) * 3)
        c = WD[r.choice((2, 3, 3))]
        R(x, 9 - lift, 6, 33, c); R(x, 9 - lift, 1, 33, WD[4]); R(x + 5, 9 - lift, 1, 33, WD[0])
        for _ in range(3): R(x + 1 + r.randrange(2), 13 - lift + r.randrange(24), 2, 1, WD[1])
        R(x + 2, 13 - lift, 1, 1, WD[0]); R(x + 2, 36 - lift, 1, 1, WD[0])
        R(x, 42 - lift, 6, 3, WD[1])
        for y0 in (3, 33): R(x, y0 - lift, 6, 2, WD[5]); R(x, y0 + 2 - lift, 6, 2, WD[2]); R(x, y0 + 4 - lift, 6, 1, WD[0])
    for x in (1, 30, 59):
        lift = round(math.sin((x + 2) / W * math.pi) * 3)
        for y0 in (0, 30): R(x, y0 + 1 - (lift if x == 30 else 0), 4, 13, WD[1]); R(x, y0 + 1 - (lift if x == 30 else 0), 1, 13, WD[3]); R(x, max(0, y0 - (lift if x == 30 else 0)), 4, 2, WD[5])
    return im


def hill():
    """큰 바위: 아래가 넓고 위가 평평하다. 밑동은 풀과 잔돌에 묻혀 땅에 박힌 느낌"""
    W, H = 104, 72; im = Image.new('RGBA', (W, H)); px = im.load(); r = random.Random(23)
    cx = 51.5; rag = [r.uniform(0, math.tau) for _ in range(6)]
    wob = lambda a, k: 1 + k * (math.sin(a * 3 + rag[0]) * .5 + math.sin(a * 5 + rag[1]) * .35 + math.sin(a * 9 + rag[2]) * .25)
    def inside(x, y, cy, rx, ry, k):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        return math.hypot((x - cx) / rx, (y - cy) / ry) <= wob(a, k)
    top = lambda x, y: inside(x, y, 21, 36, 13.5, .08)
    # 몸통: 윗면을 아래로 내리면서 조금씩 넓힌 모양을 겹친다
    body = {}
    for k in range(27):
        q = k / 26
        for y in range(H):
            for x in range(W):
                if (x, y) not in body and inside(x, y, 21 + k, 36 + 7 * q ** .7, 13.5 + 1.5 * q, .08): body[x, y] = q
    # 바위 면: 몇 개의 큰 면으로 나누고 왼쪽 면은 밝게, 오른쪽 면은 어둡게
    F = [(3, 40, 3), (15, 50, 4), (24, 38, 3), (36, 55, 2), (45, 42, 3), (58, 54, 2), (68, 42, 2), (80, 52, 1), (90, 40, 1), (99, 48, 0), (30, 62, 1), (74, 62, 1)]
    def facet(x, y):
        L = sorted((math.hypot(x - a, (y - b) * .75), i) for i, (a, b, _) in enumerate(F)); return L[0][1], L[1][0] - L[0][0]
    n = pnoise(61, 4, 104, 72); n2 = pnoise(62, 8, 104, 72)
    for (x, y), q in body.items():
        if top(x, y): continue
        i, gap = facet(x + (n2[y, x] - .5) * 7, y + (n[y, x] - .5) * 5); c = F[i][2]
        if gap < .8: c = 0
        elif gap < 2.2 and facet(x + 2, y)[0] == i: c = min(5, c + 1)  # 면 모서리에 빛
        elif n[y, x] > .74: c = min(5, c + 1)
        elif n[y, x] < .20: c = max(0, c - 1)
        if q > .86: c = max(0, c - 1)  # 밑동은 그늘
        px[x, y] = ST[c] + (255,)
    C = [(30, 14, 46, 24), (46, 24, 43, 33), (62, 11, 70, 21), (70, 21, 84, 24)]  # 윗면 금
    for y in range(H):
        for x in range(W):
            if not top(x, y): continue
            c = 4 if n2[y, x] > .36 else 3
            if n[y, x] > .80: c = 5
            if not top(x, y + 1): c = 5          # 앞 모서리는 가장 밝다
            elif not top(x, y - 1): c = 2
            elif not top(x + 1, y): c = 3
            px[x, y] = ST[c] + (255,)
    for a, b, c, d in C:
        m = max(abs(c - a), abs(d - b))
        for k in range(m):
            x = round(a + (c - a) * k / m + math.sin(k * 1.1) * 1.1); y = round(b + (d - b) * k / m)
            if top(x, y) and top(x, y + 2): px[x, y] = ST[2] + (255,); px[x, y + 1] = ST[5] + (255,)
    for _ in range(9):  # 이끼
        x, y = r.randrange(16, 88), r.randrange(10, 32)
        for _ in range(8):
            u, v = x + r.randrange(-3, 4), y + r.randrange(-1, 2)
            if top(u, v) and top(u, v + 1): px[u, v] = GR[r.choice((3, 4))] + (255,)
    # 땅에 닿는 곳: 바짝 붙은 그늘 → 잔돌 → 밑동을 덮는 풀
    low = {}
    for x, y in body: low[x] = max(low.get(x, 0), y)
    for x, y in low.items():
        for k in range(1, 4 if x < 60 else 5):
            if y + k < H and not px[x, y + k][3]: px[x, y + k] = (14, 28, 20, 130 - k * 22)
    for x0, s0 in ((13, 5), (20, 3), (86, 5), (92, 3), (66, 3)):
        y0 = low.get(x0, 50) + 1; ball(px, W, H, x0, y0, s0, s0 * .75, ST, r, 0, .05)
    for x in range(4, 100):
        if x not in low or r.random() > .62: continue
        h = r.randrange(3, 8)
        for k in range(h):
            y = low[x] + 2 - k
            if 0 <= y < H: px[x, y] = GR[1 if k == 0 else 2 if k < h * .5 else 3 if k < h - 1 else 4] + (255,)
    return im


def decal(kind, seed):
    im = Image.new('RGBA', (T, T)); px = im.load(); r = random.Random(seed)
    if kind == 'petal':
        for _ in range(16): x, y = r.randrange(31), r.randrange(32); px[x, y] = PK[r.choice((3, 4))] + (255,); px[x + 1, y] = PK[r.choice((2, 3))] + (255,)
    else:
        for _ in range(4):
            x, y = r.randrange(4, 28), r.randrange(6, 26); c = (255, 244, 214) if kind == 'white' else (246, 208, 92)
            px[x, y + 2] = GR[1] + (255,); px[x, y + 3] = GR[0] + (255,)
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)): px[x + dx, y + dy] = c + (255,)
            px[x, y] = (214, 138, 48, 255)
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    S = {}
    for k in range(4): S[f'grass{k}'] = Image.fromarray(grass(100 + k)).convert('RGBA')
    for k in ('dirt', 'water'):
        for m in range(1, 16):
            S[f'{k}{m:02d}'] = Image.fromarray(join(k, m, 100)).convert('RGBA')
            if k == 'dirt':  # 자갈 자리만 다른 장을 두 벌 더
                for v in 'bc': S[f'{k}{m:02d}{v}'] = Image.fromarray(join(k, m, 100 + ord(v))).convert('RGBA')
    S.update(seat=seat(), bridge=bridge(), hill=hill(), tree0=tree(56, 68, 1), tree1=tree(56, 68, 7), tree2=tree(48, 58, 4), tree3=tree(56, 68, 9, pal=[GR[0], GR[1], GR[2], GR[3], GR[4], GR[5]]),
             bigtree=tree(120, 128, 12, True), rock0=rock(26, 20, 1), rock1=rock(18, 14, 2), bush0=bush(1), bush1=bush(2), petal=decal('petal', 1), white=decal('white', 2), yellow=decal('yellow', 6))
    for k, v in S.items(): v.save(os.path.join(OUT, k + '.png'))
    return S


if __name__ == '__main__':
    print(len(main()), '장')
