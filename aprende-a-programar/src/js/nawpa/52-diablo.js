"use strict";
/* =========================================================
   ÑAWPA · EL DIABLO DEL PACTO
   Los mismos cuatro ataques sirven para la historia (los ordena nwHistoria) y para la revancha (los ordena el alumno con bloques).
   Cada ataque AVISA antes y deja una forma de responder:
     bola de fuego → se devuelve con el martillo · muro de fuego (52-habilidades.js) → se cruza con el impulso · embestir y pisotón → queda clavado y se lo golpea · llamar → cornudos
   En la revancha tiene energía (100): cada ataque gasta. Si no hace nada por 6 s, se duerme y baja.
   ========================================================= */
const NW_GASTO={fuego:20,embestir:35,pisoton:30,llamar:40};
function* nwPaga(o,q){ if(o.historia||o.cuento) return; while(o.ener<NW_GASTO[q]){ o.bubble='Me falta energía…'; o.bubbleT=20; yield; } o.ener-=NW_GASTO[q]; o.ocio=0; }
function* nwPausa(n){ while(n-->0) yield; }
function* nwClavado(o,n){ o.clav=n; o.golpeado=false; while(o.clav>0&&!o.golpeado){ o.clav--; yield; } o.clav=0; }
const NWA={   // ataques
  *fuego(o){ yield* nwPaga(o,'fuego'); o.pose='fuego'; o.avT=34; sfx('power'); for(let i=0;i<34;i++){ o.facing=Math.sign(nwCx(nwYo())-nwCx(o))||1; yield; }
    const p=nwYo(), x=nwCx(o)+o.facing*34, y=o.y+38, a=Math.atan2(nwCy(p)-y,nwCx(p)-x); nwTira(o,x,y,Math.cos(a)*4.4,Math.sin(a)*4.4,{r:14}); sfx('laser'); yield* nwPausa(14); o.pose=''; },
  *embestir(o){ yield* nwPaga(o,'embestir'); const p=nwYo(), lado=nwCx(p)<GW*T/2?1:-1; const xl=lado>0?GW-3:2; yield* nwIr(o,xl,6,7); yield* nwIr(o,xl,1,7); o.facing=-lado; o.pose='avisa'; o.avT=46; sfx('slime'); yield* nwPausa(46); o.pose='corre'; sfx('dash');
    while(!moveX(o,-lado*9)){ if(lt%4===0) fxPolvo(o); yield; } shakeAmt=12; sfx('boom'); o.pose='clavado'; yield* nwClavado(o,115); o.pose=''; },
  *pisoton(o){ yield* nwPaga(o,'pisoton'); const p=nwYo(); for(let i=0;i<70;i++){ const mx=nwCx(p)-o.w/2, my=nwPiso(6)-o.h; o.x+=Math.max(-5,Math.min(5,(mx-o.x)*.12)); o.y+=(my-o.y)*.1; yield; }
    o.x=Math.max(T,Math.min((GW-1)*T-o.w,o.x)); o.pose='avisa'; o.avT=30; sfx('slime'); yield* nwPausa(30); let v=2; const piso=nwPiso(1)-o.h; while(o.y<piso){ v+=1.1; o.y=Math.min(piso,o.y+v); yield; }
    shakeAmt=12; sfx('boom'); for(const d of [-1,1]) nwTira(o,nwCx(o)+d*40,nwPiso(1)-15,d*4.6,0,{r:15,k:'onda',dev:false}); o.pose='clavado'; yield* nwClavado(o,80); o.pose=''; },
  *llamar(o){ yield* nwPaga(o,'llamar'); o.pose='fuego'; o.avT=40; sfx('power'); yield* nwPausa(40); o.pose=''; if(nwDe('cornudo').length>=2){ o.bubble='Ya tengo dos cornudos'; o.bubbleT=60; return; }
    const x=nwCx(nwYo())<GW*T/2?GW-4:3, e=nwCosa('cornudo',x,1,{dir:x>GW/2?-1:1,fijo:true}); fxHumo(nwCx(e),nwCy(e)); burst(nwCx(e),nwCy(e),'#e2553f',14,3); },
};
NWT.diablo={ prog:true,w:76,h:92,vuela:4,
  crea(o){ o.vida=o.max=o.vidas||6; o.ener=100; o.ocio=0; o.inv=0; o.pose=''; o.facing=-1; NAW.jefe=o; if(o.historia){ o.i=9; o.fase=0; } },
  nw_fuego:o=>NWA.fuego(o), nw_embestir:o=>NWA.embestir(o), nw_pisoton:o=>NWA.pisoton(o), nw_llamar:o=>NWA.llamar(o),
  tick(o,p){
    nwPrograma(o); if(o.inv>0) o.inv--; if(o.avT>0) o.avT--; if(o.dx) moveX(o,Math.max(-4,Math.min(4,o.dx)));
    if(o.adios){ o.y-=2.2; if(lt%4===0) fxHumo(nwCx(o),nwCy(o)); if(++o.adios===80) winLevel(); return; }
    if(o.historia){ nwHistoria(o,p); return; }
    if(o.duerme>0){ o.duerme--; o.y=Math.min(nwPiso(1)-o.h,o.y+5); if(o.golpeado||!o.duerme){ o.duerme=0; o.off=0; o.restart=true; o.ocio=0; o.pose=''; o.clav=0; } return; }
    o.ener=Math.min(100,o.ener+.24); if(o.ener>=100&&!o.clav&&!o.pose) o.ocio++; if(o.ocio>360){ o.duerme=130; o.off=1e9; o.pose='clavado'; o.clav=130; o.golpeado=false; o.bubble='Zzz… no me diste nada que hacer'; o.bubbleT=110; } },
  pisa:()=>0,
  toca(o,p){ if(o.clav||o.adios||o.inv>0&&o.inv<900) return; if(o.pose==='corre'&&p.y+p.h<o.y+36) return; nwDuele(p,nwCx(o)); },
  golpe(o,p){ if(o.clav&&o.fase===3){ o.golpeado=true; o.clav=0; if(NAW.vidas<3){ NAW.vidas++; sfx('star'); } return; }   // en la parte 3 no pierde vida, pero te devuelve un corazón
    if(!o.clav||o.historia&&o.fase!==2){ if(!o.adios){ o.bubble=o.fase===1?'¡Tu martillo no me alcanza!':'¡Ja! Espera a que me clave'; o.bubbleT=60; } return false; } o.golpeado=true; nwHiere(o); },
  fuego(o){ if(o.historia&&o.fase!==1){ sfx('shield'); return; } nwHiere(o); },
  vuelve(o){ if(o.historia){ if(o.fase) nwFaseEmpieza(o,o.fase); } else { o.vida=o.max; o.ener=100; o.pose=''; o.clav=o.duerme=o.ocio=0; o.off=0; o.x=o.x0; o.y=o.y0; threads=threads.filter(t=>t.p!==o); o.restart=true; for(const e of nwDe('cornudo')) e.borra=true; } },
};
function nwHiere(o){
  if(o.inv>0||o.adios) return; o.vida--; o.inv=75; o.golT=lt; NAW.lento=8; shakeAmt=12; sfx('boss_hit'); burst(nwCx(o),nwCy(o),'#ffd98a',26,6);
  if(o.historia){ if(o.vida===3) nwFaseEmpieza(o,2); else if(o.vida===0) nwFaseEmpieza(o,3); }
  else if(o.vida<=0){ o.vida=0; o.adios=1; o.off=1e9; sfx('boss_down'); }
}
/* ---------- la pelea de la historia: 3 partes ---------- */
const NW_FALTAN=24;   // piedras de la parte 3 (una cada 0,87 s)
const NW_FASES=[null,
  {t:'1 de 3 · El cerro',d:'¡Tu alma es mía!',av:'Devuélvele el fuego con el martillo (X). ¡Tres veces!'},
  {t:'2 de 3 · La furia',d:'¡Basta de juegos!',av:'Cuando se quede clavado, ¡dale! El muro de fuego se cruza con <b>C</b>'},
  {t:'3 de 3 · La última piedra',d:'¡Terminen la obra, mis diablillos!',av:'Aguanta. Tu diablillo debe esconder la última piedra antes de que acaben.'}];
function nwFaseEmpieza(o,f){
  o.fase=f; o.vida=[6,6,3,0][f]; o.pose=''; o.clav=0; o.inv=f===3?1e9:60; o.pausaT=95; o.bubble=NW_FASES[f].d; o.bubbleT=110; o.gen=nwGuion[f](o); NAW.fuegos=[]; NAW.sigue={id:level.id,i:0,fase:f}; NAW.faseT=lt; NAW.vidas=3; sfx(f>1?'boss_down':'start');
  for(const e of nwDe('cornudo')) e.borra=true;
  const l=nwDe('ladron')[0], q=nwDe('ultima')[0]; if(q){ q.quien=null; q.oculta=false; q.x=q.x0; q.y=q.y0; }
  if(l){ l.x=l.x0; l.y=l.y0; l.lleva=null; threads=threads.filter(t=>t.p!==l); l.off=f===3?0:1e9; l.restart=f===3; }
  NAW.faltan=NW_FALTAN;
}
const nwGuion={
  1:function*(o){ let k=0; for(;;){ yield* nwIr(o,k%2?4:GW-5,k%3===1?3:5,4.2); yield* nwPausa(18); yield* NWA.fuego(o); yield* nwPausa(k>3?26:46); k++; } },
  2:function*(o){ let k=0; for(;;){ yield* (k%2?NWA.embestir(o):NWA.pisoton(o)); yield* nwIr(o,GW/2-.5,5,4.2); if(k%3===2) yield* NWA.llamar(o); if(k%3===1) yield* NWA.barrido(o); yield* nwPausa(24); k++; } },
  3:function*(o){ let k=0; for(;;){ yield* nwIr(o,[10,4,16,8,13][k%5],6,4.6); yield* NWA.fuego(o); if(k%3===2) yield* NWA.pisoton(o); if(k%3===0) yield* NWA.barrido(o); yield* nwPausa(16); k++; } },
};
function nwHistoria(o,p){
  if(!o.fase){ const s=NAW.sigue; nwFaseEmpieza(o,s&&s.id===level.id&&s.fase||1); }
  if(o.pausaT>0){ o.pausaT--; if(o.fase>1){ o.x+=(GW*T/2-o.w/2-o.x)*.05; o.y+=(nwPiso(5)-o.h-o.y)*.05; } return; }
  o.gen.next();
  if(o.fase===3){ const q=nwDe('ultima')[0]; if(lt%52===0&&NAW.faltan>1){ NAW.faltan--; sfx('click'); if(NAW.faltan===1){ if(q.oculta) nwGallo(o); else { NAW.aviso2='¡Terminaron la obra! La última piedra estaba a la vista.'; NAW.aviso2T=260; nwVuelve(p); } } } }
}
function nwGallo(o){ NAW.amanece=1; o.adios=1; o.pose='avisa'; o.bubble='¡¿Falta UNA piedra?! ¡Nooo!'; o.bubbleT=200; NAW.fuegos=[]; for(const e of nwDe('cornudo')) nwMata(e); sfx('boss_down'); }
/* la última piedra, el escondite y tu diablillo */
NWT.ultima={ w:38,h:30, tick(o){ if(o.quien){ o.x=nwCx(o.quien)-o.w/2; o.y=o.quien.y+o.quien.h-6; } else if(!o.oculta&&o.y<o.y0) { o.y=Math.min(o.y0,o.y+6); } } };
NWT.nicho={ w:50,h:50 };
NWT.ladron={ prog:true,w:44,h:30,vuela:3.4, crea(o){ o.off=1e9; }, tick(o){ nwPrograma(o); },
  *nw_coger(o){ const q=nwDe('ultima')[0]; if(!q||q.oculta||Math.hypot(nwCx(q)-nwCx(o),nwCy(q)-nwCy(o))>46){ o.bubble='Aquí no está la piedra'; o.bubbleT=120; return; } q.quien=o; o.lleva=q; sfx('pick'); yield* nwPausa(12); },
  *nw_soltar(o){ const q=o.lleva, n=nwDe('nicho')[0]; if(!q){ o.bubble='No tengo nada'; o.bubbleT=90; return; } q.quien=null; o.lleva=null;
    if(Math.hypot(nwCx(n)-nwCx(o),nwCy(n)-nwCy(o))<46){ q.oculta=true; q.x=nwCx(n)-q.w/2; q.y=n.y+n.h-q.h; sfx('win'); burst(nwCx(n),nwCy(n),'#ffd98a',24,4); o.bubble='¡Escondida!'; o.bubbleT=140; } else { sfx('drop'); o.bubble='¡Uy, aquí la van a ver!'; o.bubbleT=120; q.x=q.x0; } } };
