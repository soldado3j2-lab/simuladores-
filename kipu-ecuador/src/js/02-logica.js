"use strict";
// Reglas del juego, sin pantalla: las usan el juego y las pruebas.
const OBST='trwf',DX=[0,1,0,-1],DZ=[-1,0,1,0],NOMBRE=['Kipu','Sisa'],YH=h=>h*.5;
function leerMapa(m){return m.split('/').map(r=>r.trim().split(/\s+/).map(t=>{const q=/^(\d)(?:~(\d))?([a-zA-Z]?)$/.exec(t);return q?{h:+q[1],d:q[2]?+q[2]:0,o:q[3]}:null}))}
function nuevo(L,vi=0){const v=L.v[vi],G=leerMapa(v.m),S={L,v,vi,G,bots:[],open:[false,false],got:new Set,pila:{},num:{},nn:0,tec:[[],[]],ent:0,zona:{},pal:[false,false],roto:new Set,hoyo:new Set,visto:new Set,tot:0,turno:0,cap:!v.cap,msgs:[]};
 G.forEach((r,z)=>r.forEach((c,x)=>{if(!c)return;if(!c.o)return;const i='KSeiu'.indexOf(c.o)%2;if(i>=0)S.bots[i]={i,x,z,h:c.h,d:(L.d||[1,1])[i]};if(c.o===(L.meta||'b')||c.o==='V'||c.o==='P')S.tot++;
  if(c.o==='P')S.pila[x+','+z]=1;if(c.o==='d'&&v.num)S.num[x+','+z]=v.num[S.nn++]}));
 S.bots.forEach(b=>{b.va={};b.li=[];b.lleva=0});/*SOL*/if(L.modo==='auto'&&!v.lim)v.lim=limite(L,vi);/*FIN-SOL*/ponerBalsa(S);return S}
// Turnos que se dan si el nivel no dice cuántos: los de la solución y un poco más
/*SOL*/function limite(L,vi){const v=L.v[vi];v.lim=600;const n=simular(L,L.sol,vi).S.turno;v.lim=0;return Math.ceil(n*1.3)+6}/*FIN-SOL*/
const celda=(S,x,z)=>S.G[z]&&S.G[z][x]||null;
const canal=o=>'hmpcneigu'.includes(o)?0:1,esReja=o=>!!o&&'mMnN'.includes(o),pasable=(S,o)=>'nN'.includes(o)?!S.open[canal(o)]:S.open[canal(o)],AGUA='oaA';
const placa=c=>!!c&&(c.o==='p'||c.o==='q');
const enBase=(S,b,x=b.x,z=b.z)=>{const c=celda(S,x,z);return !!c&&(c.o==='ks'[b.i]||c.o==='ei'[b.i]||b.i===1&&c.o==='v')};
// Lo que mide un sensor en el modo con mando. grieta: adelante no hay piso · hielo: hay un bloque de hielo · madura: está sobre una mazorca madura
const clave=(x,z)=>x+','+z,enMuelle=(S,x,z)=>!!S.bal&&!S.bal.mov&&Math.abs(S.bal.x-x)<.02&&Math.abs(S.bal.z-z)<.02,hueco=(S,x,z)=>{const c=celda(S,x,z);return !c||c.o==='x'||S.hoyo.has(clave(x,z))||!!c.o&&(AGUA.includes(c.o)&&!enMuelle(S,x,z)||'hH'.includes(c.o)&&!S.open[canal(c.o)])};
const hayHielo=(S,x,z)=>{const c=celda(S,x,z);return !!c&&c.o==='z'&&!S.roto.has(clave(x,z))};
// gusano: esa fruta tiene gusano · lava: adelante hay lava (o un caimán) · reja: adelante hay una reja cerrada · cargada: su compañero está en la tarabita · viento: es menor que n
// Una pregunta puede llevar otra: c.op es 'y' u 'o', y c.c2 la segunda
const AQUI=['madura','gusano','cargada','viento'];
function mira(S,b,c,calla){const x=Math.round(b.x),z=Math.round(b.z),[dx,dz]=DIR[c.d||'der'],aq=AQUI.includes(c.s),X=aq?x:x+dx,Z=aq?z:z+dz,q=celda(S,X,Z),fr=!!q&&'bBWU'.includes(q.o||'-')&&!S.got.has(clave(X,Z)),
 r={grieta:()=>hueco(S,X,Z)||!!(S.L.tar&&b.sobre&&b.sobre.mov),hielo:()=>hayHielo(S,X,Z),madura:()=>fr&&'bW'.includes(q.o),gusano:()=>fr&&'WU'.includes(q.o),lava:()=>!!q&&q.o==='L',reja:()=>!!q&&esReja(q.o)&&!pasable(S,q.o),cargada:()=>!!S.bal&&!S.bal.mov&&S.bots[1-b.i].sobre===S.bal&&Math.abs(S.bots[1-b.i].x-S.bal.x)<.05,viento:()=>S.viento<c.n}[c.s]();
 if(c.s==='grieta'&&r)S.visto.add(clave(X,Z));if(!calla)S.ev.push(['mide',b.i,X,Z,r]);const v=r!==!!c.no;if(!c.op)return v;const w=mira(S,b,c.c2,calla);return c.op==='y'?v&&w:v||w}
const contar=l=>l.reduce((a,n)=>a+1+contar(n.b||[])+contar(n.e||[]),0);

// ---------- Modo automático: un turno = una acción por personaje ----------
const pisos=(S,c)=>{if(!c||c.o&&AGUA.includes(c.o))return[];const p=[];if(!('hH'.includes(c.o)&&c.o)||S.open[canal(c.o)])if(!c.d||c.d-c.h>=3)p.push(c.h);if(c.d)p.push(c.d);return p};
const cerrada=(S,c)=>c&&c.o&&((OBST.includes(c.o))||esReja(c.o)&&!pasable(S,c.o));
const SENS={
 piso(S,b){return pisos(S,celda(S,b.x+DX[b.d],b.z+DZ[b.d])).includes(b.h)},
 pared(S,b){const c=celda(S,b.x+DX[b.d],b.z+DZ[b.d]);return !!c&&(!!cerrada(S,c)||c.h>b.h)},
 base(S,b){return enBase(S,b)},placa(S,b){return placa(celda(S,b.x,b.z))},
 pieza(S,b){const c=celda(S,b.x,b.z),k=clave(b.x,b.z);return !!c&&(c.o==='b'&&!S.got.has(k)||(S.pila[k]||0)>0)},letrero(S,b){return clave(b.x,b.z) in S.num},destino(S,b){const c=celda(S,b.x,b.z);return !!c&&'XZ'.includes(c.o||'-')},teclado(S,b){const c=celda(S,b.x,b.z);return !!c&&'TY'.includes(c.o||'-')},
 cmp(S,b,c,q){const x=valor(S,b,q,c.a),y=valor(S,b,q,c.b);return c.q==='<'?x<y:c.q==='>'?x>y:x===y}};
const pregunta=(S,b,c,q)=>SENS[c.s](S,b,c,q)!==!!c.no;
// Un número puede ser fijo, un nombre (variable, letrero, dato, n, elemento, largo) o una cuenta {a,op,b}
// q: lo que solo existe dentro del programa que corre: dato del mensaje, n de la función y elemento de la lista
function valor(S,b,q,x){if(typeof x==='number')return x;if(x&&typeof x==='object'){const m=valor(S,b,q,x.a),n=valor(S,b,q,x.b);return x.op==='-'?m-n:x.op==='*'?m*n:m+n}
 return x==='letrero'?S.num[clave(b.x,b.z)]||0:x==='dato'?q.dato||0:x==='n'?q.n||0:x==='elemento'?q.el||0:x==='largo'?b.li.length:b.va[x]||0}
const veces=(S,b,q,x)=>Math.max(0,Math.min(60,valor(S,b,q,x)));
function* correr(l,S,b,q){for(const n of l){
 if(n.t==='R')for(let i=0,m=veces(S,b,q,n.n);i<m;i++){yield{k:'v',n};yield*correr(n.b,S,b,q)}
 else if(n.t==='H')while(!pregunta(S,b,n.c,q)){yield{k:'v',n};yield*correr(n.b,S,b,q)}
 else if(n.t==='I'||n.t==='E'){yield{k:'v',n};if(pregunta(S,b,n.c,q))yield*correr(n.b,S,b,q);else if(n.e)yield*correr(n.e,S,b,q)}
 else if(n.t==='P')for(const el of[...b.li]){yield{k:'v',n};yield*correr(n.b,S,b,{...q,el})}
 else if(n.t==='fn'){yield{k:'v',n};const F=S.progs[b.i].find(h=>h.t==='F'&&h.f===n.f);if(F&&(q.prof||0)<12)yield*correr(F.b,S,b,{...q,n:n.n===undefined?0:valor(S,b,q,n.n),prof:(q.prof||0)+1})}
 // las cuentas no gastan turno
 else if(n.t==='va'||n.t==='su'){b.va[n.v]=valor(S,b,q,n.n)+(n.t==='su'?b.va[n.v]||0:0);yield{k:'v',n}}
 else if(n.t==='vl'){b.li=[];yield{k:'v',n}}
 else if(n.t==='ag'){if(b.li.length<30)b.li.push(valor(S,b,q,n.n));yield{k:'v',n}}
 else if(n.t==='tc'||n.t==='ex')yield{k:n.t,n,x:valor(S,b,q,n.n)};
 else if(n.t==='av'||n.t==='es')for(let i=0,m=veces(S,b,q,n.n);i<m;i++)yield{k:n.t,n};
 else yield{k:n.t,n}}}
function iniciarAuto(S,progs){S.hilos=progs.map((p,i)=>p.filter(h=>h.t==='G').map(h=>({g:correr(h.b,S,S.bots[i],{}),h})));S.progs=progs;S.linea=[[],[]]}
// Hace un turno. Devuelve qué hizo cada uno y si terminó: 'win', 'fall', 'fin', 'lim'
function turnoAuto(S){S.turno++;if(S.v.cap&&S.turno>=S.v.cap)S.cap=true;const ev=[],env=[];
 // mensajes del turno anterior
 // (nadie se escucha a sí mismo; si está ocupado, el mensaje espera su turno)
 for(const{m,de,x}of S.msgs)S.progs.forEach((p,i)=>i!==de&&p.forEach(h=>{if(h.t==='V'&&h.m===m&&S.hilos[i].length<12){if(Array.isArray(x))S.bots[i].li=[...x];S.hilos[i].push({g:correr(h.b,S,S.bots[i],{dato:Array.isArray(x)?0:x}),h})}}));S.msgs=[];
 let activo=false;
 S.bots.forEach((b,i)=>{let a=null;if(b.pend){a=b.pend;b.pend=null}else for(let j=0;j<S.hilos[i].length&&!a;){let q,v=0;const H=S.hilos[i][j];do q=H.g.next();while(!q.done&&q.value.k==='v'&&++v<60);if(q.done)S.hilos[i].splice(j,1);else a=q.value}
  const e={i,k:a?a.k:'',n:a&&a.n,x:b.x,z:b.z,h:b.h,d:b.d,tx:b.x,tz:b.z,th:b.h,td:b.d,res:'ok'};ev.push(e);if(!a)return;activo=true;
  if(a.k==='gi')b.d=(b.d+3)%4;else if(a.k==='gd')b.d=(b.d+1)%4;
  else if(a.k==='av'||a.k==='sj'){const x=b.x+DX[b.d],z=b.z+DZ[b.d],c=celda(S,x,z),o=S.bots[1-i],P=pisos(S,c);
   if(o.x===x&&o.z===z&&o.h===b.h||c&&c.o==='y'&&!S.cap){e.res='espera';b.pend=a}
   else if(cerrada(S,c))e.res='choca';
   else{const h=a.k==='av'?P.find(q=>q===b.h):P.find(q=>Math.abs(q-b.h)===1)??P.find(q=>q===b.h);
    if(h===undefined){if(c&&P.length&&P[0]>b.h)e.res='choca';else if(c&&P.length&&b.h-P[0]===1)e.res='choca';else e.res='cae'}
    else{b.h=h}
    if(e.res!=='choca'){b.x=x;b.z=z}}
   e.qx=x;e.qz=z}
  else if(a.k==='re'){const id=b.x+','+b.z,c=celda(S,b.x,b.z);if(c&&c.o==='b'&&!S.got.has(id))S.got.add(id);else e.res='nada'}
  else if(a.k==='po'){const id=b.x+','+b.z,c=celda(S,b.x,b.z);if(c&&c.o==='V'&&!S.got.has(id))S.got.add(id);else e.res='nada'}
  // tomar y dejar: una carga a la vez. Se deja en la plataforma (X) o en el destino (Z)
  else if(a.k==='to'){const id=b.x+','+b.z;if(!b.lleva&&S.pila[id]>0){S.pila[id]--;b.lleva=1}else e.res='nada'}
  else if(a.k==='de'){const id=b.x+','+b.z,c=celda(S,b.x,b.z);if(b.lleva&&c&&'XZ'.includes(c.o||'-')&&!(S.L.cabe&&c.o==='Z'&&S.zona[id])){b.lleva=0;if(c.o==='Z'){S.got.add('e'+S.ent++);S.zona[id]=(S.zona[id]||0)+1}else S.pila[id]=(S.pila[id]||0)+1}else e.res='nada'}
  // teclear: la clave puede tener varios números, en orden. Un número equivocado hace sonar la alarma
  else if(a.k==='tc'){const c=celda(S,b.x,b.z),k=c&&'TY'.indexOf(c.o||'-');e.x2=a.x;if(k>=0&&!S.pal[k]){const K=S.v.clave[k],t=S.tec[k];t.push(a.x);if(K[t.length-1]!==a.x)e.res='mal';else if(t.length===K.length)S.pal[k]=true}else e.res='nada'}
  else if(a.k==='ex'){env.push({m:a.n.m,de:i,x:a.x});e.x2=a.x}else if(a.k==='el')env.push({m:a.n.m,de:i,x:[...b.li]})
  else if(a.k==='en')env.push({m:a.n.m,de:i});
  e.tx=b.x;e.tz=b.z;e.th=b.h;e.td=b.d});
 S.msgs=env;pisar(S,S.bots.map(b=>[b.x,b.z]));
 for(const b of S.bots){const c=celda(S,b.x,b.z);if(ev[b.i].res!=='cae'&&!pisos(S,c).includes(b.h))ev[b.i].res='cae'}
 ev.forEach((e,i)=>S.linea[i].push(e.res==='cae'||e.res==='mal'?'cae':e.res==='espera'?'espera':e.k));
 let fin='';if(ev.some(e=>e.res==='cae'))fin='fall';else if(ev.some(e=>e.res==='mal'))fin='mal';else if((!S.L.todo||S.got.size===S.tot)&&S.bots.every(b=>enBase(S,b)))fin='win';else if(!activo&&!env.length)fin='fin';else if(S.turno>=S.v.lim)fin='lim';
 return{ev,fin}}
function pisar(S,pos){const on=[false,false];for(const[x,z]of pos){const c=celda(S,x,z);if(placa(c))on[canal(c.o)]=true}
 for(let i=0;i<2;i++)S.open[i]=on[i]||!!(S.pal&&S.pal[i])||!!S.L.traba&&S.open[i]}
function simular(L,progs,vi=0){const S=nuevo(L,vi);iniciarAuto(S,progs);for(;;){const r=turnoAuto(S);if(r.fin)return{r:r.fin,S}}}

// ---------- Modo con mando: tiempo real, 60 pasos por segundo ----------
const DT=1/60,GRAV=14,MED=.28,ALTO=.95,VEL=.55,VUELTA=.3,DIR={der:[1,0],izq:[-1,0],fon:[0,-1],fre:[0,1]};
function ponerBalsa(S){S.bal=null;S.giro=[0,0];const M=[];S.G.forEach((r,z)=>r.forEach((c,x)=>{if(c&&c.o==='a')M[0]=[x,z,YH(c.h)];if(c&&c.o==='A')M[1]=[x,z,YH(c.h)]}));if(M[0])S.bal={m:M,x:M[0][0],z:M[0][1],y:M[0][2],lado:0,mov:false,dx:0,dz:0};}
function iniciarTecla(S,progs){S.t=0;S.progs=progs;S.teclas=new Set;S.hilos=[[],[]];S.ev=[];S.pal=[false,false];S.antes=new Set;S.usadas=new Set;ponerBalsa(S);
 S.bots=S.bots.map(b=>({i:b.i,x:b.x,z:b.z,y:YH(b.h),x0:b.x,z0:b.z,y0:YH(b.h),vx:0,vz:0,vy:0,a:Math.PI/2,suelo:true,sobre:null}));
 progs.forEach((p,i)=>p.forEach(h=>{if(h.t==='G')S.hilos[i].push({g:correrT(h.b,S,S.bots[i],h,{}),h,w:0})}))}
// Con «toque», una tecla larga (repetir, pasos, manivela) corre una vez por cada toque, no mientras se la mantiene
const largo=l=>l.some(n=>'gm pa sl pi eh so R'.split(' ').includes(n.t)||n.b&&largo(n.b)||n.e&&largo(n.e));
// Cordada: el personaje espera (hasta 3 s, o menos si el otro ya no hace nada) si el paso lo aleja demasiado de su compañero
function* cuerda(S,b,x,z){const o=S.bots[1-b.i];if(!S.L.cuerda)return true;for(let i=0;i<180;i++){if(Math.hypot(x-o.x,z-o.z)<=S.L.cuerda+.1)return true;if(i===20)S.ev.push(['cuerda',b.i]);if(i>30&&!S.hilos[o.i].length)return false;yield DT}return false}
const alInicio=(S,b)=>{Object.assign(b,{x:b.x0,z:b.z0,y:b.y0,vy:0,sobre:null});if(S.L.toque)S.corta=(S.corta||[]).concat(b.i)};
// «abrir», «cerrar» y «jalar» piden estar en el lugar y, con radio, haber empezado con un mensaje
function sirve(S,b,h,lugar){const c=celda(S,Math.round(b.x),Math.round(b.z));if(!c||!c.o||!lugar.includes(c.o)){S.ev.push([lugar==='j'?'sinpolea':lugar[0]==='g'?'sinmani':'sincaseta',b.i]);return null}if(S.L.radio&&h.t!=='V'){S.ev.push(['radio',b.i]);return null}return c}
// q: el programa que está corriendo. Las vueltas de manivela se cuentan por programa: si termina antes de completarlas, se pierden
function* correrT(l,S,b,h,q){for(const n of l){
 if(n.t==='R')for(let i=0;i<n.n;i++){yield*correrT(n.b,S,b,h,q);yield DT}
 else if(n.t==='gm'){yield VUELTA;const c=sirve(S,b,h,'gGuvl');if(!c){q.v=0;continue}
  const tele=c.o==='l',N=tele?S.L.vt:S.L.giros[canal(c.o)];if(tele?q.fin:S.pal[canal(c.o)])continue;q.v=(q.v||0)+1;q.en=tele?'l':canal(c.o);S.ev.push(['vuelta',b.i]);
  if(q.v>=N){if(tele){q.fin=true;q.v=0;q.en=null;S.bal.lado=1-S.bal.lado}else S.pal[q.en]=true;S.ev.push(['palanca',b.i]);if(!tele)q.v=0}}
 else if(n.t==='I'||n.t==='E'){yield .12;if(mira(S,b,n.c))yield*correrT(n.b,S,b,h,q);else if(n.e)yield*correrT(n.e,S,b,h,q)}
 else if(n.t==='eh'){let i=0;while(!mira(S,b,n.c,true)&&i++<250)yield .08;mira(S,b,n.c);yield .1}
 else if(n.t==='so'){// soltar la tarabita: con mucho viento se sacude y quien va adentro cae
  yield .2;const B=S.bal;if(sirve(S,b,h,'j')&&B&&!B.mov){if(S.viento>=S.L.tar){const o=S.bots[1-b.i];S.ev.push(['sopla',b.i]);if(o.sobre===B){S.ev.push(['cae',o.i]);alInicio(S,o)}}else{B.lado=1-B.lado;B.mov=true;S.ev.push(['palanca',b.i])}}}
 else if(n.t==='pi'){// picar: rompe el hielo de adelante; donde no hay hielo, abre un hoyo en la nieve
  yield .3;const d=DIR[n.d],x=Math.round(b.x)+d[0],z=Math.round(b.z)+d[1],c=celda(S,x,z);if(hayHielo(S,x,z)){S.roto.add(clave(x,z));S.ev.push(['pica',b.i,x,z])}else if(c&&(!c.o||c.o==='z')&&c.h===Math.round(b.y*2)){S.hoyo.add(clave(x,z));S.ev.push(['hoyo',b.i,x,z])}}
 else if(n.t==='pa'||n.t==='sl'){// un paso: va al centro de la casilla de al lado y espera a tocar el piso
  const d=DIR[n.d],sx=Math.round(b.x),sz=Math.round(b.z);let tx=sx+d[0],tz=sz+d[1];const largo2=n.t==='sl',vm=largo2?3.9:2.8,lim=k=>Math.max(-vm,Math.min(vm,k/DT));if(largo2){tx+=d[0];tz+=d[1]}if(!(yield*cuerda(S,b,tx,tz)))continue;if(largo2&&b.suelo){b.vy=3.9;b.suelo=false;S.ev.push(['salta',b.i]);yield DT}
  let i=0,qx=b.x,qz=b.z,qu=0;for(;i<70;i++){qu=b.suelo&&Math.hypot(b.x-qx,b.z-qz)<.004?qu+1:0;qx=b.x;qz=b.z;if(qu>14){i=70;break}const dx=tx-b.x,dz=tz-b.z;if(Math.hypot(dx,dz)<.03&&b.suelo||S.L.tar&&b.sobre&&b.sobre.mov)break;b.vx+=lim(dx);b.vz+=lim(dz);yield DT}if(i===70&&!enBase(S,b,sx,sz))S.ev.push(['nollega',b.i])}
 else if(n.t==='es')yield n.n;
 else if(n.t==='mv'){const d=DIR[n.d];b.vx+=d[0]*n.n*VEL;b.vz+=d[1]*n.n*VEL}
 else if(n.t==='sa'){if(b.suelo){b.vy=Math.sqrt(2*GRAV*.16*n.n);b.suelo=false;S.ev.push(['salta',b.i])}}
 else if(n.t==='re'){S.G.forEach((r,z)=>r.forEach((c,x)=>{const id=x+','+z;if(c&&c.o===(S.L.meta||'b')&&!S.got.has(id)&&Math.hypot(x-b.x,z-b.z)<.75&&Math.abs(b.y-YH(c.h))<.6){S.got.add(id);S.ev.push(['coge',b.i])}}));
  // cortar una mazorca verde: hay que volver a empezar
  const c=celda(S,Math.round(b.x),Math.round(b.z));if(c&&'bBWU'.includes(c.o||'-')&&c.o!==(S.L.meta||'b')){S.ev.push(['verde',b.i]);alInicio(S,b)}}
 else if(n.t==='en'){S.msgs.push({m:n.m,de:b.i});S.ev.push(['envia',b.i])}
 else if(n.t==='ab'||n.t==='ce'){const c=sirve(S,b,h,'cCei');if(c&&S.pal[canal(c.o)]!==(n.t==='ab')){S.pal[canal(c.o)]=n.t==='ab';S.ev.push(['palanca',b.i])}}
 else if(n.t==='jb'){const B=S.bal;if(sirve(S,b,h,'j')&&B&&!B.mov){B.lado=1-B.lado;B.mov=true;S.ev.push(['palanca',b.i])}}}}
// La reja sigue por los lados sobre el vacío (hasta 2 casillas) para que no se la rodee saltando. [de, a] a lo ancho y si cierra el paso en X
function anchoReja(S,x,z){const enX=!!(celda(S,x-1,z)||celda(S,x+1,z)),libre=k=>{const c=enX?celda(S,x,z+k):celda(S,x+k,z);return !c||!!c.o&&(AGUA+'hH').includes(c.o)};let a=0,b=0;while(a<2&&libre(-a-1))a++;while(b<2&&libre(b+1))b++;return{enX,a:-a-.5,b:b+.5}}
// cajas sólidas cerca del personaje: [x0,x1,y0,y1,z0,z1]
function cajas(S,b){const o=[],X=Math.round(b.x),Z=Math.round(b.z);
 for(let z=Z-1;z<=Z+1;z++)for(let x=X-1;x<=X+1;x++){const c=celda(S,x,z);if(!c||c.o==='x'||c.o==='L'||S.hoyo.has(clave(x,z)))continue;const y=YH(c.h),q=(a,e,m=.5)=>o.push([x-m,x+m,a,e,z-m,z+m]);
  if(c.o&&'hH'.includes(c.o)){if(S.open[canal(c.o)])q(y-.14,y)}else if(!c.o||!AGUA.includes(c.o))q(-9,y);
  if(c.d)q(YH(c.d)-.18,YH(c.d));if(c.o&&OBST.includes(c.o)||hayHielo(S,x,z))q(y,y+1.7,.42);}
 S.G.forEach((r,z)=>r.forEach((c,x)=>{if(!c||!esReja(c.o)||pasable(S,c.o))return;const w=anchoReja(S,x,z),y=YH(c.h);o.push(w.enX?[x-.5,x+.5,y,y+1.7,z+w.a,z+w.b]:[x+w.a,x+w.b,y,y+1.7,z-.5,z+.5])}));
 if(S.bal){const B=S.bal;o.push([B.x-.48,B.x+.48,B.y-.2,B.y,B.z-.48,B.z+.48,B])}
 const p=S.bots[1-b.i];o.push([p.x-MED,p.x+MED,p.y,p.y+ALTO,p.z-MED,p.z+MED,p]);return o}
const toca=(b,c)=>b.x+MED>c[0]+1e-5&&b.x-MED<c[1]-1e-5&&b.z+MED>c[4]+1e-5&&b.z-MED<c[5]-1e-5&&b.y+ALTO>c[2]+1e-5&&b.y<c[3]-1e-5;
function mover(S,b,dx,dy,dz){const C=cajas(S,b).filter(c=>!toca(b,c));
 b.x+=dx;for(const c of C)if(toca(b,c)){b.x=dx>0?c[0]-MED:c[1]+MED}
 b.z+=dz;for(const c of C)if(toca(b,c)){b.z=dz>0?c[4]-MED:c[5]+MED}
 b.suelo=false;b.sobre=null;b.y+=dy;for(const c of C)if(toca(b,c)){if(dy<=0){b.y=c[3];b.suelo=true;b.sobre=c[6]||null}else b.y=c[2]-ALTO;b.vy=0}}
// Viento: cambia cada 1,2 s desde que empiezan los programas
const soplar=S=>{const w=S.v.viento;if(w){if(S.usadas.size)S.tv=(S.tv||0)+DT;S.viento=w[Math.floor((S.tv||0)/1.2)%w.length]}};
function pasoTecla(S){S.t+=DT;soplar(S);S.ev=[];const ms=S.msgs;S.msgs=[];
 for(const b of S.bots){b.vx=b.vz=0;const H=S.hilos[b.i];
  for(const h of S.progs[b.i])if((h.t==='K'&&S.teclas.has(h.k)||h.t==='V'&&ms.some(q=>q.m===h.m&&q.de!==b.i))&&!H.some(q=>q.h===h)){
    if(S.L.toque&&h.t==='K'&&largo(h.b)&&S.antes.has(h.k))continue;
    // con poca pila, cada programa sirve una sola vez por intento
    if(Array.isArray(S.L.una)?S.L.una[b.i]:S.L.una){if(S.usadas.has(h)){if(h.t==='K'&&!S.antes.has(h.k))S.ev.push(['sinpila',b.i]);continue}S.usadas.add(h)}
    const q={h,w:0};q.g=correrT(h.b,S,b,h,q);H.push(q)}
  for(let j=0;j<H.length;){const q=H[j];q.w-=DT;let fin=false;while(q.w<=1e-9){const r=q.g.next();if(r.done){fin=true;break}q.w=Math.max(DT,r.value)}if(fin){H.splice(j,1);if(q.v&&!q.fin)S.ev.push(['suelta',b.i,q.v,q.en==='l'?S.L.vt:S.L.giros[q.en]]);}else j++}
  const v=Math.hypot(b.vx,b.vz),mx=4.4;if(v>mx){b.vx*=mx/v;b.vz*=mx/v}if(v>.05)b.a=Math.atan2(b.vx,b.vz)}
 S.antes=new Set(S.teclas);
 // cuánto llevan giradas las manivelas (de 0 a 1)
 if(S.L.giros)for(const k of[0,1])S.giro[k]=S.pal[k]?1:Math.max(0,...S.hilos.flat().filter(q=>q.en===k).map(q=>(q.v||0)/S.L.giros[k]));
 // teleférico: la cabina avanza con cada vuelta y regresa si dejan de girar
 if(S.bal&&S.L.vt){const B=S.bal,q=S.hilos.flat().find(q=>q.en==='l'&&q.v),u=B.u??(B.u=0),f=q?Math.min(1,q.v/S.L.vt):0,m=B.lado?1-f:f,d=m-u,k=Math.sign(d)*Math.min(Math.abs(d),(q?1/(S.L.vt*VUELTA)*1.3:.9)*DT),x=B.x,y=B.y,z=B.z,[a,c]=B.m;B.u=u+k;B.mov=Math.abs(d)>.001;for(const[e,i]of[['x',0],['z',1],['y',2]])B[e]=a[i]+(c[i]-a[i])*B.u;B.dx=B.x-x;B.dy=B.y-y;B.dz=B.z-z}
 // si quien jala deja la polea, la balsa se queda quieta hasta que alguien vuelva
 else if(S.bal){const B=S.bal,[mx,mz]=B.m[B.lado],x=B.x,z=B.z,d=Math.hypot(mx-x,mz-z),k=Math.min(1,1.7*DT/(d||1));if(B.mov&&S.L.tar){const k=Math.min(1,2.6*DT/(d||1));B.x+=(mx-x)*k;B.z+=(mz-z)*k;if(k===1)B.mov=false}else if(B.mov&&S.bots.some(b=>{const c=celda(S,Math.round(b.x),Math.round(b.z));return c&&c.o==='j'&&Math.abs(b.y-YH(c.h))<.3})){B.x+=(mx-x)*k;B.z+=(mz-z)*k;if(k===1)B.mov=false}B.dx=B.x-x;B.dz=B.z-z}
 const orden=S.bots[0].sobre===S.bots[1]?[S.bots[1],S.bots[0]]:S.bots;
 for(const b of orden){const x=b.x,z=b.z,p=b.sobre;if(p&&p.m&&p.dy)b.y=p.y;b.vy-=GRAV*DT;const cx=p?p.dx||0:0,cz=p?p.dz||0:0;mover(S,b,b.vx*DT+cx,b.vy*DT,b.vz*DT+cz);b.dx=b.x-x;b.dz=b.z-z;
  {const X=Math.round(b.x),Z=Math.round(b.z),c=celda(S,X,Z);if(c&&c.o==='x'&&b.y<YH(c.h)-.05)S.visto.add(clave(X,Z))}
  if(b.y<(S.L.agua?-.5:-3.5)){// atados: si el compañero está firme, la cuerda lo devuelve al último lugar seguro
   const o=S.bots[1-b.i],s=S.L.cuerda&&o.suelo&&b.firme;S.ev.push([s?'salva':'cae',b.i]);alInicio(S,b);if(s)Object.assign(b,{x:s[0],y:s[1],z:s[2]})}
  else if(S.L.cuerda&&b.suelo&&!b.sobre&&!hueco(S,Math.round(b.x),Math.round(b.z)))b.firme=[Math.round(b.x),b.y,Math.round(b.z)]}
 for(const i of S.corta||[])S.hilos[i]=[];S.corta=null;
 pisar(S,S.bots.filter(b=>{const c=celda(S,Math.round(b.x),Math.round(b.z));return c&&Math.abs(b.y-YH(c.h))<.12}).map(b=>[Math.round(b.x),Math.round(b.z)]));
 return(!S.L.todas||S.got.size===S.tot)&&S.bots.every(b=>b.suelo&&!b.sobre&&enBase(S,b,Math.round(b.x),Math.round(b.z)))}
