#!/usr/bin/env bash
# Klipper romfilmene, løfter skyggene litt og lager filmen ut igjen baklengs. Kjør fra _arbeid. Legger alt i film-mork/.
# Tallene er første og siste bilde som brukes. Finn dem for dine filmer med hopp.py.
set -e; O=film-mork; mkdir -p $O
LUT="lutrgb=r='val+6*pow(1-val/255,5)':g='val+8*pow(1-val/255,5)':b='val+4*pow(1-val/255,5)'"
E="-an -c:v libx264 -preset slow -crf 21 -threads 6 -pix_fmt yuv420p -movflags +faststart"
lag(){ ffmpeg -v error -y -i $1.mp4 -vf "trim=start_frame=$2:end_frame=$3,setpts=N/40/TB,scale=1344:768,$LUT" $E -r 40 $O/$4.mp4; }
lag h3-stue 1 92 k-stue;       lag d4-1 4 106 d-stue
lag h3-sove 1 100 k-sove;      lag d3-sove 10 114 d-sove
lag h3-veranda 6 108 k-veranda; lag d3-veranda 6 108 d-veranda
# Badet: broen i dobbel fart, så resten av badefilmen etter kuttet.
bad(){ ffmpeg -v error -y -i $1.mp4 -i $2.mp4 -filter_complex "[0]trim=start_frame=$3,select='not(mod(n,2))',setpts=N/40/TB,fps=40,scale=1344:768,setsar=1[x];[1]trim=start_frame=38:end_frame=110,setpts=N/40/TB,fps=40,scale=1344:768,setsar=1[y];[x][y]concat=n=2,$LUT" $E -r 40 $O/$4.mp4; }
bad bro-K h3-bad2 0 k-bad; bad bro-N d3-bad2 10 d-bad
for f in k d; do for r in stue sove veranda bad; do ffmpeg -v error -y -i $O/$f-$r.mp4 -vf "reverse,setpts=N/46/TB" $E -r 46 $O/$f-$r-ut.mp4; done; done
