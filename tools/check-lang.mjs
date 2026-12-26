// A hét nyelv kulcsainak és tömbjeinek összevetése a magyarral
import {SPOTS,TOUR,LANGS} from '../js/content.js';import fs from 'node:fs';
const shape=(o,p='')=>Array.isArray(o)?[`${p}[${o.length}]`,...o.flatMap((x,i)=>shape(x,`${p}.${i}`))]:o&&typeof o==='object'?Object.keys(o).sort().flatMap(k=>shape(o[k],`${p}.${k}`)):typeof o==='string'?(o.trim()?[p]:[p+' ÜRES']):[`${p}=${o}`];
const M={};for(const l in LANGS)M[l]={...(await import(`../js/lang/${l}.js`))};const A=new Set(shape(M.hu));let bad=0;const say=t=>{bad++;console.log(t)};
for(const l in M){const s=new Set(shape(M[l]));for(const k of A)if(!s.has(k))say(`${l} hiányzik ${k}`);for(const k of s)if(!A.has(k))say(`${l} többlet ${k}`);if(M[l].STOP.length!==TOUR.length)say(l+' STOP');for(const q of SPOTS)if(!M[l].SPOT[q.id])say(`${l} SPOT ${q.id}`)}
const src=['index.html','js/main.js','js/book.js','js/i18n.js'].map(f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8')).join('\n');for(const m of src.matchAll(/data-[tl]="([a-z_0-9]+)"|UI\.([a-z_0-9]+)/g)){const k=m[1]||m[2];if(M.hu.UI[k]==null)say('UI kulcs nincs: '+k)}
console.log(bad?`${bad} hiba`:'mind a hét nyelv rendben');process.exit(bad?1:0);
