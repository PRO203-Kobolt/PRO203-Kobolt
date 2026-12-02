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

const specialUnits = {
  "5A": [4900000, 59, "evening", "Fjorden og åsene", "Større areal, sjuende etasje og vestvendt balkong gir høyere pris enn de mindre boligene mot gårdsrommet."],
  "3C": [4500000, 55, "morning", "Tunet og nabobygget", "Tredje etasje gir mer utsyn enn i første. Boligen vender mot gårdsrommet og har sol tidlig på dagen."],
  "2B": [4100000, 50, "day", "Det grønne gårdsrommet", "Denne toromsen i første etasje har mindre areal og mer skjermet utsyn mot gårdsrommet."],
  "4D": [4700000, 56, "evening", "Tunet mot vest", "Vestvendt balkong og fjerde etasje trekker prisen opp sammenlignet med de lavere boligene."],
  "6B": [4800000, 57, "day", "Åsene over nabotakene", "Sjette etasje gir friere sikt over takene. Balkongen får mest lys midt på dagen."]
};

function fjordtunetBolig(floor, slot) {
  const baseId = floor + "ABCD"[slot];
  const id = ({"7A":"5A","5A":"7A","1B":"2B","2B":"1B"})[baseId] || baseId;
  const sample = specialUnits[id];
  const windowOnly = id === "1D" || id === "2C";
  const rooms = sample || windowOnly ? 2 : [3, 4, 2, 3][(floor + slot) % 4];
  const area = sample ? sample[1] : rooms * 18 + floor + slot;
  const sun = sample ? sample[2] : ["morning", "day", "evening"][slot % 3];
  const view = sample ? sample[3] : (floor > 4 ? "Takene og åsene" : floor > 2 ? "Byggene rundt tunet" : "Det grønne gårdsrommet");
  const price = sample ? sample[0] : windowOnly ? 3700000 + floor * 150000 : (rooms === 2 ? 5000000 : 3900000 + rooms * 450000) + floor * 85000 + slot * 50000;
  const balcony = !windowOnly && (Boolean(sample) || (floor + slot) % 5 !== 0);
  const reason = sample ? sample[4] : `Eksempelprisen tar hensyn til ${area} m² i ${floor}. etasje. ${balcony ? "Boligen har egen balkong." : "Her er det utsyn fra vinduet i stuen."}`;
  return {id, floor, slot, rooms, area, sun, view, price, balcony, reason};
}

function boligFraPlan(prosjekt, floor, slot) {
  const [rooms, area, grunnpris, sun, view] = prosjekt.plan[slot];
  const id = prosjekt.oppgang + floor + "0" + (slot + 1);
  const price = grunnpris + (floor - 1) * prosjekt.etasjetillegg;
  const balcony = slot !== 1 || floor > 1;
  const reason = `Prisen tar utgangspunkt i ${area} m² og plasseringen i ${floor}. etasje. Boligen vender mot ${view.toLowerCase()}.`;
  return {id, floor, slot, rooms, area, sun, view, price, balcony, reason};
}

function lagBoliger(prosjekt) {
  const boliger = [];
  for (let floor = 1; floor <= prosjekt.etasjer; floor++) {
    for (let slot = 0; slot < 4; slot++) {
      boliger.push(prosjekt.plan ? boligFraPlan(prosjekt, floor, slot) : fjordtunetBolig(floor, slot));
    }
  }
  return boliger;
}
