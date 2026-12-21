/* Misiones y reglas de la granja. No depende de la página ni del 3D.
   mapa: B base del dron, T tierra, . camino */
const MISIONES = [{
  id: "m1", titulo: "La primera siembra", concepto: "Secuencia", mapa: "BTT.T", semillas: 3, agua: 3,
  bloques: ["avanzar", "sembrar", "regar"],
  meta: "Siembra y riega las 3 parcelas de tierra.",
  explica: "Una <b>secuencia</b> es una lista de pasos que se cumplen en orden, de arriba hacia abajo. Como al lavarte los dientes: primero la pasta, después el cepillado. Si cambias el orden, no funciona.",
  pista: "En cada parcela el dron hace tres cosas: llega, siembra y riega. Fíjate bien en el camino de piedra: ahí no se siembra, hay que pasar de largo.",
  premio: "Tu granja ya tiene su primera parcela.",
}];

const nuevoEstado = (m) => ({ casilla: 0, semillas: m.semillas, agua: m.agua, tierra: [...m.mapa].map(() => 0) }); /* tierra: 0 vacía, 1 sembrada, 2 regada */

/* Hace una acción del dron sobre el estado. Devuelve "" si salió bien, o el porqué si no se pudo. */
function hacer(m, e, que) {
  const c = e.casilla;
  if (que === "avanzar") { if (c + 1 >= m.mapa.length) return "El dron llegó al final de la fila. No puede avanzar más."; e.casilla++; return ""; }
  if (m.mapa[c] !== "T") return m.mapa[c] === "B" ? "El dron sigue en su base. Primero tiene que avanzar hasta la tierra." : "Esto es un camino de piedra. Aquí no se puede sembrar ni regar: avanza una vez más.";
  if (que === "sembrar") { if (e.tierra[c]) return "Esta parcela ya tiene semilla. Avanza a la siguiente."; e.semillas--; e.tierra[c] = 1; return ""; }
  if (!e.tierra[c]) return "Aquí todavía no hay semilla. Primero siembra y después riega.";
  if (e.tierra[c] === 2) return "Esta parcela ya está regada. Avanza a la siguiente.";
  e.agua--; e.tierra[c] = 2; return "";
}
const parcelas = (m, e, min) => [...m.mapa].filter((t, i) => t === "T" && e.tierra[i] >= min).length;
const gana = (m, e) => parcelas(m, e, 2) === parcelas(m, e, 0);
function loQueFalta(m, e) {
  const total = parcelas(m, e, 0), s = total - parcelas(m, e, 1), r = total - parcelas(m, e, 2);
  return `El programa terminó. ${s ? `Falta sembrar ${s} de ${total} parcelas.` : `Todo está sembrado, pero falta regar ${r} de ${total} parcelas.`}`;
}
