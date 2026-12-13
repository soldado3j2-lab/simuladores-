"use strict";
/* =========================================================
   CIUDAD TYCOON (3.º BGU)
   Vista desde arriba. El alumno programa la CENTRAL de la ciudad
   (una placa tipo Arduino): lee sensores con valores reales
   (LDR 0–1023, temperatura en °C, sensor magnético, PIR, reloj)
   y enciende o apaga aparatos. Un día dura unos 60 s de juego.
   Junto a los bloques se ve el código Arduino equivalente.
   ========================================================= */

/* --- bloques --- */
const CTDEVS=[['postes','💡 postes de luz'],['casa','🏠 luces de la casa'],['ventilador','🌀 ventilador'],['sirena','🚨 sirena']];
Object.assign(DEFS,{
  ct_encender:{cat:'ac',parts:['encender',{k:'d',type:'dev',def:'postes'}]},
  ct_apagar:{cat:'ac',parts:['apagar',{k:'d',type:'dev',def:'postes'}]},
  ct_cobrar:{cat:'ac',parts:['cobrar al cliente 🪙']},
  ct_serial:{cat:'lo',parts:['escribir en el monitor serie',{k:'t',type:'text',def:''}]},
  ct_luz:{cat:'se',rep:true,parts:['sensor de luz (LDR)']},
  ct_temp:{cat:'se',rep:true,parts:['temperatura °C']},
  ct_hora:{cat:'se',rep:true,parts:['hora']},
  ct_puerta:{cat:'se',bool:true,parts:['¿puerta abierta?']},
  ct_cliente:{cat:'se',bool:true,parts:['¿cliente en la tienda?']},
});
for(const k of ['ct_encender','ct_apagar','ct_cobrar','ct_serial','ct_luz','ct_temp','ct_hora','ct_puerta','ct_cliente']) ORDER.push(k);

/* --- mundos y misiones --- */
const CWORLDS={
  entreno:{n:1,name:'Entrenamiento',color:'#5e5ce6',desc:'Tú eres la central: maneja la ciudad con el teclado',persist:false},
  casa:{n:2,name:'Casa inteligente',color:'#30b0c7',desc:'Sensores reales y monitor serie: la ciudad funciona sola'},
  ciudad:{n:3,name:'La ciudad',color:'#ff9f0a',desc:'Alarma, escenas y el código Arduino de tu ciudad'},
};
const CLEVELS=[
 {world:'entreno',id:'ct1',title:'Luces de la calle',chips:['eventos','actuadores'],newBlocks:['tecla','ct_encender','ct_apagar'],players:1,
  from:17,to:31,dev:['postes'],goal2:{k:'postes',pct:80},
  goal:'💡 Enciende los postes cuando oscurezca y apágalos al amanecer, usando el teclado.',
  explain:'Tú eres la <b>central</b> de la ciudad: la placa que manda a los aparatos. Programa una tecla para <b>encender</b> los postes y otra para <b>apagarlos</b>. En Ecuador anochece cerca de las 18:00 y amanece cerca de las 6:00.',
  hint:'«al presionar tecla L» + «encender 💡 postes de luz», y «al presionar tecla A» + «apagar 💡 postes de luz». Mira el reloj: enciende cuando oscurezca y apaga cuando salga el sol.',
  sol:[[S(B('tecla',{key:'KeyL'}),B('ct_encender',{d:'postes'})),S(B('tecla',{key:'KeyA'}),B('ct_apagar',{d:'postes'}))]]},
 {world:'entreno',id:'ct2',title:'La tienda abre',chips:['eventos','dinero'],newBlocks:['ct_cobrar'],players:1,
  from:8,to:20,dev:['postes','tienda'],goal2:{k:'ventas',n:6},
  goal:'🛒 Cobra a 6 clientes antes de que cierre la tienda.',
  explain:'Los clientes llegan a la puerta de la tienda y esperan un ratito. Si nadie les cobra, se van sin comprar. Programa una tecla para <b>cobrar</b>: cada venta da 5 🪙.',
  hint:'«al presionar tecla C» + «cobrar al cliente 🪙». Pulsa C cuando veas a un cliente esperando en la puerta.',
  sol:[[S(B('tecla',{key:'KeyC'}),B('ct_cobrar'))]]},
 {world:'casa',zone:'robot',noKeys:true,id:'ct3',title:'Monitor serie',chips:['sensor de luz','monitor serie'],newBlocks:['inicio','siempre','ct_serial','ct_luz','esperar'],players:1,
  from:16,to:20.5,dev:['postes'],goal2:{k:'lecturas'},
  goal:'📟 Escribe en el monitor serie el valor del sensor de luz, de día y de noche.',
  explain:'El <b>LDR</b> es un sensor de luz: la placa lo lee como un número de <b>0 a 1023</b>. Antes de usar un sensor hay que conocerlo: escribe su valor en el <b>monitor serie</b> (abajo a la derecha) y mira cómo cambia cuando anochece. ¡Anota los números!',
  hint:'En «Mi robot»: «al hacer clic en ▶» + «por siempre» con «escribir en el monitor serie (sensor de luz)» y «esperar 0.5 segundos». Arrastra el bloque redondo «sensor de luz (LDR)» al hueco blanco.',
  sol:[[S(B('inicio'),B('siempre',{},[B('ct_serial',{t:''},null,null,null,{t:B('ct_luz')}),B('esperar',{n:0.5})]))]]},
 {world:'casa',zone:'robot',noKeys:true,id:'ct4',title:'Postes automáticos',chips:['si/si no','umbral'],newBlocks:['sisino','op_lt'],players:1,
  from:12,to:36,dev:['postes'],goal2:{k:'postes',pct:90},
  goal:'🌙 Los postes deben encenderse solos de noche y apagarse de día, durante un día completo.',
  explain:'En el monitor serie viste que de día el LDR marca cerca de 900 y de noche menos de 100. Elige un <b>umbral</b> en el medio, como 400: si la luz es menor que el umbral, es de noche.',
  hint:'Cambia tu programa: «por siempre» con «si (sensor de luz) &lt; 400 entonces encender postes, si no apagar postes».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ct_encender',{d:'postes'})],B('op_lt',{a:'',b:400},null,null,null,{a:B('ct_luz')}),[B('ct_apagar',{d:'postes'})])]))]]},
 {world:'casa',zone:'robot',noKeys:true,id:'ct5',title:'Tienda automática',chips:['si… entonces','sensor de movimiento'],newBlocks:['si','ct_cliente'],players:1,
  from:7,to:21,dev:['postes','tienda'],goal2:{k:'ventas',n:8},
  goal:'🤖 La tienda cobra sola: vende a 8 clientes en un día.',
  explain:'En la puerta de la tienda hay un <b>sensor de movimiento (PIR)</b> que detecta si hay un cliente. Agrega un <b>segundo programa</b> al lado del de los postes: los dos funcionan al mismo tiempo.',
  hint:'Otro «al hacer clic en ▶» con «por siempre» y adentro «si ¿cliente en la tienda? entonces cobrar al cliente».',
  sol:[[S(B('inicio'),B('siempre',{},[B('si',{},[B('ct_cobrar')],B('ct_cliente'))]))]]},
 {world:'casa',zone:'robot',noKeys:true,id:'ct6',title:'Ventilador',chips:['temperatura','histéresis'],newBlocks:['ct_temp','op_gt'],players:1,
  from:9,to:19,dev:['postes','tienda','ventilador'],goal2:{k:'fan',pct:95,max:18},
  goal:'🌡️ Que la casa no pase de 28 °C ni se enfríe de más con el ventilador, sin prenderlo y apagarlo a cada rato (máximo 18 cambios).',
  explain:'Si dejas el ventilador siempre prendido, en la mañana la casa se pone helada (menos de 22 °C) y se gasta energía. El sensor de temperatura da valores que tiemblan un poco. Si usas un solo número (por ejemplo «si pasa de 26 enciende, si no apaga»), el ventilador se prende y apaga sin parar y se daña. Usa <b>dos umbrales</b> (histéresis): enciende sobre 27 °C y apaga bajo 24 °C.',
  hint:'Otro programa: «por siempre» con «si temperatura &gt; 27 entonces encender 🌀 ventilador» y «si temperatura &lt; 24 entonces apagar 🌀 ventilador». Entre 24 y 27 no cambia nada.',
  sol:[[S(B('inicio'),B('siempre',{},[B('si',{},[B('ct_encender',{d:'ventilador'})],B('op_gt',{a:'',b:27},null,null,null,{a:B('ct_temp')})),B('si',{},[B('ct_apagar',{d:'ventilador'})],B('op_lt',{a:'',b:24},null,null,null,{a:B('ct_temp')}))]))]]},
 {world:'ciudad',zone:'robot',noKeys:true,id:'ct7',title:'Alarma de la casa',chips:['sensor magnético','y, o','estados'],newBlocks:['ct_puerta','ct_hora','op_and','op_or'],players:1,
  from:12,to:36,grow:true,dev:['postes','tienda','ventilador','alarma'],goal2:{k:'alarma',n:3},
  goal:'🚨 Ahuyenta a los 3 intrusos de la noche sin asustar a la familia de día.',
  explain:'La puerta tiene un <b>sensor magnético</b>: dice si está abierta. De día la familia entra y sale, así que la alarma está <b>desarmada</b>. De noche (desde las 22:00 hasta antes de las 6:00) está <b>armada</b>: si la puerta se abre, suena la sirena.',
  hint:'Otro programa: «por siempre» con «si ¿puerta abierta? y (hora &gt; 21 o hora &lt; 6) entonces encender 🚨 sirena, si no apagar 🚨 sirena».',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ct_encender',{d:'sirena'})],B('op_and',{},null,null,null,{a:B('ct_puerta'),b:B('op_or',{},null,null,null,{a:B('op_gt',{a:'',b:21},null,null,null,{a:B('ct_hora')}),b:B('op_lt',{a:'',b:6},null,null,null,{a:B('ct_hora')})})}),[B('ct_apagar',{d:'sirena'})])]))]]},
 {world:'ciudad',zone:'robot',noKeys:true,id:'ct8',title:'Escenas',chips:['funciones','escenas','código Arduino'],newBlocks:['f_def','f_call'],players:1,showCode:true,
  from:12,to:36,grow:true,dev:['postes','tienda','ventilador','alarma','casa'],goal2:{k:'escenas',pct:90},
  goal:'🎬 Crea escenas: «modo noche» de 18:00 a 22:00, «modo dormir» desde las 22:00 y «modo día» desde las 6:00.',
  explain:'Una <b>escena</b> es un bloque propio que maneja varios aparatos a la vez. Modo noche: postes y luces de la casa encendidos. Modo dormir: luces de la casa apagadas. Modo día: todo apagado. Mira el <b>código Arduino</b> de tus bloques en el panel 🧾: ¡así se programa la placa de verdad!',
  hint:'Define «modo noche» (encender postes, encender luces de la casa), «modo dormir» (apagar luces de la casa) y «modo día» (apagar postes, apagar luces de la casa). En «por siempre»: si hora &gt; 17 y hora &lt; 22 → modo noche; si hora &gt; 21 → modo dormir; si hora &gt; 5 y hora &lt; 18 → modo día. Si tu programa del LDR ya maneja los postes, en las escenas basta con las luces de la casa.',
  sol:[[S(B('f_def',{name:'modo noche'}),B('ct_encender',{d:'postes'}),B('ct_encender',{d:'casa'})),
        S(B('f_def',{name:'modo dormir'}),B('ct_apagar',{d:'casa'})),
        S(B('f_def',{name:'modo día'}),B('ct_apagar',{d:'postes'}),B('ct_apagar',{d:'casa'})),
        S(B('inicio'),B('siempre',{},[
          B('si',{},[B('f_call',{name:'modo noche'})],B('op_and',{},null,null,null,{a:B('op_gt',{a:'',b:17},null,null,null,{a:B('ct_hora')}),b:B('op_lt',{a:'',b:22},null,null,null,{a:B('ct_hora')})})),
          B('si',{},[B('f_call',{name:'modo dormir'})],B('op_gt',{a:'',b:21},null,null,null,{a:B('ct_hora')})),
          B('si',{},[B('f_call',{name:'modo día'})],B('op_and',{},null,null,null,{a:B('op_gt',{a:'',b:5},null,null,null,{a:B('ct_hora')}),b:B('op_lt',{a:'',b:18},null,null,null,{a:B('ct_hora')})}))]))]]},
];
(function(){const learned=new Set(); for(const lv of CLEVELS){for(const b of lv.newBlocks) learned.add(b); lv.blocks=[...learned];}})();
const CFREE={world:'ciudad',id:'clibre',title:'Ciudad completa',free:true,zone:'nivel',noKeys:true,showCode:true,grow:true,chips:['crea'],
  blocks:[...new Set([...CLEVELS.flatMap(l=>l.newBlocks),'repetir','hasta','op_not','op_eq','op_add','op_sub','op_mul','op_rand','v_set','v_chg','v_get','decir','f_defp','f_callp','f_param'])],
  newBlocks:[],players:1,from:6,to:30,dev:['postes','tienda','ventilador','alarma','casa'],goal2:{k:'coins',n:200},
  goal:'🏙️ Tu ciudad debe funcionar un día entero sin tocar nada. Meta: 200 🪙. ¿Cuál es tu récord?',
  explain:'Todo junto: postes, tienda, ventilador, alarma y escenas. Cada hora la ciudad paga 🪙 por cada aparato bien manejado y cobra cuando algo anda mal. Las ventas dan 5 🪙 y cada intruso ahuyentado, 10 🪙. Una falsa alarma cuesta 5 🪙.',
  hint:'Junta los programas de todas las misiones: postes con el LDR, tienda con el PIR, ventilador con histéresis, alarma con la puerta y la hora, y escenas para las luces de la casa.',
  sol:[[S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ct_encender',{d:'postes'})],B('op_lt',{a:'',b:400},null,null,null,{a:B('ct_luz')}),[B('ct_apagar',{d:'postes'})])])),
        S(B('inicio'),B('siempre',{},[B('si',{},[B('ct_cobrar')],B('ct_cliente'))])),
        S(B('inicio'),B('siempre',{},[B('si',{},[B('ct_encender',{d:'ventilador'})],B('op_gt',{a:'',b:27},null,null,null,{a:B('ct_temp')})),B('si',{},[B('ct_apagar',{d:'ventilador'})],B('op_lt',{a:'',b:24},null,null,null,{a:B('ct_temp')}))])),
        S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ct_encender',{d:'sirena'})],B('op_and',{},null,null,null,{a:B('ct_puerta'),b:B('op_or',{},null,null,null,{a:B('op_gt',{a:'',b:21},null,null,null,{a:B('ct_hora')}),b:B('op_lt',{a:'',b:6},null,null,null,{a:B('ct_hora')})})}),[B('ct_apagar',{d:'sirena'})])])),
        S(B('inicio'),B('siempre',{},[B('sisino',{},[B('ct_encender',{d:'casa'})],B('op_and',{},null,null,null,{a:B('op_gt',{a:'',b:17},null,null,null,{a:B('ct_hora')}),b:B('op_lt',{a:'',b:22},null,null,null,{a:B('ct_hora')})}),[B('ct_apagar',{d:'casa'})])]))]]};

/* --- estado del juego --- */
const CT={bg:null,min:0,end:0,on:{},coins:0,sales:0,lost:0,clients:[],spawnT:0,serial:[],readDay:false,readNight:false,
  tin:24,fanSw:0,tOk:0,tTot:0,pOk:0,pTot:0,cOk:0,cTot:0,events:[],caught:0,falses:0,missed:0,hour:-1,msgT:0,codeT:0,codeTxt:''};
const CT_MPF=0.4;            // minutos de juego por cuadro: 24 h ≈ 60 s
const CT_DOOR={x:160,y:232}, CT_SHOP={x:592,y:214}, CT_BOARD={x:270,y:196,w:46,h:32};
const CT_POSTES=[[40,262],[150,262],[300,262],[480,262],[620,262],[740,262],[100,330],[250,330],[520,330],[690,330]];
const ctHas=d=>!!(level&&level.dev&&level.dev.includes(d==='sirena'?'alarma':d));
const ctHourF=()=>(CT.min/60)%24;
const ctHour=()=>Math.floor(ctHourF());
function ctLuzBase(h){ // 0–1023: día ≈ 900, noche ≈ 60, amanece 5:30–6:30 y anochece 17:30–18:30
  const day=900, night=60;
  if(h>=6.5&&h<17.5) return day;
  if(h>=5.5&&h<6.5) return night+(day-night)*(h-5.5);
  if(h>=17.5&&h<18.5) return day-(day-night)*(h-17.5);
  return night;
}
function ctTout(h){return 18+10*Math.max(0,Math.sin(Math.PI*(h-8)/12));} // 18 °C de noche, 28 °C a las 14:00
function ctTarget(){const h=ctHourF(), sun=(h>=7&&h<18)?4:1; return CT.on.ventilador?ctTout(h)-4:ctTout(h)+sun;}
const ctRnd=(a,b)=>a+Math.random()*(b-a);
const ctComfy=()=>CT.tin<=28&&!(CT.on.ventilador&&CT.tin<22); // ni muy caliente, ni helada con el ventilador prendido

function ctLoad(lv){
  players=[]; parts=[]; enemies=[]; stars=[]; boss=null; plats=[]; flag=null; lt=0; camX=0; GW=COLS;
  CT.min=lv.from*60; CT.end=lv.to*60; CT.on={postes:false,casa:false,ventilador:false,sirena:false};
  CT.coins=lv.coins||0; CT.sales=0; CT.lost=0; CT.clients=[]; CT.spawnT=60; CT.serial=[]; CT.readDay=false; CT.readNight=false;
  CT.tin=ctTarget(); CT.fanSw=0; CT.tOk=0; CT.tTot=0; CT.pOk=0; CT.pTot=0; CT.cOk=0; CT.cTot=0;
  CT.caught=0; CT.falses=0; CT.missed=0; CT.hour=ctHour(); CT.msgT=0;
  CT.events=lv.dev.includes('alarma')?ctMakeEvents(lv):[];
  players=[{i:0,x:CT_BOARD.x,y:CT_BOARD.y,w:CT_BOARD.w,h:CT_BOARD.h,dx:0,bubble:'',bubbleT:0,facing:1,held:null,msgs:new Set()}];
  CT.bg=ctMakeBg(lv);
}
/* Familia (de día) e intrusos (de noche) que abren la puerta de la casa */
function ctMakeEvents(lv){
  const ev=[], a=lv.from*60, b=lv.to*60;
  // reparte n eventos en tramos iguales de los minutos permitidos; en cada tramo se sortea dentro del primer 30 %,
  // así nunca se juntan dos eventos (cada uno dura menos que la distancia mínima entre ellos)
  const pick=(n,ok)=>{const c=[]; for(let m=a+30;m<=b-120;m+=5) if(ok((m/60)%24)) c.push(m);
    const out=[], k=c.length/n; for(let i=0;i<n&&c.length;i++) out.push(c[Math.floor(i*k+Math.random()*k*0.3)]); return out;};
  for(const m of pick(4,h=>h>=7&&h<20.5)) ev.push({kind:'familia',at:m,st:'wait',t:0,flagged:false});
  for(const m of pick(3,h=>h>=22.5||h<4)) ev.push({kind:'intruso',at:m,st:'wait',t:0,flagged:false});
  return ev.sort((x,y)=>x.at-y.at);
}

/* --- acciones, sensores y reporteros --- */
function ctMsg(p,t){ if(CT.msgT<=0){say(p,t); CT.msgT=90;} }
function* ctAct(p,b){
  switch(b.type){
    case 'ct_encender': case 'ct_apagar': {
      const d=b.args.d, v=b.type==='ct_encender';
      if(!ctHas(d)){ctMsg(p,'Ese aparato aún no está instalado'); break;}
      if(CT.on[d]!==v){ CT.on[d]=v; if(d==='ventilador') CT.fanSw++; sfx(v?'pop':'snap'); }
      break; }
    case 'ct_cobrar': {
      if(!ctHas('tienda')){ctMsg(p,'Todavía no hay tienda'); break;}
      const c=CT.clients.find(c=>c.st==='wait');
      if(!c){ctMsg(p,'No hay ningún cliente'); break;}
      c.st='leave'; c.paid=true; c.t=0; CT.sales++; CT.coins+=5; sfx('star');
      for(let k=0;k<12;k++) parts.push({x:CT_SHOP.x,y:CT_SHOP.y-20,vx:(Math.random()-.5)*3,vy:-2-Math.random()*2,life:30,color:'#ffd60a',size:3.5});
      break; }
    case 'ct_serial': {
      const v=evalArg(p,b,'t');
      const txt=typeof v==='number'?fmtNum(v):String(v??'');
      CT.serial.push(txt); if(CT.serial.length>7) CT.serial.shift();
      if(typeof v==='number'&&ctUsesLuz(b.argBlocks&&b.argBlocks.t)){ if(v>600) CT.readDay=true; if(v<300) CT.readNight=true; }
      break; }
  }
}
function ctUsesLuz(r){if(!r) return false; if(r.type==='ct_luz') return true; for(const k in (r.argBlocks||{})) if(ctUsesLuz(r.argBlocks[k])) return true; return false;}
function ctCond(p,c){
  switch(c.type){
    case 'ct_puerta': return CT.events.some(e=>e.st==='door');
    case 'ct_cliente': return CT.clients.some(c=>c.st==='wait');
  }
  return false;
}
function ctRep(p,r){
  switch(r.type){
    case 'ct_luz': return Math.max(0,Math.min(1023,Math.round(ctLuzBase(ctHourF())+ctRnd(-12,12))));
    case 'ct_temp': return Math.round((CT.tin+ctRnd(-0.4,0.4))*10)/10;
    case 'ct_hora': return ctHour();
  }
  return 0;
}

/* --- metas --- */
const ctPct=(ok,tot)=>tot?Math.round(100*ok/tot):100;
function ctGoal(){
  const g=level.goal2; if(!g) return {text:'Modo libre'};
  switch(g.k){
    case 'postes': {const p=ctPct(CT.pOk,CT.pTot); return {text:`Postes bien: ${p}% (meta ${g.pct}%)`,end:p>=g.pct};}
    case 'ventas': return {text:`Ventas ${Math.min(CT.sales,g.n)}/${g.n}`,now:CT.sales>=g.n};
    case 'lecturas': return {text:`Lecturas del LDR: ☀️ día ${CT.readDay?'✓':'…'} · 🌙 noche ${CT.readNight?'✓':'…'}`,now:CT.readDay&&CT.readNight};
    case 'fan': {const p=ctPct(CT.tOk,CT.tTot); return {text:`Casa cómoda ${p}% · cambios ${CT.fanSw}/${g.max}`,end:p>=g.pct&&CT.fanSw<=g.max,fail:CT.fanSw>g.max?'🌀 El ventilador se dañó de tanto prender y apagar. Usa dos umbrales: enciende sobre 27 °C y apaga bajo 24 °C.':null};}
    case 'alarma': return {text:`Intrusos ahuyentados ${CT.caught}/${g.n}`,now:CT.caught>=g.n&&!CT.falses,
      fail:CT.falses?'🚨 ¡Falsa alarma! La sirena sonó cuando alguien de la familia abrió la puerta de día.':CT.missed?'🥷 Un intruso abrió la puerta de noche y la sirena no sonó.':null};
    case 'escenas': {const p=Math.min(ctPct(CT.pOk,CT.pTot),ctPct(CT.cOk,CT.cTot)); return {text:`Escenas bien: ${p}% (meta ${g.pct}%)`,end:p>=g.pct};}
    case 'coins': return {text:`Monedas ${CT.coins}/${g.n}`,end:CT.coins>=g.n};
  }
  return {text:''};
}

/* --- un cuadro de juego --- */
function ctUpdate(){
  if(!CT.bg) return;
  lt++; CT.min+=CT_MPF; if(CT.msgT>0) CT.msgT--;
  runPrograms();
  const P=players[0]; if(P.bubbleT>0) P.bubbleT--;
  const h=ctHourF();
  // postes: encendidos de noche y apagados de día (en el amanecer y el atardecer valen las dos cosas)
  if(ctHas('postes')){const l=ctLuzBase(h); if(l<300||l>600){CT.pTot++; if(CT.on.postes===(l<300)) CT.pOk++;}}
  // luces de la casa: encendidas de 18:00 a 22:00
  if(ctHas('casa')){CT.cTot++; if(CT.on.casa===(h>=18&&h<22)) CT.cOk++;}
  // temperatura de la casa
  if(ctHas('ventilador')){CT.tin+=(ctTarget()-CT.tin)/110; CT.tTot++; if(ctComfy()) CT.tOk++;}
  ctShop(h); ctDoor();
  // cada hora, la ciudad paga por lo que funciona bien
  const hr=ctHour();
  if(hr!==CT.hour){CT.hour=hr; let d=0;
    if(ctHas('postes')){const l=ctLuzBase(h); if(l<300||l>600) d+=CT.on.postes===(l<300)?2:-1;}
    if(ctHas('casa')) d+=CT.on.casa===(h>=18&&h<22)?2:-1;
    if(ctHas('ventilador')) d+=ctComfy()?2:-1;
    CT.coins=Math.max(0,CT.coins+d);}
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=0.08;q.life--;}
  parts=parts.filter(q=>q.life>0);
  if(won) return;
  const g=ctGoal();
  if(g.fail){ctLose(g.fail);return;}
  if(g.now){ctWin();return;}
  if(CT.min>=CT.end){ if(g.end) ctWin(); else ctLose(`🌙 Se acabó el día. ${g.text}. Mejora tu programa y vuelve a intentarlo.`); }
}
function ctShop(h){
  if(!ctHas('tienda')) return;
  const open=h>=8&&h<20;
  if(open&&--CT.spawnT<=0&&CT.clients.length<3){CT.spawnT=Math.round(ctRnd(100,190)); CT.clients.push({x:830,y:352,st:'in',t:0,paid:false,col:['#ff375f','#0a84ff','#30d158','#bf5af2','#ff9f0a'][Math.floor(Math.random()*5)]});}
  for(const c of CT.clients){
    c.t++;
    if(c.st==='in'){ if(c.x>CT_SHOP.x) c.x=Math.max(CT_SHOP.x,c.x-3); else if(c.y>CT_SHOP.y) c.y=Math.max(CT_SHOP.y,c.y-3); else {c.st='wait';c.t=0;} }
    else if(c.st==='wait'){ if(c.t>150){c.st='leave';c.t=0;CT.lost++;} }
    else { if(c.y<352) c.y=Math.min(352,c.y+3); else c.x+=3; }
  }
  CT.clients=CT.clients.filter(c=>c.x<860);
}
function ctDoor(){
  for(const e of CT.events){
    if(e.st==='wait'&&CT.min>=e.at){e.st=e.kind==='intruso'?'walk':'door'; e.t=0; e.x=e.kind==='intruso'?-20:CT_DOOR.x;}
    if(e.st==='walk'){e.t++; e.x+=3; if(e.x>=CT_DOOR.x){e.x=CT_DOOR.x; e.st='door'; e.t=0;}}
    else if(e.st==='door'){
      e.t++;
      if(CT.on.sirena&&!e.flagged){
        e.flagged=true;
        if(e.kind==='intruso'){CT.caught++; CT.coins+=10; e.st='run'; e.t=0; sfx('win'); toast('🚨 ¡La sirena ahuyentó al intruso!');}
        else {CT.falses++; CT.coins=Math.max(0,CT.coins-5); sfx('hurt');}
      }
      if(e.st==='door'&&e.t>(e.kind==='intruso'?110:90)){ if(e.kind==='intruso'){CT.missed++; e.st='gone';} else e.st='gone'; }
    }
    else if(e.st==='run'){e.x-=6; if(e.x<-30) e.st='gone';}
  }
}
function ctWin(){
  if(won) return; won=true; sfx('win');
  for(let i=0;i<110;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  let title='🎉 ¡Misión cumplida!';
  if(level.free){const rec=Math.max(store.ctRecord||0,CT.coins); const nuevo=CT.coins>=rec&&CT.coins>(store.ctRecord||0); store.ctRecord=rec; save(); title=`🏙️ ¡Tu ciudad ganó ${CT.coins} 🪙 en un día!${nuevo?' ¡Nuevo récord!':' Récord: '+rec+' 🪙'}`;}
  setTimeout(()=>finishLevel(title),1100);
}
function ctLose(msg){
  if(won) return;
  won=true; playing=false; updatePlayBtn(); setGlow(new Set());
  if(level.free){store.ctRecord=Math.max(store.ctRecord||0,CT.coins); save();}
  modal(`<h3>Inténtalo otra vez</h3><p>${msg}</p>`,[['Volver a intentar','big',()=>{closeModal();stopGame();}]]);
}

/* --- dibujo --- */
function ctMakeBg(lv){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR;
  const o=ctx; ctx=cv.getContext('2d'); ctx.scale(DPR,DPR);
  ctx.fillStyle='#86c96a'; ctx.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){const h=hash(i,7); ctx.fillStyle='rgba(60,130,50,.25)'; ctx.fillRect(h%W,(h>>9)%H,2,4);}
  // veredas y calles
  ctx.fillStyle='#d8d4cc'; ctx.fillRect(0,252,W,86); ctx.fillRect(370,0,70,H);
  ctx.fillStyle='#4a4a52'; ctx.fillRect(0,270,W,50); ctx.fillRect(380,0,50,H);
  ctx.fillStyle='#f2f2f2'; for(let x=0;x<W;x+=40) if(x<360||x>440) ctx.fillRect(x+8,293,22,4);
  for(let y=0;y<H;y+=40) if(y<250||y>330) ctx.fillRect(403,y+8,4,22);
  for(let k=0;k<6;k++) ctx.fillRect(570+k*8,272,5,46); // paso cebra hacia la tienda
  // casa inteligente
  ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(76,72,184,168);
  ctx.fillStyle='#e9dcc4'; ctx.fillRect(70,64,180,168);
  ctx.fillStyle='#b5523b'; ctx.fillRect(64,56,192,26); ctx.fillStyle='#9a4532'; for(let x=64;x<256;x+=16) ctx.fillRect(x,56,2,26);
  ctx.fillStyle='#cfc2a8'; ctx.fillRect(70,150,180,4); ctx.fillRect(158,82,4,150);
  ctx.fillStyle='#7a5230'; ctx.fillRect(148,206,24,26);
  ctx.fillStyle='#6e6e73'; ctx.fillRect(174,212,6,10); // sensor magnético
  ctx.font='bold 11px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#fff'; ctx.fillText('Casa inteligente',160,73);
  // tienda
  ctx.fillStyle='rgba(0,0,0,.18)'; ctx.fillRect(508,78,180,124);
  ctx.fillStyle='#fff4e0'; ctx.fillRect(502,72,180,124);
  for(let k=0;k<9;k++){ctx.fillStyle=k%2?'#fff':'#ff453a'; ctx.fillRect(502+k*20,72,20,22);}
  ctx.fillStyle='#64d2ff'; ctx.fillRect(516,110,50,40); ctx.fillRect(620,110,50,40);
  ctx.fillStyle='#8a5a2b'; ctx.fillRect(580,160,24,36);
  ctx.fillStyle='#3a3a3c'; ctx.fillRect(606,166,8,8); // sensor PIR
  ctx.fillStyle='#5a4a3a'; ctx.fillText('Tienda',592,212);
  // central (placa)
  ctx.strokeStyle='#3a3a3c'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(270,212); ctx.lineTo(250,212); ctx.moveTo(316,212); ctx.lineTo(370,212); ctx.stroke();
  // parque
  ctx.fillStyle='#78c25a'; ctx.fillRect(0,340,370,140);
  ctx.fillStyle='#3fa9f5'; ctx.beginPath(); ctx.ellipse(180,420,60,26,0,0,Math.PI*2); ctx.fill();
  for(const [x,y] of [[40,380],[90,440],[290,380],[330,445],[250,455],[20,455]]){ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(x+3,y+12,15,5,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#2e8b3a';circ(x,y,15);ctx.fill();ctx.fillStyle='#3fa94b';circ(x-4,y-4,8);ctx.fill();}
  for(const [x,y] of [[20,20],[300,30],[330,120],[470,40],[730,40],[740,180],[310,150]]){ctx.fillStyle='#2e8b3a';circ(x,y,13);ctx.fill();ctx.fillStyle='#3fa94b';circ(x-3,y-3,7);ctx.fill();}
  // lotes de la derecha: crecen en el mundo 3
  for(let k=0;k<3;k++){
    const x=460+k*112, y=356;
    if(lv.grow){ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(x+6,y+6,96,110);ctx.fillStyle=['#8e9aaf','#a7b4c8','#7d8ba3'][k];ctx.fillRect(x,y,96,110);ctx.fillStyle='#5e6b80';ctx.fillRect(x,y,96,8);}
    else {ctx.strokeStyle='rgba(90,70,40,.5)';ctx.setLineDash([5,4]);ctx.lineWidth=2;ctx.strokeRect(x,y,96,100);ctx.setLineDash([]);ctx.fillStyle='rgba(90,70,40,.7)';ctx.font='bold 11px system-ui';ctx.fillText('🏗️ lote libre',x+48,y+54);}
  }
  ctx=o; return cv;
}
function ctPerson(x,y,col,mask){
  ctx.fillStyle='rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x,y+10,8,3,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=col; rr(x-7,y-6,14,16,6); ctx.fill();
  ctx.fillStyle='#f1c27d'; circ(x,y-11,6); ctx.fill();
  if(mask){ctx.fillStyle='#1c1c1e'; ctx.fillRect(x-6,y-14,12,4);}
}
function ctGlow(x,y,r,col){const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2);}
function ctMonitor(x,y,label,val,col){hbMonitor(x,y,label,val,col);}
function ctDraw(){
  if(!CT.bg) return;
  ctCodeTick();
  ctx.drawImage(CT.bg,0,0,W,H);
  const h=ctHourF(), luz=ctLuzBase(h), dark=Math.max(0,Math.min(1,(700-luz)/600));
  // ventanas de la casa y edificios (encendidas = amarillas)
  ctx.fillStyle=CT.on.casa?'#ffd60a':'#9fb7c9'; for(const [x,y] of [[88,100],[200,100],[88,176],[200,176]]) ctx.fillRect(x,y,34,26);
  if(level.grow) for(let k=0;k<3;k++) for(let r=0;r<4;r++) for(let c=0;c<3;c++){const lit=dark>0.3&&(hash(k*9+c,r)%3!==0); ctx.fillStyle=lit?'#ffe27a':'#c5d3e3'; ctx.fillRect(460+k*112+12+c*28,356+18+r*22,18,12);}
  // puerta de la casa
  const door=CT.events.some(e=>e.st==='door');
  if(door){ctx.fillStyle='#2b1d10'; ctx.fillRect(148,206,24,26); ctx.fillStyle='#7a5230'; ctx.fillRect(148,206,7,26);}
  // ventilador en el techo
  if(ctHas('ventilador')){const a=CT.on.ventilador?frame*0.4:0; ctx.save(); ctx.translate(226,40); ctx.fillStyle='#fff'; circ(0,0,15); ctx.fill(); ctx.rotate(a); ctx.fillStyle='#30b0c7'; for(let k=0;k<3;k++){ctx.rotate(Math.PI*2/3); ctx.beginPath(); ctx.ellipse(0,-7,4,7,0,0,Math.PI*2); ctx.fill();} ctx.restore(); ctx.fillStyle='#3a3a3c'; circ(226,40,3); ctx.fill();}
  // sirena
  if(ctHas('alarma')){ctx.fillStyle=CT.on.sirena&&frame%20<10?'#ff453a':'#8e2a24'; rr(84,30,22,16,6); ctx.fill(); ctx.fillStyle='#3a3a3c'; ctx.fillRect(82,44,26,4);}
  // personas
  for(const e of CT.events){ if(e.st==='walk'||e.st==='door'||e.st==='run') ctPerson(e.st==='door'&&e.kind==='familia'?CT_DOOR.x:e.x,CT_DOOR.y+12,e.kind==='intruso'?'#3a3a3c':'#30b94d',e.kind==='intruso'); }
  if(ctHas('tienda')) for(const c of CT.clients){ ctPerson(c.x,c.y+10,c.col,false); if(c.st==='wait'){ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText(c.t>110?'⌛':'🛒',c.x+14,c.y-8);} if(c.paid&&c.t<50){ctx.font='14px system-ui';ctx.fillText('💚',c.x,c.y-20);} }
  // postes (base)
  if(ctHas('postes')) for(const [x,y] of CT_POSTES){ctx.fillStyle='#3a3a3c'; circ(x,y,5); ctx.fill(); ctx.fillStyle=CT.on.postes?'#fff6c2':'#c7c7cc'; circ(x,y,3); ctx.fill();}
  // central (placa tipo Arduino)
  const B0=CT_BOARD; ctx.fillStyle='#0b6e8c'; rr(B0.x,B0.y,B0.w,B0.h,4); ctx.fill(); ctx.fillStyle='#e5e5ea'; ctx.fillRect(B0.x+4,B0.y+4,10,8); ctx.fillStyle='#1c1c1e'; ctx.fillRect(B0.x+18,B0.y+12,18,8);
  ctx.fillStyle=playing&&frame%30<15?'#30d158':'#1f5f33'; circ(B0.x+40,B0.y+6,2.5); ctx.fill();
  ctx.font='bold 10px system-ui'; ctx.textAlign='center'; ctx.fillStyle='#1d3a4a'; ctx.fillText('central',B0.x+B0.w/2,B0.y+B0.h+11);
  // noche
  if(dark>0){ctx.fillStyle=`rgba(10,16,48,${0.62*dark})`; ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation='lighter';
    if(CT.on.postes&&ctHas('postes')) for(const [x,y] of CT_POSTES) ctGlow(x,y,46,`rgba(255,220,120,${0.55*dark})`);
    if(CT.on.casa) for(const [x,y] of [[105,113],[217,113],[105,189],[217,189]]) ctGlow(x,y,30,`rgba(255,210,90,${0.45*dark})`);
    ctGlow(592,140,60,`rgba(255,240,200,${0.18*dark})`);
    ctx.globalCompositeOperation='source-over';
    if(ctHas('postes')&&CT.on.postes) for(const [x,y] of CT_POSTES){ctx.fillStyle='#fff6c2'; circ(x,y,3); ctx.fill();}
  }
  if(CT.on.sirena&&ctHas('alarma')&&frame%20<10){ctx.globalCompositeOperation='lighter'; ctGlow(95,38,70,'rgba(255,60,50,.5)'); ctx.globalCompositeOperation='source-over';}
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life/20);ctx.fillStyle=q.color;if(q.conf){ctx.fillRect(q.x,q.y,q.size,q.size*1.6);}else{circ(q.x,q.y,q.size);ctx.fill();}}
  ctx.globalAlpha=1;
  if(players[0]) drawBubble(players[0]);
  // reloj
  const hh=Math.floor(h), mm=Math.floor((h-hh)*60);
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(8,8,118,30,15); ctx.fill();
  ctx.fillStyle='#1d1d1f'; ctx.font='bold 16px system-ui'; ctx.textAlign='left';
  ctx.fillText(`${luz>480?'☀️':'🌙'} ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`,18,29);
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(132,8,92,30,15); ctx.fill(); ctx.fillStyle='#b8860b'; ctx.font='bold 14px system-ui'; ctx.fillText(`🪙 ${CT.coins}`,144,28);
  // meta
  const g=ctGoal();
  ctx.font='bold 13px system-ui'; const gw=ctx.measureText('🎯 '+g.text).width+24;
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(W-gw-8,8,gw,28,14); ctx.fill();
  ctx.fillStyle='#1d1d1f'; ctx.textAlign='center'; ctx.fillText('🎯 '+g.text,W-gw/2-8,27);
  // barra del día
  const k=Math.min(1,(CT.min-level.from*60)/((level.to-level.from)*60));
  ctx.fillStyle='rgba(255,255,255,.93)'; rr(W-168,42,160,20,10); ctx.fill(); ctx.fillStyle='#5e5ce6'; rr(W-164,46,152*(1-k),12,6); ctx.fill();
  // monitores de sensores y variables
  const mons=[];
  if(ctHas('postes')) mons.push(['💡 luz (LDR)',Math.round(ctLuzBase(h)),'#ff9f0a']);
  if(ctHas('ventilador')) mons.push(['🌡️ temperatura',CT.tin.toFixed(1)+' °C',ctComfy()?'#30b0c7':'#ff453a']);
  if(ctHas('alarma')) mons.push(['🚪 puerta',door?'abierta':'cerrada',door?'#ff453a':'#30b94d']);
  if(ctHas('tienda')) mons.push(['🛒 cliente',CT.clients.some(c=>c.st==='wait')?'sí':'no','#0a84ff']);
  for(const v of usedVars()) mons.push([v,fmtNum(runVars[v]??0),'#ff8c1a']);
  let my=H-32-(mons.length-1)*27;
  for(const [l,v,c] of mons){ctMonitor(8,my,l,v,c); my+=27;}
  // monitor serie
  if(CT.serial.length||(level.goal2&&level.goal2.k==='lecturas')){
    const sx=W-196, sy=H-140;
    ctx.fillStyle='rgba(20,22,30,.97)'; rr(sx,sy,188,132,10); ctx.fill();
    ctx.fillStyle='#8e8e93'; ctx.font='bold 11px system-ui'; ctx.textAlign='left'; ctx.fillText('📟 Monitor serie · 9600 baud',sx+10,sy+16);
    ctx.font='12px ui-monospace,Menlo,Consolas,monospace'; ctx.fillStyle='#30d158';
    CT.serial.forEach((t,i)=>ctx.fillText(String(t).slice(0,24),sx+10,sy+34+i*14));
  }
  if(!playing&&!won){
    ctx.fillStyle='rgba(20,24,40,.55)'; rr(W/2-210,H/2-34,420,68,20); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
    ctx.fillText('▶ Pulsa «Jugar» para probar tu programa',W/2,H/2+7);
  }
}

/* =========================================================
   DEL BLOQUE AL CÓDIGO: los bloques traducidos a Arduino (C++)
   ========================================================= */
const CT_PIN={postes:['POSTES',3,'postes de luz'],casa:['LUCES_CASA',5,'luces de la casa'],ventilador:['VENTILADOR',6,'ventilador (con relé)'],sirena:['SIRENA',9,'sirena']};
const CT_BTN_PINS=[11,12,'A2','A3','A4','A5',13,8];
function ctIdent(s){
  const w=String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-zA-Z0-9 ]/g,' ').trim().split(/\s+/).filter(Boolean);
  if(!w.length) return 'bloque';
  let id=w.map((x,i)=>i?x[0].toUpperCase()+x.slice(1).toLowerCase():x.toLowerCase()).join('');
  if(/^[0-9]/.test(id)) id='_'+id;
  return id;
}
function ctCode(stacks){
  const use=new Set(), vars=new Set(), btns=new Map();
  const lit=v=>{const n=parseFloat(String(v).replace(',','.')); return (String(v).trim()!==''&&!isNaN(n))?String(n):JSON.stringify(String(v??''));};
  const ex=(b,k)=>{const ab=b.argBlocks&&b.argBlocks[k]; return ab?rep(ab):lit(b.args[k]);};
  const btn=key=>{if(!btns.has(key)) btns.set(key,'BOTON_'+(KEYNAME[key]||key).toUpperCase().replace(/[^A-Z0-9]/g,'_')); return btns.get(key);};
  function rep(r){
    if(!r) return '0';
    const d=DEFS[r.type]; if(d&&d.bool) return cnd(r);
    switch(r.type){
      case 'ct_luz': use.add('ldr'); return 'analogRead(LDR)';
      case 'ct_temp': use.add('temp'); return 'leerTemperatura()';
      case 'ct_hora': use.add('rtc'); return 'hora()';
      case 'op_add': return `(${ex(r,'a')} + ${ex(r,'b')})`;
      case 'op_sub': return `(${ex(r,'a')} - ${ex(r,'b')})`;
      case 'op_mul': return `(${ex(r,'a')} * ${ex(r,'b')})`;
      case 'op_rand': return `random(${ex(r,'a')}, ${ex(r,'b')} + 1)`;
      case 'v_get': vars.add(r.args.v); return ctIdent(r.args.v);
      case 'f_param': return 'valor';
    }
    return '0';
  }
  function cnd(c){
    if(!c) return 'false';
    const sub=k=>cnd(c.argBlocks&&c.argBlocks[k]);
    switch(c.type){
      case 'ct_puerta': use.add('puerta'); return 'digitalRead(PUERTA) == HIGH';
      case 'ct_cliente': use.add('pir'); return 'digitalRead(PIR) == HIGH';
      case 'op_gt': return `${ex(c,'a')} > ${ex(c,'b')}`;
      case 'op_lt': return `${ex(c,'a')} < ${ex(c,'b')}`;
      case 'op_eq': return `${ex(c,'a')} == ${ex(c,'b')}`;
      case 'op_and': return `(${sub('a')}) && (${sub('b')})`;
      case 'op_or': return `(${sub('a')}) || (${sub('b')})`;
      case 'op_not': return `!(${sub('a')})`;
      case 'stecla': return `digitalRead(${btn(c.args.key)}) == LOW`;
    }
    return 'false';
  }
  function list(bs,ind,dep){return bs.map(b=>stm(b,ind,dep)).join('');}
  function stm(b,ind,dep){
    const I='  '.repeat(ind);
    switch(b.type){
      case 'ct_encender': case 'ct_apagar': {const p=CT_PIN[b.args.d]||CT_PIN.postes; use.add('dev:'+(b.args.d in CT_PIN?b.args.d:'postes')); return `${I}digitalWrite(${p[0]}, ${b.type==='ct_encender'?'HIGH':'LOW'});\n`;}
      case 'ct_cobrar': use.add('caja'); return `${I}cobrar();\n`;
      case 'ct_serial': return `${I}Serial.println(${ex(b,'t')});\n`;
      case 'decir': return `${I}Serial.println(${ex(b,'t')});  // decir\n`;
      case 'esperar': {const ab=b.argBlocks&&b.argBlocks.n; const v=parseFloat(String(b.args.n).replace(',','.')); return `${I}delay(${ab?`(${rep(ab)}) * 1000`:Math.round((isNaN(v)?0:v)*1000)});\n`;}
      case 'repetir': {const i='ijk'[dep]||('i'+dep); return `${I}for (int ${i} = 0; ${i} < ${ex(b,'n')}; ${i}++) {\n${list(b.body||[],ind+1,dep+1)}${I}}\n`;}
      case 'siempre': return `${I}while (true) {\n${list(b.body||[],ind+1,dep)}${I}}\n`;
      case 'hasta': return `${I}while (!(${cnd(b.cond)})) {\n${list(b.body||[],ind+1,dep)}${I}}\n`;
      case 'si': return `${I}if (${cnd(b.cond)}) {\n${list(b.body||[],ind+1,dep)}${I}}\n`;
      case 'sisino': return `${I}if (${cnd(b.cond)}) {\n${list(b.body||[],ind+1,dep)}${I}} else {\n${list(b.body2||[],ind+1,dep)}${I}}\n`;
      case 'v_set': vars.add(b.args.v); return `${I}${ctIdent(b.args.v)} = ${ex(b,'n')};\n`;
      case 'v_chg': vars.add(b.args.v); return `${I}${ctIdent(b.args.v)} += ${ex(b,'n')};\n`;
      case 'f_call': return `${I}${ctIdent(b.args.name)}();\n`;
      case 'f_callp': return `${I}${ctIdent(b.args.name)}(${ex(b,'n')});\n`;
    }
    return `${I}// (bloque «${blockText(b.type)}»)\n`;
  }
  const setupBody=[], loopBody=[], funcs=[];
  let n=0;
  for(const st of stacks){
    const top=st.blocks[0], rest=st.blocks.slice(1); if(!top) continue;
    if(top.type==='inicio'){
      n++;
      const last=rest[rest.length-1];
      const pre=last&&last.type==='siempre'?rest.slice(0,-1):rest;
      if(pre.length) setupBody.push(`  // programa ${n}: al empezar\n`+list(pre,1,0));
      if(last&&last.type==='siempre') loopBody.push(`  // programa ${n}: por siempre\n`+list(last.body||[],1,0));
    } else if(top.type==='tecla'){
      loopBody.push(`  // al presionar la tecla ${KEYNAME[top.args.key]||top.args.key} (en la placa, un botón)\n  if (digitalRead(${btn(top.args.key)}) == LOW) {\n${list(rest,2,0)}  }\n`);
    } else if(top.type==='f_def'){
      funcs.push(`// escena o bloque propio «${top.args.name}»\nvoid ${ctIdent(top.args.name)}() {\n${list(rest,1,0)}}\n`);
    } else if(top.type==='f_defp'){
      funcs.push(`// bloque propio «${top.args.name}» con valor\nvoid ${ctIdent(top.args.name)}(float valor) {\n${list(rest,1,0)}}\n`);
    }
  }
  // cabecera: pines y variables según lo que se usa
  const head=['// Código Arduino equivalente a tus bloques','// Placa: Arduino UNO (como el kit Hosyond R3)',''];
  const pins=[], setup=['  Serial.begin(9600);'];
  if(use.has('rtc')){head.push('#include <RTClib.h>','RTC_DS3231 rtc;          // reloj de tiempo real',''); setup.push('  rtc.begin();');}
  if(use.has('ldr')) pins.push('const int LDR = A0;          // sensor de luz (0 a 1023)');
  if(use.has('temp')) pins.push('const int TEMP = A1;         // sensor de temperatura LM35');
  if(use.has('puerta')){pins.push('const int PUERTA = 2;        // sensor magnético de la puerta'); setup.push('  pinMode(PUERTA, INPUT);');}
  if(use.has('pir')){pins.push('const int PIR = 4;           // sensor de movimiento de la tienda'); setup.push('  pinMode(PIR, INPUT);');}
  for(const d of ['postes','casa','ventilador','sirena']) if(use.has('dev:'+d)){const [nm,pin,desc]=CT_PIN[d]; pins.push(`const int ${nm} = ${pin};${' '.repeat(Math.max(1,13-nm.length-String(pin).length))}// ${desc}`); setup.push(`  pinMode(${nm}, OUTPUT);`);}
  if(use.has('caja')){pins.push('const int CAJA = 10;         // zumbador de la caja'); setup.push('  pinMode(CAJA, OUTPUT);');}
  let bi=0; for(const [,nm] of btns){const pin=CT_BTN_PINS[bi++%CT_BTN_PINS.length]; pins.push(`const int ${nm} = ${pin};`); setup.push(`  pinMode(${nm}, INPUT_PULLUP);`);}
  const out=[...head];
  if(pins.length) out.push(...pins,'');
  if(use.has('caja')) out.push('int ventas = 0;');
  for(const v of vars) out.push(`float ${ctIdent(v)} = 0;`);
  if(use.has('caja')||vars.size) out.push('');
  if(use.has('temp')) out.push('float leerTemperatura() {','  return analogRead(TEMP) * 500.0 / 1023.0;  // LM35: 10 mV por °C','}','');
  if(use.has('rtc')) out.push('int hora() {','  return rtc.now().hour();','}','');
  if(use.has('caja')) out.push('void cobrar() {','  ventas = ventas + 1;','  tone(CAJA, 1200, 150);  // ¡cha-ching!','}','');
  if(funcs.length) out.push(funcs.join('\n'));
  out.push('void setup() {',...setup);
  if(setupBody.length) out.push(setupBody.join('').replace(/\n$/,''));
  out.push('}','','void loop() {');
  if(loopBody.length) out.push(loopBody.join('').replace(/\n$/,'')); else out.push('  // arma tu programa con «por siempre» y aparecerá aquí');
  out.push('}');
  return out.join('\n');
}
function ctHighlight(src){
  const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  return src.split('\n').map(line=>{
    const i=line.indexOf('//'), code=i>=0?line.slice(0,i):line, com=i>=0?line.slice(i):'';
    let h=esc(code).replace(/("[^"]*")/g,'<span class="s">$1</span>')
      .replace(/\b(void|int|float|const|if|else|while|for|true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP)\b/g,'<span class="k">$1</span>')
      .replace(/\b(\d+(?:\.\d+)?)\b/g,'<span class="n">$1</span>')
      .replace(/\b([a-zA-Z_]\w*)(?=\()/g,'<span class="f">$1</span>');
    if(/^#include/.test(code)) h='<span class="k">'+esc(code)+'</span>';
    return h+(com?'<span class="c">'+esc(com)+'</span>':'');
  }).join('\n');
}
let ctCodeOpen=false;
function ctCodeUI(){
  const b=$('btnCode'), p=$('codePanel'); if(!b||!p) return;
  const on=GAME==='ciudad';
  b.style.display=on?'':'none';
  if(on&&level&&level.showCode) ctCodeOpen=true;
  p.classList.toggle('hidden',!(on&&ctCodeOpen));
  b.textContent=ctCodeOpen?'🧾 Ocultar código':'🧾 Código Arduino';
  CT.codeTxt=''; CT.codeT=0;
}
function ctCodeTick(){
  if(!ctCodeOpen||GAME!=='ciudad'||!level) return;
  if(--CT.codeT>0) return; CT.codeT=15;
  const txt=ctCode(stacksOf(0));
  if(txt!==CT.codeTxt){CT.codeTxt=txt; $('codePanel').innerHTML=ctHighlight(txt);}
}
$('btnCode').onclick=()=>{ctCodeOpen=!ctCodeOpen; ctCodeUI();};
