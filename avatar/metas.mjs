/* Qué hay que hacer para terminar cada juego → src/metas.js. Sale de los juegos ya armados: correr cuando cambien sus niveles y después build.mjs.   node metas.mjs [--revisa] */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { readFileSync, writeFileSync } from "node:fs";
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const { ZONAS, esOpcional } = await import("../fabrica/src/lecciones.js"), { MISIONES } = await import("../planta-robots/src/misiones.js"), { PLANTAS } = await import("../planta-robots/src/plantas.js");
const b = await pw.chromium.launch(), de = async (f, g) => { const p = await b.newPage(); await p.addInitScript(() => { window.requestAnimationFrame = () => 0; window.COLEGIOS_PRUEBA = []; }); await p.goto(new URL("../" + f, import.meta.url).href); return p.evaluate(g); };
/* todas: hay que tener una de cada grupo · basta: con una de estas ya cuenta como terminado */
const [code, taller, kipu, granja] = await Promise.all([
  de("aprende-a-programar/dist/aprende-a-programar.html", () => ["b1", "b2", "b3", "b4", "b5", "b6", "nj", "kj"].map((k) => { if (!GL().some((x) => x.id === k)) throw new Error("Falta el jefe " + k); return [k]; })),
  de("taller-robots/dist/taller-robots.html", () => MISIONES.map((m) => [m.id])),
  de("kipu-ecuador/dist/kipu-ecuador.html", () => NIVELES.map((l) => [l.id, ...(OTRAS[l.id] || []).map((q) => q.id)])),
  de("granja-drones/granja-drones.html", () => UNIDADES.flatMap((u) => u.ejercicios.filter((q) => q.nivel === "facil" || q.nivel === "media").map((q) => [q.id]))),
]); await b.close();
const i24 = ZONAS.findIndex((z) => z.n === 24), pasos = (L) => L.flatMap((z) => z.pasos.filter((p) => !esOpcional(p)).map((p) => p.id));
const equipos = Object.keys(PLANTAS).filter((k) => PLANTAS[k].equipo).map((k) => MISIONES.filter((m) => m.planta === k && m.todo).map((m) => m.id)), M = { code: { todas: code }, taller: { todas: taller }, kipu: { todas: kipu }, granja: { todas: granja }, fabrica: { todas: pasos(ZONAS.slice(0, i24 + 1)).map((x) => [x]), basta: pasos(ZONAS.slice(i24 + 1)) }, planta: { todas: equipos } };
for (const k in M) { if (!M[k].todas.length || M[k].todas.some((g) => !g.length || g.some((x) => !x))) throw new Error("Metas incompletas en " + k); console.log(k, M[k].todas.length); }
const js = `/* GENERADO por metas.mjs: no lo edites a mano */\nexport const METAS = ${JSON.stringify(M)};\n`, sale = new URL("src/metas.js", import.meta.url);
if (process.argv[2] === "--revisa") { const si = readFileSync(sale, "utf8") === js; console.log(si ? "Al día" : "Los juegos cambiaron: corre metas.mjs y build.mjs"); process.exit(si ? 0 : 1); } writeFileSync(sale, js);
