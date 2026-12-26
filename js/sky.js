// Égbolt és napszak: a Nap valódi pályán jár (47,74° É), azon a napon, amikor a templom tengelyében kel fel (április 21. és augusztus 19. körül).
import * as THREE from 'three';
import {U} from './materials.js';
import {SITE} from './site.js';
import {clamp,lerp,smooth} from './util.js';
const C=h=>new THREE.Color(h);
export const SKY={zen:U.uZen,hor:U.uHor,sunC:U.uSunC,sunD:U.uSunD,glow:U.uGlow,cloud:{value:C(0)},cloudD:{value:C(0)},stars:{value:0}};
export const SKYFN=`uniform vec3 zen,hor,sunC,sunD;uniform float glow;
vec3 skyc(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,zen,1.-pow(1.-h,3.2));float s=max(dot(d,sunD),0.);c+=sunC*(pow(s,7.)*.16*glow+pow(s,48.)*.22);c=mix(c,hor*1.06+sunC*.1*glow*pow(s,3.),pow(1.-h,14.)*.75);return c;}`;
// kulcsképek a napmagasság (fok) szerint
const KEY=[
 {a:-18,zen:C('#060c1c'),hor:C('#121d30'),sun:C('#000000'),hs:C('#3a4f7a'),hg:C('#15151a'),hi:.6,glow:0,cl:C('#1b2740'),cd:C('#0b1120')},
 {a:-7,zen:C('#16254a'),hor:C('#6a5064'),sun:C('#5a2a18'),hs:C('#586a9a'),hg:C('#2c2622'),hi:.8,glow:.9,cl:C('#8a5c64'),cd:C('#2a2f48')},
 {a:0,zen:C('#3a5c94'),hor:C('#eda872'),sun:C('#ff7a3a'),hs:C('#9aa4c0'),hg:C('#5c4a38'),hi:1.15,glow:1.6,cl:C('#ffbd90'),cd:C('#7f7086')},
 {a:9,zen:C('#4076b8'),hor:C('#f0cfa6'),sun:C('#ffb56e'),hs:C('#b8c6dc'),hg:C('#7e6c50'),hi:1.5,glow:1.15,cl:C('#ffe6c6'),cd:C('#aca6ae')},
 {a:26,zen:C('#3273bc'),hor:C('#c3d6e4'),sun:C('#ffdfb0'),hs:C('#c6d8ec'),hg:C('#877a5c'),hi:1.65,glow:.6,cl:C('#fffaf0'),cd:C('#b6bec8')},
 {a:62,zen:C('#2c69b4'),hor:C('#bad2e3'),sun:C('#fff2da'),hs:C('#cfdff0'),hg:C('#8d8264'),hi:1.75,glow:.38,cl:C('#ffffff'),cd:C('#bcc5d0')}];
const RC=Math.cos(SITE.rot*Math.PI/180),RS=Math.sin(SITE.rot*Math.PI/180),MOON=new THREE.Vector3(.36,.60,.71).normalize();
export function sunDir(h){const p=47.74*Math.PI/180,d=12*Math.PI/180,H=(h-12)*15*Math.PI/180,sa=Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(H),al=Math.asin(sa);
  const e=-Math.cos(d)*Math.sin(H),s=Math.cos(d)*Math.cos(H)*Math.sin(p)-Math.sin(d)*Math.cos(p);return{alt:al*180/Math.PI,v:new THREE.Vector3(e*RC-s*RS,sa,e*RS+s*RC).normalize()}}
export class Sky{constructor(scene,shadow){this.dome=new THREE.Mesh(new THREE.SphereGeometry(4200,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...SKY,uTime:U.uTime,tN:U.uNoise,moonD:{value:MOON}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
    fragmentShader:`${SKYFN}uniform vec3 cloud,cloudD,moonD;uniform float uTime,stars;uniform sampler2D tN;varying vec3 d;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
    void main(){vec3 D=normalize(d);vec3 c=skyc(D);float s=max(dot(D,sunD),0.);
      if(stars>.01&&D.y>0.){vec2 g=vec2(atan(D.z,D.x)*110.,D.y*150.);vec2 i=floor(g);float h=hs(i);vec2 f=fract(g)-.5;c+=stars*step(.982,h)*smoothstep(.22,.0,length(f))*(.35+.65*fract(h*91.))*(.75+.25*sin(uTime*2.+h*400.))*smoothstep(0.,.25,D.y);float m=dot(D,moonD);c+=stars*(vec3(.95,.97,1.)*smoothstep(.99955,.9997,m)*(.8+.25*texture2D(tN,D.xz*9.).r)+vec3(.12,.16,.24)*pow(max(m,0.),60.));}
      c+=sunC*smoothstep(.99985,.99992,s)*6.;
      if(D.y>.015){vec2 q=D.xz/(D.y+.12);float t=uTime*.0016;float a=texture2D(tN,q*.085+vec2(t,t*.3)).r,b=texture2D(tN,q*.24+vec2(t*1.8,.2)).g,e=texture2D(tN,q*.71+vec2(t*2.4,.6)).g;float n=a*.58+b*.28+e*.14;float k=smoothstep(.47,.68,n)*smoothstep(.012,.12,D.y);
        float n2=texture2D(tN,(q+sunD.xz*.35)*.085+vec2(t,t*.3)).r;float lit=clamp(.62+(a-n2)*2.2+pow(s,6.)*.5,0.,1.);c=mix(c,mix(cloudD,cloud,lit),k*.84);}
      if(D.y<0.)c=mix(c,hor*.82,smoothstep(0.,-.12,D.y));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));this.dome.frustumCulled=false;this.dome.renderOrder=-1;scene.add(this.dome);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;const S=this.sun.shadow;S.mapSize.set(shadow,shadow);S.radius=1.4;scene.add(this.sun,this.sun.target);
    this.hemi=new THREE.HemisphereLight('#fff','#887',1.5);scene.add(this.hemi);this.range(24)}
  // az árnyéktérkép szélessége: kint tágabb, bent szűk és éles
  range(r){if(this.r===r)return false;this.r=r;const S=this.sun.shadow,c=S.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=20;c.far=140;c.updateProjectionMatrix();S.bias=-.0002-r*.000008;S.normalBias=.008+r*.0007;return true}
  set(h){const{alt,v}=sunDir(h);let i=0;while(i<KEY.length-2&&alt>KEY[i+1].a)i++;const a=KEY[i],b=KEY[i+1],t=clamp((alt-a.a)/(b.a-a.a)),m=(k,o)=>o.copy(a[k]).lerp(b[k],t);
    m('zen',SKY.zen.value);m('hor',SKY.hor.value);m('sun',SKY.sunC.value);m('cl',SKY.cloud.value);m('cd',SKY.cloudD.value);SKY.glow.value=lerp(a.glow,b.glow,t);SKY.stars.value=smooth(-3,-11,alt);SKY.sunD.value.copy(v);
    const night=smooth(3,-7,alt);U.uNight.value=night;this.night=night;const day=alt>-2.5;const d=day?v.clone():MOON.clone();if(day&&d.y<.012)d.y=.012;d.normalize();
    this.sun.position.copy(d).multiplyScalar(80);this.sun.target.position.set(0,2,0);this.sun.target.updateMatrixWorld();
    if(day){this.sun.color.copy(SKY.sunC.value).lerp(C('#ffffff'),.2);this.sun.intensity=lerp(0,4.4,smooth(-1.6,13,alt))}else{this.sun.color.set('#8fa9d8');this.sun.intensity=.6*smooth(-2.5,-8,alt)}
    m('hs',this.hemi.color);m('hg',this.hemi.groundColor);const hi=this.hemi.intensity=lerp(a.hi,b.hi,t);U.uHemS.value.copy(this.hemi.color).multiplyScalar(hi);U.uHemG.value.copy(this.hemi.groundColor).multiplyScalar(hi);U.uSunE.value.copy(this.sun.color).multiplyScalar(this.sun.intensity);
    this.dir=d;this.alt=alt;this.sun.updateMatrixWorld();return alt}}
