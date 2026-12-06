"""Pakker bildene av bygget til én js-fil nettsiden kan lese, også når siden åpnes rett fra mappen.
python pakk.py oppsett.json   (se eksempel-oppsett.json)
Datalaget: R = dybde, G = vann som beveger seg, B = skarpt omriss av bygget."""
import sys,json,io,base64,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter,median_filter,distance_transform_edt
o=json.load(open(sys.argv[1],encoding='utf8'));W,H=2560,1429;w,h=1376,768;PIV=.47   # PIV: dybden bygget låses til
aapne=lambda f,m='RGB':Image.open(f).convert(m)
a0=aapne(o['farge']);sk=w/a0.width
a=a0.resize((W,H),Image.LANCZOS);b=aapne(o['lys']).resize((W,H),Image.LANCZOS)
D=np.asarray(aapne(o['dybde'],'L').resize((w,h)),float)/255
m=Image.new('L',(w,h));ImageDraw.Draw(m).polygon([(x*sk,y*sk) for x,y in o['omriss']],fill=255)
bygg=np.asarray(m.filter(ImageFilter.MaxFilter(7)))>0
D=np.where(D<.6,D*PIV/.6,PIV+(D-.6)*1.2)                     # bakken møter bygget uten trinn
yy=np.mgrid[0:h,0:w][0]/h;V=np.zeros((h,w),bool)
if o.get('vann'): V=np.asarray(aapne(o['vann'],'L').resize((w,h)),float)>127
if o.get('bakke'): D=np.where(yy>o['bakke'],np.clip(PIV+(yy-o['bakke'])*1.35,.3,.95),D)   # bakke og vann kommer jevnt nærmere
D=gaussian_filter(median_filter(D,5),1.2);D[bygg]=PIV
# Himmelen tett på bygget følger bygget, ellers blir kanten dobbel når bildet beveger seg.
t=np.clip((distance_transform_edt(~bygg)-5)/60,0,1);t=t*t*(3-2*t);D=np.where(D<PIV,PIV+(D-PIV)*t,D)
G=gaussian_filter(V.astype(float),1.5) if V.any() else D*0
data=Image.fromarray((np.dstack([D,G,gaussian_filter((np.asarray(m)>0).astype(float),.8)])*255).clip(0,255).astype('uint8'))
L=[int(q*s)/s for q,s in zip(o['lysfelt'],(W,H,W,H))];l=b.crop(tuple(round(q*s) for q,s in zip(L,(W,H,W,H))))
def enc(i,q,**k): f=io.BytesIO();i.save(f,'WEBP',quality=q,method=6,**k);return f.getvalue()
F=dict(farge=enc(a,82),lys=enc(l,80),data=enc(data,90,lossless=True))   # data må være tapsfri, ellers blir taket taggete
open(o['js'],'w').write(f"window.{o['navn']}="+json.dumps({**{k:'data:image/webp;base64,'+base64.b64encode(x).decode() for k,x in F.items()},'lysfelt':L})+';\n')
if o.get('bilde'): open(o['bilde'],'wb').write(enc(a.resize((1440,804),Image.LANCZOS),78))
print({k:f'{len(x)//1024} KB' for k,x in F.items()})
