"""장승 네 종류 그림 묶음 → hub/tw_js.png (한 칸 48×64, 가로 1~3단계, 세로 종류: 천하대장군·지하여장군·뿌리·할아버지)
원본은 art/totem (사용자 그림, 원래 크기 그대로). 2·3단계 그림이 아직 없어 금줄과 종이를 덧그린다.
2·3단계 그림이 오면 art/totem/01_..._2.png, _3.png 으로 넣으면 그걸 쓴다.
쓰는 법: python3 -B tools/jangseung.py"""
import glob, os
from PIL import Image
W, H = 48, 64; K = [('01', 37), ('02', 38), ('03', 40), ('05', 46)]; o = Image.new('RGBA', (W * 3, H * 4))
def span(im, y):
    X = [x for x in range(im.width) if im.getpixel((x, y))[3]]; return min(X), max(X)
def rope(im, y, cloth):  # 새끼줄과 매단 종이. 몸통 폭에 맞춘다
    a, b = span(im, y)
    for x in range(a, b + 1):
        d = 1 if (x - a) * 2 < 3 or (b - x) * 2 < 3 else 0
        for k, c in enumerate(((40, 26, 16), (226, 190, 110) if (x + 0) % 3 else (150, 108, 52), (196, 152, 78) if (x + 1) % 3 else (120, 82, 40), (40, 26, 16))): im.putpixel((x, y + k - d), (*c, 255))
    n = 0
    for x in range(a + 3, b - 2, 6):
        c = cloth[n % len(cloth)]; n += 1
        for j in range(6):
            for i in (0, 1, 2):
                if j < 5 or i != 1: im.putpixel((min(b, x + i), min(im.height - 2, y + 3 + j)), (*(tuple(int(v * .78) for v in c) if i == 2 else c), 255))
for r, (n, y) in enumerate(K):
    f = [q for q in sorted(glob.glob(f'art/totem/{n}_*.png')) if not q.endswith(('_2.png', '_3.png'))][0]
    for l in range(3):
        g = f[:-4] + f'_{l + 1}.png'; own = l and os.path.exists(g); im = Image.open(g if own else f).convert('RGBA'); im = im.crop(im.getbbox())
        if l and not own:
            rope(im, y, [(250, 246, 232)])
            if l == 2 and y + 9 < im.height - 4: rope(im, y + 8 if y < 44 else y - 0, [(206, 52, 44), (58, 104, 186), (242, 196, 70)])
        o.alpha_composite(im, (l * W + (W - im.width) // 2, r * H + H - 2 - im.height))
o.save('hub/tw_js.png'); o.resize((W * 12, H * 16), 0).save('/tmp/tw.png')
