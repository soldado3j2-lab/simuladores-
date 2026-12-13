"use strict";
/* =========================================================
   MINA BOT (9.º EGB · juego 1, con teclado)
   Mina vista desde arriba en cuadrícula. El robot minero pica,
   junta materiales, fabrica y construye. 1 o 2 jugadores.
   Mapa:  # muro   . suelo   a/b inicio J1/J2   E salida
          r piedra   t madera   i hierro   g gema   k cristal (descarga)
          R obsidiana (solo con pico de hierro)   w agua   l lava
          c cargador   1-9 puerta con número   X reja   P palanca
          G guardián   O gólem   M mesa de trabajo   S comerciante
          V vagoneta   C cofre
   ========================================================= */
Object.assign(DEFS,{
  mi_mover:{cat:'mo',parts:['mover 1 casilla',{k:'d',type:'dir',def:'der'}]},
  mi_picar:{cat:'ac',parts:['picar ⛏️']},
  mi_colocar:{cat:'ac',parts:['colocar piedra 🧱']},
  mi_fabricar:{cat:'ac',parts:['fabricar pico de hierro 🛠️']},
  mi_abrir:{cat:'ac',parts:['abrir puerta con número',{k:'n',type:'num',def:1}]},
  mi_cargar:{cat:'ac',parts:['cargar energía 🔋']},
  mi_pagar:{cat:'ac',parts:['pagar',{k:'n',type:'num',def:0},'monedas 🪙']},
  mi_cofre:{cat:'ac',parts:['abrir cofre 🎁']},
  mi_hay:{cat:'se',bool:true,parts:['¿hay',{k:'m',type:'mat',def:'gema'},{k:'d',type:'mdir',def:'del'},'?']},
  mi_cantidad:{cat:'se',rep:true,parts:['cantidad pedida']},
  mi_precio:{cat:'se',rep:true,parts:['precio de cada una']},
  mi_premio:{cat:'se',rep:true,parts:['premio del cofre']},
});
ORDER.push('mi_mover','mi_picar','mi_colocar','mi_fabricar','mi_abrir','mi_cargar','mi_pagar','mi_cofre','mi_hay','mi_cantidad','mi_precio','mi_premio');
const MATS=[['gema','💎 gema'],['piedra','🪨 piedra'],['madera','🪵 madera'],['hierro','⛓️ hierro'],['cristal','🔮 cristal'],['lava','🌋 lava'],['agua','💧 agua']];
const MDIRS=[['del','delante'],['der','a la derecha →'],['izq','a la izquierda ←'],['arr','arriba ↑'],['aba','abajo ↓']];
const MAT_CH={gema:'g',piedra:'r',madera:'t',hierro:'i',cristal:'k',lava:'l',agua:'w'};
const MDV={der:[1,0],izq:[-1,0],arr:[0,-1],aba:[0,1]};
const MCOL=['#0A84FF','#FF9F0A'];

const MWORLDS={
  entrada:{kind:'mina',n:1,persist:false,showInv:true,name:'La entrada',color:'#a2845e',desc:'Programa con el teclado cada habilidad de tu robot minero'},
  profunda:{kind:'mina',n:2,name:'La mina profunda',color:'#5e5ce6',desc:'Variables: la pantalla de la mochila se rompió, cuenta tú'},
  taller:{kind:'mina',n:3,name:'El taller',color:'#ff6b2c',desc:'Operadores: recetas, precios y pasos seguros'},
};

/* --- ayudas para escribir soluciones y grabaciones --- */
const mkey=(k,...b)=>S(B('tecla',{key:k}),...b);
const MOV1=[mkey('ArrowRight',B('mi_mover',{d:'der'})),mkey('ArrowLeft',B('mi_mover',{d:'izq'})),mkey('ArrowUp',B('mi_mover',{d:'arr'})),mkey('ArrowDown',B('mi_mover',{d:'aba'}))];
const MOV2=[mkey('KeyD',B('mi_mover',{d:'der'})),mkey('KeyA',B('mi_mover',{d:'izq'})),mkey('KeyW',B('mi_mover',{d:'arr'})),mkey('KeyS',B('mi_mover',{d:'aba'}))];
const PICK=mkey('Space',B('mi_picar'));
const PLACE=mkey('KeyC',B('mi_colocar'));
const hay=(m,d)=>B('mi_hay',{m,d:d||'del'});
const vget=v=>B('v_get',{v});
const sayVar=(k,v)=>mkey(k,B('decir',{t:''},null,null,null,{t:vget(v)}));
const contarSi=(m,v)=>B('si',{},[B('v_chg',{v,n:1})],hay(m));
// moverse sin pisar lava: «si no ¿hay lava a la …? → mover»
const SAFE1=[['ArrowRight','der'],['ArrowLeft','izq'],['ArrowUp','arr'],['ArrowDown','aba']].map(([k,d])=>mkey(k,B('si',{},[B('mi_mover',{d})],B('op_not',{},null,null,null,{a:hay('lava',d)}))));
// grabación: «>3 P v ~20» → cada tecla se pulsa 1 cuadro y se espera a que termine la acción
const DK={'>':'ArrowRight','<':'ArrowLeft','^':'ArrowUp','v':'ArrowDown',d:'KeyD',a:'KeyA',w:'KeyW',s:'KeyS',P:'Space',C:'KeyC',F:'KeyF',G:'KeyG',Q:'KeyQ',E:'KeyE',O:'Enter',R:'KeyR',Y:'KeyP',X:'KeyX',Z:'KeyZ',K:'KeyK'};
function DM(txt){
  const out=[];
  for(const tok of txt.trim().split(/\s+/)){
    if(tok[0]==='~'){out.push(['',parseInt(tok.slice(1))||10]); continue;}
    const n=parseInt(tok.slice(1))||1;
    for(let i=0;i<n;i++) out.push([DK[tok[0]],1],['',13]);
  }
  return out;
}
const W20='####################';

const MLEVELS=[
 /* ---------- Mundo 1 · La entrada (el código se borra en cada misión) ---------- */
 {world:'entrada',id:'mi1',title:'Primeros pasos',chips:['eventos','4 direcciones'],newBlocks:['tecla','mi_mover'],players:1,goal2:{k:'exit'},
  goal:'🚪 Lleva al robot minero hasta la salida por el túnel con curvas.',
  explain:'Tu robot no sabe moverse. Programa <b>una tecla para cada dirección</b>: cada vez que la pulses, avanza 1 casilla. Vas a necesitar las 4 direcciones.',
  hint:'«al presionar tecla →» + «mover 1 casilla → derecha». Haz lo mismo con ←, ↑ y ↓.',
  sol:[MOV1], cheat:[MOV1.filter((s,i)=>i!==1)],
  demo:DM('>5 v2 >5 v2 >4 v3 <8 v2'),
  map:[W20,'#a.....#############','######.#############','######......########','###########.########','###########.....####','###############.####','###############.####','#######.........####','#######.############','#######E############',W20]},
 {world:'entrada',id:'mi2',title:'¡A picar!',chips:['acción nueva','mirar hacia'],newBlocks:['mi_picar'],players:1,goal2:{k:'exit'},
  goal:'⛏️ Las rocas tapan el túnel: pícalas para llegar a la salida.',
  explain:'«picar» rompe lo que está <b>delante</b> del robot y lo guarda en la mochila. El robot mira hacia donde intentó moverse la última vez: si una roca no lo deja avanzar, ya está mirándola.',
  hint:'Programa las 4 flechas como en la misión 1 y agrega «al presionar espacio» + «picar».',
  sol:[[...MOV1,PICK]], cheat:[MOV1],
  demo:DM('>2 P >3 P >5 v P v2 > P >3 P >4'),
  map:[W20,'#a..r..r....########','###########r########','###########.r..r..E#',W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'entrada',id:'mi3',title:'Puentes',chips:['construir','usar lo que juntas'],newBlocks:['mi_colocar'],players:1,goal2:{k:'exit'},
  goal:'🌊 Un río subterráneo corta la mina. Junta piedras y construye un puente.',
  explain:'Cada roca que picas te da una piedra. «colocar piedra» pone una piedra <b>delante</b> del robot: sobre el agua se convierte en puente. Mira la mochila arriba a la izquierda.',
  hint:'Pica 2 rocas, camina hasta la orilla y usa una tecla con «colocar piedra». Avanza sobre el puente y vuelve a colocar.',
  sol:[[...MOV1,PICK,PLACE]], cheat:[[...MOV1,PICK]],
  demo:DM('> > P >2 > P >3 > C > C >9'),
  map:[W20,W20,W20,'########ww##########','#a.r.r..ww......E..#','########ww##########','########ww##########',W20,W20,W20,W20,W20]},
 {world:'entrada',id:'mi4',title:'Dos mineros',chips:['cooperativo','teclas propias'],newBlocks:[],players:2,goal2:{k:'exit'},
  goal:'👥 La reja solo se abre mientras alguien pisa una palanca. Lleguen los dos a la salida.',
  explain:'Cada jugador programa <b>sus propias teclas</b> en su pestaña: el jugador 1 con las flechas y el jugador 2 con W, A, S y D. La reja ▦ queda abierta mientras un robot está sobre una palanca 🟡.',
  hint:'Jugador 2: «al presionar D: mover → derecha», A ←, W ↑ y S ↓. Uno pisa la palanca, el otro cruza y pisa la otra palanca para que pase el primero.',
  sol:[MOV1,MOV2], cheat:[MOV1,[]],
  demo:DM('>3 v4 d7 d5 w ^2 >13 v s2 d3'),
  map:[W20,'#........#.........#','#.a......#.........#','#........#....P....#','#.b......X.........#','#........#.......EE#','#....P...#.........#','#........#.........#',W20,W20,W20,W20]},
 {world:'entrada',id:'mj1',boss:true,title:'Jefe: el derrumbe',chips:['jefe','rápido'],newBlocks:[],players:1,goal2:{k:'exit'},collapse:38,
  goal:'💥 ¡El techo se cae detrás de ti! Pica, construye y llega a la salida antes de que el derrumbe te alcance.',
  explain:'Las paredes que se caen avanzan una columna cada poco tiempo. Si te alcanzan, el robot se apaga y empiezas de nuevo. Usa todo lo que programaste: moverte, picar y colocar.',
  hint:'Programa las flechas, «picar» y «colocar piedra». No te detengas: pica cada roca apenas llegues.',
  sol:[[...MOV1,PICK,PLACE]],
  demo:DM('> > P >2 P >3 v > P >3 C > C >6 v'),
  map:[W20,W20,W20,'#a.r.r..#####.......#','###.....r..ww......#','#######.....ww...E.#',W20,W20,W20,W20,W20,W20]},

 /* ---------- Mundo 2 · La mina profunda (variables) ---------- */
 {world:'profunda',id:'mv1',title:'Cuenta tus gemas',chips:['variables','monitor'],newBlocks:['v_chg','v_get','decir','si','mi_hay'],players:1,vars:['gemas'],hideInv:true,goal2:{k:'exit'},gemsRand:[3,7],
  goal:'💎 El guardián no te deja salir si no le dices <b>exactamente</b> cuántas gemas llevas.',
  explain:'La pantalla de la mochila se rompió. Crea tu propia cuenta: una <b>variable</b> «gemas» que sube 1 cada vez que picas una gema. Su valor se ve en el monitor de abajo a la izquierda. En cada partida hay una cantidad distinta de gemas.',
  hint:'En la tecla de picar, antes de «picar»: «si ¿hay gema delante? entonces cambiar gemas en 1». Otra tecla (G): «decir (gemas)», parado junto al guardián.',
  sol:[[...MOV1,mkey('Space',contarSi('gema','gemas'),B('mi_picar')),sayVar('KeyG','gemas')]],
  cheat:[[...MOV1,PICK,sayVar('KeyG','gemas')]],
  demo:DM('>2 P >2 P >2 P >2 P >2 P >2 P >2 P >2 P >3 G >3'),
  map:[W20,'#a.gggggggg..GE....#',W20,W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'profunda',id:'mv2',title:'Energía',chips:['fijar variable','restar'],newBlocks:['inicio','v_set','mi_cargar'],players:1,vars:['energía'],hideInv:true,energy:10,goal2:{k:'exit'},
  goal:'🔋 La batería de tu robot no tiene indicador. Si llega a 0, se apaga. Lleva la cuenta y recarga a tiempo.',
  explain:'Tu robot tiene 10 de energía y cada paso gasta 1. Como no se ve, haz tu propio indicador: «al hacer clic en ▶ fijar energía a 10», y en cada tecla de moverte «cambiar energía en -1». En el cargador ⚡, «cargar energía» y vuelve a fijarla en 10.',
  hint:'Flechas: «mover» + «cambiar energía en -1». Tecla R: «cargar energía» + «fijar energía a 10». Recarga cuando el monitor muestre poca energía.',
  sol:[[S(B('inicio'),B('v_set',{v:'energía',n:10})),...MOV1.map(s=>[...s,B('v_chg',{v:'energía',n:-1})]),mkey('KeyR',B('mi_cargar'),B('v_set',{v:'energía',n:10}))]],
  cheat:[[S(B('inicio'),B('v_set',{v:'energía',n:10})),...MOV1.map(s=>[...s,B('v_chg',{v:'energía',n:-1})])]],
  demo:DM('>8 v R ^ >8 ~20'),
  map:[W20,'#a...............E.#','#........c#########',W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'profunda',id:'mv3',title:'Puertas con clave',chips:['variable como parámetro'],newBlocks:['mi_abrir'],players:1,vars:['clave'],hideInv:true,goal2:{k:'exit'},
  goal:'🔢 Cada puerta tiene un número y solo se abre con ese número exacto.',
  explain:'Una variable puede ir <b>dentro</b> de otro bloque. Usa dos teclas para subir y bajar tu variable «clave» y una tercera para «abrir puerta con número (clave)». Mira el monitor para saber qué número tienes.',
  hint:'E: «cambiar clave en 1». Q: «cambiar clave en -1». Enter: «abrir puerta con número» con el bloque «clave» dentro.',
  sol:[[...MOV1,mkey('KeyE',B('v_chg',{v:'clave',n:1})),mkey('KeyQ',B('v_chg',{v:'clave',n:-1})),mkey('Enter',B('mi_abrir',{n:1},null,null,null,{n:vget('clave')}))]],
  cheat:[[...MOV1,mkey('KeyE',B('v_chg',{v:'clave',n:1})),mkey('KeyQ',B('v_chg',{v:'clave',n:-1})),mkey('Enter',B('mi_abrir',{n:3}))]],
  demo:DM('>3 E3 O >5 E2 O >5 Q3 O >6'),
  map:[W20,'#a..3...5...2...E..#',W20,W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'profunda',id:'mv4',title:'Dos mochilas',chips:['cooperativo','una variable por jugador'],newBlocks:[],players:2,vars:['piedras1','piedras2'],hideInv:true,goal2:{k:'load',n:10},
  goal:'🛒 La vagoneta sale cuando entre los dos carguen 10 piedras. Para cargar, cada robot dice cuántas lleva.',
  explain:'Cada jugador lleva su propia variable: el jugador 1 «piedras1» y el jugador 2 «piedras2». Parado sobre la vagoneta, cada uno dice su número: si es exacto, la vagoneta carga sus piedras.',
  hint:'J1: espacio → «si ¿hay piedra delante? cambiar piedras1 en 1» + «picar»; G → «decir (piedras1)». J2 igual con X, Z y «piedras2».',
  sol:[[...MOV1,mkey('Space',contarSi('piedra','piedras1'),B('mi_picar')),sayVar('KeyG','piedras1')],[...MOV2,mkey('KeyX',contarSi('piedra','piedras2'),B('mi_picar')),sayVar('KeyZ','piedras2')]],
  cheat:[[...MOV1,PICK,sayVar('KeyG','piedras1')],[...MOV2,mkey('KeyX',B('mi_picar')),sayVar('KeyZ','piedras2')]],
  demo:DM('>2 P >2 P >2 P >2 P >2 P >3 v G a2 X a2 X a2 X a2 X a2 X a3 s Z ~30'),
  map:[W20,'#a.rrrrr....rrrrr.b#','#........VV........#',W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'profunda',id:'mj2',boss:true,title:'Jefe: el Gólem de cristal',chips:['jefe','variables'],newBlocks:[],players:1,vars:['gemas'],hideInv:true,goal2:{k:'exit'},golem:[3,6,9],falling:110,
  goal:'🗿 El Gólem cuida la salida. Te pregunta 3 veces cuántas gemas llevas. Si respondes bien las 3, se duerme.',
  explain:'Junta gemas mientras caen piedras del techo (mira las sombras). El Gólem pide al menos 3, luego 6 y luego 9 gemas, y quiere el número exacto. Si una piedra te cae encima, el robot se apaga, vuelve al inicio y conserva lo que lleva.',
  hint:'Cuenta las gemas con tu variable como en la misión 5 y usa tu tecla de «decir (gemas)» junto al Gólem cada vez que tengas suficientes.',
  sol:[[...MOV1,mkey('Space',contarSi('gema','gemas'),B('mi_picar')),sayVar('KeyG','gemas')]],
  demo:DM('v > P > P > P > P > P > P > P > P > P ^ >7 G ~100 G ~100 G ~20 >2'),
  map:[W20,'#a...............OE#','#.ggggggggg......###','#........#########',W20,W20,W20,W20,W20,W20,W20,W20]},

 /* ---------- Mundo 3 · El taller (operadores) ---------- */
 {world:'taller',id:'mo1',title:'Recetas',chips:['>  y','condición doble'],newBlocks:['mi_fabricar','op_gt','op_and'],players:1,vars:['madera','hierro'],hideInv:true,fragile:true,goal2:{k:'exit'},
  goal:'🛠️ La obsidiana solo se rompe con un pico de hierro. Fabrícalo en la mesa, pero cuidado: si no tienes los materiales, la mesa se rompe.',
  explain:'La receta del pico pide <b>más de 2 maderas y más de 1 hierro</b>. Con «y» juntas dos condiciones: «si madera > 2 <b>y</b> hierro > 1 entonces fabricar». Así nunca fabricas sin materiales.',
  hint:'En la tecla de picar, cuenta madera y hierro con dos «si». Tecla F: «si (madera > 2) y (hierro > 1) entonces fabricar pico de hierro». Párate junto a la mesa.',
  sol:[[...MOV1,mkey('Space',contarSi('madera','madera'),contarSi('hierro','hierro'),B('mi_picar')),
        mkey('KeyF',B('si',{},[B('mi_fabricar')],B('op_and',{},null,null,null,{a:B('op_gt',{a:'',b:2},null,null,null,{a:vget('madera')}),b:B('op_gt',{a:'',b:1},null,null,null,{a:vget('hierro')})})))]],
  cheat:[[...MOV1,mkey('Space',contarSi('madera','madera'),contarSi('hierro','hierro'),B('mi_picar')),mkey('KeyF',B('mi_fabricar'))]],
  demo:DM('> F > P > P > P >2 P > P <5 F >15 P >2'),
  map:[W20,'#a.ttt.ii........RE#','##M#################',W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'taller',id:'mo2',title:'Pasos seguros',chips:['no','sensor de lava'],newBlocks:['op_not'],players:1,hideInv:true,dark:true,goal2:{k:'exit'},
  goal:'🌋 La cueva está oscura y la lava no se ve. Solo tu sensor la detecta.',
  explain:'«no» da vuelta una condición: «si <b>no</b> ¿hay lava a la derecha? entonces mover» avanza solo cuando es seguro. Programa así tus 4 flechas: si hay lava, el robot se queda quieto y buscas otro camino.',
  hint:'Flecha →: «si no ¿hay lava a la derecha →? entonces mover 1 casilla → derecha». Igual con ←, ↑ y ↓.',
  sol:[SAFE1], cheat:[MOV1],
  demo:DM('>6 v >2 ^ >7 v >2 ^ >6'),
  map:[W20,'#a...l......l....E.#','#.......l.........##',W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'taller',id:'mo3',title:'La tienda',chips:['× y +','calcular'],newBlocks:['mi_pagar','mi_cantidad','mi_precio','op_mul','op_add'],players:1,hideInv:true,shop:true,goal2:{k:'pay'},
  goal:'🏪 El comerciante te vende la llave de la salida. Págale el total exacto: cantidad × precio + 3 de envío.',
  explain:'Los operadores calculan: «×» multiplica y «+» suma. El comerciante cambia su pedido en cada partida, así que usa sus bloques «cantidad pedida» y «precio de cada una» en lugar de un número fijo.',
  hint:'Tecla P: «pagar ((cantidad pedida × precio de cada una) + 3) monedas», parado junto al comerciante.',
  sol:[[...MOV1,mkey('KeyP',B('mi_pagar',{n:0},null,null,null,{n:B('op_add',{a:'',b:3},null,null,null,{a:B('op_mul',{},null,null,null,{a:B('mi_cantidad'),b:B('mi_precio')})})}))]],
  cheat:[[...MOV1,mkey('KeyP',B('mi_pagar',{n:0},null,null,null,{n:B('op_mul',{},null,null,null,{a:B('mi_cantidad'),b:B('mi_precio')})}))]],
  demo:DM('>9 Y ~30'),
  map:[W20,'#a.........S.......#',W20,W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'taller',id:'mo4',title:'Cristales de energía',chips:['o','elegir qué picar'],newBlocks:['op_or'],players:1,hideInv:true,goal2:{k:'exit'},
  goal:'🔮 Los cristales sueltan una descarga si los picas. Pica solo piedra o hierro.',
  explain:'«o» es verdadero si <b>al menos una</b> de las dos condiciones lo es: «si ¿hay piedra delante? <b>o</b> ¿hay hierro delante? entonces picar». Así tu robot nunca toca un cristal.',
  hint:'Espacio: «si (¿hay piedra delante?) o (¿hay hierro delante?) entonces picar». Rodea los cristales por abajo.',
  sol:[[...MOV1,mkey('Space',B('si',{},[B('mi_picar')],B('op_or',{},null,null,null,{a:hay('piedra'),b:hay('hierro')})))]],
  cheat:[[...MOV1,PICK]],
  demo:DM('>2 P >3 P v >2 ^ > P >3 P v >2 ^ > P >5'),
  map:[W20,'#a.r.k.i.k.r...E...#','#..................#',W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'taller',id:'mo5',title:'Prueba final',chips:['todo junto'],newBlocks:[],players:1,vars:['gemas','clave'],hideInv:true,dark:true,goal2:{k:'exit'},
  goal:'🏁 Oscuridad, lava escondida, un guardián y una puerta con clave. Usa todo lo que aprendiste.',
  explain:'No hay bloques nuevos: junta tus programas. Pasos seguros con «no», gemas contadas con tu variable, «decir» para el guardián y la clave correcta para la puerta 4.',
  hint:'Flechas seguras (misión 12) + picar contando gemas + G «decir (gemas)» + E/Q para la clave + Enter «abrir puerta con número (clave)».',
  sol:[[...SAFE1,mkey('Space',contarSi('gema','gemas'),B('mi_picar')),sayVar('KeyG','gemas'),mkey('KeyE',B('v_chg',{v:'clave',n:1})),mkey('KeyQ',B('v_chg',{v:'clave',n:-1})),mkey('Enter',B('mi_abrir',{n:1},null,null,null,{n:vget('clave')}))]],
  cheat:[[...MOV1,mkey('Space',contarSi('gema','gemas'),B('mi_picar')),sayVar('KeyG','gemas'),mkey('KeyE',B('v_chg',{v:'clave',n:1})),mkey('KeyQ',B('v_chg',{v:'clave',n:-1})),mkey('Enter',B('mi_abrir',{n:1},null,null,null,{n:vget('clave')}))]],
  demo:DM('>2 P >2 P >4 v >2 ^ > G >3 E4 O >6'),
  map:[W20,'#a.gg..l.G.4....E..#','#.........##########',W20,W20,W20,W20,W20,W20,W20,W20,W20]},
 {world:'taller',id:'mj3',boss:true,title:'Jefe final: el volcán',chips:['jefe','todo'],newBlocks:[],players:1,hideInv:true,goal2:{k:'exit'},flood:60,
  goal:'🌋 La lava avanza desde la izquierda. Junta piedras, cruza el río con un puente y llega a la salida.',
  explain:'Cada poco tiempo la lava cubre una columna más. Si te alcanza, el robot se apaga y empiezas de nuevo. Necesitas 2 piedras para el puente: no pierdas tiempo.',
  hint:'Usa tus flechas, «picar» y «colocar piedra». Pica las rocas que están en el camino y coloca las piedras sobre el agua.',
  sol:[[...MOV1,PICK,PLACE]],
  demo:DM('>2 P > > P >3 C > C >7'),
  map:[W20,W20,W20,W20,'#####.....ww.....###','#a.r.r..ww.....E..##','#####.....ww.....###',W20,W20,W20,W20,W20]},
];
(function(){const learned=new Set(); for(const lv of MLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();
const MFREE={world:'taller',id:'mlibre',title:'Modo libre',free:true,zone:'robot',chips:['crea'],blocks:[...new Set(MLEVELS.flatMap(l=>l.newBlocks)),'op_lt','op_eq','op_sub','op_rand','sisino','repetir','mi_cofre','mi_premio'],newBlocks:[],players:2,showInv:true,
  goal:'🧪 Mina libre para 1 o 2 jugadores: pica, junta, fabrica tu pico, abre cofres y construye lo que quieras.',
  explain:'Hay de todo: madera, hierro, gemas, obsidiana, cofres con premios al azar, un río y una mesa de trabajo. Inventa tus propios controles y tus propias variables.',
  hint:'Prueba con «al azar entre 1 y 6» o con el «premio del cofre» para llevar tu cuenta de gemas.',
  sol:[[...MOV1,PICK,PLACE],[...MOV2,mkey('KeyX',B('mi_picar'))]],
  map:[W20,'#a..t.t...rr..i..g.#','#......r.....ww....#','#.b..M...g...ww..i.#','#..i.....C...ww....#','#.r..r.......ww..R.#','#......g...r.ww..RC#','#.t..C.......ww....#','#....r..k....ww..g.#','#.g.....i....ww....#','#........r...ww....#',W20]};

/* --- estado del juego --- */
const MN={grid:[],cols:20,rows:12,loaded:0,lastSaid:[null,null],shop:null,golem:0,front:-1,rocks:[],bg:null,doorsOpen:false,chest:0};
const mnAt=(c,r)=>(r<0||r>=MN.rows||c<0||c>=MN.cols)?'#':MN.grid[r][c];
const isDoorNum=ch=>ch>='1'&&ch<='9';
function mnLoad(lv){
  const g=lv.map.map(r=>r.split('')); MN.grid=g; MN.cols=g[0].length; MN.rows=g.length; GW=MN.cols;
  MN.loaded=0; MN.lastSaid=[null,null]; MN.golem=0; MN.front=-1; MN.rocks=[]; MN.doorsOpen=false; MN.chest=0;
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0;
  const starts={};
  for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++){const ch=g[r][c]; if(ch==='a'||ch==='b'){starts[ch]={c,r}; g[r][c]='.';}}
  if(lv.gemsRand){ // cada partida, una cantidad distinta de gemas: las demás casillas «g» son piedras
    const cand=[]; for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++) if(g[r][c]==='g') cand.push([c,r]);
    const [lo,hi]=lv.gemsRand, k=lo+Math.floor(Math.random()*(hi-lo+1)), keep=new Set();
    while(keep.size<Math.min(k,cand.length)) keep.add(Math.floor(Math.random()*cand.length));
    cand.forEach(([c,r],i)=>{if(!keep.has(i)) g[r][c]='r';});
  }
  if(lv.shop) MN.shop={cant:2+Math.floor(Math.random()*5),precio:2+Math.floor(Math.random()*4),envio:3,paid:false};
  else MN.shop=null;
  const n=lv.players===2?2:1;
  for(let i=0;i<n;i++){
    const s=starts[i?'b':'a']||starts.a||{c:1,r:1};
    players.push({i,c:s.c,r:s.r,sc:s.c,sr:s.r,x:s.c*T,y:s.r*T,w:T,h:T,face:'der',bubble:'',bubbleT:0,held:null,msgs:new Set(),
      inv:{piedra:0,madera:0,hierro:0,gema:0},pico:false,energy:lv.energy||0,down:0,act:0,actKind:'',coins:60});
  }
  MN.bg=mnMakeBg();
}
const mnFront=p=>{const v=MDV[p.face]; return [p.c+v[0],p.r+v[1]];};
const mnOccupied=(c,r,me)=>players.some(o=>o!==me&&o.c===c&&o.r===r);
function mnPassable(ch){return ch==='.'||ch==='E'||ch==='c'||ch==='P'||ch==='V'||ch==='l'||ch==='b'||(ch==='X'&&MN.doorsOpen);}
function mnSay(p,t,n){p.bubble=t; p.bubbleT=n||70;}
function* mnWait(n){for(let i=0;i<n;i++) yield;}
// el robot se apaga (lava, sin energía, descarga, piedra): vuelve al inicio y conserva la mochila
function mnDown(p,why){
  if(p.down>0) return;
  p.down=45; mnSay(p,'😵 '+why,60); sfx('hurt'); burst(p.x+20,p.y+20,'#ffd60a',14,3); if(level.energy) p.energy=level.energy;
}
function* mnAct(p,b){
  if(p.down>0){yield* mnWait(4); return;}
  switch(b.type){
    case 'mi_mover': {
      const d=MDV[b.args.d]?b.args.d:'der'; p.face=d;
      const v=MDV[d], nc=p.c+v[0], nr=p.r+v[1], ch=mnAt(nc,nr);
      if(!mnPassable(ch)||mnOccupied(nc,nr,p)){p.act=6; p.actKind='bump'; yield* mnWait(6); break;}
      if(level.energy&&p.energy<=0){mnDown(p,'Sin energía'); break;}
      const sx=p.x, sy=p.y;
      for(let f=1;f<=8;f++){p.x=sx+(nc*T-sx)*f/8; p.y=sy+(nr*T-sy)*f/8; yield;}
      p.c=nc; p.r=nr;
      if(level.energy){p.energy--; if(p.energy<=0) mnDown(p,'¡Sin energía!');}
      if(mnAt(nc,nr)==='l') mnDown(p,'¡Lava!');
      break; }
    case 'mi_picar': {
      const [fc,fr]=mnFront(p), ch=mnAt(fc,fr); p.act=10; p.actKind='pick';
      const got={r:'piedra',t:'madera',i:'hierro',g:'gema'}[ch];
      if(got){p.inv[got]++; MN.grid[fr][fc]='.'; mnRedraw(); burst(fc*T+20,fr*T+20,{piedra:'#8e8e93',madera:'#a0703f',hierro:'#d4a373',gema:'#64d2ff'}[got],10,2.5); sfx('pick');}
      else if(ch==='R'){ if(p.pico){p.inv.piedra++; MN.grid[fr][fc]='.'; mnRedraw(); burst(fc*T+20,fr*T+20,'#5e2a84',14,3); sfx('pick');} else mnSay(p,'Muy dura: necesito un pico de hierro'); }
      else if(ch==='k'){ MN.grid[fr][fc]='.'; mnRedraw(); burst(fc*T+20,fr*T+20,'#bf5af2',18,3.5); mnDown(p,'¡Descarga del cristal!'); }
      yield* mnWait(10); break; }
    case 'mi_colocar': {
      const [fc,fr]=mnFront(p), ch=mnAt(fc,fr); p.act=10; p.actKind='place';
      if(p.inv.piedra<=0) mnSay(p,'No tengo piedras');
      else if(ch==='w'||ch==='l'){p.inv.piedra--; MN.grid[fr][fc]='b'; mnRedraw(); burst(fc*T+20,fr*T+20,'#c7c7cc',8,2); sfx('pick');}
      else if(ch==='.'&&!mnOccupied(fc,fr,p)){p.inv.piedra--; MN.grid[fr][fc]='r'; mnRedraw(); sfx('pick');}
      else mnSay(p,'Aquí no puedo colocar');
      yield* mnWait(10); break; }
    case 'mi_fabricar': {
      p.act=12; p.actKind='craft';
      let mesa=null; for(const v of Object.values(MDV)) if(mnAt(p.c+v[0],p.r+v[1])==='M') mesa=[p.c+v[0],p.r+v[1]];
      if(!mesa) mnSay(p,'Necesito una mesa de trabajo al lado');
      else if(p.inv.madera>=3&&p.inv.hierro>=2){p.inv.madera-=3; p.inv.hierro-=2; p.pico=true; mnSay(p,'🛠️ ¡Pico de hierro!'); sfx('star'); burst(mesa[0]*T+20,mesa[1]*T+20,'#ffd60a',14,3);}
      else if(level.fragile){MN.grid[mesa[1]][mesa[0]]='.'; mnRedraw(); burst(mesa[0]*T+20,mesa[1]*T+20,'#a0703f',20,3.5); sfx('hurt'); mnSay(p,'💥 ¡La mesa se rompió! Faltaban materiales',110);}
      else mnSay(p,'Faltan materiales: 3 maderas y 2 hierros');
      yield* mnWait(12); break; }
    case 'mi_abrir': {
      const n=Math.round(N(p,b,'n')); let any=false, ok=false;
      for(const v of Object.values(MDV)){const c=p.c+v[0], r=p.r+v[1], ch=mnAt(c,r); if(isDoorNum(ch)){any=true; if(Number(ch)===n){MN.grid[r][c]='.'; ok=true; burst(c*T+20,r*T+20,'#ffd60a',12,2.5);}}}
      if(ok){mnRedraw(); sfx('door'); mnSay(p,'🔓 ¡Abierta!');} else if(any) mnSay(p,'🔒 '+n+' no es la clave'); else mnSay(p,'No hay ninguna puerta al lado');
      yield* mnWait(12); break; }
    case 'mi_cargar': {
      if(mnAt(p.c,p.r)==='c'){p.energy=level.energy||0; mnSay(p,'🔋 ¡Batería llena!'); sfx('door'); for(let k=0;k<10;k++) parts.push({x:p.x+20,y:p.y+20,vx:(Math.random()-.5)*3,vy:-2-Math.random()*2,life:26,color:'#30d158',size:3});}
      else mnSay(p,'Aquí no hay cargador');
      yield* mnWait(14); break; }
    case 'mi_pagar': {
      const n=Math.round(N(p,b,'n')); let near=false;
      for(const v of Object.values(MDV)) if(mnAt(p.c+v[0],p.r+v[1])==='S') near=true;
      if(!near||!MN.shop) mnSay(p,'No hay comerciante al lado');
      else {const tot=MN.shop.cant*MN.shop.precio+MN.shop.envio;
        if(n===tot){MN.shop.paid=true; mnSay(p,'🪙 ¡Pagado: '+n+'!'); sfx('win');}
        else {mnSay(p,'Pagué '+n); toast('🧮 El comerciante dice que '+n+' no es el total. Revisa tu cuenta.');}}
      yield* mnWait(14); break; }
    case 'mi_cofre': {
      let cofre=null; for(const v of Object.values(MDV)) if(mnAt(p.c+v[0],p.r+v[1])==='C') cofre=[p.c+v[0],p.r+v[1]];
      if(!cofre) mnSay(p,'No hay cofre al lado');
      else {const k=1+Math.floor(Math.random()*6); MN.chest=k; p.inv.gema+=k; MN.grid[cofre[1]][cofre[0]]='.'; mnRedraw(); mnSay(p,'🎁 +'+k+' gemas'); sfx('star'); burst(cofre[0]*T+20,cofre[1]*T+20,'#64d2ff',16,3);}
      yield* mnWait(14); break; }
  }
}
function mnCond(p,c){
  if(c.type==='mi_hay'){
    const d=c.args.d==='del'?p.face:c.args.d, v=MDV[d]||MDV.der, ch=mnAt(p.c+v[0],p.r+v[1]);
    return ch===MAT_CH[c.args.m];
  }
  return false;
}
function mnRep(p,r){
  switch(r.type){
    case 'mi_cantidad': return MN.shop?MN.shop.cant:0;
    case 'mi_precio': return MN.shop?MN.shop.precio:0;
    case 'mi_premio': return MN.chest;
  }
  return 0;
}
function mnGoalText(){
  const g=level.goal2; if(!g) return 'Modo libre';
  if(g.k==='exit') return level.players===2?'Lleguen los dos a la salida 🚪':'Llega a la salida 🚪';
  if(g.k==='load') return `Vagoneta: ${MN.loaded}/${g.n} piedras`;
  if(g.k==='pay') return MN.shop&&MN.shop.paid?'¡Pagado!':'Paga el total exacto';
  return '';
}
function mnGoalDone(){
  const g=level.goal2; if(!g) return false;
  if(g.k==='exit') return players.every(p=>mnAt(p.c,p.r)==='E'&&p.down<=0&&p.x===p.c*T&&p.y===p.r*T);
  if(g.k==='load') return MN.loaded>=g.n;
  if(g.k==='pay') return !!(MN.shop&&MN.shop.paid);
  return false;
}
// lo que el robot dice: el guardián, el gólem y la vagoneta escuchan
function mnHear(p,said){
  if(!/^-?\d+(\.\d+)?$/.test(String(said).trim())) return;   // solo escuchan números dichos con «decir»
  const n=Number(String(said).trim()), near=ch=>Object.values(MDV).some(v=>mnAt(p.c+v[0],p.r+v[1])===ch);
  if(near('G')){
    if(n===p.inv.gema&&String(said).trim()!==''){for(const v of Object.values(MDV)){const c=p.c+v[0],r=p.r+v[1]; if(mnAt(c,r)==='G'){MN.grid[r][c]='.'; burst(c*T+20,r*T+20,'#ffd60a',16,3);}} mnRedraw(); sfx('door'); toast('🧙 Guardián: «¡Correcto! Puedes pasar.»');}
    else toast('🧙 Guardián: «No, ese no es el número de gemas que llevas.»');
  }
  if(near('O')&&level.golem){
    const need=level.golem[MN.golem];
    if(p.inv.gema<need) toast(`🗿 Gólem: «Necesito que lleves al menos ${need} gemas.»`);
    else if(n===p.inv.gema){MN.golem++; sfx('star');
      if(MN.golem>=level.golem.length){for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++) if(MN.grid[r][c]==='O') MN.grid[r][c]='.'; mnRedraw(); toast('😴 El Gólem se durmió. ¡La salida está libre!');}
      else toast(`🗿 Gólem: «Bien. Ahora junta al menos ${level.golem[MN.golem]}.»`);}
    else toast('🗿 Gólem: «Ese no es el número exacto.»');
  }
  if(mnAt(p.c,p.r)==='V'&&level.goal2&&level.goal2.k==='load'){
    if(n===p.inv.piedra&&n>0){MN.loaded+=n; p.inv.piedra=0; sfx('win'); toast(`🛒 La vagoneta cargó ${n} piedras.`);}
    else toast('🛒 La vagoneta pesó otra cantidad. Revisa tu variable.');
  }
}
function mnReset(why){
  const keep=players.map(p=>({inv:{...p.inv},pico:p.pico}));
  mnLoad(level); threads=[]; players.forEach((p,i)=>{if(keep[i]){p.inv=keep[i].inv;p.pico=keep[i].pico;} mnSay(p,'😵 '+why,80);});
  for(const v of store.vars) runVars[v]=0; startPending=true; sfx('hurt');
  toast('😵 '+why+' Empiezas de nuevo.');
}
function mnUpdate(){
  lt++;
  runPrograms();
  for(const p of players){
    if(p.bubbleT>0) p.bubbleT--; if(p.act>0) p.act--;
    if(p.down>0&&--p.down===0){p.c=p.sc; p.r=p.sr; p.x=p.c*T; p.y=p.r*T; mnSay(p,'🔄 Reinicio',40);}
    if(p.bubbleT>0&&p.bubble!==MN.lastSaid[p.i]){MN.lastSaid[p.i]=p.bubble; if(p.down<=0) mnHear(p,p.bubble);}
    if(p.bubbleT<=0) MN.lastSaid[p.i]=null;
  }
  // reja: abierta mientras alguien pisa una palanca (no se cierra sobre un robot)
  const onPlate=players.some(p=>mnAt(p.c,p.r)==='P'&&p.x===p.c*T&&p.y===p.r*T);
  const inDoor=players.some(p=>mnAt(p.c,p.r)==='X'||mnAt(Math.round(p.x/T),Math.round(p.y/T))==='X');
  if(onPlate!==MN.doorsOpen&&(onPlate||!inDoor)){MN.doorsOpen=onPlate; sfx('door');}
  // jefe 1: el derrumbe avanza por columnas
  if(level.collapse&&lt%level.collapse===0){
    MN.front++;
    for(let r=0;r<MN.rows;r++) if(MN.front<MN.cols&&MN.grid[r][MN.front]!=='#') MN.grid[r][MN.front]='#';
    mnRedraw(); shakeAmt=4; sfx('hurt');
    if(players.some(p=>p.c<=MN.front)){mnReset('¡El derrumbe te alcanzó!'); return;}
  }
  // jefe 3: la lava avanza por columnas
  if(level.flood&&lt%level.flood===0){
    MN.front++;
    for(let r=0;r<MN.rows;r++) if(MN.front<MN.cols&&'.rbcP'.includes(MN.grid[r][MN.front])) MN.grid[r][MN.front]='l';
    mnRedraw();
    if(players.some(p=>mnAt(p.c,p.r)==='l')){mnReset('¡La lava te alcanzó!'); return;}
  }
  // jefe 2: caen piedras del techo (primero se ve la sombra)
  if(level.falling){
    if(lt%level.falling===0){
      const libres=[]; for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++) if(MN.grid[r][c]==='.') libres.push([c,r]);
      const p0=players[0];
      for(let k=0;k<3&&libres.length;k++){
        const cerca=libres.filter(([c,r])=>Math.abs(c-p0.c)+Math.abs(r-p0.r)<=4), L=cerca.length?cerca:libres;
        const [c,r]=L[Math.floor(Math.random()*L.length)]; MN.rocks.push({c,r,t:50});
      }
    }
    for(const k of MN.rocks) if(--k.t===0){
      burst(k.c*T+20,k.r*T+20,'#8e8e93',10,2.5); shakeAmt=3;
      for(const p of players) if(p.c===k.c&&p.r===k.r) mnDown(p,'¡Te cayó una piedra!');
    }
    MN.rocks=MN.rocks.filter(k=>k.t>0);
  }
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.08;q.life--;}
  parts=parts.filter(q=>q.life>0);
  if(shakeAmt>0) shakeAmt*=0.85;
  if(!won&&mnGoalDone()) mnWin();
}
function mnWin(){
  if(won) return; won=true; sfx('win');
  for(let i=0;i<110;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  setTimeout(()=>finishLevel('🎉 ¡Misión cumplida!'),1100);
}

/* --- dibujo de la mina --- */
function mnRedraw(){MN.bg=mnMakeBg();}
function mnTile(ch,c,r){
  const x=c*T, y=r*T, h=hash(c,r);
  const rock=(base,hi,lo)=>{ctx.fillStyle=base; rr(x+3,y+4,T-6,T-7,9); ctx.fill(); ctx.fillStyle=hi; rr(x+7,y+7,14,8,4); ctx.fill(); ctx.fillStyle=lo; rr(x+5,y+T-12,T-10,6,3); ctx.fill();};
  if(ch==='#'){
    ctx.fillStyle='#3a3330'; ctx.fillRect(x,y,T,T);
    ctx.fillStyle='#4a413c'; for(let k=0;k<3;k++){ctx.fillRect(x+((h>>(k*4))%28),y+((h>>(k*3+5))%30),10,6);}
    ctx.fillStyle='#2b2522'; ctx.fillRect(x,y+T-3,T,3);
    return;
  }
  ctx.fillStyle=(c+r)%2?'#8a7560':'#836e5a'; ctx.fillRect(x,y,T,T);
  ctx.fillStyle='rgba(60,45,30,.25)'; for(let k=0;k<3;k++) ctx.fillRect(x+4+((h>>(k*5))%30),y+5+((h>>(k*4+2))%28),3,3);
  switch(ch){
    case 'r': rock('#8e8e93','#aeaeb2','#6e6e73'); break;
    case 't': ctx.fillStyle='#7a5230'; rr(x+4,y+8,32,10,5); ctx.fill(); rr(x+4,y+22,32,10,5); ctx.fill(); ctx.fillStyle='#c8955c'; circ(x+8,y+13,4); ctx.fill(); circ(x+8,y+27,4); ctx.fill(); ctx.strokeStyle='#7a5230'; ctx.lineWidth=1; circ(x+8,y+13,2); ctx.stroke(); break;
    case 'i': rock('#7d7a75','#98948d','#5f5c58'); ctx.fillStyle='#e0a96d'; for(const [a,b] of [[12,14],[24,20],[16,26],[27,11]]){ctx.fillRect(x+a,y+b,5,4);} break;
    case 'g': rock('#6e6e73','#8e8e93','#55555a'); ctx.fillStyle='#64d2ff'; ctx.beginPath(); ctx.moveTo(x+20,y+9); ctx.lineTo(x+29,y+19); ctx.lineTo(x+20,y+31); ctx.lineTo(x+11,y+19); ctx.closePath(); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(x+17,y+14,3,5); break;
    case 'k': ctx.fillStyle='rgba(191,90,242,.25)'; circ(x+20,y+22,17); ctx.fill(); ctx.fillStyle='#bf5af2'; for(const [a,hh] of [[-8,18],[0,26],[8,16]]){ctx.beginPath(); ctx.moveTo(x+20+a-5,y+34); ctx.lineTo(x+20+a,y+34-hh); ctx.lineTo(x+20+a+5,y+34); ctx.closePath(); ctx.fill();} ctx.fillStyle='rgba(255,255,255,.6)'; ctx.fillRect(x+19,y+12,2,10); break;
    case 'R': rock('#2c1b3a','#4a2f63','#1c1026'); ctx.strokeStyle='#7b4fa6'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x+10,y+12); ctx.lineTo(x+18,y+20); ctx.lineTo(x+14,y+28); ctx.stroke(); break;
    case 'w': ctx.fillStyle='#2d7fd3'; ctx.fillRect(x,y,T,T); break;
    case 'l': ctx.fillStyle='#e8501e'; ctx.fillRect(x,y,T,T); break;
    case 'b': ctx.fillStyle='#2d7fd3'; ctx.fillRect(x,y,T,T); ctx.fillStyle='#a8a8ad'; rr(x+3,y+3,T-6,T-6,6); ctx.fill(); ctx.fillStyle='#8e8e93'; ctx.fillRect(x+3,y+18,T-6,3); ctx.fillRect(x+19,y+3,3,T-6); break;
    case 'c': ctx.fillStyle='#1c1c1e'; rr(x+5,y+5,30,30,8); ctx.fill(); ctx.fillStyle='#30d158'; ctx.beginPath(); ctx.moveTo(x+22,y+8); ctx.lineTo(x+13,y+22); ctx.lineTo(x+20,y+22); ctx.lineTo(x+17,y+32); ctx.lineTo(x+27,y+17); ctx.lineTo(x+20,y+17); ctx.closePath(); ctx.fill(); break;
    case 'P': ctx.fillStyle='#8e6d1e'; rr(x+7,y+7,26,26,6); ctx.fill(); ctx.fillStyle='#ffd60a'; rr(x+10,y+10,20,20,5); ctx.fill(); break;
    case 'E': ctx.fillStyle='#1c1c1e'; rr(x+4,y+2,32,36,10); ctx.fill(); ctx.fillStyle='#ffd60a'; for(let k=0;k<4;k++) ctx.fillRect(x+10,y+7+k*8,20,3); ctx.fillStyle='#a0703f'; ctx.fillRect(x+8,y+4,3,32); ctx.fillRect(x+29,y+4,3,32); break;
    case 'M': ctx.fillStyle='#7a5230'; rr(x+3,y+8,34,24,4); ctx.fill(); ctx.fillStyle='#a0703f'; rr(x+3,y+8,34,8,4); ctx.fill(); ctx.fillStyle='#d1d1d6'; ctx.fillRect(x+10,y+18,4,10); ctx.fillRect(x+24,y+18,8,4); ctx.fillStyle='#8e8e93'; ctx.fillRect(x+24,y+22,3,8); break;
    case 'S': ctx.fillStyle='#c8894a'; rr(x+3,y+18,34,18,4); ctx.fill(); for(let k=0;k<5;k++){ctx.fillStyle=k%2?'#fff':'#30d158'; ctx.fillRect(x+k*8,y+4,8,10);} ctx.fillStyle='#ffd60a'; circ(x+14,y+26,4); ctx.fill(); circ(x+26,y+26,4); ctx.fill(); break;
    case 'V': ctx.fillStyle='#6e6e73'; ctx.fillRect(x,y+30,T,3); ctx.fillStyle='#8e5a2b'; rr(x+4,y+10,32,20,4); ctx.fill(); ctx.fillStyle='#5c3a1c'; ctx.fillRect(x+4,y+14,32,3); ctx.fillStyle='#1c1c1e'; circ(x+11,y+32,4); ctx.fill(); circ(x+29,y+32,4); ctx.fill(); break;
    case 'C': ctx.fillStyle='#8e5a2b'; rr(x+6,y+12,28,20,4); ctx.fill(); ctx.fillStyle='#a8732f'; rr(x+6,y+10,28,9,4); ctx.fill(); ctx.fillStyle='#ffd60a'; ctx.fillRect(x+18,y+16,5,7); break;
    case 'G': case 'O': {
      const big=ch==='O'; ctx.fillStyle=big?'#5ac8fa':'#8e8e93'; rr(x+6,y+6,28,30,10); ctx.fill();
      ctx.fillStyle=big?'#a7e3ff':'#aeaeb2'; rr(x+10,y+9,20,8,4); ctx.fill();
      ctx.fillStyle='#1c1c1e'; circ(x+15,y+22,3); ctx.fill(); circ(x+25,y+22,3); ctx.fill();
      ctx.fillStyle='#fff'; ctx.font='bold 14px system-ui'; ctx.textAlign='center'; ctx.fillText('?',x+20,y+16); break; }
    case 'X': break;
    default: if(isDoorNum(ch)){ctx.fillStyle='#7a5230'; rr(x+4,y+2,32,36,5); ctx.fill(); ctx.fillStyle='#5c3a1c'; ctx.fillRect(x+4,y+12,32,3); ctx.fillRect(x+4,y+26,32,3); ctx.fillStyle='#ffd60a'; rr(x+11,y+12,18,16,8); ctx.fill(); ctx.fillStyle='#1c1c1e'; ctx.font='bold 15px system-ui'; ctx.textAlign='center'; ctx.fillText(ch,x+20,y+25);}
  }
}
function mnMakeBg(){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR;
  const o=ctx; ctx=cv.getContext('2d'); ctx.scale(DPR,DPR);
  for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++){
    let ch=MN.grid[r][c];
    if(level&&level.dark&&ch==='l') ch='.';   // en la oscuridad la lava no se ve
    mnTile(ch,c,r);
  }
  ctx=o; return cv;
}
function mnDrawRobot(p){
  if(p.down>0&&Math.floor(p.down/5)%2) return;
  const x=p.x+20, y=p.y+21, col=MCOL[p.i]||MCOL[0], v=MDV[p.face]||MDV.der;
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x,y+15,13,4,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#3a3a3c'; rr(x-14,y-4,6,16,3); ctx.fill(); rr(x+8,y-4,6,16,3); ctx.fill();
  ctx.fillStyle=col; rr(x-11,y-12,22,24,8); ctx.fill();
  ctx.fillStyle='#ffd60a'; rr(x-12,y-16,24,9,5); ctx.fill();
  ctx.fillStyle='#fff8c4'; circ(x+v[0]*6,y-12+v[1]*2,3); ctx.fill();
  ctx.fillStyle='#1c1c1e'; rr(x-7+v[0]*3,y-4+v[1]*2,14,8,4); ctx.fill();
  ctx.fillStyle='#64d2ff'; circ(x-3+v[0]*4,y+v[1]*2,1.8); ctx.fill(); circ(x+3+v[0]*4,y+v[1]*2,1.8); ctx.fill();
  if(p.act>0&&p.actKind==='pick'){const a=(p.act%10)/10; ctx.save(); ctx.translate(x+v[0]*16,y+v[1]*16); ctx.rotate(-1+a*1.6); ctx.fillStyle='#7a5230'; ctx.fillRect(-2,-12,4,16); ctx.fillStyle='#d1d1d6'; ctx.fillRect(-8,-14,16,4); ctx.restore();}
  if(p.pico){ctx.fillStyle='#d4a373'; ctx.fillRect(x+9,y+4,4,4);}
}
function mnDraw(){
  if(!MN.bg) return;
  ctx.save(); if(shakeAmt>0.3) ctx.translate((Math.random()-.5)*shakeAmt,(Math.random()-.5)*shakeAmt);
  ctx.drawImage(MN.bg,0,0,W,H);
  // agua y lava animadas, reja
  for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++){
    const ch=MN.grid[r][c], x=c*T, y=r*T;
    if(ch==='w'){ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.lineWidth=2; ctx.beginPath(); for(let k=0;k<2;k++){const yy=y+12+k*14; ctx.moveTo(x+4,yy+Math.sin(frame*.08+c)*2); ctx.quadraticCurveTo(x+20,yy-4,x+36,yy+Math.sin(frame*.08+c+1)*2);} ctx.stroke();}
    else if(ch==='l'&&!level.dark){ctx.fillStyle='rgba(255,214,10,'+(0.35+0.25*Math.sin(frame*.1+c*1.7+r))+')'; circ(x+12+((c*7)%14),y+14+((r*5)%12),6); ctx.fill(); circ(x+28,y+28,4); ctx.fill();}
    else if(ch==='X'){ctx.fillStyle='#48484a'; if(MN.doorsOpen){ctx.fillRect(x+2,y+2,T-4,5);} else {for(let k=0;k<5;k++) ctx.fillRect(x+3+k*8,y+2,4,T-4); ctx.fillRect(x+2,y+8,T-4,4); ctx.fillRect(x+2,y+28,T-4,4);}}
    else if(ch==='c'){ctx.fillStyle='rgba(48,209,88,'+(0.2+0.2*Math.sin(frame*.15))+')'; rr(x+3,y+3,34,34,9); ctx.fill();}
    else if(ch==='E'){ctx.fillStyle='rgba(255,214,10,'+(0.15+0.15*Math.sin(frame*.1))+')'; circ(x+20,y+20,24); ctx.fill();}
  }
  for(const k of MN.rocks){const s=1-k.t/50; ctx.fillStyle='rgba(0,0,0,'+(0.15+s*0.35)+')'; ctx.beginPath(); ctx.ellipse(k.c*T+20,k.r*T+24,8+s*10,4+s*5,0,0,Math.PI*2); ctx.fill();}
  for(const p of players){
    if(p.i===curPlayer||level.players===2){ctx.strokeStyle=p.i===curPlayer?'rgba(255,255,255,.65)':'rgba(255,255,255,.25)'; ctx.lineWidth=2; ctx.setLineDash([4,4]); const [fc,fr]=mnFront(p); ctx.strokeRect(fc*T+3,fr*T+3,T-6,T-6); ctx.setLineDash([]);}
    mnDrawRobot(p);
  }
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life/20);ctx.fillStyle=q.color;if(q.conf){ctx.fillRect(q.x,q.y,q.size,q.size*1.6);}else{circ(q.x,q.y,q.size);ctx.fill();}}
  ctx.globalAlpha=1;
  // oscuridad: solo se ve cerca de cada robot (y la salida brilla)
  if(level.dark){
    const cv=mnDarkCanvas(); const dc=cv.getContext('2d');
    dc.setTransform(DPR,0,0,DPR,0,0); dc.globalCompositeOperation='source-over'; dc.clearRect(0,0,W,H); dc.fillStyle='rgba(5,5,12,.93)'; dc.fillRect(0,0,W,H);
    dc.globalCompositeOperation='destination-out';
    const hole=(x,y,rad)=>{const g=dc.createRadialGradient(x,y,rad*.35,x,y,rad); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); dc.fillStyle=g; dc.beginPath(); dc.arc(x,y,rad,0,Math.PI*2); dc.fill();};
    for(const p of players) hole(p.x+20,p.y+20,68);
    for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++) if(MN.grid[r][c]==='E') hole(c*T+20,r*T+20,34);
    ctx.drawImage(cv,0,0,W,H);
  }
  ctx.restore();
  for(const p of players) if(p.bubbleT>0) drawBubble(p);
  // carteles: comerciante y gólem
  if(MN.shop&&!MN.shop.paid){let sc=null; for(let r=0;r<MN.rows;r++)for(let c=0;c<MN.cols;c++) if(MN.grid[r][c]==='S') sc=[c,r];
    if(sc){const t=`Quiero ${MN.shop.cant} 🔦 a ${MN.shop.precio} 🪙 cada una + ${MN.shop.envio} de envío`; ctx.font='bold 13px system-ui'; const w=ctx.measureText(t).width+20, x=Math.min(W-w-6,Math.max(6,sc[0]*T+20-w/2)), y=sc[1]*T+T+8;
      ctx.fillStyle='rgba(255,255,255,.95)'; rr(x,y,w,26,10); ctx.fill(); ctx.fillStyle='#1d1d1f'; ctx.textAlign='center'; ctx.fillText(t,x+w/2,y+17);}}
  if(level.golem&&MN.golem<level.golem.length){ctx.font='bold 12px system-ui'; const t=`🗿 Pregunta ${MN.golem+1} de ${level.golem.length}: lleva ${level.golem[MN.golem]}+ gemas`; const w=ctx.measureText(t).width+18; ctx.fillStyle='rgba(255,255,255,.93)'; rr(W-w-8,42,w,24,12); ctx.fill(); ctx.fillStyle='#1d1d1f'; ctx.textAlign='center'; ctx.fillText(t,W-w/2-8,58);}
  // monitores: mochila (si se ve) y variables
  const mons=[];
  const showInv=level.showInv||(GAMES.mina.worlds[level.world]||{}).showInv;
  if(showInv) for(const p of players){const pre=players.length>1?`J${p.i+1} `:''; mons.push([pre+'🎒',`🪨${p.inv.piedra} 🪵${p.inv.madera} ⛓️${p.inv.hierro} 💎${p.inv.gema}${p.pico?' ⛏️':''}`,MCOL[p.i]]);}
  else if(level.hideInv) mons.push(['🎒 mochila','pantalla rota','#8e8e93']);
  if(level.energy) mons.push(['🔋 batería','???','#8e8e93']);
  for(const v of mnUsedVars()) mons.push([v,fmtNum(runVars[v]??0),'#ff8c1a']);
  let my=H-32-(mons.length-1)*27;
  for(const [l,v,c] of mons){hbMonitor(8,my,l,v,c); my+=27;}
  const gt=mnGoalText();
  ctx.font='bold 13px system-ui'; const gw=ctx.measureText('🎯 '+gt).width+24;
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(W-gw-8,8,gw,28,14); ctx.fill();
  ctx.fillStyle='#1d1d1f'; ctx.textAlign='center'; ctx.fillText('🎯 '+gt,W-gw/2-8,27);
  if(!playing&&!won){
    ctx.fillStyle='rgba(20,24,40,.55)'; rr(W/2-210,H/2-34,420,68,20); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('▶ Pulsa «Jugar» para probar tu programa',W/2,H/2+7);
  }
}
let _mnDark=null;
function mnDarkCanvas(){if(!_mnDark){_mnDark=document.createElement('canvas'); _mnDark.width=W*DPR; _mnDark.height=H*DPR;} return _mnDark;}
let _mvT=-1,_mv=[];
function mnUsedVars(){
  if(_mvT===frame) return _mv; _mvT=frame;
  const set=new Set(level.vars||[]);
  const walk=b=>{if(!b) return; if(b.type&&b.type.startsWith('v_')&&b.args.v) set.add(b.args.v); walk(b.cond); if(b.argBlocks) for(const k in b.argBlocks) walk(b.argBlocks[k]); (b.body||[]).forEach(walk); (b.body2||[]).forEach(walk);};
  for(const p of players) for(const st of stacksOf(p.i)) st.blocks.forEach(walk);
  _mv=[...set]; return _mv;
}
