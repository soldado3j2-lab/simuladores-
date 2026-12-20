"use strict";
/* =========================================================
   ROBO MISIONES · ISLAS NEÓN (n:7) y CIELO (n:8)
   Misma estructura que el Desierto (29-islas.js): Nivel 1 largo con estaciones, Nivel 2 largo,
   3 cooperativos, 2 niveles Solo verticales (se insertan antes del jefe), jefe y Desafío.
   · Neón: ENERGÍA y ORBES (32-poderes.js). Cada orbe gasta 25; sin energía, sobrecarga.
     Se programa «si mi energía > 24 entonces lanzar orbe». Dianas que abren puertas de energía,
     gemas, puertas con código y estrella de poder. Jefe: Máquina Arcade.
   · Cielo: PORTAL PROPIO (poner portal / viajar al portal / ¿hay portal?): el portal recuerda
     un lugar, como una variable. Nubes que se esfuman ('S', la arena suelta de 30-solo.js).
     Jefe: Nube Tormenta.
   Los mapas se generan con un script (scratchpad) y se pegan entre NMAPAS y FIN.
   Se carga después de 32-poderes.js y antes de 25-largos.js (las estaciones se preparan ahí).
   ========================================================= */
WORLDS.neon={kind:'fabrica',art:'neon',n:7,name:'Ciudad Neón',color:'#7a5cc4',dificultad:true,
  desc:'Orbes de energía: programa cuándo disparar según tu energía',
  slime:'#bf5af2',dirt:'#4b4f7a',dot:'#3a3d63',top:'#8f7fe0',top2:'#b6a8f5',blk:'#4f4a8a',blk2:'#6a62b0',blk3:'#8a82d0'};
WORLDS.cielo={kind:'pradera',art:'sky',n:8,name:'Reino del Cielo',color:'#5aa3d9',dificultad:true,
  desc:'Portal propio: guarda un lugar y vuelve a él cuando quieras',
  slime:'#7ac0e8',dirt:'#e9eef5',dot:'#cdd8e6',top:'#ffffff',top2:'#f4f8fc',blk:'#d6e3f0',blk2:'#e6eef7',blk3:'#f4f8fc'};

/* --- controles --- */
const ORBE_SI=(key)=>S(B('tecla',{key}),B('si',{},[B('pw_orbe')],B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})));
const CTRL_NEON=[...CTRL_TREPA,ORBE_SI('KeyZ')];
// Fase 4: variables propias. Z cuenta sus orbes en «orbes» y C le dice a la puerta el valor
const ORBE_CUENTA=S(B('tecla',{key:'KeyZ'}),B('si',{},[B('pw_orbe'),B('v_chg',{v:'orbes',n:1})],B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})));
const DECIR=(rep)=>S(B('tecla',{key:'KeyC'}),B('decir',{t:''},null,null,null,{t:rep}));
const CTRL_NEON_VAR=[...CTRL_TREPA,ORBE_CUENTA,DECIR(B('v_get',{v:'orbes'}))];
const CTRL_NEON_CUENTA=[...CTRL_NEON,DECIR(B('op_mul',{a:'',b:2},null,null,null,{a:B('pw_gemas')}))];
const ORBE_CUENTA_K=(key)=>S(B('tecla',{key}),B('si',{},[B('pw_orbe'),B('v_chg',{v:'orbes',n:1})],B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})));
const J1N=(salto)=>[...J1(salto),TK('KeyX','pegar'),ORBE_SI('KeyZ')];
const J2N=(salto)=>[...J2(salto),TK('KeyE','pegar'),ORBE_SI('KeyR')];

/* --- jefe de Neón: Máquina Arcade ---
   camina hacia el robot y dispara bolitas altas (agáchate) y bajas (salta). Luego se queda quieta y en
   su pantalla aparece una DIANA: un orbe ahí la deja mareada. Mareada se le pega o se le lanza un orbe. */
JEFES_EXTRA.arcade={w:72,h:100,hp:5,name:'Máquina Arcade',
  // Fase 3: la pantalla muestra «A + B» (números al azar). Se marea solo si un robot DICE la suma:
  // como cambian cada vez, hay que usar «decir (A + B)» con los reporteros de la pantalla.
  orbeGolpe(B){ if(B.vuln&&B.inv<=0) pwDanoJefe(B,B.x+B.w/2,B.y+30); },
  marear(B){ B.state='dizzy';B.t=0;shakeAmt=8;sfx('hit');burst(B.x+B.w/2,B.y+30,'#30d158',20,4); },
  update(B,P,pcx,bcx){
    const fast=B.hp<=2, suelo=B.y+B.h;
    if(B.lastHp==null) B.lastHp=B.hp;
    if(B.hp!==B.lastHp){B.lastHp=B.hp; if(B.hp>0){B.state='walk';B.t=0;B.vuln=false;}}
    B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
    if(B.state==='idle'){B.state='walk';B.t=0;}
    // fase 5: «ruido». Si un robot habla con la pantalla apagada, la máquina se repara 1 (y muestra 🔊 +1)
    if(B.ruidoT>0) B.ruidoT--;
    if(level.ruido&&(B.state==='walk'||B.state==='shoot')&&players.some(q=>q.dijoLt!=null&&q.dijoLt>=lt-1)){ if(!(B.ruidoT>0)){ B.ruidoT=90; if(B.hp<B.max){B.hp++; B.lastHp=B.hp;} sfx('lose'); } }
    if(B.state==='walk'){B.harm=true;B.vuln=false;B.dir=Math.sign(pcx-bcx)||1; if(Math.abs(pcx-bcx)>60) moveX(B,B.dir*(fast?1.6:1.1));
      if(fast&&B.t===30&&enemies.filter(e=>e.alive).length<2) enemies.push({x:bcx-16,y:B.y+B.h-30,w:32,h:26,vy:-6,dir:B.dir,alive:true,deadT:0,onGround:false});
      if(B.t>(fast?50:70)){B.state='shoot';B.t=0;B.shots=fast?4:3;}}
    else if(B.state==='shoot'){ if(B.t%26===10&&B.shots>0){ const alto=B.shots%2===1; B.shots--; shots.push({x:bcx+B.dir*30,y:alto?suelo-31:suelo-11,vx:B.dir*(fast?6:5),vy:0,g:0,r:8,kind:'orb'}); sfx('laser');}
      if(B.t>(fast?110:95)){B.state='pantalla';B.t=0;B.numA=2+Math.floor(Math.random()*8);B.numB=2+Math.floor(Math.random()*8);B.dijo={};sfx('coin');} }
    else if(B.state==='pantalla'){ B.harm=true;
      for(const q of players){ if(!(q.bubbleT>0&&q.bubble)||B.dijo[q.i]===q.bubble) continue; B.dijo[q.i]=q.bubble;
        if(String(q.bubble).trim()===String(B.numA+B.numB)){ this.marear(B); break; } else { sfx('lose'); } }
      if(B.state==='pantalla'&&B.t>(fast?110:140)){B.state='walk';B.t=0;} }
    else if(B.state==='dizzy'){B.harm=false;B.vuln=true; if(B.t>(fast?100:130)){B.state='walk';B.t=0;B.vuln=false;}}
  },
  draw(B,bcx){
    const suelo=B.y+B.h, S=132;
    ctx.fillStyle='rgba(59,38,24,.22)'; ctx.beginPath(); ctx.ellipse(bcx,suelo,B.w/2+6,6,0,0,Math.PI*2); ctx.fill();
    let n=B.state==='dizzy'?'mareado':(B.state==='shoot'||B.state==='pantalla')?'ataque':'idle';
    if(typeof pasoJefeExtra==='function') n=pasoJefeExtra(B,'arcade',n);
    if(B.state==='shoot'&&typeof listoIl==='function'&&listoIl('jefe_arcade_dispara')) n='dispara';   // encargo 19
    if(typeof poseNuevaJefe==='function'){ const nv=poseNuevaJefe(B,'arcade'); if(nv) n=nv; }   // encargo 22
    if(!dibIlus('jefe_arcade_'+n,bcx-S/2,suelo-S+6,S,S,false)){
      ctx.fillStyle='#6a5acd'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=3; rr(B.x,B.y,B.w,B.h,10); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#bfe9ff'; rr(B.x+10,B.y+12,B.w-20,34,6); ctx.fill(); ctx.stroke(); }
    if(B.state==='pantalla'){ const cx=bcx, cy=suelo-S+6+S*0.3, on=frame%20<14;   // la suma en la pantalla
      ctx.fillStyle=on?'#1d1b3a':'#2a2752'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; rr(cx-34,cy-15,68,30,6); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#5ce1e6'; ctx.font='800 19px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText(B.numA+' + '+B.numB,cx,cy+7); }
    if(B.state==='dizzy') dizzyStars(bcx,B.y-6,40);
  }};

const NEON_MAP=/*NMAPAS*/{
 na:["..........................W.........#.......####......................#...........#.......#......#........&.....", "..........................W.........#.......####......................#...........#.......#......#........&.....", "..........................W.........#.......####......................#...........#.......#......#........&.....", "..........................W.........#.......####*.....................#...........#.......#......#........&.....", "..........................W.........#.......####......................#...........#.......#......#........&.....", "..........................W.........#.......####....##................#...........#.......#......#........&.....", "...............*..........W.........#.......####....##................J.........o.J.......J......J........&.....", "..........................W....K....D.......####....##................J...........J.......J...o..J........&.....", "..........................W...###...D.......####....##................J...........J.......J......J........&.....", ".1...$..............$.....W.........D...$...nnnn....##....$.....E..o..J...$..z....J..E..o.J...#..J..z..$..&.F...", "############..##################################################################################################", "############..##################################################################################################"],
 nb:["....................................#.......................#.....W.............#.............................", "....................................#.......................#.....W.............#.............................", "....................................#.......................#.....W.............#.............................", "....................................#.......................#.....W..........*..#.............................", "....................................#.......................#.....W.............#.............................", "....................................#...............*.......#.....W.............#.............................", ".........q.......................o..J.......................&.....W...........o.J.............................", "........###.........................J.......................&.....W.............J.............................", "....................................J.......................&.....W.......###...J.............................", ".1.z................$.....E.q..E....J.q.z.@..$#.E.qE..E.qE.#&..z..W........$....J.........z....E..E.......F...", "##############..######################################################..#############..#######################", "##############..######################################################~~#############~~#######################"],
 nc1:["......#......#...#..", "......#......#...#..", "......#......#...#..", "......#......#...#..", "......#......#...#..", "......#......#...#..", "....o.J.....oJ..*&..", "......J......J...&..", "......J......J...&..", ".12...J..E.E.J...&F.", "####################", "####################"],
 nc2:["...............#....", "...............#....", "...........*...#....", "...............#....", ".........?..?..#....", "........######.#....", "......#........&....", "...............&....", "....#..........&....", ".12?......E....&..F.", "####################", "####################"],
 nc3:["...............#.#..", "...............#.#..", "...............#.#..", "...............#.#..", "...............#.#..", "...............#.#..", "......*........J.&..", "...............J.&..", ".2.............J.&..", ".z.1....o.E..E.J.&F.", "####################", "####################"],
 nj:["....................", "....................", "....................", "....................", "....................", "....................", ".......######.......", "....................", "....................", ".z1...........X...z.", "####################", "####################"],
 nde:["............#...............#......#.&..", "............#...............#......#.&..", "............#...............#......#.&..", "............#...............#......#.&..", "............#...............#......#.&..", "............#...............#......#.&..", "............J...............J......J.&..", "............J...............J......J.&..", "............J...............J......J.&..", ".1....E...o.J..zz...E.*E..o.J..zz.oJ.&F.", "########################################", "########################################"],
 ns1:[".....#..............", ".....#..............", ".....#..............", ".....#..............", ".....#..............", ".....&..............", "..F..&..............", "#################..#", "....................", "....z...E....E..*...", "#..#################", "......J.............", "......J...o....*....", "#################..#", "....................", "....z....E...*......", "#..#################", ".......J............", ".......J...o........", "#################..#", "....................", ".1.......E..........", "####################", "####################"],
 ns2:["..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........&.........", "..........&...*.F...", "#..#################", "....................", ".....?...E..........", "#################..#", "....................", "..........?....*....", "#..#################", "......u.............", "...?..u.....q.......", "#################..#", "....................", "......*.?...E.......", "#..#################", "....................", "..........q.......1.", "####################", "####################"],
 ns3:['....................','....................','....................','...........#########','.............u......','.............u......','.............u....F.','#########..#########','....................','....................','....................','...q.*..............','#########..#########','....................','....................','....................','...............q.*..','#########..#########','....................','....................','....................','.1..*....Y..........','#########..#########','####################'],
}/*FIN*/;

const NEON_LV=[
 {world:'neon',long:true,energia:true,id:'na',title:'Ciudad de neón',chips:['orbe de energía','crear variable','cambiar en 1','energía'],reset:true,pulso:['KeyZ'],cuenta:{valor:'orbes',etiqueta:'¿orbes?'},inicio:['tecla','mover'],newBlocks:['pw_orbe','v_set','v_chg','v_get','pw_energia','op_gt'],players:1,
  stations:[
   {blocks:['saltar'],titulo:'Repaso: saltar.',texto:'Bienvenido a la Ciudad Neón. En el Nivel 1 tu robot empieza <b>vacío</b>: vuelve a programar lo que ya sabes. Primero, saltar.',pista:'«al presionar tecla ↑» + «saltar con fuerza 12». Mantén → y toca ↑ antes del hueco.'},
   {blocks:['coger','pegar'],titulo:'Repaso: coger y pegar.',texto:'La pared de ladrillos se rompe con un golpe y la llave de la repisa abre la puerta.',pista:'«al presionar tecla X» + «pegar» y «al presionar tecla espacio» + «coger / soltar objeto».'},
   {blocks:['agachar','linterna','repetir','dsalto','ssuelo','sisino','spared','subir','bajar'],titulo:'Repaso de los otros mundos.',texto:'Un túnel bajo y un muro alto. Agáchate para el túnel y usa el doble salto para el muro.',pista:'«↓» + «agacharse». Cambia tu ↑: «si ¿tocando el suelo? entonces saltar 13, si no doble salto 13».'},
   {blocks:['pw_orbe','v_set','v_chg','v_get'],titulo:'Nuevo: orbe de energía ⚡ y tu primera variable 📦',texto:'Tu robot puede <b>lanzar orbes de energía</b>: <b>congelan</b> a los slimes (quedan quietos un rato) y activan las <b>dianas</b>, que abren la <b>puerta de energía</b> más cercana. Aquí Z corre <b>una vez por toque</b>. La puerta del final te va a preguntar <b>cuántos orbes lanzaste</b>: tu robot tiene que <b>recordarlo</b> en una <b>variable</b>, una caja con nombre que guarda un número.',pista:'En la paleta de variables, «Crear variable» → «orbes». Luego: «al presionar tecla Z» → «lanzar orbe de energía» y «cambiar orbes en 1». Mira el monitor 📦 arriba a la derecha: sube con cada orbe.'},
   {blocks:['pw_energia','op_gt'],titulo:'Una variable del juego: «mi energía».',texto:'«mi energía» es una variable que el juego cambia solo: cada orbe gasta <b>25</b>. Si lanzas un orbe sin energía suficiente, tu robot hace <b>sobrecarga</b> y queda mareado. Los <b>cargadores</b> ⚡ te recargan: párate encima.',pista:'Cambia tu Z: «si mi energía > 24 entonces lanzar orbe y cambiar orbes en 1». Así nunca hace sobrecarga y solo cuentas los orbes que lanzas. Si te falta energía, vuelve al cargador.'},
   {titulo:'La puerta que pregunta.',texto:'Esta puerta solo se abre si tu robot le <b>dice cuántos orbes lanzaste</b> en todo el nivel. Si los contaste con tu variable, ¡ya lo sabe!',pista:'«al presionar tecla C» → «decir (orbes)»: arrastra el bloque redondo «orbes» al hueco de «decir». Párate junto a la puerta y presiona C.'}],
  goal:'🌃 Cruza la Ciudad Neón hasta la bandera. En cada 🧩 aprendes algo nuevo.',
  explain:'Tu robot empieza <b>vacío</b>: en el Nivel 1 de cada mundo vuelves a programar todo, desde moverte. En este mundo aprendes a lanzar <b>orbes de energía</b> y a cuidar tu <b>energía</b>, que es una variable.',
  hint:'Arrastra «al presionar tecla →» y engánchale «mover 5 pasos»; haz otro con ← y «mover -5 pasos». Pulsa ▶ Jugar y camina hasta la primera 🧩.',
  sol:[CTRL_NEON_VAR], cheat:[[...CTRL_NEON,DECIR(B('v_get',{v:'orbes'}))]],
  demo:[["ArrowRight",72],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",77],["",3],["KeyX",1],["",5],["ArrowRight",32],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",5],["",15],["Space",2],["",6],["ArrowRight",57],["",3],["ArrowRight",40],["",3],["ArrowDown+ArrowRight",95],["",3],["ArrowRight",16],["",3],["ArrowRight+ArrowUp",5],["ArrowRight",14],["ArrowRight+ArrowUp",8],["ArrowRight",44],["",2],["ArrowRight",2],["",3],["ArrowRight",32],["",3],["KeyZ",2],["",22],["KeyZ",2],["",20],["ArrowRight",38],["ArrowRight+KeyX",1],["ArrowRight",49],["",3],["ArrowRight",40],["",19],["ArrowRight",8],["",3],["ArrowUp",12],["KeyZ",2],["",31],["ArrowRight",24],["",3],["KeyZ",2],["",20],["ArrowRight",40],["",3],["KeyZ",2],["",20],["ArrowRight",48],["",3],["ArrowUp",7],["KeyZ",2],["",24],["KeyX",1],["",11],["ArrowRight",8],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",71],["KeyC",1],["",10],["ArrowRight",60]],
  map:NEON_MAP.na},
 {world:'neon',long:true,energia:true,id:'nb',reset:true,title:'Avenida de los arcades',chips:['gemas','operaciones','estrella de poder'],cuenta:{valor:'gemas2',etiqueta:'gemas × 2'},newBlocks:['pw_gemas','op_mul','op_add','op_sub','pw_poder'],players:1,
  stations:[{},{blocks:['op_mul','op_add','op_sub'],titulo:'Operaciones ✖️',texto:'La puerta del arcade no pide las gemas: pide una <b>cuenta</b>, «gemas × 2». «mis gemas» es una variable del juego, y con «×», «+» y «−» tu robot calcula con ella. Si cambia cuántas gemas tienes, la cuenta cambia sola.',pista:'«al presionar tecla C» → «decir ((mis gemas) × 2)». Recoge las gemas, párate junto a la puerta y presiona C.'},{}],
  goal:'💎 Recoge gemas, dile a la puerta del arcade la cuenta «gemas × 2» y llega a la bandera.',
  explain:'Aquí no hay bloques nuevos de movimiento: tu robot empieza <b>vacío</b> otra vez. Hay <b>gemas</b> 💎 para recolectar (la puerta del arcade pide una <b>cuenta</b> con ellas) y una <b>estrella de poder</b> ⭐: mientras brillas nada te apaga y los slimes que tocas se apagan. Arriba a la derecha ves tu energía y tus gemas.',
  hint:'Arma tus controles y tu Z: «si mi energía > 24 entonces lanzar orbe». Una gema está detrás de una puerta de energía: busca su diana. Coge la estrella justo antes de la fila de slimes.',
  sol:[CTRL_NEON_CUENTA], cheat:[[...CTRL_NEON,DECIR(B('pw_gemas'))]],
  demo:[["ArrowRight",48],["",3],["ArrowUp",12],["ArrowRight+ArrowUp",5],["ArrowRight",12],["",2],["ArrowRight",25],["",3],["ArrowRight",8],["",33],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["KeyZ",1],["ArrowRight",17],["KeyZ",1],["ArrowRight",68],["",3],["ArrowUp",12],["KeyZ",2],["",31],["ArrowRight",62],["ArrowRight+KeyX",1],["ArrowRight",17],["",3],["ArrowRight",8],["",32],["ArrowRight",40],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",56],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["KeyC",1],["",10],["ArrowRight",18],["",2],["ArrowRight",7],["",3],["ArrowRight",5],["ArrowRight+KeyX",1],["ArrowRight",18],["",3],["KeyX",1],["",5],["ArrowRight",32],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",18],["",2],["ArrowRight",29],["",3],["ArrowUp",3],["KeyZ",2],["",45],["ArrowRight",56],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",12],["ArrowRight+KeyX",1],["ArrowRight",64],["KeyZ",1],["ArrowRight",17],["KeyZ",6],["ArrowRight",1],["KeyZ",1],["ArrowRight",17],["KeyZ",6],["ArrowRight",12]],
  map:NEON_MAP.nb},
 {world:'neon',energia:true,energiaIni:50,id:'nc1',cuenta:{valor:'orbes',etiqueta:'¿orbes?'},title:'Dos cañones',chips:['cooperativo','energía','variable compartida'],newBlocks:[],players:2,
  goal:'🤝 Lleven a los dos robots a la bandera. Hay 4 blancos y cada robot solo tiene energía para 2 orbes. La última puerta pregunta cuántos orbes lanzaron entre los dos.',
  explain:'Cada robot empieza con <b>50 de energía</b>: 2 orbes. Hay 2 dianas y 2 slimes: <b>ninguno puede solo</b>. Programen al robot 2 en «Jugador 2» (W A D para moverse, Q coge, E pega y R lanza orbe). Repártanse los blancos. Las <b>variables son de todo el equipo</b>: si los dos cambian «orbes» en 1 cuando disparan, la variable tiene el total.',
  hint:'Robot 1: Z → «si mi energía > 24 entonces lanzar orbe y cambiar orbes en 1». Robot 2: lo mismo con R. Robot 1: C → «decir (orbes)». 1) Uno salta y dispara a la diana alta. 2) El otro congela los slimes. 3) La última diana está sobre la repisa. 4) Junto a la puerta, presiona C.',
  sol:[[...J1(12),TK('KeyX','pegar'),ORBE_CUENTA_K('KeyZ'),DECIR(B('v_get',{v:'orbes'}))],[...J2(12),TK('KeyE','pegar'),ORBE_CUENTA_K('KeyR')]], cheat:[J1N(12),J2N(12)],
  demo:[["ArrowRight",16],["",3],["ArrowUp",14],["KeyZ",2],["",26],["KeyD",24],["",3],["KeyR",1],["",17],["KeyR",1],["",36],["ArrowRight",56],["",3],["ArrowUp",14],["KeyZ",2],["",26],["ArrowRight",40],["",3],["ArrowRight+ArrowUp",8],["ArrowUp",4],["",30],["KeyC",2],["",40],["ArrowRight+KeyD",16],["KeyD",80],["",3]],
  map:NEON_MAP.nc1},
 {world:'neon',energia:true,codigo:'358',id:'nc2',cuenta:{valor:'cod2',etiqueta:'código × 2'},title:'La clave secreta',chips:['cooperativo','código','multiplicar'],newBlocks:['pw_codigo'],players:2,
  goal:'🤝 Encuentren las 3 cifras del código. La puerta no pide el código: pide el código × 2.',
  explain:'Las tablillas <b>?</b> guardan las cifras del código. El reportero <b>«código encontrado»</b> tiene las cifras que ya encontraron, en orden. La puerta se abre cuando un robot junto a ella <b>dice el código multiplicado por 2</b>. No hagas la cuenta a mano: deja que el robot la haga con el bloque <b>«( ) × ( )»</b>.',
  hint:'1) El robot 2 sube por los escalones y toca las dos tablillas de arriba. 2) El robot 1 toca la de abajo y congela el slime. 3) Junto a la puerta, el robot 1 presiona C: «al presionar tecla C» → «decir ( (código encontrado) × 2 )».',
  sol:[[...J1N(12),DECIR(B('op_mul',{a:'',b:2},null,null,null,{a:B('pw_codigo')}))],J2N(12)], cheat:[[...J1N(12),DECIR(B('pw_codigo'))],J2N(12)],
  demo:[["ArrowRight",16],["",3],["KeyZ",1],["",17],["KeyZ",4],["",30],["KeyD+KeyW",12],["KeyD",4],["",17],["KeyD+KeyW",12],["KeyD",4],["",17],["KeyD+KeyW",12],["KeyD",4],["",22],["KeyD",24],["",3],["KeyW",12],["",30],["KeyD",8],["",3],["ArrowRight",64],["",3],["ArrowUp",12],["",30],["ArrowRight",24],["",3],["KeyC",2],["",10],["KeyD",16],["",3],["ArrowRight+KeyD",32],["KeyD",1],["",3]],
  map:NEON_MAP.nc2},
 {world:'neon',energia:true,energiaIni:[0,100],ayudante:1,sinTeclasJ:[1],extra:['inicio','siempre','si','op_and'],id:'nc3',cuenta:{valor:'orbes',etiqueta:'¿orbes?'},title:'Torreta automática',chips:['cooperativo','programa automático','sensor'],newBlocks:['pw_delante'],players:2,monitor:['pw_delante'],
  goal:'🤝 Lleva al robot 1 a la bandera. El robot 1 no tiene energía: el robot 2 lo cubre desde su cargador, solo. La puerta final pregunta cuántos orbes disparó la torreta.',
  explain:'El robot 2 está sobre un cargador y <b>no recibe teclas</b>. Sensor nuevo: <b>«¿diana o slime delante?»</b> dice sí cuando hay un blanco a menos de 7 casillas, a su altura y sin pared en medio. Programa al robot 2 para que dispare solo cuando hay un blanco y tiene energía, y que <b>cuente</b> cada disparo en la variable «orbes». El robot 1 dice esa variable frente a la puerta.',
  hint:'Robot 2: al hacer clic en 🏁 → por siempre → si ¿diana o slime delante? y mi energía > 24 → lanzar orbe y cambiar orbes en 1. Robot 1: camina detrás de los orbes; en la puerta, C → «decir (orbes)».',
  sol:[[...J1(12),DECIR(B('v_get',{v:'orbes'}))],[S(B('inicio'),B('siempre',{},[B('si',{},[B('pw_orbe'),B('v_chg',{v:'orbes',n:1})],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})}))]))]], cheat:[[...J1(12),DECIR(B('v_get',{v:'orbes'}))],[S(B('inicio'),B('siempre',{},[B('si',{},[B('pw_orbe')],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})}))]))]],
  demo:[["",178],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",18],["ArrowRight",60],["",3],["KeyC",2],["",40],["ArrowRight",40],["",3]],
  map:NEON_MAP.nc3},
 {world:'neon',boss:'arcade',energia:true,ruido:true,mando:['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyX','KeyZ','ShiftLeft','Space'],id:'nj',title:'Jefe: Máquina Arcade',chips:['jefe','sumar automático','si','orbes'],newBlocks:[],extra:['pw_numa','pw_numb','inicio','siempre','si','op_gt'],monitor:['pw_numa','pw_numb'],players:1,
  goal:'👑 Vence a la Máquina Arcade: pégale 5 veces.',
  explain:'La Máquina Arcade dispara bolitas altas y bajas. Cuando se queda quieta, su pantalla muestra una <b>suma</b> (por ejemplo «4 + 7») con números <b>distintos cada vez</b>. Si tu robot <b>dice el resultado</b>, la máquina queda mareada: ahí pégale o lánzale un orbe. Bloques nuevos: <b>«número A de la pantalla»</b> y <b>«número B de la pantalla»</b> (con la pantalla apagada valen 0). Tu mando no tiene la tecla C: el robot tiene que <b>sumar solo</b>. Y cuidado: si habla con la pantalla apagada, el <b>ruido 🔊 repara</b> a la máquina.',
  hint:'Agrega: «al hacer clic en ▶» → «por siempre» → «si número A > 0 entonces decir ( número A + número B )». Bolita alta: agáchate. Bolita baja: salta. Cuando quede mareada, pégale con X o lánzale un orbe con Z.',
  sol:[[...CTRL_NEON,S(B('inicio'),B('siempre',{},[B('si',{},[B('decir',{t:''},null,null,null,{t:B('op_add',{a:'',b:''},null,null,null,{a:B('pw_numa'),b:B('pw_numb')})})],B('op_gt',{b:0},null,null,null,{a:B('pw_numa')}))]))]], cheat:[[...CTRL_NEON,S(B('inicio'),B('siempre',{},[B('decir',{t:''},null,null,null,{t:B('op_add',{a:'',b:''},null,null,null,{a:B('pw_numa'),b:B('pw_numb')})})]))]],
  map:NEON_MAP.nj},
 {world:'neon',desafio:true,propio:true,noKeys:true,energia:true,quitar:['saltar','dsalto','planear'],extra:['inicio','siempre','si','op_and','pw_delante','v_set','v_chg','v_get'],cuenta:{valor:'orbes',etiqueta:'¿orbes?'},id:'nde',title:'Robot centinela',chips:['desafío','sensor','variable','y'],newBlocks:[],players:1,
  goal:'🪙 El teclado está apagado: tu robot debe cruzar solo la avenida, coger la estrella, decirle a la última puerta cuántos orbes lanzó y llegar a la bandera. Si lo logras, tu grupo gana una moneda.',
  explain:'Un <b>desafío desde cero</b>: tu robot empieza <b>vacío</b> y <b>no recibe teclas</b>. Camina solo y decide cuándo disparar con «¿diana o slime delante?». Ojo con la energía: si dispara sin energía hace sobrecarga y un slime lo alcanza. Los cargadores están en el camino. La última puerta pregunta <b>cuántos orbes lanzaste</b>: cuéntalos en una <b>variable</b> y que tu robot la diga todo el tiempo.',
  hint:'Crea la variable «orbes». «al hacer clic en 🏁» → «por siempre» → [«mover 3 pasos», «si ¿diana o slime delante? y mi energía > 24 → lanzar orbe y cambiar orbes en 1» y «decir (orbes)»].',
  sol:[[S(B('inicio'),B('siempre',{},[B('mover',{n:3}),B('si',{},[B('pw_orbe'),B('v_chg',{v:'orbes',n:1})],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})})),B('decir',{t:''},null,null,null,{t:B('v_get',{v:'orbes'})})]))]],
  map:NEON_MAP.nde},
];
const NEON_SOLO=[
 {world:'neon',solo:true,energia:true,monitor:['pw_delante'],id:'ns1',cuenta:{valor:'orbes',etiqueta:'¿orbes?'},title:'Torre de neón',chips:['solo','vertical','sensor','reflejo automático'],newBlocks:['pw_delante'],extra:['inicio','siempre','si','op_and'],players:1,
  goal:'⭐ Sube la torre: congela los slimes, activa las dianas y recoge las 3 estrellas. La puerta de arriba pregunta cuántos orbes lanzaste.',
  explain:SOLO_EXPLICA+' Sensor nuevo: <b>«¿diana o slime delante?»</b>. Programa un <b>reflejo</b> que dispare solo: «al hacer clic en 🏁» + «por siempre» + «si ¿diana o slime delante? y mi energía > 24 → lanzar orbe y cambiar orbes en 1». Así tu variable «orbes» cuenta cada disparo. Mira el monitor de abajo.',
  hint:'Con el reflejo, solo camina con las flechas y salta por los huecos: el robot dispara solo y cuenta. Arriba, junto a la puerta: C → «decir (orbes)». ¡Cuidado con la energía!',
  sol:[[...CTRL_TREPA,DECIR(B('v_get',{v:'orbes'})),S(B('inicio'),B('siempre',{},[B('si',{},[B('pw_orbe'),B('v_chg',{v:'orbes',n:1})],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})}))]))]],
  demo:[["ArrowRight",128],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",113],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",9],["",32],["ArrowRight",104],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",113],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",9],["",37],["ArrowRight",104],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",104],["",3],["KeyC",2],["",40],["ArrowLeft",40],["",3]],
  map:NEON_MAP.ns1},
 {world:'neon',solo:true,energia:true,codigo:'2746',id:'ns2',cuenta:{valor:'codgem',etiqueta:'código + gemas'},title:'El código de la torre',chips:['solo','vertical','código','sumar'],newBlocks:['pw_codigo'],players:1,
  goal:'⭐ Sube la torre: recoge 2 gemas y las 4 cifras del código. La puerta de arriba pide código + gemas. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Las tablillas <b>?</b> guardan las cifras del código (de izquierda a derecha). El reportero <b>«código encontrado»</b> las junta. La puerta de arriba se abre cuando tu robot <b>dice el código más las gemas</b> que llevas. Usa el bloque <b>«( ) + ( )»</b> con los dos reporteros adentro.',
  hint:'«al presionar tecla C» → «decir ( (código encontrado) + (gemas recogidas) )». La puerta morada pide 2 gemas. Toca las 4 tablillas antes de llegar arriba.',
  sol:[[...CTRL_NEON,DECIR(B('op_add',{a:'',b:''},null,null,null,{a:B('pw_codigo'),b:B('pw_gemas')}))]], cheat:[[...CTRL_NEON,DECIR(B('pw_codigo'))]],
  demo:[["ArrowLeft",128],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["KeyZ",2],["",20],["ArrowRight",113],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",113],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",113],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",1],["KeyZ",2],["",20],["ArrowLeft",112],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",41],["",3],["KeyC",2],["",10],["ArrowRight",55],["",3]],
  map:NEON_MAP.ns2},
 {world:'neon',solo:true,pisos:[22,17,12,7],ascAuto:true,vars:['piso'],monitor:['pw_ascensor'],id:'ns3',title:'El ascensor de los pisos',chips:['solo','vertical','variable','ascensor automático'],newBlocks:['pw_piso','pw_ascensor'],extra:['inicio','v_set','v_chg','v_get','siempre','si'],players:1,
  goal:'⭐ Usa el ascensor para recoger las 2 gemas (pisos 2 y 3) y llega a la bandera del piso 4. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Este ascensor <b>no tiene botones</b>: si lo mandas con una tecla, no obedece. Lo maneja un <b>programa automático</b> que arranca con «al hacer clic en ▶»: cuando estás encima, manda el ascensor al piso que guarda tu <b>variable</b> «piso». Una tecla sube la variable y otra la baja. Bloques nuevos: <b>«ascensor: ir al piso (n)»</b> y el sensor <b>«¿estoy en el ascensor?»</b>. Mira la variable en el monitor 📦.',
  hint:'«al hacer clic en ▶» → fijar piso a 1 → «por siempre» → «si ¿estoy en el ascensor? entonces ascensor: ir al piso (piso)». W → cambiar piso en 1. S → cambiar piso en -1. Súbete y presiona W: el ascensor sube solo. La puerta morada del piso 4 pide las 2 gemas.',
  sol:[[...CTRL_NEON,S(B('inicio'),B('v_set',{v:'piso',n:1}),B('siempre',{},[B('si',{},[B('pw_piso',{n:''},null,null,null,{n:B('v_get',{v:'piso'})})],B('pw_ascensor'))])),S(B('tecla',{key:'KeyW'}),B('v_chg',{v:'piso',n:1})),S(B('tecla',{key:'KeyS'}),B('v_chg',{v:'piso',n:-1}))]],
  cheat:[[...CTRL_NEON,S(B('inicio'),B('v_set',{v:'piso',n:1})),S(B('tecla',{key:'KeyW'}),B('v_chg',{v:'piso',n:1})),S(B('tecla',{key:'KeyS'}),B('v_chg',{v:'piso',n:-1})),S(B('tecla',{key:'KeyI'}),B('pw_piso',{n:''},null,null,null,{n:B('v_get',{v:'piso'})}))]],
  demo:[["ArrowRight",30],["",2],["ArrowLeft",8],["",2],["ArrowRight",30],["",2],["ArrowRight",16],["",2],["KeyW",1],["",2],["KeyI",1],["",90],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["KeyW",1],["",2],["KeyI",1],["",90],["ArrowLeft",30],["",2],["ArrowLeft",16],["",2],["ArrowLeft",8],["",2],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowLeft",8],["",2],["KeyW",1],["",2],["KeyI",1],["",90],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",3],["",2]],
  map:NEON_MAP.ns3},
 //FIN_ns3
 //FIN_NEON
];
(function(){const learned=new Set(LEVELS.flatMap(l=>l.newBlocks)); for(const lv of NEON_LV){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];
  if(lv.quitar) lv.blocks=lv.blocks.filter(b=>!lv.quitar.includes(b)); if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];}
  LEVELS.push(...NEON_LV);})();

/* =================== CIELO =================== */
const PORTAL_TG=k=>S(B('tecla',{key:k}),B('sisino',{},[B('pw_viajar')],B('pw_hayportal'),[B('pw_portal')]));
const CTRL_CIELO=[...CTRL_NEON,PORTAL_TG('KeyV')];
// fase 5 (funciones): el si/si no del portal se guarda como bloque propio «usar portal» (N1)
const USAR_PORTAL=[S(B('tecla',{key:'KeyV'}),B('f_call',{name:'usar portal'})),S(B('f_def',{name:'usar portal'}),B('sisino',{},[B('pw_viajar')],B('pw_hayportal'),[B('pw_portal')]))];
const CTRL_CIELO_F=[...CTRL_NEON,...USAR_PORTAL];
// y el salto como bloque con valor «salto (valor)»: ↑ lo usa con 13 (N2)
const SALTO_P=S(B('f_defp',{name:'salto'}),B('sisino',{},[B('saltar',{n:''},null,null,null,{n:B('f_param')})],B('ssuelo'),[B('dsalto',{n:''},null,null,null,{n:B('f_param')})]));
const UP_FN=S(B('tecla',{key:'ArrowUp'}),B('sisino',{},[B('subir',{n:4})],B('spared'),[B('f_callp',{name:'salto',n:13})]));
const CTRL_CIELO_P=[...CTRL_CIELO_F.filter(st=>!esTecla('ArrowUp')(st)),UP_FN,SALTO_P];
// Fase 3: «control pequeño» (level.teclaCorta). CORTO convierte un programa: cada evento con más de un
// bloque (o con un si / repetir) pasa a un bloque propio y el evento solo lo llama.
const NOMBRE_FN={ArrowUp:'trepar o saltar',KeyV:'usar portal',KeyZ:'lanzar si hay energía',KeyC:'decir el código'};
const CORTO=(prog)=>{ const out=[], usados=new Set();
  for(const st of prog){ const [h,...rest]=st, d=DEFS[h[0]];
    if(h[0]==='f_def'||h[0]==='f_defp'||(rest.length<=1&&!(rest[0]&&DEFS[rest[0][0]].c))){ out.push(st); continue; }
    let n=h[0]==='tecla'?(NOMBRE_FN[h[1].key]||'acción '+h[1].key):h[0]==='msg_hat'?'al '+h[1].m:'preparar';
    for(let k=2;usados.has(n);k++) n=n.replace(/ \d+$/,'')+' '+k; usados.add(n);
    out.push(S(h,B('f_call',{name:n})),S(B('f_def',{name:n}),...rest)); }
  return out; };
const CIELO_MAP=/*CMAPAS*/{
 ka:["........................W.........#.......####...............#..............#..............#.......................", "........................W.........#.......####...............#..............#..............#.......................", "........................W.........#.......####...............#..............#..............#.......................", "........................W.........#.......####.*.............#..............#..............#.......................", "........................W.........#.......####...............#..............#..............#.......................", "........................W.........#.......####....##.........#..............#..............#.......................", "...............*........W.........#.......####....##.........J..............#..............#.......................", "........................W....K....D.......####....##.........J..............D..............D.......................", "........................W...###...D.......####....##.........J..............D..............D.......................", ".1...$.............$....W.........D...$...nnnn....##.....o.E.J..$...........D...$..........D...............$....F..", "###########...#######################################################...############...########SSSSSSSSS###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################...############...########.........###########", "###########...#######################################################.K.############.K.########.........###########", "###########...#################################################################################.........###########"],
 kb:["............................................................#.....#............................", "............................................................#.....#............................", "............................................................#.....#............................", "............................................................#.....#............................", "............................................................#.....#............................", "...............................q.....................q......#.....#............................", "..............................###....................S......u.....&.................*..........", "............................................................u.....&............................", "............................S......................S........u.....&............................", ".1...............$..................E.?...$.............?...u.....&...$...................F....", "########SSSSSS########...#####################...#########################SSSSSS###############", "########......########...#####################...#########################......###############", "########......########...#####################...#########################......###############", "########......########...#####################...#########################......###############", "########......########...#####################...#########################......###############", "########......########.q.#####################...#########################......###############", "########......########...#####################...#########################......###############", "########......########...#####################...#########################......###############", "########......########.?.#####################.q.#########################......###############", "########......############################################################......###############"],
 kc1:["..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........A.........", "..........A.....*...", "..........A.........", ".12.......A..a....F.", "#####...############", "#####...############", "#####...############", "#####...############", "#####.a.############", "####################"],
 kc2:["...................#....", "...................#....", "...................#....", "...................#....", "...................#....", "....?*.............#....", "...###.............&....", "...................&....", ".......S...........&....", ".12.........?......&..F.", "#########SSSSSS#..######", "#########......#..######", "#########......#..######", "#########......#..######", "#########......#?.######", "#########......#########"],
 kc3:[".........#....#.....", ".........#....#.....", ".........#....#.....", "..2......#....#.....", "..b......#....#.....", "#####....#....#.....", ".........A.*..B.....", ".........A....B.....", ".........A....B.....", ".1....a..A....B...F.", "####################", "####################"],
 kj:["....................", "....................", "..........X.........", ".......######.......", "....................", ".....S..............", "....................", "...S................", "....................", "..1.................", "####################", "####################"],
 kde:["....#...................................", "....#...................................", "....#...................................", "....#...................................", "....#...................................", "....#...................................", "....#...................................", "....D...................................", "....D...................................", ".F..D..1............*...............K...", "########################################", "########################################"],
 ks1:["....................", "....................", ".................F..", "..............######", "....................", "............S.......", "....................", ".....S...S..........", ".*..................", "###.................", "....................", "....S...............", "....................", ".....S..............", ".........*..........", "........####........", "....................", "..............S.....", "....................", ".................S..", "..............*.....", "............####....", "....................", ".........S..........", "....................", "......S.............", "..1.................", "#####...............", "....................", "...................."],
 ks2:["...............#....", "...............D....", "..1............D..F.", "########...#########", "....................", "....................", "....................", "....................", ".....*..............", "....####............", "....................", "....................", "....................", "....................", "....................", "............*.......", "...........####.....", "....................", "....................", "....................", "....................", "....................", "......*.............", ".....####...........", "....................", "....................", "....................", "...........K........", "####################", "####################"],
 ks3:['....................','..F..*........%%....','#########SSSSS%%....','..............%%....','..............%%....','..............%*....','..............%%....','..............%%....','........#####.%%....','..........D...%%....','..........D...%%....','..........D...%%....','.....###############','....................','....................','........K.E.....*1..','##=#################','####################'],
}/*FIN*/;

/* --- jefe del Cielo: Nube Tormenta ---
   vuela arriba y deja caer granizo donde está el robot. Cada tanto baja a DESCANSAR sobre la plataforma
   alta: ahí se le pega (o se le lanza un orbe). Subir por las nubes toma tiempo: lo mejor es dejar un
   portal en la plataforma y viajar cuando ella baja. */
JEFES_EXTRA.tormenta={w:96,h:60,hp:4,name:'Nube Tormenta',
  update(B,P,pcx,bcx){
    const fast=B.hp<=2, alto=26, cama={x:400-B.w/2,y:3*T-B.h};
    if(B.lastHp==null) B.lastHp=B.hp;
    if(B.hp!==B.lastHp){B.lastHp=B.hp; if(B.hp>0){B.state='sube';B.t=0;B.vuln=false;shakeAmt=6;}}
    if(B.state==='idle'){B.state='sube';B.t=0;}
    if(B.state==='vuela'){ B.harm=true;B.vuln=false;
      const tx=Math.max(T,Math.min(GW*T-T-B.w,pcx-B.w/2)); B.x+=Math.max(-2.5,Math.min(2.5,tx-B.x)); B.y+=(alto+Math.sin(lt*0.07)*8-B.y)*0.1;
      if(B.t%(fast?48:66)===20) warns.push({x:Math.max(30,Math.min(GW*T-30,pcx)),t:42,kind:'rock'});
      if(B.t>(fast?250:300)){B.state='baja';B.t=0;} }
    else if(B.state==='baja'){ B.harm=true; const dx=cama.x-B.x, dy=cama.y-B.y; B.x+=Math.max(-3,Math.min(3,dx)); B.y+=Math.max(-2,Math.min(2,dy));
      if(Math.abs(dx)<1&&Math.abs(dy)<1){B.state='descansa';B.t=0;sfx('glide');} }
    else if(B.state==='descansa'){ B.harm=false;B.vuln=true; if(B.t>(fast?160:200)){B.state='sube';B.t=0;B.vuln=false;} }
    else if(B.state==='sube'){ B.harm=false;B.vuln=false; B.y-=2.5; if(B.y<=alto){B.y=alto;B.state='vuela';B.t=0;} }
    if(level.trueno){ const c=B.state==='descansa'; for(const q of players){ if(c&&!q.congela){q.bubble='⚡ ¡Trueno! Mis teclas no arrancan nada';q.bubbleT=70;} q.congela=c; } }   // fase 5
  },
  draw(B,bcx){
    {   // acuarela (encargo 14): mira a la izquierda; descansa = mareado, baja o vuela soltando rayos = ataque
      let n=B.state==='descansa'?'mareado':(B.state==='vuela'&&B.t%66>0&&B.t%66<24)||B.state==='baja'?'ataque':'idle', S=150;
      if(typeof poseNuevaJefe==='function'){ const nv=poseNuevaJefe(B,'tormenta'); if(nv) n=nv; }   // encargo 22
      const flip=!!(players[0]&&players[0].x>bcx);
      if(dibIlus('jefe_tormenta_'+n,bcx-S/2,B.y+B.h/2-S*0.53,S,S,flip)){ if(B.state==='descansa') dizzyStars(bcx,B.y-4,34); return; }
    }
    const cy=B.y+B.h/2, des=B.state==='descansa', gris=des?'#dfe7f0':'#8d99ad';
    if(B.state==='vuela'&&frame%4<2){ ctx.strokeStyle='rgba(120,150,190,.6)'; ctx.lineWidth=2; for(let k=0;k<5;k++){const x=B.x+12+k*18+(frame%8); ctx.beginPath(); ctx.moveTo(x,B.y+B.h); ctx.lineTo(x-4,B.y+B.h+16); ctx.stroke();} }
    ctx.fillStyle=gris; ctx.strokeStyle='#3B2618'; ctx.lineWidth=3;
    const bol=[[-30,6,20],[-10,-6,26],[16,-4,24],[34,8,18],[0,12,22]];
    for(const [a,b,r] of bol){ circ(bcx+a,cy+b,r); ctx.fill(); }
    ctx.beginPath(); ctx.arc(bcx-10,cy-6,26,Math.PI*1.05,Math.PI*1.85); ctx.arc(bcx+16,cy-4,24,Math.PI*1.2,Math.PI*1.95); ctx.stroke();
    ctx.fillStyle='#3B2618';
    if(des){ ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(bcx-16,cy+2); ctx.lineTo(bcx-6,cy+2); ctx.moveTo(bcx+6,cy+2); ctx.lineTo(bcx+16,cy+2); ctx.stroke();
      ctx.font='800 16px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText('z',bcx+34,cy-22-(frame%40)/4); ctx.fillText('z',bcx+46,cy-34-(frame%40)/4); }
    else { circ(bcx-11,cy+2,4); ctx.fill(); circ(bcx+11,cy+2,4); ctx.fill(); ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(bcx-18,cy-8); ctx.lineTo(bcx-6,cy-4); ctx.moveTo(bcx+18,cy-8); ctx.lineTo(bcx+6,cy-4); ctx.stroke();
      ctx.fillStyle='#ffd60a'; ctx.beginPath(); ctx.moveTo(bcx+4,cy+20); ctx.lineTo(bcx-6,cy+36); ctx.lineTo(bcx+2,cy+36); ctx.lineTo(bcx-4,cy+50); ctx.lineTo(bcx+10,cy+30); ctx.lineTo(bcx+2,cy+30); ctx.closePath(); ctx.fill(); }
  }};

const CIELO_LV=[
 {world:'cielo',long:true,energia:true,id:'ka',title:'Puertas del cielo',chips:['portal propio','recordar un lugar','¿hay portal?'],reset:true,inicio:['tecla','mover'],newBlocks:['pw_portal','pw_viajar','pw_hayportal','f_def','f_call'],players:1,
  stations:[
   {blocks:['saltar'],titulo:'Repaso: saltar.',texto:'Bienvenido al Reino del Cielo. En el Nivel 1 tu robot empieza <b>vacío</b>: vuelve a programar lo que ya sabes. Cuidado: si caes al vacío, vuelves a la última 🧩.',pista:'«al presionar tecla ↑» + «saltar con fuerza 12». Mantén → y toca ↑ antes del vacío.'},
   {blocks:['coger','pegar'],titulo:'Repaso: coger y pegar.',texto:'La pared de ladrillos se rompe con un golpe y la llave de la repisa abre la puerta.',pista:'«al presionar tecla X» + «pegar» y «al presionar tecla espacio» + «coger / soltar objeto».'},
   {blocks:['agachar','linterna','repetir','dsalto','ssuelo','sisino','spared','subir','bajar','pw_orbe','pw_energia','op_gt'],titulo:'Repaso de los otros mundos.',texto:'Un túnel bajo, un muro alto y una puerta de energía con su diana.',pista:'«↓» agacharse; ↑: «si ¿tocando el suelo? saltar 13, si no doble salto 13»; Z: «si mi energía > 24 entonces lanzar orbe».'},
   {blocks:['pw_portal','pw_viajar'],titulo:'Nuevo: portal propio 🌀',texto:'La llave está en el fondo de un <b>pozo</b>: si bajas, no puedes volver a subir saltando. Tu robot puede <b>poner un portal</b> en el suelo y después <b>viajar al portal</b>. El portal <b>recuerda un lugar</b>, como una variable: mira su columna y fila en el monitor. Se usa <b>una vez</b>: al viajar desaparece.',pista:'«al presionar tecla V» + «poner portal aquí» y «al presionar tecla B» + «viajar al portal». Pon el portal junto al pozo, baja, coge la llave y viaja.'},
   {blocks:['pw_hayportal'],titulo:'Nuevo: ¿hay portal?',texto:'Otro pozo con otra llave. Esta vez usa <b>una sola tecla</b> para todo: si ya hay portal, viaja; si no hay, ponlo. Para eso está el sensor <b>«¿hay portal?»</b>.',pista:'Cambia tu V: «si ¿hay portal? entonces viajar al portal, si no poner portal aquí». Luego el puente de <b>nubes</b>: se esfuman cuando las pisas, ¡no te detengas!'},
   {blocks:['f_def','f_call'],titulo:'Nuevo: bloque propio 🧩',texto:'Tu programa ya es largo. Un <b>bloque propio</b> guarda varios bloques bajo <b>un nombre</b>: «definir usar portal» y, debajo, el «si ¿hay portal? viajar, si no poner portal». Después, en la tecla V pones solo el bloque <b>«usar portal»</b>. Se lee mejor, y si otra tecla lo necesita, no lo escribes dos veces.',pista:'Arrastra «definir» y escribe «usar portal». Mueve debajo el si/si no del portal. En la tecla V deja solo el bloque «usar portal» (está en Funciones).'}],
  goal:'☁️ Cruza el Reino del Cielo hasta la bandera. En cada 🧩 aprendes algo nuevo.',
  explain:'Tu robot empieza <b>vacío</b>: en el Nivel 1 de cada mundo vuelves a programar todo. En este mundo aprendes a usar un <b>portal propio</b>: guarda un lugar y vuelve a él cuando quieras.',
  hint:'Arrastra «al presionar tecla →» y engánchale «mover 5 pasos»; haz otro con ← y «mover -5 pasos». Pulsa ▶ Jugar y camina hasta la primera 🧩.',
  sol:[CTRL_CIELO_F], cheat:[CTRL_NEON],
  demo:[["ArrowRight",72],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",61],["",3],["KeyX",1],["",5],["ArrowRight",32],["",3],["ArrowUp",12],["ArrowRight+ArrowUp",5],["ArrowRight",11],["",9],["Space",2],["",6],["ArrowRight",56],["",3],["ArrowRight",40],["",3],["ArrowDown+ArrowRight",95],["",3],["ArrowRight",16],["",3],["ArrowRight+ArrowUp",5],["ArrowRight",14],["ArrowRight+ArrowUp",8],["ArrowRight",44],["",2],["KeyZ",1],["",17],["KeyZ",1],["",36],["ArrowRight",58],["",3],["ArrowRight",40],["",3],["KeyV",2],["ArrowRight",24],["",29],["Space",2],["",6],["KeyV",2],["",5],["ArrowRight",8],["",3],["ArrowRight+ArrowUp+KeyX",1],["ArrowRight+ArrowUp",16],["ArrowRight",26],["",2],["ArrowRight",37],["",3],["ArrowRight",32],["",3],["KeyV",2],["ArrowRight",24],["",29],["Space",2],["",6],["KeyV",2],["",5],["ArrowRight",8],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",37],["",3],["ArrowRight",143]],
  map:CIELO_MAP.ka},
 {world:'cielo',long:true,energia:true,codigo:'614',id:'kb',reset:true,title:'Islas flotantes',chips:['portal','gemas','código','bloque con valor'],newBlocks:['f_defp','f_callp','f_param'],players:1,
  stations:[{blocks:['f_defp','f_callp','f_param'],titulo:'Nuevo: bloque con valor 🎚️',texto:'Un bloque propio puede recibir un <b>valor</b>, como «mover (5) pasos». Define «salto» <b>con valor</b>: «si ¿tocando el suelo? saltar con fuerza (valor), si no doble salto con fuerza (valor)». En tu ↑ usas «salto con 13». Con el mismo bloque puedes hacer un salto bajito («salto con 8») en otra tecla.',pista:'Arrastra «definir … con valor», escribe «salto» y engánchale el si/si no del salto. Pon el bloque redondo «valor» en la fuerza. En el ↑, cambia el si/si no por «salto con 13».'},{},{}],
  goal:'💎 Recoge las 4 gemas, encuentra el código de 3 cifras y llega a la bandera.',
  explain:'No hay bloques nuevos: tu robot empieza <b>vacío</b> otra vez. Hay gemas y cifras del código en el fondo de <b>pozos</b> y sobre <b>nubes</b>. Usa tu portal para volver de los pozos y di el código frente a la puerta.',
  hint:'V: «si ¿hay portal? viajar, si no poner portal». C: «decir (código encontrado)». Antes de bajar a un pozo, pon el portal. Las nubes se esfuman: salta enseguida.',
  sol:[[...CTRL_CIELO_P,S(B('tecla',{key:'KeyC'}),B('decir',{},null,null,null,{t:B('pw_codigo')}))]], cheat:[CTRL_NEON],
  demo:[["ArrowRight",120],["",3],["ArrowRight",40],["",3],["KeyV",2],["ArrowRight",16],["",29],["KeyV",2],["",32],["KeyZ",1],["",17],["KeyZ",6],["",30],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",5],["",3],["ArrowRight+ArrowUp",14],["ArrowUp",3],["",20],["ArrowUp",6],["ArrowRight+ArrowUp",11],["ArrowRight",13],["",7],["ArrowRight",25],["",15],["ArrowRight",48],["",3],["ArrowRight",40],["",3],["KeyV",2],["ArrowRight",16],["",29],["KeyV",2],["",8],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowLeft",2],["",3],["ArrowRight+ArrowUp",14],["ArrowUp",3],["",20],["ArrowUp",6],["ArrowRight+ArrowUp",11],["ArrowRight",5],["",15],["ArrowRight",25],["",7],["ArrowRight",72],["",3],["KeyC",2],["",10],["ArrowRight",191]],
  map:CIELO_MAP.kb},
 {world:'cielo',id:'kc1',teclaCorta:true,title:'Botón en el pozo',chips:['cooperativo','portal','control pequeño'],newBlocks:[],players:2,
  goal:'🤝 Lleven a los dos robots a la bandera. Un botón está en el fondo de un pozo.',
  explain:'La reja se abre mientras alguien pisa un botón <b>a</b>. Uno está en el fondo de un pozo (de ahí no se sale saltando) y otro detrás de la reja. El robot 1 tiene su portal en la tecla V.',
  hint:'🧩 Control pequeño: «definir usar portal» → «si ¿hay portal? viajar, si no poner portal»; en la tecla V pon solo «usar portal». 1) El robot 1 pone su portal junto al pozo y baja al botón. 2) El robot 2 pasa la reja y pisa el otro botón. 3) El robot 1 viaja a su portal y pasa.',
  sol:[CORTO([...J1(12),PORTAL_TG('KeyV')]),J2(12)], cheat:[[...J1(12),PORTAL_TG('KeyV')],J2(12)],
  demo:[["ArrowRight",24],["",3],["KeyV",2],["ArrowRight",16],["",18],["KeyD",16],["",3],["KeyD+KeyW",12],["KeyD",28],["",2],["KeyD",32],["",3],["KeyV",2],["",5],["ArrowRight+ArrowUp",12],["ArrowRight",28],["",2],["ArrowRight",56],["",3],["ArrowUp",12],["",30],["ArrowRight+KeyD",16],["KeyD",16],["",3]],
  map:CIELO_MAP.kc1},
 {world:'cielo',codigo:'927',id:'kc2',teclaCorta:true,title:'Código entre nubes',chips:['cooperativo','código','control pequeño'],newBlocks:[],players:2,
  goal:'🤝 Encuentren las 3 cifras del código y díganlo frente a la puerta. La última cifra está en el fondo de un pozo.',
  explain:'Una cifra está en una isla alta (se sube por una nube), otra sobre el puente de nubes y otra al final. El puente se esfuma mientras lo pisan: ¡no se detengan!',
  hint:'🧩 Control pequeño: el portal va en un bloque propio «usar portal» y V solo lo llama. Robot 2: sube a la isla por la nube. Robot 1: cruza el puente, pon el portal antes del pozo, baja por la cifra y vuelve. Junto a la puerta: «al presionar C» → «decir (código encontrado)».',
  sol:[CORTO([...J1(12),PORTAL_TG('KeyV'),DECIR(B('pw_codigo'))]),J2(12)], cheat:[[...J1(12),PORTAL_TG('KeyV'),DECIR(B('pw_codigo'))],J2(12)],
  demo:[["KeyD",48],["",3],["KeyA+KeyW",12],["KeyA",3],["",18],["KeyW",6],["KeyA+KeyW",6],["KeyA",10],["",11],["KeyA",25],["",23],["ArrowRight",108],["",3],["KeyV",2],["ArrowRight",14],["",40],["ArrowLeft",4],["",10],["KeyV",2],["",5],["ArrowRight+ArrowUp",12],["ArrowRight",10],["",30],["KeyC",2],["",60],["ArrowRight",30],["",90],["KeyD",104],["",3],["KeyD+KeyW",12],["KeyD",30],["",3],["ArrowRight+KeyD",24],["",3]],
  map:CIELO_MAP.kc2},
 {world:'cielo',ayudante:1,sinTeclasJ:[1],extra:['inicio','esperar','repetir','msg_hat','msg_send'],id:'kc3',teclaCorta:true,title:'El portero automático',chips:['cooperativo','mensajes','control pequeño'],newBlocks:[],players:2,
  goal:'🤝 Lleva al robot 1 a la bandera. El robot 2 no recibe teclas: obedece tus mensajes.',
  explain:'El robot 2 está arriba, sobre el botón <b>b</b>. Hay dos rejas: la <b>A</b> se abre con el botón de abajo y la <b>B</b> con el de arriba. Programa al robot 2: al empezar pone su portal; al recibir «abrir» baja al botón A; al recibir «vamos» viaja a su portal (vuelve al botón B).',
  hint:'🧩 Control pequeño: también «al hacer clic en 🏁» y «al recibir» llevan un solo bloque. Robot 2: «definir preparar» → esperar 1 → poner portal aquí; «al hacer clic en 🏁» → preparar. «definir bajar al botón» → repetir 40: mover 4; «al recibir abrir» → bajar al botón. «al recibir vamos» → viajar al portal. Robot 1: H envía «abrir», J envía «vamos».',
  sol:[[...J1(12),TK('KeyH','msg_send',{m:'abrir'}),TK('KeyJ','msg_send',{m:'vamos'})],[S(B('inicio'),B('f_call',{name:'preparar'})),S(B('f_def',{name:'preparar'}),B('esperar',{n:1}),B('pw_portal')),S(B('msg_hat',{m:'abrir'}),B('f_call',{name:'bajar al botón'})),S(B('f_def',{name:'bajar al botón'}),B('repetir',{n:40},[B('mover',{n:4})])),S(B('msg_hat',{m:'vamos'}),B('pw_viajar'))]], cheat:[[...J1(12),TK('KeyH','msg_send',{m:'abrir'}),TK('KeyJ','msg_send',{m:'vamos'})],[S(B('inicio'),B('esperar',{n:1}),B('pw_portal')),S(B('msg_hat',{m:'abrir'}),B('repetir',{n:40},[B('mover',{n:4})])),S(B('msg_hat',{m:'vamos'}),B('pw_viajar'))]],
  demo:[["",70],["KeyH",2],["",53],["ArrowRight",80],["",3],["ArrowUp",12],["",30],["ArrowRight",8],["",3],["KeyJ",2],["",1],["ArrowRight",40],["",3]],
  map:CIELO_MAP.kc3},
 {world:'cielo',boss:'tormenta',energia:true,trueno:true,id:'kj',teclaCorta:true,title:'Jefe: Nube Tormenta',chips:['jefe','portal automático','control pequeño'],newBlocks:['pw_descansa'],extra:['inicio','siempre','si'],monitor:['pw_descansa'],players:1,
  goal:'👑 Vence a la Nube Tormenta: pégale 4 veces.',
  explain:'La Nube Tormenta deja caer <b>granizo</b> donde estás. Cada tanto baja a <b>descansar</b> en la plataforma alta: ahí se le pega (o se le lanza un orbe). Subir por las nubes toma tiempo: deja tu <b>portal</b> en la plataforma y viaja cuando ella baje. ¡Ojo! Al bajar a descansar suelta un <b>trueno ⚡</b>: mientras descansa, tus teclas no arrancan nada nuevo. Sensor nuevo: <b>«¿la nube descansa? 💤»</b>.',
  hint:'🧩 Control pequeño: guarda en bloques propios el salto/trepar (↑), el orbe (Z) y el portal (V). Haz un bloque propio «vigilar»: «por siempre: si ¿la nube descansa? entonces viajar al portal y pegar», y llámalo desde «al hacer clic en ▶». Sube por las nubes, pon tu portal en la plataforma (V) y baja. Esquiva el granizo. Cuando la nube descanse, tu robot viaja y le pega solo. Después de cada golpe, vuelve a poner el portal arriba.',
  sol:[CORTO([...CTRL_CIELO,S(B('inicio'),B('siempre',{},[B('si',{},[B('pw_viajar'),B('pegar')],B('pw_descansa'))]))])], cheat:[CORTO(CTRL_CIELO)],
  map:CIELO_MAP.kj},
 {world:'cielo',desafio:true,propio:true,noKeys:true,quitar:['saltar','dsalto','planear'],extra:['inicio','hasta','siempre','sobjeto','coger','pw_portal','pw_viajar'],id:'kde',title:'Ida y vuelta',chips:['desafío','portal','bloques propios'],newBlocks:[],players:1,
  goal:'🪙 El teclado está apagado: la llave está al final del pasillo y la puerta está detrás de tu robot. Tráela, coge la estrella y llega a la bandera. Si lo logras, tu grupo gana una moneda.',
  explain:'Un <b>desafío desde cero</b>: tu robot empieza <b>vacío</b> y <b>no recibe teclas</b>. Es el cierre del juego: ordena tu programa en <b>bloques propios</b>. Usa tu portal para recordar dónde empezaste, haz un bloque «buscar la llave» y otro «volver a casa».',
  hint:'«definir buscar la llave» → «repetir hasta que ¿llevo un objeto?: mover 4 y coger». «definir volver a casa» → «viajar al portal» → «por siempre: mover -4». «al hacer clic en 🏁» → «poner portal aquí» → «buscar la llave» → «volver a casa».',
  sol:[[S(B('inicio'),B('pw_portal'),B('f_call',{name:'buscar la llave'}),B('f_call',{name:'volver a casa'})),S(B('f_def',{name:'buscar la llave'}),B('hasta',{},[B('mover',{n:4}),B('coger')],B('sobjeto'))),S(B('f_def',{name:'volver a casa'}),B('pw_viajar'),B('siempre',{},[B('mover',{n:-4})]))]],
  map:CIELO_MAP.kde},
];
const CIELO_SOLO=[
 {world:'cielo',solo:true,monitor:['ssuelta','pw_hayportal'],portal:true,id:'ks1',teclaCorta:true,title:'Torre de nubes',chips:['solo','vertical','portal','control pequeño'],newBlocks:[],players:1,
  goal:'⭐ Sube por las nubes hasta la bandera y recoge las 3 estrellas. Abajo está el vacío.',
  explain:SOLO_EXPLICA+' Las nubes se esfuman cuando las pisas y abajo no hay suelo: si caes, vuelves al inicio. Usa tu <b>portal</b> como punto de control: ponlo en cada descanso y, si caes, viaja a él.',
  hint:'🧩 Control pequeño: ↑ llama a «trepar o saltar», V a «usar portal» y Z a «lanzar si hay energía»: cada uno es un bloque propio. En cada plataforma firme presiona V para poner el portal. Si caes, presiona V otra vez y vuelves.',
  sol:[CORTO(CTRL_CIELO)], cheat:[CTRL_CIELO],
  demo:[["ArrowRight",8],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",13],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",13],["ArrowRight+ArrowUp",17],["ArrowRight",15],["",5],["ArrowRight",8],["",3],["ArrowRight",8],["",3],["ArrowRight+ArrowUp",16],["ArrowUp",1],["",20],["ArrowLeft+ArrowUp",17],["ArrowLeft",7],["",13],["ArrowLeft+ArrowUp",17],["ArrowLeft",15],["",5],["ArrowLeft",8],["",3],["ArrowLeft",8],["",3],["ArrowLeft+ArrowUp",17],["ArrowLeft",7],["",13],["ArrowLeft+ArrowUp",14],["ArrowUp",3],["",20],["ArrowLeft+ArrowUp",17],["ArrowLeft",7],["",13],["ArrowRight",7],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",13],["ArrowRight+ArrowUp",17],["ArrowRight",15],["",13],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",13],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",13],["ArrowRight",8],["",3]],
  map:CIELO_MAP.ks1},
 {world:'cielo',solo:true,portal:true,id:'ks2',teclaCorta:true,title:'El pozo del cielo',chips:['solo','vertical','portal','control pequeño'],newBlocks:[],players:1,
  goal:'⭐ La llave está en el fondo del pozo y la puerta arriba. Baja, recoge las 3 estrellas de las repisas y vuelve con tu portal.',
  explain:SOLO_EXPLICA+' Una vez abajo, no hay forma de subir saltando. Piensa <b>dónde</b> poner el portal antes de bajar.',
  hint:'🧩 Control pequeño: tu portal va en un bloque propio «usar portal». Pon el portal arriba, junto al hueco. Al caer, muévete hacia las repisas para coger las estrellas. Con la llave, viaja al portal y camina a la puerta.',
  sol:[CORTO(CTRL_CIELO)], cheat:[CTRL_CIELO],
  demo:[["ArrowRight",40],["",3],["KeyV",2],["ArrowRight",8],["",3],["ArrowLeft",24],["",2],["ArrowLeft",10],["",3],["ArrowRight",24],["",3],["ArrowRight",24],["",5],["ArrowRight",8],["",3],["ArrowLeft",16],["",3],["ArrowLeft",15],["",14],["ArrowLeft",17],["",3],["ArrowRight",24],["",3],["ArrowRight",16],["",7],["Space",2],["",6],["KeyV",2],["",5],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",37],["",3]],
  map:CIELO_MAP.ks2},
 {world:'cielo',solo:true,portal:true,id:'ks3',teclaCorta:true,title:'La gran tormenta',chips:['solo','vertical','repaso final','apagón','bloques propios'],newBlocks:['pw_nube'],extra:['inicio','siempre','si'],monitor:['pw_nube'],players:1,
  zonas:[{de:9,a:14,r0:1.5,r1:2.5,apagon:true,aviso:'⚡ Apagón sobre las nubes: aquí se cortan los programas que arrancó una tecla. ¡Solo sigue lo que arrancó con ▶!'}],
  goal:'⭐ El repaso final: resorte, llave, slime, puerta, viento y nubes que se esfuman. Llega a la bandera de arriba y recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Aquí se junta <b>todo</b>: apaga al slime, lleva la llave mientras rebotas en el <b>resorte</b>, abre la puerta, deja que el <b>viento</b> te suba y cruza las <b>nubes</b> antes de que se esfumen. Es un buen momento para ordenar tu programa en <b>bloques propios</b> («usar portal», «salto (valor)»). ⚡ Sobre las nubes de arriba hay un <b>apagón</b>: se cortan los programas que arrancó una tecla. Para cruzarlas, tu robot tiene que caminar <b>solo</b>. Sensor nuevo: <b>«¿piso una nube?»</b>.',
  hint:'🧩 Control pequeño: usa tus bloques propios «trepar o saltar» (con «salto (valor)» adentro) y «usar portal». Haz un bloque propio «cruzar nubes»: «por siempre: si ¿piso una nube? entonces mover -4», y llámalo desde «al hacer clic en ▶». X apaga al slime; Espacio coge la llave. Pisa el resorte con la llave y, en el aire, muévete a la derecha. En el viento quédate quieto; arriba, baja a la nube de la izquierda: tu robot la cruza solo.',
  sol:[CORTO([...CTRL_CIELO_P,S(B('inicio'),B('siempre',{},[B('si',{},[B('mover',{n:-4})],B('pw_nube'))]))])], cheat:[CORTO(CTRL_CIELO_P)],
  demo:[["ArrowLeft",30],["",2],["ArrowLeft",8],["",2],["KeyX",1],["",10],["ArrowLeft",30],["",2],["ArrowLeft",3],["",2],["Space",2],["",4],["ArrowLeft+ArrowUp",30],["",2],["ArrowLeft",16],["",34],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",30],["",2],["ArrowRight",3],["",2],["ArrowRight",8],["",2],["ArrowLeft",3],["",37],["ArrowLeft",3],["",2],["ArrowLeft",3],["",17],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",30],["",2],["ArrowLeft",8],["",2],["ArrowLeft",30],["",2]],
  map:CIELO_MAP.ks3},
 //FIN_ks3
 //FIN_CIELO
];
(function(){const learned=new Set(LEVELS.flatMap(l=>l.newBlocks)); for(const lv of CIELO_LV){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];
  if(lv.quitar) lv.blocks=lv.blocks.filter(b=>!lv.quitar.includes(b)); if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];}
  LEVELS.push(...CIELO_LV);})();
// camino Solo: antes del jefe (como en 30-solo.js)
(function(){ for(const lv of [...NEON_SOLO,...CIELO_SOLO]){ const i=LEVELS.findIndex(l=>l.world===lv.world&&l.boss); const jefe=LEVELS[i];
  lv.blocks=[...jefe.blocks,...lv.newBlocks.filter(b=>!jefe.blocks.includes(b))]; if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];
  LEVELS.splice(i,0,lv); } })();
// Neón y Cielo heredan los controles del Desierto (↑ trepa si toca pared): «subir» solo sirve pegado a una pared
(function(){ for(const lv of [...NEON_LV,...NEON_SOLO,...CIELO_LV,...CIELO_SOLO]) if(!lv.desafio) lv.trepar=true; })();
