"use strict";
// ===== Mapa: una isla flotante por provincia =====
TH.mapa={...TH.paramo,sky:hex('#4aa8e6'),hor:hex('#cfeaf6'),sea:hex('#e4f4fb'),dir:[.5,1,.42],si:2.35,ai:.95,sno:0};
const MS=.5,TINTE={costa:['#a3b84c','#d2ae68','#8fb046','#c2aa58'],sierra:['#86c440','#6fb54a','#9acb4c','#79b838'],oriente:['#3f9d46','#4fae4a','#358f4c','#5ab552'],islas:['#e0c283','#d3b26f']},ALTURA={costa:.2,sierra:.62,oriente:.28,islas:.22};
// Volcanes [provincia, columna, fila en MAPA, tamaño]: los 1.º y 4.º echan humo
const VOLCAN=[['w',10.3,11.4,.95,1],['f',10.7,8.6,1.15],['e',9.2,12.6,1.3],['p',13.2,8.2,.9,1],['s',13.6,5.3,1],['k',11.6,3.2,.75],['o',11.6,14.6,.85,1]];
// Más animales que también viven ahí
const EXTRA={imbabura:['llama'],pichincha:['conejo'],cotopaxi:['llama','venado'],napo:['capibara','mariposa'],chimborazo:['llama'],azuay:['llama','colibri'],guayas:['garza','papagayo','cangrejo'],manabi:['garza','pelicano','iguana'],galapagos:['piquero','iguana','pelicano'],esmeraldas:['tucan','cangrejo'],losrios:['iguana'],canar:['cuy'],eloro:['pelicano'],loja:['venado','papagayo'],zamora:['oso'],morona:['mariposa','rana','mono'],pastaza:['mono','tucan','mariposa','danta'],orellana:['tucan','capibara','rana'],sucumbios:['mono','papagayo','capibara']};
const SITIO={};// id -> {k, nom, reg, ani, dato, t casillas, c centro}
let CASILLAS=null;
function trazar(){if(CASILLAS)return;CASILLAS=[];const mete=(R,s,ox,oz)=>R.forEach((f,z)=>[...f].forEach((k,x)=>{if(k!=='.')CASILLAS.push({k,x:ox+x*s,z:oz+z*s,s,f:z,cx:x})}));
 mete(MAPA,MS,-12.5*MS+1.5,-13*MS);mete(GALA,.4,-9.1,3.7);
 for(const k in TIERRA){const[id,nom,reg,ani,dato]=TIERRA[k],t=CASILLAS.filter(c=>c.k===k),mx=t.reduce((a,c)=>a+c.x,0)/t.length,mz=t.reduce((a,c)=>a+c.z,0)/t.length;
  // se separan un poco para que cada provincia sea su propia isla
  const ex=k==='i'?0:(mx-1.5)*.17,ez=k==='i'?0:mz*.2;t.forEach(c=>{c.x+=ex;c.z+=ez;c.y=ALTURA[reg]+(reg==='sierra'?rnd(c.cx,c.f)*.14:rnd(c.cx,c.f)*.06)});
  const o=[...t].sort((a,b)=>Math.hypot(a.x-mx-ex,a.z-mz-ez)-Math.hypot(b.x-mx-ex,b.z-mz-ez))[0];SITIO[id]={k,id,nom,reg,ani,dato,t,ex,ez,c:o,n:ORDEN.indexOf(k)}}}
const hecha=p=>{const l=NIVELES.filter(l=>l.pr===p);return l.length&&l.every(l=>DBS.est[l.id])};
function armarMapa(){LIG=LIGERO;trazar();SB.clear();const T=TH.mapa;W={mapa:true,ho:[0,0],L:{th:'mapa'},lights:[],R:12,ani:[],humo:[],parts:[],brinco:{},sel:null,rob:null};
 gl.bindTexture(gl.TEXTURE_2D,R.hm);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,24,24,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(576));
 const son=k=>new Set(CASILLAS.filter(c=>c.k===k).map(c=>c.cx+','+c.f));
 for(const id in SITIO){const S=SITIO[id],V=son(S.k),tin=TINTE[S.reg],base=tin[S.k.charCodeAt(0)%tin.length];
  for(const c of S.t){const r=rnd(c.cx+3,c.f+7),s=c.s,v=.94+r*.12,k=col(base).map(q=>q*((c.cx+c.f)%2?1:.92)),su=S.reg==='costa'||S.reg==='islas'?TH.costa:TH.paramo;
   const dentro=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>V.has(c.cx+d[0]+','+(c.f+d[1]))).length;
   SB.put('losa',M.t(c.x,(c.y-.35)/2,c.z,0,0,0,s,c.y+.3,s),su.soil.map(q=>q*v));SB.put('losa',M.t(c.x,c.y-.04,c.z,0,0,0,s*1.015,.1,s*1.015),k);
   SB.put('under',M.t(c.x,-.3-.12*dentro-r*.12,c.z,r*6,0,0,s*1.3,.35+dentro*.2+r*.25,s*1.3),su.und.map(q=>q*v))}
  // reparto: el centro queda para los robots; volcanes, animal y árboles usan casillas lejanas entre sí
  const oc=[S.c],lejos=()=>{let m=-1,o=null;for(const c of S.t){if(oc.includes(c))continue;const borde=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>V.has(c.cx+d[0]+','+(c.f+d[1]))).length,d=Math.min(...oc.map(q=>Math.hypot(q.x-c.x,q.z-c.z)));const v=Math.min(d,1.3)+borde*.09+(c.z>S.c.z?.25:0);if(v>m){m=v;o=c}}if(o)oc.push(o);return o};
  for(const[k,cx,f,s,h]of VOLCAN)if(k===S.k){const c=S.t.reduce((a,q)=>Math.hypot(q.cx-cx,q.f-f)<Math.hypot(a.cx-cx,a.f-f)&&Math.hypot(q.x-S.c.x,q.z-S.c.z)>.6?q:a,S.t.find(q=>Math.hypot(q.x-S.c.x,q.z-S.c.z)>.6));oc.push(c);const pi=(n,q,co)=>SB.put(n,M.mul(M.t(c.x,c.y,c.z,cx),q),co);const z=s*.82;pi('ball',M.t(0,.02,0,0,0,0,1.25*z,.55*z,1.15*z),col(base).map(q=>q*.8));pi('cono',M.t(0,.5*z,0,0,0,0,z,z,z),col('#73829a'));pi('nieve',M.t(0,.5*z,0,0,0,0,z,z,z),C.w);for(let i=0;i<5;i++)pi('ball',M.t(Math.sin(i*1.26)*.235*z,.47*z-(i%2)*.06,Math.cos(i*1.26)*.235*z,0,0,0,.15*z,.2*z,.15*z),C.w);if(h)W.humo.push([c.x,c.y+1.06*z,c.z])}
  const a=lejos();if(a)W.ani.push({f:S.ani,x:a.x,y:a.y,z:a.z,g:.35-rnd(a.cx,a.f)*.8,s:.98,id});
  for(const f of EXTRA[id]||[]){const c=lejos();if(c)W.ani.push({f,x:c.x,y:c.y,z:c.z,g:.5-rnd(c.f,c.cx)*1.1,s:.76,id})}
  if(id==='sucumbios'){for(const c of S.t)if(!oc.includes(c)&&Math.hypot(c.x-a.x,c.z-a.z)<.8)oc.push(c);for(const c of oc)if(c!==S.c)SB.put('losa',M.t(c.x,c.y+.012,c.z,0,0,0,c.s,.04,c.s),C.agua2,.15)}
  if(id==='imbabura'){const c=lejos();SB.put('cyl',M.t(c.x,c.y+.015,c.z,0,0,0,.44,.03,.4),C.agua2,.2)}
  if(id==='pichincha'){const c=lejos(),p=(n,q,k)=>SB.put(n,M.mul(M.t(c.x,c.y,c.z,0,0,0,.8),q),k);p('roof',M.t(0,.1,0,Math.PI/4,0,0,.6,.24,.6),C.st);p('box',M.t(0,.3,0,0,0,0,.22,.5,.22),col('#d9c79c'));p('ball',M.t(0,.64,0,0,0,0,.24),C.yel)}
  if(id==='azuay'){const c=lejos(),p=(n,q,k)=>SB.put(n,M.mul(M.t(c.x,c.y,c.z,0,0,0,.7),q),k);p('box',M.t(0,.16,0,0,0,0,.6,.36,.4),col('#d98e6b'));for(const x of[-.18,0,.18])p('ball',M.t(x,.4,0,0,0,0,.24,.3,.24),col('#3f8fd8'))}
  if(id==='guayas'){const c=lejos(),p=(n,q,k)=>SB.put(n,M.mul(M.t(c.x,c.y,c.z,0,0,0,.8),q),k);for(let i=0;i<4;i++)p('cyl',M.t(0,.12+i*.17,0,0,0,0,.26-i*.025,.18),i%2?C.w:col('#3f8fd8'));p('cone',M.t(0,.84,0,0,0,0,.26,.2),C.red);p('cyl',M.t(0,.72,0,0,0,0,.16,.12),C.am,.8)}
  for(const c of S.t){if(oc.includes(c)||Math.hypot(c.x-S.c.x,c.z-S.c.z)<.55)continue;const r=rnd(c.cx*3+1,c.f*5+2);if(r>(S.reg==='oriente'?.62:S.reg==='islas'?.3:.42))continue;const jx=(rnd(c.cx,c.f*3)-.5)*.16,m=M.t(c.x+jx,c.y,c.z-jx,r*40,0,0,c.s);
   if(S.reg==='oriente')ceibo(SB,m,TH.selva,.62+r*.5);else if(S.reg==='costa')r<.2?palma(SB,m,.75):ceibo(SB,m,TH.costa,.6);else if(S.reg==='islas'){for(const[x,h]of[[0,.7],[.2,.4],[-.18,.5]])SB.put('cyl',M.mul(m,M.t(x,h/2,x*.4,0,0,0,.16,h)),col('#5a9a4a'))}else S.k==='c'?frai(SB,m):r<.1?house(SB,M.mul(m,M.t(0,0,0,0,0,0,.6)),c.cx):tree(SB,m,TH.paramo,.75)}}
 // ballena jorobada frente a Manabí y un islote para el piquero
 const mb=SITIO.manabi.c;W.ani.push({f:'ballena',x:mb.x-2.9,y:-.45,z:mb.z+.5,g:0,s:.9,id:'manabi'},{f:'ballena',x:-7.2,y:-.45,z:-.6,g:0,s:.6,id:'manabi',d:9});
 // camino: puntos dorados hasta donde ya ganaron
 const ru=[...ORDEN].map(k=>SITIO[TIERRA[k][0]]);for(let i=0;i<ru.length-1;i++){const a=ru[i].c,b=ru[i+1].c,d=Math.hypot(a.x-b.x,a.z-b.z),n=Math.max(3,Math.round(d/.3)),ok=hecha(ru[i].id);for(let j=1;j<n;j++){const u=j/n;SB.put('ball',M.t(a.x+(b.x-a.x)*u,Math.max(a.y,b.y)+.16+Math.sin(u*Math.PI)*(.3+d*.09),a.z+(b.z-a.z)*u,0,0,0,.11),ok?C.yel:C.w,ok?.6:.45)}}
 LIG=null;const cc=T.sea.map((q,i)=>q*.8+T.hor[i]*.2);for(let i=0;i<34;i++){const a=i*2.399,d=2+i*.42;for(let j=0;j<4;j++)SB.put('ball',M.t(Math.sin(a)*d*1.35-1+(j-1.5)*.95,-2.5-rnd(i,1)*.9+rnd(i,j)*.4,Math.cos(a)*d+(rnd(j,i)-.5)*1.3,0,0,0,2.2+rnd(i+j,2)*1.1,1+rnd(j,i+4)*.7,1.8),cc,.45)}
 LIG=LIGERO;SB.up(R.st)}
// ---------- cámara y selección
const portrait=()=>cv.clientWidth<=860||cv.clientWidth<cv.clientHeight;
function acotar(){const f=W.foco;f[0]=Math.max(-8,Math.min(7,f[0]));f[2]=Math.max(-6.5,Math.min(7,f[2]))}
function mirar(){// general o de cerca sobre la provincia elegida
 const as=cv.clientWidth/Math.max(1,cv.clientHeight),p=portrait(),s=W.sel&&SITIO[W.sel];W.gen=p?Math.max(23,8.6/(.342*as)*.8):Math.max(24.5,10.6/(.342*as));W.foco=s?[s.c.x,s.c.y,s.c.z]:p?[1.1,0,0]:[-.9,0,.35];cam.base=s?(p?12:10.5):W.gen;cam.zm=1;W.sx=s&&!p?-.34:0;W.sy=p?(s?.36:-.02):-.03;if(calm||!W.lista)saltarCam()}
function saltarCam(){cam.t=[...W.foco];cam.dist=cam.base*cam.zm;cam.sx=W.sx;cam.sy=W.sy;W.lista=true}
function aPantalla(x,y,z){const m=cam.vp,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*cv.clientWidth,(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*cv.clientHeight,w]}
function provinciaEn(px,py){if(!cam.v)return null;const v=cam.v,nx=px/cv.clientWidth*2-1-cam.sx,ny=1-py/cv.clientHeight*2-cam.sy,X=nx*cam.fy*cam.as,Y=ny*cam.fy,d=[0,1,2].map(i=>v[i*4]*X+v[i*4+1]*Y-v[i*4+2]);let o=null;
 for(const y of[.65,.25]){const k=(y-cam.eye[1])/d[1],x=cam.eye[0]+d[0]*k,z=cam.eye[2]+d[2]*k;let m=.42;for(const c of CASILLAS){const q=Math.hypot(c.x-x,c.z-z);if(q<m&&Math.abs(c.y-y)<.32){m=q;o=c}}if(o)break}return o&&TIERRA[o.k][0]}
function cuadroMapa(dt,time){DB.clear();const g=(x,y,z,s,c,a,h=s)=>DB.put('quad',M.t(x,y,z,0,0,0,s,h,s),c,a),k=1-Math.exp(-dt*5);
 for(let i=0;i<3;i++)cam.t[i]+=(W.foco[i]-cam.t[i])*k;cam.dist+=(cam.base*cam.zm-cam.dist)*k;cam.sx+=(W.sx-cam.sx)*k;cam.sy+=(W.sy-cam.sy)*k;
 for(const[id,e]of[[W.sel,.3],[W.sobre!==W.sel?W.sobre:null,.12]])if(id)for(const c of SITIO[id].t)DB.put('losa',M.t(c.x,c.y-.025,c.z,0,0,0,c.s*1.03,.1,c.s*1.03),[1,.62,.06],e);
 W.ani.forEach((a,i)=>{let y=a.y,t=time+i*1.37+(a.d||0);const b=W.brinco[a.id];if(b!==undefined&&!calm)y+=Math.abs(Math.sin(b*9))*.4*Math.max(0,1-b/1.1);else if(!calm&&a.f!=='ballena')y+=Math.max(0,Math.sin(t*.9))**24*.13;FAUNA[a.f](DB,M.t(a.x,y,a.z,a.g,0,0,a.s),t)});
 for(const id in W.brinco)if((W.brinco[id]+=dt)>1.1)delete W.brinco[id];
 for(const[x,y,z]of W.humo)for(let i=0;i<4;i++){const u=calm?i/4:(time*.16+i/4)%1;DB.put('ball',M.t(x+u*.35,y+u*.8,z,0,0,0,(.12+u*.3)*Math.min(1,(1-u)*2.5)),C.w,.35)}
 const Q=W.rob;if(Q){Q.u=Math.min(1,Q.u+dt/Math.max(.5,Q.d*.22));const e=ease(Q.u),lift=Math.sin(Q.u*Math.PI)*(.4+Q.d*.16),x=Q.a[0]+(Q.b[0]-Q.a[0])*e,y=Q.a[1]+(Q.b[1]-Q.a[1])*e+lift,z=Q.a[2]+(Q.b[2]-Q.a[2])*e,va=Q.u<1;for(let i=0;i<2;i++){const t=time+i*1.7,w=Math.max(0,Math.sin(t*.8));kipu(DB,g,M.t(x+(i?.27:-.27),y+(va||calm?0:Math.max(0,Math.sin(t*2.2))**8*.08),z+.05,va?Math.atan2(Q.b[0]-Q.a[0],Q.b[2]-Q.a[2])*.7:i?-.15:.15,0,0,.76),{blink:!calm&&t%3.4<.13?.12:1,arm:va?1.3:0,wave:!calm&&w>.3?2.3+Math.sin(t*9)*.35:0,happy:va,look:calm?0:Math.sin(t*.7)*.16},i)}}
 DB.up(R.dy);render('mapa',W.lights,W.R,time);etiquetas()}
function viajar(id,ya){const c=SITIO[id].c,b=[c.x,c.y,c.z],Q=W.rob;if(!Q||ya){W.rob={a:b,b,u:1,d:0};return}if(Q.id===id)return;const e=ease(Q.u),a=Q.a.map((v,i)=>v+(Q.b[i]-v)*e);W.rob={a,b,u:calm?1:0,d:Math.hypot(a[0]-b[0],a[2]-b[2])};W.rob.id=id}
function etiquetas(){for(const e of $('pines').children){const s=SITIO[e.dataset.p],q=aPantalla(s.c.x,s.c.y+(W.rob&&Math.hypot(W.rob.b[0]-s.c.x,W.rob.b[2]-s.c.z)<.1?1.3:.05),s.c.z);e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`}}
