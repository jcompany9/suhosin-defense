"""먹보: 사용자 그림에서 혀를 지우고 입을 여닫는 20장을 만든다 → art/mini/totem/totem_maw(.png, _2, _3)
머리 위쪽과 기둥은 사용자 그림 그대로, 아래턱과 입 안만 새로 그린다. 한 칸 96×96, 발 (48,88)
0~7 숨쉬기 / 8 살짝 벌림 9·10 쩍 벌림(빨아들임) 11 콱 닫음 12 눌림 13~15 우물우물 16 다시 벌림 17 퉤 18 벌린 채 19 돌아옴
쓰는 법: python3 -B tools/maw.py"""
from PIL import Image, ImageDraw
D = 'art/mini/totem/'; K = (38, 24, 34, 255); IN = (16, 11, 25, 255); OR = (247, 107, 67, 255); RD = (131, 33, 50, 255); RM = (197, 45, 43, 255)
BR = (150, 82, 55, 255); BD = (88, 49, 55, 255); TN = (215, 138, 77, 255); T1 = (255, 229, 173, 255); T2 = (250, 199, 129, 255)
def cell(f, i): return Image.open(D + f).convert('RGBA').crop((i % 4 * 96, i // 4 * 96, i % 4 * 96 + 96, i // 4 * 96 + 96))
def cut(im, ok):  # ok(x,y) 인 점만 남긴다
    o = Image.new('RGBA', (96, 96)); a = im.load(); p = o.load()
    for y in range(96):
        for x in range(96):
            if a[x, y][3] and a[x, y][:3] != (0, 255, 0) and ok(x, y): p[x, y] = a[x, y]
    return o
f1, f2, f3 = cell('totem_tongue.png', 0), cell('totem_tongue_2.png', 0), cell('totem_tongue_3.png', 0)
P2 = cut(f2, lambda x, y: y >= 67 and (x >= 41 or y >= 69))
# 머리, 기둥, 머리 끝 y, 턱 가운데 x, 턱 너비, 쉴 때 턱 y, 쩍 벌릴 때 (머리 위로, 턱 아래로)
S = {1: (cut(f1, lambda x, y: y < 60), cut(f1, lambda x, y: y >= 72 and x >= 41), 60, 47, 18, 66, 9, 3),
     2: (cut(f2, lambda x, y: y < 53), P2, 53, 48, 20, 61, 12, 4),
     3: (cut(f3, lambda x, y: y < 48 or y < 51 and (x < 38 or x > 60)), P2, 48, 49, 25, 59, 14, 5)}
def jaw(w, l, t=0):  # 아래턱: 위로 솟은 이빨 + 나무 턱
    im = Image.new('RGBA', (w + 2, 15)); d = ImageDraw.Draw(im); R = lambda x, y, a, b, c: d.rectangle((x, y, x + a - 1, y + b - 1), fill=c)
    R(0, 3, w + 2, 6, K); R(1, 9, w, 2, K); R(3, 11, w - 4, 1, K)
    R(1, 6, w, 2, OR); R(1, 6, w, 1, TN); R(1, 8, w, 1, BR); R(2, 9, w - 2, 1, BR); R(4, 10, w - 6, 1, BD); R(w - 4, 7, 3, 2, BR); R(w - 6, 9, 4, 1, BD); R(5, 8, 3, 1, TN)
    n = (w - 1) // 4
    for i in range(n):
        x = 2 + i * 4 + (w - 1 - n * 4) // 2; h = (5, 3, 4, 3, 5, 3, 4)[i % 7] if i not in (0, n - 1) else 6
        R(x - 1, 6 - h, 5, h, K); R(x, 6 - h, 3, h, T2); R(x, 6 - h, 1, h, T1); d.point((x + 2, 6 - h), K)
    return im
def make(l, up, dn, dx=0, puff=0, sq=0, lean=0):
    """up 머리를 올린 만큼(−면 내림), dn 턱을 내린 만큼, dx 턱 옆으로, puff 볼 부풀기, lean 머리 앞(왼쪽)으로"""
    H, P, hy, cx, w, jy, _, _ = S[l]; im = Image.new('RGBA', (96, 96)); d = ImageDraw.Draw(im)
    top, bot = hy - 7 - up, jy + dn + 4; o = lean
    im.alpha_composite(P)
    if dn > 0 or puff: pass
    J = jaw(w, l); x0 = cx - (w + 2) // 2
    # 입 안: 옆은 살가죽 두 줄, 안쪽으로 갈수록 깊다
    for y in range(top, bot + 1):
        q = (y - top) / max(1, bot - top); X = round(x0 + o * (1 - q) + dx * q); W = w + 2; b = round(4 * q * (1 - q) * (2 if up > 4 else 0))
        d.line((X - b, y, X + W - 1 + b, y), fill=K); d.point((X + 1 - b, y), OR); d.point((X + W - 2 + b, y), OR); d.point((X + W - 3 + b, y), RD)
        if up > -3:
            d.line((X + 4 - b, y, X + W - 6 + b, y), fill=RD if q < .5 or q > .8 else K)
            if up > 2: d.line((X + 6 - b, y, X + W - 8 + b, y), fill=IN)
            else: d.line((X + 4, y, X + W - 6, y), fill=IN)
    if puff:  # 볼 가득: 양옆 볼이 불룩
        for s, k in ((-1, puff[0]), (1, puff[1])):
            if k < 1: continue
            cy = (top + bot) // 2 + 2; c = (x0 + 2 if s < 0 else x0 + w) + dx; r = k + 4 + (l > 2) * 3
            d.ellipse((c - r, cy - 6, c + r, cy + 6), fill=K); d.ellipse((c - r + 1, cy - 5, c + r - 1, cy + 5), fill=OR); d.ellipse((c - r + 2, cy, c + r - 2, cy + 5), fill=RM); d.rectangle((c - 1 - (s > 0), cy - 3, c + 1, cy - 2), fill=(255, 170, 110, 255))
    if up >= 0: im.alpha_composite(J, (x0 + dx, jy + dn - 2))
    t = Image.new('RGBA', (96, 96)); t.paste(H, (o, -up)); im.alpha_composite(t)
    if up < 0: im.alpha_composite(J, (x0 + dx, jy + dn - 2))  # 다물 때는 아랫니가 윗니 앞으로 맞물린다
    return im
def sheet(l):
    U, N = S[l][6:8]; c = -(S[l][5] - S[l][2] + (5, 5, 8)[l - 1])  # 콱 다문 높이
    F = [make(l, u, n) for u, n in ((0, 0), (0, 0), (1, 0), (1, 1), (2, 1), (2, 1), (1, 1), (1, 0))]
    F += [make(l, U // 2, N // 2), make(l, U, N), make(l, U + 1, N + 1, lean=-1), make(l, c, 1), make(l, c - 1, 2),
          make(l, c + 2, 1, -1, (5, 1)), make(l, c, 2, 0, (3, 3)), make(l, c + 2, 1, 1, (1, 5)),
          make(l, U // 2, N, lean=-1), make(l, U, N, -1, lean=-4), make(l, U // 2, N // 2, lean=-2), make(l, 1, 0)]
    o = Image.new('RGBA', (384, 480))
    for i, f in enumerate(F): o.paste(f, (i % 4 * 96, i // 4 * 96))
    return o
if __name__ == '__main__':
    for l in (1, 2, 3): sheet(l).save(D + 'totem_maw' + ('' if l == 1 else f'_{l}') + '.png')
