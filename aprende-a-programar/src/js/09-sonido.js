"use strict";
/* =========================================================
   SONIDO: efectos y música hechos con síntesis (Web Audio).
   No usa archivos: funciona sin internet y no pesa nada.
   - sfx(nombre): efectos (lista en SFX).
   - Música: un bucle corto por mundo mientras se juega (MUSICA).
   - Botón 🔊: 🎵 música y efectos → 🔊 solo efectos → 🔇 nada.
   ========================================================= */
let actx=null, master=null, noiseBuf=null;
function audio(){
  if(actx) return actx;
  actx=new (window.AudioContext||window.webkitAudioContext)();
  master=actx.createGain(); master.gain.value=1.7;
  const comp=actx.createDynamicsCompressor(); master.connect(comp); comp.connect(actx.destination);
  noiseBuf=actx.createBuffer(1,actx.sampleRate,actx.sampleRate);
  const d=noiseBuf.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  return actx;
}
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{try{if(actx&&actx.state==='suspended') actx.resume();}catch(e){}},{passive:true}));
// una nota: forma de onda, frecuencia (con barrido), duración, volumen, retraso
function osc(type,f0,f1,dur,vol,delay,out){
  const a=audio(), t0=a.currentTime+(delay||0), o=a.createOscillator(), g=a.createGain();
  o.type=type; o.frequency.setValueAtTime(f0,t0);
  if(f1&&f1!==f0) o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol,t0+Math.min(0.012,dur/4));
  g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  o.connect(g); g.connect(out||master); o.start(t0); o.stop(t0+dur+0.02);
}
// ruido filtrado (golpes, viento, explosiones)
function ruido(dur,vol,tipo,f0,f1,delay){
  const a=audio(), t0=a.currentTime+(delay||0), s=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain();
  s.buffer=noiseBuf; f.type=tipo||'lowpass'; f.frequency.setValueAtTime(f0||1000,t0);
  if(f1) f.frequency.exponentialRampToValueAtTime(f1,t0+dur);
  g.gain.setValueAtTime(vol,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0+dur+0.02);
}
const arp=(type,fs,paso,dur,vol)=>fs.forEach((f,i)=>osc(type,f,f,dur,vol,i*paso));
const SFX={
  jump:   ()=>{osc('square',300,700,0.13,0.05); osc('triangle',600,1200,0.1,0.03);},
  djump:  ()=>{osc('triangle',500,1150,0.13,0.07); ruido(0.08,0.05,'highpass',5000,9000);},
  land:   ()=>ruido(0.08,0.3,'lowpass',600,150),
  star:   ()=>{arp('triangle',[880,1175,1760],0.05,0.14,0.08); osc('sine',2640,2640,0.25,0.025,0.1);},
  pick:   ()=>osc('triangle',600,950,0.09,0.08),
  drop:   ()=>osc('triangle',500,280,0.1,0.07),
  hit:    ()=>{ruido(0.08,0.14,'bandpass',1400,500); osc('square',230,110,0.08,0.05);},
  pop:    ()=>{osc('square',720,140,0.12,0.05); ruido(0.06,0.05,'highpass',2000);},
  hurt:   ()=>{osc('sawtooth',420,90,0.32,0.07); osc('square',300,70,0.3,0.03,0.03);},
  door:   ()=>{osc('triangle',300,300,0.1,0.08); osc('triangle',450,450,0.16,0.08,0.09);},
  boom:   ()=>{ruido(0.6,0.2,'lowpass',1200,80); osc('sine',130,35,0.5,0.12);},
  coin:   ()=>{osc('square',988,988,0.07,0.05); osc('square',1319,1319,0.2,0.05,0.07);},
  power:  ()=>arp('square',[392,523,659,784,1047],0.055,0.1,0.045),
  shield: ()=>{osc('sine',300,900,0.28,0.08); osc('sine',306,920,0.28,0.05); ruido(0.2,0.03,'bandpass',3000,6000);},
  dash:   ()=>{ruido(0.2,0.12,'highpass',600,3500); osc('sawtooth',200,500,0.12,0.03);},
  glide:  ()=>ruido(0.4,0.18,'bandpass',900,350),
  laser:  ()=>osc('sawtooth',1500,300,0.16,0.06),
  slime:  ()=>{osc('sine',320,70,0.16,0.12); ruido(0.08,0.05,'lowpass',600,200);},
  boss_hit: ()=>{osc('square',170,80,0.16,0.07); ruido(0.12,0.12,'bandpass',900,300); osc('triangle',900,500,0.1,0.04,0.04);},
  boss_down:()=>{SFX.boom(); arp('triangle',[523,659,784,1047,1319],0.09,0.2,0.07);},
  snap:   ()=>osc('triangle',1000,1000,0.04,0.07),
  click:  ()=>osc('sine',820,820,0.04,0.1),
  win:    ()=>{arp('triangle',[523,659,784,1047],0.12,0.2,0.09); arp('square',[262,330,392,523],0.12,0.2,0.025); osc('sine',1568,1568,0.5,0.04,0.48);},
  lose:   ()=>arp('triangle',[392,349,311,262],0.2,0.3,0.09),
  start:  ()=>arp('square',[262,330,392,523],0.08,0.12,0.05),
};
function sfx(n){
  if(!store.sound||!SFX[n]) return;
  try{ if(audio().state==='suspended') actx.resume(); SFX[n](); }catch(e){}
}
// compatibilidad: algunos juegos llaman tone() directo
function tone(f,d,type,vol,slide){ if(!store.sound) return; try{osc(type||'square',f,slide||f,d,(vol||0.04)*1.2);}catch(e){} }

/* --- música: secuenciador de 16 pasos por compás ---
   Notas en semitonos desde la raíz (null = silencio). A A B A. */
const MUSICA={
  pradera: {bpm:112,raiz:60,lead:'triangle',bajo:'square',
    A:[0,null,4,null,7,null,4,null,9,null,7,null,4,null,2,null], B:[5,null,9,null,12,null,9,null,7,null,4,null,2,null,null,null],
    bA:[0,0,7,7,5,5,7,7], bB:[5,5,0,0,7,7,7,7]},
  cueva:   {bpm:92,raiz:57,lead:'sine',bajo:'triangle',eco:true,
    A:[0,null,null,3,null,7,null,null,10,null,7,null,5,null,3,null], B:[2,null,null,5,null,8,null,null,7,null,null,null,3,null,2,null],
    bA:[0,0,0,0,-2,-2,-4,-4], bB:[-7,-7,-5,-5,-4,-4,-2,-2]},
  hielo:   {bpm:100,raiz:64,lead:'sine',bajo:'triangle',eco:true,
    A:[0,7,12,null,14,null,12,7,6,null,7,null,4,null,null,null], B:[2,9,14,null,16,null,14,9,7,null,6,null,7,null,null,null],
    bA:[0,0,0,0,6,6,4,4], bB:[2,2,2,2,7,7,7,7]},
  fabrica: {bpm:128,raiz:52,lead:'square',bajo:'sawtooth',
    A:[0,null,3,0,null,7,null,6,null,7,null,10,7,null,5,null], B:[8,null,7,null,5,null,3,null,5,null,3,null,2,null,-1,null],
    bA:[0,0,0,0,0,0,3,5], bB:[-4,-4,-4,-4,-2,-2,-1,-1]},
  workshop:{bpm:120,raiz:62,lead:'square',bajo:'triangle',
    A:[0,null,0,3,null,5,null,7,null,10,null,7,5,null,3,null], B:[12,null,10,null,7,null,5,7,null,null,3,null,5,null,null,null],
    bA:[0,0,0,0,5,5,3,3], bB:[-2,-2,-2,-2,0,0,0,0]},
};
const MUS_JUEGO={robo:'pradera',robo2:'fabrica',mina:'cueva',huerto:'pradera',brawl:'fabrica',futbol:'workshop',ciudad:'hielo',cocina:'pradera'};
const MUS={pista:null,paso:0,t:0,timer:null,gain:null};
const hz=n=>440*Math.pow(2,(n-69)/12);
function musicaOn(){return store.sound&&store.music!==false;}
function pistaActual(){
  if(!level) return null;
  if(GAME==='robo'||GAME==='robo2'){ if(level.world==='npc') return 'workshop'; const k=theme&&theme.kind; if(MUSICA[k]) return k; }
  return MUS_JUEGO[GAME]||'pradera';
}
function musicaPaso(){
  const P=MUSICA[MUS.pista]; if(!P) return;
  const a=audio(), vel=(typeof dif==='function'&&typeof AV!=='undefined'&&AV.on)?1+(dif().vel-1)*0.2:1;
  const sem=60/(P.bpm*vel)/4;
  while(MUS.t<a.currentTime+0.25){
    const compas=Math.floor(MUS.paso/16)%4, i=MUS.paso%16, B=compas===2;
    const mel=(B?P.B:P.A)[i], baj=(B?P.bB:P.bA)[i>>1], d=MUS.t-a.currentTime;
    if(mel!=null){ osc(P.lead,hz(P.raiz+mel),hz(P.raiz+mel),sem*1.8,0.05,d,MUS.gain); if(P.eco) osc(P.lead,hz(P.raiz+mel+12),hz(P.raiz+mel+12),sem*1.5,0.015,d+sem*3,MUS.gain); }
    if(i%2===0&&baj!=null) osc(P.bajo,hz(P.raiz-12+baj),hz(P.raiz-12+baj),sem*1.6,P.bajo==='sawtooth'?0.035:0.06,d,MUS.gain);
    if(i%4===0) ruido(0.05,0.04,'lowpass',260,90,d);          // bombo suave
    if(i%4===2) ruido(0.03,0.015,'highpass',7000,null,d);     // platillo
    MUS.t+=sem; MUS.paso++;
  }
}
function musicaParar(){
  if(MUS.timer){clearInterval(MUS.timer); MUS.timer=null;}
  if(MUS.gain){try{const g=MUS.gain; g.gain.setTargetAtTime(0.0001,actx.currentTime,0.08); setTimeout(()=>g.disconnect(),400);}catch(e){} MUS.gain=null;}
  MUS.pista=null;
}
function musicaIniciar(p){
  musicaParar();
  try{
    const a=audio(); if(a.state==='suspended') a.resume();
    MUS.gain=a.createGain(); MUS.gain.gain.value=0.35; MUS.gain.connect(master);
    MUS.pista=p; MUS.paso=0; MUS.t=a.currentTime+0.08; MUS.timer=setInterval(musicaPaso,90); musicaPaso();
  }catch(e){ MUS.pista=null; }
}
// vigila el juego: suena mientras se juega y se calla al ganar, detener o salir
setInterval(()=>{
  const quiere=(typeof playing!=='undefined'&&playing&&!won&&musicaOn()&&!document.hidden&&$('level')&&$('level').classList.contains('active'))?pistaActual():null;
  if(quiere!==MUS.pista){ if(quiere) musicaIniciar(quiere); else musicaParar(); }
},300);

function updateSoundBtn(){
  const b=$('btnSound');
  b.innerHTML=!store.sound?'🔇':musicaOn()?(typeof icoHTML==='function'?icoHTML:(n,e)=>e)('musica','🎵'):'🔊';
  b.title=!store.sound?'Sin sonido':musicaOn()?'Música y efectos (toca para quitar la música)':'Solo efectos (toca para silenciar)';
}
$('btnSound').onclick=()=>{
  if(!store.sound){store.sound=true; store.music=true;}
  else if(musicaOn()) store.music=false;
  else store.sound=false;
  save(); updateSoundBtn(); if(store.sound) sfx('click');
};
