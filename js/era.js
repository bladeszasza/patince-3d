// Egy korszak összeállítása: falak, tető, padló, berendezés, saját anyagkészlettel (így két korszak egyszerre látszhat átváltáskor).
import * as THREE from 'three';
import {Builder} from './builder.js';
import {makeSet,newSet} from './materials.js';
import {buildShell} from './church.js';
import {buildInterior} from './interior.js';
import {LVL} from './plan.js';
export function makeEra(id,T){const u=newSet(),set=makeSet(T,u),B=new Builder(),R=new Builder(),F=new Builder(),I=new Builder(),cand=[];buildShell(id,B,R,F);const nw=B.col.length;buildInterior(id,I,cand);
  const g=new THREE.Group(),shell=new THREE.Group(),roof=new THREE.Group(),fl=new THREE.Group(),inn=new THREE.Group();g.add(shell,roof,fl,inn);const tops=B.tops||[];B.build(set,shell);R.build(set,roof);F.build(set,fl,{cast:false});I.build(set,inn);
  return{id,g,u,set,shell,roof,fl,inn,cand,tops,col:[...I.col],lv:LVL[id]}}
