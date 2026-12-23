// Juega de verdad en el navegador: arma programas con clics, usa teclas y toma capturas en la carpeta que se le pase.
const{chromium}=require('playwright'),path=require('path'),out=process.argv[2]||'.';let mal=0;const ok=(c,t)=>{console.log((c?'  bien  ':'  MAL   ')+t);if(!c)mal++};
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),url='file://'+path.join(__dirname,'../dist/kipu-ecuador.html');
// aquí no hay tarjeta gráfica: se juega con poca resolución y se sube solo para las capturas
const baja=p=>p.evaluate(()=>{CAL=.2;shadowSize(128);medir()});
const nueva=async(vp)=>{const c=await b.newContext({viewport:vp,offline:true}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>ok(false,'error: '+e.message));p.on('console',m=>m.type()==='error'&&ok(false,'consola: '+m.text()));await p.goto(url);await p.waitForTimeout(500);await baja(p);return p};
const cuadroN=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const foto=async(p,n)=>{await p.evaluate(()=>{CAL=1;shadowSize(1024);medir()});await cuadroN(p);await p.screenshot({path:path.join(out,n+'.png')});await baja(p)};
const teclado=async()=>{const p=await nueva({width:1366,height:768});await foto(p,'casa');await p.click('[data-l="0"]');
 // cuatro «al presionar» para cada robot, con clics
 for(const r of[0,1]){await p.click('#t'+r);const D=['der','izq','fon','fre'];for(let i=0;i<4;i++){await p.click('#pal [data-t="K"]');await p.click('#pal [data-t="mv"]');await p.locator('#ws select[data-f="d"]').last().selectOption(D[i])}}
 ok(await p.evaluate(()=>JSON.stringify(PR)===JSON.stringify(L.sol)),'c1: con clics se arma la solución');await foto(p,'c1');await p.click('#run');
 const ir=async(i,eje,t)=>{const K=i?['ArrowRight','ArrowLeft','ArrowDown','ArrowUp']:['d','a','s','w'],v=await p.evaluate(([i,e])=>juego?juego.S.bots[i][e]:null,[i,eje]);if(v===null)return;const k=eje==='x'?(t>v?K[0]:K[1]):(t>v?K[2]:K[3]);await p.keyboard.down(k);await p.waitForFunction(([i,e,t,s])=>!juego||(s?juego.S.bots[i][e]>=t-.1:juego.S.bots[i][e]<=t+.1),[i,eje,t,t>v],{timeout:20000});await p.keyboard.up(k)};
 for(const[e,t]of[['x',2],['z',0],['x',4],['z',1],['x',6]])await ir(0,e,t);await foto(p,'c1-jugando');for(const[e,t]of[['x',2],['z',3],['x',5],['z',4],['x',7]])await ir(1,e,t);
 await p.waitForSelector('#win:not([hidden])',{timeout:15000});ok((await p.textContent('#wt')).includes('perfecto'),'c1: se gana con las teclas reales');await foto(p,'c1-gana');
 for(const[k,n]of[[1,'c2'],[2,'c3'],[3,'c4']]){await p.evaluate(k=>abrir(NIVELES[k]),k);await p.waitForTimeout(400);await foto(p,n)}
 await p.evaluate(()=>{PR=copia(NIVELES[2].sol);abrir(NIVELES[2])});await p.close()};
const auto=async()=>{const p=await nueva({width:1366,height:768});
 for(const[k,n]of[[4,'n1'],[5,'n2'],[6,'n3']]){await p.evaluate(k=>{DBS.vel=2;DBS.prog[NIVELES[k].id]=copia(NIVELES[k].sol);abrir(NIVELES[k])},k);await p.click('#run');await p.waitForTimeout(3300);await foto(p,n);await p.evaluate(()=>{DBS.vel=10});await p.waitForSelector('#win:not([hidden])',{timeout:20000});ok(true,n+': corre todas sus versiones y gana')}
 await p.evaluate(()=>{DBS.vel=2;DBS.prog.n2=[[{t:'G',b:[{t:'av',n:6}]}],[]];abrir(NIVELES[5])});await p.click('#run');await p.waitForSelector('#say.bad:has-text("cayó")',{timeout:15000});ok(true,'n2: sin avisar, Kipu se cae y se explica');await foto(p,'n2-cae');await p.click('#bcod');await foto(p,'codigo');
 await p.click('#bcod');await p.click('#bbor');await p.click('#bdes');ok(await p.evaluate(()=>contar(PR[0])===2),'deshacer recupera el programa');
 await p.reload();await p.waitForTimeout(400);ok(await p.evaluate(()=>DBS.est.n1===3),'el progreso se guarda');await p.close()};
const cel=async()=>{const p=await nueva({width:390,height:800});await foto(p,'cel-casa');await p.evaluate(()=>{DBS.prog.n1=copia(NIVELES[4].sol);abrir(NIVELES[4])});await p.waitForTimeout(400);await foto(p,'cel-n1');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'celular: nada se sale');await p.close()};
const r=await Promise.allSettled([teclado(),auto(),cel()]);r.forEach(q=>q.reason&&ok(false,q.reason.message));await b.close();console.log(mal?mal+' fallos':'Todo bien');process.exit(mal?1:0)})();
