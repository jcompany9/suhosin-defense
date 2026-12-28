"""마당에서 이어지는 1장 월드맵 (봄 타일). → hub/world1.webp, 판 자리는 hub/world1.json
칸 32, 가로 62칸 세로 10칸, 둘레 여백 7·4칸. 왼쪽 0~10칸은 열두 지신이 서는 원판 자리라 비운다."""
import json, math, os, random, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import tiles, props, spring
from tilemap import nodes
T, M, V, W, H = 32, 7, 4, 64, 10
ROAD = [[9, 5], [14, 5], [14, 2], [20, 2], [20, 7], [25, 7], [25, 4], [33, 4], [33, 7], [39, 7], [39, 3], [45, 3], [45, 7], [51, 7], [51, 4], [56, 4], [56, 2], [60, 2]]
box = lambda x0, y0, x1, y1: {(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)}
WATER = box(28, 1, 29, 8) | box(28, 8, 32, 9) | box(31, 8, 32, 15)                       # 폭포에서 내려와 아래로 빠지는 개울
HIGH = box(21, -6, 44, 0) | box(44, -6, 54, 1) | box(54, -6, 63, -1) | box(63, -6, 74, 1)  # 높은 땅 (아래쪽이 절벽)
OPEN = [(17, 4.6, 74, 60), (22.6, 4.4, 56, 46), (36, 5.2, 74, 50), (42, 5.6, 64, 44), (48, 5, 70, 52), (59.5, 4.4, 100, 70), (31.5, 5.6, 40, 44), (25.5, 1.8, 60, 30), (11.5, 3.6, 30, 30)]  # 나무를 비워 둘 풀밭 [가운데 칸, 반너비, 반높이]
BIG = [(17, 5.9), (36, 5.7), (48, 5.9), (61, 6.2)]
DECO = [('lantern', 11.6, 3.9), ('lantern', 18.9, 4.2), ('stump', 22, 5.4), ('bush0', 23.4, 4.6), ('logh', 22.4, 8.6), ('sd', 26.7, 2.9), ('sd', 30.8, 2.9), ('rock0', 26.9, 6), ('dt', 34.2, 5.2), ('stump', 37.6, 4.4), ('dt', 41, 6), ('js', 42.9, 6), ('flower', 42, 4.6), ('logh', 49.5, 8.6), ('lantern', 46.4, 4.4), ('js', 53, 6), ('dt', 55, 6.2), ('lantern', 58.6, 3.9), ('lantern', 62.4, 3.9), ('flower', 58.4, 5.6), ('tall', 59.2, 5.8), ('tall', 63.2, 5.4)]


def main(seed=11):
    S = {**tiles.main(), **props.all_props(), **spring.load()}; r = random.Random(seed)
    im = Image.new('RGBA', ((W + 2 * M) * T, (H + 2 * V) * T)); ox, oy = M * T, V * T; R = nodes(ROAD)
    mk = lambda N, x, y: sum(1 << k for k, (a, b) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))) if (x + a, y + b) in N)
    for y in range(-V, H + V):
        for x in range(-M, W + M):
            at = (x * T + ox, y * T + oy); d, w, h = mk(R - WATER, x, y), mk(WATER, x, y), 15 - mk(HIGH, x, y)
            im.paste(S[f'grass{r.choice((0, 1, 2))}'], at)
            if 0 < h < 15: im.paste(S[f'cliff{h:02d}'], at)
            if w: im.paste(S[f'water{w:02d}'], at)
            if d:
                t = S[f'dirt{d:02d}' + r.choice(('', 'b', 'c'))]
                if w: im.paste(t, at, Image.fromarray(((tiles.corner_field(d)[3:-3, 3:-3] > .5) * 255).astype('uint8')))
                else: im.paste(t, at)
            elif not w and h == 15 and r.random() < .1: im.alpha_composite(S[r.choice(('white', 'yellow', 'petal'))], at)
    # 판 자리: 길을 따라 고르게 20곳
    P = [(a * T, b * T) for a, b in ROAD]; L = [math.dist(a, b) for a, b in zip(P, P[1:])]; tot = sum(L)
    def on(d):
        for (a, b), l in zip(zip(P, P[1:]), L):
            if d <= l: return a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l
            d -= l
        return P[-1]
    ST = [[round(v) for v in on(d)] + [round(d)] for d in (86 + (tot - 100) * i / 19 for i in range(20))]  # [x, y, 길 처음부터 걸은 거리]
    O = []; near = lambda x, y, N, d: any(abs(a * T - x) < d and abs(b * T - y) < d for a, b in N)
    edge = {(x, y) for x, y in HIGH if (x, y + 1) not in HIGH or (x + 1, y) not in HIGH or (x - 1, y) not in HIGH}
    foot = {(x, y) for x, y in HIGH if (x, y + 1) not in HIGH}
    def ok(x, y, w, h, g=26):
        if x < 10.6 * T and -20 < y and y - h < 9.4 * T and x > -30: return False                                          # 원판
        for j in range(0, h, 12):
            for i in range(-w // 2, w // 2 + 1, 12):
                if near(x + i, y - j, R, g) or near(x + i, y - j, WATER, 30): return False
        if any(abs(a * T - x) < 30 and -4 < y - b * T < 46 for a, b in edge): return False                                 # 절벽 면
        return not any(abs(a - x) < (w + c) * .37 and abs(b - y) < 19 for _, a, b, c in O)
    O.append(('fall', 28.5 * T, 1.5 * T, 60)); O.append(('brh', 28.5 * T, 4 * T + 24, 94))
    for a, b in BIG:
        O.append(('bigtree', a * T, b * T, 104))
        for k in range(3): im.alpha_composite(S['petals'], (int(a * T + (k - 1) * 26 - 15 + ox), int(b * T - 12 + (k % 2) * 8 + oy)))
    for n, a, b in DECO: O.append((n, int(a * T), int(b * T), S[n].width))
    for _ in range(900):                                                                                                    # 풀·꽃·덤불·돌 무리
        x, y = r.randrange(0, W * T), r.randrange(20, H * T)
        if ok(x, y, 26, 20, 30) and sum(1 for q in O if abs(q[1] - x) < 40 and abs(q[2] - y) < 34) < 2 and r.random() < .3: O.append((r.choice(('tall', 'tall', 'flower', 'bush0', 'rock0')), x, y, 24))
    for _ in range(42000):
        x, y = r.randrange(-M * T, (W + M) * T), r.randrange(-V * T, (H + V) * T + 40); n = r.choice(('pink',) * 5 + ('wood',))
        if n == 'pink' and r.random() < (x / T - 14) / 52 + .25 * math.sin(x / 80) * math.cos(y / 60): n = 'deep'                     # 오른쪽으로 갈수록 진분홍
        w, h = S[n].size
        if any(((x - a * T) / c) ** 2 + ((y - 12 - b * T) / d) ** 2 < 1 or ((x - a * T) / c) ** 2 + ((y - h * .6 - b * T) / d) ** 2 < 1 for a, b, c, d in OPEN): continue
        if any(abs(a - x) < (w + c) / 2 - 6 and b < y < b + h - 6 for q, a, b, c in O[2:2 + len(BIG) + len(DECO)]): continue  # 소품을 가리지 않게
        if any(abs(a * T - x) < 30 + w / 2 - 10 and b * T + 46 <= y and y - h < b * T + 34 for a, b in foot): continue       # 절벽 면을 가리지 않게
        if ok(x, y, int(w * .8), int(h * .92)): O.append((n, x, y, w))
    SH = set(props.SHADOW) | {'bush0', 'rock0', 'lantern', 'stump', 'logh', 'bigtree', 'sd', 'dt', 'js'}
    for n, x, y, w in sorted(O, key=lambda o: o[2] if o[0] not in ('brh', 'fall') else -999):
        t = S[n]; x, y = int(x), int(y)
        if n in SH:
            q = Image.new('RGBA', (t.width + 8, 14)); ImageDraw.Draw(q).ellipse((4 + t.width * .12, 1, 4 + t.width * .88, 13), fill=(18, 34, 24, 120)); lay(im, q, x - q.width // 2 + ox, y - 4 + oy)
        lay(im, t, x - t.width // 2 + ox, y - t.height + 6 + oy)
    im.convert('RGB').save('hub/world1.webp', lossless=True, quality=100, method=6); json.dump({'st': ST, 'road': P}, open('hub/world1.json', 'w')); plates(); print(im.size, os.path.getsize('hub/world1.webp'), ST)


def plates():
    """판 발판: 가로로 긴 돌 발판, 두 발이 딱 올라간다. 칸 64x32, 가운데 (32,14). 줄 = 보통·보스, 칸 = 깬 판·지금 판·잠긴 판 → hub/plate.png"""
    K = 8; sh = Image.new('RGBA', (192, 64))
    PAL = [((255, 226, 150), (232, 184, 92), (176, 116, 48), (250, 240, 200)), ((255, 176, 120), (222, 84, 52), (150, 40, 30), (255, 226, 180)), ((150, 146, 138), (108, 104, 100), (72, 68, 68), (176, 172, 164))]
    def el(w, h, cy):
        m = Image.new('L', (64 * K, 32 * K)); ImageDraw.Draw(m).ellipse(((32 - w) * K, (cy - h) * K, (32 + w) * K - 1, (cy + h) * K - 1), fill=255); return m.resize((64, 32), Image.BOX).point(lambda v: 255 if v > 127 else 0)
    for j, (w, h) in enumerate(((23, 8.5), (29, 11))):
        for i, (lt, md, dk, hi) in enumerate(PAL):
            c = Image.new('RGBA', (64, 32)); f = lambda col, m: c.paste(col + (255,), (0, 0), m)
            sd = Image.new('RGBA', (64, 32), (18, 34, 24, 110)); c.paste(sd, (0, 0), el(w + 2, h + 1, 19))
            for k in range(5): f((34, 20, 14), el(w + 1, h + 1, 14 + k))
            for k in range(4): f(dk, el(w, h, 14 + k))
            f(lt, el(w, h, 14)); f(md, el(w - 2, h - 1.5, 14.6)); f(dk, el(w - 5, h - 3, 14)); f(tuple(int(a * .55 + b * .45) for a, b in zip(md, dk)), el(w - 6, h - 3.8, 14.4))
            for x, y in ((-w + 6, -4), (-w + 9, -6), (w - 8, 5)): c.putpixel((int(32 + x), 14 + y), hi + (255,))
            sh.alpha_composite(c, (i * 64, j * 32))
    sh.save('hub/plate.png')


def lay(im, t, x, y):
    c = (max(0, -x), max(0, -y))
    if c[0] >= t.width or c[1] >= t.height or x >= im.width or y >= im.height: return
    t = t.crop((c[0], c[1], min(t.width, im.width - x), min(t.height, im.height - y)))
    if t.width > 0 and t.height > 0: im.alpha_composite(t, (max(0, x), max(0, y)))


if __name__ == '__main__': main()
