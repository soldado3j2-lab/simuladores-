"use strict";
/* =========================================================
   PERSONALIZAR EL ROBOT (8.º, Code Island)
   store.look = {color, acc:{cabeza,cara,cuello,espalda}, pj}
   Es del grupo: viaja con el progreso (cuentas) como lo demás del store.
   - Colores: cambian los colores clave de los SVG (#0A84FF y su sombra #0062CC).
   - Accesorios: ASSETS['acc_<id>'] (64×64, encima de la pose). Sin dibujo todavía → «dibujo en camino».
   - Personajes: Robo y 6 con dibujo de 15 poses (encargo 10, pj_<id>_<pose>); los dibuja robotIlus (28-arte-ilus.js).
   ========================================================= */
const COLORES_ROBOT=[
  {id:'azul',n:'Azul',c:'#0A84FF',s:'#0062CC'},
  {id:'rojo',n:'Rojo',c:'#FF453A',s:'#C4281F'},
  {id:'verde',n:'Verde',c:'#30D158',s:'#1E9440'},
  {id:'morado',n:'Morado',c:'#AF52DE',s:'#7E2FAA'},
  {id:'rosado',n:'Rosado',c:'#FF5FA2',s:'#CC3A7B'},
  {id:'turquesa',n:'Turquesa',c:'#26C6C6',s:'#178F8F'},
  {id:'naranja',n:'Naranja',c:'#FF9F0A',s:'#C77700'},
  {id:'grafito',n:'Grafito',c:'#5E5E66',s:'#36363C'},
  {id:'plata',n:'Plateado',c:'#A7B2C1',s:'#6B7788',premio:()=>lookJefes()>=4,como:'Vence a los jefes de los 4 mundos'},
  {id:'oro',n:'Dorado',c:'#F2C230',s:'#B8860B',premio:()=>lookDesafios()>=4,como:'Gana los 4 Desafíos'},
];
const ACCESORIOS=[
  {id:'gorra',n:'Gorra',ico:'🧢',lugar:'cabeza',como:'Desde el inicio'},
  {id:'audifonos',n:'Audífonos',ico:'🎧',lugar:'cabeza',como:'Desde el inicio'},
  {id:'gafas_sol',n:'Gafas de sol',ico:'🕶️',lugar:'cara',como:'Desde el inicio'},
  {id:'mono',arte:['acc_moño','acc_mono'],n:'Moño',ico:'🎀',lugar:'cabeza',premio:()=>lookMundo('pradera'),como:'Termina la Pradera'},
  {id:'casco_minero',n:'Casco minero',ico:'⛑️',lugar:'cabeza',premio:()=>lookMundo('cueva'),como:'Termina la Cueva'},
  {id:'gorro_lana',n:'Gorro de lana',ico:'🧶',lugar:'cabeza',premio:()=>lookMundo('hielo'),como:'Termina el Hielo'},
  {id:'bufanda',n:'Bufanda',ico:'🧣',lugar:'cuello',premio:()=>lookMundo('hielo'),como:'Termina el Hielo'},
  {id:'gafas_soldador',n:'Gafas de soldador',ico:'🥽',lugar:'cara',premio:()=>lookMundo('fabrica'),como:'Termina la Fábrica volcán'},
  {id:'corona',n:'Corona',ico:'👑',lugar:'cabeza',premio:()=>lookJefes()>=1,como:'Vence a un jefe'},
  {id:'corona_oro',n:'Corona dorada',ico:'👑',lugar:'cabeza',premio:()=>LEVELS.some(lv=>lv.revancha&&store.done[lv.id]),como:'Gana una revancha 👑👑'},
  {id:'mochila_cohete',n:'Mochila cohete',ico:'🚀',lugar:'espalda',premio:()=>lookDesafios()>=1,como:'Gana 1 Desafío'},
  {id:'sombrero_copa',n:'Sombrero de copa',ico:'🎩',lugar:'cabeza',premio:()=>lookDesafios()>=2,como:'Gana 2 Desafíos'},
  {id:'corbatin',n:'Corbatín',ico:'🎗️',lugar:'cuello',premio:()=>lookDesafios()>=3,como:'Gana 3 Desafíos'},
  {id:'capa',n:'Capa',ico:'🦸',lugar:'espalda',premio:()=>['pradera','cueva','hielo','fabrica'].every(lookMundo),como:'Termina los 4 mundos'},
  {id:'birrete',n:'Birrete',ico:'🎓',lugar:'cabeza',premio:()=>LEVELS.every(lv=>lv.editor||lv.free||lv.revancha||store.done[lv.id]),como:'Termina todo el juego (Desafíos incluidos)'},
  // paquete 3 de arte: uno nuevo cada 2 misiones ganadas (el profe puede cambiar «gana»)
  ...[['sombrero_paja','Sombrero de paja','👒','cabeza'],['orejas_gato','Orejas de gato','🐱','cabeza'],['lentes_estrella','Lentes de estrella','⭐','cara'],
    ['cinta_roja','Cinta roja','🎽','cabeza'],['boina_artista','Boina de artista','🎨','cabeza'],['bandana_pirata','Pañuelo pirata','🏴‍☠️','cabeza'],
    ['orejeras_hielo','Orejeras','❄️','cabeza'],['banda_ninja','Banda ninja','🥷','cabeza'],['parche_pirata','Parche pirata','🏴‍☠️','cara'],
    ['sombrero_explorador','Sombrero de explorador','🤠','cabeza'],['antena_rayo','Antena de rayo','⚡','cabeza'],['rastreador','Visor de un ojo','📟','cara'],
    ['sombrero_pirata','Sombrero pirata','🏴‍☠️','cabeza'],['halo_angel','Aureola','😇','cabeza'],['pelo_dorado','Pelo dorado','✨','cabeza'],
    ['medalla_campeon','Medalla de campeón','🏅','cuello']].map(([id,n,ico,lugar],k)=>({id,n,ico,lugar,gana:2*(k+1)}))
    .map(a=>Object.assign(a,{premio:()=>lookGanadas()>=a.gana,como:`Gana ${a.gana} misiones`})),
];
// personajes: 3 abiertos y 4 que se ganan con misiones. Cada uno necesita su dibujo completo (pj_<id>_idle y sus poses);
// mientras no llegue, sale como «dibujo en camino» y no se puede elegir
const PJ_LISTA=[
  {id:'robot',n:'Robo',ico:'🤖'},
  {id:'exploradora',n:'Exploradora',ico:'🧭'},
  {id:'astronauta',n:'Astronauta',ico:'🚀'},
  {id:'ninja',n:'Ninja',ico:'🥷',gana:6},
  {id:'mago',n:'Aprendiz de mago',ico:'🪄',gana:12},
  {id:'pirata',n:'Pirata',ico:'🏴‍☠️',gana:18},
  {id:'chagra',n:'Chagra',ico:'🐎',gana:24},
  {id:'futbolista',n:'Futbolista',ico:'⚽',gana:30},
  {id:'capitan',n:'Capitán',ico:'⚓',gana:36},
  {id:'guerrero',n:'Guerrero andino',ico:'🏔️',gana:42},
];
const personajes=()=>PJ_LISTA.map(p=>Object.assign({},p,p.gana?{premio:()=>lookGanadas()>=p.gana,como:`Gana ${p.gana} misiones`}:{}));
const pjListo=p=>p.id==='robot'||(typeof ILUS!=='undefined'&&!!ILUS['pj_'+p.id+'_idle']);
const LUGARES=['espalda','cuello','cabeza','cara'];   // orden de dibujo (la espalda va primero)

// --- qué tiene ganado el grupo ---
const lookMundo=w=>LEVELS.filter(lv=>lv.world===w&&!lv.desafio&&!lv.revancha&&!lv.editor&&!lv.free).every(lv=>store.done[lv.id]);
const lookJefes=()=>LEVELS.filter(lv=>lv.boss&&!lv.revancha&&WORLDS[lv.world]&&store.done[lv.id]).length;
const lookDesafios=()=>LEVELS.filter(lv=>lv.desafio&&store.done[lv.id]).length;
const lookGanadas=()=>LEVELS.filter(lv=>!lv.editor&&!lv.free&&store.done[lv.id]).length;
const ganado=x=>!x.premio||!!store.teacher||!!x.premio();
const arteSvg=a=>(a.arte||['acc_'+a.id]).find(k=>typeof ASSETS!=='undefined'&&ASSETS[k])||null;
// dibujo en acuarela del accesorio (paquete 3), si el robot también es el ilustrado
const arteIlus=a=>typeof hayRobotIlus==='function'&&hayRobotIlus()&&ILUS['acc_'+a.id]?'acc_'+a.id:null;
const artePara=a=>arteIlus(a)||arteSvg(a);

function look(){
  let L=store.look; if(!L||typeof L!=='object') L=store.look={};
  if(!COLORES_ROBOT.some(c=>c.id===L.color&&ganado(c))) L.color='azul';
  if(!L.acc||typeof L.acc!=='object') L.acc={};
  for(const k of Object.keys(L.acc)){const a=ACCESORIOS.find(x=>x.id===L.acc[k]); if(!a||a.lugar!==k||!ganado(a)) delete L.acc[k];}
  const pj=personajes().find(p=>p.id===L.pj); if(!pj||!ganado(pj)||!pjListo(pj)) L.pj='robot';
  return L;
}
// color de cada jugador: el 1 usa el del grupo; el 2 va en naranja (o en azul si el 1 eligió naranja)
// jugador 2: con el robot ilustrado (paquete 2) es el robot verde menta; si el 1 eligió verde o turquesa, naranja
const COLOR_P2={id:'menta',n:'Menta',c:'#3FAE8C',s:'#2A8068'};
const hayRobotIlus=()=>typeof ILUS!=='undefined'&&!!ILUS.pj_robot1_idle&&(typeof ARTE_ILUS==='undefined'||ARTE_ILUS.on);
function colorJugador(i){
  const id=look().color;
  if(i===1&&hayRobotIlus()) return id==='verde'||id==='turquesa'?COLORES_ROBOT.find(c=>c.id==='naranja'):COLOR_P2;
  if(i===1) return COLORES_ROBOT.find(c=>c.id===(id==='naranja'?'azul':'naranja'));
  return COLORES_ROBOT.find(c=>c.id===id);
}
// el «tint» que entiende spr(): undefined = colores originales del SVG
function tintJugador(i){const c=colorJugador(i); return c.id==='azul'?undefined:'c:'+c.id;}
function coloresDeTint(t){
  if(t==='p2') t='c:naranja';
  if(typeof t!=='string'||t.slice(0,2)!=='c:') return null;
  return COLORES_ROBOT.find(c=>c.id===t.slice(2))||(t==='c:menta'?COLOR_P2:null);
}
// accesorios puestos que ya tienen dibujo, en orden de dibujo
function accesoriosPuestos(){
  const L=look(), r=[];
  for(const k of LUGARES){const a=ACCESORIOS.find(x=>x.id===L.acc[k]); const n=a&&arteSvg(a); if(n) r.push(n);}
  return r;
}
// los mismos en acuarela: 'atras' = espalda (va detrás del robot); 'delante' = cuello, cabeza y cara
function accesoriosPuestosIlus(cual,i){
  const L=i?(typeof lookDe==='function'?lookDe(i):null):look(), r=[]; if(!L) return r;   // el jugador 2 solo lleva los de su avatar
  for(const k of LUGARES){ if((k==='espalda')!==(cual==='atras')) continue; const a=ACCESORIOS.find(x=>x.id===L.acc[k]); const n=a&&arteIlus(a); if(n) r.push(n);}
  return r;
}
// mezcla un color con blanco (para los tonos claros del robot del mapa)
function aclarar(hex,f){const n=parseInt(hex.slice(1),16); const m=v=>Math.round(v+(255-v)*f); return '#'+[n>>16,(n>>8)&255,n&255].map(m).map(v=>v.toString(16).padStart(2,'0')).join('');}
// el robot del mapa (map_robot.svg) con el color del grupo
function mapRobotSVG(svg){
  const c=colorJugador(0); if(c.id==='azul') return svg;
  return svg.replace(/#4f8cc9/gi,c.c).replace(/#5da0e0/gi,aclarar(c.c,.15)).replace(/#6fb1eb/gi,aclarar(c.c,.3));
}

// --- la pantalla «🎨 Mi robot» ---
const svgURI=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
function lookVista(){
  const il=typeof lookVistaIlus==='function'&&lookVistaIlus(); if(il) return il;
  const base=(typeof ASSETS!=='undefined')&&ASSETS.robot_idle_1; if(!base) return '<div class="look-vista sin">🤖</div>';
  const c=colorJugador(0);
  const L=typeof estiloLibro==='function'?estiloLibro:x=>x;
  let h=`<img src="${svgURI(L(base.replace(/#0A84FF/gi,c.c).replace(/#0062CC/gi,c.s)))}" alt="">`;
  for(const n of accesoriosPuestos()) h+=`<img src="${svgURI(L(ASSETS[n]))}" alt="">`;
  return `<div class="look-vista">${h}</div>`;
}
function abrirMiRobot(){
  const L=look(); let aviso='Toca un color o un accesorio para probarlo. Se guarda con el progreso de tu grupo.';
  const pinta=()=>{
    const col=COLORES_ROBOT.map(c=>{const ok=ganado(c);
      return `<button type="button" class="look-color${L.color===c.id?' on':''}${ok?'':' bloq'}" data-c="${c.id}" title="${ok?c.n:c.n+' · '+c.como}" style="--c:${c.c};--s:${c.s}">${ok?'':'🔒'}</button>`;}).join('');
    const acc=ACCESORIOS.map(a=>{const ok=ganado(a), arte=artePara(a), on=L.acc[a.lugar]===a.id;
      const est=!ok?'🔒 '+a.como:!arte?'✏️ dibujo en camino':on?'✔ Puesto':'Ganado';
      return `<button type="button" class="look-acc${on?' on':''}${ok?'':' bloq'}${ok&&!arte?' pronto':''}" data-a="${a.id}"><span class="ico">${a.ico}</span><b>${a.n}</b><small>${est}</small></button>`;}).join('');
    const pj=personajes().map(p=>{const ok=ganado(p), listo=pjListo(p), on=L.pj===p.id;
      const est=!ok?'🔒 '+p.como:!listo?'✏️ dibujo en camino':on?'✔ Elegido':'Ganado';
      return `<button type="button" class="look-acc${on?' on':''}${ok?'':' bloq'}${ok&&!listo?' pronto':''}" data-p="${p.id}"><span class="ico">${listo&&p.id!=='robot'?`<img src="${ILUS['pj_'+p.id+'_idle']}" alt="" style="width:44px;height:44px;object-fit:contain">`:p.ico}</span><b>${p.n}</b><small>${est}</small></button>`;}).join('');
    const ganados=ACCESORIOS.filter(ganado).length;
    modal(`<h3>🎨 Mi robot</h3><div class="look">${lookVista()}<div class="look-info"><p class="look-aviso" id="lookAviso">${aviso}</p>
      <h4>Color</h4><div class="look-colores">${col}</div></div></div>
      <h4>Accesorios <small>(${ganados} de ${ACCESORIOS.length} ganados)</small></h4><div class="look-accs">${acc}</div>
      <h4>Personaje</h4><div class="look-accs">${pj}</div>`,
      [['Listo','big',()=>{closeModal(); if(typeof renderMap==='function') renderMap();}]]);
    const card=$('modalCard');
    card.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const c=COLORES_ROBOT.find(x=>x.id===b.dataset.c);
      if(!ganado(c)){aviso=`🔒 ${c.n}: ${c.como}.`; pinta(); return;}
      L.color=c.id; aviso=`Color: ${c.n}.`+(c.id==='naranja'?' En los cooperativos, el jugador 2 va en azul.':''); save(); pinta();});
    card.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=ACCESORIOS.find(x=>x.id===b.dataset.a);
      if(!ganado(a)){aviso=`🔒 ${a.n}: ${a.como}.`; pinta(); return;}
      if(!artePara(a)){aviso=`✏️ ${a.n}: ya lo ganaron; aparece en cuanto llegue su dibujo.`; pinta(); return;}
      if(L.acc[a.lugar]===a.id) delete L.acc[a.lugar]; else L.acc[a.lugar]=a.id;
      aviso=L.acc[a.lugar]===a.id?`${a.ico} ${a.n} puesto.`:`${a.n} quitado.`; save(); pinta();});
    card.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const p=personajes().find(x=>x.id===b.dataset.p);
      if(!ganado(p)){aviso=`🔒 ${p.n}: ${p.como}.`; pinta(); return;}
      if(!pjListo(p)){aviso=`✏️ ${p.n}: aparece en cuanto llegue su dibujo.`; pinta(); return;}
      L.pj=p.id; aviso=`${p.ico} ${p.n} elegido.`+(p.id!=='robot'?' Los accesorios son solo del robot; en los cooperativos el jugador 2 sigue siendo el robot.':''); save(); pinta();});
  };
  pinta();
}
function lookMapa(){const b=$('btnMiRobot'); if(b) b.style.display=GAME==='robo'?'':'none';}
(()=>{const b=$('btnMiRobot'); if(b) b.onclick=abrirMiRobot;})();
