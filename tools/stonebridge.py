"""돌 징검다리: 냇가가 길을 건너는 자리의 물 위에 납작한 돌을 띄엄띄엄 놓는다. 코드로 찍은 도트 (2026-12-30, 사용자)"""
import random
K = (38, 24, 34, 255); HI = (232, 228, 214, 255); L = (198, 194, 190, 255); M = (167, 166, 172, 255); D = (124, 124, 140, 255); DD = (84, 78, 98, 255); G = (122, 176, 92, 255); GD = (83, 132, 73, 255); F = (214, 246, 246, 255); S = (58, 138, 172, 255)
wet = lambda c: c[2] > c[0] + 40 and c[2] > 150
def stone(p, cx, cy, w, h, r, moss):
    """돌 하나: 납작한 윗면 w×h, 옆면 3점, 물에 닿는 곳에 흰 물결"""
    top = {}; e = r.choice((2.3, 2.7, 3.2)); sk = r.uniform(-.12, .12)
    for y in range(-h, h + 1):
        for x in range(-w, w + 1):
            if abs((x + y * sk * 3) / (w + .3)) ** e + abs(y / (h + .3)) ** e <= 1: top[x, y] = 1
    side = {(x, y + k) for x, y in top for k in (1, 2, 3)} - set(top); body = set(top) | side
    edge = {(x + a, y + b) for x, y in body for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))} - body
    foam = {(x + a, y + b) for x, y in edge for a, b in ((1, 0), (-1, 0), (0, 1))} - edge - body
    def put(x, y, c):
        if p.get(cx + x, cy + y): p.set(cx + x, cy + y, c)
    for x, y in foam: put(x, y, F if y > 0 and (x + cx) % 5 else S)
    for x, y in edge: p.set(cx + x, cy + y, K)
    for x, y in side: p.set(cx + x, cy + y, D if (x, y - 1) in top else DD)
    for x in top:
        a, b = x; up = (a, b - 1) not in top or (a - 1, b) not in top; dn = (a, b + 1) not in top or (a + 1, b) not in top
        p.set(cx + a, cy + b, HI if up else M if dn else L)
    for _ in range(3): a, b = r.choice(sorted(top)); p.set(cx + a, cy + b, M)
    if r.random() < .5:  # 금
        a, b = r.randint(-2, 2), -1
        for k in range(3):
            if (a + k, b + k // 2) in top: p.set(cx + a + k, cy + b + k // 2, D)
    if moss:
        a = r.choice((-w + 2, w - 5))
        for k in range(5):
            for q in (a + k, h - 1 - k % 2), (a + k, h):
                if q in top: p.set(cx + q[0], cy + q[1], G if (k + q[1]) % 3 else GD)
class Px:
    def __init__(s, im): s.p = im.load(); s.w, s.h = im.size; s.o = im.copy().load()
    def get(s, x, y): return 0 <= x < s.w and 0 <= y < s.h and wet(s.o[x, y])
    def set(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[x, y] = c
def steps(im, x, y):
    """(x, y): 길 가운데와 냇가가 만나는 점. 길 폭(위아래 21점)만큼 네 줄을 어긋나게"""
    p = Px(im); r = random.Random(x * 7 + y)
    for j, dy in enumerate((-17, -6, 5, 16)):
        v = y + dy; X = [u for u in range(x - 45, x + 46) if p.get(u, v)]
        if not X: continue
        a, b = min(X), max(X); g = b - a  # 한 줄에 두 개씩, 줄마다 어긋나게: 사이로 물이 보인다
        for f in ((.2, .66), (.36, .84))[j % 2]:
            w = r.choice((5, 5, 6)); stone(p, round(a + g * f) + r.choice((-1, 0, 1)), v + r.choice((-1, 0, 0)), w, 3, r, r.random() < .4)
