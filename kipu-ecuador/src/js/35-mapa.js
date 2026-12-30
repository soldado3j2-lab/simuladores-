"use strict";
// ===== Mapa: el Ecuador flotando entre las nubes, una casilla por cada 0,1° =====
TH.mapa={...TH.paramo,sky:hex('#3f9fe6'),hor:hex('#a9d9f7'),sea:hex('#58b2ea'),dir:[.5,1,.42],si:2.35,ai:.95,sno:0,nub:[1.12,1.11,1.1],nub2:[.36,.56,.88]};
const MS=.5,GS=.42,OX=-11.5,OZ=-16.2,GX=-30.5,GZ=3.2,ABRE=.26,AGUA0=-.08;// AGUA0: altura del agua de la orilla
// Un color distinto para cada provincia vecina
const TINTE={costa:['#a3c24e','#bdbb58','#7fb553','#c7a95a','#a9cc6a'],sierra:['#5fae3e','#8dbb4a','#48985a','#a3a84c','#6fc06a'],oriente:['#3f9d46','#62b04a','#2f8a5c','#4fae7a','#7ab648'],islas:['#d3b872']},ALTURA={costa:.26,sierra:.8,oriente:.32,islas:.24};
// Más animales que también viven ahí
const EXTRA={carchi:['llama','conejo','condor'],imbabura:['llama','condor','colibri'],pichincha:['conejo','llama','tucan','oso','colibri'],cotopaxi:['llama','venado','oveja','conejo'],tungurahua:['oveja','colibri'],napo:['capibara','mariposa','oso','papagayo','danta'],chimborazo:['llama','oveja','condor','vicuna'],azuay:['llama','colibri','cuy','oveja'],guayas:['garza','papagayo','cangrejo','iguana','garza'],manabi:['garza','pelicano','iguana','piquero','garza','pelicano'],galapagos:['piquero','iguana','pelicano','tortuga','iguana'],esmeraldas:['tucan','cangrejo','mono','pelicano','rana'],santodomingo:['colibri','mariposa'],santaelena:['cangrejo','piquero'],losrios:['iguana','papagayo'],bolivar:['llama'],canar:['cuy'],eloro:['pelicano','iguana'],loja:['venado','papagayo','oveja','colibri','ardilla'],zamora:['oso','colibri','tucan'],morona:['mariposa','rana','mono','tucan','jaguar','capibara','oso'],pastaza:['mono','tucan','mariposa','danta','jaguar','papagayo','capibara'],orellana:['tucan','capibara','rana','mono','papagayo','mariposa'],sucumbios:['mono','papagayo','capibara','mariposa','danta','tucan']};
const SITIO={};// id -> {k, nom, reg, ani, dato, cap, t casillas, c centro, bor borde}
let CASILLAS=null,GR=null;const VEC=[[1,0],[-1,0],[0,1],[0,-1]],vecina=(c,d)=>GR.get((c.k==='i'?'g':'m')+(c.cx+d[0])+','+(c.f+d[1]));
// ABRE: cuánto se separan las provincias para que cada una sea su propia isla
const separa=(v,c)=>v+(v-c)*ABRE,desepara=(v,c)=>(v+c*ABRE)/(1+ABRE);
// De longitud y latitud a posición en el mundo
const mundo=(lo,la)=>lo<-85?[GX+((lo-GLO)/PASO-.5)*GS,GZ+((GLA-la)/PASO-.5)*GS]:[separa(OX+((lo-LO0)/PASO-.5)*MS,2),separa(OZ+((LA0-la)/PASO-.5)*MS,0)];
// Mar de verdad: se llena desde el oeste, para no confundir con agua los huecos de la frontera
let MAR=null;function llenarMar(){const H=VECI.length,A=VECI[0].length,tie=(x,y)=>VECI[y][x]!=='.'||GR.has('m'+(x-20)+','+(y-30));MAR=new Uint8Array(A*H);const P=[0];MAR[0]=1;while(P.length){const i=P.pop(),x=i%A,y=i/A|0;for(const[a,b]of VEC){const X=x+a,Y=y+b,j=Y*A+X;if(X>=0&&Y>=0&&X<A&&Y<H&&!MAR[j]&&!tie(X,Y)){MAR[j]=1;P.push(j)}}}}
// casilla del mapa grande (cx, f): 1 si es mar
const esMar=(cx,f)=>{const A=VECI[0].length,x=Math.max(0,Math.min(A-1,cx+20)),y=Math.max(0,Math.min(VECI.length-1,f+30));return MAR[y*A+x]};
// Casilla de una longitud y latitud (o la más cercana que sea tierra, de la provincia k si se pide)
function cas(lo,la,k){const g=lo<-85,cx=g?(lo-GLO)/PASO:(lo-LO0)/PASO,f=g?(GLA-la)/PASO:(LA0-la)/PASO;let m=99,o=null;for(const c of CASILLAS)if((c.k==='i')===g&&(!k||c.k===k)){const d=Math.hypot(c.cx+.5-cx,c.f+.5-f);if(d<m){m=d;o=c}}return o}
// Casillas seguidas por donde pasa una línea
function traza(P){const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<=24;j++){const u=j/24,c=cas(P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u),a=o[o.length-1];if(c===a)continue;if(a&&a.cx!==c.cx&&a.f!==c.f){const e=GR.get('m'+c.cx+','+a.f)||GR.get('m'+a.cx+','+c.f);if(e&&e!==o[o.length-2])o.push(e)}o.push(c)}return o}
let RUTAS=null;
function trazar(){if(CASILLAS)return;CASILLAS=[];GR=new Map;const mete=(R,s,ox,oz,g)=>R.forEach((f,z)=>[...f].forEach((k,x)=>{if(k!=='.'){const c={k,x:ox+x*s,z:oz+z*s,s,f:z,cx:x,u:''};CASILLAS.push(c);GR.set(g+x+','+z,c)}}));
 mete(MAPA,MS,OX,OZ,'m');mete(GALA,GS,GX,GZ,'g');llenarMar();
 const reg=k=>TIERRA[k][2],sie=CASILLAS.filter(c=>reg(c.k)==='sierra'),no=CASILLAS.filter(c=>c.k!=='i'&&reg(c.k)!=='sierra'),dm=(c,l)=>{let m=1e9;for(const q of l){const d=(q.cx-c.cx)**2+(q.f-c.f)**2;if(d<m)m=d}return Math.sqrt(m)};
 // al mar da la casilla sin vecina que tampoco toca otro país
 for(const c of CASILLAS){c.V=VEC.map(d=>vecina(c,d)||null);c.costa=c.V.map((q,i)=>!q&&(c.k==='i'||!!esMar(c.cx+VEC[i][0],c.f+VEC[i][1])));c.mar=c.costa.includes(true)}
 for(const c of CASILLAS){const r=reg(c.k),b=ALTURA[r];// dos cordilleras a los lados y el valle en medio; las estribaciones bajan hacia la Costa y el Oriente
  const y=r==='sierra'?b+.5*Math.exp(-((dm(c,no)-2.4)**2)/2.6)+rnd(c.cx,c.f)*.12:r==='islas'?b+rnd(c.cx,c.f)*.08:b+.5*Math.exp(-dm(c,sie)/1.9)+rnd(c.cx,c.f)*.07;c.y=Math.round(y/.06)*.06;
  c.golfo=(c.k==='j'||c.k==='g')&&c.cx>8&&c.f>38||c.k==='h'&&c.cx+.5>(-79.25-LO0)/PASO;if(c.mar){c.y=.1;c.playa=!c.golfo||rnd(c.cx,c.f*3)<.25}else if(r==='costa'){const d=c.V.some(q=>q&&q.mar);if(d){c.y=.18;c.palmar=1}}}
 for(const k in TIERRA){const[id,nom,re,ani,dato,cap]=TIERRA[k],t=CASILLAS.filter(c=>c.k===k),mx=t.reduce((a,c)=>a+c.x,0)/t.length,mz=t.reduce((a,c)=>a+c.z,0)/t.length;
  const ex=k==='i'?0:(mx-2)*ABRE,ez=k==='i'?0:mz*ABRE;t.forEach(c=>{c.x+=ex;c.z+=ez});SITIO[id]={k,id,nom,reg:re,ani,dato,cap,t,mx:mx+ex,mz:mz+ez,n:ORDEN.indexOf(k),lug:[]}}
 // colores: cada provincia toma uno que no use ninguna vecina
 const ve={};for(const c of CASILLAS)for(const q of c.V)if(q&&q.k!==c.k)(ve[c.k]=ve[c.k]||new Set).add(q.k);
 for(const k of Object.keys(TIERRA).sort((a,b)=>(ve[b]||new Set).size-(ve[a]||new Set).size)){const S=SITIO[TIERRA[k][0]],u=[...ve[k]||[]].map(q=>SITIO[TIERRA[q][0]]).filter(q=>q.tin).map(q=>q.tin);S.tin=TINTE[S.reg].find(t=>!u.includes(t))||TINTE[S.reg][0]}
 RUTAS={rios:{},vias:{}};
 for(const k in RIOS){const t=RUTAS.rios[k]=traza(RIOS[k]);let y=9;for(const c of t){c.u='rio';y=Math.min(y,c.y);c.y=Math.max(c.mar?.06:.14,Math.min(y,c.y))}}
 for(const k in VIAS){RUTAS.vias[k]=traza(VIAS[k]);for(const c of RUTAS.vias[k])if(!c.u)c.u='via';else if(c.u==='rio')c.puente=1}
 const libre=(lo,la,u)=>{let m=99,o=null;const b=cas(lo,la);for(const c of CASILLAS)if((!c.u||u==='ciu'&&c.u==='via')&&c.k===b.k){const d=Math.hypot(c.cx-b.cx,c.f-b.f);if(d<m){m=d;o=c}}if(o)o.u=u;return o};
 for(const v of VOLCANES)v.c=libre(v[1],v[2],'vol');
 for(const c of CIUDADES){c.t=[libre(c[1],c[2],'ciu')]}
 for(const h of HITOS)h.c=libre(h[1],h[2],'hito');
 for(const v of VOLCANES)for(const c of CASILLAS)if(!c.u&&Math.hypot(c.x-v.c.x,c.z-v.c.z)<v[3]*.5)c.u='falda';
 for(const c of CIUDADES)for(let i=1;i<[1,3,7][c[3]-1];i++)c.t.push(libre(c[1],c[2],'ciu'));
 const lug=(c,n,t)=>{const S=SITIO[TIERRA[c.k][0]];if(n&&!S.cap.includes(n))S.lug.push({c,n,t})};CIUDADES.forEach(c=>lug(c.t[0],c[0],'c'));VOLCANES.forEach(v=>lug(v.c,v[0],'v'));HITOS.forEach(h=>lug(h.c,h[3],'h'));
 for(const id in SITIO){const S=SITIO[id],d=c=>Math.hypot(c.x-S.mx,c.z-S.mz);S.c=S.t.filter(c=>!c.u).concat(S.t.filter(c=>c.u==='via')).reduce((a,c)=>d(c)<d(a)-.01?c:a);S.c.u=S.c.u||'cen';
  S.r=Math.max(...S.t.map(c=>Math.max(Math.abs(c.x-S.mx),Math.abs(c.z-S.mz)*.9)));S.bor=[];for(const c of S.t)VEC.forEach((v,i)=>{const q=c.V[i];if(!q||q.k!==c.k)S.bor.push([c.x+v[0]*(c.s*.5-.02),c.y+.03,c.z+v[1]*(c.s*.5-.02),v[0]?.07:c.s,v[0]?c.s:.07,!q||c.cx+c.f<=q.cx+q.f?1:0,!!q])})}
 for(const c of CIUDADES){const s=Object.values(SITIO).find(s=>s.cap.startsWith(c[0])||s.cap.includes('('+c[0]));if(s)s.cc=c.t[0]}
 SITIO.galapagos.cc=cas(-89.6,-.9)}
const hecha=p=>{const l=NIVELES.filter(l=>l.pr===p&&!l.en);return l.length&&l.every(pasado)};
// ---------- piezas pequeñas (px pone una pieza en x, y, z con tamaño)
const px=(n,x,y,z,sx,sy,sz,c,e=0,ry=0,rx=0,rz=0)=>SB.put(n,M.t(x,y,z,ry,rx,rz,sx,sy,sz),typeof c==='string'?col(c):c,e);
function casita(x,y,z,s,k){const w=['#f8f3e6','#f3c969','#9fd0e6','#f2a7a0','#cfe3a8'][k%5];px('cubo',x,y+.06*s,z,.15*s,.12*s,.15*s,w);px('roof',x,y+.16*s,z,.25*s,.1*s,.25*s,C.tile,0,Math.PI/4);px('cubo',x,y+.035*s,z+.077*s,.045*s,.07*s,.01,C.wood)}
function edificio(x,y,z,h,k){const w=['#e9eef4','#cfe0ee','#f4e2c6','#dfe3ea'][k%4];px('cubo',x,y+h/2,z,.13,h,.13,w);for(let i=1;i<h/.07;i++)px('cubo',x,y+i*.07,z,.135,.022,.135,'#5f8fb8',.15);px('cubo',x,y+h+.01,z,.07,.03,.07,C.rk)}
function iglesia(x,y,z,s){px('cubo',x,y+.09*s,z-.05*s,.15*s,.18*s,.26*s,C.w);px('roof',x,y+.22*s,z-.05*s,.26*s,.1*s,.34*s,C.tile,0,Math.PI/4);for(const k of[-1,1]){px('cubo',x+k*.07*s,y+.15*s,z+.1*s,.07*s,.3*s,.07*s,C.w);px('con',x+k*.07*s,y+.35*s,z+.1*s,.09*s,.12*s,.09*s,'#3f8fd8')}}
function pino(x,y,z,s){px('cubo',x,y+.04*s,z,.035*s,.1*s,.035*s,C.wood);px('con',x,y+.15*s,z,.2*s,.18*s,.2*s,'#3f8f46');px('con',x,y+.25*s,z,.14*s,.15*s,.14*s,'#57aa52')}
function arbol(x,y,z,s,c){px('cubo',x,y+.09*s,z,.045*s,.2*s,.045*s,C.wood);px('bolita',x,y+.24*s,z,.28*s,.2*s,.28*s,c);px('bolita',x+.05*s,y+.32*s,z+.03*s,.18*s,.15*s,.18*s,col(c).map(v=>v*1.35))}
function palmita(x,y,z,s){for(let i=0;i<3;i++)px('cubo',x+i*i*.008*s,y+(.05+i*.09)*s,z,.04*s,.1*s,.04*s,i%2?C.wood:C.ll2);for(let i=0;i<6;i++)SB.put('bolita',M.mul(M.t(x+.03*s,y+.29*s,z,i*1.05,1.25,0),M.t(0,.1*s,0,0,0,0,.06*s,.24*s,.02*s)),i%2?C.hoja:C.pale)}
// Copa ancha y árbol gigante de la Amazonía
const VJ=['#2f8a3c','#3c9a44','#267a3a','#4aa548'];
function copon(x,y,z,s,k){const c=col(VJ[(k%4+4)%4]);px('cubo',x,y-.1*s,z,.12*s,.7*s,.12*s,C.wood);px('bolita',x,y+.25*s,z,1.5*s,.72*s,1.4*s,c);for(let i=0;i<2;i++)px('bolita',x+Math.sin(i*2.1+k)*.45*s,y+(.38+i*.07)*s,z+Math.cos(i*2.1+k)*.42*s,.85*s,.6*s,.8*s,c.map(v=>v*(1+i*.18)))}
function ceibon(x,y,z,s,k){const t=col('#b09a78');px('cil',x,y+.4*s,z,.11*s,.85*s,.11*s,t);for(let i=0;i<3;i++)px('con',x+Math.sin(i*2.1)*.05*s,y+.1*s,z+Math.cos(i*2.1)*.05*s,.12*s,.26*s,.12*s,t);copon(x,y+.72*s,z,.62*s,k)}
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
 panecillo(c){px('cono',c.x,c.y+.13,c.z,.62,.34,.6,'#5f9a45');px('cubo',c.x,c.y+.3,c.z,.1,.06,.1,C.st);px('con',c.x,c.y+.42,c.z,.12,.24,.12,C.w);px('bolita',c.x,c.y+.55,c.z,.07,.08,.07,C.w);for(const k of[-1,1])px('bolita',c.x+k*.08,c.y+.47,c.z-.03,.12,.17,.02,C.w,0,0,0,k*-.6)},
 teleferico(c){for(const[x,h]of[[-.2,.2],[.2,.42]])px('cubo',c.x+x,c.y+h/2,c.z,.03,h,.03,C.st);px('cubo',c.x,c.y+.32,c.z,.46,.012,.012,C.dk,0,0,0,.5);px('losa',c.x,c.y+.23,c.z,.12,.1,.09,C.red);px('cubo',c.x,c.y+.24,c.z,.125,.035,.095,'#cfe8f5',.3)},
 puerto(c){['#cf2440','#2f7bea','#f7b928','#1f9c94'].forEach((k,i)=>px('cubo',c.x-.15+(i%2)*.17,c.y+.05+(i>>1)*.09,c.z+.12,.15,.08,.09,k));for(const k of[-.09,.09])px('cubo',c.x+k,c.y+.2,c.z-.1,.025,.4,.025,'#ff8a2b');px('cubo',c.x,c.y+.4,c.z-.04,.23,.035,.05,'#ff8a2b');px('cubo',c.x,c.y+.4,c.z-.1,.04,.035,.5,'#ff8a2b')},
 hoteles(c){edificio(c.x-.13,c.y,c.z-.1,.42,0);edificio(c.x+.06,c.y,c.z-.12,.56,1);edificio(c.x+.2,c.y,c.z-.06,.34,2);px('cil',c.x-.02,c.y+.01,c.z+.1,.2,.02,.12,C.agua2,.4);palmita(c.x+.17,c.y,c.z+.13,.8)},
 camaronera(c){for(const x of[-.12,.12])for(const z of[-.12,.12]){px('cubo',c.x+x,c.y+.012,c.z+z,.225,.03,.225,'#9a7a4e');px('cubo',c.x+x,c.y+.02,c.z+z,.185,.03,.185,(x+z)?C.agua2:C.agua,.2)}},
 petroleo(c){for(const k of[-1,1])px('cubo',c.x+k*.05,c.y+.12,c.z,.025,.26,.03,C.st,0,0,0,k*.3);px('cubo',c.x,c.y+.25,c.z,.34,.04,.04,C.red,0,0,0,-.2);px('cubo',c.x+.17,c.y+.2,c.z,.05,.13,.06,C.dk);for(const z of[-.16,.16])px('cil',c.x-.12,c.y+.07,c.z+z,.13,.14,.13,C.w)},
 vilcabamba(c){casita(c.x-.12,c.y,c.z-.1,1,0);iglesia(c.x+.1,c.y,c.z-.05,.8);casita(c.x-.05,c.y,c.z+.14,1,1)},
 cascada(c){px('rock',c.x,c.y+.13,c.z-.08,.42,.36,.3,'#6f7f6a');px('cubo',c.x,c.y+.13,c.z+.07,.1,.3,.03,'#bfeaff',.5);px('cil',c.x,c.y+.01,c.z+.14,.26,.02,.16,C.agua2,.3);for(let i=0;i<3;i++)px('bolita',c.x-.05+i*.05,c.y+.03,c.z+.1,.06,.05,.05,C.w,.4)}};
function volcan(c,s,nieve,bs){const z=s*1.02;px('bolita',c.x,c.y,c.z,1.1*z,.4*z,1.05*z,bs);px('cono',c.x,c.y+.46*z,c.z,z,.95*z,z,nieve?'#73829a':'#7d7f63',0,s*9);if(nieve){SB.put('nieve',M.t(c.x,c.y+.46*z,c.z,s*9,0,0,z,.95*z,z),C.w);for(let i=0;i<5;i++)px('bolita',c.x+Math.sin(i*1.26)*.25*z,c.y+(.44-(i%2)*.06)*z,c.z+Math.cos(i*1.26)*.25*z,.13*z,.2*z,.13*z,C.w)}else px('cil',c.x,c.y+.93*z,c.z,.13*z,.02,.13*z,'#5b4a40')}
// Tramo de c a q sobre el suelo de cada una: cinta de ancho w; tablas sobre el agua
function cinta(c,q,w,k,dy,tab){const dx=q.x-c.x,dz=q.z-c.z,d=Math.hypot(dx,dz);if(d>3.2)return;const a=Math.atan2(dx,dz),h=d/2+w*.3;for(const[p,s]of[[c,1],[q,-1]])px('cubo',p.x+dx/d*s*(h/2-w*.15),p.y+dy,p.z+dz/d*s*(h/2-w*.15),w,.02,h,tab&&(p.u==='rio'||c.k!==q.k)?C.wood:k,0,a);if(Math.abs(c.y-q.y)>.05)px('cubo',(c.x+q.x)/2,(c.y+q.y)/2+dy,(c.z+q.z)/2,w,Math.abs(c.y-q.y)+.02,.03,k,0,a)}
// ---------- suelo: todas las casillas en una sola malla. Solo se hacen las caras que se ven
function mallaSuelo(P){const p=[],n=[],k=[],I=[],cara=(a,b,c,d,N,K,e=0)=>{const i=p.length/3;for(const v of[a,b,c,d]){p.push(...v);n.push(...N);k.push(K[0],K[1],K[2],e)}I.push(i,i+1,i+2,i,i+2,i+3)},E=.04;
 for(const c of CASILLAS){const h=c.s/2,H=h-E,{x,z}=c,y=c.ty,K=c.col,e=c.u==='rio'?.18:0;cara([x-H,y,z-H],[x-H,y,z+H],[x+H,y,z+H],[x+H,y,z-H],[0,1,0],K,e);
  VEC.forEach(([a,b],i)=>{const u=[-b,a],q=c.V[i],t=q&&q.k===c.k?q.ty:-.34,Y=y-E,A=(s,r,yy)=>[x+a*r+u[0]*s,yy,z+b*r+u[1]*s];cara(A(-H,H,y),A(H,H,y),A(h,h,Y),A(-h,h,Y),[a*.7,.7,b*.7],K.map(v=>v*1.06),e);if(t<y-.01)cara(A(-h,h,Y),A(h,h,Y),A(h,h,t-E),A(-h,h,t-E),[a,0,b],c.lado)})}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);[[p,0,3],[n,1,3],[k,6,4]].forEach(([d,l,t])=>{gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,t,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);R.suelo={vao,c:I.length}}
function pintarSuelo(){const g=R.suelo;if(!g)return;gl.vertexAttrib4f(2,1,0,0,0);gl.vertexAttrib4f(3,0,1,0,0);gl.vertexAttrib4f(4,0,0,1,0);gl.vertexAttrib4f(5,0,0,0,1);gl.bindVertexArray(g.vao);gl.drawElements(gl.TRIANGLES,g.c,gl.UNSIGNED_INT,0)}
// ---------- agua de la orilla: un plano que solo se pinta cerca de la playa y se pierde entre las nubes
const MRX=-42,MRZ=-32,MRA=76,MRH=64,MRP=8;// esquina, tamaño y puntos por unidad
let ORI=null;// distancia a la tierra y cantidad de agua en cada punto
const LAGOS=[[-81.45,-1.42,2],[-81.4,-2.65,1.2]];// pozas más grandes, para ballenas y botes: lon, lat, radio
function campoAgua(){if(ORI)return ORI;const A=MRA*MRP,H=MRH*MRP,g=new Float32Array(A*H),m=new Float32Array(A*H),t=new Float32Array(A*H),suave=g=>{for(let r=0;r<2;r++)for(const[o,d,s]of[[g,t,1],[t,g,A]])for(let q=0;q<A*H;q++){let a=0;for(let k=-2;k<=2;k++){const w=q+k*s;a+=o[w<0||w>=A*H||s===1&&(w/A|0)!==(q/A|0)?q:w]}d[q]=a/5}};
 for(let j=0;j<H;j++)for(let i=0;i<A;i++){const x=MRX+(i+.5)/MRP,z=MRZ+(j+.5)/MRP;m[j*A+i]=x<-19||esMar(Math.floor((desepara(x,2)-OX)/MS+.5),Math.floor((desepara(z,0)-OZ)/MS+.5))?1:0}
 for(const c of CASILLAS){const a=Math.round((c.x-c.s/2-MRX)*MRP),b=Math.round((c.z-c.s/2-MRZ)*MRP),l=Math.round(c.s*MRP)+1;for(let j=b;j<b+l;j++)for(let i=a;i<a+l;i++)g[j*A+i]=1}
 suave(g);suave(m);const D=new Float32Array(A*H).fill(99),pas=(q,l)=>{for(const[o,w]of l){const v=q+o;if(v>=0&&v<A*H&&D[v]+w<D[q])D[q]=D[v]+w}};for(let q=0;q<A*H;q++)if(g[q]>=.5)D[q]=0;for(let q=0;q<A*H;q++)pas(q,[[-1,1],[-A,1],[-A-1,1.41],[-A+1,1.41]]);for(let q=A*H;q--;)pas(q,[[1,1],[A,1],[A+1,1.41],[A-1,1.41]]);
 const L=LAGOS.map(([lo,la,r])=>[...mundo(lo,la),r]),w=new Float32Array(A*H);for(let q=0;q<A*H;q++){D[q]/=MRP;const x=MRX+(q%A+.5)/MRP,z=MRZ+((q/A|0)+.5)/MRP,o=Math.sin(x*1.1+z*.7)*.28+Math.sin(z*1.7-x*.6)*.22;let d=D[q]-1.25-o;for(const[a,b,r]of L)d=Math.min(d,Math.hypot(x-a,(z-b)*1.15)-r-o*.6);w[q]=Math.max(0,Math.min(1,.5-d*1.1))*Math.max(0,Math.min(1,m[q]*3-1.6))}
 return ORI={A,H,D,w,en:(x,z)=>{const i=(x-MRX)*MRP|0,j=(z-MRZ)*MRP|0;return i<0||j<0||i>=A||j>=H?[99,0]:[D[j*A+i],w[j*A+i]]}}}
function mallaAgua(){const{A,H,D,w}=campoAgua(),T=new Uint8Array(A*H*4);for(let q=0;q<A*H;q++){T[q*4]=Math.min(255,D[q]*50);T[q*4+1]=w[q]*255}
 const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,A,H,0,gl.RGBA,gl.UNSIGNED_BYTE,T);for(const f of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,f,gl.LINEAR);for(const f of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,f,gl.CLAMP_TO_EDGE);gl.activeTexture(gl.TEXTURE0);
 R.mar={tx,...prog(`#version 300 es
 uniform mat4 vp,lp;out vec3 w;out vec4 sh;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);w=vec3(${MRX}.+q.x*${MRA}.,${AGUA0},${MRZ}.+q.y*${MRH}.);sh=lp*vec4(w,1.);gl_Position=vp*vec4(w,1.);}`,F3+`in vec3 w;in vec4 sh;out vec4 o;uniform sampler2D df;uniform sampler2DShadow sm;uniform vec3 eye,hor,sc,amb;uniform float t,fogA;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
 void main(){vec2 u=(w.xz-vec2(${MRX}.,${MRZ}.))/vec2(${MRA}.,${MRH}.);vec4 m=texture(df,u);if(m.g<.02)discard;float d=m.r*5.1,n=ns(w.xz*1.7+t*.12);
 vec3 s=sh.xyz/sh.w*.5+.5;float S=1.;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)S=texture(sm,vec3(s.xy,s.z-.001));
 vec3 c=mix(vec3(.16,.74,.72),vec3(.04,.50,.74),smoothstep(.05,1.3,d));
 float ola=smoothstep(.8,.96,sin(d*8.-t*1.3+n*3.))*smoothstep(1.5,.25,d);float esp=1.-smoothstep(.1,.17,d+.05*sin(t*1.1+n*6.));c=mix(c,vec3(.93,.98,1.),max(ola*.75,esp));
 c+=vec3(.5,.6,.6)*smoothstep(.88,.97,ns(vec2(w.x*2.2+t*.1,w.z*9.)))*.35;
 // al borde se vuelve espuma y luego nube
 c=mix(vec3(1.02,1.04,1.06),c,smoothstep(.3,.75,m.g+(n-.5)*.25));c*=sc*.34*(.5+.5*S)+amb*.34;
 float f=clamp((length(eye-w)-fogA)/45.,0.,.7);c=mix(c,hor,f);c=c/(c*.28+.86);o=vec4(pow(c,vec3(1./2.2)),smoothstep(.04,.42,m.g));}`)}}
function pintarMar(T,time,sd,lp){const s=R.mar;if(!s)return;gl.useProgram(s.p);gl.uniformMatrix4fv(s.u.vp,false,cam.vp);gl.uniformMatrix4fv(s.u.lp,false,lp);gl.uniform3fv(s.u.eye,cam.eye);gl.uniform3fv(s.u.hor,T.hor);gl.uniform3fv(s.u.sc,T.sun.map(x=>x*T.si));gl.uniform3fv(s.u.amb,T.amb.map(x=>x*T.ai*1.25));gl.uniform1f(s.u.t,calm?0:time);gl.uniform1f(s.u.fogA,cam.dist+9);gl.uniform1i(s.u.sm,0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,s.tx);gl.uniform1i(s.u.df,2);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.colorMask(true,true,true,false);gl.depthMask(false);gl.bindVertexArray(R.ev);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);gl.colorMask(true,true,true,true);gl.disable(gl.BLEND)}
// Mar de nubes debajo, nubes pegadas al borde del país y otras alrededor del agua
function nublar(){NUB=[];const F=campoAgua();let k=0;for(let z=-40;z<32;z+=5)for(let x=-52;x<46;x+=5.8){k++;const X=x+(rnd(k,1)-.5)*3,Z=z+(rnd(k,2)-.5)*3,[d]=F.en(X,Z);if(d<.05&&CASILLAS.filter(c=>Math.hypot(c.x-X,c.z-Z)<2.4).length>45)continue;if(rnd(k,9)<.86)nube(X,-3.6-rnd(k,3)*1.8,Z,1.5+rnd(k,4)*1.3,7,k)}
 for(let z=-26;z<29;z+=1.5)for(let x=-42;x<29;x+=1.6){k++;const X=x+(rnd(k,1)-.5)*1.2,Z=z+(rnd(k,2)-.5)*1.2,[d,w]=F.en(X,Z),r=rnd(k,3);if(d<.35||w>.45)continue;if(w>.02||d<1.3){if(r<.5)nube(X,-.66-rnd(k,4)*.35,Z,.5+rnd(k,5)*.34,6,k)}else if(d<5&&r<.2)nube(X,-1.5-rnd(k,4)*.9,Z,.8+rnd(k,5)*.7,7,k)}
 for(const[x,z,s]of[[-34,-12,1.2],[-20,-13,1],[-31,4,1],[-13,-20,1.1],[-14,17,1.2],[12,-17,1.1],[19,-12,1.3],[25,0,1.2],[20,13,1.3],[11,16,1],[-24,18,1.2]])nube(x,.5,z,s,8,x*3+z);for(const c of CASILLAS)if(reg0(c)==='oriente'&&!c.an&&!c.u&&rnd(c.cx*5,c.f*9)<.02)nube(c.x,c.y+.62,c.z,.2+rnd(c.f,c.cx)*.12,5,c.cx+c.f);subirNubes()}
const reg0=c=>TIERRA[c.k][2];
// ---------- de lejos: una o dos figuras grandes por provincia. Con @ es un animal; si no, un lugar o algo típico
const FIGURA={carchi:['frailejon','@conejo'],imbabura:['@oso'],pichincha:['mitad','@colibri'],cotopaxi:['@condor'],tungurahua:['@cuy'],napo:['@mono'],chimborazo:['@vicuna'],azuay:['cupulas','@venado'],guayas:['rueda','@iguana'],manabi:['sombrero','@piquero'],galapagos:['@tortuga','faro'],esmeraldas:['palmas','@papagayo'],santodomingo:['@tucan'],santaelena:['sombrillas'],losrios:['cacao'],bolivar:['@oveja'],canar:['ingapirca'],eloro:['banano'],loja:['portal','@ardilla'],zamora:['@mariposa'],morona:['choza','@danta'],pastaza:['choza','@rana'],orellana:['torre','@jaguar'],sucumbios:['cascada','@delfin']};
const TALLA={condor:.62,danta:.74,jaguar:.86,tortuga:.86,iguana:.84,piquero:.9,mariposa:1.15};// los más grandes o que vuelan se achican un poco
const MOLDE={};// piezas de cada dibujo, para repetirlo más grande
function molde(n){if(MOLDE[n])return MOLDE[n];const l=[],o=SB.put;SB.put=(...a)=>{l.push(a)};try{n==='palmas'?(palmita(-.14,0,-.06,1.15),palmita(.14,0,.04,1.5)):DIBUJO[n]({x:0,y:0,z:0})}finally{SB.put=o}return MOLDE[n]=l}
function figuras(){W.fig=[];const pin=Object.values(SITIO).map(s=>[s.c.x,s.c.z,numP(s.id)<0?.75:1]);for(const v of VOLCANES)pin.push([v.c.x,v.c.z-.4*v[3],1.1]);
 for(const S of Object.values(SITIO).sort((a,b)=>a.t.length-b.t.length))for(const f of FIGURA[S.id]||[]){const e=Math.max(.72,Math.min(1.12,.45+S.r*.17))*(TALLA[f.slice(1)]||1),alto=e*.8;let m=-9,o=null;for(const c of S.t){if(c.u==='vol'||c.u==='falda')continue;const X=c.x,Z=c.z-alto*.75,d=Math.min(2.6,...pin.map(([x,z,k])=>Math.hypot(x-X,z-Z)/k)),b=c.V.filter(q=>q&&q.k===c.k).length*.16;if(d+b>m){m=d+b;o=c}}
  pin.push([o.x,o.z-alto*.75,1.15]);W.fig.push({id:S.id,f,x:o.x,y:o.y,z:o.z,e})}}
function verFiguras(time){const u=Math.min(1,(cam.dist-30)/7);if(u<=0||DON==='prov')return;W.fig.forEach((q,i)=>{const b=W.brinco[q.id],an=q.f[0]==='@',t=time+i*1.37;let y=q.y-(q.f==='@condor'?q.e*1.7:0);if(b!==undefined&&!calm)y+=Math.abs(Math.sin(b*9))*.7*Math.max(0,1-b/1.1);else if(an&&!calm)y+=Math.max(0,Math.sin(t*.9))**24*.3;
  if(an)FAUNA[q.f.slice(1)](DB,M.t(q.x,y,q.z,.35,0,0,q.e*3.1*u),t);else{const m=M.t(q.x,y,q.z,0,0,0,q.e*4*u);for(const[n,p,c,e]of molde(q.f))DB.put(n,M.mul(m,p),c,e)}})}
function armarMapa(){LIG=LIGERO;trazar();SB.clear();W={mapa:true,ho:[0,0],L:{th:'mapa'},lights:[],R:18,ani:[],humo:[],parts:[],brinco:{},sel:null,rob:null,movil:[],ruta:[]};
 gl.bindTexture(gl.TEXTURE_2D,R.hm);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,24,24,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(576));const paramo=col('#8a8f4a'),monte=col('#4f9a48');
 for(const id in SITIO){const S=SITIO[id],pc=provDe(id),base=pc?col(S.tin).map((q,i)=>q*.18+(col(pc.col)[i]*1.25+.035)*.82):col('#e2d3ae').map((q,i)=>q*.72+col(S.tin)[i]*.28),su=S.reg==='costa'||S.reg==='islas'?TH.costa:TH.paramo;
  for(const c of S.t){const r=rnd(c.cx+3,c.f+7),agua=c.u==='rio';c.ty=agua?c.y-.05:c.y;c.lado=(c.playa?col('#d9b878'):su.soil).map(q=>q*(.9+r*.15));
   if(agua)c.col=((c.cx+c.f)%2?C.agua2:C.agua).map((q,i)=>pc?q:q*.45+base[i]*.55);else if((c.playa||c.palmar)&&(pc||S.reg==='islas'))c.col=col(c.playa?'#f7e3ae':'#dccf86').map(q=>q*(.95+r*.07));else if(pc&&c.mar&&c.golfo)c.col=col('#7f9a55');
   else{const p=!pc&&S.reg!=='sierra'?0:pc?0:S.reg==='sierra'?Math.max(0,Math.min(.8,(c.y-1.05)*3)):0,m=pc||S.reg==='oriente'?0:S.reg==='costa'?Math.min(.7,Math.max(0,(c.y-.42)*2.4)):0;c.col=base.map((q,i)=>((q*(1-p)+paramo[i]*p)*(1-m)+monte[i]*m)*((c.cx+c.f)%2?1:.965)*(.98+r*.04))}
   if(agua&&r>.6)px('cubo',c.x,c.ty+.012,c.z+(r-.8)*.5,.14,.008,.02,C.w,.5)}
  for(const[x,y,z,a,b]of S.bor)px('cubo',x,y-.035,z,a===.07?.05:a+.05,.04,b===.07?.05:b+.05,'#fff6dc',.35);
  // animales: en casillas libres y lejos entre sí
  const nl=nivelesDe(id).length,luz=nl?lugares(id,nl):[];for(const c of S.t)c.claro=luz.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<.8);
  const oc=[S.c,...luz,...S.t.filter(c=>c.u==='vol'||c.u==='ciu'||c.u==='hito')],lib=S.t.filter(c=>!c.u&&!c.claro),lejos=()=>{let m=-1,o=null;for(const c of lib){if(oc.includes(c))continue;const b=c.V.filter(q=>q&&q.k===c.k).length,v=Math.min(3.4,...oc.map(q=>Math.hypot(q.x-c.x,q.z-c.z)))+b*.12;if(v>m){m=v;o=c}}if(o){oc.push(o);o.an=1;o.V.forEach(q=>{if(q)q.an=1})}return o};
  for(const c of S.t)c.an=0;for(const f of[S.ani,...EXTRA[id]||[]]){const c=lejos();if(c)W.ani.push({f,x:c.x,y:c.y,z:c.z,g:.4-rnd(c.cx,c.f)*.9,s:f===S.ani?1.35:1,id})}
  if(id==='sucumbios'){const h=HITOS.find(h=>h[3]==='Cuyabeno').c,d=W.ani.find(a=>a.f==='delfin');d.x=h.x+.25;d.y=h.y;d.z=h.z}}
 mallaSuelo();mallaAgua();
 // la piedra que cuelga debajo de cada isla
 for(const c of CASILLAS){const d=c.V.filter(q=>q&&q.k===c.k).length,r=rnd(c.cx+3,c.f+7);if(d<4)SB.put('under',M.t(c.x,-.42-.12*d-r*.25,c.z,r*6,0,0,c.s*1.5,.55+d*.24+r*.5,c.s*1.5),(c.playa?TH.costa:TH.paramo).und.map(q=>q*(.9+r*.2)))}
 // la selva sigue más allá del borde: copas que se asoman entre las nubes
 for(const c of CASILLAS)if(reg0(c)==='oriente')c.V.forEach((q,i)=>{if(q)return;const[a,b]=VEC[i];for(let j=0;j<1;j++){const u=rnd(c.cx+j,c.f*3+i),d=.42+j*.6+u*.25;copon(c.x+a*d+(b?(u-.5)*.6:0),-.5-j*.4-u*.2,c.z+b*d+(a?(u-.5)*.6:0),.52+j*.16+u*.2,c.cx+c.f+j)}});
 for(const id in SITIO){const S=SITIO[id];
  // vegetación y cultivos
  for(const c of S.t){if(c.u||c.an||c.claro)continue;const r=rnd(c.cx*3+1,c.f*5+2),q=rnd(c.f*7,c.cx*3),n=c.s,X=(a,b)=>[c.x+a*n,c.y,c.z+b*n];
   if(c.palmar){if(r<.6){palmita(...X(-.18,-.12),1.15);palmita(...X(.18,.14),.95)}else if(r<.75){mata(...X(-.1,.1),.9,'#a5d65a');mata(...X(.2,-.15),.7)}else if(r<.86)casita(c.x,c.y,c.z,1,c.cx)}
   else if(c.playa){if(r<.42)palmita(...X(.1,-.1),1.1);else if(r<.55)px('bolita',c.x,c.y+.02,c.z,.07,.05,.09,C.w);else if(r<.63){px('cubo',c.x,c.y+.09,c.z,.015,.18,.015,C.w);px('con',c.x,c.y+.19,c.z,.22,.08,.22,['#ef5f8f','#2f8bff','#ffc52e'][c.f%3])}}
   else if(c.mar&&c.golfo)for(let i=0;i<3;i++){const x=c.x+(i-1)*.15,z=c.z+(rnd(i,c.cx+c.f)-.5)*.3;for(const k of[-1,1])px('cubo',x+k*.03,c.y+.05,z,.015,.13,.015,C.wood,0,0,0,k*.4);px('bolita',x,c.y+.17,z,.24,.17,.22,i%2?'#3f8a4a':'#2f7a44')}// manglar
   else if(S.reg==='oriente'){if(r>.93&&c.y<.6){ceibon(c.x,c.y,c.z,1+q*.35,c.cx+c.f);continue}const k=c.y>.5?1:r<.7?2:0;if(r<.3&&c.y<.6)copon(c.x,c.y+.17,c.z,.36+q*.16,c.cx+c.f);else for(let i=0;i<k+(r<.2?1:0);i++)arbol(...X([-.24,.22,.02][i]+(q-.5)*.12,[-.2,.12,.3][i]),.9+rnd(i,c.cx+c.f)*.55,['#2f8a3c','#3c9a44','#267a3a'][(c.cx+i)%3]);if(!k||r<.1)mata(...X(.2,-.2),.8)}
   else if(S.reg==='costa'){if(r<.27){const K=S.k==='m'||S.k==='j'?['#9fd66a','#8fd0c8']:['#7cbf4a','#c9cf62'];for(let i=0;i<4;i++)px('cubo',c.x,c.y+.02,c.z+(i-1.5)*.115,.42,.04,.06,K[i%2])}else if(r<.44)arbol(...X(q-.5,.1),1.05,'#4c9a3a');else if(r<.72){palmita(...X(-.15,.1),1.1);if(q>.5)palmita(...X(.22,.2),.85);mata(...X(.2,-.15),.8)}else if(r<.77)casita(c.x+.05,c.y,c.z,1,c.cx)}
   else if(S.reg==='islas'){if(r<.5)for(const[x,h]of[[0,.24],[.07,.14],[-.07,.17]])px('cil',c.x+x,c.y+h/2,c.z+x*.4,.05,h,.05,'#5a9a4a');else if(r<.7)px('rock',c.x,c.y+.05,c.z,.2,.13,.16,'#5b524c')}
   else if(c.y>1.12){if(r<.5)for(let i=0;i<3;i++)px('con',c.x+(i-1)*.13,c.y+.05,c.z+(rnd(i,c.cx)-.5)*.3,.05,.12,.05,'#cbbf62');else if(r<.64)px('rock',c.x,c.y+.05,c.z,.22,.14,.18,C.rk);else if(S.k==='c')frai(SB,M.t(c.x,c.y,c.z,q*6,0,0,.42))}
   else if(r<.42){const K=[['#e2c654','#7cbf3c'],['#8a5f3a','#9fd05a'],['#c9e07a','#5fae3f']][c.f%3],v=q>.5;for(let i=0;i<4;i++)px('cubo',c.x+(v?(i-1.5)*.115:0),c.y+.015,c.z+(v?0:(i-1.5)*.115),v?.07:.44,.03,v?.44:.07,K[i%2])}
   else if(r<.68){pino(...X(-.18,-.12),1+q*.4);if(q>.4)pino(...X(.2,.1),1.1)}else if(r<.78){casita(c.x-.08,c.y,c.z,1,c.cx);pino(...X(.25,-.2),.9)}}}
 for(const k in RUTAS.vias){const t=RUTAS.vias[k],g=k==='panamericana';for(let i=0;i<t.length-1;i++)cinta(t[i],t[i+1],g?.14:.1,g?'#565d6b':'#737a86',.012,1)}
 for(const v of VOLCANES){const S=SITIO[TIERRA[v.c.k][0]];volcan(v.c,v[3],v[4],col(S.tin).map(q=>q*.8));if(v[5])W.humo.push([v.c.x,v.c.y+1.02*v[3],v.c.z])}
 for(const c of CIUDADES)c.t.forEach((t,j)=>{const P=[[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]];P.forEach(([x,z],i)=>{const k=i+j*3+t.cx;if(c[3]===3&&(i+j)%2===0)edificio(t.x+x,t.y,t.z+z,.24+rnd(k,j)*.42*(j<3?1.2:.7),k);else if(i===1&&j===(c[3]>1?1:0)&&t.f%2===c[3]%2)iglesia(t.x+x,t.y,t.z+z,1);else if(i<3||c[3]>1)casita(t.x+x,t.y,t.z+z,1.05,k)})});
 for(const h of HITOS)DIBUJO[h[0]](h.c);
 // lo que se mueve: buses por las carreteras, canoas por los ríos y barcos por el mar
 const cam3=(t,dy)=>t.map(c=>[c.x,c.y+dy,c.z]),bus=(v,k,d=0,q=.6)=>({q:'bus',p:cam3(RUTAS.vias[v],.02),v:q,k:col(k),d});W.movil.push(bus('panamericana','#cf2440'),bus('panamericana','#f7b928',1),bus('costa','#2f8bff',.4),bus('selva','#f7b928',.7),bus('spondylus','#1f9c94',.2),bus('spondylus','#ff8a2b',1.1),bus('manabi','#ef5f8f',.5,.4),bus('sureste','#4fd06a',.3),{q:'canoa',p:cam3(RUTAS.rios.napo,.0),v:.3},{q:'canoa',p:cam3(RUTAS.rios.guayas,.0),v:.3,d:.5},{q:'canoa',p:cam3(RUTAS.rios.pastaza,.0),v:.3,d:.3},{q:'canoa',p:cam3(RUTAS.rios.aguarico,.0),v:.3,d:.8});
 W.bote=[[-80.95,-.75],[-81.2,-1.75],[-80.05,1.0],[-81.3,-2.65],[-80.6,-2.95],[-80.6,.25],[-79.35,1.3],[-80.35,-3.15],[-81.15,-2.0],[-80.75,-.2],[-80.85,.55]].map(([lo,la],i)=>{const[x,z]=mundo(lo,la);return[x,AGUA0+.05,z,i]});const gg=cas(-90.3,-.6);W.bote.push([gg.x+1.6,AGUA0+.05,gg.z+.2,5]);
 for(const[lo,la,s,d]of[[-81.6,-1.45,1.35,0],[-82.9,-.7,1.1,9],[-81.9,-3.1,1.1,4]]){const[x,z]=mundo(lo,la);W.ani.push({f:'ballena',x,y:AGUA0-.3,z,g:.2-d*.1,s,id:'manabi',d})}
 {const[x,z]=mundo(-81.1,-1.27);px('losa',x,-.03,z,.55,.2,.42,'#f2dca4');px('rock',x-.05,.12,z-.03,.4,.22,.3,'#8fb05a');palmita(x+.12,.06,z+.08,.8);W.isla=[x,z]}// Isla de la Plata
 // camino: puntos dorados hasta donde ya ganaron
 const ru=[...ORDEN].map(k=>SITIO[TIERRA[k][0]]);for(let i=0;i<ru.length-1;i++){const a=ru[i].c,b=ru[i+1].c,d=Math.hypot(a.x-b.x,a.z-b.z),n=Math.max(3,Math.round(d/.5)),ok=hecha(ru[i].id);for(let j=1;j<n*2;j++){const u=j/n/2;W.ruta.push([a.x+(b.x-a.x)*u,Math.max(a.y,b.y)+.4+Math.sin(u*Math.PI)*(.4+d*.08),a.z+(b.z-a.z)*u,ok])}for(let j=1;j<n;j++){const u=j/n;px('bolita',a.x+(b.x-a.x)*u,Math.max(a.y,b.y)+.4+Math.sin(u*Math.PI)*(.4+d*.08),a.z+(b.z-a.z)*u,.15,.15,.15,ok?C.yel:'#ff9a4a',ok?.6:.35)}}
 figuras();nublar();SB.congelar();W.vis='';rotulos()}
function moviles(time){if(cam.dist>32&&DON!=='prov')return;// de lejos no hay buses ni barcos
 const p=(m,n,x,y,z,sx,sy,sz,c,e=0,rx=0,rz=0)=>DB.put(n,M.mul(m,M.t(x,y,z,0,rx,rz,sx,sy,sz)),c,e);
 for(const o of W.movil){if(!o.L){o.L=[0];for(let i=1;i<o.p.length;i++)o.L[i]=o.L[i-1]+Math.hypot(...[0,1,2].map(k=>o.p[i][k]-o.p[i-1][k]))}const T=o.L[o.L.length-1];let s=((calm?0:time*o.v/T)+(o.d||0))%2,d=1;if(s>1){s=2-s;d=-1}s*=T;let i=1;while(i<o.L.length-1&&o.L[i]<s)i++;const a=o.p[i-1],b=o.p[i],u=(s-o.L[i-1])/(o.L[i]-o.L[i-1]),y=u<.5?a[1]:b[1],m=M.t(a[0]+(b[0]-a[0])*u,o.y=o.y===undefined?y:o.y+(y-o.y)*.25,a[2]+(b[2]-a[2])*u,Math.atan2((b[0]-a[0])*d,(b[2]-a[2])*d),0,0,1.25);
  if(o.q==='bus'){p(m,'losa',0,.07,0,.1,.09,.22,o.k);p(m,'cubo',0,.085,.003,.104,.032,.19,col('#33506e'),.15);p(m,'cubo',0,.122,0,.085,.012,.2,C.w);for(const x of[-.045,.045])for(const z of[-.065,.065])p(m,'bolita',x,.022,z,.03,.05,.05,C.dk)}
  else{p(m,'bola',0,-.01,0,.09,.07,.36,C.wood);p(m,'bola',0,.015,0,.06,.05,.28,C.ll2);p(m,'cubo',0,.05,-.05,.05,.08,.04,C.red);p(m,'bolita',0,.115,-.05,.05,.05,.05,C.ll2)}}
 for(const[x,y,z,i]of W.bote){const t=time*.8+i*1.7,m=M.t(x+(calm?0:Math.sin(t*.4)*.25),y+(calm?0:Math.sin(t)*.05),z,i*.9,calm?0:Math.sin(t)*.06,calm?0:Math.cos(t*.8)*.08,1.3);p(m,'bola',0,0,0,.24,.2,.56,[C.B,C.red,C.teal][i%3]);p(m,'losa',0,.06,0,.2,.05,.42,C.w);p(m,'cubo',0,.13,-.08,.12,.12,.13,C.w);p(m,'cubo',0,.2,-.08,.14,.02,.15,C.red);p(m,'cubo',0,.2,.08,.015,.28,.015,C.wood)}}
// ---------- nombres en el mapa: provincias y, de cerca, los lugares de la provincia elegida
const CORTO={santodomingo:'Santo Domingo'};
function rotulos(){const o=[];const pon=(q,t,p,cl)=>o.push({p:q,t,pr:p,cl}); pon([W.isla[0],.25,W.isla[1]],'Isla de la Plata',9,'lug');for(const id in SITIO)for(const l of SITIO[id].lug)pon([l.c.x,l.c.y+(l.t==='v'?1.15:l.t==='c'?.42:.6),l.c.z],l.n,l.t==='c'?6:l.t==='v'?5:7,'lug '+l.t+' '+id);
 $('rot').innerHTML=o.map(r=>`<span class="${r.cl}">${r.t}</span>`).join('');const e=[...$('rot').children];o.forEach((r,i)=>{r.e=e[i];r.prov=r.cl.split(' ')[2]});W.rot=o}
// ---------- cámara y selección
const portrait=()=>innerWidth<innerHeight||cv.clientWidth<cv.clientHeight;
function acotar(){const f=W.foco;f[0]=Math.max(-32,Math.min(17,f[0]));f[2]=Math.max(-16,Math.min(17,f[2]))}
function mirar(){// general o de cerca sobre la provincia elegida
 const as=cv.clientWidth/Math.max(1,cv.clientHeight),p=portrait(),s=DON==='prov'&&SITIO[W.sel],ini=DON==='inicio';W.gen=ini?p?62:52:Math.max(p?46:55,(p?14:27.5)/(.342*as));W.pit=s?.8:.98;W.foco=s?[s.mx,s.c.y,s.mz]:ini?[3,0,p?4:1]:p?[2.5,0,1.5]:[-6,0,2.4];cam.base=s?Math.max(9.5,Math.min(27,s.r*2.55*Math.max(1,1.25/as)+4)):W.gen;cam.zm=1;W.sx=ini&&!p?-.42:0;W.sy=ini&&p?.55:s?-.04:0;if(calm||!W.lista)saltarCam()}
function saltarCam(){cam.t=[...W.foco];cam.dist=cam.base*cam.zm;cam.sx=W.sx;cam.sy=W.sy;cam.pit=W.pit;W.lista=true}
function aPantalla(x,y,z){const m=cam.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*cv.clientWidth,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*cv.clientHeight,w]}
function provinciaEn(px,py){if(!cam.v)return null;const v=cam.v,nx=px/cv.clientWidth*2-1-cam.sx,ny=1-py/cv.clientHeight*2-cam.sy,X=nx*cam.fy*cam.as,Y=ny*cam.fy,d=[0,1,2].map(i=>v[i*4]*X+v[i*4+1]*Y-v[i*4+2]);let o=null;
 for(let y=1.5;y>.05;y-=.06){const k=(y-cam.eye[1])/d[1],x=cam.eye[0]+d[0]*k,z=cam.eye[2]+d[2]*k;let m=.36;for(const c of CASILLAS)if(Math.abs(c.y-y)<.035){const q=Math.max(Math.abs(c.x-x),Math.abs(c.z-z));if(q<m&&q<c.s*.52){m=q;o=c}}if(o)break}return o&&TIERRA[o.k][0]}
function cuadroMapa(dt,time){fotoProv(time);DB.clear();const g=(x,y,z,s,c,a,h=s)=>DB.put('quad',M.t(x,y,z,0,0,0,s,h,s),c,a),k=1-Math.exp(-dt*5);
 for(let i=0;i<3;i++)cam.t[i]+=(W.foco[i]-cam.t[i])*k;cam.dist+=(cam.base*cam.zm-cam.dist)*k;cam.sx+=(W.sx-cam.sx)*k;cam.sy+=(W.sy-cam.sy)*k;cam.pit+=(W.pit-cam.pit)*k;W.R=Math.max(9,Math.min(29,cam.dist*.56));LIG=cam.dist>32?LEJOS:LIGERO;camara();const ve=(x,y,z,r)=>{const m=cam.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15],q=r*3/w;return w>0&&Math.abs(m[0]*x+m[4]*y+m[8]*z+m[12])/w<1.05+q/cam.as&&Math.abs(m[1]*x+m[5]*y+m[9]*z+m[13])/w<1.05+q};
 const vis=[...cam.eye,cam.sx,cam.sy,cam.as].map(v=>v.toFixed(3)).join();if(vis!==W.vis){W.vis=vis;SB.recortar(R.st,cam.vp,cam.as,cv.clientHeight/2/cam.fy,DON==='prov'||cam.dist<32?sinSombra?3:1.5:W.corte||13)}
 for(const[id,e]of DON==='inicio'?[]:[[W.sel,1],[W.sobre!==W.sel?W.sobre:null,0]])if(id)for(const[x,y,z,a,b]of SITIO[id].bor)DB.put('cubo',M.t(x,y+.02,z,0,0,0,a*(e?1.3:1),.06,b*(e?1.3:1)),e?[1,.62,.06]:C.w,.75);moviles(time);const gr=1+.55*Math.max(0,Math.min(1,(cam.dist-24)/22));// de lejos, los animales se ven más grandes
 verFiguras(time);W.ani.forEach((a,i)=>{if(cam.dist>32&&DON!=='prov')return;let y=a.y,t=time+i*1.37+(a.d||0);const b=W.brinco[a.id];if(b!==undefined&&!calm)y+=Math.abs(Math.sin(b*9))*.4*Math.max(0,1-b/1.1);else if(!calm&&a.f!=='ballena')y+=Math.max(0,Math.sin(t*.9))**24*.13;if(ve(a.x,y,a.z,1.3*a.s))FAUNA[a.f](DB,M.t(a.x,y,a.z,a.g,0,0,a.s*gr),t)});
 for(const id in W.brinco)if((W.brinco[id]+=dt)>1.1)delete W.brinco[id];
 for(const[x,y,z]of W.humo)for(let i=0;i<4;i++){const u=calm?i/4:(time*.16+i/4)%1;DB.put('ball',M.t(x+u*.35,y+u*.8,z,0,0,0,(.12+u*.3)*Math.min(1,(1-u)*2.5)),C.w,.35)}
 const Q=W.rob;
 // en el inicio saludan de cerca, delante de la cámara
 if(DON==='inicio'){const v=cam.v,q=portrait();for(const i of[0,1]){const t=time+i*1.7,a=(i?.95:-.55)*(q?.75:1)+(q?-.05:cv.clientHeight<500?-1:0),b=q?-.12:-2.15,w=Math.max(0,Math.sin(t*.8)),e=cam.eye,o=[0,1,2].map(k=>e[k]-v[k*4+2]*9+v[k*4]*a+v[k*4+1]*b),R3=new Float32Array([v[0],v[4],v[8],0,v[1],v[5],v[9],0,v[2],v[6],v[10],0,...o,1]);jugador(DB,g,M.mul(R3,M.t(0,calm?0:Math.max(0,Math.sin(t*2.2))**8*.06,0,i?-.25:.25,.12,0,q?.9:1.35)),{blink:!calm&&t%3.4<.13?.12:1,arm:.1,wave:i&&!calm&&w>.2?2.3+Math.sin(t*9)*.35:0,sinAro:1},i)}}
 else if(Q){const kn=1+.7*Math.max(0,Math.min(1,(cam.dist-20)/22));Q.u=Math.min(1,Q.u+dt/Math.max(.5,Q.d*.22));const e=ease(Q.u),lift=Math.sin(Q.u*Math.PI)*(.4+Q.d*.16),x=Q.a[0]+(Q.b[0]-Q.a[0])*e,y=Q.a[1]+(Q.b[1]-Q.a[1])*e+lift,z=Q.a[2]+(Q.b[2]-Q.a[2])*e,va=Q.u<1;for(let i=0;i<2;i++){const t=time+i*1.7,w=Math.max(0,Math.sin(t*.8));jugador(DB,g,M.t(x+(i?.36:-.36)*kn,y+(va||calm?0:Math.max(0,Math.sin(t*2.2))**8*.08),z+.05,va?Math.atan2(Q.b[0]-Q.a[0],Q.b[2]-Q.a[2])*.7:i?-.15:.15,0,0,kn),{blink:!calm&&t%3.4<.13?.12:1,arm:va?1.3:0,wave:!calm&&w>.3?2.3+Math.sin(t*9)*.35:0,happy:va,look:calm?0:Math.sin(t*.7)*.16,sinAro:1},i)}}
 if(DON==='mapa'&&cam.dist>32)W.ruta.forEach(([x,y,z,ok],i)=>DB.put('bolita',M.t(x,y,z,0,0,0,.27),ok?C.yel:i%2?[1,.93,.8]:[.75,.06,.12],.6));
 if(DON==='prov')for(const[x,y,z,h]of W.senda)DB.put('ball',M.t(x,y,z,0,0,0,.1),h?C.yel:C.w,.5);
 DB.up(R.dy);render('mapa',W.lights,W.R,time);etiquetas()}
const viajar=(id,ya)=>viajarA(id,SITIO[id].c,ya);
function viajarA(id,c,ya){const b=[c.x,c.y,c.z],Q=W.rob;if(!Q||ya){W.rob={a:b,b,u:1,d:0,id};return}if(Q.id===id)return;const e=ease(Q.u),a=Q.a.map((v,i)=>v+(Q.b[i]-v)*e);W.rob={a,b,u:calm?1:0,d:Math.hypot(a[0]-b[0],a[2]-b[2])};W.rob.id=id}
// Coloca los rótulos; si dos chocan, se queda el más importante
function etiquetas(){const oc=[],s0=DON==='prov'&&SITIO[W.sel],lejos=cam.dist>32,libre=(x,y,a,h)=>{const r=[x-a/2-3,y-h/2-1,x+a/2+3,y+h/2+1];if(oc.some(o=>r[0]<o[2]&&r[2]>o[0]&&r[1]<o[3]&&r[3]>o[1]))return false;oc.push(r);return true},pon=(e,q)=>{e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`};
 const n=$('capi');n.hidden=!s0;if(s0&&s0.cc){const q=aPantalla(s0.cc.x,s0.cc.y+.75,s0.cc.z);n.textContent=s0.cap;n.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`;libre(q[0],q[1]-14,s0.cap.length*8+20,28)}
 if(W.nodos)for(const q of W.nodos){const p=aPantalla(q.c.x,q.c.y,q.c.z+.42);pon(q.e,p);libre(p[0],p[1],64,72)}
 if(DON==='mapa')for(const e of W.pines){const s=SITIO[e.dataset.p],con=W.rob&&Math.hypot(W.rob.b[0]-s.c.x,W.rob.b[2]-s.c.z)<.1,q=aPantalla(s.c.x,s.c.y+.1,s.c.z+(con?1.15:0));if(!e.an){e.classList.remove('solo');e.an=e.offsetWidth;e.classList.add('solo');e.a1=e.offsetWidth;e.solo=1}
  const ruta=!e.classList.contains('otra');pon(e,q);const cabe=libre(q[0],q[1],e.an,ruta?30:18);if(!cabe&&ruta)libre(q[0],q[1],e.a1,26);const solo=cabe?0:1;if(solo!==e.solo){e.solo=solo;e.classList.toggle('solo',!!solo)}}
 for(const r of W.rot){let v=DON==='inicio'?false:r.prov?DON==='prov'&&r.prov===W.sel:r.pr===9?!lejos:true;if(v){const q=aPantalla(...r.p);if(!r.a){r.e.style.display='';r.a=r.e.offsetWidth;r.v=null}v=q[2]>0&&libre(q[0],q[1]-(r.prov?8:0),r.a,18);if(v)r.e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,${r.prov?-100:-50}%)`}if(r.v!==v){r.v=v;r.e.style.display=v?'':'none'}}}
