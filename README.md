# Boligvelgeren – Team Kobolt (PRO203)

Prototype av Boligvelgeren for EIER AS. Fjordtunet fra designsprinten, Parkhagen og Teglverket deler samme boligvelger. Hvert eksempelprosjekt har egne boliger, favoritter og kvittering.

Ren HTML, CSS og JavaScript – ingen installasjon. All data er eksempeldata.

> **Nytt design (Sprint 2):** Turen inn i leilighetene er ferdig for alle tre prosjektene. Bilder og filmer ligger i `assets/bolig/` (Fjordtunet), `assets/bolig-parkhagen/` og `assets/bolig-teglverket/`. Hvordan de er laget, står i [START-HER.md](START-HER.md).

## Prøv løsningen
**Åpne [Boligvelgeren på GitHub Pages](https://pro203-kobolt.github.io/PRO203-Kobolt/)** – for testpersoner og Eier, ingen installasjon.

Siden publiseres automatisk fra `main`. Når en pull request merges, er endringen ute etter et par minutter.

## Kjør prosjektet
Åpne [prosjektoversikten](index.html) i nettleseren og velg et prosjekt. For å teste invitasjonen fra SMS kan du gå rett til [Fjordtunet](boligvelger.html?prosjekt=fjordtunet). Begge innganger fungerer offline.
`team.html` er planen og testarket for brukertest runde 2.

## Mappestruktur
```
index.html      Prosjektoversikt – åpne denne i nettleseren
boligvelger.html Invitasjon og boligvalg for valgt prosjekt
team.html       Plan og testark for brukertest runde 2
css/            Utseende (én fil per del av appen)
js/             Logikk (én fil per del av appen)
assets/         Prosjektbilde og skrifttype
supabase/       Databaseoppsett (tabeller, RLS og eksempeldata)
.github/        PR-mal og automatiske sjekker
```

## Filer og backlog-elementer
| Fil | Innhold | Backlog-element i Scrumwise |
|---|---|---|
| `js/prosjekter.js` | Henter prosjekter og boliger fra Supabase, med eksempeldataene som reserve uten nett | (felles – avtal endringer) |
| `js/app.js` | Invitasjon, lagring av valg og navigasjon mellom stegene | (felles – avtal endringer) |
| `js/favoritter.js` | Lagrer og henter favoritter, rangering og innsendt valg i Supabase for innloggede | Lagre og hente favoritter og rangering |
| `index.html`, `js/prosjektoversikt.js`, `css/prosjekter.css` | Forside med prosjektkort | Prosjektoversikt |
| `boligvelger.html`, `css/style.css` | Rammen, topptekst og bunntekst i boligvelgeren | (felles – avtal endringer) |
| `js/map.js`, `css/map.css` | Filtre og boligliste | Bolig filtrering |
| `js/boligfilter.js` | Filtervalg og hvilke boliger som passer (rom, pris, areal, sol, balkong) | Bolig filtrering · Sol filtrering som kjøper |
| `js/building.js` | Det klikkbare bygningskartet | Bolig visualisering |
| `js/detail.js`, `css/detail.css` | Boligdetaljer og solslideren | Utforskning av bolig · Sol filtrering som kjøper |
| `js/scenes.js` | Illustrasjonene av sol og utsikt | Sol filtrering som kjøper · Bolig visualisering |
| `js/endflow.js`, `css/endflow.css` | Sammenligning, rangering, kø og kvittering | Bolig sammenligning |
| *(ny fil i `js/`)* | Skoler, barnehager, kollektiv osv. | Offentlig tilbud i nærheten |
| `css/mobil.css` | Store nok trykkflater og zoom i bygningskartet på mobil (lastes sist) | Mobiltilpasset design |

Ny JS-fil til boligvelgeren? Legg den i `js/` og last den i `boligvelger.html` **før** `js/app.js`.

Prøv å holde deg i filene til ditt backlog-element. Da unngår vi merge-konflikter.

## Database (Supabase)
Prosjektet ligger i Supabase i EU-region. Oppsettet ligger i `supabase/`:
- `schema.sql` lager tabellene og row level security
- `seed.sql` legger inn eksempeldata fra prototypen

| Tabell | Innhold | Viktige kolonner |
|---|---|---|
| `prosjekter` | Boligprosjektene | `id` (brukes i URL-en), `navn`, `etasjer`, `frist` |
| `boliger` | Leilighetene, én rad per bolig | `prosjekt_id`, `kode` (f.eks. 5A), `etasje`, `plass`, `rom`, `areal`, `pris`, `markedspris`, `sol`, `balkong`, `status` |
| `valg` | Kjøperens favoritter og rangering | `bruker_id`, `bolig_id`, `prosjekt_id` (fylles ut av databasen), `rangering` (1–3, unik per bruker og prosjekt), `innsendt` (tom til valget er sendt inn) |

En bolig hører til ett prosjekt. Et valg hører til én innlogget bruker og én bolig.
Alle kan lese prosjekter og boliger. Kjøpere kan bare lese og endre sine egne valg.

Markedsprisen i eksempeldataene er pris + 12 %, ikke ekte tall. Boligsiden og sammenligningen viser hva kjøperen sparer mot den.
Databasepassordet og service role-nøkkelen skal aldri inn i repoet.

## Sikkerhet
- **Row level security (RLS)** er slått på for alle tabeller. Alle kan lese prosjekter og boliger, men bare den innloggede brukeren kan lese, lagre, endre og slette sine egne valg.
- **Minste privilegium:** brukerne har bare de databaserettighetene appen trenger (se `supabase/schema.sql`).
- **Nøkler:** frontend bruker bare den offentlige publishable-nøkkelen, som er laget for å ligge i nettleseren. Service role-nøkkelen og databasepassordet ligger aldri i repoet. Frontend trenger ingen hemmeligheter, men `.env` står i `.gitignore` som sikring.
- **GitHub:** Secret Protection og Push protection er slått på, så GitHub stopper en push som inneholder en hemmelig nøkkel.
- **XSS:** all tekst fra data går gjennom `trygg()` i `js/trygg.js` før den settes inn i HTML. Sidene har en Content-Security-Policy, så nettleseren bare kjører vår egen kode og Supabase. Supabase-skriptet er låst til én versjon med fingeravtrykk (SRI).
- **Flyttest:** `npm run test:flyt` prøver feil vi har rettet, så de ikke kommer tilbake.
- **Klikktest:** `npm run test:klikk` klikker tilfeldig rundt i alle prosjektene på PC og mobil og ser etter feil.
- **XSS-test:** `npm run test:xss` angriper siden i en ekte Chrome via adressefeltet, lagrede data, skjema, innlogging og boligdata.
- **Testet:** test1 lagret et valg, test2 fikk en tom liste, og en bruker som ikke var logget inn fikk `401 Unauthorized` ved forsøk på å endre en bolig.

## Arbeidsregler
1. **Aldri push direkte til `main`.**
2. Start hver oppgave med å hente siste versjon og lage en egen gren:
   ```
   git checkout main
   git pull
   git checkout -b feature/navn-på-oppgave
   ```
3. Commit ofte med korte, beskrivende meldinger:
   ```
   git add .
   git commit -m "Legg til filter på solforhold"
   git push -u origin feature/navn-på-oppgave
   ```
4. Lag en **pull request** på GitHub. **En annen** på teamet ser over og godkjenner før merge.
5. Etter merge: slett grenen, og flytt oppgaven til *Done* i Scrumwise.
6. Endringer i `app.js`, `index.html` eller `style.css` påvirker alle. Si fra i standup eller Discord først.

## Kodestandard
- Nye JS-filer starter med `"use strict";` og en kort kommentar om hva filen gjør.
- Bruk `const` og `let`, ikke `var`. Rykk inn med 2 mellomrom.
- Én fil per del av appen (se tabellen over). Hold deg til filene for ditt backlog-element.
- Kommentarer skrives på norsk og forklarer *hvorfor*, ikke hva hver linje gjør.
- Ingen ubrukt kode, utkommentert kode eller `console.log` til feilsøking igjen i koden.
- Bruk fargevariablene i CSS (f.eks. `var(--ink)`) i stedet for nye fargekoder der det finnes en variabel.

## Automatiske sjekker
Hver pull request sjekkes automatisk av GitHub Actions ([.github/workflows/sjekk.yml](.github/workflows/sjekk.yml)):
- **ESLint** finner feil i JavaScript i `js/`, f.eks. skrivefeil i variabelnavn.
- **HTML-validering** sjekker alle `.html`-filer, f.eks. elementer som ikke er lukket, og tabeller uten `scope`.

Resultatet vises nederst i pull requesten: grønn hake betyr at alt er i orden, rødt kryss betyr feil. Klikk på *Details* for å se hvilken fil og linje det gjelder. En PR med rødt kryss skal ikke merges.

Vil du kjøre sjekkene selv før du pusher (krever Node.js): `npm install` én gang, deretter `npm run lint`.

Filene i `js/` deler variabler med hverandre. Lager du et nytt navn som andre filer skal bruke, legg det til i `fellesNavn` i [eslint.config.mjs](eslint.config.mjs), ellers blir sjekken rød.

## Kodegjennomgang
Alle pull requests ses over av **en annen** på teamet før merge, og de automatiske sjekkene må være grønne. Den som ser over, går gjennom sjekklisten i PR-malen ([.github/pull_request_template.md](.github/pull_request_template.md)) og godkjenner bare når alle punktene er oppfylt:
- **Fungerer i nettleseren:** åpne grenen lokalt og prøv endringen selv.
- **Ingen feil i konsollen:** åpne utviklerverktøyet (F12) og sjekk at konsollen er tom for røde feil.
- **Følger kodestandarden** over.
- **Ingen persondata:** bare eksempeldata – ingen ekte navn, e-post, telefonnumre, passord eller nøkler.

Er noe ikke oppfylt, skriv en kommentar og be om endringer i stedet for å godkjenne.

## Definisjon av ferdig
En historie er ferdig når alt dette stemmer:
1. Akseptkriteriene i historien er oppfylt.
2. Koden er godkjent i en pull request med grønne automatiske sjekker der hele sjekklisten for kodegjennomgang er krysset av, og er merget til `main`.
3. Endringen fungerer på [GitHub Pages](https://pro203-kobolt.github.io/PRO203-Kobolt/) uten feil i konsollen.
4. Koden følger kodestandarden og inneholder ingen persondata eller hemmeligheter.
5. README er oppdatert hvis endringen påvirker oppsett, filer eller database.
6. Løsningen er testet av minst én person utenfor teamet.
7. Produkteier har godkjent historien, og den er flyttet til *Done* i Scrumwise.
