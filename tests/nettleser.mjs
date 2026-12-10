// Starter en lokal tjener og en ekte Chrome for testene.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const ROT = join(import.meta.dirname, "..");
const CHROME = process.env.CHROME ?? [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome"
].find(existsSync);
if (!CHROME) throw new Error("Fant ikke Chrome. Sett CHROME til programfilen.");

const TYPER = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".mp4": "video/mp4", ".ttf": "font/ttf" };

export const mangler = new Set();
const server = createServer((req, res) => {
  const sti = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const fil = normalize(join(ROT, sti));
  if (!fil.startsWith(ROT) || !existsSync(fil) || !extname(fil)) { mangler.add(sti); res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPER[extname(fil)] ?? "application/octet-stream", "cache-control": "no-store" });
  res.end(readFileSync(fil));
});
await new Promise(ok => server.listen(0, "localhost", ok));
export const BASE = `http://localhost:${server.address().port}/`;

const profil = mkdtempSync(join(tmpdir(), "kobolt-"));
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
export const feilPaSiden = [];
ws.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { venter.get(m.id)?.(m); venter.delete(m.id); }
  if (m.method === "Runtime.exceptionThrown") feilPaSiden.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
  if (m.method === "Log.entryAdded" && m.params.entry.source === "security") feilPaSiden.push(m.params.entry.text);
  else if (m.method === "Log.entryAdded" && m.params.entry.level === "error" && !/favicon/.test(m.params.entry.url) && !/supabase/.test(m.params.entry.url ?? "")) feilPaSiden.push(m.params.entry.text + " " + m.params.entry.url);
};
export const cdp = (method, params = {}) => new Promise(ok => { venter.set(++nr, ok); ws.send(JSON.stringify({ id: nr, method, params })); });
export const js = async expression => {
  let result;
  // Mens siden lastes på nytt kan ikke Chrome svare. Da prøver vi igjen.
  for (let i = 0; i < 30 && !result; i++) {
    ({ result } = await Promise.race([cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }), pause(4000).then(() => ({}))]));
    if (!result) await pause(200);
  }
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
  return result.result.value;
};
export const pause = ms => new Promise(ok => setTimeout(ok, ms));
export async function apne(url) {
  await cdp("Page.navigate", { url: "about:blank" });
  await cdp("Page.navigate", { url });
  for (let i = 0; i < 100; i++) {
    await pause(100);
    if (await js(`location.href !== "about:blank" && document.readyState === "complete"`).catch(() => false)) break;
  }
  await pause(400);
}
for (const d of ["Page", "Runtime", "Log"]) await cdp(d + ".enable");
export async function stopp() {
  chrome.removeAllListeners("exit"); chrome.kill(); server.close();
  await pause(500);
  try { rmSync(profil, { recursive: true, force: true }); } catch { /* Chrome kan holde på mappen litt til. */ }
}
