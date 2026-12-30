"use strict";
/* =========================================================
   CODE ISLAND · «TU PROPIO NIVEL» (CREAR Y RETAR) + FICHA
   El alumno elige mundo, tamaño (corto, largo o vertical) y jugadores, dibuja su
   nivel (store.miNivel2) con las piezas y mecánicas del juego, lo juega con su robot
   y, cuando lo gana, lo comparte con un código corto (retoCodigo) que un compañero
   abre con «🎯 Jugar un reto» (retoLeer, sin internet). También llena su ficha de
   habilidades (store.ficha) para presentarla al profesor.
   ========================================================= */
// piezas por grupo: [letra del mapa, ícono, nombre]
const ED_GRUPOS=[
  ['Básicas',[['#','🧱','Bloque'],['.','🧽','Borrar'],['1','🤖','Inicio'],['2','🤖','Inicio J2'],['F','🚩','Bandera'],['*','⭐','Estrella']]],
  ['Peligros',[['E','🟣','Slime'],['G','🐝','Enemigo del mundo'],['N','👾','Enemigo programable'],['^','🔺','Pinchos'],['L','🌋','Lava'],['~','💧','Agua'],['R','🪨','Roca que cae']]],
  ['Objetos',[['O','📦','Caja'],['K','🔑','Llave'],['D','🚪','Puerta con llave'],['W','🪵','Muro rompible'],['a','🔘','Botón'],['A','🚧','Reja del botón'],['@','🌟','Estrella de poder']]],
  ['Terreno y mecánicas',[['/','◢','Rampa que sube'],['\\','◣','Rampa que baja'],['I','🧊','Hielo'],['M','🛤️','Plataforma móvil'],['=','🌀','Resorte'],['|','🪢','Cuerda'],['%','💨','Viento'],['Y','🛗','Ascensor'],['S','🏖️','Arena suelta / nube'],['T','🧗','Pared para trepar'],['U','🏜️','Arena movediza']]]];
const ED_PIEZAS=ED_GRUPOS.flatMap(g=>g[1]);
const ED_MUNDOS=[['pradera','🌿','Pradera'],['cueva','💎','Cueva'],['hielo','❄️','Hielo'],['fabrica','🌋','Fábrica'],['npc','🛠️','Taller'],['desierto','🏜️','Desierto'],['neon','🌃','Neón'],['cielo','☁️','Cielo']];
const ED_TAM={corto:[20,12,'Corto · 1 pantalla'],largo:[60,12,'Largo · 3 pantallas'],alto:[20,30,'Vertical · hacia arriba']};
const ED_EJEMPLO=['....................','....................','....................','..........*.........','.........###........','....................','...*..........N.....','..###......#######..','....................','.1.....^^.....E...F.',G20,G20];
let edPieza='#', edHover=null, edPintando=false;
const lvCrea=LEVELS.find(l=>l.id==='crea');
const edVacio=(w,h)=>[...Array(h-2).fill('.'.repeat(w)),'#'.repeat(w),'#'.repeat(w)];
// el nivel del alumno: {m: mundo, t: tamaño, j: jugadores, map}; se pasa del formato viejo (solo el mapa 20×12)
function edDatos(){
  let d=store.miNivel2;
  const ok=d&&ED_TAM[d.t]&&ED_MUNDOS.some(x=>x[0]===d.m)&&(d.j===1||d.j===2)&&Array.isArray(d.map)&&d.map.length===ED_TAM[d.t][1]&&d.map.every(r=>typeof r==='string'&&r.length===ED_TAM[d.t][0]);
  if(ok) return d;
  const m=store.miNivel, viejo=Array.isArray(m)&&m.length===12&&m.every(r=>typeof r==='string'&&r.length===20);
  return {m:'npc',t:'corto',j:1,map:viejo?m.slice():ED_EJEMPLO.slice()};
}
function edGuardar(d){ store.miNivel2={m:d.m,t:d.t,j:d.j,map:d.map.slice()}; save(); }
function edMapa(){ return edDatos().map.slice(); }
Object.defineProperty(lvCrea,'map',{get:edMapa});
// el nivel que se edita y se juega: hereda la misión «crea» pero con el mundo, el tamaño y los jugadores que eligió
const lvMio=Object.create(lvCrea,{
  world:{get:()=>edDatos().m}, map:{get:edMapa}, players:{get:()=>edDatos().j},
  usaRobot:{value:true}, sinMapa:{value:true}, bg:{value:0}});
function edValido(){ const d=edDatos(), m=d.map.join(''); return m.includes('1')&&m.includes('F')&&(d.j===1||m.includes('2')); }
function edCuenta(m,ch){ let n=0; for(const r of m) for(const x of r) if(x===ch) n++; return n; }
// guarda la cámara al editar: cada pieza recarga el nivel y la cámara volvería al inicio
function edRecargar(){ const cx=camX, cy=camY; stopGame(); camX=Math.max(0,Math.min(GW*T-W,cx)); camY=Math.max(0,Math.min(Math.max(0,WH-H),cy)); }
function edPoner(c,r){
  const d=edDatos(), [w,h]=ED_TAM[d.t];
  if(c<0||c>=w||r<0||r>=h) return;
  if(edPieza==='2'&&d.j!==2){ toast('👥 Para el inicio del jugador 2 elige «2 jugadores» arriba'); return; }
  const m=d.map.map(x=>x.split(''));
  if(m[r][c]===edPieza) return;
  if(edPieza==='1'||edPieza==='2'||edPieza==='F') for(const row of m) for(let k=0;k<w;k++) if(row[k]===edPieza) row[k]='.';
  m[r][c]=edPieza;
  d.map=m.map(x=>x.join('')); edGuardar(d); edRecargar();
}
// cambiar el tamaño: el nivel queda pegado abajo a la izquierda; lo nuevo es cielo con suelo
function edRedimensionar(d,t){
  const [w,h]=ED_TAM[t], [w0,h0]=[d.map[0].length,d.map.length], out=[];
  for(let r=0;r<h;r++){ const r0=r-(h-h0); let fila='';
    for(let c=0;c<w;c++) fila+=(r0>=0&&r0<h0&&c<w0)?d.map[r0][c]:(r>=h-2?'#':'.');
    out.push(fila); }
  return out;
}
function edConfig(cambio){
  const d=Object.assign({},edDatos(),cambio);
  if(cambio.t&&cambio.t!==edDatos().t) d.map=edRedimensionar(edDatos(),cambio.t);
  if(cambio.j===1) d.map=d.map.map(r=>r.replace(/2/g,'.'));
  if(cambio.j===2&&!d.map.join('').includes('2')){   // pone el inicio del jugador 2 junto al del 1
    const m=d.map.map(x=>x.split('')); outer: for(let r=0;r<m.length;r++) for(let c=0;c<m[r].length;c++) if(m[r][c]==='1'){ for(const cc of [c+1,c-1,c+2]) if(m[r][cc]==='.'){ m[r][cc]='2'; break outer; } }
    d.map=m.map(x=>x.join('')); }
  edGuardar(d); openLevel(lvCrea,GL().indexOf(lvCrea));
}
function edCelda(ev){
  const rc=canvas.getBoundingClientRect();
  const x=(ev.clientX-rc.left)/rc.width*W+camX, y=(ev.clientY-rc.top)/rc.height*H+camY;
  return [Math.floor(x/T),Math.floor(y/T)];
}
const edActivo=()=>level&&level.editor&&!playing&&!AV.on&&edModo==='crear';
canvas.addEventListener('pointerdown',ev=>{if(!edActivo()) return; edPintando=true; edPoner(...edCelda(ev));});
canvas.addEventListener('pointermove',ev=>{if(!edActivo()){edHover=null; return;} edHover=edCelda(ev); if(edPintando&&ev.buttons) edPoner(...edHover);});
window.addEventListener('pointerup',()=>{edPintando=false;});
canvas.addEventListener('pointerleave',()=>{edHover=null;});
// mover la vista en niveles largos o verticales: rueda del ratón o los botones ◀ ▶ ▲ ▼
function edMoverVista(dx,dy){ if(!edActivo()) return; camX=Math.max(0,Math.min(GW*T-W,camX+dx)); camY=Math.max(0,Math.min(Math.max(0,WH-H),camY+dy)); }
canvas.addEventListener('wheel',ev=>{ if(!edActivo()||(GW*T<=W&&WH<=H)) return; ev.preventDefault(); const v=ev.deltaY||ev.deltaX; if(WH>H) edMoverVista(0,v); else edMoverVista(v,0); },{passive:false});
function edOverlay(){
  if(!edActivo()) return;
  ctx.save(); ctx.translate(-Math.round(camX),-Math.round(camY));
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1;
  for(let c=0;c<=GW;c++){ctx.beginPath(); ctx.moveTo(c*T+.5,0); ctx.lineTo(c*T+.5,WH); ctx.stroke();}
  for(let r=0;r<=GH;r++){ctx.beginPath(); ctx.moveTo(0,r*T+.5); ctx.lineTo(GW*T,r*T+.5); ctx.stroke();}
  if(edHover){const [c,r]=edHover; ctx.fillStyle='rgba(255,214,10,.35)'; ctx.fillRect(c*T,r*T,T,T); ctx.font='22px system-ui'; ctx.textAlign='center'; const p=ED_PIEZAS.find(x=>x[0]===edPieza); ctx.fillStyle='#000'; ctx.fillText(p?p[1]:'',c*T+20,r*T+28);}
  ctx.restore();
  const grande=GW*T>W||WH>H, txt='✏️ Haz clic o arrastra para poner piezas'+(grande?' · rueda del ratón para moverte':'');
  ctx.font='bold 13px system-ui'; const tw=ctx.measureText(txt).width+40;
  ctx.fillStyle='rgba(20,20,40,.75)'; rr(W/2-tw/2,H-40,tw,28,14); ctx.fill();
  ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(txt,W/2,H-21);
}
/* Pantalla de «Crear y retar» (pedido del profesor): mientras se CREA, las piezas van a la izquierda,
   donde están los bloques, y a la derecha queda solo el juego. Con «🧩 Programar mi robot» se pasa a la
   hoja de bloques; con «🛠️ Crear nivel» se vuelve. Las piezas solo se ponen en modo crear. */
let edModo='crear';
// dibujos a crayón de cada pieza (encargo «editor-crayon»): ILUS['ed_<nombre>']; si no hay dibujo, se usa el emoji
const ED_ARTE={'#':'bloque','.':'borrar','1':'inicio','2':'inicio2','F':'bandera','*':'estrella','E':'slime','G':'enemigo','N':'npc','^':'pinchos','L':'lava','~':'agua','R':'roca',
  'O':'caja','K':'llave','D':'puerta','W':'muro','a':'boton','A':'reja','@':'poder','/':'rampa_sube','\\':'rampa_baja','I':'hielo','M':'movil','=':'resorte','|':'cuerda','%':'viento','Y':'ascensor','S':'arena','T':'trepar','U':'movediza'};
function edIcono(ch,ic){
  const k='ed_'+ED_ARTE[ch], src=typeof ILUS!=='undefined'&&ILUS[k];
  return src?`<img class="ed-arte" src="${src}" alt="">`:`<span class="ed-emoji">${ic}</span>`;
}
function edAplicarModo(){
  const lvEl=$('level'), crear=!!(level&&level.editor)&&edModo==='crear';
  lvEl.classList.toggle('ed-crear',crear);
  let b=$('btnEdCrear');
  if(!b){ b=document.createElement('button'); b.id='btnEdCrear'; b.className='mini ed-volver'; b.type='button'; b.textContent='🛠️ Crear nivel';
    b.onclick=()=>{ edModo='crear'; if(playing) stopGame(); edAplicarModo(); };
    const bar=document.querySelector('#level .ed-bar'); bar.insertBefore(b,bar.firstChild); }
  b.hidden=!(level&&level.editor);
  const caja=$('edCrear'); if(caja&&!(level&&level.editor)) caja.innerHTML='';
  // al crear el nivel el mapa del juego va grande: nunca la «hoja grande» de programar (pedido del profesor)
  if(crear&&lvEl.classList.contains('hoja-grande')&&typeof hojaGrande==='function') hojaGrande(false);
}
function edPanel(){
  edAplicarModo();
  if(!level||!level.editor) return;
  const d=edDatos(), grande=d.t!=='corto';
  let box=$('edCrear');
  if(!box){ box=document.createElement('div'); box.id='edCrear'; box.className='ed-crear-panel'; document.querySelector('#level .panel.editor').appendChild(box); }
  const sel=(id,ops,v)=>`<select id="${id}">${ops.map(([k,ic,n])=>`<option value="${k}"${k===v?' selected':''}>${ic?ic+' ':''}${n}</option>`).join('')}</select>`;
  box.innerHTML=`<div class="ed-cab"><b>🛠️ Crea tu nivel</b><button class="play ed-programar" id="edProgramar" type="button">🧩 Programar mi robot</button></div>
    <div class="ed-config">
      <label>Mundo ${sel('edMundo',ED_MUNDOS,d.m)}</label>
      <label>Tamaño ${sel('edTam',Object.entries(ED_TAM).map(([k,v])=>[k,'',v[2]]),d.t)}</label>
      <label>Jugadores ${sel('edJug',[['1','👤','1 jugador'],['2','👥','2 jugadores']],String(d.j))}</label>
      ${grande?`<span class="ed-vista">Vista ${d.t==='alto'?'<button class="pill" data-v="0,-320" title="Subir la vista">▲</button><button class="pill" data-v="0,320" title="Bajar la vista">▼</button>':'<button class="pill" data-v="-400,0" title="Mover la vista a la izquierda">◀</button><button class="pill" data-v="400,0" title="Mover la vista a la derecha">▶</button>'}</span>`:''}</div>
    <div class="ed-grupos">${ED_GRUPOS.map(([g,ps])=>`<div class="ed-grupo"><h4>${g}</h4><div class="ed-fila">${ps.filter(([ch])=>ch!=='2'||d.j===2).map(([ch,ic,n])=>`<button class="ed-pieza${ch===edPieza?' on':''}" data-p="${esc(ch)}" title="${n}">${edIcono(ch,ic)}<small>${n}</small></button>`).join('')}</div></div>`).join('')}</div>
    <div class="ed-fila ed-acciones"><button class="pill" id="edLimpiar">🧽 En blanco</button><button class="pill" id="edEjemplo">↺ Ejemplo</button><button class="pill" id="edFicha">📋 Mi ficha</button><button class="pill big" id="edCompartir">🔗 Compartir</button><button class="pill big" id="edJugarReto">🎯 Jugar un reto</button></div>`;
  box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{edPieza=b.dataset.p; box.querySelectorAll('.ed-pieza').forEach(x=>x.classList.toggle('on',x===b));});
  box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ const [dx,dy]=b.dataset.v.split(',').map(Number); edMoverVista(dx,dy); });
  $('edProgramar').onclick=()=>{ edModo='programar'; edAplicarModo(); toast('🧩 Programa tu robot y pruébalo con ▶ Jugar. Para seguir creando: 🛠️ Crear nivel'); };
  $('edMundo').onchange=e=>edConfig({m:e.target.value});
  $('edTam').onchange=e=>edConfig({t:e.target.value});
  $('edJug').onchange=e=>edConfig({j:+e.target.value});
  $('edLimpiar').onclick=()=>{ const d=edDatos(), [w,h]=ED_TAM[d.t]; d.map=edVacio(w,h); edGuardar(d); stopGame(); toast('🧽 Nivel en blanco: pon el inicio 🤖 y la bandera 🚩'); };
  $('edEjemplo').onclick=()=>{ const d=edDatos(); d.t='corto'; d.j=1; d.map=ED_EJEMPLO.slice(); edGuardar(d); openLevel(lvCrea,GL().indexOf(lvCrea)); };
  $('edFicha').onclick=abrirFicha;
  $('edCompartir').onclick=retoCompartir;
  $('edJugarReto').onclick=retoPedir;
}
function edGanado(title){
  store.miNivelOk=retoCodigo(edDatos()); save();   // ya lo ganó: este nivel se puede compartir
  modal(`<h3>${title}</h3><p>¡Ganaste <b>tu propio nivel</b>! 🎉</p><p>Ya puedes <b>🔗 compartirlo</b> con un código para retar a tus compañeros. Y llena tu <b>ficha de habilidades</b> para presentarla al profe.</p>`,
    [['Seguir editando','pill',()=>{closeModal(); stopGame();}],['🔗 Compartir','pill',()=>{closeModal(); stopGame(); retoCompartir();}],['📋 Llenar mi ficha','big',()=>{closeModal(); stopGame(); abrirFicha();}]]);
}

/* --- retos: el nivel se comparte con un código corto (sin internet) ---
   Formato (versión 1): bytes = [cabecera, …celdas con repetición…, suma]; texto en base 32 (sin I, L, O ni U)
   con guiones cada 5 letras, empezando con «RM1-». La lista de piezas NO se cambia de orden: si se agregan
   piezas, van al final (máximo 31). Un código de otro alumno se revisa entero antes de abrirlo. */
const RETO_PIEZAS='.#12F*EGN^L~ROKDWaA@/\\IM=|%YSTU';
const RETO_ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const RETO_MUNDOS=ED_MUNDOS.map(x=>x[0]), RETO_TAMS=Object.keys(ED_TAM);
function retoCodigo(d){
  const bytes=[RETO_MUNDOS.indexOf(d.m)<<3|RETO_TAMS.indexOf(d.t)<<1|(d.j-1)];
  const celdas=d.map.join(''); let k=0;
  while(k<celdas.length){
    const ch=celdas[k], idx=Math.max(0,RETO_PIEZAS.indexOf(ch)); let n=1; while(k+n<celdas.length&&celdas[k+n]===ch&&n<256) n++;
    if(n<=8) bytes.push(idx<<3|(n-1)); else bytes.push(255,idx,n-1);
    k+=n;
  }
  bytes.push(bytes.reduce((a,b)=>(a+b)%256,0));
  let bits='', txt=''; for(const b of bytes) bits+=b.toString(2).padStart(8,'0');
  while(bits.length%5) bits+='0';
  for(let i=0;i<bits.length;i+=5) txt+=RETO_ABC[parseInt(bits.slice(i,i+5),2)];
  return 'RM1-'+txt.match(/.{1,5}/g).join('-');
}
// devuelve {d} o {error}; nunca confía en el texto
function retoLeer(txt){
  let t=String(txt||'').toUpperCase().replace(/[\s-]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
  if(!t.startsWith('RM1')) return {error:'El código debe empezar con «RM1-».'};
  t=t.slice(3); if(!t.length||t.length>2000) return {error:'El código está incompleto o es demasiado largo.'};
  let bits=''; for(const ch of t){ const v=RETO_ABC.indexOf(ch); if(v<0) return {error:`La letra «${ch}» no va en un código.`}; bits+=v.toString(2).padStart(5,'0'); }
  const bytes=[]; for(let i=0;i+8<=bits.length;i+=8) bytes.push(parseInt(bits.slice(i,i+8),2));
  if(bytes.length<3) return {error:'El código está incompleto.'};
  const suma=bytes.pop(); if(bytes.reduce((a,b)=>(a+b)%256,0)!==suma) return {error:'El código tiene un error: revisa que esté bien copiado.'};
  const h=bytes[0], m=RETO_MUNDOS[h>>3], tm=RETO_TAMS[h>>1&3], j=(h&1)+1;
  if(!m||!tm) return {error:'El código tiene un error: revisa que esté bien copiado.'};
  const [w,hh]=ED_TAM[tm], total=w*hh; let celdas='';
  for(let i=1;i<bytes.length;i++){
    const b=bytes[i]; let idx,n;
    if(b===255){ if(i+2>=bytes.length) return {error:'El código está incompleto.'}; idx=bytes[i+1]; n=bytes[i+2]+1; i+=2; }
    else { idx=b>>3; n=(b&7)+1; }
    if(idx==null||n==null||isNaN(n)||idx>=RETO_PIEZAS.length) return {error:'El código tiene un error: revisa que esté bien copiado.'};
    celdas+=RETO_PIEZAS[idx].repeat(n); if(celdas.length>total) break;
  }
  if(celdas.length!==total) return {error:'El código está incompleto: revisa que esté bien copiado.'};
  const map=[]; for(let r=0;r<hh;r++) map.push(celdas.slice(r*w,(r+1)*w));
  const c1=edCuenta(map,'1'), c2=edCuenta(map,'2'), cf=edCuenta(map,'F');
  if(c1!==1||cf!==1||(j===2?c2!==1:c2!==0)) return {error:'Ese nivel no tiene bien puesto el inicio o la bandera.'};
  return {d:{m,t:tm,j,map}};
}
function retoCompartir(){
  if(!edValido()){ toast('🚩 Tu nivel necesita el inicio 🤖 y la bandera 🚩'); return; }
  const cod=retoCodigo(edDatos());
  if(store.miNivelOk!==cod){
    modal('<h3>🔗 Compartir mi nivel</h3><p>Primero <b>gana tu nivel</b> con ▶ Jugar: así tus compañeros saben que se puede pasar.</p><p class="fnota">Si cambias algo después de ganarlo, tienes que ganarlo otra vez.</p>',[['Entendido','big',closeModal]]);
    return;
  }
  modal(`<h3>🔗 Compartir mi nivel</h3><p>Pasa este código a tus compañeros (por el chat o escrito en la pizarra). Lo abren con <b>🎯 Jugar un reto</b> y juegan con su propio robot.</p>
    <div class="reto-codigo" id="retoCod">${esc(cod)}</div>`,
    [['📋 Copiar','pill',()=>{ try{ navigator.clipboard.writeText(cod).then(()=>toast('📋 Código copiado'),()=>toast('Selecciona el código y cópialo')); }catch(e){ toast('Selecciona el código y cópialo'); } }],['Listo','big',closeModal]]);
}
function retoPedir(){
  modal(`<h3>🎯 Jugar un reto</h3><p>Pega o escribe el código del nivel de tu compañero. Lo juegas con <b>tu robot</b> (lo que programaste en «Mi robot»).</p>
    <textarea id="retoTxt" class="reto-txt" rows="3" maxlength="2400" placeholder="RM1-…" spellcheck="false" autocomplete="off"></textarea><p class="reto-error" id="retoErr"></p>`,
    [['Cancelar','pill',closeModal],['▶ Jugar el reto','big',()=>{ const r=retoLeer($('retoTxt').value); if(r.error){ $('retoErr').textContent=r.error; return; } closeModal(); retoAbrir(r.d); }]]);
  setTimeout(()=>{ const t=$('retoTxt'); if(t) t.focus(); },50);
}
const RETO={d:null};
const lvReto=Object.create(lvCrea,{
  id:{value:'reto'}, editor:{value:false}, reto:{value:true}, title:{value:'Reto de un compañero'},
  world:{get:()=>RETO.d?RETO.d.m:'npc'}, map:{get:()=>RETO.d?RETO.d.map.slice():edMapa()}, players:{get:()=>RETO.d?RETO.d.j:1},
  usaRobot:{value:true}, sinMapa:{value:true}, bg:{value:1}, chips:{value:['reto']},
  goal:{value:'🎯 <b>Reto de un compañero</b>: llega a la bandera 🚩 con tu robot. ¿Puedes superarlo?'},
  explain:{value:'Este nivel lo hizo un compañero y ya lo ganó, así que sí se puede. Si te falta una habilidad, prográmala en «🤖 Mi robot».'},
  hint:{value:'Mira bien el nivel antes de jugar: ¿qué habilidades necesitas? ¿Saltar alto, agacharte, trepar?'}});
function retoAbrir(d){ RETO.d=d; openLevel(lvReto,-1); }
function retoGanado(title){
  const seg=Math.round(lt/60);
  modal(`<h3>${title}</h3><p>🎯 ¡Superaste el reto de tu compañero en <b>${seg} s</b>! 🎉</p>${typeof vidasGano==='function'?vidasGano(false):''}<p>Cuéntale tu tiempo, o crea tu propio nivel y rétalo tú.</p>`,
    [['Jugar otra vez','pill',()=>{closeModal(); stopGame();}],['🛠️ Crear mi nivel','big',()=>{closeModal(); openLevel(lvCrea,GL().indexOf(lvCrea));}]]);
}
// abrir «Tu propio nivel» abre lvMio (con su mundo y tamaño); en el mapa de Code Island el botón 🧪 lleva aquí
(function(){
  const abrir=openLevel;
  openLevel=function(lv,i){ return abrir(lv===lvCrea?lvMio:lv,i); };
})();
function edBotonMapa(){
  const b=$('btnFreeMap'); if(!b||GAME!=='robo') return;
  b.textContent='🛠️ Crear y retar'; b.title='Crea tu propio nivel, compártelo con un código o juega el reto de un compañero';
}
(function(){
  const b=$('btnFreeMap'); if(!b) return; const antes=b.onclick;
  b.onclick=e=>{ if(GAME==='robo') return openLevel(lvCrea,GL().indexOf(lvCrea)); return antes&&antes.call(b,e); };
})();

/* --- ficha de habilidades --- */
function nombreTecla(k){const x=KEYS.find(q=>q[0]===k); return x?x[1]:k;}
function lineaBloque(b){
  if(!b) return '';
  const d=DEFS[b.type]; if(!d) return b.type;
  let t=d.parts.map(p=>{
    if(typeof p==='string') return p;
    if(p.type==='flag') return '▶';
    if(p.type==='cond') return '⟨'+lineaBloque(b.cond)+'⟩';
    const ab=b.argBlocks&&b.argBlocks[p.k]; if(ab) return '('+lineaBloque(ab)+')';
    const v=b.args[p.k];
    if(p.type==='key') return nombreTecla(v);
    let ops=null; try{ops=optsFor(p.type);}catch(e){}
    const o=Array.isArray(ops)&&ops.find(q=>q[0]===v);
    return o?o[1]:String(v??'');
  }).join(' ');
  if(b.body&&b.body.length) t+=' { '+b.body.map(lineaBloque).join('; ')+' }';
  if(d.mid) t+=' si no { '+(b.body2||[]).map(lineaBloque).join('; ')+' }';
  return t.replace(/\s+/g,' ').trim();
}
function resumenPilas(pilas){
  return (pilas||[]).filter(st=>st&&st.blocks&&st.blocks[0]).map(st=>{
    const [h,...r]=st.blocks; const cuando=lineaBloque(h);
    return {cuando, hace:r.map(lineaBloque).join(' → ')||'(nada todavía)'};
  });
}
function datosFicha(){
  const f=store.ficha||{}, R=robotOf();
  const L=GAMES.robo.levels, hechas=L.filter(l=>store.done[l.id]).length;
  return {f, quien:(typeof cuenta!=='undefined'&&cuenta)?`${cuenta.grupoNombre} (${nombresGrupo(cuenta)})`:(f.nombres||''),
    robot:resumenPilas(R[0]), robot2:resumenPilas(R[1]), enemigos:resumenPilas(R[2]), hechas, total:L.length, record:store.avBest||0};
}
function abrirFicha(){
  const d=datosFicha(), li=x=>`<li><b>${esc(x.cuando)}</b>: ${esc(x.hace)}</li>`;
  const conCuenta=typeof cuenta!=='undefined'&&cuenta;
  modal(`<h3>📋 Mi ficha de habilidades</h3>
    <div class="ficha">
      ${conCuenta?`<p>👥 <b>${esc(d.quien)}</b></p>`:`<label>Nombres (nombre e inicial del apellido)<input id="fNombres" maxlength="80" value="${esc(d.f.nombres||'')}" placeholder="Ana P., Luis M."></label>`}
      <p>✅ Misiones ganadas: <b>${d.hechas}/${d.total}</b> · 🎮 Récord de la aventura: <b>${d.record}</b></p>
      <h4>🤖 Lo que programé en mi robot</h4>
      <ul>${d.robot.map(li).join('')||'<li>Todavía no hay programas en «Mi robot».</li>'}</ul>
      ${d.robot2.length?`<h4>🤖 Jugador 2</h4><ul>${d.robot2.map(li).join('')}</ul>`:''}
      <h4>👾 Lo que programé en mis enemigos</h4>
      <ul>${d.enemigos.map(li).join('')||'<li>Todavía no hay programas de enemigos.</li>'}</ul>
      <label>✨ ¿Qué habilidad creaste o mejoraste tú? ¿Cómo funciona?<textarea id="fCreadas" maxlength="800" rows="3">${esc(d.f.creadas||'')}</textarea></label>
      <label>🚧 ¿Qué quisiste programar y no se pudo? (por ejemplo: «quería que mi robot vuele»)<textarea id="fNoSePudo" maxlength="800" rows="3">${esc(d.f.noSePudo||'')}</textarea></label>
      <p class="fnota">${conCuenta?'Tu ficha se guarda en el progreso de tu grupo y el profe la ve en su panel.':'Sin cuenta, descarga tu ficha y entrégala al profe.'}</p>
    </div>`,
    [['Cerrar','pill',()=>{fichaGuardar(); closeModal();}],['⬇️ Descargar','pill',()=>{fichaGuardar(); fichaDescargar();}],['💾 Guardar','big',()=>{fichaGuardar(); closeModal(); toast('📋 Ficha guardada');}]]);
}
function fichaGuardar(){
  const v=id=>{const e=$(id); return e?e.value.slice(0,800):undefined;};
  const f=Object.assign({},store.ficha||{});
  if($('fNombres')) f.nombres=v('fNombres').slice(0,80);
  if($('fCreadas')) f.creadas=v('fCreadas');
  if($('fNoSePudo')) f.noSePudo=v('fNoSePudo');
  f.fecha=new Date().toISOString().slice(0,10);
  store.ficha=f; save();
}
function fichaHTML(){
  const d=datosFicha(), li=x=>`<li><b>${esc(x.cuando)}</b>: ${esc(x.hace)}</li>`;
  let img=''; try{ if(level&&level.editor) img=`<h2>🛠️ Mi nivel</h2><img src="${canvas.toDataURL('image/png')}" style="max-width:100%;border-radius:12px">`; }catch(e){}
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Ficha de habilidades</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:30px auto;padding:0 20px;color:#1d1d1f}h1{color:#7d3cff}li{margin:4px 0}.caja{background:#f5f5f7;border-radius:12px;padding:12px 16px;white-space:pre-wrap}</style></head><body>
  <h1>📋 Ficha de habilidades · Code Island</h1>
  <p><b>${esc(d.quien||'(sin nombre)')}</b> · ${esc(d.f.fecha||'')}</p>
  <p>✅ Misiones ganadas: <b>${d.hechas}/${d.total}</b> · 🎮 Récord de la aventura: <b>${d.record}</b></p>
  <h2>🤖 Lo que programé en mi robot</h2><ul>${d.robot.map(li).join('')}</ul>
  ${d.robot2.length?`<h2>🤖 Jugador 2</h2><ul>${d.robot2.map(li).join('')}</ul>`:''}
  <h2>👾 Mis enemigos</h2><ul>${d.enemigos.map(li).join('')}</ul>
  <h2>✨ Lo que creé o mejoré</h2><div class="caja">${esc(d.f.creadas||'')}</div>
  <h2>🚧 Lo que quise programar y no se pudo</h2><div class="caja">${esc(d.f.noSePudo||'')}</div>
  ${img}</body></html>`;
}
function fichaDescargar(){
  try{
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([fichaHTML()],{type:'text/html'}));
    const n=(datosFicha().quien||'mi-ficha').normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'mi-ficha';
    a.download='ficha-'+n+'.html'; document.body.appendChild(a); a.click(); a.remove();
    toast('⬇️ Ficha descargada');
  }catch(e){toast('No se pudo descargar la ficha');}
}
(function(){
  const play=$('btnPlay').onclick;
  $('btnPlay').onclick=()=>{ if(level&&level.editor&&!playing&&!edValido()){toast('🚩 Tu nivel necesita un inicio 🤖 y una bandera 🚩'); return;} play(); };
})();
