// node bilde.mjs image <promptfil> <utfil uten endelse> <antall> [referansebilder...]
// OPP=none slår av oppskalering. FORMAT=IMAGE_ASPECT_RATIO_PORTRAIT gir høydeformat.
import './nokkel.mjs';
import { readFile, writeFile, appendFile } from 'node:fs/promises';
import { basename, extname } from 'node:path';
const api = async (path, opt = {}) => {
  const r = await fetch('https://lumenon.ai/api' + path, { ...opt, headers: { ...opt.headers, Authorization: `Bearer ${process.env.LUMENON_API_KEY}` } });
  if (r.status === 429 && (opt.method ?? 'GET') === 'GET') { await new Promise(f => setTimeout(f, 15000)); return api(path, opt); }
  const t = await r.text(); if (!r.ok) throw new Error(`${path} ${r.status}: ${t.slice(0, 400)}`); return JSON.parse(t);
};
// Filtypen leses fra de første bytene i filen. Serveren kan si png om en jpeg.
const slag = d => d.subarray(0, 4).toString('hex') === '89504e47' ? 'png' : d.subarray(8, 12).toString() === 'WEBP' ? 'webp' : 'jpg';
const [cmd, promptFile, out, count = '1', ...refs] = process.argv.slice(2);
if (cmd !== 'image') throw new Error('Ukjent kommando');
const form = new FormData();
form.set('prompt', (await readFile(promptFile, 'utf8')).trim());
form.set('model', 'nano_banana_pro'); form.set('aspect_ratio', process.env.FORMAT ?? 'IMAGE_ASPECT_RATIO_LANDSCAPE'); form.set('number_of_images', count); form.set('upscale_resolution', process.env.OPP ?? '2k');
for (const f of refs) form.append('reference_images', new Blob([await readFile(f)], { type: extname(f) === '.png' ? 'image/png' : 'image/jpeg' }), basename(f));
const made = await api('/v2/veo/create-image', { method: 'POST', body: form });
const id = made.histories?.[0]?.id ?? made.id;
await appendFile('jobber.txt', `${new Date().toISOString()} image ${id} ${out}\n`); console.log('jobb', id);
for (let i = 0; i < 100; i++) {
  await new Promise(r => setTimeout(r, 6000));
  const t = await api(`/v2/veo/tasks/${id}`), task = t.histories?.[0] ?? t;
  if (task.status === 'failed') throw new Error('Feilet: ' + (task.error ?? JSON.stringify(task).slice(0, 400)));
  if (task.status !== 'completed') continue;
  for (const [n, url] of task.file_urls.entries()) { const r = await fetch(url); if (!r.ok) throw new Error('Nedlasting ' + r.status); const d = Buffer.from(await r.arrayBuffer()); const f = `${out}-${n + 1}.${slag(d)}`; await writeFile(f, d); console.log(f); }
  process.exit(0);
}
throw new Error('Ikke ferdig ennå, jobb ' + id);
