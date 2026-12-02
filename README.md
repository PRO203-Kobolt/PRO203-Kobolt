# Boligvelgeren – Team Kobolt (PRO203)

Prototype av Boligvelgeren for EIER AS (prosjektet «Fjordtunet»). Startpunktet er prototypen vi testet i design sprinten. I Sprint 1 bygger vi videre på den.

Ren HTML, CSS og JavaScript – ingen installasjon. All data er eksempeldata.

## Kjør prosjektet
Åpne `index.html` i nettleseren. Med VS Code: høyreklikk → *Open with Live Server*.
`team.html` er kjøreplanen og testarket for testleder.

## Filer og backlog-elementer
| Fil | Innhold | Backlog-element i Scrumwise |
|---|---|---|
| `app.js` | Boligdata, priser, invitasjon og navigasjon mellom stegene | (felles – avtal endringer) |
| `index.html`, `style.css` | Rammen, topptekst, bunntekst og forsiden | (felles – avtal endringer) |
| `map.js`, `map.css` | Filtre og boligliste | Bolig filtrering |
| `building.js` | Det klikkbare bygningskartet | Bolig visualisering |
| `detail.js`, `detail.css` | Boligdetaljer og solslideren | Utforskning av bolig · Sol filtrering som kjøper |
| `scenes.js` | Illustrasjonene av sol og utsikt | Sol filtrering som kjøper · Bolig visualisering |
| `endflow.js`, `endflow.css` | Sammenligning, rangering, kø og kvittering | Bolig sammenligning |
| *(ny fil)* | Skoler, barnehager, kollektiv osv. | Offentlig tilbud i nærheten |
| `assets/` | Prosjektbilde og skrifttypen DM Sans | |

Prøv å holde deg i filene til ditt backlog-element. Da unngår vi merge-konflikter.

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

## Definisjon av ferdig
En historie er ferdig når koden ligger i `main`, fungerer i nettleseren, er testet av minst én person utenfor teamet og godkjent av produkteier.
