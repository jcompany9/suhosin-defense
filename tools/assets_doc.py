# 에셋 묶음 마무리: 빛 부채, 맵 그림, 원본, 설명서(README.md, index.html, assets.json)를 붙이고 알집으로 만든다
# 쓰는 법: python3 -B tools/assets.py 폴더  →  python3 -B tools/assets_doc.py 폴더
import json,os,shutil,sys,html,zipfile
from PIL import Image
O=sys.argv[1].rstrip('/');L=json.load(open('/tmp/w/assets_out.json'));M=json.load(open('/tmp/w/assets_name.json'));NAME,DESC=M['NAME'],M['DESC']
# 1. 빛 부채 (게임에서는 코드로 그리는 것을 그림으로 뽑아 둔 것)
d='01_jisin/05_sa_snake';shutil.copy('art/mini/snake/gaze_fan.png',f'{O}/{d}/fx_gaze_fan.png');im=Image.open(f'{O}/{d}/fx_gaze_fan.png').convert('RGBA');G=[]
for i in range(24):
    b=Image.new('RGBA',(352,432),(122,170,92,255));q=im.crop((i%8*176,i//8*216,i%8*176+176,i//8*216+216)).resize((352,432),0);b.alpha_composite(q);G.append(b.convert('RGB').quantize(64,dither=0))
os.makedirs(f'{O}/{d}/preview',exist_ok=True);G[0].save(f'{O}/{d}/preview/fx_gaze_fan.gif',save_all=True,append_images=G[1:],duration=70,loop=0)
at=[i for i,x in enumerate(L) if x['folder']==d and x['file']=='skill.png'][0]
L.insert(at+1,dict(folder=d,owner=NAME[d],file='fx_gaze_fan.png',preview='preview/fx_gaze_fan.gif',title='사안개방 빛 부채',cell=[176,216],pivot=[24,120],columns=8,rows=3,frames=24,frameMs=67,totalMs=1600,loop=False,note='스킬 그림 1.60초부터 겹쳐 그린다. 오른쪽을 볼 때 모습이고, 왼쪽은 뒤집어 쓴다. 게임에서는 코드로 그린다'))
# 2. 맵 그림과 조각
P=['pink1','pink2','pink3','young','green','pine','bush','bushf','rock','rocks','stump','log','lamp','pagoda','fence','plot','stone0','stone1','stone2','stone3']
PK=['분홍 꽃나무 1','분홍 꽃나무 2','분홍 꽃나무 3','어린 나무','푸른 나무','소나무','덤불','꽃 덤불','바위','돌무더기','그루터기','통나무','등불','돌탑','울타리','텃밭','돌당근 (성한 것)','돌당근 (조금 부서짐)','돌당근 (많이 부서짐)','돌당근 (거의 무너짐)']
def key(im,c):
    im=im.convert('RGBA');im.putdata([(0,0,0,0) if p[:3]==c or p[3]==0 else p for p in im.get_flattened_data()]);return im
for s in('maps','objects','ground'):os.makedirs(f'{O}/05_map/{s}',exist_ok=True)
for i in range(1,11):Image.open(f'hub/kr_1_{i}.webp').convert('RGB').save(f'{O}/05_map/maps/map_1_{i:02d}.png')
S=Image.open('art/mini/map/objects.png').convert('RGBA');S=key(S,S.getpixel((0,0))[:3]);c=S.width//64
for i,n in enumerate(P):S.crop((i%c*64,i//c*64,i%c*64+64,i//c*64+64)).save(f'{O}/05_map/objects/{i+1:02d}_{n}.png')
S.save(f'{O}/05_map/objects/all.png')
S=key(Image.open('art/mini/map/ground.png'),(255,0,255));c=S.width//32;k=0
for i in range(c*(S.height//32)):
    q=S.crop((i%c*32,i//c*32,i%c*32+32,i//c*32+32))
    if q.getbbox():k+=1;q.save(f'{O}/05_map/ground/{k:02d}.png')
S.save(f'{O}/05_map/ground/all.png')
# 3. 받은 원본 시트
shutil.copytree('art/mini',f'{O}/90_original',dirs_exist_ok=True,ignore=shutil.ignore_patterns('gaze_fan.png'))
json.dump(dict(game='수호신 디펜스',pack='2026-12-31',sheets=L,folders=NAME,about=DESC),open(f'{O}/assets.json','w'),ensure_ascii=False,indent=1)
# 4. 설명서
TOP=[('01_jisin','지신'),('02_enemy','적'),('03_boss','보스'),('04_jangseung','장승'),('05_map','맵')]
n=sum(x['frames'] for x in L)
HOW=[('시트','그림 한 장에 움직임이 칸칸이 들어 있다. 왼쪽 위에서 오른쪽으로, 다음 줄로 내려가며 읽는다. 바탕은 투명이다.'),
('칸 크기','한 장면의 가로×세로 점 수. 시트마다 다르고, 한 시트 안에서는 모두 같다.'),
('기준점','칸 왼쪽 위에서 잰 자리. 캐릭터는 두 발 사이 바닥이다. 여러 움직임을 이 점에 맞춰 놓으면 자리가 안 튄다.'),
('한 장 시간','한 장을 보여 주는 시간. "장마다 다름"인 시트는 assets.json의 frameMs에 한 장씩 적혀 있다 (1000이 1초).'),
('방향','모두 오른쪽을 본다. 왼쪽은 좌우로 뒤집는다. 스킬에 위·아래가 따로 있으면 이름에 적혀 있다.'),
('크기','원래 점 크기 그대로다. 키울 때는 2배, 3배처럼 딱 떨어지게, 흐리기를 끄고 키운다.')]
CARE=['벼락 줄기, 총알 줄기, 운석 그림자, 발밑 파란·빨간 원은 게임이 코드로 그려서 그림 파일이 없다.',
'묘(토끼)는 아직 예전 크기 그림이다.','나무 병사는 임시 그림이다.','천하·지하·뿌리·할아버지 장승은 1단계 그림만 있다.',
'두억시니와 장로는 새 1-1~1-10 판에는 아직 안 나온다.','장로가 쓰러지는 그림은 예전 것이다.',
'90_original은 처음 받은 시트 그대로다. 지금 안 쓰는 달리기·점프와 둥근 효과도 섞여 있으니, 게임에 쓸 때는 앞 폴더의 그림을 쓴다.']
sec=lambda ms:f'{ms/1000:.2f}초'
one=lambda x:'장마다 다름' if isinstance(x['frameMs'],list) else f"{x['frameMs']/1000:.3f}초"
r=['# 수호신 디펜스 그림 에셋','',f'2026-12-31 기준. 움직임 시트 {len(L)}개, 그림 {n}장, 맵 10장, 꾸밈 조각 {len(P)}개, 바닥 조각 {k}개.','','`index.html`을 열면 움직이는 모습을 보며 고를 수 있다. 같은 내용을 프로그램에서 읽으려면 `assets.json`을 쓴다.','','## 읽는 법','']+[f'- **{a}**: {b}' for a,b in HOW]+['','## 알아둘 것','']+[f'- {x}' for x in CARE]
H=[]
for t,tn in TOP:
    r+=['',f'## {tn} (`{t}`)'];H.append(f'<h2 id="{t}">{tn}</h2>')
    for f in sorted({x['folder'] for x in L if x['folder'].split('/')[0]==t}):
        X=[x for x in L if x['folder']==f];r+=['',f'### {NAME[f]} (`{f}`)','',DESC.get(f,''),'','| 파일 | 무엇 | 칸 | 기준점 | 장 수 | 한 장 | 전체 | 반복 | 메모 |','|---|---|---|---|---|---|---|---|---|']
        H.append(f'<section><h3>{NAME[f]}</h3><p>{html.escape(DESC.get(f,""))}</p><p class="p">{f}</p><div class="g">')
        for x in X:
            m=x['note'] or '';a='{}×{}'.format(*x['cell']);p='{}, {}'.format(*x['pivot'])
            r.append(f"| {x['file']} | {x['title']} | {a} | {p} | {x['frames']} | {one(x)} | {sec(x['totalMs'])} | {'예' if x['loop'] else '아니오'} | {m} |")
            H.append(f'<figure><a href="{f}/{x["file"]}"><img loading="lazy" src="{f}/{x["preview"]}" alt="{x["title"]}"></a><figcaption><b>{x["title"]}</b><code>{x["file"]}</code><span>칸 {a} · 기준점 {p}<br>{x["frames"]}장 · {sec(x["totalMs"])}{" · 반복" if x["loop"] else ""}</span>{"<em>"+html.escape(m)+"</em>" if m else ""}</figcaption></figure>')
        H.append('</div></section>')
r+=['','### 맵 그림과 조각','','- `05_map/maps/map_1_01.png` ~ `map_1_10.png`: 1-1부터 1-10까지 맵 (1320×763)','- `05_map/objects/`: 꾸밈 조각, 64×64, 투명 바탕','- `05_map/ground/`: 바닥 조각, 32×32','','| 파일 | 무엇 |','|---|---|']+[f'| {i+1:02d}_{a}.png | {b} |' for i,(a,b) in enumerate(zip(P,PK))]
H.append('<section><h3>맵 열 장</h3><div class="g m">'+''.join(f'<figure><a href="05_map/maps/map_1_{i:02d}.png"><img loading="lazy" src="05_map/maps/map_1_{i:02d}.png" alt="1-{i} 맵"></a><figcaption><b>1-{i}</b></figcaption></figure>' for i in range(1,11))+'</div></section><section><h3>꾸밈 조각</h3><div class="g s">'+''.join(f'<figure><img loading="lazy" src="05_map/objects/{i+1:02d}_{a}.png" alt="{b}"><figcaption><b>{b}</b><code>{i+1:02d}_{a}.png</code></figcaption></figure>' for i,(a,b) in enumerate(zip(P,PK)))+'</div></section><section><h3>바닥 조각</h3><img class="all" src="05_map/ground/all.png" alt="바닥 조각 모음"></section>')
open(f'{O}/README.md','w').write('\n'.join(r)+'\n')
CSS='''body{margin:0;background:#1d211b;color:#eee8d8;font:15px/1.6 system-ui,"Malgun Gothic",sans-serif}main{max-width:1200px;margin:auto;padding:24px 16px 80px}h1{margin:0 0 4px;font-size:26px}nav{position:sticky;top:0;background:#1d211b;padding:10px 0;display:flex;gap:16px;flex-wrap:wrap;border-bottom:1px solid #454c3f;z-index:1}a{color:#f0c36a}h2{margin:40px 0 8px;font-size:22px;color:#f0c36a;scroll-margin-top:52px}h3{margin:24px 0 2px;font-size:18px}p{margin:2px 0;max-width:70ch}.p,code,span{color:#aeb4a2;font-size:13px}code{display:block;font-family:monospace}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-top:10px}.m{grid-template-columns:repeat(auto-fill,minmax(300px,1fr))}.s{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}figure{margin:0;background:#2a2f27;border-radius:6px;overflow:hidden}figure img{display:block;width:100%;height:170px;object-fit:contain;background:#7aaa5c;image-rendering:pixelated}.m img{height:auto}.s img{height:128px;object-fit:none;zoom:1}figcaption{padding:8px 10px 10px}em{display:block;font-style:normal;font-size:13px;margin-top:4px}.all{max-width:100%;width:640px;background:#7aaa5c;image-rendering:pixelated}li{max-width:75ch}'''
open(f'{O}/index.html','w').write(f'<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>수호신 디펜스 그림 에셋</title><style>{CSS}</style><main><h1>수호신 디펜스 그림 에셋</h1><p>움직임 시트 {len(L)}개, 그림 {n}장. 그림을 누르면 시트 원본이 열린다.</p><nav>'+''.join(f'<a href="#{a}">{b}</a>' for a,b in TOP)+'</nav><h2>읽는 법</h2><ul>'+''.join(f'<li><b>{a}</b> {b}</li>' for a,b in HOW)+'</ul><h2>알아둘 것</h2><ul>'+''.join(f'<li>{x}</li>' for x in CARE)+'</ul>'+''.join(H)+'</main></html>')
Z=O+'.zip'
if os.path.exists(Z):os.remove(Z)
with zipfile.ZipFile(Z,'w',zipfile.ZIP_DEFLATED) as z:
    for a,_,fs in sorted(os.walk(O)):
        for f in sorted(fs):z.write(os.path.join(a,f),os.path.relpath(os.path.join(a,f),os.path.dirname(O)))
print(len(L),'시트',n,'장, 바닥',k,'조각',os.path.getsize(Z)//1024,'KB')
