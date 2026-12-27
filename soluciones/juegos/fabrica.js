/* Fábricas 3D. La versión del profesor ya trae las soluciones en «Ver solución» */
const MANOS = { "13d": "Usa el kit: mueve la perilla y aprieta los botones para agarrar y soltar.", "19b": "Usa el kit: activa el sensor de inclinación.", "24a": "Usa el kit: aprieta el botón para empezar." };
window.SOLU = {
  lista() { const f = __fabrica; return f.PASOS.filter((p) => FAB_CON.includes(p.id)).map((p) => ({ id: p.id, grupo: "Fábrica " + p.fab + " · Zona " + p.zona, nombre: (FAB_DIF[p.tipo] ? FAB_DIF[p.tipo] + " · " : "") + p.tit, nota: MANOS[p.id] || (p.zona === 9 ? "Usa el kit: mientras corre, toca el botón y mueve la perilla y la luz." : "") })); },
  abrir(id) { const d = document.querySelector("dialog[open]"); if (d) d.close(); __fabrica.abrirPaso(id); const b = document.querySelector("#solucion"); b.click(); },
};
