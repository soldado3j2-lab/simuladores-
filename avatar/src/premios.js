/* Piezas que se ganan: una por cada juego terminado. El avance se lee de lo que cada juego guarda en esta PC; con cuenta, solo cuenta lo del grupo.
   clave: dónde guarda sin cuenta · grupo: con cuenta, seguido del código del grupo · tiene: las actividades logradas */
import { METAS } from "./metas.js";
const llaves = (o) => (o && typeof o === "object" ? Object.keys(o).filter((k) => o[k]) : []), lista = (x) => (Array.isArray(x) ? x : []);
export const JUEGOS = {
  code: { n: "Code Island", que: "Vence a los 8 jefes", clave: "robomisiones_v1", grupo: "robomisiones_g_", tiene: (d) => llaves(d.done) },
  granja: { n: "Granja de drones", que: "Gana el diploma del curso", clave: "granjaDrones.v2", grupo: "granjaDrones.v2_g_", tiene: (d) => lista(d.ganadas) },
  taller: { n: "Taller de Robots 3D", que: "Completa las misiones", clave: "tallerRobots_v1", grupo: "tallerRobots_g_", tiene: (d) => lista((d.av || {}).hechas) },
  kipu: { n: "Kipu por el Ecuador", que: "Pasen todas las provincias", clave: "kipuecuador_v1", grupo: "kipuecuador_v1_g_", tiene: (d) => llaves(d.est) },
  fabrica: { n: "Fábricas 3D", que: "Gana el diploma de automatización", clave: "fabricaChocolate.v1", grupo: "fabricaChocolate.v1_g_", tiene: (d) => llaves(d.hechos) },
  planta: { n: "Equipos de Robots", que: "Programa los equipos completos", clave: "planta-robots", grupo: "planta-robots_g_", tiene: (d) => llaves(d.hechas) },
};
export function avance(j, grupo) {
  const J = JUEGOS[j], M = METAS[j], total = M.todas.length; let d = null; try { d = JSON.parse(localStorage.getItem(grupo ? J.grupo + grupo : J.clave)); } catch { /* dañado */ }
  if (!d || typeof d !== "object") return { van: 0, total }; let T; try { T = new Set(J.tiene(d)); } catch { return { van: 0, total }; } if ((M.basta || []).some((x) => T.has(x))) return { van: total, total }; return { van: M.todas.filter((g) => g.some((x) => T.has(x))).length, total };
}
export const nuevos = (tengo, grupo) => Object.keys(JUEGOS).filter((j) => { if (tengo.includes(j)) return false; const a = avance(j, grupo); return a.van >= a.total; });
