"use strict";
/* =========================================================
   PANTALLAS
   ========================================================= */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id));}
$('mapBack').onclick=()=>show('home');
$('lvBack').onclick=()=>{stopGame();renderMap();show('map');};
$('btnFreeMap').onclick=()=>openLevel(GAMES[GAME].free,-1);
$('teacherMode').onchange=e=>{store.teacher=e.target.checked;save();renderMap();};

// una misión completada siempre queda abierta (aunque se agreguen misiones nuevas antes de ella)
function isUnlocked(i){return store.teacher||i===0||!!store.done[GL()[i].id]||!!store.done[GL()[i-1].id];}
function renderMap(){
  if(typeof alAbrirMapa==='function') alAbrirMapa();   // 16-cuentas.js: botón de ranking y trae lo que jugó el equipo en otras PC
  $('teacherMode').checked=!!store.teacher;
  $('mapTitle').textContent=GAMES[GAME].name;
  $('btnFreeMap').textContent=(GAMES[GAME].free.battle?'⚔️ ':'🧪 ')+GAMES[GAME].free.title;
  const g=$('levelGrid'); g.innerHTML='';
  const LV=GL(), WD=GAMES[GAME].worlds;
  LV.forEach((lv,i)=>{
    const wd=WD[lv.world];
    if(i===0||lv.world!==LV[i-1].world){const h=document.createElement('div');h.className='worldhead';h.style.setProperty('--wc',wd.color);h.innerHTML=`<span class="wbadge">Mundo ${wd.n}</span>${wd.name}<small>${wd.desc}</small>`;g.appendChild(h);}
    const locked=!isUnlocked(i), done=!!store.done[lv.id];
    const c=document.createElement('button');
    c.className='lcard'+(locked?' locked':'')+(done?' done':'')+(lv.players===2?' coop':'')+(lv.boss?' boss':'');
    c.style.setProperty('--wc',wd.color);
    c.innerHTML=`<div class="lnum">${done?'✓':lv.boss?'👑':i+1}</div>
      <div class="ltitle">${lv.title}</div>
      <div class="chips">${lv.chips.map(x=>`<span class="chip">${x}</span>`).join('')}</div>
      <div class="lstate">${locked?'🔒 Bloqueada':done?'Completada':lv.boss?'Jefe del mundo':lv.players===2?'👥 Cooperativo · 2 jugadores':lv.noKeys?'🤖 Teclado apagado':'Disponible'}</div>`;
    if(!locked) c.onclick=()=>openLevel(lv,i);
    g.appendChild(c);
  });
  if(typeof avMapa==='function') avMapa();
}

function openLevel(lv,i){
  level=lv; levelIndex=i; curPlayer=0;
  zone=usesRobot(lv)?(lv.zone||'robot'):'nivel';
  if(usesRobot(lv)&&GAME==='robo'&&!lv.free) seedRobot();
  const wd=GAMES[GAME].worlds[lv.world]||{name:'',color:'#888'};
  if(lv.vars) for(const v of lv.vars) if(!store.vars.includes(v)) store.vars.push(v);
  if(lv.npc){const R=robotOf(); while(R.length<3) R.push([]); const C=codeFor(lv); while(C.length<3) C.push([]);}
  $('lvTitle').innerHTML=lv.free?`🧪 Modo libre`:`<span class="wchip" style="background:${wd.color}">${wd.name}</span> ${lv.boss?'':'Misión '+(i+1)+' · '}${lv.title} ${lv.players===2?'<small>👥 cooperativo</small>':''}`;
  $('legendKeys').textContent=lv.noKeys?'⌨️ Teclado apagado: el robot se mueve solo con su programa':'🎮 Las teclas son las que tú programes';
  renderTabs(); renderZone(); renderPalette(); renderWorkspace(); renderMission(); ctCodeUI();
  updateSoundBtn();
  show('level');
  stopGame();
}
function usesRobot(lv){const w=GAMES[GAME].worlds[lv.world]; return !(w&&w.persist===false);}
function seedRobot(){
  const R=robotOf(); if(R[0].length||R[1].length) return;
  for(const id of ['b1','m8','m6','m5','m4','m3','m2','m1']){
    const c=store.code[id]; if(!c||!((c[0]||[]).length)) continue;
    for(let p=0;p<2;p++){R[p]=JSON.parse(JSON.stringify((c[p]||[]).filter(st=>st.blocks[0]&&st.blocks[0].type==='tecla'))); R[p].forEach(st=>{st.id=uid();st.blocks.forEach(reid);});}
    save(); setTimeout(()=>toast('🤖 Tu robot trae los controles que programaste en la Pradera. Están en «Mi robot».'),300); return;
  }
}
function renderZone(){
  const z=$('zoneSeg'); z.innerHTML='';
  const on=usesRobot(level); z.style.display=on?'':'none';
  if(!on){$('zoneTip').textContent='Cada misión empieza desde cero: ¡programa de nuevo tu robot!';return;}
  for(const [k,label,tip] of [['robot','🤖 Mi robot','Se guarda y funciona en todas las misiones'],['nivel','📍 Este nivel','Solo funciona en esta misión']]){
    const b=document.createElement('button'); b.className='segb'+(zone===k?' on':''); b.textContent=label; b.title=tip;
    b.onclick=()=>{zone=k;renderZone();renderWorkspace();};
    z.appendChild(b);
  }
  $('zoneTip').textContent=zone==='robot'?'Se guarda en todas las misiones':'Solo para esta misión';
}
function renderMission(){
  const nb=level.newBlocks.length?`<div class="m-new">✨ Bloque nuevo: ${level.newBlocks.map(t=>`<span class="chip" style="background:${CATS[DEFS[t].cat].color};color:#fff">${blockText(t)}</span>`).join(' ')}</div>`:'';
  const RV=GAME==='futbol'?FRIVALS:RIVALS, rk=GAME==='futbol'?'frival':'rival';
  const rv=level.battle?`<div class="rivals">Rival: ${RV.map(([k,l])=>`<button class="pill${(store[rk]||RV[0][0])===k?' on':''}" data-r="${k}">${l}</button>`).join(' ')}</div>`:'';
  $('mission').innerHTML=`<div class="m-goal">${level.goal}</div><div class="m-exp">${level.explain}</div>${nb}${rv}`;
  $('mission').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{store[rk]=b.dataset.r;save();renderMission();stopGame();});
  if(typeof edPanel==='function') edPanel();
  if(typeof difPanel==='function') difPanel();
  if(typeof avBotonMision==='function') avBotonMision();
}
function blockText(t){return DEFS[t].parts.map(p=>typeof p==='string'?p:p.type==='flag'?'▶':p.type==='key'?'(tecla)':p.type==='cond'?'⟨ ⟩':'( )').join(' ')+(DEFS[t].mid?' / si no':'');}

function renderTabs(){
  const t=$('tabs'); t.innerHTML='';
  if(level.players<2&&!level.npc) return;
  const quien=[...Array(level.players).keys()]; if(level.npc) quien.push(2);
  for(const p of quien){
    const b=document.createElement('button');
    b.className='tab'+(p===curPlayer?' on':'')+(p===2?' npc':'');
    b.innerHTML=p===2?`<span class="dot" style="background:${NPC_COL}"></span>👾 Enemigos`:`<span class="dot" style="background:${PCOLORS[p]}"></span>${level.players>1?'Jugador '+(p+1):'🎮 Tu robot'}`;
    b.onclick=()=>{curPlayer=p;renderTabs();renderWorkspace();};
    t.appendChild(b);
  }
}

