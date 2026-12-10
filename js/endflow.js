/* End screens share the ordered favourite IDs with the building map. */
(() => {
  function escape(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  }

  function apartments() {
    return state.favorites.map(id => lookup(id)).filter(Boolean);
  }

  function emptyFavorites() {
    return `<section class="ef-empty card">
      <span class="ef-empty-icon" aria-hidden="true">${icon('heart')}</span>
      <h2>Hvilke boliger liker du?</h2>
      <p>Åpne en bolig i kartet og legg den i favoritter for å gå videre.</p>
      ${btn('Til boligkartet', 'map')}
    </section>`;
  }

  function facts(apt) {
    const values = [
      ['Etasje', apt.floor + '. etasje'],
      ['Solforhold', sunName(apt.sun)],
      ['Utsikt', apt.view]
    ];
    return values.map(([term, value]) =>
      `<div><dt>${escape(term)}</dt><dd>${escape(value)}</dd></div>`).join('');
  }

  function comparisonCard(apt) {
    const unit = escape(apt.id);
    return `<article class="ef-compare-card">
      <div class="ef-preview"><canvas class="apt-preview" width="512" height="250" data-id="${unit}" role="img" aria-label="Illustrert utsikt fra bolig ${unit}"></canvas></div>
      <div class="ef-compare-info">
        <div class="ef-unit-heading"><h2>Bolig ${unit}</h2><button class="map-save is-saved" type="button" data-action="favorite" data-id="${unit}" aria-pressed="true" aria-label="Fjern bolig ${unit} fra favoritter">${icon('heart')}</button></div>
        <p class="ef-dimensions">${escape(apt.rooms)} rom · ${escape(apt.area)} m²</p>
        <p class="ef-price">${escape(money(apt.price))}</p>
        <dl class="ef-facts">${facts(apt)}</dl>
        <div class="ef-reason"><strong>Om prisen</strong><p>${escape(apt.reason)}</p></div>
        <button class="ef-text-button" type="button" data-action="detail" data-id="${unit}" aria-label="Se bolig ${unit}">Se boligen ${icon('arrow')}</button>
      </div>
    </article>`;
  }

  window.renderCompare = function renderCompare() {
    const list = apartments();
    if (!list.length) return emptyFavorites();
    return `<div class="ef-comparison" aria-label="Valgte boliger">${list.map(comparisonCard).join('')}</div>
      <div class="ef-actions">
        ${btn(list.length < 3 ? 'Finn flere boliger' : 'Til boligkartet', 'map', true)}
        ${btn('Ranger favorittene', 'rank')}
      </div>`;
  };

  function moveButton(direction, apt, disabled) {
    const verb = direction === 'up' ? 'opp' : 'ned';
    const label = `Flytt bolig ${escape(apt.id)} ${verb}`;
    return `<button class="ef-move" type="button" data-action="${direction}" data-id="${escape(apt.id)}"
      aria-label="${label}" title="${label}" ${disabled ? 'disabled' : ''}>${icon(direction)}</button>`;
  }

  function rankedRow(apt, index, total, editable) {
    const unit = escape(apt.id);
    const controls = editable
      ? `<div class="ef-move-pair">${moveButton('up', apt, index === 0)}${moveButton('down', apt, index === total - 1)}</div>`
      : '';
    return `<li class="ef-rank-row" ${editable ? `data-rank-id="${unit}"` : ''}>
      ${editable ? '<span class="ef-grip" aria-hidden="true"></span>' : ''}
      <span class="ef-number" aria-label="${index + 1}. valg">${index + 1}</span>
      <div class="ef-row-content"><strong>Bolig ${unit}</strong><span>${escape(apt.floor)}. etasje · ${escape(sunName(apt.sun))}</span></div>
      <span class="ef-row-price">${escape(money(apt.price))}</span>
      ${controls}
    </li>`;
  }

  function selectedHome(apt) {
    return `<div class="ef-selected-home">
      <div class="ef-row-content">
        <strong>Bolig ${escape(apt.id)}</strong>
        <span>${apt.rooms} rom · ${apt.area} m² · ${apt.floor}. etasje</span>
      </div>
      <span class="ef-row-price">${escape(money(apt.price))}</span>
    </div>`;
  }

  function queueCard() {
    return `<aside class="ef-queue">
      <span class="ef-queue-icon" aria-hidden="true">${icon('layers')}</span>
      <h2>Slik fordeles boligene</h2>
      <p>Kjøpere med lengre ansiennitet blir vurdert først. I dette eksempelet er du <strong>nummer ${prosjekt.koPlass} i køen</strong>.</p>
      <div class="ef-queue-line" aria-hidden="true"><span>1</span><i></i><span>…</span><i></i><span>${prosjekt.koPlass - 1}</span><i></i><strong>${prosjekt.koPlass}</strong><i></i><span>${prosjekt.koPlass + 1}</span></div>
      <p>Når det blir din tur, sjekkes førstevalget ditt først. Er boligen tatt, går turen videre til neste bolig på listen din.</p>
    </aside>`;
  }

  window.renderReview = function renderReview() {
    const list = apartments();
    if (!list.length) return emptyFavorites();
    if (list.length === 1) {
      return `<section class="ef-single ef-order-card" aria-labelledby="single-choice">
        <h2 id="single-choice">Boligen du har valgt</h2>
        ${selectedHome(list[0])}
        <div class="ef-actions">${btn('Endre boligvalget', 'map', true)}${btn('Send inn boligvalget', 'submit')}</div>
      </section>`;
    }
    const back = state.visited.includes(4)
      ? btn('Til sammenligning', 'compare', true)
      : btn('Tilbake til kartet', 'map', true);
    return `<div class="ef-rank-layout">
      ${queueCard()}
      <section class="ef-order-card">
        <h2>Din ønskeliste</h2>
        <p>Sett boligen du helst vil ha øverst. Dra en rad eller bruk pilene.</p>
        <ol class="ef-rank-list">${list.map((apt, i) => rankedRow(apt, i, list.length, true)).join('')}</ol>
      </section>
    </div>
    <div class="ef-actions">${back}${btn('Send inn boligvalget', 'submit')}</div>`;
  };

  function allocationsFor(list) {
    // Fix which homes are taken independently of the buyer's order. Include the
    // storyboard homes when selected, and adapt to a different set of favourites.
    const baseIds = prosjekt.id === 'fjordtunet' ? ['701', '303', '102'] : [];
    const chosenIds = list.map(apt => apt.id);
    // Keep the simulated allocation examples stable for saved receipts from the first prototype.
    const byOriginalId = list.slice().sort((a, b) => a.previousId.localeCompare(b.previousId));
    const fixedOrder = [...new Set([
      ...baseIds.filter(id => chosenIds.includes(id)),
      ...byOriginalId.map(apt => apt.id),
      ...baseIds
    ])];
    const [first, second] = fixedOrder;
    return [
      {title: 'Alle er ledige', taken: []},
      {title: first + ' er tatt', taken: [first]},
      {title: first + ' og ' + second + ' er tatt', taken: [first, second]}
    ].map(example => ({
      title: example.title,
      choice: list.findIndex(apt => !example.taken.includes(apt.id))
    }));
  }

  function allocationExample(example, list) {
    const result = example.choice < 0
      ? 'Alle boligene på listen din er tatt.'
      : `Bolig ${escape(list[example.choice].id)} · ditt ${example.choice + 1}. valg`;
    return `<li><strong>${escape(example.title)}</strong><span>${result}</span></li>`;
  }

  function outcomeBars(list, examples) {
    const bars = list.map((apt, index) => {
      const count = examples.filter(example => example.choice === index).length;
      const segments = examples.map((_, segment) =>
        `<i class="${segment < count ? 'ef-filled' : ''}"></i>`).join('');
      return `<li><strong>${escape(apt.id)}</strong><span class="ef-mini-bar" aria-hidden="true">${segments}</span><span>${count} av ${examples.length}</span></li>`;
    }).join('');
    const allTaken = examples.filter(example => example.choice < 0).length;
    return `<section class="ef-outcomes">
      <h3>Mulige utfall i tre eksempler</h3>
      <p>Hver fylt rute teller ett tenkt tilfelle der boligen er ditt første ledige valg. Den faktiske sannsynligheten er ukjent.</p>
      <ul>${bars}</ul>
      ${allTaken ? `<p>I ${allTaken} av ${examples.length} eksempler er alle ønskene dine tatt.</p>` : ''}
    </section>`;
  }

  // Dra-og-slipp med Pointer Events, så det virker med mus, finger og penn.
  // Med mus kan hele raden dras. Med finger brukes håndtaket, så resten av raden kan scrolle siden.
  let drag = null;

  function rankRows() {
    return [...document.querySelectorAll('.ef-rank-list [data-rank-id]')];
  }

  function dropIndex(clientY) {
    // Plassen blir antall andre rader som har midten sin over fingeren eller musepekeren.
    return rankRows().filter(row => row !== drag.row).filter(row => {
      const box = row.getBoundingClientRect();
      return box.top + box.height / 2 < clientY;
    }).length;
  }

  function markDrop(dest) {
    rankRows().forEach(row => row.classList.remove('ef-drop-above', 'ef-drop-below'));
    if (dest === drag.from) return;
    rankRows()[dest]?.classList.add(dest < drag.from ? 'ef-drop-above' : 'ef-drop-below');
  }

  function endDrag(commit) {
    if (!drag) return;
    const {row, id, from, dest, started} = drag;
    drag = null;
    row.classList.remove('ef-dragging');
    row.style.transform = '';
    rankRows().forEach(other => other.classList.remove('ef-drop-above', 'ef-drop-below'));
    if (commit && started && dest !== from) reorder(id, dest);
  }

  document.addEventListener('pointerdown', event => {
    const row = event.target.closest('.ef-rank-list [data-rank-id]');
    if (!row || drag || event.button !== 0 || event.target.closest('button')) return;
    if (event.pointerType !== 'mouse' && !event.target.closest('.ef-grip')) return;
    const id = row.dataset.rankId;
    const from = rankRows().indexOf(row);
    drag = {row, id, from, dest: from, startY: event.clientY, pointerId: event.pointerId, started: false};
    row.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  document.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const dy = event.clientY - drag.startY;
    if (!drag.started && Math.abs(dy) < 5) return;
    drag.started = true;
    drag.row.classList.add('ef-dragging');
    drag.row.style.transform = `translateY(${dy}px)`;
    drag.dest = dropIndex(event.clientY);
    markDrop(drag.dest);
  });

  document.addEventListener('pointerup', event => {
    if (drag && event.pointerId === drag.pointerId) endDrag(true);
  });
  document.addEventListener('pointercancel', () => endDrag(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') endDrag(false);
  });

  window.renderReceipt = function renderReceipt() {
    const list = apartments();
    if (!list.length) return emptyFavorites();
    if (list.length === 1) {
      const [apt] = list;
      return receipt(
        'Boligvalget er sendt i prototypen',
        `<h3>Valgt bolig</h3>${selectedHome(apt)}
        <div class="ef-receipt-next"><h3>Hva skjer nå?</h3>
          <p>I eksempelet er du nummer ${prosjekt.koPlass} i køen. Du kan få bolig ${escape(apt.id)} hvis den fortsatt er ledig når det blir din tur.</p>
        </div>`
      );
    }
    const examples = allocationsFor(list);
    return receipt(
      'Ønskelisten er sendt i prototypen',
      `<h3>Rekkefølgen du sendte</h3>
        <ol class="ef-rank-list">${list.map((apt, i) => rankedRow(apt, i, list.length, false)).join('')}</ol>
        <div class="ef-receipt-next"><h3>Hva skjer nå?</h3><p>I eksempelet er du nummer ${prosjekt.koPlass} i køen. Hvilken bolig du kan få, avhenger av valgene til kjøperne foran deg.</p></div>
        ${outcomeBars(list, examples)}
        <details class="ef-scenarios">
          <summary>Se tre eksempler på fordeling</summary>
          <p>Hvert eksempel viser hvilke boliger som er ledige når turen kommer til deg. Rekkefølgen din avgjør hvilken ledig bolig som velges.</p>
          <ul>${examples.map(example => allocationExample(example, list)).join('')}</ul>
        </details>`
    );
  };

  function receipt(title, body) {
    return `<section class="ef-receipt">
      <div class="ef-confirmation">
        <span class="ef-confirm-icon" aria-hidden="true">${icon('check')}</span>
        <div><h2>${title}</h2><p>Du har fått en lokal kvittering for den simulerte innsendingen i ${prosjekt.navn}.</p></div>
      </div>
      <div class="ef-receipt-body">${body}</div>
    </section>
    <div class="ef-actions ef-restart">${btn('Start på nytt', 'reset', true)}</div>`;
  }
})();
