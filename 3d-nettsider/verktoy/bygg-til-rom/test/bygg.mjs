// Prøver bygget på PC og mobil: peke, velge hjørneboligene og filtrere. node bygg.mjs <navn på bildene>   Legger dem i sc/
import {SIDE,start,w} from './felles.mjs';
import {mkdirSync} from 'node:fs';mkdirSync('sc',{recursive:true});const P=process.argv[2]??'bygg';
const b=await start();
const ok=(t,v)=>console.log(v?'ok  ':'FEIL',t);
for(const [W,H,M] of [[1440,810,0],[390,844,1]]){const c=await b.createBrowserContext(),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',x=>['error','warn'].includes(x.type())&&console.log('CON',x.text()));
await p.setViewport({width:W,height:H,isMobile:!!M,hasTouch:!!M,deviceScaleFactor:M?2:1});await p.goto(SIDE);await p.waitForSelector('canvas.klar',{timeout:20000});await w(3500);
const s=n=>p.screenshot({path:`sc/${P}-${W}-${n}.jpg`,type:'jpeg',quality:88}),er=q=>p.evaluate(q=>!!document.querySelector(q),q);
const mid=id=>p.evaluate(i=>{const r=document.querySelector(`[data-unit="${i}"]`).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},id);const E=await p.evaluate(()=>prosjekt.etasjer);
const tr=async id=>M?p.touchscreen.tap(...await mid(id)):p.mouse.click(...await mid(id));
await s('1ro');
if(!M){await p.mouse.move(...await mid('203'),{steps:6});await w(1000);await s('2hover');ok('hover 203',await p.evaluate(()=>document.querySelector('.fs-num').textContent==='203'))}
for(const id of [E*100+1+'',E*100+4+'','101','104']){await tr(id);await w(1300);ok('valgt '+id,await p.evaluate(i=>document.querySelector('.fs-card.valgt .fs-num')?.textContent===i,id));await s('3valgt-'+id);await p.keyboard.press('Escape');await w(300)}
await p.select('[data-filter=sun]','evening');await w(300);if(M)await p.evaluate(()=>scrollTo(0,0));else await p.mouse.move(60,500);await w(1100);await s('4filter');await p.select('[data-filter=sun]','all');await w(300);await p.evaluate(()=>scrollTo(0,0));
ok('ingen sidelengs rulling',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await c.close()}
await b.close();
