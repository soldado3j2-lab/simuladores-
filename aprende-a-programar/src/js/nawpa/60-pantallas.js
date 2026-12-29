"use strict";
/* =========================================================
   ÑAWPA · PANTALLAS: la obra (elegir nivel) → la leyenda → jugar ⇄ programar
   Los elementos que usa el motor (escenario, paleta, hoja) se mudan a #nw; la pantalla de cuaderno de Code Island queda escondida.
   ========================================================= */
CAJ.on=false;   // sin cajones: aquí no hay teclas que ordenar, solo el programa de cada personaje
hojaPoner=hojaGrande=()=>{};
const nwEl=document.createElement('div'); nwEl.id='nw';
nwEl.innerHTML=`<section class="nw-pant" id="nwMapa"><div class="capa"></div><div class="capa"></div><div class="capa"></div><div class="velo"></div>
 <header><h1>Ñawpa<small>Ecuadorian Legends</small></h1><nav id="nwLeyes"></nav></header><button class="nw-osc" id="nwRev"></button><div class="muro" id="nwMuro"></div></section>
<section class="nw-pant" id="nwCuento"><div></div></section>
<section id="nwJuego"><div id="nwIzq"><div id="nwMarco"><button class="nw-osc" id="nwAtras" aria-label="Volver a la obra" title="Volver a la obra">‹</button><div id="nwBarra"></div><div id="nwAviso"></div></div><div id="nwReto"></div></div>
 <aside id="nwProg"><div id="nwPbar"></div><div id="nwCuerpo"></div><div id="nwPie"></div></aside></section>`;
document.body.insertBefore(nwEl,$('dragLayer'));
$('nwMarco').prepend(canvas); $('nwMarco').append($('toast'));
{ const sp=document.createElement('div'); sp.className='sp'; $('nwPbar').append($('tabs'),sp,document.querySelector('.desh'),$('btnClear')); $('nwCuerpo').append($('palette'),$('workspace')); }
$('btnDeshacer').textContent='↶'; $('btnRehacer').textContent='↷'; $('btnClear').textContent='Borrar todo';
const nwBoton=(t,cl,fn,donde,id)=>{ const b=document.createElement('button'); b.className=cl; b.innerHTML=t; b.onclick=()=>{ b.blur(); fn(); }; if(id) b.id=id; $(donde).append(b); return b; };
nwBoton('Pista','nw-osc',()=>nwPista(),'nwBarra'); { const s=$('btnSound'); s.className='nw-osc'; $('nwBarra').append(s); } nwBoton('Programar (P)','nw-oro',()=>nwProgramar(),'nwBarra','nwBtnProg');
nwBoton('Pista','nw-osc',()=>nwPista(),'nwPie'); nwBoton('▶ Probar (P)','nw-oro',()=>nwProbar(),'nwPie','nwBtnProbar');
function nwVer(id){ for(const s of ['nwMapa','nwCuento','nwJuego']) $(s).classList.toggle('on',s===id); show(id==='nwJuego'?'level':'map'); }

/* ---------- la obra: cada nivel ganado es una piedra; la última siempre falta ---------- */
const NW_LEYES=[['Cantuña','La revancha: programa tú al diablo','martillo'],['El gallo de la Catedral','La revancha: programa tú al gallo','pluma'],['Historia: la batalla de Pichincha','El simulacro: programa tú el cañón','corneta']];
/* lo que cambia con cada leyenda */
const NW_DICE=[{jefe:'diablo',arma:'martillo',sigue:'Una piedra más para la obra.',salto:''},{jefe:'gallo',arma:'bastón',sigue:'El gallo te está mirando…',salto:'; otra vez en el aire, planear'},{jefe:'cañón',arma:'sable',sigue:'Un tramo menos para llegar a Quito.',salto:'; pegado a la roca seca, saltar de pared en pared'}], nwDice=()=>NW_DICE[level.ley||0];
function nwMapa(cual){
  if(typeof cual==='number') NAW.ley=cual; const ley=NAW.ley||0; $('nwLeyes').innerHTML=''; NW_LEYES.forEach(([t,,ic],i)=>nwBoton(nwIco(ic)+t,'nw-ley'+(i===ley?' on':''),()=>nwMapa(i),'nwLeyes')); let num=0;
  playing=false; NAW.modo='mapa'; keysDown.clear(); const S=store.nwSoles||{}, m=$('nwMuro'); m.innerHTML=''; $('nwMapa').dataset.ley=ley;
  LEVELS.forEach((lv,i)=>{ if((lv.ley||0)!==ley) return; num++; const ok=store.done[lv.id], n=stars=>lv.map.join('').split('*').length-1, t=n(), dato=lv.jefeNw?(ok?'¡Vencido!':'Jefe'):`${nwIco('soles')}${S[lv.id]||0} de ${t} soles${ok?`<b class="med"> · ${nwCuantas(lv)} de ${nwTotal(lv)} medallas</b>`:''}`;
    if(lv.revancha){ const b=$('nwRev'); b.innerHTML=nwIco(NW_LEYES[ley][2])+NW_LEYES[ley][1]; b.onclick=()=>nwAbre(i); return; }
    const b=document.createElement('button'); b.className='piedra'+(lv.jefeNw?' hueco':'')+(ok?' hecho':''); b.innerHTML=`<i>${num}</i><span>${lv.title}</span><em>${lv.mec}</em><u>${dato}</u>`; b.onclick=()=>nwAbre(i); m.append(b); });
  nwVer('nwMapa'); nwVisteMapa();
}
{ let x=0; setInterval(()=>{ if(NAW.modo!=='mapa'||matchMedia('(prefers-reduced-motion:reduce)').matches) return; x+=.5; document.querySelectorAll('#nwMapa .capa').forEach((c,i)=>{ c.style.backgroundPositionX=-x*[.15,.4,1][i]+'px'; }); },33); }

/* ---------- abrir ---------- */
function nwAbre(i){ const lv=LEVELS[i]; NAW.ley=lv.ley||0; NAW.sigue=null; NAW.amanece=0; NAW.deQuien=null; NAW.caidas=0; NAW.modo='cuento'; openLevel(lv,i);
  const d=$('nwCuento').firstElementChild; d.innerHTML=`<h2>${lv.title}</h2>${lv.cuento.map(p=>`<p>${p}</p>`).join('')}<nav></nav>`; const n=d.querySelector('nav'); n.id='nwNav'; nwBoton(lv.revancha?'Programar al '+nwDice().jefe:'Empezar','nw-oro',nwEmpieza,'nwNav'); nwBoton('Volver','nw-osc',()=>nwMapa(),'nwNav'); nwVer('nwCuento'); }
function nwEmpieza(){ $('nwJuego').classList.remove('prog'); nwVer('nwJuego'); NAW.modo='juego'; startGame(); if(level.revancha) nwProgramar(); }
const nwOpen=openLevel;
openLevel=function(lv,i){
  if(!store.code[lv.id]){ store.code[lv.id]=lv.fabrica.map(p=>p.map((st,k)=>({id:uid(),x:24,y:24+k*120,blocks:st.map(buildSpec)}))); save(); }
  const C=codeFor(lv); while(C.length<4) C.push([]); nwOpen(lv,i); curPlayer=lv.tabs[0][0]; renderTabs(); renderPalette(); renderWorkspace();
};
renderTabs=function(){ const t=$('tabs'); t.innerHTML=''; if(!level||!level.tabs) return; const uno=level.tabs.length<2; for(const [i,nom] of level.tabs){ const b=document.createElement(uno?'span':'button'); b.className='tab'+(i===curPlayer?' on':''); b.textContent=nom; if(!uno) b.onclick=()=>{ b.blur(); curPlayer=i; renderTabs(); renderPalette(); renderWorkspace(); nwMiraA(); }; t.append(b); } };
const nwEspacio0=renderWorkspace; renderWorkspace=function(){ nwEspacio0(); const e=wsInner.querySelector('.ws-empty'), t=level&&level.tabs&&level.tabs.find(q=>q[0]===curPlayer); if(e&&t) e.innerHTML=`<b>${t[1]}</b> todavía no tiene órdenes.<br>Arrastra bloques desde la izquierda.`; };
/* la cámara va al que se está programando */
function nwMiraA(){ const o=npcs.find(n=>n.i===curPlayer); if(o) NAW.mira=[Math.max(0,Math.min(GW*T-W,nwCx(o)-W/2)),Math.max(0,Math.min(WH-H,nwCy(o)-H/2))]; }

/* ---------- programar: el juego se congela, la cámara va al personaje y se ven los números ---------- */
function nwProgramar(){
  if(NAW.modo!=='juego'||won) return; NAW.modo='programar'; keysDown.clear(); $('nwJuego').classList.add('prog');
  $('nwReto').innerHTML=`<h3>${level.tabs.map(t=>t[1]).join(', ').replace(/, ([^,]*)$/,' y $1')}</h3><p>${level.reto}</p><small>Pasa el ratón por el escenario para ver su x, y. Arrástralo para moverte. Lo marcado en dorado es adónde mandas a tu personaje.</small>`;
  nwMiraA(); renderWorkspace();
}
function nwProbar(){ if(NAW.modo!=='programar') return; if(document.activeElement) document.activeElement.blur(); NAW.modo='juego'; NAW.raton=null; $('nwJuego').classList.remove('prog'); startGame(); }
const nwPinta=drawWorld; drawWorld=function(){
  if(NAW.modo==='programar'&&NAW.mira){ camX+=(NAW.mira[0]-camX)*.16; camY+=(NAW.mira[1]-camY)*.16; }
  nwPinta(); const a=NAW.aviso2T>0?NAW.aviso2:NAW.jefe&&NAW.jefe.historia&&lt-NAW.faseT<330?(NW_FASES[NAW.jefe.fase]||{}).av||'':NAW.aviso, e=$('nwAviso'); if(NAW.aviso2T>0) NAW.aviso2T--; if(e.innerHTML!==a&&NAW.avisoDe!==a){ e.innerHTML=a; NAW.avisoDe=a; }
};
{ let arr=null; const donde=e=>{ const q=canvas.getBoundingClientRect(); return [(e.clientX-q.left)*W/q.width,(e.clientY-q.top)*H/q.height]; };
  canvas.addEventListener('pointerdown',e=>{ if(NAW.modo==='programar') arr=[...donde(e),...NAW.mira||[camX,camY]]; });
  addEventListener('pointerup',()=>{ arr=null; });
  canvas.addEventListener('pointermove',e=>{ if(NAW.modo!=='programar') return; const [x,y]=donde(e); if(arr){ NAW.mira=[Math.max(0,Math.min(Math.max(0,GW*T-W),arr[2]+arr[0]-x)),Math.max(0,Math.min(Math.max(0,WH-H),arr[3]+arr[1]-y))]; camX=NAW.mira[0]; camY=NAW.mira[1]; } NAW.raton={c:nwColX(x+camX),r:nwColX(y+camY)}; });
  canvas.addEventListener('pointerleave',()=>{ NAW.raton=null; }); }
const nwPista=()=>modal(`<h3>Pista</h3><p>${level.hint}</p><h3>Teclas</h3><ul class="nw-teclas"><li><b>← →</b> caminar</li><li><b>Espacio</b> saltar${nwDice().salto}</li><li><b>X</b> ${nwDice().arma}</li><li><b>C</b> impulso: atraviesa el peligro</li><li><b>↓ + X</b> en el aire: rebota sobre todo</li><li><b>V</b> silbar a tu ayudante</li><li><b>P</b> programar</li></ul>`,[['Entendido','nw-oro',closeModal]]);
$('nwAtras').onclick=()=>nwMapa();
addEventListener('keydown',e=>{ const t=e.target&&e.target.tagName; if(t==='INPUT'||t==='SELECT'||e.repeat) return; const abierto=!$('modal').classList.contains('hidden');
  if(abierto){ if(e.code==='Enter'&&t!=='BUTTON'){ const b=document.querySelector('#modalCard .nw-oro'); if(b) b.click(); } return; }
  if(e.code==='KeyP'){ if(NAW.modo==='juego') nwProgramar(); else if(NAW.modo==='programar') nwProbar(); }
  else if(NAW.modo==='cuento'&&(e.code==='Enter'||e.code==='Space')&&t!=='BUTTON'){ e.preventDefault(); nwEmpieza(); } });

/* ---------- ganar ---------- */
finishLevel=function(){
  playing=false; setGlow(new Set()); const n=stars.filter(s=>s.got).length, lv=level, i=LEVELS.indexOf(lv); store.done[lv.id]=true; store.nwSoles=store.nwSoles||{}; store.nwSoles[lv.id]=Math.max(n,store.nwSoles[lv.id]||0); save();
  const med=nwMedallas(lv); save(); const soles=stars.length?`<div class="nw-soles">${stars.map(s=>`<i class="${s.got?'si':''}">${nwIco('soles')}</i>`).join('')}</div>`:'';
  const fin=lv.id==='lc6'?'<h3>Falta una piedra</h3><p>Canta el gallo y el atrio está <b>incompleto</b>. El diablo pierde su trato y se va hecho humo. Cantuña salvó su alma con astucia.</p><p>El contrato quedó en tus manos: ahora el diablo obedece <b>tu</b> programa.</p>'
    :lv.fin?lv.fin:lv.revancha?'<h3>¡Lo venciste otra vez!</h3><p>Y era el '+nwDice().jefe+' que <b>tú</b> programaste. ¿Puedes hacerlo más difícil?</p>':lv.iglesia?'<h3>La iglesia está en pie</h3><p>Subiste con ella, piedra por piedra. Mira bien, sobre la ventana redonda: <b>falta una</b>.</p>':`<h3>${lv.title}: ¡listo!</h3><p>${nwDice().sigue}</p>`;
  nwCae(lv,()=>modal(fin+soles+med,[['Volver','nw-osc',()=>{ closeModal(); nwMapa(); }],lv.revancha?['Cambiar su programa','nw-oro',()=>{ closeModal(); nwEmpieza(); }]:['Seguir','nw-oro',()=>{ closeModal(); nwAbre(i+1); }]]));
};
if(typeof tpTeclas==='function') tpTeclas=()=>[];
document.title='Ñawpa: Ecuadorian Legends (borrador)';
setTimeout(()=>{ nwMapa(); glInicia().catch(e=>console.warn('Dibujo sin tarjeta gráfica:',e)); });   // cuando ya cargó todo el dibujo (62 a 64)
