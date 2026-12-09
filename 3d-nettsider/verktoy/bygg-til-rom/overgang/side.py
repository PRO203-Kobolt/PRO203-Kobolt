"""Setter våre bilder rett under referansen på samme tidspunkt.
python side.py referanse/ sc/ ut.jpg [referansens klikktid]
Filene må slutte på tiden, f.eks. ref-3.50.jpg og 07-0.50.jpg (test/foto.mjs lager sc/). Tiden regnes fra klikket."""
import glob,os,sys
from PIL import Image,ImageDraw,ImageFont
tid=lambda f:float(os.path.splitext(os.path.basename(f))[0].split('-')[-1])
alle=lambda d:{tid(f):f for e in ('jpg','png') for f in glob.glob(os.path.join(d,'*.'+e))}
R,V=alle(sys.argv[1]),alle(sys.argv[2]);k0=float(sys.argv[4]) if len(sys.argv)>4 else 0
if not R or not V: sys.exit('Fant ingen bilder')
try: ft=ImageFont.truetype('arial.ttf',20)
except OSError: ft=ImageFont.load_default()
w,h,k=470,264,4;S=Image.new('RGB',(k*(w+8),((len(R)+k-1)//k)*(2*h+14)),'white');d=ImageDraw.Draw(S)
for n,t in enumerate(sorted(R)):
    u=min(V,key=lambda q:abs(q-(t-k0)));X,Y=n%k*(w+8),n//k*(2*h+14)
    for y,f,s in ((Y,R[t],f'referanse {t-k0:+.2f} s'),(Y+h+2,V[u],f'vår {u:+.2f} s')):
        I=Image.open(f).convert('RGB');I.thumbnail((w,h));S.paste(I,(X+(w-I.width)//2,y+(h-I.height)//2));d.rectangle((X,y+h-26,X+185,y+h),fill='black');d.text((X+6,y+h-24),s,font=ft,fill='white')
S.save(sys.argv[3],quality=88);print(sys.argv[3],len(R),'par')
