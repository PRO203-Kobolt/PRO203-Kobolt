// Bilder av flyturen inn i og ut av rommene: node romtur.mjs [klokkeslett] [bolig]   Legger dem i sc/
import {SIDE,start,w} from './felles.mjs';
import {writeFileSync,rmSync,mkdirSync} from 'node:fs';
const b=await start();
const p=await b.newPage();await p.setViewport({width:1440,height:810});await p.goto(SIDE);await w(1500);await p.evaluate(i=>openUnit(i),process.argv[3]||'404');await p.waitForSelector('.bs.klar');
if(process.argv[2]){await p.click(`[data-tid="${process.argv[2]}"]`)}await w(2500);
rmSync('sc',{recursive:true,force:true});mkdirSync('sc');const c=await p.createCDPSession();let n=0,sist=0;c.on('Page.screencastFrame',f=>{if(f.metadata.timestamp-sist>.2){sist=f.metadata.timestamp;writeFileSync(`sc/${String(n++).padStart(3,'0')}.jpg`,Buffer.from(f.data,'base64'))}c.send('Page.screencastFrameAck',{sessionId:f.sessionId})});
await c.send('Page.startScreencast',{format:'jpeg',quality:80});
for(const r of ['stue','veranda']){await p.click(`.bs-faner [data-rom=${r}]`);await w(300);await p.waitForSelector('.bs.klar');await w(1200);await p.click('.bs-ut');await w(300);await p.waitForSelector('.bs.klar');await w(1200)}
await b.close();
