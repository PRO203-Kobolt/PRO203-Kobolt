/* Offentlig tilbud i nærheten av Fjordtunet (eksempeldata) */
const tilbudData = [
  { kategori: "barnehage", navn: "Fjordtunet barnehage", minutter: 3 },
  { kategori: "skole", navn: "Strandveien skole (1.–7.)", minutter: 8 },
  { kategori: "kollektiv", navn: "Bussholdeplass, linje 31", minutter: 2 },
  { kategori: "butikk", navn: "Dagligvare", minutter: 4 },
  { kategori: "lege", navn: "Legesenter", minutter: 10 },
  { kategori: "park", navn: "Turområde ved sjøen", minutter: 5 }
].sort((a, b) => a.minutter - b.minutter);

const tilbudIkoner = {
  barnehage: "🧸", skole: "🏫", kollektiv: "🚌",
  butikk: "🛒", lege: "🩺", park: "🌳"
};

function tilbudHTML() {
  const liste = tilbudData.map(s => `
    <li>
      <span class="ikon" aria-hidden="true">${tilbudIkoner[s.kategori] ?? "📍"}</span>
      <span class="navn">${s.navn}</span>
      <span class="tid">${s.minutter} min å gå</span>
    </li>`).join("");

  return `
    <section class="naerhet card" aria-label="Offentlig tilbud i nærheten">
      <h2>I nærheten</h2>
      <ul>${liste}</ul>
    </section>`;
}