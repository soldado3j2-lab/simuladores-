/* Prueba la simulación sin pantalla: node tests/probar_taller.js  (cerca de 40 s) */
const fs = require("fs"), path = require("path"), T = require("./cargar.js").cargar(); let fallos = 0;
const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fallos++; };
const app = fs.readFileSync(path.join(__dirname, "../src/js/60-app.js"), "utf8"), EJ = eval(app.match(/const EJEMPLOS_R = (\[[\s\S]*?\n\])/)[1]).map(T.limpiarRobot), pistas = Object.keys(T.PISTAS);
/* 1. Diferencias: cada robot de ejemplo gana en una pista distinta */
const gana = {}, tiempos = {};
for (const p of pistas) { const R = EJ.map((r) => ({ n: r.nombre, c: T.correrSolo(r, p) })).filter((q) => q.c.fin === "llego").sort((a, b) => a.c.t - b.c.t); gana[p] = R[0] && R[0].n; tiempos[p] = R[0] && R[0].c.t; console.log("  ", p, R.map((q) => q.n + " " + q.c.t.toFixed(2)).join(", ")); }
ok(new Set(Object.values(gana)).size === pistas.length, "cada pista la gana un robot distinto: " + JSON.stringify(gana));
ok(EJ.every((r) => T.costo(r) <= T.PRESUPUESTO), "los de ejemplo respetan el presupuesto");
/* 2. Cambiar solo el código, o solo una pieza, cambia el resultado */
const base = EJ[1], t = (x, p = "ovalo") => { const c = T.correrSolo({ ...base, ...x }, p); return c.fin === "llego" ? c.t : 99; }, K = Object.keys, P = T.PIEZAS;
const codigo = [t({}), t({ giro: "suave" }), t({ recta: 180 }), t({ curva: 150 })]; ok(new Set(codigo.map((x) => x.toFixed(2))).size === 4, "mismo robot, distinto código: " + codigo.map((x) => x.toFixed(2)).join(" / "));
for (const c of [...K(P), "herramienta"]) { const o = K(P[c] || T.ESTILO[c]).map((k) => T.correrSolo({ ...base, [c]: k }, "ovalo")).map((q) => q.t.toFixed(3) + q.fin[0] + Math.round(q.avance * 1000)); ok(new Set(o).size === o.length, `cambiar solo ${c} cambia el resultado: ${o.map((x) => x.slice(0, 5)).join(" / ")}`); }
/* 3. Justicia: el mismo robot da siempre el mismo tiempo, y a cualquier velocidad de pantalla */
ok(T.correrSolo(EJ[2], "esquinas").t === T.correrSolo(EJ[2], "esquinas").t, "el mismo robot repite su tiempo exacto");
/* 4. Ninguna pieza sobra: poniéndola en alguno de los robots de ejemplo, dentro del presupuesto y ajustando el código, queda a menos de 25 % del ganador en alguna pista */
const cerca = {};
for (const c of K(P)) for (const k of K(P[c])) {
  let m = 9; for (const [i, e] of EJ.entries()) for (const x of [{}, { giro: "trompo" }, { bateria: "pilas" }, { bateria: "pilas", ruedas: "finas" }]) { const r = T.limpiarRobot({ ...e, ...x, [c]: k }); if (m < 1.1 || T.costo(r) > T.PRESUPUESTO) continue; const q = T.correrSolo(r, pistas[i]); if (q.fin === "llego") m = Math.min(m, q.t / tiempos[pistas[i]]); } cerca[k] = m;
}
const orden = Object.entries(cerca).sort((a, b) => b[1] - a[1]), por = (m) => `${m < 1 ? "" : "+"}${Math.round((m - 1) * 100)} %`; ok(orden[0][1] < 1.25, `las ${orden.length} piezas sirven; las que peor salen: ${orden.slice(0, 4).map(([k, m]) => k + " " + por(m)).join(", ")}`);
/* 5. Datos raros (más adelante llegarán de archivos de otros grupos) */
for (const malo of [null, 5, "x", [], { chasis: "__proto__", ruedas: "constructor", programa: "toString", giro: {}, recta: "zz", curva: 9999, sensores: -4, avance: NaN, nombre: "<img src=x onerror=alert(1)>", color: "red;}", color2: {}, cara: "toString", arriba: ["nada"], herramienta: "__proto__", bateria: 9 }]) { const r = T.limpiarRobot(malo); ok(P.chasis[r.chasis] && Object.hasOwn(P.ruedas, r.ruedas) && Object.hasOwn(T.PROGRAMAS, r.programa) && Object.hasOwn(T.GIROS, r.giro) && r.curva <= 255 && r.sensores >= 1 && !/[<>"]/.test(r.nombre) && T.COLORES.includes(r.color) && T.COLORES.includes(r.color2) && ["cara", "arriba", "herramienta", "material"].every((c) => Object.hasOwn(T.ESTILO[c], r[c])) && ["bateria", "apoyo"].every((c) => Object.hasOwn(P[c], r[c])), "dato raro queda como robot válido: " + JSON.stringify(malo)?.slice(0, 40)); }
/* 6. Código Arduino */
for (const r of EJ) { const c = T.codigoIno(r); ok(/void setup\(\)/.test(c) && /analogWrite\(9, /.test(c) && !/undefined|NaN/.test(c) && (c.match(/{/g).length === c.match(/}/g).length), "código .ino de " + r.nombre); }
console.log("\nPruebas del Taller que fallan: " + fallos); process.exit(fallos ? 1 : 0);
