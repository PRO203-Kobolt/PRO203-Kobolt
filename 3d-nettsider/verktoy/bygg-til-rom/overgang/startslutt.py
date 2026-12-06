"""Lager start- og sluttbildet til kamerafilmen i samme format. Kjør fra _arbeid.
python startslutt.py overgang/start-1.png overgang/landK-1.png"""
import sys
from PIL import Image
UTSNITT=.9;MIDT=.505;TOPP=.07      # nærmere på: boligen skal gå litt utenfor begge sidene
I=Image.open(sys.argv[1]).convert('RGB');W,H=I.size;w,h=int(W*UTSNITT),int(H*UTSNITT);x,y=int(W*MIDT-w/2),int(H*TOPP)
I.crop((x,y,x+w,y+h)).resize((1920,1072),Image.LANCZOS).save('overgang/A.png')
Image.open(sys.argv[2]).convert('RGB').resize((1920,1072),Image.LANCZOS).save('overgang/B.png')
