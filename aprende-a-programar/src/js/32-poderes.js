"use strict";
/* =========================================================
   CODE ISLAND · PODERES Y OBJETOS (islas Neón y Cielo)
   Letras del mapa:
     'o' diana: un orbe la activa y abre la puerta de energía 'J' más cercana (todo el grupo pegado)
     'J' puerta de energía (sólida hasta que se activa su diana)
     'z' cargador: recarga la energía mientras el robot está encima (con level.energia)
     'q' gema (para recolectar) · 'u' puerta de gemas: se abre con level.gemasPuerta gemas (o todas)
     '?' pista del código: cada una muestra una cifra de level.codigo (de izquierda a derecha)
     '&' puerta con código: se abre cuando un robot junto a ella DICE el código («decir»)
     '@' estrella de poder: unos segundos sin que nada lo apague; los slimes que toca se apagan
   Bloques (01-configuracion.js, prefijo pw_; el motor los manda aquí):
     pw_orbe «lanzar orbe de energía»: congela slimes, rompe paredes 'W', activa dianas y daña al jefe
       mareado. Con level.energia cuesta ORBE_COSTO; sin energía suficiente → SOBRECARGA (el robot
       queda aturdido). Por eso en Neón se programa «si mi energía > 24 entonces lanzar orbe».
     pw_energia · pw_gemas · pw_codigo · pw_numa · pw_numb (reporteros), pw_poder · pw_delante (sensores)
     pw_portal «poner portal aquí» · pw_viajar «viajar al portal» · pw_hayportal (Cielo):
       el portal es como una variable que recuerda un LUGAR; el monitor muestra su columna y fila.
       Se usa una vez: al viajar desaparece («si ¿hay portal? viajar, si no poner portal» en una tecla).
   Se engancha al motor con: pwCargar (loadWorld), pwTick (update), pwAct/pwRep/pwCond,
   killPlayer (p.poder), y al dibujo con pwTile, pwDraw, pwDrawFrente y pwHUD (11-dibujo.js).
   ========================================================= */
const ENERGIA_MAX=100, ORBE_COSTO=25;
const PW={orbes:[],dianas:[],cargas:[],gemas:[],pistas:[],estrellas:[],gemTot:0,gem:0,codMal:0,abiertoU:false,abiertoC:false};
const pwConPortal=lv=>!!(lv&&(lv.portal||lv.world==='cielo'));
const pwHay=lv=>!!(lv&&(lv.energia||lv.codigo||lv.cuenta||pwConPortal(lv)||PW.gemTot||PW.dianas.length||PW.estrellas.length));

// lo que la puerta '&' espera oír: el código del nivel o una cuenta (level.cuenta.valor: 'orbes' o 'gemas2')
const PW_CUENTAS={orbes:()=>PW.lanzados, gemas2:()=>PW.gem*2,
  cod2:()=>Number(level.codigo)*2, codgem:()=>Number(level.codigo)+PW.gem};   // Fase 3: la puerta pide una operación con el código
const pwClave=()=>level.cuenta?String(PW_CUENTAS[level.cuenta.valor]()):String(level.codigo);
const pwEtiquetaPuerta=()=>level.cuenta?level.cuenta.etiqueta:String(level.codigo||'').length+' cifras';
// variables propias que usa el programa del robot (para el monitor)
function pwVarsUsadas(){ const out=new Set(), mira=b=>{ if(!b) return; if(/^v_(get|set|chg)$/.test(b.type)&&b.args&&b.args.v) out.add(b.args.v); mira(b.cond); if(b.argBlocks) for(const k in b.argBlocks) mira(b.argBlocks[k]); (b.body||[]).forEach(mira); (b.body2||[]).forEach(mira); };
  try{ for(const st of stacksOf(0)) st.blocks.forEach(mira); }catch(e){} return [...out]; }
function pwCargar(lv){
  PW.orbes=[];PW.dianas=[];PW.cargas=[];PW.gemas=[];PW.pistas=[];PW.estrellas=[];PW.gem=0;PW.lanzados=0;PW.codMal=0;PW.abiertoU=false;PW.abiertoC=false;
  for(let r=0;r<GH;r++)for(let c=0;c<GW;c++){
    const ch=grid[r][c], x=c*T+T/2, y=r*T+T/2;
    if(ch==='o'){PW.dianas.push({c,r,x,y,on:false,grupo:[]}); grid[r][c]='.';}
    else if(ch==='z'){PW.cargas.push({c,r,x,y}); grid[r][c]='.';}
    else if(ch==='q'){PW.gemas.push({x,y,got:false}); grid[r][c]='.';}
    else if(ch==='?'){PW.pistas.push({c,r,x,y,got:false,cifra:''}); grid[r][c]='.';}
    else if(ch==='@'){PW.estrellas.push({x,y,got:false}); grid[r][c]='.';}
  }
  PW.gemTot=PW.gemas.length;
  PW.puertasC=[]; for(let r=0;r<GH;r++)for(let c=0;c<GW;c++) if(grid[r][c]==='&'&&(r===0||grid[r-1][c]!=='&')){ let n=1; while(r+n<GH&&grid[r+n][c]==='&') n++; PW.puertasC.push({c,r,n}); }
  // cifras del código: de izquierda a derecha (y de arriba abajo en la misma columna)
  const cod=String(lv.codigo||''); PW.pistas.sort((a,b)=>a.c-b.c||a.r-b.r).forEach((q,k)=>q.cifra=cod[k]||'');
  // cada diana abre el grupo de 'J' más cercano
  const js=[]; for(let r=0;r<GH;r++)for(let c=0;c<GW;c++) if(grid[r][c]==='J') js.push([c,r]);
  for(const d of PW.dianas){
    let mejor=null, dm=1e9; for(const [c,r] of js){const dd=Math.abs(c-d.c)+Math.abs(r-d.r)*0.5; if(dd<dm){dm=dd;mejor=[c,r];}}
    if(mejor) d.grupo=pwGrupo(mejor[0],mejor[1],'J');
  }
  for(const p of players){ const ini=Array.isArray(lv.energiaIni)?lv.energiaIni[p.i]:lv.energiaIni; p.energia=lv.energia?(ini!=null?ini:ENERGIA_MAX):null; p.poder=0; p.aturdido=0; p.cdO=0; p.cdV=0; p.portal=null; }
}
// celdas pegadas (4 vecinos) con la misma letra
function pwGrupo(c,r,ch){
  const vis=new Set(), q=[[c,r]], out=[];
  while(q.length){const [x,y]=q.pop(), k=x+','+y; if(vis.has(k)||at(x,y)!==ch) continue; vis.add(k); out.push([x,y]); q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  return out;
}
function pwAbrir(celdas,color){
  for(const [c,r] of celdas) if('Ju&'.includes(at(c,r))){grid[r][c]='.'; burst(c*T+T/2,r*T+T/2,color,10,3);}
  sfx('door');
}

/* --- cada cuadro (después de los programas y antes de mover a los robots) --- */
function pwTick(){
  if(PW.codMal>0) PW.codMal--;
  for(const p of players){
    if(p.cdO>0) p.cdO--; if(p.cdV>0) p.cdV--;
    if(p.aturdido>0){ p.aturdido--; p.dx=0; p.dy=0; if(p.jumpT===lt&&p.vy<0) p.vy=0; }   // sobrecarga: no se mueve
    if(p.poder>0){
      p.poder--; if(p.poder===60) sfx('pick');
      if(lt%4===0) parts.push({x:p.x+Math.random()*p.w,y:p.y+Math.random()*p.h,vx:0,vy:-0.6,life:20,color:['#ff453a','#ffd60a','#30d158','#0a84ff','#bf5af2'][lt%5],size:3,float:true});
      for(const e of enemies) if(e.alive&&overlap(p,e)){e.alive=false;e.deadT=24;burst(e.x+e.w/2,e.y+e.h/2,'#ffd60a',16,4);sfx('slime');}
    }
    // cargador: recarga mientras está encima
    if(p.energia!=null) for(const z of PW.cargas) if(overlap(p,{x:z.c*T+4,y:z.r*T-T,w:T-8,h:2*T})){
      if(p.energia<ENERGIA_MAX){ p.energia=Math.min(ENERGIA_MAX,p.energia+2); if(lt%6===0) parts.push({x:z.x+(Math.random()-.5)*20,y:z.y-10,vx:0,vy:-1.2,life:22,color:'#64d2ff',size:3,float:true}); if(p.energia===ENERGIA_MAX) sfx('power'); }
    }
    const caja={x:p.x-4,y:p.y-4,w:p.w+8,h:p.h+8};
    for(const g of PW.gemas) if(!g.got&&overlap(caja,{x:g.x-12,y:g.y-14,w:24,h:28})){g.got=true; PW.gem++; burst(g.x,g.y,'#5ce1e6',14,3); sfx('coin'); if(typeof fxBrillo==='function') fxBrillo(g.x,g.y);}
    for(const q of PW.pistas) if(!q.got&&overlap(caja,{x:q.x-14,y:q.y-16,w:28,h:32})){q.got=true; burst(q.x,q.y,'#ffd60a',12,3); sfx('star'); p.bubble='Cifra del código: '+q.cifra; p.bubbleT=90;}
    for(const s of PW.estrellas) if(!s.got&&overlap(caja,{x:s.x-14,y:s.y-14,w:28,h:28})){s.got=true; p.poder=420; sfx('power'); burst(s.x,s.y,'#ffd60a',24,4);}
    // puerta con código: el robot está cerca y su globo dice el código
    if((level.codigo||level.cuenta)&&!PW.abiertoC&&p.bubbleT>0&&p.bubble){
      const cerca=[]; for(let r=Math.floor(p.y/T)-2;r<=Math.floor((p.y+p.h)/T)+1;r++)for(let c=Math.floor(p.x/T)-2;c<=Math.floor((p.x+p.w)/T)+2;c++) if(at(c,r)==='&') cerca.push([c,r]);
      if(cerca.length){
        if(String(p.bubble).trim()===pwClave()){ PW.abiertoC=true; pwAbrir(pwGrupo(cerca[0][0],cerca[0][1],'&'),'#30d158'); }
        else if(!PW.codMal&&p.bubble!==p.bubMal){ PW.codMal=40; sfx('lose'); }
        p.bubMal=p.bubble;
      }
    }
  }
  // puerta de gemas
  if(PW.gemTot&&!PW.abiertoU&&PW.gem>=(level.gemasPuerta||PW.gemTot)){
    PW.abiertoU=true; const cel=[]; for(let r=0;r<GH;r++)for(let c=0;c<GW;c++) if(grid[r][c]==='u') cel.push([c,r]); if(cel.length) pwAbrir(cel,'#5ce1e6');
  }
  // orbes
  for(const o of PW.orbes){
    for(let k=0;k<3&&!o.dead;k++){
      o.x+=o.vx/3;
      const c=Math.floor(o.x/T), r=Math.floor(o.y/T);
      if(at(c,r)==='W'){grid[r][c]='.'; burst(c*T+T/2,r*T+T/2,'#b08968',14,4); sfx('pop'); o.dead=true; break;}
      if(solidAt(c,r)){o.dead=true; break;}
      const hb={x:o.x-8,y:o.y-8,w:16,h:16};
      for(const e of enemies) if(e.alive&&!(e.frozen>0)&&overlap(hb,e)){e.frozen=300; o.dead=true; burst(e.x+e.w/2,e.y+e.h/2,'#9be7ff',14,3); sfx('shield'); break;}
      if(o.dead) break;
      for(const d of PW.dianas) if(!d.on&&Math.abs(d.x-o.x)<18&&Math.abs(d.y-o.y)<24){d.on=true; o.dead=true; burst(d.x,d.y,'#30d158',18,4); sfx('coin'); pwAbrir(d.grupo,'#64d2ff'); break;}
      if(o.dead) break;
      const B=boss;
      if(B&&B.state!=='dead'&&overlap(hb,B)){ o.dead=true; burst(o.x,o.y,'#64d2ff',12,3);
        const N=JEFES_N[B.kind]; if(N&&N.orbe) N.orbe(B,o);   // el jefe decide qué le hace un orbe (49-jefes.js)
        else if(B.vuln&&B.inv<=0) pwDanoJefe(B,o.x,o.y);
        break; }
    }
    if(--o.life<=0&&!o.dead){o.dead=true; burst(o.x,o.y,'#64d2ff',6,2);}
  }
  PW.orbes=PW.orbes.filter(o=>!o.dead);
}
// un golpe al jefe (de «pegar», de un orbe o de caerle encima)
function pwDanoJefe(B,x,y){
  B.hp--; B.inv=25; shakeAmt=6; burst(x,y,'#ffd60a',18,5); sfx('boss_hit'); fxChispa(x,y);
  if(B.hp>0){ if(JEFES_N[B.kind]) JEFES_N[B.kind].golpe(B); return; }
  {sfx('boss_down');fxOnda(B.x+B.w/2,B.y+B.h/2,200);B.state='dead';B.t=0;B.harm=false;B.vuln=false;shots=[];warns=[];enemies.forEach(e=>{if(e.alive){e.alive=false;e.deadT=24;}});}
}

/* --- bloques --- */
function* pwAct(p,b){
  switch(b.type){
    case 'pw_piso': {   // ascensor por pisos (level.pisos, 30-solo.js): solo si el robot está encima
      const pl=p.onPlat; if(!(pl&&pl.vert&&level.pisos)){ p.bubble='🛗 Primero súbete al ascensor'; p.bubbleT=60; break; }
      if(level.ascAuto&&curHatKey){ p.bubble='🛗 Este ascensor no tiene botones: lo maneja un programa que arranca con ▶'; p.bubbleT=80; break; }   // ns3 (fase 5)
      const k=Math.max(1,Math.min(level.pisos.length,Math.round(num(evalArg(p,b,'n'),1,99))));
      pl.target=level.pisos[k-1]*T; pl.piso=k; p.bubble='🛗 Piso '+k; p.bubbleT=50; break;
    }
    case 'pw_orbe': {
      if(p.shield&&level.escudoSinPegar){ p.bubble='¡Con el escudo no puedo lanzar!'; p.bubbleT=50; break; }
      PW.lanzados++;   // cuenta cada vez que se ejecuta el bloque (la puerta «¿cuántos orbes lanzaste?»)
      if(p.cdO>0||p.aturdido>0||PW.orbes.some(o=>o.p===p)) break;   // un orbe a la vez por robot
      if(p.energia!=null){
        if(p.energia<ORBE_COSTO){ p.aturdido=90; p.cdO=30; p.bubble='¡Sobrecarga! ⚡ No tengo energía'; p.bubbleT=90; sfx('hurt'); burst(p.x+p.w/2,p.y+p.h/2,'#ffd60a',16,3); break; }
        p.energia-=ORBE_COSTO;
      }
      PW.orbes.push({x:p.x+p.w/2+p.facing*16,y:p.y+(p.crouch?p.h*0.5:15),vx:p.facing*9,life:55,p});
      p.cdO=18; p.shotT=lt; sfx('laser'); break;
    }
    case 'pw_portal':   // poner y viajar comparten una espera de medio segundo: así una tecla sostenida no pone y viaja a la vez
      if(p.cdV>0) break;
      if(!p.onGround&&!rectSolid(p.x+2,p.y+p.h,p.w-4,3)){ if(!(p.bubbleT>0)){p.bubble='El portal va en el suelo 🌀'; p.bubbleT=60;} break; }
      if(p.portal&&Math.abs(p.portal.x-p.x)<4&&Math.abs(p.portal.y-p.y)<4) break;
      p.portal={x:p.x,y:p.y,f:p.facing}; p.cdV=30; sfx('shield'); burst(p.x+p.w/2,p.y+p.h/2,'#bf5af2',16,3); break;   // recuerda el lugar y hacia dónde miraba
    case 'pw_viajar':
      if(p.cdV>0) break;
      if(!p.portal){ p.cdV=30; p.bubble='Todavía no hay portal 🌀'; p.bubbleT=60; break; }
      burst(p.x+p.w/2,p.y+p.h/2,'#bf5af2',16,3); p.x=p.portal.x; p.y=p.portal.y; p.facing=p.portal.f||p.facing; p.portal=null; p.vy=0; p.vx=0; p.cdV=30; p.inv=Math.max(p.inv,20);   // el portal se usa una vez
      if(p.held){p.held.x=p.x+p.w/2-p.held.w/2; p.held.y=p.y-p.held.h+2;}
      burst(p.x+p.w/2,p.y+p.h/2,'#bf5af2',20,4); sfx('dash'); break;
  }
}
function pwCodigo(){ const s=PW.pistas.filter(q=>q.got).map(q=>q.cifra).join(''); return s?numOrStr(s):0; }
function pwRep(p,r){
  switch(r.type){
    case 'pw_energia': return p.energia!=null?p.energia:0;
    case 'pw_gemas': return PW.gem;
    case 'pw_codigo': return pwCodigo();
    case 'pw_numa': return boss&&boss.state==='pantalla'?boss.numA:0;   // jefe Arcade: la suma de su pantalla
    case 'pw_numb': return boss&&boss.state==='pantalla'?boss.numB:0;
    case 'pw_juego': return boss&&boss.state==='pantalla'?boss.juego||0:0;   // 1 suma, 2 resta, 3 multiplicación
  }
  return 0;
}
function pwCond(p,c){
  switch(c.type){
    case 'pw_poder': return p.poder>0;
    case 'pw_hayportal': return !!p.portal;
    case 'pw_descansa': return !!(boss&&boss.state==='descansa');   // jefe Nube Tormenta (fase 5)
    case 'pw_ascensor': return !!(p.onPlat&&p.onPlat.vert&&level.pisos);   // ns3 (fase 5)
    case 'pw_nube': { if(!p.onGround) return false; const r=Math.floor((p.y+p.h+2)/T);   // ks3 (fase 5): parado sobre una nube que se esfuma
      for(let c=Math.floor((p.x+2)/T);c<=Math.floor((p.x+p.w-3)/T);c++) if(at(c,r)==='S') return true; return false; }
    case 'pw_delante': {   // diana sin activar o slime sin congelar, a menos de 7 casillas, sin pared en medio
      const y0=p.y-10, y1=p.y+p.h+4, f=p.facing, cx=p.x+p.w/2;
      const blancos=[...PW.dianas.filter(d=>!d.on).map(d=>({x:d.x,y:d.y})),...enemies.filter(e=>e.alive&&!(e.frozen>0)).map(e=>({x:e.x+e.w/2,y:e.y+e.h/2}))];
      return blancos.some(b=>{ const dx=(b.x-cx)*f; if(dx<0||dx>7*T||b.y<y0||b.y>y1) return false;
        const fila=Math.floor((p.y+15)/T); for(let x=cx;Math.abs(x-cx)<dx;x+=f*T/2) if(solidAt(Math.floor(x/T),fila)) return false; return true; });
    }
  }
  return false;
}

/* --- dibujo --- */
const pwNeon=()=>level&&level.world==='neon';
function pwTile(ch,x,y,c,r){
  const t=frame*0.08;
  if(ch==='J'){   // puerta de energía: barras de luz que vibran
    ctx.fillStyle='rgba(20,30,60,.55)'; ctx.fillRect(x+4,y,T-8,T);
    for(let k=0;k<3;k++){ const bx=x+9+k*11, a=0.55+0.35*Math.sin(t*3+k+r);
      ctx.fillStyle=`rgba(100,210,255,${a})`; ctx.fillRect(bx-2,y,4,T); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fillRect(bx-0.5,y,1,T); }
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2;
    if(at(c,r-1)!=='J'){ ctx.fillStyle='#4b5563'; ctx.fillRect(x+1,y,T-2,7); ctx.strokeRect(x+1,y,T-2,7); }
    if(at(c,r+1)!=='J'){ ctx.fillStyle='#4b5563'; ctx.fillRect(x+1,y+T-7,T-2,7); ctx.strokeRect(x+1,y+T-7,T-2,7); }
    return true;
  }
  if(ch==='u'){   // puerta de gemas: cristal morado; arriba, cuántas faltan
    ctx.fillStyle='#7d5ba6'; ctx.fillRect(x+2,y,T-4,T); ctx.fillStyle='#a58bd0'; ctx.fillRect(x+7,y+3,T-14,T-6);
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; ctx.strokeRect(x+2,y,T-4,T);
    if(at(c,r-1)!=='u'){ pwGema(x+T/2,y+T/2,9,0); const falta=Math.max(0,(level.gemasPuerta||PW.gemTot)-PW.gem);
      ctx.font='800 13px '+LETRA_HUD; ctx.textAlign='center'; cajaPapel(x+T/2-30,y-22,60,18,8); ctx.fillStyle='#3B2618'; ctx.fillText(falta?'faltan '+falta:'✓',x+T/2,y-9); }
    return true;
  }
  if(ch==='&'){   // puerta con código: metal con candado de números
    const mal=PW.codMal>0;
    if(imgIlus('obj_puerta_codigo_cerrada')){   // acuarela (encargo 15): una puerta para toda la columna
      if(at(c,r-1)==='&') return true;
      let n=1; while(at(c,r+n)==='&') n++;
      const sx=mal?x+(Math.random()-.5)*3:x;
      dibIlus('obj_puerta_codigo_cerrada',sx-4,y,T+8,n*T);
      if(mal){ ctx.globalAlpha=0.3; ctx.fillStyle='#ff453a'; ctx.fillRect(x,y,T,n*T); ctx.globalAlpha=1; }
      const k=String(level.codigo||'').length; ctx.font='800 12px '+LETRA_HUD; ctx.textAlign='center';
      const ly=r<2?y+(n-1)*T-30:y-22;   // puerta hasta el techo: la etiqueta va abajo, a la vista
      cajaPapel(x+T/2-40,ly,80,18,8); ctx.fillStyle='#3B2618'; ctx.fillText(pwEtiquetaPuerta(),x+T/2,ly+13);
      return true;
    }
    ctx.fillStyle=mal?'#a33':'#6b7280'; ctx.fillRect(x+2,y,T-4,T); ctx.fillStyle=mal?'#c55':'#9ca3af'; ctx.fillRect(x+6,y+3,T-12,T-6);
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; ctx.strokeRect(x+2,y,T-4,T);
    if(at(c,r-1)!=='&'){ ctx.fillStyle='#1f2937'; rr(x+9,y+8,T-18,24,4); ctx.fill(); ctx.fillStyle='#30d158'; ctx.font='800 12px '+LETRA_HUD; ctx.textAlign='center';
      ctx.fillText('🔢',x+T/2,y+25); 
      cajaPapel(x+T/2-40,y-22,80,18,8); ctx.fillStyle='#3B2618'; ctx.fillText(pwEtiquetaPuerta(),x+T/2,y-9); }
    return true;
  }
  return false;
}
function pwGema(x,y,s,rot){
  const im=imgIlus('obj_gema'); if(im){ ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0); ctx.drawImage(im,-s*1.5,-s*1.5,s*3,s*3); ctx.restore(); return; }
  ctx.save(); ctx.translate(x,y); ctx.rotate(rot||0);
  ctx.fillStyle='#5ce1e6'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,-s); ctx.lineTo(s*0.8,-s*0.3); ctx.lineTo(0,s); ctx.lineTo(-s*0.8,-s*0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(0,-s); ctx.lineTo(s*0.3,-s*0.3); ctx.lineTo(0,s*0.2); ctx.lineTo(-s*0.3,-s*0.3); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function pwDraw(){
  if(!level) return;
  const b=Math.sin(frame*0.08)*3;
  for(const z of PW.cargas){   // cargador
    if(!dibIlus('isl_estacion_carga',z.c*T+2,z.r*T+T-72,36,72)){
      ctx.fillStyle='#4b5563'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; rr(z.c*T+8,z.r*T-30,T-16,T+30,5); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#ffd60a'; ctx.font='800 18px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText('⚡',z.x,z.y-8); }
    ctx.globalAlpha=0.25+0.15*Math.sin(frame*0.1); ctx.fillStyle='#64d2ff'; ctx.beginPath(); ctx.ellipse(z.x,z.r*T+T-2,22,6,0,0,Math.PI*2); ctx.fill(); ctx.globalAlpha=1;
  }
  if(PW.puertasC&&PW.abiertoC) for(const q of PW.puertasC) dibIlus('obj_puerta_codigo_abierta',q.c*T-4,q.r*T,T+8,q.n*T);
  for(const d of PW.dianas){   // diana
    if(dibIlus(d.on?'obj_diana_ok':'obj_diana',d.x-22,d.y-20,44,44)) continue;
    ctx.strokeStyle='#3B2618'; ctx.lineWidth=2;
    ctx.fillStyle='#4b5563'; ctx.fillRect(d.x-3,d.y+10,6,T/2-10);
    const cs=d.on?['#30d158','#fff','#30d158']:['#ff453a','#fff','#ff453a'];
    [16,11,5].forEach((rad,k)=>{ctx.fillStyle=cs[k]; circ(d.x,d.y,rad); ctx.fill(); if(!k) ctx.stroke();});
    if(d.on){ctx.strokeStyle='#fff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(d.x-6,d.y); ctx.lineTo(d.x-1,d.y+5); ctx.lineTo(d.x+7,d.y-5); ctx.stroke();}
  }
  for(const g of PW.gemas) if(!g.got) pwGema(g.x,g.y+b,11,Math.sin(frame*0.05)*0.2);
  for(const q of PW.pistas){   // pista: tablilla con «?» que muestra la cifra al tocarla
    const y=q.y+(q.got?0:b);
    if(dibIlus(q.got?'obj_pista_abierta':'obj_pista_cerrada',q.x-18,y-26,36,45)){
      if(q.got){ ctx.font='800 17px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillStyle='#2D7D7B'; ctx.fillText(q.cifra,q.x,y-3); }
      continue; }
    cajaPapel(q.x-14,y-17,28,32,6); ctx.font='800 20px '+LETRA_HUD; ctx.textAlign='center';
    ctx.fillStyle=q.got?'#2D7D7B':'#a8731f'; ctx.fillText(q.got?q.cifra:'?',q.x,y+7);
  }
  for(const s of PW.estrellas) if(!s.got){   // estrella de poder: arcoíris que gira
    const im=imgIlus('obj_estrella_poder');
    if(im){ ctx.save(); ctx.translate(s.x,s.y+b); ctx.rotate(Math.sin(frame*0.06)*0.35); ctx.drawImage(im,-21,-21,42,42); ctx.restore(); continue; }
    ctx.save(); ctx.translate(s.x,s.y+b); ctx.rotate(frame*0.04);
    ctx.fillStyle=`hsl(${(frame*4)%360},90%,60%)`; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; starPath(0,0,15,7); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff'; starPath(0,0,6,3); ctx.fill(); ctx.restore();
  }
  for(const p of players){
    if(p.portal){   // portal propio
      const x=p.portal.x+p.w/2, y=p.portal.y+p.h;
      if(!dibIlus('portal_cielo',x-24,y-60,48,60)){
        ctx.save(); ctx.translate(x,y-26); ctx.rotate(frame*0.06);
        for(let k=0;k<3;k++){ctx.strokeStyle=['#bf5af2','#64d2ff','#fff'][k]; ctx.lineWidth=3; ctx.beginPath(); ctx.ellipse(0,0,18-k*5,24-k*6,0,k,k+4.5); ctx.stroke();}
        ctx.restore(); }
      if(players.length>1){ctx.fillStyle=p.color; ctx.font='800 12px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText('J'+(p.i+1),x,y-62);}
    }
    if(p.poder>0&&(p.poder>60||frame%8<4)){   // aura de la estrella de poder
      const au=imgIlus('fx_aura_poder');
      if(au){ const R=Math.max(p.w,p.h)*2.1; ctx.save(); ctx.globalAlpha=0.85; ctx.translate(p.x+p.w/2,p.y+p.h/2); ctx.rotate(frame*0.03); ctx.drawImage(au,-R/2,-R/2,R,R); ctx.restore(); continue; }
      ctx.strokeStyle=`hsl(${(frame*6)%360},90%,60%)`; ctx.lineWidth=4; ctx.globalAlpha=0.7;
      ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h/2,p.w*0.9,p.h*0.75,0,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1;
    }
  }
}
function pwDrawFrente(){
  for(const e of enemies) if(e.alive&&e.frozen>0){   // slime congelado: cubo de hielo
    const cubo=imgIlus('obj_cubo_hielo');
    if(cubo){ const S=Math.max(e.w,e.h)+22; ctx.globalAlpha=e.frozen<60&&frame%10<5?0.55:0.9; ctx.drawImage(cubo,e.x+e.w/2-S/2,e.y+e.h-S+4,S,S); ctx.globalAlpha=1; continue; }
    ctx.globalAlpha=e.frozen<60&&frame%10<5?0.35:0.6; ctx.fillStyle='#bfe9ff'; ctx.strokeStyle='#5aa9d6'; ctx.lineWidth=2;
    rr(e.x-3,e.y-4,e.w+6,e.h+6,5); ctx.fill(); ctx.stroke(); ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(e.x+3,e.y+4); ctx.lineTo(e.x+12,e.y-1); ctx.stroke();
  }
  for(const o of PW.orbes){
    ctx.globalAlpha=0.35; ctx.fillStyle='#64d2ff'; circ(o.x-o.vx*1.2,o.y,7); ctx.fill(); ctx.globalAlpha=1;
    if(!dibIlus('isl_orbe_energia',o.x-13,o.y-13,26,26)){ ctx.fillStyle='#64d2ff'; circ(o.x,o.y,10); ctx.fill(); ctx.fillStyle='#fff'; circ(o.x,o.y,4); ctx.fill(); }
  }
  for(const p of players) if(p.aturdido>0) dizzyStars(p.x+p.w/2,p.y-6,18);
}
// monitores arriba a la derecha: energía, gemas, código y portal (el alumno ve los valores que usan sus bloques)
function pwHUD(){
  if(!level||!players.length||!pwHay(level)) return;
  const filas=[];
  for(const p of players) if(p.energia!=null) filas.push(['en',p]);
  if(PW.gemTot) filas.push(['gem']);
  if(level.codigo) filas.push(['cod']);
  for(const v of pwVarsUsadas()) filas.push(['var',v]);
  if(pwConPortal(level)) for(const p of players) filas.push(['por',p]);
  if(!filas.length) return;
  const w=200, h=12+filas.length*26, x0=W-w-10, y0=typeof jefeAbajo==='function'&&jefeAbajo()&&!(typeof celMonitorArriba==='function'&&celMonitorArriba())?H-12-h:level.bloques?48:10, J=p=>players.length>1?'J'+(p.i+1)+' ':'';
  cajaPapel(x0,y0,w,h,12); ctx.font='800 15px '+LETRA_HUD; ctx.textAlign='left';
  filas.forEach(([t,p],k)=>{ const y=y0+26+k*26; ctx.fillStyle='#3B2618';
    if(t==='en'){ ctx.fillText(J(p)+'⚡ '+Math.round(p.energia),x0+12,y); const bx=x0+92, bw=w-104;
      ctx.fillStyle='rgba(59,38,24,.18)'; rr(bx,y-12,bw,12,6); ctx.fill();
      ctx.fillStyle=p.energia>=ORBE_COSTO?'#2D7D7B':'#ff453a'; rr(bx,y-12,bw*p.energia/ENERGIA_MAX,12,6); ctx.fill();
      ctx.strokeStyle='#3B2618'; ctx.lineWidth=1; for(let q=1;q<4;q++){ctx.beginPath(); ctx.moveTo(bx+bw*q/4,y-12); ctx.lineTo(bx+bw*q/4,y); ctx.stroke();} }
    else if(t==='gem'){ pwGema(x0+20,y-6,8,0); ctx.fillStyle='#3B2618'; ctx.fillText(PW.gem+' / '+PW.gemTot+' gemas',x0+34,y); }
    else if(t==='cod'){ ctx.fillText('🔢',x0+12,y); const cs=PW.pistas.map(q=>q.got?q.cifra:'_');
      cs.forEach((d,i)=>{ const bx=x0+44+i*26; ctx.fillStyle=d==='_'?'rgba(59,38,24,.15)':'#2D7D7B'; rr(bx,y-16,22,20,5); ctx.fill(); ctx.fillStyle=d==='_'?'rgba(59,38,24,.45)':'#fff'; ctx.textAlign='center'; ctx.fillText(d==='_'?'?':d,bx+11,y); ctx.textAlign='left'; }); }
    else if(t==='var'){ const v=p; ctx.fillText('📦 '+String(v).slice(0,12)+' = '+String(runVars[v]??0).slice(0,8),x0+12,y); }
    else if(t==='por'){ ctx.fillText(J(p)+'🌀 '+(p.portal?'col '+Math.floor((p.portal.x+p.w/2)/T)+', fila '+(GH-1-Math.floor((p.portal.y+p.h-1)/T)):'sin portal'),x0+12,y); }
  });
}

// nube que se esfuma (Cielo): es la arena suelta de 30-solo.js dibujada como nube
function pwNube(x,y,c,r){
  const t=SOLO.cae[c+','+r]; if(t!=null){ x+=(Math.random()-.5)*3; ctx.globalAlpha=0.6; }
  if(!dibIlus(t!=null&&t-lt<12?'mec_nube_rota':'mec_nube',x-6,y-12,T+12,T+12)&&!dibIlus('adorno_cielo',x-4,y-6,T+8,T+8)){
    ctx.fillStyle='#fff'; ctx.strokeStyle='#9fb6cc'; ctx.lineWidth=2;
    for(const [a,b,rad] of [[10,22,10],[20,16,13],[30,22,10],[20,26,11]]){ circ(x+a,y+b,rad); ctx.fill(); }
    ctx.beginPath(); ctx.arc(x+20,y+16,13,Math.PI*1.1,Math.PI*1.9); ctx.stroke(); }
  ctx.globalAlpha=1; return true;
}
