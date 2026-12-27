"use strict";
const GAMES={
  robo:{id:'robo',name:'Robo Misiones',grade:'8.º EGB',tag:'Juego 1',color:'#0a84ff',desc:'Plataformas con 4 mundos y jefes: programa cada habilidad de tu robot y juega con el teclado.',levels:LEVELS,worlds:WORLDS,free:FREE},
  robo2:{id:'robo2',name:'Robo Misiones 2 · Piloto automático',grade:'8.º EGB',tag:'Juego 2',color:'#0062cc',desc:'Tu robot se mueve solo: bucles, tiempos, sensores y decisiones.',levels:LEVELS2,worlds:WORLDS,free:FREE2},
  brawl:{id:'brawl',name:'Brawl Bots',grade:'10.º EGB',color:'#bf5af2',desc:'Arena con orbes de energía: programa la inteligencia de tu robot y de tu equipo.',levels:BLEVELS,worlds:BWORLDS,free:BFREE},
  futbol:{id:'futbol',name:'Fútbol Bots',grade:'1.º BGU',color:'#ff9f0a',desc:'Robots futbolistas: coordenadas, ángulos, estados y bloques con parámetros.',levels:FLEVELS,worlds:FWORLDS,free:FFREE},
  ciudad:{id:'ciudad',name:'Ciudad Tycoon',grade:'3.º BGU',color:'#5e5ce6',desc:'Automatiza una ciudad con sensores reales y mira el código Arduino de tus bloques.',levels:CLEVELS,worlds:CWORLDS,free:CFREE},
  mina:{id:'mina',name:'Mina Bot',grade:'9.º EGB',tag:'Juego 1',color:'#a2845e',desc:'Mina en cuadrícula para 1 o 2 jugadores: pica, construye y fabrica con el teclado; variables y operadores.',levels:MLEVELS,worlds:MWORLDS,free:MFREE},
  // taller de Aprende (44-aprende-taller.js): no sale en la portada ni en GAME_ORDER; se abre desde cada lección
  apr:{id:'apr',name:'Taller de Aprende',grade:'8.º EGB',color:'#2f7d6d',desc:'Ejercicios con bloques de cada lección.',levels:APLEVELS,worlds:APWORLDS,free:APFREE},
  cocina:{id:'cocina',name:'Cocina Bot',grade:'9.º EGB',color:'#c9772b',desc:'Restaurante ecuatoriano para 2: programen a sus robots cocineros y sirvan los pedidos en equipo.',levels:KLEVELS,worlds:KWORLDS,free:KFREE},
  huerto:{id:'huerto',name:'Huerto Bot',grade:'9.º EGB',tag:'Juego 2',color:'#30b94d',desc:'Automatiza una granja con un dron: bucles, variables y operadores.',levels:HLEVELS,worlds:HWORLDS,free:HFREE},
};
const SOON=[['2.º BGU','Robo Royale','Isla que se cierra: listas, caminos y estrategia.','#ff453a']];
const GL=()=>GAMES[GAME].levels;
/* Diciembre 2026 (pedido del profesor): la app es SOLO Robo Misiones. Los demás juegos siguen en el código
   y en las pruebas, pero no salen en la portada (ver docs/JUEGOS-PAUSADOS.md). Para volver a mostrarlos,
   pásalos de JUEGOS_PAUSADOS a GAME_ORDER y pon SOLO_ROBO en false. */
const SOLO_ROBO=true;
const JUEGOS_PAUSADOS=['robo2','mina','huerto','brawl','futbol','ciudad','cocina'];
const GAME_ORDER=SOLO_ROBO?['robo']:['robo','robo2','mina','huerto','brawl','futbol','ciudad'];
// portada: una tarjeta por juego con su imagen (una escena del propio juego) y su nombre
const SOON_DESPUES='futbol';   // Robo Royale va después de Fútbol Bots
const PORTADA={robo:{id:'p2',cam:0,robot:4},robo2:{i:0},mina:{i:3},huerto:{i:4},brawl:{i:3},futbol:{i:4},ciudad:{i:6},cocina:{i:2}};
const DIBUJO={huerto:()=>hbDraw(),brawl:()=>brDraw(),futbol:()=>fuDraw(),ciudad:()=>ctDraw(),mina:()=>mnDraw(),cocina:()=>coDraw()};
function renderCourses(){
  if(SOLO_ROBO&&typeof renderBienvenida==='function'){ GAME='robo'; renderBienvenida(); return; }
  const c=$('courses'); c.innerHTML='';
  const tarjeta=g=>{
    const b=document.createElement('button'); b.className='course'; b.style.setProperty('--cc',g.color);
    const done=g.levels.filter(l=>store.done[l.id]).length, pct=Math.round(100*done/Math.max(1,g.levels.length));
    b.innerHTML=`<canvas class="ccover" data-g="${g.id}" aria-hidden="true"></canvas><span class="cname">${g.name}</span><span class="cdesc">${g.desc}</span><span class="cprog"><i style="width:${pct}%"></i></span><span class="cdesc"><b>${done}/${g.levels.length}</b> misiones</span>`;
    b.onclick=()=>{GAME=g.id; MAPA.mundo=null; renderMap(); show('map');};
    c.appendChild(b);
  };
  for(const k of GAME_ORDER){
    tarjeta(GAMES[k]);
    if(k===SOON_DESPUES) for(const [,n,d,col] of SOON){const b=document.createElement('div'); b.className='course soon'; b.style.setProperty('--cc',col); b.innerHTML=`<span class="ccover pronto">🏝️</span><span class="cname">${n}</span><span class="cdesc">${d}</span><span class="cdesc">Próximamente</span>`; c.appendChild(b);}
  }
  pintarPortadas();
}
// dibuja una escena de cada juego en su tarjeta (sin tocar lo que el alumno estaba jugando)
function pintarPortadas(){
  const antes={GAME,level,levelIndex,camX,camY,playing,won,ctx,theme};
  for(const cv of document.querySelectorAll('#courses canvas.ccover')){
    const g=GAMES[cv.dataset.g]; if(!g) continue;
    try{
      const pi=g.id==='robo'&&typeof imgIlus==='function'&&imgIlus('portada_robo');   // portada en acuarela (paquete 3)
      if(pi){ cv.width=Math.round(400*DPR); cv.height=Math.round(240*DPR); const c=cv.getContext('2d'), sw=pi.naturalHeight*400/240;
        c.drawImage(pi,(pi.naturalWidth-sw)/2,0,sw,pi.naturalHeight,0,0,cv.width,cv.height); continue; }
      const conf=PORTADA[g.id]||{}, L=g.levels, lv=L.find(l=>l.id===conf.id)||L[conf.i||0]||L[0];
      GAME=g.id; level=lv; levelIndex=L.indexOf(lv); loadLevelWorld(lv);
      if(conf.robot!=null) players.forEach((p,k)=>{p.x=(conf.robot+k)*T+7; p.facing=1;});
      if(conf.cam!=null) camX=Math.min(conf.cam*T,Math.max(0,GW*T-W));
      cv.width=Math.round(400*DPR); cv.height=Math.round(240*DPR);
      ctx=cv.getContext('2d'); ctx.setTransform(DPR/2,0,0,DPR/2,0,0); playing=true; won=false;
      (DIBUJO[g.id]||drawWorld)();
    }catch(e){ console.warn('portada',g.id,e); }
  }
  ({GAME,level,levelIndex,camX,camY,playing,won,ctx,theme}=antes);
}
setTimeout(()=>{ if($('home').classList.contains('active')&&!SOLO_ROBO) pintarPortadas(); },700);
setTimeout(()=>{ if($('home').classList.contains('active')&&!SOLO_ROBO) pintarPortadas(); },2000);
renderCourses();
/* Juegos en preparación (plan de juegos para 2, diciembre 2026): no salen en la portada, pero se abren con
   ?juego=brawl en la dirección, para que el profesor los pruebe antes de mostrarlos a un curso. */
(function(){ try{ const q=new URLSearchParams(location.search).get('juego'); if(q&&GAMES[q]&&q!=='apr'){ GAME=q; if(typeof MAPA!=='undefined') MAPA.mundo=null; renderMap(); show('map'); } }catch(e){} })();
/* La página publicada (portada/ e index.html de la raíz): «← Juegos» vuelve a la portada y ?panel abre el panel del profe.
   Con el archivo suelto (doble clic) no hay portada, así que el enlace no sale. */
{ const raiz=location.pathname.split('/aprende-a-programar/dist/'), web=/^https?:$/.test(location.protocol)&&raiz.length>1;
  if(web) $('aJuegos').href=raiz[0]+'/'; $('aJuegos').classList.toggle('oculto',!web); }
if(SERVIDOR&&/[?&]panel\b/.test(location.search)) abrirPanel();
$('mapBack').onclick=()=>{renderCourses();show('home');};
/* --- portada --- */
const hc=$('homeCanvas'); hc.width=640*DPR; hc.height=240*DPR; const hctx=hc.getContext('2d');
const homeBots=[{i:0,x:200,y:166,w:26,h:34,facing:1,onGround:true,moving:true,walkT:0,hitT:0,inv:0,color:PCOLORS[0]},{i:1,x:250,y:166,w:26,h:34,facing:1,onGround:true,moving:true,walkT:10,hitT:0,inv:0,color:PCOLORS[1]}];
const homeSlime={x:470,y:174,w:32,h:26,dir:-1,alive:true};
function drawHome(){
  ctx=hctx; ctx.setTransform(DPR,0,0,DPR,0,0);
  theme=WORLDS.pradera;
  const far=spr('bg_meadow_far_2'), near=spr('bg_meadow_near_2'), fi=typeof fondoIlus==='function'&&fondoIlus();
  if(fi){ const w=fi.ancho*640/W*0.9, h=H*640/W*0.9, dx=(frame*0.15)%w;   // acuarela de la pradera, se desliza lento
    for(let k=0;k*w-dx<640;k++){const x=k*w-dx; if(k%2){ctx.save(); ctx.translate(x+w,0); ctx.scale(-1,1); ctx.drawImage(fi.cv,0,-150,w,h); ctx.restore();} else ctx.drawImage(fi.cv,x,-150,w,h);}
  } else if(sprReady(far)&&sprReady(near)){
    ctx.drawImage(far,0,-110,640,384);
    const dx=(frame*0.4)%640; ctx.drawImage(near,-dx,-110,640,384); ctx.drawImage(near,640-dx,-110,640,384);
  } else { ctx.drawImage(BG.pradera,0,0,W,H,0,-120,640,384); cloud((frame*0.2)%760-80,50,.9); cloud((frame*0.14+400)%760-80,80,.7); }
  const top=spr('tile_meadow_top'), fill=spr('tile_meadow_fill'), off=(frame*1.2)%40;
  for(let c=-1;c<17;c++){ const x=c*40-off;
    if(sprReady(top)&&sprReady(fill)){ctx.drawImage(top,x,200,40,40);}
    else {ctx.fillStyle='#b0773f';ctx.fillRect(x,200,40,40);ctx.fillStyle='#5ac83a';ctx.fillRect(x,200,40,11);} }
  const s={x:360,y:120,got:false}; const b=Math.sin(frame*0.08)*4;
  ctx.fillStyle='rgba(255,214,10,.25)';circ(s.x,s.y+b,20);ctx.fill();ctx.fillStyle='#ffd60a';ctx.strokeStyle='#e0a800';ctx.lineWidth=2;starPath(s.x,s.y+b,14,6);ctx.fill();ctx.stroke();
  const ph=(frame%200)/200;
  homeBots[0].walkT++; homeBots[1].walkT++;
  homeBots[0].y=166-Math.max(0,Math.sin(ph*Math.PI*4))*22; homeBots[0].onGround=homeBots[0].y>=165;
  homeBots[1].hitT=frame%90<14?14-frame%90:0;
  drawRobot(homeBots[0]); drawRobot(homeBots[1]); drawEnemy(homeSlime);
  ctx=gctx;
}

/* --- bucle principal --- */
gctx.setTransform(DPR,0,0,DPR,0,0);
/* Paso fijo: el juego da 60 pasos por segundo en cualquier compu. Antes daba un paso por cuadro pintado:
   si la PC pintaba 40 cuadros, todo iba en cámara lenta; en un monitor de 144 Hz iba 2,4 veces más rápido. */
const PASO_MS=1000/60, MAX_PASOS=4;
let relojAnt=-1, acumulado=0;
function pasoJuego(){
  frame++;
  if(!$('level').classList.contains('active')) return;
  if(playing&&!won) (GAME==='huerto'?hbUpdate:GAME==='brawl'?brUpdate:GAME==='futbol'?fuUpdate:GAME==='ciudad'?ctUpdate:GAME==='mina'?mnUpdate:GAME==='cocina'?coUpdate:GAME==='apr'?apUpdate:update)();
  else if(won){for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.05;q.life--;}parts=parts.filter(q=>q.life>0);}
}
function loop(t){
  if(typeof t!=='number') t=performance.now();
  if(relojAnt<0) relojAnt=t-PASO_MS;
  acumulado+=Math.min(t-relojAnt,250); relojAnt=t;   // tras una pausa larga (pestaña oculta) no intenta recuperar todo
  let pasos=0;
  while(acumulado>=PASO_MS-0.5&&pasos<MAX_PASOS){ pasoJuego(); acumulado-=PASO_MS; pasos++; }
  if(pasos===MAX_PASOS) acumulado=Math.min(acumulado,PASO_MS);   // compu muy lenta: mejor ir un poco lento que trabarse
  if(acumulado<0) acumulado=0;
  if(pasos){   // sin paso nuevo, el dibujo sería igual: no se repite
    if($('level').classList.contains('active')){
      ctx=gctx; ctx.setTransform(DPR,0,0,DPR,0,0); (GAME==='huerto'?hbDraw:GAME==='brawl'?brDraw:GAME==='futbol'?fuDraw:GAME==='ciudad'?ctDraw:GAME==='mina'?mnDraw:GAME==='cocina'?coDraw:GAME==='apr'?apDraw:drawWorld)();
    } else if($('home').classList.contains('active')&&!hc.hidden) drawHome();
  }
  requestAnimationFrame(loop);
}
loadWorld(LEVELS[0]);
loop();
