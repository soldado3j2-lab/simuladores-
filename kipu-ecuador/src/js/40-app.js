"use strict";
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
let DBS={est:{},prog:{},mudo:false,vel:1};try{Object.assign(DBS,JSON.parse(localStorage.getItem('kipuecuador_v1')||'{}'))}catch(e){}
const guardar=()=>{try{localStorage.setItem('kipuecuador_v1',JSON.stringify(DBS))}catch(e){}};
const estrella=on=>`<svg viewBox="0 0 24 24"><path fill="${on?'#ffc52e':'rgba(20,28,45,.22)'}" d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/></svg>`,estrellas=n=>[1,2,3].map(i=>estrella(i<=n)).join('');
// ---------- sonido
let AC=null;function pip(f,d=.1,ty='triangle',v=.12,w=0){if(DBS.mudo)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+w;o.type=ty;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}catch(e){}}
const SON={av:()=>pip(300,.06),sj:()=>{pip(330,.09);pip(520,.12,'triangle',.1,.08)},salta:()=>{pip(330,.09);pip(520,.12,'triangle',.08,.06)},gi:()=>pip(400,.05),gd:()=>pip(400,.05),re:()=>{pip(660,.1);pip(990,.16,'triangle',.12,.08)},coge:()=>SON.re(),en:()=>{pip(740,.08,'sine');pip(1100,.14,'sine',.1,.09)},choca:()=>pip(120,.14,'square',.06),envia:()=>SON.en(),palanca:()=>{pip(220,.1,'square',.05);pip(440,.16,'triangle',.1,.08)},sincaseta:()=>SON.choca(),sinpolea:()=>SON.choca(),sinmani:()=>SON.choca(),sinpila:()=>SON.choca(),nollega:()=>SON.choca(),vuelta:()=>pip(260+Math.random()*40,.06,'square',.035),radio:()=>SON.choca(),cae:()=>{for(let i=0;i<5;i++)pip(420-i*70,.12,'triangle',.1,i*.09)},gana:()=>[523,659,784,1047].forEach((f,i)=>pip(f,.25,'triangle',.13,i*.11)),suelta:()=>SON.choca(),pone:()=>pip(700,.04,'triangle',.06)};
const icSon=()=>{$('bson').innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="${DBS.mudo?'M16 9.5l5 5M21 9.5l-5 5':'M15.5 9a4.5 4.5 0 010 6M18.3 6.5a8 8 0 010 11'}"/></svg>`;$('bson').setAttribute('aria-label',DBS.mudo?'Activar sonido':'Silenciar')};
// ---------- bloques
const TEC=[[['KeyD','D'],['KeyA','A'],['KeyW','W'],['KeyS','S'],['Space','Espacio'],['KeyE','E'],['KeyQ','Q']],[['ArrowRight','→'],['ArrowLeft','←'],['ArrowUp','↑'],['ArrowDown','↓'],['Enter','Enter'],['KeyP','P'],['KeyL','L']]];
const MSG=['listo','ya crucé','ayuda'],DIRN=[['der','derecha'],['izq','izquierda'],['fon','al fondo'],['fre','al frente']],
 COND=[['piso','hay piso adelante'],['-piso','no hay piso adelante'],['pared','hay pared adelante'],['placa','estoy en una placa'],['base','estoy en mi base']];
const BL={K:['ev','al presionar'],G:['ev','al empezar'],V:['ev','al recibir'],mv:['mov','mover'],sa:['mov','saltar fuerza'],pa:['mov','dar un paso'],av:['mov','avanzar'],gi:['mov','girar izquierda'],gd:['mov','girar derecha'],sj:['mov','saltar'],re:['acc','recoger pieza'],en:['acc','enviar'],ab:['acc','abrir puente'],ce:['acc','cerrar puente'],jb:['acc','jalar balsa'],gm:['acc','dar vuelta'],es:['ctl','esperar'],R:['ctl','repetir'],H:['ctl','repetir hasta que'],I:['ctl','si'],E:['ctl','si']};
const NTEC=Object.fromEntries(TEC.flat()),tecs=()=>L.teclas&&L.teclas[yo]?L.teclas[yo].map(k=>[k,NTEC[k]]):TEC[yo],msgs=()=>L.msg||MSG,palDe=i=>L.palR?L.palR[i]:L.pal;
const CAT={ev:'Eventos',mov:'Movimiento',acc:'Acción',ctl:'Control'},SOMB=t=>'KGV'.includes(t);
let L=null,PR=[[],[]],yo=0,sel=null,hist=[],modo='casa',juego=null,VI=0;
const nuevoB=t=>{const n={t};if(t==='K'){const u=PR[yo].filter(h=>h.t==='K').map(h=>h.k);const T=tecs();n.k=(T.find(k=>!u.includes(k[0]))||T[0])[0]}if(t==='V'||t==='en'){const u=PR[yo].filter(h=>h.t==='V').map(h=>h.m);n.m=t==='V'&&msgs().find(m=>!u.includes(m))||msgs()[0]}if(t==='mv'){n.d='der';n.n=5}if(t==='pa')n.d='der';if(t==='sa')n.n=3;if(t==='av'||t==='es')n.n=1;if(t==='R')n.n=3;if('HIE'.includes(t))n.c={s:'piso',no:0};if('RHIE'.includes(t)||SOMB(t))n.b=[];if(t==='E')n.e=[];return n};
const ops=(o,v)=>o.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join(''),lista=(f,o,v,et)=>`<select data-f="${f}" aria-label="${et}">${ops(o,v)}</select>`;
const LIM={mv:[1,8],sa:[1,8],av:[1,20],es:[1,30],R:[1,50]};
function campos(n,pal){const nu=(d='')=>pal?`<b>${n.n}</b>${d}`:`<input type="number" inputmode="numeric" min="${LIM[n.t][0]}" max="${LIM[n.t][1]}" data-f="n" value="${n.n}" aria-label="Número">${d}`;
 switch(n.t){case'K':return pal?'<b>tecla</b>':lista('k',tecs(),n.k,'Tecla');case'V':case'en':return pal?'<b>mensaje</b>':lista('m',msgs().map(m=>[m,'«'+m+'»']),n.m,'Mensaje');case'mv':return(pal?'':lista('d',DIRN,n.d,'Dirección'))+nu();case'pa':return pal?'':lista('d',DIRN,n.d,'Dirección');case'sa':case'av':return nu();case'es':return nu(L.modo==='auto'?' turnos':' s');case'R':return nu(' veces');case'H':case'I':case'E':return pal?(n.t==='E'?'<b>/ si no</b>':''):lista('c',COND,(n.c.no?'-':'')+n.c.s,'Pregunta')}return''}
const els=new Map;
function el(n,pal){const[cat,tx]=BL[n.t],e=document.createElement('div'),caja=!!n.b,so=SOMB(n.t);e.className='bl'+(caja?' box':'')+(so?' hat':'')+(n===sel?' sel':'');e.style.setProperty('--k',`var(--${cat})`);e._n=n;e.tabIndex=0;
 const h=document.createElement('div');h.className='hd';h.innerHTML=`<span>${tx}</span>`+campos(n,pal);e.append(h);if(pal){e.setAttribute('role','button');e.setAttribute('aria-label','Agregar '+tx);return e}
 if(caja){const w=l=>{const d=document.createElement('div');d.className='in';d.append(elLista(l));return d};if(so)e.append(elLista(n.b));else{e.append(w(n.b));if(n.e){const m=document.createElement('div');m.className='mid';m.textContent='si no';e.append(m,w(n.e))}const f=document.createElement('div');f.className='ft';e.append(f)}}
 els.set(n,e);return e}
function elLista(l){const d=document.createElement('div');d.className='list';d._l=l;l.forEach(n=>d.append(el(n)));return d}
function pintar(){els.clear();const w=$('ws'),st=w.scrollTop;w.textContent='';w.className=yo?'sis':'kip';const top=elLista(PR[yo]);top.classList.add('top');w.append(top);
 if(!PR[yo].length){const p=document.createElement('p');p.className='vacio';p.textContent=`${NOMBRE[yo]} todavía no tiene programa. Toca un bloque de Eventos.`;w.append(p)}
 w.scrollTop=st;const c=PR.map(contar),id=L.sol.map(contar);for(const i of[0,1]){const b=$('t'+i);b.setAttribute('aria-selected',i===yo);b.querySelector('small').textContent=`${c[i]} ${c[i]===1?'bloque':'bloques'}, ideal ${id[i]}`}
 $('bdes').disabled=!hist.length;$('bbor').disabled=!c[yo];$('bbor').textContent=sel?'Borrar':'Vaciar';if(!$('code').hidden)codigo();topes();DBS.prog[L.id]=PR;guardar()}
// Mochila: cuántos bloques de cada clase le quedan a este robot
const cuantos=(l,t)=>l.reduce((a,n)=>a+(n.t===t)+cuantos(n.b||[],t)+cuantos(n.e||[],t),0),quedan=t=>{const m=(L.tope||{})[t];return m===undefined?99:m-cuantos(PR[yo],t)};
function topes(){for(const e of $('pal').querySelectorAll('[data-t]')){const t=e.dataset.t,q=quedan(t);if(q>90)continue;let s=e.querySelector('.tp');if(!s){s=document.createElement('i');s.className='tp';e.querySelector('.hd').append(s)}s.textContent='×'+q;e.classList.toggle('agot',q<1);e.setAttribute('aria-label',`Agregar ${BL[t][1]}, ${q>0?'quedan '+q:'no quedan'}`)}}
const lleno=t=>{if(quedan(t)>0)return false;aviso(`Ya no te quedan bloques «${BL[t][1]}». ¿Cómo haces más con los que tienes?`,'bad');SON.choca();return true};
const foto=()=>{hist.push(JSON.stringify([PR,yo]));if(hist.length>60)hist.shift()},cambio=()=>{if(juego)parar();pintar()};
function busca(n,l){for(const a of l?[l]:[PR[yo]])for(let i=0;i<a.length;i++){if(a[i]===n)return[a,i];for(const k of['b','e'])if(a[i][k]){const r=busca(n,a[i][k]);if(r)return r}}return null}
function agregar(t){const so=SOMB(t);if(!so&&!PR[yo].length){aviso('Primero pon un bloque de Eventos: ahí se pegan los demás.','bad');return}if(lleno(t))return;foto();const n=nuevoB(t);
 if(so)PR[yo].push(n);else if(sel&&busca(sel)){if(sel.b&&(!sel.b.length||SOMB(sel.t)))sel.b.push(n);else{const[a,i]=busca(sel);a.splice(i+1,0,n)}}else PR[yo][PR[yo].length-1].b.push(n);
 sel=n;SON.pone();cambio();els.get(n).scrollIntoView({block:'nearest'})}
function borrar(){const f=sel&&busca(sel);if(!f)return;foto();f[0].splice(f[1],1);sel=null;cambio()}
function deshacer(){if(!hist.length)return;[PR,yo]=JSON.parse(hist.pop());sel=null;paleta();cambio()}
function paleta(){const p=$('pal');p.textContent='';let c='';for(const t of palDe(yo)){if(BL[t][0]!==c){c=BL[t][0];const s=document.createElement('small');s.textContent=CAT[c];p.append(s)}const e=el(nuevoB(t),true);e.dataset.t=t;p.append(e)}topes()}
function elegir(i){yo=i;sel=null;pintar();paleta()}
// arrastrar
let dr=null;const marca=document.createElement('div');marca.id='mark';
addEventListener('pointerdown',e=>{if(e.button||e.target.closest('select,input'))return;const b=e.target.closest('.bl');if(!b||!$('panel').contains(b)){if(e.target.closest('#ws')&&sel){sel=null;pintar()}return}dr={b,pal:!!b.dataset.t,so:SOMB(b._n.t),x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!dr||e.pointerId!==dr.id)return;if(!dr.g){if(Math.hypot(e.clientX-dr.x,e.clientY-dr.y)<7)return;const r=dr.b.getBoundingClientRect();dr.ox=dr.x-r.left;dr.oy=Math.min(dr.y-r.top,24);dr.g=dr.b.cloneNode(true);dr.g.className+=' ghost';document.body.append(dr.g);if(!dr.pal)dr.b.classList.add('src')}
 const w=$('ws'),wr=w.getBoundingClientRect(),gx=e.clientX-dr.ox,gy=e.clientY-dr.oy;dr.g.style.transform=`translate(${gx}px,${gy}px)`;dr.to=null;marca.remove();if(!(e.clientX>wr.left-10&&e.clientX<wr.right&&e.clientY>wr.top-6&&e.clientY<wr.bottom))return;
 if(e.clientY>wr.bottom-40)w.scrollTop+=9;if(e.clientY<wr.top+34)w.scrollTop-=9;let m=1e9,at=null;
 for(const l of w.querySelectorAll('.list')){if(dr.so!==(l._l===PR[yo])||!dr.pal&&dr.b.contains(l))continue;const lr=l.getBoundingClientRect(),k=[...l.children].filter(c=>c!==dr.b);for(let i=0;i<=k.length;i++){const y=i<k.length?k[i].getBoundingClientRect().top:k.length?k[i-1].getBoundingClientRect().bottom:lr.top+4,s=Math.abs(y-gy)+Math.abs(lr.left-gx)*.45;if(s<m){m=s;at={l:l._l,n:k[i]?k[i]._n:null,x:lr.left,y}}}}
 if(at){dr.to=at;marca.style.left=at.x-wr.left+w.scrollLeft+'px';marca.style.top=at.y-wr.top+w.scrollTop-3+'px';w.append(marca)}});
function soltar(e,no){if(!dr||e.pointerId!==dr.id)return;const d=dr;dr=null;marca.remove();if(!d.g){if(no)return;if(d.pal)agregar(d.b.dataset.t);else{sel=sel===d.b._n?null:d.b._n;pintar()}return}d.g.remove();d.b.classList.remove('src');if(no||d.pal&&(!d.to||lleno(d.b.dataset.t)))return;foto();const n=d.pal?nuevoB(d.b.dataset.t):d.b._n;if(!d.pal){const[a,i]=busca(n);a.splice(i,1)}if(d.to){const l=d.to.l;l.splice(d.to.n?l.indexOf(d.to.n):l.length,0,n);SON.pone()}sel=null;cambio()}
addEventListener('pointerup',e=>soltar(e));addEventListener('pointercancel',e=>soltar(e,true));
$('ws').addEventListener('change',e=>{const f=e.target.dataset.f;if(!f)return;const n=e.target.closest('.bl')._n;foto();if(f==='n')n.n=Math.max(LIM[n.t][0],Math.min(LIM[n.t][1],Math.round(+e.target.value)||1));else if(f==='c'){const v=e.target.value;n.c={s:v.replace('-',''),no:v[0]==='-'?1:0}}else n[f]=e.target.value;cambio()});
// ---------- código Arduino
const QC={piso:'digitalRead(INFRARROJO) == HIGH',pared:'leerDistancia() < 10',placa:'enPlaca()',base:'enBase()'},pre=c=>c.no?`!(${QC[c.s]})`:QC[c.s],PINT=k=>'TECLA_'+({ArrowRight:'DERECHA',ArrowLeft:'IZQUIERDA',ArrowUp:'ARRIBA',ArrowDown:'ABAJO',Space:'ESPACIO',Enter:'ENTER'}[k]||k.slice(3));
function gen(l,p,d=0){const v='ijkmn'[d%5],b=q=>gen(q,p+'  ',d+1);return l.map(n=>p+({mv:()=>`mover(${{der:'DERECHA',izq:'IZQUIERDA',fon:'FONDO',fre:'FRENTE'}[n.d]}, ${n.n});`,sa:()=>`saltar(${n.n});`,pa:()=>`paso(${{der:'DERECHA',izq:'IZQUIERDA',fon:'FONDO',fre:'FRENTE'}[n.d]});`,gm:()=>'darVuelta();',av:()=>`avanzar(${n.n});`,gi:()=>'girarIzquierda();',gd:()=>'girarDerecha();',sj:()=>'saltar();',re:()=>'recogerPieza();',ab:()=>'abrirPuente();',ce:()=>'cerrarPuente();',jb:()=>'jalarBalsa();',en:()=>`Serial.println("${n.m}");`,es:()=>L.modo==='auto'?`delay(${n.n} * TURNO);`:`delay(${n.n*1000});`,R:()=>`for (int ${v} = 0; ${v} < ${n.n}; ${v}++) {\n${b(n.b)}${p}}`,H:()=>`while (!(${pre(n.c)})) {\n${b(n.b)}${p}}`,I:()=>`if (${pre(n.c)}) {\n${b(n.b)}${p}}`,E:()=>`if (${pre(n.c)}) {\n${b(n.b)}${p}} else {\n${b(n.e||[])}${p}}`}[n.t])()+'\n').join('')}
function codigo(){const P=PR[yo],s=`void setup() {\n  Serial.begin(9600);\n${P.filter(h=>h.t==='G').map(h=>gen(h.b,'  ')).join('')}}\n\nvoid loop() {\n${P.some(h=>h.t==='V')?'  String mensaje = leerMensaje();\n':''}${P.map(h=>h.t==='K'?`  if (digitalRead(${PINT(h.k)}) == LOW) {\n${gen(h.b,'    ')}  }\n`:h.t==='V'?`  if (mensaje == "${h.m}") {\n${gen(h.b,'    ')}  }\n`:'').join('')}}\n`;
 $('code').innerHTML=`<s>// La placa de ${NOMBRE[yo]}, escrita como en Arduino</s>\n\n`+esc(s).replace(/\b(void|int|String|for|while|if|else)\b/g,'<i>$1</i>')}
// ---------- jugar
const aviso=(t,c='')=>{const s=$('say');s.hidden=!t;s.className='hud '+c;s.textContent=t};
const LT={av:'↑',gi:'↶',gd:'↷',sj:'⤴',re:'✚',en:'✉',es:'…',espera:'…',cae:'✕','':''};
function linea(){const t=$('lin');t.hidden=modo!=='jugar'||L.modo!=='auto';if(t.hidden)return;const S=W.S,l=S.linea||[[],[]],n=S.v.lim;t.style.setProperty('--n',n);t.innerHTML=`<b>Turno ${S.turno} de ${n}</b>`+(L.v.length>1?`<b class="ver">Versión ${VI+1} de ${L.v.length}</b>`:'')+[0,1].map(i=>`<div class="fila f${i}"><span>${NOMBRE[i]}</span>${Array.from({length:n},(_,j)=>`<i class="${j<l[i].length&&l[i][j]?'on '+l[i][j]:''}${j===S.turno-1?' ya':''}">${j<l[i].length?LT[l[i][j]]||'':''}</i>`).join('')}</div>`).join('')}
function hud(){const S=W.S;$('pil').hidden=!S.tot;$('pil').textContent=`Piezas ${S.got.size} de ${S.tot}`;linea()}
const boton=()=>{const on=juego&&!juego.pausa;$('run').innerHTML=`<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="${on?'M4 4h16v16H4z':'M6 3.5v17l15.5-8.5z'}"/></svg>`+(on?'Detener':juego?'Continuar':L&&L.modo==='tecla'?'Jugar':'Ejecutar');$('app').classList.toggle('jugando',!!on)};
function iniciarEstado(){const S=nuevo(L,VI);armar(S);hud();encuadrar();return S}
function luces(){document.querySelectorAll('.act').forEach(e=>e.classList.remove('act'))}
function parar(){juego=null;luces();VI=0;iniciarEstado();boton();aviso(L.g)}
function empezar(pausa,vi=0){if(!PR[0].length&&!PR[1].length){aviso('Los dos programas están vacíos. Empiecen por un bloque de Eventos.','bad');return false}
 const f=PR.findIndex(p=>!p.some(h=>h.b.length));if(document.activeElement)document.activeElement.blur();sel=null;pintar();VI=vi;const S=iniciarEstado();
 juego={S,ac:0,pausa,uno:false,esp:.25};if(L.modo==='tecla')iniciarTecla(S,PR);else iniciarAuto(S,PR);
 aviso(f>=0?`Ojo: ${NOMBRE[f]} no tiene programa. Este nivel necesita a los dos.`:L.modo==='tecla'?'¡A jugar! Usen las teclas que programaron.':L.g,f>=0?'bad':'');boton();linea();return true}
function acabar(t,c){juego=null;luces();boton();aviso(t,c)}
function ganar(){const S=W.S;S.got.size<S.tot&&(juegoPiezas=false);if(VI<L.v.length-1){const p=VI+1;aviso(`Versión ${p} superada. Ahora la ${p+1}, con el mismo programa.`,'good');SON.re();const j=juego;j.sig=1.1;return}
 W.bots.forEach(b=>b.mood='happy');confeti();SON.gana();acabar('¡Llegaron los dos!','good');const c=PR.map(contar),d=L.sol.map(contar),bl=c[0]+c[1],id=d[0]+d[1],a=juegoPiezas,b=bl<=id,n=1+a+b;DBS.est[L.id]=Math.max(DBS.est[L.id]||0,n);guardar();const cur=L;
 setTimeout(()=>{if(L!==cur||modo!=='jugar'||juego)return;$('wst').innerHTML=estrellas(n);$('wt').textContent=n===3?'¡Equipo perfecto!':'¡Nivel superado!';$('wu').innerHTML=[[1,'Llegaron los dos'],[a,S.tot?'Recogieron todas las piezas':'Sin piezas pendientes'],[b,`Usaron ${bl} bloques, ideal ${id}`]].map(([o,t])=>`<li class="${o?'':'no'}">${estrella(o)}<span>${t}</span></li>`).join('');const s=despues();$('wnext').textContent=s?'Siguiente nivel':'Volver al mapa';$('win').hidden=false;$('wnext').focus()},1300)}
let juegoPiezas=true;
const NO={sincaseta:n=>`${n} no está en la caseta. Ahí se abre y se cierra el puente.`,sinpolea:n=>`${n} no está en la polea.`,sinmani:n=>`${n} no está parado en una manivela.`,sinpila:n=>`Poca pila: esa tecla de ${n} ya se usó. Con Reiniciar vuelven a empezar.`,nollega:n=>`${n} no pudo completar el paso: algo le cierra el camino.`,suelta:(n,v,N)=>`${n} dio ${v} de ${N} vueltas y soltó la manivela. Todo regresó.`,radio:n=>`La antena de ${n} solo obedece a un mensaje de su compañero.`};
const MAL={fin:'Los programas terminaron y falta alguien en su base. ¿Qué le falta a cada uno?',lim:'Se acabaron los turnos. ¿Quién esperó de más?'};
function iluminar(ev){luces();const n=ev[yo].n,e=n&&els.get(n);if(e){e.classList.add('act');const w=$('ws'),r=e.getBoundingClientRect(),q=w.getBoundingClientRect();if(r.top<q.top||r.top+40>q.bottom)w.scrollTop+=r.top-q.top-60}}
function tic(dt){const j=juego;if(!j)return;if(j.sig){j.sig-=dt;if(j.sig<=0){const p=j.pausa;empezar(p,VI+1)}return}
 if(L.modo==='tecla'){j.ac=Math.min(.1,j.ac+dt);while(j.ac>=DT){j.ac-=DT;const g=pasoTecla(j.S);for(const[k,i,v,N]of j.S.ev){const u=j.ult||(j.ult={}),cl=k+i;if(j.S.t-(u[cl]??-9)>.35||'salta vuelta'.includes(k)){SON[k]();if(NO[k])aviso(NO[k](NOMBRE[i],v,N),'bad')}if(k==='vuelta')W.bots[i].gira=.32;u[cl]=j.S.t;if(k==='envia')W.bots[i].globoT=.4;if(k==='coge')hud();if(k==='salta')polvo(W.bots[i].x,W.bots[i].y,W.bots[i].z);if(k==='cae')aviso(`${NOMBRE[i]} se cayó${L.agua?' al agua':''} y volvió al inicio.`,'bad')}
   j.S.bots.forEach((b,i)=>{const B=W.bots[i],v=Math.hypot(b.vx,b.vz);B.x=W.X(b.x);B.y=b.y;B.z=W.Z(b.z);let d=b.a-B.a;d=Math.atan2(Math.sin(d),Math.cos(d));B.a+=d*.25;B.fa=(B.fa||0)+v*DT*7;if(B.gira>0){B.gira-=DT;B.arm=.7+Math.sin(j.S.t*21)*.45;if(B.gira<=0)B.arm=0}B.walk=v>.1&&b.suelo?Math.sin(B.fa):b.suelo?0:.6});
   if(g){ganar();return}
   // con poca pila: si ya corrió todo y nadie se mueve, se explica en vez de dejarlos esperando
   if(L.una){const S=j.S;j.qu=S.usadas.size&&!S.hilos.flat().length&&!S.msgs.length&&S.bots.every(b=>b.suelo)&&!S.progs.flat().some(h=>h.t==='K'&&!S.usadas.has(h))?(j.qu||0)+DT:0;if(j.qu>1.2){W.bots.forEach(b=>b.mood='sad');SON.choca();acabar(MAL.fin,'bad');return}}}return}
 if(j.fin||j.pausa&&!j.uno)return;j.esp-=dt*DBS.vel;if(j.esp>0||W.bots.some(b=>b.an))return;j.uno=false;const r=turnoAuto(j.S),d=.42/DBS.vel;j.esp=.46;r.ev.forEach(e=>{animarTurno(e,d);const s=e.res==='choca'?'choca':e.res==='ok'?e.k:'';if(SON[s])SON[s]()});iluminar(r.ev);hud();
 const q=r.ev.find(e=>e.res==='choca');if(q)aviso(`${NOMBRE[q.i]} chocó y perdió un turno.`,'bad');
 if(r.fin==='win'){j.sig=null;setTimeout(()=>{if(juego===j)ganar()},450/DBS.vel);j.fin=true}else if(r.fin==='fall'){const c=r.ev.find(e=>e.res==='cae');SON.cae();acabar(`${NOMBRE[c.i]} se cayó en el turno ${j.S.turno}. Mira la línea de tiempo: ¿el puente ya estaba puesto?`,'bad')}
 else if(r.fin){W.bots.forEach(b=>b.mood='sad');SON.choca();acabar(MAL[r.fin],'bad')}}
// ---------- teclado
addEventListener('keydown',e=>{if(juego&&L.modo==='tecla'){juego.S.teclas.add(e.code);if(PR.some(p=>p.some(h=>h.k===e.code)))e.preventDefault();if(e.key==='Escape')parar();return}
 if(e.target.matches('input,textarea,select'))return;if((e.key==='Delete'||e.key==='Backspace')&&sel){borrar();e.preventDefault()}if((e.ctrlKey||e.metaKey)&&e.key==='z'){deshacer();e.preventDefault()}
 const b=e.target.closest&&e.target.closest('.bl');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(b.dataset.t)agregar(b.dataset.t);else{sel=sel===b._n?null:b._n;pintar()}}});
addEventListener('keyup',e=>{if(juego&&L.modo==='tecla'){juego.S.teclas.delete(e.code);if(e.code==='Space')e.preventDefault()}});addEventListener('blur',()=>{if(juego&&juego.S.teclas)juego.S.teclas.clear()});
// ---------- pantallas
const DECOR={th:'mapa',modo:'mapa'};
function ver(m){modo=m;juego=null;$('home').hidden=m!=='casa';$('app').className=m==='casa'?'full':'';for(const i of['top','ctl'])$(i).hidden=m==='casa';$('win').hidden=true;$('code').hidden=true;$('pb').hidden=false;$('bcod').textContent='Ver código';$('lin').hidden=true;cam.zm=1;if(m!=='casa'){cam.yaw=cam.sx=0;medir()}}
function casa(){const de=L&&L.pr;L=DECOR;ver('casa');aviso('');cam.pit=.98;cam.yaw=0;armarMapa();const sg=siguiente();viajar(de||sg.pr,true);menu();if(de)elegirProv(de);mirar();saltarCam()}
const despues=()=>NIVELES.slice(NIVELES.indexOf(L)+1).find(l=>!l.en);// los desafíos se eligen en el mapa
const siguiente=()=>NIVELES.find(l=>!l.en&&!DBS.est[l.id])||NIVELES[0];
const copia=p=>JSON.parse(JSON.stringify(p));
// Trae de otros niveles los programas que se pueden usar aquí
function heredar(ids){return[0,1].map(i=>{const pal=palDe(i),o=[],ok=l=>l.every(n=>pal.includes(n.t)&&(!n.b||ok(n.b))&&(!n.e||ok(n.e)));for(const id of ids)for(const h of(DBS.prog[id]||[[],[]])[i])if(ok([h])&&!o.some(q=>q.t===h.t&&q.k===h.k&&q.m===h.m))o.push(copia(h));return o})}
function abrir(l){sinSombra=false;L=l;juegoPiezas=true;const i=NIVELES.indexOf(l),a=NIVELES[i-1];PR=DBS.prog[l.id]||(l.vacio?[[],[]]:heredar(l.hereda||[a.id]));hist=[];yo=0;sel=null;VI=0;pista=0;$('app').dataset.modo=l.modo;ver('jugar');cam.pit=l.pit||(l.modo==='tecla'?.86:.78);cam.yaw=l.modo==='tecla'?.4:.35;$('lname').textContent=l.n;$('bpaso').hidden=$('bvel').hidden=l.modo!=='auto';$('bpis').textContent='Pista';paleta();pintar();parar();encuadrar()}
function menu(){$('bplay').textContent=Object.keys(DBS.est).length?'Seguir jugando':'Jugar';$('bplay').onclick=()=>abrir(siguiente());
 const pin=(k,i)=>{const[id,nom]=TIERRA[k],l=NIVELES.filter(l=>l.pr===id),n=l.reduce((a,q)=>a+(DBS.est[q.id]||0),0),P=PROVS.find(p=>p.id===id),r=i>=0;return`<button data-p="${id}" class="solo ${l.length?'':r?'pronto':'otra'}${hecha(id)?' ok':''}" style="--c:${P?P.col:'#5b6475'}" aria-label="${r?i+1+', ':''}${nom}${r?': '+(l.length?n+' de '+l.length*3+' estrellas':'muy pronto'):''}">${r?`<b>${i+1}</b>`:''}<span>${CORTO[id]||nom}</span></button>`};
 // primero las que ya se juegan: sus nombres tienen prioridad cuando no caben todos
 const R0=[...ORDEN].map((k,i)=>[k,i]);$('pines').innerHTML=[...R0,...Object.keys(TIERRA).filter(k=>!ORDEN.includes(k)).map(k=>[k,-1])].map(([k,i])=>pin(k,i)).join('');W.pines=[...$('pines').children].sort((a,b)=>(a.className.includes('pronto')+a.className.includes('otra')*2)-(b.className.includes('pronto')+b.className.includes('otra')*2));ficha()}
const botonNivel=(l,k,col)=>`<button data-l="${k}" style="background:${col}" aria-label="${esc(l.n)}, ${DBS.est[l.id]||0} estrellas" title="${esc(l.n)}"><span${l.et?' class="et"':''}>${l.et||NIVELES.filter(q=>q.pr===l.pr).indexOf(l)+1}</span><span class="st">${estrellas(DBS.est[l.id]||0)}</span></button>`;
// Ficha de la provincia elegida
function ficha(){const id=W.sel,w=$('wl');w.hidden=!id;for(const e of $('pines').children)e.setAttribute('aria-pressed',e.dataset.p===id);$('app').classList.toggle('ficha',!!id);$('home').classList.toggle('ficha',!!id);if(!id)return;const s=SITIO[id],p=PROVS.find(p=>p.id===id),r=RUTA[s.n],vec=NIVELES.find(l=>l.en===id);
 w.innerHTML=`<header><h2>${s.nom}</h2><button class="ic" id="wx" aria-label="Cerrar"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>`+
 (r?`<p class="pr"><b>${MUNDOS[r[2]].n}.</b> ${p?p.con[0].toUpperCase()+p.con.slice(1):'Aquí aprenderán: '+r[1]}.</p>`:'')+
 (p?`<div class="g">${p.aprende?`<button data-a="${p.id}" class="apr" style="--c:${p.col}">Aprende</button>`:''}${NIVELES.map((l,k)=>l.pr===id?botonNivel(l,k,p.col):'').join('')}</div>`:r?'<p class="aun">Todavía estamos construyendo esta provincia.</p>':'')+
 (vec?`<p class="pr"><b>Desafío opcional.</b> ${esc(vec.n.replace('Desafío: ','').replace(/^./,m=>m.toUpperCase()))}.</p><div class="g">${botonNivel(vec,NIVELES.indexOf(vec),PROVS.find(p=>p.id===vec.pr).col)}</div>`:'')+
 `<p class="ani"><b>Capital:</b> ${s.cap}.<br>${s.dato}</p>`;
 $('wx').onclick=()=>{const e=$('pines').querySelector(`[data-p="${id}"]`);elegirProv(null);if(e)e.focus()}}
const TONO={sierra:392,costa:523,oriente:330,islas:440};
function elegirProv(id){W.sel=id;if(id){const s=SITIO[id];W.brinco[id]=0;pip(TONO[s.reg],.09);pip(TONO[s.reg]*1.5,.14,'triangle',.1,.08);if(s.n>=0)viajar(id)}ficha();mirar()}
let pista=0;
$('wl').onclick=e=>{const b=e.target.closest('[data-l]'),a=e.target.closest('[data-a]');if(b)abrir(NIVELES[b.dataset.l]);if(a)aprende(a.dataset.a)};
$('pines').onclick=e=>{const b=e.target.closest('[data-p]');if(b)elegirProv(b.dataset.p)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&modo==='casa'&&W.sel&&$('apr').hidden)elegirProv(null)});
$('bhome').onclick=casa;$('bson').onclick=()=>{DBS.mudo=!DBS.mudo;guardar();icSon()};
$('t0').onclick=()=>elegir(0);$('t1').onclick=()=>elegir(1);
$('run').onclick=()=>{if(juego){if(juego.pausa){juego.pausa=false;boton()}else parar()}else{juegoPiezas=true;empezar(false)}};
$('bpaso').onclick=()=>{if(!juego){juegoPiezas=true;if(!empezar(true))return}juego.pausa=true;juego.uno=true;juego.esp=0;boton()};
$('brst').onclick=()=>parar();const vel=()=>$('bvel').textContent=String(DBS.vel).replace('.',',')+'×';$('bvel').onclick=()=>{DBS.vel=DBS.vel===1?2:DBS.vel===2?.5:1;guardar();vel()};
$('bpis').onclick=()=>{aviso(`Pista ${pista+1} de ${L.p.length}: ${L.p[pista]}`);pista=(pista+1)%L.p.length;$('bpis').textContent=pista?'Otra pista':'Pista'};
$('bdes').onclick=deshacer;$('bbor').onclick=()=>{if(sel)borrar();else{foto();PR[yo]=[];cambio()}};
$('bcod').onclick=()=>{const c=$('code');c.hidden=!c.hidden;$('pb').hidden=!c.hidden;$('bcod').textContent=c.hidden?'Ver código':'Ver bloques';if(!c.hidden)codigo()};
$('wrep').onclick=()=>{$('win').hidden=true;parar()};$('wnext').onclick=()=>{const s=despues();s?abrir(s):casa()};
// ---------- cámara
const ptr=new Map;let pin=0;let tap=null;const zoom=k=>{if(W.mapa){cam.zm=Math.max(W.sel?.6:.24,Math.min(W.gen*1.15/cam.base,cam.zm*k));return}cam.zm=Math.max(.45,Math.min(1.7,cam.zm*k));cam.dist=cam.base*cam.zm};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);tap=ptr.size===1?[e.clientX,e.clientY]:null});
cv.addEventListener('pointerleave',()=>{if(W)W.sobre=null});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p){if(W.mapa){W.sobre=provinciaEn(e.offsetX,e.offsetY);cv.title=W.sobre?SITIO[W.sobre].nom:'';cv.style.cursor=W.sobre?'pointer':''}return}if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>7)tap=null;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(ptr.size===2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(pin/d);pin=d}else if(W.mapa){if(!tap){const k=cam.dist*.66/cv.clientHeight;W.foco[0]-=dx*k;W.foco[2]-=dy*k*1.2;acotar()}}else{cam.yaw-=dx*.007;if(L.modo==='tecla')cam.yaw=Math.max(-.5,Math.min(.7,cam.yaw));cam.pit=Math.max(.18,Math.min(1.45,cam.pit+dy*.006))}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(tap&&n==='pointerup'&&W.mapa)elegirProv(provinciaEn(e.offsetX,e.offsetY));tap=null;ptr.delete(e.pointerId);if(ptr.size<2)pin=0});cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false});
let CAL=1;function medir(){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(devicePixelRatio||1,1.75)*CAL;cv.width=Math.max(2,w*d|0);cv.height=Math.max(2,h*d|0);if(modo==='casa'){if(W&&W.mapa)mirar();return}cam.sx=0;cam.sy=L.modo==='auto'?.1:-.02;encuadrar()}
let lt=0,len=0,fr=0,roto=false;function bucle(t){if(roto)return;requestAnimationFrame(bucle);const raw=(t-lt)/1000;lt=t;if(document.hidden)return;
 if(raw<.4){len+=raw;if(++fr===50){if(len/50>.03&&CAL>.5){CAL*=.75;if(R.ss>1024)shadowSize(1024);medir()}else if(len/50>.045&&W.mapa)sinSombra=true;len=fr=0}}
 const dt=Math.min(.1,raw);tic(dt);(W.mapa?cuadroMapa:cuadro)(Math.min(.05,dt),t/1000)}
if(!gl){$('hc').querySelector('p').textContent='Este navegador no puede mostrar gráficos 3D (WebGL2). Actualízalo o activa la aceleración por hardware.';$('bplay').hidden=$('wl').hidden=true}
else{initGL();icSon();vel();casa();boton();new ResizeObserver(medir).observe(cv);requestAnimationFrame(bucle);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();roto=true});cv.addEventListener('webglcontextrestored',()=>{initGL();W.mapa?casa():armar(W.S);roto=false;requestAnimationFrame(bucle)})}
