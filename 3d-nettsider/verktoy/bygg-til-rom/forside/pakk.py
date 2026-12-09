"""Lager bildene til lukene på forsiden: mørkt og med lys i alle leilighetene. Kjør fra _arbeid.
Listen er: navn, valgt bilde, lysversjonen, js-filen med omrisset, midten av bygget (samme tall som i mal.py)."""
import numpy as np,json,base64,io
from PIL import Image
from scipy.ndimage import gaussian_filter
from skimage.registration import phase_cross_correlation
T=580
for n,valg,lys,js,c in (('fjordtunet',2,'lys-1.png','fjordbilder',.582),('parkhagen',2,'bygg2/lp-1.png','parkhagenbilder',.583),('teglverket',2,'tegl/lys-1.png','teglverketbilder',.572)):
    A=np.asarray(Image.open(f'luke/{n}-{valg}.png').convert('RGB')).astype(float)/255
    x=int(c*2752-768);B=Image.open(lys).convert('RGB').resize((2752,1536),Image.LANCZOS).crop((x,0,x+1536,1536))
    s=open(f'../js/{js}.js').read();o=json.loads(s[s.index('{'):s.rindex('}')+1])
    M=Image.open(io.BytesIO(base64.b64decode(o['data'].split(',')[1]))).convert('RGB').split()[2].resize((2752,1536),Image.BICUBIC).crop((x,0,x+1536,1536))
    org=np.asarray(Image.open(f'luke/mal-{n}.jpg').convert('L')).astype(float)[T+250:T+1250];ny=A.mean(2)[T+250:T+1250]
    d=phase_cross_correlation(ny,org,upsample_factor=4)[0];print(n,'forskyvning',d)
    dy,dx=(int(round(v)) for v in d)
    L=A.copy();m=np.zeros(A.shape[:2])
    b=np.roll(np.asarray(B).astype(float)/255,(dy,dx),(0,1));mm=np.roll(np.asarray(M).astype(float)/255,(dy,dx),(0,1))
    L[T:T+1536]=b;m[T:T+1536]=mm;m=gaussian_filter(m,1.2)[...,None]
    R=A*(1-m)+L*m
    glod=np.dstack([gaussian_filter(np.clip(R-A,0,1)[...,k],38) for k in range(3)])
    R=1-(1-R)*(1-np.clip(glod*.55,0,1))
    for I,u in ((A,''),(R,'-lys')):
        Image.fromarray((np.clip(I,0,1)*255).astype('uint8')).resize((1200,2150),Image.LANCZOS).save(f'../assets/forside/{n}{u}.webp',quality=82,method=6)
