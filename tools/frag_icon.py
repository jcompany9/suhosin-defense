from PIL import Image
W=24;im=Image.new('RGBA',(W,W),(0,0,0,0));p=im.load()
O=(42,24,10,255);L=(250,238,200,255);M=(238,218,170,255);D=(210,182,128,255);INK=(110,76,44,255);RED=(184,40,28,255)
ROD=(138,90,42,255);RODL=(200,144,72,255);ROD_D=(90,56,24,255)
# 종이: 왼쪽 위는 곧은 네모, 오른쪽·아래는 들쭉날쭉 찢김
right={6:19,7:19,8:18,9:19,10:17,11:18,12:16,13:17,14:15,15:16,16:14,17:13,18:12,19:10}
bottom_left=4
for y in range(6,20):
  b=right[y]
  for x in range(bottom_left,b+1):
    v=(x-bottom_left)/(b-bottom_left+1e-9)
    p[x,y]=L if v<.4 else M if v<.8 else D
# 아래 찢긴 줄
for x in range(4,11):
  if x in(6,9):p[x,19]=(0,0,0,0)
p[4,19]=M;p[5,20]=M;p[7,20]=M;p[8,20]=D
# 말린 위쪽 (나무 축 일부)
for x in range(2,21):
  p[x,3]=ROD_D;p[x,4]=ROD if x%4 else RODL;p[x,5]=ROD_D
for y in(3,4,5):p[2,y]=ROD_D;p[21,y]=ROD_D
p[1,4]=ROD_D;p[22,4]=ROD_D
# 테두리
q=im.copy().load()
for y in range(W):
  for x in range(W):
    if q[x,y][3]==0:
      for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
        X,Y=x+dx,y+dy
        if 0<=X<W and 0<=Y<W and q[X,Y][3]:p[x,y]=O;break
# 글씨 (세로 줄 먹글씨 느낌)
for x0 in(15,12,9,6):
  for y in range(8,18):
    if p[x0,y] in(L,M,D) and (y*3+x0)%4!=0 and y<right.get(y,0)+20:p[x0,y]=INK
# 찢긴 자리 그늘
for y,b in right.items():
  if p[b,y] in(L,M,D):p[b,y]=D
# 붉은 인장
for x,y in[(5,15),(6,15),(5,16),(6,16),(5,17),(6,17)]:p[x,y]=RED
p[5,15]=(220,80,60,255)
# 하이라이트
for x in range(5,14):p[x,6]=(255,250,230,255)
im.save('/home/claude/g4/hub/frag.png')
im.resize((W*8,W*8),Image.NEAREST).save('/tmp/frag_big.png')
