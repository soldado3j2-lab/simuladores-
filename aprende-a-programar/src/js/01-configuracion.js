"use strict";
/* =========================================================
   CONFIGURACIÓN
   ========================================================= */
const T=40, COLS=20, ROWS=12, W=COLS*T, H=ROWS*T;
const KEYS=[['ArrowRight','→'],['ArrowLeft','←'],['ArrowUp','↑'],['ArrowDown','↓'],['Space','espacio'],
  ['KeyW','W'],['KeyA','A'],['KeyS','S'],['KeyD','D'],['KeyQ','Q'],['KeyE','E'],['KeyF','F'],['KeyG','G'],['KeyH','H'],
  ['KeyJ','J'],['KeyK','K'],['KeyL','L'],['KeyZ','Z'],['KeyX','X'],['KeyC','C'],['KeyM','M'],['Enter','Enter'],
  ['KeyR','R'],['KeyP','P'],['ShiftLeft','Shift izq.'],['ShiftRight','Shift der.']];
const KEYNAME=Object.fromEntries(KEYS);

const CATS={ev:{name:'Eventos',color:'#FFBF00'},co:{name:'Control',color:'#FFAB19'},se:{name:'Sensores',color:'#5CB1D6'},op:{name:'Operadores',color:'#59C059'},va:{name:'Variables',color:'#FF8C1A'},mo:{name:'Movimiento',color:'#4C97FF'},ac:{name:'Acciones',color:'#0FBD8C'},lo:{name:'Apariencia',color:'#9966FF'},fn:{name:'Mis bloques',color:'#FF6680'}};
const DEFS={
  tecla :{cat:'ev',hat:true,parts:['al presionar tecla',{k:'key',type:'key',def:'ArrowRight'}]},
  inicio:{cat:'ev',hat:true,parts:['al hacer clic en',{type:'flag'}]},
  esperar:{cat:'co',parts:['esperar',{k:'n',type:'num',def:1},'segundos']},
  repetir:{cat:'co',c:1,parts:['repetir',{k:'n',type:'num',def:10},'veces']},
  siempre:{cat:'co',c:1,cap:true,parts:['por siempre']},
  si    :{cat:'co',c:1,parts:['si',{type:'cond'},'entonces']},
  sisino:{cat:'co',c:2,mid:'si no',parts:['si',{type:'cond'},'entonces']},
  stecla:{cat:'se',bool:true,parts:['¿tecla',{k:'key',type:'key',def:'ArrowRight'},'presionada?']},
  ssuelo:{cat:'se',bool:true,parts:['¿tocando el suelo?']},
  spared:{cat:'se',bool:true,parts:['¿toco pared?']},
  smuro :{cat:'se',bool:true,parts:['¿muro delante?']},
  sslime:{cat:'se',bool:true,parts:['¿slime cerca?']},
  sobjeto:{cat:'se',bool:true,parts:['¿llevo un objeto?']},
  speligro:{cat:'se',bool:true,parts:['¿peligro delante?']},
  hasta :{cat:'co',c:1,parts:['repetir hasta que',{type:'cond'}]},
  msg_hat:{cat:'ev',hat:true,parts:['al recibir',{k:'m',type:'msg',def:'ayuda'}]},
  msg_send:{cat:'ev',parts:['enviar mensaje',{k:'m',type:'msg',def:'ayuda'}]},
  f_def:{cat:'fn',hat:true,parts:['definir',{k:'name',type:'text',def:'atacar'}]},
  f_call:{cat:'fn',parts:[{k:'name',type:'fname',def:'atacar'}]},
  f_defp:{cat:'fn',hat:true,parts:['definir',{k:'name',type:'text',def:'patear hacia'},'con valor']},
  f_callp:{cat:'fn',parts:[{k:'name',type:'fnamep',def:'patear hacia'},'con',{k:'n',type:'num',def:0}]},
  f_param:{cat:'fn',rep:true,parts:['valor']},
  fu_mover:{cat:'mo',parts:['mover',{k:'d',type:'dir',def:'der'}]},
  fu_ir:{cat:'mo',parts:['ir hacia',{k:'t',type:'ftarget',def:'balon'}]},
  fu_irxy:{cat:'mo',parts:['ir a x',{k:'x',type:'num',def:10},'y',{k:'y',type:'num',def:6}]},
  fu_hacia:{cat:'mo',parts:['paso hacia x',{k:'x',type:'num',def:2},'y',{k:'y',type:'num',def:6}]},
  fu_mirar:{cat:'ac',parts:['mirar a',{k:'t',type:'ftarget',def:'arco'}]},
  fu_apuntar:{cat:'ac',parts:['apuntar a',{k:'n',type:'num',def:0},'grados']},
  fu_patear:{cat:'ac',parts:['patear con fuerza',{k:'n',type:'num',def:8}]},
  fu_tengo:{cat:'se',bool:true,parts:['¿tengo el balón?']},
  fu_lado:{cat:'se',bool:true,parts:['¿balón en mi campo?']},
  fu_dist:{cat:'se',rep:true,parts:['distancia a',{k:'t',type:'ftarget',def:'balon'}]},
  fu_ang:{cat:'se',rep:true,parts:['ángulo hacia',{k:'t',type:'ftarget',def:'arco'}]},
  fu_x:{cat:'se',rep:true,parts:['mi x']},
  fu_y:{cat:'se',rep:true,parts:['mi y']},
  fu_bx:{cat:'se',rep:true,parts:['balón x']},
  fu_by:{cat:'se',rep:true,parts:['balón y']},
  fu_num:{cat:'se',rep:true,parts:['mi número']},
  b_mover:{cat:'mo',parts:['mover',{k:'d',type:'dir',def:'der'}]},
  b_ir:{cat:'mo',parts:['ir hacia',{k:'t',type:'target',def:'gema'}]},
  b_alejar:{cat:'mo',parts:['alejarse de',{k:'t',type:'target',def:'enemigo'}]},
  b_apuntar:{cat:'ac',parts:['apuntar a',{k:'t',type:'target',def:'enemigo'}]},
  b_lanzar:{cat:'ac',parts:['lanzar orbe ⚡']},
  b_super:{cat:'ac',parts:['usar súper 💥']},
  b_dist:{cat:'se',rep:true,parts:['distancia a',{k:'t',type:'target',def:'enemigo'}]},
  b_energia:{cat:'se',rep:true,parts:['mi energía']},
  b_gemas:{cat:'se',rep:true,parts:['gemas']},
  b_vista:{cat:'se',bool:true,parts:['¿',{k:'t',type:'target',def:'enemigo'},'a la vista?']},
  b_superok:{cat:'se',bool:true,parts:['¿súper lista?']},
  b_peligro:{cat:'se',bool:true,parts:['¿orbe cerca?']},
  h_maduro:{cat:'se',bool:true,parts:['¿está maduro?']},
  h_seco:{cat:'se',bool:true,parts:['¿está seco?']},
  h_vacia:{cat:'se',bool:true,parts:['¿tierra vacía?']},
  h_lluvia:{cat:'se',bool:true,parts:['¿está lloviendo?']},
  h_monedas:{cat:'se',rep:true,parts:['monedas']},
  h_agua:{cat:'se',rep:true,parts:['agua']},
  h_cosecha:{cat:'se',rep:true,parts:['cosecha']},
  h_x:{cat:'se',rep:true,parts:['posición x']},
  h_y:{cat:'se',rep:true,parts:['posición y']},
  op_add:{cat:'op',rep:true,parts:[{k:'a',type:'num',def:''},'+',{k:'b',type:'num',def:''}]},
  op_sub:{cat:'op',rep:true,parts:[{k:'a',type:'num',def:''},'−',{k:'b',type:'num',def:''}]},
  op_mul:{cat:'op',rep:true,parts:[{k:'a',type:'num',def:''},'×',{k:'b',type:'num',def:''}]},
  op_rand:{cat:'op',rep:true,parts:['al azar entre',{k:'a',type:'num',def:1},'y',{k:'b',type:'num',def:10}]},
  op_gt:{cat:'op',bool:true,parts:[{k:'a',type:'num',def:''},'>',{k:'b',type:'num',def:50}]},
  op_lt:{cat:'op',bool:true,parts:[{k:'a',type:'num',def:''},'<',{k:'b',type:'num',def:1}]},
  op_eq:{cat:'op',bool:true,parts:[{k:'a',type:'text',def:''},'=',{k:'b',type:'text',def:''}]},
  op_and:{cat:'op',bool:true,parts:[{k:'a',type:'bool'},'y',{k:'b',type:'bool'}]},
  op_or:{cat:'op',bool:true,parts:[{k:'a',type:'bool'},'o',{k:'b',type:'bool'}]},
  op_not:{cat:'op',bool:true,parts:['no',{k:'a',type:'bool'}]},
  v_set:{cat:'va',parts:['fijar',{k:'v',type:'var'},'a',{k:'n',type:'text',def:'0'}]},
  v_chg:{cat:'va',parts:['cambiar',{k:'v',type:'var'},'en',{k:'n',type:'num',def:1}]},
  v_get:{cat:'va',rep:true,parts:[{k:'v',type:'var'}]},
  h_mover:{cat:'mo',parts:['mover',{k:'d',type:'dir',def:'der'},{k:'n',type:'num',def:1},'casillas']},
  h_ir:{cat:'mo',parts:['ir a x',{k:'x',type:'num',def:1},'y',{k:'y',type:'num',def:1}]},
  h_plantar:{cat:'ac',parts:['plantar',{k:'c',type:'crop',def:'zanahoria'}]},
  h_regar:{cat:'ac',parts:['regar 💧']},
  h_cosechar:{cat:'ac',parts:['cosechar 🧺']},
  h_recargar:{cat:'ac',parts:['recargar agua']},
  h_vender:{cat:'ac',parts:['vender cosecha 🪙']},
  mover :{cat:'mo',parts:['mover',{k:'n',type:'num',def:5},'pasos']},
  saltar:{cat:'mo',parts:['saltar con fuerza',{k:'n',type:'num',def:10}]},
  agachar:{cat:'mo',parts:['agacharse']},
  // Desafíos: el alumno arma el salto y el planeo «desde cero» (ver 10-motor.js)
  subir:{cat:'mo',parts:['subir',{k:'n',type:'num',def:8},'pasos']},
  bajar:{cat:'mo',parts:['bajar',{k:'n',type:'num',def:8},'pasos']},
  dsalto:{cat:'mo',parts:['doble salto con fuerza',{k:'n',type:'num',def:10}]},
  planear:{cat:'mo',parts:['planear 🪂']},
  coger :{cat:'ac',parts:['coger / soltar objeto']},
  lanzar:{cat:'ac',parts:['lanzar objeto con fuerza',{k:'n',type:'num',def:8}]},
  poner :{cat:'ac',parts:['poner bloque 🧱']},
  pegar :{cat:'ac',parts:['pegar 👊']},
  linterna:{cat:'ac',parts:['encender / apagar linterna 🔦']},
  escudo:{cat:'ac',parts:['escudo 🛡️']},
  decir :{cat:'lo',parts:['decir',{k:'t',type:'text',def:'¡Hola!'}]},
};
const ORDER=Object.keys(DEFS);
const PCOLORS=['#0A84FF','#FF9F0A'];
// color de cada jugador en la interfaz (con «🎨 Mi robot» y el robot ilustrado, el del jugador)
const colP=i=>typeof colorJugador==="function"?colorJugador(i).c:PCOLORS[i];
const GATECOL={A:'#ff453a',B:'#0a84ff',C:'#30d158'};
const GATENOM={A:'red',B:'blue',C:'green'};   // rojo, azul y verde (sprites gate_* y button_*)

/* B(tipo,args) ayuda a escribir soluciones */
const B=(type,args,body,cond,body2,ab)=>[type,args||{},body,cond,body2,ab];
const S=(...blocks)=>blocks;

