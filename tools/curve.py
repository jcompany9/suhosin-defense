"""꼬불꼬불한 길 만들기: 지나갈 점 몇 개를 부드러운 곡선으로 잇고, 길가에 장승 터를 고른다. tools/boards.py와 시안이 부른다"""
import math
def curve(P, step=15):
    """점들을 지나는 부드러운 선(캣멀롬)을 step칸마다 끊은 꺾은선"""
    Q = [P[0]] + list(P) + [P[-1]]; F = []
    for a, b, c, d in zip(Q, Q[1:], Q[2:], Q[3:]):
        T = [0]
        for u, v in ((a, b), (b, c), (c, d)): T.append(T[-1] + max(1e-3, math.dist(u, v)) ** .5)
        for i in range(24):
            t = T[1] + (T[2] - T[1]) * i / 24; L = lambda u, v, x, y: tuple(p * (y - t) / (y - x) + q * (t - x) / (y - x) for p, q in zip(u, v))
            A, B, C = L(a, b, T[0], T[1]), L(b, c, T[1], T[2]), L(c, d, T[2], T[3]); F.append(L(L(A, B, T[0], T[2]), L(B, C, T[1], T[3]), T[1], T[2]))
    F.append(P[-1]); O = [F[0]]; need = step
    for a, b in zip(F, F[1:]):
        l = math.dist(a, b); s = 0
        while l - s >= need: s += need; O.append((a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l)); need = step
        need -= l - s
    if math.dist(O[-1], F[-1]) > 5: O.append(F[-1])
    return [[round(x), round(y)] for x, y in O]
def plots(W, stone, n=8, bad=(), box=(60, 70, 910, 500)):
    """장승 터: 길에서 75칸쯤 떨어진 곳 가운데 둘레 140칸에 길이 가장 많이 걸리는 곳부터. bad: 피할 네모(단추 자리)"""
    L = [0]
    for a, b in zip(W, W[1:]): L.append(L[-1] + math.dist(a, b))
    C = []
    for x in range(box[0], box[2], 8):
        for y in range(box[1], box[3], 8):
            if any(a < x < c and b < y < d for a, b, c, d in bad) or math.hypot(x - stone[0], y - stone[1]) < 90: continue
            q = [math.hypot(x - a, (y - b)) for a, b in W]; m = min(q)
            if not 70 <= m <= 88: continue
            C.append([sum(1 for (a, b) in W if math.hypot(x - a, (y - b) / .72) < 140), x, y])
    O = []; hit = [0] * len(W)
    while len(O) < n and C:  # 이미 지키는 길은 값을 깎아 고루 퍼지게
        v = lambda c: sum(1 / (1 + hit[i]) for i, (a, b) in enumerate(W) if math.hypot(c[1] - a, (c[2] - b) / .72) < 140)
        b = max(C, key=v); O.append([b[1], b[2]])
        for i, (x, y) in enumerate(W): hit[i] += math.hypot(b[1] - x, (b[2] - y) / .72) < 140
        C = [c for c in C if math.hypot(c[1] - b[1], (c[2] - b[2]) * 1.2) > 100]
    return O
