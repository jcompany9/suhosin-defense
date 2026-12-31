"""한가운데 큰 돌당근 네 장 (사용자 그림 art/mini/map/carrot/). 곱게 다시 그린 것(Redrawn)은 성한 모습 하나뿐이라,
부서진 단계(HP70·40·20)의 금과 떨어져 나간 모양을 그 위에 옮긴다. → art/mini/map/carrot_big.png (192×192 네 칸, 바닥 y=177)
쓰는 법: python3 -B tools/carrot.py"""
from PIL import Image
D = 'art/mini/map/carrot/'; op = lambda n: Image.open(D + f'Carrot_{n}_192.png').convert('RGBA')
R, A = op('Redrawn'), op('HP100'); K = (38, 24, 34, 255)
R.putdata([(*p[:3], 255) if p[3] > 128 else (0, 0, 0, 0) for p in R.get_flattened_data()]); a = A.load(); r = R.load(); dark = lambda c: c[3] and sum(c[:3]) < 200
o = Image.new('RGBA', (768, 192)); o.paste(R, (0, 0))
for i, n in enumerate(('HP70', 'HP40', 'HP20')):
    h = op(n).load(); im = R.copy(); p = im.load(); C = set()
    for y in range(192):
        for x in range(192):
            if not h[x, y][3] and a[x, y][3]: p[x, y] = (0, 0, 0, 0)  # 떨어져 나간 곳
            elif dark(h[x, y]) and not dark(a[x, y]): C.add((x, y))  # 새로 생긴 금과 깨진 자리의 테두리
    B = {(x // 3, y // 3) for x, y in C}; E = set()  # 세 점짜리 칸을 이어 두 점 굵기 금으로
    for x, y in B:
        c = (x * 3 + 1, y * 3 + 1); edge = any(not (0 <= u < 64 and 0 <= v < 64) or not h[u * 3, v * 3][3] for u in (x - 1, x, x + 1) for v in (y - 1, y, y + 1))
        if edge: E |= {(x * 3 + u, y * 3 + v) for u in range(3) for v in range(3)}; continue
        E |= {(c[0] + u, c[1] + v) for u in (0, 1) for v in (0, 1)}
        for u, v in ((1, 0), (0, 1), (1, 1), (1, -1), (-1, 0), (0, -1), (-1, -1), (-1, 1)):
            if (x + u, y + v) in B and not (u and v and ((x + u, y) in B or (x, y + v) in B)): E |= {(c[0] + u * t + m, c[1] + v * t + q) for t in range(3) for m in (0, 1) for q in (0, 1)}
    for x, y in E:
        if p[x, y][3]: p[x, y] = K
    for x, y in E:  # 금 아래쪽에 밝은 턱
        for u, v in ((0, 1), (1, 0)):
            q = (x + u, y + v)
            if q not in E and (q[0] // 3, q[1] // 3) in B and p[q][3] and not dark(p[q]): p[q] = (222, 214, 204, 255)
    left = {(x, y) for x in range(192) for y in range(192) if p[x, y][3]}  # 떠다니는 부스러기 지우기
    while left:
        T = [left.pop()]; G = set(T)
        while T:
            x, y = T.pop()
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in left: left.discard(q); G.add(q); T.append(q)
        if len(G) < 60:
            for q in G: p[q] = (0, 0, 0, 0)
    o.paste(im, ((i + 1) * 192, 0))
o.save('art/mini/map/carrot_big.png')
# 토끼가 심어 둔 가짜: 같은 모양을 진짜 당근 색으로 (몸 주황, 잎 초록, 둘레 바위는 그대로) → carrot_fake.png
def fill(im, S):  # 테두리(어두운 점) 안쪽을 채운 자리
    p = im.load(); T = [s for s in S if p[s][3]]; G = set(T)
    while T:
        x, y = T.pop()
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= q[0] < 192 and 0 <= q[1] < 192 and q not in G and p[q][3] and sum(p[q][:3]) > 170: G.add(q); T.append(q)
    return G
BODY, LEAF = fill(R, [(95, 90)]), fill(R, [(96, 25), (60, 36), (132, 36)]); f = o.copy(); z = f.load()
OR = ((150, 60, 34), (196, 88, 36), (236, 122, 44), (250, 150, 62), (255, 186, 104), (255, 224, 164)); GN = ((40, 84, 52), (62, 122, 58), (92, 164, 66), (122, 192, 78), (160, 218, 100), (206, 240, 150))
for i in range(4):
    for S, P in ((BODY, OR), (LEAF, GN)):
        for x, y in S:
            c = z[i * 192 + x, y]
            if not c[3] or sum(c[:3]) < 170: continue
            l = (c[0] * 3 + c[1] * 5 + c[2] * 2) / 10; z[i * 192 + x, y] = (*P[0 if l < 110 else 1 if l < 150 else 2 if l < 180 else 3 if l < 200 else 4 if l < 225 else 5], 255)
f.save('art/mini/map/carrot_fake.png')
if __name__ == '__main__': b = Image.new('RGBA', o.size, (122, 170, 92, 255)); b.alpha_composite(o); b.resize((1536, 384), 0).save('/tmp/carrot.png')
