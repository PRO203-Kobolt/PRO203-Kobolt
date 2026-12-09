"""Stillbildene av åpen bolig på lys bakgrunn, og den hvite modellen."""
from felles import *
from PIL import Image
for t in 'KNMDE':
    I=np.asarray(Image.open(f'overgang/land{t}-1.png').convert('RGB').resize((1920,1072),Image.LANCZOS)).astype(float)
    I=jevn(I);print(t,I[4,4],I[1068,1916],I[500,4]);Image.fromarray(np.clip(I+.5,0,255).astype('uint8')).save(f'../assets/bolig/hus-{t}.webp',quality=90,method=6)
I=np.asarray(Image.open('overgang/hvit-2.png').convert('RGB').resize((1920,1072),Image.LANCZOS)).astype(float)
bg=np.median(I[20:60,1500:].reshape(-1,3),0)
K=np.asarray(Image.open('overgang/landK-1.png').convert('RGB').resize((1920,1072),Image.LANCZOS)).astype(float)
# Boligen blir lysere gips, bakgrunnen blir den samme.
N=np.asarray(Image.open('K-hus-N.png').convert('RGB')).astype(float);m=nd.binary_fill_holes(nd.binary_closing(np.abs(N-[12,30,44]).max(2)>14));m=nd.gaussian_filter(nd.binary_erosion(m,iterations=1).astype(float),1.2)[...,None]
J=jevn(I);lum=J.mean(2,keepdims=True);sat=(J.max(2)-J.min(2))[...,None];q=np.clip((sat-40)/30,0,1)
gips=255*(np.clip(lum/232,0,1)**.82)*np.array([.985,.98,.965]);J=J*(1-m*(1-q))+gips*m*(1-q)
Image.fromarray(np.clip(J+.5,0,255).astype('uint8')).save('../assets/bolig/hus-hvit.webp',quality=90,method=6)
