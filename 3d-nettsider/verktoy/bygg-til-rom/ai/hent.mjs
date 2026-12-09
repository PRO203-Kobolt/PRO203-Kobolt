// Henter bilder og filmer som er laget og betalt, men ikke lastet ned (f.eks. etter feil 429). Leser jobber.txt.
// node hent.mjs [del av filnavn]   Skriver én linje per jobb den ser på: filnavn, FEILET eller IKKE FERDIG.
import './nokkel.mjs';import {readFile,writeFile,access} from 'node:fs/promises';
// Filtypen leses fra de første bytene i filen. Serveren kan si png om en jpeg.
const slag=d=>d.subarray(0,4).toString('hex')==='89504e47'?'png':d.subarray(8,12).toString()==='WEBP'?'webp':'jpg';
const L=(await readFile('jobber.txt','utf8').catch(()=>{console.error('Fant ingen jobber.txt i denne mappen. Kjør hent.mjs fra mappen jobben ble startet i.');process.exit(1)})).trim().split('\n').map(l=>l.trim().split(' ')),vil=process.argv[2]??'';
for(const r of L){const film=r[1]==='film',[id,ut]=film?[r[3],r[4]]:[r[2],r[3]],base=film&&r[2]!=='veo'?'/v2/hailuo':'/v2/veo';if(!ut||!ut.includes(vil))continue;
 let har=false;for(const f of film?[ut]:[ut+'-1.png',ut+'-1.jpg',ut+'-1.webp'])try{await access(f);har=true}catch{}
 if(har){console.log('FINNES',ut,'(allerede lastet ned. Flytt filene bort for å hente på nytt)');continue}
 let ferdig=false;
 for(let i=0;i<20&&!ferdig;i++){const s=await fetch(`https://lumenon.ai/api${base}/tasks/${id}`,{headers:{Authorization:'Bearer '+process.env.LUMENON_API_KEY}});
 if(!s.ok){await new Promise(f=>setTimeout(f,15000));continue}
 const j=await s.json(),t=j.histories?.[0]??j;
 if(t.status==='completed'){for(const [n,u] of t.file_urls.entries()){const h=await fetch(u);if(!h.ok){console.log('NEDLASTING FEILET',ut,h.status,'(jobben er betalt. Kjør hent.mjs igjen)');break}const d=Buffer.from(await h.arrayBuffer()),f=film?ut:`${ut}-${n+1}.${slag(d)}`;await writeFile(f,d);console.log(f)}ferdig=true;break}
 if(t.status==='failed'){console.log('FEILET',ut,t.error);ferdig=true;break}await new Promise(f=>setTimeout(f,6000))}
 if(!ferdig)console.log('IKKE FERDIG',ut,id,'(jobben er betalt og lages fortsatt. Vent noen minutter og kjør hent.mjs igjen. Ikke send den på nytt)')}
