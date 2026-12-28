"use strict";
/* ============================================================
   AVATAR DE CADA ALUMNO (Code Island, diciembre 2026, pedido del profesor)
   - Con cuenta, cada integrante del grupo tiene SU avatar: personaje, color, accesorios (solo el robot),
     marco del retrato e insignia. Es el personaje con el que juega (jugador 1) y el que camina en el mapa.
   - Lo que se puede elegir se gana con el progreso del GRUPO (todos desbloquean lo mismo; cada uno elige lo suyo).
   - Se guarda en el progreso del grupo: store.looks[usuario] = {color, acc, pj, marco, insignia, _t}.
     Así viaja a la nube con lo demás (sin cambiar el servidor) y funciona sin internet. Al mezclar dos versiones
     gana, por alumno, el avatar que se cambió más tarde (_t).
   - Jugador 2 en los cooperativos: el compañero que se elige en la cuenta («¿Quién juega contigo?»), solo en esta
     pestaña (sessionStorage). Sin elegir, es el robot verde menta de siempre.
   - Sin cuenta (invitado) todo sigue como antes: un solo «Mi robot» guardado en store.look.
   ============================================================ */
const MARCOS=[
  {id:'papel',n:'Papel',ico:'📄'},
  {id:'madera',n:'Madera',ico:'🪵',premio:()=>lookGanadas()>=3,como:'Gana 3 misiones'},
  {id:'pradera',n:'Hojas',ico:'🌿',premio:()=>lookMundo('pradera'),como:'Termina la Pradera'},
  {id:'cueva',n:'Cristal',ico:'💎',premio:()=>lookMundo('cueva'),como:'Termina la Cueva'},
  {id:'hielo',n:'Hielo',ico:'❄️',premio:()=>lookMundo('hielo'),como:'Termina el Hielo'},
  {id:'fabrica',n:'Lava',ico:'🌋',premio:()=>lookMundo('fabrica'),como:'Termina la Fábrica volcán'},
  {id:'desierto',n:'Arena',ico:'🏜️',premio:()=>lookMundo('desierto'),como:'Termina el Desierto'},
  {id:'neon',n:'Neón',ico:'🌃',premio:()=>lookMundo('neon'),como:'Termina la Ciudad Neón'},
  {id:'cielo',n:'Nubes',ico:'☁️',premio:()=>lookMundo('cielo'),como:'Termina el Reino del Cielo'},
  {id:'oro',n:'Oro',ico:'👑',premio:()=>lookJefes()>=3,como:'Vence a 3 jefes'},
  {id:'arcoiris',n:'Arcoíris',ico:'🌈',premio:()=>LEVELS.every(lv=>lv.editor||lv.free||store.done[lv.id]),como:'Termina todo el juego'},
];
const avCuenta=f=>LEVELS.filter(lv=>!lv.editor&&!lv.free&&store.done[lv.id]&&f(lv)).length;
const INSIGNIAS=[
  {id:'aprendiz',n:'Aprendiz',ico:'🌱'},
  {id:'trotamundos',n:'Trotamundos',ico:'🧭',premio:()=>Object.keys(WORLDS).some(w=>LEVELS.some(lv=>lv.world===w)&&lookMundo(w)),como:'Termina un mundo'},
  {id:'equipo',n:'Alma de equipo',ico:'🤝',premio:()=>avCuenta(lv=>lv.players===2)>=5,como:'Gana 5 cooperativos'},
  {id:'escalador',n:'Escalador nato',ico:'🧗',premio:()=>avCuenta(lv=>lv.solo)>=4,como:'Gana 4 niveles Solo'},
  {id:'cazajefes',n:'Cazajefes',ico:'⚔️',premio:()=>lookJefes()>=2,como:'Vence a 2 jefes'},
  {id:'cazamonedas',n:'Cazamonedas',ico:'🪙',premio:()=>lookDesafios()>=2,como:'Gana 2 Desafíos'},
  {id:'programador',n:'Programador',ico:'⭐',premio:()=>typeof progCuenta==='function'&&progCuenta()>=10,como:'Gana 10 estrellas de programador'},
  {id:'mente',n:'Mente maestra',ico:'🧠',premio:()=>lookGanadas()>=40,como:'Gana 40 misiones'},
  {id:'leyenda',n:'Leyenda',ico:'🏆',premio:()=>LEVELS.every(lv=>lv.editor||lv.free||store.done[lv.id]),como:'Termina todo el juego'},
];

// deja un avatar con valores válidos y ganados (los datos pueden venir de otra PC: nunca se confía en ellos)
function avValidar(L){
  if(!COLORES_ROBOT.some(c=>c.id===L.color&&ganado(c))) L.color='azul';
  if(!L.acc||typeof L.acc!=='object'||Array.isArray(L.acc)) L.acc={};
  for(const k of Object.keys(L.acc)){const a=ACCESORIOS.find(x=>x.id===L.acc[k]); if(!a||a.lugar!==k||!ganado(a)) delete L.acc[k];}
  const pj=personajes().find(p=>p.id===L.pj); if(!pj||!ganado(pj)||!pjListo(pj)) L.pj='robot';
  if(!MARCOS.some(m=>m.id===L.marco&&ganado(m))) L.marco='papel';
  if(!INSIGNIAS.some(m=>m.id===L.insignia&&ganado(m))) L.insignia='aprendiz';
  return L;
}
// avatar de un integrante (se crea la primera vez copiando el «Mi robot» que ya tenía el grupo)
function avatarDe(u){
  if(!store.looks||typeof store.looks!=='object'||Array.isArray(store.looks)) store.looks={};
  let L=store.looks[u];
  if(!L||typeof L!=='object'){ const g=store.look||{}; L=store.looks[u]={color:g.color||'azul',acc:Object.assign({},g.acc||{}),pj:g.pj||'robot',marco:'papel',insignia:'aprendiz',_t:0}; }
  return avValidar(L);
}
const avUsuario=()=>typeof cuenta!=='undefined'&&cuenta&&cuenta.usuario?cuenta.usuario:null;
// «Mi robot» del jugador 1: el avatar del alumno con la sesión abierta, o el del grupo para el invitado
const lookGrupo=look;
look=function(){ const u=avUsuario(); return u?avatarDe(u):lookGrupo(); };

/* --- jugador 2 --- */
const J2KEY='robomisiones_j2';
function jugador2(){
  const c=typeof cuenta!=='undefined'&&cuenta; if(!c) return null;
  let u=null; try{ u=sessionStorage.getItem(J2KEY); }catch(e){}
  return u&&u!==c.usuario&&(c.integrantes||[]).some(a=>a.usuario===u)?u:null;
}
function elegirJugador2(u){ try{ if(u) sessionStorage.setItem(J2KEY,u); else sessionStorage.removeItem(J2KEY); }catch(e){} }
// avatar de cada jugador (null = el robot de siempre del jugador 2)
function lookDe(i){ if(!i) return look(); const u=jugador2(); return u?avatarDe(u):null; }
const colorJugadorBase=colorJugador;
colorJugador=function(i){
  if(i===1){ const L2=lookDe(1);
    if(L2&&L2.pj==='robot'){ const c=COLORES_ROBOT.find(x=>x.id===L2.color); if(c&&c.id!==look().color) return c; } }
  return colorJugadorBase(i);
};

/* --- mezclar el progreso: el avatar de cada alumno, el más nuevo --- */
const mezclarBase=typeof mezclar==='function'?mezclar:null;
if(mezclarBase) mezclar=function(local,otro){
  const m=mezclarBase(local,otro), a=(local&&local.looks)||{}, b=(otro&&otro.looks)||{}, r={};
  if(typeof a==='object'&&typeof b==='object'){
    for(const u of new Set([...Object.keys(a),...Object.keys(b)])){ const x=a[u], y=b[u]; r[u]=!x?y:!y?x:((y._t||0)>(x._t||0)?y:x); }
    m.looks=JSON.parse(JSON.stringify(r));
  }
  return m;
};

/* --- el dibujo del avatar --- */
// imagen quieta del personaje (o del robot de su color); robot:true si lleva accesorios encima
function avatarImg(L){
  if(!L||typeof ILUS==='undefined') return null;
  if(L.pj&&L.pj!=='robot'&&ILUS['pj_'+L.pj+'_idle']) return {url:ILUS['pj_'+L.pj+'_idle'],robot:false};
  if(typeof robotIlusColor!=='function'||!hayRobotIlus()) return null;
  const im=robotIlusColor(0,'idle',L.color); if(!im) return null;
  try{ return {url:im instanceof HTMLCanvasElement?im.toDataURL():im.src,robot:true}; }catch(e){ return null; }
}
// accesorios en acuarela de un avatar (los de la espalda primero)
function avatarAccs(L){
  const r=[]; if(!L||!L.acc) return r;
  for(const k of LUGARES){ const a=ACCESORIOS.find(x=>x.id===L.acc[k]); const n=a&&arteIlus(a); if(n) r.push({n,atras:k==='espalda'}); }
  return r;
}
// capas del avatar dentro de un cuadro de S px: el robot ocupa el cuadro y los accesorios lo desbordan (lienzo 256 vs 224)
function avatarCapas(L,S,svg){
  const i=avatarImg(L); if(!i) return null;
  const k=S*256/224, o=-S*16/224, acc=i.robot?avatarAccs(L):[];
  const capa=(src,x,w)=>svg?`<image href="${src}" x="${x}" y="${x}" width="${w}" height="${w}"/>`:`<img src="${src}" alt="" style="left:${x}px;top:${x}px;width:${w}px;height:${w}px">`;
  return acc.filter(a=>a.atras).map(a=>capa(ILUS[a.n],o,k)).join('')+capa(i.url,0,S)+acc.filter(a=>!a.atras).map(a=>capa(ILUS[a.n],o,k)).join('');
}
// retrato con marco (HTML). S = lado del cuadro en px
function avatarHTML(L,S,cls){
  const P=Math.round(S*0.84), d=Math.round((S-P)/2), cap=avatarCapas(L,P);
  const ins=INSIGNIAS.find(x=>x.id===(L&&L.insignia));
  return `<span class="av-retrato ${cls||''}" data-marco="${esc((L&&L.marco)||'papel')}" style="--s:${S}px"${ins?` title="${esc(ins.ico+' '+ins.n)}"`:''}>`+
    (cap?`<span class="av-fig" style="left:${d}px;top:${Math.round(d*0.6)}px;width:${P}px;height:${P}px">${cap}</span>`:`<span class="av-emoji">🤖</span>`)+`</span>`;
}
// el avatar caminando en el mapa de islas (SVG), o null para usar el robot de siempre
function avatarMapaSVG(){
  if(GAME!=='robo') return null;
  const L=look(), cap=avatarCapas(L,64,true); if(!cap) return null;
  return `<ellipse cx="0" cy="0" rx="17" ry="5" fill="rgba(62,42,23,.25)"/><g transform="translate(-32,-62)">${cap}</g>`;
}
const insigniaDe=L=>INSIGNIAS.find(x=>x.id===(L&&L.insignia))||INSIGNIAS[0];

/* --- la pantalla «🎨 Mi avatar» (reemplaza a «Mi robot»; el invitado la ve igual, sin su nombre) --- */
function abrirAvatar(intro){
  const L=look(), u=avUsuario(), me=u&&cuenta;
  let aviso=intro?'Elige tu personaje, tu color, un marco y tu insignia. Todo el grupo gana lo mismo, pero cada uno arma el suyo.':'Toca algo para probarlo. Se guarda con el progreso de tu grupo.';
  const marca=()=>{ L._t=Date.now(); save(); if(typeof pintarCuenta==='function') pintarCuenta(); avBoton(); };
  const tarjeta=(x,on,est,ico,dato)=>{ const ok=ganado(x); return `<button type="button" class="look-acc${on?' on':''}${ok?'':' bloq'}" ${dato}><span class="ico">${ico}</span><b>${x.n}</b><small>${!ok?'🔒 '+x.como:est}</small></button>`; };
  const pinta=()=>{
    avValidar(L);
    const col=COLORES_ROBOT.map(c=>{const ok=ganado(c);
      return `<button type="button" class="look-color${L.color===c.id?' on':''}${ok?'':' bloq'}" data-c="${c.id}" title="${ok?c.n:c.n+' · '+c.como}" style="--c:${c.c};--s:${c.s}">${ok?'':'🔒'}</button>`;}).join('');
    const pj=personajes().map(p=>{const ok=ganado(p), listo=pjListo(p), on=L.pj===p.id;
      return `<button type="button" class="look-acc${on?' on':''}${ok?'':' bloq'}${ok&&!listo?' pronto':''}" data-p="${p.id}"><span class="ico">${listo&&p.id!=='robot'?`<img src="${ILUS['pj_'+p.id+'_idle']}" alt="" style="width:44px;height:44px;object-fit:contain">`:p.ico}</span><b>${p.n}</b><small>${!ok?'🔒 '+p.como:!listo?'✏️ dibujo en camino':on?'✔ Elegido':'Ganado'}</small></button>`;}).join('');
    const mar=MARCOS.map(m=>tarjeta(m,L.marco===m.id,L.marco===m.id?'✔ Puesto':'Ganado',`<span class="av-retrato mini" data-marco="${m.id}" style="--s:30px"></span>`,`data-m="${m.id}"`)).join('');
    const ins=INSIGNIAS.map(m=>tarjeta(m,L.insignia===m.id,L.insignia===m.id?'✔ Puesta':'Ganada',m.ico,`data-i="${m.id}"`)).join('');
    const robot=L.pj==='robot';
    const acc=ACCESORIOS.map(a=>{const ok=ganado(a), arte=artePara(a), on=L.acc[a.lugar]===a.id;
      return `<button type="button" class="look-acc${on?' on':''}${ok?'':' bloq'}${ok&&!arte?' pronto':''}" data-a="${a.id}"><span class="ico">${a.ico}</span><b>${a.n}</b><small>${!ok?'🔒 '+a.como:!arte?'✏️ dibujo en camino':on?'✔ Puesto':'Ganado'}</small></button>`;}).join('');
    const ig=insigniaDe(L), nom=me?esc(cuenta.nombre||cuenta.usuario):'Tu robot';
    modal(`<h3>🎨 ${me?'Mi avatar':'Mi robot'}</h3>
      <div class="look">${avatarHTML(L,150,'grande')}<div class="look-info">
        <p class="av-nombre"><b>${nom}</b><span class="av-insignia">${ig.ico} ${esc(ig.n)}</span></p>
        <p class="look-aviso" id="lookAviso">${aviso}</p>
        ${robot?`<h4>Color del robot</h4><div class="look-colores">${col}</div>`:''}</div></div>
      <h4>Personaje</h4><div class="look-accs">${pj}</div>
      <h4>Marco</h4><div class="look-accs av-marcos">${mar}</div>
      <h4>Insignia</h4><div class="look-accs">${ins}</div>
      ${robot?`<h4>Accesorios del robot <small>(${ACCESORIOS.filter(ganado).length} de ${ACCESORIOS.length} ganados)</small></h4><div class="look-accs">${acc}</div>`:'<p class="cnota">Los accesorios son del robot: elige el personaje 🤖 Robo para ponértelos.</p>'}`,
      [['Listo','big',()=>{closeModal(); if(typeof renderMap==='function'&&$('map')&&$('map').classList.contains('active')) renderMap();}]]);
    // la primera vez el dibujo del robot todavía se está cargando: se cambia el emoji en cuanto llega
    const espera=n=>{ const r=$('modalCard').querySelector('.look>.av-retrato'); if(!r||!r.querySelector('.av-emoji')||n<1) return; if(avatarImg(L)) r.outerHTML=avatarHTML(L,150,'grande'); else setTimeout(()=>espera(n-1),150); };
    espera(40);
    const card=$('modalCard'), no=(x,t)=>{aviso=`🔒 ${x.n}: ${x.como}.`; pinta();};
    card.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=COLORES_ROBOT.find(x=>x.id===b.dataset.c); if(!ganado(c)) return no(c);
      L.color=c.id; aviso=`Color: ${c.n}.`; marca(); pinta();});
    card.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=personajes().find(x=>x.id===b.dataset.p); if(!ganado(p)) return no(p);
      if(!pjListo(p)){aviso=`✏️ ${p.n}: aparece en cuanto llegue su dibujo.`; pinta(); return;}
      L.pj=p.id; aviso=`${p.ico} ${p.n} elegido.`; marca(); pinta();});
    card.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const m=MARCOS.find(x=>x.id===b.dataset.m); if(!ganado(m)) return no(m);
      L.marco=m.id; aviso=`${m.ico} Marco ${m.n}.`; marca(); pinta();});
    card.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const m=INSIGNIAS.find(x=>x.id===b.dataset.i); if(!ganado(m)) return no(m);
      L.insignia=m.id; aviso=`${m.ico} Insignia «${m.n}».`; marca(); pinta();});
    card.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=ACCESORIOS.find(x=>x.id===b.dataset.a); if(!ganado(a)) return no(a);
      if(!artePara(a)){aviso=`✏️ ${a.n}: ya lo ganaron; aparece en cuanto llegue su dibujo.`; pinta(); return;}
      if(L.acc[a.lugar]===a.id) delete L.acc[a.lugar]; else L.acc[a.lugar]=a.id;
      aviso=L.acc[a.lugar]===a.id?`${a.ico} ${a.n} puesto.`:`${a.n} quitado.`; marca(); pinta();});
  };
  pinta();
}
abrirMiRobot=abrirAvatar;
(()=>{const b=$('btnMiRobot'); if(b){ b.onclick=()=>abrirAvatar(); } })();
function avBoton(){ const b=$('btnMiRobot'); if(!b) return; const u=avUsuario(); b.textContent=u?'🎨 Mi avatar':'🎨 Mi robot'; b.classList.toggle('av-nuevo',!!u&&!avatarDe(u)._t); }

/* --- el avatar en la cuenta: el botón de arriba, la lista del grupo y quién es el jugador 2 --- */
if(typeof pintarCuenta==='function'){
  const pcBase=pintarCuenta;
  pintarCuenta=function(){
    pcBase(); avBoton();
    const b=$('cuentaChip'); if(!b||!avUsuario()||b.classList.contains('oculto')) return;
    const t=b.textContent; b.innerHTML=avatarHTML(look(),26,'chip')+`<span>${esc(t)}</span>`;
  };
}
if(typeof menuCuenta==='function'){
  const mcBase=menuCuenta;
  menuCuenta=function(){
    mcBase();
    const c=cuenta, card=$('modalCard'); if(!c||!card) return;
    const lista=card.querySelector('.c-miembros');
    if(lista) lista.querySelectorAll('li').forEach((li,k)=>{ const a=(c.integrantes||[])[k]; if(!a) return;
      const L=avatarDe(a.usuario), ig=insigniaDe(L), sp=li.querySelector('span');
      li.insertAdjacentHTML('afterbegin',avatarHTML(L,40,'fila'));
      if(sp) sp.insertAdjacentHTML('beforeend',`<br><small class="av-insignia">${ig.ico} ${esc(ig.n)}</small>`); });
    const otros=(c.integrantes||[]).filter(a=>a.usuario!==c.usuario), j2=jugador2();
    const html=`<div class="av-acciones"><button type="button" id="avEditar" class="pill">🎨 Cambiar mi avatar</button></div>`+
      (otros.length?`<p class="c-subt">🎮 ¿Quién juega contigo en esta computadora? <small>(jugador 2 en los cooperativos)</small></p><div class="av-j2">`+
        otros.map(a=>`<button type="button" class="pill${j2===a.usuario?' on':''}" data-j2="${esc(a.usuario)}">${avatarHTML(avatarDe(a.usuario),24,'chip')} ${esc(a.nombre)}</button>`).join('')+
        `<button type="button" class="pill${j2?'':' on'}" data-j2="">🤖 Nadie (robot menta)</button></div>`:'');
    (lista||card.querySelector('h3')).insertAdjacentHTML('afterend',html);
    $('avEditar').onclick=()=>abrirAvatar();
    card.querySelectorAll('[data-j2]').forEach(b=>b.onclick=()=>{ elegirJugador2(b.dataset.j2||null); menuCuenta(); });
  };
}
// al entrar con una cuenta que todavía no armó su avatar: un aviso y el botón brilla (sin abrir ventanas encima)
if(typeof iniciarSesion==='function'){
  const isBase=iniciarSesion;
  iniciarSesion=function(c){
    const r=isBase.apply(this,arguments);
    try{ avBoton(); const L=avatarDe(c.usuario);
      if(!L._t&&typeof toast==='function') setTimeout(()=>{ if(avUsuario()===c.usuario&&!look()._t) toast('🎨 ¡Arma tu avatar! Toca «Mi avatar» en el mapa de Code Island'); },600);
    }catch(e){}
    return r;
  };
}
if(typeof cerrarSesion==='function'){
  const csBase=cerrarSesion;
  cerrarSesion=async function(){ elegirJugador2(null); const r=await csBase.apply(this,arguments); avBoton(); return r; };
}
avBoton();
