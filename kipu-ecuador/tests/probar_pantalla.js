// Juega de verdad en el navegador: arma programas con clics, usa teclas y toma capturas en la carpeta que se le pase.
// Un segundo argumento elige solo un grupo: teclado, carchi, lago, vistas, auto, mapa o cel.
const{chromium}=require('playwright'),path=require('path'),out=process.argv[2]||'.';let mal=0;const ok=(c,t)=>{console.log((c?'  bien  ':'  MAL   ')+t);if(!c)mal++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),url='file://'+path.join(__dirname,'../dist/kipu-ecuador.html');
// aquí no hay tarjeta gráfica: se juega con poca resolución y se sube solo para las capturas
const baja=p=>p.evaluate(()=>{CAL=.2;shadowSize(128);medir()});
const nueva=async(vp)=>{const c=await b.newContext({viewport:vp,offline:true}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(false,'error: '+e.message));p.on('console',m=>m.type()==='error'&&ok(false,'consola: '+m.text()));await p.goto(url);await p.waitForTimeout(500);await baja(p);return p};
const cuadroN=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const foto=async(p,n)=>{await p.evaluate(()=>{CAL=1;shadowSize(1024);medir()});await cuadroN(p);await p.screenshot({path:path.join(out,n+'.png')});await baja(p)};
const teclado=async()=>{const p=await nueva({width:1366,height:768});await foto(p,'casa');await p.click('[data-p="carchi"]');await p.waitForTimeout(900);await foto(p,'mapa-carchi');await p.click('[data-l="0"]');
 // cuatro «al presionar» para cada robot, con clics
 for(const r of[0,1]){await p.click('#t'+r);const D=['der','izq','fon','fre'];for(let i=0;i<4;i++){await p.click('#pal [data-t="K"]');await p.click('#pal [data-t="mv"]');await p.locator('#ws select[data-f="d"]').last().selectOption(D[i])}}
 ok(await p.evaluate(()=>JSON.stringify(PR)===JSON.stringify(L.sol)),'c1: con clics se arma la solución');await foto(p,'c1');await p.click('#run');
 const ir=async(i,eje,t)=>{const K=i?['ArrowRight','ArrowLeft','ArrowDown','ArrowUp']:['d','a','s','w'],v=await p.evaluate(([i,e])=>juego?juego.S.bots[i][e]:null,[i,eje]);if(v===null)return;const k=eje==='x'?(t>v?K[0]:K[1]):(t>v?K[2]:K[3]);await p.keyboard.down(k);await p.waitForFunction(([i,e,t,s])=>!juego||(s?juego.S.bots[i][e]>=t-.1:juego.S.bots[i][e]<=t+.1),[i,eje,t,t>v],{timeout:20000});await p.keyboard.up(k)};
 for(const[e,t]of[['x',2],['z',0],['x',4],['z',1],['x',6]])await ir(0,e,t);await foto(p,'c1-jugando');for(const[e,t]of[['x',2],['z',3],['x',5],['z',4],['x',7]])await ir(1,e,t);
 await p.waitForSelector('#win:not([hidden])',{timeout:15000});ok((await p.textContent('#wt')).includes('perfecto'),'c1: se gana con las teclas reales');await foto(p,'c1-gana');
 await p.close()};
const vistas=async()=>{const p=await nueva({width:1366,height:768});for(const n of['c2','c3','c4','c5','s1','i1','i2','i3','i4','i5','e1']){await p.evaluate(n=>{const l=NIVELES.find(l=>l.id===n);DBS.prog[n]=copia(l.sol);abrir(l)},n);await p.waitForTimeout(250);await foto(p,n)}
 // lo que se trae de otros niveles
 ok(await p.evaluate(()=>{delete DBS.prog.i3;abrir(NIVELES.find(l=>l.id==='i3'));return PR.every(q=>q.length===4&&q.every(h=>h.b[0].t==='mv'))}),'i3: trae las teclas de mover y deja fuera saltar y recoger');
 await p.close()};
const carchi=async()=>{const p=await nueva({width:1366,height:768});await p.click('[data-p="carchi"]');await p.click('[data-a="carchi"]');await p.screenshot({path:path.join(out,'apr-carchi0.png')});
 const prueba=async(e,f)=>{await p.click(`[data-e="${e}"]`);await p.fill('#apf',String(f));await p.click('#apb');return p.textContent('#apr1')};
 ok((await prueba(0,3)).includes('No alcanza')&&(await prueba(0,6)).includes('sobra')&&(await prueba(0,4)).includes('Esa es')&&(await prueba(1,7)).includes('Esa es')&&(await prueba(2,8)).includes('pareja'),'Aprende Carchi: el simulador responde bien');
 await prueba(1,7);await p.waitForTimeout(900);await p.locator('#aps').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,'apr-carchi1.png')});
 for(const[q,o]of[[0,1],[1,1],[2,0]])await p.click(`[data-q="${q}"][data-o="${o}"]`);ok(await p.locator('#apq .bien').count()===3,'Aprende Carchi: las tres preguntas responden');await p.keyboard.press('Escape');
 // el desafío se abre desde Sucumbíos, se arma con clics y se juega con teclas
 await p.evaluate(()=>elegirProv('sucumbios'));await p.waitForTimeout(900);await p.screenshot({path:path.join(out,'ficha-sucumbios.png')});await p.click('#wl [data-l]');ok(await p.evaluate(()=>L.id==='s1'),'s1: se abre desde Sucumbíos');
 for(const i of[0,1]){await p.click('#t'+i);for(const t of['K','mv','re','K','sa','mv'])await p.click(`#pal [data-t="${t}"]`);const n=p.locator('#ws input');await n.nth(1).fill('8');await n.nth(1).press('Tab');await p.locator('#ws select[data-f="d"]').last().selectOption(i?'fre':'fon')}
 ok(await p.evaluate(()=>JSON.stringify(PR)===JSON.stringify(L.sol)),'s1: la solución se arma con clics');await p.click('#run');
 const ve=async(k,i,e,v)=>{await p.keyboard.down(k);await p.waitForFunction(([i,e,v])=>!juego||(e==='x'?juego.S.bots[i].x>=v:Math.abs(juego.S.bots[i].z-v)<.12),[i,e,v],{timeout:20000});await p.keyboard.up(k);await p.waitForTimeout(700)};
 await ve('d',0,'x',1.9);await ve('ArrowRight',1,'x',1.95);await ve('e',0,'z',1);await ve('d',0,'x',3.95);await ve('e',0,'z',0);await ve('Enter',1,'z',5);await ve('ArrowRight',1,'x',3.9);await foto(p,'s1-jugando');await ve('d',0,'x',5.95);await ve('Enter',1,'z',6);await ve('ArrowRight',1,'x',5.95);
 await p.waitForSelector('#win:not([hidden])',{timeout:15000});ok((await p.textContent('#wt')).includes('perfecto'),'s1: se gana con teclas reales y tres estrellas');await p.close()};
const lago=async()=>{const p=await nueva({width:1366,height:768});await p.click('[data-p="imbabura"]');await p.click('[data-a="imbabura"]');
 await p.fill('#apn','3');await p.evaluate(()=>probarEspera(5));ok((await p.textContent('#apr1')).includes('antes de tiempo'),'Aprende: esperar 3 no alcanza si tarda 5');
 await p.click('[data-m="ms"]');for(let i=0;i<5;i++)await p.click('#apb');ok((await p.textContent('#aprt')).includes('5 de 5'),'Aprende: con el mensaje siempre llega a tiempo');
 for(const[q,o]of[[0,1],[1,0],[2,2]])await p.click(`[data-q="${q}"][data-o="${o}"]`);ok(await p.locator('#apq .bien').count()===3,'Aprende: las tres preguntas responden');
 await p.screenshot({path:path.join(out,'aprende.png'),fullPage:false});await p.evaluate(()=>{$('apr').scrollTop=0});await p.screenshot({path:path.join(out,'aprende0.png')});await p.click('#apj');ok(await p.evaluate(()=>L.id==='i1'),'Aprende lleva a Imbabura');
 // i2 armado con clics y jugado con teclas
 await p.evaluate(()=>abrir(NIVELES.find(l=>l.id==='i2')));await p.click('#t1');ok(await p.locator('#pal [data-t="K"]').count()===0,'i2: Sisa no tiene teclas');
 for(const t of['V','ab','es','ce'])await p.click(`#pal [data-t="${t}"]`);await p.locator('#ws input').last().fill('4');await p.locator('#ws input').last().press('Tab');
 await p.click('#t0');await p.evaluate(()=>{PR[0]=copia(L.sol[0])});ok(await p.evaluate(()=>JSON.stringify(PR[1])===JSON.stringify(L.sol[1])),'i2: el programa de Sisa se arma con clics');
 await p.click('#run');const ve=async(k,f)=>{await p.keyboard.down(k);await p.waitForFunction(f,null,{timeout:25000});await p.keyboard.up(k)};
 await ve('d',()=>juego.S.bots[0].x>=.92);await ve('s',()=>juego.S.bots[0].z>=.9);await p.keyboard.down('q');await p.waitForFunction(()=>juego.S.open[0],null,{timeout:15000});await p.keyboard.up('q');await foto(p,'i2-puente');
 await ve('d',()=>juego.S.bots[0].x>=6.92||juego.S.bots[0].x<1);await ve('w',()=>juego.S.bots[0].z<=.1);await p.keyboard.press('e',{delay:200});await ve('d',()=>!juego||juego.S.bots[0].x>=8.85);
 await p.waitForSelector('#win:not([hidden])',{timeout:15000});ok(true,'i2: se gana con teclas y mensaje');
 // i3: Sisa en la polea, Kipu en la balsa y a media travesía
 await p.evaluate(()=>{const l=NIVELES.find(l=>l.id==='i3');DBS.prog.i3=copia(l.sol);abrir(l)});await p.click('#run');await p.evaluate(()=>{const[k,s]=juego.S.bots;Object.assign(k,{x:2,z:1});Object.assign(s,{x:1,z:0})});await p.keyboard.down('q');await p.waitForFunction(()=>juego.S.bal.mov,null,{timeout:15000});await p.keyboard.up('q');await p.waitForFunction(()=>juego.S.bal.x>3.6,null,{timeout:20000});ok(await p.evaluate(()=>Math.abs(juego.S.bots[0].x-juego.S.bal.x)<.3),'i3: la balsa lleva a Kipu');await foto(p,'i3-cruza');await p.close()};
const auto=async()=>{const p=await nueva({width:1366,height:768});
 const ix=await p.evaluate(()=>['n1','n2','n3'].map(i=>NIVELES.findIndex(l=>l.id===i)));for(const[k,n]of[[ix[0],'n1'],[ix[1],'n2'],[ix[2],'n3']]){await p.evaluate(k=>{DBS.vel=2;DBS.prog[NIVELES[k].id]=copia(NIVELES[k].sol);abrir(NIVELES[k])},k);await p.click('#run');await p.waitForTimeout(3300);await foto(p,n);await p.evaluate(()=>{DBS.vel=10});await p.waitForSelector('#win:not([hidden])',{timeout:20000});ok(true,n+': corre todas sus versiones y gana')}
 await p.evaluate(()=>{DBS.vel=2;DBS.prog.n2=[[{t:'G',b:[{t:'av',n:6}]}],[]];abrir(NIVELES.find(l=>l.id==='n2'))});await p.click('#run');await p.waitForSelector('#say.bad:has-text("cayó")',{timeout:15000});ok(true,'n2: sin avisar, Kipu se cae y se explica');await foto(p,'n2-cae');await p.click('#bcod');await foto(p,'codigo');
 await p.click('#bcod');await p.click('#bbor');await p.click('#bdes');ok(await p.evaluate(()=>contar(PR[0])===2),'deshacer recupera el programa');
 await p.reload();await p.waitForTimeout(400);ok(await p.evaluate(()=>DBS.est.n1===3),'el progreso se guarda');await p.close()};
const mapa=async()=>{const p=await nueva({width:1366,height:768});
 // capitales reales: cada una cae en su provincia o a una casilla
 ok(await p.evaluate(()=>{const caps={c:[-77.72,.81],k:[-78.12,.35],s:[-78.5,-.2],f:[-78.62,-.93],w:[-78.62,-1.25],p:[-77.81,-.99],e:[-78.65,-1.67],a:[-79,-2.9],j:[-79.9,-2.17],n:[-80.45,-1.05],b:[-79,-1.59],d:[-78.85,-2.74],h:[-79.55,.85],u:[-79.17,-.25],l:[-79.2,-3.99],x:[-78.95,-4.07],o:[-78.12,-2.31],r:[-78,-1.49],q:[-76.99,-.46],v:[-76.88,.08],m:[-79.53,-1.8],g:[-79.96,-3.26],t:[-80.86,-2.23]};return Object.entries(caps).every(([k,[x,y]])=>{const c=(x+81.1)/.15|0,f=(1.5-y)/.15|0;return[-1,0,1].some(a=>[-1,0,1].some(b=>MAPA[f+a]&&MAPA[f+a][c+b]===k))})}),'mapa: las 23 capitales caen en su provincia');
 ok(await p.evaluate(()=>Object.keys(TIERRA).length===24&&Object.values(TIERRA).every(t=>FAUNA[t[3]]&&SITIO[t[0]].t.length)&&[...ORDEN].every((k,i)=>TIERRA[k][1]===RUTA[i][0])),'mapa: 24 provincias con animal y la ruta en orden');
 // tocar el 3D en el centro de cada provincia la elige
 const mal=await p.evaluate(async()=>{const r=[];for(const id in SITIO){elegirProv(null);saltarCam();cuadroMapa(0,1);const c=SITIO[id].c,q=aPantalla(c.x,c.y,c.z);if(provinciaEn(q[0],q[1])!==id)r.push(id+'>'+provinciaEn(q[0],q[1]))}return r});ok(!mal.length,'mapa: tocar cada provincia la elige '+mal);
 const c=await p.evaluate(()=>{const c=SITIO.orellana.c;return aPantalla(c.x,c.y,c.z)});await p.mouse.click(c[0],c[1]);ok((await p.textContent('#wl')).includes('Jaguar'),'mapa: con el ratón se abre Orellana');await p.waitForTimeout(1200);await foto(p,'mapa-orellana');
 await p.keyboard.press('Escape');ok(await p.isHidden('#wl'),'mapa: Escape cierra la ficha');await p.evaluate(()=>elegirProv('galapagos'));await p.waitForTimeout(1500);await foto(p,'mapa-galapagos');await p.evaluate(()=>elegirProv('manabi'));await p.waitForTimeout(1500);await foto(p,'mapa-manabi');await p.evaluate(()=>elegirProv('chimborazo'));await p.waitForTimeout(1500);await foto(p,'mapa-chimborazo');
 await p.evaluate(()=>{for(const l of NIVELES)if(l.pr==='carchi')DBS.est[l.id]=3;abrir(NIVELES[0])});await p.click('#bhome');ok(await p.locator('#pines .ok').count()===1&&(await p.textContent('#wl h2'))==='Carchi','mapa: al volver muestra la provincia y marca lo ganado');await p.close()};
const cel=async()=>{const p=await nueva({width:390,height:800});await foto(p,'cel-casa');await p.evaluate(()=>elegirProv('imbabura'));await p.waitForTimeout(1200);await foto(p,'cel-mapa');await p.evaluate(()=>{const l=NIVELES.find(l=>l.id==='n1');DBS.prog.n1=copia(l.sol);abrir(l)});await p.waitForTimeout(400);await foto(p,'cel-n1');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'celular: nada se sale');await p.close()};
const r=await Promise.allSettled(Object.entries({teclado,carchi,lago,vistas,auto,mapa,cel}).filter(([k])=>!process.argv[3]||process.argv[3].split(',').includes(k)).map(([,f])=>f()));r.forEach(q=>q.reason&&ok(false,q.reason.message));await b.close();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0)})();
