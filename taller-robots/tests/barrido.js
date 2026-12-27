/* Corre miles de robots al azar (siempre los mismos) y muestra los mejores: sirve para equilibrar las piezas.
   node tests/barrido.js [cuántos] [pista]     Un proceso por pista a la vez: 600 robots tardan cerca de un minuto. */
const T = require("./cargar.js").cargar(), cuantos = +process.argv[2] || 1000, K = Object.keys;
let s = 12345; const az = (L) => { s = (s * 1103515245 + 12345) % 2147483648; return L[Math.floor((s / 2147483648) * L.length)]; }, L = [];
while (L.length < cuantos) {
  const [programa, sensores] = az([["zigzag", 1], ["basico", 2], ["basico", 2], ["basico", 2], ["memoria", 3], ["memoria", 3], ["memoria", 3]]), r = { programa, sensores };
  for (const c of K(T.PIEZAS)) r[c] = az(K(T.PIEZAS[c])); r.separacion = az([3, 4, 5, 6]); r.avance = az([7, 9, 11, 13, 15]); r.giro = az(K(T.GIROS)); r.recta = az([160, 210, 255, 255]); r.curva = az([130, 170, 210, 255]);
  const q = T.limpiarRobot(r); if (T.costo(q) <= T.PRESUPUESTO) L.push(q);
}
const CAMPOS = [...K(T.PIEZAS), "programa", "giro"], t0 = Date.now();
for (const id of process.argv[3] ? [process.argv[3]] : K(T.PISTAS)) {
  const ok = L.map((r) => { const c = T.correrSolo(r, id); return { r, t: c.t, fin: c.fin }; }).filter((q) => q.fin === "llego").sort((a, b) => a.t - b.t);
  console.log(`\n${id}: llegan ${ok.length} de ${L.length} (${Math.round((100 * ok.length) / L.length)} %), mediana ${ok[ok.length >> 1]?.t.toFixed(2)} s`);
  for (const q of ok.slice(0, 5)) console.log(" ", q.t.toFixed(2), [...CAMPOS, "sensores", "separacion", "avance", "recta", "curva"].map((c) => q.r[c]).join(" "), "·", T.costo(q.r));
  for (const campo of CAMPOS) { const m = {}; for (const q of ok) if (!(q.r[campo] in m)) m[q.r[campo]] = q.t.toFixed(1); console.log("  ", campo + ":", JSON.stringify(m)); }
}
console.log(((Date.now() - t0) / 1000).toFixed(1), "s");
