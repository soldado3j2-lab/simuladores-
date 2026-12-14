"use strict";
/* =========================================================
   ROBO MISIONES · NIVEL FINAL «TU PROPIO NIVEL» + FICHA
   El alumno dibuja su nivel en el escenario (store.miNivel), lo
   juega con su robot y sus enemigos, y llena su ficha de
   habilidades (store.ficha) para presentarla al profesor.
   ========================================================= */
const ED_PIEZAS=[['#','🧱','Bloque'],['.','🧽','Borrar'],['1','🤖','Inicio'],['F','🚩','Bandera'],['*','⭐','Estrella'],['N','👾','Enemigo programable'],['E','🟣','Slime'],['^','🔺','Pinchos'],['L','🌋','Lava'],['~','💧','Agua'],['I','🧊','Hielo'],['W','🪵','Muro rompible'],['O','📦','Caja'],['K','🔑','Llave'],['D','🚪','Puerta']];
const ED_EJEMPLO=['....................','....................','....................','..........*.........','.........###........','....................','...*..........N.....','..###......#######..','....................','.1.....^^.....E...F.',G20,G20];
let edPieza='#', edHover=null, edPintando=false;
const lvCrea=LEVELS.find(l=>l.id==='crea');
function edMapa(){
  const m=store.miNivel;
  if(Array.isArray(m)&&m.length===12&&m.every(r=>typeof r==='string'&&r.length===20)) return m.slice();
  return ED_EJEMPLO.slice();
}
Object.defineProperty(lvCrea,'map',{get:edMapa});
function edValido(){const m=edMapa().join(''); return m.includes('1')&&m.includes('F');}
function edPoner(c,r){
  if(c<0||c>=20||r<0||r>=12) return;
  const m=edMapa().map(x=>x.split(''));
  if(m[r][c]===edPieza) return;
  if(edPieza==='1'||edPieza==='F') for(const row of m) for(let k=0;k<20;k++) if(row[k]===edPieza) row[k]='.';
  m[r][c]=edPieza;
  store.miNivel=m.map(x=>x.join('')); save(); stopGame();
}
function edCelda(ev){
  const rc=canvas.getBoundingClientRect();
  const x=(ev.clientX-rc.left)/rc.width*W+camX, y=(ev.clientY-rc.top)/rc.height*H;
  return [Math.floor(x/T),Math.floor(y/T)];
}
const edActivo=()=>level&&level.editor&&!playing&&!AV.on;
canvas.addEventListener('pointerdown',ev=>{if(!edActivo()) return; edPintando=true; edPoner(...edCelda(ev));});
canvas.addEventListener('pointermove',ev=>{if(!edActivo()){edHover=null; return;} edHover=edCelda(ev); if(edPintando&&ev.buttons) edPoner(...edHover);});
window.addEventListener('pointerup',()=>{edPintando=false;});
canvas.addEventListener('pointerleave',()=>{edHover=null;});
function edOverlay(){
  if(!edActivo()) return;
  ctx.save(); ctx.translate(-Math.round(camX),0);
  ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=1;
  for(let c=0;c<=20;c++){ctx.beginPath(); ctx.moveTo(c*T+.5,0); ctx.lineTo(c*T+.5,H); ctx.stroke();}
  for(let r=0;r<=12;r++){ctx.beginPath(); ctx.moveTo(0,r*T+.5); ctx.lineTo(20*T,r*T+.5); ctx.stroke();}
  if(edHover){const [c,r]=edHover; ctx.fillStyle='rgba(255,214,10,.35)'; ctx.fillRect(c*T,r*T,T,T); ctx.font='22px system-ui'; ctx.textAlign='center'; const p=ED_PIEZAS.find(x=>x[0]===edPieza); ctx.fillText(p?p[1]:'',c*T+20,r*T+28);}
  ctx.restore();
  ctx.fillStyle='rgba(20,20,40,.75)'; rr(W/2-170,H-40,340,28,14); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='bold 13px system-ui'; ctx.textAlign='center'; ctx.fillText('✏️ Modo edición: haz clic o arrastra para poner piezas',W/2,H-21);
}
// panel de piezas debajo de la meta de la misión
function edPanel(){
  if(!level||!level.editor) return;
  const box=document.createElement('div'); box.className='ed-piezas';
  box.innerHTML=`<div class="ed-fila">${ED_PIEZAS.map(([ch,ic,n])=>`<button class="ed-pieza${ch===edPieza?' on':''}" data-p="${ch}" title="${n}">${ic}<small>${n}</small></button>`).join('')}</div>
    <div class="ed-fila"><button class="pill" id="edLimpiar">🧽 Empezar en blanco</button><button class="pill" id="edEjemplo">↺ Nivel de ejemplo</button><button class="pill big" id="edFicha">📋 Mi ficha</button></div>`;
  $('mission').appendChild(box);
  box.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{edPieza=b.dataset.p; box.querySelectorAll('.ed-pieza').forEach(x=>x.classList.toggle('on',x===b));});
  $('edLimpiar').onclick=()=>{store.miNivel=[...Array(10).fill('....................'),G20,G20]; save(); stopGame(); toast('🧽 Nivel en blanco: pon el inicio 🤖 y la bandera 🚩');};
  $('edEjemplo').onclick=()=>{store.miNivel=ED_EJEMPLO.slice(); save(); stopGame();};
  $('edFicha').onclick=abrirFicha;
}
function edGanado(title){
  modal(`<h3>${title}</h3><p>¡Ganaste <b>tu propio nivel</b>! 🎉</p><p>Ahora llena tu <b>ficha de habilidades</b> para presentarla al profe: qué programaste, qué inventaste y qué no se pudo hacer.</p>`,
    [['Seguir editando','pill',()=>{closeModal(); stopGame();}],['📋 Llenar mi ficha','big',()=>{closeModal(); stopGame(); abrirFicha();}]]);
}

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
  <h1>📋 Ficha de habilidades · Robo Misiones</h1>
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
