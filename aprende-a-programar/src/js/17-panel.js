"use strict";
/* =========================================================
   PANEL DEL PROFESOR
   Cursos, equipos (integrantes, progreso, contraseña, mover, borrar,
   ver programas) y ranking. Usa las acciones profe.* del servidor.
   ========================================================= */
const PKEY='robomisiones_profe';   // token del profesor en sessionStorage (se cierra con la pestaña)
let pToken=null, pCursos=[], pCurso=null, pTab='equipos';
try{pToken=sessionStorage.getItem(PKEY);}catch(e){}

const fecha=t=>{if(!t) return '—'; const d=new Date(Number(t)); return d.toLocaleDateString('es-EC',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('es-EC',{hour:'2-digit',minute:'2-digit',hour12:false});};
const pCont=()=>$('pContenido');
function pCargando(){pCont().innerHTML='<p class="p-cargando">Cargando…</p>';}
function pError(m){pCont().innerHTML=`<p class="cerr">${esc(m)}</p>`;}
// llama al servidor con el token del profesor; si se venció, vuelve a pedir la contraseña
async function pLlamar(accion,datos){
  const r=await llamar(accion,Object.assign({token:pToken},datos||{}));
  if(!r.ok&&r.codigo==='sesion'){pToken=null; try{sessionStorage.removeItem(PKEY);}catch(e){} abrirPanel();}
  if(!r.ok&&r.codigo==='red') r.error='Sin conexión con el servidor. El panel necesita internet.';
  return r;
}
function confirmar(html,etiqueta,fn){
  modal(html,[['Cancelar','pill',()=>closeModal()],[etiqueta,'big',fn]]);
  const bs=document.querySelectorAll('#modalCard .modal-btns button'); bs[bs.length-1].id='pConfirmar';
}

/* --- entrar al panel --- */
function abrirPanel(){
  if(pToken){show('panel'); pintarCursos(); return;}
  modal(`<h3>🧑‍🏫 Panel del profesor</h3><p>Escribe la contraseña de profesor que fijaste en la hoja de cálculo.</p>
  <form id="ppForm" class="cform"><label>Contraseña de profesor <input id="ppPass" type="password" autocomplete="current-password" maxlength="64"></label>
  <button id="ppBtn" class="big" type="submit">Entrar al panel</button></form><p id="cErr" class="cerr" role="alert"></p>`,[['Cancelar','pill',()=>closeModal()]]);
  $('ppPass').focus();
  $('ppForm').onsubmit=async e=>{
    e.preventDefault(); const b=$('ppBtn'); b.disabled=true; b.textContent='Conectando…';
    const r=await llamar('profe.entrar',{pass:$('ppPass').value});
    b.disabled=false; b.textContent='Entrar al panel';
    if(!r.ok) return cErr(r.codigo==='red'?'El panel necesita internet.':(r.error||'No se pudo entrar.'));
    pToken=r.token; try{sessionStorage.setItem(PKEY,pToken);}catch(e){}
    closeModal(); show('panel'); pintarCursos();
  };
}

/* --- cursos --- */
async function pintarCursos(){
  const r=await pLlamar('profe.cursos'); if(!r.ok) return pError(r.error);
  pCursos=r.cursos||[];
  const box=$('pCursos'); box.innerHTML='';
  if(!pCursos.length) box.innerHTML='<p class="p-vacio">Todavía no hay cursos.</p>';
  for(const c of pCursos){
    const d=document.createElement('div'); d.className='p-curso'+(pCurso===c.codigo?' on':''); d.dataset.codigo=c.codigo; d.tabIndex=0;
    d.innerHTML=`<b>${esc(c.nombre)}</b><span class="p-codigo" title="Código para crear cuentas">${esc(c.codigo)}</span><small>${c.equipos} equipo${c.equipos===1?'':'s'} · ${c.activo?'abierto':'cerrado'}</small><button type="button" class="p-activo pill" title="${c.activo?'Cerrar: nadie más se registra con este código':'Abrir: se puede registrar con este código'}">${c.activo?'🔓 Cerrar registro':'🔒 Abrir registro'}</button>`;
    d.onclick=e=>{if(e.target.closest('.p-activo')) return; pCurso=c.codigo; pintarCursos(); pintarTab();};
    d.onkeydown=e=>{if(e.key==='Enter') d.onclick(e);};
    d.querySelector('.p-activo').onclick=async()=>{const x=await pLlamar('profe.activarCurso',{codigo:c.codigo,activo:!c.activo}); if(!x.ok) return pError(x.error); pintarCursos();};
    box.appendChild(d);
  }
}
$('pFormCurso').onsubmit=async e=>{
  e.preventDefault(); const n=$('pNuevoCurso').value.trim(); if(!n) return;
  const r=await pLlamar('profe.crearCurso',{nombre:n}); if(!r.ok) return pError(r.error);
  $('pNuevoCurso').value=''; pCurso=r.codigo; await pintarCursos(); pintarTab();
  modal(`<h3>✅ Curso creado</h3><p>Código para que cada equipo cree su cuenta:</p><p class="p-codigo grande">${esc(r.codigo)}</p>`,[['Listo','big',()=>closeModal()]]);
};

/* --- pestañas --- */
function elegirTab(t){pTab=t; for(const [id,k] of [['pTabEquipos','equipos'],['pTabRanking','ranking']]) $(id).classList.toggle('on',k===t); pintarTab();}
$('pTabEquipos').onclick=()=>elegirTab('equipos'); $('pTabRanking').onclick=()=>elegirTab('ranking');
function pintarTab(){if(!pCurso) return; ({equipos:pintarEquipos,ranking:pintarRankingProfe})[pTab]();}
const nombreCurso=c=>{const x=pCursos.find(k=>k.codigo===c); return x?x.nombre:c;};

/* --- equipos: cada fila es una cuenta compartida por sus integrantes --- */
async function pintarEquipos(){
  pCargando();
  const r=await pLlamar('profe.equipos',{curso:pCurso}); if(!r.ok) return pError(r.error);
  const eqs=r.equipos||[];
  if(!eqs.length){pCont().innerHTML=`<p class="p-vacio">Ningún equipo se registró todavía. Comparte el código <b class="p-codigo">${esc(pCurso)}</b>: en cada equipo, una persona toca «👥 Entrar con mi equipo → Crear equipo».</p>`; return;}
  const juegos=GAME_ORDER.map(id=>GAMES[id]);
  const cab=juegos.map(g=>`<th title="${esc(g.name)}">${esc(g.grade)}${g.tag?'<br><small>'+esc(g.tag)+'</small>':''}</th>`).join('');
  pCont().innerHTML=`<div class="scroll"><table class="p-tabla"><thead><tr><th>Equipo</th><th>Integrantes</th>${cab}<th>Puntos</th><th>Último acceso</th><th>Acciones</th></tr></thead><tbody></tbody></table></div>`;
  const tb=pCont().querySelector('tbody');
  for(const a of eqs){
    const tr=document.createElement('tr'); tr.dataset.u=a.usuario;
    const celdas=juegos.map(g=>{const n=Number(a.resumen&&a.resumen[g.id])||0; return `<td class="${n>=g.levels.length?'p-lleno':n?'':'p-cero'}">${n}/${g.levels.length}</td>`;}).join('');
    tr.innerHTML=`<td><b>${esc(a.equipo)}</b><br><small>usuario: ${esc(a.usuario)}</small></td>
      <td class="p-ints">${(a.integrantes||[]).map(esc).join('<br>')}</td>
      ${celdas}<td><b>${Number(a.puntos)||0}</b></td><td><small>${fecha(a.ultimoAcceso)}</small></td>
      <td><div class="p-acc"><button type="button" class="pill p-ver" title="Ver sus programas">👀</button><button type="button" class="pill p-editar" title="Cambiar nombre o integrantes">✏️</button><button type="button" class="pill p-reset" title="Restablecer contraseña">🔑</button><button type="button" class="pill p-borrar" title="Borrar equipo">🗑</button>
      <select class="p-mover" aria-label="Mover a otro curso"><option value="">Mover a…</option>${pCursos.filter(c=>c.codigo!==pCurso).map(c=>`<option value="${esc(c.codigo)}">${esc(c.nombre)}</option>`).join('')}</select></div></td>`;
    tr.querySelector('.p-ver').onclick=()=>verPrograma(a);
    tr.querySelector('.p-editar').onclick=()=>{
      confirmar(`<h3>✏️ Editar equipo</h3><form class="cform" onsubmit="return false"><label>Nombre del equipo <input id="pEqNombre" maxlength="40"></label>
        <label>Integrantes <small>(uno por línea, máximo 6)</small><textarea id="pEqInts" rows="6"></textarea></label></form><p id="cErr" class="cerr"></p>`,'Guardar',async()=>{
        const x=await pLlamar('profe.editar',{usuario:a.usuario,equipo:$('pEqNombre').value,integrantes:$('pEqInts').value}); if(!x.ok) return cErr(x.error); closeModal(); pintarEquipos();});
      $('pEqNombre').value=a.equipo; $('pEqInts').value=(a.integrantes||[]).join('\n'); $('pEqNombre').focus();
    };
    tr.querySelector('.p-reset').onclick=()=>confirmar(`<h3>🔑 Restablecer contraseña</h3><p>¿Dar una contraseña temporal al equipo <b>${esc(a.equipo)}</b>? La actual deja de servir y, al entrar, el equipo elige una nueva.</p>`,'Restablecer',async()=>{
      const x=await pLlamar('profe.resetPass',{usuario:a.usuario}); if(!x.ok){closeModal(); return pError(x.error);}
      modal(`<h3>🔑 Contraseña temporal</h3><p>Entrégale al equipo <b>${esc(a.equipo)}</b> (usuario <b>${esc(a.usuario)}</b>) esta contraseña:</p><p class="p-codigo grande" id="pTemporal">${esc(x.temporal)}</p><p style="font-size:14px;color:#6e6e73">Al entrar, la app les pide elegir una nueva.</p>`,[['Listo','big',()=>closeModal()]]);
    });
    tr.querySelector('.p-mover').onchange=e=>{const dest=e.target.value; if(!dest) return; e.target.value='';
      confirmar(`<h3>↪ Mover de curso</h3><p>¿Mover el equipo <b>${esc(a.equipo)}</b> a <b>${esc(nombreCurso(dest))}</b>? Conserva su progreso.</p>`,'Mover',async()=>{closeModal(); const x=await pLlamar('profe.mover',{usuario:a.usuario,curso:dest}); if(!x.ok) return pError(x.error); await pintarCursos(); pintarEquipos();});};
    tr.querySelector('.p-borrar').onclick=()=>confirmar(`<h3>🗑 Borrar equipo</h3><p>¿Borrar la cuenta del equipo <b>${esc(a.equipo)}</b> (${esc(a.usuario)}) y todo su progreso en la nube? No se puede deshacer.</p>`,'Borrar',async()=>{closeModal(); const x=await pLlamar('profe.borrar',{usuario:a.usuario}); if(!x.ok) return pError(x.error); await pintarCursos(); pintarEquipos();});
    tb.appendChild(tr);
  }
}

/* --- ver los programas de un equipo (solo lectura) --- */
const ROBOT_JUEGO={robot:'robo',robot2:'robo2',robotH:'huerto',robotB:'brawl',robotF:'futbol',robotC:'ciudad',robotM:'mina'};
function misionPorId(id){for(const g of GAME_ORDER){const l=GAMES[g].levels.find(x=>x.id===id); if(l) return {g:GAMES[g],l};} return null;}
// ficha de habilidades que el equipo llenó en el nivel final de Robo Misiones (texto de alumnos: siempre con esc)
function fichaPanel(f){
  if(!f||typeof f!=='object') return '';
  return `<details class="p-ficha" open><summary>📋 Ficha de habilidades ${f.fecha?'· '+esc(f.fecha):''}</summary>
    ${f.nombres?`<p><b>${esc(f.nombres)}</b></p>`:''}
    <p><b>✨ Lo que crearon o mejoraron:</b></p><div class="p-ficha-txt">${esc(f.creadas||'—')}</div>
    <p><b>🚧 Lo que quisieron programar y no se pudo:</b></p><div class="p-ficha-txt">${esc(f.noSePudo||'—')}</div></details>`;
}
async function verPrograma(a){
  modal(`<h3>👀 Programas de ${esc(a.equipo)}</h3><p>Cargando…</p>`,[['Cerrar','big',()=>closeModal()]]);
  const r=await pLlamar('profe.equipo',{usuario:a.usuario});
  if(!r.ok) return modal(`<h3>👀 Programas</h3><p class="cerr">${esc(r.error)}</p>`,[['Cerrar','big',()=>closeModal()]]);
  const st=r.estado||{}, ops=[];
  for(const k of Object.keys(ROBOT_JUEGO)) if(Array.isArray(st[k])&&st[k].some(x=>Array.isArray(x)&&x.length)) ops.push([k,'🤖 Mi robot · '+GAMES[ROBOT_JUEGO[k]].name,st[k]]);
  for(const id of Object.keys(st.code||{})){const v=st.code[id]; if(!Array.isArray(v)||!v.some(x=>Array.isArray(x)&&x.length)) continue; const m=misionPorId(id); ops.push(['c:'+id,m?`📍 ${m.g.name} · ${m.l.title}`:`📍 ${id}`,v]);}
  const hechas=Object.keys(st.done||{}).length;
  modal(`<h3>👀 Programas de ${esc(a.equipo)}</h3><p>${hechas} misiones completadas · actualizado ${fecha(r.actualizado)}</p>
    ${ops.length?`<select id="pVerMision" class="p-sel" aria-label="Programa">${ops.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join('')}</select>`:'<p class="p-vacio">Todavía no tiene programas guardados.</p>'}
    <div id="pVerProg" class="p-prog"></div>${fichaPanel(st.ficha)}`,[['Cerrar','big',()=>closeModal()]]);
  const pintar=()=>{
    const box=$('pVerProg'); box.innerHTML=''; const o=ops.find(x=>x[0]===$('pVerMision').value); if(!o) return;
    o[2].forEach((pilas,pi)=>{
      if(!Array.isArray(pilas)||!pilas.length) return;
      const s=document.createElement('div'); s.className='sol';
      if(o[2].length>1&&((o[2][1]&&o[2][1].length)||(o[2][2]&&o[2][2].length))){const t=document.createElement('div'); t.className='sol-title'; t.textContent=pi===2?'👾 Enemigos':'Jugador '+(pi+1); s.appendChild(t);}
      for(const p of pilas){try{if(p&&Array.isArray(p.blocks)) s.appendChild(stackEl({id:uid(),blocks:JSON.parse(JSON.stringify(p.blocks))},'ro'));}catch(e){}}
      box.appendChild(s);
    });
    for(const i of box.querySelectorAll('input,select')) i.disabled=true;
  };
  if(ops.length){$('pVerMision').onchange=pintar; pintar();}
}

/* --- ranking --- */
async function pintarRankingProfe(){
  pCargando();
  const r=await pLlamar('profe.ranking',{curso:pCurso}); if(!r.ok) return pError(r.error);
  pCont().innerHTML=rankingHTML(r.equipos||[],null,nombreCurso(pCurso));
}

$('pVolver').onclick=()=>{renderCourses(); show('home');};
$('pSalir').onclick=()=>{pToken=null; pCurso=null; try{sessionStorage.removeItem(PKEY);}catch(e){} $('pCursos').innerHTML=''; pCont().innerHTML='<p class="p-vacio">Elige un curso a la izquierda o crea uno nuevo.</p>'; renderCourses(); show('home');};
$('btnPanel').onclick=()=>abrirPanel();
$('btnPanel').classList.toggle('oculto',!SERVIDOR);
