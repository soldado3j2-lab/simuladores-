/* Construye el juego, lo abre como con doble clic y lo prueba en varias ventanas a la vez.   node prueba.cjs [carpeta para capturas] */
const { execFileSync } = require("child_process"), path = require("path"), { pathToFileURL } = require("url"), { chromium } = require("playwright");
let SOL; try { SOL = require("./soluciones.json"); } catch (e) { console.log("Falta soluciones.json. Es privado y no está en GitHub: cópialo en esta carpeta."); process.exit(1); }
const HTML = pathToFileURL(path.join(__dirname, "granja-drones.html")).href, FOTOS = process.argv[2];
let fallas = 0; const ok = (n, c, d = "") => { if (!c) fallas++; console.log(c ? "ok   " : "FALLA", n, c ? "" : d); };
/* soluciones.json: "tipo", "tipo:opción", [veces, ...bloques] es repetir y ["wait", n] es esperar */
const bloques = (l = []) => l.map((b) => (typeof b === "string" ? { type: b.split(":")[0], op: b.split(":")[1] } : b[0] === "wait" ? { type: "wait", s: b[1] } : { type: "rep", n: b[0], body: bloques(b.slice(1)) }));
const errores = [], red = [], PAGINA = () => ({ CULTIVOS, ANIMALES, DRONES, MASCOTAS, ADORNOS, GRANEROS }), M4 = ["m1", "m2", "m3", "m4"];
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
  const p = await abrir(1366, 768); let bolsa = 0;
  ok("al empezar solo están abiertas la misión 1 y «Mi granja»", await p.locator("#misiones button:enabled").count() === 2);
  for (const id of ["m1", "m2", "m3", "m4"]) {
    for (const [n, t] of Object.entries(SOL[id].noGana)) { const q = await probar(p, { setup: t }); ok(`${id} no se gana: ${n}`, !q.gana && q.msg && await p.locator("#preg").isHidden(), JSON.stringify(q)); }
    if (id === "m3") await foto(p, id);
    let r = await probar(p, { setup: SOL[id].gana });
    if (id === "m4") {
      const responder = async (n) => { await p.fill("#resp", String(n)); await p.click("#preg button"); await p.waitForTimeout(100); }, leidos = async () => (await p.locator("#lineas li").allInnerTexts()).map(Number);
      const a = await leidos(); ok("m4 muestra los 4 números en el monitor serie", a.length === 4 && a.every((n) => n > 200 && n < 1024), a.join()); await foto(p, "m4-pregunta");
      await responder(Math.min(...a)); ok("m4 no se gana con el número de la más húmeda", await p.locator("#gano").isHidden());
      await probar(p, { setup: SOL[id].gana }); const b = await leidos(); ok("m4 cambia los números en cada intento", a.join() !== b.join()); await responder(5); ok("m4 no se gana inventando un número", await p.locator("#gano").isHidden());
      await probar(p, { setup: SOL[id].gana }); await responder(Math.max(...await leidos())); await p.waitForSelector("#gano:not([hidden])"); r = { gana: true };
    }
    bolsa += [40, 50, 60, 70][M4.indexOf(id)]; ok(`${id} se gana con su solución y paga`, r.gana && +(await p.locator("#bolsa").innerText()) === bolsa, r.msg);
    await p.click("#sig");
  }
  ok("después de la 4 se llega a «Mi granja»", await p.locator("#mTit").innerText() === "Mi granja");
  await p.context().browser().close();
}
async function economia() {
  const p = await abrir(1366, 768); await p.click("[data-m=libre]"); await foto(p, "nivel1");
  ok("al inicio la granja es pequeña y aún no hay «repetir»", await p.evaluate(() => estado.mapa.flat().filter((t) => t === "T").length === 3) && await p.locator("[data-new=rep]").count() === 0);
  const [a, b] = Object.values(SOL.inicio), r1 = await probar(p, a); ok(`la primera cosecha (${r1.cosecha}) se vuelve monedas`, +(await p.locator("#bolsa").innerText()) === r1.cosecha && r1.cosecha > 0);
  await probar(p, a); ok("repetir el mismo programa no da más monedas", +(await p.locator("#bolsa").innerText()) === r1.cosecha);
  const r2 = await probar(p, b); ok(`mejorar el programa (${r2.cosecha}) paga solo la diferencia`, r2.cosecha > r1.cosecha && +(await p.locator("#bolsa").innerText()) === r2.cosecha, JSON.stringify(r2));
  await p.click("#bEquipo"); ok("lo que no se ha abierto no se puede comprar", await p.locator("[data-k=halcon]").isDisabled() && await p.locator("[data-k=gato]").isDisabled());
  await p.click("[data-k=azul]"); ok("comprar pide confirmación", (await p.locator("[data-k=azul] .est").innerText()).includes("¿Comprar") && (await p.locator("#saldo").innerText()).includes(String(r2.cosecha)));
  await p.click("[data-k=azul]"); await p.click("[data-k=espanta]"); await p.click("[data-k=espanta]"); await foto(p, "tienda-inicio"); await p.click("#equipo form button"); await p.reload(); await p.waitForTimeout(400);
  ok("lo comprado y las monedas siguen al volver a abrir", +(await p.locator("#bolsa").innerText()) === r2.cosecha - 30 && await p.evaluate(() => guardado.compras.join() === "azul,espanta" && guardado.granero === "azul"));
  await p.context().browser().close();
  const v = await abrir(1366, 768, { ganadas: ["m1", "m2"] }); ok("una partida de antes de la tienda recibe sus monedas", +(await v.locator("#bolsa").innerText()) === 90); await v.context().browser().close();
}
async function libre() {
  const todo = ["zanahoria", "maiz", "girasol", "frutilla", "calabaza", "G", "O", "V", "abejorro", "nube", "colibri", "halcon", "gato", "llama", "espanta", "banderines", "fuente", "globo", "azul", "amarillo", "morado"];
  const p = await abrir(1366, 768, { ganadas: M4, monedas: 0, compras: todo, adornos: ["espanta", "banderines", "fuente", "globo"] }), logros = [];
  await p.click("[data-m=libre]");
  for (const [n, prog] of Object.entries(SOL.libre)) { const r = await probar(p, prog); logros.push(r.cosecha); ok(`granja libre: ${n} da ${r.cosecha}`, r.gana && r.cosecha > 0 && r.turno >= 120, JSON.stringify(r)); }
  ok("programas distintos dan cosechas distintas", new Set(logros).size >= logros.length - 1, logros.join());
  const v = await probar(p, { loop: [[0, "regar"]] }); ok("un «por siempre» que no hace nada no cuelga el juego", v.gana, JSON.stringify(v));
  const usar = async (k) => { await p.click("#bEquipo"); await p.click(`[data-k=${k}]`); await p.click("#equipo form button"); }, rinde = {};
  for (const d of ["semillero", "abejorro", "nube", "colibri", "halcon"]) { await usar(d); rinde[d] = [(await probar(p, SOL.libre["maíz en todo el campo"])).cosecha, (await probar(p, SOL.halcon)).cosecha]; if (d === "nube") rinde.nubeFila = [(await probar(p, SOL.nube)).cosecha]; if (FOTOS) { await p.evaluate(() => { $("#gano").hidden = true; Object.assign(ve, { vuela: true, x: -60, y: -60, z: ALTO, rz: -0.6 }); Object.assign(mundo.cam, { dist: 230, cx: 60, cy: 60, cz: 80 }); }); await foto(p, "dron-" + d); } }
  console.log("      cada dron [maíz, frutillas y animales]:", JSON.stringify(rinde));
  ok("cada dron tiene su momento: Abejorro llena el campo, Halcón corre y Nube premia regar por fila", rinde.abejorro[0] > rinde.semillero[0] && rinde.colibri.some((n, i) => n > rinde.semillero[i]) && rinde.halcon[0] > rinde.semillero[0] && rinde.nubeFila[0] > rinde.nube[0], JSON.stringify(rinde));
  const mejor = Math.max(...logros, ...Object.values(rinde).flat()), t = await p.evaluate(PAGINA), precio = Object.values(t).flatMap(Object.values).reduce((n, c) => n + c.precio, 0);
  ok(`no alcanza para todo: cuesta ${precio} y se ganan unas ${220 + mejor}`, precio > 1.7 * (220 + mejor));
  await usar("llama"); await usar("morado"); const n = await p.evaluate(() => { let n; const c = Mundo3D.crear; Mundo3D.crear = (l, d) => { n = d.objetos.length; return c(l, d); }; montar(); Mundo3D.crear = c; return n; }); ok(`la granja con todo cabe en 3000 objetos (${n}; con más se apagan las sombras)`, n <= 3000);
  await p.click("#bEquipo"); await foto(p, "tienda-todo"); await p.click("#equipo form button");
  /* Todo a la vista para la foto */
  if (FOTOS) { await p.evaluate(() => { const k = Object.keys(CULTIVOS); estado.turno = 60; estado.celdas.forEach((f, i) => f.forEach((q, j) => { if (estado.mapa[i][j] !== "." && estado.mapa[i][j] !== "B") Object.assign(q, { t: 2, q: k[(i * 4 + j - 1) % 6], desde: 0 }); })); Object.assign(ve, { vuela: true, z: ALTO, mx: -20, my: 20 }); }); await p.waitForTimeout(3500); await foto(p, "libre-todo"); }
  await p.context().browser().close();
}
async function alumno() {
  const p = await abrir(1366, 768); await foto(p, "1-inicio");
  for (const t of SOL.m1.gana.slice(1)) await p.click(`[data-new=${t}]`);
  const llevar = async (de, x, y) => { const a = await p.locator(de).first().boundingBox(); await p.mouse.move(a.x + 20, a.y + 16); await p.mouse.down(); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up(); };
  const b = await p.locator("#wsp .hat").boundingBox(); await llevar("[data-new=avanzar]", b.x + 40, b.y + b.height + 4);
  const orden = () => p.evaluate(() => [...document.querySelectorAll("#codigo [data-l]")].map((n) => n.textContent.trim().replace(/^dron\.|\(.*$/g, "")).join());
  ok("arrastrar al comienzo pone el bloque primero", await orden() === SOL.m1.gana.join(), await orden());
  await p.reload(); await p.waitForTimeout(400);
  ok("al volver a abrir sigue el programa, con su cultivo", await orden() === SOL.m1.gana.join() && (await p.locator("#codigo").innerText()).includes("sembrar(TOMATE)"), await orden());
  await p.click("#run"); await p.waitForFunction(() => __granja.ve.gotas > 0.2); await foto(p, "2-regando");
  await p.click("#run"); await p.waitForTimeout(200); ok("«Detener» reinicia la granja", await p.locator("#n-semillas").innerText() === "3" && (await p.locator("#run").innerText()).includes("Iniciar"));
  await p.click("#veloz"); await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("se gana jugando con animación", true); await foto(p, "3-ganaste");
  await p.click("#sig"); await p.click("[data-new=rep]"); await p.locator("#wsp .stk .stk").waitFor();
  const [veces, ...dentro] = SOL.m2.gana[0]; for (const t of dentro) { const q = await p.locator("#wsp .stk .stk").boundingBox(); await llevar(`[data-new=${t}]`, q.x + 40, q.y + q.height - 3); }
  await p.fill("#wsp input", String(veces)); await p.locator("#wsp input").press("Tab");
  ok("se arma un «repetir» arrastrando bloques adentro", await p.evaluate(([n, d]) => prog.setup.length === 1 && prog.setup[0].n === n && prog.setup[0].body.map((x) => x.type).join() === d, [veces, dentro.join()]), await p.evaluate(() => JSON.stringify(prog)));
  await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("la misión 2 se gana armada a mano", true); await foto(p, "m2-ganada");
  await p.click("#borrar"); ok("«Borrar todo» deja vacío", await p.locator("#wsp [data-b]").count() === 0);
  await p.context().browser().close();
}
async function sensor() { /* la misión 4 con animación, como la ve el alumno */
  const p = await abrir(1366, 768, { ganadas: ["m1", "m2", "m3"], progs: { m4: { setup: bloques(SOL.m4.gana) } } });
  await p.click("#verCircuito"); await p.waitForTimeout(200); await foto(p, "circuito"); await p.click("#circuito form button");
  ok("m4 escribe código de Arduino de verdad", (await p.locator("#codigo").innerText()).includes("Serial.println(analogRead(A0));") && (await p.locator("#codigo").innerText()).includes("Serial.begin(9600);"));
  await p.click("#run"); await p.waitForFunction(() => document.querySelectorAll("#lineas li").length === 2, null, { timeout: 60000 }); await p.evaluate(() => { ve.z = 57; }); await foto(p, "m4-midiendo");
  await p.waitForSelector("#preg:not([hidden])", { timeout: 60000 }); ok("al terminar de medir aparece la pregunta", true); await p.context().browser().close();
}
async function celular() {
  const p = await abrir(390, 844, null, { isMobile: true, hasTouch: true }), cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  for (const t of SOL.m1.gana.slice(0, 4)) await p.tap(`[data-new=${t}]`);
  ok("en el celular tocar agrega bloques", await p.locator("#wsp .blk").count() === 4); ok("en el celular nada se sale de la pantalla", await cabe()); await foto(p, "4-celular");
  await p.tap("#mision details:nth-of-type(2) summary"); await foto(p, "5-celular-pista"); ok("en el celular la pista no tapa la granja", (await p.locator("#lienzo").boundingBox()).height > 150, "granja muy baja");
  await p.tap("[data-m=libre]"); ok("en el celular «Mi granja» cabe", await cabe() && (await p.locator("#lienzo").boundingBox()).height > 150 && (await p.locator("#wsp").boundingBox()).height > 120, JSON.stringify([await p.locator("#lienzo").boundingBox(), await p.locator("#wsp").boundingBox()])); await foto(p, "celular-libre");
  await p.tap("#bEquipo"); ok("un alumno nuevo solo tiene el primer dron", await p.locator("[data-que=dron]:enabled").count() === 1); await foto(p, "celular-tienda");
  await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), { ganadas: ["m1", "m2", "m3"], progs: { m4: { setup: bloques(SOL.m4.gana) } } }); await p.reload(); await p.waitForTimeout(300); await probar(p, { setup: SOL.m4.gana }); ok("en el celular la misión 4 cabe y nada tapa «Responder» ni el menú", await cabe() && await p.evaluate(() => { const r = $("#preg button").getBoundingClientRect(), n = $("#misiones"); return [0.1, 0.5, 0.9].every((k) => document.elementFromPoint(r.left + r.width * k, r.bottom - 4) === $("#preg button")) && n.scrollWidth <= n.clientWidth + 1; })); await foto(p, "celular-m4");
  await p.context().browser().close();
}
(async () => {
  execFileSync(process.execPath, [path.join(__dirname, "build.mjs")], { stdio: "inherit" });
  /* De 3 en 3 ventanas: con más, una computadora de 4 núcleos se ahoga y las esperas fallan */
  const cola = [libre, misiones, alumno, economia, celular, sensor], una = async () => { for (let f; (f = cola.shift());) await f().catch((e) => ok(`la prueba «${f.name}» se cayó`, false, e.message)); };
  await Promise.all([una(), una(), una()]);
  ok("sin errores", !errores.length, errores.slice(0, 4).join(" | ")); ok("sin pedir nada a internet", !red.length, red.join(" "));
  console.log(fallas ? `\n${fallas} FALLA(S)` : "\n0 fallos"); process.exit(fallas ? 1 : 0);
})();
