"""Baker overgangen: gjennom fasaden, opp og rundt, og landing som hvit modell. Kjør fra _arbeid: python bygg.py [film]. Trenger ../assets/bolig/{hus-hvit,hus-K,lukket}.webp."""
import sys,subprocess,os
from felles import *
from PIL import Image
from skimage.feature import SIFT,match_descriptors
from skimage.measure import ransac
from skimage.transform import AffineTransform
SRC=sys.argv[1] if len(sys.argv)>1 else 'overgang/f-2k.mp4'
W,H=1904,1088;FPS=60;T=1.42;K=6
FOR=54      # stillestående bilder først, så filmen allerede går jevnt når den tar over (FORAN i boligscene.js)
F0,F1=2,104
glatt=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
raw=subprocess.run(['ffmpeg','-v','error','-i',SRC,'-vf',f'trim=start_frame={F0}:end_frame={F1},setpts=PTS-STARTPTS,scale=-1:{H}:flags=lanczos,crop={W}:{H},minterpolate=fps={24*K}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True)
F=np.frombuffer(raw.stdout,np.uint8).reshape(-1,H,W,3);n=len(F);print('underbilder',n)
s=F[:,::8,::8].astype(np.float32).mean(3);d=np.r_[0,np.abs(np.diff(s,axis=0)).mean((1,2))];d=nd.gaussian_filter1d(d,K*2)+.1;c=np.cumsum(d);c=(c-c[0])/(c[-1]-c[0])
idx=lambda u:np.interp(u,c,np.arange(n))
bgs=np.array([np.median(F[i,int(H*.05):int(H*.12),int(W*.93):].reshape(-1,3),0) for i in range(0,n,K)])
bg=lambda i:bgs[min(len(bgs)-1,int(i)//K)].astype(float)
still=lambda f:np.asarray((lambda I:I.resize((round(I.width*H/I.height),H),Image.LANCZOS))(Image.open(f).convert('RGB')).crop((lambda w:(w//2-W//2,0,w//2-W//2+W,H))(round(1920*H/1072)))).astype(np.float32)
HV=still('../assets/bolig/hus-hvit.webp');KV=still('../assets/bolig/hus-K.webp')
def punkter(I):
    q=SIFT(upsampling=1);q.detect_and_extract(I.mean(2)[::2,::2]/255.);return q.keypoints[:,::-1]*2,q.descriptors
pk=punkter(KV);lager={}
def til_still(i):
    """Affin flytting fra filmbilde i til stillbildet."""
    j=min(n-1,int(round(i/3)*3))
    if j not in lager:
        p=punkter(F[j].astype(np.float32));m=match_descriptors(p[1],pk[1],max_ratio=.75,cross_check=True)
        M,ok=ransac((p[0][m[:,0]],pk[0][m[:,1]]),AffineTransform,min_samples=3,residual_threshold=2.5,max_trials=1500);lager[j]=M.params
    return lager[j]
Mslutt=til_still(n-1);print('slutt mot still',np.round(Mslutt,4).tolist())
def affin(I,A,fyll):
    """A: fra målpunkt til kildepunkt."""
    return np.asarray(Image.fromarray(I).transform((W,H),Image.AFFINE,tuple(A[:2].ravel()),Image.BICUBIC,fillcolor=fyll))
LU=Image.open('../assets/bolig/lukket.webp').convert('RGBA');lw,lh=LU.size
L0=np.asarray(LU);pm=L0.astype(np.float32);pm[...,:3]*=pm[...,3:]/255;LP=Image.fromarray(pm.astype('uint8'))
B0,BY=1.62,-.02     # bredde i filmbredder og toppen av dekket når filmen starter (brukes også i boligscene.js)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
SKUM=np.array([24,44,68.])
def flat(t):
    u=1-(1-np.clip((t-.16)/1.12,0,1))**2.4*(1+1.1*np.clip((t-.16)/1.12,0,1));i=float(idx(u))
    I=F[int(round(i))]
    z=1+.5*(1-glatt(t/.56))**1.3;oy=-.17*(1-glatt(t/.56))        # rommet kommer ned ovenfra mens kameraet stiger
    R=np.array([[1/z,0,W*.5-W*.5/z],[0,1/z,H*.46-(H*.46+oy*H)/z],[0,0,1.]])
    v=glatt((u-.80)/.2)
    M=np.linalg.inv(np.eye(3)*(1-v)+Mslutt*v)
    J=affin(I,M@R,tuple(int(q) for q in bg(i))).astype(np.float32)
    J=np.asarray(jevn(J.astype(float),hard=bg(i)),np.float32) if t>.5 else J*(C/bg(i)).astype(np.float32)
    hv=glatt((t-1.10)/.24)
    if hv>0:
        P=til_still(i)@M          # fra mål til stillbildet
        J=J*(1-hv)+affin(HV.astype('uint8'),P,tuple(int(q) for q in C)).astype(np.float32)*hv
    m=1-glatt((t-.24)/.26)
    if m>0:
        d=np.abs(J-C).max(2);lab,_=nd.label(d[::4,::4]<30);k=np.unique(np.r_[lab[:,0],lab[:,-1]]);k=k[k>0]      # bare det som henger sammen med sidene, aldri veggene
        ute=nd.gaussian_filter(nd.binary_dilation(np.isin(lab,k),iterations=2).astype(np.float32),.8).repeat(4,0).repeat(4,1)
        b=(1-np.clip((d-14)/34,0,1))*np.clip(ute*1.4,0,1);b=b[...,None]*m
        J=J*(1-b)+SKUM*b;J=J*(1-.12*m)
    return J
def foran(J,t):
    e=np.clip(t/.40,0,1);b=B0*np.exp(.42*(1-(1-e)**2));hb=b*W*lh/lw
    top=(BY+1.22*(.28*e+.72*e**1.9))*H
    if top>H*1.02: return J
    a=lw/(b*W);A=(a,0,lw/2-a*W/2,0,a,-a*top)
    X=np.asarray(LP.transform((W,H),Image.AFFINE,A,Image.BILINEAR)).astype(np.float32);al=X[...,3:]/255
    # Under dekket fylles alt, så himmelen aldri vises mellom trærne.
    al=np.maximum(al,0);o=1-glatt((e-.72)/.28)*.75
    J=J*(1-al*o)+X[...,:3]*o
    # Lyslisten langs dekket.
    for y,st,br in ((top+hb*.062,1.0,.0042),(top+hb*.004,.55,.0026)):
        q=np.abs(yy-y)/H;g=st*(np.exp(-(q/br)**2)*1.1+np.exp(-q/.022)*.34+np.exp(-q/.10)*.10)
        J=J+(255-np.clip(J,0,255))*np.clip(g,0,1)[...,None]*np.array([1,.86,.60],np.float32)*o
    return J
def bilde(t): return foran(flat(t),t) if t<.44 else flat(t)
if __name__=='__main__':
    N=int(T*FPS);ut='../assets/bolig/film/inn.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow','-crf','18','-threads','6','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',ut],stdin=subprocess.PIPE)
    for i in range(N):
        t=i/FPS;k=6 if t<.45 else 4 if t<1.0 else 1
        J=np.mean([bilde(t+j/k*.5/FPS) for j in range(k)],0)
        if i==N-1: J=HV
        for _ in range(FOR+1 if i==0 else 1): p.stdin.write(np.clip(J+.5,0,255).astype('uint8').tobytes())
    p.stdin.close();p.wait();print(os.path.getsize(ut)//1024,'KB')
