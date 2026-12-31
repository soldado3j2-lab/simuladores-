"use strict";
/* =========================================================
   DIBUJO
   ========================================================= */
function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}}
function circ(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
function starPath(cx,cy,R,r){ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r:R;ctx.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);}ctx.closePath();}
const hash=(c,r)=>(((c*73856093)^(r*19349663))>>>0);
function cloud(x,y,s){ctx.fillStyle='rgba(255,255,255,.92)';circ(x,y,18*s);ctx.fill();circ(x+20*s,y-8*s,22*s);ctx.fill();circ(x+44*s,y,17*s);ctx.fill();rr(x-14*s,y,72*s,16*s,8*s);ctx.fill();}

/* fondos pre-renderizados por mundo */
function makeBg(kind){
  const cv=document.createElement('canvas'); cv.width=W*DPR; cv.height=H*DPR;
  const o=ctx; ctx=cv.getContext('2d'); ctx.scale(DPR,DPR);
  let g;
  if(kind==='pradera'){
    g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#7cc8ff'); g.addColorStop(.7,'#cdeeff'); g.addColorStop(1,'#e9f8ff');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    const sg=ctx.createRadialGradient(680,80,10,680,80,110); sg.addColorStop(0,'rgba(255,250,200,1)'); sg.addColorStop(.25,'rgba(255,240,170,.9)'); sg.addColorStop(1,'rgba(255,240,170,0)');
    ctx.fillStyle=sg; ctx.fillRect(560,0,240,220); ctx.fillStyle='#fff6c2'; circ(680,80,26); ctx.fill();
    ctx.fillStyle='rgba(120,200,140,.45)'; for(let i=0;i<6;i++){ctx.beginPath();ctx.ellipse(i*160+40,H-60,150,110,0,Math.PI,0);ctx.fill();}
    ctx.fillStyle='rgba(90,180,120,.5)'; for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(i*200+120,H-60,130,80,0,Math.PI,0);ctx.fill();}
  } else if(kind==='cueva'){
    g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#1a1220'); g.addColorStop(1,'#33233a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(80,58,82,.55)'; for(let i=0;i<9;i++){ctx.beginPath();ctx.ellipse(i*100+30,H-30,90,150+((i*37)%70),0,Math.PI,0);ctx.fill();}
    ctx.fillStyle='rgba(45,32,50,.95)'; for(let i=0;i<26;i++){const x=i*32+((i*17)%13),h=30+((i*53)%70);ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+16,0);ctx.lineTo(x+8,h);ctx.closePath();ctx.fill();}
    for(let i=0;i<16;i++){const x=(i*137)%W,y=110+((i*89)%280);ctx.fillStyle=i%2?'rgba(100,210,255,.5)':'rgba(191,90,242,.5)';ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+5,y);ctx.lineTo(x,y+9);ctx.lineTo(x-5,y);ctx.closePath();ctx.fill();}
  } else if(kind==='hielo'){
    g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#5fa8e8'); g.addColorStop(.55,'#bfe6ff'); g.addColorStop(1,'#eef9ff'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    for(let b=0;b<3;b++){ctx.fillStyle=`rgba(${b?120:90},255,${b?220:200},${0.16-b*0.04})`;ctx.beginPath();ctx.moveTo(0,60+b*30);for(let x=0;x<=W;x+=40)ctx.lineTo(x,60+b*30+Math.sin(x*0.012+b)*26);ctx.lineTo(W,140+b*30);ctx.lineTo(0,140+b*30);ctx.closePath();ctx.fill();}
    const mt=(x,w,h,c1,c2)=>{ctx.fillStyle=c1;ctx.beginPath();ctx.moveTo(x-w,H-40);ctx.lineTo(x,H-40-h);ctx.lineTo(x+w,H-40);ctx.closePath();ctx.fill();ctx.fillStyle=c2;ctx.beginPath();ctx.moveTo(x-w*0.3,H-40-h*0.7);ctx.lineTo(x,H-40-h);ctx.lineTo(x+w*0.3,H-40-h*0.7);ctx.lineTo(x+w*0.1,H-40-h*0.62);ctx.lineTo(x-w*0.1,H-40-h*0.68);ctx.closePath();ctx.fill();};
    mt(120,170,230,'#9cc7e6','#ffffff'); mt(420,210,280,'#86b8de','#ffffff'); mt(700,180,220,'#9cc7e6','#ffffff');
    ctx.fillStyle='rgba(255,255,255,.6)'; ctx.fillRect(0,H-60,W,60);
  } else {
    g=ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,'#1c0b0b'); g.addColorStop(.6,'#5a1a0e'); g.addColorStop(1,'#c4471a'); ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#2a1210'; ctx.beginPath(); ctx.moveTo(380,H-40); ctx.lineTo(540,150); ctx.lineTo(600,150); ctx.lineTo(780,H-40); ctx.closePath(); ctx.fill();
    const lg=ctx.createRadialGradient(570,150,5,570,150,120); lg.addColorStop(0,'rgba(255,170,60,.9)'); lg.addColorStop(1,'rgba(255,90,30,0)'); ctx.fillStyle=lg; ctx.fillRect(440,30,260,240);
    ctx.fillStyle='#ff7a2a'; ctx.beginPath(); ctx.moveTo(548,152); ctx.lineTo(592,152); ctx.lineTo(600,210); ctx.lineTo(585,190); ctx.lineTo(570,240); ctx.lineTo(560,195); ctx.lineTo(545,215); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#24161a'; for(const [x,h] of [[60,180],[110,240],[170,150],[250,210]]){ctx.fillRect(x,H-40-h,34,h);ctx.fillRect(x-6,H-40-h,46,10);}
    ctx.fillStyle='rgba(60,40,45,.6)'; for(const [x,h] of [[60,180],[110,240],[250,210]]) for(let k=0;k<4;k++){circ(x+17+k*8,H-60-h-k*22,14+k*5);ctx.fill();}
    ctx.fillStyle='#1a1012'; ctx.fillRect(0,H-60,W,60);
  }
  ctx=o; return cv;
}
const BG={}; for(const k of ['pradera','cueva','hielo','fabrica']) BG[k]=makeBg(k);

/* --- imágenes SVG del profesor (src/assets → 00-assets.js → ASSETS) ---
   Si una imagen no existe o todavía no carga, cada función usa su dibujo hecho con código. */
const SPR={}, WNAME={pradera:'meadow',cueva:'cave',hielo:'ice',fabrica:'factory'};
/* «Libro de aventuras» (paso 1 del arte): los SVG del juego pasan a la familia de la acuarela sin
   dibujos nuevos: el negro de los bordes se vuelve tinta café #3B2618 y los colores se apagan un poco
   y se calientan hacia el papel crema. ESTILO_LIBRO.on=false vuelve a los colores originales. */
const ESTILO_LIBRO={on:true, sat:.8, papel:.07, vivos:/^(lava|spikes|laser|fx_|key|coin|star|heart|button|gate)/, tinta:[59,38,24], crema:[246,239,226]};
function colorLibro(hex,vivo){
  let h=hex.slice(1); if(h.length===3) h=h.replace(/./g,'$&$&');
  let r=parseInt(h.slice(0,2),16), g=parseInt(h.slice(2,4),16), b=parseInt(h.slice(4,6),16);
  const L=.299*r+.587*g+.114*b, E=ESTILO_LIBRO;
  if(L<60&&Math.max(r,g,b)-Math.min(r,g,b)<40){const t=L/60, o=[r,g,b]; [r,g,b]=E.tinta.map((v,k)=>v+(o[k]-v)*t*.5);}   // negros y grises muy oscuros → tinta
  else if(!vivo){ [r,g,b]=[r,g,b].map(v=>L+(v-L)*E.sat); [r,g,b]=[r,g,b].map((v,k)=>v*(1-E.papel)+E.crema[k]*E.papel); }
  return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
}
// los peligros y los premios (lava, pinchos, láser, llaves, estrellas…) solo cambian el borde: su color fuerte avisa
const estiloLibro=(svg,nombre)=>{if(!ESTILO_LIBRO.on||!svg) return svg; const vivo=!!nombre&&ESTILO_LIBRO.vivos.test(nombre); return svg.replace(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi,h=>colorLibro(h,vivo));};
let IMG_EPOCA=0;   // sube cada vez que termina de cargar una imagen: la capa de pisos (37-capa-pisos.js) se vuelve a pintar
const imgEpoca=im=>{ im.addEventListener('load',()=>{IMG_EPOCA++;}); return im; };
function spr(name,tint){
  const il=!tint&&typeof sustIlus==='function'&&sustIlus(name); if(il) return il;   // dibujo en acuarela (28-arte-ilus.js)
  const src=(typeof ASSETS!=='undefined')&&ASSETS[name]; if(!src) return null;
  const key=name+(tint?'|'+tint:'')+(ESTILO_LIBRO.on?'|L':''); if(SPR[key]) return SPR[key];
  let svg=src; const tc=typeof coloresDeTint==='function'&&coloresDeTint(tint);   // color del robot (27-personaje.js; 'p2' = naranja)
  if(tc) svg=svg.replace(/#0A84FF/gi,tc.c).replace(/#0062CC/gi,tc.s);
  svg=estiloLibro(svg,name);
  const img=imgEpoca(new Image()); img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); SPR[key]=img; return img;
}
const sprReady=im=>!!(im&&im.complete&&im.naturalWidth);
// dibuja la imagen (volteada si flip) y devuelve true; si no está lista devuelve false
function drawSpr(name,x,y,w,h,tint,flip){
  const im=spr(name,tint); if(!sprReady(im)) return false;
  if(im._inv) flip=!flip;
  let hh=h; if(im._h){ hh=h*im._h; if(im._rel&&typeof rellenoBajo==='function') rellenoBajo(x,y+hh,w,h-hh); }
  ctx.save(); ctx.translate(flip?x+w:x,y); if(flip) ctx.scale(-1,1);
  if(im._r) ctx.drawImage(im,im._r[0],im._r[1],im._r[2],im._r[3],0,0,w,hh); else ctx.drawImage(im,0,0,w,hh);
  ctx.restore();
  return true;
}
// pose del robot según lo que está haciendo (nombres de docs/graficos/prompt-svg-8egb.md)
function robotPose(p){
  const base=robotPoseBase(p);
  // encargo 19: lanzar (orbe u objeto), trepar la pared del Desierto y colgarse de la cuerda; si falta el dibujo se usa base
  if(!/^(hurt|happy|crouch|shield)$/.test(base)){
    const acc=p.shotT!=null&&lt-p.shotT<14?'throw':!p.onGround&&typeof enCuerda==='function'&&level&&enCuerda(p)?'rope':!p.onGround&&lt-(p.subeT??-99)<6&&tocaPared(p)?'climb':null;
    if(acc){ p._poseBase=base; return acc; }
  }
  return base;
}
function robotPoseBase(p){
  if(p.inv>60) return 'hurt';
  if(won) return 'happy';
  if(p.crouch) return 'crouch';
  if(p.shield) return 'shield';
  if(p.hitT>0) return 'punch';
  if(!p.onGround){ if(p.glide>0&&p.vy>=0) return 'glide'; if(p.vy<0) return p.djUsed?'doublejump':'jump'; return 'fall'; }
  if(p.held) return 'carry';
  const v=Math.abs(p.vx);
  if(v>=15) return 'dash';
  if(p.moving&&v>6) return 'run_'+(1+Math.floor(p.walkT/6)%2);
  if(p.moving) return 'walk_'+(1+Math.floor(p.walkT/5)%4);
  return 'idle_'+(1+Math.floor(frame/30)%2);
}
// si falta una pose se usa la más parecida, para no mezclar el SVG con el dibujo hecho con código
const POSE_ALT={idle_2:'idle_1',walk_1:'idle_1',walk_2:'walk_1',walk_3:'walk_1',walk_4:'walk_2',run_1:'walk_1',run_2:'run_1',dash:'run_1',
  jump:'idle_1',fall:'jump',doublejump:'jump',glide:'fall',crouch:'idle_1',carry:'idle_1',punch:'idle_1',shield:'idle_1',hurt:'idle_1',happy:'idle_1'};
// color de cada jugador según «🎨 Mi robot» (sin 27-personaje.js: el 2 en naranja)
const tintDe=p=>typeof tintJugador==='function'?tintJugador(p.i):(p.i===1?'p2':undefined);
function robotSprite(p){let k=robotPoseBase(p); for(let i=0;i<6&&k;i++){ if(sprReady(spr('robot_'+k,tintDe(p)))) return k; k=POSE_ALT[k]; } return null;}
// fondo: 2 capas SVG con paralaje (lejos 0.2, cerca 0.5); si no hay, el fondo dibujado con código
/* fondo de acuarela del mundo (ILUS.fondo_<mundo>): se prepara una sola vez, con un velo crema
   y un poco borroso, para que no compita con lo que sí se pisa; se mueve lento (paralaje) y en espejo */
const FONDO_ILUS={velo:.34, blur:1.6, cache:{}};
const FONDO_DE={meadow:'pradera',cave:'cueva',ice:'hielo',factory:'fabrica',workshop:'taller',desert:'desierto',neon:'neon',sky:'cielo'};
function fondoIlus(){
  const n=FONDO_DE[artW()], src=n&&typeof ILUS!=='undefined'&&ILUS['fondo_'+n]; if(!src) return null;
  const c=FONDO_ILUS.cache, k=n+'|'+FONDO_ILUS.velo+'|'+FONDO_ILUS.blur;
  if(c[k]) return c[k].listo?c[k]:null;
  const e=c[k]={listo:false,cv:null}, im=new Image();
  im.onload=()=>{
    // las acuarelas traen un borde de papel: se recorta un 5 % por lado
    const sx=im.width*.05, sy=im.height*.06, sw=im.width-2*sx, sh=im.height-2*sy;
    const s=H/sh, w=Math.round(sw*s);   // alto del lienzo; el ancho sale de la imagen
    const cv=document.createElement('canvas'); cv.width=Math.round(w*DPR); cv.height=Math.round(H*DPR);
    const g=cv.getContext('2d'); g.scale(DPR,DPR);
    if(FONDO_ILUS.blur) g.filter=`blur(${FONDO_ILUS.blur}px) saturate(.85)`;
    g.drawImage(im,sx,sy,sw,sh,-12,-12,w+24,H+24); g.filter='none';   // se pasa del borde para que el desenfoque no deje orillas claras
    g.fillStyle=`rgba(246,239,226,${FONDO_ILUS.velo})`; g.fillRect(0,0,w,H);
    e.cv=cv; e.ancho=w; e.listo=true;
  };
  im.src=src; return null;
}
/* fondo alto (encargo 9) para niveles verticales: 600×1800, se ajusta al ancho y baja o sube con la cámara */
function fondoAlto(){
  if(!(WH>H)) return null;
  const n=FONDO_DE[artW()], src=n&&typeof ILUS!=='undefined'&&ILUS['fondo_'+n+'_alto']; if(!src) return null;
  const c=FONDO_ILUS.cache, k=n+'|alto';
  if(c[k]) return c[k].listo?c[k]:null;
  const e=c[k]={listo:false}, im=new Image();
  im.onload=()=>{
    const h=Math.round(im.height*W/im.width), cv=document.createElement('canvas'); cv.width=Math.round(W*DPR); cv.height=Math.round(h*DPR);
    const g=cv.getContext('2d'); g.scale(DPR,DPR);
    if(FONDO_ILUS.blur) g.filter=`blur(${FONDO_ILUS.blur}px) saturate(.85)`;
    g.drawImage(im,-12,-12,W+24,h+24); g.filter='none';
    g.fillStyle=`rgba(246,239,226,${FONDO_ILUS.velo})`; g.fillRect(0,0,W,h);
    e.cv=cv; e.alto=h; e.listo=true;
  };
  im.src=src; return null;
}
function drawBackground(){
  const fa=fondoAlto();
  if(fa){ const t=WH>H?camY/(WH-H):0, oy=Math.max(0,Math.min(fa.alto-H,t*(fa.alto-H))); ctx.drawImage(fa.cv,0,oy*DPR,W*DPR,H*DPR,0,0,W,H); return; }
  const fi=fondoIlus();
  if(fi){   // paralaje lento; las copias van en espejo para que no se note la unión
    const fw=fi.ancho, o=camX*0.15, k0=Math.floor(o/fw);
    for(let k=k0;k*fw-o<W;k++){const x=k*fw-o; if(k%2){ctx.save(); ctx.translate(x+fw,0); ctx.scale(-1,1); ctx.drawImage(fi.cv,0,0,fw,H); ctx.restore();} else ctx.drawImage(fi.cv,x,0,fw,H);}
    return;
  }
  const far=spr(bgNombre('far')), near=spr(bgNombre('near'));
  const layer=(im,f)=>{const o=((camX*f)%W+W)%W; ctx.drawImage(im,-o,0,W,H); ctx.drawImage(im,W-o,0,W,H);};
  if(sprReady(far)) layer(far,0.2); else ctx.drawImage(BG[theme.kind],0,0,W,H);
  if(sprReady(near)) layer(near,0.5);
}
// pilar: columna de '#' de una casilla de ancho que cuelga del techo (o del borde de arriba) entre pisos
const SOLIDO_LADO='#I<>WZDQT=S';
function pilar(c,r){
  if(c<=0||c>=GW-1) return null;   // las paredes del borde no son pilares
  if(theme&&(theme.kind==='pradera'||theme.kind==='hielo')) return null;   // columna de piedra: solo donde encaja (cueva, fábrica, taller)
  const lado=rr=>!SOLIDO_LADO.includes(at(c-1,rr))&&!SOLIDO_LADO.includes(at(c+1,rr));
  if(!lado(r)) return null;
  let k=r; while(k>0&&at(c,k-1)==='#'&&lado(k-1)) k--;
  let f=r; while(at(c,f+1)==='#'&&lado(f+1)) f++;
  const colgado=k===0||SOLIDO_LADO.includes(at(c,k-1));
  if(!colgado||f-k<1||!sprReady(spr('pillar_mid'))) return null;
  return k===r?'pillar_top':'pillar_mid';
}
// trampilla: reja de color acostada en un piso (sin reja arriba ni abajo y con piso a un lado)
const esTrampilla=(ch,c,r)=>at(c,r-1)!==ch&&at(c,r+1)!==ch&&(SOLIDO_LADO.includes(at(c-1,r))||SOLIDO_LADO.includes(at(c+1,r)));
// tiles con imagen; devuelve true si ya quedó dibujado
function tileSprite(ch,x,y,c,r){
  const w=artW(), f2=Math.floor(frame/20)%2+1;
  if(ch==='#'){ const pl=pilar(c,r); if(pl) return drawSpr(pl,x,y,T,T); if(typeof pisoIlus==='function'&&pisoIlus(x,y,c,r)) return true; const above=at(c,r-1); return drawSpr(!'#I<>'.includes(above)?`tile_${w}_top`:`tile_${w}_fill`,x,y,T,T); }
  if((ch==='T'||ch==='U'||ch==='^')&&typeof tileIsla==='function'&&tileIsla(ch,x,y,c,r)) return true;
  if((ch==='/'||ch==='\\')&&typeof drawRampa==='function') return drawRampa(ch,x,y,c,r);
  if(ch==='S'&&level&&level.world==='cielo'&&typeof pwNube==='function') return pwNube(x,y,c,r);   // nube que se esfuma
  if('=|%Shk'.includes(ch)&&typeof tileSolo==='function') return tileSolo(ch,x,y,c,r);   // mecánicas del camino Solo (30-solo.js)   // pared trepable y arena movediza (29-islas.js)
  if('Ju&'.includes(ch)&&typeof pwTile==='function') return pwTile(ch,x,y,c,r);   // puertas de poderes (32-poderes.js)
  if(ch==='y') return puenteDraw(x,y,c,r);
  if(ch==='I') return drawSpr('ice_floor',x,y,T,T);
  if(ch==='^') return drawSpr('spikes',x,y,T,T);
  if(ch==='~') return drawSpr('water_'+f2,x,y,T,T);
  if(ch==='L') return drawSpr('lava_'+f2,x,y,T,T);
  if(ch==='>'||ch==='<') return drawSpr('conveyor_right_'+(Math.floor(frame/8)%2+1),x,y,T,T,undefined,ch==='<');
  if(ch==='W') return drawSpr('breakable_wall',x,y,T,T);
  if(ch==='P') return drawSpr('box',x,y,T,T);   // bloque que puso un robot
  if(ch==='Q') return qDraw(x,y,c,r);
  if(ch==='n') return drawSpr('low_ceiling',x,y,T,LOWH+8);
  if(ch==='Z') return drawSpr('laser_emitter',x,y,T,T);
  if(ch==='D'){ if(at(c,r-1)==='D') return sprReady(spr('door_closed')); let n=1; while(at(c,r+n)==='D') n++; return n>=3&&sprReady(spr('door_tall'))?drawSpr('door_tall',x,y,T,n*T):drawSpr('door_closed',x,y,T,Math.max(2,n)*T); }
  return false;
}

function drawBgAnim(){
  if(theme.art) return;
  if(theme.kind==='pradera'&&artVar()==='_3'){drawLuciernagas(); return;}
  if(theme.kind==='pradera'&&!fondoIlus()){const m=(v,n)=>((v%n)+n)%n; cloud(m(frame*0.15-camX*0.2,W+200)-100,70,1); cloud(m(frame*0.1+380-camX*0.2,W+200)-100,120,.8); cloud(m(frame*0.12+650-camX*0.2,W+200)-100,50,.65);}
  else if(theme.kind==='hielo'){ctx.fillStyle='rgba(255,255,255,.85)'; for(let i=0;i<45;i++){const x=((i*97+frame*0.3*(1+i%3)-camX*0.3)%W+W)%W, y=(i*53+frame*(0.5+(i%4)*0.25))%H; circ(x,y,1.2+(i%3)*0.7); ctx.fill();}}
  else if(theme.kind==='fabrica'){for(let i=0;i<30;i++){const x=((i*131-camX*0.3)%W+W)%W+Math.sin(frame*0.03+i)*8, y=H-((i*71+frame*(0.6+(i%4)*0.3))%H); ctx.fillStyle=`rgba(255,${120+(i%5)*20},40,${0.5+0.4*Math.sin(frame*0.1+i)})`; circ(x,y,1.5+(i%3)*0.6); ctx.fill();}}
}

function isGroundRow(r){return r>=GH-2;}
function drawGround(x,y,c,r){
  const th=theme;
  ctx.fillStyle=th.dirt; ctx.fillRect(x,y,T,T);
  ctx.fillStyle=th.dot; const h=hash(c,r); for(let k=0;k<3;k++){circ(x+6+((h>>(k*4))%28),y+10+((h>>(k*5+2))%24),2.2);ctx.fill();}
  const above=at(c,r-1);
  if(!'#I<>'.includes(above)||above==='.'){
    if(th.kind==='pradera'){ctx.fillStyle=th.top;ctx.fillRect(x,y,T,11);ctx.fillStyle=th.top2;ctx.fillRect(x,y,T,4);ctx.fillStyle=th.top;for(let k=0;k<4;k++){circ(x+5+k*10,y+11,4);ctx.fill();}}
    else if(th.kind==='hielo'){ctx.fillStyle=th.top;ctx.fillRect(x,y,T,10);for(let k=0;k<4;k++){circ(x+5+k*10,y+10,5);ctx.fill();}ctx.fillStyle='#dff3ff';ctx.fillRect(x,y,T,3);}
    else if(th.kind==='cueva'){ctx.fillStyle=th.top;ctx.fillRect(x,y,T,8);ctx.fillStyle=th.top2;ctx.fillRect(x,y,T,3);ctx.fillStyle=th.dot;circ(x+10+(h%20),y+9,3);ctx.fill();}
    else {ctx.fillStyle=th.top;ctx.fillRect(x,y,T,9);ctx.fillStyle='#6a6a70';ctx.fillRect(x,y,T,2);ctx.fillStyle=th.top2;ctx.globalAlpha=0.6+0.4*Math.sin(frame*0.08+c);ctx.fillRect(x,y+9,T,2);ctx.globalAlpha=1;}
  }
}
function drawBlock(x,y,c,r){
  const th=theme;
  ctx.fillStyle=th.blk; rr(x+1,y+1,T-2,T-2,th.kind==='cueva'?10:7); ctx.fill();
  ctx.fillStyle=th.blk2; rr(x+4,y+4,T-8,T-10,5); ctx.fill();
  ctx.fillStyle=th.blk3; ctx.fillRect(x+8,y+6,T-16,3);
  if(th.kind==='hielo'){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+10,y+30);ctx.lineTo(x+24,y+12);ctx.stroke();}
  else if(th.kind==='fabrica'){ctx.fillStyle='#ffd60a';for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(x+4+k*9,y+T-5);ctx.lineTo(x+9+k*9,y+T-5);ctx.lineTo(x+5+k*9,y+T-11);ctx.lineTo(x+k*9,y+T-11);ctx.closePath();ctx.fill();}}
  else {ctx.fillStyle='rgba(0,0,0,.28)'; for(const [a,b] of [[7,T-8],[T-7,T-8]]){circ(x+a,y+b,2);ctx.fill();}}
}
// puente de cristal 'y': con luz es una losa celeste brillante; sin luz, solo un contorno punteado
function puenteDraw(x,y,c,r){
  const on=puenteLuz(c,r);
  ctx.save();
  if(on){ ctx.shadowColor='#7fe3ff'; ctx.shadowBlur=14; ctx.fillStyle='rgba(140,225,255,.9)'; rr(x+2,y+2,T-4,T*0.45,6); ctx.fill();
    ctx.shadowBlur=0; ctx.fillStyle='rgba(255,255,255,.75)'; ctx.fillRect(x+7,y+6,T-20,3); ctx.fillStyle='rgba(60,150,200,.8)'; ctx.fillRect(x+4,y+T*0.45-2,T-8,2); }
  else { ctx.strokeStyle='rgba(140,225,255,.45)'; ctx.setLineDash([4,4]); ctx.lineWidth=2; rr(x+3,y+3,T-6,T*0.42,6); ctx.stroke(); }
  ctx.restore(); return true;
}
// ¿algún robot con la linterna encendida alumbra este punto?
const litAt=(x,y)=>players.some(p=>p.lamp&&Math.hypot(p.x+p.w/2-x,p.y+p.h/2-y)<150);
function drawTiles(){
  const cA=Math.max(0,Math.floor(camX/T)-1), cB=Math.min(GW-1,Math.floor((camX+W)/T)+1);
  const rA=Math.max(0,Math.floor(camY/T)-1), rB=Math.min(GH-1,Math.floor((camY+H)/T)+1);
  const capa=typeof capaPisos==='function'&&capaPisos();   // pisos fijos ya pintados (37-capa-pisos.js)
  for(let r=rA;r<=rB;r++)for(let c=cA;c<=cB;c++){
    const ch=grid[r][c], x=c*T, y=r*T;
    if(capa&&esFija(ch)) continue;
    if(ch==='^'&&level&&level.lamp&&!litAt(x+T/2,y+T/2)) continue;   // a oscuras no se ven los pinchos
    dibujaCasilla(ch,x,y,c,r);
  }
}
// una casilla del mapa (también la usa la capa de pisos ya pintada)
function dibujaCasilla(ch,x,y,c,r){
  {
    if(tileSprite(ch,x,y,c,r)) return;
    if(ch==='#'){ if(isGroundRow(r)) drawGround(x,y,c,r); else drawBlock(x,y,c,r); }
    else if(ch==='I'){
      ctx.fillStyle='#a9def7'; ctx.fillRect(x,y,T,T); ctx.fillStyle='#d9f3ff'; ctx.fillRect(x,y,T,7);
      ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(x+6,y+26); ctx.lineTo(x+16,y+14); ctx.moveTo(x+20,y+34); ctx.lineTo(x+32,y+20); ctx.stroke();
      ctx.strokeStyle='rgba(80,160,210,.35)'; ctx.lineWidth=1; ctx.strokeRect(x+0.5,y+0.5,T-1,T-1);
    }
    else if(ch==='>'||ch==='<'){
      const d=ch==='>'?1:-1;
      ctx.fillStyle='#2c2c2e'; rr(x,y,T,T,4); ctx.fill();
      ctx.fillStyle='#48484a'; ctx.fillRect(x,y+2,T,12);
      ctx.fillStyle='#ffd60a'; const off=((frame*2*d)%16+16)%16;
      for(let k=-1;k<3;k++){const cx=x+k*16+off; if(cx<x-4||cx>x+T-4) continue; ctx.beginPath(); if(d>0){ctx.moveTo(cx,y+4);ctx.lineTo(cx+6,y+8);ctx.lineTo(cx,y+12);}else{ctx.moveTo(cx+6,y+4);ctx.lineTo(cx,y+8);ctx.lineTo(cx+6,y+12);} ctx.lineWidth=2.5; ctx.strokeStyle='#ffd60a'; ctx.stroke();}
      ctx.fillStyle='#636366'; circ(x+10,y+26,6); ctx.fill(); circ(x+30,y+26,6); ctx.fill();
    }
    else if(ch==='~'||ch==='L'){
      const lava=ch==='L', top=at(c,r-1)!==ch;
      if(lava){ctx.fillStyle='rgba(255,120,40,.25)';ctx.fillRect(x,y-6,T,T+6);}
      ctx.fillStyle=lava?'#ff5a1f':'rgba(52,152,235,.85)';
      ctx.beginPath(); const y0=top?y+12:y; ctx.moveTo(x,y+T);
      for(let k=0;k<=8;k++){const px=x+k*5, py=y0+(top?Math.sin(frame*0.1+(x+px)*0.15)*2.5:0); ctx.lineTo(px,py);}
      ctx.lineTo(x+T,y+T); ctx.closePath(); ctx.fill();
      if(top){ctx.fillStyle=lava?'#ffb02e':'rgba(200,235,255,.8)';ctx.fillRect(x,y0+(Math.sin(frame*0.1+x)*1.5),T,3);}
    }
    else if(ch==='Z'){
      ctx.fillStyle='#3a3a3c'; rr(x+2,y,T-4,T-4,6); ctx.fill(); ctx.fillStyle='#1c1c1e'; ctx.fillRect(x+8,y+T-10,T-16,8);
      ctx.fillStyle='#ff453a'; circ(x+T/2,y+T-8,4); ctx.fill();
    }
    else if(ch==='n'){
      // techo bajo: losa de roca con estalactitas (sólida solo arriba)
      ctx.fillStyle=theme.blk; ctx.fillRect(x,y,T,LOWH); ctx.fillStyle=theme.blk2; ctx.fillRect(x,y+LOWH-4,T,4);
      ctx.fillStyle=theme.blk3; for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x+k*13+2,y+LOWH);ctx.lineTo(x+k*13+7,y+LOWH+5+(k%2)*3);ctx.lineTo(x+k*13+12,y+LOWH);ctx.closePath();ctx.fill();}
    }
    else if(ch==='^'){
      ctx.fillStyle='#8e8e93'; ctx.fillRect(x,y+T-6,T,6);
      ctx.fillStyle='#d1d1d6'; ctx.strokeStyle='#8e8e93'; ctx.lineWidth=1.5;
      for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x+k*13+1,y+T-6);ctx.lineTo(x+k*13+7.5,y+T-26);ctx.lineTo(x+k*13+14,y+T-6);ctx.closePath();ctx.fill();ctx.stroke();}
    } else if(ch==='D'){
      ctx.fillStyle='#8a5a2b'; ctx.fillRect(x+3,y,T-6,T);
      ctx.fillStyle='#a8723c'; for(let k=0;k<3;k++) ctx.fillRect(x+6+k*10,y+2,8,T-4);
      ctx.fillStyle='#5e3c1b'; ctx.fillRect(x+3,y+8,T-6,4); ctx.fillRect(x+3,y+T-12,T-6,4);
      if(at(c,r+1)!=='D'){ctx.fillStyle='#ffcc00';rr(x+12,y+6,16,18,4);ctx.fill();ctx.fillStyle='#5e3c1b';circ(x+20,y+13,3);ctx.fill();ctx.fillRect(x+19,y+13,2,7);}
    } else if(ch==='W'){
      ctx.fillStyle='#c4a484'; ctx.fillRect(x,y,T,T);
      ctx.strokeStyle='#8d6e52'; ctx.lineWidth=2;
      for(let k=0;k<4;k++){ctx.strokeRect(x+(k%2?-10:0)+1,y+k*10+1,T/2,9);ctx.strokeRect(x+(k%2?10:20)+1,y+k*10+1,T/2,9);}
      ctx.strokeStyle='#4a3424'; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(x+12,y+4); ctx.lineTo(x+20,y+16); ctx.lineTo(x+14,y+24); ctx.lineTo(x+24,y+36); ctx.stroke();
    } else if(ch==='A'||ch==='B'||ch==='C'){
      const col=GATECOL[ch];
      if(esTrampilla(ch,c,r)&&(gateOpen[ch]&&typeof trampillaAbiertaIlus==='function'&&trampillaAbiertaIlus(ch,x,y)||drawSpr(gateOpen[ch]?'trapdoor_open':'trapdoor_'+GATENOM[ch],x,y,T,T))){}
      else if(gateOpen[ch]){ctx.globalAlpha=.25;ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.strokeRect(x+4,y+2,T-8,T-4);ctx.setLineDash([]);ctx.globalAlpha=1;}
      else if(!drawSpr('gate_'+GATENOM[ch],x,y,T,T)){ctx.fillStyle='rgba(0,0,0,.15)';ctx.fillRect(x+4,y,T-8,T);ctx.fillStyle=col;for(let k=0;k<4;k++){rr(x+6+k*8,y,5,T,2);ctx.fill();}ctx.fillStyle='#1d1d1f';ctx.fillRect(x+3,y+T/2-3,T-6,6);}
    }
  }
}
function drawLasers(){
  for(const L of lasers){
    const st=laserState(L), b=beamRect(L);
    if(st==='on'){
      ctx.fillStyle='rgba(255,59,48,.28)'; ctx.fillRect(L.x-9,b.y,18,b.h);
      ctx.fillStyle='#ff453a'; ctx.fillRect(L.x-2.5,b.y,5,b.h);
      ctx.fillStyle='#fff'; ctx.fillRect(L.x-0.8,b.y,1.6,b.h);
    } else if(st==='warn'&&frame%8<4){
      ctx.strokeStyle='rgba(255,69,58,.7)'; ctx.setLineDash([6,6]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(L.x,b.y); ctx.lineTo(L.x,b.y+b.h); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}
function drawCrystals(){
  for(const cr of crystals){
    const pulse=0.75+0.25*Math.sin(frame*0.06+cr.x);
    const g=ctx.createRadialGradient(cr.x,cr.y,2,cr.x,cr.y,34); g.addColorStop(0,`rgba(120,220,255,${0.55*pulse})`); g.addColorStop(1,'rgba(120,220,255,0)');
    ctx.fillStyle=g; ctx.fillRect(cr.x-34,cr.y-34,68,68);
    if(drawSpr('crystal',cr.x-16,cr.y-16,32,32)) continue;
    ctx.fillStyle='#64d2ff'; ctx.beginPath(); ctx.moveTo(cr.x,cr.y-14); ctx.lineTo(cr.x+7,cr.y); ctx.lineTo(cr.x,cr.y+12); ctx.lineTo(cr.x-7,cr.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#bf5af2'; ctx.beginPath(); ctx.moveTo(cr.x+9,cr.y-6); ctx.lineTo(cr.x+13,cr.y+2); ctx.lineTo(cr.x+9,cr.y+10); ctx.lineTo(cr.x+5,cr.y+2); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.8)'; ctx.fillRect(cr.x-2,cr.y-8,2,7);
  }
}
function drawPlats(){
  for(const pl of plats){
    if(pl.vert&&typeof drawAscensor==='function'){ drawAscensor(pl); continue; }
    if(drawSpr('minecart',pl.x,pl.y-6,80,48)) continue;
    ctx.fillStyle='#5e3c1b'; rr(pl.x,pl.y,pl.w,pl.h+6,5); ctx.fill();
    ctx.fillStyle='#a8723c'; rr(pl.x+3,pl.y,pl.w-6,6,3); ctx.fill();
    ctx.fillStyle='#8a5a2b'; ctx.fillRect(pl.x+6,pl.y+8,pl.w-12,6);
    ctx.fillStyle='#2c2c2e'; circ(pl.x+16,pl.y+pl.h+7,6); ctx.fill(); circ(pl.x+pl.w-16,pl.y+pl.h+7,6); ctx.fill();
    ctx.fillStyle='#8e8e93'; circ(pl.x+16,pl.y+pl.h+7,2); ctx.fill(); circ(pl.x+pl.w-16,pl.y+pl.h+7,2); ctx.fill();
  }
}
function drawRocks(){
  for(const k of rocks){
    if(k.state==='gone') continue;
    const sx=k.state==='shake'?(Math.random()-.5)*4:0, x=k.x+sx, y=k.y;
    if(k.state!=='wait'){const gy=groundY(k.x+k.w/2); ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(k.x+k.w/2,gy-2,14,4,0,0,Math.PI*2); ctx.fill();}
    if(drawSpr(k.ice?'icicle':'rock',x,y,k.w,k.ice?k.h+6:k.h)) continue;
    if(k.ice){ctx.fillStyle='#d6f0fc';ctx.strokeStyle='#8fd0f0';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+2,y);ctx.lineTo(x+k.w-2,y);ctx.lineTo(x+k.w/2,y+k.h+6);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(x+k.w/2-5,y+3,3,12);}
    else{ctx.fillStyle='#7c7c80';ctx.beginPath();ctx.moveTo(x+4,y+8);ctx.lineTo(x+12,y);ctx.lineTo(x+24,y+2);ctx.lineTo(x+28,y+16);ctx.lineTo(x+20,y+28);ctx.lineTo(x+6,y+26);ctx.lineTo(x,y+16);ctx.closePath();ctx.fill();ctx.fillStyle='#a1a1a6';ctx.beginPath();ctx.moveTo(x+8,y+8);ctx.lineTo(x+13,y+4);ctx.lineTo(x+19,y+6);ctx.lineTo(x+14,y+11);ctx.closePath();ctx.fill();}
  }
}
function drawHoles(){
  for(const hx of holes){const gy=groundY(hx); if(drawSpr('mole_hole',hx-30,gy-30,60,60)) continue; ctx.fillStyle='#2a1d18'; ctx.beginPath(); ctx.ellipse(hx,gy+2,30,8,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#6b5141'; for(let k=-2;k<=2;k++){circ(hx+k*14,gy-1,5);ctx.fill();}}
}
function drawButtons(){
  for(const b of buttons){
    const x=b.c*T,y=b.r*T+T, col=GATECOL[b.ch.toUpperCase()];
    const nom=GATENOM[b.ch.toUpperCase()]; if(nom&&drawSpr(`button_${nom}_${b.down?'down':'up'}`,x,y-T,T,T)) continue;
    if(drawSpr(b.down?'button_down':'button_up',x,y-T,T,T)) continue;
    ctx.fillStyle='#636366'; rr(x+4,y-8,T-8,8,3); ctx.fill();
    ctx.fillStyle=col; rr(x+8,y-(b.down?10:15),T-16,8,4); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.4)'; ctx.fillRect(x+11,y-(b.down?9:14),T-22,2);
  }
}
function drawFlag(){
  if(!flag) return;
  const x=flag.c*T+10, y=flag.r*T+T, ok=level.long||stars.every(s=>s.got);
  if((typeof metaIlus==='function'&&metaIlus(flag.c,y))||drawSpr('flag_'+(Math.floor(frame/15)%2+1),flag.c*T,y-2*T,T,2*T)){ if(!ok){ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText('🔒',x+20,y-58);} return; }
  ctx.fillStyle='#d1d1d6'; rr(x-2,y-78,5,78,2); ctx.fill();
  ctx.fillStyle='#ffd60a'; circ(x+0.5,y-80,5); ctx.fill();
  ctx.fillStyle=ok?'#30d158':'#aeaeb2';
  ctx.beginPath(); ctx.moveTo(x+3,y-74);
  for(let i=0;i<=10;i++) ctx.lineTo(x+3+i*3.2,y-74+Math.sin(frame*0.12+i*0.6)*2.5);
  for(let i=10;i>=0;i--) ctx.lineTo(x+3+i*3.2,y-52+Math.sin(frame*0.12+i*0.6)*2.5);
  ctx.closePath(); ctx.fill();
  if(!ok){ctx.font='14px system-ui';ctx.textAlign='center';ctx.fillText('🔒',x+20,y-58);}
}
function drawStars(){
  for(const s of stars){ if(s.got) continue;
    const b=Math.sin(frame*0.08+s.x)*3;
    if(typeof estrellaIlus==='function'&&estrellaIlus(s.x,s.y+b)) continue;   // acuarela (28-arte-ilus.js)
    if(drawSpr('star',s.x-16,s.y+b-16,32,32)) continue;
    ctx.fillStyle='rgba(255,214,10,.25)'; circ(s.x,s.y+b,18); ctx.fill();
    ctx.fillStyle='#ffd60a'; ctx.strokeStyle='#e0a800'; ctx.lineWidth=2;
    starPath(s.x,s.y+b,13,6); ctx.fill(); ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.7)'; circ(s.x-3,s.y+b-4,2.5); ctx.fill();
  }
}
/* la llave se ve de lejos (pedido del profesor: «es bien difícil de ver»): grande, con halo que late,
   borde claro y una flecha que salta encima mientras nadie la lleva. Solo cambia el dibujo: se coge igual. */
function llaveDraw(it){
  const im=spr('key'); if(!sprReady(im)) return false;
  const suelta=!it.heldBy, b=suelta?Math.sin(frame*0.1)*2.5:0, s=suelta?60:46, cx=it.x+it.w/2, cy=it.y+it.h-s*.36+b;   // el dibujo ocupa el centro de la imagen
  if(suelta){
    const k=.5+.5*Math.sin(frame*0.08), r=34+4*k, g=ctx.createRadialGradient(cx,cy,4,cx,cy,r);
    g.addColorStop(0,'rgba(255,246,190,.95)'); g.addColorStop(.55,`rgba(255,214,64,${.45+.25*k})`); g.addColorStop(1,'rgba(255,214,64,0)');
    ctx.fillStyle=g; circ(cx,cy,r); ctx.fill();
  }
  ctx.save(); ctx.shadowColor='#fffbe8'; ctx.shadowBlur=5; for(let k=0;k<2;k++) ctx.drawImage(im,cx-s/2,cy-s/2,s,s); ctx.restore();
  if(suelta){
    const y=cy-30-Math.abs(Math.sin(frame*0.07))*7;
    ctx.beginPath(); ctx.moveTo(cx-10,y-11); ctx.lineTo(cx+10,y-11); ctx.lineTo(cx,y); ctx.closePath();
    ctx.lineJoin='round'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=5; ctx.stroke(); ctx.fillStyle='#ffd23f'; ctx.fill();
  }
  return true;
}
function drawItem(it){
  if(it.gone) return;
  if(it.type==='box'&&it.col){ cajaColor(it); return; }   // Fábrica de colores (30-solo.js)
  if(it.type==='box'&&drawSpr('box',it.x,it.y,it.w,it.h)) return;
  if(it.type!=='box'&&llaveDraw(it)) return;
  if(it.type==='box'){
    ctx.fillStyle='#c8894a'; rr(it.x,it.y,it.w,it.h,4); ctx.fill();
    ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=3; ctx.strokeRect(it.x+3,it.y+3,it.w-6,it.h-6);
    ctx.beginPath(); ctx.moveTo(it.x+4,it.y+4); ctx.lineTo(it.x+it.w-4,it.y+it.h-4); ctx.moveTo(it.x+it.w-4,it.y+4); ctx.lineTo(it.x+4,it.y+it.h-4); ctx.stroke();
  } else {
    const b=it.heldBy?0:Math.sin(frame*0.1)*1.5, x=it.x, y=it.y+b;
    ctx.fillStyle='#ffcc00'; ctx.strokeStyle='#c79a00'; ctx.lineWidth=2;
    circ(x+8,y+8,7); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff3b0'; circ(x+8,y+8,2.5); ctx.fill();
    ctx.fillStyle='#ffcc00'; ctx.fillRect(x+14,y+6,16,4); ctx.strokeRect(x+14,y+6,16,4);
    ctx.fillRect(x+22,y+10,3,5); ctx.fillRect(x+27,y+10,3,4);
  }
}
function slimeBody(sc,col,d,angry){
  ctx.fillStyle=col;
  ctx.beginPath(); ctx.moveTo(-17*sc,0); ctx.quadraticCurveTo(-18*sc,-30*sc,0,-30*sc); ctx.quadraticCurveTo(18*sc,-30*sc,17*sc,0); ctx.closePath(); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-7*sc,-21*sc,5*sc,3*sc,-.5,0,Math.PI*2); ctx.fill();
}
function drawEnemy(e){
  if(!e.alive&&e.deadT<=0) return;
  if(e.kind&&typeof eneDraw==='function'&&eneDraw(e)) return;   // enemigos nuevos (34-enemigos.js)
  if(typeof slimeIlus==='function'&&slimeIlus(e)) return;   // acuarela (28-arte-ilus.js)
  if(!e.alive){ctx.globalAlpha=e.deadT/24; const ok=drawSpr('slime_flat',e.x+e.w/2-24,e.y+e.h-40,48,40); ctx.globalAlpha=1; if(ok) return;}
  else if(drawSpr('slime_'+(Math.floor((frame+e.x)/15)%2+1),e.x+e.w/2-24,e.y+e.h-40,48,40,undefined,e.dir<0)) return;
  ctx.save(); ctx.translate(e.x+e.w/2,e.y+e.h);
  const sq=e.alive?1+Math.sin(frame*0.2+e.x*0.05)*0.07:e.deadT/24;
  ctx.scale(1/Math.max(sq,.3)*(e.alive?1:sq),sq);
  ctx.globalAlpha=e.alive?1:e.deadT/24;
  slimeBody(1,theme.slime);
  const d=e.dir;
  ctx.fillStyle='#fff'; circ(-6+d*2,-15,5); ctx.fill(); circ(6+d*2,-15,5); ctx.fill();
  ctx.fillStyle='#1d1d1f'; circ(-6+d*4,-15,2.4); ctx.fill(); circ(6+d*4,-15,2.4); ctx.fill();
  ctx.strokeStyle='#1d1d1f'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-11,-23); ctx.lineTo(-2,-20); ctx.moveTo(11,-23); ctx.lineTo(2,-20); ctx.stroke();
  ctx.restore(); ctx.globalAlpha=1;
}
const bossSpriteBase=B=>({slime:'boss_slimeking',topo:'boss_mole',yeti:'boss_yeti',mecha:'boss_mecha',bigbot:'boss_bigbot',murcielago:'boss_bat'}[B.kind])+'_'+(
  B.kind==='murcielago'?(B.state==='dizzy'||B.state==='fall'?'dizzy':(B.state==='dive'||B.state==='warn')?'attack':'idle'):
  B.kind==='bigbot'?(B.state==='dizzy'?'dizzy':(B.state==='shoot'||B.state==='jump')?'attack':'idle'):
  B.kind==='slime'?(B.state==='jump'||B.state==='sube'?'attack':'idle'):
  B.kind==='topo'?(B.inv>0?'dizzy':'attack'):
  B.kind==='yeti'?(B.state==='stunned'?'dizzy':(B.state==='ruge'||B.state==='salto')?'attack':'idle'):
  (B.state==='azul'?'dizzy':B.state==='rojo'?'attack':'idle'));
// con los dibujos de pasos del encargo 17 (si llegaron), los jefes que caminan o vuelan alternan dos dibujos
const bossSprite=B=>{const n=bossSpriteBase(B); return typeof bossPaso==='function'?bossPaso(B,n):n;};
function dizzyStars(cx,cy,rad){for(let k=0;k<3;k++){const a=frame*0.12+k*2.1; ctx.fillStyle='#ffd60a'; starPath(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad*0.35,6,2.5); ctx.fill();}}
function drawBoss(){
  const B=boss; if(!B) return;
  if(!B._pre&&typeof precargaJefe==='function'){ B._pre=1; precargaJefe(B.kind); }   // todos sus dibujos listos antes de usarlos
  if(B.state==='dead'&&B.t>60) return;
  ctx.save();
  if((B.inv>0&&B.inv%6<3)||(B.state==='dead'&&frame%6<3)) ctx.globalAlpha=0.45;
  const bcx=B.x+B.w/2;
  if(typeof movJefe==='function') movJefe(B,bcx,B.y+B.h);   // movimiento vivo (42-movimiento.js)
  if(typeof JEFES_EXTRA!=='undefined'&&JEFES_EXTRA[B.kind]){ JEFES_EXTRA[B.kind].draw(B,bcx); ctx.restore(); ctx.globalAlpha=1;
    if(B.ruidoT>0){ ctx.save(); ctx.globalAlpha=Math.min(1,B.ruidoT/30); ctx.font='800 20px '+LETRA_HUD; ctx.textAlign='center'; ctx.lineWidth=4; ctx.strokeStyle='#fff'; const ty=B.y-20-(90-B.ruidoT)*0.4; ctx.strokeText('🔊 ¡Ruido! +1',bcx,ty); ctx.fillStyle='#c0392b'; ctx.fillText('🔊 ¡Ruido! +1',bcx,ty); ctx.restore(); }
    return; }
  const bs=bossSprite(B), S=Math.max(B.w,B.h)*1.3;
  if(typeof bossIlus==='function'&&bossIlus(B,S,bcx)){ ctx.restore(); if(B.state==='dizzy') dizzyStars(bcx,B.y-6,36); ctx.globalAlpha=1; return; }   // Rey Slime en acuarela
  if(B.kind==='murcielago'&&typeof murcielagoIlus==='function'&&murcielagoIlus(B,bs,bcx)){ ctx.restore(); if(B.state==='dizzy') dizzyStars(bcx,B.y,36); ctx.globalAlpha=1; return; }
  if(sprReady(spr(bs))){
    if(B.kind==='topo'){ if(B.state!=='hidden'||B.rise>0){ const gy=groundY(bcx), oy=(1-B.rise)*B.h; ctx.beginPath(); ctx.rect(B.x-40,0,B.w+80,gy); ctx.clip(); drawSpr(bs,bcx-S/2,B.y+B.h-S+oy,S,S); } }
    else drawSpr(bs,bcx-S/2,B.y+B.h-S,S,S,undefined,B.kind==='yeti'||B.kind==='bigbot'?B.dir<0:B.kind==='mecha'?true:(players[0]&&players[0].x<bcx));
    ctx.restore(); ctx.save();
    if(((B.kind==='slime'||B.kind==='bigbot'||B.kind==='murcielago')&&B.state==='dizzy')||(B.kind==='yeti'&&B.state==='stunned')) dizzyStars(bcx,B.y,36);
    ctx.restore(); ctx.globalAlpha=1; return;
  }
  if(B.kind==='slime'){
    ctx.translate(bcx,B.y+B.h);
    let sx=1,sy=1; if(B.state==='jump'){sx=0.88;sy=1.14;} else if(B.state==='dizzy'&&B.t<12){sx=1.25;sy=0.75;} else {const s=Math.sin(frame*0.12)*0.05; sx=1+s; sy=1-s;}
    ctx.scale(sx,sy);
    slimeBody(2.75,'#9b45d6');
    ctx.fillStyle='#ffd60a'; ctx.beginPath(); ctx.moveTo(-22,-80); ctx.lineTo(-24,-100); ctx.lineTo(-12,-90); ctx.lineTo(0,-106); ctx.lineTo(12,-90); ctx.lineTo(24,-100); ctx.lineTo(22,-80); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#ff375f'; circ(0,-92,3.5); ctx.fill();
    if(B.state==='dizzy'){ctx.strokeStyle='#1d1d1f';ctx.lineWidth=2.5;for(const ex of [-16,16]){ctx.beginPath();ctx.arc(ex,-44,8,0,Math.PI*1.6);ctx.stroke();} ctx.restore(); ctx.save(); dizzyStars(bcx,B.y+4,40);}
    else{const d=Math.sign(players[0]?(players[0].x-bcx):-1)||-1; ctx.fillStyle='#fff'; circ(-16+d*4,-44,11); ctx.fill(); circ(16+d*4,-44,11); ctx.fill(); ctx.fillStyle='#1d1d1f'; circ(-16+d*8,-44,5); ctx.fill(); circ(16+d*8,-44,5); ctx.fill(); ctx.lineWidth=4; ctx.strokeStyle='#1d1d1f'; ctx.beginPath(); ctx.moveTo(-30,-62); ctx.lineTo(-6,-54); ctx.moveTo(30,-62); ctx.lineTo(6,-54); ctx.stroke(); ctx.beginPath(); ctx.arc(0,-24,10,Math.PI,0,true); ctx.stroke();}
  }
  else if(B.kind==='murcielago') drawBat(B);
  else if(B.kind==='topo'){
    if(B.state!=='hidden'||B.rise>0){
      const gy=groundY(bcx), oy=(1-B.rise)*B.h;
      ctx.beginPath(); ctx.rect(B.x-30,0,B.w+60,gy); ctx.clip();
      ctx.translate(bcx,B.y+oy);
      ctx.fillStyle='#8b5a3c'; ctx.beginPath(); ctx.ellipse(0,40,34,40,0,Math.PI,0); ctx.fill(); ctx.fillRect(-34,40,68,30);
      ctx.fillStyle='#c08a64'; ctx.beginPath(); ctx.ellipse(0,34,22,20,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#1d1d1f'; circ(-10,22,3.5); ctx.fill(); circ(10,22,3.5); ctx.fill();
      ctx.fillStyle='#ff6b9a'; circ(0,32,6); ctx.fill();
      ctx.fillStyle='#fff'; ctx.fillRect(-5,40,4,7); ctx.fillRect(1,40,4,7);
      ctx.fillStyle='#ffd60a'; ctx.beginPath(); ctx.arc(0,8,26,Math.PI,0); ctx.fill(); ctx.fillRect(-30,6,60,6);
      ctx.fillStyle='#fff6c2'; circ(0,-6,6); ctx.fill();
      ctx.fillStyle='#e0a800'; for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*36,60,9,6,0,0,Math.PI*2);ctx.fill();}
    }
  }
  else if(B.kind==='yeti'){
    ctx.translate(bcx,B.y+B.h); if(B.dir<0) ctx.scale(-1,1);
    const lean=B.state==='charge'?0.15:0; ctx.rotate(lean);
    ctx.fillStyle='#f2f6fa'; rr(-30,-80,60,70,22); ctx.fill();
    for(let k=0;k<6;k++){circ(-28+k*11,-12,8);ctx.fill();}
    ctx.fillStyle='#e1e8ef'; rr(-10,-30,20,30,6); ctx.fill(); rr(-26,-14,18,14,6); ctx.fill(); rr(8,-14,18,14,6); ctx.fill();
    ctx.fillStyle='#f2f6fa'; rr(20,-62,18,40,9); ctx.fill();
    ctx.fillStyle='#7fb3d5'; ctx.beginPath(); ctx.ellipse(6,-58,18,14,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='#c7c7cc'; ctx.beginPath(); ctx.moveTo(-18,-78); ctx.lineTo(-26,-96); ctx.lineTo(-8,-82); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(18,-80); ctx.lineTo(24,-98); ctx.lineTo(28,-78); ctx.closePath(); ctx.fill();
    if(B.state==='stunned'){ctx.strokeStyle='#1d1d1f';ctx.lineWidth=2;for(const ex of [0,14]){ctx.beginPath();ctx.moveTo(ex-4,-64);ctx.lineTo(ex+4,-56);ctx.moveTo(ex+4,-64);ctx.lineTo(ex-4,-56);ctx.stroke();}}
    else{ctx.fillStyle='#1d1d1f';circ(1,-61,3);ctx.fill();circ(14,-61,3);ctx.fill();ctx.strokeStyle='#1d1d1f';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-5,-68);ctx.lineTo(5,-65);ctx.moveTo(20,-68);ctx.lineTo(10,-65);ctx.stroke();}
    ctx.fillStyle=B.state==='prep'?'#ff453a':'#1d1d1f'; rr(0,-52,14,B.state==='prep'?7:4,2); ctx.fill();
    ctx.restore(); ctx.save(); if(B.state==='stunned') dizzyStars(bcx,B.y-4,34);
  }
  else if(B.kind==='mecha'){
    const x=B.x,y=B.y;
    ctx.fillStyle='#3a3d45'; rr(x+18,y+B.h-26,26,26,6); ctx.fill(); rr(x+B.w-44,y+B.h-26,26,26,6); ctx.fill();
    ctx.fillStyle='#5a5f6b'; rr(x+6,y+28,B.w-12,B.h-50,16); ctx.fill();
    ctx.fillStyle='#6d7380'; rr(x+14,y+36,B.w-28,18,8); ctx.fill();
    ctx.fillStyle='#4a4f5a'; rr(x+24,y,B.w-48,34,12); ctx.fill();
    ctx.fillStyle='#1c1c1e'; rr(x+32,y+9,B.w-64,14,7); ctx.fill();
    ctx.fillStyle='#ff453a'; ctx.globalAlpha=Math.min(ctx.globalAlpha,0.6+0.4*Math.sin(frame*0.2)); rr(x+36,y+12,B.w-72,8,4); ctx.fill(); ctx.globalAlpha=(B.inv>0&&B.inv%6<3)?0.45:1;
    ctx.fillStyle='#4a4f5a'; rr(x-14,y+B.h-46,30,16,6); ctx.fill(); ctx.fillStyle='#1c1c1e'; ctx.fillRect(x-18,y+B.h-42,8,8);
    const cx=x+B.w/2-10, cy=y+B.h-58;
    if(B.state==='azul'){ const g=ctx.createRadialGradient(cx,cy,2,cx,cy,30); g.addColorStop(0,'#ffffff'); g.addColorStop(.35,'#64d2ff'); g.addColorStop(1,'rgba(100,210,255,0)'); ctx.fillStyle=g; circ(cx,cy,30); ctx.fill(); ctx.fillStyle='#5a5f6b'; ctx.fillRect(cx-34,cy-26,12,52); ctx.fillRect(cx+22,cy-26,12,52); }
    else { ctx.fillStyle='#3a3d45'; circ(cx,cy,16); ctx.fill(); ctx.strokeStyle='#7d8494'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(cx-16,cy); ctx.lineTo(cx+16,cy); ctx.stroke(); }
  }
  ctx.restore(); ctx.globalAlpha=1;
}
function drawShotsWarns(){
  for(const w of warns){const gy=groundY(w.x), k=1-w.t/48; ctx.fillStyle=w.kind==='bomb'?`rgba(255,59,48,${0.25+0.35*k})`:`rgba(0,0,0,${0.15+0.3*k})`; ctx.beginPath(); ctx.ellipse(w.x,gy-2,10+16*k,4+3*k,0,0,Math.PI*2); ctx.fill();}
  for(const s of shots){
    if(typeof proIlus==='function'&&proIlus(s)) continue;   // proyectil en acuarela (encargo 17)
    if(s.kind==='orb'){drawShotOrb(s);}
    else if(s.kind==='jalea'){ctx.fillStyle='#9b45d6';circ(s.x,s.y,s.r);ctx.fill();ctx.strokeStyle='#3B2618';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='rgba(255,255,255,.6)';circ(s.x-4,s.y-4,3);ctx.fill();}
    else if(s.kind==='hielo'){ctx.fillStyle='#d6f0fc';ctx.strokeStyle='#3b7ea6';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(s.x-8,s.y-16);ctx.lineTo(s.x+8,s.y-16);ctx.lineTo(s.x,s.y+s.r+4);ctx.closePath();ctx.fill();ctx.stroke();}
    else if(s.kind==='bloque'){ctx.fillStyle=['#5ce1e6','#ff5fa2','#ffd60a'][Math.floor(s.x)%3];ctx.strokeStyle='#3B2618';ctx.lineWidth=2.5;ctx.fillRect(s.x-12,s.y-12,24,24);ctx.strokeRect(s.x-12,s.y-12,24,24);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(s.x-8,s.y-8,8,8);}
    else if(s.kind==='arena'){ctx.fillStyle='#d9a55a';circ(s.x,s.y,s.r);ctx.fill();ctx.fillStyle='#f0cf8c';circ(s.x-3,s.y-3,s.r*0.5);ctx.fill();ctx.fillStyle='rgba(217,165,90,.35)';circ(s.x-s.vx*2,s.y-s.vy*2,s.r*0.7);ctx.fill();}
    else if(s.kind==='snow'){ctx.fillStyle='#fff';circ(s.x,s.y,s.r);ctx.fill();ctx.fillStyle='#d6f0fc';circ(s.x+3,s.y+3,s.r*0.5);ctx.fill();}
    else if(s.kind==='bomb'){ctx.fillStyle='#1c1c1e';circ(s.x,s.y,s.r);ctx.fill();ctx.fillStyle='#636366';circ(s.x-4,s.y-4,3);ctx.fill();ctx.fillStyle=frame%6<3?'#ffd60a':'#ff453a';circ(s.x+6,s.y-s.r-2,3);ctx.fill();}
    else if(s.kind==='clod'){ctx.fillStyle='#6b4a2f';circ(s.x,s.y,s.r);ctx.fill();ctx.fillStyle='#8d6748';circ(s.x-3,s.y-3,s.r*0.45);ctx.fill();ctx.fillStyle='rgba(107,74,47,.4)';circ(s.x-Math.sign(s.vx)*12,s.y,s.r*0.6);ctx.fill();}
    else {ctx.fillStyle='#7c7c80';circ(s.x,s.y,s.r);ctx.fill();ctx.fillStyle='#a1a1a6';circ(s.x-3,s.y-3,s.r*0.4);ctx.fill();}
  }
}
function drawRobot(p,label){
  if(p.inv>0&&Math.floor(p.inv/5)%2===0&&playing) ctx.globalAlpha=.45;
  // con SVG: la pose del robot (el jugador 2 en naranja); sin SVG: el dibujo hecho con código
  const RS=52, pose=robotPose(p), ilus=typeof robotIlus==='function'&&robotIlus(p,pose), usada=ilus?(ilus==='planear'?'glide':'ilus'):robotSprite(p);   // robot en acuarela (28-arte-ilus.js)
  if(usada&&!ilus){
    ctx.fillStyle='rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(p.x+p.w/2,p.y+p.h,13,3,0,0,Math.PI*2); ctx.fill();
    const hh=(pose==='crouch'&&usada!=='crouch')?RS*0.6:RS;   // sin pose agachada: se aplasta la que haya
    drawSpr('robot_'+usada,p.x+p.w/2-RS/2,p.y+p.h-hh,RS,hh,tintDe(p),p.facing<0);
    if(typeof accesoriosPuestos==='function') for(const n of accesoriosPuestos()) drawSpr(n,p.x+p.w/2-RS/2,p.y+p.h-hh,RS,hh,undefined,p.facing<0);   // «🎨 Mi robot»
  }
  const conSvg=!!usada;
  if(!conSvg) drawRobotCode(p);
  ctx.globalAlpha=1;
  if(p.glide>0&&!p.onGround&&usada!=='glide'){ // paracaídas (la pose SVG «glide» ya lo trae)
    const cx=p.x+p.w/2, cy=p.y-22; ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(cx,cy,22,Math.PI,0); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(cx,cy,22,Math.PI,Math.PI*1.33); ctx.lineTo(cx,cy); ctx.fill();
    ctx.strokeStyle='#3a3a3c'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(cx-21,cy); ctx.lineTo(cx-6,p.y+8); ctx.moveTo(cx+21,cy); ctx.lineTo(cx+6,p.y+8); ctx.stroke();
  }
  if(p.shield&&!drawSpr('fx_shield_bubble',p.x+p.w/2-32,p.y+p.h/2-32,64,64)){ // burbuja del escudo
    const cx=p.x+p.w/2, cy=p.y+p.h/2, r=Math.max(p.w,p.h)/2+9+Math.sin(frame*0.3);
    ctx.fillStyle='rgba(100,210,255,.22)'; ctx.strokeStyle='rgba(100,210,255,.9)'; ctx.lineWidth=2.5; circ(cx,cy,r); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='rgba(255,255,255,.7)'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(cx,cy,r-5,Math.PI*1.1,Math.PI*1.45); ctx.stroke();
  }
  if(label){
    ctx.font='bold 11px system-ui'; ctx.textAlign='center';
    const tx=p.x+p.w/2, ty=p.y-(p.held?p.held.h+16:18);
    ctx.fillStyle=p.color; rr(tx-13,ty-11,26,15,7); ctx.fill();
    ctx.fillStyle='#fff'; ctx.fillText(label,tx,ty);
  }
}
function drawRobotCode(p){
  ctx.save(); ctx.translate(p.x+p.w/2,p.y+p.h); if(p.facing<0) ctx.scale(-1,1);
  if(p.crouch) ctx.scale(1.15,0.58);   // pose agachada
  const walking=p.moving&&p.onGround, sw=walking?Math.sin(p.walkT*0.45):0, bob=walking?Math.abs(sw)*-1.5:0;
  ctx.fillStyle='rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(0,0,13,3,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#3a3a3c'; rr(-10+sw*3,-9,8,9,3); ctx.fill(); rr(2-sw*3,-9,8,9,3); ctx.fill();
  ctx.fillStyle=p.color; rr(-12,-24+bob,24,17,7); ctx.fill();
  ctx.fillStyle='rgba(255,255,255,.25)'; rr(-9,-22+bob,8,6,3); ctx.fill();
  ctx.fillStyle=frame%40<20?'#30d158':'#a6f4b8'; circ(3,-15+bob,2.6); ctx.fill();
  ctx.fillStyle=p.color;
  if(p.hitT>0){const ext=Math.sin((14-p.hitT)/14*Math.PI)*16; rr(6,-20+bob,8+ext,6,3); ctx.fill(); ctx.fillStyle='#ffd60a'; circ(16+ext,-17+bob,5); ctx.fill();}
  else {ctx.fillStyle=shade(p.color);rr(-3,-20+bob+(p.held?-10:0),6,p.held?14:10,3);ctx.fill();}
  ctx.fillStyle=p.color; rr(-13,-38+bob,26,16,8); ctx.fill();
  ctx.fillStyle='#1c1c1e'; rr(-7,-35+bob,19,10,5); ctx.fill();
  const blink=(frame+p.i*50)%200<6;
  ctx.fillStyle='#64d2ff';
  if(blink){ctx.fillRect(-3,-30.5+bob,5,1.6);ctx.fillRect(5,-30.5+bob,5,1.6);}
  else{circ(-0.5,-30+bob,2.4);ctx.fill();circ(7.5,-30+bob,2.4);ctx.fill();}
  ctx.strokeStyle='#3a3a3c'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(-2,-38+bob); ctx.lineTo(-4,-45+bob); ctx.stroke();
  ctx.fillStyle='#ff453a'; circ(-4,-46+bob,3); ctx.fill();
  if(theme.kind==='cueva'){ctx.fillStyle='#ffd60a';rr(-10,-41+bob,20,5,2);ctx.fill();ctx.fillStyle='#fff6c2';circ(8,-39+bob,2.5);ctx.fill();}
  if(theme.kind==='hielo'){ctx.fillStyle='#ff453a';rr(-13,-41+bob,26,5,2);ctx.fill();ctx.fillStyle='#fff';circ(-12,-44+bob,3.5);ctx.fill();}
  ctx.restore();
}
function shade(hex){const n=parseInt(hex.slice(1),16);const f=v=>Math.max(0,Math.round(v*0.78));return `rgb(${f(n>>16)},${f((n>>8)&255)},${f(n&255)})`;}
function drawBubble(p){
  if(p.bubbleT<=0||!p.bubble) return;
  ctx.font='bold 14px system-ui'; ctx.textAlign='center';
  const ww=GW*T;
  const tw=ctx.measureText(p.bubble).width+20, cx=Math.min(ww-tw/2-4,Math.max(tw/2+4,p.x+p.w/2)), by=p.y-(p.held?p.held.h+30:34)-(players.some(o=>o!==p&&o.i<p.i&&o.bubbleT>0&&Math.abs(o.x-p.x)<110)?30:0);
  ctx.globalAlpha=Math.min(1,p.bubbleT/10);
  ctx.fillStyle='#fff'; ctx.strokeStyle='rgba(0,0,0,.15)'; ctx.lineWidth=1.5;
  rr(cx-tw/2,by-26,tw,26,13); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x+p.w/2-5,by-1); ctx.lineTo(p.x+p.w/2,by+7); ctx.lineTo(p.x+p.w/2+5,by-1); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#1d1d1f'; ctx.fillText(p.bubble,cx,by-8);
  ctx.globalAlpha=1;
}
// Murciélago Gigante (dibujado con código; si llega el SVG boss_bat_* se usa ese)
function drawBat(B){
  const cx=B.x+B.w/2, cy=B.y+B.h/2, mareado=B.state==='dizzy'||B.state==='fall';
  const ala=mareado?0.15:Math.sin(frame*(B.state==='dive'?0.6:0.3));
  ctx.save(); ctx.translate(cx,cy); if(mareado) ctx.rotate(Math.PI);
  ctx.fillStyle='#3a2350';
  for(const s of [-1,1]){ ctx.beginPath(); ctx.moveTo(s*12,-4); ctx.quadraticCurveTo(s*40,-26-ala*16,s*62,-6-ala*20);
    ctx.lineTo(s*50,4-ala*8); ctx.lineTo(s*40,-2-ala*6); ctx.lineTo(s*28,8-ala*4); ctx.lineTo(s*14,8); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle='#55337a'; ctx.beginPath(); ctx.ellipse(0,2,17,20,0,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-12,-14); ctx.lineTo(-9,-30); ctx.lineTo(-3,-16); ctx.moveTo(12,-14); ctx.lineTo(9,-30); ctx.lineTo(3,-16); ctx.fill();
  ctx.fillStyle='#fff'; ctx.beginPath(); ctx.moveTo(-5,10); ctx.lineTo(-3,16); ctx.lineTo(-1,10); ctx.moveTo(1,10); ctx.lineTo(3,16); ctx.lineTo(5,10); ctx.fill();
  ctx.restore();
}
function drawBatEyes(){
  const B=boss; if(!B||B.kind!=='murcielago'||(B.state==='dead'&&B.t>60)) return;
  const cx=B.x+B.w/2-camX, cy=B.y+B.h/2-camY, rojo=B.state==='warn'||B.state==='dive', mareado=B.state==='dizzy'||B.state==='fall';
  const dy=mareado?4:-4;
  ctx.save(); ctx.shadowColor=rojo?'#ff453a':'#ffd60a'; ctx.shadowBlur=12; ctx.fillStyle=rojo?(frame%8<4?'#ff453a':'#ff9f0a'):'#ffd60a';
  if(mareado){ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText('x  x',cx,cy+dy+4);} else {circ(cx-7,cy+dy,4);ctx.fill();circ(cx+7,cy+dy,4);ctx.fill();}
  ctx.restore();
}
const darkC=document.createElement('canvas'); darkC.width=W*DPR; darkC.height=H*DPR; const dctx=darkC.getContext('2d');
function drawDark(){
  dctx.setTransform(DPR,0,0,DPR,0,0); dctx.globalCompositeOperation='source-over'; dctx.clearRect(0,0,W,H);
  dctx.fillStyle='rgba(6,4,12,0.93)'; dctx.fillRect(0,0,W,H); dctx.globalCompositeOperation='destination-out';
  const hole=(x,y,r)=>{const g=dctx.createRadialGradient(x,y,r*0.25,x,y,r); g.addColorStop(0,'rgba(0,0,0,1)'); g.addColorStop(1,'rgba(0,0,0,0)'); dctx.fillStyle=g; dctx.beginPath(); dctx.arc(x,y,r,0,Math.PI*2); dctx.fill();};
  // con linterna (level.lamp): radio 30 apagada y 150 encendida; sin linterna, 125 como siempre
  for(const p of players) hole(p.x+p.w/2-camX,p.y+p.h/2-camY,level&&level.lamp?(p.lamp?150:30):125+Math.sin(frame*0.15)*4);
  for(const cr of crystals) hole(cr.x-camX,cr.y-camY,80);
  for(const s of stars) if(!s.got) hole(s.x-camX,s.y-camY,34);
  if(flag) hole(flag.c*T+20-camX,flag.r*T-camY,60);
  ctx.drawImage(darkC,0,0,W,H);
}
// cajita de papel crema con borde de tinta (HUD «libro de aventuras»)
const LETRA_HUD="'Baloo 2',system-ui,sans-serif";
function cajaPapel(x,y,w,h,r,alfa){
  ctx.save(); ctx.globalAlpha*=alfa==null?1:alfa;
  ctx.fillStyle='rgba(59,38,24,.9)'; rr(x,y+3,w,h,r); ctx.fill();
  ctx.fillStyle='#fbf3dd'; rr(x,y,w,h,r); ctx.fill();
  ctx.strokeStyle='#3B2618'; ctx.lineWidth=2.5; rr(x,y,w,h,r); ctx.stroke(); ctx.restore();
}
// rejas con tiempo (cuenta atrás) y rejas de «dos botones a la vez» (mecánicas cooperativas, 10-motor.js)
function drawCoop(){
  if(!level) return;
  for(const L of Object.keys(gates)){
    const g=gates[L].reduce((a,b)=>b.r<a.r?b:a), x=g.c*T+T/2, y=g.r*T-14, col=GATECOL[L]||'#888';
    const t=level.tiempo&&level.tiempo[L], ambos=(level.ambos||'').includes(L);
    if(!t&&!ambos) continue;
    ctx.save(); ctx.font='800 13px '+LETRA_HUD; ctx.textAlign='center';
    if(t){ const k=(COOP.gateT[L]||0)/t;
      ctx.fillStyle='#fbf3dd'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=2; circ(x,y,12); ctx.fill(); ctx.stroke();
      if(k>0){ ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(x,y); ctx.arc(x,y,10,-Math.PI/2,-Math.PI/2+k*Math.PI*2); ctx.closePath(); ctx.fill(); }
      else { ctx.fillStyle='#3B2618'; ctx.fillText('⏱',x,y+5); } }
    else { const n=buttons.filter(b=>b.ch===L.toLowerCase()), on=n.filter(b=>b.down).length;
      cajaPapel(x-22,y-11,44,22,10); ctx.fillStyle=col; ctx.fillText(on+' / '+n.length,x,y+5); }
    ctx.restore();
  }
}
function drawHUD(){
  if(typeof hudIslas==='function') hudIslas();
  if(typeof pwHUD==='function') pwHUD();
  if(level&&level.bateria&&players[0]&&players[0].bat!=null){   // 🔋 batería de la linterna
    const p=players[0], x0=W-200, y0=level.bloques?48:10, f=p.bat/level.bateria;
    cajaPapel(x0,y0,190,34,12); ctx.fillStyle='#3B2618'; ctx.font='800 15px '+LETRA_HUD; ctx.textAlign='left'; ctx.fillText('🔋',x0+10,y0+23);
    ctx.fillStyle='rgba(59,38,24,.18)'; rr(x0+40,y0+11,136,13,6); ctx.fill();
    ctx.fillStyle=f>0.3?'#2D7D7B':'#ff453a'; rr(x0+40,y0+11,136*f,13,6); ctx.fill();
  }
  if(level&&level.bloques){   // «poner bloque»: cuántos quedan
    cajaPapel(W-118,10,108,32,14);
    ctx.fillStyle='#3B2618'; ctx.font='800 16px '+LETRA_HUD; ctx.textAlign='left'; ctx.fillText('🧱 '+(level.bloques-COOP.puestos)+' / '+level.bloques,W-106,32);
  }
  if(stars.length){
    const got=stars.filter(s=>s.got).length;
    cajaPapel(10,10,96,32,14);
    ctx.fillStyle='#ffd60a'; ctx.strokeStyle='#3B2618'; ctx.lineWidth=1.8; starPath(29,26,9,4); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#3B2618'; ctx.font='800 17px '+LETRA_HUD; ctx.textAlign='left'; ctx.fillText(`${got} / ${stars.length}`,45,32);
  }
  if(typeof vidasHUD==='function') vidasHUD();
  if(boss){
    const ab=jefeAbajo(), bw=ab?280:300, cx=ab?423:W/2, bx=cx-bw/2, dy=ab?396:0;   // dy: la barra va abajo si el jefe pelea en lo alto
    cajaPapel(bx-10,8+dy,bw+20,44,14);
    ctx.fillStyle='#3B2618'; ctx.font='800 15px '+LETRA_HUD; ctx.textAlign='center'; ctx.fillText('👑 '+boss.name,cx,27+dy);
    ctx.fillStyle='rgba(59,38,24,.18)'; rr(bx,34+dy,bw,10,5); ctx.fill();
    ctx.fillStyle=boss.hp/boss.max>0.5?'#30d158':boss.hp/boss.max>0.25?'#ffd60a':'#ff453a'; rr(bx,33+dy,bw*Math.max(0,boss.hp)/boss.max,9,5); ctx.fill();
    if(playing&&introT>0){ctx.globalAlpha=Math.min(1,introT/30); ctx.fillStyle='rgba(20,20,28,.7)'; ctx.font='800 28px '+LETRA_HUD; const bw=Math.max(400,ctx.measureText('¡'+boss.name+'!').width+48); rr(W/2-bw/2,H/2-90,bw,70,20); ctx.fill(); ctx.fillStyle='#fff'; ctx.fillText('¡'+boss.name+'!',W/2,H/2-46); ctx.globalAlpha=1;}
  }
  if(!playing&&!won&&!(level&&level.editor)){
    cajaPapel(W/2-215,H/2-32,430,62,18,.94);
    ctx.fillStyle='#3B2618'; ctx.font='800 21px '+LETRA_HUD; ctx.textAlign='center';
    ctx.fillText('▶ Pulsa «Jugar» para probar tu programa',W/2,H/2+8);
  }
}
// roca gigante que persigue al robot (misión c5)
function drawChaser(){
  if(!chaser) return;
  const R=chaser.R, cx=chaser.x-R, cy=10*T-R, a=chaser.x/R;
  if(cx+R<camX){ // fuera de la pantalla: aviso en el borde izquierdo
    const d=Math.max(0,Math.round((Math.min(...players.map(p=>p.x))-chaser.x)/T)); ctx.fillStyle='rgba(255,69,58,.9)'; ctx.beginPath(); ctx.moveTo(camX+6,cy); ctx.lineTo(camX+26,cy-16); ctx.lineTo(camX+26,cy+16); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 12px system-ui'; ctx.textAlign='left'; ctx.fillText('🪨 '+d,camX+30,cy+4); return;
  }
  ctx.fillStyle='rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(cx,10*T,R,7,0,0,Math.PI*2); ctx.fill();
  const bim=spr('boulder'); if(sprReady(bim)){ctx.save(); ctx.translate(cx,cy); ctx.rotate(a); ctx.drawImage(bim,-R,-R,2*R,2*R); ctx.restore(); return;}
  ctx.fillStyle='#7c6a5c'; circ(cx,cy,R); ctx.fill(); ctx.fillStyle='#9a8572'; circ(cx-R*0.25,cy-R*0.3,R*0.55); ctx.fill();
  ctx.strokeStyle='#4f4238'; ctx.lineWidth=4; ctx.lineCap='round';
  for(let k=0;k<3;k++){const b=a+k*2.1; ctx.beginPath(); ctx.moveTo(cx+Math.cos(b)*R*0.2,cy+Math.sin(b)*R*0.2); ctx.lineTo(cx+Math.cos(b+0.4)*R*0.8,cy+Math.sin(b+0.4)*R*0.8); ctx.stroke();}
  ctx.lineCap='butt';
}
function drawWorld(){
  drawBackground();
  drawBgAnim();
  ctx.save();
  if(shakeAmt>0.3){ctx.translate((Math.random()-.5)*shakeAmt,(Math.random()-.5)*shakeAmt); shakeAmt*=0.88;} else shakeAmt=0;
  ctx.translate(-Math.round(camX),-Math.round(camY));
  drawTiles(); drawDecos(); drawLasers(); drawHoles(); drawCrystals(); drawPlats(); drawButtons(); drawCoop(); drawFlag(); if(typeof puertasSenal==='function') puertasSenal(); estDraw(); drawStars(); if(typeof pwDraw==='function') pwDraw();
  for(const it of items) if(!it.heldBy) drawItem(it);
  for(const e of enemies) drawEnemy(e);
  for(const n of npcs) drawNpc(n);
  drawRocks(); drawChaser(); jefeDrawAtras(); drawBoss(); jefeDraw();
  for(const p of players){drawRobot(p,players.length>1?'J'+(p.i+1):null); if(p.held) drawItem(p.held);}
  drawShotsWarns(); if(typeof pwDrawFrente==='function') pwDrawFrente();
  for(const q of parts){ctx.globalAlpha=Math.min(1,q.life/20);ctx.fillStyle=q.color;if(q.conf){ctx.fillRect(q.x,q.y,q.size,q.size*1.6);}else if(q.star){starPath(q.x,q.y,q.size+3,q.size/1.5);ctx.fill();}else if(q.heart){ctx.font=(q.size*3)+'px system-ui';ctx.textAlign='center';ctx.fillText('💜',q.x,q.y);}else{circ(q.x,q.y,q.size);ctx.fill();}}
  ctx.globalAlpha=1;
  drawFxs();
  for(const p of players) drawBubble(p);
  ctx.restore();
  if(level&&level.dark){ drawDark(); drawBatEyes(); }
  jefeDrawPantalla(); drawHUD(); jefeHUD(); drawNpcHUD(); avHUD(); edOverlay(); estOverlay();
}

