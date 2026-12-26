// A templombelső fénye: melyik ablakon hogyan süt be a Nap, hová esik a fényfolt, mennyi szórt fény marad a térben,
// láthatóvá váló fénypászmák, gyertyalángok.
import * as THREE from 'three';
import {U,NW,NC} from './materials.js';
import {P} from './plan.js';
import {windows} from './church.js';
import {clamp,rng} from './util.js';
const V=(...a)=>new THREE.Vector3(...a),{XI,ZI,XW,AC,RI}=P,WX=XW+.85;
// hová ér egy fénysugár a templomtérben: padló, falak, apszis
function hit(p,d,fl,ceil){let t=1e9,n=null;const T=(k,N)=>{if(k>.01&&k<t){t=k;n=N}};
  if(d.y<0)T((fl-p.y)/d.y,[0,1,0]);if(d.y>0)T((ceil-p.y)/d.y,[0,-1,0]);
  if(d.z<0)T((-ZI-p.z)/d.z,[0,0,1]);if(d.z>0)T((ZI-p.z)/d.z,[0,0,-1]);if(d.x<0)T((WX-p.x)/d.x,[1,0,0]);
  if(d.x>0){const k=(XI-p.x)/d.x,y=p.y+d.y*k,z=p.z+d.z*k;if(k>.01&&k<t){if(Math.abs(z)<1.35&&y<2.9+Math.sqrt(Math.max(0,1.82-z*z))){let s=k;for(;s<t&&s<14;s+=.08){const X=p.x+d.x*s,Z=p.z+d.z*s;if(X>AC?Math.hypot(X-AC,Z)>RI:Math.abs(Z)>RI)break}if(s<t){t=s;n=[-1,0,0]}}else T(k,[-1,0,0])}}
  return{t,n}}
const VS=`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position.z-=.0006*gl_Position.w;}`;
const FS=`uniform mat4 inv;uniform vec3 col,sunD;uniform float uTime,k,fl,len,uCut;uniform sampler2D tN;varying vec3 w;
void main(){vec3 ro=cameraPosition,rd=w-ro;float L=length(rd);rd/=L;vec3 o=(inv*vec4(ro,1.)).xyz,d=(inv*vec4(rd,0.)).xyz;vec3 q=1./(abs(d)+1e-6)*sign(d+1e-9);vec3 a=(vec3(-.5,-.5,0.)-o)*q,b=(vec3(.5,.5,len)-o)*q,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(min(mx.x,mx.y),min(mx.z,L+.02));
  // a tér határai
  vec3 lo=vec3(-2.72,fl,-1.92),hi=vec3(5.35,4.35,1.92);vec3 r=1./(abs(rd)+1e-6)*sign(rd+1e-9);vec3 c=(lo-ro)*r,e=(hi-ro)*r,m2=min(c,e),x2=max(c,e);t0=max(t0,max(max(m2.x,m2.y),m2.z));t1=min(t1,min(min(x2.x,x2.y),x2.z));
  if(uCut<90.&&ro.z>uCut&&abs(rd.z)>1e-4)t0=max(t0,(uCut-ro.z)/rd.z);
  float g=t1-t0;if(g<=0.)discard;vec3 p=ro+rd*(t0+g*.5),p1=ro+rd*(t0+g*.2),p2=ro+rd*(t0+g*.8);float t=uTime*.006;
  float n=texture2D(tN,p.xy*.21+vec2(t,-t*.6)+p.z*.13).r+texture2D(tN,p1.zy*.33+vec2(-t,t*.5)).g*.6+texture2D(tN,p2.xz*.27+t).r*.5;
  float ph=.55+1.5*pow(max(dot(rd,sunD),0.),3.);vec3 s=(inv*vec4(p,1.)).xyz;float ed=smoothstep(.5,.34,abs(s.x))*smoothstep(.5,.36,abs(s.y));
  float I=(1.-exp(-g*.62))*(.45+.62*n)*ph*(.35+.65*ed)*k*exp(-s.z*.045);gl_FragColor=vec4(col*I,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export class Interior{constructor(scene,T){this.g=new THREE.Group();scene.add(this.g);this.T=T;this.shafts=[];for(let i=0;i<3;i++){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(24),3));geo.setIndex([0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);
      const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{inv:{value:new THREE.Matrix4()},col:{value:new THREE.Color()},sunD:U.uSunD,uTime:U.uTime,uCut:U.uCut,k:{value:0},fl:U.uFlo,len:{value:1},tN:{value:T.noise}},vertexShader:VS,fragmentShader:FS}));
      m.frustumCulled=false;m.renderOrder=6;m.visible=false;this.g.add(m);this.shafts.push(m)}
    // lángok és fényudvarok
    const q=new THREE.InstancedBufferGeometry(),pl=new THREE.PlaneGeometry(1,1);q.index=pl.index;q.setAttribute('position',pl.attributes.position);q.setAttribute('uv',pl.attributes.uv);this.fp=new THREE.InstancedBufferAttribute(new Float32Array(24*4),4);q.setAttribute('aO',this.fp);
    this.fl=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime:U.uTime,uCut:U.uCut,uNight:U.uNight,uA:{value:1}},vertexShader:`attribute vec4 aO;varying vec2 v;varying float r,z;uniform float uTime;void main(){v=uv-.5;r=aO.w;z=aO.z;vec4 q=viewMatrix*vec4(aO.xyz,1.);float s=.62;q.xy+=position.xy*s;q.z+=.03;gl_Position=projectionMatrix*q;}`,
      fragmentShader:`varying vec2 v;varying float r,z;uniform float uTime,uCut,uNight,uA;void main(){if(z>uCut)discard;vec2 p=v*.62;float t=uTime*3.+r*17.;p.x+=sin(t)*.0022*smoothstep(-.01,.04,p.y)+sin(t*2.7)*.0012;float y=(p.y+.018)/.062;float w=.0105*sqrt(max(0.,y))*(1.-y)*2.4;float f=smoothstep(w,w*.25,abs(p.x))*step(0.,y)*step(y,1.);vec3 c=mix(vec3(1.,.62,.2),vec3(1.,.95,.75),smoothstep(.0,.55,f))*f*2.6;c=mix(c,vec3(.25,.4,1.)*.7*f,smoothstep(.25,.0,y));
        float d=length(p);float h=exp(-d*26.)*.34+exp(-d*9.)*.07;h*=smoothstep(.31,.12,d)*(.9+.1*sin(t*1.7));c+=vec3(1.,.6,.26)*h*(.4+.6*uNight);gl_FragColor=vec4(c*uA,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}));this.fl.frustumCulled=false;this.fl.renderOrder=5;this.g.add(this.fl);this.cand=[];this.gain=1;this.wins=[]}
  // új korszak: ablakok, gyertyák
  era(id,fl,cand){this.id=id;this.fy=fl;this.ruin=id==='rom';this.wins=this.ruin?[]:windows(id);const N=Math.min(24,cand.length);this.cand=cand.filter(c=>c[3]>0).sort((a,b)=>b[3]-a[3]).slice(0,NC);cand.slice(0,24).forEach((c,i)=>this.fp.setXYZW(i,c[0],c[1],c[2],c[5]?-1:(i*.37)%1));let k=0;for(const c of cand){if(c[5]||k>=24)continue;this.fp.setXYZW(k++,c[0],c[1],c[2],(k*.37)%1)}this.fl.geometry.instanceCount=k;this.fp.needsUpdate=true}
  // a Nap állása szerint újraszámol mindent
  set(sky){const S=U.uSunD.value,d=S.clone().negate(),sunE=U.uSunE.value,day=sky.alt>-1.6,G=4.6,hs=U.uHemS.value,pw=U.uPatP.value,wp=U.uWinP.value;U.uSky.value.copy(hs).lerp(U.uHor.value,.35).multiplyScalar(.85*G);U.uPatC.value.copy(sunE).multiply(new THREE.Color('#d9c9ae')).multiplyScalar(.30);let flux=new THREE.Color(0),si=0;for(const s of this.shafts)s.visible=false;
    for(let i=0;i<NW;i++){const w=this.wins[i];if(!w){wp[i].set(0,-99,0,0);pw[i].set(0,-99,0,0);continue}
      const door=w.door,ar=door?(w.o===undefined?0:w.a*.42):w.a;wp[i].set(...w.q,ar);U.uWinN.value[i].set(-w.n[0],0,-w.n[2]);flux.add(new THREE.Color().copy(U.uSky.value).multiplyScalar(ar*1.5));pw[i].set(0,-99,0,0);
      const cs=S.x*w.n[0]+S.z*w.n[2];if(!day||cs<=.04||w.o.w==='W'&&S.y>.7)continue;
      // próbasugarak a külső nyíláson át: mennyi jut át a bélleten
      const side=V(w.n[2],0,-w.n[0]),y0=w.o.o[1],H=w.o.o[2]+(w.o.k==='round'?w.w/2:0)-y0,q0=V(...w.q).addScaledVector(V(...w.n),w.t*.35),c=V(q0.x,0,q0.z);let n=0,nx=0;const sum=V(),nor=V();let u0=9,u1=-9,v0=99,v1=-99,Lm=0;const iw=w.o.i[0]/2,iy0=w.o.i[1],iy1=w.o.i[2]+(w.o.k==='round'?iw:.1);
      for(let a=0;a<7;a++)for(let b=0;b<9;b++){const u=((a+.5)/7-.5)*w.w,y=y0+(b+.5)/9*H;nx++;const p=c.clone().addScaledVector(side,u);p.y=y;const k=w.t/cs,iu=u+(d.x*side.x+d.z*side.z)*k,Y=y+d.y*k;if(Math.abs(iu)>iw||Y<iy0||Y>iy1)continue;const pi=p.clone().addScaledVector(d,k+.02),h=hit(pi,d,this.fy,U.uCeil.value);if(!h.n)continue;n++;sum.add(pi.clone().addScaledVector(d,h.t));nor.add(V(...h.n));u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,y);v1=Math.max(v1,y);Lm=Math.max(Lm,h.t+k)}
      if(!n)continue;const A=w.w*H*cs*n/nx;sum.multiplyScalar(1/n);nor.normalize();pw[i].set(sum.x,sum.y,sum.z,Math.min(A*2.4,1.1));U.uPatN.value[i].copy(nor);flux.add(new THREE.Color().copy(sunE).multiplyScalar(A*1.7));
      const sh=this.shafts[si++];if(!sh)continue;const du=w.w/7,dv=H/9;u0-=du/2;u1+=du/2;v0-=dv/2;v1+=dv/2;const cx=(u0+u1)/2,cy=(v0+v1)/2,o=c.clone().addScaledVector(side,cx);o.y=cy;const M=new THREE.Matrix4().makeBasis(side.clone().multiplyScalar(u1-u0),V(0,v1-v0,0),d).setPosition(o);sh.material.uniforms.inv.value.copy(M).invert();sh.material.uniforms.len.value=Lm+.3;sh.material.uniforms.col.value.copy(sunE).multiply(new THREE.Color('#ffd79a')).multiplyScalar(.15);
      const pa=sh.geometry.attributes.position,K=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];K.forEach(([a,b],j)=>{const p=V(a,b,0).applyMatrix4(M),k=(w.t*.55)/cs,s=p.clone().addScaledVector(d,k),h=hit(p.clone().addScaledVector(d,w.t/cs+.03),d,this.fy,U.uCeil.value),e=p.clone().addScaledVector(d,w.t/cs+.03+(h.n?h.t:3)-.01);pa.setXYZ(j,s.x,s.y,s.z);pa.setXYZ(j+4,e.x,e.y,e.z)});pa.needsUpdate=true;sh.material.uniforms.k.value=clamp(sky.alt/6+.35)*Math.min(1,.45+A*3);sh.visible=true}
    flux.multiplyScalar(.6/(78*.42)*1.5);const base=new THREE.Color().copy(hs).multiplyScalar(this.ruin?0:.035*G);let cw=0;for(const c of this.cand)cw+=c[3];U.uInB.value.copy(flux).multiply(new THREE.Color('#fff2dd')).add(base).add(new THREE.Color(1,.56,.26).multiplyScalar(cw*(.55+.45*U.uNight.value)*.022));if(this.ruin)U.uInB.value.set(0,0,0)}
  tick(t,on=1){const u=U.uCan.value;for(let i=0;i<NC;i++){const c=this.cand[i];if(!c||!on){u[i].set(0,-99,0,0);continue}const p=c[4]||c,f=c[5]?1:.86+.09*Math.sin(t*(8.3+i*.7)+i*3)+.05*Math.sin(t*13.7+i);u[i].set(p[0],p[1]+(c[5]?0:.02),p[2],c[3]*f*(.55+.45*U.uNight.value)*on)}this.fl.visible=on>0;this.fl.material.uniforms.uA.value=on}}
