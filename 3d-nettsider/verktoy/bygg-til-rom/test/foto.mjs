// Tar bilder av åpningen med tid i filnavnet: node foto.mjs [bredde] [høyde] [M for mobil] [bolig]   Legger dem i sc/
import {SIDE,start,w} from './felles.mjs';
const b=await start();
const [,,W=1440,H=810,M='',ID='404']=process.argv;const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',x=>['error','warn'].includes(x.type())&&console.log('CON',x.text()));
await p.setViewport({width:+W,height:+H,isMobile:M==='M',hasTouch:M==='M'});await p.goto(SIDE);await p.waitForSelector('canvas.klar');await w(3300);
const r=await p.evaluate(i=>{const r=document.querySelector(`[data-unit="${i}"]`).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},ID);await p.mouse.click(...r);await w(1300);
const c=await p.createCDPSession(),F=[];c.on('Page.screencastFrame',f=>{F.push([f.metadata.timestamp,f.data]);c.send('Page.screencastFrameAck',{sessionId:f.sessionId})});
await c.send('Page.startScreencast',{format:'jpeg',quality:80,everyNthFrame:1});
const t0=Date.now()/1000;await p.evaluate(()=>document.querySelector('[data-action=detail]').click());await p.waitForSelector('.bs.klar',{timeout:15000});console.log('klar etter',(Date.now()/1000-t0).toFixed(2),'s');await w(1200);await c.send('Page.stopScreencast');
const {writeFileSync,rmSync,mkdirSync}=await import('node:fs');rmSync('sc',{recursive:true,force:true});mkdirSync('sc');let n=0,sist=-1;
for(const [t,d] of F){const u=t-t0;if(u<0||u-sist<.07)continue;sist=u;writeFileSync(`sc/${String(n++).padStart(2,'0')}-${u.toFixed(2)}.jpg`,Buffer.from(d,'base64'))}
console.log('bilder',n,'av',F.length);await b.close();
