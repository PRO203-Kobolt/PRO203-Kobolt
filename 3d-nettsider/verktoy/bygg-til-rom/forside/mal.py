"""Gjør et liggende bilde av bygget klart til å utvides til et høyt bilde. Midten er ferdig, topp og bunn er uskarpe.
python mal.py bygg.png <midten av bygget 0-1> luke/mal-navn.jpg   Bildet må være 2752 x 1536 eller samme form."""
import sys
from PIL import Image,ImageFilter
f,c,ut=sys.argv[1],float(sys.argv[2]),sys.argv[3];T=580
I=Image.open(f).convert('RGB').resize((2752,1536),Image.LANCZOS);x=max(0,min(1216,int(c*2752-768)));C=I.crop((x,0,x+1536,1536));S=Image.new('RGB',(1536,2752))
S.paste(C.crop((0,0,1536,40)).resize((1536,T)).filter(ImageFilter.GaussianBlur(40)),(0,0))
S.paste(C.crop((0,1440,1536,1536)).resize((1536,2752-T-1536)).filter(ImageFilter.GaussianBlur(40)),(0,T+1536))
S.paste(C,(0,T));S.save(ut,quality=94)
