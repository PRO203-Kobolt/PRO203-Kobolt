"use strict";

// Alle tre er fiktive boligprosjekter med fire leiligheter i hver etasje.
const PROSJEKTER = [
  {
    id: "fjordtunet", navn: "Fjordtunet", sted: "Oslo", bygg: "Bygg A", etasjer: 7,
    bilde: "assets/fjordtunet.webp", bildeAlt: "Leiligheter med balkonger mot fjorden i kveldssol",
    beskrivelse: "Leiligheter ved fjorden med balkonger og et skjermet gårdsrom.",
    frist: "27. nov. kl. 12.00", koPlass: 12
  },
  {
    id: "parkhagen", navn: "Parkhagen", sted: "Lillestrøm", bygg: "Hagehuset", etasjer: 4,
    bilde: "assets/parkhagen.webp", bildeAlt: "Leiligheter i tre rundt en park med store trær",
    beskrivelse: "Fire etasjer med trehusbebyggelse rundt en felles hage.",
    frist: "4. des. kl. 14.00", koPlass: 6,
    oppgang: "P", etasjetillegg: 65000,
    // Rom, areal i m², pris i første etasje, solforhold og utsikt for hver plass på kartet.
    plan: [
      [2, 45, 3550000, "morning", "Frukthagen"],
      [3, 64, 4380000, "day", "Parken"],
      [4, 82, 5350000, "evening", "Trekronene"],
      [2, 52, 3900000, "evening", "Fellesgården"]
    ]
  },
  {
    id: "teglverket", navn: "Teglverket", sted: "Drammen", bygg: "Elvehuset", etasjer: 5,
    bilde: "assets/teglverket.webp", bildeAlt: "Boligkvartal i rød tegl med brede vindusflater",
    beskrivelse: "Et teglsteinskvartal med leiligheter ved elvepromenaden.",
    frist: "11. des. kl. 12.00", koPlass: 9,
    oppgang: "T", etasjetillegg: 80000,
    plan: [
      [3, 68, 4490000, "day", "Elvepromenaden"],
      [2, 48, 3650000, "morning", "Tegltorget"],
      [2, 55, 3990000, "evening", "Bakgården"],
      [4, 86, 5680000, "evening", "Elva"]
    ]
  }
].map(prosjekt => ({...prosjekt, antallBoliger: prosjekt.etasjer * 4}));
