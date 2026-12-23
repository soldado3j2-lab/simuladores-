"use strict";
// Aprende de cada provincia: ideas, un simulador y tres preguntas. Los bloques de ejemplo nunca son la solución de un nivel.
let AP=null;
const bloques=(...l)=>`<div class="mini">${l.map(([k,t])=>`<div class="bl" style="--k:var(--${k})"><div class="hd">${t}</div></div>`).join('')}</div>`;
const repe=(n,...l)=>`<div class="mini"><div class="bl box" style="--k:var(--ctl)"><div class="hd">repetir <b>${n}</b> veces</div><div class="in"><div class="list">${l.map(([k,t])=>`<div class="bl" style="--k:var(--${k})"><div class="hd">${t}</div></div>`).join('')}</div></div><div class="ft"></div></div></div>`;
// Pichincha: pulseras de mullos. [veces, adentro, afuera]
const COLM={R:['rojo','#cf2440'],A:['azul','#2563b8'],M:['amarillo','#f7b928']},PULSERAS=[[5,'RA',''],[3,'MMA','R'],[4,'ARRM','AA']],tejer=(n,d,f)=>[...Array(n).fill([...d]).flat(),...f];
const mullos=(l,x=-1)=>[...l].map((c,i)=>`<i class="${c==='M'?'am':''}${i===x?' x':''}" style="--q:${COLM[c][1]}" title="${COLM[c][0]}">${c}</i>`).join(''),MULL=z=>Object.keys(COLM).map(c=>`<button data-z="${z+c}">+ ${COLM[c][0]}</button>`).join('')+`<button data-z="${z}-">Quitar</button>`;
function probarPulsera(){const n=Math.max(1,Math.min(12,Math.round(+$('apv').value)||1)),y=tejer(n,AP.d,AP.f),m=tejer(...PULSERAS[AP.u]);$('apv').value=n;let x=m.findIndex((c,i)=>c!==y[i]);if(x<0&&y.length>m.length)x=m.length;$('pyo').innerHTML=mullos(y,x);
 $('apr1').textContent=!y.length?'Todavía no hay mullos. Pon algunos adentro.':x<0?'¡Igualita!':x>=y.length?`Va bien, pero faltan mullos: tienes ${y.length} de ${m.length}.`:x>=m.length?`Sobran mullos: tienes ${y.length} y el modelo, ${m.length}.`:`El mullo ${x+1} es ${COLM[y[x]][0]} y en el modelo es ${COLM[m[x]][0]}.`;
 if(x<0&&y.length)AP.hechas[AP.u]=1;const h=AP.hechas.filter(Boolean).length;$('aprt').textContent=`Pulseras listas: ${h} de ${PULSERAS.length}`}
const LECCION={
carchi:{t:'Teclas, orden y números',ir:'c1',
 cuerpo:()=>`<article><h2>Evento</h2><p>Un robot no hace nada hasta que algo pasa. Eso que pasa es un <b>evento</b>: aquí, que alguien apriete una tecla.</p><p><b>En la vida:</b> tocas el timbre y suena. Si nadie lo toca, no suena.</p><div class="dos">${bloques(['ev','al presionar <b>Q</b>'],['mov','mover <b>derecha 2</b>'])}<p>El bloque verde es el evento. Lo que va pegado debajo es lo que hace el robot.</p></div></article>
 <article><h2>Secuencia</h2><p>Debajo de un evento caben varios bloques. El robot los hace <b>de arriba abajo</b>, uno tras otro.</p><p><b>En la vida:</b> primero las medias y después los zapatos. Con las mismas acciones en otro orden, sale mal.</p><div class="dos">${bloques(['ev','al presionar <b>Q</b>'],['mov','saltar fuerza <b>2</b>'],['acc','recoger pieza'])}<p>Una sola tecla puede hacer <b>más de una cosa</b>.</p></div></article>
 <article><h2>Número</h2><p>El número dice <b>cuánto</b>. En «saltar» es la fuerza: con más fuerza, más alto.</p><p><b>En la vida:</b> el volumen del parlante. La acción es la misma y el número cambia el resultado.</p></article>
 <article><h2>Pruébalo</h2><p>Busca la fuerza <b>más pequeña</b> que sube a cada lugar. Uno de los tres no se puede: descubre cuál.</p>
 <div class="op">${ESCALON.map((e,i)=>`<button data-e="${i}">${e.n}</button>`).join('')}</div>
 <svg id="aps" viewBox="0 0 640 250" role="img" aria-label="Kipu salta hacia un escalón"><rect width="640" height="250" rx="14" fill="#dcedf7"/><rect y="214" width="640" height="36" fill="#79b838"/><g id="apm"></g><g id="apk"><path d="M-26 0h52l-9-34h-34z" fill="#cf2440"/><path d="M-22 -12h44l-2-7h-40z" fill="#f7b928"/><rect x="-24" y="-68" width="48" height="36" rx="12" fill="#fff" stroke="#c9ced6" stroke-width="2"/><rect x="-18" y="-61" width="36" height="22" rx="8" fill="#1a2230"/><circle cx="-7" cy="-50" r="4" fill="#62f0ff"/><circle cx="7" cy="-50" r="4" fill="#62f0ff"/></g></svg>
 <div class="op"><label for="apf"><b>saltar fuerza</b></label><input id="apf" type="number" min="1" max="8" value="3"><button class="pri" id="apb">Saltar</button></div><p class="res" id="apr1" role="status"></p><p class="tabla" id="aprt"></p></article>`,
 inicio(){AP.e=0;AP.mejor=[];const pon=()=>{$('aprc').querySelectorAll('[data-e]').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.e===AP.e);b.onclick=()=>{AP.e=+b.dataset.e;$('apr1').textContent='';pon()}});const h=ESCALON[AP.e].h*92;$('apm').innerHTML=`<path d="M330 ${214-h}h310v${h}H330z" fill="#8a5a3a"/><path d="M330 ${214-h}h310v12H330z" fill="#86c440"/>`;$('apk').setAttribute('transform','translate(250 214)');AP.ani=0};pon();$('apb').onclick=saltarEscalon},
 preg:[
 {q:'Programaste «al presionar D → mover derecha 5». Nadie aprieta D. ¿Qué hace el robot?',o:['Se mueve a la derecha','Nada: espera el evento','Se mueve más lento'],b:1,r:'El programa de una tecla empieza solo cuando pasa su evento.'},
 {q:'Tu robot salta con fuerza 3 y no llega al escalón. ¿Qué cambias primero?',o:['La tecla','El número','El color del bloque'],b:1,r:'La tecla sí funciona, porque el robot saltó. Lo que falta es fuerza, y eso lo dice el número.'},
 {q:'Quieres que una sola tecla haga saltar y recoger. ¿Cómo lo armas?',o:['Los dos bloques debajo del mismo «al presionar»','No se puede: una tecla hace una cosa','Aprietas la tecla dos veces'],b:0,r:'Debajo de un evento caben varios bloques, y corren en orden.'}]},
imbabura:{t:'Esperar y mensajes',ir:'i1',
 cuerpo:()=>`<article><h2>Esperar</h2><p>Un programa va de arriba abajo, sin pausas. «Esperar» lo detiene unos segundos y después sigue.</p><p><b>En la vida:</b> la puerta del Trole se abre, espera a que suba la gente y se cierra.</p><div class="dos">${bloques(['ev','al presionar <b>Q</b>'],['acc','prender luz'],['ctl','esperar <b>2</b> s'],['acc','apagar luz'])}<p>Sirve cuando <b>sabes</b> cuánto va a tardar algo.</p></div></article>
 <article><h2>Mensajes</h2><p>Un robot envía una palabra. El otro la estaba esperando y empieza su programa.</p><p><b>En la vida:</b> no cuentas los segundos hasta que salga el pan. El panadero te llama cuando está listo.</p><div class="dos">${bloques(['ev','al presionar <b>Q</b>'],['acc','enviar <b>«ayuda»</b>'])}${bloques(['ev','al recibir <b>«ayuda»</b>'],['mov','mover <b>derecha 5</b>'])}</div><p style="margin-top:12px">Sirve cuando <b>no sabes</b> cuánto va a tardar el otro.</p></article>
 <article><h2>Pruébalo</h2><p>Sisa va a la polea y cada vez tarda distinto. Kipu debe subir a la balsa <b>después</b> de que ella llegue, sin perder más de un segundo.</p>
 <div class="op"><button data-m="es">Kipu espera</button><input id="apn" type="number" min="1" max="8" value="3" aria-label="Segundos que espera Kipu"><span>segundos</span><button data-m="ms">Kipu espera el mensaje</button><button class="pri" id="apb">Probar</button></div>
 <div class="tiras"><div class="tira"><span>Sisa</span><div id="ts"></div></div><div class="tira"><span>Kipu</span><div id="tk"></div></div></div><p class="res" id="apr1" role="status"></p><p class="tabla" id="aprt"></p></article>`,
 inicio(){const pm=()=>$('aprc').querySelectorAll('[data-m]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.m===AP.modo);b.onclick=()=>{AP.modo=b.dataset.m;AP.hist=[];pm();$('aprt').textContent=''}});pm();$('apb').onclick=()=>probarEspera()},
 preg:[
 {q:'Una tecla hace «abrir puente → cerrar puente», sin nada en medio. ¿Qué pasa?',o:['El puente queda abierto','Se abre y se cierra tan rápido que nadie cruza','El robot espera solo'],b:1,r:'Los bloques corren uno tras otro sin pausa. Si algo debe durar, hay que decirlo con «esperar».'},
 {q:'Kipu envía «listo» y Sisa tiene «al recibir «ya crucé»». ¿Qué hace Sisa?',o:['Nada','Lo mismo que Kipu','Cruza el puente'],b:0,r:'El mensaje tiene que ser exactamente el mismo en los dos programas.'},
 {q:'Tu compañero a veces tarda 2 segundos y a veces 6. ¿Qué conviene?',o:['Esperar 2','Esperar 6','Que te avise con un mensaje'],b:2,r:'Con 2 a veces te adelantas y con 6 a veces pierdes tiempo. El mensaje llega justo a tiempo.'}]},
pichincha:{t:'Repetir',ir:'p1',
 cuerpo:()=>`<article><h2>Repetir</h2><p>Cuando algo se hace muchas veces igual, no se escribe muchas veces. Se escribe <b>una</b> y se dice <b>cuántas</b>.</p><p><b>En la vida:</b> la entrenadora dice «veinte rebotes». No dice «rebota, rebota, rebota…».</p><div class="dos">${repe(20,['acc','rebotar la pelota'])}<p>El número va arriba. Lo que se repite va <b>adentro</b>.</p></div></article>
 <article><h2>Adentro o afuera</h2><p>Lo de adentro se hace en <b>cada</b> vuelta. Lo de abajo, ya afuera, se hace <b>una sola vez</b>, al final.</p><p><b>En la vida:</b> lavas 6 platos y después apagas la luz. No la apagas con cada plato.</p><div class="dos"><div>${repe(6,['acc','enjabonar'],['acc','enjuagar'])}${bloques(['acc','apagar la luz'])}</div><p>Adentro caben <b>varios</b> bloques: se repite el grupo completo, en orden.</p></div></article>
 <article><h2>Pruébalo: copia la pulsera</h2><p>Busca el pedacito que se repite. Luego mira si al final sobra algo.</p>
 <div class="op">${PULSERAS.map((_,i)=>`<button data-u="${i}">Pulsera ${i+1}</button>`).join('')}</div><div class="fil"><b>Modelo</b><div class="pul" id="pmo"></div></div>
 <div class="fil"><label for="apv"><b>Repetir</b></label><div class="op" style="margin:0"><input id="apv" type="number" min="1" max="12" value="2"><span>veces</span></div>
 <b>Adentro</b><div><div class="pul" id="pad"></div><div class="op">${MULL('d')}</div></div><b>Afuera</b><div><div class="pul" id="paf"></div><div class="op">${MULL('f')}</div></div></div>
 <div class="op"><button class="pri" id="apb">Tejer</button></div><div class="fil"><b>La tuya</b><div class="pul" id="pyo"></div></div><p class="res" id="apr1" role="status"></p><p class="tabla" id="aprt"></p></article>`,
 inicio(){AP.u=0;AP.d=[];AP.f=[];AP.hechas=[];const pon=()=>{$('aprc').querySelectorAll('[data-u]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.u===AP.u));$('pmo').innerHTML=mullos(tejer(...PULSERAS[AP.u]));$('pad').innerHTML=mullos(AP.d);$('paf').innerHTML=mullos(AP.f);$('pyo').innerHTML='';$('apr1').textContent=''};pon();
  $('aprc').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{AP.u=+b.dataset.u;AP.d=[];AP.f=[];pon()});
  $('aprc').querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const[l,c]=b.dataset.z,q=AP[l],m=l==='d'?4:2;if(c==='-')q.pop();else if(q.length<m)q.push(c);const lleno=c!=='-'&&q.length>=m;pon();if(lleno)$('apr1').textContent=`Aquí caben hasta ${m}.`});$('apb').onclick=probarPulsera},
 preg:[
 {q:'Programa: repetir 4 → (saltar, dar un paso). Debajo, afuera: recoger. ¿Cuántas veces recoge?',o:['4','1','8'],b:1,r:'«Recoger» está afuera: se hace una vez, cuando terminan las repeticiones.'},
 {q:'¿Cómo se acorta «paso, salto, paso, salto, paso, salto»?',o:['repetir 6 → (paso, salto)','repetir 3 → paso, y afuera salto','repetir 3 → (paso, salto)'],b:2,r:'El pedacito que se repite es «paso, salto» y aparece 3 veces.'},
 {q:'Barres 9 gradas y al terminar tocas el timbre una vez. ¿Dónde va «tocar el timbre»?',o:['Afuera, debajo de «repetir»','Adentro, al final','Adentro, al principio'],b:0,r:'Adentro sonaría 9 veces.'}]}};
function aprende(id){const Q=LECCION[id];AP={id,modo:'es',n:3,hist:[],resp:[]};$('apr').setAttribute('aria-label','Aprende: '+Q.t);
 $('aprc').innerHTML=`<header><button class="ic" id="apx" aria-label="Volver al mapa"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${Q.t}</h1></header>
 ${Q.cuerpo()}
 <article><h2>¿Lo tienes?</h2><div id="apq"></div></article><button class="pri" id="apj" style="min-height:52px;font-size:18px">Jugar en ${SITIO[id].nom}</button>`;
 $('apr').hidden=false;$('apr').scrollTop=0;$('apx').onclick=()=>{$('apr').hidden=true};$('apj').onclick=()=>{$('apr').hidden=true;abrir(NIVELES.find(l=>l.id===Q.ir))};
 Q.inicio();$('apx').focus();preguntas()}
// ---------- Carchi: fuerza del salto. Las alturas y el alcance son los del juego (0,16 por cada punto de fuerza)
const ESCALON=[{n:'Escalón bajo',h:.5},{n:'Escalón alto',h:1},{n:'Muro',h:2}];
const alcanza=(f,h)=>.16*f>h;
function saltarEscalon(){const f=Math.max(1,Math.min(8,Math.round(+$('apf').value)||1)),E=ESCALON[AP.e],ok=alcanza(f,E.h),k=$('apk'),t0=performance.now(),v=AP.ani=(AP.ani||0)+1+Math.random(),H=.16*f*92,h=E.h*92;$('apf').value=f;
 const pos=u=>{const y=4*H*u*(1-u);if(ok){// sube recto hasta pasar el borde y cae encima
   const x=250+150*Math.max(0,Math.min(1,(u-.25)/.6));return[x,u<.5?y:Math.max(y,h)]}return[250+Math.min(52,u*110),y]};
 const paso=t=>{if(AP.ani!==v||!k.isConnected)return;const u=calm?1:Math.min(1,(t-t0)/750),[x,y]=pos(u);k.setAttribute('transform',`translate(${x} ${214-(u===1&&ok?h:y)})`);if(u<1)requestAnimationFrame(paso)};requestAnimationFrame(paso);
 if(ok&&!(AP.mejor[AP.e]<=f))AP.mejor[AP.e]=f;AP.max=AP.max||{};if(!ok&&f===8)AP.max[AP.e]=1;const min=ok&&!alcanza(f-1,E.h);
 $('apr1').textContent=ok?(min?`¡Esa es! Con ${f-1} ya no alcanza.`:`Sube, pero sobra fuerza. ¿Y con menos?`):f===8?'Ni con la fuerza máxima. Aquí hace falta ayuda de tu pareja.':'No alcanza. Prueba con otro número.';
 $('aprt').textContent=ESCALON.map((e,i)=>`${e.n}: ${AP.mejor[i]?'fuerza '+AP.mejor[i]:AP.max[i]?'no se puede solo':'sin descubrir'}`).join(' · ')}
// ---------- Imbabura: esperar o recibir un mensaje
// t: segundos que tarda Sisa. Devuelve si Kipu salió bien
const juzga=(modo,n,t)=>{const k=modo==='ms'?t+.2:n;return{k,r:k<t?'antes':k-t>1?'tarde':'bien'}};
function probarEspera(t){const vistos=AP.hist.map(h=>h.t),libres=[2,3,4,5,6].filter(q=>!vistos.includes(q));t=t||(libres.length?libres:[2,3,4,5,6])[Math.random()*(libres.length||5)|0];
 const n=Math.max(1,Math.min(8,Math.round(+$('apn').value)||1));$('apn').value=n;if(n!==AP.n){AP.n=n;AP.hist=[]}const{k,r}=juzga(AP.modo,n,t),p=v=>v/9*100+'%';AP.hist.push({t,r});
 $('ts').innerHTML=`<i style="left:0;width:${p(t)};background:var(--sis)">camina ${t} s</i><i style="left:${p(t)};right:0;background:#35713f">en la polea</i>`;
 $('tk').innerHTML=`<i style="left:0;width:${p(k)};background:#5d6b7c">espera</i><i style="left:${p(k)};right:0;background:${r==='antes'?'#a3172d':'var(--kip)'}">sube</i>`;
 $('apr1').textContent={antes:'Kipu subió antes de tiempo. No había nadie en la polea.',tarde:'Funcionó, pero Kipu esperó de más.',bien:'¡Justo a tiempo!'}[r];
 const b=AP.hist.filter(h=>h.r==='bien').length;$('aprt').textContent=`Con este programa: ${b} de ${AP.hist.length} a tiempo.`+(AP.hist.length>=4?AP.modo==='es'?' Prueba con el mensaje y compara.':' El mensaje se adapta solo.':'')}
function preguntas(){$('apq').innerHTML=LECCION[AP.id].preg.map((p,i)=>{const r=AP.resp[i];return`<p style="font-weight:650;margin-top:${i?18:0}px">${i+1}. ${p.q}</p><div class="op">${p.o.map((o,j)=>`<button data-q="${i}" data-o="${j}" class="${r===j?(j===p.b?'bien':'mal'):''}">${o}</button>`).join('')}</div>${r===undefined?'':`<p class="res" style="margin-top:8px">${r===p.b?'Correcto. '+p.r:'Todavía no. Piénsalo otra vez.'}</p>`}`}).join('');
 $('apq').onclick=e=>{const b=e.target.closest('[data-q]');if(b){AP.resp[+b.dataset.q]=+b.dataset.o;preguntas();$('apq').querySelector(`[data-q="${b.dataset.q}"][data-o="${b.dataset.o}"]`).focus()}}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('apr').hidden)$('apr').hidden=true});
