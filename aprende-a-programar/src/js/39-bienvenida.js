"use strict";
/* =========================================================
   BIENVENIDA DE CODE ISLAND (diciembre 2026)
   La app es solo Code Island: la portada es un libro de aventuras abierto sobre el
   pupitre. Página izquierda: la ilustración de la portada y las 8 islas (abiertas,
   ganadas o con candado). Página derecha: título, progreso del grupo, «▶ Jugar» y los
   atajos a Aventura, Crear y retar y Mi robot.
   ========================================================= */
const RM_ISLA_ARTE={npc:'taller'};
const RM_CORTO={pradera:'Pradera',cueva:'Cueva',hielo:'Hielo',fabrica:'Fábrica',npc:'Taller',desierto:'Desierto',neon:'Neón',cielo:'Cielo'};
function rmIslas(){
  const L=GAMES.robo.levels, W=GAMES.robo.worlds;
  return Object.entries(W).filter(([k,w])=>w&&w.n&&L.some(l=>l.world===k)).sort((a,b)=>a[1].n-b[1].n).map(([k,w])=>{
    const idx=L.map((l,i)=>({l,i})).filter(x=>x.l.world===k&&!x.l.desafio&&!x.l.revancha&&!x.l.editor);
    const abierta=idx.some(x=>isUnlocked(x.i)), hechas=idx.filter(x=>store.done[x.l.id]).length;
    const jefe=idx.find(x=>x.l.boss), ganada=jefe?!!store.done[jefe.l.id]:hechas===idx.length;
    return {k,w,abierta,hechas,total:idx.length,ganada};
  });
}
function renderBienvenida(){
  const img=$('rmPortada'), ilus=n=>(typeof ILUS!=='undefined'&&ILUS[n])||'';
  if(img&&!img.getAttribute('src')&&ilus('portada_robo')) img.src=ilus('portada_robo');
  const L=GAMES.robo.levels, cuenta=L.filter(l=>!l.editor&&!l.revancha), hechas=cuenta.filter(l=>store.done[l.id]).length;
  const islas=rmIslas(), ganadas=islas.filter(x=>x.ganada).length, pct=Math.round(100*hechas/Math.max(1,cuenta.length));
  $('rmProg').innerHTML=`<div class="rm-barra" role="progressbar" aria-valuemin="0" aria-valuemax="${cuenta.length}" aria-valuenow="${hechas}"><i style="width:${pct}%"></i></div>
    <div class="rm-datos"><span><b>${hechas}</b> de ${cuenta.length} misiones</span><span><b>${ganadas}</b> de ${islas.length} islas</span></div>`;
  $('rmJugar').textContent=hechas?'▶ Seguir jugando':'▶ Empezar a jugar';
  const box=$('rmIslas'); box.innerHTML='';
  for(const x of islas){
    const b=document.createElement('button'); b.type='button';
    b.className='rm-isla'+(x.ganada?' ganada':x.abierta?' abierta':' cerrada');
    const src=ilus('isla_'+(RM_ISLA_ARTE[x.k]||x.k));
    b.innerHTML=`${src?`<img src="${src}" alt="">`:'<span class="rm-isla-e">🏝️</span>'}<small></small>${x.ganada?'<em>✓</em>':x.abierta?'':'<em>🔒</em>'}`;
    b.querySelector('small').textContent=RM_CORTO[x.k]||x.w.name;
    b.title=x.w.name+(x.abierta?` · ${x.hechas}/${x.total} misiones`:' · todavía con candado');
    b.onclick=()=>{ if(!x.abierta) return toast('🔒 Gana las islas anteriores para abrir '+x.w.name); rmAlMapa(x.k); };
    box.appendChild(b);
  }
}
function rmAlMapa(mundo){ GAME='robo'; MAPA.mundo=mundo||null; renderMap(); show('map'); }
$('rmJugar').onclick=()=>rmAlMapa(null);
$('rmAventura').onclick=()=>{ rmAlMapa(null); const b=$('btnAventura'); if(b) b.click(); };
$('rmCrear').onclick=()=>{ rmAlMapa(null); const b=$('btnFreeMap'); if(b) b.click(); };
$('rmRobot').onclick=()=>{ rmAlMapa(null); const b=$('btnMiRobot'); if(b) b.click(); };
