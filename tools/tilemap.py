"""타일로 맵 한 장을 깐다 → hub/wide_1_6.png (게임이 쓰는 그림) + /tmp 미리보기.
칸 32, 판 16×9, 화면 비율이 달라도 비지 않게 양옆 7칸·위아래 4칸 숲 여백.
길과 물은 '칸 모서리 점'을 이은 줄로 적고, 물건은 [이름, 가운데 x, 발 y]로 적는다."""
import json, os, random, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import tiles
from tiles import T
W, H, M, V = 16, 9, 7, 4
MAP = dict(
    road=[(-8, 6), (2, 6), (2, 3), (6, 3), (6, 8), (13, 8), (13, 5), (10, 5), (10, 3), (14, 3)],
    water=[],
    rock=(256, 60),  # 사거리 +20% 자리
    seats=[(26, 152), (26, 250), (128, 162), (256, 60), (256, 182), (304, 222), (372, 206), (372, 134), (470, 172), (470, 240)],
    end=(448, 96))


def nodes(P):
    s = set()
    for (a, b), (c, d) in zip(P, P[1:]):
        n = max(abs(c - a), abs(d - b))
        for i in range(n + 1): s.add((a + (c - a) * i // n, b + (d - b) * i // n))
    return s


def build(m, seed=5):
    S = tiles.main(); r = random.Random(seed)
    im = Image.new('RGBA', ((W + 2 * M) * T, (H + 2 * V) * T)); ox, oy = M * T, V * T
    R, Q = nodes(m['road']), nodes(m['water'])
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
        if any(x + w / 2 > a - 26 and x - w / 2 < a + 26 and y > b - 50 and y - h < b + 14 for a, b in m['seats']): return False
        if x + w / 2 > ex - 44 and x - w / 2 < ex + 44 and y > ey - 80 and y - h < ey + 40: return False
        return not any(abs(a - x) < (w + c) * .36 and abs(b - y) < 20 for _, a, b, c in O)
    im.alpha_composite(S['hill'], (m['rock'][0] - 52 + ox, m['rock'][1] - 24 + oy))
    # 자리는 맵에 그리지 않는다: 지신을 옮길 때만 게임이 칸으로 보여 준다
    O.append(('bigtree', 128, 284, 104))
    for _ in range(60):
        for _ in range(5): x, y = 128 + int(r.gauss(0, 30)), 268 + int(r.gauss(0, 9))
        if y < H * T - 2: im.putpixel((x + ox, y + oy), tiles.PK[r.choice((3, 4))] + (255,)); im.putpixel((x + ox + 1, y + oy), tiles.PK[2] + (255,))
    for _ in range(9000):
        x, y = r.randrange(-M * T, (W + M) * T), r.randrange(-V * T, (H + V) * T + 40); side = x < -50 or x > 494 or y < 60 or y > 290
        n = r.choice(('tree0', 'tree1', 'tree2', 'tree0', 'tree1', 'tree3') if side else ('bush0', 'bush1', 'rock0', 'rock1'))
        if not side and len([o for o in O if o[0][:2] in ('bu', 'ro')]) > 12: continue
        w, h = S[n].size
        if ok(x, y, int(w * .8), int(h * .92)): O.append((n, x, y, w))
    return im, S, sorted(O, key=lambda o: o[2]), ox, oy


if __name__ == '__main__':
    im, S, O, ox, oy = build(MAP)
    J = json.load(open('art/frames.json'))['FR']
    for n, x, y, w in O:
        t = S[n]; q = Image.new('RGBA', im.size); q.paste(t, (x - t.width // 2 + ox, y - t.height + 6 + oy)); im = Image.alpha_composite(im, q)
    im.convert('RGB').quantize(128, dither=0).save('hub/wide_1_6.png')
    st = Image.open('hub/sg_statue.png').convert('RGBA'); ex, ey = MAP['end']
    L = [(ey + 24, st, ex - 47, ey + 24 - 91)]
    sd = Image.new('RGBA', im.size); sp = sd.load()
    for k, i in {'1_0': 3, '4_0': 7, '10_0': 2, '7_0': 6, '0_0': 1, '11_0': 4}.items():
        f, dx, dy = J[k][0]; g = Image.open(f'art/frames/{f}' if os.path.exists(f'art/frames/{f}') else f'art/frames/{k}/0.png').convert('RGBA'); a, b = MAP['seats'][i]; tiles.shadow(sp, *im.size, a + ox, b + oy, 14, 5); L.append((b, g, round(a + dx), round(b + dy)))
    im = Image.alpha_composite(im, sd)
    for _, g, x, y in sorted(L, key=lambda q: q[0]):
        q = Image.new('RGBA', im.size); q.paste(g, (x + ox, y + oy)); im = Image.alpha_composite(im, q)
    im = im.crop((ox - 2 * T, oy, ox + (W + 2) * T, oy + H * T))
    im.resize((im.width * 2, im.height * 2), 0).save('/tmp/map_tiles.png')
    # 타일 모음
    names = [f'grass{k}' for k in range(4)] + [f'{k}{m:02d}' for k in ('dirt', 'water') for m in range(1, 16)]
    sh = Image.new('RGBA', (620, 250), (30, 34, 32, 255))
    for i, n in enumerate(names): sh.paste(S[n], (6 + i % 17 * 36, 6 + i // 17 * 36))
    x = 6
    for n in ('bigtree', 'tree0', 'tree1', 'tree2', 'tree3', 'hill', 'bridge'): sh.alpha_composite(S[n], (x, 246 - S[n].height)); x += S[n].width + 4
    x = 520
    for i, n in enumerate(('seat', 'rock0', 'rock1', 'bush0', 'bush1')): sh.alpha_composite(S[n], (520 + (i % 2) * 48, 90 + i // 2 * 28))
    sh.resize((1240, 500), 0).save('/tmp/tiles_sheet.png')
