"use strict";
/* =========================================================
   ROBO MISIONES · CAMINO «SOLO» (bifurcación de cada mundo)
   Después del Nivel 2 el mapa se divide: «Con compañero» (3 cooperativos) o
   «Solo» (2 niveles VERTICALES para un jugador). Cualquiera de los dos abre el
   jefe (isUnlocked en 05-pantallas.js). Cada mundo trae una mecánica:
     Pradera  '='  resorte: rebota muy alto
     Cueva    '|'  cuerda: se baja deslizándose y se sube saltando
     Hielo    '%'  corriente de aire: eleva al robot
     Fábrica  'Y'  ascensor: plataforma que sube y baja (plats con vert:true)
     Desierto 'S'  arena suelta: se desmorona enseguida (vuelve a salir al rato)
   '+' = tope del ascensor (no se ve y los robots lo atraviesan).
   En los mundos 1 a 4 funcionan SOLAS. Con level.mecProg funcionan «a mano»
   (Desafíos y Desierto): el resorte no rebota (pero «saltar» sobre él llega a 22),
   la cuerda y el viento no frenan ni elevan (pero «subir» sirve sin límite),
   y el ascensor solo se mueve con «subir»/«bajar» del robot que va encima.
   Cada una tiene su sensor (bloques sresorte, scuerda, sviento, sascensor, ssuelta).
   ========================================================= */
const SOLO={grid:null,cae:{},vuelve:[]};
const mecProg=()=>!!(level&&level.mecProg);
function soloCol(p){return Math.floor((p.x+p.w/2)/T);}
function enCuerda(p){
  const c=soloCol(p), cx=c*T+T/2; if(Math.abs(p.x+p.w/2-cx)>15) return false;
  for(let r=Math.floor(p.y/T);r<=Math.floor((p.y+p.h-1)/T);r++) if(at(c,r)==='|') return true;
  return false;
}
function enViento(p){
  const c0=Math.floor((p.x+4)/T), c1=Math.floor((p.x+p.w-4)/T);
  for(let r=Math.floor(p.y/T);r<=Math.floor((p.y+p.h-1)/T);r++) for(let c=c0;c<=c1;c++) if(at(c,r)==='%') return true;
  return false;
}
function pies(p){ const r=Math.floor((p.y+p.h+2)/T); return [[Math.floor((p.x+3)/T),r],[Math.floor((p.x+p.w-3)/T),r]]; }
const pisa=(p,ch)=>p.onGround&&pies(p).some(([c,r])=>at(c,r)===ch);
function soloSensor(p,t){
  if(t==='sresorte') return pisa(p,'=');
  if(t==='scuerda') return enCuerda(p);
  if(t==='sviento') return enViento(p);
  if(t==='sascensor') return !!(p.onPlat&&p.onPlat.vert);
  if(t==='ssuelta') return pisa(p,'S');
  return false;
}
// ¿la cuerda o el viento le dejan «saltar» o «subir» aunque no pise el suelo?
function soloAgarra(p,acc){
  if(acc==='saltar') return !mecProg()&&enCuerda(p)&&p.vy>-2;
  return enCuerda(p)||enViento(p);
}
// se llama justo después de mover al robot en vertical (10-motor.js)
function soloFisica(p,vy0){
  const prog=mecProg();
  if(!prog&&pisa(p,'=')){ p.vy=-15.5; p.onGround=false; p.resorteT=lt; sfx('jump'); fxPolvo(p);
    for(const [c,r] of pies(p)) if(at(c,r)==='=') SOLO.cae['r'+c+','+r]=lt; return; }
  if(!prog&&!p.dy&&!p.onGround&&enCuerda(p)&&p.vy>1.6) p.vy=1.6;          // en la cuerda baja despacio
  if(!prog&&!p.dy&&enViento(p)){ p.vy=Math.max(p.vy-1.5,-5); p.onGround=false; }   // la corriente de aire lo eleva
  // ascensor: si el robot quedó un poco por debajo de su borde (entró caminando o el ascensor sube hacia él), se para encima
  if(p.vy>=0&&!p.dy) for(const pl of plats) if(pl.vert&&p.x+p.w>pl.x+2&&p.x<pl.x+pl.w-2&&p.y+p.h>pl.y&&p.y+p.h<=pl.y+pl.h+2&&!rectSolid(p.x,pl.y-p.h-0.01,p.w,p.h)){
    p.y=pl.y-p.h-0.01; p.onGround=true; p.onPlat=pl; p.vy=0; }
  if(p.onGround) for(const [c,r] of pies(p)) if(at(c,r)==='S'){ const k=c+','+r; if(SOLO.cae[k]==null) SOLO.cae[k]=lt+(level&&level.world==='cielo'?20:5); }   // la nube del Cielo aguanta un poco más: se cruza caminando sin parar
}
// una vez por cuadro: la arena suelta se cae y vuelve a salir
function soloTick(){
  if(SOLO.grid!==grid){ SOLO.grid=grid; SOLO.cae={}; SOLO.vuelve=[]; }
  for(const k in SOLO.cae){
    if(k[0]==='r') continue;
    if(SOLO.cae[k]>lt) continue;
    const [c,r]=k.split(',').map(Number); delete SOLO.cae[k];
    if(grid[r][c]!=='S') continue;
    grid[r][c]='.'; SOLO.vuelve.push({c,r,t:lt+200}); burst(c*T+T/2,r*T+T/2,level&&level.world==='cielo'?'#ffffff':'#d9a55a',14,3); sfx('drop');
  }
  SOLO.vuelve=SOLO.vuelve.filter(v=>{
    if(v.t>lt) return true;
    const cel={x:v.c*T,y:v.r*T,w:T,h:T};
    if(players.some(p=>overlap(p,cel))||items.some(i=>!i.heldBy&&overlap(i,cel))) return true;
    grid[v.r][v.c]='S'; return false;
  });
}
// ascensor: solo, sube y baja entre el techo y el piso de su hueco (se detiene un momento en cada punta);
// con level.mecProg se queda quieto hasta que el robot de encima use «subir» o «bajar»
function ascensorMando(p,n){
  if(!mecProg()||!p.onPlat||!p.onPlat.vert) return false;
  p.onPlat.mando=Math.max(-6,Math.min(6,p.onPlat.mando+n)); return true;
}
function ascensorMover(pl){
  let dy;
  // ascensor por pisos (Neón, level.pisos: filas de cada piso, de abajo hacia arriba): espera quieto en su piso
  // y el bloque «ascensor: ir al piso (n)» le da el destino (32-poderes.js)
  if(level&&level.pisos){ if(pl.target==null){ pl.piso=1; pl.y=level.pisos[0]*T; pl.target=pl.y; }
    const d=pl.target-pl.y; pl.dx=0; pl.dy=0; if(!d) return; dy=Math.max(-2.5,Math.min(2.5,d));
    const jin=[...players,...items].filter(e=>e.onPlat===pl&&!e.heldBy);
    pl.y+=dy; pl.dy=dy; for(const e of jin){ e.y=pl.y-e.h-0.01; e.vy=0; } return; }
  if(mecProg()){ dy=pl.mando; pl.mando=0; }
  else if(pl.pausa>0){ pl.pausa--; dy=0; }
  else dy=pl.vy;
  pl.dx=0; pl.dy=0; if(!dy) return;
  const jin=[...players,...items].filter(e=>e.onPlat===pl&&!e.heldBy);
  const c0=Math.floor(pl.x/T), c1=Math.floor((pl.x+pl.w-1)/T);
  const choca=y=>{ for(let c=c0;c<=c1;c++){ const r=Math.floor(y/T); if(solidAt(c,r)||at(c,r)==='+') return true; } return false; };   // '+' = tope invisible del ascensor
  let bloq=dy<0?choca(pl.y+dy):choca(pl.y+pl.h+dy);
  if(!bloq&&dy<0) bloq=jin.some(e=>rectSolid(e.x,e.y+dy,e.w,e.h));
  if(!bloq&&dy>0) bloq=players.some(o=>!jin.includes(o)&&overlap({x:pl.x,y:pl.y+dy,w:pl.w,h:pl.h},o));
  if(!bloq&&(pl.y+dy<0||pl.y+pl.h+dy>WH)) bloq=true;
  if(bloq){ if(!mecProg()){ pl.vy*=-1; pl.pausa=45; } return; }
  pl.y+=dy; pl.dy=dy;
  for(const e of jin){ e.y=pl.y-e.h-0.01; e.vy=0; }
}

/* --- dibujo (código; el arte en acuarela llega en el próximo encargo: isl_resorte, isl_cuerda…) --- */
function tileSolo(ch,x,y,c,r){
  if(ch==='h'||ch==='k') return barreraColor(ch,x,y,c,r);
  if(tileSoloIlus(ch,x,y,c,r)) return true;
  if(ch==='='){
    const t=SOLO.cae['r'+c+','+r], k=t!=null&&lt-t<10?1-(lt-t)/10:0;   // se aplasta al rebotar
    ctx.fillStyle='#6b6f78'; rr(x+2,y+T-12,T-4,12,4); ctx.fill();
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; rr(x+2,y+T-12,T-4,12,4); ctx.stroke();
    const top=y+6+k*10;
    ctx.strokeStyle='#9aa0a8'; ctx.lineWidth=3; ctx.beginPath();
    for(let i=0;i<=4;i++){ const yy=top+8+(y+T-12-top-8)*i/4; ctx.lineTo(x+(i%2?28:12),yy); } ctx.stroke();
    ctx.fillStyle='#e0533f'; rr(x+3,top,T-6,9,4); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; rr(x+3,top,T-6,9,4); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.55)'; ctx.fillRect(x+8,top+2,T-16,2);
    return true;
  }
  if(ch==='|'){
    const arriba=at(c,r-1)!=='|', cx=x+T/2;
    if(arriba){ ctx.fillStyle='#6b4a2b'; rr(cx-9,y,18,7,3); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=1.5; rr(cx-9,y,18,7,3); ctx.stroke(); }
    ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(cx,y+(arriba?5:0)); ctx.lineTo(cx,y+T); ctx.stroke();
    ctx.strokeStyle='#c99a5b'; ctx.lineWidth=1.5;
    for(let k=0;k<4;k++){ const yy=y+5+k*10; ctx.beginPath(); ctx.moveTo(cx-2.5,yy); ctx.lineTo(cx+2.5,yy+5); ctx.stroke(); }
    if(at(c,r+1)!=='|'){ ctx.fillStyle='#8a5a2b'; circ(cx,y+T-3,4.5); ctx.fill(); }
    return true;
  }
  if(ch==='%'){
    const hielo=theme&&theme.kind==='hielo';
    const g=ctx.createLinearGradient(x,0,x+T,0); const k=hielo?'190,230,255':'255,236,200';
    g.addColorStop(0,`rgba(${k},0)`); g.addColorStop(.5,`rgba(${k},.45)`); g.addColorStop(1,`rgba(${k},0)`); ctx.fillStyle=g; ctx.fillRect(x,y,T,T);
    ctx.strokeStyle=hielo?'rgba(70,140,190,.7)':'rgba(170,120,60,.7)'; ctx.lineWidth=2.2; ctx.lineCap='round';
    for(let k=0;k<3;k++){ const o=((frame*2.2+k*17+c*11)%T), xx=x+8+k*12+Math.sin((y-o)*0.08+k)*3;
      ctx.beginPath(); ctx.moveTo(xx,y+T-o); ctx.lineTo(xx,y+T-o-9); ctx.stroke(); }
    ctx.lineCap='butt';
    if(at(c,r+1)!=='%'&&!solidAt(c,r+1)){}   // sin base visible: el viento sale del suelo
    return true;
  }
  if(ch==='S'){
    const t=SOLO.cae[c+','+r], tiembla=t!=null?(Math.random()-.5)*3:0;
    x+=tiembla;
    ctx.fillStyle='#d9b06a'; rr(x+1,y+1,T-2,T-2,6); ctx.fill();
    ctx.fillStyle='#e8c98c'; rr(x+3,y+2,T-6,8,4); ctx.fill();
    ctx.fillStyle='#b98a48'; for(const [a,b] of [[9,18],[25,24],[15,31],[31,14]]){ circ(x+a,y+b,2); ctx.fill(); }
    ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x+12,y+10); ctx.lineTo(x+18,y+20); ctx.lineTo(x+14,y+30); ctx.moveTo(x+26,y+12); ctx.lineTo(x+22,y+22); ctx.stroke();
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; ctx.setLineDash([4,3]); rr(x+1,y+1,T-2,T-2,6); ctx.stroke(); ctx.setLineDash([]);
    return true;
  }
  return false;
}
/* Fábrica de colores: barrera 'h' (roja) y 'k' (azul); solo la cruza quien lleva una caja de ese color.
   La caja 'ñ' sale roja o azul al azar en cada partida: el programa tiene que decidir con «si ¿llevo caja roja?» */
const COL_CAJA={a:['#e0533f','#ff9a8a'],b:['#2f7fd6','#8cc2ff']};
function barreraColor(ch,x,y,c,r){
  const nom=ch==='h'?'roja':'azul', ray=typeof imgIlus==='function'&&imgIlus('mec_barrera_'+nom+'_rayo'), emi=ray&&imgIlus('mec_barrera_'+nom+'_emisor');
  if(ray&&emi){   // encargo 21: rayo de 40×80 que se repite cada 2 casillas, emisor arriba
    ctx.globalAlpha=0.8+0.2*Math.sin(frame*0.15+r); ctx.drawImage(ray,0,(r%2)*40,40,40,x,y,T,T); ctx.globalAlpha=1;
    if(at(c,r-1)!==ch) ctx.drawImage(emi,x-6,y-8,T+12,T+12);
    return true;
  }
  const [k,cl]=COL_CAJA[ch==='h'?'a':'b'];
  if(at(c,r-1)!==ch){ ctx.fillStyle='#55585f'; rr(x+8,y,T-16,8,3); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; rr(x+8,y,T-16,8,3); ctx.stroke(); }
  if(at(c,r+1)!==ch&&!solidAt(c,r+1)){} 
  ctx.globalAlpha=0.35+0.15*Math.sin(frame*0.15+r); ctx.fillStyle=cl; ctx.fillRect(x+12,y+(at(c,r-1)!==ch?8:0),T-24,T-(at(c,r-1)!==ch?8:0)); ctx.globalAlpha=1;
  ctx.strokeStyle=k; ctx.lineWidth=2; for(let i=0;i<3;i++){ const xx=x+14+i*6; ctx.beginPath(); ctx.moveTo(xx,y+(at(c,r-1)!==ch?8:0)); ctx.lineTo(xx+Math.sin(frame*0.2+i+r)*2,y+T); ctx.stroke(); }
  return true;
}
function cajaColor(it){
  const im=typeof imgIlus==='function'&&imgIlus(it.col==='a'?'obj_caja_roja':'obj_caja_azul');
  if(im){ ctx.drawImage(im,it.x-3,it.y-3,it.w+6,it.h+6);   // encargo 21; la letra va en el círculo blanco (ayuda a quien no distingue colores)
    ctx.fillStyle='#3B2618'; ctx.font='800 11px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText(it.col==='a'?'R':'A',it.x+it.w/2,it.y+it.h/2+4); return; }
  const [k,cl]=COL_CAJA[it.col];
  ctx.fillStyle=k; rr(it.x,it.y,it.w,it.h,5); ctx.fill();
  ctx.fillStyle=cl; rr(it.x+5,it.y+5,it.w-10,8,3); ctx.fill();
  ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.5; rr(it.x,it.y,it.w,it.h,5); ctx.stroke();
  ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(it.x+6,it.y+16); ctx.lineTo(it.x+it.w-6,it.y+16); ctx.stroke();
  ctx.fillStyle='#fff'; ctx.font='800 13px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText(it.col==='a'?'R':'A',it.x+it.w/2,it.y+it.h-6);
}
/* dibujos del encargo 9 (mec_*); si no cargaron, se dibuja con código */
function tileSoloIlus(ch,x,y,c,r){
  if(typeof imgIlus!=='function') return false;
  if(ch==='='){
    const t=SOLO.cae['r'+c+','+r], aplast=t!=null&&lt-t<10, im=imgIlus(aplast?'mec_resorte_aplastado':'mec_resorte');
    if(!im) return false; ctx.drawImage(im,x-4,y-4,T+8,T+8); return true;
  }
  if(ch==='|'){
    const cu=imgIlus('mec_cuerda'), g=imgIlus('mec_cuerda_gancho'); if(!cu||!g) return false;
    const arriba=at(c,r-1)!=='|';
    ctx.drawImage(cu,0,(r&1)*40,40,40,x,y,T,T);
    if(arriba) ctx.drawImage(g,x,y-T*0.55,T,T);
    return true;
  }
  if(ch==='%'){
    const im=imgIlus('mec_viento'); if(!im) return false;
    const o=(frame*1.5)%T;   // el aire sube
    ctx.save(); ctx.beginPath(); ctx.rect(x,y,T,T); ctx.clip();
    ctx.drawImage(im,x,y-o,T,T); ctx.drawImage(im,x,y+T-o,T,T);
    ctx.strokeStyle='rgba(70,140,190,.55)'; ctx.lineWidth=2; ctx.lineCap='round';
    for(let k=0;k<2;k++){ const q=((frame*2.2+k*21+c*11)%T), xx=x+12+k*16; ctx.beginPath(); ctx.moveTo(xx,y+T-q); ctx.lineTo(xx,y+T-q-8); ctx.stroke(); }
    ctx.restore();
    if(at(c,r+1)!=='%'&&solidAt(c,r+1)){ const v=imgIlus('mec_ventilador'); if(v) ctx.drawImage(v,x,y+T-T/2,T,T/2); }
    return true;
  }
  if(ch==='S'){
    const t=SOLO.cae[c+','+r], im=imgIlus(t!=null?'mec_arena_suelta_grieta':'mec_arena_suelta'); if(!im) return false;
    ctx.drawImage(im,x+(t!=null?(Math.random()-.5)*3:0),y,T,T); return true;
  }
  return false;
}
// cartel con el número de cada piso, a la derecha del hueco (level.pisos, Neón ns3; arte del encargo 21)
function cartelesPiso(pl){
  const im=typeof imgIlus==='function'&&imgIlus('obj_cartel_piso'), x=pl.x+pl.w+6;
  level.pisos.forEach((f,i)=>{ const y=f*T-78;
    if(im) ctx.drawImage(im,x,y,34,34); else { cajaPapel(x+2,y+4,30,26,6); }
    ctx.fillStyle=pl.piso===i+1?'#c2306b':'#3B2618'; ctx.font='800 15px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText(String(i+1),x+17,y+23); });
}
function drawAscensor(pl){
  // cable hasta el techo del hueco
  const c=Math.floor((pl.x+pl.w/2)/T); let r=Math.floor(pl.y/T)-1; while(r>0&&!solidAt(c,r)) r--;
  ctx.strokeStyle='rgba(59,38,24,.45)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(pl.x+12,pl.y); ctx.lineTo(pl.x+12,(r+1)*T); ctx.moveTo(pl.x+pl.w-12,pl.y); ctx.lineTo(pl.x+pl.w-12,(r+1)*T); ctx.stroke();
  if(level&&level.pisos) cartelesPiso(pl);
  const im=typeof imgIlus==='function'&&imgIlus('mec_ascensor');
  if(im){ ctx.drawImage(im,pl.x-2,pl.y-4,pl.w+4,(pl.w+4)/4); }
  else {
  ctx.fillStyle='#55585f'; rr(pl.x,pl.y,pl.w,pl.h+4,4); ctx.fill();
  ctx.save(); ctx.beginPath(); rr(pl.x,pl.y,pl.w,pl.h,4); ctx.clip();
  ctx.fillStyle='#f2c230'; for(let k=-1;k<9;k++){ ctx.beginPath(); ctx.moveTo(pl.x+k*12,pl.y+pl.h); ctx.lineTo(pl.x+k*12+6,pl.y+pl.h); ctx.lineTo(pl.x+k*12+14,pl.y); ctx.lineTo(pl.x+k*12+8,pl.y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.5; rr(pl.x,pl.y,pl.w,pl.h+4,4); ctx.stroke();
  }
  if(mecProg()){ ctx.fillStyle='#3B2618'; ctx.font='800 12px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText('⬆⬇',pl.x+pl.w/2,pl.y+pl.h+16); }
}

/* --- niveles del camino Solo (los mapas se generan con un script y se pegan en SMAP) --- */
const SMAP=/*MAPAS*/{
 ps1:['....................','..................F.','.............#######','....................','....................','....................','.....######=........','....................','....................','......*.............','...=#####...........','....................','....................','.............*......','..........=#####....','....................','....................','....................','................###=','....................','....................','...........*........','..........####=.....','....................','....................','.1./#\\.....^^^^^^^^.','########=###########','####################'],
 cs1:['....................','....................','.1..................','#####...............','......|.............','......|.............','......|.............','......|.............','......|.............','......|.............','......|....*........','......|..#####.|....','...............|....','.....^^^^......|....','.....####......|....','...............|....','...............|....','...............|....','....#####......|....','..........*....|....','...|.yyyy####..|....','...|................','...|.........^^^^^^.','...|.........######.','...|................','...|................','...|................','*F.^^^^^^^..........','####################','####################'],
 hs1:['....................','..F.*......%%.......','..IIIIIIII.%%.......','...........%%.......','...........%%.......','...........%%.......','...........%%.......','...........%%.......','...........%%%%..*..','...........%%%%IIIII','...........%%%%.....','...........%%%%.....','...........%%%%.....','.............%%.....','.............%%.....','.....%...*...%%.....','.....%.IIIII........','.....%..............','.....%..............','.....%..............','.....%..............','.....%..............','.....%..............','.....%..............','.....%..............','.....%..............','.....%..............','1/\\..%..^^^^^.......','####################','####################'],
 fs1:['............##......','....................','................*F..','..............######','....................','....................','....................','....................','....................','....##....*.........','..........#.........','......######Y.......','............##......','....................','....................','....................','....................','....................','....................','....................','....................','....................','....................','....................','....................','....................','....................','.1..Y..LLLLL........','####################','####################'],
 ps2:['....................','....................','....................','....................','.................*F.','................####','.........D..........','.........D..........','...##########=......','....................','....................','..*.................','=####...............','....................','....................','..........*.........','.......=#######.....','....................','....................','................K...','.............#####=.','....................','....................','..........E.........','.......####=........','....................','....................','.1......^^^^^^......','#####=##############','####################'],
 cs2:['....................','....................','.F.nnnn..*..........','.##yyyy####.........','............|.......','............|.......','............|.......','............|.......','............|.......','............|....*..','............|..#####','............|.......','............|.......','....|...*...|.......','....|.#####.|.......','....|.......|.......','....|...............','....|...............','....|...............','....|...............','....|...............','....|...............','....|...............','....|...............','....|...............','....|...............','....|...............','.1..|..^^^^^^^^^^^^^','####################','####################'],
 hs2:['....................','....................','....................','.1..................','IIIIIII..%%.........','.........%%.....*...','.........%%..IIIIII.','.........%%.........','.......^^^^^^.......','.......######.......','......%%............','......%%........*...','......%%..IIIIIIIIII','......%%............','.III..%%............','......%%............','......%%............','...^^^^^^^..........','...#######..........','....*......%%.......','IIIIIIIII..%%.......','...........%%.....F.','...........%%..IIIII','...........%%.......','...........%%.......','...........%%.......','...........%%.......','.........^^^^^^.....','####################','####################'],
 fs2:['....................','....................','.1....++............','######Y.............','....................','....................','....................','....................','.............Z......','....................','....................','....................','....................','.........nnn*.++....','......++######Y.....','....................','....................','....................','....................','....................','....................','....................','....................','....................','....................','.................*.F','..............++####','LLLLLLLLLLLLLLLL....','####################','####################'],
 ds1:['....................','....................','....................','.F.*................','######T.............','......T.............','......T.............','......T.............','......T.............','......T.............','......T.............','......T###SSSSSSS.T#','..................T.','..................T.','..................T.','..................T.','..................T.','..................T.','.......*........*.T.','.....T###SSSSSS###T.','.....T..............','.....T..............','.....T..............','.....T..............','.....T..............','.....T..............','.....T..............','.1...T^^^^^^^^^^^^^^','####################','####################'],
 ds2:['....................','....................','....................','.1..............*...','########SSSS########','....................','....................','....................','....................','........*...........','SSS###########......','....................','....................','....................','....................','....................','###SSSSSSS###.......','....................','....................','....................','....................','.F....T.............','######T.SSSSS#######','......T.............','......T.............','......T.............','......T..*..........','UUUUUU########UUUUUU','####################','####################'],
 ps3:['....................','....................','....................','.F..*...............','###############.....','....................','..........D.........','..........D......*..','....#############=##','....................','....................','..K.....E...*.......','#=###############...','...............A....','...............A....','.1..O.....a....A....','##################=#','####################'],
 cs3:['....................','.1..*...............','#####...............','......|.............','......|.............','......|.............','......|.............','......|.............','......|.............','......|.............','......|.....*.......','......|...a.........','^^^^^^|^^#######AA##','############........','...........#........','...........#........','...........#........','...........#........','...........#........','...........#|.......','...........#|....*..','...........#|.......','...........#|.......','............|.......','.F..........|.......','####yyyyyy##|.......','####^^^^^^##|.......','############|.......','####################'],
 hs3:['....................','.........*..........','.%%.................','.%%.................','.%%..............*.F','.%%IIII^^III^^IIIIII','.%%.................','.%%.................','.%%.................','.%%.................','.%%.................','.%%.................','.%%.................','.%%.......*.......1.','IIIIIIIIIIIIIIIIIIII','####################'],
 fs3:['....................','.1\u00f1..*.*............','#########*.#########','#########..#########','#########..#########','....h..........k....','....h..........k....','....h..........k....','...#############....','....................','....................','....................','..................F.','####################','####################'],
 ds3:['....................','.........%%...*..F..','.........%%#########','.........%%.........','.........%%.........','.........%%.........','.........%%.........','.........%%.........','.........%%.........','.........%%.........','.........%%.........','.........%%...*.....','......T#############','......T#############','......T#############','......T#############','.....*T#############','......T#############','......T#############','......T#############','......T#############','.1....T#############','####################','####################']}/*FIN*/;
const SOLO_EXPLICA='Camino <b>Solo</b>: para jugar sin compañero (en casa, por ejemplo). Ganar este camino o el de los cooperativos abre el jefe. El nivel es <b>vertical</b>: la cámara te sigue hacia arriba o hacia abajo.';
const SLEVELS=[
 {world:'pradera',solo:true,id:'ps1',title:'Resortes del jardín',chips:['solo','vertical','resorte'],newBlocks:[],players:1,
  goal:'⭐ Sube rebotando en los resortes hasta la bandera de arriba y recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Los <b>resortes</b> rojos te lanzan muy alto ellos solos. Mientras vuelas, muévete hacia la plataforma de arriba.',
  hint:'Usa tu programa de siempre. Pisa el resorte y, mientras subes, mantén la flecha hacia la plataforma. Si te quedas rebotando, muévete a un lado.',
  sol:[CTRL],
  demo:[["ArrowRight",48],["",3],["ArrowRight",32],["",8],["ArrowRight",16],["",3],["ArrowRight",32],["",8],["ArrowRight",16],["",3],["ArrowLeft",27],["",2],["ArrowLeft",37],["",3],["ArrowLeft",39],["",2],["ArrowLeft",26],["",3],["ArrowRight",27],["",2],["ArrowRight",29],["",3],["ArrowRight",39],["",2],["ArrowRight",17],["",3]], map:SMAP.ps1},
 {world:'cueva',solo:true,dark:true,lamp:true,bateria:600,id:'cs1',title:'El pozo profundo',chips:['solo','vertical','cuerda','linterna con temporizador'],newBlocks:[],players:1,
  goal:'⭐ Baja por las cuerdas hasta el fondo del pozo sin caer en los pinchos. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Las <b>cuerdas</b> te sostienen: si te quedas quieto en una, bajas despacio. Desde la cuerda puedes <b>saltar</b> hacia los lados (y también saltar para subir). El pozo está <b>a oscuras</b> 🔦: abajo hay un <b>puente de cristal</b> 💎 que solo existe mientras tu linterna lo alumbra, y la batería 🔋 no alcanza para todo el nivel.',
  hint:'Linterna con temporizador: L → linterna → esperar 3 segundos → linterna. Tócala al empezar y otra vez justo antes del puente de cristal. Camina hasta la cuerda y suelta las flechas para quedarte colgado. Antes de que se acabe la cuerda, salta hacia la plataforma.',
  sol:[CTRL_RUN_T], cheat:[CTRL_RUN],
  demo:[["KeyL",2],["ArrowRight",40],["",109],["ArrowRight+ArrowUp",3],["ArrowRight",37],["",5],["ArrowRight",32],["",136],["ArrowLeft+ArrowUp",3],["ArrowLeft",39],["",2],["ArrowLeft+KeyL",1],["ArrowLeft",53],["",96],["ArrowLeft+ArrowUp",3],["ArrowLeft",21],["",24]], map:SMAP.cs1},
 {world:'hielo',solo:true,id:'hs1',zonas:[{de:2,a:8,r0:1.5,r1:2.5,congela:true,aviso:TORMENTA}],title:'Corrientes de aire',chips:['solo', 'vertical', 'viento', 'por siempre'],newBlocks:[],players:1,
  goal:'⭐ Deja que el viento te suba hasta la bandera. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Las <b>corrientes de aire</b> te elevan solas. Arriba de la corriente te quedas flotando: muévete al costado para bajarte en la plataforma. Ojo: el hielo resbala. 🌨️ Arriba, en la plataforma de la bandera, hay una <b>tormenta de nieve</b>: ahí tus teclas no arrancan nada nuevo. Arranca un <b>bucle</b> antes.',
  hint:'🌨️ «al presionar G → por siempre: mover -5». Cuando aterrices en la plataforma de arriba, presiona G y el bucle te lleva a la bandera. Entra en la corriente y no hagas nada: sube sola. Cuando estés arriba, camina hacia la plataforma.',
  sol:[[...CTRL_DJ,CRUZAR('KeyG',-5)]], cheat:[CTRL_DJ],
  demo:[["ArrowRight",40],["",117],["ArrowRight",19],["",2],["ArrowRight",44],["",71],["ArrowRight",24],["",2],["ArrowLeft",44],["",3],["ArrowLeft",28],["",50],["ArrowLeft",25],["",2],["KeyG",2],["",160]], map:SMAP.hs1},
 {world:'fabrica',solo:true,mecProg:true,soloAscensor:true,mando:['ArrowRight','ArrowLeft','ArrowUp'],extra:['subir'],id:'fs1',title:'Ascensores',chips:['solo','vertical','ascensor programable','↑ que decide'],newBlocks:['sascensor'],players:1,monitor:['sascensor'],
  goal:'⭐ Sube en los ascensores hasta la bandera de arriba. Recoge las 2 estrellas.',
  explain:SOLO_EXPLICA+' Estos <b>ascensores</b> no se mueven solos: <b>«subir»</b> mueve el ascensor en el que estás parado (fuera de un ascensor, «subir» no hace nada). Tu mando tiene <b>3 botones</b>: → ← ↑. El ↑ tiene que servir para <b>dos cosas</b>: mover el ascensor y saltar. Sensor nuevo: <b>«¿estoy en un ascensor?»</b> (míralo en el monitor de abajo).',
  hint:'Cambia tu ↑: «al presionar tecla ↑» → «si ¿estoy en un ascensor? entonces subir 6, si no saltar 13». Mantén ↑ en el ascensor para subir y, arriba, salta el muro hacia la estrella.',
  sol:[[TK('ArrowRight','mover',{n:5}),TK('ArrowLeft','mover',{n:-5}),S(B('tecla',{key:'ArrowUp'}),B('sisino',{},[B('subir',{n:6})],B('sascensor'),[B('saltar',{n:13})]))]],
  cheat:[[TK('ArrowRight','mover',{n:5}),TK('ArrowLeft','mover',{n:-5}),TK('ArrowUp','saltar',{n:13}),TK('KeyW','subir',{n:6})]],
  demo:[["ArrowRight",20],["",10],["ArrowUp",120],["",5],["ArrowRight",44],["ArrowRight+ArrowUp",3],["ArrowRight",20],["",10],["ArrowRight",12],["",10],["ArrowUp",130],["",5],["ArrowRight",40],["",10]], map:SMAP.fs1},
 {world:'pradera',solo:true,id:'ps2',title:'La torre del roble',chips:['solo','vertical','resorte','llave'],newBlocks:[],players:1,
  goal:'⭐ Sube por los resortes, apaga al slime, lleva la llave a la puerta y llega a la bandera. Recoge las 2 estrellas.',
  explain:SOLO_EXPLICA+' Esta vez hay un <b>slime</b> en el camino y una <b>puerta</b> arriba: lleva la llave contigo mientras rebotas.',
  hint:'Golpea al slime antes de pasar. Coge la llave con espacio y no la sueltes: la puerta se abre cuando llegas con ella.',
  sol:[CTRL],
  demo:[["ArrowRight",24],["",3],["ArrowRight",24],["",16],["KeyX",1],["ArrowRight",24],["",3],["ArrowRight",38],["",2],["ArrowRight",10],["",3],["Space",2],["",6],["ArrowRight",16],["",3],["ArrowLeft",27],["",2],["ArrowLeft",53],["",3],["ArrowLeft",39],["",2],["ArrowLeft",25],["",3],["ArrowRight",28],["",2],["ArrowRight",76],["",15],["ArrowRight",20],["",2],["ArrowRight",12],["",3]], map:SMAP.ps2},
 {world:'cueva',solo:true,dark:true,lamp:true,bateria:600,id:'cs2',title:'Cuerdas hacia la salida',chips:['solo','vertical','cuerda','agacharse','linterna con temporizador'],newBlocks:[],players:1,
  goal:'⭐ Sube por las cuerdas saltando, pasa agachado por el túnel y llega a la bandera. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' En una <b>cuerda</b> puedes saltar una y otra vez para <b>subir</b>. Si te quedas quieto, bajas despacio. Arriba hay un túnel bajo. La salida está <b>a oscuras</b> 🔦: arriba hay un <b>puente de cristal</b> 💎 que solo existe mientras tu linterna lo alumbra, y la batería 🔋 no alcanza para todo el nivel.',
  hint:'Linterna con temporizador: L → linterna → esperar 3 segundos → linterna. Tócala al empezar y otra vez justo antes del puente de cristal. Cuélgate de la cuerda y toca ↑ varias veces: cada salto te sube un poco. Desde arriba, salta hacia la plataforma.',
  sol:[CTRL_RUN_T], cheat:[CTRL_RUN],
  demo:[["KeyL",2],["ArrowRight",24],["",3],["ArrowUp",80],["ArrowRight+ArrowUp",3],["ArrowRight",9],["",2],["ArrowRight",52],["",3],["ArrowUp",31],["",5],["ArrowRight+ArrowUp",3],["ArrowRight",37],["",4],["ArrowLeft",32],["",3],["ArrowLeft",8],["",3],["ArrowUp",44],["",9],["ArrowLeft+ArrowUp",3],["ArrowLeft",21],["",12],["ArrowDown+ArrowLeft+KeyL",1],["ArrowDown+ArrowLeft",110],["",3]], map:SMAP.cs2},
 {world:'hielo',solo:true,id:'hs2',zonas:[{de:0,a:9,r0:19.5,r1:20.5,congela:true,aviso:TORMENTA}],title:'La grieta',chips:['solo', 'vertical', 'viento', 'por siempre'],newBlocks:[],players:1,
  goal:'⭐ Baja por la grieta usando el viento para cruzar los pinchos. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Aquí <b>bajas</b>. Las corrientes de aire salen de los pozos de pinchos: si caes en una, te eleva y puedes pasar al otro lado. 🌨️ La plataforma larga de abajo tiene <b>tormenta de nieve</b>: ahí tus teclas no arrancan nada nuevo. Arranca un <b>bucle</b> mientras caes hacia ella.',
  hint:'🌨️ «al presionar G → por siempre: mover 5». Presiona G mientras caes a la plataforma larga: el bucle te lleva por la estrella, al viento y a la bandera. Déjate caer en el viento y, cuando estés arriba, camina hacia la plataforma de enfrente. En el hielo frena antes del borde.',
  sol:[[...CTRL_DJ,CRUZAR('KeyG')]], cheat:[CTRL_DJ],
  demo:[["ArrowRight",63],["",19],["ArrowRight",32],["",2],["ArrowRight",49],["",3],["ArrowLeft",24],["",2],["ArrowLeft",83],["",26],["ArrowLeft",38],["",8],["ArrowLeft",32],["",3],["KeyG",2],["",260]], map:SMAP.hs2},
 {world:'fabrica',solo:true,mecProg:true,soloAscensor:true,mando:['ArrowRight','ArrowLeft','ArrowDown'],extra:['bajar','sascensor'],id:'fs2',title:'Bajada al volcán',chips:['solo','vertical','ascensor programable','↓ que decide','túnel'],newBlocks:[],players:1,monitor:['sascensor'],
  goal:'⭐ Baja en los ascensores hasta el fondo del volcán sin tocar la lava. Recoge las 2 estrellas.',
  explain:SOLO_EXPLICA+' Aquí <b>bajas</b>. «bajar» mueve el ascensor en el que estás parado. El mando tiene <b>3 botones</b>: → ← ↓. El ↓ tiene que servir para <b>bajar el ascensor</b> y para <b>agacharte</b> en el túnel. Cuidado con el láser: espera a que se apague.',
  hint:'Cambia tu ↓: «al presionar tecla ↓» → «si ¿estoy en un ascensor? entonces bajar 6, si no agacharse». En el túnel mantén ↓ y → a la vez.',
  sol:[[TK('ArrowRight','mover',{n:5}),TK('ArrowLeft','mover',{n:-5}),S(B('tecla',{key:'ArrowDown'}),B('sisino',{},[B('bajar',{n:6})],B('sascensor'),[B('agachar')]))]],
  cheat:[[TK('ArrowRight','mover',{n:5}),TK('ArrowLeft','mover',{n:-5}),TK('ArrowDown','agachar'),TK('KeyS','bajar',{n:6})]],
  demo:[["ArrowRight",40],["",10],["ArrowDown",120],["",5],["ArrowRight",14],["ArrowRight+ArrowDown",40],["",5],["ArrowRight+ArrowDown",60],["",2],["ArrowRight",3],["",2],["ArrowDown",60],["",2],["ArrowRight",30],["",2]], map:SMAP.fs2},
 {world:'desierto',solo:true,trepar:true,mecProg:true,monitor:['spared','ssuelta'],id:'ds1',pulso:['ArrowUp'],title:'La torre que se desmorona',chips:['solo','vertical','sensor','¿piso arena suelta?','repetir hasta que'],newBlocks:['ssuelta'],extra:['inicio','siempre','si'],players:1,
  goal:'⭐ Trepa la torre y cruza los puentes de <b>arena suelta</b> sin caer. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' La <b>arena suelta</b> se desmorona apenas la pisas: si caminas, te caes. Sensor nuevo: <b>«¿piso arena suelta?»</b>. Programa un reflejo que funcione solo: «al hacer clic en ▶» + «por siempre» + «si ¿piso arena suelta? → saltar». Mira el monitor de abajo.',
  hint:'⬆️ Aquí ↑/W funcionan <b>de un toque</b>: cada toque corre el programa una sola vez. Para trepar toda la pared: «repetir hasta que no ¿toco pared?: subir 4». Agrega este programa aparte de tus teclas: al hacer clic en ▶ → por siempre → si ¿piso arena suelta? entonces saltar con fuerza 7. Después solo mantén → sobre el puente: el robot da saltitos solo.',
  sol:[[...CTRL_HASTA,S(B('inicio'),B('siempre',{},[B('si',{},[B('saltar',{n:7})],B('ssuelta'))]))]], cheat:[CTRL_TREPA],
  demo:[["ArrowRight",24],["",3],["ArrowRight",1],["ArrowRight+ArrowUp",2],["ArrowRight",89],["ArrowRight",5],["",2],["ArrowRight",89],["",3],["ArrowRight",8],["",3],["ArrowRight",1],["ArrowRight+ArrowUp",2],["ArrowRight",79],["ArrowRight",5],["",2],["ArrowRight",9],["",3],["ArrowLeft+ArrowUp",4],["ArrowLeft",36],["",5],["ArrowLeft",56],["",3],["ArrowLeft",2],["ArrowLeft+ArrowUp",2],["ArrowLeft",67],["ArrowLeft",5],["",2],["ArrowLeft",25],["",3],["ArrowLeft",7],["",3],["ArrowLeft",2]], map:SMAP.ds1},
 {world:'desierto',solo:true,trepar:true,mecProg:true,monitor:['spared','ssuelta'],id:'ds2',pulso:['ArrowUp'],title:'El pozo de arena',chips:['solo','vertical','sensor','y','repetir hasta que'],newBlocks:['op_and','stecla'],extra:['inicio','siempre','si'],players:1,
  goal:'⭐ Baja por el pozo: la arena suelta se cae y te deja pasar. Abajo hay arena movediza. Recoge las 3 estrellas: la última está en el fondo del pozo. Sal trepando la pared y llega a la bandera.',
  explain:SOLO_EXPLICA+' Aquí la arena suelta también sirve para <b>bajar</b>: si tu reflejo de saltitos está activo, ¿cómo haces para caer cuando quieres? Piensa cuándo conviene el reflejo.',
  hint:'⬆️ Aquí ↑/W funcionan <b>de un toque</b>: cada toque corre el programa una sola vez. Para trepar toda la pared: «repetir hasta que no ¿toco pared?: subir 4». Idea: que el reflejo funcione solo mientras mantienes una tecla. Bloques nuevos: «… y …» y «¿tecla → presionada?»: si ¿piso arena suelta? y ¿tecla → presionada? → saltar. Así, quieto, la arena se cae y bajas; con → la cruzas saltando.',
  sol:[[...CTRL_HASTA,S(B('inicio'),B('siempre',{},[B('si',{},[B('saltar',{n:7})],B('op_and',{},null,null,null,{a:B('ssuelta'),b:B('stecla',{key:'ArrowRight'})}))]))]], cheat:[CTRL_TREPA],
  demo:[["ArrowRight",120],["",3],["ArrowLeft",62],["",6],["ArrowLeft",8],["",3],["ArrowLeft",69],["",6],["ArrowRight",80],["",3],["ArrowRight",24],["",3],["ArrowRight",16],["",2],["ArrowLeft",40],["ArrowLeft",46],["ArrowLeft+ArrowUp",2],["ArrowLeft",75],["ArrowLeft",21]], map:SMAP.ds2},
 {world:'pradera',solo:true,id:'ps3',title:'El camino de las cajas',chips:['solo','vertical','caja','botón','llave','resorte'],newBlocks:[],players:1,
  goal:'⭐ Abre el camino paso a paso: caja al botón, reja, resorte, llave, puerta y bandera. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Un camino <b>en orden</b>: lleva la <b>caja</b> al <b>botón</b> para abrir la reja, rebota en el resorte, apaga al slime, coge la <b>llave</b> y llévala hasta la <b>puerta</b>. Si te saltas un paso, no puedes seguir.',
  hint:'Espacio coge y suelta la caja: suéltala encima del botón. Arriba, golpea al slime con X, coge la llave y no la sueltes mientras rebotas: la puerta se abre cuando llegas con ella.',
  sol:[CTRL],
  demo:[["ArrowRight",30],["",2],["ArrowLeft",8],["",2],["Space",2],["",4],["ArrowRight",30],["",2],["ArrowRight",16],["",2],["Space",2],["",10],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",8],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",17],["KeyX",1],["",2],["ArrowLeft",8],["",2],["Space",2],["",4],["ArrowLeft",8],["",2],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",8],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2]],
  map:SMAP.ps3},
 //FIN_ps3
 {world:'cueva',solo:true,dark:true,lamp:true,bateria:600,tiempo:{A:120},id:'cs3',title:'La mina a oscuras',chips:['solo','vertical','cuerda','linterna con temporizador','botón con reloj'],newBlocks:[],players:1,
  goal:'⭐ Baja por la mina a oscuras hasta la bandera. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' La mina está <b>a oscuras</b>: prende tu <b>linterna</b>, pero cuida la <b>batería</b> 🔋 (se recarga cuando la apagas). Baja por las <b>cuerdas</b> y salta antes de que se acaben. El <b>botón con reloj</b> abre la trampilla solo un rato: ¡corre! Al final hay un <b>puente de cristal</b> 💎: solo existe mientras tu linterna lo alumbra.',
  hint:'Linterna con temporizador: L → linterna → esperar 3 segundos → linterna. En la cuerda, suelta las flechas para bajar despacio y salta hacia la plataforma. Pisa el botón y corre (Shift) hasta la trampilla antes de que se cierre. Abajo, toca L justo antes del puente de cristal 💎.',
  sol:[CTRL_RUN_T], cheat:[CTRL_RUN],
  demo:[["KeyL",2],["ArrowRight",38],["",120],["ArrowRight+ArrowUp",10],["ArrowRight",30],["",5],["ArrowUp",30],["",2],["ArrowUp",16],["",2],["ShiftLeft",3],["",34],["ArrowLeft",8],["",2],["ArrowLeft",3],["",2],["ShiftLeft",30],["",52],["ArrowLeft",30],["",2],["ArrowLeft",8],["",2],["ArrowUp",16],["",2],["ArrowLeft+ArrowUp",16],["",2],["ArrowLeft+KeyL",1],["ArrowLeft",80]],
  map:SMAP.cs3},
 //FIN_cs3
 {world:'hielo',solo:true,dark:true,lamp:true,id:'hs3',title:'Cueva de hielo',chips:['solo','vertical','viento','linterna','por siempre'],newBlocks:[],players:1,
  zonas:[{de:3,a:16,r0:1,r1:6,congela:true,aviso:'🌨️ Tormenta de nieve: tus teclas no responden. ¡Solo sigue lo que ya está corriendo!'}],
  goal:'⭐ Sube con el viento y cruza la tormenta de nieve hasta la bandera. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' La cueva está <b>oscura</b> (prende tu linterna) y el <b>viento</b> te sube. En el piso del medio hay una <b>tormenta de nieve</b>: ahí tus teclas no arrancan nada nuevo, solo sigue lo que <b>ya está corriendo</b>. Y el piso tiene pozos con pinchos.',
  hint:'Antes de entrar a la tormenta, arranca un «por siempre: saltar 12 y mover 5» con una tecla (por ejemplo G). El robot cruza saltando solo hasta la bandera.',
  sol:[[...CTRL_DJ,S(B('tecla',{key:'KeyG'}),B('siempre',{},[B('saltar',{n:12}),B('mover',{n:5})]))]], cheat:[CTRL_DJ],
  demo:[["KeyL",2],["",2],["ArrowLeft",60],["",64],["ArrowLeft+ArrowUp",60],["",2],["ArrowLeft+ArrowUp",30],["",2],["ArrowRight",16],["",2],["KeyG",2],["",300]],
  map:SMAP.hs3},
 //FIN_hs3
 {world:'fabrica',solo:true,id:'fs3',title:'Fábrica de colores',chips:['solo','vertical','si / si no','caja de color'],newBlocks:['scajaroja'],extra:['siempre','sisino','si','inicio'],players:1,
  zonas:[{de:0,a:20,r0:5,r1:8.5,congela:true,aviso:'🧲 Sala de clasificación: aquí tus teclas no arrancan nada nuevo. ¡Tu robot decide solo con lo que ya está corriendo!'}],
  goal:'⭐ Coge la caja, baja a la sala de clasificación y deja que tu robot elija la salida según el color. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' La caja sale <b>roja o azul al azar</b> cada vez que juegas: no se puede memorizar. En la <b>sala de clasificación</b> tus teclas no arrancan nada nuevo: la barrera <b>roja</b> (izquierda) solo deja pasar a quien lleva una caja roja, y la <b>azul</b> (derecha) a quien lleva una azul. Sensor nuevo: <b>«¿llevo caja roja?»</b>.',
  hint:'Antes de bajar, arranca con una tecla (por ejemplo M): «por siempre: si ¿llevo caja roja? entonces mover -4, si no mover 4». Si sales por la izquierda, abajo usa Shift para correr hasta la bandera.',
  sol:[[...CTRL_ALL,S(B('tecla',{key:'KeyM'}),B('siempre',{},[B('sisino',{},[B('mover',{n:-4})],B('scajaroja'),[B('mover',{n:4})])]))]], cheat:[CTRL_ALL],
  demo:[["ArrowRight",8],["",4],["Space",2],["",4],["ArrowRight",30],["",4],["ArrowRight",28],["",2],["KeyM",2],["",100],["ShiftLeft",200]],
  map:SMAP.fs3},
 //FIN_fs3
 {world:'desierto',solo:true,trepar:true,mecProg:true,dark:true,lamp:true,pulso:['ArrowUp','KeyW'],monitor:['spared','sviento'],id:'ds3',title:'Templo oscuro',chips:['solo','vertical','repetir hasta que','apagón','trepar automático'],newBlocks:[],extra:['sviento','hasta','op_not','inicio','siempre','si'],players:1,
  zonas:[{de:0,a:8,r0:12.6,r1:21.9,apagon:true,aviso:'⚡ Apagón en la pared del templo: aquí se cortan los programas que arrancó una tecla. ¡Solo sigue lo que arrancó con ▶!'}],
  goal:'⭐ Sube por el templo a oscuras: trepa la pared y sube por la corriente de aire hasta la bandera. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' El templo está <b>oscuro</b>: prende tu linterna. ⚡ En la pared trepable hay un <b>apagón</b>: apenas te despegas del suelo se corta todo programa que arrancó una <b>tecla</b>, así que tu ↑ no sirve ahí. Solo sigue lo que arrancó con <b>«al hacer clic en ▶»</b>: programa un <b>trepar automático</b>. En el Desierto el <b>viento no te sube solo</b>: dentro de él, «subir» funciona sin límite, y W corre <b>una vez por pulsación</b>. Usa <b>«repetir hasta que»</b> con el sensor de la pared y con el sensor <b>«¿hay viento?»</b>.',
  hint:'«al hacer clic en ▶» → «por siempre» → «si ¿toco pared? entonces repetir hasta que no ¿toco pared?: subir 4». Camina hasta la pared: tu robot sube solo. Arriba, muévete hacia la plataforma. W: «repetir hasta que no ¿hay viento?: subir 4».',
  sol:[[...CTRL_HASTA,S(B('tecla',{key:'KeyW'}),B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('sviento')}))),S(B('inicio'),B('siempre',{},[B('si',{},[B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('spared')}))],B('spared'))]))]], cheat:[[...CTRL_HASTA,S(B('tecla',{key:'KeyW'}),B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('sviento')})))]],
  demo:[["KeyL",2],["ArrowRight",40],["",2],["ArrowUp",2],["",80],["ArrowRight",30],["",4],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",16],["",2],["KeyW",2],["",106],["ArrowRight",30],["",2],["ArrowRight",30],["",2]],
  map:SMAP.ds3},
 //FIN_ds3
 //FIN_SOLO
];
(function(){
  for(const lv of SLEVELS){
    const i=LEVELS.findIndex(l=>l.world===lv.world&&l.boss); if(i<0) continue;
    const jefe=LEVELS[i]; lv.blocks=[...jefe.blocks,...lv.newBlocks.filter(b=>!jefe.blocks.includes(b))];
    if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];
    LEVELS.splice(i,0,lv);
  }
})();
