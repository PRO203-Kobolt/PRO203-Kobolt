"use strict";

const prosjektliste = document.querySelector("#prosjektliste");
const kortmal = document.querySelector("#prosjektkort");
const direktevalg = new URLSearchParams(location.search).get("prosjekt");

function boligvelgerLenke(id) {
  return "boligvelger.html?prosjekt=" + encodeURIComponent(id);
}

if (PROSJEKTER.some(prosjekt => prosjekt.id === direktevalg)) {
  location.replace(boligvelgerLenke(direktevalg));
}

function leggTilProsjektkort(prosjekt) {
  const kort = kortmal.content.cloneNode(true);
  const tekst = (velger, innhold) => { kort.querySelector(velger).textContent = innhold; };
  const lavestePris = Math.min(...lagBoliger(prosjekt).map(bolig => bolig.price));
  const dag = kort.querySelector(".prosjektdag");
  dag.src = `assets/forside/${prosjekt.id}.webp`;
  dag.alt = prosjekt.bildeAlt;
  kort.querySelector(".prosjektlys").src = `assets/forside/${prosjekt.id}-lys.webp`;
  tekst("h3", prosjekt.navn);
  tekst(".prosjektsted", prosjekt.sted);
  tekst("p", prosjekt.beskrivelse);
  tekst(".antall", prosjekt.antallBoliger + " boliger");
  tekst(".pris", "Fra " + new Intl.NumberFormat("nb-NO").format(lavestePris) + " kr");
  tekst(".frist", "Velg innen " + prosjekt.frist);
  const lenke = kort.querySelector("a");
  lenke.href = boligvelgerLenke(prosjekt.id);
  lenke.setAttribute("aria-label", "Velg bolig i " + prosjekt.navn);
  prosjektliste.append(kort);
}

// Kortene tegnes når dataene er hentet fra Supabase, eller med de faste dataene hvis det feiler.
hentProsjektdata().then(() => PROSJEKTER.forEach(leggTilProsjektkort));
