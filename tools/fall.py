"""쓰러진 자리에 꽂히는 무기 네 장: 사용자 그림에서 무기만 떼어 거꾸로 세운다 → art/mini/fall/<지신>.png (48×48, 땅 (24,42))
쓰는 법: python3 -B tools/fall.py"""
from PIL import Image, ImageDraw
def cell(f, i, w, h, n): im = Image.open(f'art/mini/{f}.png').convert('RGBA'); return im.crop((i % n * w, i // n * h, i % n * w + w, i // n * h + h))
def pick(im, ok):
    o = Image.new('RGBA', im.size); a, b = im.load(), o.load()
    for y in range(im.height):
        for x in range(im.width):
            if a[x, y][3] and ok(x, y): b[x, y] = a[x, y]
    return o.crop(o.getbbox())
K = (35, 19, 35, 255)
def done(n, L):
    """L: [(그림, 왼쪽, 아래)] 아래 = 땅에서 얼마나 위(−)/속(+). 땅속은 잘라 내고 흙더미를 얹는다"""
    o = Image.new('RGBA', (48, 48))
    for im, x, dn in L: o.alpha_composite(im, (x, max(0, 42 - im.height + dn)), (0, max(0, im.height - dn - 42)))
    o.paste((0, 0, 0, 0), (0, 42, 48, 48)); d = ImageDraw.Draw(o); return o, d
def dirt(o, d, cx, w):
    for j, (e, c) in enumerate(((3, '#c08a58'), (1, '#a87448'), (0, '#8a5c38'), (2, '#6e4630'))): d.line((cx - w + e, 40 + j, cx + w - e, 40 + j), fill=c)
    for x, y in ((-w - 2, 42), (w + 2, 41), (-w + 2, 39), (w - 3, 39), (0, 39)): d.rectangle((cx + x, y, cx + x + 1, y), fill='#c08a58')
def save(o, n): o.save(f'art/mini/fall/{n}.png'); return o
def main():
    R = []
    # 호랑이: 귀안검을 위아래로 뒤집어 비스듬히
    t = cell('tiger/idle', 0, 96, 96, 4); s = pick(t, lambda x, y: x >= 60 and y <= 64 or 53 <= x <= 61 and 60 <= y <= 67).transpose(Image.FLIP_TOP_BOTTOM)
    h = Image.new('RGBA', (s.width + 6, s.height + 6)); d = ImageDraw.Draw(h)
    for i in range(7): d.rectangle((i, i, i + 3, i + 3), fill=K)  # 가려졌던 손잡이
    for i in range(7): d.rectangle((i + 1, i + 1, i + 2, i + 2), fill=(170, 30, 48, 255) if i % 3 else (255, 219, 36, 255))
    h.alpha_composite(s, (6, 6)); o, d = done('tg', [(h, 1, 4)]); dirt(o, d, 25, 6); R.append(save(o, 'tg'))
    # 소: 귀골봉을 머리부터 땅에
    t = cell('ox/slam', 11, 128, 112, 4); c = pick(t, lambda x, y: 45 <= x <= 59 and y <= 40 or 51 <= x <= 60 and y <= 49).transpose(Image.FLIP_TOP_BOTTOM)
    # 자루를 12도트 늘이고 끝을 막는다
    e = c.crop((0, 0, c.width, 5)); q = Image.new('RGBA', (c.width + 2, c.height + 12))
    for k in range(3): q.alpha_composite(e.crop((0, 1, c.width, 5)), (1 + (k < 2), k * 4))
    q.alpha_composite(c, (0, 12)); c = q; d = ImageDraw.Draw(c); b = [x for x in range(c.width) if c.getpixel((x, 1))[3]]; d.rectangle((b[0] - 1, 0, min(c.width - 1, b[-1] + 1), 2), fill=K); d.line((b[0], 1, b[-1], 1), fill=(182, 181, 220, 255))
    o, d = done('ox', [(c, 17, 5)]); dirt(o, d, 24, 9); R.append(save(o, 'ox'))
    # 개: 귀안기관총을 총구부터, 위에 고글과 두건
    t = cell('dog/run', 0, 96, 96, 4); g = pick(t, lambda x, y: x >= 54 and 57 <= y <= 64 and not (58 <= x <= 62 and y >= 64) or 66 <= x <= 71 and 64 <= y <= 71).transpose(Image.ROTATE_270)
    t = cell('dog/idle', 0, 96, 96, 4); go = pick(t, lambda x, y: 41 <= x <= 58 and 35 <= y <= 43); sc = pick(t, lambda x, y: x <= 40 and 40 <= y <= 52 and t.getpixel((x, y))[:3] in RED)
    st = Image.new('RGBA', (9, 9)); d = ImageDraw.Draw(st); d.rectangle((0, 0, 8, 8), fill=K); d.rectangle((1, 1, 7, 8), fill=(75, 82, 112, 255)); d.rectangle((1, 1, 2, 8), fill=(120, 135, 172, 255))
    X = 48 // 2 - 4; top = 42 - g.height + 3
    o, d = done('dg', [(g, 48 // 2 - 11 + 0, 3)]); gx = [x for x in range(48) if o.getpixel((x, max(0, top) + 1))[3]]; x0 = gx[0]
    o.alpha_composite(st, (x0, max(0, top - 7))); o.alpha_composite(sc, (max(0, x0 - sc.width + 2), max(0, top - 5))); o.alpha_composite(go, (x0 - 5, max(0, top - 9))); d = ImageDraw.Draw(o); dirt(o, d, x0 + 4, 7); R.append(save(o, 'dg'))
    # 토끼: 거꾸로 세운 쇠뇌에 귀면탈을 걸고 당근 화살 셋
    t = cell('myo/idle_2', 0, 64, 64, 4); m = pick(t, lambda x, y: 24 <= x <= 40 and 32 <= y <= 44); P = pick(t, lambda x, y: 40 <= x <= 45 and 23 <= y <= 34)
    for a in ((0, 0), (1, 0), (0, 1), (m.width - 1, 0), (m.width - 2, 0), (m.width - 1, 1), (0, m.height - 1), (1, m.height - 1), (0, m.height - 2), (m.width - 1, m.height - 1), (m.width - 2, m.height - 1), (m.width - 1, m.height - 2)): m.putpixel(a, (0, 0, 0, 0))  # 탈 모서리를 둥글게
    def ring(im):  # 바깥에 어두운 테 한 줄
        q = Image.new('RGBA', (im.width + 2, im.height + 2)); k = Image.new('RGBA', im.size, K); k.putalpha(im.getchannel('A'))
        for a in ((0, 1), (2, 1), (1, 0), (1, 2)): q.alpha_composite(k, a)
        q.alpha_composite(im, (1, 1)); return q
    J = [cell('myo/whirl_bolts', i, 32, 32, 8) for i in range(56)]; J = [j.crop(j.getbbox()) for j in J]
    G = lambda j: sum(j.getpixel((x, y))[1] > j.getpixel((x, y))[0] + 20 for x in range(j.width) for y in range(j.height // 2) if j.getpixel((x, y))[3])  # 잎이 위에 있는 것
    V = [ring(j) for j in sorted([j for j in J if G(j) > 2], key=lambda j: j.width - j.height)[:6]]
    o, d = done('rb', [(V[0], 9, 3), (V[3], 33, 3), (V[1], 14, 5)]); dirt(o, d, 24, 7)
    d.rectangle((22, 14, 26, 40), fill=K); d.rectangle((23, 15, 25, 40), fill=(178, 100, 44, 255)); d.line((23, 15, 23, 40), fill=(240, 176, 80, 255))
    for k, y in enumerate((36, 35, 34, 34, 33, 32, 31, 30)):  # 땅 가까이 벌어진 활 두 짝
        for f in (-1, 1): x = 24 + f * (3 + k); d.rectangle((x, y - 1, x, y + 2), fill=K); d.rectangle((x, y, x, y + 1), fill=(255, 210, 70, 255) if k % 3 else (190, 40, 50, 255))
    o.alpha_composite(ring(m), (15, 10)); o.alpha_composite(ring(P), (31, 17)); dirt(o, d, 24, 7); R.append(save(o, 'rb'))
    z = Image.new('RGBA', (192, 48), (122, 170, 92, 255))
    for i, r in enumerate(R): z.alpha_composite(r, (i * 48, 0))
    z.resize((1920, 480), 0).save('/tmp/fall.png')
RED = None
if __name__ == '__main__':
    t = cell('dog/idle', 0, 96, 96, 4); RED = {t.getpixel((x, y))[:3] for x in range(24, 41) for y in range(40, 52) if t.getpixel((x, y))[3] and (lambda p: p[0] > 120 and p[1] < 60)(t.getpixel((x, y)))} | {t.getpixel((x, 40))[:3] for x in range(27, 33) if t.getpixel((x, 40))[3]}
    main()
