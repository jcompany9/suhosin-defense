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
    # 개: 기관총을 총구부터 박고, 개머리판에 빨간 머리띠를 묶는다
    t = cell('dog/idle', 0, 160, 128, 4); g = pick(t, lambda x, y: x >= 70 and 90 <= y <= 97)
    for y in range(g.height):  # 총을 쥔 손의 살색은 외곽선으로 덮는다 (금빛 탄알은 남긴다)
        for x in range(g.width):
            c = g.getpixel((x, y))
            if c[3] and c[0] > 120 and c[0] - c[2] > 50 and not (c[2] < 80 and c[1] > 190): g.putpixel((x, y), K)
    g = g.transpose(Image.ROTATE_270); sc = pick(t, lambda x, y: 46 <= x <= 59 and 72 <= y <= 85 and (t.getpixel((x, y))[1] < 80 or t.getpixel((x, y))[1] < 115 and t.getpixel((x, y))[0] > 240))
    st = Image.new('RGBA', (g.width, g.height + 4)); st.paste(g, (0, 4)); d = ImageDraw.Draw(st); gx = [x for x in range(g.width) if g.getpixel((x, 1))[3]]; d.rectangle((gx[0], 0, gx[-1], 5), fill=K); d.rectangle((gx[0] + 1, 1, gx[-1] - 1, 5), fill=(81, 66, 87, 255)); d.rectangle((gx[0] + 1, 4, gx[-1] - 1, 5), fill=(197, 45, 43, 255))
    o, d = done('dg', [(st, 24 - st.width // 2, 4)]); top = 42 - st.height + 4; o.alpha_composite(sc, (24 - st.width // 2 + gx[0] - sc.width + 1, top + 1)); dirt(o, ImageDraw.Draw(o), 24, 7); R.append(save(o, 'dg'))
    # 토끼: 귀면탈만 땅에 놓는다
    t = cell('myo/idle_2', 0, 64, 64, 4); m = pick(t, lambda x, y: 24 <= x <= 40 and 32 <= y <= 44)
    for a in ((0, 0), (1, 0), (0, 1), (m.width - 1, 0), (m.width - 2, 0), (m.width - 1, 1), (0, m.height - 1), (1, m.height - 1), (0, m.height - 2), (m.width - 1, m.height - 1), (m.width - 2, m.height - 1), (m.width - 1, m.height - 2)): m.putpixel(a, (0, 0, 0, 0))  # 모서리를 둥글게
    q = Image.new('RGBA', (m.width + 2, m.height + 2)); k = Image.new('RGBA', m.size, K); k.putalpha(m.getchannel('A'))
    for a in ((0, 1), (2, 1), (1, 0), (1, 2)): q.alpha_composite(k, a)
    q.alpha_composite(m, (1, 1)); o, d = done('rb', [(q, 24 - q.width // 2, 1)]); dirt(o, d, 24, 9); R.append(save(o, 'rb'))
    # 용: 공중에 뜬 뇌명금(guitar.png, 공격 28번 장)을 머리 쪽부터 거꾸로 박는다. 살짝 비스듬한 그대로 쓴다
    c = Image.open('art/mini/jin/guitar.png').convert('RGBA')
    o, d = done('jn', [(c, 24 - c.width // 2, 7)]); b = [x for x in range(48) if o.getpixel((x, 41))[3]]; dirt(o, d, (b[0] + b[-1]) // 2, 7); R.append(save(o, 'jn'))
    # 뱀: 삼지창은 자루를 땅에 박고 날이 위로. 자루는 이어 그린다
    c = Image.open('art/mini/snake/trident.png').convert('RGBA'); h = Image.new('RGBA', (c.width, c.height + 15)); d = ImageDraw.Draw(h); m = c.width // 2; d.rectangle((m - 2, c.height - 3, m + 2, h.height), fill=K); d.rectangle((m - 1, c.height - 3, m + 1, h.height), fill=(180, 111, 57, 255)); d.line((m + 1, c.height - 3, m + 1, h.height), fill=(134, 71, 45, 255)); h.alpha_composite(c, (0, 0))
    o, d = done('sn', [(h, 24 - m, 2)]); dirt(o, d, 24, 7); R.append(save(o, 'sn'))
    # 말: 월도는 대기 첫 장에서 날과 술을 떼고, 자루를 이어 그려 비스듬히 박는다
    t = cell('horse/idle', 0, 64, 64, 8); c = pick(t, lambda x, y: x >= 46 and 24 <= y <= 47); h = Image.new('RGBA', (48, 48)); d = ImageDraw.Draw(h); P = [(round(25 - i * 4 / 20), 22 + i) for i in range(21)]
    for x, y in P: d.line((x - 2, y, x + 2, y), fill=K)
    for x, y in P: d.line((x - 1, y, x + 1, y), fill=(199, 87, 28, 255)); d.point((x + 1, y), fill=(120, 48, 36, 255))
    h.alpha_composite(c, (24, 9)); o, d = done('hs', [(h, 0, 6)]); dirt(o, d, 21, 7); R.append(save(o, 'hs'))
    # 양: 쌍검을 엇갈려 박고, 손잡이에 방울을 건다
    h = Image.new('RGBA', (48, 48)); d = ImageDraw.Draw(h)
    for x0, x1 in ((33, 21), (15, 27)):
        P = [(round(x0 + (x1 - x0) * i / 22), 20 + i) for i in range(23)]
        for i, (x, y) in enumerate(P): d.line((x - 2, y, x + 2, y), fill=K)
        for i, (x, y) in enumerate(P):
            if i < 6: d.line((x - 1, y, x + 1, y), fill=(58, 44, 60, 255) if i % 2 else (82, 66, 87, 255))
            elif i < 8: d.line((x - 3, y, x + 3, y), fill=(255, 182, 71, 255) if i == 6 else (225, 152, 86, 255))
            else: d.point((x - 1, y), fill=(234, 255, 251, 255)); d.point((x, y), fill=(234, 255, 251, 255) if i % 5 else (163, 167, 184, 255)); d.point((x + 1, y), fill=(57, 160, 201, 255))
        d.line((P[0][0] - 1, 19, P[0][0] + 1, 19), fill=K)
    bell = cell('sheep/idle', 0, 64, 64, 6).crop((31, 42, 39, 49)); d.line((24, 27, 24, 31), fill=(197, 45, 43, 255)); d.line((17, 26, 31, 26), fill=(197, 45, 43, 255)); h.alpha_composite(bell, (20, 30)); o, d = done('sh', [(h, 0, 6)]); dirt(o, d, 24, 9); R.append(save(o, 'sh'))
    # 닭: 펼친 부채(공격 18번 장)를 세워 손잡이 쪽을 박는다
    t = cell('rooster/attack', 18, 64, 64, 6); c = pick(t, lambda x, y: x >= 43 and 20 <= y <= 52).transpose(Image.ROTATE_90); h = Image.new('RGBA', (c.width, c.height + 9)); d = ImageDraw.Draw(h); m = c.width // 2
    d.rectangle((m - 2, c.height - 3, m + 2, h.height), fill=K); d.rectangle((m - 1, c.height - 3, m + 1, h.height), fill=(180, 111, 57, 255)); d.line((m + 1, c.height - 3, m + 1, h.height), fill=(134, 71, 45, 255)); h.alpha_composite(c, (0, 0))
    o, d = done('yu', [(h, 24 - m, 2)]); dirt(o, d, 24, 7); R.append(save(o, 'yu'))
    # 원숭이: 말뚝에 묶은 검은 띠. 돼지: 도마 토막에 박힌 식칼
    h = Image.new('RGBA', (26, 40)); d = ImageDraw.Draw(h); d.rectangle((9, 0, 16, 39), fill=K); d.rectangle((10, 1, 15, 39), fill=(180, 111, 57, 255)); d.line((10, 1, 10, 39), fill=(225, 152, 86, 255)); d.line((15, 1, 15, 39), fill=(134, 71, 45, 255)); d.line((11, 1, 14, 1), fill=(255, 224, 160, 255))
    d.rectangle((7, 9, 18, 14), fill=K); d.rectangle((8, 10, 17, 13), fill=(58, 44, 60, 255)); d.line((8, 10, 17, 10), fill=(110, 92, 116, 255)); d.rectangle((14, 8, 19, 15), fill=K); d.rectangle((15, 9, 18, 14), fill=(82, 66, 87, 255))
    for i in range(13): d.line((16 + i // 4, 15 + i, 19 + i // 4, 15 + i), fill=K); d.point((17 + i // 4, 15 + i), fill=(110, 92, 116, 255)); d.point((18 + i // 4, 15 + i), fill=(58, 44, 60, 255))
    for i in range(9): d.line((13 - i // 5, 15 + i, 16 - i // 5, 15 + i), fill=K); d.point((14 - i // 5, 15 + i), fill=(82, 66, 87, 255))
    d.rectangle((17, 26, 21, 27), fill=(255, 182, 71, 255)); o, d = done('ss', [(h, 11, 3)]); dirt(o, d, 24, 7); R.append(save(o, 'ss'))
    h = Image.new('RGBA', (20, 30)); d = ImageDraw.Draw(h); d.rectangle((11, 0, 15, 11), fill=K); d.rectangle((12, 1, 14, 10), fill=(134, 71, 45, 255)); d.line((12, 1, 12, 10), fill=(225, 152, 86, 255)); d.point([(13, 3), (13, 7)], fill=(255, 224, 160, 255))
    d.rectangle((2, 10, 17, 28), fill=K); d.rectangle((3, 11, 16, 28), fill=(163, 167, 184, 255)); d.rectangle((3, 11, 5, 28), fill=(234, 255, 251, 255)); d.rectangle((14, 11, 16, 28), fill=(108, 112, 136, 255)); d.rectangle((12, 13, 13, 14), fill=K)
    for i in range(4): d.line((7 + i, 24 - i * 2, 9 + i, 24 - i * 2), fill=(208, 214, 226, 255))
    o, d = done('hg', [(h, 14, 4)]); dirt(o, d, 24, 9); R.append(save(o, 'hg'))
    # 쥐: 땅에 꽂은 칼집에 검은 갓을 씌운다
    t = cell('rat/idle', 0, 144, 112, 8); c = pick(t, lambda x, y: 36 <= x <= 75 and 55 <= y <= 68 - (abs(x - 56) < 12)); h = Image.new('RGBA', (44, 40)); d = ImageDraw.Draw(h); d.rectangle((19, 8, 24, 39), fill=K); d.line((20, 9, 20, 39), fill=(82, 66, 87, 255)); d.line((21, 9, 21, 39), fill=(58, 44, 60, 255)); d.rectangle((20, 21, 23, 22), fill=(255, 182, 71, 255)); d.rectangle((20, 26, 23, 26), fill=(180, 111, 57, 255))
    for i in range(7): d.point((25 + i // 3, 22 + i), fill=(206, 45, 43, 255)); d.point((26 + i // 3, 22 + i), fill=K)
    h.alpha_composite(c, (1, 3)); o, d = done('ja', [(h, 2, 3)]); dirt(o, d, 24, 7); R.append(save(o, 'ja'))
    z = Image.new('RGBA', (576, 48), (122, 170, 92, 255))
    for i, r in enumerate(R): z.alpha_composite(r, (i * 48, 0))
    z.resize((2880, 240), 0).save('/tmp/fall.png')
if __name__ == '__main__':
    main()
