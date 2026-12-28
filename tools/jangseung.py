"""장승 네 종류의 움직이는 그림 묶음 (사용자 그림 art/totem/anim, 원래 크기 그대로)
→ hub/tw_js.png: 한 칸 64×80. 가로 = 대기 4 + 공격 6, 세로 = 종류(천하·지하·뿌리·할아버지) × 단계 3
→ hub/tw_fx.png: 효과. 줄마다 쿵(128×64 ×6), 뿌리(48×40 ×8), 축복(48×48 ×6), 부적 맞음(32×32 ×5), 부적(24×16 ×4)
2·3단계 그림이 없어 금줄과 종이를 덧그린다. art/totem/anim/frames/01_2_idle_0.png 처럼 단계 번호가 든 그림이 있으면 그걸 쓴다.
쓰는 법: python3 -B tools/jangseung.py"""
import os
from PIL import Image
D = 'art/totem/anim/'; W, H = 64, 80; o = Image.new('RGBA', (W * 10, H * 12))
def rope(im, y, cloth):  # 새끼줄과 매단 종이: 그 줄의 몸통 폭에 맞춘다
    X = [x for x in range(im.width) if im.getpixel((x, y))[3]]
    if not X: return
    a, b = min(X), max(X)
    for x in range(a, b + 1):
        d = 1 if (x - a) * 2 < 3 or (b - x) * 2 < 3 else 0
        for k, c in enumerate(((40, 26, 16), (226, 190, 110) if x % 3 else (150, 108, 52), (196, 152, 78) if (x + 1) % 3 else (120, 82, 40), (40, 26, 16))): im.putpixel((x, y + k - d), (*c, 255))
    for n, x in enumerate(range(a + 3, b - 2, 6)):
        c = cloth[n % len(cloth)]
        for j in range(6):
            for i in (0, 1, 2):
                q = (min(b, x + i), y + 3 + j)
                if (j < 5 or i != 1) and q[1] < im.height - 1 and im.getpixel(q)[3]: im.putpixel(q, (*(tuple(int(v * .78) for v in c) if i == 2 else c), 255))
for r, up in enumerate((17, 16, 16, 8)):  # up: 밑동에서 금줄까지
    for l in range(3):
        for c, n in enumerate([f'idle_{k}' for k in range(4)] + [f'attack_{k}' for k in range(6)]):
            g = f'{D}frames/0{r + 1}_{l + 1}_{n}.png'; own = os.path.exists(g); im = Image.open(g if own else f'{D}frames/0{r + 1}_{n}.png').convert('RGBA'); bb = im.getbbox()
            if l and not own:
                s = max(.72, min(1.1, (bb[3] - bb[1]) / 54)); y = bb[3] - round(up * s)
                rope(im, y, [(250, 246, 232)])
                if l == 2 and up > 9: rope(im, bb[3] - round((up - 8) * s), [(206, 52, 44), (58, 104, 186), (242, 196, 70)])
            o.paste(im.crop((0, 16, 64, 96)), (c * W, (r * 3 + l) * H))
o.save('hub/tw_js.png')
f = Image.new('RGBA', (768, 200)); y = 0
for n, k, h in (('slam', 6, 64), ('roots', 8, 40), ('blessing', 6, 48), ('talisman_hit', 5, 32), ('talisman', 4, 16)):
    for i in range(k): im = Image.open(f'{D}effects/{n}_{i}.png').convert('RGBA'); f.paste(im, (i * im.width, y))
    y += h
f.save('hub/tw_fx.png'); t = Image.new('RGBA', o.size, (86, 140, 66, 255)); t.alpha_composite(o); t.resize((1280, 1920), 0).convert('RGB').save('/tmp/tw.png')
