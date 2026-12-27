"use strict";
/* =========================================================
   MODAL Y TOAST
   ========================================================= */
function modal(html,buttons){
  const card=$('modalCard'); card.innerHTML=html;
  const bx=document.createElement('div'); bx.className='modal-btns';
  for(const [label,cls,fn] of buttons){const b=document.createElement('button');b.className=cls;b.innerHTML=label;b.onclick=()=>{if(fn)fn();};bx.appendChild(b);}
  card.appendChild(bx); $('modal').classList.remove('hidden');
}
const closeModal=()=>$('modal').classList.add('hidden');
let toastT=null;
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),2600);}

$('btnHint').onclick=()=>{
  modal(`<h3>💡 Pista</h3><p>${level.hint}</p>${usesRobot(level)?'<p style="font-size:14px;color:#6e6e73">Los controles con teclas van en «Mi robot». Los programas automáticos («al hacer clic en ▶») de una sola misión van en «Este nivel».</p>':''}<div id="solBox"></div>`,[
    // la solución solo sale en la versión profe: el archivo del estudiante no la trae (ver build.py)
    ...(typeof PROFE==='undefined'||!level.sol?[]:[['👀 Ver solución','pill',()=>{
      const box=$('solBox'); box.innerHTML='';
      level.sol.forEach((pl,pi)=>{
        const s=document.createElement('div'); s.className='sol';
        s.innerHTML=level.players===2?`<div class="sol-title"><span class="dot" style="background:${colP(pi)}"></span>Jugador ${pi+1}</div>`:'';
        for(const stack of pl){ s.appendChild(stackEl({id:uid(),blocks:stack.map(buildSpec)},'ro')); }
        box.appendChild(s);
      });
    }]]),
    ['Entendido','big',closeModal]]);
};

