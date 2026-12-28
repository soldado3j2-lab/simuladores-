"use strict";
/* =========================================================
   ÑAWPA · LEYENDA 2: EL GALLO DE LA CATEDRAL (5 niveles y la revancha)
   Lo que se aprende: REPETIR DENTRO DE REPETIR. Se juega con don Ramón, el fanfarrón.
   Mismo formato que 53-niveles.js. Sin alcohol: en esta versión don Ramón solo es un fanfarrón.
   ========================================================= */
const NW_REP=(n,...b)=>B('repetir',{n},b), NW_BASE2=['inicio','nw_silbo','siempre','repetir','esperar','si','sisino','decir'];
LEVELS.push(...[

nwNivel({ley:1,id:'gc1',title:'El fanfarrón',alto:20,ancho:150,meta:85,luz:'tarde',mec:'La capa y la rueda moscovita',
  cuento:['Don Ramón es elegante, valiente… y muy <b>fanfarrón</b>. Cada tarde cruza la Plaza Grande y mira al gallo de hierro de la Catedral.','—¡Qué gallo ni qué gallo! —se ríe—. ¡Para gallo, <b>yo</b>!','Allá arriba, el gallo abrió un ojo.'],
  tabs:[[2,'Rueda','#b23a26']], blocks:[...NW_BASE2,'nw_girar'],
  reto:'La rueda moscovita gira <b>una sola vez</b> y se queda quieta. Haz que gire un cuarto de vuelta, espere a que te subas, y así todo el tiempo.',
  hint:'Un cuarto de vuelta son 90 grados. Dentro de «por siempre»: girar 90 grados, esperar 1. Súbete en la canasta de abajo.',
  fabrica:[[],[],[S(B('inicio'),B('nw_girar',{n:90}))]], sol:[[],[],[NW_SIEMPRE(B('nw_girar',{n:90}),NW_ESP(1))]],
  avisos:[[0,14,'<b>X</b> bastón · <b>C</b> impulso. ¡La gallina se pisa!'],[14,30,'Salta, y en el aire pulsa <b>espacio</b> otra vez y mantén: <b>la capa planea</b>. El viento te sube'],[34,56,'Planea hasta la plaza'],[58,68,'Gallo de pelea: tiene espolones, <b>no se pisa</b>. Dos bastonazos'],[72,92,'La rueda está quieta. Pulsa <b>P</b> y prográmala'],[98,122,'¡La <b>vaca loca</b>! Atraviésala con <b>C</b>']],
  ruta:[[9,1],[15,2],[21,7],[27,6],[38,6],[47,4],[57,1],[70,1],[79,1],[84,4],[88,8],[93,8],[108,8],[123,8],[130,10],[136,10],[146,8]], cruza:2},
 m=>{ m.suelo(0,16); m.c('1',2,1); m.pon('gallina',11,1); m.tabla(6,3); m.pon('guirnalda',1,7,{n:14}); m.pon('viento',20,-1,{n:3,alto:11}); m.estrellas([21,11]);
  m.suelo(26,40,5); m.pon('gallina',34,6); m.pon('deco',29,6,{k:'farol'}); m.estrellas([48,7]);
  m.suelo(55,80); m.pon('guirnalda',56,8,{n:22}); m.pon('gallito',65,1); m.pon('toldo',71,1); m.tabla(73,7,2); m.estrellas([74,10]); m.pon('deco',77,1,{k:'sacos'}); m.pon('moscovita',84,7);
  m.suelo(91,125,7); m.pon('guirnalda',97,14,{n:24}); m.pon('vacaloca',111,8); m.tabla(104,10); m.pon('deco',95,8,{k:'farol'}); m.pon('viento',129,-1,{n:3,alto:13}); m.pon('viento',135,-1,{n:3,alto:13}); m.pon('murcielago',133,10,{r:1.2}); m.estrellas([136,13]);
  m.suelo(141,149,7); m.c('F',146,8); m.puntos([27,6],[57,1],[93,8],[124,8]); }),

nwNivel({ley:1,id:'gc2',title:'Noche de castillos',alto:24,ancho:150,meta:95,luz:'noche',mec:'Cohetes, buscapiés y vaca loca',
  cuento:['Hoy hay fiesta: <b>castillos</b> de fuegos artificiales, buscapiés y vaca loca.','Don Ramón apuesta que llega más alto que el gallo. ¿Cómo? ¡Montado en un cohete!'],
  tabs:[[2,'Cohete','#e5a93b']], blocks:[...NW_BASE2,'nw_apuntar','nw_lanzar'],
  reto:'El último cohete apunta muy bajo y <b>te estrella contra el muro</b>. Cambia el ángulo para pasar por encima.',
  hint:'0 grados es hacia la derecha y 90 es recto hacia arriba. Prueba 70. Si usas «cuando el jugador silba», tú decides el momento.',
  fabrica:[[],[],[NW_SIEMPRE(B('nw_apuntar',{n:20}),NW_ESP(1),B('nw_lanzar'))]], sol:[[],[],[NW_SIEMPRE(B('nw_apuntar',{n:70}),NW_ESP(1),B('nw_lanzar'))]],
  avisos:[[0,15,'Métete en el cohete y pulsa <b>espacio</b>'],[20,34,'¡Buscapiés! Sáltalos o rebota con <b>↓ + X</b>'],[34,58,'De cohete en cohete: espera a que <b>apunte bien</b>'],[60,78,'¡Vaca loca! Bota chispas cuando corre'],[78,92,'El castillo gira solo: sube cuando pase una canasta'],[95,110,'Este cohete lo maneja <b>tu programa</b>. Pulsa <b>P</b>']],
  ruta:[[9,1],[12,1],[20,8],[23,7],[33,7],[37,9],[45,13],[53,11],[61,6],[76,6],[82,8],[90,8],[95,6],[104,6],[110,17],[115,4],[128,4],[146,4]], cruza:3, arena:3},
 m=>{ m.suelo(0,14); m.c('1',2,1); m.pon('guirnalda',0,7,{n:14}); m.pon('gallina',7,1); m.pon('cohete',12,1,{ang:60}); m.estrellas([15,8]);
  m.suelo(20,34,6); m.pon('mechero',33,7,{cada:150}); m.pon('deco',21,7,{k:'antorcha'}); m.pon('cohete',37,9,{ang:28,osc:32}); m.pon('cohete',45,13,{ang:5,osc:45,f:1}); m.pon('cohete',53,11,{ang:15,osc:40,f:2}); m.estrellas([49,14]);
  m.suelo(59,78,5); m.pon('guirnalda',60,13,{n:18}); m.pon('vacaloca',71,6); m.pon('deco',62,6,{k:'antorcha'}); m.pon('noria',86,7,{castillo:true}); m.estrellas([86,13]);
  m.suelo(93,109,5); m.pon('cohetero',104,6,{ang:20,fuerza:34}); m.pon('deco',97,6,{k:'antorcha'}); m.bloque(110,112,-1,16);
  m.suelo(113,149,3); m.pon('guirnalda',117,11,{n:22}); m.pon('emboscada',118,4,{x2:138,aviso:'¡Pelea de gallos! Vence a todos',olas:[[['gallina',124,4],['gallina',133,4,{dir:1}]],[['gallito',134,4],['murcielago',128,7,{r:3}]],[['gallito',122,4,{dir:1}],['gallito',134,4]]]}); m.tabla(123,6); m.tabla(131,6); m.estrellas([128,10]);
  m.c('F',146,4); m.puntos([22,7],[61,6],[95,6],[115,4],[141,4]); }),

nwNivel({ley:1,id:'gc3',title:'La banda del pueblo',alto:18,ancho:150,meta:95,luz:'fiesta',compas:32,ritmo:96,mec:'Todo se mueve con la música',
  cuento:['La banda toca un pasacalle y la plaza entera <b>salta con el bombo</b>.','El portón de la Catedral está cerrado. Dicen que solo se abre si alguien toca el <b>ritmo secreto</b>.'],
  tabs:[[2,'Bombero','#2D7D7B']], blocks:[...NW_BASE2,'nw_toque'],
  reto:'El portón quiere oír: <b>3 toques seguidos, una pausa, y otra vez 3 toques</b>. El músico solo da toques sueltos.',
  hint:'Un «repetir 3» con: dar un toque, esperar 0.3. Ponlo <b>dentro</b> de un «repetir 2», y después de los 3 toques agrega «esperar 1».',
  fabrica:[[],[],[NW_SIEMPRE(B('nw_toque'),NW_ESP(1))]], sol:[[],[],[S(B('inicio'),NW_ESP(1),NW_REP(2,NW_REP(3,B('nw_toque'),NW_ESP(.3)),NW_ESP(1)))]],
  avisos:[[0,28,'Las tarimas rojas y azules <b>se turnan con la música</b>'],[40,60,'Cuando el bombo suena, <b>te lanza</b>. ¡Planea al siguiente!'],[78,96,'Mira el ritmo sobre el portón. Pulsa <b>P</b>'],[100,122,'Tarimas y bombos juntos. ¡Escucha!']],
  ruta:[[10,1],[15,2],[19,3],[23,4],[27,3],[32,2],[43,2],[46,2],[51,3],[56,4],[62,8],[80,8],[92,8],[99,8],[104,8],[107,6],[112,10],[116,9],[125,9],[137,9],[146,9]], cruza:2},
 m=>{ m.suelo(0,12); m.c('1',2,1); m.pon('banda',0,0); m.pon('guirnalda',0,7,{n:30}); m.pon('ritmo',14,1,{f:0}); m.pon('ritmo',18,2,{f:1}); m.pon('ritmo',22,3,{f:0}); m.pon('ritmo',26,2,{f:1}); m.estrellas([23,7]);
  m.suelo(30,44,1); m.pon('gallito',39,2); m.pon('deco',32,2,{k:'farol'}); m.pon('bombo',46,1,{auto:1,f:0}); m.pon('bombo',51,2,{auto:1,f:1}); m.pon('bombo',56,3,{auto:1,f:2}); m.estrellas([52,10]);
  m.suelo(61,100,7); m.pon('guirnalda',62,14,{n:28}); m.pon('gallito',70,8); m.pon('gallina',75,8); m.pon('bombo',80,8); m.estrellas([81,15]); m.pon('musico',87,8); m.pon('puerta',95,8,{id:'_r',n:4}); m.bloque(95,95,12,16); m.pon('cerradura',91,12,{id:'_r',patron:[3,3]}); m.pon('deco',84,8,{k:'antorcha'});
  m.pon('ritmo',103,7,{f:0}); m.pon('bombo',107,5,{auto:1,f:1}); m.pon('ritmo',111,9,{f:1}); m.pon('ritmo',115,8,{f:0}); m.pon('bombo',119,6,{auto:1,f:3}); m.pon('murcielago',113,13,{r:2}); m.estrellas([108,13]);
  m.suelo(123,149,8); m.pon('guirnalda',124,15,{n:22}); m.pon('vacaloca',136,9); m.tabla(131,11); m.c('F',146,9); m.puntos([32,2],[63,8],[99,8],[125,9]); }),

nwNivel({ley:1,id:'gc4',title:'La torre del viento',alto:60,ancho:22,meta:120,luz:'noche',vertical:true,mec:'Vientos, campanas y vidriera',
  cuento:['Don Ramón entra a la torre. Quiere verle la cara a ese gallo.','Arriba el viento silba entre las campanas. Unas <b>palomas</b> lo miran, listas para obedecer.'],
  tabs:[[2,'Bandada','#7d8fb8']], blocks:[...NW_BASE2,'n_volar','nw_mover','nw_conmigo','nw_paloma'],
  reto:'La vidriera tiene <b>3 filas de 4</b> huecos. Tu bandada solo llena la primera fila. Llénala entera y se encenderá: entrará viento para subir.',
  hint:'«repetir 4» llena una fila: poner paloma aquí, moverme x + 1, y + 0. Mételo <b>dentro</b> de un «repetir 3», y al acabar cada fila: moverme x + -4, y + 1.',
  fabrica:[[],[],[S(B('inicio'),NW_IR(7,24),NW_REP(4,B('nw_paloma'),B('nw_mover',{x:1,y:0})))]], sol:[[],[],[S(B('inicio'),NW_IR(7,24),NW_REP(3,NW_REP(4,B('nw_paloma'),B('nw_mover',{x:1,y:0})),B('nw_mover',{x:-4,y:1})))]],
  avisos:[[0,3,'Los engranajes de la torre giran solos'],[10,14,'A la izquierda sube el viento: <b>planea</b>'],[21,25,'Falta llenar la vidriera. Pulsa <b>P</b>'],[32,36,'Las campanas te hacen <b>rebotar</b>. ¡Ojo con las ráfagas!'],[45,49,'¡Ya casi! El gallo está arriba']],
  ruta:[[8,2],[11,8],[15,10],[9,11],[3,16],[4,21],[8,21],[12,21],[18,22],[18,31],[14,32],[7,34],[12,39],[7,43],[14,45],[17,45],[10,48],[8,52],[14,53],[9,56]], cruza:1},
 m=>{ m.suelo(0,21); m.bloque(0,0,1,57); m.bloque(21,21,1,57); m.c('1',3,1); m.pon('gallina',16,1); m.pon('noria',11,5,{r:3,n:3,v:.6,engrane:true});
  m.bloque(14,20,9,9); m.pon('gallito',18,10); m.tabla(8,10,3); m.pon('viento',2,12,{n:3,alto:12}); m.estrellas([3,19]);
  m.bloque(6,20,20,20); m.pon('deco',19,21,{k:'antorcha'}); m.pon('vidriera',7,24,{cols:4,filas:3,id:'_v'}); m.pon('bandada',6,22); m.pon('viento',17,21,{n:4,alto:14,id:'_v'}); m.bloque(1,16,31,31); m.pon('murcielago',13,28,{r:2.5});
  m.pon('campana',7,33,{amp:1.2}); m.pon('campana',13,37,{amp:1.5,f:2}); m.pon('campana',7,41,{amp:1.5,f:4}); m.pon('rafaga',1,33,{n:20,alto:11}); m.pon('murcielago',10,40,{r:3}); m.estrellas([17,40]);
  m.bloque(13,20,44,44); m.pon('gallito',15,45); m.pon('noria',8,48,{r:3,n:3,v:-.6,engrane:true}); m.tabla(13,52,4); m.estrellas([18,56]); m.tabla(8,55,3); m.c('F',9,56); m.puntos([12,21],[12,32],[18,45]); }),

nwNivel({ley:1,id:'gc5',title:'El gallo despierta',alto:14,ancho:22,luz:'cupula',jefeNw:true,mec:'El Gallo de la Catedral',
  cuento:['—¡Oye, gallito de lata! —grita don Ramón desde la cúpula—. ¿Y ahora qué?','El hierro cruje. El gallo estira las alas… <b>y baja</b>.'],
  fin:'<h3>El gallo volvió a su cúpula</h3><p>Desde esa noche, don Ramón saluda con el sombrero al pasar por la Catedral. Y nunca más se burló de nadie.</p><p>El gallo te dejó una pluma: ahora obedece <b>tu</b> programa.</p>',
  tabs:[[2,'Campana','#d79a35']], blocks:[...NW_BASE2,'nw_toque'],
  reto:'En la parte 2 el gallo es de hierro. Lo aturden <b>3 toques seguidos</b>. Pero después la campana está caliente y tiene que <b>descansar 5 segundos</b>. Hay que aturdirlo 3 veces.',
  hint:'Dentro de «por siempre»: un «repetir 3» con dar un toque y esperar 0.3. Después del repetir, <b>afuera de él</b>, esperar 5.',
  fabrica:[[],[],[NW_SIEMPRE(B('nw_toque'),NW_ESP(2))]], sol:[[],[],[NW_SIEMPRE(NW_REP(3,B('nw_toque'),NW_ESP(.3)),NW_ESP(5))]], avisos:[], ruta:[]},
 m=>{ m.suelo(3,18); m.c('1',6,1); m.tabla(4,3,3); m.tabla(15,3,3); m.pon('campanon',11,8); m.pon('gallo',15,5,{cuento:true,vidas:6}); m.puntos([6,1]); }),

nwNivel({ley:1,id:'gcr',title:'La revancha',alto:14,ancho:22,luz:'cupula',jefeNw:true,revancha:true,mec:'Programa tú al gallo',
  cuento:['El gallo hace <b>lo que tú le programes</b>. Dale su propio ritmo de pelea…','…y véncelo.'],
  tabs:[[2,'El gallo','#e5a93b']], blocks:[...NW_BASE2,'n_volar','nw_conmigo','nw_pluma','nw_picar','nw_canto','nw_aletazo','n_dist','nw_alto','nw_vida','nw_energia','op_lt','op_gt','op_and','op_or','op_rand'],
  reto:'Así viene: pica y descansa. <b>Mejóralo.</b> Cada ataque gasta energía (pluma 8, picar 25, aletazo 25, cantar 30) y se recupera sola. Si no hace nada, se duerme.',
  hint:'Una ráfaga con ritmo: «repetir 2» y adentro «repetir 3» con lanzar una pluma y esperar 0.3. Luego, bajar a picar.',
  fabrica:[[],[],[NW_SIEMPRE(B('nw_picar'),NW_ESP(2))]], sol:[[],[],[NW_SIEMPRE(NW_IR(15,5),NW_REP(2,NW_REP(3,B('nw_pluma'),NW_ESP(.3)),NW_ESP(1)),B('nw_picar'))]], avisos:[], ruta:[]},
 m=>{ m.suelo(3,18); m.c('1',6,1); m.tabla(4,3,3); m.tabla(15,3,3); m.pon('gallo',15,5,{vidas:4}); m.puntos([6,1]); }),
]);
