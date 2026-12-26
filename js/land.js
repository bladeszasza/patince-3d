// Táj: talaj, Duna, utak, falu, fák, fű. A templom körül részletes, a távolban vázlatos.
import * as THREE from 'three';
import {clamp,lerp,smooth,noise2,rng} from './util.js';
import {patch,U} from './materials.js';
import {SKY,SKYFN} from './sky.js';
import {HOUSES,ROADS,WOODS} from './osm.js';
import {LVL} from './plan.js';
export const riverZ=x=>737+.157*x;
export const CANAL=[[-420,150],[-300,140],[-173,118.5],[-105,127],[37,118],[188,95],[276,50],[420,-10]];
// a mai felszín; low = mennyivel volt mélyebben a talaj a templomnál
export function height(x,z,low=0){const R=Math.hypot(x,z);let h=-1.15*smooth(9,70,R)+smooth(60,300,R)*(noise2(x*.008+9,z*.008+4)-.5)*2.4;h+=(noise2(x*.11+3,z*.11)-.5)*.16*smooth(5,14,R);
  const s=z-riverZ(x)+190;h-=smooth(-14,6,s)*3.2+smooth(4,60,s)*4;h+=smooth(372,402,s)*8.4;const q=s+46;h+=2.9*(1-smooth(2.2,9,Math.abs(q)));
  if(z>1150)h+=smooth(1150,3300,z)*(60+190*noise2(x*.0011+2,z*.0009))*(.55+.45*noise2(x*.004,z*.003));
  return h-low*Math.exp(-(R*R)/196)}
// felszín-térkép: R döngölt föld, G kavics/kő, B árnyék
export function splat(era){const S=1024,E=64,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),k=S/(2*E),p=v=>(v+E)*k,r=rng(era.length*3+era.charCodeAt(0));g.fillStyle='#0000ff';g.fillRect(0,0,S,S);g.globalCompositeOperation='lighter';
  const line=(col,w,pts,b=1)=>{g.save();g.strokeStyle=col;g.lineWidth=w*k;g.lineJoin=g.lineCap='round';g.shadowColor=col;g.shadowBlur=b*k;g.shadowOffsetX=S*2;g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](p(q[0])-S*2,p(q[1])));g.stroke();g.restore()};
  const blot=(col,x,z,a,b,t=0)=>{g.save();g.shadowColor=col;g.shadowBlur=k*1.2;g.shadowOffsetX=S*2;g.fillStyle=col;g.beginPath();g.ellipse(p(x)-S*2,p(z),a*k,b*k,t,0,7);g.fill();g.restore()};
  if(era==='r50'){line('#c00000',2.6,[[-64,-9],[-30,-10.5],[-8,-8.5],[10,-8],[34,-4],[64,-2]],1.6);line('#b00000',1.5,[[-9,-8.5],[-7.5,-2],[-6.4,4],[-.6,5.6],[-.45,2.8]],1);line('#900000',1.3,[[-.4,5.6],[4,15],[7,40],[10,64]],1.2);blot('#900000',-.4,4.6,2.4,1.5);blot('#700000',-7.5,2.4,1.5,1.5);for(const[x,z]of VILL.r50)blot('#900000',x,z,5.5,4.5)}
  if(era==='rom'){line('#6a0000',1.1,[[-64,6],[-22,8],[-5,6],[-.6,3.4]],1.5);line('#700000',1.2,[[-5,6],[8,9],[30,24],[64,30]],1.5);blot('#600000',3,6.6,3,1.6)}
  if(era==='bar'){line('#c80000',4.4,[[-64,-13],[-19,-12.2],[18.5,-6.9],[64,-1]],1.6);line('#a00000',2.2,[[-19,-12],[-9,-.6],[7.4,19.4],[14,50],[18,64]],1.6);line('#a00000',2,[[18.5,-7],[7.4,19.4]],1.4);line('#c00000',1.6,[[-9.4,-.4],[-3.5,0]],.8);line('#b00000',1.5,[[-.45,4.6],[-1,8.6]],.8);blot('#900000',-1,9.2,3,2);for(const[x,z]of VILL.bar)blot('#a00000',x,z,7,5)}
  if(era==='saj'){blot('#500000',-5.4,0,1.6,1.4);line('#400000',.8,[[-3.5,-3.7],[5,-3.9]],.6)}
  if(era==='ma'){blot('#c00000',6.9,4.3,3.2,2.2,.5);blot('#a80000',-1.6,4.3,3.6,1.3);blot('#900000',-5.6,.8,1.8,2);line('#900000',1.4,[[6.4,5],[9.6,9]],.8);line('#600000',1.1,[[-3.8,-3.8],[4.6,-3.7],[7.4,-.5]],.7)}
  g.save();g.globalCompositeOperation='multiply';for(let i=0;i<26;i++){const a=r()*6.28,R=10+r()*50;g.fillStyle=`rgba(90,255,255,${.2+r()*.4})`;g.beginPath();g.ellipse(p(Math.cos(a)*R),p(Math.sin(a)*R),(1+r()*4)*k,(1+r()*3)*k,r()*3,0,7);g.fill()}g.restore();
  px[era]=g.getImageData(0,0,S,S).data;const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;return t}
const px={};const bare=(era,x,z)=>{const d=px[era];if(!d||Math.abs(x)>63||Math.abs(z)>63)return 0;const i=((z+64)*8|0)*1024+((x+64)*8|0);return Math.max(d[i*4],d[i*4+1])};
export const G={tA:{value:null},tB:{value:null},uMix:{value:0},uDry:{value:0}};
export function groundMat(T){const m=new THREE.MeshLambertMaterial({});m.userData.u={...G,tG:{value:T.grass.map},tD:{value:T.dirt.map}};
  return patch(m,{key:'g',vpars:'uniform float uLow;',vert:'transformed.y-=uLow*exp(-dot(position.xz,position.xz)/196.);',fpars:'uniform sampler2D tA,tB,tG,tD;uniform float uMix,uDry;',frag:`
    if(sd_<(uStand>.5?.6:.04))discard;
    if(uDig>.001&&sd_<2.35&&vWp.z>.25&&vWp.x>-3.9){float e=smoothstep(2.35,2.0,sd_)*smoothstep(.25,.6,vWp.z)*smoothstep(-3.9,-3.5,vWp.x);if(texture2D(uNoise,vWp.xz*.23+.13).r*.6+.2<uDig*1.3*e)discard;}
    vec2 q=vWp.xz;vec2 su=(q+64.)/128.;vec3 sp=mix(texture2D(tA,su).rgb,texture2D(tB,su).rgb,uMix);float L=length(q),far=smoothstep(50.,63.,max(abs(q.x),abs(q.y)));sp=mix(sp,vec3(0.,0.,1.),far);
    float n1=texture2D(uNoise,q*.013).r,n2=texture2D(uNoise,q*.11).g,n3=texture2D(uNoise,q*.0031+.3).r,vd=distance(vWp,cameraPosition);
    vec3 gr=texture2D(tG,q*.3846).rgb;gr=mix(gr,texture2D(tG,q*.071+.4).rgb,.35);gr=mix(gr,textureLod(tG,q,9.).rgb*(.8+.4*n1),smoothstep(60.,320.,vd)*.9);
    gr*=mix(vec3(1.2,1.08,.74),vec3(.84,1.04,.78),n1);gr=mix(gr,gr*vec3(1.42,1.22,.8),smoothstep(.5,.85,n3)*.6);gr=mix(vec3(dot(gr,vec3(.34,.56,.1))),gr,.72);gr=mix(gr,gr*vec3(1.5,1.28,.92),smoothstep(.45,.8,n1*.55+n2*.45)*(.35+.5*uDry));gr*=1.22;
    gr=mix(gr,texture2D(tG,q*1.21).rgb*gr*3.4,.42*(1.-smoothstep(6.,34.,vd)));
    vec3 di=texture2D(tD,q*.3846).rgb*mix(vec3(.82,.78,.72),vec3(1.12,1.06,.98),n1);
    float kd=smoothstep(.34,.64,sp.r+(n2-.5)*.6*step(.02,sp.r));vec3 col=mix(gr,di,kd);
    float rs=q.y-(737.+.157*q.x)+190.;col=mix(col,di*vec3(.86,.83,.74),smoothstep(-6.,3.,rs+n2*6.)*(1.-smoothstep(376.,388.,rs)));
    float fld=smoothstep(190.,280.,L)*(1.-smoothstep(480.,520.,rs+300.)*step(0.,rs+60.));if(q.y>riverz_(q.x)+230.)fld=1.;if(fld>0.){vec2 c=floor(mat2(.95,.31,-.31,.95)*q/vec2(210.,130.)+n3*.2);float hh=fract(sin(dot(c,vec2(12.98,78.23)))*43758.5);col=mix(col,col*mix(vec3(1.62,1.3,.72),vec3(.66,.86,.6),hh),fld*.8);}
    col=mix(col,vec3(.13,.19,.10)*(.7+.7*n2),smoothstep(6.,24.,vWp.y)*smoothstep(1000.,1300.,q.y));
    // árnyék a falak tövében
    col*=mix(.5,1.,sp.b);diffuseColor.rgb=col;`.replace('riverz_(q.x)','(737.+.157*q.x)')})}
function grow(from,to,st,g){const o=[];let v=from;while(v<to){o.push(v);v+=st;st*=g}o.push(to);return o}
export function buildGround(mat){const P0=grow(16,60,.9,1.09).slice(0,-1),f=[...grow(0,16,.55,1).slice(0,-1),...P0,...grow(60,5200,6,1.17)],xs=[...f.slice(1).map(v=>-v).reverse(),...f],zp=[...grow(0,16,.55,1).slice(0,-1),...P0,...grow(60,470,6,1.13).slice(0,-1),...grow(470,640,7,1).slice(0,-1),...grow(640,900,30,1).slice(0,-1),...grow(900,1010,9,1).slice(0,-1),...grow(1010,6000,30,1.2)],zs=[...f.slice(1).map(v=>-v).reverse(),...zp],nx=xs.length,nz=zs.length,P=new Float32Array(nx*nz*3),I=[];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)P.set([xs[i],height(xs[i],zs[j]),zs[j]],(j*nx+i)*3);for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(new THREE.BufferAttribute(new Uint32Array(I),1));g.computeVertexNormals();std(g);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.frustumCulled=false;return m}
// a közös anyag által várt attribútumok
export function std(g,ev=9){const n=g.attributes.position.count;g.setAttribute('aEv',new THREE.BufferAttribute(new Float32Array(n).fill(ev),1));const q=new Float32Array(n*4);g.setAttribute('aC',new THREE.BufferAttribute(q,4));if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));return g}
// ---- víz
function ribbon(pts,w,y,step=1){const p=[],u=[],I=[],n=pts.length;let L=0;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(i)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);for(let k=0;k<=step;k++){const o=(k/step-.5)*w,x=pts[i][0]+nx*o,z=pts[i][1]+nz*o;p.push(x,typeof y==='function'?y(x,z):y,z);u.push(k/step,L)}}
  const m=step+1;for(let i=0;i<n-1;i++)for(let k=0;k<step;k++){const a=i*m+k,b=a+1,c=a+m,d=c+1;I.push(a,b,c,b,d,c)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);g.computeVertexNormals();return g}
const dense=(pts,st)=>{const o=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/st);for(let k=1;k<=n;k++)o.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}return o};
export function buildWater(T){const G=new THREE.Group(),mat=(W,soft)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,uniforms:{...SKY,uTime:U.uTime,tW:{value:T.wave},W:{value:W}},vertexShader:`varying vec3 w;varying vec2 v;void main(){v=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`${SKYFN}uniform float uTime,W;uniform sampler2D tW;varying vec3 w;varying vec2 v;
    void main(){vec3 V=cameraPosition-w;float D=length(V);V/=D;vec2 q=w.xz;float t=uTime;vec2 fl=vec2(1.,.157);
      vec2 a=texture2D(tW,q*.021-fl*t*.012).rg-.5,b=texture2D(tW,q*.067+vec2(.3,.1)-fl*t*.035).rg-.5,c=texture2D(tW,q*.006-fl*t*.004).rg-.5;float k=mix(.5,.12,smoothstep(30.,700.,D));vec3 N=normalize(vec3((a.x*.5+b.x*.45+c.x*.35)*k,1.,(a.y*.5+b.y*.45+c.y*.35)*k));
      float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;vec3 sk=skyc(normalize(R));float s=min(v.x,1.-v.x)*W;vec3 deep=vec3(.050,.098,.078),shal=vec3(.17,.165,.115);float L=dot(hor,vec3(.33))*1.25;vec3 body=mix(shal,deep,smoothstep(1.,${soft},s+c.x*20.))*L;
      vec3 col=mix(body,sk,clamp(F*1.05,0.,1.));vec3 H=normalize(sunD+V);col+=sunC*pow(max(dot(N,H),0.),420.)*step(0.,sunD.y)*2.;col+=sunC*pow(max(dot(normalize(R),sunD),0.),60.)*.25;col=mix(col,hor,(1.-exp(-D*.0006))*.6);gl_FragColor=vec4(col,smoothstep(0.,2.6,s+a.y*2.));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const add=(g,m)=>{const M=new THREE.Mesh(g,m);M.renderOrder=1;M.frustumCulled=false;G.add(M);return M};const R=[];for(let x=-5200;x<=5200;x+=200)R.push([x,riverZ(x)]);add(ribbon(R,392,-3.4),mat(392,'46.'));const C=dense(CANAL,8);const cn=add(ribbon(C,11,(x,z)=>height(x,z)+.12,4),mat(11,'4.'));return{group:G,canal:cn}}
// ---- növényzet
function treeGeo(k,r){const p=[],n=[],u=[],c=[],I=[],q=new THREE.Quaternion(),v=new THREE.Vector3(),o=new THREE.Vector3(),card=(O,N,s,L,e,w=1)=>{q.setFromEuler(e);const B=p.length/3;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){v.set(x*s*w/2,y*s/2,0).applyQuaternion(q).add(O);p.push(v.x,v.y,v.z);n.push(N.x,N.y,N.z);u.push((x+1)/2,(y+1)/2);c.push(L,L,L*.96)}I.push(B,B+1,B+2,B,B+2,B+3)};
  if(k.fir){for(let j=0;j<k.N;j++){const t=j/k.N,y=k.h*(.1+.86*t),R=k.r*Math.pow(1-t,.85)+.25,m=Math.max(4,Math.round(8*(1-t)+3));for(let i=0;i<m;i++){const a=i/m*6.283+j*1.7+r()*.4,N=new THREE.Vector3(Math.cos(a),.45,Math.sin(a)).normalize();o.set(Math.cos(a)*R*.52,y-R*.18,Math.sin(a)*R*.52);card(o,N,R*1.5,.62+.4*t+r()*.12,new THREE.Euler(-1.05+(r()-.5)*.2,Math.PI/2-a+Math.PI,0,'YXZ'))}}}
  else for(let i=0;i<k.N;i++){const a=r()*6.28,b=Math.acos(2*r()-1),R=.58+r()*.44;o.set(Math.sin(b)*Math.cos(a)*k.rx*R,Math.cos(b)*k.ry*R+k.cy,Math.sin(b)*Math.sin(a)*k.rx*R);const N=new THREE.Vector3(o.x/k.rx,(o.y-k.cy)/k.ry+.35,o.z/k.rx).normalize();card(o,N,k.s*(.8+r()*.4),.66+.44*clamp((o.y-k.cy)/k.ry*.5+.5)+r()*.12,new THREE.Euler(r()*3,r()*6,r()*3))}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(I);return std(g)}
const SWAY='{float a_=instanceMatrix[3].x*.3;transformed.xz+=(sin(uTime*1.25+a_+position.y*.35)*.011+sin(uTime*3.1+a_*3.+position.x*2.)*.004)*position.y;}';
const KIND={oak:{h:10,rx:4.1,ry:3.6,cy:6.7,N:150,s:2.7},far:{h:10,rx:4.2,ry:3.7,cy:6.4,N:34,s:4.6},pop:{h:16,rx:2,ry:6.8,cy:9,N:32,s:3.4},spruce:{fir:1,h:13,r:3.1,N:15},fruit:{h:5,rx:2.1,ry:1.7,cy:3.4,N:70,s:1.5}};
let MT=null;function mats(T,set){const o=set?{set}:{};const f=map=>{const m=patch(new THREE.MeshLambertMaterial({map,alphaTest:.35,side:THREE.DoubleSide,vertexColors:true}),{...o,leaf:true,key:'t',vert:SWAY,frag:'diffuseColor.rgb*=1.+.55*pow(max(dot(normalize(vWp-cameraPosition),uSunD),0.),4.)*(1.-uNight);'});return m};return{leaf:f(T.leaf),fir:f(T.fir),wood:patch(new THREE.MeshLambertMaterial({...T.wood,color:'#8d7c68'}),{...o,key:'tr'})}}
// törzs és ágak
function trunkGeo(k,r){const gs=[],cyl=(a,b,r0,r1,n=7)=>{const d=b.clone().sub(a),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n,1,true);g.translate(0,l/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));g.translate(a.x,a.y,a.z);gs.push(g)};const V=(x,y,z)=>new THREE.Vector3(x,y,z),H=k.fir?k.h*.96:k.cy;
  if(k.fir)cyl(V(0,-.2,0),V(0,H,0),.24,.03);else{const w=k.h*.032,t=k.cy-k.ry*.75;cyl(V(0,-.3,0),V(.08,t,.05),w*1.25,w*.8,9);for(let i=0;i<(k.N>50?8:3);i++){const a=i*2.4+r(),y=t*(.8+.2*r()),R=k.rx*(.55+r()*.3);const m=V(Math.cos(a)*R*.45,lerp(y,k.cy,.55),Math.sin(a)*R*.45),e=V(Math.cos(a)*R,k.cy+(r()-.2)*k.ry*.7,Math.sin(a)*R);cyl(V(.06,y,.04),m,w*.55,w*.36,6);cyl(m,e,w*.36,w*.1,5)}cyl(V(.08,t,.05),V(0,k.cy+k.ry*.5,0),w*.8,w*.2,7)}
  const P=[],N=[],Q=[],I=[];let o=0;for(const g of gs){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);Q.push(...g.attributes.uv.array);for(const i of g.index.array)I.push(i+o);o+=g.attributes.position.count}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Q.map((v,i)=>i%2?v*3:v),2));g.setIndex(I);return std(g)}
const Y=new THREE.Vector3(0,1,0);
/* facsoport: list = [fajta, x, z, méret, színárnyalat?] */
export function trees(T,list,{cast=false,low=0,set=null,seed=33}={}){const G=new THREE.Group(),r=rng(seed),M=new THREE.Matrix4(),q=new THREE.Quaternion(),C=new THREE.Color(),mt=set?mats(T,set):(MT||=mats(T));const by={};for(const t of list)(by[t[0]]||=[]).push(t);
  for(const kn in by){const L=by[kn],k=KIND[kn],g=treeGeo(k,rng(7+kn.length)),lm=k.fir?mt.fir:mt.leaf,m=new THREE.InstancedMesh(g,lm,L.length),t=new THREE.InstancedMesh(trunkGeo(k,rng(5)),mt.wood,L.length);L.forEach((s,i)=>{q.setFromAxisAngle(Y,r()*6.28);M.compose(new THREE.Vector3(s[1],height(s[1],s[2],low)-.12,s[2]),q,new THREE.Vector3(s[3],s[3]*(.92+r()*.2),s[3]));m.setMatrixAt(i,M);t.setMatrixAt(i,M);m.setColorAt(i,k.fir?C.setHSL(.30+r()*.03,.12,.72+r()*.16):s[4]?C.set(s[4]):C.setHSL(.215+r()*.05,.25+r()*.16,.62+r()*.2))});
    m.frustumCulled=t.frustumCulled=false;m.castShadow=t.castShadow=cast;m.receiveShadow=cast;if(cast){m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:k.fir?T.fir:T.leaf,alphaTest:.35,side:THREE.DoubleSide})}G.add(m,t)}
  return G}
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
// távoli erdők: a mai erdőfoltok, plusz fasorok a parton
export function forest(T,low){const r=rng(61),L=[];for(const P of WOODS){const x=P.map(q=>q[0]),z=P.map(q=>q[1]),x0=Math.max(-1700,Math.min(...x)),x1=Math.min(1700,Math.max(...x)),z0=Math.max(-1300,Math.min(...z)),z1=Math.min(1250,Math.max(...z));if(x1<x0||z1<z0)continue;const n=Math.min(low?90:330,((x1-x0)*(z1-z0))/(low?2600:900)|0);for(let i=0;i<n;i++){const X=lerp(x0,x1,r()),Z=lerp(z0,z1,r());if(inPoly(X,Z,P)&&height(X,Z)>-3)L.push([r()<.3?'pop':'far',X,Z,.8+r()*.7])}}
  for(let i=0;i<(low?90:260);i++){const x=(r()-.5)*2600,n=r()<.55;const z=n?riverZ(x)-206-r()*30:riverZ(x)+212+r()*60;L.push([r()<.45?'pop':'far',x,z,.8+r()*.7])}
  for(let i=0;i<(low?60:200);i++){const t=r()*CANAL.length-1|0,a=CANAL[Math.max(0,t)],b=CANAL[Math.min(CANAL.length-1,t+1)],k=r();L.push([r()<.3?'pop':'far',lerp(a[0],b[0],k)+(r()-.5)*8,lerp(a[1],b[1],k)+(r()<.5?-1:1)*(11+r()*12),.6+r()*.5])}
  const G=trees(T,L);for(const[R,H,o]of[[1900,34,0]]){const g=std(new THREE.CylinderGeometry(R,R,H,96,1,true));const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*Math.round(R/120)+o);const m=new THREE.Mesh(g,patch(new THREE.MeshLambertMaterial({map:T.treeline,transparent:true,depthWrite:false,side:THREE.BackSide,color:'#dcdcc8'}),{key:'tl'}));m.position.y=H/2-4;m.frustumCulled=false;G.add(m)}return G}
// fűcsomók, mezei virágok
export function tufts(T,era,n,low,set){const r=rng(era.length*7+era.charCodeAt(0)),G=new THREE.Group();const mk=(map,n,w,h,key)=>{const p=[],u=[],I=[],nn=[];for(const a of[.3,1.87]){const c=Math.cos(a)*w,s=Math.sin(a)*w,b=p.length/3;p.push(-c,0,-s,c,0,s,c,h,s,-c,h,-s);u.push(0,0,1,0,1,1,0,1);nn.push(0,1,0,0,1,0,0,1,0,0,1,0);I.push(b,b+1,b+2,b,b+2,b+3)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(I);std(g);
    const m=patch(new THREE.MeshLambertMaterial({map,alphaTest:.32,side:THREE.DoubleSide}),{set,leaf:true,key:'tu',vert:'transformed.xz+=uv.y*uv.y*vec2(sin(uTime*1.9+instanceMatrix[3].x*.4+instanceMatrix[3].z*.23),cos(uTime*1.4+instanceMatrix[3].x*.31))*.08;',frag:'if(uDig>.001&&sd_<2.35&&vWp.z>.25&&vWp.x>-3.9)discard;'});const M=new THREE.InstancedMesh(g,m,n);M.frustumCulled=false;M.receiveShadow=true;G.add(M);return M};
  const lush=era==='rom'?1.35:era==='saj'?.55:era==='ma'?.85:1,A=mk(T.tuft,n,.46,.32),B=mk(T.flower,n*.12|0,.36,.34),X=new THREE.Matrix4(),q=new THREE.Quaternion(),C=new THREE.Color();
  const put=(M,n,f)=>{let i=0,gd=0;while(i<n&&gd++<n*9){const R=3+Math.pow(r(),.62)*52,a=r()*6.28,x=Math.cos(a)*R,z=Math.sin(a)*R,dx=Math.max(Math.abs(x)-(x>2.7?3.95:3.72),0),ap=Math.hypot(Math.max(x-3.93,0),z);if((x<3.95?Math.abs(z)<2.95&&x>-3.75:ap<2.42))continue;if(bare(era,x,z)>70)continue;if(blocked(era,x,z))continue;if(f&&noise2(x*.13+9,z*.13)<.55)continue;
      const s=(.55+r()*.8)*lush*(R<6&&era!=='rom'?.75:1);q.setFromAxisAngle(Y,r()*6.28);X.compose(new THREE.Vector3(x,height(x,z,low)-.03,z),q,new THREE.Vector3(s,s,s));M.setMatrixAt(i,X);M.setColorAt(i,f?C.setHSL(.15,.1,.85+r()*.15):C.setHSL(.19+r()*.06,.16+r()*.16,.62+r()*.24));i++}M.count=i};put(A,n);put(B,era==='saj'?0:n*.12|0,1);return G}
const seg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)};
const NEAR=ROADS.filter(([,p])=>Math.min(...p.map(q=>Math.hypot(...q)))<70);
const RW={primary:7,residential:5.6,service:3.6,track:2.6,cycleway:2.6};
function blocked(era,x,z){if(era==='saj'||era==='ma'){for(const[t,p]of NEAR)for(let i=1;i<p.length;i++)if(seg(x,z,p[i-1],p[i])<RW[t]/2+.35)return true;for(const h of HOUSES){if(Math.abs(h[0]-x)>16||Math.abs(h[1]-z)>16)continue;const c=Math.cos(h[4]),s=Math.sin(h[4]),dx=x-h[0],dz=z-h[1];if(Math.abs(dx*c-dz*s)<h[2]/2+.3&&Math.abs(dx*s+dz*c)<h[3]/2+.3)return true}if(seg(x,z,[-9.4,-.6],[-3.4,-.05])<.95)return true;return false}
  for(const[a,b]of VILL[era]||[])if(Math.hypot(x-a,z-b)<4.4)return true;return false}
// a középkori és a 18. századi falu házhelyei (a mi elképzelésünk): x, z, elfordulás
export const VILL={r50:[[-24,-19,.2],[-41,-4,1.3],[17,-20,-.25],[34,-14,.3],[-30,14,.9],[31,16,-.6],[4,-31,.05],[-55,-22,.15],[52,6,1.4]],rom:[],bar:[[-31,1,1.57],[-44,-25,1.5],[-26,-29,1.45],[-7,-29,1.45],[15,-27,1.45],[31,-24,1.4],[27,12,1.52],[42,9,1.55],[57,10,1.57],[-55,2,1.55],[-34,26,1.55],[50,-20,1.35],[-62,-28,1.5]]};
export function roads(set){const G=new THREE.Group(),by={asph:[],dirt:[]};for(const[t,p]of ROADS)(t==='track'?by.dirt:by.asph).push([p,RW[t]]);by.asph.push([[[-9.6,-.7],[-3.2,-.05]],1.7]);
  for(const k in by){const P=[],U2=[],I=[];let o=0;for(const[p,w]of by[k]){const g=ribbon(dense(p,Math.hypot(...p[0])<80?1.6:9),w,(x,z)=>height(x,z)+.035,2);P.push(...g.attributes.position.array);const n=g.attributes.position.count;for(let i=0;i<n;i++)U2.push(g.attributes.position.getX(i),g.attributes.position.getZ(i));for(const i of g.index.array)I.push(i+o);o+=n}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2));g.setIndex(I);g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);std(g);const m=new THREE.Mesh(g,set[k==='asph'?'road':'track']);m.receiveShadow=true;m.frustumCulled=false;m.renderOrder=0;G.add(m)}return G}
export{HOUSES,LVL};
