"use strict";
/* =========================================================
   CODE ISLAND · MUNDO 5 «TALLER DE NPC» + EFECTOS
   Los alumnos siguen manejando su robot con el teclado y además
   programan a los enemigos (NPC) en la pestaña «👾 Enemigos».
   Cada NPC es un robot malvado que corre el programa de robotOf()[2]
   (o code[2] en «Este nivel"). En el mapa: N = NPC.
   ========================================================= */
Object.assign(DEFS,{
  n_avanzar:{cat:'mo',parts:['avanzar',{k:'n',type:'num',def:2},'pasos hacia donde miro']},
  n_vuelta:{cat:'mo',parts:['dar la vuelta ↩️']},
  n_mirar:{cat:'mo',parts:['mirar hacia el robot 👀']},
  n_orbe:{cat:'ac',parts:['lanzar orbe de energía 🔮']},
  n_borde:{cat:'se',bool:true,parts:['¿borde delante?']},
  n_cerca:{cat:'se',bool:true,parts:['¿robot a menos de',{k:'n',type:'num',def:6},'casillas?']},
  n_dist:{cat:'se',rep:true,parts:['distancia al robot']},
  ev_golpe:{cat:'ev',hat:true,parts:['al golpear a un enemigo 💥']},
  fx_sonido:{cat:'lo',parts:['tocar sonido',{k:'s',type:'snd',def:'explosion'}]},
  fx_efecto:{cat:'lo',parts:['efecto',{k:'e',type:'fx',def:'chispas'}]},
  fx_sacudir:{cat:'lo',parts:['sacudir pantalla con fuerza',{k:'n',type:'num',def:6}]},
});
ORDER.push('ev_golpe','n_avanzar','n_vuelta','n_mirar','n_orbe','n_borde','n_cerca','n_dist','fx_sonido','fx_efecto','fx_sacudir');
const SNDS=[['explosion','💥 explosión'],['golpe','👊 golpe'],['moneda','🪙 moneda'],['poder','⚡ poder'],['salto','🦘 salto'],['victoria','🏆 victoria'],['escudo','🛡️ escudo'],['laser','🔺 láser'],['slime','🟣 slime'],['estrella','⭐ estrella'],['derrota','😵 derrota'],['inicio','🚀 inicio']];
const FXS=[['chispas','✨ chispas'],['estrellas','⭐ estrellas'],['humo','💨 humo'],['confeti','🎉 confeti'],['corazones','💜 corazones'],['notas','🎵 notas'],['onda','⭕ onda']];
const NPC_COL='#7d3cff';

WORLDS.npc={kind:'pradera',art:'workshop',n:5,name:'Taller de NPC',color:'#7d3cff',desc:'Programa a los enemigos para que se muevan solos mientras juegas con el teclado',slime:'#7d3cff',dirt:'#6b4a8a',dot:'#5a3b78',top:'#9b6bff',top2:'#b893ff',blk:'#3e3a5e',blk2:'#55507d',blk3:'#6d679a'};

/* --- soluciones de ejemplo --- */
const NP_INICIO=(...b)=>S(B('inicio'),B('siempre',{},b));
const NPC_CAMINA=[NP_INICIO(B('n_avanzar',{n:2}))];
const NPC_PATRULLA=[NP_INICIO(B('n_avanzar',{n:2}),B('si',{},[B('n_vuelta')],B('smuro')))];
const NPC_BORDE=[NP_INICIO(B('n_avanzar',{n:2}),B('si',{},[B('n_vuelta')],B('op_or',{},null,null,null,{a:B('smuro'),b:B('n_borde')})))];
const NPC_COBARDE=[NP_INICIO(B('si',{},[B('n_avanzar',{n:2})],B('op_not',{},null,null,null,{a:B('n_borde')})))];
const LT_DIST=n=>B('op_lt',{a:'',b:n},null,null,null,{a:B('n_dist')});
const NPC_PERSIGUE=[NP_INICIO(B('si',{},[B('n_mirar'),B('n_avanzar',{n:2})],LT_DIST(7)))];
const NPC_GUARDIA=[NP_INICIO(B('si',{},[B('n_mirar'),B('n_avanzar',{n:2})],B('op_and',{},null,null,null,{a:LT_DIST(7),b:B('op_not',{},null,null,null,{a:B('n_borde')})})))];
const NPC_TORRE=[NP_INICIO(B('n_mirar'),B('n_orbe'),B('esperar',{n:1.5}))];
const FX_GOLPE=S(B('ev_golpe'),B('fx_sonido',{s:'explosion'}),B('fx_efecto',{e:'estrellas'}),B('fx_sacudir',{n:6}));

const NLEVELS=[
 {world:'npc',id:'n1',title:'Un enemigo que camina',chips:['NPC','programar a otro'],newBlocks:['n_avanzar'],players:1,npc:true,npcGoal:{walk:5},
  goal:'👾 Programa al robot malvado para que <b>camine solo</b> (al menos 5 casillas) y llega a la bandera antes de que te alcance.',
  explain:'En los videojuegos, los enemigos (NPC) también tienen un programa. Abre la pestaña <b>«👾 Enemigos»</b>: lo que pongas ahí lo hace el robot malvado. Tú sigues manejando tu robot con el teclado.',
  hint:'En «👾 Enemigos»: «al hacer clic en ▶» → «por siempre» → «avanzar 2 pasos hacia donde miro». Después corre hacia la bandera.',
  sol:[CTRL_ALL,[],NPC_CAMINA], cheat:[CTRL_ALL,[],[]],
  demo:[['ArrowRight',200]],
  map:[E20,E20,E20,E20,E20,E20,E20,E20,E20,'.N.1..............F.',G20,G20]},
 {world:'npc',id:'n2',title:'Patrulla',chips:['si… entonces','dar la vuelta'],newBlocks:['smuro','n_vuelta'],players:1,npc:true,npcGoal:{turns:2},
  goal:'🔁 Haz que el enemigo <b>patrulle</b>: que dé la vuelta cuando choque con un muro (al menos 2 vueltas). Luego pasa por debajo hasta la bandera.',
  explain:'Un enemigo que solo avanza se queda pegado al muro. Con el sensor «¿muro delante?» y el bloque «dar la vuelta», tu NPC va y viene como los enemigos de los juegos de plataformas.',
  hint:'En «👾 Enemigos», dentro de «por siempre»: «avanzar 2 pasos» y «si ¿muro delante? entonces dar la vuelta».',
  sol:[CTRL_ALL,[],NPC_PATRULLA], cheat:[CTRL_ALL,[],NPC_CAMINA],
  demo:[['',260],['ArrowRight',200]],
  map:[E20,E20,E20,E20,E20,'.......#..N..#......','.......#######......',E20,E20,'.1................F.',G20,G20]},
 {world:'npc',id:'n3',title:'Cuidado con el borde',chips:['¿borde delante?','o'],newBlocks:['n_borde','op_or'],players:1,npc:true,npcGoal:{turns:2,noFall:true},
  goal:'🧗 Esta plataforma no tiene muros. Haz que el enemigo patrulle <b>sin caerse</b> (al menos 2 vueltas).',
  explain:'«¿borde delante?» es verdadero cuando ya no hay suelo frente al NPC. Con «o» juntas dos preguntas: «si ¿muro delante? <b>o</b> ¿borde delante? entonces dar la vuelta».',
  hint:'Cambia la condición de tu patrulla por «⟨¿muro delante?⟩ o ⟨¿borde delante?⟩».',
  sol:[CTRL_ALL,[],NPC_BORDE], cheat:[CTRL_ALL,[],NPC_PATRULLA],
  demo:[['',260],['ArrowRight',200]],
  map:[E20,E20,E20,E20,E20,'..........N.........','.......#######......',E20,E20,'.1................F.',G20,G20]},
 {world:'npc',id:'n4',title:'El cobarde',chips:['no','¿borde delante?'],newBlocks:['op_not'],players:1,npc:true,npcGoal:{walk:3,noFall:true,orilla:90},
  goal:'🙈 Este enemigo es <b>cobarde</b>: camina hasta la orilla y ahí <b>se queda quieto</b>, sin caerse y sin dar la vuelta.',
  explain:'Nuevo: «<b>no</b>» da la vuelta a una pregunta: «no ¿borde delante?» es verdadero cuando <b>sí hay suelo</b> adelante. Así el enemigo solo avanza mientras no haya borde y se queda esperando en la orilla.',
  hint:'En «👾 Enemigos»: «al hacer clic en ▶» → «por siempre» → «si ⟨no ⟨¿borde delante?⟩⟩ entonces avanzar 2 pasos». Arrastra «¿borde delante?» adentro del «no».',
  sol:[CTRL_ALL,[],NPC_COBARDE], cheat:[CTRL_ALL,[],NPC_BORDE],
  demo:[['',260],['ArrowRight',200]],
  map:[E20,E20,E20,E20,E20,'........N...........','.......#######......',E20,E20,'.1................F.',G20,G20]},
 {world:'npc',id:'n5',title:'El perseguidor',chips:['distancia','menor que <','perseguir'],newBlocks:['n_mirar','n_dist','op_lt','op_gt'],players:1,npc:true,npcGoal:{chase:60},
  goal:'🏃 Haz que el enemigo te <b>persiga</b> cuando estés cerca. Cuando venga, ¡congélalo con «pegar» y corre a la bandera!',
  explain:'Un NPC inteligente reacciona. «distancia al robot» es un <b>número</b> (míralo cambiar) y «<» lo <b>compara</b>: «si distancia al robot <b>&lt;</b> 7 entonces mirar hacia el robot y avanzar». Así solo te persigue cuando estás cerca. Un golpe lo apaga unos segundos.',
  hint:'En «👾 Enemigos»: «por siempre» → «si ⟨distancia al robot &lt; 7⟩ entonces» → «mirar hacia el robot» y «avanzar 2 pasos». Pon «distancia al robot» en el primer hueco del «&lt;». Tú usa tu tecla de «pegar» cuando llegue.',
  sol:[CTRL_ALL,[],NPC_PERSIGUE], cheat:[CTRL_ALL,[],[NP_INICIO(B('si',{},[B('n_avanzar',{n:2})],LT_DIST(7)))]],
  demo:[['ArrowRight',50],['',40],['KeyX',4],['',20],['KeyX',4],['',10],['ArrowRight',200]],
  map:[E20,E20,E20,E20,E20,E20,E20,E20,E20,'.1...........N....F.',G20,G20]},
 {world:'npc',id:'n6',title:'El guardia',chips:['y','dos condiciones'],newBlocks:['op_and'],players:1,npc:true,npcGoal:{chase:60,noFall:true,orilla:60},
  goal:'💂 Programa un <b>guardia</b> que te persiga cuando estés cerca, pero que <b>nunca se caiga</b>: cuando llegue a la orilla, que se quede vigilando.',
  explain:'Nuevo: «<b>y</b>» junta dos preguntas y solo es verdadero si <b>las dos</b> lo son. El guardia persigue «si distancia al robot &lt; 7 <b>y</b> no ¿borde delante?». Con una sola condición se tira de la torre detrás de ti.',
  hint:'En «👾 Enemigos»: «por siempre» → «si ⟨⟨distancia al robot &lt; 7⟩ y ⟨no ⟨¿borde delante?⟩⟩⟩ entonces» → «mirar hacia el robot» y «avanzar 2 pasos». Después pasa por debajo de la torre hasta la bandera.',
  sol:[CTRL_ALL,[],NPC_GUARDIA], cheat:[CTRL_ALL,[],NPC_PERSIGUE],
  demo:[['ArrowRight',60],['',90],['ArrowRight',70],['',90],['ArrowRight',200]],
  map:[E20,E20,E20,E20,E20,'...........N........','....#########.......',E20,E20,'.1................F.',G20,G20]},
 {world:'npc',id:'n7',title:'La torre de orbes',chips:['NPC que dispara','escudo','efectos'],newBlocks:['n_orbe','ev_golpe','fx_sonido','fx_efecto','fx_sacudir'],players:1,npc:true,npcGoal:{orbs:3},
  goal:'🔮 Programa la torre para que <b>lance orbes</b> hacia ti (al menos 3) y llega a la bandera protegido con tu escudo.',
  explain:'Un enemigo que dispara usa dos bloques: «mirar hacia el robot» para apuntar y «lanzar orbe de energía». Ponle un «esperar» para que no dispare sin parar. Tu escudo detiene los orbes. <b>Bonus:</b> el evento «al golpear a un enemigo» se activa cuando apagas a uno (como el slime del camino): ponle sonido, efecto y que la pantalla se sacuda.',
  hint:'En «👾 Enemigos»: «por siempre» → «mirar hacia el robot», «lanzar orbe de energía» y «esperar 1.5 segundos». Avanza con el escudo (tecla E) presionado.',
  sol:[[...CTRL_ALL,FX_GOLPE],[],NPC_TORRE], cheat:[CTRL_ALL,[],[NP_INICIO(B('n_mirar'),B('esperar',{n:1.5}))]],
  demo:[['ArrowRight+KeyE+KeyX',420],['ArrowRight',120]],
  map:[E20,E20,E20,E20,E20,E20,E20,E20,E20,'.1.....E........N.F.',G20,G20]},
 {world:'npc',boss:'bigbot',npc:true,npcAmigo:true,antenas:[[4,3],[15,3]],id:'b5',title:'Jefe: Robot de pruebas',chips:['jefe','ayudante','¿borde delante?'],newBlocks:[],players:1,
  goal:'👑 Vence al Robot de pruebas: programa un ayudante que apague su campo de energía y pégale 6 veces.',
  explain:'Un <b>campo de energía</b> protege al Robot de pruebas: tus golpes rebotan. Arriba hay un <b>ayudante</b> 🤝 y dos <b>antenas</b>. Si el ayudante <b>toca las dos</b>, el campo se apaga unos segundos y le puedes pegar 2 veces. El ayudante no tiene teclas: prográmalo en la pestaña <b>🤝 Ayudante</b> para que camine de un lado al otro <b>sin caerse</b>. El jefe dispara orbes, salta y llama <b>copias pequeñas</b>.',
  hint:'Ayudante: «al hacer clic en ▶» → «por siempre» → «avanzar 2 pasos» y «si ¿borde delante? entonces dar la vuelta». Tu robot: agáchate bajo los orbes altos, salta los bajos o usa el escudo, y corre a pegarle cuando el campo se apague.',
  sol:[CTRL_ALL,[],NPC_BORDE], cheat:[CTRL_ALL,[],NPC_CAMINA],
  map:['#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#........N.........#','#...############...#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#'+rp('.',18)+'#','#1'+rp('.',14)+'X..#',G20,G20]},
 {world:'npc',id:'crea',editor:true,title:'Tu propio nivel',chips:['diseñar','presentar'],newBlocks:[],players:1,npc:true,
  goal:'🛠️ <b>Crea tu propio nivel</b>, juégalo con tu robot y reta a tus compañeros.',
  explain:'Elige mundo, tamaño y jugadores; pon piezas con clic (inicio 🤖 y bandera 🚩). Gánalo con ▶ Jugar y compártelo con <b>🔗</b> para retar a tus compañeros.',
  hint:'Primero dibuja el suelo, luego el inicio y la bandera. Prueba tu nivel con ▶ Jugar. Si algo que quieres no se puede programar, escríbelo en tu ficha.',
  sol:[CTRL_ALL,[],NPC_PATRULLA],
  map:[E20,E20,E20,E20,E20,E20,E20,E20,E20,'.1................F.',G20,G20]},
];
(function(){const learned=new Set(LEVELS.flatMap(l=>l.newBlocks)); for(const lv of NLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];} LEVELS.push(...NLEVELS);})();

/* --- estado de los NPC (npcs se declara en 10-motor.js) --- */
const NPS={walk:0,turns:0,fell:false,jumps:0,chase:0,orbs:0,fxS:0,fxE:0,orilla:0};
function npReset(){Object.assign(NPS,{walk:0,turns:0,fell:false,jumps:0,chase:0,orbs:0,fxS:0,fxE:0,orilla:0});}
function mkNpc(c,r){return {i:2,npc:true,x:c*T+7,y:r*T+T-34,w:26,h:34,vx:0,vy:0,dx:0,onGround:false,onPlat:null,facing:1,sx:c*T+7,sy:r*T+T-34,held:null,crouch:false,crouchReq:false,shield:false,glide:0,jumpT:-1,djUsed:false,bubble:'',bubbleT:0,walkT:0,moving:false,inv:0,off:0,cdO:0,msgs:new Set(),hitT:0,cdG:0,cdH:0,cdL:0,color:NPC_COL};}
const nearestPlayer=n=>players.reduce((a,p)=>!a||Math.abs(p.x-n.x)<Math.abs(a.x-n.x)?p:a,null);
function npDist(n){const p=nearestPlayer(n); return p?Math.hypot(p.x-n.x,p.y-n.y)/T:99;}
function* npAct(p,b){
  switch(b.type){
    case 'n_avanzar': p.dx+=num(evalArg(p,b,'n'),-20,20)*p.facing; break;
    case 'n_vuelta': p.facing*=-1; if(p.npc) NPS.turns++; break;
    case 'n_mirar': {const q=p.npc?nearestPlayer(p):null; if(q){const f=Math.sign((q.x+q.w/2)-(p.x+p.w/2))||p.facing; p.facing=f; p.chased=true;} break;}
    case 'n_orbe': if(p.cdO<=0){p.shotT=lt; const D=p.npc?dif():DIFS.normal; p.cdO=Math.round(30/D.orbe); shots.push({x:p.x+p.w/2+p.facing*16,y:p.y+p.h/2,vx:p.facing*4.5*D.orbe,vy:0,g:0,r:8,kind:'orb'}); if(p.npc) NPS.orbs++; sfx('pop');} break;
    case 'fx_sonido': fxSound(b.args.s); NPS.fxS++; break;
    case 'fx_efecto': fxBurst(b.args.e,p.fxX??(p.x+p.w/2),p.fxY??(p.y+p.h/2)); NPS.fxE++; break;
    case 'fx_sacudir': {const v=num(evalArg(p,b,'n'),0,15); shakeAmt=Math.max(shakeAmt,v); if(v>0) fxOnda(p.x+p.w/2,p.y+p.h/2,60+v*10); break;}
  }
}
function npCond(p,c){
  if(c.type==='n_borde'){ if(!p.onGround) return false; const fx=Math.floor((p.facing>0?p.x+p.w+3:p.x-3)/T); return !solidAt(fx,Math.floor((p.y+p.h+4)/T)); }
  if(c.type==='n_cerca') return npDist(p)<num(evalArg(p,c,'n'),0,99);
  return false;
}
function npRep(p,r){ if(r.type==='n_dist') return Math.round(npDist(p)*10)/10; return 0; }
function fxSound(s){sfx({explosion:'boom',golpe:'hit',moneda:'coin',poder:'power',salto:'jump',victoria:'win',escudo:'shield',laser:'laser',slime:'slime',estrella:'star',derrota:'lose',inicio:'start'}[s]||'pop');}
function fxBurst(e,x,y){
  if(e==='estrellas'){for(let k=0;k<10;k++){const a=Math.random()*Math.PI*2,s=2+Math.random()*3; parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1.5,life:40,color:'#ffd60a',size:4,star:true});}}
  else if(e==='humo'){for(let k=0;k<14;k++) parts.push({x:x+(Math.random()-.5)*20,y,vx:(Math.random()-.5)*1.2,vy:-0.8-Math.random(),life:45,color:'rgba(140,140,150,.7)',size:6+Math.random()*6,float:true});}
  else if(e==='confeti'){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2']; for(let k=0;k<26;k++) parts.push({x,y,vx:(Math.random()-.5)*6,vy:-3-Math.random()*4,life:60,color:cols[k%5],size:4,conf:true});}
  else if(e==='corazones'){if(tieneArte('fx_heart')) fxFlotan('fx_heart',x,y,5); else for(let k=0;k<8;k++) parts.push({x:x+(Math.random()-.5)*24,y,vx:(Math.random()-.5)*1.5,vy:-1.2-Math.random(),life:50,color:'#bf5af2',size:5,heart:true,float:true});}
  else if(e==='notas') fxFlotan('fx_note',x,y,4);
  else if(e==='onda') fxOnda(x,y,110);
  else {burst(x,y,'#ffd60a',18,4.5); fxChispa(x,y);}
  if(e==='humo') fxHumo(x,y);
  if(e==='estrellas') fxBrillo(x,y);
  if(e==='confeti') fxSpr('fx_confetti',x,y-20,{s0:30,s1:80,life:45});
}
// un NPC (o un slime) fue apagado por el robot p: dispara su evento «al golpear a un enemigo»
function npGolpe(p,x,y){p.golpe=true; p.fxX=x; p.fxY=y;}
function npKnock(n,by){
  n.off=level&&level.npcGoal&&level.npcGoal.defeat?1e9:dif().off; n.vx=0; burst(n.x+n.w/2,n.y+n.h/2,NPC_COL,16,4); sfx('pop'); fxHumo(n.x+n.w/2,n.y+n.h/2); if(by) npGolpe(by,n.x+n.w/2,n.y+n.h/2);
}
function updateNpcs(){
  for(const n of npcs){
    if(n.cdO>0) n.cdO--; if(n.bubbleT>0) n.bubbleT--;
    if(n.off>0){ if(--n.off===0){n.x=n.sx;n.y=n.sy;n.vy=0;n.inv=40;n.restart=true;} continue; }
    if(n.inv>0) n.inv--;
    const V=dif().vel; n.dx=Math.max(-4*V,Math.min(4*V,n.dx*V));
    n.vx=n.dx; const x0=n.x;
    moveX(n,n.vx); n.walk=(n.walk||0)+Math.abs(n.x-x0); NPS.walk+=Math.abs(n.x-x0)/T;
    if(n.chased&&Math.abs(n.x-x0)>0.5) NPS.chase++; n.chased=false;
    n.moving=Math.abs(n.x-x0)>0.2; if(n.moving) n.walkT++;
    n.vy=Math.min(n.vy+0.6,14); moveY(n,n.vy);
    if(n.jumpT===lt){ if(lt-(n.lastJ??-999)>=55) NPS.jumps++; n.lastJ=lt; }   // solo cuentan los saltos con pausa (≈1 s)
    if(n.onGround) n.djUsed=false;
    if(n.onGround&&!n.moving&&npCond(n,{type:'n_borde'})) NPS.orilla++;   // quieto en la orilla, sin caerse («El cobarde»)
    // peligros: se cae, lava, pinchos o agua → se apaga y vuelve a su lugar
    let fell=n.y>WH+40||n.y>n.sy+T*1.5;
    const c0=Math.floor(n.x/T),c1=Math.floor((n.x+n.w)/T),r1=Math.floor((n.y+n.h)/T);
    for(let c=c0;c<=c1;c++){const ch=at(c,r1); if(ch==='^'||ch==='L'||ch==='~') fell=true;}
    if(fell){NPS.fell=true; n.off=60; burst(n.x+n.w/2,Math.min(n.y,WH-20),NPC_COL,12,3); sfx('drop'); continue;}
    if(!level.npcAmigo) for(const p of players) if(n.inv<=0&&overlap({x:p.x+3,y:p.y+4,w:p.w-6,h:p.h-4},{x:n.x+4,y:n.y+6,w:n.w-8,h:n.h-6})) killPlayer(p,'slime');
  }
}
function npGoalOk(){
  const g=level&&level.npcGoal; if(!g) return true;
  if(g.walk&&NPS.walk<g.walk) return false;
  if(g.turns&&NPS.turns<g.turns) return false;
  if(g.noFall&&NPS.fell) return false;
  if(g.jumps&&NPS.jumps<g.jumps) return false;
  if(g.orilla&&NPS.orilla<g.orilla) return false;
  if(g.chase&&NPS.chase<g.chase) return false;
  if(g.orbs&&NPS.orbs<g.orbs) return false;
  if(g.fx&&(!NPS.fxS||!NPS.fxE)) return false;
  if(g.defeat&&(enemies.some(e=>e.alive)||npcs.some(n=>n.off<=0))) return false;
  return true;
}
function npGoalText(){
  const g=level&&level.npcGoal; if(!g) return '';
  const t=[];
  if(g.walk) t.push(`caminó ${Math.min(g.walk,Math.floor(NPS.walk))}/${g.walk} casillas`);
  if(g.turns) t.push(`vueltas ${Math.min(g.turns,NPS.turns)}/${g.turns}`);
  if(g.noFall) t.push(NPS.fell?'❌ se cayó':'sin caerse ✓');
  if(g.jumps) t.push(`saltos ${Math.min(g.jumps,NPS.jumps)}/${g.jumps}`);
  if(g.orilla) t.push(NPS.orilla>=g.orilla?'se quedó en la orilla ✓':'¿se queda en la orilla?');
  if(g.chase) t.push(NPS.chase>=g.chase?'te persiguió ✓':'te persigue…');
  if(g.orbs) t.push(`orbes ${Math.min(g.orbs,NPS.orbs)}/${g.orbs}`);
  if(g.fx) t.push((NPS.fxS?'🔊✓':'🔊…')+' '+(NPS.fxE?'✨✓':'✨…'));
  if(g.defeat) {const q=enemies.filter(e=>e.alive).length+npcs.filter(n=>n.off<=0).length; t.push(q?`faltan ${q} enemigos`:'todos apagados ✓');}
  return '👾 '+t.join(' · ');
}
function drawNpcHUD(){
  const t=npGoalText(); if(!t) return;
  ctx.font='bold 13px system-ui'; const w=ctx.measureText(t).width+24;
  ctx.fillStyle='rgba(60,30,110,.85)'; rr(W-w-10,10,w,28,14); ctx.fill();
  ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(t,W-w/2-10,29);
}
function drawNpc(n){
  if(drawNpcSpr(n)){ if(!n.off) drawBubble(n); return; }
  if(n.off>0){ if(n.off>150){ctx.globalAlpha=(n.off-150)/30;} else return; }
  if(n.inv>0&&Math.floor(n.inv/5)%2===0) ctx.globalAlpha=.45;
  const x=n.x+n.w/2, y=n.y+n.h, f=n.facing, bob=n.moving?Math.sin(n.walkT*0.4)*1.5:0;
  ctx.fillStyle='rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x,y,13,3,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#2c2440'; rr(x-11,y-8,8,8,3); ctx.fill(); rr(x+3,y-8,8,8,3); ctx.fill();
  ctx.fillStyle=NPC_COL; rr(x-13,y-30+bob,26,23,7); ctx.fill();
  ctx.fillStyle='#5a26c8'; rr(x-13,y-14+bob,26,7,3); ctx.fill();
  ctx.fillStyle='#1c1426'; rr(x-9+f*2,y-27+bob,18,10,4); ctx.fill();
  ctx.fillStyle='#ff453a'; circ(x-4+f*3,y-22+bob,2.4); ctx.fill(); circ(x+4+f*3,y-22+bob,2.4); ctx.fill();
  ctx.strokeStyle='#ff453a'; ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(x-7+f*3,y-27+bob); ctx.lineTo(x-2+f*3,y-25+bob); ctx.moveTo(x+7+f*3,y-27+bob); ctx.lineTo(x+2+f*3,y-25+bob); ctx.stroke();
  ctx.strokeStyle='#2c2440'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y-30+bob); ctx.lineTo(x+3,y-37+bob); ctx.stroke();
  ctx.fillStyle='#ff9f0a'; circ(x+3,y-38+bob,3); ctx.fill();
  ctx.globalAlpha=1;
  drawBubble(n);
}
function drawShotOrb(s){
  if(drawOrbSpr(s)) return;
  ctx.fillStyle='rgba(191,90,242,.35)'; circ(s.x,s.y,s.r+5); ctx.fill();
  ctx.fillStyle='#bf5af2'; circ(s.x,s.y,s.r); ctx.fill(); ctx.fillStyle='#fff'; circ(s.x-2,s.y-2,s.r*0.35); ctx.fill();
}
