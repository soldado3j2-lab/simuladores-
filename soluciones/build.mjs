/* Arma en probar/ los mismos juegos de los alumnos, con todo abierto y cada ejercicio con su solución ya puesta.   node soluciones/build.mjs
   Es temporal, para que el profesor pruebe: probar/ lleva las respuestas y se quita al terminar. Necesita los archivos privados del profesor:
     planta-robots/pruebas/soluciones.mjs y soluciones-plantas.mjs · taller-robots/tests/soluciones.js y soluciones-aprende.js · granja-drones/soluciones.json · fabrica/soluciones.json
   y las fuentes de Kipu, que están en otra rama (KIPU=carpeta para usar otra copia). */
import { readFileSync, writeFileSync, mkdirSync, existsSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process"; import { tmpdir } from "node:os"; import { join } from "node:path"; import { createRequire } from "node:module";
const R = new URL("..", import.meta.url).pathname, AQUI = join(R, "soluciones"), D = join(R, "probar"), lee = (f) => readFileSync(join(R, f), "utf8"), corre = (c, a, cwd = R) => execFileSync(c, a, { cwd, stdio: ["ignore", "ignore", "inherit"], maxBuffer: 1e9 });
const SOLO_CODE = process.argv[2] === "code";   // node soluciones/build.mjs code: solo Code Island; no toca los demás juegos ni pide sus archivos privados
const SOLO_TALLER = process.argv[2] === "taller";   // solo las dos versiones del Taller
const SOLO_EQUIPOS = process.argv[2] === "equipos";   // solo Equipos de Robots
const DE_EQUIPOS = ["planta-robots/pruebas/soluciones.mjs", "planta-robots/pruebas/soluciones-plantas.mjs"];
if (!SOLO_CODE) for (const f of [...DE_EQUIPOS, "taller-robots/tests/soluciones.js", "taller-robots/tests/soluciones-aprende.js", "granja-drones/soluciones.json", "fabrica/soluciones.json"]) if ((!SOLO_TALLER || f.startsWith("taller")) && (!SOLO_EQUIPOS || DE_EQUIPOS.includes(f)) && !existsSync(join(R, f))) { console.error("Falta " + f + ". Es privado: cópialo antes de armar."); process.exit(1); }
mkdirSync(D, { recursive: true });
const js = (t) => "<script>\n" + t.replace(/<\/script/gi, "<\\/script") + "\n</script>\n", dato = (n, v) => `const ${n} = ${JSON.stringify(v)};\n`;
const cambia = (t, a, b) => { if (t.split(a).length !== 2) throw new Error("No encuentro una sola vez: " + a); return t.replace(a, () => b); };
function pone(html, nombre, codigo) { const i = html.lastIndexOf("</body>"); if (i < 0) throw new Error(nombre + ": sin </body>"); const t = html.slice(0, i) + (codigo ? js(codigo) : "") + js(lee("soluciones/juegos/volver.js")) + html.slice(i); writeFileSync(join(D, nombre + ".html"), t.replace("<head>", '<head><meta name="robots" content="noindex">')); console.log(nombre + ".html", Math.round(t.length / 1024), "KB"); }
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

/* Equipos de Robots va empaquetado: los cambios se hacen en su juego.js al empaquetar. Cada vez que se abre algo, su respuesta queda puesta; «De nuevo» deja ver cómo lo recibe el alumno */
async function armaEquipos() {
  const F = join(R, "planta-robots"); corre("node", ["build.mjs"], F); const { build } = createRequire(join(F, "build.mjs"))("esbuild"), trae = (f) => import(join(F, f)), { SOL } = await trae("pruebas/soluciones.mjs"), { BIEN, ACAD } = await trae("pruebas/soluciones-plantas.mjs"), { MISIONES } = await trae("src/misiones.js");
  const SOLS = Object.fromEntries([...MISIONES.map((m) => [m.id, m.planta ? { progs: Object.fromEntries(m.prog.map((r) => [r, BIEN[m.planta][r]])), cables: [] } : { progs: SOL[m.id].p, cables: SOL[m.id].c }]), ...Object.entries(ACAD).map(([id, progs]) => [id, { progs, cables: [] }])]);
  const retoque = { name: "soluciones", setup(x) { x.onLoad({ filter: /src\/juego\.js$/ }, (a) => { let t = readFileSync(a.path, "utf8"); if (t.split('"planta-robots"').length < 2) throw new Error("Equipos: no encuentro la clave de guardado"); t = t.replaceAll('"planta-robots"', '"planta-robots-soluciones"');
    return { loader: "js", contents: [['suelto = () => location.hash === "#todo"', "suelto = () => true"], ['seVe = (r) => mio(r) || mi.tipo === "ejemplo"', "seVe = () => true"], ["definir(); const g = nuevo ? null :", "definir(); if (!nuevo && SOLS[mi.id]) { G.trabajo[mi.id] = copia(SOLS[mi.id]); grabar(); } const g = nuevo ? null :"]].reduce((t, [p, q]) => cambia(t, p, q), t) }; }); } };
  const r = await build({ loader: { ".txt": "text", ".webp": "dataurl" }, entryPoints: [join(F, "src/juego.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8", define: { SOLS: JSON.stringify(SOLS) }, plugins: [retoque] });
  const h = lee("planta-robots/index.html"), i = h.indexOf("/* Incluye three.js"), f = h.indexOf("</script>", i); if (i < 0 || f < 0) throw new Error("Equipos: no encuentro su programa"); pone(cambia(h.slice(0, i), '<a class="ir" href="../index.html">← Juegos</a>', '<a class="ir" href="./">← Juegos</a>') + "/* Incluye three.js, licencia MIT, © three.js authors. Letras Barlow y Baloo 2, licencia OFL */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") + h.slice(f), "equipos", ""); }
if (SOLO_EQUIPOS) { await armaEquipos(); process.exit(0); }

/* Las respuestas de Code Island y de Kipu se leen de sus versiones del profesor */
corre("python3", ["build.py"], join(R, "aprende-a-programar"));
let K = process.env.KIPU; if (!K && !SOLO_CODE) { K = mkdtempSync(join(tmpdir(), "kipu-")); execFileSync("sh", ["-c", `git archive origin/claude/intelligent-ptolemy-20n859 kipu-ecuador | tar -x -C "${K}"`], { cwd: R }); K = join(K, "kipu-ecuador"); }
if (!SOLO_CODE) { corre("python3", ["build.py"], K); corre("node", ["comun/aplicar.mjs", join(K, "dist/kipu-ecuador.html"), "kipu"]); }
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), saca = async (f, g) => { const p = await b.newPage(); await p.goto("file://" + f); await p.waitForTimeout(500); const r = await p.evaluate(g); await p.close(); return r; };
const code = await saca(join(R, "aprende-a-programar/dist/aprende-a-programar-profe.html"), () => Object.fromEntries(Object.keys(GAMES).flatMap((g) => GAMES[g].levels.filter((l) => l.sol).map((l) => [g + "/" + l.id, l.sol]))));
const kipu = SOLO_CODE ? null : await saca(join(K, "dist/kipu-ecuador-profe.html"), () => Object.fromEntries(NIVELES.flatMap((l) => todasDe(l).filter(Boolean)).map((l) => [l.id, l.sol]))); await b.close();
const web = lee("aprende-a-programar/dist/web/index.html"), rutas = web.slice(web.indexOf("const ILUS="), web.indexOf("};", web.indexOf("const ILUS=")) + 2).replaceAll("../../src/", "../aprende-a-programar/src/");
let A = lee("aprende-a-programar/dist/aprende-a-programar.html"); { const i = A.indexOf("const ILUS="), f = A.indexOf("};", i) + 2; A = A.slice(0, i) + rutas + A.slice(f); }
pone(sinCuentas(A), "code", dato("SOLS", code) + de("code"));
if (SOLO_CODE) process.exit(0);
pone(readFileSync(join(K, "dist/kipu-ecuador.html"), "utf8").replaceAll("kipuecuador_v1", "kipuecuador_soluciones"), "kipu", dato("SOLS", kipu) + de("kipu"));

corre("node", ["granja-drones/build.mjs"]); const g = JSON.parse(lee("granja-drones/soluciones.json"));
pone(cambia(lee("granja-drones/granja-drones.html"), 'CLAVE = "granjaDrones.v2"', 'CLAVE = "granjaDrones.soluciones"'), "granja", dato("SOLS", { ...g.nuevas, u4e: g.u4e }) + de("granja"));

armaTaller();
await armaEquipos();

{ /* La fábrica va empaquetada: los cambios se hacen en su juego.js al empaquetar */
  const F = join(R, "fabrica"), { build } = createRequire(join(F, "build.mjs"))("esbuild"), leeF = (f) => readFileSync(join(F, f), "utf8");
  const retoque = { name: "soluciones", setup(x) { x.onLoad({ filter: /src\/juego\.js$/ }, (a) => ({ loader: "js", contents: [['"fabricaChocolate.v1"', '"fabricaChocolate.soluciones"'], ["const abierto = (zona) => !!PROFE ||", "const abierto = (zona) => true ||"], ["const g = av.lec[id]; if (g && paso.edita)", "if (SOLS[id] && Object.keys(SOLS[id]).length) av.lec[id] = copia(SOLS[id]); const g = av.lec[id]; if (g && paso.edita)"]].reduce((t, [p, q]) => cambia(t, p, q), readFileSync(a.path, "utf8")) })); } };
  const r = await build({ entryPoints: [join(F, "src/juego.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8", define: { SOLUCIONES: "null", SOLS: leeF("soluciones.json") }, plugins: [retoque] });
  const partes = { LETRA: leeF("../aprende-a-programar/src/css/letra.css"), ESTILO: leeF("src/estilo.css") + leeF("../comun/bloques.css") + leeF("../comun/fabrica.css"), JS: "/* Incluye three.js, licencia MIT, © three.js authors */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") };
  pone(leeF("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]), "fabrica", ""); }

/* La portada es la misma de los alumnos */
let P = lee("index.html").replaceAll('src="portada/', 'src="../portada/').replaceAll("url(portada/", "url(../portada/"); for (const [a, h] of [["aprende-a-programar/dist/web/", "code"], ["granja-drones/granja-drones.html", "granja"], ["taller/", "taller"], ["kipu/", "kipu"], ["fabrica/", "fabrica"], ["planta-robots/", "equipos"]]) P = cambia(P, `href="${a}"`, `href="${h}.html"`);
P = cambia(P, '<footer><a href="profe/">Zona del profe</a></footer>', ""); P = cambia(P, "<title>Aprende a programar</title>", '<title>Juegos con soluciones</title>\n<meta name="robots" content="noindex">'); writeFileSync(join(D, "index.html"), P);
