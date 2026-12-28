"use strict";
/* =========================================================
   APRENDE (pedido del profesor, diciembre 2026): actividades de clase, una por isla.
   Cada lección explica el concepto que pide la isla (docs/PLAN-ROBO.md) con ejemplos de la vida,
   trae un simulador para probarlo («Pruébalo»), ejercicios que se corrigen solos y los niveles
   del juego donde se practica. La misma lección se imprime como ficha (aprFicha → #aprPrint,
   window.print); tools/fichas.py hace el PDF de las 8 fichas.
   Pestañas: Entiende, Pruébalo, 🧩 Ejercicios (con bloques, 44-aprende-taller.js), 📝 Test y Al juego.
   NOTA de la lección (del grupo, sobre 10): preguntas del test bien AL PRIMER INTENTO + ejercicios con
   bloques ganados, sobre el total. Va en store.apr (se sube con el progreso del grupo) y el profesor la ve
   en su panel y en «Descargar notas».
   ========================================================= */
const APR_KEY='robomisiones_aprende';   // clave vieja (antes de las notas): se pasa a store.apr una vez
const APR={lec:null,pag:0,t:[],tecla:null,juego:'robo'};
// tres juegos con Aprende: Code Island (LECCIONES, 8.º), Cocina Bot (LECCIONES_CO, 9.º, 48-aprende-cocina.js) y Brawl Bots
// (LECCIONES_BR, 10.º, 46-aprende-brawl.js). pre: con qué empieza el id de sus lecciones (así viajan en store.apr)
const APR_JUEGOS={
  robo:{pre:null,nombre:'Code Island',curso:'',lecs:()=>LECCIONES},
  cocina:{pre:'kl_',nombre:'Cocina Bot',curso:'Cocina Bot ',lecs:()=>LECCIONES_CO},
  brawl:{pre:'br_',nombre:'Brawl Bots',curso:'Brawl Bots ',lecs:()=>LECCIONES_BR},
};
const aprJuegoDe=id=>Object.keys(APR_JUEGOS).find(j=>j===id||(APR_JUEGOS[j].pre&&String(id).startsWith(APR_JUEGOS[j].pre)))||'robo';
const aprLecs=j=>APR_JUEGOS[j||APR.juego].lecs();
const aprTodas=()=>Object.keys(APR_JUEGOS).flatMap(aprLecs);
const aprCorto=l=>l.corto||RM_CORTO[l.id]||l.isla;
const aprIcono=l=>l.icono?`<span class="apr-isla apr-ico">${l.icono}</span>`:aprImg('isla_'+l.isla,'🏝️','apr-isla');
const aprCabTxt=l=>{ if(l.cab) return l.cab; const w=GAMES.robo.worlds[l.id]||{}; return `Isla ${w.n||''} · ${w.name||''}`; };
const aprNiveles=l=>GAMES[l.juego||'robo'].levels;
// store.apr = {t:{'pradera:1':1|0} primer intento de cada pregunta, ok:{'pradera:1':1} ya resuelta}
function aprDatos(){ if(!store.apr||typeof store.apr!=='object'||Array.isArray(store.apr)) store.apr={}; const a=store.apr;
  for(const k of ['t','ok']) if(!a[k]||typeof a[k]!=='object'||Array.isArray(a[k])) a[k]={}; return a; }
function aprCargar(){ try{ const v=JSON.parse(localStorage.getItem(APR_KEY)||'null'); if(v&&typeof v==='object'){ const a=aprDatos(); for(const k in v) if(v[k]) a.ok[k]=1; localStorage.removeItem(APR_KEY); save(); } }catch(e){} aprDatos(); }
function aprGuardar(){ save(); }
// nota de una lección: test (primer intento) + ejercicios con bloques
function aprNota(lec){
  const D=aprDatos(), nt=lec.ejercicios.length, ej=typeof apEjerciciosDe==='function'?apEjerciciosDe(lec.id):[];
  const k=i=>lec.id+':'+(i+1), bien=lec.ejercicios.filter((_,i)=>D.t[k(i)]===1).length, resp=lec.ejercicios.filter((_,i)=>k(i) in D.t).length;
  const prog=ej.filter(l=>store.done[l.id]).length, total=nt+ej.length;
  return {bien,resp,nt,prog,np:ej.length,nota:Math.round(100*(bien+prog)/Math.max(1,total))/10,empezada:resp+prog>0,completa:resp===nt&&prog===ej.length};
}
const aprNotaTxt=n=>String(n).replace('.',',');

/* --- ayudas --- */
const aprIl=n=>(typeof ILUS!=='undefined'&&ILUS[n])||'';
function aprRob(pose,cls){ const s=aprIl('pj_robot1_'+(pose||'idle')); return s?`<img class="apr-rob ${cls||''}" src="${s}" alt="robot">`:`<span class="apr-rob ${cls||''}">🤖</span>`; }
function aprPose(el,pose){ if(el&&el.tagName==='IMG'){ const s=aprIl('pj_robot1_'+pose); if(s) el.src=s; } }
function aprImg(n,alt,cls){ const s=aprIl(n); return s?`<img class="${cls||'apr-obj'}" src="${s}" alt="${alt||''}">`:`<span class="${cls||'apr-obj'}">${alt||''}</span>`; }
function aprPara(){ for(const t of APR.t){ clearTimeout(t); clearInterval(t); } APR.t=[]; APR.tecla=null; }
function aprTras(fn,ms){ const t=setTimeout(fn,ms); APR.t.push(t); return t; }
// corre pasos (funciones) uno tras otro cada `ms`; si un paso devuelve false, se detiene
function aprCorre(pasos,ms,fin){ let i=0; const sig=()=>{ if(i>=pasos.length){ if(fin) fin(true); return; } const r=pasos[i++](); if(r===false){ if(fin) fin(false); return; } aprTras(sig,ms); }; sig(); }
// bloques de verdad (los mismos del editor), quietos: una pila por arreglo de specs (B(...))
function aprBlq(pilas){
  const box=document.createElement('div'); box.className='apr-blq';
  try{
    for(const pila of pilas){
      const el=stackEl({id:uid(),blocks:pila.map(buildSpec)},'ro');
      el.querySelectorAll('select').forEach(s=>{ s.disabled=true; [...s.options].forEach(o=>{ if(o.value===s.value) o.setAttribute('selected',''); }); });
      el.querySelectorAll('input').forEach(i=>{ i.readOnly=true; i.tabIndex=-1; i.setAttribute('value',i.value); i.style.width=`calc(${Math.max(1,String(i.value).length)}ch + 22px)`;i.style.minWidth='0'; });
      box.appendChild(el);
    }
  }catch(e){ box.textContent='(bloques)'; }
  return box;
}
const aprBlqH=pilas=>aprBlq(pilas).outerHTML;
// tarjeta de «Entiende»: la idea, primero ejemplos de la vida y después del juego (pedido del profesor)
const aprLista=a=>'<ul>'+(a||[]).map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const aprTarjetaH=c=>`<h3>${c.h}</h3><p>${c.html}</p>`+((c.vida||c.juego)?`<div class="apr-ejs">${c.vida?`<div class="apr-vida"><b>🏠 En la vida</b>${aprLista(c.vida)}</div>`:''}${c.juego?`<div class="apr-enjuego"><b>🎮 En el juego</b>${aprLista(c.juego)}</div>`:''}</div>`:'');
const aprAntesH=lec=>`<b>🔙 Lo que ya sabes</b><p>${lec.antes}</p>`;
const aprLuegoH=lec=>`<b>➡️ Lo que viene</b><p>${lec.luego}</p>`;
const aprMsg=(el,txt,ok)=>{ el.className='apr-res '+(ok===true?'ok':ok===false?'mal':''); el.innerHTML=txt; };

/* =========================================================
   LAS 8 LECCIONES
   antes / luego: cómo se conecta con la lección anterior y la siguiente (plan: docs/PLAN-APRENDE.md)
   entiende: tarjetas {h, html, vida:[ejemplos cotidianos], juego:[ejemplos del juego], blq?: [[specs]]}
   sim: {titulo, ayuda, crear(el)} · ejercicios: opc / num / tabla / orden · practica: ids de niveles
   ========================================================= */
const LECCIONES=[
{id:'pradera',isla:'pradera',titulo:'Eventos, secuencia y parámetros',pregunta:'¿Qué hace mi robot cuando aprieto una tecla?',
 antes:"Esta es la primera lección: aquí empieza todo. Solo necesitas saber usar el teclado.",luego:"En la <b>Cueva</b> vas a hacer que algo pase <b>después</b> (esperar) y que dos robots se avisen con <b>mensajes</b>.",
 entiende:[
  {h:"1. Un evento arranca el programa",html:"Un <b>evento</b> es algo que <b>pasa</b> y hace arrancar el programa: presionar una tecla, hacer clic en ▶ o recibir un mensaje. Los bloques <b>pegados debajo</b> se hacen cuando pasa.",vida:["<b>Cuando suena el timbre</b>, salimos al recreo. El timbre es el evento.", "<b>Cuando</b> el semáforo se pone en verde, el bus arranca.", "<b>Cuando</b> llega un mensaje al celular, suena el tono."],juego:["<b>Al presionar ↑</b>, el robot salta.", "<b>Al presionar H</b>, el robot dice «¡Ábrete!» y la puerta parlante 💬 se abre."],blq:[[B('tecla',{key:'ArrowUp'}),B('saltar',{n:12})]]},
  {h:"2. La secuencia es el orden",html:"El robot hace los bloques <b>de arriba hacia abajo</b>, uno por uno. Si cambias el orden, cambia lo que pasa.",vida:["Primero te pones las medias y <b>después</b> los zapatos. Al revés, no funciona.", "Un batido: pelar la fruta, ponerla en la licuadora, licuar y servir. Si licúas antes de poner la fruta, no sale nada.", "Lavarse los dientes: poner pasta, cepillar y enjuagar."],juego:["La puerta con candado 🔒 necesita la llave: coger la llave, caminar hasta la puerta y tocarla. Sin la llave no se abre.", "Coger la caja, llevarla y soltarla sobre el botón para que se abra la reja."],blq:[[B('tecla',{key:'Space'}),B('coger'),B('mover',{n:5}),B('coger')]]},
  {h:"3. Un parámetro es el número que dice «cuánto»",html:"En «mover <b>5</b> pasos» o «saltar con fuerza <b>12</b>», el número es un <b>parámetro</b>. El bloque es el mismo; el número dice <b>cuánto</b>.",vida:["«Dame <b>3</b> galletas»: el 3 es el parámetro.", "En la tienda: «<b>media</b> libra de queso» o «<b>una</b> libra». El pedido es el mismo; cambia cuánto.", "El volumen de la radio: el mismo botón, distinto número."],juego:["«saltar con fuerza <b>8</b>» para un escalón bajo y «con fuerza <b>14</b>» para una plataforma alta.", "«mover <b>7</b> pasos» si la estrella está 7 casillas adelante."],blq:[[B('tecla',{key:'ArrowUp'}),B('saltar',{n:14})]]}
 ],
 sim:{titulo:'Programa las teclas',ayuda:'Elige qué hace cada tecla y presiónala (con los botones o con el teclado). Meta: llega a la ⭐ y saluda.',crear:simPradera},
 ejercicios:[
  {t:'opc',q:'¿Qué es un evento?',ops:['Algo que pasa y hace arrancar el programa (por ejemplo, presionar una tecla)','Un bloque que mueve al robot','Un error del programa'],ok:0,porque:'El evento es el «cuándo»: los bloques de debajo se hacen cuando pasa.'},
  {t:'opc',q:'«Cuando suena la alarma, me levanto». ¿Cuál es el evento?',ops:['Suena la alarma','Me levanto','La cama'],ok:0,porque:'La alarma es lo que pasa; levantarse es la acción.'},
  {t:'orden',q:'Ordena los pasos para abrir la puerta con la llave.',pasos:['Caminar hasta la llave','Coger la llave','Caminar hasta la puerta','Soltar la llave en la puerta'],porque:'Secuencia: si sueltas antes de coger, no pasa nada.'},
  {t:'num',q:'El robot está en la casilla 2 y la estrella en la 9. ¿Qué número pones en «mover ( ) pasos» para llegar de una vez?',ok:7,porque:'9 − 2 = 7 pasos.'},
  {t:'opc',q:'En «saltar con fuerza 12», el 12 es…',ops:['un parámetro: dice qué tan fuerte salta','el nombre del bloque','la tecla que se presiona'],ok:0,porque:'El número que cambia «cuánto» es el parámetro.'}
 ],
 practica:['p1','p2','pc1']},

{id:'cueva',isla:'cueva',titulo:'Tiempo, estados y mensajes',pregunta:'¿Cómo hago que algo pase después o que quede encendido?',
 antes:"Ya sabes que un <b>evento</b> arranca bloques en <b>secuencia</b>. Ahora vas a controlar el <b>tiempo</b> dentro de esa secuencia.",luego:"En el <b>Hielo</b> vas a repetir bloques sin copiarlos: los <b>bucles</b>.",
 entiende:[
  {h:"1. Un estado se queda así hasta que lo cambias",html:"La linterna tiene dos <b>estados</b>: <b>encendida</b> y <b>apagada</b>. El bloque «encender / apagar linterna» la cambia de uno al otro, y se queda así.",vida:["El foco de tu cuarto sigue prendido hasta que alguien aprieta el interruptor otra vez.", "La puerta de la casa queda abierta o cerrada hasta que alguien la mueve.", "El celular en silencio sigue en silencio hasta que lo cambias."],juego:["La linterna 🔦 queda encendida hasta que la vuelves a tocar, y mientras tanto gasta batería.", "El puente de cristal solo es sólido mientras la luz lo alumbra."]},
  {h:"2. «Esperar» hace que algo pase después",html:"«esperar 3 segundos» detiene el programa un rato y después sigue con el siguiente bloque. Así se arma un <b>temporizador</b>: enciendo, espero y apago.",vida:["El microondas calienta 30 segundos y se apaga solo.", "La luz de la escalera del edificio se apaga sola al rato.", "Para el huevo duro: lo pones en el agua, <b>esperas</b> 8 minutos y lo sacas."],juego:["Linterna con temporizador: encender, esperar 3 y apagar. Así cruzas el puente sin gastar la batería.", "Esperar a que caiga la roca o la estalactita antes de pasar."],blq:[[B('tecla',{key:'KeyL'}),B('linterna'),B('esperar',{n:4}),B('linterna')]]},
  {h:"3. Los mensajes conectan a dos robots",html:"Un robot <b>envía</b> un mensaje con un nombre, y el otro hace lo que tiene debajo de «al <b>recibir</b>» ese mismo nombre. Si los nombres no son iguales, no pasa nada.",vida:["El árbitro pita y los jugadores empiezan a correr.", "La profe dice «¡guarden!» y todos guardan sus cosas.", "Escribes «ya llegué» en el grupo de la familia y todos se quedan tranquilos."],juego:["Control remoto: el robot 1 envía «abrir», y el robot 2, que tiene «al recibir abrir», hace lo suyo.", "Si un robot envía «abrir» y el otro espera «abre», no pasa nada: el nombre tiene que ser el mismo."],blq:[[B('tecla',{key:'KeyA'}),B('msg_send',{m:'abrir'})],[B('msg_hat',{m:'abrir'}),B('decir',{t:'¡Voy!'})]]}
 ],
 sim:{titulo:'La linterna con temporizador y el control remoto',ayuda:'Arriba: elige cuántos segundos dura la luz y presiona L. El robot necesita 3 segundos de luz para cruzar el puente de cristal. Abajo: envía un mensaje al robot 2.',crear:simCueva},
 ejercicios:[
  {t:'opc',q:'¿Cuáles son los dos estados de la linterna?',ops:['Encendida y apagada','Grande y pequeña','Rápida y lenta'],ok:0,porque:'El bloque la cambia de un estado al otro.'},
  {t:'num',q:'El puente de cristal se cruza en 3 segundos y solo se ve con luz. ¿Cuántos segundos, como mínimo, debe esperar el robot antes de apagar la linterna?',ok:3,porque:'Con menos de 3 segundos el puente desaparece antes de cruzar.'},
  {t:'orden',q:'Ordena el programa del temporizador.',pasos:['al presionar tecla L','encender / apagar linterna','esperar 4 segundos','encender / apagar linterna'],porque:'Evento arriba; después enciende, espera y apaga.'},
  {t:'opc',q:'El robot 1 envía «abrir». El robot 2 tiene «al recibir ayuda». ¿Qué pasa?',ops:['Nada: los nombres de los mensajes no coinciden','El robot 2 abre la puerta','Los dos robots saltan'],ok:0,porque:'Solo reacciona quien espera ese mismo nombre.'},
  {t:'opc',q:'El semáforo está en verde 30 segundos y después cambia. ¿Qué bloque se parece a eso?',ops:['esperar 30 segundos','mover 30 pasos','repetir 30 veces'],ok:0,porque:'Es un tiempo de espera antes del siguiente paso.'}
 ],
 practica:['ca','cc','cc3']},

{id:'hielo',isla:'hielo',titulo:'Bucles: repetir y por siempre',pregunta:'¿Cómo evito repetir los mismos bloques?',
 antes:"Ya sabes armar una <b>secuencia</b> con eventos y esperar. ¿Y si una parte se repite muchas veces?",luego:"En la <b>Fábrica</b> el robot va a <b>decidir solo</b> qué hacer: los condicionales.",
 entiende:[
  {h:"1. Un bucle repite bloques",html:"Si quieres que el robot haga lo mismo varias veces, no copies el bloque: mételo en «<b>repetir N veces</b>». El número dice cuántas <b>vueltas</b> da.",vida:["«Haz 10 sentadillas», en vez de decir «sentadilla» diez veces.", "Dar 4 vueltas a la cancha en Educación Física.", "Batir la mezcla del pastel 20 veces."],juego:["En el hielo resbaloso, «repetir 10: mover 1» te da impulso.", "En una escalera de hielo, «repetir 5: saltar y mover» sube los 5 escalones."],blq:[[B('tecla',{key:'KeyD'}),B('repetir',{n:6},[B('mover',{n:20})])]]},
  {h:"2. «Por siempre» no termina",html:"«<b>por siempre</b>» repite sin parar, hasta que detienes el juego. Sirve para lo que se revisa todo el tiempo.",vida:["El corazón late por siempre.", "El reloj sigue avanzando sin parar.", "El ventilador gira mientras está prendido."],juego:["En la tormenta de nieve ❄️ las teclas no sirven y solo sigue lo que ya corre. «por siempre: mover» te lleva al otro lado.", "Un pingüino que patrulla de ida y vuelta sin parar."],blq:[[B('inicio'),B('siempre',{},[B('mover',{n:2})])]]},
  {h:"3. Cuenta las vueltas",html:"Para saber qué hace un bucle, multiplica: «repetir 3 veces: mover 2 pasos» mueve <b>3 × 2 = 6</b> pasos. Si hay dos bloques adentro, los dos se repiten.",vida:["3 vueltas de 400 m son 3 × 400 = 1200 m.", "Si lees 2 páginas cada día, en 5 días lees 2 × 5 = 10 páginas."],juego:["«repetir 3: mover 2» = 6 pasos.", "«repetir 4: saltar y mover 1» = 4 saltos y 4 pasos, porque los dos bloques se repiten."],blq:[[B('tecla',{key:'KeyD'}),B('repetir',{n:4},[B('saltar',{n:10}),B('mover',{n:1})])]]}
 ],
 sim:{titulo:'Repetir hasta la bandera',ayuda:'Pon cuántas veces repetir «mover 1 paso» y presiona ▶. Llega justo a la bandera. Prueba también «por siempre».',crear:simHielo},
 ejercicios:[
  {t:'num',q:'Sin bucle, ¿cuántos bloques «mover 1 paso» necesitas para avanzar 8 pasos?',ok:8,porque:'Uno por paso. Con un bucle bastan 2 bloques.'},
  {t:'num',q:'«repetir ( ) veces: mover 2 pasos». ¿Qué número pones para avanzar 10 pasos?',ok:5,porque:'5 × 2 = 10.'},
  {t:'opc',q:'¿Cuándo termina «por siempre»?',ops:['Nunca: repite hasta que paras el juego','Después de 10 vueltas','Cuando el robot salta'],ok:0,porque:'Por eso se usa para revisar algo todo el tiempo.'},
  {t:'num',q:'«repetir 3 veces: saltar, saltar». ¿Cuántos saltos da el robot en total?',ok:6,porque:'3 vueltas × 2 saltos = 6.'},
  {t:'opc',q:'«Da 4 vueltas a la cancha». ¿Qué bloque usarías?',ops:['repetir 4 veces','por siempre','esperar 4 segundos'],ok:0,porque:'Sabes cuántas veces: repetir N veces.'}
 ],
 practica:['ha','hb']},

{id:'fabrica',isla:'fabrica',titulo:'Condicionales y sensores',pregunta:'¿Cómo decide mi robot solo?',
 antes:"Ya sabes repetir con «por siempre». Ahora, dentro de ese bucle, el robot va a hacerse <b>preguntas</b>.",luego:"En el <b>Taller</b> vas a hacer preguntas dobles con <b>y</b>, <b>o</b> y <b>no</b>.",
 entiende:[
  {h:"1. Un sensor es una pregunta",html:"Un <b>sensor</b> es una pregunta que el robot se hace y que responde <b>sí</b> o <b>no</b>: «¿peligro delante?», «¿tocando el suelo?».",vida:["Miras por la ventana y te preguntas: «¿llueve?».", "El sensor de la puerta del supermercado: «¿hay alguien delante?».", "El termómetro responde: «¿tengo fiebre?»."],juego:["«¿peligro delante?» es sí cuando hay lava o un láser delante.", "«¿tocando el suelo?» es sí cuando el robot está parado."]},
  {h:"2. «Si» hace algo solo cuando la respuesta es SÍ",html:"«<b>si</b> ⟨pregunta⟩ <b>entonces</b>» hace los bloques de adentro solo si la respuesta es sí. Si es no, se los salta.",vida:["<b>Si</b> la olla hierve, bajo el fuego.", "<b>Si</b> el semáforo está en rojo, me detengo.", "<b>Si</b> hay deberes, los hago antes de jugar."],juego:["<b>Si</b> ¿peligro? → escudo. El láser se prende al azar: no se puede memorizar, hay que preguntar.", "<b>Si</b> ¿tocando el suelo? → saltar. Así el robot nunca intenta saltar en el aire."],blq:[[B('inicio'),B('siempre',{},[B('si',{},[B('escudo')],B('speligro'))])]]},
  {h:"3. «Si / si no» tiene dos caminos",html:"Con «<b>si / si no</b>», el robot elige uno de dos caminos: uno para el sí y otro para el no. Nunca hace los dos.",vida:["<b>Si</b> llueve, llevo paraguas; <b>si no</b>, llevo gorra.", "<b>Si</b> pasa el bus directo, me subo; <b>si no</b>, camino.", "<b>Si</b> sacaste 7 o más, pasas; <b>si no</b>, vas a supletorio."],juego:["<b>Si</b> hay peligro → escudo; <b>si no</b> → caminar. El escudo gasta batería, así que solo se usa cuando hace falta.", "Con el mando de pocos botones, una sola tecla decide: <b>si</b> hay peligro, escudo; <b>si no</b>, avanzar."],blq:[[B('inicio'),B('siempre',{},[B('sisino',{},[B('escudo')],B('speligro'),[B('mover',{n:3})])])]]}
 ],
 sim:{titulo:'¿Escudo o caminar?',ayuda:'Toca las casillas para poner o quitar lava 🔥. Elige un programa y presiona ▶. El escudo gasta 1 de batería por paso y hay solo 4.',crear:simFabrica},
 ejercicios:[
  {t:'tabla',q:'Programa: «si ¿peligro delante? entonces escudo, si no mover». Completa qué hace el robot.',cols:['¿peligro delante?'],filas:[['sí'],['no']],salidas:['🛡️ escudo','➡️ mover'],ok:[0,1],porque:'Sí → camino de arriba; no → camino de «si no».'},
  {t:'opc',q:'¿Qué es un sensor?',ops:['Una pregunta que el robot responde con sí o no (o con un número)','Un bloque que mueve al robot','Un tipo de tecla'],ok:0,porque:'Los sensores van dentro del hueco del «si».'},
  {t:'opc',q:'¿Qué diferencia hay entre «si» y «si / si no»?',ops:['«si / si no» tiene otro camino para cuando la respuesta es NO','Son iguales','«si» repite los bloques'],ok:0,porque:'El «si» solo tiene el camino del sí.'},
  {t:'opc',q:'¿Por qué no conviene tener el escudo puesto todo el tiempo?',ops:['Gasta batería: mejor usarlo solo cuando hay peligro','Porque el escudo es lento','Porque no se puede'],ok:0,porque:'Decidir con «si» ahorra batería.'},
  {t:'opc',q:'«Si llueve, llevo paraguas; si no, llevo gorra». ¿Cuál es la pregunta (el sensor)?',ops:['¿Llueve?','Paraguas','Gorra'],ok:0,porque:'La pregunta decide qué camino se toma.'}
 ],
 practica:['fa','fb','fc3']},

{id:'npc',isla:'taller',titulo:'Lógica: y, o, no',pregunta:'¿Y si hay dos condiciones a la vez?',
 antes:"Ya sabes usar «si» con <b>una</b> pregunta. A veces hay que mirar <b>dos cosas a la vez</b>.",luego:"En el <b>Desierto</b> vas a usar estas preguntas para que un bucle sepa <b>cuándo parar</b>.",
 entiende:[
  {h:"1. «y»: tienen que cumplirse las DOS",html:"⟨A <b>y</b> B⟩ es sí solo cuando A es sí <b>y</b> B también es sí. Si falta una, es no.",vida:["Sales al recreo si terminaste la tarea <b>y</b> sonó el timbre.", "Para entrar a la piscina necesitas gorro <b>y</b> sandalias.", "El carro arranca si tiene gasolina <b>y</b> la llave puesta."],juego:["Una puerta con dos botones que hay que pisar <b>al mismo tiempo</b> (un robot en cada uno).", "El guardia persigue si estás cerca <b>y</b> te está mirando."],blq:[[B('inicio'),B('siempre',{},[B('si',{},[B('decir',{t:'¡Abierto!'})],B('op_and',{},null,null,null,{a:B('stecla',{key:'KeyA'}),b:B('stecla',{key:'KeyB'})}))])]]},
  {h:"2. «o»: basta con UNA",html:"⟨A <b>o</b> B⟩ es sí cuando al menos una es sí (o las dos). Solo es no cuando las dos son no.",vida:["Entras gratis si eres estudiante <b>o</b> si tienes menos de 12 años.", "Puedes pagar en efectivo <b>o</b> con transferencia.", "Suspenden el partido si llueve fuerte <b>o</b> si se va la luz."],juego:["Una puerta que se abre con el botón rojo <b>o</b> con el azul.", "El NPC da la vuelta si llega al borde <b>o</b> si choca con una pared."],blq:[[B('inicio'),B('siempre',{},[B('si',{},[B('decir',{t:'¡Abierto!'})],B('op_or',{},null,null,null,{a:B('stecla',{key:'KeyA'}),b:B('stecla',{key:'KeyB'})}))])]]},
  {h:"3. «no»: da la vuelta a la respuesta",html:"⟨<b>no</b> A⟩ es sí cuando A es no, y al revés.",vida:["Si <b>no</b> llueve, vamos al parque.", "Si <b>no</b> hay pan, voy a la tienda.", "Si la puerta <b>no</b> está cerrada, la cierro."],juego:["El guardia avanza si <b>no</b> hay borde delante.", "El guardia del Taller persigue si «estás cerca <b>y</b> <b>no</b> hay borde»."]},
  {h:"4. La tabla de verdad",html:"Para no equivocarte, prueba <b>todas</b> las combinaciones en una tabla. Con dos botones hay 4: ninguno, solo A, solo B y los dos.",vida:["Recreo = tarea <b>y</b> timbre. Ninguna → no; solo la tarea → no; solo el timbre → no; las dos → <b>sí</b>."],juego:["En «🕹️ Pruébalo», pisa los botones de la puerta y mira cómo se llena la tabla."]}
 ],
 sim:{titulo:'La puerta de los dos botones',ayuda:'Toca los botones A y B para pisarlos o soltarlos. Cambia la regla de la puerta y mira cuándo se abre. La tabla marca la fila en la que estás.',crear:simTaller},
 ejercicios:[
  {t:'tabla',q:'Puerta con la regla ⟨A y B⟩. ¿Se abre?',cols:['Botón A','Botón B'],filas:[['no','no'],['no','sí'],['sí','no'],['sí','sí']],salidas:['🚪 se abre','🔒 cerrada'],ok:[1,1,1,0],porque:'Con «y» se necesitan los dos botones.'},
  {t:'tabla',q:'Puerta con la regla ⟨A o B⟩. ¿Se abre?',cols:['Botón A','Botón B'],filas:[['no','no'],['no','sí'],['sí','no'],['sí','sí']],salidas:['🚪 se abre','🔒 cerrada'],ok:[1,0,0,0],porque:'Con «o» basta uno; solo queda cerrada si no pisas ninguno.'},
  {t:'tabla',q:'Puerta con la regla ⟨no A⟩. ¿Se abre?',cols:['Botón A'],filas:[['no'],['sí']],salidas:['🚪 se abre','🔒 cerrada'],ok:[0,1],porque:'«no» da la vuelta: se abre cuando A NO está pisado.'},
  {t:'opc',q:'«Puedes jugar si terminaste los deberes Y ordenaste tu cuarto». Terminaste los deberes, pero no ordenaste. ¿Puedes jugar?',ops:['No: con «y» se necesitan las dos','Sí: con una basta'],ok:0,porque:'Falta una condición.'},
  {t:'opc',q:'«Te dan un premio si sacas 10 en Matemática O en Lengua». Sacaste 10 solo en Lengua.',ops:['Sí te dan el premio: con «o» basta una','No: necesitas las dos'],ok:0,porque:'Con «o» basta que una sea sí.'},
  {t:'opc',q:'El guardia persigue si ⟨está cerca y no hay borde⟩. Está cerca, pero hay borde. ¿Persigue?',ops:['No','Sí'],ok:0,porque:'«no hay borde» es no, así que el «y» es no.'}
 ],
 practica:['n3','n6','pc3']},

{id:'desierto',isla:'desierto',titulo:'Repetir hasta que',pregunta:'¿Cómo repito hasta lograr algo?',
 antes:"Ya sabes repetir un número fijo de veces (Hielo) y hacer preguntas (Fábrica y Taller). Ahora se juntan: un <b>bucle que pregunta</b>.",luego:"En <b>Neón</b> el robot va a <b>recordar y contar</b> con variables.",
 entiende:[
  {h:"1. A veces no sabes cuántas veces",html:"Con «repetir 5 veces» tienes que saber el número. Pero muchas veces no lo sabes antes de empezar.",vida:["No sabes cuántas cucharadas de azúcar le faltan al jugo: pruebas y vuelves a probar.", "No sabes cuántos pasos hay hasta la tienda: caminas hasta verla."],juego:["Las paredes del desierto miden distinto: unas 3, otras 7. Con un número fijo, el robot se queda corto o sube de más."]},
  {h:"2. «Repetir hasta que» para con una condición",html:"«<b>repetir hasta que</b> ⟨pregunta⟩» repite y, antes de cada vuelta, revisa la pregunta. Cuando la respuesta es <b>sí</b>, para.",vida:["Revuelve la sopa <b>hasta que</b> hierva.", "Camina <b>hasta que</b> veas la tienda.", "Infla el globo <b>hasta que</b> esté grande."],juego:["Trepar: subir <b>hasta que</b> ya no toques pared. Sirve para <b>cualquier</b> pared.", "Caminar <b>hasta que</b> toques la pared, y ahí empezar a trepar."],blq:[[B('tecla',{key:'ArrowUp'}),B('hasta',{},[B('subir',{n:8})],B('op_not',{},null,null,null,{a:B('spared')}))]]},
  {h:"3. Un algoritmo son pasos que siempre funcionan",html:"Un <b>algoritmo</b> es una lista de pasos que resuelve el problema <b>siempre</b>, no solo una vez.",vida:["Una receta es un algoritmo: si sigues los pasos, el plato sale bien siempre.", "Cómo llegar a tu casa: «sigue recto hasta la iglesia, gira a la derecha y camina hasta la tienda azul»."],juego:["Trepar: 1) camina hasta tocar la pared; 2) sube hasta que ya no toques pared; 3) avanza encima. Funciona con paredes de cualquier alto."]}
 ],
 sim:{titulo:'Trepa la pared',ayuda:'Elige el bucle y presiona ▶. Luego cambia la pared con «Otra pared» y vuelve a probar. ¿Cuál funciona siempre?',crear:simDesierto},
 ejercicios:[
  {t:'opc',q:'¿Cuándo para «repetir hasta que ⟨¿llegué arriba?⟩»?',ops:['Cuando la respuesta es SÍ','Después de 10 vueltas','Nunca'],ok:0,porque:'Revisa la pregunta antes de cada vuelta y para con el sí.'},
  {t:'opc',q:'Las paredes miden 3, 5 o 7 pisos. ¿Qué bucle sirve para todas?',ops:['repetir hasta que ⟨no ¿toco pared?⟩: subir','repetir 3 veces: subir','repetir 5 veces: subir'],ok:0,porque:'No depende de un número fijo.'},
  {t:'num',q:'La pared mide 6 pisos. Con «repetir hasta que ⟨no ¿toco pared?⟩: subir 1 piso», ¿cuántas vueltas da?',ok:6,porque:'Sube un piso por vuelta hasta pasar el borde.'},
  {t:'orden',q:'Ordena el algoritmo para trepar.',pasos:['Caminar hasta tocar la pared','Repetir hasta que no toque pared: subir','Avanzar encima de la pared'],porque:'Primero llegar, después subir, al final avanzar.'},
  {t:'opc',q:'«Revuelve la sopa hasta que hierva». ¿Cuál es la condición?',ops:['hasta que hierva','revuelve','la sopa'],ok:0,porque:'La condición dice cuándo parar.'}
 ],
 practica:['da','db','dc3']},

{id:'neon',isla:'neon',titulo:'Variables y operaciones',pregunta:'¿Cómo recuerda y cuenta mi robot?',
 antes:"Ya sabes hacer preguntas de <b>sí o no</b>. Ahora el robot va a guardar <b>números</b> y a comparar con ellos.",luego:"En el <b>Cielo</b> vas a juntar todo lo aprendido en <b>tus propios bloques</b>.",
 entiende:[
  {h:"1. Una variable es una cajita con nombre",html:"Una <b>variable</b> guarda un número para usarlo después. Tiene un <b>nombre</b> (por ejemplo «gemas») y un <b>valor</b> que puede cambiar.",vida:["El marcador de un partido: «goles de Liga = 2».", "Las vidas de un videojuego.", "El saldo de tu tarjeta del bus."],juego:["La variable «gemas» cuenta cuántas gemas 💎 recogiste.", "La energía ⚡ baja cada vez que lanzas un orbe."]},
  {h:"2. Fijar y cambiar",html:"«<b>fijar</b> gemas a 0» pone el valor (borra lo de antes). «<b>cambiar</b> gemas en 1» le <b>suma</b> 1 a lo que ya tenía. Con un número negativo, resta.",vida:["Al empezar el partido el marcador se <b>fija</b> en 0, y con cada gol <b>cambia</b> en 1.", "Recargas la tarjeta del bus y el saldo sube; pagas el pasaje y baja."],juego:["«al hacer clic en ▶: fijar gemas a 0» y «al presionar G: cambiar gemas en 1».", "Mira el <b>monitor</b> en la esquina: si el número no sube, tu programa no está contando."],blq:[[B('inicio'),B('v_set',{v:'gemas',n:'0'})],[B('tecla',{key:'KeyG'}),B('v_chg',{v:'gemas',n:1})]]},
  {h:"3. Operaciones y comparaciones",html:"Con + − × calculas: ⟨A + B⟩. Con <b>&gt; &lt; =</b> preguntas: ⟨gemas &gt; 4⟩ es sí o no, y va dentro de un «si».",vida:["En la tienda: 3 colas de $0,50 cuestan 3 × 0,50 = $1,50.", "¿Me alcanza? ⟨dinero &gt; precio⟩ es sí o no."],juego:["Las puertas con código 🔢 piden una cuenta, como «código × 2» o «código + gemas». El robot la calcula y la <b>dice</b>.", "La puerta de gemas se abre con ⟨gemas &gt; 4⟩."],blq:[[B('tecla',{key:'KeyZ'}),B('decir',{t:''},null,null,null,{t:B('op_add',{},null,null,null,{a:B('pw_numa'),b:B('pw_numb')})})]]}
 ],
 sim:{titulo:'Cuenta gemas y gasta energía',ayuda:'Toca las gemas 💎 para que el robot las recoja. La puerta se abre con ⟨gemas &gt; 4⟩. Lanzar un orbe gasta 3 de energía.',crear:simNeon},
 ejercicios:[
  {t:'opc',q:'¿Qué es una variable?',ops:['Una cajita con nombre que guarda un número que puede cambiar','Un bloque que salta','Una tecla'],ok:0,porque:'Nombre + valor.'},
  {t:'num',q:'«fijar gemas a 0» · «cambiar gemas en 1» · «cambiar gemas en 1» · «cambiar gemas en 3». ¿Cuánto vale gemas al final?',ok:5,porque:'0 + 1 + 1 + 3 = 5.'},
  {t:'num',q:'energía vale 10. Cada orbe hace «cambiar energía en −3». Lanzas 2 orbes. ¿Cuánto queda?',ok:4,porque:'10 − 3 − 3 = 4.'},
  {t:'num',q:'La pantalla del Arcade muestra A = 7 y B = 5. ¿Qué número dice «decir (A + B)»?',ok:12,porque:'7 + 5 = 12.'},
  {t:'opc',q:'La puerta se abre si ⟨gemas &gt; 4⟩. Tienes 4 gemas. ¿Se abre?',ops:['No: 4 no es mayor que 4','Sí'],ok:0,porque:'Necesitas 5 o más.'},
  {t:'opc',q:'El marcador de un partido de fútbol es como…',ops:['dos variables: los goles de cada equipo','un evento','un bucle'],ok:0,porque:'Cada número cambia durante el partido.'}
 ],
 practica:['na','nb','nj']},

{id:'cielo',isla:'cielo',titulo:'Bloques propios (funciones) con parámetros',pregunta:'¿Cómo creo mis propias habilidades?',
 antes:"Ya sabes eventos, esperar, bucles, «si», lógica y variables. Tus programas ya son largos: es hora de <b>ordenarlos</b>.",luego:"¡Terminaste la ruta! Ya conoces lo básico de cualquier lenguaje de programación. Ahora a inventar: te esperan los <b>Desafíos</b> 🪙 y «<b>Tu propio nivel</b>».",
 entiende:[
  {h:"1. Un bloque propio junta varios bloques",html:"Con «<b>definir</b>» le pones nombre a un grupo de bloques. Después usas ese nombre como si fuera un bloque nuevo, las veces que quieras.",vida:["Una receta: «hacer jugo» resume todos los pasos.", "«Alistarse para el colegio» = bañarse, vestirse, desayunar y coger la mochila.", "En el fútbol, «hacer una pared» es una jugada con nombre que todo el equipo conoce."],juego:["«definir esquivar»: agacharse, esperar y levantarse. Después usas «esquivar» en varias teclas.", "Puedes armar tu propio bloque para abrir el portal 🌀 y usarlo cuando quieras."]},
  {h:"2. El parámetro hace que sirva para todo",html:"Si el bloque recibe un <b>valor</b>, sirve para muchos casos: «súper salto con <b>2</b>», «súper salto con <b>5</b>». Adentro, el bloque «valor» toma el número que le pasaste.",vida:["«Hacer jugo con (<b>n</b>) naranjas»: la misma receta para 2 o para 10.", "«Dar (<b>n</b>) vueltas a la cancha»: el profe solo cambia el número."],juego:["«súper salto con <b>2</b>» para una nube baja, y «con <b>5</b>» para una alta.", "Con el control pequeño (pocas teclas), un bloque con valor hace muchas cosas."],blq:[[B('f_defp',{name:'súper salto'}),B('repetir',{},[B('saltar',{n:10})],null,null,{n:B('f_param')})],[B('tecla',{key:'ArrowUp'}),B('f_callp',{name:'súper salto',n:3})]]},
  {h:"3. Cambias una vez y cambia en todas partes",html:"Si quieres que tu súper salto sea más alto, lo cambias <b>solo en el «definir»</b>, y cambia en todos los lugares donde lo usas.",vida:["Si mejoras la receta del jugo, todos los que la siguen hacen un jugo mejor."],juego:["Si tu súper salto queda corto, lo arreglas solo en el «definir», y se arregla en todas las teclas."]}
 ],
 sim:{titulo:'Súper salto con valor',ayuda:'La ⭐ está en una nube a cierta altura. Pon el valor de «súper salto» y presiona ▶. Cada salto sube una nube.',crear:simCielo},
 ejercicios:[
  {t:'opc',q:'¿Para qué sirve un bloque propio?',ops:['Para juntar varios bloques bajo un nombre y usarlos muchas veces','Para borrar el programa','Para cambiar de isla'],ok:0,porque:'Es tu propia habilidad.'},
  {t:'opc',q:'En «súper salto con 3», ¿qué es el 3?',ops:['El parámetro (valor) que recibe el bloque','El nombre del bloque','La tecla'],ok:0,porque:'Adentro, «valor» vale 3.'},
  {t:'num',q:'«definir súper salto con valor: repetir (valor) veces: saltar». Usas «súper salto con 2» y después «súper salto con 3». ¿Cuántos saltos hay en total?',ok:5,porque:'2 + 3 = 5.'},
  {t:'opc',q:'Quieres cambiar cómo salta tu robot y usas ese salto en 10 lugares. ¿Qué es más fácil?',ops:['Cambiar el bloque propio una sola vez','Cambiar los 10 lugares a mano'],ok:0,porque:'Esa es la ventaja de las funciones.'},
  {t:'opc',q:'Una receta «hacer jugo con (n) naranjas» es como…',ops:['un bloque propio con parámetro','un sensor','una variable'],ok:0,porque:'n cambia, la receta es la misma.'}
 ],
 practica:['ka','kb','kc3']}
];

/* =========================================================
   SIMULADORES
   ========================================================= */
// 1 · Pradera: eventos (teclas) con acción y parámetro
function simPradera(el){
  const N=10, ACC=[['nada','(nada)'],['der','mover → N pasos'],['izq','mover ← N pasos'],['saltar','saltar'],['decir','decir «¡Hola!»']];
  const TEC=[['ArrowRight','→'],['ArrowLeft','←'],['ArrowUp','↑'],['Space','espacio']];
  const st={x:0,hola:false,prog:{ArrowRight:{a:'nada',n:1},ArrowLeft:{a:'nada',n:1},ArrowUp:{a:'nada',n:1},Space:{a:'nada',n:1}}};
  el.innerHTML=`<div class="apr-prog">${TEC.map(([k,l])=>`<div class="apr-fila"><span class="apr-ev">al presionar tecla <b>${l}</b></span>
      <select data-k="${k}" aria-label="acción de la tecla ${l}">${ACC.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>
      <label class="apr-n" data-k="${k}">N = <input type="number" min="1" max="9" value="1" data-k="${k}"></label></div>`).join('')}</div>
    <div class="apr-esc apr-pista" style="--n:${N}">${'<i></i>'.repeat(N)}<span class="apr-meta" style="--x:${N-1}">${aprImg('obj_estrella','⭐')}</span><span class="apr-ac" style="--x:0">${aprRob('idle')}<em class="apr-bur"></em></span></div>
    <div class="apr-teclas">${TEC.map(([k,l])=>`<button class="rm-b" data-tecla="${k}">${l}</button>`).join('')}<button class="ghost" data-reset>↺ Empezar otra vez</button></div>
    <div class="apr-log" aria-live="polite"></div><div class="apr-res"></div>`;
  const ac=el.querySelector('.apr-ac'), rob=ac.querySelector('.apr-rob'), bur=ac.querySelector('.apr-bur'), log=el.querySelector('.apr-log'), res=el.querySelector('.apr-res');
  const pinta=()=>{ ac.style.setProperty('--x',st.x); el.querySelectorAll('.apr-n').forEach(l=>{ const a=st.prog[l.dataset.k].a; l.style.visibility=(a==='der'||a==='izq')?'visible':'hidden'; }); };
  el.querySelectorAll('select').forEach(s=>s.onchange=()=>{ st.prog[s.dataset.k].a=s.value; pinta(); });
  el.querySelectorAll('input[type=number]').forEach(i=>i.oninput=()=>{ st.prog[i.dataset.k].n=Math.max(1,Math.min(9,parseInt(i.value)||1)); });
  const anota=t=>{ const p=document.createElement('div'); p.innerHTML=t; log.prepend(p); while(log.children.length>4) log.lastChild.remove(); };
  const tecla=k=>{
    const p=st.prog[k], l=TEC.find(t=>t[0]===k)[1];
    if(p.a==='nada'){ anota(`Presionaste <b>${l}</b>: no tiene bloques, no pasa nada.`); return; }
    if(p.a==='der'||p.a==='izq'){ st.x=Math.max(0,Math.min(N-1,st.x+(p.a==='der'?1:-1)*p.n)); aprPose(rob,'caminar'); aprTras(()=>aprPose(rob,'idle'),350); anota(`Evento <b>${l}</b> → mover ${p.n} pasos (parámetro = ${p.n}).`); }
    if(p.a==='saltar'){ ac.classList.remove('salta'); void ac.offsetWidth; ac.classList.add('salta'); aprPose(rob,'saltar'); aprTras(()=>aprPose(rob,'idle'),500); anota(`Evento <b>${l}</b> → saltar.`); }
    if(p.a==='decir'){ bur.textContent='¡Hola!'; bur.classList.add('ve'); aprTras(()=>bur.classList.remove('ve'),1300); if(st.x===N-1) st.hola=true; anota(`Evento <b>${l}</b> → decir «¡Hola!».`); }
    pinta();
    if(st.x===N-1&&st.hola) aprMsg(res,'✓ ¡Lo lograste! Cada tecla es un <b>evento</b> y el número N es un <b>parámetro</b>.',true);
    else if(st.x===N-1) aprMsg(res,'Llegaste a la ⭐. Ahora haz que el robot salude.');
  };
  el.querySelectorAll('[data-tecla]').forEach(b=>b.onclick=()=>tecla(b.dataset.tecla));
  el.querySelector('[data-reset]').onclick=()=>{ st.x=0; st.hola=false; log.innerHTML=''; aprMsg(res,''); pinta(); };
  APR.tecla=e=>{ if(TEC.some(t=>t[0]===e.code)){ e.preventDefault(); tecla(e.code); } };
  pinta();
}
// 2 · Cueva: temporizador de la linterna + mensajes entre dos robots
function simCueva(el){
  el.innerHTML=`<h4>A · La linterna con temporizador</h4>
    <div class="apr-prog"><div class="apr-fila"><span class="apr-ev">al presionar tecla <b>L</b></span> → encender linterna → esperar <input type="number" min="1" max="6" value="2" id="aprSeg"> segundos → apagar linterna</div></div>
    <div class="apr-esc apr-pista apr-cueva" style="--n:10">${'<i></i>'.repeat(10)}<span class="apr-puente"></span><span class="apr-ac" style="--x:0">${aprRob('idle')}<em class="apr-bur"></em></span>
      <span class="apr-estado">Linterna: <b>APAGADA</b></span><span class="apr-reloj"></span></div>
    <div class="apr-teclas"><button class="rm-b" id="aprL">Presionar L</button></div><div class="apr-res" id="aprResA"></div>
    <h4>B · El control remoto (mensajes)</h4>
    <div class="apr-dos">
      <div class="apr-card"><b>Robot 1</b><div class="apr-fila">al presionar <b>A</b> → enviar mensaje <select id="aprEnv"><option>abrir</option><option>ayuda</option><option>vamos</option></select></div><button class="rm-b" id="aprA">Presionar A</button></div>
      <div class="apr-card"><b>Robot 2</b><div class="apr-fila">al recibir <select id="aprRec"><option>abrir</option><option>ayuda</option><option>vamos</option></select> → decir «¡Voy!» y abrir la puerta</div>
        <div class="apr-mini">${aprRob('idle','r2')}<em class="apr-bur" id="aprBur2"></em><span id="aprPuerta">${aprImg('obj_puerta_cerrada','🔒','apr-obj')}</span></div></div>
    </div><div class="apr-res" id="aprResB"></div>`;
  const esc=el.querySelector('.apr-cueva'), ac=esc.querySelector('.apr-ac'), rob=ac.querySelector('.apr-rob'), estado=esc.querySelector('.apr-estado b'), reloj=esc.querySelector('.apr-reloj'), resA=el.querySelector('#aprResA');
  let corriendo=false;
  el.querySelector('#aprL').onclick=()=>{
    if(corriendo) return; corriendo=true;
    const seg=Math.max(1,Math.min(6,parseInt(el.querySelector('#aprSeg').value)||1)); let luz=seg*10, x=0, paso=0;
    esc.classList.add('luz'); estado.textContent='ENCENDIDA 🔦'; aprPose(rob,'linterna'); aprMsg(resA,'');
    const it=setInterval(()=>{
      luz--; paso++; reloj.textContent=luz>0?`⏱ ${Math.ceil(luz/10)} s`:'';
      if(paso%3===0&&x<9){ x++; ac.style.setProperty('--x',x); }
      if(luz<=0&&esc.classList.contains('luz')){ esc.classList.remove('luz'); estado.textContent='APAGADA'; }
      if(x>=3&&x<=7&&!esc.classList.contains('luz')){ clearInterval(it); corriendo=false; aprPose(rob,'idle');
        aprMsg(resA,`✗ La luz duró ${seg} s y se apagó en medio del puente: el robot no ve el cristal y vuelve. Necesita <b>3 segundos</b> o más.`,false);
        aprTras(()=>ac.style.setProperty('--x',0),600); return; }
      if(x>=9){ clearInterval(it); corriendo=false; aprPose(rob,'victoria'); esc.classList.remove('luz'); estado.textContent='APAGADA'; reloj.textContent='';
        aprMsg(resA,`✓ ¡Cruzó! La linterna quedó <b>encendida</b> (estado) y «esperar ${seg}» la apagó <b>después</b>.`,true);
        aprTras(()=>{ ac.style.setProperty('--x',0); aprPose(rob,'idle'); },1800); }
    },100); APR.t.push(it);
  };
  el.querySelector('#aprA').onclick=()=>{
    const m=el.querySelector('#aprEnv').value, r=el.querySelector('#aprRec').value, resB=el.querySelector('#aprResB'), bur=el.querySelector('#aprBur2'), pu=el.querySelector('#aprPuerta');
    if(m===r){ bur.textContent='¡Voy!'; bur.classList.add('ve'); pu.innerHTML=aprImg('obj_puerta_abierta','🚪','apr-obj'); aprMsg(resB,`✓ El robot 1 envió «${m}» y el robot 2 esperaba «${r}»: ¡coinciden!`,true);
      aprTras(()=>{ bur.classList.remove('ve'); pu.innerHTML=aprImg('obj_puerta_cerrada','🔒','apr-obj'); },2000); }
    else aprMsg(resB,`✗ El robot 1 envió «${m}», pero el robot 2 espera «${r}». Los nombres no coinciden: no pasa nada.`,false);
  };
}
// 3 · Hielo: repetir N veces y por siempre
function simHielo(el){
  const N=10; let meta=6;
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila"><span class="apr-ev">al hacer clic en ▶</span> → repetir <input type="number" min="0" max="12" value="3" id="aprVeces"> veces: <b>mover 1 paso</b></div></div>
    <div class="apr-esc apr-pista apr-hielo" style="--n:${N}">${'<i></i>'.repeat(N)}<span class="apr-meta">${aprImg('obj_meta','🚩')}</span><span class="apr-ac" style="--x:0">${aprRob('idle')}</span><span class="apr-cont"></span></div>
    <div class="apr-teclas"><button class="rm-b" id="aprRun">▶ Repetir</button><button class="rm-b" id="aprSiempre">▶ Por siempre</button><button class="ghost" id="aprStop">⏹ Parar</button><button class="ghost" id="aprOtra">🚩 Otra meta</button></div>
    <div class="apr-res"></div>`;
  const ac=el.querySelector('.apr-ac'), rob=ac.querySelector('.apr-rob'), cont=el.querySelector('.apr-cont'), res=el.querySelector('.apr-res'), mt=el.querySelector('.apr-meta');
  const ponMeta=()=>mt.style.setProperty('--x',meta); ponMeta();
  let x=0;
  const ir=v=>{ x=v; ac.style.setProperty('--x',((x%N)+N)%N); };
  el.querySelector('#aprRun').onclick=()=>{
    aprPara(); ir(0); const n=Math.max(0,Math.min(12,parseInt(el.querySelector('#aprVeces').value)||0)); aprMsg(res,''); aprPose(rob,'caminar');
    const pasos=[]; for(let k=1;k<=n;k++) pasos.push(()=>{ ir(Math.min(N-1,x+1)); cont.textContent=`vuelta ${k} de ${n}`; });
    aprCorre(pasos,450,()=>{ aprPose(rob,'idle');
      if(x===meta) aprMsg(res,`✓ ¡Justo en la bandera! Con <b>2 bloques</b> hiciste lo mismo que ${n} bloques «mover 1 paso».`,true);
      else aprMsg(res,x<meta?`Te faltaron ${meta-x} vueltas. Prueba con ${meta}.`:`Te pasaste ${x-meta}. Prueba con menos vueltas.`,false); });
  };
  el.querySelector('#aprSiempre').onclick=()=>{ aprPara(); ir(0); let k=0; aprPose(rob,'caminar'); aprMsg(res,'«Por siempre» no termina solo: el robot sigue y sigue. Presiona ⏹ Parar.');
    const it=setInterval(()=>{ k++; ir(x+1); cont.textContent=`vuelta ${k} de ∞`; },350); APR.t.push(it); };
  el.querySelector('#aprStop').onclick=()=>{ aprPara(); aprPose(rob,'idle'); };
  el.querySelector('#aprOtra').onclick=()=>{ aprPara(); meta=3+Math.floor(Math.random()*7); ponMeta(); ir(0); cont.textContent=''; aprMsg(res,''); aprPose(rob,'idle'); };
}
// 4 · Fábrica: si / si no con sensor de peligro y batería del escudo
function simFabrica(el){
  const N=10, lava=new Set([3,7]);
  const PROG={
    si:{t:'si ⟨¿peligro delante?⟩ entonces escudo · si no: caminar',f:p=>p},
    siempre:{t:'escudo siempre puesto (sin «si»)',f:()=>true},
    nunca:{t:'nunca escudo (sin «si»)',f:()=>false}
  };
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila">Programa: <select id="aprProg">${Object.entries(PROG).map(([k,v])=>`<option value="${k}">${v.t}</option>`).join('')}</select></div></div>
    <div class="apr-esc apr-pista apr-fab" style="--n:${N}">${Array.from({length:N},(_,i)=>`<i data-c="${i}"></i>`).join('')}<span class="apr-meta" style="--x:${N-1}">${aprImg('obj_meta','🚩')}</span><span class="apr-ac" style="--x:0">${aprRob('idle')}</span></div>
    <div class="apr-sensor">¿peligro delante? <b id="aprSen">—</b> · camino: <b id="aprCam">—</b> · batería 🔋 <b id="aprBat">4</b></div>
    <div class="apr-teclas"><button class="rm-b" id="aprRun">▶ Probar</button></div><div class="apr-res"></div>`;
  const celdas=[...el.querySelectorAll('.apr-fab i')], ac=el.querySelector('.apr-ac'), rob=ac.querySelector('.apr-rob'), res=el.querySelector('.apr-res');
  const pinta=()=>celdas.forEach((c,i)=>c.classList.toggle('lava',lava.has(i)));
  celdas.forEach((c,i)=>c.onclick=()=>{ if(i===0||i===N-1) return; lava.has(i)?lava.delete(i):lava.add(i); pinta(); });
  pinta();
  el.querySelector('#aprRun').onclick=()=>{
    aprPara(); const p=PROG[el.querySelector('#aprProg').value]; let x=0, bat=4; ac.style.setProperty('--x',0); aprMsg(res,''); aprPose(rob,'caminar');
    const sen=el.querySelector('#aprSen'), cam=el.querySelector('#aprCam'), b=el.querySelector('#aprBat'); b.textContent=bat;
    const pasos=[]; for(let k=0;k<N-1;k++) pasos.push(()=>{
      const pel=lava.has(x+1), esc=p.f(pel); sen.textContent=pel?'SÍ':'NO'; cam.textContent=esc?'🛡️ escudo':'➡️ caminar';
      if(esc){ if(bat<=0){ aprPose(rob,'mareado'); aprMsg(res,'✗ Sin batería: el escudo estuvo puesto todo el tiempo y se gastó. Úsalo <b>solo si</b> hay peligro.',false); return false; } bat--; b.textContent=bat; aprPose(rob,'escudo'); }
      else aprPose(rob,'caminar');
      if(pel&&!esc){ x++; ac.style.setProperty('--x',x); aprPose(rob,'mareado'); aprMsg(res,'✗ ¡Lava sin escudo! El robot se apaga y vuelve al inicio. Falta preguntar con el sensor.',false); return false; }
      x++; ac.style.setProperty('--x',x);
    });
    aprCorre(pasos,550,ok=>{ if(ok){ aprPose(rob,'victoria'); aprMsg(res,`✓ ¡Llegó! Con «si» usó el escudo solo en la lava y le sobró batería (${bat}).`,true); } });
  };
}
// 5 · Taller: la puerta de los dos botones con y / o / no
function simTaller(el){
  const REG={y:{t:'⟨A y B⟩',f:(a,b)=>a&&b},o:{t:'⟨A o B⟩',f:(a,b)=>a||b},noA:{t:'⟨no A⟩',f:a=>!a},ynoB:{t:'⟨A y no B⟩',f:(a,b)=>a&&!b}};
  const st={a:false,b:false,r:'y'};
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila">La puerta se abre si <select id="aprReg">${Object.entries(REG).map(([k,v])=>`<option value="${k}">${v.t}</option>`).join('')}</select></div></div>
    <div class="apr-taller">
      <button class="apr-boton rojo" data-b="a" aria-pressed="false"><span>${aprImg('obj_boton_rojo_arriba','🔴','apr-obj')}</span><b>A</b><small>suelto</small></button>
      <button class="apr-boton azul" data-b="b" aria-pressed="false"><span>${aprImg('obj_boton_azul_arriba','🔵','apr-obj')}</span><b>B</b><small>suelto</small></button>
      <div class="apr-puerta">${aprImg('obj_puerta_cerrada','🔒','apr-obj grande')}<b>cerrada</b></div>
    </div>
    <table class="apr-tv"><thead><tr><th>Botón A</th><th>Botón B</th><th>Puerta</th></tr></thead><tbody></tbody></table>
    <div class="apr-res"></div>`;
  const tb=el.querySelector('.apr-tv tbody'), pu=el.querySelector('.apr-puerta'), res=el.querySelector('.apr-res');
  const pinta=()=>{
    const R=REG[st.r], abre=!!R.f(st.a,st.b);
    for(const k of ['a','b']){ const bt=el.querySelector(`[data-b="${k}"]`), on=st[k]; bt.setAttribute('aria-pressed',on); bt.classList.toggle('on',on);
      bt.querySelector('span').innerHTML=aprImg(`obj_boton_${k==='a'?'rojo':'azul'}_${on?'abajo':'arriba'}`,on?'⬇️':'⬆️','apr-obj'); bt.querySelector('small').textContent=on?'pisado (sí)':'suelto (no)'; }
    pu.innerHTML=aprImg(abre?'obj_puerta_abierta':'obj_puerta_cerrada',abre?'🚪':'🔒','apr-obj grande')+`<b>${abre?'¡abierta!':'cerrada'}</b>`; pu.classList.toggle('abre',abre);
    const filas=[[false,false],[false,true],[true,false],[true,true]];
    tb.innerHTML=filas.map(([a,b])=>`<tr class="${a===st.a&&b===st.b?'aqui':''}"><td>${a?'sí':'no'}</td><td>${b?'sí':'no'}</td><td>${R.f(a,b)?'🚪 se abre':'🔒 cerrada'}</td></tr>`).join('');
    const nAbre=filas.filter(([a,b])=>R.f(a,b)).length;
    aprMsg(res,{y:'Con <b>y</b> solo se abre en <b>1</b> de las 4 filas: hay que pisar los dos.',o:`Con <b>o</b> se abre en <b>${nAbre}</b> de 4 filas: basta con uno.`,noA:'Con <b>no</b> se abre cuando A está <b>suelto</b>: da la vuelta a la respuesta. (B no importa.)',ynoB:'Se abre solo con A pisado <b>y</b> B suelto.'}[st.r]);
  };
  el.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{ st[b.dataset.b]=!st[b.dataset.b]; pinta(); });
  el.querySelector('#aprReg').onchange=e=>{ st.r=e.target.value; pinta(); };
  pinta();
}
// 6 · Desierto: repetir N veces contra repetir hasta que
function simDesierto(el){
  let alto=4;
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila">al presionar ↑ → <select id="aprBuc"><option value="n">repetir 4 veces: subir 1 piso</option><option value="h">repetir hasta que ⟨no ¿toco pared?⟩: subir 1 piso</option></select></div></div>
    <div class="apr-esc apr-des"><div class="apr-pared"></div><span class="apr-ac">${aprRob('trepar')}</span><span class="apr-cont"></span><span class="apr-sensor2">¿toco pared? <b>—</b></span></div>
    <div class="apr-teclas"><button class="rm-b" id="aprRun">▶ Trepar</button><button class="ghost" id="aprOtra">🧱 Otra pared</button></div><div class="apr-res"></div>`;
  const pared=el.querySelector('.apr-pared'), ac=el.querySelector('.apr-ac'), rob=ac.querySelector('.apr-rob'), cont=el.querySelector('.apr-cont'), sen=el.querySelector('.apr-sensor2 b'), res=el.querySelector('.apr-res');
  const pinta=()=>{ pared.style.setProperty('--h',alto); pared.innerHTML=Array.from({length:alto},(_,i)=>`<i>${alto-i}</i>`).join(''); ac.style.setProperty('--y',0); aprPose(rob,'idle'); cont.textContent=''; sen.textContent='—'; };
  pinta();
  el.querySelector('#aprOtra').onclick=()=>{ aprPara(); let h; do{ h=2+Math.floor(Math.random()*6); }while(h===alto); alto=h; pinta(); aprMsg(res,`Ahora la pared mide <b>${alto}</b> pisos.`); };
  el.querySelector('#aprRun').onclick=()=>{
    aprPara(); pinta(); aprMsg(res,''); const hasta=el.querySelector('#aprBuc').value==='h'; let y=0, k=0;
    const paso=()=>{
      const toca=y<alto; sen.textContent=toca?'SÍ':'NO';
      if(hasta?!toca:k>=4){ fin(); return; }
      k++; y++; ac.style.setProperty('--y',y); aprPose(rob,'trepar'); cont.textContent=`vuelta ${k}`; aprTras(paso,450);
    };
    const fin=()=>{
      if(y===alto){ aprPose(rob,'victoria'); aprMsg(res,`✓ Llegó arriba en ${k} vueltas.${hasta?' «Repetir hasta que» sirve para <b>cualquier</b> pared: prueba con «Otra pared».':' Esta vez el 4 coincidió con la pared… ¡prueba «Otra pared»!'}`,true); }
      else if(y<alto){ aprPose(rob,'cuerda'); aprMsg(res,`✗ Subió 4 pisos, pero la pared mide ${alto}: se quedó colgado. Un número fijo no sirve para todas.`,false); }
      else { aprMsg(res,`✗ Subió ${y} pisos y la pared mide ${alto}: subió de más y perdió tiempo.`,false); }
    };
    paso();
  };
}
// 7 · Neón: variables gemas y energía
function simNeon(el){
  const st={gemas:0,energia:10};
  el.innerHTML=`<div class="apr-neon">
      <div class="apr-vars"><div class="apr-var"><small>variable</small><b>gemas</b><span id="aprVg">0</span></div><div class="apr-var"><small>variable</small><b>energía</b><span id="aprVe">10</span></div></div>
      <div class="apr-gemas">${Array.from({length:7},(_,i)=>`<button class="apr-gema" data-g="${i}" aria-label="gema ${i+1}">${aprImg('obj_gema','💎','apr-obj')}</button>`).join('')}</div>
      <div class="apr-puerta">${aprImg('obj_puerta_codigo_cerrada','🔒','apr-obj grande')}<b>⟨gemas &gt; 4⟩</b></div>
    </div>
    <div class="apr-teclas"><button class="rm-b" id="aprOrbe">⚡ Lanzar orbe (cambiar energía en −3)</button><button class="ghost" id="aprCero">fijar gemas a 0 y energía a 10</button></div>
    <div class="apr-log" aria-live="polite"></div><div class="apr-res"></div>`;
  const log=el.querySelector('.apr-log'), res=el.querySelector('.apr-res'), pu=el.querySelector('.apr-puerta');
  const anota=t=>{ const p=document.createElement('div'); p.innerHTML=t; log.prepend(p); while(log.children.length>5) log.lastChild.remove(); };
  const pinta=()=>{ el.querySelector('#aprVg').textContent=st.gemas; el.querySelector('#aprVe').textContent=st.energia; const ab=st.gemas>4;
    pu.innerHTML=aprImg(ab?'obj_puerta_codigo_abierta':'obj_puerta_codigo_cerrada',ab?'🚪':'🔒','apr-obj grande')+`<b>⟨gemas &gt; 4⟩ = ${ab?'SÍ':'NO'}</b>`; pu.classList.toggle('abre',ab); };
  el.querySelectorAll('.apr-gema').forEach(g=>g.onclick=()=>{ if(g.classList.contains('cogida')) return; g.classList.add('cogida'); st.gemas++; anota(`cambiar <b>gemas</b> en 1 → ahora vale <b>${st.gemas}</b>`); pinta();
    if(st.gemas===5) aprMsg(res,'✓ ¡5 gemas! Ahora ⟨gemas &gt; 4⟩ es SÍ y la puerta se abre.',true); else if(st.gemas===4) aprMsg(res,'Tienes 4: todavía ⟨4 &gt; 4⟩ es NO. ¡Una más!'); });
  el.querySelector('#aprOrbe').onclick=()=>{ if(st.energia<3){ aprMsg(res,`✗ ⟨energía &gt; 2⟩ es NO (energía = ${st.energia}): no alcanza para otro orbe.`,false); return; } st.energia-=3; anota(`cambiar <b>energía</b> en −3 → ahora vale <b>${st.energia}</b>`); pinta(); };
  el.querySelector('#aprCero').onclick=()=>{ st.gemas=0; st.energia=10; el.querySelectorAll('.apr-gema').forEach(g=>g.classList.remove('cogida')); anota('fijar <b>gemas</b> a 0 · fijar <b>energía</b> a 10'); aprMsg(res,''); pinta(); };
  pinta();
}
// 8 · Cielo: un bloque propio con parámetro
function simCielo(el){
  let meta=3;
  el.innerHTML=`<div class="apr-prog"><div class="apr-fila"><b>definir súper salto con valor</b> → repetir (valor) veces: saltar</div>
      <div class="apr-fila">al presionar ↑ → <b>súper salto con</b> <input type="number" min="1" max="6" value="1" id="aprVal"></div></div>
    <div class="apr-esc apr-cielo">${Array.from({length:6},(_,i)=>`<span class="apr-nube" style="--y:${i+1}">${aprImg('mec_nube','☁️','apr-obj')}</span>`).join('')}<span class="apr-meta"></span><span class="apr-ac" style="--y:0">${aprRob('idle')}</span><span class="apr-cont"></span></div>
    <div class="apr-teclas"><button class="rm-b" id="aprRun">▶ Usar súper salto</button><button class="ghost" id="aprOtra">⭐ Otra altura</button></div>
    <div class="apr-exp"></div><div class="apr-res"></div>`;
  const ac=el.querySelector('.apr-ac'), rob=ac.querySelector('.apr-rob'), mt=el.querySelector('.apr-meta'), cont=el.querySelector('.apr-cont'), exp=el.querySelector('.apr-exp'), res=el.querySelector('.apr-res');
  const ponMeta=()=>{ mt.style.setProperty('--y',meta); mt.innerHTML=aprImg('obj_estrella','⭐','apr-obj'); };
  ponMeta();
  el.querySelector('#aprOtra').onclick=()=>{ aprPara(); let m; do{ m=1+Math.floor(Math.random()*6); }while(m===meta); meta=m; ponMeta(); ac.style.setProperty('--y',0); aprPose(rob,'idle'); exp.innerHTML=''; aprMsg(res,''); };
  el.querySelector('#aprRun').onclick=()=>{
    aprPara(); const v=Math.max(1,Math.min(6,parseInt(el.querySelector('#aprVal').value)||1)); let y=0; ac.style.setProperty('--y',0); aprMsg(res,'');
    exp.innerHTML=`Tu bloque hace: valor = <b>${v}</b> → ${Array(v).fill('saltar').join(' · ')}`;
    const pasos=[]; for(let k=1;k<=v;k++) pasos.push(()=>{ y=k; ac.style.setProperty('--y',y); aprPose(rob,'saltar'); cont.textContent=`salto ${k} de ${v}`; });
    aprCorre(pasos,500,()=>{ aprPose(rob,y===meta?'victoria':'idle');
      if(y===meta) aprMsg(res,`✓ ¡Llegó a la ⭐! El mismo bloque sirve para cualquier altura: solo cambias el <b>valor</b>.`,true);
      else aprMsg(res,`La ⭐ está en la nube ${meta} y subiste ${y}. Cambia el valor (el parámetro), no el bloque.`,false); });
  };
}

/* =========================================================
   EJERCICIOS (en pantalla se corrigen solos)
   ========================================================= */
function aprMezcla(a,semilla){ const r=a.map((v,i)=>({v,i,k:Math.sin((i+1)*(semilla+7)*12.9898)*43758.5453%1})); r.sort((x,y)=>x.k-y.k); return r; }
function aprEjercicio(ej,n,lec){
  const box=document.createElement('div'); box.className='apr-ej';
  box.innerHTML=`<p class="apr-q"><b>${n}.</b> ${ej.q}</p><div class="apr-cuerpo"></div><div class="apr-res"></div>`;
  const cu=box.querySelector('.apr-cuerpo'), res=box.querySelector('.apr-res'), clave=lec.id+':'+n;
  const bien=()=>{ aprMsg(res,'✓ ¡Correcto! '+(ej.porque||''),true); const D=aprDatos(), pri=!(clave in D.t); if(pri) D.t[clave]=1; D.ok[clave]=1; aprGuardar(); aprMarca(); if(pri) aprMsg(res,'✓ ¡Correcto a la primera! Suma a la nota. '+(ej.porque||''),true); };
  const malo=(t,valida)=>{ if(!valida){ const D=aprDatos(); if(!(clave in D.t)){ D.t[clave]=0; aprGuardar(); aprMarca(); } } aprMsg(res,'✗ '+(t||'Todavía no. Vuelve a leer «Entiende» y prueba otra vez.')+(!valida&&aprDatos().t[clave]===0&&!aprDatos().ok[clave]?' <small>(Ya no suma a la nota, pero resuélvelo para aprender.)</small>':''),false); };
  if(ej.t==='opc'){
    aprMezcla(ej.ops,n).forEach(({v,i})=>{ const b=document.createElement('button'); b.className='apr-op'; b.innerHTML=v; b.onclick=()=>{ cu.querySelectorAll('.apr-op').forEach(x=>x.classList.remove('elegida')); b.classList.add('elegida'); i===ej.ok?bien():malo(); }; cu.appendChild(b); });
  } else if(ej.t==='num'){
    cu.innerHTML='<input type="number" class="apr-num" aria-label="tu respuesta"> <button class="rm-b">Revisar</button>';
    const inp=cu.querySelector('input'), go=()=>{ const v=parseFloat(String(inp.value).replace(',','.')); if(isNaN(v)) return malo('Escribe un número.',true); v===ej.ok?bien():malo(); };
    cu.querySelector('button').onclick=go; inp.onkeydown=e=>{ if(e.key==='Enter') go(); };
  } else if(ej.t==='tabla'){
    const sel=ej.filas.map(()=>-1);
    cu.innerHTML=`<table class="apr-tv"><thead><tr>${ej.cols.map(c=>`<th>${c}</th>`).join('')}<th>Resultado</th></tr></thead><tbody>${ej.filas.map((f,r)=>`<tr>${f.map(v=>`<td>${v}</td>`).join('')}<td>${ej.salidas.map((s,k)=>`<button class="apr-op mini" data-r="${r}" data-k="${k}">${s}</button>`).join(' ')}</td></tr>`).join('')}</tbody></table><button class="rm-b">Revisar</button>`;
    cu.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{ const r=+b.dataset.r; sel[r]=+b.dataset.k; cu.querySelectorAll(`[data-r="${r}"]`).forEach(x=>x.classList.toggle('elegida',x===b)); });
    cu.querySelector('.rm-b').onclick=()=>{ if(sel.includes(-1)) return malo('Elige un resultado en cada fila.',true); const mal=sel.map((v,i)=>v!==ej.ok[i]?i+1:0).filter(Boolean); mal.length?malo(`Revisa la fila ${mal.join(' y ')}.`):bien(); };
  } else if(ej.t==='orden'){
    const elegidos=[];
    cu.innerHTML='<div class="apr-orden"></div><ol class="apr-ord-res"></ol><button class="ghost">↺ Borrar</button>';
    const caja=cu.querySelector('.apr-orden'), ol=cu.querySelector('ol');
    aprMezcla(ej.pasos,n+3).forEach(({v,i})=>{ const b=document.createElement('button'); b.className='apr-op'; b.textContent=v; b.onclick=()=>{ if(b.disabled) return; b.disabled=true; elegidos.push(i); const li=document.createElement('li'); li.textContent=v; ol.appendChild(li);
      if(elegidos.length===ej.pasos.length) elegidos.every((v2,k)=>v2===k)?bien():malo('El orden no es correcto. Borra y prueba otra vez.'); }; caja.appendChild(b); });
    cu.querySelector('.ghost').onclick=()=>{ elegidos.length=0; ol.innerHTML=''; caja.querySelectorAll('button').forEach(b=>b.disabled=false); aprMsg(res,''); };
  }
  { const D=aprDatos(); if(D.ok[clave]) aprMsg(res,'✓ Ya lo resolviste'+(D.t[clave]===1?' a la primera (suma a la nota).':' (no fue a la primera: no suma a la nota).'),true); else if(D.t[clave]===0) aprMsg(res,'Ya respondiste mal la primera vez: no suma a la nota, pero resuélvelo para aprender.',false); }
  return box;
}

/* =========================================================
   PANTALLA
   ========================================================= */
const APR_PAGS=[['entiende','📖 Entiende'],['prueba','🕹️ Pruébalo'],['ejercicios','🧩 Ejercicios'],['test','📝 Test'],['juego','🎮 Al juego']];
function aprIrA(k){ const i=APR_PAGS.findIndex(p=>p[0]===k); if(i>=0){ APR.pag=i; renderAprende(); } }
function abrirAprende(id){
  aprCargar();
  const j=aprJuegoDe(id);
  if(j!==APR.juego) APR.lec=null; APR.juego=j; const L=aprLecs();
  APR.lec=L.find(l=>l.id===id)||(L.includes(APR.lec)?APR.lec:L[0]); APR.pag=0;
  const t=$('aprImprimirTodas'); if(t) t.textContent=`🖨️ Las ${L.length} fichas`;
  const bk=$('aprBack'); if(bk) bk.textContent=j==='robo'?'← Inicio':'← Misiones';
  renderAprende(); show('aprende');
}
function aprMarca(){
  document.querySelectorAll('#aprLista [data-lec]').forEach(b=>{ const l=aprLecs().find(x=>x.id===b.dataset.lec), n=aprNota(l);
    b.querySelector('small').textContent=n.empezada?`Nota ${aprNotaTxt(n.nota)} / 10${n.completa?' ✓':''}`:'sin empezar'; b.classList.toggle('lista',n.completa); });
  const nb=$('aprNota'); if(nb&&APR.lec){ const n=aprNota(APR.lec); nb.innerHTML=`<small>Nota del grupo</small><div>${n.empezada?`<b>${aprNotaTxt(n.nota)}</b>`:'<b class="vacia">sin nota</b>'}<span> / 10</span></div><em>📝 test ${n.bien}/${n.nt} · 🧩 bloques ${n.prog}/${n.np}</em>`; }
}
function renderAprende(){
  aprPara();
  const lista=$('aprLista'), lec=APR.lec;
  lista.innerHTML=aprLecs().map((l,i)=>`<button class="apr-lec${l===lec?' activa':''}" data-lec="${l.id}" type="button">${aprIcono(l)}<span><b>${i+1}. ${aprCorto(l)}</b>${l.titulo}<small></small></span></button>`).join('');
  lista.querySelectorAll('[data-lec]').forEach(b=>b.onclick=()=>{ APR.lec=aprLecs().find(l=>l.id===b.dataset.lec); APR.pag=0; renderAprende(); });
  $('aprCab').innerHTML=`<div class="apr-cab-t"><small>${aprCabTxt(lec)}</small><h2>${lec.titulo}</h2><p>«${lec.pregunta}»</p></div><div class="apr-nota" id="aprNota"></div>`;
  aprMarca();
  $('aprPags').innerHTML=APR_PAGS.map(([k,t],i)=>`<button class="apr-pag${i===APR.pag?' activa':''}" data-p="${i}" type="button" role="tab" aria-selected="${i===APR.pag}">${t}</button>`).join('');
  $('aprPags').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ APR.pag=+b.dataset.p; renderAprende(); });
  const cu=$('aprCuerpo'); cu.innerHTML=''; cu.scrollTop=0;
  const pag=APR_PAGS[APR.pag][0];
  if(pag==='entiende'){
    if(lec.antes){ const a=document.createElement('div'); a.className='apr-enlace apr-antes'; a.innerHTML=aprAntesH(lec); cu.appendChild(a); }
    for(const c of lec.entiende){ const d=document.createElement('div'); d.className='apr-tarjeta'; d.innerHTML=aprTarjetaH(c); if(c.blq){ const l=document.createElement('div'); l.className='apr-asi'; l.textContent='🧩 Así se programa:'; d.appendChild(l); d.appendChild(aprBlq(c.blq)); } cu.appendChild(d); }
    cu.appendChild(aprSigue('Ahora pruébalo →',1));
  } else if(pag==='prueba'){
    const d=document.createElement('div'); d.className='apr-sim'; d.innerHTML=`<h3>${lec.sim.titulo}</h3><p class="apr-ayuda">${lec.sim.ayuda}</p><div class="apr-sim-c"></div>`; cu.appendChild(d);
    lec.sim.crear(d.querySelector('.apr-sim-c')); cu.appendChild(aprSigue('Ir a los ejercicios con bloques →',2));
  } else if(pag==='ejercicios'){
    const L=typeof apEjerciciosDe==='function'?apEjerciciosDe(lec.id):[];
    const d=document.createElement('div'); d.className='apr-taller-lista';
    d.innerHTML=`<p class="apr-ayuda">Programa con <b>bloques</b>, como en el juego. Pulsa ▶ y mira si tu robot lo logra. Cada ejercicio ganado suma a la nota.</p>`;
    L.forEach((lv,i)=>{ const ok=!!store.done[lv.id], b=document.createElement('button'); b.type='button'; b.className='apr-tej'+(ok?' hecho':'');
      b.innerHTML=`<span class="apr-tej-n">${i+1}</span><span class="apr-tej-t"><span class="apr-dif d${lv.ejercicio||i+1}">${lv.dif||''}</span><b>${lv.title}</b><span>${lv.goal}</span><span class="apr-chips">${lv.chips.map(c=>`<i>${c}</i>`).join('')}</span></span><span class="apr-tej-ir">${ok?'✓ Logrado<br><small>Volver a hacerlo</small>':'▶ Programar'}</span>`;
      b.onclick=()=>(lec.juego?bxAbrir:apAbrir)(lv.id); d.appendChild(b); });
    cu.appendChild(d); cu.appendChild(aprSigue('Ir al test →',3));
  } else if(pag==='test'){
    const t=document.createElement('p'); t.className='apr-ayuda apr-aviso'; t.innerHTML='📝 Para la nota cuenta <b>tu primera respuesta</b> de cada pregunta. Piénsala bien antes de elegir.'; cu.appendChild(t);
    lec.ejercicios.forEach((ej,i)=>cu.appendChild(aprEjercicio(ej,i+1,lec)));
    cu.appendChild(aprSigue('Practícalo en el juego →',4));
  } else {
    const J=lec.juego||'robo', L=aprNiveles(lec), d=document.createElement('div'); d.className='apr-juego'; const antes=GAME; GAME=J;
    d.innerHTML=`<p>Ya entiendes <b>${lec.titulo.toLowerCase()}</b>. Estos niveles lo piden:</p>`;
    for(const id of lec.practica){ const i=L.findIndex(l=>l.id===id); if(i<0) continue; const lv=L[i], ab=isUnlocked(i);
      const b=document.createElement('button'); b.type='button'; b.className='apr-nivel'+(ab?'':' cerrado')+(store.done[id]?' hecho':'');
      b.innerHTML=`<b>${etiquetaNivel(lv)||'Nivel'}</b> ${lv.title}<small>${store.done[id]?'✓ ganado':ab?'▶ Jugar':'🔒 todavía con candado'}</small>`;
      b.onclick=()=>{ GAME=J; if(!isUnlocked(i)){ toast('🔒 Gana las misiones anteriores para abrir este nivel'); return; } aprPara(); if(J==='robo') abrirNivel(lv,i); else openLevel(lv,i); };
      d.appendChild(b); }
    GAME=antes;
    cu.appendChild(d);
    if(lec.luego){ const a=document.createElement('div'); a.className='apr-enlace apr-luego'; a.innerHTML=aprLuegoH(lec); cu.appendChild(a); }
  }
}
function aprSigue(t,p){ const b=document.createElement('button'); b.className='big apr-sigue'; b.type='button'; b.textContent=t; b.onclick=()=>{ APR.pag=p; renderAprende(); }; return b; }

/* =========================================================
   FICHA PARA IMPRIMIR (misma lección, sin respuestas)
   ========================================================= */
function aprFichaSim(lec){
  // dibujo quieto de lo que se prueba en la app
  const f={
    pradera:`<div class="apr-esc apr-pista" style="--n:10">${'<i></i>'.repeat(10)}<span class="apr-meta" style="--x:9">${aprImg('obj_estrella','⭐')}</span><span class="apr-ac" style="--x:2">${aprRob('idle')}</span></div><p>Escribe qué bloque pondrías debajo de cada tecla para llegar a la ⭐ y saludar:</p><p class="apr-lineas">→ ________________________ &nbsp; ↑ ________________________ &nbsp; espacio ________________________</p>`,
    cueva:`<p>Puente de cristal: se cruza en <b>3 segundos</b> y solo se ve con la linterna encendida.</p><div class="apr-esc apr-pista apr-cueva luz" style="--n:10">${'<i></i>'.repeat(10)}<span class="apr-puente"></span><span class="apr-ac" style="--x:0">${aprRob('linterna')}</span></div>`,
    hielo:`<div class="apr-esc apr-pista apr-hielo" style="--n:10">${'<i></i>'.repeat(10)}<span class="apr-meta" style="--x:6">${aprImg('obj_meta','🚩')}</span><span class="apr-ac" style="--x:0">${aprRob('idle')}</span></div><p>repetir ( ____ ) veces: mover 1 paso → para llegar justo a la bandera.</p>`,
    fabrica:`<div class="apr-esc apr-pista apr-fab" style="--n:10">${Array.from({length:10},(_,i)=>`<i class="${i===3||i===7?'lava':''}"></i>`).join('')}<span class="apr-meta" style="--x:9">${aprImg('obj_meta','🚩')}</span><span class="apr-ac" style="--x:0">${aprRob('idle')}</span></div><p>Marca con 🛡️ las casillas donde el robot debe usar el escudo:</p><p class="apr-lineas">1 ☐ &nbsp; 2 ☐ &nbsp; 3 ☐ &nbsp; 4 ☐ &nbsp; 5 ☐ &nbsp; 6 ☐ &nbsp; 7 ☐ &nbsp; 8 ☐ &nbsp; 9 ☐</p>`,
    npc:`<div class="apr-taller"><div class="apr-boton rojo">${aprImg('obj_boton_rojo_arriba','🔴','apr-obj')}<b>A</b></div><div class="apr-boton azul">${aprImg('obj_boton_azul_arriba','🔵','apr-obj')}<b>B</b></div><div class="apr-puerta">${aprImg('obj_puerta_cerrada','🔒','apr-obj grande')}</div></div><p>Dibuja una puerta que se abra solo si pisas los dos botones (y otra que se abra con cualquiera de los dos).</p>`,
    desierto:`<p>Tres paredes: de 3, de 5 y de 7 pisos. ¿Qué bucle sirve para las tres? __________________________________</p>`,
    neon:`<div class="apr-vars"><div class="apr-var"><small>variable</small><b>gemas</b><span>0</span></div><div class="apr-var"><small>variable</small><b>energía</b><span>10</span></div></div><p>Sigue el valor: recoges 3 gemas, lanzas 1 orbe (−3 de energía) y recoges 2 gemas más. gemas = ____ · energía = ____</p>`,
    cielo:`<p>La ⭐ está en la nube 4. ¿Qué valor le das a «súper salto con ( )»? ____ · ¿Y si está en la nube 2? ____</p>`
  }[lec.id]||'';
  return `<div class="apr-sim">${f||lec.fichaSim||''}<p class="apr-nota">💻 En la app: «📘 Aprende» → ${aprCorto(lec)} → «🕹️ Pruébalo».</p></div>`;
}
function aprFichaEj(ej,n){
  let c='';
  if(ej.t==='opc') c='<ul class="apr-opc">'+aprMezcla(ej.ops,n).map(({v})=>`<li>☐ ${v}</li>`).join('')+'</ul>';
  if(ej.t==='num') c='<p class="apr-lineas">Respuesta: __________</p>';
  if(ej.t==='tabla') c=`<table class="apr-tv"><thead><tr>${ej.cols.map(x=>`<th>${x}</th>`).join('')}<th>${ej.salidas.join(' / ')}</th></tr></thead><tbody>${ej.filas.map(f=>`<tr>${f.map(v=>`<td>${v}</td>`).join('')}<td class="vacia"></td></tr>`).join('')}</tbody></table>`;
  if(ej.t==='orden') c='<ul class="apr-opc">'+aprMezcla(ej.pasos,n+3).map(({v})=>`<li>( &nbsp; ) ${v}</li>`).join('')+'</ul>';
  return `<div class="apr-ej"><p class="apr-q"><b>${n}.</b> ${ej.q}</p>${c}</div>`;
}
function aprFicha(lec){
  const L=aprNiveles(lec), juego=APR_JUEGOS[lec.juego||'robo'].nombre;
  const niveles=lec.practica.map(id=>L.find(l=>l.id===id)).filter(Boolean).map(lv=>`<li><b>${etiquetaNivel(lv)||'Nivel'}</b> · ${lv.title}</li>`).join('');
  return `<article class="apr-ficha">
    <header><div>${aprIcono(lec)}</div><div><small>${juego} · ${aprCabTxt(lec)}</small><h1>${lec.titulo}</h1><p>«${lec.pregunta}»</p></div>
      <div class="apr-nombre">Nombre: ______________________<br>Curso: ________ Fecha: ________</div></header>
    <h2>📖 Entiende</h2>${lec.antes?`<div class="apr-enlace apr-antes">${aprAntesH(lec)}</div>`:''}${lec.entiende.map(c=>`<div class="apr-tarjeta">${aprTarjetaH(c)}${c.blq?'<div class="apr-asi">🧩 Así se programa:</div>'+aprBlqH(c.blq):''}</div>`).join('')}${lec.luego?`<div class="apr-enlace apr-luego">${aprLuegoH(lec)}</div>`:''}
    <h2>🕹️ Pruébalo</h2>${aprFichaSim(lec)}
    <h2>🧩 Ejercicios con bloques (en la app)</h2><ol>${(typeof apEjerciciosDe==='function'?apEjerciciosDe(lec.id):[]).map(lv=>`<li>${lv.dif||''} · <b>${lv.title}:</b> ${lv.goal}</li>`).join('')}</ol>
    <h2>📝 Test</h2>${lec.ejercicios.map((e,i)=>aprFichaEj(e,i+1)).join('')}
    <h2>🎮 Al juego</h2><p>Practica lo que aprendiste en estos niveles de ${juego}:</p><ul>${niveles}</ul>
  </article>`;
}
function aprImprimir(lecs){
  const p=$('aprPrint'); p.innerHTML=lecs.map(aprFicha).join('');
  document.body.classList.add('apr-imprime');
  const fin=()=>{ document.body.classList.remove('apr-imprime'); window.removeEventListener('afterprint',fin); };
  window.addEventListener('afterprint',fin);
  setTimeout(()=>{ try{ window.print(); }catch(e){} setTimeout(fin,500); },150);
}
// para tools/fichas.py (el PDF): deja todas las fichas listas en la página
function aprFichasTodas(j){ aprCargar(); const L=aprLecs(j||'robo'); $('aprPrint').innerHTML=L.map(aprFicha).join(''); document.body.classList.add('apr-imprime'); return L.length; }

/* --- botones --- */
(function(){
  const b=$('rmAprende'); if(b) b.onclick=()=>abrirAprende();
  const m=$('btnAprende'); if(m) m.onclick=()=>abrirAprende(GAME!=='robo'&&APR_JUEGOS[GAME]?GAME:(MAPA&&MAPA.mundo));
  $('aprBack').onclick=()=>{ aprPara(); aprProyector(false); if(APR.juego!=='robo'){ GAME=APR.juego; renderMap(); show('map'); return; } show('home'); if(typeof renderBienvenida==='function') renderBienvenida(); };
  $('aprImprimir').onclick=()=>aprImprimir([APR.lec]);
  $('aprImprimirTodas').onclick=()=>aprImprimir(aprLecs());
  const pr=$('aprProyectar'); if(pr) pr.onclick=()=>aprProyector(!document.body.classList.contains('apr-proy'));
  window.addEventListener('keydown',e=>{ if(e.key==='Escape'&&document.body.classList.contains('apr-proy')) return aprProyector(false); if(!APR.tecla) return; const s=document.getElementById('aprende'); if(!s||!s.classList.contains('active')) return; const t=e.target&&e.target.tagName; if(t==='INPUT'||t==='SELECT'||t==='TEXTAREA') return; APR.tecla(e); },true);
})();

// modo proyector: para explicar en clase (letra grande, sin la lista de lecciones; Esc para salir)
function aprProyector(si){
  const antes=document.body.classList.contains('apr-proy'); document.body.classList.toggle('apr-proy',!!si);
  const b=$('aprProyectar'); if(b){ b.textContent=si?'✕ Salir del proyector':'📽️ Proyectar'; b.setAttribute('aria-pressed',si?'true':'false'); }
  if(si){ try{ document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{}); }catch(e){} }
  else if(antes){ try{ document.fullscreenElement&&document.exitFullscreen(); }catch(e){} }
}
