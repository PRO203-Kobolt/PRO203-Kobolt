/* Eksempler på gangavstand fra hvert prosjekt. */
const tilbudPerProsjekt = {
  fjordtunet: [
    { kategori: "kollektiv", navn: "Bussholdeplass, linje 31", minutter: 2 },
    { kategori: "barnehage", navn: "Fjordtunet barnehage", minutter: 3 },
    { kategori: "butikk", navn: "Dagligvare", minutter: 4 },
    { kategori: "park", navn: "Turområde ved sjøen", minutter: 5 },
    { kategori: "skole", navn: "Strandveien skole (1.–7.)", minutter: 8 },
    { kategori: "lege", navn: "Legesenter", minutter: 10 }
  ],
  parkhagen: [
    { kategori: "park", navn: "Fellesparken", minutter: 1 },
    { kategori: "barnehage", navn: "Hagebyen barnehage", minutter: 4 },
    { kategori: "butikk", navn: "Nærbutikken på torget", minutter: 6 },
    { kategori: "kollektiv", navn: "Togstasjonen", minutter: 12 }
  ],
  teglverket: [
    { kategori: "park", navn: "Elvepromenaden", minutter: 2 },
    { kategori: "kollektiv", navn: "Bussholdeplass ved brua", minutter: 3 },
    { kategori: "butikk", navn: "Dagligvare på Tegltorget", minutter: 5 },
    { kategori: "skole", navn: "Barneskolen ved elva", minutter: 9 }
  ]
};

const tilbudIkoner = {
  barnehage: "🧸", skole: "🏫", kollektiv: "🚌",
  butikk: "🛒", lege: "🩺", park: "🌳"
};

function tilbudHTML() {
  const liste = tilbudPerProsjekt[prosjekt.id].map(s => `
    <li>
      <span class="ikon" aria-hidden="true">${tilbudIkoner[s.kategori] ?? "📍"}</span>
      <span class="navn">${trygg(s.navn)}</span>
      <span class="tid">${trygg(s.minutter)} min å gå</span>
    </li>`).join("");

  return `
    <section class="naerhet card" aria-label="Offentlig tilbud i nærheten">
      <h2>I nærheten</h2>
      <ul>${liste}</ul>
    </section>`;
}
