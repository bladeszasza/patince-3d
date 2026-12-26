// Közös anyagrendszer. Minden felület ugyanazt a fénymodellt kapja: kint a Nap és az égbolt világít,
// bent az ablakok, a padlóra eső napfoltok és a gyertyák (elemzéssel számolt szórt fény, nem előre sütött térkép).
import * as THREE from 'three';
const v4=n=>Array.from({length:n},()=>new THREE.Vector4(0,-99,0,0)),v3=n=>Array.from({length:n},()=>new THREE.Vector3(0,1,0));
export const NW=6,NC=8;
export const U={uTime:{value:0},uNoise:{value:null},uRub:{value:null},uEv:{value:0},uNight:{value:0},uFog:{value:.0009},uHor:{value:new THREE.Color(0)},uZen:{value:new THREE.Color(0)},
  uSunD:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color(0)},uSunE:{value:new THREE.Color(0)},uHemS:{value:new THREE.Color(0)},uHemG:{value:new THREE.Color(0)},uGlow:{value:0},
  uCut:{value:99},uDig:{value:0},uLid:{value:0},uCeil:{value:4.3},uFlo:{value:.1},uGal:{value:0},uStand:{value:1},uLow:{value:0},
  uWinP:{value:v4(NW)},uWinN:{value:v3(NW)},uSky:{value:new THREE.Color(0)},uPatP:{value:v4(NW)},uPatN:{value:v3(NW)},uPatC:{value:new THREE.Color(0)},uInB:{value:new THREE.Color(0)},
  uCan:{value:v4(NC)},uTor:{value:v4(3)}};
export const newSet=()=>({uBuild:{value:new THREE.Vector2(1.2,8)},uGone:{value:-9},uCome:{value:99}});
const EVC=['#2f6fa8','#d9982b','#cfc8bb'].map(c=>{const k=new THREE.Color(c);return`vec3(${k.r.toFixed(3)},${k.g.toFixed(3)},${k.b.toFixed(3)})`});
// a templom belső terének távolságfüggvénye (hajó + apszis), a kulcs: 0 a belső falsík, 0,85 a külső
export const SD=`float sdIn(vec3 p){vec2 d=abs(p.xz)-vec2(2.7,1.9);float n=length(max(d,0.))+min(max(d.x,d.y),0.);vec2 q=vec2(max(p.x-3.93,0.),p.z);return min(n,max(length(q)-1.4,2.6-p.x));}`;
const LIGHT=`${SD}
uniform vec4 uWinP[${NW}],uPatP[${NW}],uCan[${NC}],uTor[3];uniform vec3 uWinN[${NW}],uPatN[${NW}];uniform vec3 uSky,uPatC,uInB,uHemS,uHemG,uSunE,uZen;uniform float uLid,uCeil,uFlo,uGal,uStand;
float kIn(vec3 p,vec3 n,float sd){float k=1.-smoothstep(.06,.62,sd);k*=1.-step(uCeil+.05,p.y)*smoothstep(-.02,.12,n.y);return k*uStand;}
float aoIn(vec3 p,vec3 n){vec3 a=abs(n);float o=1.;if(p.x<2.7){o*=1.-.40*exp(-max(1.9-abs(p.z),0.)/.26)*(1.-a.z);o*=1.-.40*exp(-max(p.x+2.7,0.)/.26)*(1.-a.x);o*=1.-.30*exp(-max(2.7-p.x,0.)/.26)*(1.-a.x)*max(step(1.35,abs(p.z)),step(3.9,p.y));}
  else{vec2 q=vec2(max(p.x-3.93,0.),p.z);float r=max(1.4-length(q),0.);o*=1.-.34*exp(-r/.3)*step(.5,a.y);}
  o*=1.-.46*exp(-max(p.y-uFlo,0.)/.24)*(1.-a.y);o*=1.-.36*exp(-max(uCeil-p.y,0.)/.26)*(1.-a.y);
  o*=1.-uGal*.42*(1.-smoothstep(-1.25,-.65,p.x))*(1.-step(2.4,p.y));return o;}
vec3 eIn(vec3 p,vec3 n){vec3 e=uInB;
  for(int i=0;i<${NW};i++){vec4 w=uWinP[i];if(w.w>0.){vec3 L=w.xyz-p;float d2=dot(L,L);L/=sqrt(d2+1e-4);float c=max(0.,dot(n,L)*.88+.12)*max(0.,-dot(uWinN[i],L)*.94+.06);e+=uSky*(w.w*c/(d2+w.w*.6+.05));}
    vec4 q=uPatP[i];if(q.w>0.){vec3 L=q.xyz+uPatN[i]*.12-p;float d2=dot(L,L);L/=sqrt(d2+1e-4);float c=max(0.,dot(n,L)*.86+.14)*max(0.,-dot(uPatN[i],L)*.9+.1);e+=uPatC*(q.w*c/(d2+.22));}}
  for(int i=0;i<${NC};i++){vec4 q=uCan[i];if(q.w>0.){vec3 L=q.xyz-p;float d2=dot(L,L);L/=sqrt(d2+1e-4);e+=vec3(1.,.56,.24)*(q.w*max(0.,dot(n,L)*.82+.18)/(d2+.06));}}
  return e;}
vec3 envc(vec3 R,vec3 p,float k){vec3 o=mix(uHemG*.35,uHor*1.1,smoothstep(-.15,.2,R.y));o=mix(o,uZen*1.2,smoothstep(.2,1.,R.y));o+=uSunC*pow(max(dot(R,uSunD),0.),90.)*3.;vec3 e=uInB*.9;
  if(k>.01){for(int i=0;i<${NW};i++){if(uWinP[i].w>0.)e+=uSky*1.4*pow(max(dot(R,normalize(uWinP[i].xyz-p)),0.),26.);if(uPatP[i].w>0.)e+=uPatC*uPatP[i].w*.8*pow(max(dot(R,normalize(uPatP[i].xyz-p)),0.),14.);}for(int i=0;i<${NC};i++)if(uCan[i].w>0.)e+=vec3(1.,.6,.28)*uCan[i].w*1.6*pow(max(dot(R,normalize(uCan[i].xyz-p)),0.),60.);e+=uHemS*.5*uLid*max(R.y,0.);}
  return mix(o,e,k);}`;
const BUILD_V=`{float bt=uBuild.x>=1.12?1.:clamp((uBuild.x-aC.w)*uBuild.y,0.,1.);vBt=bt;if(uBuild.x<1.12&&distance(aC.xyz,position)<1e-4)vBt=10.+uBuild.x-aC.w-.07;else if(bt<1.){float e_=1.-bt;e_=e_*e_;transformed=mix(aC.xyz,transformed,smoothstep(0.,.4,bt));transformed.y+=e_*.9;}}`;
// nagy, összefüggő felület (nincs saját középpontja): nem repül, hanem a kősorokkal együtt, vízszintes éllel nő
const DISC=`if(vBt>5.){if(vBt-10.<texture2D(uNoise,vWp.xz*.9+vWp.y*.63).g*.02)discard;}else if(vBt<=0.)discard;
  if(uGone>-8.){float gh=vWp.y+(texture2D(uNoise,vWp.xz*.21+vWp.y*.13).r-.5)*2.6;if(gh<uGone)discard;}
  if(uCome<90.){float gh=vWp.y+(texture2D(uNoise,vWp.xz*.21+vWp.y*.13).r-.5)*2.6;if(gh>uCome)discard;}`;
const CUT='if(vWp.z>uCut&&vWp.y>(sdIn(vWp)>.03?.1:uFlo-.06)&&abs(vWp.x)<7.6&&vWp.z<9.)discard;';
export function patch(m,{set=null,cut=false,cap=false,metal=0,vert='',vpars='',frag='',fpars='',post='',key='',leaf=false,sway=''}={}){
  const S=set||patch.set||(patch.none||={uBuild:{value:new THREE.Vector2(1.2,8)},uGone:{value:-9},uCome:{value:99}});m.userData.set=S;m.userData.opt={cut,vert,vpars,sway,key};
  if(cap)m.side=THREE.DoubleSide;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,S,m.userData.u||{});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
      attribute float aEv;attribute vec4 aC;uniform vec2 uBuild;uniform float uTime;varying float vEv,vBt;varying vec3 vWp,vWn;${vpars}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\n vEv=aEv;${BUILD_V}${vert}`)
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wp_=vec4(transformed,1.);vec3 wn_=normal;
      #ifdef USE_INSTANCING
      wp_=instanceMatrix*wp_;wn_=mat3(instanceMatrix)*wn_;
      #endif
      vWp=(modelMatrix*wp_).xyz;vWn=mat3(modelMatrix)*wn_;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
      varying float vEv,vBt;varying vec3 vWp,vWn;uniform vec2 uBuild;uniform float uTime,uEv,uNight,uCut,uDig,uGone,uCome;uniform sampler2D uNoise,uRub;uniform vec3 uSunD,uSunC,uHor;uniform float uGlow,uFog;${LIGHT}${fpars}`)
      .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      ${DISC}${cut?CUT:''}
      vec3 Nw=normalize(vWn);${cap?'bool isCap=!gl_FrontFacing;if(isCap&&uCut>90.&&uBuild.x>=1.12)discard;':''}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
      float sd_=sdIn(vWp);
      ${frag}
      {float l=dot(diffuseColor.rgb,vec3(.35,.5,.15));vec3 ec=vEv<.5?${EVC[0]}:vEv<1.5?${EVC[1]}:${EVC[2]};if(vEv<2.5)diffuseColor.rgb=mix(diffuseColor.rgb,ec*(.3+l*1.3),uEv*.84);}`)
      .replace('#include <lights_fragment_end>',`
      {${leaf?'vec3 n_=vec3(0.,1.,0.);':`vec3 n_=normalize((vec4(normal,0.)*viewMatrix).xyz);`}
        float k_=kIn(vWp,n_,sd_);vec3 e_=vec3(0.);if(k_>.003){e_=eIn(vWp,n_)*aoIn(vWp,n_);float dp=max(5.-vWp.y,0.);e_+=mix(uHemG*.5,uHemS,n_.y*.4+.6)*uLid*(1.1/(1.+dp*.22))*mix(1.,aoIn(vWp,n_),.6);}
        float xo=1.;if(uStand>.5){float w=max(sd_-.85,0.);xo*=1.-.5*exp(-w/.42)*(1.-smoothstep(.0,1.3,vWp.y+.3))*mix(.75,1.,max(n_.y,0.));if(uLid<.9&&vWp.y<4.95)xo*=1.-.42*exp(-max(4.9-vWp.y,0.)/.3)*exp(-w/.25)*(1.-abs(n_.y));}
        irradiance=mix(irradiance*xo,e_,k_);
        for(int i=0;i<3;i++){vec4 q=uTor[i];if(q.w>0.){vec3 L=q.xyz-vWp;float d2=dot(L,L);irradiance+=vec3(1.,.5,.18)*q.w*(1.-k_)*max(0.,dot(n_,L/sqrt(d2))*.8+.2)/(d2+.3);}}
        ${metal?`vec3 V_=normalize(cameraPosition-vWp),R_=reflect(-V_,n_);totalEmissiveRadiance+=diffuseColor.rgb*envc(R_,vWp,k_)*${metal.toFixed(2)};material.diffuseColor*=${(1-metal*.6).toFixed(2)};`:''}}
      #include <lights_fragment_end>`)
      .replace('#include <opaque_fragment>',`
      ${cap?`if(isCap){vec3 rd=vWp-cameraPosition;float t_=(uCut-cameraPosition.z)/rd.z;vec3 P=cameraPosition+rd*t_;if(P.y>uFlo-.4&&P.y<8.2){vec3 a=texture2D(uRub,P.xy*vec2(.4545)).rgb*(.66+.4*texture2D(uNoise,P.xy*.2).r);outgoingLight=a*(uHemS*.52+uHemG*.2+uSunE*max(uSunD.z,0.)*.75)*.3183;if(uEv>.01)outgoingLight=mix(outgoingLight,outgoingLight*vec3(.62,.8,1.12),uEv);}else outgoingLight*=.4;}`:''}
      ${post}
      #include <opaque_fragment>
      {vec3 fv=vWp-cameraPosition;float fd=length(fv);float fs=pow(max(dot(fv/fd,uSunD),0.),5.);float ff=1.-exp(-uFog*uFog*fd*fd);ff=max(ff,(1.-exp(-fd*.0006))*.6);gl_FragColor.rgb=mix(gl_FragColor.rgb,uHor*1.04+uSunC*fs*.2*uGlow,ff);
      float eg=uGone>-8.?vWp.y+(texture2D(uNoise,vWp.xz*.21+vWp.y*.13).r-.5)*2.6-uGone:uCome<90.?uCome-vWp.y-(texture2D(uNoise,vWp.xz*.21+vWp.y*.13).r-.5)*2.6:9.;gl_FragColor.rgb+=vec3(1.,.72,.36)*(1.-smoothstep(0.,.22,eg))*.9;}`)
      .replace('#include <fog_fragment>','');
        if(leaf)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);')};
  m.customProgramCacheKey=()=>'p'+key+cut+cap+metal+leaf+(sway?1:0);return m}
// árnyékvető anyag: ugyanazok a kivágások, hogy a felemelt tető és a metszet valódi fényt engedjen be
export function depthMat(set,{cut=false,vert='',vpars='',map=null,alphaTest=0,key='',extra=''}={}){const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide,map,alphaTest});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,set);s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nattribute vec4 aC;uniform vec2 uBuild;uniform float uTime;varying float vBt;varying vec3 vWp;${vpars}`).replace('#include <begin_vertex>',`#include <begin_vertex>\n${BUILD_V}${vert}`)
    .replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wp_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp_=instanceMatrix*wp_;\n#endif\nvWp=(modelMatrix*wp_).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying float vBt;varying vec3 vWp;uniform sampler2D uNoise;uniform float uGone,uCome,uCut,uFlo,uDig;${SD}`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\n${DISC}${cut?CUT:''}${extra}`)};
  m.customProgramCacheKey=()=>'d'+key+cut+(map?1:0);return m}
export function makeSet(T,set){
  const L=(o,p={})=>patch(new THREE.MeshLambertMaterial({vertexColors:true,...o}),{set,...p}),ns=v=>new THREE.Vector2(v,v),C={cut:true};
  // átázás és por a falak tövében, lefolyások az eresz alatt
  const wear=`{float n=texture2D(uNoise,vec2(dot(vWp.xz,vec2(.31,.27)),vWp.y*.05)).g,m=texture2D(uNoise,vWp.xz*.35+vWp.y*.31).r;float o=step(.7,sd_);diffuseColor.rgb*=mix(1.,.86+.24*m,.8);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.68,.58),o*(1.-smoothstep(.05,.9+n*.7,vWp.y+.25))*.6);diffuseColor.rgb*=1.-o*.16*smoothstep(.55,.8,n)*smoothstep(1.,4.6,vWp.y);}`;
  // a sima anyagok színe a szemmel látott (sRGB) értékkel van megadva
  const SQ='diffuseColor.rgb=pow(max(diffuseColor.rgb,0.),vec3(2.1));';
  // padló: a „padló alatt” nézetben foltokban eltűnik
  const fl=`if(uDig>.001&&vWp.x>-2.75&&sd_<.12){float q=texture2D(uNoise,vWp.xz*.23+.13).r*.72+texture2D(uNoise,vWp.xz*1.1).g*.28;if(q<uDig*1.25-.12)discard;}`;
  return{set,
    fstone:L({...T.stone,normalScale:ns(.45)},{frag:fl,key:'fs'}),fbrick:L({...T.clay,normalScale:ns(.8)},{frag:`diffuseColor.rgb*=vec3(.74,.42,.30);`+fl,key:'fb'}),fearth:L({map:T.dirt.map},{frag:fl,key:'fe'}),fwood:L({...T.wood,normalScale:ns(.8)},{frag:fl,key:'fw'}),
    sheet:L({side:THREE.DoubleSide},{...C,metal:.18,key:'sh',frag:SQ}),
    pic:L({map:T.wendel},{...C,key:'pc'}),med:L({map:T.medal,transparent:true,alphaTest:.05,depthWrite:false},{...C,key:'md'}),lace:L({map:T.lace,alphaTest:.4,side:THREE.DoubleSide},{...C,key:'lc'}),
    stone:L({...T.stone,normalScale:ns(.9)},{...C,cap:true,key:'st',frag:wear}),
    stone2:L({...T.stone,normalScale:ns(.9)},{key:'s2',frag:wear}),
    roman:L({...T.roman,normalScale:ns(1.1)},{cap:false,key:'ro',frag:wear}),
    rubble:L({...T.rubble,normalScale:ns(1.1)},{...C,cap:true,key:'ru',frag:wear}),
    core:L({...T.rubble,normalScale:ns(1.1)},{key:'co'}),
    brick:L({...T.brick,normalScale:ns(1)},{...C,cap:true,key:'br'}),
    plaster:L({...T.plaster,normalScale:ns(.8)},{...C,cap:true,key:'pl',frag:wear}),
    // meszelt kő: a kváderek rajza átüt a mészrétegen
    lime:L({...T.stone,normalScale:ns(.45)},{...C,cap:true,key:'li',frag:`{float n=texture2D(uNoise,vWp.xy*.5+vWp.z*.41).r,m=texture2D(uNoise,vWp.zy*1.3+vWp.x*.7).g;float k=smoothstep(.02,.34,n*.6+m*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.815,.73)*(.90+.14*m)*vColor.rgb/max(max(vColor.r,vColor.g),.2),k*.88);}`}),
    wood:L({...T.wood,normalScale:ns(.8),side:THREE.DoubleSide},{...C,key:'wo'}),
    wood2:L({...T.wood,normalScale:ns(.8),side:THREE.DoubleSide},{key:'w2'}),
    clay:L({...T.clay,normalScale:ns(.7),side:THREE.DoubleSide},{...C,key:'cl'}),
    thatch:L({...T.thatch,normalScale:ns(1),side:THREE.DoubleSide},{key:'th'}),
    cloth:L({...T.cloth,normalScale:ns(.4),side:THREE.DoubleSide},{...C,key:'ct'}),
    render:L({...T.plaster,normalScale:ns(.8)},{key:'re'}),
    plain:L({side:THREE.DoubleSide},{...C,key:'pn',frag:SQ}),plain2:L({side:THREE.DoubleSide},{key:'p2',frag:SQ}),
    earth:L({map:T.dirt.map},{key:'ea'}),
    road:patch(new THREE.MeshLambertMaterial({map:T.asph.map,color:'#b9b6ae',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),{set,key:'rd',frag:'diffuseColor.rgb*=.8+.4*texture2D(uNoise,vWp.xz*.07).r;'}),track:patch(new THREE.MeshLambertMaterial({map:T.dirt.map,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),{set,key:'rt'}),
    pane:L({},{metal:.5,key:'pa',frag:SQ}),
    iron:L({},{...C,metal:.35,key:'ir',frag:SQ}),gold:L({side:THREE.DoubleSide},{...C,metal:.95,key:'go',frag:SQ}),brass:L({},{...C,metal:.8,key:'bs',frag:SQ}),
    glass:L({transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide},{...C,metal:.55,key:'gl'}),
    dMat:depthMat(set,C),dMat2:depthMat(set,{})}}
