"use strict";
/* =========================================================
   ÑAWPA · IDENTIDAD VISUAL (MUESTRA) 3: MAPA, ÍCONOS Y PREMIO
   El mapa cambia con la leyenda: piedras talladas (Cantuña), tejas (El gallo), banderines de lona (Pichincha).
   Al ganar, la pieza de ese nivel cae en su sitio: golpe, polvo y brillo de oro. Dura 1,4 s, se salta con cualquier tecla y respeta «menos movimiento».
   ========================================================= */
/* íconos de trazo grabado; toman el color del texto. («sol» no se puede usar de nombre: build.py quita lo que se llama así) */
const NW_ICO={
  soles:'<circle cx="16" cy="16" r="6.4"/><path d="M16 2.5v5M16 24.500v5M2.500 16h5M24.500 16h5M6.500 6.500l3.600 3.600M21.900 21.900l3.600 3.600M25.500 6.500l-3.600 3.600M10.100 21.900l-3.600 3.600"/><path class="f" d="M13.300 14.800h.1M18.700 14.800h.1M13.500 18.300q2.500 2 5 0"/>',
  martillo:'<path d="M5 10.500 9.500 5h12l4.500 3v6l-4.500 2h-12z"/><path d="M13.500 16l-1 13h6l-1-13"/><path class="f" d="M9.500 5v11M21.500 5v11M12.500 8h6M12.500 10.500h6M14.800 20h2.500M14.600 24h2.800"/>',
  pluma:'<path d="M27 4C16 4 8 11 8 21l-4 8M27 4c1 11-6 18-19 17"/><path d="M8 21C13 15 18 10 24 7"/><path class="f" d="M12 17l1-6M15.500 13.500l1.500-6M12 17l7 1M15.500 13.500l7-.5M19 10.600l5 .4"/>',
  corneta:'<path d="M3 13h11c6 0 10-3 14-8v22c-4-5-8-8-14-8H8"/><path d="M8 13v7a4 4 0 0 0 8 0v-1M3 11v4"/><path class="f" d="M22 12v8M24.800 9.500v13M17 14.500h2M17 17.500h2"/>',
  campana:'<path d="M16 4c-6 0-7 6-7.500 11S6 22 4 24h24c-2-2-4-4-4.500-9S22 4 16 4z"/><path d="M13 27a3 3 0 0 0 6 0M16 1.500V4"/><path class="f" d="M12 9c-1 3-.8 7-2 10M8 21h16M15 8c-.6 3-.6 6-1 10"/>',
  sonido:'<path d="M4 12h6l8-7v22l-8-7H4z"/><path d="M22 11q3.500 5 0 10M25.500 7.500q6 8.500 0 17"/><path class="f" d="M7 15h2M7 17.500h2M13 11.500v9"/>',
  mudo:'<path d="M4 12h6l8-7v22l-8-7H4z"/><path d="M22 12l7 8M29 12l-7 8"/><path class="f" d="M7 15h2M7 17.500h2M13 11.500v9"/>',
  musica:'<path d="M11 24V7l15-3v17"/><ellipse cx="7.500" cy="24.500" rx="4" ry="3.200"/><ellipse cx="22.500" cy="21.500" rx="4" ry="3.200"/><path class="f" d="M11 11l15-3"/>' };
const nwIco=n=>`<svg class="nw-ico" viewBox="0 0 32 32" aria-hidden="true">${NW_ICO[n]}</svg>`;
updateSoundBtn=function(){ const b=$('btnSound'), m=musicaOn(); b.innerHTML=nwIco(!store.sound?'mudo':m?'musica':'sonido'); b.title=!store.sound?'Sin sonido':m?'Música y efectos (toca para quitar la música)':'Solo efectos (toca para silenciar)'; b.setAttribute('aria-label',b.title); };
updateSoundBtn();

/* ---------- la pieza de cada nivel ---------- */
/* o: {jefe, hecho, n}. Se pinta en el ctx actual, de 0,0 a w,h */
function nwPieza(l,w,h,o){
  const z=nwAz(o.n*31+l*7), jefe=o.jefe&&!o.hecho, oro='#e9b04a'; let P;
  if(l===2){ const c=h*.17, on=x=>Math.sin(x/w*Math.PI*2+o.n)*2.2; P=[]; for(let k=0;k<=12;k++) P.push([w*k/12,6+Math.sin(k/12*Math.PI)*7]); P.push([w-2+on(h*.4),h*.5],[w-1,h-3],[w*.75,h-c*.55],[w/2,h-c],[w*.25,h-c*.55],[1,h-3],[2+on(h*.4),h*.5]); }
  else if(l===1){ P=[[1,4],[w*.25,1.5],[w*.5,.6],[w*.75,1.5],[w-1,4]]; const r=h*.3; for(let k=0;k<=12;k++){ const a=k/12*Math.PI/2; P.push([w-1-r*.9+Math.cos(a)*r*.9,h-r-2+Math.sin(a)*r]); } P.push([w*.5,h]); for(let k=0;k<=12;k++){ const a=Math.PI/2+k/12*Math.PI/2; P.push([1+r*.9+Math.cos(a)*r*.9,h-r-2+Math.sin(a)*r]); } }
  else P=nwIrreg(w,h,z,2.6,15);
  ctx.save(); nwCamino(P); ctx.fillStyle=jefe?['#2a2036','#33262c','#80251d'][l]:['#e2d6be','#843020','#ebdfbf'][l]; ctx.fill(); ctx.save(); ctx.clip(); nwMoja(o.n*57,o.n*23,w,h,jefe?.3:[.4,.45,.4][l]);
  if(l===1){ const d=ctx.createLinearGradient(0,0,w,0); d.addColorStop(0,'rgba(50,14,24,.62)'); d.addColorStop(.22,'rgba(50,14,24,.12)'); d.addColorStop(.7,'rgba(255,206,160,.04)'); d.addColorStop(.86,'rgba(255,206,160,.12)'); d.addColorStop(1,'rgba(50,14,24,.3)'); ctx.fillStyle=d; ctx.fillRect(0,0,w,h); const e=ctx.createLinearGradient(0,0,0,h*.3); e.addColorStop(0,'rgba(40,12,26,.55)'); e.addColorStop(1,'rgba(40,12,26,0)'); ctx.fillStyle=e; ctx.fillRect(0,0,w,h*.3); for(let k=0;k<5;k++){ const y=h*(.24+k*.15)+z()*5; nwPluma([[w*.02,y],[w*.3,y+5],[w*.7,y+5],[w*.98,y]],1,'rgba(60,16,16,.2)',false,k); } }
  else { const d=ctx.createLinearGradient(0,h,w*.5,0); d.addColorStop(0,l?'rgba(86,50,34,.2)':'rgba(66,38,42,.2)'); d.addColorStop(.5,'rgba(66,38,42,0)'); d.addColorStop(1,'rgba(255,250,230,.34)'); if(!jefe||l===2){ ctx.fillStyle=d; ctx.fillRect(0,0,w,h); } }
  if(l===0&&!jefe){ ctx.strokeStyle='rgba(255,252,240,.8)'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(14,4); ctx.lineTo(w-13,4); ctx.lineTo(w-4.500,14); ctx.lineTo(w-4.500,h-16); ctx.stroke(); ctx.strokeStyle='rgba(74,42,38,.34)'; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(4,16); ctx.lineTo(4,h-14); ctx.lineTo(14,h-4); ctx.lineTo(w-14,h-4); ctx.stroke(); for(let k=0;k<Math.floor(w/9);k++) if(k%7<4){ ctx.strokeStyle='rgba(76,50,36,.28)'; ctx.lineWidth=1.3; nwLin(14+k*9,h-11,19+k*9,h-17); } ctx.save(); ctx.globalAlpha=h<100?0:.5; ctx.translate(w-h*.36,h*.42); nwTalla(()=>NW_TALLAS[o.n%3](h*.2)); ctx.restore(); }
  if(l===0&&jefe){ const d=ctx.createLinearGradient(0,0,0,h); d.addColorStop(0,'rgba(8,4,16,.75)'); d.addColorStop(1,'rgba(120,40,46,.45)'); ctx.fillStyle=d; ctx.fillRect(0,0,w,h); }
  if(l===2){ const t=h*.115, Y=x=>6+Math.sin(x/w*Math.PI)*7; for(const [c,a,b] of [['#eebf38',0,1],['#2f5fa8',1,.5],['#cf3a2c',1.5,.5]]){ ctx.fillStyle=c; ctx.beginPath(); for(let k=0;k<=12;k++) ctx[k?'lineTo':'moveTo'](w*k/12,Y(w*k/12)+a*t); for(let k=12;k>=0;k--) ctx.lineTo(w*k/12,Y(w*k/12)+(a+b)*t+.5); ctx.fill(); } ctx.strokeStyle='rgba(255,250,230,.6)'; ctx.lineWidth=1.3; ctx.setLineDash([6,5]); ctx.beginPath(); for(let k=0;k<=12;k++) ctx[k?'lineTo':'moveTo'](w*k/12,Y(w*k/12)+2.2*t); ctx.stroke(); ctx.setLineDash([]); for(const [x,a] of [[.18,.1],[.47,.09],[.78,.11]]){ const d=ctx.createLinearGradient(w*(x-.07),0,w*(x+.07),0); d.addColorStop(0,'rgba(70,40,30,0)'); d.addColorStop(.5,`rgba(70,40,30,${a*1.5})`); d.addColorStop(.62,`rgba(255,252,236,${a*1.7})`); d.addColorStop(1,'rgba(255,252,236,0)'); ctx.fillStyle=d; ctx.fillRect(w*(x-.07),0,w*.14,h); } }
  ctx.restore(); if(o.hecho){ ctx.save(); nwCamino(P); ctx.clip(); nwCamino(P); ctx.strokeStyle='#8a5a14'; ctx.lineWidth=13; ctx.stroke(); const d=ctx.createLinearGradient(0,0,w,h); for(const [p,c] of [[0,'#ffe9a8'],[.3,'#d99a2c'],[.5,'#ffefba'],[.72,'#cf8c22'],[1,'#ffdf90']]) d.addColorStop(p,c); ctx.strokeStyle=d; ctx.lineWidth=10; ctx.stroke(); ctx.restore(); }
  if(jefe&&l<2){ ctx.save(); ctx.setLineDash([12,8]); ctx.strokeStyle=oro; ctx.lineWidth=2.6; ctx.translate(6,6); ctx.scale((w-12)/w,(h-12)/h); nwCamino(P); ctx.stroke(); ctx.restore(); }
  nwPluma(P,2.2,'#2a1420',true,o.n); if(l===2) for(const x of [w*.06,w*.94]){ ctx.fillStyle='#d9a23a'; circ(x,11,3.4); ctx.fill(); ctx.strokeStyle='#2a1420'; ctx.lineWidth=1.4; ctx.stroke(); } ctx.restore();
}

/* ---------- vestir el mapa ---------- */
const nwUrl={}; let nwAntes=0;
function nwCapaUrl(l,i,listo){ const id=l+'_'+i; if(nwUrl[id]) return listo(nwUrl[id]); const f=nwFondo(i,l,['dia','tarde','neblina'][l]); if(!f) return setTimeout(()=>nwCapaUrl(l,i,listo),80); f.toBlob(b=>{ nwUrl[id]=nwUrl[id]||URL.createObjectURL(b); listo(nwUrl[id]); },'image/webp',.9); }
// con el mapa quieto, prepara de a una las capas de las otras leyendas
function nwAdelanta(){ if($('nwMapa').hidden) return; for(let l=0;l<3;l++) for(let i=0;i<3;i++) if(!nwUrl[l+'_'+i]) return nwCapaUrl(l,i,()=>{ nwAntes=setTimeout(nwAdelanta,150); }); }
function nwVisteMapa(){
  const l=NAW.ley||0, capas=[...document.querySelectorAll('#nwMapa .capa')]; $('nwMapa').style.setProperty('--n',$('nwMuro').children.length);
  capas.forEach((c,i)=>{ const id=l+'_'+i; if(!nwUrl[id]) c.style.backgroundImage='none'; nwCapaUrl(l,i,u=>{ if((NAW.ley||0)===l) c.style.backgroundImage=`url(${u})`; }); });
  clearTimeout(nwAntes); nwAntes=setTimeout(nwAdelanta,1200);
  $('nwMuro').querySelectorAll('canvas').forEach(c=>c.remove()); const M=$('nwMuro').getBoundingClientRect(); if(!M.width) return;
  [...$('nwMuro').children].forEach((b,k)=>{ const w=b.offsetWidth, h=b.offsetHeight, c=nwLienzo(w,h,()=>nwPieza(l,w,h,{n:k+1,jefe:b.classList.contains('hueco'),hecho:b.classList.contains('hecho')}),Math.min(2,DPR)); c.setAttribute('aria-hidden','true'); b.prepend(c); b.style.setProperty('--k',k); });
  if(l===2){ const filas=[...new Set([...$('nwMuro').children].map(b=>b.offsetTop))], c=nwLienzo(innerWidth,M.height+30,()=>{ for(const y of filas) for(const [a,w] of [['#4f3820',6],['#d9b77e',3]]){ ctx.strokeStyle=a; ctx.lineWidth=w; ctx.setLineDash(w<4?[7,4]:[]); ctx.beginPath(); ctx.moveTo(-10,y+12); ctx.quadraticCurveTo(innerWidth/2,y+30,innerWidth+10,y+12); ctx.stroke(); ctx.setLineDash([]); } },1); c.className='soga'; c.style.cssText=`left:${-M.left}px;width:${innerWidth}px;height:${M.height+30}px`; $('nwMuro').prepend(c); }
}
addEventListener('resize',()=>{ if(NAW.modo==='mapa') nwVisteMapa(); });

/* ---------- ganar: la pieza cae en su sitio ---------- */
function nwCae(lv,sigue){
  const l=lv.ley||0, L=LEVELS.filter(q=>(q.ley||0)===l&&!q.revancha), n=L.indexOf(lv); if(n<0||matchMedia('(prefers-reduced-motion:reduce)').matches) return sigue();
  const s=Math.min(2,DPR), VW=innerWidth, VH=innerHeight, c=document.createElement('canvas'); c.id='nwCae'; c.width=VW*s; c.height=VH*s; $('nw').append(c); const g=c.getContext('2d');
  const w=Math.min(380,VW*.3), h=Math.min(w*(l===2?.86:.46),VH*.4), x0=VW/2-w/2, y0=VH*.46-h/2, sep=l===1?-6:8, pz=[n-1,n,n+1].map(k=>L[k]&&nwLienzo(w,h,()=>nwPieza(l,w,h,{n:k+1,hecho:k===n||!!store.done[L[k].id],jefe:!!L[k].jefeNw}),s)), num=(k,x,y)=>{ g.font=`400 ${h*(l===2?.36:.5)}px Rakkas,serif`; g.textAlign='center'; g.fillStyle=l===1?'#ffe9c4':'#8f2b1c'; g.fillText(k+1,x+w/2,y+h*(l===2?.72:.67)); };
  const oroC=document.createElement('canvas'); oroC.width=w*s; oroC.height=h*s;
  const P=[]; let t0=0, golpe=false, fin=false; const acaba=()=>{ if(fin) return; fin=true; c.remove(); removeEventListener('keydown',acaba,true); sigue(); }; c.onpointerdown=acaba; setTimeout(()=>{ if(!fin) addEventListener('keydown',acaba,true); },350); setTimeout(acaba,1450);   // si la pestaña está escondida, igual sigue
  const cuadro=t=>{ if(fin) return; t0=t0||t; const u=(t-t0)/1000, CA=.42, k=Math.min(1,u/CA), post=u-CA;
    if(k===1&&!golpe){ golpe=true; sfx(l===2?'land':'boom'); for(let j=0;j<46;j++){ const e=j%2?1:-1; P.push({x:x0+w/2+e*w*(.2+Math.random()*.34),y:l===2?y0+16:y0+h-6,vx:e*(60+Math.random()*250),vy:-Math.random()*150,r:8+Math.random()*20}); } }
    g.setTransform(s,0,0,s,0,0); g.clearRect(0,0,VW,VH); g.globalAlpha=Math.min(1,u*8); const v=g.createRadialGradient(VW/2,VH/2,0,VW/2,VH/2,VW*.7); v.addColorStop(0,'rgba(43,34,73,.8)'); v.addColorStop(1,'rgba(18,12,34,.95)'); g.fillStyle=v; g.fillRect(0,0,VW,VH);
    if(post>0&&post<.24){ const a=(1-post/.24)*9; g.translate((Math.random()-.5)*a,(Math.random()-.5)*a+a*.6); }
    if(l===2){ for(const [col,an] of [['#4f3820',7],['#d9b77e',3.6]]){ g.strokeStyle=col; g.lineWidth=an; g.beginPath(); g.moveTo(-20,y0+8); g.quadraticCurveTo(VW/2,y0+18+(post>0?Math.exp(-post*7)*Math.sin(post*34)*14:0),VW+20,y0+8); g.stroke(); } }
    for(const d of [-1,1]) if(pz[d+1]){ const ok=store.done[L[n+d].id]; g.globalAlpha=ok?1:.3; const x=x0+d*(w+sep); g.drawImage(pz[d+1],x,y0,w,h); num(n+d,x,y0); } g.globalAlpha=1;
    if(k<1){ g.fillStyle='rgba(8,4,18,.55)'; g.fillRect(x0+6,y0+8,w-12,h-14); }
    g.save(); const y=y0-(1-k*k)*(y0+h+30), ap=post>0?Math.exp(-post*13)*Math.cos(post*44)*.11:0; if(l===2){ g.translate(x0+w/2,y+8); g.rotate((1-k)*.25+(post>0?Math.exp(-post*4.5)*Math.sin(post*17)*.12:0)); g.translate(-w/2,-8); } else { g.translate(x0+w/2,y+h); g.rotate((1-k)*-.2); g.scale(1+ap,1-ap); g.translate(-w/2,-h); }
    const q=(post-.08)/.62; if(q>0&&q<1.15){ const b=oroC.getContext('2d'), X=-w*.4+q*w*1.8, d=b.createLinearGradient(X-w*.22,0,X+w*.22,h*.3); b.setTransform(s,0,0,s,0,0); b.globalCompositeOperation='copy'; b.drawImage(pz[1],0,0,w,h); b.globalCompositeOperation='source-atop'; d.addColorStop(0,'rgba(255,214,120,0)'); d.addColorStop(.5,'rgba(255,240,180,.85)'); d.addColorStop(1,'rgba(255,214,120,0)'); b.fillStyle=d; b.fillRect(0,0,w,h); g.drawImage(oroC,0,0,w,h); } else g.drawImage(pz[1],0,0,w,h); num(n,0,0); g.restore();
    if(post>0){ const H2=g.createRadialGradient(VW/2,y0+h/2,h*.2,VW/2,y0+h/2,w); H2.addColorStop(0,`rgba(255,206,110,${.34*Math.exp(-post*2.4)})`); H2.addColorStop(1,'rgba(255,180,80,0)'); g.globalCompositeOperation='lighter'; g.fillStyle=H2; g.fillRect(0,0,VW,VH); g.globalCompositeOperation='source-over';
      for(const q of P){ const e=1-Math.exp(-post*4.2), a=Math.max(0,1-post*1.35)*.5; g.fillStyle=l===2?`rgba(238,222,176,${a*.7})`:l===1?`rgba(226,172,140,${a})`:`rgba(222,208,182,${a})`; g.beginPath(); g.ellipse(q.x+q.vx*e*.5,q.y+q.vy*e*.42-post*12,q.r*(1+e*1.5),q.r*(.7+e*.9),0,0,7); g.fill(); }
      for(let j=0;j<20;j++){ const a=j*2.399, r=(1-Math.exp(-post*3.4))*w*(.45+j%5*.11), b=Math.max(0,1-post*1.15)*(j%3?1:.7), R=(4+j%4*2.200)*b; g.save(); g.translate(VW/2+Math.cos(a)*r,y0+h/2+Math.sin(a)*r*.6+post*post*60); g.rotate(j+post*3); g.fillStyle=j%2?'#ffe9a8':'#e9b04a'; g.globalAlpha=b; g.beginPath(); for(let q=0;q<8;q++) g.lineTo(Math.cos(q*Math.PI/4)*(q%2?R*.28:R),Math.sin(q*Math.PI/4)*(q%2?R*.28:R)); g.fill(); g.restore(); } }
    requestAnimationFrame(cuadro); }; requestAnimationFrame(cuadro);
}
