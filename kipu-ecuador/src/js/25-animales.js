"use strict";
// ===== Animales del mapa =====
// Todos miran hacia +z y miden cerca de 1. f(bolsa, matriz, tiempo)
const cA={};const col=h=>cA[h]||(cA[h]=hex(h));
const pieza=(b,m)=>(n,q,c,e)=>b.put(n,M.mul(m,q),typeof c==='string'?col(c):c,e);
function ojos(q,x,y,z,s=.06){for(const k of[-1,1]){q('ball',M.t(k*x,y,z,0,0,0,s,s*1.25,s*.7),C.dk);q('ball',M.t(k*x+s*.15,y+s*.3,z+s*.3,0,0,0,s*.35),C.w,.6)}}
const cachetes=(q,x,y,z)=>{for(const k of[-1,1])q('ball',M.t(k*x,y,z,0,0,0,.08,.05,.04),C.pink,.25)};
// Animal de cuatro patas: c cuerpo, p patas, h hocico, o orejas, k cola, l largo de patas, L largo del cuerpo, man manchas
function cuatro(b,m,t,o){const p=pieza(b,m),l=o.l??.2,L=o.L??.6,g=o.g??.42,y=l+g*.42,pc=o.p||o.c;
 for(const x of[-1,1])for(const z of[-1,1])p('soft',M.t(x*g*.3,l*.5+.02,z*L*.32,0,0,0,g*.27,l+.08,g*.27),pc);
 p('soft',M.t(0,y,0,0,0,0,g,g*.9,L),o.c);if(o.panza)p('soft',M.t(0,y-g*.2,0,0,0,0,g*.86,g*.6,L*.9),o.panza);
 if(o.lana)for(let i=0;i<9;i++)p('ball',M.t(((i%3)-1)*g*.36,y+g*.2+(i%3===1?.07:0),(Math.floor(i/3)-1)*L*.36,0,0,0,g*.62),o.c);
 if(o.man)for(let i=0;i<10;i++){const a=(i%2?1:-1);p('ball',M.t(a*g*(.5-(i%3)*.17),y+(i%3)*g*.2-.02,(i/9-.5)*L*.8,0,0,0,.075,.075,.09),o.man)}
 const co=calm?0:Math.sin(t*3)*.25,K=o.k;if(K==='larga')for(let i=0;i<4;i++)p('ball',M.t(co*i*.09,y+.05+i*i*.035,-L*.5-i*.07,0,0,0,.1,.1,.13),i===3?o.man||pc:o.c);if(K==='bola')p('ball',M.t(0,y+.05,-L*.52,0,0,0,.16),C.w);if(K==='corta')p('soft',M.t(0,y+.05,-L*.52,0,.5,co,.08,.16,.06),o.c);
 if(K==='pluma')for(let i=0;i<5;i++)p('ball',M.t(co*.2*i*.3,y+.02+i*.13,-L*.5-.12-Math.sin(i*.8)*.07,0,0,0,.2+i*.018),i%2?o.c:pc);
 const ny=o.cu||0;if(ny)p('soft',M.t(0,y+ny*.5,L*.42,0,.2,0,.15,ny+.2,.16),o.c);
 const h=M.mul(m,M.t(0,y+g*.42+ny,L*.5+(o.ade||0),calm?0:Math.sin(t*.9)*.25,.06,0,o.hs||1)),q=pieza(b,h),w=o.w||.36;
 q('soft',M.t(0,0,0,0,0,0,w,w*.86,w*.86),o.cc||o.c);q('soft',M.t(0,-.06,w*.42,0,0,0,w*(o.hw||.55),w*.42,w*(o.hl||.36)),o.h||pc);q('ball',M.t(0,-.01,w*(.42+(o.hl||.36)*.5),0,0,0,.075,.055,.05),C.dk);
 if(o.ant)for(const k of[-1,1])q('ball',M.t(k*w*.25,.03,w*.4,0,0,0,w*.34,w*.38,.07),o.ant);
 ojos(q,w*.27,.04,w*.44);cachetes(q,w*.4,-.06,w*.4);
 for(const k of[-1,1]){if(o.o==='redonda'){q('ball',M.t(k*w*.38,w*.42,-.02,0,0,0,.14,.14,.08),o.c);q('ball',M.t(k*w*.38,w*.42,.02,0,0,0,.08,.08,.05),o.h||C.pink)}
  else if(o.o==='larga'){q('soft',M.t(k*.08,w*.75,-.03,0,-.1,k*-.12-(calm?0:Math.max(0,Math.sin(t*1.7+k))*.12*k),.1,.36,.06),o.c);q('soft',M.t(k*.08,w*.75,.0,0,-.1,k*-.12,.05,.26,.05),C.pink)}
  else q('cone',M.t(k*w*.38,w*.5,-.02,0,0,k*-.35,.12,.2,.07),o.c);
  if(o.cue)for(const[a,hh,rz]of[[.1,.12,.35],[.17,.27,-.1],[.2,.24,.7]])q('cyl',M.t(k*a,w*.5+hh,-.04,0,0,-k*rz,.04,.2),'#a98658')}}
// Ave: c cuerpo, p panza, a alas, pico, pat patas
function ave(b,m,t,o){const p=pieza(b,m),l=o.l??.14,y=l+.2,v=o.v&&!calm?Math.sin(t*(o.v===1?5:26))*.7:calm&&o.v?.2:-.95+Math.max(0,Math.sin(t*1.3)-.8)*2.4;
 if(!o.v)for(const k of[-1,1]){p('cyl',M.t(k*.08,l*.5,0,0,0,0,.035,l),o.pat);p('soft',M.t(k*.08,.02,.05,0,0,0,.12,.04,.17),o.pat)}
 p('ball',M.t(0,y,0,0,.25,0,.34,.36,.46),o.c);p('ball',M.t(0,y-.03,.07,0,.25,0,.27,.3,.38),o.p||o.c);
 for(const k of[-1,1]){const A=M.mul(m,M.t(k*.14,y+.06,-.02,0,0,k*v));b.put('ball',M.mul(A,M.t(k*(o.A||.2),0,-.02,0,0,0,(o.A||.2)*2,.06,.26)),col(o.a||o.c));if(o.a2)b.put('ball',M.mul(A,M.t(k*(o.A||.2)*1.5,-.01,-.06,0,0,0,(o.A||.2)*1.1,.05,.2)),col(o.a2))}
 p('soft',M.t(0,y-.02-(o.kl||0)*.3,-.27-(o.kl||0)*.2,0,.35+(o.kl||0),0,.14,.05,.24+(o.kl||0)*.5),o.k||o.a||o.c);
 const n=o.n||0;if(n)for(let i=0;i<4;i++)p('ball',M.t(0,y+.12+i*n/4,.14+Math.sin(i*1.1)*.05,0,0,0,.12,.17,.12),o.cn||o.c);
 const h=M.mul(m,M.t(0,y+.26+n,.15,calm?0:Math.sin(t*1.1)*.35,0,0,1)),q=pieza(b,h);q('ball',M.t(0,0,0,0,0,0,o.hs||.28),o.cc||o.c);if(o.cara)q('ball',M.t(0,-.02,.06,0,0,0,.23,.22,.2),o.cara);ojos(q,.085,.03,.11,.055);
 const P=o.pl||.12,G=o.pg||.09;q('cone',M.t(0,-.03,.12+P*.5,0,Math.PI/2+(o.pc||0),0,G,P+.06,G),o.pico);if(o.bolsa)q('ball',M.t(0,-.09,.12+P*.45,0,0,0,.09,.11,P*.8),o.bolsa);if(o.collar)q('ball',M.t(0,-.14,-.03,0,0,0,.27,.1,.27),C.w);if(o.cresta)for(let i=0;i<3;i++)q('cone',M.t(0,.15,-.02-i*.05,0,-.4-i*.3,0,.05,.17),o.cresta)}
const vuela=(b,m,t,r,o)=>{const a=calm?.6:t*.45;ave(b,M.mul(m,M.t(Math.sin(a)*r,calm?0:Math.sin(t*.9)*.2,Math.cos(a)*r,a+Math.PI/2)),t,o)};
const FAUNA={
 conejo:(b,m,t)=>cuatro(b,m,t,{c:'#9a7552',panza:'#d9c3a2',h:'#ead9bf',o:'larga',k:'bola',l:.1,L:.46,g:.36,w:.33,hl:.25}),
 oso:(b,m,t)=>cuatro(b,m,t,{c:'#2b2a30',h:'#e3c9a0',ant:'#e9d3ad',o:'redonda',l:.16,L:.62,g:.5,w:.42,k:''}),
 cuy:(b,m,t)=>cuatro(b,m,t,{c:'#c9793a',cc:'#f3e8d6',h:'#f3e8d6',p:'#f0b9a4',o:'redonda',l:.04,L:.62,g:.4,w:.34,hl:.25,hw:.5}),
 vicuna:(b,m,t)=>cuatro(b,m,t,{c:'#cf8f4e',panza:'#f5ead6',h:'#e8c79c',l:.32,L:.52,g:.32,cu:.3,w:.25,k:'corta',hl:.45}),
 venado:(b,m,t)=>cuatro(b,m,t,{c:'#b0713f',panza:'#ecd9bd',h:'#ecd9bd',l:.3,L:.52,g:.32,cu:.14,w:.29,k:'bola',cue:1,hl:.42}),
 oveja:(b,m,t)=>cuatro(b,m,t,{c:'#f7f3ea',cc:'#4b4048',h:'#5d5058',p:'#4b4048',lana:1,l:.14,L:.5,g:.42,w:.28}),
 danta:(b,m,t)=>cuatro(b,m,t,{c:'#5b4438',h:'#6f5546',o:'redonda',l:.18,L:.68,g:.48,w:.34,hl:.72,hw:.4}),
 jaguar:(b,m,t)=>cuatro(b,m,t,{c:'#eda63a',panza:'#fbe7c3',h:'#fff3dd',man:'#4a2c17',o:'redonda',k:'larga',l:.17,L:.66,g:.4,w:.37}),
 ardilla:(b,m,t)=>cuatro(b,m,t,{c:'#a8653a',p:'#c98a58',h:'#f1dfc6',k:'pluma',l:.08,L:.36,g:.28,w:.29,hl:.24}),
 llama:(b,m,t)=>llama(b,M.mul(m,M.t(0,0,0,0,0,0,1.15)),t),capibara:(b,m,t)=>capibara(b,m,t),
 colibri:(b,m,t)=>ave(b,M.mul(m,M.t(calm?0:Math.sin(t*1.1)*.25,.75+(calm?0:Math.sin(t*2.3)*.12),0,calm?0:Math.sin(t*.8)*.8,-.35)),t,{c:'#19a06a',p:'#e9f6ee',cc:'#1c7fc4',a:'#58c7a1',k:'#1c62a8',v:2,pl:.36,pg:.04,pico:'#26303d'}),
 condor:(b,m,t)=>{const a=calm?.6:t*.35;ave(b,M.mul(m,M.t(Math.sin(a)*1.3,2.3+(calm?0:Math.sin(t*.9)*.15),Math.cos(a)*.9,a+Math.PI/2,0,-.22,1)),t*.35,{c:'#22232b',a:'#22232b',a2:'#f1f1f1',cc:'#d99184',collar:1,v:1,A:.42,pico:'#f0dfb8',pl:.1})},
 piquero:(b,m,t)=>ave(b,m,t,{c:'#8a6a50',p:'#fbf7ee',cc:'#d9c2a2',a:'#6e5340',pat:'#27b3e8',pico:'#7f9db0',pl:.2,pg:.07}),
 papagayo:(b,m,t)=>ave(b,m,t,{c:'#55b53a',p:'#6cc648',a:'#2f86d8',a2:'#38c0c0',k:'#d8432f',kl:.5,cara:'#fff1ee',pico:'#2a2f38',pc:.5,pg:.13,pat:'#5b5b5b'}),
 tucan:(b,m,t)=>ave(b,m,t,{c:'#22252d',p:'#ffd84a',cara:'#ffe070',a:'#22252d',pico:'#ff9d2e',pl:.34,pg:.15,pat:'#4a90c9'}),
 pelicano:(b,m,t)=>ave(b,m,t,{c:'#a9937c',p:'#c9b8a2',cn:'#f6efe0',cc:'#f6efe0',a:'#7f6c5a',n:.14,pico:'#f0b252',pl:.38,pg:.08,bolsa:'#f3a95c',pat:'#5b5f66'}),
 garza:(b,m,t)=>ave(b,m,t,{c:'#fdfdfd',l:.34,n:.3,pico:'#f7b928',pl:.24,pg:.05,pat:'#30343c',cresta:'#ffffff',hs:.2,a:'#eef3f7'}),
 tortuga:(b,m,t)=>{const p=pieza(b,m);for(const x of[-1,1])for(const z of[-1,1])p('soft',M.t(x*.24,.1,z*.22,0,0,0,.18,.22,.2),'#8a9a5b');p('ball',M.t(0,.26,0,0,0,0,.78,.72,.86),'#6b7a3f');p('cyl',M.t(0,.22,0,0,0,0,.84,.09,.92),'#4f5b30');for(let i=0;i<6;i++)p('ball',M.t(Math.sin(i*1.05)*.24,.45,Math.cos(i*1.05)*.26,0,0,0,.2,.12,.2),'#8c9c52');p('ball',M.t(0,.57,0,0,0,0,.26,.1,.26),'#9fb060');
  const s=calm?.05:Math.sin(t*.7)*.06,h=M.mul(m,M.t(0,.34+s,.52,calm?0:Math.sin(t*.6)*.3)),q=pieza(b,h);p('soft',M.t(0,.26+s*.5,.42,0,-.5,0,.15,.16,.3),'#8a9a5b');q('soft',M.t(0,.04,.04,0,0,0,.26,.24,.28),'#9aaa68');ojos(q,.085,.08,.16,.055);cachetes(q,.11,0,.15);q('soft',M.t(0,-.01,.185,0,0,0,.09,.02,.02),C.dk)},
 iguana:(b,m,t)=>{const p=pieza(b,m),c='#5cb848';for(const x of[-1,1])for(const z of[-1,1])p('soft',M.t(x*.2,.07,z*.18,0,0,x*.5,.1,.16,.12),'#4a9c3b');p('soft',M.t(0,.18,0,0,0,0,.28,.22,.56),c);for(let i=0;i<6;i++)p('ball',M.t((calm?.3:Math.sin(t*1.6+i*.5))*i*.03,.17-i*.018,-.3-i*.1,0,0,0,.2-i*.027,.17-i*.022,.18),i%2?'#3d7f35':c);for(let i=0;i<7;i++)p('cone',M.t(0,.33-Math.abs(i-2)*.012,.24-i*.09,0,-.3,0,.05,.16,.07),'#f2a53a');
  const q=pieza(b,M.mul(m,M.t(0,.29,.35,calm?0:Math.sin(t*.8)*.3)));q('soft',M.t(0,0,.03,0,0,0,.25,.2,.32),c);q('ball',M.t(0,-.12,.05,0,0,0,.14,.16,.1),'#e9c25a');ojos(q,.12,.06,.08,.06);cachetes(q,.11,-.02,.15)},
 cangrejo:(b,m,t)=>{const s=calm?0:Math.sin(t*2)*.12,p=pieza(b,M.mul(m,M.t(s,0,0))),c='#e8452f';p('soft',M.t(0,.2,0,0,0,0,.52,.26,.36),c);for(const k of[-1,1]){for(let i=0;i<3;i++)p('soft',M.t(k*.32,.1,(i-1)*.13,0,0,k*(.6+(calm?0:Math.sin(t*12+i*2)*.12)),.07,.26,.06),'#c93422');const u=calm?0:Math.max(0,Math.sin(t*1.6+k))*.12;p('soft',M.t(k*.34,.28+u,.17,0,0,k*-.5,.1,.22,.1),c);p('ball',M.t(k*.4,.43+u,.2,0,0,0,.24,.22,.16),'#f25a42');p('cone',M.t(k*.4,.5+u,.2,0,0,0,.09,.16,.17),'#fff0e0');p('cyl',M.t(k*.1,.38,.12,0,0,0,.04,.16),c);p('ball',M.t(k*.1,.48,.13,0,0,0,.13),C.w);p('ball',M.t(k*.1,.48,.18,0,0,0,.07),C.dk)}p('soft',M.t(0,.16,.185,0,0,0,.12,.025,.02),C.dk)},
 rana:(b,m,t)=>{const y=calm?0:Math.max(0,Math.sin(t*1.9))**6*.35,p=pieza(b,M.mul(m,M.t(0,y,0))),c='#38b04a';for(const k of[-1,1]){p('ball',M.t(k*.22,.12,-.1,0,0,0,.22,.22,.34),c);p('soft',M.t(k*.24,.03,.12,0,0,0,.16,.05,.2),'#ff8a2b');p('ball',M.t(k*.14,.42,.1,0,0,0,.2),c);p('ball',M.t(k*.14,.44,.17,0,0,0,.14),'#ff5a3c');p('ball',M.t(k*.14,.44,.22,0,0,0,.07,.1,.06),C.dk)}p('soft',M.t(0,.2,.02,0,-.25,0,.46,.32,.46),c);p('soft',M.t(0,.13,.15,0,-.2,0,.38,.2,.26),'#f5f1b8');p('soft',M.t(0,.25,.255,0,0,0,.24,.022,.03),C.dk);for(const k of[-1,1])p('ball',M.t(k*.18,.2,.24,0,0,0,.08,.05,.04),C.pink,.3)},
 mono:(b,m,t)=>{const p=pieza(b,m),c='#5a3a26',w='#f3dfc0';for(const k of[-1,1]){p('soft',M.t(k*.15,.09,.08,0,0,0,.16,.16,.26),c);p('soft',M.t(k*.25,.32,.02,0,-.3,k*(.35+(k>0&&!calm?Math.max(0,Math.sin(t*.9))*2.1:0)),.1,.34,.1),c)}p('soft',M.t(0,.28,0,0,0,0,.34,.42,.3),c);p('ball',M.t(0,.28,.1,0,0,0,.24,.3,.16),w);for(let i=0;i<7;i++)p('ball',M.t(Math.sin(i*.75)*.14+.05,.12+i*.09,-.22-Math.cos(i*.6)*.09,0,0,0,.09),c);
  const q=pieza(b,M.mul(m,M.t(0,.63,.03,calm?0:Math.sin(t*1.2)*.3,0,calm?0:Math.sin(t*1.6)*.1)));q('soft',M.t(0,0,0,0,0,0,.38,.34,.32),c);q('ball',M.t(0,-.02,.1,0,0,0,.32,.3,.18),w);for(const k of[-1,1])q('ball',M.t(k*.21,0,0,0,0,0,.14,.15,.07),w);ojos(q,.075,.02,.175,.06);cachetes(q,.12,-.06,.15);q('ball',M.t(0,-.05,.19,0,0,0,.05,.035,.03),C.dk)},
 mariposa:(b,m,t)=>{for(let i=0;i<3;i++){const u=t*.8+i*2.1,a=calm?.5:Math.abs(Math.sin(t*9+i))*1.1,x=M.mul(m,M.t(Math.sin(u)*.4,.55+i*.22+Math.sin(u*1.7)*.12,Math.cos(u)*.35,u+1.6,-.4,0,.8)),p=pieza(b,x);p('ball',M.t(0,0,0,0,0,0,.05,.05,.26),C.dk);for(const k of[-1,1]){const A=M.mul(x,M.t(0,0,0,0,0,k*a)),q=pieza(b,A),c=['#2f8bff','#ff8a2b','#ef5fb0'][i];q('ball',M.t(k*.15,0,.07,k*.4,0,0,.28,.02,.24),c,.25);q('ball',M.t(k*.12,0,-.1,0,0,0,.2,.02,.18),c,.25);q('ball',M.t(k*.2,.008,.08,0,0,0,.09,.02,.09),C.w,.3)}}},
 // aves que dan vueltas en el paisaje de los niveles
 guacamayo:(b,m,t)=>vuela(b,m,t,1.6,{c:'#e0352f',p:'#e0352f',a:'#f7b928',a2:'#2f6fd8',k:'#d8432f',pico:'#30343c',A:.3,v:1}),
 tayo:(b,m,t)=>vuela(b,m,t*1.2,1.4,{c:'#8a5a34',p:'#b07a48',a:'#6b4326',a2:'#8a5a34',pico:'#e8d2a8',A:.34,v:1}),
 gaviota:(b,m,t)=>vuela(b,m,t*.8,2,{c:'#fdfdfd',p:'#fdfdfd',a:'#c9d3dd',a2:'#4a5564',pico:'#f7b928',A:.36,v:1}),
 delfin:(b,m,t)=>salto(b,m,t,'#f29bb5','#fbd3dc',.62,1.1),
 ballena:(b,m,t)=>salto(b,m,t*.5,'#3d5f86','#eef4f8',1.7,1)};
// Delfín y ballena: salen, giran en el aire y vuelven a entrar
function salto(b,m,t,c,p2,s,alto){const k=calm?.35:(t*.32)%1;if(k>.62)return;const u=k/.62,a=u*Math.PI,x=M.mul(m,M.t((u-.5)*1.5*s,Math.sin(a)*1.05*s*alto-.45*s,0,Math.PI/2,-(Math.PI/2-a)*.75,0,s)),p=pieza(b,x);
 p('ball',M.t(0,0,.05,0,0,0,.46,.44,.95),c);p('ball',M.t(0,-.07,.1,0,0,0,.4,.34,.84),p2);p('ball',M.t(0,.02,-.42,0,.1,0,.2,.2,.5),c);p('soft',M.t(-.14,.05,-.68,.5,0,0,.28,.05,.16),c);p('soft',M.t(.14,.05,-.68,-.5,0,0,.28,.05,.16),c);p('cone',M.t(0,.25,-.08,0,-.5,0,.1,.22,.2),c);for(const k2 of[-1,1]){p('soft',M.t(k2*.27,-.1,.12,k2*.4,0,k2*-.5,.34,.05,.16),c);p('ball',M.t(k2*.2,.03,.33,0,0,0,.05,.07,.07),C.dk);p('ball',M.t(k2*.2,-.05,.38,0,0,0,.05,.05,.06),C.pink,.3)}
 if(s<1)p('soft',M.t(0,-.03,.54,0,0,0,.12,.09,.26),c)}
