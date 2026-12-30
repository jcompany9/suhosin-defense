"""킹덤러쉬식 1장 맵 열 장: kr_maps.json 의 길(way)·터(plot)·수호석(stone)·냇가(water)로 hub/kr_1_N.webp 를 그린다.
자리는 규칙 단위(960×544), 그림은 그 2/3. 냇가가 길을 건너는 곳마다 다리를 놓고 kr_maps.json 의 bridge 에 적는다.
쓰는 법: python3 -W ignore -B tools/boards.py [번호…]"""
import sys, json, math, random
sys.path.insert(0, 'tools')
from mini import board, OB, GR
from PIL import Image
M = json.load(open('kr_maps.json')); only = sys.argv[1:] or list(M)
FIX4 = (('rocks', 262, 250), ('rock', 398, 306), ('bushf', 312, 166), ('bush', 396, 226), ('bush', 150, 150), ('lamp', 124, 300), ('pagoda', 24, 200), ('stump', 452, 122), ('bushf', 474, 176), ('log', 262, 322), ('fence', 150, 288), ('fence', 181, 288), ('rock', 214, 178), ('bushf', 330, 24), ('young', 352, 36), ('rocks', 224, 30))
def cross(m):
    out = []; W = m.get('water')
    if not W: return out
    for (a, b), (c, d) in zip(m['way'], m['way'][1:]):
        for (e, f), (g, h) in zip(W, W[1:]):
            D = (c - a) * (h - f) - (d - b) * (g - e)
            if not D: continue
            t = ((e - a) * (h - f) - (f - b) * (g - e)) / D; u = ((e - a) * (d - b) - (f - b) * (c - a)) / D
            if 0 <= t <= 1 and 0 <= u < 1: out.append([round(a + (c - a) * t), round(b + (d - b) * t), 'EW' if b == d else 'NS'])
    return out
for n, m in M.items(): m.pop('bridge', None); B = cross(m); (B and m.__setitem__('bridge', B))
json.dump(M, open('kr_maps.json', 'w'), separators=(',', ':'))
for n in only: board(M[n], f'hub/kr_1_{n}.webp', 7 if n == '4' else 100 + int(n) * 13, FIX4 if n == '4' else None); print(n, M[n].get('bridge', ''))
