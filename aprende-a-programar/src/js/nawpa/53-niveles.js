"use strict";
/* =========================================================
   ÑAWPA · LEYENDA 1: CANTUÑA (6 niveles y la revancha)
   Los mapas se arman con x, y del juego (ver 50-nucleo.js).
   fabrica = programa con el que viene (no alcanza para ganar) · sol = ejemplo que gana
   ruta y cruza son para tests/probar_nawpa.py: por dónde se pasa y qué punto de control no se alcanza sin programar (0 = el primero)
   ========================================================= */
const NW_SIEMPRE=(...b)=>S(B('inicio'),B('siempre',{},b)), NW_IR=(x,y)=>B('n_volar',{x,y}), NW_ESP=n=>B('esperar',{n});
const NW_BASE=['inicio','nw_silbo','nw_conmigo','siempre','repetir','esperar','si','sisino','n_irx','n_volar','decir'];
function nwNivel(o,arma){
  const H=o.alto, g=Array.from({length:H},()=>Array(o.ancho).fill('.')), cosas=[];
  const m={ c(ch,x,y){ const r=H-2-y; if(r>=0&&r<H&&x>=0&&x<o.ancho) g[r][x]=ch; },
    suelo(a,b,y=0){ for(let x=a;x<=b;x++) for(let k=-1;k<=y;k++) m.c('#',x,k); },
    bloque(a,b,y0,y1,ch='#'){ for(let x=a;x<=b;x++) for(let y=y0;y<=y1;y++) m.c(ch,x,y); },
    lodo(a,b,y=0){ for(let x=a;x<=b;x++){ m.c('≈',x,y); for(let k=-1;k<y;k++) m.c('#',x,k); } },
    pon(t,x,y,e){ cosas.push([t,x,y,e]); }, tabla(x,y,n=3){ cosas.push(['tabla',x,y,{n}]); },
    estrellas(...l){ for(const [x,y] of l) m.c('*',x,y); }, puntos(...l){ o.puntos=l; } };
  arma(m); return Object.assign({world:'cantuna',players:1,npc:true,npcAmigo:true,long:true,newBlocks:[],puntos:[],chips:[]},o,{cosas,map:g.map(f=>f.join(''))});
}
const NWLEVELS=[

nwNivel({id:'lc1',title:'El encargo',alto:18,ancho:152,meta:75,luz:'dia',mec:'El toro, la polea y el impulso',
  cuento:['Quito, hace cuatrocientos años. Cantuña promete construir el <b>atrio de San Francisco</b>: el gran patio de piedra de la iglesia.','Le dan un plazo muy corto. Si no cumple, irá preso.'],
  tabs:[[2,'Burro','#8a6a4a']], blocks:[...NW_BASE],
  reto:'El burro cruza el lodo <b>una sola vez</b> y se queda al otro lado. Haz que <b>vaya y vuelva</b> para que te lleve.',
  hint:'Usa «por siempre»: caminar hasta x 16, esperar 1, caminar hasta x 28, esperar 1.',
  fabrica:[[],[],[S(B('inicio'),B('n_irx',{n:28}))]], sol:[[],[],[NW_SIEMPRE(B('n_irx',{n:16}),NW_ESP(1),B('n_irx',{n:28}),NW_ESP(1))]],
  avisos:[[0,12,'← → caminar · <b>espacio</b> saltar (más alto si lo mantienes)'],[12,30,'El lodo te traga. ¿Y si el burro te llevara? Pulsa <b>P</b> para programarlo'],[36,62,'¡Un toro suelto! <b>No se puede pisar.</b> Hazlo chocar contra el muro'],[64,82,'Tu peso baja un plato y sube el otro'],[86,112,'Los barriles no se pisan. Pero en el aire, con <b>↓ + X</b>, ¡rebotas sobre ellos!'],[112,125,'Hueco muy ancho: salta y pulsa <b>C</b> en el aire'],[125,146,'Con <b>C</b> atraviesas al toro sin que te toque']],
  ruta:[[13,1],[22,1],[31,1],[44,1],[57,1],[63,1],[67,1],[72,1],[77,1],[82,5],[98,5],[114,5],[128,5],[138,5],[149,5]], cruza:0},
 m=>{ m.suelo(0,14); m.lodo(15,29); m.suelo(30,68); m.suelo(81,117,4); m.lodo(69,80,-1);
  m.c('1',2,1); m.tabla(5,3); m.tabla(9,5,2); m.estrellas([10,8],[22,5]);
  m.pon('burro',26,0); m.pon('deco',3,1,{k:'farol'}); m.pon('deco',12,1,{k:'sacos'});
  m.suelo(30,35,1); m.tabla(41,3); m.tabla(47,3,2); m.estrellas([48,6]); m.pon('toro',54,1); m.bloque(60,61,1,8,'▓'); m.pon('deco',33,2,{k:'farol'});
  m.pon('polea',71,0); m.pon('deco',66,1,{k:'sacos'});
  m.pon('rodador',112,5,{barril:true,cada:135,v:3.2,xf:82}); m.tabla(88,7); m.tabla(93,9,2); m.estrellas([94,12]); m.tabla(98,7); m.bloque(103,104,5,5); m.pon('deco',84,5,{k:'farol'}); m.pon('deco',108,5,{k:'sacos'});
  m.suelo(125,151,4); m.estrellas([121,8]); m.pon('toro',139,5); m.pon('deco',127,5,{k:'farol'}); m.tabla(142,7); m.pon('deco',145,5,{k:'sacos'}); m.c('F',149,5); m.puntos([32,2],[64,1],[83,5],[115,5]); }),

nwNivel({id:'lc2',title:'La cantera',alto:20,ancho:190,meta:100,luz:'cantera',mec:'Martillo, grúa y carreta',
  cuento:['Para el atrio hacen falta miles de piedras. Cantuña sube a buscarlas a las faldas del <b>Pichincha</b>.','El trabajo no avanza. Y los días se acaban.'],
  tabs:[[2,'Grúa','#a9743f']], blocks:[...NW_BASE],
  reto:'La grúa dejó su piedra colgada <b>en medio del barranco</b>. Haz que vaya y venga: que te recoja en un borde y te deje en el otro.',
  hint:'El borde izquierdo está cerca de x 47, y 4. El derecho, cerca de x 60, y 8. Dentro de «por siempre»: ir a uno, esperar 1, ir al otro, esperar 1.',
  fabrica:[[],[],[S(B('inicio'),NW_IR(54,9))]], sol:[[],[],[NW_SIEMPRE(NW_IR(47,4),NW_ESP(1),NW_IR(60,8),NW_ESP(1))]],
  avisos:[[5,16,'<b>X</b> martillo. Rompe los muros rajados'],[16,34,'Ruedan piedras de la cantera: <b>no se pisan</b>'],[36,62,'La piedra de la grúa está muy lejos. Pulsa <b>P</b> y prográmala'],[63,71,'¡Súbete a la carreta! <b>Espacio</b> la hace saltar'],[131,142,'Las lajas sueltas se caen: no te quedes quieto'],[143,163,'Rebota de murciélago en murciélago: en el aire, <b>↓ + X</b>'],[163,186,'Encadena golpes sin parar: cada 4 recuperas un corazón']],
  ruta:[[9,1],[17,1],[24,1],[29,5],[41,5],[47,5],[60,9],[65,9],[72,10],[90,7],[104,7],[120,7],[132,5],[136,5],[140,5],[148,5],[153,8],[158,8],[164,5],[171,5],[180,5],[187,5]], cruza:1},
 m=>{ m.suelo(0,28); m.c('1',2,1); m.bloque(11,14,4,9); m.bloque(12,13,1,3,'▒'); m.estrellas([8,4]);
  m.suelo(29,44,4); m.tabla(26,2); m.pon('rodador',40,5,{cada:150,v:3.3,xf:15}); m.tabla(33,7,2); m.estrellas([34,10]); m.pon('murcielago',22,4,{r:2.5}); m.pon('deco',43,5,{k:'sacos'});
  m.pon('grua',54,9); m.suelo(63,70,8);
  m.pon('riel',70,8,{x2:82}); m.pon('riel',82,8,{x2:91,y2:5}); m.pon('riel',95,5,{x2:106}); m.pon('riel',110,5,{x2:119,y2:7}); m.pon('riel',119,7,{x2:128,y2:5});
  m.pon('carro',72,9,{fin:128}); m.pon('viga',79,9); m.pon('viga',101,6); m.pon('viga',123,7); m.estrellas([93,9],[108,9]);
  m.suelo(131,134,4); m.pon('teja',136,4,{n:2}); m.pon('teja',139,4,{n:2}); m.pon('teja',142,5,{n:2}); m.pon('murcielago',140,8,{r:3}); m.suelo(145,150,4); m.pon('murcielago',154,6,{r:.4}); m.pon('murcielago',158,6,{r:.4,f:2}); m.estrellas([156,10]); m.suelo(162,189,4); m.pon('rodador',185,5,{cada:120,v:3.4,xf:163}); m.pon('cornudo',170,5); m.pon('cornudo',176,5); m.tabla(173,7,3); m.pon('murcielago',179,8,{r:2}); m.c('F',187,5); m.puntos([42,5],[65,9],[132,5],[147,5],[164,5]); }),

nwNivel({id:'lc3',title:'El pacto',alto:18,ancho:164,meta:110,luz:'noche',mec:'Antorchas, peón y emboscada',
  cuento:['Es la última noche y falta casi todo. De entre las sombras sale un hombre elegante, de capa roja.','—Yo termino tu obra antes del amanecer —dice el diablo—. Si está <b>completa</b>, tu alma es mía.','Cantuña firma.'],
  tabs:[[2,'Peón','#c5392e']], blocks:[...NW_BASE,'smuro','n_avanzar','n_vuelta'],
  reto:'Las dos rejas se abren solo <b>mientras alguien pisa su botón</b>. Tu diablillo peón está arriba: haz que pise uno, espere a que pases y vaya al otro.',
  hint:'Los botones están en x 64 y x 80. Dentro de «por siempre»: caminar hasta x 64, esperar 4, caminar hasta x 80, esperar 4.',
  fabrica:[[],[],[S(B('inicio'),B('n_irx',{n:64}),NW_ESP(3),B('n_irx',{n:72}))]], sol:[[],[],[NW_SIEMPRE(B('n_irx',{n:64}),NW_ESP(4),B('n_irx',{n:80}),NW_ESP(4))]],
  avisos:[[5,18,'Un <b>cornudo</b>: tiene púas, no lo pises. Dos martillazos con <b>X</b>'],[19,38,'Las plataformas rojas y azules <b>se turnan</b>'],[40,56,'Devuélvele la piedra con el martillo'],[57,90,'Hay dos rejas y dos botones. Pulsa <b>P</b> y programa al peón'],[119,131,'Cortina de fuego: se cruza con <b>C</b>']],
  ruta:[[7,1],[17,1],[22,2],[26,3],[30,4],[34,3],[38,1],[45,4],[54,1],[66,1],[74,1],[84,1],[92,1],[99,2],[103,3],[107,4],[111,5],[123,5],[131,5],[143,5],[161,5]], cruza:2, arena:4},
 m=>{ m.suelo(0,19); m.c('1',2,1); m.pon('cornudo',13,1); m.tabla(8,3); m.estrellas([9,6]); m.pon('deco',4,1,{k:'farol'}); m.pon('deco',18,1,{k:'antorcha'});
  m.pon('ritmo',21,1,{f:0}); m.pon('ritmo',25,2,{f:1}); m.pon('ritmo',29,3,{f:0}); m.pon('ritmo',33,2,{f:1}); m.estrellas([30,7]);
  m.suelo(37,59); m.suelo(44,48,3); m.tabla(41,2,2); m.pon('lanzador',47,4); m.pon('cornudo',53,1); m.pon('deco',39,1,{k:'antorcha'});
  m.suelo(60,97); m.bloque(60,87,6,6); m.bloque(87,87,7,10); m.bloque(60,60,7,10); m.pon('peon',62,7); m.pon('boton',64,7,{id:'a'}); m.pon('boton',80,7,{id:'b'}); m.pon('puerta',70,1,{id:'a',n:5}); m.pon('puerta',86,1,{id:'b',n:5}); m.pon('diablillo',77,1); m.pon('deco',61,1,{k:'antorcha'}); m.pon('deco',75,1,{k:'antorcha'});
  m.pon('ritmo',98,1,{f:0}); m.pon('ritmo',102,2,{f:1}); m.pon('ritmo',106,3,{f:0}); m.estrellas([103,6]); m.pon('murcielago',122,8,{r:3}); m.suelo(110,127,4); m.pon('cornudo',117,5); m.pon('deco',112,5,{k:'antorcha'});
  m.suelo(128,163,4); m.pon('llama',127,5); m.pon('emboscada',134,5,{x2:155,olas:[[['diablillo',140,5],['diablillo',149,5,{dir:1}]],[['cornudo',151,5],['murcielago',145,7,{r:3}]],[['cornudo',138,5,{dir:1}],['lanzador',152,5],['murcielago',146,8,{r:4}]]]});
  m.tabla(139,7,3); m.tabla(148,7,3); m.estrellas([145,11]); m.pon('deco',133,5,{k:'antorcha'}); m.pon('deco',158,5,{k:'antorcha'}); m.c('F',161,5); m.puntos([39,1],[57,1],[90,1],[125,5],[131,5],[158,5]); }),

nwNivel({id:'lc4',title:'Mil diablillos',alto:62,ancho:24,meta:130,luz:'noche',vertical:true,iglesia:true,mec:'La iglesia crece contigo',
  cuento:['Mil diablillos levantan muros, arcos y torres en una sola noche. Trabajan rápido y <b>obedecen al pie de la letra</b>.','Eso le da una idea a Cantuña: sube a la obra mientras crece y le habla a uno de ellos.'],
  tabs:[[2,'Albañil','#b8322a']], blocks:[...NW_BASE,'nw_mover','nw_aqui','nw_piedra'],
  reto:'Falta la escalera hasta la torre. Tu albañil pone <b>una</b> piedra en x 4, y 30. Haz que <b>repita</b>: poner piedra y moverse a la derecha y arriba, hasta llegar a y 40. Puede tener 6 a la vez.',
  hint:'Saltas hasta 3 casillas de alto; con 2 es más cómodo. Dentro de «repetir 6»: «poner piedra aquí» y «moverme x + 2, y + 2». Y todo eso dentro de «por siempre», porque las piedras duran 20 segundos. Truco: «cuando el jugador silba»: ir a donde está el jugador, x + 0, y + -1 · poner piedra aquí. ¡Así silbas en el aire y te pone una piedra debajo!',
  fabrica:[[],[],[S(B('inicio'),NW_IR(4,30),B('nw_aqui'))]], sol:[[],[],[NW_SIEMPRE(NW_IR(4,30),B('repetir',{n:6},[B('nw_aqui'),B('nw_mover',{x:2,y:2})]))]],
  avisos:[[0,3,'Los diablillos traen las piedras: <b>su obra es tu camino</b>'],[13,17,'¡El piso sube! Cuidado con las piedras que caen'],[29,33,'Falta la escalera. Pulsa <b>P</b> y programa al albañil'],[41,44,'¡Sube el humo del diablo! <b>No te detengas</b>']],
  ruta:[[6,1],[9,3],[12,5],[16,6],[19,8],[15,9],[11,10],[7,11],[4,13],[12,17],[12,22],[12,29],[5,31],[7,33],[9,35],[11,37],[13,39],[15,41],[19,41],[14,43],[10,45],[13,47],[9,50],[13,52],[16,53],[12,55]], cruza:2,
  },
 m=>{ const pi=(sec,desde,l)=>l.forEach(([x,y,en,n])=>m.pon('sillar',x,y,{sec,desde,en,n})); m.pon('iglesia',0,0);
  m.suelo(0,23); m.c('1',2,1); m.puntos([3,13],[12,29],[19,41]);
  /* 1 · la base: las piedras llegan una tras otra */
  pi(0,0,[[8,2,50],[11,4,100],[14,7,210],[10,9,265],[6,10,320]]); m.tabla(15,5,3); m.tabla(18,7,4); m.pon('diablillo',14,1); m.pon('cornudo',19,1); m.pon('diablillo',20,8,{v:.7}); m.estrellas([21,3]);
  m.bloque(0,23,12,12); m.bloque(5,8,12,12,'.'); m.pon('deco',2,13,{k:'antorcha'}); m.pon('deco',21,13,{k:'antorcha'});
  /* 2 · las columnas: el piso crece contigo encima */
  m.pon('subida',0,12,{n:24,hasta:28,sec:1,trae:[[1,8],[2,15],[3.5,5],[4,12],[5,19],[6.5,9],[7,16],[8.5,4],[9,13],[10,20],[11,7],[11.5,12],[12.5,17],[13.5,10]]});
  m.pon('murcielago',12,20,{r:6}); m.pon('murcielago',12,26,{r:7,f:2}); m.estrellas([5,24]);
  /* 3 · el arco: la escalera la programa el alumno */
  m.pon('albanil',8,31,{max:6,dura:1200}); m.bloque(17,23,40,40); m.pon('deco',21,41,{k:'antorcha'}); m.estrellas([12,41]);
  /* 4 · entre las torres: rápido, que sube el humo */
  m.pon('humo',0,35,{desde:41,v:.019}); pi(3,41,[[13,42,20],[9,44,60],[13,46,110],[8,49,170],[12,51,230],[16,52,270]]); m.pon('lanzador',2,46,{f:70}); m.tabla(1,45,3); m.pon('campana',18,46); m.estrellas([18,51]);
  m.tabla(9,54,6); m.c('F',11,55); }),

nwNivel({id:'lc5',title:'Antes del gallo',alto:18,ancho:212,meta:80,luz:'alba',techo:true,mec:'Persecución',
  cuento:['La obra está casi lista y el diablo quiere cobrar. Su <b>humo</b> corre por los tejados detrás de Cantuña.','Las gárgolas de la iglesia pueden ayudar, si alguien les dice cuándo soplar.'],
  tabs:[[2,'Gárgolas','#6f7f86']], blocks:[...NW_BASE,'nw_soplar'],
  reto:'Las gárgolas soplan <b>una sola vez</b>, al empezar. Cuando llegas ya no hay chorro. Un solo programa sirve para las dos: haz que soplen todo el tiempo, con descansos.',
  hint:'Dentro de «por siempre»: soplar 2, esperar 1.',
  fabrica:[[],[],[S(B('inicio'),B('nw_soplar',{n:1}))]], sol:[[],[],[NW_SIEMPRE(B('nw_soplar',{n:2}),NW_ESP(1))]],
  avisos:[[0,14,'El chorro de la gárgola te sube. Pulsa <b>P</b> para programarlas'],[18,34,'¡El humo del diablo! <b>¡Corre!</b>'],[44,60,'Agárrate de la cuerda y suéltate con <b>espacio</b>'],[146,180,'¡Fuego adelante y humo atrás! Cruza con <b>C</b>']],
  ruta:[[6,1],[10,3],[14,8],[20,8],[30,6],[37,6],[44,5],[50,5],[58,5],[66,4],[72,3],[80,2],[86,1],[90,4],[95,9],[104,9],[112,9],[120,8],[128,6],[134,6],[144,6],[156,6],[168,6],[178,6],[188,6],[198,6],[208,6]], cruza:0},
 m=>{ m.suelo(0,11); m.c('1',1,1); m.pon('gargola',10,1,{alto:8}); m.suelo(12,23,7); m.estrellas([5,4]); m.tabla(4,3,2);
  m.pon('caza',22,8,{v:2.9,fin:194}); m.suelo(26,33,5); m.pon('diablillo',30,6); m.suelo(36,42,5); m.pon('cornudo',40,6); 
  m.pon('cuerda',47,11,{l:5}); m.estrellas([51,8]); m.suelo(52,60,4); m.pon('diablillo',57,5); m.pon('teja',63,4); m.pon('teja',66,3); m.pon('teja',69,2); m.suelo(72,79,2); m.pon('murcielago',76,5,{r:3});
  m.suelo(82,91,0); m.pon('gargola',90,1,{alto:9}); m.suelo(92,101,8); m.pon('cornudo',98,9); m.pon('teja',103,8); m.pon('teja',106,8); m.pon('teja',109,8); m.estrellas([107,11]);
  m.suelo(112,117,7); m.pon('cuerda',122,13,{l:5}); m.suelo(127,136,5); m.pon('diablillo',132,6); m.pon('diablillo',135,6); m.pon('cuerda',141,11,{l:5}); m.suelo(146,175,5); m.pon('murcielago',151,8,{r:3}); m.pon('cornudo',160,6);
  m.pon('llama',168,6); m.suelo(183,194,5); m.pon('llama',189,6); m.pon('murcielago',197.5,7,{r:.4}); m.suelo(201,211,5); m.estrellas([179,9]); m.pon('deco',204,6,{k:'farol'}); m.c('F',208,6); m.puntos([18,8],[74,3],[114,8],[148,6]); }),

nwNivel({id:'lc6',title:'La última piedra',alto:14,ancho:22,luz:'cerro',jefeNw:true,mec:'El diablo del pacto',
  cuento:['Falta poco para el amanecer. El diablo espera en lo alto del cerro, con el contrato en la mano.','Pero el trato decía: <b>completa</b>. Si falta una sola piedra, Cantuña se salva.'],
  tabs:[[2,'Tu diablillo','#b8322a']], blocks:[...NW_BASE,'nw_coger','nw_soltar'],
  reto:'En la parte 3, tu diablillo debe llevarse la <b>última piedra</b> (x 4, y 1) y esconderla en el <b>nicho</b> (x 18, y 8). Si no, terminan la obra.',
  hint:'En este orden: ir a x 4, y 1 · coger la piedra · ir a x 18, y 8 · soltar la piedra.',
  fabrica:[[],[],[S(B('inicio'),NW_IR(11,1),B('nw_coger'))]], sol:[[],[],[S(B('inicio'),NW_IR(4,1),B('nw_coger'),NW_IR(18,8),B('nw_soltar'))]],
  avisos:[], ruta:[]},
 m=>{ m.suelo(0,21); for(const x of [0,21]) m.bloque(x,x,1,12); m.c('1',6,1); m.tabla(3,3,3); m.tabla(16,3,3); m.pon('nicho',18,8); m.pon('ultima',4,1); m.pon('ladron',11,5); m.pon('diablo',15,5,{historia:true,vidas:6}); m.puntos([6,1]); }),

nwNivel({id:'lcr',title:'La revancha',alto:14,ancho:22,luz:'cerro',jefeNw:true,revancha:true,mec:'Programa tú al diablo',
  cuento:['El contrato quedó en tus manos. Ahora el diablo hace <b>lo que tú le programes</b>.','Hazlo más difícil… y véncelo.'],
  tabs:[[2,'El diablo','#b23a26']], blocks:[...NW_BASE,'nw_fuego','nw_embestir','nw_pisoton','nw_llamar','nw_barrido','n_dist','nw_alto','nw_vida','nw_energia','op_lt','op_gt','op_and','op_or','op_rand'],
  reto:'Así viene: lanza fuego y descansa. <b>Mejóralo.</b> Cada ataque gasta energía (fuego 20, pisotón 30, embestir 35, muro de fuego 35, llamar 40) y se recupera sola. Si no hace nada, se duerme.',
  hint:'Prueba dentro de «por siempre»: si distancia al jugador &lt; 6 entonces embestir, si no, lanzar bola de fuego. O cambia de táctica cuando «mi vida» sea menor que 3.',
  fabrica:[[],[],[NW_SIEMPRE(NW_IR(16,5),B('nw_fuego'),NW_ESP(2))]], sol:[[],[],[NW_SIEMPRE(B('sisino',{},[B('nw_embestir')],B('op_lt',{a:'',b:6},null,null,null,{a:B('n_dist')}),[NW_IR(16,5),B('nw_fuego')]),NW_ESP(1))]],
  avisos:[], ruta:[]},
 m=>{ m.suelo(0,21); for(const x of [0,21]) m.bloque(x,x,1,12); m.c('1',4,1); m.tabla(3,3,3); m.tabla(16,3,3); m.pon('diablo',15,5,{vidas:4}); m.puntos([4,1]); }),
];
LEVELS.length=0; LEVELS.push(...NWLEVELS);   // en este archivo solo existe Ñawpa
