# Oppskrift: fra bygg til rom

Slik laget vi Boligvelgeren: Du peker på en leilighet i et ekte bygg, klikker, flyr gjennom fasaden og lander over boligen uten tak. Derfra flyr du inn i rommene.

Oppskriften er skrevet slik at et annet menneske eller en AI-modell kan gjøre det samme for en ny kunde.

> **Vi gjenbruker metoden, aldri utseendet.** Ny kunde betyr nytt bygg, nye farger, ny skrift, nytt oppsett og ny tekst. Følg [METODE.md](METODE.md) for ideen, og sjekk mot [TIDLIGERE.md](TIDLIGERE.md). Les koden til Boligvelgeren for å forstå teknikken, og lag ny kode til den nye siden.

## Kort forklart

Det ser ut som ekte 3D, men er nesten bare **bilder og korte filmer** som ligger nøyaktig oppå hverandre.

1. En enkel 3D-modell bestemmer kamera og plassering.
2. AI gjør modellen om til et ekte foto.
3. AI lager kopier av fotoet: ett med lys på, ett med dybde.
4. Koden vet hvor hver leilighet er, og slår på lyset der musen er.
5. En AI-film flytter kameraet fra ett bilde til det neste.
6. Filmen starter og slutter på bilder siden allerede viser. Derfor ser du ikke byttet.

**Den viktigste regelen:** Alt må ligge på samme sted, helt ned til pikselen. Mål det, ikke bare se på det.

## Dette trenger du

- **Programmer:** Node 22, Python 3.11, ffmpeg, Chrome og Blender 5
- **Lumenon** med credits til AI-bilder og AI-filmer
- **Verktøyene** i [verktoy/bygg-til-rom](verktoy/bygg-til-rom/README.md). README-en der viser hvordan hvert skript kjøres. `$V` i kommandoene under er den mappen
- **Fra kunden:** bilder eller tegninger av bygget, antall etasjer og boliger, plantegning, og hva som er ekte utsikt
- **En referansefilm** av en overgang kunden liker

| Modell | Brukes til | Pris |
|---|---|---|
| `nano_banana_pro`, 2K | Alle bilder | 1 credit for 1–2 bilder, 2 for 3–4 |
| Hailuo `h3_max`, 768p, 5 s | Romfilmer og prøver | 1,75 credits |
| Hailuo `h3`, 2K, 5 s | Den ferdige kamerafilmen | 3 credits |
| Veo | Prøvd, men ikke brukt | 1 credit |

Prisene er regnet ut fra saldoen før og etter hver jobb i desember 2026.

**Hva koster det?** Boligvelgeren kostet 138,75 credits, med tre bygg og alt som ble forkastet. Ett bygg med leilighet, rom og overgang bør koste **rundt 65–80**. Det siste er et anslag.

## Referat fra prosjektet

Laget 3.–4. desember 2026. Koden ligger i [boligvelger-kobolt](../../boligvelger-kobolt/).

| Del | Hva skjedde | Credits |
|---|---|---|
| Fjordtunet, bygget | Traff på andre runde. Brukeren: «wow det ble drit bra» | 8 |
| Boligen og rommene | Ble godkjent | 15 |
| Lys gjennom dagen | To bilder måtte lages på nytt | 18 |
| Romfilmer | Veo ble byttet ut med Hailuo | 47 |
| Første overgang | Taket løftet seg av. **Forkastet:** så ikke dyrt nok ut | 10,25 |
| Parkhagen og Teglverket | Samme metode, nye bygg | 12 |
| Første forside | Tre bygg i ett bilde. **Forkastet** | 9 |
| Ny forside | Rolig toppbilde og tre høye bilder | 5 |
| Ny overgang | Samme idé som referansen. Brukeren: «den ble drit bra wow» | 14,5 |

**Det vi lærte:** Den første overgangen ble gjettet. Den siste ble målt mot referansen, tidel for tidel. Start med målingen neste gang.

---

## Steg 1: Bygget på forsiden

**Mål:** et foto der du vet nøyaktig hvor hver leilighet er. **Pris:** ca. 8 credits.

### 1a. Lag en enkel 3D-modell

Kjør `bygg/modell-veranda.py` i Blender. Sett antall etasjer, boliger og mål øverst. Den trenger ikke være pen. Den låser bare kameraet og rutenettet.

Sett bygget litt til høyre, med luft rundt. Teksten skal stå til venstre.

### 1b. Gjør modellen til et foto

Send modellen som **første** bilde og kundens materialer som **andre** bilde:

```bash
node $V/ai/bilde.mjs image $V/prompter/1-bygg/1-foto-fra-modell.txt a 4 mal.jpg ref.jpg
```

Setningen som gjør jobben: *«KEEP EXACTLY from the first image: camera angle, crop, position and size of the building, and the grid…»* Skriv også at ingen trær får stå foran en balkong.

Tell etasjer og boliger på bildene du får. Velg bare et der tallet stemmer.

### 1c. Gjør fasaden finere

Vårt første bygg så ut som en grå blokk. `2-ny-fasade.txt` ga nye materialer på samme rutenett. Vi sendte med det valgte bildet og `ref.jpg`.

### 1d. Lag tvillingbildene

Send alltid **det ferdige bildet** som referanse:

| Bilde | Prompt | Brukes til |
|---|---|---|
| Lys i alle boliger | `3-lys-i-alle.txt` | Vises bare der du peker |
| Dybde | `4-dybde.txt` (med `OPP=none`) | Får bildet til å bevege seg med musen |
| Vann | `5-vannmaske.txt` (med `OPP=none`) | Får fjorden til å leve |

Nøkkelen er *«Everything else stays pixel-identical»*. Våre bilder lå under 0,1 piksel fra hverandre.

### 1e. Mål rutenettet

Finn de fire hjørnene rundt alle leilighetene. Kjør `bygg/rute.py`, og se at strekene treffer hver veranda. Skriptet gir tallene til `hjorner`. Juster `kolonner` til skilleveggene stemmer.

### 1f. Pakk og vis

`bygg/pakk.py` lager én js-fil med bildet, lyset og et datalag (dybde, vann og omriss). Da virker siden også når du dobbeltklikker på html-filen.

Slik bruker siden dem. Se `js/fjordscene.js` i prosjektet:

- **Klikk:** de fire hjørnene regnes om til etasje og kolonne. Hver leilighet får også en ekte, usynlig knapp, så tastatur og skjermleser virker.
- **Lys:** en liten shader (WebGL2) viser det opplyste bildet bare i valgt leilighet. Lyset fylles fra gulvet og opp.
- **Dybde:** bakgrunn og forgrunn flytter seg med musen. Bygget står stille.

### Dette gikk galt

| Problem | Løsning |
|---|---|
| Himmelen ved siden av bygget lyste opp | Bruk byggets nøyaktige omriss som maske |
| Taket fikk taggete kant | Lagre datalaget tapsfritt |
| Dobbel kant når bildet beveger seg | Gi himmelen tett på bygget samme dybde som bygget |
| Lyktestolper og planter foran boliger | Ta dem bort med en egen redigering før du lager tvillingbildene |
| Kortet dekket to etasjer på mobil | Fest kortet nederst på skjermen |

Et nytt bygg i samme prosjekt kostet 4–8 credits. Promptene til Parkhagen og Teglverket ligger også i mappen.

## Steg 2: Velg boligen som skal vises

Lag **én** bolig skikkelig først. Vi laget en toroms og brukte den for alle 28 leilighetene. Tre- og fireroms får linjen «Bildene viser en toromsleilighet som eksempel.» Ikke skjul det for kjøperen.

## Steg 3: Boligen og rommene

**Mål:** boligen ovenfra uten tak, boligen forfra, og ett bilde fra hvert rom. **Pris:** ca. 15 credits.

1. **3D-modell:** `bolig/leilighet.py` tegner boligen fra seks kameraer. Boligen har samme bredde som en veranda i bygget.
2. **Ovenfra:** `1-ovenfra.txt` med `l-oppe.jpg` og et nærbilde av fasaden (`naer.jpg`). Rett feil med `2-retting.txt`.
3. **Rommene:** `4-rom-*.txt`, alltid med bildet ovenfra som referanse. Da blir sofaen den samme overalt. Stuen fikk også `l-stue.jpg`.
4. **Boligen forfra:** `3-lukket-bolig.txt` med `l-front.jpg`, nærbildet av fasaden og boligen ovenfra. Den brukes når kameraet flyr gjennom fasaden.
5. **Samme plass:** `bolig/plater.py` legger alt på samme mørke bakgrunn og i samme størrelse.

**Gikk galt:** Stuen hadde et vindu som ikke skulle være der. Én liten redigering (`5-stue-retting.txt`) fjernet det.

### Lys gjennom dagen (16 credits)

`bolig/lysvarianter.sh` lager morgen, dag, kveld og skygge av hvert bilde. `bolig/klar.py` retter dem inn etterpå, fordi AI flytter dem noen piksler. Skriv aldri «sol» i et rom uten vindu. Vi hoppet over badet.

Kan kunden klare seg med kveld og dag, sparer du omtrent halvparten.

## Steg 4: Filmene inn i og ut av rommene

**Mål:** kameraet flyr fra boligen ovenfra og ned i et rom. **Pris:** 1,75 per film, ca. 18 for alle.

| Film | Startbilde | Sluttbilde | Prompt |
|---|---|---|---|
| Kveld | `P-hus.png` | `P-stue.png` | `kveld-stue.txt` |
| Dag | `K-hus-N.png` | `K-stue-N.png` | `dag-stue.txt` |

```bash
node $V/ai/film.mjs h3 P-hus.png P-stue.png h3-stue.mp4 $V/prompter/4-romfilmer/kveld-stue.txt 5 768p h3_max
```

1. Beskriv **veien** kameraet tar: over sofaen, ned ved kjøkkenøya, mot vinduet.
2. Se etter kutt med `hopp.py`. Se på filmen også.
3. Sjekk med `passer.py` at første og siste bilde ligger oppå stillbildene. Filmene kom ut 2 % smalere. Derfor vises alt i formatet 1,75 : 1.
4. `pakk-filmer.sh` klipper bort stillstanden, øker farten til 40 bilder i sekundet, og lager **turen ut som samme film baklengs**.

| Problem | Løsning |
|---|---|
| Veo fløy rart gjennom rommene | Byttet til Hailuo |
| Badefilmen fløy gjennom vegger | Ny prompt: kameraet flyr **over** veggene og ned i badet |
| Badefilmen hadde et hardt kutt | Lag en kort «bro»: film fra stillbildet til bildet rett etter kuttet (`bro.py`). Spill broen i dobbel fart, og fortsett med resten |
| Lamper nede ved gulvet | Skriv at lampene bare henger fra taket. Lag tre forsøk og velg ett |

## Steg 5: Studer referansen bilde for bilde

**Gjør dette før du lager overgangen. Det er her kvaliteten kommer fra.** Pris: 0.

Referansen var [denne TikTok-filmen](https://vm.tiktok.com/ZN8xBCYmA/) fra @webloved.

1. Åpne filmen i nettleseren og lim inn `overgang/referanse-ark.js` i konsollen.
2. Vis fire bilder om gangen, med 0,1 sekund mellom der det går fort. Ta skjermbilde.
3. Skriv ned hva som skjer når, regnet fra klikket:

| Tid | Hva skjer i referansen |
|---|---|
| 0–0,9 s | Kameraet flyr mot etasjen med økende fart, ca. 7 ganger nærmere. En tynn linje og en etasjeteller følger med |
| 0,9–1,2 s | Etasjen fyller skjermen. Kanten på dekket glir ned forbi kameraet |
| 1,2–1,3 s | Bakgrunnen går fra mørk til lys |
| 1,3–1,8 s | Kameraet stiger, svinger ca. 35 grader og trekker seg tilbake |
| 1,8–1,95 s | Fargene forsvinner. Boligen blir en hvit modell med én oransje ting |
| 2–3,5 s | Alt står stille |
| 3,5–4,2 s | Farger, tekst og knapper kommer |

**Hvorfor det føles dyrt:** Bevegelsen stopper aldri før den er framme. Byttet fra bygg til bolig skjer når kameraet er helt inntil, så du ser det ikke.

## Steg 6: Overgangen

**Mål:** klikk → gjennom fasaden → boligen lander. **Pris:** ca. 14,5 credits.

### 6a. Lys bakgrunn

`1-lys-bakgrunn.txt` på `K-hus-K.png` bytter den mørke bakgrunnen med en lys flate. Gjør det samme for `N`, `M`, `D` og `E`, og kall dem `overgang/landK-1.png` og så videre.

`overgang/stille.py` gjør fargen **helt lik overalt**: `rgb(205, 215, 210)`. CSS-en må bruke samme tall. Velg en annen farge til neste kunde, og endre den i `felles.py`.

### 6b. Startbildet

Filmen må starte tett på boligen, rett forfra. Vi fikk bildet slik:

1. Klipp ut boligen forfra fra `r-lukket-2.png`: 43 % av høyden, midt på, format 1,75 : 1. Lagre som `naer.png`.
2. Lag en prøvefilm fra `naer.png` til `P-hus.png` med `0-forlop-for-startbilde.txt`.
3. Ta ut bilde 33, der kameraet er på vei opp:
   ```bash
   ffmpeg -i prove.mp4 -vf "select='eq(n,33)'" -frames:v 1 overgang/s33.png
   ```
4. La AI tegne det skarpt og uten tak med `2-startbilde.txt`. Referanser: `s33.png` og `K-hus-K.png`.
5. `overgang/startslutt.py` lager `A.png` (start) og `B.png` (slutt) i samme format.

### 6c. Den hvite modellen

`3-hvit-modell.txt` på `landK-1.png`. Alt blir hvit gips, bortsett fra én oransje stol. Kjør `stille.py` på nytt etterpå.

### 6d. Kamerafilmen

Prøv i 768p først. Lag så den beste i 2K:

```bash
node $V/ai/film.mjs h3 overgang/A.png overgang/B.png overgang/prove.mp4 $V/prompter/5-overgang/4-kamerafilm.txt
node $V/ai/film.mjs h3 overgang/A.png overgang/B.png overgang/f-2k.mp4 $V/prompter/5-overgang/4-kamerafilm.txt 5 2k h3
```

Viktig i prompten: **én** bevegelse, ingen kutt, alt er stivt, rask fra første bilde og rolig stopp. 1080p blir avvist.

### 6e. Sett det sammen

`overgang/bygg.py` lager `inn.mp4`, 60 bilder i sekundet:

| Del | Tid i filmen |
|---|---|
| Stillestående bilder først | 0,90 s |
| Fasaden glir ned forbi kameraet, med lyslist | 0–0,40 s av bevegelsen |
| Mørk bakgrunn blir lys | 0,24–0,50 s |
| Fargene går over i den hvite modellen | 1,10–1,34 s |
| Ferdig, nøyaktig likt stillbildet | 1,42 s |

Skriptet jevner ut farten, lager mellombilder, legger på bevegelsesuskarphet og retter siste bilde inn mot stillbildet.

### 6f. På siden

Se `aapne()` i `js/boligscene.js`. Rekkefølgen er:

1. **Klikk:** filmen starter straks, men er nesten usynlig. Den viser bare stillbilder.
2. **0–0,86 s:** siden zoomer mot leiligheten. Et skarpt bilde av boligen forfra tar over på veien. Farten er `0,26·t + 0,74·t^2,2`.
3. **0,86 s:** filmen vises. Fasaden i filmen står der nærbildet står, fordi begge bruker samme formel (`fasade()`).
4. **0,38 s senere:** kameraet på siden trekker seg tilbake i 1,05 s.
5. **Landet:** hvit modell står stille i 0,75 s. Et klikk hopper over.
6. **Til slutt:** fargene kommer på 0,9 s, og boligen glir på plass på 1,1 s mens kortet vises.

### 6g. Romfilmene får lys bakgrunn

`overgang/rom.py` bytter den mørke bakgrunnen i romfilmene. Tallene i `SLUTT` sier når bakgrunnen er ute av bildet. Finn dem ved å se på hver film. Filmene ut av rommene bruker samme tall.

### Dette gikk galt

| Problem | Løsning |
|---|---|
| Boligen så limt på ut | Kameraet skal bevege seg, ikke boligen |
| Hakk når filmen tok over | 0,9 s stillbilder først, så filmen allerede går |
| Veggene ble også mørke | Endre bare bakgrunn som henger sammen med sidene av bildet |
| Tom nedre halvdel på mobil | La scenen fylle hele skjermen under overgangen, og ton ut filmkantene |
| Menyen byttet farge for tidlig | Bytt når den lyse bakgrunnen faktisk kommer inn i bildet |
| Romfilmen blinket mørkt | Mål bakgrunnen på nytt i hvert bilde |

## Steg 7: Forsiden med prosjektene

**Mål:** en rolig, klassisk forside. **Pris:** ca. 5 credits.

1. **Toppbildet:** `toppbilde.txt` med det ferdige bygget som referanse. Bygget er lite og står lavt. Himmelen er tom, så teksten får plass. `forside/topp.py` lager PC- og mobilversjon.
2. **Høye bilder:** `forside/mal.py` setter byggfotoet midt i et høyt bilde. `luke-*.txt` fyller ut topp og bunn, med `FORMAT=IMAGE_ASPECT_RATIO_PORTRAIT`.
3. **Lys når du peker:** `forside/pakk.py` legger det opplyste bygget fra steg 1 oppå. Derfor koster lyset ingenting ekstra. På mobil er lyset alltid på.

**Gikk galt:** Ett bilde med alle tre byggene ble rotete. Tre vanlige kort på rad så billig ut. Brukeren ville ha «en pen typisk landingsside».

## Steg 8: Få det til å gå jevnt

- **Gjør tungt arbeid når alt står stille.** Last bilder, fjern forsiden og tegn kortet etter at kameraet har stoppet.
- **Last filmen før klikket.** Start den ved klikket, så den er i gang når den trengs.
- **La filmen styre.** Nærbildet følger filmens tid (`currentTime`), ikke en egen klokke.
- **Vent på ekte bilder.** Bruk `requestVideoFrameCallback` før du viser en film. Chrome fryser skjulte filmer som tegnes på et lerret, om du ikke gjør det.
- **Dekod stillbildet før byttet.** Legg det under filmen, og ton filmen bort.
- **Unngå gjennomsiktig film.** Vi prøvde først film med farge øverst og maske nederst, satt sammen på et lerret. Det virket, men én vanlig film på sidens bakgrunnsfarge ble enklere og jevnere.
- **«Reduser bevegelse»:** hopp rett til ferdig bolig.

Det gjenstår én pause på ca. 0,2 sekunder rett etter landingen, første gang en bolig åpnes. Alt står stille da, så den synes ikke.

## Steg 9: Test og sammenlign

1. `test/bygg.mjs`: riktig bolig velges i alle fire hjørner, på PC og mobil.
2. `test/hakk.mjs` og `test/jevn.mjs`: ingen hakk mens kameraet beveger seg.
3. `test/foto.mjs`: bilder av overgangen med tid i filnavnet.
4. `overgang/side.py`: vår side rett under referansen, på samme tidspunkt. Rett den største forskjellen, og gjenta.
5. Test tilbakeknappen **midt i** overgangen, ny lasting av siden, flere boliger på rad og små skjermer.
6. Prøv på en ekte telefon. Det har vi ikke gjort med Boligvelgeren ennå.

Vår sammenligning ligger i `3d-nettsider/verktoy/sammenligning.jpg`.

## Når en AI-jobb feiler

- **Feil 429** betyr for mange forespørsler. Bildet er ofte laget og betalt. Hent det med `ai/hent.mjs`, ikke lag det på nytt.
- Start jobber med 2–3 sekunders mellomrom.
- Sjekk saldoen med `ai/saldo.mjs` før og etter. Kjøp aldri credits uten å spørre brukeren.

## Melding du kan kopiere

```text
Les 3d-nettsider/OPPSKRIFT-bygg-til-rom.md og 3d-nettsider/verktoy/bygg-til-rom/README.md.
Lag [STEG] for [KUNDE]. Filene ligger i [MAPPE].
Bruk metoden, men lag et helt nytt utseende. Stopp og vis meg bilder når steget er ferdig.
```
