"use strict";
// Niveles. Casilla = altura + objeto. "." vacío. "2~5" = piso a altura 2 y puente fijo a altura 5 (se pasa por debajo).
// K S inicio de Kipu y Sisa · k s sus bases · b pieza · p q placas (A, B) · h H puentes (A, B) · m M rejas (A, B)
// c C casetas (A, B): ahí sirven «abrir» y «cerrar» · e i caseta A que también es inicio y base (de Kipu, de Sisa)
// n N rejas al revés: cerradas mientras su puente está puesto · o agua · a A los dos muelles de la balsa · j polea
// radio: casetas y poleas solo obedecen a mensajes. palR/teclas: bloques y teclas de cada robot.
// Obstáculos: t árbol, r roca, w llama, f frailejón, y capibara (se va en el turno «cap» de cada versión).
// modo 'tecla': se maneja con el teclado programado. modo 'auto': corre solo, por turnos.
// traba: la placa deja abierto para siempre. v: versiones del nivel; el mismo programa gana en todas.
const K=(k,...b)=>({t:'K',k,b}),G=(...b)=>({t:'G',b}),V=(m,...b)=>({t:'V',m,b}),mv=(d,n)=>({t:'mv',d,n}),sa=n=>({t:'sa',n}),re=()=>({t:'re'}),
 av=n=>({t:'av',n}),gi=()=>({t:'gi'}),gd=()=>({t:'gd'}),ab=()=>({t:'ab'}),ce=()=>({t:'ce'}),jb=()=>({t:'jb'}),en=m=>({t:'en',m}),es=n=>({t:'es',n}),HQ=(s,no,...b)=>({t:'H',c:{s,no},b});
const MUEVE=[[K('KeyD',mv('der',5)),K('KeyA',mv('izq',5)),K('KeyW',mv('fon',5)),K('KeyS',mv('fre',5))],
 [K('ArrowRight',mv('der',5)),K('ArrowLeft',mv('izq',5)),K('ArrowUp',mv('fon',5)),K('ArrowDown',mv('fre',5))]];
const TODO=[[...MUEVE[0],K('Space',sa(8)),K('KeyE',re())],[...MUEVE[1],K('Enter',sa(8)),K('KeyP',re())]];
const SINSALTO=TODO.map(p=>p.filter(h=>h.b[0].t!=='sa')),suma=(p,k,s)=>[[...p[0],...k],[...p[1],...s]];
const REMOTO=[['ArrowRight','derecha','der'],['ArrowLeft','izquierda','izq'],['ArrowUp','fondo','fon'],['ArrowDown','frente','fre']];
const MUNDOS=[
 {id:'mando',n:'Con mando',d:'Programa las teclas de tu robot y juega con tu pareja.'},
 {id:'solo',n:'Automático',d:'Arma los dos programas, pulsa ▶ y mira cómo trabajan solos.'}];
const PROVS=[{id:'carchi',w:0,n:'Carchi, páramo de El Ángel',con:'eventos, secuencia y números',col:'#3c8a4b'},
 {id:'imbabura',w:0,n:'Imbabura, lago San Pablo',con:'esperar y mensajes',col:'#2a68b8',aprende:1},
 {id:'napo',w:1,n:'Napo, río y selva',con:'mensajes y repetir hasta que',col:'#1f7f78'}];
const NIVELES=[
{id:'c1',pr:'carchi',modo:'tecla',th:'paramo',n:'Dos robots en el páramo',vacio:1,
 g:'Cada uno programa cuatro teclas para mover su robot. Lleguen los dos a su base.',
 p:['¿Qué debe pasar cuando aprietas una tecla? Mira el bloque «al presionar».','Hace falta un «al presionar» por cada dirección: derecha, izquierda, fondo y frente.','Ejemplo de otra tecla: al presionar Q → mover derecha 5. Haz las tuyas igual.'],
 pal:['K','mv'],v:[{m:'. 1f 1 1 1 . . ./1K 1 1 1r 1 1 1k ./. 1t 1r . . . 1f ./. 1f 1 1 1 1 . ./1S 1 1 1r 1 1 1 1s/. . 1w . 1t 1 1f .'}],
 sol:MUEVE,bot:[['ir',2,1,'ir',2,0,'ir',4,0,'ir',4,1,'ir',6,1],['ir',2,4,'ir',2,3,'ir',5,3,'ir',5,4,'ir',7,4]]},
{id:'c2',pr:'carchi',modo:'tecla',th:'paramo',n:'Escalones de la montaña',vacio:1,
 g:'Ahora hay escalones y piezas. Programen «saltar» y «recoger». Cambien el número hasta que el salto alcance.',
 p:['¿Tu robot salta pero no llega? Mira el número del bloque.','El número es la fuerza. Unos escalones son el doble de altos que otros.','Prueba subir la fuerza de 1 en 1 y mira hasta dónde llega.'],
 pal:['K','mv','sa','re'],v:[{m:'. 1f . 2t . 5f ./1K 1 2 2b 3 5 5k/. 1t . . . . ./1S 1 3 3b 2 4 4s/. 1w . . . 4f .'}],
 sol:TODO,bot:[['ir',1.15,1,'salta',2.2,1,'ir',3,1,'coge',0,0,'salta',4,1,'salta',5.2,1,'ir',6,1],['ir',1.15,3,'salta',2.2,3,'ir',3,3,'coge',0,0,'ir',4,3,'salta',5.2,3,'ir',6,3]]},
{id:'c3',pr:'carchi',modo:'tecla',th:'paramo',n:'La reja del frailejón',
 g:'La reja se abre solo mientras alguien pisa la placa de su color. ¿Quién abre primero?',
 p:['¿Qué reja abre cada placa? Fíjate en los colores.','Uno se queda quieto en la placa mientras el otro pasa. Después se turnan.','Kipu puede llegar a la placa amarilla sin ayuda. Empiecen por ahí.'],
 pal:['K','mv','sa','re'],v:[{m:'1K 1 1p 1 1M 1b 1k/. 1f . . . 1t ./1S 1 1b 1m 1 1q 1s'}],
 sol:TODO,bot:[['ir',2,0,'abre',1,0,'ir',5,0,'coge',0,0,'ir',6,0],['ir',2,2,'coge',0,0,'abre',0,0,'ir',5,2,'pasa',4.8,0,'ir',6,2]]},
{id:'c4',pr:'carchi',modo:'tecla',th:'paramo',n:'Hombros',
 g:'El muro es demasiado alto para uno solo. Un robot puede subirse en la cabeza del otro.',
 p:['¿Hasta dónde llega el salto más fuerte? ¿Y si empieza desde más arriba?','Uno se queda quieto junto al muro. El otro salta a su cabeza y desde ahí salta otra vez.','Arriba hay una placa: el que sube le abre la reja al que se quedó abajo.'],
 pal:['K','mv','sa','re'],v:[{m:'5t 5 5b 5p 5s/1f 1 1 . ./1K 1 1 5 ./1S 1 1 1m 1k/. 1t 1b . .'}],
 sol:TODO,bot:[['ir',2,2,'ir',2,1,'abre',0,0,'ir',2,4,'coge',0,0,'ir',2,3,'ir',4,3],['ir',1,3,'ir',1,1,'espera',90,0,'salta',2,1,'salta',2,0,'coge',0,0,'ir',3,0,'pasa',3.7,0,'ir',4,0]]},
{id:'c5',pr:'carchi',modo:'tecla',th:'paramo',n:'Gran reto: las lagunas de El Voladero',et:'Reto',
 g:'Hombros, placas y escalones, todo junto. Uno va por arriba y el otro por abajo, y se abren el camino.',
 p:['¿Quién puede llegar a la placa amarilla? ¿Y qué abre?','El que está arriba abre la reja del que está abajo. Después el de abajo pone el puente del de arriba.','Nadie se va de su placa hasta que el compañero haya pasado del todo.'],
 pal:['K','mv','sa','re'],v:[{m:'5t 5 5b 5p 5H 5H 5H 5H 5H 5 5s/1f 1 1 . . . . . . . ./1K 1 1 1m 3 1b 1 2 2q 1 1k/1S 1 1w . . . . . . . .'}],
 sol:TODO,bot:[['ir',1,2,'ir',1,1,'abre',0,0,'ir',2,1,'ir',2,2,'ir',3.1,2,'salta',4,2,'ir',5,2,'espera',25,0,'coge',0,0,'ir',6.1,2,'salta',7,2,'ir',8,2,'pasa',8.8,0,'ir',10,2],
  ['ir',1,3,'ir',1,2,'espera',60,0,'salta',1,1,'salta',1,0,'ir',2,0,'coge',0,0,'ir',3,0,'abre',1,0,'ir',10,0]]},
{id:'i1',pr:'imbabura',modo:'tecla',th:'lago',n:'Espérame',vacio:1,agua:1,
 g:'Kipu cuida el puente y solo tiene la tecla E. Cuando el puente está puesto, la reja azul de Sisa se cierra. ¿Qué debe hacer E?',
 p:['¿Qué pasa si E solo hace «abrir»? Pruébenlo y miren la reja.','Una sola tecla puede hacer varias cosas en orden. Entre abrir y cerrar tiene que pasar un tiempo.','Ejemplo de otra cosa: prender la luz → esperar 2 → apagar la luz. ¿Cuántos segundos necesita Sisa?'],
 teclas:[['KeyE'],null],palR:[['K','ab','ce','es'],['K','mv']],v:[{m:'. 1f 1e 1 1t . . . . ./. . . . . . . . . 1s/1S 1 1h 1h 1h 1h 1h 1 1n 1'}],
 sol:[[K('KeyE',ab(),es(4),ce())],[K('ArrowRight',mv('der',5)),K('ArrowUp',mv('fon',5))]],bot:[['espera',30,0,'tecla','KeyE',0],['ir',1,2,'abre',0,0,'ir',7,2,'cierra',0,0,'ir',9,2,'ir',9,1]]},
{id:'i2',pr:'imbabura',modo:'tecla',th:'lago',n:'¡Listo!',vacio:1,agua:1,
 g:'Cambian los papeles: ahora Sisa cuida el puente, pero no tiene ninguna tecla. Solo puede reaccionar a los mensajes de Kipu.',
 p:['Si Sisa no tiene teclas, ¿qué evento le queda?','Una tecla de Kipu puede «enviar» un mensaje. El programa de Sisa empieza con «al recibir» ese mismo mensaje.','Revisen que los dos usen el mismo mensaje. Lo que hace Sisa después se parece a lo que hizo Kipu en el nivel anterior.'],
 palR:[['K','mv','re','en'],['V','ab','ce','es']],v:[{m:'1K 1 . . . . . 1b 1n 1k/. 1 1h 1h 1h 1h 1h 1 . ./. 1w . . 1i 1t . 1f . .'}],
 sol:[[K('KeyD',mv('der',5)),K('KeyW',mv('fon',5)),K('KeyS',mv('fre',5)),K('KeyE',re()),K('KeyQ',en('listo'))],[V('listo',ab(),es(4),ce())]],
 bot:[['ir',1,0,'ir',1,1,'tecla','KeyQ',0,'abre',0,0,'ir',7,1,'ir',7,0,'coge',0,0,'cierra',0,0,'ir',9,0],[]]},
{id:'i3',pr:'imbabura',modo:'tecla',th:'lago',n:'La balsa',hereda:['c4'],agua:1,radio:1,
 g:'La balsa avanza mientras alguien jala la cuerda en la polea. La polea solo obedece a un mensaje del compañero.',
 p:['El que va en la balsa no puede jalar. ¿Cómo le avisa al que está en la polea?','Uno envía «jala» y el otro, parado en la polea, hace «jalar balsa» al recibirlo.','Después de cruzar, la balsa queda del otro lado. ¿Quién la devuelve y quién se lo pide?'],
 pal:['K','V','mv','en','jb'],msg:['jala','listo','ya crucé'],v:[{m:'1f 1j 1o 1o 1o 1o 1o 1j 1t/1K 1 1a 1o 1o 1o 1A 1 1k/1S 1 1o 1o 1o 1o 1o 1 1s'}],
 sol:suma(MUEVE,[K('KeyQ',en('jala')),V('jala',jb())],[K('KeyL',en('jala')),V('jala',jb())]),
 bot:[['espera',90,0,'ir',2,1,'tecla','KeyQ',0,'balsa',1,0,'ir',7,1,'ir',7,0,'pasa',6.7,0,'espera',60,0,'ir',7,1,'ir',8,1],
  ['ir',1,2,'ir',1,0,'balsa',1,0,'espera',120,0,'tecla','KeyL',0,'balsa',0,0,'ir',1,1,'ir',2,1,'tecla','KeyL',0,'balsa',1,0,'ir',7,1,'ir',7,2,'ir',8,2]]},
{id:'i4',pr:'imbabura',modo:'tecla',th:'lago',n:'Ida y vuelta',hereda:['c4'],agua:1,radio:1,
 g:'Primero Kipu le abre a Sisa y después Sisa le abre a Kipu. Hoy no hay «esperar»: hacen falta dos mensajes distintos.',
 p:['¿Cómo sabe el que cuida el puente que el otro ya terminó de cruzar?','Un mensaje para abrir y otro para cerrar. Cada mensaje tiene su propio «al recibir».','Los dos robots pueden tener el mismo programa: los dos cruzan y los dos cuidan.'],
 pal:['K','V','mv','re','en','ab','ce'],v:[{m:'1K 1b 1c 1H 1H 1H 1H 1 1N 1k/. 1o 1o 1o 1o 1o 1o 1o 1o ./1S 1b 1h 1h 1h 1h 1 1n 1C 1s'}],
 sol:suma(SINSALTO,[K('KeyQ',en('listo')),K('Space',en('ya crucé')),V('listo',ab()),V('ya crucé',ce())],[K('KeyL',en('listo')),K('Enter',en('ya crucé')),V('listo',ab()),V('ya crucé',ce())]),
 bot:[['ir',1,0,'coge',0,0,'ir',2,0,'pasa',7.9,0,'espera',20,0,'tecla','KeyQ',0,'abre',1,0,'ir',7,0,'tecla','Space',0,'cierra',1,0,'ir',9,0],
  ['ir',1,2,'coge',0,0,'espera',60,0,'tecla','KeyL',0,'abre',0,0,'ir',6,2,'tecla','Enter',0,'cierra',0,0,'ir',8,2,'pasa',8.7,0,'ir',9,2]]},
{id:'i5',pr:'imbabura',modo:'tecla',th:'lago',n:'Gran reto: cruzar el lago',et:'Reto',hereda:['c4'],agua:1,radio:1,
 g:'La polea está sobre el muro y la caseta del puente está al otro lado. Lleguen los dos. Ya saben todo lo que hace falta.',
 p:['¿Quién puede subir a la polea y quién va en la balsa?','El que cruza primero puede poner el puente para el que se quedó.','Hacen falta dos mensajes: uno para la polea y otro para la caseta.'],
 pal:['K','V','mv','sa','re','en','ab','ce','jb'],msg:['jala','listo','ya crucé'],v:[{m:'5t 5j 5b 1o 1o 1o 1o 1o 1o 1o 1f 1 1t ./1f 1 1 1o 1o 1o 1o 1o 1o 1o 1 1 1 ./1K 1 1 1a 1o 1o 1o 1o 1o 1A 1 1c 1 1k/1S 1 1 1o 1o 1o 1o 1o 1o 1o 1 1 1b ./. 1w 1 1h 1h 1h 1h 1h 1h 1h 1 1 1s .'}],
 sol:suma(TODO,[K('KeyQ',en('jala')),V('listo',ab())],[K('KeyL',en('listo')),V('jala',jb())]),
 bot:[['ir',1,2,'ir',1,1,'sube',2.4,0,'ir',2,1,'ir',2,2,'ir',3,2,'tecla','KeyQ',0,'balsa',1,0,'ir',11,2,'pasa',9.8,0,'ir',12,2,'ir',12,3,'coge',0,0,'ir',12,2,'ir',13,2],
  ['ir',1,3,'ir',1,2,'espera',60,0,'salta',1,1,'salta',1,0,'ir',2,0,'coge',0,0,'ir',1,0,'balsa',1,0,'ir',1,1,'ir',1,3,'ir',2,3,'ir',2,4,'espera',90,0,'tecla','KeyL',0,'abre',0,0,'ir',12,4]]},
{id:'e1',pr:'imbabura',modo:'tecla',th:'costa',n:'Desafío: control remoto',et:'Desafío',vacio:1,
 g:'Esmeraldas. Sisa se quedó sin teclas y Kipu tiene el doble. Programen a Sisa para que se mueva solo con mensajes.',
 p:['¿Cuántas órdenes distintas necesita recibir Sisa?','Cada tecla de Kipu envía una orden. Cada orden tiene su propio «al recibir» en Sisa.','Mientras mantienes la tecla, el mensaje se envía una y otra vez. Por eso un solo «mover» basta.'],
 teclas:[['KeyD','KeyA','KeyW','KeyS','ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','KeyE','KeyQ'],[]],msg:['derecha','izquierda','fondo','frente','salta'],
 palR:[['K','mv','en'],['V','mv','sa']],v:[{m:'1K 1 1m 1 1q 1 1k ./. . . 1r 1f 1r 1f ./1S 1r 1 1p 1 1M 1 3s/1 1 1 . . . . .'}],
 sol:[[MUEVE[0][0],...REMOTO.filter(r=>r[1]!=='izquierda').map(r=>K(r[0],en(r[1]))),K('Enter',en('salta'))],[...REMOTO.filter(r=>r[1]!=='izquierda').map(r=>V(r[1],mv(r[2],5))),V('salta',sa(8))]],
 bot:[['ir',1,0,'abre',0,0,'ir',4,0,'pasa',5.8,0,'ir',6,0],['ir',0,3,'ir',2,3,'ir',2,2,'ir',3,2,'abre',1,0,'ir',6.1,2,'salta',7,2]]},
{id:'n1',pr:'napo',modo:'auto',th:'selva',n:'Ahora van solos',vacio:1,
 g:'Aquí no hay teclas. Pulsa ▶ y los dos programas corren a la vez, una acción por turno.',
 p:['Cuenta las casillas de tu robot, una por una.','La placa amarilla pone el puente de Kipu. La celeste, el de Sisa.','Mira la línea de tiempo: ¿en qué turno llega cada uno al puente?'],
 pal:['G','av','gi','gd','re'],traba:1,d:[1,1],v:[{m:'1S 1 1p . . . 1s/. . 1 . . . 1H/. 1t 1b 1 1 1 1/1f . . . 1t . ./1K 1b 1 1h 1h 1q 1k',lim:20}],
 sol:[[G(av(1),re(),av(5))],[G(av(2),gd(),av(2),re(),gi(),av(4),gi(),av(2))]]},
{id:'n2',pr:'napo',modo:'auto',th:'selva',n:'¡Listo!',vacio:1,
 g:'Un capibara le cierra el paso a Sisa y cada vez tarda distinto en irse. Kipu necesita que ella le avise.',
 p:['¿Cómo sabe Kipu que el puente ya está puesto?','Sisa puede «enviar» un mensaje cuando pisa la placa. Kipu empieza con «al recibir».','Si Sisa se va de la placa, el puente desaparece. Kipu también debe avisar cuando ya cruzó.'],
 pal:['G','V','av','gi','gd','re','en','es'],d:[1,1],v:[2,6,10].map((c,i)=>({m:'1S 1 1y 1 1p 1 1s/. 1t . . 1f . ./1K 1 1b 1h 1h 1 1k',cap:c,lim:[13,17,21][i]})),
 sol:[[G(av(2),re()),V('listo',av(4),en('ya crucé'))],[G(av(4),en('listo')),V('ya crucé',av(2))]]},
{id:'n3',pr:'napo',modo:'auto',th:'selva',n:'Hasta la orilla',vacio:1,
 g:'El río cambia de ancho en cada versión. No sirve contar casillas: repitan hasta que pase algo.',
 p:['¿Qué le puede avisar a Sisa que ya llegó a la placa?','«Repetir hasta que» pregunta antes de cada paso. Pon un solo «avanzar» adentro.','Ejemplo en otro lugar: repetir hasta que hay pared → avanzar. Así se llega a un muro sin contar.'],
 pal:['G','V','av','gi','gd','en','es','H'],d:[1,1],v:[
  {m:'1S 1 1 1p 1 1 1s ./. 1t . 1f . . . ./1K 1 1 1h 1h 1 1k .',lim:16},
  {m:'1S 1 1 1 1 1p 1 1s/. 1t . . . 1f . ./1K 1 1h 1h 1h 1 1 1k',lim:18},
  {m:'1S 1p 1 1 1s . . ./. 1f . 1t . . . ./1K 1 1 1 1 1h 1 1k',lim:18}],
 sol:[[G(HQ('piso',1,av(1))),V('listo',HQ('base',0,av(1)),en('ya crucé'))],[G(HQ('placa',0,av(1)),en('listo')),V('ya crucé',HQ('base',0,av(1)))]]}];
const RUTA=[['Carchi','eventos y números',0],['Imbabura','esperar y mensajes',0],['Pichincha','repetir',0],['Cotopaxi','sensores y «si»',0],['Tungurahua','y, o, no',0],
 ['Napo','repetir hasta que',1],['Chimborazo','repetir dentro de repetir',1],['Azuay','variables',1],['Guayas','funciones',1],['Manabí','listas',1],['Galápagos','proyecto final',1]];
