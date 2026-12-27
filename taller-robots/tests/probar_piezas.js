/* Revisa el dibujo de todas las piezas sin pantalla: que cada placa quede completa y que ninguna combinación salga rota.  node tests/probar_piezas.js  (pocos segundos) */
const T = require("./cargar.js").cargar(); let fallos = 0; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fallos++; };
const de = (L, i) => L[i % L.length], K = (o) => Object.keys(o), P = T.PIEZAS, E = T.ESTILO; let n = 0, malas = [], roto = [], placas = new Set(), maxT = 0, maxO = 0;
const revisar = () => { for (const [id, q] of T.CORTES) { if (placas.has(id)) continue; placas.add(id); let a = 0; for (let i = 0; i < q.T.length; i += 3) a += Math.abs(T.area2(q.T.slice(i, i + 3))); const b = q.anillos.reduce((s, R) => s + T.area2(R), 0); if (Math.abs(a - b) > 0.002 * b) malas.push([id.slice(0, 60), a, b]); } };
/* todos los chasis × ruedas × sensores adelantados, y las demás piezas rotando para que salgan todas */
for (const chasis of K(P.chasis)) for (const ruedas of K(P.ruedas)) for (const avance of [5, 8, 11, 15]) for (const sensores of [1, 2, 3]) {
  const r = T.limpiarRobot({ chasis, ruedas, avance, sensores, dist: 1, separacion: 2 + (n % 6), motores: de(K(P.motores), n), bateria: de(K(P.bateria), n + (n >> 2)), controlador: de(K(P.controlador), n + (n >> 3)), apoyo: de(K(P.apoyo), n >> 1), cara: de(K(E.cara), n), arriba: de(K(E.arriba), n + (n >> 3)), herramienta: de(K(E.herramienta), n + (n >> 2)), material: de(K(E.material), n >> 2) });
  for (const [fino, sep] of [[true, 0], [false, 0], [true, 1]]) { const q = T.robot3d(r, 0, fino, sep); let t = 0; for (const o of q.objetos) if (o.m) { t += o.m.v.length / 9; if (o.m.v.some((x) => !Number.isFinite(x)) || o.m.n.some((x) => !Number.isFinite(x))) roto.push(chasis + " " + ruedas + " " + avance); } if (!fino) { maxT = Math.max(maxT, t); maxO = Math.max(maxO, q.objetos.length); } }
  n++; revisar();
}
ok(!roto.length, `${n} robots dibujados sin números rotos ${roto.slice(0, 3)}`);
ok(!malas.length, `${placas.size} placas cortadas completas (área igual a la del contorno menos los huecos); malas: ${malas.length}`); for (const m of malas.slice(0, 6)) console.log("   ", m.join(" "));
ok(maxT < 14000 && maxO < 65, `en carrera un robot tiene como máximo ${Math.round(maxT)} triángulos y ${maxO} objetos`);
const r = T.limpiarRobot({}); for (const [t, G] of [[P, K(P)], [E, K(E)]]) for (const c of G) for (const k of K(t[c])) if (!/<svg/.test(T.icono(c, k, r)) || /NaN|undefined/.test(T.icono(c, k, r))) { ok(false, "dibujo del botón " + c + " " + k); }
console.log("\nPruebas de piezas que fallan: " + fallos); process.exit(fallos ? 1 : 0);
