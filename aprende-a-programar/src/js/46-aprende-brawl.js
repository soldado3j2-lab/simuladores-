"use strict";
/* =========================================================
   APRENDE DE 10.º (Brawl Bots, diciembre 2026): las mismas pantallas que el Aprende de 8.º
   (43-aprende.js: Entiende, Pruébalo, 🧩 Ejercicios, 📝 Test y Al juego), con 5 lecciones,
   una por concepto de Brawl Bots. Los ejercicios con bloques se juegan en la arena de Brawl
   (GAME='brawl', niveles BAPR que no salen en el mapa; cada uno tiene su programa: propio:true).
   La nota de la lección se calcula igual (aprNota) y viaja en store.apr con claves 'br_…'.
   ========================================================= */
const BMAP=(...filas)=>filas;
const BB_BASE=['inicio','siempre','b_ir','b_alejar','b_apuntar','b_lanzar','b_dist','si','sisino','op_lt','op_gt','repetir','esperar'];
const BB_ENE=[...BB_BASE,'b_energia','b_peligro','b_vista'];
const BB_MSG=[...BB_ENE,'msg_send','msg_hat','b_gemas','op_and'];
const BB_EST=[...BB_MSG,'v_set','v_get','op_eq'];
const BB_FUN=[...BB_EST,'f_def','f_call','b_super','b_superok'];
// trozos de programa que se repiten en las soluciones
const BX={
  lt:(rep,n)=>B('op_lt',{a:'',b:n},null,null,null,{a:rep}),
  gt:(rep,n)=>B('op_gt',{a:'',b:n},null,null,null,{a:rep}),
  dist:()=>B('b_dist',{t:'enemigo'}), ene:()=>B('b_energia'),
  tiro:()=>[B('b_apuntar',{t:'enemigo'}),B('b_lanzar')],
};
// cazador «a distancia segura»: muy cerca → se aleja disparando; a tiro → dispara; lejos → se acerca
const BX_KITE=()=>B('sisino',{},[B('b_alejar',{t:'enemigo'}),...BX.tiro()],BX.lt(BX.dist(),4),[B('sisino',{},BX.tiro(),BX.lt(BX.dist(),7),[B('b_ir',{t:'enemigo'})])]);
const BX_CUIDA=()=>B('sisino',{},[B('b_ir',{t:'base'})],BX.lt(BX.ene(),45),[BX_KITE()]);
const BX_MODO=m=>B('op_eq',{a:'',b:m},null,null,null,{a:B('v_get',{v:'modo'})});
const BX_ESTADOS=[B('inicio'),B('v_set',{v:'modo',n:'patrulla'}),B('siempre',{},[
  B('si',{},[B('b_ir',{t:'centro'}),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],B('b_vista',{t:'enemigo'}))],BX_MODO('patrulla')),
  B('si',{},[BX_KITE(),B('si',{},[B('v_set',{v:'modo',n:'huida'})],BX.lt(BX.ene(),45))],BX_MODO('ataque')),
  B('si',{},[B('b_ir',{t:'base'}),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],BX.gt(BX.ene(),90))],BX_MODO('huida'))])];

// mapas (20×12)
const BM_ABIERTA=[rp('#',20),'#H'+rp('.',17)+'#','#.a'+rp('.',16)+'#',...Array(6).fill(BROW(18)),BROW(18),'#H'+rp('.',17)+'#',rp('#',20)];
const bmPon=(mapa,cosas)=>{ const g=mapa.map(f=>f.split('')); for(const [c,r,ch] of cosas) g[r][c]=ch; return g.map(f=>f.join('')); };
const BM_GEMAS=bmPon(BM_ABIERTA,[[6,3,'g'],[11,6,'g'],[16,2,'g'],[14,9,'g'],[8,5,'#'],[8,6,'#'],[13,3,'#'],[13,4,'#']]);
const BM_BLANCO=bmPon(BM_ABIERTA,[[16,2,'d'],[16,9,'d'],[12,5,'d'],[6,4,'#'],[6,5,'#'],[6,6,'#']]);
const BM_UNO=bmPon(BM_ABIERTA,[[15,5,'e'],[7,3,'#'],[7,8,'#'],[12,3,'#'],[12,8,'#']]);
const BM_TRES=bmPon(BM_ABIERTA,[[16,2,'e'],[16,9,'e'],[17,5,'e'],[7,3,'#'],[7,8,'#'],[12,3,'#'],[12,8,'#']]);
const BM_TORRE=bmPon(BM_ABIERTA,[[18,5,'t'],[13,5,'G'],[11,3,'#'],[11,4,'#'],[11,7,'#'],[11,8,'#'],[5,5,'g'],[9,3,'g'],[9,8,'g']]);
const BM_DOS=bmPon(BM_ABIERTA,[[16,3,'e'],[16,8,'e'],[7,3,'#'],[7,8,'#'],[12,2,'#'],[12,9,'#']]);
const BM_PARTIDA_G=PARTIDA.map(f=>f.replace(/e/g,'.')).map((f,r)=>f);
const BM_ARRANCA=bmPon(BM_PARTIDA_G,[[13,3,'g'],[16,6,'g'],[12,8,'g'],[17,9,'g']]);
const BM_RELEVO=bmPon(BM_PARTIDA_G,[[4,3,'g'],[6,6,'g'],[3,8,'g'],[13,3,'g'],[16,6,'g'],[12,8,'g']]);

const BX_DIF=['','🟢 Fácil','🟡 Medio','🟠 Difícil','🔥 Extremo'];
const BAPR=[
 /* 1 · La distancia */
 {world:'br_dist',ejercicio:1,id:'bx_d1',title:'Directo a la gema',mode:'gems',goal2:{k:'gems',n:4},chips:['por siempre','ir hacia'],blocks:BB_BASE,pide:['siempre'],
  goal:'💎 Recoge las 4 gemas. Tu robot se mueve solo con su programa.',
  explain:'«ir hacia gema más cercana» da <b>un paso</b>. Para que llegue a todas, ponlo dentro de «por siempre».',hint:'«al hacer clic en ▶» → «por siempre» → «ir hacia 💎 gema más cercana».',
  sol:[[S(B('inicio'),B('siempre',{},[B('b_ir',{t:'gema'})]))]],map:BM_GEMAS},
 {world:'br_dist',ejercicio:2,id:'bx_d2',title:'Tiro al blanco',mode:'dummies',goal2:{k:'dummies',n:3},chips:['distancia','si … si no'],blocks:BB_BASE,pide:['sisino'],monitor:[['b_dist','enemigo','📏 distancia a enemigo']],
  goal:'🎯 Derriba los 3 muñecos. Mira el monitor: ahí ves la distancia en casillas.',
  explain:'Los orbes llegan hasta unas 8 casillas y los muros los detienen. Si el muñeco está <b>cerca</b>, apunta y lanza; si está <b>lejos</b>, acércate.',hint:'«por siempre» → «si distancia a enemigo &lt; 5 entonces apuntar + lanzar, si no ir hacia enemigo».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},BX.tiro(),BX.lt(BX.dist(),5),[B('b_ir',{t:'enemigo'})])]))]],map:BM_BLANCO},
 {world:'br_dist',ejercicio:3,id:'bx_d3',title:'A distancia segura',mode:'ko',goal2:{k:'ko',n:1},nFoes:1,foeTier:'patrol',sinReaparecer:true,chips:['distancia','dos comparaciones'],blocks:BB_BASE,monitor:[['b_dist','enemigo','📏 distancia a enemigo']],
  goal:'🔴 Derrota al robot patrulla sin que tu robot se apague. La patrulla dispara cuando estás a menos de 5 casillas.',
  explain:'Hay tres casos: <b>muy cerca</b> (menos de 4: aléjate disparando), <b>a tiro</b> (menos de 7: dispara) y <b>lejos</b> (acércate). Un «si … si no» dentro de otro decide entre los tres.',hint:'«si distancia &lt; 4 entonces alejarse + apuntar + lanzar, si no (si distancia &lt; 7 entonces apuntar + lanzar, si no ir hacia enemigo)».',
  sol:[[S(B('inicio'),B('siempre',{},[BX_KITE()]))]],map:BM_UNO},
 {world:'br_dist',ejercicio:4,id:'bx_d4',title:'Tres patrullas',mode:'ko',goal2:{k:'ko',n:3},nFoes:3,foeTier:'patrol',sinReaparecer:true,chips:['distancia','estrategia'],blocks:BB_BASE,monitor:[['b_dist','enemigo','📏 distancia a enemigo']],
  goal:'🔴 Derrota a las 3 patrullas sin apagarte. No hay reaparición ni curación.',
  explain:'Con tres rivales, acercarse de frente es peligroso. Usa tu programa de «distancia segura» y ajusta los números: ¿4 y 7 son los mejores?',hint:'El mismo programa del ejercicio anterior. Si se apaga, prueba a alejarte desde una distancia un poco mayor.',
  sol:[[S(B('inicio'),B('siempre',{},[BX_KITE()]))]],map:BM_TRES},
 /* 2 · La energía y el si / si no */
 {world:'br_ene',ejercicio:1,id:'bx_e1',title:'Ve a curarte',mode:'hp',goal2:{k:'hp',n:100},hpIni:30,chips:['mi energía','base'],blocks:BB_ENE,monitor:[['b_energia','','🔋 mi energía']],
  goal:'🔋 Tu robot empieza con 30 de energía. Llévalo a curarse hasta 100.',
  explain:'«mi energía» es un sensor que va de 0 a 100. En las casillas con <b>+</b> de tu base se recarga. Mira el monitor mientras sube.',hint:'«por siempre» → «ir hacia 🏠 mi base».',
  sol:[[S(B('inicio'),B('siempre',{},[B('b_ir',{t:'base'})]))]],map:BM_ABIERTA},
 {world:'br_ene',ejercicio:2,id:'bx_e2',title:'Gemas bajo fuego',mode:'gems',goal2:{k:'gems',n:10},torretaCd:100,sinReaparecer:true,chips:['si … si no','mi energía'],blocks:BB_ENE,pide:['sisino'],monitor:[['b_energia','','🔋 mi energía']],
  goal:'💎 Recoge 10 gemas (la mina del centro saca más) sin apagarte. La torreta dispara todo el tiempo.',
  explain:'Cada orbe de la torreta quita 34 de energía. Si solo vas por las gemas, te apagas. Decide: <b>si</b> tu energía es baja, ve a curarte; <b>si no</b>, sigue con las gemas.',hint:'«si mi energía &lt; 50 entonces ir hacia mi base, si no ir hacia gema».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('b_ir',{t:'base'})],BX.lt(BX.ene(),50),[B('b_ir',{t:'gema'})])]))]],map:BM_TORRE},
 {world:'br_ene',ejercicio:3,id:'bx_e3',title:'Cazador que se cuida',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'hunter',foeHp:40,sinReaparecer:true,chips:['si … si no','retirada'],blocks:BB_ENE,pide:['sisino'],monitor:[['b_energia','','🔋 mi energía']],
  goal:'💪 Derrota a los 2 cazadores sin apagarte.',
  explain:'Los cazadores te persiguen. Un buen robot sabe <b>retirarse</b>: si su energía baja, va a la base, se cura y vuelve.',hint:'«si mi energía &lt; 45 entonces ir hacia mi base, si no (tu programa de distancia segura)».',
  sol:[[S(B('inicio'),B('siempre',{},[BX_CUIDA()]))]],map:BM_DOS},
 {world:'br_ene',ejercicio:4,id:'bx_e4',title:'Contra los listos',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'smart',foeHp:40,sinReaparecer:true,chips:['decisiones','esquivar'],blocks:BB_ENE,monitor:[['b_energia','','🔋 mi energía']],
  goal:'🤖 Derrota a 2 robots inteligentes sin apagarte. Ellos también se retiran y esquivan.',
  explain:'Junta todo: retirarte con poca energía, distancia segura y esquivar con «¿orbe enemigo cerca?» + «alejarse de enemigo».',hint:'Primero: «si ¿orbe enemigo cerca? entonces alejarse de enemigo». Después tu cazador que se cuida.',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('b_alejar',{t:'enemigo'}),...BX.tiro()],B('b_peligro'),[BX_CUIDA()])]))]],map:BM_DOS},
 /* 3 · Mensajes entre robots (2 jugadores: el Jugador 2 no tiene «al hacer clic en ▶») */
 {world:'br_msg',ejercicio:1,id:'bx_m1',title:'¡Arranca!',mode:'gems',goal2:{k:'gems',n:4},players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],sinInicioJ:[1],chips:['enviar mensaje','al recibir'],blocks:BB_MSG,pide:['msg_send'],
  goal:'📨 Las gemas están del lado del Jugador 2, pero su robot no tiene «al hacer clic en ▶». El Jugador 1 le avisa con un mensaje.',
  explain:'Un mensaje <b>arranca</b> el programa de otro robot. El Jugador 1 lo <b>envía</b> y el Jugador 2 hace lo que está debajo de «<b>al recibir</b>» ese mismo nombre.',hint:'Jugador 1: «al hacer clic en ▶» → «enviar mensaje vamos». Jugador 2: «al recibir vamos» → «por siempre: ir hacia gema».',
  sol:[[S(B('inicio'),B('msg_send',{m:'vamos'}))],[S(B('msg_hat',{m:'vamos'}),B('siempre',{},[B('b_ir',{t:'gema'})]))]],map:BM_ARRANCA},
 {world:'br_msg',ejercicio:2,id:'bx_m2',title:'Relevo',mode:'gems',goal2:{k:'gems',n:6},players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],sinInicioJ:[1],chips:['mensaje con condición','relevo'],blocks:BB_MSG,pide:['msg_send'],
  goal:'🏃 Como en una carrera de relevos: el Jugador 1 recoge sus 3 gemas y recién entonces le pasa el turno al Jugador 2.',
  explain:'El mensaje se envía <b>cuando pasa algo</b>: aquí, cuando ya hay 3 gemas. «gemas» es un sensor que cuenta las que recogió tu equipo.',hint:'Jugador 1: «por siempre: si gemas &lt; 3 entonces ir hacia gema, si no enviar mensaje listo». Jugador 2: «al recibir listo» → «por siempre: ir hacia gema».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('b_ir',{t:'gema'})],BX.lt(B('b_gemas'),3),[B('msg_send',{m:'listo'})])]))],[S(B('msg_hat',{m:'listo'}),B('siempre',{},[B('b_ir',{t:'gema'})]))]],map:BM_RELEVO},
 {world:'br_msg',ejercicio:3,id:'bx_m3',title:'Distrae y ataca',mode:'ko',goal2:{k:'ko',n:1},players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],sinInicioJ:[1],chips:['roles','mensajes'],blocks:BB_MSG,pide:['msg_send'],
  goal:'🛡️ El Guardián para con su escudo los orbes que llegan por delante. El Jugador 1 lo distrae y avisa; el Jugador 2 lo ataca por la espalda.',
  explain:'Cada robot tiene un <b>rol</b>. El Guardián mira al robot más cercano: cuando el Jugador 1 está cerca, envía «atacar», y el Jugador 2 va a la <b>🔙 espalda del enemigo</b>.',hint:'Jugador 1: «si distancia &lt; 5 entonces enviar atacar + apuntar + lanzar, si no ir hacia enemigo». Jugador 2: «al recibir atacar» → «repetir 30: ir hacia espalda, apuntar, lanzar».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('msg_send',{m:'atacar'}),...BX.tiro()],BX.lt(BX.dist(),5),[B('b_ir',{t:'enemigo'})])]))],[S(B('msg_hat',{m:'atacar'}),B('repetir',{n:30},[B('b_ir',{t:'espalda'}),...BX.tiro()]))]],map:GUARDIA},
 {world:'br_msg',ejercicio:4,id:'bx_m4',title:'Pide ayuda',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'hunter',foeHp:40,players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],sinInicioJ:[1],sinReaparecer:true,chips:['mensajes','equipo'],blocks:BB_MSG,pide:['msg_send'],
  goal:'🆘 Dos cazadores. El Jugador 2 espera en la base hasta que el Jugador 1 pida ayuda. Ninguno se puede apagar.',
  explain:'Solo, el Jugador 1 no puede con los dos cazadores. Cuando lo necesite, <b>envía «ayuda»</b> y el Jugador 2 entra a pelear y ya no para.',hint:'Jugador 1: «por siempre: si distancia &lt; 8 entonces enviar ayuda» + tu cazador que se cuida. Jugador 2: «al recibir ayuda» → «por siempre: tu cazador que se cuida».',
  sol:[[S(B('inicio'),B('siempre',{},[B('si',{},[B('msg_send',{m:'ayuda'})],BX.lt(BX.dist(),8)),BX_CUIDA()]))],[S(B('msg_hat',{m:'ayuda'}),B('siempre',{},[BX_CUIDA()]))]],map:BM_DOS},
 /* 4 · Estados con una variable */
 {world:'br_est',ejercicio:1,id:'bx_s1',title:'Cambia de modo',mode:'modo',goal2:{k:'modo',n:3,val:'listo'},vars:['modo'],chips:['variable «modo»','fijar'],blocks:BB_EST,pide:['v_set'],
  goal:'📦 Recoge 3 gemas y, cuando las tengas, cambia el modo de tu robot a «listo». El modo se ve debajo del robot.',
  explain:'Una variable guarda en qué <b>estado</b> está el robot. Empieza en «buscar»; cuando ya tiene 3 gemas, pasa a «listo» y se queda quieto.',hint:'«fijar modo a buscar». «por siempre: si modo = buscar entonces (ir hacia gema y si gemas &gt; 2 entonces fijar modo a listo)».',
  sol:[[S(B('inicio'),B('v_set',{v:'modo',n:'buscar'}),B('siempre',{},[B('si',{},[B('b_ir',{t:'gema'}),B('si',{},[B('v_set',{v:'modo',n:'listo'})],BX.gt(B('b_gemas'),2))],BX_MODO('buscar'))]))]],map:BM_GEMAS},
 {world:'br_est',ejercicio:2,id:'bx_s2',title:'Patrulla y ataque',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'patrol',vars:['modo'],sinReaparecer:true,chips:['estados','dos modos'],blocks:BB_EST,
  goal:'👀 Tu robot patrulla al centro hasta ver un enemigo; entonces pasa a modo «ataque». Derrota a las 2 patrullas.',
  explain:'Dos estados: en «patrulla» va al centro y mira; en «ataque» pelea. Solo cambia de estado cuando pasa algo (<b>ve</b> al enemigo).',hint:'«fijar modo a patrulla». Un «si» por estado: «si modo = patrulla → ir al centro; si ¿enemigo a la vista? fijar modo a ataque». «si modo = ataque → distancia segura».',
  sol:[[S(B('inicio'),B('v_set',{v:'modo',n:'patrulla'}),B('siempre',{},[B('si',{},[B('b_ir',{t:'centro'}),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],B('b_vista',{t:'enemigo'}))],BX_MODO('patrulla')),B('si',{},[BX_KITE()],BX_MODO('ataque'))]))]],map:BM_DOS},
 {world:'br_est',ejercicio:3,id:'bx_s3',title:'Huye y vuelve',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'hunter',foeHp:40,vars:['modo'],sinReaparecer:true,chips:['máquina de estados','tres modos'],blocks:BB_EST,
  goal:'🔁 Tres modos: patrulla, ataque y huida. Derrota a los 2 cazadores sin apagarte.',
  explain:'En «huida» el robot va a curarse y <b>no vuelve</b> a atacar hasta tener más de 90 de energía. Eso es lo que lo diferencia de un simple «si»: el estado se <b>recuerda</b>.',hint:'Como el anterior, más: en ataque, «si mi energía &lt; 45 → fijar modo a huida». En huida: «ir a la base; si mi energía &gt; 90 → fijar modo a ataque».',
  sol:[[S(...BX_ESTADOS)]],map:BM_DOS},
 {world:'br_est',ejercicio:4,id:'bx_s4',title:'Tres contra uno',mode:'ko',goal2:{k:'ko',n:3},nFoes:3,foeTier:'hunter',foeHp:25,vars:['modo'],sinReaparecer:true,chips:['máquina de estados','estrategia'],blocks:BB_EST,
  goal:'🔥 Tres cazadores contra tu robot. Usa tu máquina de estados para ganarles sin apagarte.',
  explain:'Ajusta tu máquina: ¿con cuánta energía conviene huir? ¿Cuándo volver? Cambia los números y prueba.',hint:'La máquina de 3 estados del ejercicio anterior. Si se apaga, huye antes (por ejemplo con menos de 55).',
  sol:[[S(...BX_ESTADOS)]],map:BM_TRES},
 /* 5 · Bloques propios (control pequeño: cada «al …» lleva un solo bloque) */
 {world:'br_fun',ejercicio:1,id:'bx_f1',title:'Mi primer bloque',mode:'gems',goal2:{k:'gems',n:4},teclaCorta:true,chips:['definir','bloque propio'],blocks:BB_FUN,pide:['f_def'],
  goal:'🧩 Control pequeño: «al hacer clic en ▶» solo puede llevar UN bloque. Crea tu bloque «recolectar» y úsalo ahí.',
  explain:'«definir recolectar» guarda una receta con todos los bloques que quieras. Después, el bloque «recolectar» la hace completa.',hint:'«definir recolectar» → «por siempre: ir hacia gema». Y «al hacer clic en ▶» → «recolectar».',
  sol:[[S(B('inicio'),B('f_call',{name:'recolectar'})),S(B('f_def',{name:'recolectar'}),B('siempre',{},[B('b_ir',{t:'gema'})]))]],map:BM_GEMAS},
 {world:'br_fun',ejercicio:2,id:'bx_f2',title:'Atacar y huir',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'hunter',foeHp:40,sinReaparecer:true,teclaCorta:true,chips:['bloques propios','estrategia ordenada'],blocks:BB_FUN,pide:['f_def'],
  goal:'📚 Ordena tu estrategia en bloques: «atacar», «huir» y «estrategia». Derrota a 2 cazadores.',
  explain:'Con bloques propios, el programa principal se lee como un cuento: «si mi energía es baja, <b>huir</b>; si no, <b>atacar</b>».',hint:'«definir atacar» (distancia segura), «definir huir» (ir a la base), «definir estrategia» (por siempre: si energía &lt; 45 huir, si no atacar). «al hacer clic en ▶» → «estrategia».',
  sol:[[S(B('inicio'),B('f_call',{name:'estrategia'})),S(B('f_def',{name:'estrategia'}),B('siempre',{},[B('sisino',{},[B('f_call',{name:'huir'})],BX.lt(BX.ene(),45),[B('f_call',{name:'atacar'})])])),S(B('f_def',{name:'atacar'}),BX_KITE()),S(B('f_def',{name:'huir'}),B('b_ir',{t:'base'}))]],map:BM_DOS},
 {world:'br_fun',ejercicio:3,id:'bx_f3',title:'El súper',mode:'ko',goal2:{k:'ko',n:3},nFoes:3,foeTier:'hunter',foeHp:25,sinReaparecer:true,teclaCorta:true,chips:['bloques propios','súper'],blocks:BB_FUN,pide:['f_def'],
  goal:'⭐ Tres cazadores. Cada 3 golpes tu robot carga un súper: úsalo en tu bloque «atacar».',
  explain:'Mejora un solo bloque y mejora todo el programa: agrega el súper dentro de «atacar» y la estrategia queda igual.',hint:'En «definir atacar», antes de lo demás: «si ¿súper lista? y distancia &lt; 4 entonces usar súper».',
  sol:[[S(B('inicio'),B('f_call',{name:'estrategia'})),S(B('f_def',{name:'estrategia'}),B('siempre',{},[B('sisino',{},[B('f_call',{name:'huir'})],BX.lt(BX.ene(),45),[B('f_call',{name:'atacar'})])])),S(B('f_def',{name:'atacar'}),B('si',{},[B('b_super')],B('op_and',{},null,null,null,{a:B('b_superok'),b:BX.lt(BX.dist(),4)})),BX_KITE()),S(B('f_def',{name:'huir'}),B('b_ir',{t:'base'}))]],map:BM_TRES},
 {world:'br_fun',ejercicio:4,id:'bx_f4',title:'La gran final',mode:'ko',goal2:{k:'ko',n:2},nFoes:2,foeTier:'smart',foeHp:40,sinReaparecer:true,teclaCorta:true,chips:['bloques propios','todo junto'],blocks:BB_FUN,pide:['f_def'],
  goal:'🏆 Dos robots inteligentes. Usa tus bloques «estrategia», «atacar», «huir» y agrega «esquivar».',
  explain:'Un bloque nuevo, «esquivar», se mete en la estrategia sin tocar los otros: «si ¿orbe enemigo cerca? entonces esquivar».',hint:'«definir esquivar» → «alejarse de enemigo + apuntar + lanzar». En la estrategia: «si ¿orbe enemigo cerca? entonces esquivar, si no (lo de antes)».',
  sol:[[S(B('inicio'),B('f_call',{name:'estrategia'})),S(B('f_def',{name:'estrategia'}),B('siempre',{},[B('sisino',{},[B('f_call',{name:'esquivar'})],B('b_peligro'),[B('sisino',{},[B('f_call',{name:'huir'})],BX.lt(BX.ene(),45),[B('f_call',{name:'atacar'})])])])),S(B('f_def',{name:'esquivar'}),B('b_alejar',{t:'enemigo'}),...BX.tiro()),S(B('f_def',{name:'atacar'}),BX_KITE()),S(B('f_def',{name:'huir'}),B('b_ir',{t:'base'}))]],map:BM_DOS},
];
for(const l of BAPR){ Object.assign(l,{aprende:true,propio:true,noKeys:true,zone:'nivel',newBlocks:[],players:l.players||1}); l.dif=BX_DIF[l.ejercicio]; l.blocks=[...new Set(l.blocks)]; }

/* --- abrir, ganar y volver a la lección (también los de Cocina Bot, KAPR en 48-aprende-cocina.js) --- */
const BX_JUEGOS={brawl:()=>BAPR,cocina:()=>KAPR};
const BX_EST={lec:null,juego:'brawl'};
function bxAbrir(id){
  const j=Object.keys(BX_JUEGOS).find(k=>BX_JUEGOS[k]().some(l=>l.id===id)); if(!j) return;
  const lv=BX_JUEGOS[j]().find(l=>l.id===id);
  if(typeof aprPara==='function') aprPara();
  GAME=j; BX_EST.juego=j; BX_EST.lec=lv.world; openLevel(lv,-2);
  $('lvBack').textContent='← Lección'; $('zoneTip').textContent='Arma aquí tu programa y pulsa ▶ Jugar';
}
function bxVolver(pag){
  stopGame(); $('lvBack').textContent='← Misiones'; GAME=BX_EST.juego;
  abrirAprende(BX_EST.lec); if(pag) aprIrA(pag);
}
function bxFin(title){
  playing=false; updatePlayBtn(); setGlow(new Set());
  const ya=!!store.done[level.id]; store.done[level.id]=true; save();
  if(typeof alGanar==='function') alGanar(level);
  const L=BX_JUEGOS[BX_EST.juego]().filter(l=>l.world===level.world), sig=L[L.indexOf(level)+1];
  modal(`<div class="gana">${SELLO_GANA}<h3>${title}</h3><p class="gana-sub">Usaste</p><div class="aprendiste">${level.chips.map(c=>`<span class="chip">${c}</span>`).join('')}</div>${ya?'<p class="gana-cuenta">Este ejercicio ya lo tenían.</p>':'<p class="gana-cuenta">✓ Cuenta para la nota de la lección.</p>'}</div>`,
    [['📘 Volver a la lección','pill',()=>{closeModal();bxVolver('ejercicios');}], sig?['Siguiente ejercicio →','big',()=>{closeModal();bxAbrir(sig.id);}]:['📝 Ir al test','big',()=>{closeModal();bxVolver('test');}]]);
}
(function(){
  const fin=finishLevel; finishLevel=function(t){ if(BX_JUEGOS[GAME]&&level&&level.aprende) return bxFin(t); return fin(t); };
  const atras=$('lvBack').onclick; $('lvBack').onclick=()=>{ if(BX_JUEGOS[GAME]&&level&&level.aprende) return bxVolver('ejercicios'); atras(); };
})();

/* =========================================================
   LAS 5 LECCIONES DE 10.º (mismo formato que LECCIONES en 43-aprende.js)
   ========================================================= */
const BXL={
  ir:t=>B('b_ir',{t}), tiro:()=>[B('b_apuntar',{t:'enemigo'}),B('b_lanzar')],
};
const LECCIONES_BR=[
{id:'br_dist',juego:'brawl',corto:'Distancia',icono:'📏',cab:'Brawl Bots · Lección 1',titulo:'Sensores con números y comparar',pregunta:'¿Cómo sabe mi robot si el enemigo está cerca?',
 antes:"En Code Island programaste teclas, bucles y «si». Ahora el robot pelea <b>solo</b>: tiene que medir y decidir sin que nadie apriete teclas.",luego:"En la lección 2 el robot va a mirar su <b>energía</b> para decidir cuándo pelear y cuándo curarse.",
 entiende:[
  {h:"1. Un sensor da un número",html:"«<b>distancia a enemigo</b>» es un sensor: da un <b>número</b> (en casillas) que cambia todo el tiempo. Primero <b>míralo</b> en el monitor; después úsalo en tus bloques.",vida:["El velocímetro del bus dice a cuántos km/h va.", "El sensor de reversa del carro pita más rápido cuando estás más cerca de la pared.", "La balanza dice cuánto pesas: un número."],juego:["El monitor 📏 abajo de la arena muestra la distancia al enemigo más cercano.", "Si el muñeco está a 3 casillas, el sensor da 3."],blq:[[B('inicio'),B('siempre',{},[B('b_ir',{t:'enemigo'})])]]},
  {h:"2. Comparar da SÍ o NO",html:"«distancia &lt; 5» pregunta: ¿el número es <b>menor</b> que 5? La respuesta es <b>sí</b> o <b>no</b>, y eso es lo que usa el «si».",vida:["¿Tengo <b>más de</b> 18 años? Sí o no.", "¿La temperatura es <b>menor que</b> 10 °C? Entonces me pongo chompa.", "¿El bus llega en <b>menos de</b> 5 minutos? Entonces espero."],juego:["Si la distancia es 3, «distancia &lt; 5» es SÍ: apunta y lanza.", "Si es 9, es NO: el orbe no llega; acércate."],blq:[[B('inicio'),B('siempre',{},[B('sisino',{},BXL.tiro(),BX.lt(BX.dist(),5),[BXL.ir('enemigo')])])]]},
  {h:"3. Tres casos con dos comparaciones",html:"Un «si … si no» decide entre <b>dos</b> casos. Para <b>tres</b> (muy cerca, a tiro, lejos) pones otro «si … si no» dentro del «si no».",vida:["Nota: menos de 7 = «a recuperar»; si no, menos de 9 = «bien»; si no = «excelente».", "Semáforo: rojo, amarillo o verde."],juego:["Menos de 4: aléjate disparando. Menos de 7: dispara. Si no: acércate.", "Así el robot pelea «a distancia segura»: lejos de los orbes del enemigo, pero con los suyos llegando."],blq:[[B('inicio'),B('siempre',{},[BX_KITE()])]]}
 ],
 sim:{titulo:'¿Disparo o me acerco?',ayuda:'Mueve al enemigo con las flechas y elige el número de la comparación. Mira qué decide el robot y si su orbe llega (los orbes llegan hasta 8 casillas).',crear:simBrDist},
 fichaSim:'<p>Completa: el enemigo está a 6 casillas. «distancia &lt; 5» es ____ , así que el robot ____________ .</p>',
 ejercicios:[
  {t:'opc',q:'¿Qué da el sensor «distancia a enemigo»?',ops:['Un número: cuántas casillas hay hasta el enemigo','Sí o no','El nombre del enemigo'],ok:0,porque:'Es un reportero: da un número que cambia mientras se mueven.'},
  {t:'opc',q:'La distancia es 7. ¿Cuánto vale «distancia &lt; 5»?',ops:['NO, porque 7 no es menor que 5','SÍ','7'],ok:0,porque:'Una comparación responde sí o no.'},
  {t:'tabla',q:'Programa: «si distancia &lt; 4 → alejarse; si no, si distancia &lt; 7 → lanzar; si no → acercarse». ¿Qué hace en cada caso?',cols:['distancia'],filas:[['2'],['5'],['10']],salidas:['alejarse','lanzar','acercarse'],ok:[0,1,2],porque:'Se revisa de arriba hacia abajo: el primer «sí» gana.'},
  {t:'num',q:'Los orbes llegan hasta unas 8 casillas. ¿Cuál es el número más grande que tiene sentido en «distancia &lt; ( )» para lanzar?',ok:8,porque:'Más lejos de 8 el orbe se apaga antes de llegar.'},
  {t:'opc',q:'¿Por qué conviene mirar el monitor antes de programar?',ops:['Para saber qué números da el sensor y elegir bien la comparación','Porque así el robot va más rápido','No sirve para nada'],ok:0,porque:'Primero el número, después la decisión.'}
 ],
 practica:['br4','br5']},

{id:'br_ene',juego:'brawl',corto:'Energía',icono:'🔋',cab:'Brawl Bots · Lección 2',titulo:'Decidir con «si … si no»',pregunta:'¿Cuándo pelea mi robot y cuándo se cura?',
 antes:"Ya sabes leer un <b>sensor</b> y <b>compararlo</b>. Ahora el robot va a cuidarse leyendo su propia energía.",luego:"En la lección 3 vas a programar <b>dos robots</b> que se avisan con <b>mensajes</b>.",
 entiende:[
  {h:"1. «mi energía» va de 0 a 100",html:"Cada orbe que te pega te quita energía. Con 0, tu robot se <b>apaga</b>. En las casillas <b>+</b> de tu base se recarga.",vida:["La batería del celular: 100 % cargado, 0 % se apaga.", "Cuando tienes hambre comes; cuando estás lleno, sigues con lo tuyo."],juego:["Una torreta quita 34; un orbe de robot, 25.", "En los ejercicios de Aprende no hay reaparición: si te apagas, pierdes."]},
  {h:"2. «si … si no»: siempre hace una de las dos",html:"«<b>si</b> condición <b>entonces</b> A <b>si no</b> B»: si la condición es SÍ hace A; si es NO hace B. Nunca las dos, nunca ninguna.",vida:["<b>Si</b> llueve, llevo paraguas; <b>si no</b>, llevo gorra.", "<b>Si</b> tengo deberes, los hago; <b>si no</b>, salgo a jugar."],juego:["<b>Si</b> mi energía &lt; 50, ir a la base; <b>si no</b>, recoger gemas.", "Dentro de un «por siempre», la decisión se revisa todo el tiempo."],blq:[[B('inicio'),B('siempre',{},[B('sisino',{},[BXL.ir('base')],BX.lt(BX.ene(),50),[BXL.ir('gema')])])]]},
  {h:"3. Primero lo más urgente",html:"Si hay varias reglas, la <b>primera</b> que se cumple gana. Pon arriba lo más urgente: esquivar un orbe, después curarte, después atacar.",vida:["Si hay incendio, sales; si no, si suena el timbre, vas al recreo; si no, sigues en clase.", "En el hospital atienden primero al más grave."],juego:["«si ¿orbe enemigo cerca? → alejarse; si no, si energía &lt; 45 → base; si no → atacar».", "Si pones «atacar» primero, nunca llega a curarse."],blq:[[B('inicio'),B('siempre',{},[B('sisino',{},[B('b_alejar',{t:'enemigo'})],B('b_peligro'),[BX_CUIDA()])])]]}
 ],
 sim:{titulo:'La batería del robot',ayuda:'Elige el número de la regla «si mi energía &lt; ( )». Después recibe golpes o cúrate y mira qué decide el robot en cada momento.',crear:simBrEne},
 fichaSim:'<p>Regla: «si mi energía &lt; 50 → curarse; si no → atacar». Energía 80, recibe 2 orbes de 25: energía = ____ → el robot decide ____________ .</p>',
 ejercicios:[
  {t:'opc',q:'«si mi energía &lt; 40 entonces ir a la base si no atacar». La energía es 40. ¿Qué hace?',ops:['Ataca, porque 40 no es menor que 40','Va a la base','Nada'],ok:0,porque:'40 &lt; 40 es NO, así que hace la parte del «si no».'},
  {t:'num',q:'Tienes 100 de energía y te pegan 3 orbes de 25. ¿Cuánta energía te queda?',ok:25,porque:'100 − 3 × 25 = 25.'},
  {t:'opc',q:'¿Cuántas de las dos partes de un «si … si no» se hacen cada vez?',ops:['Siempre una sola','Las dos','A veces ninguna'],ok:0,porque:'Si es SÍ hace la primera; si es NO, la segunda.'},
  {t:'orden',q:'Ordena las reglas de la más urgente a la menos urgente.',pasos:['si ¿orbe enemigo cerca? → alejarse','si mi energía &lt; 45 → ir a la base','si distancia &lt; 7 → lanzar','si no → acercarse'],porque:'Primero salvarse, después curarse, después atacar.'},
  {t:'opc',q:'El robot va a la base con 44 de energía, llega a 46 y vuelve a pelear, le pegan y regresa… ¿Qué pasa?',ops:['Va y viene sin curarse del todo: conviene esperar a tener más energía','Gana siempre','Se apaga enseguida'],ok:0,porque:'Eso se arregla con un estado que se recuerda (lección 4).'}
 ],
 practica:['br6']},

{id:'br_msg',juego:'brawl',corto:'Mensajes',icono:'📨',cab:'Brawl Bots · Lección 3',titulo:'Mensajes entre robots',pregunta:'¿Cómo se ponen de acuerdo dos robots?',
 antes:"Ya sabes hacer un robot que decide solo. Ahora son <b>dos</b>, cada uno con su programa, y tienen que trabajar en <b>equipo</b>.",luego:"En la lección 4 cada robot va a recordar en qué <b>modo</b> está con una variable.",
 entiende:[
  {h:"1. Enviar y recibir",html:"«<b>enviar mensaje</b> vamos» avisa a <b>todos</b> los robots del equipo. El que tiene «<b>al recibir</b> vamos» arranca lo que está debajo.",vida:["El árbitro pita y los jugadores empiezan.", "Escribes «ya salí» en el grupo y tu familia sabe que vas en camino."],juego:["Jugador 1: «al hacer clic en ▶ → enviar mensaje vamos». Jugador 2: «al recibir vamos → por siempre ir hacia gema».", "Si el Jugador 2 espera «listo» y el 1 envía «vamos», no pasa nada."],blq:[[B('inicio'),B('msg_send',{m:'vamos'})],[B('msg_hat',{m:'vamos'}),B('siempre',{},[BXL.ir('gema')])]]},
  {h:"2. Avisar cuando pasa algo",html:"Lo útil es enviar el mensaje <b>en el momento justo</b>: cuando ya tienes 3 gemas, cuando el enemigo está cerca o cuando necesitas ayuda.",vida:["En la carrera de relevos, pasas el testigo cuando llegas, no antes.", "Llamas a tu mamá cuando ya saliste del colegio."],juego:["«si gemas &lt; 3 → ir hacia gema; si no → enviar listo».", "«si distancia &lt; 8 → enviar ayuda»."]},
  {h:"3. Roles: cada uno lo suyo",html:"En un equipo cada robot tiene un <b>rol</b>. Uno distrae y avisa; el otro ataca por la <b>espalda</b>. Juntos logran lo que uno solo no puede.",vida:["En fútbol: el arquero, los defensas y los delanteros.", "En la cocina: uno pica, otro cocina, otro lava."],juego:["Contra el Guardián con escudo, el Jugador 1 lo distrae y el Jugador 2 va a «🔙 espalda del enemigo».", "El Jugador 2 espera en la base hasta que el 1 le pide ayuda."],blq:[[B('msg_hat',{m:'atacar'}),B('repetir',{n:30},[BXL.ir('espalda'),...BXL.tiro()])]]}
 ],
 sim:{titulo:'Radio entre robots',ayuda:'Elige qué mensaje envía el Jugador 1 y cuál espera el Jugador 2. Pulsa «enviar» y mira si el Jugador 2 arranca.',crear:simBrMsg},
 fichaSim:'<p>Jugador 1 envía «ayuda». Jugador 2 tiene «al recibir atacar». ¿Arranca el Jugador 2? ____ ¿Por qué? __________________________</p>',
 ejercicios:[
  {t:'opc',q:'El Jugador 1 envía «listo». El Jugador 2 tiene «al recibir vamos». ¿Qué pasa?',ops:['Nada: los nombres tienen que ser iguales','El Jugador 2 arranca','Se apagan los dos'],ok:0,porque:'Solo arranca quien espera ese mismo nombre.'},
  {t:'opc',q:'¿Quién recibe un mensaje?',ops:['Todos los robots del equipo que tengan «al recibir» con ese nombre','Solo el enemigo','Nadie'],ok:0,porque:'El mensaje es para todos los que lo esperan.'},
  {t:'orden',q:'Carrera de relevos: ordena lo que pasa.',pasos:['Jugador 1 recoge sus gemas','Jugador 1 envía «listo»','Jugador 2 recibe «listo»','Jugador 2 recoge sus gemas'],porque:'El mensaje une el final de uno con el inicio del otro.'},
  {t:'opc',q:'El Guardián para los orbes que le llegan por delante. ¿Qué estrategia sirve?',ops:['Uno lo distrae de frente y el otro lo ataca por la espalda','Los dos le disparan de frente','Esperar en la base'],ok:0,porque:'Roles distintos que se coordinan con un mensaje.'},
  {t:'opc',q:'¿Por qué el Jugador 2 de «¡Arranca!» no tiene «al hacer clic en ▶»?',ops:['Para que solo arranque con el mensaje del Jugador 1','Por un error','Para que vaya más rápido'],ok:0,porque:'El mensaje es lo único que lo puede arrancar.'}
 ],
 practica:['br7','bp1','bp2']},

{id:'br_est',juego:'brawl',corto:'Estados',icono:'🔁',cab:'Brawl Bots · Lección 4',titulo:'Estados con una variable',pregunta:'¿Cómo recuerda mi robot lo que está haciendo?',
 antes:"Ya sabes decidir con «si» y avisar con mensajes. Pero un «si» solo mira lo que pasa <b>ahora</b>; no recuerda lo de antes.",luego:"En la lección 5 vas a ordenar tu estrategia en <b>bloques propios</b>.",
 entiende:[
  {h:"1. Una variable guarda el modo",html:"La variable «<b>modo</b>» guarda en qué <b>estado</b> está el robot: «patrulla», «ataque» o «huida». Se ve debajo del robot mientras juega.",vida:["El celular está en modo «normal», «silencio» o «avión».", "La lavadora está en «lavar», «enjuagar» o «centrifugar»."],juego:["«fijar modo a patrulla» al empezar.", "«modo = ataque» es SÍ o NO, como cualquier comparación."],blq:[[B('inicio'),B('v_set',{v:'modo',n:'patrulla'})]]},
  {h:"2. Un «si» por estado",html:"En el «por siempre» pones un «si» por cada estado: <b>qué hace</b> en ese modo y <b>cuándo cambia</b> a otro.",vida:["En «lavar», gira con agua; cuando pasa el tiempo, cambia a «enjuagar».", "Semáforo: en verde deja pasar; cuando pasa el tiempo, cambia a amarillo."],juego:["Patrulla: ir al centro; si ve un enemigo → fijar modo a ataque.", "Ataque: pelear; si mi energía &lt; 45 → fijar modo a huida."],blq:[[B('si',{},[BXL.ir('centro'),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],B('b_vista',{t:'enemigo'}))],BX_MODO('patrulla'))]]},
  {h:"3. El estado se recuerda",html:"En «huida» el robot va a curarse y <b>no vuelve</b> hasta tener más de 90. Con un «si» simple volvería a pelear con 46. La variable <b>recuerda</b> que todavía está huyendo.",vida:["Si vas a la tienda por pan, no regresas a la mitad del camino: recuerdas a qué ibas.", "El termostato prende la calefacción con 18 °C y no la apaga hasta 22 °C."],juego:["Huida: ir a la base; si mi energía &gt; 90 → fijar modo a ataque.", "Así llega a pelear con la energía llena."],blq:[[B('si',{},[BXL.ir('base'),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],BX.gt(BX.ene(),90))],BX_MODO('huida'))]]}
 ],
 sim:{titulo:'La máquina de estados',ayuda:'Haz que pasen cosas con los botones y mira cómo cambia el modo. Compara con el robot «sin memoria», que solo mira la energía de ahora.',crear:simBrEst},
 fichaSim:'<p>Dibuja los 3 estados (patrulla, ataque, huida) con flechas y escribe sobre cada flecha <b>cuándo</b> cambia.</p>',
 ejercicios:[
  {t:'opc',q:'¿Para qué sirve la variable «modo»?',ops:['Para recordar en qué estado está el robot','Para contar gemas','Para mover más rápido'],ok:0,porque:'Guarda el estado aunque la situación cambie.'},
  {t:'tabla',q:'Máquina: patrulla → (ve enemigo) → ataque → (energía &lt; 45) → huida → (energía &gt; 90) → ataque. ¿En qué modo queda?',cols:['modo antes','lo que pasa'],filas:[['patrulla','ve un enemigo'],['ataque','energía baja a 40'],['huida','energía sube a 60']],salidas:['patrulla','ataque','huida'],ok:[1,2,2],porque:'En huida, con 60 todavía no llega a 90: sigue en huida.'},
  {t:'opc',q:'Robot A: «si energía &lt; 45 → base, si no → atacar». Robot B: máquina con huida hasta 90. ¿Quién vuelve a pelear con más energía?',ops:['El B, porque recuerda que está huyendo','El A','Los dos igual'],ok:0,porque:'El A vuelve apenas pasa de 45.'},
  {t:'orden',q:'Ordena el programa.',pasos:['al hacer clic en ▶','fijar modo a patrulla','por siempre','si modo = patrulla → ir al centro …'],porque:'Primero el valor inicial, después el bucle que revisa el modo.'},
  {t:'num',q:'Una máquina tiene los modos patrulla, ataque y huida. ¿Cuántos «si modo = …» necesitas dentro del «por siempre»?',ok:3,porque:'Uno por estado.'}
 ],
 practica:['bp3','bp4']},

{id:'br_fun',juego:'brawl',corto:'Bloques propios',icono:'🧩',cab:'Brawl Bots · Lección 5',titulo:'Bloques propios: ordenar la estrategia',pregunta:'¿Cómo hago que mi programa grande se lea fácil?',
 antes:"Tu robot ya mide, decide, avisa y recuerda su modo. El programa se volvió <b>largo</b>: es hora de ordenarlo.",luego:"¡Ya tienes todo para el <b>duelo</b>! Exporta tu código de duelo y reta a otro grupo.",
 entiende:[
  {h:"1. Definir un bloque",html:"«<b>definir</b> atacar» guarda una receta con los bloques que quieras. Después, el bloque «<b>atacar</b>» la hace completa, donde lo pongas.",vida:["Una receta de cocina: escribes «hacer arroz» y ya sabes todos los pasos.", "«Arreglar el cuarto» = tender la cama + guardar la ropa + barrer."],juego:["«definir huir» → «ir hacia mi base».", "En el «control pequeño» cada «al …» lleva un solo bloque: tu bloque propio."],blq:[[B('f_def',{name:'huir'}),BXL.ir('base')]]},
  {h:"2. El programa principal se lee como un cuento",html:"Con bloques propios, el programa dice <b>qué</b> hace el robot, no <b>cómo</b>: «si mi energía es baja, huir; si no, atacar».",vida:["El horario del colegio dice «Matemática» y no todo lo que van a ver.", "Un índice de libro: capítulos con nombre."],juego:["«definir estrategia» → por siempre: si energía &lt; 45 huir, si no atacar.", "«al hacer clic en ▶» → «estrategia»."],blq:[[B('f_def',{name:'estrategia'}),B('siempre',{},[B('sisino',{},[B('f_call',{name:'huir'})],BX.lt(BX.ene(),45),[B('f_call',{name:'atacar'})])])]]},
  {h:"3. Mejoras un bloque y mejora todo",html:"Si agregas el súper dentro de «atacar», <b>todas</b> las partes que usan «atacar» mejoran. No tienes que cambiar el programa principal.",vida:["Si mejoras la receta del arroz, todos los almuerzos con arroz salen mejor.", "Si cambias la alarma del celular, sirve todos los días."],juego:["«definir atacar» → «si ¿súper lista? y distancia &lt; 4 → usar súper» + la distancia segura.", "Para esquivar, un bloque nuevo «esquivar» y una sola línea más en la estrategia."],blq:[[B('f_def',{name:'atacar'}),B('si',{},[B('b_super')],B('op_and',{},null,null,null,{a:B('b_superok'),b:BX.lt(BX.dist(),4)})),BX_KITE()]]}
 ],
 sim:{titulo:'Arma la estrategia',ayuda:'Pulsa una situación y mira qué bloque propio usa la estrategia y qué bloques hace por dentro. Después mejora «atacar» con el súper.',crear:simBrFun},
 fichaSim:'<p>Escribe tu estrategia con bloques propios: definir estrategia → por siempre: si ______________ entonces ________ si no ________ .</p>',
 ejercicios:[
  {t:'opc',q:'¿Qué hace el bloque «definir atacar»?',ops:['Guarda una receta llamada «atacar» que se usa con el bloque «atacar»','Ataca una vez','Borra el programa'],ok:0,porque:'Definir es crear la receta; el bloque la usa.'},
  {t:'opc',q:'Agregas el súper dentro de «definir atacar». ¿Qué tienes que cambiar en «estrategia»?',ops:['Nada: estrategia usa «atacar» y ya tiene el súper','Todo','Hay que copiar el súper en cada parte'],ok:0,porque:'Mejoras un bloque y mejora todo lo que lo usa.'},
  {t:'num',q:'Tu estrategia usa «atacar» en 3 lugares. Si no tuvieras bloques propios y «atacar» tiene 6 bloques, ¿cuántos bloques escribirías solo para atacar?',ok:18,porque:'3 × 6 = 18. Con un bloque propio son 6 + 3.'},
  {t:'opc',q:'¿Cuál programa principal se lee mejor?',ops:['si energía &lt; 45 → huir, si no → atacar','20 bloques seguidos sin nombre','Un solo «mover»'],ok:0,porque:'Los nombres dicen qué hace cada parte.'},
  {t:'orden',q:'Ordena las reglas de la estrategia de «La gran final».',pasos:['si ¿orbe enemigo cerca? → esquivar','si no, si energía &lt; 45 → huir','si no → atacar'],porque:'Primero lo urgente, después curarse, después pelear.'}
 ],
 practica:['br8','bp5']}
];

/* --- simuladores «Pruébalo» --- */
function simBrDist(el){
  const st={r:1,e:7,u:5};
  el.innerHTML=`<div class="bx-pista">${'<i></i>'.repeat(12)}<span class="bx-yo" style="--x:1">🤖</span><span class="bx-ene">🔴</span><span class="bx-orbe"></span></div>
    <div class="apr-teclas"><button class="ghost" data-m="-1">← enemigo</button><button class="ghost" data-m="1">enemigo →</button>
      <label class="bx-regla">si <b>distancia &lt;</b> <input type="number" min="1" max="11" value="5" id="bxU"> → apuntar y lanzar · si no → acercarse</label>
      <button class="rm-b" id="bxGo">▶ Decidir</button></div>
    <div class="apr-vars"><div class="apr-var"><small>📏 sensor</small><b>distancia</b><span id="bxD"></span></div><div class="apr-var bx-cmp"><small>comparación</small><b id="bxC"></b><span id="bxS"></span></div></div>
    <div class="apr-res"></div>`;
  const ene=el.querySelector('.bx-ene'), orbe=el.querySelector('.bx-orbe'), res=el.querySelector('.apr-res'), inp=el.querySelector('#bxU');
  const pinta=()=>{ st.u=Math.max(1,Math.min(11,parseInt(inp.value)||5)); const d=st.e-st.r, si=d<st.u; ene.style.setProperty('--x',st.e);
    el.querySelector('#bxD').textContent=d; el.querySelector('#bxC').innerHTML=`${d} &lt; ${st.u}`; el.querySelector('#bxS').textContent=si?'SÍ':'NO'; };
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{ aprPara(); st.e=Math.max(st.r+1,Math.min(11,st.e+(+b.dataset.m))); orbe.className='bx-orbe'; aprMsg(res,''); pinta(); });
  inp.oninput=pinta;
  el.querySelector('#bxGo').onclick=()=>{ pinta(); const d=st.e-st.r;
    if(d<st.u){ orbe.style.setProperty('--x',st.r); orbe.style.setProperty('--h',Math.min(d,8)); orbe.className='bx-orbe va';
      if(d<=8) aprMsg(res,`✓ ${d} &lt; ${st.u} es SÍ → lanza, y el orbe llega (está a ${d} casillas).`,true);
      else aprMsg(res,`✗ ${d} &lt; ${st.u} es SÍ → lanza… pero el orbe solo llega a 8 casillas. Baja el número de la comparación.`,false); }
    else aprMsg(res,`${d} &lt; ${st.u} es NO → se acerca una casilla. Pulsa ▶ otra vez.`), aprTras(()=>{ if(st.e-st.r>1){ st.r++; el.querySelector('.bx-yo').style.setProperty('--x',st.r); pinta(); } },300); };
  pinta();
}
function simBrEne(el){
  const st={e:100,u:50,off:false};
  el.innerHTML=`<div class="bx-bat"><div class="bx-bat-v"></div><b></b></div>
    <div class="apr-teclas"><label class="bx-regla">si <b>mi energía &lt;</b> <input type="number" min="5" max="100" value="50" id="bxU"> → ir a la base · si no → recoger gemas</label></div>
    <div class="apr-teclas"><button class="rm-b" data-d="-25">💥 orbe del enemigo (−25)</button><button class="rm-b" data-d="-34">🗼 torreta (−34)</button><button class="ghost" data-d="20">➕ un rato en la base (+20)</button><button class="ghost" data-d="0">↺ empezar de nuevo</button></div>
    <div class="bx-decide"></div><div class="apr-res"></div>`;
  const v=el.querySelector('.bx-bat-v'), t=el.querySelector('.bx-bat b'), dec=el.querySelector('.bx-decide'), res=el.querySelector('.apr-res'), inp=el.querySelector('#bxU');
  const pinta=()=>{ st.u=Math.max(5,Math.min(100,parseInt(inp.value)||50)); v.style.width=st.e+'%'; v.classList.toggle('baja',st.e<st.u); t.textContent=`🔋 ${st.e}`;
    if(st.off){ dec.innerHTML='🔌 El robot se apagó.'; return; }
    const si=st.e<st.u; dec.innerHTML=`⟨${st.e} &lt; ${st.u}⟩ = <b>${si?'SÍ':'NO'}</b> → el robot ${si?'<b>va a la base</b> a curarse 🏠':'<b>sigue recogiendo gemas</b> 💎'}`; };
  el.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{ const d=+b.dataset.d; if(!d){ st.e=100; st.off=false; aprMsg(res,''); return pinta(); } if(st.off) return;
    if(d>0&&st.e>=st.u){ aprMsg(res,'El robot no está en la base: con su energía decidió seguir con las gemas.'); return pinta(); }
    st.e=Math.max(0,Math.min(100,st.e+d)); if(st.e===0){ st.off=true; aprMsg(res,'✗ Se apagó: con esa regla se fue tarde a curarse. Sube el número de la comparación.',false); } else aprMsg(res,''); pinta(); });
  inp.oninput=pinta; pinta();
}
function simBrMsg(el){
  const M=['vamos','listo','ayuda','atacar'], ops=M.map(m=>`<option>${m}</option>`).join('');
  el.innerHTML=`<div class="bx-radio"><div class="bx-j"><b>🟦 Jugador 1</b><div class="apr-fila">al hacer clic en ▶ → enviar mensaje <select id="bxE">${ops}</select></div><button class="rm-b" id="bxGo">📨 enviar</button></div>
    <div class="bx-onda"></div>
    <div class="bx-j"><b>🟦 Jugador 2</b><div class="apr-fila">al recibir <select id="bxR">${ops}</select> → por siempre: ir hacia 💎</div><div class="bx-j2">🤖 <span>esperando…</span></div></div></div>
    <div class="apr-res"></div>`;
  const res=el.querySelector('.apr-res'), j2=el.querySelector('.bx-j2'), onda=el.querySelector('.bx-onda');
  el.querySelector('#bxR').value='listo';
  el.querySelector('#bxGo').onclick=()=>{ aprPara(); const e=el.querySelector('#bxE').value, r=el.querySelector('#bxR').value; onda.textContent=`📨 «${e}»`; onda.className='bx-onda va'; j2.className='bx-j2'; j2.querySelector('span').textContent='esperando…';
    aprTras(()=>{ if(e===r){ j2.className='bx-j2 corre'; j2.querySelector('span').textContent='¡arrancó! va por las gemas 💎'; aprMsg(res,`✓ El Jugador 2 esperaba «${r}» y llegó «${e}»: los nombres coinciden.`,true); }
      else { j2.querySelector('span').textContent='… sigue quieto'; aprMsg(res,`✗ Llegó «${e}», pero el Jugador 2 espera «${r}». Los nombres tienen que ser iguales.`,false); } },700); };
}
function simBrEst(el){
  const st={m:'patrulla',e:100,a:'ataque'}, E=['patrulla','ataque','huida'];
  el.innerHTML=`<div class="bx-estados">${E.map(x=>`<div class="bx-est" data-e="${x}">${{patrulla:'👀',ataque:'⚔️',huida:'🏃'}[x]} ${x}</div>`).join('<span class="bx-fl">→</span>')}</div>
    <div class="apr-vars"><div class="apr-var"><small>variable</small><b>modo</b><span id="bxM"></span></div><div class="apr-var"><small>sensor</small><b>energía</b><span id="bxE"></span></div><div class="apr-var bx-sin"><small>robot sin memoria</small><b>«si energía &lt; 45»</b><span id="bxA"></span></div></div>
    <div class="apr-teclas"><button class="rm-b" data-a="ve">👀 ve un enemigo</button><button class="rm-b" data-a="golpe">💥 le pegan (−25)</button><button class="ghost" data-a="cura">➕ se cura (+20)</button><button class="ghost" data-a="reset">↺ empezar</button></div>
    <div class="apr-log" aria-live="polite"></div><div class="apr-res"></div>`;
  const log=el.querySelector('.apr-log'), res=el.querySelector('.apr-res');
  const anota=t=>{ const p=document.createElement('div'); p.innerHTML=t; log.prepend(p); while(log.children.length>5) log.lastChild.remove(); };
  const pinta=()=>{ el.querySelectorAll('.bx-est').forEach(b=>b.classList.toggle('activo',b.dataset.e===st.m)); el.querySelector('#bxM').textContent=st.m; el.querySelector('#bxE').textContent=st.e;
    st.a=st.e<45?'curarse':'pelear'; el.querySelector('#bxA').textContent=st.a; };
  const cambia=(m,por)=>{ if(m===st.m) return; anota(`<b>${st.m}</b> → <b>${m}</b> (${por})`); st.m=m; };
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a; aprMsg(res,'');
    if(a==='reset'){ st.m='patrulla'; st.e=100; log.innerHTML=''; }
    if(a==='ve'){ if(st.m==='patrulla') cambia('ataque','vio un enemigo'); else anota(`En «${st.m}» ver un enemigo no cambia el modo.`); }
    if(a==='golpe'){ st.e=Math.max(0,st.e-25); if(st.m==='ataque'&&st.e<45) cambia('huida','energía menor que 45'); }
    if(a==='cura'){ st.e=Math.min(100,st.e+20); if(st.m==='huida'&&st.e>90) cambia('ataque','energía mayor que 90');
      if(st.m==='huida'&&st.e>=45) aprMsg(res,`✓ Mira la diferencia: con ${st.e} el robot sin memoria ya volvería a pelear, pero la máquina sigue en «huida» hasta pasar de 90.`,true); }
    pinta(); });
  pinta();
}
function simBrFun(el){
  const st={sup:false};
  const DEF=()=>({esquivar:['alejarse de enemigo','apuntar a enemigo','lanzar orbe'],huir:['ir hacia 🏠 mi base'],atacar:[...(st.sup?['si ¿súper lista? y distancia &lt; 4 → usar súper']:[]),'si distancia &lt; 4 → alejarse y lanzar','si no, si distancia &lt; 7 → lanzar','si no → ir hacia enemigo']});
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila"><b>definir estrategia</b> → por siempre: si ¿orbe enemigo cerca? <b>esquivar</b> · si no, si mi energía &lt; 45 <b>huir</b> · si no <b>atacar</b></div></div>
    <div class="apr-teclas"><button class="rm-b" data-s="orbe">⚡ viene un orbe</button><button class="rm-b" data-s="baja">🔋 energía 30</button><button class="rm-b" data-s="normal">🙂 todo normal</button><button class="ghost" id="bxSup">⭐ mejorar «atacar» con el súper</button></div>
    <div class="bx-defs"></div><div class="apr-res"></div>`;
  const defs=el.querySelector('.bx-defs'), res=el.querySelector('.apr-res');
  const pinta=act=>{ const D=DEF(); defs.innerHTML=Object.keys(D).map(k=>`<div class="bx-def${k===act?' activo':''}"><b>definir ${k}</b><ul>${D[k].map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join(''); };
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{ const s=b.dataset.s, k={orbe:'esquivar',baja:'huir',normal:'atacar'}[s]; pinta(k); aprMsg(res,`La estrategia usa <b>${k}</b>, y ese bloque hace ${DEF()[k].length} cosa${DEF()[k].length>1?'s':''} por dentro.`); });
  el.querySelector('#bxSup').onclick=()=>{ st.sup=!st.sup; el.querySelector('#bxSup').textContent=st.sup?'↺ quitar el súper':'⭐ mejorar «atacar» con el súper'; pinta('atacar'); if(st.sup) aprMsg(res,'✓ Cambiaste solo «definir atacar». La estrategia quedó igual, pero ahora usa el súper.',true); else aprMsg(res,''); };
  pinta();
}
