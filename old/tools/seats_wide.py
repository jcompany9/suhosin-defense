"""가로판 자리와 지형을 고른다 → maps_wide.json 의 pick, prop.
쓰는 법: python3 -B tools/seats_wide.py 다음에 python3 -B tools/tilemap.py
고르는 순서: 수호물 앞 → 언덕 → 꺾이는 곳 바깥(적을 왔던 길로 되미는 자리) → 입구 → 꺾이는 곳 안쪽 → 나머지는 길을 고르게 덮도록."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from tilemap import nodes, roads, T
# 안쪽 판 번호 → 자리 수, 지형 (hi 언덕, js 장승, sd 솟대, dt 돌탑). 새 지형은 한 판에 하나씩 처음 보여 준다
N = {1: 6, 2: 7, 3: 6, 4: 8, 5: 9, 6: 12, 7: 10, 8: 10, 9: 11, 10: 11, 11: 11, 12: 11, 13: 11, 14: 12, 15: 12, 16: 12, 17: 12, 18: 12, 19: 12, 20: 12, 21: 12}
K = {4: 'js', 5: 'js', 6: 'hi js sd', 7: 'hi js', 8: 'sd js', 9: 'sd js hi', 10: 'dt hi js', 11: 'dt js hi', 12: 'sd dt js', 13: 'sd hi js', 14: 'js dt sd', 15: 'sd hi js dt', 16: 'js sd hi dt',
     17: 'dt hi js', 18: 'hi sd js dt', 19: 'dt js sd', 20: 'sd js hi dt', 21: 'hi js sd dt'}
FIX = {6: [[2, 10], [1, 6], [5, 4], [8, 10], [9, 8], [13, 8], [18, 9], [16, 7], [11, 6], [12, 2], [17, 4]]}  # 1-5 (큰 맵 시험판 22x12, 2026-12-28): 바위까지 열두 자리


def main():
    A = json.load(open('maps_wide.json'))
    for st in range(1, 22):
        if A[f'1-{st}'].get('hand'): print(f'1-{st} 손으로 만든 맵: 그대로 둠'); continue
        m = A[f'1-{st}']; W, H = m['size']; road = m['road']; ex, ey = m.get('stone') or m['end']; R = roads(m)
        path = []
        for (a, b), (c, d) in zip(road, road[1:]):
            n = max(abs(c - a), abs(d - b)); path += [(a + (c - a) * k / n, b + (d - b) * k / n) for k in range(n)]
        path.append(tuple(road[-1])); L = len(path) - 1
        rocks = m.get('rock', []) if st == 6 else []
        def ok(i, j):
            x, y = i * T, j * T
            if not (1 <= i < W and 1 <= j < H) or (i, j) in R: return False
            if j == 1 or j == 2 and i < 6 or j > H - 2 or i > W - 2 and j > H - 3: return False  # 위쪽 글자·체력바, 아래 카드에 가리는 줄
            if m.get('statue') and abs(x - ex) < 60 and ey - 124 < y < ey + 40: return False
            if any(abs(x - a) < c + 10 and abs(y - b) < e + 6 for a, b, c, e in m.get('keep', [])): return False
            return not any(abs(x - a) < 60 and b - 40 < y < b + 38 for a, b in rocks)
        near = lambda i, j: min(max(abs(i - a), abs(j - b)) for a, b in R)
        C = [(i, j) for j in range(1, H) for i in range(1, W) if ok(i, j) and near(i, j) == 1]
        prog = lambda q: min(range(L + 1), key=lambda k: (math.hypot(path[k][0] - q[0], path[k][1] - q[1]), k)) / L
        pick = []; far = lambda q, d: all(math.hypot(q[0] - a, q[1] - b) >= d for a, b, *_ in pick) and all(math.hypot(q[0] - a / T, q[1] - b / T) >= d for a, b in rocks)
        kinds = K.get(st, '').split(); n = N[st]; back = []
        if st in FIX: pick = [list(q) for q in FIX[st]]; back = [[3, 2], [8, 10], [18, 9], [11, 6], [12, 2]]
        else:
            # 수호물 앞: 마지막 길에 붙은 칸 중 수호물에 가장 가까운 곳
            top = max(map(prog, C)); f = min((q for q in C if prog(q) > min(.8, top - .08)), key=lambda q: math.hypot(q[0] * T - ex, q[1] * T - ey)); pick.append(list(f)); front = list(f)
            # 꺾이는 곳 바깥: 들어온 방향으로 한 칸 더 간 칸
            B = []
            for (a, b), (c, d), (e, g) in zip(road, road[1:], road[2:]):
                if not (0 < c < W and 0 < d < H): continue
                s = lambda v: (v > 0) - (v < 0); u, v = s(c - a), s(d - b); w, z = s(e - c), s(g - d)
                B.append(((c + u, d + v), (c - u + w, d - v + z)))
            if 'hi' in kinds:  # 낮은 언덕: 옆 칸이 비어 있어야 놓인다. 길을 가장 많이 내려다보는 곳
                def free(i, j): return all(ok(a, b) for a, b in ((i, j), (i - 1, j), (i + 1, j), (i - 1, j + 1), (i, j + 1), (i + 1, j + 1))) and 2 <= i < W - 2 and 2 <= j < H - 2 and near(i, j) <= 2
                cov = lambda q: sum(math.hypot(p[0] - q[0], p[1] - q[1]) < 4.6 for p in path)
                Z = [(i, j) for j in range(2, H - 1) for i in range(2, W - 1) if free(i, j) and far((i, j), 1.9)]
                if Z: pick.append(list(max(Z, key=cov)) + ['high'])
                else: print(f'1-{st}: 언덕 놓을 데 없음')
            for q, _ in B:
                if q in C and far(q, 2) and len(pick) < 1 + round(n * .45): pick.append(list(q)); back.append(list(q))
            ins = next(k for k, (a, b) in enumerate(path) if 0 <= a <= W and 0 <= b <= H) / L  # 길이 화면에 들어오는 곳 (입구는 네 방향 다 된다)
            e = [q for q in C if prog(q) < ins + .15 and far(q, 2)]
            if e and len(pick) < n: pick.append(list(min(e, key=lambda q: abs(prog(q) - ins - 2 / L))))
            for _, q in B:
                if q in C and far(q, 2.2) and len(pick) < n - 1: pick.append(list(q))
            while len(pick) < n:  # 남은 자리: 아직 덜 덮인 길 옆
                cv = lambda p: sum(math.hypot(p[0] - q[0], p[1] - q[1]) < 3 for q in pick)
                Z = [q for q in C if far(q, 2.7)] or [q for q in C if far(q, 1.9)]
                if not Z: break
                pick.append(list(max(Z, key=lambda q: sum(1 / (1 + 2 * cv(p)) for p in path if math.hypot(p[0] - q[0], p[1] - q[1]) < 2.6))))
        # 장승·솟대·돌탑: 자리 바로 옆 빈 풀밭 칸에 세우고, 그 자리에 힘이 붙는다
        prop = []; taken = {(q[0], q[1]) for q in pick}; hs = {(q[0] + a, q[1] + b) for q in pick if len(q) > 2 for a in (-1, 0, 1) for b in (0, 1)}
        for k in [k for k in kinds if k != 'hi']:
            best = None
            for q in pick:
                if len(q) > 2: continue
                g = prog(q)
                if g > .93 and st != 4: continue  # 수호물 앞자리는 그 자체로 좋다
                for a, b in ((-1, 0), (1, 0), (1, -1), (-1, -1), (0, -1)):
                    c = (q[0] + a, q[1] + b)
                    if not ok(*c) or (c[0], c[1] - 1) in R or (c[0], c[1] - 1) in taken or c in taken or c in hs or any(math.hypot(c[0] - p[1], c[1] - p[2]) < 2.9 for p in prop): continue
                    v = {'js': 2 * (q in back) + (1 - abs(g - .35)), 'sd': 1.5 - 2 * abs(g - .5) + (q not in back), 'dt': 1.5 - 2 * abs(g - .7) + .8 * (q in back)}[k] - .1 * abs(b)
                    if best is None or v > best[0]: best = (v, q, c)
            if best: best[1].append(k); prop.append([k, *best[2]]); taken.add(best[2])
            else: print(f'1-{st}: {k} 놓을 데 없음')
        for k, a, b in prop:  # 바로 옆 칸에 앉는 자리는 모두 힘을 받는다
            for q in pick:
                if len(q) < 3 and max(abs(q[0] - a), abs(q[1] - b)) == 1: q.append(k)
        m['pick'] = pick; m['prop'] = prop; m.pop('big', None); m['size'] = [W, H]
        print(f'1-{st}', len(pick) + len(rocks), [q[2] for q in pick if len(q) > 2])
    F = lambda v: json.dumps(v, ensure_ascii=False)
    open('maps_wide.json', 'w').write('{\n' + ',\n'.join(f' "{n}": {{' + ',\n  '.join(f'"{k}": {F(v)}' for k, v in m.items()) + '}' for n, m in A.items()) + '\n}\n')


if __name__ == '__main__': main()
