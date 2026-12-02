// Feature: Sol filtrering som kjøper
// Ansvarlig: [navn]
// TODO: slider morgen → dag → kveld som viser hvilke boliger som har sol. Bruk BOLIGER[i].solTimer.

function initSol() {
  const el = document.getElementById("sol-innhold");
  el.innerHTML = "<p><em>Kommer: solslider fra morgen til kveld.</em></p>";
}
