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
// pose del juego → dibujo (paquete 3: una imagen por pose; si falta, la del paquete 2 más parecida)
const POSE_ILUS={hurt:'mareado',happy:'victoria',crouch:'agachado',shield:'escudo',glide:'planear',doublejump:'doble_salto',
  jump:'saltar',fall:'caer',dash:'embestida',punch:'empujar',carry:'cargar'};
function posesIlus(pose,p){
  const paso=Math.floor((p.walkT||0)/(pose.startsWith('walk')?7:5))%2;
  const viejo=pose==='happy'?'victoria':/^(jump|fall|doublejump|glide)$/.test(pose)?'saltar':/^(walk|run|dash)/.test(pose)?(paso?'idle':'caminar'):'idle';
  const nuevo=POSE_ILUS[pose]||(/^(walk|run)/.test(pose)?(paso?'caminar2':'caminar'):p.lamp?'linterna':'idle');
  return [nuevo,viejo,'idle'];
}
const RILUS=56;   // alto del dibujo del robot (el cuerpo mide 34 px; antenas y pies sobresalen)
// dibuja el robot ilustrado (con sus accesorios) y devuelve el nombre de la pose usada, o false
function robotIlus(p,pose){
  if(!ARTE_ILUS.on) return false;
  if(typeof munecoJugador==='function'){ const m=munecoJugador(p,pose); if(m) return m; }   // personaje por piezas (29-muneco.js)
  const k=p.i===1?1:0, cid=typeof colorJugador==='function'?colorJugador(p.i).id:null;
  let im=null, usada=null;
  for(const q of posesIlus(pose,p)){ im=robotIlusColor(k,q,cid); if(im){usada=q; break;} }
  if(!im) return false;
  // sin dibujo de agachado (solo paquete 2) se aplasta el de pie
  const agach=pose==='crouch'&&usada!=='agachado', hh=agach?RILUS*.62:RILUS, ww=RILUS*(agach?1.12:1);
  const x=p.x+p.w/2-ww/2, y=p.y+p.h-hh+2;
  ctx.fillStyle='rgba(59,38,24,.18)'; ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h,14,3.5,0,0,Math.PI*2); ctx.fill();   // sombra
  if(!agach) accesoriosIlus(p,usada,x,y,RILUS,'atras');
  if(p.facing<0){ctx.save();ctx.translate(x+ww,y);ctx.scale(-1,1);ctx.drawImage(im,0,0,ww,hh);ctx.restore();} else ctx.drawImage(im,x,y,ww,hh);
  if(!agach) accesoriosIlus(p,usada,x,y,RILUS,'delante');
  return usada;
}
// vista de «🎨 Mi robot» con el robot ilustrado (null si no hay dibujo)
function lookVistaIlus(){
  const mv=typeof munecoVista==='function'&&munecoVista(); if(mv) return mv;
  const im=robotIlusColor(0,'idle',colorJugador(0).id); if(!im) return null;
  let url; try{ if(im instanceof HTMLCanvasElement) url=im.toDataURL(); else url=im.src; }catch(e){ return null; }
  const acc=cual=>(typeof accesoriosPuestosIlus==='function'?accesoriosPuestosIlus(cual):[]).map(n=>`<img class="acc" src="${ILUS[n]}" alt="">`).join('');
  return `<div class="look-vista ilus">${acc('atras')}<img src="${url}" alt="">${acc('delante')}</div>`;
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

/* =========================================================
   PAQUETE 3: poses del robot, jefes, NPC del Taller, peligros, efectos y adornos.
   spr(nombre) (11-dibujo.js) pregunta aquí primero: si el SVG tiene dibujo en acuarela
   y ya cargó, devuelve ese. Cada imagen puede traer:
     _r   recorte [x,y,ancho,alto] de la imagen que se usa
     _h   parte de alto de la caja que ocupa (arriba); con _rel, el resto lo cubre el relleno del mundo
     _inv true si el dibujo mira al otro lado que el SVG (los jefes miran a la izquierda)
   ========================================================= */
const SUST_ILUS={
  spikes:'pel_pinchos', lava_1:'pel_lava_1', lava_2:'pel_lava_2', water_1:'pel_agua_1', water_2:'pel_agua_2',
  ice_floor:'pel_hielo_resbaloso', conveyor_right_1:'pel_cinta_1', conveyor_right_2:'pel_cinta_2',
  laser_emitter:'pel_laser_emisor', low_ceiling:'pel_techo_bajo', pillar_top:'pel_pilar_arriba', pillar_mid:'pel_pilar_medio',
  icicle:'pel_estalactita', crystal:'pel_cristal', minecart:'pel_vagoneta',
  fx_dust:'fxi_polvo', fx_spark:'fxi_chispa', fx_sparkle:'fxi_brillo', fx_confetti:'fxi_confeti', fx_splash:'fxi_salpicadura',
  fx_shield_bubble:'fxi_escudo', fx_note:'fxi_nota',
  npc_idle:'tal_npc_idle', npc_walk_1:'tal_npc_caminar', npc_walk_2:'tal_npc_caminar2', npc_jump:'tal_npc_saltar',
  npc_shoot:'tal_npc_disparar', npc_off:'tal_npc_apagado', orb_npc_1:'tal_orbe', orb_npc_2:'tal_orbe',
  // parte C: objetos
  box:'obj_caja', breakable_wall:'obj_pared_rompible', door_closed:'obj_puerta_cerrada', door_open:'obj_puerta_abierta', talk_door:'obj_puerta_parlante',
  door_tall:'obj_puerta_cerrada', key:'obj_llave', boulder:'obj_roca', rock:'obj_roca', heart_full:'obj_corazon_lleno', heart_empty:'obj_corazon_vacio',
  sign_boulder:'obj_cartel_roca', sign_dark:'obj_cartel_oscuro', sign_laser:'obj_cartel_laser', sign_magnet:'obj_cartel_iman',
  station_block:'obj_estacion_bloque', station_idea:'obj_estacion_idea',
  gate_red:'obj_reja_roja', gate_blue:'obj_reja_azul', gate_green:'obj_reja_verde',
  trapdoor_red:'obj_trampilla_roja', trapdoor_blue:'obj_trampilla_azul', trapdoor_green:'obj_trampilla_verde',
  button_red_up:'obj_boton_rojo_arriba', button_red_down:'obj_boton_rojo_abajo', button_blue_up:'obj_boton_azul_arriba', button_blue_down:'obj_boton_azul_abajo',
  button_green_up:'obj_boton_verde_arriba', button_green_down:'obj_boton_verde_abajo', button_up:'obj_boton_rojo_arriba', button_down:'obj_boton_rojo_abajo'
};
const TRAMP={_r:[33,0,62,42],_h:.5};
const SUST_EXTRA={pel_cinta_1:{_r:[6,0,82,54],_h:.66,_rel:true}, pel_cinta_2:{_r:[6,0,82,54],_h:.66,_rel:true}, obj_trampilla_roja:TRAMP, obj_trampilla_azul:TRAMP, obj_trampilla_verde:TRAMP, pel_vagoneta:{_r:[0,20,96,76]}};
const JEFE_ILUS={bat:'murcielago',yeti:'yeti',mecha:'mecha',bigbot:'robot_pruebas'}, EST_JEFE={idle:'idle',attack:'ataque',dizzy:'mareado'};
function nombreIlus(name){
  if(SUST_ILUS[name]) return SUST_ILUS[name];
  let m=/^deco_([a-z]+)_(\d+)$/.exec(name); if(m&&FONDO_DE[m[1]]) return `ado_${FONDO_DE[m[1]]}_${m[2]}`;
  m=/^boss_([a-z]+)_(idle|attack|dizzy)$/.exec(name); if(m&&JEFE_ILUS[m[1]]) return `jefe_${JEFE_ILUS[m[1]]}_${EST_JEFE[m[2]]}`;
  return null;
}
const hayIlus=name=>{const n=nombreIlus(name); return ARTE_ILUS.on&&typeof ILUS!=='undefined'&&!!n&&!!ILUS[n];};
function sustIlus(name){
  const n=nombreIlus(name); if(!n) return null;
  const im=imgIlus(n); if(!im) return null;
  if(!im._ilus){ im._ilus=n; Object.assign(im,SUST_EXTRA[n]||{}); if(n.startsWith('jefe_')) im._inv=true; }
  return im;
}
// cuántos adornos en acuarela tiene el mundo (0 si no hay)
function adornosIlus(w){ const m=FONDO_DE[w]; if(!m||!ARTE_ILUS.on||typeof ILUS==='undefined') return 0; let n=0; while(ILUS[`ado_${m}_${n+1}`]) n++; return n; }
// la parte de la cinta que no cubre el dibujo: relleno de la fábrica
function rellenoBajo(x,y,w,h){ const m=platMundo(), rel=m&&imgIlus(`plat_${m}_relleno`); if(rel) ctx.drawImage(rel,0,0,40,40*h/w,x,y,w,h); }
// Murciélago Gigante: el dibujo es ancho (alas abiertas), centrado en el cuerpo
function murcielagoIlus(B,bs,bcx){
  const im=spr(bs); if(!im||!im._ilus) return false;
  const S=150, cy=B.y+B.h/2;
  const flip=!(players[0]&&players[0].x<bcx);   // mira hacia el robot (el dibujo mira a la izquierda)
  if(flip){ctx.save();ctx.translate(bcx+S/2,cy-S*.66);ctx.scale(-1,1);ctx.drawImage(im,0,0,S,S);ctx.restore();} else ctx.drawImage(im,bcx-S/2,cy-S*.66,S,S);
  return true;
}

/* --- accesorios de «🎨 Mi robot» sobre el robot ilustrado ---
   Los accesorios se pintaron sobre el robot quieto (lienzo 256, robot recortado 16..240).
   En cada pose la cabeza se mueve y cambia de tamaño: ACC_POSE dice dónde queda la cabeza
   respecto a la del robot quieto [dx, dy, escala] en fracciones del dibujo. */
const ACC_POSE={
  robot1:{idle:[0,0,1],caminar:[.023,.014,.96],caminar2:[.062,.073,.88],saltar:[.031,-.027,.92],caer:[.014,.025,.84],doble_salto:[.217,.017,.84],victoria:[-.117,-.008,1],agachado:[.29,.4,.53],escudo:[.022,.064,.84],planear:[.247,.344,.6],embestida:[.272,.1,.76],empujar:[.061,.086,.8],cargar:[.085,-.014,.84],linterna:[.085,.048,.84],mareado:[-.001,.009,.84]},
  robot2:{idle:[0,0,1],caminar:[0,-.008,1],caminar2:[.046,.059,.92],saltar:[-.008,-.031,1],caer:[-.017,-.005,.88],doble_salto:[.27,.05,.75],victoria:[-.117,-.016,1],agachado:[.25,.4,.53],escudo:[-.009,.058,.88],planear:[.2,.306,.64],embestida:[.202,.081,.88],empujar:[.022,.066,.88],cargar:[.031,-.027,.92],linterna:[.062,.073,.88],mareado:[-.016,.012,.92]}
};
// dibuja los accesorios de un lugar ('atras' = espalda; 'delante' = el resto) sobre el robot ya dibujado en x,y,R
function accesoriosIlus(p,pose,x,y,R,cual){
  if(typeof accesoriosPuestosIlus!=='function') return;
  const t=ACC_POSE[p.i===1?'robot2':'robot1'], a=t[pose]||t.idle, s=a[2];
  const tam=s*R*256/224, ax=a[0]*R-s*R*16/224, ay=a[1]*R-s*R*16/224;
  for(const n of accesoriosPuestosIlus(cual)){
    const im=imgIlus(n); if(!im) continue;
    if(p.facing<0){ctx.save();ctx.translate(x+R,y);ctx.scale(-1,1);ctx.drawImage(im,ax,ay,tam,tam);ctx.restore();}
    else ctx.drawImage(im,x+ax,y+ay,tam,tam);
  }
}
