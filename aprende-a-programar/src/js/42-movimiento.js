"use strict";
/* =========================================================
   MOVIMIENTO VIVO (pedido del profesor, diciembre 2026: «se siente muy estático»)
   Animación hecha con código sobre los mismos dibujos: no cambia la física ni las pruebas,
   solo cómo se ven al dibujarlos (skill game-feel: estirar y aplastar, anticipación, rebote).
   - Jugador: respira quieto, se balancea al caminar, se inclina al correr, se estira al saltar,
     se aplasta al caer (con polvo), se encoge al darse la vuelta, deja estela en la embestida.
   - Jefes: respiran, caminan con paso pesado, se preparan (aplastan y estiran) al cambiar de ataque,
     se sacuden con un destello al recibir un golpe, retumban al caer y tiemblan mareados.
   - Enemigos: rebote al caminar, se encogen al voltearse y se aplastan al caer.
   Cada objeto guarda su estado en o._mv y se actualiza una vez por cuadro (frame).
   ========================================================= */
const MOV={on:true};
const movLim=(v,a,b)=>Math.max(a,Math.min(b,v));
function movEstado(o){
  let m=o._mv;
  if(!m) m=o._mv={f:frame,g:!!o.onGround,fac:o.facing??o.dir??1,vy:o.vy||0,st:o.state,inv:o.inv||0,px:o.x,land:0,landK:0,take:0,turn:0,ant:0,hit:0,mueve:false,polvo:0};
  if(m.f===frame) return m;
  const pasos=Math.max(1,Math.min(4,frame-m.f)); m.f=frame;
  for(const k of ['land','take','turn','ant','hit']) m[k]=Math.max(0,m[k]-pasos);
  const g=!!o.onGround, fac=o.facing??o.dir??1;
  if(!m.g&&g&&m.vy>2.5){ m.land=12; m.landK=movLim(m.vy/12,0.35,1); m.recienCae=true; } else m.recienCae=false;
  if(m.g&&!g&&(o.vy||0)<-2){ m.take=8; m.recienSalta=true; } else m.recienSalta=false;
  if(Math.sign(fac)!==Math.sign(m.fac)&&g) m.turn=6;
  if(o.state!==undefined&&o.state!==m.st){ m.ant=12; m.st=o.state; }
  if((o.inv||0)>m.inv&&(o.inv||0)>5) m.hit=14;
  m.mueve=Math.abs(o.x-m.px)>0.3; m.px=o.x;
  m.g=g; m.fac=fac; m.vy=o.vy||0; m.inv=o.inv||0;
  return m;
}
// transforma el lienzo alrededor de los pies (cx, fy): quien llama hace ctx.save() y ctx.restore()
function movTransformar(cx,fy,sx,sy,rot,ox,oy){
  ctx.translate(cx+(ox||0),fy+(oy||0)); if(rot) ctx.rotate(rot); ctx.scale(sx,sy); ctx.translate(-cx,-fy);
}
// polvo: nubecitas que salen de los pies (solo se ve; no toca nada del juego)
function movPolvo(x,y,n,lado,color){
  if(typeof parts==='undefined') return;
  for(let i=0;i<n;i++){ const d=lado||(i%2?1:-1); parts.push({x:x+(Math.random()-.5)*8,y:y-2,vx:d*(0.6+Math.random()*1.6),vy:-0.4-Math.random()*0.9,life:16+Math.random()*10,color:color||'rgba(160,130,95,.75)',size:2.5+Math.random()*2.5}); }
}
function movColorPolvo(){
  const k=typeof theme!=='undefined'&&theme&&theme.kind;
  return k==='hielo'?'rgba(235,245,255,.9)':k==='desierto'?'rgba(222,186,120,.85)':k==='neon'?'rgba(120,230,255,.7)':k==='cielo'?'rgba(255,255,255,.9)':'rgba(160,130,95,.75)';
}

/* --- jugador --- */
function movJugador(p,pose,cx,fy){
  if(!MOV.on) return;
  const m=movEstado(p), fac=p.facing<0?-1:1;
  let sx=1, sy=1, rot=0, oy=0;
  const v=Math.abs(p.vx||0);
  if(m.recienCae) movPolvo(cx,fy,Math.round(3+m.landK*5),0,movColorPolvo());
  if(m.recienSalta) movPolvo(cx,fy,3,0,movColorPolvo());
  if(pose==='happy'){ oy=-Math.abs(Math.sin(frame*0.18))*6; sy=1+Math.sin(frame*0.36)*0.04; }
  else if(pose==='hurt'){ rot=Math.sin(frame*0.7)*0.12; }
  else if(/^(climb|rope)$/.test(pose)){ rot=Math.sin(frame*0.2)*0.04; }
  else if(p.onGround){
    if(pose==='dash'){ rot=fac*0.14; sx=1.1; sy=0.92; }
    else if(p.moving&&v>0.5){
      const corre=v>6, t=(p.walkT||0)*(corre?0.55:0.45);
      oy=-Math.abs(Math.sin(t))*(corre?2.6:1.8);
      rot=fac*(corre?0.08:0.035)+Math.sin(t)*0.02;
      if(corre&&frame%9===0) movPolvo(cx-fac*8,fy,1,-fac,movColorPolvo());
    } else if(!p.crouch){ const s=Math.sin(frame*0.07+p.i*1.7)*0.022; sy=1+s; sx=1-s*0.8; }
  } else {
    const vy=p.vy||0;
    if(pose==='glide'){ rot=Math.sin(frame*0.09)*0.07; oy=Math.sin(frame*0.12)*1.5; }
    else if(vy<0){ const k=movLim(-vy/14,0,1); sy=1+0.13*k; sx=1-0.09*k; rot=fac*movLim(v/60,0,0.08); }
    else { const k=movLim(vy/14,0,1); sy=1+0.07*k; sx=1-0.05*k; rot=-fac*0.04*k; }
  }
  if(m.take){ const t=m.take/8; sy*=1+0.16*t; sx*=1-0.11*t; }
  if(m.land){ const t=m.land/12, e=Math.sin((1-t)*Math.PI*1.5)*t;   // aplasta y rebota un poquito
    const q=m.landK*0.2*(t>0.6?(t-0.6)/0.4:0)+m.landK*0.08*e; sy*=1-q; sx*=1+q; }
  if(m.turn){ const t=m.turn/6; sx*=1-0.3*Math.sin(t*Math.PI); }
  // reaparece (después de apagarse): crece desde pequeño con un rebotito
  if(p.inv>76&&playing){ const t=(p.inv-76)/14, e=1-t; const s=e<0.7?0.5+e/0.7*0.62:1.12-(e-0.7)/0.3*0.12; sx*=s; sy*=s; }
  movTransformar(cx,fy,sx,sy,rot,0,oy);
}
// estela de la embestida: copias transparentes del dibujo detrás del robot
function movEstela(p,pose,im,x,y,w,h){
  if(!MOV.on||pose!=='dash'||!im) return;
  const fac=p.facing<0?-1:1;
  for(let k=3;k>=1;k--){
    ctx.save(); ctx.globalAlpha=0.12*(4-k);
    const dx=x-fac*k*11;
    if(fac<0){ ctx.translate(dx+w,y); ctx.scale(-1,1); ctx.drawImage(im,0,0,w,h); } else ctx.drawImage(im,dx,y,w,h);
    ctx.restore();
  }
}

/* --- jefes --- */
const MOV_VUELA=new Set(['murcielago','tormenta']);
const MOV_ATAQUE=/^(charge|prep|dive|warn|jump|shoot|throw|bombs|lanza|rueda|bola|embiste|ataque|rayo|sube|baja|carga)/;
function movJefe(B,cx,fy){
  if(!MOV.on||!B) return;
  const m=movEstado(B);
  let sx=1, sy=1, rot=0, ox=0, oy=0;
  if(m.recienCae&&!MOV_VUELA.has(B.kind)){ movPolvo(cx-B.w*0.35,fy,5,-1,movColorPolvo()); movPolvo(cx+B.w*0.35,fy,5,1,movColorPolvo()); if(typeof shakeAmt!=='undefined') shakeAmt=Math.max(shakeAmt,2.5+m.landK*3); }
  const st=String(B.state||''), mareado=/dizzy|stunned|open|fall/.test(st);
  if(st==='dead'){ const t=movLim((B.t||0)/60,0,1); sx=1-0.25*t; sy=1-0.35*t; rot=Math.sin(frame*0.5)*0.1*(1-t); }
  else if(mareado){ rot=Math.sin(frame*0.22)*0.08; const s=Math.sin(frame*0.11)*0.04; sx=1+s; sy=1-s; }
  else if(MOV_VUELA.has(B.kind)){ oy=Math.sin(frame*0.08)*5; rot=Math.sin(frame*0.05)*0.05; }
  else if(m.mueve&&B.onGround!==false){ const t=frame*0.22; oy=-Math.abs(Math.sin(t))*4; rot=Math.sin(t)*0.045; sy=1-Math.abs(Math.cos(t))*0.03; }
  else if(B.onGround===false){ const vy=B.vy||0, k=movLim(Math.abs(vy)/12,0,1); if(vy<0){ sy=1+0.12*k; sx=1-0.08*k; } else { sy=1+0.05*k; sx=1-0.04*k; } }
  else { const s=Math.sin(frame*0.05)*0.03; sy=1+s; sx=1-s*0.7; }
  // avisos antes de atacar (también ayudan al alumno a «leer» al jefe)
  const dir=(B.dir||(players[0]&&players[0].x>cx?1:-1))>0?1:-1;
  if(B.kind==='slime'&&st==='idle'){ const lim=B.hp<=2?35:55, r=movLim(((B.t||0)-(lim-20))/20,0,1); if(r>0){ sy*=1-0.17*r; sx*=1+0.13*r; ox+=Math.sin(frame*1.7)*1.6*r; } }
  if(st==='prep'){ const r=movLim((B.t||0)/38,0,1); rot=-dir*0.11*r; sy*=1-0.07*r; ox+=Math.sin(frame*1.9)*2*r-dir*4*r; }
  if(st==='warn'){ ox+=Math.sin(frame*2.1)*2.5; }
  if(/^(charge|dive)$/.test(st)){ rot=(B.vx?Math.sign(B.vx):dir)*0.12; movRayas(B,cx,fy); if(frame%3===0&&st==='charge') movPolvo(cx-dir*B.w*0.4,fy,1,-dir,movColorPolvo()); }
  if(B.tiroLt!=null&&typeof lt!=='undefined'&&lt-B.tiroLt>=0&&lt-B.tiroLt<8){ const r=1-(lt-B.tiroLt)/8; ox-=dir*5*r; sx*=1+0.05*r; sy*=1-0.04*r; }
  // anticipación al empezar un ataque: se agacha (aplasta) y luego se estira (el salto ya se estira solo en el aire)
  if(m.ant&&st!=='jump'&&MOV_ATAQUE.test(st)){ const t=1-m.ant/12, q=t<0.5?-Math.sin(t*2*Math.PI)*0.14:Math.sin((t-0.5)*2*Math.PI)*0.1; sy*=1+q; sx*=1-q*0.8; }
  if(m.land&&!MOV_VUELA.has(B.kind)){ const t=m.land/12, q=m.landK*0.22*t; sy*=1-q; sx*=1+q; }
  // golpe: se aplasta, tiembla de lado y destella
  if(m.hit){ const t=m.hit/14; sx*=1+0.14*t; sy*=1-0.14*t; ox=Math.sin(frame*2.3)*5*t; if(m.hit>9) movDestello(true); }
  movTransformar(cx,fy,sx,sy,rot,ox,oy);
}
// rayas de velocidad detrás de un jefe que embiste o se lanza en picada (se dibujan antes de transformar)
function movRayas(B,cx,fy){
  const d=B.vx?Math.sign(B.vx):(B.dir>0?1:-1), x0=d>0?B.x:B.x+B.w;
  ctx.save(); ctx.strokeStyle='rgba(59,38,24,.35)'; ctx.lineCap='round'; ctx.lineWidth=3;
  for(let k=0;k<4;k++){ const y=B.y+B.h*(0.2+k*0.2)+Math.sin(frame*0.9+k)*3, l=18+((frame*7+k*13)%20);
    ctx.beginPath(); ctx.moveTo(x0-d*(6+k*3),y); ctx.lineTo(x0-d*(6+k*3+l),y); ctx.stroke(); }
  ctx.restore();
}
// destello blanco del golpe (si el navegador tiene filtros en el lienzo)
function movDestello(on){ try{ if('filter' in ctx) ctx.filter=on?'brightness(1.9) saturate(.6)':'none'; }catch(e){} }

/* --- enemigos --- */
function movEnemigo(e,cx,fy,vuela){
  if(!MOV.on) return;
  if(!e.alive){ const t=movLim((e.deadT||0)/24,0,1); movTransformar(cx,fy,1+0.35*(1-t),Math.max(0.25,0.4+0.6*t),0,0,0); return; }   // se apaga: se aplasta y se desinfla
  const m=movEstado(e);
  let sx=1, sy=1, rot=0, oy=0;
  if(m.recienCae&&!vuela) movPolvo(cx,fy,3,0,movColorPolvo());
  if(!vuela&&m.mueve&&e.onGround!==false){ const t=frame*0.3+(e.hx||e.x*0.05); oy=-Math.abs(Math.sin(t))*2; rot=Math.sin(t)*0.06; }
  if(m.land&&!vuela){ const q=0.22*m.land/12*m.landK; sy*=1-q; sx*=1+q; }
  if(m.turn){ const t=m.turn/6; sx*=1-0.35*Math.sin(t*Math.PI); }
  movTransformar(cx,fy,sx,sy,rot,0,oy);
}
