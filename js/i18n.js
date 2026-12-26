// A felület szövegei: data-t = szöveg, data-l = aria-label
import {LANGS,setLang,guessLang,UI,LANG} from './content.js';
const D=document,sel=D.getElementById('lang');
export function paintUI(){D.documentElement.lang=LANG;for(const e of D.querySelectorAll('[data-t]'))e.textContent=UI[e.dataset.t]??'';for(const e of D.querySelectorAll('[data-l]'))e.setAttribute('aria-label',UI[e.dataset.l]??'');sel.value=LANG;D.title=UI.title}
for(const l in LANGS){const o=D.createElement('option');o.value=l;o.lang=l;o.textContent=LANGS[l];sel.append(o)}
export const ready=(async()=>{try{await setLang(guessLang())}catch{await setLang('en')}paintUI();D.documentElement.classList.remove('w')})();
export async function pickLang(l){await setLang(l);paintUI();try{localStorage.setItem('patince-3d-lang',l)}catch{}try{const u=new URL(location);u.searchParams.set('lang',l);history.replaceState(null,'',u)}catch{}}
