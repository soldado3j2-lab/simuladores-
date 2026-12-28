"use strict";
/* ============================================================
   PANTALLA DEL NIVEL (Code Island): juego más grande y decorado con el tema del mundo.
   - #level[data-juego] deja que el CSS agrande el juego solo en Code Island.
   - La misión se pliega (queda solo la meta) al pulsar ▶ Jugar; «📖 Ver misión» la abre otra vez.
   - Sobre el juego va una etiqueta de cuaderno con el mundo y el número del nivel (#stCap).
   ============================================================ */
function pnAplicar(){
  const lv=$('level'); if(!lv) return;
  lv.dataset.juego=GAME;
  const m=$('mission'); if(!m||!level) return;
  if(!$('mFold')){ const b=document.createElement('button'); b.id='mFold'; b.type='button'; b.className='m-fold'; b.onclick=()=>pnPlegar(!m.classList.contains('plegada')); m.appendChild(b); }
  else m.appendChild($('mFold'));   // renderMission rehace el panel: el botón va al final
  pnPlegar(m.classList.contains('plegada'));
  const cap=$('stCap');
  if(cap){
    const w=(GAME==='robo'||GAME==='apr')&&!level.free&&WORLDS[level.world];
    cap.textContent=w?(GAME==='apr'?'📘 Aprende · '+w.name+' · Ejercicio '+(apEjerciciosDe(level.world).indexOf(level)+1)+(level.dif?' · '+level.dif:''):w.name+' · '+(typeof etiquetaNivel==='function'?etiquetaNivel(level):level.title)):'';
    cap.hidden=!w;
  }
}
function pnPlegar(si){
  const m=$('mission'), b=$('mFold'); if(!m||!b) return;
  m.classList.toggle('plegada',!!si);
  b.textContent=si?'📖 Ver misión':'▴ Ocultar';
  b.title=si?'Mostrar la explicación de la misión':'Dejar solo la meta y agrandar el juego';
}
(function(){
  const rm=renderMission; renderMission=function(){ rm.apply(this,arguments); try{ $('mission').classList.remove('plegada'); pnAplicar(); }catch(e){} };
  const sg=startGame; startGame=function(){ const r=sg.apply(this,arguments); try{ if(GAME==='robo') pnPlegar(true);
    // en celular o tableta, al jugar se lleva el juego a la vista (la página del cuaderno es más alta que la pantalla)
    if(typeof TACTIL!=='undefined'&&TACTIL&&!document.body.classList.contains('cel')) setTimeout(()=>{ try{ $('game').scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){} },60);
  }catch(e){} return r; };
})();
/* --- arte del cuaderno (encargo 12): las imágenes cua_* van al CSS como variables --cua-* ---
   Sin las imágenes (o sin ILUS) el cuaderno sigue con el dibujo hecho con CSS. */
function cuaUrl(n){ return typeof ILUS!=='undefined'&&ILUS[n]?`url("${ILUS[n]}")`:''; }
(function(){
  const r=document.documentElement.style;
  for(const n of ['mesa','papel','tapa','espiral_v','espiral_h','cinta_1','cinta_2','cinta_3','etiqueta','pestana','lapiz','sacapuntas','clip','borrador','regla']){
    const u=cuaUrl('cua_'+n); if(u) r.setProperty('--cua-'+n.replace('_','-'),u);
  }
  if(cuaUrl('cua_mesa')) document.documentElement.classList.add('cua-arte');
})();
// garabatos del mundo en los márgenes de las hojas
function pnGarabatos(){
  const b=document.body.style, w=(GAME==='robo'||GAME==='apr')&&level&&!level.free&&level.world, n=w&&typeof TEMA_FONDO!=='undefined'&&TEMA_FONDO[w];
  for(const k of [1,2]){ const u=n&&cuaUrl(`cua_garabato_${n}_${k}`); if(u) b.setProperty('--cua-garabato-'+k,u); else b.removeProperty('--cua-garabato-'+k); }
}
(function(){ const pa=pnAplicar; pnAplicar=function(){ pa.apply(this,arguments); try{ pnGarabatos(); }catch(e){} }; })();
