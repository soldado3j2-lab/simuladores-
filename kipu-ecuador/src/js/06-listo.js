"use strict";
// Lo que ya saben viene listo. Regla: cada cosa nueva se programa de cero unas 2 o 3 veces y después aparece puesta.
// Cada fila sale de la solución del nivel: s son los programas de Kipu y Sisa; se dejan solo las partes ya practicadas.
// Los niveles que no están aquí empiezan vacíos porque todo lo que piden es nuevo o recién se practica por segunda vez.
/*SOL*/const LISTO=(()=>{const con=(h,...b)=>({...h,b}),mvs=p=>p.filter(h=>h.b[0].t==='mv'),de=(...t)=>s=>s.map(p=>p.filter(h=>h.t==='K'&&t.includes(h.b[0].t))),
 // cuáles programas completos vienen listos, por su lugar en la solución
 enteros=(a,b)=>s=>[a.map(i=>s[0][i]),b.map(i=>s[1][i])],
 // los primeros n bloques de un programa
 inicio=(h,n)=>con(h,...h.b.slice(0,n)),
 // un «repetir» con parte de lo que lleva adentro
 rep=(r,...b)=>({...r,b}),sola=n=>{const{op,c2,...c}=n.c;return{...n,c}};
return{
 c2:s=>s.map(p=>mvs(p).slice(0,2)),c3:de('mv'),c4:de('mv','re'),c5:de('mv','sa','re'),
 i1:s=>[[],mvs(s[1])],i2:de('mv','re'),i3:de('mv'),i4:de('mv','re'),i5:de('mv','sa','re'),e1:s=>[mvs(s[0]),[]],
 p1:de('mv','re'),p3:de('mv','re'),p4:enteros([1],[]),p5:s=>s.map(p=>p.filter(h=>h.t==='K')),
 k5:([[k],[v]])=>[[con(k,k.b[0],rep(k.b[1]),k.b[2])],[con(v,rep(v.b[0]),v.b[1])]],
 r1:s=>s.map(([h])=>[con(h,rep(h.b[0],h.b[0].b[0]))]),
 t1:s=>s.map(([h])=>[con(h,rep(h.b[0],h.b[0].b[0]))]),
 t2:([[k],[v]])=>[[con(k,k.b[0],rep(k.b[1],sola(k.b[1].b[0])))],[con(v,rep(v.b[0],sola(v.b[0].b[0])))]],
 t4:s=>s.map(([h])=>[con(h,rep(h.b[0],sola(h.b[0].b[0])),...h.b.slice(1))]),
 t5:([[k],[v]])=>[[con(k,k.b[0],k.b[1],k.b[2],k.b[4])],[con(v,v.b[0],v.b[4])]],
 z1:s=>s.map(([h])=>[con(h,rep(h.b[0],h.b[0].b[0]),...h.b.slice(1))]),
 n4:enteros([1],[]),h4:enteros([],[1]),h5:enteros([1],[]),
 a1:enteros([1],[]),a2:enteros([1],[]),a4:s=>[[],[inicio(s[1][0],3)]],a5:enteros([1],[1]),w1:s=>[[inicio(s[0][0],1)],[s[1][0]]],
 g3:enteros([1],[]),g5:enteros([],[2]),
 m1:enteros([1],[]),m2:enteros([],[1]),m3:enteros([1],[]),m4:enteros([0],[]),m5:enteros([],[1]),
 x2:enteros([2],[1]),x3:enteros([1],[1]),x4:enteros([1],[]),x5:s=>[[inicio(s[0][0],2),s[0][1]],[s[1][1],s[1][2]]]}})();
// En difícil y experto (l.de) solo vienen puestas las teclas sencillas; lo demás se programa
const deSol=l=>l.de?(l.modo==='tecla'&&!l.cero?l.sol.map(p=>copiaP(p.filter(sencillo))):[[],[]]):LISTO[l.id]?copiaP(LISTO[l.id](l.sol)):[[],[]];
// Lo único que el juego necesita saber de la solución: qué viene listo, si eso ya es todo el programa, cuántos «mover» lleva y cuántos bloques son lo ideal
const resume=l=>{const listo=deSol(l);return{listo,todo:listo.map((r,i)=>JSON.stringify(r)===JSON.stringify(l.sol[i])),mv:l.sol.map(mueven),ideal:l.sol.map(contar)}};/*FIN-SOL*/
// En el archivo de los estudiantes no hay soluciones: build.py deja ese resumen ya calculado en l.res
const resDe=l=>l.res||resume(l),listoDe=l=>copiaP(resDe(l).listo),mueven=p=>p.filter(h=>sencillo(h)&&h.b[0].t==='mv').length;
const copiaP=p=>JSON.parse(JSON.stringify(p));
// Las teclas sencillas (mover, saltar, recoger) vienen como cada uno las programó: su tecla y su número
const sencillo=h=>h.t==='K'&&h.b.length===1&&['mv','sa','re'].includes(h.b[0].t);
// ganados: los programas de los niveles que ya ganaron, del más nuevo al más viejo. teclas: las que cada robot puede usar aquí
function traer(l,ganados,teclas){return listoDe(l).map((p,i)=>{const us=[],fijas=p.filter(h=>h.t==='K'&&!sencillo(h)).map(h=>h.k);
 return p.map(h=>{let r=h;if(sencillo(h)){const b=h.b[0];let m;for(const g of ganados){m=g[i].find(q=>sencillo(q)&&q.b[0].t===b.t&&q.b[0].d===b.d);if(m)break}
   if(m){const k=[m.k,h.k,...teclas[i]].find(k=>teclas[i].includes(k)&&!us.includes(k)&&!fijas.includes(k))||h.k;r={t:'K',k,b:[{...m.b[0]}]}}us.push(r.k)}
  return{...r,y:1}})})}
