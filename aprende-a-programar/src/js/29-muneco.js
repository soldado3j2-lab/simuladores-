"use strict";
/* =========================================================
   MUÑECO POR PIEZAS (personajes de Robo Misiones)
   Todos los personajes tienen la misma plantilla: cabeza (3 caras), cuerpo, brazo y pierna.
   Las 15 poses se arman moviendo las piezas, así todos tienen la misma forma y los
   accesorios siempre calzan (los de cabeza y cara giran con la cabeza; cuello y espalda, con el cuerpo).
   Piezas en ILUS: pz_<personaje>_<cabeza|feliz|mareado|cuerpo|brazo|pierna> (tools/ilustraciones.py
   las corta de la hoja que se pide a Gemini). Medidas en «px de la hoja» (la hoja mide 1024 de alto).
   Si un personaje no tiene piezas, se usa el dibujo de antes (28-arte-ilus.js).
   ========================================================= */
const PIEZAS=['cabeza','feliz','mareado','cuerpo','brazo','pierna'];
// plantilla: tamaño de cada pieza en la hoja (el maniquí y la guía para Gemini usan lo mismo)
const PLANTILLA={cabeza:[300,280],cuerpo:[210,190],brazo:[80,170],pierna:[100,165],ojos:140};
const MUN={cache:{}, alto:600};   // alto: cabeza + cuerpo + piernas en px de la hoja

// --- piezas de un personaje (imagen o canvas), con su copia oscura para el brazo y la pierna de atrás ---
function piezaMun(id,pz,colorId,oscura){
  const key=id+'|'+pz+'|'+(colorId||'')+(oscura?'|o':''); if(MUN.cache[key]) return MUN.cache[key];
  let im;
  if(id==='maniqui') im=maniquiPieza(pz);
  else { const o=imgIlus('pz_'+id+'_'+pz); if(!o) return null;   // vienen a la mitad del tamaño de la hoja
    im=document.createElement('canvas'); im.width=o.naturalWidth*2; im.height=o.naturalHeight*2; im.getContext('2d').drawImage(o,0,0,im.width,im.height); }
  const pj=PJ_LISTA.find(x=>x.id===id);
  if(colorId&&pj&&pj.tinte&&colorId!==pj.tinte.base) im=tintarMun(im,pj.tinte.tono,colorId);
  if(oscura){ const cv=document.createElement('canvas'); cv.width=im.width||im.naturalWidth; cv.height=im.height||im.naturalHeight;
    const g=cv.getContext('2d'); g.filter='brightness(.78) saturate(.9)'; g.drawImage(im,0,0); im=cv; }
  MUN.cache[key]=im; return im;
}
const hayPiezas=id=>id==='maniqui'||PIEZAS.every(pz=>typeof ILUS!=='undefined'&&!!ILUS['pz_'+id+'_'+pz]);
// cambia el tono de los píxeles de un rango (el robot está pintado en azul)
function tintarMun(im,tono,colorId){
  const c=typeof COLORES_ROBOT!=='undefined'&&(COLORES_ROBOT.find(x=>x.id===colorId)||(colorId==='menta'&&COLOR_P2)); if(!c) return im;
  const cv=document.createElement('canvas'); cv.width=im.width||im.naturalWidth; cv.height=im.height||im.naturalHeight;
  const g=cv.getContext('2d'); g.drawImage(im,0,0);
  const d=g.getImageData(0,0,cv.width,cv.height), p=d.data, [th,ts,tl]=hexHsl(c.c);
  for(let i=0;i<p.length;i+=4){
    if(p[i+3]<8) continue;
    const [h,s,l]=hexHsl('#'+((1<<24)|(p[i]<<16)|(p[i+1]<<8)|p[i+2]).toString(16).slice(1));
    if(s<.12||l>.93||l<.12||h<tono[0]||h>tono[1]) continue;
    const [r,gg,b]=hslRgb(th,Math.min(.95,s*(.3+ts*1.7)),Math.max(.08,Math.min(.92,l-.1*ts+(tl-.55)*.6)));
    p[i]=r; p[i+1]=gg; p[i+2]=b;
  }
  g.putImageData(d,0,0); return cv;
}

// --- el maniquí (sin dibujo todavía: sirve de guía para Gemini y para probar las poses) ---
function maniquiPieza(pz){
  const [w,h]=PLANTILLA[pz==='feliz'||pz==='mareado'?'cabeza':pz], cv=document.createElement('canvas'); cv.width=w; cv.height=h;
  const g=cv.getContext('2d'), tinta='#3B2618'; g.lineWidth=7; g.strokeStyle=tinta; g.lineJoin='round'; g.lineCap='round';
  const caja=(x,y,ww,hh,r,col)=>{g.fillStyle=col; g.beginPath(); g.roundRect(x,y,ww,hh,r); g.fill(); g.stroke();};
  if(pz==='cuerpo') caja(12,6,w-24,h-12,40,'#c9b79c');
  else if(pz==='brazo'){ caja(w/2-26,4,52,h-50,26,'#bfae93'); g.fillStyle='#c9b79c'; g.beginPath(); g.arc(w/2,h-36,30,0,7); g.fill(); g.stroke(); }
  else if(pz==='pierna'){ caja(w/2-30-10,4,60,h-40,26,'#bfae93'); caja(w/2-40,h-52,w/2+34,46,22,'#9c8a70'); }
  else {
    caja(8,8,w-16,h-16,110,'#d8c8ad'); g.fillStyle=tinta; const oy=h-PLANTILLA.ojos;
    if(pz==='cabeza'){ for(const x of [w/2-55,w/2+55]){g.beginPath(); g.ellipse(x,oy,15,22,0,0,7); g.fill();} g.beginPath(); g.arc(w/2,oy+45,30,.2,Math.PI-.2); g.stroke(); }
    else if(pz==='feliz'){ for(const x of [w/2-55,w/2+55]){g.beginPath(); g.arc(x,oy+8,20,Math.PI+.3,-.3); g.stroke();} g.beginPath(); g.arc(w/2,oy+35,42,.1,Math.PI-.1); g.closePath(); g.fill(); }
    else { for(const x of [w/2-55,w/2+55]){g.beginPath(); for(let a=0;a<12;a+=.3) g.lineTo(x+Math.cos(a)*a*1.8,oy+Math.sin(a)*a*1.8); g.stroke();} g.beginPath(); g.moveTo(w/2-35,oy+55); for(let k=1;k<=6;k++) g.lineTo(w/2-35+k*12,oy+55+(k%2?-10:0)); g.stroke(); }
  }
  return cv;
}

/* --- personajes («🎨 Mi robot») ---
   abierto: desde el inicio. gana: misiones ganadas para desbloquearlo. tinte: el robot cambia de color con «Mi robot». */
const PJ_LISTA=[
  {id:'robot',n:'Robo',ico:'🤖',tinte:{tono:[165,240],base:'azul'}},
  {id:'exploradora',n:'Exploradora',ico:'🧭'},
  {id:'astronauta',n:'Astronauta',ico:'🚀'},
  {id:'ninja',n:'Ninja',ico:'🥷',gana:6},
  {id:'mago',n:'Aprendiz de mago',ico:'🪄',gana:12},
  {id:'pirata',n:'Pirata',ico:'🏴‍☠️',gana:18},
  {id:'chagra',n:'Chagra',ico:'🐎',gana:24},
];

/* --- poses: ángulos en grados (positivo = hacia adelante), lean = inclinación del cuerpo, bob = sube/baja --- */
function poseMun(pose,p,t){
  const s=Math.sin((p.walkT||0)*0.42), r={aF:6,aB:-6,lF:0,lB:0,lean:0,head:0,bob:0,cara:'cabeza',legY:1,giro:0,usada:'idle',luz:false};
  const respira=Math.sin(t*0.08)*4;
  if(pose==='hurt'){ Object.assign(r,{cara:'mareado',head:Math.sin(t*0.25)*12,lean:Math.sin(t*0.25)*5,aF:30,aB:-25,usada:'mareado'}); }
  else if(pose==='happy'){ const sal=Math.abs(Math.sin(t*0.15)); Object.assign(r,{cara:'feliz',aF:165,aB:150,lF:10,lB:-10,bob:-sal*30,usada:'victoria'}); }
  else if(pose==='crouch'){ Object.assign(r,{legY:.45,lF:35,lB:-35,aF:30,aB:20,head:4,lean:6,usada:'agachado'}); }
  else if(pose==='shield'){ Object.assign(r,{aF:85,aB:70,lF:12,lB:-12,usada:'escudo'}); }
  else if(pose==='punch'){ Object.assign(r,{aF:90,aB:85,lean:14,lF:20,lB:-28,usada:'empujar'}); }
  else if(pose==='glide'){ Object.assign(r,{aF:172,aB:165,lF:12,lB:-8,usada:'planear'}); }
  else if(pose==='doublejump'){ Object.assign(r,{aF:120,aB:-40,lF:70,lB:45,legY:.8,giro:-((t*22)%360),usada:'doble_salto'}); }
  else if(pose==='jump'){ Object.assign(r,{aF:150,aB:120,lF:35,lB:-18,usada:'saltar'}); }
  else if(pose==='fall'){ Object.assign(r,{aF:125,aB:105,lF:12,lB:-22,head:-4,usada:'caer'}); }
  else if(pose==='dash'){ Object.assign(r,{aF:80,aB:-50,lF:48,lB:-48,lean:24,usada:'embestida'}); }
  else if(pose==='carry'){ Object.assign(r,{aF:172,aB:168,lF:s*18,lB:-s*18,usada:'cargar'}); }
  else if(/^run/.test(pose)){ Object.assign(r,{aF:-40*s+15,aB:40*s+15,lF:42*s,lB:-42*s,lean:10,bob:-Math.abs(s)*14,usada:'caminar'}); }
  else if(/^walk/.test(pose)){ Object.assign(r,{aF:-26*s,aB:26*s,lF:26*s,lB:-26*s,bob:-Math.abs(s)*9,usada:'caminar'}); }
  else { r.bob=respira; if(p.lamp){ r.aF=88; r.luz=true; r.usada='linterna'; } }
  return r;
}

// accesorios (paquete 3): se dibujaron sobre el robot de antes; se ubican por su punto de apoyo
// (cabeza: arriba de la cabeza; cara: los ojos; cuello y espalda: el cuello). K = px de la hoja por cada «R» del dibujo viejo.
const MUN_ACC={K:500, cabeza:[.49,.18], cara:[.49,.37], cuello:[.48,.55], espalda:[.48,.55]};
function accMun(g,lugares,ancla){
  if(typeof look!=='function') return;
  const L=look();
  for(const k of lugares){
    const a=typeof ACCESORIOS!=='undefined'&&ACCESORIOS.find(x=>x.id===L.acc[k]); if(!a) continue;
    const im=imgIlus('acc_'+a.id); if(!im) continue;
    const [ox,oy]=MUN_ACC[k], K=MUN_ACC.K, tam=256/224*K, x0=(-16/224-ox)*K, y0=(-16/224-oy)*K;
    g.drawImage(im,ancla[0]+x0,ancla[1]+y0,tam,tam);
  }
}

// dibuja el muñeco con los pies en (x,y); alto en px de pantalla; devuelve false si faltan piezas
function dibujaMuneco(g,id,pose,p,x,y,alto,colorId,t){
  if(!PIEZAS.every(pz=>piezaMun(id,pz,colorId))) return false;
  const P=poseMun(pose,p,t), pz=n=>piezaMun(id,n,colorId), pzO=n=>piezaMun(id,n,colorId,true);
  const W=im=>im.width||im.naturalWidth, Hh=im=>im.height||im.naturalHeight;
  const pierna=pz('pierna'), cuerpo=pz('cuerpo'), brazo=pz('brazo'), cab=pz(P.cara);
  const legH=Hh(pierna)*P.legY, cad=-(legH-14), torTop=cad+18-Hh(cuerpo), hombro=torTop+32, cuello=torTop+16;
  const deg=Math.PI/180;
  g.save(); g.translate(x,y); g.scale(alto/MUN.alto,alto/MUN.alto); if(p.facing<0) g.scale(-1,1);
  g.translate(0,P.bob);
  if(P.giro){ g.translate(0,-MUN.alto/2); g.rotate(P.giro*deg); g.translate(0,MUN.alto/2); }
  const extremidad=(im,px,py,ang,sy)=>{ g.save(); g.translate(px,py); g.rotate(-ang*deg); g.scale(1,sy||1); g.drawImage(im,-W(im)/2,-8,W(im),Hh(im)); g.restore(); };
  // la pierna y el brazo de atrás (más oscuros)
  extremidad(pzO('pierna'),-22,cad,P.lB,P.legY);
  g.save(); g.translate(0,cad); g.rotate(P.lean*deg); g.translate(0,-cad);
  extremidad(pzO('brazo'),-14,hombro,P.aB);
  accMun(g,['espalda'],[0,cuello]);
  g.restore();
  extremidad(pierna,22,cad,P.lF,P.legY);
  g.save(); g.translate(0,cad); g.rotate(P.lean*deg); g.translate(0,-cad);
  g.drawImage(cuerpo,-W(cuerpo)/2,torTop,W(cuerpo),Hh(cuerpo));
  accMun(g,['cuello'],[0,cuello]);
  g.save(); g.translate(0,cuello); g.rotate(P.head*deg);
  g.drawImage(cab,-W(cab)/2,-Hh(cab)+14,W(cab),Hh(cab));
  accMun(g,['cabeza'],[0,14-PLANTILLA.cabeza[1]]);   // arriba de la cabeza
  accMun(g,['cara'],[0,14-PLANTILLA.ojos]);          // línea de los ojos
  g.restore();
  // brazo de adelante (con la linterna si la lleva)
  extremidad(brazo,14,hombro,P.aF);
  if(P.luz){ g.save(); g.translate(14,hombro); g.rotate(-P.aF*deg); g.fillStyle='#ffd60a'; g.strokeStyle='#3B2618'; g.lineWidth=6;
    g.beginPath(); g.roundRect(-22,Hh(brazo)-30,44,34,8); g.fill(); g.stroke(); g.restore(); }
  g.restore();
  g.restore();
  return P.usada;
}

// personaje de cada jugador: el 1 usa el del grupo; el 2 es el robot (verde menta)
function munecoDe(i){ const id=i===1?'robot':(typeof look==='function'?look().pj:'robot'); return hayPiezas(id)?id:null; }
// desde robotIlus (28-arte-ilus.js): dibuja al jugador con piezas si su personaje las tiene
function munecoJugador(p,pose){
  const id=munecoDe(p.i); if(!id) return false;
  const cid=typeof colorJugador==='function'?colorJugador(p.i).id:null;
  ctx.fillStyle='rgba(59,38,24,.18)'; ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h,14,3.5,0,0,Math.PI*2); ctx.fill();
  const r=dibujaMuneco(ctx,id,pose,p,p.x+p.w/2,p.y+p.h+2,RILUS,cid,frame);
  return r?(r==='planear'?'muneco':r):false;   // 'planear' lo devuelve robotIlus solo cuando el dibujo trae paracaídas
}
// vista de «🎨 Mi robot» con piezas (null si el personaje no tiene)
function munecoVista(){
  const id=munecoDe(0); if(!id) return null;
  const cv=document.createElement('canvas'); cv.width=240; cv.height=260; const g=cv.getContext('2d');
  if(!dibujaMuneco(g,id,'idle',{facing:1,walkT:0},120,250,236,colorJugador(0).id,0)) return null;
  let url; try{ url=cv.toDataURL(); }catch(e){ return null; }
  return `<div class="look-vista ilus"><img src="${url}" alt=""></div>`;
}
