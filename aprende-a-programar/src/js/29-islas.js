"use strict";
/* =========================================================
   ROBO MISIONES · ISLAS NUEVAS (después de los 5 mundos de aprender)
   Cada isla trae UNA mecánica que el alumno programa desde cero con sensores.
   · Desierto (n:6): trepar. 'T' = pared trepable, 'U' = arena movediza.
       sensor «¿toco pared?» (spared, en 10-motor.js tocaPared) · «subir» sin
       límite mientras toca una pared · con level.trepar, «subir» solo sirve
       pegado a una pared. Monitor del sensor abajo a la izquierda.
       Jefe: Escarabajo gigante (lanza bolas de arena y rueda).
   Se carga después de 19-robo-npc.js y antes de 25-largos.js (las
   estaciones de los niveles largos se preparan al cargar ese archivo).
   ========================================================= */
WORLDS.desierto={kind:'pradera',art:'desert',n:6,name:'Desierto',color:'#d9822b',dificultad:true,
  desc:'Trepa paredes de arena: programa el sensor «¿toco pared?» desde cero',
  slime:'#c47a2c',dirt:'#c9955a',dot:'#a8743c',top:'#e8c27a',top2:'#f3d898',blk:'#b9773a',blk2:'#d08f4e',blk3:'#e6ad6c'};

/* --- controles con trepar: ↑ = si ¿toco pared? subir, si no (saltar o doble salto) --- */
const UP_TREPA=S(B('tecla',{key:'ArrowUp'}),B('sisino',{},[B('subir',{n:4})],B('spared'),[B('sisino',{},[B('saltar',{n:13})],B('ssuelo'),[B('dsalto',{n:13})])]));
const CTRL_TREPA=[...CTRL_ALL.filter(st=>!esTecla('ArrowUp')(st)),UP_TREPA];
// Desierto N1 y N2 (fase 3): ↑ de pulso; un toque trepa TODA la pared: «repetir hasta que no ¿toco pared?: subir 4»
const UP_HASTA=S(B('tecla',{key:'ArrowUp'}),B('sisino',{},[B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('spared')}))],B('spared'),[B('sisino',{},[B('saltar',{n:13})],B('ssuelo'),[B('dsalto',{n:13})])]));
const CTRL_HASTA=[...CTRL_ALL.filter(st=>!esTecla('ArrowUp')(st)),UP_HASTA];
const J1T=salto=>[...J1(salto).filter(st=>!esTecla('ArrowUp')(st)),S(B('tecla',{key:'ArrowUp'}),B('sisino',{},[B('subir',{n:4})],B('spared'),[B('saltar',{n:salto})]))];
const J2T=salto=>[...J2(salto).filter(st=>!esTecla('KeyW')(st)),S(B('tecla',{key:'KeyW'}),B('sisino',{},[B('subir',{n:4})],B('spared'),[B('saltar',{n:salto})]))];
// Fase 4: ↑ y W de un toque (pulso) en los coops: trepar toda la pared necesita «repetir hasta que no ¿toco pared?»
const UP_H=(key,salto)=>S(B('tecla',{key}),B('sisino',{},[B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('spared')}))],B('spared'),[B('saltar',{n:salto})]));
const J1H=salto=>[...J1(salto).filter(st=>!esTecla('ArrowUp')(st)),UP_H('ArrowUp',salto)];
const J2H=salto=>[...J2(salto).filter(st=>!esTecla('KeyW')(st)),UP_H('KeyW',salto)];

/* --- dibujo: pared trepable y arena movediza --- */
function tileIsla(ch,x,y,c,r){
  const des=artW()==='desert', im=n=>des&&typeof imgIlus==='function'?imgIlus(n):null;
  if(ch==='^'){ const cac=im('isl_cactus'); if(!cac) return false; ctx.drawImage(cac,x-2,y+2,T+4,T); return true; }   // en el Desierto los pinchos son cactus
  if(ch==='T'&&im('isl_pared_trepable')){ ctx.drawImage(im('isl_pared_trepable'),(c&1)*40,(r&1)*40,40,40,x,y,T,T); return true; }
  if(ch==='U'&&im('isl_arena_movediza')){   // el dibujo se estira sobre todo el tramo de arena
    let a=c, b=c; while(at(a-1,r)==='U') a--; while(at(b+1,r)==='U') b++;
    const n=b-a+1, A=im('isl_arena_movediza'), sw=A.width/n;
    ctx.drawImage(A,(c-a)*sw,0,sw,A.height,x,y-4,T,T+4); return true;
  }
  if(ch==='T'){
    const arriba=at(c,r-1)!=='T', h=hash(c,r);
    ctx.fillStyle='#c98a4b'; ctx.fillRect(x,y,T,T);
    ctx.fillStyle='#dba467'; ctx.fillRect(x+3,y+(arriba?5:0),T-6,T-(arriba?5:0));
    if(arriba){ctx.fillStyle='#e9c48a'; ctx.fillRect(x,y,T,6);}
    ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x,y+T/2+(h%5)); ctx.lineTo(x+T,y+T/2+(h%5)); ctx.stroke();
    // agarraderas talladas: así se ve que se puede trepar
    ctx.fillStyle='#7a4a22';
    for(const [a,b] of [[9,10],[27,20],[13,30]]){ rr(x+a-4,y+b-2,9,5,2); ctx.fill(); }
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; ctx.strokeRect(x+1,y+(arriba?1:0),T-2,T-(arriba?1:0));
    return true;
  }
  if(ch==='U'){
    const sup=at(c,r-1)!=='U';
    ctx.fillStyle='#d9a55a'; ctx.fillRect(x,y,T,T);
    ctx.fillStyle='#c48b44'; for(let k=0;k<3;k++){const o=(frame*0.4+k*14+c*7)%T; ctx.beginPath(); ctx.ellipse(x+T/2,y+10+k*10,Math.max(2,o/2.2),2,0,0,Math.PI*2); ctx.fill();}
    if(sup){ctx.fillStyle='#f0cf8c'; ctx.beginPath(); ctx.moveTo(x,y+4); for(let k=0;k<=8;k++) ctx.lineTo(x+k*5,y+3+Math.sin(frame*0.06+(x+k*5)*0.2)*2); ctx.lineTo(x+T,y+8); ctx.lineTo(x,y+8); ctx.closePath(); ctx.fill();}
    return true;
  }
  return false;
}
// arena movediza: se llama por cada casilla 'U' que toca el robot (10-motor.js). En el cuadro siguiente camina lento y se hunde;
// si se hunde entero se apaga. Pegado a una pared trepable puede salir trepando.
function arenaMovediza(p,c,r){
  if(!overlap(p,{x:c*T,y:r*T+6,w:T,h:T-6})) return;
  p.arena=lt;
  let sup=r; while(at(c,sup-1)==='U') sup--;
  if(p.y>=sup*T-4&&!tocaPared(p)) killPlayer(p,'arena');
}
// monitor del sensor «¿toco pared?» (el alumno primero ve el valor y luego lo usa)
function hudIslas(){
  if(!level||!players.length) return;
  const sens=level.monitor||(level.blocks&&level.blocks.includes('spared')&&level.world==='desierto'?['spared']:[]); if(!sens.length) return;
  const ps=players.filter(p=>!p.npc), filas=[]; for(const p of ps) for(const t of sens) filas.push([p,t]);
  const h=16+filas.length*22, y0=H-12-h, w=246;
  cajaPapel(10,y0,w,h,12);
  ctx.font='800 15px '+LETRA_HUD; ctx.textAlign='left';
  filas.forEach(([p,t],k)=>{const si=cond(p,{type:t}), y=y0+26+k*22;
    ctx.fillStyle='#3B2618'; ctx.fillText((ps.length>1?`J${p.i+1} `:'')+DEFS[t].parts[0],22,y);
    ctx.fillStyle=si?'#2D7D7B':'rgba(59,38,24,.45)'; rr(w-48,y-14,48,19,9); ctx.fill();
    ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(si?'sí':'no',w-24,y); ctx.textAlign='left';});
}

/* --- jefe del Desierto: Escarabajo gigante ---
   camina hacia el robot, lanza bolas de arena en arco, tiembla y RUEDA muy rápido por el suelo.
   Si choca contra una pared o un pilar queda mareado: ahí se le pega. Para esquivar la rodada,
   trepa un pilar (o sáltalo). */
const JEFES_EXTRA={
  escarabajo:{w:88,h:54,hp:5,name:'Escarabajo Gigante',
    update(B,P,pcx,bcx){
      const fast=B.hp<=2;
      B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
      if(B.state==='idle'){B.state='walk';B.t=0;}
      if(B.state==='walk'){B.harm=true;B.vuln=false;B.dir=Math.sign(pcx-bcx)||1; if(Math.abs(pcx-bcx)>30) moveX(B,B.dir*1.1); if(B.t>(fast?45:65)){B.state='throw';B.t=0;B.throws=fast?3:2;}}
      else if(B.state==='throw'){ if(B.t%26===13&&B.throws>0){B.throws--; B.tiroLt=lt; shots.push({x:bcx,y:B.y+10,vx:(pcx-bcx)/42,vy:-8,g:0.38,r:10,kind:'arena'}); sfx('drop');} if(B.t>(fast?90:66)){B.state='prep';B.t=0;B.dir=Math.sign(pcx-bcx)||1;}}
      else if(B.state==='prep'){ shakeAmt=Math.max(shakeAmt,2); if(B.t>(fast?36:44)){B.state='roll';B.t=0;sfx('dash');}}
      else if(B.state==='roll'){ if(moveX(B,B.dir*(fast?7.5:6.2))){B.state='dizzy';B.t=0;shakeAmt=9;sfx('hit');burst(B.dir>0?B.x+B.w:B.x,B.y+B.h/2,'#e8c27a',20,4);} else if(lt%3===0) burst(bcx-B.dir*30,B.y+B.h,'#e8c27a',2,1.5); }
      else if(B.state==='dizzy'){B.harm=false;B.vuln=true; if(B.t>(fast?85:110)){B.state='walk';B.t=0;B.vuln=false;}}
    },
    draw(B,bcx){
      const suelo=B.y+B.h, d=B.dir||-1;
      ctx.fillStyle='rgba(59,38,24,.22)'; ctx.beginPath(); ctx.ellipse(bcx,suelo,B.w/2,6,0,0,Math.PI*2); ctx.fill();
      // acuarela (mira a la izquierda): quieto al caminar, ataque al lanzar y temblar, mareado; hecho bola se dibuja en código
      if(B.state!=='roll'&&typeof dibIlus==='function'){ const S=128; let n=B.state==='dizzy'?'mareado':(B.state==='throw'||B.state==='prep')?'ataque':'idle', sx=B.state==='prep'?Math.sin(frame*1.3)*2:0;
        if(typeof pasoJefeExtra==='function') n=pasoJefeExtra(B,'escarabajo',n);
        if(B.state==='throw'&&B.throws>0&&B.t%26<13&&typeof listoIl==='function'&&listoIl('jefe_escarabajo_lanza')) n='lanza';   // encargo 19: toma la bola antes de lanzarla
        if(typeof poseNuevaJefe==='function'){ const nv=poseNuevaJefe(B,'escarabajo'); if(nv) n=nv; }   // encargo 22
        if(dibIlus('jefe_escarabajo_'+n,bcx-S/2+sx,suelo-S+10,S,S,d>0)){ if(B.state==='dizzy') dizzyStars(bcx,B.y-4,40); return; } }
      ctx.save(); ctx.translate(bcx,suelo-B.h/2);
      if(B.state==='roll'&&typeof imgIlus==='function'&&imgIlus('jefe_escarabajo_bola')){ const D=B.h+14; ctx.rotate(B.x/22*d); ctx.drawImage(imgIlus('jefe_escarabajo_bola'),-D/2,-D/2,D,D); ctx.restore(); return; }   // encargo 17
      if(B.state==='roll'){ // hecho bola
        ctx.rotate(B.x/22*d); ctx.fillStyle='#2f6f6a'; circ(0,0,B.h/2+2); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=3; ctx.stroke();
        ctx.strokeStyle='#5fa59b'; ctx.lineWidth=4; for(let k=0;k<3;k++){ctx.beginPath(); ctx.arc(0,0,B.h/2-8-k*6,k,k+2.2); ctx.stroke();}
        ctx.restore(); return;
      }
      if(B.state==='prep') ctx.translate(Math.sin(frame*1.3)*2,0);
      ctx.scale(-d,1);   // el dibujo mira a la izquierda
      ctx.strokeStyle='#3B2618'; ctx.lineWidth=3; ctx.lineCap='round';
      const paso=B.state==='walk'?Math.sin(frame*0.3)*5:0;
      for(const [lx,s] of [[-24,1],[0,-1],[24,1]]){ctx.beginPath(); ctx.moveTo(lx,8); ctx.lineTo(lx-8+paso*s,B.h/2); ctx.stroke();}
      ctx.fillStyle='#2f6f6a'; ctx.beginPath(); ctx.ellipse(8,-2,B.w/2-6,B.h/2,0,Math.PI,0); ctx.lineTo(B.w/2,10); ctx.lineTo(-B.w/2+14,10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle='#5fa59b'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(8,-B.h/2+2); ctx.lineTo(8,8); ctx.stroke(); ctx.beginPath(); ctx.ellipse(-6,-12,10,5,-0.5,0,Math.PI*2); ctx.stroke();
      ctx.fillStyle='#24504b'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=3; circ(-B.w/2+8,2,14); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#e9c48a'; ctx.beginPath(); ctx.moveTo(-B.w/2,-4); ctx.quadraticCurveTo(-B.w/2-14,-22,-B.w/2-4,-30); ctx.quadraticCurveTo(-B.w/2-4,-16,-B.w/2+6,-8); ctx.closePath(); ctx.fill(); ctx.stroke();
      if(B.state==='dizzy'){ctx.strokeStyle='#fff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(-B.w/2+5,0,4,0,Math.PI*1.6); ctx.stroke();}
      else {ctx.fillStyle='#fff'; circ(-B.w/2+5,-1,5); ctx.fill(); ctx.fillStyle='#1d1d1f'; circ(-B.w/2+3,-1,2.5); ctx.fill();}
      ctx.restore();
      if(B.state==='dizzy') dizzyStars(bcx,B.y-4,40);
    }}
};

/* --- niveles del Desierto --- */
const DMAP={
  d1:["....................................#.......####.........................*........................*.................", "....................................#.......####....................................................................", "....................................#.......####....*...................TT.......................TTT................", "....................................#.......####........................TT.......................TTT................", "....................................#.......####........................TT.......................TTT......T.........", "....................................#.......####....##..................TT.......................TTT......T.........", "...............*....................#.......####....##..................TT........T..............TTT......T.........", "...............................K....D.......####....##.........T........TT........T..............TTT......T.........", "..............................###...D.......####....##.........T........TT........T..............TTT......T.........", ".1....$.....##........$...W.........D...$...nnnn....##....$....T....$...TT........T.......$......TTT......T.....F...", "#################..#############################################################UUTUUU##################UUU#########", "#################..#################################################################################################"],
  d2:[".........*....................................#......####...............................................................", "..............................................#......####.............................*.................................", "........TT............................*K......#......####.........*...................................TT................", "........TT..........................T####.....#......####.......................T##########...........TT................", "........TT..........................T.........#......####.......................T.....................TT......T#........", "........TT..........................T.........#......####......T..T.............T.....................TT......T#........", "........TT........T.................T.........#......####......T..T.............T.....................TT......T#........", "........TT........T.................T.........D......####......T..T.............T.....................TT......T#........", "........TT........T.................T.........D......####......T..T.............T.....................TT......T#........", ".1......TT........T.....$...^^......T.........D..$...nnnn......T..T.......$.....T^^^^^^^^^^.....$.....TT......T#....F...", "###############UUUTUU########################################UUTUUTUU######################################UUUT#########", "########################################################################################################################"],
  dc1:["...........#........", "...........#........", "...........#........", "a..........#.......a", "T..........#.......T", "T..........#.......T", "T..........A.......T", "T......*...A.......T", "T..........A.......T", "T.12.......A....F..T", "####################", "####################"],
  dc2:["....................", "....................", "....................", ".....OO.............", "...T###.............", "...T................", "...T............T...", "...T.......*....T...", "...T............T...", "12.T............T.F.", "#########UUUU#######", "####################"],
  dc3:[".............##.....", "........T....##.....", "....T...T....##.....", "....T...T....##.....", "2...T...T...a##.....", "###############.....", "..............A.....", ".......T......A.....", ".......T..*...A.....", ".1.....T......A...F.", "####################", "####################"],
  dj:["....................", "....................", "....................", "....................", "....................", "........####........", "....................", "...T............T...", "...T............T...", "...T..1.....X...T...", "####################", "####################"],
  dd:["....................", "....................", "T................F..", "T.##################", "T...................", "T...................", "T.......*.........T.", "#################.T.", "..................T.", "..................T.", "..................T.", ".1................T.", "####################", "####################"],
};
const DLEVELS=[
 {world:'desierto',long:true,trepar:true,id:'da',title:'Paredes de arena',chips:['repetir hasta que','¿toco pared?','trepar'],reset:true,pulso:['ArrowUp'],inicio:['tecla','mover'],newBlocks:['spared','subir','bajar','hasta'],players:1,
  stations:[
   {blocks:['saltar'],titulo:'Repaso: saltar.',texto:'Bienvenido al Desierto. En el Nivel 1 tu robot empieza <b>vacío</b>: vuelve a programar lo que ya sabes. Primero, saltar.',pista:'«al presionar tecla ↑» + «saltar con fuerza 12». Mantén → y toca ↑ antes del hueco.'},
   {blocks:['coger','pegar'],titulo:'Repaso: coger y pegar.',texto:'El slime se apaga con un golpe y la llave de la repisa abre la puerta.',pista:'«al presionar tecla espacio» + «coger / soltar objeto» y «al presionar tecla X» + «pegar».'},
   {blocks:['agachar','linterna','esperar','repetir','dsalto','siempre','sisino','ssuelo'],titulo:'Repaso de la Cueva, el Hielo y la Fábrica.',texto:'Un túnel bajo y un muro alto. Agáchate para el túnel y usa el doble salto para el muro. Ojo: en el Desierto la tecla ↑ corre su programa <b>una vez por toque</b>, aunque la mantengas.',pista:'«↓» + «agacharse». Cambia tu ↑: «si ¿tocando el suelo? entonces saltar 13, si no doble salto 13».'},
   {blocks:['spared'],titulo:'Sensor nuevo: ¿toco pared?',texto:'Las paredes con <b>agarraderas</b> se pueden trepar. Mira el <b>monitor</b> de abajo a la izquierda: dice <b>sí</b> cuando tu robot toca una pared trepable con un costado y <b>no</b> cuando no la toca. Acércate a la pared y aléjate: mira cómo cambia.',pista:'No tienes que programar nada todavía: camina hacia la pared baja y mira el monitor. Cuando entiendas cuándo dice «sí», sigue a la siguiente 🧩.'},
   {blocks:['subir','bajar','hasta'],titulo:'Trepar: repetir hasta que.',texto:'Esa pared es altísima: ni con doble salto llegas. «subir» mueve al robot recto hacia arriba, pero en el Desierto <b>solo funciona pegado a una pared trepable</b>. Como ↑ corre una vez por toque, necesitas un <b>bucle</b>… ¿cuántas vueltas? ¡Cada pared mide distinto! «<b>repetir hasta que</b>» repite hasta que su pregunta sea verdadera: «repetir hasta que no ¿toco pared?: subir 4» trepa cualquier pared. La arena movediza te hunde: ¡no te quedes quieto!',pista:'Cambia tu ↑: «si ¿toco pared? entonces repetir hasta que ⟨no ⟨¿toco pared?⟩⟩: subir 4, si no (tu salto)». Mantén → pegado a la pared y toca ↑ una vez.'},
   {}],
  goal:'🏜️ Cruza el desierto hasta la bandera. En cada 🧩 aprendes algo nuevo.',
  explain:'Tu robot empieza <b>vacío</b>: en el Nivel 1 de cada mundo vuelves a programar todo, desde moverte. En este mundo aprendes a <b>trepar</b> con un sensor nuevo.',
  hint:'Arrastra «al presionar tecla →» y engánchale «mover 5 pasos»; haz otro con ← y «mover -5 pasos». Pulsa ▶ Jugar y camina hasta la primera 🧩.',
  sol:[CTRL_HASTA], cheat:[CTRL_TREPA],
  demo:[["ArrowRight",72],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",23],["",5],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",37],["",3],["KeyX",1],["ArrowRight",24],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",13],["Space",2],["",6],["ArrowRight",56],["",3],["ArrowRight",40],["",3],["ArrowDown+ArrowRight",95],["",3],["ArrowRight",8],["",3],["ArrowRight+ArrowUp",5],["ArrowRight",14],["ArrowRight+ArrowUp",8],["ArrowRight",44],["",2],["ArrowLeft",6],["",3],["ArrowRight",40],["",3],["ArrowRight+ArrowUp",18],["ArrowRight",5],["",2],["ArrowRight",25],["",3],["ArrowRight",40],["",3],["ArrowRight+ArrowUp",79],["ArrowRight",5],["",2],["ArrowRight",33],["",3],["ArrowRight",24],["",3],["ArrowRight+ArrowUp",26],["ArrowRight",2],["ArrowRight+ArrowUp",20],["ArrowRight",5],["",2],["ArrowRight+ArrowUp",17],["ArrowRight",23],["",16],["ArrowRight",73],["",3],["ArrowRight+ArrowUp",79],["ArrowRight",5],["",2],["ArrowRight",13],["ArrowRight+KeyX",1],["ArrowRight",19],["",3],["ArrowRight",16],["",3],["ArrowRight+ArrowUp",12],["ArrowRight",2],["ArrowRight+ArrowUp",25],["ArrowRight",3],["ArrowRight+ArrowUp",30],["ArrowRight",5],["",2],["ArrowRight",40]],
  map:DMAP.d1},
 {world:'desierto',long:true,trepar:true,pulso:['ArrowUp'],id:'db',reset:true,title:'La gran duna',chips:['todo junto','trepar','arena movediza'],newBlocks:[],players:1,
  stations:[{},{},{},{}],
  goal:'🐪 Cruza la gran duna: paredes altísimas, arena movediza, una llave en lo alto y un puente sobre pinchos.',
  explain:'Aquí no hay bloques nuevos. Tu robot empieza <b>vacío</b> otra vez: arma de nuevo tus controles y tu trepar con «repetir hasta que» y el sensor «¿toco pared?»: las paredes tienen alturas distintas. Mira el monitor de abajo si dudas.',
  hint:'↑: «si ¿toco pared? entonces repetir hasta que no ¿toco pared?: subir 4, si no (si ¿tocando el suelo? saltar 13, si no doble salto 13)». La llave está arriba de la pared con repisa. El puente sobre los pinchos se alcanza trepando.',
  sol:[CTRL_HASTA], cheat:[CTRL_TREPA],
  demo:[["ArrowRight",48],["",3],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",77],["ArrowRight",5],["",2],["ArrowRight",25],["",3],["ArrowRight",24],["",3],["ArrowRight+ArrowUp",23],["ArrowRight",1],["ArrowRight+ArrowUp",10],["ArrowRight",5],["",2],["ArrowRight+ArrowUp",17],["ArrowRight",15],["",24],["ArrowRight",33],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",22],["",6],["ArrowRight",33],["",3],["ArrowRight+ArrowUp",69],["ArrowRight",5],["",2],["ArrowRight+KeyX",1],["ArrowRight",24],["",3],["Space",2],["",6],["ArrowRight",40],["",3],["ArrowRight",48],["",3],["ArrowRight",16],["",3],["ArrowDown+ArrowRight",95],["",3],["ArrowRight",16],["",3],["ArrowRight+ArrowUp",20],["ArrowRight",1],["ArrowRight+ArrowUp",15],["ArrowRight",4],["",2],["ArrowRight+ArrowUp",17],["ArrowRight",9],["",19],["ArrowRight+ArrowUp",17],["ArrowRight",23],["",19],["ArrowRight",65],["",3],["ArrowRight+ArrowUp",3],["ArrowRight",1],["ArrowRight+ArrowUp",65],["ArrowRight",5],["",2],["ArrowRight",105],["",3],["ArrowRight",64],["",3],["ArrowRight+ArrowUp",79],["ArrowRight",5],["",2],["ArrowRight",25],["",3],["ArrowRight",8],["",3],["ArrowRight+ArrowUp",73]],
  map:DMAP.d2},
 {world:'desierto',trepar:true,id:'dc1',pulso:['ArrowUp','KeyW'],title:'Escaladores',chips:['cooperativo','trepar','turnos','repetir hasta que'],newBlocks:[],players:2,
  goal:'🤝 Lleven a los dos robots a la bandera. Cada torre tiene un botón arriba que abre la reja.',
  explain:'Los dos robots trepan con el sensor «¿toco pared?». Programen al robot 2 en «Jugador 2» (W A D para moverse y Q para coger). Uno sube a su torre y sostiene la reja; el otro pasa y sube a la otra torre para devolver el favor.',
  hint:'⬆️ Aquí ↑/W funcionan <b>de un toque</b>: cada toque corre el programa una sola vez. Para trepar toda la pared: «repetir hasta que no ¿toco pared?: subir 4». W del robot 2: «si ¿toco pared? → repetir hasta que no ¿toco pared?: subir 4; si no → saltar 12». 1) El robot 1 trepa la torre de la izquierda y se queda en el botón. 2) El robot 2 pasa la reja y trepa la torre de la derecha. 3) El robot 1 baja y pasa. ⭐ La estrella se alcanza con un salto.',
  sol:[J1H(12),J2H(12)], cheat:[J1T(12),J2T(12)],
  demo:[["ArrowRight+ArrowUp",17],["ArrowRight",23],["",3],["ArrowLeft",56],["ArrowLeft+ArrowUp",2],["ArrowLeft",70],["",2],["KeyD",150],["KeyD+KeyW",2],["KeyD",70],["",2],["ArrowRight",44],["ArrowRight+ArrowUp",3],["ArrowRight",81],["",3],["KeyA",22],["",40]],
  map:DMAP.dc1},
 {world:'desierto',trepar:true,id:'dc2',pulso:['ArrowUp','KeyW'],title:'Puente de cajas',chips:['cooperativo','cajas','arena movediza','repetir hasta que'],newBlocks:[],players:2,
  goal:'🤝 Crucen la arena movediza y lleven a los dos robots a la bandera.',
  explain:'Nuevo: <b>las cajas no se hunden del todo</b> en la arena movediza: quedan como piedras para pisar. Las cajas están en lo alto de dos torres. Cada uno trae una y las sueltan en la orilla de la arena para hacer un puente.',
  hint:'⬆️ Aquí ↑/W funcionan <b>de un toque</b>: cada toque corre el programa una sola vez. Para trepar toda la pared: «repetir hasta que no ¿toco pared?: subir 4». 1) Cada robot trepa una torre y coge su caja. 2) En la orilla, mirando a la arena, suelten la primera caja. 3) Párense sobre ella y suelten la segunda más adelante. 4) Salten de caja en caja. ¡En la arena caminan lento! La última pared también se trepa.',
  sol:[J1H(12),J2H(12)], cheat:[J1T(12),J2T(12)],
  demo:[["ArrowRight",16],["",3],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",7],["",2],["ArrowRight",24],["",3],["Space",2],["",6],["ArrowRight",16],["",24],["ArrowRight",1],["Space",2],["",36],["KeyD",8],["",3],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",7],["",2],["KeyD",16],["",3],["KeyQ",2],["",6],["KeyD",24],["",24],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyW",1],["",1],["KeyW",1],["",1],["KeyW",1],["",1],["KeyW",1],["",1],["KeyW",1],["",26],["KeyD",1],["KeyQ",2],["",26],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyW",1],["",1],["KeyW",1],["",1],["KeyW",1],["",1],["KeyW",1],["",26],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",7],["",17],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowUp",1],["",1],["ArrowUp",1],["",1],["ArrowUp",1],["",1],["ArrowUp",1],["",1],["ArrowUp",1],["",1],["ArrowUp",1],["",25],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowUp",1],["",1],["ArrowUp",1],["",1],["ArrowUp",1],["",1],["ArrowUp",1],["",26],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",8],["",16],["ArrowRight",16],["",3],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",7],["",2],["ArrowRight",16],["",3],["KeyD",16],["",3],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",1],["KeyD+KeyW",1],["KeyD",7],["",2],["KeyD",7],["KeyD",30],["",3]],
  map:DMAP.dc2},
 {world:'desierto',trepar:true,ayudante:1,sinTeclasJ:[1],extra:['inicio','siempre'],id:'dc3',pulso:['ArrowUp','KeyW'],title:'Trepador automático',chips:['cooperativo','programa automático','sensor','repetir hasta que'],newBlocks:[],players:2,
  goal:'🤝 Lleva al robot 1 a la bandera. El robot 2 está arriba y trabaja solo: no recibe teclas.',
  explain:'El robot 2 debe cruzar solo las paredes de arriba hasta el botón que abre la reja. Su programa empieza con <b>al hacer clic en 🏁</b> y se repite <b>por siempre</b>: que camine, y que <b>trepe cuando el sensor diga que toca pared</b>. Tú llevas al robot 1 con el teclado.',
  hint:'⬆️ Aquí ↑/W funcionan <b>de un toque</b>: cada toque corre el programa una sola vez. Para trepar toda la pared: «repetir hasta que no ¿toco pared?: subir 4». Robot 2: al hacer clic en 🏁 → por siempre [si ¿toco pared? entonces subir 3, si no mover 2]. Robot 1: trepa la pared, coge la estrella y espera junto a la reja.',
  sol:[J1H(12),[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('subir',{n:3})],B('spared'),[B('mover',{n:2})])]))]], cheat:[J1T(12),[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('subir',{n:3})],B('spared'),[B('mover',{n:2})])]))]],
  demo:[["ArrowRight",40],["",3],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",4],["",2],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",1],["ArrowRight+ArrowUp",1],["ArrowRight",9],["",2],["ArrowRight",25],["",196],["ArrowRight",31],["",3]],
  map:DMAP.dc3},
 {world:'desierto',boss:'escarabajo',trepar:true,jefeCura:true,mando:['ArrowRight','ArrowLeft','KeyX'],extra:['inicio','siempre','si','hasta','op_not'],monitor:['spared'],id:'b6',title:'Jefe: Escarabajo Gigante',chips:['jefe','trepar automático','repetir hasta que'],newBlocks:[],players:1,
  goal:'👑 Vence al Escarabajo Gigante: pégale 5 veces.',
  explain:'El escarabajo lanza bolas de arena y, cuando tiembla, <b>se hace bola y rueda</b> muy rápido. Súbete a un pilar para que pase por debajo: si choca contra el pilar queda mareado y ahí le puedes pegar. ¡Ojo! Tu mando aquí tiene solo <b>3 botones</b> (→ ← X): no hay ↑. Programa un <b>trepar automático</b>: que tu robot suba solo cuando toque un pilar.',
  hint:'Agrega: «al hacer clic en ▶» → «por siempre» → «si ¿toco pared? entonces repetir hasta que no ¿toco pared?: subir 4». Cuando tiembla, corre hacia un pilar: tu robot sube solo. Cuando quede mareado, baja caminando y pega con X.',
  sol:[[...CTRL_ALL.filter(st=>esTecla('ArrowRight')(st)||esTecla('ArrowLeft')(st)||esTecla('KeyX')(st)),S(B('inicio'),B('siempre',{},[B('si',{},[B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('spared')}))],B('spared'))]))]], cheat:[CTRL_TREPA],
  map:DMAP.dj},
 {world:'desierto',desafio:true,propio:true,noKeys:true,trepar:true,quitar:['saltar','dsalto','planear'],extra:['subir','bajar','inicio','siempre'],id:'dde',title:'El explorador solo',chips:['desafío','repetir hasta que','sensor','programa automático'],newBlocks:[],players:1,
  goal:'🪙 El teclado está apagado: tu robot debe recorrer solo los 3 pisos del desierto, coger la estrella y llegar a la bandera de arriba. Si lo logras, tu grupo gana una moneda.',
  explain:'Un <b>desafío desde cero</b>: tu robot empieza <b>vacío</b> y <b>no recibe teclas</b>. Abajo camina a la derecha, en el medio a la izquierda y arriba otra vez a la derecha. No cuentes pasos: usa <b>«repetir hasta que»</b> con el sensor «¿toco pared?» para saber cuándo cambiar de tramo.',
  hint:'«al hacer clic en 🏁» → «repetir hasta que ¿toco pared?: mover 3» → «repetir hasta que no ¿toco pared?: subir 4» → «repetir hasta que ¿toco pared?: mover -3» → otra vez trepar → «por siempre: mover 3». Un «por siempre» con «si… si no» no sirve aquí: ¡el robot tiene que cambiar de dirección!',
  sol:[[S(B('inicio'),B('hasta',{},[B('mover',{n:3})],B('spared')),B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('spared')})),B('hasta',{},[B('mover',{n:-3})],B('spared')),B('hasta',{},[B('subir',{n:4})],B('op_not',{},null,null,null,{a:B('spared')})),B('siempre',{},[B('mover',{n:3})]))]],
  map:DMAP.dd},
];
(function(){const learned=new Set(LEVELS.flatMap(l=>l.newBlocks)); for(const lv of DLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];
  if(lv.quitar) lv.blocks=lv.blocks.filter(b=>!lv.quitar.includes(b)); if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];}
  LEVELS.push(...DLEVELS);})();
