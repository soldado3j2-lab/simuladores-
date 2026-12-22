/* Construye el juego, lo abre como con doble clic y lo prueba en 4 ventanas a la vez.   node prueba.cjs [carpeta para capturas] */
const { execFileSync } = require("child_process"), path = require("path"), { pathToFileURL } = require("url"), { chromium } = require("playwright");
const SOL = require("./soluciones.json"), HTML = pathToFileURL(path.join(__dirname, "granja-drones.html")).href, FOTOS = process.argv[2];
let fallas = 0; const ok = (n, c, d = "") => { if (!c) fallas++; console.log(c ? "ok   " : "FALLA", n, c ? "" : d); };
/* soluciones.json: "tipo", "tipo:opción", [veces, ...bloques] es repetir y ["wait", n] es esperar */
const bloques = (l = []) => l.map((b) => (typeof b === "string" ? { type: b.split(":")[0], op: b.split(":")[1] } : b[0] === "wait" ? { type: "wait", s: b[1] } : { type: "rep", n: b[0], body: bloques(b.slice(1)) }));
const errores = [], red = [], TODO = { ganadas: ["m1", "m2", "m3"] };
async function abrir(width, height, datos, mas) {
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const p = await (await nav.newContext({ viewport: { width, height }, deviceScaleFactor: FOTOS ? 2 : 1, ...mas })).newPage();
  p.on("pageerror", (e) => errores.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); }); p.on("dialog", (d) => d.accept());
  p.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) red.push(r.url()); });
  await p.goto(HTML); if (datos) { await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), datos); await p.reload(); }
  await p.waitForTimeout(400); return p;
}
/* Sin tarjeta gráfica el motor baja la calidad: la foto se toma con la escena congelada en calidad completa */
async function foto(p, n) {
  if (!FOTOS) return;
  await p.evaluate(() => { window.raf = requestAnimationFrame; window.requestAnimationFrame = () => 0; for (let i = 0; i < 60000; i++) mundo._medirCuadro(16); });
  await p.waitForTimeout(250); await p.evaluate(() => mundo.dibujar()); await p.screenshot({ path: path.join(FOTOS, n + ".png") });
  await p.evaluate(() => { window.requestAnimationFrame = raf; antes = performance.now(); cuadro(antes); });
}
const probar = (p, prog) => p.evaluate((x) => __granja.probar(x), { setup: bloques(prog.setup), loop: bloques(prog.loop) });

async function misiones() {
  const p = await abrir(1366, 768);
  ok("al empezar solo están abiertas la misión 1 y «Mi granja»", await p.locator("#misiones button:enabled").count() === 2);
  for (const id of ["m1", "m2", "m3"]) {
    for (const [n, t] of Object.entries(SOL[id].noGana)) { const q = await probar(p, { setup: t }); ok(`${id} no se gana: ${n}`, !q.gana && q.msg, JSON.stringify(q)); }
    if (id !== "m1") await foto(p, id);
    const r = await probar(p, { setup: SOL[id].gana }); ok(id + " se gana con su solución", r.gana, r.msg);
    await p.click("#sig");
  }
  ok("después de la 3 se llega a «Mi granja»", await p.locator("#mTit").innerText() === "Mi granja");
  const n = await p.evaluate(() => mundo && escena(nuevoEstado(M).mapa, "nube", "llama").objetos.length); ok("la granja cabe en 3000 objetos (con más se apagan las sombras)", n <= 3000, n); console.log("      objetos:", n, "· ms en armar la granja:", await p.evaluate(() => { const t = performance.now(); montar(); return Math.round(performance.now() - t); }));
  await p.context().browser().close();
}
async function libre() {
  const p = await abrir(1366, 768, TODO), monedas = [];
  for (const [n, prog] of Object.entries(SOL.libre)) { const r = await probar(p, prog); monedas.push(r.monedas); ok(`granja libre: ${n} gana ${r.monedas}`, r.gana && r.monedas > 0 && r.turno >= 120, JSON.stringify(r)); }
  ok("programas distintos ganan distinto", new Set(monedas).size === monedas.length, monedas.join());
  const v = await probar(p, { loop: [[0, "regar"]] }); ok("un «por siempre» que no hace nada no cuelga el juego", v.gana, JSON.stringify(v));
  const porDron = []; for (const d of ["semillero", "nube", "colibri"]) { await p.click("#bEquipo"); await p.click(`[data-k=${d}]`); await p.click("#equipo form button"); porDron.push((await probar(p, SOL.libre["maíz en todo el campo"])).monedas); await foto(p, "dron-" + d); }
  ok(`cada dron rinde distinto con el mismo programa (${porDron})`, new Set(porDron).size > 1);
  await p.click("#bEquipo"); await p.click("[data-k=nube]"); await p.click("#equipo form button");
  const nube = (await probar(p, SOL.nube)).monedas; ok(`regar toda la fila con Nube rinde más (${nube})`, nube > porDron[1]);
  await p.click("#bEquipo"); await p.click("[data-k=llama]"); await foto(p, "equipo"); await p.click("#equipo form button");
  /* Todo a la vista para la foto */
  await p.evaluate(() => { $("#otra").click(); const k = Object.keys(CULTIVOS); estado.turno = 60; estado.celdas.forEach((f, i) => f.forEach((q, j) => { if (estado.mapa[i][j] !== "." && estado.mapa[i][j] !== "B") Object.assign(q, { t: 2, q: k[(i * 4 + j - 1) % 5], desde: 0 }); })); Object.assign(ve, { vuela: true, z: ALTO, mx: -20, my: 20 }); });
  await p.waitForTimeout(FOTOS ? 4000 : 0); await foto(p, "libre-todo");
  if (FOTOS) { await p.evaluate(() => Object.assign(mundo.cam, { dist: 420, cx: -95, cy: 120, cz: 15 })); await foto(p, "libre-cerca"); }
  await p.context().browser().close();
}
async function alumno() {
  const p = await abrir(1366, 768); await foto(p, "1-inicio");
  for (const t of SOL.m1.gana.slice(1)) await p.click(`[data-new=${t}]`);
  const llevar = async (de, x, y) => { const a = await p.locator(de).first().boundingBox(); await p.mouse.move(a.x + 20, a.y + 16); await p.mouse.down(); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up(); };
  const b = await p.locator("#wsp .hat").boundingBox(); await llevar("[data-new=avanzar]", b.x + 40, b.y + b.height + 4);
  const orden = () => p.evaluate(() => [...document.querySelectorAll("#codigo [data-l]")].map((n) => n.textContent.trim().replace(/^dron\.|\(.*$/g, "")).join());
  ok("arrastrar al comienzo pone el bloque primero", await orden() === SOL.m1.gana.join(), await orden());
  await p.selectOption("#wsp select >> nth=0", "maiz"); await p.reload(); await p.waitForTimeout(400);
  ok("al volver a abrir sigue el programa, con su cultivo", await orden() === SOL.m1.gana.join() && (await p.locator("#codigo").innerText()).includes("sembrar(MAIZ)"), await orden());
  await p.click("#run"); await p.waitForFunction(() => __granja.ve.gotas > 0.2); await foto(p, "2-regando");
  await p.click("#run"); await p.waitForTimeout(200); ok("«Detener» reinicia la granja", await p.locator("#n-semillas").innerText() === "3" && (await p.locator("#run").innerText()).includes("Iniciar"));
  await p.click("#veloz"); await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("se gana jugando con animación", true); await foto(p, "3-ganaste");
  await p.click("#sig"); await p.click("[data-new=rep]"); await p.locator("#wsp .stk .stk").waitFor();
  for (const t of ["avanzar", "sembrar", "regar"]) { const q = await p.locator("#wsp .stk .stk").boundingBox(); await llevar(`[data-new=${t}]`, q.x + 40, q.y + q.height - 3); }
  await p.fill("#wsp input", "5"); await p.locator("#wsp input").press("Tab");
  ok("se arma un «repetir» arrastrando bloques adentro", await p.evaluate(() => prog.setup.length === 1 && prog.setup[0].n === 5 && prog.setup[0].body.map((x) => x.type).join() === "avanzar,sembrar,regar"), await p.evaluate(() => JSON.stringify(prog)));
  await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("la misión 2 se gana armada a mano", true); await foto(p, "m2-ganada");
  await p.click("#otra"); await p.click("#borrar"); ok("«Borrar todo» deja vacío", await p.locator("#wsp [data-b]").count() === 0);
  await p.context().browser().close();
}
async function celular() {
  const p = await abrir(390, 844, null, { isMobile: true, hasTouch: true }), cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  for (const t of SOL.m1.gana.slice(0, 4)) await p.tap(`[data-new=${t}]`);
  ok("en el celular tocar agrega bloques", await p.locator("#wsp .blk").count() === 4); ok("en el celular nada se sale de la pantalla", await cabe()); await foto(p, "4-celular");
  await p.tap("#mision details:last-child summary"); await foto(p, "5-celular-pista"); ok("en el celular la pista no tapa la granja", (await p.locator("#lienzo").boundingBox()).height > 150, "granja muy baja");
  await p.tap("[data-m=libre]"); ok("en el celular «Mi granja» cabe", await cabe() && (await p.locator("#lienzo").boundingBox()).height > 150 && (await p.locator("#wsp").boundingBox()).height > 120, JSON.stringify([await p.locator("#lienzo").boundingBox(), await p.locator("#wsp").boundingBox()])); await foto(p, "celular-libre");
  await p.tap("#bEquipo"); ok("un alumno nuevo solo puede elegir el primer dron", await p.locator("#eDron button:enabled").count() === 1); await foto(p, "celular-equipo");
  await p.context().browser().close();
}
(async () => {
  execFileSync(process.execPath, [path.join(__dirname, "build.mjs")], { stdio: "inherit" });
  await Promise.all([misiones, libre, alumno, celular].map((f) => f().catch((e) => ok(`la prueba «${f.name}» se cayó`, false, e.message))));
  ok("sin errores", !errores.length, errores.slice(0, 4).join(" | ")); ok("sin pedir nada a internet", !red.length, red.join(" "));
  console.log(fallas ? `\n${fallas} FALLA(S)` : "\n0 fallos"); process.exit(fallas ? 1 : 0);
})();
