// Cada nivel gana con su solución y no gana cuando falta un robot o el concepto.
const T=require('./cargar.js');let mal=0;const ok=(c,t)=>{console.log((c?'  bien  ':'  MAL   ')+t);if(!c)mal++};
// Robot de prueba: aprieta las teclas programadas para seguir una lista de pasos
function jugar(L,progs,bots,seg=60,vi=0){const S=T.nuevo(L,vi);T.iniciarTecla(S,progs);const e=[0,0].map(()=>({i:0,n:0,sube:0}));
 const tec=[['KeyD','KeyA','KeyW','KeyS','Space','KeyE'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','KeyP']];
 for(let f=0;f<seg*60;f++){S.teclas.clear();S.bots.forEach((b,i)=>{const P=bots[i]||[],q=e[i];if(q.i>=P.length)return;const[k,a,c]=P.slice(q.i,q.i+3),K=tec[i];q.n++;const sig=()=>{q.i+=3;q.n=0};
   const ir=()=>{const dx=a-b.x,dz=c-b.z;if(Math.abs(dx)>.07)S.teclas.add(dx>0?K[0]:K[1]);if(Math.abs(dz)>.07)S.teclas.add(dz<0?K[2]:K[3]);return Math.abs(dx)<=.07&&Math.abs(dz)<=.07};
   if(k==='ir'){if(ir())sig()}
   else if(k==='salta'){if(!q.sube){S.teclas.add(K[4]);if(b.suelo)q.v=1;else if(q.v)q.sube=1}if(ir()&&b.suelo&&q.sube){q.sube=q.v=0;sig()}}
   else if(k==='coge'){S.teclas.add(K[5]);if(q.n>3)sig()}
   else if(k==='abre'){if(S.open[a])sig()}
   else if(k==='pasa'){if(S.bots[1-i].x>a)sig()}
   else if(k==='tecla'){if(q.n<=2)S.teclas.add(a);if(q.n>8)sig()}
   else if(k==='cierra'){if(!S.open[a])sig()}
   else if(k==='sube'){if(S.bots[1-i].y>a)sig()}
   else if(k==='balsa'){if(S.bal.lado===a&&!S.bal.mov&&q.n>10)sig()}
   else if(k==='hasta'){const[ej,v]=c,s=q.s0??(q.s0=Math.sign(v-b[ej])||1);if((v-b[ej])*s>.05)S.teclas.add(a);else{q.s0=undefined;sig()}}
   else if(k==='espera'){if(q.n>a)sig()}});
  if(T.pasoTecla(S))return{r:'win',S,t:S.t}}return{r:'no',S}}
for(const L of T.NIVELES){console.log(L.id,L.n);
 if(L.modo==='auto'){L.v.forEach((v,i)=>{const r=T.simular(L,L.sol,i);ok(r.r==='win'&&r.S.got.size===r.S.tot,`gana la versión ${i+1} en ${r.S.turno} turnos (límite ${v.lim}), piezas ${r.S.got.size}/${r.S.tot} ${r.r}`)});
  const gana=p=>L.v.every((v,i)=>T.simular(L,p,i).r==='win');
  ok(!gana([L.sol[0],[]]),'no gana con Sisa quieta');ok(!gana([[],L.sol[1]]),'no gana con Kipu quieto')}
 else{for(let i=1;i<L.v.length;i++){const r=jugar(L,L.sol,L.bot,60,i);ok(r.r==='win'&&r.S.got.size===r.S.tot,`gana el camino ${i+1} en ${(r.t||0).toFixed(1)} s ${r.r==='win'?'':JSON.stringify(r.S.bots.map(b=>[b.x,b.y,b.z].map(q=>+q.toFixed(2))))}`)}
  const r=jugar(L,L.sol,L.bot);ok(r.r==='win'&&r.S.got.size===r.S.tot,`gana jugando con las teclas en ${(r.t||0).toFixed(1)} s, piezas ${r.S.got.size}/${r.S.tot} ${r.r==='win'?'':JSON.stringify(r.S.bots.map(b=>[b.x,b.y,b.z].map(q=>+q.toFixed(2))))}`);
  ok(jugar(L,[L.sol[0],[]],L.bot,30).r!=='win','no gana con Sisa sin programa');ok(jugar(L,[[],L.sol[1]],L.bot,30).r!=='win','no gana con Kipu sin programa')}}
const NOM=['Kipu','Sisa'],N=id=>T.NIVELES.find(l=>l.id===id),{G,V,av,en,es,HQ,K,sa}=T;
console.log('El concepto es necesario');
{let g=0;for(let n=1;n<=30;n++)for(let m=1;m<=30;m++)if(N('n2').v.every((v,i)=>T.simular(N('n2'),[[G(av(2),es(n),av(4))],[G(av(4),es(m),av(2))]],i).r==='win'))g++;ok(!g,'n2: 900 combinaciones de «esperar» sin mensajes no ganan')}
{let g=0;for(let a=1;a<9;a++)for(let b=1;b<9;b++)for(let c=1;c<9;c++)for(let d=1;d<9;d++)if(N('n3').v.every((v,i)=>T.simular(N('n3'),[[G(av(a)),V('listo',av(b),en('ya'))],[G(av(c),en('listo')),V('ya',av(d))]],i).r==='win'))g++;ok(!g,'n3: 4096 programas con pasos contados no ganan')}
{const flojo=T.TODO.map(p=>p.map(h=>h.b[0].t==='sa'?K(h.k,sa(3)):h));ok(jugar(N('c2'),flojo,N('c2').bot,30).r!=='win','c2: con la fuerza de fábrica (3) no se sube');
 ok(jugar(N('c4'),T.TODO,[['ir',1,2],N('c4').bot[1]],30).r!=='win','c4: sin subirse al compañero no se alcanza el muro')}
{const L=N('i1'),{ab,ce}=T,g=[[ab()],[ab(),ce()],[ce(),ab()],[ab(),es(1),ce()]].map(b=>jugar(L,[[K('KeyE',...b)],L.sol[1]],L.bot,15).r);ok(!g.includes('win'),'i1: no gana sin «esperar» ni con 1 segundo');}
{const L=N('i3'),{jb}=T,tec=L.sol.map((p,i)=>p.map(h=>h.t==='K'&&h.b[0].t==='en'?K(h.k,jb()):h)),L2={...L,bot:L.bot};
 ok(jugar(L,tec,L2.bot,30).r!=='win','i3: la polea no obedece a una tecla');ok(jugar(L,[L.sol[0],L.sol[1].filter(h=>h.t!=='V')],L.bot,30).r!=='win','i3: enviarse el mensaje a uno mismo no sirve')}
{const L=N('i3'),S=T.nuevo(L);T.iniciarTecla(S,L.sol);const b=S.bots[1];Object.assign(b,{x:1,z:0});S.teclas.add('KeyQ');for(let f=0;f<20;f++)T.pasoTecla(S);S.teclas.clear();const x1=S.bal.x;b.z=1;for(let f=0;f<60;f++)T.pasoTecla(S);const x2=S.bal.x;b.z=0;for(let f=0;f<300;f++)T.pasoTecla(S);
 ok(x1>2&&Math.abs(x2-x1)<.05&&S.bal.x>5.9,'i3: la balsa se detiene si sueltan la polea y sigue al volver')}
{const L=N('i4');ok(jugar(L,L.sol.map(p=>p.filter(h=>h.m!=='ya crucé')),L.bot,30).r!=='win','i4: con un solo mensaje no se pasa')}
// Lago de i5: nadie lo cruza de un salto, ni desde el muro ni desde la balsa parada
{const L=N('i5');let g=0;for(const[x,y,z]of[[2.7,.5,1],[2.7,2.5,0],[3.4,.5,2],[2.7,1.45,3]])for(let c=0;c<14;c+=1){const S=T.nuevo(L);T.iniciarTecla(S,[T.TODO[0].map(h=>h.b[0].t==='mv'?K(h.k,{...h.b[0],n:8}):h),[]]);const b=S.bots[0];Object.assign(b,{x,y,z});for(let f=0;f<120;f++){S.teclas.clear();S.teclas.add('KeyD');if(f>=c)S.teclas.add('Space');T.pasoTecla(S);if(b.x>9.3){g++;break}}}ok(!g,'i5: el lago no se cruza saltando')}
// c5: por abajo no se llega a la base de Sisa sin el puente
{const L=N('c5');let g=0;for(const x of[4,5,6,7,8,9,10])for(let c=0;c<30;c+=3){const S=T.nuevo(L);T.iniciarTecla(S,T.TODO);const b=S.bots[1];Object.assign(b,{x,z:2,y:x===4?1.5:x===7||x===8?1:.5});for(let f=0;f<90;f++){S.teclas.clear();S.teclas.add('ArrowUp');if(f>=c)S.teclas.add('ArrowRight');S.teclas.add('Enter');T.pasoTecla(S);if(b.z<.6&&b.x>8.4&&b.suelo){g++;break}}}ok(!g,'c5: Sisa no llega sola desde abajo')}
// s1: con un bloque por tecla faltan acciones; y sin fuerza no se sube
{const L=N('s1'),uno=[T.mv('der',5),T.mv('fon',5),T.mv('fre',5),sa(8),T.re()];let g=0;for(const a of uno)for(const b of uno){const r=jugar(L,[[K('KeyD',a),K('KeyE',b)],L.sol[1]],L.bot,12);if(r.r==='win')g++;const q=jugar(L,[L.sol[0],[K('ArrowRight',a),K('Enter',b)]],L.bot,12);if(q.r==='win')g++}ok(!g,'s1: 50 programas de un bloque por tecla no ganan');
 const f=n=>jugar(L,L.sol.map(p=>p.map(h=>({...h,b:h.b.map(x=>x.t==='sa'?sa(n):x)}))),L.bot,20).r;ok(f(6)!=='win'&&f(7)==='win','s1: fuerza 6 no alcanza y 7 sí')}
// Aprende de Carchi: el simulador dice lo mismo que el juego
{const src=require('fs').readFileSync(__dirname+'/../src/js/50-aprende.js','utf8'),al=new Function(src.match(/const alcanza=.*/)[0]+'return alcanza')();let mal2=0;for(const[alt,h]of[[2,.5],[3,1],[5,2]])for(let n=1;n<=8;n++){const S=T.nuevo({v:[{m:`1K 1 ${alt} ${alt}/1S . . .`}]});T.iniciarTecla(S,[[K('KeyD',sa(n),T.mv('der',5))],[]]);S.teclas.add('KeyD');for(let i=0;i<150&&S.bots[0].x<2.6;i++)T.pasoTecla(S);if((S.bots[0].x>=2.5)!==al(n,h))mal2++}ok(!mal2,'Aprende de Carchi: las 24 combinaciones de fuerza y altura coinciden con el juego')}
// Pichincha: hace falta «repetir», y con el número justo
{const cam=(p,f)=>p.map(q=>q.map(function m(n){const r={...n};if(n.b)r.b=n.b.flatMap(x=>f(m(x)));return r})),sol=id=>N(id).sol,ju=(id,p,s=20)=>jugar(N(id),p,N(id).bot,s).r;
 for(const id of['p1','p2','p3','p4','p5','d1']){const L=N(id),n=(l,t)=>l.reduce((a,x)=>a+(x.t===t)+n(x.b||[],t),0);
  ok(L.sol.every(p=>Object.entries(L.tope).every(([t,m])=>n(p,t)<=m)),`${id}: la solución cabe en la mochila`);
  ok(ju(id,cam(sol(id),x=>x.t==='R'?x.b:[x]))!=='win',`${id}: sin repetir no se gana`);
  ok(ju(id,cam(sol(id),x=>x.t==='R'?[{...x,n:x.n-1}]:[x]))!=='win',`${id}: con una repetición menos no se gana`);
  // toda la mochila de vueltas en fila, sin «repetir»
  if(L.tope.gm)ok(ju(id,cam(sol(id),x=>x.t==='R'&&x.b[0].t==='gm'?Array(L.tope.gm).fill(x.b[0]):[x]))!=='win',`${id}: con las vueltas en fila no alcanza`)}
 // aplastar la tecla muchas veces no suma vueltas: cada programa cuenta las suyas
 {const L=N('p1'),S=T.nuevo(L);T.iniciarTecla(S,[[K('KeyQ',T.gm(),T.gm())],[]]);S.bots[0].x=2;let v=0;for(let f=0;f<1200;f++){S.teclas.clear();if(f%50<5)S.teclas.add('KeyQ');T.pasoTecla(S);v+=S.ev.filter(e=>e[0]==='vuelta').length}ok(v>30&&!S.open[0],`p1: ${v} vueltas en toques sueltos no abren la reja`)}
 {const L=N('p4'),p=sol('p4'),q=[[K('KeyE',T.Re(8,T.gm(),en('listo'))),p[0][1]],p[1]];ok(ju('p4',q)!=='win','p4: con el mensaje adentro, Sisa se cae')}
 for(const id of['p3','p5'])ok(ju(id,sol(id).map(p=>p.map(h=>h.t==='V'?K('KeyE',...h.b):h)),40)!=='win',`${id}: la rueda no obedece a una tecla`);
 for(const id of['p2','p4','d1'])for(const k of[2,3])ok(ju(id,cam(sol(id),x=>x.t==='sa'?[sa(k)]:[x]))!=='win',`${id}: con fuerza ${k} no se sube`)}
// Cotopaxi: ningún programa sin preguntas sirve para los tres caminos
{const{pa,sl,pi,Re,SN,Si}=T,todos=(L,p,s=25)=>L.v.every((v,i)=>jugar(L,p,L.bot,s,i).r==='win'),D='der';
 // todas las filas de hasta 4 bloques, en una tecla. Se prueba cada robot con su compañero bien programado
 for(const[id,B]of[['k1',[pa(D),pi(D)]],['k2',[pa(D),sl(D)]]]){const L=N(id);let filas=[[]],n=0,g=0;for(let k=1;k<=4;k++){filas=filas.flatMap(f=>B.map(b=>[...f,b]));for(const f of filas)for(const i of[0,1]){if(Object.entries(L.tope||{}).some(([t,m])=>f.filter(b=>b.t===t).length>m))continue;n++;const p=[...L.sol];p[i]=[K(L.teclas[i][0],...f)];if(todos(L,p))g++}}ok(!g,`${id}: ${n} programas sin «si» no ganan los tres caminos`)}
 const L3=N('k3'),L4=N('k4'),L5=N('k5'),LR=N('r1');
 {let n=0,g=0;for(const a of[[pa(D)],[sl(D)],[pa(D),sl(D)],[sl(D),pa(D)]])for(let k=3;k<=12;k++){n++;if(todos(L3,[[K('KeyE',en('listo'),Re(k,...a))],L3.sol[1]]))g++}for(const a of[[pa(D)],[pi(D),pa(D)],[pa(D),pi(D)]])for(let k=3;k<=12;k++){n++;if(todos(L3,[L3.sol[0],[V('listo',Re(k,...a))]]))g++}ok(!g,`k3: ${n} programas con «repetir» y sin «si» no ganan`)}
 ok(!todos(L3,[[K('KeyE',...L3.sol[0][0].b.slice(1),en('listo'))],L3.sol[1]]),'k3: avisar al final no sirve, la cuerda frena a Kipu');
 ok(!todos(L3,[[K('KeyE',en('listo'),SN('grieta',D,[sl(D)],[pa(D)]))],L3.sol[1]]),'k3: preguntar una sola vez no alcanza');
 for(const k of[6,8])ok(!todos(L4,L4.sol.map(p=>p.map(h=>({...h,b:h.b.map(b=>b.t==='R'?{...b,n:k}:b)})))),`k4: con ${k} pasos no se llega`);
 ok(!todos(L4,[L4.sol[0],[K('KeyP',en('listo'),L4.sol[1][0].b[0])]]),'k4: si avisa antes de la placa, Kipu se pierde');
 {let g=0;for(let m=0;m<128;m++){const f=q=>[...Array(7)].map((_,i)=>pa(m>>i&1?q:D));if(todos(L4,[L4.sol[0],[K('KeyP',...f('fre'),en('listo'))]])||todos(L4,[[V('listo',...f('fon'))],L4.sol[1]]))g++}ok(!g,'k4: ninguno de los 128 caminos fijos sirve para los tres senderos')}
 const sol5=x=>L5.sol.map(p=>p.map(h=>({...h,b:h.b.map(b=>b.t==='R'&&b.n===8?{...b,b:x}:b)})));
 ok(!todos(L5,sol5([SN('grieta',D,[sl(D)],[pa(D)])])),'k5: sin preguntar por el hielo no se gana');ok(!todos(L5,sol5([Si('hielo',D,pi(D)),pa(D)])),'k5: sin preguntar por la grieta no se gana');ok(!todos(L5,sol5([SN('grieta',D,[sl(D)],[pi(D),pa(D)])])),'k5: picar siempre no sirve');
 const solR=(...x)=>LR.sol.map(p=>p.map(h=>({...h,b:h.b.map(b=>b.t==='R'?{...b,b:x}:b)})));const paso=SN('grieta',D,[sl(D)],[pa(D)]);
 ok(!todos(LR,solR(paso,T.re())),'r1: cosechar sin mirar corta una verde');ok(!todos(LR,solR(paso)),'r1: sin cosechar no se gana');ok(!todos(LR,[[K('KeyE',en('listo'),LR.sol[0][0].b[0])],LR.sol[1]]),'r1: si avisa antes de la placa, Sisa no pasa');
 // la cuerda: nadie se aleja más de 3 y, si uno cae, regresa al último lugar firme
 {const L=N('k2'),S=T.nuevo(L);T.iniciarTecla(S,L.sol);let m=0,sal=0;for(let f=0;f<900;f++){S.teclas.clear();if(f%50<3)S.teclas.add('KeyD');T.pasoTecla(S);m=Math.max(m,Math.hypot(S.bots[0].x-S.bots[1].x,S.bots[0].z-S.bots[1].z))}ok(m<3.15&&S.bots[0].x<2.4,'k2: sin Sisa, Kipu no pasa de la segunda casilla');
  const Q=T.nuevo(L);T.iniciarTecla(Q,[[K('KeyD',pa(D))],[]]);for(let f=0;f<420;f++){Q.teclas.clear();if(f<300&&f%100<3)Q.teclas.add('KeyD');T.pasoTecla(Q);sal+=Q.ev.filter(e=>e[0]==='salva').length}ok(sal===2&&Math.abs(Q.bots[0].x-1)<.05&&Q.bots[0].suelo,`k2: cada vez que cae, la cuerda lo devuelve a la casilla firme (${sal} caídas)`)}}
// Tungurahua: con una sola pregunta, o cambiando «y» por «o», no alcanza
{const{pa,sl,At,Y,O,SiC,SNC,EH,so}=T,todos=(L,p,s=30)=>L.v.every((v,i)=>jugar(L,p,L.bot,s,i).r==='win'),
 // cambia cada pregunta doble del programa por f(pregunta)
 cambia=(p,f)=>p.map(h=>(function m(n){const r={...n};if(n.c&&n.c.op)r.c=f(n.c);if(n.b)r.b=n.b.map(m);if(n.e)r.e=n.e.map(m);return r})(h)),sola=c=>{const{op,c2,...a}=c;return a};
 for(const id of['t1','t2','t3','t4','t5','z1']){const L=N(id);for(const[t,f]of[['solo la primera pregunta',sola],['solo la segunda pregunta',c=>c.c2],['«y» por «o» y al revés',c=>({...c,op:c.op==='y'?'o':'y'})]])for(const i of[0,1]){const p=[...L.sol];p[i]=cambia(p[i],f);if(JSON.stringify(p[i])===JSON.stringify(L.sol[i]))continue;ok(!todos(L,p),`${id}: ${NOM[i]} con ${t} no gana`)}}
 for(const id of['t3','t5']){const L=N(id),q=n=>[L.sol[0],cambia(L.sol[1],c=>({...c,c2:{...c.c2,n}}))];ok(!todos(L,q(45)),`${id}: esperar viento menor que 45 la suelta con viento`);
  let g=0;for(let s=0;s<=14;s++){const sis=L.sol[1].map(h=>({...h,b:h.b.map((b,i)=>i===1?es(s):b)}));if(todos(L,[L.sol[0],sis]))g++}ok(!g,`${id}: esperar un tiempo fijo (0 a 14 s) no sirve`)}}
// Mundo automático, de Napo a Galápagos: ningún bloque sobra y nada se puede reemplazar por un número escrito
{const gana=(L,p)=>L.v.every((v,i)=>T.simular(L,p,i).r==='win'),cp=x=>JSON.parse(JSON.stringify(x));
 const hojas=(l,f)=>l.forEach((n,i)=>{f(l,i,n);for(const k of['b','e'])if(n[k])hojas(n[k],f)});
 for(const L of T.NIVELES.filter(l=>l.modo==='auto'&&!['n1','n2','n3'].includes(l.id))){
  // sin cada uno de sus bloques (en x3, sin el primer paso la lista lleva un 0 que no hace daño)
  let n=0,sobra=[];for(const i of[0,1]){let tot=0;hojas(L.sol[i],()=>tot++);for(let k=0;k<tot;k++){const p=cp(L.sol);let c=0,q=null;hojas(p[i],(l,j,x)=>{if(c++===k)q=[l,j,x]});if(q[2].t==='G'||q[2].t==='V'||q[2].t==='F')continue;q[0].splice(q[1],1);n++;if(gana(L,p)&&L.id+q[2].t!=='x3av')sobra.push(NOM[i]+' '+q[2].t)}}
  ok(!sobra.length,`${L.id}: no sobra ninguno de los ${n} bloques ${sobra.join(', ')}`);
  // cada número con nombre, cambiado por números fijos
  {let n=0,malos=[];for(const i of[0,1]){const sitios=p=>{const o=[];(function r(x){if(x&&typeof x==='object')for(const k in x){if('n a b'.includes(k)&&typeof x[k]==='string'&&k!=='')o.push([x,k]);r(x[k])}})(p);return o};const tot=sitios(cp(L.sol[i])).length;for(let k=0;k<tot;k++)for(let v=0;v<=40;v++){const p=cp(L.sol),[x,q]=sitios(p[i])[k],ant=x[q];x[q]=v;n++;if(gana(L,p))malos.push(`${NOM[i]} ${ant}→${v}`)}}
   if(n)ok(!malos.length,`${L.id}: ${n} programas con un número fijo no ganan ${malos.join(', ')}`)}
  if(L.max){ok(L.sol.every(p=>T.contar(p)<=L.max),`${L.id}: la solución cabe en ${L.max} bloques`);
   // sin repetir ni funciones, todo escrito en fila
   const fila=(P,l,e={})=>l.reduce((a,n)=>a+(n.t==='R'?(typeof n.n==='number'?n.n:e.n||1)*fila(P,n.b,e):n.t==='fn'?fila(P,P.find(h=>h.f===n.f).b,{n:typeof n.n==='number'?n.n:e.n}):n.t==='E'?1+Math.max(fila(P,n.b,e),fila(P,n.e,e)):1+(n.b?fila(P,n.b,e):0)),0);
   // (en h4 y g5, a Sisa le repite el trabajo cada mensaje)
   if(['orellana','guayas'].includes(L.pr))ok(L.sol['h4 g5'.includes(L.id)?'some':'every'](p=>p.filter(h=>h.t!=='F').reduce((a,h)=>a+1+fila(p,h.b),0)>L.max),`${L.id}: escrito en fila no cabe`)}}}
// Atajos: saltar por el costado de la reja con la mayor fuerza y velocidad
for(const[id,i,x0,z0,xm]of[['c3',0,3.2,0,4.6],['c3',1,2.2,2,3.6],['c4',0,2.2,3,3.6],['c4',0,2.2,4,3.6]]){const L=N(id),mv10=T.TODO.map(p=>p.map(h=>h.b[0].t==='mv'?K(h.k,{...h.b[0],n:8}):h)),k=i?['ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyD','KeyW','KeyS','Space'];let g=0,n=0;
 for(const lado of[1,2])for(let a=0;a<=40;a+=4)for(let c=8;c<=52;c+=4)for(let s=0;s<=12;s+=4){const S=T.nuevo(L);T.iniciarTecla(S,mv10);const b=S.bots[i];b.x=x0;b.z=z0;n++;for(let f=0;f<80;f++){S.teclas.clear();if(f>=s)S.teclas.add(k[3]);if(f<a)S.teclas.add(k[lado]);else if(f>=c)S.teclas.add(k[3-lado]);if(f>=a*.5)S.teclas.add(k[0]);T.pasoTecla(S);if(b.x>xm&&b.suelo){g++;break}}}
 ok(!g,`${id}: ${n} saltos no rodean la reja de ${i?'Sisa':'Kipu'}`)}
// Límite: el salto más fuerte, solo, contra el muro de «Hombros»
{const L=N('c4'),S=T.nuevo(L);T.iniciarTecla(S,T.TODO);let y=0;S.teclas.add('Space');for(let f=0;f<60;f++){T.pasoTecla(S);y=Math.max(y,S.bots[0].y)}ok(y<2.45&&y>1.6,`salto máximo ${y.toFixed(2)}, muro 2.50`)}
// Lo que ya saben viene listo: es parte de la solución, no alcanza para ganar y nada se practica de cero más de 3 veces
{console.log('Lo que ya saben viene listo');const cab=(a,b)=>{let j=0;return a.every(x=>{while(j<b.length&&!igual(x,b[j]))j++;return j++<b.length})},
  preg=(p,q)=>{if(!p||JSON.stringify(p)===JSON.stringify(q))return true;const{op,c2,...r}=q;return JSON.stringify(p)===JSON.stringify(r)},
  igual=(x,y)=>x.t===y.t&&['k','m','f','d','n','v'].every(k=>JSON.stringify(x[k])===JSON.stringify(y[k]))&&preg(x.c,y.c)&&cab(x.b||[],y.b||[])&&cab(x.e||[],y.e||[]);
 const cero={},malos=[],solos=[];
 for(const L of T.NIVELES){const p=T.listoDe(L);p.forEach((q,i)=>{if(!q.every(h=>L.sol[i].some(y=>igual(h,y))))malos.push(L.id)});
  const gana=L.modo==='auto'?L.v.every((v,i)=>T.simular(L,p,i).r==='win'):L.v.every((v,i)=>(r=>r.r==='win'&&r.S.got.size===r.S.tot)(jugar(L,p,L.bot,25,i)));if(gana)solos.push(L.id);
  if(!L.en)['mv','sa','re'].forEach(t=>[0,1].forEach(i=>{const c=l=>l.filter(h=>h.t==='K'&&h.b.length===1&&h.b[0].t===t).length;if(c(L.sol[i])>c(p[i]))(cero[t+i]=cero[t+i]||[]).push(L.id)}))}
 ok(!malos.length,'lo que viene listo es parte de la solución '+malos);ok(String(solos)==='c5','con lo que viene listo no se completa ningún nivel, salvo c5, que es para jugar: '+solos);
 ok(Object.values(cero).every(l=>l.length===2),'mover, saltar y recoger se programan de cero en 2 niveles: '+JSON.stringify(cero));
 // cada uno conserva su tecla y su número, y dos cosas nunca caen en la misma tecla
 const mio=[[K('KeyE',T.mv('der',7)),K('KeyA',T.mv('izq',7)),K('KeyW',T.mv('fon',7)),K('KeyS',T.mv('fre',7)),K('KeyD',T.re())],[]],tec=[['KeyD','KeyA','KeyW','KeyS','Space','KeyE','KeyQ'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','KeyP','KeyL']];
 const r=T.traer(N('c5'),[mio],tec);ok(r[0][0].k==='KeyE'&&r[0][0].b[0].n===7&&r[0].find(h=>h.b[0].t==='re').k==='KeyD'&&r[1].length===6,'cada uno conserva sus teclas y sus números');
 const cruz=T.traer(N('c5'),[[[K('KeyD',sa(6))],[]],mio],tec)[0].map(h=>h.k);ok(new Set(cruz).size===6,'dos cosas no caen en la misma tecla '+cruz)}
console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
