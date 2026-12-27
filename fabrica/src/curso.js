/* Competencia del curso: cada alumno copia el código de sus fábricas; el juego corre un turno de cada una y arma la tabla.
   Como la simulación no tiene azar, el resultado lo da el código maestro y no lo que el alumno diga. */
import { Sim, limpiar } from "./sim.js";
import { FABRICAS, MODULOS, GALPON, PRECIO_NIVEL, TURNO, vale, programables } from "./datos.js";
const MARCA = "FAB1.", entero = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const pasar = async (datos, C) => new Uint8Array(await new Response(new Blob([datos]).stream().pipeThrough(C)).arrayBuffer());
export async function hacerCodigo(quien, fabs, progs, pro = {}) {
  const f = {}; for (const [k, q] of Object.entries(fabs)) if (q) f[k] = { m: q.mapa.map((m) => [m.t, m.x, m.y, m.d]), n: q.niveles, g: q.galpon };
  const b = await pasar(new TextEncoder().encode(JSON.stringify({ q: quien, f, p: progs, ...(Object.keys(pro).length ? { a: pro } : {}) })), new CompressionStream("deflate-raw")); let t = ""; for (const c of b) t += String.fromCharCode(c); return MARCA + btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export async function correrCodigo(txt) {
  if (!txt.startsWith(MARCA) || txt.length > 60000) throw new Error("no es un código de esta fábrica");
  const crudo = Uint8Array.from(atob(txt.slice(MARCA.length).replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), d = JSON.parse(new TextDecoder().decode(await pasar(crudo, new DecompressionStream("deflate-raw"))));
  const progs = Object.fromEntries(programables.map((t) => [t, limpiar(d.p && d.p[t], t)])), a = Object.fromEntries(Object.keys(d.a || {}).filter((t) => Object.hasOwn(MODULOS, t) && MODULOS[t].pro).map((t) => [t, limpiar(d.a[t], t)])), r = { quien: String(d.q || "Sin nombre").slice(0, 40), total: 0, inversion: 0, fab: {} };
  for (const k of Object.keys(FABRICAS)) {
    const q = d.f && d.f[k]; if (!q) continue; const G = GALPON[q.g], visto = new Set(); if (!G || !Array.isArray(q.m)) throw new Error("está dañado");
    const mapa = q.m.map(([t, x, y, dir], i) => { if (!Object.hasOwn(MODULOS, t) || !vale(t, +k) || !entero(x, 0, G.w - 1) || !entero(y, 0, G.h - 1) || !entero(dir, 0, 3) || visto.has(x + "," + y)) throw new Error("está dañado"); visto.add(x + "," + y); return { id: i, t, x, y, d: dir }; });
    const niveles = {}; for (const t of Object.keys(PRECIO_NIVEL)) if (entero(q.n && q.n[t], 0, 2)) { niveles[t] = q.n[t]; for (let i = 0; i < q.n[t]; i++) r.inversion += PRECIO_NIVEL[t][i]; }
    r.inversion += mapa.reduce((s, m) => s + MODULOS[m.t].precio, 0) + GALPON.slice(0, q.g + 1).reduce((s, g) => s + g.precio, 0); const s = new Sim({ mapa, progs: k === "6" ? { ...progs, ...a } : progs, pros: k === "6" ? a : {}, niveles, fab: +k }).correr(TURNO); r.fab[k] = Math.round(s.ganancia); r.total += Math.max(0, r.fab[k]);
  }
  return r;
}
