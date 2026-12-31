"""킹덤러쉬식 1장 맵 열 장: kr_maps.json 의 길(way)·터(plot)·수호석(stone)·냇가(water)로 hub/kr_1_N.webp 를 그린다.
자리는 규칙 단위(960×544), 그림은 그 2/3. 냇가가 길을 건너는 곳마다 다리를 놓고 kr_maps.json 의 bridge 에 적는다.
쓰는 법: python3 -W ignore -B tools/boards.py [번호…]"""
import sys, json, math, random
sys.path.insert(0, 'tools')
from mini import board, OB, GR
from curve import curve, plots
from PIL import Image
M = json.load(open('kr_maps.json')); only = sys.argv[1:] or list(M)
FIX4 = (('rocks', 262, 250), ('rock', 398, 306), ('bushf', 312, 166), ('bush', 396, 226), ('bush', 150, 150), ('lamp', 124, 300), ('pagoda', 24, 200), ('stump', 452, 122), ('bushf', 474, 176), ('log', 262, 322), ('fence', 150, 288), ('fence', 181, 288), ('rock', 214, 178), ('bushf', 330, 24), ('young', 352, 36), ('rocks', 224, 30))
def cross(m):
    out = []; W = m.get('water')
    if not W: return out
    for (a, b), (c, d) in [q for w in m.get('ways') or [m['way']] for q in zip(w, w[1:])]:
        for (e, f), (g, h) in zip(W, W[1:]):
            D = (c - a) * (h - f) - (d - b) * (g - e)
            if not D: continue
            t = ((e - a) * (h - f) - (f - b) * (g - e)) / D; u = ((e - a) * (d - b) - (f - b) * (c - a)) / D
            if 0 <= t <= 1 and 0 <= u < 1: out.append([round(a + (c - a) * t), round(b + (d - b) * t), 'EW' if abs(c - a) > abs(d - b) else 'NS'])
    return out
# ── 마을: 당근을 가운데 두고 동서남북 네 길이 들어온다(0 동, 1 북, 2 서, 3 남). 판마다 열리는 길이 다르다(kr_stage.json 의 rt).
# roads: 지나갈 점들, plaza: 당근 둘레 마당 반지름, box: 싸움터(규칙 자리). 화면 둘레 숲까지 넓게 쓴다
VIL = {'1': dict(stone=[480, 326], plaza=138, n=12, box=(-150, -75, 1110, 625),
  roads=[[(1700, 120), (1300, 120), (1110, 106), (985, 86), (890, 150), (950, 262), (1000, 372), (900, 452), (788, 400), (762, 292), (690, 280), (612, 330)],
         [(560, -560), (562, -200), (580, -70), (690, -20), (726, 78), (612, 112), (480, 36), (360, -18), (258, 62), (288, 178), (372, 268)],
         [(-740, 330), (-330, 330), (-150, 318), (-40, 214), (30, 120), (138, 150), (150, 262), (52, 340), (96, 452), (222, 460), (282, 370), (350, 334)],
         [(760, 1100), (762, 800), (748, 640), (668, 536), (560, 566), (450, 600), (346, 548), (388, 462), (474, 418)]],
  water=[[1190, -330], [1160, -120], [1182, 60], [1160, 200], [1186, 380], [1162, 560], [1190, 720], [1170, 960]])}
def village(v):
    W = [curve(q) for q in v['roads']]; ln = lambda w: sum(math.dist(p, q) for p, q in zip(w, w[1:])); X0, Y0, X1, Y1 = v['box']; L = max(map(ln, W)); O = []; B = []
    for w in W:  # 짧은 길은 화면 밖 첫머리를 늘려 길이를 맞춘다
        c = L - ln(w); d = math.dist(w[0], w[1]); w = w if c < 1 else [[round(w[0][0] - (w[1][0] - w[0][0]) * c / d, 1), round(w[0][1] - (w[1][1] - w[0][1]) * c / d, 1)]] + w; O.append(w); s = 0
        for p, q in zip(w, w[1:]):  # 막을 자리: 싸움터 어귀
            s += math.dist(p, q)
            if X0 + 70 < q[0] < X1 - 70 and Y0 + 40 < q[1] < Y1 - 40: break
        B.append(round(s))
    m = dict(way=O[0], ways=O, mg=round(L, 1), stone=v['stone'], blk=B, plaza=v['plaza'], area=[round(q * 2 / 3) for q in v['box']])
    if 'water' in v: m['water'] = v['water']
    near = [p for w in O for p in w if X0 - 60 < p[0] < X1 + 60 and Y0 - 60 < p[1] < Y1 + 60]
    m['plot'] = plots(near, v['stone'], v['n'], [(x - 62, y - 62, x + 62, y + 62) for x, y in curve(v['water'], 30)] + [(355, 40, 605, 420)] if 'water' in v else (), (X0 + 40, Y0 + 40, X1 - 40, Y1 - 30)); print('길이', round(L), [round(ln(w)) for w in W], '막을 곳', B); return m
for n, v in VIL.items(): M[n] = village(v)
for n, m in M.items(): m.pop('bridge', None); B = cross(m); (B and m.__setitem__('bridge', B))
json.dump(M, open('kr_maps.json', 'w'), separators=(',', ':'))
for n in only: board(M[n], f'hub/kr_1_{n}.webp', 7 if n == '4' else 100 + int(n) * 13, FIX4 if n == '4' else None); print(n, M[n].get('bridge', ''))
