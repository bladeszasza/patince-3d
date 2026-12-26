import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeTextures} from './textures.js';
import {U,makeSet,newSet} from './materials.js';
import {wendel,medal,lace} from './pictures.js';
import {makeEra} from './era.js';
import {Sky} from './sky.js';
import {Interior} from './light.js';
import {buildGround,groundMat,splat,G,buildWater,forest,height} from './land.js';
import {props,modern,gardenModern} from './props.js';
import {Folk} from './folk.js';
import {buildBelow} from './below.js';
import {buildGhosts,GHOSTS} from './ghosts.js';
import {Walker,inside,sdIn} from './walk.js';
import {Sound} from './audio.js';
import {ERAS,P} from './plan.js';
import {ERA,SPOT,STOP,SPOTS,TOUR,SRC,UI,LANG} from './content.js';
import {ready,pickLang} from './i18n.js';
import {openBook} from './book.js';
import {clamp,lerp,ease,smooth} from './util.js';
const $=i=>document.getElementById(i),B=document.body,V=a=>new THREE.Vector3(...a),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches,low=touch||innerWidth<760||(navigator.hardwareConcurrency||8)<4,small=()=>innerWidth<=820&&innerHeight>540;
const pause=()=>new Promise(r=>setTimeout(r,16)),bar=(f,t)=>{$('bar').style.width=f*100+'%';delete $('loadtext').dataset.t;$('loadtext').textContent=t;return pause()};
export const VC=['#2f6c3c','#b07416','#7a6a55','#1f3f78','#a3321c'];
await ready;let R;
try{R=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,powerPreference:'high-performance'})}catch(e){delete $('loadtext').dataset.t;$('loadtext').textContent=UI.nogl;throw e}
R.toneMapping=THREE.ACESFilmicToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
const maxPR=Math.min(devicePixelRatio||1,low?1.5:1.75);let pr=Math.min(maxPR,low?1.15:1.5);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,.1,9000),ctl=new OrbitControls(cam,R.domElement);ctl.enableDamping=!calm;ctl.dampingFactor=.09;ctl.maxDistance=140;ctl.maxPolarAngle=1.62;ctl.rotateSpeed=.62;ctl.zoomSpeed=.8;ctl.enabled=false;
// ---------- világ
await bar(.08,UI.ld_tex);const T=makeTextures(low);T.wendel=wendel();T.medal=medal();T.lace=lace();U.uNoise.value=T.noise;U.uRub.value=T.rubble.map;
await bar(.4,UI.ld_land);const sky=new Sky(scene,low?2048:4096),inn=new Interior(scene,T),water=buildWater(T);scene.add(buildGround(groundMat(T)),water.group,forest(T,low));const ghosts=buildGhosts();scene.add(ghosts.group);
const mu=newSet(),mset=makeSet(T,mu),vill=modern(T,mset);vill.add(gardenModern(T,mset,low));vill.visible=false;scene.add(vill);
const eras={},spl={},isNew=e=>e==='saj'||e==='ma';let below=null;
function build(id){if(eras[id])return eras[id];const e=makeEra(id,T);spl[id]=splat(id);e.props=props(id,T,makeSet(T,{uBuild:{value:new THREE.Vector2(1.2,8)},uGone:e.u.uGone,uCome:e.u.uCome}),e.lv.g,e.tops,low);e.folk=new Folk(id,e.u,low);e.g.add(e.props,e.folk.g);e.g.visible=false;scene.add(e.g);if(id==='ma'){below=buildBelow(e.set);e.g.add(below)}return eras[id]=e}
// ---------- állapot
const S={era:'r50',mode:'intro',view:null,roof:false,cut:false,ev:false,pins:true,h:9.8,card:null},A={roof:0,cut:3.7,dig:0,ev:0,h:9.8,vx:0,vy:0,ex:1.05,fov:46,build:1.2,low:0};
let cur=null,tr=null,fly=null,busy=false,dirty=2;const snd=new Sound(),walker=new Walker(cam,R.domElement);walker.step=s=>snd.step(s);
await bar(.58,UI.ld_build);cur=build('r50');cur.g.visible=true;
function shared(e){const id=e.id;U.uFlo.value=e.lv.f;U.uStand.value=id==='rom'?0:1;U.uGal.value=id==='rom'||id==='ma'?0:1;inn.era(id,e.lv.f,e.cand);G.uDry.value={r50:.2,rom:1,bar:.4,saj:.1,ma:.5}[id];water.canal.visible=isNew(id);inn.set(sky)}
G.tA.value=G.tB.value=spl.r50;A.low=cur.lv.g;U.uLow.value=A.low;sky.set(S.h);shared(cur);
const FULL=e=>!S.view||S.view==='torony';
async function setEra(id,{quick=false}={}){if(tr)endTr();S.era=id;paintEras();if(cur.id===id)return;if(!eras[id]){const b=document.querySelector(`#eras [data-e=${id}]`);b?.setAttribute('aria-busy','true');await pause();await pause();build(id);b?.removeAttribute('aria-busy');if(S.era!==id)return}
  if(tr)endTr();const a=cur,b=eras[id];cur=b;b.g.visible=true;b.u.uBuild.value.x=1.2;G.tA.value=spl[a.id];G.tB.value=spl[id];G.uMix.value=0;const va=isNew(a.id),vb=isNew(id);if(vb)vill.visible=true;tr={a,b,t:0,mid:false,va,vb,low0:A.low,d:quick||calm?.01:1.7};walker.on&&walkWorld();$('t-dig').disabled=false}
function endTr(){const{a,b,va,vb}=tr;if(!tr.mid)shared(b);a.g.visible=false;a.u.uGone.value=-9;b.u.uCome.value=99;mu.uGone.value=-9;mu.uCome.value=99;vill.visible=vb;G.tA.value=spl[b.id];G.uMix.value=0;A.low=b.lv.g;tr=null}
function stepTr(dt){tr.t+=dt/tr.d;const k=Math.min(1,tr.t),h=-2.4+Math.pow(k,1.5)*20,{a,b,va,vb}=tr;a.u.uGone.value=h;b.u.uCome.value=h;if(va!==vb)(va?mu.uGone:mu.uCome).value=h;G.uMix.value=smooth(0,.7,k);A.low=lerp(tr.low0,b.lv.g,smooth(0,.6,k));if(!tr.mid&&k>.28){tr.mid=true;shared(b)}if(k>=1)endTr()}
// ---------- kamera
const shade=$('shade');const aspect=()=>innerWidth/innerHeight;
function fit(c,t){const p=V(c),q=V(t);if(!inside(p)&&!(S.view==='dig'&&p.y<3)&&aspect()<1)p.sub(q).multiplyScalar(lerp(1.66,1,clamp((aspect()-.45)/.55))).add(q);if(!inside(p))p.y=Math.max(p.y,height(p.x,p.z,A.low)+.6);return[p,q]}
function flyTo(c,t,ms=1700){return new Promise(res=>{if(fly)fly.res();const[p,q]=fit(c,t),p0=cam.position.clone(),q0=walker.on||S.mode==='walk'?p0.clone().add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(4)):ctl.target.clone();const open=S.cut||S.roof||S.view&&S.view!=='build'&&S.view!=='torony';if(calm||(inside(p0)!==inside(p)&&!open)){fly={blink:0,p,q,res,done:false};shade.classList.add('on');return}
    const a0=Math.atan2(p0.z,p0.x),a1=Math.atan2(p.z,p.x),out=!inside(p0)&&!inside(p)&&Math.hypot(p0.x,p0.z)>5&&Math.hypot(p.x,p.z)>5;let da=Math.atan2(Math.sin(a1-a0),Math.cos(a1-a0));fly={p0,q0,p,q,a0,da,r0:Math.hypot(p0.x,p0.z),r1:Math.hypot(p.x,p.z),out,t:0,d:ms/1000*(1+Math.abs(da)*.22),res}})}
function stepFly(dt){const f=fly;if(f.blink!=null){f.blink+=dt;if(!f.done&&f.blink>.28){f.done=true;cam.position.copy(f.p);ctl.target.copy(f.q);cam.lookAt(f.q);dirty=3}if(f.blink>.42){shade.classList.remove('on');fly=null;f.res()}return}
  f.t+=dt/f.d;const k=ease(Math.min(1,f.t));if(f.out){const a=f.a0+f.da*k,r=lerp(f.r0,f.r1,k);cam.position.set(Math.cos(a)*r,lerp(f.p0.y,f.p.y,k),Math.sin(a)*r);const g=height(cam.position.x,cam.position.z,A.low)+.6;if(cam.position.y<g)cam.position.y=g}else cam.position.lerpVectors(f.p0,f.p,k);ctl.target.lerpVectors(f.q0,f.q,Math.min(1,k*1.15));cam.lookAt(ctl.target);if(f.t>=1){fly=null;f.res()}}
const HOME={cam:[-8.6,3.6,14.6],to:[-.1,2.75,0]},INTRO=aspect()<.8?[1.2,2.6,20.5]:[1.9,2.3,16.4];let introT=0;{const[p,q]=fit(INTRO,HOME.to);cam.position.copy(p);ctl.target.copy(q);cam.lookAt(q)}
// ---------- idő
const hh=h=>`${Math.floor(h)}:${String(Math.floor(h%1*60)).padStart(2,'0')}`;let hTo=null;
function setHour(h,smoothly){if(smoothly&&!calm)hTo=h;else{hTo=null;S.h=h;applyHour()}}
function applyHour(){sky.set(S.h);inn.set(sky);$('hour').value=S.h;$('hourtext').textContent=hh(S.h);dirty=3}
// ---------- nézetek
function press(id,v){$(id).setAttribute('aria-pressed',v)}
function paintTools(){press('t-roof',S.roof);press('t-cut',S.cut);press('t-dig',S.view==='dig');press('t-ghost',GHOSTS.includes(S.view));press('t-build',S.view==='build');press('t-ev',S.ev);press('t-pins',S.pins);press('t-snd',snd.on);$('evkey').hidden=!S.ev;$('ghosts').hidden=!GHOSTS.includes(S.view)||S.mode==='tour';$('build').hidden=S.view!=='build'||S.mode==='tour';for(const b of $('ghosts').children)b.setAttribute('aria-pressed',b.dataset.g===S.view)}
let bRun=null;
async function setView(v,{fly:go=true,card=true}={}){const old=S.view;S.view=v;ghosts.show(GHOSTS.includes(v)?v:null);bRun=null;if(old==='build'&&v!=='build')A.build=1.2;
  if(v==='dig'||v==='ima'||v==='szentely'){S.roof=S.cut=false;await setEra('ma')}else if(v==='torony'||v==='build'){S.roof=S.cut=false;await setEra('r50')}if(S.view!==v)return;
  if(v==='build'){A.build=0;bRun=0}paintTools();pinsFor();closeCard();if(!v)return;const D={dig:aspect()<.8?[[-6.4,6.6,8.8],[.3,-1.1,1.2]]:[[-5.6,4.4,7.6],[.7,-.6,1.2]],build:[[-7.4,4.4,13.4],[-.1,2.5,0]]};if(v==='dig'){if(go)flyTo(...D.dig);if(card)openText(UI.dig_t,UI.dig_b,1)}else if(v==='build'){if(go)flyTo(...D.build)}else{const s=SPOTS.find(s=>s.id===({torony:'nyugtorony'}[v]||v));if(go)flyTo(s.cam,s.to);if(card)openSpot(s,false)}}
const inEra=()=>S.view&&S.view!=='build';
// ---------- pontok
let pins=[];const layer=$('pins');
function pinsFor(){layer.textContent='';const key=inEra()?S.view:S.era;pins=S.view==='build'?[]:SPOTS.filter(s=>s.e===key).map(s=>{const b=el('button','',SPOT[s.id][0]);b.style.setProperty('--c',VC[s.v]);b.setAttribute('aria-label',SPOT[s.id][0]);b.onclick=()=>openSpot(s);layer.append(b);return{s,b,p:V(s.p),w:0,h:32}});for(const p of pins)p.w=p.b.offsetWidth}
const pv=new THREE.Vector3();
function placePins(){const vis=S.pins&&S.mode==='free'&&!fly&&!tr,ins=inside(cam.position),open=S.roof||S.cut||S.view&&S.view!=='torony',W=innerWidth,H=innerHeight,done=[];for(const q of pins){let ok=vis;if(ok&&!open){if(q.s.in?!ins:ins)ok=false;else if(!ins){for(let i=1;i<9;i++){pv.lerpVectors(q.p,cam.position,i/14);if(pv.y<5.6&&sdIn(pv.x,pv.z)<.72){ok=false;break}}}}
    pv.copy(q.p).project(cam);const x=(pv.x*.5+.5)*W,y=(-pv.y*.5+.5)*H;if(pv.z>1||x<8||x>W-14||y<54||y>H-20)ok=false;if(!ok){if(q.on!==false){q.b.style.display='none';q.on=false}continue}if(q.on!==true){q.b.style.display='';q.on=true;if(!q.w)q.w=q.b.offsetWidth}
    let dot=x+q.w-16>W-6||W<520&&q!==pins.sel;for(const d of done)if(Math.abs(d.y-y)<35&&x-16<d.x+d.w-10&&x-16+(dot?32:q.w)>d.x-22){dot=true;break}done.push({x,y,w:dot?32:q.w});q.b.classList.toggle('dot',dot);q.b.classList.toggle('on',S.card===q.s.id);q.b.style.transform=`translate(${(x-16.5).toFixed(1)}px,${(y-47).toFixed(1)}px)`}}
// ---------- kártya
const card=$('card');
function badge(v){const s=$('c-sub');s.hidden=v==null;if(v!=null){s.textContent=UI['v'+v];s.style.setProperty('--c',VC[v])}}
function show(){card.hidden=false;card.scrollTop=0;B.classList.add('hascard');$('tools').classList.remove('open');$('t-open').setAttribute('aria-expanded','false')}
function closeCard(){card.hidden=true;S.card=null;B.classList.remove('hascard')}
function openText(t,b,v,facts=[]){S.card='text';badge(v);$('c-title').textContent=t;$('c-body').textContent=b;const f=$('c-facts');f.textContent='';for(const[k,d]of facts)f.append(el('dt','',k),el('dd','',d));$('c-src').textContent='';$('c-act').hidden=true;$('c-next').hidden=true;show()}
function openEra(){const e=ERA[S.era];openText(`${e.y} · ${e.n}`,e.d,null,[[UI.sure,e.k],[UI.ours,e.r]]);S.card='era';$('c-next').hidden=false;$('c-next').onclick=()=>{const L=list();L[0]&&openSpot(L[0])}}
const list=()=>SPOTS.filter(s=>s.e===(inEra()?S.view:S.era));
function openSpot(s,go=true){const[t,b,act]=SPOT[s.id];S.card=s.id;badge(s.v);$('c-title').textContent=t;$('c-body').textContent=b;$('c-facts').textContent='';const q=$('c-src');q.textContent='';if(s.s.length){q.append(UI.src+' ');s.s.forEach((k,i)=>{const a=el('a','',SRC[k][0]);a.href=SRC[k][1];a.target='_blank';a.rel='noopener';if(i)q.append(', ');q.append(a)})}
  const L=list(),i=L.indexOf(s),a=$('c-act');a.hidden=!act;if(act){a.textContent=act;a.onclick=()=>{if(s.id==='resbent'){setHour(5.62);flyTo([1.0,1.62,.02],[5,2.05,0])}else if(s.id==='harang'){snd.start();paintTools();snd.bell(5)}else if(s.id==='mise')setHour(20.8,true);else if(s.id==='romaiko')flyTo([1.75,.35,4.75],[1.95,-1.12,2.9],1500)}}
  const n=$('c-next');n.hidden=L.length<2;n.onclick=()=>openSpot(L[(i+1)%L.length]);show();if(go)flyTo(s.cam,s.to)}
$('card-x').onclick=closeCard;
// ---------- korszaksáv
function paintEras(){const f=$('eras');if(!f.children.length)for(const id of ERAS){const b=el('button');b.dataset.e=id;b.append(el('b'),el('span'));b.onclick=async()=>{if(S.mode==='tour')return;const same=S.era===id&&!S.view;if(S.view)await setView(null,{fly:false});S.roof&&id==='rom'&&(S.roof=false);await setEra(id);pinsFor();paintTools();if(S.mode==='free'){if(!inside(cam.position)&&!same&&!S.cut)flyTo(HOME.cam,HOME.to);if(small()&&!same)toast(`${ERA[id].y} · ${ERA[id].n}`);else openEra()}};f.append(b)}
  for(const b of f.children){const e=ERA[b.dataset.e];b.firstChild.textContent=e.y;b.firstChild.className=/\d/.test(e.y)?'':'w';b.lastChild.textContent=e.n;b.setAttribute('aria-pressed',b.dataset.e===S.era)}}
let tT=0;function toast(t){const p=$('toast');p.textContent=t;p.hidden=false;clearTimeout(tT);tT=setTimeout(()=>p.hidden=true,2600)}
// ---------- vezetés
let ti=0,play=false,tEnd=0,say=false;const synth=window.speechSynthesis;
function voice(){if(!synth)return null;const L=synth.getVoices().filter(v=>v.lang.toLowerCase().startsWith(LANG));return L.find(v=>/natural|online/i.test(v.name))||L[0]||null}
function speak(){synth?.cancel();if(!say||S.mode!=='tour')return;const v=voice();if(!v)return;const u=new SpeechSynthesisUtterance(STOP[ti][0]+'. '+STOP[ti][1]);u.voice=v;u.lang=v.lang;u.rate=.97;const k=ti;u.onend=()=>{if(play&&S.mode==='tour'&&ti===k)tEnd=performance.now()+900};u.onerror=()=>{};tEnd=1e15;synth.speak(u)}
async function stop(i){ti=(i+TOUR.length)%TOUR.length;const s=TOUR[ti];$('tour-t').textContent=STOP[ti][0];$('tour-b').textContent=STOP[ti][1];[...$('tour-bar').children].forEach((b,k)=>b.classList.toggle('on',k<=ti));$('tour').scrollTop=0;tEnd=performance.now()+4500+STOP[ti][1].length*62;speak();const k=ti;S.roof=S.cut=false;if((s.v||null)!==S.view)await setView(s.v||null,{fly:false,card:false});if(k!==ti||S.mode!=='tour')return;if(!s.v)await setEra(s.e);paintTools();if(k!==ti||S.mode!=='tour')return;setHour(s.h,true);flyTo(s.cam,s.to,2300)}
function playing(v){play=v;$('tour-play').textContent=UI[v?'pause':'play'];if(v)tEnd=Math.max(tEnd,performance.now()+3500)}
$('tour-next').onclick=()=>ti===TOUR.length-1?setMode('free'):stop(ti+1);$('tour-prev').onclick=()=>stop(Math.max(0,ti-1));$('tour-play').onclick=()=>playing(!play);$('tour-end').onclick=()=>setMode('free');$('tour-say').onclick=()=>{say=!say;press('tour-say',say);if(say)speak();else{synth?.cancel();tEnd=performance.now()+5000}};
for(let i=0;i<TOUR.length;i++){const b=el('button');b.onclick=()=>stop(i);$('tour-bar').append(b)}synth?.addEventListener?.('voiceschanged',()=>{$('tour-say').hidden=!voice()});
// ---------- séta
function walkWorld(){walker.world(S.era,cur.col,[...cur.folk.spots,...cur.folk.w.map(w=>w.q)])}
const DOOR={r50:[-2.9,7.6,-.43],rom:[-2.4,7.4,-.36],bar:[-1.6,8.2,-.15],saj:[-8.2,-.2,-Math.PI/2],ma:[-8.2,-.2,-Math.PI/2]};
function toDoor(){const[x,z,y]=DOOR[S.era];walker.enter(x,z,y)}
const blink=f=>{shade.classList.add('on');setTimeout(()=>{f();dirty=3;setTimeout(()=>shade.classList.remove('on'),90)},calm?0:280)};
const wIn=$('w-in');wIn.onclick=()=>blink(()=>{if(inside(walker.p.clone().setY(1))){toDoor()}else walker.enter(S.era==='ma'?-1.9:S.era==='r50'||S.era==='rom'?-.45:-2.0,S.era==='r50'||S.era==='rom'?.9:0,-Math.PI/2)});
$('walk-x').onclick=()=>setMode('free');{const s=$('stick'),n=s.firstElementChild;let id=null;const mv=e=>{if(e.pointerId!==id)return;const r=s.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/44,y=(e.clientY-r.top-r.height/2)/44,l=Math.max(1,Math.hypot(x,y));walker.stick=[x/l,y/l];n.style.transform=`translate(${x/l*36}px,${y/l*36}px)`},up=e=>{if(e.pointerId===id){id=null;walker.stick=[0,0];n.style.transform=''}};s.onpointerdown=e=>{id=e.pointerId;s.setPointerCapture(id);mv(e)};s.onpointermove=mv;s.onpointerup=s.onpointercancel=up}
// ---------- módok
async function setMode(m){const o=S.mode;if(o===m)return;S.mode=m;B.classList.remove('intro','touring','walking');closeCard();synth?.cancel();$('tour').hidden=m!=='tour';$('walk').hidden=m!=='walk';for(const k of['free','tour','walk'])press('m-'+k,m===k);if(o==='walk'){walker.leave();cam.rotation.order='XYZ'}
  if(m==='tour'){B.classList.add('touring');ctl.enabled=false;$('tour-say').hidden=!voice();playing(!calm);stop(0)}
  if(m==='walk'){B.classList.add('walking');ctl.enabled=false;if(S.view)await setView(null);S.roof=S.cut=false;paintTools();blink(()=>{fly=null;walkWorld();toDoor()});$('hint').textContent=touch?UI.hint_t:UI.hint_k;$('hint').classList.remove('off');setTimeout(()=>$('hint').classList.add('off'),9000)}
  if(m==='free'){ctl.enabled=true;if(o==='tour'&&S.view)await setView(null);if(o!=='intro'||1)flyTo(HOME.cam,HOME.to,o==='intro'?2600:1700);pinsFor();if(o==='intro'&&!small())openEra()}paintTools()}
$('go-tour').onclick=()=>setMode('tour');$('go-free').onclick=()=>setMode('free');$('go-walk').onclick=()=>setMode('walk');$('m-free').onclick=()=>S.mode==='free'?(closeCard(),flyTo(HOME.cam,HOME.to)):setMode('free');$('m-tour').onclick=()=>setMode('tour');$('m-walk').onclick=()=>setMode('walk');
$('home').onclick=async()=>{if(S.view)await setView(null);S.roof=S.cut=S.ev=false;await setMode('free');closeCard();paintTools();S.mode='intro';ctl.enabled=false;press('m-free',true);B.classList.add('intro');introT=0;flyTo(INTRO,HOME.to);setHour(9.8,true)};
$('m-book').onclick=()=>openBook();
// ---------- eszközök
const free=()=>S.mode==='free'||S.mode==='walk';
$('t-open').onclick=()=>{const o=$('tools').classList.toggle('open');$('t-open').setAttribute('aria-expanded',o);if(o)closeCard()};const shut=()=>{if(small()){$('tools').classList.remove('open');$('t-open').setAttribute('aria-expanded','false')}};
const needFree=async()=>{if(S.mode==='walk')await setMode('free')};
$('t-roof').onclick=async()=>{await needFree();shut();if(S.view)await setView(null);S.roof=!S.roof;if(S.roof){if(S.era==='rom')await setEra('r50');S.cut=false;closeCard();flyTo([.35,14.2,5.4],[.75,.9,.05])}else flyTo(HOME.cam,HOME.to);pinsFor();paintTools()};
$('t-cut').onclick=async()=>{await needFree();shut();if(S.view)await setView(null);S.cut=!S.cut;S.roof=false;closeCard();flyTo(...(S.cut?aspect()<.8?[[.75,3,13.4],[.75,2.1,0]]:[[.9,2.9,11.4],[.9,2.3,0]]:[HOME.cam,HOME.to]));pinsFor();paintTools()};
const toggle=v=>async()=>{await needFree();shut();if(S.view===v||v==='ima'&&GHOSTS.includes(S.view)){await setView(null);flyTo(HOME.cam,HOME.to)}else await setView(v)};
$('t-dig').onclick=toggle('dig');$('t-ghost').onclick=toggle('ima');$('t-build').onclick=toggle('build');for(const b of $('ghosts').children)b.onclick=()=>setView(b.dataset.g);
$('t-ev').onclick=()=>{S.ev=!S.ev;shut();paintTools()};$('t-pins').onclick=()=>{S.pins=!S.pins;paintTools()};$('t-snd').onclick=()=>{snd.on?snd.stop():snd.start();if(snd.on&&S.era!=='rom'&&S.era!=='ma')snd.bell(3);paintTools()};
$('hour').oninput=e=>{hTo=null;S.h=+e.target.value;applyHour()};$('brick').oninput=e=>{bRun=null;A.build=+e.target.value*1.16};$('b-play').onclick=()=>{bRun=0;A.build=0};
$('lang').onchange=async e=>{await pickLang(e.target.value);paintText()};
function paintText(){paintEras();pinsFor();paintTools();const c=S.card;if(c==='era')openEra();else if(c==='text')openText(UI.dig_t,UI.dig_b,1);else if(c)openSpot(SPOTS.find(s=>s.id===c),false);$('tour-play').textContent=UI[play?'pause':'play'];if(S.mode==='tour'){$('tour-t').textContent=STOP[ti][0];$('tour-b').textContent=STOP[ti][1];$('tour-say').hidden=!voice();speak()}$('hint').textContent=touch?UI.hint_t:UI.hint_k}
addEventListener('keydown',e=>{if(e.target.closest?.('dialog,input,select')||e.ctrlKey||e.metaKey||e.altKey||S.mode==='intro')return;const n=+e.key;if(n>0&&n<6&&S.mode!=='tour')$('eras').children[n-1].click();else if(S.mode==='tour'){if(e.key==='ArrowRight')$('tour-next').click();else if(e.key==='ArrowLeft')$('tour-prev').click();else if(e.key==='Escape')setMode('free')}else if(e.key==='Escape')S.mode==='walk'?setMode('free'):closeCard()});
R.domElement.addEventListener('pointerdown',()=>{if(S.mode==='free'&&fly&&fly.blink==null){fly.res();fly=null}});
// ---------- képkocka
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;dirty=3}addEventListener('resize',size);size();
let last=performance.now(),ft=[],fc=0,insK=0,dry=false;
function frame(now){const dt=Math.min(.05,(now-last)/1000),raw=now-last;last=now;U.uTime.value=now/1000;fc++;
  if(tr)stepTr(dt);U.uLow.value=A.low;if(fly)stepFly(dt);if(hTo!=null){const d=hTo-S.h;S.h=Math.abs(d)<.02?hTo:S.h+d*Math.min(1,dt*1.9);if(S.h===hTo)hTo=null;applyHour()}
  const ap=(k,t,s)=>{const d=t-A[k];A[k]=calm||Math.abs(d)<.002?t:A[k]+clamp(d,-s*dt,s*dt)};
  ap('roof',S.roof?1:0,.8);ap('cut',S.view==='ima'||S.view==='szentely'?-3.2:S.cut?0:S.view==='dig'?1:3.7,S.view&&S.view!=='dig'?4.6:2.6);ap('dig',S.view==='dig'?1:0,.7);ap('ev',S.ev?1:0,2.4);U.uCut.value=A.cut>3.65?99:A.cut;U.uDig.value=A.dig;U.uEv.value=A.ev;ghosts.tick(dt);
  const k=ease(A.roof);for(const id in eras){const e=eras[id];if(!e.g.visible)continue;e.roof.position.set(0,k*2.6,-k*8.6);e.roof.rotation.x=-k*.16;e.roof.traverse(o=>{if(o.isMesh)o.castShadow=A.roof<.03});const hide=A.dig>.45||S.view==='ima'||S.view==='szentely'||A.build<1.12&&S.view==='build';e.inn.visible=!(A.dig>.45||S.view==='ima'||S.view==='szentely');e.folk.g.visible=!hide;if(e.props.userData.scaf)e.props.userData.scaf.visible=!(A.dig>.02||S.view==='ima'||S.view==='szentely')}
  U.uLid.value=Math.max(k,A.cut<3.65&&S.view!=='ima'?clamp((3.3-A.cut)/3.3)*.45:0);if(below)below.visible=A.dig>.002;
  if(bRun!=null){bRun+=dt/17;A.build=Math.min(1,bRun)*1.2;$('brick').value=Math.min(1,bRun);if(bRun>=1){bRun=null;A.build=1.2}}else if(S.view==='build'&&A.build>=1.155)A.build=1.2;if(eras.r50)eras.r50.u.uBuild.value.x=S.view==='build'?A.build:1.2;
  cur.folk.tick(dt,walker.on?walker.p:null);if(S.mode==='walk'){if(walker.on)walker.update(dt);const t=UI[sdIn(walker.p.x,walker.p.z)<0?'w_out':'w_in'];if(wIn.textContent!==t)wIn.textContent=t}else if(!fly){if(S.mode==='intro'){introT+=calm?0:dt;const p=cam.position,r=Math.hypot(p.x,p.z),a=Math.atan2(INTRO[2],INTRO[0])+Math.sin(introT*.055)*.5;p.x=Math.cos(a)*r;p.z=Math.sin(a)*r;cam.lookAt(ctl.target)}else if(S.mode==='tour'){const q=ctl.target,p=cam.position,ins=inside(p),a=calm?0:dt*(ins?.010*Math.cos(now*.00022):.014),c=Math.cos(a),s=Math.sin(a),x=p.x-q.x,z=p.z-q.z;if(ins){p.y+=Math.sin(now*.0004)*dt*.02}else p.set(q.x+x*c-z*s,p.y,q.z+x*s+z*c);cam.lookAt(q)}
    else{ctl.minDistance=.6;ctl.update();const p=cam.position,g=height(p.x,p.z,A.low)+.35;if(!inside(p)&&sdIn(p.x,p.z)>1&&p.y<g&&S.view!=='dig')p.y=g}}
  if(S.mode==='tour'&&play&&!document.hidden&&now>tEnd){if(ti<TOUR.length-1)stop(ti+1);else playing(false)}
  // fényerő, látószög, képközép eltolása a panelek miatt
  const ins=inside(cam.position),open=A.roof>.3||A.cut<3||A.dig>.3;insK+=((ins?1:0)-insK)*Math.min(1,dt*7);const big=clamp((1.05-aspect())/.55);R.toneMappingExposure=lerp(1.06+.62*U.uNight.value,open?1.18:{r50:1.5,bar:1.12,saj:1.12,ma:1.42,rom:1.1}[cur.id],insK);const fov=lerp(lerp(44,50,big),lerp(66,80,big),insK);if(Math.abs(fov-cam.fov)>.01)cam.fov=fov;const nr=ins||S.mode==='walk'?.05:.18;cam.near=nr;
  const W=innerWidth,H=innerHeight,sm=small(),tx=S.mode==='intro'?(sm?0:-W*.19):S.mode==='tour'?(sm?0:-Math.min(W*.13,190)):!card.hidden&&!sm?Math.min(W*.12,170):0,ty=sm?(S.mode==='intro'?H*.23:S.mode==='tour'?H*.2:!card.hidden?H*.21:H*.02):S.mode==='intro'?0:H*.03;A.vx+=(tx-A.vx)*Math.min(1,dt*4);A.vy+=(ty-A.vy)*Math.min(1,dt*4);cam.setViewOffset(W,H,A.vx,A.vy,W,H);cam.updateMatrixWorld();
  sky.range(ins&&!open?9:Math.hypot(cam.position.x,cam.position.z)>60?60:24);inn.tick(now/1000,S.view==='build'||S.view==='ima'||S.view==='szentely'?0:1);snd.tick(dt,{night:U.uNight.value,inn:ins,era:cur.id});
  if(dirty>0||fc%(low?4:2)===0){R.shadowMap.needsUpdate=true;dirty--}if(!dry)R.render(scene,cam);placePins();
  if(!document.hidden&&raw<400&&!busy&&!tr){ft.push(raw);if(ft.length>=50){const m=ft.sort((a,b)=>a-b)[25];ft=[];if(m>30&&pr>.7){pr=Math.max(.7,pr*.86);size()}else if(m<13.5&&pr<maxPR-.02){pr=Math.min(maxPR,pr*1.08);size()}}}}
await bar(.86,UI.ld_light);R.compile(scene,cam);applyHour();paintText();await bar(1,UI.ready);$('load').hidden=true;$('start').hidden=false;
R.setAnimationLoop(frame);
// adv: a képkockák gyors léptetése ellenőrzéshez, amikor a lap a háttérben van
window.patince={adv(s){dry=true;for(let i=0;i<s*20;i++)frame(last+50);dry=false;dirty=3;frame(last+50);last=performance.now()},S,A,U,R,cam,ctl,eras,scene,setEra,setView,setMode,setHour,flyTo,openSpot,SPOTS,TOUR,stop,walker,paintTools,pinsFor,sky,inn,idle:()=>!fly&&!tr&&hTo==null,get cur(){return cur}};
// a többi korszak előkészítése a háttérben
(async()=>{for(const id of['ma','rom','bar','saj']){await new Promise(r=>setTimeout(r,low?1600:900));while(fly||tr)await new Promise(r=>setTimeout(r,300));busy=true;build(id);await pause();busy=false}})();
