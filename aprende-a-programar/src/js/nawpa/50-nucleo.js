"use strict";
/* =========================================================
   ÑAWPA: ECUADORIAN LEGENDS (9.º EGB) · NÚCLEO
   Solo entra en dist/nawpa.html (build.py): Code Island no lo lleva.
   Usa el motor de Code Island (casillas, choques, bloques) y reemplaza funciones con «guardar la vieja y envolverla».

   Cada mecánica es una «cosa»: NWT[tipo]={w,h,crea,tick,golpe,pisa,toca,draw…} y vive en NAW.cosas (51-cosas.js).
   El personaje se maneja SIEMPRE con el teclado. Se programan las cosas con prog:true (tienen su pestaña).

   COORDENADAS (las mismas en los mapas, en los bloques y en la regla de la pantalla):
     x = columna. y = altura en casillas: y 0 es la casilla del piso de la calle; de pie en la calle estás en y 1.
   ========================================================= */
const NAW={cosas:[],modo:'juego',sigue:null,vidas:3,abre:{},fuegos:[],caza:null,aviso:'',raton:null,mira:null};
const NWT={};                       // tipos de cosa
const nwX=x=>x*T+T/2;               // centro de la columna x
const nwPiso=y=>(GH-1-y)*T;         // borde de abajo de la casilla y
const nwColX=px=>Math.floor(px/T), nwAltY=py=>GH-2-Math.floor(py/T);
const nwCx=o=>o.x+o.w/2, nwCy=o=>o.y+o.h/2;
const nwDe=t=>NAW.cosas.filter(o=>o.t===t&&!o.fuera);
const nwYo=()=>players[0];

/* ---------- bloques propios ---------- */
Object.assign(DEFS,{
  n_irx:{cat:'mo',parts:['caminar hasta x',{k:'n',type:'num',def:12}]},
  n_volar:{cat:'mo',parts:['ir a x',{k:'x',type:'num',def:30},'y',{k:'y',type:'num',def:5}]},
  nw_piedra:{cat:'ac',parts:['poner piedra en x',{k:'x',type:'num',def:10},'y',{k:'y',type:'num',def:5}]},
  nw_soplar:{cat:'ac',parts:['soplar',{k:'n',type:'num',def:2},'segundos']},
  nw_coger:{cat:'ac',parts:['coger la piedra']},
  nw_soltar:{cat:'ac',parts:['soltar la piedra']},
  nw_fuego:{cat:'ac',parts:['lanzar bola de fuego']},
  nw_embestir:{cat:'ac',parts:['embestir']},
  nw_pisoton:{cat:'ac',parts:['caer con un pisotón']},
  nw_llamar:{cat:'ac',parts:['llamar a un cornudo']},
  nw_vida:{cat:'se',rep:true,parts:['mi vida']},
  nw_energia:{cat:'se',rep:true,parts:['mi energía']},
  nw_alto:{cat:'se',rep:true,parts:['y del jugador']},
});
DEFS.n_dist.parts=['distancia al jugador'];
DEFS.n_mirar.parts=['mirar al jugador'];
ORDER.push('n_irx','n_volar','nw_piedra','nw_soplar','nw_coger','nw_soltar','nw_fuego','nw_embestir','nw_pisoton','nw_llamar','nw_vida','nw_energia','nw_alto');
const nwRep0=evalRep;
evalRep=function(p,r){
  if(r.type==='nw_vida') return p.vida||0;
  if(r.type==='nw_energia') return Math.round(p.ener||0);
  if(r.type==='nw_alto'){ const q=nwYo(); return nwAltY(q.y+q.h-4); }
  return nwRep0(p,r);
};

WORLDS.cantuna={kind:'pradera',art:'cantuna',n:1,name:'Cantuña',color:'#b23a26',persist:false,desc:'Quito, San Francisco',slime:'#b8322a',dirt:'#a89a86',dot:'#8d7f6c',top:'#8fae5d',top2:'#b2c97e',blk:'#a89a86',blk2:'#b9ac98',blk3:'#cfc4b2'};

/* ---------- casillas propias ----------
   ≈ lodo (te devuelve) · ▓ muro que solo rompe el toro · ▒ muro rajado (martillo) */
const nwSolido0=solidAt;
solidAt=function(c,r){ if(r>=0&&r<GH&&c>=0&&c<GW){ const ch=grid[r][c]; if(ch==='▓'||ch==='▒') return true; } if(NAW.puertas) for(const q of NAW.puertas) if(!q.abierta&&c===q.c&&r<=q.r0&&r>=q.r1) return true; return nwSolido0(c,r); };

/* ---------- cargar ---------- */
function nwCosa(t,x,y,e){
  const K=NWT[t]; if(!K) throw new Error('Ñawpa: no existe la cosa '+t);
  const w=K.w||T, h=K.h||T, base=K.prog?mkNpc(0,0):{};
  const o=Object.assign(base,{t,cx:x,cy:y,w,h,dir:-1,vx:0,vy:0,dx:0,dy:0,n0:lt},e||{});
  o.x=nwX(x)-o.w/2; o.y=nwPiso(y)-o.h; o.x0=o.x; o.y0=o.y; o.sx=o.x; o.sy=o.y;
  if(K.prog){ o.i=e&&e.i||2; o.nw=t; npcs.push(o); }
  NAW.cosas.push(o); if(K.crea) K.crea(o); return o;
}
const nwPlat=(o,x,y,w,h=14)=>{ const p={x,y,w,h,vx:0,dx:0,dy:0,vert:true,nw:o}; plats.push(p); return p; };
const nwLoad=loadWorld;
loadWorld=function(lv){
  NAW.cosas=[]; NAW.puertas=[]; NAW.abre={}; NAW.fuegos=[]; NAW.caza=null; NAW.vidas=3; NAW.aviso=''; NAW.jefe=null; NAW.lento=0;
  nwLoad(lv); if(lv.world!=='cantuna') return;
  for(const [t,x,y,e] of lv.cosas) nwCosa(t,x,y,e?{...e}:{});
  for(const p of players) Object.assign(p,{punto:-1,bufT:0,coy:0,marT:0,cuerda:null,carro:null,w:26,h:34,impT:0,impE:0,impOk:true,sombra:[],abajo:false});
  const s=NAW.sigue; if(s&&s.id===lv.id&&lv.puntos[s.i]){ const p=nwYo(), [x,y]=lv.puntos[s.i]; p.punto=s.i; p.sx=nwX(x)-13; p.sy=nwPiso(y)-34; p.x=p.sx; p.y=p.sy; }
  updateCam(true);
};

/* mueve una plataforma y a quien va encima */
function nwLleva(pl,x,y){
  const enc=players.filter(e=>e.onPlat===pl); pl.dx=x-pl.x; pl.dy=y-pl.y; pl.x=x; pl.y=y;
  for(const e of enc){ if(pl.dx) moveX(e,pl.dx); if(!rectSolid(e.x,y-e.h-.01,e.w,e.h)){ e.y=y-e.h-.01; if(e.vy>0) e.vy=0; } }
}
ascensorMover=function(){};          // las plataformas de Ñawpa las mueve su cosa
updateNpcs=function(){};             // y a los programados también (tick)
const nwEncima=pl=>players.some(p=>p.onPlat===pl);

/* ---------- controles ---------- */
const NW_CTL={vel:4.6,acel:.75,aire:.5,freno:.8,salto:12.8,coyote:6,recuerda:7,rebote:13.2,trampolin:16.2};
const NW_SALTAR=['Space','ArrowUp','KeyW'], NW_MARTILLO=['KeyX','KeyJ'];
const nwTecla=k=>keysDown.has(k), nwNueva=L=>L.some(k=>nwTecla(k)&&keyPressT[k]===lt-1);   // la tecla se anota con el cuadro anterior
function nwSalta(p,v){ p.vy=-v; p.onGround=false; p.onPlat=null; p.jumpT=lt; p.bufT=p.coy=0; }
const nwRun=runPrograms;
runPrograms=function(){
  nwRun(); noEffect=0; toastShown=true;
  const C=NW_CTL, p=nwYo(); if(!p) return;
  const ax=(nwTecla('ArrowRight')||nwTecla('KeyD')?1:0)-(nwTecla('ArrowLeft')||nwTecla('KeyA')?1:0), mant=NW_SALTAR.some(nwTecla), nueva=nwNueva(NW_SALTAR);
  p.ax=ax;
  if(p.marT>0) p.marT--; else if(nwNueva(NW_MARTILLO)&&!p.cuerda){ p.marT=18; p.marD=new Set(); sfx('dash'); }
  if(p.cuerda){ if(nueva) nwSueltaCuerda(p); p.dx=0; }
  else if(p.carro){ p.dx=0; if(nueva) p.bufT=C.recuerda; else p.bufT=Math.max(0,p.bufT-1); }
  else {
    let v=p.vx||0; const paso=(p.golpT>0?.12:1)*(ax?(p.onGround?C.acel:C.aire):(p.onGround?C.freno:C.aire*.6)), meta=ax*C.vel; if(p.golpT>0) p.golpT--;
    v+=Math.max(-paso,Math.min(paso,meta-v)); p.dx=v;
    p.bufT=nueva?C.recuerda:Math.max(0,p.bufT-1);                          // recuerda el salto si se apretó un poco antes de caer
    p.coy=p.onGround?C.coyote:Math.max(0,p.coy-1);                        // deja saltar un instante después de salir del borde
    if(p.bufT&&p.coy){ nwSalta(p,C.salto); p.corta=true; sfx('jump'); fxPolvo(p); }
    if(p.corta&&!mant&&p.vy<-5){ p.vy=-5; p.corta=false; }                 // toque corto = salto corto
    if(p.vy>=0) p.corta=false;
    if(mant&&!p.onGround&&Math.abs(p.vy)<1.4) p.vy-=.3;                    // flota un poquito en lo más alto
    if(p.vy<0&&rectSolid(p.x,p.y+p.vy,p.w,p.h)) for(let d=1;d<=9;d++){      // si roza una esquina con la cabeza, la rodea
      const s=[1,-1].find(s=>!rectSolid(p.x+s*d,p.y+p.vy,p.w,p.h)&&!rectSolid(p.x+s*d,p.y,p.w,p.h)); if(s){ p.x+=s*d; break; } }
  }
  for(const o of NAW.cosas) if(!o.fuera&&NWT[o.t].tick) NWT[o.t].tick(o,p);
  NAW.cosas=NAW.cosas.filter(o=>!o.borra);
  nwMartillo(p); nwFuegos(p);
};

/* ---------- martillo: rompe, empuja, devuelve ---------- */
function nwMartillo(p){
  if(p.abajo&&p.marT>0) return nwAbajo(p);   // 52-habilidades.js
  if(p.marT<=6||p.marT>14) return;
  const hb={x:p.facing>0?p.x+p.w-8:p.x-40,y:p.y-14,w:48,h:p.h+20};
  for(const o of NAW.cosas) if(!o.fuera&&NWT[o.t].golpe&&!p.marD.has(o)&&overlap(hb,o)){ p.marD.add(o); if(NWT[o.t].golpe(o,p)!==false){ if(NWT[o.t].marea) nwCuenta(p); NAW.lento=3; shakeAmt=Math.max(shakeAmt,3); } }
  for(const f of NAW.fuegos) if(!f.mio&&f.dev!==false&&overlap(hb,{x:f.x-f.r-6,y:f.y-f.r-6,w:2*f.r+12,h:2*f.r+12})){
    f.mio=true; const j=NAW.jefe; if(j){ const a=Math.atan2(nwCy(j)-f.y,nwCx(j)-f.x); f.vx=Math.cos(a)*9; f.vy=Math.sin(a)*9; f.g=0; } else { f.vx=p.facing*8; f.vy=-3; f.g=.12; }
    nwCuenta(p); NAW.lento=5; shakeAmt=5; sfx('shield'); burst(f.x,f.y,'#ffd98a',14,4); }
  const c0=nwColX(hb.x), c1=nwColX(hb.x+hb.w), r0=nwColX(hb.y), r1=nwColX(hb.y+hb.h-1);
  for(let r=r0;r<=r1;r++) for(let c=c0;c<=c1;c++){
    if(at(c,r)==='▒'){ grid[r][c]='.'; burst(c*T+20,r*T+20,'#b8a78c',14,4); sfx('hit'); NAW.lento=3; shakeAmt=5; }
    else if(at(c,r)==='▓'&&!p.marD.has('▓')){ p.marD.add('▓'); p.bubble='¡Durísimo! Mi martillo no puede'; p.bubbleT=90; sfx('hit'); } }
}
/* bolas de fuego y piedras que vuelan. dev:false = no se pueden devolver */
function nwTira(o,x,y,vx,vy,e){ NAW.fuegos.push(Object.assign({x,y,vx,vy,g:0,r:11,k:'fuego',t:0},e)); }
function nwFuegos(p){
  for(const f of NAW.fuegos){
    f.t++; f.vy+=f.g; f.x+=f.vx; f.y+=f.vy; const caja={x:f.x-f.r+3,y:f.y-f.r+3,w:2*f.r-6,h:2*f.r-6};
    if(f.mio){ for(const o of NAW.cosas) if(!o.fuera&&NWT[o.t].fuego&&overlap(caja,o)){ NWT[o.t].fuego(o,f); f.fin=true; break; } }
    else if(overlap(caja,p)&&!(f.k==='onda'&&f.t<9)){ nwDuele(p,f.x); f.fin=true; }
    if(f.t>8&&(solidAt(nwColX(f.x),nwColX(f.y))||f.y>WH+40||f.x<-60||f.x>GW*T+60)||f.t>420) f.fin=true;
    if(f.fin) burst(f.x,f.y,f.k==='fuego'?'#ff9a3c':'#b8a78c',10,3);
  }
  NAW.fuegos=NAW.fuegos.filter(f=>!f.fin);
}

/* ---------- vida: 3 corazones; caerse o quedarse sin corazones devuelve al último punto ---------- */
function nwDuele(p,desde){
  if(p.inv>0||won||p.impT>0||lt-(p.impF??-99)<4) return; NAW.vidas--; NAW.heridas++; NAW.racN=0; p.inv=80; p.golpT=16; p.cuerda=null; sfx('hurt'); shakeAmt=6; NAW.lento=6; burst(nwCx(p),nwCy(p),'#ffd98a',12,3);
  const d=Math.sign(nwCx(p)-desde)||-p.facing; p.vx=d*4.2; if(!p.carro){ p.vy=-6.5; p.onGround=false; p.onPlat=null; }
  if(NAW.vidas<=0) nwVuelve(p);
}
function nwVuelve(p){
  if(p.vuelveT===lt) return; NAW.heridas++; NAW.racN=0; p.impT=0; p.sombra=[]; burst(nwCx(p),nwCy(p),'#e5a93b',20,4); caidaAnota(); sfx('lose');
  Object.assign(p,{x:p.sx,y:p.sy,vx:0,vy:0,dx:0,inv:70,cuerda:null,carro:null,onPlat:null,golpT:0,vuelveT:lt,facing:1,marT:0}); NAW.vidas=3; NAW.fuegos=[]; NAW.velo=1; NAW.caidas=(NAW.caidas||0)+1;
  for(const o of NAW.cosas) if(NWT[o.t].vuelve) NWT[o.t].vuelve(o,p);
  if(NAW.caza) NAW.caza.x=Math.max(NAW.caza.x0,p.sx-9*T); updateCam(true);
}
killPlayer=function(p,causa){ if(won) return; if(causa==='caida'||causa==='agua') nwVuelve(p); else nwDuele(p,nwCx(p)-p.facing); };

/* ---------- después de mover al jugador ---------- */
soloTick=function(){};
soloFisica=function(p,vy0){
  if(p.vy>=0) for(const pl of plats) if(p.x+p.w>pl.x+2&&p.x<pl.x+pl.w-2&&p.y+p.h>pl.y&&p.y+p.h<=pl.y+10&&!rectSolid(p.x,pl.y-p.h-.01,p.w,p.h)){ p.y=pl.y-p.h-.01; p.onGround=true; p.onPlat=pl; p.vy=0; }
  if(p.cuerda) nwEnCuerda(p); if(p.carro) nwEnCarro(p);
  const cae=(vy0>0||p.vy>0)&&!p.carro&&!p.cuerda;
  for(const o of NAW.cosas){ const K=NWT[o.t]; if(o.fuera||!(K.pisa||K.toca)||!overlap(p,{x:o.x-4,y:o.y-4,w:o.w+8,h:o.h+4})) continue;
    if(K.pisa&&cae&&p.y+p.h<=o.y+22){ const v=K.pisa(o,p); if(v){ p.y=o.y-p.h-5; p.vy=-v; p.onGround=false; p.onPlat=null; p.corta=false; p.rebT=lt; o.aplT=lt; burst(nwCx(o),o.y,'#ffd98a',9,2.5); sfx('djump'); break; } if(v===0) continue; }
    if(K.toca&&overlap({x:p.x+4,y:p.y+4,w:p.w-8,h:p.h-6},o)) K.toca(o,p); }
  for(let c=nwColX(p.x);c<=nwColX(p.x+p.w);c++) for(let r=nwColX(p.y);r<=nwColX(p.y+p.h);r++) if(at(c,r)==='≈'&&overlap(p,{x:c*T+2,y:r*T+16,w:T-4,h:24})) return killPlayer(p,'agua');
  if(p.x<0){ p.x=0; p.vx=0; } if(p.x>GW*T-p.w){ p.x=GW*T-p.w; p.vx=0; }
  (level.puntos||[]).forEach(([x,y],i)=>{ if(i>p.punto&&p.onGround&&Math.abs(nwCx(p)-nwX(x))<T*.9&&Math.abs(p.y+p.h-nwPiso(y))<6){
    p.punto=i; p.sx=nwX(x)-13; p.sy=nwPiso(y)-34; NAW.sigue={id:level.id,i}; NAW.vidas=3; sfx('star'); burst(nwX(x),nwPiso(y)-40,'#ffd98a',18,3); } });
};

/* ---------- acciones de los programados ---------- */
const nwBloque0=execBlock;
execBlock=function*(p,b){ if(b.type.startsWith('nw_')) return yield* npAct(p,b); yield* nwBloque0(p,b); };   // el motor no conoce los bloques nw_
const nwAct=npAct;
npAct=function*(p,b){
  const K=NWT[p.nw]||{}, dice=t=>{ p.bubble=t; p.bubbleT=100; };
  if(b.type==='n_irx'){
    if(!K.camina) return dice('Yo no camino');
    const meta=nwX(num(evalArg(p,b,'n'),0,GW-1)); let quieto=0, x0=p.x;
    while(Math.abs(nwCx(p)-meta)>1.5&&quieto<12){ const d=meta-nwCx(p); p.facing=Math.sign(d); p.dx+=Math.sign(d)*Math.min(K.camina,Math.abs(d)); yield; quieto=Math.abs(p.x-x0)<.1?quieto+1:0; x0=p.x; }
    return;
  }
  if(b.type==='n_volar'){ if(!K.vuela) return dice('¡No tengo alas!'); return yield* nwIr(p,num(evalArg(p,b,'x'),0,GW-1),num(evalArg(p,b,'y'),0,GH-2),K.vuela); }
  if(b.type.startsWith('nw_')){ const f=K[b.type]; if(!f) return dice('Eso no lo sé hacer'); return yield* f(p,b); }
  yield* nwAct(p,b);
};
function* nwIr(p,x,y,vel){   // va en línea recta y frena al llegar
  const mx=nwX(x)-p.w/2, my=nwPiso(y)-p.h;
  for(;;){ const dx=mx-p.x, dy=my-p.y, d=Math.hypot(dx,dy); if(d<1.5){ p.x=mx; p.y=my; return; }
    const v=Math.min(vel,d,Math.max(.8,d*.12)); p.x+=dx/d*v; p.y+=dy/d*v; if(Math.abs(dx)>2) p.facing=Math.sign(dx); yield; }
}

/* ---------- cámara: mira hacia adelante y sube solo cuando hace falta ---------- */
updateCam=function(force){
  const p=nwYo(); if(!p) return; const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  NAW.mir=force?p.facing*60:(NAW.mir||0)+((p.carro?150:p.facing*70)-(NAW.mir||0))*.03;
  const tx=lim(nwCx(p)-W/2+NAW.mir,0,Math.max(0,GW*T-W)), pie=p.y+p.h; if(force||p.onGround||p.cuerda||p.carro||pie-camY<150||pie-camY>H-70||level.vertical) NAW.camPie=pie;
  const ty=lim(NAW.camPie-H*.66,0,Math.max(0,WH-H));
  camX=force?tx:camX+(tx-camX)*.13; camY=force?ty:camY+(ty-camY)*.09;
};

/* ---------- un cuadro ---------- */
const nwUpd=update;
update=function(){
  if(NAW.modo!=='juego'||NAW.lento>0){ if(NAW.lento>0) NAW.lento--; return; }
  nwUpd();
  const p=nwYo(), av=(level.avisos||[]).find(([a,b])=>nwCx(p)/T>=a&&nwCx(p)/T<b); NAW.aviso=av?(level.vertical?'':av[2]):'';
  if(level.vertical){ const y=nwAltY(p.y+p.h-4), v=level.avisos.find(([a,b])=>y>=a&&y<b); NAW.aviso=v?v[2]:''; }
};
