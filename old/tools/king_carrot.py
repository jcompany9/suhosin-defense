"""1-1 수호물 왕당근: 돌 당근(hub/sg_carrot.png)에 진짜 당근 색을 입힌다 → hub/sg_king.png (크기·모양 그대로, 네 장: 멀쩡 → 금이 많이 감)"""
from PIL import Image
import colorsys
A = Image.open('hub/sg_carrot.png').convert('RGBA'); P = A.load(); O = A.copy(); Q = O.load()
BODY = [(58, 22, 10), (122, 44, 14), (184, 74, 20), (226, 108, 28), (246, 142, 44), (255, 178, 84), (255, 214, 140)]
LEAF = [(14, 34, 16), (24, 66, 28), (38, 98, 38), (62, 134, 48), (100, 170, 62), (152, 204, 92), (200, 232, 140)]
def ramp(R, v):
    v = max(0, min(.999, v)) * (len(R) - 1); i = int(v); f = round((v - i) * 2) / 2  # 단계를 끊어 도트 느낌 유지
    return tuple(round(a + (b - a) * f) for a, b in zip(R[i], R[i + 1]))
for F in range(4):
    for y in range(128):
        for x in range(128):
            r, g, b, a = P[F * 128 + x, y]
            if not a: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255); l = (r + g + b) / 765
            if y > 100 and s > .22 and g >= r or y > 116 or y > 106 and abs(x - 65) > 15: continue  # 밑동 풀과 돌은 그대로
            c = abs(x - 65); leaf = y < 43 or y < 47 and c < 9
            if l < .09: continue  # 테두리와 금은 그대로
            v = (l - .16) / .60
            Q[F * 128 + x, y] = ramp(LEAF if leaf else BODY, v) + (a,)
O.save('hub/sg_king.png')
