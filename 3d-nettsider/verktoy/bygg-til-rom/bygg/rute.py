# Tegner rutenettet på bildet og skriver hjørnene som går inn i siden.
# python rute.py bilde.png "[[x,y],[x,y],[x,y],[x,y]]" "[0,1,2,3,4]" <etasjer>   (oppe-venstre, oppe-høyre, nede-høyre, nede-venstre)
import sys, numpy as np, json
from PIL import Image, ImageDraw
a=Image.open(sys.argv[1]).convert('RGB');W,H=a.size;P=json.loads(sys.argv[2]);K=json.loads(sys.argv[3]);F=int(sys.argv[4])
def hom(s,d):
    A=[];b=[]
    for (x,y),(u,v) in zip(s,d): A+=[[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]];b+=[u,v]
    return np.append(np.linalg.solve(np.array(A,float),np.array(b,float)),1).reshape(3,3)
Q=[(0,0),(4,0),(4,F),(0,F)];inv=hom(Q,P)
def im(u,v): p=inv@[u,v,1];return p[0]/p[2],p[1]/p[2]
d=ImageDraw.Draw(a)
for r in range(F+1): d.line([im(0,r),im(4,r)],fill=(255,40,90),width=4)
for c in K: d.line([im(c,0),im(c,F)],fill=(60,255,120),width=4)
ux=[p[0] for p in P];uy=[p[1] for p in P]
a.crop((min(ux)-90,min(uy)-90,max(ux)+90,max(uy)+90)).save('rute.jpg',quality=88)
print('hjorner',[[round(x/W,5),round(y/H,5)] for x,y in P])
