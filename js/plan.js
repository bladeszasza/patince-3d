// A templom méretei (m). Közölt alaprajz nincs: ezek saját becslések (OpenStreetMap-kontúr, légi felvétel, fényképek arányai).
// Hibahatár kb. ±0,3 m; lásd docs/kutatas.md, 6. pont.
export const P={XW:-3.55,XE:3.55,ZO:2.75,XI:2.7,ZI:1.9,EAVE:4.85,EA:4.5,AC:3.93,RO:2.2,RI:1.4,ST:.38,AI:.8,SPR:3.05,RISE:1.2,CEIL:4.3,PITCH:1.14,GAL:-1.02,GALY:2.42,FOUND:-1.95};
P.RIDGE=P.EAVE+P.ZO*P.PITCH;
export const ERAS=['r50','rom','bar','saj','ma'];
// padlószint, a talaj akkori mélysége a maihoz képest
export const LVL={r50:{f:-.25,g:.3,sanc:.17},rom:{f:-.22,g:.24,sanc:.1},bar:{f:.1,g:.06,sanc:.17},saj:{f:.1,g:0,sanc:.17},ma:{f:-.12,g:0,sanc:.12}};
// nyílások: at = helyzet a fal mentén (S,N: x; W: z; A: szög radiánban, + = dél); o = külső, i = belső körvonal
export const OP={
  slitE:{w:'A',at:0,k:'round',o:[.17,2.25,2.9],i:[.72,1.98,2.64]},
  slit1:{w:'S',at:-1.75,k:'round',o:[.17,2.95,3.75],i:[.74,2.68,3.58]},
  slit2:{w:'S',at:1.38,k:'round',o:[.17,2.95,3.75],i:[.74,2.68,3.58]},
  portal:{w:'S',at:-.45,k:'round',o:[1.02,-.3,1.55],i:[1.3,-.3,1.72],door:1},
  portal18:{w:'S',at:-.45,k:'round',o:[1.2,-.05,1.6],i:[1.45,.1,1.72],door:1},
  winW:{w:'S',at:-2.28,k:'flat',o:[.62,3.2,3.98],i:[.94,2.98,4.06]},
  winE:{w:'S',at:1.2,k:'seg',o:[.86,2.72,3.84],i:[1.26,2.38,3.86]},
  winA:{w:'A',at:1.02,k:'seg',o:[.5,2.02,2.62],i:[.82,1.8,2.7]},
  doorW:{w:'W',at:-.05,k:'flat',o:[1.24,-.02,2.0],i:[1.5,.1,2.12],door:1}};
export const HAS={r50:['slitE','slit1','slit2','portal'],rom:['slitE','slit1','slit2','portal'],bar:['winW','winE','winA','doorW','portal18'],saj:['winW','winE','winA','doorW'],ma:['winW','winE','winA','doorW']};
