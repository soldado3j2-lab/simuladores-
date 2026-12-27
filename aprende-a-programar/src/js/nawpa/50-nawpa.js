"use strict";
/* =========================================================
   ÑAWPA: ECUADORIAN LEGENDS (9.º EGB) · NIVEL DE PRUEBA, fase 1
   Solo entra en dist/nawpa.html (build.py): Code Island no lo lleva.
   Reemplaza funciones del motor con el patrón «guardar la vieja y envolverla».
   - El personaje se maneja SIEMPRE con el teclado y ya sabe moverse.
   - Se programan el burro (pestaña 2) y el diablillo con alas (pestaña 3).
   Coordenadas: x = columna; y = altura en casillas sobre la calle (la calle es y = 0).
   Piezas propias del mapa:  ♞ burro · ♆ diablillo con alas · ≈ lodo · ═ tabla de andamio
                             ⟦ y ⟧ platos de la polea; los puntos de control van en lv.puntos.
                             (Signos raros a propósito: % y otros ya significan algo en el motor de Code Island.)
   ========================================================= */
Object.assign(DEFS,{
  n_irx:{cat:'mo',parts:['caminar hasta x',{k:'n',type:'num',def:12}]},
  n_volar:{cat:'mo',parts:['volar a x',{k:'x',type:'num',def:30},'y',{k:'y',type:'num',def:5}]},
});
ORDER.push('n_irx','n_volar');

WORLDS.cantuna={kind:'pradera',art:'cantuna',n:1,name:'Cantuña',color:'#9c3b2e',persist:false,desc:'Quito, San Francisco',slime:'#b8322a',dirt:'#a89a86',dot:'#8d7f6c',top:'#8fae5d',top2:'#b2c97e',blk:'#a89a86',blk2:'#b9ac98',blk3:'#cfc4b2'};

const NW_CALLE=16;   // fila del piso de la calle (y = 0)
const NW_MAPA=(()=>{
  const g=Array.from({length:18},()=>Array(68).fill('.'));
  const pon=(r,c,s)=>{ for(let i=0;i<s.length;i++) g[r][c+i]=s[i]; };
  const bloque=(c0,c1,r0)=>{ for(let r=r0;r<18;r++) for(let c=c0;c<=c1;c++) g[r][c]='#'; };
  bloque(0,67,NW_CALLE);
  for(let c=10;c<=23;c++) g[16][c]='≈';               // la zanja: el burro camina por dentro
  pon(15,2,'1'); pon(16,20,'♞');
  pon(13,6,'═══'); pon(10,3,'═══'); pon(9,4,'*');     // andamio de la entrada
  pon(12,17,'*');                                     // sobre la zanja: se coge saltando desde el burro
  pon(15,28,'E'); pon(13,25,'═══'); pon(12,26,'*');
  pon(5,33,'♆');
  bloque(36,44,9); pon(8,41,'E');                     // el muro: 7 casillas de alto
  pon(6,39,'═══'); pon(5,40,'*');
  for(let c=45;c<=56;c++){ g[16][c]='≈'; }
  pon(9,47,'⟦'); pon(9,52,'⟧'); pon(4,50,'*');
  bloque(57,67,5); pon(4,65,'F');
  return g.map(f=>f.join(''));
})();
const NW_SIEMPRE=(...b)=>S(B('inicio'),B('siempre',{},b));
const NWLEVELS=[
 {world:'cantuna',id:'lc0',title:'El encargo (prueba)',chips:['patrulla','coordenadas x, y'],newBlocks:['n_irx','n_volar'],players:1,npc:true,npcAmigo:true,long:true,
  blocks:['inicio','siempre','repetir','esperar','si','smuro','n_avanzar','n_vuelta','n_irx','n_volar','decir'],
  puntos:[[25,15],[37,8]],
  tabsNpc:[[2,'🐴 Burro','#8a6a4a'],[3,'😈 Diablillo','#b8322a']],
  goal:'⛪ Lleva a <b>Cantuña</b> hasta la bandera. Tú lo manejas con el teclado; <b>programa al burro y al diablillo</b> para que te ayuden.',
  explain:'<b>←  →</b> caminar · <b>espacio</b> saltar (más alto si mantienes la tecla). Sobre los diablillos <b>se rebota</b>. Los números del borde son <b>x</b> (a lo ancho) y <b>y</b> (a lo alto).<br>🐴 El burro cruza la zanja <b>una sola vez</b> y se queda al otro lado. 😈 El diablillo vuela demasiado alto para rebotar en él.',
  hint:'<b>Burro:</b> pon dentro de «por siempre»: caminar hasta x 11, esperar 1, caminar hasta x 22, esperar 1. <b>Diablillo:</b> que vuele cerca del muro y a la altura de tu salto: prueba x 33, y 3. <b>Polea:</b> párate en un plato hasta que el otro suba, salta al otro y vuelve a saltar enseguida.',
  fabrica:[[],[],[S(B('inicio'),B('n_irx',{n:22}))],[S(B('inicio'),B('n_volar',{x:30,y:9}))]],
  sol:[[],[],[NW_SIEMPRE(B('n_irx',{n:11}),B('esperar',{n:1}),B('n_irx',{n:22}),B('esperar',{n:1}))],[S(B('inicio'),B('n_volar',{x:33,y:3}))]],
  map:NW_MAPA},
];
LEVELS.length=0; LEVELS.push(...NWLEVELS);   // en este archivo solo existe Ñawpa

/* ---------- cargar el nivel ---------- */
const NW={polea:null,sombra:0};
const nwX=x=>x*T+T/2, nwPiso=y=>(NW_CALLE-y+1)*T;   // centro de la casilla x · borde de abajo de la casilla y
function nwNpc(tipo,c,r){
  const n=mkNpc(c,r); n.nw=tipo;
  if(tipo==='burro'){ n.i=2; n.w=80; n.h=40; } else { n.i=3; n.w=44; n.h=30; }
  n.x=c*T+T/2-n.w/2; n.y=(r+1)*T-n.h; n.sx=n.x; n.sy=n.y; return n;
}
const nwLoad=loadWorld;
loadWorld=function(lv){
  nwLoad(lv); NW.polea=null; if(lv.world!=='cantuna') return;
  const pan=(c,r,lado)=>{ const p={x:c*T,y:r*T,w:3*T,h:14,vx:0,dx:0,dy:0,vert:true,nw:'polea',lado,y0:r*T}; plats.push(p); return p; };
  let a=null,b=null;
  for(let r=0;r<GH;r++) for(let c=0;c<GW;c++){
    const ch=grid[r][c];
    if(ch==='♞'||ch==='♆'){ const n=nwNpc(ch==='♞'?'burro':'diablillo',c,r); npcs.push(n); grid[r][c]=ch==='♞'?'≈':'.';
      if(ch==='♞') plats.push({x:n.x,y:n.y,w:n.w,h:14,vx:0,dx:0,dy:0,vert:true,nw:'burro',n}); }
    else if(ch==='═'){ let k=c; while(grid[r][k]==='═'){ grid[r][k]='.'; k++; } plats.push({x:c*T,y:r*T,w:(k-c)*T,h:12,vx:0,dx:0,dy:0,vert:true,nw:'tabla'}); }
    else if(ch==='⟦'){ a=pan(c,r,-1); grid[r][c]='.'; }
    else if(ch==='⟧'){ b=pan(c,r,1); grid[r][c]='.'; }
  }
  if(a&&b) NW.polea={a,b,d:0,v:0};
  for(const p of players){ p.punto=-1; p.bufT=0; p.coy=0; }
};

/* ---------- plataformas que se mueven ---------- */
const NW_AMP=56;   // lo que sube o baja cada plato
function nwLleva(pl,x,y){   // mueve la plataforma y a quien va encima
  const enc=[...players,...items].filter(e=>e.onPlat===pl&&!e.heldBy);
  pl.dx=x-pl.x; pl.dy=y-pl.y; pl.x=x; pl.y=y;
  for(const e of enc){ if(pl.dx) moveX(e,pl.dx); if(!rectSolid(e.x,y-e.h-0.01,e.w,e.h)){ e.y=y-e.h-0.01; if(e.vy>0) e.vy=0; } }
}
const nwAscensor=ascensorMover;
ascensorMover=function(pl){
  if(!pl.nw) return nwAscensor(pl);
  if(pl.nw==='burro') return nwLleva(pl,pl.n.x,pl.n.y);
  if(pl.nw==='polea'&&NW.polea&&pl===NW.polea.a){
    const P=NW.polea, peso=q=>[...players,...items].filter(e=>e.onPlat===q&&!e.heldBy).length, k=peso(P.a)-peso(P.b);   // d > 0: baja el izquierdo
    P.v+=k?k*0.0016:-P.d*0.0009; P.v*=0.93; P.d=Math.max(-1,Math.min(1,P.d+P.v)); if(Math.abs(P.d)===1) P.v=0;
    nwLleva(P.a,P.a.x,P.a.y0+P.d*NW_AMP); nwLleva(P.b,P.b.x,P.b.y0-P.d*NW_AMP);
  }
};

/* ---------- controles: el personaje ya sabe moverse ---------- */
const NW_CTL={vel:4.6,acel:.75,aire:.5,freno:.8,salto:12.8,coyote:6,recuerda:7,rebote:13.4,trampolin:16};
const NW_SALTAR=['Space','ArrowUp','KeyW'];
const nwRun=runPrograms;
runPrograms=function(){
  nwRun(); noEffect=0; toastShown=true;
  if(!level||level.world!=='cantuna') return;
  for(const p of players){
    const C=NW_CTL, on=k=>keysDown.has(k), ax=(on('ArrowRight')||on('KeyD')?1:0)-(on('ArrowLeft')||on('KeyA')?1:0);
    let v=p.vx||0; const paso=ax?(p.onGround?C.acel:C.aire):(p.onGround?C.freno:C.aire*.6), meta=ax*C.vel;
    v+=Math.max(-paso,Math.min(paso,meta-v)); p.dx=v;
    const mant=NW_SALTAR.some(on), nueva=NW_SALTAR.some(k=>on(k)&&keyPressT[k]===lt-1);   // la tecla se anota con el cuadro anterior
    p.bufT=nueva?C.recuerda:Math.max(0,p.bufT-1);                          // recuerda el salto si se apretó un poco antes de caer
    p.coy=p.onGround?C.coyote:Math.max(0,p.coy-1);                        // y deja saltar un instante después de salir del borde
    if(p.bufT&&p.coy){ p.vy=-C.salto; p.onGround=false; p.onPlat=null; p.jumpT=lt; p.bufT=p.coy=0; p.corta=true; sfx('jump'); fxPolvo(p); }
    if(p.corta&&!mant&&p.vy<-5){ p.vy=-5; p.corta=false; }                 // toque corto = salto corto
    if(p.vy>=0) p.corta=false;
    if(mant&&!p.onGround&&Math.abs(p.vy)<1.4) p.vy-=.3;                    // flota un poquito en lo más alto
    if(p.vy<0&&rectSolid(p.x,p.y+p.vy,p.w,p.h)) for(let d=1;d<=9;d++){      // si roza una esquina con la cabeza, la rodea
      const s=[1,-1].find(s=>!rectSolid(p.x+s*d,p.y+p.vy,p.w,p.h)&&!rectSolid(p.x+s*d,p.y,p.w,p.h)); if(s){ p.x+=s*d; break; } }
  }
};
/* rebotar sobre diablillos; lodo y puntos de control (se llama justo después de mover al jugador en vertical) */
const nwFisica=soloFisica;
soloFisica=function(p,vy0){
  nwFisica(p,vy0); if(!level||level.world!=='cantuna') return;
  const cae=vy0>0||p.vy>0;
  for(const e of [...enemies.filter(e=>e.alive),...npcs.filter(n=>n.nw==='diablillo')]){
    if(!cae||p.onGround||p.y+p.h>e.y+20||!overlap(p,{x:e.x-6,y:e.y-4,w:e.w+12,h:e.h})) continue;
    p.y=e.y-p.h-5; p.vy=-(e.npc?NW_CTL.trampolin:NW_CTL.rebote); p.onGround=false; p.onPlat=null; p.corta=false; p.rebT=lt; e.aplT=lt;
    if(!e.npc) e.frozen=170;                                              // mareado un rato, no hace daño
    burst(e.x+e.w/2,e.y,'#ffd60a',9,2.5); sfx('djump'); break;
  }
  for(let c=Math.floor(p.x/T);c<=Math.floor((p.x+p.w)/T);c++) for(let r=Math.floor(p.y/T);r<=Math.floor((p.y+p.h)/T);r++)
    if(at(c,r)==='≈'&&overlap(p,{x:c*T+2,y:r*T+16,w:T-4,h:24})){ killPlayer(p,'agua'); return; }
  (level.puntos||[]).forEach(([c,r],i)=>{ if(i>p.punto&&p.onGround&&Math.abs(p.x+p.w/2-nwX(c))<T&&Math.abs(p.y+p.h-(r+1)*T)<6){
    p.punto=i; p.sx=c*T+7; p.sy=(r+1)*T-34; sfx('star'); burst(nwX(c),r*T,'#ffd60a',14,3); } });
};

/* ---------- NPC: caminar hasta x · volar a (x, y) ---------- */
const nwAct=npAct;
npAct=function*(p,b){
  if(b.type==='n_irx'){
    const meta=nwX(num(evalArg(p,b,'n'),0,GW-1)); let quieto=0, x0=p.x;
    while(Math.abs(p.x+p.w/2-meta)>1.5&&quieto<12){ const d=meta-(p.x+p.w/2); p.facing=Math.sign(d); p.dx+=Math.sign(d)*Math.min(2.4,Math.abs(d)); yield; quieto=Math.abs(p.x-x0)<.1?quieto+1:0; x0=p.x; }
    return;
  }
  if(b.type==='n_volar'){
    if(p.nw!=='diablillo'){ p.bubble='¡No tengo alas!'; p.bubbleT=90; return; }
    const mx=nwX(num(evalArg(p,b,'x'),0,GW-1))-p.w/2, my=nwPiso(num(evalArg(p,b,'y'),1,GH-3))-p.h;
    for(;;){ const dx=mx-p.x, dy=my-p.y, d=Math.hypot(dx,dy); if(d<2){ p.x=mx; p.y=my; return; }
      const v=Math.min(3.2,d); p.x+=dx/d*v; p.y+=dy/d*v; if(Math.abs(dx)>2) p.facing=Math.sign(dx); yield; }
  }
  yield* nwAct(p,b);
};
const nwUpd=updateNpcs;
updateNpcs=function(){   // el diablillo vuela: no tiene gravedad
  const todos=npcs; npcs=todos.filter(n=>n.nw!=='diablillo'); nwUpd(); npcs=todos;
  for(const n of npcs) if(n.nw==='diablillo'){ if(n.bubbleT>0) n.bubbleT--; if(n.dx){ moveX(n,Math.max(-4,Math.min(4,n.dx))); } }
};

/* ---------- pantalla ---------- */
const nwTabs=renderTabs;
renderTabs=function(){
  if(!level||!level.tabsNpc) return nwTabs();
  const t=$('tabs'); t.innerHTML='';
  for(const [i,nom,col] of level.tabsNpc){ const b=document.createElement('button'); b.className='tab'+(i===curPlayer?' on':''); b.innerHTML=`<span class="dot" style="background:${col}"></span>${nom}`; b.onclick=()=>{ curPlayer=i; renderTabs(); renderWorkspace(); }; t.appendChild(b); }
};
const nwOpen=openLevel;
openLevel=function(lv,i){
  if(lv.fabrica&&!store.code[lv.id]){ store.code[lv.id]=lv.fabrica.map(p=>p.map((st,k)=>({id:uid(),x:24,y:24+k*120,blocks:st.map(buildSpec)}))); save(); }
  const C=codeFor(lv); while(C.length<4) C.push([]);
  nwOpen(lv,i); if(lv.tabsNpc){ curPlayer=lv.tabsNpc[0][0]; renderTabs(); renderWorkspace(); }
  $('zoneTip').textContent='Programa a los personajes; a Cantuña lo manejas tú'; $('legendKeys').textContent='🎮 ← → caminar · espacio saltar';
};
finishLevel=function(){
  playing=false; updatePlayBtn(); setGlow(new Set()); const n=stars.filter(s=>s.got).length;
  modal(`<div class="gana">${SELLO_GANA}<h3>¡Llegaste al final de la prueba!</h3><p>Estrellas: <b>${n} de ${stars.length}</b></p><p>Este es el nivel de prueba de «Ñawpa». Los dibujos del burro, el diablillo, las piedras y la madera son provisionales.</p></div>`,[['Jugar otra vez','big',()=>{ closeModal(); stopGame(); }]]);
};
if(typeof tpTeclas==='function') tpTeclas=()=>level&&$('level').classList.contains('active')?['ArrowLeft','ArrowRight','Space']:[];
