/* Corre miles de robots distintos en las tres pistas y muestra los mejores: sirve para equilibrar las piezas.  node tests/barrido.js [cada] [pista] */
const { cargar } = require("./cargar.js"), T = cargar(), cada = +process.argv[2] || 1;
const L = []; let k = 0;
for (const chasis of Object.keys(T.PIEZAS.chasis)) for (const ruedas of Object.keys(T.PIEZAS.ruedas)) for (const motores of Object.keys(T.PIEZAS.motores)) for (const [programa, sensores] of [["zigzag", 1], ["basico", 2], ["memoria", 3]]) for (const separacion of sensores === 1 ? [4] : [3, 5, 7]) for (const avance of [6, 10, 14]) for (const giro of Object.keys(T.GIROS)) for (const recta of programa === "zigzag" ? [160] : [130, 190, 255]) for (const curva of [100, 160, 220]) { const r = { chasis, ruedas, motores, programa, sensores, separacion, avance, giro, recta, curva }; if (T.costo(T.limpiarRobot(r)) <= T.PRESUPUESTO && k++ % cada === 0) L.push(r); }
console.log(L.length, "robots dentro del presupuesto"); const t0 = Date.now();
for (const id of process.argv[3] ? [process.argv[3]] : Object.keys(T.PISTAS)) {
  const R = L.map((r) => { const c = T.correrSolo(r, id); return { r, t: c.t, fin: c.fin }; }), ok = R.filter((q) => q.fin === "llego").sort((a, b) => a.t - b.t);
  console.log(`\n${id}: llegan ${ok.length} de ${R.length} (${Math.round((100 * ok.length) / R.length)} %), mediana ${ok[ok.length >> 1]?.t.toFixed(2)} s`);
  for (const q of ok.slice(0, 6)) console.log(" ", q.t.toFixed(2), Object.values(q.r).join(" "));
  for (const campo of ["chasis", "ruedas", "motores", "programa", "giro"]) { const m = {}; for (const q of ok) if (!(q.r[campo] in m)) m[q.r[campo]] = q.t.toFixed(2); console.log("   mejor por", campo + ":", JSON.stringify(m)); }
}
console.log("\n", ((Date.now() - t0) / 1000).toFixed(1), "s");
