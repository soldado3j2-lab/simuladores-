"use strict";
/* =========================================================
   CAPA DE PISOS YA PINTADA (fluidez en PC sin tarjeta de video)
   Los pisos que no se mueven (#, rampas, hielo, techo bajo, pinchos, puertas, paredes, cajas puestas…)
   se pintan UNA vez por trozo de 16×12 casillas; en cada cuadro solo se copia el trozo.
   Lo que se mueve o cambia de aspecto (agua, lava, cintas, puertas, pinchos, nubes,
   mecánicas) se sigue dibujando en cada cuadro en drawTiles (11-dibujo.js).
   Un trozo se vuelve a pintar si cambia una casilla suya (o de sus vecinas: los dibujos
   se salen un poco de la casilla) o si termina de cargar una imagen (IMG_EPOCA).
   ========================================================= */
const CAPA={on:true,cw:16,ch:12,trozos:new Map(),nivel:null,max:16,margen:2};
const CAPA_FIJA_SET=new Set(['#','/','\\','I','n','W','P','T','U','Z','D']);
// los pinchos también son fijos, salvo en los niveles con linterna (a oscuras solo se ven cerca de la luz)
const esFija=ch=>CAPA_FIJA_SET.has(ch)||(ch==='^'&&!(level&&level.lamp));
// ¿se puede usar la capa en este nivel? (no en el editor de niveles: ahí se pinta casilla por casilla)
const capaUsable=()=>CAPA.on&&!!level&&!level.editor&&grid.length>0;
function capaClave(i,j){
  const m=CAPA.margen, c0=Math.max(0,i*CAPA.cw-m), c1=Math.min(GW,(i+1)*CAPA.cw+m), r0=Math.max(0,j*CAPA.ch-m), r1=Math.min(GH,(j+1)*CAPA.ch+m);
  let k=IMG_EPOCA+'|';
  for(let r=r0;r<r1;r++){ const fila=grid[r]; for(let c=c0;c<c1;c++){ const x=fila[c]; k+=esFija(x)?x:'.'; } }
  return k;
}
function capaPintar(t,i,j){
  const c0=i*CAPA.cw, r0=j*CAPA.ch, c1=Math.min(GW,c0+CAPA.cw), r1=Math.min(GH,r0+CAPA.ch);
  const w=(c1-c0)*T, h=(r1-r0)*T;
  if(!t.cv){ t.cv=document.createElement('canvas'); }
  if(t.cv.width!==Math.round(w*DPR)||t.cv.height!==Math.round(h*DPR)){ t.cv.width=Math.round(w*DPR); t.cv.height=Math.round(h*DPR); }
  const g=t.cv.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,t.cv.width,t.cv.height);
  g.setTransform(DPR,0,0,DPR,-c0*T*DPR,-r0*T*DPR);
  g.beginPath(); g.rect(c0*T,r0*T,w,h); g.clip();
  const antes=ctx; ctx=g;
  try{
    const m=CAPA.margen;
    for(let r=Math.max(0,r0-m);r<Math.min(GH,r1+m);r++) for(let c=Math.max(0,c0-m);c<Math.min(GW,c1+m);c++){
      const ch=grid[r][c]; if(!esFija(ch)) continue;
      dibujaCasilla(ch,c*T,r*T,c,r);
    }
  } finally { ctx=antes; }
  t.w=w; t.h=h; t.x=c0*T; t.y=r0*T;
}
function capaTrozo(i,j){
  const id=i+','+j, k=capaClave(i,j); let t=CAPA.trozos.get(id);
  if(!t){ t={}; CAPA.trozos.set(id,t); }
  else { CAPA.trozos.delete(id); CAPA.trozos.set(id,t); }   // el más usado queda al final
  if(t.k!==k){ capaPintar(t,i,j); t.k=k; }
  while(CAPA.trozos.size>CAPA.max){ const viejo=CAPA.trozos.keys().next().value; CAPA.trozos.delete(viejo); }
  return t;
}
// dibuja los trozos que se ven; devuelve true si la capa está en uso (drawTiles salta los pisos fijos)
function capaPisos(){
  if(!capaUsable()) return false;
  const nv=level.id+'|'+GW+'x'+GH+'|'+(typeof artW==='function'?artW():'')+'|'+(typeof artVar==='function'?artVar():'');
  if(CAPA.nivel!==nv){ CAPA.nivel=nv; CAPA.trozos.clear(); }
  const iA=Math.max(0,Math.floor(camX/(CAPA.cw*T))), iB=Math.floor(Math.min(GW*T-1,camX+W)/(CAPA.cw*T));
  const jA=Math.max(0,Math.floor(camY/(CAPA.ch*T))), jB=Math.floor(Math.min(GH*T-1,camY+H)/(CAPA.ch*T));
  for(let j=jA;j<=jB;j++) for(let i=iA;i<=iB;i++){ const t=capaTrozo(i,j); ctx.drawImage(t.cv,t.x,t.y,t.w,t.h); }
  return true;
}
