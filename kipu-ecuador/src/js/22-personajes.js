"use strict";
// ===== Personajes: niños y niñas del Ecuador. Cada uno puede jugar en el puesto 1 (rojo) o en el 2 (azul) =====
// piel, pelo, y qué lleva puesto. tapa: sombrero · tr: trenzas · po: colores del poncho · bl: blusa · fa: falda o pantalón
const PERS=[
 {id:'kipu',n:'Kipu',de:'Niño de los páramos de Carchi',piel:'#b9774a',pelo:'#1d1512',po:['#cf2440','#f7b928','#cf2440','#1f9c94','#cf2440','#cf2440'],fa:'#2b3550',tapa:'chullo'},
 {id:'sisa',n:'Sisa',de:'Niña kichwa de Otavalo',piel:'#c08154',pelo:'#17110f',bl:'#fbf8f0',bo:['#ef5f8f','#2b62d6','#f7b928'],fa:'#23356e',largo:1,manto:'#2b62d6',collar:'#f7b928',tr:1,tapa:'cinta'},
 {id:'rumi',n:'Rumi',de:'Niño saraguro de Loja',piel:'#b06f45',pelo:'#120d0c',po:['#22242c','#3b3f4c','#22242c','#8d93a3','#22242c','#22242c'],fa:'#f2efe6',tr:1,tapa:'saraguro'},
 {id:'nantu',n:'Nantu',de:'Niño shuar de Morona Santiago',piel:'#a9683d',pelo:'#120d0c',bl:'#e8d3a2',bo:['#8a3b22','#1c2230','#8a3b22'],fa:'#8a3b22',raya:'#f3c969',largo:1,collar:'#cf2440',tapa:'plumas'},
 {id:'malena',n:'Malena',de:'Niña afroecuatoriana de Esmeraldas',piel:'#5a3420',pelo:'#120c0a',bl:'#fff6e2',bo:['#ff8a2b','#1f9c94','#ff8a2b'],fa:'#ff8a2b',raya:'#fff6e2',largo:1,vuelo:1,collar:'#1f9c94',rizos:1,tapa:'panuelo'},
 {id:'juancho',n:'Juancho',de:'Niño montuvio de Manabí',piel:'#c98a58',pelo:'#3a2417',bl:'#fdfbf4',bo:['#cf2440','#fdfbf4','#fdfbf4'],fa:'#3f6ea8',tapa:'paja'},
 {id:'coral',n:'Coral',de:'Niña guardaparques de Galápagos',piel:'#d9a074',pelo:'#6b3f22',bl:'#c9b27a',bo:['#6d7f4a','#c9b27a','#6d7f4a'],fa:'#6d7f4a',tr:2,tapa:'gorra'},
 {id:'aya',n:'Aya Uma',de:'Danzante del Inti Raymi, de Imbabura',piel:'#f7b928',pelo:'#2f7bea',po:['#7b3fb5','#f7b928','#2f9a46','#cf2440','#7b3fb5','#7b3fb5'],fa:'#d9c4a0',tapa:'aya'},
 {id:'k1',n:'K-1',de:'Robot rojo del taller',robot:0},
 {id:'k2',n:'K-2',de:'Robot azul del taller',robot:1}];
for(const P of PERS)for(const k in P)if(typeof P[k]==='string'&&P[k][0]==='#')P[k]=hex(P[k]);else if(Array.isArray(P[k]))P[k]=P[k].map(hex);
const quien=i=>PERS[(DBS.per||[0,1])[i]]||PERS[i];
// Dibuja a quien esté elegido en el puesto i. o: walk, arm, wave, bob, look, nod, tilt, blink, sad, happy
function jugador(b,g,m,o,i,P=quien(i)){P.robot===undefined?nino(b,m,o,P):kipu(b,g,m,o,P.robot);
 if(!o.sinAro){b.put('ring',M.mul(m,M.t(0,.035,0,0,0,0,.78,.5,.78)),i?C.sis:C.red,.45)}}
function nino(b,m,o,P){const p=(n,q,c,e=0)=>b.put(n,M.mul(m,q),c,e),sw=o.walk||0,pan=P.largo?P.piel:P.fa,os=c=>c.map(v=>v*.72),cl=c=>c.map(v=>Math.min(1,v*1.3+.02));
 for(const s of[-1,1]){const h=Math.max(0,s*sw)*.12;p('soft',M.t(s*.12,.055+h,s*sw*.13+.03,0,0,0,.16,.11,.25),P.tapa==='chullo'||P.tapa==='saraguro'?C.dk:C.wood);p('cyl',M.t(s*.12,.18+h*.5,s*sw*.07,0,0,0,.12,.2),pan)}
 // cuerpo
 if(P.po){P.po.forEach((c,i)=>p('p'+i,M.t(0,.17,0),c));p('cyl',M.t(0,.51,0,0,0,0,.24,.07),os(P.po[0]))}
 else{if(P.largo){p('p0',M.t(0,.155,0,0,0,0,P.vuelo?1.05:.84,1,P.vuelo?1.05:.84),P.raya||os(P.fa));for(let i=1;i<4;i++)p('p'+i,M.t(0,.155,0,0,0,0,P.vuelo?1.05-.03*i:.84,1,P.vuelo?1.05-.03*i:.84),i===2&&P.raya?P.raya:P.fa)}else p('soft',M.t(0,.29,0,0,0,0,.38,.16,.3),P.fa);
  p('soft',M.t(0,.42,0,0,0,0,.39,.29,.3),P.bl);p('soft',M.t(0,.325,0,0,0,0,.4,.06,.31),P.bo[0]);for(let i=0;i<3;i++)p('ball',M.t((i-1)*.09,.48-(i%2)*.02,.145,0,0,0,.06,.05,.03),P.bo[i],.1);
  if(P.manto)for(const s of[-1,1])p('soft',M.t(s*.15,.44,-.02,0,0,s*.3,.13,.3,.33),P.manto)}
 if(P.collar)for(let i=0;i<7;i++){const a=(i-3)*.36;p('ball',M.t(Math.sin(a)*.15,.545-Math.cos(a)*.03,Math.cos(a)*.15,0,0,0,.055),P.collar,.25)}
 if(P.id==='juancho')p('cone',M.t(0,.49,.15,0,.3,Math.PI,.16,.14,.05),C.red);
 if(P.id==='coral'){for(const s of[-1,1])p('cyl',M.t(s*.045,.4,.18,0,Math.PI/2,0,.075,.1),C.dk);}
 // brazos
 const up=o.arm||0,man=P.po?P.po[0]:P.id==='nantu'?P.piel:P.bl;for(const s of[-1,1]){const a=M.mul(m,M.t(s*.235,.5,.02,0,-.2-up*2.2-s*sw*.55,s*(.36+(s>0?o.wave||0:0))));b.put('soft',M.mul(a,M.t(0,-.08,0,0,0,0,.115,.2,.12)),man);b.put('ball',M.mul(a,M.t(0,-.205,0,0,0,0,.115,.12,.115)),P.piel);if(!P.po)b.put('cyl',M.mul(a,M.t(0,-.16,0,0,0,0,.12,.03)),P.bo[1])}
 // cabeza
 const h=M.mul(m,M.t(0,.755+(o.bob||0),0,o.look||0,o.nod||0,o.tilt||0)),q=(k,x,c,e=0)=>b.put(k,M.mul(h,x),c,e);
 q('ball',M.t(0,0,0,0,0,0,.52,.47,.47),P.piel);for(const s of[-1,1])q('ball',M.t(s*.255,-.02,0,0,0,0,.07,.11,.09),P.piel);
 if(P.tapa!=='aya'){q('ball',M.t(0,.055,-.045,0,0,0,.555,.47,.47),P.pelo);for(const x of[-.14,0,.14])q('ball',M.t(x,.165,.145,0,.5,x*-1.5,.19,.1,.13),P.pelo)}
 // cara
 const bl=o.blink||1,Z=.215;for(const s of[-1,1]){if(o.happy){q('ball',M.t(s*.1,.0,Z+.01,0,0,s*.5,.045,.024,.03),C.dk);q('ball',M.t(s*.1-s*.03,.008,Z+.013,0,0,s*-.6,.04,.022,.03),C.dk)}else{q('ball',M.t(s*.1,-.012,Z-.008,0,0,0,.105,.115*bl,.05),C.w);q('ball',M.t(s*.097,-.016,Z+.008,0,0,0,.07,.088*bl,.045),C.dk);if(bl>.5)q('ball',M.t(s*.097+.014,.006,Z+.029,0,0,0,.024,.026,.012),C.w,.7)}
  q('box',M.t(s*.1,.078,Z+.004,s*.4,0,s*(o.sad?-.45:-.16),.085,.02,.03),P.pelo);q('ball',M.t(s*.155,-.085,Z-.035,0,0,0,.085,.05,.03),C.pink,.08)}
 q('ball',M.t(0,-.055,Z+.03,0,0,0,.045,.04,.04),os(P.piel).map((v,i)=>v*(i?1.1:1.35)));q('ball',M.t(0,-.115,Z,0,0,0,o.sad?.05:o.happy?.11:.085,o.happy?.05:.022,.03),o.happy?C.R:os(P.piel).map(v=>v*.6));
 TAPA[P.tapa](q,P,h,b);
 if(P.tr===1){for(let i=0;i<4;i++)q('ball',M.t(Math.sin(i)*.01,-.13-i*.095,-.23,0,0,0,.13-i*.012,.12,.11),i===3?P.id==='sisa'?C.pink:C.w:P.pelo)}else if(P.tr===2)for(const s of[-1,1])for(let i=0;i<3;i++)q('ball',M.t(s*(.25+i*.012),-.13-i*.09,-.02,0,0,0,.12-i*.012,.12,.11),i===2?C.teal:P.pelo);
 if(P.rizos)for(let i=0;i<13;i++){const a=i*.484-2.9+Math.PI;if(Math.cos(a)>.55)continue;q('ball',M.t(Math.sin(a)*.27,.04+(i%2)*.1,Math.cos(a)*.24-.02,0,0,0,.17),P.pelo)}}
const TAPA={
 chullo(q){q('ball',M.t(0,.125,-.02,0,0,0,.57,.4,.53),C.red);q('cyl',M.t(0,.105,-.02,0,0,0,.565,.055,.525),C.yel);for(let i=0;i<10;i++){const a=i*.628;q('cone',M.t(Math.sin(a)*.262,.175,Math.cos(a)*.24-.02,a,-.35,0,.09,.07,.03),C.w)}q('cone',M.t(0,.355,-.02,0,0,0,.16,.14),C.teal);q('ball',M.t(0,.42,-.02,0,0,0,.11),C.yel);for(const s of[-1,1]){q('soft',M.t(s*.262,-.03,-.01,0,0,s*.1,.05,.22,.16),C.red);q('cyl',M.t(s*.275,-.19,0,0,0,0,.025,.14),C.w);q('ball',M.t(s*.275,-.27,0,0,0,0,.07),C.yel)}},
 cinta(q){q('soft',M.t(0,.235,-.05,0,-.12,0,.46,.1,.46),C.dk);q('soft',M.t(0,.285,-.13,0,-.35,0,.4,.05,.34),C.sis);q('box',M.t(0,.225,.165,0,-.12,0,.36,.02,.02),C.yel);for(const s of[-1,1])q('ball',M.t(s*.262,-.1,.03,0,0,0,.055,.075,.055),C.yel,.3)},
 saraguro(q){q('cyl',M.t(0,.165,-.01,0,0,0,.82,.05,.8),C.w);q('cyl',M.t(0,.135,-.01,0,0,0,.8,.02,.78),C.dk);q('cyl',M.t(0,.26,-.02,0,0,0,.46,.2,.44),C.w);q('cyl',M.t(0,.2,-.02,0,0,0,.47,.04,.45),C.dk);for(let i=0;i<7;i++){const a=i*.9;q('ball',M.t(Math.sin(a)*.34,.183,Math.cos(a)*.33,a,0,0,.12,.03,.08),C.dk)}},
 plumas(q){q('cyl',M.t(0,.15,-.01,0,0,0,.555,.075,.5),C.yel);q('cyl',M.t(0,.15,-.01,0,0,0,.562,.025,.508),C.red);for(let i=0;i<9;i++){const a=(i-4)*.33;q('ball',M.t(Math.sin(a)*.27,.255-Math.abs(i-4)*.012,Math.cos(a)*.235,a,0,0,.085,.2,.035),[C.red,C.yel,C.dk][i%3])}q('box',M.t(0,-.07,.232,0,0,0,.3,.016,.012),C.red)},
 panuelo(q){q('ball',M.t(0,.13,-.035,0,0,0,.57,.4,.5),hex('#ff8a2b'));for(let i=0;i<8;i++){const a=i*.785+.3;q('ball',M.t(Math.sin(a)*.24,.21,Math.cos(a)*.21-.035,a,0,0,.075,.06,.05),i%2?C.w:C.teal)}for(const s of[-1,1])q('ball',M.t(s*.1,.35,.06,0,0,s*-.6,.19,.1,.09),hex('#ff8a2b'));q('ball',M.t(0,.33,.07,0,0,0,.09),C.teal);for(const s of[-1,1])q('ring',M.t(s*.272,-.13,.02,Math.PI/2,Math.PI/2,0,.12,.5,.12),C.yel,.3)},
 paja(q){const c=hex('#f3e2b3');q('cyl',M.t(0,.165,0,0,.03,0,.92,.03,.88),c);q('cyl',M.t(0,.185,0,0,0,0,.6,.02,.58),c.map(v=>v*.85));q('soft',M.t(0,.27,-.01,0,0,0,.44,.22,.42),c);q('soft',M.t(0,.375,-.01,0,0,0,.1,.03,.34),c.map(v=>v*.8));q('cyl',M.t(0,.205,-.01,0,0,0,.475,.055,.455),C.dk)},
 gorra(q){const c=hex('#2f7a5a');q('ball',M.t(0,.125,-.03,0,0,0,.57,.38,.52),c);q('soft',M.t(0,.13,.27,0,.12,0,.36,.04,.24),c.map(v=>v*.75));q('ball',M.t(0,.32,-.03,0,0,0,.07),C.w);q('ball',M.t(0,.2,.205,0,-.4,0,.16,.13,.04),C.w);q('ball',M.t(0,.2,.222,0,-.4,0,.1,.07,.03),C.B)},
 aya(q){for(let i=0;i<4;i++)q('box',M.t((i-1.5)*.125,.17,.18,0,-.35,0,.07,.18,.02),[C.red,C.B,C.gr,C.pink][i]);q('ball',M.t(0,.05,-.03,0,0,0,.55,.47,.46),hex('#2f7bea'));for(let i=0;i<11;i++){const a=(i-5)*.3,k=[C.red,C.yel,C.gr,C.pink,C.w][i%5];q('soft',M.t(Math.sin(a)*.24,.33-Math.abs(i-5)*.02,-.02,0,-.1,-a*.9,.06,.24,.06),k);q('ball',M.t(Math.sin(a)*.37,.43-Math.abs(i-5)*.045,-.03,0,0,0,.075),k,.15)}for(const s of[-1,1]){q('ring',M.t(s*.1,-.012,.225,0,Math.PI/2,0,.17,.4,.17),C.red);q('soft',M.t(s*.3,-.02,0,0,0,0,.05,.18,.16),C.red)}q('box',M.t(0,-.03,.25,0,0,0,.04,.12,.05),C.red)}};
