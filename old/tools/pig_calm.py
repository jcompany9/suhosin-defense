# 돼지 그림 손질: ① 분노 공격 그림에서 도끼 흰 효과 떼기 ② 분노 던지기 그림에서 불꽃·붉은 눈·콧김을 지워 평소 던지기(12_tt) 만들기
# 원본은 art/raw/pig_rage_axe.gif (빈 장 2개 있음). 크기는 그대로
import json,os
from PIL import Image,ImageSequence
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
B=[x.convert('RGBA').copy() for x in ImageSequence.Iterator(Image.open('art/raw/pig_rage_axe.gif'))]
N4=((1,0),(-1,0),(0,1),(0,-1))
def flood(im,ok,keep=lambda x,y:False):  # 바깥(투명)에서 이어진 ok 색만 지움
  p=im.load();W,H=im.size;st=[(x,y) for y in range(H) for x in range(W) if p[x,y][3]==0];seen=set(st)
  while st:
    x,y=st.pop()
    for dx,dy in N4:
      q=(x+dx,y+dy)
      if q in seen or not(0<=q[0]<W and 0<=q[1]<H):continue
      if not keep(*q) and ok(p[q]):seen.add(q);p[q]=(0,0,0,0);st.append(q)
WH=lambda c:c[3] and min(c[:3])>=236 and max(c[:3])-min(c[:3])<=6
def fire(c):
  r,g,b,a=c
  return a and ((r>=185 and r-b>=70 and g<200 and not(g>=120 and b<75)) or (r>240 and g>200 and b>145) or (r>=90 and g<75 and b<75 and r-g>45))
def crop(im,l,t,r,b):return im.crop((l,t,r,b))
def clean(im,n):  # 외딴 점 지우기
  p=im.load();W,H=im.size;seen=set()
  for y in range(H):
    for x in range(W):
      if p[x,y][3] and (x,y) not in seen:
        c=[(x,y)];seen.add((x,y))
        for a,b in c:
          for dx in(-1,0,1):
            for dy in(-1,0,1):
              q=(a+dx,b+dy)
              if 0<=q[0]<W and 0<=q[1]<H and q not in seen and p[q][3]:seen.add(q);c.append(q)
        if len(c)<n:
          for q in c:p[q]=(0,0,0,0)
J=json.load(open('art/frames.json'))
def save(key,L):
  os.makedirs('art/frames/'+key,exist_ok=True);o=[]
  for k,f in enumerate(L):
    l,t,r,b=f.getbbox();f.crop((l,t,r,b)).save(f'art/frames/{key}/{k}.png');o.append([f'{k}.png',l-42,t-59])
  J['FR'][key]=o
# ① 흰 효과 떼기
a1,a2=B[7].copy(),B[8].copy();l1,t1,_,_=B[7].getbbox();l2,t2,_,_=B[8].getbbox()
flood(a1,WH,lambda x,y:x-l1>=30 and y-t1>=30);clean(a1,9)  # 도끼 날은 지키기
p=a1.load()
for y in range(26,32):  # 도끼 자루 밑에 남은 흰 부스러기
  for x in range(3,7):p[l1+x,t1+y]=(0,0,0,0)
flood(a2,WH,lambda x,y:x-l2>=33 and y-t2<33)
# 내려찍은 도끼는 흰 효과에 묻혀 테두리가 없으니, 앞 장의 도끼 머리를 그대로 옮겨 붙임
p=a2.load()
for y in range(46,61):
  for x in range(11,36):p[l2+x,t2+y]=(0,0,0,0)
src=B[7].load()
for y in range(31,47):
  for x in range(30,45):
    c=src[l1+x,t1+y] if l1+x<84 else (0,0,0,0)
    if c[3] and (max(c[:3])<22 or c[2]>=c[0]+4 or min(c[:3])>200):p[l2+x-13,t2+y+11]=c
clean(a2,9)
save('12_ra',[B[3],a1,a2])
# ② 평소 던지기
EYE=[(24,18,36,22),(18,15,28,19),(7,18,18,22)];ST=[[(20,28,26,33),(35,28,41,33)],[(13,23,19,30),(27,23,34,30)],[(1,27,8,34),(16,27,23,33)]]
PK=[[(15,30,22,38),(38,35,42,39)],[(8,16,12,21),(30,26,36,35)],[(22,35,27,41)]]  # 갇힌 불꽃 자리
AX=[lambda x,y:x<14 or x>40,lambda x,y:x<11 or x>35,lambda x,y:x>27 and y>28]  # 도끼 쪽은 안 건드림
out=[]
for k,n in enumerate((2,3,5)):
  im=B[n].copy();l,t,_,_=B[n].getbbox();flood(im,fire);p=im.load()
  skin=lambda c:c[3] and c[0]>c[1]>c[2] and 95<c[0]<235 and c[0]-c[2]<110 and c[0]-c[2]>45
  def near(x,y,bad):
    for r in range(1,9):
      for dy in range(-r,r+1):
        for dx in range(-r,r+1):
          q=(x+dx,y+dy)
          if max(abs(dx),abs(dy))==r and q not in bad and 0<=q[0]<84 and 0<=q[1]<84 and skin(p[q]):return p[q]
    return(161,91,69,255)
  x0,y0,x1,y1=EYE[k];bad=[(l+x,t+y) for y in range(y0,y1) for x in range(x0,x1) if p[l+x,t+y][3] and p[l+x,t+y][0]>=150 and p[l+x,t+y][0]-p[l+x,t+y][1]>85];red=lambda q:(lambda c:c[0]>=225 and c[1]<125 and c[2]<110)(B[n].getpixel(q));cen=[(l+x,t+y) for y in range(y0,y1) for x in range(x0,x1) if B[n].getpixel((l+x,t+y))[0]>235 and B[n].getpixel((l+x,t+y))[1]>125 and sum(red((l+x+a,t+y+b)) for a,b in N4)>=3]
  bs=set(bad)|set(cen);new={q:near(*q,bs) for q in bs}
  for q,c in new.items():p[q]=c
  for q in cen:p[q]=(13,6,7,255)
  for x0,y0,x1,y1 in ST[k]:
    bs={(l+x,t+y) for y in range(y0,y1) for x in range(x0,x1) if p[l+x,t+y][3] and min(p[l+x,t+y][:3])>120 and p[l+x,t+y][2]>=p[l+x,t+y][0]-12};new={q:near(*q,bs) for q in bs}
    for q,c in new.items():p[q]=c
  # 팔과 몸 사이에 갇힌 불꽃
  for x0,y0,x1,y1 in PK[k]:
    for y in range(t+y0,t+y1):
      for x in range(l+x0,l+x1):
        r,g,b,a=p[x,y]
        if a and r>150 and (r-g>70 or g>200):p[x,y]=(0,0,0,0)
  if k==2:  # 왼쪽 옆구리: 콧김에 덮였던 자리를 비우고 테두리 잇기
    for y in range(t+26,t+34):
      for x in range(l,l+4):p[x,y]=(0,0,0,0)
      p[l+4,y]=(5,2,2,255)
  for _ in range(3):  # 테두리(검정) 바깥에 남은 부스러기
    rm=[]
    for y in range(84):
      for x in range(84):
        c=p[x,y]
        if c[3] and max(c[:3])>60 and not AX[k](x-l,y-t) and any(p[x+a,y+b][3]==0 for a,b in N4) and sum(max(p[x+a,y+b][:3])<=60 and p[x+a,y+b][3]>0 for a,b in N4)>=1 and sum(p[x+a,y+b][3]>0 and max(p[x+a,y+b][:3])>60 for a,b in N4)<=1:rm.append((x,y))
    for q in rm:p[q]=(0,0,0,0)
  for y in range(84):  # 몸 안에 남은 새빨간 점은 어둡게
    for x in range(84):
      r,g,b,al=p[x,y]
      if al and r>=190 and g<110 and b<110 and r-g>110:p[x,y]=(70,26,29,255)
  clean(im,9);out.append(im)
# save('12_tt',out)  # 평소 던지기 그림: 지금은 일반 공격 그림(12_1)을 써서 안 넣음
json.dump(J,open('art/frames.json','w'),ensure_ascii=False,separators=(',',':'))
