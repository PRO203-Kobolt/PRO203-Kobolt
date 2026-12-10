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

  // Alle tidene man kan velge i sammenligningen og i boligen, skal gi forskjellige bilder fra tiden før.
  for (const p of ["fjordtunet", "parkhagen", "teglverket"]) {
    await start(p, {});
    const finn = await js(`Object.fromEntries(["morning", "day", "evening"].map(s => [s, apartments.filter(a => a.sun === s && a.status !== "sold").slice(0, 2).map(a => a.id)]))`);
    for (const [s, ider] of Object.entries(finn)) {
      await start(p, {step: 4, visited: [1, 3, 4], active: ider[0], favorites: ider});
      const bilder = await js(`[...document.querySelectorAll("[data-vis-tid]")].map(b => { b.click(); return [...document.querySelectorAll("[data-sammenlign]")].map(i => i.getAttribute("src")).join() })`);
      sjekk(`Ingen like tider i sammenligningen: ${p}, ${s}`, bilder.length > 1 && bilder.every((b, i) => !i || b !== bilder[i - 1]), bilder);
      const valgt = await js(`[...document.querySelectorAll("[data-vis-tid][aria-pressed=true]")].length`);
      sjekk(`Én tid er valgt: ${p}, ${s}`, valgt === 1, valgt);
    }
    const blandet = [finn.morning[0], finn.evening[0]];
    await start(p, {step: 4, visited: [1, 3, 4], active: blandet[0], favorites: blandet});
    const n = await js(`document.querySelectorAll("[data-vis-tid]").length`);
    sjekk(`Alle fire tidene når boligene har ulik sol: ${p}`, n === 4, n);
    await js(`document.querySelector("[data-vis-rom=bad]").click()`);
    sjekk(`Ingen tidsvalg på badet: ${p}`, await js(`getComputedStyle(document.querySelector("[data-vis-tid]").parentElement).visibility`) === "hidden");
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
