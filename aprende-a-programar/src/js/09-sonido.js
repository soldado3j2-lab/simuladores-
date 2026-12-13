"use strict";
/* =========================================================
   SONIDO
   ========================================================= */
let actx=null;
function tone(f,d,type,vol,slide){
  if(!store.sound) return;
  try{
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(),g=actx.createGain(),t0=actx.currentTime;
    o.type=type||'square'; o.frequency.setValueAtTime(f,t0);
    if(slide) o.frequency.exponentialRampToValueAtTime(slide,t0+d);
    g.gain.setValueAtTime(vol||0.04,t0); g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0+d);
  }catch(e){}
}
function sfx(n){
  if(n==='jump') tone(380,0.14,'square',0.03,720);
  else if(n==='star'){tone(880,0.08,'triangle',0.06);setTimeout(()=>tone(1320,0.12,'triangle',0.06),70);}
  else if(n==='pick') tone(600,0.08,'triangle',0.06,900);
  else if(n==='drop') tone(500,0.08,'triangle',0.05,300);
  else if(n==='hit') tone(200,0.1,'sawtooth',0.05,90);
  else if(n==='pop') tone(700,0.12,'square',0.04,150);
  else if(n==='hurt') tone(300,0.25,'sawtooth',0.05,80);
  else if(n==='door') {tone(300,0.1,'triangle',0.06);setTimeout(()=>tone(450,0.15,'triangle',0.06),90);}
  else if(n==='boom'){tone(160,0.35,'sawtooth',0.07,40);setTimeout(()=>tone(90,0.3,'square',0.04,30),60);}
  else if(n==='coin'){tone(988,0.07,'square',0.04);setTimeout(()=>tone(1319,0.16,'square',0.04),70);}
  else if(n==='power'){[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.09,'square',0.035),i*55));}
  else if(n==='snap') tone(1000,0.04,'triangle',0.03);
  else if(n==='win'){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.18,'triangle',0.07),i*120));}
}
function updateSoundBtn(){$('btnSound').textContent=store.sound?'🔊':'🔇';}
$('btnSound').onclick=()=>{store.sound=!store.sound;save();updateSoundBtn();};

