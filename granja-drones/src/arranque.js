/* ---------- Arranque: la primera misión sin ganar ---------- */
if (innerWidth < 800 || innerHeight < 700) $("#verCod").click();
/* Detrás de «Inicio» queda cargado el ejercicio que sigue. Si la dirección trae un lugar (#modulo-4), abre ahí; con #seguir, va directo al ejercicio */
{ const b = BIOMAS.some((u) => u.bioma === guardado.lugar) && deBioma(guardado.lugar), i = b || porPasar(), u = TODAS[i], s = location.hash.slice(1); abrir(!u ? "libre" : b && u.ejercicios.every(hecho) ? u.reserva.id : deUnidad(i).id); listo = true; if (s === "seguir") enNivel(M.id); else va(s || "inicio"); requestAnimationFrame(cuadro); }
/* Para prueba.cjs: corre un programa sin animar y dice cómo terminó */
window.__granja = { ve, async probar(p) { rapido = true; prog = { setup: limpiar(armar(p.setup), M), loop: limpiar(armar(p.loop), M), fun: limpiar(armar(p.fun || M.fun), M), dos: limpiar(armar(p.dos || M.dos), M) }; pintar(); decir(""); await iniciar(); rapido = false; return { gana: !$("#gano").hidden, msg: $("#msg").textContent, cosecha: estado.cosecha, turno: estado.turno }; } };
