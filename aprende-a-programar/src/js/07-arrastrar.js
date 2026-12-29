"use strict";
/* =========================================================
   ARRASTRAR Y SOLTAR
   ========================================================= */
let drag=null, pending=null, snapEl=null, hotSlot=null;
/* ZOOM DE LOS BLOQUES (diciembre 2026, pedido del profesor: en el celular los bloques ocupaban toda la hoja).
   CSS zoom en la paleta, el área de trabajo y la capa de arrastre; EDZ convierte píxeles de pantalla
   (getBoundingClientRect) a los del área con zoom. En el celular empieza en 70 %. Se guarda en esta PC. */
const ZOOM_OK=(()=>{try{return CSS.supports('zoom','0.5');}catch(e){return false;}})();
let EDZ=1;
function edZoom(z,guardar){
  if(!ZOOM_OK) return;
  EDZ=Math.round(Math.min(1.3,Math.max(.5,z))*10)/10;
  for(const el of [palette,wsInner,dragLayer]) el.style.zoom=EDZ===1?'':EDZ;
  const t=$('edZoomVal'); if(t) t.textContent=Math.round(EDZ*100)+'%';
  if(guardar) try{localStorage.setItem('robomisiones_zoom_bloques',String(EDZ));}catch(e){}
}
(function(){
  if(!ZOOM_OK) return;
  const bar=$('btnClear')&&$('btnClear').parentNode; if(!bar) return;
  const box=document.createElement('div'); box.className='ed-zoom'; box.title='Tamaño de los bloques';
  box.innerHTML='<button type="button" class="mini" id="edZoomMenos" aria-label="Bloques más pequeños">−</button><span id="edZoomVal">100%</span><button type="button" class="mini" id="edZoomMas" aria-label="Bloques más grandes">+</button>';
  bar.insertBefore(box,$('btnClear'));
  $('edZoomMenos').onclick=()=>edZoom(EDZ-.1,true);
  $('edZoomMas').onclick=()=>edZoom(EDZ+.1,true);
  let z=null; try{z=parseFloat(localStorage.getItem('robomisiones_zoom_bloques'));}catch(e){}
  edZoom(z>0?z:(Math.min(innerWidth,innerHeight)<=540||innerWidth<=700?.7:1),false);
})();

palette.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('input,select,button')) return;
  const be=e.target.closest('.rep,.blk'); if(!be) return;
  e.preventDefault();
  let tpl=palBlocks[be.dataset.id];
  if(!tpl){const top=e.target.closest('.pal-item'); const tb=top&&top.querySelector('.stack > .rep, .stack > .blk'); tpl=tb&&palBlocks[tb.dataset.id];}
  if(!tpl) return;
  startDrag(e,[newBlock(tpl.type,JSON.parse(JSON.stringify(tpl.args)))],be.getBoundingClientRect()); if(drag) drag.nuevo=true;
});
wsInner.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.target.closest('input,select')) return;
  const be=e.target.closest('.rep,.blk'); if(!be) return;
  e.preventDefault();
  if(document.activeElement && document.activeElement.blur) document.activeElement.blur();
  pending={x:e.clientX,y:e.clientY,bid:be.dataset.id,el:be};
});
function locate(id){
  function inBlock(b){
    if(b.cond){ if(b.cond.id===id) return {owner:b,key:null}; const r=inBlock(b.cond); if(r) return r; }
    if(b.argBlocks) for(const k in b.argBlocks){const a=b.argBlocks[k]; if(!a) continue; if(a.id===id) return {owner:b,key:k}; const r=inBlock(a); if(r) return r;}
    for(const k of ['body','body2']) if(b[k]){const r=search(b[k]); if(r) return r;}
    return null;
  }
  function search(list){
    for(let i=0;i<list.length;i++){ const b=list[i]; if(b.id===id) return {list,idx:i}; const r=inBlock(b); if(r) return r; }
    return null;
  }
  for(const st of curStacks()){const r=search(st.blocks); if(r){r.stack=st; return r;}}
  return null;
}
window.addEventListener('pointermove',e=>{
  if(pending&&!drag){
    if(Math.hypot(e.clientX-pending.x,e.clientY-pending.y)>4){
      const loc=locate(pending.bid);
      const r=pending.el.getBoundingClientRect(); pending=null;
      if(!loc) return;
      let blocks, mismaId=null;
      if(loc.owner){ if(loc.key==null){blocks=[loc.owner.cond]; loc.owner.cond=null;} else {blocks=[loc.owner.argBlocks[loc.key]]; delete loc.owner.argBlocks[loc.key];} }
      else if(loc.list===loc.stack.blocks&&loc.idx===0){const stacks=curStacks(); stacks.splice(stacks.indexOf(loc.stack),1); blocks=loc.stack.blocks; mismaId=loc.stack.id;}
      else blocks=loc.list.splice(loc.idx);
      renderWorkspace();
      startDrag(e,blocks,r,mismaId);
    }
  } else if(drag) moveDrag(e);
});
window.addEventListener('pointerup',e=>{pending=null; if(drag) endDrag(e);});
// celular: deslizar la lista de bloques hace que el navegador cancele el toque; se suelta el bloque sin ponerlo
window.addEventListener('pointercancel',()=>{pending=null; if(!drag) return; const st=drag.st, nuevo=drag.nuevo; dragLayer.innerHTML=''; drag=null; showSnap(null); palette.classList.remove('trash'); if(!nuevo) curStacks().push(st); renderWorkspace(); save();});

function startDrag(e,blocks,rect,id){
  const st={id:id||uid(),x:0,y:0,blocks};   // una tecla entera que se mueve conserva su id (cajones y «📦 de antes»)
  const el=stackEl(st,'drag');
  dragLayer.innerHTML=''; dragLayer.appendChild(el);
  drag={st,el,offX:e.clientX-rect.left,offY:e.clientY-rect.top,cand:null};
  moveDrag(e);
}
function inside(r,x,y){return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
function moveDrag(e){
  drag.el.style.transform=`translate(${(e.clientX-drag.offX)/EDZ}px,${(e.clientY-drag.offY)/EDZ}px)`;
  palette.classList.toggle('trash',inside(palette.getBoundingClientRect(),e.clientX,e.clientY));
  drag.cand=findCandidate();
  showSnap(drag.cand);
}
function findCandidate(){
  const dr=drag.el.getBoundingClientRect();
  const d0=DEFS[drag.st.blocks[0].type];
  let best=null, bd=34;
  if(d0.bool||d0.rep){
    if(drag.st.blocks.length>1) return null;
    if(d0.bool) wsInner.querySelectorAll('.slot').forEach(sl=>{
      const o=slotOwner.get(sl); if(!o) return;
      const r=sl.getBoundingClientRect(); const d=Math.hypot(dr.left-r.left,dr.top-r.top);
      if(d<bd){bd=d;best={slot:sl,owner:o.b,key:o.k};}
    });
    else wsInner.querySelectorAll('input[data-slot]').forEach(inp=>{
      const o=inputOwner.get(inp); if(!o) return;
      const r=inp.getBoundingClientRect(); const d=Math.hypot(dr.left-r.left,dr.top+dr.height/2-(r.top+r.height/2));
      if(d<bd){bd=d;best={slot:inp,owner:o.b,key:o.k};}
    });
    return best;
  }
  const firstHat=!!d0.hat;
  const lists=[...wsInner.querySelectorAll(':scope > .stack'),...wsInner.querySelectorAll('.blist')];
  for(const el of lists){
    const list=listOf.get(el); if(!list) continue;
    if(list[0]&&(DEFS[list[0].type].bool||DEFS[list[0].type].rep)) continue;
    if(!firstHat){
      const kids=el.querySelectorAll(':scope > .blk');
      kids.forEach((be,i)=>{
        if(!list[i]||DEFS[list[i].type].cap) return;
        const r=be.getBoundingClientRect(); const d=Math.hypot(dr.left-r.left,dr.top-r.bottom);
        if(d<bd){bd=d;best={list,idx:i+1,x:r.left,y:r.bottom-1};}
      });
      if(el.classList.contains('blist')){
        const r=el.getBoundingClientRect(); const d=Math.hypot(dr.left-r.left,dr.top-r.top);
        if(d<bd){bd=d;best={list,idx:0,x:r.left,y:r.top};}
      }
    }
    const st=stackOf.get(el);
    if(st&&list[0]&&!DEFS[list[0].type].hat){
      const first=el.querySelector(':scope > .blk'); if(!first) continue;
      const r=first.getBoundingClientRect(); const d=Math.hypot(dr.left-r.left,dr.bottom-r.top);
      if(d<bd){bd=d;best={st,before:true,x:r.left,y:r.top-dr.height};}
    }
  }
  return best;
}
function showSnap(c){
  if(hotSlot){hotSlot.classList.remove('hot');hotSlot=null;}
  if(!c||c.slot){if(snapEl){snapEl.remove();snapEl=null;} if(c&&c.slot){hotSlot=c.slot;hotSlot.classList.add('hot');} return;}
  if(!snapEl){snapEl=document.createElement('div');snapEl.className='snap';}
  if(snapEl.parentNode!==wsInner) wsInner.appendChild(snapEl);
  const ir=wsInner.getBoundingClientRect(), dr=drag.el.getBoundingClientRect();
  snapEl.style.left=(c.x-ir.left)/EDZ+'px'; snapEl.style.top=(c.y-ir.top)/EDZ+'px';
  snapEl.style.width=dr.width/EDZ+'px'; snapEl.style.height=Math.min(dr.height/EDZ,60)+'px';
}
function endDrag(e){
  const overPal=inside(palette.getBoundingClientRect(),e.clientX,e.clientY);
  const overWs=inside(workspace.getBoundingClientRect(),e.clientX,e.clientY);
  if(!overPal && overWs){
    const ir=wsInner.getBoundingClientRect(), dr=drag.el.getBoundingClientRect();
    const c=drag.cand;
    if(c&&c.slot){ if(c.key==null) c.owner.cond=drag.st.blocks[0]; else (c.owner.argBlocks||(c.owner.argBlocks={}))[c.key]=drag.st.blocks[0]; }
    else if(c&&c.before){c.st.blocks.unshift(...drag.st.blocks); c.st.x=Math.max(0,Math.round((dr.left-ir.left)/EDZ)); c.st.y=Math.max(0,Math.round((dr.top-ir.top)/EDZ));}
    else if(c) c.list.splice(c.idx,0,...drag.st.blocks);
    else {
      drag.st.x=Math.max(0,Math.round((dr.left-ir.left)/EDZ)); drag.st.y=Math.max(0,Math.round((dr.top-ir.top)/EDZ));
      curStacks().push(drag.st);
    }
    sfx('snap');
  }
  dragLayer.innerHTML=''; drag=null; showSnap(null); palette.classList.remove('trash');
  renderWorkspace(); save();
}

/* Barra del editor */
let clearArmed=false;
$('btnClear').onclick=()=>{
  const b=$('btnClear');
  if(!clearArmed){clearArmed=true;b.textContent='¿Seguro? Pulsa otra vez';setTimeout(()=>{clearArmed=false;b.textContent='Borrar todo';},2500);return;}
  clearArmed=false;b.textContent='Borrar todo';
  curStacks().length=0; renderWorkspace(); save();
};
