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

for (const prosjekt of PROSJEKTER) {
  const kort = kortmal.content.cloneNode(true);
  const lenke = kort.querySelector("a");
  lenke.href = boligvelgerLenke(prosjekt.id);
  lenke.setAttribute("aria-label", "Åpne boligvelgeren for " + prosjekt.navn + " i " + prosjekt.sted);
  kort.querySelector("img").src = prosjekt.bilde;
  kort.querySelector(".prosjektsted").textContent = prosjekt.sted;
  kort.querySelector("h2").textContent = prosjekt.navn;
  kort.querySelector("p").textContent = prosjekt.beskrivelse;
  prosjektliste.append(kort);
}
