"""에셋 묶음: 게임이 쓰는 그림(mini.json 묶음)을 동작별 시트로 다시 뽑는다. python3 -B tools/assets.py 나갈폴더
한 동작 = 칸 크기와 기준점(발)이 같은 시트 한 장 + 미리보기 gif. 설명서와 알집은 tools/assets_doc.py"""
import json, os, re, sys, shutil, html
from PIL import Image
O = sys.argv[1]; M = json.load(open('mini.json'))['f']; A = Image.open('hub/mini.png').convert('RGBA'); T = lambda a: json.load(open(f'art/mini/{a}/time.json'))
rb, tg, ox, dg, jn, sn, hs, sh, yu = map(T, ('myo', 'tiger', 'ox', 'dog', 'jin', 'snake', 'horse', 'sheep', 'rooster')); C = []
def an(d, f, t, p, ms=50, loop=0, note='', keys=None): C.append(dict(d=d, f=f, t=t, p=p, ms=ms, loop=loop, note=note, keys=keys))
H = '01_jisin/'
def hero(d, k, idle, walk, atk, skl): 
    an(H + d, 'idle', '대기', k + '_idle', idle, 1); an(H + d, 'walk', '걷기', k + ('_walk' if k == 'hs' else '_run'), walk, 1)
    for a in atk + skl: an(H + d, *a)
hero('01_chuk_ox', 'ox', ox['idle'], 70, [('attack', '귀골봉 휘두르기 (기본 공격)', 'ox_atk', ox['attack'])], [('skill', '모루 강타 (스킬)', 'ox_sk', ox['skill']), ('fx_anvil', '날아가는 모루', 'anv', 40, 0, '가운데 기준. 돌면서 날아간다'), ('fx_buff_up', '힘 오름 화살표', 'bup', 60, 1), ('fx_buff_flash', '힘 오름 반짝', 'bfl', 60), ('fx_buff_spark', '오르는 반짝이', 'bsp', 50)])
hero('02_in_tiger', 'tg', tg['idle'], 70, [('attack', '올려치기 → 내려찍기 (기본 공격)', 'tg_whip', tg['whip'], 0, '두 번 때린다')], [('skill', '도약베기 (스킬)', 'tg_sky', tg['sky'], 0, '뛰는 높이와 거리는 게임에서 따로 움직인다'), ('skill_afterimage', '도약 잔상용 몸', 'tg_man', 50, 0, '칼 없이 몸만')])
hero('03_myo_rabbit', 'rb', 111, 70, [('attack', '쇠뇌 두 발 (기본 공격)', 'rb_shoot', rb['shoot'], 0, '0.37초와 0.79초에 한 발씩')], [('skill_ready', '스킬 준비', 'rb_cast', ox['cast']), ('skill', '광란의 윤무 (스킬)', 'rb_whirl', rb['whirl']), ('fx_whirl_bolt', '윤무 화살 (방향마다)', 'wb', 60, 0, '57장이 서로 다른 방향의 화살이다. 돌리지 말고 맞는 방향을 골라 쓴다'), ('fx_bolt', '쇠뇌 화살', 'bolt', 100, 0, '이건 돌려 쓴다')])
hero('04_jin_dragon', 'jn', jn['idle'], 70, [('attack', '전기 기타 후려치기 (기본 공격)', 'jn_atk', jn['attack'], 0, '0.9초에 닿는다')], [('skill', '뇌명 솔로 (스킬)', 'jn_solo', jn['skill']), ('fx_shock', '감전', 'jk', jn['shock'], 1), ('fx_link', '이어지는 전류', 'jl', 50, 1, '왼쪽 끝이 기준점'), ('fx_strike', '벼락이 땅에 닿는 불꽃', 'jh', 45, 0, '벼락 줄기는 게임이 그때그때 그린다')])
hero('05_sa_snake', 'sn', sn['idle'], 70, [('attack', '삼지창 찌르기 (기본 공격)', 'sn_atk', sn['attack'], 0, '0.56초에 닿는다')], [('skill', '사안개방 (스킬)', 'sn_gz', sn['skill'], 0, '1.60초에 눈이 번쩍인다'), ('fx_poison', '독방울', 'po', 50), ('fx_dust', '돌로 굳을 때 먼지', 'du', 50), ('fx_break', '돌 깨짐', 'brk', 50)])
hero('06_o_horse', 'hs', hs['idle'], 70, [('attack', '월도 횡베기 (기본 공격)', 'hs_atk', hs['attack'], 0, '0.6초에 닿는다')], [(f'skill_{a}', f'귀월일섬 {b} (스킬)', f'hs_{c}', hs['skill'], 0, '돌진 120칸이 그림 안에 들어 있다. 0.90초 돌진, 1.28초에 한꺼번에 베인다') for a, b, c in (('side', '옆', 'r'), ('up', '위', 'u'), ('down', '아래', 'd'))] + [('fx_hit', '베인 자국', 'oh', hs['hit'], 0, '맞은 적 몸 가운데')])
hero('07_mi_sheep', 'sh', sh['idle'], 40, [('attack', '쌍검 회전 베기 (기본 공격)', 'sh_atk', sh['attack'], 0, '0.47초에 닿는다')], [('skill', '무음참 (스킬)', 'sh_si', sh['skill'], 0, '중간에 사라져서 빈 장이 있다. 2.08초에 방울 소리와 함께 베인다')] + [(f'fx_mark_{j}', f'검선 표식 {j}', f'mk{j}_', 40) for j in range(1, 7)] + [(f'fx_hit_{j}', f'검선이 터지는 순간 {j}', f'mh{j}_', 40) for j in range(1, 7)])
hero('08_yu_rooster', 'yu', yu['idle'], 40, [('attack', '불티 부채질 (기본 공격)', 'yu_atk', yu['attack'], 0, '0.71초에 불티가 나간다')], [('skill', '파효 (스킬)', 'yu_ya', yu['skill'], 0, '1.02초부터 0.4초마다 둘레를 태운다'), ('fx_ember', '날아가는 불티', 'ye', 30), ('fx_burn', '몸에 붙은 불', 'yb', 60, 1), ('fx_meteor', '작은 운석', 'ym', 50, 0, '8번 장에서 땅에 닿는다'), ('fx_meteor_big', '큰 운석', 'yl', 50, 0, '8번 장에서 땅에 닿는다'), ('fx_shard', '도는 파편', 'yd', 50, 1)] + [(f'fx_pop_{j + 1}', f'파편 터짐 {j + 1}', 'yp', 50, 0, '', list(range(j * 7, j * 7 + 7))) for j in range(3)])
hero('09_sul_dog', 'dg', dg['idle'], 70, [('attack', '기관총 (기본 공격)', 'dg_atk', dg['attack'])], [('skill', '귀안개방 (스킬)', 'dg_awk', dg['awk'], 0, '총알 21발. 총알 줄기는 게임이 그린다')])
an(H + '00_weapon', 'planted', '쓰러진 자리에 꽂히는 무기', None, 700, 1, '차례: 축 인 묘 진 사 오 미 유 술', [f'fall_{k}' for k in ('ox', 'tg', 'rb', 'jn', 'sn', 'hs', 'sh', 'yu', 'dg')])
E_ = '02_enemy/'
for d, k in (('01_straw', 's'), ('02_wisp_blue', 'w'), ('03_wisp_red', 'f'), ('04_one_leg', 'o'), ('05_gate', 'g'), ('06_broom', 't'), ('07_onggi', 'h'), ('08_egg', 'e')):
    an(E_ + d, 'walk', '이동', k + '_m', 50, 1); an(E_ + d, 'attack', '공격', k + '_a'); an(E_ + d, 'death', '쓰러짐', k + '_k')
    if k in 'wf': an(E_ + d, 'hit', '맞음', k + '_x'); an(E_ + d, 'spawn', '등장', k + '_b', 50, 0, '항아리에서 나올 때')
    if k == 'h': an(E_ + d, 'fx_fireball', '던지는 불덩이', 'fball'); an(E_ + d, 'fx_fireball_hit', '불덩이 터짐', 'fballx')
    if k == 'e': an(E_ + d, 'fx_egg', '던지는 달걀', 'egg'); an(E_ + d, 'fx_egg_hit', '달걀 깨짐', 'eggx')
z = E_ + '09_tooth'
for a in (('run', '달리기', 'z_m', 50, 1), ('bite', '깨물기', 'z_a'), ('fly', '날아가기', 'z_v', 50, 1, '가운데 기준'), ('land', '떨어짐', 'z_l'), ('death', '쓰러짐', 'z_k')): an(z, *a)
B = '03_boss/'
b = B + '01_giant'
for a in (('idle', '대기', 'b_i', 100, 1), ('walk', '걷기', 'b_m', 50, 1), ('attack', '공격', 'b_a'), ('punch', '긴팔 치기', 'b_p'), ('summon', '이빨 털기 (부하 부르기)', 'b_u', 100), ('death', '쓰러짐', 'b_k')): an(b, *a)
b = B + '02_smith'
for a in (('walk', '걷기', 'y_m', 50, 1), ('attack', '망치 공격', 'y_a'), ('skill', '모루 파쇄', 'y_u'), ('skill_anvil', '모루 파쇄: 나는 모루', 'y_v', 50, 0, 'skill과 같은 기준점에 겹쳐 그린다'), ('death', '쓰러짐', 'y_k'), ('fx_flame', '불기둥', 'fg'), ('fx_spark', '불티', 'fr', 50, 1), ('fx_arrow', '세진 적 표시', 'fi', 50, 1)) + tuple((f'fx_shard_{j + 1}', f'쇳조각 {j + 1}', f'sd{j}_', 50, 1) for j in range(4)): an(b, *a)
b = B + '03_dueok'
for a in (('idle', '대기', 'q_i', 100, 1), ('walk', '걷기', 'q_m', 50, 1), ('attack', '내려치기', 'q_a'), ('death', '쓰러짐', 'q_k')): an(b, *a)
b = B + '04_elder'
for a in (('idle', '대기', 'n_i', 100, 1), ('walk', '걷기', 'n_m', 50, 1), ('attack', '지팡이 공격', 'n_a'), ('skill', '산울림 포효', 'n_u', 100), ('death', '쓰러짐', 'n_k'), ('fx_root', '솟는 뿌리', 'er'), ('fx_crack', '땅 금', 'ec', 50, 0, '왼쪽 끝이 기준점'), ('fx_stun', '기절 별', 'st', 50, 1)): an(b, *a)
JS = json.load(open('jangseung.json'))['totems']; TD = {}
for i, t in enumerate(JS):
    d = f"04_jangseung/{i + 1:02d}_{ {'ch': 'cheonha', 'ji': 'jiha', 'ro': 'root', 'gr': 'grandpa', 'bs': 'stone', 'mb': 'maw', 'bm': 'fire', 'ms': 'shaman'}[t['id']]}"; TD[d] = t
    for l in (1, 2, 3):
        if f"{t['id']}{l}_0" in M: an(d, f'lv{l}_idle', f'{l}단계 대기', f"{t['id']}{l}_", 120, 1, '', list(range(8))); an(d, f'lv{l}_attack', f'{l}단계 공격', f"{t['id']}{l}_", 60, 0, '', list(range(8, 20)))
an('04_jangseung/00_soldier', 'soldier', '나무 병사', None, 200, 1, '단계마다 6장(걷기 4, 찌르기 2), 1·2·3단계 순서', [f'man{l}_{p}' for l in range(3) for p in range(6)])
an('05_map', 'carrot_statue', '돌당근 (지키는 것)', 'stone', 800, 1, '성한 것 → 많이 부서진 것'); an('05_map', 'tower_spot', '장승 터', 'plot', 800, 1)
NAME = {'01_jisin/00_weapon': '꽂히는 무기', '01_jisin/01_chuk_ox': '축 (소)', '01_jisin/02_in_tiger': '인 (호랑이)', '01_jisin/03_myo_rabbit': '묘 (토끼)', '01_jisin/04_jin_dragon': '진 (용)', '01_jisin/05_sa_snake': '사 (뱀)', '01_jisin/06_o_horse': '오 (말)', '01_jisin/07_mi_sheep': '미 (양)', '01_jisin/08_yu_rooster': '유 (닭)', '01_jisin/09_sul_dog': '술 (개)',
 '02_enemy/01_straw': '짚단귀신', '02_enemy/02_wisp_blue': '도깨비불', '02_enemy/03_wisp_red': '빨간 도깨비불', '02_enemy/04_one_leg': '외다리 도깨비', '02_enemy/05_gate': '문짝귀신', '02_enemy/06_broom': '빗자루귀신', '02_enemy/07_onggi': '도깨비불 항아리', '02_enemy/08_egg': '달걀귀신', '02_enemy/09_tooth': '덧니깨비 (덩치의 부하)',
 '03_boss/01_giant': '덩치', '03_boss/02_smith': '대장장이 도깨비', '03_boss/03_dueok': '두억시니', '03_boss/04_elder': '장로 도깨비', '04_jangseung/00_soldier': '나무 병사', '05_map': '맵'}
DESC = {'01_jisin/01_chuk_ox': '방망이를 든 소. 가장 튼튼하다. 앞의 적을 여섯까지 내리쳐 기절시키고, 모루를 두들겨 힘을 키운다.', '01_jisin/02_in_tiger': '큰 칼을 어깨에 멘 호랑이. 길을 막고 셋까지 벤다. 멀리 뛰어가 둘레를 내려찍는다.', '01_jisin/03_myo_rabbit': '도깨비 탈을 쓴 쇠뇌 토끼. 멀리서 쏘고, 뛰어다니며 사방으로 난사한다. 아직 예전 크기 그림이라 다른 지신과 비율이 조금 다르다.', '01_jisin/04_jin_dragon': '전기 기타를 든 용. 번개가 옆의 적에게 번지고, 맵 전체에 벼락을 떨어뜨린다.', '01_jisin/05_sa_snake': '삼지창 무사. 셋까지 꿰어 독을 묻히고, 눈빛으로 앞의 적을 돌로 굳힌다.', '01_jisin/06_o_horse': '월도를 든 저승 무사. 발이 가장 빠르다. 해골 군마와 함께 한 줄을 꿰뚫는다.', '01_jisin/07_mi_sheep': '쌍검과 방울을 든 검객. 제자리에서 돌며 베고, 사라져서 여섯을 한꺼번에 벤다.', '01_jisin/08_yu_rooster': '불을 다루는 무당. 부채로 불티를 뿌리고, 포효하며 운석을 부른다.', '01_jisin/09_sul_dog': '빨간 머리띠를 한 푸들 기관총수. 멀리서 빠르게 쏘고, 부채꼴로 총알을 쏟아붓는다.', '01_jisin/00_weapon': '지신이 쓰러지면 도트로 흩어지고 그 자리에 무기가 꽂힌다.',
 '02_enemy/01_straw': '가장 흔한 적.', '02_enemy/02_wisp_blue': '떠서 다녀 길을 막는 지신에게 안 걸린다. 당근에 붙으면 때릴 수 있다.', '02_enemy/03_wisp_red': '빠르게 떼로 몰려온다.', '02_enemy/04_one_leg': '뛰어서 막는 지신을 넘어간다.', '02_enemy/05_gate': '문짝처럼 단단하다.', '02_enemy/06_broom': '긴 빗자루로 조금 멀리서 때린다.', '02_enemy/07_onggi': '불덩이를 던지고, 깨지면 도깨비불이 나온다.', '02_enemy/08_egg': '멀리서 달걀을 던진다.', '02_enemy/09_tooth': '덩치가 이빨을 털면 날아와 달려든다.',
 '03_boss/01_giant': '1-5 보스. 긴팔로 치고 이빨을 털어 부하를 부른다.', '03_boss/02_smith': '1-10 보스. 모루를 깨 쇳조각을 뿌려 다른 적을 세게 만든다.', '03_boss/03_dueok': '주먹으로 땅을 내리쳐 지신을 기절시킨다. 아직 정식 판에는 안 나온다.', '03_boss/04_elder': '지팡이로 뿌리를 솟게 하고 포효한다. 아직 정식 판에는 안 나온다. 쓰러지는 그림은 예전 것이다.', '04_jangseung/00_soldier': '뿌리장승이 부르는 병사. 임시 그림이라 정식 그림이 오면 바꾼다.', '05_map': '지키는 돌당근과 장승 터. 맵 그림 열 장과 꾸밈 조각은 같은 폴더에 있다.'}
for d, t in TD.items(): NAME[d] = t['name']; DESC[d] = f"{t['abilityName']}. {t['description']} 놓기 좋은 곳: {t['placement']}."
OUT = []; BG = (122, 170, 92)
def frames(c):
    if c['p'] is None: K = c['keys']
    elif c['keys'] is not None: K = [f"{c['p']}{i}" for i in c['keys']]
    elif c['p'] in M: K = [c['p']]
    else: g = re.compile(re.escape(c['p']) + r'(\d+)'); K = sorted((k for k in M if g.fullmatch(k)), key=lambda k: int(g.fullmatch(k)[1]))
    assert K and all(k in M for k in K), c
    R = [];
    for k in K: x, y, w, h, ax, ay = M[k]; R.append((A.crop((x, y, x + w, y + h)), ax, ay))
    return K, R
for c in C:
    K, R = frames(c); l = max(a for _, a, _ in R); t = max(a for *_, a in R); r = max(i.width - a for i, a, _ in R); b = max(i.height - a for i, _, a in R); l, t, r, b = max(l, 1), max(t, 1), max(r, 1), max(b, 1)
    ev = lambda v: (v + 9) // 8 * 8; L, Tp = ev(l), ev(t); W, Hh = L + ev(r), Tp + ev(b); n = len(R); cols = min(8, n); rows = (n + cols - 1) // cols
    s = Image.new('RGBA', (W * cols, Hh * rows)); cells = []
    for i, (im, ax, ay) in enumerate(R): q = Image.new('RGBA', (W, Hh)); q.paste(im, (L - ax, Tp - ay)); cells.append(q); s.paste(q, (i % cols * W, i // cols * Hh))
    ms = c['ms'] if isinstance(c['ms'], list) else [c['ms']] * n; assert len(ms) == n, (c, n, len(ms))
    d = f"{O}/{c['d']}"; os.makedirs(d + '/preview', exist_ok=True); s.save(f"{d}/{c['f']}.png", optimize=True)
    z = max(1, min(4, 420 // max(W, Hh))); st = 2 if n > 60 else 1; F = []
    for q in cells[::st]: v = Image.new('RGB', (W, Hh), BG); v.paste(q, (0, 0), q); F.append(v.resize((W * z, Hh * z), 0))
    N = Image.new('RGB', (W * cols, Hh * rows), BG); N.paste(s, (0, 0), s); pal = N.quantize(255, kmeans=1); G = [f.quantize(palette=pal, dither=0) for f in F]
    D = [sum(ms[i:i + st]) for i in range(0, n, st)]; D = [max(20, x) for x in D]; D[-1] += 0 if c['loop'] else 500
    G[0].save(f"{d}/preview/{c['f']}.gif", save_all=True, append_images=G[1:], duration=D, loop=0, disposal=1)
    OUT.append(dict(folder=c['d'], owner=NAME[c['d']], file=f"{c['f']}.png", preview=f"preview/{c['f']}.gif", title=c['t'], cell=[W, Hh], pivot=[L, Tp], columns=cols, rows=rows, frames=n, frameMs=ms if len(set(ms)) > 1 else ms[0], totalMs=sum(ms), loop=bool(c['loop']), note=c['note']))
json.dump(OUT, open('/tmp/w/assets_out.json', 'w'), ensure_ascii=False); json.dump(dict(NAME=NAME, DESC=DESC), open('/tmp/w/assets_name.json', 'w'), ensure_ascii=False); print(len(OUT), '시트', sum(o['frames'] for o in OUT), '장')
