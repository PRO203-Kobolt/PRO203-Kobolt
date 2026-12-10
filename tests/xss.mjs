// Prøver å angripe Boligvelgeren med XSS i en ekte Chrome. Kjør: npm run test:xss
// Starter en lokal server selv, og trenger bare Node 22 og Chrome.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

const ROT = join(import.meta.dirname, "..");
const CHROME = process.env.CHROME ?? [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome"
].find(existsSync);
if (!CHROME) throw new Error("Fant ikke Chrome. Sett CHROME til programfilen.");

// Angrepet lykkes hvis elementet havner på siden, eller hvis koden i onerror kjører.
const ANGREP = `"'><img src=x data-xss onerror="window.__xss=1">`;
const PROSJEKTER = ["fjordtunet", "parkhagen", "teglverket"];
const TYPER = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".mp4": "video/mp4", ".ttf": "font/ttf" };

// Late som om databasen er fylt med angrep, slik den kan bli når boligene hentes fra Supabase.
const GIFT = {
  "/js/prosjekter.js": `;{const A=${JSON.stringify(ANGREP)};
    for (const p of PROSJEKTER) { for (const f of ["navn","sted","bygg","beskrivelse","frist","bilde","bildeAlt","koPlass"]) p[f] = A + p[f]; p.bygning.alt = A; }
    const ekte = lagBoliger; lagBoliger = p => ekte(p).map(b => ({...b, rooms: A, area: A, view: A, reason: A}));}`,
  "/js/tilbud.js": `;for (const l of Object.values(tilbudPerProsjekt)) for (const s of l) { s.navn = ${JSON.stringify(ANGREP)}; s.minutter = ${JSON.stringify(ANGREP)}; }`
};
let forgiftet = false;

const server = createServer((req, res) => {
  const sti = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const fil = normalize(join(ROT, sti));
  if (!fil.startsWith(ROT) || !existsSync(fil) || !extname(fil)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPER[extname(fil)] ?? "application/octet-stream", "cache-control": "no-store" });
  res.end(forgiftet && GIFT[sti] ? readFileSync(fil, "utf8") + GIFT[sti] : readFileSync(fil));
});
await new Promise(ok => server.listen(0, "localhost", ok));
const BASE = `http://localhost:${server.address().port}/`;

const profil = mkdtempSync(join(tmpdir(), "xss-"));
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run",
...(process.env.CI ? ["--no-sandbox"] : []), "about:blank"]);
const adresse = await new Promise((ok, feil) => {
  let tekst = "";
  chrome.stderr.on("data", d => { const t = (tekst += d).match(/ws:\/\/\S+/); if (t) ok(t[0]); });
  chrome.on("exit", () => feil(new Error("Chrome stoppet: " + tekst)));
});
const mal = (await (await fetch(`http://${new URL(adresse).host}/json`)).json()).find(m => m.type === "page");
const ws = new WebSocket(mal.webSocketDebuggerUrl);
await new Promise(ok => { ws.onopen = ok; });
let nr = 0;
const venter = new Map();
let feilPaSiden = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { venter.get(m.id)?.(m); venter.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") feilPaSiden.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === "Log.entryAdded" && m.params.entry.source === "security") feilPaSiden.push(m.params.entry.text);
};
const cdp = (method, params = {}) => new Promise(ok => { venter.set(++nr, ok); ws.send(JSON.stringify({ id: nr, method, params })); });
const js = async expression => {
  const { result } = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
};
const pause = ms => new Promise(ok => setTimeout(ok, ms));
async function apne(url) {
  await cdp("Page.navigate", { url: "about:blank" });
  await cdp("Page.navigate", { url });
  for (let i = 0; i < 100; i++) {
    await pause(100);
    if (await js(`location.href !== "about:blank" && document.readyState === "complete"`).catch(() => false)) break;
  }
  await pause(400);
}
for (const d of ["Page", "Runtime", "Log"]) await cdp(d + ".enable");

let feilet = 0;
const resultat = (navn, ok, info = "") => { if (!ok) feilet++; console.log(`${ok ? "OK    " : "FEIL  "} ${navn}${ok ? "" : " – " + info}`); };
const funn = () => js(`(() => { const e = [...document.querySelectorAll("[data-xss]")].map(x => x.parentElement?.className || x.parentElement?.tagName);
  return window.__xss || e.length ? "angrepet slapp inn i: " + ([...new Set(e)].join(", ") || "ukjent sted") : ""; })()`);
const sjekk = async navn => { await pause(150); const f = await funn(); resultat(navn, !f, f); };

async function gaGjennom(navn) {
  await sjekk(`${navn}: velge bolig`);
  await js(`document.querySelector('[data-unit="201"]')?.click()`);
  await pause(300);
  await sjekk(`${navn}: boligkortet`);
  await js(`state.favorites = ["201"]; openUnit("201")`);
  await pause(600);
  await sjekk(`${navn}: boligsiden`);
  // Den enkle boligsiden og kartlisten er ikke alltid i bruk, men koden ligger der.
  await js(`main.innerHTML = renderDetail() + renderMap() + invite()`);
  await sjekk(`${navn}: enkel boligside, liste og invitasjon`);
  for (const antall of [1, 2]) {
    await js(`state.favorites = ["201","202"].slice(0, ${antall}); state.submitted = false; visit(4); visit(5)`);
    await sjekk(`${navn}: rangering med ${antall}`);
    if (antall === 2) { await js(`visit(4)`); await sjekk(`${navn}: sammenligning`); await js(`visit(5)`); }
    await js(`state.submitted = true; visit(6)`);
    await sjekk(`${navn}: kvittering med ${antall}`);
  }
}

try {
  console.log("\n1. Det en bruker eller en lenke kan påvirke");
  for (const side of ["index.html", "boligvelger.html"]) {
    await apne(`${BASE}${side}?prosjekt=${encodeURIComponent(ANGREP)}#${encodeURIComponent(ANGREP)}`);
    await sjekk(`Adressefeltet, ${side}`);
  }
  for (const p of PROSJEKTER) {
    await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
    for (let step = 1; step <= 6; step++) {
      await js(`sessionStorage.setItem("kobolt-${p}-test-v1", JSON.stringify(((A) => ({step:${step}, visited:[1,2,3,4,5,6,A], active:A, hour:A,
        favorites:[A,"201","202"], submitted:A, filters:{rooms:A, price:A, minArea:A, sun:A, balcony:A}}))(${JSON.stringify(ANGREP)})))`);
      await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
      await sjekk(`Lagrede data, ${p}, steg ${step}`);
    }
    await js(`sessionStorage.clear()`);
  }
  await apne(`${BASE}boligvelger.html?prosjekt=parkhagen`);
  await js(`state.filters.price = readLimit(${JSON.stringify(ANGREP)}, true); state.filters.minArea = readLimit(${JSON.stringify(ANGREP)}, false); main.innerHTML = renderMap()`);
  await sjekk("Egen pris og eget areal");
  await js(`bruker = {email: ${JSON.stringify(ANGREP)}}; tegnInnlogging(); visInnlogging(${JSON.stringify(ANGREP)}); notify(${JSON.stringify(ANGREP)})`);
  await sjekk("E-post, innlogging og meldinger");

  console.log("\n2. Angrep som ligger i boligdataene");
  forgiftet = true;
  await apne(`${BASE}index.html`);
  await sjekk("Forsiden");
  for (const p of PROSJEKTER) {
    await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
    await gaGjennom(p);
  }
  forgiftet = false;

  console.log("\n3. Ekstra lås: nettleseren nekter å kjøre fremmed kode (CSP)");
  for (const side of ["index.html", "boligvelger.html", "team.html"]) {
    await apne(BASE + side);
    await js(`window.__xss = 0; document.body.insertAdjacentHTML("beforeend", ${JSON.stringify(ANGREP)})`);
    await pause(400);
    const kjort = await js(`window.__xss`);
    resultat(`Innsatt kode kjører ikke, ${side}`, kjort === 0, "koden kjørte");
  }

  await apne(BASE + "index.html");
  await js(`sessionStorage.clear()`); // ellers åpner siden på kvitteringen fra forrige del
  console.log("\n4. Siden virker fortsatt");
  for (const p of PROSJEKTER) for (const [hvor, base] of [["server", BASE], ["fil", pathToFileURL(ROT).href + "/"]]) {
    feilPaSiden = [];
    await apne(`${base}boligvelger.html?prosjekt=${p}`);
    await pause(2500);
    const mangler = await js(`[!window.supabase && "Supabase", !document.querySelector("[data-unit]") && "leilighetene", !window[prosjekt.bygning.navn] && "byggbildene", ...[...document.images].filter(i => i.getAttribute("src") && i.complete && !i.naturalWidth).map(i => i.src)].filter(Boolean).join(", ")`);
    resultat(`${p} fra ${hvor}`, !mangler && !feilPaSiden.length, [mangler, ...feilPaSiden].join(" | "));
  }
} finally {
  ws.close(); chrome.removeAllListeners("exit"); chrome.kill(); server.close();
  await pause(500);
  try { rmSync(profil, { recursive: true, force: true }); } catch { /* Chrome kan holde på filene litt til. */ }
}
console.log(feilet ? `\n${feilet} angrep eller sjekker feilet.` : "\nAlt i orden.");
process.exit(feilet ? 1 : 0);
