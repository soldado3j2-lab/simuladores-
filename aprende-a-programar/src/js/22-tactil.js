"use strict";
/* =========================================================
   BOTONES TÁCTILES (celular y tableta)
   En pantallas táctiles aparece una fila de botones debajo del
   escenario: uno por cada tecla que el programa usa («al presionar
   tecla …» o «¿tecla … presionada?»). Cada botón presiona la tecla
   mientras se mantiene el dedo encima (pressKey / releaseKey).
   ========================================================= */
const TACTIL=(()=>{try{return matchMedia('(pointer:coarse)').matches||('ontouchstart' in window)||/[?&]tactil/.test(location.search);}catch(e){return false;}})();
let tpFirma='';
function tpTeclas(){
  if(!level||level.noKeys||!$('level').classList.contains('active')) return [];
  const usadas=new Set();
  const walk=b=>{if(!b) return; if((b.type==='tecla'||b.type==='stecla')&&b.args&&b.args.key) usadas.add(b.args.key); walk(b.cond); if(b.argBlocks) for(const k in b.argBlocks) walk(b.argBlocks[k]); (b.body||[]).forEach(walk); (b.body2||[]).forEach(walk);};
  const n=Math.max(1,level.players||1);
  for(let pi=0;pi<n;pi++) for(const st of stacksOf(pi)) (st.blocks||[]).forEach(walk);
  const orden=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'], pos=k=>{const i=orden.indexOf(k); return i<0?9:i;};   // ← antes de →
  return KEYS.map(k=>k[0]).filter(k=>usadas.has(k)).sort((a,b)=>pos(a)-pos(b));
}
function tpPintar(){
  const box=$('touchpad'); if(!box) return;
  const ks=tpTeclas(), firma=ks.join(',');
  box.classList.toggle('oculto',!ks.length);
  box.classList.toggle('activo',!!playing);   // celular acostado: los botones flotan sobre el juego solo mientras se juega
  if(firma===tpFirma) return; tpFirma=firma;
  box.innerHTML='';
  for(const k of ks){
    const b=document.createElement('button'); b.type='button'; b.className='tp-btn'+(k.startsWith('Arrow')?' flecha':'');
    b.textContent=(KEYS.find(x=>x[0]===k)||[k,k])[1];
    const soltar=()=>{releaseKey(k); b.classList.remove('on');};
    b.addEventListener('pointerdown',e=>{e.preventDefault(); try{b.setPointerCapture(e.pointerId);}catch(_){} if(!playing) return; pressKey(k); b.classList.add('on');});
    b.addEventListener('pointerup',soltar); b.addEventListener('pointercancel',soltar); b.addEventListener('lostpointercapture',soltar);
    b.addEventListener('contextmenu',e=>e.preventDefault());
    box.appendChild(b);
  }
}
(function(){
  if(!TACTIL) return;
  const box=document.createElement('div'); box.id='touchpad'; box.className='touchpad oculto';
  const stage=$('game').parentNode; stage.insertBefore(box,stage.querySelector('.legend'));
  document.body.classList.add('tactil');
  setInterval(tpPintar,400);
})();
