(function () {
  "use strict";

  function option(value, label, selected) {
    return '<option value="' + trygg(value) + '"' + (String(selected) === value ? ' selected' : '') + '>' + trygg(label) + '</option>';
  }

  function apartmentRow(unit) {
    const saved = state.favorites.includes(unit.id);
    return `<li class="map-result">
      <button class="map-result-open" type="button" data-action="detail" data-id="${trygg(unit.id)}" aria-label="Åpne bolig ${trygg(unit.id)}, ${money(unit.price)}">
        <span class="map-result-top"><strong>Bolig ${trygg(unit.id)}</strong><span>${money(unit.price)}</span></span>
        <span class="map-result-info">${trygg(unit.rooms)} rom <span>·</span> ${trygg(unit.area)} m² <span>·</span> ${trygg(unit.floor)}. etasje <span>·</span> ${sunName(unit.sun)}</span>
      </button>
      <button class="map-save${saved ? ' is-saved' : ''}" type="button" data-action="favorite" data-id="${trygg(unit.id)}" aria-pressed="${saved}" aria-label="${saved ? 'Fjern bolig '+trygg(unit.id)+' fra favoritter' : 'Legg bolig '+trygg(unit.id)+' i favoritter'}">${icon('heart')}</button>
    </li>`;
  }

  window.renderMap = function () {
    const filtered = matches();
    const { rooms, price, minArea, sun, balcony } = state.filters;
    const active = hasActiveFilters(state.filters);
    const savedCount = state.favorites.length;
    const roomsMenu = [['all','Alle romtyper'], ...roomChoices().map(v => [v, v + ' rom'])];
    const priceMenu = [['all','Alle priser'],['4500000','4,5 mill. kr'],['5000000','5 mill. kr'],['6000000','6 mill. kr']];
    if (price !== 'all' && !priceChoices.includes(price)) priceMenu.push([price, money(Number(price))]);
    const areas = minArea !== 'all' && !minAreas.includes(minArea) ? [...minAreas, minArea] : minAreas;
    const results = filtered.length
      ? '<ul class="map-results-list" aria-label="Boliger sortert etter pris">' + filtered.map(apartmentRow).join('') + '</ul>'
      : '<div class="map-no-results"><strong>Ingen boliger passer akkurat nå.</strong><p>Prøv en høyere makspris eller færre filtre.</p><button type="button" class="map-reset" data-action="clear-filters">Nullstill filtre</button></div>';
    return `<section class="apartment-map-step" aria-label="Velg bolig i bygget">
      <div class="map-filterbar">
        <label class="map-select"><span>Antall rom</span><select aria-label="Antall rom" data-filter="rooms">${roomsMenu.map(([v,l])=>option(v,l,rooms)).join('')}</select></label>
        <label class="map-select"><span>Makspris</span><select aria-label="Makspris" data-filter="price">${priceMenu.map(([v,l])=>option(v,l,price)).join('')}</select></label>
        <label class="map-select"><span>Minste areal</span><select data-filter="minArea">${option('all','Alle størrelser',minArea)}${areas.map(v => option(v, v.replace('.', ',') + ' m²', minArea)).join('')}</select></label>
        <label class="map-select"><span>Solforhold</span><select data-filter="sun">${option('all','Alle solforhold',sun)}${sunChoices.map(v => option(v, sunName(v), sun)).join('')}</select></label>
        <label class="map-check"><input type="checkbox" data-filter="balcony"${balcony ? ' checked' : ''}> Balkong</label>
        <button type="button" class="map-reset" data-action="clear-filters"${active ? '' : ' disabled'}>Nullstill filtre</button>
      </div>
      <details class="map-exact">
        <summary>Skriv inn egen pris eller eget areal</summary>
        <form id="egne-grenser">
          <label class="map-select">Makspris i kroner <input name="pris" type="number" min="0" max="${Number.MAX_SAFE_INTEGER}" step="1" placeholder="Alle priser" value="${trygg(price === 'all' ? '' : price)}"></label>
          <label class="map-select">Minste areal i m² <input name="areal" type="number" min="0" step="any" placeholder="Alle størrelser" value="${trygg(minArea === 'all' ? '' : minArea)}"></label>
          <button class="btn secondary" type="submit">Bruk grensene</button>
        </form>
      </details>
      <div class="map-columns">
        <section class="map-figure" aria-label="Fasade med valgbare leiligheter">
          <div id="building-map"></div>
          <div class="map-figure-caption"><span class="map-key"><i></i> Passer valgene dine</span><span class="map-key"><i class="map-key-other"></i> Øvrige boliger</span></div>
        </section>
        <section class="map-results" aria-label="Liste over aktuelle boliger">
          <div class="map-results-head"><h2>${filtered.length} ${filtered.length === 1 ? 'bolig' : 'boliger'}</h2><span>Laveste pris først</span></div>
          ${results}
        </section>
      </div>
      <div class="map-footer">
        <span class="map-favorites-count">${icon('heart')} ${savedCount} ${savedCount === 1 ? 'favoritt' : 'favoritter'}</span>
        ${savedCount
          ? `<div class="map-actions">${favoriteActions()}</div>`
          : '<span class="map-hint">Legg til en bolig for å gå videre.</span>'}
      </div>
    </section>`;
  };

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.id !== 'egne-grenser') return;
    event.preventDefault();
    state.filters.price = readLimit(form.elements.pris.value, true);
    state.filters.minArea = readLimit(form.elements.areal.value, false);
    refreshControl('[data-filter="price"]');
    notify(`${matches().length} treff i bygget.`);
  });
})();
