"""Finner kutt i filmer, og hvor bevegelsen starter og slutter: python hopp.py a.mp4 b.mp4"""
import sys,subprocess,numpy as np
for f in sys.argv[1:]:
  r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=168:96','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
  a=np.frombuffer(r,np.uint8).reshape(-1,96,168).astype(float);d=np.abs(np.diff(a,axis=0)).mean((1,2))
  print(f,len(a),'start',int(np.argmax(d>1.2)),'slutt',len(d)-int(np.argmax(d[::-1]>1.2)),'hopp',[(int(i)+1,round(float(d[i]),1)) for i in range(1,len(d)-1) if d[i]>2.2*max(d[i-1],d[i+1],3)])
