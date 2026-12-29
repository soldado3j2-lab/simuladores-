"use strict";
/* =========================================================
   ÑAWPA · HISTORIA 1: LA BATALLA DE PICHINCHA (24 de mayo de 1822) · MECÁNICAS
   level.ley===2. Se juega con Abdón Calderón, el abanderado: se agarra de la roca y SALTA DE PARED EN PARED.
     # = roca seca (se agarra) · ▓ = roca mojada (resbala) · ▒ = roca rajada (sable o barril de pólvora)
   Lo que se aprende: MENSAJES. Uno manda la orden y otro la cumple («enviar mensaje», «al recibir»).
   Nadie muere en pantalla: a quien se vence suelta el fusil y se va corriendo.
   ========================================================= */
Object.assign(DEFS,{
  nw_disparar:{cat:'ac',parts:['¡disparar juntos!']},
  nw_ruido:{cat:'ac',parts:['hacer ruido']},
  nw_abrir:{cat:'ac',parts:['abrir el portón']},
  nw_tramo:{cat:'mo',parts:['avanzar',{k:'n',type:'num',def:7},'casillas']},
  nw_callaron:{cat:'se',bool:true,parts:['¿los cañones callaron?']},
});
ORDER.push('nw_disparar','nw_ruido','nw_abrir','nw_tramo','nw_callaron');
MSGS_ROBO.length=0; MSGS_ROBO.push(...['subir','abrir','avanzar','fuego','turno A','turno B','turno C'].map(m=>[m,m]));

/* ---------- los mensajes les llegan a todos los que se programan ---------- */
const nwBloque3=execBlock;
execBlock=function*(p,b){
  if(b.type!=='msg_send') return yield* nwBloque3(p,b);
  for(const o of npcs) (o.msgs||(o.msgs=new Set())).add(b.args.m);
  p.envT=lt; p.bubble='♪ '+b.args.m; p.bubbleT=45; sfx('coin'); if(p.nw) fxOnda(nwCx(p),nwCy(p),90);
};
const nwCond3=cond;
cond=function(p,c){ if(c&&c.type==='nw_callaron'){ const B=nwDe('bateria')[0]; return !!B&&B.k<30; } return nwCond3(p,c); };

/* ---------- salto de pared ---------- */
const nwRoca=(p,s)=>{ const c=nwColX(s>0?p.x+p.w+3:p.x-3); return [p.y+6,p.y+p.h-6].some(y=>at(c,nwColX(y))==='#'); };
const nwCorre3=runPrograms;
runPrograms=function(){
  const p=nwYo(); if(!p||level.ley!==2) return nwCorre3();
  const lado=p.onGround||p.cuerda?0:nwRoca(p,1)?1:nwRoca(p,-1)?-1:0; if(lado){ p.parL=lado; p.parT=lt; }
  const salta=nwNueva(NW_SALTAR)&&!p.onGround&&!p.cuerda&&!(p.coy>0)&&lt-(p.parT??-99)<7;
  nwCorre3();
  if(salta&&p.jumpT!==lt){ nwSalta(p,12); p.corta=true; p.parB=9; p.parD=-p.parL; p.impOk=true; p.parT=-99; sfx('djump'); burst(p.parL>0?p.x+p.w:p.x,p.y+p.h-6,'#b8a78c',8,2.5); }
  if(p.parB>0){ if(p.impT>0||p.onGround||p.golpT>0) p.parB=0; else { p.parB--; p.dx=p.parD*6; p.facing=p.parD; } }
  p.pared=lado&&p.ax===lado&&p.vy>0&&!(p.impT>0)?lado:0; if(p.pared){ if(p.vy>1.2) p.vy=1.2; if(lt%6===0) parts.push({x:lado>0?p.x+p.w:p.x,y:p.y+p.h-4,vx:-lado,vy:-1,life:14,color:'#b8a78c',size:2.4}); }
};
const nwVuelve3=nwVuelve; nwVuelve=function(p){ p.parB=0; p.pared=0; nwVuelve3(p); };

/* ---------- los que se van corriendo ---------- */
function nwHuye(o){ o.fuera=true; nwCosa('huida',o.cx,o.cy,{ropa:o.t,px:o.x,py:o.y,dir:Math.sign(nwCx(o)-nwCx(nwYo()))||1}); fxHumo(nwCx(o),nwCy(o)); sfx('pop'); }
NWT.huida={ w:30,h:44, crea(o){ o.x=o.px; o.y=o.py; o.vy=-6; o.k=0; }, tick(o){ o.k++; o.vy+=.6; o.y+=o.vy; const c=nwColX(nwCx(o)), r=nwColX(o.y+o.h); if(o.vy>0&&solidAt(c,r)&&!solidAt(c,r-1)){ o.y=r*T-o.h; o.vy=0; } o.x+=o.dir*4.6; if(o.k>80||o.y>WH+60) o.borra=true; }, vuelve(o){ o.borra=true; } };

/* ---------- realistas ---------- */
const nwEmpuja=o=>{ if(o.emp){ moveX(o,o.emp); o.emp*=.86; if(Math.abs(o.emp)<.3) o.emp=0; } };
const nwDosGolpes=(o,p)=>{ o.golpes++; if(o.golpes>1) return nwHuye(o); o.mareo=130; o.emp=p.facing*8; sfx('hit'); burst(nwCx(o),nwCy(o),'#ffd98a',10,3); };
/* soldado: bayoneta en alto, no se pisa. Dos sablazos */
NWT.soldado={ w:30,h:44,marea:true, crea(o){ o.dir0=o.dir; o.golpes=0; },
  tick(o,p){ nwEmpuja(o); if(o.mareo>0){ o.mareo--; if(!o.mareo) o.golpes=0; nwAnda(o,0); return; } const ce=nwCerca(o,p,5.5,1.2); if(ce&&lt%30===0) o.dir=Math.sign(nwCx(p)-nwCx(o))||o.dir; nwAnda(o,ce?2.2:1.1); },
  pisa:o=>o.mareo>0?NW_CTL.rebote:0, toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); }, golpe:nwDosGolpes, fuego:nwHuye, vuelve:nwRenace };
/* fusilero: apunta (se ve la línea), dispara recto y recarga. La bala se devuelve con el sable */
const nwBala=(o,x,y,vx,vy=0,e)=>nwTira(o,x,y,vx,vy,{r:7,k:'bala',...e});
NWT.fusilero={ w:30,h:44,marea:true, crea(o){ o.dir0=o.dir; o.k=o.f||0; }, tick(o,p){ nwAnda(o,0); if(o.mareo>0){ o.mareo--; o.k=0; return; } if(!nwCerca(o,p,12,2.4)){ o.k=Math.min(o.k,50); return; }
    o.k++; if(o.k<70) o.dir=Math.sign(nwCx(p)-nwCx(o))||1; if(o.k===70) sfx('click'); if(o.k>=112){ o.k=0; nwBala(o,nwCx(o)+o.dir*30,o.y+17,o.dir*8); sfx('laser'); for(let k=0;k<6;k++) parts.push({x:nwCx(o)+o.dir*34,y:o.y+17,vx:o.dir*(1+k*.5),vy:-.4-Math.random(),life:30,color:'#e8e2d6',size:5}); } },
  pisa(o){ o.mareo=170; return NW_CTL.rebote; }, toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); }, golpe:o=>nwHuye(o), fuego:nwHuye, vuelve(o){ nwRenace(o); o.k=0; } };
/* mortero: marca dónde va a caer */
NWT.mortero={ w:0,h:0, tick(o,p){ const x=nwCx(p)/T; if(x<o.cx||x>o.x2){ o.k=0; return; } if(++o.k0>=(o.cada||130)){ o.k0=0; nwGranada(Math.max(o.cx,Math.min(o.x2,x+p.vx*.45))*T,o.cy); } }, crea(o){ o.k0=0; } };
function nwGranada(x,cy){ nwCosa('marca',0,cy,{mx:x}); }
NWT.marca={ w:0,h:0, crea(o){ o.k=0; o.y=nwPiso(o.cy); }, tick(o){ if(++o.k===28){ nwTira(o,o.mx,o.y-11.5*T,0,8,{r:13,k:'granada'}); o.f=NAW.fuegos[NAW.fuegos.length-1]; sfx('drop'); } if(o.k>28&&(!NAW.fuegos.includes(o.f)||o.f.mio)) { o.borra=true; if(!o.f.mio){ shakeAmt=5; sfx('boom'); burst(o.f.x,o.f.y,'#ffcf6b',14,5); } } }, vuelve(o){ o.borra=true; } };
/* barril de pólvora: el sable enciende la mecha; revienta la roca rajada */
NWT.barril={ w:34,h:38,abajo:true, tick(o,p){ if(!o.mecha) return; if(lt%3===0) parts.push({x:nwCx(o),y:o.y-6,vx:(Math.random()-.5)*2,vy:-2,life:16,color:'#ffcf6b',size:3}); if(--o.mecha>0) return; o.fuera=true; shakeAmt=13; sfx('boom'); burst(nwCx(o),nwCy(o),'#ff9a3c',34,7); fxOnda(nwCx(o),nwCy(o),150);
    const c=nwColX(nwCx(o)), r=nwColX(nwCy(o)); for(let y=r-4;y<=r+3;y++) for(let x=c-4;x<=c+4;x++) if(at(x,y)==='▒'){ grid[y][x]='.'; burst(x*T+20,y*T+20,'#a08663',6,4); }
    for(const e of NAW.cosas) if(!e.fuera&&['soldado','fusilero','centinela'].includes(e.t)&&Math.hypot(nwCx(e)-nwCx(o),nwCy(e)-nwCy(o))<150) nwHuye(e); if(Math.hypot(nwCx(p)-nwCx(o),nwCy(p)-nwCy(o))<95) nwDuele(p,nwCx(o)); },
  golpe(o){ if(o.mecha) return false; o.mecha=60; sfx('power'); }, vuelve(o){ o.fuera=false; o.mecha=0; } };

/* ---------- sigilo ---------- */
NWT.pajonal={ crea(o){ o.n=o.n||3; o.x=o.cx*T; o.w=o.n*T; o.h=52; o.y=nwPiso(o.cy)-o.h; } };
const nwOculto=p=>p.onGround&&Math.abs(p.vx)<.7&&!(p.marT>0)&&nwDe('pajonal').some(o=>nwCx(p)>o.x+4&&nwCx(p)<o.x+o.w-4&&Math.abs(p.y+p.h-o.y-o.h)<8);
function nwVeA(o,p,n){ const dx=nwCx(p)-nwCx(o); if(dx*o.dir<0||Math.abs(dx)>n*T||Math.abs(p.y+p.h-o.y-o.h)>1.4*T||nwOculto(p)||p.inv>0) return false; const r=nwColX(o.y+12); for(let c=nwColX(Math.min(nwCx(p),nwCx(o)));c<=nwColX(Math.max(nwCx(p),nwCx(o)));c++) if(solidAt(c,r)) return false; return true; }
/* centinela: ronda con farol. Si no te ha visto, un solo sablazo */
NWT.centinela={ w:30,h:44,marea:true,luz:()=>90, crea(o){ o.r=(o.r||3)*T; o.dir0=o.dir; o.golpes=0; o.vio=o.alerta=o.pau=0; o.ve=6; },
  tick(o,p){ nwEmpuja(o); if(o.mareo>0){ o.mareo--; nwAnda(o,0); return; }
    if(o.alerta>0){ o.alerta--; if(lt%20===0) o.dir=Math.sign(nwCx(p)-nwCx(o))||o.dir; nwAnda(o,2.5); return; }
    if(nwVeA(o,p,o.ve)){ nwAnda(o,0); if(++o.vio>26){ o.vio=0; o.alerta=230; o.bubble=''; sfx('boss_hit'); nwBala(o,nwCx(o)+o.dir*28,o.y+17,o.dir*7.5); } return; }
    if(o.vio>0) o.vio-=.5; if(o.pau>0){ o.pau--; nwAnda(o,0); if(!o.pau) o.dir*=-1; return; } nwAnda(o,1); if((o.x-o.x0)*o.dir>o.r) o.pau=55; },
  pisa:o=>o.mareo>0?NW_CTL.rebote:0, toca(o,p){ if(!(o.mareo>0)) nwDuele(p,nwCx(o)); }, golpe(o,p){ if(!(o.alerta>0)) return nwHuye(o); nwDosGolpes(o,p); }, fuego:nwHuye, vuelve(o){ nwRenace(o); o.vio=o.alerta=o.pau=0; } };
/* retén: guardias que cuidan el portón. Son demasiados: solo un ruido los mueve */
NWT.reten={ w:64,h:44,luz:()=>120, crea(o){ o.vio=o.cd=0; o.dir=-1; o.esp=0; },
  tick(o,p){ nwAnda(o,0); if(o.cd>0) o.cd--; const q=NAW.ruido; if(q){ NAW.ruido=null; if(Math.abs(q.x-o.x0)<20*T){ o.va=q.x; o.esp=230; } }
    if(o.va!=null){ const d=o.va-nwCx(o); o.dir=Math.sign(d)||o.dir; if(Math.abs(d)>4){ o.anda=true; moveX(o,Math.sign(d)*2.3); } else { o.anda=false; if(--o.esp<=0){ if(o.vuelto) { o.va=null; o.vuelto=false; } else { o.va=o.x0+o.w/2; o.vuelto=true; o.esp=1; } } } return; }
    o.mira=(lt%230)<130; o.dir=o.mira?-1:1; if(o.mira&&nwVeA(o,p,10)){ if(++o.vio>24&&!o.cd){ o.vio=0; o.cd=100; for(const y of [10,20,30]) nwBala(o,o.x-10,o.y+y,-8-y*.03); sfx('laser'); shakeAmt=5; } } else if(o.vio>0) o.vio-=.5; },
  toca(o,p){ if(!nwOculto(p)) nwDuele(p,nwCx(o)); }, golpe(o,p){ p.bubble='¡Son demasiados!'; p.bubbleT=70; return false; }, vuelve(o){ o.x=o.x0; o.va=null; o.vio=0; o.vuelto=false; } };

/* ---------- los que se programan ---------- */
const nwQuieto=o=>{ nwPrograma(o); if(o.toqueT>0) o.toqueT--; };
NWT.corneta={ prog:true,w:30,h:44, tick:nwQuieto };
NWT.vigia={ prog:true,w:30,h:44, tick:nwQuieto };
NWT.montacarga={ prog:true,w:92,h:34,vuela:3, crea:NWT.grua.crea, tick:NWT.grua.tick };
NWT.companera={ prog:true,w:30,h:44,camina:2.6, tick:nwCaminaProg, *nw_ruido(o){ NAW.ruido={x:nwCx(o)}; o.ruT=lt; sfx('hit'); fxOnda(nwCx(o),nwCy(o),260); o.bubble='¡Clang, clang!'; o.bubbleT=60; yield* nwPausa(30); } };
NWT.zapador={ prog:true,w:30,h:44, tick(o){ nwQuieto(o); if(o.ab>0){ o.ab--; NAW.abre[o.id]=true; } else NAW.abre[o.id]=false; },
  *nw_abrir(o){ if(nwDe('reten').some(r=>Math.abs(nwCx(r)-nwCx(o))<9*T)){ o.bubble='¡Todavía hay guardias en el portón!'; o.bubbleT=110; yield* nwPausa(60); return; } o.ab=360; o.bubble='¡Pasa, rápido!'; o.bubbleT=80; yield* nwPausa(20); } };
/* fila de soldados: disparan juntos y tardan en recargar */
NWT.fila={ prog:true,w:92,h:44, crea(o){ o.lista=0; o.rec=o.rec||180; o.ap=0; }, tick(o){ nwPrograma(o); o.recarga=Math.max(0,(o.lista-lt)/o.rec); },
  *nw_disparar(o){ while(lt<o.lista){ o.bubble='Recargando…'; o.bubbleT=8; yield; } o.ap=1; yield* nwPausa(14); o.ap=0; o.lista=lt+o.rec; o.disT=lt; sfx('boom'); shakeAmt=Math.max(shakeAmt,4);
    for(const k of [-26,2,30]){ nwBala(o,nwCx(o)+k+26,o.y+17,14,0,{mio:true}); for(let q=0;q<4;q++) parts.push({x:nwCx(o)+k+28,y:o.y+17,vx:1.5+q,vy:-.4-Math.random(),life:44,color:'#ece6da',size:6}); } nwDescarga(o); yield* nwPausa(6); } };
/* presión: si todos disparan a la vez, los de enfrente ya están agachados y no sirve */
function nwDescarga(){ const j=NAW.jefe, l=nwDe('linea').find(q=>!q.ya)||(j&&j.escudo?j:null); if(!l) return; if(l.agach>0){ l.bubble='¡Ya estábamos agachados!'; l.bubbleT=70; return; } l.presion+=l.gana; l.agach=46; if(l.presion>=100){ l.presion=100; NWT[l.t].rompe(l); } }
const nwPresion=o=>{ if(o.agach>0) o.agach--; if(o.bubbleT>0) o.bubbleT--; o.presion=Math.max(0,o.presion-o.baja); };
NWT.linea={ w:110,h:44, crea(o){ o.presion=0; o.gana=38; o.baja=.2; o.agach=0; o.bubbleT=0; o.k=0; },
  tick(o,p){ if(o.ya) return; nwPresion(o); const d=o.x-nwCx(p); if(d<12*T&&d>0&&++o.k>150&&!o.agach){ o.k=0; nwBala(o,o.x-90,o.y+17,-7); sfx('laser'); } },
  rompe(o){ o.ya=true; NAW.abre[o.id]=true; shakeAmt=10; sfx('win'); for(const k of [-36,0,36]) nwCosa('huida',o.cx,o.cy,{ropa:'soldado',px:nwCx(o)+k-15,py:o.y,dir:1}); NAW.aviso2='¡Se retiran! El paso está libre'; NAW.aviso2T=200; o.fuera=true; } };
/* la batería barre el camino; bajo techo no pega. Ciclo: silencio, aviso, lluvia */
const NW_BAT={calla:158,aviso:112,fin:215};
NWT.refugio={ crea(o){ o.x=o.cx*T-T; o.w=3*T; o.h=92; o.y=nwPiso(o.cy)-o.h; } };
const nwCubierto=(x)=>nwDe('refugio').some(r=>x>r.x-4&&x<r.x+r.w+4);
NWT.bateria={ w:0,h:0, crea(o){ o.k=60; o.m=[]; for(let x=o.cx;x<=o.x2;x+=1.7) if(!nwCubierto(x*T+20)) o.m.push(x*T+20); o.cae=new Set(); },
  tick(o,p){ if(++o.k>=NW_BAT.fin){ o.k=0; o.cae.clear(); } o.y=nwPiso(o.cy); if(o.k<NW_BAT.calla) return; const u=o.k-NW_BAT.calla;
    o.m.forEach((x,i)=>{ if(u>=(i*17)%46&&!o.cae.has(i)){ o.cae.add(i); burst(x,o.y-10,'#ff9a3c',12,5); burst(x,o.y-6,'#8a6a45',10,4); if(Math.abs(nwCx(p)-x)<16*T){ shakeAmt=Math.max(shakeAmt,5); if(i%2) sfx('boom'); } if(Math.abs(nwCx(p)-x)<38&&Math.abs(p.y+p.h-o.y)<2*T) nwDuele(p,x); } });
    for(const q of nwDe('mula')) if(!q.llego&&!nwCubierto(nwCx(q))&&nwCx(q)>o.cx*T&&nwCx(q)<o.x2*T+T) NWT.mula.susto(q); } };
/* mula del Albión: lleva la munición */
NWT.mula={ prog:true,w:76,h:42, tick(o){ nwCaminaProg(o); if(!o.llego&&nwCx(o)>=nwX(o.meta)-6){ o.llego=true; NAW.abre[o.id]=true; sfx('win'); o.bubble='¡Llegó la munición!'; o.bubbleT=160; burst(nwCx(o),o.y,'#ffd98a',30,5); } },
  susto(o){ threads=threads.filter(t=>t.p!==o); o.x=o.x0; o.y=o.y0; o.bubble='¡Uf! La mula se asustó y regresó'; o.bubbleT=130; fxHumo(nwCx(o),nwCy(o)); },
  *nw_tramo(o,b){ if(o.llego) return; const m=nwCx(o)+num(evalArg(o,b,'n'),-20,20)*T; let q=0, x0=o.x; while(Math.abs(nwCx(o)-m)>1&&q<12){ const d=m-nwCx(o); o.facing=Math.sign(d); o.dx+=Math.sign(d)*Math.min(2.6,Math.abs(d)); yield; q=Math.abs(o.x-x0)<.1?q+1:0; x0=o.x; } } };
NWT.clima={ w:0,h:0 };
for(const t of ['clima','mortero','bateria','marca','linea','fila','reten']) NW_SIEMPREVE.add(t);
