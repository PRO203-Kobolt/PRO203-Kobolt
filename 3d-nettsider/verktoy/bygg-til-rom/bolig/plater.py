"""Legger boligen på samme sted og størrelse på en helt jevn, mørk bakgrunn (P-*.png). Bytt filnavnene nederst."""
import numpy as np,os
from PIL import Image
BG=(12,30,44)
def plate(f,ut,skala,cx,cy,kx,ky):
    # kx,ky: midten av motivet i kilden. cx,cy: hvor det skal havne
    a=Image.open(f).convert('RGB');W,H=a.size;A=np.asarray(a,float)
    kant=np.concatenate([A[:40].reshape(-1,3),A[-40:].reshape(-1,3)]);bg=np.median(kant,0)
    d=np.abs(A-bg).max(2);m=np.clip((d-5)/14,0,1)[...,None]   # gjor bakgrunnen helt jevn
    A=A*m+np.array(BG)*(1-m)
    s=Image.fromarray(A.astype('uint8')).resize((int(W*skala),int(H*skala)),Image.LANCZOS)
    u=Image.new('RGB',(W,H),BG);u.paste(s,(int(W*cx-s.width*kx),int(H*cy-s.height*ky)));u=u.resize((1920,1072),Image.LANCZOS);u.save(ut);print(ut,bg)
plate('e-1.png','P-hus.png',.80,.385,.475,.445,.475)
plate('r-lukket-2.png','P-lukket.png',.86,.5,.5,.5,.5)
# Rommene: navn uten .png. Bytt til bildene dere valgte. Stuen var med i Boligvelgeren, men manglet her.
for n,f in dict(stue='r-stue-1',sove='r-sove-1',bad='r-bad-1',veranda='r-veranda-2').items():
    if not os.path.exists(f+'.png'): print('MANGLER',f+'.png','(gjør jpg/webp om til png, eller rett navnet over)');continue
    Image.open(f+'.png').convert('RGB').resize((1920,1072),Image.LANCZOS).save(f'P-{n}.png');print(f'P-{n}.png')
