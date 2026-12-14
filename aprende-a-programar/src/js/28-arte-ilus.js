"use strict";
/* =========================================================
   ARTE ILUSTRADO (paquete 2 del profesor: acuarela «libro de aventuras»)
   Robots, slime, Rey Slime, estrella, meta, punto de control y pisos por mundo.
   Las imágenes vienen de ILUS (00-ilustraciones.js, WebP incrustados por build.py).
   Si falta una imagen o todavía no carga, cada dibujo usa el SVG de antes (11-dibujo.js).
   ARTE_ILUS.on=false vuelve todo a los SVG.
   ========================================================= */
const ARTE_ILUS={on:true, cache:{}};
// la imagen ya cargada (o null mientras carga o si no existe)
function imgIlus(n){
  if(!ARTE_ILUS.on||typeof ILUS==='undefined'||!ILUS[n]) return null;
  let im=ARTE_ILUS.cache[n];
  if(!im){ im=new Image(); im.src=ILUS[n]; ARTE_ILUS.cache[n]=im; }
  return sprReady(im)?im:null;
}
function dibIlus(n,x,y,w,h,flip){
  const im=imgIlus(n); if(!im) return false;
  if(flip){ctx.save();ctx.translate(x+w,y);ctx.scale(-1,1);ctx.drawImage(im,0,0,w,h);ctx.restore();} else ctx.drawImage(im,x,y,w,h);
  return true;
}

/* --- color del robot («🎨 Mi robot») ---
   El robot 1 está pintado en azul y el 2 en verde menta: se cambia el tono solo de esos píxeles
   (la cara, los ojos y los detalles naranjas no se tocan), una vez por color, y se guarda. */
const ROBOT_ILUS=[{n:'pj_robot1',tono:[165,240],base:'azul'},{n:'pj_robot2',tono:[75,195],base:'menta'}];
function hexHsl(hex){
  const v=parseInt(hex.slice(1),16), r=(v>>16&255)/255, g=(v>>8&255)/255, b=(v&255)/255;
  const mx=Math.max(r,g,b), mn=Math.min(r,g,b), l=(mx+mn)/2, d=mx-mn;
  if(!d) return [0,0,l];
  const s=d/(1-Math.abs(2*l-1)); let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;
  return [(h*60+360)%360,s,l];
}
function hslRgb(h,s,l){
  const c=(1-Math.abs(2*l-1))*s, x=c*(1-Math.abs((h/60)%2-1)), m=l-c/2;
  const [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return [(r+m)*255,(g+m)*255,(b+m)*255];
}
function robotIlusColor(k,pose,colorId){
  const R=ROBOT_ILUS[k], n=R.n+'_'+pose, im=imgIlus(n); if(!im) return null;
  const c=(colorId&&colorId!==R.base&&typeof COLORES_ROBOT!=='undefined')?COLORES_ROBOT.find(x=>x.id===colorId):null;
  if(!c) return im;
  const key=n+'|'+colorId; if(ARTE_ILUS.cache[key]) return ARTE_ILUS.cache[key];
  const cv=document.createElement('canvas'); cv.width=im.naturalWidth; cv.height=im.naturalHeight;
  const g=cv.getContext('2d'); g.drawImage(im,0,0);
  const d=g.getImageData(0,0,cv.width,cv.height), p=d.data, [th,ts,tl]=hexHsl(c.c);
  for(let i=0;i<p.length;i+=4){
    if(p[i+3]<8) continue;
    const [h,s,l]=hexHsl('#'+((1<<24)|(p[i]<<16)|(p[i+1]<<8)|p[i+2]).toString(16).slice(1));
    if(s<.12||l>.93||l<.12||h<R.tono[0]||h>R.tono[1]) continue;
    const [r,gg,b]=hslRgb(th,Math.min(.95,s*(.3+ts*1.7)),Math.max(.08,Math.min(.92,l-.1*ts+(tl-.55)*.6)));
    p[i]=r; p[i+1]=gg; p[i+2]=b;
  }
  g.putImageData(d,0,0); ARTE_ILUS.cache[key]=cv; return cv;
}
// pose del juego → una de las 4 del dibujo (caminar alterna con quieto para que dé pasos)
function poseIlus(pose,p){
  if(pose==='happy') return 'victoria';
  if(/^(jump|fall|doublejump|glide)$/.test(pose)) return 'saltar';
  if(/^(walk|run|dash)/.test(pose)) return Math.floor((p.walkT||0)/(pose.startsWith('walk')?7:5))%2?'idle':'caminar';
  return 'idle';
}
const RILUS=56;   // alto del dibujo del robot (el cuerpo mide 34 px; antenas y pies sobresalen)
// devuelve true si dibujó el robot ilustrado
function robotIlus(p,pose){
  if(!ARTE_ILUS.on) return false;
  const k=p.i===1?1:0, cid=typeof colorJugador==='function'?colorJugador(p.i).id:null;
  const im=robotIlusColor(k,poseIlus(pose,p),cid); if(!im) return false;
  const agach=pose==='crouch', hh=agach?RILUS*.62:RILUS, ww=RILUS*(agach?1.12:1);
  const x=p.x+p.w/2-ww/2, y=p.y+p.h-hh+2;
  ctx.fillStyle='rgba(59,38,24,.18)'; ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h,14,3.5,0,0,Math.PI*2); ctx.fill();   // sombra
  if(p.facing<0){ctx.save();ctx.translate(x+ww,y);ctx.scale(-1,1);ctx.drawImage(im,0,0,ww,hh);ctx.restore();} else ctx.drawImage(im,x,y,ww,hh);
  return true;
}
// vista de «🎨 Mi robot» con el robot ilustrado (null si no hay dibujo)
function lookVistaIlus(){
  const im=robotIlusColor(0,'idle',colorJugador(0).id); if(!im) return null;
  let url; try{ if(im instanceof HTMLCanvasElement) url=im.toDataURL(); else url=im.src; }catch(e){ return null; }
  return `<div class="look-vista ilus"><img src="${url}" alt=""></div>`;
}

/* --- enemigos y objetos --- */
function slimeIlus(e){
  if(!e.alive){ ctx.globalAlpha=e.deadT/24; const ok=dibIlus('ene_slime_deslizar',e.x+e.w/2-26,e.y+e.h-30,52,32); ctx.globalAlpha=1; return ok; }
  const sq=1+Math.sin(frame*0.2+e.x*0.05)*0.06, w=50/sq, h=42*sq;
  return dibIlus(e.vy<-1?'ene_slime_saltar':'ene_slime_idle',e.x+e.w/2-w/2,e.y+e.h-h+3,w,h,e.dir>0);
}
const estrellaIlus=(x,y)=>dibIlus('obj_estrella',x-20,y-20,40,40);
const metaIlus=(c,yPiso)=>dibIlus('obj_meta',c*T-6,yPiso-2*T-8,T+12,2*T+12);
// punto de control: la banderita con pieza de rompecabezas (gris hasta que se activa)
function checkIlus(x,y,ok){
  const im=imgIlus('obj_checkpoint'); if(!im) return false;
  ctx.save(); if(!ok){ctx.globalAlpha=.6; ctx.filter='grayscale(1)';} ctx.drawImage(im,x-T/2-6,y-2*T-8,T+12,2*T+12); ctx.restore();
  return true;
}
function bossIlus(B,S,bcx){
  if(B.kind!=='slime') return false;
  const sq=B.state==='jump'?1.06:1+Math.sin(frame*0.12)*0.03, w=S*1.05/sq, h=S*1.05*sq;
  return dibIlus('jefe_slime_rey',bcx-w/2,B.y+B.h-h+6,w,h,players[0]&&players[0].x>bcx);
}

/* --- pisos: piezas izquierda, centro y derecha de cada mundo ---
   Cada pieza mide 304×176 y se dibuja de 80 px de ancho (2 bloques). El borde de arriba del piso
   de la pieza (SUP, en píxeles de la pieza) queda justo en la línea donde camina el robot.
   Debajo de la superficie va el relleno del mundo (tierra, roca, hielo, ladrillo o madera). */
const PLAT={ESC:80/304, SUP:{pradera:[30,30,30],cueva:[16,14,16],hielo:[16,14,16],fabrica:[30,32,30],taller:[30,8,8]}};
const platMundo=()=>(typeof FONDO_DE!=='undefined')&&FONDO_DE[artW()];
const solidoPiso=(c,r)=>c<0||c>=GW||'#I<>'.includes(at(c,r));
function pisoIlus(x,y,c,r){
  const m=platMundo(); if(!m) return false;
  const arriba=at(c,r-1), sup=!'#I<>'.includes(arriba);
  const rel=imgIlus(`plat_${m}_relleno`); if(!rel) return false;
  if(!sup||solidoPiso(c,r+1)) ctx.drawImage(rel,(c&1)*40,(r&1)*40,40,40,x,y,T,T);
  if(!sup) return true;
  const izq=!solidoPiso(c-1,r), der=!solidoPiso(c+1,r);
  const pz=n=>imgIlus(`plat_${m}_${n}`), E=PLAT.ESC, S=PLAT.SUP[m];
  const A=pz('izq'), C=pz('centro'), D=pz('der'); if(!A||!C||!D) return false;
  // trozo de pieza: desde sx (px de pantalla dentro de los 80) con ancho w, puesto en dx
  const trozo=(im,k,sx,w,dx)=>ctx.drawImage(im,sx/E,0,w/E,176,dx,y-S[k]*E,w,176*E);
  if(izq&&der){ trozo(A,0,0,20,x); trozo(D,2,60,20,x+20); }
  else if(izq) trozo(A,0,0,40,x);
  else if(der) trozo(D,2,40,40,x);
  else trozo(C,1,(c&1)*40,40,x);
  return true;
}
