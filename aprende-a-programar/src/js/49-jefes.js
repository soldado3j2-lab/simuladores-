"use strict";
/* =========================================================
   JEFES DE CODE ISLAND (diciembre 2026) · se carga después de 34-enemigos.js
   Cada jefe se vence de una forma distinta (antes casi todos chocaban y quedaban mareados):
     slime      Rey Slime: cada golpe lo parte; hay que apagar sus slimes antes de que se los coma
     murcielago la luz de la linterna lo hace caer (hay que alumbrarlo un rato, con batería)
     yeti       armadura de hielo: se rompe devolviéndole sus bolas de nieve o con 3 golpes seguidos
     mecha      cambia de color: rojo = cúbrete, azul = pégale
     bigbot     campo de energía: lo apaga un AYUDANTE que programa el alumno
     escarabajo rompe los pilares al chocar: hay que caerle encima
     arcade     cambia de juego: suma, resta o multiplicación
     tormenta   tres nubes, una real: su rayo tiene que caer en el pararrayos
   Todos llaman a las criaturas de su isla (jefeLlama; primero se ve un remolino, para que sea justo).
   REVANCHA (level.revancha, 👑👑): el mismo jefe más difícil. Es opcional y su candado dice qué falta
   (level.requiere = la misión que enseña lo que se necesita). Si el jefe te apaga, recupera energía
   (level.jefeCura, jefeSeCura): así, sin la habilidad nueva, no se puede ganar.
   B.aviso = texto debajo de la barra de energía · B.barra = {v,max,c} segunda barra.
   ========================================================= */
const jefeVivos=()=>enemies.filter(e=>e.alive&&e.llamado).length;
// una criatura en un punto (x = centro, y = pies)
function eneEn(kind,x,y,mas){
  const [w,h]=ENE_TAM[kind]||[32,26];
  const e={x:Math.max(4,Math.min(GW*T-w-4,x-w/2)),y:y-h,w,h,vy:0,vx:0,dir:players[0]&&players[0].x<x?-1:1,alive:true,deadT:0,onGround:false,t:0,st:'',llamado:true};
  if(kind) e.kind=kind; e.hx=e.x; e.hy=e.y; return Object.assign(e,mas||{});
}
// el jefe llama a una criatura de su isla: sale en 45 cuadros, lejos del robot
function jefeLlama(B,max,o){
  o=o||{}; if(jefeVivos()+B.llam.length>=max) return;
  const kind=level.world==='npc'?'mini':ENE_DE_MUNDO[level.world], P=players[0], lejos=P.x+P.w/2<GW*T/2?0.78:0.22;
  const x=o.x!=null?o.x:GW*T*lejos+(Math.random()*80-40);
  const suelo=B.suelo0||10*T, y=o.y!=null?o.y:{abeja:suelo-46,murcielago:2*T+4,torreta:suelo-2,pajaro:suelo-4.5*T,dron:suelo-4*T}[kind]||suelo;
  B.llam.push({t:45,kind,x,y,mas:kind==='dron'?{roba:true}:null}); sfx('glide');
}
function jefeLlamadas(B){
  for(const q of B.llam) if(--q.t<=0) enemies.push(eneEn(q.kind,q.x,q.y,q.mas));
  B.llam=B.llam.filter(q=>q.t>0);
}
// golpe a un jefe que en ese momento no recibe daño: dice por qué
function jefeDuro(p,txt){ if(p.bubbleT>40) return; p.bubble=txt; p.bubbleT=80; sfx('shield'); }
function jefeRayoSala(B){   // pulso que llena toda la sala: solo se aguanta con el escudo
  B.pulso=14; shakeAmt=Math.max(shakeAmt,6); sfx('laser');
  for(const p of players){ const antes=p.inv; killPlayer(p,'laser'); if(B.rev&&p.inv>antes&&B.hp<B.max) B.hp++; }
}
// revancha: por no usar la habilidad nueva (rayo, sonido, púas) se cura siempre; por lo demás, máximo 1 cada 10 segundos
function jefeSeCura(B,causa){
  if(!B.rev||causa==='laser'||causa==='pinchos') return true;
  if(B.curaLt!=null&&lt-B.curaLt<600) return false; B.curaLt=lt; return true;
}
const jefeSueloEn=(c)=>{ for(let r=1;r<GH;r++) if(solidAt(c,r)) return r*T; return WH; };

/* paso de cada jefe (una vez por cuadro). `golpe` = después de recibir daño · `duro` = le pegan sin poder dañarlo */
const JEFES_N={
  /* --- Rey Slime --- */
  slime:{
    paso(B,P,pcx){
      const rev=B.rev, fast=B.hp<=2, pie=B.y+B.h, cx=B.x+B.w/2, k=0.58+0.42*B.hp/B.max;
      B.w=96*k; B.h=72*k; B.x=Math.max(1,Math.min(GW*T-B.w-1,cx-B.w/2)); B.y=pie-B.h;
      const hijos=enemies.filter(e=>e.hijo&&e.alive);
      if(hijos.length){
        B.plazo--;
        if(B.plazo<150) for(const e of hijos) e.dir=Math.sign(cx-(e.x+16))||e.dir;   // vuelven caminando hacia él
        if(B.plazo<=0) for(const e of hijos){ const dx=cx-(e.x+16), dy=B.y+B.h/2-(e.y+13), d=Math.hypot(dx,dy)||1;
          e.vy=0; e.x+=dx/d*7; e.y+=dy/d*7;
          if(d<34){ e.alive=false; e.deadT=0; if(B.hp<B.max) B.hp++; B.lastHp=B.hp; burst(cx,B.y+B.h/2,theme.slime,18,4); sfx('slime'); } }
        B.barra={v:Math.max(0,B.plazo),max:B.plazoMax,c:'#e0a23b'};
        B.aviso=B.plazo>0?`¡Apaga sus ${hijos.length} slimes antes de que se los coma!`:'¡Se está comiendo sus slimes!';
      } else { B.plazo=0; B.barra=null; }
      const enTrono=rev&&B.state==='trono';
      B.vuln=!hijos.length&&(!rev||enTrono); B.harm=true;
      if(!hijos.length) B.aviso=!rev?'¡Ahora! Está solo: pégale':enTrono?'¡Está en su trono! Sube con doble salto y pégale':'En el piso su gelatina es dura: espera a que suba al trono';
      if(B.state==='idle'){ B.vy=Math.min(B.vy+0.55,14); moveY(B,B.vy);
        if(B.t>(fast?38:55)){
          if(rev&&B.saltos>=3&&!hijos.length){ B.state='sube'; B.t=0; B.saltos=0; B.x0=B.x; B.y0=B.y; sfx('jump'); }
          else { B.state='jump'; B.t=0; B.vy=-13; const s=(Math.sign(pcx-cx)||1)*(B.huye?-1:1); B.huye=false; B.vx=s*(fast?4.2:rev?3.8:3.2); } } }
      else if(B.state==='jump'){ if(moveX(B,B.vx)) B.vx*=-1; B.vy=Math.min(B.vy+0.55,14); moveY(B,B.vy);
        if(B.onGround&&B.t>5){ B.state='idle'; B.t=0; B.saltos=(B.saltos||0)+1; B.brincos=(B.brincos||0)+1; shakeAmt=6; sfx('land'); burst(cx,B.y+B.h,theme.slime,12,3);
          if(B.brincos%(rev?3:4)===0) jefeLlama(B,rev?2:1); } }
      else if(B.state==='sube'){ const u=Math.min(1,B.t/50), tx=GW*T/2-B.w/2, ty=B.trono-B.h; B.x=B.x0+(tx-B.x0)*u; B.y=B.y0+(ty-B.y0)*u-Math.sin(u*Math.PI)*70; B.vy=0;
        if(u>=1){ B.state='trono'; B.t=0; shakeAmt=8; sfx('land'); jefeLlama(B,2); } }
      else if(B.state==='trono'){ if(B.t%70===40){ B.tiroLt=lt; const vx=(pcx-cx)/50; shots.push({x:cx,y:B.y+6,vx:Math.max(-7,Math.min(7,vx)),vy:-7,g:0.36,r:11,kind:'jalea'}); sfx('pop'); }
        if(B.t>(fast?300:360)){ B.state='idle'; B.t=0; B.saltos=0; B.state='jump'; B.vy=-6; B.vx=(Math.sign(pcx-cx)||1)*4; } }
    },
    golpe(B){   // se parte en slimes y se aleja de un salto
      const n=B.rev?3:2, cx=B.x+B.w/2; B.plazoMax=B.plazo=B.rev?400:460; B.huye=false;
      const P=players[0], s=cx<P.x+P.w/2?-1:1;   // salen hacia el lado contrario del robot
      for(const p of players) p.inv=Math.max(p.inv,45);
      for(let i=0;i<n;i++) enemies.push({x:Math.max(4,Math.min(GW*T-36,cx-16+s*(10+i*34))),y:B.y+B.h-34,w:32,h:26,vy:-6-i,dir:s,alive:true,deadT:0,onGround:false,hijo:true}); B.state='jump'; B.t=0; B.vy=-13; B.vx=(cx<P.x+P.w/2?-1:1)*4.5; burst(cx,B.y+B.h/2,theme.slime,26,5); sfx('slime');
    },
    duro(B,p){ jefeDuro(p,enemies.some(e=>e.hijo&&e.alive)?'¡Primero sus slimes!':'¡Aquí es de gelatina dura!'); }
  },

  /* --- Murciélago Gigante --- */
  murcielago:{
    paso(B,P,pcx,bcx){
      const rev=B.rev, fast=B.hp<=2, sala=GW*T, meta=140, picaY=B.suelo-23-B.h;
      if(B.luz==null){ B.luz=0; B.vueltas=0; }
      const alumbrado=litAt(bcx,B.y+B.h/2), arriba=B.state==='fly'||B.state==='warn'||B.state==='dive';
      if(arriba){ B.luz=Math.max(0,B.luz+(alumbrado?1:-0.3)); if(alumbrado&&lt%6===0) parts.push({x:bcx+(Math.random()-.5)*50,y:B.y+B.h/2,vx:0,vy:-1,life:18,color:'#ffe9a8',size:3,float:true}); }
      B.barra={v:arriba?B.luz:meta,max:meta,c:'#ffd60a'};
      B.aviso=B.state==='dizzy'||B.state==='fall'?'¡Cayó encandilado! Corre y pégale':B.state==='grito'?'¡Va a chillar! Solo el escudo aguanta ese sonido':alumbrado?'💡 ¡La luz le molesta! No dejes de alumbrarlo':'💡 Alúmbralo de cerca con la linterna hasta que caiga';
      if(arriba&&B.luz>=meta){ B.state='fall'; B.t=0; B.vy=0; B.harm=false; B.luz=0; B.ondaX=null; B.peligro=false; sfx('hit'); burst(bcx,B.y+B.h/2,'#ffd60a',22,4); return; }
      if(B.state==='fly'){ B.harm=B.t>40; B.vuln=false;
        let tx=pcx-B.w/2+Math.sin(lt*0.035)*110; if(alumbrado) tx=B.x+(Math.sign(bcx-pcx)||1)*60;   // huye de la luz
        tx=Math.max(T+4,Math.min(sala-T-4-B.w,tx)); const v=alumbrado?1.7:2.8; B.x+=Math.max(-v,Math.min(v,tx-B.x));
        B.y+=(B.suelo-165+Math.sin(lt*0.06)*16-B.y)*0.06;
        if(rev&&B.t===80){ B.state='grito'; B.t=0; }
        else if(B.t>(fast?150:200)){ B.state='warn'; B.t=0; sfx('hurt'); } }
      else if(B.state==='warn'){ if(B.t>(fast?26:34)){ B.state='dive'; B.t=0; B.x0=B.x; B.y0=B.y; const s=Math.sign(pcx-bcx)||1; B.x1=Math.max(T+4,Math.min(sala-T-4-B.w,pcx-B.w/2+s*190)); B.dir=s; sfx('dash'); } }
      else if(B.state==='dive'){ const n=fast?58:70, u=Math.min(1,B.t/n); B.vx=B.dir; B.x=B.x0+(B.x1-B.x0)*u; B.y=B.y0+(picaY-B.y0)*Math.pow(Math.sin(u*Math.PI),0.6);
        if(u>=1){ B.state='fly'; B.t=0; } }
      else if(B.state==='grito'){   // revancha: onda de sonido de pared a pared (como un láser, la ve «¿peligro delante?»)
        B.harm=true; if(B.t===1){ B.lado=bcx<sala/2?1:-1; sfx('hurt'); }
        if(B.t===42) B.ondaX=B.lado>0?T:sala-T;
        if(B.t>=42){ B.ondaX+=B.lado*9; for(const p of players) if(overlap(p,{x:B.ondaX-8,y:0,w:16,h:B.suelo})) killPlayer(p,'laser');
          if(B.ondaX<T-8||B.ondaX>sala-T+8){ B.ondaX=null; B.state='fly'; B.t=81; } }
        B.peligro=B.ondaX!=null; }
      else if(B.state==='fall'){ B.harm=false; B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy); if(B.onGround){ B.state='dizzy'; B.t=0; shakeAmt=6; sfx('land'); } }
      else if(B.state==='dizzy'){ B.harm=false; B.vuln=true; if(B.t>(fast?110:135)){ B.state='fly'; B.t=0; B.vuln=false; } }
    },
    golpe(B){ B.state='fly'; B.t=0; B.vuln=false; B.luz=0; jefeLlama(B,B.rev?3:2); },
    duro(B,p){ jefeDuro(p,'¡Primero hazlo caer con la luz!'); }
  },

  /* --- Yeti --- */
  yeti:{
    paso(B,P,pcx,bcx){
      const rev=B.rev, fast=B.hp<=2;
      if(B.arm==null){ B.arm=3; B.dados=0; }
      if(B.state!=='salto'){ B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy); }
      if(B.rachaT>0&&--B.rachaT===0) B.racha=0;
      // el robot devuelve las bolas de nieve con «pegar»
      for(const s of shots) if(s.kind==='snow'&&!s.dev) for(const p of players) if(p.hitT>0&&overlap({x:(p.facing>0?p.x+p.w-6:p.x-42)-s.r,y:p.y-12-s.r,w:48+2*s.r,h:p.h+16+2*s.r},{x:s.x,y:s.y,w:1,h:1})){
        s.dev=true; const dx=bcx-s.x, n=Math.max(8,Math.abs(dx)/10); s.g=0; s.vx=dx/n; s.vy=(B.y+B.h*0.45-s.y)/n; burst(s.x,s.y,'#ffffff',10,3); sfx('hit'); p.inv=Math.max(p.inv,8); }
      for(const s of shots) if(s.dev&&!s.dead&&overlap({x:s.x-s.r,y:s.y-s.r,w:2*s.r,h:2*s.r},B)){ s.dead=true; burst(s.x,s.y,'#d6f0fc',14,3); if(B.arm>0) this.rompe(B); }
      B.barra={v:B.arm,max:3,c:'#64b5e8',pasos:3};
      B.aviso=B.state==='stunned'?`¡Sin armadura! Pégale (${2-B.dados} más)`:'🧊 Rompe su armadura: devuélvele las bolas de nieve con tu golpe';
      if(B.state==='idle'){ B.state='walk'; B.t=0; }
      if(B.state==='walk'){ B.harm=true; B.vuln=false; B.dir=Math.sign(pcx-bcx)||1;
        if(!rev&&Math.abs(pcx-bcx)>90){ const nx=B.dir>0?B.x+B.w+4:B.x-4; if(solidAt(Math.floor(nx/T),Math.floor((B.y+B.h+4)/T))) moveX(B,B.dir*1.2); }
        if(B.t>(fast?45:65)){ B.rondas=(B.rondas||0)+1; B.state=B.rondas%3===0?'ruge':'throw'; B.t=0; B.throws=fast||rev?4:3; } }
      else if(B.state==='throw'){ B.dir=Math.sign(pcx-bcx)||1;
        if(B.t%42===21&&B.throws>0){ B.throws--; B.tiroLt=lt; const n=55, g=0.3, y0=B.y+14, dy=P.y+P.h/2-y0; shots.push({x:bcx+B.dir*20,y:y0,vx:(pcx-bcx-B.dir*20)/n,vy:(dy-0.5*g*n*n)/n,g,r:12,kind:'snow'}); sfx('drop'); }
        if(B.throws<=0&&B.t%42===20){ B.state='walk'; B.t=0; } }
      else if(B.state==='ruge'){ B.harm=true; if(B.t===1){ sfx('hurt'); for(let i=0;i<(rev?4:3);i++) warns.push({x:Math.max(60,Math.min(GW*T-60,pcx+(i-1)*95)),t:44+i*12,kind:'hielo'}); }
        shakeAmt=Math.max(shakeAmt,2); if(B.t>60){ B.state='walk'; B.t=0; } }
      else if(B.state==='stunned'){ B.harm=false; B.vuln=true; if(B.t>(rev?150:180)) this.congela(B,P); }
      else if(B.state==='salto'){ const u=Math.min(1,B.t/55); B.harm=u>0.2&&u<0.95; B.x=B.x0+(B.x1-B.x0)*u; B.y=B.y0+(B.y1-B.y0)*u-Math.sin(u*Math.PI)*110; B.vy=0; if(u>=1){ B.state='walk'; B.t=0; shakeAmt=8; sfx('land'); } }
    },
    rompe(B){ B.arm--; shakeAmt=5; sfx('pop'); burst(B.x+B.w/2,B.y+B.h/2,'#9be7ff',18,4); if(B.arm<=0){ B.state='stunned'; B.t=0; B.dados=0; sfx('boom'); shots=shots.filter(s=>s.kind!=='snow'||s.dev); } },
    // se vuelve a cubrir de hielo y salta al otro lado (en la revancha, al otro risco)
    congela(B){ B.arm=3; B.vuln=false; B.state='salto'; B.t=0; B.x0=B.x; B.y0=B.y; const izq=B.x+B.w/2>GW*T/2, c=izq?(B.rev?2:3):GW-(B.rev?3:4); B.x1=c*T+T/2-B.w/2; B.y1=jefeSueloEn(B.rev?c:1+c%GW)-B.h; if(!B.rev) B.y1=B.suelo0-B.h;
      sfx('shield'); jefeLlama(B,1,{x:B.x+B.w/2,y:B.y+B.h}); },
    golpe(B){ B.dados++; if(B.dados>=2) this.congela(B); },
    duro(B,p){ if(B.state==='salto') return; B.racha=(B.racha||0)+1; B.rachaT=40; sfx('shield'); burst(B.x+B.w/2,B.y+B.h/2,'#d6f0fc',5,2); if(B.racha>=3){ B.racha=0; if(B.arm>0) this.rompe(B); } else jefeDuro(p,'¡Hielo! Golpes seguidos: '+B.racha+' de 3'); }
  },

  /* --- Mecha X --- */
  mecha:{
    paso(B,P,pcx){
      const rev=B.rev, fast=B.hp<=3; B.y=B.baseY+Math.sin(lt*0.05)*3; B.harm=false;
      if(B.state==='bombs'){ B.state='amarillo'; B.t=0; B.sigue='rojo'; }
      B.peligro=B.state==='rojo'||(B.state==='amarillo'&&B.sigue==='rojo'&&B.t>18);
      B.barra=null;
      if(B.state==='amarillo'){ B.vuln=false; B.aviso='🟡 Está cambiando de color…'; if(B.t>32){ B.state=B.sigue; B.t=0; B.dados=0; B.dura=(rev?95:130)+Math.floor(Math.random()*70); if(B.state==='rojo'){ sfx('hurt'); if(!B.primera){ B.primera=true; } else jefeLlama(B,rev?2:1,{x:pcx<7*T?11*T:2.5*T}); } else sfx('coin'); } }
      else if(B.state==='rojo'){ B.vuln=false; B.aviso='🔴 ¡ROJO! Cúbrete con el escudo';
        if(B.t===45||B.t===(fast?95:110)) jefeRayoSala(B);
        if(B.t>(fast?120:140)){ B.state='amarillo'; B.t=0; B.sigue=Math.random()<(B.repite?0:0.25)?'rojo':'azul'; B.repite=B.sigue==='rojo'; } }
      else if(B.state==='azul'){ B.vuln=true; B.repite=false; B.aviso=rev?'🔵 ¡AZUL! Lánzale un orbe al núcleo':'🔵 ¡AZUL! Corre y pégale';
        if(B.t%80===22){ B.tiroLt=lt; warns.push({x:pcx,t:40,kind:'bomb'}); }
        if(B.t>B.dura){ B.state='amarillo'; B.t=0; B.sigue='rojo'; } }
    },
    golpe(B){ if(++B.dados>=2){ B.state='amarillo'; B.t=0; B.sigue='rojo'; B.vuln=false; } },
    duro(B,p){ jefeDuro(p,B.rev&&B.state==='azul'?'¡Mi golpe no le hace nada! Necesito orbes ⚡':'¡Solo cuando está azul!'); }
  },

  /* --- Robot de pruebas --- */
  bigbot:{
    paso(B,P,pcx,bcx){
      const rev=B.rev, fast=B.hp<=2, suelo=B.y+B.h;
      if(B.campo==null){ B.campo=true; B.carga=0; B.pide=2; B.ants=(level.antenas||[]).map(([c,r])=>({x:c*T+T/2,y:r*T+T,on:false})); }
      B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
      // el ayudante toca las antenas de la plataforma: con todas prendidas, el campo se apaga un rato
      if(B.campo&&B.ants.length){ for(const a of B.ants) if(!a.on&&npcs.some(n=>n.off<=0&&Math.abs(n.x+n.w/2-a.x)<30&&Math.abs(n.y+n.h-a.y)<30)){ a.on=true; sfx('coin'); burst(a.x,a.y-20,'#30d158',14,3); }
        if(B.ants.every(a=>a.on)) this.apaga(B,rev?200:230); }
      if(!B.campo&&--B.sinCampo<=0) this.prende(B);
      B.vuln=!B.campo; B.harm=B.state!=='pregunta';
      B.barra=B.campo?(rev?{v:B.carga,max:B.pide,c:'#64d2ff',pasos:B.pide}:{v:B.ants.filter(a=>a.on).length,max:Math.max(1,B.ants.length),c:'#30d158',pasos:Math.max(1,B.ants.length)}):{v:B.sinCampo,max:B.sinCampoMax,c:'#ffd60a'};
      B.aviso=!B.campo?'⚡ ¡Sin campo de energía! Pégale ahora':B.state==='pregunta'?'❓ ¿Cuántos orbes lanzaste en total? ¡Dilo!':rev?`Dale ${B.pide} orbes a su campo de energía`:'Tu ayudante 🤝 tiene que tocar las dos antenas de arriba';
      if(B.state==='idle'){ B.state='walk'; B.t=0; }
      if(B.state==='walk'){ if(moveX(B,B.dir*(fast?2.4:1.7))) B.dir*=-1; if(B.t>(fast?70:95)){ B.state='shoot'; B.t=0; B.shots=fast?4:3; B.dir=Math.sign(pcx-bcx)||1; } }
      else if(B.state==='shoot'){ if(B.t%28===12&&B.shots>0){ const alto=B.shots%2===1; B.shots--; B.tiroLt=lt; shots.push({x:bcx+B.dir*30,y:alto?suelo-31:suelo-11,vx:B.dir*(fast?5.6:4.8),vy:0,g:0,r:8,kind:'orb'}); sfx('laser'); }
        if(B.t>(fast?115:100)){ B.vueltas=(B.vueltas||0)+1; B.state=B.vueltas%2?'jump':'walk'; B.t=0; if(B.state==='jump'){ B.vy=-13; B.vx=Math.max(-5,Math.min(5,(pcx-bcx)/38)); } else B.dir=Math.sign(pcx-bcx)||1; } }
      else if(B.state==='jump'){ if(moveX(B,B.vx)) B.vx*=-1; if(B.onGround&&B.t>5){ B.state='walk'; B.t=0; B.dir=Math.sign(pcx-bcx)||1; shakeAmt=7; sfx('land'); burst(bcx,suelo,'#bf5af2',16,4); } }
      else if(B.state==='pregunta'){   // revancha: hay que decir cuántos orbes se lanzaron (una variable que los cuenta)
        for(const p of players) if(p.dijoLt!=null&&p.dijoLt>=lt-1&&p.bubble!==B.oido){ B.oido=p.bubble;
          if(String(p.bubble).trim()===String(PW.lanzados)){ this.apaga(B,230); B.state='walk'; B.t=0; }
          else { sfx('lose'); if(B.hp<B.max) B.hp++; B.state='walk'; B.t=0; B.carga=0; p.bubble='Lancé '+PW.lanzados+', no '+String(p.bubble).slice(0,12); p.bubbleT=110; }
          break; }
        if(B.state==='pregunta'&&B.t>300){ B.state='walk'; B.t=0; B.carga=0; } }
    },
    apaga(B,n){ B.campo=false; B.sinCampo=B.sinCampoMax=n; B.dados=0; B.carga=0; for(const a of B.ants) a.on=false; sfx('door'); shakeAmt=6; burst(B.x+B.w/2,B.y+B.h/2,'#64d2ff',26,5); },
    prende(B){ B.campo=true; B.vuln=false; B.pide=B.hp<=3?3:2; sfx('shield'); jefeLlama(B,B.rev?2:1); },
    orbe(B,o){ if(B.vuln&&B.inv<=0) pwDanoJefe(B,o.x,o.y); else if(B.rev&&B.campo&&B.state!=='pregunta'){ B.carga++; sfx('coin'); if(B.carga>=B.pide){ B.state='pregunta'; B.t=0; B.oido=null; shots=[]; sfx('power'); } } },
    golpe(B){ const P=players[0]; moveX(B,(B.x+B.w/2<P.x+P.w/2?-1:1)*30); if(++B.dados>=2) this.prende(B); },   // el golpe lo empuja
    duro(B,p){ jefeDuro(p,'¡El campo de energía me rebota!'); }
  },

  /* --- Escarabajo Gigante --- */
  escarabajo:{
    paso(B,P,pcx,bcx){
      const rev=B.rev, fast=B.hp<=2, enPiso=P.y+P.h>B.y-2*T;
      if(!B.pil){ B.pil=[]; B.tot=0; for(let c=0;c<GW;c++) if(at(c,Math.round(B.suelo0/T)-1)==='T') B.tot++; }
      B.vuln=false; B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
      // los pilares rotos vuelven a salir de la arena
      for(const q of B.pil) if(--q.t<=0){ const caja={x:q.c*T-2,y:q.r0*T-2,w:T+4,h:q.n*T+4}; if(players.some(p=>overlap(p,caja))||overlap(B,caja)){ q.t=20; continue; } for(let r=q.r0;r<q.r0+q.n;r++) grid[r][q.c]='T'; burst(q.c*T+T/2,(q.r0+q.n)*T,'#e8c27a',14,3); sfx('drop'); }
      B.pil=B.pil.filter(q=>q.t>0);
      B.aviso=B.state==='dizzy'?'¡Boca arriba! Cáele encima desde lo alto':rev?'Haz que choque con la columna y vuelve arriba con tu portal':B.tot-B.pil.length>1?'Trepa un pilar: cuando choque, cáele encima':'¡Casi no quedan pilares!';
      B.barra=rev?null:{v:B.tot-B.pil.length,max:Math.max(1,B.tot),c:'#c98a3a',pasos:Math.max(1,B.tot)};
      // caerle encima
      if(B.state==='dizzy'&&B.inv<=0) for(const p of players) if(p.vy>=4&&p.y+p.h>=B.y&&p.y<B.y&&p.x+p.w>B.x&&p.x<B.x+B.w){ pwDanoJefe(B,p.x+p.w/2,B.y); p.vy=-9; p.inv=Math.max(p.inv,30); return; }
      if(B.state==='idle'){ B.state='walk'; B.t=0; }
      if(B.calma>0) B.calma--;   // recién golpeado: unos cuadros quieto y sin hacer daño
      if(B.state==='walk'){ B.harm=!(B.calma>0); B.dir=Math.sign(pcx-bcx)||1; if(!B.calma&&enPiso&&Math.abs(pcx-bcx)>60) moveX(B,B.dir*1.1);
        if(B.t>(fast?45:65)&&(!rev||enPiso)){ B.state='throw'; B.t=0; B.throws=fast||rev?3:2; } }
      else if(B.state==='throw'){ if(B.t%26===13&&B.throws>0){ B.throws--; B.tiroLt=lt; shots.push({x:bcx,y:B.y+10,vx:(pcx-bcx)/42,vy:-8,g:0.38,r:10,kind:'arena'}); sfx('drop'); } if(B.t>(fast?90:70)){ B.state='prep'; B.t=0; B.dir=Math.sign(pcx-bcx)||1; } }
      else if(B.state==='prep'){ shakeAmt=Math.max(shakeAmt,2); if(B.t>(fast?36:46)){ B.state='roll'; B.t=0; sfx('dash'); } }
      else if(B.state==='roll'){ if(moveX(B,B.dir*(rev?7.5:fast?7:6))) this.choca(B); else if(lt%3===0) burst(bcx-B.dir*30,B.y+B.h,'#e8c27a',2,1.5); }
      else if(B.state==='dizzy'){ B.harm=false; if(B.t>(rev?170:fast?105:130)){ B.state='walk'; B.t=0; } }
    },
    choca(B){
      const c=Math.floor((B.dir>0?B.x+B.w+4:B.x-4)/T), r=Math.round(B.suelo0/T)-1, pared=c<=0||c>=GW-1;
      shakeAmt=9; sfx('hit'); burst(B.dir>0?B.x+B.w:B.x,B.y+B.h/2,'#e8c27a',20,4); B.t=0;
      if(at(c,r)==='T'){ let r0=r; while(at(c,r0-1)==='T') r0--; for(let k=r0;k<=r;k++){ grid[k][c]='.'; burst(c*T+T/2,k*T+T/2,'#d9a55a',10,3); } sfx('boom'); B.pil.push({c,r0,n:r-r0+1,t:540}); B.state='dizzy';
        if(B.pil.length>=B.tot){ if(B.hp<B.max) B.hp++; for(const q of B.pil) q.t=200; } }   // sin pilares: la arena lo cura y los levanta otra vez
      else B.state=B.rev&&!pared?'dizzy':'walk';
    },
    golpe(B){ B.state='walk'; B.t=-30; B.calma=60; B.harm=false; jefeLlama(B,B.rev?2:1); },
    duro(B,p){ jefeDuro(p,B.state==='dizzy'?'¡Desde el piso no! Hay que caerle encima':'¡Su caparazón es muy duro!'); }
  },

  /* --- Máquina Arcade --- */
  arcade:{
    paso(B,P,pcx,bcx){
      const rev=B.rev, fast=B.hp<=2, suelo=B.y+B.h, arriba=q=>!rev||q.y<suelo;
      if(!B.fila) B.fila=[];
      B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
      if(B.state==='idle'){ B.state='walk'; B.t=0; }
      if(!B.juego){ if(!B.fila.length) B.fila=[1,2,3].sort(()=>Math.random()-0.5); B.juego=B.fila.pop(); }
      // «ruido»: si un robot habla con la pantalla apagada, la máquina se repara 1
      if(B.ruidoT>0) B.ruidoT--;
      if(level.ruido&&(B.state==='walk'||B.state==='shoot')&&players.some(q=>q.dijoLt!=null&&q.dijoLt>=lt-1)){ if(!(B.ruidoT>0)){ B.ruidoT=90; if(B.hp<B.max) B.hp++; sfx('lose'); } }
      const nom=['','SUMA','RESTA','MULTIPLICACIÓN'][B.juego];
      B.aviso=B.state==='dizzy'?(rev?'¡Te mandó al sótano! Vuelve con tu portal y pégale':'¡GAME OVER! Pégale ahora'):B.state==='pantalla'?`🎮 Juego ${B.juego}: ${nom}. ¡Di el resultado!`:`Cargando el juego ${B.juego}…`;
      if(B.state==='walk'){ B.harm=true; B.vuln=false; B.dir=Math.sign(pcx-bcx)||1; if(Math.abs(pcx-bcx)>60) moveX(B,B.dir*(fast?1.6:1.1));
        if(B.t>(fast?50:70)){ B.state='shoot'; B.t=0; B.shots=fast?4:3; if(B.juego===3) jefeLlama(B,rev?2:1); } }
      else if(B.state==='shoot'){   // cada juego ataca distinto: 1 bolitas · 2 bloques que caen · 3 drones (y menos bolitas)
        if(B.t%26===10&&B.shots>0){ B.shots--; B.tiroLt=lt;
          if(B.juego===2) warns.push({x:Math.max(30,Math.min(GW*T-30,pcx)),t:40,kind:'bloque'});
          else if(B.juego===1||B.shots%2){ const alto=B.shots%2===1; shots.push({x:bcx+B.dir*30,y:alto?suelo-31:suelo-11,vx:B.dir*(fast?6:5),vy:0,g:0,r:8,kind:'orb'}); sfx('laser'); } }
        if(B.t>(fast?110:95)){ B.state='pantalla'; B.t=0; const r=(a,b)=>a+Math.floor(Math.random()*(b-a+1)); B.numA=r(4,9); B.numB=B.juego===2?r(1,B.numA-1):r(2,9); B.dijo={}; sfx('coin'); } }
      else if(B.state==='pantalla'){ B.harm=true; const bien=B.juego===1?B.numA+B.numB:B.juego===2?B.numA-B.numB:B.numA*B.numB;
        for(const q of players){ if(!arriba(q)||!(q.bubbleT>0&&q.bubble)||!(q.dijoLt>=lt-B.t)||B.dijo[q.i]===q.bubble) continue; B.dijo[q.i]=q.bubble;
          if(String(q.bubble).trim()===String(bien)){ JEFES_EXTRA.arcade.marear(B); if(rev) this.expulsa(B); break; } else sfx('lose'); }
        if(B.state==='pantalla'&&B.t>(fast?120:150)){ B.state='walk'; B.t=0; B.juego=0; } }
      else if(B.state==='dizzy'){ B.harm=false; B.vuln=true; if(B.t>(rev?190:fast?100:130)){ B.state='walk'; B.t=0; B.vuln=false; B.juego=0; } }
    },
    // revancha: al perder, la máquina manda al robot al sótano; solo se vuelve con el portal (o apagándose)
    expulsa(B){ const [c,r]=level.sotano; for(const p of players){ burst(p.x+p.w/2,p.y+p.h/2,'#bf5af2',18,4); p.x=c*T+7; p.y=r*T+T-p.h; p.vy=0; p.vx=0; p.cdV=6; p.inv=Math.max(p.inv,20); burst(p.x+p.w/2,p.y+p.h/2,'#bf5af2',18,4); } sfx('dash'); },
    golpe(B){ B.state='walk'; B.t=0; B.vuln=false; B.juego=0; },
    duro(B,p){ jefeDuro(p,'¡Primero dile el resultado!'); }
  },

  /* --- Nube Tormenta --- */
  tormenta:{
    paso(B,P,pcx,bcx){
      const rev=B.rev, fast=B.hp<=2, alto=13, sala=GW*T, cama={x:400-B.w/2,y:3*T-B.h}, pr=level.pararrayos||[600];
      if(!B.falsas){ B.falsas=[{x:B.x,y:B.y},{x:B.x,y:B.y}]; B.vara=0; B.lugares=[0,1,-1]; }
      const mezcla=()=>{ B.lugares=[-1,0,1].sort(()=>Math.random()-0.5); };
      if(B.state==='idle'){ B.state='sube'; B.t=0; mezcla(); }
      const meta=(k)=>Math.max(8,Math.min(sala-8-B.w,pcx+k*170-B.w/2));
      const cielo=B.state==='vuela'||B.state==='carga'||B.state==='rayo';
      // las falsas acompañan a la de verdad (nadie las puede golpear) y sueltan granizo
      B.falsas.forEach((f,i)=>{ f.vis=cielo||B.state==='sube'; const tx=meta(B.lugares[i+1]), v=2.4; f.x+=Math.max(-v,Math.min(v,tx-f.x)); f.y=alto+Math.sin(lt*0.07+i*2)*6;
        if(B.state==='vuela'&&(B.t+i*45)%(fast?80:100)===60) warns.push({x:f.x+B.w/2,t:42,kind:'hielo'}); });
      B.peligro=false; B.barra=null;
      if(B.state==='vuela'){ B.harm=false; B.vuln=false; const tx=meta(B.lugares[0]), v=fast?3.2:2.7;
        B.x+=Math.max(-v,Math.min(v,tx-B.x)); B.y+=(alto+Math.sin(lt*0.07)*6-B.y)*0.1;
        B.aviso='✨ Lleva la nube que brilla al pararrayos';
        if(B.t>(fast?200:240)){ B.state='carga'; B.t=0; sfx('hurt'); } }
      else if(B.state==='carga'){ B.aviso='⚡ ¡Va a caer un rayo! Quítate de debajo'; if(B.t>42){ B.state='rayo'; B.t=0; } }
      else if(B.state==='rayo'){
        if(B.t===1){ B.rayoX=bcx; shakeAmt=9; sfx('boom'); const vx=pr[B.vara%pr.length]; for(const p of players) if(Math.abs(p.x+p.w/2-bcx)<34) killPlayer(p,'laser'); B.dio=Math.abs(vx-bcx)<56; if(B.dio){ burst(vx,B.suelo0-90,'#ffd60a',34,6); sfx('power'); } }
        B.aviso=B.dio?'¡Le dio al pararrayos! Se quedó sin fuerza':'Falló el pararrayos… ¡otra vez!';
        if(B.t>26){ B.state=B.dio?(rev?'furia':'baja'):'vuela'; B.t=0; mezcla(); } }
      else if(B.state==='furia'){   // revancha: antes de bajar llena la sala de truenos (escudo automático)
        B.harm=false; B.peligro=true; B.aviso='⚡ ¡Truenos en toda la sala! Solo te salva el escudo'; if(B.t===45||B.t===100) jefeRayoSala(B); if(B.t>120){ B.state='baja'; B.t=0; } }
      else if(B.state==='baja'){ B.harm=false; const dx=cama.x-B.x, dy=cama.y-B.y; B.x+=Math.max(-4,Math.min(4,dx)); B.y+=Math.max(-2,Math.min(2,dy)); B.aviso='Baja a descansar en la plataforma…';
        if(Math.abs(dx)<1&&Math.abs(dy)<1){ B.state='descansa'; B.t=0; B.hielo=rev; sfx('glide'); } }
      else if(B.state==='descansa'){ B.harm=false; B.vuln=!B.hielo; B.aviso=B.hielo?'🧊 Está cubierta de hielo: rómpelo con un orbe y pégale':'💤 ¡La nube descansa! Pégale'; if(B.t>(fast?170:210)){ B.state='sube'; B.t=0; B.vuln=false; } }
      else if(B.state==='sube'){ B.harm=false; B.vuln=false; B.y-=2.5; B.aviso=''; if(B.y<=alto){ B.y=alto; B.state='vuela'; B.t=0; } }
      if(level.trueno){ const c=B.state==='descansa'||B.state==='furia'; for(const q of players){ if(c&&!q.congela){ q.bubble='⚡ ¡Trueno! Mis teclas no arrancan nada'; q.bubbleT=70; } q.congela=c; } }
    },
    orbe(B,o){ if(B.hielo&&B.state==='descansa'){ B.hielo=false; sfx('pop'); burst(o.x,o.y,'#9be7ff',24,4); } else if(B.vuln&&B.inv<=0) pwDanoJefe(B,o.x,o.y); },
    golpe(B){ B.state='sube'; B.t=0; B.vuln=false; B.vara++; shakeAmt=6; jefeLlama(B,1); },
    duro(B,p){ jefeDuro(p,B.hielo?'¡Está cubierta de hielo!':'¡Todavía no descansa!'); }
  }
};

/* el motor (10-motor.js) llama aquí una vez por cuadro */
function jefePaso(B,P,pcx,bcx){
  jefeLlamadas(B); if(B.pulso>0) B.pulso--;
  JEFES_N[B.kind].paso(B,P,pcx,bcx);
}
// datos extra al crear el jefe (mkBoss)
function jefePrepara(B,a){
  B.llam=[]; B.suelo0=a.r*T+T; B.rev=!!level.revancha; if(!JEFES_N[B.kind]) return;
  B.trono=level.trono?level.trono*T:0; if(level.jefeSuelo) B.suelo0=level.jefeSuelo*T;
  if(B.rev) B.name=B.name+' · Revancha'; B.soloOrbe=B.rev&&B.kind==='mecha';
}

/* --- dibujo --- */
// detrás del jefe: antenas, pararrayos, nubes falsas y aura de color
function jefeDrawAtras(){
  const B=boss; if(!B||!B.llam) return; const bcx=B.x+B.w/2, cy=B.y+B.h/2;
  if(B.kind==='bigbot') for(const a of B.ants||[]){ ctx.fillStyle='#4b5563'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.5; rr(a.x-9,a.y-8,18,8,3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(a.x,a.y-8); ctx.lineTo(a.x,a.y-34); ctx.stroke(); ctx.fillStyle=a.on?'#30d158':B.campo?'#ff453a':'#9aa0a8'; circ(a.x,a.y-38,7); ctx.fill(); ctx.stroke(); if(a.on){ ctx.strokeStyle='rgba(48,209,88,.6)'; circ(a.x,a.y-38,11+Math.sin(frame*0.2)*2); ctx.stroke(); } }
  if(B.kind==='tormenta'){
    (level.pararrayos||[600]).forEach((x,i)=>{ if(level.pararrayos.length>1&&i!==(B.vara||0)%level.pararrayos.length) return; const y=B.suelo0, on=B.state==='rayo'&&B.dio;
      ctx.strokeStyle='#3B2618'; ctx.lineWidth=9; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-92); ctx.stroke(); ctx.strokeStyle=on?'#ffd60a':'#c9853f'; ctx.lineWidth=5; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,y-92); ctx.stroke();
      ctx.fillStyle='#7d8494'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.5; rr(x-16,y-10,32,10,3); ctx.fill(); ctx.stroke(); ctx.fillStyle=on||frame%60<30?'#ffd60a':'#f2c230'; circ(x,y-96,8); ctx.fill(); ctx.stroke(); });
    if(B.state!=='dead') for(const f of B.falsas||[]) if(f.vis&&f.y!=null){ ctx.save(); ctx.globalAlpha=0.72; JEFES_EXTRA.tormenta.draw({kind:'tormenta',state:'falsa',t:1,x:f.x,y:f.y,w:B.w,h:B.h,hp:9,inv:0},f.x+B.w/2); ctx.restore(); }
    if(B.state==='vuela'||B.state==='carga'){ const r=74+Math.sin(frame*0.18)*6, g=ctx.createRadialGradient(bcx,cy,10,bcx,cy,r); g.addColorStop(0,'rgba(255,214,10,.75)'); g.addColorStop(1,'rgba(255,214,10,0)'); ctx.fillStyle=g; circ(bcx,cy,r); ctx.fill(); }
    if(B.state==='carga'&&frame%6<3){ ctx.strokeStyle='rgba(255,159,10,.9)'; ctx.setLineDash([10,8]); ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(bcx,B.y+B.h); ctx.lineTo(bcx,B.suelo0); ctx.stroke(); ctx.setLineDash([]); }
  }
  if(B.kind==='mecha'&&/rojo|azul|amarillo/.test(B.state)){ const c={rojo:'255,59,48',azul:'10,132,255',amarillo:'255,214,10'}[B.state], r=104+Math.sin(frame*0.2)*8, g=ctx.createRadialGradient(bcx,cy,16,bcx,cy,r); g.addColorStop(0,`rgba(${c},.85)`); g.addColorStop(0.6,`rgba(${c},.45)`); g.addColorStop(1,`rgba(${c},0)`); if(B.state!=='amarillo'||frame%10<6){ ctx.fillStyle=g; circ(bcx,cy,r); ctx.fill(); } }
}
// delante del jefe: remolinos de las criaturas, escudos, campo, rayos y corona de la revancha
function jefeDraw(){
  const B=boss; if(!B||!B.llam) return; const bcx=B.x+B.w/2, cy=B.y+B.h/2, vivo=B.state!=='dead';
  for(const q of B.llam){ const k=1-q.t/45, y=q.y-14; ctx.save(); ctx.translate(q.x,y); ctx.rotate(frame*0.25); ctx.strokeStyle='#7d3cff'; ctx.lineWidth=3.5; for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(0,0,6+i*6*k+4,i*2.1,i*2.1+2.4); ctx.stroke(); } ctx.restore(); }
  if(!vivo) return;
  const burbuja=(c,r)=>{ ctx.fillStyle=`rgba(${c},.2)`; ctx.strokeStyle=`rgba(${c},.9)`; ctx.lineWidth=3; circ(bcx,cy,r+Math.sin(frame*0.15)*3); ctx.fill(); ctx.stroke(); };
  if(B.kind==='slime'&&!B.vuln&&B.t!=null&&introT<=0) burbuja('155,69,214',B.w*0.68);
  if(B.kind==='yeti'&&B.arm>0){ ctx.save(); ctx.translate(bcx,cy); for(let i=0;i<B.arm;i++){ const a=frame*0.03+i*Math.PI*2/3, x=Math.cos(a)*46, y=Math.sin(a)*40; ctx.fillStyle='rgba(155,231,255,.9)'; ctx.strokeStyle='#3b7ea6'; ctx.lineWidth=2.5; ctx.save(); ctx.translate(x,y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0,-13); ctx.lineTo(9,0); ctx.lineTo(0,13); ctx.lineTo(-9,0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } ctx.fillStyle='rgba(155,231,255,.22)'; ctx.strokeStyle='rgba(59,126,166,.7)'; circ(0,0,54); ctx.fill(); ctx.stroke(); ctx.restore(); }
  if(B.kind==='bigbot'&&B.campo){ burbuja('100,210,255',72); if(B.state==='pregunta'){ cajaPapel(bcx-58,B.y-62,116,34,12); ctx.fillStyle='#3B2618'; ctx.font='800 17px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText('¿orbes? 🔢',bcx,B.y-39); } }
  if(B.kind==='bigbot'&&!B.campo&&frame%5===0) parts.push({x:B.x+Math.random()*B.w,y:B.y+Math.random()*B.h,vx:0,vy:-1,life:14,color:'#ffd60a',size:3,float:true});
  if(B.kind==='tormenta'){ if(B.state==='rayo'&&B.t<16){ const x=B.rayoX; ctx.strokeStyle='#fff3b0'; ctx.lineWidth=12; ctx.lineJoin='round'; ctx.beginPath(); ctx.moveTo(x,B.y+B.h-6); for(let y=B.y+B.h+20;y<B.suelo0;y+=34) ctx.lineTo(x+(Math.sin(y+frame)*14),y); ctx.lineTo(x,B.suelo0); ctx.stroke(); ctx.strokeStyle='#ffb703'; ctx.lineWidth=5; ctx.stroke(); } if(B.hielo&&B.state==='descansa') burbuja('155,231,255',62); }
  if(B.kind==='escarabajo') for(const q of B.pil||[]){ ctx.fillStyle='#d9a55a'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; const x=q.c*T+T/2, y=(q.r0+q.n)*T; for(const [a,b] of [[-10,8],[2,11],[12,7]]){ ctx.beginPath(); ctx.ellipse(x+a,y-b/2,b,b*0.7,0,0,Math.PI*2); ctx.fill(); ctx.stroke(); } }
  if(B.kind==='murcielago'&&B.ondaX!=null){ ctx.strokeStyle='rgba(191,90,242,.95)'; ctx.lineWidth=5; for(let k=0;k<3;k++){ ctx.globalAlpha=1-k*0.3; ctx.beginPath(); for(let y=0;y<=B.suelo;y+=20) ctx.lineTo(B.ondaX-B.lado*k*13+Math.sin(y*0.12+frame*0.6)*6,y); ctx.stroke(); } ctx.globalAlpha=1; }
  if(B.rev){ const im=typeof imgIlus==='function'&&imgIlus('acc_corona_oro'), y=B.y-(B.kind==='slime'?30:26)+Math.sin(frame*0.1)*3; if(im) { const k=im.width/128; ctx.drawImage(im,42*k,0,44*k,36*k,bcx-24,y-22,48,39); } else { ctx.font='26px serif'; ctx.textAlign='center'; ctx.fillText('👑',bcx,y+6); } }
}
// en la pantalla (encima de la oscuridad): destello del pulso y ojos de los murciélagos pequeños
function jefeDrawPantalla(){
  const B=boss; if(!B||!B.llam) return;
  if(B.pulso>0){ const r=(14-B.pulso)/14; ctx.fillStyle=`rgba(${B.kind==='tormenta'?'255,243,176':'255,90,80'},${0.38*(1-r)})`; ctx.fillRect(0,0,W,H); ctx.strokeStyle=B.kind==='tormenta'?'#ffd60a':'#ff453a'; ctx.lineWidth=10*(1-r)+2; circ(B.x+B.w/2-camX,B.y+B.h/2-camY,r*W); ctx.stroke(); }
  if(level.dark){ for(const e of enemies) if(e.alive&&e.kind==='murcielago'){ ctx.fillStyle='#ff9f0a'; const x=e.x+e.w/2-camX, y=e.y+e.h/2-camY; circ(x-4,y,2.4); ctx.fill(); circ(x+4,y,2.4); ctx.fill(); }
    if(B.ondaX!=null){ ctx.save(); ctx.translate(-camX,-camY); ctx.strokeStyle='#d59bff'; ctx.lineWidth=5; ctx.beginPath(); for(let y=0;y<=B.suelo;y+=20) ctx.lineTo(B.ondaX+Math.sin(y*0.12+frame*0.6)*6,y); ctx.stroke(); ctx.restore(); }
    for(const q of B.llam){ ctx.strokeStyle='#b48bff'; ctx.lineWidth=3; circ(q.x-camX,q.y-14-camY,10+(45-q.t)*0.2); ctx.stroke(); } }
}
// debajo de la barra de energía: segunda barra (slimes, luz, armadura, campo…) y qué hacer ahora
// jefes que pelean en lo alto (nubes, trono): su barra y los monitores van sobre el piso para no taparlos
const jefeAbajo=()=>!!(boss&&(boss.kind==='tormenta'||boss.trono));
function jefeHUD(){
  const B=boss; if(!B||!B.llam||!playing||introT>0||B.state==='dead') return;
  const ab=jefeAbajo(), cx=ab?423:W/2; let y=ab?452:56;
  if(B.barra){ const w=220, x=ab?20:W/2-w/2, q=B.barra, y0=y; if(ab) y=418; cajaPapel(x-6,y,w+12,18,8); ctx.fillStyle='rgba(59,38,24,.18)'; rr(x,y+5,w,8,4); ctx.fill(); const f=Math.max(0,Math.min(1,q.v/q.max)); if(f>0){ ctx.fillStyle=q.c; rr(x,y+5,Math.max(8,w*f),8,4); ctx.fill(); }
    if(q.pasos>1){ ctx.fillStyle='#3B2618'; for(let k=1;k<q.pasos;k++) ctx.fillRect(x+w*k/q.pasos-1,y+4,2,10); } y=ab?y0:y+24; }
  if(B.aviso){ ctx.textAlign='center'; let f=14; do ctx.font='800 '+f+'px '+LETRA_HUD; while(ab&&ctx.measureText(B.aviso).width>286&&--f>10); const w=ctx.measureText(B.aviso).width+24; cajaPapel(cx-w/2,y,w,25,11,.94); ctx.fillStyle='#3B2618'; ctx.fillText(B.aviso,cx,y+17); }
}

/* =========================================================
   LAS 8 REVANCHAS · level.revancha, level.jefeDe (el jefe normal), level.requiere (misión que enseña lo que falta),
   level.falta (texto del candado). Los bloques son los de la misión `requiere` más `extra`.
   ========================================================= */
const REV_V=rp('.',20), REV_M='#'+rp('.',18)+'#';
const ESCUDO_SI=B('si',{},[B('escudo')],B('speligro'));
const ESCUDO_AUTO=S(B('inicio'),B('siempre',{},[ESCUDO_SI]));
const NUBE_AUTO=(...ini)=>S(B('inicio'),B('siempre',{},[...ini,B('si',{},[B('pw_viajar'),B('si',{},[B('pw_orbe')],B('op_gt',{b:24},null,null,null,{a:B('pw_energia')})),B('pegar')],B('pw_descansa'))]));
const REVANCHAS=[
 {world:'pradera',boss:'slime',jefeDe:'b1',requiere:'ha',falta:'el doble salto (isla del Hielo)',jefeHp:7,trono:4,usaRobot:true,id:'b1r',title:'Revancha: Rey Slime',chips:['revancha','doble salto'],players:1,
  goal:'👑👑 Rey Slime está más grande y sube a un trono muy alto. Alcánzalo con doble salto y pégale 7 veces.',
  explain:'En el piso su gelatina es <b>dura</b>: ahí no le haces nada. Cada tres brincos <b>sube a su trono</b>, tan alto que un salto no alcanza: necesitas <b>doble salto</b>. Con cada golpe se parte en <b>3 slimes</b>. Si te apaga, <b>recupera energía</b>.',
  hint:'Espéralo a un lado del trono. Cuando suba, salta y en el aire presiona ↑ otra vez; muévete hacia la plataforma en lo más alto. Pega desde el borde. Después apaga los 3 slimes antes de que se acabe el tiempo.',
  sol:[CTRL_DJ], cheat:[CTRL_DASH],
  map:[REV_V,REV_V,REV_V,REV_V,rp('.',7)+'######'+rp('.',7),REV_V,REV_V,REV_V,REV_V,'.1............X.....',G20,G20]},
 {world:'cueva',boss:'murcielago',jefeDe:'b2',requiere:'b4',falta:'el escudo automático (jefe de la Fábrica)',jefeHp:5,dark:true,lamp:true,bateria:420,escudoSinPegar:true,mando:['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','KeyX','KeyL'],monitor:['speligro'],extra:['inicio','siempre','si','escudo','speligro'],id:'b2r',title:'Revancha: Murciélago Gigante',chips:['revancha','escudo automático','linterna'],players:1,
  goal:'👑👑 El Murciélago Gigante ahora chilla: su sonido cruza toda la cueva. Hazlo caer con la luz y pégale 5 veces.',
  explain:'Igual que antes, la <b>luz</b> lo hace caer. Pero ahora <b>chilla</b>: una onda de sonido cruza la cueva de pared a pared y solo la aguanta el <b>escudo</b>. Tu mando <b>no tiene tecla para el escudo</b> y con el escudo puesto no puedes pegar: tiene que ser <b>automático</b>. Si te apaga, <b>recupera energía</b>.',
  hint:'«al hacer clic en ▶» → «por siempre» → «si ¿peligro delante? entonces escudo». Con eso el sonido no te hace nada y tú te ocupas de la linterna y la batería.',
  sol:[[...CTRL_LUZ,ESCUDO_AUTO]], cheat:[CTRL_LUZ],
  map:[G20,REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,'#1........X........#',G20,G20]},
 {world:'hielo',boss:'yeti',jefeDe:'b3',requiere:'da',falta:'trepar paredes (isla del Desierto)',jefeHp:8,trepar:true,id:'b3r',title:'Revancha: Yeti',chips:['revancha','trepar','devolver'],players:1,
  goal:'👑👑 El Yeti vive en lo alto de dos riscos. Trepa hasta él, rompe su armadura y pégale 8 veces.',
  explain:'El Yeti te espera arriba y los riscos son <b>altísimos</b>: ni con doble salto llegas. Las paredes cafés se <b>trepan</b> con «subir». Rompe su armadura devolviéndole las bolas de nieve; después de 2 golpes <b>salta al otro risco</b>. Si te caes, vuelve a trepar. Si te apaga, <b>recupera energía</b>.',
  hint:'Pégate a la pared del risco y mantén ↑ para trepar. Arriba quédate lejos de él y golpea justo cuando llegue la bola. Para pasar al otro risco: corre, salta y usa el doble salto en la mitad.',
  sol:[CTRL_TREPA], cheat:[CTRL_ALL],
  map:[REV_V,REV_V,REV_V,REV_V,rp('.',17)+'X..',...Array(10).fill('######T......T######'),'######T..1...T######',G20,G20]},
 {world:'fabrica',boss:'mecha',jefeDe:'b4',requiere:'na',falta:'el orbe de energía (isla Neón)',jefeHp:8,energia:true,escudoSinPegar:true,mando:['ArrowRight','ArrowLeft','ArrowUp','KeyX','KeyZ'],monitor:['speligro'],extra:['inicio','siempre','si','escudo','speligro','pw_orbe','pw_energia','op_gt'],id:'b4r',title:'Revancha: Mecha X',chips:['revancha','orbe de energía','escudo automático'],players:1,
  goal:'👑👑 Mecha X tiene un núcleo blindado: solo le hacen daño los orbes de energía. Acierta 8.',
  explain:'Los golpes ya <b>no le hacen nada</b>. Cuando esté 🔵 <b>azul</b>, lánzale <b>orbes de energía</b> ⚡. Cuando esté 🔴 <b>rojo</b>, escudo automático. Cada orbe gasta energía: recárgala en el <b>cargador</b> del piso mientras esté rojo. Cambia de color más rápido y, si te apaga, <b>se repara</b>.',
  hint:'Necesitas dos programas: «por siempre: si ¿peligro delante? entonces escudo» y, en la tecla Z, «si mi energía > 24 entonces lanzar orbe». Quédate cerca del cargador: el orbe llega lejos.',
  sol:[[TK('ArrowRight','mover',{n:5}),TK('ArrowLeft','mover',{n:-5}),TK('ArrowUp','saltar',{n:13}),TK('KeyX','pegar'),ORBE_SI('KeyZ'),ESCUDO_AUTO]], cheat:[[TK('ArrowRight','mover',{n:5}),TK('ArrowLeft','mover',{n:-5}),TK('ArrowUp','saltar',{n:13}),TK('KeyX','pegar'),ESCUDO_AUTO]],
  map:[REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,'#1...z.........X...#',G20,G20]},
 {world:'npc',boss:'bigbot',jefeDe:'b5',requiere:'na',falta:'los orbes y las variables (isla Neón)',jefeHp:8,energia:true,extra:['pw_orbe','pw_energia','v_set','v_chg','v_get','decir','op_gt'],id:'b5r',title:'Revancha: Robot de pruebas',chips:['revancha','orbes','contar con una variable'],players:1,
  goal:'👑👑 El Robot de pruebas ya no tiene antenas: su campo hace una pregunta. Cuenta tus orbes con una variable y pégale 8 veces.',
  explain:'Ya no hay ayudante. Dale <b>orbes</b> a su campo de energía: cuando reciba 2 (o 3), se detiene y pregunta <b>¿cuántos orbes lanzaste?</b> en total, desde el inicio. Si tu robot <b>dice el número correcto</b>, el campo se apaga y le puedes pegar. Si se equivoca, <b>recupera energía</b>. Llevar la cuenta de memoria no sirve: usa una <b>variable</b>.',
  hint:'Tecla Z: «si mi energía > 24 entonces lanzar orbe y cambiar orbes en 1». Tecla C: «decir (orbes)». Recarga la energía en los cargadores de los lados.',
  sol:[CTRL_NEON_VAR], cheat:[[...CTRL_NEON,S(B('tecla',{key:'KeyC'}),B('decir',{t:2}))]],
  map:[REV_M,REV_M,REV_M,REV_M,REV_M,REV_M,'#.##............##.#',REV_M,REV_M,'#1.z...........X.z.#',G20,G20]},
 {world:'desierto',boss:'escarabajo',jefeDe:'b6',requiere:'ka',falta:'el portal (Reino del Cielo)',jefeHp:6,trepar:true,energia:true,extra:['pw_portal','pw_viajar','pw_hayportal'],id:'b6r',title:'Revancha: Escarabajo Gigante',chips:['revancha','portal','caer encima'],players:1,
  goal:'👑👑 Ya no hay pilares para trepar. Deja tu portal arriba, engaña al Escarabajo y cáele encima 6 veces.',
  explain:'Empiezas en una torre muy alta y <b>nada te vuelve a subir</b>. Antes de bajar, deja tu <b>portal</b>. En el piso, haz que el escarabajo ruede y <b>choque con la columna</b> del centro: queda boca arriba. Entonces viaja a tu portal y <b>cáele encima</b>. El portal se usa una vez: ¡pon otro antes de saltar! Si te apaga, vuelves arriba, pero él <b>recupera energía</b>.',
  hint:'V: «si ¿hay portal? viajar, si no poner portal». Ponlo cerca del borde de la torre, baja y quédate al otro lado de la columna para que choque. Cuando choque: V (viajas), V otra vez (dejas uno nuevo) y camina hasta caerle encima.',
  sol:[CTRL_CIELO], cheat:[CTRL_NEON],
  map:[REV_V,REV_V,REV_V,REV_V,'.........1..........',rp('.',7)+'######'+rp('.',7),...Array(8).fill(REV_V),'.........##.........','.........##....X....',G20,G20]},
 {world:'neon',boss:'arcade',jefeDe:'nj',requiere:'ka',falta:'el portal y los bloques propios (Reino del Cielo)',jefeHp:6,energia:true,ruido:true,teclaCorta:true,sotano:[10,13],extra:['pw_juego','pw_numa','pw_numb','inicio','siempre','si','op_gt','op_eq','pw_portal','pw_viajar','pw_hayportal','f_def','f_call'],monitor:['pw_juego','pw_numa','pw_numb'],id:'njr',title:'Revancha: Máquina Arcade',chips:['revancha','portal','bloques propios','+ − ×'],players:1,
  goal:'👑👑 La Máquina Arcade es mala perdedora: si le ganas, te manda al sótano. Vuelve con tu portal y pégale 6 veces.',
  explain:'Los juegos son los mismos (suma, resta y multiplicación), pero al decir el resultado la máquina te <b>manda al sótano</b>, que no tiene salida. Deja tu <b>portal</b> cerca de ella <b>antes</b> de que tu robot responda: viaja y pégale mientras se reinicia. Además hay <b>control pequeño</b>: cada evento lleva un solo bloque, así que tus programas largos van en <b>bloques propios</b>. Sin portal, la única salida son las púas… y ella <b>recupera energía</b>.',
  hint:'Bloques propios: «calcular» (por siempre, con los tres «si») llamado desde «al hacer clic en ▶», y «usar portal» en la tecla V. Pon el portal apenas empiece a disparar; en el sótano presiona V y pégale con X. Luego pon otro portal.',
  sol:[CORTO([...CTRL_CIELO,S(B('inicio'),B('siempre',{},MATE3))])], cheat:[CORTO([...CTRL_NEON,S(B('inicio'),B('siempre',{},MATE3))])],
  map:[...Array(8).fill(REV_V),'.1..z..........X....',G20,G20,REV_V,REV_V,'.^^.............z...',G20,G20]},
 {world:'cielo',boss:'tormenta',jefeDe:'kj',requiere:'kj',falta:'ganarle a la Nube Tormenta',jefeHp:5,energia:true,trueno:true,teclaCorta:true,trepar:true,jefeSuelo:10,pararrayos:[190,610],monitor:['speligro'],extra:['speligro','escudo','inicio','siempre','si','spared','subir'],id:'kjr',title:'Revancha: Nube Tormenta',chips:['revancha','todo lo aprendido'],players:1,
  goal:'👑👑 La última prueba de Code Island: usa todo lo que aprendiste y pégale 5 veces a la Nube Tormenta.',
  explain:'El pararrayos <b>cambia de lugar</b>. Cuando le cae el rayo, la nube se enoja y llena la sala de <b>truenos</b>: solo te salva un <b>escudo automático</b>. Después baja a descansar <b>cubierta de hielo</b>: rómpelo con un <b>orbe</b> y pégale. Desde los truenos hasta que despierta, <b>tus teclas no arrancan nada</b>: tu robot tiene que hacerlo todo solo. Para subir a la plataforma: <b>trepa</b> los pilares y salta. Si te apaga, <b>recupera energía</b>.',
  hint:'Un bloque propio «vigilar» con «por siempre»: 1) «si ¿peligro delante? entonces escudo»; 2) «si ¿la nube descansa? entonces viajar al portal, si mi energía > 24 lanzar orbe, y pegar». Deja el portal arriba mirando al centro. El escudo y el orbe gastan energía: recárgate en el cargador del piso.',
  sol:[CORTO([...CTRL_CIELO,NUBE_AUTO(ESCUDO_SI)])], cheat:[CORTO([...CTRL_CIELO,NUBE_AUTO()])],
  map:[REV_V,REV_V,REV_V,'T.....########.....T',...Array(5).fill('T..................T'),'T...1z.....X.......T',G20,G20]}
];
(function(){ for(const lv of REVANCHAS){ lv.revancha=true; lv.jefeCura=true; lv.newBlocks=[];
  const base=LEVELS.find(l=>l.id===lv.requiere), jefe=LEVELS.find(l=>l.id===lv.jefeDe); lv.blocks=[...new Set([...jefe.blocks,...base.blocks,...(lv.extra||[])])].filter(b=>lv.trepar||(b!=='subir'&&b!=='bajar'));   // sin paredes que trepar, «subir» sería volar
  let i=LEVELS.length-1; while(i>0&&LEVELS[i].world!==lv.world) i--; LEVELS.splice(i+1,0,lv); } })();
// revanchas que se abren al ganar la misión lv
const revAbiertas=lv=>LEVELS.filter(r=>r.revancha&&!store.done[r.id]&&(r.requiere===lv.id||r.jefeDe===lv.id)&&store.done[r.requiere]&&store.done[r.jefeDe]);
// por qué está cerrada (texto del candado del mapa)
const revFalta=r=>!store.done[r.jefeDe]?'Primero vence al jefe de esta isla':'Vuelve cuando tengas '+r.falta;
