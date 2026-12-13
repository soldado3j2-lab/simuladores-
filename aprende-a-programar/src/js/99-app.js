"use strict";
const GAMES={
  robo:{id:'robo',name:'Robo Misiones',grade:'8.º EGB',tag:'Juego 1',color:'#0a84ff',desc:'Plataformas con 4 mundos y jefes: programa cada habilidad de tu robot y juega con el teclado.',levels:LEVELS,worlds:WORLDS,free:FREE},
  robo2:{id:'robo2',name:'Robo Misiones 2 · Piloto automático',grade:'8.º EGB',tag:'Juego 2',color:'#0062cc',desc:'Tu robot se mueve solo: bucles, tiempos, sensores y decisiones.',levels:LEVELS2,worlds:WORLDS,free:FREE2},
  brawl:{id:'brawl',name:'Brawl Bots',grade:'10.º EGB',color:'#bf5af2',desc:'Arena con orbes de energía: programa la inteligencia de tu robot y de tu equipo.',levels:BLEVELS,worlds:BWORLDS,free:BFREE},
  futbol:{id:'futbol',name:'Fútbol Bots',grade:'1.º BGU',color:'#ff9f0a',desc:'Robots futbolistas: coordenadas, ángulos, estados y bloques con parámetros.',levels:FLEVELS,worlds:FWORLDS,free:FFREE},
  ciudad:{id:'ciudad',name:'Ciudad Tycoon',grade:'3.º BGU',color:'#5e5ce6',desc:'Automatiza una ciudad con sensores reales y mira el código Arduino de tus bloques.',levels:CLEVELS,worlds:CWORLDS,free:CFREE},
  mina:{id:'mina',name:'Mina Bot',grade:'9.º EGB',tag:'Juego 1',color:'#a2845e',desc:'Mina en cuadrícula para 1 o 2 jugadores: pica, construye y fabrica con el teclado; variables y operadores.',levels:MLEVELS,worlds:MWORLDS,free:MFREE},
  huerto:{id:'huerto',name:'Huerto Bot',grade:'9.º EGB',tag:'Juego 2',color:'#30b94d',desc:'Automatiza una granja con un dron: bucles, variables y operadores.',levels:HLEVELS,worlds:HWORLDS,free:HFREE},
};
const SOON=[['2.º BGU','Robo Royale','Isla que se cierra: listas, caminos y estrategia.','#ff453a']];
const GL=()=>GAMES[GAME].levels;
const GAME_ORDER=['robo','robo2','mina','huerto','brawl','futbol','ciudad'];
function renderCourses(){
  const c=$('courses'); c.innerHTML='';
  for(const g of GAME_ORDER.map(k=>GAMES[k])){
    const b=document.createElement('button'); b.className='course'; b.style.setProperty('--cc',g.color);
    const done=g.levels.filter(l=>store.done[l.id]).length;
    b.innerHTML=`<span class="cgrade">${g.grade}</span>${g.tag?`<span class="ctag">${g.tag}</span>`:''}<span class="cname">${g.name}</span><span class="cdesc">${g.desc}</span><span class="cdesc"><b>${done}/${g.levels.length}</b> misiones completadas</span>`;
    b.onclick=()=>{GAME=g.id; MAPA.mundo=null; renderMap(); show('map');};
    c.appendChild(b);
  }
  for(const [gr,n,d,col] of SOON){const b=document.createElement('div'); b.className='course soon'; b.style.setProperty('--cc',col); b.innerHTML=`<span class="cgrade">${gr}</span><span class="cname">${n}</span><span class="cdesc">${d}</span><span class="cdesc">Próximamente</span>`; c.appendChild(b);}
  const RANK=['8.º EGB','9.º EGB','10.º EGB','1.º BGU','2.º BGU','3.º BGU'], rk=e=>RANK.indexOf(e.querySelector('.cgrade').textContent);
  [...c.children].sort((a,b)=>rk(a)-rk(b)).forEach(e=>c.appendChild(e));
}
renderCourses();
$('mapBack').onclick=()=>{renderCourses();show('home');};
/* --- portada --- */
const hc=$('homeCanvas'); hc.width=640*DPR; hc.height=240*DPR; const hctx=hc.getContext('2d');
const homeBots=[{i:0,x:200,y:166,w:26,h:34,facing:1,onGround:true,moving:true,walkT:0,hitT:0,inv:0,color:PCOLORS[0]},{i:1,x:250,y:166,w:26,h:34,facing:1,onGround:true,moving:true,walkT:10,hitT:0,inv:0,color:PCOLORS[1]}];
const homeSlime={x:470,y:174,w:32,h:26,dir:-1,alive:true};
function drawHome(){
  ctx=hctx; ctx.setTransform(DPR,0,0,DPR,0,0);
  theme=WORLDS.pradera; ctx.drawImage(BG.pradera,0,0,W,H,0,-120,640,384);
  cloud((frame*0.2)%760-80,50,.9); cloud((frame*0.14+400)%760-80,80,.7);
  for(let c=0;c<16;c++){ctx.fillStyle='#b0773f';ctx.fillRect(c*40,200,40,40);ctx.fillStyle='#5ac83a';ctx.fillRect(c*40,200,40,11);ctx.fillStyle='#7ee05c';ctx.fillRect(c*40,200,40,4);}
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
function loop(){
  frame++;
  if($('level').classList.contains('active')){
    if(playing&&!won) (GAME==='huerto'?hbUpdate:GAME==='brawl'?brUpdate:GAME==='futbol'?fuUpdate:GAME==='ciudad'?ctUpdate:GAME==='mina'?mnUpdate:update)();
    else if(won){for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.05;q.life--;}parts=parts.filter(q=>q.life>0);}
    ctx=gctx; ctx.setTransform(DPR,0,0,DPR,0,0); (GAME==='huerto'?hbDraw:GAME==='brawl'?brDraw:GAME==='futbol'?fuDraw:GAME==='ciudad'?ctDraw:GAME==='mina'?mnDraw:drawWorld)();
  } else if($('home').classList.contains('active')) drawHome();
  requestAnimationFrame(loop);
}
loadWorld(LEVELS[0]);
loop();
