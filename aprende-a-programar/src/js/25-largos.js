"use strict";
/* =========================================================
   CODE ISLAND · NIVELES LARGOS (tipo plataforma con cámara)
   - lv.long=true: un solo robot, la cámara lo sigue y las estrellas
     son bonus (no hacen falta para ganar).
   - '$' en el mapa = estación. lv.stations[k] (de izquierda a derecha):
       {blocks:[...], titulo, texto, pista}  → enseña bloques nuevos
       {}                                    → solo punto de control
     Al tocarla queda como punto de control. Si trae bloques nuevos, el
     juego se pausa, los bloques aparecen en la paleta y el alumno los
     programa; luego pulsa «▶ Seguir».
   - lv.inicio: bloques con los que empieza el nivel (antes de las estaciones).
   - store.est[lv.id]: cuántas estaciones ya abrió (se guarda entre clases).
   - 'Q' en el mapa: puerta parlante; se abre cuando un robot cerca «dice» algo.
   - Estación «idea»: {titulo,texto,pista} sin bloques → pausa para que el
     alumno cambie su programa (por ejemplo, correr = mover 9).
   - lv.zonas: tramos por columnas [de,a) con reglas propias (con r0/r1, solo
     mientras los pies están en las filas [r0,r1): un piso de un nivel vertical):
       dark (oscuro), lamp (oscuro sin cristales: linterna), laser (láseres
       siempre encendidos), sinTeclas (los «al presionar tecla» se apagan),
       congela (tormenta: ninguna tecla arranca algo nuevo; un «por siempre»
       que ya estaba corriendo sigue),
       roca:{speed,delay} (una roca gigante rueda desde 'de' hasta 'a'),
       aviso: texto que sale al entrar.
   - EST.auto=true (pruebas): las estaciones no pausan.
   ========================================================= */
const EST={auto:false,pausa:false,cp:{},list:[],q:[],run:-1,nuevos:[]};
function estAbiertas(lv){
  if(!lv||!lv.stations) return 0;
  if(store.teacher||store.done[lv.id]) return lv.stations.length;
  return Math.min(lv.stations.length,(store.est&&store.est[lv.id])||0);
}
// los bloques del nivel crecen con las estaciones abiertas
(function(){
  for(const lv of LEVELS) if(lv.stations){
    const todos=[...lv.blocks], ini=[...(lv.inicio||lv.newBlocks)], base=lv.explain;
    const bloqueadas=()=>lv.stations.slice(estAbiertas(lv)).flatMap(s=>s.blocks||[]);
    Object.defineProperty(lv,'blocks',{get(){const b=bloqueadas(); return todos.filter(t=>!b.includes(t));},configurable:true});
    Object.defineProperty(lv,'newBlocks',{get(){
      let k=estAbiertas(lv); while(k>0&&!(lv.stations[k-1].blocks||[]).length) k--;
      return k?[...lv.stations[k-1].blocks]:ini;},configurable:true});
    Object.defineProperty(lv,'explain',{get(){
      let k=estAbiertas(lv); while(k>0&&!((lv.stations[k-1].blocks||[]).length||lv.stations[k-1].titulo)) k--;
      const s=k?lv.stations[k-1]:null;
      return s?`<b>${s.titulo}</b> ${s.texto}<br><small>💡 ${s.pista}</small>`:base;},configurable:true});
  }
  for(const lv of LEVELS) if(lv.zonas) lv._base={dark:!!lv.dark,lamp:!!lv.lamp,laserAlways:!!lv.laserAlways,disabled:lv.disabled||null};
})();

/* --- zonas de un nivel largo --- */
const ZONA={actual:null,hechas:new Set()};
function zonaUpdate(){
  const lv=level; if(!lv||!lv.zonas||!players[0]) return;
  const p=players[0], c=(p.x+p.w/2)/T, b=lv._base;
  const pr=(p.y+p.h)/T;   // fila de los pies: con r0/r1 la zona es solo un piso (niveles verticales)
  const z=lv.zonas.find(z=>c>=z.de&&c<z.a&&(z.r0==null||(pr>=z.r0&&pr<z.r1)))||null;
  lv.dark=z&&(z.dark||z.lamp)?true:b.dark;
  lv.lamp=z&&z.lamp?true:b.lamp;
  lv.laserAlways=z&&z.laser?true:b.laserAlways;
  const antes=JSON.stringify(lv.disabled||null);
  lv.disabled=z&&z.sinTeclas?['tecla']:b.disabled;
  lv.sinTeclasNuevas=!!(z&&(z.congela||z.apagon));   // tormenta: las teclas no arrancan nada nuevo, pero lo que ya corre sigue
  // la tormenta es de cada robot: en un cooperativo cuenta dónde está cada uno (fase 4)
  for(const q of players){ const cq=(q.x+q.w/2)/T, rq=(q.y+q.h)/T;
    const zq=lv.zonas.find(z=>(z.congela||z.apagon)&&cq>=z.de&&cq<z.a&&(z.r0==null||(rq>=z.r0&&rq<z.r1))); q.congela=!!zq; q.apagon=!!(zq&&zq.apagon); }
  if(JSON.stringify(lv.disabled||null)!==antes&&typeof renderWorkspace==='function'&&!EST.auto) renderWorkspace();
  if(z!==ZONA.actual){ ZONA.actual=z; if(z&&z.aviso&&!EST.auto) toast(z.aviso); }
  // roca que rueda: aparece al entrar a su zona (una vez que la cruzas, ya no vuelve)
  if(z&&z.roca&&!chaser&&!ZONA.hechas.has(z)&&c>=z.de+0.5)
    chaser={x:(z.de-1)*T,speed:z.roca.speed*dif().vel,delay:z.roca.delay||40,t:0,R:58,zona:z};
}
function rocaFin(){
  const z=chaser.zona;
  if(chaser.x>=z.a*T||players.every(p=>p.x>z.a*T)){
    ZONA.hechas.add(z); burst(chaser.x-30,10*T-30,'#8e8e93',24,5); fxHumo(chaser.x-30,10*T-30); sfx('boom'); shakeAmt=6; chaser=null;
  }
}

/* --- carga (la llama loadWorld) --- */
function estCargar(lv){
  EST.list.sort((a,b)=>a.c-b.c).forEach((s,k)=>s.k=k);
  EST.run=-1; EST.pausa=false; ZONA.actual=null; ZONA.hechas=new Set();
  const k=EST.cp[lv.id];
  if(k!=null&&EST.list[k]&&players.length){
    const s=EST.list[k]; EST.run=k;
    for(const p of players){p.x=p.sx=s.c*T+7; p.y=p.sy=s.r*T+T-34;}
    camX=0; camY=0; updateCam(true);
  }
  zonaUpdate();
}
/* --- cada cuadro (la llama update) --- */
function estUpdate(){
  if(!level) return;
  if(EST.q.length) qUpdate();
  if(level.zonas) zonaUpdate();
  if(!EST.list.length) return;
  const p=players[0]; if(!p) return;
  for(const s of EST.list){
    if(s.k<=EST.run) continue;
    if(Math.abs((p.x+p.w/2)-(s.c*T+T/2))<T*0.8&&p.y+p.h>s.r*T-T&&p.y<s.r*T+T){ estLlegar(s); break; }
  }
}
function estLlegar(s){
  EST.run=s.k; EST.cp[level.id]=s.k;
  for(const p of players){p.sx=s.c*T+7; p.sy=s.r*T+T-34;}
  const st=level.stations[s.k]||{}, antes=estAbiertas(level);
  if(!store.est||typeof store.est!=='object') store.est={};
  if((store.est[level.id]||0)<s.k+1){store.est[level.id]=s.k+1; save();}
  sfx('power'); fxBrillo(s.c*T+T/2,s.r*T-10); burst(s.c*T+T/2,s.r*T,'#30d158',14,3);
  const nuevos=antes<=s.k?(st.blocks||[]):[];
  if(!nuevos.length&&st.titulo&&antes<=s.k){ renderMission(); if(!EST.auto&&!AV.on) estPausar(st,[]); return; }   // en la aventura no hay editor: no pausa
  if(!nuevos.length){ if(!EST.auto) toast('📍 ¡Punto de control! Si pierdes, vuelves aquí.'); return; }
  EST.nuevos=nuevos; renderPalette(); renderMission();   // la misión muestra el botón para volver a leer esta estación
  if(!EST.auto&&!AV.on) estPausar(st,nuevos); else if(AV.on) toast('📍 ¡Punto de control!');
}
function estPausar(st,nuevos){
  EST.pausa=true; EST.ultima=st; for(const k of [...keysDown]) releaseKey(k); updatePlayBtn();
  estModal(st,nuevos);
}
function estModal(st,nuevos){
  const chips=nuevos.map(t=>`<span class="chip" style="background:${CATS[DEFS[t].cat].color};color:#fff">${blockText(t)}</span>`).join(' ');
  const cab=nuevos.length?`<h3>🧩 ¡Bloque nuevo!</h3><p>${chips}</p>`:'<h3>💡 ¡Idea nueva!</h3>';
  const acc=nuevos.length?'Agrega el bloque a tu programa':'Cambia tu programa';
  const fin=EST.pausa?`El juego está en pausa. ${acc} y pulsa <b>▶ Seguir</b>.`:'';
  modal(`${cab}<p><b>${st.titulo||''}</b> ${st.texto||''}</p>${st.pista?`<p class="fnota">💡 ${st.pista}</p>`:''}<p class="fnota">${fin} 📖 Puedes volver a leer esto cuando quieras: toca la estación en el juego o «📖 Indicaciones» en la misión.</p>`,
    [[EST.pausa?'✏️ ¡A programar!':'Cerrar','big',()=>closeModal()]]);
}
/* volver a leer las indicaciones (pedido del profesor: solo salían una vez) */
function estLeidas(){ if(!level||!level.stations) return 0; return Math.min(level.stations.length,Math.max(EST.run+1,estAbiertas(level))); }
function estVer(k){ const st=level&&level.stations&&level.stations[k]; if(!st) return;
  if(playing&&!won&&!EST.pausa&&!AV.on){ EST.pausa=true; EST.ultima=st; EST.nuevos=st.blocks||[]; for(const q of [...keysDown]) releaseKey(q); updatePlayBtn(); }   // mientras lee, el juego espera
  estModal(st,st.blocks||[]); }
function estLista(){
  const n=estLeidas(), b=[];
  for(let k=0;k<n;k++){ const st=level.stations[k]; if(!(st.blocks||[]).length&&!st.titulo) continue;
    const nom=(st.titulo||'').replace(/<[^>]*>/g,'').replace(/\.$/,'')||blockText(st.blocks[0]);
    b.push(`<button type="button" class="pill est-ver" data-est="${k}">${(st.blocks||[]).length?'🧩':'💡'} ${nom}</button>`); }
  return b.length?`<div class="m-est">📖 Indicaciones: ${b.join(' ')}</div>`:'';
}
// tocar una estación ya alcanzada (o el aviso de pausa) abre otra vez sus indicaciones
canvas.addEventListener('click',ev=>{
  if(!level||!level.stations||!EST.list.length||(level.editor&&!playing)) return;
  const rc=canvas.getBoundingClientRect(), x=(ev.clientX-rc.left)/rc.width*W+camX, y=(ev.clientY-rc.top)/rc.height*H+camY, n=estLeidas();
  const s=EST.list.find(s=>s.k<n&&Math.abs(x-(s.c*T+T/2))<T*0.9&&y>s.r*T-2*T&&y<s.r*T+T+4&&((level.stations[s.k].blocks||[]).length||level.stations[s.k].titulo));
  if(s) return estVer(s.k);
  if(EST.pausa&&EST.ultima) estModal(EST.ultima,EST.nuevos);
});
function estSeguir(){ EST.pausa=false; EST.nuevos=[]; startPending=true; /* arranca los «al hacer clic en ▶» que se agregaron en la pausa */ updatePlayBtn(); if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }

/* --- puerta parlante 'Q' --- */
function qUpdate(){
  const habla=players.filter(p=>p.bubbleT>0&&p.bubble);
  if(!habla.length) return;
  for(const q of EST.q){
    if(grid[q.r][q.c]!=='Q') continue;
    if(habla.some(p=>Math.abs(p.x+p.w/2-(q.c*T+T/2))<T*3)){
      for(const o of EST.q) if(o.c===q.c&&grid[o.r][o.c]==='Q'){grid[o.r][o.c]='.'; burst(o.c*T+T/2,o.r*T+T/2,'#bf5af2',10,3);}
      sfx('door'); fxBrillo(q.c*T+T/2,q.r*T);
    }
  }
}
function qDraw(x,y,c,r){
  if(sprReady(spr('talk_door'))){ if(at(c,r-1)!=='Q'){ const n=at(c,r+1)==='Q'?2:1; drawSpr('talk_door',x,y+n*T-2*T,T,2*T);} return true; }
  ctx.fillStyle='#5e3aa8'; rr(x+4,y,T-8,T,6); ctx.fill();
  ctx.fillStyle='#8f6be8'; for(let k=0;k<3;k++){ctx.fillRect(x+9+k*9,y+3,4,T-6);}
  if(at(c,r-1)!=='Q'){ // arriba: un globo de diálogo que se mueve
    const b=Math.sin(frame*0.08)*2;
    ctx.fillStyle='#fff'; rr(x+4,y-26+b,32,20,8); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x+14,y-7+b); ctx.lineTo(x+20,y-7+b); ctx.lineTo(x+15,y-1+b); ctx.fill();
    ctx.fillStyle='#5e3aa8'; for(let k=0;k<3;k++){circ(x+12+k*8,y-16+b,2.2); ctx.fill();}
  }
  return true;
}

/* --- señales de las puertas (pedido del profesor): que se distinga a simple vista
   🔑 puerta con llave = candado dorado + cartel con la llave
   💬 puerta parlante  = brillo morado + globo «¡Háblame!» que se mueve
   (la puerta con código de Neón ya trae su cartel en 32-poderes.js) --- */
function puertasSenal(){
  if(!grid||!grid.length) return;
  const c0=Math.max(0,Math.floor(camX/T)-1), c1=Math.ceil((camX+W)/T)+1, r0=Math.max(0,Math.floor(camY/T)-1), r1=Math.min(grid.length-1,Math.ceil((camY+H)/T)+1);
  for(let r=r0;r<=r1;r++){ const fila=grid[r]; if(!fila) continue;
    for(let c=c0;c<=c1&&c<fila.length;c++){
      const ch=fila[c]; if((ch!=='D'&&ch!=='Q')||at(c,r-1)===ch) continue;
      let n=1; while(at(c,r+n)===ch) n++;
      const x=c*T, y=r*T, cx=x+T/2;
      if(ch==='D'){ const h=Math.max(2,n)*T, ly=y+h*0.5;   // candado dorado en la mitad de la puerta
        ctx.save(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(cx,ly-4,7,Math.PI,0); ctx.stroke();
        ctx.strokeStyle='#f2c230'; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(cx,ly-4,7,Math.PI,0); ctx.stroke();
        ctx.fillStyle='#f2c230'; rr(cx-11,ly-4,22,17,4); ctx.fill(); ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; rr(cx-11,ly-4,22,17,4); ctx.stroke();
        ctx.fillStyle='#3B2618'; circ(cx,ly+2,2.6); ctx.fill(); ctx.fillRect(cx-1,ly+2,2,6); ctx.restore();
        const by=y-(n>=2?32:34); cajaPapel(cx-24,by-8,48,36,10);
        if(!drawSpr('key',cx-27,by-17,54,54)){ ctx.font='800 14px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillStyle='#b8860b'; ctx.fillText('llave',cx,by+19); }
      } else { const h=(n>=2?2:Math.max(1,n))*T, top=y+n*T-Math.max(2*T,h), b=Math.sin(frame*0.08)*2.5, a=0.45+0.3*Math.sin(frame*0.1);
        ctx.save(); ctx.strokeStyle=`rgba(191,90,242,${a})`; ctx.lineWidth=5; rr(x+2,top+2,T-4,y+n*T-top-2,12); ctx.stroke(); ctx.restore();
        const bw=78, bx=cx-bw/2, by=top-34+b;   // globo de diálogo con colita
        ctx.save(); ctx.fillStyle='rgba(59,38,24,.9)'; rr(bx,by+3,bw,24,11); ctx.fill();
        ctx.fillStyle='#f6ecff'; rr(bx,by,bw,24,11); ctx.fill(); ctx.strokeStyle='#5e3aa8'; ctx.lineWidth=2.5; rr(bx,by,bw,24,11); ctx.stroke();
        ctx.fillStyle='#f6ecff'; ctx.beginPath(); ctx.moveTo(cx-7,by+22); ctx.lineTo(cx+3,by+22); ctx.lineTo(cx-4,by+32); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(cx-7,by+24); ctx.lineTo(cx-4,by+32); ctx.lineTo(cx+3,by+24); ctx.stroke();
        ctx.font='800 13px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillStyle='#5e3aa8'; ctx.fillText('¡Háblame!',cx,by+17); ctx.restore();
      }
    }
  }
}

/* --- dibujo de las estaciones y la pausa --- */
function estDraw(){
  zonaCarteles();
  for(const s of EST.list){
    const x=s.c*T+T/2, y=s.r*T+T;
    if(x<camX-2*T||x>camX+W+2*T||y<camY-T||y>camY+H+3*T) continue;   // fuera de la pantalla: no se dibuja (lag en niveles largos)
    const ok=s.k<=EST.run, st=(level.stations||[])[s.k]||{}, ense=(st.blocks||[]).length||st.titulo;
    const nom=ense?((st.blocks||[]).length?'station_block':'station_idea'):(ok?'checkpoint_on':'checkpoint_off');
    if(!ense&&typeof checkIlus==='function'&&checkIlus(x,y,ok)) continue;   // punto de control en acuarela
    if(drawSpr(nom,x-T/2,y-2*T,T,2*T)){
      if(ok&&ense){ctx.fillStyle='#30d158'; circ(x+12,y-2*T+6,9); ctx.fill(); ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui'; ctx.textAlign='center'; ctx.fillText('✓',x+12,y-2*T+10);}
      else if(ense){ctx.globalAlpha=0.35+0.35*Math.sin(frame*0.1); ctx.fillStyle='#ffd60a'; circ(x,y-2*T+12,18); ctx.fill(); ctx.globalAlpha=1;}
      continue;
    }
    ctx.fillStyle='#55627d'; rr(x-3,y-58,6,58,3); ctx.fill();
    ctx.fillStyle=ok?'#30d158':(ense?'#ff9f0a':'#8e8e93'); rr(x-15,y-78,30,24,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 15px system-ui'; ctx.textAlign='center';
    ctx.fillText(ok?'✓':(ense?((st.blocks||[]).length?'🧩':'💡'):'📍'),x,y-60);
    if(!ok&&ense){ctx.globalAlpha=0.5+0.5*Math.sin(frame*0.1); ctx.strokeStyle='#ffd60a'; ctx.lineWidth=3; rr(x-18,y-81,36,30,9); ctx.stroke(); ctx.globalAlpha=1;}
  }
}
// carteles antes de cada zona (oscuridad, láser fijo, campo magnético y roca)
function zonaCarteles(){
  if(!level||!level.zonas) return;
  for(const z of level.zonas){
    const nom=z.roca?'sign_boulder':(z.sinTeclas||z.congela||z.apagon)?'sign_magnet':z.laser?'sign_laser':z.lamp?'sign_dark':null;
    if(!nom||z.de<2) continue;
    const c=z.de-1; if(c*T<camX-2*T||c*T>camX+W+T) continue; let r=Math.floor(z.r0||0); while(r<GH-1&&!solidAt(c,r+1)) r++; if(solidAt(c,r)) continue;
    drawSpr(nom,c*T,(r+1)*T-2*T,T,2*T);
  }
}
function estOverlay(){
  if(!EST.pausa) return;
  ctx.fillStyle='rgba(20,20,40,.55)'; ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#fff'; ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText(EST.nuevos.length?'🧩 Agrega el bloque nuevo a tu programa':'💡 Cambia tu programa',W/2,H/2-8);
  ctx.font='16px system-ui'; ctx.fillText('y pulsa «▶ Seguir»',W/2,H/2+18);
  ctx.font='14px system-ui'; ctx.fillText('📖 Toca aquí para leer otra vez las indicaciones',W/2,H/2+44);
}
// el botón Jugar sirve para seguir cuando está en pausa
(function(){
  const play=$('btnPlay'), orig=play.onclick;
  play.onclick=e=>{ if(EST.pausa){estSeguir(); return;} orig(e); };
})();
// lv.reset (Nivel 1 y Nivel 2 de cada mundo): el robot empieza vacío y se vuelve a programar todo,
// para que de tanto repetirlo se lo aprendan (pedido del profesor).
// Solo al abrirlo desde el mapa o con «Siguiente» (las pruebas cargan la solución antes de openLevel).
function robotVacio(lv){ const R=robotOf(); R[0]=[]; if(store.code) store.code[lv.id]=[[],[],[]]; save(); }
/* Qué se guarda en «Mi robot» (pedido del profesor, diciembre 2026):
   - Nivel 1 y Nivel 2 de cada isla (reset:true): el robot empieza vacío y se programa todo;
     así lo nuevo de la isla se programa 2 veces.
   - Desde el primer cooperativo o el primer Solo (y jefe): todo lo programado se queda. */
function abrirNivel(lv,i){
  const profe=typeof PROFE!=='undefined'&&PROFE;
  if(lv&&lv.reset&&!profe){ robotVacio(lv); openLevel(lv,i); toast('🧹 '+etiquetaNivel(lv)+': tu robot empieza vacío. ¡Vuelve a programarlo!'); return; }
  openLevel(lv,i);
}
// al abrir un nivel desde el mapa se empieza desde el principio
function estAbrir(lv){ if(lv) EST.cp[lv.id]=null; EST.pausa=false; EST.nuevos=[]; }
