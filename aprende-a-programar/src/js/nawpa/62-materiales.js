"use strict";
/* =========================================================
   ÑAWPA · IDENTIDAD VISUAL (MUESTRA) 1: MATERIALES
   Cada leyenda tiene su material: Cantuña = piedra tallada y madera de obra · El gallo = cal, hierro forjado y papel picado · Pichincha = tierra, paja y lona.
   Las texturas se pintan una vez con código, como acuarela (manchas, grano y línea de tinta de grosor variable), y las casillas toman su pedazo.
   La luz viene de arriba a la derecha, igual que en los fondos del profesor.
   Vale para todos los niveles.
   ========================================================= */

const nwMu=()=>!!level;
const NW_LADO=320, nwTex={};   // lado de la textura (8 casillas); se repite sin costura
const nwAz=(s)=>{ let a=s*7919+13; return ()=>{ a=(a*16807)%2147483647; return (a%100000)/100000; }; };   // azar que siempre da lo mismo

/* pinta en un lienzo aparte con las mismas funciones del juego (usan ctx) */
function nwLienzo(w,h,f,s=2){ const c=document.createElement('canvas'); c.width=Math.ceil(w*s); c.height=Math.ceil(h*s); const g=c.getContext('2d'), o=ctx; g.scale(s,s); ctx=g; try{ f(g); } finally { ctx=o; } return c; }
/* repite lo pintado alrededor, para que la textura no tenga costura */
const nwVuelta=(x,y,r,f)=>{ for(const a of [-NW_LADO,0,NW_LADO]) for(const b of [-NW_LADO,0,NW_LADO]) if(x+a+r>0&&x+a-r<NW_LADO&&y+b+r>0&&y+b-r<NW_LADO){ ctx.save(); ctx.translate(x+a,y+b); f(); ctx.restore(); } };

/* línea de tinta: el grosor cambia como el de un pincel */
function nwPluma(P,w=1.5,color,cerrada,s=1){
  const g=ctx, n=P.length; g.save(); g.strokeStyle=color||'rgba(59,38,24,.88)'; g.lineCap='round'; g.lineJoin='round'; let k=s*3.1;
  for(let i=0;i<(cerrada?n:n-1);i++){ const a=P[i], b=P[(i+1)%n], L=Math.hypot(b[0]-a[0],b[1]-a[1]), m=Math.max(1,Math.round(L/9)); for(let j=0;j<m;j++){ k+=.62; g.lineWidth=Math.max(.5,w*(.82+.42*Math.sin(k)+.16*Math.sin(k*2.7))); g.beginPath(); g.moveTo(a[0]+(b[0]-a[0])*j/m,a[1]+(b[1]-a[1])*j/m); g.lineTo(a[0]+(b[0]-a[0])*(j+1)/m,a[1]+(b[1]-a[1])*(j+1)/m); g.stroke(); } }
  g.restore();
}
const nwCamino=P=>{ ctx.beginPath(); P.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1])); ctx.closePath(); };
/* contorno de una piedra: rectángulo de esquinas gastadas y lados que tiemblan */
function nwIrreg(w,h,az,t=1.6,r=6){ const P=[], lado=(x0,y0,x1,y1)=>{ const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/14)); for(let i=0;i<=n;i++) P.push([x0+(x1-x0)*i/n+(az()-.5)*t,y0+(y1-y0)*i/n+(az()-.5)*t]); };
  const q=()=>r*(.5+az()*.8), a=q(),b=q(),c=q(),d=q(); lado(a,0,w-b,0); lado(w,b,w,h-c); lado(w-c,h,d,h); lado(0,h-d,0,a); return P; }

/* mancha de acuarela: transparente, para poner encima de cualquier color */
function nwMancha(){ return nwTex.mancha||(nwTex.mancha=nwLienzo(NW_LADO,NW_LADO,g=>{ const z=nwAz(5);
  for(let k=0;k<150;k++){ const x=z()*NW_LADO,y=z()*NW_LADO,r=8+z()*42,cl=z()<.45,a=.035+z()*.075,al=.45+z()*.5,ro=z()*3; nwVuelta(x,y,r,()=>{ ctx.rotate(ro); ctx.scale(1,al); const d=ctx.createRadialGradient(0,0,r*.1,0,0,r), c=cl?'255,248,226':'74,42,40'; d.addColorStop(0,`rgba(${c},${a})`); d.addColorStop(.82,`rgba(${c},${a*1.25})`); d.addColorStop(.95,`rgba(${c},${a*.5})`); d.addColorStop(1,`rgba(${c},0)`); ctx.fillStyle=d; ctx.beginPath(); ctx.arc(0,0,r,0,7); ctx.fill(); }); }
  for(let k=0;k<5200;k++){ ctx.fillStyle=z()<.5?'rgba(60,34,24,.085)':'rgba(255,250,232,.13)'; const e=.6+z()*1.1; ctx.fillRect(z()*NW_LADO,z()*NW_LADO,e,e); } })); }
/* pone la mancha dentro de lo último recortado */
const nwMoja=(x,y,w,h,a=1)=>{ const o=ctx.globalAlpha; ctx.globalAlpha=o*a; const m=nwMancha(), sx=((x%NW_LADO)+NW_LADO)%NW_LADO, sy=((y%NW_LADO)+NW_LADO)%NW_LADO; for(let j=-sy;j<h;j+=NW_LADO) for(let i=-sx;i<w;i+=NW_LADO) ctx.drawImage(m,x+i,y+j,NW_LADO,NW_LADO); ctx.globalAlpha=o; };

/* relieve tallado: surco oscuro con filo de luz del lado contrario */
const nwTalla=f=>{ ctx.lineCap='round'; ctx.lineJoin='round'; ctx.save(); ctx.translate(-.9,1); ctx.strokeStyle='rgba(255,250,232,.75)'; ctx.lineWidth=1.8; f(); ctx.restore(); ctx.strokeStyle='rgba(66,42,30,.62)'; ctx.lineWidth=1.7; f(); };
const NW_TALLAS=[ r=>{ ctx.beginPath(); for(const [i,[x,y]] of [[-1,-3],[1,-3],[1,-2],[2,-2],[2,-1],[3,-1],[3,1],[2,1],[2,2],[1,2],[1,3],[-1,3],[-1,2],[-2,2],[-2,1],[-3,1],[-3,-1],[-2,-1],[-2,-2],[-1,-2]].entries()) ctx[i?'lineTo':'moveTo'](x*r/3,y*r/3); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.arc(0,0,r*.26,0,7); ctx.stroke(); },
  r=>{ ctx.beginPath(); ctx.arc(0,0,r*.46,0,7); ctx.stroke(); for(let k=0;k<12;k++){ const a=k*Math.PI/6; ctx.beginPath(); ctx.moveTo(Math.cos(a)*r*.62,Math.sin(a)*r*.62); ctx.lineTo(Math.cos(a)*r*(k%2?.82:1),Math.sin(a)*r*(k%2?.82:1)); ctx.stroke(); } },
  r=>{ ctx.beginPath(); for(let k=0;k<44;k++){ const a=k*.3, q=r*(1-k/50); ctx[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q); } ctx.stroke(); } ];

/* ---------- texturas de pared ---------- */
const NW_PARED={
 /* Cantuña: sillares de andesita, grandes y desiguales, algunos tallados */
 0(){ const z=nwAz(11), T0=['#cbbca3','#bfae94','#d5c8b0','#b3a48e','#c6b293','#bdb2a3'], filas=[46,38,42,34,44,36,42,38]; ctx.fillStyle='#75614f'; ctx.fillRect(0,0,NW_LADO,NW_LADO); let y=0, talla=0;
  filas.forEach((h,f)=>{ const cortes=[]; let s=0; while(s<NW_LADO-40){ const w=38+z()*46; cortes.push(w); s+=w; } const esc=NW_LADO/s; let x=(f*53)%NW_LADO;
   for(const w0 of cortes){ const w=w0*esc, c=T0[Math.floor(z()*6)], P=nwIrreg(w-2.6,h-2.6,z), t=w>50&&h>36&&z()<.42?talla++%3:-1, ci=z(), gr=[z(),z(),z()], px=x, py=y;
    nwVuelta(px+w/2,py+h/2,w,()=>{ ctx.translate(-w/2+1.3,-h/2+1.3); nwCamino(P); ctx.fillStyle=c; ctx.fill(); ctx.save(); ctx.clip(); const d=ctx.createLinearGradient(0,h,w*.55,0); d.addColorStop(0,'rgba(72,44,46,.34)'); d.addColorStop(.45,'rgba(72,44,46,.04)'); d.addColorStop(1,'rgba(255,248,224,.36)'); ctx.fillStyle=d; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle='rgba(255,251,236,.62)'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(5,2.4); ctx.lineTo(w-6,2.2); ctx.lineTo(w-4.4,h-9); ctx.stroke(); ctx.strokeStyle='rgba(70,42,38,.28)'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(1.6,7); ctx.lineTo(2,h-4.6); ctx.lineTo(w-8,h-4.2); ctx.stroke();
      if(t>=0){ ctx.save(); ctx.translate(w/2,h/2-1); nwTalla(()=>NW_TALLAS[t](Math.min(w,h)*.3)); ctx.restore(); }
      else for(let k=0;k<4;k++){ ctx.strokeStyle='rgba(76,50,36,.3)'; ctx.lineWidth=1; const q=8+gr[0]*(w-26)+k*4.2, r=8+gr[1]*(h-22); nwLin(q,r+5,q+3.4,r); }   // golpes de cincel
      if(ci<.22){ ctx.strokeStyle='rgba(66,42,30,.5)'; ctx.lineWidth=1.1; ctx.beginPath(); ctx.moveTo(w*gr[2],0); ctx.lineTo(w*gr[2]+5,h*.3); ctx.lineTo(w*gr[2]-1,h*.52); ctx.stroke(); } ctx.restore(); nwPluma(P,1.25,'rgba(59,38,24,.72)',true,px+f); }); x+=w; } y+=h; });
  nwMoja(0,0,NW_LADO,NW_LADO,1); },
 /* El gallo: pared encalada; se cae la cal y asoma el ladrillo */
 1(){ const z=nwAz(23); ctx.fillStyle='#eadbc0'; ctx.fillRect(0,0,NW_LADO,NW_LADO);
  for(let k=0;k<30;k++){ const x=z()*NW_LADO,y=z()*NW_LADO,r=18+z()*40,c=['rgba(214,150,104,.17)','rgba(255,248,228,.4)','rgba(150,120,130,.12)'][k%3],q=z(); nwVuelta(x,y,r*1.6,()=>{ ctx.rotate(q); const P=[]; for(let j=0;j<16;j++){ const a=j*Math.PI/8; P.push([Math.cos(a)*r*1.3*(.8+.3*Math.sin(j*2.3+k)),Math.sin(a)*r*.7*(.8+.3*Math.cos(j*1.7+k))]); } nwCamino(P); ctx.fillStyle=c; ctx.fill(); ctx.strokeStyle='rgba(150,96,66,.09)'; ctx.lineWidth=1.4; ctx.stroke(); }); }
  for(let k=0;k<7;k++){ const x=30+(k*137)%NW_LADO,y=24+(k*89)%NW_LADO,w=34+z()*34,h=20+z()*18,s=z(); nwVuelta(x,y,w,()=>{ const P=[]; for(let j=0;j<30;j++){ const a=j*Math.PI/15, q=.86+.1*Math.sin(a*2+k)+.07*Math.sin(a*5+k*2)+.035*Math.sin(j*2.4); P.push([Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.7)*w/2*q,Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.7)*h/2*q]); } nwCamino(P); ctx.fillStyle='#8c4b35'; ctx.fill(); ctx.save(); ctx.clip(); for(let r=-3;r<4;r++) for(let c=-4;c<4;c++){ ctx.fillStyle=['#b9694a','#c67a56','#a95c42'][Math.abs(r*3+c+k)%3]; rr(c*13+(r&1?6:0)+.8,r*7+.8,11.6,5.7,1.6); ctx.fill(); } ctx.strokeStyle='rgba(60,30,28,.4)'; ctx.lineWidth=3.4; nwCamino(P); ctx.stroke(); ctx.restore(); nwPluma(P,1.1,'rgba(92,58,40,.6)',true,s*9); }); }
  for(let k=0;k<9;k++){ const x=z()*NW_LADO,y=z()*NW_LADO,d=[z(),z(),z(),z()]; nwVuelta(x,y,40,()=>{ nwPluma([[0,0],[4+d[0]*8,8+d[1]*6],[1+d[2]*6,18+d[3]*6],[8+d[0]*9,28]],.8,'rgba(92,58,40,.42)',false,k); }); }
  nwMoja(0,0,NW_LADO,NW_LADO,1); },
 /* Pichincha: tierra negra de páramo en capas, con raíces y piedras redondas */
 2(){ const z=nwAz(37), C=['#7d5f43','#6b4f39','#8a6b4a','#5d4535','#76583f']; ctx.fillStyle=C[1]; ctx.fillRect(0,0,NW_LADO,NW_LADO); const on=(x,k)=>Math.sin(x*Math.PI*2/NW_LADO*(1+k%2)+k*1.9)*7+Math.sin(x*Math.PI*2/NW_LADO*3+k)*3;
  for(let k=0;k<=8;k++){ ctx.fillStyle=C[k%8%5]; ctx.beginPath(); ctx.moveTo(0,NW_LADO); for(let x=0;x<=NW_LADO;x+=8) ctx.lineTo(x,k*40+on(x,k%8)); ctx.lineTo(NW_LADO,NW_LADO); ctx.fill(); if(k>0){ const P=[]; for(let x=0;x<=NW_LADO;x+=8) P.push([x,k*40+on(x,k%8)]); nwPluma(P,1,'rgba(44,26,20,.45)',false,k); } }
  for(let k=0;k<30;k++){ const x=z()*NW_LADO,y=z()*NW_LADO,a=5+z()*13,b=a*(.62+z()*.3),c=['#a89a88','#94887b','#b9ab95','#857a72'][k%4],q=z()*3; nwVuelta(x,y,a+3,()=>{ const P=[]; for(let j=0;j<11;j++){ const t=j*Math.PI*2/11; P.push([Math.cos(t)*a*(.88+.16*Math.sin(j*2+k)),Math.sin(t)*b*(.88+.16*Math.cos(j*3+k))]); } ctx.fillStyle='rgba(34,20,18,.35)'; ctx.beginPath(); ctx.ellipse(-1.6,2.4,a,b,0,0,7); ctx.fill(); nwCamino(P); ctx.fillStyle=c; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle='rgba(56,34,38,.34)'; ctx.beginPath(); ctx.ellipse(-a*.4,b*.6,a,b*.8,.3,0,7); ctx.fill(); ctx.fillStyle='rgba(255,248,226,.42)'; ctx.beginPath(); ctx.ellipse(a*.32,-b*.45,a*.48,b*.3,.2,0,7); ctx.fill(); ctx.restore(); nwPluma(P,1.15,'rgba(44,26,20,.8)',true,q); }); }
  for(let k=0;k<16;k++){ const x=z()*NW_LADO,y=z()*NW_LADO,d=[z(),z(),z()]; nwVuelta(x,y,46,()=>{ nwPluma([[0,0],[5-d[0]*10,11],[2+d[1]*9,22],[-3+d[2]*10,36]],1.7,'rgba(196,160,112,.5)',false,k); nwPluma([[2,14],[10,20],[13,27]],1.1,'rgba(196,160,112,.42)',false,k+3); }); }
  nwMoja(0,0,NW_LADO,NW_LADO,1.2); } };
NW_PARED.c=()=>{ NW_PARED[0](); ctx.globalCompositeOperation='multiply'; ctx.fillStyle='#f2cf98'; ctx.fillRect(0,0,NW_LADO,NW_LADO); ctx.globalCompositeOperation='source-over'; };   // la cantera: la misma piedra, recién cortada y ocre
const nwPared=l=>nwTex['pared'+l]||(nwTex['pared'+l]=nwLienzo(NW_LADO,NW_LADO,NW_PARED[l]));
const nwParedDe=()=>level.luz==='cantera'?'c':level.techo?1:level.ley||0;
/* alero de tejas de barro: 4 casillas que se repiten */
const nwAlero=()=>nwTex.alero||(nwTex.alero=nwLienzo(160,30,()=>{ const z=nwAz(61); for(let k=-1;k<17;k++){ const x=k*10, C=['#c4593a','#b34c31','#d27350','#bd5a3c','#a8452e'][((k%16)+16)%16%5], P=[[x,2],[x+10.4,2],[x+10.6,17],[x+8.6,23],[x+5.2,25],[x+1.8,23],[x-.2,17]]; nwCamino(P); ctx.fillStyle=C; ctx.fill(); const d=ctx.createLinearGradient(x,0,x+10,0); d.addColorStop(0,'rgba(60,18,24,.42)'); d.addColorStop(.55,'rgba(255,214,170,.12)'); d.addColorStop(.8,'rgba(255,226,186,.42)'); d.addColorStop(1,'rgba(60,18,24,.2)'); ctx.fillStyle=d; ctx.fill(); nwPluma(P,1.1,'rgba(74,26,20,.8)',true,k&15); }
  ctx.save(); ctx.globalCompositeOperation='source-atop'; nwMoja(0,0,160,30,1.1); ctx.restore(); ctx.fillStyle='#b24a2f'; ctx.fillRect(0,1,160,6); ctx.fillStyle='rgba(255,220,180,.5)'; ctx.fillRect(0,1.6,160,1.6); for(let k=0;k<4;k++) nwPluma([[k*40,1],[k*40,7]],1.1,'rgba(74,26,20,.8)',false,k); }));
/* ventana encendida de las casas */
function nwVentana(x,y){ const P=[[x+7,y-9],[x+33,y-9],[x+33,y+31],[x+7,y+31]]; nwCamino(P); ctx.fillStyle='#6a4228'; ctx.fill(); nwPluma(P,1.6,NW_TINTA,true,x); const d=ctx.createLinearGradient(0,y-6,0,y+28); d.addColorStop(0,'#ffe3a0'); d.addColorStop(1,'#f0a24a'); ctx.fillStyle=d; ctx.fillRect(x+10.500,y-5.500,19,33); ctx.save(); ctx.beginPath(); ctx.rect(x+10.500,y-5.500,19,33); ctx.clip(); nwMoja(x+10,y-5,19,33,.8); ctx.restore(); ctx.fillStyle='#6a4228'; ctx.fillRect(x+19,y-5,2,33); ctx.fillRect(x+10,y+9,20,2); ctx.fillStyle='#8a5a38'; ctx.fillRect(x+4,y+30,32,4); nwPluma([[x+4,y+34],[x+36,y+34]],1.5,NW_TINTA,false,x); }

/* ---------- madera, hierro y soga ---------- */
/* tablón y tronco con veta; un lienzo largo del que se corta lo que haga falta */
const nwVeta=(k,w,h,claro,oscuro)=>nwTex[k]||(nwTex[k]=nwLienzo(w,h,g=>{ const z=nwAz(k.length*17), d=g.createLinearGradient(0,0,0,h); d.addColorStop(0,claro); d.addColorStop(.45,oscuro[0]); d.addColorStop(1,oscuro[1]); g.fillStyle=d; g.fillRect(0,0,w,h); nwMoja(0,0,w,h,1.3);
  for(let j=0;j<h/2.6;j++){ const y=1.5+j*2.6+z(), P=[]; let q=z()*6; for(let x=-4;x<=w+4;x+=12) P.push([x,y+Math.sin(x*.03+q+j)*1.1]); nwPluma(P,.75,z()<.6?'rgba(82,46,24,.36)':'rgba(255,232,186,.3)',false,j); }
  for(let k2=0;k2<w/70;k2++){ const x=20+k2*70+z()*30,y=h*(.3+z()*.4); g.strokeStyle='rgba(74,40,22,.6)'; g.lineWidth=1; for(const r of [1.4,3,4.6]){ g.beginPath(); g.ellipse(x,y,r*1.7,Math.min(r,h*.32),0,0,7); g.stroke(); } } }));
const nwMadera1=nwMadera, nwPalo1=nwPalo, nwSillar1=nwSillar, nwSoga1=nwSoga;
nwMadera=function(x,y,w,h){ if(!nwMu()) return nwMadera1(x,y,w,h);
  if(level.ley===1) return nwHierro(x,y,w,h);
  const t=nwVeta('tablon',480,24,'#e0b780',['#c08c55','#8d5d36']); ctx.save(); rr(x,y,w,h,2.5); ctx.clip(); for(let i=0;i<w;i+=480) ctx.drawImage(t,x+i,y,480,h); ctx.fillStyle='rgba(255,240,206,.6)'; ctx.fillRect(x,y,w,2); ctx.fillStyle='rgba(58,30,22,.3)'; ctx.fillRect(x,y+h-3.4,w,3.4); ctx.restore();
  nwPluma([[x+1,y],[x+w-1,y],[x+w,y+1],[x+w,y+h-1],[x+w-1,y+h],[x+1,y+h],[x,y+h-1],[x,y+1]],1.7,NW_TINTA,true,x*.01); if(w>50) for(const k of [9,w-9]){ ctx.fillStyle='#4a3a38'; circ(x+k,y+h/2,1.7); ctx.fill(); ctx.fillStyle='rgba(255,240,210,.7)'; circ(x+k+.5,y+h/2-.6,.6); ctx.fill(); } };
nwPalo=function(x,y0,y1){ if(!nwMu()) return nwPalo1(x,y0,y1); if(y1-y0<2) return; const h=y1-y0;
  if(level.ley===1){ ctx.fillStyle='#332b3a'; ctx.fillRect(x-2.6,y0,5.2,h); ctx.fillStyle='rgba(196,190,214,.55)'; ctx.fillRect(x+.8,y0,1.1,h); for(let y=y0+18;y<y1-20;y+=64){ ctx.fillStyle='#332b3a'; rr(x-4.6,y,9.2,4,1.6); ctx.fill(); circ(x,y-3,3.4); ctx.fill(); ctx.fillStyle='rgba(196,190,214,.6)'; circ(x+1,y-4,1.1); ctx.fill(); } nwPluma([[x-2.6,y0],[x-2.6,y1]],1.1,'#1d1420'); if(h>40){ ctx.fillStyle='#332b3a'; rr(x-7,y1-7,14,7,2); ctx.fill(); rr(x-4.8,y1-13,9.6,7,2); ctx.fill(); } return; }
  const t=nwVeta('tronco',480,9,'#a87545',['#c7955c','#6f4527']); ctx.save(); ctx.translate(x,y0); ctx.rotate(Math.PI/2); for(let i=0;i<h;i+=480) ctx.drawImage(t,0,0,Math.min(480,h-i)*2,18,i,-4.2,Math.min(480,h-i),8.4); ctx.restore(); nwPluma([[x-4.2,y0],[x-3.8,(y0+y1)/2],[x-4.2,y1]],1.5,NW_TINTA,false,x); nwPluma([[x+4.2,y0],[x+3.9,(y0+y1)/2],[x+4.2,y1]],1.1,NW_TINTA,false,x+4); };
nwSillar=function(x,y,w,h,c){ if(!nwMu()||h<14) return nwSillar1(x,y,w,h,c); const P=nwIrreg(w,h,nwAz(Math.round(w*3+h)),1.2,5); ctx.save(); ctx.translate(x,y); nwCamino(P); ctx.fillStyle=c||'#c9bca6'; ctx.fill(); ctx.save(); ctx.clip(); nwMoja(0,0,w,h,1.2); const d=ctx.createLinearGradient(0,h,w*.5,0); d.addColorStop(0,'rgba(66,38,40,.36)'); d.addColorStop(.5,'rgba(66,38,40,0)'); d.addColorStop(1,'rgba(255,248,226,.4)'); ctx.fillStyle=d; ctx.fillRect(0,0,w,h); ctx.fillStyle='rgba(255,252,238,.6)'; ctx.fillRect(4,1.6,w-8,2); ctx.restore(); nwPluma(P,1.6,NW_TINTA,true,w); ctx.restore(); };

/* baranda de hierro forjado: pletina con filo de luz y volutas que cuelgan */
function nwVoluta(x,y,r,s){ ctx.beginPath(); for(let k=0;k<=16;k++){ const a=Math.PI*(.5-s*0)-k*.42*s, q=r*(1-k/21); ctx[k?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q); } ctx.stroke(); }
const nwHierroTira=()=>nwTex.hierro||(nwTex.hierro=nwLienzo(80,26,g=>{ g.lineCap='round'; for(const [dx,dy,c,w] of [[0,0,'#1d1420',4],[0,0,'#3d3446',2.6],[.6,-.5,'rgba(190,184,210,.65)',.8]]){ g.strokeStyle=c; g.lineWidth=w; for(const x of [0,40,80]){ g.beginPath(); g.moveTo(x+dx,0); g.lineTo(x+dx,17+dy); g.stroke(); } for(const x of [20,60]){ g.save(); g.translate(dx,dy); nwVoluta(x-9,8,7,1); nwVoluta(x+9,8,7,-1); g.beginPath(); g.arc(x,3,17,.35,Math.PI-.35); g.stroke(); g.restore(); } } for(const x of [0,40,80]){ g.fillStyle='#1d1420'; g.beginPath(); g.moveTo(x-3.6,17); g.lineTo(x+3.6,17); g.lineTo(x,25); g.fill(); g.fillStyle='#d9a23a'; g.beginPath(); g.arc(x,17,2.7,0,7); g.fill(); } }));
function nwHierro(x,y,w,h){ const d=ctx.createLinearGradient(0,y,0,y+h); d.addColorStop(0,'#6b6078'); d.addColorStop(.25,'#443a50'); d.addColorStop(1,'#2a2233'); ctx.fillStyle=d; rr(x,y,w,h,2.4); ctx.fill(); ctx.fillStyle='rgba(222,216,236,.7)'; ctx.fillRect(x+2,y+1.2,w-4,1.4); ctx.fillStyle='#d9a23a'; for(let k=10;k<w-4;k+=20){ circ(x+k,y+h/2+.6,1.5); ctx.fill(); } nwPluma([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],1.5,'#1d1420',true,x*.01); }
function nwFleco(x,y,w){ const t=nwHierroTira(); for(let i=0;i<w-.5;i+=80){ const q=Math.min(80,w-i); ctx.drawImage(t,0,0,q*2,52,x+i,y,q,26); } }

/* papel picado: hojas caladas de colores, y focos que alumbran */
const NW_PICADO=['#c8402f','#e2a234','#2D7D7B','#f3e8d2','#80458f'];
const nwPicado=c=>nwTex['pic'+c]||(nwTex['pic'+c]=nwLienzo(28,30,g=>{ g.fillStyle=NW_PICADO[c]; g.beginPath(); g.moveTo(2,1); g.lineTo(26,1); g.lineTo(26,22); for(let k=0;k<4;k++) g.arc(23-k*6,22,3,0,Math.PI); g.closePath(); g.fill(); g.save(); g.clip(); nwMoja(0,0,28,30,1.4); g.fillStyle='rgba(50,20,40,.16)'; g.fillRect(0,0,9,30); g.restore(); g.globalCompositeOperation='destination-out'; g.beginPath(); for(let k=0;k<8;k++){ const a=k*Math.PI/4; g.moveTo(14,12); g.ellipse(14+Math.cos(a)*4.6,12+Math.sin(a)*4.6,2.3,1.15,a,0,7); } g.fill(); for(const x of [5.4,22.6]) for(const y of [6,12,18]){ g.beginPath(); g.moveTo(x,y-2); g.lineTo(x+1.7,y); g.lineTo(x,y+2); g.lineTo(x-1.7,y); g.fill(); } g.globalCompositeOperation='source-over'; g.strokeStyle='rgba(59,30,30,.6)'; g.lineWidth=.9; g.beginPath(); g.moveTo(2,1); g.lineTo(2,22); for(let k=3;k>=0;k--) g.arc(23-k*6,22,3,Math.PI,0,true); g.lineTo(26,1); g.stroke(); }));
function nwTiraPicado(x0,y0,x1,y1,cae,n,focos,s=1){ const Y=k=>y0+(y1-y0)*k+Math.sin(k*Math.PI)*cae, X=k=>x0+(x1-x0)*k; ctx.strokeStyle='#3b2a2c'; ctx.lineWidth=1.5; ctx.beginPath(); for(let k=0;k<=12;k++) ctx[k?'lineTo':'moveTo'](X(k/12),Y(k/12)); ctx.stroke();
  for(let j=0;j<n;j++){ const k=(j+.5)/n; ctx.save(); ctx.translate(X(k),Y(k)); ctx.rotate(Math.sin(frame*.045+j*.8+x0)*.1); ctx.scale(s,s); ctx.drawImage(nwPicado((j+Math.abs(Math.round(x0/40)))%5),-14,0,28,30); ctx.restore(); }
  if(focos) for(let j=0;j<=n;j+=focos){ const k=j/n, x=X(k), y=Y(k)+5; ctx.fillStyle='#3b2a2c'; ctx.fillRect(x-1.6,y-5,3.2,4); ctx.fillStyle='#ffe9ae'; circ(x,y+1.6,3.6); ctx.fill(); ctx.strokeStyle='#8a5a1c'; ctx.lineWidth=.9; ctx.stroke(); nwBrillo(x,y+1,40,'rgba(255,196,96,.5)'); } }

/* ---------- plataformas ---------- */
const nwTabla1=D.tabla.atras, nwGuir1=D.guirnalda.atras, nwDeco1=D.deco.atras;
const nwAmarre=(x,y)=>{ ctx.lineCap='round'; for(const [c,w] of [['#4f3820',3.4],['#dcbd86',1.9]]){ ctx.strokeStyle=c; ctx.lineWidth=w; for(const k of [-3,0,3]) nwLin(x-6,y+k+1.4,x+6,y+k-1.4); } };
/* la plataforma se pinta una vez y se guarda; lo único que se mueve es el papel picado */
D.tabla.atras=o=>{ if(!nwMu()) return nwTabla1(o); const y1=Math.min(o.y+230,nwPisoBajo(o.x+o.w/2,o.y)), k=[level.ley,o.w,Math.round(y1-o.y),DPR,o.cx%4].join(); const c=nwTex['tb'+k]||(nwTex['tb'+k]=nwLienzo(o.w+24,y1-o.y+16,()=>{ ctx.translate(12-o.x,8-o.y); nwTablaPinta(o); },DPR*1.2));
  if(level.ley===1){ const a=o.x+10,b=o.x+o.w-10; nwTiraPicado(a+2,o.y+22,b-2,o.y+22,13,Math.max(2,Math.round((b-a)/28)),0,.86); } ctx.drawImage(c,o.x-12,o.y-8,c.width/DPR/1.2,c.height/DPR/1.2); };
const nwTablaPinta=o=>{ const l=level.ley, s=Math.min(o.y+230,nwPisoBajo(o.x+o.w/2,o.y)), a=o.x+10, b=o.x+o.w-10;
  if(l===1){ for(const x of [a,b]) nwPalo(x,o.y+8,s); ctx.lineCap='round'; for(const [c,w] of [['#1d1420',5],['#443a50',3]]){ ctx.strokeStyle=c; ctx.lineWidth=w; nwVoluta(a+13,o.y+24,11,-1); nwVoluta(b-13,o.y+24,11,1); } nwHierro(o.x-5,o.y,o.w+10,10); nwFleco(o.x-1,o.y+9,o.w+2); return; }
  if(l===2){ for(const x of [a,b]) nwPalo(x,o.y+6,s); const y=o.y+13, h=Math.min(34,s-y-8); if(h>14){ const d=ctx.createLinearGradient(0,y,0,y+h); d.addColorStop(0,'#d9c79c'); d.addColorStop(1,'#a8926a'); ctx.save(); ctx.beginPath(); ctx.moveTo(a,y); ctx.lineTo(b,y); ctx.lineTo(b-2,y+h*.7); for(let k=4;k>0;k--){ const w=(b-a-4)/4; ctx.quadraticCurveTo(a+2+w*(k-.5),y+h*(1.1+.1*Math.sin(frame*.05+k)),a+2+w*(k-1),y+h*.7); } ctx.closePath(); ctx.fillStyle=d; ctx.fill(); ctx.clip(); nwMoja(o.x,y,o.w,h+10,1.6); ctx.fillStyle='#b23a26'; ctx.fillRect(a,y+h*.42,b-a,3.4); ctx.restore(); ctx.strokeStyle='rgba(59,38,24,.85)'; ctx.lineWidth=1.4; ctx.beginPath(); ctx.moveTo(b-2,y+h*.7); for(let k=4;k>0;k--){ const w=(b-a-4)/4; ctx.quadraticCurveTo(a+2+w*(k-.5),y+h*(1.1+.1*Math.sin(frame*.05+k)),a+2+w*(k-1),y+h*.7); } ctx.stroke(); }
    nwTroncos(o.x-5,o.y,o.w+10,13); nwAmarre(a,o.y+7); nwAmarre(b,o.y+7); return; }
  for(const x of [a,b]) nwPalo(x,o.y+6,s); const t=Math.min(s-8,o.y+78); if(t>o.y+34) for(const [p,q] of [[[a,o.y+20],[b,t]],[[b,o.y+20],[a,t]]]){ ctx.save(); const L=Math.hypot(q[0]-p[0],q[1]-p[1]); ctx.translate(...p); ctx.rotate(Math.atan2(q[1]-p[1],q[0]-p[0])-Math.PI/2); ctx.scale(.62,1); nwPalo(0,0,L); ctx.restore(); }
  for(const x of [a,b]){ nwAmarre(x,o.y+21); if(t>o.y+34) nwAmarre(x,t); } nwMadera(o.x-5,o.y,o.w+10,13); };
function nwTroncos(x,y,w,h){ const t=nwVeta('tronco',480,9,'#a87545',['#c7955c','#6f4527']); for(let i=0;i<w;i+=480) ctx.drawImage(t,0,0,Math.min(480,w-i)*2,18,x+i,y,Math.min(480,w-i),h); ctx.fillStyle='rgba(255,240,206,.5)'; ctx.fillRect(x+3,y+1.4,w-6,2); nwPluma([[x+2,y],[x+w-2,y],[x+w,y+h/2],[x+w-2,y+h],[x+2,y+h],[x,y+h/2]],1.6,NW_TINTA,true,x*.01); for(const e of [x+3.4,x+w-3.4]){ ctx.fillStyle='#e0bc86'; ctx.beginPath(); ctx.ellipse(e,y+h/2,3.4,h/2-.6,0,0,7); ctx.fill(); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.2; ctx.stroke(); ctx.lineWidth=.7; ctx.beginPath(); ctx.ellipse(e,y+h/2,1.6,h/4,0,0,7); ctx.stroke(); } }
D.guirnalda.atras=o=>{ if(!nwMu()) return nwGuir1(o); const n=Math.ceil(o.n/7), w=o.w/n; for(let i=0;i<n;i++) nwTiraPicado(o.x+i*w,o.y,o.x+(i+1)*w,o.y,34,9,3); };

/* ---------- casillas ---------- */
const nwCasilla4=nwCasilla;
const nwSol=(a,b)=>'#▒▓'.includes(at(a,b)||'.')||a<0||a>=GW||b>=GH;
nwCasilla=function(ch,x,y,c,r){
  if(!nwMu()) return nwCasilla4(ch,x,y,c,r);
  const l=level.ley||0, m=nwPared(nwParedDe()), K=NW_LADO/8, R=k=>nwRnd(c,r,k), libre=!nwSol(c,r-1)&&at(c,r-1)!=='≈', md=k=>((k%8)+8)%8; let h=0; while(h<6&&nwSol(c,r-1-h)) h++;
  ctx.drawImage(m,md(c)*K*2,md(r)*K*2,K*2,K*2,x,y,T,T);
  if(ch==='▓'){ if(l===2){ ctx.fillStyle='rgba(52,74,104,.62)'; ctx.fillRect(x,y,T,T); ctx.strokeStyle='rgba(214,234,250,.6)'; ctx.lineWidth=1.5; for(let k=0;k<3;k++){ const q=x+5+R(k+8)*30, w=y+3+R(k+10)*18; nwLin(q,w,q-1.5,w+8+R(k+12)*10); } }
    else { const t=nwVeta('tablon',480,24,'#e0b780',['#c08c55','#8d5d36']); ctx.drawImage(t,md(c)*80,0,80,48,x,y+13,T,13); nwPluma([[x,y+13],[x+T,y+13]],1.4,NW_TINTA,false,c); nwPluma([[x,y+26],[x+T,y+26]],1.7,NW_TINTA,false,c+2); ctx.fillStyle='#4a3a38'; rr(x+16,y+11,8,17,1.6); ctx.fill(); ctx.fillStyle='#d9a23a'; circ(x+20,y+19.5,2); ctx.fill(); } }
  if(level.techo&&h===2&&c%4===1&&nwSol(c-1,r)&&nwSol(c+1,r)) nwVentana(x,y);
  /* hacia abajo se oscurece de a poco */
  { const a0=Math.min(.5,Math.max(0,h-.5)*.09), a1=Math.min(.5,(h+.5)*.09), d=ctx.createLinearGradient(0,y,0,y+T); d.addColorStop(0,`rgba(44,24,44,${a0})`); d.addColorStop(1,`rgba(44,24,44,${a1})`); ctx.fillStyle=d; ctx.fillRect(x,y,T,T); }
  const li=!nwSol(c-1,r)&&at(c-1,r)!=='≈', ld=!nwSol(c+1,r)&&at(c+1,r)!=='≈';
  if(li){ const d=ctx.createLinearGradient(x,0,x+15,0); d.addColorStop(0,'rgba(48,26,46,.46)'); d.addColorStop(1,'rgba(48,26,46,0)'); ctx.fillStyle=d; ctx.fillRect(x,y,15,T); }
  if(ld){ const d=ctx.createLinearGradient(x+T-9,0,x+T,0); d.addColorStop(0,'rgba(255,248,222,0)'); d.addColorStop(1,'rgba(255,248,222,.55)'); ctx.fillStyle=d; ctx.fillRect(x+T-9,y,9,T); }
  const w=s=>(s>0?-1:1)*(1+R(20+s)*2.6); if(li) nwPluma([[x+1,y],[x+w(-1),y+T/2],[x+1,y+T]],2.2,NW_TINTA,false,r); if(ld) nwPluma([[x+T-1,y],[x+T+w(1),y+T/2],[x+T-1,y+T]],1.7,NW_TINTA,false,r+3);
  if(!nwSol(c,r+1)){ const d=ctx.createLinearGradient(0,y+T-12,0,y+T); d.addColorStop(0,'rgba(48,26,46,0)'); d.addColorStop(1,'rgba(48,26,46,.5)'); ctx.fillStyle=d; ctx.fillRect(x,y+T-12,T,12); nwPluma([[x,y+T-1],[x+T,y+T-1]],2.2,NW_TINTA,false,c); }
  if(ch==='▒'){ ctx.fillStyle='rgba(255,240,206,.25)'; ctx.fillRect(x,y,T,T); nwPluma([[x+20,y],[x+13+R(1)*14,y+13],[x+22,y+22],[x+10+R(3)*18,y+T]],2.4,NW_TINTA,false,c); nwPluma([[x+22,y+22],[x+37,y+28]],1.8,NW_TINTA,false,r); }
  if(!libre) return; const a=x-(li||at(c-1,r)==='≈'&&!nwSol(c-1,r)?5:0), b=x+T+(ld||at(c+1,r)==='≈'&&!nwSol(c+1,r)?5:0);
  if(l===2) return nwPaja(x,y,a,b,R,c);
  if(level.techo){ const d=ctx.createLinearGradient(0,y+14,0,y+32); d.addColorStop(0,'rgba(48,26,40,.5)'); d.addColorStop(1,'rgba(48,26,40,0)'); ctx.fillStyle=d; ctx.fillRect(x,y+14,T,18); const m=nwAlero(), e=m.width/160; ctx.drawImage(m,(c&3)*40*e,0,40*e,30*e,x,y-5,T+.3,30); for(const [q,w,f] of [[a,x-a,1],[x+T,b-x-T,35]]) if(w>0){ ctx.drawImage(m,f*e,0,w*e,30*e,q,y-5,w,30); } nwPluma([[a,y-4],[b,y-4]],2,NW_TINTA,false,c); return; }
  /* cornisa: losa clara tallada (Cantuña) o piedra con baranda de hierro (El gallo) */
  { const d=ctx.createLinearGradient(0,y+12,0,y+27); d.addColorStop(0,'rgba(48,26,40,.5)'); d.addColorStop(1,'rgba(48,26,40,0)'); ctx.fillStyle=d; ctx.fillRect(x,y+12,T,15); }
  ctx.save(); ctx.beginPath(); ctx.rect(a,y-3,b-a+.4,16); ctx.clip(); const d=ctx.createLinearGradient(0,y-3,0,y+13); d.addColorStop(0,l?'#d8c3a6':'#efe4cc'); d.addColorStop(.42,l?'#c2a888':'#dccbad'); d.addColorStop(.46,l?'#94785f':'#a99577'); d.addColorStop(1,l?'#b39879':'#cbb896'); ctx.fillStyle=d; ctx.fillRect(a,y-3,b-a+1,17); nwMoja(a,y-3,b-a+1,17,1.3);
  if(!l) for(let k=0;k<4;k++){ ctx.fillStyle='rgba(86,56,42,.45)'; rr(x+k*10+2.4,y+6,5.4,5.4,1); ctx.fill(); ctx.fillStyle='rgba(255,250,232,.55)'; ctx.fillRect(x+k*10+6.8,y+6.4,1.2,4.6); }   // dentículos
  ctx.fillStyle='rgba(255,253,240,.7)'; ctx.fillRect(a,y-2.4,b-a+1,2); ctx.restore();
  nwPluma([[a,y-3],[b,y-3]],2,NW_TINTA,false,c); nwPluma([[a,y+13],[b,y+13]],1.7,NW_TINTA,false,c+4); if(a<x) nwPluma([[a,y-3],[a,y+13]],1.8,NW_TINTA); if(b>x+T) nwPluma([[b,y-3],[b,y+13]],1.6,NW_TINTA);
  if((c+r)%2===0) nwPluma([[x+6+R(8)*22,y-3],[x+5+R(8)*22,y+4]],1,'rgba(59,38,24,.7)',false,c);
  if(l){ nwFleco2(x,y+14,c); return; }
  if(R(9)<.36) nwYerba(x+6+R(5)*26,y-3,R,['#4f6f3a','#6d9148','#8fb05a','#5c7f40'],R(4)<.45?'#e9b43c':0);
};
/* la baranda va calada con la cuadrícula para que calce entre casillas */
function nwFleco2(x,y,c){ ctx.drawImage(nwHierroTira(),(c&1)*80,0,80,52,x,y,T,26); }
function nwYerba(x,y,R,C,flor){ ctx.lineCap='round'; for(let k=0;k<7;k++){ const d=(k-3)*2.5, h=8+R(k+30)*10-Math.abs(k-3)*1.4; ctx.strokeStyle='rgba(42,38,22,.55)'; ctx.lineWidth=2.6; ctx.beginPath(); ctx.moveTo(x+d*.3,y); ctx.quadraticCurveTo(x+d*.4,y-h*.6,x+d,y-h); ctx.stroke(); ctx.strokeStyle=C[k%C.length]; ctx.lineWidth=1.6; ctx.stroke(); } if(flor){ for(const [a,b] of [[-3,-15],[4,-12]]){ ctx.fillStyle=flor; for(let k=0;k<5;k++){ circ(x+a+Math.cos(k*1.26)*2,y+b+Math.sin(k*1.26)*2,1.5); ctx.fill(); } ctx.fillStyle='#8a4a1c'; circ(x+a,y+b,1.1); ctx.fill(); } } }
/* pajonal: champa de paja que cuelga del borde */
function nwPaja(x,y,a,b,R,c){ const d=ctx.createLinearGradient(0,y-3,0,y+16); d.addColorStop(0,'#b9a95c'); d.addColorStop(.5,'#8f8a48'); d.addColorStop(1,'#5f6236'); ctx.fillStyle=d; ctx.beginPath(); ctx.moveTo(a,y-3); ctx.lineTo(b+.4,y-3); ctx.lineTo(b+.4,y+9); for(let k=5;k>=0;k--) ctx.quadraticCurveTo(a+(b-a)*(k+.6)/6,y+13+R(k+20)*10,a+(b-a)*k/6,y+8); ctx.closePath(); ctx.fill(); ctx.lineCap='round';
  for(let k=0;k<15;k++){ const q=a+(b-a)*(k+.5)/15, h=6+R(k+40)*13, s=(R(k+60)-.5)*5; ctx.strokeStyle=['#d8c67a','#a59a50','#ecdc98','#77743c'][k%4]; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(q,y-2); ctx.quadraticCurveTo(q+s,y+h*.5,q+s*1.3,y+h); ctx.stroke(); }
  nwPluma([[a,y-3],[b,y-3]],1.7,NW_TINTA,false,c); ctx.fillStyle='rgba(255,248,206,.45)'; ctx.fillRect(a,y-2.2,b-a,1.6);
  if(R(9)<.62) nwYerba(x+6+R(5)*26,y-2,k=>R(k)*1.25,['#c7b562','#e6d68e','#a3944a','#d6c474'],R(4)<.3?'#d9562f':0); }

/* ---------- cosas sueltas ---------- */
D.deco.atras=o=>{ if(!nwMu()||o.k!=='sacos') return nwDeco1(o); const x=nwCx(o), y=o.y+o.h; for(const [a,b,w] of [[-16,0,34],[15,0,34],[0,-19,33]]){ const X=x+a, Y=y+b, f=()=>{ ctx.beginPath(); ctx.moveTo(X-w/2+3,Y); ctx.quadraticCurveTo(X-w/2-3,Y-10,X-w/2+4,Y-19); ctx.quadraticCurveTo(X,Y-24,X+w/2-6,Y-20); ctx.lineTo(X+w/2+1,Y-23); ctx.lineTo(X+w/2-1,Y-16); ctx.quadraticCurveTo(X+w/2+3,Y-8,X+w/2-3,Y); ctx.quadraticCurveTo(X,Y+2,X-w/2+3,Y); ctx.closePath(); };
  f(); ctx.fillStyle='#d3b985'; ctx.fill(); ctx.save(); ctx.clip(); nwMoja(X-w,Y-26,w*2,30,1.4); const d=ctx.createLinearGradient(X-w/2,Y,X+w*.3,Y-22); d.addColorStop(0,'rgba(70,36,40,.42)'); d.addColorStop(.6,'rgba(70,36,40,0)'); d.addColorStop(1,'rgba(255,248,216,.4)'); ctx.fillStyle=d; ctx.fillRect(X-w,Y-26,w*2,30); ctx.fillStyle='rgba(178,58,38,.75)'; ctx.fillRect(X-w/2-2,Y-13,w+4,2.6); ctx.restore(); f(); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.5; ctx.stroke(); nwPluma([[X+w/2-6,Y-20],[X+w/2-9,Y-15],[X+w/2-12,Y-13]],1,'rgba(90,56,34,.7)'); } };
const nwLodo1=nwLodo; nwLodo=function(){ nwLodo1(); if(!nwMu()) return; for(let r=0;r<GH;r++) for(let c=Math.max(0,nwColX(camX));c<=Math.min(GW-1,nwColX(camX+W));c++) if(at(c,r)==='≈'){ const x=c*T, y=r*T, m=nwMancha(), k=c%8*80; ctx.drawImage(m,k,96,80,34,x,y+23,T+.3,17); const s=(frame*.3+c*37)%90; if(c%2===0){ ctx.strokeStyle='rgba(226,186,136,.5)'; ctx.lineWidth=1.3; nwLin(x+s*.3,y+25,x+s*.3+12,y+25); } } };
const nwViento1=D.viento.atras; D.viento.atras=o=>{ if(!nwMu()) return nwViento1(o); if(o.id&&!NAW.abre[o.id]) return; for(let k=0;k<6;k++){ const e=k*Math.min(9,o.w/14), g=ctx.createLinearGradient(0,o.y+o.h,0,o.y); g.addColorStop(0,'rgba(226,244,255,.075)'); g.addColorStop(1,'rgba(226,244,255,0)'); ctx.fillStyle=g; ctx.fillRect(o.x+e,o.y,o.w-2*e,o.h); } const h=o.h; const fr=ctx.fillRect; ctx.fillRect=()=>{}; try{ nwViento1(o); } finally { delete ctx.fillRect; } };

const nwRueda1=nwRueda; nwRueda=function(x,y,r,a){ if(!nwMu()||r<12) return nwRueda1(x,y,r,a); const c=nwTex['ru'+r]||(nwTex['ru'+r]=nwLienzo(r*2+6,r*2+6,g=>{ g.translate(r+3,r+3); circ(0,0,r); g.fillStyle='#b98450'; g.fill(); g.save(); g.clip(); nwMoja(-r,-r,r*2,r*2,1.6); g.strokeStyle='rgba(74,42,24,.4)'; g.lineWidth=.9; for(const k of [.35,.52,.86]){ circ(0,0,r*k); g.stroke(); } g.restore(); g.fillStyle='rgba(52,28,24,.78)'; for(let k=0;k<4;k++){ const q=k*Math.PI/2+.78; g.beginPath(); g.ellipse(Math.cos(q)*r*.52,Math.sin(q)*r*.52,r*.2,r*.13,q+1.57,0,7); g.fill(); } g.strokeStyle=NW_TINTA; g.lineWidth=1.8; circ(0,0,r); g.stroke(); g.fillStyle='#5b5562'; circ(0,0,r*.2); g.fill(); g.lineWidth=1.2; g.stroke(); },3)); ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.drawImage(c,-r-3,-r-3,r*2+6,r*2+6); ctx.restore(); };

/* sin tarjeta gráfica: el piso también se guarda en trozos de 8 x 8 casillas, como en 61-luces.js */
const nwCasillas1=nwCasillas, nwTrozos=new Map(); let nwTrozosDe=null;
nwCasillas=function(){ if(!nwMu()) return nwCasillas1(); if(nwTrozosDe!==grid){ nwTrozos.clear(); nwTrozosDe=grid; } const N=GL_N, M=GL_M, k0=v=>Math.floor(nwColX(v)/N), L=N*T+2*M;
  for(let j=Math.max(0,k0(camY));j<=Math.min(Math.floor((GH-1)/N),k0(camY+H));j++) for(let i=Math.max(0,k0(camX));i<=Math.min(Math.floor((GW-1)/N),k0(camX+W));i++){ let cl=DPR+''; for(let r=j*N;r<Math.min(GH,(j+1)*N);r++) cl+=grid[r].slice(i*N,(i+1)*N).join(''); if(!/[#▒▓]/.test(cl)) continue; const id=i+','+j; let t=nwTrozos.get(id);
    if(!t||t.cl!==cl){ t={cl,cv:nwLienzo(L,L,()=>{ ctx.translate(M-i*N*T,M-j*N*T); for(let r=Math.min(GH,(j+1)*N)-1;r>=j*N;r--) for(let c=i*N;c<Math.min(GW,(i+1)*N);c++){ const ch=grid[r][c]; if('#▒▓'.includes(ch)) nwCasilla(ch,c*T,r*T,c,r); } },DPR)}; nwTrozos.set(id,t); } ctx.drawImage(t.cv,i*N*T-M,j*N*T-M,L,L); } };

/* la fachada que levantan los diablillos pasa por la misma acuarela, sin salirse de la piedra */
const nwFachada1=nwFachada; nwFachada=function(){ const c=nwFachada1(); if(c.mojada) return c; c.mojada=true; const o=ctx, g=c.getContext('2d'); g.save(); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-atop'; ctx=g; try{ g.scale(1.6,1.6); nwMoja(0,0,c.width/1.6,c.height/1.6,1.5); } finally { ctx=o; g.restore(); } return c; };
/* la sombra que persigue: bocanadas de humo pintado en lugar de círculos lisos */
const nwBocanada=k=>nwTex['boc'+k]||(nwTex['boc'+k]=nwLienzo(110,110,()=>{ const z=nwAz(90+k), C=k===2?['190,60,46','236,120,64']:['70,20,50','112,34,62']; for(let j=0;j<15;j++){ const a=j*2.4, q=j?12+z()*22:0, x=55+Math.cos(a)*q, y=55+Math.sin(a)*q, r=15+z()*14, g=ctx.createRadialGradient(x+r*.3,y-r*.3,r*.1,x,y,r); g.addColorStop(0,`rgba(${C[1]},.75)`); g.addColorStop(.7,`rgba(${C[0]},.85)`); g.addColorStop(.92,`rgba(${C[0]},.5)`); g.addColorStop(1,`rgba(${C[0]},0)`); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r); } ctx.globalCompositeOperation='source-atop'; nwMoja(0,0,110,110,1.4); ctx.strokeStyle='rgba(30,10,30,.45)'; ctx.lineWidth=1.6; for(let j=0;j<4;j++){ ctx.beginPath(); ctx.arc(40+z()*30,40+z()*30,8+z()*10,z()*6,z()*6+2.6); ctx.stroke(); } },1.5));
D.caza.frente=()=>{ const z=NAW.caza; if(!z||z.x<camX-60) return; const g=ctx.createLinearGradient(z.x-230,0,z.x+30,0); g.addColorStop(0,'rgba(38,14,46,.98)'); g.addColorStop(.75,'rgba(92,24,46,.92)'); g.addColorStop(1,'rgba(226,85,63,0)'); ctx.fillStyle=g; ctx.fillRect(camX-50,camY-10,z.x-camX+80,H+20);
  for(let k=0;k<22;k++){ const fr=k>=8, j=fr?k-8:k, y=camY+j*(fr?38:66)-10, w=Math.sin(frame*.09+k*1.7)*13, t=(fr?74:96)+k%4*12, m=nwBocanada(k%4===2?2:k%2); ctx.save(); ctx.translate(z.x-(fr?14:48)+w,y); ctx.rotate(Math.sin(frame*.02+k*2)*.5+k); ctx.drawImage(m,-t/2,-t/2,t,t); ctx.restore(); }
  const y=nwCy(nwYo())+Math.sin(frame*.05)*30; nwBrillo(z.x-34,y,46,'rgba(255,170,60,.5)'); for(const s of [1,-1]){ const x=z.x-34+(s>0?-15:15); ctx.fillStyle='#ffd04a'; ctx.beginPath(); ctx.moveTo(x-s*15,y-11); ctx.quadraticCurveTo(x+s*2,y-6,x+s*12,y+4); ctx.quadraticCurveTo(x-s*4,y+12,x-s*15,y-11); ctx.fill(); nwTrazo(2.4); ctx.fillStyle='#5a1420'; circ(x+s*1,y+1,2.6); ctx.fill(); } };
