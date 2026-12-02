// Felles testdata for alle features. Oppfunnede boliger – ikke ekte data.
// Endringer her påvirker alle. Avtal endringer i standup før du gjør dem.
//
// solTimer: timer med direkte sol på balkong/stue (morgen, midt på dagen, kveld)
// utsikt:   kort tekst om hva man ser fra stua

const BOLIGER = [
  { id: "A101", etasje: 1, rom: 2, kvm: 48, pris: 4100000, markedspris: 4450000, status: "ledig",
    balkong: true,  himmelretning: "øst",  solTimer: { morgen: 3, dag: 1, kveld: 0 }, utsikt: "Mot gården" },
  { id: "A203", etasje: 2, rom: 3, kvm: 68, pris: 5350000, markedspris: 5800000, status: "ledig",
    balkong: true,  himmelretning: "sør",  solTimer: { morgen: 1, dag: 4, kveld: 2 }, utsikt: "Park og lekeplass" },
  { id: "B305", etasje: 3, rom: 2, kvm: 52, pris: 4500000, markedspris: 4850000, status: "solgt",
    balkong: false, himmelretning: "nord", solTimer: { morgen: 0, dag: 0, kveld: 1 }, utsikt: "Mot nabobygg" },
  { id: "B402", etasje: 4, rom: 4, kvm: 86, pris: 6900000, markedspris: 7450000, status: "ledig",
    balkong: true,  himmelretning: "vest", solTimer: { morgen: 0, dag: 2, kveld: 4 }, utsikt: "Byen og åsen" },
  { id: "C507", etasje: 5, rom: 3, kvm: 72, pris: 5900000, markedspris: 6400000, status: "ledig",
    balkong: true,  himmelretning: "sør",  solTimer: { morgen: 2, dag: 4, kveld: 3 }, utsikt: "Fjorden" },
  { id: "C701", etasje: 7, rom: 2, kvm: 55, pris: 4900000, markedspris: 5300000, status: "ledig",
    balkong: true,  himmelretning: "vest", solTimer: { morgen: 0, dag: 3, kveld: 4 }, utsikt: "Fjorden og byen" }
];

// Offentlige tilbud i nærheten av prosjektet (for "Offentlig tilbud i nærheten")
const NAERHET = [
  { type: "Skole",      navn: "Eksempel skole",      gangMin: 6 },
  { type: "Barnehage",  navn: "Eksempel barnehage",  gangMin: 3 },
  { type: "Kollektiv",  navn: "Trikkestopp",         gangMin: 4 },
  { type: "Butikk",     navn: "Dagligvare",          gangMin: 2 },
  { type: "Park",       navn: "Nærparken",           gangMin: 1 }
];
