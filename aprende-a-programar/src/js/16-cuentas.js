"use strict";
/* =========================================================
   CUENTAS DE EQUIPO
   Cada equipo tiene una cuenta (usuario y contraseña) que comparten
   todos sus integrantes: cualquiera entra y juegan el mismo progreso.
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
// robomisiones_cuentas = {usuario: {usuario, equipo, integrantes, curso, cursoNombre, token, salLocal, verificador, base, pendiente, importado}}
// verificador = hashPass(salLocal, contraseña): permite entrar sin internet solo en una PC donde ya entraste. La contraseña nunca se guarda.
const CKEY='robomisiones_cuentas', SESKEY='robomisiones_sesion';
let cuenta=null;            // la cuenta con la sesión abierta en esta pestaña (null = invitado)
let estadoRed='ok';         // 'ok' | 'sinred' | 'reauth' (la sesión del servidor se venció)
let sincEnCurso=false, verGuardado=0;
function leerCuentas(){try{const c=JSON.parse(localStorage.getItem(CKEY)||'{}'); return c&&typeof c==='object'?c:{};}catch(e){return {};}}
function guardarCuentas(){if(!cuenta) return; try{const c=leerCuentas(); c[cuenta.usuario]=cuenta; localStorage.setItem(CKEY,JSON.stringify(c));}catch(e){}}
const perfilLocal=p=>({equipo:String(p.equipo||''),integrantes:Array.isArray(p.integrantes)?p.integrantes.map(String):[],curso:String(p.curso||''),cursoNombre:String(p.cursoNombre||'')});

/* --- hablar con el servidor (Apps Script). text/plain evita la consulta previa de CORS --- */
async function llamar(accion,datos){
  if(!SERVIDOR) return {ok:false,codigo:'red',error:'No hay servidor configurado.'};
  const ctl=typeof AbortController!=='undefined'?new AbortController():null, to=setTimeout(()=>{if(ctl) ctl.abort();},15000);
  try{
    const r=await fetch(SERVIDOR,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({accion},datos)),signal:ctl?ctl.signal:undefined});
    const j=await r.json();
    return j&&typeof j==='object'?j:{ok:false,codigo:'red',error:'El servidor respondió algo raro.'};
  }catch(e){return {ok:false,codigo:'red',error:'Sin conexión con el servidor.'};}
  finally{clearTimeout(to);}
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
  m.vars=[...new Set([...(viejo.vars||[]),...(nuevo.vars||[])])];
  m.teacher=!!local.teacher; m._t=Math.max(local._t||0,otro._t||0);
  return m;
}
function paraSubir(){const s=JSON.parse(JSON.stringify(store)); delete s.teacher; return s;}
// misiones por juego y puntos (misión 1, jefe 3) para la tabla del profesor y el ranking
function calcResumen(){
  const r={puntos:0};
  for(const id of GAME_ORDER){const L=GAMES[id].levels.filter(l=>store.done[l.id]); r[id]=L.length; r.puntos+=L.reduce((s,l)=>s+(l.boss?3:1),0);}
  return r;
}

/* --- sesión --- */
function alGuardar(){
  if(!cuenta) return;
  verGuardado++;
  if(!cuenta.pendiente){cuenta.pendiente=true; guardarCuentas(); pintarCuenta();}
}
function iniciarSesion(c,remoto,actualizado){
  cuenta=c; try{sessionStorage.setItem(SESKEY,c.usuario);}catch(e){}
  usarStore('robomisiones_u_'+c.usuario);
  if(remoto) aplicarRemoto(c,remoto);
  if(actualizado) c.base=Math.max(c.base||0,actualizado);
  guardarCuentas(); pintarCuenta();
  if(typeof renderCourses==='function') renderCourses();
  preguntarImportar();
  if(c.pendiente) sincronizar();
}
// mezcla lo que hay en el servidor con lo de esta PC; si esta PC tenía algo que el servidor no, queda pendiente de subir
function aplicarRemoto(c,remoto){
  const m=mezclar(store,remoto), sin=s=>{const x=Object.assign({},s); delete x.teacher; delete x._t; return JSON.stringify(x);};
  const cambio=sin(m)!==sin(store);
  if(sin(m)!==sin(normalizar(JSON.parse(JSON.stringify(remoto))))) c.pendiente=true;
  store=m; guardarLocal();
  return cambio;
}
function restaurarSesion(){
  let u=null; try{u=sessionStorage.getItem(SESKEY);}catch(e){}
  const c=u&&leerCuentas()[u];
  if(c&&SERVIDOR){cuenta=c; usarStore('robomisiones_u_'+u);}
}
async function cerrarSesion(){
  if(!cuenta) return;
  if(cuenta.pendiente&&cuenta.token) await sincronizar();
  cuenta=null; estadoRed='ok';
  try{sessionStorage.removeItem(SESKEY);}catch(e){}
  usarStore(SKEY);
  pintarCuenta(); if(typeof renderCourses==='function') renderCourses(); show('home');
}
// la primera vez que una cuenta entra en una PC con progreso de invitado, ofrece pasarlo
function preguntarImportar(){
  const c=cuenta; if(!c||c.importado) return;
  const inv=leerStore(SKEY), n=Object.keys((inv&&inv.done)||{}).length;
  c.importado=true; guardarCuentas();
  if(!n) return;
  modal(`<h3>📦 Progreso de esta computadora</h3><p>Aquí hay <b>${n} misiones</b> jugadas sin cuenta. ¿Quieres pasarlas a la cuenta del equipo <b>${esc(c.equipo)}</b>?</p><p style="font-size:14px;color:#6e6e73">Pásalas solo si las jugó tu equipo.</p>`,
    [['No, gracias','pill',()=>closeModal()],
     ['Sí, pasarlas','big',()=>{store=mezclar(store,normalizar(inv)); save(); closeModal(); if(typeof renderCourses==='function') renderCourses(); sincronizar();}]]);
  const bs=document.querySelectorAll('#modalCard .modal-btns button'); bs[bs.length-1].id='cImportarSi';
}

/* --- sincronizar: sube el progreso si hay algo pendiente; si otra PC subió antes, mezcla y vuelve a subir --- */
async function sincronizar(){
  if(!cuenta||!cuenta.pendiente||sincEnCurso) return;
  if(!cuenta.token){estadoRed='reauth'; pintarCuenta(); return;}
  sincEnCurso=true; const yo=cuenta;
  try{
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
  }finally{sincEnCurso=false; pintarCuenta();}
}
function alGanar(){sincronizar();}

/* --- traer lo que jugaron los compañeros del equipo en otras PC (al abrir el mapa, como mucho cada 15 s) --- */
let ultimaBajada=0;
async function traerDelEquipo(){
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
function alAbrirMapa(){const b=$('btnRanking'); if(b) b.classList.toggle('oculto',!cuenta); traerDelEquipo();}

/* --- ranking de equipos del curso (puntos: misión 1, jefe 3) --- */
async function verRanking(){
  if(!cuenta) return;
  modal('<h3>🏆 Ranking de equipos</h3><p>Cargando…</p>',[['Cerrar','big',()=>closeModal()]]);
  const r=cuenta.token?await llamar('ranking',{token:cuenta.token}):{ok:false,codigo:'sesion'};
  if(!r.ok){
    const msg=r.codigo==='red'?'Necesitas internet para ver el ranking.':r.codigo==='sesion'?'Vuelve a entrar con la contraseña del equipo para ver el ranking.':(r.error||'No se pudo cargar el ranking.');
    if(r.codigo==='sesion'){cuenta.token=null; estadoRed='reauth'; guardarCuentas(); pintarCuenta();}
    return modal(`<h3>🏆 Ranking de equipos</h3><p>${esc(msg)}</p>`,[['Cerrar','big',()=>closeModal()]]);
  }
  modal(rankingHTML(r.equipos||[],r.miEquipo,r.curso||cuenta.cursoNombre),[['Cerrar','big',()=>closeModal()]]);
}
function rankingHTML(equipos,mio,curso){
  if(!equipos.length) return `<h3>🏆 Ranking de equipos</h3><p>Todavía no hay equipos${curso?' en '+esc(curso):''}.</p>`;
  const medalla=i=>['🥇','🥈','🥉'][i]||`${i+1}.`;
  return `<h3>🏆 Ranking de equipos${curso?' · '+esc(curso):''}</h3>
  <p style="font-size:14px;color:#6e6e73">Puntos: cada misión vale 1 y cada jefe 3.</p>
  <ol class="rk">${equipos.map((e,i)=>`<li class="${e.usuario===mio?'rk-mio':''}"><span class="rk-pos">${medalla(i)}</span><span class="rk-eq"><b>${esc(e.equipo)}</b>${e.usuario===mio?' <em>(tu equipo)</em>':''}<small>${(e.integrantes||[]).map(esc).join(' · ')}</small></span><span class="rk-pts"><b>${Number(e.puntos)||0}</b><small>puntos</small></span></li>`).join('')}</ol>`;
}
if($('btnRanking')) $('btnRanking').onclick=()=>verRanking();

/* --- interfaz: botón de cuenta y diálogo de entrar / crear cuenta --- */
function pintarCuenta(){
  const b=$('cuentaChip'); if(!b) return;
  b.classList.toggle('oculto',!SERVIDOR); if(!SERVIDOR) return;
  if(!cuenta){b.textContent='👥 Entrar con mi equipo'; b.title='Entra con la cuenta de tu equipo para guardar el progreso en la nube'; return;}
  const ic=estadoRed==='reauth'?'🔑':estadoRed==='sinred'?'📴':cuenta.pendiente?'⏳':'☁️';
  b.title=estadoRed==='reauth'?'Vuelve a entrar para seguir guardando en la nube':estadoRed==='sinred'?'Sin conexión: tu progreso se guarda en esta computadora y se sube después':cuenta.pendiente?'Hay progreso por subir':'Todo guardado en la nube';
  b.textContent=`${ic} ${cuenta.equipo||cuenta.usuario} · ${cuenta.cursoNombre||cuenta.curso}`;
}
function abrirCuenta(modo){
  const reauth=modo==='reauth';
  modal(`<h3>${reauth?'🔑 Vuelve a entrar':'👥 La cuenta de tu equipo'}</h3>
  ${reauth?'<p>La sesión se venció. Escribe la contraseña del equipo para seguir guardando en la nube. El progreso está a salvo en esta computadora.</p>'
          :'<div class="ctabs"><button type="button" id="cTabEntrar" class="on">Entrar</button><button type="button" id="cTabCrear">Crear equipo</button></div>'}
  <form id="cFormEntrar" class="cform">
    <p class="cnota">Cualquier integrante entra con el usuario y la contraseña del equipo.</p>
    <label>Usuario del equipo <input id="cUsuario" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20"></label>
    <label>Contraseña <input id="cPass" type="password" autocomplete="current-password" maxlength="64"></label>
    <button id="cBtnEntrar" class="big" type="submit">Entrar</button>
  </form>
  <form id="cFormCrear" class="cform oculto">
    <p class="cnota">Lo hace <b>una sola persona</b> del equipo. Después, todos entran con el mismo usuario y contraseña.</p>
    <label>Código del curso <input id="cCodigo" placeholder="Te lo da tu profesor" autocapitalize="characters" spellcheck="false" maxlength="12"></label>
    <label>Nombre del equipo <input id="cEquipo" placeholder="Por ejemplo Los Cohetes" maxlength="40"></label>
    <fieldset class="cints"><legend>Integrantes <small>(nombre e inicial del apellido)</small></legend>${camposIntegrantes([],3)}</fieldset>
    <label>Usuario del equipo <input id="cUsuarioN" placeholder="Letras y números, sin espacios" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20"></label>
    <label>Contraseña <input id="cPassN" type="password" placeholder="Mínimo 6 caracteres" autocomplete="new-password" maxlength="64"></label>
    <label>Repite la contraseña <input id="cPass2N" type="password" autocomplete="new-password" maxlength="64"></label>
    <button id="cBtnCrear" class="big" type="submit">Crear equipo</button>
  </form>
  <p id="cErr" class="cerr" role="alert"></p>`,[['Cancelar','pill',()=>closeModal()]]);
  const fe=$('cFormEntrar'), fc=$('cFormCrear');
  if(reauth){$('cUsuario').value=cuenta.usuario; $('cUsuario').readOnly=true; $('cPass').focus();}
  else{
    const tab=crear=>{fe.classList.toggle('oculto',crear); fc.classList.toggle('oculto',!crear); $('cTabEntrar').classList.toggle('on',!crear); $('cTabCrear').classList.toggle('on',crear); $('cErr').textContent=''; (crear?$('cCodigo'):$('cUsuario')).focus();};
    $('cTabEntrar').onclick=()=>tab(false); $('cTabCrear').onclick=()=>tab(true);
    tab(modo==='crear');
  }
  activarMasIntegrantes();
  fe.onsubmit=e=>{e.preventDefault(); enviarEntrar();};
  fc.onsubmit=e=>{e.preventDefault(); enviarCrear();};
}
// casillas de integrantes (hasta 6) con un botón para agregar otra
const MAX_INT=6;
function campoInt(v,i){return `<input class="c-int" maxlength="40" aria-label="Integrante ${i+1}" placeholder="Integrante ${i+1}" value="${esc(v||'')}">`;}
function camposIntegrantes(lista,min){
  const l=lista.slice(0,MAX_INT); while(l.length<min) l.push('');
  return `<div class="c-ints">${l.map(campoInt).join('')}</div><button type="button" id="cMasInt" class="pill"${l.length>=MAX_INT?' hidden':''}>＋ Otro integrante</button>`;
}
function activarMasIntegrantes(){
  const b=$('cMasInt'); if(!b) return;
  b.onclick=()=>{const box=document.querySelector('#modalCard .c-ints'), n=box.querySelectorAll('.c-int').length; if(n>=MAX_INT) return;
    box.insertAdjacentHTML('beforeend',campoInt('',n)); box.lastElementChild.focus(); if(n+1>=MAX_INT) b.hidden=true;};
}
const leerIntegrantes=()=>[...document.querySelectorAll('#modalCard .c-int')].map(i=>i.value.trim()).filter(Boolean);
const cErr=m=>{const e=$('cErr'); if(e) e.textContent=m;};
function cOcupado(si){for(const id of ['cBtnEntrar','cBtnCrear']){const b=$(id); if(b){b.disabled=si; b.textContent=si?'Conectando…':(id==='cBtnEntrar'?'Entrar':'Crear equipo');}}}
async function enviarEntrar(){
  const u=$('cUsuario').value.trim().toLowerCase(), pw=$('cPass').value;
  if(!u||!pw) return cErr('Escribe el usuario y la contraseña del equipo.');
  cOcupado(true); const r=await llamar('entrar',{usuario:u,pass:pw}); cOcupado(false);
  if(r.ok) return entrarCon(u,pw,r);
  if(r.codigo!=='red') return cErr(r.error||'No se pudo entrar.');
  // sin internet: solo una cuenta que ya entró en esta PC, con su contraseña
  const c=leerCuentas()[u];
  if(!c||!c.verificador) return cErr('Sin internet, tu equipo solo puede entrar en una computadora donde ya entró antes. Conéctate a internet para entrar aquí.');
  if(hashPass(c.salLocal,pw)!==c.verificador) return cErr('Usuario o contraseña incorrectos.');
  closeModal(); estadoRed='sinred'; iniciarSesion(c,null,0); pintarCuenta();
}
async function enviarCrear(){
  const v=id=>$(id).value, u=v('cUsuarioN').trim().toLowerCase(), pw=v('cPassN'), ints=leerIntegrantes();
  if(!v('cCodigo').trim()||!v('cEquipo').trim()||!u||!pw) return cErr('Llena todos los campos.');
  if(!ints.length) return cErr('Escribe el nombre de al menos un integrante.');
  if(pw!==v('cPass2N')) return cErr('Las contraseñas no coinciden.');
  cOcupado(true); const r=await llamar('registrar',{codigo:v('cCodigo'),equipo:v('cEquipo'),integrantes:ints,usuario:u,pass:pw}); cOcupado(false);
  if(r.ok) return entrarCon(u,pw,r);
  cErr(r.codigo==='red'?'Para crear el equipo necesitas internet.':(r.error||'No se pudo crear el equipo.'));
}
// después de que el profesor restablece la contraseña: hay que elegir una nueva antes de seguir
function pedirNuevaPass(u,r){
  modal(`<h3>🔒 Elige una contraseña nueva</h3><p>Entraron con la contraseña temporal que les dio el profesor. Ahora elijan una nueva para el equipo y compártanla entre los integrantes.</p>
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
    if(!x.ok) return cErr(x.codigo==='red'?'Necesitas internet para cambiar la contraseña.':(x.error||'No se pudo cambiar.'));
    entrarCon(u,n,Object.assign({},r,{debeCambiar:false}));
  };
}
function entrarCon(u,pw,r){
  if(r.debeCambiar) return pedirNuevaPass(u,r);
  const sal=sha256(Math.random()+'|'+Date.now()).slice(0,16);
  const c=Object.assign({},leerCuentas()[u]||{},{usuario:u,token:r.token,salLocal:sal,verificador:hashPass(sal,pw)},perfilLocal(r.perfil||{}));
  closeModal(); estadoRed='ok';
  iniciarSesion(c,r.estado,r.actualizado);
}
function menuCuenta(){
  const c=cuenta;
  modal(`<h3>👥 ${esc(c.equipo||c.usuario)}</h3><p>Usuario del equipo: <b>${esc(c.usuario)}</b><br>Curso: <b>${esc(c.cursoNombre||c.curso)}</b></p>
    <p>Integrantes: <b>${(c.integrantes||[]).map(esc).join(', ')||'—'}</b> <button type="button" id="cEditarInt" class="pill">✏️ Cambiar</button></p>
    <p style="font-size:14px;color:#6e6e73">${esc($('cuentaChip').title)}. Al cerrar esta pestaña se cierra la sesión.</p>`,
    [['Salir de la cuenta','pill',()=>{closeModal(); cerrarSesion();}],['Seguir jugando','big',()=>closeModal()]]);
  $('cEditarInt').onclick=()=>editarIntegrantes();
}
function editarIntegrantes(){
  const c=cuenta;
  modal(`<h3>✏️ Integrantes de ${esc(c.equipo)}</h3><form id="cFormInt" class="cform"><fieldset class="cints"><legend>Integrantes</legend>${camposIntegrantes(c.integrantes||[],Math.max(2,(c.integrantes||[]).length))}</fieldset>
    <button id="cBtnInt" class="big" type="submit">Guardar</button></form><p id="cErr" class="cerr" role="alert"></p>`,[['Cancelar','pill',()=>menuCuenta()]]);
  activarMasIntegrantes();
  $('cFormInt').onsubmit=async e=>{
    e.preventDefault(); const l=leerIntegrantes();
    if(!l.length) return cErr('Escribe el nombre de al menos un integrante.');
    if(!c.token) return cErr('Vuelve a entrar con la contraseña del equipo para cambiar los integrantes.');
    const b=$('cBtnInt'); b.disabled=true; b.textContent='Guardando…';
    const r=await llamar('integrantes',{token:c.token,integrantes:l});
    b.disabled=false; b.textContent='Guardar';
    if(!r.ok) return cErr(r.codigo==='red'?'Necesitas internet para cambiar los integrantes.':(r.error||'No se pudo guardar.'));
    if(r.perfil) Object.assign(c,perfilLocal(r.perfil));
    guardarCuentas(); pintarCuenta(); menuCuenta();
  };
}
if($('cuentaChip')) $('cuentaChip').onclick=()=>{if(!cuenta) abrirCuenta('entrar'); else if(estadoRed==='reauth') abrirCuenta('reauth'); else menuCuenta();};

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
