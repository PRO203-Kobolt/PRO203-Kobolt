"""Finner et hardt kutt i en film og lagrer bildet rett etter kuttet. Lag så en kort film fra stillbildet og dit («broen»).
python bro.py film.mp4 bro-slutt.png"""
import sys,subprocess,numpy as np
from PIL import Image
f,ut=sys.argv[1:3]
w,h=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',f],text=True).strip().strip(',').split(','))
r=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(r,np.uint8).reshape(-1,h,w,3);s=F[:,::8,::8].astype(float).mean(3);d=np.abs(np.diff(s,axis=0)).mean((1,2));c=int(np.argmax(d))+1
print(f'{len(F)} bilder. Størst hopp ved bilde {c}: {d[c-1]:.1f}. Nest størst: {np.sort(d)[-2]:.1f}')
Image.fromarray(F[c]).save(ut);print('Bruk filmen fra trim=start_frame=%d'%c)
