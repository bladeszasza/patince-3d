// Kik vannak a templomnál az egyes korszakokban. Egyikük sem ismert személy: a hely méretét és használatát érzékeltetik.
import * as THREE from 'three';
import {human,sheep,dog,horse,ANIM,TONE} from './people.js';
import {patch,depthMat,U} from './materials.js';
import {std,height} from './land.js';
import {P,LVL} from './plan.js';
const H=Math.PI/2,E=H,W=-H,N=Math.PI,So=0;
const K={
  pap:{gown:1,hem:.05,wide:1,over:'mise',oc:'#7a2620',ti:'#dcb962',pose:'tarja',hair:'#5a4632',belt:0},
  ur:{hem:.40,band:'#c9a04c',pant:'#3a4a5e',beard:1,over:'kopeny',oc:'#27436b',ti:'#c9a04c',pose:'ima',hair:'#4a3220'},
  uno:{fem:1,gown:1,hat:'fatyol',hc:'#f4efe4',over:'kopeny',oc:'#6d2738',ti:'#c9a04c',pose:'ima'},
  ffi:{hem:.60,pant:'#6c5b45',beard:1,pose:'fog',hair:'#4b3421'},ffi2:{hem:.55,pant:'#5a5348',pose:'ima',hair:'#6b4a2c',hat:'csuklya',hc:'#5d5140'},ffit:{hem:.6,pant:'#584a3a',beard:1,kneel:1,pose:'ima',hair:'#3a291a'},ffij:{hem:.62,pant:'#6c5b45',beard:1,pose:'all',hair:'#4b3421',hat:'szalma',hc:'#cdb077'},
  no:{fem:1,gown:1,hat:'fatyol',hc:'#efe7d6',pose:'ima'},no2:{fem:1,gown:1,hat:'fatyol',hc:'#e2d5bd',pose:'fog'},not:{fem:1,gown:1,hat:'fatyol',hc:'#f1ebde',kneel:1,pose:'ima'},noj:{fem:1,gown:1,hat:'fatyol',hc:'#e9dfcb',pose:'all'},
  gy:{hem:.52,pant:'#75644c',pose:'all',hair:'#7a5634',slim:1},
  kof:{hem:.60,pant:'#5e5546',beard:1,pose:'farag',over:'koto',oc:'#a48a62',bare:1,hair:'#5b4029',hat:'szalma',hc:'#c9ab70'},
  pasztor:{hem:.55,pant:'#d9cdb4',beard:1,pose:'bot',crook:1,over:'szur',oc:'#c9b894',ti:'#7c2f26',hat:'kalap',hc:'#2f2822',boot:1,hair:'#6e6257'},
  bojtar:{hem:.62,pant:'#cfc3aa',pose:'bot',bare:1,hat:'kalap',hc:'#40342a',slim:1,hair:'#59402a'},
  papb:{gown:1,hem:.05,wide:1,over:'karing',oc:'#e6dcc3',ti:'#c79a3e',pose:'ald',hair:'#8a8178',belt:0},
  paraszt:{hem:.60,pant:'#dcd2bc',boot:1,shoe:'#231c18',over:'melleny',oc:'#26344f',ti:'#9b2f2a',hat:'kalap',hc:'#211d1b',pose:'fog',hair:'#4a3423'},paraszt2:{hem:.62,pant:'#2f3a52',boot:1,shoe:'#1f1916',over:'melleny',oc:'#5b2524',ti:'#c9a04c',pose:'ima',hair:'#6a5238'},parasztb:{hem:.60,pant:'#dcd2bc',boot:1,shoe:'#231c18',over:'melleny',oc:'#30402f',ti:'#b8903e',hat:'kalap',hc:'#2a2420',pose:'bot',hair:'#7d7468'},
  asszony:{fem:1,gown:1,hem:.12,top:'#f0eadc',sleeve:'#f0eadc',over:'koto',oc:'#e9e2d2',hat:'kendo',hc:'#a1322c',dots:'#f0e6d0',pose:'fog'},asszony2:{fem:1,gown:1,hem:.12,top:'#2b3a57',sleeve:'#2b3a57',over:'koto',oc:'#1d2536',hat:'kendo',hc:'#e9e0cc',pose:'ima'},asszonyt:{fem:1,gown:1,hem:.12,top:'#3a2b31',sleeve:'#3a2b31',hat:'kendo',hc:'#22242e',kneel:1,pose:'ima'},
  lany:{fem:1,gown:1,hem:.24,top:'#f2ecdf',sleeve:'#f2ecdf',over:'koto',oc:'#c8433a',pose:'all',long:1,hair:'#6a4527'},
  papm:{gown:1,hem:.05,wide:1,over:'stola',oc:'#3d7a4a',ti:'#d9b65e',pose:'ald',hair:'#6d6660',belt:0},
  mno:{mod:1,fem:1,pant:'#2d3a52',shoe:'#7b4a34',long:1,hair:'#5c3b22',pose:'all'},mno2:{mod:1,fem:1,gown:1,hem:.42,skirt:'#3e3340',shoe:'#2b2320',bun:1,hair:'#a59d94',pose:'fog'},mffi:{mod:1,pant:'#3b4048',shoe:'#5a4634',pose:'all',hair:'#3b2a1c',pack:'#34584a'},mffi2:{mod:1,pant:'#4b4436',shoe:'#3b3029',over:'dzseki',oc:'#44576b',pose:'fog',hair:'#8c857c'},mgy:{mod:1,pant:'#4a5d80',shoe:'#c14b3a',pose:'all',hair:'#8a6239',slim:1},
  nenit:{mod:1,fem:1,gown:1,hem:.36,skirt:'#2c2a33',shoe:'#1f1a19',hat:'kendo',hc:'#4b5b7a',dots:'#cfd6e6',pose:'ima'},
  rest:{mod:1,pant:'#38434f',shoe:'#6b5230',over:'dzseki',oc:'#e2661c',viz:1,hat:'sisak',hc:'#f1ede4',pose:'farag',beard:1,hair:'#4a3827'},rest2:{mod:1,fem:1,pant:'#4e5648',shoe:'#5c4630',over:'dzseki',oc:'#5d7a68',hat:'sisak',hc:'#e9b52c',pose:'csip',long:1,hair:'#7a4a28'},reg:{mod:1,pant:'#6b6350',shoe:'#4d3b2a',kneel:1,pose:'fog',hat:'szalma',hc:'#d8c39a',hb:'#2f4a6b',hair:'#55402c'}};
const s0=P.GALY+.08;
// [fajta, x, z, irány, méret, szín, {y, w: lehajtott fej, path, v}]
const LIST={
  r50:[['pap',3.98,0,E,.99,'#f0eadd',{w:1,y:'s'}],['ur',-1.62,-.55,E,1.02,'#8c2f27',{y:s0}],['uno',-1.60,.45,E,.96,'#385b52',{y:s0,w:.6}],
    ['ffi',.35,1.25,E,1,'#8a6b45',{w:1}],['ffi2',1.25,1.42,E,.97,'#5d6b52',{w:.8}],['ffit',1.0,.72,E,1,'#6f4b3a',{w:1}],['ffi',2.0,1.15,E,.98,'#51606b',{w:.4}],['no',.42,-1.22,E,.95,'#8b4b3c',{w:1}],['not',1.02,-.70,E,.96,'#47627a',{w:1}],['no2',1.35,-1.42,E,.93,'#9a7b45',{w:.6}],['not',1.85,-1.02,E,.95,'#6d5a7a',{w:1}],['gy',.02,-.78,E,.63,'#a98a58',{}],
    ['kof',-5.35,5.55,-.6,1,'#b9a988',{w:.8}],['noj',0,0,0,.95,'#7b5a44',{path:[[18,30],[9,17],[1.2,8.4],[-.45,5.0]],v:.95}],['gy',0,0,0,.66,'#6e7c56',{path:[[18.6,30.4],[9.6,17.2],[1.9,8.6],[.2,5.2]],v:.95}],['ffij',0,0,0,1,'#7d6a4d',{path:[[-46,-9.8],[-28,-10.4],[-8,-8.6],[10,-8],[34,-4]],v:1.15}],
    ['juh',15.5,-10.5,2,1,0,{w:1}],['juh',17,-8.8,.6,.95,0,{w:1}],['juh',13.8,-12.4,4,1.02,0,{w:.6}],['juh',18.6,-11.6,3.1,.6,0,{w:1}]],
  rom:[['pasztor',4.5,5.9,.35,1.02,'#e3d8c2',{}],['bojtar',8.2,7.6,-1.9,.78,'#d9ceb8',{}],['kutya',5.75,6.4,.8,1,0,{}],...[[1.2,7.2,1.2],[2.4,8.4,2.6],[-1.4,8.1,.3],[6.4,9.2,4.1],[-3.6,6.4,5.2],[8.6,3.2,2.2],[.2,10.2,3.6],[-6.8,2.4,1.9],[-1.2,.55,2.0],[4.2,10.6,.4]].map(([x,z,a],i)=>['juh',x,z,a,.92+(i*37%10)*.016,0,{w:i%4===3?.2:1}]),['juh',2.1,7.0,1.6,.55,0,{w:.3}]],
  bar:[['papb',-5.35,.75,W,1,'#f3eee2',{y:'g'}],['paraszt',-8.2,-1.1,E,1.01,'#efe8d8',{w:.7}],['asszony',-8.7,-.2,E,.95,'#8d2f2b',{w:.7}],['lany',-7.7,.5,E,.66,'#2f5a7a',{}],['asszony2',-9.0,.85,E,.94,'#3b3040',{w:1}],['paraszt2',-8.5,1.9,E,1,'#f0eadb',{w:1}],['parasztb',-7.9,3.3,1.9,1.02,'#ece4d2',{}],['gy',-9.6,2.6,1.4,.68,'#cbbf9f',{}],
    ['lo',-9.4,4.7,1.9,1,'#7a4a2b',{}],['juh',-7.0,1.7,1.9,.95,0,{w:.3}],['juh',-6.9,2.7,2.3,1,0,{w:1}],['juh',-7.5,2.3,1.2,.62,0,{}],['juh',-6.6,-1.7,.9,.98,0,{w:1}],['juh',-7.4,-2.3,2.4,.94,0,{w:.6}],['kutya',-10.2,-1.2,1.6,1,0,{}],
    ['asszonyt',1.85,-.62,E,.95,'#4a3a44',{w:1}],['paraszt2',1.75,.66,E,.99,'#efe8d9',{w:1}],['asszony',0,0,0,.95,'#3f5b43',{path:[[26,-5.4],[16.5,-8.2],[4,-9.2],[-12,-11.4],[-34,-12.6]],v:1.05}]],
  saj:[['papm',-4.35,.98,W,1,'#f6f3ec',{y:'g'}],['nenit',-5.5,.35,1.2,.93,'#55606b',{w:.3}],['mffi2',-6.0,1.25,1.5,1,'#c8cdd3',{}],['mno',0,0,0,.97,'#4c8f8a',{path:[[-22,-2.2],[-14,-1.4],[-9.4,-.75],[-6.9,-.45]],v:1.1}],['mgy',0,0,0,.66,'#e0b13e',{path:[[-22.4,-3],[-14.2,-2.2],[-9.5,-1.5],[-6.9,-1.15]],v:1.1}],
    ['nenit',2.0,-.75,E,.93,'#6a5360',{w:1}],['mno2',2.05,.72,E,.95,'#7b8c86',{w:.7}],['mffi',0,0,0,1.02,'#7d8f6a',{path:[[34,-5.2],[18.5,-6.6],[2,-8.7],[-19,-11.6],[-46,-12.8]],v:1.25}]],
  ma:[['rest',2.15,3.62,N,1,'#5c6b78',{y:1.99,w:.2}],['rest2',-1.6,4.6,2.5,.95,'#5d7a68',{w:.3}],['reg',7.0,3.7,-1.2,1,'#cbb48a',{w:1}],['mno',-6.6,4.6,2.3,.96,'#3f6f8c',{}],['mffi',-7.3,5.3,2.2,1.02,'#b9a26a',{}],['mgy',-6.0,5.6,2.45,.68,'#d65a3f',{}],['mno2',0,0,0,.95,'#8a6a78',{path:[[-34,-13.6],[-19,-12.6],[-2,-9.9],[18.5,-7.2],[40,-3.8]],v:1}]]};
let MATS=new Map();
function mats(set,kind){const vp='attribute vec4 aPh;attribute float aMat,aPart,aPz;attribute vec3 aTint;varying float vMat;',v=ANIM(kind);
  const m=patch(new THREE.MeshLambertMaterial({vertexColors:true}),{set,key:'hu'+kind,vpars:vp,vert:v+TONE,fpars:'varying float vMat;',frag:`{float n=texture2D(uNoise,vWp.xy*3.1+vWp.z*2.3).r,w=sin(vWp.y*820.)*.5+.5;float fd=1.-smoothstep(1.5,5.,distance(vWp,cameraPosition));if(vMat<.5||(vMat>5.5&&vMat<6.5))diffuseColor.rgb*=.86+.26*n+(w-.5)*.10*fd;else if(vMat>1.5&&vMat<2.5)diffuseColor.rgb*=.72+.56*texture2D(uNoise,vWp.xz*vec2(9.)+vWp.y*1.7).g;else if(vMat>9.5)diffuseColor.rgb*=.66+.68*texture2D(uNoise,vWp.xy*4.3+vWp.z*3.7).g;}`,post:`if(vMat<1.5&&vMat>.5){float f=1.-max(dot(normalize(vNormal),vec3(0.,0.,1.)),0.);outgoingLight+=diffuseColor.rgb*vec3(.5,.2,.12)*f*f*.10*(uHemS+uSunE*.4);}`});m.side=THREE.DoubleSide;return{m,d:depthMat(set,{vert:v,vpars:vp,key:'hu'+kind})}}
const GEO={};const geo=(k,q)=>GEO[k+q]||=std((k==='juh'?sheep(q):k==='kutya'?dog(q):k==='lo'?horse(q):human(q,K[k])).geo());
const TUR=new THREE.Vector3(0,1,0);
export class Folk{constructor(era,set,low=0){this.g=new THREE.Group();this.w=[];const lv=LVL[era],L=LIST[era],q=low?.55:1,by={};this.spots=[];for(const p of L)(by[p[0]]||=[]).push(p);const MM={};let n=0;
    for(const k in by){const kind=k==='lo'?1:k==='juh'||k==='kutya'?2:0,mt=MM[kind]||=mats(set,kind),A=by[k],g0=geo(k,q),g=new THREE.BufferGeometry();for(const a in g0.attributes)g.setAttribute(a,g0.attributes[a]);g.setIndex(g0.index);const ph=new Float32Array(A.length*4),tn=new Float32Array(A.length*3),m=new THREE.InstancedMesh(g,mt.m,A.length);
      A.forEach((p,i)=>{const o=p[6]||{},c=new THREE.Color(p[5]||'#ffffff');c.offsetHSL(0,-.10,.03);ph.set([(++n*1.73)%6.28,o.path?(o.v||1)*4.9/p[4]:0,o.path?.42:0,o.w||0],i*4);tn.set([c.r,c.g,c.b],i*3);const inn=Math.abs(p[2])<1.95&&p[1]>-2.7&&p[1]<5.4&&era!=='rom';const y=typeof o.y==='number'?o.y:inn&&o.y!=='g'?lv.f+(p[1]>2.28?lv.sanc:0):height(p[1],p[2],lv.g)+(era==='rom'&&Math.abs(p[2])<1.95&&p[1]>-2.7&&p[1]<5?.02:0);
        if(o.path){const pts=o.path,l=[0];for(let j=1;j<pts.length;j++)l.push(l[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));this.w.push({m,i,pts,l,L:l[l.length-1],s:l[l.length-1]*((n*.37)%1),v:(o.v||1),d:1,sc:p[4],low:lv.g,ry:0,wait:0,ph,sp:ph[i*4+1],q:[999,999,.36]})}
        else{this.put(m,i,p[1],y,p[2],p[3],p[4]);if(!inn&&typeof o.y!=='number')this.spots.push([p[1],p[2],k==='lo'?.8:.32])}});
      g.setAttribute('aPh',new THREE.InstancedBufferAttribute(ph,4));g.setAttribute('aTint',new THREE.InstancedBufferAttribute(tn,3));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=mt.d;this.g.add(m)}
    this.tick(0)}
  put(m,i,x,y,z,ry,s){const M=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(TUR,ry),new THREE.Vector3(s,s,s));m.setMatrixAt(i,M)}
  tick(dt,me){for(const w of this.w){const a=w.m.geometry.attributes.aPh;if(me&&Math.hypot(me.x-w.q[0],me.z-w.q[1])<1.15){if(!w.stop){w.stop=true;a.setZ(w.i,0);a.setY(w.i,0);a.needsUpdate=true}continue}if(w.stop){w.stop=false;if(!(w.wait>0)){a.setZ(w.i,.42);a.setY(w.i,w.sp);a.needsUpdate=true}}if(w.wait>0){w.wait-=dt;if(w.wait<=0){w.d*=-1;w.s+=w.d*.05;a.setZ(w.i,.42);a.setY(w.i,w.sp);a.needsUpdate=true}else continue}w.s+=w.d*w.v*dt;if(w.s>w.L||w.s<0){w.s=Math.max(0,Math.min(w.L,w.s));w.wait=5+w.L*.05;a.setZ(w.i,0);a.setY(w.i,0);a.needsUpdate=true}
      let j=1;while(j<w.l.length-1&&w.l[j]<w.s)j++;const t=(w.s-w.l[j-1])/(w.l[j]-w.l[j-1]),A=w.pts[j-1],B=w.pts[j],x=A[0]+(B[0]-A[0])*t,z=A[1]+(B[1]-A[1])*t;let ry=Math.atan2((B[0]-A[0])*w.d,(B[1]-A[1])*w.d),d=ry-w.ry;d=Math.atan2(Math.sin(d),Math.cos(d));w.ry+=d*Math.min(1,dt?dt*4:1);w.q[0]=x;w.q[1]=z;this.put(w.m,w.i,x,height(x,z,w.low)+.02,z,w.ry,w.sc);w.m.instanceMatrix.needsUpdate=true}}}
