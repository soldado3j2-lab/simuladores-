"use strict";
/* =========================================================
   BRAWL BOTS (10.º EGB)
   Mapa: # muro  b arbusto  a base azul (aparición)  e aparición roja
         H curación azul  h curación roja  g gema  G mina de gemas
         d muñeco de práctica  t torreta
   ========================================================= */
const BWORLDS={
  entreno:{kind:'brawl',n:1,persist:false,name:'Entrenamiento',color:'#5e5ce6',desc:'Controla tu robot con el teclado: moverte, lanzar orbes y esquivar'},
  arena:{kind:'brawl',n:2,name:'La arena',color:'#bf5af2',desc:'Tu robot pelea solo: sensores, distancias y decisiones'},
  liga:{kind:'brawl',n:3,name:'La liga',color:'#ff375f',desc:'Equipos de 3: mensajes y bloques propios'},
  pareja:{kind:'brawl',n:4,name:'Juego en pareja',color:'#30b0c7',desc:'Dos jugadores, dos programas: misiones en equipo, duelo y 2 contra 2'},
};
const BROW=n=>'#'+rp('.',n)+'#';
const ARENA=[rp('#',20),'#HH'+rp('.',6)+'bb'+rp('.',6)+'hh#','#a'+rp('.',16)+'e#','#'+rp('.',5)+'##'+rp('.',4)+'##'+rp('.',5)+'#','#'+rp('.',5)+'#'+rp('.',6)+'#'+rp('.',5)+'#','#a'+rp('.',7)+'G'+rp('.',8)+'e#',
  '#'+rp('.',8)+'bb'+rp('.',8)+'#','#'+rp('.',5)+'#'+rp('.',6)+'#'+rp('.',5)+'#','#'+rp('.',5)+'##'+rp('.',4)+'##'+rp('.',5)+'#','#a'+rp('.',16)+'e#','#HH'+rp('.',6)+'bb'+rp('.',6)+'hh#',rp('#',20)];
// mapas de duelo: se escribe la mitad izquierda y se refleja (a↔e, H↔h) para que sea justo para los dos
const BSWAP={a:'e',e:'a',H:'h',h:'H'};
const espejo=filas=>filas.map(f=>f+[...f].reverse().map(c=>BSWAP[c]||c).join(''));
const ARENA2=espejo(['##########','#H........','#.a...#...','#.....#...','#...b.....','#a.....##.','#.......b.','#...#.....','#...#..a..','#.........','#H........','##########']);
const ARENA3=espejo(['##########','#H.......b','#..a.....b','#...##....','#...#.....','#........#','#........#','#...#.....','#...##....','#..a......','#H........','##########']);
// arena partida en dos: el Jugador 1 pelea a la izquierda y el Jugador 2 a la derecha (los dos programas son necesarios)
const SP=(l,r)=>'#'+l+'##'+r+'#';
const PARTIDA=[rp('#',20),SP('H.......','.......H'),SP('.a......','......a.'),SP('........','........'),SP('...##...','...##...'),SP('.....e..','..e.....'),SP('........','........'),SP('..e.....','.....e..'),SP('...##...','...##...'),SP('........','........'),SP('H.......','.......H'),rp('#',20)];
// arena del Guardián (k): los dos robots empiezan del mismo lado
const GUARDIA=[rp('#',20),'#H'+rp('.',17)+'#','#.a'+rp('.',16)+'#',BROW(18),'#'+rp('.',6)+'#'+rp('.',11)+'#','#'+rp('.',12)+'k'+rp('.',5)+'#','#'+rp('.',18)+'#','#'+rp('.',6)+'#'+rp('.',11)+'#',BROW(18),'#.a'+rp('.',16)+'#','#H'+rp('.',17)+'#',rp('#',20)];
const BMOVE=[S(B('tecla',{key:'ArrowRight'}),B('b_mover',{d:'der'})),S(B('tecla',{key:'ArrowLeft'}),B('b_mover',{d:'izq'})),S(B('tecla',{key:'ArrowUp'}),B('b_mover',{d:'arr'})),S(B('tecla',{key:'ArrowDown'}),B('b_mover',{d:'aba'}))];
const BHUNT=[B('sisino',{},[B('b_apuntar',{t:'enemigo'}),B('b_lanzar')],B('op_lt',{a:'',b:6},null,null,null,{a:B('b_dist',{t:'enemigo'})}),[B('b_ir',{t:'enemigo'})])];
const BHUNT_E=[B('sisino',{},[B('b_ir',{t:'base'})],B('op_lt',{a:'',b:40},null,null,null,{a:B('b_energia')}),BHUNT)];
const BSOL_DUELO=[S(B('inicio'),B('siempre',{},BHUNT_E))];
const BMODO=(m)=>B('op_eq',{a:'',b:m},null,null,null,{a:B('v_get',{v:'modo'})});
const BSOL_ESTADOS=[S(B('inicio'),B('v_set',{v:'modo',n:'patrulla'}),B('siempre',{},[
  B('si',{},[B('b_ir',{t:'centro'}),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],B('b_vista',{t:'enemigo'}))],BMODO('patrulla')),
  B('si',{},[...BHUNT,B('si',{},[B('v_set',{v:'modo',n:'huida'})],B('op_lt',{a:'',b:40},null,null,null,{a:B('b_energia')}))],BMODO('ataque')),
  B('si',{},[B('b_ir',{t:'base'}),B('si',{},[B('v_set',{v:'modo',n:'ataque'})],B('op_gt',{a:'',b:90},null,null,null,{a:B('b_energia')}))],BMODO('huida'))]))];
const BLEVELS=[
 {world:'entreno',id:'br1',mode:'gems',goal2:{k:'gems',n:5},title:'Entrenamiento',chips:['eventos','mover en 4 direcciones'],newBlocks:['tecla','b_mover'],players:1,
  goal:'💎 Recoge las 5 gemas de la arena moviendo tu robot con el teclado.',
  explain:'Ahora la arena se ve desde arriba: tu robot se mueve en 4 direcciones. Crea un programa para cada flecha. Mientras mantienes la tecla, el robot se sigue moviendo.',
  hint:'«al presionar tecla →» + «mover → derecha», y lo mismo con ←, ↑ y ↓.',
  sol:[BMOVE],
  map:[rp('#',20),BROW(18),'#.a'+rp('.',6)+'g'+rp('.',6)+'g..#','#'+rp('.',4)+'####'+rp('.',10)+'#',BROW(18),'#...g'+rp('.',6)+'##'+rp('.',6)+'#','#'+rp('.',10)+'##'+rp('.',6)+'#',BROW(18),'#'+rp('.',5)+'g'+rp('.',6)+'####..#','#'+rp('.',14)+'g...#',BROW(18),rp('#',20)]},
 {world:'entreno',id:'br2',mode:'dummies',goal2:{k:'dummies',n:4},title:'¡Lanza orbes!',chips:['lanzar','dirección'],newBlocks:['b_lanzar'],players:1,
  goal:'🎯 Derriba los 4 muñecos de práctica con orbes de energía.',
  explain:'El orbe sale hacia donde <b>mira</b> tu robot, y tu robot mira hacia donde se movió por última vez. Los muros detienen los orbes.',
  hint:'Además de las flechas: «al presionar tecla espacio» + «lanzar orbe». Muévete un poco hacia el muñeco para mirarlo y lanza.',
  sol:[[...BMOVE,S(B('tecla',{key:'Space'}),B('b_lanzar'))]],
  map:[rp('#',20),BROW(18),'#.a'+rp('.',13)+'d..#',BROW(18),'#'+rp('.',8)+'##'+rp('.',8)+'#','#'+rp('.',13)+'d'+rp('.',4)+'#',BROW(18),'#'+rp('.',5)+'d'+rp('.',12)+'#',BROW(18),'#'+rp('.',15)+'d..#',BROW(18),rp('#',20)]},
 {world:'entreno',id:'br3',mode:'gems',goal2:{k:'gems',n:6},title:'Esquiva',chips:['reflejos','planificar'],newBlocks:[],players:1,
  goal:'⚡ Recoge 6 gemas mientras las torretas te disparan. Si pierdes toda tu energía, reapareces en tu base.',
  explain:'Las torretas apuntan a tu robot y disparan cada cierto tiempo. Muévete sin parar y usa los muros para cubrirte. En las casillas con <b>+</b> recuperas energía.',
  hint:'Programa de nuevo tus 4 direcciones. Avanza de muro en muro y espera a que la torreta dispare antes de salir.',
  sol:[BMOVE],
  map:[rp('#',20),'#H'+rp('.',16)+'t#','#.a'+rp('.',4)+'g'+rp('.',6)+'g'+rp('.',4)+'#',BROW(18),'#'+rp('.',6)+'#'+rp('.',11)+'#','#...g'+rp('.',6)+'g'+rp('.',7)+'#','#'+rp('.',12)+'#'+rp('.',5)+'#',BROW(18),'#'+rp('.',8)+'g'+rp('.',4)+'g'+rp('.',4)+'#',BROW(18),'#H'+rp('.',16)+'t#',rp('#',20)]},
 {world:'arena',zone:'robot',noKeys:true,id:'br4',mode:'gems',goal2:{k:'gems',n:8},title:'Piloto automático',chips:['por siempre','ir hacia'],newBlocks:['inicio','siempre','b_ir'],players:1,nFoes:0,
  goal:'🤖 Teclado apagado: programa a tu robot para que recoja 8 gemas él solo.',
  explain:'Desde ahora tu robot pelea solo. «ir hacia gema más cercana» da un paso hacia la gema más próxima; dentro de «por siempre» la persigue sin parar. Lo que programes en «Mi robot» se guarda para las siguientes misiones: ¡es el cerebro de tu robot!',
  hint:'En «Mi robot»: «al hacer clic en ▶» → «por siempre» → «ir hacia 💎 gema más cercana».',
  sol:[[S(B('inicio'),B('siempre',{},[B('b_ir',{t:'gema'})]))]],
  map:ARENA},
 {world:'arena',zone:'robot',noKeys:true,id:'br5',mode:'ko',goal2:{k:'ko',n:3},foeTier:'patrol',nFoes:3,title:'Cazador',chips:['distancia','comparar'],newBlocks:['si','sisino','b_dist','b_apuntar','op_lt','op_gt'],players:1,
  goal:'🔴 Derrota a los 3 robots patrulla.',
  explain:'El sensor «distancia a enemigo» mide en casillas. Los orbes llegan hasta unas 8 casillas. Si el enemigo está cerca, <b>apunta y lanza</b>; si está lejos, <b>acércate</b>. Eso es un <b>si … si no</b> con una comparación.',
  hint:'Cambia el «por siempre» de tu robot: «si distancia a enemigo < 6 entonces apuntar a enemigo + lanzar orbe, si no ir hacia enemigo».',
  sol:[[S(B('inicio'),B('siempre',{},BHUNT))]],
  map:ARENA},
 {world:'arena',zone:'robot',noKeys:true,id:'br6',mode:'ko',goal2:{k:'ko',n:3},foeTier:'hunter',nFoes:3,title:'Supervivencia',chips:['mi energía','retirada'],newBlocks:['b_energia','b_alejar','b_peligro'],players:1,
  goal:'💪 Derrota a los 3 cazadores. Son fuertes: retírate a curarte cuando tengas poca energía.',
  explain:'«mi energía» va de 0 a 100. Un buen robot sabe cuándo retirarse: si su energía es baja, vuelve a la base (las casillas con <b>+</b>) y se cura antes de volver a pelear.',
  hint:'Pon tu cazador dentro de un «si … si no»: «si mi energía < 40 entonces ir hacia mi base, si no (lo de cazar)».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('b_ir',{t:'base'})],B('op_lt',{a:'',b:40},null,null,null,{a:B('b_energia')}),BHUNT)]))]],
  map:ARENA},
 {world:'liga',zone:'robot',noKeys:true,id:'br7',mode:'ko',goal2:{k:'ko',n:3},foeTier:'hunter',nFoes:3,team:3,title:'Equipo',chips:['mensajes','3 contra 3'],newBlocks:['msg_send','msg_hat','b_vista','op_and'],players:1,
  goal:'🤝 Tu equipo de 3 robots contra 3 cazadores. Los 3 robots usan tu mismo programa.',
  explain:'Con «enviar mensaje» un robot avisa a todo su equipo, y «al recibir» hace que los demás reaccionen. Por ejemplo: cuando uno tenga poca energía, pide ayuda y los otros van hacia él.',
  hint:'Agrega a tu programa: «si mi energía < 30 entonces enviar mensaje ayuda». Y un programa nuevo: «al recibir ayuda» → «repetir 40 veces: ir hacia aliado».',
  sol:[[S(B('inicio'),B('siempre',{},[B('si',{},[B('msg_send',{m:'ayuda'})],B('op_lt',{a:'',b:30},null,null,null,{a:B('b_energia')})),B('sisino',{},[B('b_ir',{t:'base'})],B('op_lt',{a:'',b:40},null,null,null,{a:B('b_energia')}),BHUNT)])),S(B('msg_hat',{m:'ayuda'}),B('repetir',{n:40},[B('b_ir',{t:'aliado'})]))]],
  map:ARENA},
 {world:'liga',zone:'robot',noKeys:true,id:'br8',mode:'ko',goal2:{k:'ko',n:3},foeTier:'smart',nFoes:3,team:3,title:'Mis bloques',chips:['funciones','súper'],newBlocks:['f_def','f_call','b_super','b_superok'],players:1,
  goal:'🏆 Final de la liga: vence a 3 robots inteligentes usando tus propios bloques.',
  explain:'Un programa largo se ordena en <b>bloques propios</b>: «definir atacar» guarda una receta y el bloque «atacar» la usa donde quieras. Además, cada 3 golpes tu robot carga un <b>súper</b> que lanza orbes en todas direcciones.',
  hint:'Crea «definir atacar» (con el cazador) y «definir huir» (ir hacia mi base). En el «por siempre»: «si mi energía < 40 entonces huir si no atacar», y «si ¿súper lista? y distancia a enemigo < 4 entonces usar súper».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('f_call',{name:'huir'})],B('op_lt',{a:'',b:40},null,null,null,{a:B('b_energia')}),[B('f_call',{name:'atacar'})]),B('si',{},[B('b_super')],B('op_and',{},null,null,null,{a:B('b_superok'),b:B('op_lt',{a:'',b:4},null,null,null,{a:B('b_dist',{t:'enemigo'})})}))])),S(B('f_def',{name:'atacar'}),...BHUNT),S(B('f_def',{name:'huir'}),B('b_ir',{t:'base'}))]],
  map:ARENA},
 /* --- Juego en pareja (plan de diciembre 2026): dos jugadores, dos programas (pestañas Jugador 1 y Jugador 2) --- */
 {world:'pareja',zone:'robot',noKeys:true,id:'bp1',mode:'ko',goal2:{k:'ko',n:4},foeTier:'patrol',nFoes:4,players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],title:'Dos cerebros',chips:['dos programas','repaso: distancia'],newBlocks:[],
  goal:'🤝 La arena está partida en dos. Cada jugador programa su robot: derroten a los 4 robots patrulla, 2 en cada lado.',
  explain:'Desde ahora juegan <b>de a dos</b>: cada uno tiene su pestaña y su robot. Un muro parte la arena: ningún robot puede ayudar al otro, así que <b>los dos programas tienen que funcionar</b>. Pasen el teclado por turnos: primero programa el Jugador 1 y después el Jugador 2.',
  hint:'Cada jugador, en su pestaña: «al hacer clic en ▶» → «por siempre» → «si distancia a enemigo < 6 entonces apuntar + lanzar, si no ir hacia enemigo».',
  sol:[BSOL_DUELO,BSOL_DUELO],
  map:PARTIDA},
 {world:'pareja',zone:'robot',noKeys:true,id:'bp2',mode:'ko',goal2:{k:'ko',n:1},foeTier:'guard',nFoes:0,players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],title:'Distrae y ataca',chips:['roles','mensajes entre jugadores'],newBlocks:[],
  goal:'🛡️ El Guardián tiene un escudo por delante y siempre mira al robot más cercano. Uno lo distrae y el otro lo ataca por la espalda.',
  explain:'Los orbes que llegan por delante del Guardián rebotan en su escudo. Por eso cada robot necesita un <b>rol</b> distinto: el Jugador 1 se acerca y lo distrae, y cuando el Guardián lo mira <b>envía un mensaje</b>. El Jugador 2 <b>lo recibe</b> y va a la <b>espalda del enemigo</b> a atacar.',
  hint:'Jugador 1: «por siempre» → «si distancia a enemigo < 5 entonces enviar mensaje atacar + apuntar + lanzar, si no ir hacia enemigo». Jugador 2: «al recibir atacar» → «repetir 30 veces: ir hacia espalda del enemigo, apuntar a enemigo, lanzar orbe».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('msg_send',{m:'atacar'}),B('b_apuntar',{t:'enemigo'}),B('b_lanzar')],B('op_lt',{a:'',b:5},null,null,null,{a:B('b_dist',{t:'enemigo'})}),[B('b_ir',{t:'enemigo'})])]))],
       [S(B('msg_hat',{m:'atacar'}),B('repetir',{n:30},[B('b_ir',{t:'espalda'}),B('b_apuntar',{t:'enemigo'}),B('b_lanzar')]))]],
  map:GUARDIA},
 {world:'pareja',zone:'robot',noKeys:true,id:'bp3',mode:'ko',goal2:{k:'ko',n:3},foeTier:'smart',nFoes:3,players:2,tabs:['🟦 Jugador 1','🟦 Jugador 2'],vars:['modo'],title:'El modo del robot',chips:['máquina de estados','variable «modo»'],newBlocks:['v_set','v_get','op_eq'],
  goal:'🧠 Dos contra tres robots inteligentes. Usen una variable «modo» para que cada robot sepa si patrulla, ataca o huye. Derroten a los 3.',
  explain:'Un robot de verdad trabaja por <b>estados</b>: guarda en una variable lo que está haciendo («patrulla», «ataque» o «huida») y solo cambia cuando pasa algo. Cada robot tiene <b>su propia</b> variable «modo» y la muestra debajo de él, así ven en qué estado está.',
  hint:'«fijar modo a patrulla». En el «por siempre», un «si» por estado. Patrulla: ir al centro y, si ve un enemigo, fijar modo a ataque. Ataque: cazar y, si mi energía < 40, fijar modo a huida. Huida: ir a la base y, si mi energía > 90, fijar modo a ataque.',
  sol:[BSOL_ESTADOS,BSOL_ESTADOS],
  map:ARENA},
 {world:'pareja',zone:'robot',noKeys:true,id:'bp4',mode:'duel',duel:true,players:2,team:1,tabs:['🟦 Jugador 1','🟥 Jugador 2'],maps:[ARENA,ARENA2,ARENA3],title:'Duelo 1 contra 1',chips:['duelo de programas','estrategia'],newBlocks:[],
  goal:'⚔️ Duelo al mejor de 3 rondas: cada jugador programa su robot y pelean solos. En cada ronda no hay reaparición.',
  explain:'Aquí gana <b>el mejor programa</b>, no los dedos más rápidos. Cada uno arma su programa en su pestaña, pulsan ▶ y miran. Cada ronda es en una arena distinta. Si el Jugador 2 no tiene programa, juega el <b>🤖 robot de práctica</b>.',
  hint:'Mezcla todo lo que sabes: cazar, retirarte con poca energía y esquivar con «¿orbe enemigo cerca?» + «alejarse de enemigo». Después cambien de pestaña y mejoren su programa para la revancha.',
  sol:[BSOL_DUELO,BSOL_DUELO],
  map:ARENA},
 {world:'pareja',zone:'robot',noKeys:true,id:'bp5',mode:'duel',duel:true,players:2,team:2,tabs:['🟦 Jugador 1','🟥 Jugador 2'],maps:[ARENA2,ARENA3,ARENA],title:'2 contra 2',chips:['equipo','mensajes','estrategia'],newBlocks:[],
  goal:'👥 Cada jugador programa una pareja de robots (los dos usan su programa). Mejor de 3 rondas.',
  explain:'Tus dos robots corren el mismo programa, pero cada uno ve cosas distintas. Con <b>mensajes</b> se pueden coordinar: «ayuda» cuando uno tiene poca energía, «atacar» cuando ven al rival. Ordena tu estrategia en <b>bloques propios</b>.',
  hint:'Usa tu programa del duelo y agrega: «si mi energía < 30 entonces enviar mensaje ayuda» y «al recibir ayuda → repetir 40 veces: ir hacia aliado».',
  sol:[BSOL_DUELO,BSOL_DUELO],
  map:ARENA2},
];
(function(){const learned=new Set(); for(const lv of BLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();
const BFREE={world:'liga',id:'blibre',title:'Modo batalla',free:true,battle:true,zone:'robot',noKeys:true,mode:'battle',team:3,nFoes:3,chips:['batalla'],newBlocks:[],players:1,
  blocks:[...new Set([...BLEVELS.flatMap(l=>l.newBlocks),'repetir','esperar','sisino','op_or','op_not','op_add','op_sub','op_mul','op_rand','op_eq','v_set','v_chg','v_get','b_gemas','decir'])].filter(t=>t!=='tecla'),
  goal:'⚔️ Batalla 3 contra 3: el primer equipo en lograr 5 derribos gana. Tienes 2 minutos.',
  explain:'Elige un rival programado por el profe y prueba tu mejor estrategia. Los robots reaparecen en su base.',
  hint:'Usa el programa de tu liga y mejóralo: retirarse a tiempo, usar el súper y pedir ayuda hacen la diferencia.',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('b_ir',{t:'base'})],B('op_lt',{a:'',b:40},null,null,null,{a:B('b_energia')}),BHUNT)]))]],
  map:ARENA};
const RIVALS=[['patrol','🙂 Fácil'],['hunter','😠 Medio'],['smart','🤖 Difícil'],['profe','👨‍🏫 Profe']];
const BTARGETS=[['enemigo','🔴 enemigo más cercano'],['gema','💎 gema más cercana'],['aliado','🔵 aliado más cercano'],['base','🏠 mi base'],['centro','🎯 centro'],['espalda','🔙 espalda del enemigo']];
const MSGS=[['ayuda','ayuda'],['atacar','atacar'],['reagrupar','reagrupar'],['vamos','vamos'],['listo','listo']];

const BR={grid:[],cols:20,rows:12,foes:[],orbs:[],gems:[],mines:[],dummies:[],turrets:[],score:{blue:0,red:0},gemsGot:0,ko:0,time:0,spawnB:[],spawnR:[],healB:[],healR:[],bg:null};
const brSolid=(c,r)=>c<0||r<0||c>=BR.cols||r>=BR.rows||BR.grid[r][c]==='#';
function brMkBot(team,x,y,i,tier){return {team,i,x,y,r:14,hp:100,max:100,facing:team==='blue'?0:Math.PI,dx:0,mvx:0,mvy:0,aimT:0,cd:0,charge:0,alive:true,respawnT:0,sx:x,sy:y,msgs:new Set(),bubble:'',bubbleT:0,tier,t:0,wp:null,w:28,h:28,held:null,depth:0,vars:{},ox:x,oy:y,lvx:0,lvy:0};}
function brLoad(lv,sigueRonda){
  if(!sigueRonda) BR.ronda={n:0,blue:0,red:0,fin:0,gana:null};
  const mapa=lv.maps?lv.maps[BR.ronda.n%lv.maps.length]:lv.map;
  const g=mapa.map(r=>r.split('')); BR.grid=g; BR.cols=g[0].length; BR.rows=g.length; GW=BR.cols;
  BR.foes=[];BR.orbs=[];BR.gems=[];BR.mines=[];BR.dummies=[];BR.turrets=[];BR.score={blue:0,red:0};BR.gemsGot=0;BR.ko=0;BR.time=0;
  BR.spawnB=[];BR.spawnR=[];BR.healB=[];BR.healR=[]; BR.perdio=false;
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0;
  for(let r=0;r<BR.rows;r++)for(let c=0;c<BR.cols;c++){
    const ch=g[r][c], cx=c*T+T/2, cy=r*T+T/2;
    if(ch==='a') BR.spawnB.push([cx,cy]); else if(ch==='e') BR.spawnR.push([cx,cy]);
    else if(ch==='H') BR.healB.push([c,r]); else if(ch==='h') BR.healR.push([c,r]);
    else if(ch==='g') BR.gems.push({x:cx,y:cy});
    else if(ch==='G') BR.mines.push({x:cx,y:cy});
    else if(ch==='d') BR.dummies.push({x:cx,y:cy,hp:50,alive:true,hit:0});
    else if(ch==='t') BR.turrets.push({x:cx,y:cy,cd:60+BR.turrets.length*35,ang:Math.PI});
    else if(ch==='k'){const f=brMkBot('red',cx,cy,-1,'guard'); f.guard=true; f.hp=f.max=300; f.r=22; f.name='Guardián'; BR.foes.push(f);}
    if('aeHhgGdtk'.includes(ch)) g[r][c]='.';
  }
  brRegiones();
  if(lv.duel){
    // duelo: el Jugador 1 (azul) contra el Jugador 2 (rojo); cada uno con «team» robots que usan su programa
    const n=lv.team||1, md=typeof duRival==='function'?duRival():'j2', otro=md==='otro'&&(robotOf()[2]||[]).length>0, sinJ2=!otro&&(md==='practica'||!brTienePrograma(1));
    const nomOtro=otro?duNombre().slice(0,14)||'Rival':'';
    for(let k=0;k<n;k++){const [x,y]=BR.spawnB[k]||[60,60]; const b=brMkBot('blue',x,y,0); b.name=n>1?'J1·'+(k+1):'J1'; players.push(b);}
    for(let k=0;k<n;k++){const [x,y]=BR.spawnR[k]||[W-60,60]; const b=brMkBot('red',x,y,otro?2:1,sinJ2?'hunter':null); b.facing=Math.PI; b.name=otro?nomOtro+(n>1?' '+(k+1):''):(n>1?'J2·'+(k+1):'J2')+(sinJ2?' 🤖':''); if(sinJ2) b.practica=true; if(otro) b.otro=true; players.push(b);}
    BR.bg=brMakeBg(); return;
  }
  const nB=lv.team||1;
  if((lv.players||1)>1){ for(let i=0;i<lv.players;i++){const [x,y]=BR.spawnB[i]||[60,60]; const b=brMkBot('blue',x,y,i); b.name='J'+(i+1); b.col2=i>0; players.push(b);} }
  else for(let k=0;k<Math.min(nB,BR.spawnB.length||1);k++){const [x,y]=BR.spawnB[k]||[60,60]; players.push(brMkBot('blue',x,y,0));}
  if((lv.players||1)<2) players.forEach((p,k)=>p.name=nB>1?'A'+(k+1):'');
  const tier=lv.battle?(store.rival||'patrol'):lv.foeTier;
  for(let k=0;k<Math.min(lv.nFoes||0,BR.spawnR.length);k++){const [x,y]=BR.spawnR[k]; const f=brMkBot('red',x,y,-1,tier); if(tier==='patrol'){f.hp=f.max=75;} if(tier==='profe'){f.hp=f.max=110;} f.name='R'+(k+1); BR.foes.push(f);}
  for(const m of BR.mines) BR.gems.push({x:m.x,y:m.y});
  if(lv.hpIni) for(const p of players) p.hp=lv.hpIni;
  if(lv.foeHp) for(const f of BR.foes) f.hp=f.max=lv.foeHp;
  BR.bg=brMakeBg();
}
const brAll=()=>[...players,...BR.foes];
const brTeamOf=b=>brAll().filter(o=>o.team===b.team);
const brOpp=b=>brAll().filter(o=>o.team!==b.team);
const brTienePrograma=i=>(robotOf()[i]||[]).length+((store.code[level&&level.id]||[])[i]||[]).length>0;
// regiones: zonas de la arena unidas por casillas libres (en la arena partida hay dos); los robots buscan lo de su zona
function brRegiones(){
  BR.reg=BR.grid.map(f=>f.map(()=>-1)); let id=0;
  for(let r=0;r<BR.rows;r++)for(let c=0;c<BR.cols;c++){ if(brSolid(c,r)||BR.reg[r][c]>=0) continue;
    const q=[[c,r]]; BR.reg[r][c]=id;
    while(q.length){const [x,y]=q.pop(); for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy; if(!brSolid(nx,ny)&&BR.reg[ny][nx]<0){BR.reg[ny][nx]=id;q.push([nx,ny]);}}}
    id++; }
}
const brReg=o=>{const c=Math.floor(o.x/T), r=Math.floor(o.y/T); return BR.reg&&BR.reg[r]&&BR.reg[r][c]!==undefined?BR.reg[r][c]:-1;};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function brNearest(b,list){let best=null,bd=1e9; const rb=brReg(b); for(const o of list){if(o===b||o.alive===false) continue; const d=dist(b,o)+(brReg(o)!==rb?1e5:0); if(d<bd){bd=d;best=o;}} return best;}
function brTarget(b,t){
  if(t==='enemigo') return brNearest(b,[...brOpp(b),...(b.team==='blue'?BR.dummies.filter(d=>d.alive):[])]);
  if(t==='gema') return brNearest(b,BR.gems);
  if(t==='aliado') return brNearest(b,brTeamOf(b));
  if(t==='base'){const H=b.team==='blue'?BR.healB:BR.healR; if(H.length){let best=null,bd=1e9; for(const [c,r] of H){const o={x:c*T+T/2,y:r*T+T/2}; const d=dist(b,o); if(d<bd){bd=d;best=o;}} return best;} return {x:b.sx,y:b.sy};}
  if(t==='centro') return {x:BR.cols*T/2,y:BR.rows*T/2};
  if(t==='espalda'){ const e=brNearest(b,brOpp(b)); if(!e) return null;
    for(const k of [3,2.5,2,1.5]){const x=e.x-Math.cos(e.facing)*k*T, y=e.y-Math.sin(e.facing)*k*T; if(!brSolid(Math.floor(x/T),Math.floor(y/T))) return {x,y};}
    return e; }
  return null;
}
function brLos(a,b){const d=dist(a,b), n=Math.ceil(d/10); for(let k=1;k<n;k++){const x=a.x+(b.x-a.x)*k/n, y=a.y+(b.y-a.y)*k/n; if(brSolid(Math.floor(x/T),Math.floor(y/T))) return false;} return true;}
function brMoveBot(b,vx,vy){
  const sp=Math.hypot(vx,vy), max=3.2; if(sp>max){vx=vx/sp*max; vy=vy/sp*max;}
  const hit=(x,y)=>{const R=12; for(const [ox,oy] of [[-R,-R],[R,-R],[-R,R],[R,R]]) if(brSolid(Math.floor((x+ox)/T),Math.floor((y+oy)/T))) return true; return false;};
  let movedX=false,movedY=false;
  if(vx&&!hit(b.x+vx,b.y)){b.x+=vx;movedX=true;}
  if(vy&&!hit(b.x,b.y+vy)){b.y+=vy;movedY=true;}
  if(!movedX&&!movedY&&(vx||vy)){ const px=-vy, py=vx; for(const s of [1,-1]){ if(!hit(b.x+px*s*0.8,b.y+py*s*0.8)){b.x+=px*s*0.8;b.y+=py*s*0.8;break;} } }
}
function brPath(b,o){
  const sc=Math.floor(b.x/T), sr=Math.floor(b.y/T), tc=Math.floor(o.x/T), tr=Math.floor(o.y/T);
  if(sc===tc&&sr===tr) return o;
  const key=(c,r)=>r*BR.cols+c, prev=new Map([[key(sc,sr),-1]]), q=[[sc,sr]];
  let found=false;
  while(q.length){const [c,r]=q.shift(); if(c===tc&&r===tr){found=true;break;}
    for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const nc=c+dc,nr=r+dr,k=key(nc,nr); if(prev.has(k)||brSolid(nc,nr)) continue; if(dc&&dr&&(brSolid(c+dc,r)||brSolid(c,r+dr))) continue; prev.set(k,key(c,r)); q.push([nc,nr]);}}
  if(!found) return o;
  let k=key(tc,tr), step=k;
  while(prev.get(k)!==-1&&prev.get(k)!==undefined){step=k; k=prev.get(k);}
  return {x:(step%BR.cols)*T+T/2,y:Math.floor(step/BR.cols)*T+T/2};
}
function brToward(b,o,sp,away){ if(!o) return; if(!away&&!brLos(b,o)){ if(!b.pathT||b.pathT<lt||!b.wpt){b.wpt=brPath(b,o);b.pathT=lt+8;} o=b.wpt; } let vx=o.x-b.x, vy=o.y-b.y; const d=Math.hypot(vx,vy); if(d<2) return; vx/=d; vy/=d; if(away){vx=-vx;vy=-vy;} b.mvx+=vx*sp; b.mvy+=vy*sp; }
function brFire(b,ang,dmg,speed){
  b.orbCount=(b.orbCount||0)+1;
  BR.orbs.push({x:b.x+Math.cos(ang)*16,y:b.y+Math.sin(ang)*16,vx:Math.cos(ang)*(speed||7),vy:Math.sin(ang)*(speed||7),team:b.team,dmg:dmg||25,life:46,owner:b});
}
function brHurt(v,dmg,src){
  if(v.alive===false||v.inv>0) return;
  v.hp-=dmg; v.hit=8; burst(v.x,v.y,v.team==='red'?'#ff453a':'#0a84ff',6,2);
  if(src&&src.charge!==undefined) src.charge=Math.min(3,src.charge+1);
  if(v.hp<=0){
    v.alive=false; v.respawnT=150; burst(v.x,v.y,'#ffd60a',22,4); sfx('pop');
    if(v.team==='red'){BR.ko++; BR.score.blue++;} else if(v.team==='blue'){BR.score.red++;}
  } else sfx('hit');
}
function* brAct(p,b){
  const sp=2.8;
  switch(b.type){
    case 'b_mover': {const v={der:[1,0],izq:[-1,0],arr:[0,-1],aba:[0,1]}[b.args.d]||[1,0]; p.mvx+=v[0]*3; p.mvy+=v[1]*3; break;}
    case 'b_ir': brToward(p,brTarget(p,b.args.t),sp,false); break;
    case 'b_alejar': brToward(p,brTarget(p,b.args.t),sp,true); break;
    case 'b_apuntar': {const o=brTarget(p,b.args.t); if(o){p.facing=Math.atan2(o.y-p.y,o.x-p.x); p.aimT=12;} break;}
    case 'b_lanzar': if(p.cd<=0&&p.alive){brFire(p,p.facing); p.cd=28; sfx('jump');} break;
    case 'b_super': if(p.charge>=3&&p.alive){for(let k=0;k<8;k++) brFire(p,p.facing+k*Math.PI/4,30,6.5); p.charge=0; shakeAmt=6; sfx('win');} break;
  }
}
function brCond(p,c){
  switch(c.type){
    case 'b_vista': {const o=brTarget(p,c.args.t); return !!o&&dist(p,o)<8*T&&brLos(p,o);}
    case 'b_superok': return p.charge>=3;
    case 'b_peligro': return BR.orbs.some(o=>o.team!==p.team&&Math.hypot(o.x-p.x,o.y-p.y)<90&&((p.x-o.x)*o.vx+(p.y-o.y)*o.vy)>0);
  }
  return false;
}
function brRep(p,r){
  switch(r.type){
    case 'b_dist': {const o=brTarget(p,r.args.t); return o?Math.round(dist(p,o)/T*10)/10:99;}
    case 'b_energia': return Math.max(0,Math.round(p.hp));
    case 'b_gemas': return BR.gemsGot;
  }
  return 0;
}
function brFoeAI(f){
  if(!f.alive) return;
  f.t++; const tg=brNearest(f,brOpp(f).filter(o=>!o.guard));
  const fast=f.tier==='profe';
  if(f.guard){   // Guardián: no se mueve, gira despacio hacia el robot más cercano y dispara a quien mira
    if(!tg) return; const want=Math.atan2(tg.y-f.y,tg.x-f.x); let da=want-f.facing; while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI;
    f.facing+=Math.max(-0.035,Math.min(0.035,da)); f.aimT=2;
    if(f.cd<=0&&Math.abs(da)<0.35&&brLos(f,tg)){brFire(f,f.facing,30,5.5); f.cd=70;}
    return;
  }
  if(f.tier==='patrol'){
    const rf=brReg(f);
    if(!f.wp||dist(f,f.wp)<10||f.t%200===0){let tries=0; do{f.wp={x:(2+Math.random()*(BR.cols-4))*T,y:(1.5+Math.random()*(BR.rows-3))*T};}while((brSolid(Math.floor(f.wp.x/T),Math.floor(f.wp.y/T))||brReg(f.wp)!==rf)&&tries++<40);}
    brToward(f,f.wp,1.6,false);
    if(tg&&dist(f,tg)<5*T&&brLos(f,tg)){f.facing=Math.atan2(tg.y-f.y,tg.x-f.x)+(Math.random()-.5)*0.5; f.aimT=10; if(f.cd<=0){brFire(f,f.facing);f.cd=90;}}
    return;
  }
  const smart=f.tier==='smart'||fast;
  if(smart&&f.hp<(fast?50:35)) f.retreat=true; if(f.retreat&&f.hp>=f.max*0.85) f.retreat=false;
  if(f.retreat){brToward(f,brTarget(f,'base'),2.6,false);}
  else if(tg){
    const d=dist(f,tg);
    if(d>4.2*T||!brLos(f,tg)) brToward(f,tg,smart?2.5:2.1,false);
    else {const a=Math.atan2(tg.y-f.y,tg.x-f.x)+Math.PI/2*(Math.floor(f.t/90)%2?1:-1); f.mvx+=Math.cos(a)*1.4; f.mvy+=Math.sin(a)*1.4;}
    if(d<6.5*T&&brLos(f,tg)){
      // el Profe apunta adonde VA a estar el robot (se adelanta a su movimiento)
      const tt=fast?d/7:0, px=tg.x+(tg.lvx||0)*tt, py=tg.y+(tg.lvy||0)*tt;
      f.facing=Math.atan2(py-f.y,px-f.x)+(Math.random()-.5)*(fast?0.05:smart?0.14:0.22); f.aimT=10; if(f.cd<=0){brFire(f,f.facing);f.cd=fast?38:smart?52:60;}}
    if(smart&&f.charge>=3&&d<(fast?4.5:3.5)*T){for(let k=0;k<8;k++) brFire(f,k*Math.PI/4,30,6.5); f.charge=0;}
  }
  if(smart){const o=BR.orbs.find(o=>o.team!==f.team&&Math.hypot(o.x-f.x,o.y-f.y)<(fast?110:80)); if(o){const a=Math.atan2(o.vy,o.vx)+Math.PI/2; f.mvx+=Math.cos(a)*(fast?3:2); f.mvy+=Math.sin(a)*(fast?3:2);}}
}
function brUpdate(){
  lt++; BR.time++;
  if(BR.perdio) return;
  if(level.duel&&BR.ronda.fin>0){ brEntreRondas(); return; }
  for(const b of brAll()){b.mvx=0;b.mvy=0; if(b.escudoT>0)b.escudoT--; if(b.inv>0)b.inv--; if(b.cd>0)b.cd--; if(b.aimT>0)b.aimT--; if(b.hit>0)b.hit--; if(b.bubbleT>0)b.bubbleT--;}
  runPrograms();
  for(const f of BR.foes) brFoeAI(f);
  for(const p of players) if(p.practica) brFoeAI(p);   // robot de práctica (el Jugador 2 sin programa)
  for(const b of brAll()){
    if(!b.alive&&level.sinReaparecer&&b.team==='blue'){ brPerder('🔌 Tu robot se quedó sin energía y se apagó. En este ejercicio no hay reaparición: mejora el programa para que se cuide.'); return; }
    if(!b.alive){ if(!level.duel&&(b.team==='blue'||level.mode==='battle')){ if(--b.respawnT<=0){b.alive=true;b.hp=b.max;b.x=b.sx;b.y=b.sy;b.charge=0;b.inv=75;} } continue; }
    if(b.mvx||b.mvy){ brMoveBot(b,b.mvx,b.mvy); if(b.aimT<=0) b.facing=Math.atan2(b.mvy,b.mvx); }
    b.lvx=b.x-b.ox; b.lvy=b.y-b.oy; b.ox=b.x; b.oy=b.y;
    const H=b.team==='blue'?BR.healB:BR.healR; const c=Math.floor(b.x/T), r=Math.floor(b.y/T);
    if(H.some(([hc,hr])=>hc===c&&hr===r)&&b.hp<b.max){b.hp=Math.min(b.max,b.hp+0.7); if(lt%10===0) parts.push({x:b.x+(Math.random()-.5)*20,y:b.y,vx:0,vy:-1,life:20,color:'#30d158',size:3});}
    if(b.team==='blue') for(let k=BR.gems.length-1;k>=0;k--){const gm=BR.gems[k]; if(Math.hypot(gm.x-b.x,gm.y-b.y)<22){BR.gems.splice(k,1);BR.gemsGot++;burst(gm.x,gm.y,'#bf5af2',10,2);sfx('star');}}
  }
  for(const m of BR.mines) if(lt%110===0&&BR.gems.length<4){for(let tries=0;tries<10;tries++){const a=Math.random()*Math.PI*2,rd=(1+Math.random()*2.5)*T,x=m.x+Math.cos(a)*rd,y=m.y+Math.sin(a)*rd; if(!brSolid(Math.floor(x/T),Math.floor(y/T))){BR.gems.push({x,y});break;}}}
  for(const tu of BR.turrets){ const tg=brNearest(tu,players); if(tg){tu.ang=Math.atan2(tg.y-tu.y,tg.x-tu.x);} if(--tu.cd<=0){ if(tg&&brLos(tu,tg)) BR.orbs.push({x:tu.x+Math.cos(tu.ang)*18,y:tu.y+Math.sin(tu.ang)*18,vx:Math.cos(tu.ang)*5,vy:Math.sin(tu.ang)*5,team:'red',dmg:34,life:90,owner:null}); tu.cd=level.torretaCd||75; } }
  for(const o of BR.orbs){
    o.x+=o.vx; o.y+=o.vy; o.life--;
    if(brSolid(Math.floor(o.x/T),Math.floor(o.y/T))){o.dead=true; burst(o.x,o.y,o.team==='blue'?'#64d2ff':'#ff6961',5,1.5); continue;}
    for(const v of brAll()) if(v.alive&&v.team!==o.team&&Math.hypot(v.x-o.x,v.y-o.y)<v.r+6){
      // escudo del Guardián: lo que llega por delante rebota
      if(v.guard&&Math.cos(Math.atan2(o.y-v.y,o.x-v.x)-v.facing)>0){o.dead=true; burst(o.x,o.y,'#ffd60a',6,2); v.escudoT=10; sfx('hit'); break;}
      brHurt(v,o.dmg,o.owner);o.dead=true;break;}
    if(!o.dead&&o.team==='blue') for(const d of BR.dummies) if(d.alive&&Math.hypot(d.x-o.x,d.y-o.y)<20){d.hp-=o.dmg; d.hit=8; o.dead=true; if(d.hp<=0){d.alive=false;BR.ko++;burst(d.x,d.y,'#ffd60a',18,4);sfx('pop');} else sfx('hit'); break;}
    if(o.life<=0) o.dead=true;
  }
  BR.orbs=BR.orbs.filter(o=>!o.dead);
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.05;q.life--;}
  parts=parts.filter(q=>q.life>0);
  if(won) return;
  if(level.duel){ brRevisarRonda(); return; }
  const g=brGoal();
  if(g.done){brWin();return;}
  if(level.mode==='battle'&&(BR.score.red>=5||BR.time>=120*60)){
    if(BR.score.blue>BR.score.red){brWin();return;}
    won=true; playing=false; updatePlayBtn(); setGlow(new Set());
    modal(`<h3>${BR.score.blue===BR.score.red?'🤝 Empate':'😵 Ganó el equipo rojo'}</h3><p>Marcador ${BR.score.blue} – ${BR.score.red}. Mejora la estrategia de tu robot y vuelve a intentarlo.</p>`,[['Revancha','big',()=>{closeModal();stopGame();}]]);
  }
}
/* --- duelo por rondas (mejor de 3) --- */
const DUELO_SEG=45;
function brRevisarRonda(){
  const R=BR.ronda, vivos=t=>players.filter(b=>b.team===t&&b.alive);
  const vida=t=>players.filter(b=>b.team===t).reduce((a,b)=>a+Math.max(0,b.alive?b.hp:0),0);
  let gana=null, fin=false;
  if(!vivos('blue').length||!vivos('red').length){ fin=true; gana=vivos('blue').length?'blue':vivos('red').length?'red':null; }
  else if(BR.time>=DUELO_SEG*60){ fin=true; const a=vida('blue'), b=vida('red'); gana=a>b?'blue':b>a?'red':null; }
  if(!fin) return;
  R.gana=gana; if(gana) R[gana]++; R.fin=150; sfx(gana?'win':'pop');
}
function brEntreRondas(){
  const R=BR.ronda;
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.05;q.life--;} parts=parts.filter(q=>q.life>0);
  if(--R.fin>0) return;
  const termina=R.blue>=2||R.red>=2||R.n>=4;
  if(termina){
    const t=R.blue>R.red?'🏆 ¡Ganó el Jugador 1!':R.red>R.blue?(players.some(p=>p.practica)?'🤖 Ganó el robot de práctica':players.some(p=>p.otro)?'🏆 Ganó «'+duNombre()+'», el robot del otro grupo':'🏆 ¡Ganó el Jugador 2!'):'🤝 ¡Empate!';
    won=true; sfx('win'); setTimeout(()=>finishLevel(`${t} (${R.blue} – ${R.red})`),600); return;
  }
  R.n++; R.gana=null; brLoad(level,true); BR.time=0; threads=[]; startPending=true;
}
function brPerder(msg){
  if(won||BR.perdio) return; BR.perdio=true; playing=false; updatePlayBtn(); setGlow(new Set()); sfx('pop');
  setTimeout(()=>{ if(BR.perdio&&!won&&$('level').classList.contains('active')) modal(`<h3>Inténtalo otra vez</h3><p>${msg}</p>`,[['Volver a intentar','big',()=>{closeModal();stopGame();}]]); },500);
}
function brGoal(){
  const g=level.goal2;
  if(level.mode==='battle') return {done:BR.score.blue>=5,text:`🔵 ${BR.score.blue} – ${BR.score.red} 🔴`};
  if(level.duel){const R=BR.ronda; return {done:false,text:`Ronda ${R.n+1} · 🟦 J1 ${R.blue} – ${R.red} ${players.some(p=>p.otro)?duNombre().slice(0,14):players.some(p=>p.practica)?'🤖':'J2'} 🟥`};}
  if(!g) return {done:false,text:''};
  if(g.k==='gems') return {done:BR.gemsGot>=g.n,text:`💎 Gemas ${Math.min(BR.gemsGot,g.n)}/${g.n}`};
  if(g.k==='dummies') return {done:BR.ko>=g.n,text:`🎯 Muñecos ${Math.min(BR.ko,g.n)}/${g.n}`};
  if(g.k==='ko') return {done:BR.ko>=g.n,text:`💥 Derribos ${Math.min(BR.ko,g.n)}/${g.n}`};
  if(g.k==='hp'){const e=Math.round((players[0]||{hp:0}).hp); return {done:e>=g.n,text:`🔋 Energía ${Math.min(e,g.n)}/${g.n}`};}
  if(g.k==='modo'){const m=(players[0]&&players[0].vars||{}).modo; return {done:BR.gemsGot>=g.n&&String(m)===g.val,text:`💎 ${Math.min(BR.gemsGot,g.n)}/${g.n} · modo = ${m===undefined?'—':m} (meta: ${g.val})`};}
  return {done:false,text:''};
}
function brWin(){
  if(won) return; won=true; sfx('win');
  for(let i=0;i<110;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  const lv=level; setTimeout(()=>{ if(level===lv&&won) finishLevel(level.mode==='battle'?'🏆 ¡Tu equipo ganó la batalla!':'🎉 ¡Misión cumplida!'); },1100);   // si ya salió del nivel, no se anota en otro
}
/* --- dibujo --- */
function brMakeBg(){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR;
  const o=ctx; ctx=cv.getContext('2d'); ctx.scale(DPR,DPR);
  for(let r=0;r<BR.rows;r++)for(let c=0;c<BR.cols;c++){
    const x=c*T,y=r*T; ctx.fillStyle=(c+r)%2?'#f3dfb8':'#eed6a8'; ctx.fillRect(x,y,T,T);
    const h=hash(c,r); if(h%7===0){ctx.fillStyle='rgba(160,120,70,.25)';circ(x+8+(h%24),y+10+((h>>4)%20),2);ctx.fill();}
  }
  for(const [c,r] of BR.healB){ctx.fillStyle='rgba(10,132,255,.18)';rr(c*T+3,r*T+3,T-6,T-6,8);ctx.fill();ctx.fillStyle='rgba(10,132,255,.55)';ctx.fillRect(c*T+17,r*T+10,6,20);ctx.fillRect(c*T+10,r*T+17,20,6);}
  for(const [c,r] of BR.healR){ctx.fillStyle='rgba(255,69,58,.16)';rr(c*T+3,r*T+3,T-6,T-6,8);ctx.fill();ctx.fillStyle='rgba(255,69,58,.5)';ctx.fillRect(c*T+17,r*T+10,6,20);ctx.fillRect(c*T+10,r*T+17,20,6);}
  for(const [x,y] of BR.spawnB){ctx.strokeStyle='rgba(10,132,255,.4)';ctx.lineWidth=2;ctx.setLineDash([4,4]);circ(x,y,17);ctx.stroke();ctx.setLineDash([]);}
  for(const [x,y] of BR.spawnR){ctx.strokeStyle='rgba(255,69,58,.4)';ctx.lineWidth=2;ctx.setLineDash([4,4]);circ(x,y,17);ctx.stroke();ctx.setLineDash([]);}
  for(let r=0;r<BR.rows;r++)for(let c=0;c<BR.cols;c++){
    const ch=BR.grid[r][c], x=c*T, y=r*T;
    if(ch==='#'){ ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(x+4,y+8,T,T-4); ctx.fillStyle='#9b6b43'; rr(x+1,y+6,T-2,T-6,5); ctx.fill(); ctx.fillStyle='#c48a57'; rr(x+1,y,T-2,T-8,5); ctx.fill(); ctx.strokeStyle='rgba(90,55,30,.35)'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x+6,y+10); ctx.lineTo(x+T-6,y+10); ctx.moveTo(x+6,y+20); ctx.lineTo(x+T-6,y+20); ctx.stroke(); }
    else if(ch==='b'){ ctx.fillStyle='#2e9d4a'; for(const [a,bb,rad] of [[12,22,12],[26,20,13],[20,12,11],[8,12,8],[32,30,9]]){circ(x+a,y+bb,rad);ctx.fill();} ctx.fillStyle='#45c165'; circ(x+16,y+14,6); ctx.fill(); circ(x+28,y+16,5); ctx.fill(); }
  }
  ctx=o; return cv;
}
function brDrawBot(b){
  if(!b.alive){ if(!level.duel&&(b.team==='blue'||level.mode==='battle')){ctx.globalAlpha=0.35; ctx.fillStyle=b.team==='blue'?'#0a84ff':'#ff453a'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText('⟳ '+Math.ceil(b.respawnT/60),b.sx,b.sy+4); ctx.globalAlpha=1;} return; }
  if(b.guard) return brDrawGuardian(b);
  const col=b.col2?'#30b0c7':b.team==='blue'?'#0a84ff':'#ff453a', dark=b.col2?'#1d7f91':b.team==='blue'?'#0060c7':'#c4261d';
  ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(b.x,b.y+12,15,5,0,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.translate(b.x,b.y);
  if(b.hit>0) ctx.translate((Math.random()-.5)*3,(Math.random()-.5)*3);
  if(b.inv>0&&frame%8<4) ctx.globalAlpha=0.5;
  ctx.fillStyle=dark; circ(0,0,16); ctx.fill();
  ctx.fillStyle=b.hit>0?'#ffffff':col; circ(0,-2,15); ctx.fill();
  ctx.rotate(b.facing);
  ctx.fillStyle='#1c1c1e'; rr(2,-8,12,16,6); ctx.fill();
  ctx.fillStyle='#64d2ff'; circ(9,-4,2.4); ctx.fill(); circ(9,4,2.4); ctx.fill();
  ctx.fillStyle=dark; rr(13,-3,8,6,2); ctx.fill();
  ctx.restore(); ctx.globalAlpha=1;
  ctx.fillStyle='rgba(0,0,0,.35)'; rr(b.x-16,b.y-27,32,5,3); ctx.fill();
  ctx.fillStyle=b.hp>50?'#30d158':b.hp>25?'#ffd60a':'#ff453a'; rr(b.x-16,b.y-27,32*Math.max(0,b.hp)/b.max,5,3); ctx.fill();
  if(players.includes(b)&&b.charge>0){for(let k=0;k<3;k++){ctx.fillStyle=k<b.charge?'#ffd60a':'rgba(0,0,0,.2)';circ(b.x-8+k*8,b.y-33,2.5);ctx.fill();}}
  if(b.name){ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillStyle=dark;ctx.fillText(b.name,b.x,b.y+29);}
  // variables propias del robot (p. ej. «modo»): se ven debajo, como un monitor pequeño
  const vs=Object.entries(b.vars||{}); if(vs.length){const t=vs.map(([k,v])=>k+': '+fmtNum(v)).join(' · '); ctx.font='bold 10px system-ui'; const w=ctx.measureText(t).width+10; ctx.fillStyle='rgba(255,250,235,.92)'; rr(b.x-w/2,b.y+32,w,15,7); ctx.fill(); ctx.strokeStyle=dark; ctx.lineWidth=1; ctx.stroke(); ctx.fillStyle='#3B2618'; ctx.textAlign='center'; ctx.fillText(t,b.x,b.y+43);}
}
function brDrawGuardian(b){
  ctx.fillStyle='rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(b.x,b.y+18,24,7,0,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.translate(b.x,b.y); if(b.hit>0) ctx.translate((Math.random()-.5)*3,0);
  ctx.fillStyle='#7a2a8c'; circ(0,0,24); ctx.fill(); ctx.fillStyle=b.hit>0?'#fff':'#a347b8'; circ(0,-2,22); ctx.fill();
  ctx.rotate(b.facing);
  ctx.strokeStyle=b.escudoT>0?'#fff6b0':'#ffd60a'; ctx.lineWidth=b.escudoT>0?8:6; ctx.beginPath(); ctx.arc(0,0,31,-Math.PI/2,Math.PI/2); ctx.stroke();
  ctx.fillStyle='#1c1c1e'; rr(4,-10,14,20,7); ctx.fill(); ctx.fillStyle='#ff9f0a'; circ(12,-5,3); ctx.fill(); circ(12,5,3); ctx.fill();
  ctx.restore();
  ctx.fillStyle='rgba(0,0,0,.35)'; rr(b.x-26,b.y-40,52,6,3); ctx.fill(); ctx.fillStyle='#bf5af2'; rr(b.x-26,b.y-40,52*Math.max(0,b.hp)/b.max,6,3); ctx.fill();
  ctx.font='bold 11px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#5b1f6a'; ctx.fillText('🛡️ Guardián',b.x,b.y+40);
}
function brDraw(){
  if(!BR.bg) return;
  ctx.drawImage(BR.bg,0,0,W,H);
  ctx.save(); if(shakeAmt>0.3){ctx.translate((Math.random()-.5)*shakeAmt,(Math.random()-.5)*shakeAmt); shakeAmt*=0.88;} else shakeAmt=0;
  for(const gm of BR.gems){const bb=Math.sin(frame*0.1+gm.x)*2; ctx.fillStyle='rgba(191,90,242,.25)'; circ(gm.x,gm.y+bb,13); ctx.fill(); ctx.fillStyle='#bf5af2'; ctx.beginPath(); ctx.moveTo(gm.x,gm.y-10+bb); ctx.lineTo(gm.x+8,gm.y+bb); ctx.lineTo(gm.x,gm.y+11+bb); ctx.lineTo(gm.x-8,gm.y+bb); ctx.closePath(); ctx.fill(); ctx.fillStyle='rgba(255,255,255,.7)'; ctx.fillRect(gm.x-2,gm.y-6+bb,2,6);}
  for(const m of BR.mines){ctx.strokeStyle='rgba(191,90,242,.45)';ctx.lineWidth=3;circ(m.x,m.y,14+Math.sin(frame*0.08)*2);ctx.stroke();ctx.fillStyle='#4a3b5c';circ(m.x,m.y,9);ctx.fill();}
  for(const d of BR.dummies){ if(!d.alive) continue; ctx.save(); ctx.translate(d.x,d.y); if(d.hit>0){ctx.translate((Math.random()-.5)*3,0);d.hit--;} ctx.fillStyle='rgba(0,0,0,.2)';ctx.beginPath();ctx.ellipse(0,13,14,4,0,0,Math.PI*2);ctx.fill(); for(const [rad,c] of [[15,'#ff453a'],[11,'#ffffff'],[7,'#ff453a'],[3,'#ffffff']]){ctx.fillStyle=c;circ(0,0,rad);ctx.fill();} ctx.restore(); ctx.fillStyle='rgba(0,0,0,.35)';rr(d.x-14,d.y-24,28,4,2);ctx.fill();ctx.fillStyle='#ffd60a';rr(d.x-14,d.y-24,28*Math.max(0,d.hp)/50,4,2);ctx.fill();}
  for(const tu of BR.turrets){ctx.fillStyle='#3a3a3c';rr(tu.x-15,tu.y-15,30,30,8);ctx.fill();ctx.save();ctx.translate(tu.x,tu.y);ctx.rotate(tu.ang);ctx.fillStyle='#636366';rr(0,-5,22,10,4);ctx.fill();ctx.restore();ctx.fillStyle=tu.cd<25&&frame%6<3?'#ff453a':'#8e1c16';circ(tu.x,tu.y,6);ctx.fill();}
  for(const b of brAll()) brDrawBot(b);
  for(const o of BR.orbs){const c=o.team==='blue'?'100,210,255':'255,105,97'; ctx.fillStyle=`rgba(${c},.25)`; circ(o.x-o.vx*1.5,o.y-o.vy*1.5,7); ctx.fill(); ctx.fillStyle=`rgba(${c},.5)`; circ(o.x,o.y,8); ctx.fill(); ctx.fillStyle='#fff'; circ(o.x,o.y,3.5); ctx.fill();}
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life/20);ctx.fillStyle=q.color;if(q.conf){ctx.fillRect(q.x,q.y,q.size,q.size*1.6);}else{circ(q.x,q.y,q.size);ctx.fill();}}
  ctx.globalAlpha=1;
  for(const p of players) if(p.alive&&p.bubbleT>0){const s={...p,x:p.x-13,y:p.y-14,w:26,h:28}; drawBubble(s);}
  ctx.restore();
  if(level.monitor&&players[0]){ // monitor: el alumno ve el número del sensor antes de usarlo
    const p=players[0], fil=level.monitor.map(([t,a,et])=>`${et}: ${fmtNum(brRep(p,{type:t,args:{t:a}}))}`);
    ctx.font='bold 13px system-ui'; const w=Math.max(...fil.map(f=>ctx.measureText(f).width))+20;
    ctx.fillStyle='rgba(255,250,235,.94)'; rr(8,H-14-fil.length*18,w,fil.length*18+6,8); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle='#3B2618'; ctx.textAlign='left'; fil.forEach((f,k)=>ctx.fillText(f,18,H-14-fil.length*18+18+k*18)); }
  const g=brGoal(); ctx.font='bold 14px system-ui'; const gw=ctx.measureText(g.text).width+28;
  ctx.fillStyle='rgba(20,20,28,.78)'; rr(W/2-gw/2,8,gw,30,15); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(g.text,W/2,28);
  if(level.duel){
    const R=BR.ronda, left=Math.max(0,DUELO_SEG-Math.floor(BR.time/60));
    ctx.fillStyle='rgba(255,255,255,.9)'; rr(W/2-34,42,68,22,11); ctx.fill(); ctx.fillStyle='#1d1d1f'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText(`⏱ 0:${String(left).padStart(2,'0')}`,W/2,57);
    if(R.fin>0){ ctx.fillStyle='rgba(20,24,40,.7)'; rr(W/2-190,H/2-44,380,88,22); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 24px system-ui';
      ctx.fillText(R.gana==='blue'?'🟦 Ronda para el Jugador 1':R.gana==='red'?(players.some(p=>p.otro)?'🟥 Ronda para «'+duNombre().slice(0,14)+'»':'🟥 Ronda para el Jugador 2'):'🤝 Ronda empatada',W/2,H/2-4);
      ctx.font='bold 15px system-ui'; ctx.fillText(R.blue>=2||R.red>=2?'Fin del duelo':'Siguiente ronda en otra arena…',W/2,H/2+24); }
  }
  if(level.mode==='battle'){const left=Math.max(0,120-Math.floor(BR.time/60)); ctx.fillStyle='rgba(255,255,255,.9)'; rr(W/2-34,42,68,22,11); ctx.fill(); ctx.fillStyle='#1d1d1f'; ctx.font='bold 12px system-ui'; ctx.fillText(`⏱ ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`,W/2,57);}
  if(!playing&&!won){
    ctx.fillStyle='rgba(20,24,40,.55)'; rr(W/2-210,H/2-34,420,68,20); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('▶ Pulsa «Jugar» para probar tu programa',W/2,H/2+7);
  }
}
