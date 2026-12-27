"use strict";
/* Va al final: cuando todas las pantallas ya existen */
/* En la página publicada, «←» vuelve a la portada; #torneo abre directo el torneo (enlace de la zona del profe) */
$("#aJuegos").hidden = !(/^https?:$/.test(location.protocol) && location.pathname.includes("/taller-robots/dist/"));
ir(location.hash === "#torneo" ? "torneo" : "misiones"); requestAnimationFrame(cuadro);
