// Feature: Bolig visualisering + Utforskning av bolig
// Ansvarlig: [navn]
// Viser boligene som kort. Utvid med plantegning/modell når dere kommer dit.

function visBoliger(liste) {
  const el = document.getElementById("bolig-liste");
  if (liste.length === 0) {
    el.innerHTML = "<p>Ingen boliger passer filteret.</p>";
    return;
  }
  el.innerHTML = liste.map((b) => `
    <article class="bolig-kort" data-id="${b.id}">
      <h3>Leilighet ${b.id}</h3>
      <p>${b.rom} rom · ${b.kvm} m² · ${b.etasje}. etasje</p>
      <p class="pris">${formatKr(b.pris)}</p>
      <p>Du sparer ${formatKr(b.markedspris - b.pris)} mot markedspris</p>
      <p>Utsikt: ${b.utsikt}</p>
      <p class="status-${b.status}">${b.status === "ledig" ? "Ledig" : "Solgt"}</p>
    </article>
  `).join("");
}
