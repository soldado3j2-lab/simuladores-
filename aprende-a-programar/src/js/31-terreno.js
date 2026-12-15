"use strict";
/* =========================================================
   ROBO MISIONES · TERRENO: rampas y mejoras del dibujo de los pisos
   '/' = rampa que sube hacia la derecha · '\' = rampa que baja hacia la derecha.
   La casilla de la rampa no es sólida: el robot (y los slimes, cajas…) se paran
   sobre la línea inclinada (rampaY, llamado al final de moveY). La casilla de
   abajo de una rampa tiene que ser sólida. Al llegar arriba, moveX lo sube un
   escalón de hasta 16 px (rampaPaso) para que no se trabe en la esquina.
   ========================================================= */
const TERR={grid:null,hay:false};
function hayRampas(){ if(TERR.grid!==grid){ TERR.grid=grid; TERR.hay=grid.some(r=>r.includes('/')||r.includes('\\')); } return TERR.hay; }
const esRampa=ch=>ch==='/'||ch==='\\';
function superficieRampa(c,r,x){ const ch=at(c,r), xl=Math.max(0,Math.min(T,x-c*T)); return ch==='/'?r*T+T-xl:ch==='\\'?r*T+xl:null; }
function rampaY(e,antes){
  if(!hayRampas()||e.vy<0) return;
  const cx=e.x+e.w/2, c=Math.floor(cx/T), fy=e.y+e.h;
  for(let r=Math.floor((fy-T/2)/T);r<=Math.floor((fy+(antes?16:1))/T);r++){
    const sy=superficieRampa(c,r,cx); if(sy==null) continue;
    if(fy>=sy-(antes?16:0.5)&&fy<=sy+22){ e.y=sy-e.h-0.01; e.onGround=true; e.vy=0; return; }
  }
}
function rampaPaso(e){
  if(!hayRampas()||!e.onGround) return false;
  const c=Math.floor((e.x+e.w/2)/T), r=Math.floor((e.y+e.h-1)/T);
  if(!esRampa(at(c,r))&&!esRampa(at(c,r+1))&&!esRampa(at(c-1,r))&&!esRampa(at(c+1,r))) return false;
  for(let up=1;up<=16;up++) if(!rectSolid(e.x,e.y-up,e.w,e.h)){ e.y-=up; return true; }
  return false;
}
const RAMPA_PIE=80;
function rampaPie(ch,x,y){
  const m=typeof platMundo==='function'&&platMundo(), im=m&&imgIlus(`plat_${m}_rampa_${ch==='/'?'sube':'baja'}`);
  if(!im||im.height<=im.width) return;
  ctx.drawImage(im,0,im.height-RAMPA_PIE,im.width,RAMPA_PIE,x,y,T,T*RAMPA_PIE/im.width);
}
// dibujo de la rampa: el relleno del mundo recortado en triángulo y la orilla de arriba en diagonal
function drawRampa(ch,x,y,c,r){
  const sube=ch==='/', m=typeof platMundo==='function'&&platMundo(), rel=m&&imgIlus(`plat_${m}_relleno`);
  const ax=x, ay=sube?y+T:y, bx=x+T, by=sube?y:y+T;
  const im=m&&imgIlus(`plat_${m}_rampa_${sube?'sube':'baja'}`);   // dibujo del encargo 9
  // las rampas nuevas son más altas que anchas: lo de arriba es el pasto (o la orilla) que sobresale de la diagonal
  //   y los últimos 80 px (RAMPA_PIE) son el pie de la orilla, que dibuja la casilla de abajo (rampaPie)
  if(im){ const pie=im.height>im.width?RAMPA_PIE:0, h=im.height-pie, sob=T*(h-im.width)/im.width; ctx.drawImage(im,0,0,im.width,h,x,y-sob,T,T+sob); return true; }
  ctx.save(); ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(sube?x+T:x,y+T); ctx.closePath(); ctx.clip();
  if(rel){ const k=rellenoCelda(rel,c,r); ctx.drawImage(rel,k.sx,k.sy,k.cs,k.cs,x,y,T,T); } else { ctx.fillStyle=theme.dirt; ctx.fillRect(x,y,T,T); }
  ctx.restore();
  // orilla: pasto, nieve, roca… (el color de arriba del mundo) y la línea de tinta
  ctx.save(); ctx.lineCap='round';
  ctx.save(); ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.lineTo(sube?x+T:x,y+T); ctx.closePath(); ctx.clip();
  ctx.fillStyle='rgba(246,239,226,.26)'; ctx.fillRect(x,y,T,T); ctx.restore();
  const orilla={pradera:'rgba(122,168,74,.9)',hielo:'rgba(236,248,255,.95)',desierto:'rgba(240,214,150,.95)',cueva:'rgba(150,120,95,.9)',fabrica:'rgba(110,100,100,.9)',taller:'rgba(150,110,70,.9)'}[m]||theme.top;
  ctx.strokeStyle=orilla; ctx.lineWidth=8; ctx.beginPath(); ctx.moveTo(ax,ay+3); ctx.lineTo(bx,by+3); ctx.stroke();
  ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(ax,ay-1.5); ctx.lineTo(bx,by-1.5); ctx.stroke();
  ctx.restore();
  return true;
}
// borde de tinta y sombra en los costados y la parte de abajo que quedan al aire (así un muro se ve como bloque, no como papel tapiz)
function bordesBloque(x,y,c,r,solido){
  const L=!solido(c-1,r), R=!solido(c+1,r), D=!solido(c,r+1);
  if(!L&&!R&&!D) return;
  ctx.save();
  const sombra=(x0,y0,x1,y1)=>{const g=ctx.createLinearGradient(x0,y0,x1,y1); g.addColorStop(0,'rgba(59,38,24,.28)'); g.addColorStop(1,'rgba(59,38,24,0)'); ctx.fillStyle=g;};
  if(L){ sombra(x,0,x+8,0); ctx.fillRect(x,y,8,T); }
  if(R){ sombra(x+T,0,x+T-8,0); ctx.fillRect(x+T-8,y,8,T); }
  if(D){ sombra(0,y+T,0,y+T-8); ctx.fillRect(x,y+T-8,T,8); }
  ctx.strokeStyle='rgba(59,38,24,.85)'; ctx.lineWidth=2.5; ctx.lineCap='round'; ctx.beginPath();
  if(L){ ctx.moveTo(x+1,y); ctx.lineTo(x+1,y+T); }
  if(R){ ctx.moveTo(x+T-1,y); ctx.lineTo(x+T-1,y+T); }
  if(D){ ctx.moveTo(x,y+T-1); ctx.lineTo(x+T,y+T-1); }
  ctx.stroke(); ctx.restore();
}
