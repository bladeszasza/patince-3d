// Berendezés korszakonként. A bútorok nagyrészt rekonstrukciók; a biztos elemek (karzat, fülke, 1776-os felirat) a church.js-ben és itt ev=0/1 jelet kapnak.
import * as THREE from 'three';
import {P,OP,HAS,LVL} from './plan.js';
import {frame} from './church.js';
import {rng,lerp} from './util.js';
const{XW,XE,ZO,XI,ZI,CEIL,GAL,GALY,AC,RI,SPR,RISE}=P;
const M4=(x,y,z,ry=0)=>new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);
export function buildInterior(era,B,cand){const lv=LVL[era],f=lv.f,s=f+lv.sanc,r=rng(12);const w=(m,t,ev,fn)=>B.with({tint:t,ev},fn);
  const candle=(x,y,z,h=.26,p=.55,rad=.014)=>{w(0,[1.12,1.05,.88],2,()=>B.cyl('plain',x,y,z,rad,rad*.9,h,8));cand.push([x,y+h+.035,z,p])};
  const stick=(x,y,z,h,m='brass',t=[.86,.62,.3])=>w(0,t,2,()=>B.lathe(m,x,z,[[.07,y],[.075,y+.015],[.03,y+.04],[.016,y+.07],[.026,y+h*.45],[.014,y+h*.55],[.016,y+h*.86],[.042,y+h*.95],[.045,y+h]],12));
  const cloth=(x0,x1,z0,z1,y,drop,hang,lace=true)=>w(0,[1.05,1.03,.98],2,()=>{B.box('cloth',x0,y,z0,x1,y+.012,z1);
    const F=(a,b,n)=>B.surf('cloth',(u,v)=>{const k=Math.sin(u*n)*.014*v;return[a[0]+(b[0]-a[0])*u+(a[2]===b[2]?0:-k)*1,y+.01-v*drop,a[2]+(b[2]-a[2])*u+(a[0]===b[0]?0:0)+0]},24,4,{uv:[1,drop],flip:false});
    if(hang){F([x0-.004,0,z0],[x0-.004,0,z1],30);F([x0,0,z1+.004],[x1,0,z1+.004],14);F([x1,0,z0-.004],[x0,0,z0-.004],14)}
    if(lace){const L=(z1-z0)/.5;B.quad('lace',[x0-.008,y-drop*.0-.11,z0],[x0-.008,y-.11,z1],[x0-.008,y+.012,z1],[x0-.008,y+.012,z0],[[0,0],[L,0],[L,1],[0,1]],[-1,0,0])}});
  const book=(x,y,z,ry,sc=1)=>B.with({M:M4(x,y,z,ry)},()=>{w(0,[.42,.16,.12],2,()=>B.box('plain',-.15*sc,0,-.11*sc,.15*sc,.02,.11*sc));w(0,[1.08,1,.84],2,()=>{for(const q of[-1,1])B.surf('plain',(u,v)=>[q*u*.14*sc,.022+.03*Math.sin(Math.min(1,u*1.5)*Math.PI*.5)*(1-u*.45),lerp(-.1,.1,v)*sc],8,2,{flip:q>0})})});
  const cross=(x,y,z,h,t,m='wood',th=.035,ev=2)=>w(0,t,ev,()=>{B.box(m,x-th/2,y,z-th/2,x+th/2,y+h,z+th/2,{bev:.004});B.box(m,x-th/2,y+h*.62,z-h*.3,x+th/2,y+h*.62+th,z+h*.3,{bev:.004,long:2})});
  const pew=(x,z0,z1,t)=>w(0,t,2,()=>{B.box('wood',x-.02,f+.42,z0,x+.33,f+.46,z1,{bev:.008});B.beam('wood',[x+.0,f+.46,(z0+z1)/2-(z1-z0)/2],[x+.0,f+.46,z1],.001);B.with({M:new THREE.Matrix4().makeRotationZ(.16).setPosition(x-.02,f+.5,0)},()=>B.box('wood',-.018,0,z0,.018,.36,z1,{bev:.006}));B.box('wood',x-.2,f+.10,z0,x-.06,f+.14,z1,{bev:.006});for(const z of[z0,z1-.045]){B.box('wood',x-.09,f,z,x+.33,f+.42,z+.045,{bev:.006});B.box('wood',x-.12,f+.42,z,x+.02,f+.94,z+.045,{bev:.012});B.lathe('wood',x-.05,z+.0225,[[0,f+.92],[.05,f+.95],[.055,f+.99],[0,f+1.03]],10)}B.col.push([x-.12,z0,x+.33,z1,f,f+.95])});
  // ablakkeretek, üvegek, ajtók
  for(const k of HAS[era]){const o=OP[k],F=frame(o);if(k==='winW'||k==='winE'||k==='winA'){const W=o.o[0],y0=o.o[1],y1=o.o[2]+(o.k==='seg'?W*.17:0),d=.2,t=era==='bar'?[.82,.76,.66]:era==='saj'?[.7,.5,.36]:[.62,.42,.3];const A=(u,y,dd=d)=>F.F(u,y,dd);
      const bar=(a,b,g)=>w(0,t,era==='bar'?2:0,()=>B.beam('wood',A(...a),A(...b),g,.05));bar([-W/2+.03,y0],[-W/2+.03,y1-(o.k==='seg'?.08:0)],.06);bar([W/2-.03,y0],[W/2-.03,y1-(o.k==='seg'?.08:0)],.06);bar([-W/2,y0+.03],[W/2,y0+.03],.06);bar([-W/2,o.o[2]-.02],[W/2,o.o[2]-.02],.05);if(k!=='winA')bar([0,y0],[0,y1-.02],.04);const n=k==='winE'?3:2;for(let i=1;i<n;i++)bar([-W/2,lerp(y0,o.o[2],i/n)],[W/2,lerp(y0,o.o[2],i/n)],.025);
      w(0,[.75,.86,.88],era==='bar'?2:0,()=>B.quad('glass',A(-W/2,y0),A(W/2,y0),A(W/2,y1),A(-W/2,y1),[[0,0],[1,0],[1,1],[0,1]]));if(k==='winA')w(0,[.26,.24,.22],0,()=>{for(let i=1;i<5;i++){const u=lerp(-W/2,W/2,i/5);B.beam('iron',A(u,y0,.05),A(u,y1-.03,.05),.018)}for(const y of[.3,.7])B.beam('iron',A(-W/2,lerp(y0,y1,y),.05),A(W/2,lerp(y0,y1,y),.05),.02)})}
    if(o.door&&era!=='rom'){const h=o.i[2]-f+(o.k==='round'?o.i[0]*.42:0),leaf=(M,W)=>B.with({M},()=>{const t=era==='r50'?[1,.84,.66]:era==='bar'?[.78,.62,.48]:[.6,.38,.26],n=Math.round(W/.16);for(let i=0;i<n;i++)w(0,t.map(v=>v*(.9+.2*r())),era==='saj'||era==='ma'?0:2,()=>B.box('wood',W*i/n+.003,f+.02,-.022,W*(i+1)/n-.003,f+h,.022,{bev:.004}));for(const y of[.32,h-.34])w(0,t.map(v=>v*.85),2,()=>B.box('wood',.02,f+y,.022,W-.02,f+y+.13,.05,{bev:.006}));w(0,[.3,.28,.26],2,()=>{for(const y of[.36,h-.30]){B.box('iron',0,f+y,-.03,W*.86,f+y+.035,-.02);for(const e of[-1,1])B.lathe('iron',W*.86,-.025,[[0,f+y+.0175+e*.03-.012],[.022,f+y+.0175+e*.03],[0,f+y+.0175+e*.03+.012]],8)}B.lathe('iron',W*.8,-.045,[[0,f+1.0],[.03,f+1.03],[0,f+1.06]],8)})});
      if(o.w==='W'){const a=o.i[0]/2;leaf(M4(XW+.8,0,o.at-a+.04,.10),a-.02);leaf(new THREE.Matrix4().makeRotationY(-.10).multiply(new THREE.Matrix4().makeScale(1,1,-1)).setPosition(XW+.8,0,o.at+a-.04),a-.02)}
      else leaf(new THREE.Matrix4().makeRotationY(Math.PI/2+1.42-Math.PI/2).setPosition(o.at+o.i[0]/2-.03,0,ZI+.04).multiply(new THREE.Matrix4().makeRotationY(0)),1.12)}}
  // lógó mécses / csillár
  const chain=(x,z,y0,y1)=>w(0,[.5,.4,.26],2,()=>B.cyl('iron',x,y0,z,.006,.006,y1-y0,5));
  const altar=(x0,x1,hz,h,m,t,ev=2)=>{w(0,t,ev,()=>{B.box(m,x0-.06,s,-hz-.06,x1+.04,s+.1,hz+.06,{bev:.015});B.box(m,x0,s+.1,-hz,x1,s+h-.12,hz,{bev:.012});B.box(m,x0-.07,s+h-.12,-hz-.08,x1+.05,s+h,hz+.08,{bev:.02})});B.block(x0-.1,-hz-.1,x1+.6,hz+.1,s,s+h)};
  if(era==='r50'){const h=1.0,ax=4.42;altar(ax,ax+.6,.66,h,'lime',[1.0,.955,.86]);w(0,[.98,.9,.78],2,()=>{for(let i=0;i<3;i++){const z=-.44+i*.44;B.box('lime',ax-.012,s+.2,z-.15,ax,s+.72,z+.15,{bev:.01})}});cloth(ax-.075,ax+.655,-.76,.76,s+h,.34,true);
    cross(ax+.42,s+h+.012,0,.62,[.86,.62,.3],'brass',.026);w(0,[.9,.68,.34],2,()=>B.lathe('brass',ax+.42,0,[[.09,s+h+.012],[.095,s+h+.03],[.03,s+h+.07],[.02,s+h+.1]],14));for(const z of[-.52,.52]){stick(ax+.36,s+h+.012,z,.27);candle(ax+.36,s+h+.28,z,.24,.62)}book(ax+.16,s+h+.014,-.24,Math.PI/2+.25);
    w(0,[.92,.7,.36],2,()=>B.lathe('gold',ax+.18,.16,[[.05,s+h+.014],[.05,s+h+.024],[.014,s+h+.05],[.022,s+h+.085],[.014,s+h+.11],[.05,s+h+.14],[.058,s+h+.19],[.052,s+h+.19],[.045,s+h+.145],[0,s+h+.13]],16));
    // örökmécses a diadalívben
    chain(2.95,0,2.75,4.18);w(0,[.86,.62,.3],2,()=>B.lathe('brass',2.95,0,[[0,2.52],[.05,2.54],[.1,2.62],[.12,2.7],[.125,2.72],[.112,2.72],[.09,2.63],[0,2.58]],14));cand.push([2.95,2.76,0,.45]);
    // szenteltvíztartó: római faragványból
    w(0,[1.04,.99,.88],2,()=>{B.lathe('roman',.72,1.62,[[.17,f],[.17,f+.08],[.11,f+.14],[.105,f+.62],[.15,f+.7],[.23,f+.78],[.24,f+.92],[.19,f+.92],[.15,f+.82],[0,f+.8]],14,{smooth:false})});B.block(.5,1.42,.95,1.9,f,f+.9);
    // vasalt láda, pad a fal mentén, állványos gyertyák
    w(0,[.86,.66,.48],2,()=>{B.box('wood',.3,f,-ZI+.04,1.35,f+.5,-ZI+.5,{bev:.012});B.box('wood',.27,f+.5,-ZI+.02,1.38,f+.58,-ZI+.53,{bev:.02});for(let i=0;i<9;i++)B.box('wood',.36+i*.112,f+.12,-ZI+.5,.40+i*.112,f+.42,-ZI+.507)});w(0,[.3,.28,.26],2,()=>{for(const x of[.5,.82,1.14])B.box('iron',x,f+.01,-ZI+.495,x+.05,f+.585,-ZI+.535)});B.block(.3,-ZI,1.35,-ZI+.5,f,f+.6);
    w(0,[.95,.78,.6],2,()=>{B.box('wood',1.35,f+.4,ZI-.36,2.55,f+.46,ZI-.02,{bev:.012});for(const x of[1.45,2.4])B.box('wood',x,f,ZI-.33,x+.06,f+.4,ZI-.05,{bev:.01})});B.block(1.35,ZI-.36,2.55,ZI,f,f+.45);
    for(const z of[-1.02,1.02]){const x=3.2;w(0,[.32,.3,.27],2,()=>{for(let i=0;i<3;i++){const a=i*2.094+.5;B.beam('iron',[x+Math.cos(a)*.17,s,z+Math.sin(a)*.17],[x,s+.22,z],.022)}B.cyl('iron',x,s+.2,z,.013,.013,.95,8);B.lathe('iron',x,z,[[.02,s+1.12],[.09,s+1.15],[.09,s+1.165],[0,s+1.165]],12)});candle(x,s+1.16,z,.3,.5,.018)}
    // szőttes az oltár előtt
    w(0,[1,1,1],2,()=>{for(let i=0;i<7;i++)B.with({tint:[[.62,.16,.12],[.9,.8,.6],[.16,.24,.4],[.62,.16,.12],[.16,.24,.4],[.9,.8,.6],[.62,.16,.12]][i]},()=>B.box('cloth',3.62+i*.1,s+.002,-.5,3.72+i*.1,s+.012,.5))});
    // gyertyák a karzat mellvédjén és a falikaron
    for(const z of[-1.2,1.2])candle(GAL+.02,GALY+.85,z,.12,.35);cross(XI-.02,3.65,1.62,.0001,[1,1,1])}
  if(era==='bar'||era==='saj'){const old=era==='bar',h=1.0,ax=4.35;altar(ax,ax+.6,.74,h,'plaster',old?[.84,.78,.7]:[.96,.94,.9]);w(0,[.8,.66,.52].map(v=>old?v:v*1.1),2,()=>{for(const z of[-.5,0,.5])B.box('plaster',ax-.016,s+.2,z-.19,ax,s+.76,z+.19,{bev:.012})});w(0,[.9,.68,.34],2,()=>{for(const z of[-.5,0,.5])B.lathe('gold',ax-.02,z,[[.07,s+.42],[.07,s+.52]],10)});cloth(ax-.075,ax+.655,-.84,.84,s+h,.2,false);
    // oltárépítmény: Szent Vendel képe oszlopok között
    const bx=ax+.62,y0=s+h,g=old?[1,.76,.36]:[.92,.7,.36],wd=old?[.36,.44,.46]:[.62,.46,.34];w(0,wd,2,()=>{B.box('plain',bx,s,-.8,bx+.16,y0+.12,.8,{bev:.012});B.box('plain',bx+.02,y0+.12,-.62,bx+.14,y0+1.72,.62,{bev:.01});B.box('plain',bx-.08,y0+.12,-.8,bx+.16,y0+.2,.8,{bev:.012});B.box('plain',bx-.1,y0+1.66,-.84,bx+.16,y0+1.78,.84,{bev:.016})});
    w(0,g,2,()=>{B.box('gold',bx-.112,y0+1.78,-.86,bx+.14,y0+1.81,.86,{bev:.008});for(const z of[-.66,.66]){B.lathe('gold',bx-.02,z,[[.07,y0+.2],[.075,y0+.23],[.05,y0+.27]],14);B.lathe('gold',bx-.02,z,[[.05,y0+1.44],[.062,y0+1.5],[.056,y0+1.55],[.082,y0+1.66]],14)}
      // képkeret
      const a=.40,b=y0+.32,c=y0+1.52;for(const z of[-a-.04,a])B.box('gold',bx-.02,b-.04,z,bx+.02,c+.04,z+.04,{bev:.012});for(const y of[b-.04,c])B.box('gold',bx-.02,y,-a,bx+.02,y+.04,a,{bev:.012});
      // oromzat: napsugaras Isten szeme
      for(let i=0;i<19;i++){const t=lerp(-1.5,1.5,i/18),R=i%2?.34:.26;B.beam('gold',[bx+.03,y0+1.98+Math.cos(t)*.09,Math.sin(t)*.09],[bx+.03,y0+1.98+Math.cos(t)*R,Math.sin(t)*R],.014,.018)}B.lathe('gold',bx+.02,0,[[0,y0+1.9],[.07,y0+1.94],[.085,y0+1.98],[.07,y0+2.02],[0,y0+2.06]],14);
      for(const q of[-1,1])for(let i=0;i<22;i++){const t=i/21,R=.2*(1-t*.75),A=t*5.2;const z=q*(.5+Math.cos(A)*R*.8-.1),y=y0+1.88+Math.sin(A)*R*.7+.03;B.box('gold',bx-.01,y-.022,z-.022,bx+.04,y+.022,z+.022,{bev:.008})}});
    w(0,old?[.62,.34,.28]:[.8,.72,.62],2,()=>{for(const z of[-.66,.66])B.lathe('plain',bx-.02,z,[[.052,y0+.27],[.056,y0+.7],[.046,y0+1.44]],16)});w(0,[1,1,1],2,()=>B.quad('pic',[bx-.004,y0+.32,-.40],[bx-.004,y0+.32,.40],[bx-.004,y0+1.52,.40],[bx-.004,y0+1.52,-.40],[[0,0],[1,0],[1,1],[0,1]],[-1,0,0]));
    // tabernákulum
    w(0,g,1,()=>{B.box('gold',ax+.3,y0+.012,-.17,ax+.6,y0+.40,.17,{bev:.014});B.lathe('gold',ax+.45,0,[[.2,y0+.40],[.16,y0+.45],[.09,y0+.5],[.02,y0+.54],[0,y0+.56]],14)});w(0,[.4,.12,.1],1,()=>B.box('plain',ax+.292,y0+.07,-.11,ax+.301,y0+.33,.11));cross(ax+.294,y0+.12,0,.16,g,'gold',.014);
    for(const[z,k]of[[-.72,.36],[-.46,.3],[.46,.3],[.72,.36]]){stick(ax+.4,y0+.012,z,k,'brass',[.9,.66,.32]);candle(ax+.4,y0+k+.01,z,.26,old?.46:.3)}book(ax+.14,y0+.014,.3,Math.PI/2-.3);
    // felirat a szentélyboltozaton
    B.with({tint:[1,1,1],ev:0},()=>B.surf('med',(u,v)=>{const a=(u-.5)*1.02,b=lerp(.30,1.08,v);return[AC+Math.cos(a)*Math.cos(b)*(RI-.012),SPR+Math.sin(b)*(RISE-.012),Math.sin(a)*Math.cos(b)*(RI-.012)]},16,12,{flip:true}));
    // csillár
    {const x=.55,y=2.95;chain(x,0,y+.3,CEIL);w(0,[.92,.68,.34],2,()=>{B.lathe('brass',x,0,[[0,y-.12],[.04,y-.09],[.03,y-.05],[.09,y+.02],[.1,y+.08],[.05,y+.15],[.03,y+.24],[.045,y+.3],[0,y+.34]],16);for(let i=0;i<6;i++){const a=i*Math.PI/3+.3,c=Math.cos(a),d=Math.sin(a);let q=[x+c*.08,y+.05,d*.08];for(let k=1;k<=6;k++){const t=k/6,p=[x+c*(.08+.32*t),y+.05-Math.sin(t*Math.PI)*.1+t*t*.06,d*(.08+.32*t)];B.beam('brass',q,p,.013);q=p}B.lathe('brass',q[0],q[2],[[0,q[1]-.01],[.035,q[1]+.005],[.036,q[1]+.015],[.012,q[1]+.02],[.012,q[1]+.04]],10)}});for(let i=0;i<6;i++){const a=i*Math.PI/3+.3;w(0,[1.1,1.04,.9],2,()=>B.cyl('plain',x+Math.cos(a)*.4,y+.13,Math.sin(a)*.4,.011,.01,.1,7));cand.push([x+Math.cos(a)*.4,y+.26,Math.sin(a)*.4,i===0?1.5:0])}cand[cand.length-6][4]=[x,y+.3,0]}
    // padok
    const pt=old?[.86,.66,.48]:[.74,.5,.34];for(const x of[-.55,.35,1.25])for(const[a,b]of[[-ZI+.06,-.42],[.42,ZI-.06]])pew(x,a,b,pt);
    w(0,old?[.52,.13,.1]:[.5,.14,.13],2,()=>B.box('cloth',-2.6,f+.001,-.34,XI-.45,f+.009,.34));
    // fakarzat, rajta 2015-ben harmónium
    w(0,old?[.86,.64,.46]:[.52,.36,.26],old?2:0,()=>{const y=GALY-.08;for(const z of[-1.25,1.25])B.lathe('wood',GAL,z,[[.085,f],[.085,f+.12],[.06,f+.18],[.075,f+1.1],[.055,y-.32],[.085,y-.2],[.085,y-.12]],12);B.box('wood',GAL-.08,y-.12,-ZI,GAL+.08,y+.05,ZI,{bev:.012});for(let i=0;i<9;i++)B.box('wood',XW+.85+i*.19,y+.05,-ZI,XW+.85+(i+1)*.19-.006,y+.085,ZI);B.box('wood',GAL-.05,y+.09,-ZI,GAL+.05,y+.15,ZI,{bev:.008});B.box('wood',GAL-.06,y+.88,-ZI,GAL+.06,y+.95,ZI,{bev:.012});const n=19;for(let i=0;i<n;i++){const z=-ZI+.1+i*(2*ZI-.2)/(n-1);B.lathe('wood',GAL,z,[[.03,y+.15],[.03,y+.2],[.014,y+.26],[.034,y+.46],[.014,y+.68],[.028,y+.8],[.028,y+.88]],8)}
      for(let i=0;i<9;i++){const q=i/9;B.box('wood',lerp(-.05,GAL-.1,0)-.0,f+q*(y-f),ZI-.62,lerp(-.05,GAL-.1,0)+.0,f,ZI)}
      // lépcső az északi fal mellett
      for(let i=0;i<10;i++){const q=i/10,x=lerp(GAL+.02,XW+.95,0)-0;}
      const a=[GAL+1.05,f,-ZI+.34],b=[GAL+.06,y+.05,-ZI+.34];for(const o of[-.27,.27])B.beam('wood',[a[0],a[1]+.05,a[2]+o],[b[0],b[1]-.02,b[2]+o],.045,.2);for(let i=1;i<11;i++){const q=i/11;B.box('wood',lerp(a[0],b[0],q)-.1,lerp(a[1],b[1],q),a[2]-.27,lerp(a[0],b[0],q)+.1,lerp(a[1],b[1],q)+.03,a[2]+.27,{bev:.004})}});
    // szenteltvíztartó márványból
    w(0,[.92,.86,.82],old?2:0,()=>B.lathe('plaster',-2.32,.98,[[.13,f],[.13,f+.06],[.06,f+.12],[.055,f+.7],[.1,f+.78],[.17,f+.84],[.18,f+.93],[.15,f+.93],[.11,f+.87],[0,f+.86]],18));
    // stációk: kis képek kereszttel
    for(const sd of[-1,1])for(let i=0;i<4;i++){const x=-.7+i*.78,z=sd*(ZI-.012);if(sd>0&&(x>.45&&x<1.95)){}w(0,old?[.5,.36,.24]:[.62,.44,.28],2,()=>B.box('wood',x-.11,1.62,z-.012,x+.11,1.94,z+.012,{bev:.006}));w(0,[.86,.78,.62],2,()=>B.box('plain',x-.09,1.64,z-sd*.02-.004,x+.09,1.92,z-sd*.02+.004));w(0,[.45,.2,.14],2,()=>{B.box('plain',x-.006,1.68,z-sd*.026-.002,x+.006,1.88,z-sd*.026+.002);B.box('plain',x-.04,1.8,z-sd*.026-.002,x+.04,1.812,z-sd*.026+.002)})}
    if(!old){ // 2015: harmónium a karzaton, lourdes-i barlangok a sarkokban, virágok
      w(0,[.36,.24,.17],0,()=>{const y=GALY+.01;B.box('wood',-2.45,y,-.55,-2.0,y+.82,.55,{bev:.012});B.box('wood',-2.0,y+.6,-.52,-1.8,y+.66,.52,{bev:.008});B.box('wood',-2.5,y+.82,-.6,-1.95,y+.87,.6,{bev:.01})});w(0,[1,.98,.92],0,()=>B.box('plain',-1.99,GALY+.67,-.46,-1.83,GALY+.685,.46));
      for(const sd of[-1,1]){const x=XI-.18,z=sd*1.62;w(0,[.66,.62,.56],0,()=>{for(let i=0;i<30;i++){const a=i/30*Math.PI,q=.24+.05*r();B.box('rubble',x-.1-.1*r(),f+.95+Math.sin(a)*q*1.6-.06,z+Math.cos(a)*q-.05,x+.1,f+.95+Math.sin(a)*q*1.6+.07,z+Math.cos(a)*q+.06,{bev:.02})}B.box('rubble',x-.2,f+.7,z-.27,x+.14,f+.95,z+.27,{bev:.03})});w(0,[1.05,1.04,1.02],0,()=>B.lathe('plain',x-.03,z,[[.055,f+.95],[.05,f+1.1],[.036,f+1.2],[.03,f+1.24],[.014,f+1.26],[.024,f+1.29],[.022,f+1.32],[0,f+1.345]],10));w(0,[.3,.46,.72],0,()=>B.lathe('plain',x-.03,z,[[.042,f+1.13],[.041,f+1.145]],10))}
      for(const z of[-1.0,1.0]){const x=3.25;w(0,[.9,.9,.92],2,()=>B.lathe('plaster',x,z,[[.09,s],[.13,s+.2],[.1,s+.36],[.12,s+.4],[0,s+.38]],14));for(let i=0;i<26;i++){const a=r()*6.28,R=r()*.17,y=s+.5+r()*.26;w(0,[[.95,.92,.86],[.86,.3,.3],[.95,.78,.3],[.36,.48,.24],[.4,.52,.28]][i%5],2,()=>B.box('plain',x+Math.cos(a)*R-.03,y-.03,z+Math.sin(a)*R-.03,x+Math.cos(a)*R+.03,y+.03,z+Math.sin(a)*R+.03,{bev:.012}))}}}}
  if(era==='ma'){ // félbemaradt felújítás
    const t=[.98,.84,.66];w(0,t,2,()=>{for(const x of[.6,2.05])for(const z of[-1.7,-.85])B.beam('wood',[x,f,z],[x,3.1,z],.07);for(const x of[.6,2.05])for(const y of[1.45,2.9])B.beam('wood',[x,f+y,-1.78],[x,f+y,-.75],.06);for(let i=0;i<4;i++)B.box('wood',.35,f+2.93,-1.72+i*.25,2.3,f+2.965,-1.72+i*.25+.23,{bev:.004})});
    w(0,[.7,.68,.64],2,()=>{B.lathe('iron',-.3,-1.35,[[.11,f+.05],[.14,f+.33],[.135,f+.33],[.105,f+.07],[0,f+.07]],16);B.lathe('iron',.1,-1.5,[[.11,f+.03],[.14,f+.31],[.135,f+.31],[.105,f+.05],[0,f+.05]],16)});w(0,[.93,.9,.84],2,()=>{for(let i=0;i<5;i++)B.box('cloth',-2.35+(i%2)*.06,f+.03+i*.11,-1.7,-1.75+(i%2)*.06,f+.13+i*.11,-1.3,{bev:.03})});
    // reflektor állványon, vödör, mérőléc
    {const x=2.1,z=1.35;w(0,[.85,.6,.12],2,()=>{for(let i=0;i<3;i++){const a=i*2.094;B.beam('iron',[x+Math.cos(a)*.35,f,z+Math.sin(a)*.35],[x,f+1.0,z],.022)}B.cyl('iron',x,f+.95,z,.014,.014,.62,8);B.box('iron',x-.05,f+1.5,z-.13,x+.03,f+1.72,z+.13,{bev:.01})});w(0,[1.6,1.5,1.2],2,()=>B.box('plain',x-.058,f+1.52,z-.11,x-.05,f+1.70,z+.11));cand.push([x-.35,f+1.62,z-.2,1.5,[x-.5,f+1.6,z-.3],1])}
    w(0,[1,1,1],2,()=>{for(let i=0;i<5;i++)w(0,i%2?[.95,.95,.95]:[.75,.12,.1],2,()=>B.box('plain',-.62,f+.02+i*.2,1.78,-.58,f+.22+i*.2,1.82))});
    // 1776-os felirat a boltozaton: ma is megvan
    B.with({tint:[.98,.95,.9],ev:0},()=>B.surf('med',(u,v)=>{const a=(u-.5)*1.02,b=lerp(.30,1.08,v);return[AC+Math.cos(a)*Math.cos(b)*(RI-.012),SPR+Math.sin(b)*(RISE-.012),Math.sin(a)*Math.cos(b)*(RI-.012)]},16,12,{flip:true}));
    // a karzatpillér feltárt, nyolcszögű lábazata
    w(0,[.98,.9,.78],1,()=>{B.box('roman',GAL-.27,f-.2,-.27,GAL+.27,f-.03,.27,{bev:.03});B.lathe('roman',GAL,0,[[.255,f-.03],[.25,f+.02],[.205,f+.075],[.215,f+.11],[.19,f+.16],[0,f+.15]],8,{a0:Math.PI/8,a1:Math.PI*2+Math.PI/8,flat:true,smooth:false})})}
}
