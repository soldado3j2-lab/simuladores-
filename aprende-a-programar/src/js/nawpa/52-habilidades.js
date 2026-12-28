"use strict";
/* =========================================================
   ÑAWPA · HABILIDADES: lo que hace que el juego se domine y no solo se recorra
   impulso (C)       = sale disparado; mientras dura, nada le hace daño. Uno por salto: se recarga al pisar o al rebotar
   golpe abajo (↓ X) = en el aire rebota en TODO, también en lo que no se pisa (púas, murciélagos, toro, piedras, fuego)
   silbo (V)         = arranca el programa «cuando Cantuña silba» de tu ayudante: así se programa una habilidad propia
   racha             = golpes seguidos sin parar; cada 4 devuelven un corazón
   También: llama (solo se cruza con el impulso), emboscada (peleas por oleadas) y las 3 medallas de cada nivel.
   ========================================================= */
const NW_IMPULSO=['KeyC','KeyK'], NW_SILBAR=['KeyV','KeyL'], NW_ABAJO=['ArrowDown','KeyS'];
const NW_IMP={dura:10,vel:11,espera:26}, NW_RACHA=160;

Object.assign(DEFS,{
  nw_silbo:{cat:'ev',hat:true,parts:['cuando el jugador silba (tecla V)']},
  nw_conmigo:{cat:'mo',parts:['ir a donde está el jugador, x +',{k:'x',type:'num',def:0},'y +',{k:'y',type:'num',def:0}]},
  nw_barrido:{cat:'ac',parts:['lanzar muro de fuego']},
});
ORDER.push('nw_silbo','nw_conmigo','nw_barrido');

const nwCorre0=runPrograms;
runPrograms=function(){
  const p=nwYo(); if(!p) return nwCorre0();
  if(nwNueva(NW_SILBAR)&&!won) nwSilba(p);
  /* mientras atiende el silbo, su programa de siempre espera */
  const ocup=new Set(threads.filter(t=>t.silbo).map(t=>t.p)), pausa=threads.filter(t=>ocup.has(t.p)&&!t.silbo); if(pausa.length) threads=threads.filter(t=>!pausa.includes(t));
  nwCorre0(); if(pausa.length) threads.push(...pausa.filter(t=>npcs.includes(t.p)));
  if(p.marT===18) p.abajo=!p.onGround&&!p.carro&&NW_ABAJO.some(nwTecla);
  /* impulso */
  if(p.impE>0) p.impE--; if((p.onGround&&!(p.impT>0))||p.cuerda) p.impOk=true;
  if(nwNueva(NW_IMPULSO)&&p.impOk&&!(p.impE>0)&&!p.cuerda&&!p.carro&&!(p.golpT>0)){ p.impT=NW_IMP.dura; p.impE=NW_IMP.espera; p.impOk=false; p.impD=p.ax||p.facing; p.facing=p.impD; p.corta=false; p.marT=0; p.sombra=[]; sfx('dash'); burst(nwCx(p)-p.impD*12,nwCy(p),'#fff0c4',9,3); }
  if(p.impT>0){ if(p.cuerda||p.carro) p.impT=0; else { p.sombra.push([p.x,p.y]); p.impT--; p.dx=p.impD*NW_IMP.vel; if(p.vy>-6) p.vy=-.6; if(!p.impT) p.impF=lt; } }
  else if(p.sombra&&p.sombra.length&&lt%2) p.sombra.shift();
  if(NAW.racN&&lt-NAW.racT>NW_RACHA) NAW.racN=0;
};

/* ---------- golpe hacia abajo ---------- */
function nwAbajo(p){
  if(p.onGround){ p.abajo=false; p.marT=0; return; }
  if(p.marT>16||p.marT<=2) return; const hb={x:p.x-9,y:p.y+p.h-10,w:p.w+18,h:36}; let da=false;
  for(const o of NAW.cosas){ const K=NWT[o.t]; if(o.fuera||!(K.marea||K.abajo)||!overlap(hb,o)) continue; if(K.golpe&&K.golpe(o,p)!==false||K.marea) nwCuenta(p); o.aplT=lt; da=true; break; }
  if(!da) for(const f of NAW.fuegos) if(!f.mio&&overlap(hb,{x:f.x-f.r-4,y:f.y-f.r-4,w:2*f.r+8,h:2*f.r+8})){ da=true; nwCuenta(p); if(f.dev===false) break; f.mio=true; f.vy=6; f.vx=0; const j=NAW.jefe; if(j){ const a=Math.atan2(nwCy(j)-f.y,nwCx(j)-f.x); f.vx=Math.cos(a)*9; f.vy=Math.sin(a)*9; } f.g=0; break; }
  if(da&&level.ley===1&&p.plan) p.plan=false;
  if(!da){ const r=nwColX(p.y+p.h+14); for(let c=nwColX(p.x);c<=nwColX(p.x+p.w-1);c++) if(at(c,r)==='▒'){ grid[r][c]='.'; burst(nwX(c),r*T+20,'#b8a78c',14,4); da=true; } }
  if(da){ p.vy=-NW_CTL.rebote; p.corta=false; p.impOk=true; p.impE=0; p.marT=0; p.rebT=lt; p.abajo=false; NAW.lento=4; shakeAmt=Math.max(shakeAmt,4); burst(nwCx(p),p.y+p.h+8,'#ffd98a',12,4); sfx('djump'); }
}
/* en estos también se rebota, aunque el martillo no les haga nada */
NWT.toro.abajo=NWT.rueda.abajo=NWT.campana.abajo=NWT.diablo.abajo=NWT.viga.abajo=true;

/* ---------- racha ---------- */
function nwCuenta(p){ NAW.racN=(NAW.racN||0)+1; NAW.racT=lt; if(NAW.racN%4===0&&NAW.vidas<3){ NAW.vidas++; sfx('power'); burst(nwCx(p),p.y,'#e2443a',16,3); } }

/* ---------- el silbo ---------- */
function nwSilba(p){
  p.silT=lt; sfx('glide'); fxOnda(nwCx(p),nwCy(p),120); let oye=false;
  for(const o of npcs) if(o.off<=0&&!o.fuera) for(const st of stacksOf(o.i)){ const b=st.blocks[0]; if(!b||b.type!=='nw_silbo') continue; oye=true; threads=threads.filter(t=>!(t.p===o&&t.silbo)); threads.push({p:o,st,gen:execStack(o,st),silbo:true}); o.bubble='¡Voy!'; o.bubbleT=36; }
  if(!oye&&npcs.length){ p.bubble='Nadie me hace caso: falta «cuando el jugador silba»'; p.bubbleT=110; }
}
const nwAct1=npAct;
npAct=function*(p,b){
  if(b.type!=='nw_conmigo') return yield* nwAct1(p,b);
  const K=NWT[p.nw]||{}, q=nwYo(), lim=(v,m)=>Math.max(0,Math.min(m,v)), x=lim(nwColX(nwCx(q))+num(evalArg(p,b,'x'),-30,30),GW-1), y=lim(nwAltY(q.y+q.h-4)+num(evalArg(p,b,'y'),-30,30),GH-2);
  if(K.vuela) return yield* nwIr(p,x,y,K.vuela);
  if(!K.camina){ p.bubble='No me puedo mover'; p.bubbleT=100; return; }
  let quieto=0, x0=p.x; while(Math.abs(nwCx(p)-nwX(x))>1.5&&quieto<12){ const d=nwX(x)-nwCx(p); p.facing=Math.sign(d); p.dx+=Math.sign(d)*Math.min(K.camina,Math.abs(d)); yield; quieto=Math.abs(p.x-x0)<.1?quieto+1:0; x0=p.x; }
};

/* ---------- cortina de fuego: solo se cruza con el impulso ---------- */
NWT.llama={ w:26,h:240, crea(o){ o.h=(o.n||6)*T; o.y=o.y0=nwPiso(o.cy)-o.h; }, toca(o,p){ nwDuele(p,nwCx(o)); },
  draw(o){ const x=nwCx(o), y=o.y+o.h; nwBrillo(x,y-50,150,'rgba(255,110,40,.75)'); nwBrillo(x,y-170,120,'rgba(255,110,40,.6)');
    for(const [w,c,k] of [[20,'#c5392e',0],[13,'#ff7a2e',.5],[6,'#ffd98a',1]]){ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(x-w,y); for(let h=0;h<=o.h;h+=16) ctx.lineTo(x-w*(1-h/o.h*.35)+Math.sin(frame*.16+h*.05+k)*5,y-h); ctx.lineTo(x+Math.sin(frame*.2+k)*6,y-o.h-14); for(let h=o.h;h>=0;h-=16) ctx.lineTo(x+w*(1-h/o.h*.35)+Math.sin(frame*.16+h*.05+k)*5,y-h); ctx.closePath(); ctx.fill(); if(!k) nwTrazo(2.4); } } };

/* ---------- emboscada: se cierran las rejas y llegan oleadas. e = {x2, olas:[[[tipo,x,y,extra]…]…]} ---------- */
NWT.emboscada={ w:0,h:0, crea(o){ o.ola=-1; o.id='_'+o.cx; const s=NAW.sigue; o.ya=!!s&&s.id===level.id&&!!level.puntos[s.i]&&level.puntos[s.i][0]>o.x2; NAW.abre[o.id]=true;
    for(const x of [o.cx,o.x2]) nwCosa('puerta',x,o.cy,{id:o.id,n:o.n||6}); },
  tick(o,p){ if(o.ya) return; const x=nwCx(p)/T;
    if(o.ola<0){ if(x>o.cx+1.8&&x<o.x2-.5&&p.onGround){ o.ola=0; o.esp=50; NAW.abre[o.id]=false; o.mios=[]; sfx('door'); shakeAmt=8; NAW.aviso2=o.aviso||'¡Emboscada! Vence a todos'; NAW.aviso2T=170; } return; }
    if(o.esp>0){ if(--o.esp===0){ o.mios=o.olas[o.ola].map(([t,a,b,e])=>nwCosa(t,a,b,{fijo:true,...e})); for(const q of o.mios){ fxHumo(nwCx(q),nwCy(q)); burst(nwCx(q),nwCy(q),'#e2553f',14,3); } sfx('slime'); } return; }
    if(o.mios.some(q=>!q.fuera&&!q.borra&&q.y<WH+40)) return;
    if(++o.ola<o.olas.length) o.esp=36; else { o.ya=true; NAW.abre[o.id]=true; NAW.vidas=3; sfx('win'); burst(nwCx(p),p.y-10,'#ffd98a',30,5); } },
  vuelve(o){ if(o.ya||o.ola<0) return; for(const q of o.mios) q.borra=true; o.mios=[]; o.ola=-1; NAW.abre[o.id]=true; } };

/* ---------- el diablo aprende el muro de fuego ---------- */
NW_GASTO.barrido=35;
NWA.barrido=function*(o){ yield* nwPaga(o,'barrido'); const lado=nwCx(nwYo())<GW*T/2?1:-1, x=lado>0?GW-2:1; yield* nwIr(o,x-lado,3,7); o.facing=-lado; o.pose='avisa'; o.avT=50; sfx('power'); yield* nwPausa(50); o.pose='fuego'; o.avT=6;
  for(let k=0;k<7;k++) nwTira(o,nwX(x)-lado*30,nwPiso(1)-16-k*33,-lado*4.2,0,{r:15,dev:false,muro:true}); sfx('laser'); yield* nwPausa(60); o.pose=''; };
NWT.diablo.nw_barrido=o=>NWA.barrido(o);

/* ---------- soles que no se pierden al programar, tiempo, heridas y medallas ---------- */
const nwAnota=()=>{ NAW.tengo=new Set(); NAW.tiempo=0; NAW.heridas=0; };
nwAnota();
const nwCarga1=loadWorld;
loadWorld=function(lv){ NAW.racN=0; nwCarga1(lv); if(NAW.deQuien!==lv.id){ NAW.deQuien=lv.id; nwAnota(); } stars.forEach((s,i)=>{ if(NAW.tengo.has(i)) s.got=true; }); };
const nwUpd1=update;
update=function(){ const juega=NAW.modo==='juego'&&playing&&!won; nwUpd1(); if(juega){ NAW.tiempo++; stars.forEach((s,i)=>{ if(s.got) NAW.tengo.add(i); }); } };
const NW_MEDALLAS=[['soles','Todos los soles'],['limpio','Sin una sola herida'],['rapido','Rápido']];
function nwMedallas(lv){ const M=store.nwMed=store.nwMed||{}, a=M[lv.id]=M[lv.id]||{}, hoy={soles:stars.length?stars.every(s=>s.got):null,limpio:!NAW.heridas,rapido:lv.meta?NAW.tiempo<=lv.meta*60:null};
  for(const [k] of NW_MEDALLAS) if(hoy[k]) a[k]=1; const s=Math.round(NAW.tiempo/60);
  return `<div class="nw-med">${NW_MEDALLAS.filter(([k])=>hoy[k]!==null).map(([k,t])=>`<span class="${a[k]?'si':''}">${t}${k==='rapido'?` <small>${s} s, meta ${lv.meta} s</small>`:''}</span>`).join('')}</div>`; }
const nwCuantas=lv=>Object.keys((store.nwMed||{})[lv.id]||{}).length, nwTotal=lv=>1+(lv.meta?1:0)+(lv.map.join('').includes('*')?1:0);
