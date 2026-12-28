"use strict";
/* =========================================================
   ÑAWPA · LA IGLESIA QUE SE CONSTRUYE (nivel 4)
   NAW.obra = altura (y) hasta donde ya está construida la fachada. Sube con el jugador: construirla ES subir.
   sillar  = piedra que los diablillos traen volando y dejan en su sitio: camino nuevo
   subida  = piso de la obra que crece por hiladas y te lleva arriba
   humo    = lo que sube detrás en la torre
   La fachada (dibujo PROVISIONAL, nwFachada) no choca con nada: es fondo. Se reemplaza con el paquete C del arte.
   ========================================================= */
const nwAlt=p=>(nwPiso(0)-p.y-p.h)/T;                // altura del jugador, con decimales (1 = parado en la calle)
const nwSiguePunto=i=>!!NAW.sigue&&NAW.sigue.id===level.id&&NAW.sigue.i>=i;
Object.assign(DEFS,{
  nw_aqui:{cat:'ac',parts:['poner piedra aquí']},
  nw_mover:{cat:'mo',parts:['moverme x +',{k:'x',type:'num',def:1},'y +',{k:'y',type:'num',def:1}]},
});
ORDER.splice(ORDER.indexOf('nw_piedra'),0,'nw_aqui'); ORDER.splice(ORDER.indexOf('n_volar')+1,0,'nw_mover');

NWT.iglesia={ w:0,h:0, crea(o){ const s=NAW.sigue&&NAW.sigue.id===level.id?level.puntos[NAW.sigue.i]:null; NAW.obra=NAW.obra0=s?s[1]+4:3; },
  tick(o,p){ const meta=won?99:nwAlt(p)+5; if(meta>NAW.obra) NAW.obra+=Math.min(won?.16:.09,meta-NAW.obra); } };

/* piedra que llega volando. desde = altura del jugador que la llama · en = cuadros que espera */
const NW_VUELO=46;
NWT.sillar={ crea(o){ o.n=o.n||2; o.x=o.cx*T; o.y=nwPiso(o.cy)-T; o.w=o.n*T; o.h=26; o.k=nwSiguePunto(o.sec)?1e5:-1; if(o.k>0) o.pl=nwPlat(o,o.x,o.y,o.w); },
  tick(o,p){ if(o.k<0){ if(nwAlt(p)>=o.desde) o.k=0; return; } o.k++; if(o.pl||o.k<o.en+NW_VUELO) return;
    o.pl=nwPlat(o,o.x,o.y,o.w); sfx('land'); burst(o.x+8,o.y+o.h,'#d8cbb4',5,2.4); burst(o.x+o.w-8,o.y+o.h,'#d8cbb4',5,2.4); shakeAmt=Math.max(shakeAmt,2); } };

/* el piso de la obra: pone una hilada, descansa, pone otra. trae = [altura, x] piedras que caen */
NWT.subida={ crea(o){ o.x=o.cx*T; o.w=o.n*T; o.h=30; o.yb=nwPiso(o.cy)-T-4; o.yt=nwPiso(o.hasta)-T-4; o.y=nwSiguePunto(o.sec)?o.yt:o.yb; o.pl=nwPlat(o,o.x,o.y,o.w); o.k=0; o.cae=[]; o.i=0; o.va=false; },
  tick(o,p){ if(!o.va){ if(o.y>o.yt&&nwEncima(o.pl)&&nwAlt(p)>=o.cy&&++o.k>40){ o.va=true; o.k=0; sfx('start'); } }
    else { const t=o.k++%58; if(t===0) sfx('hit'); if(t<40){ o.y=Math.max(o.yt,o.y-1); nwLleva(o.pl,o.x,o.y); } if(t===40){ shakeAmt=Math.max(shakeAmt,2.5); for(let i=0;i<5;i++) burst(o.x+(i+.5)*o.w/5,o.y+34,'#cbbda5',3,2); }
      const a=(o.yb-o.y)/T; while(o.trae&&o.i<o.trae.length&&a>=o.trae[o.i][0]) o.cae.push({x:nwX(o.trae[o.i++][1]),k:62}); if(o.y<=o.yt){ o.va=false; o.k=-1e9; } }
    for(const c of o.cae) if(--c.k===0){ nwTira(o,c.x,o.y-11*T,0,2,{g:.22,k:'piedra',r:15}); sfx('drop'); } o.cae=o.cae.filter(c=>c.k>0);
    for(const f of NAW.fuegos) if(f.k==='piedra'&&!f.mio&&f.y+f.r>o.y&&f.x>o.x&&f.x<o.x+o.w&&f.vy>0) f.fin=true; },
  vuelve(o,p){ if(p.punto>=o.sec) return; o.va=false; o.k=0; o.i=0; o.cae=[]; nwLleva(o.pl,o.x,o.yb); o.y=o.yb; } };

/* humo que sube: si te alcanza, vuelves al último punto */
NWT.humo={ w:0,h:0, crea(o){ o.a=null; }, tick(o,p){ const a=nwAlt(p); if(o.a==null){ if(a>=o.desde&&p.onGround) o.a=o.cy; else return; } if(won) return; o.a+=a-o.a>9?.05:o.v||.02; if(a<o.a) nwVuelve(p); }, vuelve(o){ o.a=null; } };

/* la cuadrilla: «poner piedra aquí» usa el lugar donde está; así sirve «repetir» */
function* nwPonLosa(o,x,y){ if(solidAt(x,GH-2-y)||solidAt(x+1,GH-2-y)){ o.bubble='Ahí ya hay pared'; o.bubbleT=90; return; }
  const ya=nwDe('losa').find(l=>l.cx===x&&l.cy===y); if(ya) ya.k=0; else { const mias=nwDe('losa'); if(mias.length>=o.max) mias[0].k=1e6; nwCosa('losa',x,y,{dura:o.dura}); burst(nwX(x)+20,nwPiso(y)-T,'#d8cbb4',8,2.5); } sfx('hit'); for(let i=0;i<14;i++) yield; }
NWT.albanil.nw_aqui=function*(o){ yield* nwPonLosa(o,nwColX(nwCx(o)),nwAltY(o.y+o.h-4)); };
NWT.albanil.nw_mover=function*(o,b){ yield* nwIr(o,Math.max(0,Math.min(GW-1,nwColX(nwCx(o))+num(evalArg(o,b,'x'),-30,30))),Math.max(0,Math.min(GH-2,nwAltY(o.y+o.h-4)+num(evalArg(o,b,'y'),-30,30))),5); };

/* ---------- la fachada: un solo dibujo grande que se corta en sillares ---------- */
const NW_FA={x0:-12,x1:36,alto:58,s:1};               // casillas que ocupa; el centro es x 12
let nwFaCv=null;
function nwFachada(){
  if(nwFaCv) return nwFaCv; const F=NW_FA, cv=document.createElement('canvas'), w=(F.x1-F.x0)*T, h=F.alto*T; cv.width=w*F.s; cv.height=h*F.s; const g=cv.getContext('2d'); g.scale(F.s,F.s);
  const X=x=>(x-F.x0)*T, Y=y=>h-y*T, rn=nwRnd, CAL='#efe5d2', PI='#b3a792', PI2='#a19580', LIN='#5b4636';
  const caja=(x0,x1,y0,y1,c)=>{ g.fillStyle=c; g.fillRect(X(x0),Y(y1),(x1-x0)*T,(y1-y0)*T); };
  const borde=(x0,x1,y0,y1,l=3)=>{ g.strokeStyle=LIN; g.lineWidth=l; g.strokeRect(X(x0),Y(y1),(x1-x0)*T,(y1-y0)*T); };
  const cal=(x0,x1,y0,y1)=>{ caja(x0,x1,y0,y1,CAL); for(let k=0;k<(x1-x0)*(y1-y0)*.5;k++){ g.fillStyle=`rgba(${k%2?'150,120,90':'255,252,244'},${.05+rn(k,x0,1)*.08})`; g.beginPath(); g.ellipse(X(x0+rn(k,3,2)*(x1-x0)),Y(y0+rn(k,7,3)*(y1-y0)),14+rn(k,5,4)*60,6+rn(k,2,5)*22,0,0,7); g.fill(); } borde(x0,x1,y0,y1); };
  const piedra=(x0,x1,y0,y1)=>{ for(let y=y0,r=0;y<y1;y+=.5,r++) for(let x=x0-(r%2)*.75,c=0;x<x1;x+=1.5,c++){ const a=Math.max(x,x0), b=Math.min(x+1.5,x1), d=Math.min(.5,y1-y); if(b-a<.05) continue; g.fillStyle=['#b3a792','#a99d88','#bdb19c','#a19580'][Math.floor(rn(c+x0*3,r+y0*5,2)*4)]; g.fillRect(X(a)+.7,Y(y+d)+.7,(b-a)*T-1.4,d*T-1.4); g.fillStyle='rgba(255,250,235,.22)'; g.fillRect(X(a)+3,Y(y+d)+2,(b-a)*T-7,1.6); } borde(x0,x1,y0,y1); };
  const cornisa=(x0,x1,y)=>{ caja(x0-.3,x1+.3,y,y+.35,PI); caja(x0-.55,x1+.55,y+.35,y+.75,'#c9bda8'); borde(x0-.3,x1+.3,y,y+.35,2); borde(x0-.55,x1+.55,y+.35,y+.75,2.5); for(let x=x0;x<x1;x+=.5) caja(x+.12,x+.36,y+.05,y+.3,PI2); };
  const colum=(x,y0,y1)=>{ const q=g.createLinearGradient(X(x-.45),0,X(x+.45),0); q.addColorStop(0,'#8f836f'); q.addColorStop(.35,'#d3c8b4'); q.addColorStop(1,'#8f836f'); g.fillStyle=q; g.fillRect(X(x-.42),Y(y1),.84*T,(y1-y0)*T); borde(x-.42,x+.42,y0,y1,2.5); for(const y of [y0,y1-.6]){ caja(x-.62,x+.62,y,y+.6,'#c4b8a3'); borde(x-.62,x+.62,y,y+.6,2.5); } for(let y=y0+1.4;y<y1-1;y+=1.2){ g.strokeStyle='rgba(70,50,40,.25)'; g.lineWidth=1.5; g.beginPath(); g.moveTo(X(x-.4),Y(y)); g.lineTo(X(x+.4),Y(y)); g.stroke(); } };
  const arco=(x,y,an,al,c)=>{ g.beginPath(); g.moveTo(X(x-an/2),Y(y)); g.lineTo(X(x-an/2),Y(y+al-an/2)); g.arc(X(x),Y(y+al-an/2),an/2*T,Math.PI,0); g.lineTo(X(x+an/2),Y(y)); g.closePath(); if(c){ g.fillStyle=c; g.fill(); } };
  const vent=(x,y,an,al,c)=>{ arco(x,y-.25,an+.6,al+.55,'#c4b8a3'); g.strokeStyle=LIN; g.lineWidth=2.5; g.stroke(); arco(x,y,an,al,c||'#2c2438'); g.stroke(); };
  /* alas del convento */
  for(const [a,b] of [[F.x0,3],[21,F.x1]]){ cal(a,b,0,12); for(let x=a+2;x<b-1;x+=2.6){ vent(x,.2,1.7,4.6,'#4a3a44'); vent(x,7,1,2.2); } cornisa(a,b,5.9); for(let x=a;x<b;x+=.5){ g.fillStyle=(x*2)%2?'#c4593a':'#b64f34'; g.beginPath(); g.moveTo(X(x),Y(14)); g.lineTo(X(x+.5),Y(14)); g.lineTo(X(x+.5),Y(12.2)); g.arc(X(x+.25),Y(12.2),.25*T,0,Math.PI); g.closePath(); g.fill(); g.strokeStyle='#6e2c1c'; g.lineWidth=1.5; g.stroke(); } }
  /* cuerpo */
  cal(3,21,0,31); for(const x of [4.5,19.5]){ vent(x,3,1.3,3.4); vent(x,16,1.3,3.6); vent(x,23,1.3,3); }
  piedra(6.5,17.5,0,29); vent(12,0,4.4,9,'#5a3420'); g.strokeStyle='#3b2318'; g.lineWidth=3; for(let x=10.4;x<=13.7;x+=.8){ g.beginPath(); g.moveTo(X(x),Y(0)); g.lineTo(X(x),Y(7.4)); g.stroke(); } for(let y=1;y<7;y+=1) for(let x=10.8;x<13.7;x+=.8){ g.fillStyle='#e5a93b'; g.beginPath(); g.arc(X(x),Y(y),3,0,7); g.fill(); }
  for(const x of [7.4,9,15,16.6]){ colum(x,.6,11.4); colum(x,14,27.4); } cornisa(6.2,17.8,11.8); cornisa(3,21,28.6); vent(12,16,3.6,7.6,'#33283f'); g.strokeStyle='#8a7354'; g.lineWidth=4; for(const d of [-.9,0,.9]){ g.beginPath(); g.moveTo(X(12+d),Y(16)); g.lineTo(X(12+d),Y(22.6)); g.stroke(); } for(const y of [18,20]){ g.beginPath(); g.moveTo(X(10.2),Y(y)); g.lineTo(X(13.8),Y(y)); g.stroke(); }
  for(const x of [8.2,15.8]) for(const y of [3,16.5]){ vent(x,y,.7,2.2,'#7a6c5c'); }
  /* frontón con volutas */
  g.beginPath(); g.moveTo(X(6.2),Y(29.3)); g.bezierCurveTo(X(6.4),Y(33),X(8.6),Y(32.5),X(8.8),Y(35.5)); g.lineTo(X(8.8),Y(37)); g.quadraticCurveTo(X(12),Y(43),X(15.2),Y(37)); g.lineTo(X(15.2),Y(35.5)); g.bezierCurveTo(X(15.4),Y(32.5),X(17.6),Y(33),X(17.8),Y(29.3)); g.closePath(); g.save(); g.clip(); piedra(6,18,29,41); g.restore(); g.strokeStyle='#c9bda8'; g.lineWidth=13; g.stroke(); g.strokeStyle=LIN; g.lineWidth=3; g.stroke();
  g.fillStyle='#c4b8a3'; g.beginPath(); g.arc(X(12),Y(34),1.7*T,0,7); g.fill(); g.stroke(); g.fillStyle='#33283f'; g.beginPath(); g.arc(X(12),Y(34),1.25*T,0,7); g.fill(); g.stroke(); g.strokeStyle='#8a7354'; for(let k=0;k<4;k++){ g.beginPath(); g.moveTo(X(12)+Math.cos(k*.785)*50,Y(34)+Math.sin(k*.785)*50); g.lineTo(X(12)-Math.cos(k*.785)*50,Y(34)-Math.sin(k*.785)*50); g.stroke(); }
  /* torres: el campanario queda abierto y se ve el cielo */
  for(const c of [4.8,19.2]){ cal(c-3.1,c+3.1,29.4,36); vent(c,31,1.4,3.4); cornisa(c-3.1,c+3.1,36);
    cal(c-2.8,c+2.8,36.8,44); cornisa(c-2.8,c+2.8,44); cal(c-2.4,c+2.4,44.8,49.6); cornisa(c-2.4,c+2.4,49.6);
    for(const [y,al] of [[37.6,5.2],[45.3,3.6]]) for(const d of [-1.25,1.25]){ vent(c+d,y,1.5,al,'#000'); g.save(); arco(c+d,y,1.5,al); g.clip(); g.clearRect(X(c-4),Y(y+al),8*T,al*T); g.restore(); arco(c+d,y,1.5,al); g.strokeStyle=LIN; g.lineWidth=2.5; g.stroke(); if(y<40){ g.fillStyle='#d99a35'; g.beginPath(); g.moveTo(X(c+d)-6,Y(41.3)); g.quadraticCurveTo(X(c+d)-9,Y(40),X(c+d)-19,Y(39.4)); g.lineTo(X(c+d)+19,Y(39.4)); g.quadraticCurveTo(X(c+d)+9,Y(40),X(c+d)+6,Y(41.3)); g.closePath(); g.fill(); g.stroke(); } }
    g.beginPath(); g.moveTo(X(c-2.5),Y(50.4)); g.quadraticCurveTo(X(c-1.9),Y(53.6),X(c),Y(56)); g.quadraticCurveTo(X(c+1.9),Y(53.6),X(c+2.5),Y(50.4)); g.closePath(); g.fillStyle='#e8dcc6'; g.fill(); g.strokeStyle=LIN; g.lineWidth=3; g.stroke(); g.strokeStyle='#b3a792'; g.lineWidth=3; for(const d of [-1.3,0,1.3]){ g.beginPath(); g.moveTo(X(c+d),Y(50.5)); g.quadraticCurveTo(X(c+d*.8),Y(53.4),X(c),Y(56)); g.stroke(); }
    g.strokeStyle='#d99a35'; g.lineWidth=6; g.beginPath(); g.moveTo(X(c),Y(55.8)); g.lineTo(X(c),Y(57.7)); g.moveTo(X(c-.45),Y(57)); g.lineTo(X(c+.45),Y(57)); g.stroke(); }
  /* la última piedra: el hueco que nunca se llena */
  g.clearRect(X(11.25),Y(38.4),1.5*T,1*T); g.strokeStyle='#e5a93b'; g.lineWidth=4; g.setLineDash([9,6]); g.strokeRect(X(11.25),Y(38.4),1.5*T,T); g.setLineDash([]);
  return nwFaCv=cv;
}
/* ventanas que se prenden cuando su parte ya está construida: x, y, radio */
const NW_VENTANAS=[[4.5,4.6,70],[19.5,4.6,70],[4.5,17.8,75],[19.5,17.8,75],[4.5,24.4,70],[19.5,24.4,70],[12,19.6,190],[12,34,130],[4.8,32.5,70],[19.2,32.5,70],[3.5,40,90],[6,40,90],[18,40,90],[20.5,40,90]];
