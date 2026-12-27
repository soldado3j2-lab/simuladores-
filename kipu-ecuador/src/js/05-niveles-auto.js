"use strict";
// Niveles del mundo automático, de Sucumbíos a Galápagos. Aquí el terreno se arma con caminos, no a mano: cada versión cambia los largos.
// Casillas nuevas: d letrero con un número (v.num, en orden de lectura) · T Y teclados (A, B): abren con v.clave · V hueco donde se pone una pieza
// P carga para llevar · X plataforma donde uno deja y el otro toma · Z destino. cabe: cada destino recibe una sola carga
// max: bloques que tiene cada personaje en total. todo: hay que completar todas las piezas, huecos y cargas. mar: lo vacío es agua.
// vars: variables del nivel · at: números con nombre que ofrece · oper: cuentas que ofrece · cond: preguntas que ofrece · fun: nombres de funciones · par: la función recibe n
PROVS[PROVS.length-1].aprende=1;
PROVS.push({id:'pastaza',w:1,n:'Pastaza, las copas de la selva',con:'repetir dentro de repetir',col:'#4f7a26',aprende:1},
 {id:'morona',w:1,n:'Morona Santiago, la Cueva de los Tayos',con:'variables y cuentas',col:'#6f55b5',aprende:1},
 {id:'eloro',w:1,n:'El Oro, el puerto del banano',con:'funciones',col:'#2f6fb0',aprende:1},
 {id:'manabi',w:1,n:'Manabí, Montecristi y las ballenas',con:'listas',col:'#c07a1e',aprende:1},
 {id:'galapagos',w:1,n:'Galápagos, el gran rescate',con:'todo junto: el proyecto final',col:'#2d8a6b',aprende:1});
const PV=(v,n)=>({t:'va',v,n}),SU=(v,n)=>({t:'su',v,n}),EX=(m,n)=>({t:'ex',m,n}),EL=m=>({t:'el',m}),TC=n=>({t:'tc',n}),PO=()=>({t:'po'}),TO=()=>({t:'to'}),DE=()=>({t:'de'}),
 FU=(f,...b)=>({t:'F',f,b}),FN=(f,n)=>({t:'fn',f,...(n!==undefined&&{n})}),AG=n=>({t:'ag',n}),VL=()=>({t:'vl'}),PC=(...b)=>({t:'P',b}),SA=(s,no,...b)=>({t:'I',c:{s,no},b}),SE=(c,b,e)=>({t:'E',c,b,e}),CM=(a,q,b,no=0)=>({s:'cmp',no,a,q,b}),HC=(c,...b)=>({t:'H',c,b}),op=(a,o,b)=>({a,op:o,b});
// Terreno: junta caminos. Cada uno es [x,z,dirección,'casillas'] («1*4» = cuatro iguales, «.» no toca) o una lista de [x,z,casilla]. Donde se cruzan gana la casilla con objeto
const PASOS4={u:[0,-1],r:[1,0],d:[0,1],l:[-1,0]};
function terreno(...S){const G={};let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;const pon=(x,z,t)=>{if(t==='.')return;const k=x+','+z;if(!G[k]||t.length>1)G[k]=t;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)};
 for(const s of S)if(Array.isArray(s[0]))for(const q of s)pon(...q);else{let[x,z,d,t]=s;const[dx,dz]=PASOS4[d];for(const q of t.split(' ')){const[c,n]=q.split('*');for(let i=0;i<(n===undefined?1:+n);i++){pon(x,z,c);x+=dx;z+=dz}}}
 const o=[];for(let z=z0;z<=z1;z++){const f=[];for(let x=x0;x<=x1;x++)f.push(G[x+','+z]||'.');o.push(f.join(' '))}return o.join('/')}
// Dibuja el camino que recorre un programa: hueco donde pone, pieza donde recoge. marcas: {paso: letra}; el último paso es la base
function trazado(l,x,z,d,ini,fin,marcas={},h=1){const o=[[x,z,h+ini]],D=[[0,-1],[1,0],[0,1],[-1,0]];let p=0;const an=j=>{x+=D[d][0];z+=D[d][1];h+=j;o.push([x,z,h+(marcas[++p]||'')])};
 (function va(l){for(const n of l){if(n.t==='R')for(let i=0;i<n.n;i++)va(n.b);else if(n.t==='av')for(let i=0;i<n.n;i++)an(0);else if(n.t==='sj')an(1);else if(n.t==='gi')d=(d+3)%4;else if(n.t==='gd')d=(d+1)%4;else if(n.t==='po')o[o.length-1][2]=h+'V';else if(n.t==='re')o[o.length-1][2]=h+'b'}})(l);o[o.length-1][2]=h+fin;return o}
// Camino que dobla siempre para el mismo lado (g: 1 derecha, -1 izquierda). Con muro, hay un árbol después de cada esquina. todos: lo que hay en cada casilla sin marca
function vueltas(x,z,d,g,largos,ini,fin,marcas={},muro=true,todos=''){const o=[[x,z,'1'+ini]],D=[[0,-1],[1,0],[0,1],[-1,0]];let p=0;largos.forEach((n,i)=>{for(let j=0;j<n;j++){x+=D[d][0];z+=D[d][1];o.push([x,z,'1'+(marcas[++p]||todos)])}if(i<largos.length-1){if(muro)o.unshift([x+D[d][0],z+D[d][1],'1t']);d=(d+4+g)%4}});o[o.length-1][2]='1'+fin;return o}
const sj=()=>({t:'sj'}),AV1=()=>av(1);
const REC=()=>[av(1),re()],PON=()=>[av(1),PO()];
// ---------- Sucumbíos
const SIGUE=(giro,s='pared',no=0)=>({t:'E',c:{s,no},b:[giro],e:[av(1)]});
const N4=(a,b,w,c,k)=>terreno([0,0,'r',`1K 1*${a} 1t`],[a,0,'d',`. 1*${b} 1p 1*2 1H 1k`],[0,2,'d',`1S 1 1h*${w} 1*${c} 1t`],[0,1+2+w+c,'r',`. 1*${k} 1q 1 1s`]);
// ---------- Pastaza
const H1=[[Re(3,Re(4,...PON()),gd()),av(2)],[av(2),Re(3,Re(3,...REC()),gi()),av(1)]],
 H2=[[av(2),Re(2,Re(3,...PON()),gd(),av(2),gd(),Re(3,...PON()),gi(),av(2),gi())],[Re(3,Re(2,...REC()),gi(),av(1),gd()),av(1)]],
 H5=[[Re(4,Re(2,...PON()),sj()),av(4)],[av(2),Re(3,Re(3,Re(2,...REC()),gi(),av(1),gd()),gi()),av(1)]],
 L1=[[Re(3,Re(3,...PON()),gd(),Re(2,...PON()),gi()),av(2)],[av(2),Re(2,Re(4,...REC()),gi(),Re(2,...REC()),gi()),av(1)]];
// ---------- El Oro
const GRADA=g=>g?[av(1),re(),gd(),av(1),re(),gi()]:[av(1),re(),gi(),av(1),re(),gd()],
 LADO=(g)=>[Re(2,...REC()),g()],
 TRAER=[av('n'),TO(),gd(),gd(),av('n'),DE(),gi()],
 CUAD=(n,g)=>Re(4,Re(n,...REC()),g());
// Brazos: puntos cada 2 casillas con un letrero y un brazo de ese largo (z: -1 hacia el fondo, 1 hacia el frente)
const BRAZOS=(x,z,s,L,pt,ob)=>L.flatMap((n,i)=>[[x+i*2,z,'1'+pt],...Array.from({length:n},(_,j)=>[x+i*2,z+s*(j+1),j===n-1?'1'+ob:'1'])]);
// ---------- Manabí: un camino escrito con números: 1 avanzar, 2 girar a la izquierda, 3 girar a la derecha
function ruta(l,x,z,d,ini,fin,marcas){return trazado(l.map(n=>n===1?av(1):n===2?gi():gd()),x,z,d,ini,fin,marcas)}
const LEE=n=>`1d*${n}`,INTERPRETA=()=>PC(SE(CM('elemento','=',1),[av(1)],[SE(CM('elemento','=',2),[gi()],[gd()])]));
const TRAE=[av('n'),TO(),gd(),gd(),av('n'),DE(),gd(),gd()];
const DOS=(id,pr,th,n,g,p,o)=>NIVELES.push({id,pr,modo:'auto',th,n,d:[1,1],g,p,...o});

DOS('n4','sucumbios','selva','La curva del río','El río dobla y nunca mide lo mismo. Donde hay un árbol adelante, el camino gira.',
 ['¿Qué ve el personaje cuando llega a la curva?','Un tramo termina cuando hay pared adelante; el otro, cuando está en la placa. Son dos preguntas distintas.','La placa de Kipu pone el puente de Sisa, y la de Sisa, el de Kipu. ¿Quién avisa a quién?'],
 {pal:['G','V','av','gi','gd','en','H'],traba:1,d:[1,2],v:[[6,2,1,1,1],[7,1,2,1,2],[6,4,1,3,1]].map(q=>({m:N4(...q)})),
 sol:[[G(HQ('pared',0,av(1)),gd(),HQ('placa',0,av(1)),en('listo')),V('ya crucé',HQ('base',0,av(1)))],[V('listo',HQ('pared',0,av(1)),gi(),HQ('placa',0,av(1)),en('ya crucé'),HQ('base',0,av(1)))]]});
DOS('n5','sucumbios','selva','Gran reto: la selva sin mapa','Nadie sabe cuántas curvas hay. Kipu siempre dobla a la derecha y Sisa, a la izquierda.',
 ['No se puede escribir una curva por cada curva. ¿Qué hace el personaje en cada paso: girar o avanzar? ¿De qué depende?','Una pregunta puede ir dentro de «repetir hasta que».','Ejemplo de otra cosa: repetir hasta llegar a casa → si el semáforo está en rojo, esperar; si no, caminar.'],
 {et:'Reto',pal:['G','V','av','gi','gd','en','H','E'],traba:1,v:[[[5,4,3],[4,3,2,2]],[[4,5,3,2],[5,3]],[[3,4],[5,4,3,2]]].map(([a,b])=>({m:terreno(vueltas(0,0,1,1,a,'K','k',{1:'h',[a[0]+1]:'q'}),vueltas(8,6,1,-1,b,'S','s',{5:'p',6:'M'}))})),
 sol:[[V('listo',HQ('placa',0,SIGUE(gd())),en('ya crucé'),HQ('base',0,SIGUE(gd())))],[G(HQ('placa',0,SIGUE(gi())),en('listo')),V('ya crucé',HQ('base',0,SIGUE(gi())))]]});
DOS('o1','sucumbios','selva','Desafío: huellas en el Podocarpus','Zamora Chinchipe. Sin árboles que avisen: donde se acaba el piso, el camino dobla. Recojan todos los soles del camino.',
 ['¿Qué pregunta avisa que el camino dobla?','En cada paso hay dos decisiones: una para moverse y otra para recoger.','Kipu dobla a la derecha y Sisa, a la izquierda. ¿Quién necesita a quién?'],
 {en:'zamora',et:'Desafío',pal:['G','V','av','gi','gd','re','en','H','I','E'],cond:['piso','pieza','base'],todo:1,traba:1,max:9,
 v:[[[5,4,3],{2:'b',6:'b',7:'p',10:'b'},[4,3,2],{1:'h',3:'b',5:'b'}],[[4,5,3,2],{1:'b',4:'b',8:'p',11:'b'},[5,3],{1:'h',2:'b',6:'b'}],[[3,4],{3:'b',5:'p',6:'b'},[5,4,3,2],{1:'h',5:'b',7:'b',10:'b'}]].map(([a,m,b,q])=>({m:terreno(vueltas(0,0,1,1,a,'K','k',m,false),vueltas(8,6,1,-1,b,'S','s',q,false))})),
 sol:[[G(HQ('base',0,SIGUE(gd(),'piso',1),SA('pieza',0,re())),en('listo'))],[V('listo',HQ('base',0,SIGUE(gi(),'piso',1),SA('pieza',0,re())))]]});

DOS('h1','pastaza','copas','La pasarela entre las copas','A la pasarela le faltan tablas. Kipu pone una en cada hueco y Sisa recoge los soles. Hay pocos bloques.',
 ['¿Qué se repite en cada casilla? ¿Y qué se repite en cada lado?','Un «repetir» puede ir dentro de otro: el de adentro hace un lado y el de afuera, todos los lados.','Ejemplo de otra cosa: repetir 5 días → repetir 3 veces → comer. ¿Cuántas comidas son?'],
 {pal:['G','V','av','gi','gd','po','re','en','R'],palR:[['G','V','av','gi','gd','po','en','R'],['G','V','av','gi','gd','re','en','R']],todo:1,traba:1,max:9,v:[{m:terreno(trazado(H1[0],0,0,1,'K','k',{13:'p'}),trazado(H1[1],7,4,1,'S','s',{1:'m'}))}],
 sol:[[G(...H1[0],en('listo'))],[V('listo',...H1[1])]]});
DOS('h2','pastaza','copas','Zigzag entre los árboles','La pasarela rodea los troncos en zigzag. Esta vez empieza Sisa, y su placa abre la reja de Kipu.',
 ['Sigue el zigzag con el dedo. ¿Desde dónde vuelve a ser igual?','Una vuelta completa del zigzag tiene dos tramos: uno de ida y uno de regreso.','Dentro del «repetir» de afuera caben dos «repetir», uno por tramo.'],
 {palR:[['G','V','av','gi','gd','po','en','R'],['G','V','av','gi','gd','re','en','R']],todo:1,traba:1,max:15,v:[{m:terreno(trazado(H2[0],0,0,1,'K','k',{1:'m'}),trazado(H2[1],7,8,1,'S','s',{3:'p'}))}],
 sol:[[V('listo',...H2[0])],[G(...H2[1],en('listo'))]]});
DOS('h3','pastaza','copas','Tramos sin medir','Los lados cambian de largo en cada versión, pero siempre son tres. Al final de cada lado hay un árbol.',
 ['El de afuera sabe cuántas veces. El de adentro no: ¿qué pregunta le sirve?','Adentro va «repetir hasta que»; afuera, «repetir».','Después del tercer lado todavía falta un pedacito hasta la base.'],
 {palR:[['G','V','av','gi','gd','po','en','R','H'],['G','V','av','gi','gd','re','en','R','H']],cond:['pared','base'],todo:1,traba:1,max:11,
 v:[[4,5,2,3],[3,6,3,2],[5,4,2,4]].map(([a,b,c,d])=>({m:terreno(vueltas(0,0,1,1,[a,b,a,2],'K','k',{[a*2+b+1]:'p'},true,'V'),vueltas(8,6,1,-1,[2,d,c,1],'S','s',{1:'h'},true,'b'))})),
 sol:[[G(Re(3,HQ('pared',0,av(1),PO()),gd()),av(2),en('listo'))],[V('listo',Re(3,HQ('pared',0,av(1),re()),gi()),av(1))]]});
DOS('h4','pastaza','copas','Un mirador a la vez','Aquí las placas no se quedan pisadas: el puente dura mientras Kipu está encima. Hay tres miradores iguales.',
 ['¿Qué hacen los dos en un solo mirador? Resuelvan primero esa.','Kipu avisa una vez por mirador. ¿Dónde va «enviar»: adentro o afuera del «repetir»?','Si Kipu se va muy rápido, el puente desaparece. Cuenten los turnos de Sisa.'],
 {palR:[['G','V','av','po','en','es','R'],['G','V','av','re','en','es','R']],todo:1,max:10,v:[{m:terreno([0,0,'r','1K 1V 1V 1p 1V 1V 1p 1V 1V 1p 1 1k'],[0,2,'r','1S 1h 1b 1b 1h 1b 1b 1h 1b 1b 1s'])}],msg:['listo','fin'],
 sol:[[G(Re(3,Re(2,...PON()),av(1),en('listo'),es(3)),av(2),en('fin'))],[V('listo',av(1),Re(2,...REC())),V('fin',av(1))]]});
DOS('h5','pastaza','copas','Gran reto: la copa del ceibo gigante','Kipu pone tablas hasta lo más alto, con gradas. Desde arriba le abre a Sisa, y ella le pone el último puente.',
 ['Miren la forma del camino de Sisa: hay un grupo que se repite, y dentro de él hay otro.','Puede haber un «repetir» dentro de otro que ya está dentro de otro.','«Saltar» sube una grada y avanza una casilla.'],
 {et:'Reto',palR:[['G','V','av','sj','po','en','R'],['G','V','av','gi','gd','re','en','R']],todo:1,traba:1,max:15,v:[{m:terreno(trazado(H5[0],0,0,1,'K','k',{13:'p',15:'H'}),trazado(H5[1],2,11,1,'S','s',{1:'m',5:'q'}))}],msg:['listo','ya crucé'],
 sol:[[G(...H5[0].slice(0,1),av(1),en('listo')),V('ya crucé',av(3))],[V('listo',...H5[1],en('ya crucé'))]]});
DOS('l1','pastaza','riel','Desafío: el tren de El Tambo','Cañar. El tren necesita sus rieles y cada lado del zigzag tiene su propio largo. Con tan pocos bloques, solo sirve repetir bien.',
 ['Un grupo puede tener dos partes que se repiten distinto número de veces.','Escriban primero el grupo sin el «repetir» de afuera y prueben si termina mirando hacia donde debe.','¿Dónde empieza Sisa y qué la detiene?'],
 {en:'canar',et:'Desafío',palR:[['G','V','av','gi','gd','po','en','R'],['G','V','av','gi','gd','re','en','R']],todo:1,traba:1,max:13,v:[{m:terreno(trazado(L1[0],0,0,1,'K','k',{16:'p'}),trazado(L1[1],8,3,1,'S','s',{1:'m'}))}],
 sol:[[G(...L1[0],en('listo'))],[V('listo',...L1[1])]]});

const MSN=['número','puerta','listo'];
DOS('a1','morona','tayos','El número de la cueva','En el letrero hay un número y más adelante lo pide un teclado. El número cambia en cada versión.',
 ['Cuando el personaje llega al teclado, ya no está sobre el letrero. ¿Dónde guarda el número?','Una variable es una caja con nombre: primero se guarda y después se usa.','Ejemplo de otra cosa: poner [edad] en 15. Más tarde, cada vez que digas «edad», vale 15.'],
 {pal:['G','V','av','tc','en','va'],vars:['caja'],at:['caja','letrero'],v:[[7,3],[4,9],[12,5]].map(q=>({num:q,clave:[[q[0]],[q[1]]],m:terreno([0,0,'r','1K 1 1d 1 1 1T 1 1M 1 1k'],[0,2,'r','1S 1 1m 1d 1 1 1Y 1 1s'])})),
 sol:[[G(av(2),PV('caja','letrero'),av(3),TC('caja'),en('listo')),V('ya crucé',av(4))],[V('listo',av(3),PV('caja','letrero'),av(3),TC('caja'),en('ya crucé'),av(2))]]});
DOS('a2','morona','tayos','Un número por radio','Cada uno ve el número que necesita el otro. Empieza Sisa.',
 ['¿Quién ve el número y quién tiene el teclado?','«Enviar con número» lleva el número en el mensaje. Quien lo recibe lo encuentra en «dato recibido».','Son dos envíos: uno de Sisa a Kipu y otro de Kipu a Sisa.'],
 {pal:['G','V','av','tc','en','ex'],msg:MSN,at:['letrero','dato'],v:[[8,3],[5,11],[14,6]].map(([s,k])=>({num:[k,s],clave:[[s],[k]],m:terreno([0,0,'r','1K 1 1T 1 1d 1 1M 1 1k'],[0,2,'r','1S 1 1d 1 1m 1 1Y 1 1s'])})),
 sol:[[V('número',av(2),TC('dato'),av(2),EX('número','letrero')),V('puerta',av(4))],[G(av(2),EX('número','letrero')),V('número',av(4),TC('dato'),en('puerta'),av(2))]]});
DOS('a3','morona','tayos','Sumar los tayos','Los tayos son aves de cueva. Kipu suma los que dicen los cuatro letreros. Sisa cuenta cuántos pasos da desde el teclado hasta la placa.',
 ['Para sumar sobre la marcha, la variable empieza en 0 y crece en cada paso.','«Sumar a total» no borra lo que había: le agrega.','Contar es sumar 1 cada vez. ¿Dónde va ese bloque?'],
 {pal:['G','V','av','tc','en','ex','va','su','R','H'],msg:MSN,vars:['total','cuenta'],at:['total','cuenta','letrero','dato'],cond:['placa','base'],
 v:[[[3,5,2,4],3],[[6,1,7,2],5],[[2,9,4,8],2]].map(([a,n])=>({num:a,clave:[[a.reduce((x,y)=>x+y)],[n+2]],m:terreno([0,0,'r',`1K ${LEE(4)} 1 1Y 1M 1 1k`],[0,2,'r',`1S 1 1T 1m 1*${n} 1p 1 1s`])})),
 sol:[[G(Re(4,av(1),SU('total','letrero')),EX('número','total')),V('número',av(2),TC('dato'),av(3))],[V('número',av(2),TC('dato'),HQ('placa',0,av(1),SU('cuenta',1)),EX('número','cuenta'),av(2))]]});
DOS('a4','morona','tayos','El pedido de guayusa','Primer letrero: cuántas canastas hay. Segundo: cuántos atados de guayusa trae cada una. Sisa sabe cuántos se vendieron.',
 ['¿Qué cuenta da el total: sumar, restar o multiplicar?','El primer teclado pide el total. El segundo, los que quedan después de vender.','Para restar hacen falta los dos números: uno está guardado y el otro llega por mensaje.'],
 {pal:['G','V','av','tc','en','ex','va'],msg:MSN,vars:['caja','total'],at:['caja','total','letrero','dato'],oper:1,v:[[3,4,5],[2,9,7],[5,6,12]].map(([c,s,w])=>({num:[c,s,w],clave:[[c*s],[c*s-w]],m:terreno([0,0,'r','1K 1 1d 1 1d 1 1Y 1M 1 1k'],[0,2,'r','1S 1 1T 1m 1 1d 1 1s'])})),
 sol:[[G(av(2),PV('caja','letrero'),av(2),PV('total',op('caja','*','letrero')),EX('número','total')),V('número',av(2),TC(op('total','-','dato')),av(3))],[V('número',av(2),TC('dato'),av(3),EX('número','letrero'),av(2))]]});
DOS('a5','morona','tayos','Gran reto: la balanza de la cueva','Kipu carga hasta que el total pase de 20. Sisa debe pararse en la placa que está a tantos pasos como letreros leyó Kipu.',
 ['Kipu lleva dos variables a la vez: una suma los números y la otra cuenta los letreros.','«Repetir hasta que total sea mayor que 20».','La placa solo sirve mientras Sisa está encima. ¿Cómo sabe ella cuándo irse?'],
 {et:'Reto',pal:['G','V','av','en','ex','va','su','H'],msg:MSN,vars:['total','cuenta'],at:['total','cuenta','letrero','dato'],cond:['base','cmp'],
 v:[[9,7,8,3,6,5],[4,5,3,6,7,9],[12,8,5,9,3,4]].map(a=>{let t=0,n=0;while(t<=20)t+=a[n++];return{num:a,m:terreno([0,0,'r',`1K ${LEE(6)} 1 1m 1 1k`],[0,2,'r',`1S 1*${n-1} 1p 1*${8-n} 1s`])}}),
 sol:[[G(HC(CM('total','>',20),av(1),SU('total','letrero'),SU('cuenta',1)),EX('número','cuenta')),V('puerta',HQ('base',0,av(1)),en('listo'))],[V('número',av('dato'),en('puerta')),V('listo',HQ('base',0,av(1)))]]});
DOS('w1','morona','cuenca','Desafío: cuentas cruzadas','Azuay. El teclado de Kipu pide la suma de los dos totales; el de Sisa, la diferencia: el de Kipu menos el de ella.',
 ['Cada uno suma sus propios letreros. ¿Cuántos números hay que enviar en total?','Si Kipu manda su total primero, ¿qué tiene Sisa para restar?','Sisa contesta con su total antes de teclear.'],
 {en:'azuay',et:'Desafío',pal:['G','V','av','tc','en','ex','va','su','R'],msg:MSN,vars:['total'],at:['total','letrero','dato'],oper:1,max:12,
 v:[[[6,4,7,5,3],[2,1,4,3,2]],[[9,8,2,6,5],[4,3,5,1,6]],[[3,10,4,8,7],[5,2,2,6,1]]].map(([a,b])=>{const s=l=>l.reduce((x,y)=>x+y);return{num:[...a,...b],clave:[[s(a)-s(b)],[s(a)+s(b)]],m:terreno([0,0,'r',`1K ${LEE(5)} 1Y 1M 1 1k`],[0,2,'r',`1S ${LEE(5)} 1T 1m 1 1s`])}}),
 sol:[[G(Re(5,av(1),SU('total','letrero')),EX('número','total')),V('número',av(1),TC(op('total','+','dato')),av(3))],[G(Re(5,av(1),SU('total','letrero'))),V('número',EX('número','total'),av(1),TC(op('dato','-','total')),av(3))]]});

{const cam=(g,a,b)=>[...GRADA(g),av(a),...GRADA(g),av(b),...GRADA(g),av(2)];
DOS('g1','eloro','puerto','Las gradas del malecón','La misma grada aparece tres veces, pero los tramos entre una y otra no miden lo mismo.',
 ['¿Qué pedazo del camino es idéntico las tres veces?','Con «definir» le pones nombre a ese pedazo. Después lo llamas las veces que quieras.','Ejemplo de otra cosa: definir «saludar» → levantar la mano, decir hola. Y luego: saludar, caminar 4, saludar.'],
 {pal:['G','V','F','av','gi','gd','re','en','fn'],fun:['bajar','subir'],todo:1,traba:1,max:15,v:[{m:terreno(trazado(cam(1,2,1),0,0,1,'K','k',{10:'p'}),trazado([av(2),...cam(0,1,3)],2,8,1,'S','s',{1:'m'}))}],
 sol:[[G(FN('bajar'),av(2),FN('bajar'),av(1),FN('bajar'),av(2),en('listo')),FU('bajar',...GRADA(1))],[V('listo',av(2),FN('subir'),av(1),FN('subir'),av(3),FN('subir'),av(2)),FU('subir',...GRADA(0))]]})}
{const hub=(x,z,a,q,pre)=>[...pre,[x,z,'1Z'],...[[-1,0],[0,-1],[1,0]].flatMap(([dx,dz],i)=>Array.from({length:a[i]},(_,j)=>[x+dx*(j+1),z+dz*(j+1),j===a[i]-1?'1P':'1']))];
DOS('g2','eloro','puerto','El banano sale al mundo','Tres cajas de banano, tres distancias, un solo barco. La función recibe un número: cuánto hay que avanzar.',
 ['Traer una caja es siempre igual: ir, tomar, dar la vuelta, volver y dejar. ¿Qué es lo único que cambia?','Lo que cambia va en la n. Al llamar a la función le dices cuánto vale.','Hagan que la función termine mirando hacia el siguiente brazo.'],
 {pal:['G','V','F','av','gi','gd','to','de','en','fn'],fun:['traer'],par:1,at:['n'],todo:1,traba:1,max:16,v:[{m:terreno(hub(4,3,[2,3,1],0,[[4,4,'1p'],[4,5,'1k'],[4,6,'1K']]),hub(11,3,[3,1,2],0,[[11,4,'1'],[11,5,'1s'],[11,6,'1m'],[11,7,'1S']]))}],d:[0,0],
 sol:[[G(av(3),gi(),FN('traer',2),FN('traer',3),FN('traer',1),av(2),en('listo')),FU('traer',...TRAER)],[V('listo',av(4),gi(),FN('traer',3),FN('traer',1),FN('traer',2),av(2)),FU('traer',...TRAER)]]})}
DOS('g3','eloro','puerto','Del camión al barco','Kipu junta las cajas en la plataforma y Sisa las reparte: en cada barco cabe una.',
 ['Cada uno necesita su propia función, y las dos reciben un número.','Sisa no puede entrar a la plataforma mientras Kipu esté encima.','Kipu termina, se va y recién ahí avisa.'],
 {pal:['G','V','F','av','gi','gd','to','de','en','fn'],fun:['traer','llevar'],par:1,at:['n'],todo:1,cabe:1,mar:1,max:20,d:[0,3],v:[{m:terreno([5,3,'l','1X 1 1P 1 1P'],[5,2,'u','1 1 1P'],[5,4,'d','1 1k 1K'],[6,3,'r','1 1Z 1 1Z 1Z 1s 1S'])}],
 sol:[[G(av(3),gi(),FN('traer',2),FN('traer',4),gd(),FN('traer',3),gd(),gd(),av(2),en('listo')),FU('traer',...TRAE)],[V('listo',av(7),FN('llevar',2),FN('llevar',4),FN('llevar',5),gd(),gd(),av(6)),FU('llevar',TO(),gd(),gd(),av('n'),DE(),gd(),gd(),av('n'))]]});
DOS('g4','eloro','puerto','Muelles de distinto largo','En cada letrero está el largo del muelle de al lado. Cambia en cada versión, así que nadie lo puede contar antes.',
 ['Al salir del letrero ya no se ve su número. ¿Quién lo recuerda?','La n guarda el número mientras dura la función, para ir y también para volver.','A la función le pueden dar el número del letrero en lugar de un número escrito.'],
 {pal:['G','V','F','av','gi','gd','re','po','en','R','fn'],palR:[['G','V','F','av','gi','gd','re','en','R','fn'],['G','V','F','av','gi','gd','po','en','R','fn']],fun:['muelle'],par:1,at:['n','letrero'],todo:1,traba:1,mar:1,max:14,
 v:[[[2,3,1],[1,3,2]],[[3,1,2],[2,2,3]],[[1,2,3],[3,1,1]]].map(([a,b])=>({num:[...a,...b],m:terreno([0,4,'r','1K 1*7 1p 1k'],BRAZOS(2,4,-1,a,'d','b'),[0,6,'r','1S 1m 1*6 1 1s'],BRAZOS(2,6,1,b,'d','V'))})),
 sol:[[G(Re(3,av(2),FN('muelle','letrero')),av(3),en('listo')),FU('muelle',gi(),av('n'),re(),gd(),gd(),av('n'),gi())],[V('listo',Re(3,av(2),FN('muelle','letrero')),av(3)),FU('muelle',gd(),av('n'),PO(),gd(),gd(),av('n'),gd())]]});
DOS('g5','eloro','puerto','Gran reto: el puerto no para','Ahora trabajan al mismo tiempo. Kipu trae una caja, la deja en la plataforma, se aparta y avisa; Sisa la lleva al siguiente barco vacío.',
 ['Kipu descansa a un paso de la plataforma: de ida avanza n, y de regreso uno más.','Los barcos están a 1, 2 y 3 pasos de donde descansa Sisa. ¿Qué variable le dice cuál toca?','Cada aviso de Kipu vuelve a correr el programa de Sisa. Ella cuenta los avisos.'],
 {et:'Reto',pal:['G','V','F','av','gi','gd','to','de','en','su','fn'],fun:['traer','llevar'],par:1,vars:['cuenta'],at:['n','cuenta'],oper:1,todo:1,cabe:1,mar:1,max:18,msg:['listo','fin'],d:[3,3],v:[{m:terreno([7,1,'l','1X 1K 1P 1 1P 1 1P 1k'],[8,1,'r','1S 1Z 1Z 1Z 1s'])}],
 sol:[[G(FN('traer',1),FN('traer',3),FN('traer',5),en('fin'),av(6)),FU('traer',av('n'),TO(),gd(),gd(),av(op('n','+',1)),DE(),en('listo'),gd(),gd(),av(1))],[V('listo',SU('cuenta',1),FN('llevar','cuenta')),V('fin',gd(),gd(),av(4)),FU('llevar',av(1),TO(),gd(),gd(),av(op('n','+',1)),DE(),gd(),gd(),av('n'))]]});
{const K0=[av(1),CUAD(2,gd),av(4),CUAD(3,gd),av(4)],S0=[av(2),CUAD(3,gi),av(4),CUAD(2,gi),av(3)];
DOS('y1','eloro','puerto','Desafío: las piscinas de sal','Santa Elena. Piscinas cuadradas de distinto tamaño. Con tan pocos bloques, una función tendrá que usar a otra.',
 ['Un cuadrado son cuatro lados. Un lado son varias casillas. ¿Cuántas funciones ves?','Una función puede llamar a otra y pasarle su misma n.','Los dos cuadrados se hacen con la misma función y otro número.'],
 {en:'santaelena',et:'Desafío',pal:['G','V','F','av','gi','gd','re','en','R','fn'],fun:['cuadro','lado'],par:1,at:['n'],todo:1,traba:1,mar:1,max:16,v:[{m:terreno(trazado(K0,0,0,1,'K','k',{12:'p'}),trazado(S0,0,8,1,'S','s',{1:'m'}))}],
 sol:[[G(av(1),FN('cuadro',2),av(4),FN('cuadro',3),av(4),en('listo')),FU('cuadro',Re(4,FN('lado','n'))),FU('lado',Re('n',...REC()),gd())],[V('listo',av(2),FN('cuadro',3),av(4),FN('cuadro',2),av(3)),FU('cuadro',Re(4,FN('lado','n'))),FU('lado',Re('n',...REC()),gi())]]})}

const ML=['lista','número','puerta'];
DOS('m1','manabi','playa','El tejido de Montecristi','Kipu ve el orden de los colores y Sisa lo teje en el telar. Cada color tiene su número.',
 ['Una variable guarda un solo número. Aquí hay cuatro, y el orden importa.','Una lista guarda varios en fila: cada «agregar» pone uno al final.','«Por cada elemento» repite lo de adentro una vez por cada cosa de la lista.'],
 {pal:['G','V','av','tc','en','el','ag','R','P'],msg:ML,at:['letrero','elemento'],color:1,traba:1,v:[[2,1,3,1],[3,3,1,2],[1,2,2,3]].map(a=>({num:a,clave:[a],m:terreno([0,0,'r',`1K ${LEE(4)} 1 1m 1 1k`],[0,2,'r','1S 1 1T 1m 1 1s'])})),
 sol:[[G(Re(4,av(1),AG('letrero')),EL('lista')),V('puerta',av(4))],[V('lista',av(2),PC(TC('elemento')),en('puerta'),av(3))]]});
DOS('m2','manabi','playa','Ruta de ballenas','Sisa ve en los letreros cuántos pasos hay de una ballena a la siguiente. Kipu las visita todas.',
 ['¿Qué hace Kipu con cada número de la lista?','«Elemento» vale el primer número, después el segundo, y así.','Dentro de «por cada elemento» van las dos acciones que se repiten en cada ballena.'],
 {pal:['G','V','av','re','en','el','ag','R','P','H'],msg:ML,at:['letrero','elemento'],cond:['base'],todo:1,traba:1,mar:1,ballena:1,v:[[2,1,4],[3,2,2],[1,4,1]].map(a=>{const s=a[0]+a[1]+a[2];return{num:a,m:terreno([0,0,'r',`1K ${a.map(n=>`1*${n-1} 1b`).join(' ')} 1p 1*${9-s} 1k`],[0,2,'r','1S 1d 1d 1d 1 1m 1 1s'])}}),
 sol:[[V('lista',PC(av('elemento'),re()),HQ('base',0,av(1)),en('puerta'))],[G(Re(3,av(1),AG('letrero')),EL('lista')),V('puerta',av(4))]]});
DOS('m3','manabi','playa','Listas de cualquier largo','Ahora cambia también cuántos letreros hay. El teclado de Sisa pide cuántos números tiene la lista.',
 ['Kipu no sabe cuántos letreros hay, pero al final hay una placa.','Si agrega algo parado en la placa, la lista queda con un número de más. Miren el orden de los bloques.','La lista sabe cuántos elementos tiene.'],
 {pal:['G','V','av','re','tc','en','el','ag','P','H'],msg:ML,at:['letrero','elemento','largo'],cond:['placa','base'],todo:1,mar:1,ballena:1,v:[[2,3,1],[1,2,1,3],[4,3]].map(a=>{const s=a.reduce((x,y)=>x+y);return{num:a,clave:[[a.length]],m:terreno([0,0,'r',`1K ${LEE(a.length)} 1q 1 1m 1 1k`],[0,2,'r',`1S 1 1T ${a.map(n=>`1*${n-1} 1b`).join(' ')} 1*${8-s} 1s`])}}),
 sol:[[G(av(1),HQ('placa',0,AG('letrero'),av(1)),EL('lista')),V('puerta',HQ('base',0,av(1)))],[V('lista',av(2),TC('largo'),PC(av('elemento'),re()),en('puerta'),HQ('base',0,av(1)))]]});
DOS('m4','manabi','playa','Ida y vuelta','Sisa teje la lista de Kipu, color por color. Después Sisa lee la suya y Kipu tiene que teclear cuánto suma.',
 ['Son dos listas. ¿Qué pasa con la primera cuando Sisa empieza a leer la suya?','«Vaciar lista» deja la lista sin nada, lista para empezar otra vez.','Para sumar una lista: una variable que crece con cada elemento.'],
 {pal:['G','V','av','tc','en','el','ag','vl','su','R','P'],msg:ML,vars:['total'],at:['letrero','elemento','total'],v:[[[2,1,3],[4,2,5]],[[1,3,3],[6,1,2]],[[3,2,1],[3,8,4]]].map(([a,b])=>({num:[...a,...b],clave:[a,[b[0]+b[1]+b[2]]],m:terreno([0,0,'r',`1K ${LEE(3)} 1 1Y 1M 1 1k`],[0,2,'r',`1S 1 1T 1m ${LEE(3)} 1 1s`])})),
 sol:[[G(Re(3,av(1),AG('letrero')),EL('lista')),V('lista',PC(SU('total','elemento')),av(2),TC('total'),av(3))],[V('lista',av(2),PC(TC('elemento')),VL(),av(1),Re(3,av(1),AG('letrero')),EL('lista'),av(2))]]});
DOS('m5','manabi','playa','Gran reto: el mapa del pescador','El mapa está escrito con números: 1 es avanzar, 2 es girar a la izquierda y 3, girar a la derecha. Sisa lo lee y Kipu lo sigue.',
 ['La lista ya no guarda distancias: guarda órdenes.','Con cada elemento, Kipu tiene que decidir entre tres cosas. ¿Cuántas preguntas hacen falta?','Dentro del «si no» cabe otro «si».'],
 {et:'Reto',pal:['G','V','av','gi','gd','en','el','ag','P','H','E'],msg:ML,at:['letrero','elemento'],cond:['placa','base','cmp'],traba:1,mar:1,v:[[1,1,3,1,2,1,1],[1,2,1,1,3,1,1],[1,1,2,1,1,3,1,3,1]].map(a=>{const n=a.filter(q=>q===1).length;return{num:a,m:terreno(ruta(a,0,3,1,'K','k',{[n-1]:'p'}),[0,6,'r',`1S ${LEE(a.length)} 1q 1m 1 1s`])}}),
 sol:[[V('lista',INTERPRETA(),en('puerta'))],[G(av(1),HQ('placa',0,AG('letrero'),av(1)),EL('lista')),V('puerta',av(3))]]});

const MG=['listo','número','lista','fin'];
DOS('x1','galapagos','islas','San Cristóbal: la primera tortuga','Kipu encuentra a la tortuga y la deja en la plataforma. Sisa la lleva al criadero. Las distancias cambian.',
 ['Dividan el trabajo en partes: buscar, llevar, dejar, avisar y salir.','«Hasta que hay algo aquí» sirve para encontrar la tortuga. ¿Y para encontrar la plataforma?','Cuando Sisa toma la tortuga todavía está sobre la plataforma. Si pregunta «¿estoy en el destino?», ¿qué responde?'],
 {pal:['G','V','av','gi','gd','to','de','en','H'],msg:MG,cond:['pieza','destino','base'],todo:1,mar:1,carga:'tortuga',d:[1,0],v:[[2,3,3,2],[4,1,2,4],[1,4,4,3]].map(([a,b,c,d])=>({m:terreno([0,2,'r',`1K 1*${a-1} 1P 1*${b-1} 1X`],[a+b,1,'u','1 1k'],[a+b,3,'d',`1*${c-1} 1S`],[a+b+1,2,'r',`1*${d-1} 1Z 1 1s`])})),
 sol:[[G(HQ('pieza',0,av(1)),TO(),HQ('destino',0,av(1)),DE(),gi(),HQ('base',0,av(1)),en('listo'))],[V('listo',HQ('pieza',0,av(1)),TO(),gd(),av(1),HQ('destino',0,av(1)),DE(),HQ('base',0,av(1)))]]});
{const F=(t)=>FU('rescatar',t?gi():gd(),av('n'),TO(),gd(),gd(),av('n'),t?gi():gd(),av(1),DE());
DOS('x2','galapagos','islas','Santa Cruz: tres senderos','Cada letrero dice el largo de su sendero. Al final de cada uno hay una tortuga. El teclado de cada uno pide la suma de los letreros del otro.',
 ['¿Qué parte se hace igual en los tres senderos? ¿Qué número cambia?','Mientras el personaje rescata, también puede ir sumando. ¿En qué momento está sobre el letrero?','Sisa empieza cuando Kipu le manda su total.'],
 {pal:['G','V','F','av','gi','gd','to','de','tc','en','ex','su','R','fn'],msg:MG,fun:['rescatar'],par:1,vars:['total'],at:['n','letrero','total','dato'],todo:1,cabe:1,mar:1,carga:'tortuga',
 v:[[[2,3,1],[1,2,2]],[[1,2,3],[3,1,2]],[[3,1,1],[2,3,3]]].map(([a,b])=>({num:[...a,...b],clave:[[a[0]+a[1]+a[2]],[b[0]+b[1]+b[2]]],m:terreno([0,4,'r','1K 1 1Z 1 1Z 1 1Z 1Y 1M 1 1k'],BRAZOS(1,4,-1,a,'d','P'),[0,6,'r','1S 1T 1m 1 1Z 1 1Z 1 1Z 1 1s'],BRAZOS(3,6,1,b,'d','P'))})),
 sol:[[G(Re(3,av(1),SU('total','letrero'),FN('rescatar','letrero')),EX('número','total')),V('número',av(1),TC('dato'),av(3)),F(1)],[V('número',av(1),TC('dato'),av(1),Re(3,av(1),SU('total','letrero'),FN('rescatar','letrero')),EX('número','total'),av(2)),F(0)]]})}
DOS('x3','galapagos','islas','Isabela: la lista del guardaparque','Sisa anota a qué distancia está cada tortuga. Kipu las trae todas al corral, una por una.',
 ['¿Qué aprendieron en Manabí para mandar varios números juntos?','Traer una tortuga es una función. La distancia es su n.','¿Con qué número se llama a la función dentro de «por cada elemento»?'],
 {pal:['G','V','F','av','gi','gd','to','de','en','el','ag','P','H','fn'],msg:MG,fun:['traer'],par:1,at:['n','letrero','elemento'],cond:['placa','base'],todo:1,traba:1,mar:1,carga:'tortuga',v:[[2,5,3],[1,4,6,2],[6,3]].map(a=>({num:a,m:terreno([0,0,'r',`1K 1Z ${[1,2,3,4,5,6].map(i=>a.includes(i)?'1P':'1').join(' ')} 1p 1k`],[0,2,'r',`1S ${LEE(a.length)} 1q 1*${5-a.length} 1m 1 1s`])})),
 sol:[[V('lista',av(1),PC(FN('traer','elemento')),HQ('base',0,av(1)),en('fin')),FU('traer',...TRAE)],[G(av(1),HQ('placa',0,AG('letrero'),av(1)),EL('lista')),V('fin',HQ('base',0,av(1)))]]});
DOS('x4','galapagos','islas','Fernandina: contar y subir','Kipu recoge los sensores perdidos y cuenta cuántos encontró. Ese número dice cuántas gradas tiene el volcán de Sisa.',
 ['Solo hay que contar cuando de verdad hay un sol.','El número de «repetir» puede ser el dato que llegó.','En cada grada de Sisa hay dos piezas: un «repetir» dentro de otro.'],
 {pal:['G','V','av','gi','gd','sj','re','en','ex','su','R','H','I'],msg:MG,vars:['cuenta'],at:['cuenta','dato'],cond:['pieza','placa','base'],todo:1,traba:1,mar:1,v:[['b','','b','b',''],['','b','','','b'],['b','b','','b','b']].map(a=>{const n=a.filter(Boolean).length,s=[Re(n,Re(2,...REC()),sj()),av(2)];return{m:terreno([0,3,'r',`1K ${a.map(q=>'1'+q).join(' ')} 1q 1 1m 1 1k`],trazado(s,0,5,1,'S','s',{[n*3+1]:'p'}))}}),
 sol:[[G(HQ('placa',0,av(1),SA('pieza',0,re(),SU('cuenta',1))),EX('número','cuenta')),V('fin',HQ('base',0,av(1)))],[V('número',Re('dato',Re(2,...REC()),sj()),HQ('base',0,av(1)),en('fin'))]]});
DOS('x5','galapagos','islas','Proyecto final: todas a casa','Kipu lee dónde están las tortugas, las trae una por una y avisa. Sisa lleva cada una a su propio nido. Usen todo lo que saben.',
 ['Hagan un plan en papel: ¿qué hace cada uno con una sola tortuga?','Kipu: leer la lista y, por cada elemento, traer. Sisa: por cada aviso, llevar al nido que toca.','De regreso, Kipu pasa por donde descansa y avanza uno más hasta la plataforma. ¿Dónde vieron algo así?'],
 {et:'Final',pal:['G','V','F','av','gi','gd','to','de','en','el','ag','su','P','H','fn'],msg:MG,fun:['traer','llevar'],par:1,vars:['cuenta'],at:['n','letrero','elemento','cuenta'],oper:1,cond:['placa','base'],todo:1,cabe:1,mar:1,carga:'tortuga',d:[1,3],
 v:[[2,4],[1,3,5],[5,2,4]].map(a=>({num:a,m:terreno([8,0,'d',`1K ${LEE(a.length)} 1q 1*${4-a.length} 1`],[8,6,'l',`1 ${[1,2,3,4,5].map(i=>a.includes(i)?'1P':'1').join(' ')} 1k`],[9,6,'r',`1X 1S ${a.map(()=>'1Z').join(' ')} 1*${3-a.length} 1s`])})),
 d:[2,3],sol:[[G(av(1),HQ('placa',0,AG('letrero'),av(1)),av(op(5,'-','largo')),gd(),PC(FN('traer','elemento')),en('fin'),HQ('base',0,av(1))),FU('traer',av('n'),TO(),gd(),gd(),av(op('n','+',1)),DE(),en('listo'),gd(),gd(),av(1))],[V('listo',SU('cuenta',1),FN('llevar','cuenta')),V('fin',gd(),gd(),HQ('base',0,av(1))),FU('llevar',av(1),TO(),gd(),gd(),av(op('n','+',1)),DE(),gd(),gd(),av('n'))]]});
NIVELES.find(l=>l.id==='x5').at.push('largo');
