// Feature: Offentlig tilbud i nærheten
// Ansvarlig: [navn]
// Viser skoler, barnehager, kollektiv osv. fra NAERHET i data.js.

function initNaerhet() {
  const el = document.getElementById("naerhet-innhold");
  el.innerHTML = "<ul>" + NAERHET.map((n) =>
    `<li><strong>${n.type}:</strong> ${n.navn} – ${n.gangMin} min å gå</li>`
  ).join("") + "</ul>";
}
