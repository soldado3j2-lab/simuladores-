"use strict";
/* Estrella de programador ⭐ (fase 7 de docs/PLAN-ROBO.md).
   Es una estrella extra por nivel: se gana si el programa USÓ (los bloques corrieron de verdad) el concepto de su isla.
   No hace falta para ganar el nivel; premia programar bien.
   10-motor.js anota en PROG_USO cada bloque que corre (execStack, execBlock, cond y evalRep),
   y finishLevel llama a progRevisar. Se guarda en store.prog[id] y cuenta en el avatar y en el ranking. */
const PROG_USO=new Set();
const PROG_CONCEPTO={
  pradera:{que:'eventos',como:'programa y usa al menos 3 teclas distintas',ok:u=>[...u].filter(t=>t.startsWith('tecla:')).length>=3},
  cueva:{que:'tiempo y mensajes',como:'usa «esperar», «al hacer clic en ▶» o un mensaje',tipos:['esperar','inicio','msg_send']},
  hielo:{que:'bucles',como:'usa un bucle: «repetir» o «por siempre»',tipos:['repetir','siempre']},
  fabrica:{que:'condiciones',como:'usa una condición: «si» o «si… si no»',tipos:['si','sisino']},
  npc:{que:'lógica',como:'usa «y», «o», «no», «<», «>» o «=»',tipos:['op_and','op_or','op_not','op_lt','op_gt','op_eq']},
  desierto:{que:'repetir hasta que',como:'usa «repetir hasta que»',tipos:['hasta']},
  neon:{que:'variables y operaciones',como:'usa tu propia variable («fijar» o «cambiar») o una operación (+ − ×)',tipos:['v_set','v_chg','op_add','op_sub','op_mul','op_rand']},
  cielo:{que:'bloques propios',como:'usa un bloque propio (definido por ti)',tipos:['f_call','f_callp']},
};
function progAnota(b){ if(b&&b.type){ PROG_USO.add(b.type); if(b.type==='tecla'&&b.args) PROG_USO.add('tecla:'+b.args.key); } }
const progConcepto=lv=>GAME==='cocina'?(lv&&!lv.free?CO_CONCEPTO[lv.world]||null:null):GAME==='robo'&&lv&&!lv.free&&!lv.editor&&!lv.reto?PROG_CONCEPTO[lv.world]||null:null;
function progUsado(lv,uso){
  const c=progConcepto(lv); if(!c) return false; uso=uso||PROG_USO;
  return c.ok?c.ok(uso):c.tipos.some(t=>uso.has(t));
}
const progTiene=id=>!!(store.prog&&store.prog[id]);
const progCuenta=()=>store.prog?Object.keys(store.prog).filter(id=>store.prog[id]).length:0;
function progIco(gris,cls){
  const n=gris?'ico_estrella_programador_gris':'ico_estrella_programador';
  return typeof ILUS!=='undefined'&&ILUS[n]&&(typeof ARTE_ILUS==='undefined'||ARTE_ILUS.on)?`<img class="${cls||'prog-ico'}" src="${ILUS[n]}" alt="">`:(gris?'☆':'⭐');
}
// al ganar: la guarda y devuelve el párrafo para la ventana de victoria
function progRevisar(lv){
  const c=progConcepto(lv); if(!c) return '';
  const ya=progTiene(lv.id), ahora=progUsado(lv);
  if(ahora&&!ya){ if(!store.prog||typeof store.prog!=='object') store.prog={}; store.prog[lv.id]=true; save(); }
  if(ahora) return `<p class="gana-prog ok">${progIco(false)}<span><b>${ya?'Estrella de programador (ya la tenían)':'¡Estrella de programador!'}</b> Usaron ${esc(c.que)}.</span></p>`;
  if(ya) return `<p class="gana-prog ok">${progIco(false)}<span>La estrella de programador ya la tenían.</span></p>`;
  return `<p class="gana-prog">${progIco(true)}<span><b>Estrella de programador:</b> para ganarla, ${esc(c.como)}.</span></p>`;
}
// línea para la ficha del nivel en el mapa de la isla
function progFicha(lv){
  const c=progConcepto(lv); if(!c) return '';
  return progTiene(lv.id)?`<p class="ow-prog ok">${progIco(false)}<span>Estrella de programador ganada</span></p>`:`<p class="ow-prog">${progIco(true)}<span>Estrella de programador: ${esc(c.como)}</span></p>`;
}
