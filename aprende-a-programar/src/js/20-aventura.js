"use strict";
/* =========================================================
   ROBO MISIONES · MODO AVENTURA
   Juega seguidas las misiones ya ganadas, sin el editor, con lo que
   el alumno programó: 3 vidas, estrellas y puntaje.
   - En la Pradera (persist:false) usa el programa de esa misión; si
     está vacío, el de «Mi robot». En los demás mundos usa «Mi robot».
   - Ganchos: stacksOf (10-motor), killPlayer → avHurt, finishLevel →
     avWin, renderMap → avMapa, drawWorld → avHUD.
   ========================================================= */
const AV={on:false,list:[],k:0,lives:3,score:0,start:0};
const SKILLS={saltar:'saltar',coger:'coger / soltar',pegar:'pegar',agachar:'agacharse',linterna:'linterna',dsalto:'doble salto',escudo:'escudo',planear:'planear'};
function avStacks(pi){
  const R=robotOf()[pi]||[], own=codeFor(level)[pi]||[];
  if(!usesRobot(level)) return own.length?own:R;
  return [...R,...own];
}
function tiposDe(stacks){const s=new Set(); const walk=b=>{if(!b) return; s.add(b.type); walk(b.cond); if(b.argBlocks) for(const k in b.argBlocks) walk(b.argBlocks[k]); (b.body||[]).forEach(walk); (b.body2||[]).forEach(walk);}; for(const st of stacks||[]) (st.blocks||[]).forEach(walk); return s;}
function avLista(){
  const L=GAMES.robo.levels, R=robotOf();
  return L.map((lv,i)=>({lv,i})).filter(({lv})=>!lv.editor&&(store.done[lv.id]||store.teacher)&&(lv.players<2||(R[1]||[]).length||(codeFor(lv)[1]||[]).length));
}
function avMapa(){
  const b=$('btnAventura'); if(!b) return;
  b.style.display=GAME==='robo'?'':'none';
  b.textContent='🎮 Jugar aventura'+(store.avBest?` · récord ${store.avBest}`:'');
}
function avStart(){
  if(GAME!=='robo') return;
  seedRobot();
  const list=avLista();
  if(!list.length){modal('<h3>🎮 Modo aventura</h3><p>Primero gana al menos una misión. En la aventura juegas seguidas todas las misiones que ya ganaste, con el robot que programaste.</p>',[['Entendido','big',()=>closeModal()]]); return;}
  Object.assign(AV,{on:true,list,k:0,lives:3,score:0,start:0});
  modal(`<h3>🎮 Modo aventura</h3><p>Vas a jugar <b>${list.length} misiones</b> seguidas con el programa de tu robot, sin el editor.</p><p>Tienes <b>❤️ 3 vidas</b>. Cada misión da 500 puntos, cada estrella 100 y un bonus si eres rápido.</p>`,
    [['Cancelar','pill',()=>{closeModal(); avEnd();}],['▶ ¡Empezar!','big',()=>{closeModal(); avPlay(0);}]]);
}
function avPlay(k){
  AV.k=k; AV.start=AV.score; const {lv,i}=AV.list[k];
  openLevel(lv,i);
  $('level').classList.add('aventura');
  $('lvTitle').innerHTML=`🎮 Aventura · ${k+1}/${AV.list.length} · ${lv.title}`;
  startGame();
  // ¿le falta una habilidad que la misión usa?
  const tiene=tiposDe([...avStacks(0)]), usa=tiposDe((lv.sol||[])[0]||[]);
  const falta=Object.keys(SKILLS).filter(t=>usa.has(t)&&!tiene.has(t));
  if(falta.length) setTimeout(()=>toast(`⚠️ Esta misión usa «${falta.map(t=>SKILLS[t]).join('», «')}» y tu robot no lo tiene. Prográmalo en «Mi robot».`),400);
  else if(lv.npc&&!avStacks(2).length) setTimeout(()=>toast('👾 Tus enemigos no tienen programa: prográmalos en la misión.'),400);
}
function avEnd(){AV.on=false; $('level').classList.remove('aventura');}
function avHurt(){
  if(!AV.on||!playing) return;
  AV.lives--;
  if(AV.lives>0) return;
  playing=false; updatePlayBtn();
  modal(`<h3>💥 ¡Sin vidas!</h3><p>Llegaste a la misión ${AV.k+1} de ${AV.list.length} con <b>${AV.score} puntos</b>.</p><p>Revisa tu programa o vuelve a intentarlo.</p>`,
    [['Salir','pill',()=>{closeModal(); avGuardar(); avEnd(); stopGame(); renderMap(); show('map');}],
     ['↻ Reintentar esta misión','big',()=>{closeModal(); AV.lives=3; AV.score=AV.start; avPlay(AV.k);}]]);
}
function avGuardar(){ if(AV.score>(store.avBest||0)){store.avBest=AV.score; save(); return true;} return false; }
function avWin(){
  playing=false; updatePlayBtn(); setGlow(new Set());
  const got=stars.filter(s=>s.got).length, rapido=Math.max(0,300-Math.floor(lt/60)*10), pts=500+got*100+rapido;
  AV.score+=pts;
  const ultimo=AV.k>=AV.list.length-1;
  if(ultimo){
    const record=avGuardar();
    modal(`<h3>🏆 ¡Terminaste la aventura!</h3><p>Puntaje final: <b>${AV.score}</b> ${record?'· ¡nuevo récord! 🎉':`· récord: ${store.avBest}`}</p><p>Vidas que te sobraron: ${'❤️'.repeat(AV.lives)}</p>`,
      [['Volver al mapa','big',()=>{closeModal(); avEnd(); stopGame(); renderMap(); show('map');}]]);
    return;
  }
  modal(`<h3>✅ ¡Misión superada!</h3><p>+500 misión · +${got*100} estrellas · +${rapido} rapidez = <b>${pts}</b></p><p>Total: <b>${AV.score}</b> · ${'❤️'.repeat(AV.lives)}</p>`,
    [['Salir','pill',()=>{closeModal(); avGuardar(); avEnd(); stopGame(); renderMap(); show('map');}],['Siguiente misión →','big',()=>{closeModal(); avPlay(AV.k+1);}]]);
}
function avHUD(){
  if(!AV.on) return;
  const t=`${'❤️'.repeat(Math.max(0,AV.lives))}${'🖤'.repeat(Math.max(0,3-AV.lives))}   ${AV.score} pts`;
  ctx.font='bold 15px system-ui'; const w=ctx.measureText(t).width+26;
  ctx.fillStyle='rgba(20,20,40,.75)'; rr(10,H-44,w,32,16); ctx.fill();
  ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(t,23,H-23);
}
(function(){
  const b=$('btnAventura'); if(b) b.onclick=avStart;
  const back=$('lvBack').onclick; $('lvBack').onclick=()=>{ if(AV.on){avGuardar(); avEnd();} back(); };
})();
