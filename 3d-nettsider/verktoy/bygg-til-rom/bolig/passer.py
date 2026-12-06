"""Sjekker at første og siste bilde i en film ligger nøyaktig oppå stillbildene: python passer.py film.mp4 start.png slutt.png"""
import sys
import numpy as np,subprocess,io
from PIL import Image
from scipy import ndimage as nd
from scipy.optimize import minimize
def fr(f,last):
  a=['-sseof','-0.12'] if last else []
  r=subprocess.run(['ffmpeg','-v','error',*a,'-i',f,'-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout
  return Image.open(io.BytesIO(r)).convert('L')
g=lambda i:nd.gaussian_filter(nd.gaussian_gradient_magnitude(np.asarray(i.resize((480,268))).astype(float),1),1.2)
F,A0,A1=sys.argv[1:4]
for f,last,still in [(F,0,A0),(F,1,A1)]:
  A=g(Image.open(still).convert('L'));B=g(fr(f,last))
  def c(p):
    sx,sy,tx,ty=p;M=np.array([sy,sx]);o=np.array([134,240])*(1-M)+np.array([ty,tx])*10
    W=nd.affine_transform(B,M,o,order=1);return -np.corrcoef(W[8:-8,8:-8].ravel(),A[8:-8,8:-8].ravel())[0,1]
  best=min((minimize(c,[sx,1,0,0],method='Nelder-Mead',options=dict(initial_simplex=[[sx,1,0,0],[sx+.02,1,0,0],[sx,1.02,0,0],[sx,1,.2,0],[sx,1,0,.2]])) for sx in(.98,1.0,1.02)),key=lambda r:r.fun)
  print(f,last,still,'korr',round(-best.fun,3),'skala',best.x[:2].round(4),'flytt px(1920)',(best.x[2:]*40).round(1),'uten',round(-c([1,1,0,0]),3))
