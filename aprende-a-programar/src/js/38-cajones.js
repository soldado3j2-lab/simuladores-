"use strict";
/* =========================================================
   ROBO MISIONES · CAJONES Y HOJA GRANDE (pedido del profesor, diciembre 2026)
   - «Hoja grande»: clic en el robot (con el juego parado) o en el botón 🔍 de la barra:
     la hoja de bloques se agranda y el juego queda pequeño. Otro clic vuelve.
   - Cajones: las teclas del robot se ordenan solas en columnas con nombre
     (🏃 Movimiento, ⚡ Ataques, ✨ Especiales). El alumno arrastra cada tecla al cajón que
     quiera, les cambia el nombre y agrega cajones. Las teclas que ya venían guardadas
     de niveles anteriores llevan la etiqueta «📦 de antes».
   - El ORDEN (qué tecla va en qué cajón) se guarda nivel por nivel en store.cajones;
     el programa sigue siendo uno solo («Mi robot»).
   ========================================================= */
const CAJ_BASE=['🏃 Movimiento','⚡ Ataques','✨ Especiales'];
const CAJ_ATAQUE=new Set(['pegar','pw_orbe','lanzar','escudo','poner','embestida']);
const CAJ_MOVER=new Set(['mover','saltar','agachar','dsalto','planear','subir','bajar','correr','trepar']);
const CAJ={soltado:null, cols:[], on:true};
const cajActivo=()=>CAJ.on&&GAME==='robo'&&level&&!AV.on;
const cajClave=()=>level.id+'#'+curPlayer;
function cajDatos(){
  if(!store.cajones||typeof store.cajones!=='object') store.cajones={};
  let D=store.cajones[cajClave()];
  const ok=D&&Array.isArray(D.c)&&D.c.length&&D.c.every(c=>c&&typeof c.n==='string'&&Array.isArray(c.ids));
  if(!ok){
    const profe=typeof PROFE!=='undefined'&&PROFE;
    const antes=usesRobot(level)&&!level.reset&&!profe?curStacks().map(s=>s.id):[];
    D=store.cajones[cajClave()]={c:CAJ_BASE.map(n=>({n,ids:[]})),antes};
  }
  if(!Array.isArray(D.antes)) D.antes=[];
  return D;
}
// cajón donde va una tecla que nadie ordenó todavía: según sus bloques
function cajAdivinar(st,D){
  const t=[...tiposDe([st])], idx=n=>D.c.findIndex(c=>c.n===n);
  let k=-1;
  if(t.some(x=>CAJ_ATAQUE.has(x))) k=idx(CAJ_BASE[1]);
  else if(t.some(x=>CAJ_MOVER.has(x))) k=idx(CAJ_BASE[0]);
  else k=idx(CAJ_BASE[2]);
  return k>=0?k:0;
}
function cajOrdenar(){
  wsInner.querySelectorAll('.caj-col,.caj-mas').forEach(e=>e.remove());
  if(!cajActivo()){ wsInner.classList.remove('con-cajones'); wsInner.style.height=wsInner.style.width=''; return; }
  wsInner.classList.add('con-cajones');
  const stacks=curStacks(); let cambio=false;
  for(const st of stacks) if(!st.id){ st.id=uid(); cambio=true; }
  const D=cajDatos(), hay=new Set(stacks.map(s=>s.id));
  for(const c of D.c){ const n=c.ids.length; c.ids=c.ids.filter(id=>hay.has(id)); if(c.ids.length!==n) cambio=true; }
  const elDe=id=>wsInner.querySelector(`:scope > .stack[data-id="${id}"]`);
  for(const st of stacks){
    if(D.c.some(c=>c.ids.includes(st.id))) continue;
    let k, pos=null;
    if(CAJ.soltado===st&&CAJ.cols.length){
      k=CAJ.cols.findIndex(([x0,x1])=>st.x<x1); if(k<0) k=CAJ.cols.length-1; k=Math.min(k,D.c.length-1);
      pos=D.c[k].ids.filter(id=>{ const e=elDe(id); return e&&e.offsetTop<st.y; }).length;
    } else k=cajAdivinar(st,D);
    if(pos==null) D.c[k].ids.push(st.id); else D.c[k].ids.splice(pos,0,st.id);
    cambio=true;
  }
  CAJ.soltado=null;
  // dibuja las columnas y acomoda las teclas
  const antes=new Set(D.antes), CAB=46, GAP=24; let x=6, alto=0; CAJ.cols=[];
  const vacio=wsInner.querySelector(':scope > .ws-empty');   // el aviso de hoja vacía va dentro del primer cajón, sin salirse
  if(vacio){ vacio.style.left='20px'; vacio.style.maxWidth='174px'; vacio.style.fontSize='14px'; }
  D.c.forEach((c,k)=>{
    const els=c.ids.map(elDe).filter(Boolean);
    const w=Math.max(200,...els.map(e=>e.offsetWidth+16));
    const col=document.createElement('div'); col.className='caj-col'; col.style.left=x+'px'; col.style.width=w+'px';
    col.innerHTML=`<div class="caj-cab"><span class="caj-n"></span><button type="button" class="caj-b" data-ren="${k}" title="Cambiar el nombre">✏️</button>${!c.ids.length&&D.c.length>1?`<button type="button" class="caj-b" data-del="${k}" title="Quitar este cajón vacío">🗑</button>`:''}</div>`;
    col.querySelector('.caj-n').textContent=c.n;
    wsInner.insertBefore(col,wsInner.firstChild);
    let y=CAB+12;
    for(const e of els){ e.style.left=(x+8)+'px'; e.style.top=y+'px'; e.classList.toggle('de-antes',antes.has(e.dataset.id)); y+=e.offsetHeight+GAP; }
    col.style.minHeight=Math.max(y,200,k===0&&vacio?vacio.offsetHeight+CAB+40:0)+'px'; alto=Math.max(alto,y);
    CAJ.cols.push([x,x+w]); x+=w+12;
  });
  const mas=document.createElement('button'); mas.type='button'; mas.className='caj-mas'; mas.style.left=x+'px'; mas.textContent='➕ Cajón';
  mas.onclick=()=>{ const n=cajNombre('Mi cajón'); if(!n) return; D.c.push({n,ids:[]}); save(); renderWorkspace(); };
  wsInner.appendChild(mas);
  wsInner.style.height=Math.max(1100,alto+80)+'px'; wsInner.style.width=Math.max(1400,x+180)+'px';
  wsInner.querySelectorAll('[data-ren]').forEach(b=>b.onclick=()=>{ const c=D.c[+b.dataset.ren], n=cajNombre(c.n); if(n){ c.n=n; save(); renderWorkspace(); } });
  wsInner.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{ D.c.splice(+b.dataset.del,1); save(); renderWorkspace(); });
  if(cambio) save();
}
// el nombre lo escribe el alumno: se limpia y se muestra siempre con textContent
function cajNombre(viejo){
  let n=null; try{ n=prompt('Nombre del cajón (por ejemplo: 🏃 Movimiento, ⚡ Ataques, 🛡️ Combate):',viejo); }catch(e){}
  if(n==null) return null; n=String(n).replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24);
  return n||null;
}
// se engancha al dibujo de la hoja y al soltar un bloque
const _cajRender=renderWorkspace;
renderWorkspace=function(){ _cajRender(); try{ cajOrdenar(); }catch(e){ console.error(e); } };
const _cajSoltar=endDrag;
endDrag=function(e){ CAJ.soltado=drag&&drag.st; _cajSoltar(e); CAJ.soltado=null; };

/* --- hoja grande --- */
function hojaGrande(v){
  const el=$('level'), on=(v==null?!el.classList.contains('hoja-grande'):!!v)&&!el.classList.contains('ed-crear');   // creando el nivel: el mapa siempre grande
  el.classList.toggle('hoja-grande',on&&GAME==='robo');
  const b=$('btnHojaGrande'); if(b){ b.textContent=on?'↩ Hoja normal':'🔍 Hoja grande'; b.classList.toggle('on',on); }
  renderWorkspace();
}
(function(){
  const bar=document.querySelector('#level .ed-bar'); if(!bar) return;
  const b=document.createElement('button'); b.id='btnHojaGrande'; b.type='button'; b.className='mini hoja-btn'; b.textContent='🔍 Hoja grande';
  b.title='Agranda la hoja para programar con más espacio (también se agranda sola cuando haces clic en los bloques)';
  b.onclick=()=>hojaGrande();
  bar.insertBefore(b,$('btnClear'));
})();
// pedido del profesor (diciembre 2026): el lado donde se hace clic se agranda solo.
// Clic en los bloques → hoja grande (el juego se achica); clic en el juego o ▶ Jugar / ▶ Seguir → juego grande y misión plegada.
const hojaAuto=()=>GAME==='robo'&&!(typeof AV!=='undefined'&&AV.on)&&!!level&&!(level.editor&&typeof edModo!=='undefined'&&edModo==='crear');
function hojaPoner(on){ const el=$('level'); if(el&&el.classList.contains('hoja-grande')!==!!on) hojaGrande(on); }
(function(){
  const ed=document.querySelector('#level .panel.editor'), st=document.querySelector('#level .panel.stage'), mi=$('mission');
  let enHoja=false;
  // se agranda al soltar (pointerup), después de que termine el arrastre, para no rehacer la hoja a mitad de un arrastre
  if(ed) ed.addEventListener('pointerdown',e=>{ enHoja=hojaAuto()&&!(e.target.closest&&e.target.closest('#btnHojaGrande')); });
  document.addEventListener('pointerup',()=>{ if(!enHoja) return; enHoja=false; setTimeout(()=>{ try{ hojaPoner(true); }catch(e){} },0); });
  for(const el of [st,mi]) if(el) el.addEventListener('pointerdown',e=>{ if(hojaAuto()&&!(e.target.closest&&e.target.closest('#mFold'))) hojaPoner(false); });
  const bp=$('btnPlay'); if(bp) bp.addEventListener('click',()=>setTimeout(()=>{ try{ if(playing&&hojaAuto()){ hojaPoner(false); if(typeof pnPlegar==='function') pnPlegar(true); } }catch(e){} },0));
})();
