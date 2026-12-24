"use strict";
// ===== Paisajes: lo que rodea a cada nivel. Cada región tiene lo suyo: volcanes en la Sierra, mar y manglar en la Costa, copas gigantes en la Amazonía =====
TH.manglar={...TH.costa,sky:hex('#2f9fd0'),hor:hex('#d3efe6'),cap:hex('#9fbf5c'),cap2:hex('#93b352'),soil:hex('#7a5b3e'),und:hex('#5b432f'),leaf:hex('#2f8a4a')};
TH.copas={...TH.selva,sky:hex('#3f9fd0'),hor:hex('#dff3dc'),cap:hex('#c08a4e'),cap2:hex('#b27d43'),soil:hex('#7d5230'),und:hex('#2f7d38'),leaf:hex('#2f8f3c'),copas:1};
TH.tayos={...TH.selva,sky:hex('#4b4aa8'),hor:hex('#f3c3b4'),sea:hex('#eadcf2'),mt:hex('#6a5a96'),mt2:hex('#5a6f8a'),cap:hex('#8f8bb0'),cap2:hex('#8580a6'),soil:hex('#4d4668'),und:hex('#3b3554'),sun:hex('#ffd9b0'),amb:hex('#b0a4e0'),gnd:hex('#5a5078'),leaf:hex('#2f8a6a'),nub:[1.05,.93,1.04],nub2:[.5,.42,.74]};
const VERDES=['#2f8a3c','#3c9a44','#267a3a','#4aa548','#1f6f3a'].map(hex),pon=(n,x,y,z,sx,sy,sz,c,e=0,g=0,rx=0,rz=0)=>SB.put(n,M.t(x,y,z,g,rx,rz,sx,sy,sz),typeof c==='string'?col(c):c,e);
// Punto detrás de la isla vista desde la cámara: a en radianes (0 = justo al fondo), d distancia al centro
const fondo=(a,d)=>{const q=.5+Math.PI+a;return[Math.sin(q)*d,Math.cos(q)*d]};
// Copa de árbol: varias bolas de hojas, más claras arriba
function copa(x,y,z,s,k){const c=VERDES[k%5];pon('bola',x,y,z,2.1*s,1.1*s,2*s,c);for(let i=0;i<4;i++){const a=i*1.6+k,r=.72*s;pon('bolita',x+Math.sin(a)*r,y+(.12+(i%2)*.16)*s,z+Math.cos(a)*r,(1.15+rnd(i,k)*.35)*s,.85*s,1.15*s,c.map(q=>q*(i%2?1.32:.86)))}pon('bolita',x+.1*s,y+.48*s,z,1.1*s,.65*s,1.05*s,c.map(q=>q*1.5))}
// Árbol gigante: el tronco nace debajo de las nubes. y es la altura de la copa
function gigante(x,y,z,s,k){const t=col(k%2?'#8a6a4a':'#a58a68');pon('cil',x,y-4,z,.5*s,8,.5*s,t);for(let i=0;i<3;i++){const a=i*2.1+k;pon('cil',x+Math.sin(a)*.42*s,y-.45*s,z+Math.cos(a)*.42*s,.17*s,1.3*s,.17*s,t,0,a,.7)}
 copa(x,y,z,s,k);copa(x+.95*s,y-.35*s,z+.35*s,.6*s,k+1);copa(x-.9*s,y-.2*s,z-.3*s,.65*s,k+2);
 for(let i=0;i<5;i++){const a=i*1.3+k,h=(.9+rnd(i,k)*1.3)*s,X=x+Math.sin(a)*.95*s,Z=z+Math.cos(a)*.95*s;pon('cubo',X,y-.3*s-h/2,Z,.035,h,.035,VERDES[2]);pon('bolita',X,y-.3*s-h,Z,.13,.16,.13,i%2?C.pink:VERDES[3])}}
// Un mar de copas que se asoma entre las nubes, y gigantes al fondo
function selvaAlta(r,n=30){for(let i=0;i<n;i++){const a=i*2.399,d=r+2.1+Math.sqrt(i)*1.55,x=Math.sin(a)*d*1.12,z=Math.cos(a)*d;copa(x,-1.5-rnd(i,4)*1.1-(z>0?.7:0),z,1.05+rnd(i,6)*.75,i)}
 [[-.95,3.9,.9,1.2],[-.5,4.9,.9,1.45],[.1,5.2,.7,1.5],[.62,4.6,.9,1.3],[1.15,4.4,.9,1.15]].forEach(([a,d,y,s],i)=>{const[x,z]=fondo(a,r+d);gigante(x,y,z,s,i)})}
// Volcán que sale de las nubes. nieve: glaciar; hu: echa humo; la: con lava
function cerro(x,z,s,o={}){const q=W.R0+4.6+s*1.5,l=Math.hypot(x,z);if(l>q){x*=q/l;z*=q/l}const h=7*s,b=-.5+s*.55-h;// la cima queda dentro de la pantalla
 pon('con',x,b+h/2,z,8.4*s,h,8.4*s,o.c||'#7d8ca6');for(let i=0;i<5;i++){const a=i*1.26+s;pon('con',x+Math.sin(a)*2.5*s,b+h*.2,z+Math.cos(a)*2.5*s,4.2*s,h*.46,4.2*s,col(o.c||'#7d8ca6').map(q=>q*(.85+(i%2)*.2)),0,a)}
 if(o.nieve){pon('con',x,b+h*.81,z,3.95*s,h*.43,3.95*s,C.w,0,.3);for(let i=0;i<9;i++){const a=i*.698;pon('bola',x+Math.sin(a)*1.62*s,b+(.6-(i%2)*.05)*h,z+Math.cos(a)*1.62*s,1.25*s,(1.1+(i%3)*.3)*s,.7*s,C.w,0,a,-.45)}}
 else pon('cil',x,b+h*.93,z,.62*s,.16*s,.62*s,'#4a3c3c');
 if(o.la){pon('bola',x,b+h*.95,z,.6*s,.26*s,.6*s,'#ff7a2a',.95);for(let i=0;i<4;i++){const a=i*1.15-1.1;for(let j=0;j<5;j++){const u=.16+j*.12;pon('bola',x+Math.sin(a+Math.sin(j*2+i)*.12)*4.2*s*u,b+h*(1-u)+.05,z+Math.cos(a+Math.sin(j*2+i)*.12)*4.2*s*u,.26*s,.62*s,.26*s,j%2?'#ff6a1f':'#ff9a2a',.85,a,-.5)}}}
 if(o.hu)W.humo.push([x,b+h*.99,z,s,o.la])}
// Charco de mar entre las nubes, con su espuma
function marcito(x,y,z,s){pon('cyl',x,y,z,3.9*s,.1,2.8*s,'#45c4c8',.12);pon('cyl',x+.1*s,y+.02,z,3*s,.1,2*s,'#2a9fcb',.12);for(let i=0;i<4;i++)pon('soft',x+Math.sin(i*2.3)*.95*s,y+.06,z+Math.cos(i*2.3)*.6*s,.5*s,.03,.06*s,C.w,.4);for(let i=0;i<16;i++){const a=i*.393+.2,k=i+Math.round(x*3);nube(x+Math.sin(a)*2.02*s,y-.2-rnd(i,k)*.12,z+Math.cos(a)*1.48*s,(.3+rnd(k,i)*.16)*s,4,k)}}
// Mangle: raíces como patas de araña
function mangle(b,m,s=1){const p=(n,q,c)=>b.put(n,M.mul(m,q),c);for(let i=0;i<6;i++){const a=i*1.047;p('cyl',M.t(Math.sin(a)*.2*s,.2*s,Math.cos(a)*.2*s,a,-.75,0,.055*s,.56*s),C.wood)}p('cyl',M.t(0,.55*s,0,0,0,0,.13*s,.5*s),C.wood);for(let i=0;i<4;i++){const a=i*1.57;p('ball',M.t(Math.sin(a)*.24*s,(.88+(i%2)*.1)*s,Math.cos(a)*.24*s,0,0,0,.56*s,.36*s,.56*s),VERDES[i%3])}p('ball',M.t(0,1.1*s,0,0,0,0,.52*s,.34*s,.5*s),VERDES[3].map(q=>q*1.25))}
// Casa de caña sobre palos
function palafito(x,y,z,g,s=1){const m=M.t(x,y,z,g,0,0,s),p=(n,q,c,e)=>SB.put(n,M.mul(m,q),typeof c==='string'?col(c):c,e);for(const a of[-.4,.4])for(const b of[-.3,.3])p('cyl',M.t(a,.25,b,0,0,0,.07,.9),C.wood);p('box',M.t(0,.62,0,0,0,0,1.15,.08,.95),C.ll2);p('box',M.t(-.05,.95,-.06,0,0,0,.8,.6,.62),'#d9b878');for(let i=0;i<5;i++)p('box',M.t(-.4+i*.175,.95,.26,0,0,0,.03,.58,.02),'#a9854e');p('box',M.t(.05,.86,.265,0,0,0,.2,.42,.03),C.wood);p('roof',M.t(-.05,1.45,-.04,Math.PI/4,0,0,1.25,.5,1.15),'#b08a4a')}
function rocaCristal(x,z,h,s,k){// columna de piedra que sale de las nubes, con cristales que brillan
 for(let i=0;i<4;i++)pon('rock',x+(rnd(i,k)-.5)*.3*s,h-(i+.5)*1.5*s,z+(rnd(k,i)-.5)*.3*s,(1.25+i*.28)*s,1.9*s,(1.2+i*.28)*s,i%2?'#5a5278':'#665d86',0,k+i);const K=['#62f0ff','#ff8ad8','#b28bff'][k%3];for(let i=0;i<5;i++){const a=i*1.26+k;pon('con',x+Math.sin(a)*.3*s,h+.32*s,z+Math.cos(a)*.3*s,.2*s,(.6+(i%3)*.3)*s,.2*s,K,.75,a,.35)}}
const vive=(f,x,y,z,g=0,s=1)=>W.viv.push({f,x,y,z,g,s});
// Pequeña isla con algo encima
function pedazo(x,y,z,s,T){pon('soft',x,y,z,2.2*s,.45*s,1.9*s,T.cap2,0,x);pon('under',x,y-.8*s,z,2.1*s,1.6*s,1.8*s,T.und,0,x);return y+.2*s}
const PAISAJE={
 // ---- Sierra
 paramo(r,T){let[x,z]=fondo(-.42,r+8);cerro(x,z,.85,{nieve:1});[x,z]=fondo(.55,r+9);cerro(x,z,.62,{c:'#7f8b5e'});for(const[a,d,k]of[[-1.15,3.4,0],[1.05,3.6,1],[2.3,4.6,2],[-2.3,4.8,3]]){[x,z]=fondo(a,r+d);const y=pedazo(x,-1.1-k*.25,z,1.05,T);for(let i=0;i<3;i++)frai(SB,M.t(x+Math.sin(i*2.1+k)*.6,y,z+Math.cos(i*2.1+k)*.5,i,0,0,.85+.2*(i%2)));if(k<2){pon('cil',x+.1,y+.02,z+.1,.7,.04,.5,C.agua2,.25);vive(k?'conejo':'llama',x-.25,y,z+.45,.6,.75)}}[x,z]=fondo(0,r+4.5);vive('condor',x,1.6,z,0,1.3)},
 lago(r,T){let[x,z]=fondo(-.35,r+8.5);cerro(x,z,.8,{c:'#5f8a58'});[x,z]=fondo(.6,r+9.5);cerro(x,z,.75,{nieve:1});orillas(r,T,k=>k?'colibri':'llama')},
 quito(r,T){let[x,z]=fondo(-.55,r+8);cerro(x,z,.85,{c:'#6f7f55'});[x,z]=fondo(.25,r+9.5);cerro(x,z,.95,{nieve:1});// teleférico
  const A=fondo(-1.05,r+3.2),B=fondo(.75,r+4.4);W.cable=[[A[0],1.1,A[1]],[B[0],3,B[1]]];for(const[p,y]of[[A,1.1],[B,3]]){const q=pedazo(p[0],-1,p[1],1,T);pon('cil',p[0],(y+q)/2,p[1],.16,y-q,.16,C.st);pon('cubo',p[0],y,p[1],.7,.1,.14,C.st);house(SB,M.t(p[0]+.65,q,p[1]+.1,.4,0,0,.7),y|0)}orillas(r,T,()=>'llama',2)},
 nevado(r,T){let[x,z]=fondo(-.35,r+7);cerro(x,z,1.12,{nieve:1,hu:1});[x,z]=fondo(.6,r+9.5);cerro(x,z,.7,{nieve:1});orillas(r,T,k=>k?'venado':'llama')},
 banos(r,T){let[x,z]=fondo(-.3,r+6.8);cerro(x,z,1.02,{c:'#5d5358',la:1,hu:1});for(const[a,d,h]of[[.45,4.6,2.2],[.85,3.9,1.5]]){[x,z]=fondo(a,r+d);for(let i=0;i<3;i++)pon('rock',x+(i-1)*.7,h-1.9-(i%2)*.5,z-.35,1.5,4.6,1.2,i%2?'#4f6a4a':'#5b7352',0,i);copa(x-.6,h+.35,z-.4,.5,1);copa(x+.65,h+.2,z-.4,.45,3);W.cas2.push([x,h,z+.28,.55,h+3.2])}orillas(r,T,k=>k?'cuy':'colibri')},
 riel(r,T){const[a,b]=fondo(-.35,r+8);cerro(a,b,1.15,{nieve:1});ADORNO.riel(r);orillas(r,T,k=>k?'vicuna':'oveja')},
 cuenca(r,T){ADORNO.cuenca(r);const[x,z]=fondo(.35,r+9);cerro(x,z,.6,{c:'#6d8f58'});orillas(r,T,()=>'venado')},
 // ---- Costa
 costa(r,T){costero(r,T);let[x,z]=fondo(.75,r+3.6);const y=pedazo(x,-.7,z,1.35,T);for(let i=0;i<3;i++)palma(SB,M.t(x+Math.sin(i*2.1)*.7,y,z+Math.cos(i*2.1)*.6,i*2),1.3+i*.25);vive('garza',x,y,z+.6,.5,.9);vive('iguana',x+.5,y,z+.8,-.4,.8)},
 manglar(r,T){for(const[a,d,s,k]of[[-.95,3.6,1.1,0],[.05,5,1.35,1],[1,3.8,1.1,2],[2.35,4.4,.9,3],[-2.3,4.4,.9,4]]){const[x,z]=fondo(a,r+d),y=-.95-(k>2?.7:0);marcito(x,y,z,s);for(let i=0;i<5;i++){const b=i*1.26+k;mangle(SB,M.t(x+Math.sin(b)*1.05*s,y,z+Math.cos(b)*.72*s,b),1+.35*rnd(i,k))}if(k===1)palafito(x,y,z,.4,1.25);if(k===0||k===2){W.botes.push([x,y+.1,z+.1,k]);vive(k?'garza':'pelicano',x+.95*s,y+.05,z+.85*s,.5,.95)}}{const[x,z]=fondo(-.45,r+6);selvita(x,z,4);const[u,w]=fondo(.55,r+7);selvita(u,w,5)}vive('guacamayo',0,2.4,-r*.6,0,1)},
 puerto(r,T){costero(r,T);ADORNO.puerto(r)},
 playa(r,T){costero(r,T);const[x,z]=fondo(.8,r+3.6),y=pedazo(x,-.7,z,1.3,T);palma(SB,M.t(x-.6,y,z-.2,1),1.5);palma(SB,M.t(x+.7,y,z-.3,4),1.2);[['#ef5f8f',-.2,.5],['#2f8bff',.55,.45]].forEach(([k,a,b])=>{pon('cil',x+a,y+.45,z+b,.05,.9,.05,C.w);pon('con',x+a,y+.95,z+b,1,.32,1,k);pon('box',x+a+.25,y+.08,z+b+.1,.25,.08,.6,C.w)});vive('piquero',x+.1,y,z+.1,.4,.9);vive('cangrejo',x-.6,y,z+.75,.3,.8)},
 islas(r,T){ADORNO.islas(r);let[x,z]=fondo(-.3,r+8);cerro(x,z,.62,{c:'#4f474c',hu:1,la:1});[x,z]=fondo(.62,r+4.4);marcito(x,-.9,z,1.2);W.viv.push({f:'ballena',x,y:-1,z,g:.6,s:.8});vive('piquero',-r*.9-1.3,-.25,-r*.5-.2,.5,.8);vive('iguana',r*.62+.5,-.25,-r*.8-1,.2,.8)},
 // ---- Amazonía
 selva(r,T){selvaAlta(r);const[x,z]=fondo(-.15,r+3.5);vive('guacamayo',x,1.2,z,0,1.1);vive('tucan',...encima(1.15,4.4,.9,1.15,r),-.3,1);vive('mono',...encima(-.95,3.9,.9,1.2,r),.4,1.1)},
 copas(r,T){selvaAlta(r,38);const[x,z]=fondo(.2,r+3);vive('guacamayo',x,2,z,0,1.2);vive('mono',...encima(-.95,3.9,.9,1.2,r),.4,1.25);vive('papagayo',...encima(.62,4.6,.9,1.3,r),-.1,1.2);vive('mono',...encima(1.15,4.4,.9,1.15,r),-.4,1.1);// torre de observación y puente colgante
  const[a,b]=fondo(-.5,r+5.6),[c,d]=fondo(-.95,r+4.2),n=14;for(let i=0;i<=n;i++){const u=i/n,X=a+(c-a)*u,Z=b+(d-b)*u,Y=2-.6*u-Math.sin(u*Math.PI)*.7,g=Math.atan2(c-a,d-b);pon('cubo',X,Y,Z,.6,.07,.17,i%2?C.wood:C.ll2,0,g);for(const s of[-1,1])pon('bolita',X+Math.cos(g)*.3*s,Y+.42,Z-Math.sin(g)*.3*s,.08,.08,.2,C.ll2,0,g)}},
 tayos(r,T){let[x,z]=fondo(.5,r+9);cerro(x,z,.95,{nieve:1,hu:1,la:1});// boca de la cueva
  const[a,b]=fondo(-.5,r+4);for(let i=0;i<9;i++){const t=(i/8)*Math.PI,X=Math.cos(t)*2.5,Y=Math.sin(t)*2.3-2;pon('rock',a+X*.88,Y,b-X*.48,1.75+(i%3)*.3,1.8,1.6,i%2?'#544c72':'#635a82',0,i);if(i>0&&i<8)copa(a+X*.95,Y+.75,b-X*.5,.42,i)}pon('bola',a-.3,-1.3,b-.75,3.6,4,1.2,'#1f1838',.2);for(let i=0;i<6;i++)pon('con',a+(i-2.5)*.55*.88,-.1-Math.abs(i-2.5)*.2,b-(i-2.5)*.55*.48,.24,.85+(i%2)*.4,.24,'#7a7198',0,0,Math.PI);
  [[-1.1,3.4,.4,.8],[1.05,3.6,.6,.9],[.1,4.4,.1,.7],[2.3,4,-1,.9],[-2.2,4.2,-1.1,.9]].forEach(([q,d,h,s],i)=>{const[X,Z]=fondo(q,r+d);rocaCristal(X,Z,h,s,i)});for(let i=0;i<12;i++){const q=i*2.399,d=r+3+Math.sqrt(i)*1.7;copa(Math.sin(q)*d*1.15,-2.6-rnd(i,3),Math.cos(q)*d,1+rnd(i,2)*.6,i)}
  vive('tayo',a,.6,b+1,0,1);vive('tayo',a+1,1.2,b+.5,0,.85);vive('danta',...fondoY(1.55,3.6,r,T),-.5,1)}};
PAISAJE.bosque=PAISAJE.paramo;PAISAJE.noche=PAISAJE.nevado;
const encima=(a,d,y,s,r)=>{const[x,z]=fondo(a,r+d);return[x+.12*s,y+.78*s,z+.25*s]},fondoY=(a,d,r,T)=>{const[x,z]=fondo(a,r+d);return[x,pedazo(x,-1,z,1.05,T),z+.15]};
const selvita=(x,z,k)=>{for(let i=0;i<5;i++)copa(x+Math.sin(i*2.4+k)*1.3,-1-rnd(i,k)*.7,z+Math.cos(i*2.4+k)*.9,.75+rnd(k,i)*.35,i+k)};
// Pedacitos de montaña a los lados, con un animal en cada uno
function orillas(r,T,f,n=3){[[1.15,3.6],[-1.2,3.8],[2.4,4.6]].slice(0,n).forEach(([a,d],k)=>{const[x,z]=fondo(a,r+d),y=pedazo(x,-1.05-k*.4,z,1.05,T);if(T===TH.lago)totora(SB,M.t(x-.6,y,z-.2,0));else tree(SB,M.t(x-.55,y,z-.25,k),T,1);tree(SB,M.t(x+.6,y,z-.35,k+1),T,.75);if(k<2)vive(f(k),x+.05,y,z+.35,.5-k*.7,.8)})}
// Mar con botes y una ballena
function costero(r,T){[[-.75,4.6,1.5,0],[.12,6.2,1.7,1],[-2.2,4.8,1.1,2]].forEach(([a,d,s,k])=>{const[x,z]=fondo(a,r+d),y=-.95-(k>1?.8:0);marcito(x,y,z,s);if(k!==1)W.botes.push([x+.3,y+.12,z,k]);else W.viv.push({f:'ballena',x,y:y-.15,z,g:.7,s:.8})});const[x,z]=fondo(-.2,r+3);vive('gaviota',x,1.7,z,0,.9)}
// Lo que se mueve en el paisaje
function pintarPaisaje(time){const p=(n,x,y,z,sx,sy,sz,c,e=0,g=0,rx=0,rz=0)=>DB.put(n,M.t(x,y,z,g,rx,rz,sx,sy,sz),typeof c==='string'?col(c):c,e);LIG=LIGERO;
 W.viv.forEach((a,i)=>FAUNA[a.f](DB,M.t(a.x,a.y,a.z,a.g,0,0,a.s),time+i*1.7));LIG=null;
 for(const[x,y,z,s,la]of W.humo){for(let i=0;i<7;i++){const u=calm?i/7:(time*.09+i/7)%1;p('bola',x+u*u*1.9*s,y+u*2.3*s,z,(.45+u*1.25)*s*Math.min(1,(1-u)*3),(.4+u*.9)*s*Math.min(1,(1-u)*3),(.45+u*1.1)*s*Math.min(1,(1-u)*3),la?[.62-.0*u+u*.25,.58+u*.27,.6+u*.27]:C.w,.3)}if(la&&!calm)for(let i=0;i<6;i++){const u=(time*.42+i*.17)%1,a=i*2.4;p('bolita',x+Math.sin(a)*u*1.5*s,y+(2.1*u-2.7*u*u)*s,z+Math.cos(a)*u*1.1*s,.17*s,.17*s,.17*s,'#ff8a2a',.95)}}
 for(const[x,y,z,k]of W.botes){const t=time*.8+k*2,X=x+(calm?0:Math.sin(t*.35)*.5),Y=y+(calm?0:Math.sin(t)*.04),m=M.t(X,Y,z,1.1+k,calm?0:Math.sin(t)*.05,calm?0:Math.cos(t*.8)*.07,1),q=(n,v,c)=>DB.put(n,M.mul(m,v),c);q('bola',M.t(0,.04,0,0,0,0,.5,.36,1.25),[C.red,C.B,C.teal][k%3]);q('box',M.t(0,.18,0,0,0,0,.42,.07,.95),C.w);q('box',M.t(0,.34,-.22,0,0,0,.26,.26,.28),C.ll2);q('cyl',M.t(0,.6,.15,0,0,0,.035,.8),C.wood);q('box',M.t(.01,.72,.32,0,0,0,.02,.45,.34),C.yel)}
 for(const[x,y,z,w,h]of W.cas2){p('box',x,y-h/2,z,w,h,.08,'#bfeaff',.35);for(let i=0;i<7;i++){const u=calm?i/7:(time*.55+i/7)%1;p('bolita',x+(rnd(i,2)-.5)*w*.8,y-u*h,z+.06,.09,.4,.06,C.w,.6)}for(let i=0;i<4;i++)p('bola',x+(i-1.5)*.3,y-h+(calm?0:Math.sin(time*3+i)*.05),z+.2,.55,.4,.5,C.w,.35)}
 if(W.cable){const[a,b]=W.cable,n=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),g=Math.atan2(b[0]-a[0],b[2]-a[2]),e=-Math.asin((b[1]-a[1])/n);p('cubo',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,.035,.035,n,C.dk,0,g,e);for(let i=0;i<3;i++){const t=calm?i/3:(time*.035+i/3)%1,u=.05+.9*(1-Math.abs(t*2-1)),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u;p('cubo',x,y-.17,z,.035,.34,.035,C.st);p('losa',x,y-.52,z,.42,.4,.42,C.red,0,g);p('cubo',x,y-.48,z,.44,.16,.36,'#cfe8f5',.35,g)}}}
