/* Arma en probar/ los mismos juegos de los alumnos, con todo abierto y cada ejercicio con su solución ya puesta.   node soluciones/build.mjs
   Es temporal, para que el profesor pruebe: probar/ lleva las respuestas y se quita al terminar. Necesita los archivos privados del profesor:
     taller-robots/tests/soluciones.js y soluciones-aprende.js · granja-drones/soluciones.json · fabrica/soluciones.json
   y las fuentes de Kipu, que están en otra rama (KIPU=carpeta para usar otra copia). */
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync, symlinkSync } from "node:fs";
import { execFileSync } from "node:child_process"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { createRequire } from "node:module";
import { sinCuentas as quitaCuentas } from "../comun/cuentas.mjs"; /* la Granja y Kipu llevan las cuentas aparte: aquí se les quitan */
const R = new URL("..", import.meta.url).pathname, AQUI = join(R, "soluciones"), D = join(R, "probar"), lee = (f) => readFileSync(join(R, f), "utf8"), corre = (c, a, cwd = R) => execFileSync(c, a, { cwd, stdio: ["ignore", "ignore", "inherit"], maxBuffer: 1e9 });
const SOLO_CODE = process.argv[2] === "code";   // node soluciones/build.mjs code: solo Code Island; no toca los demás juegos ni pide sus archivos privados
const SOLO_TALLER = process.argv[2] === "taller";   // solo las dos versiones del Taller
if (!SOLO_CODE) for (const f of ["taller-robots/tests/soluciones.js", "taller-robots/tests/soluciones-aprende.js", "granja-drones/soluciones.json", "fabrica/soluciones.json"]) if ((!SOLO_TALLER || f.startsWith("taller")) && !existsSync(join(R, f))) { console.error("Falta " + f + ". Es privado: cópialo antes de armar."); process.exit(1); }
mkdirSync(D, { recursive: true });
const js = (t) => "<script>\n" + t.replace(/<\/script/gi, "<\\/script") + "\n</script>\n", dato = (n, v) => `const ${n} = ${JSON.stringify(v)};\n`;
const cambia = (t, a, b) => { if (t.split(a).length !== 2) throw new Error("No encuentro una sola vez: " + a); return t.replace(a, () => b); };
function pone(html, nombre, codigo) { if (html.includes("script.google.com/macros/s/")) throw new Error(nombre + " entra a las cuentas de los alumnos"); const i = html.lastIndexOf("</body>"); if (i < 0) throw new Error(nombre + ": sin </body>"); const t = html.slice(0, i) + (codigo ? js(codigo) : "") + js(lee("soluciones/juegos/volver.js")) + html.slice(i); writeFileSync(join(D, nombre + ".html"), t.replace("<head>", '<head><meta name="robots" content="noindex">')); console.log(nombre + ".html", Math.round(t.length / 1024), "KB"); }
const de = (n) => lee(`soluciones/juegos/${n}.js`);

/* El archivo sin cuentas, con los dibujos aparte como en la web. Todas las claves son otras: no toca el avance ni las cuentas de los alumnos */
const sinCuentas = (t) => { let n = 0; t = t.replace(/const COLEGIOS ?=.*?\|\| ?\[.*?\];/, () => (n++, "const COLEGIOS = [];")); if (!n || t.includes("script.google.com/macros/s/")) throw new Error("Ese archivo entra a las cuentas de los alumnos"); return t.replaceAll("robomisiones_", "soluciones_"); };
function armaTaller() { corre("python3", ["build.py"], join(R, "taller-robots"));
  /* las soluciones del Taller son módulos de node: aquí se envuelven y usan las funciones del propio juego */
  const mod = (f) => `(() => { const module = {}; ${lee("taller-robots/tests/" + f)}\nreturn module.exports({ ejemploProg, cablesBase }); })()`;
  /* taller: las respuestas completas · taller-facil: las mismas pistas con programas más cortos */
  for (const [n, clave, antes] of [["taller", "soluciones", ""], ["taller-facil", "facil", de("taller-facil")]]) { const t = cambia(cambia(cambia(sinCuentas(lee("taller-robots/dist/taller-robots.html")), 'CLAVE = "tallerRobots_v1"', `CLAVE = "tallerRobots_${clave}"`), 'CLAVE_T = "tallerTorneo_v1"', `CLAVE_T = "tallerTorneo_${clave}"`), "const abierta = (i) => i === 0 ||", "const abierta = (i) => true || i === 0 ||");
    pone(t, n, `const SOL_MIS = ${mod("soluciones.js")}, SOL_APR = ${mod("soluciones-aprende.js")};\n` + antes + de("taller")); } }
if (SOLO_TALLER) { armaTaller(); process.exit(0); }

/* Las respuestas de Code Island y de Kipu se leen de sus versiones del profesor */
corre("python3", ["build.py"], join(R, "aprende-a-programar"));
let K = process.env.KIPU; if (!K && !SOLO_CODE) { K = mkdtempSync(join(tmpdir(), "kipu-")); execFileSync("sh", ["-c", `git archive origin/claude/intelligent-ptolemy-20n859 kipu-ecuador | tar -x -C "${K}"`], { cwd: R }); symlinkSync(join(R, "comun"), join(K, "comun")); /* su build.py le pone los bloques de ../comun */ K = join(K, "kipu-ecuador"); }
if (!SOLO_CODE) { corre("python3", ["build.py"], K); corre("node", ["comun/aplicar.mjs", join(K, "dist/kipu-ecuador.html"), "kipu"]); }
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), saca = async (f, g) => { const p = await b.newPage(); await p.goto("file://" + f); await p.waitForTimeout(500); const r = await p.evaluate(g); await p.close(); return r; };
const code = await saca(join(R, "aprende-a-programar/dist/aprende-a-programar-profe.html"), () => Object.fromEntries(Object.keys(GAMES).flatMap((g) => GAMES[g].levels.filter((l) => l.sol).map((l) => [g + "/" + l.id, l.sol]))));
const kipu = SOLO_CODE ? null : await saca(join(K, "dist/kipu-ecuador-profe.html"), () => Object.fromEntries(NIVELES.flatMap((l) => todasDe(l).filter(Boolean)).map((l) => [l.id, l.sol]))); await b.close();
const web = lee("aprende-a-programar/dist/web/index.html"), rutas = web.slice(web.indexOf("const ILUS="), web.indexOf("};", web.indexOf("const ILUS=")) + 2).replaceAll("../../src/", "../aprende-a-programar/src/");
let A = lee("aprende-a-programar/dist/aprende-a-programar.html"); { const i = A.indexOf("const ILUS="), f = A.indexOf("};", i) + 2; A = A.slice(0, i) + rutas + A.slice(f); }
pone(sinCuentas(A), "code", dato("SOLS", code) + de("code"));
if (SOLO_CODE) process.exit(0);
pone(quitaCuentas(readFileSync(join(K, "dist/kipu-ecuador.html"), "utf8")).replaceAll("kipuecuador_v1", "kipuecuador_soluciones"), "kipu", dato("SOLS", kipu) + de("kipu"));

corre("node", ["granja-drones/build.mjs"]); const g = JSON.parse(lee("granja-drones/soluciones.json"));
pone(cambia(quitaCuentas(lee("granja-drones/granja-drones.html")), 'CLAVE = "granjaDrones.v2"', 'CLAVE = "granjaDrones.soluciones"'), "granja", dato("SOLS", { ...g.nuevas, u4e: g.u4e }) + de("granja"));

armaTaller();

{ /* La fábrica va empaquetada: los cambios se hacen en su juego.js al empaquetar */
  const F = join(R, "fabrica"), { build } = createRequire(join(F, "build.mjs"))("esbuild"), leeF = (f) => readFileSync(join(F, f), "utf8");
  const retoque = { name: "soluciones", setup(x) { x.onLoad({ filter: /src\/juego\.js$/ }, (a) => ({ loader: "js", contents: [['"fabricaChocolate.v1"', '"fabricaChocolate.soluciones"'], ["const abierto = (zona) => !!PROFE ||", "const abierto = (zona) => true ||"], ["const g = av.lec[id]; if (g && paso.edita)", "if (SOLS[id] && Object.keys(SOLS[id]).length) av.lec[id] = copia(SOLS[id]); const g = av.lec[id]; if (g && paso.edita)"]].reduce((t, [p, q]) => cambia(t, p, q), readFileSync(a.path, "utf8")) })); } };
  const r = await build({ entryPoints: [join(F, "src/juego.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8", define: { SOLUCIONES: "null", SOLS: leeF("soluciones.json") }, plugins: [retoque] });
  const partes = { LETRA: leeF("../aprende-a-programar/src/css/letra.css"), ESTILO: leeF("src/estilo.css") + leeF("../comun/bloques.css") + leeF("../comun/fabrica.css"), JS: "/* Incluye three.js, licencia MIT, © three.js authors */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") };
  pone(leeF("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]), "fabrica", ""); }

/* La portada es la misma de los alumnos */
let P = lee("index.html").replaceAll('src="portada/', 'src="../portada/').replaceAll("url(portada/", "url(../portada/"); for (const [a, h] of [["aprende-a-programar/dist/web/", "code"], ["granja-drones/granja-drones.html", "granja"], ["taller/", "taller"], ["kipu/", "kipu"], ["fabrica/", "fabrica"]]) P = cambia(P, `href="${a}"`, `href="${h}.html"`);
P = cambia(P, '<footer><a href="profe/">Zona del profe</a></footer>', ""); P = cambia(P, "<title>Aprende a programar</title>", '<title>Juegos con soluciones</title>\n<meta name="robots" content="noindex">'); writeFileSync(join(D, "index.html"), P);
