"use strict";
/* =========================================================
   ESTADO GENERAL
   ========================================================= */
let level=null, levelIndex=-1, curPlayer=0, zone='robot';
const $=id=>document.getElementById(id);
const palette=$('palette'), workspace=$('workspace'), wsInner=$('wsInner'), dragLayer=$('dragLayer');

function codeFor(lv){
  if(!store.code[lv.id]) store.code[lv.id]=[[],[]];
  return store.code[lv.id];
}
let GAME='robo';
const robotOf=()=>GAME==='huerto'?store.robotH:GAME==='brawl'?store.robotB:GAME==='futbol'?store.robotF:GAME==='ciudad'?store.robotC:GAME==='robo2'?store.robot2:GAME==='mina'?store.robotM:store.robot;
const curStacks=()=>zone==='robot'?robotOf()[curPlayer]:codeFor(level)[curPlayer];
const hatOff=(top,pi=curPlayer)=>!!top&&level&&((level.noKeys&&top.type==='tecla')||(level.disabled||[]).includes(top.type)||(top.type==='tecla'&&(level.sinTeclasJ||[]).includes(pi)));

