"use strict";
/* =========================================================
   PANTALLAS
   ========================================================= */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id===id)); temaMundo(id);}
/* pantalla temática (8.º): al entrar a una isla o a uno de sus niveles, toda la pantalla toma los colores
   del mundo (fondo de acuarela con velo de papel, bordes, botones y barra); las hojas siguen de papel */
const TEMA_FONDO={pradera:'pradera',cueva:'cueva',hielo:'hielo',fabrica:'fabrica',npc:'taller',desierto:'desierto',neon:'neon',cielo:'cielo'};
function temaMundo(id){
  const act=id||(document.querySelector('.screen.active')||{}).id;
  let w='';
  try{
    if(GAME==='robo'||GAME==='apr'){
      if(act==='level'&&level&&!level.free) w=level.world||'';
      else if(act==='map') w=MAPA.mundo||'';
    }
  }catch(e){}
  if(!TEMA_FONDO[w]) w='';
  const b=document.body; if(b.dataset.mundo===w) return;
  b.dataset.mundo=w;
  const src=w&&typeof ILUS!=='undefined'&&ILUS['fondo_'+TEMA_FONDO[w]];
  if(src) b.style.setProperty('--fondo-mundo',`url("${src}")`); else b.style.removeProperty('--fondo-mundo');
  const n=TEMA_FONDO[w], pon=(v,k)=>{const u=n&&typeof ILUS!=='undefined'&&ILUS[k+'_'+n]; if(u) b.style.setProperty(v,`url("${u}")`); else b.style.removeProperty(v);};
  pon('--adorno-img','adorno'); pon('--esquina-img','esquina');
}
$('mapBack').onclick=()=>show('home');
$('lvBack').onclick=()=>{stopGame();renderMap();show('map');};
$('btnFreeMap').onclick=()=>openLevel(GAMES[GAME].free,-1);
$('teacherMode').onchange=e=>{store.teacher=e.target.checked;save();renderMap();};

// una misión completada siempre queda abierta (aunque se agreguen misiones nuevas antes de ella)
// los Desafíos son opcionales: no hace falta ganarlos para seguir (el nivel que viene después mira el anterior al desafío)
const opcional=lv=>!!(lv&&(lv.desafio||lv.revancha));   // Desafíos y revanchas: dan moneda y no bloquean a nadie
function isUnlocked(i){
  const L=GL(); if(store.teacher||i===0||store.done[L[i].id]) return true;
  if(L[i].revancha) return !!store.done[L[i].jefeDe]&&!!store.done[L[i].requiere];   // 49-jefes.js
  let j=i-1; if(!L[i].desafio) while(j>0&&opcional(L[j])) j--;
  // bifurcación (30-solo.js): el camino «Solo» sale del nivel de antes de los cooperativos,
  // y lo que viene después (el jefe) se abre ganando el último cooperativo O el último nivel Solo
  if(L[i].solo&&!L[j].solo) while(j>0&&L[j].players===2&&L[j].world===L[i].world) j--;
  if(!L[i].solo&&L[j].solo){ let k=j; while(k>0&&L[k].solo) k--; if(L[k].players===2&&store.done[L[k].id]) return true; }
  return !!store.done[L[j].id];
}
// el que sigue al ganar: del último cooperativo se salta el camino Solo (va al jefe)
function sigNivel(i){ const L=GL(); let k=i+1; if(L[i]&&!L[i].solo&&L[i].players===2) while(k<L.length&&L[k].solo) k++; while(k<L.length&&L[k].revancha) k++; return k; }   // la revancha se juega desde el mapa
// mapa: primero los mundos (tarjetas con imagen); al hacer clic, los niveles de ese mundo
const MAPA={mundo:null};
const ICONO_JUEGO={robo:'🤖',robo2:'🤖',mina:'⛏️',huerto:'🌱',brawl:'⚡',futbol:'⚽',ciudad:'🏙️',cocina:'👩‍🍳'};
function mundoArte(w){
  const W=GAMES[GAME].worlds[w]; if(!W||typeof ASSETS==='undefined') return null;
  const art=W.art||(typeof WNAME!=='undefined'&&WNAME[W.kind]); const svg=art&&ASSETS['bg_'+art+'_far']; if(!svg) return null;
  const near=ASSETS['bg_'+art+'_near'];
  const u=x=>`url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(x)}")`;
  return (near?u(near)+',':'')+u(svg);
}
function mundosDe(){const LV=GL(), out=[]; LV.forEach((lv,i)=>{ if(!out.length||out[out.length-1].w!==lv.world) out.push({w:lv.world,lvs:[]}); out[out.length-1].lvs.push({lv,i}); }); return out;}
// «Nivel 2», «Cooperativo», «Jefe»… según el tipo y su orden dentro del mundo
function etiquetaNivel(lv){
  if(!lv||lv.free) return '';
  if(lv.ejercicio) return '🧩 Ejercicio '+lv.ejercicio+(lv.dif?' · '+lv.dif:'');   // taller de Aprende (44-aprende-taller.js)
  if(lv.revancha) return '👑👑 Revancha'; if(lv.boss) return GAME==='cocina'?'👑 Cliente exigente':'👑 Jefe'; if(lv.desafio) return '🪙 Desafío'; if(lv.editor) return '🛠️ Tu nivel'; if(lv.duel) return '⚔️ Duelo'; if(lv.players===2&&GAME!=='cocina') return '👥 Cooperativo';
  if(lv.solo) return '🧗 Solo '+(GL().filter(l=>l.world===lv.world&&l.solo).indexOf(lv)+1);
  const mis=GL().filter(l=>l.world===lv.world&&!l.boss&&!l.desafio&&!l.editor&&(l.players!==2||GAME==='cocina')&&!l.solo);
  return 'Nivel '+(mis.indexOf(lv)+1);
}
function abrirMundo(w){MAPA.mundo=w; renderMap();}
function renderMap(){
  if(typeof alAbrirMapa==='function') alAbrirMapa();   // 16-cuentas.js: botón de ranking y trae lo que jugó el equipo en otras PC
  $('teacherMode').checked=!!store.teacher;
  $('mapTitle').textContent=GAMES[GAME].name; if($('btnAprende')) $('btnAprende').style.display=APR_JUEGOS[GAME]?'':'none';   // solo los juegos con lecciones
  $('btnFreeMap').textContent=(GAMES[GAME].free.battle?'⚔️ ':'🧪 ')+GAMES[GAME].free.title; if(typeof edBotonMapa==='function') edBotonMapa();
  const g=$('levelGrid'); g.innerHTML='';
  const WD=GAMES[GAME].worlds, M=mundosDe();
  if(MAPA.mundo&&!M.some(m=>m.w===MAPA.mundo)) MAPA.mundo=null;
  g.className=MAPA.mundo?'grid niveles':'grid mundos';
  if(!MAPA.mundo){
    for(const m of M){
      const wd=WD[m.w]||{name:m.w,color:'#888',n:0,desc:''}, hechos=m.lvs.filter(x=>store.done[x.lv.id]).length;
      const abierto=m.lvs.some(x=>isUnlocked(x.i)), todo=hechos===m.lvs.length;
      const c=document.createElement('button'); c.type='button'; c.className='wcard'+(abierto?'':' locked')+(todo?' done':''); c.dataset.w=m.w;
      c.style.setProperty('--wc',wd.color);
      const arte=mundoArte(m.w); if(arte) c.style.backgroundImage=arte; else c.classList.add('sin-arte');
      c.innerHTML=`${arte?'':`<span class="w-icono">${wd.ico||ICONO_JUEGO[GAME]||'🎮'}</span>`}
        <div class="w-pie"><span class="wbadge">Mundo ${wd.n}</span><b>${wd.name}</b><small>${wd.desc||''}</small>
        <span class="w-prog">${abierto?`${todo?'⭐':'✓'} ${hechos}/${m.lvs.length}`:'🔒 Bloqueado'}</span></div>`;
      if(abierto) c.onclick=()=>abrirMundo(m.w);
      g.appendChild(c);
    }
  } else {
    const m=M.find(x=>x.w===MAPA.mundo), wd=WD[m.w]||{name:m.w,color:'#888',n:0,desc:''};
    const h=document.createElement('div'); h.className='wbanner'; h.style.setProperty('--wc',wd.color);
    const arte=mundoArte(m.w); if(arte) h.style.backgroundImage=arte;
    h.innerHTML=`<button class="ghost w-volver" type="button">← Mundos</button><div><span class="wbadge">Mundo ${wd.n}</span><h3>${wd.name}</h3><small>${wd.desc||''}</small></div>`;
    h.querySelector('.w-volver').onclick=()=>{MAPA.mundo=null; renderMap();};
    g.appendChild(h);
    for(const {lv,i} of m.lvs){
      const locked=!isUnlocked(i), done=!!store.done[lv.id], et=etiquetaNivel(lv);
      const c=document.createElement('button'); c.type='button'; c.dataset.id=lv.id;
      c.className='lcard'+(locked?' locked':'')+(done?' done':'')+(lv.players===2?' coop':'')+(lv.boss?' boss':'')+(lv.long?' largo':'');
      c.style.setProperty('--wc',wd.color);
      const ico=done?'✓':lv.boss?'👑':lv.players===2?'👥':lv.editor?'🛠️':(et.replace('Nivel ','')||'•');
      const icn=lv.boss?'icon_boss':lv.players===2?'icon_coop':lv.editor?'icon_own':lv.long?'icon_level':null;
      const icono=icn&&typeof ASSETS!=='undefined'&&ASSETS[icn]?`<img class="licon" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(typeof estiloLibro==='function'?estiloLibro(ASSETS[icn]):ASSETS[icn])}">`:'';
      c.innerHTML=`${icono}<div class="lnum">${ico}</div>
        <div class="letq">${et}</div>
        <div class="ltitle">${lv.title}</div>
        <div class="chips">${lv.chips.map(x=>`<span class="chip">${x}</span>`).join('')}</div>
        <div class="lstate">${locked?'🔒 Bloqueado':done?'Completado':lv.boss?(GAME==='cocina'?'Contra reloj: que quede feliz':'Una pantalla · vence al jefe'):lv.players===2?'Puzzle para 2 jugadores':lv.long?(lv.stations&&lv.stations.some(s=>(s.blocks||[]).length)?'🏃 Nivel largo · aprendes bloques nuevos':'🏃 Nivel largo'):lv.noKeys?'🤖 Teclado apagado':'Disponible'}</div>`;
      if(!locked) c.onclick=()=>abrirNivel(lv,i);
      g.appendChild(c);
    }
  }
  if(typeof avMapa==='function') avMapa();
  temaMundo();
}

function openLevel(lv,i){
  if(typeof estAbrir==='function') estAbrir(lv);
  if(lv&&!lv.free&&!lv.sinMapa&&lv.world) MAPA.mundo=lv.world;
  level=lv; levelIndex=i; curPlayer=0;
  zone=usesRobot(lv)?(lv.zone||'robot'):'nivel';
  if(usesRobot(lv)&&GAME==='robo'&&!lv.free) seedRobot();
  const wd=GAMES[GAME].worlds[lv.world]||{name:'',color:'#888'};
  if(lv.vars) for(const v of lv.vars) if(!store.vars.includes(v)) store.vars.push(v);
  if(lv.npc){const R=robotOf(); while(R.length<3) R.push([]); const C=codeFor(lv); while(C.length<3) C.push([]);}
  $('lvTitle').innerHTML=lv.free?`🧪 Modo libre`:`<span class="wchip" style="background:${wd.color}">${wd.name}</span> ${etiquetaNivel(lv)?etiquetaNivel(lv)+' · ':''}${lv.title}`;
  $('legendKeys').textContent=lv.noKeys?'⌨️ Teclado apagado: el robot se mueve solo con su programa':'🎮 Las teclas son las que tú programes';
  renderTabs(); renderZone(); renderPalette(); renderWorkspace(); renderMission(); ctCodeUI();
  updateSoundBtn();
  show('level');
  stopGame();
}
function usesRobot(lv){if(lv.usaRobot) return true; const w=GAMES[GAME].worlds[lv.world]; return !(w&&w.persist===false)&&!lv.propio;}   // propio: el nivel tiene su programa (Desafíos), «Mi robot» no se toca
function seedRobot(){
  const R=robotOf(); if(R[0].length||R[1].length) return;
  for(const id of ['b1','pc','p2','p1','m8','m6','m5','m4','m3','m2','m1']){
    const c=store.code[id]; if(!c||!((c[0]||[]).length)) continue;
    for(let p=0;p<2;p++){R[p]=JSON.parse(JSON.stringify((c[p]||[]).filter(st=>st.blocks[0]&&st.blocks[0].type==='tecla'))); R[p].forEach(st=>{st.id=uid();st.blocks.forEach(reid);});}
    save(); setTimeout(()=>toast('🤖 Tu robot trae los controles que programaste en la Pradera. Están en «Mi robot».'),300); return;
  }
}
function renderZone(){
  const z=$('zoneSeg'); z.innerHTML='';
  const on=usesRobot(level); z.style.display=on?'':'none';
  if(!on){$('zoneTip').textContent='Cada misión empieza desde cero: ¡programa de nuevo tu robot!';return;}
  // Code Island: una sola hoja («Mi robot»). Lo que quedó en «Este nivel» de antes pasa a la hoja (pedido del profesor: las dos pestañas confundían)
  if(GAME==='robo'){
    z.style.display='none'; zone='robot';
    const C=codeFor(level), R=robotOf(); let movidas=0;
    for(let pi=0;pi<C.length;pi++) if(C[pi]&&C[pi].length){ while(R.length<=pi) R.push([]); R[pi].push(...C[pi]); movidas+=C[pi].length; C[pi]=[]; }
    if(movidas) save();
    $('zoneTip').textContent=level.editor||level.reto?'':level.reset?'Este nivel empieza desde cero':'Tu robot guarda todo lo que programaste';
    return;
  }
  for(const [k,label,tip] of [['robot','🤖 Mi robot','Se guarda y funciona en todas las misiones'],['nivel','📍 Este nivel','Solo funciona en esta misión']]){
    const b=document.createElement('button'); b.className='segb'+(zone===k?' on':''); b.textContent=label; b.title=tip;
    b.onclick=()=>{zone=k;renderZone();renderWorkspace();};
    z.appendChild(b);
  }
  $('zoneTip').textContent=zone==='robot'?'Se guarda en todas las misiones':'Solo para esta misión';
}
// mando con pocos botones (level.mando, 04-estado.js): las teclas que existen en este nivel
function mandoHtml(){
  if(level&&level.teclaCorta&&!level.mando) return `<div class="m-mando">🧩 <b>Control pequeño:</b> cada «al presionar tecla», «al hacer clic en 🏁» o «al recibir» lleva <b>un solo bloque</b>, sin «si» ni «repetir» adentro.<br><small>¿Necesitas más? Guárdalos en un <b>bloque propio</b> («definir») y pon en el evento solo su nombre.</small></div>`;
  if(!level||!level.mando) return '';
  const nom=k=>{const e=KEYS.find(x=>x[0]===k); return e?e[1]:k;};
  const fila=(ks,et)=>`<span class="m-mando-fila">${et?`<b>${et}</b> `:''}${ks.map(k=>`<kbd>${esc(nom(k))}</kbd>`).join('')}</span>`;
  const m=level.mando, porJ=Array.isArray(m[0]);
  return `<div class="m-mando">🎮 <b>Mando de este nivel:</b> ${porJ?m.map((ks,i)=>fila(ks,'Jugador '+(i+1)+':')).join(' '):fila(m)}<br><small>Las otras teclas no existen aquí: una tecla tiene que <b>decidir</b> con «si».</small></div>`;
}
function renderMission(){
  const nb=level.newBlocks.length?`<div class="m-new">✨ Bloque nuevo: ${level.newBlocks.map(t=>`<span class="chip" style="background:${CATS[DEFS[t].cat].color};color:#fff">${blockText(t)}</span>`).join(' ')}</div>`:'';
  const RV=GAME==='futbol'?FRIVALS:RIVALS, rk=GAME==='futbol'?'frival':'rival';
  const rv=level.battle?`<div class="rivals">Rival: ${RV.map(([k,l])=>`<button class="pill${(store[rk]||RV[0][0])===k?' on':''}" data-r="${k}">${l}</button>`).join(' ')}</div>`:'';
  $('mission').innerHTML=`<div class="m-goal">${level.goal}</div><div class="m-exp">${level.explain}</div>${mandoHtml()}${nb}${typeof estLista==='function'&&level.stations?estLista():''}${rv}${typeof duPanel==='function'?duPanel():''}`;
  if(typeof duConectar==='function') duConectar();
  $('mission').querySelectorAll('[data-est]').forEach(b=>b.onclick=()=>estVer(+b.dataset.est));
  $('mission').querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{store[rk]=b.dataset.r;save();renderMission();stopGame();});
  if(typeof edPanel==='function') edPanel();
  if(typeof difPanel==='function') difPanel();
  if(typeof avBotonMision==='function') avBotonMision();
}
function blockText(t){return DEFS[t].parts.map(p=>typeof p==='string'?p:p.type==='flag'?'▶':p.type==='key'?'(tecla)':p.type==='cond'?'⟨ ⟩':p.type==='fname'||p.type==='fnamep'?'(mi bloque)':p.type==='text'&&p.k==='name'?'(nombre)':'( )').join(' ')+(DEFS[t].mid?' / si no':'');}

function renderTabs(){
  const t=$('tabs'); t.innerHTML='';
  if(level.players<2&&!level.npc) return;
  const quien=[...Array(level.players).keys()]; if(level.npc) quien.push(2);
  for(const p of quien){
    const b=document.createElement('button');
    b.className='tab'+(p===curPlayer?' on':'')+(p===2?' npc':'');
    b.innerHTML=p===2?`<span class="dot" style="background:${NPC_COL}"></span>${level.npcAmigo?'🤝 Ayudante':'👾 Enemigos'}`:`<span class="dot" style="background:${GAME==='cocina'?CO_COL[p]:colP(p)}"></span>${level.tabs?level.tabs[p]:level.players>1?'Jugador '+(p+1):'🎮 Tu robot'}`;
    b.onclick=()=>{curPlayer=p;renderTabs();renderWorkspace();};
    t.appendChild(b);
  }
}

