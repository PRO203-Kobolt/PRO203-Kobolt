# Start her

Dette er den nye versjonen av Boligvelgeren. Fjordtunet er ferdig. **Jobben din er å lage den samme turen inn i leilighetene for Parkhagen og Teglverket**, og så gjøre oppgaven klar til levering.

Du kan gjøre alt med AI-agenten din, uten å kunne kode selv.

## Kom i gang

1. Hent siste versjon av repoet og bytt til grenen `feature/3d-boligvelger`.
2. Dobbeltklikk på `index.html` i repoet. Da åpner siden seg i nettleseren. Du trenger ikke installere noe.
3. Be agenten lagre arbeidet i Git ofte. Da kan du alltid gå tilbake.
4. Åpne hele repoet i agenten din, for eksempel Claude Code, Codex eller Cursor.
5. Send den første meldingen under.

## Første melding til agenten

Kopier alt i boksen:

```text
Les hele START-HER.md før du gjør noe. Se så gjennom koden, men ikke endre noe ennå.

Forklar meg kort og enkelt:
1. hvordan siden fungerer
2. hva som er ferdig
3. hva du mener vi bør gjøre først

Vent på svar fra meg før du begynner.
```

## Lag overgangene som mangler

Åpne Fjordtunet, trykk på en leilighet og gå inn i den. Slik skal de to andre også bli. Start med Parkhagen:

```text
Les START-HER.md, 3d-nettsider/OPPSKRIFT-bygg-til-rom.md og 3d-nettsider/verktoy/bygg-til-rom/README.md. Se så hvordan turen inn i leilighetene i Fjordtunet virker i js/boligscene.js.

Lag den samme turen for Parkhagen: Jeg trykker på en leilighet, kameraet flyr gjennom fasaden, leiligheten lander uten tak, og jeg kan gå inn i rommene. Bruk samme teknikk, men Parkhagens egne materialer og utsikt. Bygget på forsiden er ferdig og skal ikke endres, så begynn på steg 2 i oppskriften.

Gjør ett steg om gangen. Vis meg bilder, og vent på ok fra meg. Spør meg før du bruker credits. Fjordtunet skal virke akkurat som før.
```

Når Parkhagen er ferdig, sender du det samme i en ny chat og bytter ut «Parkhagen» med «Teglverket».

**Du trenger:**
- **Lumenon** med credits. Regn med omtrent 60 per prosjekt. Bare kveld og dag, uten morgen og ettermiddag, koster mindre.
- **Programmene** som står i `3d-nettsider/verktoy/bygg-til-rom/README.md`. Be agenten sjekke hva du mangler.
- **API-nøkkelen i en egen `.env`-fil.** Ikke lim den inn i chatten, og ikke last den opp noe sted.

## Andre meldinger du kan sende

Send én om gangen, og se på siden mellom hver.

**Nye frister** (fristen for Fjordtunet var 27. november)

```text
Endre fristene for alle tre prosjektene til datoene jeg gir deg: [skriv datoene]. Sjekk at de nye datoene vises på forsiden og inne i hvert prosjekt.
```

**Oppdatere testarket**

```text
team.html beskriver fortsatt den gamle flyten, som starter med en SMS. Sammenlign den med slik siden fungerer nå, og foreslå ny tekst. Vis meg forslaget før du endrer noe.
```

**Endre noe du ser på siden**

```text
På [hvilken side] vil jeg at [hva] skal bli [hvordan]. Behold resten som det er. Test på PC og mobil når du er ferdig.
```

**Når noe er feil**

```text
Noe er feil. Jeg gjorde dette: [hva du trykket på]. Da skjedde dette: [hva du så]. Finn årsaken, rett den og test at det virker.
```

Legg gjerne ved et skjermbilde. Da forstår agenten mye raskere hva du mener.

## Slik fungerer siden

1. På forsiden velger du ett av tre prosjekter: Fjordtunet, Parkhagen eller Teglverket.
2. Du peker på bygget, og leiligheten under musen lyser opp.
3. I Fjordtunet kan du fly inn i leiligheten og se rommene. De to andre har en enklere visning.
4. Du lagrer opptil tre favoritter, sammenligner dem, setter dem i rekkefølge og får en kvittering.

Det ser ut som ekte 3D, men er bilder og korte AI-filmer som ligger nøyaktig oppå hverandre.

## Ikke ferdig ennå

1. Turen inn i leilighetene i Parkhagen og Teglverket.
2. Fristene må oppdateres.
3. `team.html` beskriver den gamle flyten.

Alle leilighetene i Fjordtunet viser den samme toromsleiligheten. Det holder for en prototype, men si det når dere presenterer.

## Før dere leverer

- Sjekk hva skolen krever at dere oppgir om bruk av AI.
- Pass på at alle på teamet kan forklare hvordan siden fungerer.
- Gå gjennom hele flyten én gang på PC og én gang på mobil.

---

## For agenten

Vanlig HTML, CSS og JavaScript, uten rammeverk og uten byggesteg. Siden skal fortsatt virke når `index.html` åpnes rett fra mappen.

| Skal du endre | Se i |
|---|---|
| Prosjekter, priser, frister og boliger | `js/prosjekter.js` |
| Forsiden | `index.html`, `css/prosjekter.css`, `js/prosjektoversikt.js` |
| Bygget der man velger leilighet | `js/fjordscene.js`, `css/fjordscene.css` (brukes av alle tre prosjektene) |
| Turen inn og rommene i Fjordtunet | `js/boligscene.js`, `css/boligscene.css` |
| Oppskrift, skript og AI-tekster til overgangene | `3d-nettsider/` |
| Bilder fra Fjordtunet som viser hva hvert steg skal gi | `forbilder/` |
| Stegene i flyten og det som lagres | `js/app.js` |
| Filtrene | `js/boligfilter.js` |
| Boligvisningen i de andre prosjektene | `js/detail.js`, `js/scenes.js` |
| Sammenligning, rangering og kvittering | `js/endflow.js` |
| Det som ligger i nærheten | `js/tilbud.js` |
| Testarket | `team.html` |

For å legge til turen inn i et nytt prosjekt i `js/boligscene.js`:

- `passer()` slipper bare gjennom Fjordtunet. Utvid den når det nye prosjektet er klart.
- `MAPPE` peker på `assets/bolig/`. Gi hvert prosjekt sin egen mappe, for eksempel `assets/bolig-parkhagen/`, med de samme filnavnene.
- `ROM` har plasseringen til punktene og bildetekstene. Den må bli egen for hvert prosjekt.
- I skriptene må `V` settes til `3d-nettsider/verktoy/bygg-til-rom` i repoet. Der oppskriften nevner mappen `boligvelger-kobolt`, er det dette prosjektet den mener.
- Byggbildene ligger som tekst i `js/parkhagenbilder.js` og `js/teglverketbilder.js`. Hent dem ut med et skript når du trenger fasaden som referanse.

Regler:

- Svar på enkelt norsk, og gjør én ting om gangen.
- Ikke les inn eller endre `js/fjordbilder.js`, `js/parkhagenbilder.js` eller `js/teglverketbilder.js`. De inneholder bare bilder som er lagret som tekst, og de er svært lange.
- Ikke beskjær, flytt eller endre størrelsen på filene i `assets/bolig`. Bilder og filmer må ligge likt, helt ned til pikselen.
- Ikke endre tallene under `bygning` i `js/prosjekter.js`. De forteller hvor leilighetene er i bildet.
- Behold stilen: rolig, ren og eksklusiv, med god luft.
- Boligene, prisene og køen er eksempeldata. Ikke fremstill dem som ekte.
- Test hele flyten i nettleseren på PC og mobil før du sier at noe er ferdig.
