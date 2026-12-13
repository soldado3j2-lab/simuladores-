"use strict";
/* =========================================================
   HUERTO BOT (9.º EGB)
   Mapa: f cerca  t árbol  h casa(2x2)  p estanque  b flores  r roca
         s tierra  w pozo  m mercado  d dron
   ========================================================= */
const CROPS={zanahoria:{grow:70,price:5,emoji:'🥕'},tomate:{grow:100,price:8,emoji:'🍅'},calabaza:{grow:140,price:12,emoji:'🎃'}};
const HWORLDS={
  granja:{kind:'granja',n:1,name:'La granja',color:'#7cc04a',desc:'Bucles, sensores y variables para automatizar tu huerto'},
  mercado:{kind:'granja',n:2,name:'El mercado',color:'#ff9f0a',desc:'Operadores, dinero y clima: tu granja trabaja sola'},
};
const F20='ffffffffffffffffffff', P20='f..................f';
const HLEVELS=[
 {world:'granja',zone:'robot',id:'hu1',title:'Primer huerto',chips:['eventos','acciones del dron'],newBlocks:['tecla','h_mover','h_plantar','h_regar','h_cosechar'],players:1,goal2:{k:'harvest',n:3},
  goal:'🥕 Planta, riega y cosecha 3 zanahorias manejando el dron con el teclado.',
  explain:'El dron hace lo que le programes. Crea un programa para cada tecla: las flechas para moverte y otras teclas para plantar, regar y cosechar. Las plantas solo crecen si están <b>regadas</b>.',
  hint:'En «Mi robot»: «al presionar tecla →» + «mover → derecha 1 casillas» (y lo mismo con ← ↑ ↓). Luego: espacio → plantar, R → regar, C → cosechar. Planta sobre la tierra café, riega y espera a que madure.',
  sol:[[S(B('tecla',{key:'ArrowRight'}),B('h_mover',{d:'der',n:1})),S(B('tecla',{key:'ArrowLeft'}),B('h_mover',{d:'izq',n:1})),S(B('tecla',{key:'ArrowUp'}),B('h_mover',{d:'arr',n:1})),S(B('tecla',{key:'ArrowDown'}),B('h_mover',{d:'aba',n:1})),S(B('tecla',{key:'Space'}),B('h_plantar',{c:'zanahoria'})),S(B('tecla',{key:'KeyR'}),B('h_regar')),S(B('tecla',{key:'KeyC'}),B('h_cosechar'))]],
  map:[F20,'f.hh...........t...f','f.hh...............f',P20,'f.......sss........f','f.......d..........f',P20,'f....b.........p...f',P20,'f..t...........b...f',P20,F20]},
 {world:'granja',zone:'nivel',noKeys:true,id:'hu2',title:'Fila automática',chips:['repetir','automatizar'],newBlocks:['inicio','repetir'],players:1,goal2:{k:'water',n:6},
  goal:'🤖 Teclado apagado: programa al dron para que plante y riegue toda la fila él solo.',
  explain:'Un bucle «repetir» hace el trabajo repetitivo: plantar, regar y avanzar, 6 veces. Así trabajan los robots agrícolas de verdad.',
  hint:'En «Este nivel»: «al hacer clic en ▶», «mover → 1», y «repetir 6 veces» con «plantar», «regar» y «mover → 1» adentro.',
  sol:[[S(B('inicio'),B('h_mover',{d:'der',n:1}),B('repetir',{n:6},[B('h_plantar',{c:'zanahoria'}),B('h_regar'),B('h_mover',{d:'der',n:1})]))]],
  map:[F20,'f.hh............t..f','f.hh...............f',P20,'f...dssssss........f',P20,'f..............p...f',P20,'f..b.......t.......f',P20,P20,F20]},
 {world:'granja',zone:'nivel',noKeys:true,id:'hu3',preset:'riego',dry:5,tank:5,title:'Riego inteligente',chips:['si… entonces','sensores'],newBlocks:['si','h_seco','h_maduro'],players:1,goal2:{k:'allwet'},
  goal:'💧 Riega solo las plantas secas. Tienes el agua justa: 5 gotas.',
  explain:'El sensor «¿está seco?» le pregunta a la tierra si necesita agua. Con «si … entonces» el dron decide: si está seca, riega; si no, sigue de largo y ahorra agua.',
  hint:'«al hacer clic en ▶», «mover → 1» y «repetir 8 veces» con «si ¿está seco? entonces regar» y «mover → 1».',
  sol:[[S(B('inicio'),B('h_mover',{d:'der',n:1}),B('repetir',{n:8},[B('si',{},[B('h_regar')],B('h_seco')),B('h_mover',{d:'der',n:1})]))]],
  map:[F20,'f.hh...........t...f','f.hh...............f',P20,P20,'f...dssssssss......f',P20,'f.b............p...f',P20,'f.......t..........f',P20,F20]},
 {world:'granja',zone:'nivel',noKeys:true,id:'hu4',tank:30,title:'Huerto grande',chips:['bucles anidados','cuadrículas'],newBlocks:[],players:1,goal2:{k:'water',n:24},
  goal:'🌱 Planta y riega las 24 casillas del huerto.',
  explain:'Un bucle dentro de otro bucle (<b>bucles anidados</b>) recorre una cuadrícula: el bucle de adentro hace una fila y el de afuera repite las filas.',
  hint:'«repetir 4 veces» con: «repetir 6 veces» (plantar, regar, mover → 1), luego «mover ↓ 1» y «mover ← 6».',
  sol:[[S(B('inicio'),B('h_mover',{d:'der',n:1}),B('repetir',{n:4},[B('repetir',{n:6},[B('h_plantar',{c:'zanahoria'}),B('h_regar'),B('h_mover',{d:'der',n:1})]),B('h_mover',{d:'aba',n:1}),B('h_mover',{d:'izq',n:6})]))]],
  map:[F20,'f.hh............t..f','f.hh...............f','f...dssssss........f','f....ssssss........f','f....ssssss....p...f','f....ssssss........f',P20,'f.b.........t......f',P20,P20,F20]},
 {world:'granja',zone:'nivel',noKeys:true,id:'hu5',preset:'cuenta',frozen:true,vars:['maduras'],title:'Cuenta la cosecha',chips:['variables','monitor'],newBlocks:['v_set','v_chg','v_get','decir'],players:1,goal2:{k:'say'},
  goal:'🔢 Cuenta cuántas zanahorias están maduras y haz que el dron diga el número.',
  explain:'Una <b>variable</b> es una caja con nombre que guarda un número. «fijar maduras a 0» la reinicia y «cambiar maduras en 1» le suma uno. Mira el monitor de arriba a la izquierda: muestra el valor en vivo.',
  hint:'«fijar maduras a 0», «mover → 1», «repetir 10 veces»: «si ¿está maduro? entonces cambiar maduras en 1» y «mover → 1». Al final, «decir» con el bloque naranja «maduras» en su hueco.',
  sol:[[S(B('inicio'),B('v_set',{v:'maduras',n:0}),B('h_mover',{d:'der',n:1}),B('repetir',{n:10},[B('si',{},[B('v_chg',{v:'maduras',n:1})],B('h_maduro')),B('h_mover',{d:'der',n:1})]),B('decir',{t:''},null,null,null,{t:B('v_get',{v:'maduras'})}))]],
  map:[F20,'f.hh............t..f','f.hh...............f',P20,P20,'f...dssssssssss....f',P20,'f..b...........p...f',P20,'f.........t........f',P20,F20]},
 {world:'granja',zone:'nivel',noKeys:true,id:'hu6',preset:'plantado',tank:4,vars:['px','py'],title:'Agua limitada',chips:['comparar variables','coordenadas'],newBlocks:['h_agua','h_recargar','h_ir','h_x','h_y','op_lt'],players:1,goal2:{k:'allwet'},
  goal:'🚰 Riega las 12 plantas. Tu tanque solo lleva 4 gotas: vuelve al pozo cuando se vacíe.',
  explain:'El monitor «agua» te dice cuánta agua queda. Compáralo con «agua < 1» para saber cuándo recargar. Para regresar a donde estabas, guarda tu posición en dos variables antes de ir al pozo. Las casillas se cuentan desde la esquina de arriba a la izquierda.',
  hint:'Antes de regar: «si agua < 1 entonces»: «fijar px a posición x», «fijar py a posición y», «ir a x 3 y 6» (el pozo), «recargar agua» e «ir a x (px) y (py)».',
  sol:[[S(B('inicio'),B('h_mover',{d:'der',n:1}),B('repetir',{n:2},[B('repetir',{n:6},[B('si',{},[B('v_set',{v:'px',n:0},null,null,null,{n:B('h_x')}),B('v_set',{v:'py',n:0},null,null,null,{n:B('h_y')}),B('h_ir',{x:3,y:6}),B('h_recargar'),B('h_ir',{x:1,y:1},null,null,null,{x:B('v_get',{v:'px'}),y:B('v_get',{v:'py'})})],B('op_lt',{a:'',b:1},null,null,null,{a:B('h_agua')})),B('h_regar'),B('h_mover',{d:'der',n:1})]),B('h_mover',{d:'aba',n:1}),B('h_mover',{d:'izq',n:6})]))]],
  map:[F20,'f.hh............t..f','f.hh...............f',P20,'f...dssssss........f','f.w..ssssss........f',P20,'f..............p...f','f..b......t........f',P20,P20,F20]},
 {world:'mercado',zone:'nivel',noKeys:true,id:'hu7',seedCost:1,coins:10,time:150,title:'Al mercado',chips:['repetir hasta que','dinero'],newBlocks:['h_monedas','h_vender','hasta','op_gt','esperar'],players:1,goal2:{k:'coins',n:60},
  goal:'🪙 Junta 60 monedas antes de que termine el día. Cada semilla cuesta 1 moneda y cada zanahoria se vende a 5.',
  explain:'«repetir hasta que» repite hasta que una condición sea verdadera, por ejemplo «monedas > 59». Adentro va un ciclo completo: plantar, regar, recargar, esperar, cosechar y vender.',
  hint:'«repetir hasta que monedas > 59» con: «ir a x 6 y 6», «repetir 6» (plantar, regar, mover → 1), «ir a x 3 y 8», «recargar agua», «esperar 2», «ir a x 6 y 6», «repetir 6» (cosechar, mover → 1), «ir a x 3 y 4» y «vender cosecha».',
  sol:[[S(B('inicio'),B('hasta',{},[B('h_ir',{x:6,y:6}),B('repetir',{n:6},[B('h_plantar',{c:'zanahoria'}),B('h_regar'),B('h_mover',{d:'der',n:1})]),B('h_ir',{x:3,y:8}),B('h_recargar'),B('esperar',{n:2}),B('h_ir',{x:6,y:6}),B('repetir',{n:6},[B('h_cosechar'),B('h_mover',{d:'der',n:1})]),B('h_ir',{x:3,y:4}),B('h_vender')],B('op_gt',{a:'',b:59},null,null,null,{a:B('h_monedas')})))]],
  map:[F20,'f...........hh..t..f','f...........hh.....f','f.m................f',P20,'f...dssssss........f',P20,'f.w............p...f',P20,'f.....b....t.......f',P20,F20]},
 {world:'mercado',zone:'nivel',noKeys:true,id:'hu8',weather:true,tank:6,time:240,title:'Lluvia y sequía',chips:['y, o, no','azar'],newBlocks:['h_lluvia','h_vacia','h_cosecha','op_and','op_or','op_not','op_eq','op_add','op_sub','op_mul','op_rand','siempre','sisino'],players:1,goal2:{k:'harvest',n:18},
  goal:'🌧️ Cosecha 18 verduras. No hay pozo: aprovecha la lluvia y no gastes agua cuando llueve.',
  explain:'El clima cambia al azar. Con los operadores <b>y</b>, <b>o</b> y <b>no</b> se combinan preguntas: «si ¿está seco? y no ¿está lloviendo?» riega solo cuando de verdad hace falta.',
  hint:'«por siempre»: «ir a x 6 y 5» y «repetir 2» con «repetir 6» (si maduro → cosechar; si tierra vacía → plantar; si seco y no lloviendo → regar; mover → 1), «mover ↓ 1» y «mover ← 6».',
  sol:[[S(B('inicio'),B('siempre',{},[B('h_ir',{x:6,y:5}),B('repetir',{n:2},[B('repetir',{n:6},[B('si',{},[B('h_cosechar')],B('h_maduro')),B('si',{},[B('h_plantar',{c:'zanahoria'})],B('h_vacia')),B('si',{},[B('h_regar')],B('op_and',{},null,null,null,{a:B('h_seco'),b:B('op_not',{},null,null,null,{a:B('h_lluvia')})})),B('h_mover',{d:'der',n:1})]),B('h_mover',{d:'aba',n:1}),B('h_mover',{d:'izq',n:6})])]))]],
  map:[F20,'f.hh............t..f','f.hh...............f',P20,'f....ssssss........f','f...dssssss........f',P20,'f..............p...f','f..b.......t.......f',P20,P20,F20]},
];
(function(){const learned=new Set(); for(const lv of HLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();
const HFREE={world:'mercado',id:'hlibre',title:'Modo libre',free:true,zone:'nivel',chips:['crea'],blocks:[...new Set(HLEVELS.flatMap(l=>l.newBlocks))],newBlocks:[],players:1,seedCost:1,coins:20,weather:true,tank:10,
  goal:'🧪 Tu granja libre: planta zanahorias, tomates y calabazas, véndelas y haz crecer tus monedas.',
  explain:'Las zanahorias crecen rápido y valen 5, los tomates valen 8 y las calabazas 12, pero tardan más. ¿Qué estrategia gana más monedas?',
  hint:'Combina «repetir hasta que», variables y el mercado. Prueba sembrar calabazas cuando tengas más monedas.',
  sol:[[S(B('inicio'),B('h_ir',{x:6,y:4}),B('repetir',{n:8},[B('h_plantar',{c:'zanahoria'}),B('h_regar'),B('h_mover',{d:'der',n:1})]))]],
  map:[F20,'f.hh..........t....f','f.hh...............f','f.m................f','f....ssssssss......f','f....ssssssss......f','f.w..ssssssss......f',P20,'f..b..........p....f',P20,'f......t........b..f',F20]};

const HB={cells:{},grid:[],cols:20,rows:12,coins:0,water:0,tank:10,inv:{},stats:{},raining:false,rainT:0,time:0,expect:null,lastSaid:null,bg:null};
const cellAt=(c,r)=>HB.cells[c+','+r];
let runVars={};
function hbLoad(lv){
  const g=lv.map.map(r=>r.split('')); HB.grid=g; HB.cols=g[0].length; HB.rows=g.length; GW=HB.cols;
  HB.cells={}; HB.tank=lv.tank||10; HB.water=HB.tank; HB.coins=lv.coins||0; HB.inv={zanahoria:0,tomate:0,calabaza:0};
  HB.stats={harvest:0,plant:0,water:0}; HB.raining=false; HB.rainT=lv.weather?360:0; HB.time=0; HB.expect=null; HB.lastSaid=null;
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0;
  let dpos={c:1,r:1};
  for(let r=0;r<HB.rows;r++)for(let c=0;c<HB.cols;c++){
    const ch=g[r][c];
    if(ch==='d'){dpos={c,r}; g[r][c]='.';}
    else if(ch==='s'){HB.cells[c+','+r]={c,r,crop:null,stage:0,growT:0,wet:false};}
  }
  const list=Object.values(HB.cells);
  if(lv.preset==='riego'){const dryIdx=new Set(); while(dryIdx.size<Math.min(lv.dry||5,list.length)) dryIdx.add(Math.floor(Math.random()*list.length)); list.forEach((cl,i)=>{cl.crop='zanahoria';cl.stage=1;cl.wet=!dryIdx.has(i);});}
  if(lv.preset==='cuenta'){const k=3+Math.floor(Math.random()*6); const ripe=new Set(); while(ripe.size<k) ripe.add(Math.floor(Math.random()*list.length)); list.forEach((cl,i)=>{cl.crop='zanahoria';cl.stage=ripe.has(i)?3:1;cl.wet=true;}); HB.expect=k;}
  if(lv.preset==='plantado') list.forEach(cl=>{cl.crop='zanahoria';cl.stage=0;cl.wet=false;});
  const D={i:0,c:dpos.c,r:dpos.r,x:dpos.c*T,y:dpos.r*T,w:40,h:34,dx:0,bubble:'',bubbleT:0,facing:1,held:null,act:0,actKind:'',inv:0};
  players=[D];
  HB.bg=hbMakeBg();
}
function say(D,t){D.bubble=t;D.bubbleT=70;}
function* hbWait(n){for(let i=0;i<n;i++) yield;}
function* hbStep(D,nc,nr,frames){const sx=D.x,sy=D.y; if(nc!==D.c) D.facing=Math.sign(nc-D.c); for(let f=1;f<=frames;f++){D.x=sx+(nc*T-sx)*f/frames; D.y=sy+(nr*T-sy)*f/frames; yield;} D.c=nc; D.r=nr;}
function* hbAct(p,b){
  const D=p, cell=()=>cellAt(D.c,D.r);
  switch(b.type){
    case 'h_mover': {
      const v={der:[1,0],izq:[-1,0],arr:[0,-1],aba:[0,1]}[b.args.d]||[1,0]; const n=Math.round(num(evalArg(p,b,'n'),0,40));
      for(let k=0;k<n;k++){const nc=D.c+v[0], nr=D.r+v[1]; if(nc<0||nr<0||nc>=HB.cols||nr>=HB.rows){say(D,'¡Borde!'); yield* hbWait(8); break;} yield* hbStep(D,nc,nr,10);}
      break; }
    case 'h_ir': {
      const tx=Math.round(num(evalArg(p,b,'x'),1,HB.cols))-1, ty=Math.round(num(evalArg(p,b,'y'),1,HB.rows))-1;
      let guard=0;
      while((D.c!==tx||D.r!==ty)&&guard++<80){ if(D.c!==tx) yield* hbStep(D,D.c+Math.sign(tx-D.c),D.r,7); else yield* hbStep(D,D.c,D.r+Math.sign(ty-D.r),7); }
      break; }
    case 'h_plantar': {
      const cl=cell(), crop=CROPS[b.args.c]?b.args.c:'zanahoria', cost=level.seedCost||0;
      D.act=12; D.actKind='plant';
      if(!cl) say(D,'Aquí no hay tierra'); else if(cl.crop) say(D,'Ya está sembrado'); else if(HB.coins<cost) say(D,'¡Sin monedas!');
      else {HB.coins-=cost; cl.crop=crop; cl.stage=0; cl.growT=0; cl.wet=HB.raining; HB.stats.plant++; burst(D.x+20,D.y+24,'#8b5a35',8,2); sfx('pick');}
      yield* hbWait(12); break; }
    case 'h_regar': {
      const cl=cell(); D.act=12; D.actKind='water';
      if(HB.water<=0) say(D,'¡Sin agua!');
      else {HB.water--; for(let k=0;k<8;k++) parts.push({x:D.x+14+Math.random()*12,y:D.y+18,vx:(Math.random()-.5)*1,vy:1.5+Math.random(),life:22,color:'#64d2ff',size:2.5}); if(cl&&cl.crop&&!cl.wet){cl.wet=true;HB.stats.water++;} sfx('drop');}
      yield* hbWait(12); break; }
    case 'h_cosechar': {
      const cl=cell(); D.act=10; D.actKind='harvest';
      if(cl&&cl.crop&&cl.stage>=3){HB.inv[cl.crop]++; HB.stats.harvest++; burst(D.x+20,D.y+22,cl.crop==='zanahoria'?'#ff9f0a':cl.crop==='tomate'?'#ff453a':'#ff9500',12,3); sfx('star'); cl.crop=null; cl.stage=0; cl.wet=false; cl.growT=0;}
      else if(cl&&cl.crop) say(D,'Todavía no está maduro');
      yield* hbWait(12); break; }
    case 'h_recargar': {
      if(HB.grid[D.r][D.c]==='w'){HB.water=HB.tank; sfx('door'); say(D,'💧 Tanque lleno');} else say(D,'Aquí no hay pozo');
      yield* hbWait(18); break; }
    case 'h_vender': {
      if(HB.grid[D.r][D.c]==='m'){let g=0; for(const k in HB.inv){g+=HB.inv[k]*CROPS[k].price; HB.inv[k]=0;} HB.coins+=g;
        if(g){say(D,'+'+g+' 🪙'); for(let k=0;k<14;k++) parts.push({x:D.x+20,y:D.y+10,vx:(Math.random()-.5)*3,vy:-2-Math.random()*2,life:30,color:'#ffd60a',size:3.5}); sfx('win');} else say(D,'No tengo cosecha');}
      else say(D,'Aquí no hay mercado');
      yield* hbWait(18); break; }
  }
}
function hbCond(p,c){
  const cl=cellAt(p.c,p.r);
  switch(c.type){
    case 'h_maduro': return !!(cl&&cl.crop&&cl.stage>=3);
    case 'h_seco': return !!(cl&&cl.crop&&!cl.wet);
    case 'h_vacia': return !!(cl&&!cl.crop);
    case 'h_lluvia': return HB.raining;
  }
  return false;
}
function hbRep(p,r){
  switch(r.type){
    case 'h_monedas': return HB.coins;
    case 'h_agua': return HB.water;
    case 'h_cosecha': return HB.inv.zanahoria+HB.inv.tomate+HB.inv.calabaza;
    case 'h_x': return p.c+1;
    case 'h_y': return p.r+1;
  }
  return 0;
}
function hbGoal(){
  const g=level.goal2; if(!g) return {done:false,text:'Modo libre'};
  if(g.k==='harvest') return {done:HB.stats.harvest>=g.n,text:`Cosecha ${Math.min(HB.stats.harvest,g.n)}/${g.n}`};
  if(g.k==='water') return {done:HB.stats.water>=g.n,text:`Plantas regadas ${Math.min(HB.stats.water,g.n)}/${g.n}`};
  if(g.k==='coins') return {done:HB.coins>=g.n,text:`Monedas ${HB.coins}/${g.n}`};
  if(g.k==='allwet'){const l=Object.values(HB.cells).filter(c=>c.crop), w=l.filter(c=>c.wet).length; return {done:l.length>0&&w===l.length,text:`Plantas regadas ${w}/${l.length}`};}
  if(g.k==='say') return {done:false,text:'Di el número de maduras'};
  return {done:false,text:''};
}
function hbUpdate(){
  lt++; HB.time++;
  runPrograms();
  const D=players[0];
  if(D.bubbleT>0) D.bubbleT--; if(D.act>0) D.act--;
  if(level.weather){ if(--HB.rainT<=0){HB.raining=!HB.raining; HB.rainT=HB.raining?240+Math.random()*180:400+Math.random()*300; if(HB.raining) sfx('drop');} }
  for(const cl of Object.values(HB.cells)){
    if(HB.raining&&cl.crop&&!cl.wet) cl.wet=true;
    if(!level.frozen&&cl.crop&&cl.stage<3&&cl.wet){ if(++cl.growT>=CROPS[cl.crop].grow){cl.stage++;cl.growT=0; if(cl.stage===3) burst(cl.c*T+20,cl.r*T+16,'#ffd60a',6,1.5);} }
  }
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.08;q.life--;}
  parts=parts.filter(q=>q.life>0);
  if(won) return;
  const g=level.goal2;
  if(g&&g.k==='say'&&D.bubbleT>0&&D.bubble!==HB.lastSaid){HB.lastSaid=D.bubble; if(String(D.bubble).trim()===String(HB.expect)){hbWin();return;} else toast('🤔 Ese no es el número correcto. Revisa tu variable y vuelve a probar.');}
  if(hbGoal().done){hbWin();return;}
  if(level.time&&HB.time>=level.time*60){
    won=true; playing=false; updatePlayBtn(); setGlow(new Set());
    modal(`<h3>🌙 Se acabó el día</h3><p>${hbGoal().text}. Mejora tu programa para que el dron trabaje más rápido y vuelve a intentarlo.</p>`,[['Volver a intentar','big',()=>{closeModal();stopGame();}]]);
  }
}
function hbWin(){
  if(won) return; won=true; sfx('win');
  for(let i=0;i<110;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  setTimeout(()=>finishLevel('🎉 ¡Misión cumplida!'),1100);
}

/* --- dibujo del huerto --- */
function hbMakeBg(){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR;
  const o=ctx; ctx=cv.getContext('2d'); ctx.scale(DPR,DPR);
  const g=HB.grid;
  for(let r=0;r<HB.rows;r++)for(let c=0;c<HB.cols;c++){
    const x=c*T,y=r*T,h=hash(c,r);
    ctx.fillStyle=(c+r)%2?'#7ccf5a':'#76c954'; ctx.fillRect(x,y,T,T);
    ctx.fillStyle='rgba(60,140,50,.35)'; for(let k=0;k<3;k++){const tx=x+4+((h>>(k*5))%32), ty=y+6+((h>>(k*4+3))%28); ctx.fillRect(tx,ty,2,5); ctx.fillRect(tx+3,ty+1,2,4);}
  }
  let houseDone=false;
  for(let r=0;r<HB.rows;r++)for(let c=0;c<HB.cols;c++){
    const ch=g[r][c], x=c*T, y=r*T;
    if(ch==='f'){ctx.fillStyle='#a0703f'; if(r===0||r===HB.rows-1){ctx.fillRect(x,y+16,T,5);ctx.fillRect(x,y+26,T,5);ctx.fillStyle='#7a5230';ctx.fillRect(x+4,y+10,6,26);ctx.fillRect(x+24,y+10,6,26);} else {ctx.fillRect(x+16,y,5,T);ctx.fillRect(x+26,y,5,T);ctx.fillStyle='#7a5230';ctx.fillRect(x+12,y+4,16,6);ctx.fillRect(x+12,y+24,16,6);}}
    else if(ch==='t'){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x+22,y+34,18,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#7a5230';ctx.fillRect(x+17,y+20,6,14);ctx.fillStyle='#2e8b3a';circ(x+20,y+14,15);ctx.fill();ctx.fillStyle='#3fa94b';circ(x+15,y+10,9);ctx.fill();circ(x+26,y+12,8);ctx.fill();}
    else if(ch==='b'){for(let k=0;k<4;k++){ctx.fillStyle=['#ff6b9a','#ffd60a','#ffffff','#bf5af2'][k];circ(x+8+k*8,y+14+((k*7)%14),3.5);ctx.fill();}}
    else if(ch==='p'){ctx.fillStyle='#3fa9f5';ctx.beginPath();ctx.ellipse(x+20,y+20,30,18,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.ellipse(x+12,y+14,9,3,-.3,0,Math.PI*2);ctx.fill();}
    else if(ch==='h'&&!houseDone){houseDone=true;
      ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(x+6,y+70,74,8);
      ctx.fillStyle='#f5e6c8'; ctx.fillRect(x+6,y+28,68,46); ctx.fillStyle='#c0392b'; ctx.beginPath(); ctx.moveTo(x,y+32); ctx.lineTo(x+40,y+2); ctx.lineTo(x+80,y+32); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#8a5a2b'; ctx.fillRect(x+32,y+48,16,26); ctx.fillStyle='#64d2ff'; ctx.fillRect(x+12,y+40,14,12); ctx.fillRect(x+54,y+40,14,12); ctx.fillStyle='#7f8c8d'; ctx.fillRect(x+56,y+6,8,16);}
    else if(ch==='w'){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x+20,y+34,17,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8e8e93';circ(x+20,y+22,15);ctx.fill();ctx.fillStyle='#3fa9f5';circ(x+20,y+22,10);ctx.fill();ctx.fillStyle='#7a5230';ctx.fillRect(x+4,y+2,4,22);ctx.fillRect(x+32,y+2,4,22);ctx.fillStyle='#c0392b';ctx.beginPath();ctx.moveTo(x,y+6);ctx.lineTo(x+20,y-6);ctx.lineTo(x+40,y+6);ctx.closePath();ctx.fill();}
    else if(ch==='m'){ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(x+2,y+34,40,5);ctx.fillStyle='#c8894a';ctx.fillRect(x+3,y+20,34,16);for(let k=0;k<5;k++){ctx.fillStyle=k%2?'#ffffff':'#ff453a';ctx.fillRect(x+k*8,y+4,8,12);}ctx.fillStyle='#7a5230';ctx.fillRect(x+3,y+16,3,20);ctx.fillRect(x+34,y+16,3,20);ctx.fillStyle='#ff9f0a';circ(x+12,y+22,3.5);ctx.fill();ctx.fillStyle='#ff453a';circ(x+20,y+22,3.5);ctx.fill();ctx.fillStyle='#30d158';circ(x+28,y+22,3.5);ctx.fill();}
  }
  ctx.font='bold 10px system-ui'; ctx.textAlign='center'; ctx.fillStyle='rgba(30,60,20,.55)';
  for(let c=1;c<HB.cols-1;c++) ctx.fillText(String(c+1),c*T+20,12);
  for(let r=1;r<HB.rows-1;r++) ctx.fillText(String(r+1),10,r*T+24);
  ctx=o; return cv;
}
function hbDrawCrop(cl){
  const x=cl.c*T, y=cl.r*T, cx=x+20, cy=y+22;
  if(!cl.crop) return;
  const lf=(a,len,w,col)=>{ctx.save();ctx.translate(cx,cy+6);ctx.rotate(a);ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(0,-len/2,w,len/2,0,0,Math.PI*2);ctx.fill();ctx.restore();};
  if(cl.stage===0){ctx.fillStyle='#4a2c17';for(const [a,b] of [[-6,2],[0,-2],[6,3]]){circ(cx+a,cy+b,2);ctx.fill();}return;}
  if(cl.stage===1){lf(-0.5,10,3,'#5ac83a');lf(0.5,10,3,'#4cb82e');return;}
  if(cl.stage===2){lf(-0.8,14,4,'#4cb82e');lf(-0.25,16,4,'#5ac83a');lf(0.3,16,4,'#4cb82e');lf(0.85,14,4,'#5ac83a');return;}
  if(cl.crop==='zanahoria'){lf(-0.5,18,4,'#3a9e2a');lf(0,20,4,'#4cb82e');lf(0.5,18,4,'#3a9e2a');ctx.fillStyle='#ff8c1a';ctx.beginPath();ctx.ellipse(cx,cy+8,8,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ffb35c';ctx.fillRect(cx-4,cy+5,3,2);}
  else if(cl.crop==='tomate'){ctx.fillStyle='#2e8b3a';circ(cx,cy+2,13);ctx.fill();ctx.fillStyle='#ff453a';for(const [a,b] of [[-6,0],[5,-3],[2,7]]){circ(cx+a,cy+b,4.5);ctx.fill();}ctx.fillStyle='rgba(255,255,255,.6)';circ(cx-7,cy-1,1.3);ctx.fill();}
  else {ctx.fillStyle='#3a9e2a';lf(-1,14,5,'#3a9e2a');ctx.fillStyle='#ff9500';ctx.beginPath();ctx.ellipse(cx,cy+6,12,9,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#d97a00';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-4,cy-2);ctx.lineTo(cx-5,cy+14);ctx.moveTo(cx+4,cy-2);ctx.lineTo(cx+5,cy+14);ctx.stroke();ctx.fillStyle='#6b4a2a';ctx.fillRect(cx-1.5,cy-5,3,5);}
}
function hbDrawDrone(D){
  const bob=Math.sin(frame*0.12)*2, x=D.x+20, y=D.y+16+bob;
  ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(D.x+20,D.y+34,13,4,0,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#3a3a3c'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x-13,y-9); ctx.lineTo(x+13,y+9); ctx.moveTo(x+13,y-9); ctx.lineTo(x-13,y+9); ctx.stroke();
  for(const [a,b] of [[-13,-9],[13,-9],[-13,9],[13,9]]){ctx.fillStyle='rgba(200,220,235,.55)';ctx.beginPath();ctx.ellipse(x+a,y+b,9,2.5+Math.abs(Math.sin(frame*0.9+a))*2,frame*0.6,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1c1c1e';circ(x+a,y+b,2);ctx.fill();}
  ctx.fillStyle='#0A84FF'; rr(x-10,y-8,20,16,6); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.3)'; rr(x-7,y-6,8,5,2); ctx.fill();
  ctx.fillStyle='#1c1c1e'; circ(x+D.facing*5,y+2,3.5); ctx.fill(); ctx.fillStyle='#64d2ff'; circ(x+D.facing*5,y+2,1.6); ctx.fill();
  ctx.fillStyle=frame%30<15?'#30d158':'#a6f4b8'; circ(x-5,y+3,1.8); ctx.fill();
  if(D.act>0&&D.actKind==='water'){ctx.fillStyle='#64d2ff';rr(x-4,y+8,8,6,2);ctx.fill();}
}
function hbMonitor(x,y,label,val,col){
  ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  const lw=ctx.measureText(label).width, vw=Math.max(28,ctx.measureText(String(val)).width+14);
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(x,y,lw+vw+18,24,7); ctx.fill(); ctx.strokeStyle='rgba(0,0,0,.12)'; ctx.lineWidth=1; ctx.stroke();
  ctx.fillStyle='#3a3a3c'; ctx.fillText(label,x+7,y+16);
  ctx.fillStyle=col; rr(x+lw+12,y+3,vw,18,9); ctx.fill();
  ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(String(val),x+lw+12+vw/2,y+16);
}
let _uvT=-1,_uv=[];
function usedVars(){
  if(_uvT===frame) return _uv; _uvT=frame;
  const set=new Set(level.vars||[]);
  const walk=b=>{if(!b) return; if(b.type&&b.type.startsWith('v_')&&b.args.v) set.add(b.args.v); walk(b.cond); if(b.argBlocks) for(const k in b.argBlocks) walk(b.argBlocks[k]); (b.body||[]).forEach(walk); (b.body2||[]).forEach(walk);};
  for(const st of stacksOf(0)) st.blocks.forEach(walk);
  _uv=[...set]; return _uv;
}
function hbDraw(){
  if(!HB.bg) return;
  ctx.drawImage(HB.bg,0,0,W,H);
  for(const cl of Object.values(HB.cells)){
    const x=cl.c*T,y=cl.r*T;
    ctx.fillStyle=cl.wet?'#5e3b22':'#8b5a35'; rr(x+2,y+2,T-4,T-4,5); ctx.fill();
    ctx.strokeStyle=cl.wet?'rgba(0,0,0,.25)':'rgba(60,30,10,.35)'; ctx.lineWidth=2;
    for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x+7,y+11+k*9);ctx.lineTo(x+T-7,y+11+k*9);ctx.stroke();}
    if(cl.wet){ctx.fillStyle='rgba(120,200,255,.5)';circ(x+9,y+9,1.6);ctx.fill();circ(x+31,y+30,1.6);ctx.fill();}
    hbDrawCrop(cl);
  }
  const D=players[0];
  if(D){
    ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.setLineDash([4,4]); ctx.strokeRect(D.c*T+1,D.r*T+1,T-2,T-2); ctx.setLineDash([]);
    hbDrawDrone(D);
  }
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life/20);ctx.fillStyle=q.color;if(q.conf){ctx.fillRect(q.x,q.y,q.size,q.size*1.6);}else{circ(q.x,q.y,q.size);ctx.fill();}}
  ctx.globalAlpha=1;
  if(HB.raining){ctx.fillStyle='rgba(30,50,80,.25)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(200,225,255,.6)';ctx.lineWidth=1.3;ctx.beginPath();for(let i=0;i<90;i++){const x=(i*53+frame*4)%(W+60)-30, y=(i*97+frame*11)%H; ctx.moveTo(x,y); ctx.lineTo(x-4,y+12);}ctx.stroke();}
  if(D) drawBubble(D);
  // monitores
  const mons=[['🪙 monedas',HB.coins,'#ff8c1a'],['💧 agua',HB.water+'/'+HB.tank,'#0a84ff'],['🧺 cosecha',HB.inv.zanahoria+HB.inv.tomate+HB.inv.calabaza,'#30b94d']];
  for(const v of usedVars()) mons.push([v,fmtNum(runVars[v]??0),'#ff8c1a']);
  let my=H-32-(mons.length-1)*27;
  for(const [l,v,c] of mons){hbMonitor(8,my,l,v,c); my+=27;}
  // meta, clima y tiempo
  const gl=hbGoal();
  ctx.font='bold 13px system-ui'; const gw=ctx.measureText('🎯 '+gl.text).width+24;
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(W-gw-8,8,gw,28,14); ctx.fill();
  ctx.fillStyle='#1d1d1f'; ctx.textAlign='center'; ctx.fillText('🎯 '+gl.text,W-gw/2-8,27);
  let ry=42;
  if(level.weather){ctx.fillStyle='rgba(255,255,255,.93)';rr(W-118,ry,110,24,12);ctx.fill();ctx.fillStyle='#1d1d1f';ctx.font='bold 12px system-ui';ctx.fillText(HB.raining?'🌧️ Lloviendo':'☀️ Despejado',W-63,ry+16);ry+=30;}
  if(level.time){const k=Math.min(1,HB.time/(level.time*60)); ctx.fillStyle='rgba(255,255,255,.93)';rr(W-168,ry,160,22,11);ctx.fill(); ctx.fillStyle='#ffd60a';rr(W-164,ry+4,152*(1-k),14,7);ctx.fill(); ctx.fillStyle='#1d1d1f';ctx.font='bold 11px system-ui';ctx.fillText('☀️ Día: '+Math.ceil(level.time-HB.time/60)+' s',W-88,ry+15);}
  if(!playing&&!won){
    ctx.fillStyle='rgba(20,24,40,.55)'; rr(W/2-210,H/2-34,420,68,20); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('▶ Pulsa «Jugar» para probar tu programa',W/2,H/2+7);
  }
}
