"use strict";
/* Ñawpa: por ahora solo existe el nivel de prueba, así que se abre directo */
document.title='Ñawpa: Ecuadorian Legends (prueba)';
CAJ.on=false;   // sin cajones: aquí no hay teclas que ordenar, solo el programa de cada personaje
{ const e=document.createElement('style'); e.textContent='#lvBack,#btnAvSolo,#btnCode{display:none!important}'; document.head.appendChild(e); }
openLevel(LEVELS[0],0);
/* La hoja no se agranda sola al tocar los bloques: aquí hay que ver el escenario para leer x e y (queda el botón «🔍 Hoja grande») */
{ const poner=hojaPoner; hojaPoner=on=>{ if(!on) poner(false); }; }
