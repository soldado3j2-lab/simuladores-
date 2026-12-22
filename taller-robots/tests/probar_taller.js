/* Prueba la simulación sin pantalla: node tests/probar_taller.js  (cerca de 30 s) */
const fs = require("fs"), path = require("path"), T = require("./cargar.js").cargar(); let fallos = 0;
const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fallos++; };
const app = fs.readFileSync(path.join(__dirname, "../src/js/60-app.js"), "utf8"), EJ = eval(app.match(/const EJEMPLOS_R = (\[[\s\S]*?\n\])/)[1]).map(T.limpiarRobot), pistas = Object.keys(T.PISTAS);
/* 1. Diferencias: cada robot de ejemplo gana en una pista distinta */
const gana = {}, tiempos = {};
for (const p of pistas) { const R = EJ.map((r) => ({ n: r.nombre, c: T.correrSolo(r, p) })).filter((q) => q.c.fin === "llego").sort((a, b) => a.c.t - b.c.t); gana[p] = R[0] && R[0].n; tiempos[p] = R[0] && R[0].c.t; console.log("  ", p, R.map((q) => q.n + " " + q.c.t.toFixed(2)).join(", ")); }
ok(new Set(Object.values(gana)).size === 3, "cada pista la gana un robot distinto: " + JSON.stringify(gana));
ok(EJ.every((r) => T.costo(r) <= T.PRESUPUESTO), "los de ejemplo respetan el presupuesto");
/* 2. Cambiar solo el código, o solo una pieza, cambia el resultado */
const base = EJ[1], t = (x, p = "ovalo") => { const c = T.correrSolo({ ...base, ...x }, p); return c.fin === "llego" ? c.t : 99; };
const codigo = [t({}), t({ giro: "suave" }), t({ recta: 180 }), t({ curva: 150 })]; ok(new Set(codigo.map((x) => x.toFixed(2))).size === 4, "mismo robot, distinto código: " + codigo.map((x) => x.toFixed(2)).join(" / "));
const armado = [t({}), t({ chasis: "compacto" }), t({ chasis: "ancho" }), t({ ruedas: "chicas" }), t({ ruedas: "grandes" }), t({ motores: "fuertes" }), t({ avance: 7 }), t({ separacion: 6 })]; ok(new Set(armado.map((x) => x.toFixed(2))).size === armado.length, "mismo código, distinto armado: " + armado.map((x) => x.toFixed(2)).join(" / "));
/* 3. Justicia: el mismo robot da siempre el mismo tiempo, y a cualquier velocidad de pantalla */
ok(T.correrSolo(EJ[2], "esquinas").t === T.correrSolo(EJ[2], "esquinas").t, "el mismo robot repite su tiempo exacto");
/* 4. Ninguna pieza sobra: la mejor versión con cada pieza queda a menos de 25 % del mejor en alguna pista (muestra del barrido) */
const L = []; let k = 0; const P = T.PIEZAS;
for (const chasis in P.chasis) for (const ruedas in P.ruedas) for (const motores in P.motores) for (const [programa, sensores] of [["basico", 2], ["memoria", 3]]) for (const separacion of [3, 5]) for (const avance of [10, 14]) for (const giro of ["cerrado", "trompo"]) for (const curva of [160, 220]) { const r = T.limpiarRobot({ chasis, ruedas, motores, programa, sensores, separacion, avance, giro, recta: 255, curva }); if (T.costo(r) <= T.PRESUPUESTO && k++ % 3 === 0) L.push(r); }
const cerca = {}; for (const p of pistas) { const R = L.map((r) => { const c = T.correrSolo(r, p); return { r, t: c.fin === "llego" ? c.t : 1e9 }; }), m = Math.min(...R.map((q) => q.t)); for (const q of R) for (const c of ["chasis", "ruedas", "motores", "programa"]) { const id = c + ":" + q.r[c]; cerca[id] = Math.min(cerca[id] ?? 1e9, q.t / m); } }
const peor = Object.entries(cerca).sort((a, b) => b[1] - a[1])[0]; ok(peor[1] < 1.25, `${L.length} robots: la pieza que peor sale es ${peor[0]}, a ${Math.round((peor[1] - 1) * 100)} % del mejor`);
/* 5. Datos raros (más adelante llegarán de archivos de otros grupos) */
for (const malo of [null, 5, "x", [], { chasis: "__proto__", ruedas: "constructor", programa: "toString", giro: {}, recta: "zz", curva: 9999, sensores: -4, avance: NaN, nombre: "<img src=x onerror=alert(1)>", color: "red;}" }]) { const r = T.limpiarRobot(malo); ok(P.chasis[r.chasis] && Object.hasOwn(P.ruedas, r.ruedas) && Object.hasOwn(T.PROGRAMAS, r.programa) && Object.hasOwn(T.GIROS, r.giro) && r.curva <= 255 && r.sensores >= 1 && !/[<>"]/.test(r.nombre) && T.COLORES.includes(r.color), "dato raro queda como robot válido: " + JSON.stringify(malo)?.slice(0, 40)); }
/* 6. Código Arduino */
for (const r of EJ) { const c = T.codigoIno(r); ok(/void setup\(\)/.test(c) && /analogWrite\(9, /.test(c) && !/undefined|NaN/.test(c) && (c.match(/{/g).length === c.match(/}/g).length), "código .ino de " + r.nombre); }
console.log("\nPruebas del Taller que fallan: " + fallos); process.exit(fallos ? 1 : 0);
