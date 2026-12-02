"use strict";

const specialUnits = {
  "5A": [4900000, 59, "evening", "Fjorden og åsene", "Større areal, sjuende etasje og vestvendt balkong gir høyere pris enn de mindre boligene mot gårdsrommet."],
  "3C": [4500000, 55, "morning", "Tunet og nabobygget", "Tredje etasje gir mer utsyn enn i første. Boligen vender mot gårdsrommet og har sol tidlig på dagen."],
  "2B": [4100000, 50, "day", "Det grønne gårdsrommet", "Denne toromsen i første etasje har mindre areal og mer skjermet utsyn mot gårdsrommet."],
  "4D": [4700000, 56, "evening", "Tunet mot vest", "Vestvendt balkong og fjerde etasje trekker prisen opp sammenlignet med de lavere boligene."],
  "6B": [4800000, 57, "day", "Åsene over nabotakene", "Sjette etasje gir friere sikt over takene. Balkongen får mest lys midt på dagen."]
};

const apartments = [];
for (let floor = 1; floor <= 7; floor++) {
  for (let slot = 0; slot < 4; slot++) {
    const baseId = floor + "ABCD"[slot];
    const id = ({"7A":"5A","5A":"7A","1B":"2B","2B":"1B"})[baseId] || baseId;
    const sample = specialUnits[id];
    const windowOnly = id === "1D" || id === "2C";
    const rooms = sample || windowOnly ? 2 : [3, 4, 2, 3][(floor + slot) % 4];
    const area = sample ? sample[1] : rooms * 18 + floor + slot;
    const sun = sample ? sample[2] : ["morning", "day", "evening"][slot % 3];
    const view = sample ? sample[3] : (floor > 4 ? "Takene og åsene" : floor > 2 ? "Byggene rundt tunet" : "Det grønne gårdsrommet");
    const price = sample ? sample[0] : windowOnly ? 3700000 + floor * 150000 : (rooms === 2 ? 5000000 : 3900000 + rooms * 450000) + floor * 85000 + slot * 50000;
    const balcony = !windowOnly && (Boolean(sample) || (floor + slot) % 5 !== 0);
    const reason = sample ? sample[4] : `Eksempelprisen tar hensyn til ${area} m² i ${floor}. etasje. ${balcony ? "Boligen har egen balkong." : "Her er det utsyn fra vinduet i stuen."}`;
    apartments.push({id, floor, slot, rooms, area, sun, view, price, balcony, reason});
  }
}
const lookup = id => apartments.find(unit => unit.id === id);
const currency = new Intl.NumberFormat("nb-NO", {maximumFractionDigits:0});
const money = value => currency.format(value) + " kr";
const sunName = value => ({morning:"Morgensol",day:"Sol midt på dagen",evening:"Kveldssol"})[value];
const minAreas = ["50", "55", "60", "70", "80"];
const emptyFilters = () => ({rooms:"all",price:"all",minArea:"all",balcony:false});
const labels = ["Invitasjon", "Bygningskart", "Sol og utsikt", "Sammenlign", "Rangering", "Kvittering"];
const fresh = () => ({step:1, visited:[1], active:null, hour:14, filters:emptyFilters(), favorites:[], submitted:false});
const storeKey = "kobolt-fjordtunet-test-v1";
let state = fresh();
try {
  const saved = JSON.parse(sessionStorage.getItem(storeKey));
  if (saved && Array.isArray(saved.favorites)) {
    state.favorites = [...new Set(saved.favorites.filter(id => lookup(id)))].slice(0, 3);
    state.active = lookup(saved.active) ? saved.active : null;
    state.hour = Math.min(20, Math.max(8, Number(saved.hour) || 14));
    state.submitted = saved.submitted === true && state.favorites.length > 0;
    state.visited = labels.map((_, index) => index + 1).filter(step =>
      Array.isArray(saved.visited) ? saved.visited.includes(step) : step <= Number(saved.reached)
    );
    const f = saved.filters || {};
    state.filters = {
      rooms: ["2","3","4"].includes(f.rooms) ? f.rooms : "all",
      price: ["4500000","5000000","6000000"].includes(f.price) ? f.price : "all",
      minArea: minAreas.includes(f.minArea) ? f.minArea : "all",
      balcony: f.balcony === true
    };
    state.step = state.submitted ? 6 : (Number(saved.step) || 1);
    if (!canOpen(state.step)) state.step = 2;
    state.visited = [...new Set([1, ...state.visited, state.step])];
  }
} catch { /* The demo also works when browser storage is unavailable. */ }
function save() { try { sessionStorage.setItem(storeKey, JSON.stringify(state)); } catch {} }
function matches() {
  const {rooms, price, minArea, balcony} = state.filters;
  return apartments.filter(a =>
    (rooms === "all" || a.rooms === Number(rooms)) &&
    (price === "all" || a.price <= Number(price)) &&
    (minArea === "all" || a.area >= Number(minArea)) &&
    (!balcony || a.balcony)
  ).sort((a,b) => a.price - b.price);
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
function btn(label, action, secondary = false) { return `<button type="button" class="btn${secondary ? " secondary" : ""}" data-action="${action}">${label}</button>`; }
function favoriteActions() {
  const [first, second] = state.favorites;
  if (!first) return "";
  if (!second) return btn("Gå videre med bolig " + first, "rank");
  return btn("Sammenlign favoritter", "compare", true) + btn("Ranger favorittene", "rank");
}
function stepLabel(step) {
  return step === 5 && state.favorites.length === 1 ? "Bekreft valg" : labels[step - 1];
}
function titles() {
  const single = state.favorites.length === 1;
  return {
    2:["Utforsk bygget", "Velg en leilighet i kartet eller listen. Filtrer etter hva som passer deg."],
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
      <div><p class="eyebrow">Boligvalg · Bygg A</p><h1 id="project-title">Fjordtunet</h1></div>
      <p class="project-facts">28 leiligheter · 7 etasjer</p>
    </header>
    <div class="invite-cover">
      <figure class="invite-visual">
        <img src="assets/fjordtunet.webp" alt="Illustrasjon av Fjordtunet med balkonger mot fjorden i kveldssol">
        <figcaption>Prosjektillustrasjon</figcaption>
      </figure>
      <div class="sms">
        <div><p class="sms-from">${icon("message")} SMS fra EIER</p>
          <h2>Du kan nå velge bolig.</h2>
          <p class="sms-message">Du har meldt interesse for Fjordtunet. Se leilighetene og velg den eller de du helst vil ha.</p>
        </div>
        <div><p class="sms-due"><span>Svarfrist</span><strong>Fredag 27. nov. kl. 12.00</strong></p>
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
function draw() {
  const view = document.querySelector("#sun-view");
  if (view) drawApartmentView(view, lookup(state.active), state.hour);
  document.querySelectorAll("canvas.apt-preview").forEach(c => drawApartmentView(c, lookup(c.dataset.id), 18));
}
function render() {
  document.title = stepLabel(state.step) + " · Fjordtunet · EIER";
  const steps = labels.map((_, index) => index + 1).filter(step => step !== 4 || state.favorites.length !== 1);
  document.querySelector("#steps").innerHTML = steps.map((step, index) => {
    const number = index + 1;
    const label = stepLabel(step);
    const current = state.step === step;
    const enabled = canNavigate(step) && !current;
    const done = step < state.step && state.visited.includes(step);
    const inner = `<span class="step-num" aria-hidden="true">${done ? icon("check") : number}</span><span class="step-title">${label}</span>`;
    return `<li ${current ? 'aria-current="step"' : ""} class="${done ? 'done' : ''}">${enabled ? `<button class="step-node" data-action="step" data-step="${step}" aria-label="Steg ${number}, ${label}">${inner}</button>` : `<span class="step-node">${inner}</span>`}</li>`;
  }).join("");
  if (state.step === 1) main.innerHTML = invite();
  else {
    const [title, intro] = titles();
    const screens = {2:renderMap, 3:renderDetail, 4:renderCompare, 5:renderReview, 6:renderReceipt};
    main.innerHTML = `<div class="page-heading"><p class="eyebrow">Fjordtunet · Bygg A</p><h1>${title}</h1><p>${intro}</p></div>` + screens[state.step]();
  }
  if (state.step === 2) renderBuildingMap(document.querySelector("#building-map"), apartments, matches().map(a => a.id), openUnit);
  if (state.step === 3 || state.step === 4) requestAnimationFrame(draw);
  const reset = document.querySelector("#mid-reset");
  if (reset) reset.remove();
  if (state.step > 1 && !state.submitted) {
    const control = document.createElement("button");
    control.id = "mid-reset"; control.dataset.action = "reset"; control.textContent = "Start på nytt";
    document.querySelector(".footer").append(control);
  }
}
function visit(step, push = true) {
  if (!canOpen(step)) return;
  clearTimeout(toastTimer);
  document.querySelector("#status").textContent = "";
  state.step = step;
  if (!state.visited.includes(step)) state.visited.push(step);
  save();
  if (push) try { history.pushState({eierStep:step}, ""); } catch {}
  render();
  main.focus({preventScroll:true});
  window.scrollTo(0, 0);
}
function openUnit(id) {
  if (!lookup(id) || state.submitted) return;
  state.active = id;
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
function reorder(id, dest) {
  const src = state.favorites.indexOf(id);
  if (state.submitted || src < 0 || dest < 0 || dest >= state.favorites.length) return;
  state.favorites.splice(src,1);state.favorites.splice(dest,0,id);
  refreshControl(`[data-rank-id="${id}"] button:not(:disabled)`);
  notify(`Bolig ${id} er nå valg nummer ${dest + 1}.`);
}
function askReset() {
  if (document.querySelector(".reset-dialog")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "reset-dialog";
  dialog.setAttribute("aria-labelledby","reset-title");
  dialog.innerHTML = '<h2 id="reset-title">Start en ny testrunde?</h2><p>Valgene fra denne runden blir tømt.</p><div class="actions"><button class="btn secondary" value="cancel">Avbryt</button><button class="btn" value="start">Start på nytt</button></div>';
  dialog.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (button) dialog.close(button.value);
  });
  dialog.addEventListener("close", () => {
    const restart = dialog.returnValue === "start";
    dialog.remove();
    if (restart) { state = fresh(); notify(""); visit(1); }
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
      refreshControl(`[data-action="favorite"][data-id="${id}"]`);
      notify(`Bolig ${id} ${i >= 0 ? "er fjernet fra" : "er lagt til i"} favoritter.`); break;
    }
    case "set-hour": updateHour(b.dataset.hour); break;
    case "compare": visit(4); break;
    case "rank": visit(5); break;
    case "up": case "down": reorder(id,state.favorites.indexOf(id)+(action==="up"?-1:1)); break;
    case "submit":
      if (state.step === 5 && state.favorites.length) {
        state.submitted = true;
        visit(6);
      }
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
let dragged = null;
document.addEventListener("dragstart", event => {
  dragged = event.target.closest("[data-rank-id]")?.dataset.rankId;
  if (dragged) { event.dataTransfer.setData("text/plain",dragged); event.dataTransfer.effectAllowed="move"; }
});
document.addEventListener("dragover", event => { if (dragged && event.target.closest("[data-rank-id]")) event.preventDefault(); });
document.addEventListener("drop", event => {
  const to = event.target.closest("[data-rank-id]")?.dataset.rankId;
  if (dragged && to) { event.preventDefault(); reorder(dragged,state.favorites.indexOf(to)); }
  dragged = null;
});
document.addEventListener("dragend", () => dragged = null);
let resizeFrame;
window.addEventListener("resize", () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(draw); });
window.addEventListener("popstate", event => {
  const target = event.state?.eierStep;
  if (Number.isInteger(target) && state.visited.includes(target) && canOpen(target)) visit(target,false);
});
try { history.replaceState({eierStep:state.step},""); } catch {}
render();
