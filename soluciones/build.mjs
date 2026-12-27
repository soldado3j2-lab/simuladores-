/* Arma la página «Soluciones» del profesor en dist/: todos los juegos con cada ejercicio resuelto.   node soluciones/build.mjs
   Es privada: dist/ no se sube a GitHub. Necesita los archivos privados del profesor:
     taller-robots/tests/soluciones.js y soluciones-aprende.js · granja-drones/soluciones.json · fabrica/soluciones.json
   y las fuentes de Kipu, que están en otra rama (KIPU=carpeta para usar otra copia). */
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { createRequire } from "node:module";
const R = new URL("..", import.meta.url).pathname, AQUI = join(R, "soluciones"), D = join(AQUI, "dist"), lee = (f) => readFileSync(join(R, f), "utf8"), corre = (c, a, cwd = R) => execFileSync(c, a, { cwd, stdio: ["ignore", "ignore", "inherit"], maxBuffer: 1e9 });
for (const f of ["taller-robots/tests/soluciones.js", "taller-robots/tests/soluciones-aprende.js", "granja-drones/soluciones.json", "fabrica/soluciones.json"]) if (!existsSync(join(R, f))) { console.error("Falta " + f + ". Es privado: cópialo antes de armar."); process.exit(1); }
mkdirSync(D, { recursive: true });
const js = (t) => "<script>\n" + t.replace(/<\/script/gi, "<\\/script") + "\n</script>\n";
function pone(html, nombre, extra = "") { const i = html.lastIndexOf("</body>"); if (i < 0) throw new Error(nombre + ": sin </body>"); const t = html.slice(0, i) + js(extra + lee(`soluciones/juegos/${nombre}.js`)) + js(lee("soluciones/juegos/comun.js")) + html.slice(i); writeFileSync(join(D, nombre + ".html"), t); console.log(nombre + ".html", Math.round(t.length / 1024), "KB"); }
const cambia = (t, a, b) => { if (t.split(a).length !== 2) throw new Error("No encuentro una sola vez: " + a); return t.replace(a, () => b); };

corre("python3", ["build.py"], join(R, "aprende-a-programar")); pone(lee("aprende-a-programar/dist/aprende-a-programar-profe.html"), "code");
corre("node", ["granja-drones/build.mjs"]); pone(lee("granja-drones/granja-profesor.html"), "granja");
corre("node", ["build.mjs"], join(R, "fabrica"));
{ const s = JSON.parse(lee("fabrica/soluciones.json")), { DIF } = await import(join(R, "fabrica/src/lecciones.js")).catch(() => ({ DIF: {} }));
  pone(lee("fabrica/fabrica-profesor.html"), "fabrica", `const FAB_CON = ${JSON.stringify(Object.keys(s).filter((k) => Object.keys(s[k]).length))}, FAB_DIF = ${JSON.stringify(DIF)};\n`); }
corre("python3", ["build.py"], join(R, "taller-robots"));
{ /* las soluciones del Taller son módulos de node: aquí se envuelven y usan las funciones del propio juego */
  const mod = (f) => `(() => { const module = {}; ${lee("taller-robots/tests/" + f)}\nreturn module.exports({ ejemploProg, cablesBase }); })()`;
  pone(cambia(lee("taller-robots/dist/taller-robots.html"), 'CLAVE = "tallerRobots_v1"', 'CLAVE = "tallerRobots_soluciones"'), "taller", `const SOL_MIS = ${mod("soluciones.js")}, SOL_APR = ${mod("soluciones-aprende.js")};\n`); }
let K = process.env.KIPU; if (!K) { K = mkdtempSync(join(tmpdir(), "kipu-")); execFileSync("sh", ["-c", `git archive origin/claude/intelligent-ptolemy-20n859 kipu-ecuador | tar -x -C "${K}"`], { cwd: R }); K = join(K, "kipu-ecuador"); }
corre("python3", ["build.py"], K); const kp = join(K, "dist/kipu-ecuador-profe.html"); corre("node", ["comun/aplicar.mjs", kp, "kipu"]);
pone(readFileSync(kp, "utf8").replaceAll("kipuecuador_v1", "kipuecuador_soluciones"), "kipu");

/* La lista sale de los propios juegos */
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), L = {};
for (const k of ["code", "kipu", "granja", "taller", "fabrica"]) { const p = await b.newPage(); await p.goto("file://" + join(D, k + ".html")); await p.waitForFunction("window.SOLU"); await p.waitForTimeout(600); L[k] = await p.evaluate(() => SOLU.lista()); console.log(k, L[k].length, "ejercicios"); await p.close(); }
await b.close(); writeFileSync(join(D, "lista.json"), JSON.stringify(L)); copyFileSync(join(AQUI, "pagina.html"), join(D, "index.html"));
