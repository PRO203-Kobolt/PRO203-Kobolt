// Måler om noe hakker fra trykket til boligen ligger åpen
import {SIDE,start,w} from './felles.mjs';
const b=await start();
for(const [W,H] of [[1440,810],[1920,1080]]){const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.setViewport({width:W,height:H});await p.goto(SIDE);await p.waitForSelector('canvas.klar');await w(3000);
for(const id of ['404','602']){const r=await p.evaluate(i=>{const r=document.querySelector(`[data-unit="${i}"]`).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},id);await p.mouse.click(...r);await w(1200);
console.log(W,id,await p.evaluate(()=>new Promise(ok=>{const L=[];let l=performance.now();const t0=l;document.querySelector('[data-action=detail]').click();const f=n=>{if(n-l>22)L.push([Math.round(n-t0),Math.round(n-l)]);l=n;n-t0>3200?ok('hakk [når, ms]: '+JSON.stringify(L)):requestAnimationFrame(f)};requestAnimationFrame(f)})));
await p.click('.bs-ut');await p.waitForSelector('canvas.klar');await w(2500)}}
await b.close();
