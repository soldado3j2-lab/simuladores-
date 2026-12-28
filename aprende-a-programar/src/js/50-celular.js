"use strict";
/* =========================================================
   CELULAR ACOSTADO (diciembre 2026, pedido del profesor) · se carga después de 48 y antes de 99-app.js
   body.cel = pantalla táctil, acostada y baja. En esa pantalla:
     - el nivel tiene dos vistas a pantalla entera: 🎯 Misión (juego + texto) y 🧩 Bloques (el editor);
     - al jugar, el juego ocupa todo el alto: ← → ↓ a la izquierda, ↑ y las acciones a la derecha
       (con dos jugadores: el 1 a la izquierda y el 2 a la derecha). ■ sale;
     - en una pausa de estación se vuelve solo a los bloques.
   Los estilos están en css/celular.css. En la computadora no cambia nada.
   ========================================================= */
const CEL={on:false,vista:'mision',pidioPantalla:false,parado:false};
const celMQ=q=>{try{return matchMedia(q).matches;}catch(e){return false;}};
// los monitores del juego van arriba: abajo están los botones
const celMonitorArriba=()=>CEL.on&&celJugando();
const celJugando=()=>!!playing&&!(typeof EST!=='undefined'&&EST.pausa);
function celAplicar(){
  const f=document.activeElement, escribe=f&&/^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName||'');
  if(TACTIL&&!escribe){   // con el teclado del celular abierto la pantalla se achica: no es que se haya girado
    CEL.on=celMQ('(orientation:landscape) and (max-height:540px)');
    CEL.parado=celMQ('(orientation:portrait) and (max-width:540px)');
  }
  const b=document.body.classList, L=$('level').classList;
  b.toggle('cel',CEL.on); b.toggle('cel-parado',CEL.parado);
  L.toggle('cel-bloques',CEL.vista==='bloques'); L.toggle('cel-jugando',celJugando());
  const cp=$('celPausa'); if(cp){ const p=AV.on&&AV.pausa; cp.textContent=p?'▶':'⏸'; cp.setAttribute('aria-label',p?'Seguir':'Pausa'); L.toggle('cel-av-pausa',!!p); }
  const m=$('celMision'), q=$('celBloques'); if(m){ m.classList.toggle('on',CEL.vista!=='bloques'); q.classList.toggle('on',CEL.vista==='bloques'); }
}
function celVista(v){ CEL.vista=v; celAplicar(); if(CEL.on&&v==='bloques') renderWorkspace(); }
// pantalla completa (Android). En iPhone el navegador no lo permite: ahí sirve «Agregar a inicio».
const celPuedePantalla=()=>!!document.documentElement.requestFullscreen;
function celPantalla(si){
  try{
    if(!si){ if(document.fullscreenElement) document.exitFullscreen(); return; }
    if(document.fullscreenElement||!celPuedePantalla()) return;
    document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>{ try{ const r=screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape'); if(r&&r.catch) r.catch(()=>{}); }catch(e){} }).catch(()=>{});
  }catch(e){}
}
/* --- botones de juego --- */
const CEL_ICO={saltar:'saltar',dsalto:'saltar 2',pegar:'pegar',agarrar:'coger',coger:'coger',agachar:'agachar',linterna:'linterna',escudo:'escudo',planear:'planear',dash:'impulso',decir:'decir',pw_orbe:'orbe',pw_portal:'portal',pw_viajar:'viajar',subir:'subir',bajar:'bajar'};
// qué hace una tecla: la primera acción conocida de su programa (o el nombre del bloque propio)
function celQueHace(pi,k){
  let r='';
  const ve=b=>{ if(!b||r) return; if(CEL_ICO[b.type]) r=CEL_ICO[b.type]; else if((b.type==='f_call'||b.type==='f_callp')&&b.args&&b.args.name) r=String(b.args.name); else if(b.type==='mover'&&!k.startsWith('Arrow')){ const n=Number(b.args&&b.args.n)||0; r=Math.abs(n)>5?'correr':n<0?'←':'→'; } (b.body||[]).forEach(ve); (b.body2||[]).forEach(ve); };
  for(const st of stacksOf(pi)){ const t=st.blocks&&st.blocks[0]; if(t&&t.type==='tecla'&&t.args.key===k) st.blocks.slice(1).forEach(ve); if(r) break; }
  return r.slice(0,22);
}
function celTeclas(pi){
  const u=new Set(), ve=b=>{ if(!b) return; if(b.type==='stecla'&&b.args&&b.args.key) u.add(b.args.key); ve(b.cond); if(b.argBlocks) for(const k in b.argBlocks) ve(b.argBlocks[k]); (b.body||[]).forEach(ve); (b.body2||[]).forEach(ve); };
  for(const st of stacksOf(pi)){ const t=st.blocks&&st.blocks[0]; if(!t) continue; if(t.type==='tecla'){ if(hatOff(t,pi)) continue; u.add(t.args.key); } st.blocks.forEach(ve); }
  return KEYS.map(k=>k[0]).filter(k=>u.has(k)&&!(level.mando&&!level.mando.includes(k)));
}
function celBoton(k,pi){
  const b=document.createElement('button'), f={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'}[k], q=celQueHace(pi,k);
  b.type='button'; b.className='tp-btn cel-btn'+(f?' flecha':''); b.dataset.k=k; b.dataset.j=pi;
  const t=document.createElement('b'); t.textContent=f||{Space:'esp.',ShiftLeft:'⇧',ShiftRight:'⇧'}[k]||KEYNAME[k]||k; b.appendChild(t);
  if(q&&!(k==='ArrowLeft'||k==='ArrowRight')){ const s=document.createElement('small'); s.textContent=q; b.appendChild(s); }
  b.setAttribute('aria-label',(KEYNAME[k]||k)+(q?': '+q:''));
  const suelta=()=>{ if(!b.classList.contains('on')) return; b.classList.remove('on'); releaseKey(k); };
  b.addEventListener('pointerdown',e=>{ e.preventDefault(); try{b.setPointerCapture(e.pointerId);}catch(_){} if(!playing) return; b.classList.add('on'); pressKey(k); });
  for(const ev of ['pointerup','pointercancel','lostpointercapture']) b.addEventListener(ev,suelta);
  b.addEventListener('contextmenu',e=>e.preventDefault());
  return b;
}
/* --- Crear nivel: «🗺️ Nivel» y «🧰 Piezas» en vez de Misión y Bloques, y una columna con la pieza elegida --- */
function celNombres(){ const c=$('level').classList.contains('ed-crear'), m=$('celMision'), q=$('celBloques'); if(!m) return; m.textContent=c?'🗺️ Nivel':'🎯 Misión'; q.textContent=c?'🧰 Piezas':'🧩 Bloques'; }
function celCrear(){
  const c=$('celCrear'); if(!c||!level||!level.editor) return;
  const t=edDatos().t, el=document.querySelector(`#edCrear [data-p="${CSS.escape(edPieza)}"]`), arte=el&&el.querySelector('img,.ed-emoji');
  const vis=t==='alto'?[['▲',0,-320],['▼',0,320]]:t==='corto'?[]:[['◀',-400,0],['▶',400,0]];
  c.innerHTML='<button type="button" class="cel-pieza" id="celPieza"></button><button type="button" class="pill" id="celBorra">🧽 Borrar</button>'+(vis.length?`<div class="cel-vista">${vis.map(v=>`<button type="button" class="pill" data-v="${v[1]},${v[2]}" aria-label="Mover la vista">${v[0]}</button>`).join('')}</div>`:'')+'<small>Toca el nivel para poner la pieza</small>';
  if(arte) $('celPieza').appendChild(arte.cloneNode(true)); const s=document.createElement('span'); s.textContent='Cambiar pieza'; $('celPieza').appendChild(s);
  $('celPieza').onclick=()=>celVista('bloques'); $('celBorra').classList.toggle('on',edPieza==='.');
  $('celBorra').onclick=()=>{ const b=document.querySelector('#edCrear [data-p="."]'); if(b) b.click(); };
  c.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ const [x,y]=b.dataset.v.split(',').map(Number); edMoverVista(x,y); });
}
let celFirma='';
function celPad(){
  const box=$('celPad'); if(!box||!level) return;
  const hay=CEL.on&&celJugando()&&!(AV.on&&AV.pausa)&&$('level').classList.contains('active')&&!level.noKeys;
  box.classList.toggle('oculto',!hay); if(!hay){ celFirma=''; box.innerHTML=''; return; }
  const dos=(level.players||1)>1, K=dos?[celTeclas(0),celTeclas(1)]:[celTeclas(0)];
  const firma=JSON.stringify([K,K.map((ks,pi)=>ks.map(k=>celQueHace(pi,k)))]); if(firma===celFirma) return; celFirma=firma;
  box.innerHTML='';
  if(!K.some(k=>k.length)){ if(!K.some((k,pi)=>stacksOf(pi).length)) box.innerHTML='<p class="cel-nada">🧩 Tu robot todavía no tiene teclas: toca ■ y prográmalo en Bloques</p>'; return; }
  const lado=(cls,ks,pi)=>{ const d=document.createElement('div'); d.className='cel-lado '+cls; ks.forEach(k=>d.appendChild(celBoton(k,pi))); box.appendChild(d); };
  const ord=(ks,o)=>ks.slice().sort((a,b)=>{const x=o.indexOf(a),y=o.indexOf(b); return (x<0?9:x)-(y<0?9:y);});
  if(dos) K.forEach((ks,pi)=>lado((pi?'der':'izq')+' dos',pi?ord(ks,['KeyD','KeyA','KeyW','KeyS']):ord(ks,['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']),pi));   // la derecha se llena desde la esquina
  else { const iz=['ArrowLeft','ArrowRight'];
    lado('izq',ord(K[0].filter(k=>iz.includes(k)),iz),0);
    const de=ord(K[0].filter(k=>!iz.includes(k)),['ArrowUp','KeyX','ArrowDown','Space','KeyC']); lado('der'+(de.length>6?' muchos':''),de,0); }
}
(function(){
  if(!TACTIL) return;
  const bar=$('btnPlay').parentNode, L=$('level');
  const seg=document.createElement('div'); seg.className='cel-seg'; seg.innerHTML='<button type="button" class="pill" id="celMision">🎯 Misión</button><button type="button" class="pill" id="celBloques">🧩 Bloques</button>';
  bar.insertBefore(seg,$('btnSound')); $('celMision').onclick=()=>celVista('mision'); $('celBloques').onclick=()=>celVista('bloques');
  const pad=document.createElement('div'); pad.id='celPad'; pad.className='cel-pad oculto'; L.appendChild(pad);
  const sal=document.createElement('div'); sal.className='cel-salir'; sal.innerHTML='<button type="button" id="celStop" aria-label="Detener">■</button><button type="button" id="celPausa" aria-label="Pausa">⏸</button>'; L.appendChild(sal);
  $('celStop').onclick=()=>{ if(AV.on) $('lvBack').click(); else $('btnPlay').click(); }; $('celPausa').onclick=()=>{ const b=$('btnAvPausa'); if(b) b.click(); };
  const pau=avPausa; avPausa=function(){ const r=pau.apply(this,arguments); celAplicar(); celPad(); return r; };
  const cc=document.createElement('div'); cc.id='celCrear'; cc.className='cel-crear'; $('mission').parentNode.appendChild(cc);
  const pn=edPanel; edPanel=function(){ const r=pn.apply(this,arguments); celCrear(); return r; };
  const mo=edAplicarModo; edAplicarModo=function(){ const r=mo.apply(this,arguments); celNombres(); return r; };
  // al elegir una pieza se pasa solo al nivel para ponerla
  document.addEventListener('click',e=>{ if(CEL.on&&e.target.closest&&e.target.closest('#edCrear [data-p]')){ celVista('mision'); celCrear(); } });
  const gira=document.createElement('div'); gira.id='celGira'; gira.className='cel-gira'; gira.innerHTML='<div><span aria-hidden="true">📱</span><h3>Gira tu celular</h3><p>Code Island se juega mejor con el celular acostado.</p><button type="button" class="pill">Seguir así</button></div>';
  gira.querySelector('button').onclick=()=>document.body.classList.add('cel-asi'); L.appendChild(gira);
  if(celPuedePantalla()) for(const id of ['btnSound','btnMiRobot']){ const b=document.createElement('button'); b.type='button'; b.className=(id==='btnSound'?'pill':'ghost')+' cel-full'; b.textContent='⛶'; b.title='Pantalla completa'; b.setAttribute('aria-label','Pantalla completa'); b.onclick=()=>celPantalla(!document.fullscreenElement); $(id).parentNode.insertBefore(b,$(id)); }
  // al jugar por primera vez en el celular acostado se pide la pantalla completa (una sola vez: si la quitan, no insiste)
  $('btnPlay').addEventListener('click',()=>{ if(CEL.on&&!CEL.pidioPantalla){ CEL.pidioPantalla=true; celPantalla(true); } });
  let antes=false;
  const up=updatePlayBtn; updatePlayBtn=function(){ const r=up.apply(this,arguments); try{
    const pausa=playing&&typeof EST!=='undefined'&&EST.pausa; if(pausa&&!antes) CEL.vista='bloques'; antes=pausa;   // estación: a programar
    celAplicar(); celPad(); }catch(e){} return r; };
  const ol=openLevel; openLevel=function(){ CEL.vista='mision'; const r=ol.apply(this,arguments); celAplicar(); return r; };
  for(const ev of ['resize','orientationchange']) window.addEventListener(ev,()=>{ celAplicar(); celPad(); });
  document.addEventListener('focusout',()=>setTimeout(celAplicar,350));
  setInterval(()=>{ if(CEL.on) celPad(); },400);
  // si llega una llamada o se cambia de app, ninguna tecla queda apretada
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) for(const k of [...keysDown]) releaseKey(k); });
  celAplicar();
})();
