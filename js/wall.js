// Kváderfalak: minden kő külön, letört élű tömb. A nyílásokat sokszögvágás metszi ki a kövekből.
// Falfelület: s = vízszintes helyzet kívülről/szemből nézve jobbra, y = magasság, d = kiállás a falsíkból.
import {clamp,rng,noise2} from './util.js';
// ---- nyomvonalak: at(s) -> [x,z,nx,nz]
export function line(x0,z0,x1,z1){const L=Math.hypot(x1-x0,z1-z0),tx=(x1-x0)/L,tz=(z1-z0)/L;return{L,at:s=>[x0+tx*s,z0+tz*s,-tz,tx]}}
export function apse(cx,R,st,inner=false,off=0){const r=R+off,A=Math.PI*r,L=2*st+A;return inner?{L,curved:1,at:s=>s<st?[cx-st+s,-r,0,1]:s>st+A?[cx-(s-st-A),r,0,-1]:(q=>[cx+r*Math.cos(q),r*Math.sin(q),-Math.cos(q),-Math.sin(q)])((s-st)/r-Math.PI/2)}
  :{L,curved:1,at:s=>s<st?[cx-st+s,r,0,1]:s>st+A?[cx-(s-st-A),-r,0,-1]:(q=>[cx+r*Math.cos(q),r*Math.sin(q),Math.cos(q),Math.sin(q)])(Math.PI/2-(s-st)/r)}}
// ---- sokszögek: pontok [s,y], él-jelzők: 1 = letört él (fuga), 0 = belső vágás
export const poly=(pts,f=1)=>({p:pts,f:pts.map(()=>f)});
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
function clip(P,a,b,left,flag){const o=[],f=[],n=P.p.length,D=q=>((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))*(left?1:-1);if(!n)return P;const ds=P.p.map(D);
  for(let i=0;i<n;i++){const j=(i+1)%n,di=ds[i],dj=ds[j],E=1e-7;if(di>=-E){o.push(P.p[i]);if(dj>=-E)f.push(P.f[i]);else{const t=di/(di-dj);if(t>1e-6){f.push(P.f[i]);o.push([P.p[i][0]+(P.p[j][0]-P.p[i][0])*t,P.p[i][1]+(P.p[j][1]-P.p[i][1])*t])}f.push(flag)}}
    else if(dj>E){const t=di/(di-dj);o.push([P.p[i][0]+(P.p[j][0]-P.p[i][0])*t,P.p[i][1]+(P.p[j][1]-P.p[i][1])*t]);f.push(P.f[i])}}
  return{p:o,f}}
export function subtract(P,C){const out=[];let r=P;const c=C;let xs=P.p.map(q=>q[0]),ys=P.p.map(q=>q[1]),cx=c.map(q=>q[0]),cy=c.map(q=>q[1]);
  if(Math.max(...xs)<=Math.min(...cx)||Math.min(...xs)>=Math.max(...cx)||Math.max(...ys)<=Math.min(...cy)||Math.min(...ys)>=Math.max(...cy))return[P];
  for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];if(Math.hypot(b[0]-a[0],b[1]-a[1])<1e-6)continue;const o=clip(r,a,b,false,0);if(o.p.length>2&&area(o.p)>1e-5)out.push(o);r=clip(r,a,b,true,0);if(r.p.length<3)break}
  return out}
export function intersect(P,C){let r=P;for(let i=0;i<C.length&&r.p.length>2;i++)r=clip(r,C[i],C[(i+1)%C.length],true,1);return r}
// befelé tolt sokszög: élenként külön távolság
function inset(P,w){const n=P.p.length,o=[],N=[];for(let i=0;i<n;i++){const a=P.p[i],b=P.p[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9;N.push([-(b[1]-a[1])/l,(b[0]-a[0])/l])}
  for(let i=0;i<n;i++){const k=(i+n-1)%n,n0=N[k],n1=N[i],w0=P.f[k]*w,w1=P.f[i]*w,det=n0[0]*n1[1]-n0[1]*n1[0],q=P.p[i];if(Math.abs(det)<.12){const m=Math.max(w0,w1);o.push([q[0]+n1[0]*m,q[1]+n1[1]*m])}else o.push([q[0]+(w0*n1[1]-w1*n0[1])/det,q[1]+(n0[0]*w1-n1[0]*w0)/det])}
  return o}
// ---- nyílásalakok a nyílás saját rendszerében (du jobbra, y), óramutatóval ellentétesen
export function shape(w,y0,ys,kind='round',n=10){const h=w/2,o=[[-h,y0],[h,y0]];if(kind==='flat')return[...o,[h,ys],[-h,ys]];
  if(kind==='seg'){const r=w*.17,R=(h*h+r*r)/(2*r),a=Math.asin(h/R);for(let i=0;i<=n;i++){const t=a-2*a*i/n;o.push([Math.sin(t)*R,ys+Math.cos(t)*R-(R-r)])}return o}
  for(let i=0;i<=n;i++){const t=Math.PI*i/n;o.push([Math.cos(t)*h,ys+Math.sin(t)*h])}return o}
// kváderekből rakott béllet: minden sor külön kő, köztük keskeny fuga
function jamb(B,m,F,A,I,dA,dI,tint,skip,h,seed){const r=rng(seed),L=A.length;for(let i=0;i<L;i++){if(skip.includes(i))continue;const j=(i+1)%L,l=Math.hypot(A[j][0]-A[i][0],A[j][1]-A[i][1]),n=Math.max(1,Math.round(l/h)),g=(s,t)=>{const a=A[i][0]+(A[j][0]-A[i][0])*s,b=A[i][1]+(A[j][1]-A[i][1])*s,c=I[i][0]+(I[j][0]-I[i][0])*s,d=I[i][1]+(I[j][1]-I[i][1])*s;return F(a+(c-a)*t,b+(d-b)*t,dA+(dI-dA)*t)};
  for(let k=0;k<n;k++){const e=n>1?.014/l:0,s0=k/n+e/2,s1=(k+1)/n-e/2,c=n>1?.3+r()*.4:r()<.5?.42:.6,parts=[[0,c-.008],[c+.008,1]];if(n>1&&k<n-1){const J=tint.map(v=>v*.42);B.quad(m,g(s1,0),g(s1+e,0),g(s1+e,1),g(s1,1),[[0,0],[.02,0],[.02,.8],[0,.8]],null,[J,J,J,J])}
    for(const[a,b]of parts){const q=.84+r()*.3,w=(r()-.5)*.08,T=[tint[0]*q*(1+w),tint[1]*q,tint[2]*q*(1-w)],u=r()*3,v=r()*3;B.quad(m,g(s0,a),g(s1,a),g(s1,b),g(s0,b),[[u+a*.85,v],[u+a*.85,v+l*(s1-s0)],[u+b*.85,v+l*(s1-s0)],[u+b*.85,v]],null,[T,T,T,T])}{const J=tint.map(v=>v*.42);B.quad(m,g(s0,c-.008),g(s1,c-.008),g(s1,c+.008),g(s0,c+.008),[[0,0],[0,.3],[.02,.3],[.02,0]],null,[J,J,J,J])}}}}
// egy darab kő (vagy vakolatlap) kirakása
export function piece(B,m,path,P,{d=.014,bev=.016,tint=[1,1,1],joint=.62,flat=true,uv=[0,0],base=0,tilt=0,ord=null}={}){if(P.p.length<3||area(P.p)<2e-5)return;const K=B.bk(m);let I=bev?inset(P,bev):P.p;if(bev&&area(I)<area(P.p)*.12){I=P.p;bev=0;d=Math.min(d,.006)}
  let cs=0,cy=0;for(const q of P.p){cs+=q[0];cy+=q[1]}cs/=P.p.length;cy/=P.p.length;const c=path.at(cs),T=[c[3],-c[2]];
  const W=(q,dd)=>{const a=path.at(q[0]);return[a[0]+a[2]*dd,q[1],a[1]+a[3]*dd]},ty=flat?(B.r()-.5)*tilt:0,ts=flat?(B.r()-.5)*tilt:0;
  const nn=q=>{const a=flat?c:path.at(q[0]);const x=a[2]+T[0]*ts,z=a[3]+T[1]*ts,l=Math.hypot(x,ty,z);return[x/l,ty/l,z/l]};
  const cp=W([cs,cy],0),go=()=>{const id=I.map(q=>B.vtx(K,...W(q,base+d),...nn(q),q[0]+uv[0],q[1]+uv[1],tint));for(let i=1;i<id.length-1;i++)K.i.push(id[0],id[i],id[i+1]);
    if(bev){const n=P.p.length,jt=tint.map(v=>v*joint);for(let i=0;i<n;i++){if(!P.f[i])continue;const j=(i+1)%n,a=P.p[i],b=P.p[j],e=[b[1]-a[1],-(b[0]-a[0])],l=Math.hypot(...e)||1;const q=[(c[2]*.62+T[0]*e[0]/l*.78),e[1]/l*.78,(c[3]*.62+T[1]*e[0]/l*.78)];
      const u=[a,b,I[j],I[i]].map((p,k)=>B.vtx(K,...W(p,k<2?base:base+d),...q,p[0]+uv[0],p[1]+uv[1],k<2?jt:tint));K.i.push(u[0],u[1],u[2],u[0],u[2],u[3])}}};
  if(ord!=null)B.with({o:ord},()=>B.part(...cp,go));else B.part(...cp,go)}
// kősorok magassága: az egész templomon közös, hogy a sorok körbefussanak
export function courses(y0,y1,h=.3,seed=3,v=.16){const r=rng(seed),o=[y0];let y=y0;while(y<y1-h*.6){y+=h*(1-v+r()*2*v);o.push(y)}o[o.length-1]=y1;return o}
/* falfelület. o: ys (kősorok) | mat (név vagy (s,y,r)->név) | ops (konvex kivágások) | lim (konvex határ) | w:[min,max] |
   keep(x,y,z,r) | col(x,y,z,r)->szín | plain: sima vakolat, nagy lapokban */
export function wall(B,path,o){const{ys,ops=[],lim=null,w=[.34,.62],keep=null,col=null,plain=false,seed=1,s0=0,s1=path.L,bev=.016,dep=[.008,.022],base=0,joint=.62,tilt=.06,ord=null}=o,r=rng(seed*97+13);const M=typeof o.mat==='function'?o.mat:()=>o.mat;
  for(let j=0;j<ys.length-1;j++){const ya=ys[j],yb=ys[j+1];let s=s0,first=true;const cw=plain?(path.curved?.16:.8):0;while(s<s1-1e-4){let k=plain?cw:w[0]+r()*(w[1]-w[0]);if(first&&!plain){k*=j%2?.55:1;first=false}let e=s+k;if(s1-e<(plain?cw*.5:w[0]*.6))e=s1;
      const sm=(s+e)/2,ym=(ya+yb)/2,a=path.at(sm),R=r(),c=r();if(!keep||keep(a[0],ym,a[1],R)){let P=[poly([[s,ya],[e,ya],[e,yb],[s,yb]],plain?0:1)];if(lim){const q=intersect(P[0],lim);P=q.p.length>2?[q]:[]}for(const O of ops){const n=[];for(const p of P)n.push(...subtract(p,O));P=n}
        const t=col?col(a[0],ym,a[1],R):[1,1,1],uv=plain?[0,0]:[R*7,c*5],d=plain?0:dep[0]+c*(dep[1]-dep[0]);for(const p of P)piece(B,M(sm,ym,R),path,p,{d,bev:plain?0:bev,tint:t,joint,flat:!plain,uv,base,tilt:plain?0:tilt,ord:ord==null?null:typeof ord==='function'?ord(a[0],ym,a[1]):ord})}
      s=e}}}
// boltkövek ívben, a gyűrű t vastag
export function voussoirs(B,m,path,sc,w,ys,t,n,o={}){const R=w/2,r=rng(o.seed||4);for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,q=(R,a)=>[sc+Math.cos(a)*R,ys+Math.sin(a)*R],k=.93+r()*.12;piece(B,m,path,poly([q(R,a0),q(R+t,a0),q(R+t,a1),q(R,a1)]),{d:(o.d||.02)+r()*.008,bev:o.bev||.012,base:o.base||0,tint:(o.tint||[1,1,1]).map(v=>v*k),uv:[r()*6,r()*6],tilt:.05,ord:o.ord??null})}}
export const ring=(sc,w,ys,t,n=12)=>{const o=[],R=w/2+t;for(let i=0;i<=n;i++){const a=Math.PI*i/n;o.push([sc+Math.cos(a)*R,ys+Math.sin(a)*R])}return o};
// egyenes rétegkövek (kávakövek) a nyílás két oldalán
// kávák: a külső és a belső nyílás körvonalát összekötő felület. F(du,y,mélység)->[x,y,z]
export function reveal(B,m,F,A,I,dA,dI,{tint=[1,1,1],tint2=null,skip=[],n=3,cut=0,seed=5}={}){if(cut)return jamb(B,m,F,A,I,dA,dI,tint,skip,cut,seed);const L=A.length;let acc=0;for(let i=0;i<L;i++){if(skip.includes(i))continue;const j=(i+1)%L,g=(k,t)=>F(A[k][0]+(I[k][0]-A[k][0])*t,A[k][1]+(I[k][1]-A[k][1])*t,dA+(dI-dA)*t),l=Math.hypot(A[j][0]-A[i][0],A[j][1]-A[i][1]);
    const y=acc;for(let k=0;k<n;k++){const a=g(i,k/n),b=g(j,k/n),c=g(j,(k+1)/n),d=g(i,(k+1)/n),k0=k/n*.85,k1=(k+1)/n*.85;B.quad(m,a,b,c,d,[[k0,y],[k0,y+l],[k1,y+l],[k1,y]],null,tint2?[k0,k0,k1,k1].map(q=>tint.map((v,e)=>v+(tint2[e]-v)*q/.85)):null)}acc+=l}}
