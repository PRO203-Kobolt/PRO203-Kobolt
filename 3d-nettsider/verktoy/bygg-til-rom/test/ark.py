"""Samler bilder på ett ark: python ark.py ut.jpg <kolonner> a.png b.png ..."""
import sys
from PIL import Image
k=int(sys.argv[2]);W=1920//k;L=[Image.open(f).convert('RGB') for f in sys.argv[3:]];L=[i.resize((W,i.height*W//i.width)) for i in L];h=L[0].height
s=Image.new('RGB',(W*k,(h+4)*((len(L)+k-1)//k)))
for n,i in enumerate(L): s.paste(i,(n%k*W,n//k*(h+4)))
s.save(sys.argv[1],quality=88)
