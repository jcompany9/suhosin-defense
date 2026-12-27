"""적 그림을 지신 화풍으로 칠한다: 까만 테두리, 왼쪽 위 빛, 오른쪽 아래 촘촘한 그늘 (칠하는 법은 oedari_make.paint).
처음 돌릴 때 지금 그림을 art/src_foe/raw/<이름>/ 에 원본으로 남기고, 늘 그 원본에서 다시 칠한다 (여러 번 돌려도 같은 결과).
그림을 새로 뽑았으면 raw/<이름>을 지우고 돌린다. 크기와 기준점은 그대로라 frames.json은 안 바뀐다. 끝나면 python3 art/pack.py"""
import os,shutil,sys
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from oedari_make import paint
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
SETS=['42_0','43_0','44_0','45_0','45_1','48_0','49_0'] # 짚단, 빗자루, 북, 항아리(둘), 두억시니, 달걀귀신. 덩치(47)는 foe_repaint.py, 외다리(46)는 oedari_make.py
for n in SETS:
    src=f'art/frames/{n}/';raw=f'art/src_foe/raw/{n}/'
    if not os.path.isdir(raw):shutil.copytree(src,raw)
    for f in sorted(os.listdir(raw)):
        a=np.array(Image.open(raw+f).convert('RGBA'));a[...,3]=np.where(a[...,3]>120,255,0);a[a[...,3]==0]=0
        Image.fromarray(paint(a)).save(src+f)
    print(n,len(os.listdir(raw)),'장')
