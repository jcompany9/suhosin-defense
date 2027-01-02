"""데이터 파일 줄 맞추기: 사람이 읽기 좋게 한 줄에 한 가지씩, 짧은 묶음은 한 줄로. 값은 안 바꾼다.
쓰는 법: python3 -B tools/tidy_json.py [파일...]  (안 적으면 jisin.json yogoe.json kr_stage.json)"""
import json, sys
J = lambda v: json.dumps(v, ensure_ascii=False, separators=(', ', ': '))
def out(v, d=0, top=0):
    s = J(v)
    if not isinstance(v, (dict, list)) or not v or len(s) + d < 150 and not top: return s
    p, e = ' ' * (d + 1), ' ' * d
    if isinstance(v, dict): return '{\n' + ',\n'.join(f'{p}{J(k)}: {out(x, d + 1)}' for k, x in v.items()) + '\n' + e + '}'
    return '[\n' + ',\n'.join(p + out(x, d + 1) for x in v) + '\n' + e + ']'
if __name__ == '__main__':
    for f in sys.argv[1:] or ['jisin.json', 'yogoe.json', 'kr_stage.json']:
        v = json.load(open(f)); t = out(v, 0, 1) + '\n'; assert json.loads(t) == v; open(f, 'w').write(t)
