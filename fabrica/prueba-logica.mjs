/* Pruebas sin pantalla: cada ejercicio se gana con su solución y no con lo que trae puesto; economía y velocidad.  node prueba-logica.mjs */
import { existsSync, readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { Sim, informe, contar, limpiar, codigoDe, reconocer } from "./src/sim.js";
import { manos } from "./prueba-kit.mjs";
import { PASOS } from "./src/lecciones.js";
import { hacerCodigo, correrCodigo } from "./src/curso.js";
import { evaluar } from "./src/evaluar.js";
import { TURNO, FABRICAS, FIGURAS } from "./src/datos.js";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "  ok  " : "FALLA ") + t); };
const jugar = (p, progs) => { const s = new Sim({ mapa: p.mapa, progs, fab: p.fab }); let r; do { manos(s, p.id); s.paso(); r = evaluar(p, s); } while (r.gano === null); return { ...r, s }; };
const f = new URL("./soluciones.json", import.meta.url);
if (!existsSync(f)) console.log("Sin soluciones.json (privado): solo se prueba lo demás.");
else {
  const S = JSON.parse(readFileSync(f, "utf8"));
  for (const p of PASOS) if (p.meta) {
    const r = jugar(p, { ...p.progs, ...S[p.id] }); ok(r.gano, `${p.id} con su solución (${r.n}/${p.meta.n} en ${r.s.t.toFixed(1)} de ${p.meta.s} s, derrames ${r.s.derrames}) ${r.porque || ""}`);
    if (Object.keys(S[p.id]).length) { const q = jugar(p, p.progs); ok(!q.gano, `${p.id} no se gana sin cambiar nada: ${q.porque}`); }
  }
}
/* Economía: cada paso nuevo de la cadena debe dejar más dinero por turno */
const A = (a) => ({ a }), W = (s) => ({ a: "esperar", s }), R = (n, ...c) => ({ a: "repetir", n, c }), linea = (l) => l.map((t, i) => ({ id: "m" + i, t, x: i, y: 0, d: 0 }));
const P = { horno: [A("recibir"), A("encender"), W(2.5), A("apagar"), A("entregar")], molino: [A("recibir"), R(4, A("girar")), A("entregar")], moldeadora: [A("recibir"), R(4, A("llenar")), W(1.2), A("entregar")], brazo: [R(6, A("tomar"), A("poner")), A("cerrar")] };
let F = 1; const mejor = (l) => { let b = null; for (let w = 0.2; w < 7; w += 0.1) { const s = new Sim({ fab: F, mapa: linea(l), progs: { ...P, tolva: [A("soltar"), W(w)] } }).correr(TURNO); if (!b || s.ganancia > b.g) b = { g: s.ganancia, w, s }; } return b; };
for (F of [1, 2]) { let antes = 0;
for (const l of [["tolva", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta", "camion"]]) {
  const b = mejor(l); ok(b.g > antes, `${FABRICAS[F].corto}: ${l.filter((t) => t !== "cinta").join(" → ")}: $${b.g.toFixed(0)} por turno (espera ${b.w.toFixed(1)})  ${informe(b.s).consejo}`); antes = b.g;
} }
/* Dos maneras: la misma línea con una máquina o con la otra */
{ const S = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; if (S) { Object.assign(P, S["5m"], S["4m"], S["4d"], S["5f1"]); const G = (l) => (l[0] === "tolva" ? mejor(l) : { s: new Sim({ fab: F, mapa: linea(l), progs: P }).correr(TURNO), get g() { return this.s.ganancia; } }), L = ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta", "camion"];
  for (const [a, b] of [["horno", "hornoe"], ["moldeadora", "dosificadora"], ["brazo", "brazoxy"], ["tolva", "tolvas"]]) { const c = a.startsWith("horno") || a === "tolva" ? L.slice(0, 5).concat("cinta", "camion") : L, x = G(c), y = G(c.map((t) => (t === a ? b : t))); ok(y.g > 0.75 * x.g && y.g < 2 * x.g, `${a}: $${x.g.toFixed(0)}, derrames ${x.s.derrames} · ${b}: $${y.g.toFixed(0)}, derrames ${y.s.derrames}`); } } }
/* Competencia: el código da el mismo dinero al otro lado, y uno dañado o con trampas no entra */
{ const mapa = linea(["tolva", "cinta", "horno", "cinta", "camion"]), pr = { ...P, tolva: [A("soltar"), W(2.6)] }, c = await hacerCodigo("Ñandú", { 1: { mapa, niveles: {}, galpon: 0 } }, pr), x = await correrCodigo(c), s = new Sim({ mapa, progs: pr }).correr(TURNO); ok(x.quien === "Ñandú" && x.total === Math.round(s.ganancia), `código de ${c.length} letras: $${x.total}`);
  for (const [t, m] of [["fuera del galpón", [{ t: "tolva", x: 40, y: 0, d: 0 }]], ["dos en la misma casilla", [mapa[0], mapa[0]]], ["máquina inventada", [{ t: "constructor", x: 0, y: 0, d: 0 }]], ["máquina de café en la de chocolate", [{ t: "tolvas", x: 0, y: 0, d: 0 }]]]) { let e; try { await correrCodigo(await hacerCodigo("a", { 1: { mapa: m, niveles: {}, galpon: 0 } }, {})); } catch (q) { e = q; } ok(e, "no acepta " + t); } }
/* Fábrica de jugos: cada mejora deja más dinero, y separar la fruta conviene */
if (existsSync(f)) { const S = JSON.parse(readFileSync(f, "utf8")), pr = { ...P, tolvas: S["5f1"].tolvas, clasificadora: S["6d"].clasificadora, camara: [A("separar")], tanque: S["7m"].tanque, brazoxy: S["4m"].brazoxy, robot: S["8e"].robot }; let antes = 0;
  const hacer = (l, fin) => { let x = 0; const m = []; const p = (t, x1, y = 5, d = 0) => m.push({ id: m.length, t, x: x1, y, d }); for (const t of l) { p(t, x); if (t === "clasificadora" || t === "camara") { p("camion", x, 6); p("camion", x, 4); } x++; } if (fin === "robot") { p("robot", x); for (let i = 1; i < 4; i++) p("linea", x + i); p("muelle", x + 4); } else p("camion", x); return new Sim({ mapa: m, progs: pr, fab: 3 }).correr(TURNO); }, B = ["tolvas", "cinta"], C = [...B, "clasificadora", "cinta"];
  const M = { "solo mangos": hacer(B), "exprimir sin separar": hacer([...B, "molino", "cinta"]), "separar y exprimir": hacer([...C, "molino", "cinta"]), "con embotelladora": hacer([...C, "molino", "cinta", "moldeadora", "cinta"]), "con brazo": hacer([...C, "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta"]), "con robot al supermercado": hacer([...C, "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta"], "robot") };
  for (const [n, q] of Object.entries(M)) { ok(q.ganancia > antes, `Jugos, ${n}: $${q.ganancia.toFixed(0)}  ${informe(q).consejo}`); antes = q.ganancia; }
  const t = hacer([...C, "molino", "cinta", "tanque", "cinta", "brazo", "cinta"]), k = hacer([...B, "camara", "cinta", "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta"]); ok(t.ganancia > 0.9 * M["con brazo"].ganancia, `tanque: $${t.ganancia.toFixed(0)}`); ok(k.ganancia > 0.8 * M["con brazo"].ganancia, `cámara: $${k.ganancia.toFixed(0)}`); }
/* Las frutas: mientras más trabajo da una, más paga; la mesa rinde más que la peladora, y el helado de Salcedo más que cualquiera */
if (existsSync(f)) {
  const S = JSON.parse(readFileSync(f, "utf8")), da = (...l) => l.flatMap((fr) => [{ a: "soltar", fr }, { a: "hasta", s: "cinta", op: "=", n: 0 }]), pr = { ...P, ...S["15e"], peladora: [A("preparar")], paletizador: [R(4, A("apilar")), A("entregar")] };
  const H = (l, ...q) => new Sim({ mapa: linea(["tolvas", "cinta", ...l, "camion"]), progs: { ...pr, tolvas: da(...q) }, fab: 4 }).correr(TURNO), F4 = ["mora", "mango", "pina", "guana"], M = ["molino", "cinta"], C = [...M, "moldeadora", "cinta"], T4 = ["brazo", "cinta", "paletizador", "cinta"];
  for (const [n, l] of [["mezcla", M], ["paletas", C], ["tarimas", [...C, ...T4]]]) {
    let antes = H(l, "coco").ganancia; for (const k of F4) { const g = H(["meson", "cinta", ...l], k).ganancia, a = H(["peladora", "cinta", ...l], k).ganancia; ok(g > antes && a < g, `${n} de ${k}: mesa $${g.toFixed(0)}, peladora $${a.toFixed(0)}`); antes = g; }
    if (n !== "mezcla") { const s = H(["meson", "cinta", ...M, "capas", "cinta", ...(n === "tarimas" ? T4 : [])], ...F4); ok(s.ganancia > antes && !s.avisos.length, `${n} de Salcedo: $${s.ganancia.toFixed(0)}`); ok(Math.abs(Object.values(s.porFruta).reduce((a, b) => a + b, 0) - s.gastos) < 1e-6, "lo gastado por fruta cuadra con el total"); }
  }
  const s = H(["molino", "cinta"], "guana"); ok(s.ventas.every((v) => v.e === "fruta") && /pasó de largo/.test(s.avisos[0].txt), "el mezclador no acepta fruta entera");
  const l = limpiar([{ a: "soltar", fr: "pina" }, { a: "soltar", fr: "constructor" }], "tolvas"); ok(JSON.stringify(l) === '[{"a":"soltar","fr":"pina"},{"a":"soltar"}]', "limpiar deja solo frutas que existen");
  const c = codigoDe("meson", S["14m"].meson).map((q) => q.t).join("\n"); ok(c.includes("if (meson.fruta() == MANGO) {") && c.includes("PINA = 3"), "el código nombra las frutas");
  const z = ["meson", "cinta", "molino", "cinta", "capas"], x = await correrCodigo(await hacerCodigo("Ana", { 4: { mapa: linea(["tolvas", "cinta", ...z, "camion"]), niveles: {}, galpon: 0 } }, pr)); ok(x.fab[4] === Math.round(H(z, ...F4).ganancia), `la competencia cuenta igual las frutas: $${x.fab[4]}`);
}
/* Fábrica de helados: cada mejora deja más dinero */
if (existsSync(f)) { const S = JSON.parse(readFileSync(f, "utf8")), pr = { ...P, tolvas: S["5f1"].tolvas, ...S["12e"], ...S["10m"], paletizador: [R(4, A("apilar")), A("entregar")] }, B = ["tolvas", "cinta"], M = [...B, "molino", "cinta"], C = [...M, "moldeadora", "cinta"], K = [...C, "brazo", "cinta"], H = (l) => new Sim({ mapa: linea([...l, "camion"]), progs: pr, fab: 4 }).correr(TURNO); let antes = 0;
  for (const [n, l] of [["solo coco", B], ["con mezclador", M], ["con paletera", C], ["con brazo", K], ["con paletizador", [...K, "paletizador", "cinta"]]]) { const q = H(l); ok(q.ganancia > antes, `Helados, ${n}: $${q.ganancia.toFixed(0)}  ${informe(q).consejo}`); antes = q.ganancia; }
  for (const [n, l] of [["brazo por ángulos", [...K, "brazoang", "cinta"]], ["congelador", [...M, "congelador", "cinta", "brazo", "cinta", "paletizador", "cinta"]]]) { const q = H(l); ok(q.ganancia > 0.9 * antes, `${n}: $${q.ganancia.toFixed(0)}, averías ${q.m.filter((m) => m.falla).length}`); } }
{ const s = new Sim({ mapa: linea(["tolva", "cinta", "camion"]), progs: { tolva: [{ a: "mio", f: "eterno", c: [{ a: "usar", f: "eterno", x: 1, y: 1 }] }, { a: "usar", f: "eterno", x: 1, y: 1 }] } }).correr(2); ok(/nunca termina/.test(s.m[0].falla), "un bloque que se llama a sí mismo se detiene y avisa"); }
{ const l = limpiar([{ a: "mio", f: "2 a<b>ñ", c: [{ a: "soltar" }, { a: "mio", f: "z", c: [] }] }, { a: "si", s: "senal", op: "=", n: 1, j: "y", s2: "constructor", op2: "<", n2: 1, c: [], d: [] }, { a: "lee", v: "x", s: "kboton", n: 9 }], "tolva"); ok(JSON.stringify(l) === '[{"a":"mio","f":"abñ","c":[{"a":"soltar"}]},{"a":"si","s":"senal","op":"=","n":1,"c":[],"d":[]}]', "limpiar quita lo que no existe: " + JSON.stringify(l)); }
{ const c = codigoDe("tolva", [{ a: "mio", f: "año", c: [{ a: "soltar" }] }, { a: "usar", f: "año", x: 1, y: 2 }, { a: "hasta", s: "kboton", op: "=", n: 1, j: "o", s2: "senal", op2: ">", n2: 0 }]).map((q) => q.t).join("\n"); ok(c.includes("void ano(int x, int y) {") && c.includes("ano(1, 2);") && c.includes("while (!((digitalRead(4) == LOW) == 1 || senal > 0))") && c.includes("int senal = 0;"), "código con funciones, señal y ||"); }
{ const a = new Sim({ mapa: linea(["tolva", "cinta", "horno", "cinta", "camion"]), progs: { ...P, tolva: [A("soltar"), W(1)] } }).correr(TURNO), b = new Sim({ mapa: linea(["tolva", "cinta", "horno", "cinta", "camion"]), progs: { ...P, tolva: [A("soltar"), W(1)] } }).correr(TURNO); ok(a.ganancia === b.ganancia && a.derrames > 0, `el mismo programa da siempre lo mismo ($${a.ganancia}); soltar rápido derrama ${a.derrames}`); }
{ const s = new Sim({ mapa: linea(["tolva", "cinta", "camion"]), progs: { tolva: [R(3)] } }).correr(5); ok(s.t > 4.9, "un repetir vacío no traba el juego"); }
/* Juguetes: la figura más trabajosa paga más, dibujarla rinde más que troquelarla, y seguir la hoja vale la pena */
{ const S5 = existsSync(new URL("./soluciones.json", import.meta.url)) && JSON.parse(readFileSync(new URL("./soluciones.json", import.meta.url)));
  const corta = (k) => { const [x, y] = FIGURAS[k].ini; return [A("recibir"), { a: "ir", x, y }, ...FIGURAS[k].m.map(([dx, dy]) => ({ a: "cortar", dx, dy })), A("entregar")]; };
  for (const k of Object.keys(FIGURAS)) { const f = FIGURAS[k], t = f.m.reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]); ok(t[0] === 0 && t[1] === 0, `el plano de ${f.nombre} se cierra`); const al = f.m.map(([a, b], i) => { let [x, y] = f.ini; for (let j = 0; j < i; j++) { x += f.m[j][0]; y += f.m[j][1]; } return [x + a, y + b, -a, -b]; }); const r = reconocer(al.reverse()); ok(r.fr === k && r.p === 1, `${f.nombre} cortada al revés también vale`); }
  const c2 = reconocer([[2, 1, 2, 0], [4, 1, 2, 0], [6, 1, 0, 4], [6, 5, -4, 0], [2, 5, 0, -4]]); ok(c2.fr === "cubo" && c2.p === 1, "un lado cortado en dos partes es el mismo cubo"); ok(reconocer([[0, 0, 1, 0]]).p < 0.6, "un corte suelto no es una figura");
  if (S5) { const H = (l, p) => new Sim({ fab: 5, mapa: linea(["tolvas", "cinta", ...l, "cinta", "camion"].map((t, i, q) => (i === q.length - 1 && l.hoja ? "ventanilla" : t))), progs: { ...S5["19e"], ventilador: [A("secar")], ...p } }).correr(TURNO), Z = ["cinta", "pintadora", "cinta", "hornop", "cinta", "brazoxy", "cinta", "brazoang"], v = (l) => Object.assign(l, { hoja: true });
    let antes = 0; for (const k of Object.keys(FIGURAS)) { const a = H(v(["cortadora", ...Z]), { cortadora: corta(k) }).ganancia, b = H(v(["troqueladora", ...Z]), { troqueladora: [{ a: "troquelar", fg: k }] }).ganancia, c = H(["cortadora", ...Z], { cortadora: corta(k) }).ganancia; ok(a > antes && b < a && c < a, `Juguetes, ${k}: cortadora $${a.toFixed(0)}, troqueladora $${b.toFixed(0)}, sin ventanilla $${c.toFixed(0)}`); antes = a; }
    const a = H(v(["cortadora", "cinta", "pintadora", "cinta", "hornop"]), { cortadora: corta("cubo") }).ganancia, b = H(v(["cortadora", "cinta", "pintadora", "cinta", "ventilador"]), { cortadora: corta("cubo") }).ganancia; ok(a > b, `horno de pintura $${a.toFixed(0)}, ventilador $${b.toFixed(0)}`); }
}
{ const mapa = []; for (let y = 0; y < 11; y++) linea(["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta", "cinta", "cinta", "cinta", "cinta", "cinta", "camion"]).forEach((m) => mapa.push({ ...m, id: m.id + "_" + y, y })); const s = new Sim({ mapa, progs: { ...P, tolva: [A("soltar"), W(3)] } }), t = performance.now(); s.correr(TURNO); const ms = performance.now() - t; ok(ms / (TURNO * 20) < 0.5, `galpón lleno (${mapa.length} módulos): ${(ms / (TURNO * 20)).toFixed(3)} ms por turno del código maestro`); }
console.log(mal ? `\n${mal} fallos` : "\n0 fallos"); process.exit(mal ? 1 : 0);
