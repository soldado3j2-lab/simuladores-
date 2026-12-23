// Cada nivel gana con su solución y no gana cuando falta un robot o el concepto.
const T=require('./cargar.js');let mal=0;const ok=(c,t)=>{console.log((c?'  bien  ':'  MAL   ')+t);if(!c)mal++};
// Robot de prueba: aprieta las teclas programadas para seguir una lista de pasos
function jugar(L,progs,bots,seg=60){const S=T.nuevo(L);T.iniciarTecla(S,progs);const e=[0,0].map(()=>({i:0,n:0,sube:0}));
 const tec=[['KeyD','KeyA','KeyW','KeyS','Space','KeyE'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','KeyP']];
 for(let f=0;f<seg*60;f++){S.teclas.clear();S.bots.forEach((b,i)=>{const P=bots[i]||[],q=e[i];if(q.i>=P.length)return;const[k,a,c]=P.slice(q.i,q.i+3),K=tec[i];q.n++;const sig=()=>{q.i+=3;q.n=0};
   const ir=()=>{const dx=a-b.x,dz=c-b.z;if(Math.abs(dx)>.07)S.teclas.add(dx>0?K[0]:K[1]);if(Math.abs(dz)>.07)S.teclas.add(dz<0?K[2]:K[3]);return Math.abs(dx)<=.07&&Math.abs(dz)<=.07};
   if(k==='ir'){if(ir())sig()}
   else if(k==='salta'){if(!q.sube){S.teclas.add(K[4]);if(b.suelo)q.v=1;else if(q.v)q.sube=1}if(ir()&&b.suelo&&q.sube){q.sube=q.v=0;sig()}}
   else if(k==='coge'){S.teclas.add(K[5]);if(q.n>3)sig()}
   else if(k==='abre'){if(S.open[a])sig()}
   else if(k==='pasa'){if(S.bots[1-i].x>a)sig()}
   else if(k==='espera'){if(q.n>a)sig()}});
  if(T.pasoTecla(S))return{r:'win',S,t:S.t}}return{r:'no',S}}
for(const L of T.NIVELES){console.log(L.id,L.n);
 if(L.modo==='auto'){L.v.forEach((v,i)=>{const r=T.simular(L,L.sol,i);ok(r.r==='win'&&r.S.got.size===r.S.tot,`gana la versión ${i+1} en ${r.S.turno} turnos (límite ${v.lim}), piezas ${r.S.got.size}/${r.S.tot} ${r.r}`)});
  const gana=p=>L.v.every((v,i)=>T.simular(L,p,i).r==='win');
  ok(!gana([L.sol[0],[]]),'no gana con Sisa quieta');ok(!gana([[],L.sol[1]]),'no gana con Kipu quieto')}
 else{const r=jugar(L,L.sol,L.bot);ok(r.r==='win'&&r.S.got.size===r.S.tot,`gana jugando con las teclas en ${(r.t||0).toFixed(1)} s, piezas ${r.S.got.size}/${r.S.tot} ${r.r==='win'?'':JSON.stringify(r.S.bots.map(b=>[b.x,b.y,b.z].map(q=>+q.toFixed(2))))}`);
  ok(jugar(L,[L.sol[0],[]],L.bot,30).r!=='win','no gana con Sisa sin programa');ok(jugar(L,[[],L.sol[1]],L.bot,30).r!=='win','no gana con Kipu sin programa')}}
const N=id=>T.NIVELES.find(l=>l.id===id),{G,V,av,en,es,HQ,K,sa}=T;
console.log('El concepto es necesario');
{let g=0;for(let n=1;n<=30;n++)for(let m=1;m<=30;m++)if(N('n2').v.every((v,i)=>T.simular(N('n2'),[[G(av(2),es(n),av(4))],[G(av(4),es(m),av(2))]],i).r==='win'))g++;ok(!g,'n2: 900 combinaciones de «esperar» sin mensajes no ganan')}
{let g=0;for(let a=1;a<9;a++)for(let b=1;b<9;b++)for(let c=1;c<9;c++)for(let d=1;d<9;d++)if(N('n3').v.every((v,i)=>T.simular(N('n3'),[[G(av(a)),V('listo',av(b),en('ya'))],[G(av(c),en('listo')),V('ya',av(d))]],i).r==='win'))g++;ok(!g,'n3: 4096 programas con pasos contados no ganan')}
{const flojo=T.TODO.map(p=>p.map(h=>h.b[0].t==='sa'?K(h.k,sa(3)):h));ok(jugar(N('c2'),flojo,N('c2').bot,30).r!=='win','c2: con la fuerza de fábrica (3) no se sube');
 ok(jugar(N('c4'),T.TODO,[['ir',1,2],N('c4').bot[1]],30).r!=='win','c4: sin subirse al compañero no se alcanza el muro')}
// Atajos: saltar por el costado de la reja con la mayor fuerza y velocidad
for(const[id,i,x0,z0,xm]of[['c3',0,3.2,0,4.6],['c3',1,2.2,2,3.6],['c4',0,2.2,3,3.6],['c4',0,2.2,4,3.6]]){const L=N(id),mv10=T.TODO.map(p=>p.map(h=>h.b[0].t==='mv'?K(h.k,{...h.b[0],n:8}):h)),k=i?['ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyD','KeyW','KeyS','Space'];let g=0,n=0;
 for(const lado of[1,2])for(let a=0;a<=40;a+=4)for(let c=8;c<=52;c+=4)for(let s=0;s<=12;s+=4){const S=T.nuevo(L);T.iniciarTecla(S,mv10);const b=S.bots[i];b.x=x0;b.z=z0;n++;for(let f=0;f<80;f++){S.teclas.clear();if(f>=s)S.teclas.add(k[3]);if(f<a)S.teclas.add(k[lado]);else if(f>=c)S.teclas.add(k[3-lado]);if(f>=a*.5)S.teclas.add(k[0]);T.pasoTecla(S);if(b.x>xm&&b.suelo){g++;break}}}
 ok(!g,`${id}: ${n} saltos no rodean la reja de ${i?'Sisa':'Kipu'}`)}
// Límite: el salto más fuerte, solo, contra el muro de «Hombros»
{const L=N('c4'),S=T.nuevo(L);T.iniciarTecla(S,T.TODO);let y=0;S.teclas.add('Space');for(let f=0;f<60;f++){T.pasoTecla(S);y=Math.max(y,S.bots[0].y)}ok(y<2.45&&y>1.6,`salto máximo ${y.toFixed(2)}, muro 2.50`)}
console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0);
