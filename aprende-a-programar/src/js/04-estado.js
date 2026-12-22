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
const robotOf=()=>GAME==='huerto'?store.robotH:GAME==='brawl'?store.robotB:GAME==='futbol'?store.robotF:GAME==='ciudad'?store.robotC:GAME==='robo2'?store.robot2:GAME==='mina'?store.robotM:GAME==='cocina'?store.robotK:GAME==='apr'?AP_ROBOT:store.robot;
const curStacks=()=>zone==='robot'?robotOf()[curPlayer]:codeFor(level)[curPlayer];
// mando con pocos botones (Fábrica, fase 2): level.mando = teclas que existen (o una lista por jugador);
// las demás «al presionar tecla» se apagan y «¿tecla … presionada?» dice que no → una tecla tiene que DECIDIR con «si»
const mandoDe=(pi=curPlayer)=>!level||!level.mando?null:Array.isArray(level.mando[0])?(level.mando[pi]||[]):level.mando;
const fueraDeMando=(key,pi=curPlayer)=>{const m=mandoDe(pi); return !!m&&!m.includes(key);};
// Cielo (Fase 3): «control pequeño»: cada evento («al presionar tecla», «al hacer clic en 🏁», «al recibir»…)
// lleva UN solo bloque y sin bloques adentro (si, repetir…). Lo que necesite más bloques se guarda en un
// bloque propio y el evento solo lo llama. Los «definir» no tienen límite.
const teclaLarga=st=>{ const top=st&&st.blocks&&st.blocks[0], d=top&&DEFS[top.type];
  if(!level||!level.teclaCorta||!d||!d.hat||top.type==='f_def'||top.type==='f_defp') return false;
  const b=st.blocks[1]; return st.blocks.length>2||(!!b&&!!DEFS[b.type]&&!!DEFS[b.type].c); };
const hatOff=(top,pi=curPlayer)=>!!top&&level&&((level.noKeys&&top.type==='tecla')||(top.type==='inicio'&&(level.sinInicioJ||[]).includes(pi))||(level.disabled||[]).includes(top.type)||(top.type==='tecla'&&((level.sinTeclasJ||[]).includes(pi)||fueraDeMando(top.args&&top.args.key,pi))));

