"use strict";
/* =========================================================
   ÍCONOS DIBUJADOS
   Una letra propia (tools/iconos.py → «Iconos CI») dibuja los emojis con el estilo del cuaderno.
   El texto del juego no cambia: sigue diciendo «🔒 Bloqueado». Si falta un dibujo o el navegador
   no entiende la letra, sale el emoji de siempre.
   No se usa en: los bloques de programar, el panel del profe ni los otros juegos.
   ICONOS.on=false vuelve todo a los emojis.
   ========================================================= */
const ICONOS={on:true};
function iconosAplicar(id){
  const act=id||(document.querySelector('.screen.active')||{}).id;
  document.body.classList.toggle('iconos',ICONOS.on&&(GAME==='robo'||GAME==='apr')&&act!=='panel');
}
(function(){
  const antes=temaMundo; temaMundo=function(id){ antes(id); iconosAplicar(id); };
  // los letreros que se pintan dentro del juego (canvas)
  const P=CanvasRenderingContext2D.prototype, d=Object.getOwnPropertyDescriptor(P,'font'), ya=new Map();
  if(d&&d.set) Object.defineProperty(P,'font',{configurable:true,enumerable:d.enumerable,get:d.get,set(v){
    if(document.body&&document.body.classList.contains('iconos')){
      let n=ya.get(v); if(!n){ n=String(v).replace(/(\d(?:px|em|rem)(?:\/\S+)?)\s+/,"$1 'Iconos CI',"); if(ya.size>300) ya.clear(); ya.set(v,n); }
      v=n;
    }
    d.set.call(this,v);
  }});
  if(document.fonts&&document.fonts.load) document.fonts.load("20px 'Iconos CI'",'⭐').catch(()=>{});
  iconosAplicar();
})();
