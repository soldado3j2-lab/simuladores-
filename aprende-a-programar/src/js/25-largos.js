"use strict";
/* =========================================================
   ROBO MISIONES · NIVELES LARGOS (tipo plataforma con cámara)
   - lv.long=true: un solo robot, la cámara lo sigue y las estrellas
     son bonus (no hacen falta para ganar).
   - '$' en el mapa = estación. lv.stations[k] (de izquierda a derecha):
       {blocks:[...], titulo, texto, pista}  → enseña bloques nuevos
       {}                                    → solo punto de control
     Al tocarla queda como punto de control. Si trae bloques nuevos, el
     juego se pausa, los bloques aparecen en la paleta y el alumno los
     programa; luego pulsa «▶ Seguir».
   - lv.inicio: bloques con los que empieza el nivel (antes de las estaciones).
   - store.est[lv.id]: cuántas estaciones ya abrió (se guarda entre clases).
   - 'Q' en el mapa: puerta parlante; se abre cuando un robot cerca «dice» algo.
   - EST.auto=true (pruebas): las estaciones no pausan.
   ========================================================= */
const EST={auto:false,pausa:false,cp:{},list:[],q:[],run:-1,nuevos:[]};
function estAbiertas(lv){
  if(!lv||!lv.stations) return 0;
  if(store.teacher||store.done[lv.id]) return lv.stations.length;
  return Math.min(lv.stations.length,(store.est&&store.est[lv.id])||0);
}
// los bloques del nivel crecen con las estaciones abiertas
(function(){
  for(const lv of LEVELS) if(lv.stations){
    const todos=[...lv.blocks], ini=[...(lv.inicio||lv.newBlocks)], base=lv.explain;
    const bloqueadas=()=>lv.stations.slice(estAbiertas(lv)).flatMap(s=>s.blocks||[]);
    Object.defineProperty(lv,'blocks',{get(){const b=bloqueadas(); return todos.filter(t=>!b.includes(t));},configurable:true});
    Object.defineProperty(lv,'newBlocks',{get(){
      let k=estAbiertas(lv); while(k>0&&!(lv.stations[k-1].blocks||[]).length) k--;
      return k?[...lv.stations[k-1].blocks]:ini;},configurable:true});
    Object.defineProperty(lv,'explain',{get(){
      let k=estAbiertas(lv); while(k>0&&!(lv.stations[k-1].blocks||[]).length) k--;
      const s=k?lv.stations[k-1]:null;
      return s?`<b>${s.titulo}</b> ${s.texto}<br><small>💡 ${s.pista}</small>`:base;},configurable:true});
  }
})();

/* --- carga (la llama loadWorld) --- */
function estCargar(lv){
  EST.list.sort((a,b)=>a.c-b.c).forEach((s,k)=>s.k=k);
  EST.run=-1; EST.pausa=false;
  const k=EST.cp[lv.id];
  if(k!=null&&EST.list[k]&&players.length){
    const s=EST.list[k]; EST.run=k;
    for(const p of players){p.x=p.sx=s.c*T+7; p.y=p.sy=s.r*T+T-34;}
    camX=0; updateCam(true);
  }
}
/* --- cada cuadro (la llama update) --- */
function estUpdate(){
  if(!level) return;
  if(EST.q.length) qUpdate();
  if(!EST.list.length) return;
  const p=players[0]; if(!p) return;
  for(const s of EST.list){
    if(s.k<=EST.run) continue;
    if(Math.abs((p.x+p.w/2)-(s.c*T+T/2))<T*0.8&&p.y+p.h>s.r*T-T&&p.y<s.r*T+T){ estLlegar(s); break; }
  }
}
function estLlegar(s){
  EST.run=s.k; EST.cp[level.id]=s.k;
  for(const p of players){p.sx=s.c*T+7; p.sy=s.r*T+T-34;}
  const st=level.stations[s.k]||{}, antes=estAbiertas(level);
  if(!store.est||typeof store.est!=='object') store.est={};
  if((store.est[level.id]||0)<s.k+1){store.est[level.id]=s.k+1; save();}
  sfx('power'); fxBrillo(s.c*T+T/2,s.r*T-10); burst(s.c*T+T/2,s.r*T,'#30d158',14,3);
  const nuevos=antes<=s.k?(st.blocks||[]):[];
  if(!nuevos.length){ if(!EST.auto) toast('📍 ¡Punto de control! Si pierdes, vuelves aquí.'); return; }
  EST.nuevos=nuevos; renderPalette(); renderMission();
  if(!EST.auto) estPausar(st,nuevos);
}
function estPausar(st,nuevos){
  EST.pausa=true; for(const k of [...keysDown]) releaseKey(k); updatePlayBtn();
  const chips=nuevos.map(t=>`<span class="chip" style="background:${CATS[DEFS[t].cat].color};color:#fff">${blockText(t)}</span>`).join(' ');
  modal(`<h3>🧩 ¡Bloque nuevo!</h3><p>${chips}</p><p><b>${st.titulo||''}</b> ${st.texto||''}</p><p class="fnota">💡 ${st.pista||''}</p><p class="fnota">El juego está en pausa. Agrega el bloque a tu programa y pulsa <b>▶ Seguir</b>.</p>`,
    [['✏️ ¡A programar!','big',()=>closeModal()]]);
}
function estSeguir(){ EST.pausa=false; EST.nuevos=[]; updatePlayBtn(); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }

/* --- puerta parlante 'Q' --- */
function qUpdate(){
  const habla=players.filter(p=>p.bubbleT>0&&p.bubble);
  if(!habla.length) return;
  for(const q of EST.q){
    if(grid[q.r][q.c]!=='Q') continue;
    if(habla.some(p=>Math.abs(p.x+p.w/2-(q.c*T+T/2))<T*3)){
      for(const o of EST.q) if(o.c===q.c&&grid[o.r][o.c]==='Q'){grid[o.r][o.c]='.'; burst(o.c*T+T/2,o.r*T+T/2,'#bf5af2',10,3);}
      sfx('door'); fxBrillo(q.c*T+T/2,q.r*T);
    }
  }
}
function qDraw(x,y,c,r){
  ctx.fillStyle='#5e3aa8'; rr(x+4,y,T-8,T,6); ctx.fill();
  ctx.fillStyle='#8f6be8'; for(let k=0;k<3;k++){ctx.fillRect(x+9+k*9,y+3,4,T-6);}
  if(at(c,r-1)!=='Q'){ // arriba: un globo de diálogo que se mueve
    const b=Math.sin(frame*0.08)*2;
    ctx.fillStyle='#fff'; rr(x+4,y-26+b,32,20,8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x+14,y-7+b); ctx.lineTo(x+20,y-7+b); ctx.lineTo(x+15,y-1+b); ctx.fill();
    ctx.fillStyle='#5e3aa8'; for(let k=0;k<3;k++){circ(x+12+k*8,y-16+b,2.2); ctx.fill();}
  }
  return true;
}

/* --- dibujo de las estaciones y la pausa --- */
function estDraw(){
  for(const s of EST.list){
    const x=s.c*T+T/2, y=s.r*T+T, ok=s.k<=EST.run, st=(level.stations||[])[s.k]||{}, ense=(st.blocks||[]).length;
    ctx.fillStyle='#55627d'; rr(x-3,y-58,6,58,3); ctx.fill();
    ctx.fillStyle=ok?'#30d158':(ense?'#ff9f0a':'#8e8e93'); rr(x-15,y-78,30,24,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
    ctx.fillText(ok?'✓':(ense?'🧩':'📍'),x,y-60);
    if(!ok&&ense){ctx.globalAlpha=0.5+0.5*Math.sin(frame*0.1); ctx.strokeStyle='#ffd60a'; ctx.lineWidth=3; rr(x-18,y-81,36,30,9); ctx.stroke(); ctx.globalAlpha=1;}
  }
}
function estOverlay(){
  if(!EST.pausa) return;
  ctx.fillStyle='rgba(20,20,40,.55)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('🧩 Agrega el bloque nuevo a tu programa',W/2,H/2-8);
  ctx.font='16px system-ui'; ctx.fillText('y pulsa «▶ Seguir»',W/2,H/2+18);
}
// el botón Jugar sirve para seguir cuando está en pausa
(function(){
  const play=$('btnPlay'), orig=play.onclick;
  play.onclick=e=>{ if(EST.pausa){estSeguir(); return;} orig(e); };
})();
// al abrir un nivel desde el mapa se empieza desde el principio
function estAbrir(lv){ if(lv) EST.cp[lv.id]=null; EST.pausa=false; EST.nuevos=[]; }
