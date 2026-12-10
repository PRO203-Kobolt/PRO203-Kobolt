// Prøver lagrede favoritter med en liksom-database, uten ekte konto. Kjør: npm run test:favoritter
import { BASE, apne, cdp, js, pause, stopp } from "./nettleser.mjs";

const feil = [];
const sjekk = (navn, ok, fikk) => { console.log((ok ? "OK    " : "FEIL  ") + navn + (ok ? "" : "  (fikk: " + JSON.stringify(fikk) + ")")); if (!ok) feil.push(navn); };
// Lagrer radene i window.rader og svarer som Supabase. window.nede = true gir feil på alt.
const liksom = `window.rader ??= []; window.bolignr = kode => prosjekt.id + "|" + kode;
  db.from = tabell => {
    const k = {filtre: [], gjor: "select"};
    const treff = r => k.filtre.every(f => f(r));
    const q = {
      select() { return q; }, order() { return q; }, abortSignal() { return q; },
      update(v) { k.gjor = "update"; k.v = v; return q; }, delete() { k.gjor = "delete"; return q; },
      upsert(v) { k.gjor = "upsert"; k.v = v; return q; },
      eq(f, v) { if (f !== "prosjekt_id" || tabell === "valg") k.filtre.push(r => r[f] === v); return q; },
      in(f, l) { k.filtre.push(r => l.includes(r[f])); return q; },
      not(f, op, v) { k.filtre.push(r => op === "is" ? r[f] !== null : !v.slice(1, -1).split(",").includes(r[f])); return q; },
      then(ok, nei) { return new Promise(s => setTimeout(s, 20)).then(() => {
        if (window.nede) return {data: null, error: new Error("nede")};
        if (tabell === "boliger") return {data: apartments.map(a => ({id: bolignr(a.previousId), kode: a.previousId})).filter(treff), error: null};
        if (k.gjor === "select") return {data: rader.filter(treff).sort((a, b) => (a.rangering ?? 9) - (b.rangering ?? 9)).map(r => ({...r, boliger: {kode: r.bolig_id.split("|")[1]}})), error: null};
        if (k.gjor === "delete") rader = rader.filter(r => !treff(r));
        if (k.gjor === "update") rader.filter(treff).forEach(r => Object.assign(r, k.v));
        if (k.gjor === "upsert") k.v.forEach(ny => { const r = rader.find(x => x.bruker_id === ny.bruker_id && x.bolig_id === ny.bolig_id); r ? Object.assign(r, ny) : rader.push({rangering: null, innsendt: null, prosjekt_id: prosjekt.id, ...ny}); });
        return {error: null};
      }).then(ok, nei); }
    };
    return q;
  };`;
const iDb = () => js(`rader.slice().sort((a, b) => (a.rangering ?? 9) - (b.rangering ?? 9)).map(r => lookup(idFraKode(r.bolig_id.split("|")[1])).id + (r.innsendt ? "!" : "")).join()`);

try {
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });
  for (const p of ["fjordtunet", "parkhagen", "teglverket"]) {
    await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
    await js(`state = {...fresh(), step: 5, visited: [1, 3, 5], active: "201", favorites: ["201", "302", "403"]}; save()`);
    await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
    await js(liksom + `window.rader = []; bruker = {id: "x", email: "a@b.no"}; byttBruker("x")`); await pause(600);
    sjekk(`${p}: favorittene fra før innlogging blir lagret`, await iDb() === "201,302,403", await iDb());
    await js(`document.querySelector('[data-rank-id="201"] [data-action=down]').click()`); await pause(600);
    sjekk(`${p}: ny rekkefølge lagres`, await iDb() === "302,201,403", await iDb());
    await js(`state.favorites = []; byttBruker("x")`); await pause(600);
    let f = await js("state.favorites.join()");
    sjekk(`${p}: favorittene hentes igjen`, f === "302,201,403", f);
    await js(`visit(3); document.querySelector('[data-action=favorite][data-id="201"]').click()`); await pause(600);
    sjekk(`${p}: fjernet favoritt slettes`, await iDb() === "302,403", await iDb());
    await js(`window.nede = true; visit(5); sendInn()`); await pause(600);
    sjekk(`${p}: ingen kvittering når databasen er nede`, await js("state.step === 5 && !state.submitted"), await js("state.step"));
    await js(`window.nede = false; sendInn()`); await pause(600);
    sjekk(`${p}: innsending lagres`, await iDb() === "302!,403!" && await js("state.step === 6"), await iDb());
    await js(`bruker = null; byttBruker(null)`); await pause(600);
    await js(`state.favorites = ["101"]; bruker = {id: "x"}; byttBruker("x")`); await pause(600);
    sjekk(`${p}: en innsending kan ikke overskrives av nye valg`, await iDb() === "302!,403!" && await js("state.step === 6 && /alt sendt inn/.test(document.querySelector('#status').textContent)"), await iDb());
    await js(`bruker = null; byttBruker(null)`); await pause(600);
    sjekk(`${p}: utlogging tømmer siden, men ikke databasen`, await js("state.favorites.length === 0 && !state.submitted") && await iDb() === "302!,403!", await iDb());
    await js(`bruker = {id: "x"}; byttBruker("x")`); await pause(600);
    sjekk(`${p}: kvitteringen er der etter ny innlogging`, await js("state.step === 6 && state.favorites.join() === '302,403'"), await js("[state.step, state.favorites]"));
    await js(`visit(1); bruker = null; state = fresh(); rader.forEach(r => r.innsendt = null); state.favorites = ["201"]; bruker = {id: "x"}; byttBruker("x")`); await pause(600);
    f = await js("state.favorites.join()");
    sjekk(`${p}: nye valg før innlogging blir ikke borte`, f === "201,302,403" && await iDb() === f, [f, await iDb()]);
    const for_ = await iDb();
    await js(`window.nede = true; state.favorites = []; byttBruker("x")`); await pause(600);
    await js(`window.nede = false; visit(3); state.active = "101"; state.favorites = ["101"]; lagreFavoritterIDb()`); await pause(600);
    sjekk(`${p}: ingenting overskrives når hentingen feilet`, await iDb() === for_, await iDb());
  }
} finally {
  await stopp();
}
console.log(feil.length ? `\n${feil.length} feil.` : "\nAlt i orden.");
process.exit(feil.length ? 1 : 0);
