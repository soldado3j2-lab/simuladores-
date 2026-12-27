"use strict";
/* Va al final: cuando todas las pantallas ya existen */
/* #torneo abre directo el torneo (enlace de la zona del profe) */
ir(location.hash === "#torneo" ? "torneo" : "inicio"); cuidaAtras(); requestAnimationFrame(cuadro);
