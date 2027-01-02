/* El camino: qué lección pide cada misión, qué se abre después de qué y qué sigue. G.hechas dice lo que ya ganó el alumno.
   Con index.html#todo se abre todo (para el profesor). */
import { MISIONES } from "./misiones.js"; import { LECCIONES, ACTIVIDADES } from "./academia.js";
const PIDE = { banda: 2, brazo: 2, aviso: 5, turno: 5, falla: 8, libre: 7, res1: 5, res2: 5, res3: 5, res4: 6, res5: 6 };
/* Antes de empezar un grupo hay que haber ganado esta misión */
const ANTES = { bosque: "res6", rio: "res6", mar: "res6", volcan: "res6", ladera: "res6", campo: "res6", agua: "turno", paquetes: "agua5", banano: "paq3", autos: "ban5", bodega: "aut6" };
export const pide = (m) => PIDE[m.id] || (m.falla ? 8 : /^(agua|paquetes)$/.test(m.planta) ? 6 : 7), deGrupo = (g) => MISIONES.filter((m) => (m.planta || "") === g);
export const pasada = (n, H) => n < 1 || LECCIONES[n - 1].act.every((a) => !/facil|medio/.test(a.tipo) || H[a.id]);
/* Qué falta para entrar: "" si ya está abierta */
export function falta(m, H) {
  if (H[m.id]) return ""; if (m.lec) return pasada(m.lec - 1, H) ? "" : `la lección ${m.lec - 1}`; const L = deGrupo(m.planta || ""), i = L.indexOf(m), a = i ? L[i - 1].id : ANTES[m.planta], q = MISIONES.find((x) => x.id === a);
  for (let n = 1; n <= pide(m); n++) if (!pasada(n, H)) return `la lección ${pide(m)}`; return q && !H[a] ? `«${q.nombre}»` : "";
}
const g = (k) => deGrupo(k).map((m) => m.id);
export const RUTA = [1, 2, "banda", "brazo", 3, 4, 5, "aviso", "turno", "res1", "res2", "res3", 6, "res4", "res5", 7, "res6", "res7", 8, "falla", "res8", "libre", ...["bosque", "rio", "mar", "volcan", "ladera", "campo", "agua", "paquetes", "banano", "autos", "bodega"].flatMap(g)];
/* Lo primero del camino que todavía no gana: { lec } o { m } */
export const sigue = (H) => { const x = RUTA.find((x) => (typeof x === "number" ? !pasada(x, H) : !H[x])); return typeof x === "number" ? { lec: x } : { m: MISIONES.find((m) => m.id === (x || RUTA.at(-1))) }; };
export const buscar = (id) => ACTIVIDADES.find((a) => a.id === id) || MISIONES.find((m) => m.id === id);
