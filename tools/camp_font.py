"""야영지·도감 글꼴 다시 뽑기: camp.js, kr_stage.json, jangseung.json, kr.js(능력치 말)에 나오는 글자만 담는다.
화면 글을 새로 쓴 뒤에는 꼭 돌린다. 쓰는 법: python3 -B tools/camp_font.py"""
import subprocess
T = ''.join(sorted({c for f in ('base.js', 'head.html', 'camp.js', 'story.json', 'kr_stage.json', 'jangseung.json', 'jisin.json', 'yogoe.json', 'kr.js') for c in open(f).read() if c == ' ' or c.isprintable()}))
open('/tmp/camp_font.txt', 'w').write(T)
from fontTools.ttLib import TTCollection
for f, o in (('NotoSerifCJK-Bold', 'serif'), ('NotoSansCJK-Bold', 'sans')):
    p = f'/usr/share/fonts/opentype/noto/{f}.ttc'
    n = next(i for i, x in enumerate(TTCollection(p, lazy=True).fonts) if x['name'].getDebugName(1).endswith('CJK KR') and 'Mono' not in x['name'].getDebugName(1))
    subprocess.run(['pyftsubset', p, f'--font-number={n}', '--text-file=/tmp/camp_font.txt', '--flavor=woff2', '--layout-features=', f'--output-file=art/camp/{o}.woff2'], check=True)
# 도트 글꼴(둥근모꼴, 누구나 써도 되는 글꼴): 대화창
subprocess.run(['pyftsubset', 'art/font/DungGeunMo.ttf', '--text-file=/tmp/camp_font.txt', '--flavor=woff2', '--layout-features=', '--output-file=art/camp/dot.woff2'], check=True)
print(len(T), '자')
