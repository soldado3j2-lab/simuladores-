"use strict";
// ===== Navegación, con el mismo recorrido de Code Island: inicio → mapa → provincia → nivel =====
let DON='inicio',nodo=null;
const DECOR={th:'mapa',modo:'mapa'},numP=id=>PROVS.findIndex(p=>p.id===id),provDe=id=>PROVS.find(p=>p.id===id),
 // Los niveles que se juegan en una provincia: los de la ruta, o el desafío que vive ahí
 nivelesDe=id=>NIVELES.filter(l=>l.en?l.en===id:l.pr===id),numN=l=>NIVELES.filter(q=>q.pr===l.pr&&!q.en).indexOf(l)+1,sinD=t=>t.replace('Desafío: ','').replace(/^./,m=>m.toUpperCase()),
 // Orden de las flechas: la ruta, con cada desafío después de su provincia, y al final las que no tienen niveles
 PASEO=(()=>{const o=PROVS.flatMap(p=>[p.id,...NIVELES.filter(l=>l.en&&l.pr===p.id).map(l=>l.en)]);return[...o,...Object.values(TIERRA).map(t=>t[0]).filter(id=>!o.includes(id))]})(),
 estDe=l=>Math.max(0,...todasDe(l).map(q=>DBS.est[q.id]||0)),RUTAL=()=>NIVELES.filter(l=>!l.en),
 barra=(n,t)=>`<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${t}" aria-valuenow="${n}"><i style="width:${Math.round(100*n/Math.max(1,t))}%"></i></div>`;
// Nombres de los personajes elegidos: los textos dicen Kipu y Sisa, y aquí se cambian por quienes juegan
const nom=t=>String(t).replace(/\b(Kipu|Sisa)\b/g,m=>NOMBRE[m==='Kipu'?0:1]),ponNombres=()=>{for(const i of[0,1])NOMBRE[i]=quien(i).n};
// Bloques que aparecen por primera vez en este nivel
function nuevosDe(l){const de=q=>new Set((q.palR?q.palR.flat():q.pal)),antes=new Set(NIVELES.slice(0,NIVELES.indexOf(l)).filter(q=>!q.en).flatMap(q=>[...de(q)]));return[...de(l)].filter(t=>!antes.has(t))}
// El nombre de la provincia ya se ve arriba
const metaDe=l=>{const n=SITIO[l.en||l.pr].nom+'. ';return l.g.startsWith(n)?l.g.slice(n.length):l.g};
const chips=l=>{const n=nuevosDe(l);return n.length?`<div class="nue"><b>🧩 Bloques nuevos</b>${n.map(t=>`<span style="--k:var(--${BL[t][0]})">${nomB(t,l)}${t==='E'?' / si no':''}</span>`).join('')}</div>`:''};

function ver(m){modo=m;juego=null;const c=m==='casa';if(!c)DON='jugar';$('home').hidden=!c;$('app').className=c?'full':'';$('app').dataset.don=DON;for(const i of['ctl','mis'])$(i).hidden=c;$('win').hidden=true;$('code').hidden=true;$('pb').hidden=false;$('bcod').textContent='Ver código';$('lin').hidden=$('pil').hidden=true;$('num').textContent='';cam.zm=1;if(!c){$('wl').hidden=true;cam.yaw=cam.sx=0;arriba();medir()}}
// Vuelve del nivel a su provincia; la primera vez abre el inicio
function casa(don){const b=L&&L.pr?baseDe(L):null;L=DECOR;ver('casa');aviso('');cam.pit=.98;cam.yaw=0;armarMapa();pines();if(b){W.sel=b.en||b.pr;nodo=b}viajar(W.sel||siguiente().pr,true);ir(typeof don==='string'?don:b?'prov':'inicio');saltarCam()}
function ir(d){DON=d;$('app').dataset.don=d;if(d!=='inicio'&&!W.sel)W.sel=siguiente().pr;W.sobre=null;cv.style.cursor=d==='inicio'?'pointer':'';
 if(d==='prov'){const l=nivelesDe(W.sel);if(!l.length)return ir('mapa');nodos();elegirNivel(l.includes(nodo)?nodo:l.find(q=>!pasado(q))||l[0])}else{W.nodos=null;$('nodos').innerHTML='';if(W.sel)viajar(W.sel);ficha()}
 arriba();medir();mirar()}
// Barra de arriba: siempre el mismo botón para regresar, a la izquierda
function arriba(){const j=DON==='jugar',b=j?baseDe(L):null,m=(id,v)=>{$(id).hidden=!v};m('aJuegos',DON==='inicio'&&PUBLICO);m('bhome',DON!=='inicio');$('bhome').textContent={mapa:'← Inicio',prov:'← Provincias',jugar:'← Misiones'}[DON]||'';m('lname',DON!=='inicio');m('bper',DON==='mapa'||DON==='prov');m('bapr',DON==='mapa'||DON==='prov');m('bpis',j);m('run',j);if(!j)m('ldif',false);
 $('lname').innerHTML=DON==='mapa'?'🗺️ Mapa del Ecuador':DON==='prov'?`${SITIO[W.sel].nom} <small>✓ ${nivelesDe(W.sel).filter(pasado).length}/${nivelesDe(W.sel).length}</small>`:j?`<small>${SITIO[b.en||b.pr].nom} · ${b.en?'Desafío':'Nivel '+numN(b)}</small> ${esc(sinD(nom(b.n)))}`:'';
 $('cinta').textContent=DON==='mapa'?'← → para moverte · Enter para entrar · o toca una provincia':DON==='prov'?'← → para caminar · Enter para jugar · Esc para volver al mapa':''}
function pines(){const pin=id=>{const l=nivelesDe(id),i=numP(id),r=i>=0,P=provDe(id)||(l[0]&&provDe(l[0].pr)),h=l.length&&l.every(pasado);return`<button data-p="${id}" class="solo ${l.length?r?'':'des':'otra'}${h?' ok':''}" style="--c:${P?P.col:'#5b6475'}" aria-label="${r?i+1+', ':''}${SITIO[id].nom}${l.length?': '+l.filter(pasado).length+' de '+l.length+(l.length>1?' misiones':' desafío'):''}">${l.length?`<b>${h?'✓':r?i+1:'★'}</b>`:''}<span>${CORTO[id]||SITIO[id].nom}</span></button>`};
 // primero la ruta: sus nombres tienen prioridad cuando no caben todos
 const o=[...PROVS.map(p=>p.id),...PASEO.filter(id=>numP(id)<0)];$('pines').innerHTML=o.map(pin).join('');W.pines=[...$('pines').children]}
// ---------- tarjeta del lado derecho
function ficha(){const id=W.sel,w=$('wl');w.hidden=false;for(const e of $('pines').children)e.setAttribute('aria-pressed',DON==='mapa'&&e.dataset.p===id);
 if(DON==='inicio'){const t=RUTAL(),h=t.filter(pasado).length,pr=PROVS.filter(p=>hecha(p.id)).length;
  w.innerHTML=`<small class="sup">Aprende a programar en pareja con</small><h1>Kipu y Sisa por el Ecuador</h1><p>Programen a sus personajes con bloques y crucen juntos ${PROVS.length} provincias, del páramo a Galápagos.</p>${barra(h,t.length)}<p class="datos"><b>${h}</b> de ${t.length} misiones · <b>${pr}</b> de ${PROVS.length} provincias</p><button id="bplay">▶ ${Object.keys(DBS.est).length?'Seguir jugando':'Empezar a jugar'}</button><div class="mas"><button data-v="mapa">🗺️ Mapa</button><button data-v="per">🎨 Mis personajes</button><button data-v="apr">📘 Aprende</button></div><h3>Tus provincias</h3><div class="mini-p">${PROVS.map((p,i)=>`<button data-ir="${p.id}" title="${esc(p.n)}"><img alt="" data-fp="${p.id}"${FP[p.id]?` src="${FP[p.id]}"`:''}><span>${i+1}. ${SITIO[p.id].nom.replace(' Santiago','')}</span>${hecha(p.id)?'<em>✓</em>':''}</button>`).join('')}</div>`;return}
 if(!id){w.innerHTML='<h2>Elige una provincia</h2><p>Toca una en el mapa o usa las flechas.</p>';return}
 const s=SITIO[id],p=provDe(id),l=nivelesDe(id),h=l.filter(pasado).length,sg=l.find(q=>!pasado(q)),mas=`<p class="ani">${s.dato}<br><b>Capital:</b> ${s.cap}.</p>`,pasa='<div class="pasa"><button data-m="-1" aria-label="Provincia anterior">←</button><button data-m="1" aria-label="Provincia siguiente">→</button></div>';
 if(DON==='mapa'){w.innerHTML=`<div class="alto"><small class="sup">${p?`Provincia ${numP(id)+1} · ${MUNDOS[p.w].n}`:l.length?'Desafío opcional':'Para conocer'}</small>${pasa}</div><h2>${s.nom}</h2>`+(p?`<p>${p.n.includes(',')?p.n.split(', ')[1].replace(/^./,m=>m.toUpperCase())+'.<br>':''}Aquí se aprende: <b>${p.con}</b>.</p>${barra(h,l.length)}<p class="datos"><b>${h}</b> de ${l.length} misiones${sg?` · sigue: ${esc(sinD(nom(sg.n)))}`:' · ¡completa!'}</p>`:l.length?`<p><b>${esc(sinD(nom(l[0].n)))}.</b><br>Usa lo que aprendieron en ${SITIO[l[0].pr].nom}: ${provDe(l[0].pr).con}.</p>`:'<p>Aquí no hay misiones.</p>')+(l.length?`<button class="pri gran" data-v="entrar">Entrar a ${s.nom} →</button>`:'')+(p?`<button data-v="apr">📘 Aprende: ${p.con}</button>`:'')+mas;return}
 const n=nodo,q=conDif(n),e=DBS.est[q.id]||0;
 w.innerHTML=`<div class="alto"><small class="sup">${n.en?'Desafío':'Nivel '+numN(n)}${n.et&&!n.en?' · '+n.et:''}</small>${l.length>1?pasa.replace(/Provincia/g,'Nivel'):''}</div><h2>${esc(sinD(nom(n.n)))}</h2><p>${esc(nom(metaDe(q)))}</p>${OTRAS[n.id]?botonesDif(n):''}<ul class="metas">${['Llegar los dos','Completar todo lo del camino','Usar pocos bloques'].map((t,i)=>`<li>${estrella(i<e)}${t}</li>`).join('')}</ul>${chips(n)}<button class="pri gran" data-v="jugar">▶ Jugar</button>`}
$('wl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(b.id==='bplay')ir('mapa');else if(d.ir){W.sel=d.ir;ir('mapa')}else if(d.dif){DBS.dif=+d.dif;guardar();ficha();$('wl').querySelector('.dif [aria-pressed=true]').focus()}else if(d.m){pasar(+d.m);const q=$('wl').querySelector(`[data-m="${d.m}"]`);if(q)q.focus()}else if(d.v)({mapa:()=>ir('mapa'),per:personajes,apr:()=>aprende(leccionDe()),entrar:()=>ir('prov'),jugar:()=>abrir(conDif(nodo))})[d.v]()};
const TONO={sierra:392,costa:523,oriente:330,islas:440},leccionDe=()=>{const id=DON==='inicio'||!W.sel?siguiente().pr:W.sel;return provDe(id)?id:nivelesDe(id).length?nivelesDe(id)[0].pr:siguiente().pr};
function elegirProv(id){W.sel=id;if(DON!=='mapa'){DON='mapa';ir('mapa')}if(id){const s=SITIO[id];W.brinco[id]=0;pip(TONO[s.reg],.09);pip(TONO[s.reg]*1.5,.14,'triangle',.1,.08);viajar(id);
  // si quedó fuera de la vista por estar cerca, el mapa se corre hasta ella
  if(cam.zm<.8||portrait()){W.foco=[s.mx,0,s.mz];acotar()}}ficha()}
$('pines').onclick=e=>{const b=e.target.closest('[data-p]');if(!b)return;if(b.dataset.p===W.sel&&nivelesDe(W.sel).length)ir('prov');else elegirProv(b.dataset.p)};
// ---------- niveles sobre la provincia, unidos por un camino
function lugares(id,n){const S=SITIO[id];if(n===1)return[S.c];const c=S.t.filter(q=>q.u!=='vol'&&q.u!=='rio'),d=(a,b)=>Math.hypot(a.x-b.x,(a.z-b.z)*1.25);let o=[c.reduce((a,b)=>b.x-b.z*.3<a.x-a.z*.3?b:a)];while(o.length<n)o.push(c.reduce((a,b)=>Math.min(...o.map(q=>d(q,b)))>Math.min(...o.map(q=>d(q,a)))?b:a));
 // de un nivel se pasa al más cercano
 const r=[o.shift()];while(o.length){const u=r[r.length-1],q=o.reduce((a,b)=>d(u,b)<d(u,a)?b:a);o.splice(o.indexOf(q),1);r.push(q)}return r}
function nodos(){const l=nivelesDe(W.sel),c=lugares(W.sel,l.length);$('nodos').innerHTML=l.map((q,i)=>`<button data-n="${i}" class="${pasado(q)?'ok':''}" style="--c:${provDe(q.pr).col}" aria-label="${esc(nom(q.n))}, ${estDe(q)} estrellas"><b>${q.en?'★':numN(q)}</b><i class="st">${estrellas(estDe(q))}</i></button>`).join('');W.nodos=[...$('nodos').children].map((e,i)=>({e,c:c[i],l:l[i]}));
 W.senda=[];for(let i=0;i<c.length-1;i++){const a=c[i],b=c[i+1],n=Math.max(3,Math.round(Math.hypot(a.x-b.x,a.z-b.z)/.24));for(let j=1;j<n;j++){const u=j/n;W.senda.push([a.x+(b.x-a.x)*u,Math.max(a.y,b.y)+.12+Math.sin(u*Math.PI)*.25,a.z+(b.z-a.z)*u,pasado(l[i])])}}}
function elegirNivel(l){nodo=l;for(const q of W.nodos){q.e.setAttribute('aria-pressed',q.l===l);if(q.l===l)viajarA('n'+l.id,q.c)}ficha()}
$('nodos').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;const l=W.nodos[b.dataset.n].l;if(l===nodo)abrir(conDif(l));else{pip(520,.08);elegirNivel(l)}};
const pasar=d=>{const lista=DON==='prov'?nivelesDe(W.sel):PASEO,i=lista.indexOf(DON==='prov'?nodo:W.sel),q=lista[(i+d+lista.length)%lista.length];DON==='prov'?elegirNivel(q):elegirProv(q)};
const volver=()=>DON==='jugar'?casa('prov'):ir(DON==='prov'?'mapa':'inicio');
addEventListener('keydown',e=>{if(modo!=='casa'||!$('apr').hidden||!$('per').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const enB=e.target.closest&&e.target.closest('button,a');
 if(DON==='inicio'){if(e.key==='Enter'&&!enB)ir('mapa');return}
 if(e.key==='Escape')volver();else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){pasar(e.key==='ArrowRight'?1:-1);if(enB)document.activeElement.blur();e.preventDefault()}else if(e.key==='Enter'&&!enB){if(DON==='prov')abrir(conDif(nodo));else if(nivelesDe(W.sel).length)ir('prov');e.preventDefault()}});
$('bhome').onclick=volver;$('bson').onclick=()=>{DBS.mudo=!DBS.mudo;guardar();icSon()};$('bapr').onclick=()=>aprende(leccionDe());$('bper').onclick=()=>personajes();
$('bmas').onclick=()=>zoom(.75);$('bmen').onclick=()=>zoom(1.33);$('btod').onclick=()=>{cam.zm=1;mirar()};
// ---------- dentro del nivel: qué hay que lograr, siempre a la vista
function mision(){arriba();$('mis').hidden=false;$('mis').innerHTML=`<p>🎯 ${esc(nom(metaDe(L)))}</p>${L.dif?'':chips(L)}`}
// ---------- fotos: se toman con el mismo motor 3D
const FP={},CARA={},CARITA={};
function fotoDe(w,h,dib){const k=Math.min(cv.width/w,cv.height/h),a=document.createElement('canvas');a.width=w;a.height=h;const g={...cam,t:[...cam.t]};dib(k*h/cv.height,k*w/cv.width);a.getContext('2d').drawImage(cv,(cv.width-w*k)/2,(cv.height-h*k)/2,w*k,h*k,0,0,w,h);Object.assign(cam,g);return a.toDataURL('image/jpeg',.86)}
// Retratos de cerca, sin nada más alrededor: toma los que faltan, hasta n. Primero, las caras de quienes juegan
const faltan=()=>[quien(0),quien(1),...PERS].map(P=>[P,CARITA,.77,1.12]).concat(PERS.map(P=>[P,CARA,.6,1.95])).filter(([P,o])=>!o[P.id]);
function caras(n=99){const fa=faltan().slice(0,n);if(!fa.length)return;const W0=W,n0=R.nub?R.nub.n:0,st={};for(const k in R.st){st[k]=R.st[k].n;R.st[k].n=0}if(R.nub)R.nub.n=0;W={ho:[0,0],L:{th:'mapa'}};const l0=LIG;LIG=null;
 for(const[P,o,y,d]of fa)o[P.id]=fotoDe(176,176,q=>{DB.clear();const u=M.t(0,0,0,.12);P.robot===undefined?nino(DB,u,{happy:0,arm:.1},P):kipu(DB,()=>{},u,{},P.robot);DB.up(R.dy);Object.assign(cam,{t:[0,y,0],dist:d/q,yaw:0,pit:.1,sx:0,sy:0});render('mapa',[],2,0)});
 W=W0;LIG=l0;for(const k in st)R.st[k].n=st[k];if(R.nub)R.nub.n=n0;W.vis=''}
// Una provincia por cuadro, para no detener el juego
function fotoProv(time){if(faltan().length)return caras(1);const p=PROVS.find(p=>!FP[p.id]);if(!p||!W.lista)return;const S=SITIO[p.id];DB.clear();DB.up(R.dy);FP[p.id]=fotoDe(192,128,q=>{Object.assign(cam,{t:[S.mx,S.c.y,S.mz],dist:Math.max(8,S.r*3.1+1.5)/q,yaw:0,pit:.72,sx:0,sy:0});LIG=LIGERO;camara();SB.recortar(R.st,cam.vp,cam.as,cv.clientHeight/2/cam.fy,1.5);render('mapa',[],Math.max(9,S.r*2),time)});W.vis='';for(const e of document.querySelectorAll(`[data-fp="${p.id}"]`))e.src=FP[p.id]}
// ---------- personajes
let puesto=0;
function personajes(){caras();const d=$('per'),P=[quien(0),quien(1)];d.hidden=false;d.firstElementChild.innerHTML=`<header><h2>🎨 Mis personajes</h2><button class="pri" data-ok>Listo</button></header><div class="pue">${[0,1].map(i=>`<button data-pu="${i}" aria-pressed="${i===puesto}" style="--c:var(--${i?'sis':'kip'})"><img alt="" src="${CARA[P[i].id]||''}"><span><small>Jugador ${i+1} · ${i?'azul':'rojo'}</small><b>${P[i].n}</b><small>${P[i].de}</small></span></button>`).join('')}</div><p>Elige quién juega en el puesto <b>${puesto?'azul':'rojo'}</b>:</p><div class="gen">${PERS.map((q,k)=>{const j=P.indexOf(q);return`<button data-q="${k}" class="${j<0?'':'j'+j}" aria-pressed="${j===puesto}"><img alt="" src="${CARA[q.id]||''}"><b>${q.n}</b><small>${q.de}</small></button>`}).join('')}</div>`}
$('per').onclick=e=>{const b=e.target.closest('button');if(!b){if(e.target===$('per'))cerrarPer();return}const d=b.dataset;if('ok'in d)return cerrarPer();
 if(d.pu)puesto=+d.pu;if(d.q){const k=+d.q,p=[...(DBS.per||[0,1])];if(p[1-puesto]===k)p[1-puesto]=p[puesto];p[puesto]=k;DBS.per=p;guardar();ponNombres();SON.re();if(modo==='jugar'){mision();pintar();linea()}else if(DON!=='inicio')ficha();caraTabs()}
 personajes();const f=$('per').querySelector(d.q?`[data-q="${d.q}"]`:`[data-pu="${puesto}"]`);if(f)f.focus()};
const cerrarPer=()=>{$('per').hidden=true},caraTabs=()=>{for(const i of[0,1])$('t'+i).querySelector('img').src=CARITA[quien(i).id]||''};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('per').hidden){cerrarPer();e.stopImmediatePropagation()}},true);
// En la página publicada se puede volver a la portada de juegos
const PUBLICO=/^https?:$/.test(location.protocol)&&location.pathname.includes('/kipu-ecuador/dist/');
function arrancar(){if(!DBS.per||DBS.per.length!==2||DBS.per.some(k=>!PERS[k])||DBS.per[0]===DBS.per[1])DBS.per=[0,1];ponNombres();
 if(!gl){$('wl').innerHTML='<h1>Kipu y Sisa por el Ecuador</h1><p>Este navegador no puede mostrar gráficos 3D (WebGL2). Actualízalo o activa la aceleración por hardware.</p>';return}
 initGL();icSon();vel();casa();boton();caras(2);caraTabs();new ResizeObserver(medir).observe(cv);requestAnimationFrame(bucle);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();roto=true});cv.addEventListener('webglcontextrestored',()=>{initGL();W.mapa?casa(DON):armar(W.S);roto=false;requestAnimationFrame(bucle)})}
