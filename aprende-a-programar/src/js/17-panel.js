"use strict";
/* =========================================================
   PANEL DEL PROFESOR
   Cursos, alumnos (progreso, contraseña, mover, borrar, ver programas),
   equipos y ranking. Usa las acciones profe.* del servidor.
   ========================================================= */
const PKEY='robomisiones_profe';   // token del profesor en sessionStorage (se cierra con la pestaña)
let pToken=null, pCursos=[], pCurso=null, pTab='alumnos';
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
    d.innerHTML=`<b>${esc(c.nombre)}</b><span class="p-codigo" title="Código para crear cuentas">${esc(c.codigo)}</span><small>${c.alumnos} alumno${c.alumnos===1?'':'s'} · ${c.activo?'abierto':'cerrado'}</small><button type="button" class="p-activo pill" title="${c.activo?'Cerrar: nadie más se registra con este código':'Abrir: se puede registrar con este código'}">${c.activo?'🔓 Cerrar registro':'🔒 Abrir registro'}</button>`;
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
  modal(`<h3>✅ Curso creado</h3><p>Código para que tus alumnos creen su cuenta:</p><p class="p-codigo grande">${esc(r.codigo)}</p>`,[['Listo','big',()=>closeModal()]]);
};

/* --- pestañas --- */
function elegirTab(t){pTab=t; for(const [id,k] of [['pTabAlumnos','alumnos'],['pTabEquipos','equipos'],['pTabRanking','ranking']]) $(id).classList.toggle('on',k===t); pintarTab();}
$('pTabAlumnos').onclick=()=>elegirTab('alumnos'); $('pTabEquipos').onclick=()=>elegirTab('equipos'); $('pTabRanking').onclick=()=>elegirTab('ranking');
function pintarTab(){if(!pCurso) return; ({alumnos:pintarAlumnos,equipos:pintarEquipos,ranking:pintarRankingProfe})[pTab]();}
const nombreCurso=c=>{const x=pCursos.find(k=>k.codigo===c); return x?x.nombre:c;};

/* --- alumnos --- */
async function pintarAlumnos(){
  pCargando();
  const [r,q]=await Promise.all([pLlamar('profe.alumnos',{curso:pCurso}),pLlamar('profe.equipos',{curso:pCurso})]);
  if(!r.ok) return pError(r.error); if(!q.ok) return pError(q.error);
  const equipos=q.equipos||[], al=r.alumnos||[];
  if(!al.length){pCont().innerHTML=`<p class="p-vacio">Nadie se registró todavía. Comparte el código <b class="p-codigo">${esc(pCurso)}</b> con tus alumnos.</p>`; return;}
  const juegos=GAME_ORDER.map(id=>GAMES[id]);
  const cab=juegos.map(g=>`<th title="${esc(g.name)}">${esc(g.grade)}${g.tag?'<br><small>'+esc(g.tag)+'</small>':''}</th>`).join('');
  pCont().innerHTML=`<div class="scroll"><table class="p-tabla"><thead><tr><th>Alumno</th><th>Equipo</th>${cab}<th>Puntos</th><th>Último acceso</th><th>Acciones</th></tr></thead><tbody></tbody></table></div>`;
  const tb=pCont().querySelector('tbody');
  for(const a of al){
    const tr=document.createElement('tr'); tr.dataset.u=a.usuario;
    const celdas=juegos.map(g=>{const n=Number(a.resumen&&a.resumen[g.id])||0; return `<td class="${n>=g.levels.length?'p-lleno':n?'':'p-cero'}">${n}/${g.levels.length}</td>`;}).join('');
    tr.innerHTML=`<td><b>${esc(a.nombre)}</b><br><small>${esc(a.usuario)}</small></td>
      <td><select class="p-equipo" aria-label="Equipo"><option value="">— sin equipo —</option>${equipos.map(e=>`<option value="${esc(e.equipo)}"${e.equipo===a.equipo?' selected':''}>${esc(e.equipo)}</option>`).join('')}</select></td>
      ${celdas}<td><b>${Number(a.puntos)||0}</b></td><td><small>${fecha(a.ultimoAcceso)}</small></td>
      <td><div class="p-acc"><button type="button" class="pill p-ver" title="Ver sus programas">👀</button><button type="button" class="pill p-reset" title="Restablecer contraseña">🔑</button><button type="button" class="pill p-borrar" title="Borrar cuenta">🗑</button>
      <select class="p-mover" aria-label="Mover a otro curso"><option value="">Mover a…</option>${pCursos.filter(c=>c.codigo!==pCurso).map(c=>`<option value="${esc(c.codigo)}">${esc(c.nombre)}</option>`).join('')}</select></div></td>`;
    tr.querySelector('.p-equipo').onchange=async e=>{const x=await pLlamar('profe.asignar',{usuario:a.usuario,equipo:e.target.value}); if(!x.ok) return pError(x.error); pintarAlumnos();};
    tr.querySelector('.p-ver').onclick=()=>verPrograma(a);
    tr.querySelector('.p-reset').onclick=()=>confirmar(`<h3>🔑 Restablecer contraseña</h3><p>¿Dar una contraseña temporal a <b>${esc(a.nombre)}</b>? Su contraseña actual dejará de servir y deberá elegir una nueva al entrar.</p>`,'Restablecer',async()=>{
      const x=await pLlamar('profe.resetPass',{usuario:a.usuario}); if(!x.ok){closeModal(); return pError(x.error);}
      modal(`<h3>🔑 Contraseña temporal</h3><p>Entrégale a <b>${esc(a.nombre)}</b> (usuario <b>${esc(a.usuario)}</b>) esta contraseña:</p><p class="p-codigo grande" id="pTemporal">${esc(x.temporal)}</p><p style="font-size:14px;color:#6e6e73">Al entrar, la app le pedirá elegir una nueva.</p>`,[['Listo','big',()=>closeModal()]]);
    });
    tr.querySelector('.p-mover').onchange=e=>{const dest=e.target.value; if(!dest) return; e.target.value='';
      confirmar(`<h3>↪ Mover de curso</h3><p>¿Mover a <b>${esc(a.nombre)}</b> a <b>${esc(nombreCurso(dest))}</b>? Saldrá de su equipo.</p>`,'Mover',async()=>{closeModal(); const x=await pLlamar('profe.mover',{usuario:a.usuario,curso:dest}); if(!x.ok) return pError(x.error); await pintarCursos(); pintarAlumnos();});};
    tr.querySelector('.p-borrar').onclick=()=>confirmar(`<h3>🗑 Borrar cuenta</h3><p>¿Borrar la cuenta de <b>${esc(a.nombre)}</b> (${esc(a.usuario)}) y todo su progreso en la nube? No se puede deshacer.</p>`,'Borrar',async()=>{closeModal(); const x=await pLlamar('profe.borrar',{usuario:a.usuario}); if(!x.ok) return pError(x.error); await pintarCursos(); pintarAlumnos();});
    tb.appendChild(tr);
  }
}

/* --- ver los programas de un alumno (solo lectura) --- */
const ROBOT_JUEGO={robot:'robo',robot2:'robo2',robotH:'huerto',robotB:'brawl',robotF:'futbol',robotC:'ciudad'};
function misionPorId(id){for(const g of GAME_ORDER){const l=GAMES[g].levels.find(x=>x.id===id); if(l) return {g:GAMES[g],l};} return null;}
async function verPrograma(a){
  modal(`<h3>👀 Programas de ${esc(a.nombre)}</h3><p>Cargando…</p>`,[['Cerrar','big',()=>closeModal()]]);
  const r=await pLlamar('profe.alumno',{usuario:a.usuario});
  if(!r.ok) return modal(`<h3>👀 Programas</h3><p class="cerr">${esc(r.error)}</p>`,[['Cerrar','big',()=>closeModal()]]);
  const st=r.estado||{}, ops=[];
  for(const k of Object.keys(ROBOT_JUEGO)) if(Array.isArray(st[k])&&st[k].some(x=>Array.isArray(x)&&x.length)) ops.push([k,'🤖 Mi robot · '+GAMES[ROBOT_JUEGO[k]].name,st[k]]);
  for(const id of Object.keys(st.code||{})){const v=st.code[id]; if(!Array.isArray(v)||!v.some(x=>Array.isArray(x)&&x.length)) continue; const m=misionPorId(id); ops.push(['c:'+id,m?`📍 ${m.g.name} · ${m.l.title}`:`📍 ${id}`,v]);}
  const hechas=Object.keys(st.done||{}).length;
  modal(`<h3>👀 Programas de ${esc(a.nombre)}</h3><p>${hechas} misiones completadas · actualizado ${fecha(r.actualizado)}</p>
    ${ops.length?`<select id="pVerMision" class="p-sel" aria-label="Programa">${ops.map(([k,t])=>`<option value="${esc(k)}">${esc(t)}</option>`).join('')}</select>`:'<p class="p-vacio">Todavía no tiene programas guardados.</p>'}
    <div id="pVerProg" class="p-prog"></div>`,[['Cerrar','big',()=>closeModal()]]);
  const pintar=()=>{
    const box=$('pVerProg'); box.innerHTML=''; const o=ops.find(x=>x[0]===$('pVerMision').value); if(!o) return;
    o[2].forEach((pilas,pi)=>{
      if(!Array.isArray(pilas)||!pilas.length) return;
      const s=document.createElement('div'); s.className='sol';
      if(o[2].length>1&&o[2][1]&&o[2][1].length){const t=document.createElement('div'); t.className='sol-title'; t.textContent='Jugador '+(pi+1); s.appendChild(t);}
      for(const p of pilas){try{if(p&&Array.isArray(p.blocks)) s.appendChild(stackEl({id:uid(),blocks:JSON.parse(JSON.stringify(p.blocks))},'ro'));}catch(e){}}
      box.appendChild(s);
    });
    for(const i of box.querySelectorAll('input,select')) i.disabled=true;
  };
  if(ops.length){$('pVerMision').onchange=pintar; pintar();}
}

/* --- equipos --- */
async function pintarEquipos(){
  pCargando();
  const r=await pLlamar('profe.equipos',{curso:pCurso}); if(!r.ok) return pError(r.error);
  pCont().innerHTML=`<form id="pFormEquipo" class="p-nuevo"><input id="pNuevoEquipo" placeholder="Nombre del equipo, por ejemplo Cohetes" maxlength="40" aria-label="Nombre del equipo nuevo"><button id="pCrearEquipo" class="pill" type="submit">＋ Crear equipo</button></form>
    <p style="font-size:14px;color:#6e6e73">Para poner alumnos en un equipo, usa la columna «Equipo» de la pestaña Alumnos.</p><div class="p-equipos"></div>`;
  const box=pCont().querySelector('.p-equipos');
  if(!(r.equipos||[]).length) box.innerHTML='<p class="p-vacio">Este curso todavía no tiene equipos.</p>';
  for(const e of r.equipos||[]){
    const d=document.createElement('div'); d.className='p-eq'; d.dataset.eq=e.equipo;
    d.innerHTML=`<b>${esc(e.equipo)}</b><small>${e.integrantes.length} integrante${e.integrantes.length===1?'':'s'}${e.integrantes.length?': '+e.integrantes.map(esc).join(', '):''}</small><span><button type="button" class="pill p-eq-ren">✏️ Renombrar</button><button type="button" class="pill p-eq-borrar">🗑 Borrar</button></span>`;
    d.querySelector('.p-eq-ren').onclick=()=>{
      confirmar(`<h3>✏️ Renombrar equipo</h3><form class="cform" onsubmit="return false"><label>Nombre nuevo <input id="pNombreNuevo" maxlength="40"></label></form><p id="cErr" class="cerr"></p>`,'Guardar',async()=>{
        const x=await pLlamar('profe.equipo',{curso:pCurso,accion2:'renombrar',equipo:e.equipo,nuevo:$('pNombreNuevo').value}); if(!x.ok) return cErr(x.error); closeModal(); pintarEquipos();});
      $('pNombreNuevo').value=e.equipo; $('pNombreNuevo').select();
    };
    d.querySelector('.p-eq-borrar').onclick=()=>confirmar(`<h3>🗑 Borrar equipo</h3><p>¿Borrar el equipo <b>${esc(e.equipo)}</b>? Sus integrantes quedan sin equipo (no se borra su progreso).</p>`,'Borrar',async()=>{closeModal(); const x=await pLlamar('profe.equipo',{curso:pCurso,accion2:'borrar',equipo:e.equipo}); if(!x.ok) return pError(x.error); pintarEquipos();});
    box.appendChild(d);
  }
  $('pFormEquipo').onsubmit=async ev=>{ev.preventDefault(); const n=$('pNuevoEquipo').value.trim(); if(!n) return; const x=await pLlamar('profe.equipo',{curso:pCurso,accion2:'crear',equipo:n}); if(!x.ok) return pError(x.error); pintarEquipos();};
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
