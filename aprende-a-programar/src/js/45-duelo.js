"use strict";
/* =========================================================
   CÓDIGO DE DUELO (Brawl Bots y Cocina Bot, diciembre 2026)
   Un grupo guarda su programa como un texto («DUELO-…») o un archivo .txt; en otra PC
   se carga como rival, SIN internet (se pasa por USB, por el chat del curso o se copia a mano).
   El programa del otro grupo va en la hoja 2 de «Mi robot» (robotB[2]): no borra al Jugador 2
   y no tiene pestaña, así que no se puede ver ni copiar, solo enfrentar.
   ========================================================= */
// cada juego con duelo guarda su rival aparte (Brawl Bots en store.duelo, Cocina Bot en store.dueloK)
const duClave=()=>GAME==='cocina'?'dueloK':'duelo', duJuego=()=>GAME==='cocina'?'cocina':'brawl';
const DU_MAX_BLOQUES=500, DU_MAX_HONDO=25;
const duRival=()=>{const d=store[duClave()]; return d&&['j2','practica','otro'].includes(d.rival)?d.rival:'j2';};
const duNombre=()=>{const d=store[duClave()]; return d&&typeof d.nombre==='string'?d.nombre:'';};
const duLimpiaNombre=s=>String(s||'').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,20)||'Robot rival';
// bloque → lista compacta [tipo, args, cuerpo, condición, cuerpo2, args-bloque] (lo mismo que lee buildSpec)
function duSpec(b){
  const ab={}; let hay=false; if(b.argBlocks) for(const k in b.argBlocks) if(b.argBlocks[k]){ab[k]=duSpec(b.argBlocks[k]); hay=true;}
  return [b.type,b.args||{},b.body?b.body.map(duSpec):null,b.cond?duSpec(b.cond):null,b.body2?b.body2.map(duSpec):null,hay?ab:null];
}
const duSuma=t=>{let h=7; for(let i=0;i<t.length;i++) h=(h*31+t.charCodeAt(i))%65521; return h.toString(16).padStart(4,'0');};
const duB64=t=>btoa(unescape(encodeURIComponent(t)));
const duDeB64=t=>decodeURIComponent(escape(atob(t)));
function duExportar(pi,nombre){
  const pilas=[...(robotOf()[pi]||[]),...((codeFor(level)[pi])||[])].filter(st=>st.blocks&&st.blocks.length);
  const datos={j:duJuego(),v:1,n:duLimpiaNombre(nombre),s:pilas.map(st=>st.blocks.map(duSpec))};
  const b=duB64(JSON.stringify(datos));
  return {codigo:'DUELO-'+b+'-'+duSuma(b), n:pilas.length};
}
// bloques que se aceptan: los del juego (nada de otros juegos ni de teclas)
function duPermitidos(){const J=GAMES[duJuego()], s=new Set(GAME==='cocina'?[]:J.free.blocks); for(const l of J.levels) if(GAME!=='cocina'||l.duel) for(const t of l.blocks) s.add(t); s.delete('tecla'); return s;}
function duLimpiar(spec,ok,cuenta,hondo){
  if(!Array.isArray(spec)||hondo>DU_MAX_HONDO||++cuenta.n>DU_MAX_BLOQUES) throw new Error('largo');
  const [t,a,body,cond,body2,ab]=spec;
  if(typeof t!=='string'||!DEFS[t]||!ok.has(t)) throw new Error('bloque');
  const args={}; const claves=DEFS[t].parts.filter(p=>typeof p==='object'&&p.k).map(p=>p.k);
  if(a&&typeof a==='object') for(const k of claves){const v=a[k]; if(typeof v==='number'&&isFinite(v)) args[k]=v; else if(typeof v==='string') args[k]=v.slice(0,30);}
  const lista=xs=>Array.isArray(xs)?xs.map(x=>duLimpiar(x,ok,cuenta,hondo+1)):null;
  let ab2=null; if(ab&&typeof ab==='object'){ab2={}; for(const k of claves) if(ab[k]) ab2[k]=duLimpiar(ab[k],ok,cuenta,hondo+1);}
  return [t,args,lista(body),cond?duLimpiar(cond,ok,cuenta,hondo+1):null,lista(body2),ab2];
}
// texto → {n, pilas} o un error que se le puede mostrar al alumno
function duLeer(texto){
  const t=String(texto||'').replace(/\s+/g,'');
  const m=/^DUELO-([A-Za-z0-9+/=]+)-([0-9a-f]{4})$/.exec(t);
  if(!m) throw new Error('Ese texto no es un código de duelo. Debe empezar con «DUELO-».');
  if(duSuma(m[1])!==m[2]) throw new Error('El código está incompleto o cambió una letra. Cópienlo otra vez, completo.');
  let d; try{ d=JSON.parse(duDeB64(m[1])); }catch(e){ throw new Error('No se pudo leer el código.'); }
  if(!d||d.j!==duJuego()||!Array.isArray(d.s)) throw new Error('Este código no es de '+GAMES[GAME].name+'.');
  const ok=duPermitidos(), cuenta={n:0};
  let pilas; try{ pilas=d.s.map(bl=>Array.isArray(bl)?bl.map(b=>duLimpiar(b,ok,cuenta,0)):[]).filter(bl=>bl.length); }
  catch(e){ throw new Error(e.message==='largo'?'El programa es demasiado grande.':'El programa trae un bloque que no es de este juego.'); }
  if(!pilas.length) throw new Error('El código no trae ningún programa.');
  return {n:duLimpiaNombre(d.n), pilas};
}
function duCargar(r){
  const R=robotOf(); while(R.length<3) R.push([]);
  R[2]=r.pilas.map((bl,k)=>({id:uid(),x:20,y:20+k*130,blocks:bl.map(buildSpec)}));
  // variables que usa el programa (p. ej. «modo»)
  const vs=new Set(); const ver=b=>{if(!b) return; if(['v_set','v_chg','v_get'].includes(b.type)&&b.args.v) vs.add(String(b.args.v)); ver(b.cond); (b.body||[]).forEach(ver); (b.body2||[]).forEach(ver); if(b.argBlocks) for(const k in b.argBlocks) ver(b.argBlocks[k]);};
  R[2].forEach(st=>st.blocks.forEach(ver)); for(const v of vs) if(!store.vars.includes(v)) store.vars.push(v);
  store[duClave()]={rival:'otro',nombre:r.n}; save();
}
/* --- ventanas --- */
function duVentanaCompartir(){
  const pi=curPlayer>1?0:curPlayer;
  const pinta=()=>{const nom=$('duNom').value, r=duExportar(pi,nom); $('duCod').value=r.codigo; $('duInfo').textContent=r.n?`${r.n} programa${r.n>1?'s':''} del Jugador ${pi+1} · ${r.codigo.length} letras`:'⚠️ El Jugador '+(pi+1)+' todavía no tiene programa.';};
  modal(`<h3>📤 Compartir mi programa</h3>
    <p>Este código guarda el programa del <b>Jugador ${pi+1}</b> (la pestaña que está abierta). Otro grupo lo carga en su PC y su robot pelea contra el tuyo. No necesita internet.</p>
    <label class="du-et">Nombre de tu robot <small>(un apodo, nunca tu nombre real)</small><input id="duNom" maxlength="20" value="${esc((store[duClave()]&&typeof store[duClave()].mio==='string')?store[duClave()].mio:'')}" placeholder="Rayo azul"></label>
    <textarea id="duCod" class="du-cod" readonly rows="5"></textarea><p id="duInfo" class="du-info"></p>`,
    [['📋 Copiar','pill',()=>{const t=$('duCod'); t.select(); try{ (navigator.clipboard&&navigator.clipboard.writeText(t.value))||document.execCommand('copy'); }catch(e){ try{document.execCommand('copy');}catch(_){} } toast('📋 Código copiado');}],
     ['💾 Descargar archivo','pill',()=>{const nom=duLimpiaNombre($('duNom').value), a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([$('duCod').value+'\n'],{type:'text/plain'})); a.download='duelo-'+nom.replace(/\s+/g,'-').toLowerCase()+'.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);}],
     ['Cerrar','big',()=>closeModal()]]);
  $('duNom').oninput=()=>{store[duClave()]=Object.assign({},store[duClave()]||{},{mio:$('duNom').value.slice(0,20)}); save(); pinta();}; pinta();
}
function duVentanaCargar(){
  modal(`<h3>📥 Cargar el programa de otro grupo</h3>
    <p>Peguen aquí su código de duelo o abran su archivo. Su robot pelea en lugar del <b>Jugador 2</b>; el programa del Jugador 2 no se borra.</p>
    <textarea id="duPega" class="du-cod" rows="5" placeholder="DUELO-…"></textarea>
    <label class="du-et">o abran el archivo <input id="duArch" type="file" accept=".txt,text/plain"></label><p id="duErr" class="du-err"></p>`,
    [['Cancelar','pill',()=>closeModal()],
     ['Cargar rival','big',()=>{ try{ const r=duLeer($('duPega').value); duCargar(r); closeModal(); stopGame(); renderMission(); toast(`📥 Rival cargado: ${r.n}`);} catch(e){ $('duErr').textContent='⚠️ '+e.message; } }]]);
  $('duArch').onchange=e=>{const f=e.target.files&&e.target.files[0]; if(!f) return; if(f.size>200000){$('duErr').textContent='⚠️ Ese archivo es demasiado grande.'; return;} const rd=new FileReader(); rd.onload=()=>{$('duPega').value=String(rd.result||'');}; rd.readAsText(f);};
}
// panel en la misión de duelo: quién es el rival y los botones del código
function duPanel(){
  if(!level||!level.duel) return '';
  const r=duRival(), hay=(robotOf()[2]||[]).length>0, nom=duNombre();
  const pill=(k,et,dis)=>`<button class="pill${r===k?' on':''}" data-du="${k}"${dis?' disabled':''}>${et}</button>`;
  return `<div class="duelo-panel"><div class="rivals"><b>Rival del Jugador 1:</b> ${pill('j2','🟥 Jugador 2')} ${pill('practica','🤖 Robot de práctica')} ${pill('otro',hay?'📥 '+esc(nom||'Otro grupo'):'📥 Otro grupo',!hay)}</div>
    <div class="duelo-btns"><button class="pill" data-dux="sale">📤 Compartir mi programa</button> <button class="pill" data-dux="entra">📥 Cargar programa de otro grupo</button></div></div>`;
}
function duConectar(){
  const m=$('mission'); if(!m) return;
  m.querySelectorAll('[data-du]').forEach(b=>b.onclick=()=>{store[duClave()]=Object.assign({},store[duClave()]||{},{rival:b.dataset.du}); save(); stopGame(); renderMission();});
  m.querySelectorAll('[data-dux]').forEach(b=>b.onclick=()=>b.dataset.dux==='sale'?duVentanaCompartir():duVentanaCargar());
}
