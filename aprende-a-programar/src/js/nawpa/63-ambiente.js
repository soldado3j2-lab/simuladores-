"use strict";
/* =========================================================
   ÑAWPA · IDENTIDAD VISUAL (MUESTRA) 2: AMBIENTE Y PERSONAJES
   Mientras llegan los fondos del Gallo y de Pichincha, cada leyenda tiene su hora: Cantuña de día, El gallo al atardecer con fiesta, Pichincha de madrugada en el pajonal.
   La capa media va un poco más clara y suave para que el personaje no se pierda entre las casas.
   ========================================================= */
const NW_AMBMU={tarde:[.94,.78,.80],neblina:[.80,.82,.92]};
/* hora del fondo: color que multiplica al de la leyenda (las ventanas y los focos se encienden después, para que de noche brillen) */
const NW_HORA=[{cantera:'#fbe3bd',noche:'#4d59a0',alba:'#eeb09a',cerro:'#67487f'},{fiesta:'#a98bc4',noche:'#5d64b0',cupula:'#525aa6'},{manana:'#fff3de',humo:'#e6c9ae',tormenta:'#5c6ba4'}];
const NW_CIELO2={neblina:[[0,'#5868a4'],[.35,'#9a93bd'],[.6,'#e7b3a8'],[.8,'#ffdcae']],manana:[[0,'#a9c4e6'],[.4,'#f0dcc8'],[.7,'#ffdcae'],[1,'#ffe9c4']],mediodia:[[0,'#dcebfa'],[1,'#fffaf0']],humo:[[0,'#c9b2a4'],[.5,'#eecaa6'],[.8,'#f7c792']]};
const nwHoraDe=l=>{ const q=level&&(level.ley||0)===l?level.luz:null; return NAW.amanece&&['cerro','cupula','humo'].includes(q)?['alba','tarde','manana'][l]:q||['dia','tarde','neblina'][l]; };
const nwIms=NW_CAPAS.map(k=>{ const im=new Image(); im.src=ILUS['ley_cantuna_plaza_'+k.n]; return im; }), nwFon={};
const nwDeg=(g,h,...c)=>{ const d=g.createLinearGradient(0,0,0,h); c.forEach(([p,q])=>d.addColorStop(p,q)); return d; };
/* fondo i (0 cielo, 1 lejos, 2 medio) de una leyenda; null mientras carga */
function nwFondo(i,l=level.ley||0,hora=nwHoraDe(l)){
  const id=l+'_'+i+'_'+hora, cae=NW_HORA[l][hora]; if(nwFon[id]) return nwFon[id]; const im=nwIms[i]; if(!(l===2&&i===2)&&(!im.complete||!im.naturalWidth)) return null;
  const FW=1800, FH=720;
  return nwFon[id]=nwLienzo(FW,FH,g=>{
    const pon=(suave)=>{ if(suave) g.filter=`blur(${suave}px)`; g.drawImage(im,0,0,FW,FH); g.filter='none'; }, tinte=(...c)=>{ g.save(); g.globalCompositeOperation='multiply'; const t=nwLienzo(FW,FH,h=>{ h.drawImage(im,0,0,FW,FH); h.globalCompositeOperation='source-in'; h.fillStyle=nwDeg(h,FH,...c); h.fillRect(0,0,FW,FH); },1); g.drawImage(t,0,0); g.restore(); }, velo=(...c)=>{ g.globalCompositeOperation='source-atop'; g.fillStyle=nwDeg(g,FH,...c); g.fillRect(0,0,FW,FH); g.globalCompositeOperation='source-over'; };
    const noche=()=>{ if(!cae) return; const t=nwLienzo(FW,FH,h=>{ h.drawImage(g.canvas,0,0,FW,FH); h.globalCompositeOperation='source-in'; h.fillStyle=cae; h.fillRect(0,0,FW,FH); },1); g.globalCompositeOperation='multiply'; g.drawImage(t,0,0); g.globalCompositeOperation='source-over'; };
    if(l===2&&i===2){ nwParamo(g,FW,FH); return noche(); }
    pon(i===2?1.3:0);
    if(l===0){ if(i===2) velo([.3,'rgba(247,243,230,.16)'],[.8,'rgba(247,240,222,.36)'],[1,'rgba(247,240,222,.44)']); if(i===1) velo([.3,'rgba(240,246,248,.06)'],[1,'rgba(246,244,232,.34)']); noche(); }
    if(l===1){ tinte(...[[[0,'#5a4a8e'],[.3,'#a8648f'],[.55,'#f0936c'],[.8,'#ffc98a']],[[.3,'#8d6a9c'],[1,'#c98a86']],[[.4,'#a87f9c'],[.75,'#c99a94'],[1,'#a9809a']]][i]); if(i===1) velo([.35,'rgba(255,176,120,.12)'],[.9,'rgba(255,190,140,.4)']);
      if(i<2) noche(); if(i===2){ velo([.5,'rgba(255,196,150,.1)'],[1,'rgba(92,58,110,.2)']); noche(); g.globalCompositeOperation='source-over'; const V=[[28,1050],[67,1050],[118,1055],[232,1052],[343,1047],[385,1047],[447,1065],[545,1050],[590,1050],[652,1062],[682,1062],[900,1060],[941,1060],[1067,1067],[1140,1067],[1298,1056],[284,988],[575,993]];
        for(const [a,b] of V){ const x=a*1.2857,y=(b-560)*1.2857, d=g.createRadialGradient(x,y,2,x,y,46); d.addColorStop(0,'rgba(255,206,110,.6)'); d.addColorStop(1,'rgba(255,160,80,0)'); g.fillStyle=d; g.fillRect(x-46,y-46,92,92); g.fillStyle='rgba(255,221,140,.88)'; g.fillRect(x-6,y-9,12,18); g.fillStyle='rgba(90,50,46,.75)'; g.fillRect(x-.8,y-9,1.6,18); g.fillRect(x-6,y-1,12,1.6); }
        for(const [x0,y0,x1,y1,c] of [[0,540,420,500,60],[420,500,905,470,74],[905,470,1330,520,66],[1330,520,1800,540,70]]){ g.strokeStyle='rgba(58,34,50,.7)'; g.lineWidth=2; g.beginPath(); for(let k=0;k<=30;k++) g[k?'lineTo':'moveTo'](x0+(x1-x0)*k/30,y0+(y1-y0)*k/30+Math.sin(k/30*Math.PI)*c); g.stroke(); for(let k=1;k<30;k+=2){ const x=x0+(x1-x0)*k/30,y=y0+(y1-y0)*k/30+Math.sin(k/30*Math.PI)*c+4, d=g.createRadialGradient(x,y,0,x,y,17); d.addColorStop(0,'rgba(255,232,160,1)'); d.addColorStop(.22,'rgba(255,205,110,.75)'); d.addColorStop(1,'rgba(255,160,70,0)'); g.fillStyle=d; g.fillRect(x-17,y-17,34,34); } } } }
    if(l===2){ tinte(...[NW_CIELO2[hora]||NW_CIELO2.neblina,hora==='mediodia'||hora==='manana'?[[.3,'#d6e0ee'],[1,'#e6ebe2']]:[[.3,'#8191bd'],[1,'#a9b6bd']]][i]); if(i===1) velo([.3,'rgba(236,206,206,.1)'],[.75,'rgba(238,222,214,.62)'],[1,'rgba(240,228,218,.8)']); noche(); }
  },1);
}
/* capa media de Pichincha: lomas de páramo con pajonal, chuquiraguas y piedras. Provisional, hasta tener el fondo del profesor */
function nwParamo(g,FW,FH){
  const z=nwAz(71), on=(x,k)=>{ const t=x/FW*Math.PI*2; return Math.sin(t+k*2.1)*34+Math.sin(t*2+k)*17+Math.sin(t*5+k*3)*6; };
  [[330,'#8c9aa0','#a3aa9c','rgba(225,216,214,'],[414,'#87906a','#9b9a68','rgba(228,219,206,'],[500,'#97894c','#716a3c','rgba(222,206,176,']].forEach(([y0,c0,c1,ni],k)=>{
    const cam=()=>{ g.beginPath(); g.moveTo(0,FH); for(let x=0;x<=FW;x+=10) g.lineTo(x,y0+on(x,k)); g.lineTo(FW,FH); g.closePath(); };
    cam(); const d=g.createLinearGradient(0,y0-50,0,y0+200); d.addColorStop(0,c0); d.addColorStop(1,c1); g.fillStyle=d; g.fill(); g.save(); g.clip(); nwMoja(0,0,FW,FH,1.5);
    for(let j=0;j<46;j++){ const x=z()*FW,y=y0+z()*190,r=30+z()*90; for(const e of [-FW,0,FW]){ const q=g.createRadialGradient(x+e,y,r*.2,x+e,y,r), c=z()<.5?'60,64,44':'250,232,180'; q.addColorStop(0,`rgba(${c},.13)`); q.addColorStop(.9,`rgba(${c},.17)`); q.addColorStop(1,`rgba(${c},0)`); g.fillStyle=q; g.fillRect(x+e-r,y-r,2*r,2*r); } } g.restore();
    const L=[]; for(let x=0;x<=FW;x+=10) L.push([x,y0+on(x,k)]); nwPluma(L,1.3+k*.4,`rgba(58,48,40,${.42+k*.16})`,false,k);
    if(k){ const n=k===1?520:1050; g.lineCap='round'; const M=[]; for(let j=0;j<n;j++){ const x=z()*FW, p=Math.pow(z(),1.4); M.push([x,y0+on(x,k)+p*200+2]); } M.sort((a,b)=>a[1]-b[1]);
      for(const [x,y] of M){ const q=(k===1?.55:.8)+(y-y0)/330, v=z(), hojas=k===1?5:7; for(let j=0;j<hojas;j++){ const e=(j-(hojas-1)/2)*3.4*q, h=(13+z()*13)*q; g.strokeStyle=v<.2?'rgba(76,74,40,.6)':[['#a9a46c','#bdb67c','#8f8f5c'],['#cbb45e','#e2cd86','#a8924a']][k-1][j%3]; g.lineWidth=1.7*q; g.beginPath(); g.moveTo(x+e*.2,y); g.quadraticCurveTo(x+e*.4,y-h*.65,x+e*1.5,y-h); g.stroke(); } }
      if(k===2) for(let j=0;j<11;j++){ const x=60+j*160+z()*50,y=y0+on(x,k)+34+z()*90; g.strokeStyle='#5d5a3a'; g.lineWidth=3; for(const e of [-14,-6,3,12]){ g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+e*.4,y-20,x+e,y-34-(e%5)); g.stroke(); for(let u=0;u<8;u++){ g.fillStyle=u%2?'#6f7a46':'#87904f'; g.beginPath(); g.ellipse(x+e*(u/8)+(u%2?3.4:-3.4),y-6-u*3.6,4,1.7,u%2?-.6:.6,0,7); g.fill(); } g.fillStyle='#d9662c'; g.beginPath(); g.ellipse(x+e,y-38-(e%5),3.8,6,e*.03,0,7); g.fill(); g.fillStyle='#f2b04a'; g.beginPath(); g.ellipse(x+e,y-42-(e%5),2.2,3,0,0,7); g.fill(); } } }
    const m=g.createLinearGradient(0,y0+30,0,y0+150); m.addColorStop(0,ni+'0)'); m.addColorStop(1,ni+(k<2?'.72)':'.3)')); g.save(); cam(); g.clip(); g.fillStyle=m; g.fillRect(0,y0+30,FW,FH); g.restore(); });
}

/* ---------- toda la pantalla: el escenario se ensancha con la ventana (de 800 a 1040 de ancho) ---------- */
function nwAncho(){
  const a=Math.max(800/H,Math.min(1040/H,innerWidth/innerHeight)), w=20*Math.round(H*a/20);   // múltiplo de 20 y nitidez de a décimas: las casillas caen en píxeles enteros
  document.documentElement.style.setProperty('--asp',a); if(w===W&&NGL.anchoR===(NGL.ok?w+','+DPR:0)) return; W=w; canvas.width=W*DPR; canvas.height=H*DPR; ctx.setTransform(DPR,0,0,DPR,0,0); NGL.anchoR=NGL.ok?w+','+DPR:0;
  if(NGL.ok){ NGL.R.resize(W,H,DPR); for(const f of NGL.fondos) f.width=W; NGL.ent=document.createElement('canvas'); NGL.ent.width=W*DPR; NGL.ent.height=H*DPR; NGL.ectx=NGL.ent.getContext('2d'); const v=NGL.entT; NGL.entT=PIXI.Texture.from(NGL.ent); NGL.entS.texture=NGL.entT; v.destroy(true); NGL.entS.width=W; NGL.entS.height=H; NGL.luzT.resize(W/4,H/4); NGL.luzF.width=W/4; NGL.mundo.filterArea=new PIXI.Rectangle(0,0,W,H); NGL.entS.filterArea=new PIXI.Rectangle(0,0,W*DPR,H*DPR); }
  if(level&&players.length) updateCam(true);
}
addEventListener('resize',nwAncho); nwAncho();
/* con tarjeta gráfica se dibuja al tamaño real de la pantalla (no a 800 px estirados); sin ella, o si va lento, a tamaño normal */
function nwNitidez(alta){ const r=window.devicePixelRatio||1; DPR=alta?Math.max(1,Math.min(r>1?2:1.6,Math.round(innerHeight/H*r*10)/10)):1; W=0; nwAncho(); }
/* una arena más angosta que la pantalla queda al centro */
const nwCam0=updateCam; updateCam=function(f){ nwCam0(f); if(level&&GW*T<W) camX=(GW*T-W)/2; };

/* ---------- personajes: sombra, grano de papel y filo de luz ---------- */
const nwPA=document.createElement('canvas'), nwPB=document.createElement('canvas'); let nwDentro=null;
const nwBrillo3=nwBrillo; nwBrillo=function(...a){ if(nwDentro) nwDentro.push(a); else { if(level&&level.luz==='neblina'&&a[4]==null) a[4]=.42; nwBrillo3(...a); } };   // de madrugada los faroles alumbran sin lavar los colores
/* pinta con f() en un lienzo aparte (f usa las coordenadas del mundo) y lo pasa por acuarela. filo: 0 a 1 */
function nwPintado(x,y,f,filo=1,w=170,h=165){
  if(nwDentro) return f(); const s=DPR*(w>220?1:1.3), cw=Math.round(w*s), ch=Math.round(h*s), x0=x-w/2, y0=y-h*.74, o=ctx, al=o.globalAlpha, zo=NGL.zoom||1;
  if(x0>camX+W/zo+20||x0+w<camX-20||y0>camY+H/zo+20||y0+h<camY-20) return;   // fuera de la pantalla no se pinta
  for(const c of [nwPA,nwPB]) if(c.width!==cw||c.height!==ch){ c.width=cw; c.height=ch; }
  const g=nwPA.getContext('2d'), k=nwPB.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation='source-over'; g.globalAlpha=1; g.clearRect(0,0,cw,ch); g.setTransform(s,0,0,s,-x0*s,-y0*s); nwDentro=[]; ctx=g; const bri=nwDentro;
  try{ g.save(); f(); g.restore(); g.globalCompositeOperation='source-atop'; g.globalAlpha=1; const d=g.createLinearGradient(x-24,y-8,x+20,y-52); d.addColorStop(0,'rgba(58,26,52,.3)'); d.addColorStop(.5,'rgba(58,26,52,.05)'); d.addColorStop(.62,'rgba(255,240,206,0)'); d.addColorStop(1,'rgba(255,240,206,.24)'); g.fillStyle=d; g.fillRect(x0,y0,w,h); g.setTransform(s,0,0,s,0,0); nwMoja(0,0,w,h,.42); g.globalCompositeOperation='source-over'; } finally { ctx=o; nwDentro=null; }
  if(al<.99) filo=0;   // parpadeando o escondido: sin filo, para que no quede un fantasma blanco
  if(filo){ k.setTransform(1,0,0,1,0,0); k.globalCompositeOperation='copy'; k.drawImage(nwPA,0,0); k.globalCompositeOperation='source-in'; k.fillStyle='#fff4d8'; k.fillRect(0,0,cw,ch); k.globalCompositeOperation='source-over'; o.globalAlpha=al*filo; for(const [a,b] of filo>.7?[[-1.5,0],[1.5,0],[0,-1.5],[0,1.5],[1.1,1.1],[-1.1,1.1],[1.1,-1.1],[-1.1,-1.1]]:[[1.2,-.4],[-1.2,-.4],[0,-1.3]]) o.drawImage(nwPB,x0+a,y0+b,w,h); }
  o.globalAlpha=al; o.drawImage(nwPA,x0,y0,w,h); for(const b of bri) nwBrillo(...b);
}
/* Cantuña ya viene pintado: solo el filo de luz, guardado por pose */
const nwPose1=nwPose, nwFilos={};
nwPose=function(hoja,pose,dy=0){
  if(hoja==='cantuna'&&nwMu()&&ctx.globalAlpha>.99){ const im=imgIlus('hoja_'+hoja), q=NW_HOJAS[hoja][pose]; if(im&&q){ const F=nwFilos[pose]||(nwFilos[pose]=nwLienzo(q[2]+16,q[3]+16,g=>{ for(let k=0;k<12;k++) g.drawImage(im,q[0],q[1],q[2],q[3],8+Math.cos(k*Math.PI/6)*4,8+Math.sin(k*Math.PI/6)*4,q[2],q[3]); g.globalCompositeOperation='source-in'; g.fillStyle='#fff4d8'; g.fillRect(0,0,q[2]+16,q[3]+16); },1)); ctx.drawImage(F,(-q[4]-8)/NW_FINO,(-q[3]-8)/NW_FINO+dy,(q[2]+16)/NW_FINO,(q[3]+16)/NW_FINO); } }
  return nwPose1(hoja,pose,dy); };
for(const t of ['toro','burro','gallina','gallito','vacaloca','musico','mula','campana']) if(D[t]&&D[t].draw){ const v=D[t].draw; D[t].draw=o=>nwMu()?nwPintado(nwCx(o),o.y+o.h,()=>v(o),.55,t==='campana'?120:170,t==='campana'?420:165):v(o); }
/* ---------- cuerpo humano: mismas medidas que Cantuña ---------- */
const nwRama=(P,w,c,b=1.15)=>{ ctx.lineCap='round'; ctx.lineJoin='round'; ctx.beginPath(); P.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1])); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=w+2*b; ctx.stroke(); ctx.strokeStyle=c; ctx.lineWidth=w; ctx.stroke(); };
const nwFig=(c,f,w=1.3)=>{ ctx.fillStyle=c; ctx.beginPath(); f(); ctx.closePath(); ctx.fill(); if(w){ ctx.strokeStyle=NW_TINTA; ctx.lineWidth=w; ctx.lineJoin='round'; ctx.stroke(); } };
const nwRaya=(c,w,f)=>{ ctx.strokeStyle=c; ctx.lineWidth=w; ctx.lineCap='round'; ctx.beginPath(); f(); ctx.stroke(); };
/* pierna con rodilla. th: muslo, k: cuánto dobla */
function nwPierna(hx,hy,th,k,c,bota,caña){ const kx=hx+Math.sin(th)*10.5, ky=hy+Math.cos(th)*10.5, b=th-k, ax=kx+Math.sin(b)*9, ay=ky+Math.cos(b)*9; nwRama([[hx,hy],[kx,ky],[ax,ay]],6.6,c); nwRaya('rgba(96,66,52,.4)',1,()=>{ ctx.moveTo(kx-2.4,ky-1); ctx.quadraticCurveTo(kx,ky+1.6,kx+2.6,ky-.4); ctx.moveTo(hx-1,hy+4); ctx.lineTo(kx-1.6,ky-3); });
  ctx.save(); ctx.translate(ax,ay); ctx.rotate(-b*.8); nwFig(bota,()=>{ ctx.moveTo(-3.8,-caña); ctx.lineTo(3.6,-caña); ctx.lineTo(3.8,-1); ctx.quadraticCurveTo(9.4,-.6,9.4,3); ctx.lineTo(-4,3); }); nwRaya('rgba(255,240,220,.4)',1.1,()=>{ ctx.moveTo(1.6,-caña+1.6); ctx.lineTo(2,-1.4); }); ctx.restore(); }
/* cabeza mirando a la derecha */
function nwCabeza(q){ const P=q.piel||'#cf8d5c';
  nwRama([[-.5,-44],[-.5,-40]],5.4,P); nwFig(P,()=>{ ctx.moveTo(-5,-60); ctx.quadraticCurveTo(6,-64,9.5,-57.5); ctx.lineTo(10,-54.6); ctx.quadraticCurveTo(11.6,-52.6,13,-50.7); ctx.quadraticCurveTo(12.6,-49.3,10.7,-49.3); ctx.quadraticCurveTo(11.3,-47.4,9.9,-45.8); ctx.quadraticCurveTo(7.4,-42.4,2.4,-42.8); ctx.quadraticCurveTo(-4.4,-43.4,-6.8,-49); ctx.quadraticCurveTo(-8.8,-56,-5,-60); });
  ctx.fillStyle='rgba(196,74,58,.26)'; ctx.beginPath(); ctx.ellipse(5,-48.4,3.2,2,0,0,7); ctx.fill(); ctx.fillStyle='rgba(74,34,40,.2)'; ctx.beginPath(); ctx.moveTo(-7,-50); ctx.quadraticCurveTo(-2,-45,4,-43); ctx.quadraticCurveTo(-4,-42.6,-7,-50); ctx.fill();
  if(q.mar){ nwRaya(NW_TINTA,1.4,()=>{ for(const s of [-1,1]){ ctx.moveTo(5.2,-53.4-s*1.8); ctx.lineTo(9,-53.4+s*1.8); } }); }
  else { ctx.fillStyle='#fffaf0'; ctx.beginPath(); ctx.ellipse(7.2,-53,2.1,2.7,0,0,7); ctx.fill(); ctx.fillStyle='#2a1712'; ctx.beginPath(); ctx.ellipse(7.9,-52.8,1.45,2.05,0,0,7); ctx.fill(); ctx.fillStyle='#fff'; ctx.beginPath(); ctx.arc(8.3,-53.8,.55,0,7); ctx.fill(); nwRaya('#2a1712',1.25,()=>{ ctx.moveTo(4.9,-54.2); ctx.quadraticCurveTo(7,-56.8,9.4,-54.9); }); }
  nwRaya(q.pelo,1.8,()=>{ ctx.moveTo(4.2,-58); ctx.quadraticCurveTo(7,-59.4,9.4,-57.7); }); nwRaya('rgba(110,54,38,.7)',.9,()=>{ ctx.moveTo(10.7,-49.5); ctx.quadraticCurveTo(11.6,-49.8,11.9,-50.6); });
  if(!q.bigote) nwRaya('#7a3326',1.2,()=>{ ctx.moveTo(5.8,-46.8); ctx.quadraticCurveTo(8.2,-45.1,10.2,-47.1); });
  if(q.patilla) nwFig(q.pelo,()=>{ ctx.moveTo(-6,-60); ctx.lineTo(2.4,-60); ctx.quadraticCurveTo(.6,-56,1.6,-51); ctx.quadraticCurveTo(1.6,-46,4.8,-44.4); ctx.quadraticCurveTo(-1,-43.6,-3.6,-47.4); ctx.quadraticCurveTo(-7.4,-50,-7.8,-55); },1);
  else nwFig(q.pelo,()=>{ ctx.moveTo(-5.4,-61); ctx.lineTo(4,-61); ctx.quadraticCurveTo(1.6,-57,1.4,-53); ctx.quadraticCurveTo(-2,-54,-3,-49); ctx.quadraticCurveTo(-5,-46.4,-7.4,-48.6); ctx.quadraticCurveTo(-9.6,-55,-5.4,-61); },1);
  nwFig(P,()=>ctx.ellipse(-.4,-51.2,2.2,3,-.15,0,7),1.05); nwRaya('rgba(110,54,38,.7)',.8,()=>{ ctx.moveTo(-1.2,-52.4); ctx.quadraticCurveTo(.8,-52.6,.2,-50); });
  if(q.bigote) nwFig(q.pelo,()=>{ ctx.moveTo(9.8,-49); ctx.quadraticCurveTo(13.6,-48,14.4,-50.4); ctx.quadraticCurveTo(14.6,-45.6,10,-46.2); ctx.quadraticCurveTo(6.4,-44.6,3.8,-47.6); ctx.quadraticCurveTo(6.6,-47,9.8,-49); },.8); }
const nwPaso=(f,s)=>[Math.sin(f)*.82*s+.06,Math.max(0,-Math.cos(f)*s)*1.15+.12];
/* brazo con codo; deja el lápiz en la mano. a: 0 = al frente, positivo = abajo */
function nwBrazo(a,c,puno,piel,d=.5){ const cx=Math.cos(a+d)*8, cy=Math.sin(a+d)*8, mx=cx+Math.cos(a-d*.7)*8.4, my=cy+Math.sin(a-d*.7)*8.4; nwRama([[0,0],[cx,cy],[mx,my]],5.4,c); nwRaya('rgba(30,16,30,.35)',1,()=>{ ctx.moveTo(cx-1.8,cy-1); ctx.lineTo(cx+1.4,cy+1.4); }); nwRama([[mx-Math.cos(a-d*.7)*1.6,my-Math.sin(a-d*.7)*1.6],[mx,my]],5.8,puno,.9); ctx.translate(mx+Math.cos(a-d*.7)*3,my+Math.sin(a-d*.7)*3); return ()=>nwFig(piel,()=>ctx.arc(0,0,3.1,0,7),1.1); }

/* lo común de los protagonistas: sombra, estela, silbido, giro */
function nwHeroe(p,color,dib){
  if(p.inv>0&&Math.floor(p.inv/5)%2===0&&playing) ctx.globalAlpha=.45; const a0=ctx.globalAlpha, pa=p.pared, oc=typeof nwOculto==='function'&&level.ley===2&&nwOculto(p);
  const e={p,pa,oc,aire:!p.onGround,t:p.marT>0?(18-p.marT)/18:-1,imp:p.impT>0,f:p.walkT*.24,plan:p.plan}; e.corre=!e.aire&&Math.abs(p.vx)>.4; e.baja=e.t>=0&&p.abajo; e.reb=e.aire&&p.rebT!=null&&lt-p.rebT<26; const x=nwCx(p), y=p.y+p.h+1;
  if(!e.aire){ ctx.fillStyle='rgba(48,26,40,.3)'; ctx.beginPath(); ctx.ellipse(x-2,y-1,17,3.4,0,0,7); ctx.fill(); }
  (p.sombra||[]).forEach(([a,b],i,l)=>{ if(i%2) return; ctx.globalAlpha=.08+.2*i/l.length; nwElip(color,a+p.w/2,b+p.h/2,18,26,.2,0); }); ctx.globalAlpha=a0;
  if(p.silT!=null&&lt-p.silT<34){ const k=(lt-p.silT)/34; ctx.globalAlpha=1-k; ctx.fillStyle='#ffd98a'; ctx.font='800 24px '+NW_LETRA; ctx.textAlign='center'; ctx.fillText('♪',x+p.facing*(22+k*14),p.y-14-k*22); ctx.globalAlpha=a0; }
  nwPintado(x,y,()=>{ ctx.translate(x+(pa?pa*2:0),y); ctx.scale((pa||p.facing)<0?-1:1,oc?.8:1); if(!e.aire&&!e.corre) ctx.scale(1,1+Math.sin(frame*.06)*.012); if(e.corre) ctx.translate(0,-Math.abs(Math.cos(e.f))*1.8);
    const gira=(a,b)=>{ ctx.translate(0,-28); ctx.rotate(a); ctx.translate(0,28); if(b) ctx.translate(0,b); }; if(p.disp) gira(Math.PI/2-Math.atan2(-p.disp.vy,Math.abs(p.disp.vx))); else if(e.reb&&!p.plan) gira((lt-p.rebT)/26*Math.PI*2); else if(e.imp) ctx.rotate(.3); else if(e.corre) ctx.rotate(.09); else if(e.baja) gira(.5); dib(e); },oc?0:1);
  ctx.globalAlpha=1; }
const nwPatas=(e,c,bota,caña)=>{ const L=e.corre?[nwPaso(e.f,1),nwPaso(e.f,-1)]:e.pa?[[.9,1.2],[-.3,.5]]:e.aire?(e.p.vy<1?[[1.05,1.35],[-.35,.45]]:[[.6,.8],[-.25,.7]]):[[.1,.06],[-.12,0]]; ctx.save(); nwPierna(-2.4,-22,L[1][0],L[1][1],c[1],bota,caña); nwPierna(2.2,-22,L[0][0],L[0][1],c[0],bota,caña); ctx.restore(); };
const nwAng=e=>e.t<.24?-2.3-e.t*2:-1.8+Math.min(1,(e.t-.24)/.3)*2.5;
const nwCorte=(e,an)=>{ if(e.t>.24&&e.t<.75) nwRaya('rgba(255,250,232,.82)',7,()=>{ if(e.baja) ctx.arc(2,-22,36,.7,2.3); else ctx.arc(4,-34,42,-1.6,an-.1); }); };

/* ---------- don Ramón ---------- */
function nwDonRamon(e){ const p=e.p, VI='#8a2b3c', AZ='#2f625e', AZ2='#234b49', NE='#2f2638', PI='#d39a6c', PE='#4a2f22', v=Math.sin(frame*.14)*2.4, an=e.t>=0?(e.baja?1.5:nwAng(e)):p.plan?-1.1:e.corre?.7+Math.sin(e.f)*.5:1.05;
  /* capa con vuelta dorada */
  if(p.plan){ const o=Math.sin(frame*.3)*3; for(const s of [-1,1]) nwFig(s<0?'#6e2030':VI,()=>{ ctx.moveTo(s*2,-43); ctx.quadraticCurveTo(s*24,-66+o,s*46,-46+o); ctx.quadraticCurveTo(s*38,-44,s*34,-36); ctx.quadraticCurveTo(s*27,-41,s*21,-32); ctx.quadraticCurveTo(s*13,-37,s*8,-28); ctx.lineTo(0,-36); }); nwRaya('#e5a93b',1.7,()=>{ for(const s of [-1,1]){ ctx.moveTo(s*44,-47+o); ctx.quadraticCurveTo(s*24,-64+o,s*3,-43); } }); nwRaya('rgba(50,14,30,.5)',1.1,()=>{ for(const s of [-1,1]) for(const [a,b] of [[34,-37],[21,-33]]){ ctx.moveTo(s*4,-42); ctx.quadraticCurveTo(s*a*.6,-54+o,s*a,b); } }); }
  else { const q=Math.min(18,Math.abs(p.vx)*2.8)+(e.imp?14:0), s=e.aire?Math.max(-14,Math.min(14,-p.vy*1.4)):0; nwFig(VI,()=>{ ctx.moveTo(5,-43); ctx.quadraticCurveTo(-10,-45,-13-q*.4,-28-s*.4); ctx.quadraticCurveTo(-15-q*.8,-16-s,-17-q,-6-s+v); ctx.quadraticCurveTo(-11-q*.8,-9-s+v,-8-q*.6,-5-s*.8-v*.6); ctx.quadraticCurveTo(-3-q*.3,-9-s*.5,3,-8); }); nwRaya('rgba(50,14,30,.5)',1.2,()=>{ ctx.moveTo(-6,-40); ctx.quadraticCurveTo(-11-q*.5,-24,-12-q*.8,-10-s); ctx.moveTo(-3,-38); ctx.quadraticCurveTo(-6-q*.3,-22,-6-q*.5,-9-s*.8); }); nwRaya('#e5a93b',1.5,()=>{ ctx.moveTo(-16.4-q,-7.6-s+v); ctx.quadraticCurveTo(-11-q*.8,-10.6-s+v,-8-q*.6,-6.8-s*.8-v*.6); }); }
  /* brazo de atrás, piernas */
  ctx.save(); ctx.translate(-2,-38); nwBrazo(e.corre?1.3-Math.sin(e.f)*.7:p.plan?-2.1:1.5,AZ2,'#f1e6d2',PI)(); ctx.restore(); nwPatas(e,['#efe3cc','#d6c5a8'],NE,5);
  /* levita, chaleco y corbatín */
  nwFig(AZ,()=>{ ctx.moveTo(-7.6,-42.6); ctx.quadraticCurveTo(0,-45,7.4,-42.6); ctx.quadraticCurveTo(9.6,-34,8,-24); ctx.lineTo(3,-22); ctx.quadraticCurveTo(-3,-18,-8,-11.6); ctx.quadraticCurveTo(-12.6,-13.4,-12,-20); ctx.quadraticCurveTo(-8.6,-30,-7.6,-42.6); });
  nwFig('#e9cf94',()=>{ ctx.moveTo(3,-42); ctx.lineTo(8,-41.4); ctx.quadraticCurveTo(9.8,-34,8.2,-24.4); ctx.lineTo(3.6,-23.4); ctx.quadraticCurveTo(5.4,-32,3,-42); },1.1); ctx.fillStyle='#8a5a1c'; for(const y of [-36,-32,-28]){ ctx.beginPath(); ctx.arc(7.2,y,.95,0,7); ctx.fill(); }
  nwRaya('#1d3d3b',1.4,()=>{ ctx.moveTo(2,-42); ctx.quadraticCurveTo(4.4,-33,2.6,-23); ctx.moveTo(-6,-27); ctx.lineTo(-1,-26); }); nwRaya('rgba(190,226,214,.4)',1.1,()=>{ ctx.moveTo(-.4,-41); ctx.quadraticCurveTo(1.6,-34,.6,-27); }); nwRaya('#e5a93b',1.1,()=>{ ctx.moveTo(4.4,-28); ctx.quadraticCurveTo(6,-25.6,8,-28); });
  nwCabeza({piel:PI,pelo:PE,patilla:1,bigote:1}); nwFig('#fbf3e2',()=>{ ctx.moveTo(-3,-43.4); ctx.lineTo(6.4,-43); ctx.lineTo(4,-40); ctx.lineTo(-2,-40.4); },1); nwFig('#b8342a',()=>{ ctx.moveTo(4,-41.4); ctx.lineTo(8.6,-44); ctx.lineTo(9.2,-39.6); ctx.closePath(); ctx.moveTo(4,-41.4); ctx.lineTo(7,-36.6); ctx.lineTo(3,-37.4); },1);
  /* sombrero de copa */
  nwFig(NE,()=>{ ctx.moveTo(-6.6,-60); ctx.quadraticCurveTo(-5.4,-68,-7.6,-77); ctx.quadraticCurveTo(1,-79.6,10,-77); ctx.quadraticCurveTo(7.8,-68,8.8,-60); }); ctx.fillStyle='rgba(214,204,232,.32)'; ctx.beginPath(); ctx.moveTo(4.4,-76.4); ctx.quadraticCurveTo(3,-68,4,-62); ctx.lineTo(6.4,-62); ctx.quadraticCurveTo(5.6,-69,7.6,-76); ctx.fill(); nwFig('#b8342a',()=>{ ctx.moveTo(-6.2,-65); ctx.quadraticCurveTo(1,-63,8.4,-65); ctx.lineTo(8.6,-60.6); ctx.quadraticCurveTo(1,-58.6,-6.5,-60.6); },.9); nwFig(NE,()=>{ ctx.moveTo(-13,-61.6); ctx.quadraticCurveTo(-8,-57,1,-57.2); ctx.quadraticCurveTo(11,-57,16,-61.6); ctx.quadraticCurveTo(9,-59.8,1,-60); ctx.quadraticCurveTo(-8,-59.8,-13,-61.6); });
  /* brazo y bastón */
  nwCorte(e,an); ctx.save(); ctx.translate(1.4,-38.4); const mano=nwBrazo(an,AZ,'#fbf3e2',PI,e.t>=0?.12:.5); ctx.rotate(e.t<0&&!p.plan?1.5-(e.corre?.35:0):an); const L=e.t>=0?26:21; nwRama([[-4,0],[L,0]],2.4,'#9a6432',1.1); nwRaya('rgba(255,226,170,.6)',.8,()=>{ ctx.moveTo(-2,-.7); ctx.lineTo(L-3,-.7); }); nwFig('#e5a93b',()=>ctx.arc(-5.4,0,3.3,0,7),1.1); ctx.fillStyle='rgba(255,250,220,.8)'; ctx.beginPath(); ctx.arc(-4.8,-1,1,0,7); ctx.fill(); nwFig('#5b5562',()=>ctx.rect(L-2.4,-1.8,3.4,3.6),.9); mano(); ctx.restore(); }

/* ---------- soldados: el héroe de Pichincha y la tropa salen del mismo molde ---------- */
function nwMilitar(q){ const R=q.r, PI=q.piel||'#cd9162', PE=q.pelo||'#3a261c';
  if(q.trenza) nwRama([[-7,-52],[-13,-44],[-11,-33]],3.6,'#33231c'); if(q.mochila){ nwFig('#8a5f3a',()=>{ ctx.moveTo(-6,-41); ctx.lineTo(-15,-40); ctx.quadraticCurveTo(-17,-32,-15,-25); ctx.lineTo(-7,-24); }); nwRama([[-16,-42.6],[-6,-43.4]],4,'#b9a98a',1); nwRaya('#4f3820',1.2,()=>{ ctx.moveTo(-12.6,-40); ctx.lineTo(-13,-25); }); }
  ctx.save(); ctx.translate(-2.4,-38); nwBrazo(q.atras??1.5,R.o||R.c,R.s,PI)(); ctx.restore(); q.patas();
  nwFig(R.c,()=>{ ctx.moveTo(-7.6,-42.6); ctx.quadraticCurveTo(0,-45,7.4,-42.6); ctx.quadraticCurveTo(9.8,-34,8,-23.4); ctx.lineTo(1,-22.4); ctx.quadraticCurveTo(-5,-19,-10,-13.4); ctx.quadraticCurveTo(-13,-16,-11,-22); ctx.quadraticCurveTo(-8,-31,-7.6,-42.6); });
  nwRaya('rgba(30,16,40,.42)',1.1,()=>{ ctx.moveTo(-4,-26); ctx.quadraticCurveTo(-6,-20,-9.4,-15); ctx.moveTo(-6.4,-35); ctx.lineTo(-3,-32); }); nwFig(R.s,()=>{ ctx.moveTo(-10.4,-13.8); ctx.lineTo(-5,-18.6); ctx.lineTo(-7,-22); ctx.lineTo(-11.4,-19); },.9);
  nwRama([[-6.4,-41],[6.8,-26]],2.6,q.r.cr||'#f7efe0',.8); nwFig(R.s,()=>{ ctx.moveTo(-9,-26.4); ctx.quadraticCurveTo(0,-24,8.4,-26.4); ctx.lineTo(8,-23); ctx.quadraticCurveTo(0,-20.8,-9.6,-23); },.9); nwFig('#e5a93b',()=>ctx.rect(3.4,-26,3.6,3.6),.8); ctx.fillStyle='#e5a93b'; for(const y of [-39,-35,-31]){ ctx.beginPath(); ctx.arc(7.4,y,1.05,0,7); ctx.fill(); }
  nwCabeza({piel:PI,pelo:PE,mar:q.mar,bigote:q.bigote}); nwFig(R.s,()=>{ ctx.moveTo(-4.6,-44.6); ctx.quadraticCurveTo(1,-41.6,7,-43.8); ctx.lineTo(7,-40.6); ctx.quadraticCurveTo(1,-38.8,-4.8,-41); },1);
  /* morrión */
  nwFig(R.g,()=>{ ctx.moveTo(-7,-58.4); ctx.quadraticCurveTo(-7,-66,-8.6,-73); ctx.quadraticCurveTo(1,-76,11.4,-73); ctx.quadraticCurveTo(9.6,-66,9.6,-58.4); ctx.quadraticCurveTo(1,-56.4,-7,-58.4); }); ctx.fillStyle='rgba(222,216,240,.26)'; ctx.beginPath(); ctx.moveTo(6,-72.8); ctx.lineTo(9.4,-72.4); ctx.lineTo(8,-60); ctx.lineTo(5.6,-60); ctx.fill(); nwRaya(R.gs,2,()=>{ ctx.moveTo(-6.4,-61); ctx.quadraticCurveTo(1,-59,8.9,-61); }); nwRaya('#e5a93b',1.1,()=>{ ctx.moveTo(-7.6,-71); ctx.quadraticCurveTo(0,-62,10,-70.4); }); nwFig('#e5a93b',()=>{ for(let k=0;k<10;k++){ const a=k*Math.PI/5, r=k%2?1.9:3.5; ctx[k?'lineTo':'moveTo'](4.4+Math.cos(a)*r,-66+Math.sin(a)*r); } },.8);
  nwFig(q.pluma||R.gs,()=>{ ctx.moveTo(1,-74); ctx.quadraticCurveTo(-3.6,-83,1.6,-89); ctx.quadraticCurveTo(7,-83,4.4,-74); },1); nwRaya('rgba(60,30,40,.4)',.8,()=>{ ctx.moveTo(2.4,-75); ctx.lineTo(1.8,-86); }); nwFig('#1f1826',()=>{ ctx.moveTo(4,-59.4); ctx.quadraticCurveTo(13,-59.4,16.4,-55.6); ctx.quadraticCurveTo(10,-57.4,4.6,-57); },1);
  if(q.hombrera) nwFig('#e5a93b',()=>{ ctx.moveTo(-6,-43); ctx.quadraticCurveTo(-1,-45.6,3,-42); ctx.lineTo(2,-38.6); ctx.lineTo(.4,-40); ctx.lineTo(-1.2,-38.4); ctx.lineTo(-2.8,-40); ctx.lineTo(-4.6,-38.6); },.9);
  if(q.corte) q.corte(); const a=q.ang??-.9; ctx.save(); ctx.translate(.6,-38); const recto=q.arma==='fusil'?.18:.4, mano=nwBrazo(a,R.o||R.c,R.s,PI,recto); ctx.rotate(q.giro??a);
  if(q.arma==='fusil'){ nwFig('#8a5a2e',()=>{ ctx.moveTo(-15,-2); ctx.lineTo(-4,-2); ctx.lineTo(16,-1.6); ctx.lineTo(16,1.4); ctx.lineTo(-3,2); ctx.lineTo(-14,5.4); },1.1); nwRama([[-2,-2],[30,-2]],1.5,'#b9bdc9',.8); nwRaya('#e8ecf4',1.2,()=>{ ctx.moveTo(30,-2); ctx.lineTo(38,-2.4); }); }
  else if(q.arma==='sable'){ nwRaya(NW_TINTA,5,()=>{ ctx.moveTo(1,0); ctx.quadraticCurveTo(16,-5,32,2); }); nwRaya('#dfe5f0',2.8,()=>{ ctx.moveTo(1,0); ctx.quadraticCurveTo(16,-5,32,2); }); nwRaya('#fff',.9,()=>{ ctx.moveTo(5,-1.6); ctx.quadraticCurveTo(16,-4.8,28,-.4); }); nwRaya('#e5a93b',2,()=>{ ctx.arc(0,0,5.2,-1.4,1.7); }); }
  else if(q.arma==='corneta'){ nwRama([[4,0],[18,0]],2.4,'#e5a93b',.9); nwFig('#e5a93b',()=>{ ctx.moveTo(17,-2.4); ctx.quadraticCurveTo(25,-3,29,-8); ctx.lineTo(29,8); ctx.quadraticCurveTo(25,3,17,2.4); },1.1); }
  else if(q.arma==='olla'){ nwFig('#8d8f9c',()=>ctx.ellipse(12,3,8,7,0,0,7)); nwRaya(NW_TINTA,1.2,()=>{ ctx.moveTo(5,0); ctx.lineTo(19,0); }); }
  else if(q.arma==='pico'){ nwRama([[-6,0],[24,0]],2.6,'#9a6432',1); nwRaya(NW_TINTA,5.4,()=>ctx.arc(10,0,14,-.8,.8)); nwRaya('#c9ccd6',3,()=>ctx.arc(10,0,14,-.8,.8)); }
  else if(q.arma==='lente'){ nwRama([[2,0],[12,0]],4.4,'#e5a93b',1); nwRama([[12,0],[21,0]],6,'#8a5a2e',1); }
  else if(q.arma==='farol'){ nwRaya(NW_TINTA,2,()=>{ ctx.moveTo(0,0); ctx.lineTo(9,0); }); }
  mano(); ctx.restore(); }
const NW_ROPAHER={c:'#2f5fa8',o:'#274f8e',s:'#d8362a',p:'#f1e6d2',g:'#223b6e',gs:'#d8362a'};
function nwCalderon(e){ const p=e.p;
  if(!e.oc){ nwRama([[-5,-22],[-15,-88]],2.2,'#9a6432',1); nwFig('#e5a93b',()=>{ ctx.moveTo(-15,-96); ctx.lineTo(-12.6,-89); ctx.lineTo(-17,-88.4); },.9); const w=k=>Math.sin(frame*.14-k*1)*(1.4+k*1.3), l=32+Math.min(12,Math.abs(p.vx)*2.4), n=6, X=k=>-15.4-l*k/n; for(const [c,y,h] of [['#f2c230',0,13],['#2f5fa8',13,6.5],['#d8362a',19.5,6.5]]){ ctx.fillStyle=c; ctx.beginPath(); for(let k=0;k<=n;k++) ctx[k?'lineTo':'moveTo'](X(k)+y*.15,-86+y+w(k)); for(let k=n;k>=0;k--) ctx.lineTo(X(k)+(y+h)*.15,-86+y+h+.4+w(k)); ctx.fill(); }
    ctx.fillStyle='rgba(50,24,50,.2)'; for(const k of [1,3.4]){ ctx.beginPath(); ctx.moveTo(X(k),-86+w(k)); ctx.lineTo(X(k+1),-86+w(k+1)); ctx.lineTo(X(k+1)+3.9,-60+w(k+1)); ctx.lineTo(X(k)+3.9,-60+w(k)); ctx.fill(); } nwRaya(NW_TINTA,1.2,()=>{ for(let k=0;k<=n;k++) ctx[k?'lineTo':'moveTo'](X(k),-86+w(k)); for(let k=n;k>=0;k--) ctx.lineTo(X(k)+3.9,-60+w(k)); }); }
  const an=e.t>=0?(e.baja?1.5:nwAng(e)):e.pa?-1.2:e.corre?.7+Math.sin(e.f)*.5:.95; nwMilitar({r:NW_ROPAHER,piel:'#d39a6c',pelo:'#2e1f19',pluma:'#f7efe0',hombrera:1,patas:()=>nwPatas(e,['#f1e6d2','#d6c5a8'],'#2b2030',8),atras:e.corre?1.3-Math.sin(e.f)*.7:1.7,ang:an,giro:e.t<0?-.45:an,arma:e.pa?'':'sable',corte:()=>nwCorte(e,an)}); }
const nwRobot1=drawRobot;
drawRobot=function(p){ if(!nwMu()||p.cohete||!level.ley) return nwRobot1(p); if(level.ley===1) nwHeroe(p,'#8a2b3c',nwDonRamon); else nwHeroe(p,'#5a86d6',nwCalderon); };
const nwTropa1=nwTropa, nwTropas=new Map();
nwTropa=function(q){ if(!nwMu()) return nwTropa1(q); if(!q.aire){ ctx.fillStyle='rgba(48,26,40,.28)'; ctx.beginPath(); ctx.ellipse(q.x-1,q.y,16,3,0,0,7); ctx.fill(); }
  /* cada postura se pinta una vez y se guarda: así una fila entera de soldados no cuesta */
  const ph=q.paso?Math.round(((q.paso%6.2832)+6.2832)%6.2832/6.2832*12)%12:-1, an=Math.round((q.ang??-.9)*14)/14, k=[q.r.c,q.r.g,q.arma,ph,an,q.mar?1:0,q.trenza?1:0,q.piel||0,q.f<0?1:0,Math.round((q.incl||0)*20),DPR].join(); let c=nwTropas.get(k);
  if(!c){ if(nwTropas.size>220) nwTropas.clear(); c=nwLienzo(150,150,()=>nwPintado(75,120,()=>{ ctx.translate(75,120); ctx.scale(q.f||1,1); if(q.incl) ctx.rotate(q.incl); const R=q.r, L=q.paso?[nwPaso(ph*Math.PI/6,.72),nwPaso(ph*Math.PI/6,-.72)]:[[.1,.06],[-.12,0]]; nwMilitar({...q,ang:an,mochila:q.arma==='fusil',bigote:!q.trenza&&!q.piel,patas:()=>{ nwPierna(-2.4,-22,L[1][0],L[1][1],R.p,'#2b2030',4); nwPierna(2.2,-22,L[0][0],L[0][1],R.p,'#2b2030',4); },atras:q.arma==='fusil'?.75:1.5}); },.5),DPR*1.3); nwTropas.set(k,c); }
  ctx.drawImage(c,q.x-75,q.y-120,150,150); };

/* el pajonal donde uno se esconde: paja de páramo; más verde cuando te tapa */
const nwPajonal1=D.pajonal.frente; D.pajonal.frente=o=>{ if(!nwMu()) return nwPajonal1(o); const p=nwYo(), oc=nwOculto(p)&&nwCx(p)>o.x&&nwCx(p)<o.x+o.w, y=o.y+o.h; for(const f of [0,1]){ const id=['pj',o.n,oc?1:0,f,DPR].join(), c=nwTex[id]||(nwTex[id]=nwLienzo(o.w+60,90,()=>{ for(let k=0;k<o.n*15;k++){ if((k<o.n*6)===!!f) continue; const x=30+(k*7%(o.n*15)+.5)*T/15, h=(f?34:50)+nwRnd(k,3,3)*24, d=(nwRnd(k,3,4)-.5)*20; ctx.beginPath(); ctx.moveTo(x-1.8,90); ctx.quadraticCurveTo(x+d*.2-1.6,90-h*.6,x+d,90-h); ctx.quadraticCurveTo(x+d*.2+2,90-h*.55,x+1.8,90); ctx.closePath(); ctx.fillStyle=oc?['#8c9f4c','#b9c573','#a3b45c','#74873e'][k%4]:['#c0aa55','#e0cd84','#a08f43','#cdb964'][k%4]; ctx.fill(); ctx.strokeStyle='rgba(66,54,24,.62)'; ctx.lineWidth=.8; ctx.stroke(); } },DPR*1.2)); ctx.save(); ctx.translate(o.x-30,y); ctx.transform(1,0,-Math.sin(frame*(oc?.08:.03)+f*1.3+o.cx)*.075,1,0,0); ctx.drawImage(c,0,-90,o.w+60,90); ctx.restore(); } if(oc) nwLetreroN(o.x+o.w/2,o.y-20,'Escondido'); };

/* mientras se lee la leyenda se van pintando las texturas, para que el nivel no arranque a tirones */
const nwOpen2=openLevel; openLevel=function(lv,i){ nwOpen2(lv,i); const l=lv.ley||0, h=nwHoraDe(l);
  for(const k in nwFon) if(!k.endsWith('_'+h)||!k.startsWith(l+'_')){ const m=nwFon[k]; delete nwFon[k]; if(m.tx) m.tx.destroy(true); }   // solo se guarda el fondo del nivel abierto
  [()=>nwPared(l),()=>nwFondo(0,l),()=>nwFondo(1,l),()=>nwFondo(2,l)].forEach((f,k)=>setTimeout(f,60+k*90));
  if(['cerro','cupula','humo'].includes(lv.luz)) for(let k=0;k<3;k++) setTimeout(()=>{ if(level===lv) nwFondo(k,l,['alba','tarde','manana'][l]); },700+k*200); };   // el amanecer de la victoria, listo desde antes

/* en pantallas bajas el botón de volver es más grande que el dibujo: el marcador se corre para no quedar debajo */
const nwHud1=nwHud; nwHud=function(){ const e=(canvas.clientWidth||W)/W, d=Math.max(0,74/e-62); ctx.save(); ctx.translate(d,0); nwHud1(); ctx.restore(); };

/* jefes y aparatos que seguían planos: pasan por la misma acuarela. [cosa, capa, ancho, alto] */
for(const [t,k,w,h] of [['gallo','draw',330,300],['canon','draw',230,170],['bombo','atras',150,220],['rodador','atras',130,120],['barril','draw',80,90]]) if(D[t]&&D[t][k]){ const v=D[t][k]; D[t][k]=o=>nwPintado(nwCx(o),o.y+o.h,()=>v(o),.5,w,h); }
