// A padló alatt: a 2021–23-as kutatásban feltárt rétegek. A leletek léte és nagyjábóli helye forrásból ismert,
// a pontos helyük és az alakjuk nem: ez magyarázó ábra, nem ásatási rajz. A domborművek jelzések, nem másolatok.
import * as THREE from 'three';
import {Builder} from './builder.js';
import {P} from './plan.js';
import {line,wall} from './wall.js';
import {relief} from './pictures.js';
import {noise2,rng,lerp,smooth} from './util.js';
import {height} from './land.js';
const{XW,ZO,ZI,XI,AC,RI,GAL}=P,X0=XW+.85,XA=-.52,XB=.78,XC=2.28,YF=-.27,YB=-.52,YD=-1.88;
const sdIn=(x,z)=>{const dx=Math.abs(x)-2.7,dz=Math.abs(z)-1.9,n=Math.hypot(Math.max(dx,0),Math.max(dz,0))+Math.min(Math.max(dx,dz),0);return Math.min(n,Math.max(Math.hypot(Math.max(x-3.93,0),z)-1.4,2.6-x))};
// rétegsor színei mélység szerint: feltöltés, padlóvonal, égett réteg, barna talaj, fekete lengyeli réteg, sárga agyag
const LAY=[[-.21,[.78,.72,.64]],[-.29,[1.32,1.27,1.16]],[-.44,[.70,.60,.50]],[-.55,[.26,.17,.14]],[-1.42,[.80,.66,.50]],[-1.64,[.20,.18,.17]],[-9,[1.42,1.16,.74]]];
const strata=(y,s,k=0)=>{const q=y+(noise2(s*2.1+k,k*3)-.5)*.10+(noise2(s*9+k,y*9)-.5)*.035;const L=LAY.find(l=>q>l[0])||LAY[LAY.length-1],n=.84+.32*noise2(s*6+k*5,y*11);return L[1].map(v=>v*n)};
export function buildBelow(set){const g=new THREE.Group(),B=new Builder(),r=rng(91);B.ev=1;
  // --- a hajó alapozásának belső oldala
  const wl=(x0,z0,x1,z1,y0,y1,s)=>wall(B,line(x0,z0,x1,z1),{ys:[y0,-1.5,-1.12,-.74,-.42,y1].filter((v,i,a)=>!i||v>a[i-1]+.05&&v<=y1),mat:'core',w:[.4,.95],bev:.03,dep:[0,.06],seed:s,tilt:.14,joint:.5,col:(x,y,z,q)=>{const k=.86+q*.26;return y<-.45&&y>-.62?[k*.7,k*.5,k*.42]:[k,k*.95,k*.86]}});
  const wr=(x0,z0,x1,z1,y0,y1,s)=>wall(B,line(x0,z0,x1,z1),{ys:[y0,-1.46,-1.06,-.7,-.38,y1],mat:'roman',w:[.4,.95],bev:.03,dep:[0,.06],seed:s,tilt:.14,joint:.5,col:(x,y,z,q)=>{const k=.86+q*.26;return[k,k*.95,k*.86]}});
  wr(XI+.05,ZI-.02,X0-.05,ZI-.02,-1.95,-.06,3);wr(X0-.05,-ZI+.02,XI+.05,-ZI+.02,-1.95,-.06,4);wr(X0-.02,ZI,X0-.02,-ZI,-1.95,-.06,5);
  // --- vízszintes szintek
  const flat=(x0,x1,z0,z1,y,c,a=.05,nx=16,nz=18)=>B.surf('earth',(u,v)=>{const x=lerp(x0,x1,u),z=lerp(z0,z1,v);return[x,y+(noise2(x*3+7,z*3+y*5)-.5)*a,z]},nx,nz,{uv:[(x1-x0),(z1-z0)],flip:true,col:(u,v)=>{const n=.82+.36*noise2(u*7+y*9,v*8);return c.map(q=>q*n)}});
  flat(X0,XA,-ZI,ZI,YF-.035,[.72,.64,.54]);flat(XA,XB,-ZI,ZI,YB,[.30,.20,.165],.07,14,24);flat(XB,XC,-ZI,ZI,YD,[1.4,1.15,.75],.05);
  // --- lépcsők a szintek között: itt látszik a rétegsor
  const face=(x,y0,y1,dir,k,extra)=>{const n=52,m=Math.max(6,Math.round((y1-y0)/.032));B.surf('earth',(u,v)=>{const z=lerp(-ZI,ZI,u),y=lerp(y0,y1,v);return[x+(noise2(z*2.3+k,y*2+k)-.5)*.09,y,z]},n,m,{uv:[3.8,y1-y0],flip:dir>0,col:(u,v)=>{const z=lerp(-ZI,ZI,u),y=lerp(y0,y1,v);return extra?.(z,y)||strata(y,z,k)}})};
  face(XA,YB-.04,YF-.01,1,1);
  // sírgödör metszete (csontvázat szándékosan nem mutatunk)
  face(XB,YD-.05,YB+.01,1,2,(z,y)=>{const d=Math.max(Math.abs(z-.95)-.30,0)+Math.max(-1.18-y,0);if(d<.02&&y>-1.2)return[.44,.37,.30].map(v=>v*(.85+.3*noise2(z*8,y*9)));if(d<.05&&y>-1.23)return[1.05,.9,.7];return null});
  face(XC,YD-.05,-.32,-1,3);
  // --- középkori padló maradványa
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){const x=X0+.02+i*.46,z=-ZI+.02+j*.545;if(x+.44>XA||r()<.22||noise2(x*1.7+3,z*1.4)<.3)continue;{const q=.8+.3*r();B.with({tint:[1.0*q,.94*q,.84*q]},()=>B.box('stone',x,YF-.09,z,x+.445,YF+r()*.012,z+.53,{bev:.012}))}}
  // a karzatpillér nyolcszögű lábazata
  B.with({tint:[1.05,1,.9]},()=>{B.box('stone',GAL-.27,YF-.04,-.27,GAL+.27,YF+.13,.27,{bev:.02});B.lathe('stone',GAL,0,[[.255,YF+.13],[.25,YF+.18],[.205,YF+.235],[.215,YF+.27],[.19,YF+.31],[0,YF+.32]],8,{a0:Math.PI/8,a1:Math.PI*2+Math.PI/8,flat:true,smooth:false})});
  // --- égett réteg: elszenesedett gerendák, cserepek, vasszögek
  B.with({tint:[.16,.13,.12]},()=>{for(const[a,b,w]of[[[-.42,-.47,-1.5],[.62,-.45,-1.18],.13],[[-.35,-.47,1.62],[.3,-.44,.92],.12],[[.1,-.48,-1.75],[.7,-.46,-.72],.1]])B.beam('wood2',a,b,w,w*.8)});
  for(let i=0;i<30;i++){const x=XA+.08+r()*(XB-XA-.16),z=(r()-.5)*3.6;if(Math.abs(x)<.56&&Math.abs(z)<.56)continue;const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r()-.5)*.5,r()*6,(r()-.5)*.5)).setPosition(x,YB+.035,z);B.with({M,tint:[.62+r()*.2,.3+r()*.08,.17]},()=>B.box('clay',-.05-r()*.05,-.008,-.04-r()*.03,.05+r()*.04,.008,.04+r()*.03))}
  for(let i=0;i<12;i++){const x=XA+.1+r()*1.1,z=(r()-.5)*3.5,a=r()*6;if(Math.abs(x)<.56&&Math.abs(z)<.56)continue;B.with({tint:[.36,.22,.16]},()=>B.beam('iron',[x,YB+.04,z],[x+Math.cos(a)*.09,YB+.05,z+Math.sin(a)*.09],.009))}
  // --- az 1 × 1 m-es római kő a hajó közepén
  B.with({tint:[1.04,1.0,.92]},()=>{B.box('roman',-.5,-.86,-.5,.5,-.34,.5,{bev:.035});B.box('roman',-.44,-.36,-.44,.44,-.29,.44,{bev:.02})});
  B.with({tint:[.6,.5,.4]},()=>B.surf('earth',(u,v)=>{const a=u*6.283,R=lerp(.98,.62,v),k=1/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));return[Math.cos(a)*R*Math.min(k,1.3)*.86,YB+v*.05-.02,Math.sin(a)*R*Math.min(k,1.3)*.86]},28,3,{uv:[4,.4],flip:true}));
  // --- emelt szentély újrahasznált római kőből, benne tegulatöredékek
  wall(B,line(XC,-ZI,XC,ZI),{ys:[-.36,-.12,.02],mat:'roman',w:[.38,.8],bev:.025,dep:[.02,.07],seed:9,tilt:.2,col:(x,y,z,q)=>[1,.96,.88].map(v=>v*(.86+.26*q))});
  // az apszis belsejében: a szentély feltöltése
  B.surf('earth',(u,v)=>{const x=lerp(XC,AC+RI+.05,u),z=lerp(-ZI,ZI,v);return[x,-.03+(noise2(x*3,z*3)-.5)*.06,z]},24,24,{uv:[3,3.8],flip:true,col:(u,v)=>{const n=.8+.4*noise2(u*8,v*8);return[.8*n,.72*n,.62*n]}});
  for(let i=0;i<9;i++){const a=(r()-.5)*2.4,R=r()*1.1,x=i<4?XC+.1+r()*.5:AC-.4+Math.cos(a)*R,z=i<4?(r()-.5)*3:Math.sin(a)*R;const M=new THREE.Matrix4().makeRotationY(r()*6).setPosition(x,.0,z);B.with({M,tint:[.98+r()*.1,.9,.8]},()=>B.box('roman',-.24,-.07,-.17,.24,.05+r()*.03,.17,{bev:.025}))}
  for(let i=0;i<9;i++){const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r()-.5)*.3,r()*6,(r()-.5)*.3)).setPosition(XC+.2+r()*1.1,.045,(r()-.5)*2.6);B.with({M,tint:[.95,.42,.22]},()=>{B.box('clay',-.13,-.014,-.09,.13,.014,.09,{bev:.004});B.box('clay',-.13,.01,-.09,.13,.045,-.06,{bev:.004})})}
  // a nyakék a szentély alatt (jelzés)
  {const x=XC-.13,y=-.86,z=-.62;B.with({tint:[.55,.46,.36]},()=>B.box('earth',x-.12,y-.1,z-.17,XC+.1,y-.012,z+.17,{bev:.03}));const t=new THREE.TorusGeometry(.085,.0065,8,40);t.rotateX(-Math.PI/2+.12);B.with({tint:[.95,.74,.3]},()=>B.geom('gold',t,{M:new THREE.Matrix4().setPosition(x+.01,y+.004,z)}));const s=new THREE.SphereGeometry(.02,14,10);s.scale(1,.7,1);B.with({tint:[.08,.14,.55]},()=>B.geom('gold',s,{M:new THREE.Matrix4().setPosition(x-.074,y+.012,z)}))}
  // --- lengyeli cserepek a fekete rétegnél és az árok alján
  for(let i=0;i<16;i++){const x=XB+.14+r()*(XC-XB-.3),z=(r()-.5)*3.4,R=.05+r()*.06,a=r()*6;const M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(1.2+r()*.6,a,r())).setPosition(x,YD+.05,z);B.with({M,tint:r()<.5?[.42,.24,.17]:[.27,.21,.19]},()=>B.lathe('plain2',0,0,[[R,-.035],[R*1.12,0],[R*1.02,.035]],6,{a0:0,a1:.8+r()*.5}))}
  // --- mérőlécek: 20 cm-es fehér-piros osztás
  const pole=(a,b,n)=>{for(let i=0;i<n;i++){const f=k=>a.map((v,e)=>lerp(v,b[e],k/n));B.with({tint:i%2?[.93,.92,.9]:[.78,.13,.09],ev:9},()=>B.beam('plain2',f(i),f(i+1),.025))}};
  pole([XB+.13,YD+.04,1.78],[XB+.10,YD+1.64,1.80],8);pole([-2.5,YF+.02,1.7],[-1.5,YF+.02,1.7],5);
  // ================= kutatóárok a déli fal és az apszis alapjánál
  const TH=5.4*Math.PI/180,iso=(u,w)=>{const k=.62;if(u<k){const x=lerp(-3.9,2.7,u/k);return[x,1.9+w]}const th=lerp(Math.PI/2,TH,(u-k)/(1-k)),c=Math.cos(th),s=Math.sin(th);let a=0,b=9;for(let i=0;i<26;i++){const m=(a+b)/2;sdIn(2.7+c*m,s*m)<w?a=m:b=m}return[2.7+c*a,s*a]};
  const NU=96,path=(u,t)=>{const w=lerp(1.78,3.2,t),[x,z]=iso(u,w),y=lerp(YD,height(x,z)-.02,t);const n=(noise2(u*40,t*6)-.5)*.10*Math.sin(t*Math.PI);return[x,y,z+n]};
  B.surf('earth',path,NU,46,{uv:[13,2],flip:true,col:(u,t)=>{const y=lerp(YD,0,t);return y>-.13?[.42,.38,.28].map(v=>v*(.8+.4*noise2(u*60,t*9))):strata(y,u*14,4)}});
  B.surf('earth',(u,t)=>{const[x,z]=iso(u,lerp(.9,1.8,t));return[x,YD+(noise2(x*2.6,z*2.6)-.5)*.07+Math.max(0,t-.8)*.1,z]},NU,8,{uv:[13,.9],flip:true,col:(u,t)=>[1.36,1.12,.74].map(v=>v*(.8+.4*noise2(u*50,t*5)))});
  for(const[u,f]of[[0,true],[1,false]])B.surf('earth',(a,t)=>{const w=lerp(.86,lerp(1.78,3.2,t),a),[x,z]=iso(u,w);return[x,lerp(YD,height(x,z)-.02,t),z]},16,46,{uv:[1.4,2],flip:f,col:(a,t)=>{const y=lerp(YD,0,t);return y>-.13?[.42,.38,.28]:strata(y,a*3,6+u)}});
  pole([-3.0,YD+.03,3.25],[-3.0,YD+2.03,3.22],10);pole([1.2,YD+.05,3.55],[2.2,YD+.05,3.55],5);
  // --- sztélék és sírkövek az alapban (jelzések, nem másolatok)
  const stele=(kind,x,y,w,h,side,k)=>{const H=relief(kind),Z=ZO+.15+.10;const pt=(u,v)=>{const a=(u-.5)*w,b=(v-.5)*h;return side?[x+b,y-a*1]:[x+a,y+b]};B.with({tint:[1.06,1.02,.94]},()=>{const ww=side?h:w,hh=side?w:h;B.box('roman',x-ww/2,y-hh/2,Z-.16,x+ww/2,y+hh/2,Z-.004,{bev:.012});B.surf('roman',(u,v)=>{const p=pt(u,v),e=smooth(0,.03,Math.min(u,1-u))*smooth(0,.02,Math.min(v,1-v));return[p[0],p[1],Z-.006+e*(.006+H(u,v)*.075)]},64,92,{uv:[w,h],col:(u,v)=>{const q=.8+.42*H(u,v);return[1.04*q,1.0*q,.92*q]}})})};
  stele('pair',1.95,-1.13,.62,.92,true);stele('figure',-2.35,-1.05,.6,.94,false);stele('text',.52,-1.42,.62,.9,true);stele('rosette',3.05,-1.36,.55,.82,false);
  B.build(set,g,{cast:true});g.visible=false;return g}
