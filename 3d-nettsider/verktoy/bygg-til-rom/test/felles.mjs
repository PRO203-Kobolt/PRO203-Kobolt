// Felles for testene. SIDE = siden som testes (fil eller adresse, med ?prosjekt=... om den trengs). CHROME kan settes ved behov.
import pp from 'puppeteer-core';import {pathToFileURL} from 'node:url';import path from 'node:path';
const s=process.env.SIDE;if(!s){console.error('Sett SIDE til siden du vil teste, f.eks. ../boligvelger.html?prosjekt=fjordtunet');process.exit(1)}
const [fil,sok='']=s.split('?');export const SIDE=/^https?:/.test(s)?s:pathToFileURL(path.resolve(fil)).href+(sok&&'?'+sok);
export const start=()=>pp.launch({executablePath:process.env.CHROME??'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files','--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
export const w=ms=>new Promise(r=>setTimeout(r,ms));
