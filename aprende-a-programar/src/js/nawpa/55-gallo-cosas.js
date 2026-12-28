"use strict";
/* =========================================================
   ÑAWPA · LEYENDA 2: EL GALLO DE LA CATEDRAL · MECÁNICAS
   level.ley===1. Se juega con don Ramón: su capa PLANEA (espacio otra vez en el aire y mantener) y el viento lo sube.
   noria = rueda moscovita · cohete = cañón que te dispara · bombo = te lanza cuando suena · cerradura = se abre con un ritmo
   bandada + vidriera = rellenar filas y columnas (repetir dentro de repetir) · vaca loca, buscapiés, gallina, gallo de pelea
   ========================================================= */
const nwGrados=a=>a*Math.PI/180;
Object.assign(DEFS,{
  nw_girar:{cat:'mo',parts:['girar',{k:'n',type:'num',def:90},'grados']},
  nw_apuntar:{cat:'mo',parts:['apuntar a',{k:'n',type:'num',def:45},'grados']},
  nw_lanzar:{cat:'ac',parts:['¡lanzar!']},
  nw_toque:{cat:'ac',parts:['dar un toque']},
  nw_paloma:{cat:'ac',parts:['poner paloma aquí']},
});
ORDER.push('nw_girar','nw_apuntar','nw_lanzar','nw_toque','nw_paloma');

/* ---------- la capa, y viajar en cohete ---------- */
const nwCorre2=runPrograms;
runPrograms=function(){
  const p=nwYo(); if(!p||level.ley!==1) return nwCorre2();
  const salto=nwNueva(NW_SALTAR), mant=NW_SALTAR.some(nwTecla), aire=!p.onGround; if(p.cohete||p.disp){ p.coy=p.bufT=0; p.impOk=false; }
  nwCorre2();
  if(p.cohete){ const o=p.cohete; p.dx=0; p.marT=0; p.impT=0; p.plan=false; if(salto&&!NWT[o.t].prog) nwDispara(o,p); return; }
  if(p.disp){ const d=p.disp; p.dx=d.vx; p.dy=d.vy||-.01; p.marT=0; if(--d.t<=0||rectSolid(p.x+d.vx,p.y,p.w,p.h)||rectSolid(p.x,p.y+d.vy,p.w,p.h)){ p.disp=null; p.dy=0; p.dx=d.vx*.5; p.vy=d.vy*.55; p.impOk=true; } else if(lt%2===0) parts.push({x:nwCx(p),y:nwCy(p),vx:-d.vx*.2,vy:-d.vy*.2,life:22,color:['#ffcf6b','#ff7a2e','#fff3c4'][lt%3],size:4}); return; }
  if(salto&&aire&&p.jumpT!==lt&&!p.cuerda){ p.plan=true; sfx('glide'); }
  if(!mant||p.onGround||p.cuerda||p.impT>0||p.golpT>0) p.plan=false;
  if(p.plan&&p.vy>.8) p.vy=.8;                                             // la gravedad le suma .6
};
const nwFis2=soloFisica;
soloFisica=function(p,vy0){ nwFis2(p,vy0); if(p.cohete){ const o=p.cohete; p.x=nwCx(o)-p.w/2; p.y=nwCy(o)-p.h/2; p.vx=p.vy=0; p.onGround=false; p.onPlat=null; } };
const nwDuele2=nwDuele; nwDuele=function(p,x){ if(p.disp||p.cohete) return; nwDuele2(p,x); };
const nwVuelve2=nwVuelve; nwVuelve=function(p){ p.cohete=p.disp=null; p.plan=false; nwVuelve2(p); };
function nwDispara(o,p){ const a=nwGrados(o.ang); p.cohete=null; o.cd=26; p.disp={vx:Math.cos(a)*15,vy:-Math.sin(a)*15,t:o.fuerza||24}; p.facing=Math.cos(a)<0?-1:1; p.vx=p.vy=0; sfx('boom'); shakeAmt=8; burst(nwCx(o),nwCy(o),'#ffcf6b',26,6); }

/* ---------- viento ---------- */
NWT.viento={ crea(o){ o.n=o.n||2; o.alto=o.alto||9; o.x=o.cx*T; o.w=o.n*T; o.h=o.alto*T; o.y=nwPiso(o.cy)-o.h; }, 
  tick(o,p){ o.on=!o.id||!!NAW.abre[o.id]; if(!o.on||!overlap(o,p)||p.cohete||p.disp||p.cuerda) return; if(p.plan) p.vy=Math.max(p.vy-1.55,-6.8); else if(!p.onGround) p.vy-=.22; } };
/* ráfaga: sopla de lado, descansa y cambia de lado. Avisa un momento antes */
NWT.rafaga={ crea(o){ o.x=o.cx*T; o.w=o.n*T; o.h=o.alto*T; o.y=nwPiso(o.cy)-o.h; }, tick(o,p){ const k=(lt+(o.f||0))%200; o.dir=Math.floor((lt+(o.f||0))/200)%2?1:-1; o.on=k>90; o.av=k>60&&!o.on; if(o.on&&overlap(o,p)&&!p.cohete&&!p.disp) moveX(p,o.dir*(p.plan?2.6:p.onGround?.9:1.7)); } };
/* toldo de feria: rebota siempre */
NWT.toldo={ w:84,h:24, tick(o){ if(o.g>0) o.g--; }, pisa(o){ o.g=16; return NW_CTL.trampolin; }, abajo:true };

/* ---------- rueda moscovita ---------- v = grados por cuadro (sola); con prog la mueve el programa */
const nwNoria=prog=>({ prog,w:40,h:40, crea(o){ o.r=(o.r||4)*T; o.n=o.n||4; o.a=o.a0=o.a0??0; o.mx=nwX(o.cx); o.my=nwPiso(o.cy)-T; o.cab=[]; for(let k=0;k<o.n;k++) o.cab.push(nwPlat(o,0,0,92)); this.pone(o); },
  pone(o){ o.cab.forEach((c,k)=>{ const a=nwGrados(o.a+k*360/o.n); nwLleva(c,o.mx+Math.cos(a)*o.r-46,o.my-Math.sin(a)*o.r); }); },
  tick(o){ if(prog) nwPrograma(o); else o.a+=o.v||.55; this.pone(o); },
  *nw_girar(o,b){ let g=num(evalArg(o,b,'n'),-720,720); sfx('start'); while(Math.abs(g)>.01){ const d=Math.sign(g)*Math.min(1.15,Math.abs(g)); o.a+=d; g-=d; yield; } o.a=Math.round(o.a*100)/100; } });
NWT.noria=nwNoria(false); NWT.moscovita=nwNoria(true);

/* ---------- cohetes ---------- osc = cuánto se mece la puntería */
NWT.cohete={ w:46,h:46, crea(o){ o.base=o.ang??45; o.ang=o.base; o.cd=0; o.y-=o.sube||0; },
  tick(o,p){ if(o.cd>0) o.cd--; if(o.osc) o.ang=o.base+Math.sin(lt*.035+(o.f||0))*o.osc; },
  toca(o,p){ if(o.cd||p.cohete||p.golpT>0) return; p.cohete=o; p.disp=null; p.plan=false; p.marT=0; sfx('pick'); } };
NWT.cohetero={ prog:true,w:50,h:50, crea(o){ o.ang=o.ang??20; o.cd=0; }, tick(o){ if(o.cd>0) o.cd--; nwPrograma(o); }, toca:NWT.cohete.toca,
  *nw_apuntar(o,b){ const g=num(evalArg(o,b,'n'),0,180); while(Math.abs(g-o.ang)>.5){ o.ang+=Math.sign(g-o.ang)*Math.min(3,Math.abs(g-o.ang)); yield; } o.ang=g; },
  *nw_lanzar(o){ const p=nwYo(); if(p.cohete===o) nwDispara(o,p); else { sfx('laser'); const a=nwGrados(o.ang); for(let k=0;k<14;k++) parts.push({x:nwCx(o),y:nwCy(o),vx:Math.cos(a)*(4+k*.6),vy:-Math.sin(a)*(4+k*.6),life:30,color:k%2?'#ffcf6b':'#ff7a2e',size:3}); } for(let i=0;i<20;i++) yield; } };

/* ---------- la banda ---------- compás en cuadros: level.compas */
const nwSaltan=q=>{ for(const o of nwDe('bombo')) if(q(o)){ o.g=12; const p=nwYo(); if(p.onPlat===o.pl){ nwSalta(p,17.4); p.corta=false; p.rebT=lt; sfx('djump'); burst(nwCx(p),p.y+p.h,'#ffd98a',12,4); } } };
NWT.bombo={ crea(o){ o.x=o.cx*T; o.w=2*T; o.y=nwPiso(o.cy)-T; o.h=44; o.g=0; o.pl=nwPlat(o,o.x,o.y,o.w); }, tick(o){ if(o.g>0) o.g--; } };
/* pasacalle propio, en modo menor: 32 corcheas */
const NW_PASACALLE=[69,72,76,72,74,72,71,69, 68,71,74,71,72,71,69,null, 77,76,74,72,76,74,72,71, 69,71,72,68,69,null,69,null];
NWT.banda={ w:0,h:0, tick(o){ const c=level.compas, k=lt%(c*4); if(lt%c===0){ nwSaltan(b=>b.auto&&b.f*c===k); if(store.sound) tone(lt%(c*2)?98:65,.16,'triangle',.07); }
    if(lt%(c/2)===0&&store.sound){ const n=NW_PASACALLE[Math.floor(lt/(c/2))%32]; if(n) tone(440*Math.pow(2,(n-69)/12),.2,'square',.018); } } };
NWT.musico={ prog:true,w:34,h:44, crea(o){ NAW.toques=[]; o.g=0; }, tick(o){ nwPrograma(o); if(o.g>0) o.g--; },
  *nw_toque(o){ o.g=12; NAW.toques.push(lt); if(NAW.toques.length>40) NAW.toques.shift(); sfx('hit'); nwSaltan(b=>!b.auto); for(let i=0;i<12;i++) yield; } };
const NW_JUNTO=50;   // cuadros: más separados que esto ya son otro grupo
function nwGrupos(){ const g=[]; let a=-999; for(const t of NAW.toques||[]){ if(t-a>NW_JUNTO) g.push(0); g[g.length-1]++; a=t; } if(lt-a<=NW_JUNTO) g.vivo=true; return g; }
NWT.cerradura={ w:0,h:0, tick(o){ if(o.ya) return; const g=nwGrupos(), q=o.patron; o.g=g; if(!g.vivo&&g.length>=q.length&&q.every((n,i)=>g[g.length-q.length+i]===n)){ o.ya=true; NAW.abre[o.id]=true; sfx('win'); burst(nwX(o.cx),nwPiso(o.cy)-20,'#ffd98a',30,5); } } };

/* ---------- la bandada y la vidriera ---------- */
NWT.bandada={ prog:true,w:36,h:26,vuela:7, crea(o){ o.max=o.max||14; }, tick:o=>nwPrograma(o), nw_mover:NWT.albanil.nw_mover,
  *nw_paloma(o){ const x=nwColX(nwCx(o)), y=nwAltY(o.y+o.h-4); if(solidAt(x,GH-2-y)){ o.bubble='Ahí hay pared'; o.bubbleT=80; return; } const l=nwDe('paloma'), ya=l.find(q=>q.cx===x&&q.cy===y); if(ya) ya.k=0; else { if(l.length>=o.max) l[0].k=1e6; nwCosa('paloma',x,y); } sfx('pop'); for(let i=0;i<5;i++) yield; } };
NWT.paloma={ w:38,h:20, crea(o){ o.k=0; o.x=o.cx*T+1; o.y=o.y0=nwPiso(o.cy)-T+4; o.pl=nwPlat(o,o.cx*T,o.y,T); }, tick(o){ if(++o.k>1100){ o.borra=true; plats=plats.filter(q=>q!==o.pl); } } };
NWT.vidriera={ w:0,h:0, crea(o){ o.x=o.cx*T; o.w=o.cols*T; o.h=o.filas*T; o.y=nwPiso(o.cy)-o.h; o.van=0; },
  tick(o){ if(o.ya) return; const l=nwDe('paloma').filter(q=>q.cx>=o.cx&&q.cx<o.cx+o.cols&&q.cy>=o.cy&&q.cy<o.cy+o.filas); o.van=l.length; if(l.length===o.cols*o.filas){ o.ya=true; NAW.abre[o.id]=true; for(const q of l) q.k=1e6; sfx('win'); shakeAmt=6; for(let k=0;k<4;k++) burst(o.x+o.w*(k+.5)/4,o.y+o.h/2,['#e5a93b','#5ec0d8','#e2553f','#8ad06a'][k],16,5); NAW.aviso2='¡La vidriera se encendió! Mira por dónde entra el viento'; NAW.aviso2T=200; } } };

/* ---------- enemigos de la fiesta ---------- */
NWT.gallina={...NWT.diablillo,w:34,h:28}; delete NWT.gallina.draw;
/* gallo de pelea: espolones, no se pisa. Avisa y salta sobre ti */
NWT.gallito={...NWT.cornudo,w:34,h:42, tick(o,p){ o.k=(o.k||0)+1; if(o.emp){ moveX(o,o.emp); o.emp*=.86; if(Math.abs(o.emp)<.3) o.emp=0; } if(o.mareo>0){ o.mareo--; o.s=''; o.k=0; if(!o.mareo) o.golpes=0; nwAnda(o,0); return; }
    if(o.s==='avisa'){ nwAnda(o,0); if(o.k>30){ o.s='salta'; o.k=0; o.vy=-10; o.onGround=false; sfx('jump'); } return; }
    if(o.s==='salta'){ moveX(o,o.dir*4.2); nwAnda(o,0); if(o.onGround&&o.k>6){ o.s=''; o.k=0; } return; }
    nwAnda(o,1.2); if(o.k>55&&nwCerca(o,p,5.5,2)&&o.onGround){ o.s='avisa'; o.k=0; o.dir=Math.sign(nwCx(p)-nwCx(o))||1; sfx('slime'); } }, vuelve(o){ nwRenace(o); o.s=''; o.k=0; } }; delete NWT.gallito.draw;
/* vaca loca: el toro de la fiesta, con fuegos artificiales en los cachos */
NWT.vacaloca={...NWT.toro, tick(o,p){ NWT.toro.tick(o,p); if(o.e==='corre'&&o.k%10===4) nwTira(o,nwCx(o)-o.dir*10,o.y-26,(Math.random()-.5)*4,-6-Math.random()*2,{g:.24,r:8}); } }; delete NWT.vacaloca.draw;
/* buscapiés: corre por el piso, salta y revienta */
NWT.mechero={ w:40,h:40, tick(o,p){ if(Math.abs(nwCx(p)-nwCx(o))>16*T) return; o.k=(o.k||0)+1; if(o.k>=(o.cada||150)){ o.k=0; nwCosa('buscapies',o.cx,o.cy,{dir:o.dir}); sfx('laser'); } } };
NWT.buscapies={ w:22,h:18,abajo:true, crea(o){ o.k=0; }, tick(o){ o.k++; nwAnda(o,4+Math.sin(o.k*.12)*2); if(o.onGround&&o.k%46===0){ o.vy=-8; o.onGround=false; } if(o.k%2) parts.push({x:nwCx(o)-o.dir*10,y:nwCy(o),vx:-o.dir*2,vy:-1-Math.random()*2,life:14,color:o.k%4===1?'#ffcf6b':'#ff7a2e',size:3}); if(o.k>210||o.y>WH+40){ o.borra=true; burst(nwCx(o),nwCy(o),'#ffcf6b',18,5); sfx('pop'); } }, toca(o,p){ nwDuele(p,nwCx(o)); }, vuelve(o){ o.borra=true; } };
NWT.guirnalda={ crea(o){ o.x=o.cx*T; o.w=o.n*T; o.y=nwPiso(o.cy)-T; o.h=T; } };
for(const t of ['noria','moscovita','rafaga','viento','aro']) NW_SIEMPREVE.add(t);
