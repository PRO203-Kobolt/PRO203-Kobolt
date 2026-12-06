"""Retter lysversjonene inn mot originalen, lager K-*.png og nettbildene i ../assets/bolig. Sjekk tallene: under 6 piksler er greit."""
import numpy as np,os
from PIL import Image
from scipy import ndimage as nd
from skimage.registration import phase_cross_correlation as pcc
W,H=1920,1072;BG=np.array([12,30,44.])
L=lambda f:np.asarray(Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS)).astype(float)
gr=lambda a:nd.gaussian_gradient_magnitude(a.mean(2),1.5)
P=L('P-hus.png');m=np.abs(P-BG).max(2)>14
m=nd.binary_closing(m,iterations=2);m=nd.binary_fill_holes(m);lab,n=nd.label(m);s=nd.sum(m,lab,range(1,n+1));m=lab==1+np.argmax(s)
a=np.clip(nd.gaussian_filter(m.astype(float),1.0)*1.5-.5,0,1)[...,None]
os.makedirs('../assets/bolig',exist_ok=True)
for r in ['hus','stue','sove','veranda','bad']:
  B=L(f'P-{r}.png')
  for t in 'KMDEN':
    f=f'P-{r}.png' if t=='K' else f'sol/{r}-{t}-1.png'
    if not os.path.exists(f): continue
    I=L(f)
    if t!='K':
      d,_,_=pcc(gr(B)[40:-40,40:-40],gr(I)[40:-40,40:-40],upsample_factor=10);print(r,t,d)
      if 0<abs(d).max()<6: I=nd.shift(I,(d[0],d[1],0),order=1,mode='nearest')
    if r=='hus': I=I*a+BG*(1-a)
    im=Image.fromarray(np.clip(I,0,255).astype('uint8'));im.save(f'K-{r}-{t}.png');im.save(f'../assets/bolig/{r}-{t}.webp',quality=84,method=6)
# lukket bolig med gjennomsiktig bakgrunn
C=L('P-lukket.png');d=np.abs(C-BG).max(2);m2=nd.binary_fill_holes(nd.binary_closing(d>30,iterations=1));al=np.clip(nd.gaussian_filter(m2.astype(float),.9)*1.5-.5,0,1)
ys,xs=np.where(al>.5);x0,x1,y0,y1=xs.min()-4,xs.max()+5,ys.min()-4,ys.max()+5;print('lukket',x0/W,y0/H,x1/W,y1/H)
o=np.dstack([C,al*255])[y0:y1,x0:x1];Image.fromarray(o.astype('uint8')).save('../assets/bolig/lukket.webp',quality=88,method=6)
