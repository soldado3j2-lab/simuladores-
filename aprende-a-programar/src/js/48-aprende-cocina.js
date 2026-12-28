"use strict";
/* =========================================================
   APRENDE DE 9.º (Cocina Bot, diciembre 2026): las mismas pantallas que el Aprende de 8.º y de 10.º
   (43-aprende.js: Entiende, Pruébalo, 🧩 Ejercicios, 📝 Test y Al juego), con 7 lecciones: una por
   concepto de los mundos 2 a 8 de la cocina. Los ejercicios con bloques (KAPR) se juegan en la cocina
   (GAME='cocina'); casi todos son para UN robot (players:1), los de mensajes para dos.
   Abrir, ganar y volver a la lección: bxAbrir / bxVolver / bxFin (46-aprende-brawl.js).
   La nota se calcula igual (aprNota) y viaja en store.apr con claves 'kl_…'.
   ========================================================= */
// cocina de 15 × 8 con las estaciones puestas por su x, y (como las lee el alumno); dos:true = pared en x 7 y mesa de paso en (7, 4)
function kxMapa(cosas,dos){
  const g=Array.from({length:CO_R},(_,r)=>Array.from({length:CO_C},(_,c)=>r===0||r===CO_R-1||c===0||c===CO_C-1||(dos&&c===7)?'#':'.'));
  for(const [x,y,ch] of [...(dos?[[3,3,'a'],[11,3,'b'],[7,4,'=']]:[[7,3,'a']]),...cosas]) g[CO_R-1-y][x]=ch;
  return g.map(f=>f.join(''));
}
// trozos de programa de las soluciones
const KX={
  op:(t,a,b)=>B(t,typeof b==='object'?{a:'',b:''}:{a:'',b},null,null,null,typeof b==='object'?{a,b}:{a}),
  no:a=>B('op_not',{},null,null,null,{a}),
  rep:(rep,...b)=>B('repetir',{n:1},b,null,null,{n:rep}),
  def:(n,...b)=>S(B('f_defp',{name:n}),...b), con:(name,n)=>B('f_callp',{name,n}), val:()=>B('f_param'),
  irX:(rep,y)=>B('co_ir',{x:1,y},null,null,null,{x:rep}),
  sube:v=>B('v_chg',{v,n:1}), baja:v=>B('v_chg',{v,n:-1}), fija:(v,n)=>B('v_set',{v,n}),
  siempre:(...b)=>B('siempre',{},b), sino:(c,a,b)=>B('sisino',{},a,c,b), env:m=>B('msg_send',{m}),
  llena:(v,i)=>kSi(KX.op('op_lt',kVar(v),1),B('co_comprar',{i}),KX.fija(v,4)),   // si la variable llegó a 0, llenar la bandeja
};
const KX_V=['v_set','v_chg','v_get'], KX_O=['op_mul','op_add','op_sub'], KX_F=['f_defp','f_callp','f_param'];
const KX_DESP=[...KB_DEC.filter(x=>x!=='co_es'),...KX_V,'co_anotar'], KX_CAJA=[...KB_DEC.filter(x=>x!=='co_es'),'co_cant','co_precio',...KX_O];
const KX_MSG=[...KB_DEC,'msg_send','msg_hat'], KX_LOG=[...KX_MSG,'co_alerg','op_and','op_or','op_not'], KX_HAS=[...KB_REP,'hasta'];

const KAPR=[
 /* 1 · Coordenadas */
 {world:'kl_xy',ejercicio:1,id:'kx_a1',title:'De aquí para allá',chips:['x , y','ir a'],b:KB_AUTO,pide:['co_ir'],verXY:true,ped:[{d:'humita'}],
  goal:'🍃 Lleva la humita a la ventanilla. Debajo del robot ves en qué x, y está.',
  explain:'Los números de <b>abajo</b> son la x (hacia la derecha). Los de la <b>izquierda</b> son la y (hacia arriba). Primero se dice la x y después la y.',
  hint:'La humita está en (3, 7) y la ventanilla en (11, 0): «ir a x 3 y 7, coger, ir a x 11 y 0, soltar».',
  sol:[[S(B('inicio'),...kT(3,7),...kD(11,0))]],map:kxMapa([[3,7,'H'],[11,0,'V']])},
 {world:'kl_xy',ejercicio:2,id:'kx_a2',title:'Un jugo, tres lugares',chips:['x , y','secuencia'],b:KB_AUTO,pide:['co_ir'],verXY:true,ped:[{d:'jugo'}],
  goal:'🥤 Haz un jugo: naranjilla → licuadora → ventanilla. Cada estación está en otra pared.',
  explain:'La receta tiene un orden y cada paso pasa en un lugar. La licuadora se prende con «<b>usar estación</b>» y después hay que coger el jugo.',
  hint:'«ir (0, 5), coger, ir (6, 7), soltar, usar, coger, ir (14, 2), soltar».',
  sol:[[S(B('inicio'),...kJugo([0,5],[6,7],[14,2]))]],map:kxMapa([[0,5,'n'],[6,7,'L'],[14,2,'V']])},
 {world:'kl_xy',ejercicio:3,id:'kx_a3',title:'Cada mesa pidió algo',chips:['x , y','leer el plano'],b:KB_AUTO,pide:['co_ir'],ped:[{d:'humita',mesa:3},{d:'choclo',mesa:11},{d:'bolon',mesa:14}],
  goal:'🍽️ Tres mesas, tres platos distintos. En cada mesa se ve lo que pidió. ¡No te equivoques de lugar!',
  explain:'Ahora nadie te dice las coordenadas: léelas en los bordes. Si dos lugares tienen la misma x, cambia la y; si cambias x por y, llegas a otro lado.',
  hint:'Las mesas están en (3, 7), (11, 0) y (14, 5). La humita en (5, 0), el choclo en (0, 3) y el bolón en (9, 7).',
  sol:[[S(B('inicio'),...kT(5,0),...kD(3,7),...kT(0,3),...kD(11,0),...kT(9,7),...kD(14,5))]],map:kxMapa([[5,0,'H'],[0,3,'C'],[9,7,'B'],[3,7,'M'],[11,0,'M'],[14,5,'M']])},
 {world:'kl_xy',ejercicio:4,id:'kx_a4',title:'Dos cosas a la vez',chips:['x , y','aprovechar el tiempo'],b:KB_REP,pide:['co_ir'],tiempo:20,ped:[{d:'choclo',cant:2},{d:'jugo',cant:2}],
  goal:'🔥 2 choclos y 2 jugos en 20 segundos, con un solo robot.',
  explain:'La olla cocina <b>sola</b> durante 3 segundos. Si te quedas mirándola, no alcanzas. ¿Qué puedes hacer mientras tanto?',
  hint:'«repetir 2: maíz → olla; naranjilla → licuadora → ventanilla; olla → ventanilla». El jugo se hace mientras la olla cocina.',
  sol:[[S(B('inicio'),kRep(2,...kT(2,0),...kD(5,7),...kJugo([0,4],[2,7],[8,7]),...kT(5,7),...kD(8,7)))]],map:kxMapa([[2,0,'m'],[5,7,'O'],[0,4,'n'],[2,7,'L'],[8,7,'V']])},

 /* 2 · Bucles anidados */
 {world:'kl_bucle',ejercicio:1,id:'kx_b1',title:'Cinco golpes',chips:['repetir','memoria'],b:KB_REP,pide:['repetir'],golpes:5,memoria:10,ped:[{d:'bolon'}],
  goal:'🟤 Haz un bolón: el verde necesita <b>exactamente 5 golpes</b>. La memoria 🧠 solo guarda 10 bloques.',
  explain:'«usar estación» en la tabla es <b>un golpe</b>. Cinco bloques iguales no caben en la memoria: usa «repetir».',
  hint:'«ir (2, 0), coger, ir (6, 7), soltar, [repetir 5: usar], coger, ir (12, 0), soltar».',
  sol:[[S(B('inicio'),...kT(2,0),...kD(6,7),kRep(5,kU()),kG(),...kD(12,0))]],map:kxMapa([[2,0,'z'],[6,7,'T'],[12,0,'V']])},
 {world:'kl_bucle',ejercicio:2,id:'kx_b2',title:'Tres bolones',chips:['repetir dentro de repetir'],b:KB_REP,pide:['repetir'],golpes:4,memoria:12,ped:[{d:'bolon',cant:3}],
  goal:'🟤 Ahora 3 bolones de <b>4 golpes</b> cada uno. La memoria guarda 12 bloques.',
  explain:'¿Qué se repite 3 veces? Todo el bolón. ¿Y qué se repite 4 veces dentro de cada bolón? El golpe. Un «repetir» va <b>dentro</b> del otro.',
  hint:'«repetir 3: verde → tabla, [repetir 4: usar], coger, ventanilla».',
  sol:[[S(B('inicio'),kRep(3,...kT(0,2),...kD(4,7),kRep(4,kU()),kG(),...kD(14,4)))]],map:kxMapa([[0,2,'z'],[4,7,'T'],[14,4,'V']])},
 {world:'kl_bucle',ejercicio:3,id:'kx_b3',title:'Tres papas por olla',chips:['bucles anidados','qué va adentro'],b:KB_REP,pide:['repetir'],olla:3,memoria:10,ped:[{d:'locro',cant:2}],
  goal:'🍲 2 locros. Cada olla lleva <b>3 papas picadas</b> y la memoria guarda 10 bloques.',
  explain:'Son 6 papas en total, pero no van las 6 seguidas: después de cada 3 hay que sacar el locro y servirlo. ¿Qué va en el «repetir» de adentro y qué va después?',
  hint:'«repetir 2: [repetir 3: ir (0, 5), coger, ir (7, 7), soltar], coger, ir (14, 3), soltar».',
  sol:[[S(B('inicio'),kRep(2,kRep(3,...kT(0,5),...kD(7,7)),kG(),...kD(14,3)))]],map:kxMapa([[0,5,'P'],[7,7,'O'],[14,3,'V']])},
 {world:'kl_bucle',ejercicio:4,id:'kx_b4',title:'Tres niveles de bucle',chips:['bucle dentro de bucle dentro de bucle'],b:KB_REP,pide:['repetir'],golpes:3,olla:3,memoria:15,ped:[{d:'locro',cant:2}],
  goal:'🔥 2 locros desde cero: cada uno lleva 3 papas y cada papa se pica con <b>3 golpes</b>. Solo 15 bloques.',
  explain:'Golpes dentro de papas, papas dentro de locros: son <b>tres</b> bucles. En total el robot da 2 × 3 × 3 = 18 golpes, pero tú escribes «usar» una sola vez.',
  hint:'«repetir 2: [repetir 3: papa → tabla, [repetir 3: usar], coger, ir a la olla, soltar], coger, ventanilla».',
  sol:[[S(B('inicio'),kRep(2,kRep(3,...kT(1,0),...kD(4,0),kRep(3,kU()),kG(),...kD(7,7)),kG(),...kD(14,3)))]],map:kxMapa([[1,0,'p'],[4,0,'T'],[7,7,'O'],[14,3,'V']])},

 /* 3 · Variables */
 {world:'kl_var',ejercicio:1,id:'kx_v1',title:'¿Cuántos fueron?',chips:['variable','cambiar en 1'],b:KX_DESP,pide:['v_chg'],vars:['platos'],oculta:true,azar:{n:[3,6],de:['humita']},
  goal:'📝 No se sabe cuántos clientes vienen. Sirve una humita a cada uno y, cuando no haya nadie, anota en la caja <b>cuántas</b> serviste.',
  explain:'La variable «platos» empieza en 0. Cada vez que sirves, «<b>cambiar platos en 1</b>». Mira cómo sube en el monitor. Cada vez que juegas llega otra cantidad.',
  hint:'«por siempre: si ¿hay clientes? (humita → ventanilla, cambiar platos en 1), si no (ir a la caja (12, 0), anotar (platos))».',
  sol:[[S(B('inicio'),KX.siempre(KX.sino(B('co_hay'),[...kT(3,7),...kD(9,7),KX.sube('platos')],[kI(12,0),kPon('co_anotar','n',kVar('platos'))])))]],map:kxMapa([[3,7,'H'],[9,7,'V'],[12,0,'$']])},
 {world:'kl_var',ejercicio:2,id:'kx_v2',title:'La bandeja tapada',chips:['fijar','restar 1','comparar'],b:[...KX_DESP.filter(x=>x!=='co_anotar'),'op_lt','co_comprar'],pide:['v_chg'],vars:['humitas'],stock:{humita:3},compras:2,azar:{n:[11,11],de:['humita']},
  goal:'🧺 11 clientes quieren humita. En la bandeja hay <b>3</b> y está tapada. Al llenarla quedan <b>4</b>. Solo hay dinero para llenarla 2 veces.',
  explain:'La variable «humitas» cuenta <b>hacia atrás</b>: empieza en 3 y baja 1 cada vez que coges. Cuando es menor que 1, llenas la bandeja y la fijas en 4.',
  hint:'«fijar humitas a 3. Repetir 11: si humitas &lt; 1 (llenar bandeja, fijar humitas a 4); coger; cambiar humitas en −1; servir».',
  sol:[[S(B('inicio'),KX.fija('humitas',3),kRep(11,KX.llena('humitas','humita'),...kT(5,7),KX.baja('humitas'),...kD(9,7)))]],map:kxMapa([[5,7,'H'],[9,7,'V']])},
 {world:'kl_var',ejercicio:3,id:'kx_v3',title:'Dos bandejas',chips:['dos variables','si … si no'],b:[...KX_DESP.filter(x=>x!=='co_anotar'),'co_es','op_lt','co_comprar'],pide:['v_chg'],vars:['humitas','choclos'],stock:{humita:2,choclo:3},compras:5,azar:{n:[10,10],de:['humita','choclo'],todos:true},
  goal:'🧺 10 pedidos al azar: humita o choclo. Hay <b>2 humitas y 3 choclos</b>, tapados. Cada bandeja lleva su propia cuenta.',
  explain:'Una variable no sirve para contar dos cosas distintas. Usa <b>dos</b>: «humitas» y «choclos». Solo baja la del plato que cogiste.',
  hint:'«fijar humitas a 2, fijar choclos a 3. Repetir 10: revisar las dos bandejas; si el pedido es humita (coger humita, humitas −1) si no (coger choclo, choclos −1); servir».',
  sol:[[S(B('inicio'),KX.fija('humitas',2),KX.fija('choclos',3),kRep(10,KX.llena('humitas','humita'),KX.llena('choclos','choclo'),KX.sino(kEs('humita'),[...kT(3,7),KX.baja('humitas')],[...kT(5,0),KX.baja('choclos')]),...kD(9,7)))]],map:kxMapa([[3,7,'H'],[5,0,'C'],[9,7,'V']])},
 {world:'kl_var',ejercicio:4,id:'kx_v4',title:'Cierre de caja',chips:['tres variables','todo junto'],b:[...KX_DESP,'co_es','op_lt','co_comprar'],pide:['v_chg'],vars:['humitas','choclos','platos'],stock:{humita:1,choclo:2},compras:5,oculta:true,azar:{n:[6,10],de:['humita','choclo'],todos:true},
  goal:'🔥 Clientes escondidos, bandejas tapadas (<b>1 humita y 2 choclos</b>) y, al final, el total exacto en la caja.',
  explain:'Tres cuentas a la vez: dos que <b>bajan</b> (lo que queda) y una que <b>sube</b> (lo que serviste). Ponles nombres claros para no confundirte.',
  hint:'Junta los ejercicios 1 y 3: dentro de «si ¿hay clientes?» va todo el servicio y «cambiar platos en 1»; en el «si no», la caja.',
  sol:[[S(B('inicio'),KX.fija('humitas',1),KX.fija('choclos',2),KX.siempre(KX.sino(B('co_hay'),[KX.llena('humitas','humita'),KX.llena('choclos','choclo'),KX.sino(kEs('humita'),[...kT(3,7),KX.baja('humitas')],[...kT(5,0),KX.baja('choclos')]),...kD(9,7),KX.sube('platos')],[kI(14,3),kPon('co_anotar','n',kVar('platos'))])))]],map:kxMapa([[3,7,'H'],[5,0,'C'],[9,7,'V'],[14,3,'$']])},

 /* 4 · Operaciones */
 {world:'kl_ope',ejercicio:1,id:'kx_o1',title:'La cuenta',chips:['precio × cantidad'],b:[...KX_CAJA,'co_cobrar'],pide:['op_mul'],cobro:'total',monitor:['co_cant','co_precio'],azar:{n:[4,4],de:['humita'],cant:[1,4],precio:[2,5]},cola:1,
  goal:'💵 4 clientes. Sirve la cantidad que piden y cobra la cuenta exacta.',
  explain:'La <b>cantidad</b> y el <b>precio</b> cambian con cada cliente: míralos en el monitor. No escribas números: mete los sensores dentro de «×».',
  hint:'«por siempre: [repetir (cantidad pedida): humita → ventanilla], ir a la caja (12, 0), cobrar (precio × cantidad)».',
  sol:[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kT(4,7),...kD(9,7)),kI(12,0),kPon('co_cobrar','n',kMul())))]],map:kxMapa([[4,7,'H'],[9,7,'V'],[12,0,'$']])},
 {world:'kl_ope',ejercicio:2,id:'kx_o2',title:'Su vuelto, señor',chips:['restar','operación dentro de otra'],b:[...KX_CAJA,'co_pago','co_vuelto'],pide:['op_sub'],cobro:'vuelto',monitor:['co_cant','co_precio','co_pago'],azar:{n:[4,4],de:['humita'],cant:[1,4],precio:[1,5],pago:true},cola:1,
  goal:'💵 Los clientes pagan con billetes. Sirve y da el <b>vuelto exacto</b> a 4 clientes.',
  explain:'Primero la cuenta (precio × cantidad). Después: lo que <b>paga</b> menos la cuenta. El bloque «×» va <b>dentro</b> del «−», a la derecha.',
  hint:'«dar vuelto de (paga con − (precio × cantidad))».',
  sol:[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kT(4,7),...kD(9,7)),kI(12,0),kPon('co_vuelto','n',KX.op('op_sub',B('co_pago'),kMul()))))]],map:kxMapa([[4,7,'H'],[9,7,'V'],[12,0,'$']])},
 {world:'kl_ope',ejercicio:3,id:'kx_o3',title:'Con propina',chips:['× y +','el orden importa'],b:[...KX_CAJA,'co_propina','co_cobrar'],pide:['op_mul','op_add'],cobro:'propina',monitor:['co_cant','co_precio','co_propina'],azar:{n:[4,4],de:['jugo'],cant:[1,3],precio:[2,6],propina:[1,4]},cola:1,
  goal:'🎩 Haz los jugos y cobra todo junto: la cuenta <b>más</b> la propina.',
  explain:'La propina se suma <b>una sola vez</b>, no por cada jugo. Por eso primero se multiplica y después se suma: «(precio × cantidad) + propina».',
  hint:'En «+», a la izquierda va el bloque «precio × cantidad» y a la derecha «propina».',
  sol:[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kJugo([0,5],[4,7],[9,7])),kI(12,0),kPon('co_cobrar','n',KX.op('op_add',kMul(),B('co_propina')))))]],map:kxMapa([[0,5,'n'],[4,7,'L'],[9,7,'V'],[12,0,'$']])},
 {world:'kl_ope',ejercicio:4,id:'kx_o4',title:'Vuelto con propina',chips:['tres operaciones','todo junto'],b:[...KX_CAJA,'co_pago','co_propina','co_vuelto'],pide:['op_mul','op_sub'],cobro:'vuelto',monitor:['co_cant','co_precio','co_propina','co_pago'],azar:{n:[5,5],de:['jugo'],cant:[1,3],precio:[2,5],propina:[1,3],pago:true},cola:1,
  goal:'🔥 El cliente paga con un billete y te dice: «quédese con la propina». ¿Cuánto vuelto le das? 5 clientes.',
  explain:'El vuelto es lo que paga, menos la cuenta, menos la propina. Se puede armar de <b>dos maneras</b> con tres operaciones: ¿encuentras las dos?',
  hint:'«paga con − ((precio × cantidad) + propina)» o «(paga con − (precio × cantidad)) − propina». Dan lo mismo.',
  sol:[[S(B('inicio'),KX.siempre(KX.rep(B('co_cant'),...kJugo([0,5],[4,7],[9,7])),kI(12,0),kPon('co_vuelto','n',KX.op('op_sub',B('co_pago'),KX.op('op_add',kMul(),B('co_propina'))))))]],map:kxMapa([[0,5,'n'],[4,7,'L'],[9,7,'V'],[12,0,'$']])},

 /* 5 · Mensajes y lógica (2 robots: el Jugador 2 no tiene «al hacer clic en ▶») */
 {world:'kl_msg',ejercicio:1,id:'kx_m1',title:'¡Ya está!',players:2,chips:['enviar mensaje','al recibir'],b:KX_MSG,pide:['msg_send'],sinInicioJ:[1],sinEspera:true,ped:[{d:'jugo'}],
  goal:'📨 El Jugador 1 hace un jugo y lo deja en la mesa de paso (7, 4). El Jugador 2 lo sirve, pero solo se mueve si le <b>avisan</b>.',
  explain:'El Jugador 1 <b>envía</b> «listo» cuando el jugo ya está en la mesa. El Jugador 2 hace lo que está debajo de «<b>al recibir</b> listo». El nombre tiene que ser el mismo.',
  hint:'Jugador 1: «naranjilla → licuadora, usar, coger → mesa de paso, enviar mensaje listo». Jugador 2: «al recibir listo: ir (7, 4), coger, ir (12, 7), soltar».',
  sol:[[S(B('inicio'),...kJugo([0,5],[3,7],[7,4]),KX.env('listo'))],[S(B('msg_hat',{m:'listo'}),...kT(7,4),...kD(12,7))]],map:kxMapa([[0,5,'n'],[3,7,'L'],[12,7,'V']],true)},
 {world:'kl_msg',ejercicio:2,id:'kx_m2',title:'Listo… siguiente',players:2,chips:['mensajes de ida y vuelta'],b:KX_MSG,pide:['msg_send'],sinInicioJ:[1],sinEspera:true,ped:[{d:'humita',cant:4}],
  goal:'🔁 4 humitas por la mesa de paso. Solo cabe una: el Jugador 1 no trae otra hasta que el Jugador 2 le diga «siguiente».',
  explain:'Uno avisa «<b>listo</b>» y el otro responde «<b>siguiente</b>»: los mensajes van y vienen como una pelota. Así nadie espera de más ni choca, y no hace falta «repetir».',
  hint:'Jugador 1: «al hacer clic en ▶: enviar siguiente» y «al recibir siguiente: humita → mesa de paso, enviar listo». Jugador 2: «al recibir listo: mesa de paso → ventanilla, enviar siguiente».',
  sol:[[S(B('inicio'),KX.env('siguiente')),S(B('msg_hat',{m:'siguiente'}),...kT(2,7),...kD(7,4),KX.env('listo'))],[S(B('msg_hat',{m:'listo'}),...kT(7,4),...kD(12,0),KX.env('siguiente'))]],map:kxMapa([[2,7,'H'],[12,0,'V']],true)},
 {world:'kl_msg',ejercicio:3,id:'kx_m3',title:'Bolón con queso… ¿o no?',players:2,chips:['y','no','mensajes'],b:KX_LOG,pide:['msg_send'],sinInicioJ:[1],sinEspera:true,cola:1,conQueso:['bolon'],azar:{n:[5,5],de:['bolon','encebollado'],alergia:.4,todos:true},
  goal:'🧀 El bolón lleva queso, <b>salvo</b> si el cliente es alérgico. El encebollado nunca lleva. 5 clientes.',
  explain:'La regla en palabras: poner queso si es bolón <b>y no</b> es alérgico. Con «y», las dos partes tienen que ser SÍ. «no» le da la vuelta a la respuesta.',
  hint:'Jugador 1: «al recibir siguiente: si es bolón → cogerlo; si es encebollado → cogerlo; mesa de paso; enviar queso». Jugador 2: «al recibir queso: si ⟨es bolón y ⟨no alérgico⟩⟩ → queso a la mesa de paso; servir; enviar siguiente».',
  sol:[[S(B('inicio'),KX.env('siguiente')),S(B('msg_hat',{m:'siguiente'}),kSi(kEs('bolon'),...kT(0,5)),kSi(kEs('encebollado'),...kT(3,7)),...kD(7,4),KX.env('queso'))],
    [S(B('msg_hat',{m:'queso'}),kSi(KX.op('op_and',kEs('bolon'),KX.no(B('co_alerg'))),...kT(14,4),...kD(7,4)),...kT(7,4),...kD(11,0),KX.env('siguiente'))]],map:kxMapa([[0,5,'B'],[3,7,'E'],[14,4,'q'],[11,0,'V']],true)},
 {world:'kl_msg',ejercicio:4,id:'kx_m4',title:'La regla más corta',players:2,chips:['y','o','no','pensar la condición'],b:KX_LOG,pide:['msg_send'],sinInicioJ:[1],sinEspera:true,cola:1,memoria:18,conQueso:['bolon','locro','humita'],azar:{n:[7,7],de:['bolon','locro','humita','encebollado'],alergia:.4,todos:true},
  goal:'🔥 Cuatro platos: bolón, locro y humita llevan queso; el encebollado no. Y nunca a los alérgicos. Memoria: 18 bloques por robot.',
  explain:'Puedes decir «es bolón <b>o</b> locro <b>o</b> humita»… o pensar al revés: ¿cuál es el <b>único</b> que no lleva? A veces «no» hace la regla más corta. (Las condiciones no gastan memoria.)',
  hint:'Jugador 2: «si ⟨⟨no es encebollado⟩ y ⟨no alérgico⟩⟩ → queso a la mesa de paso». El resto es igual al ejercicio anterior, con dos platos más.',
  sol:[[S(B('inicio'),KX.env('siguiente')),S(B('msg_hat',{m:'siguiente'}),kSi(kEs('bolon'),...kT(0,5)),kSi(kEs('locro'),...kT(0,2)),kSi(kEs('humita'),...kT(2,0)),kSi(kEs('encebollado'),...kT(3,7)),...kD(7,4),KX.env('queso'))],
    [S(B('msg_hat',{m:'queso'}),kSi(KX.op('op_and',KX.no(kEs('encebollado')),KX.no(B('co_alerg'))),...kT(14,4),...kD(7,4)),...kT(7,4),...kD(11,0),KX.env('siguiente'))]],map:kxMapa([[0,5,'B'],[0,2,'R'],[2,0,'H'],[3,7,'E'],[14,4,'q'],[11,0,'V']],true)},

 /* 6 · Repetir hasta que */
 {world:'kl_hasta',ejercicio:1,id:'kx_h1',title:'Hasta que esté espeso',chips:['repetir hasta que','sensor'],b:[...KX_HAS,'co_espesor','op_gt','op_lt'],pide:['hasta'],licua:[5,14],monitor:['co_espesor'],ped:[{d:'jugo',cant:2}],
  goal:'🥤 2 jugos con espesor <b>entre 80 y 100</b>. Cada «usar» licúa un poquito, pero no se sabe cuánto.',
  explain:'¿Cuántas veces hay que licuar? Nadie lo sabe: cambia cada vez. Entonces no se cuenta, se <b>pregunta</b>: «repetir <b>hasta que</b> espesor &gt; 80: usar».',
  hint:'«repetir 2: naranjilla → licuadora, [repetir hasta que ⟨espesor del jugo &gt; 80⟩: usar], coger, ventanilla».',
  sol:[[S(B('inicio'),kRep(2,...kT(0,4),...kD(5,7),kHasta(KX.op('op_gt',B('co_espesor'),80),kU()),kG(),...kD(12,0)))]],map:kxMapa([[0,4,'n'],[5,7,'L'],[12,0,'V']])},
 {world:'kl_hasta',ejercicio:2,id:'kx_h2',title:'La olla caprichosa',chips:['repetir hasta que','¿está listo?'],b:[...KX_HAS,'co_listo'],pide:['hasta'],coc:[3,9],quema:1.5,sinEspera:true,ped:[{d:'choclo',cant:3}],
  goal:'🌽 3 choclos. La olla a veces tarda 3 segundos y a veces 9. Si lo dejas de más, <b>se quema</b>.',
  explain:'«esperar 5» a veces es poco y a veces es mucho. Haz que el robot <b>revise</b> la olla a cada rato: «repetir hasta que ¿está listo?: esperar 0.2».',
  hint:'«repetir 3: maíz → olla, [repetir hasta que ¿está listo?: esperar 0.2], coger, ventanilla».',
  sol:[[S(B('inicio'),kRep(3,...kT(2,0),...kD(6,7),kHasta(B('co_listo'),kW(.2)),kG(),...kD(12,0)))]],map:kxMapa([[2,0,'m'],[6,7,'O'],[12,0,'V']])},
 {world:'kl_hasta',ejercicio:3,id:'kx_h3',title:'Hasta que no haya nadie',chips:['hasta que … no','variable'],b:[...KX_HAS,'co_hay','co_espesor','op_gt','op_lt','op_not',...KX_V,'co_anotar'],pide:['hasta'],vars:['platos'],licua:[5,14],monitor:['co_espesor'],oculta:true,azar:{n:[3,7],de:['jugo']},
  goal:'🚪 Haz jugos en su punto <b>hasta que no haya clientes</b> y después anota en la caja cuántos fueron.',
  explain:'Aquí no hay «por siempre»: el bucle tiene que <b>terminar</b> para que el robot vaya a la caja. La condición es «no ¿hay clientes?». Adentro va otro «hasta que», el del espesor.',
  hint:'«repetir hasta que ⟨no ¿hay clientes?⟩: (hacer un jugo en su punto, servirlo, cambiar platos en 1)». Después, fuera del bucle: «ir a la caja (14, 3), anotar (platos)».',
  sol:[[S(B('inicio'),kHasta(KX.no(B('co_hay')),...kT(0,4),...kD(4,7),kHasta(KX.op('op_gt',B('co_espesor'),80),kU()),kG(),...kD(9,7),KX.sube('platos')),kI(14,3),kPon('co_anotar','n',kVar('platos')))]],map:kxMapa([[0,4,'n'],[4,7,'L'],[9,7,'V'],[14,3,'$']])},
 {world:'kl_hasta',ejercicio:4,id:'kx_h4',title:'Todo en su punto',chips:['hasta que','decidir','contra reloj'],b:[...KX_HAS,'siempre','si','sisino','co_es','co_hay','co_listo','co_espesor','op_gt','op_lt','op_not'],pide:['hasta'],licua:[5,14],coc:[2,6],quema:1.5,sinEspera:true,monitor:['co_espesor'],oculta:true,tiempo:65,azar:{n:[6,7],de:['jugo','choclo'],todos:true},
  goal:'🔥 Pedidos escondidos de jugo y choclo, la licuadora loca y la olla caprichosa. Todo en su punto, en 65 segundos.',
  explain:'Cada plato tiene su propio «hasta que»: el jugo mira el <b>espesor</b> y el choclo mira si <b>está listo</b>. El robot decide cuál toca con «si el pedido es…».',
  hint:'«repetir hasta que ⟨no ¿hay clientes?⟩: si el pedido es jugo (jugo en su punto) si no (choclo en su punto); ventanilla».',
  sol:[[S(B('inicio'),kHasta(KX.no(B('co_hay')),KX.sino(kEs('jugo'),[...kT(0,4),...kD(4,7),kHasta(KX.op('op_gt',B('co_espesor'),80),kU()),kG()],[...kT(5,0),...kD(7,7),kHasta(B('co_listo'),kW(.2)),kG()]),...kD(10,7)))]],map:kxMapa([[0,4,'n'],[4,7,'L'],[5,0,'m'],[7,7,'O'],[10,7,'V']])},

 /* 7 · Bloques propios con valor */
 {world:'kl_fun',ejercicio:1,id:'kx_f1',title:'Servir mesa (x)',chips:['definir con valor','valor'],b:[...KB_REP,...KX_F],pide:['f_callp'],memoria:10,ped:[3,8,12].map(mesa=>({d:'humita',mesa})),
  goal:'🍽️ Una humita a cada mesa: x 3, x 8 y x 12. La memoria 🧠 guarda 10 bloques.',
  explain:'Servir la mesa 3 y servir la mesa 12 es lo mismo; solo cambia <b>un número</b>. Ese número es el «<b>valor</b>» de tu bloque.',
  hint:'«definir servir mesa con valor: ir (7, 0), coger, ir a x (valor) y 7, soltar». «al hacer clic en ▶: servir mesa con 3, con 8 y con 12».',
  sol:[[KX.def('servir mesa',...kT(7,0),KX.irX(KX.val(),7),kS()),S(B('inicio'),...[3,8,12].map(n=>KX.con('servir mesa',n)))]],map:kxMapa([[7,0,'H'],[3,7,'M'],[8,7,'M'],[12,7,'M']])},
 {world:'kl_fun',ejercicio:2,id:'kx_f2',title:'Pedido de (cuántos)',chips:['valor en repetir','campana'],b:[...KB_REP,...KX_F],pide:['f_callp'],memoria:12,cola:1,campana:true,ped:[2,4,1,3].map(cant=>({d:'humita',cant})),
  goal:'🔔 Pedidos de 2, 4, 1 y 3 humitas. Al terminar cada uno, toca la campana de la ventanilla con «usar estación».',
  explain:'Ahora el valor no es un lugar: es <b>cuántas veces</b>. Pon «valor» dentro de «repetir ( )» y la campana al final del bloque, fuera del «repetir».',
  hint:'«definir pedido con valor: [repetir (valor): ir (3, 7), coger, ir (10, 7), soltar], usar». «▶: pedido con 2, con 4, con 1 y con 3».',
  sol:[[KX.def('pedido',KX.rep(KX.val(),...kT(3,7),...kD(10,7)),kU()),S(B('inicio'),...[2,4,1,3].map(n=>KX.con('pedido',n)))]],map:kxMapa([[3,7,'H'],[10,7,'V']])},
 {world:'kl_fun',ejercicio:3,id:'kx_f3',title:'La fórmula de las mesas',chips:['valor con operación','variable','bucle'],b:[...KB_REP,...KX_V,'op_mul','op_add',...KX_F],pide:['f_callp'],memoria:10,vars:['mesa'],ped:[2,4,6,8,10,12].map(mesa=>({d:'humita',mesa})),
  goal:'🧮 6 mesas en x = 2, 4, 6, 8, 10 y 12. Con 10 bloques de memoria no alcanza para llamar a tu bloque 6 veces.',
  explain:'La mesa número 1 está en x 2, la 2 en x 4, la 3 en x 6… ¿Ves la regla? x = número de mesa <b>× 2</b>. Una variable puede ser el valor de tu bloque.',
  hint:'«definir servir mesa con valor: … ir a x (valor × 2) y 7 …». «▶: repetir 6: cambiar mesa en 1, servir mesa con (mesa)».',
  sol:[[KX.def('servir mesa',...kT(7,0),KX.irX(KX.op('op_mul',KX.val(),2),7),kS()),S(B('inicio'),kRep(6,KX.sube('mesa'),B('f_callp',{name:'servir mesa',n:1},null,null,null,{n:kVar('mesa')})))]],map:kxMapa([[7,0,'H'],...[2,4,6,8,10,12].map(x=>[x,7,'M'])])},
 {world:'kl_fun',ejercicio:4,id:'kx_f4',title:'Mi restaurante',chips:['dos bloques propios','contra reloj'],b:[...KB_REP,...KX_F],pide:['f_callp'],golpes:3,memoria:26,tiempo:35,ped:[[2,'jugo'],[4,'bolon'],[6,'jugo'],[8,'bolon'],[10,'jugo'],[12,'bolon']].map(([mesa,d])=>({d,mesa})),
  goal:'🔥 6 mesas: jugo en 2, 6 y 10; bolón (3 golpes) en 4, 8 y 12. 26 bloques de memoria y 35 segundos.',
  explain:'Dos recetas distintas, dos bloques propios: «jugo a mesa (valor)» y «bolón a mesa (valor)». El programa principal se lee como el cuaderno de pedidos.',
  hint:'«definir jugo con valor: naranjilla → licuadora → ir a x (valor) y 7, soltar». «definir bolón con valor: verde → tabla, repetir 3 usar, coger → ir a x (valor) y 7, soltar».',
  sol:[[KX.def('jugo',...kT(2,0),...kD(4,0),kU(),kG(),KX.irX(KX.val(),7),kS()),KX.def('bolón',...kT(12,0),...kD(10,0),kRep(3,kU()),kG(),KX.irX(KX.val(),7),kS()),
    S(B('inicio'),KX.con('jugo',2),KX.con('jugo',6),KX.con('jugo',10),KX.con('bolón',4),KX.con('bolón',8),KX.con('bolón',12))]],map:kxMapa([[2,0,'n'],[4,0,'L'],[12,0,'z'],[10,0,'T'],...[2,4,6,8,10,12].map(x=>[x,7,'M'])])},
];
for(const l of KAPR){ Object.assign(l,{aprende:true,propio:true,noKeys:true,zone:'nivel',newBlocks:[],players:l.players||1,goal2:{k:'servir'}}); if(l.players===2) l.tabs=KTABS; l.dif=BX_DIF[l.ejercicio]; l.blocks=[...new Set(l.b)]; }

/* =========================================================
   LAS 7 LECCIONES DE 9.º (mismo formato que LECCIONES en 43-aprende.js)
   ========================================================= */
const LECCIONES_CO=[
{id:'kl_xy',juego:'cocina',corto:'Coordenadas',icono:'📍',cab:'Cocina Bot · Lección 1',titulo:'Coordenadas x, y',pregunta:'¿Cómo le digo a mi robot a qué lugar exacto ir?',
 antes:"En Code Island moviste al robot con teclas: un paso, otro paso. Ahora la cocina es un <b>plano</b> y el robot va solo hasta el lugar que le digas.",luego:"En la lección 2 vas a servir pedidos <b>grandes</b>: un «repetir» dentro de otro.",
 entiende:[
  {h:"1. Dos números dicen un lugar",html:"La <b>x</b> dice cuánto a la derecha (→) y la <b>y</b> cuánto hacia arriba (↑). Se escriben juntas: <b>(x, y)</b>. La esquina de abajo a la izquierda es (0, 0).",vida:["En el cine, tu asiento es fila y número.","En batalla naval dices «columna 4, fila 7».","El mapa del celular usa dos números para cada lugar del mundo."],juego:["Abajo de la cocina están los números de la x; a la izquierda, los de la y.","Si la olla está en (3, 7), está 3 a la derecha y 7 hacia arriba."],blq:[[B('inicio'),kI(3,7)]]},
  {h:"2. Primero x, después y",html:"(3, 7) y (7, 3) son lugares <b>distintos</b>. Si los cambias, el robot llega a otro lado. Truco: primero caminas (→) y después subes (↑).",vida:["«Calle 3, casa 7» no es lo mismo que «calle 7, casa 3».","En un edificio primero entras y caminas; después subes en el ascensor."],juego:["Si el robot dice «Aquí no se coge nada», revisa si cambiaste la x por la y.","Si dice «está fuera de la cocina», el número es muy grande."]},
  {h:"3. Ir y después hacer",html:"Llegar no basta: en cada lugar hay que <b>hacer</b> algo. El programa es una lista de «ir a… y coger», «ir a… y soltar».",vida:["Vas a la tienda (lugar) y compras pan (acción).","El cartero va a la casa y deja la carta."],juego:["El robot se para <b>al lado</b> de la estación y la mira: puedes escribir la x, y de la estación.","«ir (0, 5), coger, ir (6, 7), soltar»: naranjilla a la licuadora."],blq:[[B('inicio'),...kT(0,5),...kD(6,7),kU(),kG()]]}
 ],
 sim:{titulo:'¿Dónde está el plato?',ayuda:'Aparece un plato en el plano. Escribe su x y su y, y manda al robot. ¿Cuántos aciertas seguidos?',crear:simCoXY},
 fichaSim:'<p>Dibuja un plano de 0 a 6 en x y en y. Marca: olla en (2, 5), mesa en (5, 2), robot en (0, 0). ¿Cuántas casillas camina el robot hasta (2, 5) sin ir en diagonal? ____</p>',
 ejercicios:[
  {t:'opc',q:'En (4, 7), ¿qué significa el 4?',ops:['La x: 4 casillas hacia la derecha','La y: 4 casillas hacia arriba','Que hay que ir 4 veces'],ok:0,porque:'Siempre va primero la x (→) y después la y (↑).'},
  {t:'opc',q:'El robot tenía que ir a (2, 6) y programaste «ir a x 6 y 2». ¿Qué pasa?',ops:['Va a otro lugar: cambiaste la x por la y','Llega igual','No se mueve'],ok:0,porque:'(2, 6) y (6, 2) son dos lugares distintos.'},
  {t:'num',q:'El robot está en (3, 4) y va a (8, 4) por el piso libre. ¿Cuántas casillas camina?',ok:5,porque:'La y es igual; en x va de 3 a 8: 8 − 3 = 5.'},
  {t:'tabla',q:'La olla está en (5, 3). ¿Dónde queda cada estación, mirada desde la olla?',cols:['estación'],filas:[['mesa (9, 3)'],['tabla (5, 6)'],['caja (1, 3)']],salidas:['a la derecha','arriba','a la izquierda'],ok:[0,1,2],porque:'Si cambia la x, se mueve a los lados; si cambia la y, hacia arriba o abajo.'},
  {t:'orden',q:'Ordena el programa para llevar la humita de (3, 7) a la ventanilla de (11, 0).',pasos:['ir a x 3 y 7','coger','ir a x 11 y 0','soltar'],porque:'Primero el lugar y después la acción de ese lugar.'}
 ],
 practica:['ck2a','ck2b','ck2j']},

{id:'kl_bucle',juego:'cocina',corto:'Bucle en bucle',icono:'🔁',cab:'Cocina Bot · Lección 2',titulo:'Bucles anidados',pregunta:'¿Cómo hago 3 bolones de 5 golpes sin copiar 15 bloques?',
 antes:"Ya sabes mandar al robot a cualquier x, y. Y de Code Island recuerdas «<b>repetir</b>». Ahora vas a poner uno <b>dentro</b> de otro.",luego:"En la lección 3 vas a contar cosas que el robot no puede ver, con <b>variables</b>.",
 entiende:[
  {h:"1. Un bucle dentro de otro",html:"El bucle de <b>afuera</b> da una vuelta; en esa vuelta, el de <b>adentro</b> da <b>todas</b> las suyas. Después el de afuera da otra vuelta.",vida:["En educación física: 3 series de 10 sentadillas.","El minutero da 60 pasos por cada paso del horero.","Cada día (afuera) te lavas los dientes 3 veces (adentro)."],juego:["Afuera: 3 bolones. Adentro: 5 golpes por bolón.","Golpe, golpe, golpe, golpe, golpe → servir → otra vez."],blq:[[kRep(3,...kT(2,0),...kD(5,7),kRep(5,kU()),kG(),...kD(7,3))]]},
  {h:"2. ¿Cuántas veces en total? Se multiplica",html:"Lo de adentro se hace <b>afuera × adentro</b> veces: 3 × 5 = 15 golpes. Lo que está solo en el de afuera se hace 3 veces.",vida:["3 series de 10 sentadillas = 30 sentadillas.","4 cajas con 6 huevos = 24 huevos."],juego:["2 locros con 3 papas = 6 viajes a la canasta de papas.","Escribes 1 «usar» y el robot da 15 golpes."]},
  {h:"3. ¿Qué va adentro y qué va afuera?",html:"Pregúntate por cada paso: ¿lo hago en <b>cada golpe</b> o una vez por <b>bolón</b>? Si pones «servir» adentro, sirve de más; si pones «golpear» afuera, golpea de menos.",vida:["Repartes 3 cartas a cada jugador, y «siguiente jugador» va afuera.","Al pintar una cerca: 3 manos por tabla, y cambias de tabla una vez."],juego:["En «3 papas por olla», llevar la papa va adentro; sacar el locro va afuera, después.","La memoria 🧠 del robot es pequeña: copiar no cabe, repetir sí."],blq:[[kRep(2,kRep(3,...kT(0,2),...kD(3,7)),kG(),...kD(7,5))]]}
 ],
 sim:{titulo:'La tabla de golpes',ayuda:'Elige cuántos bolones (afuera) y cuántos golpes (adentro). Mira en qué orden se llenan y cuántos son en total.',crear:simCoBucle},
 fichaSim:'<p>repetir 4 ( repetir 3 ( golpe ), servir ) → golpes en total: ____ · veces que sirve: ____</p>',
 ejercicios:[
  {t:'num',q:'«repetir 4: [repetir 3: golpe]». ¿Cuántos golpes da el robot?',ok:12,porque:'4 × 3 = 12.'},
  {t:'num',q:'«repetir 4: [repetir 3: golpe], servir». ¿Cuántas veces sirve?',ok:4,porque:'«servir» está fuera del bucle de adentro: una vez por cada vuelta de afuera.'},
  {t:'opc',q:'¿Qué hace «repetir 2: [repetir 3: 🥔], 🍲»?',ops:['🥔🥔🥔🍲🥔🥔🥔🍲','🥔🥔🥔🥔🥔🥔🍲🍲','🥔🍲🥔🍲🥔🍲'],ok:0,porque:'Primero todas las papas de una olla, después el locro, y se repite.'},
  {t:'opc',q:'Cada bolón lleva 5 golpes y tu robot sirve bolones de 1 golpe. ¿Dónde está el error?',ops:['«usar» quedó fuera del «repetir 5»','Falta otro robot','Hay que cambiar la x'],ok:0,porque:'Lo que se hace por cada golpe va dentro del bucle de adentro.'},
  {t:'orden',q:'Ordena el programa de 3 bolones.',pasos:['repetir 3','llevar el verde a la tabla','repetir 5: usar','coger y servir'],porque:'Afuera los bolones; adentro, entre traer y servir, los golpes.'}
 ],
 practica:['ck3a','ck3b','ck3j']},

{id:'kl_var',juego:'cocina',corto:'Variables',icono:'🥔',cab:'Cocina Bot · Lección 3',titulo:'Variables que cuentan',pregunta:'¿Cómo sabe mi robot cuántas humitas quedan si la bandeja está tapada?',
 antes:"Ya sabes repetir un número de veces que <b>conoces</b>. Pero a veces no sabes cuántos clientes vienen: hay que <b>contar</b>.",luego:"En la lección 4 vas a usar esos números para hacer <b>cuentas</b>: cobrar y dar vuelto.",
 entiende:[
  {h:"1. Una caja con nombre",html:"Una variable guarda <b>un número</b> que puede cambiar. «<b>fijar</b>» pone un número nuevo y borra el anterior; «<b>cambiar en</b>» le suma (o le resta) al que ya había.",vida:["El marcador del partido: empieza en 0 y sube con cada gol.","El saldo del celular: baja con cada llamada."],juego:["«cambiar platos en 1» cada vez que sirves.","Mira el monitor naranja: ahí ves el número mientras juegas."],blq:[[KX.fija('humitas',3)],[KX.sube('platos')],[KX.baja('humitas')]]},
  {h:"2. Contar hacia arriba o hacia atrás",html:"Para saber <b>cuánto hiciste</b>, empieza en 0 y suma 1. Para saber <b>cuánto queda</b>, empieza en lo que hay y resta 1.",vida:["Contar cuántos entraron al bus (sube) o cuántos asientos quedan (baja).","La cuenta regresiva de un cohete: 3, 2, 1…"],juego:["«platos» sube: al final lo anotas en la caja.","«humitas» baja: cuando llega a 0, hay que llenar la bandeja."],blq:[[KX.llena('humitas','humita')]]},
  {h:"3. Una variable para cada cosa",html:"Si cuentas dos cosas distintas, usa <b>dos variables</b> con nombres claros. Y no olvides: si llenas la bandeja, también tienes que <b>actualizar</b> la variable. Ella no se entera sola.",vida:["El marcador tiene dos números: uno por equipo.","Si pones más dinero en la alcancía y no lo anotas, tu cuaderno queda mal."],juego:["«humitas» y «choclos», cada una con su propio «si … &lt; 1».","Después de «llenar bandeja», siempre «fijar humitas a 4»."],blq:[[KX.sino(kEs('humita'),[...kT(0,5),KX.baja('humitas')],[...kT(3,7),KX.baja('choclos')])]]}
 ],
 sim:{titulo:'La bandeja tapada',ayuda:'La bandeja empieza con 3 humitas y no se ve cuántas quedan. Atiende clientes, lleva la cuenta con tu variable y llena la bandeja solo cuando se acabe.',crear:simCoVar},
 fichaSim:'<p>fijar humitas a 3 · sirves 2 · llenas la bandeja (fijar humitas a 4) · sirves 1. humitas = ____ &nbsp; platos servidos = ____</p>',
 ejercicios:[
  {t:'num',q:'«fijar platos a 0», «cambiar platos en 1», «cambiar platos en 1», «cambiar platos en 1». ¿Cuánto vale platos?',ok:3,porque:'Empieza en 0 y suma 1 tres veces.'},
  {t:'opc',q:'humitas vale 5. ¿Qué pasa con «fijar humitas a 4»?',ops:['Queda en 4: borra el 5','Queda en 9','Queda en 1'],ok:0,porque:'«fijar» reemplaza; «cambiar en» suma.'},
  {t:'tabla',q:'humitas empieza en 3. ¿Cuánto vale después de cada paso?',cols:['paso'],filas:[['coger (cambiar en −1)'],['llenar (fijar a 4)'],['coger (cambiar en −1)']],salidas:['2','3','4'],ok:[0,2,1],porque:'3 − 1 = 2; se fija en 4; 4 − 1 = 3.'},
  {t:'opc',q:'Llenaste la bandeja pero te olvidaste de «fijar humitas a 4». ¿Qué pasa?',ops:['El robot cree que sigue vacía y gasta dinero en llenarla otra vez','La variable se arregla sola','Nada'],ok:0,porque:'La variable solo cambia cuando un bloque la cambia.'},
  {t:'opc',q:'¿Cuándo hay que anotar el total en la caja?',ops:['Cuando ya no hay clientes','Después de cada plato','Al empezar'],ok:0,porque:'Antes de eso, la cuenta todavía puede subir.'}
 ],
 practica:['ck4a','ck4b','ck4j']},

{id:'kl_ope',juego:'cocina',corto:'Operaciones',icono:'💵',cab:'Cocina Bot · Lección 4',titulo:'Operaciones con sensores',pregunta:'¿Cómo cobra mi robot si cada cliente paga distinto?',
 antes:"Ya sabes guardar y cambiar números en una variable. Ahora los números van a <b>combinarse</b>: sumar, restar y multiplicar.",luego:"En la lección 5 dos robots se avisan con <b>mensajes</b> y deciden con <b>y, o, no</b>.",
 entiende:[
  {h:"1. Un bloque que da un número",html:"«precio × cantidad» es un bloque <b>redondo</b>: no hace nada solo, <b>da un resultado</b>. Lo metes donde va un número: en «cobrar», en «repetir», en otra operación.",vida:["En la tienda: 3 panes de 20 centavos → 3 × 20.","La calculadora da el número; tú decides qué hacer con él."],juego:["Precio 4, cantidad 3 → «precio × cantidad» da 12.","Así el mismo programa sirve para todos los clientes."],blq:[[kPon('co_cobrar','n',kMul())]]},
  {h:"2. Una operación dentro de otra",html:"Para el vuelto necesitas dos cuentas: cuánto <b>cuesta</b> y cuánto <b>sobra</b>. El bloque de <b>adentro se calcula primero</b>, como los paréntesis en matemáticas.",vida:["Compras 2 cuadernos de $3 y pagas con $10: 10 − (2 × 3) = 4.","En la receta, primero mezclas y después horneas."],juego:["«paga con − (precio × cantidad)».","Si la caja dice «¡la cuenta está mal!», mira los números del monitor y hazla a mano."],blq:[[kPon('co_vuelto','n',KX.op('op_sub',B('co_pago'),kMul()))]]},
  {h:"3. El orden cambia el resultado",html:"«(precio × cantidad) + propina» <b>no</b> es lo mismo que «precio × (cantidad + propina)». La propina se paga una sola vez, no por cada plato.",vida:["Entrada $5 para 3 amigos y $2 de parqueadero: (5 × 3) + 2 = 17, no 5 × (3 + 2) = 25.","No es lo mismo ponerse las medias y después los zapatos que al revés."],juego:["Precio 4, cantidad 2, propina 3: (4 × 2) + 3 = 11. Mal armado da 4 × (2 + 3) = 20.","En los bloques, el orden se ve: lo de adentro va primero."],blq:[[kPon('co_cobrar','n',KX.op('op_add',kMul(),B('co_propina')))]]}
 ],
 sim:{titulo:'La caja registradora',ayuda:'Cada cliente trae otros números. Elige qué cuenta corresponde y mira cómo se calcula paso a paso.',crear:simCoOpe},
 fichaSim:'<p>Precio $3, cantidad 4, paga con $20. La cuenta: 3 × ____ = ____ · El vuelto: 20 − ____ = ____</p>',
 ejercicios:[
  {t:'num',q:'Precio 5, cantidad 3. ¿Cuánto da «precio × cantidad»?',ok:15,porque:'5 × 3 = 15.'},
  {t:'num',q:'Precio 4, cantidad 2, paga con 10. ¿Cuánto es el vuelto?',ok:2,porque:'10 − (4 × 2) = 10 − 8 = 2.'},
  {t:'opc',q:'Precio 3, cantidad 2, propina 4. ¿Cuál es la cuenta con propina?',ops:['(3 × 2) + 4 = 10','3 × (2 + 4) = 18','3 + 2 + 4 = 9'],ok:0,porque:'Primero lo que cuestan los platos; la propina se suma una vez.'},
  {t:'opc',q:'¿Por qué no conviene escribir «cobrar $12»?',ops:['Porque solo sirve para el cliente que debe 12','Porque el robot no entiende números','Porque es muy lento'],ok:0,porque:'Con sensores, el mismo bloque sirve para cualquier cliente.'},
  {t:'orden',q:'Ordena cómo se calcula «paga con − ((precio × cantidad) + propina)».',pasos:['precio × cantidad','se suma la propina','se resta de lo que paga'],porque:'De adentro hacia afuera.'}
 ],
 practica:['ck5a','ck5b','ck5j']},

{id:'kl_msg',juego:'cocina',corto:'Mensajes y lógica',icono:'📨',cab:'Cocina Bot · Lección 5',titulo:'Mensajes entre robots y lógica (y, o, no)',pregunta:'¿Cómo se coordinan dos robots y cómo deciden con varias condiciones?',
 antes:"Tu robot ya cuenta y calcula solo. Ahora son <b>dos</b>, cada uno con su programa, y la regla del queso tiene <b>varias partes</b>.",luego:"En la lección 6 el robot va a repetir <b>hasta que</b> algo pase, sin saber cuántas veces.",
 entiende:[
  {h:"1. Un mensaje arranca otro programa",html:"«<b>enviar mensaje</b> listo» avisa a todos. El robot que tiene «<b>al recibir</b> listo» hace lo que está debajo. Si los nombres no coinciden, no pasa nada.",vida:["El mesero toca la campana y el cocinero sabe que hay pedido.","«Ya llegué» en el chat: recién ahí sales a abrir la puerta."],juego:["Jugador 1 deja el choclo y envía «listo»; el Jugador 2 lo sirve.","Si envías «listo» <b>antes</b> de dejar el plato, el otro llega y no hay nada."],blq:[[...kD(7,4),KX.env('listo')],[B('msg_hat',{m:'listo'}),...kT(7,4),...kD(12,7)]]},
  {h:"2. y, o, no",html:"«A <b>y</b> B»: SÍ solo si las dos son SÍ. «A <b>o</b> B»: SÍ si al menos una es SÍ. «<b>no</b> A»: le da la vuelta.",vida:["Entras al cine si tienes entrada <b>y</b> es la hora.","Pagas con efectivo <b>o</b> con tarjeta.","Sales a jugar si <b>no</b> llueve."],juego:["Lleva queso: es bolón <b>o</b> es locro.","Se puede poner: <b>no</b> es alérgico."],blq:[[kSi(KX.op('op_or',kEs('bolon'),kEs('locro')),...kT(14,5))]]},
  {h:"3. Juntar las partes",html:"Primero di la regla <b>en palabras</b> y después ármala: queso si (es bolón <b>o</b> es locro) <b>y</b> (<b>no</b> es alérgico). Cada parte es un bloque dentro de otro.",vida:["Voy al paseo si (es sábado <b>o</b> es domingo) <b>y no</b> tengo tareas.","Descuento si (es niño <b>o</b> es abuelo) <b>y</b> es martes."],juego:["Un cliente alérgico que pide bolón: (SÍ) y (NO) = NO, sin queso.","A veces es más corto al revés: «no es encebollado <b>y</b> no es alérgico»."],blq:[[kSi(KX.op('op_and',KX.op('op_or',kEs('bolon'),kEs('locro')),KX.no(B('co_alerg'))),...kT(14,5),...kD(7,3))]]}
 ],
 sim:{titulo:'¿Le pongo queso?',ayuda:'Cambia el plato, si el cliente es alérgico y el conector del medio. Mira cómo responde cada parte de la condición.',crear:simCoMsg},
 fichaSim:'<p>Regla: (es bolón o es locro) y no es alérgico. Locro, alérgico: (____) y (____) = ____ → ¿queso? ____</p>',
 ejercicios:[
  {t:'opc',q:'El Jugador 1 envía «listo» y después deja el plato en la mesa. ¿Qué puede pasar?',ops:['El Jugador 2 llega y la mesa está vacía','Nada, da igual el orden','El plato llega más rápido'],ok:0,porque:'Se avisa cuando ya pasó, no antes.'},
  {t:'tabla',q:'Regla: «es bolón <b>y</b> no es alérgico». ¿Lleva queso?',cols:['plato','¿alérgico?'],filas:[['bolón','no'],['bolón','sí'],['encebollado','no']],salidas:['SÍ','NO'],ok:[0,1,1],porque:'Con «y», las dos partes tienen que ser SÍ.'},
  {t:'tabla',q:'Regla: «es bolón <b>o</b> es locro».',cols:['plato'],filas:[['bolón'],['locro'],['humita']],salidas:['SÍ','NO'],ok:[0,0,1],porque:'Con «o» basta que una sea SÍ.'},
  {t:'opc',q:'El menú tiene bolón, locro, humita y encebollado. Todos llevan queso menos el encebollado. ¿Cuál regla es la más corta?',ops:['no es encebollado','es bolón o es locro o es humita','es bolón y es locro y es humita'],ok:0,porque:'Las dos primeras funcionan, pero «no» la hace más corta. La tercera nunca es SÍ.'},
  {t:'orden',q:'Mensajes de ida y vuelta: ordena una vuelta completa.',pasos:['Jugador 1 deja el plato','Jugador 1 envía «listo»','Jugador 2 sirve el plato','Jugador 2 envía «siguiente»'],porque:'Cada uno avisa cuando terminó su parte.'}
 ],
 practica:['ck6a','ck6b','ck6j']},

{id:'kl_hasta',juego:'cocina',corto:'Hasta que',icono:'⏰',cab:'Cocina Bot · Lección 6',titulo:'Repetir hasta que…',pregunta:'¿Y si no sé cuántas veces hay que repetir?',
 antes:"Ya sabes preguntar con sensores y con y, o, no. Ahora esa pregunta va a decidir <b>cuándo termina</b> un bucle.",luego:"En la lección 7 vas a crear tus propios bloques con un <b>valor</b>.",
 entiende:[
  {h:"1. Repetir sin contar",html:"«repetir 5» sirve si <b>sabes</b> el número. «<b>repetir hasta que</b> ⟨condición⟩» sigue mientras la respuesta sea NO y termina cuando es SÍ.",vida:["Revuelves la colada <b>hasta que</b> espese, no 40 veces.","Llenas el vaso <b>hasta que</b> esté lleno.","Buscas la llave <b>hasta que</b> la encuentras."],juego:["Licúa <b>hasta que</b> el espesor sea mayor que 80.","A veces son 6 veces y a veces 12: el bloque se adapta."],blq:[[kHasta(KX.op('op_gt',B('co_espesor'),80),kU())]]},
  {h:"2. Esperar algo que no depende de ti",html:"La olla cocina sola y tarda distinto cada vez. Adentro del bucle solo hay una <b>esperita</b>: el robot revisa, espera un poquito y vuelve a revisar.",vida:["Miras por la ventana a cada rato hasta que llegue el bus.","Tocas la puerta y esperas hasta que abran."],juego:["«repetir hasta que ¿está listo?: esperar 0.2».","Con «esperar 5» fijo: a veces sale crudo y a veces quemado."],blq:[[kHasta(B('co_listo'),kW(.2)),kG()]]},
  {h:"3. Lo que va después",html:"Lo que está <b>debajo</b> del bucle recién se hace cuando la condición es SÍ. Por eso «hasta que» sirve para terminar algo y pasar a lo siguiente; «por siempre» no termina nunca.",vida:["Estudias hasta que entiendes; <b>después</b> cierras el cuaderno.","El guardia atiende hasta que no haya nadie y <b>después</b> cierra la puerta."],juego:["«hasta que ⟨no ¿hay clientes?⟩: servir». Después: ir a la caja y anotar.","Cuidado: si la condición nunca es SÍ, el robot se queda ahí para siempre."],blq:[[kHasta(KX.no(B('co_hay')),...kT(3,7),...kD(9,7)),kI(12,0)]]}
 ],
 sim:{titulo:'¿Esperar 5 o esperar hasta que?',ayuda:'La olla tarda entre 3 y 9 segundos y si te pasas 1,5 segundos se quema. Prueba varias veces las dos maneras y compara.',crear:simCoHasta},
 fichaSim:'<p>Escribe un ejemplo de tu casa: repetir hasta que __________________________ : __________________________ . Después: __________________________ .</p>',
 ejercicios:[
  {t:'opc',q:'¿Cuándo conviene «repetir hasta que» en lugar de «repetir 10»?',ops:['Cuando no sé cuántas veces hará falta','Cuando quiero que sea más rápido','Siempre'],ok:0,porque:'Si sabes el número, «repetir» basta. Si no, se pregunta.'},
  {t:'num',q:'El espesor empieza en 50 y cada «usar» suma 12. «repetir hasta que espesor &gt; 80: usar». ¿Cuántas veces usa?',ok:3,porque:'62, 74, 86: a la tercera pasa de 80 y termina.'},
  {t:'opc',q:'«repetir hasta que ¿está listo?: esperar 0.2». El choclo ya estaba listo. ¿Qué hace?',ops:['No espera nada: pasa a lo siguiente','Espera 0.2 segundos por gusto','Se queda ahí para siempre'],ok:0,porque:'Primero pregunta; si ya es SÍ, no entra al bucle.'},
  {t:'opc',q:'¿Qué pasa si la condición nunca llega a ser SÍ?',ops:['El robot se queda en el bucle y no hace lo que sigue','Se salta el bucle','El juego gana solo'],ok:0,porque:'Es el error más común: revisa que algo dentro o fuera cambie la condición.'},
  {t:'tabla',q:'Choclo que tarda 7 segundos; se quema 1,5 segundos después. ¿Cómo sale?',cols:['programa'],filas:[['esperar 5'],['esperar 9'],['hasta que ¿está listo?']],salidas:['crudo','perfecto','quemado'],ok:[0,2,1],porque:'5 es poco y 9 es mucho; preguntando, siempre a tiempo.'}
 ],
 practica:['ck7a','ck7b','ck7j']},

{id:'kl_fun',juego:'cocina',corto:'Bloques con valor',icono:'🧩',cab:'Cocina Bot · Lección 7',titulo:'Bloques propios con un valor',pregunta:'¿Cómo hago un solo bloque que sirva para todas las mesas?',
 antes:"Ya sabes todo lo que necesita un programa grande. Ahora vas a <b>inventar</b> tus propios bloques para que quede corto y ordenado.",luego:"¡Ya tienes todo para la <b>Batalla de cocinas</b>! En Brawl Bots vas a usar estos conceptos para que tu robot decida solo en la arena.",
 entiende:[
  {h:"1. Definir es enseñarle una palabra nueva",html:"«<b>definir</b> servir mesa» guarda una receta. Después, el bloque «<b>servir mesa</b>» la hace completa. Definir solo <b>no la ejecuta</b>: hay que llamarla.",vida:["Mamá dice «pon la mesa» y ya sabes: mantel, platos, cucharas y vasos.","Una receta en el libro no cocina sola: alguien tiene que usarla."],juego:["La definición va en su propio grupo de bloques, no debajo de ▶.","Si defines y no llamas, el robot no se mueve."],blq:[[B('f_defp',{name:'servir mesa'}),...kT(4,3),KX.irX(KX.val(),7),kS()]]},
  {h:"2. El valor es lo que cambia",html:"Servir la mesa 5 y la 13 es casi igual: solo cambia un número. Ese número se llama <b>valor</b> (o parámetro). Donde pongas «valor», aparece el número que mandaste.",vida:["«Súbeme el volumen a 8»: la orden es la misma, el número cambia.","«Dame 3 empanadas», «dame 5 empanadas»."],juego:["«servir mesa con 5» → ir a x 5. «servir mesa con 13» → ir a x 13.","Cuatro mesas = cuatro bloques, no veinte."],blq:[[B('inicio'),KX.con('servir mesa',5),KX.con('servir mesa',13)]]},
  {h:"3. El valor sirve para más cosas",html:"El valor puede ser un <b>lugar</b>, <b>cuántas veces</b> o entrar en una <b>operación</b>. Y quien llama puede mandar un número, un sensor o una variable.",vida:["«Haz 20 flexiones»: el valor es cuántas.","«Cobra 3 pasajes»: el valor se multiplica por el precio."],juego:["«pedido con 4» → repetir (valor) humitas y tocar la campana.","«ir a x (valor × 2)»: la mesa número 3 está en x 6."],blq:[[B('f_defp',{name:'pedido'}),KX.rep(KX.val(),...kT(7,3),...kD(14,4)),kU()]]}
 ],
 sim:{titulo:'La fábrica de bloques',ayuda:'Este es tu bloque «servir mesa». Pulsa un valor y mira cómo «valor» se cambia por ese número en la receta. Después prueba con «valor × 2».',crear:simCoFun},
 fichaSim:'<p>definir pedido con (valor): repetir ( ________ ): servir humita; tocar campana. Para un pedido de 6 humitas escribo: pedido con ( ____ ).</p>',
 ejercicios:[
  {t:'opc',q:'Definiste «servir mesa» pero el robot no hace nada. ¿Qué falta?',ops:['Llamar al bloque debajo de «al hacer clic en ▶»','Definirlo dos veces','Cambiarle el nombre'],ok:0,porque:'Definir guarda la receta; llamar la ejecuta.'},
  {t:'opc',q:'«definir servir mesa con valor: … ir a x (valor) y 7 …». ¿A dónde va con «servir mesa con 10»?',ops:['A x 10, y 7','A x 7, y 10','A la mesa «valor»'],ok:0,porque:'«valor» se cambia por el número que mandas.'},
  {t:'num',q:'En la definición dice «ir a x (valor × 2)». Llamas «servir mesa con 5». ¿A qué x va?',ok:10,porque:'5 × 2 = 10.'},
  {t:'num',q:'La receta tiene 4 bloques más «definir» (5). La usas en 6 mesas, con 6 llamadas y un «al hacer clic en ▶». ¿Cuántos bloques son en total?',ok:12,porque:'5 + 1 + 6 = 12. Copiando serían 1 + 6 × 4 = 25.'},
  {t:'orden',q:'Ordena lo que pasa al llamar «pedido con 3».',pasos:['valor pasa a ser 3','repetir 3 veces: servir una humita','tocar la campana','seguir con el bloque de abajo'],porque:'El robot hace toda la receta y después regresa a donde estaba.'}
 ],
 practica:['ck8a','ck8b','ck8j','ckduelo']}
];

/* =========================================================
   SIMULADORES «PRUÉBALO»
   ========================================================= */
const kxVar=(chico,nom,id,cls)=>`<div class="apr-var ${cls||''}"><small>${chico}</small><b>${nom}</b><span id="${id}"></span></div>`;
const kxSi=v=>`<b class="kx-si ${v?'si':'no'}">${v?'SÍ':'NO'}</b>`;
function simCoXY(el){
  const N=7, st={x:0,y:0,m:null,seg:0}, DI=['🍃','🌽','🥤','🍲','🥔'];
  el.innerHTML=`<div class="kx-plano"></div><div class="apr-teclas"><label class="bx-regla"><b>ir a x</b> <input type="number" min="0" max="6" value="0" id="kxX"> <b>y</b> <input type="number" min="0" max="6" value="0" id="kxY"></label><button class="rm-b" id="kxGo">▶ Ir</button><span class="kx-seg"></span></div><div class="apr-res"></div>`;
  const pl=el.querySelector('.kx-plano'), res=el.querySelector('.apr-res'), seg=el.querySelector('.kx-seg');
  const nueva=()=>{ let a; do{ a=[1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]; }while(a[0]===a[1]||(st.m&&a[0]===st.m[0]&&a[1]===st.m[1])||(a[0]===st.x&&a[1]===st.y)); st.m=a; st.d=DI[Math.floor(Math.random()*5)]; };
  const pinta=()=>{ let h=''; for(let y=N-1;y>=0;y--){ h+=`<b class="kx-ejey">${y}</b>`; for(let x=0;x<N;x++) h+=`<i>${x===st.x&&y===st.y?'🤖':x===st.m[0]&&y===st.m[1]?st.d:''}</i>`; } h+='<b></b>'; for(let x=0;x<N;x++) h+=`<b class="kx-ejex">${x}</b>`; pl.innerHTML=h; seg.textContent=`Seguidos: ${st.seg}`; };
  const val=q=>Math.max(0,Math.min(6,Math.round(+el.querySelector(q).value)||0));
  el.querySelector('#kxGo').onclick=()=>{ aprPara(); const x=val('#kxX'), y=val('#kxY'), [a,b]=st.m, plato=st.d; el.querySelector('#kxGo').disabled=true; aprMsg(res,'');
    const paso=()=>{ if(st.x!==x) st.x+=Math.sign(x-st.x); else if(st.y!==y) st.y+=Math.sign(y-st.y);
      if(st.x!==x||st.y!==y){ pinta(); aprTras(paso,140); return; }
      el.querySelector('#kxGo').disabled=false;
      if(x===a&&y===b){ st.seg++; nueva(); aprMsg(res,`✓ (${a}, ${b}): primero ${a} a la derecha y después ${b} hacia arriba. Ya hay otro plato.`,true); }
      else { st.seg=0; aprMsg(res,x===b&&y===a?`✗ Cambiaste la x por la y: fuiste a (${x}, ${y}).`:`✗ Fuiste a (${x}, ${y}) y ahí no hay ${plato}. La x se lee abajo y la y a la izquierda.`,false); }
      pinta(); }; paso(); };
  nueva(); pinta();
}
function simCoBucle(el){
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila"><b>repetir</b> <input type="number" min="1" max="6" value="3" id="kxA"> bolones:</div><div class="apr-fila kx-dentro"><b>repetir</b> <input type="number" min="1" max="8" value="5" id="kxB"> golpes: 🔪 usar</div><div class="apr-fila kx-dentro">🟤 servir el bolón</div></div>
    <div class="apr-teclas"><button class="rm-b" id="kxGo">▶ Correr</button></div><div class="kx-golpes"></div>
    <div class="apr-vars">${kxVar('🔪 van','golpes','kxG')}${kxVar('🟤 van','servidos','kxS')}</div><div class="apr-res"></div>`;
  const caja=el.querySelector('.kx-golpes'), res=el.querySelector('.apr-res'), G=el.querySelector('#kxG'), SV=el.querySelector('#kxS'), lee=(q,m)=>Math.max(1,Math.min(m,Math.round(+el.querySelector(q).value)||1));
  const arma=()=>{ aprPara(); const a=lee('#kxA',6), b=lee('#kxB',8); caja.innerHTML=Array.from({length:a},(_,i)=>`<div class="kx-fila"><small>bolón ${i+1}</small>${'<i>🔪</i>'.repeat(b)}<em>🟤</em></div>`).join(''); G.textContent=SV.textContent='0'; aprMsg(res,''); return [a,b]; };
  el.querySelectorAll('input').forEach(i=>i.oninput=arma);
  el.querySelector('#kxGo').onclick=()=>{ const [a,b]=arma(); let g=0,s=0; aprCorre([...caja.querySelectorAll('i,em')].map(x=>()=>{ x.classList.add('ya'); if(x.tagName==='I') G.textContent=++g; else SV.textContent=++s; }),Math.max(70,Math.min(220,3500/(a*b+a))),()=>aprMsg(res,`✓ ${a} × ${b} = <b>${a*b} golpes</b> y ${a} veces «servir». Tú escribiste «usar» una sola vez.`,true)); };
  arma();
}
function simCoVar(el){
  const st={};
  el.innerHTML=`<div class="kx-band"><span>🍽️</span><small>bandeja tapada</small></div>
    <div class="apr-vars">${kxVar('tu variable','humitas','kxH')}${kxVar('tu variable','platos','kxP')}${kxVar('dinero para llenar','veces','kxC','bx-cmp')}</div>
    <div class="apr-teclas"><button class="rm-b" data-a="sirve">🍃 coger y servir</button><button class="rm-b" data-a="baja">cambiar humitas en −1</button><button class="rm-b" data-a="sube">cambiar platos en 1</button><button class="ghost" data-a="llena">🛒 llenar bandeja (+4)</button><button class="ghost" data-a="fija">fijar humitas a 4</button><button class="ghost" data-a="ver">👀 destapar y comparar</button><button class="ghost" data-a="rei">↺ empezar</button></div><div class="apr-res"></div>`;
  const res=el.querySelector('.apr-res'), band=el.querySelector('.kx-band span');
  const pinta=()=>{ el.querySelector('#kxH').textContent=st.h; el.querySelector('#kxP').textContent=st.p; el.querySelector('#kxC').textContent=st.c; };
  const inicia=()=>{ Object.assign(st,{q:3,h:3,p:0,serv:0,c:2}); band.textContent='🍽️'; aprMsg(res,'Hay 3 humitas y tu variable «humitas» también empieza en 3. Sirve la primera.'); };
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a; if(a!=='ver') band.textContent='🍽️'; 
    if(a==='rei') inicia();
    if(a==='sirve'){ if(st.q<=0) aprMsg(res,'😠 ¡La bandeja estaba vacía! El cliente se queja. ¿Tu variable te avisó?',false); else { st.q--; st.serv++; aprMsg(res,'Serviste una humita. Ahora actualiza tus dos variables: ellas no cambian solas.'); } }
    if(a==='baja'){ st.h--; aprMsg(res,st.h===st.q?`humitas = ${st.h}${st.h===0?': se acabó, hay que llenar la bandeja.':''}`:'Mmm… revisa: ¿cambiaste la variable de más o de menos?'); }
    if(a==='sube'){ st.p++; aprMsg(res,`platos = ${st.p}`); }
    if(a==='llena'){ if(st.c<=0) aprMsg(res,'💸 Ya no hay dinero para llenar.',false); else { st.c--; const tira=st.q>0; st.q=4; aprMsg(res,tira?'Llenaste antes de tiempo: todavía había humitas y gastaste dinero.':'Bandeja llena: 4 humitas. ¿Qué bloque le falta a tu variable?',tira?false:undefined); } }
    if(a==='fija'){ st.h=4; aprMsg(res,'humitas = 4: «fijar» borró lo que había antes.'); }
    if(a==='ver'){ band.textContent=st.q?'🍃'.repeat(st.q):'∅'; const bien=st.q===st.h&&st.p===st.serv; aprMsg(res,bien?`✓ Hay ${st.q} y tu variable dice ${st.h}. Serviste ${st.serv} y anotaste ${st.p}. ¡Cuentas exactas!`:`✗ En la bandeja hay ${st.q} y tu variable dice ${st.h}. Serviste ${st.serv} y anotaste ${st.p}.`,bien); }
    pinta(); });
  inicia(); pinta();
}
function simCoOpe(el){
  const st={}, az=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const PR=[['cobrar la cuenta (sin propina)',s=>s.p*s.c],['cobrar la cuenta con propina',s=>s.p*s.c+s.t],['dar el vuelto (sin propina)',s=>s.g-s.p*s.c]];
  const FO=[['precio × cantidad',s=>[`${s.p} × ${s.c}`,s.p*s.c]],['(precio × cantidad) + propina',s=>[`(${s.p} × ${s.c}) + ${s.t} = ${s.p*s.c} + ${s.t}`,s.p*s.c+s.t]],['precio × (cantidad + propina)',s=>[`${s.p} × (${s.c} + ${s.t}) = ${s.p} × ${s.c+s.t}`,s.p*(s.c+s.t)]],['paga con − (precio × cantidad)',s=>[`${s.g} − (${s.p} × ${s.c}) = ${s.g} − ${s.p*s.c}`,s.g-s.p*s.c]],['precio + cantidad',s=>[`${s.p} + ${s.c}`,s.p+s.c]]];
  el.innerHTML=`<p class="bx-decide" id="kxQ"></p><div class="apr-vars">${kxVar('sensor','precio','kxP')}${kxVar('sensor','cantidad','kxC')}${kxVar('sensor','propina','kxT')}${kxVar('sensor','paga con','kxG')}</div><div class="apr-teclas kx-col"></div><div class="apr-teclas"><button class="ghost" id="kxN">👤 Otro cliente</button></div><div class="apr-res"></div>`;
  const res=el.querySelector('.apr-res'), col=el.querySelector('.kx-col');
  const nuevo=()=>{ do{ Object.assign(st,{p:az(2,5),c:az(2,4),t:az(1,4),k:az(0,2)}); st.g=[10,20,30].find(b=>b>st.p*st.c+st.t); }while(st.k===2&&FO.some((f,i)=>i!==3&&f[1](st)[1]===PR[2][1](st))); el.querySelector('#kxQ').innerHTML=`👤 Este cliente: <b>${PR[st.k][0]}</b>`; for(const [i,v] of [['#kxP',st.p],['#kxC',st.c],['#kxT',st.t],['#kxG',st.g]]) el.querySelector(i).textContent='$'.repeat(i==='#kxC'?0:1)+v; aprMsg(res,''); };
  FO.forEach(([t,f],i)=>{ const b=document.createElement('button'); b.className='rm-b'; b.textContent=t; b.onclick=()=>{ const [paso,v]=f(st), bien=PR[st.k][1](st), ok=v===bien&&i===[0,1,3][st.k]; aprMsg(res,`${ok?'✓':'✗'} ${paso} = <b>${v}</b>. ${ok?'¡Cuenta exacta!':`El cliente dice: «¡la cuenta está mal!». ${i===2&&st.k===1?'Así pagaría la propina por cada plato.':'Piensa qué te están pidiendo.'}`}`,ok); }; col.appendChild(b); });
  el.querySelector('#kxN').onclick=nuevo; nuevo();
}
function simCoMsg(el){
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila">👤 pide <select id="kxD"><option value="bolon">🟤 bolón</option><option value="locro">🍲 locro</option><option value="encebollado">🐟 encebollado</option></select> <label><input type="checkbox" id="kxA"> es alérgico al queso</label></div>
    <div class="apr-fila"><b>si</b> ⟨ es bolón <b>o</b> es locro ⟩ <select id="kxO"><option value="y">y</option><option value="o">o</option></select> ⟨ <select id="kxN"><option value="1">no</option><option value="0">(sin «no»)</option></select> es alérgico ⟩ <b>→ poner queso 🧀</b></div></div>
    <div class="kx-log"></div><div class="apr-res"></div>`;
  const q=s=>el.querySelector(s), res=q('.apr-res');
  const pinta=()=>{ const d=q('#kxD').value, al=q('#kxA').checked, b=d==='bolon', l=d==='locro', p1=b||l, neg=q('#kxN').value==='1', p2=neg?!al:al, con=q('#kxO').value, r=con==='y'?p1&&p2:p1||p2, bien=(b||l)&&!al;
    q('.kx-log').innerHTML=`<div>es bolón ${kxSi(b)} <b>o</b> es locro ${kxSi(l)} = ${kxSi(p1)}</div><div>${neg?'<b>no</b> ':''}es alérgico ${kxSi(al)}${neg?` = ${kxSi(p2)}`:''}</div><div class="kx-fin">${kxSi(p1)} <b>${con}</b> ${kxSi(p2)} = ${kxSi(r)} → ${r?'🧀 le pone queso':'🚫 sin queso'}</div>`;
    aprMsg(res,r===bien?(con==='y'&&neg?'✓ Correcto: así la regla sirve para todos los clientes. Prueba los otros casos.':'Con este cliente salió bien… pero prueba con otros: la regla no sirve para todos.'):al&&r?'✗ ¡Le puso queso a un alérgico! Revisa la condición.':p1?'✗ A este plato le falta el queso.':'✗ El encebollado no lleva queso.',r===bien?(con==='y'&&neg?true:undefined):false); };
  el.querySelectorAll('select,input').forEach(x=>x.onchange=pinta); pinta();
}
function simCoHasta(el){
  const st={esp:[0,0],has:[0,0]};
  el.innerHTML=`<div class="kx-olla"><span>🍲</span><div class="bx-bat"><div class="bx-bat-v"></div><b></b></div></div>
    <div class="apr-teclas"><label class="bx-regla"><b>esperar</b> <input type="number" min="1" max="12" value="5" id="kxS"> s → coger</label><button class="rm-b" data-m="esp">▶ Probar «esperar»</button><button class="rm-b" data-m="has">▶ Probar «repetir hasta que ¿está listo?»</button></div>
    <div class="apr-vars">${kxVar('«esperar»','bien','kxE','bx-sin')}${kxVar('«hasta que»','bien','kxH')}</div><div class="apr-res"></div>`;
  const v=el.querySelector('.bx-bat-v'), t=el.querySelector('.bx-bat b'), res=el.querySelector('.apr-res'), bs=el.querySelectorAll('[data-m]');
  const pinta=()=>{ for(const [k,i] of [['esp','#kxE'],['has','#kxH']]) el.querySelector(i).textContent=`${st[k][0]}/${st[k][1]}`; };
  const pon=(s,a,b)=>{ v.style.width=Math.min(100,s/11*100)+'%'; v.className='bx-bat-v'+(s>a+1.5?' quema':s<a?' baja':''); t.textContent=b; };
  bs.forEach(b=>b.onclick=()=>{ aprPara(); const m=b.dataset.m, tarda=3+Math.random()*6, sale=m==='esp'?Math.max(1,Math.min(12,+el.querySelector('#kxS').value||5)):Math.ceil(tarda/.2)*.2; let s=0; bs.forEach(x=>x.disabled=true); aprMsg(res,'');
    const paso=()=>{ s+=.2; pon(s,tarda,m==='has'?`${s.toFixed(1)} s · ¿está listo? ${s>=tarda?'SÍ':'NO'}`:`${s.toFixed(1)} s · esperando…`); if(s<sale-.01){ aprTras(paso,60); return; }
      bs.forEach(x=>x.disabled=false); const r=s<tarda-.01?'crudo':s>tarda+1.5?'quemado':'bien'; st[m][1]++; if(r==='bien') st[m][0]++; pinta();
      aprMsg(res,r==='bien'?`✓ Perfecto. Esta vez la olla tardó ${tarda.toFixed(1)} s.`:`✗ ${r==='crudo'?'¡Está crudo!':'¡Se quemó!'} Esta vez la olla tardó ${tarda.toFixed(1)} s y el robot cogió a los ${s.toFixed(1)} s.`,r==='bien'); }; paso(); });
  pon(0,99,'apagada'); pinta();
}
function simCoFun(el){
  const st={v:null,x2:false};
  el.innerHTML=`<div class="kx-mesas"></div><div class="bx-defs"><div class="bx-def activo"><b>definir servir mesa con <span class="kx-val">valor</span></b><ul></ul></div></div>
    <div class="apr-teclas"><span class="kx-seg">servir mesa con</span>${[1,2,3,4,5,6].map(n=>`<button class="rm-b" data-n="${n}">${n}</button>`).join('')}<button class="ghost" id="kxM"></button></div><div class="apr-res"></div>`;
  const ms=el.querySelector('.kx-mesas'), ul=el.querySelector('.bx-def ul'), res=el.querySelector('.apr-res');
  const pinta=(robo,ok)=>{ const v=st.v==null?'valor':st.v; ms.innerHTML=Array.from({length:13},(_,x)=>`<i class="${x&&x%2===0?'mesa':''}">${robo===x?'🤖':x&&x%2===0?'🍽️':''}<small>${x}</small></i>`).join('');
    ul.innerHTML=['ir a x 7 y 0','coger humita',`ir a x ( <span class="kx-val">${v}</span>${st.x2?' × 2':''} ) y 7`,'soltar'].map(t=>`<li>${t}</li>`).join(''); el.querySelector('#kxM').textContent=st.x2?'↺ usar «valor» solo':'✖️ usar «valor × 2»'; };
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{ st.v=+b.dataset.n; const x=st.x2?st.v*2:st.v, hay=x%2===0; pinta(x); aprMsg(res,`${hay?'✓':'✗'} «servir mesa con ${st.v}» → ir a x ${st.x2?`${st.v} × 2 = `:''}${x}. ${hay?'¡Ahí hay una mesa!':'Ahí no hay mesa: están en 2, 4, 6, 8, 10 y 12. ¿Y si usas «valor × 2»?'}`,hay); });
  el.querySelector('#kxM').onclick=()=>{ st.x2=!st.x2; st.v=null; pinta(); aprMsg(res,st.x2?'Ahora el valor es el <b>número de mesa</b>: la 1, la 2, la 3…':'Ahora el valor es la <b>x</b> de la mesa.'); };
  pinta();
}
