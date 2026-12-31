"""머리 위 표시 그림 (hub/emote.png). 한 칸 40x40, 가운데 아래가 (20,36).
크게 그린 모양을 한 점씩 줄여 또렷한 도트로 만들고, 테두리와 밝은 쪽·어두운 쪽을 넣는다."""
import math
import numpy as np
from PIL import Image, ImageDraw
S, C = 16, 40
OUT = (38, 20, 16, 255)

class Pen:
    def __init__(self):
        self.im = Image.new('L', (C * S, C * S), 0); self.d = ImageDraw.Draw(self.im)
    def poly(self, P, v=255): self.d.polygon([(x * S, y * S) for x, y in P], fill=v)
    def el(self, cx, cy, rx, ry, v=255): self.d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=v)
    def line(self, P, w, v=255):
        for a, b in zip(P, P[1:]):
            n = max(2, int(math.hypot(b[0] - a[0], b[1] - a[1]) * 6))
            for i in range(n + 1):
                t = i / n; self.el(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, w / 2, w / 2, v)
    def mask(self):
        a = np.asarray(self.im, float).reshape(C, S, C, S).mean((1, 3)); return a > 118

def sh(m, dx, dy):
    o = np.zeros_like(m); H, W = m.shape
    ys, xs = np.nonzero(m); ys2, xs2 = ys + dy, xs + dx; k = (ys2 >= 0) & (ys2 < H) & (xs2 >= 0) & (xs2 < W); o[ys2[k], xs2[k]] = 1; return o

def paint(m, pal, out=OUT):
    """pal = 반짝, 밝은, 가운데, 어두운"""
    o = np.zeros((C, C, 4), np.uint8); r = np.zeros_like(m)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1): r |= sh(m, dx, dy)
    r |= sh(r, 0, 1)
    o[r] = out
    o[m] = (*pal[2], 255)
    lt = m & ~sh(m, 1, 1); dk = m & ~sh(m, -1, -1)
    dk2 = m & ~sh(m, -2, -2) & ~lt
    o[dk2] = (*pal[3], 255); o[lt] = (*pal[1], 255); o[dk & ~lt] = (*pal[3], 255)
    g = lt & sh(lt, 0, 1) & ~sh(lt, 0, 4) & sh(m, 0, 2)      # 왼쪽 위에 반짝
    o[g] = (*pal[0], 255)
    return Image.fromarray(o)

YEL = [(255, 255, 240), (255, 244, 150), (255, 206, 58), (226, 132, 24)]
RED = [(255, 236, 224), (255, 150, 120), (236, 60, 48), (164, 24, 40)]
SKY = [(255, 255, 255), (206, 244, 255), (110, 196, 248), (44, 118, 208)]
PNK = [(255, 255, 255), (255, 190, 206), (250, 88, 126), (190, 34, 88)]
GRN = [(250, 255, 235), (206, 250, 150), (110, 214, 92), (36, 140, 78)]
PUR = [(255, 250, 255), (226, 200, 255), (164, 126, 240), (98, 66, 186)]
WHT = [(255, 255, 255), (255, 255, 255), (240, 236, 224), (190, 178, 164)]

def arc(cx, cy, r, a0, a1, n=24): return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def cells():
    L = []
    # 0 느낌표: 위가 넓고 아래로 좁아지는 붓 자국
    p = Pen(); p.poly([(15.2, 9), (17, 6.4), (23, 6.4), (24.8, 9), (22.6, 25), (17.4, 25)]); p.el(20, 31, 3.3, 3.2); L.append(paint(p.mask(), YEL))
    # 1 물음표
    p = Pen(); p.line(arc(20, 13.4, 6, 190, 410) + [(20.4, 21), (20, 24)], 5.2); p.el(20, 31, 3.2, 3.1); L.append(paint(p.mask(), YEL))
    # 2 점 하나
    p = Pen(); p.el(20, 30, 3.6, 3.6); L.append(paint(p.mask(), WHT))
    # 3 하트
    p = Pen(); p.el(15.4, 16.4, 5.8, 5.6); p.el(24.6, 16.4, 5.8, 5.6); p.poly([(10.4, 19.4), (29.6, 19.4), (20, 31)]); p.poly([(12, 15), (28, 15), (28, 20), (12, 20)]); L.append(paint(p.mask(), PNK))
    # 4 땀 (큰 물방울)
    p = Pen(); p.el(20, 25.4, 5.6, 5.8); p.poly([(20, 11), (25, 23), (15, 23)]); L.append(paint(p.mask(), SKY))
    # 5 화남 (불끈 핏줄)
    p = Pen()
    for a in range(4):
        q = [(math.cos(math.radians(a * 90)) * x - math.sin(math.radians(a * 90)) * y + 20, math.sin(math.radians(a * 90)) * x + math.cos(math.radians(a * 90)) * y + 20) for x, y in [(3, 11), (3.4, 6.6), (6.6, 3.4), (11, 3)]]
        p.line(q, 3.9)
    L.append(paint(p.mask(), RED))
    # 6 음표
    p = Pen(); p.el(15, 28.6, 4.4, 3.4); p.poly([(17.4, 9), (20.4, 9), (20.4, 28), (17.4, 28)]); p.poly([(20, 9), (27, 14.4), (27.4, 20), (24.6, 17.4), (20, 15.6)]); L.append(paint(p.mask(), GRN))
    # 7 전구
    p = Pen(); p.el(20, 16, 8.2, 8.2); p.poly([(15.4, 20), (24.6, 20), (23, 26), (17, 26)]); a = paint(p.mask(), YEL)
    p = Pen(); p.poly([(16.6, 26.6), (23.4, 26.6), (23.4, 31), (21.6, 32.6), (18.4, 32.6), (16.6, 31)]); b = paint(p.mask(), WHT); d = ImageDraw.Draw(b); d.line([(17, 28), (22, 28)], fill=(150, 138, 128, 255)); d.line([(17, 30), (22, 30)], fill=(150, 138, 128, 255)); b.alpha_composite(a); d = ImageDraw.Draw(b); d.line([(17, 20), (18, 17), (20, 19), (21, 17), (22, 20)], fill=(210, 110, 20, 255)); L.append(b)
    # 8 큰 Z, 9 작은 z
    for k in (1, .66):
        w = 6.6 * k; h = 7.6 * k; p = Pen(); p.line([(20 - w, 21 - h), (20 + w, 21 - h), (20 - w, 21 + h), (20 + w, 21 + h)], 3.6 * (k * .6 + .4)); L.append(paint(p.mask(), PUR))
    # 10 눈물 (작은 물방울)
    p = Pen(); p.el(20, 28, 3.4, 3.6); p.poly([(20, 19.6), (23, 26.4), (17, 26.4)]); L.append(paint(p.mask(), SKY))
    # 11 반짝 큰 것, 12 작은 것
    for r in (11, 6.4):
        p = Pen(); p.poly([(20 + (r if i % 2 == 0 else r * .3) * math.sin(math.radians(i * 45)), 20 - (r if i % 2 == 0 else r * .3) * math.cos(math.radians(i * 45))) for i in range(8)]); L.append(paint(p.mask(), YEL))
    # 13 어질어질 소용돌이
    p = Pen(); p.line([(20 + (1 + t * .0145) * math.cos(math.radians(t)), 20 + (1 + t * .0145) * math.sin(math.radians(t)) * .92) for t in range(0, 700, 10)], 2.7); L.append(paint(p.mask(), PUR))
    # 14 말풍선 틀
    p = Pen(); d = p.d; d.rounded_rectangle([1.5 * S, 0 * S + 24, 38.5 * S, 34 * S], 9 * S, fill=255); p.poly([(16.4, 33), (23.6, 33), (20, 38.6)]); m = p.mask(); o = np.zeros((C, C, 4), np.uint8); r = np.zeros_like(m)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (0, 0)): r |= sh(m, dx, dy)
    o[r] = OUT; o[m] = (255, 250, 236, 255); o[m & ~sh(m, 0, -2) & ~sh(m, -2, 0) | (m & ~sh(m, 0, -1))] = (222, 204, 178, 255); L.append(Image.fromarray(o))
    # 15 놀람 줄 (빛살 하나, 위쪽)
    p = Pen(); p.poly([(18.6, 14), (21.4, 14), (20.6, 25), (19.4, 25)]); L.append(paint(p.mask(), WHT))
    return L

if __name__ == '__main__':
    L = cells(); o = Image.new('RGBA', (C * len(L), C)); [o.paste(c, (i * C, 0)) for i, c in enumerate(L)]; o.save('hub/emote.png'); print(len(L), o.size)
    z = Image.new('RGBA', (C * 8 * 5, C * 2 * 5), (60, 112, 66, 255))
    for i, c in enumerate(L): z.alpha_composite(c.resize((C * 5, C * 5), 0), ((i % 8) * C * 5, (i // 8) * C * 5))
    z.save('/tmp/w/z.png')
