"""새 그림체(세로 360칸, 토끼 기준) 그림 묶음 → hub/mini.png + mini.json, 맵 hub/kr_1_4.webp
사용자 그림: 토끼 art/mini/myo/*.png (한 칸 64×64, 발 (32,54)). 장승은 art/mini/totem, 물건과 바닥은 art/mini/map. 병사와 적은 여기서 그리는 임시 그림이고,
정식 그림이 오면 art/mini/<이름>/ 에 넣고 load()로 바꿔 끼운다. 맵 길과 터는 kr_maps.json (tools/kr_map.py 의 WAY·PLOT, 960×544) 을 2/3 로 줄여 쓴다.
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
# ── 적: 사용자 그림 art/mini/foe (4칸씩, 한 장 50ms, 기준점은 motion.json). m 이동, a 공격, k 쓰러짐, x 피격(도깨비불만), b 등장(도깨비불), 덩치 p 긴팔 u 이빨 털기 i 대기, 덧니깨비 v 날기 l 착지 ──
# 원 효과 금지: 효과 겹이 따로 있으면 몸 그림만 쓰고, 합쳐진 그림은 16번 장부터 앞쪽에 둥글게 흩어지는 잔 점을 지운다.
def nodots(im, x0):
    p = im.load(); seen = set()
    for y in range(im.height):
        for x in range(im.width):
            if not p[x, y][3] or (x, y) in seen: continue
            st = [(x, y)]; seen.add((x, y)); C = []
            while st:
                a, b = st.pop(); C.append((a, b))
                for q in ((a + u, b + v) for u in (-1, 0, 1) for v in (-1, 0, 1)):
                    if 0 <= q[0] < im.width and 0 <= q[1] < im.height and q not in seen and p[q][3]: seen.add(q); st.append(q)
            if len(C) < 9 and min(c[0] for c in C) > x0:
                for c in C: p[c] = (0, 0, 0, 0)
    return im
def foes(n, f, seq, w=96, h=96, ax=40, ay=78):
    for q, m, i0, st in seq:  # 이름, 파일, 첫 장, 몇 장마다
        _im = Image.open(f'art/mini/foe/{f}_{m}.png').convert('RGBA')
        for j, i in enumerate(range(i0, _im.height // h * 4, st)):
            c = _im.crop((i % 4 * w, i // 4 * h, i % 4 * w + w, i // 4 * h + h))
            if q == 'a' and i > 15 and n in 'sgwft': c = nodots(c, ax + 8)
            b = c.getbbox()
            if b: add(f'{n}_{q}{i0 + j}', c.crop(b), ax - b[0], ay - b[1])
_ST = (('m', 'walk', 0, 1), ('a', 'attack', 0, 1), ('k', 'death', 1, 1))
for n, f in (('s', 'straw'), ('g', 'gate'), ('o', 'mask'), ('h', 'onggi'), ('e', 'egg'), ('t', 'broom')): foes(n, f, _ST)
for n, f in (('w', 'blue'), ('f', 'red')): foes(n, f, _ST + (('x', 'hit', 2, 1), ('b', 'spawn', 0, 1)))
foes('b', 'giant', _ST + (('p', 'punch', 0, 1), ('u', 'summon', 0, 2), ('i', 'idle', 0, 2)), 192, 128, 72, 106)
foes('z', 'tooth', (('m', 'run', 0, 1), ('a', 'bite', 0, 1), ('k', 'death', 0, 1), ('l', 'land', 0, 1)), 32, 32, 14, 27); foes('z', 'tooth', (('v', 'flight', 0, 1),), 32, 32, 16, 16)
# 대장장이 (y): u 모루 파쇄 56장(몸+불티), v 날아오는 모루, 불기둥 fg, 불티 fr, 화살표 fi, 쇳조각 sd. 둥근 고리는 뺀다: 망치 자국의 바닥 줄, 불티가 동그랗게 퍼지는 31번 뒤, 불기둥·불티 그림의 바닥 고리
def cut(f, i, w, h): return Image.open(f'art/mini/foe/{f}.png').convert('RGBA').crop((i % 4 * w, i // 4 * h, i % 4 * w + w, i // 4 * h + h))
def put1(name, c, ax, ay):
    b = c.getbbox()
    if b: add(name, c.crop(b), ax - b[0], ay - b[1])
foes('y', 'smith', (('m', 'walk', 0, 1), ('k', 'death', 1, 1)), 192, 128, 72, 106)
for i in range(24):
    c = cut('smith_attack', i, 192, 128)
    if i < 16: c.alpha_composite(cut('smith_attack_fx', i, 192, 128).crop((0, 0, 192, 100)))
    put1(f'y_a{i}', c, 72, 106)
for i in range(56):
    c = cut('smith_swing', i, 192, 128)
    if i < 31: c.alpha_composite(cut('smith_sparks', i, 192, 128))
    put1(f'y_u{i}', c, 72, 106); put1(f'y_v{i}', cut('smith_anvil', i, 288, 128), 72, 106)
# 두억시니 (q). 효과 겹은 100번 줄 위만 겹치고(내려치는 궤적), 땅 금은 주먹 자리 가까이만 남긴다 (둥근 충격파는 뺀다)
foes('q', 'dueok', (('m', 'walk', 0, 1), ('k', 'death', 1, 1), ('i', 'idle', 0, 2)), 192, 128, 72, 106)
for i in range(24):
    c = cut('dueok_attack', i, 192, 128); f = cut('dueok_attack_fx', i, 192, 128); p = f.load()
    for y in range(128):
        for x in range(192):
            if i > 18 or i > 14 and (abs(x - 118) > 27 or y > 107) or i <= 14 and y > 100: p[x, y] = (0, 0, 0, 0)
    c.alpha_composite(f); put1(f'q_a{i}', c, 72, 106)
# 장로 도깨비 (n). u 산울림 포효(두 장에 한 장), er 솟는 뿌리, ec 땅 금, st 기절 별. 둥글게 모이는 빛살(포효 20번 장 앞)과 지팡이 자국의 바닥 고리는 뺀다. 쓰러짐은 초기 그림
foes('n', 'elder', (('m', 'walk', 0, 1), ('k', 'death', 1, 1), ('i', 'idle', 0, 2)), 192, 128, 72, 106)
for i in range(24):
    c = cut('elder_attack', i, 192, 128)
    if i < 16: c.alpha_composite(cut('elder_attack_fx', i, 192, 128))
    put1(f'n_a{i}', c, 72, 106)
for i in range(0, 80, 2):
    c = cut('elder_roar', i, 192, 128)
    if i >= 20: c.alpha_composite(cut('elder_roar_fx', i, 192, 128))
    put1(f'n_u{i // 2}', c, 72, 106)
for i in range(16): put1(f'er{i}', cut('elder_roots', i, 96, 96), 48, 80); put1(f'st{i}', cut('stun', i, 32, 20), 16, 19)
for i in range(8): c = cut('elder_crack', i, 192, 128); add(f'ec{i}', c.crop((92, 98, 156, 112)), 0, 8)
def noring(c, y0):  # 바닥 고리가 있는 줄 아래로, 가로로 이어진 점만 지운다
    p = c.load(); w, h = c.size
    for y in range(y0, h):
        for x in range(w): p[x, y] = (0, 0, 0, 0)
    return c
for i in range(12): put1(f'fg{i}', noring(cut('forge_ignite', i, 80, 96), 70), 40, 78)
for i in range(16): put1(f'fr{i}', noring(cut('forge_ring', i, 64, 88), 64), 32, 74)
for i in range(8): put1(f'fi{i}', cut('forge_icon', i, 32, 32), 16, 16)
for k in range(4):
    for i in range(12): put1(f'sd{k}_{i}', cut(f'shard_{k}', i, 24, 24), 12, 12)
def piece(f, i, name):  # 효과 겹에서 한 조각을 가운데 기준으로
    c = Image.open(f'art/mini/foe/{f}_fx.png').convert('RGBA').crop((i % 4 * 96, i // 4 * 96, i % 4 * 96 + 96, i // 4 * 96 + 96)); b = c.getbbox(); add(name, c.crop(b), (b[2] - b[0]) // 2, (b[3] - b[1]) // 2)
piece('egg', 13, 'egg'); piece('onggi', 13, 'fball')
for j in range(2): piece('egg', 19 + j, f'eggx{j}'); piece('onggi', 17 + j, f'fballx{j}')
# ── 물건: 사용자 그림 art/mini/map/objects.png (한 칸 64×64, 초록 바탕, 4×5) ──
ON = ('pink1', 'pink2', 'pink3', 'young', 'green', 'pine', 'bush', 'bushf', 'rock', 'rocks', 'stump', 'log', 'lamp', 'pagoda', 'fence', 'plot', 'stone0', 'stone1', 'stone2', 'stone3')
OB = {}; _im = Image.open('art/mini/map/objects.png').convert('RGBA'); _im.putdata([(0, 0, 0, 0) if q[:3] == (0, 255, 0) else q for q in _im.getdata()])
for i, n in enumerate(ON): c = _im.crop((i % 4 * 64, i // 4 * 64, i % 4 * 64 + 64, i // 4 * 64 + 64)); OB[n] = c.crop(c.getbbox())
for i, n in enumerate(ON[:15]): add(f'tr{i}', OB[n], OB[n].width // 2, OB[n].height - 1)  # 안 열린 길을 덮는 나무와, 그 위에 다시 그릴 맵 소품
add('plot', OB['plot'], OB['plot'].width // 2, OB['plot'].height // 2)
_im = Image.open('art/mini/map/carrot_big.png').convert('RGBA')  # 한가운데 큰 돌당근 (tools/carrot.py)
for k in range(4): c = _im.crop((k * 192, 0, k * 192 + 192, 192)); b = c.getbbox(); add(f'big{k}', c.crop(b), 96 - b[0], 174 - b[1])
for k in range(4): add(f'stone{k}', OB[f'stone{k}'], OB[f'stone{k}'].width // 2, OB[f'stone{k}'].height - 3)
# ── 바닥 조각: 사용자 그림 art/mini/map/ground.png (한 칸 32×32, 자홍 바탕, 8×5: 풀·꽃·꽃잎·길·얼룩) ──
GR = []; _im = Image.open('art/mini/map/ground.png').convert('RGBA'); _im.putdata([(0, 0, 0, 0) if q[:3] == (255, 0, 255) else q for q in _im.getdata()])
for i in range(40): c = _im.crop((i % 8 * 32, i // 8 * 32, i % 8 * 32 + 32, i // 8 * 32 + 32)); GR.append(c.crop(c.getbbox()))
# ── 맵 ──
SX, SY = .62, .30  # 그림자 기울기: 키 1점마다 오른쪽·아래로 (kr.js 의 SUN 과 같게)
def smooth(S):
    o = []
    for i in range(len(S) - 1):
        p = [S[max(0, i - 1)], S[i], S[i + 1], S[min(len(S) - 1, i + 2)]]; n = max(4, int(math.dist(S[i], S[i + 1]) / 4))
        for j in range(n): t = j / n; o.append(tuple(.5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t ** 3) for q in (0, 1)))
    return o + [S[-1]]
def stream(im, W, r):
    """냇가: 위쪽 둑은 흙벽, 물은 세 겹 빛깔, 잔물결"""
    w, h = im.size; px = im.load(); D = {}; wob = lambda x, y: (1.1 * math.sin(x / 7.3 + y / 11.1) + .8 * math.sin(y / 5.1 - x / 13.7) + .5 * math.sin(x / 2.9 + y / 3.3)) * .9
    for y in range(-8, h):
        N = [q for q in W if abs(q[1] - y) < 40]
        if not N: continue
        a, b = int(min(q[0] for q in N)) - 34, int(max(q[0] for q in N)) + 34
        for x in range(a, b): D[x, y] = min(math.hypot(x - u, y - v) for u, v in N) + wob(x + 40, y)
    wat = {}; g = lambda x, y: D.get((x, y), 99)
    for (x, y), q in D.items():
        if not (0 <= x < w and 0 <= y < h): continue
        if q < 20:
            wat[x, y] = q
            px[x, y] = ((98, 66, 58, 255) if g(x, y - 3) <= 20 else (140, 98, 70, 255)) if g(x, y - 6) > 20 else (96, 190, 214, 255) if q < 11 else (120, 208, 222, 255) if q < 16 else (168, 230, 232, 255)
        elif q < 21.4: px[x, y] = (74, 122, 72, 255)
        elif q < 23.2: px[x, y] = (150, 204, 106, 255)
    for _ in range(420):
        x, y = r.randrange(w), r.randrange(h); n = r.choice((4, 6, 9))
        if all(wat.get((x + k, y), 99) < 14 and wat.get((x + k, y + 1), 99) < 14 for k in range(-2, n + 2)):
            for k in range(n): px[x + k, y] = (226, 250, 246, 255)
            if n > 4:
                for k in range(1, n - 2): px[x + k, y + 1] = (74, 166, 200, 255)
def bridge(im, x, y, D):
    """냇가 건너기. 가로 길은 돌 징검다리(tools/stonebridge.py), 세로 길은 아직 사용자 나무다리 그림(art/spring)을 새 화풍 색으로"""
    if D == 'EW':
        from stonebridge import steps
        steps(im, x, y); return
    PAL = [(35, 19, 35), (92, 52, 46), (142, 84, 56), (184, 116, 68), (216, 152, 92), (240, 196, 132)]; b = Image.open('art/spring/' + ('09_Bridge_EW' if D == 'EW' else '10_Bridge_NS') + '.png').convert('RGBA'); p = b.load()
    for v in range(b.height):
        for u in range(b.width):
            c = p[u, v]
            if c[3]: l = .3 * c[0] + .59 * c[1] + .11 * c[2]; p[u, v] = PAL[0 if l < 38 else 1 if l < 68 else 2 if l < 96 else 3 if l < 124 else 4 if l < 160 else 5] + (255,)
    s = Image.new('RGBA', im.size); ImageDraw.Draw(s).rectangle((x - 40, y + 14, x + 42, y + 24) if D == 'EW' else (x + 14, y - 40, x + 26, y + 42), fill=(20, 50, 80, 80)); im.alpha_composite(s); im.alpha_composite(b, (x - b.width // 2, y - b.height // 2))
def board(m, out, seed=7, fix=None, bare=False):  # bare: 길과 다리를 안 그린 똑같은 맵 (안 열린 길을 덮을 때 kr.js 가 쓴다)
    # 맵 한 장. fix 가 없으면 소품을 빈자리에 알아서 놓는다 (tools/boards.py 가 부른다)
    k = 2 / 3; ox, oy = 340, 200; w, h = 640 + ox * 2, 363 + oy * 2;  # 둘레 숲을 넉넉히: 화면을 축소해도 빈 데가 안 보이게 (kr.js 의 view)
    r = random.Random(seed); G, GL, GD = (122, 176, 92), (132, 186, 98), (92, 148, 78)
    im = Image.new('RGBA', (w, h), G); d = ImageDraw.Draw(im); PP = []
    for W in m.get('ways') or [m['way']]:
        P = [(x * k + ox, y * k + oy) for x, y in W]; P[0] = (P[0][0] if 0 < P[0][0] - ox < 640 else -10 if P[0][0] < ox else w + 10, P[0][1] if 0 < P[0][1] - oy < 363 else -10 if P[0][1] < oy else h + 10); PP.append(P)
    SG = [q for P in PP for q in zip(P, P[1:])]; WT = smooth([(x * k + ox, y * k + oy) for x, y in m['water']]) if 'water' in m else None; PL = [(x * k + ox, y * k + oy) for x, y in m['plot']]; sx, sy = m['stone'][0] * k + ox, m['stone'][1] * k + oy
    import numpy as np; YY, XX = np.mgrid[-60:h + 60, -60:w + 60].astype(np.float32); DM = np.full(YY.shape, 1e9, np.float32)  # 점마다 길 가운데 줄까지 거리
    for (a, c), (e, f) in SG: t = np.clip(((XX - a) * (e - a) + (YY - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2 + 1e-9), 0, 1); np.minimum(DM, np.hypot(XX - a - (e - a) * t, YY - c - (f - c) * t), out=DM)
    if 'plaza' in m: np.minimum(DM, np.hypot(XX - sx, (YY - sy + 4) / .74) - m['plaza'] * k + 22, out=DM)  # 당근 둘레 마당
    I = m.get('area') or (0, 0, 640, 363); I0, I1, I2, I3 = I[0] + 40, I[1] + 30, I[2] - 40, I[3] - 13  # 숲을 비울 안쪽 (그림 점)
    def dr(x, y): return float(DM[min(max(int(y) + 60, 0), DM.shape[0] - 1), min(max(int(x) + 60, 0), DM.shape[1] - 1)])
    def dw(x, y): return min(math.hypot(x - a, y - b) for a, b in WT) if WT else 1e9
    def lay(n, x, y, flip=0): t = GR[n].transpose(0) if flip else GR[n]; X, Y = int(x - t.width // 2), int(y - t.height // 2); im.paste(t, (X, Y), t)
    for _ in range(300):  # 풀밭 얼룩: 밝은 것 여럿, 어두운 것 조금. 두세 개씩 겹쳐 큰 모양으로
        x, y = r.randrange(w), r.randrange(h); n = r.choice((32, 33, 34, 32, 33, 34, 35, 36))
        for _ in range(r.choice((1, 2, 3))): lay(n if n > 34 else r.choice((32, 33, 34)), x + r.randint(-16, 16), y + r.randint(-6, 6), r.random() < .5)
    # 길: 점마다 가운데 줄까지 거리를 재고, 가장자리를 1~2점씩 구불구불하게. 안쪽 모서리도 둥글린다
    def ds(x, y):
        if len(SG) > 30 or dr(x, y) > 40: return dr(x, y)  # 곡선 길(tools/curve.py)은 이미 둥글다
        L = sorted(math.hypot(x - a - (e - a) * t, y - c - (f - c) * t) for (a, c), (e, f) in SG for t in (max(0, min(1, ((x - a) * (e - a) + (y - c) * (f - c)) / ((e - a) ** 2 + (f - c) ** 2))),))
        a, b = L[0], L[1]; k = 9; m = max(k - abs(a - b), 0) / k; return a - m * m * k * .25 * (a > 12)  # 두 길이 만나는 안쪽을 부드럽게
    px = im.load()
    for y in range(h):
        for x in range(w):
            q = ds(x, y)
            if q > 28 or bare: continue
            q += 1.1 * math.sin(x / 7.3 + y / 11.1) + .8 * math.sin(y / 5.1 - x / 13.7) + .5 * math.sin(x / 2.9 + y / 3.3)
            if q < 20.6: px[x, y] = (222, 176, 122, 255)
            elif q < 21.8: px[x, y] = (206, 156, 104, 255)
            elif q < 23.4: px[x, y] = (178, 126, 80, 255)
            elif q < 25: px[x, y] = (92, 142, 78, 255)
    if WT: stream(im, WT, r); px = im.load()
    used = []
    def free(x, y, g): 
        if WT and dw(x, y) < 27: return False
        if any(abs(x - a) < g and abs(y - b) < g * .7 for a, b in used): return False
        used.append((x, y)); return True
    for _ in range(10400):
        x, y = r.randrange(w), r.randrange(h); q = dr(x, y); f = r.random() < .5
        if q < 14 and r.random() < .5:  # 길 위: 자갈·납작돌·금. 바퀴 자국은 가로로 뻗은 길에만
            lv = any(c == f and min(a, e) + 40 < x < max(a, e) - 40 and abs(y - c) < 6 for (a, c), (e, f) in SG)
            n = r.choice((30, 31)) if lv and r.random() < .6 else r.choice((24, 25, 24, 25, 26, 27, 28, 29))
            if free(x, y, 30) and not bare: lay(n, x, y, f)
        elif 24 < q < 28 and free(x, y, 11): lay(r.choice((0, 1, 2, 3, 4)), x, y, f)  # 길가에 돋은 풀
        elif q > 32:
            k = r.random()
            if k < .5 and free(x, y, 17): lay(r.choice((0, 1, 2, 3, 4, 5, 6, 7)), x, y, f)
            elif k < .62 and free(x, y, 24):
                n = r.randrange(8, 16)
                for a, b in ((0, 0), (11, 4), (-8, 7))[:r.choice((1, 2, 3))]: lay(n, x + a, y + b, f)
            elif k < .625 and free(x, y, 46): lay(r.choice((37, 38, 39)), x, y, f)
    O = []
    def ok(x, y): return (not WT or dw(x, y) > 30) and dr(x, y) > 33 and dr(x, y - 30) > 34 and dr(x, y - 44) > 27 and all(abs(x - a) > 42 or not b - 26 < y < b + 60 for a, b in PL) and not (abs(x - sx) < (90 if 'plaza' in m else 50) and sy - (150 if 'plaza' in m else 74) < y < sy + 60)
    IN = (ox + 190, oy + 30, ox + 520, oy + 330)
    KIND = ('pink1',) * 9 + ('pink2',) * 4 + ('pink3',) * 3 + ('green',) * 3 + ('pine',) * 2 + ('young',) * 2
    grove = lambda x, y: math.sin(x / 61 + 1.3) * math.cos(y / 47) + .55 * math.sin((x + y) / 33)  # 무리 지어 자라고 사이사이 빈 풀밭
    for _ in range(30000):
        x, y = r.randrange(-10, w + 10), r.randrange(0, h + 50); X, Y = x - ox, y - oy
        if fix and IN[0] < x < IN[2] and IN[1] < y < IN[3] or not ok(x, y): continue
        if not fix and I0 < X < I2 and I1 < Y < I3 and (len([1 for _, a, b in O if I0 < a - ox < I2 and I1 < b - oy < I3]) > (6 if 'area' not in m else 11) or dr(x, y) < 44 or min(math.hypot(x - a, (y - b) * 1.3) for a, b in PL) < 62): continue  # 안쪽에는 드문드문
        if 'area' not in m and (-90 < X < 215 and 262 < Y < 400 or -90 < X < 150 and -30 < Y < 74 or 560 < X < 730 and -30 < Y < 74): continue
        far = min(X - I[0], I[2] - X, Y - I[1], I[3] - Y) < -14
        if not far and grove(x, y) < -.25: continue
        n = r.choice(KIND); gx, gy = (25, 17) if far else (30, 21)
        if any(abs(x - a) < gx and abs(y - b) < gy for _, a, b in O): continue
        O.append((n, x, y))
    TR = list(O)
    if fix:
        for n, X, Y in fix: O.append((n, X + ox, Y + oy))
    else:  # 소품: 길·터·물·나무를 피해 빈 풀밭에
        for n in ('rocks', 'rock', 'bushf', 'bush', 'bush', 'lamp', 'stump', 'bushf', 'log', 'rock', 'bushf', 'young', 'rocks', 'bush', 'pagoda', 'bushf', 'rock', 'bush') + (('lamp', 'bushf', 'stump', 'young', 'rock', 'bush', 'bushf', 'log', 'rocks', 'young') if 'area' in m else ()):
            for _ in range(300):
                x, y = ox + r.randint(I[0] + 14, I[2] - 14), oy + r.randint(I[1] + 26, I[3] - 13)
                if dr(x, y) < 31 or n in ('pagoda', 'lamp', 'young') and dr(x, y - 26) < 30 or WT and dw(x, y) < 33 or min(math.hypot(x - a, (y - b) * 1.4) for a, b in PL) < 42 or n in ('pagoda', 'lamp', 'young') and any(abs(x - a) < 34 and 0 < y - b < 58 for a, b in PL) or math.hypot(x - sx, y - sy + 20) < (96 if 'plaza' in m else 52) or any(math.hypot(x - a, (y - b) * 1.3) < 34 for _, a, b in O): continue
                O.append((n, x, y)); break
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
    for X, Y, D in () if bare else m.get('bridge', ()): bridge(im, int(X * 2 / 3 + ox), int(Y * 2 / 3 + oy), D)
    for n, x, y in sorted(O, key=lambda q: q[2]):
        s = OB[n]; im.paste(s, (int(x - s.width // 2), int(y - s.height + 1)), s)
    if 'area' in m and not bare:  # 안 열린 길을 덮을 나무 자리. 길 둘레와 싸움터 안쪽을 숲처럼 촘촘히. 판마다 어떤 나무를 세울지는 kr.js 가 고른다
        q = random.Random(seed + 5); C = []; near = lambda x, y, L, a, b: any(abs(x - c) < a and abs(y - e) < b for _, c, e in L)
        far = [t for t in O if t[0] in KIND and not (I0 - 20 < t[1] - ox < I2 + 20 and I1 - 20 < t[2] - oy < I3 + 20)]
        for _ in range(60000):
            x, y = q.randrange(-10, w + 10), q.randrange(0, h + 40); X, Y = x - ox, y - oy
            if not (I[0] - 30 < X < I[2] + 30 and I[1] - 30 < Y < I[3] + 40) and dr(x, y) > 46 or WT and dw(x, y) < 30: continue
            if near(x, y, far, 19, 12) or near(x, y, C, 24, 16): continue
            C.append((q.choice(KIND), x, y))
        m['cov'] = [[ON.index(n), x - ox, y - oy] for n, x, y in sorted(C, key=lambda t: t[2])]
        m['tr'] = [[ON.index(n), x - ox, y - oy] for n, x, y in sorted(O, key=lambda t: t[2]) if I[0] - 60 < x - ox < I[2] + 60 and I[1] - 60 < y - oy < I[3] + 90 or dr(x, y) < 80]
    im.convert('RGB').save(out, lossless=True, quality=100, method=6); return im, ox, oy
if __name__ == '__main__':
    mx, my = 340, 200; RB = {}  # 맵 그림은 tools/boards.py
    # 토끼(귀면토끼 묘 2단계): art/mini/myo, 한 칸 64×64, 4칸씩 여러 줄, 발 (32,54). idle_1·idle_3 은 다음 단계용으로 넣어만 둔다
    def myo(f): im = Image.open(f'art/mini/myo/{f}.png').convert('RGBA'); return [im.crop((x, y, x + 64, y + 64)) for y in range(0, im.height, 64) for x in range(0, 256, 64)]
    def put(n, i, f, ay=54): b = f.getbbox(); add(f'rb_{n}{i}', f.crop(b), 32 - b[0], ay - b[1])
    for n, f in (('idle', 'idle_2'), ('run', 'walk_2'), ('shoot', 'attack_2')):
        L = myo(f); RB[n] = len(L)
        for i, c in enumerate(L): put(n, i, c)
    # 광란의 윤무: 한 칸 128×96, 8칸씩, 발 (64,70). 화살은 32×32, 화살촉 (16,16), 방향마다 따로 그려져 있어 돌리지 않는다
    im = Image.open('art/mini/myo/whirl_2.png').convert('RGBA')
    for i in range(96): c = im.crop((i % 8 * 128, i // 8 * 96, i % 8 * 128 + 128, i // 8 * 96 + 96)); b = c.getbbox(); add(f'rb_whirl{i}', c.crop(b), 64 - b[0], 70 - b[1])
    im = Image.open('art/mini/myo/whirl_bolts.png').convert('RGBA')
    for i in range(57): c = im.crop((i % 8 * 32, i // 8 * 32, i % 8 * 32 + 32, i // 8 * 32 + 32)); b = c.getbbox(); add(f'wb{i}', c.crop(b), 16 - b[0], 16 - b[1])
    # 호랑이(인, 사복 대검, 2026-12-30 새 그림): art/mini/tiger. 이동 160×128 발 (68,102), 평소 공격(올려치기→내려찍기 56장) 160×128 발 (68,102), 도약베기 240×192 발 (112,176). 4칸씩 여러 줄
    for n, f, w, h, px, py in (('idle', 'idle', 160, 128, 68, 102), ('run', 'walk', 160, 128, 68, 102), ('whip', 'whip', 160, 128, 68, 102), ('sky', 'sky', 240, 192, 112, 176)):
        im = Image.open(f'art/mini/tiger/{f}.png').convert('RGBA')
        L = [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]; L = [c for c in L if c.getbbox()]
        for i, c in enumerate(L): b = c.getbbox(); add(f'tg_{n}{i}', c.crop(b), px - b[0], py - b[1])
    # 도약 잔상: 칼·칼빛 없이 몸만 (칼빛까지 겹치면 둥근 고리처럼 보인다)
    im = Image.open('art/mini/tiger/skyman.png').convert('RGBA')
    for i in range(8, 26): c = im.crop((i % 4 * 240, i // 4 * 192, i % 4 * 240 + 240, i // 4 * 192 + 192)); b = c.getbbox(); add(f'tg_man{i}', c.crop(b), 112 - b[0], 176 - b[1])
    # 시전 신호 16장: 이어 붙인 시트의 앞 16칸
    for p, f, w, h, px, py, n in (('rb', 'myo/castwhirl_2', 128, 96, 64, 70, 8),):
        im = Image.open(f'art/mini/{f}.png').convert('RGBA')
        for i in range(16): c = im.crop((i % n * w, i // n * h, i % n * w + w, i // n * h + h)); b = c.getbbox(); add(f'{p}_cast{i}', c.crop(b), px - b[0], py - b[1])
    # 소(축): 모든 그림 160×128, 발 (68,102). 시전+모루 강타는 8칸씩 88장, 나머지는 4칸씩
    im = Image.open('art/mini/ox/skill.png').convert('RGBA')
    for i in range(88): c = im.crop((i % 8 * 160, i // 8 * 128, i % 8 * 160 + 160, i // 8 * 128 + 128)); b = c.getbbox(); add(f'ox_sk{i}', c.crop(b), 68 - b[0], 102 - b[1])
    # 가로 휘두르기(평소 공격) 40장, 8칸씩
    im = Image.open('art/mini/ox/attack.png').convert('RGBA')
    for i in range(40): c = im.crop((i % 8 * 160, i // 8 * 128, i % 8 * 160 + 160, i // 8 * 128 + 128)); b = c.getbbox(); add(f'ox_atk{i}', c.crop(b), 68 - b[0], 102 - b[1])
    def ox(f): im = Image.open(f'art/mini/ox/{f}.png').convert('RGBA'); return [im.crop((x, y, x + 160, y + 128)) for y in range(0, im.height, 128) for x in range(0, 640, 160)]
    def putx(n, i, f, ay=102): b = f.getbbox(); add(f'ox_{n}{i}', f.crop(b), 68 - b[0], ay - b[1])
    for n, f in (('idle', 'idle'), ('run', 'walk')):  # 지신은 모두 걷는다(사용자): run 이름에 걷는 그림을 넣는다
        for i, c in enumerate(ox(f)): putx(n, i, c)
    im = Image.open('art/mini/ox/Anvil_Spin.png').convert('RGBA')
    for i in range(24): c = im.crop((i % 8 * 24, i // 8 * 24, i % 8 * 24 + 24, i // 8 * 24 + 24)); b = c.getbbox(); add(f'anv{i}', c.crop(b), 12 - b[0], 12 - b[1])
    im = Image.open('art/mini/ox/Buff_Up.png').convert('RGBA')
    for i in range(8): c = im.crop((i % 4 * 20, i // 4 * 28, i % 4 * 20 + 20, i // 4 * 28 + 28)); b = c.getbbox(); add(f'bup{i}', c.crop(b), 10 - b[0], 20 - b[1])
    im = Image.open('art/mini/ox/Buff_Flash.png').convert('RGBA')  # 별빛 두 장만. 뒤쪽 장은 퍼지는 고리라 안 쓴다
    for i in range(2): c = im.crop((i * 64, 0, i * 64 + 64, 64)); b = c.getbbox(); add(f'bfl{i}', c.crop(b), 32 - b[0], 32 - b[1])
    im = Image.open('art/mini/ox/Buff_Ring.png').convert('RGBA')  # 고리는 빼고 위로 오르는 반짝이만
    for i in range(16): c = im.crop((i % 4 * 48, i // 4 * 80, i % 4 * 48 + 48, i // 4 * 80 + 58)); b = c.getbbox() or (24, 57, 25, 58); add(f'bsp{i}', c.crop(b), 24 - b[0], 68 - b[1])
    # 개(술, 살구색 푸들 기관총수, 2026-12-30 새 그림): art/mini/dog, 한 칸 160×128, 발 (68,102). awaken(귀안개방 21발, 88장)은 8칸씩, 나머지는 4칸씩
    def dg(f): im = Image.open(f'art/mini/dog/{f}.png').convert('RGBA'); return [im.crop((x, y, x + 160, y + 128)) for y in range(0, im.height, 128) for x in range(0, im.width, 160)]
    def putd(n, i, f, ay=102): b = f.getbbox(); add(f'dg_{n}{i}', f.crop(b), 68 - b[0], ay - b[1])
    for n, f in (('idle', 'idle'), ('run', 'walk'), ('atk', 'attack'), ('awk', 'awaken')):
        for i, c in enumerate(dg(f)): putd(n, i, c)
    # 용(진, 뇌명금): art/mini/jin (2026-12-30 34칸 새 그림). 대기 64×64 발 (32,55), 나머지 160×128 발 (68,102), 4칸씩. 효과: jk 감전, jl 이어지는 전류, jh 벼락이 땅에 닿는 불꽃 (구름 그림은 안 쓴다)
    def cells(f, w, h): im = Image.open(f'art/mini/jin/{f}.png').convert('RGBA'); return [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    for n, f in (('idle', 'idle'), ('run', 'walk'), ('atk', 'attack'), ('solo', 'skill')):
        for i, c in enumerate(cells(f, 64, 64) if n == 'idle' else cells(f, 160, 128)): b = c.getbbox(); add(f'jn_{n}{i}', c.crop(b), (32 if n == 'idle' else 68) - b[0], (55 if n == 'idle' else 102) - b[1])
    for i, c in enumerate(cells('shock', 40, 40)[:12]): b = c.getbbox(); add(f'jk{i}', c.crop(b), 20 - b[0], 20 - b[1])
    for i, c in enumerate(cells('link', 64, 32)): add(f'jl{i}', c.crop((5, 4, 59, 28)), 0, 12)
    for i, c in enumerate(cells('strike', 64, 80)[:5]):  # 땅에 닿는 불꽃만 쓴다. 줄기는 kr.js가 그때그때 불규칙하게 그린다. 둥글게 퍼지는 물결은 지운다 (원 효과 금지)
        if i == 2: b = c.getbbox(); add('js2', c.crop(b), 32 - b[0], 72 - b[1])  # 단추 그림
        if not i: continue
        for y in range(80):
            for x in range(64):
                if y < 66 or abs(x - 32) > 8: c.putpixel((x, y), (0, 0, 0, 0))
        b = c.getbbox(); add(f'jh{i}', c.crop(b), 32 - b[0], 72 - b[1])
    for n in ('rb', 'tg', 'ox', 'dg', 'jn', 'sn', 'hs', 'sh', 'yu', 'ss', 'hg', 'ja'): im = Image.open(f'art/mini/fall/{n}.png').convert('RGBA'); b = im.getbbox(); add(f'fall_{n}', im.crop(b), 24 - b[0], 42 - b[1])  # 쓰러진 자리의 무기 (tools/fall.py)
    # 뱀(사, 백사 권법가): art/mini/snake. 몸은 모두 160×104 여섯 칸씩, 발 (46,66). 공격은 찌르기·장법·파고들기·석화장이 한 시트에 이어진다(time.json의 kicks). du 돌가루, brk 돌 깨짐
    def sn(f, w, h): im = Image.open(f'art/mini/snake/{f}.png').convert('RGBA'); return [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    for n, f, w, h, px, py in (('sn_idle', 'idle', 160, 104, 46, 66), ('sn_run', 'walk', 160, 104, 46, 66), ('sn_atk', 'attack', 160, 104, 46, 66), ('du', 'dust', 40, 40, 20, 34), ('brk', 'break', 64, 64, 32, 52)):
        for i, c in enumerate(sn(f, w, h)): b = c.getbbox() or (px, py, px + 1, py + 1); add(f'{n}{i}', c.crop(b), px - b[0], py - b[1])
    # 말(오, 월도 무사): art/mini/horse. 대기 64×64 발 (32,55), 이동·횡베기 160×128 발 (68,102). 귀월일섬 가로 256×128 (68,102), 위 128×256 (64,192), 아래 (64,72). 돌진 120칸이 그림에 들어 있다. oh 맞은 자리
    def hs(f, w, h): im = Image.open(f'art/mini/horse/{f}.png').convert('RGBA'); return [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    for n, f, w, h, px, py in (('hs_idle', 'idle', 64, 64, 32, 55), ('hs_walk', 'walk', 160, 128, 68, 102), ('hs_atk', 'attack', 160, 128, 68, 102), ('hs_r', 'ilseom', 256, 128, 68, 102), ('hs_u', 'ilseom_up', 128, 256, 64, 192), ('hs_d', 'ilseom_down', 128, 256, 64, 72), ('oh', 'hit', 48, 48, 24, 25)):
        for i, c in enumerate(hs(f, w, h)): b = c.getbbox() or (px, py, px + 1, py + 1); add(f'{n}{i}', c.crop(b), px - b[0], py - b[1])
    # 양(미, 무당 양): art/mini/sheep, 부르는 흑양귀 장군: art/mini/yang_general. 모두 96×80 여덟 칸씩, 발 (40,66). gn_ i 대기 w 걷기 a 양 주먹 s 떨어지기 d 사라지기. 땅에서 퍼지는 고리는 지웠다
    def sh(f, w, h): im = Image.open(f'art/mini/{f}.png').convert('RGBA'); return [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    for n, f, k in (('sh_idle', 'sheep/idle', 24), ('sh_run', 'sheep/walk', 24), ('sh_atk', 'sheep/attack', 24), ('gn_i', 'yang_general/idle', 48), ('gn_w', 'yang_general/walk', 24), ('gn_a', 'yang_general/attack', 24), ('gn_s', 'yang_general/summon', 20), ('gn_d', 'yang_general/death', 20)):
        for i, c in enumerate(sh(f, 96, 80)[:k]): b = c.getbbox() or (40, 66, 41, 67); add(f'{n}{i}', c.crop(b), 40 - b[0], 66 - b[1])
    # 닭(유, 불을 다루는 무당): art/mini/rooster. 몸은 모두 64×64 발 (32,55). ye 불티, yb 몸에 붙은 불, ym·yl 운석(작은·큰, 바닥 고리 그림은 안 쓴다), yd 파편, yp 파편 터짐(7장씩 셋)
    def yu(f, w, h): im = Image.open(f'art/mini/rooster/{f}.png').convert('RGBA'); return [im.crop((x, y, x + w, y + h)) for y in range(0, im.height, h) for x in range(0, im.width, w)]
    for n, f, w, h, px, py in (('yu_idle', 'idle', 64, 64, 32, 55), ('yu_run', 'walk', 64, 64, 32, 55), ('yu_atk', 'attack', 64, 64, 32, 55), ('yu_ya', 'skill', 64, 64, 32, 55), ('ye', 'shot', 48, 48, 24, 24), ('yb', 'burn', 48, 48, 24, 42), ('ym', 'meteor', 128, 208, 56, 164), ('yl', 'meteor_big', 128, 208, 56, 164), ('yd', 'shard', 16, 16, 8, 8), ('yp', 'pop', 40, 40, 20, 26)):
        for i, c in enumerate(yu(f, w, h)): b = c.getbbox() or (px, py, px + 1, py + 1); add(f'{n}{i}', c.crop(b), px - b[0], py - b[1])
    # 쥐(자, 검은 갓 검객): art/mini/rat (jt: 현상금 표식 0~7, 스침 8~15, 터짐 16~23, 엽전 24~39, 금 간 표식 40~47). 원숭이(신, 태권도): art/mini/monkey, 돼지(해, 쌍식칼 요리사): art/mini/pig. 몸은 모두 144×112 발 (56,94). 공격은 발차기 다섯 가지가 한 시트에 이어진다(time.json의 kicks), ks 맞은 불꽃
    for n, f, w, h, px, py in (('ss_idle', 'monkey/idle', 144, 112, 56, 94), ('ss_run', 'monkey/walk', 144, 112, 56, 94), ('ss_atk', 'monkey/attack', 144, 112, 56, 94), ('ks', 'monkey/spark', 48, 48, 24, 24), ('hg_idle', 'pig/idle', 144, 112, 56, 94), ('hg_run', 'pig/walk', 144, 112, 56, 94), ('hg_atk', 'pig/attack', 144, 112, 56, 94), ('hg_mix', 'pig/mixer', 144, 112, 56, 94), ('ja_idle', 'rat/idle', 144, 112, 56, 94), ('ja_run', 'rat/walk', 144, 112, 56, 94), ('ja_atk', 'rat/attack', 144, 112, 56, 94), ('ja_bo', 'rat/skill', 144, 112, 56, 94), ('jt', 'rat/target', 80, 80, 40, 40)):
        im = Image.open(f'art/mini/{f}.png').convert('RGBA')
        for i, (x, y) in enumerate((x, y) for y in range(0, im.height, h) for x in range(0, im.width, w)): c = im.crop((x, y, x + w, y + h)); b = c.getbbox() or (px, py, px + 1, py + 1); add(f'{n}{i}', c.crop(b), px - b[0], py - b[1])
    im = Image.open('art/mini/myo/bolt.png').convert('RGBA'); add('bolt', im, 8, 3)
    x = y = rh = 0; J = {}; SAME = {}; S = Image.new('RGBA', (4096, 4000))
    for n, (im, ax, ay) in sorted(A.items(), key=lambda t: -t[1][0].height):
        q = (im.size, im.convert('RGBA').tobytes())  # 똑같은 그림은 한 번만 넣고 자리를 같이 쓴다
        if q in SAME: J[n] = [*SAME[q], im.width, im.height, ax, ay]; continue
        if x + im.width + 1 > 4096: x = 0; y += rh + 1; rh = 0
        SAME[q] = (x, y); S.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; rh = max(rh, im.height)
    assert y + rh <= 4000, '그림 묶음이 넘침'
    S = S.crop((0, 0, 4096, y + rh)); S.save('hub/mini.png'); json.dump({'f': J, 'map': [mx, my]}, open('mini.json', 'w'), separators=(',', ':')); print(S.size, len(J))
    t = Image.new('RGBA', S.size, (122, 176, 92, 255)); t.alpha_composite(S); t.convert('RGB').save('/tmp/tw.png')
