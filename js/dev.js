import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeTextures} from './textures.js';
import {U,makeSet,newSet} from './materials.js';
import {wendel,medal,lace} from './pictures.js';
import {makeEra} from './era.js';
import {Sky} from './sky.js';
import {Interior} from './light.js';
import {buildGround,groundMat,splat,G,buildWater,forest} from './land.js';
import {Folk} from './folk.js';
import {props,modern,gardenModern} from './props.js';
const R=new THREE.WebGLRenderer({canvas:document.getElementById('view'),antialias:true});R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.setPixelRatio(1);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,.05,9000);const ctl=new OrbitControls(cam,R.domElement);
const T=makeTextures(false);T.wendel=wendel();T.medal=medal();T.lace=lace();U.uNoise.value=T.noise;U.uRub.value=T.rubble.map;
const sky=new Sky(scene,4096),inn=new Interior(scene,T);
const gr=buildGround(groundMat(T)),water=buildWater(T),wood=forest(T,false);scene.add(gr,water.group,wood);
const mu=newSet(),mset=makeSet(T,mu),mod=modern(T,mset);mod.add(gardenModern(T,mset));scene.add(mod);const spl={};
const eras={};let cur=null;
const api=window.patince={U,T,R,scene,cam,ctl,sky,inn,eras,gr,THREE,mod,wood,water,exp:1,
 era(id){const e=eras[id]||=(()=>{const t=performance.now(),e=makeEra(id,T);spl[id]=splat(id);e.props=props(id,T,e.set,e.lv.g,e.tops);e.g.add(e.props);e.folk=new Folk(id,e.u);e.g.add(e.folk.g);e.ms=performance.now()-t;scene.add(e.g);return e})();for(const k in eras)eras[k].g.visible=k===id;cur=e;const m=id==='saj'||id==='ma';mod.visible=m;water.canal.visible=m;G.tA.value=G.tB.value=spl[id];G.uDry.value={r50:.2,rom:1,bar:.4,saj:.1,ma:.6}[id];U.uFlo.value=e.lv.f;U.uStand.value=id==='rom'?0:1;U.uGal.value=id==='rom'||id==='ma'?0:1;U.uCeil.value=4.3;U.uLow.value=e.lv.g;inn.era(id,e.lv.f,e.cand);api.hour(api.h);return e.ms},h:10,
 hour(h){api.h=h;sky.set(h);inn.set(sky)},look(p,t,f){cam.position.set(...p);ctl.target.set(...t);if(f){cam.fov=f;cam.updateProjectionMatrix()}ctl.update()},
 draw(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();U.uTime.value=performance.now()/1000;inn.tick(U.uTime.value);cur?.folk.tick(.016);const cp=cam.position,ins=Math.abs(cp.z)<1.9&&cp.x>-2.7&&cp.x<5.3&&cp.y<4.3;R.toneMappingExposure=ins?1.6:1.05;R.render(scene,cam)}};
api.era('ma');api.look([-22,9,26],[0,2.6,0]);
R.setAnimationLoop(()=>api.draw());
import {buildBelow} from './below.js';import {buildGhosts} from './ghosts.js';
api.gh=buildGhosts();scene.add(api.gh.group);api.dig=v=>{const e=eras.ma;if(!api.bl){api.bl=buildBelow(e.set);e.g.add(api.bl)}api.bl.visible=v>0;e.inn.visible=v<.5;U.uDig.value=v};
