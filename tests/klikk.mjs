// Klikker tilfeldig rundt i Boligvelgeren i en ekte Chrome og ser etter feil. Kjør: npm run test:klikk
// Samme frø gir samme klikk: FRO=7 KLIKK=200 npm run test:klikk
import { BASE, apne, cdp, feilPaSiden, js, mangler, pause, stopp } from "./nettleser.mjs";

const PROSJEKTER = ["fjordtunet", "parkhagen", "teglverket"];
const KLIKK = Number(process.env.KLIKK ?? 150);
let fro = Number(process.env.FRO ?? 1);
const tilfeldig = () => { fro = (fro + 0x6D2B79F5) | 0; let t = Math.imul(fro ^ (fro >>> 15), 1 | fro); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const funn = new Map();
const meld = (tekst, spor) => { if (!funn.has(tekst)) { funn.set(tekst, spor); console.log("FEIL  " + tekst + "\n      etter: " + spor); } };

// Alt som skal være sant på hver eneste skjerm.
const regler = `(() => {
  const ut = [], synlig = e => e.checkVisibility({visibilityProperty: true, opacityProperty: true});
  if (document.documentElement.scrollWidth > innerWidth + 1) ut.push("siden er bredere enn skjermen: " + document.documentElement.scrollWidth + " > " + innerWidth);
  for (const i of document.images) if (i.complete && i.getAttribute("src") && !i.naturalWidth) ut.push("ødelagt bilde " + i.getAttribute("src"));
  const t = document.body.innerText.match(/.{0,20}(undefined|NaN|\\[object|null kr).{0,20}/);
  if (t) ut.push("rar tekst: " + t[0]);
  if (!document.querySelector("main, #content")?.innerText.trim()) ut.push("tom side");
  for (const b of document.querySelectorAll("button, a, input, select")) if (synlig(b) && !(b.innerText?.trim() || b.getAttribute("aria-label") || b.labels?.length || b.querySelector("[aria-label]"))) ut.push("knapp uten navn: " + b.outerHTML.slice(0, 90));
  const ids = [...document.querySelectorAll("[id]")].map(e => e.id), dobbel = ids.find((x, i) => ids.indexOf(x) !== i);
  if (dobbel) ut.push("samme id to ganger: " + dobbel);
  return ut; })()`;
const velgbare = `[...document.querySelectorAll(document.querySelector("dialog[open]") ? "dialog[open] button" : "button, summary, select, input[type=range], [data-unit]")].filter(e => !e.disabled && e.checkVisibility({visibilityProperty: true}) && !["logg-ut", "logg-inn"].includes(e.dataset.action))`;

const mus = async (type, x, y) => cdp("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", clickCount: type === "mouseMoved" ? 0 : 1 });

try {
  for (const [navn, width, height] of [["PC", 1400, 900], ["mobil", 375, 812]]) {
    await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: navn === "mobil" });
    await cdp("Emulation.setTouchEmulationEnabled", { enabled: navn === "mobil" });
    for (const side of ["index.html", "team.html"]) {
      await apne(BASE + side);
      for (const f of [...await js(regler), ...feilPaSiden.splice(0)]) meld(`${navn}, ${side}: ${f}`, "åpnet siden");
    }
    for (const p of PROSJEKTER) {
      await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
      await js(`sessionStorage.clear()`);
      await apne(`${BASE}boligvelger.html?prosjekt=${p}`);
      feilPaSiden.splice(0);
      const spor = [];
      for (let n = 0; n < KLIKK; n++) {
        // Late som om noen er logget inn, så innsendingen kan prøves.
        await js(`bruker = {email: "test"}; if (typeof kanLagreFavoritter === "function") window.kanLagreFavoritter = () => false; 0`);
        const handling = tilfeldig();
        if (handling < .06) { await js(`history.back()`); await pause(300); if (await js(`location.href === "about:blank"`)) await apne(`${BASE}boligvelger.html?prosjekt=${p}`); spor.push("tilbake"); }
        else if (handling < .09) { await js(`location.reload()`); await pause(700); for (let i = 0; i < 50 && !await js(`typeof startet !== "undefined" && startet`); i++) await pause(200); spor.push("last på nytt"); }
        else if (handling < .12) { await cdp("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); spor.push("Esc"); }
        else {
          const m = await js(`(() => { const l = ${velgbare}; if (!l.length) return null; const e = l[Math.floor(${tilfeldig()} * l.length)];
            e.scrollIntoView({block: "center"}); const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
            const navn = (e.innerText || e.getAttribute("aria-label") || e.dataset.unit || e.tagName).trim().slice(0, 30);
            if (e.tagName === "SELECT") { e.selectedIndex = Math.floor(${tilfeldig()} * e.options.length); e.dispatchEvent(new Event("change", {bubbles: true})); return {navn: navn.split("\\n")[0] + " (liste)"}; }
            if (e.type === "range") { e.value = 8 + ${tilfeldig()} * 12; e.dispatchEvent(new Event("input", {bubbles: true})); e.dispatchEvent(new Event("change", {bubbles: true})); return {navn: "tid"}; }
            const topp = document.elementFromPoint(x, y);
            return {navn, x, y, dekket: topp && !e.contains(topp) && !topp.contains(e) ? topp.className?.baseVal ?? (topp.className || topp.tagName) : ""}; })()`);
          if (!m) {
            // «Tilbake» kan ha ført helt ut av siden. Da begynner vi på nytt.
            const her = await js("location.href");
            if (!her.includes("boligvelger.html")) { await apne(`${BASE}boligvelger.html?prosjekt=${p}`); continue; }
            meld(`${navn}, ${p}: ingenting å trykke på, ${her}`, spor.slice(-6).join(" > ")); break;
          }
          spor.push(m.navn);
          if (m.x !== undefined) { await mus("mouseMoved", m.x, m.y); await mus("mousePressed", m.x, m.y); await mus("mouseReleased", m.x, m.y); }
        }
        await pause(tilfeldig() < .15 ? 3600 : 260);
        const vei = spor.slice(-7).join(" > ");
        for (const f of [...await js(regler).catch(e => [e.message]), ...feilPaSiden.splice(0)]) meld(`${navn}, ${p}: ${f}`, vei);
        for (const f of mangler) if (f !== "/favicon.ico") meld("filen finnes ikke: " + f, vei);
      }
      console.log(`${navn}, ${p}: ${KLIKK} klikk`);
    }
  }
} finally {
  await stopp();
}
console.log(funn.size ? `\n${funn.size} feil funnet.` : "\nIngen feil.");
process.exit(funn.size ? 1 : 0);
