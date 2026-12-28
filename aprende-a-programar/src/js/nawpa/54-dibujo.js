"use strict";
/* =========================================================
   ÑAWPA · DIBUJO
   3 dibujos de fondo (arte del profesor) a distinta velocidad + el piso donde se camina, que es la capa más cercana.
   Todo lo demás es PROVISIONAL, hecho con código, hasta que lleguen los dibujos del encargo 2.
   ========================================================= */
const NW_TINTA='#3B2618';
const NW_CAPAS=[{n:'1_cielo',v:.04,vy:.02},{n:'2_lejos',top:.42,v:.16,vy:.1,velo:.1},{n:'3_medio',top:.5,v:.42,vy:.24,velo:.12}];
/* luz de cada nivel: capa = color que tiñe el fondo · mundo = color que tiñe el piso · dy = cuánto baja la ciudad (px) */
const NW_LUZ={
  dia:{},
  cantera:{capa:'#f6dcb0',dy:46,piedra:['#c79f6f','#bb9262','#d1ab7c','#b18857'],junta:'#8f6a44',losa:'#e2c194'},
  noche:{capa:'#46508f',mundo:'#7078b8',luna:1},
  alba:{capa:'#e8a08c',mundo:'#f0c2b0',sol:1},
  cerro:{capa:'#5a3f72',mundo:'#9a7fae',dy:96,luna:1,brasas:1},
};
const nwLuz=()=>NAW.amanece&&level.luz==='cerro'?{capa:'#f3b795',mundo:'#f3cdb4',dy:96,sol:1}:NW_LUZ[level.luz]||NW_LUZ.dia;
const NW_ALTO=540, nwCache={};
function nwCapa(k,luz){
  const id=k.n+(luz.capa||''); if(nwCache[id]) return nwCache[id].cv?nwCache[id]:null;
  const e=nwCache[id]={cv:null}, im=new Image(), src=ILUS['ley_cantuna_plaza_'+k.n]; if(!src) return null;
  im.onload=()=>{
    const s=Math.min(DPR,im.height/NW_ALTO), cv=document.createElement('canvas'); e.w=Math.round(im.width*NW_ALTO/im.height);
    e.y0=Math.floor(NW_ALTO*(k.top||0)); e.h=NW_ALTO-e.y0; cv.width=Math.round(e.w*s); cv.height=Math.round(e.h*s); const g=cv.getContext('2d',{alpha:!!k.top});
    g.drawImage(im,0,im.height*e.y0/NW_ALTO,im.width,im.height*e.h/NW_ALTO,0,0,cv.width,cv.height);
    if(k.top) g.globalCompositeOperation='source-atop';
    if(k.velo){ g.fillStyle=`rgba(243,234,216,${k.velo})`; g.fillRect(0,0,cv.width,cv.height); }
    if(luz.capa){ const f=document.createElement('canvas'); f.width=cv.width; f.height=cv.height; const h=f.getContext('2d'); h.drawImage(cv,0,0); h.globalCompositeOperation='multiply'; h.fillStyle=luz.capa; h.fillRect(0,0,f.width,f.height); g.drawImage(f,0,0); }   // teñido, respetando lo transparente
    e.cv=cv;
  };
  im.src=src; return null;
}
let nwBrillo=(x,y,r,c,a)=>{ const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,c); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.globalAlpha=a??1; ctx.globalCompositeOperation='lighter'; ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r); ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1; };
drawBackground=function(){
  const L=nwLuz(), sube=Math.max(0,WH-H-camY), px=v=>Math.round(v*DPR)/DPR; let falta=true;
  NW_CAPAS.forEach((k,i)=>{ const e=nwCapa(k,L); if(!e){ if(!i){ ctx.fillStyle=L.capa||'#cfe3ee'; ctx.fillRect(0,0,W,H); } return; }
    const y=i?H-NW_ALTO+Math.min(sube*k.vy,170)+(i>1?(L.dy||0):(L.dy||0)*.35):H-NW_ALTO+Math.min(sube*k.vy,60);
    for(let x=-((camX*k.v)%e.w);x<W;x+=e.w) ctx.drawImage(e.cv,px(x),px(y+e.y0),e.w,e.h);
    if(!i){
      if(L.luna){ for(let s=0;s<46;s++){ const a=(hash(s*37)%1000)/1000,b=(hash(s*91+5)%1000)/1000; ctx.globalAlpha=.35+.5*Math.abs(Math.sin(frame*.02+s)); ctx.fillStyle='#fff6da'; ctx.fillRect(a*W,b*230,1.8,1.8); } ctx.globalAlpha=1;
        nwBrillo(640,84,150,'rgba(255,240,200,.55)'); ctx.fillStyle='#fff3d2'; circ(640,84,33); ctx.fill(); ctx.fillStyle='rgba(214,190,140,.45)'; circ(630,76,7); ctx.fill(); circ(652,94,5); ctx.fill(); circ(645,72,3.5); ctx.fill(); }
      if(L.sol) nwBrillo(600,330,330,'rgba(255,190,90,.75)');
    } });
  if(L.brasas){ for(let s=0;s<26;s++){ const t=(frame*(.4+(s%5)*.12)+s*53)%560; ctx.globalAlpha=Math.max(0,1-t/520); ctx.fillStyle='#ff9a3c'; circ((s*97+Math.sin(t*.03+s)*24)%W,H-t,1.4+s%3*.6); ctx.fill(); } ctx.globalAlpha=1; }
};

/* ---------- el piso: la capa donde se camina ---------- */
const nwRnd=(c,r,k)=>((hash(c*7+k*31,r*13+k*17)%1000)/1000);
const NW_PIEDRA=['#b8aa95','#aea08b','#c2b5a1','#a7998a'];
function nwLin(a,b,c,d){ ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(c,d); ctx.stroke(); }
function nwCasilla(ch,x,y,c,r){
  const L=NW_LUZ[level.luz]||{}, tono=L.piedra||NW_PIEDRA, sol=(a,b)=>at(a,b)==='#'||at(a,b)==='▒'||at(a,b)==='▓'||a<0||a>=GW||b>=GH, libre=!sol(c,r-1)&&at(c,r-1)!=='≈';
  let h=0; while(h<5&&sol(c,r-1-h)) h++;                                   // qué tan hondo está
  ctx.fillStyle=L.junta||'#7f7262'; ctx.fillRect(x,y,T+.6,T+.6);
  if(level.techo){                                                         // tejados: pared encalada y tejas
    ctx.fillStyle='#e9dcc5'; ctx.fillRect(x,y,T+.6,T+.6); ctx.fillStyle='rgba(120,88,60,.13)'; ctx.fillRect(x,y+nwRnd(c,r,2)*30,T,3);
    if(h===2&&c%4===1&&sol(c-1,r)&&sol(c+1,r)){ ctx.fillStyle='#5a3a26'; rr(x+7,y-8,26,40,3); ctx.fill(); ctx.fillStyle='#f3b451'; rr(x+10,y-5,20,33,2); ctx.fill(); ctx.fillStyle='#5a3a26'; ctx.fillRect(x+19,y-5,2,33); ctx.fillRect(x+10,y+9,20,2); }
  } else for(const [px,py,w,hh,k] of (r%2?[[0,0,40,20,1],[0,20,18,20,2],[18,20,22,20,3]]:[[0,0,22,20,1],[22,0,18,20,2],[0,20,40,20,3]])){
    ctx.fillStyle=tono[Math.floor(nwRnd(c,r,k)*4)]; rr(x+px+.8,y+py+.8,w-1.6,hh-1.6,3.5); ctx.fill(); ctx.fillStyle='rgba(255,250,235,.26)'; ctx.fillRect(x+px+4,y+py+2.4,w-9,2);
    if(nwRnd(c,r,k+6)<.3){ ctx.strokeStyle='rgba(70,50,35,.22)'; ctx.lineWidth=1.2; const q=x+px+6+nwRnd(c,r,k+9)*8; nwLin(q,y+py+7,q+5,y+py+12); }
  }
  if(h>0){ ctx.fillStyle=`rgba(46,28,40,${Math.min(.42,h*.085)})`; ctx.fillRect(x,y,T+.6,T+.6); }   // más oscuro hacia abajo: manda la superficie
  ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; ctx.lineCap='round';
  if(!sol(c-1,r)&&at(c-1,r)!=='≈') nwLin(x+1,y,x+1,y+T); if(!sol(c+1,r)&&at(c+1,r)!=='≈') nwLin(x+T-1,y,x+T-1,y+T);
  if(!sol(c,r+1)) nwLin(x,y+T-1,x+T,y+T-1);
  if(ch==='▒'){ ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x+20,y); ctx.lineTo(x+13+nwRnd(c,r,1)*14,y+13); ctx.lineTo(x+22,y+22); ctx.lineTo(x+10+nwRnd(c,r,3)*18,y+T); ctx.moveTo(x+22,y+22); ctx.lineTo(x+36,y+27); ctx.stroke(); return; }
  if(ch==='▓'){ ctx.fillStyle='#9a6b3a'; ctx.fillRect(x,y+15,T+.6,9); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.8; nwLin(x,y+15,x+T,y+15); nwLin(x,y+24,x+T,y+24); ctx.fillStyle=NW_TINTA; circ(x+20,y+19.5,2.2); ctx.fill(); if(libre) nwLin(x,y,x+T,y); return; }
  if(!libre) return;
  const bi=!sol(c-1,r), bd=!sol(c+1,r), xa=x-(bi?5:0), xb=x+T+(bd?5:0);
  if(level.techo){ for(let k=0;k<4;k++){ ctx.fillStyle=k%2?'#c4593a':'#d06c47'; ctx.beginPath(); ctx.moveTo(x+k*10,y-3); ctx.lineTo(x+k*10+10.4,y-3); ctx.lineTo(x+k*10+10.4,y+13); ctx.arc(x+k*10+5.2,y+13,5.2,0,Math.PI); ctx.closePath(); ctx.fill(); ctx.strokeStyle='#6e2c1c'; ctx.lineWidth=1.4; ctx.stroke(); }
    ctx.fillStyle='#b24a2f'; rr(xa,y-5,xb-xa+.6,7,3); ctx.fill(); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.2; nwLin(xa,y-5,xb,y-5); return; }
  ctx.fillStyle=L.losa||'#dccfb9'; ctx.fillRect(xa,y-2,xb-xa+.6,13); ctx.fillStyle='rgba(255,252,240,.5)'; ctx.fillRect(xa,y-1,xb-xa+.6,3); ctx.fillStyle='rgba(70,45,30,.2)'; ctx.fillRect(x,y+11,T+.6,5);
  ctx.strokeStyle=NW_TINTA; ctx.lineWidth=2.4; nwLin(xa,y-2,xb,y-2); ctx.lineWidth=1.5; nwLin(xa,y+11,xb,y+11); if(bi) nwLin(xa,y-2,xa,y+11); if(bd) nwLin(xb,y-2,xb,y+11);
  if(c%2===0){ const q=x+8+nwRnd(c,r,8)*24; ctx.lineWidth=1.3; nwLin(q,y-1,q-1,y+11); }
  if(nwRnd(c,r,9)<.34){ ctx.lineWidth=2.2; const g=6+nwRnd(c,r,5)*26; for(const [d,hh,co] of [[-6,7,'#5f8040'],[-2,12,'#7da050'],[3,10,'#6f9146'],[7,6,'#5f8040']]){ ctx.strokeStyle=co; ctx.beginPath(); ctx.moveTo(x+g+d*.4,y-2); ctx.quadraticCurveTo(x+g+d*.5,y-6,x+g+d,y-2-hh); ctx.stroke(); } if(nwRnd(c,r,4)<.4){ ctx.fillStyle='#f0c04a'; circ(x+g-2,y-15,2.4); ctx.fill(); } }
}
function nwCasillas(){ const a=Math.max(0,nwColX(camX)), b=Math.min(GW-1,nwColX(camX+W)), e=Math.max(0,nwColX(camY)), f=Math.min(GH-1,nwColX(camY+H)); for(let r=f;r>=e;r--) for(let c=a;c<=b;c++){ const ch=grid[r][c]; if(ch==='#'||ch==='▒'||ch==='▓') nwCasilla(ch,c*T,r*T,c,r); } }
function nwLodo(){
  for(let r=0;r<GH;r++) for(let c=Math.max(0,nwColX(camX));c<=Math.min(GW-1,nwColX(camX+W));c++) if(at(c,r)==='≈'){
    const x=c*T, y=r*T+20, on=k=>Math.sin(frame*.04+(x+k)*.06)*2.2; ctx.fillStyle='rgba(108,74,46,.94)'; ctx.beginPath(); ctx.moveTo(x,y+on(0)); for(let k=5;k<=T;k+=5) ctx.lineTo(x+k,y+on(k)); ctx.lineTo(x+T+.5,(r+1)*T+.5); ctx.lineTo(x,(r+1)*T+.5); ctx.fill();
    ctx.strokeStyle='#4d3320'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x,y+on(0)); for(let k=5;k<=T;k+=5) ctx.lineTo(x+k,y+on(k)); ctx.stroke(); if(c%3===0){ ctx.fillStyle='rgba(200,160,112,.65)'; circ(x+20,y+10+Math.sin(frame*.05+c)*2,2.6); ctx.fill(); } }
}

/* ---------- madera, cuerda, piedra suelta ---------- */
const nwTrazo=(w)=>{ ctx.strokeStyle=NW_TINTA; ctx.lineWidth=w||2.4; ctx.lineJoin='round'; ctx.lineCap='round'; ctx.stroke(); };
function nwMadera(x,y,w,h){ ctx.fillStyle='#b5824c'; rr(x,y,w,h,3); ctx.fill(); ctx.fillStyle='#d3a56c'; ctx.fillRect(x+3,y+2,w-6,3); ctx.strokeStyle='rgba(80,48,22,.5)'; ctx.lineWidth=1.2; for(let k=T;k<w-4;k+=T) nwLin(x+k,y+1,x+k,y+h-1); rr(x,y,w,h,3); nwTrazo(); }
function nwPalo(x,y0,y1){ ctx.fillStyle='#9a6b3a'; ctx.fillRect(x-3.5,y0,7,y1-y0); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.8; ctx.strokeRect(x-3.5,y0,7,y1-y0); }
function nwSoga(x0,y0,x1,y1){ ctx.lineCap='round'; ctx.strokeStyle='#4f3820'; ctx.lineWidth=5; nwLin(x0,y0,x1,y1); ctx.strokeStyle='#d9b77e'; ctx.lineWidth=2.6; ctx.setLineDash([5,3]); nwLin(x0,y0,x1,y1); ctx.setLineDash([]); }
function nwSillar(x,y,w,h,c){ ctx.fillStyle=c||'#c6b9a4'; rr(x,y,w,h,5); ctx.fill(); ctx.fillStyle='rgba(255,250,235,.45)'; ctx.fillRect(x+5,y+3,w-10,3); ctx.fillStyle='rgba(60,40,30,.16)'; ctx.fillRect(x+3,y+h-7,w-6,5); rr(x,y,w,h,5); nwTrazo(); }
function nwRueda(x,y,r,a){ ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.fillStyle='#c79257'; circ(0,0,r); ctx.fill(); nwTrazo(); ctx.lineWidth=2; nwLin(-r*.7,0,r*.7,0); nwLin(0,-r*.7,0,r*.7); ctx.restore(); }
const nwPisoBajo=(x,y)=>{ const c=nwColX(x); for(let r=nwColX(y)+1;r<GH;r++) if(solidAt(c,r)) return r*T; return y+90; };

const D=NWT;   // atajo para ponerle el dibujo a cada cosa. atras:true = se dibuja antes que los personajes
D.tabla.atras=o=>{ const s=Math.min(o.y+230,nwPisoBajo(o.x+o.w/2,o.y)); ctx.globalAlpha=.9; for(const x of [o.x+10,o.x+o.w-10]) nwPalo(x,o.y+6,s); ctx.strokeStyle='#7a5230'; ctx.lineWidth=3; nwLin(o.x+10,o.y+20,o.x+o.w-10,Math.min(s,o.y+64)); ctx.globalAlpha=1; nwMadera(o.x-3,o.y,o.w+6,13); };
D.polea.atras=o=>{ const y=o.yb-6*T, a=o.a.x+60, b=o.b.x+60; nwMadera(a-50,y-18,b-a+100,15); nwSoga(a,y-10,b,y-10); for(const [x,q] of [[a,o.a],[b,o.b]]){ nwSoga(x,y+8,q.x+12,q.y); nwSoga(x,y+8,q.x+q.w-12,q.y); nwRueda(x,y+4,17,o.d*4); nwMadera(q.x,q.y,q.w,q.h); } };
D.ritmo.atras=o=>{ const av=nwAvisa(), c=o.f?['#4d8fd6','#bfe0ff']:['#e2553f','#ffd0a8']; if(o.on){ if(!(av&&Math.floor(lt/5)%2)){ nwBrillo(o.x+o.w/2,o.y+7,90,o.f?'rgba(70,130,230,.5)':'rgba(255,110,50,.5)'); nwSillar(o.x,o.y,o.w,18,c[0]); ctx.fillStyle=c[1]; for(let k=0;k<o.n;k++){ ctx.beginPath(); ctx.moveTo(o.x+k*T+20,o.y+4); ctx.lineTo(o.x+k*T+27,o.y+9); ctx.lineTo(o.x+k*T+20,o.y+14); ctx.lineTo(o.x+k*T+13,o.y+9); ctx.fill(); } } }
  else { ctx.setLineDash([6,6]); ctx.strokeStyle=av?c[1]:c[0]; ctx.globalAlpha=av?.95:.5; ctx.lineWidth=2; rr(o.x,o.y,o.w,18,5); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1; } };
D.teja.atras=o=>{ const y=o.pl.y, t=o.k&&o.k<25?Math.sin(o.k*2)*2:0; if(o.k>180) ctx.globalAlpha=(o.k-180)/20; ctx.save(); ctx.translate(t,0); if(level.techo) for(let k=0;k<o.n*4;k++){ ctx.fillStyle=k%2?'#c4593a':'#d8754f'; ctx.beginPath(); ctx.arc(o.x+k*10+5,y+12,5.4,0,Math.PI); ctx.lineTo(o.x+k*10,y); ctx.lineTo(o.x+k*10+10,y); ctx.closePath(); ctx.fill(); nwTrazo(1.6); } else { nwSillar(o.x+2,y,o.w-4,18,'#d6b283'); ctx.lineWidth=1.6; nwLin(o.x+o.w*.4,y+2,o.x+o.w*.52,y+16); } ctx.restore(); ctx.globalAlpha=1; };
D.losa.atras=o=>{ if(o.k>(o.dura||720)-120&&Math.floor(o.k/7)%2) ctx.globalAlpha=.4; nwSillar(o.x,o.y,o.w,o.h); ctx.globalAlpha=1; };
D.puerta.atras=o=>{ const n=o.n||4, y0=o.q.r1*T, h=n*T, x=o.cx*T; ctx.save(); ctx.beginPath(); ctx.rect(x-4,y0,T+8,h); ctx.clip(); ctx.translate(0,-o.sube*(h-16)); ctx.strokeStyle='#2b2030'; ctx.lineWidth=7; for(const k of [7,20,33]) nwLin(x+k,y0,x+k,y0+h-6); ctx.strokeStyle='#8a8499'; ctx.lineWidth=3; for(const k of [7,20,33]) nwLin(x+k,y0,x+k,y0+h-6); ctx.fillStyle='#2b2030'; for(let k=16;k<h;k+=46) ctx.fillRect(x,y0+k,T,7); ctx.restore(); nwLetrero(x+20,y0-16,o.id.toUpperCase(),NAW.abre[o.id]); };
D.boton.atras=o=>{ const k=o.on?4:0; ctx.fillStyle=o.on?'#79c267':'#e2553f'; rr(o.x+4,o.y+k,o.w-8,12-k,4); ctx.fill(); nwTrazo(); ctx.fillStyle='#6d6274'; rr(o.x-2,o.y+7,o.w+4,6,2); ctx.fill(); nwTrazo(1.8); nwLetrero(nwCx(o),o.y-26,o.id.toUpperCase(),o.on); };
function nwLetrero(x,y,t,on){ ctx.fillStyle=on?'#79c267':'#e5a93b'; circ(x,y,11); ctx.fill(); nwTrazo(2); ctx.fillStyle=NW_TINTA; ctx.font='800 14px '+NW_LETRA; ctx.textAlign='center'; ctx.fillText(t,x,y+5); }
D.campana.draw=o=>{ const x=nwCx(o), g=Math.sin(lt*.5)*(o.son||0)*.006; nwSoga(x,o.y-150,x,o.y+4); ctx.save(); ctx.translate(x,o.y); ctx.rotate(g); if(o.son) nwBrillo(0,24,80,'rgba(255,205,110,.6)'); ctx.fillStyle='#d79a35'; ctx.beginPath(); ctx.moveTo(-13,2); ctx.quadraticCurveTo(-20,30,-31,40); ctx.lineTo(31,40); ctx.quadraticCurveTo(20,30,13,2); ctx.quadraticCurveTo(0,-9,-13,2); ctx.fill(); nwTrazo(); ctx.fillStyle='#f4cd74'; ctx.beginPath(); ctx.moveTo(-8,5); ctx.quadraticCurveTo(-12,26,-20,35); ctx.lineTo(-13,35); ctx.quadraticCurveTo(-6,24,-4,4); ctx.fill(); ctx.strokeStyle='#8a5c16'; ctx.lineWidth=2.4; nwLin(-26,33,26,33); ctx.fillStyle='#8a5c16'; circ(0,43,5); ctx.fill(); nwTrazo(1.8); ctx.restore(); };
D.cuerda.atras=o=>{ nwMadera(o.px-26,o.py-12,52,10); nwSoga(o.px,o.py-4,nwCx(o),nwCy(o)); ctx.fillStyle='#d9b77e'; circ(nwCx(o),nwCy(o),8); ctx.fill(); nwTrazo(2); };
D.riel.atras=o=>{ const n=Math.max(1,Math.round((o.xb-o.xa)/T)), m=(o.yb-o.ya)/(o.xb-o.xa); for(let k=0;k<=n;k++){ const x=o.xa+k*(o.xb-o.xa)/n, y=o.ya+m*(x-o.xa); if(k%3===0){ ctx.globalAlpha=.85; nwPalo(x,y+6,Math.min(y+190,WH)); ctx.globalAlpha=1; } ctx.fillStyle='#8a5f34'; ctx.fillRect(x-4,y+1,8,11); } ctx.lineCap='round'; ctx.strokeStyle='#33262b'; ctx.lineWidth=6; nwLin(o.xa,o.ya+1,o.xb,o.yb+1); ctx.strokeStyle='#a9a3b3'; ctx.lineWidth=2.4; nwLin(o.xa,o.ya,o.xb,o.yb); };
D.carro.draw=o=>{ const x=o.x, y=o.y, r=nwDe('riel').find(q=>nwCx(o)>=q.xa&&nwCx(o)<=q.xb), a=o.suelo&&r?Math.atan2(r.yb-r.ya,r.xb-r.xa):0; ctx.save(); ctx.translate(x+o.w/2,y+o.h); ctx.rotate(a); for(const k of [-17,17]) nwRueda(k,-7,8,o.x*.1); ctx.fillStyle='#a06a37'; ctx.beginPath(); ctx.moveTo(-31,-33); ctx.lineTo(31,-33); ctx.lineTo(24,-9); ctx.lineTo(-24,-9); ctx.closePath(); ctx.fill(); nwTrazo(); ctx.lineWidth=1.6; nwLin(-28,-22,28,-22); ctx.fillStyle='#5b5562'; ctx.fillRect(-32,-35,64,5); ctx.restore(); if(o.suelo&&o.v>3&&frame%4===0) parts.push({x:x+8,y:y+o.h-2,vx:-2-Math.random()*2,vy:-1.5,life:14,color:'#ffcf6b',size:2}); };
D.viga.draw=o=>{ nwSillar(o.x,o.y+2,o.w,o.h-2,'#b08f66'); ctx.fillStyle='#e5a93b'; ctx.beginPath(); ctx.moveTo(nwCx(o),o.y+7); ctx.lineTo(nwCx(o)+8,o.y+22); ctx.lineTo(nwCx(o)-8,o.y+22); ctx.fill(); };
D.rueda.draw=o=>{ ctx.save(); ctx.translate(nwCx(o),nwCy(o)); ctx.rotate(o.g); if(o.barril){ ctx.fillStyle='#a9743f'; circ(0,0,18); ctx.fill(); nwTrazo(); ctx.strokeStyle='#5b5562'; ctx.lineWidth=3.4; circ(0,0,12); ctx.stroke(); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.6; nwLin(-10,-4,10,-4); nwLin(-10,4,10,4); } else { ctx.fillStyle='#a99c88'; ctx.beginPath(); for(let k=0;k<9;k++){ const a=k*.698, r=17+(k*7%3); ctx[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r); } ctx.closePath(); ctx.fill(); nwTrazo(); ctx.lineWidth=1.8; nwLin(-8,-6,2,-1); nwLin(4,5,10,2); } ctx.restore(); };
D.rodador.atras=o=>{ const x=nwCx(o), y=o.y+o.h; ctx.fillStyle='#2b2030'; ctx.beginPath(); ctx.arc(x+14,y-26,26,0,7); ctx.fill(); nwTrazo(3); ctx.fillStyle='#b5824c'; ctx.fillRect(x-14,y-6,56,7); ctx.strokeRect(x-14,y-6,56,7); };
D.nicho.atras=o=>{ const x=nwCx(o), y=o.y+o.h; ctx.fillStyle='#a89a86'; rr(x-34,y-58,68,64,8); ctx.fill(); nwTrazo(); ctx.fillStyle='#241a33'; ctx.beginPath(); ctx.moveTo(x-22,y); ctx.lineTo(x-22,y-30); ctx.arc(x,y-30,22,Math.PI,0); ctx.lineTo(x+22,y); ctx.closePath(); ctx.fill(); nwTrazo(2); if(NAW.jefe&&NAW.jefe.fase===3&&Math.floor(frame/20)%2){ ctx.strokeStyle='#e5a93b'; ctx.lineWidth=3; ctx.setLineDash([6,5]); rr(x-38,y-62,76,72,9); ctx.stroke(); ctx.setLineDash([]); } };
D.ultima.draw=o=>{ if(!o.oculta) nwBrillo(nwCx(o),nwCy(o),54,'rgba(255,200,90,.7)'); nwSillar(o.x,o.y,o.w,o.h,'#f0d9a2'); ctx.fillStyle='#b23a26'; ctx.beginPath(); ctx.moveTo(nwCx(o),o.y+8); ctx.lineTo(nwCx(o)+7,o.y+16); ctx.lineTo(nwCx(o),o.y+24); ctx.lineTo(nwCx(o)-7,o.y+16); ctx.fill(); };
D.deco.atras=o=>{ const x=nwCx(o), y=o.y+o.h;
  if(o.k==='sacos'){ for(const [a,b,w] of [[-20,0,30],[10,0,32],[-6,-19,30]]){ ctx.fillStyle='#d8bf92'; rr(x+a-w/2+6,y+b-22,w,22,9); ctx.fill(); nwTrazo(2); ctx.strokeStyle='#b23a26'; ctx.lineWidth=2; nwLin(x+a-w/2+11,y+b-10,x+a+w/2+1,y+b-10); } return; }
  const an=o.k==='antorcha', h=an?52:86; nwPalo(x,y-h,y); if(an){ ctx.fillStyle='#5b5562'; ctx.beginPath(); ctx.moveTo(x-9,y-h-4); ctx.lineTo(x+9,y-h-4); ctx.lineTo(x+5,y-h+8); ctx.lineTo(x-5,y-h+8); ctx.fill(); nwTrazo(2); for(const [r,c,k] of [[11,'#ff7a2e',0],[7,'#ffc24a',1.4],[3.5,'#fff3c4',2.6]]){ ctx.fillStyle=c; ctx.beginPath(); const s=Math.sin(frame*.25+k+x)*2.4; ctx.moveTo(x-r,y-h-5); ctx.quadraticCurveTo(x-r,y-h-5-r,x+s,y-h-6-r*2.3); ctx.quadraticCurveTo(x+r,y-h-5-r,x+r,y-h-5); ctx.fill(); } }
  else { ctx.fillStyle='#4b3a50'; ctx.beginPath(); ctx.moveTo(x-13,y-h); ctx.lineTo(x+13,y-h); ctx.lineTo(x+9,y-h-26); ctx.lineTo(x-9,y-h-26); ctx.fill(); nwTrazo(2); ctx.fillStyle='#ffd98a'; ctx.beginPath(); ctx.moveTo(x-8,y-h-3); ctx.lineTo(x+8,y-h-3); ctx.lineTo(x+6,y-h-22); ctx.lineTo(x-6,y-h-22); ctx.fill(); ctx.fillStyle='#4b3a50'; ctx.beginPath(); ctx.moveTo(x-13,y-h-26); ctx.lineTo(x,y-h-36); ctx.lineTo(x+13,y-h-26); ctx.fill(); } };
D.deco.luz=o=>o.k==='sacos'?0:o.k==='antorcha'?130:120;

/* ---------- personajes y enemigos ---------- */
const nwOjos=(k,y,r,mar)=>{ for(const x of k){ if(mar){ ctx.lineWidth=1.8; nwLin(x-3,y-3,x+3,y+3); nwLin(x+3,y-3,x-3,y+3); } else { ctx.fillStyle='#fff7df'; ctx.beginPath(); ctx.ellipse(x,y,r,r*1.15,0,0,7); ctx.fill(); nwTrazo(1.4); ctx.fillStyle=NW_TINTA; circ(x+1.2,y+.5,r*.48); ctx.fill(); } } };
function nwDiablillo(o,e){   // e: alas, casco, piedra, faja
  const mar=o.mareo>0, apl=o.aplT!=null&&lt-o.aplT<12?1-(lt-o.aplT)/12:0, x=nwCx(o), y=o.y+o.h+(e.alas?Math.sin(frame*.1)*2:0), f=(o.nw?o.facing:o.dir)||1, s=Math.min(1.25,o.w/32);
  ctx.save(); ctx.translate(x,y); ctx.scale(f*s*(1+apl*.3),s*(1-apl*.35));
  if(e.alas){ const a=Math.sin(frame*.35)*.5; for(const l of [-1,1]){ ctx.save(); ctx.translate(l*9,-18); ctx.scale(l,1); ctx.rotate(-.3+a); ctx.fillStyle='#7c2320'; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(20,-12); ctx.quadraticCurveTo(17,-4,20,1); ctx.quadraticCurveTo(13,-1,11,5); ctx.quadraticCurveTo(6,1,0,6); ctx.closePath(); ctx.fill(); nwTrazo(2); ctx.restore(); } }
  ctx.beginPath(); ctx.moveTo(-10,-7); ctx.quadraticCurveTo(-23,-3,-20,-15); nwTrazo(2.2); ctx.fillStyle='#7c2320'; ctx.beginPath(); ctx.moveTo(-20,-21); ctx.lineTo(-25,-14); ctx.lineTo(-15,-14); ctx.closePath(); ctx.fill(); nwTrazo(2);
  const p=e.alas||mar?0:Math.sin(frame*.25)*3; ctx.fillStyle='#7c2320'; for(const k of [-6,6]){ ctx.beginPath(); ctx.ellipse(k+(k>0?p:-p),-2,5,3,0,0,7); ctx.fill(); nwTrazo(2); }
  if(!e.casco){ ctx.fillStyle='#e8d9b5'; for(const l of [-1,1]){ ctx.beginPath(); ctx.moveTo(l*4,-24); ctx.quadraticCurveTo(l*7,-33,l*12,-32); ctx.quadraticCurveTo(l*11,-26,l*10,-21); ctx.closePath(); ctx.fill(); nwTrazo(2); } }
  ctx.fillStyle=mar?'#a9736c':e.casco?'#8e2f3f':'#c5392e'; ctx.beginPath(); ctx.ellipse(0,-14,14,12.5,0,0,7); ctx.fill(); nwTrazo(2.2); ctx.fillStyle='rgba(255,225,190,.3)'; ctx.beginPath(); ctx.ellipse(-4,-19,6,3.5,-.4,0,7); ctx.fill();
  if(e.casco){ ctx.fillStyle='#6d6779'; ctx.beginPath(); ctx.arc(0,-17,14.5,Math.PI,0); ctx.closePath(); ctx.fill(); nwTrazo(2.2); ctx.fillStyle='#d9d3e0'; for(const [a,b] of [[-11,-24],[0,-31],[11,-24]]){ ctx.beginPath(); ctx.moveTo(a*.75-4,b+4); ctx.lineTo(a*1.25,b-9); ctx.lineTo(a*.75+4,b+4); ctx.closePath(); ctx.fill(); nwTrazo(1.8); } }
  if(e.faja){ ctx.fillStyle=e.faja; ctx.fillRect(-13,-10,26,5); }
  nwOjos([0,9],e.casco?-12:-16,3.8,mar); if(!mar){ ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(5,-8.5,4,.2,2.6); nwTrazo(1.8); if(e.casco){ ctx.lineWidth=2.2; nwLin(-4,-17,3,-15); nwLin(13,-17,7,-15); } }
  if(e.piedra){ ctx.fillStyle='#b8aa95'; circ(0,-34,9); ctx.fill(); nwTrazo(2); }
  ctx.restore(); if(mar) dizzyStars(x,o.y-8,16);
}
D.diablillo.draw=o=>nwDiablillo(o,{}); D.cornudo.draw=o=>nwDiablillo(o,{casco:1}); D.lanzador.draw=o=>nwDiablillo(o,{piedra:o.k>70});
D.peon.draw=o=>nwDiablillo(o,{faja:'#e5a93b'}); D.albanil.draw=o=>nwDiablillo(o,{alas:1,faja:'#e5a93b',piedra:1}); D.ladron.draw=o=>{ if(o.off>1&&frame%90<50) { ctx.fillStyle='#fff3d2'; ctx.font='800 13px '+NW_LETRA; ctx.fillText('z',nwCx(o)+18,o.y-14-frame%90*.2); } nwDiablillo(o,{alas:1,faja:'#e5a93b'}); };
D.murcielago.draw=o=>{ const x=nwCx(o), y=nwCy(o), a=Math.sin(frame*.4)*9; ctx.save(); ctx.translate(x,y); ctx.scale(o.dir,1); ctx.fillStyle='#4a3a63'; for(const l of [-1,1]){ ctx.beginPath(); ctx.moveTo(0,-2); ctx.quadraticCurveTo(l*14,-14-a,l*27,-4-a); ctx.quadraticCurveTo(l*20,-1,l*18,6); ctx.quadraticCurveTo(l*11,1,l*6,8); ctx.closePath(); ctx.fill(); nwTrazo(2); } ctx.beginPath(); ctx.ellipse(0,0,9,10,0,0,7); ctx.fill(); nwTrazo(2); for(const l of [-5,4]){ ctx.beginPath(); ctx.moveTo(l-3,-8); ctx.lineTo(l,-16); ctx.lineTo(l+4,-7); ctx.fill(); nwTrazo(1.6); } ctx.fillStyle=o.mareo>0?'#aaa':'#ffcf4a'; circ(-1,-2,2.3); ctx.fill(); circ(5,-2,2.3); ctx.fill(); ctx.restore(); if(o.mareo>0) dizzyStars(x,o.y-8,14); };
D.toro.draw=o=>{ const x=nwCx(o), y=o.y+o.h, av=o.e==='avisa', co=o.e==='corre', ma=o.e==='mareo', a=co?o.k*.55:ma||av?0:o.k*.12, baja=av||co?9:0;
  ctx.save(); ctx.translate(x+(av?Math.sin(o.k*1.4)*2:0),y); ctx.scale(o.dir,1); if(co) ctx.rotate(.05);
  for(const [k,f] of [[-26,0],[-14,3],[14,3],[25,0]]){ const s=Math.sin(a+f)*(co?10:4); ctx.fillStyle='#38211c'; ctx.beginPath(); ctx.moveTo(k-5,-20); ctx.lineTo(k+5,-20); ctx.lineTo(k+4+s,0); ctx.lineTo(k-4+s,0); ctx.closePath(); ctx.fill(); nwTrazo(2); }
  ctx.beginPath(); ctx.moveTo(-36,-36); ctx.quadraticCurveTo(-50,-32+Math.sin(frame*.1)*5,-46,-14); nwTrazo(3.4);
  ctx.fillStyle='#4f2d25'; ctx.beginPath(); ctx.moveTo(-38,-18); ctx.quadraticCurveTo(-42,-44,-18,-43); ctx.quadraticCurveTo(8,-60,26,-46); ctx.quadraticCurveTo(38,-30,24,-14); ctx.lineTo(-30,-12); ctx.closePath(); ctx.fill(); nwTrazo(2.6); ctx.fillStyle='rgba(255,220,190,.16)'; ctx.beginPath(); ctx.ellipse(-4,-40,20,6,-.1,0,7); ctx.fill();
  ctx.translate(32,-34+baja); ctx.fillStyle='#4f2d25'; ctx.beginPath(); ctx.ellipse(4,0,15,14,.3,0,7); ctx.fill(); nwTrazo(2.4); ctx.fillStyle='#c9a184'; ctx.beginPath(); ctx.ellipse(13,7,9,7,.3,0,7); ctx.fill(); nwTrazo(2); ctx.fillStyle=NW_TINTA; circ(16,6,1.7); ctx.fill();
  ctx.fillStyle='#f2e4c4'; for(const [p,q] of [[-4,-12],[7,-13]]){ ctx.beginPath(); ctx.moveTo(p-4,q+3); ctx.quadraticCurveTo(p+2,q-13,p+18,q-12); ctx.quadraticCurveTo(p+9,q-6,p+5,q+4); ctx.closePath(); ctx.fill(); nwTrazo(2); } nwOjos([7],-3,3.6,ma); if(!ma){ ctx.lineWidth=2.4; nwLin(2,-8,11,-6); } if(av&&o.k%16<9){ ctx.fillStyle='rgba(255,255,255,.75)'; circ(26,8,5); ctx.fill(); circ(32,5,3.4); ctx.fill(); } ctx.restore();
  if(av) nwExclama(x,o.y-24); if(ma) dizzyStars(x+o.dir*28,o.y-14,20); };
function nwExclama(x,y){ ctx.fillStyle='#ffd98a'; circ(x,y,13); ctx.fill(); nwTrazo(2.2); ctx.fillStyle='#b23a26'; ctx.font='800 19px '+NW_LETRA; ctx.textAlign='center'; ctx.fillText('!',x,y+7); }
D.burro.draw=n=>{ const f=n.facing, paso=n.moving?n.walkT*.22:0, bob=n.moving?Math.abs(Math.sin(paso))*1.5:Math.sin(frame*.05)*.6; ctx.save(); ctx.translate(nwCx(n),n.y+n.h); ctx.scale(f,1);
  for(const [px,k] of [[-26,0],[22,Math.PI],[-18,Math.PI],[29,0]]){ const s=Math.sin(paso+k)*(n.moving?5:0); ctx.fillStyle='#8d7259'; ctx.beginPath(); ctx.moveTo(px-4,-22); ctx.lineTo(px+4,-22); ctx.lineTo(px+4+s,0); ctx.lineTo(px-4+s,0); ctx.closePath(); ctx.fill(); nwTrazo(2.2); }
  ctx.translate(0,-bob); ctx.beginPath(); ctx.moveTo(-37,-30); ctx.quadraticCurveTo(-49,-22,-45,-9); nwTrazo(); ctx.fillStyle='#5b4433'; circ(-45,-8,4); ctx.fill(); ctx.fillStyle='#a58a6e'; rr(-38,-40,76,26,12); ctx.fill(); nwTrazo(); ctx.fillStyle='#d9c8ae'; ctx.beginPath(); ctx.ellipse(0,-17,24,4,0,0,7); ctx.fill();
  ctx.fillStyle='#a58a6e'; ctx.beginPath(); ctx.moveTo(24,-34); ctx.lineTo(39,-60); ctx.lineTo(52,-55); ctx.lineTo(38,-20); ctx.closePath(); ctx.fill(); nwTrazo(); ctx.lineWidth=4; ctx.strokeStyle='#5b4433'; nwLin(26,-38,38,-58);
  const o=Math.sin(frame*.07)*.12; for(const a of [-.35+o,.15-o]){ ctx.save(); ctx.translate(42,-62); ctx.rotate(a); ctx.fillStyle='#97795d'; ctx.beginPath(); ctx.ellipse(0,-11,4.5,12,0,0,7); ctx.fill(); nwTrazo(2); ctx.restore(); }
  ctx.fillStyle='#a58a6e'; ctx.beginPath(); ctx.ellipse(50,-56,15,9,.45,0,7); ctx.fill(); nwTrazo(); ctx.fillStyle='#e6d9c3'; ctx.beginPath(); ctx.ellipse(59,-51,7,6,.45,0,7); ctx.fill(); nwTrazo(2); ctx.fillStyle=NW_TINTA; circ(48,-59,2.2); ctx.fill(); circ(62,-51,1.2); ctx.fill();
  ctx.fillStyle='#b8322a'; rr(-27,-41,50,17,4); ctx.fill(); nwTrazo(); ctx.fillStyle='#f0c04a'; ctx.fillRect(-26,-36,48,3); ctx.fillStyle='#2D7D7B'; ctx.fillRect(-26,-31,48,3); ctx.restore(); };
D.grua.draw=o=>{ const x=nwCx(o), y=Math.max(camY-20,o.y-420); nwSoga(x,y,x,o.y-34); nwSoga(x,o.y-34,o.x+10,o.y+2); nwSoga(x,o.y-34,o.x+o.w-10,o.y+2); ctx.fillStyle='#5b5562'; circ(x,o.y-34,7); ctx.fill(); nwTrazo(); nwSillar(o.x,o.y,o.w,o.h,'#dcb98a'); };
D.gargola.atras=o=>{ const x=nwCx(o), y=o.y+o.h; if(o.sopla>0){ const g=ctx.createLinearGradient(0,o.y,0,o.y-o.alto); g.addColorStop(0,'rgba(210,240,255,.75)'); g.addColorStop(1,'rgba(210,240,255,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.moveTo(x-16,o.y+8); ctx.lineTo(x-31,o.y-o.alto); ctx.lineTo(x+31,o.y-o.alto); ctx.lineTo(x+16,o.y+8); ctx.fill(); ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=2.4; for(let k=0;k<9;k++){ const t=(frame*7+k*47)%o.alto, q=x+Math.sin(k*2.4)*18; nwLin(q,o.y-t,q,o.y-t-20); } }
  ctx.fillStyle='#8f9aa3'; rr(x-24,y-16,48,16,4); ctx.fill(); nwTrazo(); ctx.fillStyle='#a7b2ba'; ctx.beginPath(); ctx.moveTo(x-20,y-14); ctx.quadraticCurveTo(x-26,y-40,x-10,y-38); ctx.lineTo(x+10,y-38); ctx.quadraticCurveTo(x+26,y-40,x+20,y-14); ctx.closePath(); ctx.fill(); nwTrazo(); ctx.fillStyle='#39434c'; ctx.beginPath(); ctx.ellipse(x,y-37,12,5,0,0,7); ctx.fill(); nwTrazo(2); nwOjos([-9,8],y-25,3.6); for(const l of [-1,1]){ ctx.fillStyle='#7d8890'; ctx.beginPath(); ctx.moveTo(x+l*18,y-32); ctx.lineTo(x+l*32,y-44); ctx.lineTo(x+l*22,y-20); ctx.closePath(); ctx.fill(); nwTrazo(2); } };
D.caza.frente=()=>{ const z=NAW.caza; if(!z||z.x<camX-60) return; const g=ctx.createLinearGradient(z.x-230,0,z.x+30,0); g.addColorStop(0,'rgba(38,14,46,.98)'); g.addColorStop(.75,'rgba(92,24,46,.92)'); g.addColorStop(1,'rgba(226,85,63,0)'); ctx.fillStyle=g; ctx.fillRect(camX-50,camY-10,z.x-camX+80,H+20);
  for(let k=0;k<12;k++){ const y=camY+k*46-12, w=Math.sin(frame*.09+k*1.7)*15; ctx.fillStyle=k%3?'rgba(70,20,50,.92)':'rgba(190,60,46,.75)'; circ(z.x-16+w,y,30+k%4*5); ctx.fill(); }
  const y=nwCy(nwYo())+(Math.sin(frame*.05)*30); for(const [d,s] of [[-26,1],[12,-1]]){ ctx.fillStyle='#ffd04a'; ctx.beginPath(); ctx.moveTo(z.x-28+d-s*15,y-9*(s>0?1:0)-4); ctx.lineTo(z.x-28+d+s*13,y+5); ctx.lineTo(z.x-28+d-s*9,y+9); ctx.fill(); } };

/* ---------- el diablo ---------- */
D.diablo.draw=o=>{ const x=nwCx(o), y=o.y+o.h, cl=o.clav>0, av=o.pose==='avisa', co=o.pose==='corre', fu=o.pose==='fuego', f=o.facing||1, on=Math.sin(frame*.08)*4, suelo=y>=nwPiso(1)-3;
  nwBrillo(x,y-50,150,av||fu?'rgba(255,110,40,.6)':'rgba(190,40,40,.34)');
  ctx.save(); ctx.translate(x+(av?Math.sin(lt*1.5)*2.5:0),y+(suelo?0:on)); if(o.inv>0&&o.inv<900&&Math.floor(o.inv/4)%2) ctx.globalAlpha=.55; ctx.scale(f*1.08,1.08); if(co) ctx.rotate(.5); else if(cl) ctx.rotate(.22);
  const v=Math.sin(frame*.07)*7; ctx.fillStyle='#7d1726'; ctx.beginPath(); ctx.moveTo(4,-66); ctx.quadraticCurveTo(-34,-50,-50-v,-4+(suelo?0:-6)); ctx.lineTo(-36,-10); ctx.lineTo(-27-v*.5,0); ctx.lineTo(-15,-8); ctx.lineTo(-4,1); ctx.lineTo(16,-56); ctx.closePath(); ctx.fill(); nwTrazo(2.6); ctx.fillStyle='#d79a35'; ctx.beginPath(); ctx.moveTo(-9,-68); ctx.lineTo(15,-68); ctx.lineTo(12,-59); ctx.lineTo(-7,-59); ctx.fill(); nwTrazo(1.8);   // capa
  ctx.beginPath(); ctx.moveTo(-10,-22); ctx.quadraticCurveTo(-42,-20,-44,-44+v); nwTrazo(4); ctx.fillStyle='#2b1a2b'; ctx.beginPath(); ctx.moveTo(-44,-57+v); ctx.lineTo(-52,-43+v); ctx.lineTo(-36,-43+v); ctx.closePath(); ctx.fill(); nwTrazo(2);   // cola
  ctx.fillStyle='#2b1a2b'; for(const k of [-7,8]){ rr(k-5,-24,10,21,3); ctx.fill(); nwTrazo(2); ctx.beginPath(); ctx.ellipse(k+2,-2,8,4,0,0,7); ctx.fill(); nwTrazo(1.8); }
  ctx.fillStyle='#3a2340'; ctx.beginPath(); ctx.moveTo(-14,-62); ctx.lineTo(15,-62); ctx.lineTo(13,-20); ctx.lineTo(-12,-20); ctx.closePath(); ctx.fill(); nwTrazo(2.4); ctx.fillStyle='#e5a93b'; for(const k of [-52,-43,-34]){ circ(4,k,2); ctx.fill(); } ctx.fillStyle='#b23a26'; ctx.fillRect(-12,-27,25,5);
  const br=fu?-36:av?18:0; ctx.strokeStyle=NW_TINTA; ctx.lineWidth=11; ctx.lineCap='round'; const mx=fu?31:26, my=-48+br; nwLin(11,-55,mx,my); ctx.strokeStyle='#3a2340'; ctx.lineWidth=7; nwLin(11,-55,mx,my); ctx.fillStyle='#c5392e'; circ(mx+2,my,6.5); ctx.fill(); nwTrazo(2);
  if(fu){ const r=6+(34-Math.min(34,o.avT||0))*.32; nwBrillo(mx+4,my-14,52,'rgba(255,150,50,.9)'); ctx.fillStyle='#ff8a34'; circ(mx+4,my-13,r); ctx.fill(); ctx.fillStyle='#ffe9a8'; circ(mx+4,my-13,r*.5); ctx.fill(); }
  else { ctx.fillStyle='#f7efe0'; ctx.save(); ctx.translate(mx+4,my-2); ctx.rotate(.2); rr(-6,-17,19,25,2); ctx.fill(); nwTrazo(1.8); ctx.strokeStyle='#a08a68'; ctx.lineWidth=1.4; for(const k of [-11,-6,-1]) nwLin(-2,k,9,k); ctx.fillStyle='#b23a26'; circ(8,4,3); ctx.fill(); ctx.restore(); }   // contrato
  ctx.translate(2,-76); ctx.fillStyle='#f2e4c4'; for(const l of [-1,1]){ ctx.beginPath(); ctx.moveTo(l*6,-9); ctx.quadraticCurveTo(l*21,-13,l*19,-32); ctx.quadraticCurveTo(l*29,-13,l*13,-1); ctx.closePath(); ctx.fill(); nwTrazo(2.2); }
  ctx.fillStyle='#c5392e'; for(const l of [-1,1]){ ctx.beginPath(); ctx.moveTo(l*12,-1); ctx.lineTo(l*25,-6); ctx.lineTo(l*13,7); ctx.closePath(); ctx.fill(); nwTrazo(1.8); } ctx.beginPath(); ctx.moveTo(-15,-6); ctx.quadraticCurveTo(0,-20,16,-6); ctx.quadraticCurveTo(17,8,4,19); ctx.quadraticCurveTo(-13,12,-15,-6); ctx.fill(); nwTrazo(2.4);
  ctx.fillStyle='#231627'; ctx.beginPath(); ctx.moveTo(-1,13); ctx.lineTo(4,28); ctx.lineTo(9,13); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(-15,-6); ctx.quadraticCurveTo(0,-21,16,-6); ctx.quadraticCurveTo(5,-9,2,-3); ctx.quadraticCurveTo(-4,-10,-15,-6); ctx.fill();
  if(cl) nwOjos([-4,9],1,4,true); else { ctx.fillStyle='#ffe27a'; for(const l of [-5,9]){ ctx.beginPath(); ctx.ellipse(l,1,4.2,3.3,0,0,7); ctx.fill(); nwTrazo(1.4); ctx.fillStyle='#231627'; circ(l+1.4,1,1.7); ctx.fill(); ctx.fillStyle='#ffe27a'; } ctx.lineWidth=2.6; nwLin(-11,-5,-2,-2); nwLin(15,-5,6,-2); }
  ctx.strokeStyle='#231627'; ctx.lineWidth=2.6; ctx.beginPath(); if(cl) ctx.arc(3,14,4,Math.PI,0); else { ctx.moveTo(-5,8); ctx.quadraticCurveTo(3,cl?6:14,11,7); } ctx.stroke(); ctx.restore(); ctx.globalAlpha=1;
  if(av||fu) nwExclama(x,o.y-50); if(cl){ dizzyStars(x,o.y-34,26); ctx.fillStyle='#ffd98a'; ctx.font='800 15px '+NW_LETRA; ctx.textAlign='center'; if(Math.floor(lt/12)%2) ctx.fillText('¡AHORA!',x,o.y-52); } };

/* ---------- Cantuña: un solo dibujo; las piernas se recortan y giran en la cadera ---------- */
const NW_PJ={alto:64,cadera:.655,izq:[.375,.545],der:[.545,.72]};
drawRobot=function(p){
  const im=imgIlus('ley_pj_cantuna_idle'); if(!im) return; if(p.inv>0&&Math.floor(p.inv/5)%2===0&&playing) ctx.globalAlpha=.45;
  const S=im.naturalWidth, R=NW_PJ.alto/.935, K=NW_PJ, cg=p.cuerda, ca=p.carro, aire=!p.onGround&&!ca, corre=p.onGround&&!ca&&Math.abs(p.vx)>.4, sube=aire&&p.vy<0, f=p.walkT*.3;
  const g=corre?Math.sin(f)*.62:cg?.35+Math.sin(cg.a)*.5:sube?.5:aire?-.32:0, bob=corre?Math.abs(Math.cos(f))*2.2:p.onGround?Math.sin(frame*.06)*.5:0;
  const cae=p.landT!=null&&lt-p.landT<8?1-(lt-p.landT)/8:0; if(p.onGround&&!p.nwPiso) p.landT=lt; p.nwPiso=p.onGround; const ex=1+cae*.14-(sube?.05:0), ey=1-cae*.14+(sube?.06:0);
  if(p.onGround&&!ca){ ctx.fillStyle='rgba(59,38,24,.24)'; ctx.beginPath(); ctx.ellipse(nwCx(p),p.y+p.h,14,3,0,0,7); ctx.fill(); }
  ctx.save(); ctx.translate(nwCx(p),p.y+p.h+1); ctx.scale(p.facing<0?-ex:ex,ey); ctx.rotate(cg?-cg.a*p.facing*.7:corre?.07:sube?.05:0);
  if(p.rebT!=null&&lt-p.rebT<26&&aire){ ctx.translate(0,-28); ctx.rotate((lt-p.rebT)/26*Math.PI*2); ctx.translate(0,28); }   // voltereta al rebotar
  const ox=-.5*R, oy=-.975*R;
  for(const [q,s] of [[K.der,-1],[K.izq,1]]){ const cx=(q[0]+q[1])/2; ctx.save(); ctx.translate(ox+cx*R,oy+K.cadera*R); ctx.rotate(g*s); if(aire) ctx.scale(1,.9); ctx.drawImage(im,q[0]*S,(K.cadera-.02)*S,(q[1]-q[0])*S,(1.02-K.cadera)*S,(q[0]-cx)*R,-.02*R,(q[1]-q[0])*R,(1.02-K.cadera)*R); ctx.restore(); }
  ctx.drawImage(im,0,0,S,(K.cadera+.012)*S,ox,oy-bob,R,(K.cadera+.012)*R);
  if(p.marT>0){ const t=(18-p.marT)/18, a=t<.25?-1.9-t*2:-2.4+Math.min(1,(t-.25)/.35)*3.5; if(t>.25&&t<.72){ ctx.strokeStyle='rgba(255,244,214,.75)'; ctx.lineWidth=9; ctx.beginPath(); ctx.arc(6,-28,40,-2.2,a-1.2); ctx.stroke(); }
    ctx.translate(6,-28); ctx.rotate(a); ctx.fillStyle='#9a6b3a'; ctx.fillRect(-3,-36,6,36); ctx.strokeStyle=NW_TINTA; ctx.lineWidth=1.8; ctx.strokeRect(-3,-36,6,36); ctx.fillStyle='#8d8799'; rr(-13,-50,26,16,4); ctx.fill(); nwTrazo(2.2); ctx.fillStyle='rgba(255,255,255,.4)'; ctx.fillRect(-9,-47,18,3); }
  ctx.restore(); ctx.globalAlpha=1;
};

/* ---------- orden de dibujo ---------- */
function nwPuntos(){ for(const [i,[c,r]] of level.puntos.entries()){ if(level.jefeNw) return; const x=nwX(c), y=nwPiso(r), on=nwYo().punto>=i; for(const [dx,dy,w] of [[-13,-9,26],[-9,-17,18]]) { ctx.fillStyle='#b8aa95'; rr(x+dx,y+dy,w,9,4); ctx.fill(); nwTrazo(2); } nwPalo(x,y-56,y-16); ctx.fillStyle=on?'#e5a93b':'#cbbfa8'; ctx.beginPath(); ctx.moveTo(x+3,y-56); ctx.lineTo(x+30,y-48+Math.sin(frame*.1)*2.5); ctx.lineTo(x+3,y-39); ctx.closePath(); ctx.fill(); nwTrazo(2); } }
function nwMeta(){ if(!flag) return; const x=nwX(flag.c), y=(flag.r+1)*T; nwBrillo(x,y-60,95,'rgba(255,205,110,.45)'); ctx.fillStyle='#d8ccb8'; ctx.beginPath(); ctx.moveTo(x-34,y); ctx.lineTo(x-34,y-62); ctx.arc(x,y-62,34,Math.PI,0); ctx.lineTo(x+34,y); ctx.lineTo(x+22,y); ctx.lineTo(x+22,y-62); ctx.arc(x,y-62,22,0,Math.PI,true); ctx.lineTo(x-22,y); ctx.closePath(); ctx.fill(); nwTrazo(2.6); ctx.fillStyle='#e5a93b'; rr(x-7,y-104,14,16,4); ctx.fill(); nwTrazo(2); ctx.save(); ctx.translate(x,y-70); ctx.rotate(Math.sin(frame*.06)*.14); ctx.fillStyle='#d79a35'; ctx.beginPath(); ctx.moveTo(-5,-8); ctx.quadraticCurveTo(-7,6,-13,11); ctx.lineTo(13,11); ctx.quadraticCurveTo(7,6,5,-8); ctx.closePath(); ctx.fill(); nwTrazo(2); circ(0,14,3); ctx.fill(); ctx.restore(); }
function nwEstrellas(){ for(const s of stars) if(!s.got){ const y=s.y+Math.sin(frame*.06+s.x)*4, g=Math.abs(Math.cos(frame*.04+s.x)); nwBrillo(s.x,y,34,'rgba(255,215,120,.55)'); ctx.fillStyle='#e5a93b'; ctx.beginPath(); ctx.ellipse(s.x,y,13*Math.max(.2,g),13,0,0,7); ctx.fill(); nwTrazo(2.2); if(g>.45){ ctx.fillStyle='#fbe2a0'; ctx.beginPath(); for(let k=0;k<16;k++){ const a=k*Math.PI/8, r=k%2?4:8; ctx[k?'lineTo':'moveTo'](s.x+Math.cos(a)*r*g,y+Math.sin(a)*r); } ctx.fill(); } } }   // soles de oro
const NW_SIEMPREVE=new Set(['riel','caza','sillar','subida','humo']), nwVe=o=>o.x+(o.w||0)>camX-160&&o.x<camX+W+160;
drawWorld=function(){
  if(!level) return; const L=nwLuz(); drawBackground(); ctx.save();
  if(shakeAmt>.3){ ctx.translate((Math.random()-.5)*shakeAmt,(Math.random()-.5)*shakeAmt); shakeAmt*=.88; } else shakeAmt=0;
  ctx.translate(-Math.round(camX),-Math.round(camY));
  if(level.iglesia){ const h=Math.min(NW_FA.alto,Math.max(0,NAW.obra))*T, y=(GH-2)*T; ctx.globalAlpha=.55; ctx.drawImage(nwFachada(),0,NW_FA.alto*T-h,(NW_FA.x1-NW_FA.x0)*T,h,NW_FA.x0*T,y-h,(NW_FA.x1-NW_FA.x0)*T,h); ctx.globalAlpha=1; }   // sin tarjeta gráfica: la fachada solo crece
  nwCasillas(); if(L.mundo){ ctx.globalCompositeOperation='multiply'; ctx.fillStyle=L.mundo; const a=Math.max(0,nwColX(camX)), b=Math.min(GW-1,nwColX(camX+W)); for(let r=Math.max(0,nwColX(camY));r<=Math.min(GH-1,nwColX(camY+H));r++) for(let c=a;c<=b;c++) if('#▒▓'.includes(grid[r][c])){ let d=c; while(d<=b&&'#▒▓'.includes(grid[r][d])) d++; ctx.fillRect(c*T-(c?0:5),r*T-(solidAt(c,r-1)?0:3),(d-c)*T,T+(solidAt(c,r-1)?0:3)); c=d; } ctx.globalCompositeOperation='source-over'; }
  nwCosas(L);
  if(NAW.modo!=='juego') nwRegla();
  ctx.restore(); if(NAW.modo!=='juego') nwNumeros(); nwHud();
};
/* todo lo que se mueve (también lo usa 61-luces.js) */
function nwCosas(L){
  const vis=NAW.cosas.filter(o=>!o.fuera), pinta=(k)=>{ for(const o of vis) if(NWT[o.t][k]&&(nwVe(o)||NW_SIEMPREVE.has(o.t))) NWT[o.t][k](o); };
  pinta('atras'); nwMeta(); nwPuntos(); nwEstrellas();
  if(L.mundo) for(const o of vis){ const r=NWT[o.t].luz&&nwVe(o)&&NWT[o.t].luz(o); if(r) nwBrillo(nwCx(o),o.y+o.h-(o.k==='antorcha'?62:100),r+Math.sin(frame*.2+o.x)*6,'rgba(255,160,60,.55)'); }
  pinta('draw'); for(const o of npcs) if(!o.fuera) drawBubble(o);
  for(const p of players) drawRobot(p);
  for(const p of players) if(p.carro) NWT.carro.draw(p.carro);
  nwLodo();
  for(const f of NAW.fuegos){ if(f.k==='piedra'){ ctx.fillStyle='#b8aa95'; circ(f.x,f.y,f.r); ctx.fill(); nwTrazo(2); continue; } nwBrillo(f.x,f.y,f.r*3.6,f.mio?'rgba(255,230,140,.8)':'rgba(255,110,40,.75)'); const a=Math.atan2(f.vy,f.vx); ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.k==='onda'?-Math.PI/2:a); ctx.fillStyle=f.mio?'#ffd04a':'#ff7a2e'; ctx.beginPath(); ctx.arc(0,0,f.r,-1.6,1.6); ctx.quadraticCurveTo(-f.r*1.2,f.r*.5,-f.r*2.3-Math.sin(frame*.5)*5,0); ctx.quadraticCurveTo(-f.r*1.2,-f.r*.5,0,-f.r); ctx.fill(); nwTrazo(2); ctx.fillStyle='#ffe9a8'; circ(1,0,f.r*.5); ctx.fill(); ctx.restore(); }
  for(const q of parts){ ctx.globalAlpha=Math.min(1,q.life/20); ctx.fillStyle=q.color; if(q.conf) ctx.fillRect(q.x,q.y,q.size,q.size*1.6); else { circ(q.x,q.y,q.size); ctx.fill(); } } ctx.globalAlpha=1;
  drawFxs(); for(const o of vis) if(NWT[o.t].frente) NWT[o.t].frente(o); for(const p of players) drawBubble(p);
}
/* la obra: piedras que llegan, piso que crece, humo que sube */
D.sillar.atras=o=>{ if(won&&!o.pl) return; if(o.pl) return nwSillar(o.x,o.y,o.w,o.h,'#d9c8a8'); if(o.k<0) return; const k=Math.max(0,(o.k-o.en)/NW_VUELO); ctx.setLineDash([8,6]); ctx.strokeStyle='#ffd98a'; ctx.lineWidth=2.5; ctx.globalAlpha=.55+.35*Math.sin(frame*.18); ctx.strokeRect(o.x+2,o.y+2,o.w-4,o.h-4); ctx.setLineDash([]); ctx.globalAlpha=1; };
D.sillar.frente=o=>{ const v=o.k-o.en; if(o.k<0||v<0||v>NW_VUELO+40||o.k>=1e5) return; const k=Math.min(1,v/NW_VUELO), q=1-k, lado=o.cx<12?-1:1, x=o.x+lado*q*q*330, y=o.y-Math.sin(k*Math.PI)*46-q*70, u=Math.max(0,(v-NW_VUELO)/40); if(!o.pl) nwSillar(x,y,o.w,o.h,'#d9c8a8'); ctx.globalAlpha=1-u; const e={x:x+o.w/2-15+u*lado*90,y:y-30-u*u*130,w:30,h:26,dir:-lado,facing:-lado,vx:0}; nwDiablillo(e,{alas:1,faja:'#e5a93b'}); ctx.globalAlpha=1; };
D.subida.atras=o=>{ const y1=Math.min(WH,camY+H+60), s=nwColX(o.x); for(let y=o.y,f=0;y<Math.min(o.yb+30,y1);y+=T,f++){ if(y<camY-60) continue; for(let k=0;k<o.n/2+1;k++){ const a=Math.max(o.x,o.x+k*80-(Math.round((o.yb-y)/T)&1?40:0)), b=Math.min(o.x+o.w,o.x+(k+1)*80-(Math.round((o.yb-y)/T)&1?40:0)); if(b-a<8) continue; if(f===0) nwSillar(a,y,b-a,o.h,'#d9c8a8'); } if(f===0){ ctx.fillStyle='rgba(30,18,40,.35)'; ctx.fillRect(o.x,y+o.h,o.w,12); break; } } };
D.subida.frente=o=>{ for(const c of o.cae){ const a=.5+.5*Math.sin(frame*.4); ctx.fillStyle=`rgba(255,120,60,${.25+.3*a})`; ctx.beginPath(); ctx.ellipse(c.x,o.y,26*(1.25-c.k/110),7,0,0,7); ctx.fill(); nwExclama(c.x,Math.max(camY+74,o.y-8.6*T)); } };
D.humo.frente=o=>{ if(o.a==null) return; const y=nwPiso(0)-o.a*T; if(y>camY+H+80) return; ctx.fillStyle='rgba(74,20,58,.93)'; ctx.fillRect(0,y+22,GW*T,WH); for(let k=0;k<26;k++){ ctx.fillStyle=['rgba(74,20,58,.95)','rgba(150,40,50,.85)','rgba(104,30,70,.92)'][k%3]; circ(k*40-10+Math.sin(frame*.03+k*2)*14,y+20+Math.sin(frame*.05+k)*9,30+k%4*6); ctx.fill(); } for(let k=0;k<5;k++) nwBrillo(k*220+60,y+40,150,'rgba(255,90,50,.5)'); };
D.iglesia.draw=()=>{};
/* regla de x, y: solo al programar */
const nwMetas=()=>{ const l=[], o=npcs.find(n=>n.i===curPlayer); let x=o?nwColX(nwCx(o)):0, y=o?nwAltY(o.y+o.h-4):0; const N=v=>typeof v==='object'?0:Number(v)||0;
  (codeFor(level)[curPlayer]||[]).forEach(st=>st.blocks.forEach(function v(b){ if(l.length>40) return; const a=b.args||{};
    if(b.type==='n_volar'){ x=N(a.x); y=N(a.y); l.push([x,y,false]); } else if(b.type==='nw_piedra'){ x=N(a.x); y=N(a.y); l.push([x,y,true]); y++; } else if(b.type==='n_irx') l.push([x=N(a.n),null]);
    else if(b.type==='nw_mover'){ x+=N(a.x); y+=N(a.y); } else if(b.type==='nw_aqui'){ const u=l[l.length-1]; if(u&&!u[2]&&u[0]===x&&u[1]===y) l.pop(); l.push([x,y,true]); }
    for(let k=0;k<(b.type==='repetir'?Math.min(12,N(a.n)):1);k++) (b.body||[]).forEach(v); (b.body2||[]).forEach(v); })); return l; };
function nwRegla(){
  const a=nwColX(camX), b=nwColX(camX+W), e=nwColX(camY), f=nwColX(camY+H); ctx.strokeStyle='rgba(255,246,220,.28)'; ctx.lineWidth=1; for(let c=a;c<=b+1;c++) nwLin(c*T,e*T,c*T,(f+1)*T); for(let r=e;r<=f+1;r++) nwLin(a*T,r*T,(b+1)*T,r*T);
  nwMetas().forEach(([x,y,p],i)=>{ x=Number(x)||0; const o=npcs.find(n=>n.i===curPlayer), cy=y==null?nwAltY(o?o.y+o.h-4:0):Number(y)||0, px=x*T, py=nwPiso(cy)-T, w=p?2*T:T; ctx.fillStyle='rgba(229,169,59,.35)'; ctx.fillRect(px,py,w,T); ctx.strokeStyle='#e5a93b'; ctx.lineWidth=3; ctx.setLineDash([7,4]); ctx.strokeRect(px+1.5,py+1.5,w-3,T-3); ctx.setLineDash([]); ctx.fillStyle='#1d1733'; circ(px+w/2,py+T/2,10); ctx.fill(); ctx.fillStyle='#ffe2a0'; ctx.font='800 13px '+NW_LETRA; ctx.textAlign='center'; ctx.fillText(i+1,px+w/2,py+T/2+4.5); });
  if(NAW.raton){ const {c,r}=NAW.raton; ctx.strokeStyle='#fff'; ctx.lineWidth=2.5; ctx.strokeRect(c*T,r*T,T,T); }
}
function nwNumeros(){
  ctx.fillStyle='rgba(29,23,51,.86)'; ctx.fillRect(0,H-22,W,22); ctx.fillRect(0,0,30,H-22); ctx.font='800 13px '+NW_LETRA; ctx.textAlign='center'; const m=NAW.raton;
  for(let c=nwColX(camX);c<=(camX+W)/T;c++){ const x=nwX(c)-Math.round(camX); if(x<44||c<0||c>=GW) continue; ctx.fillStyle=m&&m.c===c?'#ffd04a':'#f7efe0'; ctx.fillText(c,x,H-6); }
  for(let r=nwColX(camY);r<=(camY+H)/T;r++){ const y=r*T+20-Math.round(camY), v=GH-2-r; if(y>H-28||y<8||v<0) continue; ctx.fillStyle=m&&m.r===r?'#ffd04a':'#f7efe0'; ctx.fillText(v,15,y+5); }
  ctx.fillStyle='#e5a93b'; ctx.fillText('y ↑   x →',32,H-6); if(m){ const t=`x ${m.c}, y ${GH-2-m.r}`, x=Math.max(70,Math.min(W-50,m.c*T+20-camX)), y=m.r*T-camY<30?m.r*T-camY+58:m.r*T-camY-8; ctx.font='800 16px '+NW_LETRA; const w=ctx.measureText(t).width+16; ctx.fillStyle='#1d1733'; rr(x-w/2,y-17,w,23,6); ctx.fill(); ctx.fillStyle='#ffd04a'; ctx.fillText(t,x,y); }
}
/* marcador: vidas, soles, jefe */
const NW_LETRA="'Alegreya Sans','Segoe UI',sans-serif", NW_TITULO="'Rakkas','Alegreya Sans',serif";
function nwCorazon(x,y,s,c){ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(x,y+s*.9); ctx.bezierCurveTo(x-s*1.5,y-s*.1,x-s*.75,y-s*1.1,x,y-s*.3); ctx.bezierCurveTo(x+s*.75,y-s*1.1,x+s*1.5,y-s*.1,x,y+s*.9); ctx.fill(); ctx.strokeStyle='#2a1420'; ctx.lineWidth=2.4; ctx.stroke(); }
function nwHud(){
  if(NAW.modo==='juego'){
    for(let k=0;k<3;k++) nwCorazon(74+k*31,26,13,k<NAW.vidas?'#e2443a':'rgba(29,23,51,.55)');
    if(stars.length){ ctx.fillStyle='#e5a93b'; circ(186,25,11); ctx.fill(); nwTrazo(2); ctx.font='800 20px '+NW_LETRA; ctx.textAlign='left'; ctx.lineWidth=4; ctx.strokeStyle='#1d1733'; const t=stars.filter(s=>s.got).length+'/'+stars.length; ctx.strokeText(t,203,32); ctx.fillStyle='#fff3d2'; ctx.fillText(t,203,32); }
    const o=NAW.jefe; if(o){ const w=300, x=W/2-w/2; ctx.textAlign='center'; ctx.font='22px '+NW_TITULO; ctx.lineWidth=5; ctx.strokeStyle='#1d1733'; const t=o.historia?(NW_FASES[o.fase]||{t:''}).t:'La revancha'; ctx.strokeText(t,W/2,30); ctx.fillStyle='#ffe2a0'; ctx.fillText(t,W/2,30);
      if(o.historia&&o.fase===3){ const q='Faltan '+NAW.faltan+(NAW.faltan===1?' piedra':' piedras'); ctx.font='800 24px '+NW_LETRA; ctx.strokeText(q,W/2,58); ctx.fillStyle=NAW.faltan<9?'#ff9a6b':'#fff3d2'; ctx.fillText(q,W/2,58); }
      else for(let k=0;k<o.max;k++) nwCorazon(W/2-(o.max-1)*13+k*26,48,10,k<o.vida?'#8e2fb0':'rgba(29,23,51,.55)');
      if(!o.historia){ ctx.fillStyle='#1d1733'; rr(x+50,65,w-100,10,5); ctx.fill(); ctx.fillStyle='#e5a93b'; rr(x+52,67,Math.max(6,(w-104)*o.ener/100),6,3); ctx.fill(); } }
  }
  if(NAW.velo>0){ ctx.fillStyle=`rgba(29,23,51,${NAW.velo})`; ctx.fillRect(0,0,W,H); NAW.velo-=.05; }
}
