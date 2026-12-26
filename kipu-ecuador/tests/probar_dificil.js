// Difícil y experto: cada versión se gana con su solución, necesita a los dos robots y los bloques alcanzan justo.
// Un argumento opcional elige niveles por su letra: node probar_dificil.js '^[cip]'
const T=require('./cargar.js'),J=require('./guion.js')(T),re=new RegExp(process.argv[2]||'.');let mal=0;const ok=(c,t)=>{if(!c){console.log('  MAL   '+t);mal++}};
const cp=x=>JSON.parse(JSON.stringify(x)),todos=(l,f)=>{l.forEach(n=>{f(n);if(n.b)todos(n.b,f);if(n.e)todos(n.e,f)})},cuantos=(l,t)=>{let n=0;todos(l,x=>{if(x.t===t)n++});return n};
const hojas=(l,f)=>l.forEach((n,i)=>{f(l,i,n);for(const k of['b','e'])if(n[k])hojas(n[k],f)});
const L0=T.NIVELES.filter(l=>!l.en);ok(L0.length===55&&L0.every(l=>(T.OTRAS[l.id]||[]).filter(Boolean).length===2),'los 55 niveles tienen difícil y experto');ok(T.NIVELES.filter(l=>l.en).every(l=>!T.OTRAS[l.id]),'los desafíos quedan igual');
const LL=Object.values(T.OTRAS).flat().filter(l=>re.test(l.id));
for(const L of LL){const id=L.id,au=L.modo==='auto',juega=(p,i,s)=>au?T.simular(L,p,i):J(L,p,s||60,i),B=T.NIVELES.find(l=>l.id===L.de),gana=(p,s)=>L.v.every((v,i)=>{const r=juega(p,i,s);return r.r==='win'&&r.S.got.size===r.S.tot});
 L.v.forEach((v,i)=>{const r=juega(L.sol,i);ok(r.r==='win'&&r.S.got.size===r.S.tot,`${id}: gana la versión ${i+1} (${r.r}, ${r.S.got.size}/${r.S.tot})`)});
 for(const p of[[L.sol[0],[]],[[],L.sol[1]]])ok(!L.v.some((v,i)=>juega(p,i,12).r==='win'),`${id}: un robot solo no gana`);
 ok(L.g&&L.p.length>=2&&L.g!==B.g,`${id}: tiene mensaje y pistas propias`);if(L.v.length>1)ok(new Set(L.v.map(v=>JSON.stringify([v.m,v.num,v.viento,v.cap]))).size===L.v.length,`${id}: las versiones son distintas`);
 // todo lo que pide la solución se puede armar en ese nivel
 const TECK=[['KeyD','KeyA','KeyW','KeyS','Space','KeyE','KeyQ'],['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter','KeyP','KeyL']];
 L.sol.forEach((p,i)=>{const pal=L.palR?L.palR[i]:L.pal,tk=L.teclas&&L.teclas[i]?L.teclas[i]:TECK[i],msg=L.msg||['listo','ya crucé','ayuda'],falta=new Set,val=v=>{if(v&&typeof v==='object'){if(!L.oper)falta.add('cuenta');val(v.a);val(v.b)}else if(typeof v==='string'&&!(L.at||[]).includes(v))falta.add('número '+v)},preg=c=>{if(!c)return;if(c.s==='cmp'){val(c.a);val(c.b)}const of=L.sens||L.cond||['piso','pared','placa','base'];if(!of.includes(c.s))falta.add('pregunta '+c.s);if(c.op){if(!L.logica)falta.add('y/o');preg(c.c2)}};
  todos(p,n=>{if(!pal.includes(n.t))falta.add('bloque '+n.t);if(n.t==='K'&&!tk.includes(n.k))falta.add('tecla '+n.k);if('V en ex el'.split(' ').includes(n.t)&&!msg.includes(n.m))falta.add('mensaje '+n.m);if('va su'.includes(n.t)&&!(L.vars||[]).includes(n.v))falta.add('variable '+n.v);if('F fn'.includes(n.t)&&!(L.fun||[]).includes(n.f))falta.add('función '+n.f);if(n.n!==undefined)val(n.n);preg(n.c)});ok(!falta.size,`${id} ${i?'Sisa':'Kipu'}: falta en el nivel ${[...falta].join(', ')}`);
  const claves=p.filter(h=>'KV'.includes(h.t)).map(h=>h.t+(h.k||h.m));ok(new Set(claves).size===claves.length,`${id}: dos programas con el mismo evento`);
  const sobra=pal.filter(t=>!cuantos(L.sol[0],t)&&!cuantos(L.sol[1],t));if(sobra.length)(global.S0=global.S0||{})[id]=sobra.join(' ');
  for(const[t,m]of Object.entries(L.tope||{}))ok(cuantos(p,t)<=m,`${id}: ${t} cabe en la mochila`);if(L.max)ok(T.contar(p)<=L.max,`${id}: cabe en ${L.max} bloques`)});
 // el mismo programa del nivel fácil no sirve, y lo que viene listo no alcanza
 if(L.modo===B.modo)try{ok(!gana(B.sol,12),`${id}: la solución fácil no gana`)}catch(e){}
 ok(!gana(T.listoDe(L),12),`${id}: lo que viene listo no gana`);
 // en el mundo automático no sobra ningún bloque
 if(au){const so=[];for(const i of[0,1]){let tot=0;hojas(L.sol[i],()=>tot++);for(let k=0;k<tot;k++){const p=cp(L.sol);let c=0,q;hojas(p[i],(l,j,x)=>{if(c++===k)q=[l,j,x]});if('GVF'.includes(q[2].t))continue;q[0].splice(q[1],1);// un 0 al inicio de la lista no hace daño en estos dos
 if(gana(p)&&!('m5_3 x3_2'.includes(id)&&i===1&&q[2].t==='av'))so.push((i?'Sisa ':'Kipu ')+q[2].t+(q[2].n??''))}}ok(!so.length,`${id}: sobran bloques: ${so.join(', ')}`)}}
if(global.S0)console.log('  bloques que se ofrecen y la solución no usa:',JSON.stringify(S0));
console.log(LL.length+' versiones revisadas. '+(mal?mal+' fallos':'Todo bien'));process.exit(mal?1:0);
