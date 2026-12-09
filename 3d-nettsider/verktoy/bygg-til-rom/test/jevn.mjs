// Måler bilde for bilde hvor jevnt åpningen går: node jevn.mjs [bolig ...]
import {SIDE,start,w} from './felles.mjs';
const b=await start();
const p=await b.newPage();await p.setViewport({width:1440,height:810});await p.goto(SIDE);await p.waitForSelector('canvas.klar');await w(3000);
for(const id of process.argv.slice(2).length?process.argv.slice(2):['404','602']){const r=await p.evaluate(i=>{const r=document.querySelector(`[data-unit="${i}"]`).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]},id);await p.mouse.click(...r);await w(1200);
const R=await p.evaluate(()=>new Promise(ok=>{const t0=performance.now(),v=boligscene.varm(),raf=[],film=[];let l=t0,stopp=false;
const f=n=>{raf.push([Math.round(n-t0),+(n-l).toFixed(0),document.querySelector('.bs-loft')?1:0,+(v.currentTime*1000).toFixed(0)]);l=n;stopp||requestAnimationFrame(f)};requestAnimationFrame(f);
const g=(n,m)=>{film.push([Math.round(m.expectedDisplayTime-t0),Math.round(m.mediaTime*1000),v.classList.contains('vis')?1:0]);v.requestVideoFrameCallback(g)};v.requestVideoFrameCallback(g);
document.querySelector('[data-action=detail]').click();setTimeout(()=>{stopp=true;ok({raf,film})},4300)}));
const s=R.film.findIndex(x=>x[2]);console.log(id,'bilder vist',R.film.length-s,'| lange skjermbilder (>30 ms):',JSON.stringify(R.raf.filter(x=>x[1]>30).map(x=>x.slice(0,2))));
console.log(' film start',JSON.stringify(R.film.slice(0,14)));
console.log(' største hopp i filmen (ms vist / ms film):',JSON.stringify(R.film.slice(s+1).map((x,i)=>[x[0],x[0]-R.film[s+i][0],x[1]-R.film[s+i][1]]).filter(x=>x[1]>25||x[2]>25)));
console.log(' skjøt',JSON.stringify(R.raf.filter(x=>x[0]>780&&x[0]<1000)));
await p.click('.bs-ut');await p.waitForSelector('canvas.klar');await w(2500)}
await b.close();
