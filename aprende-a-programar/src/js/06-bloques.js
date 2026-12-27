"use strict";
/* =========================================================
   BLOQUES: RENDER
   ========================================================= */
let listOf=new WeakMap(), slotOwner=new WeakMap(), stackOf=new WeakMap(), inputOwner=new WeakMap();
const DIRS=[['der','→ derecha'],['izq','← izquierda'],['arr','↑ arriba'],['aba','↓ abajo']];
const CROPOPTS=[['zanahoria','🥕 zanahoria'],['tomate','🍅 tomate'],['calabaza','🎃 calabaza']];
function optsFor(type){
  if(type==='key') return KEYS;
  if(type==='dir') return DIRS;
  if(type==='crop') return CROPOPTS;
  if(type==='target') return BTARGETS;
  if(type==='apboton') return AP_BOTONES;
  if(type==='codish') return CO_DISH;
  if(type==='coitem') return CO_ITEMS;
  if(type==='msg') return GAME==='cocina'?MSGS_CO:(GAME==='robo'||GAME==='apr')&&typeof MSGS_ROBO!=='undefined'?MSGS_ROBO:MSGS;
  if(type==='ftarget') return FTARGETS;
  if(type==='dev') return CTDEVS;
  if(type==='mat') return MATS;
  if(type==='snd') return SNDS;
  if(type==='fx') return FXS;
  if(type==='mdir') return MDIRS;
  if(type==='fnamep'){const n=new Set(); for(const st of [...(level&&usesRobot(level)?robotOf()[curPlayer]:[]),...(level?codeFor(level)[curPlayer]:[])]) if(st.blocks[0]&&st.blocks[0].type==='f_defp') n.add(String(st.blocks[0].args.name).trim()); if(!n.size) n.add('patear hacia'); return [...n].map(v=>[v,v]);}
  if(type==='fname'){const n=new Set(); for(const st of [...(level&&usesRobot(level)?robotOf()[curPlayer]:[]),...(level?codeFor(level)[curPlayer]:[])]) if(st.blocks[0]&&st.blocks[0].type==='f_def') n.add(String(st.blocks[0].args.name).trim()); if(!n.size) n.add('atacar'); return [...n].map(v=>[v,v]);}
  if(type==='var') return (store.vars&&store.vars.length?store.vars:['mi variable']).map(v=>[v,v]);
  return [];
}
function partsInto(el,b,d,mode){
  for(const p of d.parts){
    if(typeof p==='string'){const s=document.createElement('span');s.textContent=p;el.appendChild(s);continue;}
    if(p.type==='flag'){const s=document.createElement('span');s.className='flagi';s.textContent='▶';el.appendChild(s);continue;}
    if(p.type==='cond'||p.type==='bool'){
      const child=p.type==='cond'?b.cond:(b.argBlocks&&b.argBlocks[p.k]);
      if(child) el.appendChild(blockEl(child,mode));
      else{const s=document.createElement('span');s.className='slot';if(mode==='ws')slotOwner.set(s,{b,k:p.type==='cond'?null:p.k});el.appendChild(s);}
      continue;
    }
    if(['key','dir','crop','var','target','msg','fname','ftarget','fnamep','dev','mat','mdir','snd','fx','apboton','codish','coitem'].includes(p.type)){
      const s=document.createElement('select');
      for(const [c,l] of optsFor(p.type)){const o=document.createElement('option');o.value=c;o.textContent=l;s.appendChild(o);}
      if((p.type==='var'||p.type==='fname'||p.type==='fnamep')&&b.args[p.k]&&![...s.options].some(o=>o.value===b.args[p.k])){const o=document.createElement('option');o.value=b.args[p.k];o.textContent=b.args[p.k];s.appendChild(o);}
      s.value=b.args[p.k]||(p.type==='var'?(s.options[0]&&s.options[0].value):p.def);
      if(p.type==='var'&&!b.args[p.k]) b.args[p.k]=s.value;
      if(p.type==='msg'&&!s.value&&s.options[0]){ s.value=s.options[0].value; b.args[p.k]=s.value; }   // mensaje que no está en la lista de este juego: el primero
      s.onchange=()=>{b.args[p.k]=s.value;save();};
      el.appendChild(s);continue;
    }
    if(b.argBlocks&&b.argBlocks[p.k]){el.appendChild(blockEl(b.argBlocks[p.k],mode));continue;}
    const inp=document.createElement('input');
    inp.type='text'; inp.spellcheck=false;
    if(p.type==='num'){inp.inputMode='decimal'; if(p.def==='') inp.className='sm';} else inp.className='txt';
    inp.value=(b.args[p.k]!==undefined)?b.args[p.k]:p.def;
    if(mode==='ws'){inputOwner.set(inp,{b,k:p.k}); inp.dataset.slot='1';}
    inp.oninput=()=>{b.args[p.k]=inp.value;save();};
    inp.onblur=()=>{ if((b.type==='f_def'||b.type==='f_defp')&&mode==='ws') setTimeout(renderWorkspace,0); if(p.type==='num'&&inp.value!==''){const v=parseFloat(String(inp.value).replace(',','.')); const nv=isNaN(v)?p.def:v; inp.value=nv; b.args[p.k]=nv; save();} };
    inp.onkeydown=e=>{if(e.key==='Enter')inp.blur();};
    el.appendChild(inp);
  }
}
function cmid(list,mode){
  const m=document.createElement('div'); m.className='cmid';
  const a=document.createElement('div'); a.className='carm';
  const l=document.createElement('div'); l.className='blist';
  if(mode==='ws') listOf.set(l,list);
  for(const c of list) l.appendChild(blockEl(c,mode));
  m.appendChild(a); m.appendChild(l); return m;
}
function blockEl(b,mode){
  const d=DEFS[b.type];
  if(!d){const el=document.createElement('div');el.className='blk c-lo';el.dataset.id=b.id;el.textContent='?';return el;}
  if(d.bool||d.rep){const el=document.createElement('div');el.className='rep '+(d.bool?'bool':'numr')+' c-'+d.cat;el.dataset.id=b.id;partsInto(el,b,d,mode);return el;}
  const el=document.createElement('div');
  el.dataset.id=b.id;
  if(d.c){
    el.className='blk cblk c-'+d.cat+(d.cap?' cap':'');
    const head=document.createElement('div'); head.className='chead'; partsInto(head,b,d,mode); el.appendChild(head);
    el.appendChild(cmid(b.body||(b.body=[]),mode));
    if(d.c===2){const m=document.createElement('div');m.className='chead cmidhead';m.textContent=d.mid;el.appendChild(m);el.appendChild(cmid(b.body2||(b.body2=[]),mode));}
    const f=document.createElement('div'); f.className='cfoot'; el.appendChild(f);
    return el;
  }
  el.className='blk c-'+d.cat+(d.hat?' hat':'');
  partsInto(el,b,d,mode);
  return el;
}
function stackEl(st,mode){
  const el=document.createElement('div');
  el.className='stack'+(mode==='ro'?' static ro':'');
  el.dataset.id=st.id;
  if(mode==='ws'){listOf.set(el,st.blocks);stackOf.set(el,st);}
  for(const b of st.blocks) el.appendChild(blockEl(b,mode));
  return el;
}
function newBlock(type,args){
  const d=DEFS[type], a={};
  for(const p of d.parts) if(typeof p==='object'&&p.k&&p.def!==undefined) a[p.k]=p.def;
  const b={id:uid(),type,args:Object.assign(a,args||{})};
  if(d.c) b.body=[];
  if(d.c===2) b.body2=[];
  if(d.parts.some(p=>p.type==='cond')) b.cond=null;
  return b;
}
function buildSpec(spec){
  const [t,a,body,cond,body2,ab]=spec; const b=newBlock(t,a);
  if(body) b.body=body.map(buildSpec);
  if(cond) b.cond=buildSpec(cond);
  if(body2) b.body2=body2.map(buildSpec);
  if(ab){b.argBlocks={}; for(const k in ab) b.argBlocks[k]=buildSpec(ab[k]);}
  return b;
}
function reid(b){b.id=uid(); if(b.cond)reid(b.cond); if(b.argBlocks) for(const k in b.argBlocks) if(b.argBlocks[k]) reid(b.argBlocks[k]); (b.body||[]).forEach(reid); (b.body2||[]).forEach(reid);}

let palBlocks={};
function renderPalette(){
  palette.innerHTML=''; palBlocks={};
  for(const cat of Object.keys(CATS)){
    const types=ORDER.filter(t=>level.blocks.includes(t)&&DEFS[t].cat===cat);
    if(!types.length) continue;
    const h=document.createElement('div'); h.className='cat';
    h.innerHTML=`<i style="background:${CATS[cat].color}"></i>${CATS[cat].name}`;
    palette.appendChild(h);
    if(cat==='va'){
      const f=document.createElement('div'); f.className='varform';
      f.innerHTML='<input id="newVar" placeholder="nueva variable" maxlength="16"><button id="mkVar">Crear</button>';
      palette.appendChild(f);
      const mk=()=>{const v=$('newVar').value.trim().toLowerCase(); if(!v) return; store.vars=store.vars||[]; if(!store.vars.includes(v)) store.vars.push(v); save(); renderPalette(); renderWorkspace(); toast('📦 Variable «'+v+'» creada');};
      f.querySelector('#mkVar').onclick=mk; f.querySelector('#newVar').onkeydown=e=>{if(e.key==='Enter')mk();};
    }
    for(const t of types){
      const b=newBlock(t); b.id='p_'+t; palBlocks[b.id]=b;
      const wrap=document.createElement('div'); wrap.className='pal-item';
      const st=document.createElement('div'); st.className='stack static';
      st.appendChild(blockEl(b,'pal'));
      wrap.appendChild(st);
      if(level.newBlocks.includes(t)){const n=document.createElement('span');n.className='badge-new';n.textContent='NUEVO';wrap.appendChild(n);}
      palette.appendChild(wrap);
    }
  }
}

let glowSet=new Set();
function renderWorkspace(){
  wsInner.innerHTML=''; glowSet=new Set();
  listOf=new WeakMap(); slotOwner=new WeakMap(); stackOf=new WeakMap(); inputOwner=new WeakMap();
  const stacks=curStacks();
  if(!stacks.length){
    const e=document.createElement('div'); e.className='ws-empty';
    const who=level.players===2?`del <b style="color:${colP(curPlayer)}">Jugador ${curPlayer+1}</b>`:'';
    e.innerHTML=!usesRobot(level)?`🔄 <b>Misión nueva, programa nuevo</b> ${who}: arma otra vez los controles de tu robot.<br>Arrastra bloques desde la izquierda 👈`:GAME==='robo'&&!level.editor&&!level.reto?(level.reset?`🧹 <b>Mi robot empieza vacío</b> ${who}: programa todo otra vez, lo de antes y lo nuevo de esta isla.`:`<b>Mi robot</b> ${who}: lo básico se guarda entre misiones; lo nuevo de esta isla se programa en cada nivel.`)+`<br>Arrastra bloques desde la izquierda 👈`:zone==='robot'?`<b>Mi robot</b> ${who}: lo que programes aquí se guarda y funciona en <b>todas</b> las misiones.<br>Arrastra bloques desde la izquierda 👈`:`<b>Este nivel</b> ${who}: lo que programes aquí solo funciona en esta misión.<br>Arrastra bloques desde la izquierda 👈`;
    wsInner.appendChild(e);
  }
  for(const st of stacks){
    const el=stackEl(st,'ws');
    el.style.left=st.x+'px'; el.style.top=st.y+'px';
    if(teclaLarga(st)){el.classList.add('off');el.title='🧩 Control pequeño: cada «al …» lleva un solo bloque (sin «si» ni «repetir» adentro). Guarda lo demás en un bloque propio y pon aquí solo su nombre';}
    else if(hatOff(st.blocks[0])){el.classList.add('off');el.title=(level.sinTeclasJ||[]).includes(curPlayer)&&st.blocks[0].type==='tecla'?'Este robot no recibe teclas: usa mensajes o «al hacer clic en 🏁»':st.blocks[0].type==='tecla'&&fueraDeMando(st.blocks[0].args.key)?'🎮 Esta tecla no está en el mando de este nivel: usa una de sus teclas y haz que decida con «si»':'Apagado en esta misión';}
    wsInner.appendChild(el);
  }
}
function setGlow(active){
  for(const id of glowSet) if(!active.has(id)){const e=wsInner.querySelector(`.stack[data-id="${id}"]`); if(e) e.classList.remove('running');}
  for(const id of active) if(!glowSet.has(id)){const e=wsInner.querySelector(`.stack[data-id="${id}"]`); if(e) e.classList.add('running');}
  glowSet=active;
}

