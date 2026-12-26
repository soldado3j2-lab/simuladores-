/* Pruebas sin pantalla: cada ejercicio se gana con su solución y no con lo que trae puesto; economía y velocidad.  node prueba-logica.mjs */
import { existsSync, readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { Sim, informe, contar } from "./src/sim.js";
import { PASOS } from "./src/lecciones.js";
import { evaluar } from "./src/evaluar.js";
import { TURNO } from "./src/datos.js";
let mal = 0; const ok = (c, t) => { if (!c) mal++; console.log((c ? "  ok  " : "FALLA ") + t); };
const jugar = (p, progs) => { const s = new Sim({ mapa: p.mapa, progs }); let r; do { s.paso(); r = evaluar(p, s); } while (r.gano === null); return { ...r, s }; };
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
const mejor = (l) => { let b = null; for (let w = 0.2; w < 7; w += 0.1) { const s = new Sim({ mapa: linea(l), progs: { ...P, tolva: [A("soltar"), W(w)] } }).correr(TURNO); if (!b || s.ganancia > b.g) b = { g: s.ganancia, w, s }; } return b; };
let antes = 0;
for (const l of [["tolva", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "camion"], ["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta", "camion"]]) {
  const b = mejor(l); ok(b.g > antes, `${l.filter((t) => t !== "cinta").join(" → ")}: $${b.g.toFixed(0)} por turno (espera ${b.w.toFixed(1)})  ${informe(b.s).consejo}`); antes = b.g;
}
{ const a = new Sim({ mapa: linea(["tolva", "cinta", "horno", "cinta", "camion"]), progs: { ...P, tolva: [A("soltar"), W(1)] } }).correr(TURNO), b = new Sim({ mapa: linea(["tolva", "cinta", "horno", "cinta", "camion"]), progs: { ...P, tolva: [A("soltar"), W(1)] } }).correr(TURNO); ok(a.ganancia === b.ganancia && a.derrames > 0, `el mismo programa da siempre lo mismo ($${a.ganancia}); soltar rápido derrama ${a.derrames}`); }
{ const s = new Sim({ mapa: linea(["tolva", "cinta", "camion"]), progs: { tolva: [R(3)] } }).correr(5); ok(s.t > 4.9, "un repetir vacío no traba el juego"); }
{ const mapa = []; for (let y = 0; y < 11; y++) linea(["tolva", "cinta", "horno", "cinta", "molino", "cinta", "moldeadora", "cinta", "brazo", "cinta", "cinta", "cinta", "cinta", "cinta", "cinta", "camion"]).forEach((m) => mapa.push({ ...m, id: m.id + "_" + y, y })); const s = new Sim({ mapa, progs: { ...P, tolva: [A("soltar"), W(3)] } }), t = performance.now(); s.correr(TURNO); const ms = performance.now() - t; ok(ms / (TURNO * 20) < 0.5, `galpón lleno (${mapa.length} módulos): ${(ms / (TURNO * 20)).toFixed(3)} ms por turno del código maestro`); }
console.log(mal ? `\n${mal} fallos` : "\n0 fallos"); process.exit(mal ? 1 : 0);
