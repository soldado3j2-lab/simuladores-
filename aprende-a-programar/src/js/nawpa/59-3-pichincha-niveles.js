"use strict";
/* =========================================================
   ÑAWPA · HISTORIA 1: LA BATALLA DE PICHINCHA (8 niveles y el simulacro)
   Lo que pasó de verdad (fuentes en docs/PLAN-LEYENDAS.md): la subida de noche, la batalla en la ladera, el batallón Albión que llega
   con la munición, las cuatro heridas de Abdón Calderón y la capitulación del 25 de mayo. Las mecánicas y los diálogos son del juego.
   ========================================================= */
const NW_BASE3=['inicio','nw_silbo','msg_hat','msg_send','siempre','repetir','esperar','si','decir'], NW_RX=(m,...b)=>S(B('msg_hat',{m}),...b), NW_TX=m=>B('msg_send',{m});
LEVELS.push(...[

nwNivel({ley:2,id:'pb1',title:'La subida de noche',alto:60,ancho:22,meta:110,luz:'tormenta',vertical:true,mec:'Saltar de pared en pared',
  cuento:['Noche del 23 de mayo de 1822. Casi <b>tres mil soldados</b> del general Sucre suben en silencio por las faldas del Pichincha.','Entre ellos va <b>Abdón Calderón</b>, abanderado del batallón Yaguachi. Tiene 17 años.','Llueve. Las rocas resbalan. Y hay que llegar arriba antes del amanecer.'],
  tabs:[[2,'Corneta','#e5a93b'],[3,'Canasta','#a9743f']], blocks:[...NW_BASE3,'n_volar'],
  reto:'La canasta ya sabe qué hacer <b>al recibir «subir»</b>. Pero nadie le manda el mensaje. Programa al corneta.',
  hint:'En la pestaña Corneta: «cuando el jugador silba (tecla V)» y debajo «enviar mensaje subir». Después súbete a la canasta y pulsa V.',
  fabrica:[[],[],[S(B('inicio'),B('decir',{t:'Espero órdenes'}))],[NW_RX('subir',NW_IR(9,22),NW_ESP(2),NW_IR(9,11))]],
  sol:[[],[],[NW_SIEMPRE(NW_TX('subir'),NW_ESP(1))],[NW_RX('subir',NW_IR(9,22),NW_ESP(2),NW_IR(9,11))]],
  avisos:[[0,6,'Pégate a la roca y salta: <b>de pared en pared</b>. La roca oscura está mojada y resbala'],[11,15,'La canasta sube con un mensaje. Pulsa <b>P</b> y programa al corneta; después silba con <b>V</b>'],[23,27,'Las piedras sueltas se caen: ¡no te detengas!'],[29,38,'Ruedan rocas. Mira arriba antes de saltar'],[39,48,'El viento cambia de lado. Espera tu momento']],
  ruta:[[9,1],[10,5],[10,9],[13,11],[9,12],[9,21],[13,23],[8,26],[3,29],[5,34],[7,39],[10,39],[15,40],[18,42],[12,45],[6,48],[8,51],[10,53],[17,53]], cruza:1},
 m=>{ m.suelo(0,21); m.bloque(0,0,1,58,'▓'); m.bloque(21,21,1,58,'▓'); m.c('1',3,1); m.pon('clima',0,0,{k:'lluvia'}); m.pon('deco',5,1,{k:'antorcha'});
  m.bloque(8,8,4,12); m.bloque(12,12,1,10); m.bloque(13,20,10,10); m.estrellas([10,12],[4,6]); m.tabla(2,4,3); m.pon('corneta',15,11); m.pon('deco',18,11,{k:'antorcha'}); m.pon('montacarga',9,13,{i:3});
  m.bloque(12,20,22,22,'▓'); m.pon('soldado',17,23); m.pon('deco',19,23,{k:'antorcha'}); m.bloque(7,9,25,25); m.bloque(2,4,28,28); m.estrellas([1,33]);
  m.bloque(6,6,31,38); m.bloque(7,14,38,38); m.pon('rodador',13,39,{dir:-1,cada:170,v:2.6}); m.bloque(17,20,41,41); m.pon('teja',15,39,{n:2}); m.pon('rafaga',1,40,{n:20,alto:12}); m.bloque(11,13,44,44); m.pon('murcielago',14,47,{r:2.5}); m.estrellas([19,46]);
  m.bloque(4,6,47,47); m.bloque(8,8,48,52); m.bloque(9,20,52,52); m.pon('soldado',13,53); m.c('F',17,53); m.puntos([14,11],[14,23],[9,39]); }),

nwNivel({ley:2,id:'pb2',title:'Centinelas en la niebla',alto:18,ancho:132,meta:95,luz:'neblina',mec:'Sigilo y distracción',
  cuento:['Si los realistas los descubren antes de tiempo, todo se acaba.','Contigo va <b>Nicolasa</b>. Las mujeres no podían ser soldados, así que varias pelearon con nombre y ropa de hombre.'],
  tabs:[[2,'Nicolasa','#7a3b6d'],[3,'Zapador','#2D7D7B']], blocks:[...NW_BASE3,'n_irx','nw_ruido','nw_abrir'],
  reto:'Nicolasa hace ruido lejos del portón y envía el mensaje <b>«abrir»</b>. El zapador espera <b>otro mensaje</b>. Arréglalo, y dales tiempo a los guardias para que se vayan.',
  hint:'En la pestaña Zapador: «al recibir abrir», esperar 3, abrir el portón. Si abre enseguida, los guardias todavía están ahí. Escóndete en la paja cerca del portón y silba con V.',
  fabrica:[[],[],[S(B('nw_silbo'),B('n_irx',{n:70}),B('nw_ruido'),NW_TX('abrir'))],[NW_RX('avanzar',B('nw_abrir'))]],
  sol:[[],[],[NW_SIEMPRE(B('n_irx',{n:70}),B('nw_ruido'),NW_TX('abrir'),NW_ESP(9))],[NW_RX('abrir',NW_ESP(3),B('nw_abrir'))]],
  avisos:[[0,26,'Quieto en la <b>paja alta</b> no te ven. Por la espalda, un solo sablazo'],[30,58,'Si ves un <b>!</b>, ya te vieron'],[62,92,'Son demasiados guardias. Nicolasa puede distraerlos. Pulsa <b>P</b>']],
  ruta:[[9,1],[18,1],[27,1],[32,2],[36,3],[46,3],[52,6],[58,3],[63,1],[73,1],[84,1],[93,1],[99,1],[103,1],[125,1],[129,1]], cruza:1, arena:2},
 m=>{ m.suelo(0,29); m.c('1',2,1); m.pon('clima',0,0,{k:'niebla'}); m.pon('pajonal',8,1); m.pon('centinela',14,1,{r:2.5}); m.pon('pajonal',18,1); m.pon('centinela',24,1,{r:2.5}); m.tabla(12,4,3); m.estrellas([13,7]);
  m.suelo(34,60,2); m.pon('pajonal',37,3); m.pon('centinela',43,3,{r:3}); m.bloque(50,52,3,4); m.pon('centinela',56,3,{r:2.5}); m.estrellas([31,6],[51,9]);
  m.suelo(61,131); m.bloque(64,82,8,8); m.pon('companera',78,9); m.bloque(64,64,9,11,'▓'); m.estrellas([66,3]); m.pon('pajonal',65,1); m.pon('pajonal',73,1); m.pon('pajonal',81,1,{n:4}); m.pon('reten',87,1); m.pon('puerta',91,1,{id:'_p',n:5}); m.bloque(91,91,6,16,'▓'); m.pon('zapador',94,1,{id:'_p',i:3});
  m.pon('emboscada',102,1,{x2:123,aviso:'¡Nos descubrieron! Resiste',olas:[[['soldado',108,1],['soldado',117,1,{dir:1}]],[['fusilero',120,1],['soldado',106,1,{dir:1}]],[['soldado',119,1],['fusilero',107,1,{dir:1}],['soldado',114,1]]]}); m.tabla(107,3); m.tabla(115,3); m.estrellas([112,7]);
  m.c('F',129,1); m.puntos([61,1],[96,1],[99,1],[126,1]); }),

nwNivel({ley:2,id:'pb3',title:'Amanece en la ladera',alto:22,ancho:142,meta:120,luz:'manana',mec:'Dos filas que se turnan',
  cuento:['Mañana del 24 de mayo, a más de tres mil metros de altura. Los realistas suben desde Quito a cortarles el paso.','Un fusil de esa época tarda muchísimo en recargar. El truco es viejo: <b>mientras una fila recarga, la otra dispara</b>.'],
  tabs:[[2,'Fila A','#2f5fa8'],[3,'Fila B','#b23a26']], blocks:[...NW_BASE3,'nw_disparar'],
  reto:'Solo dispara la fila A, y mientras recarga los de enfrente se recuperan. Haz que las filas <b>se turnen con mensajes</b> hasta llenar la barra de presión.',
  hint:'Fila A: «al hacer clic» enviar turno A. Y «al recibir turno A»: disparar, esperar 1.5, enviar turno B. Fila B: «al recibir turno B»: disparar, esperar 1.5, enviar turno A.',
  fabrica:[[],[],[NW_SIEMPRE(B('nw_disparar'))],[]],
  sol:[[],[],[S(B('inicio'),NW_TX('turno A')),NW_RX('turno A',B('nw_disparar'),NW_ESP(1.5),NW_TX('turno B'))],[NW_RX('turno B',B('nw_disparar'),NW_ESP(1.5),NW_TX('turno A'))]],
  avisos:[[0,30,'Cuando la línea se pone roja, dispara. <b>X</b> devuelve la bala'],[31,60,'¡Granadas! La marca del piso avisa dónde caen'],[72,98,'Dos filas, una recarga lenta. Pulsa <b>P</b> y haz que se turnen'],[100,118,'Al barril, un sablazo… ¡y corre!'],[119,140,'Fuego: se cruza con <b>C</b>']],
  ruta:[[9,1],[16,2],[21,5],[28,5],[35,3],[41,3],[45,8],[48,10],[53,10],[62,10],[70,1],[78,1],[92,1],[99,1],[108,1],[116,1],[122,3],[129,3],[139,3]], cruza:2},
 m=>{ m.suelo(0,18); m.c('1',2,1); m.pon('fusilero',15,1); m.tabla(8,3); m.estrellas([9,6]); m.bloque(17,18,1,1); m.suelo(19,30,4); m.pon('fusilero',28,5); m.pon('soldado',24,5); m.pon('pajonal',20,5);
  m.suelo(34,46,2); m.pon('mortero',34,3,{x2:62,cada:125}); m.pon('soldado',40,3); m.bloque(47,56,-1,9); m.bloque(43,43,6,12); m.estrellas([44,14]); m.pon('fusilero',54,10); m.suelo(57,64,9); m.estrellas([66,8]);
  m.suelo(65,117); m.pon('fila',75,1,{ropa:'A'}); m.pon('fila',79,1,{ropa:'B',i:3}); m.pon('mortero',84,1,{x2:93,cada:150}); m.pon('puerta',95,1,{id:'_l',n:5}); m.bloque(95,95,6,20,'▓'); m.pon('linea',98,1,{id:'_l'}); m.estrellas([88,5]);
  m.bloque(111,113,1,20,'▒'); m.pon('barril',109,1); m.pon('soldado',105,1);
  m.suelo(118,141,2); m.pon('llama',124,3); m.pon('soldado',130,3); m.pon('fusilero',135,3); m.tabla(129,5); m.c('F',139,3); m.puntos([35,3],[70,1],[102,1],[119,3]); }),

nwNivel({ley:2,id:'pb4',title:'¡Llega el Albión!',alto:18,ancho:140,meta:120,luz:'humo',mec:'La mula, el vigía y los cañones',
  cuento:['La batalla se complica: a los patriotas se les acaba la <b>munición</b>.','El batallón <b>Albión</b> viene atrás con el parque, en mulas. Tiene que pasar justo por donde barren los cañones.'],
  tabs:[[2,'Vigía','#e5a93b'],[3,'Mula','#8a6a4a']], blocks:[...NW_BASE3,'nw_callaron','nw_tramo'],
  reto:'El vigía grita «avanzar» a cada rato, sin mirar. Haz que avise <b>solo si los cañones callaron</b>. La mula avanza 7 casillas: justo hasta el siguiente techo.',
  hint:'En la pestaña Vigía, dentro de «por siempre»: «si ¿los cañones callaron? entonces» enviar mensaje avanzar. Quita el «esperar 1».',
  fabrica:[[],[],[NW_SIEMPRE(NW_TX('avanzar'),NW_ESP(1))],[NW_RX('avanzar',B('nw_tramo',{n:7}))]],
  sol:[[],[],[NW_SIEMPRE(B('si',{},[NW_TX('avanzar')],B('nw_callaron')))],[NW_RX('avanzar',B('nw_tramo',{n:7}))]],
  avisos:[[0,34,'¡Corre entre las piedras! De roca en roca'],[40,80,'Bajo techo no pega. La mula necesita <b>tu aviso</b>: pulsa <b>P</b>'],[84,104,'Con <b>↓ + X</b> rebotas sobre las rocas que ruedan'],[106,128,'¡A defender la munición!']],
  ruta:[[9,1],[15,4],[21,7],[27,7],[33,4],[40,1],[47,1],[54,1],[61,1],[68,1],[75,1],[82,1],[90,3],[97,5],[103,5],[107,5],[127,5],[136,5]], cruza:1, arena:3},
 m=>{ m.suelo(0,11); m.c('1',2,1); m.pon('soldado',8,1); m.bloque(14,16,-1,3); m.bloque(20,22,-1,6); m.pon('murcielago',18,7,{r:2}); m.bloque(26,28,-1,6); m.pon('fusilero',27,7); m.pon('teja',30,5,{n:2}); m.pon('teja',33,3,{n:2}); m.estrellas([18,9],[31,9]);
  m.suelo(37,84); for(const x of [47,54,61,68,75]) m.pon('refugio',x,1); m.pon('bateria',44,1,{x2:77}); m.pon('mula',47,1,{i:3,id:'_m',meta:75}); m.bloque(40,42,4,4); m.pon('vigia',41,5); m.estrellas([58,6]); m.pon('puerta',80,1,{id:'_m',n:5}); m.bloque(80,80,6,16,'▓');
  m.suelo(85,93,2); m.suelo(94,139,4); m.pon('rodador',100,5,{cada:120,v:3.4,xf:84}); m.tabla(89,5,2); m.estrellas([90,9]);
  m.pon('emboscada',106,5,{x2:127,aviso:'¡Protege la munición! Vence a todos',olas:[[['soldado',112,5],['fusilero',123,5]],[['soldado',110,5,{dir:1}],['soldado',122,5],['murcielago',116,8,{r:3}]],[['fusilero',110,5,{dir:1}],['fusilero',124,5],['soldado',117,5]]]}); m.tabla(111,7); m.tabla(119,7); m.estrellas([116,11]);
  m.c('F',136,5); m.puntos([38,1],[82,1],[95,5],[103,5],[130,5]); }),

/* ---- tres niveles que juntan lo ya aprendido, camino al jefe: relevo → un mensaje para dos → cadena de tres ---- */
nwNivel({ley:2,id:'pb4a',title:'La quebrada',alto:22,ancho:150,meta:110,luz:'manana',mec:'Cuerda, paredes y relevo de canastas',
  cuento:['Con munición otra vez, los patriotas avanzan. Pero una <b>quebrada</b> corta el camino.','Hay dos canastas. Ninguna alcanza a cruzar sola.'],
  tabs:[[2,'Canasta 1','#a9743f'],[3,'Canasta 2','#2D7D7B']], blocks:[...NW_BASE3,'n_volar'],
  reto:'La canasta 1 te lleva <b>hasta la mitad</b> (x 53) y regresa. La canasta 2 no tiene órdenes. Haz un <b>relevo</b>: cuando la 1 llegue a la mitad, que le avise a la 2 para que venga a recogerte.',
  hint:'Canasta 1: después de ir a x 53, enviar mensaje «avanzar». Canasta 2: «al recibir avanzar»: ir a x 57, y 10 · esperar 2 · ir a x 68, y 10.',
  fabrica:[[],[],[NW_SIEMPRE(NW_IR(48,10),NW_ESP(2),NW_IR(53,10),NW_ESP(5))],[]],
  sol:[[],[],[NW_SIEMPRE(NW_IR(48,10),NW_ESP(2),NW_IR(53,10),NW_TX('avanzar'),NW_ESP(5))],[NW_RX('avanzar',NW_IR(57,10),NW_ESP(2),NW_IR(68,10))]],
  avisos:[[0,20,'Agárrate de la cuerda, impúlsate con ← → y suéltate con <b>espacio</b>'],[23,33,'Roca seca: <b>de pared en pared</b>, como en la primera noche'],[35,56,'Una canasta sola no alcanza. Pulsa <b>P</b>: necesitan <b>pasarse la orden</b>'],[78,90,'Piedras sueltas: ¡no te detengas!'],[91,106,'Rebota en los murciélagos: en el aire, <b>↓ + X</b>'],[107,122,'Las rocas que ruedan no se pisan']],
  ruta:[[9,1],[17,2],[24,1],[30,1],[31,5],[31,9],[35,11],[45,11],[48,11],[53,11],[57,11],[68,11],[74,11],[83,11],[86,11],[89,11],[94,11],[99,14],[103,14],[108,11],[118,11],[128,5],[146,5]], cruza:2},
 m=>{ m.suelo(0,12); m.c('1',2,1); m.pon('soldado',8,1); m.pon('cuerda',17,6,{l:5}); m.estrellas([19,5]);
  m.suelo(22,32); m.pon('pajonal',22,1,{n:2}); m.bloque(29,29,4,12); m.bloque(33,46,-1,10); m.estrellas([29,14]); m.pon('soldado',27,1); m.pon('deco',45,11,{k:'antorcha'});
  m.pon('montacarga',48,13); m.pon('montacarga',68,13,{i:3}); m.estrellas([57,14]);
  m.suelo(70,79,10); m.pon('fusilero',77,11); for(const x of [81,84,87]) m.pon('teja',x,10,{n:2}); m.suelo(90,95,10); m.pon('murcielago',99,12,{r:.4}); m.pon('murcielago',103,12,{r:.4,f:2}); m.estrellas([101,16]);
  m.suelo(107,124,10); m.pon('rodador',122,11,{cada:135,v:3.2,xf:108}); m.tabla(113,13); m.estrellas([114,16]); m.suelo(125,149,4); m.pon('soldado',132,5); m.pon('fusilero',139,5); m.tabla(134,7); m.c('F',146,5); m.puntos([24,1],[36,11],[72,11],[92,11],[108,11],[127,5]); }),

nwNivel({ley:2,id:'pb4b',title:'Un grito para dos',alto:18,ancho:142,meta:120,luz:'humo',mec:'Mula, cañones y portón a la vez',
  cuento:['Más adelante hay otro tramo barrido por los cañones. Y en la mitad, un <b>portón</b>.','Si el vigía grita una sola vez, ¿pueden obedecer dos al mismo tiempo?'],
  tabs:[[1,'Vigía','#e5a93b'],[2,'Mula','#8a6a4a'],[3,'Zapador','#2D7D7B']], blocks:[...NW_BASE3,'nw_callaron','nw_tramo','nw_abrir'],
  reto:'El vigía ya avisa bien. Pero los techos están <b>cada 5 casillas</b>, y el zapador no hace nada. Corrige a la mula y haz que <b>el mismo mensaje</b> también abra el portón.',
  hint:'Mula: «al recibir avanzar», avanzar 5 casillas. Zapador: también «al recibir avanzar», abrir el portón. Un mensaje le llega a todos.',
  fabrica:[[],[NW_SIEMPRE(B('si',{},[NW_TX('avanzar')],B('nw_callaron')))],[NW_RX('avanzar',B('nw_tramo',{n:7}))],[]],
  sol:[[],[NW_SIEMPRE(B('si',{},[NW_TX('avanzar')],B('nw_callaron')))],[NW_RX('avanzar',B('nw_tramo',{n:5}))],[NW_RX('avanzar',B('nw_abrir'))]],
  avisos:[[0,14,'Escóndete en la <b>paja</b> y ataca por la espalda'],[15,24,'Un sablazo al barril… ¡y corre!'],[38,79,'Bajo techo no pega. Mira cada cuántas casillas hay uno y pulsa <b>P</b>'],[92,116,'Las tablas rojas y azules <b>se turnan</b>'],[117,132,'¡Granadas! Mira las marcas del piso']],
  ruta:[[7,1],[14,1],[19,1],[25,1],[33,1],[41,1],[47,1],[52,1],[57,1],[62,1],[67,1],[72,1],[80,1],[90,1],[98,1],[102,2],[106,3],[110,4],[114,3],[119,1],[128,1],[138,1]], cruza:1},
 m=>{ m.suelo(0,99); m.c('1',2,1); m.pon('pajonal',6,1); m.pon('centinela',12,1,{r:2.5}); m.pon('barril',19,1); m.bloque(21,23,1,16,'▒'); m.tabla(8,4); m.estrellas([9,7]); m.pon('soldado',28,1); m.pon('fusilero',35,1); m.tabla(30,3); m.estrellas([31,6]);
  m.bloque(40,42,4,4); m.pon('vigia',41,5,{i:1}); for(const x of [47,52,57,62,67,72]) m.pon('refugio',x,1); m.pon('bateria',44,1,{x2:75}); m.pon('mula',47,1,{i:2,id:'_m',meta:72}); m.pon('puerta',59,1,{id:'_p',n:5}); m.bloque(59,59,6,16,'▓'); m.pon('zapador',64,1,{id:'_p',i:3}); m.pon('puerta',78,1,{id:'_m',n:5}); m.bloque(78,78,6,16,'▓'); m.estrellas([54,6]);
  m.pon('soldado',86,1); m.pon('soldado',92,1); m.tabla(88,3); m.estrellas([89,7]);
  m.pon('ritmo',101,1,{f:0}); m.pon('ritmo',105,2,{f:1}); m.pon('ritmo',109,3,{f:0}); m.pon('ritmo',113,2,{f:1}); m.pon('murcielago',107,8,{r:3}); m.estrellas([110,7]);
  m.suelo(117,141); m.pon('mortero',120,1,{x2:133,cada:120}); m.pon('soldado',125,1); m.pon('soldado',131,1); m.c('F',138,1); m.puntos([38,1],[81,1],[97,1],[119,1]); }),

nwNivel({ley:2,id:'pb4c',title:'Ladera abajo',alto:22,ancho:168,meta:130,luz:'mediodia',mec:'Carreta, toro y cadena de órdenes',
  cuento:['Los realistas retroceden. Abdón está herido, pero agarra la bandera y sigue.','Queda un último retén antes del gran cañón. Esta vez <b>todos</b> tienen que hacer su parte, y en orden.'],
  tabs:[[1,'Nicolasa','#7a3b6d'],[2,'Canasta','#a9743f'],[3,'Zapador','#2D7D7B']], blocks:[...NW_BASE3,'n_irx','n_volar','nw_ruido','nw_abrir'],
  reto:'Es una <b>cadena</b>: Nicolasa hace ruido y avisa a la canasta; la canasta te sube y avisa al zapador; el zapador abre. La canasta <b>no te espera</b> y <b>no avisa a nadie</b>. Arréglala.',
  hint:'Canasta, «al recibir subir»: ir a x 120, y 3 · esperar 4 · ir a x 120, y 11 · enviar mensaje «abrir». Escóndete en la paja, silba con V y espera a que los guardias pasen.',
  fabrica:[[],[S(B('nw_silbo'),B('n_irx',{n:97}),B('nw_ruido'),NW_ESP(4),NW_TX('subir'))],[NW_RX('subir',NW_IR(120,3),NW_IR(120,11))],[NW_RX('abrir',B('nw_abrir'))]],
  sol:[[],[NW_SIEMPRE(B('n_irx',{n:97}),B('nw_ruido'),NW_ESP(4),NW_TX('subir'),NW_ESP(10))],[NW_RX('subir',NW_IR(120,3),NW_ESP(4),NW_IR(120,11),NW_TX('abrir'))],[NW_RX('abrir',B('nw_abrir'))]],
  avisos:[[0,14,'¡A la carreta! <b>Espacio</b> la hace saltar'],[75,92,'¡Un toro suelto! No se pisa. Haz que <b>rompa el muro</b>'],[94,121,'Nicolasa → canasta → zapador. Pulsa <b>P</b>; después escóndete y silba con <b>V</b>'],[122,133,'El zapador abre cuando le llega <b>su</b> mensaje'],[136,160,'Fuego: se cruza con <b>C</b>']],
  ruta:[[7,9],[14,10],[32,7],[56,5],[76,3],[79,3],[87,3],[94,3],[97,3],[105,3],[113,3],[120,4],[120,12],[124,12],[130,12],[134,12],[146,12],[152,12],[164,12]], cruza:2},
 m=>{ m.suelo(0,12,8); m.c('1',2,9); m.pon('soldado',8,9); m.estrellas([6,12]);
  m.pon('riel',12,8,{x2:24}); m.pon('riel',24,8,{x2:33,y2:5}); m.pon('riel',37,5,{x2:47}); m.pon('riel',51,5,{x2:60,y2:3}); m.pon('riel',60,3,{x2:72}); m.pon('carro',14,9,{fin:72}); m.pon('viga',21,9); m.pon('viga',43,6); m.pon('viga',66,4); m.estrellas([35,9],[49,9]);
  m.suelo(75,121,2); m.tabla(78,5); m.pon('toro',85,3); m.bloque(91,92,3,10,'▓');
  m.bloque(95,110,9,9); m.pon('companera',106,10,{i:1}); m.pon('pajonal',97,3); m.pon('pajonal',104,3); m.pon('pajonal',111,3,{n:4}); m.pon('reten',117,3); m.estrellas([102,6]);
  m.pon('montacarga',120,14,{i:2}); m.bloque(122,122,-1,11,'▓'); m.bloque(123,167,-1,11); m.pon('puerta',132,12,{id:'_z',n:5}); m.bloque(132,132,17,20,'▓'); m.pon('zapador',135,12,{id:'_z',i:3}); m.pon('deco',125,12,{k:'antorcha'});
  m.pon('llama',142,12); m.pon('soldado',148,12); m.pon('mortero',145,12,{x2:158,cada:140}); m.pon('fusilero',156,12); m.tabla(150,14); m.estrellas([151,17]); m.c('F',164,12); m.puntos([76,3],[95,3],[135,12]); }),

nwNivel({ley:2,id:'pb5',title:'El último cañón',alto:14,ancho:26,luz:'humo',jefeNw:true,mec:'La batería realista',
  cuento:['Es casi mediodía. Solo falta callar el <b>gran cañón</b>.','A Abdón ya lo hirieron cuatro veces. No quiere retirarse.'],
  fin:'<h3>¡Quito es libre!</h3><p>Los realistas se refugian en el Panecillo. Sucre les ofrece rendirse con honor, y el <b>25 de mayo de 1822</b> firman la capitulación.</p><p>Esto pasó de verdad: Sucre escribió que el teniente Calderón recibió <b>cuatro heridas</b> y nunca quiso retirarse. Murió dos semanas después, en Quito. Los fuegos, las canastas y los saltos los inventamos para el juego.</p>',
  tabs:[[1,'Fila A','#2f5fa8'],[2,'Fila B','#b23a26'],[3,'Fila C','#e5a93b']], blocks:[...NW_BASE3,'nw_disparar'],
  reto:'Estas filas tardan <b>casi 6 segundos</b> en recargar: dos no alcanzan. Haz una <b>cadena de tres</b>: A avisa a B, B avisa a C y C avisa a A.',
  hint:'Cada fila: «al recibir» su turno: disparar, esperar 1.5, enviar el turno de la siguiente. Y la fila A empieza todo: «al hacer clic», enviar turno A.',
  fabrica:[[],[NW_SIEMPRE(B('nw_disparar'))],[],[]],
  sol:[[],[S(B('inicio'),NW_TX('turno A')),NW_RX('turno A',B('nw_disparar'),NW_ESP(1.5),NW_TX('turno B'))],[NW_RX('turno B',B('nw_disparar'),NW_ESP(1.5),NW_TX('turno C'))],[NW_RX('turno C',B('nw_disparar'),NW_ESP(1.5),NW_TX('turno A'))]], avisos:[], ruta:[]},
 m=>{ m.suelo(0,25); m.c('1',9,1); m.pon('clima',0,0,{k:'humo'}); m.pon('fila',1,1,{ropa:'A',i:1,rec:330}); m.pon('fila',3,1,{ropa:'B',i:2,rec:330}); m.pon('fila',5,1,{ropa:'C',i:3,rec:330}); m.tabla(9,3,3); m.pon('canon',19,1,{cuento:true,vidas:6}); m.puntos([9,1]); }),

nwNivel({ley:2,id:'pbr',title:'El simulacro',alto:14,ancho:26,luz:'manana',jefeNw:true,revancha:true,mec:'Programa tú la batería',
  cuento:['Un ejército también entrena. En este simulacro, el cañón obedece <b>tu programa</b>.','Hazlo difícil… y después intenta vencerlo.'],
  tabs:[[2,'El cañón','#5b5562']], blocks:[...NW_BASE3,'n_irx','nw_granada','nw_rasa','nw_metralla','nw_lluvia','n_dist','nw_alto','nw_vida','nw_energia','sisino','op_lt','op_gt','op_and','op_or','op_rand'],
  reto:'Así viene: dispara y descansa. <b>Mejóralo.</b> Cada ataque gasta energía (granadas 15, bala rodando 15, metralla 25, lluvia 35) y se recupera sola. Sin órdenes, se duerme.',
  hint:'Una idea: «si distancia al jugador < 7», metralla; si no, granadas. El cañón también se mueve: caminar hasta x 14.',
  fabrica:[[],[],[NW_SIEMPRE(B('nw_rasa'),NW_ESP(2))]], sol:[[],[],[NW_SIEMPRE(B('nw_granada'),B('n_irx',{n:17}),B('nw_metralla'),B('n_irx',{n:21}))]], avisos:[], ruta:[]},
 m=>{ m.suelo(0,25); m.c('1',5,1); m.tabla(8,3,3); m.pon('canon',19,1,{vidas:4}); m.puntos([5,1]); }),
]);
