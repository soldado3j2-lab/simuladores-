"use strict";
/* =========================================================
   VERSIÓN PROFE (solo para el profesor; build.py la agrega en
   dist/aprende-a-programar-profe.html, que NO se sube a git)
   - Todo desbloqueado y con su propio progreso (no toca el de los alumnos).
   - Cada misión se abre con su solución ya cargada en el editor.
   - «🎬 Verla jugar»: el juego se juega solo con la grabación de teclas.
   - «📄 Todas las soluciones»: lista imprimible de todos los juegos.
   ========================================================= */
const PROFE=true;
usarStore('robomisiones_profe'); store.teacher=true;

/* --- cargar la solución de una misión en el editor --- */
function profeCargarSol(lv){
  if(!lv||!lv.sol) return false;
  const R=robotOf(); R[0]=[]; R[1]=[]; R[2]=[];
  store.code[lv.id]=[[],[],[]];
  if(lv.vars) for(const v of lv.vars) if(!store.vars.includes(v)) store.vars.push(v);
  lv.sol.forEach((pl,pi)=>pl.forEach((s,k)=>{
    const st={id:uid(),x:20,y:20+k*120,blocks:s.map(buildSpec)};
    ((usesRobot(lv)&&lv.zone!=='nivel')?R[pi]:store.code[lv.id][pi]).push(st);
  }));
  save(); return true;
}
(function(){
  const abrir=openLevel;
  openLevel=function(lv,i){ abrir(lv,i); if(lv&&!lv.free&&profeCargarSol(lv)){ renderWorkspace(); } profeBotones(); };
})();

/* --- verla jugar: reproduce la grabación (demo) --- */
const DEMO={on:false,rec:[],k:0,n:0,cur:new Set(),auto:false};
function demoPaso(){
  if(!DEMO.on||!playing||won) return;
  while(DEMO.k<DEMO.rec.length&&DEMO.n>=DEMO.rec[DEMO.k][1]){DEMO.k++; DEMO.n=0;}
  if(DEMO.k>=DEMO.rec.length){ demoFin(); return; }
  const want=new Set(DEMO.rec[DEMO.k][0]?DEMO.rec[DEMO.k][0].split('+'):[]);
  for(const k of [...DEMO.cur]) if(!want.has(k)) releaseKey(k);
  for(const k of want) if(!DEMO.cur.has(k)) pressKey(k);
  DEMO.cur=want; DEMO.n++;
}
function demoFin(){ for(const k of DEMO.cur) releaseKey(k); DEMO.cur=new Set(); DEMO.on=false; EST.auto=DEMO.auto; }
function demoIniciar(){
  if(!level||!Array.isArray(level.demo)||!level.demo.length) return;
  profeCargarSol(level); renderWorkspace();
  DEMO.auto=EST.auto; EST.auto=true; EST.cp[level.id]=null;
  if(playing) stopGame();
  startGame(); Object.assign(DEMO,{on:true,rec:level.demo,k:0,n:0,cur:new Set()});
  toast('🎬 La misión se juega sola con su grabación');
}
for(const nombre of ['update','mnUpdate','hbUpdate','brUpdate','fuUpdate','ctUpdate','coUpdate']){
  const f=window[nombre]; if(typeof f!=='function') continue;
  window[nombre]=function(){ demoPaso(); return f.apply(this,arguments); };
}

/* --- botones en la pantalla de la misión --- */
function profeBotones(){
  let sol=$('btnProfeSol'), dem=$('btnProfeDemo');
  if(!sol){
    sol=document.createElement('button'); sol.className='pill'; sol.id='btnProfeSol'; sol.type='button'; sol.textContent='🔑 Solución';
    sol.title='Vuelve a cargar la solución en el editor';
    sol.onclick=()=>{ profeCargarSol(level); renderWorkspace();
      if(AV.on){ avPlay(AV.k); toast('🔑 Solución cargada: la misión empieza de nuevo'); return; }   // en la aventura no hay ▶ Jugar: reinicia la misión
      if(playing) stopGame(); toast('🔑 Solución cargada'); };
    dem=document.createElement('button'); dem.className='pill'; dem.id='btnProfeDemo'; dem.type='button'; dem.textContent='🎬 Verla jugar';
    dem.title='El juego se juega solo con la grabación de la solución';
    dem.onclick=demoIniciar;
    $('btnHint').insertAdjacentElement('beforebegin',sol); sol.insertAdjacentElement('afterend',dem);
  }
  sol.style.display=level&&level.sol?'':'none';
  dem.style.display=level&&Array.isArray(level.demo)&&level.demo.length?'':'none';
}
(function(){ const stop=stopGame; stopGame=function(){ if(DEMO.on) demoFin(); return stop.apply(this,arguments); }; })();

/* --- invencible: para pasar los niveles sin perder (también en la aventura) ---
   Nada le hace daño; si cae al vacío, a la lava, al agua o a la arena, vuelve a su punto sin perder vida */
const INVENCIBLE={on:false};
(function(){
  const kp=killPlayer;
  killPlayer=function(p,cause){
    if(!INVENCIBLE.on) return kp.apply(this,arguments);
    if(/^(caida|lava|agua|arena)$/.test(cause)||p.y>WH){ if(p.held){const it=p.held;it.heldBy=null;it.x=it.sx;it.y=it.sy;it.vy=0;p.held=null;} p.x=p.sx;p.y=p.sy;p.vy=0;p.vx=0;p.inv=30; }
  };
  const b=document.createElement('button'); b.type='button'; b.className='pill'; b.id='btnInvencible';
  const pinta=()=>{ b.textContent=INVENCIBLE.on?'🛡️ Invencible: sí':'🛡️ Invencible: no'; b.classList.toggle('on',INVENCIBLE.on); };
  b.title='Solo en la versión profe: los robots no pierden vidas'; b.onclick=()=>{ INVENCIBLE.on=!INVENCIBLE.on; pinta(); toast(INVENCIBLE.on?'🛡️ Invencible: nada te hace daño':'🛡️ Invencible apagado'); };
  pinta(); const t=$('lvTitle'); if(t) t.insertAdjacentElement('afterend',b);
})();

/* --- medidor de fluidez: cuadros por segundo que pinta esta PC (y tamaño del juego en la aventura) --- */
(function(){
  const m=document.createElement('span'); m.id='profeFps'; m.className='pill profe-fps'; m.title='Cuadros por segundo que pinta esta PC (60 = fluido)';
  const t=$('lvTitle'); if(t) t.insertAdjacentElement('afterend',m);
  let t0=0,n=0;
  const f=t=>{ n++; if(!t0) t0=t; if(t-t0>=1000){ const fps=Math.round(n*1000/(t-t0)); t0=t; n=0;
      m.textContent=(fps>=55?'🟢':fps>=40?'🟡':'🔴')+' '+fps+' fps'+(AV.on&&typeof avEsc==='number'&&avEsc<1?' · '+Math.round(avEsc*100)+' %':''); }
    requestAnimationFrame(f); };
  requestAnimationFrame(f);
})();

/* --- todas las soluciones en texto --- */
function txtArg(b,p){
  const v=b.argBlocks&&b.argBlocks[p.k]?'('+txtBloque(b.argBlocks[p.k])+')':b.args[p.k];
  return p.type==='key'?'['+(KEYNAME[v]||v)+']':'('+v+')';
}
function txtBloque(b){
  const d=DEFS[b.type]; if(!d) return b.type;
  return d.parts.map(p=>typeof p==='string'?p:p.type==='cond'?'⟨'+(b.cond?txtBloque(b.cond):' ')+'⟩':p.type==='flag'?'▶':txtArg(b,p)).join(' ');
}
function txtPila(bl,ind,out){
  for(const b of bl){
    out.push('  '.repeat(ind)+txtBloque(b));
    if(b.body){ txtPila(b.body,ind+1,out); }
    if(DEFS[b.type]&&DEFS[b.type].mid){ out.push('  '.repeat(ind)+DEFS[b.type].mid); txtPila(b.body2||[],ind+1,out); }
    if(b.body||(DEFS[b.type]&&DEFS[b.type].c)) out.push('  '.repeat(ind)+'fin');
  }
}
function profeSoluciones(){
  const antes=GAME, h=[];
  for(const k of [...GAME_ORDER,...(GAMES.apr?['apr']:[])]){   // apr: ejercicios con bloques de Aprende
    const g=GAMES[k]; GAME=k; h.push(`<h2>${esc(g.name)}</h2>`);
    for(const lv of g.levels){
      if(!lv.sol) continue;
      const wd=g.worlds[lv.world]||{name:''};
      h.push(`<h3>${esc(wd.name||'')} · ${esc(etiquetaNivel(lv))} · ${esc(lv.title)}</h3><p>${lv.goal||''}</p>`);
      lv.sol.forEach((pl,pi)=>{
        if(!pl.length) return;
        const tab=pi===2?'Enemigos (NPC)':(usesRobot(lv)&&lv.zone!=='nivel'?'🤖 Mi robot':'📍 Este nivel')+(lv.players>1||lv.npc?` · Jugador ${pi+1}`:'');
        const out=[]; pl.forEach(s=>{ txtPila(s.map(buildSpec),0,out); out.push(''); });
        h.push(`<h4>${esc(tab)}</h4><pre>${esc(out.join('\n'))}</pre>`);
      });
    }
  }
  GAME=antes;
  const w=document.createElement('div'); w.id='profeSol';
  w.innerHTML=`<div class="ps-barra"><b>📄 Todas las soluciones</b><span><button class="pill" id="psImprimir" type="button">🖨️ Imprimir</button> <button class="pill" id="psCerrar" type="button">✕ Cerrar</button></span></div><div class="ps-txt">${h.join('')}</div>`;
  document.body.appendChild(w);
  $('psCerrar').onclick=()=>w.remove(); $('psImprimir').onclick=()=>window.print();
}

/* --- portada de la versión profe --- */
(function(){
  const st=document.createElement('style');
  st.textContent=`.profe-cinta{background:linear-gradient(90deg,#5e5ce6,#bf5af2);color:#fff;border-radius:999px;padding:8px 18px;font-weight:800;display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:center}
  .profe-cinta button{border:none;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer;background:#fff;color:#5e5ce6}
  #profeSol{position:fixed;inset:0;background:#fff;z-index:9999;overflow:auto;padding:0 24px 40px}
  #profeSol .ps-barra{position:sticky;top:0;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:14px 0;border-bottom:2px solid #eee}
  #profeSol h2{margin-top:28px;color:#5e5ce6} #profeSol h3{margin:18px 0 4px} #profeSol h4{margin:8px 0 2px;color:#666;font-size:13px}
  #profeSol pre{background:#f5f5f7;border-radius:10px;padding:10px 14px;font-size:13px;line-height:1.5;white-space:pre-wrap}
  @media print{#profeSol{position:static} #profeSol .ps-barra{display:none} body>*:not(#profeSol){display:none}}`;
  document.head.appendChild(st);
  const c=document.createElement('div'); c.className='profe-cinta';
  c.innerHTML='🧑‍🏫 Versión profe: todo abierto y cada misión trae su solución <button type="button" id="btnTodasSol">📄 Todas las soluciones</button>';
  document.querySelector('#home .sub').insertAdjacentElement('afterend',c);
  $('btnTodasSol').onclick=profeSoluciones;
  document.title='Aprende a programar · versión profe';
  renderCourses();
})();
