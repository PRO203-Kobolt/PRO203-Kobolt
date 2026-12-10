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

  // Den som må logge inn for å sende inn, skal ikke måtte trykke en gang til.
  await start("parkhagen", rangering);
  await js(`bruker = null; db.auth.signInWithPassword = async () => { bruker = {email: "a@b.no"}; return {error: null}; };
    document.querySelector("[data-action=submit]").click();
    var s2 = document.querySelector(".login-skjema"); s2.epost.value = "a@b.no"; s2.passord.value = "x"; s2.requestSubmit()`);
  await pause(400);
  sjekk("Valget sendes inn etter innlogging", await js("state.step === 6"), await js("state.step"));

  // Knappen «Logg inn» skal kunne leses på de mørke bildene.
  await start("parkhagen", {});
  await js(`bruker = null; tegnInnlogging()`);
  const farge = await js(String.raw`getComputedStyle(document.querySelector("#innlogging .btn")).color.match(/\d+/g).slice(0, 3).map(Number)`);
  sjekk("«Logg inn» er lys på den mørke forsiden", Math.min(...farge) > 180, farge);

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
