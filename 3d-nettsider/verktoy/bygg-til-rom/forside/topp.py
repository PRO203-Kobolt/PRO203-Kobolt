"""Toppbildet på forsiden: mer himmel over bygget, litt mindre vann under."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
A=np.asarray(Image.open('luke/hero-2.png').convert('RGB')).astype(float);H,W,_=A.shape;n=int(H*.13)
# Himmelen strekkes mykt oppover, så skjøten ikke finnes.
h=int(H*.36);ys=np.linspace(0,1,h+n)**1.0*(h-1);lo=np.floor(ys).astype(int);f=(ys-lo)[:,None,None];hi=np.minimum(lo+1,h-1)
topp=A[lo]*(1-f)+A[hi]*f
B=np.vstack([topp,A[h:H-n]])+np.random.default_rng(1).normal(0,.8,(H,W,1))
I=Image.fromarray(B.clip(0,255).astype('uint8'));print(I.size)
I.resize((2560,int(2560*H/W)),Image.LANCZOS).save('../assets/forside/topp.webp',quality=86,method=6)
# Mobil: bygget i midten av et høyt utsnitt.
w=int(H*.62);c=W//2;I.crop((c-w//2,0,c+w//2,H)).resize((950,int(950*H/(w//2*2))),Image.LANCZOS).save('../assets/forside/topp-mobil.webp',quality=84,method=6)
