# Boligvelgeren – Team Kobolt (PRO203)

Prototype av Boligvelgeren for EIER AS. Ren HTML, CSS og JavaScript – ingen installasjon.

## Kjør prosjektet
Åpne `index.html` i nettleseren. Med VS Code: høyreklikk → *Open with Live Server*.

## Struktur
| Fil | Backlog-element |
|---|---|
| `js/data.js` | Felles testdata (alle) |
| `js/filtrering.js` | Bolig filtrering |
| `js/sol.js` | Sol filtrering som kjøper |
| `js/visualisering.js` | Bolig visualisering / Utforskning av bolig |
| `js/sammenligning.js` | Bolig sammenligning |
| `js/naerhet.js` | Offentlig tilbud i nærheten |
| `js/app.js` | Starter alt – hold den liten |

Én feature = én fil. Da jobber vi sjelden i samme kode og unngår merge-konflikter.

## Arbeidsregler
1. **Aldri push direkte til `main`.**
2. Start hver oppgave med å hente siste versjon:
   ```
   git checkout main
   git pull
   git checkout -b feature/navn-på-oppgave
   ```
3. Commit ofte med korte, beskrivende meldinger:
   ```
   git add .
   git commit -m "Legg til filter på makspris"
   git push -u origin feature/navn-på-oppgave
   ```
4. Lag en **pull request** på GitHub. **En annen** på teamet ser over og godkjenner før merge.
5. Etter merge: slett grenen, og flytt oppgaven til *Done* i Scrumwise.
6. Endringer i `data.js`, `index.html` eller `style.css` som påvirker andre: si fra i standup/Discord først.

## Definisjon av ferdig
En historie er ferdig når koden ligger i `main`, fungerer i nettleseren, er testet av minst én person utenfor teamet og godkjent av produkteier.
