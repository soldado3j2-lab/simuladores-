"use strict";
/* =========================================================
   CELULAR ACOSTADO (diciembre 2026, pedido del profesor) · se carga después de 48 y antes de 99-app.js
   body.cel = pantalla táctil, acostada y baja. En esa pantalla:
     - el nivel tiene dos vistas a pantalla entera: 🎯 Misión (juego + texto) y 🧩 Bloques (el editor);
     - al jugar, el juego ocupa todo el alto. El pulgar izquierdo mueve (vale toda la esquina, sin atinar)
       y el derecho salta, pega y lo demás; con dos jugadores, el 1 a la izquierda y el 2 a la derecha.
       ■ sale y ⚙ deja mover los botones y cambiar su tamaño (se guarda en este celular);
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
  for(const st of stacksOf(pi)){ const t=st.blocks&&st.blocks[0]; if(t&&t.type==='tecla'&&t.args.key===k){ st.blocks.slice(1).forEach(ve); if(r==='correr'&&st.blocks[1]&&st.blocks[1].type==='repetir') r='impulso'; } if(r) break; }
  return r.slice(0,22);
}
function celTeclas(pi){
  const u=new Set(), ve=b=>{ if(!b) return; if(b.type==='stecla'&&b.args&&b.args.key) u.add(b.args.key); ve(b.cond); if(b.argBlocks) for(const k in b.argBlocks) ve(b.argBlocks[k]); (b.body||[]).forEach(ve); (b.body2||[]).forEach(ve); };
  for(const st of stacksOf(pi)){ const t=st.blocks&&st.blocks[0]; if(!t) continue; if(t.type==='tecla'){ if(hatOff(t,pi)) continue; u.add(t.args.key); } st.blocks.forEach(ve); }
  return KEYS.map(k=>k[0]).filter(k=>u.has(k)&&!(level.mando&&!level.mando.includes(k)));
}
const CEL_DIBUJO={saltar:'⤴',subir:'⤴','saltar 2':'⤴',pegar:'👊',coger:'✋',agachar:'⤵',bajar:'⤵',linterna:'🔦',escudo:'🛡️',planear:'🪂',impulso:'💨',correr:'💨',decir:'💬',orbe:'⚡',portal:'🌀',viajar:'🌀'};
/* Dónde va cada botón: [x desde su lado, y desde abajo, tamaño], al centro. Los pulgares no se mueven: lo que más
   se usa va grande en la esquina y lo demás alrededor. */
const CEL_POS={
  mover:{ArrowLeft:[52,40,84],ArrowRight:[144,40,84]}, correr:[[146,110,56],[82,110,56],[146,170,52]],
  salta:[52,50,86], pega:[141,40,70],
  otras:[[118,111,56],[48,130,56],[208,37,56],[182,100,56],[112,174,54],[46,193,54],[175,163,54],[42,254,50],[104,234,50],[164,223,50],[236,150,50]],
  dos:[[36,38,62],[104,38,62],[174,44,66],[38,103,54],[100,103,54],[162,113,54],[38,164,52],[100,164,52],[162,174,52]],
};
/* Lo que cada quien acomodó: {t:tamaño, p:{«jugadores+tecla»:[x,y]}} */
const CEL_LS='robomisiones_celular';
let celGusto=(()=>{ try{ const g=JSON.parse(localStorage.getItem(CEL_LS)||'{}')||{}, p={}; for(const k in g.p||{}){ const v=g.p[k]; if(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)) p[k]=v; } return {t:Math.min(1.3,Math.max(.85,+g.t||1)),p}; }catch(e){ return {t:1,p:{}}; } })();
function celGuardar(){ try{ localStorage.setItem(CEL_LS,JSON.stringify(celGusto)); }catch(e){} }
let celBotones=[];   // {el,k,pi,der,x,y,r}: centro y radio en la pantalla
function celBoton(k,pi,der,pos,mov){
  const b=document.createElement('button'), f={ArrowLeft:'←',ArrowRight:'→'}[k], q=celQueHace(pi,k), quien=mov?'':q, t=document.createElement('b');
  b.type='button'; b.className='tp-btn cel-btn'+(mov?' mueve':'')+(k==='ArrowUp'||/^(saltar|subir)/.test(quien)?' salta':quien==='pegar'?' pega':'')+(pi?' j2':''); b.dataset.k=k; b.dataset.j=pi; b.tabIndex=-1;
  const tecla={Space:'esp.',ShiftLeft:'⇧',ShiftRight:'⇧',ArrowUp:'↑',ArrowDown:'↓'}[k]||KEYNAME[k]||k, dib=mov?(f||q):CEL_DIBUJO[quien]||(k==='ArrowUp'&&quien?'⤴':'');
  t.textContent=dib||tecla; b.appendChild(t);
  if(!mov&&quien){ const s=document.createElement('small'); s.textContent=quien; b.appendChild(s); }
  if(!mov&&dib){ const e=document.createElement('i'); e.textContent=tecla; b.appendChild(e); }   // la tecla de su programa
  b.setAttribute('aria-label',(KEYNAME[k]||k)+(q?': '+q:''));
  const id=((level.players||1)>1?'2':'1')+pi+k, mio=celGusto.p[id], W=innerWidth, H=innerHeight, e=celTam();
  const d=Math.max(44,pos[2]*e), ancho=mov&&(level.players||1)<2?d+6:d, alto=mov&&(level.players||1)<2?Math.max(44,d-16):d;
  const borde=Math.max(0,(der?CEL.sr:CEL.sl)||0);
  let x=(mio?mio[0]:pos[0]*e)+borde, y=mio?mio[1]:pos[1]*e;
  x=Math.min(W-ancho/2-2,Math.max(ancho/2+2,x)); y=Math.min(H-alto/2-2,Math.max(alto/2+2,y));
  const o={el:b,id,k,pi,der,mov,x:der?W-x:x,y:H-y,r:d/2,ancho,alto}; celPoner(o); celBotones.push(o); return b;
}
function celPoner(o){ const s=o.el.style; s.width=o.ancho+'px'; s.height=o.alto+'px'; s.left=(o.x-o.ancho/2)+'px'; s.top=(o.y-o.alto/2)+'px'; }
// en pantallas bajas el tamaño no pasa de lo que cabe
let celMaxY=0, celAncho=0; const celTam=()=>Math.min(celGusto.t,Math.max(.85,Math.min((innerHeight-6)/Math.max(200,celMaxY),(innerWidth-(CEL.sl||0)-(CEL.sr||0)-12)/Math.max(300,celAncho))));
let celFirma='';
function celPad(){
  const box=$('celPad'); if(!box||!level) return;
  const hay=CEL.on&&celJugando()&&!(AV.on&&AV.pausa)&&$('level').classList.contains('active')&&!level.noKeys;
  box.classList.toggle('oculto',!hay); if(!hay){ if(celFirma){ celFirma=''; celSoltarTodo(); box.innerHTML=''; celBotones=[]; if(CEL.ajuste) celAjustar(false); } return; }
  const dos=(level.players||1)>1, K=dos?[celTeclas(0),celTeclas(1)]:[celTeclas(0)];
  const firma=JSON.stringify([K,K.map((ks,pi)=>ks.map(k=>celQueHace(pi,k))),innerWidth,innerHeight,celGusto]); if(firma===celFirma) return; celFirma=firma;
  celSoltarTodo(); box.innerHTML=''; celBotones=[];
  const hayTeclas=K.some(k=>k.length); $('level').classList.toggle('cel-sin-teclas',!hayTeclas);
  if(!hayTeclas){ if(!K.some((k,pi)=>stacksOf(pi).length)) box.innerHTML='<p class="cel-nada">🧩 Tu robot todavía no tiene teclas: toca ■ y prográmalo en Bloques</p>'; return; }
  const sl=getComputedStyle($('celMide')); CEL.sl=parseFloat(sl.paddingLeft)||0; CEL.sr=parseFloat(sl.paddingRight)||0;   // zona de la cámara (notch)
  const ord=(ks,o)=>ks.slice().sort((a,b)=>{const x=o.indexOf(a),y=o.indexOf(b); return (x<0?99:x)-(y<0?99:y);}), plan=[];
  if(dos) K.forEach((ks,pi)=>{
    const mv=pi?['KeyD','KeyA']:['ArrowLeft','ArrowRight'], salta=ks.find(k=>!mv.includes(k)&&/^(saltar|subir)/.test(celQueHace(pi,k))), P=CEL_POS.dos.slice();
    mv.forEach((k,i)=>{ if(ks.includes(k)&&/^[←→]?$/.test(celQueHace(pi,k))) plan.push([k,pi,!!pi,P[i],true]); });
    const ya=plan.filter(x=>x[1]===pi).map(x=>x[0]); if(salta) plan.push([salta,pi,!!pi,P[2]]);
    const libres=P.slice(3).concat(salta?[]:[P[2]],mv.map((k,i)=>ya.includes(k)?null:P[i]).filter(Boolean));
    ks.filter(k=>k!==salta&&!ya.includes(k)).forEach((k,i)=>plan.push([k,pi,!!pi,libres[i]||P[P.length-1]]));
  }); else {
    let ks=K[0]; const saca=f=>{ const x=ks.filter(f); ks=ks.filter(k=>!x.includes(k)); return x; };
    saca(k=>k==='ArrowLeft'||k==='ArrowRight').forEach(k=>plan.push([k,0,false,CEL_POS.mover[k],true]));
    saca(k=>/^(correr|impulso)$/.test(celQueHace(0,k))).sort((a,b)=>a.startsWith('Shift')?-1:b.startsWith('Shift')?1:0).forEach((k,i)=>plan.push([k,0,false,CEL_POS.correr[Math.min(i,2)]]));   // correr va con el pulgar que mueve
    const salta=ks.includes('ArrowUp')?'ArrowUp':ks.find(k=>/^(saltar|subir)/.test(celQueHace(0,k))), pega=ks.find(k=>k!==salta&&celQueHace(0,k)==='pegar'), O=CEL_POS.otras.slice();
    if(salta) plan.push([salta,0,true,CEL_POS.salta]); else O.unshift(CEL_POS.salta);
    if(pega) plan.push([pega,0,true,CEL_POS.pega]); else O.unshift(CEL_POS.pega);
    ord(ks.filter(k=>k!==salta&&k!==pega),['ArrowDown','Space','KeyE','KeyZ','KeyP','KeyV','KeyD','KeyL','KeyC']).forEach((k,i)=>plan.push([k,0,true,O[Math.min(i,O.length-1)]]));
  }
  celMaxY=Math.max(...plan.map(x=>x[3][1]+x[3][2]/2)); const an=d=>Math.max(0,...plan.filter(x=>x[2]===d).map(x=>x[3][0]+x[3][2]/2+3)); celAncho=an(true)+an(false); for(const x of plan) box.appendChild(celBoton(...x));
}
/* --- los dedos: cada uno aprieta el botón más cercano y puede deslizarse a otro sin levantarse --- */
const celDedos=new Map();   // dedo → botón apretado
function celCual(x,y,ya){
  let m=null, md=1e9; for(const o of celBotones){ const d=Math.hypot(Math.max(0,Math.abs(x-o.x)-(o.ancho-o.alto)/2),y-o.y)-o.alto/2; if(d<md){ md=d; m=o; } }
  if(ya) return m&&md<=0?m:ya;                       // deslizando: cambia solo al entrar en otro botón
  if(md<=20) return m;
  if((level.players||1)<2&&x<innerWidth*.42&&y>innerHeight*.3){   // toda la esquina izquierda mueve
    const mv=celBotones.filter(o=>o.mov); if(mv.length) return mv.reduce((a,b)=>Math.abs(x-a.x)<=Math.abs(x-b.x)?a:b);
  }
  return null;
}
function celAprieta(o){ if([...celDedos.values()].filter(x=>x===o).length===1){ o.el.classList.add('on'); pressKey(o.k); try{ if(navigator.vibrate) navigator.vibrate(8); }catch(e){} } }
function celSuelta(o){ if(![...celDedos.values()].includes(o)){ o.el.classList.remove('on'); releaseKey(o.k); } }
function celSoltarTodo(){ const v=new Set(celDedos.values()); celDedos.clear(); v.forEach(celSuelta); }
function celOidos(box){
  let mueve=null;   // acomodando: {o,dx,dy}
  const fin=e=>{ if(mueve&&mueve.id===e.pointerId){ const o=mueve.o; mueve=null; celGusto.p[o.id]=[Math.round((o.der?innerWidth-o.x-(CEL.sr||0):o.x-(CEL.sl||0))),Math.round(innerHeight-o.y)]; celGuardar(); celFirma=''; celPad(); return; }
    const o=celDedos.get(e.pointerId); if(o){ celDedos.delete(e.pointerId); celSuelta(o); } };
  box.addEventListener('pointerdown',e=>{
    e.preventDefault(); try{box.setPointerCapture(e.pointerId);}catch(_){}
    if(CEL.ajuste){ const o=celCual(e.clientX,e.clientY); if(o&&!mueve&&Math.hypot(e.clientX-o.x,e.clientY-o.y)<o.r+20) mueve={o,id:e.pointerId,dx:o.x-e.clientX,dy:o.y-e.clientY}; return; }
    if(!playing) return; const o=celCual(e.clientX,e.clientY); if(o){ celDedos.set(e.pointerId,o); celAprieta(o); }
  });
  box.addEventListener('pointermove',e=>{
    if(mueve&&mueve.id===e.pointerId){ const o=mueve.o; o.x=Math.min(innerWidth-o.ancho/2-2,Math.max(o.ancho/2+2,e.clientX+mueve.dx)); o.y=Math.min(innerHeight-o.alto/2-2,Math.max(o.alto/2+2,e.clientY+mueve.dy)); celPoner(o); return; }
    const ya=celDedos.get(e.pointerId); if(!ya) return; const o=celCual(e.clientX,e.clientY,ya); if(o!==ya&&o.pi===ya.pi){ celDedos.set(e.pointerId,o); celSuelta(ya); celAprieta(o); }
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture']) box.addEventListener(ev,fin);
  box.addEventListener('contextmenu',e=>e.preventDefault());
}
/* --- ⚙ acomodar: el juego espera, los botones se arrastran --- */
function celAjustar(si){ CEL.ajuste=!!si; celSoltarTodo(); for(const k of [...keysDown]) releaseKey(k); $('level').classList.toggle('cel-ajuste',CEL.ajuste); }
function celCambiarTam(n){ const T=[.85,1,1.15,1.3], i=T.reduce((m,t,j)=>Math.abs(t-celGusto.t)<Math.abs(T[m]-celGusto.t)?j:m,0), t=T[Math.min(3,Math.max(0,i+n))];
  for(const k in celGusto.p) celGusto.p[k]=celGusto.p[k].map(v=>Math.round(v*t/celGusto.t)); celGusto.t=t; celGuardar(); celPad(); }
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
(function(){
  if(!TACTIL) return;
  const bar=$('btnPlay').parentNode, L=$('level');
  const seg=document.createElement('div'); seg.className='cel-seg'; seg.innerHTML='<button type="button" class="pill" id="celMision">🎯 Misión</button><button type="button" class="pill" id="celBloques">🧩 Bloques</button>';
  bar.insertBefore(seg,$('btnSound')); $('celMision').onclick=()=>celVista('mision'); $('celBloques').onclick=()=>celVista('bloques');
  const pad=document.createElement('div'); pad.id='celPad'; pad.className='cel-pad oculto'; L.appendChild(pad);
  const sal=document.createElement('div'); sal.className='cel-salir'; sal.innerHTML='<button type="button" id="celStop" aria-label="Detener">■</button><button type="button" id="celPausa" aria-label="Pausa">⏸</button><button type="button" id="celAjuste" aria-label="Acomodar los botones">⚙</button>'; L.appendChild(sal);
  const mide=document.createElement('i'); mide.id='celMide'; L.appendChild(mide); celOidos(pad);
  const aj=document.createElement('div'); aj.id='celAcomoda'; aj.className='cel-acomoda'; aj.innerHTML='<b>Arrastra cada botón a tu gusto</b><div><button type="button" class="pill" id="celMenos" aria-label="Botones más chicos">−</button><span>Tamaño</span><button type="button" class="pill" id="celMas" aria-label="Botones más grandes">+</button><button type="button" class="pill" id="celAntes">↺ Como venían</button><button type="button" class="pill on" id="celListo">✓ Listo</button></div>'; L.appendChild(aj);
  $('celAjuste').onclick=()=>celAjustar(true); $('celListo').onclick=()=>celAjustar(false); $('celMenos').onclick=()=>celCambiarTam(-1); $('celMas').onclick=()=>celCambiarTam(1);
  $('celAntes').onclick=()=>{ celGusto={t:1,p:{}}; celGuardar(); celPad(); };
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
