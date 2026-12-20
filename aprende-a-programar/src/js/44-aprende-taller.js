"use strict";
/* =========================================================
   APRENDE · TALLER DE EJERCICIOS CON BLOQUES (pedido del profesor, diciembre 2026)
   Cada lección de Aprende (43-aprende.js) tiene 2 ejercicios que se PROGRAMAN con
   el mismo editor de bloques del juego y se ven en una pantallita: una pista de
   casillas numeradas con el robot, rocas, la ⭐, puertas, botones, gemas o un faro.
   Es un «juego» más del motor (GAME='apr'), oculto en la portada: se abre desde
   la pestaña «🧩 Ejercicios» de cada lección y al ganar vuelve a la lección.
   Ganar un ejercicio cuenta en la nota de la lección (store.done[id], se sube con el grupo).
   ========================================================= */

/* --- bloques del taller --- */
const AP_BOTONES=[['A','🔴 A'],['B','🔵 B']];
Object.assign(DEFS,{
  ap_paso:{cat:'mo',parts:['dar un paso ➡']},
  ap_saltar:{cat:'mo',parts:['saltar una casilla 🦘']},
  ap_avanzar:{cat:'mo',parts:['avanzar',{k:'n',type:'num',def:2},'pasos']},
  ap_luz_on:{cat:'ac',parts:['encender la luz 💡']},
  ap_luz_off:{cat:'ac',parts:['apagar la luz']},
  ap_abrir:{cat:'ac',parts:['abrir la puerta 🚪']},
  ap_cerrar:{cat:'ac',parts:['cerrar la puerta']},
  ap_recoger:{cat:'ac',parts:['recoger la gema 💎']},
  ap_codigo:{cat:'ac',parts:['escribir el código',{k:'n',type:'num',def:0}]},
  ap_roca:{cat:'se',bool:true,parts:['¿roca delante?']},
  ap_pared:{cat:'se',bool:true,parts:['¿pared delante?']},
  ap_meta:{cat:'se',bool:true,parts:['¿llegué a la ⭐?']},
  ap_gema:{cat:'se',bool:true,parts:['¿hay gema aquí?']},
  ap_boton:{cat:'se',bool:true,parts:['¿botón',{k:'b',type:'apboton',def:'A'},'pisado?']},
  ap_oscuro:{cat:'se',bool:true,parts:['¿está oscuro?']},
  ap_numa:{cat:'se',rep:true,parts:['número 🅰️']},
  ap_numb:{cat:'se',rep:true,parts:['número 🅱️']},
});
for(const k of ['ap_paso','ap_saltar','ap_avanzar','ap_luz_on','ap_luz_off','ap_abrir','ap_cerrar','ap_recoger','ap_codigo','ap_roca','ap_pared','ap_meta','ap_gema','ap_boton','ap_oscuro','ap_numa','ap_numb']) ORDER.push(k);

/* --- los 16 ejercicios (2 por lección; world = id de la lección = id del mundo de Robo Misiones) --- */
const AP_COMUN=['inicio'];
const AP_DEF={players:1,noKeys:true,zone:'nivel',chips:[],sinMapa:true};
const apRocas=(desde,hasta,n)=>{ // n rocas al azar entre dos casillas, separadas por 3 o más (así cabe saltar y dar un paso)
  for(let vez=0;vez<200;vez++){ const r=[]; for(let c=desde;c<=hasta;c++) if(!r.length||c-r[r.length-1]>=3) if(Math.random()<0.45) r.push(c);
    if(r.length===n) return r; }
  const r=[]; for(let k=0;k<n;k++) r.push(desde+k*3); return r;
};
const APLEVELS=[
 /* 1. Pradera · eventos, secuencia y parámetros */
 {world:'pradera',id:'ap_pr1',title:'Una roca en el camino',chips:['evento ▶','secuencia'],newBlocks:['inicio','ap_paso','ap_saltar'],blocks:['inicio','ap_paso','ap_saltar'],pide:['ap_saltar'],
  goal:'⭐ Lleva al robot hasta la estrella sin chocar con la roca.',
  explain:'Un programa es una <b>secuencia</b>: el robot hace los bloques <b>en orden</b>, de arriba hacia abajo, cuando pulsas ▶. Cuenta las casillas: ¿cuántos pasos antes de la roca?',
  hint:'«al hacer clic en ▶» + dar un paso, dar un paso, saltar una casilla, dar un paso, dar un paso.',
  arma:A=>{A.n=7; A.obj[3]='roca'; A.meta=6;}, metaGana:true,
  sol:[[S(B('inicio'),B('ap_paso'),B('ap_paso'),B('ap_saltar'),B('ap_paso'),B('ap_paso'))]]},
 {world:'pradera',id:'ap_pr2',title:'Un solo bloque',chips:['parámetro'],newBlocks:['ap_avanzar'],blocks:['inicio','ap_avanzar'],pide:['ap_avanzar'],max:1,
  goal:'⭐ Llega a la estrella usando UN solo bloque de movimiento.',
  explain:'El número blanco de un bloque es su <b>parámetro</b>: el mismo bloque hace cosas distintas según el número que le pongas. Cuenta las casillas hasta la ⭐ y escríbelo.',
  hint:'«al hacer clic en ▶» + «avanzar (8) pasos».',
  arma:A=>{A.n=10; A.meta=8;}, metaGana:true,
  sol:[[S(B('inicio'),B('ap_avanzar',{n:8}))]]},
 /* 2. Cueva · tiempo, estados y mensajes */
 {world:'cueva',id:'ap_cu1',title:'La puerta del túnel',chips:['esperar','tiempo'],newBlocks:['esperar'],blocks:['inicio','ap_paso','ap_avanzar','esperar'],pide:['esperar'],
  goal:'⏱ La puerta se abre sola a los 3 segundos. Espérala y llega a la ⭐.',
  explain:'«esperar» detiene el programa unos segundos y después sigue con el bloque de abajo. Si el robot sale enseguida, choca con la puerta cerrada.',
  hint:'«al hacer clic en ▶» + «esperar 3 segundos» + «avanzar 5 pasos».',
  arma:A=>{A.n=7; A.obj[2]='puerta'; A.puerta=false; A.abreEn=180; A.meta=5;}, metaGana:true,
  sol:[[S(B('inicio'),B('esperar',{n:3}),B('ap_avanzar',{n:5}))]]},
 {world:'cueva',id:'ap_cu2',title:'El mensaje «abrir»',chips:['mensajes'],newBlocks:['msg_send','msg_hat','ap_abrir'],blocks:['inicio','ap_paso','ap_avanzar','esperar','msg_send','msg_hat','ap_abrir'],pide:['msg_send','msg_hat'],
  players:2,tabs:['🤖 Robot','🚪 Puerta'],
  goal:'📨 El robot pisa el botón y le envía el mensaje «abrir» a la puerta. La puerta lo recibe y se abre.',
  explain:'Hay <b>dos programas</b>: el del robot y el de la puerta (pestañas de arriba). El robot no puede abrir la puerta: le <b>envía un mensaje</b>. La puerta tiene su programa «al recibir abrir». La puerta solo obedece si el robot está sobre el botón 🟢.',
  hint:'Robot: «al hacer clic en ▶» + avanzar 2 pasos + enviar mensaje abrir + esperar 1 segundos + avanzar 4 pasos. Puerta: «al recibir abrir» + abrir la puerta.',
  arma:A=>{A.n=8; A.obj[2]='boton'; A.obj[4]='puerta'; A.puerta=false; A.meta=6;}, metaGana:true,
  sol:[[S(B('inicio'),B('ap_avanzar',{n:2}),B('msg_send',{m:'abrir'}),B('esperar',{n:1}),B('ap_avanzar',{n:4}))],[S(B('msg_hat',{m:'abrir'}),B('ap_abrir'))]]},
 /* 3. Hielo · bucles */
 {world:'hielo',id:'ap_hi1',title:'Diez pasos con dos bloques',chips:['repetir'],newBlocks:['repetir'],blocks:['inicio','ap_paso','repetir'],pide:['repetir'],max:2,
  goal:'⭐ Llega a la estrella usando solo 2 bloques: «repetir» y «dar un paso».',
  explain:'«repetir» hace <b>varias veces</b> los bloques que tiene adentro. En vez de poner el mismo bloque muchas veces, lo pones una vez dentro de «repetir» y escribes cuántas veces.',
  hint:'«al hacer clic en ▶» + «repetir 9 veces» con «dar un paso» adentro.',
  arma:A=>{A.n=10; A.meta=9;}, metaGana:true,
  sol:[[S(B('inicio'),B('repetir',{n:9},[B('ap_paso')]))]]},
 {world:'hielo',id:'ap_hi2',title:'El faro que no se cansa',chips:['por siempre'],newBlocks:['siempre','ap_luz_on','ap_luz_off'],blocks:['inicio','esperar','repetir','siempre','ap_luz_on','ap_luz_off'],pide:['siempre'],faro:true,
  goal:'💡 Haz que el faro parpadee (encender, esperar, apagar, esperar) sin parar durante 8 segundos.',
  explain:'«por siempre» repite lo de adentro <b>sin fin</b>, mientras dure el juego. Sirve para lo que nunca termina: un faro, una alarma, un robot que vigila.',
  hint:'«al hacer clic en ▶» + «por siempre» con: encender la luz, esperar 0.5, apagar la luz, esperar 0.5.',
  arma:A=>{A.n=0;}, tick:A=>{ if(lt>=480){ if(A.cambios>=8&&lt-A.ultCambio<90) apGanar(); else apPerder(A.cambios<8?`El faro cambió solo ${A.cambios} veces en 8 segundos. ¡Tiene que parpadear sin parar!`:'El faro dejó de parpadear antes de tiempo. ¿Qué bloque repite sin fin?'); } },
  sol:[[S(B('inicio'),B('siempre',{},[B('ap_luz_on'),B('esperar',{n:0.5}),B('ap_luz_off'),B('esperar',{n:0.5})]))]]},
 /* 4. Fábrica · condicionales y sensores */
 {world:'fabrica',id:'ap_fa1',title:'Rocas sorpresa',chips:['si… entonces','sensor'],newBlocks:['si','ap_roca'],blocks:['inicio','ap_paso','ap_saltar','repetir','siempre','si','ap_roca'],pide:['si','ap_roca'],
  goal:'⭐ Las rocas cambian de lugar cada vez que pulsas ▶. Llega a la estrella sin chocar.',
  explain:'Como las rocas cambian, no puedes saber la secuencia de antes. El robot tiene un <b>sensor</b> «¿roca delante?»: con «si … entonces» decide <b>solo</b> cuándo saltar.',
  hint:'«al hacer clic en ▶» + «por siempre» con: «si ¿roca delante? entonces saltar una casilla» y después «dar un paso».',
  arma:A=>{A.n=10; A.meta=9; for(const c of apRocas(2,7,2)) A.obj[c]='roca';}, metaGana:true,
  sol:[[S(B('inicio'),B('siempre',{},[B('si',{},[B('ap_saltar')],B('ap_roca')),B('ap_paso')]))]]},
 {world:'fabrica',id:'ap_fa2',title:'La lámpara automática',chips:['si / si no','sensor de luz'],newBlocks:['sisino','ap_oscuro'],blocks:['inicio','siempre','si','sisino','ap_oscuro','ap_luz_on','ap_luz_off'],pide:['sisino'],faro:true,
  goal:'🌙 La lámpara debe estar encendida cuando está oscuro y apagada cuando hay luz, durante 10 segundos.',
  explain:'«si … si no» elige <b>uno de dos caminos</b>: si la condición es sí, hace lo de arriba; si es no, lo de abajo. Pruébalo con el sensor «¿está oscuro?».',
  hint:'«al hacer clic en ▶» + «por siempre» con «si ¿está oscuro? entonces encender la luz, si no apagar la luz».',
  arma:A=>{A.n=0; A.ciclo=true;}, tick:A=>{ const osc=apOscuro(), gracia=lt%150<20; if(lt>20&&!gracia){ A.tot++; if(A.luz===osc) A.ok++; }
    if(lt>=600){ const p=A.tot?A.ok/A.tot:0; if(p>=0.9) apGanar(); else apPerder(`La lámpara estuvo bien solo el ${Math.round(p*100)} % del tiempo. Debe seguir a la noche y al día.`); } },
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ap_luz_on')],B('ap_oscuro'),[B('ap_luz_off')])]))]]},
 /* 5. Taller · y, o, no */
 {world:'npc',id:'ap_ta1',title:'Puerta de dos botones (y)',chips:['y','tabla de verdad'],newBlocks:['op_and','ap_boton'],blocks:['inicio','siempre','si','sisino','op_and','op_or','op_not','ap_boton','ap_abrir','ap_cerrar'],pide:['op_and'],regla:(a,b)=>a&&b,reglaTxt:'A y B',
  goal:'🚪 La puerta se abre solo si están pisados <b>A y B</b> a la vez. Una máquina prueba las 4 combinaciones.',
  explain:'«y» es sí solo cuando <b>las dos</b> condiciones son sí. Al pulsar ▶, la máquina pisa los botones: ninguno, solo A, solo B y los dos. Tu programa debe abrir o cerrar la puerta en cada caso. Mira la tabla.',
  hint:'«al hacer clic en ▶» + «por siempre» con «si ⟨¿botón A pisado?⟩ y ⟨¿botón B pisado?⟩ entonces abrir la puerta, si no cerrar la puerta».',
  arma:A=>{A.n=0; A.probador=true;},
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ap_abrir')],B('op_and',{},null,null,null,{a:B('ap_boton',{b:'A'}),b:B('ap_boton',{b:'B'})}),[B('ap_cerrar')])]))]]},
 {world:'npc',id:'ap_ta2',title:'Puerta de dos botones (o)',chips:['o','tabla de verdad'],newBlocks:['op_or'],blocks:['inicio','siempre','si','sisino','op_and','op_or','op_not','ap_boton','ap_abrir','ap_cerrar'],pide:['op_or'],regla:(a,b)=>a||b,reglaTxt:'A o B',
  goal:'🚪 Ahora la puerta se abre si está pisado <b>A o B</b> (o los dos).',
  explain:'«o» es sí cuando <b>al menos una</b> condición es sí. Solo es no cuando las dos son no. La máquina vuelve a probar las 4 combinaciones.',
  hint:'«por siempre» con «si ⟨¿botón A pisado?⟩ o ⟨¿botón B pisado?⟩ entonces abrir la puerta, si no cerrar la puerta».',
  arma:A=>{A.n=0; A.probador=true;},
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ap_abrir')],B('op_or',{},null,null,null,{a:B('ap_boton',{b:'A'}),b:B('ap_boton',{b:'B'})}),[B('ap_cerrar')])]))]]},
 /* 6. Desierto · repetir hasta que */
 {world:'desierto',id:'ap_de1',title:'Hasta la pared',chips:['repetir hasta que'],newBlocks:['hasta','ap_pared'],blocks:['inicio','ap_paso','repetir','hasta','ap_pared'],pide:['hasta'],
  goal:'🧱 La pared cambia de lugar cada vez. Camina hasta quedar junto a ella, sin chocar, y que tu programa termine.',
  explain:'«repetir hasta que» repite <b>mientras la condición sea no</b>, y se detiene apenas sea sí. No hace falta saber cuántas veces: el sensor avisa cuándo parar.',
  hint:'«al hacer clic en ▶» + «repetir hasta que ¿pared delante?» con «dar un paso» adentro.',
  arma:A=>{A.n=10; A.pared=4+Math.floor(Math.random()*6); A.obj[A.pared]='pared';},
  fin:A=>A.x===A.pared-1?true:`El robot se detuvo en la casilla ${A.x}. Tenía que quedar junto a la pared (casilla ${A.pared-1}).`,
  sol:[[S(B('inicio'),B('hasta',{},[B('ap_paso')],B('ap_pared')))]]},
 {world:'desierto',id:'ap_de2',title:'Hasta la estrella',chips:['repetir hasta que','si / si no'],newBlocks:['ap_meta'],blocks:['inicio','ap_paso','ap_saltar','repetir','hasta','si','sisino','ap_roca','ap_meta'],pide:['hasta'],
  goal:'⭐ La estrella y las rocas cambian de lugar. Avanza HASTA llegar a la estrella y que tu programa termine ahí.',
  explain:'Junta lo que sabes: «repetir hasta que ¿llegué a la ⭐?» y adentro decide con «si … si no» si saltas o das un paso.',
  hint:'«repetir hasta que ¿llegué a la ⭐?» con «si ¿roca delante? entonces saltar una casilla, si no dar un paso».',
  arma:A=>{A.n=10; A.meta=7+Math.floor(Math.random()*3); for(const c of apRocas(2,A.meta-2,2)) A.obj[c]='roca';},
  fin:A=>A.x===A.meta?true:'El programa terminó, pero el robot no está en la ⭐.',
  sol:[[S(B('inicio'),B('hasta',{},[B('sisino',{},[B('ap_saltar')],B('ap_roca'),[B('ap_paso')])],B('ap_meta')))]]},
 /* 7. Neón · variables y operaciones */
 {world:'neon',id:'ap_ne1',title:'Cuenta las gemas',chips:['variables'],newBlocks:['v_set','v_chg','v_get','decir','ap_gema','ap_recoger'],blocks:['inicio','ap_paso','repetir','si','ap_gema','ap_recoger','v_set','v_chg','v_get','decir'],pide:['v_chg'],vars:['gemas'],
  goal:'💎 Las gemas cambian cada vez. Recorre las 9 casillas, recoge las gemas, cuéntalas en la variable «gemas» y al final di cuántas son.',
  explain:'Una <b>variable</b> es una caja con un nombre que guarda un número. «fijar gemas a 0» la vacía; «cambiar gemas en 1» le suma 1. Arriba a la derecha ves cuánto vale.',
  hint:'fijar gemas a 0 · repetir 9 veces: { dar un paso · si ¿hay gema aquí? entonces: cambiar gemas en 1, recoger la gema } · decir (gemas).',
  arma:A=>{A.n=10; let k=0; for(let c=1;c<=9;c++) if(Math.random()<0.45){ A.obj[c]='gema'; k++; } if(k<2){ A.obj[3]='gema'; A.obj[7]='gema'; } A.total=A.obj.filter(o=>o==='gema').length;},
  fin:A=>{ const d=String(A.dijo||'').trim(); if(A.got<A.total) return `Quedaron gemas sin recoger (${A.got} de ${A.total}).`; return Number(d)===A.total&&d!==''?true:d?`El robot dijo «${d}», pero había ${A.total} gemas.`:'Al final, el robot tiene que DECIR cuántas gemas recogió.'; },
  sol:[[S(B('inicio'),B('v_set',{v:'gemas',n:'0'}),B('repetir',{n:9},[B('ap_paso'),B('si',{},[B('v_chg',{v:'gemas',n:1}),B('ap_recoger')],B('ap_gema'))]),B('decir',{t:''},null,null,null,{t:B('v_get',{v:'gemas'})}))]]},
 {world:'neon',id:'ap_ne2',title:'El código de la puerta',chips:['operaciones'],newBlocks:['ap_codigo','op_add','ap_numa','ap_numb'],blocks:['inicio','ap_paso','ap_avanzar','ap_codigo','op_add','op_sub','op_mul','ap_numa','ap_numb'],pide:['op_add'],
  goal:'🔢 El código de la puerta es 🅰️ + 🅱️ (cambian cada vez). Escríbelo y llega a la ⭐.',
  explain:'Los bloques redondos dan un número. Puedes meterlos en un <b>operador</b> (+, −, ×) y el operador dentro de «escribir el código». Así el robot calcula solo.',
  hint:'«al hacer clic en ▶» + «escribir el código (🅰️ + 🅱️)» + «avanzar 4 pasos».',
  arma:A=>{A.n=6; A.obj[2]='puerta'; A.puerta=false; A.meta=4; A.na=2+Math.floor(Math.random()*8); A.nb=2+Math.floor(Math.random()*8);}, metaGana:true,
  sol:[[S(B('inicio'),B('ap_codigo',{n:''},null,null,null,{n:B('op_add',{a:'',b:''},null,null,null,{a:B('ap_numa'),b:B('ap_numb')})}),B('ap_avanzar',{n:4}))]]},
 /* 8. Cielo · bloques propios con parámetros */
 {world:'cielo',id:'ap_ci1',title:'Mi bloque «esquivar»',chips:['bloques propios'],newBlocks:['f_def','f_call'],blocks:['inicio','ap_paso','ap_saltar','repetir','f_def','f_call'],pide:['f_def','f_call'],
  goal:'⭐ Crea tu bloque «esquivar» (saltar y dar un paso) y úsalo para llegar a la estrella.',
  explain:'Con «definir» inventas un <b>bloque nuevo</b> con tu nombre. Lo que pongas debajo es lo que hace. Después lo usas como cualquier bloque, las veces que quieras.',
  hint:'«definir esquivar» + saltar una casilla + dar un paso. Luego: «al hacer clic en ▶» + esquivar, esquivar, esquivar.',
  arma:A=>{A.n=10; A.obj[1]='roca'; A.obj[4]='roca'; A.obj[7]='roca'; A.meta=9;}, metaGana:true,
  sol:[[S(B('f_def',{name:'esquivar'}),B('ap_saltar'),B('ap_paso')),S(B('inicio'),B('f_call',{name:'esquivar'}),B('f_call',{name:'esquivar'}),B('f_call',{name:'esquivar'}))]]},
 {world:'cielo',id:'ap_ci2',title:'Mi bloque con valor',chips:['parámetros'],newBlocks:['f_defp','f_callp','f_param'],blocks:['inicio','ap_paso','repetir','ap_recoger','f_def','f_call','f_defp','f_callp','f_param'],pide:['f_callp','f_param'],
  goal:'💎 Recoge las 3 gemas (en las casillas 3, 5 y 9) con tu bloque «caminar con valor».',
  explain:'Un bloque propio puede tener un <b>valor</b> (parámetro): «caminar con 3» camina 3 pasos y «caminar con 2», 2 pasos. Adentro, el bloque redondo «valor» es el número que le diste.',
  hint:'«definir caminar con valor» + «repetir (valor) veces: dar un paso». Luego: caminar con 3, recoger, caminar con 2, recoger, caminar con 4, recoger.',
  arma:A=>{A.n=10; A.obj[3]='gema'; A.obj[5]='gema'; A.obj[9]='gema'; A.total=3;},
  fin:A=>A.got===3?true:`Recogiste ${A.got} de 3 gemas.`,
  sol:[[S(B('f_defp',{name:'caminar'}),B('repetir',{n:''},[B('ap_paso')],null,null,{n:B('f_param')})),
        S(B('inicio'),B('f_callp',{name:'caminar',n:3}),B('ap_recoger'),B('f_callp',{name:'caminar',n:2}),B('ap_recoger'),B('f_callp',{name:'caminar',n:4}),B('ap_recoger'))]]},
].map(l=>Object.assign({},AP_DEF,l));
APLEVELS.forEach(l=>{ l.ejercicio=APLEVELS.filter(x=>x.world===l.world).indexOf(l)+1; });
const APWORLDS={};
for(const l of APLEVELS) if(!APWORLDS[l.world]){ const w=(typeof WORLDS!=='undefined'&&WORLDS[l.world])||{}; APWORLDS[l.world]={n:w.n||0,name:w.name||l.world,color:w.color||'#2f7d6d',persist:false}; }
const APFREE=Object.assign({},AP_DEF,{world:'pradera',id:'ap_libre',title:'Taller libre',free:true,blocks:[...new Set(APLEVELS.flatMap(l=>l.blocks))],newBlocks:[],goal:'🧪 Prueba los bloques que quieras.',explain:'',hint:'',arma:A=>{A.n=10;A.meta=9;},sol:[[]]});
const apEjerciciosDe=lec=>APLEVELS.filter(l=>l.world===lec);

/* --- estado --- */
const AP={n:10,x:0,y:0,obj:[],meta:-1,puerta:true,luz:false,got:0,total:0,anim:false,choque:null,cambios:0,ultCambio:0,ok:0,tot:0,
  btn:{A:false,B:false},fase:-1,tabla:[],quieto:0,dijo:'',na:0,nb:0,lec:null,pose:'idle',poseT:0,perdio:false};
const AP_ROBOT=[[],[],[]];   // robotOf() en el taller: no se usa «Mi robot» (cada ejercicio tiene su programa)
const AP_FASES=[[0,0],[1,0],[0,1],[1,1],[1,1],[0,1],[1,0],[0,0]], AP_FASE=90;
const apOscuro=()=>Math.floor(lt/150)%2===1;

function apLoad(lv){
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0; camY=0; GW=COLS;
  Object.assign(AP,{n:10,x:0,y:0,obj:[],meta:-1,puerta:true,luz:false,got:0,total:0,anim:false,choque:null,cambios:0,ultCambio:0,ok:0,tot:0,
    btn:{A:false,B:false},fase:-1,tabla:[],quieto:0,dijo:'',na:0,nb:0,pared:-1,abreEn:0,ciclo:false,probador:false,pose:'idle',poseT:0,perdio:false});
  if(lv.arma) lv.arma(AP);
  players=[{i:0,x:0,y:0,w:40,h:60,dx:0,dy:0,bubble:'',bubbleT:0,facing:1,held:null,msgs:new Set()}];
  if((lv.players||1)>1) players.push({i:1,x:0,y:0,w:40,h:60,dx:0,dy:0,bubble:'',bubbleT:0,facing:1,held:null,msgs:new Set(),puerta:true});
}
/* --- geometría de la pista --- */
const AP_SUELO=360;
const apCw=()=>Math.min(76,740/Math.max(1,AP.n));
const apCx=c=>(W-AP.n*apCw())/2+(c+0.5)*apCw();

/* --- acciones --- */
function apBloquea(c){ const o=AP.obj[c]; return o==='roca'||o==='pared'||(o==='puerta'&&!AP.puerta)||c>=AP.n; }
function apChoca(c){
  const o=c>=AP.n?'borde':AP.obj[c];
  AP.choque={c,t:lt}; AP.pose='mareado'; sfx('hurt');
  const que={roca:'¡Choqué con una roca!',pared:'¡Choqué con la pared!',puerta:'¡La puerta estaba cerrada!',borde:'¡Me salí del camino!'}[o]||'¡Choqué!';
  apPerder(que+' Revisa tu programa y vuelve a intentar.',500);
}
function* apMover(dc){
  if(AP.choque) return;
  const ini=AP.x, fin=ini+dc;
  if(dc===1&&apBloquea(fin)){ AP.x=ini+0.3; for(let f=0;f<8;f++) yield; AP.x=ini; apChoca(fin); while(true) yield; }
  if(dc===2&&(fin>=AP.n||apBloquea(fin))){ apChoca(fin); while(true) yield; }
  AP.anim=true; const F=dc===2?28:18; AP.pose=dc===2?'saltar':'caminar';
  for(let f=1;f<=F;f++){ AP.x=ini+dc*f/F; AP.y=dc===2?-Math.sin(Math.PI*f/F)*70:0; if(dc===1) AP.pose=(f>>2)%2?'caminar2':'caminar'; yield; }
  AP.x=fin; AP.y=0; AP.anim=false; AP.pose='idle'; sfx(dc===2?'jump':'step');
}
function* apAct(p,b){
  const robot=p.i===0;
  switch(b.type){
    case 'ap_paso': if(robot) yield* apMover(1); break;
    case 'ap_saltar': if(robot) yield* apMover(2); break;
    case 'ap_avanzar': { const n=Math.floor(num(evalArg(p,b,'n'),0,30)); for(let k=0;k<n&&robot;k++) yield* apMover(1); break; }
    case 'ap_luz_on': case 'ap_luz_off': { const v=b.type==='ap_luz_on'; if(AP.luz!==v){ AP.luz=v; AP.cambios++; AP.ultCambio=lt; sfx('pick'); } break; }
    case 'ap_abrir': case 'ap_cerrar': {
      const v=b.type==='ap_abrir';
      if(v&&level.id==='ap_cu2'&&AP.obj[Math.round(AP.x)]!=='boton'){ p.bubble='Pisa el botón 🟢 y vuelve a enviarme el mensaje'; p.bubbleT=110; break; }
      if(AP.puerta!==v){ AP.puerta=v; sfx('door'); } break; }
    case 'ap_recoger': { const c=Math.round(AP.x); if(AP.obj[c]==='gema'){ AP.obj[c]=null; AP.got++; sfx('pick'); burst(apCx(c),AP_SUELO-40,'#bf5af2',12,3); } else { p.bubble='Aquí no hay gema'; p.bubbleT=60; } break; }
    case 'ap_codigo': { const v=Math.round(num(evalArg(p,b,'n'),-999,999)); if(v===AP.na+AP.nb){ AP.puerta=true; sfx('door'); p.bubble=`Código ${v} ✓`; } else { p.bubble=`Código ${v} ✗`; sfx('hurt'); } p.bubbleT=90; for(let f=0;f<20;f++) yield; break; }
  }
}
function apCond(p,c){
  const x=Math.round(AP.x);
  switch(c.type){
    case 'ap_roca': return AP.obj[x+1]==='roca';
    case 'ap_pared': return AP.obj[x+1]==='pared';
    case 'ap_meta': return x===AP.meta;
    case 'ap_gema': return AP.obj[x]==='gema';
    case 'ap_boton': return !!AP.btn[c.args.b==='B'?'B':'A'];
    case 'ap_oscuro': return apOscuro();
  }
  return false;
}
function apRep(p,r){ return r.type==='ap_numa'?AP.na:r.type==='ap_numb'?AP.nb:0; }

/* --- un cuadro --- */
function apContar(pilas){ let n=0; const va=l=>{ for(const b of l||[]){ n++; va(b.body); va(b.body2); } }; for(const st of pilas||[]) va(st.blocks.slice(1)); return n; }
function apUpdate(){
  if(!level) return;
  lt++;
  // la puerta del túnel se abre sola; el probador pisa los botones
  if(AP.abreEn&&lt===AP.abreEn&&!AP.puerta){ AP.puerta=true; sfx('door'); }
  if(AP.probador){
    const f=Math.floor((lt-1)/AP_FASE);
    if(f<AP_FASES.length){ AP.fase=f; AP.btn.A=!!AP_FASES[f][0]; AP.btn.B=!!AP_FASES[f][1];
      if((lt-1)%AP_FASE===AP_FASE-10){ const quiere=!!level.regla(AP.btn.A,AP.btn.B); AP.tabla[f]={a:AP.btn.A,b:AP.btn.B,quiere,ok:AP.puerta===quiere}; sfx(AP.puerta===quiere?'pick':'hurt'); } }
  }
  runPrograms();
  for(const p of players) if(p.bubbleT>0) p.bubbleT--;
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.12;q.life--;}
  parts=parts.filter(q=>q.life>0);
  if(won||AP.perdio||AP.choque) return;
  if(level.tick) level.tick(AP);
  if(won||AP.perdio) return;
  if(AP.probador&&lt>=AP_FASES.length*AP_FASE){
    const mal=AP.tabla.findIndex(r=>!r||!r.ok);
    if(mal<0) apGanar();
    else { const r=AP.tabla[mal]; apPerder(`En la prueba ${mal+1} (A ${r.a?'pisado':'suelto'}, B ${r.b?'pisado':'suelto'}) la puerta debía estar <b>${r.quiere?'abierta':'cerrada'}</b>. Regla: ${level.reglaTxt}.`); }
    return;
  }
  if(level.metaGana&&!AP.anim&&Math.round(AP.x)===AP.meta&&AP.x===AP.meta) return apGanar();
  // el programa terminó y el robot está quieto: se revisa
  if(lt>3&&!threads.length&&!AP.anim){
    if(++AP.quieto<30) return;
    if(level.fin){ const r=level.fin(Object.assign(AP,{dijo:players[0].bubble})); if(r===true) apGanar(); else apPerder(r); }
    else if(level.metaGana) apPerder(`El programa terminó con el robot en la casilla ${Math.round(AP.x)}, pero la ⭐ está en la ${AP.meta}.`);
    else if(!level.tick) apPerder('El programa terminó sin cumplir la meta.');
  } else AP.quieto=0;
}
function apGanar(){
  if(won) return;
  const falta=(level.pide||[]).filter(t=>!PROG_USO.has(t));
  if(falta.length&&!level.free) return apPerder(`¡Casi! Lo lograste, pero este ejercicio pide usar ${falta.map(t=>'«'+blockText(t).replace(/\s*\(\s*\)\s*/g,' ').trim()+'»').join(' y ')}. Inténtalo con ${falta.length>1?'esos bloques':'ese bloque'}.`);
  if(level.max&&apContar(codeFor(level)[0])>level.max) return apPerder(`¡Llegaste! Pero usaste ${apContar(codeFor(level)[0])} bloques y el reto es usar como máximo ${level.max}.`);
  won=true; AP.pose='victoria'; sfx('win');
  for(let i=0;i<90;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  setTimeout(()=>finishLevel('🎉 ¡Ejercicio logrado!'),900);
}
// perder no marca «won» (así las pruebas no lo cuentan como ganado); el aviso sale después de un momento si hubo choque
function apPerder(msg,ms){
  if(won||AP.perdio) return;
  AP.perdio=true; playing=false; updatePlayBtn(); setGlow(new Set());
  const ver=()=>{ if(GAME==='apr'&&AP.perdio) modal(`<h3>Inténtalo otra vez</h3><p>${msg}</p>`,[['Volver a intentar','big',()=>{closeModal();stopGame();}]]); };
  if(ms) setTimeout(ver,ms); else ver();
}
// al ganar: se anota (cuenta en la nota de la lección) y se vuelve a la lección
function apFin(title){
  playing=false; updatePlayBtn(); setGlow(new Set());
  if(level.free) return modal(`<h3>${title}</h3>`,[['Seguir','big',()=>{closeModal();stopGame();}]]);
  const ya=!!store.done[level.id]; store.done[level.id]=true; save();
  if(typeof alGanar==='function') alGanar(level);
  const L=apEjerciciosDe(level.world), k=L.indexOf(level), sig=L[k+1];
  modal(`<div class="gana">${SELLO_GANA}<h3>${title}</h3><p class="gana-sub">Usaste</p><div class="aprendiste">${level.chips.map(c=>`<span class="chip">${c}</span>`).join('')}</div>${ya?'<p class="gana-cuenta">Este ejercicio ya lo tenían.</p>':'<p class="gana-cuenta">✓ Cuenta para la nota de la lección.</p>'}</div>`,
    [['📘 Volver a la lección','pill',()=>{closeModal();apVolver('ejercicios');}], sig?['Siguiente ejercicio →','big',()=>{closeModal();apAbrir(sig.id);}]:['📝 Ir al test','big',()=>{closeModal();apVolver('test');}]]);
}
function apAbrir(id){
  const L=APLEVELS, i=L.findIndex(l=>l.id===id); if(i<0) return;
  if(typeof aprPara==='function') aprPara();
  GAME='apr'; AP.lec=L[i].world; openLevel(L[i],i);
  $('lvBack').textContent='← Lección'; $('zoneTip').textContent='Arma aquí tu programa y pulsa ▶ Jugar';
}
function apVolver(pag){
  stopGame(); const lec=AP.lec; GAME='robo'; $('lvBack').textContent='← Misiones';
  if(typeof abrirAprende==='function'){ abrirAprende(lec); if(pag&&typeof aprIrA==='function') aprIrA(pag); }
  else show('home');
}
(function(){ const b=$('lvBack').onclick; $('lvBack').onclick=()=>{ if(GAME==='apr') return apVolver('ejercicios'); b(); }; })();

/* --- dibujo --- */
function apRobot(cx,base,s){
  const n=AP.choque?'pj_robot1_mareado':'pj_robot1_'+AP.pose;
  const im=imgIlus(n)||imgIlus('pj_robot1_idle');
  if(im){ const w=s, h=s*im.height/im.width; ctx.drawImage(im,cx-w/2,base-h,w,h); return h; }
  ctx.fillStyle='#4C97FF'; rr(cx-20,base-56,40,56,10); ctx.fill(); return 56;
}
function apObj(n,cx,base,s,emoji){
  const im=imgIlus(n);
  if(im){ const h=s*im.height/im.width; ctx.drawImage(im,cx-s/2,base-h,s,h); return; }
  ctx.font=`${Math.round(s*0.7)}px system-ui`; ctx.textAlign='center'; ctx.fillText(emoji,cx,base-6);
}
function apTexto(t,x,y,tam,col,al){ ctx.font=`800 ${tam||16}px ${LETRA_HUD}`; ctx.textAlign=al||'left'; ctx.fillStyle=col||'#3B2618'; ctx.fillText(t,x,y); }
function apGlobo(p,cx,y){
  if(!(p.bubbleT>0)||!p.bubble) return;
  ctx.font=`700 15px ${LETRA_HUD}`; const tw=Math.min(300,ctx.measureText(p.bubble).width+22), x=Math.max(8,Math.min(W-tw-8,cx-tw/2));
  ctx.save(); ctx.globalAlpha=Math.min(1,p.bubbleT/10); cajaPapel(x,y-34,tw,30,12); apTexto(p.bubble,x+tw/2,y-14,15,'#3B2618','center'); ctx.restore();
}
function apDraw(){
  if(!level) return;
  const isla=(typeof TEMA_FONDO!=='undefined'&&TEMA_FONDO[level.world])||'pradera';
  const fondo=imgIlus('fondo_'+isla);
  if(fondo){ ctx.drawImage(fondo,0,0,W,H); ctx.fillStyle='rgba(251,243,221,.55)'; ctx.fillRect(0,0,W,H); }
  else { ctx.fillStyle='#e9dcc0'; ctx.fillRect(0,0,W,H); }
  if(level.faro) apDrawFaro(); else if(AP.probador) apDrawPuertaAB(); else apDrawPista(isla);
  // meta arriba
  cajaPapel(12,10,W-24,40,12,0.96);
  ctx.save(); ctx.beginPath(); ctx.rect(14,10,W-28,40); ctx.clip();
  { const t=String(level.goal).replace(/<[^>]+>/g,''); let f=15; ctx.font=`800 ${f}px ${LETRA_HUD}`; while(f>11&&ctx.measureText(t).width>W-56){ f--; ctx.font=`800 ${f}px ${LETRA_HUD}`; } apTexto(t,28,36,f); } ctx.restore();
  // variables
  const vs=level.vars||[];
  vs.forEach((v,k)=>{ const x=W-150, y=60+k*42; cajaPapel(x,y,136,34,10); apTexto(v,x+12,y+23,14,'#a85a00'); apTexto(fmtNum(runVars[v]??0),x+124,y+24,18,'#3B2618','right'); });
  if(AP.na){ cajaPapel(20,60,190,40,12); apTexto(`🅰️ ${AP.na}    🅱️ ${AP.nb}`,36,88,20); }
  for(const q of parts){ ctx.globalAlpha=Math.max(0,Math.min(1,q.life/30)); ctx.fillStyle=q.color; ctx.fillRect(q.x,q.y,q.size||4,q.size||4); }
  ctx.globalAlpha=1;
  if(!playing&&!won&&!AP.perdio){ ctx.fillStyle='rgba(59,38,24,.28)'; ctx.fillRect(0,0,W,H); cajaPapel(W/2-130,H/2-30,260,56,16); apTexto('▶ Pulsa Jugar',W/2,H/2+6,24,'#3B2618','center'); }
}
function apDrawPista(isla){
  const cw=apCw(), base=AP_SUELO;
  // suelo con las piezas del mundo
  const pi=imgIlus('plat_'+isla+'_centro'), re=imgIlus('plat_'+isla+'_relleno');
  for(let c=-1;c<=AP.n;c++){ const x=apCx(c)-cw/2; if(pi) ctx.drawImage(pi,x,base,cw+1,cw*0.6); else { ctx.fillStyle='#8a6a43'; ctx.fillRect(x,base,cw+1,24); }
    if(re) ctx.drawImage(re,x,base+cw*0.6-2,cw+1,H-base); }
  // casillas numeradas
  for(let c=0;c<AP.n;c++){ const x=apCx(c);
    ctx.strokeStyle='rgba(59,38,24,.35)'; ctx.setLineDash([4,4]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x-cw/2,base-6); ctx.lineTo(x-cw/2,base-30); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#fbf3dd'; circ(x,base+18,12); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; ctx.stroke(); apTexto(String(c),x,base+23,14,'#3B2618','center'); }
  // objetos
  for(let c=0;c<AP.n;c++){ const o=AP.obj[c], x=apCx(c); if(!o) continue;
    if(o==='roca') apObj('obj_roca',x,base+4,cw*0.8,'🪨');
    else if(o==='gema') apObj('obj_gema',x,base-8+Math.sin(frame/12+c)*3,cw*0.45,'💎');
    else if(o==='boton') apObj('obj_boton_verde_'+(Math.round(AP.x)===c?'abajo':'arriba'),x,base+6,cw*0.95,'🟢');
    else if(o==='pared'){ const im=imgIlus('plat_'+isla+'_lado')||imgIlus('obj_pared_rompible'); if(im) ctx.drawImage(im,x-cw/2,base-150,cw,150); else { ctx.fillStyle='#a0703c'; ctx.fillRect(x-cw/2,base-150,cw,150); } }
    else if(o==='puerta') apObj(AP.puerta?'obj_puerta_abierta':(AP.na?'obj_puerta_codigo_cerrada':'obj_puerta_cerrada'),x,base+4,cw*0.95,AP.puerta?'🚪':'🔒');
  }
  if(AP.meta>=0) apObj('obj_estrella',apCx(AP.meta),base-12+Math.sin(frame/15)*4,cw*0.6,'⭐');
  // reloj de la puerta del túnel
  if(AP.abreEn&&!AP.puerta){ const s=Math.max(0,Math.ceil((AP.abreEn-lt)/60)), x=apCx(AP.obj.indexOf('puerta')); cajaPapel(x-26,base-170,52,30,10); apTexto(playing?`⏱ ${s}`:'⏱ 3',x,base-149,16,'#3B2618','center'); }
  // robot
  const cx=apCx(0)+AP.x*cw+(AP.choque?Math.sin(lt*1.7)*3:0);
  const h=apRobot(cx,base+2+AP.y,cw*0.95);
  players[0].x=cx; apGlobo(players[0],cx,base+AP.y-h-4);
  if(players[1]){ const d=apCx(AP.obj.indexOf('puerta')); apGlobo(players[1],d,base-140); }
}
function apDrawFaro(){
  const x=W/2, base=AP_SUELO+40, osc=AP.ciclo&&playing?apOscuro():false;
  if(osc){ ctx.fillStyle='rgba(20,24,60,.55)'; ctx.fillRect(0,0,W,H); ctx.fillStyle='#fff6c2'; circ(110,110,26); ctx.fill(); }
  else if(AP.ciclo){ ctx.fillStyle='#ffd60a'; circ(110,110,30); ctx.fill(); }
  // torre del faro
  ctx.fillStyle='#fbf3dd'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(x-46,base); ctx.lineTo(x-30,base-210); ctx.lineTo(x+30,base-210); ctx.lineTo(x+46,base); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#d0483c'; for(const y of [base-60,base-140]){ ctx.fillRect(x-40+((base-y)/210)*14,y-24,80-((base-y)/210)*28,24); }
  ctx.fillStyle='#3B2618'; ctx.fillRect(x-36,base-236,72,26);
  if(AP.luz){ const g=ctx.createRadialGradient(x,base-250,4,x,base-250,150); g.addColorStop(0,'rgba(255,230,120,.95)'); g.addColorStop(1,'rgba(255,230,120,0)'); ctx.fillStyle=g; ctx.fillRect(x-160,base-400,320,300); }
  ctx.fillStyle=AP.luz?'#ffe27a':'#8e8e93'; circ(x,base-250,20); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#3B2618'; ctx.beginPath(); ctx.moveTo(x-30,base-268); ctx.lineTo(x,base-292); ctx.lineTo(x+30,base-268); ctx.fill();
  ctx.fillStyle='#6d8fb5'; ctx.fillRect(0,base,W,H-base);
  // marcador
  cajaPapel(W-230,70,210,AP.ciclo?92:64,12);
  apTexto(AP.ciclo?(osc?'🌙 Está oscuro':'☀️ Hay luz'):`💡 Cambios: ${AP.cambios}`,W-216,98,17);
  apTexto(`⏱ ${Math.min(AP.ciclo?10:8,Math.floor(lt/60))} de ${AP.ciclo?10:8} s`,W-216,124,15,'#6b5a45');
  if(AP.ciclo) apTexto(`Bien: ${AP.tot?Math.round(100*AP.ok/AP.tot):0} %`,W-216,148,15,'#2f7d6d');
}
function apDrawPuertaAB(){
  const base=AP_SUELO+20;
  // botones
  for(const [k,x,col] of [['A',150,'rojo'],['B',300,'azul']]){
    apObj(`obj_boton_${col}_${AP.btn[k]?'abajo':'arriba'}`,x,base,90,k==='A'?'🔴':'🔵');
    cajaPapel(x-58,base+12,116,58,12); apTexto(k,x,base+38,24,'#3B2618','center'); apTexto(AP.btn[k]?'pisado (sí)':'suelto (no)',x,base+60,14,AP.btn[k]?'#2f7d6d':'#6b5a45','center');
  }
  apObj(AP.puerta?'obj_puerta_abierta':'obj_puerta_cerrada',470,base,110,AP.puerta?'🚪':'🔒');
  cajaPapel(470-58,base+12,116,40,12); apTexto(AP.puerta?'abierta':'cerrada',470,base+38,18,AP.puerta?'#2f7d6d':'#a33','center');
  // tabla de verdad que se llena sola
  const x0=560, y0=70, fw=[44,44,90]; cajaPapel(x0-10,y0-8,218,40+AP_FASES.length*28,12);
  apTexto('A',x0+22,y0+18,15,'#3B2618','center'); apTexto('B',x0+66,y0+18,15,'#3B2618','center'); apTexto('Puerta',x0+134,y0+18,15,'#3B2618','center');
  AP_FASES.forEach(([a,b],i)=>{ const y=y0+44+i*28, r=AP.tabla[i];
    if(i===AP.fase&&playing){ ctx.fillStyle='rgba(224,162,59,.3)'; ctx.fillRect(x0-6,y-19,210,26); }
    apTexto(a?'sí':'no',x0+22,y,14,'#3B2618','center'); apTexto(b?'sí':'no',x0+66,y,14,'#3B2618','center');
    if(r) apTexto(`${r.quiere?'abierta':'cerrada'} ${r.ok?'✓':'✗'}`,x0+134,y,14,r.ok?'#2f7d6d':'#c0392b','center'); else apTexto('…',x0+134,y,14,'#9a8a75','center'); });
  cajaPapel(28,78,420,40,12); apTexto(`Regla: la puerta se abre si ${level.reglaTxt}`,44,104,17);
}
