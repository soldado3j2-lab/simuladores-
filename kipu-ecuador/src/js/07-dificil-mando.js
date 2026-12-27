"use strict";
// Dificultades del mundo con mando. Cada nivel tiene dos versiones más, con lo mismo que ya aprendieron: 1 difícil, 2 experto.
// Difícil: mapas más largos, menos teclas y más turnos entre los dos. Experto: casi siempre un solo toque; hay que programar toda la ruta.
const DIFIC=['Fácil','Difícil','Experto'],OTRAS={};
// g: qué hay que hacer · p: pistas · o: lo que cambia del nivel fácil
const MAS=(id,k,g,p,o)=>{const B=NIVELES.find(l=>l.id===id);(OTRAS[id]=OTRAS[id]||[])[k-1]={...B,bot:undefined,...o,id:id+'_'+(k+1),de:id,dif:k,g,p}};
// ---------- Mapas que salen de los programas: así el camino y la solución siempre coinciden
const Mk=o=>({t:'_',o}),limpia=l=>l.filter(n=>n.t!=='_').map(n=>({...n,...(n.b&&{b:limpia(n.b)}),...(n.e&&{e:limpia(n.e)})})),limpiaP=P=>P.map(p=>limpia(p));
// Camino de un programa de pasos. sa 4 sube una grada y sa 7, dos. Mk pone un objeto en la casilla donde está
function rastro(l,ini,fin,{x=0,z=0,h=1,meta='b'}={}){const C=[[x,z,h,ini]];let up=0;(function va(l){for(const n of l){const c=C[C.length-1];
  if(n.t==='R')for(let i=0;i<n.n;i++)va(n.b);else if(n.t==='sa')up=n.n>6?2:n.n>3?1:0;
  else if(n.t==='pa'||n.t==='sl'){const[dx,dz]={der:[1,0],izq:[-1,0],fon:[0,-1],fre:[0,1]}[n.d],k=n.t==='sl'?2:1;C.push([c[0]+dx*k,c[1]+dz*k,c[2]+up,'']);up=0}
  else if(n.t==='re')c[3]=meta;else if(n.t==='_'){if(typeof n.o==='number')c[2]+=n.o;else c[3]=n.o}}})(l);C[C.length-1][3]=fin;return C.map(([x,z,h,o])=>[x,z,h+o])}
// Pone el camino de Sisa lo más cerca posible del de Kipu, más abajo y siempre con una casilla vacía en medio
function junta(a,b,aire=1,dx=0){const ob=t=>'rt'.includes(t[1]||'-'),lib=(dx,dz)=>!b.some(q=>a.some(p=>Math.max(Math.abs(p[0]-q[0]-dx),Math.abs(p[1]-q[1]-dz))<(ob(p[2])||ob(q[2])?1:2)));
 for(let dz=2;;dz++)for(let k=0;k<5;k++)if(lib(dx-k,dz))return terreno(a,b.map(([x,y,t])=>[x+dx-k,y+dz,t]))}
const cuerpo=p=>p.flatMap(h=>h.b);
// Nivel de pasos completo: con los dos programas salen el mapa y la solución
const pasos=(k,s,o={})=>({v:[{m:junta(rastro(cuerpo(k),'K','k'),rastro(cuerpo(s),'S','s'),o.aire??1,o.dx||0)}],sol:limpiaP([k,s])});
// Tramos con sorpresas: n casillas, con tantas de cada letra, nunca dos seguidas ni al final. El azar siempre sale igual
const suerte=q=>{const f=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)f();return f};
function tramo(n,letras,q,junto=0){const r=suerte(q*7919+n);for(let t=0;t<4000;t++){const s=Array(n).fill('');for(const c of letras){const k=Math.floor(r()*(n-1));if(s[k])break;s[k]=c}
  if(s.filter(Boolean).length===letras.length&&(junto||s.every((c,i)=>!c||!'xL'.includes(c)||!s[i+1]||!'xLz'.includes(s[i+1]))))return s}throw Error('tramo '+n+letras)}
// Une tramos en varias direcciones. T: [[dirección, casillas], …]. Al final de cada tramo hay una roca que frena
function senda(T,ini,fin,h=1,tope='r'){const C=[[0,0,h+ini]],R=[];let x=0,z=0;for(const[d,s]of T){const[dx,dz]={der:[1,0],izq:[-1,0],fon:[0,-1],fre:[0,1]}[d];for(const c of s){x+=dx;z+=dz;C.push([x,z,h+c])}if(tope)R.push([x+dx,z+dz,h+tope])}const u=C[C.length-1],y=u[2].slice(1);/* una placa en la última casilla pasa a la anterior */if(fin){if(y)C[C.length-2][2]=h+y;u[2]=h+fin}return[...R.filter(r=>!C.some(c=>c[0]===r[0]&&c[1]===r[1])),...C]}
const sin=(p,...t)=>p.filter(h=>!t.includes(h.b[0].t)),UNA={toque:1,una:1};

// ---------- Carchi
MAS('c1',1,'Se dañó una tecla: cada uno tiene tres y el camino va para los cuatro lados.',['Dos teclas se pueden aplastar a la vez. ¿Qué pasa si una empuja a la derecha y otra a la izquierda?','Una tecla puede tener dos «mover». Si lo que sobra se cancela con otra tecla, queda la dirección que falta.'],
 {cero:1,teclas:[['KeyD','KeyW','KeyA'],['ArrowRight','ArrowUp','ArrowLeft']],traba:1,v:[{m:'1 1 1 1 1p . . 1q 1 1m 1 1/1 1f . . 1 . . 1 . . 1f 1/1K . . 1t 1 . . 1 1t . . 1S/. . 1k 1M 1 . . 1 1 1s . .'}],
 sol:[[K('KeyD',mv('der',5)),K('KeyW',mv('fon',5)),K('KeyA',mv('izq',5),mv('fre',5))],[K('ArrowRight',mv('der',5)),K('ArrowUp',mv('fon',5)),K('ArrowLeft',mv('izq',5),mv('fre',5))]],
 guion:[[0,'m','KeyW','z',0],[0,'m','KeyD','x',4],[1,'m','ArrowUp','z',0],[1,'m','ArrowLeft ArrowUp','x',7],[0,'m','KeyA KeyD','z',3],[0,'m','KeyA KeyW','x',2],[1,'m','ArrowLeft ArrowRight','z',3],[1,'m','ArrowRight','x',9]]});
{const banda=(z0,m,ini,fin,col)=>{const o=[];for(let x=0;x<=6;x++)for(let z=-5;z<=5;z++)if(Math.abs(z-m*x)/Math.hypot(1,m)<.78)o.push([x,z0+z,x===0&&z===0?'1'+ini:x===6&&z===m*6?'1'+fin:x===0||x===6?'1':'1'+(col[x]||'')]);return o};
MAS('c1',2,'Una sola tecla para cada uno, y el camino va en diagonal. ¿Qué números van en esa tecla?',['Cuenta las casillas: ¿cuántas avanza hacia la derecha y cuántas hacia el lado?','Si los dos «mover» tienen el mismo número, sale una diagonal pareja. Si uno es el doble del otro, el camino se inclina menos.','Las placas quedan trabadas. ¿Quién puede salir primero y dónde tiene que parar?'],
 {cero:1,teclas:[['KeyD'],['ArrowRight']],traba:1,v:[{m:terreno(banda(3,-.5,'K','k',{3:'p',5:'H'}),banda(6,2/3,'S','s',{2:'q',4:'h'}))}],
 sol:[[K('KeyD',mv('der',6),mv('fon',3))],[K('ArrowRight',mv('der',6),mv('fre',4))]],guion:[[0,'m','KeyD','x',3],[1,'m','ArrowRight','x',6],[0,'m','KeyD','x',6]]})}
MAS('c2',1,'Tres teclas para cuatro acciones: avanzar, doblar, saltar y recoger. Las rejas quedan abiertas cuando alguien pisa su placa.',['¿Qué dos acciones pueden ir en la misma tecla sin estorbarse?','Recoger donde no hay nada no hace daño.'],
 {cero:1,teclas:[['KeyD','KeyW','Space'],['ArrowRight','ArrowDown','Enter']],traba:1,v:[{m:'. . . . . ./. . 7 7M 7b 8k/. . 5b . . ./1K 2 4p . . 1f/. . . . . ./1S 1m 3 3b . ./1f . . 5q . ./. . . 6 8b 8s'}],
 sol:[[K('KeyD',mv('der',5),re()),K('KeyW',mv('fon',5),re()),K('Space',sa(8))],[K('ArrowRight',mv('der',5),re()),K('ArrowDown',mv('fre',5),re()),K('Enter',sa(8))]],
 guion:[[0,'m','KeyD Space','x',2],[1,'m','ArrowRight Enter','x',3],[1,'m','ArrowDown Enter','z',7],[0,'m','KeyW Space','z',1],[0,'m','KeyD Space','x',5],[1,'m','ArrowRight Enter','x',5]]});
{const k=[K('KeyD',sa(4),pa('der'),sa(7),pa('der'),re(),pa('fon'),Mk('p')),K('KeyE',sa(4),pa('fon'),Mk('M'),sa(7),pa('der'),re(),pa('der'),sa(4),pa('der'))],
 s=[K('ArrowRight',pa('der'),Mk('m'),sa(7),pa('der'),pa('der'),re(),sa(4),pa('fre'),Mk('q')),K('Enter',sa(7),pa('fre'),pa('der'),re(),sa(4),pa('der'),pa('der'))];
MAS('c2',2,'Ya no se maneja: cada tecla sirve una sola vez y hace todo un tramo. Programen cada paso y cada salto.',['Recorre el camino con el dedo: ¿qué hace el personaje en cada casilla?','«Dar un paso» avanza una casilla. Para subir, primero va «saltar» y enseguida el paso.','Son dos tramos: antes y después de la reja. ¿Quién espera a quién?'],
 {...UNA,teclas:[['KeyD','KeyE'],['ArrowRight','Enter']],pal:['K','pa','sa','re'],traba:1,...pasos(k,s),guion:[[0,'t','KeyD'],[1,'t','ArrowRight'],[0,'t','KeyE'],[1,'t','Enter']]})}
MAS('c3',1,'Cuatro relevos: cada placa abre la reja del compañero, pero solo mientras alguien la pisa. Recoger ya no tiene tecla propia.',['Las dos placas cambian de lado a mitad del camino. Sigan los colores con el dedo antes de moverse.','Nadie sale de su placa hasta que el otro haya llegado a la siguiente.'],
 {teclas:[['KeyD','KeyA','KeyW','KeyS'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']],v:[{m:'1K 1 1p 1M 1 . 1t . ./1f . . . 1q 1m 1 1b 1k/. . . . . . . . ./1t . . . 1q 1M 1 . ./1S 1 1m 1 1 . 1p 1b 1s'}],
 sol:[[K('KeyD',mv('der',5),re()),...MUEVE[0].slice(1)],[K('ArrowRight',mv('der',5),re()),...MUEVE[1].slice(1)]],
 guion:[[0,'m','KeyD','x',2],[1,'m','ArrowRight','x',4],[1,'m','ArrowUp','z',3],[0,'m','KeyD','x',4],[0,'m','KeyS','z',1],[1,'m','ArrowRight','x',6],[1,'m','ArrowDown','z',4],[0,'m','KeyD','x',8],[1,'m','ArrowRight','x',8]]});
{const k=[K('KeyD',pa('der'),pa('der'),Mk('p')),K('KeyE',pa('der'),Mk('M'),pa('der'),re(),pa('fre'),Mk('q')),K('KeyQ',pa('der'),Mk('m'),pa('der'),pa('fon'),re(),pa('der'),pa('der'))],
 s=[K('ArrowRight',pa('der'),Mk('m'),pa('der'),pa('fre'),re(),pa('der'),Mk('q')),K('Enter',pa('der'),Mk('M'),pa('fon'),pa('der'),Mk('p')),K('KeyP',pa('der'),re(),pa('fre'),pa('der'))];
MAS('c3',2,'Los relevos, pero sin manejar: tres teclas para cada uno, cada una sirve una vez y hace un tramo completo.',['Primero marquen en el mapa dónde tiene que quedarse quieto cada uno.','Cada tecla termina justo en una placa. La siguiente empieza ahí.'],
 {...UNA,teclas:[['KeyD','KeyE','KeyQ'],['ArrowRight','Enter','KeyP']],pal:['K','pa','re'],...pasos(k,s),guion:[[0,'t','KeyD'],[1,'t','ArrowRight'],[0,'t','KeyE'],[1,'t','Enter'],[0,'t','KeyQ'],[1,'t','KeyP']]})}
MAS('c4',1,'Dos muros. En el primero sube cualquiera; en el segundo tiene que subir Kipu. Y solo hay cinco teclas.',['El que sube primero le abre la reja al otro y después baja por las gradas del final.','Antes del segundo muro tienen que volver a juntarse. ¿Quién se queda abajo esta vez?'],
 {teclas:[['KeyD','KeyA','KeyW','KeyS','Space'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter']],v:[{m:'. 5 5p 5b 3 1 . . . 5 5q 5b 5k/1K 1 1 1m 1 1 1 1 1 1 1M 1 1s/1S 1 1b . . . . 1 1 1 . . .'}],
 sol:[[K('KeyD',mv('der',5),re()),...MUEVE[0].slice(1),K('Space',sa(8))],[K('ArrowRight',mv('der',5),re()),...MUEVE[1].slice(1),K('Enter',sa(8))]],
 guion:[[0,'ir',1,1],[1,'m','ArrowRight','x',2],[1,'ir',1,2],[1,'salta',1,1],[1,'salta',1,0],[1,'ir',2,0],[0,'ir',7,1],[1,'m','ArrowRight','x',3],[1,'ir',5,0],[1,'ir',5,1],[0,'ir',7,2],[0,'ir',8,2],[1,'ir',9,1],[0,'ir',8,1],[0,'salta',9,1],[0,'salta',9,0],[0,'ir',10,0],[1,'ir',12,1],[0,'m','KeyD','x',12]]});
MAS('c4',2,'Hombros sin manejar: cada tecla sirve una sola vez. Programen hasta el salto a la cabeza del compañero.',['¿En qué casilla exacta tiene que quedarse quieto el que presta la cabeza?','Desde el piso se salta a la cabeza y desde la cabeza, al muro: son dos saltos y dos pasos.'],
 {...UNA,teclas:[['KeyD','KeyE'],['ArrowRight','Enter']],pal:['K','pa','sa','re'],v:[{m:'5t 5 5b 5p 5s/1f 1 1 . ./1K 1 1 5 ./1S 1 1 1m 1k/. 1t 1b . .'}],
 sol:[[K('KeyD',pa('der'),pa('fon')),K('KeyE',pa('fre'),pa('fre'),pa('der'),pa('fre'),re(),pa('fon'),pa('der'),pa('der'))],[K('ArrowRight',pa('der'),pa('fon'),sa(8),pa('fon'),sa(8),pa('fon'),pa('der'),re(),pa('der')),K('Enter',pa('der'))]],
 guion:[[0,'t','KeyD'],[1,'t','ArrowRight'],[0,'t','KeyE'],[1,'t','Enter']]});
MAS('c5',1,'Dos puentes arriba y dos rejas abajo. Si el de arriba corre de más, el de abajo se queda encerrado.',['Mientras alguien pisa la placa celeste, se ponen todos los puentes. ¿Hasta dónde conviene avanzar?','El de arriba tiene dos placas y el de abajo, también. Van en orden.'],
 {teclas:[['KeyD','KeyA','KeyW','KeyS','Space'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter']],v:[{m:'5t 5 5b 5p 5H 5H 5H 5p 5H 5H 5H 5s/1f 1 1 . . . . . . . . ./1K 1 1 1m 3 1q 1b 1m 2 2q 1 1k/1S 1 1w . . . . . . . . .'}],
 sol:[[K('KeyD',mv('der',5),re()),...MUEVE[0].slice(1),K('Space',sa(8))],[K('ArrowRight',mv('der',5),re()),...MUEVE[1].slice(1),K('Enter',sa(8))]],
 guion:[[0,'ir',1,2],[0,'ir',1,1],[1,'ir',1,3],[1,'ir',1,2],[1,'salta',1,1],[1,'salta',1,0],[1,'m','ArrowRight','x',3],[0,'ir',1,2],[0,'m','KeyD','x',3],[0,'salta',4,2],[0,'ir',5,2],[1,'ir',7,0],[0,'m','KeyD','x',7],[0,'salta',8,2],[0,'ir',9,2],[1,'ir',11,0],[0,'ir',11,2]]});
MAS('c5',2,'Hombros, placas y puentes sin manejar. Cada tecla hace un tramo y sirve una sola vez.',['Escriban en papel quién se mueve y hasta dónde, turno por turno. Cada turno es una tecla.','Un puente que se quita con alguien encima lo deja caer. ¿Cuándo puede moverse el de la placa?'],
 {...UNA,teclas:[['KeyD','KeyE','KeyQ','Space'],['ArrowRight','Enter','KeyP']],pal:['K','pa','sa','re'],v:[{m:'5t 5 5b 5p 5H 5H 5p 5H 5s/1f 1 1 . . . . . ./1K 1 1 1m 2 2q 1m 2q 1k/1S 1 1w . . . . . .'}],
 sol:[[K('KeyD',pa('der'),pa('fon')),K('KeyE',pa('fre'),pa('der'),pa('der'),sa(4),pa('der'),pa('der')),K('KeyQ',pa('der'),sa(4),pa('der')),K('Space',pa('der'))],
  [K('ArrowRight',pa('der'),pa('fon'),sa(8),pa('fon'),sa(8),pa('fon'),pa('der'),re(),pa('der')),K('Enter',pa('der'),pa('der'),pa('der')),K('KeyP',pa('der'),pa('der'))]],
 guion:[[0,'t','KeyD'],[1,'t','ArrowRight'],[0,'t','KeyE'],[1,'t','Enter'],[0,'t','KeyQ'],[1,'t','KeyP'],[0,'t','Space']]});

// ---------- Esmeraldas
MAS('i1',1,'Ahora son dos puentes y dos rejas azules. La tecla E de Kipu sirve una sola vez: tiene que hacer todo.',['Mientras el puente está puesto, las rejas se cierran. ¿Cuántas veces hay que abrir y cerrar?','Entre cada cambio tiene que pasar un tiempo. Midan cuánto tarda Sisa en cada parte.'],
 {una:[1,0],v:[{m:'. . . . . 1f 1e 1t . . . . . ./. . . . . . . . . . . . . ./1S 1 1h 1h 1h 1 1n 1 1h 1h 1h 1 1n 1s'}],
 sol:[[K('KeyE',ab(),es(4),ce(),es(3),ab(),es(4),ce())],MUEVE[1]],guion:[[0,'t','KeyE',10],[1,'ir',5,2],['f',S=>!S.open[0]],[1,'ir',7,2],['f',S=>S.open[0]],[1,'ir',11,2],['f',S=>!S.open[0]],[1,'ir',13,2]]});
{const k=[K('KeyE',pa('der'),Mk('c'),ab(),es(5),ce(),es(5),pa('der'),pa('der'),Mk('H'),pa('der'),Mk('H'),pa('der'))],
 s=[K('KeyE',es(1),pa('der'),pa('der'),Mk('h'),pa('der'),Mk('h'),pa('der'),es(3),pa('der'),Mk('n'),pa('der'),Mk('C'),ab(),pa('der'))];
MAS('i1',2,'Un solo toque de E pone en marcha a los dos a la vez. No hay mensajes: todo se arregla con «esperar».',['Hagan una lista de lo que pasa en cada segundo, una columna para cada uno.','¿Qué tiene que estar puesto antes de que cada uno dé el paso? Si esperan de más, no pasa nada; si esperan de menos, sí.'],
 {...UNA,teclas:[['KeyE'],['KeyE']],palR:[['K','pa','es','ab','ce'],['K','pa','es','ab','ce']],...pasos(k,s),guion:[[0,'t','KeyE']]})}
MAS('i2',1,'Dos puentes y dos rejas. Kipu tiene solo tres teclas y Sisa, ninguna.',['Kipu necesita avanzar, bajar, recoger y avisar. ¿Qué va junto?','El mismo mensaje puede servir dos veces.'],
 {teclas:[['KeyD','KeyS','KeyE'],[]],v:[{m:'1K 1b 1h 1h 1h 1 1n 1 . . . . ./1f . . . . . . 1 . . . . ./. . . 1f 1i 1t . 1 1h 1h 1b 1n 1k'}],
 sol:[[K('KeyD',mv('der',5),re()),K('KeyS',mv('fre',5)),K('KeyE',en('listo'))],[V('listo',ab(),es(4),ce())]],
 guion:[[0,'m','KeyD','x',1],[0,'t','KeyE',5],['f',S=>S.open[0]],[0,'m','KeyD','x',5],['f',S=>!S.open[0]],[0,'m','KeyD','x',7],[0,'m','KeyS','z',2],[0,'t','KeyE',5],['f',S=>S.open[0]],[0,'m','KeyD','x',10],['f',S=>!S.open[0]],[0,'m','KeyD','x',12]]});
{const k=[K('KeyE',pa('der'),re(),en('listo'),es(1),pa('der'),Mk('h'),pa('der'),Mk('h'),pa('der'),es(3),pa('der'),Mk('n'),pa('der'),Mk('C'),ab(),en('ya crucé'),pa('der'))],
 s=[V('listo',pa('der'),Mk('c'),ab(),es(3),ce()),V('ya crucé',pa('der'),Mk('H'),pa('der'),Mk('H'),re(),pa('der'),pa('der'))];
s[1].b=[pa('der'),Mk('H'),pa('der'),Mk('H'),pa('der'),re(),pa('der')];
MAS('i2',2,'Un solo toque y nadie maneja. Primero Sisa le pone el puente a Kipu; después Kipu se lo pone a Sisa.',['¿Cuántos segundos tiene que durar el puente? Cuenten los pasos de Kipu.','Kipu no puede pasar la reja azul hasta que el puente se quite. ¿Qué hace mientras tanto?'],
 {...UNA,teclas:[['KeyE'],[]],palR:[['K','V','pa','re','en','es','ab','ce'],['V','pa','re','en','es','ab','ce']],...pasos(k,s),guion:[[0,'t','KeyE']]})}
MAS('i3',1,'La polea de este lado está detrás de una reja. Y solo hay cuatro teclas: pedir que jalen tiene que compartir tecla con un movimiento.',['Alguien pisa la placa para que el otro llegue a la polea. ¿Y quién va en la balsa?','¿Qué movimiento casi no se usa cuando uno está en la balsa? Al otro lado también hay una placa amarilla y otra polea. Se usan en orden.'],
 {v:[{m:'. 1j 1o 1o 1o 1o 1o 1j 1 1p/1f 1m 1o 1o 1o 1o 1o 1 1 1t/1K 1 1a 1o 1o 1o 1A 1 1 1k/1S 1p 1o 1o 1o 1o 1o 1 1 1s'}],
 teclas:[['KeyD','KeyA','KeyW','KeyS'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown']],sol:MUEVE.map(p=>[...p.map(h=>h.b[0].d==='izq'?K(h.k,...h.b,en('jala')):h),V('jala',jb())]),
 guion:[[1,'ir',1,3],[0,'ir',1,2],[0,'ir',1,0],[1,'ir',1,2],[1,'ir',2,2],[1,'t','ArrowLeft',5],['f',S=>S.bal.lado===1&&!S.bal.mov],[1,'ir',8,2],[1,'ir',8,0],[1,'ir',9,0],[0,'ir',1,2],[1,'ir',7,0],[0,'t','KeyA',5],['f',S=>S.bal.lado===0&&!S.bal.mov],[0,'ir',2,2],[0,'t','KeyA',5],['f',S=>S.bal.lado===1&&!S.bal.mov],[0,'ir',9,2],[1,'ir',8,0],[1,'ir',8,3],[1,'ir',9,3]]});
MAS('i3',2,'La balsa con un solo toque. Va Kipu, vuelve vacía y va Sisa. Cada mensaje se escucha una sola vez.',['Son tres viajes de la balsa. ¿Quién está en la polea en cada uno?','La balsa tarda en cruzar. Si alguien se baja antes de llegar, cae al agua.'],
 {...UNA,radio:0,teclas:[['KeyE'],[]],palR:[['K','V','pa','en','es','jb'],['V','pa','en','es','jb']],v:[{m:'1f 1j 1o 1o 1o 1o 1j 1k/1S 1 1o 1o 1o 1o 1 1f/1K 1 1a 1o 1o 1A 1 1s'}],
 sol:[[K('KeyE',en('listo'),es(2),pa('der'),pa('der'),en('jala'),es(3),pa('der'),pa('fon'),pa('fon'),jb(),es(3),en('ya crucé')),V('jala',jb(),es(3),pa('der'))],[V('listo',pa('der'),pa('fon')),V('jala',jb()),V('ya crucé',pa('fre'),pa('fre'),pa('der'),en('jala'),es(3),pa('der'),pa('der'))]],guion:[[0,'t','KeyE']]});
{const fila=(a,z,c,C,f)=>`1${a} 1b ${c?'1'+c+' ':''}`;
MAS('i4',1,'Cada uno cruza dos puentes y dos rejas. Hay tres teclas para cada uno y todavía no hay «esperar».',['¿Cuántas veces hay que abrir y cerrar para que pase uno? ¿Hacen falta mensajes nuevos o sirven los mismos?','Avanzar y recoger pueden compartir tecla.'],
 {teclas:[['KeyD','KeyE','KeyQ'],['ArrowRight','KeyP','KeyL']],v:[{m:'1K 1b 1c 1H 1H 1 1N 1 1H 1H 1 1N 1k/. 1o 1o 1o 1o 1o 1o 1o 1o 1o 1o . ./1S 1b 1h 1h 1 1n 1 1h 1h 1 1n 1C 1s'}],
 sol:[[K('KeyD',mv('der',5),re()),K('KeyE',en('listo')),K('KeyQ',en('ya crucé')),V('listo',ab()),V('ya crucé',ce())],[K('ArrowRight',mv('der',5),re()),K('KeyP',en('listo')),K('KeyL',en('ya crucé')),V('listo',ab()),V('ya crucé',ce())]],
 guion:[[0,'m','KeyD','x',2],[1,'m','ArrowRight','x',1],[1,'t','KeyP',5],[1,'m','ArrowRight','x',4],[1,'t','KeyL',5],[1,'m','ArrowRight','x',6],[1,'t','KeyP',5],[1,'m','ArrowRight','x',9],[1,'t','KeyL',5],[1,'m','ArrowRight','x',11],[0,'t','KeyE',5],[0,'m','KeyD','x',5],[0,'t','KeyQ',5],[0,'m','KeyD','x',7],[0,'t','KeyE',5],[0,'m','KeyD','x',10],[0,'t','KeyQ',5],[0,'m','KeyD','x',12],[1,'m','ArrowRight','x',12]]})}
{const k=[K('KeyE',pa('der'),re(),pa('der'),Mk('c'),ab(),en('pasa')),V('ya crucé',ce(),en('cerrado')),V('te toca',pa('der'),Mk('H'),pa('der'),Mk('H'),pa('der'),en('llegué')),V('fin',pa('der'),Mk('N'),pa('der'))],
 s=[V('pasa',pa('der'),re(),pa('der'),Mk('h'),pa('der'),Mk('h'),pa('der'),en('ya crucé')),V('cerrado',pa('der'),Mk('n'),pa('der'),Mk('C'),ab(),en('te toca')),V('llegué',ce(),en('fin'),pa('der'))];
MAS('i4',2,'Ida y vuelta con un solo toque y sin «esperar». Seis mensajes, y cada uno se escucha una vez.',['Escriban la conversación completa antes de programar: quién dice qué y cuándo.','Un mensaje se envía cuando el otro ya puede moverse, no antes. ¿Qué tiene que estar listo en ese momento?'],
 {...UNA,radio:0,msg:['pasa','ya crucé','cerrado','te toca','llegué','fin'],teclas:[['KeyE'],[]],palR:[['K','V','pa','re','en','ab','ce'],['V','pa','re','en','ab','ce']],...pasos(k,s),guion:[[0,'t','KeyE']]})}
MAS('i5',1,'El estero con una reja más: se cierra mientras el puente está puesto. Y ya no quedan teclas libres.',['Hacen falta tres mensajes y a cada uno le queda una sola tecla. ¿Con qué acción se puede juntar el otro?','El mensaje de cerrar no hace daño si el puente no está puesto.'],
 {v:[{m:'5t 5j 5b 1o 1o 1o 1o 1o 1o 1o 1f 1 1t ./1f 1 1 1o 1o 1o 1o 1o 1o 1o 1 1 1b ./1K 1 1 1a 1o 1o 1o 1o 1o 1A 1 1c 1 1k/1S 1 1 1o 1o 1o 1o 1o 1o 1o 1o 1o 1o ./. 1w 1 1h 1h 1h 1h 1h 1h 1h 1 1n 1 1s'}],
 sol:suma([TODO[0],[...sin(TODO[1],'re'),K('KeyP',re(),en('ya crucé'))]],[K('KeyQ',en('jala')),V('listo',ab()),V('ya crucé',ce())],[K('KeyL',en('listo')),V('jala',jb())]),
 guion:[[0,'ir',1,2],[1,'ir',1,3],[0,'ir',1,1],[1,'ir',1,2],[1,'salta',1,1],[1,'salta',1,0],[1,'ir',2,0],[1,'t','KeyP',5],[1,'ir',1,0],[0,'ir',2,2],[0,'ir',3,2],[0,'t','KeyQ',5],['f',S=>S.bal.lado===1&&!S.bal.mov],[0,'ir',11,2],[0,'ir',11,1],[0,'ir',12,1],[0,'t','KeyE',5],[0,'ir',11,1],[0,'ir',11,2],[1,'ir',1,1],[1,'ir',2,1],[1,'ir',2,4],[1,'t','KeyL',5],['f',S=>S.open[0]],[1,'ir',10,4],[1,'t','KeyP',5],['f',S=>!S.open[0]],[1,'ir',13,4],[0,'ir',13,2]]});
MAS('i5',2,'Todo el estero con un solo toque de Sisa: polea arriba, balsa, puente y reja. Son cinco avisos.',['Divídanlo en escenas: subir, cruzar en balsa, poner el puente, pasar la reja. ¿Con qué aviso termina cada una?','La balsa tarda en llegar. El puente no: aparece al instante.'],
 {...UNA,radio:0,msg:['listo','jala','pasa','ya crucé','cerrado'],teclas:[[],['KeyP']],palR:[['V','pa','en','es','ab','ce','jb'],['K','V','pa','sa','en','es','ab','ce','jb']],
 v:[{m:'5j 3 1 1o 1o 1o 1o 1o 1t . ./1f 1S 1 1o 1o 1o 1o 1o 1f . ./1K 1 1 1a 1o 1o 1A 1 1c 1 1k/. . 1 1o 1o 1o 1o 1o 1o . ./. . 1 1h 1h 1h 1h 1 1n 1 1s'}],
 sol:[[V('listo',pa('der'),pa('der'),pa('der'),en('jala'),es(3),pa('der'),pa('der'),ab(),en('pasa')),V('ya crucé',ce(),en('cerrado'),pa('der'),pa('der'))],
  [K('KeyP',sa(7),pa('fon'),sa(7),pa('izq'),en('listo')),V('jala',jb()),V('pasa',pa('der'),pa('der'),pa('fre'),pa('fre'),pa('fre'),pa('fre'),pa('der'),pa('der'),pa('der'),pa('der'),pa('der'),en('ya crucé')),V('cerrado',pa('der'),pa('der'),pa('der'))]],guion:[[1,'t','KeyP']]});

// Mochila justa: de cada bloque, los que usa el personaje que más necesita
const mochila=(sol,ts='pa sl pi sa re gm E I')=>{const n=(l,t)=>l.reduce((a,x)=>a+(x.t===t)+n(x.b||[],t)+n(x.e||[],t),0),o={};for(const t of ts.split(' ')){const m=Math.max(n(sol[0],t),n(sol[1],t));if(m)o[t]=m}return o};
const justo=o=>({...o,tope:mochila(o.sol)});

// ---------- Pichincha
MAS('p1',1,'Las manivelas piden 16 y 24 vueltas, el camino dobla y solo hay tres teclas. Tienes un solo «dar vuelta».',['¿Qué acciones pueden compartir tecla para que sobre una para la manivela?','El número de «repetir» es distinto para cada uno. Si te pasas, no hay problema; si te falta, se regresa.'],
 {giros:[16,24],tope:{gm:1},teclas:[['KeyD','KeyW','KeyQ'],['ArrowRight','ArrowDown','KeyL']],v:[{m:'. . . . 1 1M 1b 1k/. 1t . . 1b . . ./1K 1b 1g 1 1 . . ./. . . . . . . ./1S 1b 1m 1 1 . . ./. . . . 1b . 1t ./. 1f . . 1G 1 1 1s'}],
 sol:[[K('KeyD',mv('der',5),re()),K('KeyW',mv('fon',5),re()),K('KeyQ',Re(16,gm()))],[K('ArrowRight',mv('der',5),re()),K('ArrowDown',mv('fre',5),re()),K('KeyL',Re(24,gm()))]],
 guion:[[0,'m','KeyD','x',2],[0,'t','KeyQ'],[0,'m','KeyD','x',4],[1,'m','ArrowRight','x',4],[1,'m','ArrowDown','z',6],[1,'t','KeyL'],[0,'m','KeyW','z',0],[0,'m','KeyD','x',7],[1,'m','ArrowRight','x',7]]});
{const k=[K('KeyE',Re(3,pa('der'),re()),pa('der'),Mk('g'),Re(15,gm()),en('listo')),V('ya crucé',Re(3,pa('der'),Mk('H'),pa('fon')))],
 s=[V('listo',Re(4,pa('der'),Mk('h'),pa('der'),re()),pa('fre'),Mk('G'),Re(11,gm()),en('ya crucé'),Re(2,pa('der')))];
MAS('p1',2,'Un solo toque: caminar, recoger, girar y avisar. Cada puente aparece recién con la última vuelta.',['Busquen qué pedazos del camino se repiten y escriban cada uno una sola vez.','Cada bloque está contado: si no alcanza, hay un grupo más grande que se repite.'],
 justo({...UNA,giros:[15,11],teclas:[['KeyE'],[]],palR:[['K','V','pa','re','gm','en','R'],['V','pa','re','gm','en','R']],...pasos(k,s),guion:[[0,'t','KeyE']]}))}
{const k=[K('KeyD',Re(3,sa(4),pa('der'),pa('der')),Mk('p')),K('KeyE',pa('der'),Mk('M'),Re(2,sa(4),pa('fon'),sa(4),pa('der')))],
 s=[K('ArrowRight',pa('der'),Mk('m'),Re(3,sa(7),pa('der')),Mk('q')),K('Enter',Re(3,pa('der'),pa('fre')))];
MAS('p2',1,'Gradas que doblan. Cada tecla sirve una sola vez, y en cada tramo hay un grupo que se repite.',['Di en voz alta cada paso del tramo. ¿Desde dónde empieza a sonar igual?','Un grupo puede tener dos saltos y dos pasos en direcciones distintas.'],
 {teclas:[['KeyD','KeyE'],['ArrowRight','Enter']],...(o=>({...o,tope:mochila(o.sol)}))(pasos(k,s)),guion:[[0,'t','KeyD'],[1,'t','ArrowRight'],[0,'t','KeyE'],[1,'t','Enter']]})}
{const k=[K('KeyD',Re(3,sa(4),pa('der'),sa(4),pa('der'),pa('fon')),Mk('p')),K('KeyE',pa('der'),Mk('M'),Re(3,pa('fre'),Mk(-1),pa('der')))],
 s=[K('ArrowRight',pa('der'),Mk('m'),Re(2,sa(7),pa('der'),pa('fre'),sa(4),pa('der')),Mk('q')),K('Enter',Re(2,pa('der'),Mk(-1),pa('fre'),Mk(-1),pa('der')))];
MAS('p2',2,'Suben, doblan y vuelven a bajar. Los bloques están contados: ni uno más.',['Para bajar una grada no hace falta saltar.','El grupo que se repite puede ser largo. Cópienlo en papel y táchenlo cada vez que aparece en el camino.'],
 {teclas:[['KeyD','KeyE'],['ArrowRight','Enter']],...(o=>({...o,tope:mochila(o.sol)}))(pasos(k,s,{aire:0})),guion:[[0,'t','KeyD'],[1,'t','ArrowRight'],[0,'t','KeyE'],[1,'t','Enter']]})}
MAS('p3',1,'La rueda de abajo está detrás de una reja y ahora pide 16 vueltas. ¿Quién queda encerrado y quién lo saca?',['Abajo, alguien pisa la placa para que el otro llegue a la rueda.','Arriba hay otra placa amarilla. Antes de bajar la cabina, piensen en su compañero.'],
 {vt:16,tope:{gm:1},v:[{m:'. 1l . . . . . 7l 7 7p/1f 1m . . . . . 7 7 7t/1K 1 1a . . . 7A 7 7b 7k/1S 1p . . . . . 7 7b 7s'}],
 sol:suma(SINSALTO,[K('KeyQ',en('sube')),V('sube',Re(16,gm()))],[K('KeyL',en('sube')),V('sube',Re(16,gm()))]),
 guion:[[1,'ir',1,3],[0,'ir',1,2],[0,'ir',1,0],[1,'ir',1,2],[1,'ir',2,2],[1,'t','KeyL',5],['f',S=>S.bal.lado===1&&!S.bal.mov],[1,'ir',8,2],[1,'t','KeyP',5],[1,'ir',8,0],[1,'ir',9,0],[0,'ir',1,2],[1,'ir',7,0],[0,'t','KeyQ',5],['f',S=>S.bal.lado===0&&!S.bal.mov],[0,'ir',2,2],[0,'t','KeyQ',5],['f',S=>S.bal.lado===1&&!S.bal.mov],[1,'ir',7,3],[1,'ir',8,3],[1,'t','KeyP',5],[1,'ir',9,3],[0,'ir',9,2]]});
MAS('p3',2,'Tres viajes de la cabina con un solo toque de Sisa. Nadie maneja: todo sale con mensajes.',['¿Quién gira la rueda en cada viaje? ¿Desde abajo o desde arriba?','El aviso de «ya llegó» va después de las vueltas, no adentro.'],
 {...UNA,vt:12,tope:{gm:2},msg:['listo','sube','ya llegó','te la mando','ya subí','llegaste'],teclas:[[],['KeyP']],palR:[['V','pa','en','gm','R'],['K','V','pa','en','gm','R']],
 v:[{m:'1f 1l . . . . . 7l 7k/1K 1 1a . . . 7A 7 7f/. 1 . . . . . 7 7s/. 1S . . . . . . .'}],
 sol:[[V('listo',Re(2,pa('der')),en('sube')),V('ya llegó',pa('der'),pa('fon'),Re(12,gm()),en('te la mando')),V('ya subí',Re(12,gm()),en('llegaste'),pa('der'))],[K('KeyP',Re(3,pa('fon')),en('listo')),V('sube',Re(12,gm()),en('ya llegó')),V('te la mando',Re(2,pa('fre'),),pa('fon'),pa('der'),en('ya subí')),V('llegaste',pa('der'),pa('fre'),pa('der'))]],guion:[[1,'t','KeyP']]});
{const k=[K('KeyE',Re(12,gm()),en('listo')),V('ya crucé',Re(3,sa(4),pa('der'),Mk('H'),pa('fon')))],s=[V('listo',Re(3,pa('der'),Mk('h'),pa('fre')),Re(9,gm()),en('ya crucé'))];
MAS('p4',1,'Los caminos doblan y las manivelas piden 12 y 9. Un solo toque, como antes.',['¿Qué parte se repite y qué parte se hace una sola vez al final?','En cada grupo hay dos pasos en direcciones distintas.'],
 (o=>{o.v[0].m=o.v[0].m.replace('1K','1u').replace('1s','1v');return{giros:[12,9],...o,tope:mochila(o.sol),guion:[[0,'t','KeyE']]}})(pasos(k,s)))}
{const k=[K('KeyE',Re(2,pa('der'),re()),pa('fre'),Mk('g'),Re(14,gm()),en('listo')),V('ya crucé',Re(2,sa(4),pa('der'),Mk('H'),pa('der'),re()),pa('fon'),pa('der'))],
 s=[V('listo',Re(3,pa('der'),Mk('h'),pa('der'),pa('fre')),re(),pa('der'),Mk('G'),Re(10,gm()),en('ya crucé'),Re(2,sa(4),pa('der')))];
MAS('p4',2,'Cinco grupos que se repiten y varias cosas que van solo una vez. ¿Qué va adentro y qué va afuera?',['Marquen en el dibujo dónde termina cada grupo. Lo que queda suelto va afuera.','Si algo se recoge una sola vez al final, no puede estar dentro del grupo.'],
 justo({giros:[14,10],palR:[['K','V','sa','pa','re','en','gm','R'],['V','sa','pa','re','en','gm','R']],...pasos(k,s),guion:[[0,'t','KeyE']]}))}
MAS('p5',1,'La manivela de Sisa está detrás de una reja y pide 18 vueltas. La rueda pide 12. Hay un solo «repetir» para cada uno.',['Un mismo programa puede servir en la rueda y en la manivela. ¿Con qué número alcanza para las dos?','Kipu abre la reja de abajo desde arriba. Que no se vaya de la placa antes de tiempo.'],
 {vt:12,giros:[18,18],tope:{gm:1,R:1},v:[{m:'1f 1l . . . . . . 7q . . . ./1K 1 1a . . . . 7A 7 7m 7l 8 9k/1t 1S . . . . . . 7b . . 8 9s/1g 1M . . . . . . . . . . ./. 1b . . . . . . . . . . .'}],
 sol:suma(TODO,[K('KeyQ',en('sube')),V('sube',Re(18,gm()))],[K('KeyL',en('sube')),V('sube',Re(18,gm()))]),
 guion:[[1,'ir',1,0],[0,'ir',2,1],[0,'t','KeyQ',5],['f',S=>S.bal.lado===1&&!S.bal.mov],['f',S=>!S.hilos[1].length],[0,'ir',8,1],[0,'ir',8,0],[1,'ir',1,3],[1,'ir',1,4],[1,'t','KeyP',5],[1,'ir',1,3],[1,'ir',0,3],[0,'t','KeyQ',5],['f',S=>S.pal[0]],['f',S=>!S.hilos[1].length],[1,'ir',1,3],[1,'ir',1,1],[0,'ir',8,2],[0,'t','KeyE',5],[0,'ir',8,1],[0,'ir',10,1],[1,'t','KeyL',5],['f',S=>S.bal.lado===0&&!S.bal.mov],['f',S=>!S.hilos[0].length],[1,'ir',2,1],[1,'t','KeyL',5],['f',S=>S.bal.lado===1&&!S.bal.mov],['f',S=>!S.hilos[0].length],[0,'salta',11,1],[0,'salta',12,1],[1,'ir',10,1],[1,'salta',11,1],[1,'ir',11,2],[1,'salta',12,2]]});
MAS('p5',2,'La subida completa con un solo toque de Sisa: dos ruedas, una manivela y las gradas. Seis avisos.',['Dibujen una tabla con dos columnas, Kipu y Sisa, y escriban cada escena en orden.','¿Quién puede seguir trabajando mientras el otro viaja?'],
 {...UNA,vt:12,giros:[9,9],tope:{gm:2},msg:['listo','sube','abierto','te la mando','ya subí','llegaste'],teclas:[[],['KeyP']],palR:[['V','pa','sa','en','gm','R'],['K','V','pa','sa','en','gm','R']],
 v:[{m:'. 1l . . . . . . . . . ./1K 1 1a . . . 7A 7 7m 7l 8 9k/. 1S . . . . . 7f . . 8s ./1g 1 . . . . . . . . . .'}],
 sol:[[V('listo',Re(2,pa('der')),en('sube')),V('abierto',Re(3,pa('der')),en('te la mando'),Re(12,gm()),en('ya subí')),V('llegaste',Re(12,gm()),en('listo'),Re(2,sa(4),pa('der')))],
  [K('KeyP',Re(2,pa('fon')),en('listo')),V('sube',Re(12,gm()),Re(3,pa('fre')),pa('izq'),Re(9,gm()),en('abierto')),V('ya subí',pa('der'),Re(2,pa('fon')),pa('der'),en('llegaste')),V('listo',Re(3,pa('der')),sa(4),pa('der'),pa('fre'))]],guion:[[1,'t','KeyP']]});

// ---------- Chimborazo
const UN_TOQUE={...UNA,traba:1,cuerda:0,teclas:[['KeyE'],[]],guion:[[0,'t','KeyE']]},dosPal=(...t)=>[['K','V',...t,'en','R'],['V',...t,'en','R']];
// Tres versiones de un nivel: T recibe un número distinto cada vez y devuelve los tramos de cada personaje
const tres=(T,o={})=>[1,2,3].map(q=>{const[a,b]=T(q);return{m:junta(senda(a,'K','k',o.h||1,o.tope),senda(b,'S','s',o.h||1,o.tope),o.aire??1)}});
// Escalera: una casilla por dirección, con las sorpresas repartidas
const reparte=(dirs,letras,q)=>tramo(dirs.length,letras,q,1).map((c,i)=>[dirs[i],[c]]),veces2=(n,...d)=>Array(n).fill(d).flat(),BR=['h','h'];
const HI=d=>[Si('hielo',d,pi(d)),pa(d)],GRIE=(d,b=[pa(d)])=>SN('grieta',d,[sl(d)],b);
{const sol=[[K('KeyE',Re(7,...HI('der')),Re(5,...HI('fre')),en('listo'))],[V('listo',Re(5,...HI('der')),Re(6,...HI('fre')))]];
MAS('k1',1,'Un solo toque y caminos que doblan. El hielo cambia de lugar, pero las esquinas no.',['La pregunta también tiene dirección: ¿hacia dónde mira el sensor después de la esquina?','Cuenten las casillas de cada lado: romper hielo no avanza.'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('pa','pi','I'),v:tres(q=>[[['der',tramo(7,'zzz',q,1)],['fre',[...tramo(4,'zz',q+5,1),'p']]],[['der',[...BR,...tramo(3,'z',q+9,1)]],['fre',tramo(6,'zzz',q+13,1)]]]),sol})}
{const sol=[[K('KeyE',Re(5,...HI('der'),...HI('fre')),en('listo'))],[V('listo',Re(2,pa('der')),Re(4,...HI('fre'),...HI('der'),pa('der')))]];
MAS('k1',2,'La escalera de hielo: puede haber hielo en cualquier casilla y casi no hay bloques.',['No sirve un «repetir» por cada lado: la escalera dobla en cada paso. ¿Qué grupo se repite?','Dentro del grupo van dos preguntas, cada una con su dirección.'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('pa','pi','I'),v:tres(q=>[[...reparte([...veces2(5,'der','fre')].slice(0,9),'zzzz',q),['fre',['p']]],[['der',BR],...Array.from({length:4},(_,i)=>[['fre',[(q+i)%2?'z':'']],['der',[(q*i)%3!==1?'z':'','']]]).flat()]],{tope:''}),sol})}
{const sol=[[K('KeyE',Re(6,GRIE('der')),Re(4,GRIE('fre')),en('listo'))],[V('listo',Re(5,GRIE('der')),Re(5,GRIE('fre')))]];
MAS('k2',1,'Un solo toque, caminos que doblan y grietas tapadas a los dos lados de la esquina.',['Un salto largo avanza dos casillas. ¿Cuántas veces hay que repetir, si en cada lado hay siempre dos grietas?','Después de la esquina cambia la dirección de todo: la pregunta, el paso y el salto.'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('pa','sl','I','E'),v:tres(q=>[[['der',tramo(8,'xx',q)],['fre',[...tramo(5,'xx',q+3),'p']]],[['der',[...BR,...tramo(4,'x',q+6)]],['fre',tramo(7,'xx',q+8)]]]),sol})}
{const par=(q,d,i)=>[d,[['1011','0110','1101','0101'][(q+(d==='fre'))%4][i]==='1'?'x':'','']],sol=[[K('KeyE',Re(4,GRIE('der',[pa('der'),pa('der')]),pa('fre')),en('listo'))],[V('listo',Re(2,pa('der')),Re(3,GRIE('fre',[pa('fre'),pa('fre')]),GRIE('der',[pa('der'),pa('der')])))]];
MAS('k2',2,'Grietas en una escalera. Cada escalón mide dos casillas y la primera puede estar rota.',['Si hay grieta, un salto largo pasa el escalón completo. ¿Y si no hay? ¿Cuántos pasos hacen lo mismo?','Los dos caminos del «si» tienen que terminar en la misma casilla.'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('pa','sl','I','E'),v:tres(q=>[Array.from({length:4},(_,i)=>[par(q,'der',i),['fre',[i===3?'p':'']]]).flat(),[['der',BR],...Array.from({length:3},(_,i)=>[par(q+1,'fre',i),par(q,'der',i+1)]).flat()]],{tope:''}),sol})}
{const sol=[[K('KeyE',en('listo'),Re(5,GRIE('der')),Re(6,...HI('der')))],[V('listo',Re(6,...HI('der')),Re(4,GRIE('der')))]];
MAS('k3',1,'A mitad del camino cambian los problemas: donde había grietas, ahora hay hielo, y al revés. Siguen atados.',['Son dos partes. ¿Cuántas casillas tiene cada una y qué se pregunta ahí?','Cada parte termina en una casilla segura. Cuenten los saltos: valen por dos casillas.'],
 {tope:mochila(sol),guion:[[0,'t','KeyE']],v:tres(q=>[[['der',[...tramo(7,'xx',q),...tramo(6,'zzz',q+4,1)]]],[['der',[...tramo(6,'zzz',q+7,1),...tramo(6,'xx',q+9)]],['der',['']]]],{h:2}).map(v=>({m:v.m.replace(/2 2s/,'2s 2r')})),sol})}
{const sol=[[K('KeyE',Re(5,GRIE('der')),Re(6,...HI('fre')),en('listo')),V('ya crucé',Re(4,GRIE('der')))],[V('listo',Re(2,pa('der')),Re(5,...HI('fre')),en('ya crucé'),Re(5,GRIE('der')))]];
MAS('k3',2,'Tres tramos para Kipu y dos relevos. Cada tramo tiene su problema, y el último puente lo pone Sisa.',['Dividan el camino en tramos y escriban qué se pregunta en cada uno.','Kipu no puede preguntar por grietas donde todavía no está el puente: el sensor ve un vacío.'],
 {...UN_TOQUE,tope:mochila(sol),v:tres(q=>[[['der',tramo(7,'xx',q)],['fre',[...tramo(5,'zz',q+4,1),'p']],['der',['H',...tramo(5,'xx',q+2)]]],[['der',BR],['fre',[...tramo(4,'zz',q+7,1),'q']],['der',tramo(7,'xx',q+9)]]],{aire:0}),sol})}
// Un sendero que avanza a la derecha y dobla m veces de n hacia el otro lado
const dobla=(n,m,d,q,fin='')=>{const r=suerte(q*104729);for(;;){const s=Array(n).fill('der');let k=0;while(k<m){const i=1+Math.floor(r()*(n-2));if(s[i]==='der'){s[i]=d;k++}}if(s[0]==='der')return s.map((e,i)=>[e,[i===n-1?fin:'']])}},SIGO=d=>SN('grieta','der',[pa(d)],[pa('der')]);
{const sol=[[V('listo',Re(12,SIGO('fon')),en('ya crucé'))],[K('KeyP',Re(9,SIGO('fre')),en('listo')),V('ya crucé',Re(4,SIGO('fre')))]];
MAS('k4',1,'El sendero es más largo y cambia siempre. Primero sale Sisa, después cruza Kipu y al final Sisa termina.',['Son 12 pasos para Kipu. Sisa hace 9, espera y hace 4 más.','Un puente que todavía no existe se ve como un vacío. ¿Quién debe avisar y cuándo?'],
 {...UN_TOQUE,teclas:[[],['KeyP']],guion:[[1,'t','KeyP']],tope:{pa:4},v:tres(q=>{const a=dobla(12,5,'fon',q,'q'),b=[...dobla(9,4,'fre',q+7,'p'),['der',['H']],...dobla(3,1,'fre',q+2)];a[0][1][0]='h';return[a,b]},{tope:'',aire:0}).map(v=>({m:v.m})),sol})}
{const sol=[[V('listo',Re(7,SIGO('fon')),Re(7,SIGO('fre')),en('ya crucé'))],[K('KeyP',Re(6,SIGO('fre')),Re(6,SIGO('fon')),en('listo')),V('ya crucé',Re(4,SIGO('fon')))]];
MAS('k4',2,'Los senderos suben y después bajan. En la mitad cambia hacia dónde dobla el camino.',['En la primera mitad, si no hay piso a la derecha, el camino sigue para un lado; en la segunda, para el otro.','La mitad siempre queda en el mismo paso. Cuéntenlo en las tres versiones.'],
 {...UN_TOQUE,teclas:[[],['KeyP']],guion:[[1,'t','KeyP']],tope:{pa:6},v:tres(q=>{const a=[...dobla(7,3,'fon',q),...dobla(7,3,'fre',q+4)],b=[...dobla(6,2,'fre',q+7),...dobla(6,2,'fon',q+3,'p'),['der',['H']],...dobla(3,1,'fon',q+2)];a[0][1][0]='h';a[13][1][0]='q';return[a,b]},{tope:'',aire:0}),sol})}
const EXPL=d=>SN('grieta',d,[sl(d)],[...HI(d)]);
// Añade gradas al final de un camino
const sube=(C,fin,...g)=>{const u=C[C.length-1];let[x,z]=u,h=+u[2][0];g.forEach(([d,k])=>{const[a,b]=DIR[d];x+=a;z+=b;h+=k;C.push([x,z,String(h)])});C[C.length-1][2]=h+fin;return C};
{const sol=[[K('KeyE',Re(7,EXPL('der')),Re(5,EXPL('fre')),en('listo'),Re(2,sa(4),pa('der')))],[V('listo',Re(5,EXPL('der')),Re(6,EXPL('fre')),Re(3,sa(4),pa('der')))]];
MAS('k5',1,'Grietas y hielo en un camino que dobla, y gradas al final. Un solo toque.',['¿Cuántas repeticiones necesita cada lado? En cada uno hay siempre dos grietas; el hielo no cambia la cuenta.','Después de la esquina, todo el grupo cambia de dirección.'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('sa','pa','sl','pi','I','E'),v:[1,2,3].map(q=>({m:junta(sube(senda([['der',tramo(9,'xxzz',q)],['fre',[...tramo(6,'xxz',q+3),'p']]],'K','',1,''),'k',['der',1],['der',1]),sube(senda([['der',[...BR,...tramo(4,'xz',q+5)]],['fre',tramo(8,'xxzz',q+8)]],'S','',1,''),'s',['der',1],['der',1],['der',1]),0)})),sol})}
{const sol=[[K('KeyE',Re(6,EXPL('der')),en('listo')),V('ya crucé',Re(4,EXPL('fre')),Re(3,sa(4),pa('der'),pa('fre')))],[V('listo',Re(2,pa('der')),Re(5,EXPL('fre')),en('ya crucé'),Re(5,EXPL('der')),Re(2,sa(7),pa('der')))]];
MAS('k5',2,'La cumbre completa: dos relevos, grietas y hielo en todas partes, y gradas distintas para cada uno.',['Escriban el programa por tramos y prueben uno por uno con Reiniciar.','Las gradas de Sisa son el doble de altas; las de Kipu doblan en cada escalón.'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('sa','pa','sl','pi','I','E'),v:[1,2,3].map(q=>({m:junta(sube(senda([['der',[...tramo(7,'xxzz',q),'p']],['fre',['H',...tramo(5,'xxz',q+3)]]],'K','',1,''),'k',...veces2(3,['der',1],['fre',0])),sube(senda([['der',BR],['fre',[...tramo(6,'xxz',q+5),'q']],['der',tramo(7,'xxz',q+8)]],'S','',1,''),'s',['der',2],['der',2]),0)})),sol})}

// ---------- Tungurahua
const COS=(d,...m)=>[...m,SiC(Y({...At('madura')},At('gusano',1)),re())],OL=(d,b=[pa(d)])=>{const q=s=>({s,no:0,d});return SNC(O(q('grieta'),q('lava')),[sl(d)],b)},CO=()=>SiC(Y(At('madura'),At('gusano',1)),re());
{const sol=[[K('KeyE',Re(6,pa('der'),CO()),Re(5,pa('fre'),CO()),en('listo'))],[V('listo',Re(7,pa('der'),CO()),Re(4,pa('fre'),CO()))]];
MAS('t1',1,'El huerto dobla y hay más fruta. Maduros y sin gusano, como siempre. Los bloques están contados.',['¿Qué cambia después de la esquina y qué sigue igual?','La pregunta de cosechar mira la casilla donde está el personaje, no la de adelante.'],
 {...UN_TOQUE,tope:mochila(sol),v:tres(q=>[[['der',tramo(6,'bbWB',q)],['fre',[...tramo(4,'bU',q+3),'p']]],[['der',[...tramo(3,'bW',q+6),...BR,...tramo(2,'b',q)]],['fre',tramo(4,'bBU',q+8)]]]),sol})}
{const sol=[[K('KeyE',Re(4,pa('der'),CO(),sa(4),pa('der'),CO(),pa('fre'),CO()),en('listo'))],[V('listo',Re(2,pa('der')),Re(4,sa(4),pa('fre'),CO(),pa('der'),CO()))]],
 huerto=(q,l,n,arr,ini,fin,pre)=>{const C=[[0,0,'1'+ini]];let x=0,z=0,h=1;const r=suerte(q*7919+n);pre.forEach(o=>{x++;C.push([x,z,h+o])});for(let i=0;i<n;i++)l.forEach((d,j)=>{x+=DIR[d][0];z+=DIR[d][1];if(j===arr)h++;C.push([x,z,h+(r()<.62?'bWBUb'[Math.floor(r()*5)]:'')])});C[C.length-1][2]=h+fin;return C};
MAS('t1',2,'El huerto en terrazas: cada escalón tiene una grada y dos o tres casillas donde puede haber fruta.',['Busca el escalón que se repite: ¿cuántos pasos tiene y en cuál hay que saltar?','La fruta puede estar en cualquier casilla del escalón. ¿Después de qué pasos hay que preguntar?'],
 {...UN_TOQUE,tope:mochila(sol),palR:dosPal('sa','pa','re','I'),v:[1,2,3].map(q=>{const a=huerto(q,['der','der','fre'],4,1,'K','k',[]),b=huerto(q+20,['fre','der'],4,0,'S','s',BR);a[a.length-2][2]=a[a.length-2][2][0]+'p';return{m:junta(a,b,1)}}),sol})}
{const sol=[[K('KeyE',Re(6,OL('der')),Re(4,OL('fre')),en('listo'))],[V('listo',Re(5,OL('der')),Re(5,OL('fre')))]];
MAS('t2',1,'Lava y grietas en un camino que dobla. Los dos van sueltos, pero uno le abre el paso al otro.',['Cada lado tiene dos peligros. ¿Cuántas veces hay que repetir?','Las dos preguntas del «o» tienen dirección. ¿Cambiaste las dos en la esquina?'],
 {...UN_TOQUE,tope:mochila(sol),v:tres(q=>[[['der',tramo(8,'xL',q)],['fre',[...tramo(5,'xL',q+3),'p']]],[['der',[...BR,...tramo(4,'L',q+6)]],['fre',tramo(7,'xL',q+8)]]]),sol})}
{const ab2=(q,d,i)=>[d,[['x','L',''][(q*2+i*i+i)%3],'']],sol=[[K('KeyE',Re(4,OL('der',[pa('der'),pa('der')]),pa('fre')),en('listo')),V('ya crucé',Re(3,OL('der')))],[V('listo',Re(2,pa('der')),Re(3,OL('fre',[pa('fre'),pa('fre')]),OL('der',[pa('der'),pa('der')])),en('ya crucé'))]];
MAS('t2',2,'La ladera en escalones: cada uno mide dos casillas y la primera puede tener lava o estar rota.',['Los dos caminos del «si» tienen que llegar a la misma casilla.','Kipu espera al final: el último puente lo pone Sisa y después todavía hay peligros.'],
 {...UN_TOQUE,tope:mochila(sol),v:tres(q=>[[...Array.from({length:4},(_,i)=>[ab2(q,'der',i),['fre',[i===3?'p':'']]]).flat(),['der',['H',...tramo(3,q%2?'x':'L',q)]]],[['der',BR],...Array.from({length:3},(_,i)=>[ab2(q+1,'fre',i),ab2(q,'der',i+1)]).flat().map(([d,s],i)=>[d,i===5?[s[0],'q']:s])]],{tope:'',aire:0}),sol})}
// Tarabita: K0 y K1 son lo que hay antes y después del cable, y S el camino de Sisa
const cable=(K0,K1,S,viento)=>{const a=['1K',...K0,'1a','.','.','.','.','1A',...K1,'1k','1r'],b=['1S','1j',...S,'1s','1r'],n=Math.max(a.length,b.length),f=l=>[...l,...Array(n-l.length).fill('.')].join(' ');return{m:[f(a),f([]),f([]),f(b)].join('/'),viento}},VIENTO=[[12,48,41,24,52,18,44,31,14],[36,52,19,44,55,16,41,27,33],[38,17,46,35,14,50,43,26,21]],W3=t=>t.split(' ');
{const sol=[[K('KeyE',en('listo'),Re(9,EH(At('grieta',1)),pa('der')))],[V('listo',pa('der'),EH(Y(At('cargada'),At('viento',0,20))),so(),Re(6,EH(At('reja',1)),pa('der')))]];
MAS('t3',1,'El viento está más bravo: la tarabita solo sale con menos de 20. Y Sisa tiene dos rejas en su camino.',['Kipu abre las dos rejas en momentos distintos. ¿Cuándo tiene que preguntar Sisa?','Preguntar antes de cada paso también se puede repetir.'],
 {tar:20,traba:1,v:[[W3('1 1'),W3('1 1p 1 1 1q'),W3('1m 1 1M 1')],[W3('1'),W3('1 1 1p 1 1 1q'),W3('1 1m 1M 1')],[W3('1 1 1'),W3('1p 1 1 1q'),W3('1m 1 1 1M')]].map((q,i)=>cable(...q,VIENTO[i])),tope:mochila(sol,'pa so gm'),sol,guion:[[0,'t','KeyE']]})}
{const at=(s,no=0,n)=>At(s,no,n),sol=[[K('KeyE',en('listo'),Re(10,EH(Y(at('grieta',1),at('reja',1))),pa('der')))],[V('listo',pa('der'),EH(Y(at('cargada'),at('viento',0,25))),so(),Re(6,EH(at('reja',1)),pa('der')))]];
MAS('t3',2,'Ahora las rejas se turnan: Kipu abre la de Sisa y Sisa abre la de Kipu. Nadie sabe cuánto va a tardar el otro.',['¿Qué dos cosas tienen que ser ciertas para que Kipu pueda dar el siguiente paso?','Un solo «repetir» con una buena pregunta sirve para el cable, el piso y la reja.'],
 {tar:25,traba:1,tope:mochila(sol,'pa so'),v:[[W3('1 1'),W3('1 1p 1 1M 1 1'),W3('1m 1 1q 1')],[W3('1'),W3('1p 1 1 1 1 1M 1'),W3('1 1m 1 1q')],[W3('1 1 1'),W3('1 1 1p 1M 1'),W3('1 1m 1q 1')]].map((q,i)=>cable(...q,VIENTO[2-i])),sol,guion:[[0,'t','KeyE']]})}
{const sol=[[K('KeyE',Re(7,OL('der'),CO()),Re(6,OL('fre'),CO()),en('listo'))],[V('listo',Re(6,OL('der'),CO()),Re(5,OL('fre'),CO()))]];
MAS('t4',1,'El huerto dobla. Lava, grietas y fruta a los dos lados de la esquina.',['¿Cuántas casillas tiene cada lado? Resten una por cada salto largo.','Solo las preguntas del camino tienen dirección. La de la fruta, no.'],
 {...UN_TOQUE,tope:mochila(sol),v:tres(q=>[[['der',tramo(9,'xLbbW',q)],['fre',[...tramo(6,'xbU',q+3),'p']]],[['der',[...BR,...tramo(5,'Lb',q+6)]],['fre',tramo(7,'xLbB',q+8)]]]),sol})}
{const sol=[[K('KeyE',Re(5,OL('der'),CO()),Re(5,OL('fre'),CO()),en('listo')),V('ya crucé',Re(5,OL('der'),CO()))],[V('listo',Re(2,pa('der')),Re(5,OL('fre'),CO()),en('ya crucé'),Re(6,OL('der'),CO()))]];
MAS('t4',2,'Tres tramos, dos relevos y fruta en todas partes. Si se olvidan de una sola, no ganan.',['Kipu trabaja en dos momentos: antes y después de que Sisa le ponga el puente.','Prueben tramo por tramo. ¿Cuántas repeticiones pide cada uno?'],
 {...UN_TOQUE,tope:mochila(sol),v:tres(q=>[[['der',tramo(7,'xLbB',q)],['fre',[...tramo(5,'xb',q+3),'p']],['der',['H',...tramo(5,'Lbb',q+9)]]],[['der',BR],['fre',[...tramo(5,'xbW',q+6),'q']],['der',tramo(8,'xLbbU',q+8)]]],{aire:0}),sol})}
{const sol=[[K('KeyE',en('listo'),pa('der'),pa('der'),EH(At('grieta',1)),Re(9,OL('der')))],[V('listo',pa('der'),EH(Y(At('cargada'),At('viento',0,20))),so(),EH(At('reja',1)),Re(10,OL('der')))]];
MAS('t5',1,'Un Pailón más largo: más lava, más grietas y la tarabita solo sale con el viento a menos de 20.',['Después de la cabina, el camino de los dos es la misma clase de problema. ¿Tienen que contar igual?','Sisa espera la reja una sola vez. Después ya no hay nada que esperar.'],
 {tar:20,traba:1,tope:mochila(sol,'sl E so'),v:[1,2,3].map(q=>cable(['1'],[...tramo(9,'xLx',q).map(c=>'1'+c),'1p'],['1m','1',...tramo(9,'LxL',q+4).map(c=>'1'+c)],VIENTO[q-1])),sol,guion:[[0,'t','KeyE']]})}
{const sol=[[K('KeyE',en('listo'),pa('der'),pa('der'),EH(At('grieta',1)),Re(9,OL('der'),CO()))],[V('listo',pa('der'),EH(Y(At('cargada'),At('viento',0,25))),so(),EH(At('reja',1)),Re(9,OL('der'),CO()))]];
MAS('t5',2,'Todo Tungurahua en un solo toque: tarabita, viento, lava, grietas y guaytambos maduros sin gusano.',['Tres clases de preguntas: para esperar, para avanzar y para cosechar. ¿Dónde va cada una?','Escriban primero el programa que solo cruza. Cuando funcione, agreguen la cosecha.'],
 {tar:25,traba:1,todas:1,fruta:'Guaytambos',sens:['grieta','lava','madura','gusano','reja','cargada','viento'],palR:[['K','V','pa','sl','re','en','R','I','E','eh'],['V','pa','sl','so','re','en','R','I','E','eh']],tope:mochila(sol,'sl E so I re'),v:[1,2,3].map(q=>cable(['1'],[...tramo(9,'xLbbU',q).map(c=>'1'+c),'1p'],['1m','1',...tramo(8,'xLbWb',q+4).map(c=>'1'+c)],VIENTO[3-q])),sol,guion:[[0,'t','KeyE']]})}
