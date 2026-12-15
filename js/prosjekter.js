"use strict";

// Alle tre er fiktive boligprosjekter med fire leiligheter i hver etasje.
const PROSJEKTER = [
  {
    id: "fjordtunet", navn: "Fjordtunet", sted: "Oslo", bygg: "Bygg A", etasjer: 7,
    samletForside: true,
    // Bygningen på forsiden. Hjørnene er der boligene ligger i bildet (0–1): øverst til venstre, øverst til høyre, nederst til høyre, nederst til venstre.
    // Kolonnene er skillene mellom de fire boligene i en etasje. Forhold er bredden delt på høyden til en bolig.
    bygning: {
      data: "js/fjordbilder.js", navn: "FJORDBILDER", forhold: 2.35,
      hjorner: [[.41352, .21745], [.80850, .26497], [.80850, .75326], [.41352, .78646]], kolonner: [0, 1.07, 2.05, 3, 4],
      alt: "Fjordtunet ved fjorden i kveldslys, med syv etasjer og fire leiligheter i hver"
    },
    bilde: "assets/fjordtunet-ny.webp", bildeAlt: "Leiligheter med verandaer i tre ved fjorden i kveldslys",
    beskrivelse: "Leiligheter ved fjorden der alle har egen veranda.",
    frist: "15. jan. kl. 12.00", koPlass: 12
  },
  {
    id: "parkhagen", navn: "Parkhagen", sted: "Lillestrøm", bygg: "Hagehuset", etasjer: 4,
    samletForside: true,
    bygning: {
      data: "js/parkhagenbilder.js", navn: "PARKHAGENBILDER", forhold: 1.95,
      hjorner: [[.41061, .30143], [.80487, .32161], [.80487, .69661], [.41061, .71354]], kolonner: [0, 1.083, 2.083, 3.04, 4],
      alt: "Parkhagen i kveldslys, et trehus i en hage med fire etasjer og fire leiligheter i hver"
    },
    bilde: "assets/parkhagen-ny.webp", bildeAlt: "Leiligheter i tre med dype verandaer i en hage med bjørketrær",
    beskrivelse: "Fire etasjer med trehusbebyggelse rundt en felles hage.",
    frist: "20. jan. kl. 14.00", koPlass: 6,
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
    samletForside: true,
    bygning: {
      data: "js/teglverketbilder.js", navn: "TEGLVERKETBILDER", forhold: 2,
      hjorner: [[.41969, .17904], [.79033, .27563], [.79033, .67295], [.41969, .6901]], kolonner: [0, .996, 2.02, 3.058, 4],
      alt: "Teglverket ved elva i Drammen i kveldslys, med fem etasjer og fire leiligheter i hver"
    },
    bilde: "assets/teglverket-ny.webp", bildeAlt: "Boligkvartal i rød tegl med svarte balkonger ved elva",
    beskrivelse: "Et teglsteinskvartal med leiligheter ved elvepromenaden.",
    frist: "22. jan. kl. 12.00", koPlass: 9,
    oppgang: "T", etasjetillegg: 80000,
    plan: [
      [3, 68, 4490000, "day", "Elvepromenaden"],
      [2, 48, 3650000, "morning", "Tegltorget"],
      [2, 55, 3990000, "evening", "Bakgården"],
      [4, 86, 5680000, "evening", "Elva"]
    ]
  }
].map(prosjekt => ({...prosjekt, antallBoliger: prosjekt.etasjer * 4}));

// Prosjektet som er valgt i adressen.
const prosjektId = new URLSearchParams(location.search).get("prosjekt") ?? "fjordtunet";
const prosjekt = PROSJEKTER.find(p => p.id === prosjektId) || PROSJEKTER[0];

const specialUnits = {
  "701": [4900000, 59, "evening", "Fjorden og åsene", "Større areal, sjuende etasje og vestvendt balkong gir høyere pris enn de mindre boligene lenger ned."],
  "303": [4500000, 55, "morning", "Fjorden og tretoppene", "Tredje etasje gir mer utsyn enn i første. Boligen har sol tidlig på dagen."],
  "102": [4100000, 50, "day", "Strandkanten og fjorden", "Denne toromsen i første etasje har mindre areal og ligger nær strandkanten."],
  "404": [4700000, 56, "evening", "Fjorden i vest", "Vestvendt balkong og fjerde etasje trekker prisen opp sammenlignet med de lavere boligene."],
  "602": [4800000, 57, "day", "Fjorden og holmene", "Sjette etasje gir friere sikt over fjorden. Balkongen får mest lys midt på dagen."]
};

function bolignummer(floor, slot) {
  return String(100 * floor + slot + 1);
}

// Fire boliger i Fjordtunet hadde en bokstavkode som avvek fra plasseringen.
const gamleKoder = {"701": "5A", "501": "7A", "102": "2B", "202": "1B"};

function fjordtunetBolig(floor, slot) {
  const id = bolignummer(floor, slot);
  const previousId = gamleKoder[id] ?? floor + "ABCD"[slot];
  const sample = specialUnits[id];
  const windowOnly = id === "104" || id === "203";
  const rooms = sample || windowOnly ? 2 : [3, 4, 2, 3][(floor + slot) % 4];
  const area = sample ? sample[1] : rooms * 18 + floor + slot;
  const sun = sample ? sample[2] : ["morning", "day", "evening"][slot % 3];
  const view = sample ? sample[3] : (floor > 4 ? "Fjorden og åsene" : floor > 2 ? "Fjorden og tretoppene" : "Strandkanten og fjorden");
  const price = sample ? sample[0] : windowOnly ? 3700000 + floor * 150000 : (rooms === 2 ? 5000000 : 3900000 + rooms * 450000) + floor * 85000 + slot * 50000;
  const balcony = true; // Alle boligene har veranda på det nye bildet.
  const reason = sample ? sample[4] : `Eksempelprisen tar hensyn til ${area} m² i ${floor}. etasje. ${balcony ? "Boligen har egen balkong." : "Her er det utsyn fra vinduet i stuen."}`;
  return {id, previousId, floor, slot, rooms, area, sun, view, price, balcony, reason};
}

function boligFraPlan(prosjekt, floor, slot) {
  const [rooms, area, grunnpris, sun, view] = prosjekt.plan[slot];
  const id = bolignummer(floor, slot);
  const previousId = prosjekt.oppgang + id;
  const price = grunnpris + (floor - 1) * prosjekt.etasjetillegg;
  const balcony = true; // Alle boligene har veranda på bildene.
  const reason = `Prisen tar utgangspunkt i ${area} m² og plasseringen i ${floor}. etasje. Boligen vender mot ${view.toLowerCase()}.`;
  return {id, previousId, floor, slot, rooms, area, sun, view, price, balcony, reason};
}

// Anslått markedspris i eksempeldataene: pris + 12 %, rundet til nærmeste 10 000 kr (samme regel som i supabase/seed.sql).
const anslaattMarkedspris = pris => Math.round(pris * 1.12 / 10000) * 10000;

function lagBoliger(prosjekt) {
  const boliger = [];
  for (let floor = 1; floor <= prosjekt.etasjer; floor++) {
    for (let slot = 0; slot < 4; slot++) {
      boliger.push(medDatabasedata(prosjekt, prosjekt.plan ? boligFraPlan(prosjekt, floor, slot) : fjordtunetBolig(floor, slot)));
    }
  }
  return boliger;
}

// Prosjekter og boliger fra Supabase.
// Dataene over er reserve: de brukes når db er null (uten nett) eller hentingen feiler.
// Det som hører til bildene og 3D-scenene (bilde, bygning, etasjer, plassering) står
// fortsatt her, fordi koordinatene i bygning.hjorner er laget for akkurat de bildene.
// En bolig i appen kobles til raden i databasen med prosjekt_id og kode (= previousId).
let databaseBoliger = null; // "prosjekt_id|kode" -> rad fra boliger

const fristFormat = new Intl.DateTimeFormat("nb-NO", {day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Oslo"});
function formaterFrist(tidspunkt) {
  const del = Object.fromEntries(fristFormat.formatToParts(new Date(tidspunkt)).map(d => [d.type, d.value]));
  return `${del.day}. ${del.month} kl. ${del.hour}.${del.minute}`; // f.eks. «27. nov. kl. 12.00»
}

function medDatabasedata(prosjekt, bolig) {
  const rad = databaseBoliger?.get(prosjekt.id + "|" + bolig.previousId);
  if (!rad) return {...bolig, marketPrice: anslaattMarkedspris(bolig.price)};
  return {
    ...bolig,
    // Utsikt, balkong og tekster står her på siden, fordi de er skrevet til de nye bildene. Databasen har de gamle.
    rooms: rad.rom, area: rad.areal, price: rad.pris, sun: rad.sol,
    marketPrice: rad.markedspris ?? anslaattMarkedspris(rad.pris)
  };
}

// Svarer true hvis dataene kom fra Supabase, false hvis de faste dataene brukes.
async function hentProsjektdata() {
  if (typeof db === "undefined" || !db) return false;
  try {
    const tidsfrist = AbortSignal.timeout(4000);
    const [prosjekter, boliger] = await Promise.all([
      db.from("prosjekter").select("id, navn, sted, bygg, beskrivelse, frist, ko_plass").abortSignal(tidsfrist),
      db.from("boliger").select("prosjekt_id, kode, rom, areal, pris, markedspris, sol, utsikt, balkong, prisforklaring").abortSignal(tidsfrist)
    ]);
    if (prosjekter.error) throw prosjekter.error;
    if (boliger.error) throw boliger.error;
    for (const rad of prosjekter.data) {
      const prosjekt = PROSJEKTER.find(p => p.id === rad.id);
      if (!prosjekt) continue; // prosjekter uten bilder og 3D-oppsett her kan ikke vises
      Object.assign(prosjekt, {
        navn: rad.navn, sted: rad.sted, bygg: rad.bygg,
        frist: new Date(rad.frist) > new Date() ? formaterFrist(rad.frist) : prosjekt.frist, // en utløpt frist i databasen skal ikke skjule den nye
        koPlass: rad.ko_plass ?? prosjekt.koPlass
      });
    }
    databaseBoliger = new Map(boliger.data.map(rad => [rad.prosjekt_id + "|" + rad.kode, rad]));
    return true;
  } catch (error) {
    console.warn("Bruker de faste boligdataene fordi hentingen fra Supabase feilet:", error);
    return false;
  }
}
