"use strict";
// Niveles. Casilla = altura + objeto. "." vacío. "2~5" = piso a altura 2 y puente fijo a altura 5 (se pasa por debajo).
// K S inicio de Kipu y Sisa · k s sus bases · b pieza · p q placas (A, B) · h H puentes (A, B) · m M rejas (A, B)
// Obstáculos: t árbol, r roca, w llama, f frailejón, y capibara (se va en el turno «cap» de cada versión).
// modo 'tecla': se maneja con el teclado programado. modo 'auto': corre solo, por turnos.
// traba: la placa deja abierto para siempre. v: versiones del nivel; el mismo programa gana en todas.
const K=(k,...b)=>({t:'K',k,b}),G=(...b)=>({t:'G',b}),V=(m,...b)=>({t:'V',m,b}),mv=(d,n)=>({t:'mv',d,n}),sa=n=>({t:'sa',n}),re=()=>({t:'re'}),
 av=n=>({t:'av',n}),gi=()=>({t:'gi'}),gd=()=>({t:'gd'}),en=m=>({t:'en',m}),es=n=>({t:'es',n}),HQ=(s,no,...b)=>({t:'H',c:{s,no},b});
const MUEVE=[[K('KeyD',mv('der',5)),K('KeyA',mv('izq',5)),K('KeyW',mv('fon',5)),K('KeyS',mv('fre',5))],
 [K('ArrowRight',mv('der',5)),K('ArrowLeft',mv('izq',5)),K('ArrowUp',mv('fon',5)),K('ArrowDown',mv('fre',5))]];
const TODO=[[...MUEVE[0],K('Space',sa(8)),K('KeyE',re())],[...MUEVE[1],K('Enter',sa(8)),K('KeyP',re())]];
const MUNDOS=[
 {id:'mando',n:'Con mando',d:'Programa las teclas de tu robot y juega con tu pareja.',prov:'Carchi, páramo de El Ángel',con:'eventos, secuencia y números',col:'#3c8a4b'},
 {id:'solo',n:'Automático',d:'Arma los dos programas, pulsa ▶ y mira cómo trabajan solos.',prov:'Napo, río y selva',con:'mensajes y repetir hasta que',col:'#1f7f78'}];
const NIVELES=[
{id:'c1',w:0,modo:'tecla',th:'paramo',n:'Dos robots en el páramo',vacio:1,
 g:'Cada uno programa cuatro teclas para mover su robot. Lleguen los dos a su base.',
 p:['¿Qué debe pasar cuando aprietas una tecla? Mira el bloque «al presionar».','Hace falta un «al presionar» por cada dirección: derecha, izquierda, fondo y frente.','Ejemplo de otra tecla: al presionar Q → mover derecha 5. Haz las tuyas igual.'],
 pal:['K','mv'],v:[{m:'. 1f 1 1 1 . . ./1K 1 1 1r 1 1 1k ./. 1t 1r . . . 1f ./. 1f 1 1 1 1 . ./1S 1 1 1r 1 1 1 1s/. . 1w . 1t 1 1f .'}],
 sol:MUEVE,bot:[['ir',2,1,'ir',2,0,'ir',4,0,'ir',4,1,'ir',6,1],['ir',2,4,'ir',2,3,'ir',5,3,'ir',5,4,'ir',7,4]]},
{id:'c2',w:0,modo:'tecla',th:'paramo',n:'Escalones de la montaña',vacio:1,
 g:'Ahora hay escalones y piezas. Programen «saltar» y «recoger». Cambien el número hasta que el salto alcance.',
 p:['¿Tu robot salta pero no llega? Mira el número del bloque.','El número es la fuerza. Unos escalones son el doble de altos que otros.','Prueba subir la fuerza de 1 en 1 y mira hasta dónde llega.'],
 pal:['K','mv','sa','re'],v:[{m:'. 1f . 2t . 5f ./1K 1 2 2b 3 5 5k/. 1t . . . . ./1S 1 3 3b 2 4 4s/. 1w . . . 4f .'}],
 sol:TODO,bot:[['ir',1.15,1,'salta',2.2,1,'ir',3,1,'coge',0,0,'salta',4,1,'salta',5.2,1,'ir',6,1],['ir',1.15,3,'salta',2.2,3,'ir',3,3,'coge',0,0,'ir',4,3,'salta',5.2,3,'ir',6,3]]},
{id:'c3',w:0,modo:'tecla',th:'paramo',n:'La reja del frailejón',
 g:'La reja se abre solo mientras alguien pisa la placa de su color. ¿Quién abre primero?',
 p:['¿Qué reja abre cada placa? Fíjate en los colores.','Uno se queda quieto en la placa mientras el otro pasa. Después se turnan.','Kipu puede llegar a la placa amarilla sin ayuda. Empiecen por ahí.'],
 pal:['K','mv','sa','re'],v:[{m:'1K 1 1p 1 1M 1b 1k/. 1f . . . 1t ./1S 1 1b 1m 1 1q 1s'}],
 sol:TODO,bot:[['ir',2,0,'abre',1,0,'ir',5,0,'coge',0,0,'ir',6,0],['ir',2,2,'coge',0,0,'abre',0,0,'ir',5,2,'pasa',4.8,0,'ir',6,2]]},
{id:'c4',w:0,modo:'tecla',th:'paramo',n:'Hombros',
 g:'El muro es demasiado alto para uno solo. Un robot puede subirse en la cabeza del otro.',
 p:['¿Hasta dónde llega el salto más fuerte? ¿Y si empieza desde más arriba?','Uno se queda quieto junto al muro. El otro salta a su cabeza y desde ahí salta otra vez.','Arriba hay una placa: el que sube le abre la reja al que se quedó abajo.'],
 pal:['K','mv','sa','re'],v:[{m:'5t 5 5b 5p 5s/1f 1 1 . ./1K 1 1 5 ./1S 1 1 1m 1k/. 1t 1b . .'}],
 sol:TODO,bot:[['ir',2,2,'ir',2,1,'abre',0,0,'ir',2,4,'coge',0,0,'ir',2,3,'ir',4,3],['ir',1,3,'ir',1,1,'espera',90,0,'salta',2,1,'salta',2,0,'coge',0,0,'ir',3,0,'pasa',3.7,0,'ir',4,0]]},
{id:'n1',w:1,modo:'auto',th:'selva',n:'Ahora van solos',vacio:1,
 g:'Aquí no hay teclas. Pulsa ▶ y los dos programas corren a la vez, una acción por turno.',
 p:['Cuenta las casillas de tu robot, una por una.','La placa amarilla pone el puente de Kipu. La celeste, el de Sisa.','Mira la línea de tiempo: ¿en qué turno llega cada uno al puente?'],
 pal:['G','av','gi','gd','re'],traba:1,d:[1,1],v:[{m:'1S 1 1p . . . 1s/. . 1 . . . 1H/. 1t 1b 1 1 1 1/1f . . . 1t . ./1K 1b 1 1h 1h 1q 1k',lim:20}],
 sol:[[G(av(1),re(),av(5))],[G(av(2),gd(),av(2),re(),gi(),av(4),gi(),av(2))]]},
{id:'n2',w:1,modo:'auto',th:'selva',n:'¡Listo!',vacio:1,
 g:'Un capibara le cierra el paso a Sisa y cada vez tarda distinto en irse. Kipu necesita que ella le avise.',
 p:['¿Cómo sabe Kipu que el puente ya está puesto?','Sisa puede «enviar» un mensaje cuando pisa la placa. Kipu empieza con «al recibir».','Si Sisa se va de la placa, el puente desaparece. Kipu también debe avisar cuando ya cruzó.'],
 pal:['G','V','av','gi','gd','re','en','es'],d:[1,1],v:[2,6,10].map((c,i)=>({m:'1S 1 1y 1 1p 1 1s/. 1t . . 1f . ./1K 1 1b 1h 1h 1 1k',cap:c,lim:[13,17,21][i]})),
 sol:[[G(av(2),re()),V('listo',av(4),en('ya crucé'))],[G(av(4),en('listo')),V('ya crucé',av(2))]]},
{id:'n3',w:1,modo:'auto',th:'selva',n:'Hasta la orilla',vacio:1,
 g:'El río cambia de ancho en cada versión. No sirve contar casillas: repitan hasta que pase algo.',
 p:['¿Qué le puede avisar a Sisa que ya llegó a la placa?','«Repetir hasta que» pregunta antes de cada paso. Pon un solo «avanzar» adentro.','Ejemplo en otro lugar: repetir hasta que hay pared → avanzar. Así se llega a un muro sin contar.'],
 pal:['G','V','av','gi','gd','en','es','H'],d:[1,1],v:[
  {m:'1S 1 1 1p 1 1 1s ./. 1t . 1f . . . ./1K 1 1 1h 1h 1 1k .',lim:16},
  {m:'1S 1 1 1 1 1p 1 1s/. 1t . . . 1f . ./1K 1 1h 1h 1h 1 1 1k',lim:18},
  {m:'1S 1p 1 1 1s . . ./. 1f . 1t . . . ./1K 1 1 1 1 1h 1 1k',lim:18}],
 sol:[[G(HQ('piso',1,av(1))),V('listo',HQ('base',0,av(1)),en('ya crucé'))],[G(HQ('placa',0,av(1)),en('listo')),V('ya crucé',HQ('base',0,av(1)))]]}];
const RUTA=[['Carchi','eventos y números',0],['Imbabura','esperar y mensajes',0],['Pichincha','repetir',0],['Cotopaxi','sensores y «si»',0],['Tungurahua','y, o, no',0],
 ['Napo','repetir hasta que',1],['Chimborazo','repetir dentro de repetir',1],['Azuay','variables',1],['Guayas','funciones',1],['Manabí','listas',1],['Galápagos','proyecto final',1]];
