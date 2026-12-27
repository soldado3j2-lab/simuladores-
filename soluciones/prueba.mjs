/* Abre cada ejercicio de dist/ como lo hace la página y revisa que la solución quede puesta y, donde se puede acelerar, que gane.   node soluciones/prueba.mjs [juego] [parte/partes] */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { readFileSync } from "node:fs";
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const D = new URL("dist/", import.meta.url), L = JSON.parse(readFileSync(new URL("lista.json", D))), solo = process.argv[2], [parte, partes] = (process.argv[3] || "0/1").split("/").map(Number);
/* Cada una devuelve "" si está bien o la razón */
const REV = {
  code: (id) => { SOLU.abrir(id); const q = SOLU.busca(id); if (level.id !== q.l.id || GAME !== q.g) return "no abrió"; const n = JSON.stringify([robotOf(), store.code[level.id]]).split('"type"').length - 1; return n ? "" : "sin bloques"; },
  kipu: async (id) => { SOLU.abrir(id); if (L.id !== id || JSON.stringify(PR) !== JSON.stringify(L.sol)) return "sin la solución"; if (L.modo !== "tecla") { const m = L.v.map((v, i) => simular(L, PR, i).r).filter((r) => r !== "win"); return m.join(); }
    const g = ganar; let gano = false; ganar = function () { const u = VI === L.v.length - 1; g(); if (u) gano = true; }; SOLU.jugar(); for (let i = 0; i < 60 * 240 && !gano; i++) tic(DT); ganar = g; $("win").hidden = true; return gano ? "" : "no ganó jugando sola (camino " + (VI + 1) + " de " + L.v.length + ")"; },
  taller: async (id) => { SOLU.abrir(id); if (id === "energia") return $("#dlg").open ? "" : "no se cumple"; const m = mis; if (["carrera", "combate"].includes(id)) { if (porQueNo(id === "combate" ? deSumo(mio) : mio).length) return "el robot no puede competir: " + porQueNo(mio); if (id === "combate") { const g = RIVALES_S.map((r) => pelear(deSumo(mio), r).gana === 0); return g.some(Boolean) ? "" : "no le gana a nadie"; } const T = [mio, ...EJEMPLOS_R].map((r) => { const c = new Corredor(r, pistaLista(idPista)); while (!c.fin) c.paso(); return c.fin === "llego" ? c.t : Infinity; }); return T.slice(1).some((x) => T[0] < x) ? "" : "no le gana a nadie"; }
    if (m.lec) { const f = correEn(robotAct(), m.campos[0]); if (f.fin !== "llego") return f.fin; const x = faltaEjercicio(m, robotAct(), f.t); return x ? x.t : ""; }
    const r = robotAct(); if (faltaEnMision(m, r.prog)) return "falta en la misión"; const pl = pistaLista(m.campo); let c; if (pl.sumo) { c = new Combate([deSumo(mio)], pl.sumo); while (!c.fin) c.paso(); c = c.L[0]; } else { c = new Corredor(r, pl); while (!c.fin) c.paso(); } return c.fin === "llego" ? "" : c.fin; },
  granja: async (id) => { SOLU.abrir(id); if (M.id !== id) return "no abrió"; if (!["setup", "loop", "fun", "dos"].some((k) => (prog[k] || []).length)) return "sin bloques"; rapido = true; await iniciar(); rapido = false; if (id === "u4e") { if ($("#bSol").textContent !== "Ver la segunda parte") return "sin segunda parte"; $("#bSol").click(); rapido = true; await iniciar(); rapido = false; }
    return !$("#gano").hidden || !$("#preg").hidden || acabada ? "" : $("#msg").innerText; },
  fabrica: async (id) => { SOLU.abrir(id); const f = __fabrica; if (f.paso.id !== id) return "no abrió"; return /cargada/.test(document.body.innerText) ? "" : "sin la solución"; },
};
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); let mal = 0;
for (const j of solo ? [solo] : Object.keys(REV)) {
  const p = await b.newPage({ viewport: { width: 900, height: 600 } }); let n = 0, err = []; p.on("pageerror", (e) => err.push(e.message)); await p.goto(new URL(j + ".html", D).href); await p.waitForFunction("window.SOLU"); await p.waitForTimeout(800);
  await p.exposeFunction("dichoMal", (id, r) => { mal++; console.log("FALLA", j, id, r); }); const ids = L[j].map((q) => q.id).filter((_, i) => i % partes === parte);
  if (j === "fabrica") await p.evaluate(() => { const W = __fabrica.W, f = W.cuadro; let n = 0; W.cuadro = (...a) => { if (n++ % 30 === 0) f.apply(W, a); }; W.fijarCalidad(3); }); // se revisa el juego, no la imagen
  await p.evaluate("window.REV = " + REV[j].toString());
  for (const id of ids) { const r = await Promise.race([p.evaluate((id) => Promise.resolve().then(() => REV(id)).catch((e) => "error: " + e.message), id), new Promise((r) => setTimeout(() => r("no termina en 40 s"), 40000))]); n++; if (r || err.length) { mal++; console.log("FALLA", j, id, r, err.splice(0).slice(0, 2).join(" | ")); } }
  console.log(j, n, "revisados"); await p.close();
}
await b.close(); console.log(mal ? mal + " fallas" : "0 fallas"); process.exit(mal ? 1 : 0);
