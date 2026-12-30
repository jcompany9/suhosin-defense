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
    # 호랑이: 끌고 다니던 대검(sword.png, 대기 첫 장에서 떼어 세움)을 살짝 비스듬히 꽂는다. 손에 가렸던 손잡이는 이어 그린다
    c = Image.open('art/mini/tiger/sword.png').convert('RGBA'); h = Image.new('RGBA', (c.width, c.height + 9)); h.paste(c, (0, 9)); t = [x for x in range(c.width) if c.getpixel((x, 3))[3]]; m = (t[0] + t[-1]) // 2 + 1; e = ImageDraw.Draw(h)
    e.rectangle((m - 2, 2, m + 2, 11), fill=K); e.line((m - 1, 3, m - 1, 10), fill=(92, 80, 96, 255)); e.line((m, 3, m, 10), fill=(70, 60, 76, 255)); e.line((m + 1, 3, m + 1, 10), fill=(56, 46, 62, 255)); e.rectangle((m - 2, 0, m + 2, 2), fill=K); e.rectangle((m - 1, 0, m + 1, 1), fill=(255, 200, 40, 255))
    h = h.crop((0, 0, h.width, h.height - 9)); n = Image.new('RGBA', (56, 56)); n.paste(h, (28 - h.width // 2, 56 - h.height)); h = n.resize((448, 448), 0).rotate(14, resample=0, center=(224, 448)).resize((56, 56), 0); h = h.crop(h.getbbox())
    o, d = done('tg', [(h, 24 - h.width // 2, 44 - h.height)])
    b = [x for x in range(48) if o.getpixel((x, 41))[3]]; dirt(o, d, (b[0] + b[-1]) // 2, 7); R.append(save(o, 'tg'))
    # 소: 귀골봉은 자루를 땅에 박고 해골 머리가 위로
    c = Image.open('art/mini/ox/club.png').convert('RGBA'); h = Image.new('RGBA', (c.width, c.height + 6)); h.paste(c, (0, 0))  # club.png: 공격 11번 장에서 떼어 냄. 손에 가렸던 자루는 이어 그린다
    for i in range(6): h.paste(c.crop((0, c.height - 6 + i, c.width, c.height - 5 + i)), (0, c.height + i))
    o, d = done('ox', [(h, 18, 43 - h.height)]); b = [x for x in range(48) if o.getpixel((x, 41))[3]]; dirt(o, d, (b[0] + b[-1]) // 2, 7); R.append(save(o, 'ox'))
    # 개: 귀안기관총을 총구부터, 위에 고글과 두건
    t = cell('dog/run', 0, 96, 96, 4); g = pick(t, lambda x, y: x >= 54 and 57 <= y <= 64 and not (58 <= x <= 62 and y >= 64) or 66 <= x <= 71 and 64 <= y <= 71).transpose(Image.ROTATE_270)
    t = cell('dog/idle', 0, 96, 96, 4); go = pick(t, lambda x, y: 41 <= x <= 58 and 35 <= y <= 43); sc = pick(t, lambda x, y: x <= 40 and 40 <= y <= 52 and t.getpixel((x, y))[:3] in RED)
    st = Image.new('RGBA', (9, 9)); d = ImageDraw.Draw(st); d.rectangle((0, 0, 8, 8), fill=K); d.rectangle((1, 1, 7, 8), fill=(75, 82, 112, 255)); d.rectangle((1, 1, 2, 8), fill=(120, 135, 172, 255))
    X = 48 // 2 - 4; top = 42 - g.height + 3
    o, d = done('dg', [(g, 48 // 2 - 11 + 0, 3)]); gx = [x for x in range(48) if o.getpixel((x, max(0, top) + 1))[3]]; x0 = gx[0]
    o.alpha_composite(st, (x0, max(0, top - 7))); o.alpha_composite(sc, (max(0, x0 - sc.width + 2), max(0, top - 5))); o.alpha_composite(go, (x0 - 5, max(0, top - 9))); d = ImageDraw.Draw(o); dirt(o, d, x0 + 4, 7); R.append(save(o, 'dg'))
    # 토끼: 귀면탈만 땅에 놓는다
    t = cell('myo/idle_2', 0, 64, 64, 4); m = pick(t, lambda x, y: 24 <= x <= 40 and 32 <= y <= 44)
    for a in ((0, 0), (1, 0), (0, 1), (m.width - 1, 0), (m.width - 2, 0), (m.width - 1, 1), (0, m.height - 1), (1, m.height - 1), (0, m.height - 2), (m.width - 1, m.height - 1), (m.width - 2, m.height - 1), (m.width - 1, m.height - 2)): m.putpixel(a, (0, 0, 0, 0))  # 모서리를 둥글게
    q = Image.new('RGBA', (m.width + 2, m.height + 2)); k = Image.new('RGBA', m.size, K); k.putalpha(m.getchannel('A'))
    for a in ((0, 1), (2, 1), (1, 0), (1, 2)): q.alpha_composite(k, a)
    q.alpha_composite(m, (1, 1)); o, d = done('rb', [(q, 24 - q.width // 2, 1)]); dirt(o, d, 24, 9); R.append(save(o, 'rb'))
    # 용: 뇌명금을 머리 쪽부터 거꾸로 박는다. 몸통(guitar.png)은 휘두르는 장면 17번에서 떼었고 목은 이어 붙인다
    c = Image.open('art/mini/jin/guitar.png').convert('RGBA'); nk = c.crop((0, c.height - 7, c.width, c.height)); h = Image.new('RGBA', (c.width, c.height + 7)); h.paste(c, (0, 0)); h.paste(nk, (0, c.height))
    o, d = done('jn', [(h, 24 - c.width // 2, 2)]); b = [x for x in range(48) if o.getpixel((x, 41))[3]]; dirt(o, d, (b[0] + b[-1]) // 2, 7); R.append(save(o, 'jn'))
    z = Image.new('RGBA', (240, 48), (122, 170, 92, 255))
    for i, r in enumerate(R): z.alpha_composite(r, (i * 48, 0))
    z.resize((1920, 480), 0).save('/tmp/fall.png')
RED = None
if __name__ == '__main__':
    t = cell('dog/idle', 0, 96, 96, 4); RED = {t.getpixel((x, y))[:3] for x in range(24, 41) for y in range(40, 52) if t.getpixel((x, y))[3] and (lambda p: p[0] > 120 and p[1] < 60)(t.getpixel((x, y)))} | {t.getpixel((x, 40))[:3] for x in range(27, 33) if t.getpixel((x, 40))[3]}
    main()
