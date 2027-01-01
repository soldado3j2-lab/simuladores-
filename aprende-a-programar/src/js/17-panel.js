"use strict";
/* =========================================================
   PANEL DEL PROFESOR
   Cursos, grupos (integrantes con su usuario, progreso, contraseñas,
   mover, borrar, ver programas) y ranking. Usa las acciones profe.* del servidor.
   ========================================================= */
const PKEY='robomisiones_profe';   // token del profesor en sessionStorage (se cierra con la pestaña)
let pToken=null, pColegio=COLEGIOS[0], pCursos=[], pCurso=null, pTab='equipos';
try{pToken=sessionStorage.getItem(PKEY); const n=sessionStorage.getItem(PKEY+'_colegio'); pColegio=COLEGIOS.find(k=>k.nombre===n)||pColegio;}catch(e){}

const fecha=t=>{if(!t) return '—'; const d=new Date(Number(t)); return d.toLocaleDateString('es-EC',{day:'2-digit',month:'2-digit'})+' '+d.toLocaleTimeString('es-EC',{hour:'2-digit',minute:'2-digit',hour12:false});};
const pCont=()=>$('pContenido');
function pCargando(){pCont().innerHTML='<p class="p-cargando">Cargando…</p>';}
function pError(m){pCont().innerHTML=`<p class="cerr">${esc(m)}</p>`;}
// llama al servidor con el token del profesor; si se venció, vuelve a pedir la contraseña
async function pLlamar(accion,datos){
  const r=await llamar(accion,Object.assign({token:pToken},datos||{}),pColegio.url);
  if(!r.ok&&r.codigo==='sesion'){pToken=null; try{sessionStorage.removeItem(PKEY);}catch(e){} abrirPanel();}
  if(!r.ok&&r.codigo==='red') r.error=msgRed(r,'Sin conexión con el servidor. El panel necesita internet.');
  return r;
}
function confirmar(html,etiqueta,fn){
  modal(html,[['Cancelar','pill',()=>closeModal()],[etiqueta,'big',fn]]);
  const bs=document.querySelectorAll('#modalCard .modal-btns button'); bs[bs.length-1].id='pConfirmar';
}

/* --- entrar al panel --- */
function abrirPanel(){
  if(pToken){show('panel'); pintarCursos(); return;}
  modal(`<h3>🧑‍🏫 Panel del profesor</h3><p>Escribe tu contraseña de profesor. <b>La primera vez</b> en este colegio, la que escribas aquí queda como tu contraseña (mínimo 8 caracteres).</p>
  <form id="ppForm" class="cform">${COLEGIOS.length>1?`<label>Colegio <select id="ppColegio">${COLEGIOS.map(k=>`<option${k===pColegio?' selected':''}>${esc(k.nombre)}</option>`).join('')}</select></label>`:''}<label>Contraseña de profesor <input id="ppPass" type="password" autocomplete="current-password" maxlength="64"></label>
  <button id="ppBtn" class="big" type="submit">Entrar al panel</button></form><p id="cErr" class="cerr" role="alert"></p>`,[['Cancelar','pill',()=>closeModal()]]);
  $('ppPass').focus();
  $('ppForm').onsubmit=async e=>{
    e.preventDefault(); const b=$('ppBtn'); b.disabled=true; b.textContent='Conectando…';
    if($('ppColegio')) pColegio=COLEGIOS[$('ppColegio').selectedIndex];   // aquí sí se elige: en un colegio nuevo, la primera contraseña que llega queda como la del profesor
    const r=await llamar('profe.entrar',{pass:$('ppPass').value},pColegio.url);
    b.disabled=false; b.textContent='Entrar al panel';
    if(!r.ok) return cErr(r.codigo==='red'?'No se pudo conectar con el servidor del colegio. Revisa que haya internet. Si hay, el servidor no está publicado para «Cualquier persona» (Apps Script → Implementar → Administrar implementaciones).':(r.error||'No se pudo entrar.'));
    pToken=r.token; try{sessionStorage.setItem(PKEY,pToken); sessionStorage.setItem(PKEY+'_colegio',pColegio.nombre);}catch(e){}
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
    d.innerHTML=`<b>${esc(c.nombre)}</b><span class="p-codigo" title="Código para crear grupos">${esc(c.codigo)}</span><small>${c.grupos} grupo${c.grupos===1?'':'s'} · ${c.alumnos} alumno${c.alumnos===1?'':'s'} · ${c.activo?'abierto':'cerrado'}</small><button type="button" class="p-activo pill" title="${c.activo?'Cerrar: nadie más se registra con este código':'Abrir: se puede registrar con este código'}">${c.activo?'🔓 Cerrar registro':'🔒 Abrir registro'}</button>`;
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
  modal(`<h3>✅ Curso creado</h3><p>Código para que cada grupo se registre:</p><p class="p-codigo grande">${esc(r.codigo)}</p>`,[['Listo','big',()=>closeModal()]]);
};

/* --- pestañas --- */
function elegirTab(t){pTab=t; for(const [id,k] of [['pTabEquipos','equipos'],['pTabRanking','ranking'],['pTabMonedas','monedas']]) $(id).classList.toggle('on',k===t); pintarTab();}
$('pTabEquipos').onclick=()=>elegirTab('equipos'); $('pTabRanking').onclick=()=>elegirTab('ranking'); $('pTabMonedas').onclick=()=>elegirTab('monedas');
function pintarTab(){if(!pCurso) return; ({equipos:pintarEquipos,ranking:pintarRankingProfe,monedas:pintarMonedas})[pTab]();}

/* --- monedas: cada Desafío ganado da una moneda al grupo; el profe marca cuándo la entregó --- */
const misJuego=j=>j.levels.filter(l=>!l.revancha).length;   // las revanchas son un extra: no cuentan en el total
function desafioPorId(id){for(const g of GAME_ORDER){const l=GAMES[g].levels.find(x=>x.id===id&&opcional(x)); if(l) return {g:GAMES[g],l};} return null;}
async function pintarMonedas(){
  pCargando();
  const r=await pLlamar('profe.grupos',{curso:pCurso}); if(!r.ok) return pError(r.error);
  const gs=r.grupos||[];
  if(!gs.length){pCont().innerHTML='<p class="p-vacio">Ningún grupo se registró todavía.</p>'; return;}
  let pendTotal=0;
  const filas=gs.map(g=>{
    const ganadas=((g.resumen&&g.resumen.desafios)||[]).filter(id=>desafioPorId(id)), ent=g.entregadas||[];
    const pend=ganadas.filter(id=>!ent.includes(id)).length; pendTotal+=pend;
    const chips=ganadas.map(id=>{const d=desafioPorId(id), ok=ent.includes(id);
      return `<button type="button" class="p-mon${ok?' ok':''}" data-g="${esc(g.grupo)}" data-d="${esc(id)}" data-ok="${ok?1:0}" title="${ok?'Entregada · toca para deshacer':'Toca cuando le entregues la moneda'}">${ok?'✓':'🪙'} ${esc(d.g.grade)} · ${esc(d.l.title)}</button>`;}).join('');
    return `<tr><td><b>${esc(g.nombre)}</b><br><small>${(g.integrantes||[]).map(a=>esc(a.nombre)).join(', ')}</small></td>
      <td>${ganadas.length}</td><td>${pend?`<span class="p-mon-pend">${pend}</span>`:'0'}</td>
      <td><div class="p-mon-lista">${chips||'<small>Todavía no gana ningún Desafío ni revancha.</small>'}</div></td></tr>`;
  }).join('');
  pCont().innerHTML=`<p class="p-vacio">Cada <b>Desafío</b> y cada <b>revancha 👑👑</b> que ganan da <b>una moneda</b> al grupo. Cuando se la entregues, toca la moneda para marcarla como entregada. ${pendTotal?`Te faltan por entregar: <b>${pendTotal}</b>.`:'No tienes monedas pendientes.'}</p>
    <div class="scroll"><table class="p-tabla"><thead><tr><th>Grupo</th><th>Ganadas</th><th>Por entregar</th><th>Desafíos y revanchas</th></tr></thead><tbody>${filas}</tbody></table></div>`;
  for(const b of pCont().querySelectorAll('.p-mon')) b.onclick=async()=>{
    const ok=b.dataset.ok==='1'; b.disabled=true;
    const x=await pLlamar('profe.moneda',{grupo:b.dataset.g,desafio:b.dataset.d,entregada:!ok});
    if(!x.ok) return pError(/desconocida/i.test(x.error||'')?'Tu servidor tiene el código anterior: pega el Codigo.gs nuevo y publica una «Nueva versión» (servidor/LEEME.md).':x.error);
    pintarMonedas();
  };
}
const nombreCurso=c=>{const x=pCursos.find(k=>k.codigo===c); return x?x.nombre:c;};

/* --- grupos: cada fila es un grupo con sus integrantes (cada uno con su usuario) --- */
async function pintarEquipos(){
  pCargando();
  const r=await pLlamar('profe.grupos',{curso:pCurso}); if(!r.ok) return pError(r.error);
  const gs=r.grupos||[];
  if(!gs.length){pCont().innerHTML=`<p class="p-vacio">Ningún grupo se registró todavía. Comparte el código <b class="p-codigo">${esc(pCurso)}</b>: en cada grupo, una persona toca «👥 Entrar → Crear grupo» y después registra a sus compañeros.</p>`; return;}
  const juegos=GAME_ORDER.map(id=>GAMES[id]);
  const cab=juegos.map(g=>`<th title="${esc(g.name)}">${esc(g.grade)}${g.tag?'<br><small>'+esc(g.tag)+'</small>':''}</th>`).join('')+(usanTaller(gs)?'<th title="Misiones del Taller de Robots 3D">2.º BGU<br><small>Taller 3D</small></th>':'')+pOtros(gs).map(([k,n])=>`<th title="Retos de ${esc(n)}">${esc(n)}</th>`).join('');
  pCont().innerHTML=`<p class="p-exportar"><button type="button" class="pill" id="pExportar" title="Archivo para Excel o Google Sheets con el avance de cada alumno">📥 Descargar notas (Excel)</button></p><div class="scroll"><table class="p-tabla"><thead><tr><th>Grupo</th><th>Integrantes</th>${cab}<th title="Nota de cada lección de Aprende, sobre 10 (test al primer intento + ejercicios con bloques)">📘 Aprende</th><th>Puntos</th><th title="Veces que se apagó el robot (detalle por nivel en 👀)">💥 Caídas</th><th>Último acceso</th><th>Acciones</th></tr></thead><tbody></tbody></table></div>`;
  $('pExportar').onclick=()=>exportarNotas(gs);
  const tb=pCont().querySelector('tbody');
  for(const g of gs){
    const tr=document.createElement('tr'); tr.dataset.g=g.grupo;
    const celdas=juegos.map(j=>{const n=Number(g.resumen&&g.resumen[j.id])||0; return `<td class="${n>=misJuego(j)?'p-lleno':n?'':'p-cero'}">${n}/${misJuego(j)}</td>`;}).join('')+(usanTaller(gs)?(t=>{const n=Number(t.mis)||0, de=Number(t.de)||12; return `<td class="${n>=de?'p-lleno':n?'':'p-cero'}">${n}/${de}</td>`;})(pTaller(g)||{}):'')+pOtros(gs).map(([k])=>{const q=pOtro(g,k); return `<td class="${q.de&&q.mis>=q.de?'p-lleno':q.mis?'':'p-cero'}">${q.mis}/${q.de||pDe(gs,k)}</td>`;}).join('');
    const alumno=a=>`<li data-u="${esc(a.usuario)}"><span><b>${esc(a.nombre)}</b>${a.creador?' ⭐':''}<br><small>${esc(a.usuario)} · ${a.debeCambiar?'<em class="p-temp">clave temporal</em>':a.ultimoAcceso?'entró '+esc(fecha(a.ultimoAcceso)):'no ha entrado'}</small></span>
      <span class="p-acc-al"><button type="button" class="pill p-al-editar" title="Cambiar el nombre">✏️</button><button type="button" class="pill p-reset" title="Restablecer su contraseña">🔑</button><button type="button" class="pill p-al-quitar" title="Quitar del grupo">✕</button></span></li>`;
    tr.innerHTML=`<td><b>${esc(g.nombre)}</b></td>
      <td><ul class="p-ints">${(g.integrantes||[]).map(alumno).join('')}</ul>${(g.integrantes||[]).length<6?'<button type="button" class="pill p-al-agregar" title="Agregar un alumno a este grupo">＋ Agregar alumno</button>':'<small>Grupo completo (6)</small>'}</td>
      ${celdas}<td>${pAprende(g)}</td><td><b>${Number(g.puntos)||0}</b></td><td class="p-num">${g.resumen&&g.resumen.caidas!=null?(Number(g.resumen.caidas)||0)+'<br><button type="button" class="pill p-ver-caidas" title="Ver por nivel">por nivel</button>':'<small>—</small>'}</td><td><small>${fecha(g.ultimoAcceso)}</small></td>
      <td><div class="p-acc"><button type="button" class="pill p-ver" title="Ver sus programas y cuántas veces se apagó el robot en cada nivel">👀</button><button type="button" class="pill p-editar" title="Cambiar el nombre del grupo">✏️</button><button type="button" class="pill p-borrar" title="Borrar el grupo">🗑</button>
      <select class="p-mover" aria-label="Mover a otro curso"><option value="">Mover a…</option>${pCursos.filter(c=>c.codigo!==pCurso).map(c=>`<option value="${esc(c.codigo)}">${esc(c.nombre)}</option>`).join('')}</select></div></td>`;
    tr.querySelector('.p-ver').onclick=()=>verPrograma(g);
    const ag=tr.querySelector('.p-al-agregar'); if(ag) ag.onclick=()=>{
      confirmar(`<h3>＋ Agregar alumno a ${esc(g.nombre)}</h3><form class="cform" onsubmit="return false"><label>Nombre e inicial del apellido <input id="pAgNombre" maxlength="40" placeholder="Por ejemplo Luis M."></label><label>Usuario <input id="pAgUsuario" maxlength="20" autocapitalize="none" spellcheck="false" autocomplete="off" placeholder="Letras y números, sin espacios"></label></form><p id="cErr" class="cerr"></p>`,'Agregar',async()=>{
        const nombre=$('pAgNombre').value.trim(), usuario=$('pAgUsuario').value.trim().toLowerCase();
        if(!nombre||!usuario) return cErr('Escribe el nombre y el usuario.');
        const x=await pLlamar('profe.agregarAlumno',{grupo:g.grupo,nombre,usuario});
        if(!x.ok) return cErr(/acci[oó]n/i.test(x.error||'')?'Tu servidor todavía no tiene esta función: copia otra vez servidor/Codigo.gs en Apps Script (ver LEEME).':x.error);
        modal(`<h3>✅ ${esc(nombre)} ya está en ${esc(g.nombre)}</h3><p>Entrégale estos datos:</p><div class="c-datos"><span>Usuario</span><b>${esc(usuario)}</b><span>Contraseña temporal</span><b id="pTemporal">${esc(x.temporal)}</b></div><p style="font-size:14px;color:#6e6e73">Al entrar, la app le pide elegir su propia contraseña.</p>`,[['Listo','big',()=>{closeModal(); pintarEquipos();}]]);
      });
      $('pAgNombre').focus();
    };
    const vc=tr.querySelector('.p-ver-caidas'); if(vc) vc.onclick=()=>verPrograma(g);
    tr.querySelector('.p-editar').onclick=()=>{
      confirmar(`<h3>✏️ Nombre del grupo</h3><form class="cform" onsubmit="return false"><label>Nombre del grupo <input id="pEqNombre" maxlength="40"></label></form><p id="cErr" class="cerr"></p>`,'Guardar',async()=>{
        const x=await pLlamar('profe.renombrar',{grupo:g.grupo,nombre:$('pEqNombre').value}); if(!x.ok) return cErr(x.error); closeModal(); pintarEquipos();});
      $('pEqNombre').value=g.nombre; $('pEqNombre').focus();
    };
    for(const li of tr.querySelectorAll('.p-ints li')){
      const a=(g.integrantes||[]).find(x=>x.usuario===li.dataset.u); if(!a) continue;
      li.querySelector('.p-al-editar').onclick=()=>{
        confirmar(`<h3>✏️ Nombre del alumno</h3><form class="cform" onsubmit="return false"><label>Nombre e inicial del apellido <input id="pAlNombre" maxlength="40"></label></form><p id="cErr" class="cerr"></p>`,'Guardar',async()=>{
          const x=await pLlamar('profe.editarAlumno',{usuario:a.usuario,nombre:$('pAlNombre').value}); if(!x.ok) return cErr(x.error); closeModal(); pintarEquipos();});
        $('pAlNombre').value=a.nombre; $('pAlNombre').focus();
      };
      li.querySelector('.p-reset').onclick=()=>confirmar(`<h3>🔑 Restablecer contraseña</h3><p>¿Dar una contraseña temporal a <b>${esc(a.nombre)}</b> (usuario <b>${esc(a.usuario)}</b>)? La actual deja de servir y, al entrar, elige una nueva.</p>`,'Restablecer',async()=>{
        const x=await pLlamar('profe.resetPass',{usuario:a.usuario}); if(!x.ok){closeModal(); return pError(x.error);}
        modal(`<h3>🔑 Contraseña temporal</h3><p>Entrégale a <b>${esc(a.nombre)}</b> (usuario <b>${esc(a.usuario)}</b>) esta contraseña:</p><p class="p-codigo grande" id="pTemporal">${esc(x.temporal)}</p><p style="font-size:14px;color:#6e6e73">Al entrar, la app le pide elegir una nueva.</p>`,[['Listo','big',()=>{closeModal(); pintarEquipos();}]]);
      });
      li.querySelector('.p-al-quitar').onclick=()=>confirmar(`<h3>✕ Quitar del grupo</h3><p>¿Quitar a <b>${esc(a.nombre)}</b> (${esc(a.usuario)}) del grupo <b>${esc(g.nombre)}</b>? Su usuario se borra; el progreso del grupo se queda.</p><p id="cErr" class="cerr"></p>`,'Quitar',async()=>{
        const x=await pLlamar('profe.quitarAlumno',{usuario:a.usuario}); if(!x.ok) return cErr(x.error); closeModal(); pintarCursos(); pintarEquipos();});
    }
    tr.querySelector('.p-mover').onchange=e=>{const dest=e.target.value; if(!dest) return; e.target.value='';
      confirmar(`<h3>↪ Mover de curso</h3><p>¿Mover el grupo <b>${esc(g.nombre)}</b> a <b>${esc(nombreCurso(dest))}</b>? Conserva su progreso y sus integrantes.</p>`,'Mover',async()=>{closeModal(); const x=await pLlamar('profe.mover',{grupo:g.grupo,curso:dest}); if(!x.ok) return pError(x.error); await pintarCursos(); pintarEquipos();});};
    tr.querySelector('.p-borrar').onclick=()=>confirmar(`<h3>🗑 Borrar grupo</h3><p>¿Borrar el grupo <b>${esc(g.nombre)}</b>, los usuarios de sus ${(g.integrantes||[]).length} integrantes y todo su progreso en la nube? No se puede deshacer.</p>`,'Borrar',async()=>{closeModal(); const x=await pLlamar('profe.borrarGrupo',{grupo:g.grupo}); if(!x.ok) return pError(x.error); await pintarCursos(); pintarEquipos();});
    tb.appendChild(tr);
  }
}

// Taller de Robots 3D (../taller-robots, 2.º BGU): usa las mismas cuentas. Sus lecciones están en ese juego (56-lecciones.js); aquí solo sus nombres para la tabla
const LECS_TALLER=[['tr_ruedas','Movimiento'],['tr_ver','Infrarrojo abajo'],['tr_memoria','Variables'],['tr_pared','Infrarrojo arriba'],['tr_distancia','Distancia'],['tr_elegir','Cuál usar'],['tr_sumo','Estrategia'],['tr_energia','Circuito'],['tr_fallas','Fallas']].map(([id,corto])=>({id,corto,curso:'2.º BGU '}));
const pTaller=g=>g&&g.resumen&&g.resumen.taller||null, usanTaller=gs=>(gs||[]).some(g=>pTaller(g)&&(Number(pTaller(g).mis)||LECS_TALLER.some(l=>g.resumen.apr&&l.id in g.resumen.apr)));
// Los demás juegos de la página que usan estas cuentas (../comun/cuentas.js). Cada uno sube cuántos retos lleva; la columna sale cuando algún grupo ya jugó
const JUEGOS_PAGINA=[['repiten','Robots que repiten']];
const pOtro=(g,k)=>{const q=g&&g.resumen&&g.resumen.juegos&&g.resumen.juegos[k]||{}; return {mis:Number(q.mis)||0,de:Number(q.de)||0};}, pDe=(gs,k)=>Math.max(0,...(gs||[]).map(g=>pOtro(g,k).de)), pOtros=gs=>JUEGOS_PAGINA.filter(([k])=>pDe(gs,k));
// notas de Aprende de un grupo: una cajita por lección (— si no la empezó)
// las lecciones de Cocina Bot (9.º) y Brawl Bots (10.º) solo salen si algún grupo ya tiene nota en ellas
function pLecs(gs){ if(typeof LECCIONES==='undefined') return [];
  const usa=pre=>(gs||[]).some(g=>{ const a=g&&g.resumen&&g.resumen.apr; return a&&Object.keys(a).some(k=>k.startsWith(pre)); });
  return Object.values(APR_JUEGOS).filter(j=>!j.pre||usa(j.pre)).flatMap(j=>j.lecs()).concat(usa('tr_')?LECS_TALLER:[]); }
const pCorto=l=>l.corto||RM_CORTO[l.id]||l.isla;
function pAprende(g){ const a=(g.resumen&&g.resumen.apr)||{}; if(typeof LECCIONES==='undefined') return '';
  return `<div class="p-apr">${pLecs([g]).map(l=>{ const v=a[l.id], n=typeof v==='number'&&isFinite(v)?v:null; return `<span class="${n==null?'p-cero':n>=7?'p-lleno':''}" title="${esc(pCorto(l))}${l.titulo?': '+esc(l.titulo):' (Taller de Robots 3D)'}"><small>${esc(pCorto(l).slice(0,3))}</small>${n==null?'—':String(n).replace('.',',')}</span>`; }).join('')}</div>`; }
/* --- notas del curso en un archivo CSV (se abre en Excel o Google Sheets): una fila por alumno --- */
function notasCSV(gs){
  const juegos=GAME_ORDER.map(id=>GAMES[id]);
  const cel=v=>{let t=String(v==null?'':v); if(/^[=+\-@]/.test(t)) t="'"+t; return /[;"\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;};   // sin fórmulas: los nombres los escriben alumnos
  const lecs=pLecs(gs), tall=usanTaller(gs), otros=pOtros(gs);
  const filas=[['Grupo','Alumno','Usuario',...juegos.map(j=>`${j.name} (de ${misJuego(j)})`),'Estrellas de programador','Desafíos y revanchas ganados',...(tall?['Taller de Robots 3D (misiones de 15)']:[]),...otros.map(([k,n])=>`${n} (retos de ${pDe(gs,k)})`),...lecs.map(l=>`Aprende ${l.curso||APR_JUEGOS[l.juego||'robo'].curso}${pCorto(l)} (nota /10)`),'Puntos del grupo','Caídas','Último acceso del alumno']];
  for(const g of gs){ const r=g.resumen||{};
    for(const a of (g.integrantes||[])) filas.push([g.nombre,a.nombre,a.usuario,...juegos.map(j=>Number(r[j.id])||0),Number(r.prog)||0,(r.desafios||[]).length,...(tall?[Number((r.taller||{}).mis)||0]:[]),...otros.map(([k])=>pOtro(g,k).mis),...lecs.map(l=>{const v=r.apr&&r.apr[l.id]; return typeof v==='number'&&isFinite(v)?String(v).replace('.',','):'';}),Number(g.puntos)||0,Number(r.caidas)||0,a.ultimoAcceso?new Date(a.ultimoAcceso).toLocaleString('es-EC'):'no ha entrado']);
  }
  return '\ufeff'+filas.map(f=>f.map(cel).join(';')).join('\r\n');
}
function exportarNotas(gs){
  try{
    const url=URL.createObjectURL(new Blob([notasCSV(gs)],{type:'text/csv;charset=utf-8'})), a=document.createElement('a');
    a.href=url; a.download=`notas-${String(nombreCurso(pCurso)||pCurso).replace(/[^\wáéíóúñº.-]+/gi,'-')}-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),2000);
  }catch(e){ pError('No se pudo crear el archivo: '+e.message); }
}

/* --- ver los programas de un grupo (solo lectura) --- */
const ROBOT_JUEGO={robot:'robo',robot2:'robo2',robotH:'huerto',robotB:'brawl',robotF:'futbol',robotC:'ciudad',robotM:'mina',robotK:'cocina'};
function misionPorId(id){for(const g of GAME_ORDER){const l=GAMES[g].levels.find(x=>x.id===id); if(l) return {g:GAMES[g],l};} return null;}
// ficha de habilidades que el grupo llenó en el nivel final de Code Island (texto de alumnos: siempre con esc)
function fichaPanel(f){
  if(!f||typeof f!=='object') return '';
  return `<details class="p-ficha" open><summary>📋 Ficha de habilidades ${f.fecha?'· '+esc(f.fecha):''}</summary>
    ${f.nombres?`<p><b>${esc(f.nombres)}</b></p>`:''}
    <p><b>✨ Lo que crearon o mejoraron:</b></p><div class="p-ficha-txt">${esc(f.creadas||'—')}</div>
    <p><b>🚧 Lo que quisieron programar y no se pudo:</b></p><div class="p-ficha-txt">${esc(f.noSePudo||'—')}</div></details>`;
}
// cuántas veces se apagó el robot en cada nivel mientras lo programaban (store.caidas, 10-motor.js caidaAnota)
function caidasPanel(st){
  const c=st&&st.caidas&&typeof st.caidas==='object'?st.caidas:{}, done=st&&st.done||{}, filas=[]; let total=0;
  for(const g of GAME_ORDER) for(const l of GAMES[g].levels){ const n=Math.max(0,Math.floor(Number(c[l.id])||0)); if(!n&&!done[l.id]) continue; total+=n;
    filas.push(`<tr><td>${esc(GAMES[g].worlds&&GAMES[g].worlds[l.world]?GAMES[g].worlds[l.world].name+' · ':'')}${esc(l.title)}</td><td class="p-num">${n}</td><td>${done[l.id]?'✅ completado':'⏳ todavía no'}</td></tr>`); }
  if(!filas.length) return `<details class="p-caidas" open><summary>💥 Veces que se apagó el robot por nivel</summary><p class="p-nota">Todavía no hay datos. Se cuentan desde la versión del 16 de diciembre de 2026: aparecen cuando el grupo juega con la versión nueva y se sincroniza.</p></details>`;
  return `<details class="p-caidas" open><summary>💥 Veces que se apagó el robot por nivel (total ${total})</summary>
    <div class="scroll"><table class="p-tabla"><thead><tr><th>Nivel</th><th>Veces</th><th>Estado</th></tr></thead><tbody>${filas.join('')}</tbody></table></div>
    <p class="p-nota">Se cuentan hasta que el grupo completa el nivel.</p></details>`;
}
async function verPrograma(a){
  modal(`<h3>👀 Programas de ${esc(a.nombre)}</h3><p>Cargando…</p>`,[['Cerrar','big',()=>closeModal()]]);
  const r=await pLlamar('profe.grupo',{grupo:a.grupo});
  if(!r.ok) return modal(`<h3>👀 Programas</h3><p class="cerr">${esc(r.error)}</p>`,[['Cerrar','big',()=>closeModal()]]);
  const st=r.estado||{}, ops=[];
  for(const k of Object.keys(ROBOT_JUEGO)) if(Array.isArray(st[k])&&st[k].some(x=>Array.isArray(x)&&x.length)) ops.push([k,'🤖 Mi robot · '+GAMES[ROBOT_JUEGO[k]].name,st[k]]);
  for(const id of Object.keys(st.code||{})){const v=st.code[id]; if(!Array.isArray(v)||!v.some(x=>Array.isArray(x)&&x.length)) continue; const m=misionPorId(id); ops.push(['c:'+id,m?`📍 ${m.g.name} · ${m.l.title}`:`📍 ${id}`,v]);}
  const hechas=Object.keys(st.done||{}).length;
  modal(`<h3>👀 Programas de ${esc(a.nombre)}</h3><p>${hechas} misiones completadas · actualizado ${fecha(r.actualizado)}</p>${caidasPanel(st)}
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
  pCont().innerHTML=rankingHTML(r.grupos||[],null,nombreCurso(pCurso));
}

$('pVolver').onclick=()=>{renderCourses(); show('home');};
$('pSalir').onclick=()=>{pToken=null; pCurso=null; try{sessionStorage.removeItem(PKEY);}catch(e){} $('pCursos').innerHTML=''; pCont().innerHTML='<p class="p-vacio">Elige un curso a la izquierda o crea uno nuevo.</p>'; renderCourses(); show('home');};
$('btnPanel').onclick=()=>abrirPanel();
$('btnPanel').classList.toggle('oculto',!SERVIDOR);
