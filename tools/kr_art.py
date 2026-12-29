"""킹덤러쉬식 시험판의 나무 병사 (임시 그림). hub/kr_man.png: 한 칸 28×30, 가로 = 서기 2·걷기 4·치기 3, 세로 = 단계 3
작은 통나무 몸, 장승처럼 부리부리한 눈, 뿌리 팔다리, 나뭇가지 창. 발은 칸 아래 가운데 (14,28)."""
from PIL import Image, ImageDraw
W, H = 28, 30; o = Image.new('RGBA', (W * 9, H * 3)); K = (30, 18, 12)
C = [((122, 74, 38), (168, 108, 56), (206, 146, 82)), ((110, 66, 36), (158, 98, 52), (212, 152, 88)), ((88, 52, 34), (138, 82, 46), (196, 132, 74))]
def man(l, bob, lf, rf, arm):  # lf, rf: 발 [앞뒤, 들기], arm: 창 각도 0 세움 1 뒤로 2 앞으로 찌름
    im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im); a, b, c = C[l]; y = bob
    for x, (f, u) in ((10, lf), (16, rf)):  # 뿌리 다리
        d.rectangle((x + f - 1, 22, x + f + 2, 28 - u), fill=K); d.rectangle((x + f, 22, x + f + 1, 27 - u), fill=a)
    d.rounded_rectangle((7, 8 + y, 20, 24 + y), 3, fill=K); d.rounded_rectangle((8, 9 + y, 19, 23 + y), 2, fill=b)  # 통나무 몸
    d.rectangle((8, 10 + y, 9, 22 + y), fill=a); d.rectangle((17, 10 + y, 18, 21 + y), fill=c); d.point([(11, 21 + y), (13, 22 + y), (15, 20 + y)], fill=a)
    d.ellipse((7, 5 + y, 20, 11 + y), fill=K); d.ellipse((8, 6 + y, 19, 10 + y), fill=c); d.ellipse((11, 7 + y, 16, 9 + y), outline=a)  # 나이테
    for ex in (11, 16): d.rectangle((ex - 1, 12 + y, ex + 1, 14 + y), fill=(255, 250, 232)); d.point((ex, 13 + y), fill=K); d.point((ex + 1 if ex < 14 else ex, 13 + y), fill=K)
    d.line((9, 11 + y, 12, 11 + y), fill=K); d.line((15, 11 + y, 18, 11 + y), fill=K); d.rectangle((11, 17 + y, 17, 18 + y), fill=K); d.point([(12, 17 + y), (14, 17 + y), (16, 17 + y)], fill=(255, 250, 232))
    if l == 0: d.line((13, 4 + y, 13, 5 + y), fill=K); d.rectangle((14, 2 + y, 16, 3 + y), fill=(120, 190, 70)); d.point((13, 3 + y), fill=(80, 140, 50))  # 새싹
    if l >= 1: d.rectangle((7, 9 + y, 20, 10 + y), fill=(196, 50, 44)); d.point([(6, 11 + y), (5, 12 + y)], fill=(196, 50, 44))  # 붉은 머리띠
    if l == 2: d.rectangle((9, 1 + y, 18, 6 + y), fill=K); d.rectangle((10, 2 + y, 17, 5 + y), fill=(92, 96, 108)); d.rectangle((6, 6 + y, 21, 7 + y), fill=K); d.line((11, 2 + y, 15, 2 + y), fill=(170, 176, 190))  # 벙거지
    tip = (228, 232, 236)
    if arm == 0: d.line((22, 4 + y, 22, 25 + y), fill=K, width=3); d.line((22, 7 + y, 22, 24 + y), fill=c); d.rectangle((21, 3 + y, 23, 6 + y), fill=K); d.line((22, 3 + y, 22, 6 + y), fill=tip); d.rectangle((19, 16 + y, 22, 18 + y), fill=K); d.rectangle((20, 17 + y, 21, 17 + y), fill=b)
    if arm == 1: d.line((4, 21 + y, 21, 14 + y), fill=K, width=3); d.line((5, 21 + y, 20, 14 + y), fill=c); d.line((20, 14 + y, 23, 13 + y), fill=tip)
    if arm == 2: d.line((12, 18 + y, 25, 18 + y), fill=K, width=3); d.line((12, 18 + y, 23, 18 + y), fill=c); d.line((23, 18 + y, 27, 18 + y), fill=tip); d.point([(24, 17 + y), (24, 19 + y)], fill=tip)
    return im
for l in range(3):
    F = [man(l, 0, (0, 0), (0, 0), 0), man(l, 1, (0, 0), (0, 0), 0), man(l, 0, (-2, 0), (2, 1), 0), man(l, -1, (0, 1), (0, 0), 0), man(l, 0, (2, 1), (-2, 0), 0), man(l, -1, (0, 0), (0, 1), 0), man(l, 0, (-1, 0), (1, 0), 1), man(l, 1, (-1, 0), (2, 0), 2), man(l, 0, (-1, 0), (1, 0), 2)]
    for i, f in enumerate(F): o.paste(f, (i * W, l * H))
o.save('hub/kr_man.png')
t = Image.new('RGBA', o.size, (86, 140, 66, 255)); t.alpha_composite(o); t.resize((o.width * 4, o.height * 4), 0).convert('RGB').save('/tmp/w/q.png')
