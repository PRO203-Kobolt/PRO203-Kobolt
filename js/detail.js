/* The apartment view is shared by every selectable unit in the building. */
window.renderDetail = function renderDetail() {
  const apartment = lookup(state.active);
  if (!apartment) return btn("Til bygningskartet", "map", true);

  const selected = state.favorites.includes(apartment.id);
  const amenities = [apartment.rooms + " rom", apartment.area + " m²", apartment.floor + ". etasje"];
  if (apartment.balcony) amenities.push("Balkong");

  const timePresets = [[8, "Morgen"], [13, "Midt på dagen"], [17, "Ettermiddag"], [20, "Kveld"]];
  const presets = timePresets.map(([value, label]) =>
    `<button type="button" class="detail-preset${value === state.hour ? " active" : ""}"
      data-action="set-hour" data-hour="${value}" aria-pressed="${value === state.hour}">${label}</button>`
  ).join("");
  return `<div class="unit-detail">
    <section class="detail-visual card" aria-label="Sol og utsikt">
      <div class="detail-canvas-wrap">
        <canvas id="sun-view" role="img" aria-label="Illustrert utsikt fra bolig ${trygg(apartment.id)} i ${trygg(apartment.floor)}. etasje. ${trygg(apartment.view)}."></canvas>
        <span class="detail-view-label">${icon("layers")} Utsikt fra ${trygg(apartment.floor)}. etasje</span>
      </div>
      <div class="detail-time-controls">
        <div class="detail-time-heading">
          <label for="sun-hour">${icon("sun")} Sol gjennom dagen</label>
          <output id="sun-time" for="sun-hour">${String(state.hour).padStart(2, "0")}:00</output>
        </div>
        <input id="sun-hour" type="range" min="8" max="20" step="1" value="${state.hour}" aria-label="Klokkeslett for solillustrasjonen">
        <div class="detail-range-labels"><span>08:00</span><span>14:00</span><span>20:00</span></div>
        <div class="detail-presets" role="group" aria-label="Velg tidspunkt">${presets}</div>
      </div>
    </section>
    <section class="detail-facts card" aria-label="Boligopplysninger">
      <div>
        <p class="eyebrow">Leilighet</p>
        <h2>${trygg(apartment.id)}</h2>
        <p class="detail-amenities">${trygg(amenities.join(" · "))}</p>
        ${boligforklaring(apartment, "detail-amenities")}
      </div>
      <dl class="detail-values">
        <div><dt>Pris</dt><dd class="detail-price">${money(apartment.price)}</dd></div>
        <div><dt>Solforhold</dt><dd>${sunName(apartment.sun)}</dd></div>
        <div><dt>Utsikt</dt><dd>${trygg(apartment.view)}</dd></div>
      </dl>
      <div class="detail-actions">
        <button type="button" class="btn detail-favorite${selected ? " secondary" : ""}" data-action="favorite" data-id="${trygg(apartment.id)}" aria-pressed="${selected}">
          ${icon(selected ? "check" : "heart")} ${selected ? "Fjern fra favoritter" : "Legg til i favoritter"}
        </button>
        ${favoriteActions()}
        <button type="button" class="detail-back" data-action="map">${icon("left")} Tilbake til kartet</button>
      </div>
    </section>
  </div>
  ${tilbudHTML()}`;
};
