// A templom teste korszakonként: kváderfalak, nyílások, karzat, mennyezet, fedélszék, héjazat.
import * as THREE from 'three';
import {P,OP,HAS,LVL} from './plan.js';
import {line,apse,wall,piece,poly,shape,reveal,courses,voussoirs,ring} from './wall.js';
import {rng,lerp,clamp,smooth,noise2} from './util.js';
const{XW,XE,ZO,XI,ZI,EAVE,EA,AC,RO,RI,ST,SPR,RISE,CEIL,GAL,GALY,FOUND,RIDGE,PITCH}=P;
// ---- nyílás helyi rendszere: F(du,y,mélység) -> [x,y,z]
export function frame(o){if(o.w==='S')return{F:(u,y,d)=>[o.at+u,y,ZO-d],n:[0,0,1],t:ZO-ZI,so:o.at-XW,si:XI-o.at,c:[o.at,ZO]};if(o.w==='W')return{F:(u,y,d)=>[XW+d,y,o.at+u],n:[-1,0,0],t:.85,so:o.at+ZO,si:ZI-o.at,c:[XW,o.at]};
  return{F:(u,y,d)=>{const R=RO-d,a=o.at-u/R;return[AC+R*Math.cos(a),y,R*Math.sin(a)]},n:[Math.cos(o.at),0,Math.sin(o.at)],t:RO-RI,so:ST+RO*(Math.PI/2-o.at),si:ST+RI*(o.at+Math.PI/2),c:[AC+RO*Math.cos(o.at),RO*Math.sin(o.at)]}}
const outer=(o,g=0)=>shape(o.o[0]+2*g,o.o[1]-g*(o.door?0:1),o.o[2]+(o.k==='flat'?g:0),o.k,10),inner=o=>shape(o.i[0],o.i[1],o.i[2],o.k,10);
const toS=(pts,s)=>pts.map(p=>[s+p[0],p[1]]),toI=(pts,s)=>pts.map(p=>[s-p[0],p[1]]).reverse();
// kivágások egy falhoz
const opsO=(L,w,g=.0)=>L.filter(o=>o.w===w).map(o=>toS(outer(o,g),frame(o).so)),opsI=(L,w)=>L.filter(o=>o.w===w).map(o=>toI(inner(o),frame(o).si));
export const NICHE={w:'A',at:-.98,p:shape(.46,.86,1.24,'round',8)};
// ablakok a belső fényhez: hely, befelé mutató normál, terület
export function windows(era){return HAS[era].map(k=>OP[k]).map(o=>{const f=frame(o),h=o.o[2]-Math.max(o.o[1],LVL[era].f),y=Math.max(o.o[1],LVL[era].f)+h/2,p=f.F(0,y,f.t),q=f.F(0,y,f.t*.35);const a=o.o[0]*(h+o.o[0]*.35);return{p,q,n:f.n,a,w:o.o[0],h,t:f.t,door:!!o.door,o}})}
export const PATHS={So:line(XW,ZO,XE,ZO),No:line(XE,-ZO,XW,-ZO),Wo:line(XW,-ZO,XW,ZO),E1:line(XE,ZO,XE,RO),E2:line(XE,-RO,XE,-ZO),Ao:apse(AC,RO,ST),Si:line(XI,ZI,XW+.85,ZI),Ni:line(XW+.85,-ZI,XI,-ZI),Wi:line(XW+.85,ZI,XW+.85,-ZI),Ei:line(XI,-ZI,XI,ZI),Ai:apse(AC,RI,ST,true)};
// megmaradt falmagasság a rom korszakban
const G=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
export function ruinH(x,z){const n=(noise2(x*1.7+5,z*1.7+9)-.5)*.9;if(x>3.6){const a=Math.atan2(z,x-AC);return 3.95-1.0*G(a,-.75,.42)-.45*G(a,1.1,.3)+n*.5}
  if(x>2.62)return 5.3-1.3*smooth(.9,2.7,Math.abs(z))+n*.4;if(x<-2.6)return 6.55-1.25*Math.abs(z+.75)-1.1*smooth(1.2,2.7,z)+n*.6;
  if(z<0)return 4.55-1.05*G(x,.9,.7)-.35*G(x,-1.4,.5)+n*.5;return 3.75-1.75*G(x,2.35,.55)-.75*G(x,-2.75,.55)+.85*G(x,-1.75,.5)+n*.5}
const PAL={r50:[1.05,1.0,.9],rom:[.9,.86,.78],ma:[.99,.96,.9]};
const vary=(b,R,k=.1)=>{const a=1+(R-.5)*2*k,q=((R*7.31)%1-.5)*.07;return[b[0]*a*(1+q),b[1]*a,b[2]*a*(1-q*1.3)]};
const burn=(t,k)=>[lerp(t[0],t[0]*.98,k),lerp(t[1],t[1]*.70,k),lerp(t[2],t[2]*.55,k)];
/* visszaad: a falak, a tető és a padló gyűjtőit tölti */
export function buildShell(era,B,R,F){const L=HAS[era].map(k=>OP[k]),lv=LVL[era],stone=era==='r50'||era==='rom'||era==='ma',ruin=era==='rom',ys=courses(.12,EAVE,.302,3),seed=7;
  const cOut=(x,y,z,r)=>{let t=vary(PAL[era]||[1,1,1],r,era==='r50'?.075:.12);if(era==='ma'){const n=noise2(x*1.1+z*.7+3,y*1.2);if(n>.66)t=[t[0]*1.02,t[1]*.95,t[2]*.84];const q=noise2(x*.8+z*1.3+40,y*.9);if(q>.74)t=t.map(v=>v*.82)}if(ruin){const m=smooth(1.2,0,ruinH(x,z)-y);t=[t[0]*(1-.18*m),t[1]*(1-.1*m),t[2]*(1-.26*m)];t=burn(t,.75*smooth(.54,.74,noise2(x*.9+z+20,y*.8)))}return t};
  const cIn=(x,y,z,r)=>{let t=era==='r50'?vary([1,.97,.9],r,.05):vary(PAL[era]||[1,1,1],r,.11);if(era==='ma'||ruin){const n=noise2(x*.7+z*.9+11,y*.55),k=clamp(.35+.75*(n-.25));t=burn(t,k*.85);if(ruin){const h=smooth(.44,.64,noise2(x*1.3+z*1.1+31,y*.9));t=burn(t,h*.6).map(v=>v*(1-.24*h))}if(era==='ma'&&noise2(x*1.6+z*1.2+70,y*1.5)>.69)t=[1.22,1.2,1.14]}return t};
  const K=ruin?(x,y,z,r)=>y+(r-.5)*.34<ruinH(x,z):null,oM=era==='r50'||ruin?'stone':'stone';
  // --- alap és lábazat: római faragott tömbök
  const off=.15,FP=[line(XW-off,ZO+off,XE+off,ZO+off),line(XE+off,-ZO-off,XW-off,-ZO-off),line(XW-off,-ZO-off,XW-off,ZO+off),line(XE+off,ZO+off,XE+off,RO+off),line(XE+off,-RO-off,XE+off,-ZO-off),apse(AC,RO,ST,false,off)],rs=rng(31);
  B.with({ev:1},()=>{const fy=[FOUND,-1.52,-1.12,-.74,-.34];FP.forEach((p,i)=>wall(B,p,{ys:fy,mat:'roman',w:[.42,1.05],bev:.035,dep:[.0,.085],seed:20+i,tilt:.16,joint:.5,col:(x,y,z,r)=>vary(r<.12?[1.02,.86,.62]:[.98,.95,.88],r,.14)}))});
  B.with({ev:stone?0:1},()=>FP.forEach((p,i)=>wall(B,p,{ys:[-.34,.12],mat:'roman',w:[.5,1.1],bev:.03,dep:[-.05,.05],seed:40+i,tilt:.12,joint:.5,ops:i===0?opsO(L.filter(o=>o.door),'S').map(q=>q.map(v=>[v[0]+off,v[1]])):i===2?opsO(L.filter(o=>o.door),'W').map(q=>q.map(v=>[v[0]+off,v[1]])):[],col:(x,y,z,r)=>vary([1.02,.98,.9],r,.12)})));
  const ledge=(p,y,d0,d1,m,t,ops=[])=>{const n=p.curved?24:Math.ceil(p.L/.5),sg=B.bk(m);for(let i=0;i<n;i++){const a=p.L*i/n,b=p.L*(i+1)/n;if(ops.some(q=>(a+b)/2>q[0]&&(a+b)/2<q[1]))continue;const A=p.at(a),C=p.at(b),g=(q,d)=>[q[0]+q[2]*d,y,q[1]+q[3]*d];B.quad(m,g(A,d1),g(C,d1),g(C,d0),g(A,d0),[[a,0],[b,0],[b,d1-d0],[a,d1-d0]],[0,1,0],[t,t,t,t])}};
  const doorS=L.filter(o=>o.door).map(o=>[o.w,frame(o).so-o.o[0]/2-.01,frame(o).so+o.o[0]/2+.01]);
  FP.forEach((p,i)=>ledge(p,.12,-.2,.03,'roman',[1,.97,.9],doorS.filter(d=>d[0]===(i===0?'S':i===2?'W':'-')).map(d=>[d[1]+off,d[2]+off])));
  // --- külső falsík
  const near=(s,y,o,g)=>{const f=frame(o);return Math.abs(s-f.so)<o.o[0]/2+g&&y>o.o[1]-g*.8&&y<o.o[2]+(o.k==='flat'?0:.12)+g},fw={So:'S',Wo:'W',Ao:'A'};
  const pg=OP.portal,pr=ring(frame(pg).so,pg.o[0],pg.o[2],.27);
  for(const k of['So','No','Wo','E1','E2','Ao']){const p=PATHS[k],w=fw[k],top=k==='Ao'?EA:EAVE,ops=w?opsO(L,w):[],my=ys.filter(y=>y<top-.12).concat(top);
    if(stone){const mm=era==='ma'&&w?(s,y,r)=>L.some(o=>!o.door&&o.w===w&&near(s,y,o,.15+r*.14))?'brick':(k==='So'&&Math.abs(s-frame(pg).so)<1.05&&y<2.9&&r<.16)?'plaster':(y<.8&&r<.07)?'plaster':'stone':'stone';
      if(k==='So'){ops.push(pr);if(era==='ma')ops.push(toS(outer(pg),frame(pg).so))}if(era==='ma'&&k==='Ao')ops.push(toS(outer(OP.slitE),frame(OP.slitE).so));
      B.with({ev:0},()=>wall(B,p,{ys:my,mat:mm,ops,seed:seed+k.charCodeAt(0)+k.charCodeAt(1),col:cOut,keep:K,joint:era==='ma'?.55:.66}));
      if(p.curved&&!ruin)wall(B,p,{ys:my,mat:'stone',plain:true,ops,base:-.02,seed:3,col:()=>[.5,.46,.4]});
      if(k==='So'){B.with({ev:1},()=>{voussoirs(B,'stone',p,frame(pg).so,pg.o[0],pg.o[2],.27,9,{tint:cOut(0,2,ZO,.62),d:.026,seed:4});
          if(era==='ma'){reveal(B,'stone',frame(pg).F,outer(pg),outer(pg),-.022,.09,{tint:[.8,.76,.7],n:1});wall(B,p,{ys:courses(-.3,2.1,.2,8),mat:(s,y,r)=>r<.45?'brick':'stone',w:[.16,.4],s0:frame(pg).so-.52,s1:frame(pg).so+.52,lim:toS(outer(pg),frame(pg).so),base:-.05,dep:[0,.03],seed:61,joint:.7,col:(x,y,z,r)=>vary([1.0,.93,.84],r,.2)})}})}
      if(era==='ma'&&k==='Ao')B.with({ev:1},()=>{wall(B,p,{ys:courses(2.2,3.0,.085,9),mat:'brick',w:[.08,.17],s0:frame(OP.slitE).so-.09,s1:frame(OP.slitE).so+.09,lim:toS(outer(OP.slitE),frame(OP.slitE).so),base:-.03,dep:[0,.01],bev:.006,seed:62});voussoirs(B,'stone',p,frame(OP.slitE).so,.17,2.9,.17,5,{tint:cOut(0,2,ZO,.7),d:.02,seed:6})})}
    else{const y=era==='saj',body=y?[1.0,.85,.45]:[1.0,.95,.85],soc=y?.72:.5;B.with({ev:y?0:2},()=>{const X=q=>p.curved?{}:{s0:-q,s1:p.L+q};wall(B,p,{ys:[soc,1.7,2.7,3.7,top],mat:'plaster',plain:true,ops,col:()=>body});
        if(y)wall(B,p,{...X(.03),ys:[.1,.31,.52,.72],mat:'stone',w:[.26,.34],bev:.007,dep:[.03,.036],ops,seed:9,col:(x,y,z,r)=>vary([.72,.71,.69],r,.1),joint:.55});else wall(B,p,{...X(.045),ys:[.1,soc],mat:'plaster',plain:true,base:.045,ops,col:()=>[.74,.70,.62]});
        ledge(p,soc,-.01,y?.034:.045,y?'stone':'plaster',y?[.7,.69,.67]:[.8,.76,.68],doorS.filter(d=>d[0]===(w||'-')).map(d=>[d[1],d[2]]));
        // eresz alatti párkány
        if(k!=='Wo'&&k!=='E1'&&k!=='E2')[[.16,.05,.08],[.08,.10,.08]].forEach(([dy,d,h])=>{wall(B,p,{ys:[top-dy-.02,top-dy+h-.02],mat:'plaster',plain:true,base:d,col:()=>[1.02,.99,.93]})})})}}
  // --- belső falsík
  const inM=era==='r50'?'lime':stone?'stone':'plaster',fl=lv.f-.05,iy=courses(fl,EAVE,.31,3),body=era==='bar'?[1.0,.965,.9]:[1.0,.975,.93];
  const inn=(k,o={})=>{const p=PATHS[k],w={Si:'S',Wi:'W',Ai:'A'}[k],ops=[...(w?opsI(L,w):[]),...(o.ops||[])],top=o.top||EAVE;const hidE=era==='ma'&&k==='Ai';if(k==='Ai'&&era!=='bar'&&!ruin)ops.push(toI(NICHE.p,frame(NICHE).si));if(hidE)ops.push(toI(inner(OP.slitE),frame(OP.slitE).si));
    if(stone&&p.curved&&!ruin)wall(B,p,{ys:iy.filter(y=>y<top-.1).concat(top),mat:inM,plain:true,ops,base:-.02,seed:3,col:()=>era==='r50'?[.8,.76,.68]:[.5,.42,.36]});
    B.with({ev:o.ev??(era==='r50'?0:stone?0:2)},()=>stone?wall(B,p,{ys:iy.filter(y=>y<top-.1).concat(top),mat:inM,ops,seed:70+k.charCodeAt(0),col:cIn,keep:K&&((x,y,z,r)=>K(x*1.15,y,z*1.25,r)),bev:era==='r50'?.011:.015,dep:era==='r50'?[.002,.008]:[.004,.018],joint:era==='r50'?.88:.6,tilt:era==='r50'?.05:.07}):wall(B,p,{ys:[fl,1,2,3,top].filter((v,i,a)=>!i||v>a[i-1]),mat:'plaster',plain:true,ops,col:(x,y,z)=>y<1&&era==='saj'?[.86,.82,.74]:body}))};
  inn('Si');inn('Ni');inn('Wi');inn('Ai',{top:SPR});
  // diadalív
  const oldA=era==='r50'||ruin,ar=oldA?shape(2.7,fl-.1,2.88,'round',16):shape(2.7,fl-.1,3.42,'seg',12),arS=ar.map(q=>[ZI-q[0],q[1]]).reverse(),vr=oldA?ring(ZI,2.7,2.88,.26,16):null;
  inn('Ei',{ops:oldA?[arS,vr]:[arS]});if(oldA)B.with({ev:0},()=>voussoirs(B,inM,PATHS.Ei,ZI,2.7,2.88,.26,15,{tint:era==='r50'?[1.02,.96,.84]:[.98,.8,.68],d:.014,seed:14}));
  B.with({ev:0},()=>reveal(B,era==='ma'?'brick':inM,(u,y,d)=>[XI+d,y,u],ar,ar,-.012,XE-XI+.02,{tint:oldA?(era==='r50'?[1,.965,.9]:[.95,.78,.66]):era==='ma'?[1,1,1]:body,skip:[0]}));
  {const m=inM,t=stone?(era==='r50'?[1,.97,.9]:[.95,.8,.7]):body;for(const s of[-1,1]){const y0=fl,y1=SPR;const a=[XE+.02,y0,s*1.35],b=[XE+.02,y0,s*1.41],c=[XE+.02,y1,s*1.41],d=[XE+.02,y1,s*1.35];s>0?B.quad(m,a,b,c,d,[[0,y0],[.06,y0],[.06,y1],[0,y1]],[1,0,0],[t,t,t,t]):B.quad(m,b,a,d,c,[[0,y0],[.06,y0],[.06,y1],[0,y1]],[1,0,0],[t,t,t,t])}}
  // hátlap a diadalív falának fugái mögött
  if(!ruin)for(const s of[-1,1]){const x=XI+.03,a=s*1.36,b=s*(ZI+.02),q=[[x,fl-.1,a],[x,fl-.1,b],[x,CEIL+.4,b],[x,CEIL+.4,a]];B.with({tint:[.5,.46,.4],ev:0},()=>{const uv=q.map(p=>[p[2],p[1]]);s>0?B.quad(inM,q[0],q[1],q[2],q[3],uv,[-1,0,0]):B.quad(inM,q[1],q[0],q[3],q[2],[uv[1],uv[0],uv[3],uv[2]],[-1,0,0])})}
  // apsziskagyló (negyedgömb) belül és a héj külső oldala
  if(!ruin){const dm=stone&&era==='ma'?'plaster':inM,t=era==='r50'?[1,.965,.88]:era==='ma'?[.98,.95,.9]:body;const S=(r,h)=>(u,v)=>{const a=(u-.5)*Math.PI,b=v*Math.PI/2;return[AC+Math.cos(a)*Math.cos(b)*r,SPR+Math.sin(b)*h,Math.sin(a)*Math.cos(b)*r]};B.with({ev:era==='r50'?2:0},()=>{B.surf(dm,S(RI,RISE),30,14,{uv:[4.4,2],flip:true,col:()=>t});B.surf(dm,S(RI+.32,RISE+.28),24,10,{uv:[4.4,2],col:()=>t});
      const T=(r,h)=>(u,v)=>{const b=(v-.5)*Math.PI;return[XE-.05+u*(ST+.05),SPR+Math.cos(b)*h,Math.sin(b)*r]};B.surf(dm,T(RI,RISE),2,24,{uv:[.4,4.4],flip:false,col:()=>t});B.surf(dm,T(RI+.32,RISE+.28),2,20,{uv:[.4,4.4],flip:true,col:()=>t});
      // keskeny vakolatszegély a kagyló indulásánál
      for(const[y0,y1,a,b]of[[-.045,.03,.018,.026],[.03,.05,.026,.004]])B.surf(dm,(u,v)=>{const g=(u-.5)*Math.PI*1.0,R=RI-lerp(a,b,v);return[AC+Math.cos(g)*R,SPR+lerp(y0,y1,v),Math.sin(g)*R]},36,1,{uv:[4.4,.1],flip:true,col:()=>t.map(q=>q*.97)});
      // homlokív a diadalív mögött
      const N=20;for(let i=0;i<N;i++){const g=(k,r,h)=>{const b=(k/N-.5)*Math.PI;return[XE+.02,SPR+Math.cos(b)*h,Math.sin(b)*r]};const top=(k)=>{const b=(k/N-.5)*Math.PI;return[XE+.02,Math.min(SPR+Math.cos(b)*RISE,oldA?2.88+Math.sqrt(Math.max(0,1.35**2-Math.min(1.35,Math.abs(Math.sin(b)*RI))**2)):3.4+.23*Math.cos(b)),Math.sin(b)*RI]};B.quad(dm,top(i),g(i,RI,RISE),g(i+1,RI,RISE),top(i+1),[[0,0],[0,.1],[.1,.1],[.1,0]],[1,0,0],[t,t,t,t])}})}
  // --- kávák
  const rm=era==='ma'?'brick':inM;for(const o of L){if(ruin&&o===OP.slit2)continue;const f=frame(o),old=o===OP.slitE||o===OP.slit1||o===OP.slit2||o===OP.portal;B.with({ev:old?1:0},()=>reveal(B,old?inM:rm,f.F,outer(o),inner(o),-.02,f.t+.012,{cut:o===OP.portal&&stone?.3:ruin&&old?.27:0,skip:o.door?[0]:[],tint:old&&era==='r50'?[1.02,.985,.92]:stone?(old?[.98,.9,.79]:[1,.98,.94]):era==='saj'?[1,.95,.82]:[1,.96,.88],n:3}))}
  if(era==='ma'){const o=OP.slitE,f=frame(o);B.with({ev:1},()=>{reveal(B,'stone',f.F,outer(o),inner(o),.12,f.t+.012,{tint:[.98,.84,.74],n:3});const q=outer(o);for(let i=1;i<q.length-1;i++)B.tri('brick',f.F(q[0][0],q[0][1],.13),f.F(q[i+1][0],q[i+1][1],.13),f.F(q[i][0],q[i][1],.13),[q[0],q[i+1],q[i]])})}
  if(era!=='bar'&&!ruin){const f=frame(NICHE),q=NICHE.p,t=stone?(era==='r50'?[1,.965,.9]:[.98,.82,.7]):[.96,.93,.88];B.with({ev:1},()=>{reveal(B,inM,f.F,q,q,.42,f.t+.012,{tint:t,n:2});for(let i=1;i<q.length-1;i++)B.tri(inM,f.F(q[0][0],q[0][1],.42),f.F(q[i+1][0],q[i+1][1],.42),f.F(q[i][0],q[i][1],.42),[q[0],q[i+1],q[i]])})}
  // --- a falkoszorú teteje és alja (a metszet zárásához)
  if(!ruin){const cap=(y,up)=>{const q=(x0,z0,x1,z1)=>up?B.quad(inM,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[[x0,z1],[x1,z1],[x1,z0],[x0,z0]],[0,1,0]):B.quad(inM,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],[0,-1,0]);q(XW,ZI,XE,ZO);q(XW,-ZO,XE,-ZI);q(XW,-ZI,XW+.85,ZI);if(up)q(XI,-ZI,XE,ZI);else{q(XI,1.35,XE,ZI);q(XI,-ZI,XE,-1.35)}};
    B.with({o:.7},()=>{cap(EAVE,true)});B.with({o:.16},()=>cap(fl,false));
    const N=22;for(const[y,s]of[[EA,1],[fl,-1]])for(let i=0;i<N;i++){const a=PATHS.Ao.at(PATHS.Ao.L*i/N),b=PATHS.Ao.at(PATHS.Ao.L*(i+1)/N),g=(p,d)=>[p[0]-p[2]*d,y,p[1]-p[3]*d];s>0?B.quad(inM,g(a,0),g(b,0),g(b,.75),g(a,.75),[[0,0],[.3,0],[.3,.8],[0,.8]],[0,1,0]):B.quad(inM,g(b,0),g(a,0),g(a,.75),g(b,.75),[[0,0],[.3,0],[.3,.8],[0,.8]],[0,-1,0])}
    // oromfalak
    const gz=line(XW,-ZO,XW,ZO),ge=line(XE,ZO,XE,-ZO),gi=line(XW+.55,ZO,XW+.55,-ZO),gj=line(XE-.55,-ZO,XE-.55,ZO),lim=[[0,EAVE],[2*ZO,EAVE],[ZO,RIDGE]],gy=courses(EAVE,RIDGE,.3,12),gc=(x,y,z,r)=>cOut(x,y,z,r);
    B.with({ev:era==='r50'?2:0},()=>{for(const[p,sd]of[[gz,1],[ge,2]])stone?wall(B,p,{ys:era==='ma'?courses(EAVE,RIDGE,.17,12,.3):gy,mat:era==='ma'?(s,y,r)=>r<.24?'brick':'stone':'stone',lim,seed:80+sd,col:era==='ma'?(x,y,z,r)=>vary(r<.24?[1,.98,.94]:r<.6?[.86,.8,.7]:[1,.96,.88],r,.25):gc,w:era==='ma'?[.13,.42]:[.34,.62],joint:.55,dep:[.004,.03]}):wall(B,p,{ys:[EAVE,5.6,6.4,RIDGE],mat:'plaster',plain:true,lim,col:()=>era==='saj'?[1.0,.85,.45]:[1,.95,.85]});
      for(const p of[gi,gj])wall(B,p,{ys:[EAVE,RIDGE],mat:stone?'rubble':'brick',plain:true,lim,col:()=>[.8,.78,.74]});
      for(const x of[XW,XE-.55])for(const s of[-1,1]){const a=[x,EAVE,s*ZO],b=[x+.55,EAVE,s*ZO],c=[x+.55,RIDGE,0],d=[x,RIDGE,0];s>0?B.quad('rubble',a,b,c,d,[[0,0],[.5,0],[.5,4],[0,4]]):B.quad('rubble',b,a,d,c,[[0,0],[.5,0],[.5,4],[0,4]])}})}
  else ruinCore(B);
  // a metszet vízszintes lapja a falak tövében
  if(!ruin)B.with({o:.18,ev:1},()=>{const y=.098,q=(a,c,b,d)=>{if(b-a>.02&&d-c>.02)B.quad('core',[a,y,d],[b,y,d],[b,y,c],[a,y,c],[[a,d],[b,d],[b,c],[a,c]],[0,1,0])},split=(a,b,D,f)=>{let s=a;for(const[u,v]of D){f(s,u);s=v}f(s,b)};const dS=L.filter(o=>o.door&&o.w==='S').map(o=>[o.at-o.o[0]/2-.1,o.at+o.o[0]/2+.1]),dW=L.filter(o=>o.door&&o.w==='W').map(o=>[o.at-o.o[0]/2-.1,o.at+o.o[0]/2+.1]);
    split(XW-.12,XE+.12,dS,(a,b)=>q(a,ZI,b,ZO+.12));q(XW-.12,-ZO-.12,XE+.12,-ZI);split(-ZI,ZI,dW,(a,b)=>q(XW-.12,a,XW+.85,b));q(XI,1.36,XE+.1,ZI);q(XI,-ZI,XE+.1,-1.36);
    const N=24,p=PATHS.Ao;for(let i=0;i<N;i++){const a=p.at(p.L*i/N),b=p.at(p.L*(i+1)/N),g=(p,d)=>[p[0]+p[2]*d,y,p[1]+p[3]*d],A=g(a,.12),C=g(b,.12),D=g(b,-.79),E=g(a,-.79);B.quad('core',A,C,D,E,[A,C,D,E].map(v=>[v[0],v[2]]),[0,1,0])}});
  if(!ruin){ceiling(era,R);roof(era,R)}
  floor(era,F,lv);
  if(era==='r50')gallery(B,lv);
  return{ledge}}
// ---- a rom falmagja: törmelékes belső, a tetején laza kövekkel
function ruinCore(B){const r=rng(77),D=.12;B.tops=[];const run=(x0,z0,x1,z1,w)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/.27),a=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),h=ruinH(x,z)-.05+(r()-.5)*.16;if(L<8&&Math.abs(z)<1.5&&x>2.9&&x<3.4&&h<4.4)continue;const dr=[OP.portal].some(o=>z>1.8&&Math.abs(x-o.at)<.72),y0=dr?2.15:-.3;if(h<y0+.1)continue;
      const M=new THREE.Matrix4().makeRotationY(a).setPosition(x,0,z);B.with({M,tint:vary([.86,.8,.7],r(),.15),ev:0},()=>{const wn=z>1.8&&Math.abs(x-OP.slit1.at)<.24;B.box('rubble',-L/n/2-.01,y0,-w/2+D,L/n/2+.01,wn?2.8:h,w/2-D);if(wn&&h>4.1)B.box('rubble',-L/n/2-.01,4.0,-w/2+D,L/n/2+.01,h,w/2-D);for(let k=0;k<3;k++){const s=.09+r()*.13,X=(r()-.5)*.24,Z=(r()-.5)*(w-.3);B.box('stone',X-s,h-.04,Z-s*.8,X+s,h+.02+r()*.13,Z+s*.8,{bev:.03})}});if(r()<.8)B.tops.push([x+(r()-.5)*.2,h+.03,z+(r()-.5)*.4])}};
  run(XW+.42,2.33,XE-.4,2.33,.85);run(XW+.42,-2.33,XE-.4,-2.33,.85);run(XW+.43,-2.33,XW+.43,2.33,.85);
  // a diadalív fala fölött
  B.with({tint:[.88,.8,.7],ev:0},()=>{for(let i=0;i<14;i++){const z=-1.75+i*.27,h=ruinH(3.1,z)-.05,a=Math.min(1.35,Math.abs(z)+.14),y0=Math.abs(z)>1.5?-.3:2.93+Math.sqrt(1.35**2-a*a);if(h>y0+.1)B.box('rubble',XI+.1,y0,z-.14,XE-.08,h,z+.14)}});
  for(let i=0;i<26;i++){const t=(i+.5)/26,a=(t-.5)*Math.PI*1.08,x=AC+Math.cos(a)*1.8,z=Math.sin(a)*1.8,h=ruinH(x,z)-.05;const M=new THREE.Matrix4().makeRotationY(-a).setPosition(x,0,z);B.with({M,tint:vary([.86,.8,.7],r(),.15),ev:0},()=>{const wn=Math.abs(a)<.13;B.box('rubble',-.3,-.3,-.14,.3,wn?2.1:h,.14);if(wn&&h>3.3)B.box('rubble',-.3,3.14,-.14,.3,h,.14)});B.tops.push([x,h+.03,z])}
  // az apszis boltozatának csonkja és a leomlott kövek
  B.with({ev:0},()=>{for(let i=0;i<64;i++){const out=r()<.62,a=r()*6.28,x=out?(r()<.7?.8+r()*3.2:-4.4+r()*8):-2.2+r()*4.6,z=out?(r()<.75?3.1+r()*r()*2.4:-3.2-r()*1.2):-1.5+r()*3;if(Math.abs(x+.45)<.8&&z>1)continue;const w=.2+r()*.22,h=.1+r()*.09,M=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r()-.5)*.9,a,(r()-.5)*.9)).setPosition(x,(out?-.24:-.2)+h*.5+r()*.05,z);B.with({M,tint:vary([.9,.85,.76],r(),.14)},()=>B.box(r()<.8?'stone':'rubble',-w,-h,-.14,w,h,.14,{bev:.02}))}});
  B.with({ev:0,tint:[.3,.24,.2]},()=>{for(let i=0;i<5;i++){const x=-2+i*1.05,z=-.8+r()*1.6,l=.7+r()*.9,a=r()*3;B.beam('wood',[x,-.1,z],[x+Math.cos(a)*l,.02+r()*.5,z+Math.sin(a)*l],.13,.15)}})}
// ---- mennyezet: gerendás deszkafödém (1150), később sík vakolat
function ceiling(era,B){if(era==='r50'||era==='ma'){const dk=era==='r50'?[1.12,.98,.82]:[.95,.86,.76];B.with({ev:2},()=>{const n=8;for(let i=0;i<n;i++){const x=XI-.35-(i*(5.4-.7)/(n-1));B.with({tint:dk.map(v=>v*(.9+.2*B.r()))},()=>B.box('wood',x-.09,CEIL-.03,-ZI-.05,x+.09,CEIL+.17,ZI+.05,{bev:.012}))}const m=16;for(let i=0;i<m;i++){const z=-ZI+i*2*ZI/m;B.with({tint:dk.map(v=>v*(.82+.26*B.r()))},()=>B.box('wood',XW+.85,CEIL+.17,z+.004,XI+.02,CEIL+.205,z+2*ZI/m-.004))}})}
  else{const t=[1,.985,.955];B.with({ev:2},()=>{B.quad('plaster',[XW+.85,CEIL,-ZI],[XI,CEIL,-ZI],[XI,CEIL,ZI],[XW+.85,CEIL,ZI],[[0,0],[5.4,0],[5.4,3.8],[0,3.8]],[0,-1,0],[t,t,t,t]);B.box('wood',XW+.85,CEIL+.03,-ZI,XI,CEIL+.1,ZI);
    for(let k=0;k<3;k++){const h=[.05,.05,.04][k],d=[.03,.075,.12][k],y=CEIL-.14+[0,.05,.1][k];B.with({tint:[1.02,1,.96]},()=>{B.box('plaster',XW+.85,y,-ZI,XI,y+h,-ZI+d);B.box('plaster',XW+.85,y,ZI-d,XI,y+h,ZI);B.box('plaster',XW+.85,y,-ZI,XW+.85+d,y+h,ZI);B.box('plaster',XI-d,y,-ZI,XI,y+h,ZI)})}})}}
// ---- padló
function floor(era,F,lv){const y=lv.f,sy=y+lv.sanc,r=rng(4),sx=XI-.42;const inA=(x,z)=>x<AC?Math.abs(z)<1.66:Math.hypot(x-AC,z)<RI+.3;
  const tile=(m,x0,x1,z0,z1,w,d,yy,col,test,bev=.006,run=0)=>{let j=0;for(let x=x0;x<x1-.01;x+=w,j++)for(let z=z0-(j%2)*run*d;z<z1-.01;z+=d){const a=Math.max(z,z0),b=Math.min(z+d,z1),c=Math.min(x+w,x1);if(b-a<.02)continue;if(test&&!test((x+c)/2,(a+b)/2))continue;F.with({tint:col(r())},()=>F.box(m,x+.003,yy-.05,a+.003,c-.003,yy-r()*.006,b-.003,{bev}))}};
  // ágyazat a lapok alatt, küszöbök
  if(era!=='rom')F.with({ev:9,o:.165,tint:[.72,.66,.58]},()=>{const Y=era==='ma'?y-.2:y-.03,q=(a,b,c,z,h)=>F.quad('fearth',[a,h,z],[b,h,z],[b,h,c],[a,h,c],[[a,z],[b,z],[b,c],[a,c]],[0,1,0]);q(XW+.8,sx+.1,-ZI-.04,ZI+.04,Y);if(era!=='ma'){q(sx,XI+.04,-ZI-.04,ZI+.04,sy-.03);q(XI,AC+.02,-1.44,1.44,sy-.03);F.surf('fearth',(u,v)=>{const a=(u-.5)*Math.PI,R=v*(RI+.05);return[AC+Math.cos(a)*R,sy-.03,Math.sin(a)*R]},20,1,{uv:[2,1],flip:true})}});
  for(const k of HAS[era]){const o=OP[k];if(!o.door)continue;const a=o.o[0]/2+.004,b=a+.42;F.with({ev:1,o:.17,tint:[1,.96,.88]},()=>{for(const s of[-1,1]){const p=o.at+s*(s>0?a:b),q=o.at+s*(s>0?b:a);o.w==='S'?F.box('roman',Math.min(p,q),-.55,ZO-.06,Math.max(p,q),.116,ZO+.146,{bev:.01}):F.box('roman',XW-.146,-.55,Math.min(p,q),XW+.06,.116,Math.max(p,q),{bev:.01})}});if(era==='rom'){F.with({ev:1,o:.17,tint:[.9,.86,.76]},()=>F.box('stone2',o.at-a-.1,-.5,ZI-.05,o.at+a+.1,y+.02,ZO+.2,{bev:.02}));continue}const W=o.i[0]/2+.02,t=era==='saj'?[.8,.79,.77]:[1.02,.98,.9],top=Math.min(y,o.o[1]+.06)+.004;F.with({ev:era==='r50'?1:era==='bar'?2:0,o:.17,tint:t},()=>o.w==='S'?F.box('stone',o.at-W,-.5,ZI-.06,o.at+W,top,ZO+.22,{bev:.02}):F.box('stone',XW-.2,-.5,o.at-W,XW+.9,top,o.at+W,{bev:.02}))}
  F.with({ev:era==='r50'?1:era==='ma'||era==='rom'?0:2,o:.17},()=>{
    if(era==='r50'){tile('fstone',XW+.85,sx,-ZI,ZI,.46,.62,y,q=>vary([1.0,.955,.86],q,.09),null,.01,.5);tile('fstone',sx,AC+RI,-RI-.6,RI+.6,.44,.52,sy,q=>vary([1.05,1.0,.9],q,.08),(x,z)=>x<XI?Math.abs(z)<ZI:inA(x,z)||inA(x,z*.86)&&x>AC,.01,.5);F.with({tint:[1.04,1,.92]},()=>F.box('fstone',sx-.03,y-.05,-ZI,sx+.2,sy+.004,ZI,{bev:.015}))}
    else if(era==='bar'||era==='saj'){const br=era==='bar';tile(br?'fbrick':'fstone',XW+.85,sx,-ZI,ZI,br?.3:.25,br?.15:.25,y,q=>br?vary([1.15,1.0,.9],q,.13):vary(q<.5?[.86,.83,.77]:[.8,.72,.63],q,.05),null,.004,br?.5:0);tile('fstone',sx,AC+RI,-RI-.6,RI+.6,.4,.4,sy,q=>vary([.94,.9,.83],q,.07),(x,z)=>x<XI?Math.abs(z)<ZI:inA(x,z)||inA(x,z*.86)&&x>AC,.006,.5);F.with({tint:[.98,.94,.86]},()=>F.box('fstone',sx-.05,y-.05,-ZI,sx+.2,sy+.004,ZI,{bev:.015}))}
    else{const e=era==='ma',nx=44,nz=30;const h=(x,z)=>y+(noise2(x*1.3+3,z*1.3)-.5)*.10+(x>sx?lv.sanc*smooth(sx,sx+.3,x):0)-(e?.12*G(x,-1.02,.5)*G(z,0,.5):0);F.surf('fearth',(u,v)=>{const x=lerp(XW+.8,AC+RI+.1,u),z=lerp(-ZI-.05,ZI+.05,v);return[x,h(x,z),z]},nx,nz,{uv:[8,4],flip:true,col:(u,v)=>{const n=noise2(u*9,v*6),k=e?[1.02,.94,.84]:[.82,.82,.62];return k.map(q=>q*(.86+.24*n))}});if(e){for(let i=0;i<5;i++)F.with({tint:[1.05,.95,.8].map(q=>q*(.85+.25*r()))},()=>F.box('fwood',-2.5+i*.02,y+.05,.35+i*.27,2.0+r()*.2,y+.085,.35+i*.27+.24,{bev:.006}))}}})}
// ---- nyugati karzat: két ív egy nyolcszögű pilléren, fölötte mellvéd
function gallery(B,lv){const y0=lv.f,m='lime',t=[1.0,.965,.89];B.with({tint:t},()=>{
  B.with({ev:1},()=>{B.box(m,GAL-.27,y0-.02,-.27,GAL+.27,y0+.13,.27,{bev:.02});B.lathe(m,GAL,0,[[.255,y0+.13],[.25,y0+.18],[.205,y0+.235],[.215,y0+.27],[.19,y0+.31]],8,{a0:Math.PI/8,a1:Math.PI*2+Math.PI/8,flat:true,smooth:false})});
  B.with({ev:2},()=>{B.lathe(m,GAL,0,[[.185,y0+.31],[.178,1.28]],8,{a0:Math.PI/8,a1:Math.PI*2+Math.PI/8,flat:true,smooth:false});B.lathe(m,GAL,0,[[.178,1.28],[.205,1.31],[.205,1.35],[.18,1.37],[.24,1.52],[.27,1.55]],8,{a0:Math.PI/8,a1:Math.PI*2+Math.PI/8,flat:true,smooth:false});B.box(m,GAL-.27,1.55,-.27,GAL+.27,1.66,.27,{bev:.015});
    // homlokívek
    const ys=1.66,R=(ZI-.2)/2,H=GALY+.02;for(const s of[-1,1]){const S=new THREE.Shape(),c=0;S.moveTo(-R-.1,0);S.lineTo(-R,0);S.absarc(c,0,R,Math.PI,0,true);S.lineTo(R+.1,0);S.lineTo(R+.1,H-ys);S.lineTo(-R-.1,H-ys);S.closePath();B.extrude(m,S,.34,new THREE.Matrix4().makeRotationY(-Math.PI/2).setPosition(GAL+.17,ys,s*(R+.1)),16);
      // dongaboltozat az ívek mögött
      B.surf(m,(u,v)=>{const a=v*Math.PI;return[lerp(XW+.85,GAL-.16,u),ys+Math.sin(a)*R,s*(R+.1)-Math.cos(a)*R]},6,16,{uv:[1.6,2.6],flip:true,col:()=>t})}
    B.box(m,XW+.85,H-.12,-ZI,GAL+.2,H+.06,ZI);
    // mellvéd faragott párkánnyal
    B.with({tint:[1.02,.97,.87]},()=>{B.box(m,GAL-.14,H+.06,-ZI,GAL+.14,H+.72,ZI,{bev:.01});B.box(m,GAL-.19,H+.72,-ZI,GAL+.2,H+.83,ZI,{bev:.025});B.box(m,GAL+.13,H-.02,-ZI,GAL+.22,H+.08,ZI,{bev:.02});for(let i=0;i<9;i++){const z=-ZI+.21+i*.4225;B.box(m,GAL+.13,H+.16,z-.15,GAL+.165,H+.62,z+.15,{bev:.015})}});
    // falétra a karzatra
    B.with({tint:[1.0,.86,.7]},()=>{const a=[GAL+1.35,y0,-1.72],b=[GAL+.12,H+.85,-1.72];for(const o of[-.17,.17])B.beam('wood',[a[0],a[1],a[2]+o],[b[0],b[1],b[2]+o],.055,.075);for(let i=1;i<11;i++){const q=i/11;B.beam('wood',[lerp(a[0],b[0],q),lerp(a[1],b[1],q),a[2]-.2],[lerp(a[0],b[0],q),lerp(a[1],b[1],q),a[2]+.2],.036)}})})})}
// ---- fedélszék és héjazat
export function tiles(R,m,S,N,len,{w=.13,gauge=.2,th=.018,jag=.03,round=0,H,col,rnd=.45,seed=2,o0=.84,o1=.985,rows=null}){const r=rng(seed),n=Math.round(H/gauge);for(let j=0;j<n;j++){const v0=j/n,v1=Math.min(1,(j+1.9)/n),L=len((v0+v1)/2),k=Math.max(3,Math.round(L/w));for(let i=0;i<k;i++){const wv=rnd*(r()-.5)*.5,a=clamp((i+(j%2)*.5-.25*0+wv*.4)/k),b=clamp((i+1+(j%2)*.5+wv*.0-.012)/k);const u0=j%2&&i===0?0:a,u1=b;if(u1-u0<.004)continue;const dv=(r()-.5)*jag/H,va=Math.max(0,v0+dv),nn=N((u0+u1)/2,v0),lift=th*1.7+r()*th*.5,p=(u,v,h)=>{const q=S(u,v);return[q[0]+nn[0]*h,q[1]+nn[1]*h,q[2]+nn[2]*h]};
      const t=col(r(),r()),dk=t.map(q=>q*.55),K=R.bk(m),c=S((u0+u1)/2,(v0+v1)/2),cc=[c[0],c[1],c[2]];R.with({C:[...cc,o0+(o1-o0)*(.92*v0+.08*r())]},()=>{const tl=(r()-.5)*.09,tn=[nn[0]+tl,nn[1],nn[2]+(r()-.5)*.09],hh=lift,ub=(u0+u1)/2,W=(u1-u0)*L,ou=r()*4,uv=(u,v)=>[(u-u0)*L+ou,(v-v0)*H];
        const top=[];if(round){const q=4;for(let e=0;e<=q;e++){const x=-1+2*e/q;top.push([ub+(u1-u0)/2*x,va+(1-Math.sqrt(Math.max(0,1-x*x*.97)))*round/H])}}else top.push([u0,va],[u1,va+(r()-.5)*jag*.5/H]);
        const id=top.map(q=>R.vtx(K,...p(q[0],q[1],hh),...tn,...uv(...q),t)),a1=R.vtx(K,...p(u1,v1,th*.35),...tn,...uv(u1,v1),t),a0=R.vtx(K,...p(u0,v1,th*.35),...tn,...uv(u0,v1),t);
        for(let e=0;e<id.length-1;e++)K.i.push(id[e],id[e+1],a1);K.i.push(id[0],a1,a0);
        // alsó él
        for(let e=0;e<top.length-1;e++){const A=top[e],D=top[e+1],s0=S(A[0],A[1]),s1=S(A[0],Math.min(1,A[1]+.01)),dn=[s0[0]-s1[0],s0[1]-s1[1],s0[2]-s1[2]],l=Math.hypot(...dn)||1,q=dn.map(v=>v/l);const f=[p(A[0],A[1],hh-th),p(D[0],D[1],hh-th),p(D[0],D[1],hh),p(A[0],A[1],hh)].map((P,k)=>R.vtx(K,...P,...q,k*.05,0,k<2?dk:t));K.i.push(f[0],f[1],f[2],f[0],f[2],f[3])}})}}}
export const ROOF={r50:{m:'wood',w:.13,gauge:.21,th:.02,jag:.05,c:(a,b)=>{const k=.74+a*.5;return[k*.96,k*1.0,k*1.04]}},bar:{m:'wood',w:.12,gauge:.2,th:.018,jag:.04,c:(a,b)=>{const k=.62+a*.44;return[k*.88,k*.93,k*1.0]}},saj:{m:'clay',w:.18,gauge:.155,th:.016,jag:.004,round:.07,rnd:0,c:(a,b)=>{const k=.72+a*.3;return[k*.76,k*.27-b*.04,k*.13]}},ma:{m:'clay',w:.18,gauge:.155,th:.016,jag:.003,round:.05,rnd:0,c:(a,b)=>{const k=.62+a*.3;return[k*.40,k*.215,k*.135]}}};
function roof(era,R){const o=ROOF[era],ov=.3,og=.22,ny=1/Math.hypot(1,PITCH),nz=PITCH*ny,off=.12,x0=XW-og,x1=XE+og,H=(ZO+ov)*Math.hypot(1,PITCH),ye=EAVE-ov*PITCH+off/ny,yr=ye+(ZO+ov)*PITCH,ev=era==='saj'||era==='ma'?0:2;
  R.with({ev},()=>{for(const s of[1,-1]){const S=(u,v)=>[s>0?lerp(x0,x1,u):lerp(x1,x0,u),lerp(ye,yr,v),s*lerp(ZO+ov,0,v)],N=()=>[0,ny,s*nz];tiles(R,o.m,S,N,()=>x1-x0,{...o,H,col:o.c,seed:s>0?3:5});
      // deszkázat alul
      const q=(u,v)=>{const p=S(u,v);return[p[0],p[1]-.03*ny,p[2]-.03*nz*s]};R.with({tint:[.72,.62,.5],o:.83},()=>R.quad('wood',q(1,0),q(0,0),q(0,1),q(1,1),[[0,0],[0,7.5],[H,7.5],[H,0]]))}
    // gerinc
    for(let i=0;i<22;i++){const a=lerp(x0,x1,i/22),b=lerp(x0,x1,(i+1)/22)+.03,t=o.c(R.r(),R.r());R.with({tint:t,o:.985},()=>{if(o.m==='clay'){const g=new THREE.CylinderGeometry(.115,.125,b-a,10,1,true,-Math.PI*.62,Math.PI*1.24).rotateZ(-Math.PI/2);g.translate((a+b)/2,yr-.035,0);R.geom('clay',g)}else for(const s of[1,-1])R.beam('wood',[a,yr+.045-.05,s*.06],[b,yr+.045-.05,s*.06],.17,.025)})}
    // szarufák, torokgerendák, kötőgerendák
    R.with({tint:era==='ma'?[1.25,1.08,.86]:[.92,.78,.62]},()=>{for(let i=0;i<8;i++){const x=lerp(XW+.7,XE-.7,i/7);for(const s of[1,-1])R.with({o:.78+i*.004},()=>R.beam('wood',[x,ye-.12,s*(ZO+ov-.06)],[x,yr-.17,s*.02],.11,.14));R.with({o:.8},()=>R.beam('wood',[x,6.55,-1.18],[x,6.55,1.18],.09,.12));if(i%2===0)R.with({o:.765},()=>R.beam('wood',[x,EAVE+.09,-ZO+.12],[x,EAVE+.09,ZO-.12],.14,.17))}
      for(const s of[1,-1])R.with({o:.76},()=>R.beam('wood',[XW+.1,EAVE+.06,s*(ZO-.3)],[XE-.1,EAVE+.06,s*(ZO-.3)],.15,.13));
      // homlokdeszka és széldeszka
      const bd=era==='saj'?[.62,.42,.3]:era==='ma'?[1.0,.82,.64]:[.66,.64,.62];R.with({tint:bd,o:.83},()=>{for(const s of[1,-1]){R.box('wood',x0,ye-.17,s*(ZO+ov)-.015,x1,ye+.0,s*(ZO+ov)+.015,{long:0});for(const x of[x0,x1])R.beam('wood',[x,ye-.06,s*(ZO+ov)],[x,yr-.09,0],.03,.2)}
        R.box('wood',x0,EAVE-.36,ZO+.01,x1,EAVE-.33,ZO+ov,{long:0});R.box('wood',x0,EAVE-.36,-ZO-ov,x1,EAVE-.33,-ZO-.01,{long:0})})});
    // apszis kúpteteje
    {const ov2=.28,p={L:2*ST+Math.PI*(RO+ov2),at:s=>PATHAP(s,RO+ov2)},ya=EA-.16+.1,ax=XE+.1,ay=6.78,S=(u,v)=>{const a=p.at(u*p.L);return[lerp(a[0],ax,v),lerp(ya,ay,v),lerp(a[1],0,v)]},HH=Math.hypot(RO+ov2,ay-ya),k=(ay-ya)/HH,h=(RO+ov2)/HH,N=u=>{const a=p.at(u*p.L);return[a[2]*k,h,a[3]*k]};const m=era==='saj'?null:o;
      if(era==='saj'){R.surf('sheet',S,40,8,{uv:[8,3],col:u=>{const q=(u*20)%1;return q<.12?[.36,.12,.08]:[.52,.17,.11]}});for(let i=0;i<=20;i++){const a=S(i/20,0),b=S(i/20,.97);R.with({tint:[.44,.14,.09]},()=>R.beam('sheet',a,b,.025,.05))}}
      else tiles(R,o.m,S,N,v=>p.L*(1-v)+.02,{...o,H:HH,col:o.c,seed:9,round:o.round?.05:0});
      R.with({tint:[.7,.6,.48],o:.83},()=>R.surf('wood',(u,v)=>{const q=S(u,v),n=N(u);return[q[0]-n[0]*.04,q[1]-n[1]*.04,q[2]-n[2]*.04]},28,3,{uv:[8,2.6],flip:true}));
      R.with({tint:era==='ma'?[1.0,.82,.64]:era==='saj'?[.45,.15,.1]:[.66,.64,.62],o:.83},()=>{const y=ya-.14;R.surf('wood',(u,v)=>{const a=p.at(u*p.L);return[a[0],lerp(y,ya+.02,v),a[1]]},40,1,{uv:[8,.2]});R.surf('wood',(u,v)=>{const a=p.at(u*p.L),d=v*(ov2+.05);return[a[0]-a[2]*d,y+.005,a[1]-a[3]*d]},40,1,{uv:[8,.3],flip:true});for(let i=0;i<9;i++){const a=S((i+.5)/9,.04),b=S((i+.5)/9,.95);R.beam('wood',[a[0],a[1]-.12,a[2]],[b[0],b[1]-.12,b[2]],.09,.12)}});
      if(o.m==='clay')R.with({tint:o.c(.5,.5),o:.98},()=>R.lathe('clay',ax,0,[[.16,ay-.13],[.11,ay+.03],[0,ay+.09]],12))}
    if(era==='saj')turret(R,yr);cross(era,R,yr)})}
const PATHAP=(s,r)=>s<ST?[AC-ST+s,r,0,1]:s>ST+Math.PI*r?[AC-(s-ST-Math.PI*r),-r,0,-1]:(q=>[AC+r*Math.cos(q),r*Math.sin(q),Math.cos(q),Math.sin(q)])(Math.PI/2-(s-ST)/r);
function cross(era,R,yr){R.with({o:.985,tint:[.32,.29,.26]},()=>{if(era==='saj')return;const x=era==='ma'?XW+.05:XE-.02,y=yr;R.beam('iron',[x,y-.1,0],[x,y+.95,0],.045);R.beam('iron',[x,y+.62,-.24],[x,y+.62,.24],.045)})}
// huszártorony (20. század eleje – 2020-as évek)
function turret(R,yr){const cx=XW+1.05,h=.52,y0=yr-.75,y1=yr+1.05,br=[.52,.34,.24];R.with({tint:br,ev:0,o:.97},()=>{for(const a of[-1,1])for(const b of[-1,1])R.box('wood',cx+a*h-.07,y0,b*h-.07,cx+a*h+.07,y1,b*h+.07,{bev:.01});
    for(const[ax,s]of[['x',1],['x',-1],['z',1],['z',-1]]){const M=new THREE.Matrix4().makeRotationY(ax==='x'?(s>0?0:Math.PI):s*Math.PI/2).setPosition(cx,0,0);R.with({M},()=>{for(let i=0;i<8;i++){const x=-h+.07+i*(2*h-.14)/8;R.box('wood',x,y0,h-.02,x+(2*h-.14)/8-.006,yr+.25,h+.015)}for(let i=0;i<8;i++){const y=yr+.31+i*.085,q=new THREE.Matrix4().makeRotationX(.6).setPosition(0,y,h-.01);R.with({M:M.clone().multiply(q)},()=>R.box('wood',-h+.07,-.012,-.06,h-.07,.012,.06))}R.box('wood',-h-.04,yr+.24,h-.03,h+.04,yr+.31,h+.05);R.box('wood',-h-.02,y1-.09,h-.04,h+.02,y1,h+.04)})}
    const T=[.42,.27,.2],p=[[.92,y1-.06],[.62,y1+.24],[.40,y1+.52],[.2,y1+.82],[.05,y1+1.12]];R.with({tint:T},()=>{for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/4;for(let i=0;i<p.length-1;i++){const q=(r,y,b)=>[cx+Math.cos(b)*r*1.0,y,Math.sin(b)*r*1.0];R.quad('sheet',q(p[i][0],p[i][1],a+Math.PI/2),q(p[i][0],p[i][1],a),q(p[i+1][0],p[i+1][1],a),q(p[i+1][0],p[i+1][1],a+Math.PI/2),[[0,0],[1,0],[.8,.4],[.2,.4]])}}R.box('sheet',cx-.64,y1-.09,-.64,cx+.64,y1-.05,.64)});
    R.with({tint:[.86,.7,.36]},()=>{R.lathe('gold',cx,0,[[0,y1+1.08],[.07,y1+1.12],[.095,y1+1.19],[.07,y1+1.26],[0,y1+1.3]],12)});R.with({tint:[.3,.27,.24]},()=>{R.beam('iron',[cx,y1+1.2,0],[cx,y1+2.0,0],.035);R.beam('iron',[cx,y1+1.72,-.2],[cx,y1+1.72,.2],.035)});
    R.with({tint:[.8,.62,.34]},()=>R.lathe('brass',cx,0,[[0,yr+.86],[.07,yr+.85],[.1,yr+.76],[.12,yr+.58],[.17,yr+.46],[.19,yr+.42]],18))})}
