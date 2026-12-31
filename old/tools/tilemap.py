"""타일로 가로 맵을 깐다: maps_wide.json → hub/wide_*.png (게임이 쓰는 그림) + /tmp/wm_*.png 미리보기.
칸 32. 양옆 7칸·위아래 4칸은 숲 여백 (화면 비율이 달라도 비지 않게).
road 는 칸 [가로, 세로] 를 이은 줄, rock 은 바위 자리 [x, 발 y], keep 은 비워 둘 곳 [가운데 x, y, 반너비, 반높이], big 은 큰 벚나무.
pick 은 자리로 쓸 칸 [가로, 세로]. 길 바로 옆 칸을 모두 적는다 (촘촘한 자리, 2026-12-27).
seats 는 이 도구가 pick 으로 채운다 [x, 발 y, 'high'면 바위]. 발은 칸 한가운데. (손으로 고치지 말 것)
쓰는 법: python3 tools/tilemap.py [1-3 ...]"""
import json, math, os, random, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import tiles, props, spring
from tiles import T
M, V = 7, 4
S = None; OLD = SPR = None


def nodes(P):
    s = set()
    for (a, b), (c, d) in zip(P, P[1:]):
        n = max(abs(c - a), abs(d - b))
        for i in range(n + 1): s.add((a + (c - a) * i // n, b + (d - b) * i // n))
    return s


def roads(m): return nodes(m['road']) | (nodes(m['road2']) if m.get('road2') else set())  # road2: 다른 입구에서 와서 합쳐지는 길


def cells(m):
    """바둑판 자리: 칸 가운데가 32의 배수라 길 칸과 딱 맞물린다. 발은 칸 가운데(4 아래). 돌려주는 것: 고른 자리, 덤불, 나무가 피할 풀밭 전체"""
    W, H = m['size']; R = roads(m); ex, ey = m.get('stone') or m['end']; out = []; bush = []; r = random.Random(3)
    if not m.get('grid', 1): return [], [], []
    for j in range(1, H):
        for i in range(1, W):
            x, y = i * T, j * T
            if (i, j) in R: continue
            d = min(max(abs(i - a), abs(j - b)) for a, b in R)
            if d > 2: continue
            if j == 1 and i < 5: continue                       # 체력바 아래
            if i > W - 2 and j > H - 3: continue                # 오른쪽 아래 단추 아래
            if m.get('statue') and abs(x - ex) < 60 and ey - 124 < y < ey + 40: continue  # 돌당근 그림에 가리는 칸은 뺀다
            if any(abs(x - a) < c + 10 and abs(y - b) < e + 6 for a, b, c, e in m.get('keep', [])): continue
            if any(abs(x - a) < 60 and b - 40 < y < b + 38 for a, b in m.get('rock', [])): continue
            if any((abs(x - a) < 54 and b - 124 < y < b - 24) or (abs(x - a) < 20 and b - 30 < y < b + 10) for a, b in m.get('big', [])): continue
            if d == 2 and r.random() < .22: bush.append((x, y)); continue
            out.append([x, y + 4])
    pick = [[q[0] * T, q[1] * T + 4] + q[2:] for q in m.get('pick', [])]
    pr = [(a * T, b * T) for a, b in [q[1:3] for q in m.get('prop', [])] + m.get('plot', [])]  # 장승 터도 비워 둔다
    mo = [q for q in pick if len(q) > 2 and q[2] == 'high']  # 낮은 언덕
    bush = [b for b in bush if all(abs(b[0] - a) + abs(b[1] - c) > 40 for a, c in pr) and all(abs(b[0] - a) > 56 or not c - 40 < b[1] < c + 56 for a, c, _ in mo) and all(abs(b[0] - q[0]) + abs(b[1] - q[1]) > 20 for q in pick)]
    hi = [[a, b, 'high'] for a, b in m.get('rock', [])]
    return sorted(pick + hi, key=lambda q: (q[1], q[0])), bush, out + hi


def build(m, seed=5):
    global S, OLD, SPR; OLD = OLD or {**tiles.main(), **props.all_props()}; SPR = SPR or {**OLD, **spring.load()}; sp = m.get('spring'); S = SPR if sp else OLD; r = random.Random(seed); dr = random.Random(seed + 1); W, H = m['size']; st = m.get('statue')
    M = m.get('left', globals()['M'])  # 왼쪽 여백 (칸). 1-4는 연출에서 넓게 보여 주려고 더 넓다
    im = Image.new('RGBA', ((W + M + globals()['M']) * T, (H + 2 * V) * T)); ox, oy = M * T, V * T
    R, Q = nodes(m.get('pre', []) + m['road'][1:]) if m.get('pre') else roads(m), nodes(m['water']) if m.get('water') else set()
    AR = {k: {tuple(q) for q in v} for k, v in m.get('area', {}).items()}; RD, Q, CL = R | AR.get('d', set()), Q | AR.get('w', set()), AR.get('c', set())  # 맵 만들기에서 칠한 흙·물·높은 땅
    TL = {(x, y): n for x, y, n in m.get('tile', [])}  # 한 칸씩 골라 깐 타일
    mk = lambda N, x, y: sum(1 << k for k, (a, b) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))) if (x + a, y + b) in N)
    for y in range(-V, H + V):
        for x in range(-M, W + globals()['M']):
            d, w, c = mk(RD, x, y), mk(Q, x, y), mk(CL, x, y); at = (x * T + ox, y * T + oy)
            im.paste(S[f'grass{r.choice((0, 1, 2, 3))}'], at)
            if (x, y) in TL: im.paste(S[TL[x, y]], at); continue
            if 0 < c < 15: im.paste(S[f'cliff{15 - c:02d}'], at)
            if w: im.paste(S[f'water{w:02d}'], at)
            if d:
                t = S[f'dirt{d:02d}' + r.choice(('', 'b', 'c'))]
                if w or 0 < c < 15:
                    f = tiles.corner_field(d)[3:-3, 3:-3] > .5
                    im.paste(t, at, Image.fromarray((f * 255).astype('uint8')))
                else: im.paste(t, at)
            elif not w and not 0 < c < 15 and r.random() < (.09 if sp else .16): im.alpha_composite(S[r.choice(('white', 'yellow', 'petal'))], at)
    for bx, by, br, bn in m.get('bloom', []):  # 꽃이 모여 핀 자리 [가운데 x, y, 넓이, 송이]. 길 위는 피한다
        for _ in range(bn):
            x, y = int(r.gauss(bx, br * .5)), int(r.gauss(by, br * .32))
            if any(abs(a * T - x) < 34 and abs(b * T - y) < 30 for a, b in R): continue
            im.alpha_composite(S[r.choice(('white', 'yellow', 'petal', 'petal'))], (max(0, min(im.width - T, x - 16 + ox)), max(0, min(im.height - T, y - 16 + oy))))
    # 길·물·자리·수호물에 겹치지 않게 물건을 놓는다
    def near(x, y, N, d): return any(abs(a * T - x) < d and abs(b * T - y) < d for a, b in N)
    ex, ey = m.get('stone') or m['end']; O = []
    PR = nodes(m['pre']) if m.get('pre') else set()
    def ok(x, y, w, h):
        for j in range(0, h, 12):
            for i in range(-w // 2, w // 2 + 1, 12):
                if near(x + i, y - j, R, 23) or near(x + i, y - j, Q, 26): return False
                if PR and x < -2 * T and near(x + i, y - j, PR, 62): return False  # 연출에서만 보이는 왼쪽 길 둘레는 풀밭으로 비운다
        if any(x + w / 2 > a - 17 and x - w / 2 < a + 17 and y > b - 22 and y - h < b + 13 for a, b, *_ in m['clear']): return False
        if any(x + w / 2 > a - c and x - w / 2 < a + c and y > b - d and y - h < b + d for a, b, c, d in m.get('keep', [])): return False
        if st and x + w / 2 > ex - 44 and x - w / 2 < ex + 44 and y > ey - 80 and y - h < ey + 40: return False
        return not any(abs(a - x) < (w + c) * .36 and abs(b - y) < 20 for _, a, b, c in O)
    for a, b, *k in m['seats']:
        if k and k[0] == 'high' and [a, b] in m.get('rock', []): im.alpha_composite(S['hill'], (a - 52 + ox, b - 24 + oy))
        elif k and k[0] == 'high': im.alpha_composite(S['mound'], (a - 36 + ox, b - 18 + oy))
    # 자리는 맵에 그리지 않는다: 지신을 옮길 때만 게임이 칸으로 보여 준다
    for a, b in m.get('big', []):  # 큰 벚나무와 그 아래 꽃잎
        O.append(('bigtree', a, b, 104))
        for _ in range(60):
            for _ in range(5): x, y = a + int(r.gauss(0, 30)), b - 14 + int(r.gauss(0, 9))
            if not near(x, y, R, 22): im.putpixel((x + ox, y + oy), tiles.PK[r.choice((3, 4))] + (255,)); im.putpixel((x + ox + 1, y + oy), tiles.PK[2] + (255,))
    for k, i, j in m.get('prop', []): O.append((k, i * T, j * T + 6, 34))  # 장승·솟대·돌탑
    for x, y in m.get('bush', []): O.append((r.choice(('bush0', 'rock0', 'flower', 'tall')), x + r.randint(-7, 7), y + 8 + r.randint(-6, 6), 30) if sp else (r.choice(('bush0', 'bush1', 'rock0', 'rock0')), x, y + 8, 30))
    for n, x, y in m.get('deco', []): O.append((n, x, y, S[n].width))  # 손으로 놓은 소품 [이름, x, 발 y]
    if sp and not m.get('obj') and not m.get('deco'):  # 큰 벚나무, 석등, 그루터기, 통나무를 빈 곳에 한두 개씩 (길·자리·지형·수호물을 피한다)
        bg = random.Random(seed + 31 + sum(a * 7 + b for a, b in m['road'])); BG = []
        def fit(n, box, gap=70):
            w, h = S[n].size
            for _ in range(600):
                x, y = bg.randint(int(box[0]), int(box[2])), bg.randint(int(box[1]), int(box[3]))
                if y > (H - 2) * T and x > W * T * .5: continue  # 스킬 카드에 가리는 곳
                if not ok(x, y, int(w * .86), int(h * .94)): continue
                if any(abs(a - x) < (w + c) / 2 + 2 and y > b - S[k].height and y - h < b + 4 for k, a, b, c in O): continue
                if any(abs(a - x) + abs(b - y) < gap for a, b in BG): continue
                O.append((n, x, y, w)); BG.append((x, y)); return x, y
        al = (-40, 50, W * T + 40, H * T - 4)
        for _ in range(2):
            q = fit("bigtree", (-56, 100, W * T + 56, H * T + 14), 260)
            for _ in range(2 if q else 0): O.append(('petals', q[0] + bg.randint(-44, 44), q[1] + bg.randint(4, 12), 6))
        for _ in range(2):
            if st: fit('lantern', (ex - 110, ey - 70, ex + 110, ey + 90), 60)
        for n in bg.sample(('stump', 'logh', 'logv'), 2): fit(n, al, 110)
    if sp:  # 풀, 들꽃, 덤불, 이끼 돌: 길에서 떨어진 곳에 무리 지어
        dc = random.Random(seed + 7); cs = []
        for _ in range(400):
            if len(cs) >= W * H // 24: break
            x, y = dc.randrange(10, W * T - 10), dc.randrange(30, H * T)
            if not near(x, y, R, 30) and ok(x, y, 30, 24) and all(abs(a - x) + abs(b - y) > 80 for a, b in cs): cs.append((x, y))
        for x, y in cs:
            for n in dc.sample(('tall', 'tall', 'flower', 'bush0', 'rock0'), dc.choice((1, 2, 2, 3))):
                a, b = x + dc.randint(-26, 26), y + dc.randint(-13, 13)
                if ok(a, b, 28, 22) and not near(a, b, R, 28): O.append((n, a, b, 24))
    if m.get('obj'):
        for n, x, y in m['obj']:  # 다리는 바닥이다: 나무보다 먼저
            if n in ('brh', 'brv'): im.alpha_composite(S[n], (max(0, x - S[n].width // 2 + ox), max(0, y - S[n].height + 6 + oy)))
        m['obj'] = [q for q in m['obj'] if q[0] not in ('brh', 'brv')]
    if m.get('obj'): return im, S, sorted([o for o in O if o[0] in ('js', 'sd', 'dt') or [o[0], o[1], o[2]] in m.get('deco', [])] + [(n, x, y, S[n].width) for n, x, y in m['obj']], key=lambda o: o[2]), ox, oy  # 손으로 만든 맵: 적힌 나무 그대로
    for _ in range(9000 + (M - 7) * 500):
        x, y = r.randrange(-M * T, (W + globals()['M']) * T), r.randrange(-V * T, (H + V) * T + 40)
        n = r.choice(('pink',) * 5 + ('wood',))
        # 진분홍 섞기: deep = 진분홍 비율(0~1). 무리 지어 섞이게 자리마다 부드럽게 오르내리는 값을 더한다
        if n == 'pink' and dr.random() < m.get('deep', 0) + .32 * math.sin(x / 74 + seed) * math.cos(y / 61 + x / 190) * (m.get('deep', 0) > 0): n = 'deep'
        w, h = S[n].size
        if ok(x, y, int(w * .8), int(h * .92)): O.append((n, x, y, w))
    return im, S, sorted(O, key=lambda o: o[2]), ox, oy


def draw(name, m):
    im, S, O, ox, oy = build(m); W, H = m['size']
    for n, x, y, w in O:
        t = S[n]; q = Image.new('RGBA', im.size)
        if n in props.SHADOW or n in ('bush0', 'bush1', 'rock0', 'lantern', 'stump', 'logh', 'logv', 'bigtree') and SPR and S is SPR: ImageDraw.Draw(q).ellipse((x - t.width * .38 + ox, y - 3 + oy, x + t.width * .38 + ox, y + 9 + oy), fill=(18, 34, 24, 120)); im = Image.alpha_composite(im, q); q = Image.new('RGBA', im.size)
        q.paste(t, (x - t.width // 2 + ox, y - t.height + 6 + oy)); im = Image.alpha_composite(im, q)
    sv = im.convert('RGB'); f = f"hub/wide_{name.replace('-', '_')}"
    if m.get('spring'): sv.save(f + '.webp', lossless=True, quality=100, method=6)  # 봄 타일은 색이 많아서 줄이면 회색이 붉어진다. 색 그대로 작게
    else: sv.quantize(256, dither=0).save(f + '.png')
    im = im.crop((ox - 2 * T, oy, ox + (W + 2) * T, oy + H * T))
    if m.get('statue'):
        g = Image.open('hub/sg_statue.png').convert('RGBA'); ex, ey = m.get('stone') or m['end']; im.alpha_composite(g, (ex - 47 + 2 * T, max(0, ey + 24 - 91)))
    d = ImageDraw.Draw(im)
    for a, b, *k in m['seats']: d.ellipse((a - 14 + 2 * T, b - 9, a + 14 + 2 * T, b + 9), outline=(255, 230, 90))  # 미리보기에만: 앉을 수 있는 칸
    im.save(f'/tmp/wm_{name}.png')
    return O


if __name__ == '__main__':
    A = json.load(open('maps_wide.json'))
    for n, m in A.items(): m['seats'], m['bush'], m['clear'] = cells(m) if n != 'yard' else ([], [], [])
    HF = 'art/map_hand.json'; HAND = json.load(open(HF)) if os.path.exists(HF) else {}  # 맵 만들기 화면에서 놓은 나무
    OF = 'art/map_objs.json'; OBJ = json.load(open(OF)) if os.path.exists(OF) else {}  # 맵 만들기 화면이 처음에 보여 줄 나무
    for n, o in HAND.items(): A[n]['obj'] = o
    for n in sys.argv[1:] or A:
        q = draw(n, A[n]); print(n, '자리', len(A[n]['seats']))
        if n != 'yard': OBJ[n] = [q for q in HAND.get(n, []) if q[0] in ('brh', 'brv')] + [[k, x, y] for k, x, y, _ in q if k not in ('js', 'sd', 'dt')]
    json.dump(OBJ, open(OF, 'w'), separators=(',', ':'))
    F = lambda v: json.dumps(v, ensure_ascii=False)
    open('maps_wide.json', 'w').write('{\n' + ',\n'.join(f' "{n}": {{' + ',\n  '.join(f'"{k}": {F(v)}' for k, v in m.items() if k not in ('clear', 'obj')) + '}' for n, m in A.items()) + '\n}\n')
