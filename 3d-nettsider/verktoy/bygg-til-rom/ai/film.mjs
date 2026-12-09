// node film.mjs <veo|h3> <start> <slutt> <ut> <promptfil> [sek] [opplosning] [modell]
// Bruk - som slutt for film uten sluttbild. h3_max tar 480p/768p, h3 tar 768p/2k.
import './nokkel.mjs';import {readFile,writeFile,appendFile} from 'node:fs/promises';
const [m,a,b,ut,pf,sek='5',opp='768p',mod='h3_max']=process.argv.slice(2);const H={Authorization:'Bearer '+process.env.LUMENON_API_KEY};
const api=async(p,o={})=>{const r=await fetch('https://lumenon.ai/api'+p,{...o,headers:H});if(r.status===429&&!o.method){await new Promise(f=>setTimeout(f,15000));return api(p,o)}const t=await r.text();if(!r.ok)throw Error(p+' '+r.status+' '+t.slice(0,300));return JSON.parse(t)};
const f=new FormData();f.set('prompt',(await readFile(pf,'utf8')).trim());f.set('number_of_videos','1');
f.set('start_image',new Blob([await readFile(a)],{type:'image/png'}),'a.png');if(b!=='-')f.set('end_image',new Blob([await readFile(b)],{type:'image/png'}),'b.png');
if(m==='veo'){f.set('aspect_ratio','VIDEO_ASPECT_RATIO_LANDSCAPE');f.set('upscale_resolution','1080p')}else{f.set('model',mod);f.set('resolution',opp);f.set('duration',sek)}
const base=m==='veo'?'/v2/veo':'/v2/hailuo',j=await api(base+'/frames-to-video',{method:'POST',body:f}),id=j.histories?.[0]?.id??j.id;
await appendFile('jobber.txt',`${new Date().toISOString()} film ${m} ${id} ${ut}\n`);console.log('jobb',id);
for(let i=0;i<150;i++){await new Promise(r=>setTimeout(r,8000));const t0=await api(base+'/tasks/'+id),t=t0.histories?.[0]??t0;if(t.status==='failed')throw Error('Feilet '+ut+' '+JSON.stringify(t.error??t).slice(0,300));if(t.status==='completed'){
 const h=await fetch(t.file_urls[0]);if(!h.ok)throw Error(`Nedlasting ${h.status}. Filmen er laget og betalt: hent den med hent.mjs`);
 const d=Buffer.from(await h.arrayBuffer());if(d.subarray(4,8).toString()!=='ftyp')throw Error('Nedlastingen er ikke en mp4. Filmen er laget og betalt: hent den med hent.mjs');
 await writeFile(ut,d);console.log('OK',ut);process.exit(0)}}
console.error('Ikke ferdig ennå, jobb '+id+'. Filmen er betalt og lages fortsatt: hent den senere med hent.mjs');process.exit(1);
