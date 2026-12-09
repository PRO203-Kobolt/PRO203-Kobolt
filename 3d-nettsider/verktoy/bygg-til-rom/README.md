# Verktøy: fra bygg til rom

Skriptene og promptene bak Boligvelgeren. Selve fremgangsmåten står i [OPPSKRIFT-bygg-til-rom.md](../../OPPSKRIFT-bygg-til-rom.md). Les den først.

## Før du starter

Du trenger Node 22, Python 3.11, ffmpeg, Chrome og Blender 5.

```powershell
pip install numpy scipy scikit-image pillow
```

Testene trenger `puppeteer-core`. Kjør dette fra `3d-nettsider/verktoy`:

```powershell
npm install
```

**Kjør resten i Git Bash.** Lag først en arbeidsmappe i prosjektet, og stå i den:

```bash
mkdir -p kundeside/{js,assets/{bolig/film,forside},_arbeid/{overgang,luke,sol}}
cd kundeside/_arbeid
V="C:/ModerneLøsninger/CodeWork/Moderne-Løsninger/moderne-losninger/3d-nettsider/verktoy/bygg-til-rom"
B="/c/Program Files/Blender Foundation/Blender 5.3/blender.exe"
```

**API-nøkkelen ligger aldri i denne mappen.** Pek på filen som har `LUMENON_API_KEY`:

```bash
export LUMENON_ENV="C:/sti/til/.env"
```

Skriptene leser bilder fra mappen du står i, og legger ferdige filer i `../assets` og `../js`.

Filnavn som `b-3.png` og `r-lukket-2.png` i skriptene er bildene vi valgte sist. Bytt dem til dine.

## ai: bilder og filmer (koster credits)

| Skript | Gjør | Slik |
|---|---|---|
| `bilde.mjs` | Lager 1–4 bilder | `node $V/ai/bilde.mjs image prompt.txt navn 4 referanse.png` |
| `film.mjs` | Lager film mellom to bilder | `node $V/ai/film.mjs h3 start.png slutt.png ut.mp4 prompt.txt` |
| `hent.mjs` | Henter det som er betalt, men ikke lastet ned | `node $V/ai/hent.mjs` |
| `saldo.mjs` | Viser credits igjen | `node $V/ai/saldo.mjs` |
| `nokkel.mjs` | Leser nøkkelen. Brukes av de andre | |

Sett `FORMAT=IMAGE_ASPECT_RATIO_PORTRAIT` for høye bilder, og `OPP=none` for masker. Film i 2K: legg til `5 2k h3` på slutten.

## bygg: bygget på forsiden

| Skript | Gjør | Slik |
|---|---|---|
| `modell-veranda.py` | Enkel 3D-modell, 7 × 4 boliger | `"$B" -b -P $V/bygg/modell-veranda.py -- .` |
| `modell-to-typer.py` | Trehus eller teglbygg | `"$B" -b -P $V/bygg/modell-to-typer.py -- park` |
| `rute.py` | Tegner rutenettet og skriver hjørnene siden trenger | `python $V/bygg/rute.py bygg.png "[[x,y],…]" "[0,1,2,3,4]" 7` |
| `pakk.py` | Pakker bilde, lys og dybde i én js-fil | `python $V/bygg/pakk.py oppsett.json` |

`eksempel-oppsett.json` viser hva `pakk.py` trenger. `omriss` er punktene rundt bygget i bildets egne piksler.

## bolig: leiligheten, rommene og romfilmene

| Skript | Gjør | Slik |
|---|---|---|
| `leilighet.py` | 3D-modell av boligen, sett fra seks kameraer | `"$B" -b -P $V/bolig/leilighet.py -- .` |
| `plater.py` | Legger boligen på jevn, mørk bakgrunn (`P-*.png`) | `python $V/bolig/plater.py` |
| `lysvarianter.sh` | Morgen, dag, kveld og skygge for hvert bilde | `bash $V/bolig/lysvarianter.sh` |
| `klar.py` | Retter inn lysversjonene og lager nettbilder | `python $V/bolig/klar.py` |
| `hopp.py` | Finner kutt, og hvor bevegelsen starter og slutter | `python $V/bolig/hopp.py *.mp4` |
| `passer.py` | Sjekker at film og stillbilde ligger oppå hverandre | `python $V/bolig/passer.py film.mp4 start.png slutt.png` |
| `bro.py` | Lagrer bildet rett etter et kutt | `python $V/bolig/bro.py film.mp4 bro-slutt.png` |
| `pakk-filmer.sh` | Klipper filmene og lager turen ut baklengs | `bash $V/bolig/pakk-filmer.sh` |

## overgang: fra bygget og inn i boligen

| Skript | Gjør | Slik |
|---|---|---|
| `referanse-ark.js` | Viser bilder fra en referansefilm med tid på | Lim inn i konsollen i nettleseren |
| `startslutt.py` | Lager start- og sluttbildet til kamerafilmen | `python $V/overgang/startslutt.py overgang/start-1.png overgang/landK-1.png` |
| `stille.py` | Boligen på lys bakgrunn, og den hvite modellen | `python $V/overgang/stille.py` |
| `bygg.py` | Setter sammen hele overgangen til `inn.mp4` | `python $V/overgang/bygg.py overgang/f-2k.mp4` |
| `rom.py` | Bytter mørk bakgrunn med lys i romfilmene | `python $V/overgang/rom.py` |
| `side.py` | Setter vår side under referansen, tid for tid | `python $V/overgang/side.py referanse sc ut.jpg 3.3` |
| `felles.py` | Bakgrunnsfargen. Brukes av de andre | |

`bygg.py` bruker rundt 4 GB minne og noen minutter. Kjør `klar.py` før `stille.py`, og `stille.py` før `bygg.py`.

## forside: bildene av prosjektene

| Skript | Gjør | Slik |
|---|---|---|
| `mal.py` | Gjør et liggende bilde klart til å bli høyt | `python $V/forside/mal.py bygg.png .58 luke/mal-navn.jpg` |
| `pakk.py` | Lager mørk og opplyst versjon | `python $V/forside/pakk.py` |
| `topp.py` | Toppbildet for PC og mobil | `python $V/forside/topp.py` |

## test

Sett først siden som skal testes:

```bash
export SIDE="../boligvelger.html?prosjekt=fjordtunet"
```

| Skript | Gjør |
|---|---|
| `hakk.mjs` | Finner steder der siden stopper opp fra klikk til boligen er åpen |
| `jevn.mjs` | Måler overgangen bilde for bilde |
| `foto.mjs` | Tar bilder av overgangen med tid i filnavnet |
| `romtur.mjs` | Tar bilder av turen inn i og ut av rommene |
| `bygg.mjs` | Prøver å peke, velge og filtrere på PC og mobil |
| `ark.py` | Samler bilder på ett ark: `python $V/test/ark.py ark.jpg 4 sc/*.jpg` |

Testene klikker på knappene i Boligvelgeren, for eksempel `data-unit` og `.bs.klar`. Bruk samme navn på den nye siden, eller bytt dem i testene.

## prompter

Promptene slik de ble sendt, i rekkefølgen de ble brukt. Bytt ut stedet, materialene, tallene og stemningen for hver kunde. Behold setningene som låser kamera og plassering, for eksempel «pixel-identical» og «no cuts».
