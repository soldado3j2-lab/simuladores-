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
const J1N=(salto)=>[...J1(salto),TK('KeyX','pegar'),ORBE_SI('KeyZ')];
const J2N=(salto)=>[...J2(salto),TK('KeyE','pegar'),ORBE_SI('KeyR')];

/* --- jefe de Neón: Máquina Arcade ---
   camina hacia el robot y dispara bolitas altas (agáchate) y bajas (salta). Luego se queda quieta y en
   su pantalla aparece una DIANA: un orbe ahí la deja mareada. Mareada se le pega o se le lanza un orbe. */
JEFES_EXTRA.arcade={w:72,h:100,hp:5,name:'Máquina Arcade',
  orbeGolpe(B){ if(B.state==='pantalla'){B.state='dizzy';B.t=0;shakeAmt=8;sfx('hit');burst(B.x+B.w/2,B.y+30,'#30d158',20,4);} else if(B.vuln&&B.inv<=0) pwDanoJefe(B,B.x+B.w/2,B.y+30); },
  update(B,P,pcx,bcx){
    const fast=B.hp<=2, suelo=B.y+B.h;
    if(B.lastHp==null) B.lastHp=B.hp;
    if(B.hp!==B.lastHp){B.lastHp=B.hp; if(B.hp>0){B.state='walk';B.t=0;B.vuln=false;}}
    B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
    if(B.state==='idle'){B.state='walk';B.t=0;}
    if(B.state==='walk'){B.harm=true;B.vuln=false;B.dir=Math.sign(pcx-bcx)||1; if(Math.abs(pcx-bcx)>60) moveX(B,B.dir*(fast?1.6:1.1));
      if(fast&&B.t===30&&enemies.filter(e=>e.alive).length<2) enemies.push({x:bcx-16,y:B.y+B.h-30,w:32,h:26,vy:-6,dir:B.dir,alive:true,deadT:0,onGround:false});
      if(B.t>(fast?50:70)){B.state='shoot';B.t=0;B.shots=fast?4:3;}}
    else if(B.state==='shoot'){ if(B.t%26===10&&B.shots>0){ const alto=B.shots%2===1; B.shots--; shots.push({x:bcx+B.dir*30,y:alto?suelo-31:suelo-11,vx:B.dir*(fast?6:5),vy:0,g:0,r:8,kind:'orb'}); sfx('laser');}
      if(B.t>(fast?110:95)){B.state='pantalla';B.t=0;sfx('coin');} }
    else if(B.state==='pantalla'){ B.harm=true; if(B.t>(fast?80:110)){B.state='walk';B.t=0;} }
    else if(B.state==='dizzy'){B.harm=false;B.vuln=true; if(B.t>(fast?100:130)){B.state='walk';B.t=0;B.vuln=false;}}
  },
  draw(B,bcx){
    const suelo=B.y+B.h, S=132;
    ctx.fillStyle='rgba(59,38,24,.22)'; ctx.beginPath(); ctx.ellipse(bcx,suelo,B.w/2+6,6,0,0,Math.PI*2); ctx.fill();
    const n=B.state==='dizzy'?'mareado':(B.state==='shoot'||B.state==='pantalla')?'ataque':'idle';
    if(!dibIlus('jefe_arcade_'+n,bcx-S/2,suelo-S+6,S,S,false)){
      ctx.fillStyle='#6a5acd'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=3; rr(B.x,B.y,B.w,B.h,10); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#bfe9ff'; rr(B.x+10,B.y+12,B.w-20,34,6); ctx.fill(); ctx.stroke(); }
    if(B.state==='pantalla'){ const cx=bcx, cy=suelo-S+6+S*0.3, on=frame%20<14;   // diana en la pantalla
      [14,9,4].forEach((rad,k)=>{ctx.fillStyle=k%2?'#fff':(on?'#ff453a':'#ff9f0a'); circ(cx,cy,rad); ctx.fill();}); ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; circ(cx,cy,14); ctx.stroke(); }
    if(B.state==='dizzy') dizzyStars(bcx,B.y-6,40);
  }};

const NEON_MAP=/*NMAPAS*/{
 na:["..........................W.........#.......####......................#...........#.......#......#..............", "..........................W.........#.......####......................#...........#.......#......#..............", "..........................W.........#.......####......................#...........#.......#......#..............", "..........................W.........#.......####*.....................#...........#.......#......#..............", "..........................W.........#.......####......................#...........#.......#......#..............", "..........................W.........#.......####....##................#...........#.......#......#..............", "...............*..........W.........#.......####....##................J.........o.J.......J......J..............", "..........................W....K....D.......####....##................J...........J.......J...o..J..............", "..........................W...###...D.......####....##................J...........J.......J......J..............", ".1...$..............$.....W.........D...$...nnnn....##....$.....E..o..J...$..z....J..E..o.J...#..J..z..$....F...", "############..##################################################################################################", "############..##################################################################################################"],
 nb:["....................................#.......................#.....W.............#.............................", "....................................#.......................#.....W.............#.............................", "....................................#.......................#.....W.............#.............................", "....................................#.......................#.....W..........*..#.............................", "....................................#.......................#.....W.............#.............................", "....................................#...............*.......#.....W.............#.............................", ".........q.......................o..J.......................u.....W...........o.J.............................", "........###.........................J.......................u.....W.............J.............................", "....................................J.......................u.....W.......###...J.............................", ".1.z................$.....E.q..E....J.q.z.@..$#.E.qE..E.qE.#u..z..W........$....J.........z....E..E.......F...", "##############..######################################################..#############..#######################", "##############..######################################################~~#############~~#######################"],
 nc1:["......#......#......", "......#......#......", "......#......#......", "......#......#......", "......#......#......", "......#......#......", "....o.J.....oJ..*...", "......J......J......", "......J......J......", ".12...J..E.E.J....F.", "####################", "####################"],
 nc2:["...............#....", "...............#....", "...........*...#....", "...............#....", ".........?..?..#....", "........######.#....", "......#........&....", "...............&....", "....#..........&....", ".12?......E....&..F.", "####################", "####################"],
 nc3:["...............#....", "...............#....", "...............#....", "...............#....", "...............#....", "...............#....", "......*........J....", "...............J....", ".2.............J....", ".z.1....o.E..E.J..F.", "####################", "####################"],
 nj:["....................", "....................", "....................", "....................", "....................", "....................", ".......######.......", "....................", "....................", ".z1...........X...z.", "####################", "####################"],
 nde:["............#...............#......#....", "............#...............#......#....", "............#...............#......#....", "............#...............#......#....", "............#...............#......#....", "............#...............#......#....", "............J...............J......J....", "............J...............J......J....", "............J...............J......J....", ".1....E...o.J..zz...E.*E..o.J..zz.oJ..F.", "########################################", "########################################"],
 ns1:["....................", "....................", "....................", "....................", "....................", "....................", "..F.................", "#################..#", "....................", "....z...E....E..*...", "#..#################", "......J.............", "......J...o....*....", "#################..#", "....................", "....z....E...*......", "#..#################", ".......J............", ".......J...o........", "#################..#", "....................", ".1.......E..........", "####################", "####################"],
 ns2:["..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........#.........", "..........&.........", "..........&...*.F...", "#..#################", "....................", ".....?...E..........", "#################..#", "....................", "..........?....*....", "#..#################", "......u.............", "...?..u.....q.......", "#################..#", "....................", "......*.?...E.......", "#..#################", "....................", "..........q.......1.", "####################", "####################"],
}/*FIN*/;

const NEON_LV=[
 {world:'neon',long:true,energia:true,id:'na',title:'Ciudad de neón',chips:['orbe de energía','variable energía','si … >'],reset:true,inicio:['tecla','mover'],newBlocks:['pw_orbe','pw_energia','op_gt'],players:1,
  stations:[
   {blocks:['saltar'],titulo:'Repaso: saltar.',texto:'Bienvenido a la Ciudad Neón. En el Nivel 1 tu robot empieza <b>vacío</b>: vuelve a programar lo que ya sabes. Primero, saltar.',pista:'«al presionar tecla ↑» + «saltar con fuerza 12». Mantén → y toca ↑ antes del hueco.'},
   {blocks:['coger','pegar'],titulo:'Repaso: coger y pegar.',texto:'La pared de ladrillos se rompe con un golpe y la llave de la repisa abre la puerta.',pista:'«al presionar tecla X» + «pegar» y «al presionar tecla espacio» + «coger / soltar objeto».'},
   {blocks:['agachar','linterna','repetir','dsalto','ssuelo','sisino','spared','subir','bajar'],titulo:'Repaso de los otros mundos.',texto:'Un túnel bajo y un muro alto. Agáchate para el túnel y usa el doble salto para el muro.',pista:'«↓» + «agacharse». Cambia tu ↑: «si ¿tocando el suelo? entonces saltar 13, si no doble salto 13».'},
   {blocks:['pw_orbe'],titulo:'Nuevo: orbe de energía ⚡',texto:'Tu robot puede <b>lanzar orbes de energía</b>. Un orbe <b>congela</b> a los slimes (no los lastima: quedan quietos un rato) y activa las <b>dianas</b>. Cada diana abre la <b>puerta de energía</b> más cercana.',pista:'«al presionar tecla Z» + «lanzar orbe de energía». Mira hacia la diana y presiona Z.'},
   {blocks:['pw_energia','op_gt'],titulo:'Nuevo: la variable «mi energía».',texto:'Mira el <b>monitor</b> de arriba a la derecha: cada orbe gasta <b>25</b> de energía. Si lanzas un orbe sin energía suficiente, tu robot hace <b>sobrecarga</b> y queda mareado. Los <b>cargadores</b> ⚡ te recargan: párate encima.',pista:'Cambia tu Z: «si mi energía > 24 entonces lanzar orbe». Así nunca hace sobrecarga. Si te falta energía, vuelve al cargador.'},
   {}],
  goal:'🌃 Cruza la Ciudad Neón hasta la bandera. En cada 🧩 aprendes algo nuevo.',
  explain:'Tu robot empieza <b>vacío</b>: en el Nivel 1 de cada mundo vuelves a programar todo, desde moverte. En este mundo aprendes a lanzar <b>orbes de energía</b> y a cuidar tu <b>energía</b>, que es una variable.',
  hint:'Arrastra «al presionar tecla →» y engánchale «mover 5 pasos»; haz otro con ← y «mover -5 pasos». Pulsa ▶ Jugar y camina hasta la primera 🧩.',
  sol:[CTRL_NEON], cheat:[CTRL_TREPA],
  demo:[["ArrowRight",72],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",77],["",3],["KeyX",1],["",5],["ArrowRight",32],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",5],["",15],["Space",2],["",6],["ArrowRight",57],["",3],["ArrowRight",40],["",3],["ArrowDown+ArrowRight",95],["",3],["ArrowRight",16],["",3],["ArrowRight+ArrowUp",5],["ArrowRight",14],["ArrowRight+ArrowUp",8],["ArrowRight",44],["",2],["ArrowRight",2],["",3],["ArrowRight",32],["",3],["KeyZ",2],["",22],["KeyZ",2],["",20],["ArrowRight",88],["",3],["ArrowRight",40],["",19],["ArrowRight",8],["",3],["ArrowUp",12],["KeyZ",2],["",31],["ArrowRight",24],["",3],["KeyZ",2],["",20],["ArrowRight",40],["",3],["KeyZ",2],["",20],["ArrowRight",48],["",3],["ArrowUp",7],["KeyZ",2],["",36],["ArrowRight",8],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",71],["",3]],
  map:NEON_MAP.na},
 {world:'neon',long:true,energia:true,id:'nb',reset:true,title:'Avenida de los arcades',chips:['gemas','estrella de poder','energía'],newBlocks:['pw_gemas','pw_poder'],players:1,
  stations:[{},{},{}],
  goal:'💎 Recoge las 5 gemas para abrir la puerta de cristal y llega a la bandera.',
  explain:'Aquí no hay bloques nuevos de movimiento: tu robot empieza <b>vacío</b> otra vez. Hay <b>gemas</b> 💎 para recolectar (la puerta morada pide las 5) y una <b>estrella de poder</b> ⭐: mientras brillas nada te apaga y los slimes que tocas se apagan. Arriba a la derecha ves tu energía y tus gemas.',
  hint:'Arma tus controles y tu Z: «si mi energía > 24 entonces lanzar orbe». Una gema está detrás de una puerta de energía: busca su diana. Coge la estrella justo antes de la fila de slimes.',
  sol:[CTRL_NEON], cheat:[CTRL_TREPA],
  demo:[["ArrowRight",48],["",3],["ArrowUp",12],["ArrowRight+ArrowUp",5],["ArrowRight",12],["",2],["ArrowRight",25],["",3],["ArrowRight",8],["",33],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["KeyZ",1],["ArrowRight",17],["KeyZ",1],["ArrowRight",68],["",3],["ArrowUp",12],["KeyZ",2],["",31],["ArrowRight",80],["",3],["ArrowRight",8],["",32],["ArrowRight",40],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",56],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",7],["",3],["ArrowRight",24],["",3],["KeyX",1],["",5],["ArrowRight",32],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",18],["",2],["ArrowRight",29],["",3],["ArrowUp",3],["KeyZ",2],["",45],["ArrowRight",56],["",3],["ArrowRight+ArrowUp",17],["ArrowRight",26],["",2],["ArrowRight",77],["KeyZ",1],["ArrowRight",17],["KeyZ",6],["ArrowRight",1],["KeyZ",1],["ArrowRight",17],["KeyZ",6],["ArrowRight",12],["",3]],
  map:NEON_MAP.nb},
 {world:'neon',energia:true,energiaIni:50,id:'nc1',title:'Dos cañones',chips:['cooperativo','energía','dianas'],newBlocks:[],players:2,
  goal:'🤝 Lleven a los dos robots a la bandera. Hay 4 blancos y cada robot solo tiene energía para 2 orbes.',
  explain:'Cada robot empieza con <b>50 de energía</b>: 2 orbes. Hay 2 dianas y 2 slimes: <b>ninguno puede solo</b>. Programen al robot 2 en «Jugador 2» (W A D para moverse, Q coge, E pega y R lanza orbe). Repártanse los blancos.',
  hint:'Robot 2: «al presionar tecla R» → «si mi energía > 24 entonces lanzar orbe». 1) Uno salta y dispara a la diana alta. 2) El otro congela los slimes. 3) La última diana está sobre la repisa: súbanse y disparen.',
  sol:[J1N(12),J2N(12)],
  demo:[["ArrowRight",16],["",3],["ArrowUp",14],["KeyZ",2],["",26],["KeyD",24],["",3],["KeyR",1],["",17],["KeyR",1],["",36],["ArrowRight",56],["",3],["ArrowUp",14],["KeyZ",2],["",26],["ArrowRight",40],["",3],["ArrowRight+ArrowUp",8],["ArrowUp",4],["",30],["ArrowRight+KeyD",16],["KeyD",80],["",3]],
  map:NEON_MAP.nc1},
 {world:'neon',energia:true,codigo:'358',id:'nc2',title:'La clave secreta',chips:['cooperativo','código','decir una variable'],newBlocks:['pw_codigo'],players:2,
  goal:'🤝 Encuentren las 3 cifras del código y díganlo frente a la puerta para abrirla.',
  explain:'Las tablillas <b>?</b> guardan las cifras del código. El reportero <b>«código encontrado»</b> tiene las cifras que ya encontraron, en orden. La puerta se abre cuando un robot junto a ella <b>dice</b> el código: «decir (código encontrado)».',
  hint:'1) El robot 2 sube por los escalones y toca las dos tablillas de arriba. 2) El robot 1 toca la de abajo y congela el slime. 3) Junto a la puerta, el robot 1 dice el código: «al presionar tecla C» → «decir» con el reportero «código encontrado» adentro.',
  sol:[[...J1N(12),S(B('tecla',{key:'KeyC'}),B('decir',{},null,null,null,{t:B('pw_codigo')}))],J2N(12)],
  demo:[["ArrowRight",16],["",3],["KeyZ",1],["",17],["KeyZ",4],["",30],["KeyD+KeyW",12],["KeyD",4],["",17],["KeyD+KeyW",12],["KeyD",4],["",17],["KeyD+KeyW",12],["KeyD",4],["",22],["KeyD",24],["",3],["KeyW",12],["",30],["KeyD",8],["",3],["ArrowRight",64],["",3],["ArrowUp",12],["",30],["ArrowRight",24],["",3],["KeyC",2],["",10],["KeyD",16],["",3],["ArrowRight+KeyD",32],["KeyD",1],["",3]],
  map:NEON_MAP.nc2},
 {world:'neon',energia:true,energiaIni:[0,100],ayudante:1,sinTeclasJ:[1],extra:['inicio','siempre','si','op_and'],id:'nc3',title:'Torreta automática',chips:['cooperativo','programa automático','sensor'],newBlocks:['pw_delante'],players:2,monitor:['pw_delante'],
  goal:'🤝 Lleva al robot 1 a la bandera. El robot 1 no tiene energía: el robot 2 lo cubre desde su cargador, solo.',
  explain:'El robot 2 está sobre un cargador y <b>no recibe teclas</b>. Sensor nuevo: <b>«¿diana o slime delante?»</b> dice sí cuando hay un blanco a menos de 7 casillas, a su altura y sin pared en medio. Programa al robot 2 para que dispare solo cuando hay un blanco y tiene energía.',
  hint:'Robot 2: al hacer clic en 🏁 → por siempre → si ¿diana o slime delante? y mi energía > 24 → lanzar orbe. Robot 1: camina detrás de los orbes.',
  sol:[J1(12),[S(B('inicio'),B('siempre',{},[B('si',{},[B('pw_orbe')],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})}))]))]],
  demo:[["",178],["ArrowRight+ArrowUp",17],["ArrowRight",7],["",18],["ArrowRight",88],["",3]],
  map:NEON_MAP.nc3},
 {world:'neon',boss:'arcade',energia:true,id:'nj',title:'Jefe: Máquina Arcade',chips:['jefe','orbes','energía'],newBlocks:[],players:1,
  goal:'👑 Vence a la Máquina Arcade: pégale 5 veces.',
  explain:'La Máquina Arcade dispara bolitas altas y bajas. Cuando se queda quieta aparece una <b>diana en su pantalla</b>: atínale con un orbe y queda mareada. Mareada, pégale o lánzale otro orbe. Los <b>cargadores</b> de las orillas te recargan.',
  hint:'Bolita alta: agáchate. Bolita baja: salta. Guarda energía para cuando salga la diana: «si mi energía > 24 entonces lanzar orbe».',
  sol:[CTRL_NEON],
  map:NEON_MAP.nj},
 {world:'neon',desafio:true,propio:true,noKeys:true,energia:true,quitar:['saltar','dsalto','planear'],extra:['inicio','siempre','si','op_and','pw_delante'],id:'nde',title:'Robot centinela',chips:['desafío','sensor','energía','y'],newBlocks:[],players:1,
  goal:'🪙 El teclado está apagado: tu robot debe cruzar solo la avenida, coger la estrella y llegar a la bandera. Si lo logras, tu grupo gana una moneda.',
  explain:'Un <b>desafío desde cero</b>: tu robot empieza <b>vacío</b> y <b>no recibe teclas</b>. Camina solo y decide cuándo disparar con «¿diana o slime delante?». Ojo con la energía: si dispara sin energía hace sobrecarga y un slime lo alcanza. Los cargadores están en el camino.',
  hint:'«al hacer clic en 🏁» → «por siempre» → [«mover 3 pasos» y «si ¿diana o slime delante? y mi energía > 24 → lanzar orbe»].',
  sol:[[S(B('inicio'),B('siempre',{},[B('mover',{n:3}),B('si',{},[B('pw_orbe')],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})}))]))]],
  map:NEON_MAP.nde},
];
const NEON_SOLO=[
 {world:'neon',solo:true,energia:true,monitor:['pw_delante'],id:'ns1',title:'Torre de neón',chips:['solo','vertical','sensor','reflejo automático'],newBlocks:['pw_delante'],extra:['inicio','siempre','si','op_and'],players:1,
  goal:'⭐ Sube la torre: congela los slimes, activa las dianas y recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Sensor nuevo: <b>«¿diana o slime delante?»</b>. Programa un <b>reflejo</b> que dispare solo: «al hacer clic en 🏁» + «por siempre» + «si ¿diana o slime delante? y mi energía > 24 → lanzar orbe». Mira el monitor de abajo.',
  hint:'Con el reflejo, solo camina con las flechas y salta por los huecos: el robot dispara solo cuando hay un blanco delante. ¡Cuidado con la energía!',
  sol:[[...CTRL_TREPA,S(B('inicio'),B('siempre',{},[B('si',{},[B('pw_orbe')],B('op_and',{},null,null,null,{a:B('pw_delante'),b:B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})}))]))]],
  demo:[["ArrowRight",128],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",113],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",9],["",32],["ArrowRight",104],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",113],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",9],["",37],["ArrowRight",104],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",104],["",3]],
  map:NEON_MAP.ns1},
 {world:'neon',solo:true,energia:true,codigo:'2746',id:'ns2',title:'El código de la torre',chips:['solo','vertical','código','gemas'],newBlocks:['pw_codigo'],players:1,
  goal:'⭐ Sube la torre: recoge 2 gemas, encuentra las 4 cifras del código y dilo frente a la puerta de arriba. Recoge las 3 estrellas.',
  explain:SOLO_EXPLICA+' Las tablillas <b>?</b> guardan las cifras del código (de izquierda a derecha). El reportero <b>«código encontrado»</b> las junta. La puerta de arriba se abre cuando tu robot <b>dice</b> el código junto a ella.',
  hint:'«al presionar tecla C» → «decir (código encontrado)». La puerta morada pide 2 gemas. Toca las 4 tablillas antes de llegar arriba.',
  sol:[[...CTRL_NEON,S(B('tecla',{key:'KeyC'}),B('decir',{},null,null,null,{t:B('pw_codigo')}))]],
  demo:[["ArrowLeft",128],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["KeyZ",2],["",20],["ArrowRight",113],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",113],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",113],["",3],["ArrowUp",8],["ArrowLeft+ArrowUp",9],["ArrowLeft",4],["",10],["ArrowLeft",1],["KeyZ",2],["",20],["ArrowLeft",112],["",3],["ArrowUp",8],["ArrowRight+ArrowUp",9],["ArrowRight",4],["",10],["ArrowRight",41],["",3],["KeyC",2],["",10],["ArrowRight",55],["",3]],
  map:NEON_MAP.ns2},
];
(function(){const learned=new Set(LEVELS.flatMap(l=>l.newBlocks)); for(const lv of NEON_LV){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];
  if(lv.quitar) lv.blocks=lv.blocks.filter(b=>!lv.quitar.includes(b)); if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];}
  LEVELS.push(...NEON_LV);})();
// camino Solo: antes del jefe (como en 30-solo.js)
(function(){ for(const lv of NEON_SOLO){ const i=LEVELS.findIndex(l=>l.world===lv.world&&l.boss); const jefe=LEVELS[i];
  lv.blocks=[...jefe.blocks,...lv.newBlocks.filter(b=>!jefe.blocks.includes(b))]; if(lv.extra) lv.blocks=[...lv.blocks,...lv.extra.filter(b=>!lv.blocks.includes(b))];
  LEVELS.splice(i,0,lv); } })();
