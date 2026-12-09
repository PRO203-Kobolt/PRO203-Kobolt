// Fotograferer en nettside mens den scroller:
//   node fotografer.mjs <adresse> <mappe> [antall bilder] [bredde] [høyde]
import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const [url, mappe, antall = 12, bredde = 1440, hoyde = 810] = process.argv.slice(2), n = +antall, w = +bredde, h = +hoyde;
const stopp = t => { console.log('FEIL: ' + t); process.exit(1); }, vent = ms => new Promise(r => setTimeout(r, ms));
if (!/^https?:\/\//.test(url ?? '') || !mappe || !(n > 0 && w > 0 && h > 0)) stopp('Skriv slik: node fotografer.mjs https://eksempel.no bilder/eksempel 12');
const sti = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(s => s && fs.existsSync(s));
if (!sti) stopp('Fant ikke Google Chrome på maskinen.');
fs.mkdirSync(mappe, { recursive: true });
const b = await puppeteer.launch({ executablePath: sti, headless: true, args: ['--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] });
try {
  const p = await b.newPage(), feil = new Set(), bilder = [];
  p.on('pageerror', e => feil.add(e.message)); p.on('console', m => m.type() === 'error' && feil.add(m.text().slice(0, 300)));
  await p.setViewport({ width: w, height: h }); await p.goto(url, { waitUntil: 'load', timeout: 60000 }); await vent(7000);
  // vanlige sider deles likt fra topp til bunn. Sider uten vanlig scroll får ett skjermhjul-steg per bilde.
  const lengde = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight), steg = lengde > h * .5 ? lengde / Math.max(1, n - 1) : h;
  for (let i = 0; i < n; i++) {
    if (i) for (let k = 0; k < 8; k++) { await p.mouse.move(w * (.5 + .06 * Math.sin(i + k)), h * .5); await p.mouse.wheel({ deltaY: steg / 8 }); await vent(45); }
    await vent(1300); const fil = `${mappe}/${String(i + 1).padStart(2, '0')}.jpg`; bilder.push('data:image/jpeg;base64,' + Buffer.from(await p.screenshot({ path: fil, type: 'jpeg', quality: 88 })).toString('base64'));
  }
  const fps = await p.evaluate(() => new Promise(r => { let k = 0; const t = performance.now(), f = () => { k++; performance.now() - t > 1500 ? r(Math.round(k / 1.5)) : requestAnimationFrame(f); }; f(); }));
  const q = await b.newPage(), ark = await q.evaluate(async (B, w, h) => {
    const kol = w < h ? 6 : 3, W = Math.min(w, 1800 / kol), H = W * h / w, c = document.createElement('canvas'); c.width = W * Math.min(kol, B.length); c.height = H * Math.ceil(B.length / kol); const x = c.getContext('2d');
    for (const [i, s] of B.entries()) { const m = new Image(); m.src = s; await m.decode(); const X = i % kol * W, Y = Math.floor(i / kol) * H; x.drawImage(m, X, Y, W, H); x.fillStyle = '#000c'; x.fillRect(X, Y, 30, 22); x.fillStyle = '#fff'; x.font = '15px monospace'; x.fillText(i + 1, X + 6, Y + 16); }
    return c.toDataURL('image/jpeg', .88).split(',')[1];
  }, bilder, w, h);
  fs.writeFileSync(`${mappe}/ark.jpg`, Buffer.from(ark, 'base64'));
  console.log(`OK: ${n} bilder i ${mappe}. Se på ${mappe}/ark.jpg først.\nBilder per sekund på denne maskinen: ${fps}`); feil.forEach(t => console.log('Feil på siden: ' + t));
} catch (e) { console.log('FEIL: ' + e.message); process.exitCode = 1; } finally { await b.close(); }
