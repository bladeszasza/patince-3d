// Séta szemmagasságban: a falakat a templom távolságfüggvénye állítja meg, átjutni csak az ajtókon lehet.
import * as THREE from 'three';
import {height,houseAt} from './land.js';
import {OP,HAS,LVL,P} from './plan.js';
import {clamp,lerp,smooth} from './util.js';
export const sdIn=(x,z)=>{const dx=Math.abs(x)-P.XI,dz=Math.abs(z)-P.ZI,n=Math.hypot(Math.max(dx,0),Math.max(dz,0))+Math.min(Math.max(dx,dz),0);return Math.min(n,Math.max(Math.hypot(Math.max(x-P.AC,0),z)-P.RI,2.6-x))};
export const inside=p=>p.y<4.4&&p.y>-1&&sdIn(p.x,p.z)<-.02;
const BOX={bar:[[-1.6,2.75,-1.18,4.66],[.28,2.75,.7,4.66]],saj:[[-5.3,1.1,-4.9,1.5],[-5.3,-1.5,-4.9,-1.1]],ma:[[.95,3,3.5,4.2],[-6.5,5,-3.7,5.9]],r50:[[-8.6,1.5,-6.6,3.5],[-6.2,5.75,-5.25,6.4]],rom:[]};
const ARM={r50:[],rom:[],bar:[],saj:[],ma:[]};
export class Walker{constructor(cam,dom){this.cam=cam;this.dom=dom;this.k={};this.stick=[0,0];this.on=false;this.p=new THREE.Vector3();this.yaw=0;this.pitch=0;this.bob=0;this.step=()=>{};this.people=[];this.col=[];
    addEventListener('keydown',e=>{if(!this.on||e.target.closest?.('dialog,input,select'))return;const c=e.code;if(/^(Arrow|Key[WASD]|Shift)/.test(c)){this.k[c]=1;e.preventDefault()}});addEventListener('keyup',e=>{this.k[e.code]=0});addEventListener('blur',()=>this.k={});
    let id=null,lx,ly;dom.addEventListener('pointerdown',e=>{if(!this.on)return;id=e.pointerId;lx=e.clientX;ly=e.clientY;try{dom.setPointerCapture(id)}catch{}});dom.addEventListener('pointermove',e=>{if(!this.on||e.pointerId!==id)return;this.turn(e.clientX-lx,e.clientY-ly,-.0040);lx=e.clientX;ly=e.clientY});const up=e=>{if(e.pointerId===id)id=null};dom.addEventListener('pointerup',up);dom.addEventListener('pointercancel',up)}
  turn(x,y,s){this.yaw-=clamp(x,-160,160)*s;this.pitch=clamp(this.pitch-clamp(y,-160,160)*s,-1.3,1.3)}
  world(era,col,people){this.era=era;this.col=[...col,...BOX[era].map(b=>[...b,-1,3])];this.people=people;this.doors=HAS[era].map(k=>OP[k]).filter(o=>o.door).map(o=>[o.w,o.at,o.o[0]/2-.2])}
  door(x,z){return this.doors.some(([w,at,h])=>w==='S'?Math.abs(x-at)<h&&z>1.3&&z<3.35:Math.abs(z-at)<h&&x<-2.1&&x>-4.2)}
  floor(x,z){const L=LVL[this.era],g=height(x,z,L.g),s=sdIn(x,z),f=L.f+(x>2.28?L.sanc*smooth(2.24,2.34,x):0);return s<0?f:s>1.05?g:lerp(f,g,smooth(.1,1.05,s))}
  free(x,z){const s=sdIn(x,z);if(s>-.24&&s<1.2&&!this.door(x,z))return false;for(const c of this.col)if(x>c[0]-.2&&x<c[2]+.2&&z>c[1]-.2&&z<c[3]+.2&&c[5]>.2)return false;for(const q of this.people){const d=Math.hypot(x-q[0],z-q[1]);if(d<q[2]&&d<Math.hypot(this.p.x-q[0],this.p.z-q[1]))return false}if(Math.hypot(x,z)>170||houseAt(this.era,x,z))return false;return true}
  enter(x,z,yaw){this.p.set(x,this.floor(x,z),z);this.yaw=yaw;this.pitch=0;this.on=true;this.k={};this.apply()}
  leave(){this.on=false;this.stick=[0,0]}
  apply(){this.cam.position.set(this.p.x,this.p.y+1.62+Math.sin(this.bob)*.022,this.p.z);this.cam.rotation.set(this.pitch,this.yaw,0,'YXZ')}
  update(dt){const k=this.k;let f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0)-this.stick[1],s=(k.KeyD?1:0)-(k.KeyA?1:0)+this.stick[0];if(k.ArrowLeft)this.yaw+=dt*1.6;if(k.ArrowRight)this.yaw-=dt*1.6;const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}const P=this.p,v=(k.ShiftLeft||k.ShiftRight?5.2:sdIn(P.x,P.z)<1?1.7:2.6)*dt,S=Math.sin(this.yaw),C=Math.cos(this.yaw),dx=(-S*f+C*s)*v,dz=(-C*f-S*s)*v;
    if(l>.05){const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));for(let i=0;i<n;i++){const X=P.x+dx/n,Z=P.z+dz/n;if(this.free(X,Z)){P.x=X;P.z=Z}else if(this.free(X,P.z))P.x=X;else if(this.free(P.x,Z))P.z=Z;else break}const b=this.bob;this.bob+=dt*(k.ShiftLeft?11:7.4)*Math.min(1,l);if(Math.floor(b/Math.PI/2+.25)!==Math.floor(this.bob/Math.PI/2+.25))this.step(sdIn(P.x,P.z)<.5)}
    P.y+=(this.floor(P.x,P.z)-P.y)*Math.min(1,dt*10);this.apply()}}
