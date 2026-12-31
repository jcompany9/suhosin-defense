"""춘화산 봄 타일과 오브젝트 (art/spring, 사용자가 뽑은 그림 21개). tilemap.py가 쓰는 이름으로 바꿔 준다.
시트는 32칸 4x4. 칸 번호 = 풀밭인 모서리의 합 (왼쪽 위 1, 오른쪽 위 2, 오른쪽 아래 4, 왼쪽 아래 8).
우리 번호 = 흙(물)인 모서리의 합 (왼쪽 위 1, 오른쪽 위 2, 왼쪽 아래 4, 오른쪽 아래 8)."""
import os
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'art', 'spring')
def png(n): return Image.open(os.path.join(D, n + '.png')).convert('RGBA')
def cell(sh, k): return sh.crop((k % 4 * 32, k // 4 * 32, k % 4 * 32 + 32, k // 4 * 32 + 32))
def key(d): return sum(v for b, v in ((1, 1), (2, 2), (8, 4), (4, 8)) if not d & b)  # 우리 번호 → 시트 번호
def trim(im): return im.crop(im.getbbox())
def load():
    S = {}; A, B, C = png('01_Grass_Dirt_A'), png('02_Grass_Dirt_B'), png('03_Grass_Dirt_C'); W, F = png('04_Grass_Stream'), png('05_Grass_Cliff')
    for v, sh in (('', A), ('b', B), ('c', C)):
        for d in range(1, 16): S[f'dirt{d:02d}{v}'] = cell(sh, key(d))
        # 위가 풀, 아래가 흙인 칸은 따로 받은 변형 16장까지 섞는다
    for d in range(1, 16): S[f'water{d:02d}'] = cell(W, key(d)); S[f'cliff{d:02d}'] = cell(F, key(d))
    for i, sh in enumerate((A, B, C, W)): S[f'grass{i}'] = cell(sh, 15)
    for n, f in dict(sd='07_Sotdae', dt='08_Stone_Cairn', bigtree='12_Ancient_Cherry', bush0='13_Bush', bush1='13_Bush', rock0='14_Mossy_Rocks', rock1='14_Mossy_Rocks', flower='15_Wildflowers', tall='16_Tall_Grass', petals='17_Petals', lantern='18_Stone_Lantern', logh='19_Log_EW', logv='20_Log_NS', stump='21_Stump', hill='06_Granite_Ledge', fall='11_Waterfall', brh='09_Bridge_EW', brv='10_Bridge_NS').items(): S[n] = trim(png(f))
    S['cliff15'] = S['grass0']; return S
