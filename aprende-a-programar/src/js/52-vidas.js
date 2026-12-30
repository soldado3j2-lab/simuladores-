"use strict";
/* =========================================================
   ¿CUÁNTAS VIDAS LES CUESTA SALIR?  (pedido del profesor)
   Las vidas ya no se acaban: se cuentan. Arriba, junto a las estrellas, sale «💔 Vidas usadas: 3» y al
   ganar se dice cuántas costó.
   - Misión sin ganar: cuenta todos los intentos (store.caidas, la misma cifra del panel del profe).
   - Misión ya ganada: cuenta desde 0 en cada ▶ y se compara con la primera vez.
   - Aventura y «Por puntos» (20-aventura.js): AV.usadas, de toda la partida.
   Con dos jugadores se suman las de los dos.
   ========================================================= */
const VIDAS={run:0,t:0,fin:null};
const vidasTxt=n=>n===1?'1 vida':n+' vidas';
function vidasN(){
  if(VIDAS.fin!=null) return VIDAS.fin;
  if(AV.on) return AV.usadas;
  if(level&&!level.free&&!level.editor&&!level.reto&&store.done&&!store.done[level.id]&&!(typeof PROFE!=='undefined'&&PROFE)) return Math.max(0,Number(store.caidas&&store.caidas[level.id])||0);
  return VIDAS.run;
}
// la llama killPlayer cada vez que un robot se apaga
function vidasPierde(){ VIDAS.run++; VIDAS.t=30; }
function vidasHUD(){
  if(GAME!=='robo'||!level||(!playing&&!won)) return;
  const n=vidasN(), t='💔 '+(boss&&stars.length?n:'Vidas usadas: '+n), x=stars.length?114:10, y=10;
  ctx.save(); ctx.font='800 16px '+LETRA_HUD; const w=ctx.measureText(t).width+22;
  if(VIDAS.t>0){ if(playing) VIDAS.t--; const k=1+.25*Math.sin(Math.PI*VIDAS.t/30); ctx.translate(x+w/2,y+16); ctx.scale(k,k); ctx.translate(-x-w/2,-y-16); }
  cajaPapel(x,y,w,32,14); ctx.fillStyle='#3B2618'; ctx.textAlign='left'; ctx.fillText(t,x+11,y+22); ctx.restore();
}
// línea para la ventana de «¡Ganaste!»
function vidasGano(yaGanado){
  if(GAME!=='robo') return '';
  const n=VIDAS.fin!=null?VIDAS.fin:vidasN(), antes=yaGanado?Math.max(0,Number(store.caidas&&store.caidas[level.id])||0):0;
  const p=n?`Les costó <b>${vidasTxt(n)}</b> salir.`:'<b>¡Salieron sin perder ninguna vida!</b>';
  const c=yaGanado&&antes?(n<antes?` La primera vez fueron ${antes}: ¡mejoraron!`:` La primera vez fueron ${antes}.`):'';
  return `<p class="gana-vidas">${n?'💔':'🏆'} <span>${p}${c}</span></p>`;
}
// línea para la ficha del nivel en el mapa
function vidasFicha(lv){
  const n=Math.max(0,Number(store.caidas&&store.caidas[lv.id])||0); if(!n) return '';
  return `<p class="ow-vidas">💔 ${store.done[lv.id]?`Les costó <b>${vidasTxt(n)}</b> salir`:`Llevan <b>${vidasTxt(n)}</b> en esta misión`}</p>`;
}
(function(){
  const sg=startGame; startGame=function(){ VIDAS.run=0; VIDAS.t=0; VIDAS.fin=null; return sg.apply(this,arguments); };
  const st=stopGame; stopGame=function(){ VIDAS.fin=null; return st.apply(this,arguments); };
  // al ganar se guarda la cifra antes de marcar la misión como hecha
  const fl=finishLevel; finishLevel=function(){ if(GAME==='robo') VIDAS.fin=vidasN(); return fl.apply(this,arguments); };
})();
