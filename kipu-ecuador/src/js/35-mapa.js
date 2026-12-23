"use strict";
// ===== Mapa: una isla flotante por provincia =====
TH.mapa={...TH.paramo,sky:hex('#4aa8e6'),hor:hex('#cfeaf6'),sea:hex('#e4f4fb'),dir:[.5,1,.42],si:2.35,ai:.95,sno:0};
const MS=.5,GS=.36,TINTE={costa:['#b7ba50','#c9b45e','#a9b34c','#bfae58'],sierra:['#62ab3c','#559f45','#6fb044','#5aa640'],oriente:['#3f9d46','#4fae4a','#358f4c','#5ab552'],islas:['#cdb878','#d3b26f']},ALTURA={costa:.24,sierra:.66,oriente:.28,islas:.2};
// Más animales que también viven ahí
const EXTRA={carchi:['llama','conejo'],imbabura:['llama','condor'],pichincha:['conejo','llama','tucan'],cotopaxi:['llama','venado','oveja'],tungurahua:['oveja'],napo:['capibara','mariposa','oso'],chimborazo:['llama','oveja'],azuay:['llama','colibri','cuy'],guayas:['garza','papagayo','cangrejo','iguana'],manabi:['garza','pelicano','iguana','piquero'],galapagos:['piquero','iguana','pelicano','tortuga','iguana'],esmeraldas:['tucan','cangrejo','mono','pelicano'],santodomingo:['colibri'],santaelena:['cangrejo'],losrios:['iguana','papagayo'],bolivar:['llama'],canar:['cuy'],eloro:['pelicano','iguana'],loja:['venado','papagayo','oveja','colibri'],zamora:['oso','colibri'],morona:['mariposa','rana','mono','tucan','jaguar'],pastaza:['mono','tucan','mariposa','danta','jaguar','papagayo'],orellana:['tucan','capibara','rana','mono','papagayo'],sucumbios:['mono','papagayo','capibara','mariposa','danta']};
const SITIO={};// id -> {k, nom, reg, ani, dato, cap, t casillas, c centro, bor borde}
let CASILLAS=null,GR=null;const VEC=[[1,0],[-1,0],[0,1],[0,-1]],vecina=(c,d)=>GR.get((c.k==='i'?'g':'m')+(c.cx+d[0])+','+(c.f+d[1]));
// Casilla de una longitud y latitud (o la más cercana que sea tierra, de la provincia k si se pide)
function cas(lo,la,k){const g=lo<-85,cx=g?(lo+91.7)/.1:(lo+81.1)/.15,f=g?(.25-la)/.1:(1.5-la)/.15;let m=9,o=null;for(const c of CASILLAS)if((c.k==='i')===g&&(!k||c.k===k)){const d=Math.hypot(c.cx+.5-cx,c.f+.5-f);if(d<m){m=d;o=c}}return o}
// Casillas seguidas por donde pasa una línea
function traza(P){const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<=24;j++){const u=j/24,c=cas(P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u),a=o[o.length-1];if(c===a)continue;if(a&&a.cx!==c.cx&&a.f!==c.f){const e=GR.get('m'+c.cx+','+a.f)||GR.get('m'+a.cx+','+c.f);if(e&&e!==o[o.length-2])o.push(e)}o.push(c)}return o}
let RUTAS=null;
function trazar(){if(CASILLAS)return;CASILLAS=[];GR=new Map;const mete=(R,s,ox,oz,g)=>R.forEach((f,z)=>[...f].forEach((k,x)=>{if(k!=='.'){const c={k,x:ox+x*s,z:oz+z*s,s,f:z,cx:x,u:''};CASILLAS.push(c);GR.set(g+x+','+z,c)}}));
 mete(MAPA,MS,-8.2,-10.6,'m');mete(GALA,GS,-16.6,4.4,'g');
 const reg=k=>TIERRA[k][2],sie=CASILLAS.filter(c=>reg(c.k)==='sierra'),no=CASILLAS.filter(c=>c.k!=='i'&&reg(c.k)!=='sierra'),dm=(c,l)=>l.reduce((a,q)=>Math.min(a,Math.hypot(q.cx-c.cx,q.f-c.f)),99);
 for(const c of CASILLAS){const r=reg(c.k),b=ALTURA[r];// dos cordilleras a los lados y el valle en medio; las estribaciones bajan hacia la Costa y el Oriente
  const y=r==='sierra'?b+.34*Math.exp(-((dm(c,no)-1.6)**2)/1.1)+rnd(c.cx,c.f)*.12:r==='islas'?b+rnd(c.cx,c.f)*.08:b+.42*Math.exp(-dm(c,sie)/1.25)+rnd(c.cx,c.f)*.07;c.y=Math.round(y/.06)*.06;
  c.playa=r==='costa'&&(!vecina(c,[-1,0])||c.f>8&&(!vecina(c,[0,1])||!vecina(c,[0,-1])));if(c.playa)c.y=.18}
 for(const k in TIERRA){const[id,nom,re,ani,dato,cap]=TIERRA[k],t=CASILLAS.filter(c=>c.k===k),mx=t.reduce((a,c)=>a+c.x,0)/t.length,mz=t.reduce((a,c)=>a+c.z,0)/t.length;
  // se separan un poco para que cada provincia sea su propia isla
  const ex=k==='i'?0:(mx-1.7)*.1,ez=k==='i'?0:mz*.13;t.forEach(c=>{c.x+=ex;c.z+=ez});SITIO[id]={k,id,nom,reg:re,ani,dato,cap,t,mx:mx+ex,mz:mz+ez,n:ORDEN.indexOf(k)}}
 RUTAS={rios:{},vias:{}};
 for(const k in RIOS){const t=RUTAS.rios[k]=traza(RIOS[k]);let y=9;for(const c of t){c.u='rio';y=Math.min(y,c.y);c.y=Math.max(.16,Math.min(y,c.y))}}
 for(const k in VIAS){RUTAS.vias[k]=traza(VIAS[k]);for(const c of RUTAS.vias[k])if(!c.u)c.u='via';else if(c.u==='rio')c.puente=1}
 const libre=(lo,la,u)=>{let m=9,o=null;const b=cas(lo,la);for(const c of CASILLAS)if((!c.u||u==='ciu'&&c.u==='via')&&c.k===b.k){const d=Math.hypot(c.cx-b.cx,c.f-b.f);if(d<m){m=d;o=c}}if(o)o.u=u;return o};
 for(const v of VOLCANES)v.c=libre(v[1],v[2],'vol');
 for(const c of CIUDADES){c.t=[];for(let i=0;i<[1,2,4][c[3]-1];i++)c.t.push(libre(c[1],c[2],'ciu'))}
 for(const h of HITOS)h.c=libre(h[1],h[2],'hito');
 for(const id in SITIO){const S=SITIO[id],d=c=>Math.hypot(c.x-S.mx,c.z-S.mz);S.c=S.t.filter(c=>!c.u).concat(S.t.filter(c=>c.u==='via')).reduce((a,c)=>d(c)<d(a)-.01?c:a);S.c.u=S.c.u||'cen';
  S.r=Math.max(...S.t.map(c=>Math.max(Math.abs(c.x-S.mx),Math.abs(c.z-S.mz)*.9)));S.bor=[];for(const c of S.t)for(const v of VEC){const q=vecina(c,v);if(!q||q.k!==c.k)S.bor.push([c.x+v[0]*c.s*.5,c.y+.02,c.z+v[1]*c.s*.5,v[0]?.05:c.s,v[0]?c.s:.05])}}
 for(const c of CIUDADES){const s=Object.values(SITIO).find(s=>s.cap.startsWith(c[0])||s.cap.includes('('+c[0])||s.cap.includes('('+'El Coca')&&c[0]==='El Coca');if(s)s.cc=c.t[0]}
 SITIO.galapagos.cc=cas(-89.6,-.9)}
const hecha=p=>{const l=NIVELES.filter(l=>l.pr===p&&!l.en);return l.length&&l.every(l=>DBS.est[l.id])};
// ---------- piezas pequeñas (px pone una pieza en x, y, z con tamaño)
const px=(n,x,y,z,sx,sy,sz,c,e=0,ry=0,rx=0,rz=0)=>SB.put(n,M.t(x,y,z,ry,rx,rz,sx,sy,sz),typeof c==='string'?col(c):c,e);
function casita(x,y,z,s,k){const w=['#f8f3e6','#f3c969','#9fd0e6','#f2a7a0','#cfe3a8'][k%5];px('cubo',x,y+.06*s,z,.15*s,.12*s,.15*s,w);px('roof',x,y+.16*s,z,.25*s,.1*s,.25*s,C.tile,0,Math.PI/4);px('cubo',x,y+.035*s,z+.077*s,.045*s,.07*s,.01,C.wood)}
function edificio(x,y,z,h,k){const w=['#e9eef4','#cfe0ee','#f4e2c6','#dfe3ea'][k%4];px('cubo',x,y+h/2,z,.13,h,.13,w);for(let i=1;i<h/.07;i++)px('cubo',x,y+i*.07,z,.135,.022,.135,'#5f8fb8',.15);px('cubo',x,y+h+.01,z,.07,.03,.07,C.rk)}
function iglesia(x,y,z,s){px('cubo',x,y+.09*s,z-.05*s,.15*s,.18*s,.26*s,C.w);px('roof',x,y+.22*s,z-.05*s,.26*s,.1*s,.34*s,C.tile,0,Math.PI/4);for(const k of[-1,1]){px('cubo',x+k*.07*s,y+.15*s,z+.1*s,.07*s,.3*s,.07*s,C.w);px('con',x+k*.07*s,y+.35*s,z+.1*s,.09*s,.12*s,.09*s,'#3f8fd8')}}
function pino(x,y,z,s){px('cubo',x,y+.04*s,z,.035*s,.1*s,.035*s,C.wood);px('con',x,y+.15*s,z,.2*s,.18*s,.2*s,'#3f8f46');px('con',x,y+.25*s,z,.14*s,.15*s,.14*s,'#57aa52')}
function arbol(x,y,z,s,c){px('cubo',x,y+.09*s,z,.045*s,.2*s,.045*s,C.wood);px('bolita',x,y+.24*s,z,.28*s,.2*s,.28*s,c);px('bolita',x+.05*s,y+.32*s,z+.03*s,.18*s,.15*s,.18*s,col(c).map(v=>v*1.35))}
function palmita(x,y,z,s){for(let i=0;i<3;i++)px('cubo',x+i*i*.008*s,y+(.05+i*.09)*s,z,.04*s,.1*s,.04*s,i%2?C.wood:C.ll2);for(let i=0;i<6;i++)SB.put('bolita',M.mul(M.t(x+.03*s,y+.29*s,z,i*1.05,1.25,0),M.t(0,.1*s,0,0,0,0,.06*s,.24*s,.02*s)),i%2?C.hoja:C.pale)}
function mata(x,y,z,s,c){for(let i=0;i<4;i++)SB.put('bolita',M.mul(M.t(x,y,z,i*1.57+.5,.55,0),M.t(0,.09*s,0,0,0,0,.08*s,.22*s,.02*s)),i%2?C.hoja:col(c||'#8ccf4d'))}
const DIBUJO={
 mitad(c){px('roof',c.x,c.y+.06,c.z,.5,.14,.5,C.st,0,Math.PI/4);px('cubo',c.x,c.y+.24,c.z,.15,.36,.15,'#d9c79c');px('bola',c.x,c.y+.49,c.z,.17,.17,.17,C.yel);px('cubo',c.x,c.y+.012,c.z,.48,.02,.035,C.red,.3)},
 cupulas(c){px('cubo',c.x,c.y+.13,c.z,.36,.26,.24,'#d98e6b');for(const x of[-.12,0,.12])px('bola',c.x+x,c.y+.29,c.z,.13,.17,.13,'#3f8fd8');for(const x of[-.16,.16])px('cubo',c.x+x,c.y+.18,c.z+.13,.07,.36,.05,'#e6a27f')},
 rueda(c){SB.put('ring',M.t(c.x,c.y+.36,c.z,0,Math.PI/2,0,.6,.7,.6),C.w,.2);for(let i=0;i<8;i++){const a=i*.785;px('bolita',c.x+Math.cos(a)*.27,c.y+.36+Math.sin(a)*.27,c.z,.09,.09,.09,['#ef5f8f','#ffc52e','#3aa3d2','#4fd06a'][i%4],.3);SB.put('cubo',M.t(c.x+Math.cos(a)*.135,c.y+.36+Math.sin(a)*.135,c.z,0,0,a,.27,.012,.012),C.st)}for(const k of[-1,1])SB.put('cubo',M.t(c.x+k*.09,c.y+.17,c.z-.05,0,0,k*.45,.03,.4,.03),C.st)},
 faro(c){for(let i=0;i<4;i++)px('cil',c.x,c.y+.06+i*.1,c.z,.17-i*.018,.1,.17-i*.018,i%2?C.w:'#3f8fd8');px('cil',c.x,c.y+.43,c.z,.1,.07,.1,C.am,.8);px('con',c.x,c.y+.51,c.z,.15,.1,.15,C.red)},
 sombrero(c){px('cil',c.x,c.y+.02,c.z,.48,.025,.44,'#f6e7bd');px('bola',c.x,c.y+.08,c.z,.27,.26,.25,'#f6e7bd');px('cil',c.x,c.y+.055,c.z,.28,.05,.26,C.dk)},
 ingapirca(c){px('cil',c.x,c.y+.05,c.z,.46,.1,.34,'#9a9384');px('cil',c.x,c.y+.12,c.z,.36,.07,.25,'#b0a894');px('cubo',c.x,c.y+.2,c.z,.14,.12,.05,'#9a9384');px('cubo',c.x,c.y+.2,c.z+.005,.045,.08,.055,C.dk)},
 quilotoa(c){px('cono',c.x,c.y+.09,c.z,.62,.34,.62,'#8a8468');px('cil',c.x,c.y+.255,c.z,.2,.02,.2,'#25c9b5',.4);for(let i=0;i<9;i++)px('bolita',c.x+Math.cos(i*.7)*.13,c.y+.26,c.z+Math.sin(i*.7)*.13,.09,.07,.09,'#9b9474')},
 laguna(c){px('cil',c.x,c.y+.008,c.z,.46,.02,.4,C.agua2,.25);for(let i=0;i<5;i++)px('con',c.x-.16+i*.03,c.y+.06,c.z+.17-(i%2)*.03,.02,.12,.02,C.hoja)},
 cajas(c){for(const[x,z,r]of[[-.12,-.1,.2],[.1,.02,.26],[-.1,.14,.16]])px('cil',c.x+x,c.y+.008,c.z+z,r,.02,r*.8,C.agua2,.25);px('rock',c.x+.15,c.y+.05,c.z-.16,.14,.12,.12,C.rk);mata(c.x-.18,c.y,c.z+.02,.6,'#c9b458')},
 tren(c){px('cubo',c.x,c.y+.008,c.z,.5,.015,.1,'#6b5a48');['#cf2440','#f6f4ee','#f6f4ee'].forEach((k,i)=>{px('cubo',c.x+.15-i*.16,c.y+.08,c.z,.14,.09,.08,k);px('cubo',c.x+.15-i*.16,c.y+.095,c.z,.1,.03,.085,'#3a5a7a',.2)});px('cil',c.x+.19,c.y+.15,c.z,.03,.06,.03,C.dk)},
 mercado(c){[['#ef5f8f',-.13,-.1],['#ffc52e',.13,-.1],['#2f8bff',-.13,.13],['#ff8a2b',.13,.13]].forEach(([k,x,z])=>{px('cubo',c.x+x,c.y+.04,c.z+z,.14,.07,.1,C.wood);px('roof',c.x+x,c.y+.17,c.z+z,.27,.1,.24,k,0,Math.PI/4)})},
 frailejon(c){for(const[x,z,s]of[[-.12,-.1,.5],[.12,.02,.42],[-.04,.15,.36]])frai(SB,M.t(c.x+x,c.y,c.z+z,x*9,0,0,s))},
 sombrillas(c){[['#ef5f8f',-.12,-.05],['#2f8bff',.1,-.12],['#ffc52e',.08,.13]].forEach(([k,x,z])=>{px('cubo',c.x+x,c.y+.08,c.z+z,.015,.17,.015,C.w);px('con',c.x+x,c.y+.18,c.z+z,.2,.07,.2,k);px('cubo',c.x+x+.07,c.y+.02,c.z+z+.04,.06,.02,.13,C.w)});palmita(c.x-.15,c.y,c.z+.15,.9)},
 cacao(c){for(const[x,z]of[[-.12,-.1],[.12,-.08],[0,.13]]){arbol(c.x+x,c.y,c.z+z,.75,'#4c9a3a');for(let i=0;i<3;i++)px('bolita',c.x+x+Math.sin(i*2.1)*.04,c.y+.1,c.z+z+.03+i*.005,.035,.07,.035,i%2?'#e8752b':'#c8402b')}},
 banano(c){for(let i=0;i<4;i++){const x=(i%2)*.24-.12,z=(i>>1)*.24-.12;px('cubo',c.x+x,c.y+.06,c.z+z,.03,.13,.03,'#9bb84f');mata(c.x+x,c.y+.12,c.z+z,.85,'#6cc648');px('bolita',c.x+x+.04,c.y+.11,c.z+z+.03,.04,.07,.04,C.yel)}},
 choza(c){for(const[x,z,s]of[[-.1,-.06,1],[.14,.1,.7]]){px('cil',c.x+x,c.y+.06*s,c.z+z,.2*s,.12*s,.2*s,'#a9794a');px('con',c.x+x,c.y+.2*s,c.z+z,.34*s,.2*s,.34*s,'#d9b866');px('cubo',c.x+x,c.y+.045*s,c.z+z+.1*s,.05*s,.08*s,.02,C.dk)}},
 torre(c){for(const x of[-.07,.07])for(const z of[-.07,.07])px('cubo',c.x+x,c.y+.25,c.z+z,.02,.5,.02,C.wood);for(const y of[.2,.36,.5])px('cubo',c.x,c.y+y,c.z,.2,.02,.2,C.ll2);px('roof',c.x,c.y+.62,c.z,.3,.1,.3,'#d9b866',0,Math.PI/4)},
 portal(c){for(const k of[-1,1]){px('cubo',c.x+k*.13,c.y+.14,c.z,.1,.28,.1,'#f3c969');px('con',c.x+k*.13,c.y+.34,c.z,.13,.13,.13,C.red)}px('cubo',c.x,c.y+.22,c.z,.2,.08,.07,'#f8f3e6');px('cubo',c.x,c.y+.36,c.z,.08,.22,.08,C.w);px('con',c.x,c.y+.52,c.z,.11,.12,.11,C.red)},
 cascada(c){px('rock',c.x,c.y+.13,c.z-.08,.42,.36,.3,'#6f7f6a');px('cubo',c.x,c.y+.13,c.z+.07,.1,.3,.03,'#bfeaff',.5);px('cil',c.x,c.y+.01,c.z+.14,.26,.02,.16,C.agua2,.3);for(let i=0;i<3;i++)px('bolita',c.x-.05+i*.05,c.y+.03,c.z+.1,.06,.05,.05,C.w,.4)}};
function volcan(c,s,nieve,bs){const z=s*.72;px('bolita',c.x,c.y,c.z,1.1*z,.4*z,1.05*z,bs);px('cono',c.x,c.y+.46*z,c.z,z,.95*z,z,nieve?'#73829a':'#7d7f63',0,s*9);if(nieve){SB.put('nieve',M.t(c.x,c.y+.46*z,c.z,s*9,0,0,z,.95*z,z),C.w);for(let i=0;i<5;i++)px('bolita',c.x+Math.sin(i*1.26)*.25*z,c.y+(.44-(i%2)*.06)*z,c.z+Math.cos(i*1.26)*.25*z,.13*z,.2*z,.13*z,C.w)}else px('cil',c.x,c.y+.93*z,c.z,.13*z,.02,.13*z,'#5b4a40')}
// Tramo de c a q sobre el suelo de cada una: cinta de ancho w; si hay hueco entre islas, tablas
function cinta(c,q,w,k,dy,tab){const dx=q.x-c.x,dz=q.z-c.z,d=Math.hypot(dx,dz),a=Math.atan2(dx,dz),h=c.s/2+w*.2;for(const[p,s]of[[c,1],[q,-1]])px('cubo',p.x+dx/d*s*h/2,p.y+dy,p.z+dz/d*s*h/2,w,.02,h+.02,p.u==='rio'&&tab?C.wood:k,0,a);const g=d-c.s;if(g>.04)px('cubo',(c.x+q.x)/2,Math.min(c.y,q.y)+dy,(c.z+q.z)/2,w,.025,g+.06,tab?C.wood:k,0,a)}
function armarMapa(){LIG=LIGERO;trazar();SB.clear();const T=TH.mapa;W={mapa:true,ho:[0,0],L:{th:'mapa'},lights:[],R:18,ani:[],humo:[],parts:[],brinco:{},sel:null,rob:null,movil:[]};
 gl.bindTexture(gl.TEXTURE_2D,R.hm);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,24,24,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(576));
 for(const id in SITIO){const S=SITIO[id],tin=TINTE[S.reg],base=col(tin[S.k.charCodeAt(0)%tin.length]),su=S.reg==='costa'||S.reg==='islas'?TH.costa:TH.paramo;
  for(const c of S.t){const r=rnd(c.cx+3,c.f+7),s=c.s,v=.94+r*.12,agua=c.u==='rio',V=VEC.map(d=>{const q=vecina(c,d);return q&&q.k===c.k?q:null}),dentro=V.filter(Boolean).length;
   let k=agua?((c.cx+c.f)%2?C.agua2:C.agua):c.playa?col('#efd9a0'):base;if(!agua){const p=S.reg==='sierra'?Math.max(0,Math.min(1,(c.y-.8)*4)):0,m=S.reg==='oriente'||S.reg==='costa'&&!c.playa?Math.min(1,Math.max(0,(c.y-.34)*3)):0;k=k.map((q,i)=>(q*(1-p)+col('#7f8f4a')[i]*p)*(1-m)+col('#4f9a48')[i]*m).map(q=>q*((c.cx+c.f)%2?1:.93)*(.96+r*.08))}
   const ty=agua?c.y-.05:c.y;if(dentro<4||V.some(q=>q&&(q.u==='rio'?q.y-.05:q.y)<ty-.03))SB.put('cubo',M.t(c.x,(ty-.42)/2,c.z,0,0,0,s,ty+.36,s),su.soil.map(q=>q*v));
   SB.put(agua?'cubo':'losa',M.t(c.x,ty-.04,c.z,0,0,0,s*1.012,.1,s*1.012),k,agua?.18:0);
   if(dentro<4)SB.put('under',M.t(c.x,-.36-.1*dentro-r*.15,c.z,r*6,0,0,s*1.35,.4+dentro*.2+r*.3,s*1.35),su.und.map(q=>q*v));
   if(agua&&r>.6)px('cubo',c.x,ty+.012,c.z+(r-.8)*.5,.14,.008,.02,C.w,.5)}
  // animales: en casillas libres y lejos entre sí
  const oc=[S.c,...S.t.filter(c=>c.u==='vol'||c.u==='ciu')],lib=S.t.filter(c=>!c.u),lejos=()=>{let m=-1,o=null;for(const c of lib){if(oc.includes(c))continue;const b=VEC.filter(d=>{const q=vecina(c,d);return q&&q.k===c.k}).length,v=Math.min(2.4,...oc.map(q=>Math.hypot(q.x-c.x,q.z-c.z)))+b*.06;if(v>m){m=v;o=c}}if(o){oc.push(o);o.an=1}return o};
  for(const c of S.t)c.an=0;for(const f of[S.ani,...EXTRA[id]||[]]){const c=lejos();if(c)W.ani.push({f,x:c.x,y:c.y,z:c.z,g:.4-rnd(c.cx,c.f)*.9,s:f===S.ani?1.08:.88,id})}
  if(id==='sucumbios'){const h=HITOS.filter(h=>h[0]==='laguna'&&h.c.k==='v').map(h=>h.c)[0],d=W.ani.find(a=>a.f==='delfin');d.x=h.x+.25;d.y=h.y;d.z=h.z}
  // vegetación y cultivos
  for(const c of S.t){if(c.u||c.an)continue;const r=rnd(c.cx*3+1,c.f*5+2),q=rnd(c.f*7,c.cx*3),n=c.s,X=(a,b)=>[c.x+a*n,c.y,c.z+b*n];
   if(c.playa){if(r<.45)palmita(...X(.1,-.1),1);else if(r<.6)px('bolita',c.x,c.y+.02,c.z,.07,.05,.09,C.w)}
   else if(S.reg==='oriente'){const k=c.y>.45?1:r<.75?2:0;for(let i=0;i<k+(r<.3?1:0);i++)arbol(...X([-.24,.22,.02][i]+(q-.5)*.12,[-.2,.12,.3][i]),.85+rnd(i,c.cx+c.f)*.5,['#2f8a3c','#3c9a44','#267a3a'][(c.cx+i)%3]);if(!k||r<.12)mata(...X(.2,-.2),.8)}
   else if(S.reg==='costa'){if(r<.36){const K=S.k==='m'||S.k==='j'?['#9fd66a','#8fd0c8']:['#7cbf4a','#c9cf62'];for(let i=0;i<4;i++)px('cubo',c.x,c.y+.02,c.z+(i-1.5)*.115,.42,.04,.06,K[i%2])}else if(r<.62)arbol(...X(q-.5,.1),1,'#4c9a3a');else if(r<.74){palmita(...X(-.15,.1),.95);mata(...X(.2,-.15),.8)}else if(r<.8)casita(c.x+.05,c.y,c.z,1,c.cx)}
   else if(S.reg==='islas'){if(r<.5)for(const[x,h]of[[0,.24],[.07,.14],[-.07,.17]])px('cil',c.x+x,c.y+h/2,c.z+x*.4,.05,h,.05,'#5a9a4a');else if(r<.7)px('rock',c.x,c.y+.05,c.z,.2,.13,.16,'#5b524c')}
   else if(c.y>.84){if(r<.5)for(let i=0;i<3;i++)px('con',c.x+(i-1)*.13,c.y+.05,c.z+(rnd(i,c.cx)-.5)*.3,.05,.12,.05,'#cbbf62');else if(r<.68)px('rock',c.x,c.y+.05,c.z,.22,.14,.18,C.rk);else if(S.k==='c')frai(SB,M.t(c.x,c.y,c.z,q*6,0,0,.42))}
   else if(r<.42){const K=[['#e2c654','#7cbf3c'],['#8a5f3a','#9fd05a'],['#c9e07a','#5fae3f']][c.f%3],v=q>.5;for(let i=0;i<4;i++)px('cubo',c.x+(v?(i-1.5)*.115:0),c.y+.015,c.z+(v?0:(i-1.5)*.115),v?.07:.44,.03,v?.44:.07,K[i%2])}
   else if(r<.72){pino(...X(-.18,-.12),1+q*.4);if(q>.4)pino(...X(.2,.1),1.1)}else if(r<.82){casita(c.x-.08,c.y,c.z,1,c.cx);pino(...X(.25,-.2),.9)}}}
 for(const k in RUTAS.rios){const t=RUTAS.rios[k];for(let i=0;i<t.length-1;i++)if(t[i].k!==t[i+1].k)cinta(t[i],t[i+1],.4,C.agua2,-.05)}
 for(const k in RUTAS.vias){const t=RUTAS.vias[k];for(let i=0;i<t.length-1;i++)cinta(t[i],t[i+1],.1,'#efe3c8',.012,1)}
 for(const v of VOLCANES){const S=SITIO[TIERRA[v.c.k][0]],tin=TINTE[S.reg];volcan(v.c,v[3],v[4],col(tin[S.k.charCodeAt(0)%tin.length]).map(q=>q*.82));if(v[5])W.humo.push([v.c.x,v.c.y+.72*v[3],v.c.z])}
 for(const c of CIUDADES)c.t.forEach((t,j)=>{const P=[[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]];P.forEach(([x,z],i)=>{const k=i+j*3+t.cx;if(c[3]===3&&(i+j)%2===0)edificio(t.x+x,t.y,t.z+z,.24+rnd(k,j)*.34,k);else if(i===1&&j===(c[3]>1?1:9))iglesia(t.x+x,t.y,t.z+z,1);else if(i<3||c[3]>1)casita(t.x+x,t.y,t.z+z,1.05,k)})});
 for(const h of HITOS)DIBUJO[h[0]](h.c);
 // lo que se mueve: buses por las carreteras, canoa por el Napo y botes de pesca sobre las nubes
 const cam3=(t,dy)=>t.map(c=>[c.x,c.y+dy,c.z]);W.movil.push({q:'bus',p:cam3(RUTAS.vias.panamericana,.02),v:.55,k:C.red},{q:'bus',p:cam3(RUTAS.vias.costa,.02),v:.5,k:col('#2f8bff'),d:.4},{q:'bus',p:cam3(RUTAS.vias.selva,.02),v:.5,k:C.yel,d:.7},{q:'canoa',p:cam3(RUTAS.rios.napo,.02),v:.3},{q:'canoa',p:cam3(RUTAS.rios.guayas,.02),v:.3,d:.5});
 W.bote=[[-80.95,-.75],[-80.95,-1.6],[-80.1,1],[-80.75,-2.6],[-80.45,-3]].map(([lo,la],i)=>{const c=cas(lo,la);return[c.x-1-(i%2)*.4,-.25,c.z+(i%3)*.2,i]});const gg=cas(-90.3,-.6);W.bote.push([gg.x+.9,-.25,gg.z+.7,5]);
 const mb=cas(-80.8,-1.4,'n');W.ani.push({f:'ballena',x:mb.x-2.6,y:-.45,z:mb.z+.3,g:0,s:1.05,id:'manabi'},{f:'ballena',x:mb.x-5,y:-.45,z:mb.z-2.4,g:0,s:.8,id:'manabi',d:9});
 // camino: puntos dorados hasta donde ya ganaron
 const ru=[...ORDEN].map(k=>SITIO[TIERRA[k][0]]);for(let i=0;i<ru.length-1;i++){const a=ru[i].c,b=ru[i+1].c,d=Math.hypot(a.x-b.x,a.z-b.z),n=Math.max(3,Math.round(d/.36)),ok=hecha(ru[i].id);for(let j=1;j<n;j++){const u=j/n;px('bolita',a.x+(b.x-a.x)*u,Math.max(a.y,b.y)+.3+Math.sin(u*Math.PI)*(.4+d*.08),a.z+(b.z-a.z)*u,.12,.12,.12,ok?C.yel:C.w,ok?.6:.45)}}
 LIG=null;const cc=T.sea.map((q,i)=>q*.8+T.hor[i]*.2);for(let i=0;i<40;i++){const a=i*2.399,d=3+i*.56;for(let j=0;j<4;j++)SB.put('ball',M.t(Math.sin(a)*d*1.3-1.5+(j-1.5)*1.15,-2.8-rnd(i,1)*.9+rnd(i,j)*.4,Math.cos(a)*d+(rnd(j,i)-.5)*1.5,0,0,0,2.6+rnd(i+j,2)*1.3,1.1+rnd(j,i+4)*.7,2.1),cc,.45)}
 LIG=LIGERO;SB.up(R.st)}
function moviles(time){const p=(m,n,x,y,z,sx,sy,sz,c,e=0,rx=0,rz=0)=>DB.put(n,M.mul(m,M.t(x,y,z,0,rx,rz,sx,sy,sz)),c,e);
 for(const o of W.movil){if(!o.L){o.L=[0];for(let i=1;i<o.p.length;i++)o.L[i]=o.L[i-1]+Math.hypot(...[0,1,2].map(k=>o.p[i][k]-o.p[i-1][k]))}const T=o.L[o.L.length-1];let s=((calm?0:time*o.v/T)+(o.d||0))%2,d=1;if(s>1){s=2-s;d=-1}s*=T;let i=1;while(i<o.L.length-1&&o.L[i]<s)i++;const a=o.p[i-1],b=o.p[i],u=(s-o.L[i-1])/(o.L[i]-o.L[i-1]),y=u<.5?a[1]:b[1],m=M.t(a[0]+(b[0]-a[0])*u,o.y=o.y===undefined?y:o.y+(y-o.y)*.25,a[2]+(b[2]-a[2])*u,Math.atan2((b[0]-a[0])*d,(b[2]-a[2])*d),0,0,1.25);
  if(o.q==='bus'){p(m,'losa',0,.07,0,.1,.09,.22,o.k);p(m,'cubo',0,.085,.003,.104,.032,.19,col('#33506e'),.15);p(m,'cubo',0,.122,0,.085,.012,.2,C.w);for(const x of[-.045,.045])for(const z of[-.065,.065])p(m,'bolita',x,.022,z,.03,.05,.05,C.dk)}
  else{p(m,'bola',0,-.01,0,.09,.07,.36,C.wood);p(m,'bola',0,.015,0,.06,.05,.28,C.ll2);p(m,'cubo',0,.05,-.05,.05,.08,.04,C.red);p(m,'bolita',0,.115,-.05,.05,.05,.05,C.ll2)}}
 for(const[x,y,z,i]of W.bote){const t=time*.8+i*1.7,m=M.t(x+(calm?0:Math.sin(t*.4)*.25),y+(calm?0:Math.sin(t)*.05),z,i*.9,calm?0:Math.sin(t)*.06,calm?0:Math.cos(t*.8)*.08,1.3);p(m,'bola',0,0,0,.24,.2,.56,[C.B,C.red,C.teal][i%3]);p(m,'losa',0,.06,0,.2,.05,.42,C.w);p(m,'cubo',0,.13,-.08,.12,.12,.13,C.w);p(m,'cubo',0,.2,-.08,.14,.02,.15,C.red);p(m,'cubo',0,.2,.08,.015,.28,.015,C.wood)}}
// ---------- cámara y selección
const portrait=()=>cv.clientWidth<=860||cv.clientWidth<cv.clientHeight;
function acotar(){const f=W.foco;f[0]=Math.max(-15,Math.min(11,f[0]));f[2]=Math.max(-11,Math.min(11,f[2]))}
function mirar(){// general o de cerca sobre la provincia elegida
 const as=cv.clientWidth/Math.max(1,cv.clientHeight),p=portrait(),s=W.sel&&SITIO[W.sel];W.gen=p?Math.max(33,12.6/(.342*as)*.82):Math.max(37,15.6/(.342*as));W.pit=s?.8:.98;W.foco=s?[s.mx,s.c.y,s.mz]:p?[1.6,0,0]:[-1.6,0,.75];cam.base=s?Math.max(8.5,Math.min(19,s.r*(p?3:2.7)+4.6)):W.gen;cam.zm=1;W.sx=s&&!p?-.34:0;W.sy=p?(s?.36:-.02):-.03;if(calm||!W.lista)saltarCam()}
function saltarCam(){cam.t=[...W.foco];cam.dist=cam.base*cam.zm;cam.sx=W.sx;cam.sy=W.sy;cam.pit=W.pit;W.lista=true}
function aPantalla(x,y,z){const m=cam.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*cv.clientWidth,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*cv.clientHeight,w]}
function provinciaEn(px,py){if(!cam.v)return null;const v=cam.v,nx=px/cv.clientWidth*2-1-cam.sx,ny=1-py/cv.clientHeight*2-cam.sy,X=nx*cam.fy*cam.as,Y=ny*cam.fy,d=[0,1,2].map(i=>v[i*4]*X+v[i*4+1]*Y-v[i*4+2]);let o=null;
 for(let y=1.1;y>.1;y-=.06){const k=(y-cam.eye[1])/d[1],x=cam.eye[0]+d[0]*k,z=cam.eye[2]+d[2]*k;let m=.36;for(const c of CASILLAS)if(Math.abs(c.y-y)<.035){const q=Math.max(Math.abs(c.x-x),Math.abs(c.z-z));if(q<m&&q<c.s*.52){m=q;o=c}}if(o)break}return o&&TIERRA[o.k][0]}
function cuadroMapa(dt,time){DB.clear();const g=(x,y,z,s,c,a,h=s)=>DB.put('quad',M.t(x,y,z,0,0,0,s,h,s),c,a),k=1-Math.exp(-dt*5);
 for(let i=0;i<3;i++)cam.t[i]+=(W.foco[i]-cam.t[i])*k;cam.dist+=(cam.base*cam.zm-cam.dist)*k;cam.sx+=(W.sx-cam.sx)*k;cam.sy+=(W.sy-cam.sy)*k;cam.pit+=(W.pit-cam.pit)*k;W.R=Math.max(9,Math.min(19,cam.dist*.52));
 for(const[id,e]of[[W.sel,1],[W.sobre!==W.sel?W.sobre:null,0]])if(id)for(const[x,y,z,a,b]of SITIO[id].bor)DB.put('cubo',M.t(x,y,z,0,0,0,a*(e?1.3:1),.05,b*(e?1.3:1)),e?[1,.62,.06]:C.w,.75);moviles(time);
 W.ani.forEach((a,i)=>{let y=a.y,t=time+i*1.37+(a.d||0);const b=W.brinco[a.id];if(b!==undefined&&!calm)y+=Math.abs(Math.sin(b*9))*.4*Math.max(0,1-b/1.1);else if(!calm&&a.f!=='ballena')y+=Math.max(0,Math.sin(t*.9))**24*.13;FAUNA[a.f](DB,M.t(a.x,y,a.z,a.g,0,0,a.s),t)});
 for(const id in W.brinco)if((W.brinco[id]+=dt)>1.1)delete W.brinco[id];
 for(const[x,y,z]of W.humo)for(let i=0;i<4;i++){const u=calm?i/4:(time*.16+i/4)%1;DB.put('ball',M.t(x+u*.35,y+u*.8,z,0,0,0,(.12+u*.3)*Math.min(1,(1-u)*2.5)),C.w,.35)}
 const Q=W.rob;if(Q){Q.u=Math.min(1,Q.u+dt/Math.max(.5,Q.d*.22));const e=ease(Q.u),lift=Math.sin(Q.u*Math.PI)*(.4+Q.d*.16),x=Q.a[0]+(Q.b[0]-Q.a[0])*e,y=Q.a[1]+(Q.b[1]-Q.a[1])*e+lift,z=Q.a[2]+(Q.b[2]-Q.a[2])*e,va=Q.u<1;for(let i=0;i<2;i++){const t=time+i*1.7,w=Math.max(0,Math.sin(t*.8));kipu(DB,g,M.t(x+(i?.27:-.27),y+(va||calm?0:Math.max(0,Math.sin(t*2.2))**8*.08),z+.05,va?Math.atan2(Q.b[0]-Q.a[0],Q.b[2]-Q.a[2])*.7:i?-.15:.15,0,0,.76),{blink:!calm&&t%3.4<.13?.12:1,arm:va?1.3:0,wave:!calm&&w>.3?2.3+Math.sin(t*9)*.35:0,happy:va,look:calm?0:Math.sin(t*.7)*.16},i)}}
 DB.up(R.dy);render('mapa',W.lights,W.R,time);etiquetas()}
function viajar(id,ya){const c=SITIO[id].c,b=[c.x,c.y,c.z],Q=W.rob;if(!Q||ya){W.rob={a:b,b,u:1,d:0};return}if(Q.id===id)return;const e=ease(Q.u),a=Q.a.map((v,i)=>v+(Q.b[i]-v)*e);W.rob={a,b,u:calm?1:0,d:Math.hypot(a[0]-b[0],a[2]-b[2])};W.rob.id=id}
function etiquetas(){for(const e of $('pines').children){const s=SITIO[e.dataset.p],q=aPantalla(s.c.x,s.c.y+(W.rob&&Math.hypot(W.rob.b[0]-s.c.x,W.rob.b[2]-s.c.z)<.1?1.3:.05),s.c.z);e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`}const n=$('capi'),s=W.sel&&SITIO[W.sel];n.hidden=!s;if(s&&s.cc){const q=aPantalla(s.cc.x,s.cc.y+.62,s.cc.z);n.textContent=s.cap;n.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`}}
