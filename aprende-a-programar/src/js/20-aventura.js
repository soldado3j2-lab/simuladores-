"use strict";
/* =========================================================
   CODE ISLAND · MODO AVENTURA
   Juega seguidas las misiones ya ganadas, sin el editor, con lo que
   el alumno programó: vidas según la dificultad (23-dificultad.js),
   estrellas y puntaje. También sirve para jugar UNA misión con vidas
   (botón «🎮 Con vidas» de la misión: AV.solo).
   - En la Pradera (persist:false) usa el programa de esa misión; si
     está vacío, el de «Mi robot». En los demás mundos usa «Mi robot».
   - Ganchos: stacksOf (10-motor), killPlayer → avHurt, finishLevel →
     avWin, renderMap → avMapa, drawWorld → avHUD.
   ========================================================= */
const AV={on:false,list:[],k:0,lives:3,score:0,start:0,dif:'dificil',solo:false,est:0,pausa:false};
/* vidas extra: cada 5 estrellas recogidas en la aventura dan +1 vida, hasta 2 más que las del inicio */
const AV_EST_VIDA=5, AV_VIDAS_EXTRA=2;
const avMaxVidas=()=>DIFS[AV.dif].vidas+AV_VIDAS_EXTRA;
function avEstrella(){
  AV.est++;
  if(AV.est%AV_EST_VIDA) return;
  if(AV.lives<avMaxVidas()){ AV.lives++; sfx('power'); toast(`⭐ ${AV_EST_VIDA} estrellas: ¡+1 vida! ❤️`); }
  else { AV.score+=200; toast(`⭐ ${AV_EST_VIDA} estrellas: vidas llenas, +200 puntos`); }
}
/* estrella de poder (como en Neón y Cielo) en las misiones de los demás mundos: una por misión, sobre el piso
   en la mitad del nivel. No en los jefes, para que la pelea siga siendo pelea */
// Si la PC no da abasto con el juego grande, se achica solo (de a 10 %, hasta 70 %) y lo recuerda;
// cuando vuelve a ir fluido (10 s seguidos a 56 cuadros o más) crece otra vez de a 10 %.
const AV_ESC_CLAVE='robomisiones_avEscala';
let avEsc=1; try{ avEsc=Math.min(1,Math.max(.7,+localStorage.getItem(AV_ESC_CLAVE)||1)); }catch(e){}
document.documentElement.style.setProperty('--av-esc',avEsc);
const AV_FPS={ultimo:0};
function avEscala(v){
  avEsc=Math.min(1,Math.max(.7,Math.round(v*10)/10));
  document.documentElement.style.setProperty('--av-esc',avEsc);
  try{ localStorage.setItem(AV_ESC_CLAVE,String(avEsc)); }catch(e){}
}
(function avVigilarFluidez(){
  let t0=0,n=0,malas=0,buenas=0;
  const f=t=>{
    const activo=AV.on&&playing&&!won&&!AV.pausa&&!document.hidden&&$('level').classList.contains('active');
    if(!activo){ t0=0; n=0; malas=0; buenas=Math.min(buenas,0); }
    else if(!t0){ t0=t; n=0; }
    else { n++; if(t-t0>=2000){ const fps=n*1000/(t-t0); t0=t; n=0;
      AV_FPS.ultimo=Math.round(fps);
      malas=fps<45?malas+1:0; buenas=fps>=56?buenas+1:0;
      if(malas>=2&&avEsc>.7){ malas=0; buenas=-8; avEscala(avEsc-.1); toast('🐢 Achiqué un poco el juego para que vaya más fluido'); }
      else if(buenas>=5&&avEsc<1){ buenas=0; avEscala(avEsc+.1); }   // 10 s fluido: vuelve a crecer (después de achicarse espera más: buenas=-8)
    } }
    requestAnimationFrame(f); };
  requestAnimationFrame(f);
})();
const SKILLS={saltar:'saltar',coger:'coger / soltar',pegar:'pegar',agachar:'agacharse',linterna:'linterna',dsalto:'doble salto',escudo:'escudo',planear:'planear'};
function avStacks(pi){
  const R=robotOf()[pi]||[], own=codeFor(level)[pi]||[];
  if(!usesRobot(level)) return own.length?own:R;
  return [...R,...own];
}
function tiposDe(stacks){const s=new Set(); const walk=b=>{if(!b) return; s.add(b.type); walk(b.cond); if(b.argBlocks) for(const k in b.argBlocks) walk(b.argBlocks[k]); (b.body||[]).forEach(walk); (b.body2||[]).forEach(walk);}; for(const st of stacks||[]) (st.blocks||[]).forEach(walk); return s;}
function avLista(desde){
  const L=GAMES.robo.levels, R=robotOf(), W=GAMES.robo.worlds;
  return L.map((lv,i)=>({lv,i})).filter(({lv})=>!lv.editor&&(W[lv.world]||{n:0}).n>=(desde||1)&&(store.done[lv.id]||store.teacher)&&(lv.players<2||(R[1]||[]).length||(codeFor(lv)[1]||[]).length));
}
function avMapa(){
  if(typeof lookMapa==='function') lookMapa();
  const b=$('btnAventura'); if(!b) return;
  b.style.display=GAME==='robo'?'':'none';
  b.innerHTML=icoHTML('mapa','🎮')+' Jugar aventura'+(store.avBest?` · récord ${store.avBest}`:'');
}
function avStart(){
  if(GAME!=='robo') return;
  seedRobot();
  if(!avLista(1).length){modal('<h3>🎮 Modo aventura</h3><p>Primero gana al menos una misión. En la aventura juegas seguidas todas las misiones que ya ganaste, con el robot que programaste.</p>',[['Entendido','big',()=>closeModal()]]); return;}
  const W=GAMES.robo.worlds, mundos=Object.values(W).filter(w=>avLista(w.n).some(x=>W[x.lv.world].n===w.n)).sort((a,b)=>a.n-b.n);
  let d=DIFS[store.avDif]&&store.avDif!=='normal'?store.avDif:'dificil';
  modal(`<h3>🎮 Modo aventura</h3><p>Juegas seguidas las misiones que ya ganaste, con el programa de tu robot y sin el editor.</p>
    <p><b>Dificultad</b></p>${difBotones(d,'avDif')}
    <p><b>Empezar desde</b> <select id="avDesde" class="p-sel">${mundos.map(w=>`<option value="${w.n}">Mundo ${w.n} · ${w.name}</option>`).join('')}</select></p>
    <p class="fnota">Cada misión da 500 puntos, cada estrella 100 y un bonus por rapidez.</p>`,
    [['Cancelar','pill',()=>{closeModal(); avEnd();}],['▶ ¡Empezar!','big',()=>{
      const desde=+($('avDesde')||{value:1}).value||1; closeModal();
      store.avDif=d; save();
      avIniciar(avLista(desde),d,false);
    }]]);
  difConectar('avDif',k=>{d=k;});
}
function avIniciar(list,d,solo){
  Object.assign(AV,{on:true,list,k:0,dif:d,lives:DIFS[d].vidas,score:0,start:0,solo,est:0});
  avPlay(0);
}
// una sola misión con vidas (botón de la misión)
function avSolo(){
  if(GAME!=='robo'||!level||level.free||level.editor) return;
  const lv=level, i=levelIndex; let d=DIFS[store.avDif]&&store.avDif!=='normal'?store.avDif:'dificil';
  modal(`<h3>🎮 Jugar esta misión con vidas</h3><p>Sin el editor y con el programa que tienes ahora. Elige la dificultad:</p>${difBotones(d,'avDifSolo')}`,
    [['Cancelar','pill',()=>closeModal()],['▶ Jugar','big',()=>{closeModal(); store.avDif=d; save(); avIniciar([{lv,i}],d,true);}]]);
  difConectar('avDifSolo',k=>{d=k;});
}
function avPlay(k){
  avPausa(false); AV.k=k; AV.start=AV.score; const {lv,i}=AV.list[k];
  openLevel(lv,i);
  $('level').classList.add('aventura');
  $('lvTitle').innerHTML=`🎮 ${AV.solo?'Con vidas':'Aventura · '+(k+1)+'/'+AV.list.length} · ${lv.title} <small>${DIFS[AV.dif].n}</small>`;
  startGame(); avTeclas(); if(k===0) sfx('start');
  // ¿le falta una habilidad que la misión usa?
  const tiene=tiposDe([...avStacks(0)]), usa=tiposDe((lv.sol||[])[0]||[]);
  const falta=Object.keys(SKILLS).filter(t=>usa.has(t)&&!tiene.has(t));
  if(falta.length) setTimeout(()=>toast(`⚠️ Esta misión usa «${falta.map(t=>SKILLS[t]).join('», «')}» y tu robot no lo tiene. Prográmalo en «Mi robot».`),400);
  else if(lv.npc&&!avStacks(2).length) setTimeout(()=>toast('👾 Tus enemigos no tienen programa: prográmalos en la misión.'),400);
}
function avEnd(){AV.on=false; AV.pausa=false; $('level').classList.remove('aventura');}
// panel «🎮 Tus teclas» junto al juego: qué tecla hace qué, sacado del programa del robot
function avTxt(b){
  const d=DEFS[b.type]; if(!d) return b.type;
  return d.parts.map(p=>{ if(typeof p==='string') return p; if(p.type==='flag') return '▶';
    if(p.type==='cond') return b.cond?avTxt(b.cond):'…';
    if(b.argBlocks&&b.argBlocks[p.k]) return '('+avTxt(b.argBlocks[p.k])+')';
    const v=b.args?b.args[p.k]:''; return p.type==='key'?(KEYNAME[v]||v):String(v); }).join(' ').replace(/\s+/g,' ').trim();
}
const avTxtCon=b=>{ let t=avTxt(b); if(b.body&&b.body.length) t+=': '+b.body.map(avTxtCon).join(', '); if(b.body2&&b.body2.length) t+='; si no: '+b.body2.map(avTxtCon).join(', '); return t.length>90?t.slice(0,88)+'…':t; };
function avTeclasDe(pi){
  const out=[];
  for(const st of avStacks(pi)){ const h=st.blocks&&st.blocks[0]; if(!h||h.type!=='tecla') continue;
    const k=h.args&&h.args.key, hace=st.blocks.slice(1).map(avTxtCon);
    out.push({k:KEYNAME[k]||k||'?', hace:hace.length?hace.join(' · '):'(nada)'}); }
  return out;
}
function avTeclas(){
  let box=$('avTeclas');
  if(!box){ box=document.createElement('aside'); box.id='avTeclas'; box.className='av-teclas'; const m=document.querySelector('#level .main'); if(!m) return; m.insertBefore(box,m.firstChild); }
  if(!AV.on||!level){ box.innerHTML=''; return; }
  const n=level.players===2?2:1; let h='<h4>🎮 Tus teclas</h4>';
  for(let pi=0;pi<n;pi++){
    const t=avTeclasDe(pi);
    if(n===2) h+=`<div class="avt-j"><span class="dot" style="background:${colP(pi)}"></span>Jugador ${pi+1}</div>`;
    h+=t.length?'<ul>'+t.map(x=>`<li><kbd>${esc(x.k)}</kbd><span>${esc(x.hace)}</span></li>`).join('')+'</ul>':'<p class="avt-nada">Sin teclas programadas</p>';
  }
  box.innerHTML=h;
}
// pausa de la aventura (botón ⏸ o tecla Esc): el juego se detiene y las teclas se sueltan
function avPausa(v){
  if(!AV.on) return;
  if(v==null&&!playing&&!won&&AV.lives>0&&AV.list[AV.k]){ avPlay(AV.k); return; }   // botón o Esc con el juego detenido (p. ej. por «Solución»): vuelve a empezar la misión
  AV.pausa=v==null?!AV.pausa:!!v;
  if(AV.pausa) for(const k of [...keysDown]) releaseKey(k);
  const b=$('btnAvPausa'); if(b) b.textContent=AV.pausa?'▶ Seguir':'⏸ Pausa';
}
function avSalir(){closeModal(); if(!AV.solo) avGuardar(); const solo=AV.solo, lv=level, i=levelIndex; avEnd(); stopGame(); if(solo){openLevel(lv,i);} else {renderMap(); show('map');}}
function avHurt(){
  if(!AV.on||!playing) return;
  AV.lives--;
  if(AV.lives>0) return;
  playing=false; updatePlayBtn(); sfx('lose');
  const D=DIFS[AV.dif];
  if(D.arcade&&!AV.solo&&AV.k>0){
    modal(`<h3>💀 ¡Modo heavy!</h3><p>Perdiste tu única vida en la misión ${AV.k+1} de ${AV.list.length} con <b>${AV.score} puntos</b>.</p><p>En heavy se vuelve a empezar desde la primera misión.</p>`,
      [['Salir','pill',avSalir],['↻ Empezar de nuevo','big',()=>{closeModal(); avGuardar(); AV.lives=D.vidas; AV.score=0; avPlay(0);}]]);
    return;
  }
  modal(`<h3>💥 ¡Sin vidas!</h3><p>${AV.solo?'':`Llegaste a la misión ${AV.k+1} de ${AV.list.length} con <b>${AV.score} puntos</b>.`}</p><p>Revisa tu programa o vuelve a intentarlo.</p>`,
    [['Salir','pill',avSalir],['↻ Reintentar esta misión','big',()=>{closeModal(); AV.lives=D.vidas; AV.score=AV.start; avPlay(AV.k);}]]);
}
function avGuardar(){ if(AV.solo) return false; if(AV.score>(store.avBest||0)){store.avBest=AV.score; save(); return true;} return false; }
function avWin(){
  playing=false; updatePlayBtn(); setGlow(new Set());
  const D=DIFS[AV.dif], got=stars.filter(s=>s.got).length, rapido=Math.max(0,300-Math.floor(lt/60)*10), base=500+got*100+rapido, pts=base*D.x;
  AV.score+=pts;
  const detalle=`+500 misión · +${got*100} estrellas · +${rapido} rapidez${D.x>1?` · ×${D.x} ${D.n}`:''} = <b>${pts}</b>`;
  if(AV.solo){
    modal(`<h3>✅ ¡Superaste la misión en ${D.n}!</h3><p>${detalle}</p><p>Vidas que te sobraron: ${'❤️'.repeat(AV.lives)||'—'}</p>`,
      [['Volver a practicar','pill',avSalir],['↻ Otra vez','big',()=>{closeModal(); AV.lives=D.vidas; AV.score=0; avPlay(0);}]]);
    return;
  }
  const ultimo=AV.k>=AV.list.length-1;
  if(ultimo){
    const record=avGuardar();
    modal(`<h3>🏆 ¡Terminaste la aventura en ${D.n}!</h3><p>Puntaje final: <b>${AV.score}</b> ${record?'· ¡nuevo récord! 🎉':`· récord: ${store.avBest}`}</p><p>Vidas que te sobraron: ${'❤️'.repeat(AV.lives)}</p>`,
      [['Volver al mapa','big',avSalir]]);
    return;
  }
  modal(`<h3>✅ ¡Misión superada!</h3><p>${detalle}</p><p>Total: <b>${AV.score}</b> · ${'❤️'.repeat(AV.lives)}</p>`,
    [['Salir','pill',avSalir],['Siguiente misión →','big',()=>{closeModal(); avPlay(AV.k+1);}]]);
}
function avHUD(){
  if(!AV.on) return;
  const cel=typeof celMonitorArriba==='function'&&celMonitorArriba(), px=cel?270:10, py=cel&&typeof jefeAbajo==='function'&&jefeAbajo()?H-92:H-44;   // celular: entre los botones
  if(AV.pausa){ ctx.fillStyle='rgba(30,20,10,.45)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.font='bold 34px "Baloo 2",system-ui'; ctx.fillText('⏸ Pausa',W/2,H/2); ctx.font='bold 16px "Baloo 2",system-ui'; ctx.fillText(cel?'Pulsa ▶ para seguir o ■ para salir':'Pulsa ▶ Seguir o Esc para continuar',W/2,H/2+30); ctx.textAlign='left'; }
  const max=Math.max(DIFS[AV.dif].vidas,AV.lives), vivas=Math.max(0,AV.lives), badge={facil:'diff_easy',dificil:'diff_hard',heavy:'diff_heavy'}[AV.dif];
  const conArte=sprReady(spr('heart_full'))&&sprReady(spr('heart_empty'));
  ctx.font='bold 15px system-ui';
  const pts=`${AV.score} pts · ⭐ ${AV.est%AV_EST_VIDA}/${AV_EST_VIDA}`, wPts=ctx.measureText(pts).width;
  if(conArte){
    const w=14+(badge?26:0)+max*22+10+wPts+14;
    ctx.fillStyle='rgba(20,20,40,.75)'; rr(px,py,w,32,16); ctx.fill();
    let x=px+12; if(badge&&drawSpr(badge,x,py+4,22,22)) x+=26;
    for(let i=0;i<max;i++){ drawSpr(i<vivas?'heart_full':'heart_empty',x,py+5,20,20); x+=22; }
    ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(pts,x+8,py+21);
    return;
  }
  const t=`${'❤️'.repeat(vivas)}${'🖤'.repeat(Math.max(0,max-vivas))}   ${pts}`;
  const w=ctx.measureText(t).width+26;
  ctx.fillStyle='rgba(20,20,40,.75)'; rr(px,py,w,32,16); ctx.fill();
  ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(t,px+13,py+21);
}
function avBotonMision(){
  const b=$('btnAvSolo'); if(!b) return;
  b.style.display=(GAME==='robo'&&level&&!level.free&&!level.editor)?'':'none';
}
(function(){
  const b=$('btnAventura'); if(b) b.onclick=avStart;
  const s=$('btnAvSolo'); if(s) s.onclick=avSolo;
  const pz=document.createElement('button'); pz.type='button'; pz.className='pill'; pz.id='btnAvPausa'; pz.textContent='⏸ Pausa'; pz.onclick=()=>avPausa();
  const t=$('lvTitle'); if(t) t.insertAdjacentElement('afterend',pz);
  window.addEventListener('keydown',e=>{ if(e.code==='Escape'&&AV.on&&(playing||(!won&&AV.lives>0))&&$('level').classList.contains('active')&&$('modal').classList.contains('hidden')){ e.preventDefault(); avPausa(); } });
  const back=$('lvBack').onclick; $('lvBack').onclick=()=>{ if(AV.on){const solo=AV.solo, lv=level, i=levelIndex; avGuardar(); avEnd(); if(solo){stopGame(); openLevel(lv,i); return;}} back(); };
})();
