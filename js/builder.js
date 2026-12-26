// Geometria-gyűjtő: minden elem anyagonként egyetlen hálóba kerül. 1 egység = 1 m, y felfelé, -z a modell északa.
// Minden csúcs tudja, melyik elemhez (kő, gerenda, cserép) tartozik és hányadikként kerül a helyére (aC),
// ettől tud a templom kőről kőre felépülni.
import * as THREE from 'three';
import {clamp,rng} from './util.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),t1=V(),t2=V(),t3=V(),t4=V();
// építési sorrend a magasságból: alap 0–0,16; fal 0,16–0,72; oromfal és tető fölötte
export const ordY=y=>y<-.25?.16*clamp((y+2)/1.75):.16+.56*clamp((y+.25)/5.1)+.1*clamp((y-4.85)/3.2);
export class Builder{
  constructor(){this.b={};this.ev=9;this.tint=[1,1,1];this.M=null;this.col=[];this.C=null;this.o=null;this.r=rng(5)}
  bk(m){return this.b[m]??={p:[],n:[],u:[],c:[],e:[],q:[],i:[]}}
  with(o,f){const s={};for(const k in o){s[k]=this[k];this[k]=o[k]}const r=f();for(const k in s)this[k]=s[k];return r}
  // egy elem: közös középpont és sorrend
  part(cx,cy,cz,f){if(this.C)return f();t4.set(cx,cy,cz);if(this.M)t4.applyMatrix4(this.M);const o=this.o==null?ordY(t4.y)+(this.r()-.5)*.03:typeof this.o==='function'?this.o(t4.x,t4.y,t4.z):this.o;return this.with({C:[t4.x,t4.y,t4.z,clamp(o,0,.985)]},f)}
  vtx(B,x,y,z,nx,ny,nz,u,v,c){if(this.M){t1.set(x,y,z).applyMatrix4(this.M);t2.set(nx,ny,nz).transformDirection(this.M);B.p.push(t1.x,t1.y,t1.z);B.n.push(t2.x,t2.y,t2.z);y=t1.y;x=t1.x;z=t1.z}else{B.p.push(x,y,z);B.n.push(nx,ny,nz)}
    B.u.push(u,v);const t=c||this.tint;B.c.push(t[0],t[1],t[2]);B.e.push(this.ev);if(this.C)B.q.push(...this.C);else B.q.push(x,y,z,clamp(this.o==null?ordY(y):typeof this.o==='function'?this.o(x,y,z):this.o,0,.985));return B.p.length/3-1}
  quad(m,a,b,c,d,uv,n,cs){const B=this.bk(m);if(!n){t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(t3.lengthSq()<1e-9)t3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);if(t2.lengthSq()<1e-9)t2.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).sub(t3);t2.cross(t3).normalize();n=[t2.x,t2.y,t2.z]}
    const i=[a,b,c,d].map((p,k)=>this.vtx(B,...p,...(Array.isArray(n[0])?n[k]:n),uv[k][0],uv[k][1],cs?.[k]));B.i.push(i[0],i[1],i[2],i[0],i[2],i[3])}
  tri(m,a,b,c,uv){const B=this.bk(m);t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);t2.cross(t3).normalize();const n=[t2.x,t2.y,t2.z];B.i.push(...[a,b,c].map((p,k)=>this.vtx(B,...p,...n,uv[k][0],uv[k][1])))}
  // doboz, enyhén letört élekkel (bev), a textúra futása a leghosszabb él mentén
  box(m,x0,y0,z0,x1,y1,z1,{bev=0,col=false,long=null}={}){if(x1-x0<1e-4||y1-y0<1e-4||z1-z0<1e-4)return;const S=[x1-x0,y1-y0,z1-z0],L=long??S.indexOf(Math.max(...S)),wd=/wood|plain/.test(m),ou=this.r()*3,ov=this.r()*3;
    this.part((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,()=>{const uv=(p,ax)=>{const o=[0,1,2].filter(i=>i!==ax);let[a,b]=o;if(wd&&a===L)[a,b]=[b,a];else if(!wd&&b!==1&&a===1)[a,b]=[b,a];return[p[a]+ou,p[b]+ov]};
      const F=(ax,s,q)=>{const n=[0,0,0];n[ax]=s;const P=q.map(p=>p.map((v,i)=>i===ax?v:v+(v===[x0,y0,z0][i]?bev:-bev)));this.quad(m,...P,P.map(p=>uv(p,ax)),n)};
      F(2,1,[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]]);F(2,-1,[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]]);F(0,1,[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]);F(0,-1,[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]);F(1,1,[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]);F(1,-1,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]);
      if(bev){const X=[x0,x1],Y=[y0,y1],Z=[z0,z1],g=i=>i?-bev:bev,s=i=>i?1:-1,k=.7071;const e=(a,b,c,d,n)=>{t2.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);t3.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);if(t2.cross(t3).dot(t1.set(...n))<0)[b,d]=[d,b];this.quad(m,a,b,c,d,[a,b,c,d].map(p=>uv(p,L===0?1:0)),n)};
        for(let i=0;i<2;i++)for(let j=0;j<2;j++){e([X[i]+g(i),Y[j],z0+bev],[X[i]+g(i),Y[j],z1-bev],[X[i],Y[j]+g(j),z1-bev],[X[i],Y[j]+g(j),z0+bev],[s(i)*k,s(j)*k,0]);e([x0+bev,Y[i]+g(i),Z[j]],[x1-bev,Y[i]+g(i),Z[j]],[x1-bev,Y[i],Z[j]+g(j)],[x0+bev,Y[i],Z[j]+g(j)],[0,s(i)*k,s(j)*k]);e([X[i]+g(i),y0+bev,Z[j]],[X[i]+g(i),y1-bev,Z[j]],[X[i],y1-bev,Z[j]+g(j)],[X[i],y0+bev,Z[j]+g(j)],[s(i)*k,0,s(j)*k])}
        const B=this.bk(m);for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let l=0;l<2;l++){const n=[s(i)*.577,s(j)*.577,s(l)*.577],a=this.vtx(B,X[i]+g(i),Y[j]+g(j),Z[l],...n,ou,ov),b=this.vtx(B,X[i],Y[j]+g(j),Z[l]+g(l),...n,ou,ov),c=this.vtx(B,X[i]+g(i),Y[j],Z[l]+g(l),...n,ou,ov);(i+j+l)%2?B.i.push(a,b,c):B.i.push(a,c,b)}}});
    if(col)this.block(x0,z0,x1,z1,y0,y1)}
  block(x0,z0,x1,z1,y0=-1,y1=9){if(this.M){const a=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(p=>t1.set(p[0],0,p[1]).applyMatrix4(this.M).toArray());x0=Math.min(...a.map(p=>p[0]));x1=Math.max(...a.map(p=>p[0]));z0=Math.min(...a.map(p=>p[2]));z1=Math.max(...a.map(p=>p[2]));const d=this.M.elements[13];y0+=d;y1+=d}
    this.col.push([Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),y0,y1])}
  // forgástest: prof = [[r,y],...]
  lathe(m,x,z,prof,n=16,{smooth=true,a0=0,a1=Math.PI*2,flat=false}={}){const ys=prof.map(p=>p[1]);this.part(x,(Math.min(...ys)+Math.max(...ys))/2,z,()=>{const B=this.bk(m);let L=0;for(let j=0;j<prof.length-1;j++){const[r0,y0]=prof[j],[r1,y1]=prof[j+1],h=Math.hypot(r1-r0,y1-y0);if(h<1e-5)continue;const nr=(y1-y0)/h,ny=(r0-r1)/h,ids=[];
      const N=(k,rr)=>{if(!smooth)return[nr,ny];const p=k===0?j-1:j+1;const q=prof[p],w=prof[p+1];if(!q||!w)return[nr,ny];const l=Math.hypot(w[0]-q[0],w[1]-q[1])||1,a=(w[1]-q[1])/l,b=(q[0]-w[0])/l;if(a*nr+b*ny<.6)return[nr,ny];const s=Math.hypot(a+nr,b+ny);return[(a+nr)/s,(b+ny)/s]},n0=N(0),n1=N(1);
      for(let i=0;i<=n;i++){const add=(a,na)=>{const c=Math.cos(a),s=Math.sin(a),cn=Math.cos(na),sn=Math.sin(na);ids.push(this.vtx(B,x+c*r0,y0,z+s*r0,cn*n0[0],n0[1],sn*n0[0],a*Math.max(r0,r1,.05),L),this.vtx(B,x+c*r1,y1,z+s*r1,cn*n1[0],n1[1],sn*n1[0],a*Math.max(r0,r1,.05),L+h))},a=a0+(a1-a0)*i/n;if(flat){const h2=(a1-a0)/n/2;if(i>0)add(a,a-h2);if(i<n)add(a,a+h2)}else add(a,a)}
      const st=flat?4:2;for(let i=0;i<n;i++){const k=i*st;B.i.push(ids[k],ids[k+1],ids[k+2],ids[k+1],ids[k+3],ids[k+2])}L+=h}})}
  cyl(m,x,y0,z,r0,r1,h,n=12,o={}){this.lathe(m,x,z,[...(o.bottom?[[0,y0]]:[]),[r0,y0],[r1,y0+h],...(o.top===false?[]:[[0,y0+h]])],n,{smooth:false,...o})}
  beam(m,a,b,w,h=w,o={}){const A=V(...a),D=V(...b).sub(A),l=D.length();D.normalize();const up=Math.abs(D.y)>.98?V(1,0,0):V(0,1,0),X=up.clone().cross(D).normalize(),Y=D.clone().cross(X),M=new THREE.Matrix4().makeBasis(X,Y,D).setPosition(A);if(this.M)M.premultiply(this.M);this.with({M},()=>this.box(m,-w/2,-h/2,0,w/2,h/2,l,{bev:Math.min(w,h)*.08,long:2,...o}))}
  geom(m,g,{M=null,uv=1}={}){const G=g,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv,c=G.attributes.color,sv=this.M;if(M)this.M=sv?sv.clone().multiply(M):M;G.computeBoundingBox();const k=G.boundingBox.getCenter(V());
    this.part(k.x,k.y,k.z,()=>{const B=this.bk(m),o=B.p.length/3;for(let i=0;i<p.count;i++)this.vtx(B,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),u?u.getX(i)*uv:0,u?u.getY(i)*uv:0,c?[c.getX(i)*this.tint[0],c.getY(i)*this.tint[1],c.getZ(i)*this.tint[2]]:null);
      if(G.index)for(let i=0;i<G.index.count;i++)B.i.push(o+G.index.getX(i));else for(let i=0;i<p.count;i++)B.i.push(o+i)});this.M=sv}
  extrude(m,shape,depth,M,seg=12,bevel=0){const g=new THREE.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:seg});if(bevel)g.translate(0,0,bevel);this.geom(m,g,{M});g.dispose()}
  // paraméteres felület rácson: f(u,v)->[x,y,z], a normál a szomszédokból
  surf(m,f,nu,nv,{uv=[1,1],flip=false,col=null}={}){const B=this.bk(m),P=[],id=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv));const g=(i,j)=>P[Math.min(nv,Math.max(0,j))*(nu+1)+Math.min(nu,Math.max(0,i))];
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=g(i+1,j),b=g(i-1,j),c=g(i,j+1),d=g(i,j-1);t2.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);t3.set(c[0]-d[0],c[1]-d[1],c[2]-d[2]);t2.cross(t3).normalize();if(flip)t2.negate();const n=t2.lengthSq()<.1?[0,1,0]:[t2.x,t2.y,t2.z];id.push(this.vtx(B,...g(i,j),...n,i/nu*uv[0],j/nv*uv[1],col?col(i/nu,j/nv):null))}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=id[j*(nu+1)+i],b=id[j*(nu+1)+i+1],c=id[(j+1)*(nu+1)+i],d=id[(j+1)*(nu+1)+i+1];flip?B.i.push(a,c,b,b,c,d):B.i.push(a,b,c,b,d,c)}}
  build(set,group,{cast=true}={}){const out={};for(const m in this.b){const B=this.b[m];if(!B.i.length)continue;const g=new THREE.BufferGeometry(),A=(n,a,k)=>g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),k));
      A('position',B.p,3);A('normal',B.n,3);A('uv',B.u,2);A('color',B.c,3);A('aEv',B.e,1);A('aC',B.q,4);g.setIndex(new THREE.BufferAttribute(B.p.length/3>65535?new Uint32Array(B.i):new Uint16Array(B.i),1));
      const k=m.replace(/~$/,'');if(!set[k])throw Error('nincs anyag: '+k);const M=new THREE.Mesh(g,set[k]);M.name=m;M.castShadow=cast&&k!=='glass'&&!m.endsWith('~');M.receiveShadow=true;M.customDepthMaterial=set[k].userData.opt.cut?set.dMat:set.dMat2;M.frustumCulled=false;if(k==='glass')M.renderOrder=3;group.add(M);out[m]=M}
    this.b={};return out}
}
