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
  if(!im){ im=imgEpoca(new Image()); im.src=ILUS[n]; ARTE_ILUS.cache[n]=im; }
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
const ROBOT_ILUS=[{n:'pj_robot1',tono:[165,240],base:'azul'}];   // el jugador 2 es el mismo robot pintado de verde menta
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
  const c=(colorId&&colorId!==R.base&&typeof COLORES_ROBOT!=='undefined')?(COLORES_ROBOT.find(x=>x.id===colorId)||(colorId==='menta'&&typeof COLOR_P2!=='undefined'?COLOR_P2:null)):null;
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
const POSE_ACCION={throw:'lanzar',climb:'trepar',rope:'cuerda'};   // encargo 19
function posesIlus(pose,p){
  if(POSE_ACCION[pose]) return [POSE_ACCION[pose],...posesIlus(p._poseBase||'idle_1',p)];
  const paso=Math.floor((p.walkT||0)/(pose.startsWith('walk')?7:5))%2;
  const viejo=pose==='happy'?'victoria':/^(jump|fall|doublejump|glide)$/.test(pose)?'saltar':/^(walk|run|dash)/.test(pose)?(paso?'idle':'caminar'):'idle';
  const nuevo=POSE_ILUS[pose]||(/^(walk|run)/.test(pose)?(paso?'caminar2':'caminar'):p.lamp?'linterna':'idle');
  return [nuevo,viejo,'idle'];
}
const RILUS=56;   // alto del dibujo del robot (el cuerpo mide 34 px; antenas y pies sobresalen)
/* personaje elegido en «🎨 Mi robot» (encargo 10: 15 poses cada uno, pj_<id>_<pose>). Lo usa el jugador 1;
   el 2 sigue siendo el robot verde menta. Los personajes no llevan accesorios (los del robot van sobre su cabeza) */
function pjElegido(p){
  if(!p||typeof look!=='function'||typeof ILUS==='undefined') return null;
  let id; try{ const L=!p.i?look():typeof lookDe==='function'?lookDe(p.i):null; id=L&&L.pj; }catch(e){ return null; }   // jugador 2: el avatar del compañero elegido (36-avatar.js)
  return id&&id!=='robot'&&ILUS['pj_'+id+'_idle']?'pj_'+id:null;
}
// dibuja el robot ilustrado (con sus accesorios) y devuelve el nombre de la pose usada, o false
function robotIlus(p,pose){
  if(!ARTE_ILUS.on) return false;
  const k=0, cid=typeof colorJugador==='function'?colorJugador(p.i).id:null, pj=pjElegido(p);
  let im=null, usada=null;
  for(const q of posesIlus(pose,p)){ im=pj?imgIlus(pj+'_'+q):robotIlusColor(k,q,cid); if(im){usada=q; break;} }
  if(!im) return false;
  // sin dibujo de agachado (solo paquete 2) se aplasta el de pie
  const agach=pose==='crouch'&&usada!=='agachado', hh=agach?RILUS*.62:RILUS, ww=RILUS*(agach?1.12:1);
  const x=p.x+p.w/2-ww/2, y=p.y+p.h-hh+2;
  ctx.fillStyle='rgba(59,38,24,.18)'; ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h,14,3.5,0,0,Math.PI*2); ctx.fill();   // sombra
  ctx.save(); if(typeof movJugador==='function'){ movJugador(p,pose,p.x+p.w/2,p.y+p.h); movEstela(p,pose,im,x,y,ww,hh); }   // movimiento vivo (42-movimiento.js)
  if(!agach&&!pj) accesoriosIlus(p,usada,x,y,RILUS,'atras');
  if(p.facing<0){ctx.save();ctx.translate(x+ww,y);ctx.scale(-1,1);ctx.drawImage(im,0,0,ww,hh);ctx.restore();} else ctx.drawImage(im,x,y,ww,hh);
  if(!agach&&!pj) accesoriosIlus(p,usada,x,y,RILUS,'delante');
  ctx.restore();
  return usada;
}
// vista de «🎨 Mi robot» con el robot ilustrado (null si no hay dibujo)
function lookVistaIlus(){
  const pj=pjElegido({i:0});
  if(pj) return `<div class="look-vista ilus"><img src="${ILUS[pj+'_idle']}" alt=""></div>`;
  const im=robotIlusColor(0,'idle',colorJugador(0).id); if(!im) return null;
  let url; try{ if(im instanceof HTMLCanvasElement) url=im.toDataURL(); else url=im.src; }catch(e){ return null; }
  const acc=cual=>(typeof accesoriosPuestosIlus==='function'?accesoriosPuestosIlus(cual):[]).map(n=>`<img class="acc" src="${ILUS[n]}" alt="">`).join('');
  return `<div class="look-vista ilus">${acc('atras')}<img src="${url}" alt="">${acc('delante')}</div>`;
}

/* --- enemigos y objetos --- */
function slimeIlus(e){
  if(!e.alive){ ctx.globalAlpha=e.deadT/24; const ok=dibIlus('ene_slime_deslizar',e.x+e.w/2-26,e.y+e.h-30,52,32); ctx.globalAlpha=1; return ok; }
  const sq=1+Math.sin(frame*0.2+e.x*0.05)*0.06, w=50/sq, h=42*sq;
  ctx.save(); if(typeof movEnemigo==='function') movEnemigo(e,e.x+e.w/2,e.y+e.h,false);
  try{ return dibIlus(e.vy<-1?'ene_slime_saltar':'ene_slime_idle',e.x+e.w/2-w/2,e.y+e.h-h+3,w,h,e.dir<0); } finally { ctx.restore(); }   // el dibujo mira a la derecha
}
const estrellaIlus=(x,y)=>dibIlus('obj_estrella',x-20,y-20,40,40);
const metaIlus=(c,yPiso)=>dibIlus('obj_meta',c*T-6,yPiso-2*T-8,T+12,2*T+12);
// punto de control: la banderita con pieza de rompecabezas (gris hasta que se activa)
function checkIlus(x,y,ok){
  const im=imgIlus('obj_checkpoint'); if(!im) return false;
  ctx.drawImage(ok?im:checkGris(im),x-T/2-6,y-2*T-8,T+12,2*T+12);
  return true;
}
// el punto de control apagado (gris y transparente) se pinta una vez: el filtro en cada cuadro daba lag
function checkGris(im){
  if(im._gris) return im._gris;
  try{ const c=document.createElement('canvas'); c.width=2*(T+12); c.height=2*(2*T+12); const g=c.getContext('2d');
    g.globalAlpha=.6; g.filter='grayscale(1)'; g.drawImage(im,0,0,c.width,c.height);
    if(g.filter!=='grayscale(1)'){ const d=g.getImageData(0,0,c.width,c.height),p=d.data; for(let i=0;i<p.length;i+=4){const v=p[i]*.3+p[i+1]*.59+p[i+2]*.11; p[i]=p[i+1]=p[i+2]=v;} g.putImageData(d,0,0); }
    im._gris=c; }catch(e){ im._gris=im; }
  return im._gris;
}
function bossIlus(B,S,bcx){
  if(B.kind!=='slime') return false;
  const sq=/jump|sube/.test(B.state)?1.06:1+Math.sin(frame*0.12)*0.03, w=S*1.05/sq, h=S*1.05*sq;
  const nv=poseNuevaJefe(B,'slime_rey');
  const n=nv?'jefe_slime_rey_'+nv:/jump|sube/.test(B.state)&&listoIl('jefe_slime_rey_salto')?'jefe_slime_rey_salto':B.state==='dizzy'&&listoIl('jefe_slime_rey_mareado')?'jefe_slime_rey_mareado':'jefe_slime_rey';
  return dibIlus(n,bcx-w/2,B.y+B.h-h+6,w,h,players[0]&&players[0].x>bcx);
}

/* --- encargo 17: pasos y aleteo ---
   Los que caminan o vuelan tenían un solo dibujo y se deslizaban. Si llegan sus dibujos de pasos
   (`…_caminar` y `…_caminar2`, `…_camina2`, `…_vuela2`, `…_aleteo`), se alternan mientras se mueven.
   Si no llegaron, se ve todo como antes. */
const hayIl=n=>ARTE_ILUS.on&&typeof ILUS!=='undefined'&&!!ILUS[n];
// listo = existe Y ya cargó (imgIlus lo empieza a cargar); si no, se sigue con el dibujo de siempre, sin parpadeo
const listoIl=n=>!!imgIlus(n);
// ¿se movió desde el cuadro anterior? (se llama una vez por cuadro al dibujar)
function seMueve(o){ const m=o._px!=null&&Math.abs(o.x-o._px)>0.25; o._px=o.x; return m; }
// alterna a y b cada `cada` cuadros (b solo si existe)
const alterna=(a,b,cada,f=frame)=>listoIl(b)&&Math.floor(f/cada)%2?b:a;
/* encargo 19: acciones. Yeti: toma la bola (lanza) y la suelta (lanza2); Mecha: abre la escotilla al soltar
   una bomba (bombas); Robot de pruebas: brazo adelante al disparar (dispara) y salto. B.tiroLt = cuadro del último tiro */
function accionJefe(B,k){
  const L=s=>listoIl(`jefe_${k}_${EST_JEFE[s]}`)?s:null, suelta=B.tiroLt!=null&&lt-B.tiroLt<12;
  if(B.kind==='yeti'&&B.state==='throw'){ if(suelta) return L('throw2'); if(B.throws>0&&B.t%30>=3) return L('throw1'); }
  if(B.kind==='mecha'&&(B.state==='bombs'||B.state==='azul')&&B.tiroLt!=null&&lt-B.tiroLt<18) return L('bombs');
  if(B.kind==='bigbot'&&B.state==='shoot') return L('shoot');
  if(B.kind==='bigbot'&&B.state==='jump'&&!B.onGround) return L('jumpup');
  return null;
}
/* encargo 22: «prepara» (aviso justo antes del ataque) y «golpe» (acaba de recibir un golpe).
   Solo si el dibujo ya llegó y cargó; si no, null y se ve como antes. k = nombre del jefe en los dibujos */
function poseNuevaJefe(B,k){
  if(!B||B.state==='dead') return null;
  const ok=n=>listoIl(`jefe_${k}_${n}`)?n:null, t=B.t||0, f=B.hp<=2;
  if((B.inv||0)>12) return ok('golpe');
  let prep=false;
  if(B.kind==='slime') prep=B.state==='idle'&&t>(f?35:55)-20;
  else if(B.kind==='yeti'||B.kind==='escarabajo') prep=B.state==='prep'||B.state==='ruge';
  else if(B.kind==='murcielago') prep=B.state==='warn'||B.state==='grito';
  else if(B.kind==='mecha') prep=B.state==='amarillo';
  else if(B.kind==='bigbot') prep=(B.state==='walk'&&t>(f?60:85)-16)||(B.state==='shoot'&&!(B.shots>0)&&t>(f?115:100)-18);   // ya disparó todo: se agacha para el gran salto
  else if(B.kind==='arcade') prep=B.state==='walk'&&t>(B.hp<=2?50:70)-18;
  else if(B.kind==='tormenta') prep=B.state==='carga';
  return prep?ok('prepara'):null;
}
function bossPaso(B,n){
  const base=n.replace(/_(idle|attack|dizzy)$/,''), k=JEFE_ILUS[base.slice(5)]; if(!k) return n;
  const nv=poseNuevaJefe(B,k); if(nv==='golpe') return base+'_hurt';
  if(nv&&B.state==='shoot') return base+'_prep';   // al final de los disparos, «prepara» le gana a «dispara»
  const mov=seMueve(B), act=accionJefe(B,k); if(act) return base+'_'+act;
  if(nv) return base+'_prep';
  if(!n.endsWith('_idle')&&!(B.kind==='yeti'&&B.state==='charge')) return n;
  if(B.kind==='yeti'&&B.state==='charge') return listoIl('jefe_yeti_embiste')?base+'_run':n;
  if(B.state==='walk'&&mov&&listoIl(`jefe_${k}_caminar`)&&listoIl(`jefe_${k}_caminar2`)) return base+(Math.floor(frame/9)%2?'_walk2':'_walk1');
  if(B.kind==='murcielago'&&listoIl('jefe_murcielago_aleteo')&&Math.floor(frame/7)%2) return base+'_flap';
  return n;
}
// jefes de JEFES_EXTRA (Escarabajo, Arcade): el nombre del dibujo al caminar
function pasoJefeExtra(B,k,n){
  const mov=seMueve(B);
  if(n!=='idle'||B.state!=='walk'||!mov||!listoIl(`jefe_${k}_caminar`)||!listoIl(`jefe_${k}_caminar2`)) return n;
  return Math.floor(frame/9)%2?'caminar2':'caminar';
}
// proyectiles de los jefes: bola de nieve (Yeti), bola de arena (Escarabajo), bomba (Mecha)
const PRO_ILUS={snow:'pro_nieve',arena:'pro_arena',bomb:'pro_bomba'};
function proIlus(s){
  const n=PRO_ILUS[s.kind], im=n&&imgIlus(n); if(!im) return false;
  const D=s.r*2.8; ctx.save(); ctx.translate(s.x,s.y); if(s.kind!=='bomb') ctx.rotate(frame*0.15*(s.vx<0?-1:1));
  ctx.drawImage(im,-D/2,-D/2,D,D); ctx.restore(); return true;
}

/* --- pisos: piezas izquierda, centro y derecha de cada mundo ---
   Cada pieza mide 304×176 y se dibuja de 80 px de ancho (2 bloques). El borde de arriba del piso
   de la pieza (SUP, en píxeles de la pieza) queda justo en la línea donde camina el robot.
   Debajo de la superficie va el relleno del mundo (tierra, roca, hielo, ladrillo o madera). */
const PLAT={ESC:80/304, SUP:{pradera:[30,30,30],cueva:[16,14,16],hielo:[16,14,16],fabrica:[30,32,30],taller:[30,8,8],desierto:[10,8,10],neon:[6,4,6],cielo:[34,36,34]}};
PLAT.CORTE={pradera:150,cueva:148,hielo:140,desierto:172,cielo:150};   // fila de la pieza donde termina su tierra
const _fundidas=new Map();
function piezaFundida(im,corte){   // la pieza con sus últimos 22 px que se desvanecen (cache)
  let f=_fundidas.get(im); if(f) return f;
  f=document.createElement('canvas'); f.width=im.width; f.height=corte; const g=f.getContext('2d');
  g.drawImage(im,0,0); g.globalCompositeOperation='destination-out';
  const gr=g.createLinearGradient(0,corte-22,0,corte); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,1)');
  g.fillStyle=gr; g.fillRect(0,corte-22,im.width,22); _fundidas.set(im,f); return f;
}
// qué cuadrito del relleno va en la casilla (c,r): 80 px por casilla en los nuevos, 40 en los viejos
function rellenoCelda(rel,c,r){ const cs=rel.width>=160?80:40, n=Math.max(1,Math.round(rel.width/cs)), md=(a)=>((a%n)+n)%n; return {cs,sx:md(c)*cs,sy:md(r)*cs}; }
const ORILLA_U=12, _orillas=new Map();
function celdaOrilla(m,im,S,sx,w,rx,ry,cs,rel,corte){
  if(!im._oid) im._oid=++_orillas.n||(_orillas.n=1); const key=`${im._oid}|${m}|${S}|${sx}|${w}|${rx}|${ry}`; let cv=_orillas.get(key); if(cv) return cv;
  const E=PLAT.ESC, Z=2, W=w*Z, H=(T+ORILLA_U)*Z, top=(ORILLA_U-S*E)*Z;
  cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d');
  // 1) máscara: una vez que la pieza empieza en una columna, todo lo de abajo es piso
  g.drawImage(im,sx/E,0,w/E,176,0,top,W,176*E*Z);
  const d=g.getImageData(0,0,W,H), a=d.data;
  for(let x=0;x<W;x++){ let mx=0; for(let y=0;y<H;y++){ const i=(y*W+x)*4+3; mx=Math.max(mx,a[i]); a[i]=mx; } }
  const mk=document.createElement('canvas'); mk.width=W; mk.height=H; mk.getContext('2d').putImageData(d,0,0);
  // 2) relleno recortado con la máscara
  g.clearRect(0,0,W,H); const U=ORILLA_U*Z;
  g.drawImage(rel,rx,ry,w*cs/T,cs,0,U,W,T*Z);
  g.globalCompositeOperation='destination-in'; g.drawImage(mk,0,0); g.globalCompositeOperation='source-over';
  // 3) la pieza encima, con su parte de abajo que se desvanece
  g.drawImage(piezaFundida(im,corte),sx/E,0,w/E,corte,0,top,W,corte*E*Z);
  _orillas.set(key,cv); return cv;
}
const platMundo=()=>(typeof FONDO_DE!=='undefined')&&FONDO_DE[artW()];
const solidoPiso=(c,r)=>c<0||c>=GW||'#I<>/\\'.includes(at(c,r));
/* relleno con dibujo (encargo 9): plat_<mundo>_relleno2/3 son 2×2 casillas con un adorno al centro (fósil, cristal,
   engrane…). Se ponen en algunos bloques de 2×2 al azar fijo, solo si las 4 casillas son relleno (no orilla ni rampa) */
function rellenoVariante(m,c,r){
  const c0=c&~1, r0=r&~1, h=((c0*73856093)^(r0*19349663))>>>0, k=h%7;
  if(k>1) return null;
  for(const [a,b] of [[c0,r0],[c0+1,r0],[c0,r0+1],[c0+1,r0+1]]){
    if(at(a,b)!=='#') return null;
    const arr=at(a,b-1); if(!'#I<>'.includes(arr)) return null;   // la de arriba tiene que ser piso: si no, es orilla con pasto
  }
  return imgIlus(`plat_${m}_relleno${k+2}`);
}
function pisoIlus(x,y,c,r){
  const m=platMundo(); if(!m) return false;
  const arriba=at(c,r-1), sup=!'#I<>/\\'.includes(arriba);
  const rel=imgIlus(`plat_${m}_relleno`); if(!rel) return false;
  const corte=solidoPiso(c,r+1)&&PLAT.CORTE[m];
  if(!sup||(solidoPiso(c,r+1)&&!corte)){
    // el cuadrito del relleno se elige al azar (no en tablero de ajedrez) y se oscurece mientras más hondo: menos «papel tapiz»
    const v=rellenoVariante(m,c,r);
    // relleno nuevo (diciembre 2026): 320×320 = 4×4 casillas sacadas de la misma tierra de la pieza, y el adorno
    // (relleno2/3) va encima con fondo transparente. Los viejos (80×80, 2×2) llevan velo de papel.
    const {cs,sx,sy}=rellenoCelda(rel,c,r);
    ctx.drawImage(rel,sx,sy,cs,cs,x,y,T,T); if(v) ctx.drawImage(v,(c&1)*80,(r&1)*80,80,80,x,y,T,T);   // el adorno va encima (los viejos opacos lo tapan todo)
    if(cs<80){ ctx.fillStyle='rgba(246,239,226,.26)'; ctx.fillRect(x,y,T,T); }   // velo de papel en los rellenos viejos
    let d=0; while(d<5&&solidoPiso(c,r-d-1)&&at(c,r-d-1)!=='/'&&at(c,r-d-1)!=='\\') d++;
    if(d>1){ ctx.fillStyle=`rgba(59,38,24,${Math.min(.3,(d-1)*.075)})`; ctx.fillRect(x,y,T,T); }   // más hondo, más oscuro
    if(!sup&&typeof bordesBloque==='function') bordesBloque(x,y,c,r,(a,b)=>solidoPiso(a,b)||esRampa(at(a,b)));
  }
  if(!sup){ if(esRampa(arriba)&&typeof rampaPie==='function') rampaPie(arriba,x,y); return true; }
  const izq=!solidoPiso(c-1,r), der=!solidoPiso(c+1,r);
  const pz=n=>imgIlus(`plat_${m}_${n}`), E=PLAT.ESC, S=PLAT.SUP[m];
  const A=pz('izq'), C=pz('centro'), D=pz('der'); if(!A||!C||!D) return false;
  // trozo de pieza: desde sx (px de pantalla dentro de los 80) con ancho w, puesto en dx
  // si abajo sigue el piso, la pieza y el relleno se arman juntos (celdaOrilla): el relleno solo va donde la pieza
  // tiene dibujo (así la orilla curva no deja un cuadrado detrás) y la pieza se funde con él abajo
  const trozo=(im,k,sx,w,dx)=>{
    if(!corte) return ctx.drawImage(im,sx/E,0,w/E,176,dx,y-S[k]*E,w,176*E);
    const rc=rellenoCelda(rel,c,r), f=celdaOrilla(m,im,S[k],sx,w,rc.sx+(dx-x)*rc.cs/T,rc.sy,rc.cs,rel,corte); ctx.drawImage(f,dx,y-ORILLA_U,w,T+ORILLA_U);
  };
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
  fx_shield_bubble:'fxi_escudo', fx_note:'fxi_nota', fx_puff:'fxi_humo',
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
const JEFE_ILUS={bat:'murcielago',yeti:'yeti',mecha:'mecha',bigbot:'robot_pruebas'}, EST_JEFE={idle:'idle',attack:'ataque',dizzy:'mareado',walk1:'caminar',walk2:'caminar2',run:'embiste',flap:'aleteo',
  throw1:'lanza',throw2:'lanza2',bombs:'bombas',shoot:'dispara',jumpup:'salto',prep:'prepara',hurt:'golpe'};   // prep y hurt: encargo 22   // los 5 últimos: encargo 19
function nombreIlus(name){
  if(SUST_ILUS[name]) return SUST_ILUS[name];
  let m=/^deco_([a-z]+)_(\d+)$/.exec(name); if(m&&FONDO_DE[m[1]]) return `ado_${FONDO_DE[m[1]]}_${m[2]}`;
  m=/^boss_([a-z]+)_(idle|attack|dizzy|walk1|walk2|run|flap|throw1|throw2|bombs|shoot|jumpup|prep|hurt)$/.exec(name); if(m&&JEFE_ILUS[m[1]]) return `jefe_${JEFE_ILUS[m[1]]}_${EST_JEFE[m[2]]}`;
  return null;
}
const hayIlus=name=>{const n=nombreIlus(name); return ARTE_ILUS.on&&typeof ILUS!=='undefined'&&!!n&&!!ILUS[n];};
function sustIlus(name){
  const n=nombreIlus(name); if(!n) return null;
  const im=imgIlus(n); if(!im) return null;
  if(!im._ilus){ im._ilus=n; Object.assign(im,SUST_EXTRA[n]||{}); if(n.startsWith('jefe_')) im._inv=true; }
  return im;
}
// trampilla abierta (encargo 15): la tapa cuelga hacia el hueco; misma escala que la cerrada (TRAMP)
const TRAMP_COLOR={A:'roja',B:'azul',C:'verde'};
function trampillaAbiertaIlus(ch,x,y){
  const im=imgIlus('obj_trampilla_'+TRAMP_COLOR[ch]+'_abierta'); if(!im) return false;
  const sx=T/62, sy=T*.5/42, w=70*sx, h=93*sy;
  ctx.drawImage(im,29,0,70,93,x+T/2-w/2,y,w,h); return true;
}
// cuántos adornos en acuarela tiene el mundo (0 si no hay)
function adornosIlus(w){ const m=FONDO_DE[w]; if(!m||!ARTE_ILUS.on||typeof ILUS==='undefined') return 0; let n=0; while(ILUS[`ado_${m}_${n+1}`]) n++; return n; }
// la parte de la cinta que no cubre el dibujo: relleno de la fábrica
function rellenoBajo(x,y,w,h){ const m=platMundo(), rel=m&&imgIlus(`plat_${m}_relleno`); if(rel){ const q=rellenoCelda(rel,0,0).cs; ctx.drawImage(rel,0,0,q,q*h/w,x,y,w,h); } }
// Murciélago Gigante: el dibujo es ancho (alas abiertas), centrado en el cuerpo
// carga de una vez todos los dibujos de un jefe, para que ninguna acción salga con el dibujo de código la primera vez
const PRE_JEFE={yeti:'yeti',murcielago:'murcielago',mecha:'mecha',bigbot:'robot_pruebas',slime:'slime_rey',escarabajo:'escarabajo',arcade:'arcade',tormenta:'tormenta'};
function precargaJefe(kind){ const k=PRE_JEFE[kind]; if(!k||typeof ILUS==='undefined') return; for(const n of Object.keys(ILUS)) if(n.startsWith('jefe_'+k)) imgIlus(n); }
function murcielagoIlus(B,bs,bcx){
  const im=spr(bs); if(!im||!im._ilus) return false;
  const S=150, cy=B.y+B.h/2;
  const flip=!(players[0]&&players[0].x<bcx);   // mira hacia el robot (el dibujo mira a la izquierda)
  if(flip){ctx.save();ctx.translate(bcx+S/2,cy-S*.66);ctx.scale(-1,1);ctx.drawImage(im,0,0,S,S);ctx.restore();} else ctx.drawImage(im,bcx-S/2,cy-S*.66,S,S);
  return true;
}

/* --- accesorios de «🎨 Mi robot» sobre el robot ilustrado ---
   Los accesorios se pintaron sobre el robot quieto (lienzo 256, robot recortado 16..240).
   ACC_POSE: dónde queda la cabeza en cada pose [centro x, centro y, escala, giro en grados] en fracciones
   del dibujo (medido buscando la cabeza del quieto en cada pose). ACC_C0: centro de la cabeza del quieto.
   Lo de la cabeza y la cara gira con la cabeza; el cuello y la espalda solo se mueven. */
const ACC_C0=[.488,.355];
const ACC_POSE={idle:[.492,.352,.99,0],caminar:[.492,.352,.99,2],caminar2:[.492,.383,.87,2],saltar:[.48,.316,.93,-8],caer:[.43,.328,.87,-14],
  doble_salto:[.621,.316,.81,24],planear:[.543,.555,.59,-4],agachado:[.543,.629,.61,14],escudo:[.418,.363,.81,0],embestida:[.641,.359,.79,12],
  empujar:[.445,.359,.79,6],cargar:[.496,.281,.83,-6],linterna:[.496,.344,.83,0],mareado:[.41,.328,.83,-14],victoria:[.449,.371,.85,6]};
// dibuja los accesorios de un lugar ('atras' = espalda; 'delante' = el resto) sobre el robot ya dibujado en x,y,R
function accesoriosIlus(p,pose,x,y,R,cual){
  if(typeof accesoriosPuestosIlus!=='function') return;
  const [cx,cy,s,ang]=ACC_POSE[pose]||ACC_POSE.idle, gira=n=>{const a=ACCESORIOS.find(q=>'acc_'+q.id===n); return a&&(a.lugar==='cabeza'||a.lugar==='cara');};
  for(const n of accesoriosPuestosIlus(cual,p.i)){
    const im=imgIlus(n); if(!im) continue;
    ctx.save(); ctx.translate(x,y);
    if(p.facing<0){ ctx.translate(R,0); ctx.scale(-1,1); }
    ctx.translate(cx*R,cy*R); if(gira(n)) ctx.rotate(ang*Math.PI/180); ctx.scale(s,s);
    ctx.drawImage(im,(-16/224-ACC_C0[0])*R,(-16/224-ACC_C0[1])*R,R*256/224,R*256/224);
    ctx.restore();
  }
}
