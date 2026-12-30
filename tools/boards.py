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
# ── 마을: 한 맵에 길이 여럿이고 당근 앞에서 합쳐진다. 판마다 열리는 길이 다르다(kr_stage.json 의 rt). roads: 지나갈 점들, tail: 합쳐진 뒤, blk: 막을 자리(길 거리), no: 터를 두지 않을 네모(단추 자리)
VIL = {'1': dict(stone=[70, 330], tail=[(330, 340), (262, 412), (170, 392), (112, 324)], blk=[250, 235], n=8,
  roads=[[(1300, 236), (1110, 246), (960, 240), (832, 268), (782, 366), (680, 420), (570, 372), (470, 300)],
         [(640, -330), (640, -144), (650, 10), (690, 110), (630, 190), (520, 150), (430, 90), (310, 100), (258, 190), (322, 262)]],
  water=[[872, -330], [884, -60], [872, 90], [884, 240], [872, 390], [896, 540], [874, 900]])}
NO = ((0, 400, 150, 544), (770, 420, 960, 544), (0, 0, 330, 70), (740, 0, 960, 70))
def village(v):
    W = [curve(q + v['tail']) for q in v['roads']]; near = lambda w: min(range(len(w)), key=lambda i: math.dist(w[i], v['tail'][0])); a = near(W[0]); T = W[0][a:]  # 꼬리는 첫 길 것을 같이 쓴다
    W = [w[:near(w) - (i > 0)] + T for i, w in enumerate(W)]; ln = lambda w: sum(math.dist(p, q) for p, q in zip(w, w[1:])); L = min(map(ln, W)); O = []
    for w in W:  # 화면 밖 첫머리를 잘라 길이를 똑같이 맞춘다
        c = ln(w) - L
        while c > 0:
            d = math.dist(w[0], w[1])
            if d <= c + .01: w = w[1:]; c -= d; continue
            q = c / d; w = [[round(w[0][0] + (w[1][0] - w[0][0]) * q, 1), round(w[0][1] + (w[1][1] - w[0][1]) * q, 1)]] + w[1:]; c = 0
        O.append(w)
    m = dict(way=O[0], ways=O, mg=round(L - ln(T), 1), stone=v['stone'], blk=v['blk']); 
    if 'water' in v: m['water'] = v['water']
    m['plot'] = plots([p for w in O for p in w if -20 < p[0] < 980 and -20 < p[1] < 564], v['stone'], v['n'], NO + tuple((x - 60, y - 60, x + 60, y + 60) for x, y in (curve(v['water'], 30) if 'water' in v else ()))); print('길이', L, '시작', [w[0] for w in O]); return m
for n, v in VIL.items(): M[n] = village(v)
for n, m in M.items(): m.pop('bridge', None); B = cross(m); (B and m.__setitem__('bridge', B))
json.dump(M, open('kr_maps.json', 'w'), separators=(',', ':'))
for n in only: board(M[n], f'hub/kr_1_{n}.webp', 7 if n == '4' else 100 + int(n) * 13, FIX4 if n == '4' else None); print(n, M[n].get('bridge', ''))
