"use strict";

let apartments = lagBoliger(prosjekt); // byttes ut med data fra Supabase i start()
const lookup = id => apartments.find(unit => unit.id === id);
const currency = new Intl.NumberFormat("nb-NO", {maximumFractionDigits:0});
const money = value => currency.format(value) + " kr";
const sunName = value => ({morning:"Morgensol",day:"Sol midt på dagen",evening:"Ettermiddagssol"})[value];
const labels = [prosjekt.samletForside ? "Velg bolig" : "Invitasjon", "Bygningskart", "Sol og utsikt", "Sammenlign", "Rangering", "Kvittering"];
const fresh = () => ({step:1, visited:[1], active:null, hour:14, filters:emptyFilters(), favorites:[], submitted:false});
const storeKey = `kobolt-${prosjekt.id}-test-v1`;
let state = fresh();
let onsketSteg = 1; // steget fra forrige gang, brukes når favorittene er hentet fra databasen
try {
  const saved = JSON.parse(sessionStorage.getItem(storeKey));
  if (saved && Array.isArray(saved.favorites)) {
    const savedNumber = id => apartments.find(unit => unit.id === id || unit.previousId === id)?.id ?? null;
    state.favorites = [...new Set(saved.favorites.map(savedNumber).filter(Boolean))].slice(0, 3);
    state.active = savedNumber(saved.active);
    state.hour = Math.min(20, Math.max(8, Number(saved.hour) || 14));
    state.submitted = saved.submitted === true && state.favorites.length > 0;
    state.visited = labels.map((_, index) => index + 1).filter(step =>
      Array.isArray(saved.visited) ? saved.visited.includes(step) : step <= Number(saved.reached)
    );
    state.filters = readFilters(saved.filters || {});
    onsketSteg = Number(saved.step) || 1;
    state.step = state.submitted ? 6 : onsketSteg;
    if (!canOpen(state.step)) state.step = state.step === 4 ? afterCompare() : 2;
    if (prosjekt.samletForside && state.step === 2) state.step = 1;
    state.visited = [...new Set([1, ...state.visited, state.step])];
    if (state.active !== saved.active || saved.favorites.some((id, i) => id !== state.favorites[i])) save();
  }
} catch { /* The demo also works when browser storage is unavailable. */ }
// Innloggede har favorittene og innsendingen i databasen, så de lagres ikke i nettleseren.
function save() {
  const lagres = kanLagreFavoritter() ? {...state, favorites:[], submitted:false} : state;
  try { sessionStorage.setItem(storeKey, JSON.stringify(lagres)); } catch { /* Lagring er valgfri: siden virker uten. */ }
}

// Favoritter i Supabase (favoritter.js) for innloggede brukere.
// Appen bruker bolignummer (unit.id), databasen bruker kode (unit.previousId).
// Lagringene sendes én etter én, så de kommer fram i riktig rekkefølge.
const kodeFor = id => lookup(id)?.previousId;
const idFraKode = kode => apartments.find(unit => unit.previousId === kode)?.id;
let favorittLagring = Promise.resolve();
let favoritterHentet = false; // Vi lagrer ikke før vi vet hva som ligger i databasen, så gamle valg ikke blir overskrevet.
function lagreFavoritterIDb(fjernet = []) {
  if (!kanLagreFavoritter()) return;
  if (!favoritterHentet) { notify("Favorittene dine er ikke hentet. Last siden på nytt, så blir valgene lagret."); return; }
  const koder = state.favorites.map(kodeFor), fjernetKoder = fjernet.map(kodeFor);
  favorittLagring = favorittLagring.then(async () => {
    await fjernFavoritter(prosjekt.id, fjernetKoder);
    await lagreRangering(prosjekt.id, koder);
  }).catch(error => {
    console.error(error);
    notify("Favorittene ble ikke lagret. Sjekk nettforbindelsen og prøv igjen.");
  });
}
// Fyller state.favorites og state.submitted fra databasen. Svarer true hvis noe ble endret.
async function hentFavoritterFraDb() {
  try {
    const rader = await hentFavoritter(prosjekt.id);
    favoritterHentet = true;
    const innsendt = rader.some(rad => rad.innsendt), valgtFor = state.favorites;
    const iBasen = [...new Set((innsendt ? rader.filter(rad => rad.innsendt) : rader).map(rad => idFraKode(rad.kode)).filter(Boolean))];
    // Boligene man valgte før innloggingen, kommer først. Er valget alt sendt inn, er det innsendingen som gjelder.
    const lagret = (innsendt ? iBasen : [...new Set([...valgtFor, ...iBasen])]).slice(0, 3);
    if (!lagret.length) {
      lagreFavoritterIDb(); // tar med favoritter som ble valgt før innloggingen
      return false;
    }
    if (lagret.join() === state.favorites.join() && innsendt === state.submitted) { if (!innsendt) lagreFavoritterIDb(); return false; }
    state.favorites = lagret;
    state.submitted = innsendt;
    if (!innsendt && valgtFor.length) lagreFavoritterIDb();
    return true;
  } catch (error) {
    console.error(error);
    notify("Kunne ikke hente favorittene dine. Prøv å laste siden på nytt.");
    return false;
  }
}
let senderInn = false;
async function sendInn() {
  if (senderInn) return;
  if (!favoritterHentet) { notify("Favorittene dine er ikke hentet. Last siden på nytt og prøv igjen."); return; }
  senderInn = true;
  try {
    await favorittLagring;
    await lagreRangering(prosjekt.id, state.favorites.map(kodeFor));
    await sendInnValg(prosjekt.id, state.favorites.map(kodeFor));
  } catch (error) {
    console.error(error);
    notify("Boligvalget ble ikke sendt inn. Sjekk nettforbindelsen og prøv igjen.");
    return;
  } finally {
    senderInn = false;
  }
  state.submitted = true;
  visit(6);
}
const paths = {
  arrow:"M4 12h15m-6-6 6 6-6 6", left:"M20 12H5m6-6-6 6 6 6", up:"m6 15 6-6 6 6", down:"m6 9 6 6 6-6",
  heart:"M20.8 4.7a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z",
  check:"m4 12 5 5L20 6", sun:"M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  layers:"m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5",
  list:"M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2",
  building:"M3 21h18M5 21V7l8-4v18m0-13h6v13M8 8v1m0 3v1m0 3v1m8-5v1m0 3v1",
  clock:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2",
  message:"M20 15a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2Z"
};
function icon(name) { return `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.list}"/></svg>`; }
// Den forklarende setningen for en bolig som trygg HTML, eller "" hvis den mangler.
// Teksten kommer fra databasen, så den escapes før den settes inn i siden.
function boligforklaring(bolig, klasse) {
  const tekst = String(bolig?.reason ?? "").trim();
  if (!tekst) return "";
  return `<p class="${klasse}">${trygg(tekst)}</p>`;
}
// Hva kjøperen sparer mot anslått markedspris, eller "" hvis det ikke er noe å spare.
function besparelse(bolig, klasse) {
  const spart = bolig.marketPrice - bolig.price;
  return spart > 0 ? `<p class="${klasse}">Du sparer <strong>${money(spart)}</strong> mot anslått markedspris, <s>${money(bolig.marketPrice)}</s></p>` : "";
}
function btn(label, action, secondary = false) { return `<button type="button" class="btn${secondary ? " secondary" : ""}" data-action="${action}">${label}</button>`; }
function favoriteActions() {
  const [first, second] = state.favorites;
  if (!first) return "";
  if (!second) return btn("Gå videre med bolig " + trygg(first), "rank");
  return btn("Sammenlign favoritter", "compare", true) + btn("Ranger favorittene", "rank");
}
function stepLabel(step) {
  return step === 5 && state.favorites.length === 1 ? "Bekreft valg" : labels[step - 1];
}
function titles() {
  const single = state.favorites.length === 1;
  return {
    2:["Utforsk bygget", "Velg en leilighet i kartet eller listen. Bolig 203 er den tredje fra venstre i andre etasje."],
    3:["Sol og utsikt", "Utforsk boligen på ulike tider av dagen. Legg den til i favoritter hvis du vil ha den med i boligvalget."],
    4:["Sammenlign favoritter", "Se hva som skiller boligene, og finn ut hvilken du helst vil ha."],
    5:single ? ["Bekreft boligvalget", "Sjekk boligen du har valgt før du sender inn."]
      : ["Dine prioriteringer", "Velg rekkefølgen du ønsker at boligene skal vurderes i."],
    6:["Din kvittering", single ? "Her er boligen du valgte." : "Her kan du se hva du valgte og hvilken rekkefølge du sendte inn."]
  }[state.step];
}
function invite() {
  return `<section class="invite" aria-labelledby="project-title">
    <header class="invite-header">
      <div><p class="eyebrow">Boligvalg · ${trygg(prosjekt.bygg)}</p><h1 id="project-title">${trygg(prosjekt.navn)}</h1></div>
      <p class="project-facts">${apartments.length} leiligheter · ${trygg(prosjekt.etasjer)} etasjer</p>
    </header>
    <div class="invite-cover">
      <figure class="invite-visual">
        <img src="${trygg(prosjekt.bilde)}" alt="${trygg(prosjekt.bildeAlt)}">
        <figcaption>Prosjektillustrasjon</figcaption>
      </figure>
      <div class="sms">
        <div><p class="sms-from">${icon("message")} SMS fra EIER</p>
          <h2>Du kan nå velge bolig.</h2>
          <p class="sms-message">Du har meldt interesse for ${trygg(prosjekt.navn)}. Se leilighetene og velg den eller de du helst vil ha.</p>
        </div>
        <div><p class="sms-due"><span>Svarfrist</span><strong>${trygg(prosjekt.frist)}</strong></p>
          ${btn("Åpne boligvelgeren " + icon("arrow"), "map")}
        </div>
      </div>
    </div></section>`;
}

const main = document.querySelector("#content");
let toastTimer;
function notify(message) {
  const box = document.querySelector("#status");
  box.textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.textContent = "", 3200);
}
function canOpen(step) {
  if (state.submitted) return step === 6;
  if (step === 3) return Boolean(state.active);
  if (step === 4) return state.favorites.length >= 2;
  if (step === 5) return state.favorites.length > 0;
  return step === 1 || step === 2;
}
function canNavigate(step) {
  return canOpen(step) && (state.visited.includes(step) || step === 4 || step === 5);
}
function afterCompare() {
  return state.favorites.length ? 5 : 2;
}
function draw() {
  const view = document.querySelector("#sun-view");
  if (view) drawApartmentView(view, lookup(state.active), state.hour);
}
function render() {
  document.title = `${stepLabel(state.step)} · ${prosjekt.navn} · EIER`;
  const steps = labels.map((_, index) => index + 1).filter(step => (step !== 4 || state.favorites.length !== 1) && !(step === 2 && prosjekt.samletForside));
  document.querySelector("#steps").innerHTML = steps.map((step, index) => {
    const number = index + 1;
    const label = stepLabel(step);
    const current = state.step === step;
    const enabled = canNavigate(step) && !current;
    const done = step < state.step && state.visited.includes(step);
    const inner = `<span class="step-num" aria-hidden="true">${done ? icon("check") : number}</span><span class="step-title">${label}</span>`;
    return `<li ${current ? 'aria-current="step"' : ""} class="${done ? 'done' : ''}">${enabled ? `<button class="step-node" data-action="step" data-step="${step}" aria-label="Steg ${number}, ${label}">${inner}</button>` : `<span class="step-node">${inner}</span>`}</li>`;
  }).join("");
  const samlet = prosjekt.samletForside && state.step === 1;
  const inne = state.step === 3 && boligscene.passer(lookup(state.active));
  if (!samlet) fjordscene.skjul();
  if (!inne) boligscene.skjul();
  if (samlet) fjordscene.vis(main);
  else if (inne) boligscene.vis(main, lookup(state.active));
  else if (state.step === 1) main.innerHTML = invite();
  else {
    const [title, intro] = titles();
    const screens = {2:renderMap, 3:renderDetail, 4:renderCompare, 5:renderReview, 6:renderReceipt};
    main.innerHTML = `<div class="page-heading"><p class="eyebrow">${trygg(prosjekt.navn)} · ${trygg(prosjekt.bygg)}</p><h1>${title}</h1><p>${intro}</p></div>` + screens[state.step]();
  }
  if (state.step === 2) renderBuildingMap(document.querySelector("#building-map"), apartments, matches().map(a => a.id), openUnit);
  if ((state.step === 3 && !inne) || state.step === 4) requestAnimationFrame(draw);
  const reset = document.querySelector("#mid-reset");
  if (reset) reset.remove();
  if (state.step > 1 && !state.submitted) {
    const control = document.createElement("button");
    control.id = "mid-reset"; control.dataset.action = "reset"; control.textContent = "Start på nytt";
    document.querySelector(".footer").append(control);
  }
}
function visit(step, replace = false) {
  if (prosjekt.samletForside && step === 2) step = 1;
  if (!canOpen(step)) return;
  clearTimeout(toastTimer);
  document.querySelector("#status").textContent = "";
  state.step = step;
  if (!state.visited.includes(step)) state.visited.push(step);
  save();
  try {
    if (replace) history.replaceState({eierStep:step}, "");
    else history.pushState({eierStep:step}, "");
  } catch { /* Historikken er valgfri, f.eks. når siden er åpnet som fil. */ }
  render();
  main.focus({preventScroll:true});
  window.scrollTo(0, 0);
}
function openUnit(id) {
  if (!lookup(id) || state.submitted) return;
  state.active = id;
  boligscene.loft(lookup(id));
  visit(3);
}
function updateHour(hour) {
  state.hour = Math.max(8, Math.min(20, Number(hour)));
  document.querySelector("#sun-hour").value = state.hour;
  document.querySelector("#sun-time").textContent = String(state.hour).padStart(2,"0") + ":00";
  document.querySelectorAll("[data-action=set-hour]").forEach(b => {
    const active = Number(b.dataset.hour) === state.hour;
    b.setAttribute("aria-pressed", active); b.classList.toggle("active",active);
  });
  draw();save();
}
function refreshControl(selector) {
  const scrollBox = document.querySelector(".map-results-list");
  const scroll = scrollBox?.scrollTop || 0;
  render();
  const nextBox = document.querySelector(".map-results-list");
  if (nextBox) nextBox.scrollTop = scroll;
  document.querySelector(selector)?.focus({preventScroll:true});
  save();
}
function reorder(id, dest, retning) {
  const src = state.favorites.indexOf(id);
  if (state.submitted || src < 0 || src === dest || dest < 0 || dest >= state.favorites.length) return;
  state.favorites.splice(src,1);state.favorites.splice(dest,0,id);
  lagreFavoritterIDb();
  // Fokus blir på den samme pilen, så man kan trykke flere ganger. Er boligen øverst eller nederst, går det til den andre pilen.
  const rad = `[data-rank-id="${CSS.escape(id)}"]`;
  refreshControl(`${rad} button:not(:disabled)`);
  if (retning) document.querySelector(`${rad} [data-action="${retning}"]:not(:disabled)`)?.focus({preventScroll:true});
  notify(`Bolig ${id} er nå valg nummer ${dest + 1}.`);
}
function askReset() {
  if (document.querySelector(".reset-dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "reset-dialog";
  dialog.setAttribute("aria-labelledby","reset-title");
  dialog.innerHTML = '<h2 id="reset-title">Vil du starte på nytt?</h2><p>Favorittene og rekkefølgen din blir slettet.</p><div class="actions"><button class="btn secondary" value="cancel">Avbryt</button><button class="btn" value="start">Start på nytt</button></div>';
  dialog.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) dialog.close(button.value);
  });
  dialog.addEventListener("close", () => {
    const restart = dialog.returnValue === "start";
    dialog.remove();
    if (restart) { const gamle = state.favorites; state = fresh(); lagreFavoritterIDb(gamle); notify(""); visit(1); }
  });
  document.body.append(dialog);dialog.showModal();
}
document.addEventListener("click", event => {
  const b = event.target.closest("[data-action]");
  if (!b || b.disabled) return;
  const {action, id} = b.dataset;
  if (action === "reset") return askReset();
  if (state.submitted) return;
  switch (action) {
    case "map": visit(2); break;
    case "detail": openUnit(id); break;
    case "favorite": {
      if (!lookup(id)) break;
      const i = state.favorites.indexOf(id);
      if (i >= 0) state.favorites.splice(i,1);
      else if (state.favorites.length < 3) state.favorites.push(id);
      else { notify("Du har tre favoritter. Fjern én for å legge til en ny."); break; }
      lagreFavoritterIDb(i >= 0 ? [id] : []);
      if (state.step === 4 && !canOpen(4)) {
        visit(afterCompare(), true);
      } else {
        const focusId = state.step === 4 ? state.favorites[Math.min(i, state.favorites.length - 1)] : id;
        refreshControl(`[data-action="favorite"][data-id="${CSS.escape(focusId)}"]`);
      }
      notify(`Bolig ${id} ${i >= 0 ? "er fjernet fra" : "er lagt til i"} favoritter.`); break;
    }
    case "set-hour": updateHour(b.dataset.hour); break;
    case "compare": visit(4); break;
    case "rank": visit(5); break;
    case "up": case "down": reorder(id,state.favorites.indexOf(id)+(action==="up"?-1:1),action); break;
    case "submit":
      if (!bruker) { visInnlogging("Du må logge inn for å sende inn boligvalget."); break; }
      if (state.step === 5 && state.favorites.length) sendInn();
      break;
    case "step": if (canNavigate(Number(b.dataset.step))) visit(Number(b.dataset.step)); break;
    case "clear-filters": state.filters=emptyFilters(); refreshControl('[data-filter="rooms"]'); break;
  }
});
document.addEventListener("input", event => {
  if (event.target.id === "sun-hour") updateHour(event.target.value);
});
document.addEventListener("change", event => {
  const field = event.target.dataset.filter;
  if (!field || !(field in state.filters)) return;
  state.filters[field] = field === "balcony" ? event.target.checked : event.target.value;
  refreshControl(`[data-filter="${field}"]`);
  notify(`${matches().length} treff i bygget.`);
});
let resizeFrame;
window.addEventListener("resize", () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(draw); });
window.addEventListener("popstate", event => {
  const target = event.state?.eierStep;
  if (Number.isInteger(target) && state.visited.includes(target) && canOpen(target)) visit(target,true);
  else if (target === 4 && !state.submitted && !canOpen(4)) visit(afterCompare(), true);
});
// Innlogging og utlogging. INITIAL_SESSION kommer én gang når siden lastes.
// setTimeout fordi Supabase ikke tåler nye kall inne i selve lytteren.
let startet = false, innloggetId = null;
const forsteInnlogging = new Promise(ferdig => {
  if (!db) return ferdig();
  setTimeout(ferdig, 3000); // siden skal vises selv om innloggingen henger
  db.auth.onAuthStateChange((hendelse, sesjon) => {
    const brukerId = sesjon?.user?.id ?? null;
    if (hendelse === "INITIAL_SESSION") { innloggetId = brukerId; setTimeout(ferdig, 0); return; }
    if (brukerId === innloggetId) return; // f.eks. fornyet token, samme bruker
    innloggetId = brukerId;
    setTimeout(() => byttBruker(brukerId), 0);
  });
});
async function byttBruker(brukerId) {
  favoritterHentet = false;
  if (!startet) return; // start() henter favorittene selv
  if (brukerId) {
    const hadde = state.favorites.length;
    if (!await hentFavoritterFraDb()) return;
    if (state.submitted) {
      visit(6, true);
      if (hadde) notify("Du har alt sendt inn et boligvalg i dette prosjektet. Her er kvitteringen.");
      return;
    }
  } else {
    // Utlogget: favorittene hører til kontoen og skal ikke bli liggende i nettleseren.
    if (!state.favorites.length && !state.submitted) return;
    state.favorites = [];
    state.submitted = false;
  }
  if (state.submitted) visit(6, true);
  else if (canOpen(state.step)) { save(); render(); }
  else visit(afterCompare(), true);
}
async function start() {
  main.innerHTML = '<p class="laster" role="status">Laster boligene …</p>'; // vises til databasen har svart
  const frist = document.querySelector(".deadline b");
  if (frist) frist.textContent = prosjekt.frist;
  await hentProsjektdata();
  apartments = lagBoliger(prosjekt);
  if (frist) frist.textContent = prosjekt.frist;
  await forsteInnlogging;
  if (kanLagreFavoritter() && await hentFavoritterFraDb()) {
    state.step = state.submitted ? 6 : canOpen(onsketSteg) ? onsketSteg : canOpen(state.step) ? state.step : afterCompare();
    if (prosjekt.samletForside && state.step === 2) state.step = 1;
    state.visited = [...new Set([...state.visited, state.step])];
    save();
  }
  startet = true;
  try { history.replaceState({eierStep:state.step}, ""); } catch { /* Historikken er valgfri. */ }
  render();
}
if (prosjektId === prosjekt.id) {
  start();
} else {
  location.replace("index.html");
}
