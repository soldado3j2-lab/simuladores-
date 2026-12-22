/* Construye el juego, lo abre como con doble clic y lo prueba en varias ventanas a la vez.   node prueba.cjs [carpeta para capturas] [partes: libre,unidades...] */
const { execFileSync } = require("child_process"), path = require("path"), { pathToFileURL } = require("url"), { chromium } = require("playwright");
let SOL; try { SOL = require("./soluciones.json"); } catch (e) { console.log("Falta soluciones.json. Es privado y no está en GitHub: cópialo en esta carpeta."); process.exit(1); }
const HTML = pathToFileURL(path.join(__dirname, "granja-drones.html")).href, FOTOS = process.argv[2], PARTES = process.argv[3];
let fallas = 0; const ok = (n, c, d = "") => { if (!c) fallas++; console.log(c ? "ok   " : "FALLA", n, c ? "" : d); };
/* soluciones.json usa la notación de «armar» (src/misiones.js) */
const armar = new Function(require("fs").readFileSync(path.join(__dirname, "src/misiones.js"), "utf8") + ";return armar")();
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
const probar = (p, prog) => p.evaluate((x) => __granja.probar(x), prog);

const abrirEj = (p, id) => p.evaluate((i) => abrir(i), id), lineas = async (p) => (await p.locator("#lineas li").allInnerTexts()).map(Number), bolsa = async (p) => +(await p.locator("#bolsa").innerText());
const responder = async (p, n) => { await p.fill("#resp", String(n)); await p.click("#preg button"); await p.waitForTimeout(80); };
const unidades12 = () => unidades(0, 2), unidades34 = () => unidades(2, 4), unidades5 = () => unidades(4, 5), unidades6 = () => unidades(5, 6), unidades7 = () => unidades(6, 7), unidades8 = () => unidades(7, 8), unidades9 = () => unidades(8, 9), unidades10 = () => unidades(9, 10), unidades11 = () => unidades(10, 11), unidades12b = () => unidades(11, 12), selva = () => unidades(12, 13), sabana = () => unidades(13, 14), pantano = () => unidades(14, 15);
/* Una solución es la lista de arriba, o { setup, fun } si tiene receta */
const de = (t) => (Array.isArray(t) ? { setup: t } : t);
/* Partida con las primeras n unidades pasadas */
const con = (n) => ({ aprendidas: [...Array(n).keys()], ganadas: [...Array(n).keys()].flatMap((i) => [`u${i + 1}a`, `u${i + 1}b`, `m${i + 1}`]), monedas: 0 });
async function unidades(desde, hasta) { /* todo el camino: Aprende, fáciles, medio, difícil y extremo de cada unidad */
  const p = await abrir(1366, 768, desde && con(desde), { deviceScaleFactor: 1 }), info = await p.evaluate(() => TODAS.map((u) => ({ paginas: u.aprende.map((q) => ({ id: q.id, buena: q.buena, n: q.opciones && q.opciones.length, reto: !!q.reto })), ejercicios: u.ejercicios.map((q) => ({ id: q.id, nivel: q.nivel, inicial: !!q.inicial, mezcla: q.mezcla, pista: q.pista })) })));
  const cerrada = (id) => p.evaluate((i) => cierre(TODAS.flatMap((u) => [...u.aprende, ...u.ejercicios]).find((q) => q.id === i)), id); let total = 0;
  ok("cada unidad tiene fácil, medio, difícil y extremo, y los opcionales mezclan conceptos", info.every((u) => ["facil", "media", "dificil", "extrema"].every((n) => u.ejercicios.some((q) => q.nivel === n)) && u.ejercicios.every((q) => q.pista && (!/dif|ext/.test(q.nivel) || q.mezcla))));
  for (const [i, u] of info.entries()) {
    if (i < desde || i >= hasta) continue;
    const media = u.ejercicios.find((q) => q.nivel === "media").id; ok(`unidad ${i + 1}: los ejercicios esperan a «Aprende»`, await cerrada(u.ejercicios[0].id) && !(await cerrada(u.paginas[0].id)));
    await abrirEj(p, u.paginas[0].id);
    for (const g of u.paginas) {
      ok(`${g.id}: no se pasa sin verlo`, await p.locator("#pSig").isDisabled()); await p.evaluate(() => { rapido = true; });
      const arreglo = SOL.nuevas[g.id]; if (arreglo) { await p.click("#run"); await p.waitForFunction(() => !corriendo && !$("#msg").hidden); ok(`${g.id}: sin arreglarlo no avanza`, await p.locator("#pSig").isDisabled() && (await p.locator("#msg").innerText()).includes(g.id === "u1-2" ? "todavía no hay semilla" : g.reto ? "te toca a ti" : i < 12 ? "nadie lo escucha" : g.id === "u13-4" ? "no come fruta" : "Aquí no hay ningún animal")); await p.evaluate((x) => { for (const k of ["setup", "fun", "dos"]) prog[k] = limpiar(armar(x[k]), M); cambiar(); }, arreglo); }
      if (g.n) await p.click(`[data-op="${g.buena}"]`); else await p.click("#run"); await p.waitForFunction(() => acabada); await p.evaluate(() => { rapido = false; });
      const m = await p.locator("#msg").innerText(); ok(`${g.id}: termina bien`, g.n ? m.startsWith("¡Bien!") : m.startsWith("Así"), m); await p.click("#pSig");
    }
    if (!i) ok("al abrir un ejercicio la tierra vacía se ve vacía", await p.evaluate(() => { abrir("m1"); return ["brote0_1", "tomate0_1"].every((g) => mundo.grupos[g].esc < 0.03); }));
    if (i !== 11 && i < info.length - 1) ok(`la unidad ${i + 2} sigue cerrada`, await cerrada(`u${i + 2}-0`));
    for (const q of u.ejercicios) {
      ok(`${q.id} (${q.nivel}) se abre en su momento`, !(await cerrada(q.id))); await abrirEj(p, q.id);
      if (q.inicial) { const r = await p.evaluate(async () => { rapido = true; await iniciar(); rapido = false; return !$("#gano").hidden || !$("#preg").hidden; }); ok(`${q.id} no se gana sin arreglarlo`, !r); }
      for (const [n, t] of Object.entries((SOL[q.id] || {}).noGana || {})) { const r = await probar(p, de(t)); ok(`${q.id} no se gana: ${n}`, !r.gana && r.msg && await p.locator("#preg").isHidden(), JSON.stringify(r)); }
      let r = await probar(p, de(SOL.nuevas[q.id] || SOL.u4e.medir));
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
      if (q.nivel === "media") ok(`con los fáciles y el medio se pasa la unidad ${i + 1}`, await p.evaluate((k) => pasada(k) && ganadas() === Math.min(k + 1, 12), i));
    }
  }
  if (desde > 11) { await p.click("#bLibre"); ok("se llega a la reserva y conserva sus monedas", await p.evaluate(() => M.libre && !!M.bioma) && await bolsa(p) === total); await p.context().browser().close(); return; }
  await p.click("[data-m=libre]"); ok(`se llega a la granja de nivel ${hasta + 1}`, (await p.locator("#mCon").innerText()).includes(`Nivel ${hasta + 1}`)); await p.context().browser().close();
}
const PASO4 = con(4), GANABLE = 12 * 180;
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
  ok(`no alcanza para todo: cuesta ${precio} y se ganan hasta ${GANABLE + mejor}`, precio > 1.3 * (GANABLE + mejor));
  for (const q of ["huerto", "animales", "dron", "todo"]) await p.click(`[data-v=${q}]`);
  const n = await p.evaluate(() => { let n; const c = Mundo3D.crear; Mundo3D.crear = (l, d) => { n = d.objetos.length; return c(l, d); }; prog.setup = limpiar(armar(["sembrar:maiz", "sembrar:frutilla", "sembrar:girasol"]), M); const t = performance.now(); montar(); Mundo3D.crear = c; return [n, Math.round(performance.now() - t)]; }); ok(`la granja con todo y 3 cultivos cabe en 9000 objetos (${n[0]}; ${n[1]} ms en armarse)`, n[0] <= 9000);
  await p.context().browser().close();
}
async function libre8() { /* lo que cambia en «Mi granja» con las unidades 5, 6 y 7 */
  const p = await abrir(1366, 768, { ...TODA, ...con(7) }, { deviceScaleFactor: 1 }), da = {}; await p.click("[data-m=libre]");
  ok("en el nivel 8 están los bloques de las 7 unidades", await p.evaluate(() => ["siy", "encender"].every((b) => bloquesDe(M).includes(b)) && !bloquesDe(M).includes("hasta")) && await p.evaluate(() => estado.mapa.flat().filter((t) => t === "T").length) === 28);
  for (const [n, t] of Object.entries(SOL.libre8)) { const r = await probar(p, t); da[n] = r.cosecha; ok(`nivel 8: ${n} da ${r.cosecha}`, r.gana && r.cosecha > 0 && r.turno >= 160, JSON.stringify(r)); }
  const [sin, si, luz, aire] = Object.values(da); ok("«si» rinde más que no preguntar, y luz y ventilador suman", si > sin && luz > si && aire > luz, JSON.stringify(da));
  ok(`tampoco alcanza para todo con el mejor programa (${aire})`, await p.evaluate(PAGINA).then((t) => Object.values(t).flatMap(Object.values).reduce((n, c) => n + c.precio, 0)) > 1.3 * (GANABLE + aire));
  await p.waitForTimeout(1500); ok("de noche oscurece", await p.evaluate(() => dia < 0.7)); await p.evaluate(() => { rapido = false; }); await foto(p, "noche");
  await p.click("#otra"); await p.click("#mision details >> nth=0"); ok("los consejos explican la noche", (await p.locator("#mExp").innerText()).includes("turno 110")); await p.context().browser().close();
}
async function libre11() { /* «Mi granja» con las unidades 8, 9 y 10 */
  const compras = [...todo, "sandia", "uva", "pina", "cacao", "rosa", "condor", "pelicano", "fragata", "cuy", "tortuga", "oso", "carreta", "focos", "bote", "puesto", "verde", "celeste"], adornos = [...TODA.adornos, "carreta", "focos", "bote", "puesto"];
  const p = await abrir(1366, 768, { ...TODA, ...con(10), compras, adornos, dron: "fragata", mascota: "oso", granero: "celeste" }, { deviceScaleFactor: 1 }), da = []; await p.click("[data-m=libre]");
  ok("en el nivel 11 los bloques están en grupos", await p.evaluate(() => bloquesDe(M).includes("repn") && !bloquesDe(M).includes("enviar")) && await p.locator("[data-new=mover]").isVisible() && !(await p.locator("[data-new=hasta]").isVisible()));
  await p.click("[data-grupo=control]"); ok("el grupo Control muestra los suyos", await p.locator("[data-new=hasta]").isVisible() && !(await p.locator("[data-new=mover]").isVisible())); await p.click("[data-grupo=datos]"); ok("y Datos también", await p.locator("[data-new=trabajar]").isVisible());
  for (const [n, t] of Object.entries(SOL.libre11)) { const r = await probar(p, t); da.push(r.cosecha); ok(`nivel 11: ${n} da ${r.cosecha}`, r.gana && r.cosecha > 0 && r.turno >= 160, JSON.stringify(r)); }
  ok("la receta y el mercado rinden más", da[1] > da[0], da.join());
  const precio = await p.evaluate(PAGINA).then((t) => Object.values(t).flatMap(Object.values).reduce((n, c) => n + c.precio, 0)), mejor = Math.max(...da); ok(`no alcanza para todo: cuesta ${precio} y se ganan hasta ${GANABLE + mejor}`, precio > 1.3 * (GANABLE + mejor));
  const r = await probar(p, { loop: [["hasta:luz<100", "encender:luz"]] }); ok("un «repetir hasta» sin salida no cuelga la granja", r.msg.includes("vueltas"), JSON.stringify(r));
  const n = await p.evaluate(() => { let n; const c = Mundo3D.crear; Mundo3D.crear = (l, d) => { n = d.objetos.length; return c(l, d); }; prog = { setup: limpiar(armar(["sembrar:uva", "sembrar:rosa"]), M), loop: [], fun: limpiar(armar(["sembrar:cacao"]), M), dos: [] }; montar(); Mundo3D.crear = c; return n; }); ok(`con todo comprado cabe en 9000 objetos (${n})`, n <= 9000);
  await p.evaluate(() => { const k = ["cacao", "rosa", "uva"]; estado.turno = 60; estado.celdas.forEach((f, i) => f.forEach((q, j) => { if (estado.mapa[i][j] === "T") Object.assign(q, { t: 2, q: k[(i + j) % 3], desde: 0 }); })); Object.assign(ve, { vuela: true, z: ALTO }); decir(""); }); await p.waitForTimeout(2500); await foto(p, "libre-nivel11"); await p.context().browser().close();
}
const TODA13 = () => ({ ...TODA, ...con(12), compras: [...todo, "sandia", "uva", "pina", "cacao", "rosa", "banano", "condor", "pelicano", "fragata", "cuy", "tortuga", "oso", "robot", "carreta", "focos", "bote", "puesto", "conejos", "guacamayos", "venados", "verde", "celeste", "dorado"], adornos: [...TODA.adornos, "carreta", "focos", "bote", "puesto", "conejos", "guacamayos", "venados"], dron: "fragata", mascota: "robot", granero: "dorado" });
async function libre13() { /* «Mi granja» terminada: segundo dron, animales libres y diploma */
  const p = await abrir(1366, 768, TODA13(), { deviceScaleFactor: 1 }), da = []; ok("con todo pasado se abre «Mi granja» con todos los bloques", await p.evaluate(() => M.libre && bloquesDe(M).length === M.bloques.length && !!estado.otro && !!mundo.grupos.dron2));
  for (const [n, t] of Object.entries(SOL.libre13)) { const r = await probar(p, t); da.push(r.cosecha); ok(`nivel 13: ${n} da ${r.cosecha}`, r.gana && r.cosecha > 0 && r.turno >= 160, JSON.stringify(r)); }
  ok("dos drones rinden más que uno", da[1] > da[0], da.join());
  const precio = await p.evaluate(PAGINA).then((t) => Object.values(t).flatMap(Object.values).reduce((n, c) => n + c.precio, 0)), mejor = Math.max(...da); ok(`no alcanza para todo: cuesta ${precio} y se ganan hasta ${GANABLE + mejor}`, precio > 1.3 * (GANABLE + mejor));
  const r = await probar(p, { loop: ["enviar:rojo"] }); ok("un mensaje que nadie escucha avisa y no cuelga", r.msg.includes("nadie lo escucha"), JSON.stringify(r));
  ok("los animales libres pasean sin meterse al granero ni a los corrales", await p.evaluate(() => { const f = { grupos: mundo.grupos, grupo: (k, v) => { l.push([k, -v.x, -v.y]); } }, l = []; for (let t = 0; t < 200000; t += 900) sueltos(f, t); return l.length > 1000 && l.every(([k, x, y]) => k.includes("guaca") || (k.includes("venado") ? x > 415 && x < 545 : y > 340 && y < 520 && x > -330)); }));
  const n = await p.evaluate(() => { let n; const c = Mundo3D.crear; Mundo3D.crear = (l, d) => { n = d.objetos.length; return c(l, d); }; prog = { setup: limpiar(armar(["sembrar:uva", "sembrar:banano"]), M), loop: [], fun: [], dos: limpiar(armar([["recibir:azul", "sembrar:cacao"]]), M) }; montar(); Mundo3D.crear = c; return n; }); ok(`con todo comprado cabe en 9000 objetos (${n})`, n <= 9000);
  await p.evaluate(() => { const k = ["cacao", "banano", "uva"]; estado.turno = 60; estado.celdas.forEach((f, i) => f.forEach((q, j) => { if (estado.mapa[i][j] === "T") Object.assign(q, { t: 2, q: k[(i + j) % 3], desde: 0 }); })); Object.assign(V1, { vuela: true, z: ALTO }); Object.assign(V2, { vuela: true, z: ALTO, x: -124, y: 46 }); decir(""); }); await p.waitForTimeout(2500); await foto(p, "libre-nivel13");
  await p.click("#bUnidades"); await p.click("#bDiploma"); const vacio = await p.evaluate(() => $("#papel").toDataURL()); await p.fill("#dNombre", "Estudiante de prueba"); ok("el diploma lleva el nombre que escribe", await p.evaluate((v) => $("#papel").toDataURL() !== v, vacio)); await foto(p, "diploma");
  const [baja] = await Promise.all([p.waitForEvent("download"), p.click("#dGuardar")]); ok("el diploma se guarda como imagen", baja.suggestedFilename().endsWith(".png")); ok("el nombre no queda guardado", await p.evaluate(() => !JSON.stringify(localStorage).includes("Estudiante"))); await p.context().browser().close();
}
async function equipoAMano() { /* arma los dos programas tocando y arrastrando */
  const p = await abrir(1366, 768, { ...con(10), aprendidas: [...Array(11).keys()], ganadas: [...con(10).ganadas, "u11a", "u11b"] }); await abrirEj(p, "m11"); await p.evaluate(() => { $("#bUnidades").click(); }); ok("sin terminar no hay diploma", await p.locator("#bDiploma").isHidden()); await p.click("#mapa form button");
  await p.click("[data-new=avanzar]"); await p.click("[data-new=recibir]"); await p.click("[data-raiz=dos]"); await p.click("[data-new=avanzar]"); await p.click("[data-new=regar]"); await p.click("[data-new=recibir]"); await p.locator('#wsp [data-stack=dos] > [data-b] > .chd [data-f=op]').last().selectOption("verde"); await p.click("[data-new=recoger]");
  ok("«al recibir» va al ayudante y los toques entran en él", await p.evaluate(() => prog.setup.length === 1 && prog.dos.map((b) => b.op + b.body.length).join() === "azul2,verde1"), await p.evaluate(() => JSON.stringify(prog)));
  await p.evaluate((x) => { prog.setup = limpiar(armar(x.setup), M); prog.dos = limpiar(armar(x.dos), M); cambiar(); }, SOL.nuevas.m11); await p.reload(); await p.waitForTimeout(300); ok("los dos programas siguen al volver a abrir", await p.evaluate(() => M.id === "m11" && prog.dos.length === 2 && prog.setup.length > 0));
  const c = await p.locator("#codigo").innerText(); ok("salen dos programas de Arduino", c.includes("enviar('A');") && c.includes("char mensaje = Serial.read();") && c.includes("if (mensaje == 'V') {") && (c.match(/void setup/g) || []).length === 2 && (c.match(/{/g) || []).length === (c.match(/}/g) || []).length, c);
  await p.click("#veloz"); await p.click("#run"); await p.waitForFunction(() => ve === V2, null, { timeout: 20000 }); await p.waitForTimeout(600); await foto(p, "equipo"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("el equipo gana con animación", (await p.locator("#gTit").innerText()).includes("Unidad 11 pasada"));
  await p.click("#run"); await p.waitForFunction(() => ve === V2, null, { timeout: 20000 }); await p.click("#run"); await p.waitForTimeout(300); ok("«Detener» en medio de un mensaje deja todo en su sitio", await p.evaluate(() => ve === V1 && !estado.dos && !corriendo && estado.c === 0 && V2.x < V1.x));
  await p.evaluate(() => { prog.dos = limpiar(armar(["avanzar"]), M); cambiar(); }); await p.click("#run"); ok("un bloque suelto en el ayudante avisa", (await p.locator("#msg").innerText()).includes("al recibir"));
  await p.click("#verCircuito"); ok("el circuito conecta dos Arduinos", (await p.locator("#planos").innerText()).includes("Otro Arduino")); await foto(p, "dos-arduinos"); await p.click("#circuito form button"); await p.context().browser().close();
}
async function recetaAMano() { /* arma «mi bloque» como un alumno: toca el letrero y agrega; y revisa el código y el circuito */
  const p = await abrir(1366, 768, { ...con(9), aprendidas: [...Array(10).keys()], ganadas: [...con(9).ganadas, "u10a", "u10b"] }), poner = (sel, v) => p.locator(sel).last().fill(String(v)).then(() => p.locator(sel).last().press("Tab")); await abrirEj(p, "m10");
  const { setup, fun } = SOL.nuevas.m10; for (const t of setup) { await p.click("[data-new=trabajar]"); await poner("#wsp [data-f=n]", t.split("::")[1]); }
  await p.click("[data-raiz=fun]"); await p.click("[data-new=repn]"); await p.click("[data-new=fila]");
  for (const t of fun[0].slice(1)) { await p.evaluate(() => $("#wsp .stk .stk").scrollIntoView({ block: "end" })); const o = await p.locator(`[data-new=${t}]`).boundingBox(), q = await p.locator("#wsp .stk .stk").boundingBox(); await p.mouse.move(o.x + 20, o.y + 14); await p.mouse.down(); await p.mouse.move(q.x + 40, q.y + q.height - 4, { steps: 8 }); await p.mouse.up(); }
  ok("se arma una receta con el ratón", await p.evaluate(() => prog.setup.map((b) => b.n).join() === "4,2,5" && prog.fun.map((b) => b.type).join() === "repn,fila" && prog.fun[0].body.length === 3), await p.evaluate(() => JSON.stringify(prog)));
  const c = await p.locator("#codigo").innerText(); ok("la receta sale como función de Arduino", c.includes("void trabajar(int numero) {") && c.includes("i < numero;") && c.includes("trabajar(4);") && c.indexOf("void trabajar") < c.indexOf("void setup") && (c.match(/{/g) || []).length === (c.match(/}/g) || []).length, c);
  await p.reload(); await p.waitForTimeout(300); ok("la receta sigue al volver a abrir", await p.evaluate(() => M.id === "m10" && prog.fun[0].body.length === 3)); await foto(p, "receta");
  await p.click("#veloz"); await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 45000 }); ok("se gana con animación", (await p.locator("#gTit").innerText()).includes("Unidad 10 pasada"));
  const r = await probar(p, { setup: ["trabajar::2"], fun: ["trabajar::2"] }); ok("una receta que se llama a sí misma avisa", !r.gana && r.msg.includes("sí mismo"), r.msg);
  await abrirEj(p, "m9"); await probar(p, de(SOL.nuevas.m9)); const d = await p.locator("#codigo").innerText(); ok("la variable y el display salen en Arduino", d.includes("int cuenta = 0;") && d.includes("cuenta = cuenta + 1;") && d.includes("mostrar(cuenta);") && d.includes("void mostrar(int numero)"), d); ok("el display muestra la cuenta", await p.locator("#n-display").innerText() === await p.locator("#n-cuenta").innerText());
  await p.click("#verCircuito"); ok("desde la unidad 8 el circuito se arma con una lista", await p.locator("#planos input").count() === 11 && (await p.locator("#cTit").innerText()).includes("armas tú") && await p.evaluate(() => $("#circuito").scrollTop === 0), await p.locator("#planos input").count()); await foto(p, "armar"); await p.click("#circuito form button");
  await abrirEj(p, "m8"); await probar(p, de(SOL.nuevas.m8)); const h = await p.locator("#codigo").innerText(); ok("«repetir hasta» sale como while", h.includes("while (!(analogRead(A2) > 600)) {") && h.includes("void bombear() {"), h); await p.context().browser().close();
}
async function decidirAMano() { /* arma un «si… si no» arrastrando, y comprueba que la suerte no alcanza */
  const p = await abrir(1366, 768, { ...con(5), aprendidas: [0, 1, 2, 3, 4, 5], ganadas: [...con(5).ganadas, "u6a", "u6b"] }); await abrirEj(p, "m6");
  const llevar = async (de, a) => { const o = await p.locator(de).first().boundingBox(), q = await p.locator(a).last().boundingBox(); await p.mouse.move(o.x + 20, o.y + 14); await p.mouse.down(); await p.mouse.move(q.x + 40, q.y + 12, { steps: 8 }); await p.mouse.up(); };
  await p.click("[data-new=sino]"); await llevar("[data-new=encender]", '[data-stack$=".body"]'); await llevar("[data-new=apagar]", '[data-stack$=".other"]');
  ok("se arrastra a cada camino del «si no»", await p.evaluate(() => { const b = prog.setup[0]; return prog.setup.length === 1 && b.body.map((q) => q.type).join() === "encender" && b.other.map((q) => q.type).join() === "apagar"; }), await p.evaluate(() => JSON.stringify(prog.setup)));
  await p.selectOption('#wsp [data-f="c1"]', "<"); await p.fill('#wsp [data-f="v1"]', "400"); await p.locator('#wsp [data-f="v1"]').press("Tab"); const c = await p.locator("#codigo").innerText();
  ok("la pregunta sale en Arduino", c.includes("if (analogRead(A1) < 400) {") && c.includes("} else {") && c.includes("digitalWrite(8, LOW);") && c.includes("pinMode(8, OUTPUT);"), c);
  await p.reload(); await p.waitForTimeout(300); ok("al volver a abrir sigue la decisión completa", await p.evaluate(() => { const b = prog.setup[0]; return b.c1 === "<" && b.v1 === 400 && b.other.length === 1; }));
  await foto(p, "decidir"); await abrirEj(p, "m5"); let suerte = "";
  for (let i = 0; i < 60 && !suerte; i++) { const r = await probar(p, { setup: SOL.m5.noGana["límite muy bajo"] }); ok2(!r.gana); if (r.msg.startsWith("Con estos")) suerte = r.msg; }
  ok("si sale por suerte, el juego lo prueba con otros números y no lo da por ganado", suerte && !malas2, suerte);
  await abrirEj(p, "u7d"); await p.click("#verCircuito"); ok("el circuito muestra solo las piezas del ejercicio", await p.evaluate(() => { const t = $("#planos").textContent; return t.includes("DHT11") && t.includes("LDR") && t.includes("simulado") && !t.includes("Sensor de humedad"); })); await p.click("#circuito form button"); await p.context().browser().close();
}
let malas2 = 0; const ok2 = (c) => { if (!c) malas2++; };
/* ---------- Biomas ---------- */
const LUGARES = ["selva", "sabana", "pantano"], enReserva = (p, b) => p.evaluate((x) => abrir("reserva-" + x), b);
const cambiarDatos = async (p, d) => { await p.evaluate((x) => localStorage.setItem("granjaDrones.v2", JSON.stringify(x)), d); await p.reload(); await p.waitForTimeout(300); };
async function reservas() { /* récords, álbum, animales sueltos y precios de los tres biomas */
  const p = await abrir(1366, 768, con(15), { deviceScaleFactor: 1 }), nuevo = {}; let suma = 0;
  ok("ninguna cosa de la tienda repite su clave", await p.evaluate(() => { const k = Object.values(TIENDA).flatMap(Object.keys); return new Set(k).size === k.length; }));
  ok("cada bioma tiene 12 animales, en lugares distintos y dentro del mapa", await p.evaluate(() => BIOMAS.every((u) => { const l = Object.values(FAUNA).filter((a) => a.bioma === u.bioma).map((a) => `${a.x},${a.y}`); return l.length === 12 && new Set(l).size === 12 && l.every((q) => /^[0-7],[0-5]$/.test(q) && q !== "0,0"); })));
  for (const b of LUGARES) { await enReserva(p, b); const r = await probar(p, Object.values(SOL.reservas[b])[0]); nuevo[b] = r.cosecha; suma += r.cosecha; ok(`${b}: con los primeros 4 animales da ${r.cosecha} y paga aparte su récord`, r.cosecha > 0 && await bolsa(p) === suma, JSON.stringify(r)); }
  ok("el álbum guarda las 12 especies fotografiadas", await p.evaluate(() => guardado.album.length === 12)); await p.click("#bAlbum"); ok("el álbum muestra las que tiene y esconde las que faltan", await p.locator("#especies figure").count() === 12 && await p.locator("#especies .falta").count() === 8); await p.click("#album form button");
  const datos = await p.evaluate(() => ({ ...guardado, compras: [FAUNA, ROBOTS, DECORADOS].flatMap(Object.keys), adornos: Object.keys(DECORADOS), robots: { selva: "libelula", sabana: "correcaminos", pantano: "brisa" }, album: [] })); await cambiarDatos(p, datos);
  for (const b of LUGARES) {
    await enReserva(p, b); const r = await probar(p, Object.values(SOL.reservas[b])[2]); ok(`${b}: con los 12 animales da ${r.cosecha}`, r.cosecha > 3 * nuevo[b], JSON.stringify(r)); await foto(p, `reserva-${b}`);
    const precio = await p.evaluate((x) => [FAUNA, ROBOTS, DECORADOS].flatMap(Object.values).filter((c) => c.bioma === x).reduce((n, c) => n + c.precio, 0), b); ok(`${b}: no alcanza para todo: cuesta ${precio} y se ganan hasta ${180 + r.cosecha}`, precio > 1.3 * (180 + r.cosecha));
    const mal = await p.evaluate(() => { const m = [], g = {}, f = { grupos: mundo.grupos, encender() {}, grupo: (k, v) => { g[k] = v; } }; for (const turno of [0, 130]) { estado.turno = turno; for (let t = 0; t < 90000; t += 700) { pasearB(f, estado, cosas, t); const l = Object.entries(g).filter(([, v]) => v.x !== undefined); if (l.length < 12) m.push("faltan"); l.forEach(([k, v], i) => { if (Math.abs(v.x) > 500 || Math.abs(v.y) > 400) m.push(k + " sale"); l.slice(i + 1).forEach(([q, w]) => { if (Math.hypot(v.x - w.x, v.y - w.y) < 45) m.push(k + " pegado a " + q); }); }); } } return [...new Set(m)]; }); ok(`${b}: los animales sueltos caminan sin salirse ni montarse`, !mal.length, mal.join());
    const n = await p.evaluate(() => { let n; const c = Mundo3D.crear; Mundo3D.crear = (l, d) => { n = d.objetos.length; return c(l, d); }; montar(); Mundo3D.crear = c; return n; }); ok(`${b}: con todo comprado cabe en 9000 objetos (${n})`, n <= 9000);
  }
  ok("se completa el álbum de 36 especies", await p.evaluate(() => guardado.album.length === 36)); ok("los 36 animales y los 4 robots tienen retrato", await p.evaluate(() => new Set([...Object.keys(FAUNA), ...Object.keys(MAQUINA)].map((k) => retrato(k))).size === 40));
  await p.waitForTimeout(1800); ok("en la reserva de noche oscurece", await p.evaluate(() => { estado.turno = 130; return new Promise((s) => setTimeout(() => s(dia < 0.7), 2500)); })); await foto(p, "reserva-noche");
  await enReserva(p, "selva"); let r = await probar(p, { setup: ["xy:6:4", "foto"] }); ok("de día el jaguar duerme y no hay foto", r.cosecha === 0); r = await probar(p, { setup: ["xy:9:9", "foto"] }); ok("salirse del mapa no cuelga la reserva", r.gana && r.cosecha === 0, JSON.stringify(r));
  r = await probar(p, { loop: ["foto"] }); ok("un «por siempre» sin animales termina el día", r.gana && r.turno >= 160, JSON.stringify(r)); await p.reload(); await p.waitForTimeout(300); ok("vuelve a abrir en el último bioma, con su récord", await p.evaluate(() => M.bioma === "selva" && guardado.records.selva > 100)); await p.context().browser().close();
}
async function zoologico() { /* cada especie con su comida y su cuidado, visitantes, senderos y letreros */
  const p = await abrir(1366, 768, con(15), { deviceScaleFactor: 1 }), todo = await p.evaluate(() => ({ ...guardado, compras: [FAUNA, DECORADOS].flatMap(Object.keys), adornos: Object.keys(DECORADOS) })); await cambiarDatos(p, todo);
  ok("los 36 animales tienen comida y cuidado, con su dibujo", await p.evaluate(() => Object.values(FAUNA).every((a) => COMIDAS[a.come] && CUIDADOS[a.cuida] && PLATO[a.come] && FICHA[a.come] && FICHA[a.cuida])));
  ok("en cada bioma hay al menos 4 comidas y los 4 cuidados", await p.evaluate(() => BIOMAS.every((u) => { const l = Object.values(FAUNA).filter((a) => a.bioma === u.bioma); return new Set(l.map((a) => a.come)).size >= 4 && new Set(l.map((a) => a.cuida)).size === 4; })));
  const mal = await p.evaluate(() => { const m = []; for (const u of BIOMAS) { abrir(u.reserva.id); for (const [k, x, y] of cosasDe(M)) { const e = estadoBioma(M, ROBOTS[robotDe(u.bioma)]), a = FAUNA[k], q = e.celdas[y][x], s = CUIDADOS[a.cuida]; if (a.noche) e.turno = 120; e.c = x; e.f = y; q.sano = 0; const v = leerB(e, q, s.s); if (!(s.c === ">" ? v > s.v : v < s.v)) m.push(k + " no avisa: " + v);
    for (const f of Object.keys(COMIDAS)) if (f !== a.come && !/no come/.test(enBioma(e, "dar", f))) m.push(k + " acepta " + f); for (const c of Object.keys(CUIDADOS)) if (c !== a.cuida && !/no necesita/.test(enBioma(e, "cuidar", c))) m.push(k + " acepta " + c); if (e.cosecha || e.visitas) m.push(k + " paga sin nada");
    const t1 = enBioma(e, "dar", a.come), v1 = e.visitas, t2 = enBioma(e, "cuidar", a.cuida), n = leerB(e, q, s.s); if (t1 || t2 || v1 || !e.visitas) m.push(`${k}: ${t1}${t2} visitas ${v1}/${e.visitas}`); if (s.c === ">" ? n > s.v : n < s.v) m.push(k + " sigue avisando"); const c0 = e.cosecha; enBioma(e, "dar", a.come); enBioma(e, "cuidar", a.cuida); if (e.cosecha !== c0) m.push(k + " paga dos veces"); } } return m; });
  ok("cada animal acepta solo lo suyo, avisa con su sensor y trae visitantes al quedar contento", !mal.length, mal.join(" · "));
  for (const b of LUGARES) {
    await enReserva(p, b); await p.waitForTimeout(600); ok(`${b}: 12 letreros con nombre y 12 dibujos de lo que necesitan`, await p.evaluate(() => $$("#letreros .placa b").length === 12 && $$("#letreros .pide svg").length >= 12 && [...$$("#letreros .pide")].every((n) => n.querySelector("svg"))));
    const pisa = await p.evaluate(() => { const m = [], g = {}, f = { grupos: mundo.grupos, encender() {}, grupo: (k, v) => { g[k] = v; } }; estado.visitas = 99; for (let t = 0; t < 120000; t += 900) { gente(f, estado, t); for (let i = 0; i < VISITANTES; i++) { const v = g["visita" + i], x = -v.x, y = -v.y; if (!v.ver) m.push("falta " + i); if (!(Math.abs(x - XE) < 15 || CAMINO.some((c) => Math.abs(y - yCamino(c)) < 14)) || Math.abs(x) > 520 || y < ENTRADA - 1) m.push(`fuera ${x | 0},${y | 0}`); } } return [...new Set(m)]; }); ok(`${b}: los visitantes caminan solo por los senderos`, !pisa.length, pisa.join());
    const antes = await p.evaluate(() => { reiniciar(); return cuantaGente(estado); }), r = await probar(p, Object.values(SOL.reservas[b])[2]); ok(`${b}: con los animales bien cuidados llega más gente`, antes === 3 && await p.evaluate(() => estado.visitas > 20 && cuantaGente(estado) > 7), JSON.stringify(r)); await foto(p, `zoo-${b}`);
  }
  await enReserva(p, "selva"); await probar(p, { setup: ["xy:2:1", "dar:fruta"] }); const c = await p.locator("#codigo").innerText(); ok("la comida sale en Arduino", c.includes("dron.alimentar(FRUTA);"), c);
  await probar(p, { setup: ["xy:6:1", ["si:temp>30", "cuidar:bano"]] }); const d = await p.locator("#codigo").innerText(); ok("el cuidado sale en Arduino, con su sensor", d.includes("dron.cuidar(BANO);") && /dht/i.test(d), d);
  await enReserva(p, "sabana"); const g = await probar(p, { setup: ["xy:3:1", "alimentar"] }); ok("un programa guardado con el bloque anterior no rompe la reserva", g.gana, JSON.stringify(g));
  await abrirEj(p, "u13-4"); await p.click("#veloz"); await p.click("#run"); await p.waitForFunction(() => !corriendo && $("#msg").textContent, null, { timeout: 45000 }); ok("con la comida equivocada el juego dice cuál es la suya", (await p.locator("#msg").innerText()).includes("no come fruta")); await foto(p, "comida-equivocada");
  await enReserva(p, "sabana"); await p.evaluate(() => { prog.setup = []; pintar(); }); await p.click("[data-new=dar]"); await p.locator("#wsp [data-f=op]").last().selectOption("carne"); await p.click("[data-new=cuidar]"); ok("los bloques nuevos se arman tocando", await p.evaluate(() => prog.setup.map((b) => `${b.type}:${b.op}`).join() === "dar:carne,cuidar:bano"), await p.evaluate(() => JSON.stringify(prog.setup)));
  await p.context().browser().close();
}
async function tiendaBiomas() { /* qué abre cada cosa y qué se puede comprar */
  const p = await abrir(1366, 768, con(9)); await p.click("#bUnidades"); ok("sin la unidad 10 la selva está cerrada", await p.evaluate(() => !!cierre(BIOMAS[0].aprende[0]))); await cambiarDatos(p, { ...con(10), monedas: 500 });
  await p.click("#bUnidades"); await p.click("[data-zona=selva]"); ok("con la unidad 10 se abre la selva, y su reserva espera a «Aprende»", !(await p.evaluate(() => cierre(BIOMAS[0].aprende[0]))) && await p.evaluate(() => !!cierre(BIOMAS[0].reserva) && !!cierre(BIOMAS[1].aprende[0]))); await foto(p, "lugares"); await p.click("#mapa form button");
  await p.click("#bEquipo"); await p.click("[data-puesto=selva]"); ok("antes de «Aprende» no se compran animales", await p.locator("[data-k=tucan]").isDisabled()); await p.click("#equipo form button");
  await cambiarDatos(p, { ...con(10), aprendidas: [...Array(10).keys(), 12], monedas: 100 }); await enReserva(p, "selva"); await p.click("#bEquipo"); ok("la tienda abre en el puesto del bioma", await p.locator("[data-k=mariposa]").isEnabled() && await p.locator("[data-k=jaguar]").isDisabled() && await p.locator("[data-k=libelula]").isDisabled());
  await p.click("[data-k=mariposa]"); await p.click("[data-k=mariposa]"); await p.click("#equipo form button"); ok("el animal comprado llega a la reserva", await bolsa(p) === 40 && await p.evaluate(() => cosas.some((q) => q[0] === "mariposa")));
  await cambiarDatos(p, { ...con(13), monedas: 400 }); await enReserva(p, "selva"); await p.click("#bEquipo"); await p.click("[data-k=libelula]"); await p.click("[data-k=libelula]"); await p.click("[data-k=cascada]"); await p.click("[data-k=cascada]"); await foto(p, "tienda-selva"); await p.click("#equipo form button"); ok("el robot nuevo queda en uso y el adorno puesto", await p.evaluate(() => robotDe("selva") === "libelula" && guardado.adornos.includes("cascada")) && await bolsa(p) === 50);
  await p.click("#bUnidades"); await p.click('[data-zona=""]'); await p.click("#lista .irA"); ok("se vuelve a la granja, con su propio dron", await p.evaluate(() => !M.bioma && M.libre && guardado.dron !== "libelula")); await p.context().browser().close();
}
async function posicionesAMano() { /* arma programas con posiciones como un alumno: toca, escribe y arrastra */
  const p = await abrir(1366, 768, { ...con(12), aprendidas: [...Array(13).keys()] }), poner = async (f, v) => { const q = p.locator(`#wsp [data-f=${f}]`).last(); await q.fill(String(v)); await q.press("Tab"); }; await abrirEj(p, "u13a"); const pasos = armar(SOL.nuevas.u13a);
  for (const b of pasos) { await p.click(`[data-new=${b.type}]`); if (b.type === "xy") { await poner("x", b.x); await poner("y", b.y); } }
  ok("se arma una ruta tocando y escribiendo x, y", await p.evaluate(() => prog.setup.filter((b) => b.type === "xy").map((b) => `${b.x},${b.y}`).join("|")) === pasos.filter((b) => b.type === "xy").map((b) => `${b.x},${b.y}`).join("|")); const c = await p.locator("#codigo").innerText(); ok("la posición sale en Arduino", c.includes(`dron.irA(${pasos[0].x}, ${pasos[0].y});`) && c.includes("dron.foto();"), c);
  await p.reload(); await p.waitForTimeout(300); ok("la ruta sigue al volver a abrir", await p.evaluate(() => M.id === "u13a" && prog.setup.length === 6)); await p.click("#run"); await p.waitForFunction(() => estado.c + estado.f > 0, null, { timeout: 20000 }); await p.click("#run"); await p.waitForTimeout(300); ok("«Detener» devuelve el dron al campamento", await p.evaluate(() => !corriendo && !estado.c && !estado.f));
  await p.click("#veloz"); await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 60000 }); ok("la ruta gana con animación y llena el álbum", await p.evaluate(() => guardado.album.length === 3)); await foto(p, "ruta");
  await cambiarDatos(p, { ...con(14), aprendidas: [...Array(15).keys()], ganadas: [...con(14).ganadas, "u15a", "u15b"] }); await abrirEj(p, "m15"); await p.click("[data-raiz=fun]"); await p.click("[data-new=xyv]"); await p.locator("#wsp .hat").first().click(); ok("la receta de dos números se arma tocando su letrero", await p.evaluate(() => prog.fun.map((b) => b.type).join() === "xyv"), await p.evaluate(() => JSON.stringify(prog)));
  await probar(p, de(SOL.nuevas.m15)); const d = await p.locator("#codigo").innerText(); ok("la receta sale como función de dos números", d.includes("void explorar(int x, int y) {") && d.includes("robot.irA(x, y);") && /explorar\(\d, \d\);/.test(d) && (d.match(/{/g) || []).length === (d.match(/}/g) || []).length, d);
  const r = await probar(p, { setup: ["explorar:1:1"], fun: ["explorar:1:1"] }); ok("una receta de dos números que se llama a sí misma avisa", !r.gana && r.msg.includes("sí mismo"), r.msg);
  await abrirEj(p, "u13d"); await p.click("#verCircuito"); ok("el circuito usa el sensor de sonido en A5", (await p.locator("#planos").innerText()).includes("A5")); await foto(p, "circuito-sonido"); await p.click("#circuito form button"); await p.context().browser().close();
}
/* Los 79 programas del botón «Ver solución», en tres grupos para no demorar */
const [botonA, botonB, botonC] = [0, 1, 2].map((k) => ({ [`boton${"ABC"[k]}`]: async () => {
  const p = await abrir(1366, 768, null, { deviceScaleFactor: 1 }), malas = []; await p.goto(HTML.replace("granja-drones.html", "granja-profesor.html"));
  const ids = (await p.evaluate(() => TODAS.flatMap((u) => [...u.ejercicios, ...u.aprende.filter((q) => SOLUCIONES[q.id])]).map((q) => q.id))).filter((x, i) => i % 3 === k);
  for (const id of ids) { const r = await p.evaluate(async (i) => { const corre = async () => { rapido = true; await iniciar(); rapido = false; if (!$("#preg").hidden) { $("#resp").value = buscada(M, estado).h; await $("#preg").onsubmit(new Event("submit")); } }; abrir(i); if (bSol.hidden) return "sin botón"; bSol.click(); await corre(); if (i === "u4e") { bSol.click(); await corre(); } return !$("#gano").hidden || (M.pagina !== undefined && acabada) ? "" : $("#msg").textContent; }, id); if (r) malas.push(`${id}: ${r}`); }
  ok(`${ids.length} ejercicios se ganan con lo que pone «Ver solución»`, ids.length > 20 && !malas.length, malas.join(" · ")); await p.context().browser().close();
} }[`boton${"ABC"[k]}`]));
async function claridad() { /* lo que confundía a un alumno nuevo */
  const p = await abrir(1366, 768, null, { deviceScaleFactor: 1 }), msg = () => p.locator("#msg").innerText();
  ok("toda página que pide un cambio tiene su solución de prueba", (await p.evaluate(() => PAGINAS.filter((q) => q.reto).map((q) => q.id))).every((id) => SOL.nuevas[id]));
  await abrirEj(p, "u1-1"); await probar(p, { setup: ["avanzar", "sembrar", "regar", "avanzar"] }); ok("un cambio a medias tampoco pasa, y dice cuál falta", await p.locator("#pSig").isDisabled() && (await msg()).includes("sembrar 1 (casilla 2)"), await msg());
  await abrirEj(p, "u1-2"); await foto(p, "en-medio"); const b = await p.locator("#wsp .blk").nth(1).boundingBox(), a = await p.locator("[data-new=sembrar]").boundingBox(); await p.mouse.move(a.x + 20, a.y + 16); await p.mouse.down(); await p.mouse.move(b.x + 30, b.y + 3, { steps: 8 }); await p.mouse.up();
  ok("se puede soltar un bloque en medio", await p.evaluate(() => prog.setup.map((q) => q.type).join()) === "avanzar,sembrar,regar", await p.evaluate(() => prog.setup.map((q) => q.type).join())); await p.evaluate(async () => { rapido = true; await iniciar(); rapido = false; }); ok("y la página se da por lograda", !(await p.locator("#pSig").isDisabled()));
  await abrirEj(p, "u1a"); let r = await probar(p, { setup: ["avanzar", "sembrar", "avanzar", "sembrar", "regar", "regar"] }); ok("un «regar» de más dice dónde está y qué hacer", /casilla 2.*otro lugar/.test(r.msg), r.msg);
  await abrirEj(p, "m3"); r = await probar(p, { setup: [[4, "avanzar", "sembrar", "regar"]] }); ok("si falta mucho dice cuántas, sin lista larga", /sembrar 8\./.test(r.msg), r.msg);
  await abrirEj(p, "u13a"); r = await probar(p, { setup: ["xy:1:1"] }); ok("en un bioma dice las posiciones que faltan", /tomar fotos: 3 en \(\d, \d\)/.test(r.msg), r.msg);
  await abrirEj(p, "libre"); await foto(p, "granja-ejemplo"); ok("«Mi granja» empieza con un ejemplo que funciona", await p.locator("#wsp .blk").count() === 5 && (await msg()).includes("ejemplo")); r = await p.evaluate(async () => { rapido = true; await iniciar(); rapido = false; return estado.cosecha; }); ok("el ejemplo cosecha un tomate", r === 6, r);
  await p.click("#borrar"); await p.reload(); await p.waitForTimeout(300); await abrirEj(p, "libre"); ok("si lo borra, no vuelve a salir", await p.locator("#wsp .blk").count() === 0); ok("explica los bloques que todavía no aprendió", (await p.locator("#mExp").textContent()).includes("esperar"));
  ok("los alumnos no ven los cuadros por segundo", await p.locator("#fps").isHidden());
  const varios = await p.evaluate(() => TODAS.flatMap((u, i) => [...u.aprende, ...u.ejercicios].map((q) => [i, q.id, `${q.titulo} ${q.texto || ""} ${q.meta} ${q.pista || ""} ${q.logro || ""}`])).filter(([i, , t]) => i > 0 && /receta/i.test(t)).map((q) => q[1])); ok("«mi bloque» se llama siempre igual", !varios.length, varios.join()); await p.context().browser().close();
}
async function profesor() { /* todo abierto, sin tocar el avance del alumno, y nada de esto en el juego público */
  const leer = (f) => require("fs").readFileSync(path.join(__dirname, f), "utf8"); ok("el juego público no trae el modo profesor", !/granjaDrones\.profesor|· Profesor|monedas = 9999/.test(leer("granja-drones.html"))); ok("git ignora la versión del profesor", leer(".gitignore").split("\n").includes("granja-profesor.html"));
  const p = await abrir(1366, 768, { aprendidas: [0], ganadas: ["u1a"], monedas: 7 }), alumno = () => p.evaluate(() => localStorage.getItem("granjaDrones.v2")), antes = await alumno(); await p.goto(HTML.replace("granja-drones.html", "granja-profesor.html")); await p.waitForTimeout(400);
  const cerradas = await p.evaluate(() => [LIBRE, ...TODAS.flatMap((u) => [...u.aprende, ...u.ejercicios, ...(u.reserva ? [u.reserva] : [])])].filter(cierre).map((q) => q.id)); ok("al profesor se le abren las 12 unidades y los 3 biomas", !cerradas.length, cerradas.join());
  ok("en su tienda no hay nada cerrado", await p.evaluate(() => Object.values(TIENDA).flatMap(Object.values).every((c) => !cierreTienda(c))) && await bolsa(p) === 9999);
  await abrirEj(p, "u15-0"); await foto(p, "profesor"); await p.click("#pSig"); ok("pasa las páginas de «Aprende» sin correrlas", await p.evaluate(() => M.id === "u15-1"));
  await p.click("#bUnidades"); await p.click("[data-zona=pantano]"); await foto(p, "profesor-menu"); await p.click("#lista [data-m=u15e]"); ok("entra a un extremo desde el menú", await p.evaluate(() => M.id === "u15e")); const r = await probar(p, de(SOL.nuevas.u15e)); ok("los ejercicios se ganan igual", r.gana, JSON.stringify(r));
  await p.evaluate(() => { guardado.monedas = 5; escribir(); }); await p.reload(); await p.waitForTimeout(300); ok("al volver a abrir recupera sus monedas y su lugar", await bolsa(p) === 9999 && await p.evaluate(() => !!M.bioma)); ok("no toca el avance del alumno en la misma computadora", await alumno() === antes && !!antes);
  ok("el juego público no trae soluciones ni su botón", !/SOLUCIONES|bSol/.test(leer("granja-drones.html")));
  await abrirEj(p, "m2"); const mia = await p.evaluate(() => { prog.setup = limpiar(armar(["avanzar"]), M); cambiar(); return JSON.stringify(prog.setup); }); await p.click("#bSol"); ok("«Ver solución» pone los bloques", await p.locator("#wsp .blk").count() > 2 && await p.locator("#bSol").innerText() === "Volver a lo mío"); await p.waitForTimeout(1500); await foto(p, "ver-solucion"); await p.click("#bSol"); ok("«Volver a lo mío» devuelve su programa", await p.evaluate(() => JSON.stringify(prog.setup)) === mia);
  await abrirEj(p, "libre"); ok("en la granja libre no hay botón", await p.locator("#bSol").isHidden());
  await abrirEj(p, "u15e"); await p.setViewportSize({ width: 390, height: 844 }); ok("la versión del profesor cabe en el celular", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.context().browser().close();
}
async function celularBiomas() {
  const p = await abrir(390, 844, con(15), { isMobile: true, hasTouch: true }), cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), alto = async (q) => (await p.locator(q).boundingBox()).height;
  for (const e of ["m13", "u13e", "m14", "u14e", "m15", "u15e"]) { await abrirEj(p, e); await probar(p, de(SOL.nuevas[e])); ok(`en el celular ${e} cabe con su programa`, await cabe() && await alto("#lienzo") > 100 && await alto("#wsp") > 80, `${await alto("#lienzo")} ${await alto("#wsp")}`); }
  for (const b of LUGARES) { await enReserva(p, b); ok(`en el celular la reserva de ${b} cabe`, await cabe() && await alto("#lienzo") > 130 && await alto("#wsp") > 80, `${await alto("#lienzo")} ${await alto("#wsp")}`); ok(`en el celular se lee el menú en ${b}`, await p.evaluate(() => { const n = $("#misiones"); return n.scrollWidth <= n.clientWidth + 1; })); }
  await foto(p, "celular-reserva"); await p.tap("#bAlbum"); await p.waitForTimeout(150); ok("en el celular el álbum cabe", await cabe() && await p.evaluate(() => $("#album").scrollWidth <= $("#album").clientWidth)); await foto(p, "celular-album"); await p.tap("#album form button"); await p.tap("#bEquipo"); await p.waitForTimeout(150); ok("en el celular la tienda del bioma cabe", await cabe() && await p.evaluate(() => $("#equipo").scrollWidth <= $("#equipo").clientWidth)); await p.context().browser().close();
}
async function granjaFotos() { /* la granja con todo comprado, solo para mirarla */
  if (!FOTOS) return; const p = await abrir(1366, 768, TODA); await p.click("[data-m=libre]"); await p.evaluate(() => { prog.setup = limpiar(armar(["sembrar:maiz", "sembrar:frutilla", "sembrar:girasol"]), M); montar(); });
  await p.evaluate(() => { const k = ["maiz", "frutilla", "girasol"]; estado.turno = 60; estado.celdas.forEach((f, i) => f.forEach((q, j) => { if (estado.mapa[i][j] === "T") Object.assign(q, { t: 2, q: k[(i + j) % 3], desde: 0 }); else if (ANIMALES[estado.mapa[i][j]] && j % 2) Object.assign(q, { t: 2, desde: 0 }); })); Object.assign(ve, { vuela: true, z: ALTO }); }); await p.waitForTimeout(3000); await foto(p, "libre-todo"); await p.click("[data-v=animales]"); await foto(p, "libre-animales"); await p.click("[data-v=huerto]"); await foto(p, "libre-huerto");
  await p.context().browser().close();
}
async function alumno() { /* con el ratón y con animación, como un alumno */
  const p = await abrir(1366, 768); ok("un alumno nuevo empieza en «Aprende»", (await p.locator("#mTit").innerText()).startsWith("Aprende")); await foto(p, "aprende-1");
  await abrirEj(p, "u1-3"); await foto(p, "aprende-pregunta"); await p.evaluate((d) => { localStorage.setItem("granjaDrones.v2", JSON.stringify(d)); }, { aprendidas: [0, 1], ganadas: ["u1a", "u1b"] }); await p.reload(); await p.waitForTimeout(300);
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
  const p = await abrir(1366, 768, { ...PASO4, progs: { m4: { setup: armar(SOL.nuevas.m4) } } }); await abrirEj(p, "m4");
  await p.click("#verCircuito"); await p.waitForTimeout(150); await p.click("#circuito form button"); const c = await p.locator("#codigo").innerText();
  ok("m4 escribe código de Arduino de verdad", c.includes("Serial.println(analogRead(A0));") && c.includes("Serial.begin(9600);")); await p.click("#veloz"); await p.click("#run");
  await p.waitForSelector("#preg:not([hidden])", { timeout: 60000 }); ok("al terminar de medir aparece la pregunta", true); await abrirEj(p, "u3e"); await foto(p, "extremo"); await p.context().browser().close();
}
async function celular() {
  const p = await abrir(390, 844, null, { isMobile: true, hasTouch: true }), cabe = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), alto = async (q) => (await p.locator(q).boundingBox()).height;
  await foto(p, "celular-aprende"); await abrirEj(p, "u1-3"); ok("en el celular la pregunta de «Aprende» cabe", await cabe() && await alto("#lienzo") > 130 && await p.evaluate(() => { const m = $("#mision"); return m.scrollHeight <= m.clientHeight + 1; }), await alto("#lienzo"));
  await abrirEj(p, "m1"); for (const t of SOL.nuevas.m1.slice(0, 4)) await p.tap(`[data-new=${t}]`);
  ok("en el celular tocar agrega bloques", await p.locator("#wsp .blk").count() === 4); ok("en el celular nada se sale de la pantalla", await cabe());
  await p.tap("#mision details:nth-of-type(2) summary"); ok("en el celular la pista no tapa la granja", await alto("#lienzo") > 130, await alto("#lienzo"));
  await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), { ...PASO4, compras: [..."GPOCVLKA"] }); await p.reload(); await p.waitForTimeout(300); await p.tap("[data-m=libre]");
  ok("en el celular «Mi granja» cabe", await cabe() && await alto("#lienzo") > 150 && await alto("#wsp") > 100, `${await alto("#lienzo")} ${await alto("#wsp")}`); await foto(p, "celular-libre");
  await p.tap("#bUnidades"); await p.waitForTimeout(150); ok("en el celular el menú de unidades cabe", await cabe()); await foto(p, "celular-unidades"); await p.tap("#mapa form button");
  await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), con(7)); await p.reload(); await p.waitForTimeout(300);
  for (const e of ["m7", "u7e"]) { await abrirEj(p, e); await probar(p, { setup: SOL.nuevas[e] }); ok(`en el celular ${e} cabe con su programa`, await cabe() && await alto("#lienzo") > 120 && await alto("#wsp") > 90, `${await alto("#lienzo")} ${await alto("#wsp")}`); }
  await p.evaluate(() => { $("#gano").hidden = true; }); await foto(p, "celular-extremo"); await p.click("[data-m=libre]"); ok("en el celular «Mi granja» completa cabe", await cabe() && await alto("#wsp") > 90, await alto("#wsp"));
  await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), con(10)); await p.reload(); await p.waitForTimeout(300);
  for (const e of ["m8", "u9e", "m10", "u10e"]) { await abrirEj(p, e); await probar(p, de(SOL.nuevas[e])); ok(`en el celular ${e} cabe con su programa`, await cabe() && await alto("#lienzo") > 100 && await alto("#wsp") > 90, `${await alto("#lienzo")} ${await alto("#wsp")}`); }
  await p.evaluate(() => { $("#gano").hidden = true; }); await foto(p, "celular-receta"); await p.click("[data-m=libre]"); ok("en el celular la granja de nivel 11 cabe", await cabe() && await alto("#lienzo") > 130 && await alto("#wsp") > 90, `${await alto("#lienzo")} ${await alto("#wsp")}`); await foto(p, "celular-nivel11");
  await p.evaluate((d) => localStorage.setItem("granjaDrones.v2", JSON.stringify(d)), con(12)); await p.reload(); await p.waitForTimeout(300);
  for (const e of ["m11", "u11e", "m12", "u12d", "u12e"]) { await abrirEj(p, e); await probar(p, de(SOL.nuevas[e])); ok(`en el celular ${e} cabe con su programa`, await cabe() && await alto("#lienzo") > 100 && await alto("#wsp") > 80, `${await alto("#lienzo")} ${await alto("#wsp")}`); }
  await p.evaluate(() => { $("#gano").hidden = true; }); await foto(p, "celular-equipo"); await p.tap("#bUnidades"); await p.tap("#bDiploma"); await p.waitForTimeout(150); ok("en el celular el diploma cabe", await cabe()); await p.tap("#diploma form button");
  await abrirEj(p, "m4"); await probar(p, { setup: SOL.nuevas.m4 }); ok("en el celular nada tapa «Responder»", await cabe() && await p.evaluate(() => { const r = $("#preg button").getBoundingClientRect(); return [0.1, 0.5, 0.9].every((k) => document.elementFromPoint(r.left + r.width * k, r.bottom - 4) === $("#preg button")); }));
  await p.context().browser().close();
}
async function herramientas() { /* deshacer, paso a paso, sonidos, frases y código a la vista */
  const p = await abrir(1366, 768, con(4)), msj = () => p.locator("#msg").innerText(), tipos = () => p.evaluate(() => prog.setup.map((b) => b.type).join()); await abrirEj(p, "m4");
  ok("al abrir no hay nada que deshacer", await p.locator("#bDes").isDisabled() && await p.locator("#bReh").isDisabled()); ok("el bloque de inicio dice setup()", (await p.locator("#wsp .hat").innerText()).includes("una vez al iniciar setup()"));
  await p.click("[data-new=avanzar]"); await p.click("[data-new=medir]"); await p.keyboard.press("Control+z"); ok("Ctrl+Z quita el último bloque", await tipos() === "avanzar", await tipos()); await p.click("#bReh"); ok("«Rehacer» lo devuelve", await tipos() === "avanzar,medir");
  await p.click("#borrar"); await p.click("#bDes"); ok("«Borrar» también se deshace", await tipos() === "avanzar,medir"); await p.keyboard.press("Control+z"); await p.keyboard.press("Control+Shift+z"); ok("Ctrl+Mayús+Z rehace", await tipos() === "avanzar,medir"); await p.keyboard.press("Control+z"); await p.keyboard.press("Control+y"); ok("Ctrl+Y rehace", await tipos() === "avanzar,medir");
  await p.keyboard.press("Control+z"); await p.click("[data-new=avanzar]"); ok("un cambio nuevo borra lo que se podía rehacer", await p.locator("#bReh").isDisabled()); await p.click("#bDes"); await p.click("#bReh"); await p.reload(); await p.waitForTimeout(400); await abrirEj(p, "m4"); ok("lo rehecho queda guardado", await tipos() === "avanzar,avanzar", await tipos());
  await p.click("#borrar"); await p.click("[data-new=avanzar]"); await p.click("[data-new=medir]"); await p.locator("#wsp .blk").nth(1).click({ position: { x: 14, y: 14 } }); const id = await p.evaluate(() => prog.setup[1].id);
  ok("tocar un bloque lo explica y marca su línea", (await msj()).includes("monitor serie") && await p.locator("#codigo .ln.act").getAttribute("data-l") === String(id), await msj()); ok("explicarlo no cuenta como cambio", await tipos() === "avanzar,medir");
  ok("cada bloque del juego tiene su explicación", !(await p.evaluate(() => [LIBRE, ...EJERCICIOS, ...PAGINAS, ...BIOMAS.flatMap((u) => [u.reserva, ...u.ejercicios])].flatMap((q) => q.bloques || []).concat(bloquesDe(LIBRE)).filter((t) => !FRASES[t]))).length);
  /* Paso a paso */
  await p.click("#veloz"); await p.click("#bPaso"); await p.waitForFunction(() => espera); ok("«Paso a paso» se detiene antes del primer bloque", (await msj()).startsWith("Sigue «avanzar»") && await p.evaluate(() => estado.turno === 0) && await p.locator("#bPaso").innerText() === "Siguiente paso", await msj());
  ok("mientras corre no se puede deshacer", await p.evaluate(() => { const a = JSON.stringify(prog); $("#bDes").click(); return JSON.stringify(prog) === a; })); await foto(p, "paso-a-paso");
  await p.waitForTimeout(500); ok("no avanza solo", await p.evaluate(() => estado.turno === 0)); await p.click("#bPaso"); await p.waitForFunction(() => espera && $("#msg").textContent.includes("medir")); ok("cada toque hace un bloque", await p.evaluate(() => estado.turno > 0) && !(await lineas(p)).length); await p.click("#bPaso"); await p.waitForFunction(() => !corriendo); ok("al final lee el sensor y vuelve el botón", (await lineas(p)).length === 1 && await p.locator("#bPaso").innerText() === "Paso a paso");
  await p.click("#bPaso"); await p.waitForFunction(() => espera); await p.click("#run"); await p.waitForFunction(() => !corriendo); ok("«Detener» sirve mientras espera un paso", (await p.locator("#run").innerText()).includes("Iniciar") && await p.locator("#bPaso").isEnabled());
  await p.click("#run"); await p.waitForFunction(() => !corriendo); ok("después, «Iniciar» corre sin pasos", (await lineas(p)).length === 1);
  await p.evaluate(() => { guardado.aprendidas.push(4); abrir("u5a"); prog.setup = limpiar(armar(["avanzar", ["si:humedad>700", "regar"]]), M); cambiar(); }); await p.click("#bPaso"); for (let i = 0; i < 2; i++) { await p.waitForFunction(() => espera); await p.click("#bPaso"); }
  await p.waitForFunction(() => espera || !corriendo); ok("en un «si» muestra la cuenta con el número", /\d+/.test(await msj()), await msj()); await foto(p, "paso-si"); await p.evaluate(() => { if (corriendo) $("#run").click(); }); await p.waitForFunction(() => !corriendo);
  /* Código y sonido */
  ok("el código empieza donde está lo del alumno", await p.evaluate(() => { abrir("u5a"); prog.setup = limpiar(armar(["avanzar"]), M); pintar(); const c = $("#codigo"), n = [...c.children].find((q) => q.textContent.includes("void setup")), a = n.getBoundingClientRect(), b = c.getBoundingClientRect(); return a.top >= b.top - 2 && a.bottom <= b.bottom; }));
  ok("el sonido empieza apagado", await p.locator("#bSon").innerText() === "Sonido: no" && await p.evaluate(() => { sonar("gana"); return !audio; })); await p.click("#bSon"); ok("se enciende con su botón", await p.locator("#bSon").innerText() === "Sonido: sí" && await p.evaluate(() => !!audio)); ok("todos los sonidos se fabrican sin error", await p.evaluate(() => Object.values(SUENA).every((k) => SONIDOS[k]) && Object.keys(SONIDOS).every((k) => { sonar(k); return audio.state !== "closed"; })));
  await p.reload(); await p.waitForTimeout(300); ok("recuerda si estaba encendido", await p.locator("#bSon").innerText() === "Sonido: sí"); await p.click("#bSon");
  await p.context().browser().close();
}
async function miPlaca() {
  const p = await abrir(1366, 768, con(4)), msj = () => p.locator("#msg").innerText();
  await abrirEj(p, "m4"); await p.click("#borrar"); await p.click("#bPlaca"); ok("sin programa, «Mi placa» lo explica", await p.locator("#placa").isHidden() && (await msj()).includes("Primero arma")); await p.click("[data-new=avanzar]"); await p.click("[data-new=medir]"); await p.click("#bPlaca"); await p.waitForTimeout(150); await foto(p, "mi-placa");
  const t = await p.locator("#pCods textarea").inputValue(); ok("lleva el sensor de verdad y ninguna librería del juego", t.includes("analogRead(A0)") && t.includes('mueve("') && !/Dron\.h|Robot\.h/.test(t), t); await p.click("[data-copia]"); await p.waitForTimeout(150); ok("copia o deja todo seleccionado", /Copiado|Ctrl\+C/.test(await p.locator("[data-copia]").innerText()) && await p.evaluate(() => { const n = $("#pCods textarea"); return n.selectionEnd - n.selectionStart === n.value.length; }));
  await p.click("#pCirc"); ok("desde ahí se ve cómo conectarlo", await p.locator("#circuito").isVisible() && await p.locator("#cTit").innerText() === "Ahora lo armas tú"); await p.click("#circuito form button"); await p.click("#placa form button");
  const mal = await p.evaluate((S) => Object.entries(S).flatMap(([id, s]) => { abrir(id); const l = Array.isArray(s) ? { setup: s } : s; for (const k of ["setup", "loop", "fun", "dos"]) if (l[k]) prog[k] = limpiar(armar(l[k]), M); return programasPlaca().filter((c) => /Dron\.h|Robot\.h|undefined|null/.test(c) || (c.match(/{/g) || []).length !== (c.match(/}/g) || []).length || (c.match(/Serial\.begin/g) || []).length !== 1 || !/void setup\(\)[^]*void loop\(\)/.test(c)).map(() => id); }), SOL.nuevas); ok("los programas de todas las misiones salen listos para la placa", !mal.length, mal.join());
  ok("con dos drones salen dos programas", await p.evaluate((s) => { abrir("m11"); for (const k in s) prog[k] = limpiar(armar(s[k]), M); return programasPlaca().length === 2; }, de(SOL.nuevas.m11)));
  /* En una computadora, la tarjeta no tapa el dron al empezar */
  const tapa = await p.evaluate(async () => { const o = []; for (const q of EJERCICIOS.filter((e) => e.nivel === "media" || e.nivel === "extrema")) { abrir(q.id); await new Promise((f) => setTimeout(f, 30)); mundo.dibujar(); const L = $("#lienzo").getBoundingClientRect(), c = $("#mision").getBoundingClientRect(), l = lugar(estado.mapa, 0, 0), v = mundo.proyectar([-l[0], -l[1], 20]); if (v[0] + L.left < c.right + 20 && v[1] + L.top < c.bottom) o.push(q.id); } return o; }); ok("la tarjeta no tapa el dron al empezar", !tapa.length, tapa.join());
  await p.context().browser().close();
}
async function celularHerramientas() {
  const q = await abrir(390, 844, con(4), { isMobile: true, hasTouch: true }), cabe = () => q.evaluate(() => document.documentElement.scrollWidth <= innerWidth); await abrirEj(q, "m4"); await q.tap("[data-new=avanzar]"); await q.tap("[data-new=medir]"); ok("en el celular los botones nuevos caben", await cabe() && (await q.locator("#wsp").boundingBox()).height > 90 && (await q.locator("#lienzo").boundingBox()).height > 130, JSON.stringify([await q.locator("#wsp").boundingBox(), await q.locator("#lienzo").boundingBox()])); await foto(q, "celular-herramientas");
  await q.tap("#bPaso"); await q.waitForFunction(() => espera); ok("en el celular «Paso a paso» funciona", await cabe()); await foto(q, "celular-paso"); await q.tap("#run"); await q.waitForFunction(() => !corriendo); await q.tap("#bPlaca"); await q.waitForTimeout(150); ok("en el celular «Mi placa» cabe", await cabe() && await q.evaluate(() => $("#placa").scrollWidth <= $("#placa").clientWidth)); await foto(q, "celular-placa"); await q.context().browser().close();
}
/* «Mi kit» con los controles de la tarjeta y con una placa de mentira en lugar del puerto USB */
async function miKit() {
  const p = await abrir(1366, 768), msj = () => p.locator("#msg").innerText(), ver = () => p.evaluate(() => ({ c: estado.c, oye, modo, corriendo })), arma = (l) => p.evaluate((q) => { prog.setup = []; prog.loop = limpiar(q, M); cambiar(); }, l);
  await p.evaluate(() => { const port = { open: async () => { port.readable = new ReadableStream({ start: (c) => { window.placa = (t) => c.enqueue(new TextEncoder().encode(t)); } }); window.oido = ""; port.writable = new WritableStream({ write: (b) => { oido += new TextDecoder().decode(b); } }); }, setSignals: async () => {}, close: async () => {} }; Object.defineProperty(navigator, "serial", { value: { requestPort: async () => port } }); });
  await p.click("#bKit"); await p.waitForTimeout(300); ok("«Mi kit» está abierto desde el comienzo", await p.evaluate(() => M.kit && prog.loop.length === 2)); await p.click("#run"); await p.waitForTimeout(900);
  const b = await p.locator("#mesa [data-k=boton1]").boundingBox(); await p.mouse.move(b.x + 9, b.y + 9); await p.mouse.down(); await p.waitForTimeout(50); await p.mouse.up(); await p.waitForFunction(() => estado.c === 3); ok("un toque corto del botón manda al dron a la planta 3", true); await p.waitForTimeout(1500); await foto(p, "kit");
  await p.click("#run"); await arma([{ type: "si", s1: "luz", no1: "es", c1: "<", v1: 400, body: [{ type: "encender", op: "rojo" }] }]); await p.click("#run"); await p.evaluate(() => { const n = $("#mesa input[data-k=luz]"); n.value = 100; n.dispatchEvent(new Event("input", { bubbles: true })); }); await p.waitForFunction(() => estado.leds.rojo && $("#k-rojo").classList.contains("on")); ok("la perilla de luz enciende el LED de la tarjeta", true);
  const m = await bolsa(p); await p.click("#run"); await p.waitForTimeout(100); ok("«Mi kit» no da monedas y se puede detener", await bolsa(p) === m && !(await ver()).corriendo);
  await p.click("#mesa .conecta"); await p.waitForTimeout(250); await p.evaluate(() => placa("#0,0,0,0,900,30,2")); await p.evaluate(() => placa("50,10,500,-1,-1\r\n#1,0\r\nbasura\r\n")); await p.waitForTimeout(100); ok("entiende un renglón que llega partido e ignora lo que no sirve", await p.evaluate(() => modo === "puente" && valorKit.luz === 900 && valorKit.humedad === 250 && valorKit.temp === 24 && !valorKit.boton1)); ok("con la placa, los controles de la pantalla se bloquean", await p.locator("#mesa [data-k=boton1]").isDisabled()); await foto(p, "kit-conectado");
  await p.click("#run"); await p.waitForTimeout(900); await p.evaluate(() => placa("#0,0,0,0,90,30,250,10,500,25,60\r\n")); await p.waitForFunction(() => oido.includes("R")); ok("el LED de la placa recibe su orden", true); await p.click("#run"); await p.waitForTimeout(100); ok("al detener se apagan", (await p.evaluate(() => oido)).includes("rav"));
  await p.click("#mesa .conecta"); await p.waitForTimeout(200); ok("al desconectar vuelven los controles", await p.evaluate(() => !puerto) && await p.locator("#mesa [data-k=boton1]").isEnabled());
  await p.click("#mesa .conecta"); await p.waitForTimeout(250); await p.evaluate(() => placa("@inicio\r\nLleva @irA PLANTA2\r\nSembrar @sembrar MAIZ\r\nVolar @volarMucho\r\n")); await p.waitForFunction(() => (oido.match(/K/g) || []).length === 3, null, { timeout: 15000 }); ok("el programa de la placa mueve el dron y siembra", await p.evaluate(() => estado.c === 2 && estado.celdas[0][2].q === "maiz" && oye && oido.includes("EK")), await msj());
  await p.click("#run"); await p.waitForTimeout(100); await p.evaluate(() => placa("x @irA BASE\r\n")); await p.waitForTimeout(200); ok("después de «Detener» ya no obedece", await p.evaluate(() => !oye && !corriendo)); await p.click("#run"); ok("y «Iniciar» explica que manda la placa", (await msj()).includes("RESET")); await p.evaluate(() => placa("@inicio\r\n")); await p.waitForFunction(() => oye); ok("RESET lo vuelve a empezar", true); await p.click("#run"); await p.click("#mesa .conecta");
  await arma([]); await p.click("#bPlaca"); await p.waitForTimeout(100); ok("el programa puente se copia aunque no haya bloques", await p.locator("[data-copia=puente]").isVisible()); await foto(p, "kit-placa"); await p.click("#placa form button");
  const t = await p.evaluate(() => { prog.loop = limpiar(M.bloques.flatMap((q) => Codigo.bloques[q].opciones ? Codigo.bloques[q].opciones().filter((o) => !o[2]).map(([op]) => ({ type: q, op })) : [{ type: q }]), M); return [programasPlaca()[0], piezasDe().every(Boolean)]; }); ok("todos los bloques de «Mi kit» salen para la placa, con sus piezas", t[1] && !/undefined|Dron\.h/.test(t[0]) && t[0].includes("pinMode(4, INPUT_PULLUP)") && t[0].includes('"irA"'), t[0]); await p.context().browser().close();
  const q = await abrir(390, 844, null, { isMobile: true, hasTouch: true }); await q.tap("#bUnidades"); await q.tap("#lista [data-m=kit]"); await q.waitForTimeout(300); ok("en el celular se entra desde «Unidades» y cabe", await q.evaluate(() => M.kit && document.documentElement.scrollWidth <= innerWidth) && (await q.locator("#wsp").boundingBox()).height > 80 && (await q.locator("#lienzo").boundingBox()).height > 130); await foto(q, "celular-kit"); await q.context().browser().close();
}
(async () => {
  if (!PARTES) execFileSync(process.execPath, [path.join(__dirname, "build.mjs")], { stdio: "inherit" });
  /* De 3 en 3 ventanas: con más, una computadora de 4 núcleos se ahoga y las esperas fallan */
  const cola = [libre, unidades12, unidades34, unidades5, unidades6, unidades7, unidades8, unidades9, unidades10, unidades11, unidades12b, libre8, libre11, libre13, equipoAMano, recetaAMano, decidirAMano, alumno, celular, economia, sensor, granjaFotos, selva, sabana, pantano, reservas, zoologico, tiendaBiomas, posicionesAMano, celularBiomas, claridad, herramientas, miPlaca, miKit, celularHerramientas, profesor, botonA, botonB, botonC].filter((f) => !PARTES || PARTES.split(",").includes(f.name)), una = async () => { for (let f; (f = cola.shift());) await f().catch((e) => ok(`la prueba «${f.name}» se cayó`, false, e.message)); };
  await Promise.all([una(), una(), una()]);
  ok("sin errores", !errores.length, errores.slice(0, 4).join(" | ")); ok("sin pedir nada a internet", !red.length, red.join(" "));
  console.log(fallas ? `\n${fallas} FALLA(S)` : "\n0 fallos"); process.exit(fallas ? 1 : 0);
})();
