"use strict";
// Dibuja el mundo a partir del estado de las reglas (02-logica.js)
const CAN=()=>[C.yel,C.cy],ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
function ceibo(b,m,T,s){const p=(n,q,c)=>b.put(n,M.mul(m,q),c);p('cyl',M.t(0,.45*s,0,0,0,0,.16*s,.95*s),C.wood);for(let i=0;i<3;i++)p('cone',M.t(Math.sin(i*2.1)*.12*s,.14*s,Math.cos(i*2.1)*.12*s,0,0,0,.14*s,.35*s),C.wood);
 p('ball',M.t(0,1.05*s,0,0,0,0,.95*s,.5*s),T.leaf);p('ball',M.t(.22*s,1.24*s,.08*s,0,0,0,.6*s,.42*s),T.leaf.map(x=>x*1.3));p('ball',M.t(-.24*s,1.18*s,-.1*s,0,0,0,.55*s,.36*s),T.leaf.map(x=>x*.8))}
function helecho(b,m){for(let i=0;i<9;i++){const a=i*2.4,t=.55+i*.07;b.put('ball',M.mul(M.mul(m,M.t(0,.1,0,a,t)),M.t(0,.34,0,0,0,0,.13,.72,.04)),i%2?C.hoja:C.pale)}b.put('ball',M.mul(m,M.t(0,.42,0,0,0,0,.16,.2)),C.pink)}
function palma(b,m,s){for(let i=0;i<5;i++)b.put('cyl',M.mul(m,M.t(i*i*.014*s,(.13+i*.24)*s,0,0,0,-.06*i,.13*s,.27*s)),i%2?C.wood:C.ll2);const c=M.mul(m,M.t(.24*s,1.25*s,0));for(let i=0;i<8;i++)b.put('ball',M.mul(M.mul(c,M.t(0,0,0,i*.785,1.35)),M.t(0,.42*s,0,0,.0,0,.2*s,.9*s,.05*s)),i%2?C.hoja:C.pale);for(let i=0;i<3;i++)b.put('ball',M.mul(c,M.t(Math.sin(i*2.1)*.1,-.07,Math.cos(i*2.1)*.1,0,0,0,.14*s)),C.wood)}
function totora(b,m){for(let i=0;i<13;i++){const a=i*2.4,r=.08+i*.02,h=.6+(i%4)*.16;b.put('cone',M.mul(m,M.t(Math.sin(a)*r,h/2,Math.cos(a)*r,a,.1,0,.07,h)),i%3?C.hoja:C.totora);if(i%3===0)b.put('cyl',M.mul(m,M.t(Math.sin(a)*r*1.3,h*.98,Math.cos(a)*r*1.3,0,0,0,.07,.2)),C.wood)}}
function capibara(b,m,t){const p=(n,q,c)=>b.put(n,M.mul(m,q),c);for(const[x,z]of[[-.13,-.2],[.13,-.2],[-.13,.2],[.13,.2]])p('soft',M.t(x,.1,z,0,0,0,.11,.2,.11),C.capi2);p('soft',M.t(0,.33,-.02,0,0,0,.44,.4,.72),C.capi);const h=M.mul(m,M.t(0,.5,.38,calm?0:Math.sin(t)*.15,.08));const q=(n,x,c)=>b.put(n,M.mul(h,x),c);q('soft',M.t(0,0,.06,0,0,0,.28,.28,.38),C.capi);q('soft',M.t(0,-.03,.25,0,0,0,.22,.2,.08),C.capi2);for(const s of[-1,1]){q('ball',M.t(s*.11,.15,-.06,0,0,0,.08,.09,.05),C.capi2);q('ball',M.t(s*.13,.05,.1,0,0,0,.045,.05,.045),C.dk)}}
function armar(S,decor){LIG=null;const L=S.L,G0=S.G,nz=G0.length,nx=Math.max(...G0.map(r=>r.length)),cx=(nx-1)/2,cz=(nz-1)/2,T=TH[L.th],sel=L.th==='selva',cos=L.th==='costa',lag=L.th==='lago',agua=(X,Z,y,k)=>{SB.put('box',M.t(X,y-.62,Z,0,0,0,1,.7,1),k%2?C.agua:C.agua2,.12);SB.put('under',M.t(X,-1.3,Z,k,0,0,1.3,1.1,1.3),T.und)};
 W={S,L,nx,nz,cx,cz,T,X:x=>x-cx,Z:z=>z-cz,lights:[],cas:[],pol:[],balsa:null,bats:[],llam:[],goals:[],pan:[],bri:[],rej:[],man:[],hie:[],fru:[],lav:[],cai:[],med:[],capi:null,br:[0,0],parts:[],taken:{},decor,bots:[]};SB.clear();
 const hm=new Uint8Array(24*24);let top=0;
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){const c=G0[z][x],X=x-cx,Z=z-cz,r=rnd(x+3,z+7);if(!c)continue;const y=YH(c.h),o=c.o==='x'?'':c.o;top=Math.max(top,y);
  if(S.hoyo.has(clave(x,z))||c.o==='x'&&S.visto.has(clave(x,z)))continue;// grieta abierta
  if(o&&'hH'.includes(o)){W.bri.push([X,Z,y,canal(o),!!(celda(S,x-1,z)||celda(S,x+1,z))]);if(L.agua){agua(X,Z,y,x+z);continue}SB.put('rock',M.t(X,-1.5-r*.4,Z,r*6,0,0,.7,.5,.7),T.und);continue}
  if(o&&AGUA.includes(o)){if(!L.vt&&!L.tar)agua(X,Z,y,x+z);continue}
  if(o==='L'){if(L.agua){agua(X,Z,y,x+z);W.cai.push([X,y,Z,r])}else{SB.put('under',M.t(X,-.7-r*.3,Z,r*6,0,0,1.25,1.1,1.25),T.und);SB.put('box',M.t(X,(y-.6)/2-.1,Z,0,0,0,.985,y+.2,.985),T.soil);SB.put('box',M.t(X,y-.16,Z,0,0,0,.99,.1,.99),hex('#ff6a1f'),.85);W.lav.push([X,y,Z,r])}continue}
  hm[(z+12-Math.floor(cz+.5))*24+x+12-Math.floor(cx+.5)]=y/8*255;
  const v=.93+r*.14;SB.put('box',M.t(X,(y-.6)/2,Z,0,0,0,.985,y+.4,.985),T.soil.map(k=>k*v));
  for(let i=0;i<2;i++){const a=rnd(x+i,z*3+i)*6.28;SB.put('rock',M.t(X+Math.sin(a)*.44,-.35+rnd(i,x+z)*y,Z+Math.cos(a)*.44,a,0,0,.26,.2,.26),T.und)}
  const ed=Math.min(x,z,nx-1-x,nz-1-z);SB.put('under',M.t(X,-.45-(.35+r*.35+ed*.18),Z,r*6,0,0,1.25,.9+r*.7+ed*.36,1.25),T.und.map(k=>k*v));
  const cap=(x+z)%2?T.cap:T.cap2;SB.put('box',M.t(X,y-.09,Z,0,0,0,1,.18,1),cap);
  if(!o||'tf'.includes(o))for(let i=0;i<4;i++){const a=rnd(x*7+i,z*5)*6.28,d=.36+rnd(i,x*z+x)*.08,gx=X+Math.sin(a)*d,gz=Z+Math.cos(a)*d;SB.put('cone',M.t(gx,y+.05,gz,0,.15,.12,.05,.13),cap.map(q=>q*.78));if(r>.72&&i<2)SB.put('ball',M.t(gx-.05,y+.09,gz,0,0,0,.07,.05),[C.pink,C.w,C.yel][(x+z)%3])}
  if(c.d)for(let i=0;i<4;i++)SB.put('box',M.t(X,YH(c.d)-.09,Z+(i-1.5)*.25,0,0,0,1,.16,.22),i%2?C.wood:C.wood.map(k=>k*1.35));
  const m=M.t(X,y,Z,r*6);
  if(o==='t'&&L.th==='quito')house(SB,M.t(X,y,Z),x+z);else if(o==='t')sel?ceibo(SB,m,T,.95+r*.3):cos?palma(SB,m,1+r*.2):tree(SB,m,T,.95+r*.25);if(o==='f')sel||cos?helecho(SB,m):lag?totora(SB,m):frai(SB,m);
  if(o==='r'){SB.put('rock',M.t(X,y+.24,Z,r*6,0,0,.82,.62,.74),C.rk);SB.put('rock',M.t(X+.26,y+.12,Z+.24,r*9,0,0,.4,.3,.4),C.rk.map(k=>k*.85))}
  if(o==='w')W.llam.push([X,y,Z,x<cx?.9:-.7]);if(o==='y')W.capi={x:X,y,z:Z,k:0};
  if(o==='z')W.hie.push([X,y,Z,x,z,r]);if(L.todas&&o&&'bBWU'.includes(o))W.fru.push([X,y,Z,x+','+z,o]);
  if(o==='b'&&!L.todas)W.bats.push([X,y,Z,x+','+z]);if(placa(c))W.pan.push([X,y,Z,canal(o)]);if(esReja(o))W.rej.push([X,y,Z,canal(o),anchoReja(S,x,z),'nN'.includes(o)]);if(o&&'cCei'.includes(o))W.cas.push([X,y,Z,canal(o)]);if(o==='j')W.pol.push([X,y,Z]);
  if(o&&'gGuvl'.includes(o))W.man.push([X,y,Z,o==='l'?2:canal(o),o==='l'?L.vt:L.giros[canal(o)]]);
  if(o&&'kseiv'.includes(o)){const q='ke'.includes(o)?0:1;SB.put('cyl',M.t(X,y+.03,Z,0,0,0,.86,.08),C.w);SB.put('cyl',M.t(X,y+.06,Z,0,0,0,.68,.06),q?C.sis:C.red);W.goals.push([X,y,Z,q])}}
 const R0=Math.hypot(nx,nz)/2;for(let i=0;i<5;i++){const a=2.1+i*1.02,d=R0+4.6+rnd(i,nx)*3;islet(SB,Math.sin(a)*d*1.15,-1.4-rnd(i,4)*1.6,Math.cos(a)*d,.9+rnd(i,9)*.6,T,i*1.3)}
 // el Cotopaxi, detrás de los caminos de nieve
 if(L.th==='banos'){const vx=-R0*.42-1.2,vz=-R0*.75-3.6;SB.put('cone',M.t(vx,-4.4,vz,0,0,0,9.5,6.6,9.5),hex('#5d5358'));SB.put('ball',M.t(vx,-1.35,vz,0,0,0,1.1,.5,1.1),hex('#ff7a2a'),.9);for(let i=0;i<5;i++){const a=i*1.1-.8;SB.put('ball',M.t(vx+Math.sin(a)*1.05,-2.55,vz+Math.cos(a)*1.05,a,.62,0,.24,2.1,.2),hex('#ff6a1f'),.85)}}
 if(L.th==='nevado'){const vx=-R0*.42-1.2,vz=-R0*.75-3.6;SB.put('cone',M.t(vx,-4.4,vz,0,0,0,9.5,6.6,9.5),hex('#7d8ca6'));SB.put('cone',M.t(vx,-2.5,vz,.3,0,0,4.9,3.4,4.9),C.w);for(let i=0;i<9;i++){const a=i*.7;SB.put('ball',M.t(vx+Math.sin(a)*2.05,-3.75-(i%2)*.35,vz+Math.cos(a)*2.05,a,0,0,1,1.1+(i%3)*.3,.7),C.w)}}
 // mar de nubes debajo y algunas cerca de la isla
 NUB=[];for(let i=0;i<46;i++){const a=i*2.399,d=2+i*.52;if(rnd(i,8)>.3)nube(Math.sin(a)*d*1.25,-4.6-rnd(i,1)*1.6,Math.cos(a)*d,1.5+rnd(i,2)*1,6,i)}for(let i=0;i<9;i++){const a=i*.7+.4,d=R0+2.4+rnd(i,5)*2.4;nube(Math.sin(a)*d*1.2,-1.7-rnd(i,6)*1.2,Math.cos(a)*d,.55+rnd(i,7)*.5,6,i+50)}if('nevado banos'.includes(L.th))for(let i=0;i<3;i++)nube(-R0*.42-1.2+i*.5,-.55+i*.42,-R0*.75-3.6,.26+i*.13,4,i+80);subirNubes();
 W.R=R0;W.top=top;SB.up(R.st);gl.bindTexture(gl.TEXTURE_2D,R.hm);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,24,24,0,gl.RED,gl.UNSIGNED_BYTE,hm);
 W.ho=[12-Math.floor(cx+.5)+cx+.5,12-Math.floor(cz+.5)+cz+.5];poner(S)}
// Se abrió una grieta: se vuelve a armar el terreno sin esa casilla y todo lo demás sigue igual
function reabrir(){const o=W;armar(o.S);for(const k of['bots','parts','br','taken','med','gm'])W[k]=o[k]}
// Coloca los dos robots donde dicen las reglas
function poner(S){W.S=S;W.taken={};W.parts=[];if(W.capi)W.capi.k=S.cap?1:0;W.bots=S.bots.map(b=>({x:W.X(b.x),z:W.Z(b.z),y:b.y??YH(b.h),a:b.a??(2-(b.d??1))*Math.PI/2,sc:1,walk:0,arm:0,mood:'',an:null}))}
function encuadrar(){if(!W)return;const as=cv.clientWidth/Math.max(1,cv.clientHeight),w=W.nx*.46+W.nz*.22+.6,h=W.nz*.36+W.nx*.14+W.top*.4+1;cam.base=Math.max(w/(.34*as),h/.34,7)*(cv.clientWidth<600?1.3:1.08);if(W.decor)cam.base=as>1?9.5:17;cam.base*=W.L.lejos||1;cam.dist=cam.base*(cam.zm||1);cam.t=[0,W.top*.3+(W.decor?.4:-.1),0]}
function polvo(x,y,z){if(!calm)for(let i=0;i<6;i++){const a=i/6*6.28;W.parts.push({m:'ball',p:[x,y+.05,z],v:[Math.sin(a)*.9,.6,Math.cos(a)*.9],l:.45,L:.45,c:C.w,s:.14,g:1})}}
function astillas(x,y,z){if(!calm)for(let i=0;i<14;i++){const a=i*2.4;W.parts.push({m:'box',p:[x,y+rnd(i,3)*.5,z],v:[Math.sin(a)*1.6,1.5+rnd(i,5)*1.6,Math.cos(a)*1.6],l:.7,L:.7,c:i%2?[.6,.88,1]:C.w,s:.17,g:7,r:i+1})}}
function confeti(){if(calm)return;const c=[C.red,C.yel,C.sis,C.B,C.w];for(const b of W.bots)for(let i=0;i<60;i++)W.parts.push({m:'box',p:[b.x,b.y+.8,b.z],v:[(Math.random()-.5)*5,3.5+Math.random()*4,(Math.random()-.5)*5],l:2.4,L:2.4,c:c[i%5],s:.11,g:7,r:Math.random()*9})}
// Anima lo que hizo un robot en un turno
function animarTurno(e,dur){const B=W.bots[e.i],a0=(2-e.d)*Math.PI/2,y0=YH(e.h),x0=W.X(e.x),z0=W.Z(e.z),x1=W.X(e.tx),z1=W.Z(e.tz),y1=YH(e.th),J=e.k==='sj',A={t:0,dur};B.a=a0;B.x=x0;B.z=z0;B.y=y0;
 if(e.k==='gi'||e.k==='gd'){const s=e.k==='gi'?1:-1;A.f=t=>{B.a=a0+s*ease(t)*Math.PI/2;B.walk=Math.sin(t*12)*.5}}
 else if(e.res==='choca'||e.res==='espera')A.f=t=>{const k=Math.sin(t*Math.PI)*(e.res==='choca'?.2:.05);B.x=x0+DX[e.d]*k;B.z=z0+DZ[e.d]*k;B.nod=-Math.sin(t*Math.PI)*.3};
 else if(e.k==='av'||J)A.f=t=>{const k=J?t:ease(t);B.x=x0+(x1-x0)*k;B.z=z0+(z1-z0)*k;B.y=y0+(y1-y0)*k+Math.sin(t*Math.PI)*(J?.55:.05);B.walk=Math.sin(t*Math.PI*2)};
 else if(e.k==='re')A.f=t=>{B.arm=Math.sin(t*Math.PI);if(e.res==='ok')W.taken[e.x+','+e.z]=t};
 else if(e.k==='en')A.f=t=>{B.arm=Math.sin(t*Math.PI)*1.1;B.globo=t<1?1:0};else return;
 if(e.res==='cae'){const f=A.f;A.dur=dur*2.4;A.f=t=>{f(Math.min(1,t*2.4));const q=Math.max(0,t-.4)/.6;B.y-=q*q*7;B.sc=1-q*.35;B.mood='sad'}}
 B.an=A}
// Mazorca de cacao en su mata
function mazorca(m,c,s,gus,redonda){const p=(n,q,k,e=0)=>DB.put(n,M.mul(m,q),k,e);p('cyl',M.t(0,.3,0,0,0,0,.07,.6),C.wood);for(let i=0;i<4;i++)p('ball',M.mul(M.t(0,.6,0,i*1.57,1.1),M.t(0,.24,0,0,0,0,.2,.5,.05)),C.hoja);for(const q of[-1,1]){p('ball',M.t(q*.17,.34,.1,0,0,q*.25,redonda?.27*s:.2*s,redonda?.27*s:.36*s,redonda?.27*s:.2*s),c,.15);p('cyl',M.t(q*.13,.54,.08,0,0,q*.4,.03,.12),C.wood)}
 if(gus)for(let i=0;i<5;i++)p('ball',M.t(.17+(i-2)*.075,.5+Math.sin(gus*4+i*1.2)*.03+(i===4?.06:0),.24,0,0,0,i===4?.13:.1),i===4?C.pink:C.w,.25)}
function cuadro(dt,time){DB.clear();const g=(x,y,z,s,c,a,h=s)=>DB.put('quad',M.t(x,y,z,0,0,0,s,h,s),c,a),S=W.S,CC=CAN();
 for(const B of W.bots){const A=B.an;if(A){A.t=Math.min(1,A.t+dt/A.dur);A.f(A.t);if(A.t>=1){B.an=null;B.walk=B.arm=B.nod=B.globo=0}}}
 for(let i=0;i<2;i++)W.br[i]+=((S.open[i]?1:S.giro[i]*.45)-W.br[i])*Math.min(1,dt*9);
 for(const[X,Z,y,c,h]of W.bri){const b=W.br[c],yy=y-.07-(1-b)*1.1,q=h?0:Math.PI/2,m=M.t(X,yy,Z,q);if(b>.02)for(let i=0;i<4;i++)DB.put('box',M.mul(m,M.t((i-1.5)*.25,0,0,0,0,0,.21,.12,.92*b)),i%2?C.wood:C.wood.map(k=>k*1.35));for(const s of[-1,1])for(const e of[-1,1])DB.put('ball',M.t(X+s*.44,y-.02,Z+e*.44,0,0,0,.13),CC[c],.55)}
 for(const[X,y,Z,c,h,inv]of W.rej){const b=inv?1-W.br[c]:W.br[c],m=M.t(X,y-b*1.36,Z,h.enX?-Math.PI/2:0),an=h.b-h.a,me=(h.a+h.b)/2,k=Math.round(an*4.5);for(let i=0;i<k;i++)DB.put('cyl',M.mul(m,M.t(h.a+(i+.5)*an/k,.75,0,0,0,0,.09,1.5)),inv?C.w:C.wood);for(const q of[.35,1.2])DB.put('box',M.mul(m,M.t(me,q,0,0,0,0,an,.14,.13)),CC[c],.4)}
 for(const[X,y,Z,c]of W.cas){const b=W.br[c];DB.put('cyl',M.t(X,y+.03,Z,0,0,0,.94,.05),CC[c],.35);const m=M.t(X-.36,y,Z-.36);DB.put('box',M.mul(m,M.t(0,.28,0,0,0,0,.22,.56,.22)),C.dk);DB.put('box',M.mul(m,M.t(0,.42,.12,0,0,0,.12,.12,.03)),b>.5?C.gr:C.R,.9);const p=M.mul(m,M.t(0,.56,0,0,0,(b-.5)*-1.4));DB.put('cyl',M.mul(p,M.t(0,.18,0,0,0,0,.05,.36)),C.st);DB.put('ball',M.mul(p,M.t(0,.38,0,0,0,0,.13)),CC[c],.5)}
 for(const[X,y,Z]of W.pol){DB.put('cyl',M.t(X,y+.03,Z,0,0,0,.94,.05),C.wood);DB.put('cyl',M.t(X-.34,y+.5,Z-.34,0,0,0,.12,1),C.wood);DB.put('ring',M.t(X-.34,y+.95,Z-.22,S.bal&&S.bal.mov?0:0,Math.PI/2,S.bal?S.bal.x*3:0,.5,1.4,.5),C.st);DB.put('ball',M.t(X-.34,y+.95,Z-.22,0,0,0,.12),C.yel,.4)}
 // manivelas: tantas bolitas como vueltas pide; se prenden al girar
 for(const[X,y,Z,c,N]of W.man){const u=c===2?S.bal.u&&Math.max(0,...S.hilos.flat().filter(q=>q.en==='l').map(q=>q.v/N))||0:S.giro[c],k=Math.round(u*N),col=c===2?C.w:CC[c],w=W.gm||(W.gm={}),id=X+','+Z;w[id]=(w[id]||0)+(u*N*Math.PI*2-(w[id]||0))*Math.min(1,dt*10);DB.put('cyl',M.t(X,y+.03,Z,0,0,0,.8,.05),c===2?C.wood:col,.3);
  for(let i=0;i<N;i++){const a=i/N*6.283,on=i<k;DB.put('ball',M.t(X+Math.sin(a)*.43,y+.07,Z-Math.cos(a)*.43,0,0,0,on?.13:.09),on?C.gr:C.dk,on?.9:0)}
  DB.put('cyl',M.t(X-.34,y+.4,Z-.34,0,0,0,.12,.8),C.wood);const m=M.t(X-.34,y+.82,Z-.24,0,0,-w[id]);DB.put('ring',M.mul(m,M.t(0,0,0,0,Math.PI/2,0,.52,1.4,.52)),c===2?C.st:col,.25);for(const r of[0,Math.PI/2])DB.put('box',M.mul(m,M.t(0,0,0,0,0,r,.46,.05,.05)),C.st);DB.put('ball',M.mul(m,M.t(.22,0,.08,0,0,0,.13)),C.red)}
 if(S.bal&&(S.L.vt||S.L.tar)){const B=S.bal,X=W.X(B.x),Z=W.Z(B.z),y=B.y,put=(n,q,c,e)=>DB.put(n,q,c,e),[a,c]=B.m;put('box',M.t(X,y-.07,Z,0,0,0,.94,.14,.94),C.red);for(const p of[-1,1]){put('box',M.t(X,y+.14,Z+p*.45,0,0,0,.94,.06,.05),C.yel);for(const q of[-1,1])put('box',M.t(X+p*.44,y+.7,Z+q*.44,0,0,0,.05,1.45,.05),C.w)}put('box',M.t(X,y+1.45,Z,0,0,0,1,.1,1),C.red);put('box',M.t(X,y+1.7,Z,0,0,0,.07,.44,.07),C.st);
  const A=[W.X(a[0])-.75,a[2]+1.9],D=[W.X(c[0])+.75,c[2]+1.9],lx=D[0]-A[0],k=(c[2]-a[2])/(c[0]-a[0]),y0=a[2]+1.9,at=x=>y0+(x-W.X(a[0]))*k,xm=(A[0]+D[0])/2;put('cyl',M.t(xm,at(xm),Z,0,0,Math.PI/2+Math.atan(k),.05,lx*Math.hypot(1,k)),C.dk);for(const[x,h]of[[A[0],a[2]],[D[0],c[2]]]){put('cyl',M.t(x,(at(x)+h)/2-.05,Z-.55,0,0,0,.14,at(x)-h+.3),C.st);put('box',M.t(x,at(x)+.02,Z-.28,0,0,0,.12,.1,.7),C.st)}}
 else if(S.bal){const B=S.bal,X=W.X(B.x),Z=W.Z(B.z),y=B.y;for(let i=0;i<5;i++)DB.put('cyl',M.t(X,y-.1,Z+(i-2)*.2,0,0,Math.PI/2,.2,1),i%2?C.wood:C.totora);for(const q of[-1,1])DB.put('box',M.t(X+q*.36,y+.0,Z,0,0,0,.07,.05,.96),C.dk);
  const[a,c]=B.m,x0=W.X(a[0])-.5,x1=W.X(c[0])+.5;DB.put('cyl',M.t((x0+x1)/2,y+.02,Z-.46,0,0,Math.PI/2,.035,x1-x0),C.w)}
 for(const[X,y,Z,c]of W.pan){const on=S.open[c];DB.put('cyl',M.t(X,y+.03,Z,0,0,0,.84,.08),C.st);DB.put('cyl',M.t(X,y+(on?.05:.09),Z,0,0,0,.62,.09),CC[c],on?.9:.4);g(X,y+.2,Z,.75,CC[c],on?.5:.2)}
 // bloques de hielo
 for(const[X,y,Z,x,z,r]of W.hie)if(!S.roto.has(clave(x,z))){const a=[.42,.78,.98],b=[.72,.92,1];DB.put('box',M.t(X,y+.5,Z,r*.5,0,0,.72,1,.72),a,.25);DB.put('box',M.t(X+.1,y+1.05,Z-.05,r*3,.1,.08,.5,.5,.5),b,.3);DB.put('box',M.t(X-.22,y+.3,Z+.24,r*5,0,.1,.4,.6,.36),b,.3)}
 for(const[X,y,Z,id,t]of W.fru){const k=W.taken[id];if(k>=1||k===undefined&&S.got.has(id))continue;const s=k===undefined?1:1-k*.6,mad='bW'.includes(t);mazorca(M.t(X,y+(k||0)*.9,Z,0,0,0,s),mad?S.L.logica?S.L.agua?[1,.82,.12]:[1,.42,.2]:[1,.72,.08]:[.22,.62,.16],mad?1:.8,'WU'.includes(t)?time:0,S.L.logica)}
 for(const[X,y,Z,r]of W.lav)for(let i=0;i<3;i++){const u=calm?.5:(time*.5+r+i*.37)%1,a=r*6+i*2.1;DB.put('ball',M.t(X+Math.sin(a)*.26,y-.1+u*.16,Z+Math.cos(a)*.26,0,0,0,.24*Math.sin(u*Math.PI)+.03),i%2?hex('#ffc52e'):hex('#ff8a2a'),.9)}
 for(const[X,y,Z,r]of W.cai){const u=calm?0:Math.sin(time*1.3+r*6)*.03,p=(n,x,h,z,c,...s)=>DB.put(n,M.t(X+x,y+h+u-.27,Z+z,0,0,0,...s),c),v=[.2,.42,.2],o=[.14,.32,.16];p('soft',.18,.06,0,v,.5,.22,.42);p('soft',-.2,.03,0,v,.5,.14,.3);for(const q of[-1,1]){p('ball',.1,.2,q*.13,v,.15,.15,.15);p('ball',.05,.23,q*.14,C.yel,.08);p('ball',-.42,.11,q*.06,o,.06);for(let i=0;i<3;i++)p('cone',-.36+i*.13,.02,q*.16,C.w,.05,.08,.05)}for(let i=0;i<3;i++)p('cone',.12+i*.13,.2,0,o,.1,.12,.1)}
 // viento: rayas blancas, más rápidas mientras más sopla
 if(S.viento&&!calm){const v=S.viento,n=Math.round(v/3);W.vx=(W.vx||0)+dt*v*.22;for(let i=0;i<n;i++){const a=rnd(i,3)*W.nx*1.6,x=((a+W.vx*(.8+rnd(i,7)*.5))%(W.nx*1.6))-W.nx*.8,h=1+rnd(i,5)*2.2,z=(rnd(i,9)-.5)*W.nz*1.1;DB.put('ball',M.t(x,h+Math.sin(x*1.3+i)*.12,z,0,0,0,.25+v*.022,.035,.035),v>=S.L.tar?C.am:C.w,.8)}}
 // lo que acaba de medir cada sensor: un haz hasta la casilla y un aro (amarillo = sí)
 W.med=W.med.filter(q=>(q.t-=dt)>0);for(const q of W.med){const B=W.bots[q.i],c=q.si?C.yel:C.st,k=q.t/.6;for(let j=1;j<5;j++)DB.put('ball',M.t(B.x+(q.X-B.x)*j/5,B.y+.5+(q.y+.15-B.y-.5)*j/5,B.z+(q.Z-B.z)*j/5,0,0,0,.09),c,.9);DB.put('ring',M.t(q.X,q.y+.12,q.Z,0,0,0,.95-k*.2,.8,.95-k*.2),c,.9);if(q.si)g(q.X,q.y+.2,q.Z,1,C.yel,.5*k)}
 // cuerda entre los dos
 if(S.L.cuerda){const[a,b]=W.bots,d=Math.hypot(a.x-b.x,a.z-b.z),n=22,t=d>S.L.cuerda-.25,f=Math.max(0,S.L.cuerda-d)*.16;for(let i=1;i<n;i++){const u=i/n;DB.put('ball',M.t(a.x+(b.x-a.x)*u,a.y+.3+(b.y-a.y)*u-Math.sin(u*Math.PI)*f,a.z+(b.z-a.z)*u,0,0,0,.085),t?C.red:i%2?C.am:C.w,.25)}}
 for(const[X,y,Z,id]of W.bats){let k=W.taken[id],s=1,up=0;if(k>=1||k===undefined&&S.got.has(id))continue;if(k!==undefined){s=1-k*.6;up=k*.9}const m=M.t(X,y+.36+up+(calm?0:Math.sin(time*2.4+X)*.05),Z,calm?0:time*1.6,0,.22,s);
  DB.put('cyl',M.mul(m,M.t(0,0,0,0,0,0,.24,.36)),C.bat,.15);DB.put('cyl',M.mul(m,M.t(0,.1,0,0,0,0,.25,.13)),C.dk);DB.put('cyl',M.mul(m,M.t(0,.2,0,0,0,0,.1,.07)),C.st);DB.put('box',M.mul(m,M.t(0,-.05,.115,0,0,0,.05,.13,.03)),C.w,.6);DB.put('box',M.mul(m,M.t(0,-.05,.115,0,0,0,.13,.05,.03)),C.w,.6);g(X,y+.36,Z,.6,C.gr,.3)}
 for(const[X,y,Z,i]of W.goals){const b=calm?.3:time*.45%1,c=i?C.cy:C.am;for(let j=0;j<2;j++){const q=(b+j*.5)%1;DB.put('ring',M.t(X,y+.1+q*.8,Z,0,0,0,.8-q*.3,.5,.8-q*.3),i?C.sis:C.red,.9)}g(X,y+.55,Z,.8,c,.25,1.4)}
 for(const l of W.llam)llama(DB,M.t(l[0],l[1],l[2],l[3]),time+l[0]);
 if(W.capi){const c=W.capi;if(S.cap&&c.k<1)c.k=Math.min(1,c.k+dt*2.2);if(c.k<1)capibara(DB,M.t(c.x,c.y+Math.sin(c.k*Math.PI)*.5-c.k*c.k*2,c.z-c.k*1.3,c.k>0?Math.PI:-Math.PI/2,0,0,1-c.k*.5),time)}
 W.bots.forEach((B,i)=>{const t=time+i*1.7,bl=!calm&&t%3.4<.13?.12:1,o={walk:B.walk,arm:B.arm,nod:B.nod||0,blink:bl,bob:calm?0:Math.sin(t*2.6)*.012,look:!B.walk&&!calm?Math.sin(t*.7)*.16:0,sad:B.mood==='sad',happy:B.mood==='happy'};let y=B.y;
  if(W.decor&&!calm){const w=Math.max(0,Math.sin(t*.8));o.wave=w>.2?2.3+Math.sin(t*9)*.35:0}if(B.mood==='happy'&&!calm){y+=Math.abs(Math.sin(t*7))*.2;o.arm=1.2}
  if(B.sc>.66)kipu(DB,g,M.t(B.x,y,B.z,B.a,0,0,B.sc*.8),o,i);if(B.globoT>0)B.globoT-=dt;if(B.globo||B.globoT>0)for(let j=0;j<3;j++)DB.put('ring',M.t(B.x,y+1.15,B.z,0,0,0,.4+j*.35+Math.sin(time*9)*.1,.4,.4+j*.35),C.cy,.9)});
 W.parts=W.parts.filter(p=>(p.l-=dt)>0);for(const p of W.parts){p.v[1]-=p.g*dt;for(let i=0;i<3;i++)p.p[i]+=p.v[i]*dt;const k=p.l/p.L;DB.put(p.m,M.t(...p.p,p.r?p.r+time*5:0,p.r?time*7:0,0,p.s*(p.r?1:.4+k),p.r?p.s*.25:p.s*k),p.c,.2)}
 DB.up(R.dy);render(W.L.th,W.lights,W.R+3.2,time)}
