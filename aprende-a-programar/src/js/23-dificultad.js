"use strict";
/* =========================================================
   ROBO MISIONES · DIFICULTAD (fácil, difícil, heavy)
   - Aventura: se elige al empezar (AV.dif).
   - Práctica de una misión: solo en los mundos con `dificultad:true`
     (los mundos nuevos, después de los de aprender); se guarda en
     store.difPractica. Los mundos de aprender se juegan en «normal».
   Afecta: vidas de la aventura, velocidad de slimes y NPC, orbes,
   tiempo que un NPC queda apagado, vida de los jefes, roca rodante
   y multiplicador de puntaje. Heavy: perder todas las vidas te
   devuelve a la primera misión de la aventura.
   ========================================================= */
const DIFS={
  facil:  {n:'🟢 Fácil',  vidas:5,vel:0.7,orbe:0.7,off:300,jefe:-1,x:1,arcade:false,desc:'5 vidas · enemigos lentos'},
  normal: {n:'Normal',    vidas:3,vel:1,  orbe:1,  off:180,jefe:0, x:1,arcade:false,desc:''},
  dificil:{n:'🟠 Difícil',vidas:3,vel:1,  orbe:1,  off:180,jefe:0, x:2,arcade:false,desc:'3 vidas · puntos ×2'},
  heavy:  {n:'🔴 Heavy',  vidas:1,vel:1.5,orbe:1.6,off:90, jefe:2, x:3,arcade:true, desc:'1 vida · enemigos rápidos · si pierdes, vuelves al inicio · puntos ×3'},
};
const DIF_ELEGIBLES=['facil','dificil','heavy'];
function difClave(){
  if(typeof AV!=='undefined'&&AV.on) return AV.dif||'dificil';
  if(GAME==='robo'&&level){const w=GAMES[GAME].worlds[level.world]; if(w&&w.dificultad) return DIFS[store.difPractica]?store.difPractica:'dificil';}
  return 'normal';
}
const dif=()=>DIFS[difClave()];
// botones para elegir dificultad (los usa la aventura y la práctica)
function difBotones(actual,id){
  return `<div class="dif-sel" id="${id}">${DIF_ELEGIBLES.map(k=>`<button type="button" class="dif-b${k===actual?' on':''}" data-d="${k}"><b>${DIFS[k].n}</b><small>${DIFS[k].desc}</small></button>`).join('')}</div>`;
}
function difConectar(id,alElegir){
  const box=$(id); if(!box) return;
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{box.querySelectorAll('.dif-b').forEach(x=>x.classList.toggle('on',x===b)); alElegir(b.dataset.d);});
}
// selector en la misión (solo mundos con dificultad)
function difPanel(){
  if(GAME!=='robo'||!level||level.free) return;
  const w=GAMES[GAME].worlds[level.world]; if(!w||!w.dificultad) return;
  const box=document.createElement('div'); box.className='dif-mision';
  box.innerHTML='<div class="m-new">🎚️ Dificultad de práctica:</div>'+difBotones(difClave(),'difPractica');
  $('mission').appendChild(box);
  difConectar('difPractica',k=>{store.difPractica=k; save(); stopGame();});
}
