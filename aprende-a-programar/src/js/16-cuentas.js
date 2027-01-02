"use strict";
/* =========================================================
   CUENTAS DE GRUPO
   Un alumno crea su grupo con el código del curso y registra a sus
   compañeros con una contraseña temporal. Cada uno entra con su propio
   usuario y contraseña, y todo el grupo comparte el mismo progreso.
   Sesión, entrar sin internet, sincronización con el servidor
   (servidor/Codigo.gs en Google Apps Script) y ranking.
   ========================================================= */

/* --- SHA-256 en JS puro (funciona con file://, donde crypto.subtle no siempre está) --- */
const SHA_K=new Uint32Array([0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
function sha256(texto){
  const b=new TextEncoder().encode(String(texto)), n=((b.length+9+63)>>6)<<6, m=new Uint8Array(n);
  m.set(b); m[b.length]=0x80; const bits=b.length*8; const dv=new DataView(m.buffer);
  dv.setUint32(n-8,Math.floor(bits/0x100000000)); dv.setUint32(n-4,bits>>>0);
  const H=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]), w=new Uint32Array(64);
  const r=(x,k)=>(x>>>k)|(x<<(32-k));
  for(let o=0;o<n;o+=64){
    for(let i=0;i<16;i++) w[i]=dv.getUint32(o+i*4);
    for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2]; w[i]=(w[i-16]+(r(a,7)^r(a,18)^(a>>>3))+w[i-7]+(r(c,17)^r(c,19)^(c>>>10)))>>>0;}
    let [a,bb,c,d,e,f,g,h]=H;
    for(let i=0;i<64;i++){
      const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+SHA_K[i]+w[i])>>>0, t2=((r(a,2)^r(a,13)^r(a,22))+((a&bb)^(a&c)^(bb&c)))>>>0;
      h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=bb; bb=a; a=(t1+t2)>>>0;
    }
    H[0]+=a; H[1]+=bb; H[2]+=c; H[3]+=d; H[4]+=e; H[5]+=f; H[6]+=g; H[7]+=h;
  }
  return [...H].map(x=>x.toString(16).padStart(8,'0')).join('');
}
// verificador local para entrar sin internet (otra sal, distinta a la del servidor)
function hashPass(sal,pass){let h=sal+'|'+pass; for(let i=0;i<1000;i++) h=sha256(sal+h); return h;}
// todo texto que viene del servidor u otros alumnos pasa por aquí antes de ir a innerHTML
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* --- cuentas guardadas en esta PC --- */
// robomisiones_cuentas = {usuario: {usuario, nombre, grupo, grupoNombre, creador, integrantes:[{usuario,nombre,creador}], curso, cursoNombre, token, salLocal, verificador, base, pendiente, importado}}
// verificador = hashPass(salLocal, contraseña): permite entrar sin internet solo en una PC donde ya entraste. La contraseña nunca se guarda.
// El progreso es del GRUPO: se guarda en robomisiones_g_<grupo>, así dos integrantes que entran en la misma PC ven lo mismo.
// token = el permiso del servidor. Vive solo en esta pestaña (sessionStorage): en una PC del laboratorio, el que sigue no lo encuentra guardado.
const CKEY='robomisiones_cuentas', SESKEY='robomisiones_sesion', TOKKEY='robomisiones_token';
const claveGrupo=c=>'robomisiones_g_'+c.grupo;
let cuenta=null;            // la cuenta con la sesión abierta en esta pestaña (null = invitado)
let sinRedCon=null;         // entró sin internet: la contraseña escrita, solo en memoria, para pedir el permiso cuando vuelva la conexión
let estadoRed='ok';         // 'ok' | 'sinred' | 'reauth' (la sesión del servidor se venció)
let sincEnCurso=false, verGuardado=0;
function leerCuentas(){try{const c=JSON.parse(localStorage.getItem(CKEY)||'{}'); return c&&typeof c==='object'?c:{};}catch(e){return {};}}
function guardarCuentas(){if(!cuenta) return; try{const c=leerCuentas(); c[cuenta.usuario]=cuenta; localStorage.setItem(CKEY,JSON.stringify(c,(k,v)=>k==='token'?undefined:v)); if(cuenta.token) sessionStorage.setItem(TOKKEY,cuenta.token); else sessionStorage.removeItem(TOKKEY);}catch(e){}}
const perfilLocal=p=>({nombre:String(p.nombre||''),grupo:String(p.grupo||''),grupoNombre:String(p.grupoNombre||''),creador:!!p.creador,
  integrantes:Array.isArray(p.integrantes)?p.integrantes.filter(a=>a&&typeof a==='object').map(a=>({usuario:String(a.usuario||''),nombre:String(a.nombre||''),creador:!!a.creador})):[],
  curso:String(p.curso||''),cursoNombre:String(p.cursoNombre||'')});
const nombresGrupo=c=>(c&&c.integrantes||[]).map(a=>a.nombre).join(', ');

/* --- colegios: cada uno tiene su propio servidor. El alumno no elige: al entrar se busca su usuario (o el código del
   curso) en todos a la vez, y su cuenta recuerda cuál es --- */
function usarColegio(k){SERVIDOR=k.url; COLEGIO=k.nombre;}
const colegioDe=c=>COLEGIOS.length===1?COLEGIOS[0]:COLEGIOS.find(k=>c&&k.nombre===c.colegio);
async function buscarColegio(accion,datos,primero){
  if(primero){const r=await llamar(accion,datos,primero.url); if(r.ok){usarColegio(primero); return r;}}
  const rs=await Promise.all(COLEGIOS.map(k=>llamar(accion,datos,k.url).then(r=>({k,r})))), si=rs.filter(x=>x.r.ok);
  if(si.length){const x=si.length>1?await preguntarColegio(si):si[0]; usarColegio(x.k); return x.r;}
  // si uno no contestó, el alumno podría ser de ese: gana el error de conexión. Si no, el aviso más útil que «no es de aquí»
  const x=rs.find(x=>x.r.codigo==='red')||rs.find(x=>!/^Usuario o contraseña incorrectos|código de curso no existe/.test(x.r.error||''))||rs[0];
  return x?x.r:{ok:false,codigo:'red',error:'No hay servidor configurado.'};
}
// caso raro: el mismo usuario con la misma contraseña en dos colegios
const preguntarColegio=lista=>new Promise(ok=>modal('<h3>🏫 ¿De qué colegio eres?</h3><p>Hay dos alumnos con ese mismo usuario.</p>',lista.map(x=>[esc(x.k.nombre),'big',()=>{closeModal(); ok(x);}])));
/* --- hablar con el servidor (Apps Script). text/plain evita la consulta previa de CORS --- */
async function llamar(accion,datos,url=SERVIDOR){
  if(!url) return {ok:false,codigo:'red',error:'No hay servidor configurado.'};
  // el servidor de Google atiende un pedido a la vez: con toda la clase guardando, puede tardar (antes se cortaba a los 15 s y decía «necesitas internet»)
  let tarde=false; const ctl=typeof AbortController!=='undefined'?new AbortController():null, to=setTimeout(()=>{tarde=true; if(ctl) ctl.abort();},45000);
  try{
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({accion},datos)),signal:ctl?ctl.signal:undefined});
    const j=await r.json();
    return j&&typeof j==='object'?j:{ok:false,codigo:'red',error:'El servidor respondió algo raro.'};
  }catch(e){return {ok:false,codigo:'red',lento:tarde,error:tarde?'El servidor tardó demasiado.':'Sin conexión con el servidor.'};}
  finally{clearTimeout(to);}
}

// mensaje cuando falla la conexión: no decir «sin internet» si en realidad el servidor está ocupado o hay internet
function msgRed(r,sinInternet){
  if(r.lento) return '⏳ El servidor del colegio está ocupado y no respondió a tiempo. Espera unos segundos e intenta otra vez.';
  if(typeof navigator!=='undefined'&&navigator.onLine===false) return sinInternet;
  return 'No se pudo conectar con el servidor del colegio. Revisa el internet o espera unos segundos e intenta otra vez; si sigue igual, avisa a tu profesor.';
}
/* --- mezcla: dos versiones del progreso de la misma cuenta (otra PC, el invitado, el servidor) ---
   misiones hechas: se suman · código de cada misión: el de la versión más nueva (si solo una lo tiene, ese)
   «Mi robot» y lo demás: de la versión más nueva · teacher: siempre el de esta PC */
function mezclar(local,otro){
  local=local&&typeof local==='object'?local:{}; otro=otro&&typeof otro==='object'?otro:{};
  const nuevo=(otro._t||0)>(local._t||0)?otro:local, viejo=nuevo===local?otro:local;
  const m=normalizar(JSON.parse(JSON.stringify(Object.assign({v:3},viejo,nuevo))));
  m.done=Object.assign({},viejo.done||{},nuevo.done||{});
  m.code=JSON.parse(JSON.stringify(Object.assign({},viejo.code||{},nuevo.code||{})));
  m.prog=Object.assign({},viejo.prog||{},nuevo.prog||{});
  // Aprende (43-aprende.js): respuesta al primer intento → si dos PCs del grupo la tienen, gana la más baja (la primera que falló); resueltas: todas
  { const a=viejo.apr&&typeof viejo.apr==='object'?viejo.apr:{}, b=nuevo.apr&&typeof nuevo.apr==='object'?nuevo.apr:{}, t={};
    for(const o of [a.t,b.t]) if(o&&typeof o==='object') for(const k in o){ const v=o[k]===1?1:0; t[k]=k in t?Math.min(t[k],v):v; }
    m.apr={t,ok:Object.assign({},a.ok||{},b.ok||{})}; }
  m.caidas={}; for(const o of [viejo.caidas,nuevo.caidas]) if(o&&typeof o==='object') for(const k in o){const n=Number(o[k])||0; if(n>(m.caidas[k]||0)) m.caidas[k]=n;}   // la cuenta más alta
  m.vars=[...new Set([...(viejo.vars||[]),...(nuevo.vars||[])])];
  // Taller de Robots 3D (../taller-robots): vive en la misma cuenta y lleva su propio contador de subidas; aquí solo se guarda y se devuelve igual
  { const T=[viejo.taller,nuevo.taller].filter(x=>x&&typeof x==='object').sort((a,b)=>(Number(b.n)||0)-(Number(a.n)||0))[0]; if(T) m.taller=T; else delete m.taller; }
  // los demás juegos de la página (../comun/cuentas.js): de cada uno, la copia con más subidas; aquí solo se guardan y se devuelven igual
  { const J={}; for(const o of [viejo.juegos,nuevo.juegos]) if(o&&typeof o==='object') for(const k in o) if(o[k]&&(!J[k]||(Number(o[k].n)||0)>(Number(J[k].n)||0))) J[k]=o[k]; if(Object.keys(J).length) m.juegos=J; else delete m.juegos; }
  m.teacher=!!local.teacher; m._t=Math.max(local._t||0,otro._t||0);
  return m;
}
function paraSubir(){const s=JSON.parse(JSON.stringify(store)); delete s.teacher; s.resRobo=resumenJuegos(); return s;}   // resRobo: el Taller de Robots lo pone en el resumen cuando es él quien sube
// misiones por juego y puntos (misión 1, jefe 3, Desafío y revancha 5, ⭐ de programador +1) para la tabla del profesor y el ranking
function resumenJuegos(){
  const r={puntos:0,desafios:[],hechas:[]};
  for(const id of GAME_ORDER){const L=GAMES[id].levels.filter(l=>store.done[l.id]); r.hechas.push(...L.map(l=>l.id)); r[id]=L.filter(l=>!l.revancha).length; r.puntos+=L.reduce((s,l)=>s+(opcional(l)?5:l.boss?3:1),0); r.puntos+=L.filter(l=>store.prog&&store.prog[l.id]).length;   // ⭐ de programador: 1 punto más (40-estrella.js)
    r.prog=(r.prog||0)+L.filter(l=>store.prog&&store.prog[l.id]).length;
    for(const l of L) if(opcional(l)) r.desafios.push(l.id);
    r.caidas=(r.caidas||0)+GAMES[id].levels.reduce((s,l)=>s+Math.max(0,Number(store.caidas&&store.caidas[l.id])||0),0);}   // total para la tabla del profe
  // notas de Aprende (sobre 10) de las lecciones que el grupo empezó: {pradera:7.5,…}
  if(typeof LECCIONES!=='undefined'&&typeof aprNota==='function'){ const a={}; for(const l of aprTodas()){ const n=aprNota(l); if(n.empezada) a[l.id]=n.nota; } if(Object.keys(a).length) r.apr=a; }
  return r;
}
// lo que ve el profesor: los juegos de aquí y lo del Taller de Robots (misiones y notas de sus lecciones), que ya viene calculado
function calcResumen(){
  const r=resumenJuegos(), t=store.taller&&store.taller.res;
  if(t&&typeof t==='object'){ r.taller={mis:Number(t.mis)||0,de:Number(t.de)||0}; if(Array.isArray(t.hechas)) r.taller.hechas=t.hechas; if(t.apr&&typeof t.apr==='object') r.apr=Object.assign({},t.apr,r.apr); }
  const J=store.juegos&&typeof store.juegos==='object'?store.juegos:{}, j={}; for(const k in J) if(J[k]&&J[k].res){ const q=J[k], h=Array.isArray(q.res.hechas)?q.res.hechas:(q.datos||{}).hechos; j[k]={mis:Number(q.res.mis)||0,de:Number(q.res.de)||0}; if(Array.isArray(h)) j[k].hechas=h.slice(0,200).map(String); }
  if(Object.keys(j).length) r.juegos=j;
  return r;
}

/* --- sesión --- */
function alGuardar(){
  if(!cuenta) return;
  verGuardado++;
  if(!cuenta.pendiente){cuenta.pendiente=true; guardarCuentas(); pintarCuenta();}
}
function iniciarSesion(c,remoto,actualizado){
  c.colegio=COLEGIO; cuenta=c; try{sessionStorage.setItem(SESKEY,c.usuario);}catch(e){}
  usarStore(claveGrupo(c));
  if(remoto) aplicarRemoto(c,remoto);
  if(actualizado) c.base=Math.max(c.base||0,actualizado);
  guardarCuentas(); pintarCuenta();
  if(typeof renderCourses==='function') renderCourses();
  preguntarImportar();
  if(c.pendiente) sincronizar();
}
// mezcla lo que hay en el servidor con lo de esta PC; si esta PC tenía algo que el servidor no, queda pendiente de subir
function aplicarRemoto(c,remoto){
  const m=mezclar(store,remoto), sin=s=>{const x=Object.assign({},s); delete x.teacher; delete x._t; delete x.resRobo; return JSON.stringify(x);};
  const cambio=sin(m)!==sin(store);
  if(sin(m)!==sin(normalizar(JSON.parse(JSON.stringify(remoto))))) c.pendiente=true;
  store=m; guardarLocal();
  return cambio;
}
function restaurarSesion(){
  let u=null; try{u=sessionStorage.getItem(SESKEY);}catch(e){}
  const c=u&&leerCuentas()[u];
  if(c&&c.grupo&&SERVIDOR){
    try{c.token=sessionStorage.getItem(TOKKEY)||c.token||null;}catch(e){}   // c.token: guardado por una versión anterior
    cuenta=c; usarStore(claveGrupo(c));
    const k=colegioDe(c); if(k) usarColegio(k); else {c.token=null; estadoRed='reauth';}   // cuenta guardada antes de que existiera el colegio: vuelve a entrar una vez
    guardarCuentas();
  }
}
async function cerrarSesion(){
  if(!cuenta) return;
  if(cuenta.pendiente&&cuenta.token) await sincronizar();
  if(cuenta&&cuenta.token) llamar('salir',{token:cuenta.token});   // el permiso deja de servir también en el servidor
  cuenta=null; sinRedCon=null; estadoRed='ok'; if(COLEGIOS.length>1) COLEGIO='';
  try{sessionStorage.removeItem(SESKEY); sessionStorage.removeItem(TOKKEY);}catch(e){}
  usarStore(SKEY);
  pintarCuenta(); if(typeof renderCourses==='function') renderCourses(); show('home');
}
// la primera vez que una cuenta entra en una PC con progreso de invitado, ofrece pasarlo
function preguntarImportar(){
  const c=cuenta; if(!c||c.importado) return;
  const inv=leerStore(SKEY), n=Object.keys((inv&&inv.done)||{}).length;
  c.importado=true; guardarCuentas();
  if(!n) return;
  modal(`<h3>📦 Progreso de esta computadora</h3><p>Aquí hay <b>${n} misiones</b> jugadas sin cuenta. ¿Quieres pasarlas al grupo <b>${esc(c.grupoNombre)}</b>?</p><p style="font-size:14px;color:#6e6e73">Pásalas solo si las jugó tu grupo.</p>`,
    [['No, gracias','pill',()=>closeModal()],
     ['Sí, pasarlas','big',()=>{store=mezclar(store,normalizar(inv)); save(); closeModal(); if(typeof renderCourses==='function') renderCourses(); sincronizar();}]]);
  const bs=document.querySelectorAll('#modalCard .modal-btns button'); bs[bs.length-1].id='cImportarSi';
}

/* --- sincronizar: sube el progreso si hay algo pendiente; si otra PC subió antes, mezcla y vuelve a subir --- */
let sincOtra=false;   // pidieron subir mientras se subía lo anterior: al terminar se sube otra vez (no espera los 20 s)
async function sincronizar(){
  if(!cuenta||!cuenta.pendiente) return;
  if(sincEnCurso){sincOtra=true; return;}
  if(!cuenta.token&&!sinRedCon){estadoRed='reauth'; pintarCuenta(); return;}
  sincEnCurso=true; const yo=cuenta;
  try{
    if(!yo.token){
      const r=await llamar('entrar',{usuario:yo.usuario,pass:sinRedCon}); if(cuenta!==yo) return;
      if(r.codigo==='red'){estadoRed='sinred'; return;}
      sinRedCon=null; if(!r.ok||r.debeCambiar){estadoRed='reauth'; return;}
      yo.token=r.token; guardarCuentas();
    }
    for(let intento=0;intento<3;intento++){
      const ver=verGuardado;
      const r=await llamar('subir',{token:yo.token,estado:paraSubir(),resumen:calcResumen(),base:yo.base||0});
      if(cuenta!==yo) return;                              // salió mientras se enviaba
      if(r.ok){
        yo.base=r.actualizado; if(r.perfil) Object.assign(yo,perfilLocal(r.perfil));
        if(verGuardado===ver) yo.pendiente=false;          // si guardó algo mientras tanto, sigue pendiente
        estadoRed='ok'; guardarCuentas(); return;
      }
      if(r.codigo==='conflicto'){store=mezclar(store,r.estado); yo.base=r.actualizado; guardarLocal(); verGuardado++; continue;}
      if(r.codigo==='sesion'){yo.token=null; estadoRed='reauth'; guardarCuentas(); return;}
      estadoRed='sinred'; return;
    }
  }finally{
    sincEnCurso=false; pintarCuenta(); const otra=sincOtra; sincOtra=false;
    if(otra&&cuenta&&cuenta.pendiente&&estadoRed==='ok') sincronizar();
  }
}
function alGanar(){sincronizar();}

/* --- traer lo que jugaron los compañeros del grupo en otras PC (al abrir el mapa, como mucho cada 15 s) --- */
let ultimaBajada=0;
async function traerDelGrupo(){
  const yo=cuenta;
  if(!yo||!yo.token||sincEnCurso||Date.now()-ultimaBajada<15000) return;
  ultimaBajada=Date.now();
  const r=await llamar('bajar',{token:yo.token});
  if(cuenta!==yo||!r.ok||sincEnCurso) return;
  if(r.perfil) Object.assign(yo,perfilLocal(r.perfil));
  if(r.estado&&(r.actualizado||0)>(yo.base||0)){
    const cambio=aplicarRemoto(yo,r.estado); yo.base=r.actualizado;
    guardarCuentas();
    if(cambio&&typeof renderMap==='function'&&$('map')&&$('map').classList.contains('active')) renderMap();
    if(yo.pendiente) sincronizar();
  }else guardarCuentas();
  pintarCuenta();
}
function alAbrirMapa(){const b=$('btnRanking'); if(b) b.classList.toggle('oculto',!cuenta); traerDelGrupo();}

/* --- ranking de grupos del curso (puntos: misión 1, jefe 3) --- */
async function verRanking(){
  if(!cuenta) return;
  modal('<h3>🏆 Ranking de grupos</h3><p>Cargando…</p>',[['Cerrar','big',()=>closeModal()]]);
  const r=cuenta.token?await llamar('ranking',{token:cuenta.token}):{ok:false,codigo:'sesion'};
  if(!r.ok){
    const msg=r.codigo==='red'?msgRed(r,'Necesitas internet para ver el ranking.'):r.codigo==='sesion'?'Vuelve a entrar con tu contraseña para ver el ranking.':(r.error||'No se pudo cargar el ranking.');
    if(r.codigo==='sesion'){cuenta.token=null; estadoRed='reauth'; guardarCuentas(); pintarCuenta();}
    return modal(`<h3>🏆 Ranking de grupos</h3><p>${esc(msg)}</p>`,[['Cerrar','big',()=>closeModal()]]);
  }
  modal(rankingHTML(r.grupos||[],r.miGrupo,r.curso||cuenta.cursoNombre),[['Cerrar','big',()=>closeModal()]]);
}
function rankingHTML(grupos,mio,curso){
  if(!grupos.length) return `<h3>🏆 Ranking de grupos</h3><p>Todavía no hay grupos${curso?' en '+esc(curso):''}.</p>`;
  const medalla=i=>['🥇','🥈','🥉'][i]||`${i+1}.`;
  return `<h3>🏆 Ranking de grupos${curso?' · '+esc(curso):''}</h3>
  <p style="font-size:14px;color:#6e6e73">Puntos: cada misión vale 1, cada jefe 3, cada Desafío 5 y cada estrella de programador ⭐ 1 más.</p>
  <ol class="rk">${grupos.map((e,i)=>`<li class="${mio&&e.grupo===mio?'rk-mio':''}"><span class="rk-pos">${medalla(i)}</span><span class="rk-eq"><b>${esc(e.nombre)}</b>${mio&&e.grupo===mio?' <em>(tu grupo)</em>':''}<small>${(e.integrantes||[]).map(esc).join(' · ')}</small></span><span class="rk-pts"><b>${Number(e.puntos)||0}</b><small>puntos</small></span></li>`).join('')}</ol>`;
}
if($('btnRanking')) $('btnRanking').onclick=()=>verRanking();

/* --- interfaz: botón de cuenta, entrar, crear grupo y compañeros --- */
const colegioHTML=()=>typeof COLEGIO!=='undefined'&&COLEGIO?`<p class="cnota c-colegio">🏫 ${esc(COLEGIO)}</p>`:'';
function pintarCuenta(){
  const b=$('cuentaChip'); if(!b) return;
  const sal=$('salirChip'); if(sal) sal.classList.toggle('oculto',!SERVIDOR||!cuenta);
  b.classList.toggle('oculto',!SERVIDOR); if(!SERVIDOR) return;
  if(!cuenta){b.textContent='👥 Entrar'; b.title='Entra con tu usuario para guardar el progreso de tu grupo en la nube'; return;}
  const ic=estadoRed==='reauth'?'🔑':estadoRed==='sinred'?'📴':cuenta.pendiente?'⏳':'☁️';
  b.title=estadoRed==='reauth'?'Vuelve a entrar para seguir guardando en la nube':estadoRed==='sinred'?'Sin conexión: el progreso se guarda en esta computadora y se sube después':cuenta.pendiente?'Hay progreso por subir':'Todo guardado en la nube';
  b.textContent=`${ic} ${cuenta.nombre||cuenta.usuario} · ${cuenta.grupoNombre||''}`;
}
function abrirCuenta(modo){
  const reauth=modo==='reauth';
  modal(`<h3>${reauth?'🔑 Vuelve a entrar':'👥 Tu cuenta'}</h3>${colegioHTML()}
  ${reauth?'<p>La sesión se venció. Escribe tu contraseña para seguir guardando en la nube. El progreso está a salvo en esta computadora.</p>'
          :'<div class="ctabs"><button type="button" id="cTabEntrar" class="on">Entrar</button><button type="button" id="cTabCrear">Crear grupo</button></div>'}
  <form id="cFormEntrar" class="cform">
    <p class="cnota">Cada integrante entra con <b>su propio usuario</b>. Si un compañero te registró, usa la contraseña temporal que te dio.</p>
    <label>Tu usuario <input id="cUsuario" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20"></label>
    <label>Tu contraseña <input id="cPass" type="password" autocomplete="current-password" maxlength="64"></label>
    <button id="cBtnEntrar" class="big" type="submit">Entrar</button>
  </form>
  <form id="cFormCrear" class="cform oculto">
    <p class="cnota">Lo hace <b>una persona</b> del grupo. Después, desde tu cuenta, registras a tus compañeros.</p>
    <label>Código del curso <input id="cCodigo" placeholder="Te lo da tu profesor" autocapitalize="characters" spellcheck="false" maxlength="12"></label>
    <label>Nombre del grupo <input id="cGrupo" placeholder="Por ejemplo Los Cohetes" maxlength="40"></label>
    <label>Tu nombre <small>(nombre e inicial del apellido)</small><input id="cNombre" placeholder="Por ejemplo Ana P." maxlength="40"></label>
    <label>Tu usuario <input id="cUsuarioN" placeholder="Letras y números, sin espacios" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20"></label>
    <label>Tu contraseña <input id="cPassN" type="password" placeholder="Mínimo 6 caracteres" autocomplete="new-password" maxlength="64"></label>
    <label>Repite la contraseña <input id="cPass2N" type="password" autocomplete="new-password" maxlength="64"></label>
    <button id="cBtnCrear" class="big" type="submit">Crear grupo</button>
  </form>
  <p id="cErr" class="cerr" role="alert"></p>`,[['Cancelar','pill',()=>closeModal()]]);
  const fe=$('cFormEntrar'), fc=$('cFormCrear');
  if(reauth){$('cUsuario').value=cuenta.usuario; $('cUsuario').readOnly=true; $('cPass').focus();}
  else{
    const tab=crear=>{fe.classList.toggle('oculto',crear); fc.classList.toggle('oculto',!crear); $('cTabEntrar').classList.toggle('on',!crear); $('cTabCrear').classList.toggle('on',crear); $('cErr').textContent=''; (crear?$('cCodigo'):$('cUsuario')).focus();};
    $('cTabEntrar').onclick=()=>tab(false); $('cTabCrear').onclick=()=>tab(true);
    tab(modo==='crear');
  }
  fe.onsubmit=e=>{e.preventDefault(); enviarEntrar();};
  fc.onsubmit=e=>{e.preventDefault(); enviarCrear();};
}
const cErr=m=>{const e=$('cErr'); if(e) e.textContent=m;};
function cOcupado(si){for(const id of ['cBtnEntrar','cBtnCrear']){const b=$(id); if(b){b.disabled=si; b.textContent=si?'Conectando…':(id==='cBtnEntrar'?'Entrar':'Crear grupo');}}}
async function enviarEntrar(){
  const u=$('cUsuario').value.trim().toLowerCase(), pw=$('cPass').value;
  if(!u||!pw) return cErr('Escribe tu usuario y tu contraseña.');
  cOcupado(true); const g=leerCuentas()[u], reauth=cuenta&&colegioDe(cuenta);
  const r=reauth?await llamar('entrar',{usuario:u,pass:pw}):await buscarColegio('entrar',{usuario:u,pass:pw},g&&g.colegio&&colegioDe(g)); cOcupado(false);
  if(r.ok) return entrarCon(u,pw,r);
  if(r.codigo!=='red') return cErr(r.error||'No se pudo entrar.');
  // sin internet: solo una cuenta que ya entró en esta PC, con su contraseña
  const c=leerCuentas()[u];
  if(!c||!c.verificador||!c.grupo) return cErr('Sin internet solo puedes entrar en una computadora donde ya entraste antes. Conéctate a internet para entrar aquí.');
  if(hashPass(c.salLocal,pw)!==c.verificador) return cErr('Usuario o contraseña incorrectos.');
  const k=colegioDe(c); if(k) usarColegio(k);
  closeModal(); estadoRed='sinred'; c.token=null; sinRedCon=pw; iniciarSesion(c,null,0); pintarCuenta();
}
async function enviarCrear(){
  const v=id=>$(id).value, u=v('cUsuarioN').trim().toLowerCase(), pw=v('cPassN');
  if(!v('cCodigo').trim()||!v('cGrupo').trim()||!v('cNombre').trim()||!u||!pw) return cErr('Llena todos los campos.');
  if(pw!==v('cPass2N')) return cErr('Las contraseñas no coinciden.');
  cOcupado(true); const r=await buscarColegio('registrar',{codigo:v('cCodigo'),grupo:v('cGrupo'),nombre:v('cNombre'),usuario:u,pass:pw}); cOcupado(false);
  if(!r.ok) return cErr(r.codigo==='red'?msgRed(r,'Para crear el grupo necesitas internet.'):(r.error||'No se pudo crear el grupo.'));
  entrarCon(u,pw,r);
  // recién creado: invita a registrar a los compañeros (si no está preguntando por el progreso de invitado)
  if($('modal').classList.contains('hidden'))
    modal(`<h3>✅ Grupo «${esc(cuenta.grupoNombre)}» creado</h3><p>Ahora registra a tus compañeros: escribe su nombre, un usuario y una contraseña temporal para cada uno. Cuando entren, la app les pide elegir su propia contraseña.</p>`,
      [['Después','pill',()=>closeModal()],['＋ Agregar compañero','big',()=>agregarCompanero()]]);
}
// después de una contraseña temporal (del compañero que creó el grupo o del profesor): hay que elegir una propia antes de seguir
function pedirNuevaPass(u,r){
  modal(`<h3>🔒 Elige tu contraseña</h3><p>Entraste con una contraseña temporal. Ahora elige <b>tu propia contraseña</b> y no se la digas a nadie: cada integrante del grupo tiene la suya.</p>
  <form id="cFormNueva" class="cform">
    <label>Contraseña nueva <input id="cNueva" type="password" placeholder="Mínimo 6 caracteres" autocomplete="new-password" maxlength="64"></label>
    <label>Repítela <input id="cNueva2" type="password" autocomplete="new-password" maxlength="64"></label>
    <button id="cBtnCambiar" class="big" type="submit">Guardar y entrar</button>
  </form><p id="cErr" class="cerr" role="alert"></p>`,[['Cancelar','pill',()=>closeModal()]]);
  $('cNueva').focus();
  $('cFormNueva').onsubmit=async e=>{
    e.preventDefault();
    const n=$('cNueva').value;
    if(n!==$('cNueva2').value) return cErr('Las contraseñas no coinciden.');
    if(n.length<6) return cErr('La contraseña debe tener al menos 6 caracteres.');
    const b=$('cBtnCambiar'); b.disabled=true; b.textContent='Guardando…';
    const x=await llamar('cambiarPass',{token:r.token,nueva:n});
    b.disabled=false; b.textContent='Guardar y entrar';
    if(!x.ok) return cErr(x.codigo==='red'?msgRed(x,'Necesitas internet para cambiar la contraseña.'):(x.error||'No se pudo cambiar.'));
    entrarCon(u,n,Object.assign({},r,{debeCambiar:false}));
  };
}
function entrarCon(u,pw,r){
  if(r.debeCambiar) return pedirNuevaPass(u,r);
  const sal=sha256(Math.random()+'|'+Date.now()).slice(0,16);
  // el mismo usuario puede existir en los dos colegios: de otra cuenta no se hereda nada
  const g=leerCuentas()[u], mismo=g&&(g.colegio?g.colegio===COLEGIO:g.grupo===(r.perfil||{}).grupo);
  const c=Object.assign({},mismo?g:{},{usuario:u,token:r.token,salLocal:sal,verificador:hashPass(sal,pw)},perfilLocal(r.perfil||{}));
  closeModal(); estadoRed='ok'; sinRedCon=null;
  iniciarSesion(c,r.estado,r.actualizado);
}
function menuCuenta(){
  const c=cuenta, n=(c.integrantes||[]).length, jefe=(c.integrantes||[]).find(a=>a.creador);
  const fila=a=>`<li><span><b>${esc(a.nombre)}</b> <small>${esc(a.usuario)}</small>${a.creador?' <em title="Creó el grupo">⭐</em>':''}${a.usuario===c.usuario?' <em>(tú)</em>':''}</span>${c.creador&&a.usuario!==c.usuario?`<button type="button" class="pill c-quitar" data-u="${esc(a.usuario)}" title="Quitar del grupo">✕</button>`:''}</li>`;
  modal(`<h3>👤 ${esc(c.nombre||c.usuario)}</h3>${colegioHTML()}<p>Tu usuario: <b>${esc(c.usuario)}</b><br>Grupo: <b>${esc(c.grupoNombre)}</b> · Curso: <b>${esc(c.cursoNombre||c.curso)}</b></p>
    <p class="c-subt">Integrantes (${n} de ${MAX_INT})</p><ul class="c-miembros">${(c.integrantes||[]).map(fila).join('')}</ul>
    ${c.creador?(n<MAX_INT?'<button type="button" id="cAgregar" class="pill">＋ Agregar compañero</button>':'<p class="cnota">El grupo ya está completo.</p>')
      :`<p class="cnota">${jefe?esc(jefe.nombre)+' creó el grupo: solo esa persona agrega o quita compañeros.':'Pídele al profesor que agregue compañeros.'}</p>`}
    <p style="font-size:14px;color:#6e6e73">${esc($('cuentaChip').title)}. Al cerrar esta pestaña se cierra la sesión.</p>`,
    [['Salir de la cuenta','pill',()=>{closeModal(); cerrarSesion();}],['Seguir jugando','big',()=>closeModal()]]);
  if($('cAgregar')) $('cAgregar').onclick=()=>agregarCompanero();
  for(const b of document.querySelectorAll('#modalCard .c-quitar')) b.onclick=()=>quitarCompanero(b.dataset.u);
}
const MAX_INT=6;
// contraseña temporal sugerida: fácil de dictar (sin 0/O ni 1/I/L)
function sugerirTemporal(){const L='abcdefghjkmnpqrstuvwxyz23456789', h=sha256(Math.random()+'|'+Date.now()); let s=''; for(let i=0;i<6;i++) s+=L[parseInt(h.substr(i*2,2),16)%L.length]; return s;}
function agregarCompanero(){
  const c=cuenta;
  modal(`<h3>＋ Agregar compañero a ${esc(c.grupoNombre)}</h3>
  <form id="cFormComp" class="cform">
    <label>Nombre del compañero <small>(nombre e inicial del apellido)</small><input id="cCompNombre" placeholder="Por ejemplo Luis M." maxlength="40"></label>
    <label>Su usuario <input id="cCompUsuario" placeholder="Letras y números, sin espacios" autocapitalize="none" spellcheck="false" maxlength="20" autocomplete="off"></label>
    <label>Contraseña temporal <input id="cCompTemp" maxlength="64" autocomplete="off" spellcheck="false"></label>
    <p class="cnota">Dale a tu compañero su usuario y esta contraseña. La primera vez que entre, elegirá la suya.</p>
    <button id="cBtnAgregar" class="big" type="submit">Agregar</button>
  </form><p id="cErr" class="cerr" role="alert"></p>`,[['Volver','pill',()=>menuCuenta()]]);
  $('cCompTemp').value=sugerirTemporal(); $('cCompNombre').focus();
  $('cFormComp').onsubmit=async e=>{
    e.preventDefault();
    const nombre=$('cCompNombre').value.trim(), u=$('cCompUsuario').value.trim().toLowerCase(), tmp=$('cCompTemp').value.trim();
    if(!nombre||!u||!tmp) return cErr('Llena los tres campos.');
    if(tmp.length<6) return cErr('La contraseña temporal debe tener al menos 6 caracteres.');
    if(!c.token) return cErr('Vuelve a entrar con tu contraseña para agregar compañeros.');
    const b=$('cBtnAgregar'); b.disabled=true; b.textContent='Agregando…';
    const r=await llamar('agregar',{token:c.token,nombre,usuario:u,temporal:tmp});
    b.disabled=false; b.textContent='Agregar';
    if(!r.ok){if(r.codigo==='sesion'){c.token=null; estadoRed='reauth'; guardarCuentas(); pintarCuenta();}
      return cErr(r.codigo==='red'?msgRed(r,'Necesitas internet para agregar compañeros.')+(r.lento?' Antes, revisa en «Tu cuenta» si ya aparece (puede que sí se haya agregado).':''):(r.error||'No se pudo agregar.'));}
    if(r.perfil) Object.assign(c,perfilLocal(r.perfil));
    guardarCuentas();
    modal(`<h3>✅ ${esc(nombre)} ya está en el grupo</h3><p>Dale estos datos (escríbelos en un papel):</p>
      <div class="c-datos"><span>Usuario</span><b id="cDatoUsuario">${esc(u)}</b><span>Contraseña temporal</span><b id="cDatoTemp">${esc(tmp)}</b></div>
      <p class="cnota">Cuando entre, la app le pide elegir su propia contraseña.</p>`,
      [['Listo','pill',()=>menuCuenta()],...((c.integrantes||[]).length<MAX_INT?[['＋ Agregar otro','big',()=>agregarCompanero()]]:[])]);
  };
}
function quitarCompanero(u){
  const c=cuenta, a=(c.integrantes||[]).find(x=>x.usuario===u); if(!a) return;
  modal(`<h3>Quitar del grupo</h3><p>¿Quitar a <b>${esc(a.nombre)}</b> (${esc(a.usuario)}) del grupo <b>${esc(c.grupoNombre)}</b>? Ya no podrá entrar con ese usuario. El progreso del grupo no se pierde.</p><p id="cErr" class="cerr" role="alert"></p>`,
    [['Cancelar','pill',()=>menuCuenta()],['Quitar','big',async()=>{
      const r=await llamar('quitar',{token:c.token,usuario:u});
      if(!r.ok) return cErr(r.codigo==='red'?msgRed(r,'Necesitas internet para quitar compañeros.'):(r.error||'No se pudo quitar.'));
      if(r.perfil) Object.assign(c,perfilLocal(r.perfil));
      guardarCuentas(); menuCuenta();
    }]]);
  const bs=document.querySelectorAll('#modalCard .modal-btns button'); bs[bs.length-1].id='cQuitarSi';
}
if($('salirChip')) $('salirChip').onclick=()=>{ if(!cuenta) return; modal(`<h3>🚪 Cerrar sesión</h3><p>¿Salir de la cuenta de <b>${esc(cuenta.nombre||cuenta.usuario)}</b>? El progreso del grupo queda guardado.</p>`,[['Cancelar','pill',()=>closeModal()],['🚪 Cerrar sesión','big',()=>{closeModal(); cerrarSesion();}]]); };
if($('cuentaChip')) $('cuentaChip').onclick=()=>{if(!cuenta) abrirCuenta('entrar'); else if(estadoRed==='reauth') abrirCuenta('reauth'); else menuCuenta();};

try{ const c=leerCuentas(); if(!sessionStorage.getItem(SESKEY)&&Object.values(c).some(x=>x&&x.token)) localStorage.setItem(CKEY,JSON.stringify(c,(k,v)=>k==='token'?undefined:v)); }catch(e){}   // borra los permisos que dejó guardados una versión anterior
restaurarSesion();
pintarCuenta();
if(SERVIDOR){
  setInterval(()=>sincronizar(),20000);
  window.addEventListener('online',()=>sincronizar());
  setTimeout(()=>{if(cuenta){cuenta.pendiente=true; sincronizar();}},1500);   // al recargar: trae lo de otras PC
  // al cerrar la pestaña: último envío sin esperar respuesta
  window.addEventListener('pagehide',()=>{
    if(cuenta&&cuenta.pendiente&&cuenta.token&&navigator.sendBeacon)
      try{navigator.sendBeacon(SERVIDOR,JSON.stringify({accion:'subir',token:cuenta.token,estado:paraSubir(),resumen:calcResumen(),base:cuenta.base||0}));}catch(e){}
  });
}
