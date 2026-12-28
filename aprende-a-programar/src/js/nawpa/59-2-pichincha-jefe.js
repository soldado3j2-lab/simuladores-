"use strict";
/* =========================================================
   ÑAWPA · LA BATERÍA REALISTA (jefe de Pichincha): un cañón enorme con su gente
   Parte 1: sus granadas se devuelven con el sable. Parte 2: se cubre con cestones; tres filas que se turnan lo dejan sin defensa.
   Las filas tardan 5,5 s en recargar: con una o dos no alcanza, la presión baja antes.
   ========================================================= */
Object.assign(DEFS,{
  nw_granada:{cat:'ac',parts:['lanzar 3 granadas']}, nw_rasa:{cat:'ac',parts:['bala rodando por el piso']},
  nw_metralla:{cat:'ac',parts:['disparar metralla']}, nw_lluvia:{cat:'ac',parts:['lluvia de granadas']},
});
ORDER.push('nw_granada','nw_rasa','nw_metralla','nw_lluvia');
Object.assign(NW_GASTO,{granada:15,rasa:15,metralla:25,lluvia:35});
const nwMira=o=>{ o.facing=Math.sign(nwCx(nwYo())-nwCx(o))||-1; };
function* nwRecarga(o,n){ if(o.cuento){ yield* nwPausa(26); return; } o.pose='cansado'; o.bubble='¡Recarguen, rápido!'; o.bubbleT=60; yield* nwClavado(o,n); o.pose=''; }
function* nwApunta(o,n){ nwMira(o); o.pose='avisa'; o.avT=n; sfx('click'); yield* nwPausa(n); o.pose='fuego'; o.disT=lt; sfx('boom'); shakeAmt=7; }
const nwBoca=o=>[nwCx(o)+o.facing*62,o.y+12];
const NWC={
  *granada(o){ yield* nwPaga(o,'granada'); for(let k=0;k<3;k++){ yield* nwApunta(o,k?26:42); const p=nwYo(), [x,y]=nwBoca(o), n=62; nwTira(o,x,y-14,Math.max(-9,Math.min(9,(nwCx(p)-x)/n)),(nwCy(p)-y)/n-.2*n/2,{g:.2,r:13,k:'granada'}); yield* nwPausa(20); } o.pose=''; yield* nwPausa(24); },
  *rasa(o){ yield* nwPaga(o,'rasa'); for(let k=0;k<2;k++){ yield* nwApunta(o,40); nwTira(o,nwBoca(o)[0],nwPiso(1)-15,o.facing*6.4,0,{r:14,k:'canon',dev:false}); yield* nwPausa(30); } o.pose=''; yield* nwRecarga(o,85); },
  *metralla(o){ yield* nwPaga(o,'metralla'); yield* nwApunta(o,58); const [x,y]=nwBoca(o); for(const v of [-1.5,-.7,.05,.5]) nwBala(o,x,y+8,o.facing*7.4,v,{r:8,dev:false}); o.pose=''; yield* nwRecarga(o,95); },
  *lluvia(o){ yield* nwPaga(o,'lluvia'); yield* nwApunta(o,48); const c=nwCx(nwYo()); for(const d of [0,-150,150,-300,300]){ const x=c+d; if(x>T&&x<(GW-1)*T) nwGranada(x,1); yield* nwPausa(9); } o.pose=''; yield* nwPausa(60); yield* nwRecarga(o,80); },
};
const NW_CFASES=[null,{t:'1 de 2 · El gran cañón',d:'¡Preparen las granadas!',av:'Devuelve las granadas con <b>X</b>. La bala que rueda se salta'},
  {t:'2 de 2 · Los cestones',d:'¡Cúbranse! Nadie pasa de aquí',av:'Se cubrieron. Que tus <b>tres filas se turnen</b> hasta llenar la presión; ahí, ¡sablazo!'}];
const nwCguion={
  1:function*(o){ let k=0; for(;;){ yield* NWC.granada(o); yield* nwIr(o,k%2?19:16,1,2.4); yield* NWC.rasa(o); k++; } },
  2:function*(o){ let k=0; for(;;){ yield* [NWC.rasa,NWC.lluvia,NWC.metralla][k%3](o); yield* nwIr(o,k%2?19:17,1,2.2); yield* nwPausa(30); k++; } },
  3:function*(o){ o.pose='cansado'; o.bubble='¡No podemos asomarnos!'; o.bubbleT=80; yield* nwClavado(o,260); o.pose=''; o.presion=0; o.escudo=true; o.gen=nwCguion[2](o); },
};
function nwCanonFase(o,f){ o.fase=f; o.vida=f>1?3:6; o.pose=''; o.clav=0; o.inv=60; o.pausaT=95; o.escudo=f===2; o.presion=0; o.agach=0; o.titulo=NW_CFASES[f].t; o.bubble=NW_CFASES[f].d; o.bubbleT=110; o.gen=nwCguion[f](o); NAW.fuegos=[]; for(const a of nwDe('marca')) a.borra=true; NAW.sigue={id:level.id,i:0,fase:f}; NAW.vidas=3; NAW.aviso2=NW_CFASES[f].av; NAW.aviso2T=420; sfx(f>1?'boss_down':'start'); }
NWT.canon={ prog:true,w:104,h:60,camina:2.4,abajo:true,
  crea(o){ o.vida=o.max=o.vidas||6; o.ener=100; o.ocio=0; o.inv=0; o.pose=''; o.facing=-1; o.presion=0; o.gana=50; o.baja=.3; o.agach=0; NAW.jefe=o; o.titulo='El simulacro'; if(o.cuento){ o.i=9; o.fase=0; } },
  nw_granada:o=>NWC.granada(o), nw_rasa:o=>NWC.rasa(o), nw_metralla:o=>NWC.metralla(o), nw_lluvia:o=>NWC.lluvia(o),
  rompe(o){ o.escudo=false; o.gen=nwCguion[3](o); shakeAmt=10; sfx('boss_hit'); NAW.fuegos=NAW.fuegos.filter(f=>f.mio); },
  tick(o,p){ nwPrograma(o); if(o.inv>0) o.inv--; if(o.avT>0) o.avT--; if(o.dx&&!o.clav) moveX(o,Math.max(-3,Math.min(3,o.dx)));
    if(o.adios){ if(o.cuento){ NAW.amanece=1; if(o.adios===20){ o.bubble='Bandera blanca: ¡nos rendimos!'; o.bubbleT=130; } if(o.adios===150){ p.bubble='Nadie más saldrá herido.'; p.bubbleT=130; } } if(++o.adios===(o.cuento?320:110)) winLevel(); return; }
    if(o.cuento){ if(!o.fase){ const s=NAW.sigue; nwCanonFase(o,s&&s.id===level.id&&s.fase||1); } if(o.escudo) nwPresion(o); if(o.pausaT>0){ o.pausaT--; return; } o.gen.next(); return; }
    if(o.duerme>0){ o.duerme--; if(o.golpeado||!o.duerme){ o.duerme=0; o.off=0; o.restart=true; o.ocio=0; o.pose=''; o.clav=0; } return; }
    o.ener=Math.min(100,o.ener+.24); if(o.ener>=100&&!o.clav&&!o.pose) o.ocio++; if(o.ocio>360){ o.duerme=130; o.off=1e9; o.pose='cansado'; o.clav=130; o.golpeado=false; o.bubble='Sin órdenes… nos dormimos'; o.bubbleT=110; } },
  pisa:()=>0,
  toca(o,p){ if(o.clav||o.adios||o.inv>0) return; nwDuele(p,nwCx(o)); },
  golpe(o){ if(o.adios) return false; if(!o.clav){ o.bubble=o.escudo?'¡Los cestones aguantan!':'¡Ni un rasguño!'; o.bubbleT=60; return false; } o.golpeado=true; nwCanonHiere(o); },
  fuego(o,f){ if(f.k==='bala') return; if(o.escudo){ sfx('shield'); o.bubble='¡Los cestones aguantan!'; o.bubbleT=50; return; } nwCanonHiere(o); },
  vuelve(o){ if(o.adios) return; if(o.cuento){ if(o.fase) nwCanonFase(o,o.fase); } else { o.vida=o.max; o.ener=100; o.pose=''; o.clav=o.duerme=o.ocio=0; o.off=0; o.x=o.x0; threads=threads.filter(t=>t.p!==o); o.restart=true; } },
};
function nwCanonHiere(o){ if(o.inv>0||o.adios) return; o.vida--; o.inv=70; o.golT=lt; NAW.lento=8; shakeAmt=12; sfx('boss_hit'); burst(nwCx(o),nwCy(o),'#ffd98a',26,6);
  if(o.cuento&&o.vida===3&&o.fase===1) return nwCanonFase(o,2); if(o.vida<=0){ o.vida=0; o.adios=1; o.clav=0; o.escudo=false; o.pose=''; o.off=1e9; NAW.fuegos=[]; for(const a of nwDe('marca')) a.borra=true; sfx('boss_down'); } }
