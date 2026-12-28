"use strict";
/* =========================================================
   ÑAWPA · COSAS (mecánicas, enemigos y ayudantes)
   crea(o) · tick(o,jugador) · toca(o,p) · pisa(o,p): devuelve la fuerza del rebote (0 = no se puede pisar)
   golpe(o,p): martillo · fuego(o,f): le llega algo devuelto · vuelve(o): el jugador volvió al último punto
   El dibujo de cada una está en 54-dibujo.js.
   ========================================================= */
const nwMata=(o,p,c)=>{ o.fuera=true; burst(nwCx(o),nwCy(o),c||'#e2553f',16,4); fxHumo(nwCx(o),nwCy(o)); sfx('pop'); };
const nwRenace=o=>{ if(!o.fijo){ o.fuera=false; o.x=o.x0; o.y=o.y0; o.vx=o.vy=0; o.mareo=0; o.golpes=0; o.dir=o.dir0||-1; } };
function nwAnda(o,v){   // camina con gravedad y da la vuelta en paredes y bordes
  o.vy=Math.min(o.vy+.6,14); moveY(o,o.vy); if(!v) return false;
  const choca=moveX(o,o.dir*v), c=nwColX(o.dir>0?o.x+o.w+2:o.x-2), r=nwColX(o.y+o.h+4);
  if(choca||(o.onGround&&!solidAt(c,r))){ if(o.sinVuelta) return choca?'choca':'borde'; o.dir*=-1; } return false;
}
const nwCerca=(o,p,dx,dy)=>Math.abs(nwCx(o)-nwCx(p))<dx*T&&Math.abs(o.y+o.h-p.y-p.h)<dy*T;

/* ---------- escenario ---------- */
NWT.tabla={ crea(o){ o.n=o.n||3; o.x=o.cx*T; o.y=nwPiso(o.cy)-T; o.w=o.n*T; o.h=12; nwPlat(o,o.x,o.y,o.w,12); } };
NWT.deco={ w:40,h:40 };                                                    // faroles, sacos, macetas (solo dibujo)
NWT.puerta={ crea(o){ o.q={c:o.cx,r0:GH-2-o.cy,r1:GH-2-(o.cy+(o.n||4)-1),abierta:false}; o.sube=0; NAW.puertas.push(o.q); },
  tick(o){ const a=!!NAW.abre[o.id]; if(a&&!o.q.abierta){ o.q.abierta=true; sfx('door'); }
    else if(!a&&o.q.abierta&&!players.some(p=>overlap(p,{x:o.cx*T-4,y:o.q.r1*T,w:T+8,h:(o.n||4)*T}))) o.q.abierta=false;
    o.sube+=((o.q.abierta?1:0)-o.sube)*.15; } };
NWT.boton={ w:36,h:10, tick(o){ const z={x:o.x,y:o.y-10,w:o.w,h:22}, on=NAW.cosas.some(q=>q.t==='peon'&&overlap(z,q)); if(on&&!o.on) sfx('click'); o.on=on; NAW.abre[o.id]=on; } };
/* polea: tu peso baja un plato y sube el otro */
const NW_AMP=74;
NWT.polea={ crea(o){ o.d=0; o.v=0; o.lejos=o.lejos||5; const y=nwPiso(o.cy)-T; o.yb=y; o.a=nwPlat(o,o.cx*T,y,3*T); o.b=nwPlat(o,(o.cx+o.lejos)*T,y,3*T); },
  tick(o){ const k=(nwEncima(o.a)?1:0)-(nwEncima(o.b)?1:0); o.v+=k?k*.0016:-o.d*.0009; o.v*=.93; o.d=Math.max(-1,Math.min(1,o.d+o.v)); if(Math.abs(o.d)===1) o.v=0;
    nwLleva(o.a,o.a.x,o.yb+o.d*NW_AMP); nwLleva(o.b,o.b.x,o.yb-o.d*NW_AMP); } };
/* plataformas de antorcha: las rojas y las azules se turnan */
const nwRitmo=()=>level.ritmo||115, nwFase=()=>Math.floor(lt/nwRitmo())%2, nwAvisa=()=>lt%nwRitmo()>nwRitmo()-32;
NWT.ritmo={ crea(o){ o.n=o.n||3; o.x=o.cx*T; o.y=nwPiso(o.cy)-T; o.w=o.n*T; o.h=14; o.pl=nwPlat(o,o.x,o.y,o.w); }, tick(o){ o.on=nwFase()===(o.f||0); o.pl.y=o.on?o.y:-9999; } };
/* teja suelta: aguanta un momento y se cae */
NWT.teja={ crea(o){ o.n=o.n||2; o.x=o.cx*T; o.y=nwPiso(o.cy)-T; o.w=o.n*T; o.h=14; o.pl=nwPlat(o,o.x,o.y,o.w); o.k=0; },
  tick(o){ if(!o.k&&nwEncima(o.pl)){ o.k=1; sfx('hit'); } if(o.k){ o.k++; if(o.k>24&&o.k<180){ o.vy+=.5; nwLleva(o.pl,o.x,o.pl.y+o.vy); } if(o.k>=200){ o.k=0; o.vy=0; o.pl.y=o.y; } } }, vuelve(o){ o.k=0; o.vy=0; o.pl.y=o.y; } };
/* campana: rebota siempre, se mece y con el martillo suena y marea a los que están cerca */
NWT.campana={ w:58,h:44, crea(o){ o.amp=o.amp||0; }, tick(o){ o.x=o.x0+Math.sin(lt*.028+(o.f||0))*o.amp*T; if(o.son>0) o.son--; },
  pisa(o){ o.son=40; sfx('coin'); return NW_CTL.trampolin; },
  golpe(o){ o.son=60; sfx('boom'); fxOnda(nwCx(o),nwCy(o),190); for(const e of NAW.cosas) if(NWT[e.t].marea&&Math.hypot(nwCx(e)-nwCx(o),nwCy(e)-nwCy(o))<190) e.mareo=200; } };
/* cuerda de obra: se agarra sola al tocarla; ← → la impulsan y espacio suelta */
NWT.cuerda={ w:20,h:20, crea(o){ o.l=(o.l||5)*T; o.px=nwX(o.cx); o.py=nwPiso(o.cy)-20; o.a=o.a0=o.ang||.55; o.va=0; },
  tick(o,p){ const mia=p.cuerda===o; o.va-=Math.sin(o.a)*.0021; if(mia) o.va+=p.ax*Math.cos(o.a)*.0011; else if(Math.abs(o.a)<.5) o.va+=Math.sign(o.va||1)*.0002; o.va*=.999; o.a=Math.max(-1.15,Math.min(1.15,o.a+o.va)); if(Math.abs(o.a)>=1.15) o.va=0;
    o.x=o.px+Math.sin(o.a)*o.l-10; o.y=o.py+Math.cos(o.a)*o.l-10; },
  toca(o,p){ if(p.cuerda||p.carro||p.onGround||lt-(p.sueltaT||-99)<22||p.golpT>0) return; p.cuerda=o; o.va+=p.vx*.0022; p.marT=0; sfx('pick'); },
  vuelve(o){ o.a=o.a0; o.va=0; } };
function nwEnCuerda(p){ const o=p.cuerda; p.x=nwCx(o)-p.w/2; p.y=nwCy(o)-8; p.vx=p.vy=0; p.onGround=false; p.onPlat=null; if(p.ax) p.facing=p.ax; }
function nwSueltaCuerda(p){ const o=p.cuerda, v=o.va*o.l; p.cuerda=null; p.sueltaT=lt; p.vx=Math.max(-7.5,Math.min(7.5,Math.cos(o.a)*v*1.25)); p.vy=-9.5-Math.max(0,Math.sin(Math.abs(o.a))*Math.abs(v)*.5); p.onGround=false; p.jumpT=lt; p.bufT=0; p.corta=false; sfx('jump'); }

/* carreta: corre sola por los rieles; con espacio salta la carreta entera */
NWT.riel={ crea(o){ o.xa=o.cx*T; o.xb=o.x2*T; o.ya=nwPiso(o.cy); o.yb=nwPiso(o.y2??o.cy); } };
const nwRiel=x=>{ let m=null; for(const r of nwDe('riel')) if(x>=r.xa&&x<=r.xb){ const y=r.ya+(r.yb-r.ya)*(x-r.xa)/(r.xb-r.xa); if(m==null||y<m) m=y; } return m; };
NWT.carro={ w:58,h:34, crea(o){ o.pl=nwPlat(o,o.x+4,o.y+8,o.w-8); o.v=0; },
  tick(o,p){
    if(p.carro!==o){ if(!o.fue&&p.onPlat===o.pl){ p.carro=o; o.fue=true; sfx('start'); } else if(o.fue){ o.vy+=.6; o.x+=o.v; o.y+=o.vy; const y=nwRiel(nwCx(o)); if(y!=null&&o.y+o.h>y&&o.y+o.h<y+30){ o.y=y-o.h; o.vy=0; } } o.pl.x=o.x+4; o.pl.y=o.y+8; return; }
    o.v=Math.min(6.2,o.v+.09); o.x+=o.v; const y=nwRiel(nwCx(o)), pie=o.y+o.h;
    if(o.suelo&&y!=null) o.y=y-o.h; else { o.vy=Math.min(o.vy+.55,13); o.y+=o.vy; if(y!=null&&o.vy>=0&&o.y+o.h>=y&&pie<=y+16){ o.y=y-o.h; o.vy=0; o.suelo=true; sfx('land'); burst(nwCx(o),y,'#ffcf6b',6,3); } else o.suelo=false; }
    if(y==null) o.suelo=false;
    if(o.suelo&&p.bufT){ o.vy=-10.8; o.y+=o.vy; o.suelo=false; p.bufT=0; sfx('jump'); }
    o.pl.x=-999; if(o.x>o.fin*T){ p.carro=null; p.vx=5.5; nwSalta(p,9); sfx('jump'); }
    else if(o.y>WH+20){ p.carro=null; nwVuelve(p); } },
  vuelve(o){ if(!o.fue) return; o.fue=false; o.x=o.x0; o.y=o.y0; o.v=o.vy=0; o.suelo=false; o.pl.x=o.x+4; o.pl.y=o.y+8; } };
function nwEnCarro(p){ const o=p.carro; p.x=nwCx(o)-p.w/2; p.y=o.y+12-p.h; p.vx=o.v; p.vy=0; p.onGround=o.suelo; p.onPlat=null; p.facing=1; }
NWT.viga={ w:34,h:30, toca(o,p){ nwDuele(p,p.x+60); } };                    // estorbo en los rieles: hay que saltarlo

/* ---------- enemigos ---------- */
/* diablillo: el único que se pisa */
NWT.diablillo={ w:32,h:26,marea:true, crea(o){ o.dir0=o.dir; }, tick(o){ if(o.mareo>0){ o.mareo--; nwAnda(o,0); } else nwAnda(o,o.v||1.3); },
  pisa(o){ o.mareo=170; return NW_CTL.rebote; }, toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); }, golpe(o,p){ nwMata(o,p); }, vuelve:nwRenace };
/* cornudo: casco con púas. No se pisa. El primer martillazo lo marea y el segundo lo saca */
NWT.cornudo={ w:36,h:32,marea:true, crea(o){ o.dir0=o.dir; o.golpes=0; },
  tick(o,p){ if(o.emp){ moveX(o,o.emp); o.emp*=.86; if(Math.abs(o.emp)<.3) o.emp=0; } if(o.mareo>0){ o.mareo--; if(!o.mareo) o.golpes=0; nwAnda(o,0); return; }
    if(nwCerca(o,p,5,.8)&&lt%30===0) o.dir=Math.sign(nwCx(p)-nwCx(o))||o.dir; nwAnda(o,nwCerca(o,p,5,.8)?2:1.1); },
  pisa(o,p){ if(o.mareo>0) return NW_CTL.rebote; return 0; }, toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); },
  golpe(o,p){ o.golpes++; if(o.golpes>1) return nwMata(o,p,'#7c2320'); o.mareo=130; o.emp=p.facing*8; sfx('hit'); burst(nwCx(o),nwCy(o),'#ffd98a',10,3); }, vuelve:nwRenace };
/* lanzador: tira piedras en arco; el martillo se las devuelve */
NWT.lanzador={ w:32,h:30,marea:true, crea(o){ o.k=o.f||0; o.dir0=o.dir; }, tick(o,p){ nwAnda(o,0); if(o.mareo>0){ o.mareo--; return; } o.dir=Math.sign(nwCx(p)-nwCx(o))||1;
    if(!nwCerca(o,p,11,6)){ o.k=Math.min(o.k,60); return; } if(++o.k>=125){ o.k=0; const dx=nwCx(p)-nwCx(o), n=52; nwTira(o,nwCx(o),o.y-6,Math.max(-6,Math.min(6,dx/n)),(p.y-o.y)/n-.16*n/2,{g:.16,k:'piedra',r:10}); sfx('drop'); } },
  pisa(o){ o.mareo=200; return NW_CTL.rebote; }, toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); }, golpe(o,p){ nwMata(o,p); }, fuego(o){ nwMata(o); }, vuelve:nwRenace };
/* murciélago: vuela en ondas. No se pisa; el martillo sí lo alcanza */
NWT.murcielago={ w:34,h:22,marea:true, crea(o){ o.r=(o.r||3)*T; }, tick(o){ if(o.mareo>0){ o.mareo--; return; } const a=lt*.02*(o.v||1)+(o.f||0), x=o.x0+Math.sin(a)*o.r; o.dir=x>o.x?1:-1; o.x=x; o.y=o.y0+Math.sin(a*2.3)*T*.9; },
  toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); }, golpe(o,p){ nwMata(o,p,'#4a3a63'); }, vuelve:nwRenace };
/* toro: te ve, avisa y embiste. No se pisa ni se golpea; hay que hacerlo chocar */
NWT.toro={ w:78,h:48, crea(o){ o.e='pasta'; o.k=0; o.sinVuelta=true; o.dir0=o.dir; },
  tick(o,p){ o.k++;
    if(o.e==='pasta'){ if(nwAnda(o,.8)) o.dir*=-1; if(nwCerca(o,p,9,1.6)&&o.k>50){ o.e='avisa'; o.k=0; o.dir=Math.sign(nwCx(p)-nwCx(o))||1; sfx('slime'); } }
    else if(o.e==='avisa'){ nwAnda(o,0); if(o.k%12===0) fxPolvo(o); if(o.k>46){ o.e='corre'; o.k=0; sfx('dash'); } }
    else if(o.e==='corre'){ const q=nwAnda(o,8.2); if(o.k%5===0) fxPolvo(o);
      if(q==='choca'){ const c=nwColX(o.dir>0?o.x+o.w+4:o.x-4), r=nwColX(o.y+o.h-8); if(at(c,r)==='▓') nwDerrumba(c,r); shakeAmt=10; sfx('boom'); o.e='mareo'; o.k=0; } else if(q||o.k>80){ o.e='pasta'; o.k=0; o.dir*=-1; } }
    else { nwAnda(o,0); if(o.k>130){ o.e='pasta'; o.k=0; o.dir*=-1; } } },
  toca(o,p){ if(o.e!=='mareo') nwDuele(p,nwCx(o)); }, golpe(o,p){ if(o.e!=='mareo') return false; sfx('hit'); }, vuelve(o){ nwRenace(o); o.e='pasta'; o.k=0; } };
function nwDerrumba(c,r){ const q=[[c,r]]; while(q.length){ const [x,y]=q.pop(); if(at(x,y)!=='▓') continue; grid[y][x]='.'; burst(x*T+20,y*T+20,'#b8a78c',8,5); q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]); } }
/* boca de piedras o barriles que ruedan. No se pisan ni se rompen */
NWT.rodador={ w:40,h:40, crea(o){ o.k=o.f||0; }, tick(o,p){ if(Math.abs(nwCx(p)-nwCx(o))>17*T) return; if(++o.k>=(o.cada||150)){ o.k=0; nwCosa('rueda',o.cx,o.cy,{dir:o.dir,v:o.v||3.4,barril:o.barril,xf:o.xf}); } } };
NWT.rueda={ w:34,h:34, crea(o){ o.sinVuelta=true; o.g=0; }, tick(o){ const q=nwAnda(o,o.v); o.g+=o.dir*o.v/17; if(q==='choca'||o.y>WH+40||(o.xf!=null&&(nwCx(o)/T-o.xf)*o.dir>0)){ o.borra=true; burst(nwCx(o),nwCy(o),o.barril?'#a9743f':'#a99c88',14,4); sfx('hit'); } }, toca(o,p){ nwDuele(p,nwCx(o)); }, golpe(o,p){ p.vx=-p.facing*4; sfx('hit'); }, vuelve(o){ o.borra=true; } };

/* ---------- los que se programan ---------- */
const nwPrograma=o=>{ if(o.bubbleT>0) o.bubbleT--; if(o.cdO>0) o.cdO--; };
function nwCaminaProg(o){ nwPrograma(o); const x=o.x; if(o.dx) moveX(o,Math.max(-4,Math.min(4,o.dx))); o.vx=o.x-x; o.moving=Math.abs(o.vx)>.1; if(o.moving) o.walkT++; o.vy=Math.min(o.vy+.6,14); moveY(o,o.vy); if(o.y>WH+60){ o.x=o.x0; o.y=o.y0; o.vy=0; } }
NWT.burro={ prog:true,w:80,h:40,camina:2.4, crea(o){ o.pl=nwPlat(o,o.x,o.y,o.w); }, tick(o){ nwCaminaProg(o); nwLleva(o.pl,o.x,o.y); } };
NWT.grua={ prog:true,w:92,h:34,vuela:2.7, crea(o){ o.pl=nwPlat(o,o.x,o.y,o.w); }, tick(o){ nwPrograma(o); nwLleva(o.pl,o.x,o.y); } };
NWT.peon={ prog:true,w:30,h:26,camina:2.2, tick(o){ nwCaminaProg(o); } };
/* albañil: pone piedras que duran unos segundos. Solo donde haya aire */
NWT.albanil={ prog:true,w:44,h:32,vuela:5, crea(o){ o.max=o.max||4; }, tick(o){ nwPrograma(o); },
  *nw_piedra(o,b){ const x=Math.round(num(evalArg(o,b,'x'),0,GW-1)), y=Math.round(num(evalArg(o,b,'y'),0,GH-2)); yield* nwIr(o,x,y+1,5);
    if(solidAt(x,GH-2-y)||solidAt(x+1,GH-2-y)){ o.bubble='Ahí ya hay pared'; o.bubbleT=90; return; }
    const mias=nwDe('losa'); if(mias.length>=o.max) mias[0].k=1e6; nwCosa('losa',x,y); sfx('hit'); for(let i=0;i<18;i++) yield; } };
NWT.losa={ crea(o){ o.x=o.cx*T; o.y=nwPiso(o.cy)-T; o.w=2*T; o.h=26; o.k=0; o.pl=nwPlat(o,o.x,o.y,o.w); }, tick(o){ if(++o.k>(o.dura||720)){ o.borra=true; plats=plats.filter(q=>q!==o.pl); burst(nwCx(o),nwCy(o),'#b8a78c',10,3); } } };
/* gárgola: mientras sopla, su chorro te lleva hacia arriba */
NWT.gargola={ prog:true,w:46,h:40, crea(o){ o.alto=(o.alto||7)*T; o.sopla=0; }, tick(o,p){ nwPrograma(o); if(o.sopla>0){ o.sopla--; const z={x:o.x-8,y:o.y-o.alto,w:o.w+16,h:o.alto+o.h}; if(overlap(z,p)&&!p.cuerda){ p.vy=Math.max(p.vy-1.35,-7); p.onGround=false; p.onPlat=null; p.corta=false; } } },
  *nw_soplar(o,b){ const n=Math.round(num(evalArg(o,b,'n'),0,4)*60); sfx('glide'); for(let i=0;i<n;i++){ o.sopla=2; yield; } } };
/* algo te persigue */
NWT.caza={ tick(o,p){ if(!NAW.caza&&nwCx(p)/T>=o.cx) NAW.caza={x:nwCx(p)-10*T,x0:(o.cx-10)*T,v:o.v||2.8,fin:o.fin}; const z=NAW.caza; if(!z) return; const lejos=nwCx(p)-z.x;
    z.x+=lejos>12*T?z.v*1.7:z.v; if(p.x+8<z.x) nwVuelve(p); if(nwCx(p)/T>z.fin){ NAW.caza=null; o.borra=true; } } };
