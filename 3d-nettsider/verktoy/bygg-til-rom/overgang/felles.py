"""Felles for overgangen. C er bakgrunnsfargen på siden. Film, stillbilder og CSS må bruke nøyaktig samme farge."""
import numpy as np
from scipy import ndimage as nd
C=np.array([205,215,210.])   # bakgrunnen i åpen bolig, samme som --lys i boligscene.css
def jevn(I,kx=.085,ky=.07,hard=None):
    """Gjør bakgrunnen til nøyaktig C ute ved kantene. Skyggen blir."""
    H,W=I.shape[:2];yy,xx=np.mgrid[0:H,0:W]
    h=np.median(np.r_[I[int(H*.02):int(H*.06),int(W*.75):].reshape(-1,3),I[int(H*.94):int(H*.98),int(W*.75):].reshape(-1,3)],0) if hard is None else hard
    I=I*(C/h)
    w=np.clip(np.minimum(np.minimum(xx,W-1-xx)/(W*kx),np.minimum(yy,H-1-yy)/(H*ky))-.12,0,1);w=(w*w*(3-2*w))[...,None]
    # Bare bakgrunnen tones, aldri selve boligen.
    b=1-np.clip((np.abs(I-C).max(2)-26)/16,0,1);b=nd.gaussian_filter(nd.minimum_filter(b,5),2)[...,None]
    g=nd.gaussian_filter(I,(6,6,0)) if 0 else I
    return I+(C-g)*(1-w)*b
