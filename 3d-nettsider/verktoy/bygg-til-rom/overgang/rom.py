"""Bytter den mørke bakgrunnen i romfilmene med den lyse. Rommene røres ikke. Kilde: film-mork/ fra pakk-filmer.sh. Kjør fra _arbeid."""
import sys,subprocess,glob,os
from felles import *
W,H=1344,768
# Siste bilde der bakgrunnen rundt boligen synes, regnet fra start. Byttet tones ut før det. Etter det er det ekte utsikt.
SLUTT={'k-veranda':(37,44),'d-veranda':(40,47),'k-bad':(96,104),'d-bad':(88,96),'k-stue':(34,40),'d-stue':(32,38)}
def kjor(f):
    nv=os.path.basename(f);ut=nv.endswith('-ut.mp4');fps=46 if ut else 40
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    F=np.frombuffer(r,np.uint8).reshape(-1,H,W,3);R=range(len(F))[::-1] if ut else range(len(F))
    k=F[-1 if ut else 0].astype(float);bg=np.median(k[:30].reshape(-1,3),0);O={};ferdig=False;n0=len(F);s0,s1=SLUTT.get(nv[:-4].removesuffix('-ut'),(50,58))
    for i in R:
        fi=n0-1-i if ut else i;vekt=float(np.clip((s1-fi)/(s1-s0),0,1))
        if vekt==0: O[i]=F[i];continue
        I=F[i].astype(np.float32);d=np.abs(I-bg).max(2);lab,n=nd.label(nd.gaussian_filter(d,1.2)<12)
        b=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]);b=b[b>0]
        sz=np.bincount(lab.ravel());b=[q for q in b if sz[q]>500];m=np.isin(lab,b)
        if m.mean()<.0004: O[i]=F[i];continue
        # Bakgrunnen i kildefilmen endrer seg litt underveis, så den måles på nytt i hvert bilde.
        if m.mean()>.02: bg=bg*.5+np.median(I[m][::7],0)*.5
        # Hullene mellom bladene ytterst hører også til bakgrunnen.
        naer=nd.binary_dilation(m,iterations=22);ring=nd.binary_dilation(m,iterations=5)
        a=np.where(naer,np.clip((d-8)/24,0,1),1);a=np.where(ring&~m,np.minimum(a,np.clip((d-5)/52,0,1)),a);a=np.where(m&(d<11),0,a)[...,None]*1.
        O[i]=np.clip(I+vekt*np.where(m[...,None],(1-a)*(C-I),(1-a)*(C-bg))+.5,0,255).astype('uint8')
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-an','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow','-crf','18','-threads','5','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart','../assets/bolig/film/'+nv],stdin=subprocess.PIPE)
    for i in range(len(F)): p.stdin.write(O[i].tobytes())
    p.stdin.close();p.wait();print(nv,flush=True)
for f in sorted(glob.glob('film-mork/[kd]-*.mp4')):
    if len(sys.argv)<2 or any(a in f for a in sys.argv[1:]): kjor(f)
