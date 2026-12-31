"""장면 만들기 화면에서 복사한 글자(SGDSCENE1 ...)를 scenes.json 에 넣는다. 빈 장면은 지운다.
쓰는 법: python3 -B tools/myscene.py 글자파일 → 빌드"""
import json, sys
t = open(sys.argv[1], encoding='utf8').read(); t = t[t.index('SGDSCENE1') + 9:].strip(); N, _ = json.JSONDecoder().raw_decode(t)
A = json.load(open('scenes.json'))
OK = {'put', 'move', 'face', 'act', 'out', 'mark', 'cam', 'dark', 'shake', 'flash', 'snd', 'wait', 'talk', 'tut', 'title', 'light'}
for k, L in N.items():
    st, tr = k.split('|'); assert 1 <= int(st) <= 21 and all(s['a'] in OK for s in L), k
    if L: A[k] = L
    else: A.pop(k, None)
    print(k, len(L))
open('scenes.json', 'w').write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in sorted(A.items(), key=lambda q: (int(q[0].split("|")[0]), q[0]))) + '\n}\n')
