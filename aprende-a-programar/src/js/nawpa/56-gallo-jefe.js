"use strict";
/* =========================================================
   ÑAWPA · EL GALLO DE LA CATEDRAL (jefe)
   picar → el pico queda clavado y se lo golpea · plumas → se devuelven con el bastón · canto → aros que se cruzan con el impulso · aletazo → viento que bota de la cúpula
   Historia: parte 1, picotazos. Parte 2, no se clava más: hay que aturdirlo con la campana, 3 toques seguidos, y la campana necesita descansar.
   ========================================================= */
Object.assign(DEFS,{
  nw_pluma:{cat:'ac',parts:['lanzar una pluma']}, nw_picar:{cat:'ac',parts:['bajar a picar']},
  nw_canto:{cat:'ac',parts:['cantar ¡kikirikí!']}, nw_aletazo:{cat:'ac',parts:['dar un aletazo']},
});
ORDER.push('nw_pluma','nw_picar','nw_canto','nw_aletazo');
Object.assign(NW_GASTO,{pluma:8,picar:25,canto:30,aletazo:25});
const nwBajaPiso=function*(o){ let v=1; const y=nwPiso(1)-o.h; while(o.y<y){ v+=.9; o.y=Math.min(y,o.y+v); yield; } };
const nwArena=o=>Math.max(3.2*T,Math.min(18.8*T-o.w,o.x));
const NWG={
  *pluma(o){ yield* nwPaga(o,'pluma'); const p=nwYo(); o.facing=Math.sign(nwCx(p)-nwCx(o))||1; o.pose='lanza'; o.avT=16; yield* nwPausa(16); const x=nwCx(o)+o.facing*30, y=o.y+34, a=Math.atan2(nwCy(p)-y,nwCx(p)-x); nwTira(o,x,y,Math.cos(a)*5.2,Math.sin(a)*5.2,{r:12,k:'pluma'}); sfx('pop'); yield* nwPausa(5); o.pose=''; },
  *picar(o){ yield* nwPaga(o,'picar'); const p=nwYo(); for(let i=0;i<62;i++){ o.x+=Math.max(-5.5,Math.min(5.5,(nwCx(p)-o.w/2-o.x)*.13)); o.y+=(nwPiso(6)-o.h-o.y)*.1; o.facing=Math.sign(nwCx(p)-nwCx(o))||1; yield; }
    o.x=nwArena(o); o.pose='avisa'; o.avT=46; sfx('slime'); yield* nwPausa(46); o.pose='pica'; yield* nwBajaPiso(o); shakeAmt=11; sfx('boom'); for(const d of [-1,1]) for(const v of [2,3.6]) nwTira(o,nwCx(o)+d*26,nwPiso(1)-20,d*v,-6.5,{g:.24,k:'piedra',r:9});
    if(o.cuento&&o.fase===2){ yield* nwPausa(26); o.pose=''; return; } o.pose='clavado'; yield* nwClavado(o,95); yield* nwSube(o); },
  *canto(o){ yield* nwPaga(o,'canto'); const lado=nwCx(nwYo())<GW*T/2?1:-1; yield* nwIr(o,lado>0?16:5,1,6.5); o.facing=-lado; o.pose='avisa'; o.avT=44; sfx('power'); yield* nwPausa(44); o.pose='canta'; for(let k=0;k<3;k++){ nwCosa('aro',0,0,{px:nwCx(o)-lado*30,py:o.y+20}); sfx('star'); if(store.sound) tone(620+k*120,.3,'sawtooth',.03,900+k*160); yield* nwPausa(68); } yield* nwCansado(o,70); },
  *aletazo(o){ yield* nwPaga(o,'aletazo'); const lado=nwCx(nwYo())<GW*T/2?1:-1; yield* nwIr(o,lado>0?16:5,2,6.5); o.facing=-lado; o.pose='avisa'; o.avT=40; sfx('slime'); yield* nwPausa(40); o.pose='aletea'; sfx('glide');
    for(let k=0;k<110;k++){ const p=nwYo(); moveX(p,-lado*(p.onGround?2.5:2.1)); if(k%5===0) parts.push({x:nwCx(o)-lado*40,y:o.y+Math.random()*90,vx:-lado*11,vy:0,life:46,color:'#f3dba0',size:3}); if(k%36===20) nwTira(o,nwCx(o)-lado*40,nwPiso(1)-22,-lado*6,0,{r:11,k:'pluma'}); yield; } yield* nwCansado(o,60); },
};
/* al soltarse vuelve a volar: si se quedara en el piso, golpearía a quien está al lado */
function* nwSube(o){ o.pose=''; if(o.cuento) return; o.inv=Math.max(o.inv,45); const y=nwPiso(5)-o.h; while(o.y-y>2){ o.y+=(y-o.y)*.12; yield; } }
function* nwCansado(o,n){ if(o.cuento&&o.fase===2){ o.pose=''; return; } o.pose='cansado'; yield* nwBajaPiso(o); yield* nwClavado(o,n); yield* nwSube(o); }
/* aro de sonido */
NWT.aro={ w:0,h:0, crea(o){ o.r=20; }, tick(o,p){ o.r+=4.6; const d=Math.hypot(nwCx(p)-o.px,nwCy(p)-o.py); if(Math.abs(d-o.r)<13) nwDuele(p,o.px); if(o.r>760) o.borra=true; }, vuelve(o){ o.borra=true; },
  draw(o){ ctx.globalAlpha=Math.max(0,1-o.r/760); for(const [w,c] of [[13,'#3B2618'],[8,'#e5a93b'],[3,'#fff3c4']]){ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(o.px,o.py,o.r,0,7); ctx.stroke(); } ctx.globalAlpha=1; } };

const NW_GFASES=[null,{t:'1 de 2 · Pico de hierro',d:'¿Quién se burla de mí? ¡KIKIRIKÍ!',av:'Cuando baja a picar se queda clavado: <b>¡bastonazo!</b> Las plumas se devuelven con <b>X</b>'},
  {t:'2 de 2 · El canto',d:'¡Ahora verás quién canta más fuerte!',av:'Ya no se clava. <b>3 toques seguidos</b> de campana lo aturden. Los aros se cruzan con <b>C</b>'}];
const nwGguion={
  1:function*(o){ let k=0; for(;;){ yield* nwIr(o,k%2?6:15,5,4.4); for(let i=0;i<3;i++){ yield* NWG.pluma(o); yield* nwPausa(16); } yield* NWG.picar(o); yield* nwPausa(20); k++; } },
  2:function*(o){ let k=0; for(;;){ yield* [NWG.canto,NWG.picar,NWG.aletazo][k%3](o); yield* nwIr(o,k%2?7:14,5,4.6); yield* NWG.pluma(o); yield* nwPausa(24); k++; } },
  3:function*(o){ o.pose='golpe'; o.bubble='¡Ay, mis oídos!'; o.bubbleT=70; o.x=nwArena(o); yield* nwBajaPiso(o); shakeAmt=12; sfx('boom'); o.pose='clavado'; yield* nwClavado(o,190); o.pose=''; o.gen=nwGguion[2](o); },
};
function nwGalloFase(o,f){ o.fase=f; o.vida=f>1?3:6; o.pose=''; o.clav=0; o.inv=60; o.pausaT=95; o.titulo=NW_GFASES[f].t; o.bubble=NW_GFASES[f].d; o.bubbleT=110; o.gen=nwGguion[f](o); NAW.fuegos=[]; for(const a of nwDe('aro')) a.borra=true; NAW.sigue={id:level.id,i:0,fase:f}; NAW.vidas=3; NAW.aviso2=NW_GFASES[f].av; NAW.aviso2T=420; sfx(f>1?'boss_down':'start'); }
NWT.gallo={ prog:true,w:72,h:86,vuela:4.6,abajo:true,
  crea(o){ o.vida=o.max=o.vidas||6; o.ener=100; o.ocio=0; o.inv=0; o.pose=''; o.facing=-1; NAW.jefe=o; o.titulo='La revancha'; if(o.cuento){ o.i=9; o.fase=0; } },
  nw_pluma:o=>NWG.pluma(o), nw_picar:o=>NWG.picar(o), nw_canto:o=>NWG.canto(o), nw_aletazo:o=>NWG.aletazo(o),
  tick(o,p){
    nwPrograma(o); if(o.inv>0) o.inv--; if(o.avT>0) o.avT--; if(o.dx) moveX(o,Math.max(-4,Math.min(4,o.dx)));
    if(o.adios){ if(o.adios===1&&o.cuento){ NAW.amanece=1; o.pose='avisa'; o.bubble='¿Te volverás a burlar de los demás?'; o.bubbleT=130; } if(o.adios===120&&o.cuento){ p.bubble='¡Nunca más, gallito! Perdón.'; p.bubbleT=150; } if(o.adios>(o.cuento?230:20)){ o.pose=''; o.y-=3; } else { o.y=Math.min(nwPiso(1)-o.h,o.y+6); } if(++o.adios===(o.cuento?330:110)) winLevel(); return; }
    if(o.cuento){ if(!o.fase){ const s=NAW.sigue; nwGalloFase(o,s&&s.id===level.id&&s.fase||1); } if(o.pausaT>0){ o.pausaT--; o.y+=(nwPiso(5)-o.h-o.y)*.05; return; } if(NAW.gong){ NAW.gong=false; if(o.fase===2&&!o.clav){ o.avT=0; o.gen=nwGguion[3](o); } } o.gen.next(); return; }
    if(o.duerme>0){ o.duerme--; o.y=Math.min(nwPiso(1)-o.h,o.y+5); if(o.golpeado||!o.duerme){ o.duerme=0; o.off=0; o.restart=true; o.ocio=0; o.pose=''; o.clav=0; } return; }
    o.ener=Math.min(100,o.ener+.24); if(o.ener>=100&&!o.clav&&!o.pose) o.ocio++; if(o.ocio>360){ o.duerme=130; o.off=1e9; o.pose='cansado'; o.clav=130; o.golpeado=false; o.bubble='Zzz… no me diste nada que hacer'; o.bubbleT=110; } },
  pisa:()=>0,
  // mientras canta no lastima al tocarlo: cruzar los aros con el impulso te lleva hasta él
  toca(o,p){ if(o.clav||o.adios||o.inv>0||o.pose==='golpe'||o.pose==='canta') return; nwDuele(p,nwCx(o)); },
  golpe(o){ if(o.adios) return false; if(!o.clav){ o.bubble=o.cuento&&o.fase===2?'¡Soy de hierro! Ni lo sentí':'¡Ja! Espera a que me clave'; o.bubbleT=60; return false; } o.golpeado=true; nwGalloHiere(o); },
  fuego(o,f){ if(o.cuento&&o.fase===2&&!o.clav){ sfx('shield'); return; } nwGalloHiere(o); },
  vuelve(o){ if(o.adios) return; if(o.cuento){ if(o.fase) nwGalloFase(o,o.fase); } else { o.vida=o.max; o.ener=100; o.pose=''; o.clav=o.duerme=o.ocio=0; o.off=0; o.x=o.x0; o.y=o.y0; threads=threads.filter(t=>t.p!==o); o.restart=true; } },
};
function nwGalloHiere(o){ if(o.inv>0||o.adios) return; o.vida--; o.inv=75; o.golT=lt; NAW.lento=8; shakeAmt=12; sfx('boss_hit'); burst(nwCx(o),nwCy(o),'#ffd98a',26,6);
  if(o.cuento&&o.vida===3&&o.fase===1) return nwGalloFase(o,2); if(o.vida<=0){ o.vida=0; o.adios=1; o.clav=0; o.off=1e9; NAW.fuegos=[]; for(const a of nwDe('aro')) a.borra=true; sfx('boss_down'); } }
/* la campana mayor: 3 toques seguidos aturden. Después está caliente y debe descansar 5 segundos sin que la toquen */
NWT.campanon={ prog:true,w:64,h:56, crea(o){ o.va=0; o.ult=-999; o.calor=0; o.g=0; NAW.gong=false; }, tick(o){ nwPrograma(o); if(o.g>0) o.g--; if(o.calor>0) o.calor--; if(lt-o.ult>60&&o.va) o.va=0; },
  *nw_toque(o){ o.g=30; sfx('coin'); if(store.sound) tone(196,.6,'triangle',.06); if(o.calor>0){ o.calor=300; o.va=0; o.bubble='¡Está caliente! Déjala descansar 5 segundos'; o.bubbleT=80; } else { o.va++; if(o.va>=3){ o.va=0; o.calor=300; NAW.gong=true; fxOnda(nwCx(o),nwCy(o),320); sfx('boom'); } } o.ult=lt; for(let i=0;i<12;i++) yield; } };
