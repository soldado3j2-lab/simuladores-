"use strict";
/* =========================================================
   COCINA BOT (9.º EGB, para 2 · diciembre 2026, docs/PLAN-JUEGOS-2.md)
   Cocina vista desde arriba. Dos robots cocineros preparan platos ecuatorianos según los pedidos.
   Cuadrícula de 15 × 8 con plano cartesiano: x de 0 a 14 (→) y y de 0 a 7 (↑, el 0 abajo).
   «ir a x y» acepta el lugar de una estación: el robot se para al lado y la mira.
   Mapa:  # mueble/pared   . piso   a/b inicio J1/J2   = mesa (deja y toma cosas)
          Canastas: n naranjilla  m maíz  z verde cocido  p papa  P papa picada  q queso
          Platos ya hechos: H humita  C choclo  B bolón  R locro  E encebollado
          T tabla   O olla   L licuadora   V ventanilla   M mesa de clientes   $ caja   X basurero
   ========================================================= */
Object.assign(DEFS,{
  co_mover:{cat:'mo',parts:['mover 1 casilla',{k:'d',type:'dir',def:'der'}]},
  co_ir:{cat:'mo',parts:['ir a x',{k:'x',type:'num',def:1},'y',{k:'y',type:'num',def:1}]},
  co_coger:{cat:'ac',parts:['coger 🤲']},
  co_soltar:{cat:'ac',parts:['soltar 👇']},
  co_usar:{cat:'ac',parts:['usar estación 🔪']},
  co_comprar:{cat:'ac',parts:['llenar bandeja de',{k:'i',type:'coitem',def:'humita'},'🛒']},
  co_anotar:{cat:'ac',parts:['anotar en la caja',{k:'n',type:'num',def:0},'platos 📝']},
  co_cobrar:{cat:'ac',parts:['cobrar $',{k:'n',type:'num',def:0}]},
  co_vuelto:{cat:'ac',parts:['dar vuelto de $',{k:'n',type:'num',def:0}]},
  co_es:{cat:'se',bool:true,parts:['¿el pedido es',{k:'d',type:'codish',def:'jugo'},'?']},
  co_hay:{cat:'se',bool:true,parts:['¿hay clientes?']},
  co_alerg:{cat:'se',bool:true,parts:['¿alérgico al queso?']},
  co_listo:{cat:'se',bool:true,parts:['¿está listo? 🍲']},
  co_frente:{cat:'se',bool:true,parts:['¿delante hay',{k:'d',type:'codish',def:'choclo'},'?']},
  co_llevo:{cat:'se',bool:true,parts:['¿llevo algo?']},
  co_cant:{cat:'se',rep:true,parts:['cantidad pedida']},
  co_precio:{cat:'se',rep:true,parts:['precio de cada uno']},
  co_propina:{cat:'se',rep:true,parts:['propina']},
  co_pago:{cat:'se',rep:true,parts:['paga con']},
  co_espesor:{cat:'se',rep:true,parts:['espesor del jugo']},
});
ORDER.push('co_mover','co_ir','co_coger','co_soltar','co_usar','co_comprar','co_anotar','co_cobrar','co_vuelto','co_es','co_hay','co_alerg','co_listo','co_frente','co_llevo','co_cant','co_precio','co_propina','co_pago','co_espesor');
const CO_DISH=[['jugo','🥤 jugo de naranjilla'],['choclo','🌽 choclo'],['bolon','🟤 bolón'],['humita','🍃 humita'],['locro','🍲 locro'],['encebollado','🐟 encebollado']];
const CO_ITEMS=[['humita','humitas'],['choclo','choclos']];
const MSGS_CO=[['listo','listo'],['siguiente','siguiente'],['queso','queso'],['ayuda','ayuda'],['servir','servir']];
const CO_NOM={naranjilla:'naranjilla',maiz:'maíz',cocido:'verde cocido',papa:'papa',picada:'papa picada',queso:'queso',jugo:'jugo',choclo:'choclo',bolon:'bolón',humita:'humita',locro:'locro',encebollado:'encebollado',quemado:'quemado',pure:'puré aplastado',aguado:'jugo aguado',mazamorra:'jugo muy espeso'};
const CO_CRATE={n:'naranjilla',m:'maiz',z:'cocido',p:'papa',P:'picada',q:'queso',H:'humita',C:'choclo',B:'bolon',R:'locro',E:'encebollado'};
const CO_REC={T:{cocido:'bolon',papa:'picada'},O:{maiz:'choclo',picada:'locro'},L:{naranjilla:'jugo'}};
const CO_EST={T:'tabla',O:'olla',L:'licuadora',V:'ventanilla',M:'mesa',$:'caja',X:'basurero','=':'mesa de paso'};
const CO_C=15, CO_R=8, CO_COL=['#2f7fd1','#d1493f'];

/* --- mundos: uno por concepto. persist:false → cada misión guarda su propio programa --- */
const KWORLDS={
  k_entrena:{kind:'cocina',ico:'🎮',n:1,persist:false,name:'Primer día',color:'#2f7fd1',desc:'Teclado para dos: mover, coger, soltar y usar'},
  k_mapa:{kind:'cocina',ico:'📍',n:2,persist:false,name:'El mapa de la cocina',color:'#2f7d6d',desc:'Coordenadas: el robot va solo a cada x, y'},
  k_grande:{kind:'cocina',ico:'🔁',n:3,persist:false,name:'Pedidos grandes',color:'#c9772b',desc:'Bucles anidados: repetir dentro de repetir'},
  k_despensa:{kind:'cocina',ico:'🥔',n:4,persist:false,name:'La despensa',color:'#8d5a3a',desc:'Variables: cuenta platos e ingredientes'},
  k_caja:{kind:'cocina',ico:'💵',n:5,persist:false,name:'La caja',color:'#7a5cc2',desc:'Operaciones: cobrar, dar vuelto y propina'},
  k_pico:{kind:'cocina',ico:'📨',n:6,persist:false,name:'Hora pico',color:'#c2433a',desc:'Mensajes entre robots y lógica: y, o, no'},
  k_punto:{kind:'cocina',ico:'⏰',n:7,persist:false,name:'En su punto',color:'#d79a1e',desc:'Repetir hasta que: ni crudo ni quemado'},
  k_propio:{kind:'cocina',ico:'⭐',n:8,persist:false,name:'Restaurante propio',color:'#4b8f3a',desc:'Bloques propios con un valor: servir mesa (x)'},
  k_batalla:{kind:'cocina',ico:'⚔️',n:9,name:'Batalla de cocinas',color:'#3b2618',desc:'Duelo: dos cocinas iguales, gana el mejor programa'},
};
const CO_CONCEPTO={
  k_entrena:{que:'eventos',como:'programa y usa al menos 8 teclas distintas entre los dos',ok:u=>[...u].filter(t=>t.startsWith('tecla:')).length>=8},
  k_mapa:{que:'coordenadas',como:'usa «ir a x y»',tipos:['co_ir']},
  k_grande:{que:'bucles',como:'usa «repetir»',tipos:['repetir']},
  k_despensa:{que:'variables',como:'usa una variable tuya',tipos:['v_set','v_chg','v_get']},
  k_caja:{que:'operaciones',como:'usa ×, + o −',tipos:['op_mul','op_add','op_sub']},
  k_pico:{que:'mensajes y lógica',como:'usa mensajes',tipos:['msg_send']},
  k_punto:{que:'repetir hasta que',como:'usa «repetir hasta que»',tipos:['hasta']},
  k_propio:{que:'bloques propios con valor',como:'usa un bloque propio con valor',tipos:['f_callp']},
};

/* --- ayudas para escribir soluciones --- */
const kI=(x,y)=>B('co_ir',{x,y}), kG=()=>B('co_coger'), kS=()=>B('co_soltar'), kU=()=>B('co_usar');
const kT=(x,y)=>[kI(x,y),kG()], kD=(x,y)=>[kI(x,y),kS()];           // tomar de… / dejar en…
const kRep=(n,...b)=>B('repetir',{n},b), kSi=(c,...b)=>B('si',{},b,c), kEs=d=>B('co_es',{d}), kW=n=>B('esperar',{n});
const kVar=v=>B('v_get',{v}), kPon=(t,k,rep)=>B(t,{[k]:0},null,null,null,{[k]:rep}), kMul=()=>B('op_mul',{a:'',b:''},null,null,null,{a:B('co_precio'),b:B('co_cant')});
const kHasta=(c,...b)=>B('hasta',{},b,c);
const KM1=[mkey('KeyD',B('co_mover',{d:'der'})),mkey('KeyA',B('co_mover',{d:'izq'})),mkey('KeyW',B('co_mover',{d:'arr'})),mkey('KeyS',B('co_mover',{d:'aba'})),mkey('KeyE',kG()),mkey('KeyQ',kS())];
const KM2=[mkey('ArrowRight',B('co_mover',{d:'der'})),mkey('ArrowLeft',B('co_mover',{d:'izq'})),mkey('ArrowUp',B('co_mover',{d:'arr'})),mkey('ArrowDown',B('co_mover',{d:'aba'})),mkey('Enter',kG()),mkey('KeyK',kS())];
const KUS=mkey('KeyF',kU());
const KTABS=['🟦 Jugador 1','🟥 Jugador 2'];
const KB_AUTO=['inicio','co_ir','co_coger','co_soltar','co_usar'];
const KB_REP=[...KB_AUTO,'esperar','repetir'];
const KB_DEC=[...KB_REP,'siempre','si','sisino','co_es','co_hay'];
const kJugo=(n,L,m)=>[...kT(...n),...kD(...L),kU(),kG(),...kD(...m)];   // naranjilla → licuadora → mesa de paso

const KLEVELS=[
 /* ---------- 1 · Primer día (teclado, en pareja) ---------- */
 {world:'k_entrena',id:'ck1a',title:'Primer turno',chips:['eventos','2 jugadores'],nb:['tecla','co_mover','co_coger','co_soltar'],b:['tecla','co_mover','co_coger','co_soltar'],
  goal:'🍃 Sirvan 3 humitas. El Jugador 1 las saca de la bandeja y las deja en la mesa de paso; el Jugador 2 las lleva a la ventanilla.',
  explain:'Cada jugador programa <b>sus propias teclas</b> en su pestaña: 4 para moverse, una para <b>coger</b> y una para <b>soltar</b>. El robot usa lo que tiene <b>delante</b>: camina contra una estación para mirarla.',
  hint:'Jugador 1: W, A, S, D para moverse, E «coger» y Q «soltar». Jugador 2: las flechas, Enter «coger» y K «soltar».',
  sol:[KM1,KM2], cheat:[KM1,KM2.slice(0,4)], ped:[{d:'humita',cant:3}],
  demo:DM('s3 s E w3 d4 d Q <4 < O ^2 >3 ^ K a4 s3 s E w3 d4 d Q <3 v2 < O ^2 >3 ^ K a4 s3 s E w3 d4 d Q <3 v2 < O ^2 >3 ^ K'),
  map:['###########V###','#......#......#','#......#......#','#.a....=....b.#','#......#......#','#......#......#','#......#......#','##H############']},
 {world:'k_entrena',id:'ck1b',title:'Tabla y olla',chips:['secuencia','usar estación'],nb:['co_usar'],b:['tecla','co_mover','co_coger','co_soltar','co_usar'],
  goal:'🍲 Sirvan 2 locros: papa → picar en la tabla → cocinar en la olla → ventanilla.',
  explain:'Pon la papa en la <b>tabla</b> y programa una tecla con «<b>usar estación</b>» para picarla. La <b>olla</b> cocina sola: deja la papa picada, espera a que salga el ✓ y cógela.',
  hint:'Jugador 1: agrega la tecla F con «usar estación». Papa → soltar en la tabla → usar → coger → mesa de paso. Jugador 2: mesa de paso → olla → esperar el ✓ → ventanilla.',
  sol:[[...KM1,KUS],KM2], cheat:[KM1,KM2], ped:[{d:'locro',cant:2}],
  demo:DM('s3 s E d2 s Q F ~30 E w3 d2 d Q <4 < O >5 > K ~200 O ^2 <2 ^ K a4 s3 s E d2 s Q F ~30 E w3 d2 d Q <3 v2 < O >5 > K ~200 O ^2 <2 ^ K'),
  map:['###########V###','#......#......#','#......#......#','#.a....=....b.O','#......#......#','#......#......#','#......#......#','##p#T##########']},
 {world:'k_entrena',id:'ck1j',boss:true,cliente:['👵','Abuela Rosita'],title:'La Abuela Rosita',chips:['equipo','contra reloj'],nb:[],b:['tecla','co_mover','co_coger','co_soltar','co_usar'],tiempo:100,
  goal:'👵 La Abuela Rosita pide 2 humitas y 2 locros, y no le gusta esperar. ¡Sírvanlos antes de que se acabe el tiempo!',
  explain:'Mientras la olla cocina, hagan otra cosa. Hablen entre ustedes: ¿quién lleva qué?',
  hint:'Usen las mismas teclas. Pongan primero un locro a cocinar y sirvan una humita mientras tanto.',
  sol:[[...KM1,KUS],KM2], ped:[{d:'humita',cant:2},{d:'locro',cant:2}],
  demo:DM('s3 s E d2 s Q F ~30 E w3 d2 d Q <4 < O >5 > K a5 s3 s E w3 d5 d Q <5 < O ^2 >3 ^ K a4 s3 s E d2 s Q F ~30 E w3 d2 d Q >2 v2 > O ^2 <2 ^ K <3 v2 < O >5 > K a5 s3 s E w3 d5 d Q <5 < O ^2 >3 ^ K >2 v2 > ~60 O ^2 <2 ^ K'),
  map:['###########V###','#......#......#','#......#......#','#.a....=....b.O','#......#......#','#......#......#','#......#......#','#Hp#T##########']},

 /* ---------- 2 · El mapa de la cocina (coordenadas) ---------- */
 {world:'k_mapa',id:'ck2a',title:'Cada cosa en su lugar',chips:['coordenadas','x , y'],nb:['inicio','co_ir'],b:KB_AUTO,
  goal:'🥤 Sirvan 1 jugo de naranjilla. Los robots ya no usan teclas: díganles a qué <b>x</b> y a qué <b>y</b> ir.',
  explain:'La cocina es un <b>plano cartesiano</b>: los números de abajo son la <b>x</b> y los de la izquierda la <b>y</b>. Si escribes el lugar de una estación, el robot se para al lado y la mira. «coger» y «soltar» esperan solos si todavía no hay nada.',
  hint:'La canasta de naranjillas está en x 0, y 5 y la licuadora en x 4, y 7. Jugador 1: ir a la canasta, coger, ir a la licuadora, soltar, usar, coger, ir a la mesa de paso (7, 2), soltar. Jugador 2: ir a (7, 2), coger, ir a (14, 5), soltar.',
  sol:[[S(B('inicio'),...kJugo([0,5],[4,7],[7,2]))],[S(B('inicio'),...kT(7,2),...kD(14,5))]], ped:[{d:'jugo'}],
  map:['####L##########','#......#......#','n......#......V','#..a...#...b..#','#......#......#','#......=......#','#......#......#','###############']},
 {world:'k_mapa',id:'ck2b',title:'¡Permiso!',chips:['coordenadas','esperar','no chocar'],nb:['esperar','repetir'],b:KB_REP,
  goal:'🌽 Sirvan 2 choclos. Hay una sola puerta entre las dos salas: si los robots se encuentran ahí, se traban.',
  explain:'El Jugador 1 lleva el maíz a la olla y el Jugador 2 lleva los choclos a la ventanilla. Los dos pasan por la <b>misma puerta</b> en (7, 4) y frente a la olla solo cabe uno. Usen «<b>esperar</b>» para darse paso y quítense del camino.',
  hint:'Frente a la olla solo cabe un robot. Jugador 1: «repetir 2: ir (3, 7), coger, ir (12, 7), soltar, ir (4, 5)»: después de dejar el maíz, se quita. Jugador 2: «repetir 2: esperar 3, ir (12, 7), coger, ir (2, 0), soltar».',
  sol:[[S(B('inicio'),kRep(2,...kT(3,7),...kD(12,7),kI(4,5)))],[S(B('inicio'),kRep(2,kW(3),...kT(12,7),...kD(2,0)))]], ped:[{d:'choclo',cant:2}],
  map:['###m########O##','#......#......#','#......#......#','#..a........b.#','#......#......#','#......#......#','#......#......#','##V############']},
 {world:'k_mapa',id:'ck2j',boss:true,cliente:['🕵️','La Inspectora'],title:'La Inspectora',chips:['coordenadas','contra reloj'],nb:[],b:KB_REP,tiempo:25,
  goal:'🕵️ La Inspectora quiere 2 jugos y 2 choclos en 25 segundos. ¡Todo en su lugar exacto!',
  explain:'El Jugador 1 hace los jugos. El Jugador 2 cocina los choclos y sirve todo. Aprovechen el tiempo mientras la olla cocina.',
  hint:'Jugador 2: «repetir 2: maíz → olla; mesa de paso → ventanilla; olla → ventanilla». Busca cada x, y en los bordes.',
  sol:[[S(B('inicio'),kRep(2,...kJugo([0,3],[3,7],[7,4])))],[S(B('inicio'),kRep(2,...kT(10,0),...kD(14,2),...kT(7,4),...kD(11,7),...kT(14,2),...kD(11,7)))]],
  ped:[{d:'jugo',cant:2},{d:'choclo',cant:2}],
  map:['###L#######V###','#......#......#','#......#......#','#..a...=...b..#','n......#......#','#......#......O','#......#......#','##########m####']},

 /* ---------- 3 · Pedidos grandes (bucles anidados) ---------- */
 {world:'k_grande',id:'ck3a',title:'Seis golpes',chips:['repetir','repetir dentro de repetir'],nb:[],b:KB_REP,golpes:6,memoria:13,
  goal:'🟤 Sirvan 3 bolones. Cada verde necesita <b>exactamente 6 golpes</b> en la tabla.',
  explain:'Con menos golpes queda duro y con más se hace puré. Y la <b>memoria 🧠</b> de cada robot solo guarda 13 bloques: en vez de copiar, pon un «repetir» <b>dentro</b> de otro. El de afuera cuenta bolones; el de adentro, golpes.',
  hint:'Jugador 1: «repetir 3: ir (2, 0), coger, ir (5, 7), soltar, [repetir 6: usar], coger, ir (7, 3), soltar». Jugador 2: «repetir 3: ir (7, 3), coger, ir (14, 4), soltar».',
  sol:[[S(B('inicio'),kRep(3,...kT(2,0),...kD(5,7),kRep(6,kU()),kG(),...kD(7,3)))],[S(B('inicio'),kRep(3,...kT(7,3),...kD(14,4)))]], ped:[{d:'bolon',cant:3}],
  map:['#####T#########','#......#......#','#......#......#','#..a...#...b..V','#......=......#','#......#......#','#......#......#','##z############']},
 {world:'k_grande',id:'ck3b',title:'Olla grande',chips:['bucles anidados','cuántas veces en total'],nb:[],b:KB_REP,olla:3,memoria:12,
  goal:'🍲 Sirvan 2 locros. Cada olla lleva <b>3 papas picadas</b>.',
  explain:'¿Cuántas papas en total? 2 × 3 = 6. Pero no puedes llevar las 6 seguidas: después de 3 hay que esperar, sacar el locro y pasarlo. El «repetir 3» va <b>dentro</b> del «repetir 2».',
  hint:'Jugador 1: «repetir 2: [repetir 3: ir (0, 2), coger, ir (3, 7), soltar], coger, ir (7, 5), soltar».',
  sol:[[S(B('inicio'),kRep(2,kRep(3,...kT(0,2),...kD(3,7)),kG(),...kD(7,5)))],[S(B('inicio'),kRep(2,...kT(7,5),...kD(12,0)))]], ped:[{d:'locro',cant:2}],
  map:['###O###########','#......#......#','#......=......#','#..a...#...b..#','#......#......#','P......#......#','#......#......#','############V##']},
 {world:'k_grande',id:'ck3j',boss:true,cliente:['🧑‍🌾','Don Goloso'],title:'Don Goloso',chips:['bucles anidados','contra reloj'],nb:[],b:KB_REP,golpes:5,olla:3,memoria:18,tiempo:35,
  goal:'🧑‍🌾 Don Goloso viene con toda la familia: 2 locros (3 papas cada uno) y 4 bolones (5 golpes cada uno) en 35 segundos.',
  explain:'Ahora los dos necesitan un «repetir» dentro de otro. El Jugador 2 hace los bolones y también sirve los locros.',
  hint:'Jugador 2: «repetir 4: verde → tabla, [repetir 5: usar], coger, ventanilla». Después, «repetir 2: mesa de paso → ventanilla».',
  sol:[[S(B('inicio'),kRep(2,kRep(3,...kT(0,3),...kD(3,7)),kG(),...kD(7,4)))],[S(B('inicio'),kRep(4,...kT(14,2),...kD(12,7),kRep(5,kU()),kG(),...kD(10,0)),kRep(2,...kT(7,4),...kD(10,0)))]],
  ped:[{d:'bolon',cant:4},{d:'locro',cant:2}],
  map:['###O########T##','#......#......#','#......#......#','#..a...=...b..#','P......#......#','#......#......z','#......#......#','##########V####']},

 /* ---------- 4 · La despensa (variables) ---------- */
 {world:'k_despensa',id:'ck4a',title:'¿Cuántos serví?',chips:['variable','cambiar en 1','monitor'],nb:['siempre','sisino','co_hay','v_chg','v_get','co_anotar'],b:[...KB_DEC.filter(x=>x!=='co_es'),'v_set','v_chg','v_get','co_anotar'],vars:['platos'],oculta:true,
  goal:'📝 Hoy vienen <b>no se sabe cuántos</b> clientes. Sirvan un jugo a cada uno y, cuando ya no haya nadie, anoten en la caja cuántos platos sirvieron.',
  explain:'El contador del restaurante se dañó. Haz el tuyo: una <b>variable</b> «platos» que sube 1 cada vez que sirves. Mira su número en el monitor. Cada vez que juegan, llega una cantidad distinta.',
  hint:'Jugador 2: «por siempre: si ¿hay clientes? entonces (mesa de paso → ventanilla, cambiar platos en 1), si no (ir a la caja (11, 0), anotar (platos))».',
  sol:[[S(B('inicio'),B('siempre',{},kJugo([1,7],[5,7],[7,3])))],[S(B('inicio'),B('siempre',{},[B('sisino',{},[...kT(7,3),...kD(14,5),B('v_chg',{v:'platos',n:1})],B('co_hay'),[kI(11,0),kPon('co_anotar','n',kVar('platos'))])]))]],
  azar:{n:[4,8],de:['jugo']},
  map:['#n###L#########','#......#......#','#......#......V','#..a...#...b..#','#......=......#','#......#......#','#......#......#','###########$###']},
 {world:'k_despensa',id:'ck4b',title:'Se acaba, se compra',chips:['dos variables','fijar','comparar'],nb:['v_set','op_lt','co_es','co_comprar'],b:[...KB_DEC,'v_set','v_chg','v_get','op_lt','op_eq','co_comprar'],vars:['humitas','choclos'],stock:{humita:3,choclo:3},compras:5,
  goal:'🧺 Sirvan 12 pedidos. Al abrir hay <b>3 humitas y 3 choclos</b>. Si meten la mano en una bandeja vacía, el cliente se queja.',
  explain:'Las bandejas están tapadas: no se ve cuánto queda. Lleva la cuenta con <b>dos variables</b>: empiezan en 3, bajan 1 cada vez que coges y, al <b>llenar la bandeja</b>, quedan en 4. Solo hay dinero para llenar <b>5 veces</b>, así que hazlo solo cuando se acaba.',
  hint:'Jugador 1: «fijar humitas a 3», «fijar choclos a 3», «repetir 12: si humitas < 1 (llenar bandeja de humitas, fijar humitas a 4); lo mismo con choclos; si el pedido es humita (ir (0, 5), coger, cambiar humitas en −1) si no (ir (3, 7), coger, cambiar choclos en −1); ir a la mesa de paso, soltar».',
  sol:[[S(B('inicio'),B('v_set',{v:'humitas',n:3}),B('v_set',{v:'choclos',n:3}),kRep(12,
      kSi(B('op_lt',{a:'',b:1},null,null,null,{a:kVar('humitas')}),B('co_comprar',{i:'humita'}),B('v_set',{v:'humitas',n:4})),
      kSi(B('op_lt',{a:'',b:1},null,null,null,{a:kVar('choclos')}),B('co_comprar',{i:'choclo'}),B('v_set',{v:'choclos',n:4})),
      B('sisino',{},[...kT(0,5),B('v_chg',{v:'humitas',n:-1})],kEs('humita'),[...kT(3,7),B('v_chg',{v:'choclos',n:-1})]),...kD(7,2)))],
    [S(B('inicio'),B('siempre',{},[...kT(7,2),...kD(12,7)]))]],
  azar:{n:[12,12],de:['humita','choclo'],todos:true},
  map:['###C########V##','#......#......#','H......#......#','#..a...#...b..#','#......#......#','#......=......#','#......#......#','###############']},
 {world:'k_despensa',id:'ck4j',boss:true,cliente:['🧮','El Contador'],title:'El Contador',chips:['variables','todo junto'],nb:[],b:[...KB_DEC,'v_set','v_chg','v_get','op_lt','op_eq','co_comprar','co_anotar'],vars:['humitas','choclos','platos'],stock:{humita:2,choclo:4},compras:5,oculta:true,tiempo:45,
  goal:'🧮 El Contador revisa todo: sirvan a todos los clientes sin que falte nada y anoten el total exacto en la caja.',
  explain:'Al abrir hay <b>2 humitas y 4 choclos</b>. No se sabe cuántos clientes vienen. El Jugador 1 cuida la despensa y el Jugador 2 cuenta los platos.',
  hint:'Junten sus dos programas anteriores. Ojo: ahora las variables empiezan en otros números.',
  sol:[[S(B('inicio'),B('v_set',{v:'humitas',n:2}),B('v_set',{v:'choclos',n:4}),B('siempre',{},[
      kSi(B('op_lt',{a:'',b:1},null,null,null,{a:kVar('humitas')}),B('co_comprar',{i:'humita'}),B('v_set',{v:'humitas',n:4})),
      kSi(B('op_lt',{a:'',b:1},null,null,null,{a:kVar('choclos')}),B('co_comprar',{i:'choclo'}),B('v_set',{v:'choclos',n:4})),
      B('sisino',{},[...kT(2,0),B('v_chg',{v:'humitas',n:-1})],kEs('humita'),[...kT(5,7),B('v_chg',{v:'choclos',n:-1})]),...kD(7,4)]))],
    [S(B('inicio'),B('siempre',{},[B('sisino',{},[...kT(7,4),...kD(10,7),B('v_chg',{v:'platos',n:1})],B('co_hay'),[kI(14,2),kPon('co_anotar','n',kVar('platos'))])]))]],
  azar:{n:[7,11],de:['humita','choclo']},
  map:['#####C####V####','#......#......#','#......#......#','#..a...=...b..#','#......#......#','#......#......$','#......#......#','##H############']},

 /* ---------- 5 · La caja (operaciones) ---------- */
 {world:'k_caja',id:'ck5a',title:'La cuenta, por favor',chips:['multiplicar','sensor dentro de un bloque'],nb:['co_cant','co_precio','op_mul','co_cobrar'],b:[...KB_DEC.filter(x=>x!=='co_es'),'co_cant','co_precio','op_mul','op_add','op_sub','co_cobrar'],cobro:'total',monitor:['co_cant','co_precio'],
  goal:'💵 Atiendan a 4 clientes: sirvan los jugos que piden y cóbrenles la cuenta exacta.',
  explain:'Cada cliente pide otra <b>cantidad</b> y el <b>precio</b> cambia. Mira los dos números en el monitor: la cuenta es <b>precio × cantidad</b>. Los sensores se pueden meter dentro de «×» y dentro de «repetir».',
  hint:'Jugador 2: «por siempre: [repetir (cantidad pedida): mesa de paso → ventanilla], ir a la caja (14, 2), cobrar (precio × cantidad)».',
  sol:[[S(B('inicio'),B('siempre',{},kJugo([0,5],[4,7],[7,4])))],[S(B('inicio'),B('siempre',{},[B('repetir',{n:1},[...kT(7,4),...kD(14,5)],null,null,{n:B('co_cant')}),kI(14,2),kPon('co_cobrar','n',kMul())]))]],
  azar:{n:[4,4],de:['jugo'],cant:[1,4],precio:[2,5]},cola:1,
  map:['####L##########','#......#......#','n......#......V','#..a...=...b..#','#......#......#','#......#......$','#......#......#','###############']},
 {world:'k_caja',id:'ck5b',title:'El vuelto',chips:['restar','operación dentro de operación'],nb:['co_pago','op_sub','co_vuelto'],b:[...KB_DEC.filter(x=>x!=='co_es'),'co_cant','co_precio','co_pago','op_mul','op_add','op_sub','co_vuelto'],cobro:'vuelto',monitor:['co_cant','co_precio','co_pago'],
  goal:'💵 Los clientes pagan con billetes. Sirvan a 4 clientes y den el <b>vuelto exacto</b>.',
  explain:'Vuelto = con cuánto paga − la cuenta. Y la cuenta es precio × cantidad. Una operación puede ir <b>dentro</b> de otra: «paga con − (precio × cantidad)».',
  hint:'En el lado derecho de «−» arrastra el bloque «×». Al lado izquierdo, «paga con».',
  sol:[[S(B('inicio'),B('siempre',{},kJugo([2,0],[5,7],[7,3])))],[S(B('inicio'),B('siempre',{},[B('repetir',{n:1},[...kT(7,3),...kD(10,7)],null,null,{n:B('co_cant')}),kI(12,0),kPon('co_vuelto','n',B('op_sub',{a:'',b:''},null,null,null,{a:B('co_pago'),b:kMul()}))]))]],
  azar:{n:[4,4],de:['jugo'],cant:[1,4],precio:[1,5],pago:true},cola:1,
  map:['#####L####V####','#......#......#','#......#......#','#..a...#...b..#','#......=......#','#......#......#','#......#......#','##n#########$##']},
 {world:'k_caja',id:'ck5j',boss:true,cliente:['🎩','Señor Propina'],title:'El Señor Propina',chips:['× y +','contra reloj'],nb:['co_propina','op_add'],b:[...KB_DEC.filter(x=>x!=='co_es'),'co_cant','co_precio','co_propina','op_mul','op_add','op_sub','co_cobrar'],cobro:'propina',monitor:['co_cant','co_precio','co_propina'],tiempo:60,
  goal:'🎩 El Señor Propina trae a sus amigos: 5 cuentas, cada una con su propina. Cobren todo junto y exacto.',
  explain:'La cuenta es precio × cantidad <b>+ propina</b>. Primero se multiplica y después se suma: mete el «×» dentro del «+».',
  hint:'«cobrar ((precio × cantidad) + propina)».',
  sol:[[S(B('inicio'),B('siempre',{},kJugo([0,4],[3,7],[7,5])))],[S(B('inicio'),B('siempre',{},[B('repetir',{n:1},[...kT(7,5),...kD(11,7)],null,null,{n:B('co_cant')}),kI(14,5),kPon('co_cobrar','n',B('op_add',{a:'',b:''},null,null,null,{a:kMul(),b:B('co_propina')}))]))]],
  azar:{n:[5,5],de:['jugo'],cant:[1,3],precio:[2,6],propina:[1,4]},cola:1,
  map:['###L#######V###','#......#......#','#......=......$','n..a...#...b..#','#......#......#','#......#......#','#......#......#','###############']},

 /* ---------- 6 · Hora pico (mensajes y lógica) ---------- */
 {world:'k_pico',id:'ck6a',title:'¡Listo!',chips:['enviar mensaje','al recibir'],nb:['msg_send','msg_hat'],b:[...KB_REP,'msg_send','msg_hat'],sinInicioJ:[1],sinEspera:true,
  goal:'📨 Sirvan 3 choclos. El Jugador 2 no tiene «al hacer clic en ▶»: solo se mueve cuando el Jugador 1 le avisa.',
  explain:'Es hora pico y nadie espera: si el robot intenta coger algo que no está listo, se va con las manos vacías. Cuando el choclo ya esté en la mesa de paso, el Jugador 1 <b>envía</b> «listo» y el Jugador 2 hace lo que está debajo de «<b>al recibir</b> listo».',
  hint:'Jugador 1: «repetir 3: maíz → olla, esperar 4, coger, mesa de paso, enviar listo». Jugador 2: «al recibir listo: mesa de paso → ventanilla».',
  sol:[[S(B('inicio'),kRep(3,...kT(2,0),...kD(5,7),kW(4),kG(),...kD(7,3),B('msg_send',{m:'listo'})))],[S(B('msg_hat',{m:'listo'}),...kT(7,3),...kD(14,5))]],
  ped:[{d:'choclo',cant:3}],
  map:['#####O#########','#......#......#','#......#......V','#..a...#...b..#','#......=......#','#......#......#','#......#......#','##m############']},
 {world:'k_pico',id:'ck6b',title:'¿Con queso o sin queso?',chips:['y','o','no','mensajes de ida y vuelta'],nb:['co_alerg','op_and','op_or','op_not'],b:[...KB_DEC,'msg_send','msg_hat','co_alerg','op_and','op_or','op_not'],sinInicioJ:[1],sinEspera:true,cola:1,conQueso:['bolon','locro'],
  goal:'🧀 El <b>bolón</b> y el <b>locro</b> llevan queso; el encebollado no. Pero si el cliente es <b>alérgico</b>, nunca. Atiendan a 6 clientes.',
  explain:'La regla en palabras: poner queso si (es bolón <b>o</b> es locro) <b>y no</b> es alérgico. El Jugador 1 trae el plato a la mesa de paso y avisa; el Jugador 2 decide el queso, sirve y avisa «siguiente».',
  hint:'Jugador 1: «al hacer clic en ▶: enviar siguiente» y «al recibir siguiente: si es bolón → cogerlo; si es locro → cogerlo; si es encebollado → cogerlo; mesa de paso; enviar queso». Jugador 2: «al recibir queso: si ⟨⟨bolón o locro⟩ y ⟨no alérgico⟩⟩ → queso a la mesa de paso; mesa de paso → ventanilla; enviar siguiente».',
  sol:[[S(B('inicio'),B('msg_send',{m:'siguiente'})),S(B('msg_hat',{m:'siguiente'}),kSi(kEs('bolon'),...kT(0,5)),kSi(kEs('locro'),...kT(0,2)),kSi(kEs('encebollado'),...kT(3,7)),...kD(7,3),B('msg_send',{m:'queso'}))],
    [S(B('msg_hat',{m:'queso'}),kSi(B('op_and',{},null,null,null,{a:B('op_or',{},null,null,null,{a:kEs('bolon'),b:kEs('locro')}),b:B('op_not',{},null,null,null,{a:B('co_alerg')})}),...kT(14,5),...kD(7,3)),...kT(7,3),...kD(11,0),B('msg_send',{m:'siguiente'}))]],
  azar:{n:[6,6],de:['bolon','locro','encebollado'],alergia:.4,todos:true},
  map:['###E###########','#......#......#','B......#......q','#..a...#...b..#','#......=......#','R......#......#','#......#......#','###########V###']},
 {world:'k_pico',id:'ck6j',boss:true,cliente:['⏰','Doña Apuro'],title:'Doña Apuro',chips:['mensajes','lógica','contra reloj'],nb:[],b:[...KB_DEC,'msg_send','msg_hat','co_alerg','op_and','op_or','op_not'],sinInicioJ:[1],sinEspera:true,cola:1,conQueso:['humita','locro'],tiempo:60,
  goal:'⏰ Doña Apuro cambió el menú: ahora llevan queso la <b>humita</b> y el <b>locro</b> (salvo alérgicos), y también hay jugos. ¡8 pedidos en 60 segundos!',
  explain:'La misma idea con otra regla. El jugo se prepara en la licuadora y nunca lleva queso.',
  hint:'Cambia la condición del Jugador 2 y agrega al Jugador 1 «si el pedido es jugo: naranjilla → licuadora, usar, coger».',
  sol:[[S(B('inicio'),B('msg_send',{m:'siguiente'})),S(B('msg_hat',{m:'siguiente'}),kSi(kEs('humita'),...kT(0,5)),kSi(kEs('locro'),...kT(0,2)),kSi(kEs('jugo'),...kT(2,7),...kD(5,7),kU(),kG()),...kD(7,3),B('msg_send',{m:'queso'}))],
    [S(B('msg_hat',{m:'queso'}),kSi(B('op_and',{},null,null,null,{a:B('op_or',{},null,null,null,{a:kEs('humita'),b:kEs('locro')}),b:B('op_not',{},null,null,null,{a:B('co_alerg')})}),...kT(10,7),...kD(7,3)),...kT(7,3),...kD(11,0),B('msg_send',{m:'siguiente'}))]],
  azar:{n:[8,8],de:['humita','locro','jugo'],alergia:.4,todos:true},
  map:['##n##L####q####','#......#......#','H......#......#','#..a...#...b..#','#......=......#','R......#......#','#......#......#','###########V###']},

 /* ---------- 7 · En su punto (repetir hasta que) ---------- */
 {world:'k_punto',id:'ck7a',title:'El jugo perfecto',chips:['repetir hasta que','sensor'],nb:['hasta','co_espesor','op_gt'],b:[...KB_REP,'hasta','co_espesor','op_gt','op_lt'],licua:[5,14],monitor:['co_espesor'],
  goal:'🥤 Sirvan 3 jugos perfectos: el espesor tiene que quedar <b>entre 80 y 100</b>.',
  explain:'Cada naranjilla es distinta y cada licuada sube el espesor una cantidad que no se sabe. No puedes contar cuántas veces: licúa <b>hasta que</b> el sensor pase de 80. Mira el número en el monitor.',
  hint:'Jugador 1: «repetir 3: naranjilla → licuadora, [repetir hasta que ⟨espesor del jugo > 80⟩: usar], coger, mesa de paso».',
  sol:[[S(B('inicio'),kRep(3,...kT(0,4),...kD(4,7),kHasta(B('op_gt',{a:'',b:80},null,null,null,{a:B('co_espesor')}),kU()),kG(),...kD(7,2)))],[S(B('inicio'),kRep(3,...kT(7,2),...kD(14,4)))]],
  ped:[{d:'jugo',cant:3}],
  map:['####L##########','#......#......#','#......#......#','n..a...#...b..V','#......#......#','#......=......#','#......#......#','###############']},
 {world:'k_punto',id:'ck7b',title:'Ni crudo ni quemado',chips:['repetir hasta que','¿está listo?'],nb:['co_listo','co_frente'],b:[...KB_REP,'hasta','co_listo','co_frente'],coc:[3,9],quema:1.5,sinEspera:true,
  goal:'🌽 Sirvan 3 choclos. Esta olla es vieja: a veces tarda 3 segundos y a veces 9. Si lo dejan de más, <b>se quema</b>.',
  explain:'«esperar 5» a veces es poco y a veces mucho. Mejor: «<b>repetir hasta que</b> ⟨¿está listo?⟩: esperar 0.2». El robot revisa la olla a cada rato. El Jugador 2 puede hacer lo mismo con la mesa de paso.',
  hint:'Jugador 1: «repetir 3: maíz → olla, [repetir hasta que ¿está listo?: esperar 0.2], coger, mesa de paso». Jugador 2: «ir a la mesa de paso, [repetir hasta que ¿delante hay choclo?: esperar 0.2], coger…».',
  sol:[[S(B('inicio'),kRep(3,...kT(2,0),...kD(4,7),kHasta(B('co_listo'),kW(.2)),kG(),...kD(7,4)))],[S(B('inicio'),kRep(3,kI(7,4),kHasta(B('co_frente',{d:'choclo'}),kW(.2)),kG(),...kD(12,0)))]],
  ped:[{d:'choclo',cant:3}],
  map:['####O##########','#......#......#','#......#......#','#..a...=...b..#','#......#......#','#......#......#','#......#......#','##m#########V##']},
 {world:'k_punto',id:'ck7j',boss:true,cliente:['👨‍🍳','Chef Perfección'],title:'El Chef Perfección',chips:['repetir hasta que','contra reloj'],nb:[],b:[...KB_REP,'hasta','co_listo','co_frente','co_espesor','op_gt','op_lt'],licua:[4,12],coc:[3,8],quema:1.5,sinEspera:true,monitor:['co_espesor'],tiempo:60,
  goal:'👨‍🍳 El Chef Perfección quiere 3 jugos (espesor de 80 a 100) y 3 choclos en su punto. Tienen 60 segundos.',
  explain:'El Jugador 1 cuida la licuadora. El Jugador 2 cuida la olla y sirve todo. Nadie puede adivinar: los dos tienen que <b>revisar hasta que</b> esté listo.',
  hint:'Jugador 2: «repetir 3: maíz → olla, [hasta que ¿está listo?], coger, ventanilla, ir a la mesa de paso, [hasta que ¿delante hay jugo?], coger, ventanilla».',
  sol:[[S(B('inicio'),kRep(3,...kT(0,3),...kD(3,7),kHasta(B('op_gt',{a:'',b:80},null,null,null,{a:B('co_espesor')}),kU()),kG(),kI(7,4),kHasta(B('op_not',{},null,null,null,{a:B('co_frente',{d:'jugo'})}),kW(.2)),kS()))],
    [S(B('inicio'),kRep(3,...kT(10,0),...kD(14,3),kHasta(B('co_listo'),kW(.2)),kG(),...kD(11,7),kI(7,4),kHasta(B('co_frente',{d:'jugo'}),kW(.2)),kG(),...kD(11,7)))]],
  ped:[{d:'jugo',cant:3},{d:'choclo',cant:3}],
  map:['###L#######V###','#......#......#','#......#......#','#..a...=...b..#','n......#......O','#......#......#','#......#......#','##########m####']},

 /* ---------- 8 · Restaurante propio (bloques propios con valor) ---------- */
 {world:'k_propio',id:'ck8a',title:'Las mesas del salón',chips:['definir con valor','parámetro'],nb:['f_defp','f_callp','f_param'],b:[...KB_REP,'f_defp','f_callp','f_param'],memoria:12,
  goal:'🍽️ Lleven un jugo a cada una de las 4 mesas del salón. La memoria 🧠 es de 12 bloques.',
  explain:'Servir la mesa 5 y servir la mesa 13 es lo mismo; solo cambia la <b>x</b>. Haz tu bloque «<b>servir mesa</b> con <b>valor</b>» y pon «valor» en la x. Después lo usas con cada mesa.',
  hint:'Jugador 2: «definir servir mesa con valor: ir (4, 3), coger, ir a x (valor) y 7, soltar». Y «al hacer clic en ▶: servir mesa con 5, con 7, con 10 y con 13».',
  sol:[[S(B('inicio'),kRep(4,...kJugo([2,0],[2,7],[4,3])))],[S(B('f_defp',{name:'servir mesa'}),...kT(4,3),B('co_ir',{x:5,y:7},null,null,null,{x:B('f_param')}),kS()),S(B('inicio'),...[5,7,10,13].map(n=>B('f_callp',{name:'servir mesa',n})))]],
  ped:[5,7,10,13].map(mesa=>({d:'jugo',mesa})),
  map:['##L##M#M##M##M#','#...#.........#','#...#.........#','#.a.#.....b...#','#...=.........#','#...#.........#','#...#.........#','##n############']},
 {world:'k_propio',id:'ck8b',title:'Pedidos y campana',chips:['bloque propio con cantidad','bucle dentro'],nb:[],b:[...KB_REP,'siempre','f_defp','f_callp','f_param'],memoria:13,cola:1,campana:true,
  goal:'🔔 Llegan 4 pedidos de 3, 1, 4 y 2 jugos. Al terminar <b>cada pedido</b> hay que tocar la campana de la ventanilla con «usar estación».',
  explain:'Ahora el valor es <b>cuántos</b>. Dentro de tu bloque va un «repetir (valor)» y al final la campana. Si tocas la campana antes de tiempo o sirves de más, el cliente se queja.',
  hint:'Jugador 2: «definir pedido con valor: [repetir (valor): ir (7, 3), coger, ir (14, 4), soltar], usar». Y «al hacer clic en ▶: pedido con 3, con 1, con 4 y con 2».',
  sol:[[S(B('inicio'),B('siempre',{},kJugo([2,0],[5,7],[7,3])))],[S(B('f_defp',{name:'pedido'}),B('repetir',{n:1},[...kT(7,3),...kD(14,4)],null,null,{n:B('f_param')}),kU()),S(B('inicio'),...[3,1,4,2].map(n=>B('f_callp',{name:'pedido',n})))]],
  ped:[3,1,4,2].map(cant=>({d:'jugo',cant})),
  map:['#####L#########','#......#......#','#......#......#','#..a...#...b..V','#......=......#','#......#......#','#......#......#','##n############']},
 {world:'k_propio',id:'ck8j',boss:true,cliente:['🌟','La Gran Inauguración'],title:'El gran servicio',chips:['bloques propios','los dos programas'],nb:[],b:[...KB_REP,'siempre','f_defp','f_callp','f_param'],golpes:3,memoria:26,tiempo:35,
  goal:'🌟 ¡Se inaugura su restaurante! 6 mesas: jugo en 5 y 6, bolón en 8, 10 y 11, y jugo en 13. Tienen 35 segundos.',
  explain:'El Jugador 1 define «jugos (valor)» y «bolones (valor)». El Jugador 2 define «servir mesa (valor)». El orden importa: lo que sale primero a la mesa de paso se sirve primero. Cada bolón lleva 3 golpes.',
  hint:'Jugador 1: «jugos con 2, bolones con 3, jugos con 1». Jugador 2: «servir mesa con 5, 6, 8, 10, 11 y 13».',
  sol:[[S(B('f_defp',{name:'jugos'}),B('repetir',{n:1},kJugo([1,0],[1,7],[4,3]),null,null,{n:B('f_param')})),S(B('f_defp',{name:'bolones'}),B('repetir',{n:1},[...kT(3,0),...kD(3,7),kRep(3,kU()),kG(),...kD(4,3)],null,null,{n:B('f_param')})),
      S(B('inicio'),B('f_callp',{name:'jugos',n:2}),B('f_callp',{name:'bolones',n:3}),B('f_callp',{name:'jugos',n:1}))],
    [S(B('f_defp',{name:'servir mesa'}),...kT(4,3),B('co_ir',{x:5,y:7},null,null,null,{x:B('f_param')}),kS()),S(B('inicio'),...[5,6,8,10,11,13].map(n=>B('f_callp',{name:'servir mesa',n})))]],
  ped:[[5,'jugo'],[6,'jugo'],[8,'bolon'],[10,'bolon'],[11,'bolon'],[13,'jugo']].map(([mesa,d])=>({d,mesa})),
  map:['#L#T#MM#M#MM#M#','#...#.........#','#...#.........#','#.a.#.....b...#','#...=.........#','#...#.........#','#...#.........#','#n#z###########']},

 /* ---------- 9 · Batalla de cocinas (duelo) ---------- */
 {world:'k_batalla',id:'ckduelo',duel:true,zone:'robot',title:'Batalla de cocinas',chips:['duelo','estrategia','tu mejor programa'],nb:[],b:[...KB_DEC,'hasta','co_listo','co_llevo','co_frente','v_set','v_chg','v_get','op_lt','op_gt','op_eq','op_add','op_sub','op_mul','op_and','op_or','op_not','msg_send','msg_hat','f_def','f_call','f_defp','f_callp','f_param'],golpes:3,cola:3,tiempo:90,
  goal:'⚔️ Dos cocinas iguales, los mismos pedidos y 90 segundos. ¡Gana el programa que sirve más platos!',
  explain:'Cada cocina tiene <b>sus propias coordenadas</b>: x de 0 a 6. Los dos programas sirven igual a la izquierda o a la derecha. Se acepta cualquiera de los 3 primeros pedidos, así que puedes cocinar uno mientras haces otro.',
  hint:'Empieza simple: «por siempre: si es jugo → hacer jugo; si es choclo → hacer choclo; si es bolón → hacer bolón». Después mejora: ¿qué puedes hacer mientras la olla cocina?',
  sol:null,
  azar:{n:[60,60],de:['jugo','choclo','bolon']},
  map:['##L#O##'+'#'+'##L#O##','#.....#'+'#'+'#.....#','n.....#'+'#'+'n.....#','#.....V'+'#'+'#.....V','#..a..#'+'#'+'#..b..#','m.....#'+'#'+'m.....#','#.....X'+'#'+'#.....X','##z#T##'+'#'+'##z#T##']},
];
// programa básico de una cocina del duelo (solución y robot de práctica): hace el pedido que toca
const kDuelo=()=>[S(B('inicio'),B('siempre',{},[
  kSi(kEs('jugo'),...kT(0,5),...kD(2,7),kU(),kG(),...kD(6,4)),
  kSi(kEs('choclo'),...kT(0,2),...kD(4,7),kG(),...kD(6,4)),
  kSi(kEs('bolon'),...kT(2,0),...kD(4,0),kRep(3,kU()),kG(),...kD(6,4))]))];
for(const l of KLEVELS){ l.players=2; l.tabs=KTABS; l.newBlocks=l.nb; l.blocks=[...new Set(l.b)]; l.goal2={k:l.duel?'duelo':'servir'}; if(l.world!=='k_entrena') l.noKeys=true; /*SOL*/if(l.duel) l.sol=[kDuelo(),kDuelo()];/*FIN-SOL*/ }
const KFREE={world:'k_batalla',id:'cklibre',title:'Cocina libre',free:true,propio:true,players:2,tabs:KTABS,chips:['crea'],newBlocks:[],golpes:3,cola:3,blocks:[...new Set(KLEVELS.flatMap(l=>l.b))].filter(t=>!['co_anotar','co_cobrar','co_vuelto','co_comprar','co_cant','co_precio','co_propina','co_pago','co_alerg'].includes(t)),
  goal:'🧪 Cocina libre: hay de todo y los clientes no paran de llegar. Prueben teclas o programas automáticos.',
  explain:'Todas las estaciones en una sola cocina. Inventen su propia manera de repartirse el trabajo.',
  hint:'¿Quién cocina y quién sirve? Prueben con mensajes.', sol:[[],[]],
  azar:{n:[200,200],de:['jugo','choclo','bolon','humita','locro']},
  map:['##n#L#p#T#z##V#','#.............#','m.............H','#..a.......b..#','O......=......#','#.............#','#.............X','###############']};

/* =========================================================
   ESTADO Y MOTOR
   ========================================================= */
const CO={g:[],st:{},eq:[],perdio:false,t:0,gana:'',tit:'',cara:0};
const coK=(c,r)=>c+','+r;
const coCh=(c,r)=>c<0||r<0||c>=CO_C||r>=CO_R?'#':CO.g[r][c];
const coSt=(c,r)=>CO.st[coK(c,r)]||null;
const coEq=p=>CO.eq[p.eq]||CO.eq[0];
const coAz=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const coSay=(p,t,n)=>{p.bubble=t; p.bubbleT=n||70;};
const coCopia=o=>JSON.parse(JSON.stringify(o));
function coPedidos(lv){
  const P=[];
  if(lv.ped) for(const x of lv.ped) P.push(Object.assign({cant:1},x));
  if(lv.azar){
    const A=lv.azar, n=coAz(...A.n);
    for(let i=0;i<n;i++){ const o={d:A.de[coAz(0,A.de.length-1)],cant:A.cant?coAz(...A.cant):1};
      if(A.precio) o.precio=coAz(...A.precio); if(A.propina) o.propina=coAz(...A.propina);
      if(A.pago){ const tot=o.precio*o.cant+(o.propina||0); o.pago=[5,10,20].filter(b=>b>tot)[0]||tot+5; }
      if(A.alergia) o.alerg=Math.random()<A.alergia; P.push(o); }
    // que salgan todos los platos y los casos importantes (con queso, alérgico…), no solo los que da la suerte
    if(A.todos){ A.de.forEach((d,i)=>{P[i].d=d;}); const q=lv.conQueso; if(q){ P[A.de.length].d=q[0]; P[A.de.length].alerg=true; q.forEach(d=>{ const j=A.de.indexOf(d); if(j>=0) P[j].alerg=false; }); }
      for(let i=P.length-1;i>0;i--){const j=coAz(0,i); [P[i],P[j]]=[P[j],P[i]];} }
  }
  P.forEach(o=>{o.ent=0; o.prep=0;}); return P;
}
function coLoad(lv){
  CO.g=lv.map.map(f=>f.split('')); CO.st={}; CO.perdio=false; CO.t=lv.tiempo?lv.tiempo*60:0; CO.cara=0; CO.compras=lv.compras||0; CO.stock=lv.stock?Object.assign({},lv.stock):null; CO.mem=null;
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0; GW=CO_C; CO.bg=null; CO.lv=lv;
  const ini={};
  for(let r=0;r<CO_R;r++) for(let c=0;c<CO_C;c++){ const ch=CO.g[r][c]; if(ch==='a'||ch==='b'){ini[ch]=[c,r]; CO.g[r][c]='.';} else if(ch!=='.'&&ch!=='#') CO.st[coK(c,r)]={ch,c,r,item:null,t:0,n:0,esp:0,golpes:0}; }
  const P=coPedidos(lv); CO.eq=lv.duel?[{ped:P,serv:0,quejas:0},{ped:coCopia(P),serv:0,quejas:0}]:[{ped:P,serv:0,quejas:0}];
  for(let i=0;i<(lv.players===1?1:2);i++){ const s=ini[i?'b':'a'];   // un solo robot en los ejercicios de Aprende (48-aprende-cocina.js)
    const p={i,eq:lv.duel?i:0,ox:lv.duel&&i?8:0,c:s[0],r:s[1],nc:s[0],nr:s[1],x:s[0]*T,y:s[1]*T,w:T,h:T,dir:'aba',item:null,bubble:'',bubbleT:0,held:null,msgs:new Set(),blq:0,act:0,paso:0,color:CO_COL[i],name:'J'+(i+1)};
    if(lv.duel){ p.vars={}; if(i===1){ const rv=duRival(), hay=(robotOf()[1]||[]).some(st=>st.blocks[0]&&DEFS[st.blocks[0].type].hat);
        if(rv==='otro'&&(robotOf()[2]||[]).length){p.i=2; p.name=duNombre()||'Otro grupo';}
        else if(rv==='practica'||!hay){p.practica=true; p.i=9; p.name='Robot de práctica';} } }
    players.push(p); }
}
// programa del robot de práctica: no está en ninguna hoja del alumno (stacksOf lo pide con el jugador 9)
let _coPrac=null;
const coPractica=()=>_coPrac||(_coPrac=kDuelo().map(s=>({id:uid(),x:0,y:0,blocks:s.map(buildSpec)})));
const coDV={der:[1,0],izq:[-1,0],arr:[0,-1],aba:[0,1]};
const coFrente=p=>{const v=coDV[p.dir]; return coSt(p.c+v[0],p.r+v[1]);};
const coOcupa=(c,r,yo)=>players.some(o=>o!==yo&&((o.c===c&&o.r===r)||(o.nc===c&&o.nr===r)));
function* coWait(n){for(let i=0;i<n;i++) yield;}
// camino más corto (BFS) hasta una casilla o hasta quedar junto a una estación
function coCamino(p,c,r,esquiva){
  const est=coCh(c,r)!=='.', fin=(x,y)=>est?Math.abs(x-c)+Math.abs(y-r)===1:x===c&&y===r;
  if(fin(p.c,p.r)) return [];
  const de={}, q=[[p.c,p.r]]; de[coK(p.c,p.r)]=null;
  while(q.length){ const [x,y]=q.shift();
    if(fin(x,y)&&!(x===p.c&&y===p.r)){ const out=[]; let k=coK(x,y); while(de[k]!==null){out.unshift(k.split(',').map(Number)); k=de[k];} return out; }
    for(const d of ['der','izq','arr','aba']){ const v=coDV[d], a=x+v[0], b=y+v[1], k=coK(a,b); if(k in de||coCh(a,b)!=='.'||(esquiva&&coOcupa(a,b,p))) continue; de[k]=coK(x,y); q.push([a,b]); } }
  return null;
}
const coMira=(p,c,r)=>{p.dir=c>p.c?'der':c<p.c?'izq':r<p.r?'arr':'aba';};
function* coPaso(p,c,r){
  coMira(p,c,r); p.nc=c; p.nr=r; const sx=p.x, sy=p.y, n=p.practica?13:9;
  for(let f=1;f<=n;f++){p.x=sx+(c*T-sx)*f/n; p.y=sy+(r*T-sy)*f/n; p.paso++; yield;}
  p.c=c; p.r=r; p.blq=0;
}
function* coEspera(p,ok,que){   // coger y soltar esperan solos, salvo en teclado y en «hora pico»
  if(ok()) return true; if(!level.noKeys||level.sinEspera) return false;
  let f=0; while(!ok()){ if(f++%80===0) coSay(p,'⏳ '+que,70); yield; } return true;
}
function* coAct(p,b){
  switch(b.type){
    case 'co_mover': { const d=coDV[b.args.d]?b.args.d:'der', v=coDV[d], c=p.c+v[0], r=p.r+v[1]; p.dir=d;
      if(coCh(c,r)!=='.'||coOcupa(c,r,p)){yield* coWait(5); break;} yield* coPaso(p,c,r); break; }
    case 'co_ir': {
      const x=Math.round(N(p,b,'x')), y=Math.round(N(p,b,'y')), ancho=level.duel?7:CO_C;
      if(x<0||x>=ancho||y<0||y>=CO_R){coSay(p,`(${x}, ${y}) está fuera de la cocina`,90); yield* coWait(40); break;}
      const c=x+p.ox, r=CO_R-1-y;
      if(coCh(c,r)!=='.'&&!coCamino(p,c,r,false)){coSay(p,`No puedo llegar a (${x}, ${y})`,90); yield* coWait(40); break;}
      while(true){
        const via=coCamino(p,c,r,true)||coCamino(p,c,r,false); if(!via){coSay(p,`No puedo llegar a (${x}, ${y})`,90); yield* coWait(40); break;}
        if(!via.length){ if(coCh(c,r)!=='.') coMira(p,c,r); break; }
        const [a,e]=via[0]; if(coOcupa(a,e,p)){ coMira(p,a,e); if(p.blq++===20) coSay(p,'¡Permiso!',60); if(p.blq>240&&!level.duel&&!level.free) coPerder('🚧 Los robots se trabaron: uno no dejaba pasar al otro. Usen «esperar» o cambien el camino.'); yield; continue; }
        yield* coPaso(p,a,e);
      }
      p.blq=0; break; }
    case 'co_coger': {
      const s=coFrente(p); p.act=8; yield* coWait(4);
      if(!s){coSay(p,'No hay nada delante'); break;}
      if(p.item){coSay(p,'Tengo las manos ocupadas'); break;}
      if(CO_CRATE[s.ch]){ const k=CO_CRATE[s.ch];
        if(CO.stock&&k in CO.stock){ if(CO.stock[k]<=0){coQueja(p,`¡No quedan ${k==='humita'?'humitas':'choclos'}!`); yield* coWait(30); break;} CO.stock[k]--; }
        p.item={k,q:false}; sfx('pick'); yield* coWait(4); break; }
      if(!('=TOL'.includes(s.ch))){coSay(p,'Aquí no se coge nada'); break;}
      const hay=()=>s.item&&(s.ch!=='O'||s.hecho||s.item.k==='quemado');
      if(!(yield* coEspera(p,hay,s.ch==='O'?'Espero a que se cocine':'Espero a que llegue'))){coSay(p,s.item||s.n?'¡Todavía no está!':'No hay nada'); yield* coWait(8); break;}
      if(s.ch==='L'&&level.licua&&s.item.k==='naranjilla'){ const e=s.esp; if(e>0) s.item={k:e>100?'mazamorra':e>=80?'jugo':'aguado',q:false}; }
      p.item=s.item; coVacia(s); sfx('pick'); yield* coWait(4); break; }
    case 'co_soltar': {
      const s=coFrente(p); p.act=8; yield* coWait(4);
      if(!p.item){coSay(p,'No llevo nada'); break;}
      if(!s){coSay(p,'Aquí no puedo soltar'); break;}
      if(s.ch==='X'){p.item=null; sfx('drop'); break;}
      if(s.ch==='V'||s.ch==='M'){coEntrega(p,s); yield* coWait(6); break;}
      if(s.ch==='='){
        const queso=()=>p.item.k==='queso'&&s.item&&!s.item.q&&s.item.k!=='queso';
        if(!queso()&&!(yield* coEspera(p,()=>!s.item||queso(),'Espero a que se desocupe'))){coSay(p,'Está ocupada'); break;}
        if(queso()){s.item.q=true; burst(s.c*T+20,s.r*T+20,'#ffd60a',8,2);}
        else { s.item=p.item; const o=coPorHacer(p); if(o&&o.d===s.item.k&&o.prep<o.cant) o.prep++; }
        p.item=null; sfx('drop'); break; }
      const R=CO_REC[s.ch]; if(!R){coSay(p,'Eso no va aquí'); break;}
      if(!R[p.item.k]){coSay(p,`${CO_NOM[p.item.k]}: eso no va en la ${CO_EST[s.ch]}`,90); break;}
      const cabe=()=>s.ch==='O'&&level.olla>1?(!s.item||s.item.k===p.item.k&&!s.hecho)&&s.n<level.olla:!s.item;
      if(!(yield* coEspera(p,cabe,'Espero a que se desocupe'))){coSay(p,'Está ocupada'); break;}
      s.item=p.item; p.item=null; s.n++; s.t=0; s.hecho=false; s.golpes=0; s.esp=0;
      if(s.ch==='O') s.falta=Math.round(60*(level.coc?level.coc[0]+Math.random()*(level.coc[1]-level.coc[0]):3));
      if(s.ch==='L'&&level.licua) s.esp=coAz(0,65);
      sfx('drop'); yield* coWait(3); break; }
    case 'co_usar': {
      const s=coFrente(p); p.act=14;
      if(!s){coSay(p,'No hay ninguna estación delante'); yield* coWait(8); break;}
      if(s.ch==='V'&&level.campana){coCampana(p); yield* coWait(14); break;}
      if(s.ch==='T'){ yield* coWait(12); if(!s.item){coSay(p,'La tabla está vacía'); break;}
        sfx('hit'); burst(s.c*T+20,s.r*T+20,'#e8c98a',5,1.6); s.golpes++; const n=level.golpes||1, R=CO_REC.T[s.item.k];
        if(R){ s.base=s.item.k; if(s.golpes>=n){s.item={k:R,q:false}; s.exacto=true;} } else if(s.exacto&&level.golpes&&s.item.k!=='pure'){ s.item={k:'pure',q:false}; coSay(p,'¡Me pasé de golpes!',80); }
        break; }
      if(s.ch==='L'){ if(!s.item){coSay(p,'La licuadora está vacía'); yield* coWait(8); break;}
        if(level.licua){ yield* coWait(12); if(s.item.k==='naranjilla'){s.esp+=coAz(...level.licua); s.t=20; sfx('dash');} }
        else { s.t=30; sfx('dash'); yield* coWait(30); if(CO_REC.L[s.item&&s.item.k]) s.item={k:CO_REC.L[s.item.k],q:false}; }
        break; }
      coSay(p,s.ch==='O'?'La olla cocina sola':'Aquí no hay nada que usar'); yield* coWait(10); break; }
    case 'co_comprar': { const k=b.args.i in (CO.stock||{})?b.args.i:'humita'; p.act=20; yield* coWait(30);
      if(!CO.stock) break; if(CO.compras<=0){coQueja(p,'¡Ya no hay dinero para comprar!'); break;}
      CO.compras--; CO.stock[k]=4; coSay(p,'🛒 Bandeja llena: 4 '+(k==='humita'?'humitas':'choclos')); sfx('door'); break; }
    case 'co_anotar': { const n=N(p,b,'n'), E=coEq(p); if(!coEnCaja(p)){yield* coWait(20); break;} yield* coWait(16);
      if(coActual(E)){coSay(p,'Todavía hay clientes'); yield* coWait(30); break;}
      if(Math.abs(n-E.serv)<.01) coWin('📝 ¡Cuenta exacta: '+E.serv+' platos!'); else {coQueja(p,`${fmtNum(n)} no es la cuenta correcta`); yield* coWait(60);} break; }
    case 'co_cobrar': case 'co_vuelto': { const n=N(p,b,'n'), E=coEq(p); if(!coEnCaja(p)){yield* coWait(20); break;} yield* coWait(16);
      const o=coActual(E); if(!o){coSay(p,'No hay a quién cobrar'); yield* coWait(20); break;}
      if(o.ent<o.cant){coQueja(p,'¡Todavía no me sirven todo!'); yield* coWait(40); break;}
      if(!level.cobro){coSay(p,'Aquí no se cobra'); break;}
      const debe=level.cobro==='vuelto'?o.pago-o.precio*o.cant-(o.propina||0):o.precio*o.cant+(level.cobro==='propina'?o.propina:0), bien=(level.cobro==='vuelto')===(b.type==='co_vuelto')&&Math.abs(n-debe)<.01;
      if(bien){coSay(p,(level.cobro==='vuelto'?'💵 Su vuelto: $':'💵 Cobré $')+fmtNum(n)); coCumple(E,o,p);} else {coQueja(p,`$${fmtNum(n)}: ¡la cuenta está mal!`); yield* coWait(60);} break; }
  }
}
function coVacia(s){s.item=null; s.t=0; s.n=0; s.hecho=false; s.golpes=0; s.esp=0; s.exacto=false; s.mal=0;}
const coEnCaja=p=>{const s=coFrente(p); if(s&&s.ch==='$') return true; coSay(p,'Tengo que estar frente a la caja'); return false;};
const coActual=E=>E.ped.find(o=>!o.ok)||null;                                  // el cliente que se atiende ahora
const coActivos=E=>E.ped.filter(o=>!o.ok).slice(0,level.cola||99);
const coPorHacer=p=>{const A=coActivos(coEq(p)); return A.find(o=>o.prep<o.cant&&o.ent<o.cant)||A[0]||null;};   // el siguiente que falta preparar
function coCumple(E,o,p){ o.ok=true; E.serv++; CO.cara=60; sfx('star'); burst(p.x+20,p.y+10,'#ffd60a',14,3); }
function coEntrega(p,s){
  const E=coEq(p), it=p.item, x=s.c-p.ox, A=coActivos(E).filter(o=>s.ch==='M'?o.mesa===x:o.mesa==null);
  p.item=null; const q=level.conQueso||[], pide=o=>q.includes(o.d)&&!o.alerg;
  const op=A.filter(o=>o.d===it.k&&o.ent<o.cant), o=op.find(o=>!!it.q===!!pide(o));
  if(o){ o.ent++; sfx('door'); burst(s.c*T+20,s.r*T+20,'#8fd36a',8,2); if(o.prep<o.ent) o.prep=o.ent;
    if(o.ent>=o.cant&&!level.cobro&&!level.campana) coCumple(E,o,p); else coSay(p,`${o.ent} de ${o.cant}`,50); return; }
  const mal={quemado:'¡Está quemado!',pure:'¡Eso es puré!',aguado:'¡Está aguado!',mazamorra:'¡Está muy espeso!',cocido:'¡Falta majarlo!',maiz:'¡Está crudo!',naranjilla:'¡Eso no es un jugo!'}[it.k];
  coQueja(p,mal||(op.length?(it.q?'¡Soy alérgico al queso!':'¡Le falta el queso!'):s.ch==='M'?'¡Esta mesa no pidió eso!':`¡No pedí ${it.k==='bolon'?'ese bolón':CO_NOM[it.k]}!`));
}
function coCampana(p){ const E=coEq(p), o=coActual(E); sfx('star'); if(!o) return; if(o.ent>=o.cant){coSay(p,'🔔 ¡Pedido completo!'); coCumple(E,o,p);} else coQueja(p,`¡Pedí ${o.cant} y hay ${o.ent}!`); }
function coQueja(p,t){ const E=coEq(p); E.quejas++; CO.cara=-80; coSay(p,'😠 '+t,100); sfx('hurt'); if(!level.duel&&!level.free&&E.quejas>=3) coPerder('😠 Tres quejas: el cliente se fue. La última fue: <b>'+esc(t)+'</b>'); }
function coCond(p,c){
  const o=coPorHacer(p), s=coFrente(p);
  switch(c.type){
    case 'co_es': return !!o&&o.d===c.args.d;
    case 'co_hay': return !!coActual(coEq(p));
    case 'co_alerg': return !!(o&&o.alerg);
    case 'co_listo': return !!(s&&s.item&&(s.ch==='O'?s.hecho:s.ch==='L'?(level.licua?s.esp>=80:s.item.k==='jugo'):s.ch==='T'?s.exacto:true));
    case 'co_frente': return !!(s&&s.item&&s.item.k===c.args.d&&(s.ch!=='O'||s.hecho));
    case 'co_llevo': return !!p.item;
  }
  return false;
}
function coRep(p,r){
  const o=coActual(coEq(p))||{};
  switch(r.type){
    case 'co_cant': return o.cant||0; case 'co_precio': return o.precio||0; case 'co_propina': return o.propina||0; case 'co_pago': return o.pago||0;
    case 'co_espesor': { let s=coFrente(p); if(!s||s.ch!=='L') s=Object.values(CO.st).find(x=>x.ch==='L'&&x.item); return s?s.esp:0; }
  }
  return 0;
}
// «memoria»: cuántos bloques puede guardar cada robot (obliga a repetir y a usar bloques propios)
const coCuenta=l=>(l||[]).reduce((s,b)=>s+1+coCuenta(b.body)+coCuenta(b.body2),0);
const coMemoria=pi=>stacksOf(pi).filter(st=>st.blocks[0]&&DEFS[st.blocks[0].type].hat).reduce((s,st)=>s+coCuenta(st.blocks),0);
function coPerder(msg){
  if(won||CO.perdio) return; CO.perdio=true; playing=false; updatePlayBtn(); setGlow(new Set()); sfx('pop'); const lv=level;
  setTimeout(()=>{ if(CO.perdio&&!won&&level===lv&&$('level').classList.contains('active')) modal(`<h3>Inténtenlo otra vez</h3><p>${msg}</p>`,[['Volver a intentar','big',()=>{closeModal();stopGame();}]]); },900);
}
function coWin(t){
  if(won||CO.perdio) return;
  { const falta=(level.pide||[]).filter(x=>!PROG_USO.has(x));   // ejercicios de Aprende: hay que usar el concepto
    if(falta.length) return coPerder(`¡Casi! Sirvieron todo, pero este ejercicio pide usar ${falta.map(x=>'«'+blockText(x).replace(/\s*\(\s*\)\s*/g,' ').trim()+'»').join(' y ')}.`); }
  won=true; sfx('win'); const cols=['#c2433a','#e0a23b','#4b8f3a','#2f7fd1','#7a5cc2'];
  for(let i=0;i<110;i++) parts.push({x:Math.random()*CO_C*T,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%5],size:3+Math.random()*4,conf:true});
  const lv=level; setTimeout(()=>{ if(level===lv&&won) finishLevel(t); },1100);
}
function coUpdate(){
  if(CO.perdio) return;
  if(lt===0&&level.memoria) for(const p of players){ const n=coMemoria(p.i); if(n>level.memoria) return coPerder(`🧠 El programa del <b>Jugador ${p.i+1}</b> tiene ${n} bloques y su memoria guarda ${level.memoria}. ¿Qué parte se repite? Usa «repetir»${level.b.includes('f_defp')?' o un bloque propio':''}.`); }
  lt++; runPrograms(); if(CO.perdio) return;
  for(const k in CO.st){ const s=CO.st[k];
    if(s.ch==='O'&&s.item&&s.n>=(level.olla||1)){ s.t++;
      if(!s.hecho&&s.item.k!=='quemado'&&s.t>=s.falta){ s.item={k:CO_REC.O[s.item.k]||s.item.k,q:false}; s.hecho=true; s.t=0; sfx('pick'); }
      else if(s.hecho&&level.quema&&s.item.k!=='quemado'&&s.t>level.quema*60){ s.item={k:'quemado',q:false}; sfx('hurt'); burst(s.c*T+20,s.r*T+10,'#555',14,2); } }
    else if(s.ch==='L'&&s.t>0) s.t--;
  }
  for(const p of players){ if(p.bubbleT>0&&--p.bubbleT===0) p.bubble=''; if(p.act>0) p.act--; }
  if(CO.cara) CO.cara-=Math.sign(CO.cara);
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.1;q.life--;} parts=parts.filter(q=>q.life>0);
  if(level.tiempo&&--CO.t<=0){ CO.t=0;
    if(level.duel){ const [a,b]=CO.eq, r=a.serv+' – '+b.serv; return coWin(a.serv===b.serv?`🤝 ¡Empate! (${r})`:`🏆 ¡Gana ${esc(players[a.serv>b.serv?0:1].name==='J1'?'el Jugador 1':players[a.serv>b.serv?0:1].name==='J2'?'el Jugador 2':players[1].name)}! (${r})`); }
    return coPerder(`⏰ Se acabó el tiempo. ${level.cliente?level.cliente[1]+' no pudo esperar más. ':''}¿Qué pueden hacer mientras la olla cocina?`); }
  if(!level.duel&&!level.b?.includes('co_anotar')&&!level.free&&CO.eq[0].ped.every(o=>o.ok)) coWin(level.boss?`🏆 ¡${level.cliente[1]} quedó feliz!`:'🎉 ¡Todos comieron rico!');
}

/* =========================================================
   DIBUJO (todo con código, estilo cuaderno: tinta café y colores de acuarela)
   ========================================================= */
const CO_S=1.2, CO_OX=54, CO_OY=74, CO_TINTA='#3B2618', CO_F="'Baloo 2',system-ui";
const coTx=(t,x,y,tam,col,al)=>{ctx.font=`800 ${tam}px ${CO_F}`; ctx.textAlign=al||'center'; ctx.fillStyle=col||CO_TINTA; ctx.fillText(t,x,y);};
const coElip=(x,y,a,b,col,g)=>{ctx.beginPath(); ctx.ellipse(x,y,a,b,g||0,0,Math.PI*2); ctx.fillStyle=col; ctx.fill(); ctx.stroke();};
const coCaja=(x,y,w,h,rad,col)=>{ctx.fillStyle=col; rr(x,y,w,h,rad); ctx.fill(); ctx.stroke();};
// alimento o plato centrado en (x, y); s = escala
function coDibItem(it,x,y,s){
  if(!it) return; const k=typeof it==='string'?it:it.k; ctx.save(); ctx.translate(x,y); ctx.scale(s||1,s||1); ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.6; ctx.lineJoin='round';
  const plato=()=>{coElip(0,5,13,6,'#fffaf0'); coElip(0,4.5,8.5,3.6,'#efe6d2');}, taza=c=>{ctx.beginPath(); ctx.moveTo(-12,-2); ctx.quadraticCurveTo(-10,11,0,11); ctx.quadraticCurveTo(10,11,12,-2); ctx.closePath(); ctx.fillStyle='#fffaf0'; ctx.fill(); ctx.stroke(); coElip(0,-2,12,5,c);};
  const mazorca=(ang)=>{ctx.save(); ctx.rotate(ang); coElip(0,0,5,11,'#f4c542'); ctx.strokeStyle='rgba(150,100,20,.55)'; ctx.lineWidth=1; for(let j=-7;j<=7;j+=3.5){ctx.beginPath(); ctx.moveTo(-4.4,j); ctx.lineTo(4.4,j); ctx.stroke();} ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.4; for(const q of [-1,1]){ctx.beginPath(); ctx.moveTo(0,12); ctx.quadraticCurveTo(q*9,8,q*6,-3); ctx.quadraticCurveTo(q*3,5,0,12); ctx.fillStyle='#7fb24d'; ctx.fill(); ctx.stroke();} ctx.restore();};
  const vaso=c=>{ctx.beginPath(); ctx.moveTo(2,-9); ctx.lineTo(6,-16); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-8,-9); ctx.lineTo(8,-9); ctx.lineTo(6,11); ctx.lineTo(-6,11); ctx.closePath(); ctx.fillStyle='#fffaf0'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-7,-5); ctx.lineTo(7,-5); ctx.lineTo(5.4,9.6); ctx.lineTo(-5.4,9.6); ctx.closePath(); ctx.fillStyle=c; ctx.fill();};
  if(k==='naranjilla'){coElip(0,1,9.5,9,'#ee9a2e'); ctx.beginPath(); ctx.ellipse(4,-9,6,2.8,-.5,0,7); ctx.fillStyle='#6fa544'; ctx.fill(); ctx.stroke(); ctx.fillStyle='rgba(255,255,255,.45)'; circ(-3.5,-2,2.4); ctx.fill();}
  else if(k==='maiz') mazorca(.5);
  else if(k==='choclo'){plato(); ctx.translate(0,-1); mazorca(1.35);}
  else if(k==='cocido'){ctx.beginPath(); ctx.moveTo(-12,-4); ctx.quadraticCurveTo(0,13,12,-5); ctx.quadraticCurveTo(10,-9,8,-6); ctx.quadraticCurveTo(0,3,-9,-7); ctx.closePath(); ctx.fillStyle='#9ec45a'; ctx.fill(); ctx.stroke();}
  else if(k==='bolon'){plato(); coElip(0,-2,9,8,'#c98b45'); ctx.fillStyle='rgba(120,70,20,.5)'; circ(-3,-4,1.5); ctx.fill(); circ(3,-1,1.5); ctx.fill(); circ(-1,2,1.3); ctx.fill();}
  else if(k==='papa'){coElip(0,0,11,8,'#c9a066',-.2); ctx.fillStyle='rgba(110,70,30,.55)'; circ(-4,-1,1.1); ctx.fill(); circ(3,2,1.1); ctx.fill(); circ(4,-3,1); ctx.fill();}
  else if(k==='picada'){for(const [a,b] of [[-8,0],[0,-5],[1,3],[8,-1]]){ctx.save(); ctx.translate(a,b); ctx.rotate(a*.09); coCaja(-4,-4,8,8,2,'#f3dc95'); ctx.restore();}}
  else if(k==='queso'){ctx.beginPath(); ctx.moveTo(-11,5); ctx.lineTo(4,-9); ctx.quadraticCurveTo(12,-5,11,5); ctx.closePath(); ctx.fillStyle='#fff3b8'; ctx.fill(); ctx.stroke(); coCaja(-11,3,22,6,1.5,'#f7e08a');}
  else if(k==='jugo') vaso('#c9c23a'); else if(k==='aguado') vaso('#edeab8'); else if(k==='mazamorra') vaso('#7d7420');
  else if(k==='humita'){plato(); ctx.beginPath(); ctx.moveTo(-12,-3); ctx.quadraticCurveTo(0,-13,12,-3); ctx.quadraticCurveTo(0,7,-12,-3); ctx.fillStyle='#a9c56a'; ctx.fill(); ctx.stroke(); ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(-3,-8); ctx.lineTo(-3,2); ctx.moveTo(4,-8); ctx.lineTo(4,2); ctx.stroke();}
  else if(k==='locro'){taza('#f0c04a'); ctx.fillStyle='#8fbc4e'; circ(-4,-2,2.2); ctx.fill(); ctx.fillStyle='#fff6d0'; ctx.fillRect(2,-4,4,3);}
  else if(k==='encebollado'){taza('#e58b4a'); ctx.strokeStyle='#a24a86'; ctx.lineWidth=1.5; for(const q of [-5,1,6]){ctx.beginPath(); ctx.arc(q,-2,2.2,0,7); ctx.stroke();}}
  else if(k==='quemado'){coElip(0,1,10,7,'#2f2a28'); ctx.strokeStyle='#8a8480'; ctx.beginPath(); ctx.moveTo(-3,-8); ctx.quadraticCurveTo(1,-11,-2,-15); ctx.moveTo(4,-8); ctx.quadraticCurveTo(8,-11,5,-15); ctx.stroke();}
  else if(k==='pure'){coElip(0,3,12,6,'#c8cf86'); coElip(-3,0,5,3.5,'#d9dea0');}
  if(typeof it==='object'&&it.q){ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(2,-6); ctx.lineTo(11,-13); ctx.lineTo(13,-5); ctx.closePath(); ctx.fillStyle='#ffe88a'; ctx.fill(); ctx.stroke();}
  ctx.restore();
}
// fondo fijo de la cocina (se dibuja una vez por nivel)
function coFondo(){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR; const antes=ctx; ctx=cv.getContext('2d'); ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.fillStyle='#f4e8cd'; ctx.fillRect(0,0,W,H);
  ctx.save(); ctx.translate(CO_OX,CO_OY); ctx.scale(CO_S,CO_S); ctx.strokeStyle=CO_TINTA;
  for(let r=0;r<CO_R;r++) for(let c=0;c<CO_C;c++){ const x=c*T,y=r*T,ch=CO.g[r][c], ab=(k)=>coCh(c,r+k);
    if(ch==='.'){ ctx.fillStyle=(r+c)%2?'#f2dfba':'#e8cfa0'; if(level.duel&&c>7) ctx.fillStyle=(r+c)%2?'#f3dccb':'#e9c7b1'; if(level.duel&&c<7) ctx.fillStyle=(r+c)%2?'#dfe6e4':'#c9d6d6'; ctx.fillRect(x,y,T,T); ctx.fillStyle='rgba(255,255,255,.16)'; ctx.fillRect(x+3,y+3,T-6,5); continue; }
    // mueble: tapa de madera y frente si abajo hay piso
    const g=ctx.createLinearGradient(0,y,0,y+T); g.addColorStop(0,'#b98352'); g.addColorStop(1,'#a06b3e'); ctx.fillStyle=g; ctx.fillRect(x,y,T,T);
    ctx.strokeStyle='rgba(70,40,18,.28)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x+4,y+12+(c*7)%9); ctx.lineTo(x+T-6,y+12+(c*7)%9); ctx.moveTo(x+8,y+27); ctx.lineTo(x+T-3,y+27); ctx.stroke();
    if(ab(1)==='.'){ctx.fillStyle='#7d5130'; ctx.fillRect(x,y+T-6,T,6); ctx.fillStyle='rgba(40,20,5,.18)'; ctx.fillRect(x,y+T,T,5);}
    ctx.strokeStyle=CO_TINTA; ctx.lineWidth=2; const lado=(dc,dr,a,b,d,e)=>{const q=c+dc,w=r+dr; if(q>=0&&w>=0&&q<CO_C&&w<CO_R&&CO.g[w][q]==='.'){ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(d,e); ctx.stroke();}}; lado(1,0,x+T,y,x+T,y+T); lado(-1,0,x,y,x,y+T); lado(0,1,x,y+T,x+T,y+T); lado(0,-1,x,y,x+T,y);
  }
  // cuadrícula suave para leer las coordenadas
  if(level.noKeys){ctx.strokeStyle='rgba(59,38,24,.13)'; ctx.lineWidth=1; for(let c=1;c<CO_C;c++){ctx.beginPath(); ctx.moveTo(c*T,0); ctx.lineTo(c*T,CO_R*T); ctx.stroke();} for(let r=1;r<CO_R;r++){ctx.beginPath(); ctx.moveTo(0,r*T); ctx.lineTo(CO_C*T,r*T); ctx.stroke();}}
  ctx.strokeStyle=CO_TINTA; ctx.lineWidth=2.5; rr(-1,-1,CO_C*T+2,CO_R*T+2,5); ctx.stroke();
  ctx.restore();
  for(let c=0;c<CO_C;c++) coTx(String(level.duel?(c===7?'':c%8):c),CO_OX+(c+.5)*T*CO_S,H-6,15);
  for(let r=0;r<CO_R;r++) coTx(String(CO_R-1-r),CO_OX-12,CO_OY+(r+.5)*T*CO_S+5,15);
  coTx('x →',W-20,H-6,14,'#c2433a'); coTx('y ↑',20,CO_OY+12,14,'#2f7fd1');
  ctx=antes; return cv;
}
function coDibEst(s){
  const x=s.c*T, y=s.r*T, m=x+20, n=y+20; ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.8; const vapor=()=>{ctx.strokeStyle='rgba(255,255,255,.85)'; ctx.lineWidth=2; for(let k=0;k<3;k++){const a=(frame*.6+k*13)%26; ctx.globalAlpha=1-a/26; ctx.beginPath(); ctx.moveTo(m-8+k*8,y+8-a*.6); ctx.quadraticCurveTo(m-4+k*8,y+3-a*.6,m-8+k*8,y-1-a*.6); ctx.stroke();} ctx.globalAlpha=1;};
  const barra=(v,col)=>{ctx.fillStyle='rgba(59,38,24,.85)'; rr(x+4,y+33,32,6,3); ctx.fill(); ctx.fillStyle=col; rr(x+5,y+34,Math.max(2,30*Math.min(1,v)),4,2); ctx.fill();};
  const visto=()=>{const b=Math.sin(frame*.15)*1.5; ctx.fillStyle='#4b8f3a'; circ(x+33,y+6+b,7.5); ctx.fill(); ctx.strokeStyle='#fff'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(x+29.5,y+6+b); ctx.lineTo(x+32,y+8.7+b); ctx.lineTo(x+36.5,y+3+b); ctx.stroke();};
  if(CO_CRATE[s.ch]){ const k=CO_CRATE[s.ch], plato='HCBRE'.includes(s.ch), tapa=CO.stock&&k in CO.stock;
    if(plato){coCaja(x+3,y+5,34,30,5,'#e9e4d8'); if(tapa){ctx.beginPath(); ctx.moveTo(x+6,y+28); ctx.quadraticCurveTo(m,y+2,x+34,y+28); ctx.closePath(); ctx.fillStyle='#cfd6d8'; ctx.fill(); ctx.stroke(); coDibItem(k,m,n+4,.6);} else {coDibItem(k,m-5,n-3,.78); coDibItem(k,m+5,n+5,.78);} }
    else {coCaja(x+3,y+7,34,28,4,'#cf9a5c'); coDibItem(k,m-8,n-3,.62); coDibItem(k,m+8,n-3,.62); coDibItem(k,m,n+1,.68); coCaja(x+3,y+24,34,11,3,'#c08748'); ctx.strokeStyle='rgba(59,38,24,.5)'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(x+6,y+29.5); ctx.lineTo(x+34,y+29.5); ctx.stroke();} return; }
  switch(s.ch){
    case '=': coCaja(x+3,y+3,34,34,6,'#d5dde0'); ctx.strokeStyle='rgba(59,38,24,.3)'; ctx.lineWidth=1.2; rr(x+7,y+7,26,26,4); ctx.stroke(); coDibItem(s.item,m,n,1); break;
    case 'T': coCaja(x+3,y+6,34,28,6,'#ecc78d'); ctx.fillStyle=CO_TINTA; circ(x+8,n,1.8); ctx.fill(); coDibItem(s.item,m,n-1,.95);
      ctx.save(); { const g=players.some(p=>p.act>0&&coFrente(p)===s)?Math.abs(Math.sin(frame*.5))*9:0; ctx.translate(x+31,y+17-g); } ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.4; coCaja(-2,-9,4,13,1.5,'#dfe7ea'); coCaja(-2,4,4,8,1.5,'#7d5130'); ctx.restore();
      if(s.item&&level.golpes){coTx(s.golpes+'/'+level.golpes,m,y+39,11,'#fff'); if(s.exacto&&s.item.k!=='pure') visto();} break;
    case 'O': coCaja(x+3,y+3,34,34,5,'#5d6468'); { const f=s.item&&s.n>=(level.olla||1)&&!s.hecho; ctx.fillStyle=f?'#f08a3c':'#3f4548'; circ(m,n+4,15); ctx.fill(); if(f){ctx.fillStyle='rgba(255,210,80,.8)'; circ(m,n+5,13+Math.sin(frame*.3)); ctx.fill();}
      coCaja(x+3,y+15,34,5,2.5,'#8d979c'); coElip(m,n,13,11.5,'#b8c2c6'); coElip(m,n-1,10,8.5,s.item?(s.hecho||s.item.k==='quemado'?'#f3d27a':'#a9d3e0'):'#7f898d'); if(s.item){coDibItem(s.item,m,n-1,.62); if(f||s.hecho) vapor();}
      if(level.olla>1&&!s.hecho) coTx(s.n+'/'+level.olla,m,y+39,11,'#fff'); if(f&&!level.coc) barra(s.t/s.falta,'#f0b429'); if(s.hecho){visto(); if(level.quema) barra(1-s.t/(level.quema*60),'#c2433a');} } break;
    case 'L': coCaja(m-10,y+27,20,10,3,'#c2433a'); ctx.fillStyle='#ffe9b0'; circ(m,y+32,2.4); ctx.fill(); { const j=s.t>0?Math.sin(frame*1.4)*1.3:0; ctx.beginPath(); ctx.moveTo(m-11+j,y+4); ctx.lineTo(m+11+j,y+4); ctx.lineTo(m+8+j,y+27); ctx.lineTo(m-8+j,y+27); ctx.closePath(); ctx.fillStyle='rgba(225,240,243,.95)'; ctx.fill();
      if(s.item){ const h=level.licua?Math.min(1,.25+s.esp/130):.7, c=s.item.k==='jugo'?'#c9c23a':level.licua?(s.esp>100?'#7d7420':s.esp>=80?'#c9c23a':'#e2dc8a'):'#eeb45a', a=y+26-20*h; ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(m-8-3*h+j,a); ctx.lineTo(m+8+3*h+j,a); ctx.lineTo(m+7.4+j,y+26); ctx.lineTo(m-7.4+j,y+26); ctx.closePath(); ctx.fill(); if(s.item.k==='naranjilla'&&!(level.licua&&s.esp>30)) coDibItem(s.item,m+j,n-1,.7); }
      ctx.strokeStyle=CO_TINTA; ctx.beginPath(); ctx.moveTo(m-11+j,y+4); ctx.lineTo(m+11+j,y+4); ctx.lineTo(m+8+j,y+27); ctx.lineTo(m-8+j,y+27); ctx.closePath(); ctx.stroke(); coCaja(m-9+j,y+1,18,4,2,'#3f4548'); if(s.item&&(level.licua?s.esp>=80&&s.esp<=100:s.item.k==='jugo')) visto(); } break;
    case 'V': coCaja(x+2,y+3,36,34,4,'#8fc3cf'); ctx.fillStyle='rgba(255,255,255,.4)'; ctx.fillRect(x+6,y+14,5,16); for(let k=0;k<5;k++){ctx.fillStyle=k%2?'#fffaf0':'#c2433a'; ctx.beginPath(); ctx.moveTo(x+1+k*7.6,y+3); ctx.lineTo(x+8.6+k*7.6,y+3); ctx.lineTo(x+8.6+k*7.6,y+11); ctx.arc(x+4.8+k*7.6,y+11,3.8,0,Math.PI); ctx.closePath(); ctx.fill(); ctx.lineWidth=1.2; ctx.stroke();} ctx.lineWidth=1.8; coCaja(x+1,y+28,38,8,3,'#ecc78d'); if(level.campana){coElip(m,y+28,6,5,'#e0a23b'); ctx.fillStyle=CO_TINTA; circ(m,y+22.5,1.6); ctx.fill();} break;
    case 'M': { const o=CO.eq[0].ped.find(q=>q.mesa===s.c), hay=o&&!o.ok; coElip(m,n+3,17,14,'#fffaf0'); ctx.strokeStyle='rgba(194,67,58,.55)'; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(m,n+3,13.5,10.8,0,0,7); ctx.stroke(); ctx.globalAlpha=hay?.45:1; if(o) coDibItem(o.d,m,n+2,.8); ctx.globalAlpha=1; if(o&&o.ok) visto(); break; }
    case '$': coCaja(x+4,y+16,32,20,4,'#7a5cc2'); coCaja(x+9,y+4,22,13,3,'#e8f0d8'); coTx('$',m,y+15,12,'#4b8f3a'); ctx.fillStyle='#fffaf0'; for(let k=0;k<6;k++) ctx.fillRect(x+10+(k%3)*8,y+21+(k>2?7:0),5,4); break;
    case 'X': ctx.beginPath(); ctx.moveTo(x+8,y+12); ctx.lineTo(x+32,y+12); ctx.lineTo(x+29,y+36); ctx.lineTo(x+11,y+36); ctx.closePath(); ctx.fillStyle='#8a9aa0'; ctx.fill(); ctx.stroke(); coCaja(x+6,y+7,28,6,3,'#a9b8bd'); break;
  }
}
function coDibRobot(p){
  const x=p.x+20, and=(p.nc!==p.c||p.nr!==p.r), b=and?Math.abs(Math.sin(p.paso*.35))*2.5:Math.sin(frame*.06+p.i)*.7, y=p.y+20-b, v=coDV[p.dir], col=CO_COL[players.indexOf(p)], act=p.act>0?Math.sin(p.act*.6)*3:0;
  ctx.fillStyle='rgba(40,20,5,.25)'; ctx.beginPath(); ctx.ellipse(x,p.y+36,13,4.5,0,0,7); ctx.fill();
  ctx.save(); ctx.translate(x+v[0]*act,y+v[1]*act); ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.9; ctx.lineJoin='round';
  const paso=and?Math.sin(p.paso*.35)*2.5:0; coCaja(-9,11+paso*.5,7,5,2,'#4a4f55'); coCaja(2,11-paso*.5,7,5,2,'#4a4f55');
  const item=()=>coDibItem(p.item,v[0]*15,v[1]?v[1]*13-1:5,.82);
  if(p.item&&p.dir==='arr') item();
  coCaja(-11,-1,22,14,6,col); if(p.dir!=='arr'){coCaja(-6,2,12,11,3,'#fffaf0');}                       // cuerpo y delantal
  coCaja(-13,-16,26,18,7,'#e8eef0');                                                                    // cabeza
  if(p.dir!=='arr'){ coCaja(-9.5+v[0]*3,-12.5,19,11,4,'#2c3e46'); ctx.fillStyle='#8ff0e0'; const cer=frame%170<6; for(const q of [-4,4]){ctx.beginPath(); ctx.ellipse(q+v[0]*4,-7.5,2,cer?.5:2.6,0,0,7); ctx.fill();} ctx.strokeStyle='#8ff0e0'; ctx.lineWidth=1.3; ctx.beginPath(); ctx.arc(v[0]*4,-5.4,2.2,.3,2.8); ctx.stroke(); }
  ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.8; ctx.fillStyle='#fffaf0'; ctx.beginPath(); ctx.moveTo(-9,-15); ctx.lineTo(-9,-19); ctx.bezierCurveTo(-17,-22,-10,-31,-4,-27); ctx.bezierCurveTo(-1,-33,7,-31,6,-27); ctx.bezierCurveTo(14,-29,15,-20,9,-19); ctx.lineTo(9,-15); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle=col; ctx.fillRect(-8.4,-18,16.8,3.2);   // gorro
  if(p.item&&p.dir!=='arr') item();
  ctx.restore();
}
const CO_PIEL=['#e8b98d','#c98f62','#a96f47','#f0c9a4','#8d5a3a'], CO_PELO=['#3b2618','#6b4423','#1f1a18','#8a5a2b','#5a2e1a'], CO_ROPA=['#2f7fd1','#c2433a','#4b8f3a','#d79a1e','#7a5cc2','#2f7d6d'];
function coDibCara(k,x,y,s,feliz){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.7; ctx.beginPath(); ctx.arc(0,18,13,Math.PI,0); ctx.closePath(); ctx.fillStyle=CO_ROPA[k%6]; ctx.fill(); ctx.stroke();
  coElip(0,-2,10,10.5,CO_PELO[k%5]); coElip(0,0,8.6,8.8,CO_PIEL[(k*3)%5]); ctx.beginPath(); ctx.ellipse(0,-6.4,8,3.6,0,Math.PI,0); ctx.fillStyle=CO_PELO[k%5]; ctx.fill(); if(k%2){coElip(-10,3,2.6,5,CO_PELO[k%5]); coElip(10,3,2.6,5,CO_PELO[k%5]);}
  ctx.fillStyle=CO_TINTA; circ(-3,-.5,1.2); ctx.fill(); circ(3,-.5,1.2); ctx.fill(); ctx.lineWidth=1.4; ctx.beginPath(); if(feliz<0) ctx.arc(0,6.5,3,Math.PI+.4,-.4); else ctx.arc(0,2.6,3.2,.3,2.84); ctx.stroke(); ctx.restore();
}
// tarjeta de un pedido: cliente, plato, cantidad y lo que falta
function coDibPedido(o,k,x,y,act,w){
  w=w||84; cajaPapel(x,y,w,54,9,act?1:.8); if(act){ctx.strokeStyle='#e0a23b'; ctx.lineWidth=3; rr(x+2,y+2,w-4,50,8); ctx.stroke();}
  coDibCara(k,x+19,y+26,.95,act?CO.cara:1); coDibItem(o.d,x+w-28,y+25,1); if(o.cant>1&&o.ent<o.cant) coTx('×'+(o.cant-o.ent),x+w-15,y+47,15,'#c2433a'); else if(o.ent>=o.cant) coTx(level.campana?'🔔':'$',x+w-14,y+47,16,'#4b8f3a');
  if(o.alerg){coDibItem('queso',x+w-50,y+43,.5); ctx.strokeStyle='#c2433a'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.moveTo(x+w-58,y+50); ctx.lineTo(x+w-42,y+36); ctx.stroke();}
}
function coDraw(){
  if(!CO.g.length||CO.lv!==level||!players.length||!players[0].dir) return;
  if(!CO.bg) CO.bg=coFondo();
  ctx.drawImage(CO.bg,0,0,W,H);
  ctx.save(); ctx.translate(CO_OX,CO_OY); ctx.scale(CO_S,CO_S);
  for(const k in CO.st) coDibEst(CO.st[k]);
  for(const p of players){ const v=coDV[p.dir]; ctx.strokeStyle=CO_COL[players.indexOf(p)]; ctx.globalAlpha=.75; ctx.lineWidth=2; ctx.setLineDash([5,4]); if(p.nc===p.c&&p.nr===p.r){rr((p.c+v[0])*T+2,(p.r+v[1])*T+2,T-4,T-4,7); ctx.stroke();} ctx.setLineDash([]); ctx.globalAlpha=1; }
  for(const p of [...players].sort((a,b)=>a.y-b.y)) coDibRobot(p);
  if(level.world==='k_mapa'||level.verXY) for(const p of players){ const t=`(${p.c-p.ox}, ${CO_R-1-p.r})`; ctx.fillStyle='rgba(59,38,24,.85)'; rr(p.x+1,p.y+36,38,13,6); ctx.fill(); coTx(t,p.x+20,p.y+46,10.5,'#fff'); }
  for(const q of parts){ctx.globalAlpha=Math.max(0,Math.min(1,q.life/20));ctx.fillStyle=q.color;if(q.conf) ctx.fillRect(q.x,q.y,q.size,q.size*1.6);else{circ(q.x,q.y,q.size);ctx.fill();}} ctx.globalAlpha=1;
  for(const p of players) if(p.bubbleT>0) drawBubble(p);
  ctx.restore();
  coHud();
  if(!playing&&!won&&!CO.perdio){ cajaPapel(W/2-205,H-112,410,46,16); coTx('▶ Pulsa «Jugar» para probar tu programa',W/2,H-82,19); }
}
function coHud(){
  const reloj=(x)=>{ const s=Math.ceil(CO.t/60), ap=s<=10&&playing; cajaPapel(x-38,6,76,34,12); coTx('⏱ '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),x,30,17,ap&&frame%30<15?'#c2433a':CO_TINTA); };
  if(level.duel){
    CO.eq.forEach((E,i)=>{ const A=coActivos(E), x0=i?W-8-3*66:8; A.slice(0,3).forEach((o,k)=>coDibPedido(o,E.ped.indexOf(o),x0+k*66,6,k===0,62));
      const cx=i?W/2+76:W/2-76, n=players[i].name; cajaPapel(cx-34,6,68,54,12); coTx(String(E.serv),cx,38,28,CO_COL[i]); coTx(n==='J1'||n==='J2'?'Jugador '+(i+1):n.slice(0,11),cx,54,10.5); });
    reloj(W/2); return; }
  const E=CO.eq[0], pend=E.ped.filter(o=>!o.ok), mons=[];
  const SN={co_cant:'cantidad pedida',co_precio:'precio de cada uno',co_propina:'propina',co_pago:'paga con',co_espesor:'espesor del jugo'}, p0=players[0];
  for(const m of level.monitor||[]) mons.push([SN[m],fmtNum(coRep(p0,{type:m})),'#5CB1D6']);
  for(const v of mnUsedVars()) mons.push([v,fmtNum(runVars[v]??0),'#FF8C1A']);
  const max=level.oculta||level.cola===1?(mons.length?1:3):mons.length?3:5; let x=8;
  pend.slice(0,max).forEach((o,k)=>{coDibPedido(o,E.ped.indexOf(o),x,6,k===0); x+=89;});
  const mas=pend.length-max; if(level.oculta&&pend.length){coTx('¿y cuántos más?',x+4,38,14,CO_TINTA,'left'); x+=118;} else if(mas>0){coTx('+'+mas,x+16,40,18); x+=40;} else if(!pend.length&&level.b&&level.b.includes('co_anotar')){coTx('Ya no hay clientes: ¡a la caja!',12,38,16,CO_TINTA,'left'); x=230;}
  mons.slice(0,6).forEach(([l,v,c],i)=>{ const col=i/2|0; if(i%2===0&&i>0) x+=CO.mw||150; hbMonitor(x+4,6+(i%2)*29,l,v,c); ctx.font='bold 12px system-ui'; const w=ctx.measureText(l).width+Math.max(28,ctx.measureText(String(v)).width+14)+26; CO.mw=i%2?Math.max(CO.mw,w):w; });
  if(level.tiempo) reloj(W-46);
  const by=level.tiempo?60:27; for(let k=0;k<3;k++){ ctx.globalAlpha=k<3-E.quejas?1:.25; coCorazon(W-68+k*22,by); } ctx.globalAlpha=1;
  const tot=level.oculta?E.serv+'':E.serv+'/'+E.ped.length; if(!level.free){ if(level.tiempo) coTx('Servidos '+tot,W-90,30,15,CO_TINTA,'right'); else coTx('Servidos '+tot,W-12,58,14,CO_TINTA,'right'); }
  else coTx('Servidos '+E.serv,W-12,58,14,CO_TINTA,'right');
}
function coCorazon(x,y){ctx.beginPath(); ctx.moveTo(x,y+6); ctx.bezierCurveTo(x-12,y-2,x-6,y-11,x,y-4); ctx.bezierCurveTo(x+6,y-11,x+12,y-2,x,y+6); ctx.fillStyle='#c2433a'; ctx.fill(); ctx.strokeStyle=CO_TINTA; ctx.lineWidth=1.6; ctx.stroke();}
