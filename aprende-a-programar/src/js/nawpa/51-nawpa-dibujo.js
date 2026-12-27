"use strict";
/* =========================================================
   ÑAWPA · DIBUJO
   Fondo de 4 capas (arte del profesor) y Cantuña (una sola pose: las piernas se mueven por código).
   Burro, diablillos, piedra, madera y polea: PROVISIONALES, hechos con código.
   ========================================================= */
const NW_TINTA='#3B2618';
/* capa: top = parte de arriba vacía (no se dibuja: ahorra tiempo); v = cuánto se mueve con la cámara; vy = lo mismo hacia arriba; velo = crema encima (para que no compita con el juego) */
const NW_CAPAS=[{n:'1_cielo',v:.05,vy:.03,velo:0},{n:'2_lejos',top:.42,v:.2,vy:.1,velo:.12},{n:'3_medio',top:.5,v:.45,vy:.22,velo:.26},{n:'4_cerca',top:.6,v:.7,vy:.42,velo:.38,borr:.7}];
const NW_ALTO=540;   // alto de cada capa en pantalla (un poco más que los 480 del juego: sobra para moverse)
const nwCache={};
function nwCapa(k){
  if(nwCache[k.n]) return nwCache[k.n].cv?nwCache[k.n]:null;
  const e=nwCache[k.n]={cv:null}, im=new Image(), src=ILUS['ley_cantuna_plaza_'+k.n]; if(!src) return null;
  im.onload=()=>{
    const s=Math.min(DPR,im.height/NW_ALTO), cv=document.createElement('canvas'); e.w=Math.round(im.width*NW_ALTO/im.height);
    e.y0=Math.floor(NW_ALTO*(k.top||0)); e.h=NW_ALTO-e.y0;
    cv.width=Math.round(e.w*s); cv.height=Math.round(e.h*s); const g=cv.getContext('2d',{alpha:!!k.top});
    if(k.borr&&'filter' in g) g.filter=`blur(${k.borr*s}px) saturate(.7)`;
    g.drawImage(im,0,im.height*e.y0/NW_ALTO,im.width,im.height*e.h/NW_ALTO,0,0,cv.width,cv.height); g.filter='none';
    if(k.velo){ g.globalCompositeOperation='source-atop'; g.fillStyle=`rgba(243,234,216,${k.velo})`; g.fillRect(0,0,cv.width,cv.height); }
    e.s=s; e.cv=cv;
  };
  im.src=src; return null;
}
const nwFondo=drawBackground;
drawBackground=function(){
  if(!level||level.world!=='cantuna') return nwFondo();
  if(!nwCapa(NW_CAPAS[0])){ ctx.fillStyle='#cfe3ee'; ctx.fillRect(0,0,W,H); }
  const sube=Math.max(0,WH-H-camY);   // cuánto subió la cámara desde la calle
  for(const k of NW_CAPAS){ const e=nwCapa(k); if(!e) continue;
    const y=Math.min(0,H-NW_ALTO+sube*k.vy)+Math.max(0,H-NW_ALTO+sube*k.vy)*(k.v>.1?1:0);
    const px=v=>Math.round(v*DPR)/DPR;   // en píxeles enteros: copiar es mucho más rápido que reescalar
    for(let x=-((camX*k.v)%e.w);x<W;x+=e.w) ctx.drawImage(e.cv,px(x),px(y+e.y0),e.w,e.h); }
};

/* ---------- piedra labrada, lodo ---------- */
const nwRnd=(c,r,k)=>((hash(c*7+k*31,r*13+k*17)%1000)/1000);
function nwPiedra(x,y,c,r){
  const libre=!solidAt(c,r-1)&&at(c,r-1)!=='≈', tono=['#b8aa95','#aea08b','#c2b5a1','#a7998a'];
  ctx.fillStyle='#8f8271'; ctx.fillRect(x,y,T+.5,T+.5);
  for(const [px,py,w,h,k] of (r%2?[[0,0,40,20,1],[0,20,18,20,2],[18,20,22,20,3]]:[[0,0,22,20,1],[22,0,18,20,2],[0,20,40,20,3]])){
    ctx.fillStyle=tono[Math.floor(nwRnd(c,r,k)*4)]; rr(x+px+1,y+py+1,w-2,h-2,4); ctx.fill();
    ctx.fillStyle='rgba(255,250,235,.3)'; rr(x+px+3,y+py+2.5,w-7,3,1.5); ctx.fill();
    ctx.fillStyle='rgba(70,50,35,.14)'; circ(x+px+5+nwRnd(c,r,k+4)*(w-10),y+py+11,1.6); ctx.fill();
  }
  ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; ctx.lineCap='round';
  const lin=(a,b,d,e)=>{ ctx.beginPath(); ctx.moveTo(x+a,y+b); ctx.lineTo(x+d,y+e); ctx.stroke(); };
  if(!solidAt(c-1,r)) lin(1,0,1,T); if(!solidAt(c+1,r)) lin(T-1,0,T-1,T);
  if(libre){   // losa de arriba con pasto
    ctx.fillStyle='#d8ccb8'; rr(x-1,y-1,T+2,10,3); ctx.fill(); lin(0,0,T,0); ctx.lineWidth=1.4; lin(0,9.5,T,9.5);
    if(nwRnd(c,r,9)<.4){ ctx.strokeStyle='#6f8f45'; ctx.lineWidth=2; const g=8+nwRnd(c,r,5)*22; for(const d of [-4,0,4]){ ctx.beginPath(); ctx.moveTo(x+g,y); ctx.quadraticCurveTo(x+g+d*.4,y-5,x+g+d,y-8); ctx.stroke(); } }
  }
}
const nwCasilla=dibujaCasilla;
dibujaCasilla=function(ch,x,y,c,r){
  if(!level||level.world!=='cantuna') return nwCasilla(ch,x,y,c,r);
  if(ch==='#') return nwPiedra(x,y,c,r);
  if(ch==='≈') return;   // el lodo va delante del burro: nwLodo()
  nwCasilla(ch,x,y,c,r);
};
function nwLodo(){
  const cA=Math.max(0,Math.floor(camX/T)), cB=Math.min(GW-1,Math.floor((camX+W)/T));
  for(let r=0;r<GH;r++) for(let c=cA;c<=cB;c++) if(at(c,r)==='≈'){
    const x=c*T, y=r*T+20, on=k=>Math.sin(frame*.04+(x+k)*.06)*2.2;
    ctx.fillStyle='rgba(112,78,48,.93)'; ctx.beginPath(); ctx.moveTo(x,y+on(0)); for(let k=5;k<=T;k+=5) ctx.lineTo(x+k,y+on(k)); ctx.lineTo(x+T,(r+1)*T); ctx.lineTo(x,(r+1)*T); ctx.fill();
    ctx.strokeStyle='#4d3320'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y+on(0)); for(let k=5;k<=T;k+=5) ctx.lineTo(x+k,y+on(k)); ctx.stroke();
    if(c%3===0){ ctx.fillStyle='rgba(190,150,105,.6)'; circ(x+20,y+10+Math.sin(frame*.05+c)*2,2.6); ctx.fill(); }
  }
}

/* ---------- madera: tablas y polea ---------- */
function nwTabla(x,y,w,h){
  ctx.fillStyle='#b5824c'; rr(x,y,w,h,3); ctx.fill(); ctx.fillStyle='#cf9f66'; rr(x+3,y+2,w-6,3,1.5); ctx.fill();
  ctx.strokeStyle='rgba(80,48,22,.5)'; ctx.lineWidth=1.2; for(let k=T;k<w;k+=T){ ctx.beginPath(); ctx.moveTo(x+k,y+1); ctx.lineTo(x+k,y+h-1); ctx.stroke(); }
  ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; rr(x,y,w,h,3); ctx.stroke();
}
function nwPalo(x,y0,y1){ ctx.fillStyle='#9a6b3a'; ctx.fillRect(x-3,y0,6,y1-y0); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.8; ctx.strokeRect(x-3,y0,6,y1-y0); }
function nwCuerda(x0,y0,x1,y1){ ctx.strokeStyle='#5f4427'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x1,y1); ctx.stroke(); ctx.strokeStyle='#d9b77e'; ctx.lineWidth=2; ctx.setLineDash([4,3]); ctx.stroke(); ctx.setLineDash([]); }
const nwPlats=drawPlats;
drawPlats=function(){
  if(!level||level.world!=='cantuna') return nwPlats();
  for(const pl of plats) if(pl.nw==='tabla'){ const s=groundY(pl.x+pl.w/2)>pl.y?groundY(pl.x+pl.w/2):pl.y+80; ctx.globalAlpha=.85; nwPalo(pl.x+9,pl.y+6,s); nwPalo(pl.x+pl.w-9,pl.y+6,s); ctx.globalAlpha=1; nwTabla(pl.x-3,pl.y,pl.w+6,pl.h); }
  const P=NW.polea; if(P){
    const a=P.a.x+P.a.w/2, b=P.b.x+P.b.w/2, y=P.a.y0-6*T, g=P.d*4;
    nwTabla(a-46,y-16,b-a+92,14);
    for(const [x,q] of [[a,P.a],[b,P.b]]){ nwCuerda(x,y+8,q.x+12,q.y); nwCuerda(x,y+8,q.x+q.w-12,q.y);
      ctx.save(); ctx.translate(x,y+4); ctx.rotate(g); ctx.fillStyle='#c79257'; circ(0,0,15); ctx.fill(); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-10,0); ctx.lineTo(10,0); ctx.moveTo(0,-10); ctx.lineTo(0,10); ctx.stroke(); ctx.restore();
      nwTabla(q.x,q.y,q.w,q.h); }
    nwCuerda(a,y-10,b,y-10);
  }
  for(const [i,[c,r]] of (level.puntos||[]).entries()){   // punto de control: montoncito de piedras con cinta
    const x=nwX(c), y=(r+1)*T, on=players[0]&&players[0].punto>=i; ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2;
    for(const [dx,dy,w] of [[-13,-9,26],[-9,-17,18],[-5,-24,10]]){ ctx.fillStyle='#b8aa95'; rr(x+dx,y+dy,w,9,4); ctx.fill(); ctx.stroke(); }
    nwPalo(x,y-50,y-23); ctx.fillStyle=on?'#d9422f':'#cbbfa8'; ctx.beginPath(); ctx.moveTo(x+3,y-50); ctx.lineTo(x+24,y-43+Math.sin(frame*.1)*2); ctx.lineTo(x+3,y-35); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
};

/* ---------- burro y diablillos ---------- */
function nwBurro(n){
  const x=n.x+n.w/2, y=n.y+n.h, f=n.facing, paso=n.moving?n.walkT*.22:0, bob=n.moving?Math.abs(Math.sin(paso))*1.5:Math.sin(frame*.05)*.6;
  ctx.save(); ctx.translate(x,y); ctx.scale(f,1); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; ctx.lineJoin='round';
  for(const [px,k] of [[-26,0],[22,Math.PI],[-18,Math.PI],[29,0]]){ const s=Math.sin(paso+k)*(n.moving?5:0); ctx.fillStyle='#8d7259'; ctx.beginPath(); ctx.moveTo(px-4,-22); ctx.lineTo(px+4,-22); ctx.lineTo(px+4+s,0); ctx.lineTo(px-4+s,0); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.save(); ctx.translate(0,-bob);
  ctx.beginPath(); ctx.moveTo(-37,-30); ctx.quadraticCurveTo(-49,-22,-45,-9); ctx.stroke(); ctx.fillStyle='#5b4433'; circ(-45,-8,4); ctx.fill();
  ctx.fillStyle='#a58a6e'; rr(-38,-40,76,26,12); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#d9c8ae'; ctx.beginPath(); ctx.ellipse(0,-17,24,4,0,0,7); ctx.fill();
  ctx.fillStyle='#a58a6e'; ctx.beginPath(); ctx.moveTo(24,-34); ctx.lineTo(39,-60); ctx.lineTo(52,-55); ctx.lineTo(38,-20); ctx.closePath(); ctx.fill(); ctx.stroke();
  const o=Math.sin(frame*.07)*.12; for(const a of [-.35+o,.15-o]){ ctx.save(); ctx.translate(42,-62); ctx.rotate(a); ctx.fillStyle='#97795d'; ctx.beginPath(); ctx.ellipse(0,-11,4.5,12,0,0,7); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.fillStyle='#a58a6e'; ctx.beginPath(); ctx.ellipse(50,-56,15,9,.45,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#e6d9c3'; ctx.beginPath(); ctx.ellipse(59,-51,7,6,.45,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle=NW_TINTA; circ(48,-59,2.2); ctx.fill(); circ(62,-51,1.2); ctx.fill();
  // manta andina sobre el lomo: ahí te paras
  ctx.fillStyle='#b8322a'; rr(-27,-41,50,17,4); ctx.fill(); ctx.stroke(); ctx.fillStyle='#f0c04a'; ctx.fillRect(-26,-36,48,3); ctx.fillStyle='#2D7D7B'; ctx.fillRect(-26,-31,48,3);
  ctx.restore(); ctx.restore();
}
function nwDiablo(e,alas){
  const mar=e.frozen>0, apl=e.aplT!=null&&lt-e.aplT<12?1-(lt-e.aplT)/12:0, x=e.x+e.w/2, y=e.y+e.h+(alas?Math.sin(frame*.1)*2:0), f=(alas?e.facing:e.dir)||1, s=e.w/32;
  ctx.save(); ctx.translate(x,y); ctx.scale(f*s*(1+apl*.3),s*(1-apl*.35)); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.2; ctx.lineJoin='round'; ctx.lineCap='round';
  if(alas){ const a=Math.sin(frame*.35)*.5; for(const l of [-1,1]){ ctx.save(); ctx.translate(l*9,-18); ctx.scale(l,1); ctx.rotate(-.3+a); ctx.fillStyle='#7c2320'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(20,-12); ctx.quadraticCurveTo(17,-4,20,1); ctx.quadraticCurveTo(13,-1,11,5); ctx.quadraticCurveTo(6,1,0,6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  ctx.beginPath(); ctx.moveTo(-10,-7); ctx.quadraticCurveTo(-23,-3,-20,-15); ctx.stroke(); ctx.fillStyle='#7c2320'; ctx.beginPath(); ctx.moveTo(-20,-21); ctx.lineTo(-25,-14); ctx.lineTo(-15,-14); ctx.closePath(); ctx.fill(); ctx.stroke();
  const p=alas?0:Math.sin(frame*.25)*3*(mar?0:1); ctx.fillStyle='#7c2320'; for(const k of [-6,6]){ ctx.beginPath(); ctx.ellipse(k+(k>0?p:-p),-2,5,3,0,0,7); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle='#e8d9b5'; for(const l of [-1,1]){ ctx.beginPath(); ctx.moveTo(l*4,-24); ctx.quadraticCurveTo(l*7,-33,l*12,-32); ctx.quadraticCurveTo(l*11,-26,l*10,-21); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle=mar?'#a9736c':'#c5392e'; ctx.beginPath(); ctx.ellipse(0,-14,14,12.5,0,0,7); ctx.fill(); ctx.stroke();
  ctx.fillStyle='rgba(255,225,190,.35)'; ctx.beginPath(); ctx.ellipse(-4,-20,6,3.5,-.4,0,7); ctx.fill();
  if(mar){ ctx.lineWidth=1.8; for(const k of [0,9]){ ctx.beginPath(); ctx.moveTo(k-3,-18); ctx.lineTo(k+3,-12); ctx.moveTo(k+3,-18); ctx.lineTo(k-3,-12); ctx.stroke(); } }
  else { for(const k of [0,9]){ ctx.fillStyle='#fff7df'; ctx.beginPath(); ctx.ellipse(k,-16,3.8,4.4,0,0,7); ctx.fill(); ctx.lineWidth=1.4; ctx.stroke(); ctx.fillStyle=NW_TINTA; circ(k+1.2,-15.5,1.8); ctx.fill(); } ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(5,-10,4,.2,2.6); ctx.stroke(); }
  ctx.restore(); if(mar) dizzyStars(x,e.y-6,16);
}
const nwDN=drawNpc; drawNpc=function(n){ if(n.nw==='burro'){ nwBurro(n); drawBubble(n); } else if(n.nw==='diablillo'){ nwDiablo(n,true); drawBubble(n); } else nwDN(n); };
const nwDE=drawEnemy; drawEnemy=function(e){ if(level&&level.world==='cantuna'){ if(e.alive) nwDiablo(e,false); } else nwDE(e); };

/* ---------- Cantuña: un solo dibujo; las piernas se recortan y giran en la cadera ---------- */
const NW_PJ={alto:64,cadera:.655,corte:.545,izq:[.375,.545],der:[.545,.72]};
const nwRob=drawRobot;
drawRobot=function(p,label){
  const im=level&&level.world==='cantuna'&&imgIlus('ley_pj_cantuna_idle'); if(!im) return nwRob(p,label);
  if(p.inv>0&&Math.floor(p.inv/5)%2===0&&playing) ctx.globalAlpha=.45;
  const S=im.naturalWidth, R=NW_PJ.alto/.935, K=NW_PJ, corre=p.onGround&&Math.abs(p.vx)>.4, sube=!p.onGround&&p.vy<0, f=p.walkT*.3;
  const g=corre?Math.sin(f)*.62:sube?.5:!p.onGround?-.32:0, bob=corre?Math.abs(Math.cos(f))*2.2:p.onGround?Math.sin(frame*.06)*.5:0;
  const cae=p.landT!=null&&lt-p.landT<8?1-(lt-p.landT)/8:0; if(p.onGround&&!p.nwPiso) p.landT=lt; p.nwPiso=p.onGround;
  const ex=1+cae*.14-(sube?.05:0), ey=1-cae*.14+(sube?.06:0);
  ctx.fillStyle='rgba(59,38,24,.22)'; if(p.onGround){ ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h,14,3,0,0,7); ctx.fill(); }
  ctx.save(); ctx.translate(p.x+p.w/2,p.y+p.h+1); ctx.scale(p.facing<0?-ex:ex,ey); ctx.rotate(corre?.07:sube?.05:0);
  const ox=-.5*R, oy=-.975*R;   // los pies tocan el piso
  for(const [q,s] of [[K.der,-1],[K.izq,1]]){ const cx=(q[0]+q[1])/2; ctx.save(); ctx.translate(ox+cx*R,oy+K.cadera*R); ctx.rotate(g*s); if(!p.onGround) ctx.scale(1,.9);
    ctx.drawImage(im,q[0]*S,(K.cadera-.02)*S,(q[1]-q[0])*S,(1.02-K.cadera)*S,(q[0]-cx)*R,-.02*R,(q[1]-q[0])*R,(1.02-K.cadera)*R); ctx.restore(); }
  ctx.drawImage(im,0,0,S,(K.cadera+.012)*S,ox,oy-bob,R,(K.cadera+.012)*R);
  ctx.restore(); ctx.globalAlpha=1;
};

/* ---------- orden de dibujo y reglas de x, y ---------- */
const nwRocas=drawRocks; drawRocks=function(){ if(level&&level.world==='cantuna') nwLodo(); nwRocas(); };   // el lodo tapa las patas del burro
const nwDeco=drawDecos; drawDecos=function(){ if(!(level&&level.world==='cantuna')) nwDeco(); };
const nwHud=drawHUD;
drawHUD=function(){
  if(level&&level.world==='cantuna'){
    ctx.save(); ctx.fillStyle='rgba(251,243,221,.88)'; ctx.fillRect(0,H-18,W,18); ctx.fillRect(W-26,0,26,H-18);
    ctx.fillStyle=NW_TINTA; ctx.font='800 12px '+LETRA_HUD; ctx.textAlign='center';
    const meta=[]; (codeFor(level)[3]||[]).forEach(st=>st.blocks.forEach(function v(b){ if(b.type==='n_volar') meta.push(b.args); (b.body||[]).forEach(v); }));
    for(let c=Math.floor(camX/T);c<=(camX+W)/T;c++){ const x=nwX(c)-Math.round(camX); if(x<W-30&&c>=0&&c<GW) ctx.fillText(c,x,H-5); }
    for(let r=Math.floor(camY/T);r<=(camY+H)/T;r++){ const y=r*T+T/2-Math.round(camY), v=NW_CALLE-r; if(y<H-24&&v>=0&&r>=0) ctx.fillText(v,W-13,y+4); }
    ctx.fillStyle='#b8322a'; ctx.fillText('x →',16,H-5-18+0); ctx.fillText('y ↑',W-13,12);
    if(curPlayer===3) for(const a of meta){ const x=nwX(Number(a.x)||0)-camX, y=nwPiso(Number(a.y)||0)-T/2-camY;   // adónde lo mandas, marcado en el escenario
      ctx.strokeStyle='#b8322a'; ctx.lineWidth=2.5; ctx.setLineDash([5,4]); ctx.strokeRect(x-T/2,y-T/2,T,T); ctx.setLineDash([]); }
    ctx.restore();
  }
  nwHud();
};
