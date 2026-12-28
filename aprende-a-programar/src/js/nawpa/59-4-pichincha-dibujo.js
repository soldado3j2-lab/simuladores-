"use strict";
/* =========================================================
   ÑAWPA · BATALLA DE PICHINCHA: DIBUJO. PROVISIONAL, hecho con código, hasta tener el arte del profesor.
   Los uniformes están inspirados en la época, no son una copia exacta: azul = patriotas, blanco y rojo = realistas (para distinguirlos rápido).
   ========================================================= */
{ const TI=(p,j,l)=>({piedra:p,junta:j,losa:l,cerro:1}), cafe=['#8f7350','#86694a','#9a7d58','#7f6446'];
  Object.assign(NW_LUZ,{ tormenta:{capa:'#4a5a8c',mundo:'#7d8abf',dy:120,...TI(cafe,'#574430','#6f8a4a')}, neblina:{capa:'#b9cbd6',mundo:'#cddae0',dy:100,...TI(cafe,'#574430','#8a9c5c')},
    manana:{capa:'#ffe3bd',dy:110,sol:1,...TI(cafe,'#5f4a33','#93a653')}, humo:{capa:'#dba98a',mundo:'#ecc9ae',dy:116,sol:1,...TI(cafe,'#574430','#8f9a50')} }); }

/* ---------- la ladera: tierra, roca y pajonal ---------- */
const nwCasilla3=nwCasilla;
nwCasilla=function(ch,x,y,c,r){
  if(level.ley!==2) return nwCasilla3(ch,x,y,c,r);
  const L=NW_LUZ[level.luz], es=(a,b)=>'#▒▓'.includes(at(a,b)||'.')||a<0||a>=GW||b>=GH, libre=!es(c,r-1), moj=ch==='▓', raj=ch==='▒', R=k=>nwRnd(c,r,k);
  let h=0; while(h<5&&es(c,r-1-h)) h++;
  ctx.fillStyle=moj?['#4d5b6e','#465468'][(c+r)%2]:raj?'#a88a60':L.piedra[Math.floor(R(1)*4)]; ctx.fillRect(x,y,T+.6,T+.6);
  ctx.fillStyle=moj?'rgba(20,28,48,.3)':'rgba(60,40,22,.26)'; ctx.beginPath(); ctx.moveTo(x,y+12+R(2)*9); ctx.quadraticCurveTo(x+20,y+8+R(3)*22,x+T,y+14+R(4)*9); ctx.lineTo(x+T,y+22+R(5)*10); ctx.quadraticCurveTo(x+20,y+18+R(6)*18,x,y+24+R(7)*8); ctx.fill();
  if(moj){ ctx.strokeStyle='rgba(205,228,250,.55)'; ctx.lineWidth=2; for(let k=0;k<2;k++){ const q=x+7+R(k+8)*26, w=y+4+R(k+10)*14; nwLin(q,w,q-2,w+12+R(k+12)*8); } }
  else for(let k=0;k<2;k++) if(R(k+8)<.6){ ctx.fillStyle=k?'rgba(255,236,200,.3)':'#a99c88'; ctx.beginPath(); ctx.ellipse(x+7+R(k+10)*26,y+9+R(k+12)*24,3+R(k+14)*4,2.4+R(k+15)*3,.3,0,7); ctx.fill(); }
  if(h>0){ ctx.fillStyle=`rgba(40,26,32,${Math.min(.42,h*.085)})`; ctx.fillRect(x,y,T+.6,T+.6); }
  ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; ctx.lineCap='round'; const q=k=>x+k;
  for(const [s,a] of [[-1,1.4],[1,T-1.4]]) if(!es(c+s,r)){ ctx.beginPath(); ctx.moveTo(q(a),y); ctx.quadraticCurveTo(q(a)-s*(1+R(20)*5),y+20,q(a),y+T); ctx.stroke(); if(!moj&&!raj){ ctx.strokeStyle='rgba(255,236,200,.5)'; ctx.lineWidth=2.6; nwLin(q(a)-s*5,y+6,q(a)-s*5,y+15); nwLin(q(a)-s*5,y+25,q(a)-s*5,y+33); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; } }   // muescas claras = se puede agarrar
  if(!es(c,r+1)) nwLin(x,y+T-1,x+T,y+T-1);
  if(raj){ ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(x+20,y); ctx.lineTo(x+12+R(1)*14,y+13); ctx.lineTo(x+23,y+22); ctx.lineTo(x+9+R(3)*18,y+T); ctx.moveTo(x+23,y+22); ctx.lineTo(x+37,y+28); ctx.moveTo(x+14,y+13); ctx.lineTo(x+2,y+18); ctx.stroke(); return; }
  if(!libre) return;
  if(moj){ ctx.fillStyle='#7f93ab'; ctx.fillRect(x,y-2,T+.6,7); ctx.strokeStyle=NW_TINTA; nwLin(x,y-2,x+T,y-2); return; }
  const a=es(c-1,r)?0:-5, b=T+(es(c+1,r)?0:5); ctx.fillStyle=L.losa; ctx.beginPath(); ctx.moveTo(x+a,y-3); ctx.lineTo(x+b+.6,y-3); ctx.lineTo(x+b+.6,y+7); for(let k=4;k>=0;k--) ctx.quadraticCurveTo(x+a+(b-a)*(k+.5)/5,y+13+R(k+20)*7,x+a+(b-a)*k/5,y+7); ctx.closePath(); ctx.fill(); ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='rgba(255,250,200,.35)'; ctx.fillRect(x+a+1,y-2,b-a-2,3); ctx.lineWidth=2.4; nwLin(x+a,y-3,x+b,y-3);
  if(R(9)<.55){ const g=6+R(5)*26; ctx.lineWidth=2.1; for(const [d,hh,co] of [[-8,10,'#a89a4a'],[-4,16,'#c9b65e'],[0,19,'#dcc97a'],[4,15,'#b8a650'],[8,9,'#a89a4a']]){ ctx.strokeStyle=co; ctx.beginPath(); ctx.moveTo(x+g,y-3); ctx.quadraticCurveTo(x+g+d*.3,y-3-hh*.6,x+g+d,y-3-hh); ctx.stroke(); } }
};

/* ---------- soldados ---------- */
const NW_ROPA={ real:{c:'#efe7d6',s:'#c5392e',p:'#8d8f9c',g:'#2b2030',gs:'#c5392e'}, pat:{c:'#2f5fa8',s:'#e5a93b',p:'#efe7d6',g:'#2b2030',gs:'#e5a93b'}, albion:{c:'#b8322a',s:'#f7efe0',p:'#efe7d6',g:'#2b2030',gs:'#f7efe0'}, zap:{c:'#2D7D7B',s:'#e5a93b',p:'#8a6a4a',g:'#8a6a4a',gs:'#e5a93b'} };
/* o: x, y (pies), f (lado), paso, r (ropa), arma, ang, mar, piel, trenza */
function nwTropa(q){
  const R=q.r, pa=q.paso?Math.sin(q.paso)*.6:0; ctx.fillStyle='rgba(40,24,30,.22)'; if(!q.aire){ ctx.beginPath(); ctx.ellipse(q.x,q.y,14,3,0,0,7); ctx.fill(); }
  ctx.save(); ctx.translate(q.x,q.y); ctx.scale(q.f||1,1); if(q.incl) ctx.rotate(q.incl);
  for(const s of [-1,1]){ ctx.save(); ctx.translate(s*3.4,-17); ctx.rotate(-pa*s); ctx.fillStyle=R.p; rr(-3.8,-1,7.6,12,2); ctx.fill(); nwTrazo(1.8); ctx.fillStyle='#2b2030'; rr(-4,9,10,8,2.4); ctx.fill(); nwTrazo(1.6); ctx.restore(); }
  if(q.trenza){ ctx.strokeStyle=NW_TINTA; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(-7,-40); ctx.quadraticCurveTo(-15,-33,-11,-24); ctx.stroke(); ctx.strokeStyle='#33231c'; ctx.lineWidth=4; ctx.stroke(); }
  nwForma(R.c,()=>{ ctx.moveTo(-9,-35); ctx.lineTo(9,-35); ctx.lineTo(10,-15); ctx.lineTo(-13,-12); },2.2); ctx.strokeStyle=R.s; ctx.lineWidth=3; nwLin(-8,-33,8,-18); ctx.fillStyle=R.s; ctx.fillRect(-9,-19,18,3.4); ctx.fillRect(-7,-37,14,4);
  nwElip(q.piel||'#cf9465',1.5,-43,8.6,8.6); nwOjos([5.5],-43,2.6,q.mar); if(!q.trenza){ ctx.strokeStyle='#3a261c'; ctx.lineWidth=2; nwLin(4,-38.5,9,-38.5); }
  nwForma(R.g,()=>{ ctx.moveTo(-8,-48); ctx.lineTo(-8.5,-62); ctx.lineTo(9.5,-62); ctx.lineTo(9,-48); },2.2); ctx.fillStyle=R.gs; ctx.fillRect(-7.5,-52,16,3); circ(1,-57,2.6); ctx.fill(); nwForma(R.gs,()=>{ ctx.moveTo(-1,-62); ctx.lineTo(1,-71); ctx.lineTo(4,-62); },1.6); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.6; nwLin(7,-48,14,-47);
  const a=q.ang??-.9; ctx.save(); ctx.translate(2,-29); ctx.rotate(a); if(q.arma==='fusil'){ ctx.strokeStyle=NW_TINTA; ctx.lineWidth=7; nwLin(-8,2,20,0); ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=4; nwLin(-8,2,20,0); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=4; nwLin(18,0,36,0); ctx.strokeStyle='#c9ccd6'; ctx.lineWidth=2; nwLin(18,0,36,0); }
  else if(q.arma==='corneta'){ ctx.strokeStyle='#e5a93b'; ctx.lineWidth=4; nwLin(6,0,20,0); nwForma('#e5a93b',()=>{ ctx.moveTo(18,-3); ctx.lineTo(30,-9); ctx.lineTo(30,9); ctx.lineTo(18,3); },1.8); }
  else if(q.arma==='olla'){ nwElip('#8d8f9c',18,0,8,8); }
  else if(q.arma==='pico'){ ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=4; nwLin(-4,0,26,0); ctx.strokeStyle='#c9ccd6'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(14,0,14,-.8,.8); ctx.stroke(); }
  else if(q.arma==='lente'){ ctx.strokeStyle=NW_TINTA; ctx.lineWidth=8; nwLin(4,0,24,0); ctx.strokeStyle='#e5a93b'; ctx.lineWidth=5; nwLin(4,0,24,0); }
  else if(q.arma==='farol'){ ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=3; nwLin(0,0,18,0); }
  ctx.strokeStyle=NW_TINTA; ctx.lineWidth=8; nwLin(-1,2,9,1); ctx.strokeStyle=R.c; ctx.lineWidth=5; nwLin(-1,2,8,1); nwElip(q.piel||'#cf9465',10,1,3.2,3.2,0,1.5); ctx.restore(); ctx.restore();
}
const nwT=(o,r,e)=>nwTropa({x:nwCx(o),y:o.y+o.h,f:o.nw?o.facing:o.dir,r:NW_ROPA[r],mar:o.mareo>0,...e}), nwPasito=o=>o.mareo>0?0:frame*.2+(o.x0||0);
D.soldado.draw=o=>{ nwT(o,'real',{arma:'fusil',ang:-.12,paso:nwPasito(o)}); if(o.mareo>0) dizzyStars(nwCx(o),o.y-20,16); };
D.fusilero.draw=o=>{ const ap=o.k>=70&&!(o.mareo>0), x=nwCx(o)+o.dir*38, y=o.y+17; if(ap){ ctx.strokeStyle=`rgba(226,68,58,${.35+.4*Math.abs(Math.sin(o.k*.3))})`; ctx.lineWidth=2.6; ctx.setLineDash([9,7]); nwLin(x,y,x+o.dir*330,y); ctx.setLineDash([]); nwExclama(nwCx(o),o.y-38); } nwT(o,'real',{arma:'fusil',ang:ap?.02:o.k?-1.1:-.7}); if(o.mareo>0) dizzyStars(nwCx(o),o.y-20,16); };
D.centinela.atras=o=>{ if(o.mareo>0||o.alerta>0) return; const x=nwCx(o)+o.dir*18, y=o.y+18, l=o.ve*T, g=ctx.createLinearGradient(x,0,x+o.dir*l,0); g.addColorStop(0,`rgba(255,${o.vio?120:214},${o.vio?70:120},.5)`); g.addColorStop(1,'rgba(255,214,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+o.dir*l,y-34); ctx.lineTo(x+o.dir*l,o.y+o.h); ctx.closePath(); ctx.fill(); };
D.centinela.draw=o=>{ const c=o.alerta>0; nwT(o,'real',{arma:c?'fusil':'farol',ang:c?-.1:0,paso:o.vio||o.pau?0:nwPasito(o)}); if(!c){ const x=nwCx(o)+o.dir*21, y=o.y+20; nwElip('#ffd98a',x,y,5,7,0,2); nwBrillo(x,y,70,'rgba(255,200,100,.7)'); } if(o.mareo>0) dizzyStars(nwCx(o),o.y-20,16); else if(c) nwExclama(nwCx(o),o.y-38); else if(o.vio>0) nwLetreroN(nwCx(o),o.y-32,'?'); };
D.reten.atras=o=>{ if(o.va!=null) return; if(!o.mira) return; const x=o.x-6, y=o.y+12, l=10*T, g=ctx.createLinearGradient(x,0,x-l,0); g.addColorStop(0,`rgba(255,${o.vio?110:214},${o.vio?60:120},.55)`); g.addColorStop(1,'rgba(255,214,120,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x-l,y-46); ctx.lineTo(x-l,o.y+o.h); ctx.closePath(); ctx.fill(); };
D.reten.draw=o=>{ const x=nwCx(o), y=o.y+o.h, p=o.anda?frame*.25:0; for(const [d,k] of [[24,2],[-2,1],[-26,0]]) nwTropa({x:x+d,y,f:o.dir,r:NW_ROPA.real,arma:k?'fusil':'farol',ang:k?-.15:0,paso:p?p+k:0}); const fx=x-26+o.dir*21; nwElip('#ffd98a',fx,o.y+20,6,8,0,2); nwBrillo(fx,o.y+20,100,'rgba(255,200,100,.75)'); if(o.va!=null&&!o.vuelto) nwLetreroN(x,o.y-32,'¿Qué fue eso?'); else if(o.vio>0) nwLetreroN(x,o.y-32,'?'); };
D.huida.draw=o=>{ ctx.globalAlpha=Math.min(1,(80-o.k)/20); nwTropa({x:nwCx(o),y:o.y+o.h,f:o.dir,r:NW_ROPA.real,ang:-2.1,paso:o.k*.6,aire:o.vy!==0,incl:.12}); ctx.globalAlpha=1; };
D.corneta.draw=o=>{ const t=o.envT!=null&&lt-o.envT<40; nwT(o,'pat',{arma:'corneta',ang:t?-.35:.5}); if(t) nwLetreroN(nwCx(o)+34,o.y-18-(lt-o.envT)*.5,'♪'); };
D.vigia.draw=o=>nwT(o,'albion',{arma:'lente',ang:-.25,f:1}); D.zapador.draw=o=>nwT(o,'zap',{arma:'pico',ang:o.ab>0?-.2+Math.sin(frame*.3)*.4:-1,f:-1});
D.companera.draw=o=>nwT(o,'pat',{arma:'olla',trenza:1,piel:'#d9a273',ang:o.ruT!=null&&lt-o.ruT<34?-.6+Math.sin(lt*.9)*.8:.6,paso:o.moving?o.walkT*.3:0});
D.fila.draw=o=>{ const R={A:NW_ROPA.pat,B:{...NW_ROPA.pat,c:'#8e2f3f'},C:{...NW_ROPA.pat,c:'#b98527'}}[o.ropa]||NW_ROPA.pat, x=nwCx(o), y=o.y+o.h, re=lt<o.lista; for(const [k,d] of [[0,-28],[1,0],[2,28]]) nwTropa({x:x+d,y,f:1,r:R,arma:'fusil',ang:o.ap?0:re?-1.25+Math.sin(frame*.2+k)*.12:-.6});
  ctx.fillStyle='#1d1733'; rr(x-34,y+7,68,9,4); ctx.fill(); ctx.fillStyle=re?'#e58a3b':'#79c267'; rr(x-32,y+9,64*(1-(o.recarga||0)),5,2); ctx.fill(); nwLetreroN(x,y+32,'Fila '+o.ropa); };
D.linea.draw=o=>{ const x=nwCx(o), y=o.y+o.h, a=o.agach>0; for(const d of [-34,0,34]){ ctx.save(); if(a){ ctx.beginPath(); ctx.rect(x-90,y-90,180,92); ctx.clip(); ctx.translate(0,24); } nwTropa({x:x+d,y,f:-1,r:NW_ROPA.real,arma:'fusil',ang:a?-1.2:0}); ctx.restore(); } nwSacosT(x-54,y,3); nwBarraP(x,o.y-60,o); if(o.bubbleT>0&&o.bubble) nwLetreroN(x,o.y-78,o.bubble); };
function nwSacosT(x,y,n){ for(let k=0;k<n;k++){ nwElip('#cdb283',x+16+k*34,y-9,20,10); if(k<n-1) nwElip('#d9c194',x+33+k*34,y-24,20,10); } }
function nwBarraP(x,y,o){ ctx.fillStyle='#1d1733'; rr(x-64,y,128,16,5); ctx.fill(); ctx.strokeStyle='#e5a93b'; ctx.lineWidth=2; ctx.stroke(); ctx.fillStyle=o.presion>60?'#e2443a':'#e5a93b'; rr(x-61,y+3,Math.max(3,122*o.presion/100),10,3); ctx.fill(); }
D.mula.draw=o=>{ D.burro.draw(o); const x=nwCx(o), y=o.y; for(const s of [-20,16]){ ctx.fillStyle='#a9743f'; rr(x+s-15,y-18,32,22,3); ctx.fill(); nwTrazo(2.2); ctx.fillStyle='#e5a93b'; ctx.fillRect(x+s-14,y-10,30,4); } };
D.montacarga.draw=o=>{ const x=nwCx(o), y=Math.max(camY-20,o.y-420); nwSoga(x,y,x,o.y-44); nwSoga(x,o.y-44,o.x+4,o.y+4); nwSoga(x,o.y-44,o.x+o.w-4,o.y+4); ctx.fillStyle='#b98f55'; rr(o.x,o.y+2,o.w,28,8); ctx.fill(); nwTrazo(2.6); ctx.strokeStyle='#7d5a30'; ctx.lineWidth=2; for(let k=10;k<o.w;k+=12) nwLin(o.x+k,o.y+5,o.x+k-7,o.y+27); nwMadera(o.x-3,o.y,o.w+6,8); };
D.refugio.atras=o=>{ const y=o.y+o.h; for(const s of [8,o.w-8]) nwPalo(o.x+s,o.y+12,y); ctx.fillStyle='rgba(40,26,32,.28)'; ctx.fillRect(o.x+10,o.y+18,o.w-20,o.h-18); };
D.refugio.frente=o=>{ nwMadera(o.x-8,o.y+4,o.w+16,14); nwSacosT(o.x-2,o.y+6,3); };
D.bateria.atras=o=>{ if(o.k<NW_BAT.aviso) return; const a=.35+.35*Math.abs(Math.sin(frame*.3)); for(const x of o.m){ if(x<camX-60||x>camX+W+60) continue; ctx.fillStyle=`rgba(226,68,58,${a})`; ctx.beginPath(); ctx.ellipse(x,nwPiso(o.cy),28,6,0,0,7); ctx.fill(); if(o.k>NW_BAT.calla-26&&!o.cae.has(o.m.indexOf(x))){ const u=(NW_BAT.calla+(o.m.indexOf(x)*17)%46-o.k)*8; nwElip('#33303c',x,nwPiso(o.cy)-12-u,10,10,0,2); } } };
D.bateria.frente=o=>{ const p=nwYo(); if(nwCx(p)<(o.cx-3)*T||nwCx(p)>(o.x2+3)*T) return; const c=o.k<NW_BAT.aviso, n=o.k<NW_BAT.calla&&!c; nwLetreroN(camX+W/2,camY+92,c?'Los cañones callan':n?'¡Van a disparar!':'¡BUM! ¡A cubierto!'); };
D.marca.atras=o=>{ const a=.4+.4*Math.abs(Math.sin(o.k*.3)); ctx.fillStyle=`rgba(226,68,58,${a})`; ctx.beginPath(); ctx.ellipse(o.mx,o.y,28,7,0,0,7); ctx.fill(); ctx.strokeStyle='#ffd98a'; ctx.lineWidth=2; ctx.stroke(); };
D.barril.draw=o=>{ const x=nwCx(o), y=o.y+o.h, pr=o.mecha>0&&o.mecha%10<5; ctx.fillStyle=pr?'#ff9a6b':'#a9743f'; rr(o.x+1,o.y,o.w-2,o.h,8); ctx.fill(); nwTrazo(); ctx.fillStyle='#5b5562'; ctx.fillRect(o.x+1,o.y+8,o.w-2,4); ctx.fillRect(o.x+1,y-12,o.w-2,4); ctx.fillStyle='#ffd04a'; circ(x,y-19,6); ctx.fill(); nwTrazo(1.6); if(o.mecha) nwBrillo(x,o.y-6,70,'rgba(255,170,70,.9)'); };
D.pajonal.frente=o=>{ const p=nwYo(), oc=nwOculto(p)&&nwCx(p)>o.x&&nwCx(p)<o.x+o.w, y=o.y+o.h; ctx.lineCap='round'; for(let k=0;k<o.n*13;k++){ const x=o.x+(k+.5)*T/13, h=38+nwRnd(k,o.cx,3)*24, d=Math.sin(frame*.03+k*.4+(oc?frame*.05:0))*4+(nwRnd(k,o.cx,4)-.5)*14; ctx.strokeStyle=oc?['#a6c46a','#c9dc8c','#8aa853'][k%3]:['#b8a650','#dcc97a','#94863f'][k%3]; ctx.lineWidth=3.4; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+d*.2,y-h*.6,x+d,y-h); ctx.stroke(); } if(oc) nwLetreroN(o.x+o.w/2,o.y-20,'Escondido'); };
D.clima.frente=o=>{ if(o.k==='lluvia'){ ctx.strokeStyle='rgba(200,222,250,.42)'; ctx.lineWidth=1.8; ctx.beginPath(); for(let k=0;k<90;k++){ const x=camX+((k*97-frame*3)%(W+80)+W+80)%(W+80)-40, y=camY+(k*61+frame*(13+k%4))%(H+60)-30; ctx.moveTo(x,y); ctx.lineTo(x-4,y+17); } ctx.stroke(); return; }
  const hu=o.k==='humo'; for(let k=0;k<9;k++){ const x=camX+((k*173+frame*(.35+k%3*.2)-camX*.3)%(W+500)+W+500)%(W+500)-250, y=camY+(hu?300:170)+k%4*62, r=170+k%3*50, g=ctx.createRadialGradient(x,y,0,x,y,r), c=hu?'236,220,205':'214,226,232'; g.addColorStop(0,`rgba(${c},${hu?.2:.34})`); g.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r); } };
NWF.bala=f=>{ ctx.strokeStyle=f.mio?'rgba(255,240,170,.8)':'rgba(255,150,90,.75)'; ctx.lineWidth=5; ctx.lineCap='round'; nwLin(f.x-f.vx*3,f.y-f.vy*3,f.x,f.y); nwElip('#4b4658',f.x,f.y,f.r-1,f.r-1,0,2); };
NWF.granada=f=>{ nwBrillo(f.x,f.y,46,f.mio?'rgba(255,240,170,.8)':'rgba(255,130,50,.7)'); nwElip('#33303c',f.x,f.y,f.r,f.r,0,2.4); ctx.fillStyle='rgba(255,255,255,.35)'; circ(f.x-4,f.y-5,3); ctx.fill(); ctx.fillStyle=f.t%6<3?'#ffd04a':'#ff7a2e'; circ(f.x+5,f.y-f.r-3,4.5); ctx.fill(); };
NWF.canon=f=>{ ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.x/14); nwElip('#33303c',0,0,f.r,f.r,0,2.6); ctx.fillStyle='rgba(255,255,255,.4)'; circ(-5,-5,3.4); ctx.fill(); ctx.restore(); if(f.t%3===0) parts.push({x:f.x,y:f.y+f.r,vx:-f.vx*.2,vy:-1.4,life:16,color:'#b8a78c',size:4}); };

/* ---------- el gran cañón ---------- */
D.canon.draw=o=>{ const x=nwCx(o), y=o.y+o.h, f=o.facing||-1, av=o.pose==='avisa', re=o.disT!=null&&lt-o.disT<16?(16-(lt-o.disT)):0, cl=o.clav>0, go=o.inv>0&&o.golT!=null&&lt-o.golT<80&&Math.floor(o.inv/4)%2; if(go) ctx.globalAlpha=.6;
  if(!o.adios) for(const d of [34,58]) nwTropa({x:x-f*d,y,f,r:NW_ROPA.real,ang:cl?-2.2+Math.sin(frame*.3)*.2:av?-1.6:.4,mar:cl}); else { nwTropa({x:x-f*50,y,f,r:NW_ROPA.real,ang:-1.2}); ctx.save(); ctx.translate(x-f*36,y-62); ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=4; nwLin(0,30,0,-46); const v=Math.sin(frame*.1)*5; nwForma('#fffdf5',()=>{ ctx.moveTo(0,-46); ctx.quadraticCurveTo(f*22,-52+v,f*46,-44); ctx.lineTo(f*46,-14); ctx.quadraticCurveTo(f*22,-22+v,0,-14); },2.2); ctx.restore(); }
  ctx.save(); ctx.translate(x-f*re*.8+(av?Math.sin(lt*1.5)*2:0),y); ctx.scale(f,1); ctx.save(); ctx.translate(-4,-36); ctx.rotate(o.adios?.2:-.12); nwForma('#5b4a3a',()=>{ ctx.moveTo(-46,28); ctx.lineTo(-30,4); ctx.lineTo(24,6); ctx.lineTo(20,20); },2.6);
  nwForma(cl?'#8a6a4a':'#a87b2e',()=>{ ctx.moveTo(-34,-13); ctx.quadraticCurveTo(-46,0,-34,14); ctx.lineTo(56,10); ctx.lineTo(56,-11); },3); ctx.fillStyle='#d9a94a'; ctx.fillRect(-20,-12,8,25); ctx.fillRect(18,-11,7,22); ctx.fillStyle='#e8c573'; ctx.fillRect(-30,-9,84,4); ctx.fillStyle='#c98f36'; rr(52,-15,12,30,4); ctx.fill(); nwTrazo(2.6); nwElip('#241a22',64,0,4,10,0,2); ctx.restore();
  nwRueda(-22,-19,19,x*.05*f); nwRueda(20,-19,19,x*.05*f); ctx.restore(); if(re>6) nwBrillo(x+f*74,y-42,130,'rgba(255,180,80,.95)'); if(av) nwBrillo(x+f*66,y-42,60,'rgba(255,120,50,.8)');
  if(o.escudo) for(let k=0;k<3;k++){ const q=x+f*(28+k*30)-14; ctx.fillStyle='#a5814c'; rr(q,y-42,30,42,5); ctx.fill(); nwTrazo(2.4); ctx.strokeStyle='#6f522c'; ctx.lineWidth=2; for(const h of [10,20,30]) nwLin(q+2,y-h,q+28,y-h); ctx.fillStyle='#7b5a38'; ctx.beginPath(); ctx.ellipse(q+15,y-42,14,6,0,0,7); ctx.fill(); nwTrazo(2); }
  ctx.globalAlpha=1; if(o.escudo) nwBarraP(x,y-112,o); if(av) nwExclama(x,y-86); if(cl){ if(Math.floor(lt/12)%2) nwLetreroN(x,y-100,'¡AHORA!'); } };

/* ---------- Abdón Calderón, con la bandera a la espalda ---------- */
const nwRamon=drawRobot;
drawRobot=function(p){
  if(level.ley!==2) return nwRamon(p); if(p.inv>0&&Math.floor(p.inv/5)%2===0&&playing) ctx.globalAlpha=.45; const a0=ctx.globalAlpha;
  const aire=!p.onGround, corre=!aire&&Math.abs(p.vx)>.4, t=p.marT>0?(18-p.marT)/18:-1, imp=p.impT>0, baja=t>=0&&p.abajo, f=p.walkT*.24, reb=aire&&p.rebT!=null&&lt-p.rebT<26, pa=p.pared, AZ='#2f5fa8', PI='#d9a273', oc=nwOculto(p);
  if(!aire){ ctx.fillStyle='rgba(59,38,24,.24)'; ctx.beginPath(); ctx.ellipse(nwCx(p),p.y+p.h,15,3,0,0,7); ctx.fill(); }
  (p.sombra||[]).forEach(([x,y],i,l)=>{ if(i%2) return; ctx.globalAlpha=.08+.2*i/l.length; nwElip('#5a86d6',x+p.w/2,y+p.h/2,18,26,.2,0); }); ctx.globalAlpha=a0;
  if(p.silT!=null&&lt-p.silT<34){ const k=(lt-p.silT)/34; ctx.globalAlpha=1-k; ctx.fillStyle='#ffd98a'; ctx.font='800 24px '+NW_LETRA; ctx.textAlign='center'; ctx.fillText('♪',nwCx(p)+p.facing*(22+k*14),p.y-14-k*22); ctx.globalAlpha=a0; }
  ctx.save(); ctx.translate(nwCx(p)+(pa?pa*2:0),p.y+p.h+1); ctx.scale((pa||p.facing)<0?-1:1,oc?.8:1); if(!aire&&!corre) ctx.scale(1,1+Math.sin(frame*.06)*.012); if(reb){ ctx.translate(0,-28); ctx.rotate((lt-p.rebT)/26*Math.PI*2); ctx.translate(0,28); } else if(imp) ctx.rotate(.3); else if(corre) ctx.rotate(.07); else if(baja){ ctx.translate(0,-26); ctx.rotate(.5); ctx.translate(0,26); }
  /* bandera tricolor */
  if(!oc){ ctx.strokeStyle=NW_TINTA; ctx.lineWidth=4.6; nwLin(-5,-20,-14,-82); ctx.strokeStyle='#8a5a2e'; ctx.lineWidth=2.4; nwLin(-5,-20,-14,-82); const w=k=>Math.sin(frame*.16-k*1.1)*(2+k*1.6), l=30+Math.min(10,Math.abs(p.vx)*2); [['#f2c230',0,12],['#2f5fa8',12,6],['#d8362a',18,6]].forEach(([c,y,h])=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(-14+y*.14,-82+y); for(let k=1;k<=3;k++) ctx.lineTo(-14+y*.14-l*k/3,-82+y+w(k)); for(let k=3;k>=0;k--) ctx.lineTo(-14+y*.14-l*k/3,-82+y+h+w(k)*(k?1:0)); ctx.fill(); }); ctx.beginPath(); ctx.moveTo(-14,-82); for(let k=1;k<=3;k++) ctx.lineTo(-14-l*k/3,-82+w(k)); for(let k=3;k>=1;k--) ctx.lineTo(-11-l*k/3,-58+w(k)); ctx.lineTo(-11,-58); ctx.closePath(); nwTrazo(1.8); }
  const g=corre?Math.sin(f)*.75:pa?.5:aire?(p.vy<1?.55:.3):0; for(const s of [-1,1]){ ctx.save(); ctx.translate(s*2.6,-20); ctx.rotate(-g*s); ctx.fillStyle=s<0?'#e4d6bd':'#f7efe0'; rr(-4,-1,8,13,3); ctx.fill(); nwTrazo(1.8); ctx.fillStyle='#2b2030'; rr(-4.2,9,10,11,2.4); ctx.fill(); nwTrazo(1.8); ctx.restore(); }
  nwForma(AZ,()=>{ ctx.moveTo(-9,-42); ctx.lineTo(9,-42); ctx.lineTo(9.5,-19); ctx.lineTo(-13,-15); },2.2); ctx.strokeStyle='#f7efe0'; ctx.lineWidth=3; nwLin(-8,-40,8,-23); ctx.fillStyle='#d8362a'; ctx.fillRect(-7,-44,15,5); ctx.fillRect(-10,-23,19.5,4); ctx.fillStyle='#e5a93b'; for(const y of [-35,-29]){ circ(5,y,1.5); ctx.fill(); } nwElip('#e5a93b',-6,-41,5.5,3,.1,1.6);
  nwElip(PI,2,-52,9.4,9.6); ctx.fillStyle='#2e1f19'; ctx.beginPath(); ctx.moveTo(-8,-57); ctx.lineTo(-2,-58); ctx.lineTo(-3,-49); ctx.lineTo(-7,-47); ctx.fill(); nwOjos([6.4],-53,2.9,false); ctx.strokeStyle='#2e1f19'; ctx.lineWidth=2; nwLin(3.6,-57.4,9.4,-57); ctx.strokeStyle='#7a4a34'; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(7,-48.5,3,.2,2); ctx.stroke();
  nwForma('#223b6e',()=>{ ctx.moveTo(-8,-58); ctx.lineTo(-9,-72); ctx.lineTo(11,-72); ctx.lineTo(10,-58); },2.2); ctx.fillStyle='#d8362a'; ctx.fillRect(-7.6,-62,17,3.6); nwElip('#e5a93b',2,-67,3,3,0,1.4); nwForma('#f7efe0',()=>{ ctx.moveTo(-1,-72); ctx.quadraticCurveTo(-3,-82,3,-85); ctx.quadraticCurveTo(6,-79,4,-72); },1.8); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=3; nwLin(8,-58,16,-56.5);
  const an=t>=0?(baja?1.5:t<.24?-2.3-t*2:-1.8+Math.min(1,(t-.24)/.3)*2.5):pa?-1.2:corre?.5+Math.sin(f)*.4:.8; if(t>.24&&t<.75){ ctx.strokeStyle='rgba(255,250,235,.8)'; ctx.lineWidth=9; ctx.lineCap='round'; ctx.beginPath(); if(baja) ctx.arc(2,-22,36,.7,2.3); else ctx.arc(4,-34,42,-1.6,an-.1); ctx.stroke(); }
  ctx.save(); ctx.translate(3,-37); ctx.rotate(an); ctx.lineCap='round'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=8.5; nwLin(0,0,12,0); ctx.strokeStyle=AZ; ctx.lineWidth=5; nwLin(0,0,11,0); ctx.translate(14,0); if(t<0) ctx.rotate(pa?.4:-an-.5); if(!pa){ const S=(c,w)=>{ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath(); ctx.moveTo(2,0); ctx.quadraticCurveTo(16,-4,31,3); ctx.stroke(); }; S('#3B2618',6); S('#dfe4ee',3); nwElip('#e5a93b',2,0,3,5.5,0,1.8); } nwElip(PI,0,0,3.8,3.8,0,1.6); ctx.restore(); ctx.restore(); ctx.globalAlpha=1;
};
