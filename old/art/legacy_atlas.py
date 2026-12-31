# 2D 그림판: 장수를 줄이고, 밝기를 단계로 끊고, 검은 테두리를 두른다
import numpy as np,json,os
from PIL import Image
W,H,OX,OY=176,124,74,106;C='/home/claude/cells/'
Z=[4,5,0,1,2,6,7,8,9,10,11,12]
PK={4:[9,13,23],5:[6,12,19],0:[6,12,16],1:[10,13,20],2:[10,13,22],6:[10,13,22],7:[6,11,17],8:[9,13,22],9:[5,12,17],10:[9,13,22],11:[7,11,20],12:[6,12,18]}
SM=[2,4,6,8,10,12,14,18,22];ID=[0,4,8,12]
jobs=[];EN={f'{w}_0' for w in [3]+list(range(13,21))}
for p in('','t0_','t2_'):
    for w in Z:jobs+=[(f'{p}{w}_0',f'{p}{w}_0',ID),(f'{p}{w}_1',f'{p}{w}_1',PK[w]),(f'{p}{w}_s',f'{p}{w}_1',SM)]
jobs+=[(f'{w}_0',f'{w}_0',ID) for w in [3]+list(range(13,28))]+[(f'w_{w}',f'w1_{w}_0',[0]) for w in Z]
LV=np.array([22,50,84,122,162,204,244])
def flat(s,g):
    a=s[...,:3].astype(int);al=s[...,3]>0
    if g: # 등 쪽에 그은 하늘색 빛줄기를 몸 색으로 덮는다
        r,gg,b=a[...,0],a[...,1],a[...,2]
        for _ in range(3):
            m=al&(b>r+45)&(gg>r+40)&(b>gg-25)&(gg>120)
            if not m.any():break
            for d in((0,-1),(0,-2),(-1,0),(1,0),(0,1)):
                q=np.roll(a,d,(0,1));qa=np.roll(al,d,(0,1));qm=np.roll(m,d,(0,1));u=m&qa&~qm
                a[u]=np.minimum(255,q[u]*1.18+8).astype(int);m=m&~u
            r,gg,b=a[...,0],a[...,1],a[...,2]
    v=np.maximum(a.max(2),1);n=LV[np.abs(v[...,None]-LV).argmin(-1)];a=np.clip(a*(n/v)[...,None]*1.04+4,0,255);a=(a//8*8).astype(np.uint8)
    o=np.zeros((s.shape[0]+2,s.shape[1]+2,4),np.uint8);o[1:-1,1:-1,:3]=a;o[1:-1,1:-1,3]=al*255;o[o[...,3]==0]=0
    k=o[...,3]>0;e=np.zeros_like(k);e[1:]|=k[:-1];e[:-1]|=k[1:];e[:,1:]|=k[:,:-1];e[:,:-1]|=k[:,1:];o[e&~k]=(14,10,20,255);return o
fr=[];TIP={}
for w in Z:
    t=[[round(float(l.split()[3]))-OX,round(float(l.split()[4]))-OY] for l in open(f'/home/claude/small2/T_{w}_1.txt')];i=[[round(float(l.split()[3]))-OX,round(float(l.split()[4]))-OY] for l in open(f'/home/claude/small2/T_{w}_0.txt')]
    TIP[f'{w}_0']=[i[k] for k in ID];TIP[f'{w}_1']=[t[k] for k in PK[w]];TIP[f'{w}_s']=[t[k] for k in SM]
for name,fn,fs in jobs:
    for i in fs:
        D='/home/claude/small2/' if os.path.exists(f'/home/claude/small2/o/{fn}_{i:02d}.raw') and not name.startswith('w_') else C;s=np.fromfile(f'{D}o/{fn}_{i:02d}.raw',np.uint8).reshape(H,W,5)[...,:4];ys,xs=np.where(s[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
        fr.append((name,flat(s[y0:y1,x0:x1],int(name.replace('t0_','').replace('t2_','').replace('w_','').split('_')[0]) in Z or name in EN and name!='16_0'),int(x0)-OX-1,int(y0)-OY-1))

# ───── PixelLab 원숭이: 원래 그림 크기 그대로, 좌우만 뒤집어 오른쪽을 보게 ─────
PLM=True
if PLM:
    from PIL import Image as _I
    def pl(f):
        a=np.array(_I.open('pl/'+f).convert('RGBA'))[:,::-1].copy();a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0);return a
    # 동물마다: 그림 번호(WHO), 대기, 공격 3장, 9장 모드
    PLS={9:([f'../pmk/i{i}.png' for i in range(8)],['../pmk/a2.png','../pmk/b7.png','../pmk/a5.png','../pmk/a7.png'],[f'../pmk/a{i}.png' for i in range(9)]),
         1:([f'../pr/i{i}.png' for i in range(8)],['../pr4/m3.png','../pr4/m4.png','../pr4/m6.png'],[f'../pr6/f{i}.png' for i in range(10)]),
         2:([f'../pd/i{i}.png' for i in range(8)],['../pd/a2.png','../pd/a5.png','../pd/a7.png'],[f'../pd/a{i}.png' for i in range(9)]),
         5:([f'../po/i{i}.png' for i in range(8)],['../po/a3.png','../po/hit.png','../po/a8.png'],['../po/a0.png','../po/a1.png','../po/a2.png','../po/a2.png','../po/hit.png','../po/hit.png','../po/a8.png','../po/a0.png','../po/a0.png']),
         4:([f'../pr8/i{i%8}.png' for i in range(8)],['../pr8/t6.png','../pr8/t7.png','../pr8/t8.png'],[f'../pr8/t{i}.png' for i in range(9)]),
         8:([f'../pg/i{i}.png' for i in range(8)],['../pg/b6.png','../pg/a5.png','../pg/a6.png'],['../pg/b0.png','../pg/b3.png','../pg/b5.png','../pg/b6.png','../pg/a5.png','../pg/a6.png','../pg/a7.png','../pg/a8.png','../pg/b0.png']),
         10:([f'../pc/i{i}.png' for i in range(8)],['../pc/w4.png','../pc/w7.png','../pc/f8.png'],['../pc/w0.png','../pc/w2.png','../pc/w4.png','../pc/w5.png','../pc/w7.png','../pc/w7.png','../pc/f8.png','../pc/f8.png','../pc/w0.png']),
         7:([f'../ph/i{i}.png' for i in range(8)],['../ph/h2.png','../ph/h5.png','../ph/t8.png','../ph/p1.png','../ph/p1.png'],['../ph/s0.png','../ph/s2.png','../ph/s3.png','../ph/s5.png','../ph/s7.png','../ph/s7.png','../ph/s8.png','../ph/i0.png','../ph/i0.png']),
         11:([f'../pdg3/m{i}.png' for i in range(8)],['../pdg4/m5.png','../pdg4/m6.png','../pdg4/m8.png'],[f'../pdg4/m{i}.png' for i in range(9)]),
         12:([f'../px/i{i}.png' for i in range(8)],['../px/a3.png','../px/a6.png','../px/a8.png'],[f'../px/r{i}.png' for i in range(8)]),
         6:([f'../ps2/i{i}.png' for i in range(8)],['../ps2/a5.png','../ps2/hit.png','../ps2/a7.png'],['../ps2/a0.png','../ps2/a4.png','../ps2/a5.png','../ps2/a6.png','../ps2/hit.png','../ps2/hit.png','../ps2/a7.png','../ps2/a8.png','../ps2/a0.png']),
         0:([f'../pt3/i{i}.png' for i in range(8)],['../pt8/p4L.png','../pt8/q7.png','../pt8/q7.png'],[f'../pt5/a{i}.png' for i in range(9)])}
    for W_,(b0,a3,a9) in PLS.items():
        PL0=(lambda f:(lambda a:(a.__setitem__(a[...,3]<128,0),a.__setitem__((Ellipsis,3),np.where(a[...,3]>0,255,0)),a)[2])(np.array(_I.open('pl/'+f).convert('RGBA')))) if W_ in(9,4) else pl  # 동남쪽 그림(원숭이)은 이미 오른쪽을 봐서 뒤집지 않는다
        I0=b0 if isinstance(b0,list) else [b0]*4;base=PL0(I0[0]);ys,xs=np.where(base[...,3]>0);FY=int(ys.max()+1)-4;fx=xs[ys>=ys.max()-3];FX=int(round((fx.min()+fx.max())/2))
        if W_ in(0,4,9):FX=int(round(xs.mean()))  # 새 쥐·호랑이: 다리를 벌려 서서, 발 대신 몸 한가운데를 자리 원 중심에 둔다
        def crop(a):
            ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;return a[y0:y1,x0:x1],int(x0)-FX,int(y0)-FY
        def tipOf(f):
            a=PL0(f);ys,xs=np.where(a[...,3]>0);k=np.argmax(xs);return [int(xs[k])-FX,int(ys[k])-FY]
        SET={'0':I0,'1':a3,'s':a9}
        fr=[x for x in fr if x[0] not in [p+f'{W_}_'+k for p in ('','t0_','t2_') for k in '01s']]
        for p in ('','t0_','t2_'):
            for k,L in SET.items():
                for f in L:c,dx,dy=crop(PL0(f));fr.append((p+f'{W_}_'+k,c,dx,dy))
        for k,L in SET.items():TIP[f'{W_}_'+k]=[tipOf(f) for f in L]
# ───── 호랑이 포효 시전: 칼을 땅에 꽂는 정면 그림 9장 (뒤집지 않음, 몸 한가운데 기준) ─────
    L=[np.array(_I.open(f'pt6/r{i}.png').convert('RGBA')) for i in range(9)]
    for a in L:a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0)
    ys,xs=np.where(L[0][...,3]>0);FY=int(ys.max()+1)-4;FX=int(round(xs.mean()))
    for a in L:
        ys,xs=np.where(a[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;fr.append(('0_r',a[y0:y1,x0:x1],int(x0)-FX,int(y0)-FY))
# 호랑이 포효 얼굴 이펙트 (tools/tigerface.py로 그림): 가운데 기준
    a=np.array(_I.open('pt6/face.png').convert('RGBA'));fr.append(('0_m',a,-a.shape[1]//2,-a.shape[0]//2))
# 쥐 필살기 시전 자세: 두 칼을 앞에 모은 자세 한 장 (정면, 뒤집지 않음, 몸 한가운데 기준)
    a=np.array(_I.open('pr8/s8.png').convert('RGBA'));a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0)
    ys,xs=np.where(a[...,3]>0);FY=int(ys.max()+1)-4;FX=int(round(xs.mean()));y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;fr.append(('4_c',a[y0:y1,x0:x1],int(x0)-FX,int(y0)-FY))
# 원숭이 이단 옆차기: 준비 자세(정면, 주먹 들어 기 모으기), 뛰기, 공중 옆차기 두 장
    def _one(nm,f,flip,mass):
        a=np.array(_I.open('pmk/'+f).convert('RGBA'));a=a[:,::-1].copy() if flip else a;a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0)
        ys,xs=np.where(a[...,3]>0);FY=int(ys.max()+1)-4;fx=xs[ys>=ys.max()-3];FX=int(round(xs.mean())) if mass else int(round((fx.min()+fx.max())/2));y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;fr.append((nm,a[y0:y1,x0:x1],int(x0)-FX,int(y0)-FY))
    _one('9_p','c8.png',False,True);_one('9_j','d4.png',True,True);_one('9_f','d6.png',True,True);_one('9_f2','d7.png',True,True)
# ───── 원숭이 분신 발차기: 한 장 (그림 속 다리가 이미 오른쪽으로 뻗어 있어 뒤집지 않는다, 디딘 발 기준) ─────
    for nm,f in (('9_k','k5.png'),('9_k2','k6.png')):
        a=np.array(_I.open('pmk/'+f).convert('RGBA'));a[a[...,3]<128]=0;a[...,3]=np.where(a[...,3]>0,255,0);ys,xs=np.where(a[...,3]>0);FY=int(ys.max()+1)-4;fx=xs[ys>=ys.max()-3];FX=int(round((fx.min()+fx.max())/2));y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;fr.append((nm,a[y0:y1,x0:x1],int(x0)-FX,int(y0)-FY))
# ───── PixelLab 요괴: 서쪽을 보고 걷는 그림을 뒤집어 오른쪽을 보게, 8장 중 4장 ─────
    def pln(f):
        q=np.array(_I.open('pl/'+f).convert('RGBA'));q[q[...,3]<128]=0;q[...,3]=np.where(q[...,3]>0,255,0);return q
    for W_,D in {30:'pe1',31:'pe2',32:'pe3',33:'pe4',34:'pe5',35:'pe6',36:'pe7',37:'pe8',38:'pe9',39:'pe10',40:'pe11',41:'pst'}.items():
        SC=1  # 줄이지 않는다: 그림은 그대로, 화면을 멀리서 보는 걸로 크기를 맞춘다
        ld0=pl if W_ in(32,33,38) else pln  # 여우와 대장은 서쪽을 봐서 뒤집는다
        def ld(f,ld0=ld0,SC=SC):
            q=ld0(f)
            if SC!=1:q=np.array(_I.fromarray(q).resize((round(q.shape[1]*SC),round(q.shape[0]*SC)),_I.NEAREST))
            return q
        L0=[f'../{D}/w{i}.png' for i in ((0,) if W_==41 else range(8) if W_>=30 and W_ not in(32,33,34) else (0,2,4,6))];base=ld(L0[0]);ys,xs=np.where(base[...,3]>0);FY=int(ys.max()+1)-3;fx=xs[ys>=ys.max()-3];FX=int(round((fx.min()+fx.max())/2))
        fr=[x for x in fr if x[0]!=f'{W_}_0']
        for f in L0:
            q=ld(f);ys,xs=np.where(q[...,3]>0);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;fr.append((f'{W_}_0',q[y0:y1,x0:x1],int(x0)-FX,int(y0)-FY))
AW=2048;GP=1;uq={};F={};L=[]
for n,s,dx,dy in fr:
    k=(s.shape,s.tobytes());
    if k not in uq:uq[k]=len(L);L.append(s)
    F.setdefault(n,[]).append([uq[k],dx,dy])
o=sorted(range(len(L)),key=lambda k:(-L[k].shape[0],-L[k].shape[1]));x=y=1;rh=0;P={}
for k in o:
    h,w=L[k].shape[:2]
    if x+w+1>AW:x=1;y+=rh+GP;rh=0
    P[k]=(x,y);x+=w+GP;rh=max(rh,h)
A=np.zeros((y+rh+1,AW,4),np.uint8)
for k,s in enumerate(L):h,w=s.shape[:2];A[P[k][1]:P[k][1]+h,P[k][0]:P[k][0]+w]=s
G={n:[[*P[k],L[k].shape[1],L[k].shape[0],dx,dy] for k,dx,dy in v] for n,v in F.items()}
Image.fromarray(A).save('sp_atlas.png',compress_level=9);d=lambda v:json.dumps(v,separators=(',',':'))
open('data.js','w').write(f'export const TIP={d(TIP)};export const FR={d(G)};')
print(A.shape,os.path.getsize('sp_atlas.png')//1024,'KB')
# 확인용
S=Image.fromarray(A);o=Image.new('RGB',(12*118,3*96),(60,84,64))
for c,w in enumerate(Z):
    for r in range(3):q=G[f'{w}_1'][r];t=S.crop((q[0],q[1],q[0]+q[2],q[1]+q[3]));o.paste(t,(c*118+50+q[4],r*96+92+q[5]),t)
o.save('/tmp/three.png')
