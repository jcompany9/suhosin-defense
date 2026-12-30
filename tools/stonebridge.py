"""냇가 건너기: 길과 냇가가 만나는 자리에 큰 너럭돌 하나를 박는다. 코드로 찍은 도트 (2026-12-30, 사용자)"""
import random
K = (38, 24, 34, 255); HI = (232, 228, 214, 255); L = (198, 194, 190, 255); M = (167, 166, 172, 255); D = (124, 124, 140, 255); DD = (84, 78, 98, 255); G = (122, 176, 92, 255); GD = (83, 132, 73, 255); F = (214, 246, 246, 255); S = (58, 138, 172, 255)
wet = lambda c: c[2] > c[0] + 40 and c[2] > 150
class Px:
    def __init__(s, im): s.p = im.load(); s.w, s.h = im.size; s.o = im.copy().load()
    def get(s, x, y): return 0 <= x < s.w and 0 <= y < s.h and wet(s.o[x, y])
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[x, y] = c
def steps(im, x, y):
    """(x, y): 길 가운데와 냇가가 만나는 점. 큰 너럭돌 하나를 물 한가운데 박아 둔다(사용자). 양옆으로 물이 돌아 흐른다"""
    p = Px(im); X = [u for u in range(x - 45, x + 46) if p.get(u, y)]; a, b = min(X), max(X); r = random.Random(x * 7 + y)
    big(p, (a + b) // 2, y - 1, (b - a) // 2 - 3, 17, r)
def big(p, cx, cy, w, h, r):
    top = {}; J = [r.uniform(-.055, .055) for _ in range(16)]
    import math
    for y in range(-h, h + 1):
        for x in range(-w, w + 1):
            t = (math.atan2(y / h, x / w) / math.pi * 8) % 16; i = int(t); j = J[i] * (1 - t % 1) + J[(i + 1) % 16] * (t % 1)  # 둘레를 들쭉날쭉하게
            if abs(x / (w + .3)) ** 2.9 + abs(y / (h + .3)) ** 2.9 <= 1 - .06 + j: top[x, y] = 1
    side = {(x, y + k) for x, y in top for k in range(1, 6)} - set(top); body = set(top) | side
    ring = lambda B: {(x + a, y + b) for x, y in B for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))} - B
    edge = ring(body); f1 = ring(body | edge); f2 = ring(body | edge | f1)
    for x, y in f2:
        if p.get(cx + x, cy + y) and (x * 3 + y * 5) % 4: p.set(cx + x, cy + y, S)
    for x, y in f1:
        if p.get(cx + x, cy + y): p.set(cx + x, cy + y, F if (x + y) % 7 else S)
    for x, y in edge: p.set(cx + x, cy + y, K)
    for x, y in side: d = next(k for k in range(1, 6) if (x, y - k) in top); p.set(cx + x, cy + y, D if d < 3 else DD if d < 5 else (66, 58, 80, 255))
    for a, b in top:
        out = lambda n: (a, b - n) not in top or (a - n, b) not in top; low = lambda n: (a, b + n) not in top or (a + n, b) not in top
        p.set(cx + a, cy + b, HI if out(1) else M if low(1) else (210, 206, 200, 255) if out(4) and r.random() < .8 else (182, 179, 180, 255) if low(4) and r.random() < .8 else L)
    for sx, sy, n, dx in ((-w // 2, -h // 2, 9, 1), (w // 4, 1, 8, -1), (-w // 5, h // 2, 6, 1)):  # 금
        x, y = sx, sy
        for k in range(n):
            if (x, y) in top: p.set(cx + x, cy + y, DD if k % 3 else D); (x + 1, y + 1) in top and p.set(cx + x + 1, cy + y + 1, HI) if k % 2 else None
            x += dx * (1 if k % 3 else 0); y += 1 if k % 2 or not k % 3 else 0
    for _ in range(16): a, b = r.choice(sorted(top)); p.set(cx + a, cy + b, M)
    for sx, sy, n in ((-w + 3, h // 3, 13), (w // 2, -h + 4, 9), (w // 3, h - 4, 12)):  # 이끼
        for _ in range(n * 3):
            a, b = sx + round(r.gauss(0, 2.6)), sy + round(r.gauss(0, 1.8))
            if (a, b) in top: p.set(cx + a, cy + b, G if r.random() < .65 else GD)
