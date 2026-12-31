import re,sys
from PIL import Image
d=open('/home/claude/g4/data.js').read()
at=Image.open('/home/claude/g4/sp_atlas.png').convert('RGBA')
def frs():
  out={}
  for m in re.finditer(r'"([^"]+)":\[((?:\[[^\]]*\],?)+)\]',d):
    L=[list(map(int,x.split(','))) for x in re.findall(r'\[([^\[\]]*)\]',m.group(2))]
    if L and len(L[0])==6:out[m.group(1)]=L
  return out
def bladeMask(c):
  w,h=c.size;p=c.load()
  ok=lambda R,G,B,A:A and max(R,G,B)-min(R,G,B)<70 and max(R,G,B)>100 and B>=R-10
  seen=set();comps=[]
  for y in range(h):
    for x in range(w):
      if (x,y) in seen or not ok(*p[x,y]):continue
      st=[(x,y)];seen.add((x,y));pts=[]
      while st:
        a,b=st.pop();pts.append((a,b))
        for dx in(-1,0,1):
          for dy in(-1,0,1):
            q=(a+dx,b+dy)
            if 0<=q[0]<w and 0<=q[1]<h and q not in seen and ok(*p[q]):seen.add(q);st.append(q)
      xs=[t[0] for t in pts];ys=[t[1] for t in pts];bw=max(xs)-min(xs)+1;bh=max(ys)-min(ys)+1
      comps.append((pts,bw,bh,sum(p[t][2]-p[t][0] for t in pts)/len(pts)))
  mask=set()
  for pts,bw,bh,cb in comps:
    L=max(bw,bh)
    cy=sum(t[1] for t in pts)/len(pts)
    if cy<h*.35 and bw<16 and bh>4:continue
    if L>=12 and (min(bw,bh)<=5 or len(pts)/(bw*bh)<.45) and cb>=-3:mask|=set(pts)
  return mask
if __name__=='__main__':
  F=frs();out=[]
  for k in ['0_0','0_1','0_s']:
    for f in F[k][:3]:
      x,y,w,h=f[:4];c=at.crop((x,y,x+w,y+h));r=c.copy();p=r.load()
      for q in bladeMask(c):
        R,G,B,A=p[q];p[q]=(min(255,int(R*.4+150)),int(G*.1),int(B*.08),A)
      out+= [c,r]
  W=Image.new('RGBA',(sum(i.width for i in out)+200,60),(40,60,40,255));x0=0
  for i in out:W.alpha_composite(i,(x0,0));x0+=i.width+6
  W.resize((W.width*2,W.height*2),Image.NEAREST).save('blade.png')
