"use strict";
/* =========================================================
   MOTOR DEL JUEGO
   ========================================================= */
const canvas=$('game');
const DPR=Math.min(2,window.devicePixelRatio||1);
canvas.width=W*DPR; canvas.height=H*DPR;
const gctx=canvas.getContext('2d');
let ctx=gctx;

let grid=[],GW=COLS,players=[],items=[],enemies=[],stars=[],flag=null,buttons=[],gates={},gateOpen={},parts=[];
let npcs=[],plats=[],rocks=[],lasers=[],holes=[],crystals=[],boss=null,shots=[],warns=[],chaser=null;
let playing=false,won=false,frame=0,lt=0,startPending=false,noEffect=0,toastShown=false,camX=0,camY=0,GH=12,WH=480,shakeAmt=0,introT=0;
let theme=WORLDS.pradera;
const keysDown=new Set();
const keyPressT={};   // cuadro (lt) en que se presionó cada tecla; sirve para el doble salto
function pressKey(code){ if(!keysDown.has(code)){keysDown.add(code); keyPressT[code]=lt;} }
function releaseKey(code){ keysDown.delete(code); }
let curHatKey=null;   // tecla del evento «al presionar» cuyo hilo se está ejecutando (null si no es de tecla)
const SOLID='#DWI<>ZQPT=SJu&';   // J u & = puertas de energía, de gemas y de código (32-poderes.js)
//   // '=' resorte y 'S' arena suelta (30-solo.js)   // P = bloque que puso un robot («poner bloque»); T = pared trepable (Desierto)

function loadWorld(lv){
  theme=WORLDS[lv.world||'pradera'];
  grid=lv.map.map(r=>r.split('')); GW=grid[0].length; GH=grid.length; WH=GH*T;   // GH/WH: alto del mundo (niveles verticales tienen más de 12 filas)
  players=[];items=[];enemies=[];stars=[];flag=null;buttons=[];gates={};gateOpen={};parts=[]; if(typeof fxs!=='undefined') fxs=[];
  plats=[];rocks=[];lasers=[];holes=[];crystals=[];boss=null;shots=[];warns=[];npcs=[]; npReset(); EST.list=[]; EST.q=[];
  // roca gigante que rueda desde la izquierda (lv.chaser): x es su borde delantero
  chaser=lv.chaser?{x:0,speed:lv.chaser.speed*dif().vel,delay:lv.chaser.startDelay||60,t:0,R:58}:null;
  let bossAt=null, prc=0;
  for(let r=0;r<GH;r++)for(let c=0;c<GW;c++){
    const ch=grid[r][c];
    if(ch==='1'||ch==='2'){const i=+ch-1; players[i]=mkPlayer(i,c,r); grid[r][c]='.';}
    else if(ch==='K'){items.push(mkItem('key',c*T+5,r*T+T-16,30,16)); grid[r][c]='.';}
    else if(ch==='O'){items.push(mkItem('box',c*T+4,r*T+8,32,32)); grid[r][c]='.';}
    else if(ch==='ñ'){const it=mkItem('box',c*T+4,r*T+8,32,32); it.col=Math.random()<0.5?'a':'b'; items.push(it); grid[r][c]='.';}   // caja de color al azar (30-solo.js)
    else if(ch==='E'){enemies.push({x:c*T+4,y:r*T+14,w:32,h:26,vy:0,dir:lv.enemyDir||-1,alive:true,deadT:0,onGround:false}); grid[r][c]='.';}
    else if(ch==='G'){enemies.push(eneNuevo(c,r,lv)); grid[r][c]='.';}   // enemigo del mundo (34-enemigos.js)
    else if(ch==='N'){npcs.push(mkNpc(c,r)); grid[r][c]='.';}
    else if(ch==='*'){stars.push({x:c*T+T/2,y:r*T+T/2,got:false}); grid[r][c]='.';}
    else if(ch==='F'){flag={c,r}; grid[r][c]='.';}
    else if('abc'.includes(ch)){buttons.push({ch,c,r,down:false}); grid[r][c]='.';}
    else if('ABC'.includes(ch)){(gates[ch]=gates[ch]||[]).push({c,r}); gateOpen[ch]=false;}
    else if(ch==='M'){plats.push({x:c*T,y:r*T,w:80,h:16,vx:1.5,dx:0}); grid[r][c]='.';}
    else if(ch==='Y'){plats.push({x:c*T,y:r*T+T-16,w:80,h:16,vx:0,dx:0,vert:true,vy:-2,dy:0,mando:0,pausa:0,sy:r*T+T-16}); grid[r][c]='.';}   // ascensor (30-solo.js)
    else if(ch==='R'||ch==='v'){rocks.push({x:c*T+6,y:r*T+2,w:28,h:28,sx:c*T+6,sy:r*T+2,state:'wait',t:0,vy:0,periodic:false,ice:ch==='v'}); grid[r][c]='.';}
    else if(ch==='r'){rocks.push({x:c*T+6,y:r*T+2,w:28,h:28,sx:c*T+6,sy:r*T+2,state:'wait',t:0,vy:0,periodic:true,phase:(prc++)*75,ice:false}); grid[r][c]='.';}
    else if(ch==='Z'){lasers.push({c,r,x:c*T+T/2,y0:r*T+T,y1:WH,phase:lasers.length*60});}
    else if(ch==='H'){holes.push(c*T+T/2); grid[r][c]='.';}
    else if(ch==='!'){crystals.push({x:c*T+T/2,y:r*T+T/2}); grid[r][c]='.';}
    else if(ch==='X'){bossAt={c,r}; grid[r][c]='.';}
    else if(ch==='$'){EST.list.push({c,r}); grid[r][c]='.';}
    else if(ch==='Q'){EST.q.push({c,r});}
  }
  for(const L of lasers){let k=L.r+1; while(k<GH&&!solidAt(L.c,k)) k++; L.y1=k*T;}
  players=players.filter(Boolean);
  if(lv.boss) boss=mkBoss(lv.boss,bossAt||{c:15,r:9});
  COOP.puestos=0; COOP.gateT={};
  introT=lv.boss?110:0; lt=0; for(const k in keyPressT) keyPressT[k]=-1; PULSO=new WeakMap();   /* lt vuelve a 0: olvida pulsaciones del intento anterior */ shakeAmt=0; camX=0; camY=0; updateCam(true);
  estCargar(lv);
  if(typeof pwCargar==='function') pwCargar(lv);   // poderes, gemas, código y portal (32-poderes.js)
}
function mkPlayer(i,c,r){return {i,x:c*T+7,y:r*T+T-34,w:26,h:34,vx:0,vy:0,dx:0,onGround:false,onPlat:null,ground:'',slide:false,facing:1,held:null,sx:c*T+7,sy:r*T+T-34,cdG:0,cdH:0,hitT:0,crouch:false,crouchReq:false,lamp:false,cdL:0,jumpT:-1,djUsed:false,dy:0,subeN:0,subeH:0,subeT:-9,shield:false,glide:0,bubble:'',bubbleT:0,walkT:0,moving:false,inv:60,color:typeof colorJugador==='function'?colorJugador(i).c:PCOLORS[i]};}
function mkItem(type,x,y,w,h){return {type,x,y,w,h,vy:0,vx:0,sx:x,sy:y,heldBy:null,gone:false,onPlat:null};}
function mkBoss(kind,a){
  const S=(typeof JEFES_EXTRA!=='undefined'&&JEFES_EXTRA[kind])||{slime:{w:96,h:72,hp:5,name:'Rey Slime'},topo:{w:72,h:62,hp:6,name:'Topo Gigante'},yeti:{w:64,h:84,hp:4,name:'Yeti'},mecha:{w:110,h:120,hp:6,name:'Mecha X'},bigbot:{w:76,h:92,hp:5,name:'Robot de pruebas'},murcielago:{w:70,h:44,hp:5,name:'Murciélago Gigante'}}[kind];
  const B=Object.assign({kind,state:'idle',t:0,vx:0,vy:0,dir:-1,inv:0,onGround:false,jumps:0,harm:true,vuln:false},S);
  B.hp=Math.max(2,S.hp+dif().jefe); B.max=B.hp; B.x=a.c*T+T/2-B.w/2; B.y=a.r*T+T-B.h;
  if(kind==='topo'){B.state='hidden';B.t=0;B.hole=-1;B.rise=0;B.x=(holes[1]||400)-B.w/2;}
  if(kind==='murcielago'){B.state='fly';B.suelo=a.r*T+T;B.alto=2*T+10;B.y=B.alto;B.lastHp=B.hp;}
  if(kind==='mecha'){B.state='bombs';B.bombs=3;B.baseY=B.y;}
  return B;
}

const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const at=(c,r)=>(r<0||r>=GH||c<0||c>=GW)?'.':grid[r][c];
function solidAt(c,r){
  if(c<0||c>=GW) return true;
  if(r<0||r>=GH) return false;
  const ch=grid[r][c];
  if(SOLID.includes(ch)) return true;
  if(ch==='A'||ch==='B'||ch==='C') return !gateOpen[ch];
  if(ch==='y') return puenteLuz(c,r);
  return false;
}
// puente de cristal 'y' (Cueva): solo es sólido mientras una linterna encendida lo alumbra
const LUZ_PUENTE=150;
function puenteLuz(c,r){ const x=c*T+T/2, y=r*T+T/2; return players.some(p=>p.lamp&&Math.hypot(p.x+p.w/2-x,p.y+p.h/2-y)<LUZ_PUENTE); }
// pared trepable 'T' (Desierto): ¿el robot la toca por un costado? (sensor «¿toco pared?» y «subir» sin límite)
// cuenta también 4 px por debajo de los pies, para que al llegar arriba pueda pasar al borde
function tocaPared(p){
  const pisa=solidAt(Math.floor((p.x+p.w/2)/T),Math.floor((p.y+p.h+1)/T));
  const r0=Math.floor(p.y/T), r1=Math.floor((p.y+p.h-1+(pisa?0:4))/T), cL=Math.floor((p.x-3)/T), cR=Math.floor((p.x+p.w+2)/T);
  const izq=(cL+1)*T<=p.x+0.01, der=cR*T>=p.x+p.w-0.01;   // la pared está al lado, no debajo del robot
  for(let r=r0;r<=r1;r++) if((izq&&at(cL,r)==='T')||(der&&at(cR,r)==='T')) return true;
  return false;
}
const LOWH=16;   // el techo bajo «n» solo es sólido en sus 16 px de arriba (quedan 24 px libres)
function cellBox(c,r){ if(solidAt(c,r)) return {x:c*T,y:r*T,w:T,h:T}; if(at(c,r)==='n') return {x:c*T,y:r*T,w:T,h:LOWH}; return null; }
// devuelve la caja sólida que toca el rectángulo (o null)
function rectSolid(x,y,w,h){
  const c0=Math.floor(x/T),c1=Math.floor((x+w-0.01)/T),r0=Math.floor(y/T),r1=Math.floor((y+h-0.01)/T);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const b=cellBox(c,r); if(b&&y<b.y+b.h&&y+h>b.y) return b;}
  return null;
}
function moveX(e,dx){
  if(!dx) return false;
  const n=Math.ceil(Math.abs(dx)/6), s=dx/n;
  for(let i=0;i<n;i++){
    e.x+=s;
    if(rectSolid(e.x,e.y,e.w,e.h)){
      if(typeof rampaPaso==='function'&&rampaPaso(e)) continue;   // arriba de una rampa (31-terreno.js)
      if(s>0) e.x=Math.floor((e.x+e.w)/T)*T-e.w-0.01; else e.x=(Math.floor(e.x/T)+1)*T+0.01;
      return true;
    }
  }
  return false;
}
function moveY(e,dy){ const antes=e.onGround; moveY0(e,dy); if(typeof rampaY==='function') rampaY(e,antes); }   // rampas: 31-terreno.js
function moveY0(e,dy){
  e.onGround=false; e.onPlat=null;
  if(!dy) return;
  const n=Math.ceil(Math.abs(dy)/6), s=dy/n;
  for(let i=0;i<n;i++){
    const prevB=e.y+e.h; e.y+=s;
    const hitB=rectSolid(e.x,e.y,e.w,e.h);
    if(hitB){
      if(s>0){e.y=Math.floor((e.y+e.h)/T)*T-e.h-0.01; e.onGround=true;}
      else e.y=hitB.y+hitB.h+0.01;
      e.vy=0; return;
    }
    if(s>0) for(const pl of plats){
      if(prevB<=pl.y+0.6&&e.y+e.h>=pl.y&&e.x+e.w>pl.x+2&&e.x<pl.x+pl.w-2){e.y=pl.y-e.h-0.01;e.onGround=true;e.onPlat=pl;e.vy=0;return;}
    }
    // apilar (B2): con level.apilar un robot se para sobre la cabeza del otro
    if(s>0&&level&&level.apilar&&players.includes(e)) for(const o of players){
      if(o!==e&&prevB<=o.y+0.6&&e.y+e.h>=o.y&&e.x+e.w>o.x+4&&e.x<o.x+o.w-4){e.y=o.y-e.h-0.01;e.onGround=true;e.vy=0;e.sobre=o;return;}
    }
    // la caja (en el suelo) sirve de escalón para los robots
    if(s>0&&players.includes(e)) for(const it of items){
      if(it.type==='box'&&!it.heldBy&&!it.gone&&prevB<=it.y+0.6&&e.y+e.h>=it.y&&e.x+e.w>it.x+3&&e.x<it.x+it.w-3){e.y=it.y-e.h-0.01;e.onGround=true;e.vy=0;return;}
    }
  }
}
const num=(v,lo,hi)=>{let n=parseFloat(String(v).replace(',','.'));if(isNaN(n))n=0;return Math.max(lo,Math.min(hi,n));};
function burst(x,y,color,n,spd){for(let i=0;i<(n||12);i++){const a=Math.random()*Math.PI*2,s=(spd||3)*(0.4+Math.random());parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,life:30+Math.random()*20,color,size:3+Math.random()*3});}}
function groundY(x){const c=Math.floor(x/T); for(let r=1;r<GH;r++) if(solidAt(c,r)) return r*T; return WH;}
function laserState(L){if(level&&level.laserAlways) return 'on'; const t=(lt+L.phase)%180; if(t===0&&playing&&L===lasers[0]&&!L._s){L._s=1; sfx('laser');} if(t!==0) L._s=0; return t<80?'on':(t>=150?'warn':'off');}
const beamRect=L=>({x:L.x-5,y:L.y0,w:10,h:L.y1-L.y0});
function updateCam(force){
  if(!players.length){camX=0;camY=0;return;}
  const ww=GW*T;
  if(ww<=W) camX=0; else {
    const cx=players.reduce((a,p)=>a+p.x+p.w/2,0)/players.length;
    const tgt=Math.max(0,Math.min(ww-W,cx-W/2));
    camX=force?tgt:camX+(tgt-camX)*0.12; }
  if(WH<=H) camY=0; else {   // nivel vertical: la cámara sigue al robot hacia arriba o abajo
    const cy=players.reduce((a,p)=>a+p.y+p.h/2,0)/players.length;
    const tgt=Math.max(0,Math.min(WH-H,cy-H*0.55));
    camY=force?tgt:camY+(tgt-camY)*0.12; }
}

// impulso (|vx|≥15): si choca con un borde de hasta 14 px, lo sube (así cruza huecos que no se pueden saltar)
function dashStep(p,dx){
  for(let up=1;up<=14;up++) if(!rectSolid(p.x,p.y-up,p.w,p.h)&&!rectSolid(p.x+Math.sign(dx)*2,p.y-up,p.w,p.h)){p.y-=up; p.vy=0; return true;}
  return false;
}
/* --- acciones --- */
function grab(p){
  if(p.held){
    const it=p.held; it.heldBy=null; p.held=null;
    it.x=p.facing>0?p.x+p.w+2:p.x-it.w-2; it.y=p.y+p.h-it.h; it.vy=0;
    if(rectSolid(it.x,it.y,it.w,it.h)){it.x=p.x+p.w/2-it.w/2;}
    sfx('drop');
  } else {
    // alcance generoso (el dibujo del robot y de los objetos es más ancho que su caja): media casilla a cada lado;
    // si hay varios objetos, coge el más cercano (pedido del profesor: «estoy encima de la llave y no la coge»)
    const r={x:p.x-24,y:p.y-14,w:p.w+48,h:p.h+24}, cx=p.x+p.w/2, cy=p.y+p.h/2;
    const d=i=>Math.abs(i.x+i.w/2-cx)+Math.abs(i.y+i.h/2-cy);
    const it=items.filter(i=>!i.heldBy&&!i.gone&&overlap(r,i)).sort((a,b)=>d(a)-d(b))[0];
    if(it){it.heldBy=p;p.held=it;sfx('pick');}
  }
}
function hit(p){
  if(p.shield&&level&&level.escudoSinPegar){ p.bubble='¡Con el escudo no puedo pegar!'; p.bubbleT=50; return; }   // Mecha X: o te proteges o pegas
  p.hitT=14; sfx('hit');
  const hb={x:p.facing>0?p.x+p.w:p.x-38,y:p.y-2,w:38,h:p.h+4};
  for(const e of enemies) if(e.alive&&overlap(hb,e)){e.alive=false;e.deadT=24;burst(e.x+e.w/2,e.y+e.h/2,theme.slime,16,4);sfx('slime');fxChispa(e.x+e.w/2,e.y+e.h/2);fxHumo(e.x+e.w/2,e.y+e.h/2);npGolpe(p,e.x+e.w/2,e.y+e.h/2);}
  for(const n of npcs) if(n.off<=0&&overlap(hb,n)) npKnock(n,p);
  const c0=Math.floor(hb.x/T),c1=Math.floor((hb.x+hb.w)/T),r0=Math.floor(hb.y/T),r1=Math.floor((hb.y+hb.h)/T);
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++) if(at(c,r)==='W'){grid[r][c]='.';burst(c*T+T/2,r*T+T/2,'#b08968',14,4);sfx('pop');fxChispa(c*T+T/2,r*T+T/2);}
  const B=boss;
  if(B&&B.vuln&&B.inv<=0&&B.state!=='dead'&&overlap(hb,B)){
    B.hp--; B.inv=25; shakeAmt=6; burst(hb.x+hb.w/2,p.y+p.h/2,'#ffd60a',18,5); sfx('boss_hit'); fxChispa(hb.x+hb.w/2,p.y+p.h/2);
    if(B.hp<=0){sfx('boss_down');fxOnda(B.x+B.w/2,B.y+B.h/2,200);B.state='dead';B.t=0;B.harm=false;B.vuln=false;shots=[];warns=[];enemies.forEach(e=>{if(e.alive){e.alive=false;e.deadT=24;}});}
  }
}
// causa: 'laser'|'roca'|'disparo'|'lava'|'pinchos'|'caida'|'agua'|'slime'|'jefe'|'rodante'
const SHIELD_OK=['laser','roca','disparo'];   // el escudo solo protege de estas
// cuántas veces se apagó el robot en cada nivel hasta completarlo (el profesor lo ve en el panel, 17-panel.js)
function caidaAnota(){
  if(!level||won||level.free||level.editor||(typeof PROFE!=='undefined'&&PROFE)||!store||!store.done||store.done[level.id]) return;
  if(!store.caidas||typeof store.caidas!=='object') store.caidas={};
  store.caidas[level.id]=(Number(store.caidas[level.id])||0)+1; save();
}
function killPlayer(p,cause){
  if(p.inv>0||p.poder>0) return;   // estrella de poder (32-poderes.js)
  if(p.shield&&SHIELD_OK.includes(cause)) return;
  caidaAnota();
  burst(p.x+p.w/2,p.y+p.h/2,p.color,18,4); sfx('hurt'); if(cause==='agua') fxSpr('fx_splash',p.x+p.w/2,p.y+p.h-8,{s0:30,s1:60,life:24}); else fxHumo(p.x+p.w/2,p.y+p.h/2);
  if(p.held){const it=p.held;it.heldBy=null;it.x=it.sx;it.y=it.sy;it.vy=0;p.held=null;}
  p.x=p.sx;p.y=p.sy;p.vy=0;p.vx=0;p.inv=90; p.crouch=false;p.h=34;
  if(level&&level.jefeCura&&boss&&boss.hp>0&&boss.hp<boss.max){ boss.hp++; p.bubble='¡'+(boss.name||'El jefe')+' se repara!'; p.bubbleT=70; }   // Mecha X: si te apaga, recupera 1 de energía
  if(AV.on) avHurt();
}
/* --- mecánicas cooperativas (B3 poner bloque, B6 lanzar) --- */
const COOP={puestos:0,gateT:{}};
// lanzar el objeto que lleva: sale hacia donde mira, con fuerza n (hacia adelante y un poco hacia arriba)
function lanzar(p,n){
  const it=p.held; it.heldBy=null; p.held=null; p.shotT=lt;   // shotT: pose «lanzar» (encargo 19)
  it.x=p.x+p.w/2-it.w/2; it.y=p.y-it.h-2; if(rectSolid(it.x,it.y,it.w,it.h)) it.y=p.y;
  it.vx=p.facing*n*0.6; it.vy=-n; sfx('jump');
}
// poner bloque: delante y abajo si hay hueco (puente); si no, delante a la altura de los pies (escalón). Hay level.bloques
function ponerBloque(p){
  const max=level.bloques||0; if(COOP.puestos>=max){ p.bubble=max?'¡Ya no tengo bloques!':'Aquí no hay bloques'; p.bubbleT=60; return; }
  const c=Math.floor((p.facing>0?p.x+p.w+T/2:p.x-T/2)/T), pie=Math.floor((p.y+p.h-2)/T);
  const libre=(cc,rr)=>at(cc,rr)==='.'&&!rectSolid(cc*T,rr*T,T,T)&&![...players,...items.filter(i=>!i.heldBy&&!i.gone)].some(o=>overlap(o,{x:cc*T,y:rr*T,w:T,h:T}));
  const r=libre(c,pie+1)?pie+1:libre(c,pie)?pie:-1; if(r<0||c<0||c>=GW) return;
  grid[r][c]='P'; COOP.puestos++; burst(c*T+T/2,r*T+T/2,'#b08968',10,2); sfx('drop');
}
function openDoor(c,r){
  const q=[[c,r]];
  while(q.length){const [x,y]=q.pop(); if(at(x,y)!=='D')continue; grid[y][x]='.'; burst(x*T+T/2,y*T+T/2,'#ffcc00',10,3); q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
  sfx('door');
}

/* --- ejecutar el programa de cada robot (hilos tipo Scratch) --- */
let threads=[];
// variables: cada robot de Brawl Bots tiene las suyas (p.vars), para que dos robots con estados («modo») no se pisen
const varsDe=p=>p&&p.vars?p.vars:runVars;
const fmtNum=v=>{const n=Number(v); return isNaN(n)?String(v):String(Math.round(n*100)/100);};
const numOrStr=v=>{const n=parseFloat(String(v).replace(',','.')); return isNaN(n)?String(v):n;};
function evalArg(p,b,k){const ab=b.argBlocks&&b.argBlocks[k]; return ab?evalRep(p,ab):b.args[k];}
function N(p,b,k){const v=parseFloat(String(evalArg(p,b,k)).replace(',','.')); return isNaN(v)?0:v;}
function evalRep(p,r){
  PROG_USO.add(r.type);
  switch(r.type){
    case 'op_add': return N(p,r,'a')+N(p,r,'b');
    case 'op_sub': return N(p,r,'a')-N(p,r,'b');
    case 'op_mul': return N(p,r,'a')*N(p,r,'b');
    case 'op_rand': {const a=Math.round(N(p,r,'a')),b=Math.round(N(p,r,'b')),lo=Math.min(a,b),hi=Math.max(a,b); return lo+Math.floor(Math.random()*(hi-lo+1));}
    case 'v_get': return varsDe(p)[r.args.v]??0;
  }
  if(DEFS[r.type]&&DEFS[r.type].bool) return cond(p,r)?1:0;
  if(r.type.startsWith('h_')) return hbRep(p,r);
  if(r.type.startsWith('b_')) return brRep(p,r);
  if(r.type.startsWith('fu_')) return fuRep(p,r);
  if(r.type.startsWith('ct_')) return ctRep(p,r);
  if(r.type.startsWith('mi_')) return mnRep(p,r);
  if(r.type.startsWith('co_')) return coRep(p,r);   // Cocina Bot (47-cocina.js)
  if(r.type.startsWith('n_')) return npRep(p,r);
  if(r.type.startsWith('pw_')) return pwRep(p,r);
  if(r.type.startsWith('ap_')) return apRep(p,r);   // taller de Aprende (44-aprende-taller.js)
  if(r.type==='f_param'){const ps=p.params||[]; const v=ps[ps.length-1]; return v===undefined?0:v;}
  return 0;
}
function cond(p,c){
  if(!c) return false;
  PROG_USO.add(c.type);
  if(c.type.startsWith('ap_')) return apCond(p,c);
  if(c.type.startsWith('co_')) return coCond(p,c);
  switch(c.type){
    case 'op_gt': return N(p,c,'a')>N(p,c,'b');
    case 'op_lt': return N(p,c,'a')<N(p,c,'b');
    case 'op_eq': {const a=evalArg(p,c,'a'),b=evalArg(p,c,'b'),na=parseFloat(a),nb=parseFloat(b); return (!isNaN(na)&&!isNaN(nb))?na===nb:String(a).trim().toLowerCase()===String(b).trim().toLowerCase();}
    case 'op_and': return cond(p,c.argBlocks&&c.argBlocks.a)&&cond(p,c.argBlocks&&c.argBlocks.b);
    case 'op_or': return cond(p,c.argBlocks&&c.argBlocks.a)||cond(p,c.argBlocks&&c.argBlocks.b);
    case 'op_not': return !cond(p,c.argBlocks&&c.argBlocks.a);
    case 'h_maduro': case 'h_seco': case 'h_vacia': case 'h_lluvia': return hbCond(p,c);
    case 'b_vista': case 'b_superok': case 'b_peligro': return brCond(p,c);
    case 'fu_tengo': case 'fu_lado': return fuCond(p,c);
    case 'ct_puerta': case 'ct_cliente': return ctCond(p,c);
    case 'mi_hay': return mnCond(p,c);
    case 'n_borde': case 'n_cerca': return npCond(p,c);
    case 'stecla': return !level.noKeys&&!fueraDeMando(c.args.key,p.i)&&keysDown.has(c.args.key);
    case 'ssuelo': return p.onGround;
    case 'spared': return tocaPared(p);
    case 'sresorte': case 'scuerda': case 'sviento': case 'sascensor': case 'ssuelta': return soloSensor(p,c.type);
    case 'sobjeto': return !!p.held;
    case 'scajaroja': return !!(p.held&&p.held.col==='a');   // Fábrica de colores (30-solo.js)
    case 'smuro': {const fx=Math.floor((p.facing>0?p.x+p.w+4:p.x-4)/T); return solidAt(fx,Math.floor((p.y+p.h-8)/T))||solidAt(fx,Math.floor((p.y+6)/T));}
    case 'shueco': {const hc=Math.floor((p.facing>0?p.x+p.w+T/2:p.x-T/2)/T), hr=Math.floor((p.y+p.h-2)/T)+1; return hc>=0&&hc<GW&&!solidAt(hc,hr);}   // el mismo lugar donde «poner bloque» haría puente
    case 'sslime': return enemies.some(e=>{ if(!e.alive||e.y>p.y+p.h||e.y+e.h<p.y) return false;
        const gap=p.facing>0?e.x-(p.x+p.w):p.x-(e.x+e.w); return gap>-6&&gap<34;});
    case 'pw_poder': case 'pw_delante': case 'pw_hayportal': case 'pw_descansa': case 'pw_ascensor': case 'pw_nube': return pwCond(p,c);
    case 'speligro': {
      const zoneR={x:p.facing>0?p.x:p.x-30,y:p.y,w:p.w+30,h:p.h};   // delante o encima: mientras cruza un láser sigue diciendo que sí
      if(lasers.some(L=>laserState(L)!=='off'&&overlap(zoneR,beamRect(L)))) return true;
      if(boss&&boss.kind==='mecha'&&(boss.laserOn||boss.laserWarn)&&boss.sweepX!=null&&Math.abs(boss.sweepX-(p.x+p.w/2))<90) return true;   // barrido de Mecha X (cruza toda la sala)
      const c2=Math.floor((p.facing>0?p.x+p.w+12:p.x-12)/T), hz=ch=>ch==='^'||ch==='~'||ch==='L';
      return hz(at(c2,Math.floor((p.y+p.h-4)/T)))||hz(at(c2,Math.floor((p.y+p.h+4)/T)));
    }
  }
  return false;
}
const SUBE={max:160};
function subirRobot(p,n){
  if(!n||p.crouch) return;
  // pegado a una pared trepable sube sin límite; al salir por arriba ya no le queda subida en el aire
  if(ascensorMando(p,-n)) return;   // en un ascensor programable (30-solo.js) mueve el ascensor
  if(tocaPared(p)||soloAgarra(p,'subir')){ p.dy-=n; p.subeT=lt; p.subeH=SUBE.max; p.subeN=level.vuelos||1; return; }
  if(level.trepar) return;   // en el Desierto «subir» solo sirve pegado a una pared
  if(level.soloAscensor) return;   // Fábrica (fs1, fs2): «subir» y «bajar» solo mueven ascensores
  if(p.subeT!==lt-1&&p.subeT!==lt){ if((p.subeN||0)>=(level.vuelos||1)) return; p.subeN=(p.subeN||0)+1; p.subeH=(mecProg()&&pisa(p,'='))?-SUBE.max*1.5:0; }   // empieza una subida nueva (sobre un resorte programable sube 2,5 veces más)
  const d=Math.min(n,SUBE.max-p.subeH); p.subeT=lt; if(d<=0) return;
  p.subeH+=d; p.dy-=d;
}
function* execList(p,list){for(let i=0;i<list.length;i++) yield* execBlock(p,list[i]);}
function* execStack(p,st){progAnota(st.blocks[0]); for(let i=1;i<st.blocks.length;i++) yield* execBlock(p,st.blocks[i]);}
function* execBlock(p,b){
  PROG_USO.add(b.type);   // 40-estrella.js: bloques que corrieron
  switch(b.type){
    case 'mover': p.dx+=num(evalArg(p,b,'n'),-20,20); break;
    // subir / bajar (Desafíos): mueven al robot recto; mientras se usan no hay gravedad. Cada «subida» llega
    // como mucho a SUBE.max px y en el aire solo caben level.vuelos subidas (1 si no dice nada): así no vuela
    case 'subir': subirRobot(p,num(evalArg(p,b,'n'),0,20)); break;
    case 'bajar': { const n=num(evalArg(p,b,'n'),0,20); if(!ascensorMando(p,n)&&!level.soloAscensor) p.dy+=n; } break;
    case 'agachar': p.crouchReq=true; break;
    case 'escudo': p.shield=true; break;
    case 'planear': if(!p.onGround&&p.vy>1.5){p.vy=1.5;} p.glide=2; break;
    case 'linterna': if(p.cdL<=0&&level.lampSolo!=null&&p.i!==level.lampSolo){p.cdL=40; p.bubble='No tengo linterna 🔦'; p.bubbleT=60; break;}
      if(p.cdL<=0){p.lamp=!p.lamp; p.cdL=20; sfx('pick');} break;
    case 'saltar': if((p.onGround||soloAgarra(p,'saltar'))&&!p.crouch){p.vy=-num(evalArg(p,b,'n'),0,p.ground==='='&&p.onGround?22:16);p.onGround=false;p.onPlat=null;p.jumpT=lt;if(p.vy<0){sfx('jump');fxPolvo(p);}} break;
    // doble salto: en el aire, una vez por salto y solo si la tecla de su evento se presionó DESPUÉS de despegar
    case 'dsalto': if(!p.onGround&&!p.djUsed&&(curHatKey?keysDown.has(curHatKey)&&keyPressT[curHatKey]>p.jumpT:[...keysDown].some(k=>keyPressT[k]>p.jumpT))){p.vy=-num(evalArg(p,b,'n'),0,16);p.djUsed=true;burst(p.x+p.w/2,p.y+p.h,'#ffffff',10,2);sfx('djump');fxPolvo(p);} break;
    case 'coger': if(p.cdG<=0){grab(p);p.cdG=18;} break;
    case 'lanzar': if(p.held&&p.cdG<=0){lanzar(p,num(evalArg(p,b,'n'),0,16)); p.cdG=18;} break;
    case 'poner': if(p.cdP<=0){ponerBloque(p); p.cdP=18;} break;
    case 'pegar': if(p.cdH<=0){hit(p);p.cdH=22;} break;
    case 'decir': {const v=evalArg(p,b,'t'); p.dijoLt=lt; p.bubble=String(typeof v==='number'?fmtNum(v):(v??'')).slice(0,40); p.bubbleT=Math.max(p.bubbleT,90); break;}
    case 'esperar': {let f=Math.round(num(evalArg(p,b,'n'),0,30)*60); while(f-->0) yield;} break;
    case 'v_set': varsDe(p)[b.args.v]=numOrStr(evalArg(p,b,'n')); break;
    case 'v_chg': {const V=varsDe(p); V[b.args.v]=(parseFloat(V[b.args.v])||0)+num(evalArg(p,b,'n'),-1e9,1e9); break;}
    case 'hasta': {let g=0; while(!cond(p,b.cond)){yield* execList(p,b.body||[]); yield; if(++g>1e6) break;}} break;
    case 'repetir': {const n=Math.floor(num(evalArg(p,b,'n'),0,1000)); for(let i=0;i<n;i++){yield* execList(p,b.body||[]); yield;}} break;
    case 'siempre': while(true){yield* execList(p,b.body||[]); yield;}
    case 'si': if(cond(p,b.cond)) yield* execList(p,b.body||[]); break;
    case 'sisino': if(cond(p,b.cond)) yield* execList(p,b.body||[]); else yield* execList(p,b.body2||[]); break;
    case 'msg_send': for(const o of (GAME==='brawl'?brTeamOf(p):GAME==='futbol'?FB.bots:GAME==='cocina'&&level.duel?[p]:players)) (o.msgs||(o.msgs=new Set())).add(b.args.m); break;
    case 'f_call': { if((p.depth||0)>12) break; const nm=String(b.args.name).trim(); const st=stacksOf(p.i).find(s=>s.blocks[0]&&s.blocks[0].type==='f_def'&&String(s.blocks[0].args.name).trim()===nm); if(st){p.depth=(p.depth||0)+1; yield* execStack(p,st); p.depth--;} break; }
    case 'f_callp': { if((p.depth||0)>12) break; const nm=String(b.args.name).trim(); const st=stacksOf(p.i).find(s=>s.blocks[0]&&s.blocks[0].type==='f_defp'&&String(s.blocks[0].args.name).trim()===nm); if(st){p.params=p.params||[]; p.params.push(evalArg(p,b,'n')); p.depth=(p.depth||0)+1; yield* execStack(p,st); p.depth--; p.params.pop();} break; }
    default: if(b.type.startsWith('h_')) yield* hbAct(p,b); else if(b.type.startsWith('b_')) yield* brAct(p,b); else if(b.type.startsWith('fu_')) yield* fuAct(p,b); else if(b.type.startsWith('ct_')) yield* ctAct(p,b); else if(b.type.startsWith('mi_')) yield* mnAct(p,b); else if(b.type.startsWith('co_')) yield* coAct(p,b); else if(b.type.startsWith('n_')||b.type.startsWith('fx_')) yield* npAct(p,b); else if(b.type.startsWith('pw_')) yield* pwAct(p,b); else if(b.type.startsWith('ap_')) yield* apAct(p,b);
  }
}
const stacksOf=pi=>AV.on?avStacks(pi):GAME==='cocina'&&pi===9?coPractica():[...(usesRobot(level)?(robotOf()[pi]||[]):[]),...(codeFor(level)[pi]||[])];
// lv.pulso: teclas que NO se repiten solas al mantenerlas: su programa corre una vez por pulsación (Desafío del Hielo: el salto se arma con «repetir»)
let PULSO=new WeakMap();
const teclaPulso=(st,k)=>{ if(!level.pulso||!level.pulso.includes(k)) return true; if(PULSO.get(st)===keyPressT[k]) return false; PULSO.set(st,keyPressT[k]); return true; };
function runPrograms(){
  const alive=new Set(), agents=[...players,...npcs.filter(n=>n.off<=0)];
  for(const p of agents){p.dx=0; p.dy=0; p.crouchReq=false; p.shield=false; if(p.glide>0) p.glide--; for(const st of stacksOf(p.i)) alive.add(st.id);}
  threads=threads.filter(t=>alive.has(t.st.id)&&t.st.blocks[0]&&DEFS[t.st.blocks[0].type].hat&&!hatOff(t.st.blocks[0],t.p.i)&&!teclaLarga(t.st));
  // zona de apagón (fase 5): los programas que arrancó una tecla se cortan; solo sigue lo que arrancó con ▶
  threads=threads.filter(t=>{ const corta=t.p.apagon&&t.st.blocks[0].type==='tecla'; if(corta&&!(t.p.bubbleT>0)){t.p.bubble='⚡ ¡Apagón! Se cortó mi programa de tecla';t.p.bubbleT=70;} return !corta; });
  let keyStarted=false;
  threads=threads.filter(t=>!t.p.npc||t.p.off<=0);   // un NPC apagado deja de correr su programa
  for(const p of agents){
    for(const st of stacksOf(p.i)){
      const top=st.blocks[0]; if(!top||hatOff(top,p.i)||teclaLarga(st)) continue;
      const running=threads.some(t=>t.st===st&&t.p===p);
      if(top.type==='ev_golpe'&&p.golpe&&!running) threads.push({p,st,gen:execStack(p,st)});
      if(top.type==='tecla'&&!p.npc&&!p.congela&&keysDown.has(top.args.key)){keyStarted=true; if(!running&&teclaPulso(st,top.args.key)) threads.push({p,st,gen:execStack(p,st)});}
      if(top.type==='inicio'&&(startPending||p.restart)&&!running) threads.push({p,st,gen:execStack(p,st)});
      if(top.type==='msg_hat'&&p.msgs&&p.msgs.has(top.args.m)&&!running) threads.push({p,st,gen:execStack(p,st)});
    }
  }
  for(const p of agents){if(p.msgs) p.msgs.clear(); p.golpe=false; p.restart=false;}
  startPending=false;
  for(const t of threads){ const h=t.st.blocks[0]; curHatKey=h&&h.type==='tecla'?h.args.key:null; if(t.gen.next().done) t.done=true; }
  curHatKey=null;
  const vis=new Set(threads.filter(t=>t.p.i===curPlayer).map(t=>t.st.id));
  threads=threads.filter(t=>!t.done);
  for(const p of players) p.dx=Math.max(-20,Math.min(20,p.dx));
  for(const p of players) if(!p.golpe){p.fxX=undefined;p.fxY=undefined;}
  setGlow(vis);
  if(keysDown.size>0&&!keyStarted&&!threads.length&&!level.noKeys){ if(++noEffect>45&&!toastShown){toastShown=true;toast('🤖 Tu robot no sabe qué hacer con esa tecla. ¡Prográmala con bloques!');} }
  else noEffect=0;
}

/* --- jefes --- */
function updateBoss(){
  const B=boss; if(!B) return;
  if(B.inv>0) B.inv--;
  if(B.state==='dead'){
    B.t++;
    if(B.t%7===0){burst(B.x+Math.random()*B.w,B.y+Math.random()*B.h,['#ff9f0a','#ffd60a','#ff453a'][B.t%3],14,4);sfx('pop');}
    shakeAmt=Math.max(shakeAmt,3);
    if(B.t===95) winLevel();
    return;
  }
  if(introT>0){ if(B.kind!=='topo'&&B.kind!=='murcielago'){B.vy=Math.min(B.vy+0.6,14); if(B.kind!=='mecha') moveY(B,B.vy);} return; }
  const P=players[0], pcx=P.x+P.w/2, bcx=B.x+B.w/2; B.t++;
  if(B.kind==='slime'){
    const fast=B.hp<=2;
    if(B.state==='idle'){B.harm=true;B.vuln=false; B.vy=Math.min(B.vy+0.55,14); moveY(B,B.vy);
      if(B.t>(fast?35:55)){B.state='jump';B.t=0;B.vy=-13;B.vx=(Math.sign(pcx-bcx)||1)*(fast?4.2:3.2);}}
    else if(B.state==='jump'){ if(moveX(B,B.vx)) B.vx*=-1; B.vy=Math.min(B.vy+0.55,14); moveY(B,B.vy);
      if(B.onGround&&B.t>5){B.state='dizzy';B.t=0;shakeAmt=8;sfx('hit');burst(bcx,B.y+B.h,theme.slime,20,4); B.jumps++;
        if(B.jumps%2===0&&enemies.filter(e=>e.alive).length<2) enemies.push({x:bcx-16,y:B.y+B.h-30,w:32,h:26,vy:-6,dir:pcx<bcx?-1:1,alive:true,deadT:0,onGround:false});}}
    else if(B.state==='dizzy'){B.harm=false;B.vuln=true; B.vy=Math.min(B.vy+0.55,14); moveY(B,B.vy); if(B.t>85){B.state='idle';B.t=0;B.vuln=false;}}
  }
  else if(B.kind==='topo'){
    B.harm=false; const fast=B.hp<=3;
    if(B.state==='hidden'){B.vuln=false;B.rise=0; if(B.t>(fast?40:60)&&holes.length){let h; do{h=Math.floor(Math.random()*holes.length);}while(holes.length>1&&h===B.hole); B.hole=h; B.x=holes[h]-B.w/2; B.state='rise';B.t=0;sfx('drop');}}
    else if(B.state==='rise'){B.rise=Math.min(1,B.t/15); if(B.t>=15){B.state='up';B.t=0;}}
    else if(B.state==='up'){B.vuln=true;B.rise=1; if(B.t===38){shots.push({x:bcx,y:B.y+B.h-30,vx:(Math.sign(pcx-bcx)||1)*(fast?6:5),vy:0,g:0,r:9,kind:'clod'});sfx('hit');} /* terrón recto a la altura de la cabeza: agáchate */ if(B.t>(fast?78:100)){B.state='sink';B.t=0;}}
    else if(B.state==='sink'){B.vuln=false;B.rise=Math.max(0,1-B.t/15); if(B.t>=15){B.state='hidden';B.t=0;}}
    if(lt%(fast?75:105)===0) warns.push({x:Math.max(60,Math.min(GW*T-60,pcx+(Math.random()*160-80))),t:48,kind:'rock'});
  }
  else if(B.kind==='yeti'){
    const fast=B.hp<=2;
    B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
    if(B.state==='idle'){B.state='walk';B.t=0;}
    if(B.state==='walk'){B.harm=true;B.vuln=false;B.dir=Math.sign(pcx-bcx)||1; moveX(B,B.dir*1.2); if(B.t>60){B.state='throw';B.t=0;B.throws=fast?3:2;}}
    else if(B.state==='throw'){ if(B.t%30===15&&B.throws>0){B.throws--; B.tiroLt=lt; shots.push({x:bcx,y:B.y+12,vx:(pcx-bcx)/45,vy:-8,g:0.36,r:10,kind:'snow'}); sfx('drop');} if(B.t>(fast?100:70)){B.state='prep';B.t=0;B.dir=Math.sign(pcx-bcx)||1;}}
    else if(B.state==='prep'){ shakeAmt=Math.max(shakeAmt,2); B.fooled=false; if(B.t>38){B.state='charge';B.t=0;sfx('hurt');}}
    else if(B.state==='charge'){
      // solo choca contra la pared si el robot lo saltó (estuvo en el aire por encima de él); si no, frena antes
      if(!P.onGround&&P.y+P.h<=B.y+8&&Math.abs(pcx-bcx)<B.w) B.fooled=true;
      if(!B.fooled&&rectSolid(B.x+B.dir*50,B.y,B.w,B.h-4)){B.state='walk';B.t=0;burst(B.dir>0?B.x+B.w:B.x,B.y+B.h,'#ffffff',10,2);}
      else if(moveX(B,B.dir*(fast?7.5:6))){B.state='stunned';B.t=0;shakeAmt=10;sfx('hit');burst(B.dir>0?B.x+B.w:B.x,B.y+B.h/2,'#ffffff',20,4);} }
    else if(B.state==='stunned'){B.harm=false;B.vuln=true; if(B.t>115){B.state='walk';B.t=0;B.vuln=false;}}
  }
  else if(B.kind==='mecha'){
    const fast=B.hp<=3;
    B.y=B.baseY+Math.sin(lt*0.05)*3;
    if(B.state==='laser'){
      // barrido: una pared de láser de arriba abajo que cruza toda la sala; no tiene huecos, solo se aguanta con el escudo
      B.harm=true;B.vuln=false;
      if(B.t===1){B.sweepX=B.x-14;}
      B.laserWarn=B.t<45; B.laserOn=B.t>=45;
      if(B.laserOn){ if(B.t===45) sfx('hit'); B.sweepX-=fast?8:6; const beam={x:B.sweepX-6,y:0,w:12,h:10*T}; for(const p of players) if(overlap(p,beam)) killPlayer(p,'laser');
        if(B.sweepX<T){B.state='open';B.t=0;B.laserOn=B.laserWarn=false;sfx('door');} }
    }
    else if(B.state==='bombs'){ if(B.t%42===1&&B.bombs>0){B.bombs--; B.tiroLt=lt; warns.push({x:pcx,t:38,kind:'bomb'});} if(B.t>(fast?195:165)){B.state='laser';B.t=0;}}
    else if(B.state==='open'){B.harm=false;B.vuln=true; if(B.t>(fast?115:145)){B.state='bombs';B.t=0;B.vuln=false;B.bombs=fast?4:3;}}
  }
  else if(B.kind==='murcielago'){
    // vuela a oscuras; chilla (ojos rojos) y baja en picada a la altura de la cabeza: agáchate.
    // al chocar con la pared cae mareado, y solo se le puede pegar si está alumbrado por la linterna
    const fast=B.hp<=2, salaW=GW*T, diveY=B.suelo-23-B.h;
    if(B.hp!==B.lastHp){B.lastHp=B.hp; if(B.hp>0){B.state='fly';B.t=0;B.vuln=false;}}
    if(B.state==='fly'){B.harm=B.t>40;B.vuln=false; /* al despegar no hace daño */ const tx=Math.max(T,Math.min(salaW-T-B.w,pcx-B.w/2+Math.sin(lt*0.03)*90));
      B.x+=Math.max(-3,Math.min(3,tx-B.x)); B.y+=(B.alto+Math.sin(lt*0.08)*14-B.y)*0.08;
      if(B.t>(fast?70:100)){B.state='aim';B.t=0;B.side=pcx<salaW/2?1:-1;}}
    else if(B.state==='aim'){B.harm=true; const tx=B.side>0?salaW-T-6-B.w:T+6;
      B.x+=Math.max(-6,Math.min(6,tx-B.x)); B.y+=Math.max(-3,Math.min(3,diveY-B.y));
      if(Math.abs(B.x-tx)<1&&Math.abs(B.y-diveY)<1&&B.t>20){B.state='warn';B.t=0;sfx('hurt');}}
    else if(B.state==='warn'){ if(B.t>(fast?24:34)){B.state='dive';B.t=0;B.vx=-B.side*(fast?8:6.5);sfx('dash');}}
    else if(B.state==='dive'){ if(moveX(B,B.vx)){B.state='fall';B.t=0;B.vy=0;B.harm=false;shakeAmt=8;sfx('hit');burst(B.vx>0?B.x+B.w:B.x,B.y+B.h/2,'#bf5af2',18,4);} }
    else if(B.state==='fall'){B.harm=false; B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy); if(B.onGround){B.state='dizzy';B.t=0;}}
    else if(B.state==='dizzy'){B.harm=false; B.vuln=litAt(bcx,B.y+B.h/2); if(B.t>(fast?90:115)){B.state='fly';B.t=0;B.vuln=false;}}
    if(fast&&lt%95===0) warns.push({x:Math.max(60,Math.min(salaW-60,pcx+(Math.random()*160-80))),t:48,kind:'rock'});
  }
  else if(B.kind==='bigbot'){
    // repite lo del Taller: patrulla, dispara orbes (altos: agáchate; bajos: salta; o escudo) y da un gran salto; al aterrizar queda mareado
    const fast=B.hp<=2, suelo=B.y+B.h;
    B.vy=Math.min(B.vy+0.6,14); moveY(B,B.vy);
    if(B.state==='idle'){B.state='walk';B.t=0;}
    if(B.state==='walk'){B.harm=true;B.vuln=false; if(moveX(B,B.dir*(fast?2.4:1.7))) B.dir*=-1; if(B.t>(fast?60:85)){B.state='shoot';B.t=0;B.shots=fast?4:3;B.dir=Math.sign(pcx-bcx)||1;}}
    else if(B.state==='shoot'){ if(B.t%28===12&&B.shots>0){ const alto=B.shots%2===1; B.shots--; B.tiroLt=lt; shots.push({x:bcx+B.dir*30,y:alto?suelo-31:suelo-11,vx:B.dir*(fast?6:5),vy:0,g:0,r:8,kind:'orb'}); sfx('laser');}
      if(B.t>(fast?115:100)){B.state='jump';B.t=0;B.vy=-13;B.vx=Math.max(-5,Math.min(5,(pcx-bcx)/38));} }
    else if(B.state==='jump'){ if(moveX(B,B.vx)) B.vx*=-1; if(B.onGround&&B.t>5){B.state='dizzy';B.t=0;shakeAmt=8;sfx('hit');burst(bcx,suelo,'#bf5af2',20,4);} }
    else if(B.state==='dizzy'){B.harm=false;B.vuln=true; if(B.t>(fast?75:100)){B.state='walk';B.t=0;B.vuln=false;B.dir=Math.sign(pcx-bcx)||1;}}
  }
  else if(typeof JEFES_EXTRA!=='undefined'&&JEFES_EXTRA[B.kind]) JEFES_EXTRA[B.kind].update(B,P,pcx,bcx);
  if(B.harm) for(const p of players) if(overlap({x:p.x+3,y:p.y+4,w:p.w-6,h:p.h-4},{x:B.x+8,y:B.y+8,w:B.w-16,h:B.h-8})) killPlayer(p,'jefe');
}

function update(){
  if(EST.pausa||AV.pausa) return;
  lt++;
  for(const b of buttons){
    const zone={x:b.c*T+4,y:b.r*T+T-14,w:T-8,h:16};
    b.down=players.some(p=>overlap(zone,p))||items.some(i=>i.type==='box'&&!i.heldBy&&!i.gone&&overlap(zone,i));
  }
  for(const L of Object.keys(gates)){
    const mios=buttons.filter(b=>b.ch===L.toLowerCase());
    // B5: con level.ambos la reja pide TODOS sus botones pisados a la vez; B4: con level.tiempo queda abierta unos segundos
    let pressed=(level.ambos||'').includes(L)?mios.length>0&&mios.every(b=>b.down):mios.some(b=>b.down);
    const tmax=level.tiempo&&level.tiempo[L];
    // con tiempo, el botón es un pulsador: al PISARLO arranca la cuenta; quedarse encima no la alarga
    if(tmax){ if(mios.some(b=>b.down&&!b.antes)) COOP.gateT[L]=tmax; pressed=COOP.gateT[L]>0; if(pressed) COOP.gateT[L]--; }
    const occupied=gates[L].some(g=>{const r={x:g.c*T,y:g.r*T,w:T,h:T};return players.some(p=>overlap(r,p))||items.some(i=>!i.heldBy&&overlap(r,i));});
    gateOpen[L]=pressed||(gateOpen[L]&&occupied);
  }
  for(const b of buttons) b.antes=b.down;

  runPrograms();

  if(typeof soloTick==='function') soloTick();
  if(typeof pwTick==='function') pwTick();
  for(const pl of plats){
    if(pl.vert){ ascensorMover(pl); continue; }
    const nx=pl.x+pl.vx, lead=pl.vx>0?nx+pl.w-0.01:nx;
    if(solidAt(Math.floor(lead/T),Math.floor((pl.y+1)/T))){pl.vx*=-1;pl.dx=0;} else {pl.x=nx;pl.dx=pl.vx;}
    for(const e of [...players,...items]) if(e.onPlat===pl&&!e.heldBy) moveX(e,pl.dx);
  }

  for(const p of players){
    p.cdG--;p.cdH--;p.cdL--;p.cdP=(p.cdP||0)-1;if(p.hitT>0)p.hitT--;if(p.inv>0)p.inv--;if(p.bubbleT>0)p.bubbleT--;
    // linterna con batería (Cueva): se gasta prendida y se recarga apagada
    if(level.bateria&&!p.npc){ if(p.bat==null) p.bat=level.bateria; if(p.lamp){ if(--p.bat<=0){p.bat=0; p.lamp=false; p.bubble='🔋 ¡Sin batería! Apágala un rato'; p.bubbleT=90; sfx('hurt');} } else p.bat=Math.min(level.bateria,p.bat+1); }
    // agacharse: mide 20 px (los pies no se mueven) y camina lento; se levanta solo si hay espacio
    if(p.crouchReq&&!p.crouch){p.crouch=true; p.y+=34-20; p.h=20;}
    else if(!p.crouchReq&&p.crouch&&!rectSolid(p.x,p.y+p.h-34,p.w,34)){p.crouch=false; p.y-=34-20; p.h=34;}
    if(p.crouch) p.dx=Math.max(-2.5,Math.min(2.5,p.dx));
    if(p.shield) p.dx=Math.max(-1.5,Math.min(1.5,p.dx));   // con escudo avanza muy despacio
    const enArena=p.arena===lt-1; if(enArena) p.dx*=0.35;   // arena movediza (Desierto): camina lento y se hunde
    if(p.dx) p.facing=p.dx>0?1:-1;
    // sonidos al empezar una habilidad (escudo, planear)
    if(p.shield&&!p.shWas) sfx('shield'); p.shWas=!!p.shield;
    const gl=p.glide>0&&!p.onGround; if(gl&&!p.glWas) sfx('glide'); p.glWas=gl;
    if(p.onGround) p.slide=!p.onPlat&&p.ground==='I';
    if(p.slide) p.vx+=(p.dx-p.vx)*(p.onGround?0.045:0.08); else p.vx=p.dx;
    const conv=(p.onGround&&!p.onPlat)?(p.ground==='>'?2.5:p.ground==='<'?-2.5:0):0;
    const mvx=p.vx+conv;
    const dsh=Math.abs(mvx)>=15; if(dsh&&!p.dshWas) sfx('dash'); p.dshWas=dsh;
    if(moveX(p,mvx)&&!(Math.abs(mvx)>=15&&dashStep(p,mvx))) p.vx=0;
    p.moving=Math.abs(p.vx)>0.2; if(p.moving)p.walkT++;
    const enAire=!p.onGround, vy0=p.vy;
    if(p.dy){ moveY(p,p.dy); p.vy=p.dy<0?-0.5:0; }   // subir / bajar: recto y sin gravedad en este cuadro
    else { p.vy=Math.min(p.vy+0.6,enArena?0.5:p.vy>0&&!p.onGround&&tocaPared(p)?2:14); moveY(p,p.vy); }   // pegado a una pared trepable resbala despacio
    soloFisica(p,vy0);   // resorte, cuerda, viento y arena suelta (30-solo.js)
    if(enAire&&p.onGround&&vy0>7){sfx('land');fxPolvo(p);}
    if(p.onGround){ p.djUsed=false; p.subeN=0; }
    p.ground=p.onGround?at(Math.floor((p.x+p.w/2)/T),Math.floor((p.y+p.h+2)/T)):'';
    if(p.y>WH+40) killPlayer(p,'caida');
    const c0=Math.floor(p.x/T),c1=Math.floor((p.x+p.w)/T),r0=Math.floor(p.y/T),r1=Math.floor((p.y+p.h)/T);
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
      const ch=at(c,r);
      if(ch==='^'&&overlap(p,{x:c*T+4,y:r*T+20,w:T-8,h:20})) killPlayer(p,'pinchos');
      if((ch==='~'||ch==='L')&&overlap(p,{x:c*T+2,y:r*T+12,w:T-4,h:28})) killPlayer(p,ch==='L'?'lava':'agua');
      if((ch==='h'||ch==='k')&&!(p.held&&p.held.col===(ch==='h'?'a':'b'))&&overlap(p,{x:c*T+12,y:r*T,w:T-24,h:T})) killPlayer(p,'laser');   // barrera de color (30-solo.js)
      if(ch==='U'&&typeof arenaMovediza==='function') arenaMovediza(p,c,r);
    }
    for(const L of lasers) if(laserState(L)==='on'&&overlap(p,beamRect(L))) killPlayer(p,'laser');
    for(const s of stars) if(!s.got&&overlap(p,{x:s.x-16,y:s.y-16,w:32,h:32})){s.got=true;burst(s.x,s.y,'#ffd60a',16,3);sfx('star');fxBrillo(s.x,s.y); if(AV.on) avEstrella();}
    if(p.held&&p.held.type==='key'){
      const r={x:p.x-6,y:p.y,w:p.w+12,h:p.h};
      const a0=Math.floor(r.x/T),a1=Math.floor((r.x+r.w)/T),b0=Math.floor(r.y/T),b1=Math.floor((r.y+r.h-1)/T);
      outer: for(let rr=b0;rr<=b1;rr++)for(let cc=a0;cc<=a1;cc++) if(at(cc,rr)==='D'){openDoor(cc,rr);p.held.gone=true;p.held.heldBy=null;p.held=null;break outer;}
    }
    if(p.held){p.held.x=p.x+p.w/2-p.held.w/2;p.held.y=p.y-p.held.h+2;}
  }
  for(const it of items){
    if(it.heldBy||it.gone) continue;
    if(it.vx){ if(moveX(it,it.vx)) it.vx=0; }
    it.vy=Math.min(it.vy+0.6,14); moveY(it,it.vy);
    if(it.vx&&it.onGround){ it.vx*=0.75; if(Math.abs(it.vx)<0.3) it.vx=0; }
    if(it.y>WH+40){it.x=it.sx;it.y=it.sy;it.vy=0;it.vx=0;}
  }
  for(const e of enemies){
    if(!e.alive){if(e.deadT>0)e.deadT--;continue;}
    if(e.frozen>0){e.frozen--; continue;}   // congelado por un orbe: no se mueve ni hace daño
    if(e.kind){ eneTick(e); continue; }   // enemigos nuevos con su habilidad (34-enemigos.js)
    e.vy=Math.min(e.vy+0.6,14); moveY(e,e.vy);
    const bump=moveX(e,e.dir*1.3*dif().vel);
    const ac=Math.floor((e.dir>0?e.x+e.w+2:e.x-2)/T), ar=Math.floor((e.y+e.h+4)/T);
    if(bump||(e.onGround&&!solidAt(ac,ar))) e.dir*=-1;
    for(const p of players) if(overlap({x:p.x+3,y:p.y+4,w:p.w-6,h:p.h-4},{x:e.x+3,y:e.y+4,w:e.w-6,h:e.h-4})) killPlayer(p,'slime');
    if(e.y>WH+40) e.alive=false;
  }
  updateNpcs();
  for(const k of rocks){
    if(k.state==='wait'){
      if(k.periodic){ if(lt>=k.phase&&(lt-k.phase)%150===0){k.state='shake';k.t=30;} }
      else if(players.some(p=>Math.abs((p.x+p.w/2)-(k.x+k.w/2))<36&&p.y>k.y)){k.state='shake';k.t=28;}
    } else if(k.state==='shake'){ if(--k.t<=0){k.state='fall';k.vy=0;} }
    else if(k.state==='fall'){
      k.vy=Math.min(k.vy+0.5,12); k.y+=k.vy;
      for(const p of players) if(overlap({x:k.x+4,y:k.y+4,w:k.w-8,h:k.h-6},p)) killPlayer(p,'roca');
      if(rectSolid(k.x,k.y,k.w,k.h)||k.y>WH){burst(k.x+k.w/2,k.y+k.h/2,k.ice?'#d6f0fc':'#8e8e93',12,3);sfx('drop');k.state='gone';k.t=40;}
    } else if(k.state==='gone'){ if(--k.t<=0){k.x=k.sx;k.y=k.sy;k.state='wait';} }
  }
  if(chaser){
    if(chaser.t<chaser.delay) chaser.t++; else {chaser.x+=chaser.speed; shakeAmt=Math.max(shakeAmt,1.5);}
    for(const p of players) if(chaser&&p.inv<=0&&p.x<chaser.x-6){killPlayer(p,'rodante'); if(chaser.zona) chaser=null; else {chaser.x=0; chaser.t=0;}}
    if(chaser&&chaser.zona) rocaFin();
  }
  if(introT>0) introT--;
  updateBoss();
  for(const w of warns){ if(--w.t<=0){ shots.push({x:w.x,y:w.kind==='bomb'?-20:44,vx:0,vy:0,g:0.5,r:w.kind==='bomb'?12:13,kind:w.kind}); w.done=true; } }
  warns=warns.filter(w=>!w.done);
  for(const s of shots){
    s.vy+=s.g; s.x+=s.vx; s.y+=s.vy;
    const hp=players.find(p=>overlap(p,{x:s.x-s.r+3,y:s.y-s.r+3,w:2*s.r-6,h:2*s.r-6}));
    if(hp&&s.kind!=='bomb'&&!(hp.shield)){killPlayer(hp,'disparo'); s.dead=true;} else if(hp&&s.kind!=='bomb'){s.dead=true; burst(s.x,s.y,'#64d2ff',8,2);}
    if(s.dead) continue;
    if((s.vy>0&&solidAt(Math.floor(s.x/T),Math.floor((s.y+s.r)/T)))||(s.g===0&&solidAt(Math.floor(s.x/T),Math.floor(s.y/T)))||s.y>WH+30||hp){
      s.dead=true;
      if(s.kind==='bomb'){fxOnda(s.x,s.y,110);burst(s.x,s.y,'#ff9f0a',26,5);burst(s.x,s.y,'#ffd60a',14,3);shakeAmt=7;sfx('hit');for(const p of players) if(Math.hypot(p.x+p.w/2-s.x,p.y+p.h/2-s.y)<48) killPlayer(p,'disparo');}
      else burst(s.x,s.y,s.kind==='snow'?'#ffffff':'#8e8e93',12,3);
    }
  }
  shots=shots.filter(s=>!s.dead);
  for(const q of parts){q.x+=q.vx;q.y+=q.vy;q.vy+=q.float?0:0.15;q.life--;}
  parts=parts.filter(q=>q.life>0);
  estUpdate();
  updateCam(false);

  if(!won&&!level.boss&&flag){
    const allStars=level.long||stars.every(s=>s.got);
    const zone={x:flag.c*T-12,y:(flag.r-3)*T,w:T+24,h:4*T};   // solo cerca de la bandera: un piso de arriba no cuenta
    if(allStars&&players.every(p=>p.i===level.ayudante||overlap(p,zone))&&npGoalOk()) winLevel();   // ayudante (B8): ese robot no necesita llegar
  }
}

function winLevel(){
  if(won) return;
  won=true; sfx('win'); fxConfeti(); EST.cp[level.id]=null;
  for(let i=0;i<120;i++){const cols=['#ff375f','#ffd60a','#30d158','#0a84ff','#bf5af2','#ff9f0a'];parts.push({x:camX+Math.random()*W,y:-20-Math.random()*200,vx:(Math.random()-.5)*2,vy:Math.random()*2+1,life:200,color:cols[i%6],size:4+Math.random()*4,conf:true});}
  setTimeout(()=>finishLevel(level.boss?`🏆 ¡Venciste a ${boss?boss.name:'el jefe'}!`:'🎉 ¡Misión cumplida!'),1100);
}

/* sello de «misión cumplida» (estilo cuaderno) */
const SELLO_GANA=`<svg class="sello" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="selloArco" d="M27 62a33 33 0 0 1 66 0"/></defs>
<circle cx="60" cy="60" r="54" fill="#fbf3dd" stroke="#2f7d6d" stroke-width="5" stroke-dasharray="7 4"/><circle cx="60" cy="60" r="44" fill="none" stroke="#2f7d6d" stroke-width="2.5"/>
<text font-family="'Baloo 2',sans-serif" font-weight="800" font-size="11" letter-spacing="1.5" fill="#2f7d6d"><textPath href="#selloArco" startOffset="50%" text-anchor="middle">¡LOGRADO!</textPath></text>
<path d="M60 56l5.5 11 12.1 1.8-8.8 8.6 2.1 12L60 83.7l-10.9 5.7 2.1-12-8.8-8.6 12.1-1.8z" fill="#e0a23b" stroke="#a8731f" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
function finishLevel(title){
  if(AV.on) return avWin();
  if(GAME==='apr') return apFin(title);   // ejercicio del taller de Aprende: vuelve a la lección
  playing=false; updatePlayBtn(); setGlow(new Set());
  if(level.free){modal(`<h3>${title}</h3><p>Sigue experimentando en el modo libre.</p>`,[['Seguir jugando','big',()=>{closeModal();stopGame();}]]);return;}
  if(level.reto) return retoGanado(title);           // 21-editor-nivel.js: reto de un compañero (no cuenta como misión)
  const yaGanado=!!store.done[level.id];
  store.done[level.id]=true; save();
  if(typeof alGanar==='function') alGanar(level);   // 16-cuentas.js: sube enseguida el progreso del equipo
  if(level.editor) return edGanado(title);          // 21-editor-nivel.js: nivel propio → ficha
  const LV=GL(), WD=GAMES[GAME].worlds;
  const last=sigNivel(levelIndex)>=LV.length;
  const sig1=sigNivel(levelIndex); let sig=sig1; while(sig<LV.length&&LV[sig].desafio) sig++;   // el Desafío no tapa el mundo que se abre
  const nextWorld=!level.desafio&&sig<LV.length&&LV[sig].world!==level.world;   // tras el Desafío, el mundo siguiente ya estaba abierto
  const abreDesafio=!last&&LV[sig1].desafio&&!store.done[LV[sig1].id];
  const extra=(last?`<p>¡Completaste todas las misiones de ${GAMES[GAME].name}! Prueba ${GAME==='robo'?'<b>Crear y retar</b>':'el <b>Modo libre</b>'}.</p>`:nextWorld?`<p>Se abrió un mundo nuevo: <b>${WD[LV[sig].world].name}</b>.</p>`:'')
    +(abreDesafio?`<p class="gana-moneda">🪙 También se abrió el <b>Desafío</b> del mundo: si lo ganan, consiguen una moneda.</p>`:'')
    +(level.desafio?(yaGanado?`<p class="gana-moneda">🪙 Esta moneda ya la tenían.</p>`:`<p class="gana-moneda grande">${typeof ILUS!=='undefined'&&ILUS.obj_moneda?`<img class="moneda-ilus" src="${ILUS.obj_moneda}" alt="🪙">`:'🪙'} <b>¡Ganaron una moneda!</b> Avísenle al profe: la anota en su panel para la impresión 3D.</p>`):'');
  const enMundo=LV.filter(l=>l.world===level.world), hechos=enMundo.filter(l=>store.done[l.id]).length;
  const cuenta=WD[level.world]?`<p class="gana-cuenta">${WD[level.world].name}: <b>${hechos} de ${enMundo.length}</b> misiones</p>`:'';
  const prog=progRevisar(level);
  const sello=GAME==='robo'&&typeof ILUS!=='undefined'&&ILUS.victoria&&(typeof ARTE_ILUS==='undefined'||ARTE_ILUS.on)?`<div class="gana-banda"><img src="${ILUS.victoria}" alt=""><span>¡Lo lograron!</span></div>`:SELLO_GANA;   // dibujo de victoria (paquete 3)
  modal(`<div class="gana">${sello}<h3>${title}</h3><p class="gana-sub">Aprendiste</p><div class="aprendiste">${level.chips.map(c=>`<span class="chip">${c}</span>`).join('')}</div>${prog}${cuenta}${extra}</div>`,
    [['Volver al mapa','pill',()=>{closeModal();stopGame();renderMap();show('map');}],
     last?(GAME==='robo'?['🛠️ Crear y retar','big',()=>{closeModal();$('btnFreeMap').click();}]:['🧪 Modo libre','big',()=>{closeModal();openLevel(GAMES[GAME].free,-1);}]):['Siguiente →','big',()=>{closeModal();abrirNivel(LV[sig1],sig1);}]]);
}
const loadLevelWorld=lv=>GAME==='huerto'?hbLoad(lv):GAME==='brawl'?brLoad(lv):GAME==='futbol'?fuLoad(lv):GAME==='ciudad'?ctLoad(lv):GAME==='mina'?mnLoad(lv):GAME==='cocina'?coLoad(lv):GAME==='apr'?apLoad(lv):loadWorld(lv);
/* --- jugar / detener --- */
function startGame(){
  PROG_USO.clear(); runVars={}; for(const v of store.vars) runVars[v]=0; loadLevelWorld(level); threads=[]; playing=true; won=false; startPending=true; noEffect=0; toastShown=false; keysDown.clear();
  if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
  if(usesRobot(level)&&level.teclaCorta&&players.some(p=>(robotOf()[p.i]||[]).some(teclaLarga))) toast('🧩 Control pequeño: un «al …» con más de un bloque no funciona. Guárdalos en un bloque propio');
  else if(usesRobot(level)&&players.some(p=>(robotOf()[p.i]||[]).some(st=>hatOff(st.blocks[0],p.i)))) toast(level.mando?'🎮 Este nivel tiene un mando con pocos botones: las otras teclas están apagadas':'⌨️ Tus programas con teclas están apagados en esta misión');
  updatePlayBtn();
}
function stopGame(){
  playing=false; won=false; threads=[]; runVars={}; if(level) loadLevelWorld(level); setGlow(new Set()); updatePlayBtn();
}
function updatePlayBtn(){const b=$('btnPlay'), pausa=typeof EST!=='undefined'&&EST.pausa&&playing; b.textContent=pausa?'▶ Seguir':playing?'■ Detener':'▶ Jugar';b.classList.toggle('stop',playing&&!pausa); const sc=$('level'); if(sc) sc.classList.toggle('jugando',!!playing);}
$('btnPlay').onclick=()=>{playing?stopGame():startGame();};

window.addEventListener('keydown',e=>{
  if(!$('level').classList.contains('active')) return;
  const tag=e.target&&e.target.tagName;
  if(tag==='INPUT'||tag==='SELECT'||tag==='TEXTAREA') return;
  if(!playing) return;
  if(level&&level.noKeys&&!toastShown){toastShown=true;toast('⌨️ En esta misión el teclado está apagado: ¡tu robot debe moverse solo con su programa!');}
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
  pressKey(e.code);
});
window.addEventListener('keyup',e=>releaseKey(e.code));
window.addEventListener('blur',()=>keysDown.clear());

