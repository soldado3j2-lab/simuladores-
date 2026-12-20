"use strict";
/* =========================================================
   DESHACER Y REHACER EN LA HOJA DE BLOQUES (pedido del profesor, diciembre 2026)
   - Botones «↶ Deshacer» y «↷ Rehacer» en la barra del editor; Ctrl+Z, Ctrl+Y y Ctrl+Shift+Z
     (con el juego parado y fuera de un campo de texto, que tiene su propio deshacer).
   - Cada hoja tiene su historia: juego + zona («Mi robot» o «Este nivel») + nivel + jugador.
     Se guarda una foto (JSON) de la hoja y de sus cajones cada vez que save() la cambia.
   - Al abrir un nivel la historia se borra: así no se puede «deshacer» el borrado del
     Nivel 1 (que empieza vacío a propósito) ni volver al programa de otra misión.
   - Solo vive en memoria (no se sube ni se guarda): al recargar la página empieza vacía.
   ========================================================= */
const DESH={hist:new Map(), max:60, quieto:false};
const deshClave=()=>level?[GAME,zone,zone==='robot'?'':level.id,curPlayer].join('|'):'';
function deshFoto(){
  const c=store.cajones&&level&&typeof cajClave==='function'?store.cajones[cajClave()]:undefined;
  return JSON.stringify({s:curStacks(),c:c===undefined?null:c});
}
const deshNum=f=>String(f).replace(/"(-?\d+(?:\.\d+)?)"/g,'$1');
function deshDe(k){ let h=DESH.hist.get(k); if(!h){ h={atras:[],adelante:[],ultima:null,campo:null,t:0}; DESH.hist.set(k,h); } return h; }
const deshEditando=()=>!!level&&$('level').classList.contains('active');
// después de cada save(): si la hoja cambió, la foto anterior pasa a «atrás»
function deshAnotar(){
  if(!deshEditando()) return;
  const h=deshDe(deshClave()), f=deshFoto();
  if(h.ultima===null){ h.ultima=f; deshBotones(); return; }
  if(DESH.quieto) return;   // mientras se dibuja la hoja: el cambio se anota en el save() que viene después
  if(f===h.ultima) return;
  if(deshNum(f)===deshNum(h.ultima)){ h.ultima=f; return; }   // solo cambió «9» por 9 al salir del campo: no es otro paso
  // escribiendo en un campo de un bloque: los cambios seguidos (cada tecla) cuentan como un solo paso
  const ae=document.activeElement, escribiendo=!!(ae&&/^(INPUT|SELECT)$/.test(ae.tagName)&&wsInner.contains(ae));
  if(escribiendo&&h.campo===ae&&Date.now()-h.t<1500&&h.atras.length){ h.ultima=f; h.t=Date.now(); h.adelante.length=0; deshBotones(); return; }
  h.campo=escribiendo?ae:null; h.t=Date.now();
  h.atras.push(h.ultima); if(h.atras.length>DESH.max) h.atras.shift();
  h.adelante.length=0; h.ultima=f; deshBotones();
}
function deshPoner(f){
  const o=JSON.parse(f), arr=curStacks();
  arr.length=0; for(const st of o.s) arr.push(st);   // el mismo arreglo del store: «Mi robot» o el código del nivel
  if(level&&typeof cajClave==='function'){
    if(!store.cajones||typeof store.cajones!=='object') store.cajones={};
    if(o.c===null) delete store.cajones[cajClave()]; else store.cajones[cajClave()]=o.c;
  }
  DESH.quieto=true;
  try{ renderWorkspace(); save(); } finally { DESH.quieto=false; }
  deshDe(deshClave()).ultima=deshFoto(); deshBotones();
}
function deshacer(){
  if(!deshEditando()||playing) return false;
  const h=deshDe(deshClave()); if(!h.atras.length){ deshBotones(); return false; }
  h.adelante.push(h.ultima===null?deshFoto():h.ultima);
  deshPoner(h.atras.pop()); return true;
}
function rehacer(){
  if(!deshEditando()||playing) return false;
  const h=deshDe(deshClave()); if(!h.adelante.length){ deshBotones(); return false; }
  h.atras.push(h.ultima===null?deshFoto():h.ultima);
  deshPoner(h.adelante.pop()); return true;
}
function deshBotones(){
  const h=level?DESH.hist.get(deshClave()):null, a=$('btnDeshacer'), b=$('btnRehacer');
  if(a) a.disabled=!h||!h.atras.length;
  if(b) b.disabled=!h||!h.adelante.length;
}

/* --- conexiones --- */
(function(){
  const bar=document.querySelector('#level .ed-bar'); if(!bar) return;
  const box=document.createElement('div'); box.className='desh';
  box.innerHTML='<button type="button" class="mini" id="btnDeshacer" title="Deshacer el último cambio (Ctrl+Z)" aria-label="Deshacer">↶ Deshacer</button><button type="button" class="mini" id="btnRehacer" title="Rehacer (Ctrl+Y)" aria-label="Rehacer">↷</button>';
  bar.insertBefore(box,$('btnClear'));
  $('btnDeshacer').onclick=()=>deshacer();
  $('btnRehacer').onclick=()=>rehacer();
  deshBotones();
})();
const saveSinDeshacer=save;
save=function(){ saveSinDeshacer(); try{ deshAnotar(); }catch(e){} };
const renderWorkspaceSinDeshacer=renderWorkspace;
// al dibujar una hoja por primera vez se toma su foto inicial; lo que se guarde mientras se dibuja (cajones) se anota en el save() de después
renderWorkspace=function(){
  const q=DESH.quieto; DESH.quieto=true;
  try{ renderWorkspaceSinDeshacer(); } finally { DESH.quieto=q; }
  if(deshEditando()){ const h=deshDe(deshClave()); if(h.ultima===null) h.ultima=deshFoto(); }
  deshBotones();
};
const openLevelSinDeshacer=openLevel;
openLevel=function(lv,i){ const r=openLevelSinDeshacer(lv,i); DESH.hist.clear(); deshAnotar(); deshBotones(); return r; };
window.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||e.altKey||e.code!=='KeyZ'&&e.code!=='KeyY') return;
  if(!deshEditando()||playing||!$('modal').classList.contains('hidden')) return;
  const tag=e.target&&e.target.tagName;
  if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA') return;   // el campo de texto usa su propio deshacer
  e.preventDefault();
  if(e.code==='KeyY'||e.shiftKey) rehacer(); else deshacer();
});
