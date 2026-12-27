/* ---------- Arranque: la primera misión sin ganar ---------- */
if (innerWidth < 800 || innerHeight < 700) $("#verCod").click();
/* Si estaba en un bioma, sigue ahí */
{ const b = BIOMAS.some((u) => u.bioma === guardado.lugar) && deBioma(guardado.lugar), i = b || RUTA.find((k) => !TODAS[k].bioma && !pasada(k) && !(k >= N_TALLER && guardado.aprendidas.some((j) => j < N_TALLER && RUTA.indexOf(j) > RUTA.indexOf(k)))), u = TODAS[i]; abrir(!u ? "libre" : b && u.ejercicios.every(hecho) ? u.reserva.id : !guardado.aprendidas.includes(i) ? u.aprende[0].id : u.ejercicios.find((q) => !hecho(q)).id); requestAnimationFrame(cuadro); }
/* Para prueba.cjs: corre un programa sin animar y dice cómo terminó */
window.__granja = { ve, async probar(p) { rapido = true; prog = { setup: limpiar(armar(p.setup), M), loop: limpiar(armar(p.loop), M), fun: limpiar(armar(p.fun || M.fun), M), dos: limpiar(armar(p.dos || M.dos), M) }; pintar(); decir(""); await iniciar(); rapido = false; return { gana: !$("#gano").hidden, msg: $("#msg").textContent, cosecha: estado.cosecha, turno: estado.turno }; } };
