"use strict";
// Aprende de Imbabura: esperar y mensajes
const PREG=[
 {q:'Una tecla hace «abrir puente → cerrar puente», sin nada en medio. ¿Qué pasa?',o:['El puente queda abierto','Se abre y se cierra tan rápido que nadie cruza','El robot espera solo'],b:1,r:'Los bloques corren uno tras otro sin pausa. Si algo debe durar, hay que decirlo con «esperar».'},
 {q:'Kipu envía «listo» y Sisa tiene «al recibir «ya crucé»». ¿Qué hace Sisa?',o:['Nada','Lo mismo que Kipu','Cruza el puente'],b:0,r:'El mensaje tiene que ser exactamente el mismo en los dos programas.'},
 {q:'Tu compañero a veces tarda 2 segundos y a veces 6. ¿Qué conviene?',o:['Esperar 2','Esperar 6','Que te avise con un mensaje'],b:2,r:'Con 2 a veces te adelantas y con 6 a veces pierdes tiempo. El mensaje llega justo a tiempo.'}];
let AP=null;
function aprende(){AP={modo:'es',n:3,hist:[],resp:[]};const m=(c,...l)=>`<div class="mini">${l.map(([k,t])=>`<div class="bl" style="--k:var(--${k})"><div class="hd">${t}</div></div>`).join('')}</div>`;
 $('aprc').innerHTML=`<header><button class="ic" id="apx" aria-label="Volver al mapa"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Esperar y mensajes</h1></header>
 <article><h2>Esperar</h2><p>Un programa va de arriba abajo, sin pausas. «Esperar» lo detiene unos segundos y después sigue.</p><p><b>En la vida:</b> la puerta del Trole se abre, espera a que suba la gente y se cierra.</p><div class="dos">${m('',['ev','al presionar <b>E</b>'],['acc','abrir puente'],['ctl','esperar <b>4</b> s'],['acc','cerrar puente'])}<p>Sirve cuando <b>sabes</b> cuánto va a tardar algo.</p></div></article>
 <article><h2>Mensajes</h2><p>Un robot envía una palabra. El otro la estaba esperando y empieza su programa.</p><p><b>En la vida:</b> no cuentas los segundos hasta que salga el pan. El panadero te llama cuando está listo.</p><div class="dos">${m('',['ev','al presionar <b>Q</b>'],['acc','enviar <b>«listo»</b>'])}${m('',['ev','al recibir <b>«listo»</b>'],['acc','abrir puente'])}</div><p style="margin-top:12px">Sirve cuando <b>no sabes</b> cuánto va a tardar el otro.</p></article>
 <article><h2>Pruébalo</h2><p>Sisa va a la polea y cada vez tarda distinto. Kipu debe subir a la balsa <b>después</b> de que ella llegue, sin perder más de un segundo.</p>
 <div class="op"><button data-m="es">Kipu espera</button><input id="apn" type="number" min="1" max="8" value="3" aria-label="Segundos que espera Kipu"><span>segundos</span><button data-m="ms">Kipu espera el mensaje</button><button class="pri" id="apb">Probar</button></div>
 <div class="tiras"><div class="tira"><span>Sisa</span><div id="ts"></div></div><div class="tira"><span>Kipu</span><div id="tk"></div></div></div><p class="res" id="apr1" role="status"></p><p class="tabla" id="aprt"></p></article>
 <article><h2>¿Lo tienes?</h2><div id="apq"></div></article><button class="pri" id="apj" style="min-height:52px;font-size:18px">Jugar en Imbabura</button>`;
 $('apr').hidden=false;$('apr').scrollTop=0;$('apx').onclick=()=>{$('apr').hidden=true};$('apj').onclick=()=>{$('apr').hidden=true;abrir(NIVELES.find(l=>l.id==='i1'))};
 const pm=()=>$('aprc').querySelectorAll('[data-m]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.m===AP.modo);b.onclick=()=>{AP.modo=b.dataset.m;AP.hist=[];pm();$('aprt').textContent=''}});pm();
 $('apb').onclick=()=>probarEspera();$('apx').focus();preguntas()}
// t: segundos que tarda Sisa. Devuelve si Kipu salió bien
const juzga=(modo,n,t)=>{const k=modo==='ms'?t+.2:n;return{k,r:k<t?'antes':k-t>1?'tarde':'bien'}};
function probarEspera(t){const vistos=AP.hist.map(h=>h.t),libres=[2,3,4,5,6].filter(q=>!vistos.includes(q));t=t||(libres.length?libres:[2,3,4,5,6])[Math.random()*(libres.length||5)|0];
 const n=Math.max(1,Math.min(8,Math.round(+$('apn').value)||1));$('apn').value=n;if(n!==AP.n){AP.n=n;AP.hist=[]}const{k,r}=juzga(AP.modo,n,t),p=v=>v/9*100+'%';AP.hist.push({t,r});
 $('ts').innerHTML=`<i style="left:0;width:${p(t)};background:var(--sis)">camina ${t} s</i><i style="left:${p(t)};right:0;background:#35713f">en la polea</i>`;
 $('tk').innerHTML=`<i style="left:0;width:${p(k)};background:#5d6b7c">espera</i><i style="left:${p(k)};right:0;background:${r==='antes'?'#a3172d':'var(--kip)'}">sube</i>`;
 $('apr1').textContent={antes:'Kipu subió antes de tiempo. No había nadie en la polea.',tarde:'Funcionó, pero Kipu esperó de más.',bien:'¡Justo a tiempo!'}[r];
 const b=AP.hist.filter(h=>h.r==='bien').length;$('aprt').textContent=`Con este programa: ${b} de ${AP.hist.length} a tiempo.`+(AP.hist.length>=4?AP.modo==='es'?' Prueba con el mensaje y compara.':' El mensaje se adapta solo.':'')}
function preguntas(){$('apq').innerHTML=PREG.map((p,i)=>{const r=AP.resp[i];return`<p style="font-weight:650;margin-top:${i?18:0}px">${i+1}. ${p.q}</p><div class="op">${p.o.map((o,j)=>`<button data-q="${i}" data-o="${j}" class="${r===j?(j===p.b?'bien':'mal'):''}">${o}</button>`).join('')}</div>${r===undefined?'':`<p class="res" style="margin-top:8px">${r===p.b?'Correcto. '+p.r:'Todavía no. Piénsalo otra vez.'}</p>`}`}).join('');
 $('apq').onclick=e=>{const b=e.target.closest('[data-q]');if(b){AP.resp[+b.dataset.q]=+b.dataset.o;preguntas();$('apq').querySelector(`[data-q="${b.dataset.q}"][data-o="${b.dataset.o}"]`).focus()}}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('apr').hidden)$('apr').hidden=true});
