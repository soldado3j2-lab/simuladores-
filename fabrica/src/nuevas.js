/* Las fábricas 8, 9 y 10. Cada una vive en su archivo; aquí se juntan para que el resto del juego las trate igual.
   Para agregar otra: su archivo con ETAPAS, MOD, SAL, LLEGA, inicio, producto, fisica, sensor y acciones, y una línea en NUEVAS */
import * as rosas from "./rosas.js"; import * as vidrio from "./vidrio.js"; import * as autos from "./autos.js";
export const NUEVAS = { 8: rosas, 9: vidrio, 10: autos };
/* La máquina que trae la materia prima de cada fábrica, el bloque con que la suelta y cómo se llama lo que se vende suelto */
export const FUENTE = { 7: ["cisterna", "bombear"], 8: ["carril", "mandar"], 9: ["crisol", "gota"], 10: ["chasis", "mandar"] }, fuenteDe = (fab) => FUENTE[fab]?.[0] || "tolvas";
const junta = (f) => Object.assign({}, ...Object.values(NUEVAS).map(f));
export const MOD_NUEVAS = junta((q) => q.MOD); for (const [f, q] of Object.entries(NUEVAS)) for (const m of Object.values(q.MOD)) { m.fab = +f; m.no = [8, 9, 10].filter((k) => k !== +f); }
export const NIVEL_NUEVAS = junta((q) => q.NIVEL), SAL_NUEVAS = junta((q) => q.SAL), LLEGA_NUEVAS = junta((q) => q.LLEGA), PARES_NUEVOS = Object.values(NUEVAS).flatMap((q) => q.PARES || []);
export const nuevaDe = (t) => NUEVAS[MOD_NUEVAS[t]?.fab];
/* Las figuras que se piden y se pagan distinto: ramos, formas de vidrio y modelos de carro */
export const FIGURA = { 8: rosas.RAMOS, 9: vidrio.FORMAS, 10: Object.fromEntries(Object.values(autos.MODELOS).map((q) => [q.id, q])) };
export const UNIDAD = { 6: "lata", 7: "funda", 8: "ramo", 9: "pieza", 10: "carro" };
const dice = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
/* Suelta un producto en la cinta, y si está ocupada se pierde */
function* suelta(s, m, o, act, t, que) { m.saca = dibujo(o); yield* s.hacer(m, t, act); s.gastos += s.costo; if (!s.meter(s.frente(m), o, m.d)) { s.derrames++; s.avisar(m, s.frente(m) ? `Se perdió ${que}: la cinta todavía estaba ocupada.` : `Se perdió ${que}: la salida no apunta a una cinta.`); } }
export const accionesNuevas = (falla) => junta((q) => q.acciones(falla, { suelta, dice }));
/* Con qué dibujo se ve: la etapa y su retrato, que alcanza para armarlo en 3D (color, forma y dónde va cada rosa) */
export const dibujo = (o) => `${o.e}~${o.pinta}${o.col ? ":" + o.col : ""}`;
