"""맵 만들기 화면에서 복사한 글자(SGDMAP1 ...)를 게임 맵으로 넣는다.
쓰는 법: python3 -B tools/mymap.py 글자파일 → 그다음 WHPS(적 체력)를 자동 플레이로 다시 맞추고, wide.js의 GRIDV를 하나 올린다."""
import json, os, subprocess, sys
t = open(sys.argv[1], encoding='utf8').read(); t = t[t.index('SGDMAP1') + 7:].strip(); L, _ = json.JSONDecoder().raw_decode(t)
A = json.load(open('maps_wide.json')); HF = 'art/map_hand.json'; HAND = json.load(open(HF)) if os.path.exists(HF) else {}
N = dict(p='pink', d='deep', w='wood', b='bush0', c='bush1', r='rock0', B='bigtree', L='lantern', S='stump', H='logh', V='logv', f='flower', t='tall', e='petals', i='brh', j='brv', F='fall'); go = []
for q in L:
    n = f"1-{q['st']}"; m = A[n]; left = (14 if q['st'] == 4 else 7) * 32; o = q['obj']
    for k in ('size', 'road', 'end', 'pick', 'prop'): m[k] = q[k]
    for k in ('rock', 'hop', 'stone', 'road2', 'area', 'tile', 'foe', 'plot'):
        if q.get(k): m[k] = q[k]
        else: m.pop(k, None)
    m['spring'] = 1; m.pop('deco', None)  # 소품도 나무처럼 글자에 들어 있다
    m['hand'] = 1  # seats_wide.py 가 자리를 다시 고르지 않게
    HAND[n] = [[N[o[i]], int(o[i + 1:i + 3], 36) - left, int(o[i + 3:i + 5], 36) - 128] for i in range(0, len(o), 5)]; go.append(n)
json.dump(A, open('maps_wide.json', 'w'), ensure_ascii=False); json.dump(HAND, open(HF, 'w'), separators=(',', ':'))
subprocess.run([sys.executable, '-B', os.path.join(os.path.dirname(__file__), 'tilemap.py'), *go], check=True)
