// Prøver feil vi har rettet, så de ikke kommer tilbake. Kjør: npm run test:flyt
import { BASE, apne, cdp, js, pause, stopp } from "./nettleser.mjs";

const feil = [];
const sjekk = (navn, ok, fikk) => { console.log((ok ? "OK    " : "FEIL  ") + navn + (ok ? "" : "  (fikk: " + JSON.stringify(fikk) + ")")); if (!ok) feil.push(navn); };
const tast = async key => {
  const ekstra = key === "Enter" ? { windowsVirtualKeyCode: 13, text: "\r" } : {};
  await cdp("Input.dispatchKeyEvent", { type: "keyDown", key, code: key, ...ekstra });
  await cdp("Input.dispatchKeyEvent", { type: "keyUp", key, code: key, ...ekstra });
  await pause(150);
};
const start = async (p, tilstand) => {
  await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
  await js(`state = {...fresh(), ...${JSON.stringify(tilstand)}}; save()`);
  await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
};
const rangering = { step: 5, visited: [1, 3, 5], active: "201", favorites: ["201", "302", "403"] };

try {
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false });

  // Tastatur i rangeringen: samme knapp to ganger skal flytte boligen to plasser.
  await start("parkhagen", rangering);
  await js(`document.querySelector('[data-rank-id="201"] [data-action=down]').focus()`);
  await tast("Enter"); await tast("Enter");
  let f = await js("state.favorites");
  sjekk("Flytt ned to ganger med Enter", f.join() === "302,403,201", f);
  await js(`document.querySelector('[data-rank-id="201"] [data-action=up]').focus()`);
  await tast("Enter");
  f = await js("state.favorites");
  sjekk("Flytt opp igjen", f.join() === "302,201,403", f);

  // Innlogging uten nett: ikke skyld på passordet, og knappen skal virke igjen.
  const login = async svar => {
    await js(`document.querySelector(".login-dialog")?.remove(); db.auth.signInWithPassword = async () => { ${svar} }; visInnlogging();
      var s = document.querySelector(".login-skjema"); s.epost.value = "a@b.no"; s.passord.value = "x"; s.requestSubmit()`);
    await pause(200);
    return js(`({tekst: document.querySelector(".login-feil")?.textContent, laast: document.querySelector(".login-skjema [type=submit]")?.disabled})`);
  };
  let l = await login(`throw new Error("Failed to fetch")`);
  sjekk("Innlogging uten nett", /nett/i.test(l?.tekst) && l.laast === false, l);
  l = await login(`return {error: {name: "AuthRetryableFetchError", status: 0}}`);
  sjekk("Innlogging når tjeneren ikke svarer", /nett/i.test(l?.tekst), l);
  l = await login(`return {error: {name: "AuthApiError", code: "invalid_credentials", status: 400}}`);
  sjekk("Innlogging med feil passord", /passord/i.test(l?.tekst), l);

  // Knappen «Logg inn» skal kunne leses på de mørke bildene.
  await start("parkhagen", {});
  await js(`bruker = null; tegnInnlogging()`);
  const farge = await js(String.raw`getComputedStyle(document.querySelector("#innlogging .btn")).color.match(/\d+/g).slice(0, 3).map(Number)`);
  sjekk("«Logg inn» er lys på den mørke forsiden", Math.min(...farge) > 180, farge);

  // Alle prosjektene har de samme tidene og filtrene. Ingen tider ser like ut, og om kvelden er det aldri sol.
  const like = {};
  for (const p of ["fjordtunet", "parkhagen", "teglverket"]) {
    await start(p, {step: 2, visited: [1, 2]});
    const felles = {filtre: await js(`[...document.querySelectorAll("[data-filter]")].map(f => f.dataset.filter + ":" + [...f.options].map(o => o.text)).join(" | ")`)};
    const finn = await js(`Object.fromEntries(["morning", "day", "evening"].map(s => [s, apartments.filter(a => a.sun === s).slice(0, 2).map(a => a.id)]))`);
    for (const [s, ider] of Object.entries(finn)) {
      await start(p, {step: 4, visited: [1, 3, 4], active: ider[0], favorites: ider});
      for (const rom of ["hus", "stue"]) {
        const syn = await js(`(document.querySelector("[data-vis-rom=${rom}]").click(), [...document.querySelectorAll("[data-vis-tid]")].map(b => { b.click(); const k = document.querySelector(".ef-preview"); return {navn: b.textContent, lys: k.querySelector("[data-lys]").textContent, bilde: k.querySelector("img").getAttribute("src").split("/").pop() + k.dataset.toning}; }))`);
        sjekk(`Fire ulike tider: ${p}, ${s}, ${rom}`, syn.length === 4 && new Set(syn.map(x => x.bilde)).size === 4, syn);
        sjekk(`Mørkt og uten sol om kvelden: ${p}, ${s}, ${rom}`, syn.at(-1).navn === "Kveld" && syn.at(-1).lys === "Ikke sol nå" && syn.at(-1).bilde.includes("-K"), syn.at(-1));
        felles[s + rom] = syn;
      }
      await start(p, {step: 3, visited: [1, 3], active: ider[0], hour: 14});
      await pause(2500);
      felles["tur" + s] = await js(`[...document.querySelectorAll("[data-tid]")].map(b => { b.click(); return b.textContent + ": " + document.querySelector(".bs-lys-naa").textContent; })`);
      sjekk(`Boligen viser sol én gang, ikke om kvelden: ${p}, ${s}`, felles["tur" + s].filter(t => t.endsWith("Sol inn nå")).length === 1 && felles["tur" + s].at(-1) === "Kveld: Ikke sol nå", felles["tur" + s]);
    }
    like[p] = JSON.stringify(felles);
  }
  sjekk("Alle tre prosjektene har like tider, lys og filtre", new Set(Object.values(like)).size === 1, like);

  // Besparelsen mot markedspris vises på boligsiden og i sammenligningen, og fristene har ikke gått ut.
  for (const p of ["fjordtunet", "parkhagen", "teglverket"]) {
    await start(p, {step: 3, visited: [1, 3], active: "302"});
    await pause(1500);
    const spart = await js(`money(lookup("302").marketPrice - lookup("302").price)`);
    sjekk(`Besparelsen vises på boligsiden: ${p}`, await js(`document.querySelector(".bs-spar strong")?.textContent`) === spart, spart);
    await start(p, {step: 4, visited: [1, 3, 4], active: "302", favorites: ["302", "201"]});
    sjekk(`Besparelsen vises i sammenligningen: ${p}`, await js(`document.querySelectorAll(".ef-spar").length`) === 2, spart);
    await js(`state.favorites = ["302", "201"]; state.submitted = true; state.step = 6; render()`);
    const kvittering = await js(`document.querySelector(".ef-confirmation")?.innerText`);
    sjekk(`Kvitteringen sier at valget er sendt inn: ${p}`, /sendt inn/.test(kvittering) && !/simulert|prototype/i.test(kvittering), kvittering);
  }

  // Hver side skal ha et ikon i fanen.
  for (const side of ["index.html", "boligvelger.html", "team.html"]) {
    await apne(BASE + side);
    sjekk("Ikon i fanen på " + side, await js(`Boolean(document.querySelector("link[rel=icon]"))`));
  }
} finally {
  await stopp();
}
console.log(feil.length ? `\n${feil.length} feil.` : "\nAlt i orden.");
process.exit(feil.length ? 1 : 0);
