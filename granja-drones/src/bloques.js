/* Bloques de la granja. Se registran en Codigo (motor del Banco): de aquí salen la paleta, el C++ y la ejecución.
   «repetir» (rep) y «esperar» (wait) son los del Banco. */
const icono = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONO = {
  avanzar: icono("M4 12h15M13 6l6 6-6 6"), mover: icono("M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"), fila: icono("M20 5v7H5M10 7l-5 5 5 5"),
  sembrar: icono("M12 21v-9M12 12c0-4-3-6-8-6 0 5 3 7 8 6zM12 10c0-4 3-6 8-6 0 5-3 7-8 6z"), regar: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"),
  recoger: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), alimentar: icono("M4 12h16a8 8 0 0 1-16 0zM8 8V6M12 8V4M16 8V6"), recargar: icono("M19 12a7 7 0 1 1-2-5l2 2M19 4v5h-5"),
  mascota: icono("M12 20c-4 0-6-2-5-4 1-3 3-4 5-4s4 1 5 4c1 2-1 4-5 4zM5 10v.01M9 6v.01M15 6v.01M19 10v.01"), rep: icono("M5 12a6 6 0 0 1 6-6h8M16 3l3 3-3 3M19 12a6 6 0 0 1-6 6H5M8 21l-3-3 3-3"), wait: icono("M12 4a8 8 0 1 0 .01 0M12 8v4l3 2"),
  ir: icono("M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 10v.01"), medir: icono("M12 4v10M8 4h8M9 14v6M15 14v6M9 14h6"), cosecha: icono("M4 10h16l-2 10H6zM8 10a4 4 0 0 1 8 0"), humedad: icono("M12 3.5s6.5 6.5 6.5 11a6.5 6.5 0 0 1-13 0c0-4.5 6.5-11 6.5-11z"), monedas: icono("M12 4a8 8 0 1 0 .01 0M12 8v8"),
};
const TRUCOS = { saltar: "salta", girar: "da una vuelta", seguir: "sigue al dron", volver: "vuelve a casa" };
const LADOS = { derecha: "a la derecha →", izquierda: "a la izquierda ←", atras: "hacia el fondo ↑", adelante: "hacia el frente ↓" };
/* opciones(): lo que se puede elegir en la lista del bloque, [valor, texto, cerrado] */
const cultivosAbiertos = () => Object.entries(CULTIVOS).map(([k, c]) => [k, c.nombre, !tiene(CULTIVOS, k)]);
for (const [tipo, clase, texto, opciones, codigo] of [
  ["avanzar", "mov", "avanzar"], ["mover", "mov", "mover", () => Object.entries(LADOS)], ["ir", "mov", "ir a", () => [["base", "la base"], ["animales", "los animales"]], "irA"], ["fila", "mov", "siguiente fila", null, "siguienteFila"],
  ["sembrar", "gra", "sembrar", cultivosAbiertos], ["regar", "gra", "regar"], ["recoger", "gra", "recoger"], ["alimentar", "gra", "dar comida"], ["recargar", "gra", "recargar"],
  ["mascota", "mas", "mi mascota", () => Object.entries(TRUCOS)],
]) Codigo.bloque({
  tipo, clase, paleta: texto, opciones, nuevo: () => (opciones ? { type: tipo, op: opciones()[0][0] } : { type: tipo }),
  html: (b, u) => `<div class="blk ${clase}" data-b="${b.id}">${ICONO[tipo]}<span>${texto}</span>${opciones ? `<select class="fld" data-f="op" aria-label="${texto}">${opciones().map(([v, t, cerrado]) => `<option value="${v}"${v === b.op ? " selected" : ""}${cerrado ? " disabled" : ""}>${t}${cerrado ? " (tienda)" : ""}</option>`).join("")}</select>` : ""}${u.x(b)}</div>`,
  analizar(b, info) { info.inc.add("// Dron.h es simulada: solo existe aquí"); info.inc.add("#include <Dron.h>"); info.glob.add(clase === "mas" ? "Mascota mascota;" : "Dron dron;"); },
  codigo: (b, g, n) => g.linea(clase === "mas" ? `mascota.${b.op}();` : `dron.${codigo || tipo}(${opciones ? b.op.toUpperCase() : ""});`, n, b.id),
  ejecutar: (b, x) => x.env.dron(tipo, b.op),
});
/* Código Arduino de verdad: sirve igual en la placa, con el sensor en A0 */
Codigo.bloque({
  tipo: "medir", clase: "note", paleta: "medir humedad", nuevo: () => ({ type: "medir" }),
  html: (b, u) => `<div class="blk note" data-b="${b.id}">${ICONO.medir}<span>medir humedad</span>${u.x(b)}</div>`,
  analizar(b, info) { info.serie = true; }, codigo: (b, g, n) => g.linea("Serial.println(analogRead(A0));", n, b.id), ejecutar: (b, x) => x.env.dron("medir"),
});
