"use strict";
/* ============================================================
   PANTALLA DEL NIVEL (Robo Misiones): juego más grande y decorado con el tema del mundo.
   - #level[data-juego] deja que el CSS agrande el juego solo en Robo Misiones.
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
    const w=GAME==='robo'&&!level.free&&WORLDS[level.world];
    cap.textContent=w?w.name+' · '+(typeof etiquetaNivel==='function'?etiquetaNivel(level):level.title):'';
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
    if(typeof TACTIL!=='undefined'&&TACTIL) setTimeout(()=>{ try{ $('game').scrollIntoView({block:'center',behavior:'smooth'}); }catch(e){} },60);
  }catch(e){} return r; };
})();
