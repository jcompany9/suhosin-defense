"""타일로 가로 맵을 깐다: maps_wide.json → hub/wide_*.png (게임이 쓰는 그림) + /tmp/wm_*.png 미리보기.
칸 32. 양옆 7칸·위아래 4칸은 숲 여백 (화면 비율이 달라도 비지 않게).
road 는 '칸 모서리 점'을 이은 줄, seats 는 [x, 발 y, 'high'면 바위], keep 은 비워 둘 곳 [가운데 x, y, 반너비, 반높이], big 은 큰 벚나무.
쓰는 법: python3 tools/tilemap.py [1-3 ...]"""
import json, os, random, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import tiles
from tiles import T
M, V = 7, 4
S = None


def nodes(P):
    s = set()
    for (a, b), (c, d) in zip(P, P[1:]):
        n = max(abs(c - a), abs(d - b))
        for i in range(n + 1): s.add((a + (c - a) * i // n, b + (d - b) * i // n))
    return s


def build(m, seed=5):
    global S; S = S or tiles.main(); r = random.Random(seed); W, H = m['size']; st = m.get('statue')
    im = Image.new('RGBA', ((W + 2 * M) * T, (H + 2 * V) * T)); ox, oy = M * T, V * T
    R, Q = nodes(m['road']), nodes(m['water']) if m.get('water') else set()
    mk = lambda N, x, y: sum(1 << k for k, (a, b) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))) if (x + a, y + b) in N)
    for y in range(-V, H + V):
        for x in range(-M, W + M):
            d, w = mk(R, x, y), mk(Q, x, y); at = (x * T + ox, y * T + oy)
            im.paste(S[f'grass{r.choice((0, 1, 2, 3))}'], at)
            if w: im.paste(S[f'water{w:02d}'], at)
            if d:
                t = S[f'dirt{d:02d}' + r.choice(('', 'b', 'c'))]
                if w:
                    f = tiles.corner_field(d)[3:-3, 3:-3] > .5
                    im.paste(t, at, Image.fromarray((f * 255).astype('uint8')))
                else: im.paste(t, at)
            elif not w and r.random() < .16: im.alpha_composite(S[r.choice(('white', 'yellow', 'petal'))], at)
    # 길·물·자리·수호물에 겹치지 않게 물건을 놓는다
    def near(x, y, N, d): return any(abs(a * T - x) < d and abs(b * T - y) < d for a, b in N)
    ex, ey = m['end']; O = []
    def ok(x, y, w, h):
        for j in range(0, h, 12):
            for i in range(-w // 2, w // 2 + 1, 12):
                if near(x + i, y - j, R, 23) or near(x + i, y - j, Q, 26): return False
        if any(x + w / 2 > a - 26 and x - w / 2 < a + 26 and y > b - 50 and y - h < b + 14 for a, b, *_ in m['seats']): return False
        if any(x + w / 2 > a - c and x - w / 2 < a + c and y > b - d and y - h < b + d for a, b, c, d in m.get('keep', [])): return False
        if st and x + w / 2 > ex - 44 and x - w / 2 < ex + 44 and y > ey - 80 and y - h < ey + 40: return False
        return not any(abs(a - x) < (w + c) * .36 and abs(b - y) < 20 for _, a, b, c in O)
    for a, b, *k in m['seats']:
        if k: im.alpha_composite(S['hill'], (a - 52 + ox, b - 24 + oy))
    # 자리는 맵에 그리지 않는다: 지신을 옮길 때만 게임이 칸으로 보여 준다
    for a, b in m.get('big', []):  # 큰 벚나무와 그 아래 꽃잎
        O.append(('bigtree', a, b, 104))
        for _ in range(60):
            for _ in range(5): x, y = a + int(r.gauss(0, 30)), b - 14 + int(r.gauss(0, 9))
            if not near(x, y, R, 22): im.putpixel((x + ox, y + oy), tiles.PK[r.choice((3, 4))] + (255,)); im.putpixel((x + ox + 1, y + oy), tiles.PK[2] + (255,))
    for _ in range(9000):
        x, y = r.randrange(-M * T, (W + M) * T), r.randrange(-V * T, (H + V) * T + 40); side = x < -50 or x > W * T - 18 or y < 50 or y > H * T + 2
        n = r.choice(('tree0', 'tree1', 'tree2', 'tree0', 'tree1', 'tree3') if side else ('bush0', 'bush1', 'rock0', 'rock1'))
        if not side and len([o for o in O if o[0][:2] in ('bu', 'ro')]) > 12: continue
        w, h = S[n].size
        if ok(x, y, int(w * .8), int(h * .92)): O.append((n, x, y, w))
    return im, S, sorted(O, key=lambda o: o[2]), ox, oy


def draw(name, m):
    im, S, O, ox, oy = build(m); W, H = m['size']
    for n, x, y, w in O:
        t = S[n]; q = Image.new('RGBA', im.size); q.paste(t, (x - t.width // 2 + ox, y - t.height + 6 + oy)); im = Image.alpha_composite(im, q)
    im.convert('RGB').quantize(128, dither=0).save(f"hub/wide_{name.replace('-', '_')}.png")
    im = im.crop((ox - 2 * T, oy, ox + (W + 2) * T, oy + H * T))
    if m.get('statue'):
        g = Image.open('hub/sg_statue.png').convert('RGBA'); ex, ey = m['end']; im.alpha_composite(g, (ex - 47 + 2 * T, max(0, ey + 24 - 91)))
    from PIL import ImageDraw
    d = ImageDraw.Draw(im)
    for a, b, *k in m['seats']: d.rectangle((a - 20 + 2 * T, b - 44, a + 20 + 2 * T, b), outline=(255, 230, 90))  # 미리보기에만: 앉은 지신 크기
    im.save(f'/tmp/wm_{name}.png')


if __name__ == '__main__':
    A = json.load(open('maps_wide.json'))
    for n in sys.argv[1:] or A: draw(n, A[n])
