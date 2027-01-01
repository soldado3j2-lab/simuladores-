/* Todos los robots con sus controles y sus retos. Para agregar otro: su cuerpo, sus retos y su vista (robots3d.js). */
import { SERVOS, Cuerpo } from "./cuerpo.js"; import { S_RODO, Rodo, S_COLI, Colibri, S_ORU, Oruga } from "./cuerpos.js"; import { RETOS as H } from "./retos.js"; import { EN_EQUIPO } from "./equipo.js"; import { Sim, SimEquipo } from "./sim.js"; import { DE_RODO, DE_COLIBRI, DE_ORUGA } from "./retosChicos.js";
const libre = (id, que, pista) => ({ id, n: "Modo libre", que, aprende: "Tienes todos los bloques. Inventa.", pista, bloques: ["ir", "espera", "rep", "siempre"], sen: [], escena: "libre" });
export const ROBOTS = [
  { id: "rodo", n: "Rodo", tipo: "Rueda y carga cosas", S: S_RODO, cuerpo: () => new Rodo(), retos: [...DE_RODO, libre("rodoLibre", "Inventa una coreografía sobre ruedas.", "Prueba girar y avanzar a la vez.")] },
  { id: "colibri", n: "Colibrí", tipo: "Vuela", S: S_COLI, cuerpo: () => new Colibri(), retos: [...DE_COLIBRI, libre("coliLibre", "Inventa un show aéreo.", "Con «por siempre», el vuelo se repite sin parar.")] },
  { id: "oruga", n: "Oruga", tipo: "Se arrastra", S: S_ORU, cuerpo: () => new Oruga(), retos: [...DE_ORUGA, libre("oruLibre", "Inventa otra forma de avanzar, o que vaya para atrás.", "Para ir hacia atrás, cambia qué ventosa se pega.")] },
  { id: "humanoide", n: "Humanoide", tipo: "Camina y tiene 16 servos", S: SERVOS, cuerpo: () => new Cuerpo(), retos: H },
];
for (const R of ROBOTS) { R.lista = Object.keys(R.S); R.inicio = () => Object.fromEntries(R.lista.map((k) => [k, R.S[k].ini])); R.tope = (k, v) => Math.min(R.S[k].max, Math.max(R.S[k].min, v)); R.limpiar = (p) => Object.fromEntries(R.lista.map((k) => [k, Number.isFinite(p?.[k]) ? Math.round(R.tope(k, p[k])) : R.S[k].ini])); for (const r of R.retos) r.robot = R; }
/* Los retos en equipo son una sección más. sale: dónde empieza cada robot, si no es en el centro */
export const EQUIPO = { id: "equipo", n: "En equipo", tipo: "Varios robots que se avisan", retos: EN_EQUIPO }, SECCIONES = [...ROBOTS, EQUIPO]; for (const S of SECCIONES) for (const r of S.retos) { r.seccion = S; r.pose = (R) => ({ ...R.inicio(), ...r.sale?.[R.id] }); }
for (const r of EN_EQUIPO) { r.equipo = r.con.map((id) => ROBOTS.find((R) => R.id === id)); r.robot = r.equipo[0]; r.sen = []; }
export const corrida = (r, trabajo, azar) => (r.equipo ? new SimEquipo(r, trabajo, azar) : new Sim(r, trabajo.prog || [], trabajo.poses || [], azar));
export const RETOS = SECCIONES.flatMap((R) => R.retos), retoDe = (id) => RETOS.find((r) => r.id === id);
