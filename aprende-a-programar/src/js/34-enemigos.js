"use strict";
/* ============================================================
   ENEMIGOS NUEVOS (8.º Code Island): uno por mundo, cada uno con su habilidad.
   En el mapa van con la letra 'G' («enemigo del mundo»): el tipo sale del mundo del nivel.
     pradera  abeja       vuela en ondas de lado a lado
     cueva    murcielago  cuelga del techo y baja en picada cuando pasas debajo
     hielo    pinguino    camina despacio y, si te ve delante, se desliza muy rápido
     fabrica  torreta     no se mueve: avisa parpadeando y lanza una chispa recta
     desierto escorpion   escondido en la arena; sale cuando te acercas y te persigue
     neon     dron        te sigue volando, pero no se aleja de su casa
     cielo    pajaro      patrulla en el aire y se lanza en picada si pasas debajo
   Sin violencia: como el slime, se apagan con «pegar» y se congelan con un orbe.
   Se guardan en `enemies` con `kind`: el golpe, el orbe y el sensor «¿slime cerca?» los tratan igual.
   ENE_PUESTOS pone los enemigos en los niveles al cargar (así los mapas viejos no se reescriben).
   ============================================================ */
const ENE_DE_MUNDO={pradera:'abeja',cueva:'murcielago',hielo:'pinguino',fabrica:'torreta',desierto:'escorpion',neon:'dron',cielo:'pajaro'};
const ENE_TAM={abeja:[28,22],murcielago:[30,20],pinguino:[28,32],torreta:[30,32],escorpion:[34,22],dron:[30,24],pajaro:[30,22],mini:[26,32]};
const ENE_NOMBRE={abeja:'Abeja',murcielago:'Murciélago',pinguino:'Pingüino',torreta:'Torreta',escorpion:'Escorpión',dron:'Dron',pajaro:'Pájaro'};

function eneNuevo(c,r,lv){
  const kind=ENE_DE_MUNDO[lv.world]||'abeja', [w,h]=ENE_TAM[kind];
  const e={kind,x:c*T+(T-w)/2,y:r*T+T-h,w,h,vy:0,vx:0,dir:lv.enemyDir||-1,alive:true,deadT:0,onGround:false,t:(c*37)%90,st:'',hx:0,hy:0};
  if(kind==='murcielago') e.y=r*T+2;   // cuelga del techo de su casilla
  if(kind==='abeja'||kind==='dron'||kind==='pajaro') e.y=r*T+(T-h)/2;
  e.hx=e.x; e.hy=e.y; return e;
}

const eneVel=()=>(typeof dif==='function'?dif().vel:1);
const eneCerca=(e,dx,dy)=>players.find(p=>Math.abs(p.x+p.w/2-(e.x+e.w/2))<dx&&Math.abs(p.y+p.h/2-(e.y+e.h/2))<dy);
function eneToca(e){ for(const p of players) if(overlap({x:p.x+3,y:p.y+4,w:p.w-6,h:p.h-4},{x:e.x+3,y:e.y+3,w:e.w-6,h:e.h-5})){
  if(!e.roba){ killPlayer(p,'slime'); continue; }
  if(p.inv>0) continue;   // dron de la Máquina Arcade: no apaga, se lleva energía
  p.energia=Math.max(0,(p.energia||0)-25); p.inv=40; e.alive=false; e.deadT=24; p.bubble='¡Me quitó energía! ⚡-25'; p.bubbleT=80; sfx('hurt'); burst(e.x+e.w/2,e.y+e.h/2,'#64d2ff',14,3); } }
function eneCamina(e,v){   // como el slime: gira en paredes y bordes
  e.vy=Math.min(e.vy+0.6,14); moveY(e,e.vy);
  const bump=moveX(e,e.dir*v);
  const ac=Math.floor((e.dir>0?e.x+e.w+2:e.x-2)/T), ar=Math.floor((e.y+e.h+4)/T);
  if(bump||(e.onGround&&!solidAt(ac,ar))){ e.dir*=-1; return true; } return false;
}

// una vez por cuadro por enemigo nuevo (la llama el motor; los congelados no llegan aquí)
function eneTick(e){
  const v=eneVel(); e.t++;
  switch(e.kind){
    case 'mini': { eneCamina(e,1.1*v); const p=eneCerca(e,6*T,T); if(p&&e.t%50===0) e.dir=Math.sign(p.x-e.x)||e.dir; eneToca(e); break; }   // copia pequeña del Robot de pruebas
    case 'abeja': {
      if(moveX(e,e.dir*1.3*v)||Math.abs(e.x-e.hx)>3*T&&Math.sign(e.x-e.hx)===e.dir) e.dir*=-1;
      e.y=e.hy+Math.sin(e.t*0.07)*16; eneToca(e); break; }
    case 'murcielago': {
      if(e.st===''){ const p=players.find(p=>Math.abs(p.x+p.w/2-(e.x+e.w/2))<2.2*T&&p.y>e.y&&p.y-e.y<9*T);
        if(p){ e.st='baja'; e.ty=Math.min(p.y+p.h/2-e.h/2,e.hy+9*T); e.dir=Math.sign(p.x-e.x)||1; } }
      else if(e.st==='baja'){ e.x+=e.dir*1.2*v; e.y+=3.2*v; if(e.y>=e.ty||rectSolid(e.x,e.y,e.w,e.h)){ e.st='sube'; } }
      else if(e.st==='sube'){ e.x+=(e.hx-e.x)*0.06; e.y-=2*v; if(e.y<=e.hy){ e.y=e.hy; e.x=e.hx; e.st='espera'; e.t=0; } }
      else if(e.st==='espera'&&e.t>70) e.st='';
      eneToca(e); break; }
    case 'pinguino': {
      if(e.st==='desliza'){ if(eneCamina(e,3.6*v)){ e.st='para'; e.t=0; } }
      else if(e.st==='para'){ eneCamina(e,0); if(e.t>45) e.st=''; }
      else { eneCamina(e,0.7*v);
        const p=players.find(p=>Math.abs(p.y+p.h-(e.y+e.h))<T*0.8&&Math.sign(p.x-e.x)===e.dir&&Math.abs(p.x-e.x)<5*T);
        if(p&&e.onGround){ e.st='desliza'; e.t=0; } }
      eneToca(e); break; }
    case 'torreta': {
      e.vy=Math.min(e.vy+0.6,14); moveY(e,e.vy);
      const p=eneCerca(e,8*T,1.2*T), cada=Math.round(150/v);
      if(p) e.dir=Math.sign(p.x-e.x)||e.dir;
      if(!p){ e.visto=false; } else if(!e.visto){ e.visto=true; e.t=0; }   // al verte espera un poco antes de avisar
      if(e.st===''){ if(p&&e.t>Math.min(cada,45)&&(e.disparos||0)===0||p&&e.t>cada){ e.st='avisa'; e.t=0; } }
      else if(e.st==='avisa'&&e.t>=30){ shots.push({x:e.x+e.w/2+e.dir*18,y:e.y+12,vx:e.dir*3.2*v,vy:0,g:0,r:7,kind:'orb'}); e.disparos=(e.disparos||0)+1; sfx('hit'); e.st=''; e.t=0; }
      eneToca(e); break; }
    case 'escorpion': {
      if(e.st===''||e.st==='espera'){ e.vy=Math.min(e.vy+0.6,14); moveY(e,e.vy);
        if(e.st==='espera'&&e.t<60) break; e.st='';
        if(eneCerca(e,2.6*T,T)){ e.st='sale'; e.t=0; burst(e.x+e.w/2,e.y+e.h,'#d9a55a',10,2); } break; }   // escondido: no hace daño
      if(e.st==='sale'){ e.vy=Math.min(e.vy+0.6,14); moveY(e,e.vy); if(e.t>18){ e.st='caza'; e.t=0; } break; }
      if(e.st==='caza'){ const p=eneCerca(e,8*T,1.5*T); if(p) e.dir=Math.sign(p.x-e.x)||e.dir; eneCamina(e,1.5*v); eneToca(e);
        if(e.t>160){ e.st='entra'; e.t=0; } break; }
      if(e.st==='entra'){ e.vy=Math.min(e.vy+0.6,14); moveY(e,e.vy); if(e.t>18){ e.st='espera'; e.t=0; burst(e.x+e.w/2,e.y+e.h,'#d9a55a',10,2); } }
      break; }
    case 'dron': {
      const p=players.find(p=>Math.hypot(p.x-e.hx,p.y-e.hy)<5*T);
      const tx=p?p.x+p.w/2-e.w/2:e.hx, ty=p?p.y-6:e.hy, s=(p?1.05:1.4)*v;
      const dx=tx-e.x, dy=ty-e.y;
      if(Math.abs(dx)>1){ e.dir=Math.sign(dx); moveX(e,Math.max(-s,Math.min(s,dx))); }
      if(Math.abs(dy)>1){ const yy=Math.max(-s,Math.min(s,dy)); if(!rectSolid(e.x,e.y+yy,e.w,e.h)) e.y+=yy; }
      eneToca(e); break; }
    case 'pajaro': {
      if(e.st===''){ if(moveX(e,e.dir*1.5*v)||Math.abs(e.x-e.hx)>4*T&&Math.sign(e.x-e.hx)===e.dir) e.dir*=-1;
        e.y=e.hy+Math.sin(e.t*0.05)*5;
        const p=players.find(p=>p.y>e.y+T&&p.y-e.y<6*T&&Math.abs(p.x+p.w/2-(e.x+e.w/2+e.dir*T))<0.9*T);
        if(p){ e.st='picada'; e.ty=Math.min(p.y,e.hy+6*T); } }
      else if(e.st==='picada'){ e.x+=e.dir*2.2*v; e.y+=4*v; if(e.y>=e.ty||rectSolid(e.x,e.y,e.w,e.h)) e.st='sube'; }
      else if(e.st==='sube'){ moveX(e,e.dir*1.5*v); e.y-=2.2*v; if(e.y<=e.hy){ e.y=e.hy; e.st=''; } }
      eneToca(e); break; }
  }
  if(e.y>WH+40) e.alive=false;
}

/* --- dibujo en código (acuarela con tinta café, como el resto del juego) --- */
const ENE_TINTA='#3B2618';
function eneOjo(x,y,r,mira){ ctx.fillStyle='#fff'; circ(x,y,r); ctx.fill(); ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=1.5; ctx.stroke(); ctx.fillStyle=ENE_TINTA; circ(x+mira*r*0.35,y,r*0.5); ctx.fill(); }
function eneElipse(x,y,rx,ry,fill){ ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2.2; ctx.stroke(); }
// acuarela del encargo 11 (ene_<tipo>_<pose>, 120×100, miran a la derecha); sin dibujo sigue el de código
const ENE_APAGADO={abeja:'apagada',torreta:'apagada'};
function eneIlus(e){
  const k=e.kind, d=e.dir>0?1:-1, f=frame+e.hx, pose=(n)=>'ene_'+k+'_'+n;
  let n;
  if(!e.alive) n=k==='mini'?'tal_npc_apagado':pose(ENE_APAGADO[k]||'apagado');
  else switch(k){
    case 'abeja': case 'dron': n=pose(Math.floor(f/6)%2?'vuela2':'vuela1'); break;
    case 'murcielago': n=pose(e.st===''||e.st==='espera'?'cuelga':e.st==='baja'&&typeof listoIl==='function'&&listoIl('ene_murcielago_picada')?'picada':'vuela'); break;   // picada: encargo 19
    case 'pinguino': n=pose(e.st==='desliza'?'desliza':'camina'); break;
    case 'torreta': n=pose(e.st==='avisa'&&frame%8<4?'aviso':'quieta'); break;
    case 'escorpion': n=pose(e.st==='caza'||e.st==='sale'||e.st==='entra'?'camina':'escondido'); break;
    case 'pajaro': n=pose(e.st==='picada'?'picada':'vuela'); break;
    case 'mini': n=Math.floor(f/8)%2?'tal_npc_caminar2':'tal_npc_caminar'; break;
  }
  if(e.alive&&n&&/_(camina|vuela)$/.test(n)&&typeof alterna==='function') n=alterna(n,n+'2',k==='murcielago'||k==='pajaro'?6:8,f);   // pasos y aleteo (encargo 17)
  const im=n&&imgIlus(n); if(!im) return false;
  const W=56, H=W*im.height/im.width, cx=e.x+e.w/2;
  let y;
  if(k==='murcielago'&&(e.st===''||e.st==='espera')&&e.alive) y=e.y-4;               // cuelga del techo
  else if(k==='abeja'||k==='dron'||k==='pajaro'||k==='murcielago') y=e.y+e.h/2-H/2;  // vuela: centrado
  else y=e.y+e.h-H*0.97+2;                                                              // camina: pies en el piso
  ctx.save();
  if(!e.alive) ctx.globalAlpha=Math.max(0,e.deadT/24);
  if(typeof movEnemigo==='function'&&!(k==='escorpion'&&(e.st==='sale'||e.st==='entra'))) movEnemigo(e,cx,e.y+e.h,k==='abeja'||k==='dron'||k==='pajaro'||k==='murcielago');
  if(k==='escorpion'&&(e.st==='sale'||e.st==='entra')){ const s=e.st==='sale'?e.t/18:1-e.t/18; ctx.translate(0,(e.y+e.h)*(1-s)); ctx.scale(1,Math.max(0.05,s)); }
  if(k==='abeja'&&e.alive) y+=Math.sin(f*0.3)*1.5;
  if(d<0){ ctx.translate(cx,0); ctx.scale(-1,1); ctx.translate(-cx,0); }
  ctx.drawImage(im,cx-W/2,y,W,H);
  ctx.restore(); return true;
}
function eneDraw(e){
  if(!e.alive&&e.deadT<=0) return true;
  if(typeof imgIlus==='function'&&eneIlus(e)) return true;
  if(!e.alive){ if(e.deadT<=0) return true; ctx.globalAlpha=e.deadT/24; }
  const cx=e.x+e.w/2, cy=e.y+e.h/2, d=e.dir>0?1:-1, f=frame+e.hx;
  ctx.save(); ctx.lineJoin='round'; ctx.lineCap='round';
  switch(e.kind){
    case 'abeja': {
      const al=Math.sin(f*0.9)*5;
      ctx.fillStyle='rgba(220,240,255,.85)'; ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.ellipse(cx-3*d,cy-10,7,9+al*0.3,-0.4*d,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx+4*d,cy-11,6,8-al*0.3,0.3*d,0,Math.PI*2); ctx.fill(); ctx.stroke();
      eneElipse(cx,cy+1,13,10,'#ffce3d');
      ctx.fillStyle=ENE_TINTA; ctx.fillRect(cx-4,cy-8,4,18); ctx.fillRect(cx+3,cy-8,3,18);
      ctx.beginPath(); ctx.moveTo(cx-13*d,cy+1); ctx.lineTo(cx-19*d,cy+3); ctx.lineTo(cx-13*d,cy+5); ctx.fill();
      eneOjo(cx+8*d,cy-1,3.5,d); break; }
    case 'murcielago': {
      const cuelga=e.st===''||e.st==='espera', al=cuelga?0:Math.sin(f*0.6)*8;
      ctx.fillStyle='#5b4a7a'; ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2;
      for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(cx+s*6,cy); ctx.quadraticCurveTo(cx+s*18,cy-12-al,cx+s*(cuelga?10:22),cy+(cuelga?8:2-al)); ctx.quadraticCurveTo(cx+s*14,cy+4,cx+s*6,cy+6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      eneElipse(cx,cy+2,8,9,'#6d5a92');
      ctx.fillStyle='#6d5a92'; ctx.beginPath(); ctx.moveTo(cx-7,cy-4); ctx.lineTo(cx-5,cy-12); ctx.lineTo(cx-2,cy-5); ctx.moveTo(cx+7,cy-4); ctx.lineTo(cx+5,cy-12); ctx.lineTo(cx+2,cy-5); ctx.fill(); ctx.stroke();
      if(cuelga&&e.st===''){ ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(cx-5,cy+1); ctx.lineTo(cx-1,cy+1); ctx.moveTo(cx+1,cy+1); ctx.lineTo(cx+5,cy+1); ctx.stroke(); }
      else { ctx.fillStyle='#ffd60a'; circ(cx-3.5,cy,2.4); ctx.fill(); circ(cx+3.5,cy,2.4); ctx.fill(); }
      break; }
    case 'pinguino': {
      const des=e.st==='desliza';
      ctx.translate(cx,e.y+e.h); if(des) ctx.rotate(d*1.2);
      eneElipse(0,-15,12,16,'#34405a'); eneElipse(2*d,-13,8,12,'#f6f3ea');
      ctx.fillStyle='#ff9f0a'; ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(8*d,-22); ctx.lineTo(16*d,-20); ctx.lineTo(8*d,-18); ctx.closePath(); ctx.fill(); ctx.stroke();
      if(!des){ ctx.beginPath(); ctx.ellipse(-5,-1,5,2.5,0,0,Math.PI*2); ctx.ellipse(5,-1,5,2.5,0,0,Math.PI*2); ctx.fill(); }
      eneOjo(5*d,-24,3,d); break; }
    case 'torreta': {
      const avisa=e.st==='avisa'&&frame%8<4;
      ctx.fillStyle='#8a8f99'; ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2.2;
      ctx.beginPath(); ctx.moveTo(e.x+2,e.y+e.h); ctx.lineTo(e.x+6,e.y+e.h-10); ctx.lineTo(e.x+e.w-6,e.y+e.h-10); ctx.lineTo(e.x+e.w-2,e.y+e.h); ctx.closePath(); ctx.fill(); ctx.stroke();
      eneElipse(cx,e.y+13,12,11,'#b7bcc6');
      ctx.fillStyle='#6b7280'; ctx.fillRect(cx+d*8-(d<0?12:0),e.y+9,12,7); ctx.strokeRect(cx+d*8-(d<0?12:0),e.y+9,12,7);
      ctx.fillStyle=avisa?'#ff453a':'#64d2ff'; circ(cx,e.y+12,4.5); ctx.fill(); ctx.stroke();
      if(avisa){ ctx.fillStyle='rgba(255,69,58,.25)'; circ(cx,e.y+12,10); ctx.fill(); }
      break; }
    case 'escorpion': {
      const fuera=e.st==='caza'||e.st==='sale'||e.st==='entra', k=e.st==='sale'?e.t/18:e.st==='entra'?1-e.t/18:1;
      if(!fuera){ ctx.fillStyle='#d9a55a'; ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=1.8; ctx.beginPath(); ctx.ellipse(cx,e.y+e.h,16,6,0,Math.PI,0); ctx.fill(); ctx.stroke();
        const s=Math.sin(f*0.15)*2; ctx.strokeStyle='#8a4b25'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(cx+4,e.y+e.h-4); ctx.quadraticCurveTo(cx+10,e.y+e.h-12+s,cx+6,e.y+e.h-15+s); ctx.stroke(); break; }
      ctx.translate(cx,e.y+e.h); ctx.scale(1,k); ctx.translate(-cx,-(e.y+e.h));
      ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2; const pa=Math.sin(f*0.4)*2;
      for(let i=-1;i<=1;i++){ ctx.beginPath(); ctx.moveTo(cx+i*6,cy+4); ctx.lineTo(cx+i*6-4,e.y+e.h+pa*(i%2?1:-1)); ctx.stroke(); }
      ctx.fillStyle='#c0692f'; ctx.beginPath(); ctx.moveTo(cx-10*d,cy+2); ctx.quadraticCurveTo(cx-22*d,cy-12,cx-12*d,cy-16); ctx.lineWidth=5; ctx.strokeStyle='#c0692f'; ctx.stroke();
      ctx.lineWidth=2; ctx.strokeStyle=ENE_TINTA; ctx.beginPath(); ctx.moveTo(cx-12*d,cy-16); ctx.lineTo(cx-8*d,cy-14); ctx.stroke();
      eneElipse(cx,cy+3,13,7,'#c0692f');
      eneElipse(cx+16*d,cy+1,5,4,'#d47a3b'); eneOjo(cx+7*d,cy,2.6,d); break; }
    case 'dron': {
      ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2;
      for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(cx+s*6,cy-4); ctx.lineTo(cx+s*12,cy-10); ctx.stroke();
        ctx.fillStyle='rgba(190,240,255,.75)'; ctx.beginPath(); ctx.ellipse(cx+s*12,cy-11,frame%4<2?10:4,2.5,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); }
      eneElipse(cx,cy+1,13,9,'#7a5cc4');
      ctx.fillStyle='#1e1736'; ctx.beginPath(); ctx.ellipse(cx+3*d,cy,7,4.5,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#ff5fd2'; circ(cx+5*d,cy,2.4); ctx.fill();
      ctx.fillStyle=frame%30<15?'#64ffda':'#ff5fd2'; circ(cx,cy-9,2); ctx.fill(); break; }
    case 'pajaro': {
      const pic=e.st==='picada', al=pic?-6:Math.sin(f*0.35)*7;
      ctx.translate(cx,cy); if(pic) ctx.rotate(d*0.6); ctx.translate(-cx,-cy);
      eneElipse(cx,cy+2,13,9,'#e8eef7');
      ctx.fillStyle='#bcd3ee'; ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-2*d,cy); ctx.quadraticCurveTo(cx-8*d,cy-14-al,cx-16*d,cy-6-al); ctx.quadraticCurveTo(cx-8*d,cy+2,cx-2*d,cy+4); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#ffb340'; ctx.beginPath(); ctx.moveTo(cx+12*d,cy-1); ctx.lineTo(cx+19*d,cy+1); ctx.lineTo(cx+12*d,cy+4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#bcd3ee'; ctx.beginPath(); ctx.moveTo(cx-12*d,cy+2); ctx.lineTo(cx-19*d,cy-2); ctx.lineTo(cx-18*d,cy+6); ctx.closePath(); ctx.fill(); ctx.stroke();
      eneOjo(cx+6*d,cy-2,3,d);
      if(pic){ ctx.strokeStyle=ENE_TINTA; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx+2*d,cy-7); ctx.lineTo(cx+9*d,cy-5); ctx.stroke(); }
      break; }
  }
  ctx.restore(); ctx.globalAlpha=1; return true;
}

/* --- dónde va cada enemigo nuevo (columna, fila) --- */
const ENE_PUESTOS={   // Nivel 1 y Nivel 2 de cada mundo (sus grabaciones ya los golpean o los esquivan)
  p1:[[53,8],[82,8]],
  p2:[[40,8],[73,8],[106,8]],
  ca:[[78,1],[120,1]],
  cb:[[38,1],[71,1],[102,1]],
  ha:[[79,3],[115,9]],
  hb:[[37,9],[68,3],[99,7]],
  fa:[[68,9],[139,9]],
  fb:[[42,3],[77,9],[112,9]],
  da:[[64,9],[99,1]],
  db:[[36,2],[66,4],[95,9]],
  na:[[68,8],[95,8]],
  nb:[[39,8],[65,8],[93,8]],
  ka:[[68,7],[98,7]],
  kb:[[33,7],[57,7],[81,7]]};
(function(){ for(const id in ENE_PUESTOS){ const lv=LEVELS.find(l=>l.id===id); if(!lv||!lv.map) continue;
  lv.map=lv.map.map(f=>typeof f==='string'?f:f.join(''));
  for(const [c,r] of ENE_PUESTOS[id]){ const f=lv.map[r]; if(f&&f[c]==='.') lv.map[r]=f.slice(0,c)+'G'+f.slice(c+1); } } })();
