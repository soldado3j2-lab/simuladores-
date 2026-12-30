"use strict";
/* =========================================================
   MAPA DE MUNDOS (estilo «cuaderno de aventura»)
   Para los juegos de OW_JUEGOS (por ahora 8.º · Code Island):
   1) mapa general: una isla por mundo, unidas por una ruta de puntitos;
   2) mapa de la isla: los niveles son puntos de un camino y el robot
      camina de uno a otro (flechas ← →, clic o toque; Enter = jugar).
   Al lado, la ficha con la misión elegida y el botón «▶ Jugar».
   Los dibujos son SVG hechos en código; si llegan los SVG del encargo
   (ASSETS.map_isla_<tema>, ASSETS.map_robot) se usan en su lugar.
   ========================================================= */
const OW_JUEGOS=new Set(['robo']);
const OW={isla:{}, nivel:{}, anim:null};   // isla elegida por juego; nivel elegido por mundo
const usaMapaMundos=()=>OW_JUEGOS.has(GAME);

/* --- temas de cada isla --- */
const OW_TEMAS={
  pradera:{tierra:'#b7cf7a',tierra2:'#9fbd62',orilla:'#efd9a0',deco:'arbol'},
  cueva:{tierra:'#b9a78a',tierra2:'#9c8a6c',orilla:'#e6d3a8',deco:'roca'},
  hielo:{tierra:'#dcefef',tierra2:'#bfe0e6',orilla:'#f2ead2',deco:'pino'},
  fabrica:{tierra:'#b99a84',tierra2:'#9e7d68',orilla:'#ead1a6',deco:'volcan'},
  taller:{tierra:'#c9b8d8',tierra2:'#ae9bc2',orilla:'#ecdcb8',deco:'engranaje'},
  desierto:{tierra:'#ecc98a',tierra2:'#dcb06a',orilla:'#f3e2b5',deco:'cactus'},
};
const OW_ARTE_TEMA={workshop:'taller',desert:'desierto',neon:'neon',sky:'cielo'};
const owTema=w=>{const W=GAMES[GAME].worlds[w]||{}; return OW_ARTE_TEMA[W.art]||(OW_TEMAS[W.kind]?W.kind:'pradera');};

/* --- dibujo --- */
function owAzar(seed){let s=seed%2147483647||7; return ()=>(s=s*16807%2147483647)/2147483647;}
// mancha redondeada (isla) alrededor de (cx,cy)
function owMancha(cx,cy,rx,ry,seed,n=11){
  const r=owAzar(seed), P=[];
  for(let k=0;k<n;k++){const a=k/n*Math.PI*2, f=.82+r()*.3; P.push([cx+Math.cos(a)*rx*f, cy+Math.sin(a)*ry*f]);}
  let d=`M${((P[0][0]+P[n-1][0])/2).toFixed(1)} ${((P[0][1]+P[n-1][1])/2).toFixed(1)}`;
  for(let k=0;k<n;k++){const p=P[k], q=P[(k+1)%n]; d+=` Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0]+q[0])/2).toFixed(1)} ${((p[1]+q[1])/2).toFixed(1)}`;}
  return d+'Z';
}
const TINTA='#5b3a1e';
function owDeco(tipo,x,y,s=1){
  const g=(c)=>`<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${s})">${c}</g>`;
  if(tipo==='arbol') return g(`<rect x="-3" y="2" width="6" height="12" fill="#8a5a2b"/><circle cy="-6" r="14" fill="#7f9a4a" stroke="${TINTA}" stroke-width="2"/><circle cx="-4" cy="-10" r="4" fill="#9fb862"/>`);
  if(tipo==='pino') return g(`<rect x="-3" y="6" width="6" height="8" fill="#8a5a2b"/><path d="M0 -22 L14 8 L-14 8Z" fill="#6f9a8a" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/><path d="M0 -22 L6 -9 L-6 -9Z" fill="#fff"/>`);
  if(tipo==='roca') return g(`<path d="M-16 10 L-10 -8 L2 -14 L14 -4 L16 10Z" fill="#8d7e6a" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/><path d="M-4 -6 L2 -12 L6 -2" fill="none" stroke="#b5a58c" stroke-width="2"/>`);
  if(tipo==='volcan') return g(`<path d="M-24 14 L-8 -16 L8 -16 L24 14Z" fill="#8a6a55" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/><path d="M-8 -16 Q0 -10 8 -16 L5 -6 Q0 -2 -5 -6Z" fill="#e8653a"/><circle cx="4" cy="-26" r="5" fill="#cbb8a6" opacity=".8"/><circle cx="10" cy="-36" r="7" fill="#cbb8a6" opacity=".6"/>`);
  if(tipo==='cactus') return g(`<path d="M-5 14 V-14 Q0 -22 5 -14 V14Z M-5 0 H-12 V-8 Q-9 -12 -6 -8 V-4 M5 4 H12 V-6 Q9 -10 6 -6 V0" fill="#7f9a4a" stroke="${TINTA}" stroke-width="2" stroke-linejoin="round"/>`);
  if(tipo==='engranaje'){let d=''; for(let k=0;k<8;k++){const a=k*Math.PI/4; d+=`<rect x="-3.5" y="-16" width="7" height="8" fill="#8f7fb0" stroke="${TINTA}" stroke-width="1.5" transform="rotate(${k*45})"/>`;} return g(d+`<circle r="11" fill="#a796c6" stroke="${TINTA}" stroke-width="2"/><circle r="4" fill="${'#f6ead0'}" stroke="${TINTA}" stroke-width="1.5"/>`);}
  return '';
}
// montaña/cueva/volcán grande que identifica cada isla en el mapa general
function owHito(tema,x,y){
  if(tema==='cueva') return `<path d="M${x-48} ${y+16} L${x-18} ${y-40} L${x+6} ${y-20} L${x+24} ${y-46} L${x+52} ${y+16}Z" fill="#9c8a6c" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x-12} ${y+16} Q${x} ${y-12} ${x+12} ${y+16}Z" fill="#3e2a17"/>`;
  if(tema==='hielo') return `<path d="M${x-50} ${y+16} L${x-16} ${y-44} L${x+4} ${y-14} L${x+22} ${y-38} L${x+52} ${y+16}Z" fill="#a9cfd8" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x-16} ${y-44} L${x-6} ${y-26} L${x-26} ${y-26}Z M${x+22} ${y-38} L${x+31} ${y-22} L${x+13} ${y-22}Z" fill="#fff"/>`;
  if(tema==='fabrica') return owDeco('volcan',x,y-4,1.9)+`<rect x="${x+30}" y="${y-30}" width="12" height="34" fill="#7a6a62" stroke="${TINTA}" stroke-width="2"/>`;
  if(tema==='taller') return owDeco('engranaje',x-14,y-18,1.5)+owDeco('engranaje',x+20,y-4,1)+`<path d="M${x-40} ${y+18} L${x-40} ${y-4} L${x-24} ${y-16} L${x-8} ${y-4} L${x-8} ${y+18}Z" fill="#e8d6b0" stroke="${TINTA}" stroke-width="2"/>`;
  if(tema==='desierto') return `<path d="M${x-50} ${y+16} L${x-12} ${y-42} L${x+24} ${y+16}Z" fill="#e0b46c" stroke="${TINTA}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x-12} ${y-42} L${x+24} ${y+16} L${x+4} ${y+16}Z" fill="#c9955a"/>`+owDeco('cactus',x+36,y+2,1.4);
  return owDeco('arbol',x-26,y-4,1.3)+owDeco('arbol',x+4,y-16,1.5)+owDeco('arbol',x+30,y,1.2);
}
const OW_ROBOT=`<g class="ow-robot-dib"><ellipse cx="0" cy="2" rx="16" ry="5" fill="rgba(62,42,23,.25)"/><rect x="-6" y="-12" width="5" height="12" rx="2" fill="#2f5bd6"/><rect x="2" y="-12" width="5" height="12" rx="2" fill="#2f5bd6"/><rect x="-15" y="-42" width="30" height="31" rx="8" fill="#5b8cff" stroke="${TINTA}" stroke-width="2.5"/><rect x="-10" y="-36" width="20" height="12" rx="4" fill="#dff3ff"/><circle cx="-4" cy="-30" r="2.6" fill="#1e1b3a"/><circle cx="5" cy="-30" r="2.6" fill="#1e1b3a"/><line x1="0" y1="-42" x2="0" y2="-51" stroke="${TINTA}" stroke-width="2.5"/><circle cx="0" cy="-54" r="4.5" fill="#e0a23b" stroke="${TINTA}" stroke-width="2"/></g>`;
const owRobotSVG=()=>(typeof avatarMapaSVG==='function'&&avatarMapaSVG())||(typeof ASSETS!=='undefined'&&ASSETS.map_robot?`<image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(typeof mapRobotSVG==='function'?mapRobotSVG(ASSETS.map_robot):ASSETS.map_robot)}" x="-30" y="-62" width="60" height="66"/>`:OW_ROBOT);
const OW_MAR=`<defs><pattern id="owOlas" width="120" height="70" patternUnits="userSpaceOnUse"><path d="M10 30 q10 -8 20 0 t20 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".45"/><path d="M70 62 q8 -6 16 0 t16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/></pattern></defs>
  <rect width="1000" height="620" fill="#9cc9c4"/><rect width="1000" height="620" fill="url(#owOlas)"/>
  <g transform="translate(930,80)" opacity=".75"><circle r="34" fill="#f6ead0" stroke="${TINTA}" stroke-width="2"/><path d="M0 -30 L7 0 L0 30 L-7 0Z" fill="${TINTA}"/><path d="M-30 0 L0 -6 L30 0 L0 6Z" fill="#a8731f"/><text y="-37" text-anchor="middle" font-size="14" font-weight="800" fill="${TINTA}">N</text></g>`;

/* --- datos --- */
function owMundos(){
  const M=mundosDe(), WD=GAMES[GAME].worlds;
  return M.map(m=>{const base=m.lvs.filter(x=>!x.lv.revancha), hechos=base.filter(x=>store.done[x.lv.id]).length; return Object.assign(m,{wd:WD[m.w]||{name:m.w,n:0,desc:''},hechos,abierto:m.lvs.some(x=>isUnlocked(x.i)),tot:base.length,todo:hechos===base.length});});
}
// nivel donde aparece el robot: el último elegido; si no, el primero abierto sin completar
function owNivelInicial(m){
  const prev=OW.nivel[m.w]; if(prev&&m.lvs.some(x=>x.lv.id===prev&&isUnlocked(x.i))) return prev;
  const x=m.lvs.find(x=>isUnlocked(x.i)&&!store.done[x.lv.id]&&!x.lv.revancha)||[...m.lvs].reverse().find(x=>isUnlocked(x.i))||m.lvs[0];
  return x.lv.id;
}
function owIslaInicial(MS){
  const prev=OW.isla[GAME]; if(prev&&MS.some(m=>m.w===prev&&m.abierto)) return prev;
  const m=MS.find(m=>m.abierto&&!m.todo)||[...MS].reverse().find(m=>m.abierto)||MS[0];
  return m.w;
}
/* --- ilustraciones de acuarela (src/assets/ilustraciones → 00-ilustraciones.js → ILUS) ---
   Mapa general y el interior de cada isla son imágenes 1280×720; encima van las islas y los nodos
   (posiciones en % de coordenadas-nodos.json del paquete). Sin la imagen se usa el dibujo en código. */
const ilus=n=>(typeof ILUS!=='undefined'&&ILUS[n])||null;
const OW_IW=1280, OW_IH=720;
// mapa general de 8 islas (encargo de diciembre 2026): Neón y Cielo ya están dibujadas y se usan cuando existan sus mundos.
// Una isla con 'svg' al final no está en la acuarela: se dibuja en código.
const OW_ILUS_ISLAS={pradera:[14.5,50,135,100],cueva:[30,33,125,95],hielo:[33,72,140,80],fabrica:[48,48,125,72],taller:[66,41,120,90],
  desierto:[65,77,150,85],neon:[85,60,125,90],cielo:[85,22,130,90]};   // x%, y%, radios en px
const OW_ILUS_NODOS=[[24.5,63.5],[33.5,50.5],[45,65],[60.5,54],[74.5,47.5],[66.5,33]];   // los 6 claros del sendero
const OW_ILUS_MUELLE=[14.6,71.5], OW_ILUS_CIMA=[73.2,19.5], OW_ILUS_BANCO=[73.5,64.5];   // 7.º en la cima (castillo/fábrica/taller), 8.º en el muelle, 9.º abajo a la derecha
// claros de cada isla con DOS caminos pintados (encargo 13, sacados de guia_isla_*.png):
// principal = 1, 2, cooperativos 3-4-5, jefe 8, desafío 9; ramal Solo = 6, 7
const OW_ILUS_NODOS_ISLA={pradera:[[22.7,74.5],[23.1,51.6],[41.1,68.3],[60.2,59.2],[74.7,62.7],[68,38.4],[86,43.9]],
  cueva:[[18.4,72.4],[27,53],[39.1,60.6],[59.8,71.7],[73.5,61.3],[66.1,40.5],[82.5,41.2]],
  hielo:[[17.1,75.2],[26.2,62.7],[37,74.5],[53.8,79.1],[65.3,69.9],[73.4,48.8],[87.3,53.7]],
  fabrica:[[24.8,72.7],[23.8,55.5],[39.6,64.1],[51.2,71.9],[72,59.1],[63.2,43.8],[86,33.5]],
  desierto:[[20.8,74.7],[22.7,54.7],[36.8,66.3],[57.3,71.9],[70.1,59.7],[63.5,39.1],[84.8,35.6]],
  neon:[[19.6,70.2],[26.8,52.7],[40.9,69.4],[62.4,78.8],[74.9,72.2],[70.5,41],[86.3,43]],
  cielo:[[24.5,63.5],[33.7,56.9],[44.9,71.9],[67,60.5],[77.9,56],[68.2,39.7],[87.7,39.8]]};
// lugar del ramal Solo (en %): va sobre el segundo camino pintado
const OW_ILUS_RAMAL={pradera:[[34.8,32.8],[54,21.7]],
  cueva:[[35.6,35.6],[54,26.6]],
  hielo:[[37.4,46.5],[53,39.4]],
  fabrica:[[37.2,44.4],[52.3,31.6]],
  desierto:[[33.7,36.3],[49.5,26.9]],
  neon:[[35.4,38.3],[56.8,31.9]],
  cielo:[[35.1,37.4],[52.7,29.9]]};
const OW_ILUS_DOS_CAMINOS=true;   // las islas ya traen el ramal pintado: no se dibuja la línea punteada
function owPuntosIlus(n,tema){
  const propios=OW_ILUS_NODOS_ISLA[tema]; if(propios) return n<=propios.length?propios.slice(0,n).map(([x,y])=>[x*OW_IW/100,y*OW_IH/100]):null;
  if(n>9) return null;
  const L=OW_ILUS_NODOS.slice(); if(n>=7) L.push(OW_ILUS_CIMA); if(n>=8) L.unshift(OW_ILUS_MUELLE); if(n>=9) L.push(OW_ILUS_BANCO);
  return L.slice(0,n).map(([x,y])=>[x*OW_IW/100,y*OW_IH/100]);
}
// ícono ilustrado (o el emoji si no hay imagen) dentro de un SVG, centrado en (0,0)
function owIco(nombre,emoji,t,y0){
  const src=ilus('ico_'+nombre); return src?`<image href="${src}" x="${-t/2}" y="${-t/2+(y0||0)}" width="${t}" height="${t}"/>`:`<text y="${t*.3+(y0||0)}" text-anchor="middle" font-size="${t*.8}" font-weight="800">${emoji}</text>`;
}
// ícono ilustrado para HTML (botones)
function icoHTML(nombre,emoji){const src=ilus('ico_'+nombre); return src?`<img class="ico-ui" src="${src}" alt="">`:emoji;}
const OW_SLOTS=[[180,400],[360,205],[540,415],[740,220],[860,455],[620,560],[260,560]];

/* --- mapa general: islas --- */
function owIslas(g){
  if(ilus('mapa_general')&&owMundos().every(m=>OW_ILUS_ISLAS[owTema(m.w)])) return owIslasIlus(g);
  const MS=owMundos(), sel=owIslaInicial(MS); OW.isla[GAME]=sel;
  const P=MS.map((m,k)=>OW_SLOTS[k%OW_SLOTS.length]);
  let ruta='';
  for(let k=0;k+1<P.length;k++){const a=P[k],b=P[k+1], abierto=MS[k+1].abierto, mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2-40;
    ruta+=`<path d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}" fill="none" stroke="${abierto?'#8a5a2b':'#b8a98a'}" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>`;}
  const islas=MS.map((m,k)=>{
    const [x,y]=P[k], t=OW_TEMAS[owTema(m.w)], tema=owTema(m.w), seed=(m.wd.n||k+1)*977;
    const arte=typeof ASSETS!=='undefined'&&ASSETS['map_isla_'+tema];
    const dib=arte?`<image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(arte)}" x="${x-110}" y="${y-95}" width="220" height="170"/>`
      :`<path d="${owMancha(x,y+6,112,78,seed)}" fill="${t.orilla}" stroke="${TINTA}" stroke-width="2.5"/><path d="${owMancha(x,y,96,64,seed+3)}" fill="${t.tierra}"/>${owHito(tema,x,y-8)}`;
    const cls='ow-isla'+(m.abierto?'':' locked')+(m.todo?' done':'')+(m.w===sel?' sel':'');
    return `<g class="${cls}" data-w="${m.w}" tabindex="${m.abierto?0:-1}" role="button" aria-label="Mundo ${m.wd.n}: ${esc(m.wd.name)}${m.abierto?'':' (bloqueado)'}">
      <g class="ow-isla-dib">${dib}</g>
      <g transform="translate(${x},${y+62})"><path d="M-92 -16 H92 L82 0 L92 16 H-92 L-82 0Z" fill="#fbf3dd" stroke="${TINTA}" stroke-width="2"/>
        <text y="6" text-anchor="middle" font-size="19" font-weight="800" fill="${TINTA}">${m.wd.n} · ${esc(m.wd.name)}</text></g>
      <g transform="translate(${x+78},${y-58})"><circle r="21" fill="${m.todo?'#2f7d6d':m.abierto?'#fbf3dd':'#cdbf9f'}" stroke="${TINTA}" stroke-width="2"/>
        <text y="6" text-anchor="middle" font-size="${m.abierto?14:17}" font-weight="800" fill="${m.todo?'#fff':TINTA}">${m.abierto?`${m.hechos}/${m.tot}`:'🔒'}</text></g>
      ${m.todo?`<g transform="translate(${x-70},${y-66})"><line x1="0" y1="0" x2="0" y2="34" stroke="${TINTA}" stroke-width="3"/><path d="M0 0 L24 7 L0 14Z" fill="#d9534f" stroke="${TINTA}" stroke-width="1.5"/></g>`:''}
    </g>`;}).join('');
  const k=MS.findIndex(m=>m.w===sel), [rx,ry]=P[Math.max(0,k)];
  g.className='ow-wrap islas';
  g.innerHTML=`<div class="ow-mapa"><svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" aria-label="Mapa de mundos">${OW_MAR}${ruta}${islas}
    <g id="owRobot" transform="translate(${rx},${ry-6})">${owRobotSVG()}</g></svg>
    <p class="ow-ayuda">⬅ ➡ para moverte · Enter para entrar · o toca una isla</p></div>
    <aside class="ow-ficha" id="owFicha"></aside>`;
  owFichaIsla(MS.find(m=>m.w===sel));
  g.querySelectorAll('.ow-isla').forEach(el=>{
    const m=MS.find(x=>x.w===el.dataset.w);
    el.onclick=()=>{ if(!m.abierto) return toast('🔒 Primero termina el mundo anterior'); if(OW.isla[GAME]===m.w) return abrirMundo(m.w); owIrIsla(m.w); };
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault(); el.onclick();}};
  });
  owIslas.P=P; owIslas.MS=MS;
}
function owIslasIlus(g){
  const MS=owMundos(), sel=owIslaInicial(MS); OW.isla[GAME]=sel;
  const img=ilus('mapa_general');
  const P=MS.map(m=>{const a=OW_ILUS_ISLAS[owTema(m.w)]; return [a[0]*OW_IW/100,a[1]*OW_IH/100];});
  let defs='<radialGradient id="owSuave"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><filter id="owGris"><feColorMatrix type="saturate" values="0.12"/><feComponentTransfer><feFuncR type="linear" slope=".8" intercept=".14"/><feFuncG type="linear" slope=".8" intercept=".12"/><feFuncB type="linear" slope=".8" intercept=".09"/></feComponentTransfer></filter>';
  const islas=MS.map((m,k)=>{
    const [x,y]=P[k], a=OW_ILUS_ISLAS[owTema(m.w)], rx=a[2], ry=a[3];
    if(!m.abierto) defs+=`<mask id="owMask${k}"><ellipse cx="${x}" cy="${y}" rx="${rx+22}" ry="${ry+22}" fill="url(#owSuave)"/></mask>`;
    const cls='ow-isla ilus'+(m.abierto?'':' locked')+(m.todo?' done':'')+(m.w===sel?' sel':'');
    const ly=Math.min(y+ry-4,OW_IH-34);
    const t=OW_TEMAS[owTema(m.w)], dib=a[4]==='svg'?`<g${m.abierto?'':' filter="url(#owGris)"'}><path d="${owMancha(x,y+8,rx*.95,ry*.95,977*(m.wd.n||k+1))}" fill="${t.orilla}" stroke="#3B2618" stroke-width="2.5"/><path d="${owMancha(x,y,rx*.8,ry*.75,977*(m.wd.n||k+1)+3)}" fill="${t.tierra}"/>${owHito(owTema(m.w),x,y-6)}</g>`:'';
    return `<g class="${cls}" data-w="${m.w}" tabindex="${m.abierto?0:-1}" role="button" aria-label="Mundo ${m.wd.n}: ${esc(m.wd.name)}${m.abierto?'':' (bloqueado)'}">
      ${dib}${m.abierto||dib?'':`<image href="${img}" width="${OW_IW}" height="${OW_IH}" mask="url(#owMask${k})" filter="url(#owGris)"/>`}
      <ellipse class="ow-zona" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>
      <ellipse class="ow-anillo-isla" cx="${x}" cy="${y+10}" rx="${rx+6}" ry="${ry*.82}"/>
      <g transform="translate(${x},${ly})"><path d="M-100 -18 H100 L89 0 L100 18 H-100 L-89 0Z" fill="#fbf3dd" stroke="#3B2618" stroke-width="2.5"/>
        <text y="7" text-anchor="middle" font-size="21" font-weight="800" fill="#3B2618">${m.wd.n} · ${esc(m.wd.name)}</text></g>
      <g transform="translate(${x+rx*.62},${y-ry*.78})"><circle r="25" fill="${m.todo?'#2D7D7B':m.abierto?'#fbf3dd':'#e4d7bb'}" stroke="#3B2618" stroke-width="2.5"/>
        ${m.abierto?`<text y="6" text-anchor="middle" font-size="16" font-weight="800" fill="${m.todo?'#fff':'#3B2618'}">${m.hechos}/${m.tot}</text>`:owIco('candado','🔒',34)}</g>
      ${m.todo?`<g transform="translate(${x-rx*.62},${y-ry*.85})">${owIco('bandera','🚩',46)}</g>`:''}
    </g>`;}).join('');
  const k=MS.findIndex(m=>m.w===sel), [rx,ry]=P[Math.max(0,k)];
  g.className='ow-wrap islas ilus';
  g.innerHTML=`<div class="ow-mapa"><svg viewBox="0 0 ${OW_IW} ${OW_IH}" preserveAspectRatio="xMidYMid meet" aria-label="Mapa de mundos"><defs>${defs}</defs>
    <image href="${img}" width="${OW_IW}" height="${OW_IH}"/>${islas}
    <g id="owRobot" transform="translate(${rx},${ry-6})"><g transform="scale(1.3)">${owRobotSVG()}</g></g></svg>
    <p class="ow-ayuda">← → para moverte · Enter para entrar · o toca una isla</p></div>
    <aside class="ow-ficha" id="owFicha"></aside>`;
  owFichaIsla(MS.find(m=>m.w===sel));
  g.querySelectorAll('.ow-isla').forEach(el=>{
    const m=MS.find(x=>x.w===el.dataset.w);
    el.onclick=()=>{ if(!m.abierto) return toast('🔒 Primero termina el mundo anterior'); if(OW.isla[GAME]===m.w) return abrirMundo(m.w); owIrIsla(m.w); };
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault(); el.onclick();}};
  });
  owIslas.P=P; owIslas.MS=MS;
}
function owFichaIsla(m){
  const f=$('owFicha'); if(!f||!m) return;
  const prox=m.lvs.find(x=>isUnlocked(x.i)&&!store.done[x.lv.id]&&!x.lv.revancha), rev=m.lvs.find(x=>x.lv.revancha&&isUnlocked(x.i)&&!store.done[x.lv.id]);
  f.innerHTML=`<span class="ow-etq">Mundo ${m.wd.n}</span><h3>${esc(m.wd.name)}</h3><p class="ow-desc">${esc(m.wd.desc||'')}</p>
    <div class="ow-barra" aria-label="${m.hechos} de ${m.tot} misiones"><i style="width:${Math.round(m.hechos/m.tot*100)}%"></i></div>
    <p class="ow-cuenta">${m.todo?'⭐ ¡Isla completa!':`${m.hechos} de ${m.tot} misiones`}${prox?` · sigue: <b>${esc(prox.lv.title)}</b>`:''}</p>${rev?'<p class="ow-cuenta">👑👑 Hay una <b>revancha</b> abierta</p>':''}
    <button class="big ow-entrar" id="owEntrar" type="button">${m.abierto?'Entrar a la isla <span class="flecha" aria-hidden="true">→</span>':icoHTML('candado','🔒')+' Bloqueada'}</button>`;
  const b=$('owEntrar'); b.disabled=!m.abierto; b.onclick=()=>abrirMundo(m.w);
}
function owIrIsla(w){
  const MS=owIslas.MS, P=owIslas.P; if(!MS) return;
  const a=MS.findIndex(m=>m.w===OW.isla[GAME]), b=MS.findIndex(m=>m.w===w); if(b<0) return;
  OW.isla[GAME]=w;
  document.querySelectorAll('.ow-isla').forEach(el=>el.classList.toggle('sel',el.dataset.w===w));
  owFichaIsla(MS[b]);
  owCaminar(a<0?[P[b]]:owTramo(P,a,b).map(p=>[p[0],p[1]-6]));
}

/* --- mapa de una isla: niveles en un camino --- */
// camino «Solo» (30-solo.js): los nodos del mundo van por el sendero de siempre; los niveles Solo
// forman un ramal aparte, entre el nivel de antes de los cooperativos y el jefe
function owConRamal(m,puntos,W,H){
  const prin=m.lvs.filter(x=>!x.lv.solo&&!x.lv.revancha), sol=m.lvs.filter(x=>x.lv.solo);
  const P0=puntos(prin.length); if(!P0) return null;
  const P=[]; let k=0; for(const x of m.lvs) if(!x.lv.solo&&!x.lv.revancha) P[m.lvs.indexOf(x)]=P0[k++];
  m.lvs.forEach((x,i)=>{ if(!x.lv.revancha) return; const b=P[m.lvs.findIndex(q=>q.lv.boss&&!q.lv.revancha)], q=OW_REV[owTema(m.w)]; if(b) P[i]=q?[b[0]+q[0]*W/100,b[1]+q[1]*H/100]:[b[0]+20,Math.max(70,b[1]-H*0.18)]; });   // revancha: junto a su jefe
  if(!sol.length) return P;
  const i0=m.lvs.indexOf(sol[0]), iA=m.lvs.findIndex(x=>x.lv.players===2)-1, iB=i0+sol.length;
  const A=P[Math.max(0,iA)], B=P[iB]||P[i0-1];
  const co=m.lvs.map((x,i)=>x.lv.players===2?P[i]:null).filter(Boolean);
  const cx=co.reduce((a,q)=>a+q[0],0)/(co.length||1), cy=co.reduce((a,q)=>a+q[1],0)/(co.length||1);
  const dx=B[0]-A[0], dy=B[1]-A[1], L=Math.hypot(dx,dy)||1; let nx=-dy/L, ny=dx/L;
  const mx=(A[0]+B[0])/2, my=(A[1]+B[1])/2; if((cx-mx)*nx+(cy-my)*ny>0){nx=-nx; ny=-ny;}
  const d=H*0.2, fijo=puntos.ramal;
  if(fijo){ sol.forEach((x,j)=>{const q=fijo[j]; if(q) P[m.lvs.indexOf(x)]=[q[0]*W/100,q[1]*H/100];
      else { const u=P[m.lvs.indexOf(sol[j-1])]; P[m.lvs.indexOf(x)]=[(u[0]+B[0])/2,(u[1]+B[1])/2]; }});   // Solo 3 (fase 6): entre el último claro pintado y el jefe
    return P; }
  sol.forEach((x,j)=>{const t=(j+1)/(sol.length+1); P[m.lvs.indexOf(x)]=[Math.max(70,Math.min(W-70,A[0]+dx*t+nx*d)),Math.max(70,Math.min(H-70,A[1]+dy*t+ny*d))];});
  return P;
}
// ramal Solo dibujado (línea punteada) y etiquetas «Con compañero» / «Solo» en la bifurcación
function owRamalSVG(m,P,esc_){
  const sol=m.lvs.filter(x=>x.lv.solo); if(!sol.length) return '';
  const i0=m.lvs.indexOf(sol[0]), iA=m.lvs.findIndex(x=>x.lv.players===2)-1, iB=i0+sol.length, iC=iA+1;
  const pts=[P[iA],...sol.map(x=>P[m.lvs.indexOf(x)]),P[iB]].filter(Boolean);
  const abierto=isUnlocked(sol[0].i), col=abierto?'#8a5a2b':'#b8a888', k=esc_||1;
  const pintado=esc_&&OW_ILUS_DOS_CAMINOS&&OW_ILUS_RAMAL[owTema(m.w)];
  const linea=pintado?'':`<polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="#fbf3dd" stroke-width="${12*k}" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><polyline points="${pts.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${6*k}" stroke-dasharray="${2*k} ${15*k}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const etq=(q,t,ico,abajo)=>q?`<g class="ow-ramal-etq" transform="translate(${q[0]},${q[1]+(abajo?52:-48)*k})"><rect x="${-66*k}" y="${-15*k}" width="${132*k}" height="${28*k}" rx="${14*k}" fill="#fbf3dd" stroke="#3B2618" stroke-width="2"/><text y="${5*k}" text-anchor="middle" font-size="${14*k}" font-weight="800" fill="#3B2618">${ico} ${t}</text></g>`:'';
  return linea+etq(P[i0],'Solo','🧗',!!pintado)+etq(P[iC],'Con compañero','👥',true);
}
function owPuntos(n){
  const P=[]; if(n<=1) return [[500,340]];
  for(let k=0;k<n;k++){const t=k/(n-1); P.push([125+t*750, 345+Math.sin(t*Math.PI*2.1+.3)*120]);}
  return P;
}
function owNodoInfo(lv){
  if(lv.revancha) return {ico:'👑',cls:'jefe revancha',r:30};
  if(lv.boss) return {ico:'👑',cls:'jefe',r:36};
  if(lv.desafio) return {ico:'🪙',cls:'desafio',r:34};
  if(lv.editor) return {ico:'🛠',cls:'editor',r:30};
  if(lv.players===2) return {ico:'👥',cls:'coop',r:30};
  if(lv.solo) return {ico:'🧗',cls:'solo',r:30};
  return {ico:(etiquetaNivel(lv).replace('Nivel ','')||'•'),cls:lv.long?'largo':'normal',r:30};
}
function owIsla(g,m){
  if(ilus('isla_'+owTema(m.w))&&owPuntosIlus(m.lvs.filter(x=>!x.lv.solo&&!x.lv.revancha).length,owTema(m.w))) return owIslaIlus(g,m);
  const WD=GAMES[GAME].worlds, wd=WD[m.w]||{name:m.w,n:0,desc:''}, tema=owTema(m.w), t=OW_TEMAS[tema];
  const P=owConRamal(m,owPuntos,1000,620), sel=owNivelInicial(m); OW.nivel[m.w]=sel;
  const seed=(wd.n||1)*131;
  // deco: lugares fijos, sin tapar el camino
  const R=owAzar(seed+5), deco=[];
  for(let k=0;k<26;k++){const x=90+R()*820, y=130+R()*400; if(P.some(p=>Math.hypot(p[0]-x,p[1]-y)<70)) continue; if(Math.hypot((x-500)/430,(y-340)/245)>1) continue; deco.push(owDeco(t.deco,x,y,.8+R()*.5));}
  let camino='';
  const prin=m.lvs.map((x,i)=>i).filter(i=>!m.lvs[i].lv.solo&&!m.lvs[i].lv.revancha);
  for(let q=0;q+1<prin.length;q++){
    const k=prin[q], a=P[k],b=P[prin[q+1]], abierto=isUnlocked(m.lvs[prin[q+1]].i);
    camino+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${abierto?'#8a5a2b':'#c2b392'}" stroke-width="6" stroke-dasharray="2 15" stroke-linecap="round"/>`;
  }
  const nodos=m.lvs.map(({lv,i},k)=>{
    const [x,y]=P[k], locked=!isUnlocked(i), done=!!store.done[lv.id], inf=owNodoInfo(lv), r=inf.r;
    const fill=locked?'#cdbf9f':done?'#4a8f4a':lv.revancha?'#7a3fa0':lv.boss?'#d9534f':lv.desafio?'#f2c230':lv.players===2?'#e0a23b':lv.solo?'#8cc7c4':'#fbf3dd';
    const color=locked?'#7a6a52':(done||lv.boss)?'#fff':TINTA;
    return `<g class="ow-nodo ${inf.cls}${locked?' locked':''}${done?' done':''}${lv.id===sel?' sel':''}" data-id="${lv.id}" tabindex="${locked?-1:0}" role="button" aria-label="${esc(etiquetaNivel(lv))}: ${esc(lv.title)}${locked?' (bloqueado)':done?' (completado)':''}" transform="translate(${x},${y})">
      <ellipse cy="${r*.55}" rx="${r}" ry="${r*.42}" fill="rgba(62,42,23,.22)"/>
      <circle class="ow-anillo" r="${r+9}" fill="none" stroke="#e0a23b" stroke-width="4"/>
      <circle r="${r}" fill="${fill}" stroke="${TINTA}" stroke-width="3"/>
      <text y="${lv.boss?9:8}" text-anchor="middle" font-size="${lv.boss?28:24}" font-weight="800" fill="${color}">${locked?'🔒':done&&!lv.boss?'✓':inf.ico}</text>
      ${done?`<g transform="translate(${r*.55},${-r-4})"><line x1="0" y1="0" x2="0" y2="22" stroke="${TINTA}" stroke-width="2.5"/><path d="M0 0 L16 5 L0 10Z" fill="#d9534f" stroke="${TINTA}" stroke-width="1.2"/></g>`:''}${owProgMarca(lv,r)}
    </g>`;}).join('');
  const k=m.lvs.findIndex(x=>x.lv.id===sel), [rx,ry]=P[Math.max(0,k)];
  const arte=typeof ASSETS!=='undefined'&&ASSETS['map_isla_'+tema];
  const isla=arte?`<image href="data:image/svg+xml;charset=utf-8,${encodeURIComponent(arte)}" x="40" y="70" width="920" height="520" preserveAspectRatio="none"/>`
    :`<path d="${owMancha(500,345,470,270,seed,14)}" fill="${t.orilla}" stroke="${TINTA}" stroke-width="3"/><path d="${owMancha(500,340,430,240,seed+2,14)}" fill="${t.tierra}"/><path d="${owMancha(470,360,250,120,seed+9,9)}" fill="${t.tierra2}" opacity=".45"/>`;
  g.className='ow-wrap isla';
  g.innerHTML=`<div class="ow-mapa"><div class="ow-cabeza"><button class="pill ow-volver" type="button">← Islas</button><div><span class="ow-etq">Mundo ${wd.n}</span> <b>${esc(wd.name)}</b></div>
      <span class="ow-cont">✓ ${m.hechos}/${m.tot}</span></div>
    <svg viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" aria-label="Mapa de ${esc(wd.name)}">${OW_MAR}${isla}${deco.join('')}${camino}${owRamalSVG(m,P)}${nodos}
    <g id="owRobot" transform="translate(${rx},${ry-24})">${owRobotSVG()}</g></svg>
    <p class="ow-ayuda">⬅ ➡ para caminar · Enter para jugar · Esc para volver a las islas</p></div>
    <aside class="ow-ficha" id="owFicha"></aside>`;
  g.querySelector('.ow-volver').onclick=()=>{MAPA.mundo=null; renderMap();};
  owIsla.P=P; owIsla.m=m; owIsla.dy=24;
  owFichaNivel(m.lvs.find(x=>x.lv.id===sel));
  g.querySelectorAll('.ow-nodo').forEach(el=>{
    const x=m.lvs.find(x=>x.lv.id===el.dataset.id);
    el.onclick=()=>{ if(!isUnlocked(x.i)){ if(x.lv.revancha) owFichaNivel(x); return toast('🔒 '+owPorQue(x.lv)); } if(OW.nivel[m.w]===x.lv.id) return abrirNivel(x.lv,x.i); owIrNivel(x.lv.id); };
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault(); el.onclick();}};
  });
}
function owIslaIlus(g,m){
  const WD=GAMES[GAME].worlds, wd=WD[m.w]||{name:m.w,n:0,desc:''}, tema=owTema(m.w);
  const P=owConRamal(m,Object.assign(n=>owPuntosIlus(n,tema),{ramal:OW_ILUS_RAMAL[tema]}),OW_IW,OW_IH), sel=owNivelInicial(m); OW.nivel[m.w]=sel;
  const nodos=m.lvs.map(({lv,i},k)=>{
    const [x,y]=P[k], locked=!isUnlocked(i), done=!!store.done[lv.id], inf=owNodoInfo(lv), r=inf.r-2;
    const fill=locked?'#e4d7bb':done?'#4a8f4a':lv.revancha?'#7a3fa0':lv.boss?'#c8473f':lv.desafio?'#f2c230':lv.players===2?'#e0a23b':lv.solo?'#8cc7c4':'#fbf3dd';
    let ico;
    if(locked) ico=owIco('candado','🔒',r*1.35);
    else if(done&&!lv.boss) ico=`<text y="9" text-anchor="middle" font-size="26" font-weight="800" fill="#fff">✓</text>`;
    else if(lv.revancha) ico=`<g transform="translate(-7,3)">${owIco('corona','👑',r*1.05)}</g><g transform="translate(8,-5)">${owIco('corona','👑',r*1.05)}</g>`;
    else if(lv.boss) ico=owIco('corona','👑',r*1.5,-2);
    else if(lv.players===2) ico=owIco('coop','👥',r*1.55);
    else if(lv.solo) ico=owIco('solo','🧗',r*1.4);
    else if(lv.editor) ico=owIco('taller','🛠',r*1.4);
    else if(lv.desafio) ico=`<text y="9" text-anchor="middle" font-size="25" font-weight="800">🪙</text>`;
    else ico=`<text y="9" text-anchor="middle" font-size="25" font-weight="800" fill="#3B2618">${esc(inf.ico)}</text>`;
    return `<g class="ow-nodo ilus ${inf.cls}${locked?' locked':''}${done?' done':''}${lv.id===sel?' sel':''}" data-id="${lv.id}" tabindex="${locked?-1:0}" role="button" aria-label="${esc(etiquetaNivel(lv))}: ${esc(lv.title)}${locked?' (bloqueado)':done?' (completado)':''}" transform="translate(${x},${y})">
      <ellipse cy="${r*.62}" rx="${r*1.05}" ry="${r*.42}" fill="rgba(59,38,24,.28)"/>
      <circle class="ow-anillo" r="${r+9}" fill="none" stroke="#D99B26" stroke-width="5"/>
      <circle class="ow-boton" r="${r}" fill="${fill}" stroke="#3B2618" stroke-width="3.5"/>
      ${ico}${owProgMarca(lv,r)}
    </g>`;}).join('');
  const k=m.lvs.findIndex(x=>x.lv.id===sel), [rx,ry]=P[Math.max(0,k)];
  g.className='ow-wrap isla ilus';
  g.innerHTML=`<div class="ow-mapa"><div class="ow-cabeza"><button class="pill ow-volver" type="button">← Islas</button><div><span class="ow-etq">Mundo ${wd.n}</span> <b>${esc(wd.name)}</b></div>
      <span class="ow-cont">✓ ${m.hechos}/${m.tot}</span></div>
    <svg viewBox="0 0 ${OW_IW} ${OW_IH}" preserveAspectRatio="xMidYMid meet" aria-label="Mapa de ${esc(wd.name)}"><image href="${ilus('isla_'+tema)}" width="${OW_IW}" height="${OW_IH}"/>${owRamalSVG(m,P,1.25)}${nodos}
    <g id="owRobot" transform="translate(${rx},${ry-26})"><g transform="scale(1.15)">${owRobotSVG()}</g></g></svg>
    <p class="ow-ayuda">← → para caminar · Enter para jugar · Esc para volver a las islas</p></div>
    <aside class="ow-ficha" id="owFicha"></aside>`;
  g.querySelector('.ow-volver').onclick=()=>{MAPA.mundo=null; renderMap();};
  owIsla.P=P; owIsla.m=m; owIsla.dy=26;
  owFichaNivel(m.lvs.find(x=>x.lv.id===sel));
  g.querySelectorAll('.ow-nodo').forEach(el=>{
    const x=m.lvs.find(x=>x.lv.id===el.dataset.id);
    el.onclick=()=>{ if(!isUnlocked(x.i)){ if(x.lv.revancha) owFichaNivel(x); return toast('🔒 '+owPorQue(x.lv)); } if(OW.nivel[m.w]===x.lv.id) return abrirNivel(x.lv,x.i); owIrNivel(x.lv.id); };
    el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault(); el.onclick();}};
  });
}
// lugar de la revancha: % desde el nodo de su jefe
const OW_REV={pradera:[7,-17],cueva:[4.5,-17],hielo:[1.5,-21],fabrica:[7,-17],taller:[10,12],desierto:[9,-16],neon:[5.5,-19],cielo:[6.5,-17]};
const owPorQue=lv=>lv.revancha&&typeof revFalta==='function'?revFalta(lv):'Gana la misión anterior para abrir esta';
// «👑 Jefe», «👥 Cooperativo»… con el ícono ilustrado
function etqConIco(lv){
  const t=esc(etiquetaNivel(lv)), m={'👑👑':['corona'],'👑':['corona'],'👥':['coop'],'🛠️':['taller'],'🧗':['solo']};
  for(const e in m) if(t.startsWith(e)) return icoHTML(m[e][0],e)+t.slice(e.length);
  return t;
}
function owFichaNivel(x){
  const f=$('owFicha'); if(!f||!x) return;
  const {lv,i}=x, locked=!isUnlocked(i), done=!!store.done[lv.id];
  const nuevos=(lv.newBlocks||[]).filter(t=>DEFS[t]).map(t=>`<span class="chip blq" style="background:${CATS[DEFS[t].cat].color}">${esc(blockText(t))}</span>`).join(' ');
  const tipo=lv.revancha?'Opcional · el mismo jefe, más difícil · si lo ganan: una moneda 🪙 y la corona dorada para «Mi robot»':lv.solo?'Camino Solo · para un jugador · nivel vertical (abre el jefe igual que los cooperativos)':lv.desafio?'Opcional y difícil · usa todo lo del mundo · si lo ganan, consiguen una moneda 🪙':lv.boss?'Una pantalla · vence al jefe':lv.players===2?'Puzzle para 2 jugadores en la misma PC':lv.editor?'Diseña y juega tu propio nivel':lv.long?(lv.stations&&lv.stations.some(s=>(s.blocks||[]).length)?'Nivel largo · aprendes bloques nuevos en las estaciones 🧩':'Nivel largo'):lv.noKeys?'El robot se mueve solo con su programa':'';
  f.innerHTML=`<span class="ow-etq">${etqConIco(lv)}</span>${done?'<span class="ow-hecho">✓ Completado</span>':''}
    <h3>${esc(lv.title)}</h3>${tipo?`<p class="ow-tipo">${esc(tipo)}</p>`:''}
    ${lv.revancha&&locked?`<p class="ow-falta">🔒 <b>${esc(owPorQue(lv))}</b></p>`:''}
    <p class="ow-desc">${lv.goal||''}</p>
    ${typeof vidasFicha==='function'?vidasFicha(lv):''}
    ${typeof progFicha==='function'?progFicha(lv):''}
    ${nuevos?`<p class="ow-sub">🧩 Bloques nuevos</p><div class="ow-blqs">${nuevos}</div>`:''}
    <div class="chips">${(lv.chips||[]).map(c=>`<span class="chip">${esc(c)}</span>`).join('')}</div>
    <button class="big ow-jugar" id="owJugar" type="button">${locked?icoHTML('candado','🔒')+' Bloqueado':(done?'▶ Jugar otra vez':'▶ Jugar')}</button>`;
  const b=$('owJugar'); b.disabled=locked; b.onclick=()=>abrirNivel(lv,i);
}
function owIrNivel(id){
  const m=owIsla.m, P=owIsla.P; if(!m) return;
  const a=m.lvs.findIndex(x=>x.lv.id===OW.nivel[m.w]), b=m.lvs.findIndex(x=>x.lv.id===id); if(b<0) return;
  OW.nivel[m.w]=id;
  document.querySelectorAll('.ow-nodo').forEach(el=>el.classList.toggle('sel',el.dataset.id===id));
  owFichaNivel(m.lvs[b]);
  const dy=owIsla.dy||24; owCaminar(a<0?[[P[b][0],P[b][1]-dy]]:owTramo(P,a,b).map(p=>[p[0],p[1]-dy]));
}
// puntos por los que pasa el robot de a hasta b (sigue el camino)
function owTramo(P,a,b){
  const m=owIsla.m, ram=k=>{const l=m&&m.lvs[k]&&m.lvs[k].lv; return !l?'':l.solo?'s':l.players===2?'c':'';};
  const r=[]; const d=b>a?1:-1; for(let k=a;k!==b+d;k+=d){ const x=ram(k); if(x&&x!==ram(a)&&x!==ram(b)||m&&m.lvs[k]&&m.lvs[k].lv.revancha&&k!==a&&k!==b) continue; r.push(P[k]); } return r;}
function owCaminar(pts){
  const rob=$('owRobot'); if(!rob||!pts.length) return;
  cancelAnimationFrame(OW.anim);
  const sin=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fin=pts[pts.length-1];
  if(sin||pts.length<2){rob.setAttribute('transform',`translate(${fin[0]},${fin[1]})`); return;}
  const T=170, t0=performance.now();
  const paso=now=>{
    const u=(now-t0)/T, k=Math.min(Math.floor(u),pts.length-2), f=Math.min(1,u-k);
    const a=pts[k], b=pts[k+1], x=a[0]+(b[0]-a[0])*f, y=a[1]+(b[1]-a[1])*f-Math.sin(f*Math.PI)*10;
    rob.setAttribute('transform',`translate(${x.toFixed(1)},${y.toFixed(1)})`);
    if(u<pts.length-1) OW.anim=requestAnimationFrame(paso); else rob.setAttribute('transform',`translate(${fin[0]},${fin[1]})`);
  };
  OW.anim=requestAnimationFrame(paso);
}

/* --- teclado: ← → para moverse, Enter para jugar o entrar, Esc para volver --- */
window.addEventListener('keydown',e=>{
  if(!usaMapaMundos()||!$('map').classList.contains('active')||!$('modal').classList.contains('hidden')) return;
  const tag=e.target&&e.target.tagName; if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA') return;
  const izq=e.key==='ArrowLeft'||e.key==='ArrowUp', der=e.key==='ArrowRight'||e.key==='ArrowDown';
  if(MAPA.mundo&&owIsla.m){
    const m=owIsla.m, k=m.lvs.findIndex(x=>x.lv.id===OW.nivel[m.w]);
    if(izq||der){e.preventDefault(); const j=k+(der?1:-1); if(j>=0&&j<m.lvs.length&&isUnlocked(m.lvs[j].i)) owIrNivel(m.lvs[j].lv.id); else if(der&&j<m.lvs.length) toast('🔒 '+(m.lvs[j].lv.revancha?owPorQue(m.lvs[j].lv):'Gana esta misión para seguir el camino'));}
    else if(e.key==='Enter'&&!(e.target&&e.target.closest&&e.target.closest('button,.ow-nodo'))){e.preventDefault(); const x=m.lvs[k]; if(x&&isUnlocked(x.i)) abrirNivel(x.lv,x.i);}
    else if(e.key==='Escape'){MAPA.mundo=null; renderMap();}
  } else if(!MAPA.mundo&&owIslas.MS){
    const MS=owIslas.MS, k=MS.findIndex(m=>m.w===OW.isla[GAME]);
    if(izq||der){e.preventDefault(); const j=k+(der?1:-1); if(j>=0&&j<MS.length&&MS[j].abierto) owIrIsla(MS[j].w); else if(der&&j<MS.length) toast('🔒 Termina este mundo para llegar a la siguiente isla');}
    else if(e.key==='Enter'&&!(e.target&&e.target.closest&&e.target.closest('button,.ow-isla'))){e.preventDefault(); if(MS[k]&&MS[k].abierto) abrirMundo(MS[k].w);}
  }
});

/* --- conectar con renderMap (05-pantallas.js) --- */
const renderMapTarjetas=renderMap;
renderMap=function(){
  if(!usaMapaMundos()) return renderMapTarjetas();
  if(typeof alAbrirMapa==='function') alAbrirMapa();
  $('teacherMode').checked=!!store.teacher;
  $('mapTitle').textContent=GAMES[GAME].name;
  $('btnFreeMap').textContent=(GAMES[GAME].free.battle?'⚔️ ':'🧪 ')+GAMES[GAME].free.title; if(typeof edBotonMapa==='function') edBotonMapa();
  const g=$('levelGrid'), M=mundosDe();
  if(MAPA.mundo&&!M.some(m=>m.w===MAPA.mundo)) MAPA.mundo=null;
  owIsla.m=null; owIslas.MS=null;
  if(MAPA.mundo){ OW.isla[GAME]=MAPA.mundo; owIsla(g,owMundos().find(m=>m.w===MAPA.mundo)); }
  else owIslas(g);
  if(typeof avMapa==='function') avMapa();
  temaMundo();
};

/* --- íconos ilustrados en los botones fijos --- */
(()=>{
  const pon=(id,ico,emoji,texto)=>{const b=$(id); if(b&&ilus('ico_'+ico)) b.innerHTML=icoHTML(ico,emoji)+texto;};
  pon('btnHint','pista','💡',' Pista');
  { const b=$('btnAvSolo'); if(b) b.textContent='🏆 Por puntos'; }
})();

// estrellita de programador ⭐ en el nodo del nivel (40-estrella.js)
function owProgMarca(lv,r){
  if(typeof progTiene!=='function'||!progTiene(lv.id)) return '';
  const n='ico_estrella_programador', x=r*.45, y=-r*1.55, s=r*1.45;
  return typeof ILUS!=='undefined'&&ILUS[n]?`<image class="ow-prog-marca" href="${ILUS[n]}" x="${x}" y="${y}" width="${s}" height="${s}"/>`:`<text class="ow-prog-marca" x="${x+s/2}" y="${y+s*.8}" text-anchor="middle" font-size="${s*.8}">⭐</text>`;
}
