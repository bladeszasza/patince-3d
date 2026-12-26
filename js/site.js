// A templom valódi helye és a modell tájolása. 1 egység = 1 méter, y felfelé.
// A hajó tengelye a modell x tengelye, az apszis +x felé néz; ez a valóságban kb. 72°-os irány (kelet-északkelet).
// A modell -z tengelye ezért nem pont északra, hanem 342°-ra néz. Pontosság: néhány méter és ±3°.
export const SITE={lat:47.739068,lon:18.297154,rot:18};
const D=Math.PI/180,MY=111195,MX=111320*Math.cos(SITE.lat*D),C=Math.cos(SITE.rot*D),S=Math.sin(SITE.rot*D);
export function fromLL(lat,lon){const e=(lon-SITE.lon)*MX,s=-(lat-SITE.lat)*MY;return[e*C-s*S,e*S+s*C]}
export function toLL(x,z){const e=x*C+z*S,s=-x*S+z*C;return[SITE.lat-s/MY,SITE.lon+e/MX]}
// földrajzi irányszög <-> a modell saját irányszöge (0 = a modell északa, 90 = +x)
export const toModel=b=>b+SITE.rot;export const toTrue=b=>b-SITE.rot;
