"use strict";
/* =========================================================
   FÚTBOL BOTS (1.º BGU)
   Coordenadas: x de 0 a 20 (izquierda → derecha), y de 0 a 12 (arriba → abajo)
   Ángulos: 0° = derecha (arco rival), 90° = arriba, 180° = izquierda, 270° = abajo
   ========================================================= */
const FWORLDS={
  entreno:{kind:'futbol',n:1,persist:false,name:'Entrenamiento',color:'#30b94d',desc:'Controla tu robot con el teclado: conducir, patear y hacer goles'},
  tactica:{kind:'futbol',n:2,name:'Coordenadas y ángulos',color:'#0a84ff',desc:'Tu robot juega solo: posiciones, ángulos y tiros precisos'},
  liga:{kind:'futbol',n:3,name:'La liga',color:'#ff9f0a',desc:'Partidos 2 contra 2: estados, roles y bloques con parámetros'},
};
const FTARGETS=[['balon','⚽ balón'],['arco','🥅 arco rival'],['miarco','🏠 mi arco'],['companero','🔵 compañero'],['rival','🔴 rival más cercano']];
const FMOVE=[S(B('tecla',{key:'ArrowRight'}),B('fu_mover',{d:'der'})),S(B('tecla',{key:'ArrowLeft'}),B('fu_mover',{d:'izq'})),S(B('tecla',{key:'ArrowUp'}),B('fu_mover',{d:'arr'})),S(B('tecla',{key:'ArrowDown'}),B('fu_mover',{d:'aba'})),S(B('tecla',{key:'Space'}),B('fu_patear',{n:8}))];
const FATK=[B('fu_ir',{t:'balon'}),B('si',{},[B('fu_mirar',{t:'arco'}),B('fu_patear',{n:8})],B('fu_tengo'))];
const FLEVELS=[
 {world:'entreno',id:'fb1',fmode:'match',nBlue:1,nRed:0,goal2:{k:'goals',n:1},title:'Primer gol',chips:['eventos','conducir'],newBlocks:['tecla','fu_mover','fu_patear'],players:1,
  goal:'⚽ Lleva el balón hasta el arco rival (a la derecha) y mete un gol.',
  explain:'Tu robot empuja el balón al tocarlo y lo patea hacia donde está mirando. Programa las 4 flechas para moverte y una tecla para patear. Si mantienes dos flechas a la vez, el robot va en diagonal.',
  hint:'«al presionar tecla →» + «mover → derecha» (y lo mismo con ←, ↑, ↓) y «al presionar tecla espacio» + «patear con fuerza 8».',
  sol:[FMOVE]},
 {world:'entreno',id:'fb2',fmode:'penal',keeper:'patrol',nBlue:1,goal2:{k:'goals',n:3},title:'Penales',chips:['puntería','tiempo'],newBlocks:[],players:1,
  goal:'🧤 Mete 3 penales. El arquero se mueve de un lado a otro: elige bien el momento.',
  explain:'Después de cada tiro, el balón vuelve al punto penal. Observa el <b>patrón</b> del arquero y patea cuando deje un lado libre. Cada misión del entrenamiento empieza desde cero: programa otra vez tus controles.',
  hint:'Programa de nuevo las flechas y la tecla para patear. Patea cuando el arquero esté arriba o abajo, no al centro.',
  sol:[FMOVE]},
 {world:'tactica',zone:'robot',noKeys:true,id:'fb3',fmode:'match',nBlue:1,nRed:0,goal2:{k:'goals',n:2},title:'Piloto al balón',chips:['por siempre','sensores'],newBlocks:['inicio','siempre','si','fu_ir','fu_tengo','fu_mirar'],players:1,
  goal:'🤖 Teclado apagado: programa a tu robot para que meta 2 goles él solo.',
  explain:'«ir hacia balón» da un paso hacia el balón. Cuando el sensor «¿tengo el balón?» es verdadero, el robot mira al arco rival y patea. Lo que programes en «Mi robot» se guarda para las siguientes misiones.',
  hint:'En «Mi robot»: «al hacer clic en ▶» → «por siempre» → «ir hacia balón» y «si ¿tengo el balón? entonces mirar a arco rival + patear con fuerza 8».',
  sol:[[S(B('inicio'),B('siempre',{},FATK))]]},
 {world:'tactica',zone:'nivel',noKeys:true,id:'fb4',fmode:'match',nBlue:1,nRed:0,cones:[[5,3],[15,3],[15,9],[5,9]],goal2:{k:'cones'},title:'Coordenadas',chips:['coordenadas x, y','secuencias'],newBlocks:['fu_irxy','fu_x','fu_y'],players:1,
  goal:'📍 Pasa por los 4 conos en orden (1 → 2 → 3 → 4) y después mete un gol.',
  explain:'La cancha es un plano: <b>x</b> va de 0 (izquierda) a 20 (derecha) y <b>y</b> de 0 (arriba) a 12 (abajo). Cada cono muestra sus coordenadas. «ir a x … y …» lleva al robot justo a ese punto.',
  hint:'En «Este nivel»: «al hacer clic en ▶», luego «ir a x 5 y 3», «ir a x 15 y 3», «ir a x 15 y 9», «ir a x 5 y 9» y al final un «por siempre» para buscar el balón y patear.',
  sol:[[S(B('inicio'),B('fu_irxy',{x:5,y:3}),B('fu_irxy',{x:15,y:3}),B('fu_irxy',{x:15,y:9}),B('fu_irxy',{x:5,y:9}),B('siempre',{},FATK))]]},
 {world:'tactica',zone:'nivel',noKeys:true,id:'fb5',fmode:'penal',keeper:'react',nBlue:1,goal2:{k:'goals',n:3},title:'Ángulos',chips:['ángulos','operadores'],newBlocks:['fu_apuntar','fu_ang','op_add','op_sub'],players:1,
  goal:'📐 Este arquero sigue el balón: si pateas al centro, ataja. Mete 3 goles apuntando a las esquinas.',
  explain:'Los ángulos se miden en grados: <b>0°</b> es hacia la derecha, <b>90°</b> arriba, <b>180°</b> izquierda y <b>270°</b> abajo. «ángulo hacia arco rival» te da la dirección al centro del arco; súmale o réstale unos grados para apuntar a una esquina.',
  hint:'«por siempre»: «ir hacia balón» y «si ¿tengo el balón? entonces apuntar a (ángulo hacia arco rival + 14) grados + patear con fuerza 9».',
  sol:[[S(B('inicio'),B('siempre',{},[B('fu_ir',{t:'balon'}),B('si',{},[B('fu_apuntar',{n:0},null,null,null,{n:B('op_add',{a:'',b:14},null,null,null,{a:B('fu_ang',{t:'arco'})})}),B('fu_patear',{n:9})],B('fu_tengo'))]))]]},
 {world:'liga',zone:'robot',noKeys:true,id:'fb6',fmode:'match',nBlue:2,nRed:2,rivalTier:'basic',goal2:{k:'win',n:3},time:180,vars:['estado'],title:'Estados',chips:['máquina de estados','2 contra 2'],newBlocks:['fu_lado','fu_dist','sisino','v_set','v_get','op_eq','op_lt'],players:1,
  goal:'🏟️ Partido 2 contra 2: gana metiendo 3 goles antes de que pasen 3 minutos. Tus 2 robots usan tu mismo programa.',
  explain:'Una <b>máquina de estados</b> decide qué modo usa el robot. Guarda el modo en la variable «estado»: si el balón está en tu campo, «defender»; si no, «atacar». Después, cada estado tiene su propio comportamiento.',
  hint:'En el «por siempre»: «si ¿balón en mi campo? entonces fijar estado a defender, si no fijar estado a atacar». Luego «si estado = atacar entonces (ir hacia balón…)» y «si estado = defender entonces (si distancia a balón < 3 entonces ir por el balón, si no ir hacia mi arco)».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('v_set',{v:'estado',n:'defender'})],B('fu_lado'),[B('v_set',{v:'estado',n:'atacar'})]),
     B('si',{},FATK,B('op_eq',{a:'',b:'atacar'},null,null,null,{a:B('v_get',{v:'estado'})})),
     B('si',{},[B('sisino',{},FATK,B('op_lt',{a:'',b:3},null,null,null,{a:B('fu_dist',{t:'balon'})}),[B('fu_ir',{t:'miarco'})])],B('op_eq',{a:'',b:'defender'},null,null,null,{a:B('v_get',{v:'estado'})}))]))]]},
 {world:'liga',zone:'robot',noKeys:true,id:'fb7',fmode:'match',nBlue:2,nRed:2,rivalTier:'basic2',goal2:{k:'win',n:3},time:180,title:'Roles',chips:['funciones con parámetro','arquero y delantero'],newBlocks:['fu_num','fu_hacia','fu_by','f_def','f_call','f_defp','f_callp','f_param'],players:1,
  goal:'🧤⚽ Gana el partido con roles: el robot 1 es arquero y el robot 2 es delantero.',
  explain:'«mi número» vale 1 o 2. Separa el programa en <b>bloques propios</b>: «arquero» y «delantero». Un bloque con <b>valor</b> recibe un número, por ejemplo «patear hacia (ángulo)», y lo usa adentro con el bloque «valor».',
  hint:'«si mi número = 1 entonces arquero si no delantero». Arquero: «paso hacia x 1.5 y (balón y)» y, si el balón está a menos de 2, patear. Delantero: ir hacia el balón y «patear hacia (ángulo hacia arco rival)».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('f_call',{name:'arquero'})],B('op_eq',{a:'',b:1},null,null,null,{a:B('fu_num')}),[B('f_call',{name:'delantero'})])])),
     S(B('f_def',{name:'arquero'}),B('fu_hacia',{x:1.5,y:6},null,null,null,{y:B('fu_by')}),B('si',{},[B('fu_ir',{t:'balon'}),B('f_callp',{name:'patear hacia',n:0},null,null,null,{n:B('fu_ang',{t:'arco'})})],B('op_lt',{a:'',b:2},null,null,null,{a:B('fu_dist',{t:'balon'})}))),
     S(B('f_def',{name:'delantero'}),B('fu_ir',{t:'balon'}),B('si',{},[B('f_callp',{name:'patear hacia',n:0},null,null,null,{n:B('fu_ang',{t:'arco'})})],B('fu_tengo'))),
     S(B('f_defp',{name:'patear hacia'}),B('fu_apuntar',{n:0},null,null,null,{n:B('f_param')}),B('fu_patear',{n:9}))]]},
];
(function(){const learned=new Set(); for(const lv of FLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();
const FFREE={world:'liga',id:'flibre',title:'Partido',free:true,battle:true,zone:'robot',noKeys:true,fmode:'match',nBlue:2,nRed:2,goal2:{k:'win',n:3},time:180,chips:['partido'],newBlocks:[],players:1,
  blocks:[...new Set([...FLEVELS.flatMap(l=>l.newBlocks),'repetir','esperar','hasta','op_gt','op_and','op_or','op_not','op_mul','op_rand','v_chg','decir','fu_bx'])].filter(t=>t!=='tecla'),
  goal:'🏆 Partido 2 contra 2 contra un equipo del profe: gana quien meta 3 goles. Tienes 3 minutos.',
  explain:'Elige el rival y prueba tu mejor estrategia: estados, roles, ángulos y bloques propios.',
  hint:'Empieza con el programa de la misión «Roles» y mejóralo: ¿qué pasa si tu delantero espera el balón en vez de perseguirlo siempre?',
  sol:FLEVELS[6].sol};
const FRIVALS=[['basic','🙂 Fácil'],['basic2','😠 Medio'],['good','🤖 Difícil'],['pro','👨‍🏫 Profe']];

const FB={ball:null,bots:[],foes:[],score:{blue:0,red:0},time:0,pause:0,banner:'',cones:[],coneIdx:0,shotT:0,kicked:false};
const FL={x0:20,x1:780,y0:20,y1:460,gy0:170,gy1:310};
const toPx=v=>v*T, toT=v=>Math.round(v/T*10)/10;
function fuMkBot(team,x,y,num,tier){return {team,i:team==='blue'?0:-1,num,x,y,r:15,facing:team==='blue'?0:Math.PI,mvx:0,mvy:0,vx:0,vy:0,cd:0,sx:x,sy:y,tier,bubble:'',bubbleT:0,w:30,h:30,held:null,depth:0,params:[],msgs:new Set()};}
function fuKickoff(){
  const lv=level, B=FB.ball;
  if(lv.fmode==='penal'){B.x=toPx(14);B.y=toPx(6);}
  else {B.x=toPx(10);B.y=toPx(6);}
  B.vx=B.vy=0;
  for(const b of [...FB.bots,...FB.foes]){b.x=b.sx;b.y=b.sy;b.vx=b.vy=0;b.facing=b.team==='blue'?0:Math.PI;}
  FB.kicked=false; FB.shotT=0;
}
function fuLoad(lv){
  FB.ball={x:0,y:0,vx:0,vy:0,r:9}; FB.bots=[]; FB.foes=[]; FB.score={blue:0,red:0}; FB.time=0; FB.pause=0; FB.banner='';
  FB.cones=(lv.cones||[]).map(([x,y],k)=>({x:toPx(x),y:toPx(y),cx:x,cy:y,n:k+1,done:false})); FB.coneIdx=0;
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0; GW=20;
  if(lv.fmode==='penal'){ FB.bots.push(fuMkBot('blue',toPx(12),toPx(6),1)); FB.foes.push(fuMkBot('red',toPx(19.1),toPx(6),1,'keeper')); }
  else{
    const nb=lv.nBlue||1; const posB=nb===1?[[4,6]]:[[3,6],[7,6]];
    posB.forEach(([x,y],k)=>FB.bots.push(fuMkBot('blue',toPx(x),toPx(y),k+1)));
    const tier=lv.battle?(store.frival||'basic'):lv.rivalTier;
    const posR=(lv.nRed||0)===2?[[17,6],[13,6]]:[];
    posR.forEach(([x,y],k)=>FB.foes.push(fuMkBot('red',toPx(x),toPx(y),k+1,tier)));
  }
  players=FB.bots;
  fuKickoff();
}
function fuTarget(b,t){
  const own=b.team==='blue';
  if(t==='balon') return FB.ball;
  if(t==='arco') return {x:own?FL.x1+10:FL.x0-10,y:240};
  if(t==='miarco') return {x:own?FL.x0+30:FL.x1-30,y:240};
  if(t==='companero'){const m=(own?FB.bots:FB.foes).filter(o=>o!==b); return m[0]||b;}
  if(t==='rival') return brNearestOf(b,own?FB.foes:FB.bots)||b;
  return null;
}
function brNearestOf(b,list){let best=null,bd=1e9; for(const o of list){const d=dist(b,o); if(d<bd){bd=d;best=o;}} return best;}
const fuHas=b=>dist(b,FB.ball)<b.r+FB.ball.r+9;
function fuKick(b,force){
  if(b.cd>0||!fuHas(b)) return false;
  const sp=Math.max(1,Math.min(10,force))*1.35;
  FB.ball.vx=Math.cos(b.facing)*sp; FB.ball.vy=Math.sin(b.facing)*sp; FB.ball.x=b.x+Math.cos(b.facing)*(b.r+FB.ball.r+2); FB.ball.y=b.y+Math.sin(b.facing)*(b.r+FB.ball.r+2); FB.ball.ghost=b; FB.ball.ghostT=10; b.cd=20; FB.kicked=true; sfx('hit');
  return true;
}
const angDeg=(b,o)=>{let a=Math.atan2(-(o.y-b.y),o.x-b.x)*180/Math.PI; if(a<0)a+=360; return Math.round(a);};
function* fuAct(p,b){
  switch(b.type){
    case 'fu_mover': {const v={der:[1,0],izq:[-1,0],arr:[0,-1],aba:[0,1]}[b.args.d]||[1,0]; p.mvx+=v[0]*3; p.mvy+=v[1]*3; break;}
    case 'fu_ir': {const o=fuTarget(p,b.args.t); if(o) fuStep(p,o,2.8); break;}
    case 'fu_hacia': {const o={x:toPx(num(evalArg(p,b,'x'),0,20)),y:toPx(num(evalArg(p,b,'y'),0,12))}; fuStep(p,o,2.8); break;}
    case 'fu_irxy': {const o={x:toPx(num(evalArg(p,b,'x'),0,20)),y:toPx(num(evalArg(p,b,'y'),0,12))}; let g=0; while(dist(p,o)>3&&g++<400){fuStep(p,o,2.8); yield;} break;}
    case 'fu_mirar': {const o=fuTarget(p,b.args.t); if(o) p.facing=Math.atan2(o.y-p.y,o.x-p.x); break;}
    case 'fu_apuntar': {const d=num(evalArg(p,b,'n'),-720,720); p.facing=-d*Math.PI/180; break;}
    case 'fu_patear': fuKick(p,num(evalArg(p,b,'n'),1,10)); break;
  }
}
function fuStep(p,o,sp){let vx=o.x-p.x, vy=o.y-p.y; const d=Math.hypot(vx,vy); if(d<1) return; const k=Math.min(sp,d)/d; p.mvx+=vx*k; p.mvy+=vy*k;}
function fuCond(p,c){
  switch(c.type){
    case 'fu_tengo': return fuHas(p);
    case 'fu_lado': return p.team==='blue'?FB.ball.x<400:FB.ball.x>400;
  }
  return false;
}
function fuRep(p,r){
  switch(r.type){
    case 'fu_dist': {const o=fuTarget(p,r.args.t); return o?toT(dist(p,o)):0;}
    case 'fu_ang': {const o=fuTarget(p,r.args.t); return o?angDeg(p,o):0;}
    case 'fu_x': return toT(p.x);
    case 'fu_y': return toT(p.y);
    case 'fu_bx': return toT(FB.ball.x);
    case 'fu_by': return toT(FB.ball.y);
    case 'fu_num': return p.num;
  }
  return 0;
}
function fuFoeAI(f){
  const Bl=FB.ball, goalL={x:FL.x0-10,y:240};
  if(f.tier==='keeper'){
    let ty;
    if(level.keeper==='patrol') ty=240+Math.sin(lt*0.035)*62;
    else ty=Math.max(190,Math.min(290,Bl.y));
    const sp=level.keeper==='patrol'?2.2:1.15;
    const dy=ty-f.y; f.mvy+=Math.max(-sp,Math.min(sp,dy)); f.x=f.sx; f.facing=Math.PI;
    return;
  }
  const tier=f.tier, sp={basic:1.6,basic2:2.2,good:2.4,pro:2.8}[tier]||2;
  const keeperRole=(tier==='good'||tier==='pro')&&f.num===1;
  if(keeperRole){
    const ty=Math.max(185,Math.min(295,Bl.y)); fuStep(f,{x:FL.x1-28,y:ty},sp*0.9);
    if(dist(f,Bl)<70){fuStep(f,Bl,sp); f.facing=Math.atan2(Bl.y-f.y,Bl.x-f.x)+(Bl.y<240?-0.6:0.6); if(f.cd<=0&&fuHas(f)){f.facing=Math.atan2(goalL.y-f.y,goalL.x-f.x)+(Math.random()-.5)*0.6; fuKick(f,9);}}
    return;
  }
  const smart=tier==='good'||tier==='pro';
  if(smart){
    const gx=Bl.x-goalL.x, gy=Bl.y-goalL.y, gd=Math.hypot(gx,gy)||1, behind={x:Bl.x+gx/gd*22,y:Bl.y+gy/gd*22};
    if(dist(f,behind)>14&&f.x<Bl.x+5) fuStep(f,{x:Bl.x+30,y:Bl.y+(f.y<Bl.y?-30:30)},sp); else fuStep(f,dist(f,behind)>10?behind:Bl,sp);
  } else fuStep(f,Bl,sp);
  if(fuHas(f)&&f.cd<=0){const jit=tier==='pro'?0.08:tier==='good'?0.15:0.35; f.facing=Math.atan2(goalL.y-f.y,goalL.x-f.x)+(Math.random()-.5)*jit; fuKick(f,tier==='basic'?6:8);}
}
function fuUpdate(){
  lt++;
  const all=[...FB.bots,...FB.foes];
  for(const b of all){b.mvx=0;b.mvy=0;if(b.cd>0)b.cd--;if(b.bubbleT>0)b.bubbleT--;}
  if(FB.pause>0){ if(--FB.pause===0){FB.banner=''; fuKickoff();} return; }
  FB.time++;
  runPrograms();
  for(const f of FB.foes) fuFoeAI(f);
  for(const b of all){
    let vx=b.mvx, vy=b.mvy; const s=Math.hypot(vx,vy), mx=b.team==='blue'?3:3.2;
    if(s>mx){vx=vx/s*mx;vy=vy/s*mx;}
    b.x+=vx; b.y+=vy; b.vx=vx; b.vy=vy;
    if(s>0.2&&b.team==='blue'&&!b.aimLock) b.facing=Math.atan2(vy,vx);
    b.x=Math.max(FL.x0+b.r,Math.min(FL.x1-b.r,b.x)); b.y=Math.max(FL.y0+b.r,Math.min(FL.y1-b.r,b.y));
  }
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],c=all[j],d=dist(a,c); if(d>0&&d<a.r+c.r){const o=(a.r+c.r-d)/2,nx=(c.x-a.x)/d,ny=(c.y-a.y)/d; a.x-=nx*o;a.y-=ny*o;c.x+=nx*o;c.y+=ny*o;}}
  const Bl=FB.ball;
  if(Bl.ghostT>0) Bl.ghostT--;
  for(const b of all){if(Bl.ghostT>0&&Bl.ghost===b) continue; const d=dist(b,Bl); if(d<b.r+Bl.r&&d>0){const nx=(Bl.x-b.x)/d, ny=(Bl.y-b.y)/d; Bl.x=b.x+nx*(b.r+Bl.r+0.5); Bl.y=b.y+ny*(b.r+Bl.r+0.5); const push=Math.max(0,b.vx*nx+b.vy*ny); const vn=Bl.vx*nx+Bl.vy*ny; if(vn<0){Bl.vx-=1.6*vn*nx;Bl.vy-=1.6*vn*ny;} Bl.vx+=nx*(push*1.15+0.3); Bl.vy+=ny*(push*1.15+0.3); if(b.tier==='keeper'&&Math.hypot(Bl.vx,Bl.vy)>3){sfx('drop');}}}
  Bl.x+=Bl.vx; Bl.y+=Bl.vy; Bl.vx*=0.985; Bl.vy*=0.985;
  if(Bl.y<FL.y0+Bl.r){Bl.y=FL.y0+Bl.r;Bl.vy=Math.abs(Bl.vy)*0.8;}
  if(Bl.y>FL.y1-Bl.r){Bl.y=FL.y1-Bl.r;Bl.vy=-Math.abs(Bl.vy)*0.8;}
  const inMouth=Bl.y>FL.gy0+4&&Bl.y<FL.gy1-4;
  if(Bl.x<FL.x0+Bl.r&&!inMouth){Bl.x=FL.x0+Bl.r;Bl.vx=Math.abs(Bl.vx)*0.8;}
  if(Bl.x>FL.x1-Bl.r&&!inMouth){Bl.x=FL.x1-Bl.r;Bl.vx=-Math.abs(Bl.vx)*0.8;}
  for(const c of FB.cones) if(!c.done&&c.n===FB.coneIdx+1&&FB.bots.some(b=>dist(b,c)<26)){c.done=true;FB.coneIdx++;burst(c.x,c.y,'#ff9f0a',12,2.5);sfx('star');}
  let scored=null;
  if(Bl.x<FL.x0-4&&inMouth) scored='red';
  if(Bl.x>FL.x1+4&&inMouth) scored='blue';
  if(scored){
    const valid=!(scored==='blue'&&level.goal2&&level.goal2.k==='cones'&&FB.coneIdx<FB.cones.length);
    if(valid){FB.score[scored]++; FB.banner=scored==='blue'?'¡GOOOL! ⚽':'Gol del rival'; if(scored==='blue'){sfx('win');for(let k=0;k<40;k++)parts.push({x:Bl.x,y:Bl.y,vx:(Math.random()-.5)*6,vy:(Math.random()-.5)*6,life:50,color:['#ffd60a','#0a84ff','#ffffff'][k%3],size:3.5});}else sfx('hurt');}
    else {FB.banner='Primero pasa por los conos'; toast('📍 El gol no vale: primero pasa por los 4 conos en orden.');}
    FB.pause=80;
  }
  if(level.fmode==='penal'&&!scored&&FB.kicked){ FB.shotT++; if(FB.shotT>140||(FB.shotT>25&&Math.hypot(Bl.vx,Bl.vy)<0.35)){FB.banner='¡Atajada!';FB.pause=50;} }
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.05;q.life--;}
  parts=parts.filter(q=>q.life>0);
  if(won) return;
  const g=fuGoal(); if(g.done){fuWin();return;}
  if(level.time&&FB.time>=level.time*60||(level.goal2&&level.goal2.k==='win'&&FB.score.red>=level.goal2.n)){
    if(FB.score.blue>FB.score.red){fuWin();return;}
    won=true; playing=false; updatePlayBtn(); setGlow(new Set());
    modal(`<h3>${FB.score.blue===FB.score.red?'🤝 Empate':'😵 Ganó el equipo rojo'}</h3><p>Marcador ${FB.score.blue} – ${FB.score.red}. Mejora la estrategia de tus robots y juega la revancha.</p>`,[['Revancha','big',()=>{closeModal();stopGame();}]]);
  }
}
function fuGoal(){
  const g=level.goal2; if(!g) return {done:false,text:''};
  if(g.k==='goals') return {done:FB.score.blue>=g.n,text:`⚽ Goles ${Math.min(FB.score.blue,g.n)}/${g.n}`};
  if(g.k==='cones') return {done:FB.coneIdx>=FB.cones.length&&FB.score.blue>=1,text:FB.coneIdx<FB.cones.length?`📍 Conos ${FB.coneIdx}/${FB.cones.length}`:'⚽ ¡Ahora mete el gol!'};
  if(g.k==='win') return {done:FB.score.blue>=g.n,text:`🔵 ${FB.score.blue} – ${FB.score.red} 🔴`};
  return {done:false,text:''};
}
function fuWin(){
  if(won) return; won=true; sfx('win');
  for(let i=0;i<110;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  setTimeout(()=>finishLevel(level.goal2&&level.goal2.k==='win'?'🏆 ¡Tu equipo ganó el partido!':'🎉 ¡Misión cumplida!'),1100);
}
let FBG=null;
function fuMakeBg(){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR;
  const o=ctx; ctx=cv.getContext('2d'); ctx.scale(DPR,DPR);
  ctx.fillStyle='#2f7d3a'; ctx.fillRect(0,0,W,H);
  for(let k=0;k<10;k++){ctx.fillStyle=k%2?'#3c9a48':'#43a551'; ctx.fillRect(FL.x0+k*76,FL.y0,76,FL.y1-FL.y0);}
  ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineWidth=3;
  ctx.strokeRect(FL.x0,FL.y0,FL.x1-FL.x0,FL.y1-FL.y0);
  ctx.beginPath(); ctx.moveTo(400,FL.y0); ctx.lineTo(400,FL.y1); ctx.stroke();
  circ(400,240,56); ctx.stroke(); ctx.fillStyle='#fff'; circ(400,240,4); ctx.fill();
  ctx.strokeRect(FL.x0,120,90,240); ctx.strokeRect(FL.x1-90,120,90,240);
  ctx.strokeRect(FL.x0,180,36,120); ctx.strokeRect(FL.x1-36,180,36,120);
  circ(FL.x1-180,240,3.5); ctx.fill(); circ(FL.x0+180,240,3.5); ctx.fill();
  for(const [gx,dir,col] of [[FL.x0,-1,'#0a84ff'],[FL.x1,1,'#ff453a']]){
    ctx.fillStyle='rgba(255,255,255,.18)'; ctx.fillRect(dir<0?gx-18:gx,FL.gy0,18,FL.gy1-FL.gy0);
    ctx.strokeStyle='rgba(255,255,255,.5)'; ctx.lineWidth=1; for(let y=FL.gy0;y<=FL.gy1;y+=10){ctx.beginPath();ctx.moveTo(gx,y);ctx.lineTo(gx+dir*18,y);ctx.stroke();}
    ctx.fillStyle=col; ctx.fillRect(gx-3,FL.gy0-3,6,6); ctx.fillRect(gx-3,FL.gy1-3,6,6);
  }
  ctx.font='bold 10px system-ui'; ctx.textAlign='center'; ctx.fillStyle='rgba(255,255,255,.75)';
  for(let x=0;x<=20;x+=2) ctx.fillText(String(x),x*T,13);
  ctx.textAlign='left'; for(let y=2;y<=10;y+=2) ctx.fillText(String(y),3,y*T+4);
  ctx=o; return cv;
}
function fuDrawBot(b){
  const col=b.team==='blue'?'#0a84ff':'#ff453a', dark=b.team==='blue'?'#0060c7':'#c4261d';
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(b.x+2,b.y+12,15,5,0,0,Math.PI*2); ctx.fill();
  ctx.save(); ctx.translate(b.x,b.y);
  ctx.fillStyle=dark; circ(0,0,16); ctx.fill(); ctx.fillStyle=col; circ(0,-2,15); ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText(b.tier==='keeper'?'🧤':String(b.num),0,2);
  ctx.rotate(b.facing);
  ctx.fillStyle='#1c1c1e'; rr(8,-8,8,16,4); ctx.fill(); ctx.fillStyle='#64d2ff'; circ(13,-4,2); ctx.fill(); circ(13,4,2); ctx.fill();
  ctx.restore();
}
function fuDraw(){
  if(!FB.ball) return;
  if(!FBG) FBG=fuMakeBg();
  ctx.drawImage(FBG,0,0,W,H);
  for(const c of FB.cones){ ctx.fillStyle=c.done?'rgba(48,209,88,.9)':(c.n===FB.coneIdx+1?'#ff9f0a':'rgba(255,159,10,.55)'); ctx.beginPath(); ctx.moveTo(c.x,c.y-14); ctx.lineTo(c.x+10,c.y+10); ctx.lineTo(c.x-10,c.y+10); ctx.closePath(); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillRect(c.x-6,c.y-1,12,3);
    ctx.font='bold 11px system-ui'; ctx.textAlign='center'; ctx.fillStyle='rgba(0,0,0,.55)'; rr(c.x-26,c.y+13,52,17,8); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillText(`${c.n}: (${c.cx}, ${c.cy})`,c.x,c.y+25); }
  for(const b of [...FB.bots,...FB.foes]) fuDrawBot(b);
  const Bl=FB.ball;
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(Bl.x+2,Bl.y+7,9,4,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#fff'; circ(Bl.x,Bl.y,Bl.r); ctx.fill(); ctx.strokeStyle='#1c1c1e'; ctx.lineWidth=1.2; ctx.stroke();
  ctx.fillStyle='#1c1c1e'; const a=(Bl.x+Bl.y)*0.08; for(let k=0;k<3;k++){const ang=a+k*2.1; circ(Bl.x+Math.cos(ang)*4.5,Bl.y+Math.sin(ang)*4.5,2.3); ctx.fill();}
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life/20);ctx.fillStyle=q.color;if(q.conf){ctx.fillRect(q.x,q.y,q.size,q.size*1.6);}else{circ(q.x,q.y,q.size);ctx.fill();}}
  ctx.globalAlpha=1;
  for(const p of FB.bots) if(p.bubbleT>0) drawBubble({...p,x:p.x-15,y:p.y-16,w:30,h:30});
  const g=fuGoal(); ctx.font='bold 14px system-ui'; const gw=ctx.measureText(g.text).width+28;
  ctx.fillStyle='rgba(20,20,28,.78)'; rr(W/2-gw/2,24,gw,28,14); ctx.fill(); ctx.fillStyle='#fff'; ctx.textAlign='center'; ctx.fillText(g.text,W/2,43);
  if(level.time){const left=Math.max(0,level.time-Math.floor(FB.time/60)); ctx.fillStyle='rgba(255,255,255,.9)'; rr(W/2-34,56,68,20,10); ctx.fill(); ctx.fillStyle='#1d1d1f'; ctx.font='bold 12px system-ui'; ctx.fillText(`⏱ ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`,W/2,70);}
  if(FB.banner){ctx.fillStyle='rgba(20,20,28,.7)'; rr(W/2-170,H/2-40,340,70,20); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 30px system-ui'; ctx.fillText(FB.banner,W/2,H/2+6);}
  if(!playing&&!won){
    ctx.fillStyle='rgba(20,24,40,.55)'; rr(W/2-210,H/2-34,420,68,20); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('▶ Pulsa «Jugar» para probar tu programa',W/2,H/2+7);
  }
}

