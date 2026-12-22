/* Construye el juego, lo abre como con doble clic y lo prueba en varias ventanas a la vez.   node prueba.cjs [carpeta para capturas] [partes: libre,unidades...] */
const { execFileSync } = require("child_process"), path = require("path"), { pathToFileURL } = require("url"), { chromium } = require("playwright");
let SOL; try { SOL = require("./soluciones.json"); } catch (e) { console.log("Falta soluciones.json. Es privado y no está en GitHub: cópialo en esta carpeta."); process.exit(1); }
const HTML = pathToFileURL(path.join(__dirname, "granja-drones.html")).href, FOTOS = process.argv[2], PARTES = process.argv[3];
let fallas = 0; const ok = (n, c, d = "") => { if (!c) fallas++; console.log(c ? "ok   " : "FALLA", n, c ? "" : d); };
/* soluciones.json: "tipo", "tipo:opción", [veces, ...bloques] es repetir y ["wait", n] es esperar */
const bloques = (l = []) => l.map((b) => (typeof b === "string" ? { type: b.split(":")[0], op: b.split(":")[1] } : b[0] === "wait" ? { type: "wait", s: b[1] } : { type: "rep", n: b[0], body: bloques(b.slice(1)) }));
const errores = [], red = [], PAGINA = () => ({ CULTIVOS, ANIMALES, DRONES, MASCOTAS, ADORNOS, GRANEROS });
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

const abrirEj = (p, id) => p.evaluate((i) => abrir(i), id), lineas = async (p) => (await p.locator("#lineas li").allInnerTexts()).map(Number), bolsa = async (p) => +(await p.locator("#bolsa").innerText());
const responder = async (p, n) => { await p.fill("#resp", String(n)); await p.click("#preg button"); await p.waitForTimeout(80); };
const unidades12 = () => unidades(0, 2), unidades34 = () => unidades(2, 4);
async function unidades(desde, hasta) { /* todo el camino: Aprende, fáciles, medio, difícil y extremo de cada unidad */
  const p = await abrir(1366, 768, desde && { aprendidas: [0, 1], ganadas: ["u1a", "u1b", "m1", "u2a", "u2b", "m2"], monedas: 0 }, { deviceScaleFactor: 1 }), info = await p.evaluate(() => UNIDADES.map((u) => ({ paginas: u.aprende.map((q) => ({ id: q.id, buena: q.buena, n: q.opciones && q.opciones.length })), ejercicios: u.ejercicios.map((q) => ({ id: q.id, nivel: q.nivel, inicial: !!q.inicial, mezcla: q.mezcla, pista: q.pista })) })));
  const cerrada = (id) => p.evaluate((i) => cierre([...EJERCICIOS, ...PAGINAS].find((q) => q.id === i)), id); let total = 0;
  ok("cada unidad tiene fácil, medio, difícil y extremo, y los opcionales mezclan conceptos", info.every((u) => ["facil", "media", "dificil", "extrema"].every((n) => u.ejercicios.some((q) => q.nivel === n)) && u.ejercicios.every((q) => q.pista && (!/dif|ext/.test(q.nivel) || q.mezcla))));
  for (const [i, u] of info.entries()) {
    if (i < desde || i >= hasta) continue;
    const media = u.ejercicios.find((q) => q.nivel === "media").id; ok(`unidad ${i + 1}: los ejercicios esperan a «Aprende»`, await cerrada(u.ejercicios[0].id) && !(await cerrada(u.paginas[0].id)));
    await abrirEj(p, u.paginas[0].id);
    for (const g of u.paginas) {
      ok(`${g.id}: no se pasa sin verlo`, await p.locator("#pSig").isDisabled()); await p.evaluate(() => { rapido = true; });
      if (g.n) await p.click(`[data-op="${g.buena}"]`); else await p.click("#run"); await p.waitForFunction(() => acabada); await p.evaluate(() => { rapido = false; });
      const m = await p.locator("#msg").innerText(); ok(`${g.id}: termina bien`, g.n ? m.startsWith("¡Bien!") : m.startsWith("Así"), m); await p.click("#pSig");
    }
    if (!i) ok("al abrir un ejercicio la tierra vacía se ve vacía", await p.evaluate(() => { abrir("m1"); return ["brote0_1", "tomate0_1"].every((g) => mundo.grupos[g].esc < 0.03); }));
    if (i < 3) ok(`la unidad ${i + 2} sigue cerrada`, await cerrada(`u${i + 2}-0`));
    for (const q of u.ejercicios) {
      ok(`${q.id} (${q.nivel}) se abre en su momento`, !(await cerrada(q.id))); await abrirEj(p, q.id);
      if (q.inicial) { const r = await p.evaluate(async () => { rapido = true; await iniciar(); rapido = false; return !$("#gano").hidden || !$("#preg").hidden; }); ok(`${q.id} no se gana sin arreglarlo`, !r); }
      for (const [n, t] of Object.entries((SOL[q.id] || {}).noGana || {})) { const r = await probar(p, { setup: t }); ok(`${q.id} no se gana: ${n}`, !r.gana && r.msg && await p.locator("#preg").isHidden(), JSON.stringify(r)); }
      let r = await probar(p, { setup: SOL.nuevas[q.id] || SOL.u4e.medir });
      if (q.id === "u4e") {
        const a = await lineas(p); ok("u4e mide 8 y hay 3 secas", a.length === 8 && a.filter((n) => n > 700).length === 3, a.join());
        const { paso, seca, fin } = SOL.u4e, regar = (l) => ({ setup: [0, 4].flatMap((f) => [...l.slice(f, f + 4).flatMap((n) => [paso, ...(n > 700 ? seca : [])]), ...fin]) }), humeda = a.findIndex((n) => n <= 700);
        r = await probar(p, { setup: [...Array(humeda + 1).fill(paso), ...seca] }); ok("u4e: regar una húmeda no vale y cambia los números", !r.gana && r.msg.includes("cambiaron"), r.msg);
        ok("u4e: los números viejos ya no sirven", !(await probar(p, regar(a))).gana); await probar(p, { setup: SOL.u4e.medir }); r = await probar(p, regar(await lineas(p)));
      } else if (await p.locator("#preg").isVisible()) {
        const f = q.id === "u4d" ? Math.min : Math.max, g = q.id === "u4d" ? Math.max : Math.min; await responder(p, g(...await lineas(p))); ok(`${q.id} no se gana con el número equivocado`, await p.locator("#gano").isHidden());
        await probar(p, { setup: SOL.nuevas[q.id] }); await responder(p, f(...await lineas(p))); await p.waitForSelector("#gano:not([hidden])"); r = { gana: true };
      }
      total += { facil: 10, media: 30, dificil: 50, extrema: 80 }[q.nivel]; ok(`${q.id} se gana con su solución y paga`, r.gana && await bolsa(p) === total, r.msg);
      if (q.nivel === "media") ok(`con los fáciles y el medio se pasa la unidad ${i + 1}`, await p.evaluate((k) => pasada(k) && ganadas() === k + 1, i));
    }
  }
  if (hasta === 4) await p.click("[data-m=libre]"), ok("se llega a la granja de nivel 5", (await p.locator("#mCon").innerText()).includes("Nivel 5")); await p.context().browser().close();
}
const PASO4 = { aprendidas: [0, 1, 2, 3], ganadas: ["u1a", "u1b", "m1", "u2a", "u2b", "m2", "u3a", "u3b", "m3", "u4a", "u4b", "m4"] };
async function economia() {
  const p = await abrir(1366, 768); await p.click("[data-m=libre]"); await foto(p, "nivel1");
  ok("al inicio la granja es pequeña y aún no hay «repetir»", await p.evaluate(() => estado.mapa.flat().filter((t) => t === "T").length === 3) && await p.locator("[data-new=rep]").count() === 0);
  const [a, b] = Object.values(SOL.inicio), r1 = await probar(p, a); ok(`la primera cosecha (${r1.cosecha}) se vuelve monedas`, await bolsa(p) === r1.cosecha && r1.cosecha > 0);
  await probar(p, a); ok("repetir el mismo programa no da más monedas", await bolsa(p) === r1.cosecha);
  const r2 = await probar(p, b); ok(`mejorar el programa (${r2.cosecha}) paga solo la diferencia`, r2.cosecha > r1.cosecha && await bolsa(p) === r2.cosecha, JSON.stringify(r2));
  await p.click("#bEquipo"); ok("lo que no se ha abierto no se puede comprar", await p.locator("[data-k=halcon]").isDisabled() && await p.locator("[data-k=gato]").isDisabled());
  await p.click("[data-k=azul]"); ok("comprar pide confirmación", (await p.locator("[data-k=azul] .est").innerText()).includes("¿Comprar") && (await p.locator("#saldo").innerText()).includes(String(r2.cosecha)));
  await p.click("[data-k=azul]"); await p.click("[data-k=espanta]"); await p.click("[data-k=espanta]"); await p.click("#equipo form button"); await p.reload(); await p.waitForTimeout(400);
  ok("lo comprado y las monedas siguen al volver a abrir", await bolsa(p) === r2.cosecha - 30 && await p.evaluate(() => guardado.compras.join() === "azul,espanta" && guardado.granero === "azul"));
  await p.context().browser().close();
  const v = await abrir(1366, 768, { ganadas: ["m1", "m2"], monedas: 77 }); ok("una partida anterior conserva su nivel y sus monedas", await bolsa(v) === 77 && await v.evaluate(() => ganadas() === 2 && M.id === "u3-0")); await v.context().browser().close();
}
const todo = ["zanahoria", "maiz", "girasol", "frutilla", "calabaza", ..."GPOCVLKA", "abejorro", "nube", "colibri", "halcon", "gato", "llama", "espanta", "banderines", "fuente", "faroles", "globo", "tractor", "azul", "amarillo", "morado"];
const TODA = { ...PASO4, monedas: 0, compras: todo, adornos: ["espanta", "banderines", "fuente", "faroles", "globo", "tractor"], mascota: "llama" };
async function libre() {
  const p = await abrir(1366, 768, TODA, { deviceScaleFactor: 1 }), logros = [];
  await p.click("[data-m=libre]"); ok("los 8 tipos de animales tienen corral", await p.evaluate(() => Object.keys(ANIMALES).every((a) => estado.mapa.flat().includes(a) && CORRAL[a].cuantos >= 3)));
  /* Los animales caminan sin salirse del corral ni montarse uno sobre otro */
  const mal = await p.evaluate(() => { const g = {}, f = { grupo: (k, v) => { g[k] = v; } }, m = []; for (let t = 0; t < 90000; t += 700) { pasear(f, estado.mapa, t); estado.mapa.forEach((fila, i) => fila.forEach((a, c) => { if (!CORRAL[a] || a === "A") return; const [x, y] = lugar(estado.mapa, i, c), l = Object.keys(g).filter((k) => k.startsWith(`animal${i}_${c}_`)).map((k) => [-g[k].x - x, -g[k].y - y]); for (const q of l) if (Math.abs(q[0]) > 68 || Math.abs(q[1]) > 68) m.push(a + " sale"); l.forEach((q, n) => l.slice(n + 1).forEach((r) => { if (Math.hypot(q[0] - r[0], q[1] - r[1]) < (a === "G" || a === "P" ? 22 : 40)) m.push(a + " pegados"); })); })); } return [...new Set(m)]; });
  ok("los animales caminan con espacio y sin salirse", !mal.length, mal.join());
  for (const [n, prog] of Object.entries(SOL.libre)) { const r = await probar(p, prog); logros.push(r.cosecha); ok(`granja libre: ${n} da ${r.cosecha}`, r.gana && r.cosecha > 0 && r.turno >= 160, JSON.stringify(r)); }
  ok("programas distintos dan cosechas distintas", new Set(logros).size >= logros.length - 1, logros.join());
  const v = await probar(p, { loop: [[0, "regar"]] }); ok("un «por siempre» que no hace nada no cuelga el juego", v.gana, JSON.stringify(v));
  const usar = async (k) => { await p.click("#bEquipo"); await p.click(`[data-k=${k}]`); await p.click("#equipo form button"); }, rinde = {};
  for (const d of ["semillero", "abejorro", "nube", "colibri", "halcon"]) { await usar(d); rinde[d] = []; for (const n of ["maíz en todo el campo", "ronda de animales"]) rinde[d].push((await probar(p, SOL.libre[n])).cosecha); if (d === "nube") rinde.nubeFila = [(await probar(p, SOL.nube)).cosecha]; }
  console.log("      cada dron [maíz, animales]:", JSON.stringify(rinde));
  ok("cada dron tiene su momento", rinde.abejorro[0] > rinde.semillero[0] && rinde.colibri[1] > rinde.semillero[1] && rinde.halcon[0] > rinde.colibri[0] && rinde.halcon[1] >= rinde.colibri[1] && rinde.nubeFila[0] > rinde.semillero[0], JSON.stringify(rinde));
  const mejor = Math.max(...logros, ...Object.values(rinde).flat()), t = await p.evaluate(PAGINA), precio = Object.values(t).flatMap(Object.values).reduce((n, c) => n + c.precio, 0);
  ok(`no alcanza para todo: cuesta ${precio} y se ganan hasta ${680 + mejor}`, precio > 1.3 * (680 + mejor));
  for (const q of ["huerto", "animales", "dron", "todo"]) await p.click(`[data-v=${q}]`);
  const n = await p.evaluate(() => { let n; const c = Mundo3D.crear; Mundo3D.crear = (l, d) => { n = d.objetos.length; return c(l, d); }; prog.setup = limpiar(armar(["sembrar:maiz", "sembrar:frutilla", "sembrar:girasol"]), M); const t = performance.now(); montar(); Mundo3D.crear = c; return [n, Math.round(performance.now() - t)]; }); ok(`la granja con todo y 3 cultivos cabe en 9000 objetos (${n[0]}; ${n[1]} ms en armarse)`, n[0] <= 9000);
  await p.context().browser().close();
}
async function granjaFotos() { /* la granja con todo comprado, solo para mirarla */
  if (!FOTOS) return; const p = await abrir(1366, 768, TODA); await p.click("[data-m=libre]"); await p.evaluate(() => { prog.setup = limpiar(armar(["sembrar:maiz", "sembrar:frutilla", "sembrar:girasol"]), M); montar(); });
  await p.evaluate(() => { const k = ["maiz", "frutilla", "girasol"]; estado.turno = 60; estado.celdas.forEach((f, i) => f.forEach((q, j) => { if (estado.mapa[i][j] === "T") Object.assign(q, { t: 2, q: k[(i + j) % 3], desde: 0 }); else if (ANIMALES[estado.mapa[i][j]] && j % 2) Object.assign(q, { t: 2, desde: 0 }); })); Object.assign(ve, { vuela: true, z: ALTO }); }); await p.waitForTimeout(3000); await foto(p, "libre-todo"); await p.click("[data-v=animales]"); await foto(p, "libre-animales"); await p.click("[data-v=huerto]"); await foto(p, "libre-huerto");
  await p.context().browser().close();
}
async function alumno() { /* con el ratón y con animación, como un alumno */
  const p = await abrir(1366, 768); ok("un alumno nuevo empieza en «Aprende»", (await p.locator("#mTit").innerText()).startsWith("Aprende")); await foto(p, "aprende-1");
  await abrirEj(p, "u1-2"); await foto(p, "aprende-pregunta"); await p.evaluate((d) => { localStorage.setItem("granjaDrones.v2", JSON.stringify(d)); }, { aprendidas: [0, 1], ganadas: ["u1a", "u1b"] }); await p.reload(); await p.waitForTimeout(300);
  ok("se abre donde se quedó", await p.locator("#mTit").innerText() === "La primera siembra");
  const M1 = SOL.nuevas.m1; for (const t of M1.slice(1)) await p.click(`[data-new=${t}]`);
  const llevar = async (de, x, y) => { const a = await p.locator(de).first().boundingBox(); await p.mouse.move(a.x + 20, a.y + 16); await p.mouse.down(); await p.mouse.move(x, y, { steps: 8 }); await p.mouse.up(); };
  const orden = () => p.evaluate(() => [...document.querySelectorAll("#codigo [data-l]")].map((n) => n.textContent.trim().replace(/^dron\.|\(.*$/g, "")).join());
  await p.evaluate(() => { $("#wsp").scrollTop = 0; }); const b = await p.locator("#wsp .hat").boundingBox(); await llevar("[data-new=avanzar]", b.x + 40, b.y + b.height + 4);
  ok("arrastrar al comienzo pone el bloque primero", await orden() === M1.join(), await orden()); await p.reload(); await p.waitForTimeout(300);
  ok("al volver a abrir sigue el programa, con su cultivo", await orden() === M1.join() && (await p.locator("#codigo").innerText()).includes("sembrar(TOMATE)"), await orden());
  await p.click("#run"); await p.waitForFunction(() => __granja.ve.gotas > 0.2); await p.click("#run"); await p.waitForTimeout(200); ok("«Detener» reinicia la granja", await p.locator("#n-semillas").innerText() === "3" && (await p.locator("#run").innerText()).includes("Iniciar"));
  await p.click("#veloz"); await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("se gana jugando con animación", (await p.locator("#gTit").innerText()).includes("Unidad 1 pasada")); await foto(p, "unidad-pasada");
  await abrirEj(p, "m2"); await p.click("[data-new=rep]"); await p.locator("#wsp .stk .stk").waitFor(); const [veces, ...dentro] = SOL.nuevas.m2[0];
  for (const t of dentro) { const q = await p.locator("#wsp .stk .stk").boundingBox(); await llevar(`[data-new=${t}]`, q.x + 40, q.y + q.height - 3); }
  await p.fill("#wsp input", String(veces)); await p.locator("#wsp input").press("Tab");
  ok("se arma un «repetir» arrastrando bloques adentro", await p.evaluate(([n, d]) => prog.setup.length === 1 && prog.setup[0].n === n && prog.setup[0].body.map((x) => x.type).join() === d, [veces, dentro.join()]), await p.evaluate(() => JSON.stringify(prog)));
  await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("el medio de la unidad 2 se gana armado a mano", true);
  await p.click("#borrar"); ok("«Borrar» deja vacío", await p.locator("#wsp [data-b]").count() === 0); await abrirEj(p, "u2b"); await p.click("#wsp .bx >> nth=0"); await p.click("#borrar"); ok("«Reiniciar» devuelve el programa del ejercicio", await p.evaluate(() => contar(prog.setup) === 4));
  await p.click("#bUnidades"); await p.waitForTimeout(150); await foto(p, "unidades"); await p.context().browser().close();
}
async function sensor() {
  const p = await abrir(1366, 768, { ...PASO4, progs: { m4: { setup: bloques(SOL.nuevas.m4) } } }); await abrirEj(p, "m4");
  await p.click("#verCircuito"); await p.waitForTimeout(150); await p.click("#circuito form button"); const c = await p.locator("#codigo").innerText();
  ok("m4 escribe código de Arduino de verdad", c.includes("Serial.println(analogRead(A0));") && c.includes("Serial.begin(9600);")); await p.click("#veloz"); await p.click("#run");
  await p.waitForSelector("#preg:not([hidden])", { timeout: 60000 }); ok("al terminar de medir aparece la pregunta", true); await abrirEj(p, "u3e"); await foto(p, "extremo"); await p.context().browser().close();
}
async function celular() {
  const p = await abrir(390, 844, null, { isMobile: true, hasTouch: true }), cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), alto = async (q) => (await p.locator(q).boundingBox()).height;
  await foto(p, "celular-aprende"); await abrirEj(p, "u1-2"); ok("en el celular la pregunta de «Aprende» cabe", await cabe() && await alto("#lienzo") > 130 && await p.evaluate(() => { const m = $("#mision"); return m.scrollHeight <= m.clientHeight + 1; }), await alto("#lienzo"));
  await abrirEj(p, "m1"); for (const t of SOL.nuevas.m1.slice(0, 4)) await p.tap(`[data-new=${t}]`);
  ok("en el celular tocar agrega bloques", await p.locator("#wsp .blk").count() === 4); ok("en el celular nada se sale de la pantalla", await cabe());
  await p.tap("#mision details:nth-of-type(2) summary"); ok("en el celular la pista no tapa la granja", await alto("#lienzo") > 130, await alto("#lienzo"));
  await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), { ...PASO4, compras: [..."GPOCVLKA"] }); await p.reload(); await p.waitForTimeout(300); await p.tap("[data-m=libre]");
  ok("en el celular «Mi granja» cabe", await cabe() && await alto("#lienzo") > 150 && await alto("#wsp") > 100, `${await alto("#lienzo")} ${await alto("#wsp")}`); await foto(p, "celular-libre");
  await p.tap("#bUnidades"); await p.waitForTimeout(150); ok("en el celular el menú de unidades cabe", await cabe()); await foto(p, "celular-unidades"); await p.tap("#mapa form button");
  await abrirEj(p, "m4"); await probar(p, { setup: SOL.nuevas.m4 }); ok("en el celular nada tapa «Responder»", await cabe() && await p.evaluate(() => { const r = $("#preg button").getBoundingClientRect(); return [0.1, 0.5, 0.9].every((k) => document.elementFromPoint(r.left + r.width * k, r.bottom - 4) === $("#preg button")); }));
  await p.context().browser().close();
}
(async () => {
  if (!PARTES) execFileSync(process.execPath, [path.join(__dirname, "build.mjs")], { stdio: "inherit" });
  /* De 3 en 3 ventanas: con más, una computadora de 4 núcleos se ahoga y las esperas fallan */
  const cola = [libre, unidades12, unidades34, alumno, celular, economia, sensor, granjaFotos].filter((f) => !PARTES || PARTES.split(",").includes(f.name)), una = async () => { for (let f; (f = cola.shift());) await f().catch((e) => ok(`la prueba «${f.name}» se cayó`, false, e.message)); };
  await Promise.all([una(), una(), una()]);
  ok("sin errores", !errores.length, errores.slice(0, 4).join(" | ")); ok("sin pedir nada a internet", !red.length, red.join(" "));
  console.log(fallas ? `\n${fallas} FALLA(S)` : "\n0 fallos"); process.exit(fallas ? 1 : 0);
})();
