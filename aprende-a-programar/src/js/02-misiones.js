"use strict";
/* =========================================================
   MISIONES
   Mapa: # bloque  1/2 robots  F bandera  * estrella  K llave  D puerta
         O caja  a/b botón  A/B reja  E slime  W muro rompible  ^ pinchos
         M vagoneta  R roca que cae  r roca con ritmo  v carámbano  ! cristal
         I hielo  ~ agua  L lava  > < bandas  Z láser  H hoyo del topo  X jefe
         n techo bajo (solo los 16 px de arriba son sólidos: hay que agacharse)
   ========================================================= */
const E20='....................', G20='####################';
const rp=(ch,n)=>ch.repeat(n);
const CTRL=[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-5})),S(B('tecla',{key:'ArrowUp'}),B('saltar',{n:12})),S(B('tecla',{key:'Space'}),B('coger')),S(B('tecla',{key:'KeyX'}),B('pegar'))];
const CTRL_AG=[...CTRL,S(B('tecla',{key:'ArrowDown'}),B('agachar'))];
const CTRL_LUZ=[...CTRL_AG,S(B('tecla',{key:'KeyL'}),B('linterna'))];
const CTRL_RUN=[...CTRL_LUZ,S(B('tecla',{key:'ShiftLeft'}),B('mover',{n:9}))];
const CTRL_DASH=[...CTRL_RUN,S(B('tecla',{key:'KeyD'}),B('repetir',{n:6},[B('mover',{n:20})]))];
// ↑ con doble salto: si toca el suelo salta; si no, doble salto (hay que soltar ↑ y volver a presionarla)
const UP_DJ=S(B('tecla',{key:'ArrowUp'}),B('sisino',{},[B('saltar',{n:13})],B('ssuelo'),[B('dsalto',{n:13})]));
const CTRL_DJ=[...CTRL_DASH.filter(st=>!(st[0][0]==='tecla'&&st[0][1].key==='ArrowUp')),UP_DJ];
const CTRL_ESC=[...CTRL_DJ,S(B('tecla',{key:'KeyE'}),B('escudo'))];
const CTRL_ALL=[...CTRL_ESC,S(B('tecla',{key:'KeyP'}),B('planear'))];
const WORLDS={
  pradera:{kind:'pradera',n:1,persist:false,name:'Pradera',color:'#30d158',desc:'Eventos y acciones: programa los controles de tu robot',slime:'#af52de',dirt:'#b0773f',dot:'#9a6534',top:'#5ac83a',top2:'#7ee05c',blk:'#55627d',blk2:'#6d7b99',blk3:'#8592b0'},
  cueva:{kind:'cueva',n:2,name:'Cueva',color:'#a2845e',desc:'Bucles y tiempos entre vagonetas, rocas y oscuridad',slime:'#98989d',dirt:'#4a3b33',dot:'#3a2e28',top:'#7a6656',top2:'#9a8470',blk:'#3d3330',blk2:'#55473f',blk3:'#6b5a4f'},
  hielo:{kind:'hielo',n:3,name:'Hielo',color:'#64d2ff',desc:'El bucle del juego sobre suelo resbaloso',slime:'#40c8e0',dirt:'#8ec9ea',dot:'#76b6db',top:'#f4fbff',top2:'#ffffff',blk:'#6fb8de',blk2:'#9fd6f2',blk3:'#d6f0fc'},
  fabrica:{kind:'fabrica',n:4,name:'Fábrica volcán',color:'#ff6b35',desc:'Sensores y decisiones entre bandas, lava y láseres',slime:'#ff6b35',dirt:'#2a2022',dot:'#4a2a22',top:'#4a4a4f',top2:'#ff7a2a',blk:'#4a4f5a',blk2:'#626875',blk3:'#7d8494'},
};
const LEVELS=[
 {world:'pradera',long:true,id:'p1',title:'Aprende a moverte',chips:['eventos','mover','saltar','coger','pegar','decir'],inicio:['tecla','mover'],newBlocks:['tecla','mover','saltar','coger','pegar','decir','inicio'],players:1,
  stations:[
   {blocks:['saltar'],titulo:'Saltar.',texto:'Viene un escalón y un pozo con pinchos. «saltar con fuerza» solo funciona cuando el robot pisa el suelo; el número es la fuerza.',pista:'«al presionar tecla ↑» + «saltar con fuerza 11». Mantén → y toca ↑ justo antes del pozo.'},
   {blocks:['coger'],titulo:'Coger y soltar.',texto:'La puerta está cerrada con llave. «coger / soltar objeto» coge lo que tocas si tienes las manos vacías, y lo suelta si ya llevas algo.',pista:'«al presionar tecla espacio» + «coger / soltar objeto». Sube a la plataforma, coge la llave y llévala a la puerta.'},
   {blocks:['pegar'],titulo:'Pegar.',texto:'Hay slimes y un muro agrietado. «pegar» golpea hacia donde mira tu robot: apaga a los slimes y rompe el muro.',pista:'«al presionar tecla X» + «pegar». Acércate un poco y pega antes de que el slime te toque.'},
   {blocks:['decir','inicio'],titulo:'Decir.',texto:'Esta puerta parlante se abre cuando tu robot le dice algo. Bonus: «al hacer clic en ▶» corre una sola vez cuando empieza el juego.',pista:'«al presionar tecla H» + «decir ¡Ábrete!». Párate cerca de la puerta y presiona H.'}],
  goal:'🚩 Recorre la pradera hasta la bandera. En cada 🧩 aprendes un bloque nuevo.',
  explain:'Todo programa empieza con un <b>evento</b>, como presionar una tecla. Debajo enganchas las <b>acciones</b>. El número es un <b>parámetro</b>: positivo va a la derecha y negativo a la izquierda.',
  hint:'Arrastra «al presionar tecla →» y engánchale «mover 5 pasos». Haz otro con ← y «mover -5 pasos». Pulsa ▶ Jugar y camina hasta la primera 🧩.',
  sol:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-5})),S(B('tecla',{key:'ArrowUp'}),B('saltar',{n:11})),S(B('tecla',{key:'Space'}),B('coger')),S(B('tecla',{key:'KeyX'}),B('pegar')),S(B('tecla',{key:'KeyH'}),B('decir',{t:'¡Ábrete!'})),S(B('inicio'),B('decir',{t:'¡Vamos!'}))]],
  cheat:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-5})),S(B('tecla',{key:'Space'}),B('coger')),S(B('tecla',{key:'KeyX'}),B('pegar')),S(B('tecla',{key:'KeyH'}),B('decir',{t:'¡Ábrete!'}))]],
  demo:[['ArrowRight',128],['ArrowRight+ArrowUp',3],['ArrowRight',33],['ArrowRight+ArrowUp',3],['ArrowRight',45],['ArrowRight+ArrowUp',3],['ArrowRight',45],['ArrowRight+ArrowUp',3],['ArrowRight',31],['',2],['ArrowRight',30],['ArrowRight+ArrowUp',3],['ArrowRight',18],['Space',1],['ArrowRight',51],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',4],['KeyX',1],['',9],['KeyX',1],['',9],['KeyX',1],['',9],['KeyX',1],['ArrowRight',12],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',7],['KeyX',1],['',9],['KeyX',1],['',9],['KeyX',1],['ArrowRight',14],['KeyX',1],['',9],['KeyX',1],['ArrowRight',1],['ArrowRight+ArrowUp',3],['ArrowRight',2],['',3],['KeyX',1],['',2],['ArrowRight',15],['KeyX',1],['ArrowRight',55],['ArrowRight+KeyH',1],['ArrowRight',51],['ArrowRight+ArrowUp',3],['ArrowRight',45],['ArrowRight+ArrowUp',3],['ArrowRight',64]],
  map:["................................................#................#.......#......................","................................................#................#.......#......................","................................................#................#.......#......................","................................................#................#.......#......................","................................................#................#.......#......................","................................................#................#.......#......................",".................................*..............#................#.......#.....*................","..........................................K.....#................#.......#......................","............................##...........###....D................W.......Q...........#..........",".1.......*....$...#.........##........$.........D...$....E...E...W...$...Q..........##......F...","######################...#######...###########################################...###############","######################^^^#######^^^###########################################^^^###############"]},
 {world:'pradera',long:true,id:'p2',title:'El gran recorrido',chips:['todo junto','probar y corregir'],newBlocks:[],players:1,
  stations:[{},{},{},{}],
  goal:'🏞️ Cruza toda la pradera: islas, slimes, una caja para la reja, la llave de arriba, un muro muy alto y la puerta parlante.',
  explain:'Ya tienes todos los bloques de la pradera: tú eliges cuáles usar. El muro del final es más alto: <b>experimenta</b> con la fuerza del salto. Los 📍 son puntos de control.',
  hint:'Si no alcanzas el muro alto, sube la fuerza del salto a 13. La caja se coge y se suelta encima del botón para abrir la reja.',
  sol:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-5})),S(B('tecla',{key:'ArrowUp'}),B('saltar',{n:13})),S(B('tecla',{key:'Space'}),B('coger')),S(B('tecla',{key:'KeyX'}),B('pegar')),S(B('tecla',{key:'KeyH'}),B('decir',{t:'¡Ábrete!'}))]],
  cheat:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-5})),S(B('tecla',{key:'ArrowUp'}),B('saltar',{n:11})),S(B('tecla',{key:'Space'}),B('coger')),S(B('tecla',{key:'KeyX'}),B('pegar')),S(B('tecla',{key:'KeyH'}),B('decir',{t:'¡Ábrete!'}))]],
  demo:[['ArrowRight',32],['ArrowRight+ArrowUp',3],['ArrowRight',40],['ArrowRight+ArrowUp',3],['ArrowRight',37],['ArrowRight+ArrowUp',3],['ArrowRight',37],['ArrowRight+ArrowUp',3],['ArrowRight',164],['KeyX',1],['ArrowRight',1],['ArrowRight+ArrowUp',3],['ArrowRight',1],['',4],['ArrowRight',27],['KeyX',1],['ArrowRight',62],['KeyX',1],['',2],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['Space',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',6],['KeyX',1],['',9],['KeyX',1],['',9],['KeyX',1],['ArrowRight',9],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['Space',1],['',1],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',9],['KeyX',1],['',9],['KeyX',1],['',9],['KeyX',1],['ArrowRight',16],['ArrowRight+ArrowUp',3],['ArrowRight',53],['ArrowRight+ArrowUp',3],['ArrowRight',26],['',6],['ArrowRight',2],['ArrowRight+ArrowUp',3],['ArrowRight',29],['',3],['ArrowRight',8],['ArrowRight+ArrowUp',3],['ArrowRight',30],['Space',1],['ArrowRight',7],['ArrowRight+ArrowUp',3],['ArrowRight',125],['ArrowRight+ArrowUp',3],['ArrowRight',27],['ArrowRight+ArrowUp',3],['ArrowRight',49],['ArrowRight+KeyH',1],['ArrowRight',47],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',2],['KeyX',1],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['ArrowRight',1],['',1],['KeyX',1],['',1],['ArrowRight',1],['',3],['ArrowRight',1],['',3],['ArrowRight',1],['KeyX',1],['',2],['ArrowRight',1],['',2],['ArrowRight',1],['',3],['KeyX',1],['',9],['KeyX',1],['ArrowRight',15],['ArrowRight+ArrowUp',3],['ArrowRight',45],['ArrowRight+ArrowUp',3],['ArrowRight',39]],
  map:["..........................................#.....................#.........................#..................#......................","..........................................#.....................#.........................#..................#......................","..........................................#.....................#.........................#..................#......................","..........................................#.....................#....................K....#..................#......................","..........................................#.....................#...................###...#..................#......................","...................*.................*....#.....................#...............*.........#..................#......................","....................................E.....#.....................#..............###........#..................#........*.............","..................###.............#####...#.....................#.........................#........##........#......................",".......#......##..........................W.....................A.........###.............D........##........Q......................",".1....##..................$....E..........W..E...E...$..O....a..A.......$.................D....$...##........Q...E.........###..F...","###########............############################################...#################################...###########....###########","###########^^^^^^^^^^^^############################################^^^#################################^^^###########^^^^###########"]},
 {world:'pradera',id:'pc',title:'Puertas de colores',chips:['cooperativo','planificar'],newBlocks:[],players:2,
  goal:'🤝 Lleven a los dos robots a la bandera. Cada botón abre la reja de su color solo mientras alguien lo pisa.',
  explain:'Es un <b>puzzle</b>: piensen el orden antes de moverse. Programen al robot naranja en la pestaña «Jugador 2» con otras teclas (por ejemplo W A D, S para coger). Una caja también puede pisar un botón.',
  hint:'1) Uno pisa el botón rojo para que pase el otro. 2) Del otro lado hay otro botón rojo. 3) La caja va en el botón azul. 4) El botón verde abre la reja verde; hay otro botón verde al final para que pase el último.',
  sol:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:5})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-5})),S(B('tecla',{key:'ArrowUp'}),B('saltar',{n:11})),S(B('tecla',{key:'Space'}),B('coger'))],
       [S(B('tecla',{key:'KeyD'}),B('mover',{n:5})),S(B('tecla',{key:'KeyA'}),B('mover',{n:-5})),S(B('tecla',{key:'KeyW'}),B('saltar',{n:11})),S(B('tecla',{key:'KeyS'}),B('coger'))]],
  demo:[['ArrowRight',24],['KeyD',56],['ArrowRight',32],['Space',2],['',6],['ArrowRight',32],['Space',2],['',6],['KeyD',16],['ArrowRight',32],['Space',2],['',6],['ArrowRight',16],['KeyD',56]],
  map:[".......#.....#.#.#..",".......#.....#.#.#..",".......#.....#.#.#..",".......#.....#.#.#..",".......#.....#.#.#..",".......#.....#.#.#..",".......#.....#.#.#..",".......#.....#.#.#..",".......A.....B.C.D..",".12.a..AOa.cbB.CKDcF","####################","####################"]},

 {world:'pradera',boss:'slime',id:'b1',title:'Jefe: Rey Slime',chips:['jefe','usa tu código'],newBlocks:[],players:1,
  goal:'👑 Derrota al Rey Slime: pégale 5 veces.',
  explain:'El Rey Slime salta hacia ti. Cuando cae al suelo queda <b>mareado</b> unos segundos: ese es tu momento para pegarle. Programa tus controles (moverte, saltar y pegar) y véncelo.',
  hint:'Aléjate cuando salte y acércate cuando caiga. Si te falta algún control, agrégalo en «Mi robot» (por ejemplo «al presionar tecla X» + «pegar»).',
  sol:[CTRL],
  map:[E20,E20,E20,E20,E20,E20,E20,'...###........###...',E20,'.1............X.....',G20,G20]},
 {world:'cueva',dark:true,id:'c1',title:'Vagonetas',chips:['vagonetas','oscuridad'],newBlocks:[],players:1,
  goal:'⛏️ Cruza la mina oscura en las vagonetas, atrapa las 2 estrellas y llega a la bandera.',
  explain:'Tu robot trae su programa de la Pradera: aquí no hace falta programar nada nuevo. La cueva está oscura: solo ves cerca de tu robot y de los cristales. Ojo con las rocas del techo: <b>tiemblan</b> antes de caer.',
  hint:'Espera a que la vagoneta llegue al borde, súbete y salta al otro lado cuando llegue. Si no alcanzas una estrella, sube la fuerza de «saltar» en «Mi robot».',
  sol:[CTRL],
  demo:[['',150],['ArrowRight',57],['',113],['ArrowRight',20],['ArrowRight+ArrowUp',3],['ArrowRight',37],['',140],['ArrowRight',11],['',136],['ArrowRight',18],['ArrowRight+ArrowUp',3],['ArrowRight',60]],
  map:[rp('#',36),'#'+rp('.',16)+'R'+rp('.',13)+'R'+rp('.',3)+'#','#'+rp('.',34)+'#','#..!'+rp('.',15)+'!'+rp('.',15)+'#','#'+rp('.',34)+'#','#'+rp('.',34)+'#','#'+rp('.',34)+'#',
       '#'+rp('.',14)+'*'+rp('.',11)+'*'+rp('.',7)+'#','#'+rp('.',34)+'#','#1'+rp('.',5)+'!'+rp('.',21)+'!'+rp('.',3)+'F.#',
       rp('#',8)+'M'+rp('.',5)+rp('#',6)+'M'+rp('.',6)+rp('#',9), rp('#',8)+rp('^',6)+rp('#',6)+rp('^',7)+rp('#',9)]},
 {world:'cueva',id:'c2',title:'Túnel bajo',chips:['agacharse','habilidad nueva'],newBlocks:['agachar'],players:1,
  goal:'🕳️ Pasa por los túneles bajos hasta la bandera.',
  explain:'Los túneles son muy bajos: tu robot de pie no cabe. Necesita una <b>habilidad nueva</b>: «agacharse». Mientras la tecla está presionada, el robot se hace pequeño y camina más lento. Si sueltas la tecla dentro del túnel, se queda agachado hasta que haya espacio para levantarse.',
  hint:'En «Mi robot» agrega «al presionar tecla ↓» con «agacharse». Luego mantén presionadas → y ↓ a la vez para cruzar el túnel.',
  sol:[CTRL_AG], cheat:[CTRL],
  demo:[['ArrowRight',36],['ArrowRight+ArrowDown',40],['ArrowRight',60],['ArrowRight+ArrowDown',70],['ArrowRight',60]],
  map:[rp('#',24),'#'+rp('.',5)+rp('#',4)+rp('.',5)+rp('#',3)+rp('.',5)+'#',...Array(7).fill('#'+rp('.',5)+rp('#',4)+rp('.',5)+rp('#',3)+rp('.',5)+'#'),
       '#1'+rp('.',4)+rp('n',4)+rp('.',5)+rp('n',3)+rp('.',3)+'F.#',rp('#',24),rp('#',24)]},
 {world:'cueva',dark:true,lamp:true,id:'c4',title:'Sin luz',chips:['linterna','encender y apagar'],newBlocks:['linterna'],players:1,
  goal:'🔦 La cueva está a oscuras. Enciende tu linterna, esquiva los pinchos y salta los huecos hasta la bandera.',
  explain:'Aquí no hay cristales que alumbren: sin luz casi no ves nada. La habilidad nueva «encender / apagar linterna» cambia de estado <b>cada vez</b> que se ejecuta: si está apagada la enciende y si está encendida la apaga. Por eso basta con tocar la tecla una vez.',
  hint:'En «Mi robot» agrega «al presionar tecla L» con «encender / apagar linterna». Toca L una sola vez y avanza saltando los pinchos y los huecos.',
  sol:[CTRL_LUZ],
  demo:[['KeyL',3],['ArrowRight',36],['ArrowRight+ArrowUp',3],['ArrowRight',41],['ArrowRight+ArrowUp',3],['ArrowRight',35],['ArrowRight+ArrowUp',6],['ArrowRight',38],['ArrowRight+ArrowUp',3],['ArrowRight',80]],
  map:(()=>{const r9=('#1'+rp('.',29)+'#').split(''); r9[8]='^'; r9[18]='^'; r9[19]='^'; r9[28]='F';
    const g=rp('#',32).split(''); for(const c of [13,14,23,24,25]) g[c]='.';
    return [rp('#',32),...Array(8).fill('#'+rp('.',30)+'#'),r9.join(''),g.join(''),g.join('')];})()},
 {world:'cueva',id:'c5',title:'¡Corre!',chips:['correr','mismo bloque, otro número'],newBlocks:[],players:1,
  chaser:{speed:6.5,startDelay:60},
  goal:'🪨 ¡Una roca gigante rueda detrás de ti! Corre hasta la bandera sin que te alcance.',
  explain:'Caminando con «mover 5» la roca te alcanza. No hace falta un bloque nuevo: usa el <b>mismo bloque con otro número</b>. Programa una tecla para <b>correr</b>, por ejemplo «al presionar tecla Shift izq.» con «mover 9 pasos». Un parámetro más grande hace al robot más rápido.',
  hint:'En «Mi robot» agrega «al presionar tecla Shift izq.» con «mover 9 pasos». Mantén Shift para correr y salta los obstáculos con ↑.',
  sol:[CTRL_RUN], cheat:[[...CTRL_LUZ,S(B('tecla',{key:'ShiftLeft'}),B('mover',{n:5}))]],
  demo:[['ShiftLeft',37],['ShiftLeft+ArrowUp',3],['ShiftLeft',44],['ShiftLeft+ArrowUp',3],['ShiftLeft',40],['ShiftLeft+ArrowUp',3],['ShiftLeft',90]],
  map:(()=>{const r9=('#1'+rp('.',45)+'#').split(''); r9[14]='#'; r9[34]='#'; r9[45]='F';
    const g=rp('#',48).split(''); for(const c of [24,25]) g[c]='.';
    return [rp('#',48),...Array(8).fill('#'+rp('.',46)+'#'),r9.join(''),g.join(''),g.join('')];})()},
 {world:'cueva',boss:'topo',id:'b2',title:'Jefe: Topo Gigante',chips:['jefe','reflejos'],newBlocks:[],players:1,
  goal:'👑 Derrota al Topo Gigante: pégale 6 veces cuando salga de un hoyo.',
  explain:'El topo aparece en uno de los tres hoyos y lanza <b>terrones rectos a la altura de tu cabeza</b>: agáchate para que pasen por encima. Además caen rocas del techo: mira la <b>sombra</b> en el suelo para saber dónde van a caer.',
  hint:'Cuando veas venir un terrón, mantén presionada tu tecla de agacharte. Quédate cerca del centro y pégale apenas asome.',
  sol:[CTRL_RUN],
  map:[G20,'#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#...##........##...#','#'+rp('.',18)+'#','#1...H....H....H...#',G20,G20]},
 {world:'hielo',id:'h1',title:'Pista de hielo',chips:['suelo resbaloso','ajustar parámetros'],newBlocks:[],players:1,
  goal:'⛸️ Cruza la pista de hielo sin caer al agua y recoge las 2 estrellas.',
  explain:'En el hielo el robot <b>resbala</b>: tarda en arrancar y en frenar. Suelta la tecla antes o prueba números más pequeños en «mover». El agua helada te regresa al inicio.',
  hint:'Suelta la flecha antes del borde y salta el agua con impulso. Puedes cambiar los números de «Mi robot» cuando quieras.',
  sol:[CTRL],
  demo:[['ArrowRight',69],['ArrowRight+ArrowUp',3],['',37],['ArrowRight',16],['ArrowRight+ArrowUp',3],['ArrowRight',40],['ArrowRight',30],['ArrowRight+ArrowUp',3],['ArrowRight',80]],
  map:[rp('.',32),rp('.',32),rp('.',32),rp('.',32),rp('.',32),rp('.',32),rp('.',32),rp('.',32),rp('.',10)+'*'+rp('.',10)+'*'+rp('.',10),'.1'+rp('.',20)+'#'+rp('.',6)+'F..',
       rp('#',6)+rp('I',8)+rp('~',3)+rp('I',7)+rp('#',3)+rp('I',5), rp('#',6)+rp('I',8)+rp('#',3)+rp('I',7)+rp('#',3)+rp('I',5)]},
 {world:'hielo',id:'h2',title:'Impulso',chips:['repetir','impulso'],newBlocks:['repetir'],players:1,
  goal:'💨 Cruza los huecos con techo: no se pueden saltar. ¡Necesitas un impulso!',
  explain:'Un <b>bucle</b> repite acciones. «repetir 6 veces: mover 20 pasos» empuja al robot 20 pasos en cada vuelta (una vuelta por cuadro de animación): ¡120 pasos en un instante! Así se hace un <b>impulso</b>. Corriendo con «mover 9» el robot cae antes de llegar al otro lado.',
  hint:'En «Mi robot» agrega «al presionar tecla D» con «repetir 6 veces» y adentro «mover 20 pasos». Acércate al borde y presiona D.',
  sol:[CTRL_DASH], cheat:[[...CTRL_RUN,S(B('tecla',{key:'KeyD'}),B('mover',{n:9}))]],
  demo:[['ArrowRight',44],['KeyD',8],['ArrowRight',50],['KeyD',8],['ArrowRight',60]],
  map:(()=>{const r9=('#1'+rp('.',27)+'#').split(''); r9[27]='F';
    const r8=rp('.',30).split(''); for(let c=6;c<=14;c++) r8[c]='#'; for(let c=17;c<=25;c++) r8[c]='#';
    const g=rp('#',30).split(''); for(const c of [9,10,11,20,21,22]) g[c]='.';
    return [...Array(8).fill(rp('.',30)),r8.join(''),r9.join(''),g.join(''),g.join('')];})()},
 {world:'hielo',zone:'nivel',disabled:['tecla'],id:'m10',title:'El bucle del juego',chips:['por siempre','si… entonces'],newBlocks:['siempre','si','stecla'],players:1,
  goal:'🔁 En esta misión tus programas «al presionar tecla» están apagados. Crea tus controles como en un videojuego de verdad: con un bucle que nunca termina.',
  explain:'Los videojuegos tienen un <b>bucle por siempre</b> que revisa todo el tiempo qué teclas presionas. Adentro va una <b>condición</b>: «si ¿tecla → presionada? entonces mover 5». Si la respuesta es verdadera, se ejecuta lo de adentro; si es falsa, se salta.',
  hint:'En «Este nivel»: «al hacer clic en ▶» → «por siempre» → adentro tres «si … entonces» con ¿tecla → presionada? (mover 5), ¿tecla ← presionada? (mover -5) y ¿tecla ↑ presionada? (saltar 11). Arrastra la pregunta celeste al hueco del «si».',
  sol:[[S(B('inicio'),B('siempre',{},[B('si',{},[B('mover',{n:5})],B('stecla',{key:'ArrowRight'})),B('si',{},[B('mover',{n:-5})],B('stecla',{key:'ArrowLeft'})),B('si',{},[B('saltar',{n:11})],B('stecla',{key:'ArrowUp'}))]))]],
  demo:[['ArrowRight',24],['ArrowRight+ArrowUp',3],['ArrowRight',50],['ArrowRight+ArrowUp',3],['ArrowRight',14],['ArrowRight+ArrowUp',3],['ArrowRight',30],['ArrowRight+ArrowUp',3],['ArrowRight',60]],
  map:[E20,E20,E20,E20,E20,E20,E20,'......*.......#.....','.....###......#.....','.1...........##..F..',G20,G20]},
 {world:'hielo',id:'h4',title:'Doble salto',chips:['doble salto','si… si no'],newBlocks:['dsalto','ssuelo','sisino'],players:1,
  goal:'🦘 Sube el muro gigante: con un solo salto no alcanzas, ni con fuerza 16.',
  explain:'«doble salto» solo funciona <b>en el aire</b>, una vez por salto, y solo si <b>vuelves a presionar</b> la tecla. Usa la decisión «si … entonces … si no» con el sensor «¿tocando el suelo?»: si estás en el suelo, salta; si no, haz el doble salto.',
  hint:'Cambia tu programa de ↑ en «Mi robot»: «al presionar tecla ↑» → «si ¿tocando el suelo? entonces saltar con fuerza 13, si no doble salto con fuerza 13». Presiona ↑, suelta y vuelve a presionar en lo más alto.',
  sol:[CTRL_DJ], cheat:[CTRL_DASH],
  demo:[['ArrowRight',30],['ArrowRight+ArrowUp',3],['ArrowRight',12],['ArrowRight+ArrowUp',3],['ArrowRight',150]],
  demoHold:[['ArrowRight',30],['ArrowRight+ArrowUp',140]],
  map:(()=>{const r=k=>{const a=('.'+rp('.',22)+'.').split(''); if(k>=4&&k<=9){a[10]='#';a[11]='#';} if(k===9){a[1]='1';a[20]='F';} return a.join('');};
    return [...Array(10).fill(0).map((_,k)=>r(k)),rp('#',24),rp('#',24)];})()},
 {world:'hielo',id:'h3',title:'Desafío helado',chips:['desafío','sensores nuevos'],newBlocks:['sobjeto'],players:1,
  goal:'❄️ Coge la llave, abre la puerta y llega a la bandera sin que te caigan los carámbanos.',
  explain:'Este desafío junta todo: tus controles, coger objetos, pegar a los slimes de hielo y esquivar los carámbanos que caen cuando pasas debajo. Bonus: con «si ¿llevo un objeto?» tu robot puede avisar que tiene la llave.',
  hint:'Salta a la plataforma por la llave (cuidado con el agua de abajo) y pasa rápido bajo los carámbanos: tiemblan antes de caer.',
  sol:[CTRL],
  demo:[['ArrowRight',37],['ArrowRight+ArrowUp',3],['ArrowRight',40],['Space',3],['',198],['ArrowRight',29],['ArrowRight+KeyX',20],['ArrowRight',100]],
  map:[rp('#',30),'#'+rp('.',5)+'v'+rp('.',8)+'v'+rp('.',7)+'#.v...#','#'+rp('.',22)+'#'+rp('.',5)+'#','#'+rp('.',22)+'#'+rp('.',5)+'#','#'+rp('.',22)+'#'+rp('.',5)+'#','#'+rp('.',22)+'#'+rp('.',5)+'#','#'+rp('.',22)+'#'+rp('.',5)+'#',
       '#'+rp('.',10)+'K'+rp('.',11)+'#'+rp('.',5)+'#','#'+rp('.',9)+'###'+rp('.',10)+'D'+rp('.',5)+'#','#1'+rp('.',16)+'E'+rp('.',4)+'D...F.#',
       rp('#',5)+rp('I',4)+rp('~',3)+rp('I',9)+rp('#',9), rp('#',5)+rp('I',4)+rp('#',3)+rp('I',9)+rp('#',9)]},
 {world:'hielo',boss:'yeti',id:'b3',title:'Jefe: Yeti',chips:['jefe','patrones'],newBlocks:[],players:1,
  goal:'👑 Derrota al Yeti: haz que choque contra la pared y pégale mientras está aturdido.',
  explain:'El Yeti lanza bolas de nieve y luego <b>embiste</b>. Si solo huyes por el suelo, frena antes de la pared. Pero si lo <b>saltas</b> mientras embiste (el doble salto ayuda), choca contra la pared y queda aturdido: ese es el momento de pegarle.',
  hint:'Espéralo cerca de una pared. Cuando ruja y embista, salta por encima de él con doble salto y bájate a pegarle mientras está aturdido.',
  sol:[CTRL_DJ],
  map:['#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#...###......###...#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#1'+rp('.',13)+'X...#',G20,G20]},
 {world:'fabrica',id:'f1',title:'Bandas y lava',chips:['bandas transportadoras','lava'],newBlocks:[],players:1,
  goal:'🏭 Atraviesa las bandas transportadoras sin caer en la lava y atrapa la estrella.',
  explain:'Las bandas te empujan: unas a favor y otras en contra. Si una banda te empuja hacia atrás, tu robot necesita más pasos para avanzar. La lava te regresa al inicio.',
  hint:'Salta la lava con impulso. Si la banda en contra te frena mucho, sube el número de «mover» en «Mi robot».',
  sol:[CTRL],
  demo:[['ArrowRight',55],['ArrowRight+ArrowUp',3],['ArrowRight',40],['ArrowRight+ArrowUp',3],['ArrowRight',58],['ArrowRight+ArrowUp',3],['ArrowRight',60]],
  map:[rp('.',34),rp('.',34),rp('.',34),rp('.',34),rp('.',34),rp('.',34),rp('.',34),rp('.',17)+'*'+rp('.',16),rp('.',16)+'###'+rp('.',15),'.1'+rp('.',29)+'F..',
       rp('#',5)+rp('>',6)+rp('L',3)+rp('<',6)+rp('#',3)+rp('L',3)+rp('>',4)+rp('#',4), rp('#',11)+rp('L',3)+rp('#',9)+rp('L',3)+rp('#',8)]},
 {world:'fabrica',laserAlways:true,id:'f2',title:'Escudo',chips:['escudo','habilidad nueva'],newBlocks:['escudo'],players:1,
  goal:'🛡️ Estos láseres no se apagan nunca. Atraviésalos con tu escudo hasta la bandera.',
  explain:'Mientras la tecla del <b>escudo</b> está presionada, los láseres, las rocas y los disparos no te apagan, pero el robot avanza muy despacio. ¡Ojo! El escudo <b>no</b> te protege de la lava, los pinchos ni las caídas.',
  hint:'En «Mi robot» agrega «al presionar tecla E» con «escudo». Antes de cada láser mantén presionadas E y → a la vez, y suelta E cuando ya pasaste.',
  sol:[CTRL_ESC], cheat:[CTRL_DJ],
  demo:[['ArrowRight',43],['ArrowRight+KeyE',40],['ArrowRight',28],['ArrowRight+KeyE',40],['ArrowRight',28],['ArrowRight+KeyE',40],['ArrowRight',80]],
  map:(()=>{const r1=rp('.',26).split(''); r1[0]='#'; r1[25]='#'; for(const c of [7,12,17]) r1[c]='Z';
    return [rp('#',26),r1.join(''),...Array(7).fill('#'+rp('.',24)+'#'),'#1'+rp('.',21)+'F.#',rp('#',26),rp('#',26)];})()},
 {world:'fabrica',id:'f4',title:'Planear',chips:['planear','habilidad nueva'],newBlocks:['planear'],players:1,
  goal:'🪂 El lago de lava es demasiado largo para cualquier salto. ¡Planea para cruzarlo!',
  explain:'La habilidad «planear» hace que el robot caiga <b>despacio</b> mientras la tecla está presionada, pero solo cuando ya está en el aire. Salta, presiona la tecla de planear y avanza: así llegas muchísimo más lejos.',
  hint:'En «Mi robot» agrega «al presionar tecla P» con «planear». Corre (Shift + →), salta en el borde y mantén presionada P mientras cruzas la lava.',
  sol:[CTRL_ALL], cheat:[CTRL_ESC],
  demo:[['ShiftLeft+ArrowRight',6],['ShiftLeft+ArrowRight+ArrowUp',3],['ShiftLeft+ArrowRight+KeyP',90],['ArrowRight',60]],
  map:(()=>{const g=rp('#',26).split(''); for(let c=4;c<=18;c++) g[c]='L';
    return [...Array(9).fill('#'+rp('.',24)+'#'),'#1'+rp('.',21)+'F.#',g.join(''),rp('#',26)];})()},
 {world:'fabrica',laserAlways:true,id:'f5',title:'Prueba final',chips:['todas las habilidades','planificar'],newBlocks:[],players:1,
  goal:'🏁 La prueba final: cada tramo pide una habilidad distinta. ¡Usa todo tu robot!',
  explain:'Aquí no hay bloques nuevos: tu robot ya sabe agacharse, correr, dar un impulso, hacer doble salto, usar el escudo y planear. Mira cada obstáculo y <b>piensa qué habilidad necesitas</b> antes de llegar a él.',
  hint:'Túnel bajo: agáchate. Hueco con techo: impulso. Muro gigante: doble salto. Láser: escudo. Lava: corre, salta y planea. Si te falta una habilidad, agrégala en «Mi robot».',
  sol:[CTRL_ALL],
  demo:[['ArrowRight',36],['ArrowRight+ArrowDown',70],['ArrowRight',46],['KeyD',8],['ArrowRight',25],['ArrowRight+ArrowUp',3],['ArrowRight',12],['ArrowRight+ArrowUp',3],
        ['ArrowRight',74],['ArrowRight+KeyE',40],['ShiftLeft+ArrowRight',13],['ShiftLeft+ArrowRight+ArrowUp',3],['ShiftLeft+ArrowRight+KeyP',90],['ArrowRight',60]],
  map:(()=>{const W=62, rows=[...Array(12)].map(()=>rp('.',W).split(''));
    for(let r=0;r<12;r++){rows[r][0]='#'; rows[r][W-1]='#';}
    for(let c=0;c<W;c++){rows[10][c]='#'; rows[11][c]='#';}
    for(let c=5;c<=8;c++){for(let r=0;r<=8;r++) rows[r][c]='#'; rows[9][c]='n';}      // túnel bajo
    for(let c=12;c<=20;c++) rows[8][c]='#'; for(const c of [15,16,17]){rows[10][c]='.'; rows[11][c]='.';}  // hueco con techo
    for(let r=4;r<=9;r++){rows[r][27]='#'; rows[r][28]='#';}                         // muro gigante
    rows[0][34]='Z';                                                                  // láser sin pausa
    for(let c=40;c<=54;c++) rows[10][c]='L';                                          // lago de lava
    rows[9][1]='1'; rows[9][59]='F';
    return rows.map(r=>r.join(''));})()},
 {world:'fabrica',boss:'mecha',id:'b4',title:'Jefe final: Mecha X',chips:['jefe final','todo junto'],newBlocks:[],players:1,
  goal:'👑 Jefe final: derrota a Mecha X pegándole en el núcleo cuando se abre.',
  explain:'Mecha X lanza bombas (mira su sombra) y luego dispara un <b>barrido de láser</b> que cruza toda la sala sin huecos: solo lo aguantas con el <b>escudo</b>. Después del barrido abre su <b>núcleo</b> brillante: corre y pégale. Cuando le queda poca energía se vuelve más rápido.',
  hint:'Aléjate de las sombras de las bombas, mantén el escudo cuando llegue el barrido y ataca solo cuando el núcleo brille.',
  sol:[CTRL_ALL],
  map:['#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#..###...###.......#','#'+rp('.',18)+'#','#1'+rp('.',14)+'X..#',G20,G20]},
];
(function(){const learned=new Set(); for(const lv of LEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();

/* --- JUEGO 2 · Piloto automático: las misiones donde el robot se mueve solo --- */
const LEVELS2=[
 {world:'cueva',zone:'nivel',id:'m9',title:'Piloto automático',chips:['repetir','secuencias'],newBlocks:['repetir','esperar'],players:1,noKeys:true,
  goal:'🤖 El teclado está apagado. Programa todo el recorrido para que el robot atrape la estrella y llegue solo a la bandera.',
  explain:'Un <b>bucle</b> repite acciones. «repetir 40 veces: mover 5 pasos» mueve 5 pasos en cada vuelta (una vuelta por cuadro de animación), o sea 200 pasos en total. Los bloques se ejecutan <b>en orden</b>, de arriba hacia abajo.',
  hint:'En la pestaña «Este nivel», debajo de «al hacer clic en ▶»: «repetir 40 veces» con «mover 5 pasos» adentro, luego «saltar con fuerza 11» y otro «repetir 80 veces» con «mover 5 pasos». Si no atrapas la estrella, cambia los números y vuelve a probar.',
  sol:[[S(B('inicio'),B('repetir',{n:40},[B('mover',{n:5})]),B('saltar',{n:11}),B('repetir',{n:80},[B('mover',{n:5})]))]],
  map:[E20,E20,E20,E20,E20,E20,E20,'........*...........',E20,'.1.....#.......F....',G20,G20]},
 {world:'cueva',zone:'nivel',noKeys:true,id:'c3',title:'Lluvia de rocas',chips:['esperar','tiempos'],newBlocks:[],players:1,
  goal:'🪨 El teclado está apagado. Programa al robot para que pase bajo las rocas sin que le caigan encima.',
  explain:'Las rocas caen siempre con el mismo <b>ritmo</b>. Observa primero y usa «esperar» para que el robot se detenga antes de cada roca y siga cuando ya cayó. Programar con tiempos es como hacer un semáforo.',
  hint:'En «Este nivel»: «al hacer clic en ▶», «repetir 46 veces: mover 5», «esperar 0.5», «repetir 48 veces: mover 5», «esperar 0.5» y «repetir 70 veces: mover 5». Ajusta los números si una roca te alcanza.',
  sol:[[S(B('inicio'),B('repetir',{n:46},[B('mover',{n:5})]),B('esperar',{n:0.5}),B('repetir',{n:48},[B('mover',{n:5})]),B('esperar',{n:0.5}),B('repetir',{n:70},[B('mover',{n:5})]))]],
  map:[rp('#',24),'#'+rp('.',7)+'r'+rp('.',5)+'r'+rp('.',8)+'#','#'+rp('.',22)+'#','#'+rp('.',22)+'#','#'+rp('.',22)+'#','#'+rp('.',22)+'#','#'+rp('.',22)+'#','#'+rp('.',22)+'#','#'+rp('.',22)+'#','#1'+rp('.',19)+'F.#',rp('#',24),rp('#',24)]},
 {world:'fabrica',zone:'nivel',id:'m11',title:'Robot inteligente',chips:['sensores','si… si no'],newBlocks:['siempre','si','smuro','sslime','sisino'],players:1,noKeys:true,enemyDir:1,
  goal:'🧠 Teclado apagado otra vez. Haz que tu robot avance solo y use sus sensores para saltar los muros y vencer a los slimes.',
  explain:'Los robots de verdad usan <b>sensores</b> para decidir. «¿muro delante?» y «¿slime cerca?» son preguntas que responden verdadero o falso. Con «si … entonces … si no» el robot elige entre dos caminos.',
  hint:'En «Este nivel»: «al hacer clic en ▶» → «por siempre» con: «mover 3 pasos», «si ¿muro delante? entonces saltar con fuerza 11» y «si ¿slime cerca? entonces pegar».',
  sol:[[S(B('inicio'),B('siempre',{},[B('mover',{n:3}),B('si',{},[B('saltar',{n:11})],B('smuro')),B('si',{},[B('pegar')],B('sslime'))]))]],
  map:[E20,E20,E20,E20,E20,E20,E20,E20,'..............#.....','.1..#...E...E.#...F.',G20,G20]},
 {world:'fabrica',zone:'nivel',noKeys:true,id:'f3',title:'Láseres',chips:['¿peligro delante?','si… si no'],newBlocks:['speligro'],players:1,
  goal:'🔴 El teclado está apagado. Programa al robot para que se detenga frente a los láseres y avance cuando se apaguen.',
  explain:'El sensor «¿peligro delante?» detecta láseres, lava, agua y pinchos frente al robot. Con «si … entonces … si no»: si hay peligro, espera; si no, avanza. Así trabajan los robots que comparten espacio con máquinas.',
  hint:'En «Este nivel»: «al hacer clic en ▶» → «por siempre» → «si ¿peligro delante? entonces decir ¡Alto! si no mover 3».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('decir',{t:'¡Alto!'})],B('speligro'),[B('mover',{n:3})])]))]],
  map:[rp('#',26),'#'+rp('.',5)+'Z'+rp('.',6)+'Z'+rp('.',5)+'Z'+rp('.',5)+'#','#'+rp('.',24)+'#','#'+rp('.',24)+'#','#'+rp('.',24)+'#','#'+rp('.',24)+'#','#'+rp('.',24)+'#','#'+rp('.',24)+'#','#'+rp('.',24)+'#','#1'+rp('.',21)+'F.#',rp('#',26),rp('#',26)]},
];
(function(){const learned=new Set(LEVELS.filter(l=>l.world==='pradera').flatMap(l=>l.newBlocks)); for(const lv of LEVELS2){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();
const FREE={world:'pradera',id:'libre',title:'Modo libre',free:true,chips:['crea'],blocks:[...new Set(LEVELS.flatMap(l=>l.newBlocks))],newBlocks:[],players:2,
  goal:'🧪 Zona de pruebas: inventa tus propios controles y experimenta con todos los bloques.',
  explain:'Aquí no hay reglas. Prueba números grandes, varias acciones en una tecla o programas para dos jugadores. ¿Puedes alcanzar las estrellas de arriba?',
  hint:'Idea: un «súper salto» con fuerza 15, o una tecla que haga pegar y decir algo al mismo tiempo.',
  sol:[[S(B('tecla',{key:'ArrowRight'}),B('mover',{n:6})),S(B('tecla',{key:'ArrowLeft'}),B('mover',{n:-6})),S(B('tecla',{key:'ArrowUp'}),B('saltar',{n:14})),S(B('tecla',{key:'Space'}),B('pegar'),B('decir',{t:'¡Hiya!'}))]],
  map:[E20,E20,E20,E20,'...*.........*......','..###.......###.....',E20,'.........*..........','.......#####........','.12.O.......E...W.F.',G20,G20]};
const FREE2=Object.assign({},FREE,{id:'libre2',blocks:[...new Set([...FREE.blocks,...LEVELS2.flatMap(l=>l.newBlocks)])]});
