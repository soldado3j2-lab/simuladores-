/* «Mi mesa»: el alumno escoge las piezas de su kit y una maqueta, y programa su propio proyecto. No se califica: siempre manda la mano */
const PARTES = { rojo: ["LED rojo", 6], amarillo: ["LED amarillo", 6], verde: ["LED verde", 6], zumbador: ["Zumbador", 6], boton1: ["Botón 1", 5], boton2: ["Botón 2", 5], perilla: ["Perilla", 5], luz: ["LDR (luz)", 6] }, COLUMNAS_MESA = 30;
const MESA = { id: "mesa", titulo: "Mi mesa", libre: true, mesa: true, taller: true, dura: 10, noes: true, fijos: [255], vars: ["total", "modo", "brillo"], maximo: undefined,
  meta: "Escoge tus piezas, inventa un proyecto y programa. Aquí nadie te califica: tú mueves los botones y los sensores.", pregunta: "¿Qué puedo inventar?",
  explica: "<b>Primero, en un papel:</b> ¿qué problema resuelve? ¿Qué mide? ¿Qué hace? Después programa <b>una tarea</b>, pruébala y agrega la otra.<br><b>Ideas:</b> una alarma para tu mochila, un semáforo para la puerta de tu cuarto, una lámpara que se enciende sola, un piano de dos teclas, un juego de reflejos.",
  pista: "Cuando funcione aquí, toca «Mi placa» y ármalo con tu kit." };
const mesaMia = () => ({ piezas: ["rojo", "boton1"], maqueta: "casa", ...guardado.mesa }), anchoDe = (l) => l.reduce((n, k) => n + PARTES[k][1], 0);
/* Deja en MESA lo que corresponde a esas piezas: es un ejercicio como los demás, pero hecho al momento */
function prepararMesa(q = mesaMia()) {
  const ps = Object.keys(PARTES).filter((k) => q.piezas.includes(k)), hay = (k) => ps.includes(k), botones = ps.filter((k) => /^boton/.test(k)), ls = ps.filter((k) => k in LEDS);
  MESA.maqueta = q.maqueta in MAQUETAS ? q.maqueta : "casa"; MESA.leds = ls; MESA.toca = Object.fromEntries(botones.map((k) => [k, []])); MESA.gira = hay("perilla") ? [[0, 500]] : undefined; MESA.alumbra = hay("luz") ? [[0, 800]] : undefined;
  MESA.sensores = [...botones, ...["perilla", "luz"].filter(hay), ...MESA.vars];
  MESA.bloques = [...(ls.length ? ["encender", "apagar", "parpadear", "cambiarLuz", "brillo", "brilloVar", ...(ls.length > 1 ? ["solo"] : []), ...(hay("perilla") ? ["brilloPerilla"] : []), ...(botones.length ? ["luzBoton"] : [])] : []), ...(hay("zumbador") ? ["nota"] : []), "wait", "rep", "si", "sino", "siy", "caminos", ...(botones.length ? ["esperaBoton", "esperaSuelta"] : []), "cadaRato", "poner", "sumar", "calc", "alternar", "trabajar"];
}
function armarPiezas() {
  const q = mesaMia(), n = $("#partes"); n.hidden = !M.mesa; if (!M.mesa) return;
  n.innerHTML = `<p>Piezas <small>(ocupan ${anchoDe(q.piezas)} de ${COLUMNAS_MESA} columnas)</small></p><p class="teclas">${Object.entries(PARTES).map(([k, [t]]) => `<button data-parte="${k}" aria-pressed="${q.piezas.includes(k)}" class="${q.piezas.includes(k) ? "on" : ""}">${t}</button>`).join("")}</p><p>Maqueta <select id="cualMaqueta" class="fld">${Object.entries(MAQUETAS).filter(([, m]) => !m.ancho).map(([k, m]) => `<option value="${k}"${k === MESA.maqueta ? " selected" : ""}>${m.nombre}</option>`).join("")}</select></p>`;
}
function cambiarMesa(q) { guardado.mesa = q; const e = estado.mano; abrir("mesa"); if (e) { estado.mano = { ...Object.fromEntries(entradasDe(M).map((k) => [k, entrada(k)])), ...Object.fromEntries(Object.entries(e).filter(([k]) => entradasDe(M).includes(k))) }; pintarTaller(); } }
$("#partes").addEventListener("click", (e) => {
  const b = e.target.closest("[data-parte]"); if (!b || corriendo) return; const q = mesaMia(), k = b.dataset.parte, quita = q.piezas.includes(k), piezas = quita ? q.piezas.filter((p) => p !== k) : [...q.piezas, k];
  if (!piezas.length) { decir("Deja por lo menos una pieza.", "mal"); return; }
  if (anchoDe(piezas) > COLUMNAS_MESA) { decir(`${PARTES[k][0]} ya no cabe en el protoboard. Quita otra pieza primero.`, "mal"); return; }
  /* Quitar una pieza que el programa usa le cambiaría los bloques sin avisar */
  const antes = sinId(prog); prepararMesa({ ...q, piezas }); const queda = sinId(Object.fromEntries(Object.entries(prog).map(([r, l]) => [r, limpiar(l, MESA)]))); if (quita && queda !== antes) { prepararMesa(); decir(`Tu programa usa: ${PARTES[k][0]}. Quita primero esos bloques.`, "mal"); return; }
  cambiarMesa({ ...q, piezas });
});
$("#partes").addEventListener("change", (e) => { if (e.target.id === "cualMaqueta" && !corriendo) cambiarMesa({ ...mesaMia(), maqueta: e.target.value }); });
