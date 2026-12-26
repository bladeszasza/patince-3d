export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export function rng(s){s>>>=0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// csempézhető, többoktávos értékzaj 0..1
export function fbm(size,cells,oct,seed){
  const out=new Float32Array(size*size);let amp=.5,sum=0;
  for(let o=0;o<oct;o++){
    const n=cells<<o,r=rng(seed+o*101),g=new Float32Array(n*n);for(let i=0;i<g.length;i++)g[i]=r();
    const st=n/size;
    for(let y=0;y<size;y++){const fy=y*st,y0=fy|0,ty=fy-y0,wy=ty*ty*(3-2*ty),a=y0%n*n,b=(y0+1)%n*n;
      for(let x=0;x<size;x++){const fx=x*st,x0=fx|0,tx=fx-x0,wx=tx*tx*(3-2*tx),c=x0%n,d=(x0+1)%n;
        const p=g[a+c]+(g[a+d]-g[a+c])*wx,q=g[b+c]+(g[b+d]-g[b+c])*wx;out[y*size+x]+=(p+(q-p)*wy)*amp}}
    sum+=amp;amp*=.5}
  for(let i=0;i<out.length;i++)out[i]/=sum;return out}
const P=(()=>{const r=rng(77),a=new Float32Array(4096);for(let i=0;i<4096;i++)a[i]=r();return a})();
export function noise2(x,y){const xi=Math.floor(x),yi=Math.floor(y),u=x-xi,v=y-yi,h=(i,j)=>P[((i*73+j*179)%4096+4096)%4096];
  const a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(h(xi,yi),h(xi+1,yi),a),lerp(h(xi,yi+1),h(xi+1,yi+1),a),b)}
