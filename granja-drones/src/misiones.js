/* Misiones y reglas de la granja. No depende de la página ni del 3D.
   mapa: filas de atrás hacia adelante. B base, T tierra, . camino, G gallinas, O oveja, V vaca
   Para agregar un cultivo, animal, dron o mascota: una línea aquí y su dibujo en granja.js. «desde»: misiones ganadas para abrirlo. */
const CULTIVOS = { /* turnos que tarda en madurar y monedas que da */
  tomate: { nombre: "tomate", turnos: 8, valor: 6, desde: 0 }, maiz: { nombre: "maíz", turnos: 12, valor: 10, desde: 0 },
  zanahoria: { nombre: "zanahoria", turnos: 4, valor: 3, desde: 1 }, girasol: { nombre: "girasol", turnos: 6, valor: 4, desde: 2 }, frutilla: { nombre: "frutilla", turnos: 16, valor: 15, desde: 3 },
};
const ANIMALES = {
  G: { nombre: "las gallinas", da: "huevos", turnos: 6, valor: 5, desde: 1 }, O: { nombre: "la oveja", da: "lana", turnos: 14, valor: 12, desde: 2 }, V: { nombre: "la vaca", da: "leche", turnos: 20, valor: 18, desde: 3 },
};
const DRONES = { /* mover: turnos que gasta por casilla. Solo cambia en «Mi granja»: en las misiones todos rinden igual */
  semillero: { nombre: "Semillero", texto: "Lleva muchas semillas: 20, y 10 de agua.", semillas: 20, agua: 10, mover: 1, desde: 0 },
  nube: { nombre: "Nube", texto: "Con un solo «regar» moja toda la fila. Lleva 10 semillas y 20 de agua.", semillas: 10, agua: 20, mover: 1, ancho: true, desde: 2 },
  colibri: { nombre: "Colibrí", texto: "Vuela dos casillas en un solo turno, pero carga poco: 8 y 8.", semillas: 8, agua: 8, mover: 0.5, desde: 3 },
};
const MASCOTAS = { perro: { nombre: "Perrito", desde: 0 }, gato: { nombre: "Gatito", desde: 1 }, llama: { nombre: "Llamita", desde: 3 } };
const DIA = 120;

const MISIONES = [{
  id: "m1", titulo: "La primera siembra", concepto: "Secuencia", mapa: ["BTT.T"], bloques: ["avanzar", "sembrar", "regar"], monitores: ["casilla", "semillas", "agua"],
  meta: "Siembra y riega las 3 parcelas. Tú eliges el cultivo.", pregunta: "¿Qué es una secuencia?",
  explica: "Una <b>secuencia</b> es una lista de pasos que se cumplen en orden, de arriba hacia abajo. Como al lavarte los dientes: primero la pasta, después el cepillado. Si cambias el orden, no funciona.",
  pista: "En cada parcela el dron hace tres cosas: llega, siembra y riega. Fíjate bien en el camino de piedra: ahí no se siembra, hay que pasar de largo.",
  logro: "Tu dron siguió los pasos en orden: eso es una secuencia.", premio: "Llegan a tu granja: las gallinas, la zanahoria y el gatito.",
}, {
  id: "m2", titulo: "La fila larga", concepto: "Repetir", mapa: ["BTTTTT"], bloques: ["avanzar", "sembrar", "regar", "rep"], maximo: 6, monitores: ["casilla", "semillas", "agua"],
  meta: "Siembra y riega las 5 parcelas. En la memoria del dron solo caben 6 bloques.", pregunta: "¿Qué es repetir?",
  explica: "Un <b>bucle</b> repite los mismos pasos varias veces sin volver a escribirlos. Como subir una grada: no piensas cada paso, dices «sube 10 gradas». El bloque <b>repetir</b> hace todo lo que pongas adentro.",
  pista: "¿Qué hace el dron en cada parcela? Son siempre los mismos tres pasos. Arrástralos dentro de «repetir» y cuenta cuántas parcelas hay.",
  logro: "Con 4 bloques hiciste el trabajo de 15: eso es un bucle.", premio: "Llegan a tu granja: la oveja, el girasol y el dron Nube.",
}, {
  id: "m3", titulo: "El campo completo", concepto: "Un bucle dentro de otro", mapa: ["BTTTT", ".TTTT", ".TTTT"], bloques: ["avanzar", "fila", "sembrar", "regar", "rep"], maximo: 7, monitores: ["fila", "casilla", "semillas", "agua"],
  meta: "Siembra y riega las 3 filas. En la memoria del dron solo caben 7 bloques.", pregunta: "¿Qué es un bucle dentro de otro?",
  explica: "Un bucle puede ir <b>dentro de otro</b>. Como un reloj: el minutero da toda la vuelta (60 minutos) por cada hora que avanza. Aquí, por cada fila, el dron recorre todas sus parcelas.",
  pista: "Primero arma el bucle que hace una fila de 4 parcelas. Después piensa: ¿cuántas filas hay? Mete ese bucle, junto con «siguiente fila», dentro de otro «repetir».",
  logro: "Con 6 bloques trabajaste 12 parcelas: un bucle dentro de otro.", premio: "Llegan a tu granja: la vaca, la frutilla, la llamita y el dron Colibrí.",
}, {
  id: "libre", titulo: "Mi granja", concepto: "Crea tu propio programa", mapa: ["BTTTTG", ".TTTTO", ".TTTTV"], libre: true, bloques: ["mover", "fila", "sembrar", "regar", "recoger", "alimentar", "recargar", "rep", "wait", "mascota"], monitores: ["turno", "semillas", "agua", "monedas"],
  meta: `Gana todas las monedas que puedas en un día de ${DIA} turnos. No hay una sola respuesta.`, pregunta: "¿Cómo se ganan monedas?",
  explica: "Cada acción del dron gasta un turno. Siembra, riega, espera a que madure y <b>recoge</b>. Los animales dan su producto un rato después de <b>darles comida</b>.<table><tr><th>Madura en<th>turnos<th>monedas" + Object.values(CULTIVOS).map((c) => `<tr><td>${c.nombre}<td>${c.turnos}<td>${c.valor}`).join("") + Object.values(ANIMALES).map((c) => `<tr><td>${c.da}<td>${c.turnos}<td>${c.valor}`).join("") + "</table>",
  pista: "Lo que pongas en «por siempre» se repite todo el día. Si se acaban las semillas o el agua, vuelve a la base y usa «recargar». Si algo no se puede hacer, el dron te avisa y sigue con el próximo bloque.",
}];

const abierto = (cosa, ganadas) => ganadas >= cosa.desde;
const parcela = (t) => t === "T";
function nuevoEstado(m, dron = DRONES.semillero, ganadas = 9) {
  const mapa = m.mapa.map((f) => [...f].map((t) => (ANIMALES[t] && !abierto(ANIMALES[t], ganadas) ? "." : t))), total = mapa.flat().filter(parcela).length;
  return { mapa, f: 0, c: 0, dron: m.libre ? dron : { ...DRONES.semillero, semillas: total, agua: total }, semillas: m.libre ? dron.semillas : total, agua: m.libre ? dron.agua : total, turno: 0, monedas: 0, celdas: mapa.map((f) => f.map(() => ({ t: 0 }))) }; /* t: 0 vacía o con hambre, 1 sembrada, 2 regada o alimentada */
}
/* Cuánto le falta a una celda para estar lista: de 0 a 1 */
const madurez = (e, f, c) => { const q = e.celdas[f][c], d = ANIMALES[e.mapa[f][c]] || CULTIVOS[q.q]; return q.t === 2 ? Math.min(1, (e.turno - q.desde) / d.turnos) : 0; };
const DIRS = { derecha: [0, 1], izquierda: [0, -1], atras: [-1, 0], adelante: [1, 0] };

/* Hace una acción del dron sobre el estado. Devuelve "" si salió bien, o el porqué si no se pudo. */
function hacer(e, que, dato) {
  const mover = (f, c) => { e.f = f; e.c = c; e.turno += e.dron.mover; return ""; };
  if (que === "avanzar" || que === "mover") {
    const [df, dc] = DIRS[que === "avanzar" ? "derecha" : dato], f = e.f + df, c = e.c + dc;
    return e.mapa[f] && e.mapa[f][c] ? mover(f, c) : "El dron llegó al borde del campo. Por ahí no puede avanzar más.";
  }
  if (que === "fila") return mover((e.f + 1) % e.mapa.length, 0); /* después de la última vuelve a la primera */
  e.turno++;
  const t = e.mapa[e.f][e.c], q = e.celdas[e.f][e.c], animal = ANIMALES[t];
  if (que === "recargar") { if (t !== "B") return "Solo se puede recargar en la base."; e.semillas = e.dron.semillas; e.agua = e.dron.agua; return ""; }
  if (que === "alimentar") { if (!animal) return "Aquí no hay ningún animal para darle comida."; if (q.t) return `Ya comieron ${animal.nombre}. Espera su producto.`.replace("comieron la ", "comió la "); q.t = 2; q.desde = e.turno; return ""; }
  if (que === "recoger") {
    if (!animal && t !== "T") return "Aquí no hay nada que recoger.";
    if (madurez(e, e.f, e.c) < 1) return animal ? (q.t ? "Todavía no está listo su producto. Espera un poco más." : "Primero dale comida.") : q.t === 2 ? "Todavía no está maduro. Espera un poco más." : q.t ? "Falta regar esta parcela." : "Esta parcela está vacía.";
    e.monedas += (animal || CULTIVOS[q.q]).valor; e.celdas[e.f][e.c] = { t: 0 }; return "";
  }
  if (t !== "T") return t === "B" ? "El dron está en su base. Primero tiene que llegar a la tierra." : animal ? "Aquí vive un animal. No se puede sembrar ni regar." : "Esto es un camino de piedra. Aquí no se puede sembrar ni regar: avanza una vez más.";
  if (que === "sembrar") { if (q.t) return "Esta parcela ya está sembrada. Ve a otra."; if (!e.semillas) return "No quedan semillas. Vuelve a la base y recarga."; e.semillas--; e.celdas[e.f][e.c] = { t: 1, q: dato }; return ""; }
  if (!q.t) return "Aquí todavía no hay semilla. Primero siembra y después riega.";
  if (q.t === 2) return "Esta parcela ya está regada. Ve a otra.";
  if (!e.agua) return "No queda agua. Vuelve a la base y recarga.";
  e.agua--;
  for (const v of e.dron.ancho ? e.celdas[e.f] : [q]) if (v.t === 1) { v.t = 2; v.desde = e.turno; }
  return "";
}
const cuantas = (e, min) => e.mapa.flatMap((f, i) => f.filter((t, j) => t === "T" && e.celdas[i][j].t >= min)).length;
const gana = (m, e) => !m.libre && cuantas(e, 2) === cuantas(e, 0);
function loQueFalta(e) {
  const total = cuantas(e, 0), s = total - cuantas(e, 1), r = total - cuantas(e, 2);
  return `El programa terminó. ${s ? `Falta sembrar ${s} de ${total} parcelas.` : `Todo está sembrado, pero falta regar ${r} de ${total} parcelas.`}`;
}
