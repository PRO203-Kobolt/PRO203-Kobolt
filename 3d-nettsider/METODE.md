# Metode: interaktive 3D-nettsider

Denne guiden forklarer **hvordan vi jobber**, ikke hvordan siden skal se ut. Den inneholder med vilje ingen ferdig design, kode, farger eller motiver. Hver kunde skal få sin egen idé.

## Regler for AI-modellen

1. Gjør **én fase om gangen**. Les bare filene som står under «Les».
2. Lever filen som står under «Lever», og stopp. Neste fase tas i en ny chat.
3. Ikke kopier design, kode eller tekst fra tidligere sider eller referanser.
4. Ikke finn på fakta om kunden. Mangler noe, skriv `MANGLER:` og spør.
5. Se på bilder av resultatet før du sier at noe er ferdig.
6. Har du prøvd å rette samme feil to ganger uten å lykkes, stopp og følg «Når du står fast».

## Slik sparer vi penger

Det dyre er å tenke ut ideen og løse den vanskeligste 3D-en. Resten kan en rimelig modell gjøre.

| Fase | Modell | Resultat |
|---|---|---|
| 1. Fakta om kunden | Rimelig | `1-kunde.md` |
| 2. Referanser | Rimelig, må kunne se bilder | `2-referanser.md` |
| 3. Idé | **Sterk** | `3-ide.md` |
| 4. Byggeplan | **Sterk** | `4-plan.md` |
| 5. Grunnmur, tekst og knapper | Rimelig | Side som kan scrolles |
| 6. Vanskeligste scene | **Sterk** | Én ferdig scene |
| 7. Resten av scenene | Rimelig | Én scene per chat |
| 8. Sammenligne og rette | Rimelig, må kunne se bilder | `5-feil.md` |
| 9. Siste vurdering | **Sterk**, én runde | Godkjent, eller maks fem endringer |

Tre ting som sparer mest:

- **Ny chat for hver fase.** Lange chatter leser alt på nytt hver gang.
- **Én fil per scene.** Da leser modellen bare den scenen den jobber med.
- **Grovt først.** Godkjenn ideen og plasseringen før noen bruker tid på detaljer.

## Fasene

Lag en mappe per kunde. Alle filene under ligger der.

### Fase 1: Fakta om kunden

**Les:** kundens nettside. **Lever:** `1-kunde.md`

- Hva gjør de, og for hvem?
- Hva skal besøkende gjøre til slutt: ringe, bestille eller ta kontakt?
- Hvilke ting, materialer, steder, lyder og bevegelser finnes i jobben deres? Skriv minst 15.
- Hva gjør dem annerledes enn konkurrentene?
- Logo, farger, bilder og kontaktinfo.

### Fase 2: Referanser

**Les:** `1-kunde.md`. **Lever:** `2-referanser.md` og bilder

Finn 3–5 sider med ulik stil. Minst én skal komme fra en helt annen bransje. Fotografer hver av dem mens den scroller (se «Bildeverktøyet»).

Skriv ned teknikken, ikke motivet:

- Hva skjer når man scroller, og når man flytter musen?
- Hvordan skifter siden fra én del til neste?
- Hvor mye tekst er det, og hvor stort er motivet?
- Hvorfor føles den dyr?

### Fase 3: Idé

**Les:** `1-kunde.md` og `2-referanser.md`. **Lever:** `3-ide.md`

1. Lag **fem ideer** som kommer fra kundens egen hverdag.
2. Stryk de to første. Det er som regel de mest opplagte.
3. Test resten: Kunne en konkurrent brukt siden bare ved å bytte logo? Da er ideen for generell.
4. Les nå [TIDLIGERE.md](TIDLIGERE.md). Ideen må skille seg fra hver side der på **minst fire av seks** punkter: motiv, farger og lys, skrift, oppsett, bevegelse ved scroll og overganger.
5. La brukeren velge mellom de to beste. Vis dem som skisser eller AI-bilder, ikke bare tekst.

Ideen beskrives med én setning:

> Når man scroller, skjer **[dette]**, fordi kunden **[gjør dette]**.

### Fase 4: Byggeplan

**Les:** `1-kunde.md` og `3-ide.md`. **Lever:** `4-plan.md`

Del siden i 3–6 scener. Fyll ut dette for hver:

| Felt | Spørsmål |
|---|---|
| Budskap | Hva skal den besøkende forstå? Én ting |
| Tekst | Nøyaktig tekst, helst under 12 ord |
| Motiv | Hva ser vi? |
| Scroll | Hva endrer seg fra start til slutt? |
| Mus | Hva reagerer? |
| Overgang | Hvordan kommer neste scene? |
| Teknikk | Velg fra «Velg verktøy» |
| Mobil | Hva forenkles? |
| Ferdig når | Tre ting som kan ses på et bilde |

Marker den vanskeligste scenen. Den bygges først, slik at vi vet om ideen holder.

### Fase 5: Grunnmur

**Les:** `4-plan.md`. **Lever:** en side som kan scrolles fra start til slutt

- All tekst, meny, lenker og kontaktknapp på plass som vanlig HTML.
- En enkel farget flate eller boks der hver scene skal være.
- Én felles scroll-verdi fra 0 til 1 for hver scene.
- Én kodefil per scene. Hver scene får bare vite scroll, mus, tid og skjermstørrelse.

Siden skal fungere og kunne forstås allerede nå, uten 3D.

### Fase 6 og 7: Scenene

**Les:** scenens del av `4-plan.md` og scenens egen kodefil. **Lever:** én ferdig scene

Jobb alltid i denne rekkefølgen, og ta bilde etter hvert punkt:

1. Plassering og størrelse, med enkle former
2. Kamera og bevegelse ved scroll
3. Lys
4. Materialer og detaljer
5. Reaksjon på mus
6. Mobil og fart

### Fase 8: Sammenligne og rette

**Les:** bilder av siden og av referansene. **Lever:** `5-feil.md`

Legg bildene side om side. Skriv de fem største forskjellene i kvalitet, med den verste først. Rett dem, ta nye bilder og gjenta. Regn med 4–6 runder.

### Fase 9: Siste vurdering

En sterk modell ser på bildene og svarer på tre spørsmål: Føles siden laget for akkurat denne kunden? Hva ser billigst ut? Er det tydelig hva man skal gjøre?

Når siden er godkjent, legges den til i [TIDLIGERE.md](TIDLIGERE.md).

## Velg verktøy

Velg etter hva ideen trenger. Bruk det enkleste som gir ønsket resultat.

| Behovet | Verktøy |
|---|---|
| Ting som reagerer på musen i 3D | Three.js |
| Egne materialer, væske, lys og forvrengning | Shadere (GLSL) i Three.js |
| Detaljerte 3D-modeller | Blender, eksportert som GLB. Eller innkjøpt modell |
| Realistisk kamerareise uten behov for mus | Film fra Blender eller AI-video, styrt med scroll |
| Bilder, teksturer og skisser av ideer | AI-bilder via Lumenon |
| Tekst og flater som beveger seg | CSS eller GSAP |
| Illustrert eller grafisk stil | SVG eller 2D-lerret |
| Klippe og gjøre om video | ffmpeg |
| Kjøre og bygge siden | Vite |
| Ta bilder av siden | Bildeverktøyet under |

En side trenger ikke bruke alt. Den kan også blande, for eksempel film i én scene og ekte 3D i den neste.

Skal man klikke på et bygg og fly inn i rommene? Følg [OPPSKRIFT-bygg-til-rom.md](OPPSKRIFT-bygg-til-rom.md).

## Bildeverktøyet

Virker både på referanser og på vår egen side. Første gang, fra `3d-nettsider/verktoy`:

```powershell
npm install
```

Deretter:

```powershell
node fotografer.mjs https://eksempel.no bilder/eksempel 12
```

Tallet er antall bilder. Legg til `390 844` på slutten for mobil. Verktøyet scroller, lager ett samlet ark (`ark.jpg`) og skriver feil på siden og bilder per sekund.

## Vanlige feil

| Det du ser | Prøv dette |
|---|---|
| Det ser billig ut | Færre ting, mer luft, svakere farger og ett tydelig lys |
| Alt er for stort | Gjør motivet mindre, og la bakgrunnen gi dybde |
| Bildet er utbrent | Demp lysene før du justerer glød |
| Det ser flatt ut | Legg noe foran, i midten og bak. Flytt kameraet litt |
| Plastaktig | Ujevn overflate, refleksjoner og mindre metning |
| Bevegelsen er hakkete | Mykere overgang mot målet, og færre ting å tegne |
| Teksten er vanskelig å lese | Roligere område bak teksten. Ikke bare større skrift |
| Scenene henger ikke sammen | Samme korn, lys og fargetone på hele siden |
| Det ligner en tidligere side | Gå tilbake til fase 3. Ikke prøv å pynte det bort |

## Når du står fast

Start en ny chat med en sterk modell, og gi den bare dette:

```text
Scenen skal: [én setning fra planen]
Dette skjer i stedet: [bilde og én setning]
Dette er prøvd: [to linjer]
Kodefil: [filnavn]
Rett bare dette. Forklar kort hva som var galt.
```

## Meldinger du kan kopiere

**Starte en ny kunde:**

```text
Les 3d-nettsider/METODE.md. Gjør bare fase 1 for [KUNDE], nettside [LENKE].
```

**Fortsette:**

```text
Les reglene i 3d-nettsider/METODE.md. Gjør bare fase [NUMMER] for [KUNDE]. Filene ligger i [MAPPE].
```

## Før publisering

- [ ] Ideen kunne ikke vært brukt av en konkurrent
- [ ] Budskapet er tydelig på den første skjermen
- [ ] Kontaktknappen er lett å finne hele veien
- [ ] Testet på ekte iPhone, Android og en vanlig bærbar PC
- [ ] Fungerer med tastatur og med «reduser bevegelse» slått på
- [ ] Viser vanlig innhold hvis 3D ikke støttes
- [ ] Tekstene er vanlig HTML, så Google kan lese dem
- [ ] Vi har rett til å bruke alle bilder, modeller og skrifttyper
