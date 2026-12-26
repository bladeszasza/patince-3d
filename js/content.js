// Tartalom: ami nyelvtől független, itt van; a szövegek a js/lang mappában.
export const LANGS={hu:'Magyar',sk:'Slovenčina',en:'English',de:'Deutsch',es:'Español',nl:'Nederlands',it:'Italiano'};
export let LANG='en',UI={},ERA={},SPOT={},STOP=[],BOOK={},QUIZ=[];
export async function setLang(l){const m=await import(`./lang/${l}.js`);LANG=l;const j=x=>typeof x==='string'?x.replace(/(\d) ?– ?(?=\d)/g,s=>s.replace(/ ?– ?/,d=>d.length>1?'\u00a0–\u00a0':'\u2060–\u2060')):Array.isArray(x)?x.map(j):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,j(v)])):x;UI=j(m.UI);ERA=j(m.ERA);SPOT=j(m.SPOT);STOP=j(m.STOP);BOOK=j(m.BOOK);QUIZ=j(m.QUIZ)}
export function guessLang(){const ok=l=>l&&LANGS[l]?l:null;let s=null;try{s=localStorage.getItem('patince-3d-lang')}catch{}return ok(new URLSearchParams(location.search).get('lang'))||ok(s)||(navigator.languages||[navigator.language||'en']).map(l=>l.slice(0,2)==='cs'?'sk':l.slice(0,2)).find(l=>LANGS[l])||'en'}
/* Pontok a modellben. e: korszak vagy nézet; v: bizonyíték (0 ma is látható, 1 feltárt, 2 rekonstrukció, 3 írott forrás, 4 feltevés);
   p: helye; in: belül van; cam/to: honnan nézzük; s: források */
export const SPOTS=[
 {id:'kvader',e:'r50',v:0,p:[2.35,2.3,2.8],cam:[6.2,2.2,8.4],to:[1.4,2,2.2],s:['aps','geo']},
 {id:'kapu',e:'r50',v:1,p:[-.45,2.25,2.95],cam:[-2.6,1.6,7.2],to:[-.45,1.2,2.6],s:['aps']},
 {id:'reskint',e:'r50',v:1,p:[6.2,3.15,0],cam:[11.4,2.6,3.6],to:[5.4,2.4,0],s:['aps']},
 {id:'harang',e:'r50',v:4,p:[-7.6,4.5,2.5],cam:[-14.2,3.0,8.2],to:[-6.6,2.5,1.6],s:['nap','aps']},
 {id:'kofarago',e:'r50',v:2,p:[-5.6,2.1,5.7],cam:[-8.6,1.7,8.6],to:[-5.2,1.1,5.4],s:[]},
 {id:'resbent',e:'r50',v:1,in:1,p:[5.3,2.85,0],cam:[1.2,1.65,.05],to:[5,2.0,0],s:['aps']},
 {id:'karzat',e:'r50',v:1,in:1,p:[-1.0,2.3,0],cam:[2.7,1.5,.1],to:[-1.6,1.95,0],s:['aps','nap']},
 {id:'fulke',e:'r50',v:1,in:1,p:[4.75,1.45,-1.25],cam:[3.25,1.5,-.35],to:[4.75,1.1,-1.3],s:['aps']},
 {id:'mise',e:'r50',v:2,in:1,p:[3.9,1.95,0],cam:[-.4,1.5,.05],to:[4.4,1.3,0],s:[]},
 {id:'tuz',e:'rom',v:1,p:[-1.75,2.0,1.85],in:1,cam:[-.6,1.5,-1.5],to:[-1.9,1.6,1.85],s:['aps','pra']},
 {id:'romfal',e:'rom',v:3,p:[1.9,4.1,1.2],cam:[8.4,4.6,9.4],to:[1,1.9,0],s:['aps','wsk']},
 {id:'pasztor',e:'rom',v:2,p:[4.5,2.05,5.9],cam:[6.6,1.6,9.6],to:[4.2,1.3,5.4],s:['pns']},
 {id:'eloter',e:'bar',v:3,p:[-.45,3.6,4.5],cam:[3.2,2.1,9.6],to:[-.5,1.6,3.6],s:['aps']},
 {id:'nagyablak',e:'bar',v:0,p:[1.2,4.0,2.8],cam:[5.0,2.6,8.4],to:[.8,2.9,2.6],s:['aps']},
 {id:'allatok',e:'bar',v:2,p:[-7.4,2.0,1.6],cam:[-4.9,1.75,4.6],to:[-8.4,1.0,.8],s:['pns']},
 {id:'vendel',e:'bar',v:3,in:1,p:[4.7,1.5,-1.0],cam:[1.6,1.7,.02],to:[5,1.75,0],s:['pns']},
 {id:'felirat',e:'bar',v:0,in:1,p:[4.75,4.12,0],cam:[2.7,1.75,.0],to:[4.6,3.1,0],s:['pra']},
 {id:'fakarzat',e:'bar',v:3,in:1,p:[-1.2,2.75,0],cam:[2.5,1.75,-.2],to:[-1.6,1.7,.1],s:['aps']},
 {id:'torony',e:'saj',v:3,p:[-2.4,9.4,0],cam:[-13.5,5.2,11.5],to:[-1,4.4,0],s:['aps','dn4']},
 {id:'beton',e:'saj',v:3,p:[1.4,.9,2.9],cam:[4.6,1.7,8.0],to:[.8,1.3,2.6],s:['aps','dn4']},
 {id:'arviz',e:'saj',v:3,p:[6.3,1.1,.6],cam:[8.6,2.6,13.2],to:[2.6,2.3,0],s:['obt','aps']},
 {id:'befalazott',e:'ma',v:0,p:[-.45,1.7,2.85],cam:[-3.6,1.7,7.4],to:[-.5,1.3,2.6],s:['aps','dn4']},
 {id:'teto',e:'ma',v:0,p:[-.4,7.4,1.2],cam:[-10.5,6.6,11.5],to:[0,4.4,0],s:['aps','dn4']},
 {id:'allvany',e:'ma',v:0,p:[2.2,3.6,4.0],cam:[-.6,2.3,8.6],to:[2.1,2.2,3],s:['aps','dn4']},
 {id:'falbent',e:'ma',v:0,in:1,p:[1.2,2.3,-1.85],cam:[.6,1.5,1.35],to:[1.6,1.7,-1.8],s:['aps','nap']},
 {id:'romaiko',e:'dig',v:1,p:[1.95,-.6,3.1],cam:[2.7,2.1,6.1],to:[1.5,-1.1,2.9],s:['aps','nap','geo']},
 {id:'alap',e:'dig',v:1,p:[-.9,-1.0,3.05],cam:[-3.6,2.3,6.3],to:[-1.2,-1.1,2.9],s:['aps']},
 {id:'kocka',e:'dig',v:1,p:[0,-.25,0],cam:[-1.4,2.4,2.7],to:[.1,-.4,-.1],s:['nap']},
 {id:'egett',e:'dig',v:1,p:[.35,-.45,-1.3],cam:[-.9,2.1,1.5],to:[.3,-.6,-1.1],s:['aps','nap','pra']},
 {id:'fekete',e:'dig',v:1,p:[2.15,-1.52,.5],cam:[-.3,1.1,.75],to:[2.2,-1.35,.1],s:['nap']},
 {id:'nyakek',e:'dig',v:1,p:[2.15,-.8,-.62],cam:[.75,.35,.35],to:[2.2,-.85,-.6],s:['nap']},
 {id:'labazat',e:'dig',v:1,p:[-1.02,.1,0],cam:[.7,1.8,1.6],to:[-1.1,-.2,0],s:['aps','nap']},
 {id:'ima',e:'ima',v:4,p:[0,3.0,0],cam:[-9,4.4,9.4],to:[0,1.0,0],s:['dn4']},
 {id:'szentely',e:'szentely',v:4,p:[-.4,3.4,0],cam:[-9.6,4.2,8.2],to:[-.3,1.1,0],s:['nap','dn4','stv']},
 {id:'nyugtorony',e:'torony',v:4,p:[-5.2,13.2,0],cam:[-19,7.5,18],to:[-1.8,5.2,0],s:['aps','dn4']}];
// A vezetés állomásai: korszak, kamera, óra, nézet
export const TOUR=[
 {e:'ma',cam:[-7.6,3.4,14.6],to:[0,2.8,0],h:10.2},
 {e:'ma',v:'dig',cam:[2.7,1.7,5.9],to:[1.35,-1.05,2.9],h:10.6},
 {e:'ma',v:'ima',cam:[-9,4.4,9.4],to:[0,1.0,0],h:18.2},
 {e:'r50',v:'build',cam:[-7.4,4.2,13.6],to:[-.2,2.6,0],h:9.6},
 {e:'r50',cam:[-.4,1.5,.05],to:[4.4,1.45,0],h:5.62},
 {e:'r50',cam:[2.7,1.5,.1],to:[-1.6,2.1,0],h:12.2},
 {e:'ma',v:'dig',cam:[-1.2,2.5,1.9],to:[.5,-.6,-.4],h:12.5},
 {e:'rom',cam:[8.2,1.8,11],to:[1.6,1.8,1.6],h:7.7},
 {e:'bar',cam:[-4.7,1.8,4.6],to:[-8.5,1.0,.7],h:9.4},
 {e:'bar',cam:[.2,1.65,.0],to:[4.9,1.8,0],h:11.2},
 {e:'saj',cam:[-8.8,3.0,13.6],to:[-.5,3.9,0],h:12.6},
 {e:'ma',cam:[-9.4,3.1,11.4],to:[0,2.8,0],h:17}];
export const SRC={aps:['apsida.sk: Patince','https://apsida.sk/c/14207/patince'],ap2:['apsida.sk: Unikátne objavy pri výskume kostolíka v Patinciach (2023)','https://apsida.sk/c/1922/unikatne-objavy-pri-vyskume-kostolika-v-patinciach'],
 geo:['ŠGÚDŠ, D. Pivko: Kostol sv. Vendelína – Patince','https://app.geology.sk/dekam/info/0EDA01C1-9384-49F8-80EB-B3893DF84915/1'],
 nap:['Napunk (2023)','https://napunk.dennikn.sk/hu/3578693/atlagos-falusi-templomnak-hittek-de-amit-a-falak-alatt-talaltak-attol-a-regeszek-alla-is-leesett-ez-a-felfedezes-ujrairhatja-pat-es-az-egesz-regio-tortenetet/'],
 dn3:['Denník N (2023)','https://dennikn.sk/3624545/jeden-z-objavov-roka-archeologovia-nasli-pod-kostolom-pri-komarne-stely-z-rimskeho-obdobia/'],
 dn4:['Denník N (2024)','https://dennikn.sk/4269665/rekonstrukciu-jednej-z-najstarsich-sakralnych-pamiatok-na-slovensku-prerusili-dotacia-z-ministerstva-kultury-uz-asi-nebude/'],
 pra:['Pravda (2024)','https://zurnal.pravda.sk/neznama-historia/clanok/704665-rimske-nalezy-v-patinciach-mozu-byt-objavom-roka/'],
 stv:['STVR (2023)','https://spravy.stvr.sk/2023/10/kamenny-kostolik-pri-komarne-moze-byt-objavom-roka-archeologovia-v-nom-nasli-mnozstvo-vzacnych-nalezov/'],
 tkk:['TK KBS (2023)','https://www.tkkbs.sk/view.php?cisloclanku=20231027021'],
 pns:['Pamiatky na Slovensku','https://www.pamiatkynaslovensku.sk/patince-kostol-sv-vendelina'],obm:['Pat község: műemlékek','https://www.obecpatince.sk/kozsegunk/muemlekeink/'],obt:['Obec Patince: história','https://www.obecpatince.sk/obec-2/historia-1/'],
 vis:['visitdanube.eu','https://www.visitdanube.eu/hu/reszletek-1/szent-vendel-romai-katolikus-templom'],wsk:['Wikipédia (sk): Patince','https://sk.wikipedia.org/wiki/Patince'],
 kop:['Comenius University: Kopčany','https://fmph.uniba.sk/en/news-detail/back_to_page/fakulta-matematiky-fyziky-a-informatiky-uk/article/kostol-v-kopcanoch-patri-medzi-najstrarsie-v-strednej-europe/'],un1:['UNESCO 367: Trier','https://whc.unesco.org/en/list/367'],tri:['Wikipedia: Trier Cathedral','https://en.wikipedia.org/wiki/Trier_Cathedral'],
 osm:['OpenStreetMap (© contributors, ODbL)','https://www.openstreetmap.org/copyright']};
