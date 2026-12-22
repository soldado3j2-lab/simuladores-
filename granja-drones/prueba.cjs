/* Construye el juego, lo abre como con doble clic y prueba la misión.   node prueba.cjs [carpeta para capturas] */
const { execFileSync } = require("child_process"), path = require("path"), { pathToFileURL } = require("url"), { chromium } = require("playwright");
const SOL = require("./soluciones.json"), HTML = pathToFileURL(path.join(__dirname, "granja-drones.html")).href, FOTOS = process.argv[2];
let fallas = 0; const ok = (n, c, d = "") => { if (!c) fallas++; console.log(c ? "ok   " : "FALLA", n, c ? "" : d); };
(async () => {
  execFileSync(process.execPath, [path.join(__dirname, "build.mjs")], { stdio: "inherit" });
  const nav = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] }), errores = [], red = [];
  const abrir = async (width, height, mas) => {
    const p = await (await nav.newContext({ viewport: { width, height }, deviceScaleFactor: 2, ...mas })).newPage();
    p.on("pageerror", (e) => errores.push(e.message)); p.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
    p.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) red.push(r.url()); });
    await p.goto(HTML); await p.waitForTimeout(600); return p;
  };
  /* Sin tarjeta gráfica el motor baja la calidad: la foto se toma con la escena congelada en calidad completa */
  const foto = async (p, n) => {
    if (!FOTOS) return;
    await p.evaluate(() => { window.raf = requestAnimationFrame; window.requestAnimationFrame = () => 0; for (let i = 0; i < 60000; i++) mundo._medirCuadro(16); });
    await p.waitForTimeout(250); await p.evaluate(() => mundo.dibujar()); await p.screenshot({ path: path.join(FOTOS, n + ".png") });
    await p.evaluate(() => { window.requestAnimationFrame = raf; cuadro(performance.now()); });
  };

  let p = await abrir(1366, 768); await foto(p, "1-inicio");
  for (const [id, s] of Object.entries(SOL)) {
    const r = await p.evaluate((t) => __granja.probar(t), s.gana); ok(id + " se gana con su solución", r.gana, r.msg);
    for (const [n, t] of Object.entries(s.noGana)) { const q = await p.evaluate((x) => __granja.probar(x), t); ok(`${id} no se gana: ${n}`, !q.gana && q.msg, JSON.stringify(q)); }
  }

  const nObj = await p.evaluate(() => escena(M).objetos.length); ok("la granja cabe en 900 objetos (con más se apagan las sombras)", nObj <= 900, nObj);
  /* Como un alumno: borra, toca, arrastra, corre con animación */
  p.on("dialog", (d) => d.accept()); await p.click("#borrar"); ok("«Borrar todo» deja vacío", await p.locator("#wsp .blk").count() === 0);
  for (const t of SOL.m1.gana.slice(1)) await p.click(`[data-new=${t}]`);
  const a = await p.locator("[data-new=avanzar]").boundingBox(), b = await p.locator("#wsp .hat").boundingBox();
  await p.mouse.move(a.x + 20, a.y + 20); await p.mouse.down(); await p.mouse.move(b.x + 40, b.y + b.height + 4, { steps: 8 }); await p.mouse.up();
  const orden = () => p.evaluate(() => [...document.querySelectorAll("#codigo [data-l]")].map((n) => n.textContent.trim().slice(5, -3)).join());
  ok("arrastrar al comienzo pone el bloque primero", await orden() === SOL.m1.gana.join(), await orden());
  await p.reload(); await p.waitForTimeout(500); ok("al volver a abrir sigue el programa", await orden() === SOL.m1.gana.join(), await orden());
  await p.click("#run"); await p.waitForFunction(() => __granja.ve.gotas > 0.3); await foto(p, "2-regando");
  await p.click("#run"); await p.waitForTimeout(200); ok("«Detener» reinicia la granja", await p.locator("#n-semillas").innerText() === "3" && (await p.locator("#run").innerText()).includes("Iniciar"));
  await p.click("#run"); await p.waitForSelector("#gano:not([hidden])", { timeout: 90000 }); ok("se gana jugando con animación", true); await foto(p, "3-ganaste");
  if (FOTOS) { await p.click("#otra"); await p.evaluate(() => { Object.assign(mundo.cam, { dist: 380, cx: 100, cy: 75, cz: 40, yaw: 1.5 }); Object.assign(ve, { vuela: true, z: 74, x: -80 }); posar(mundo, ve, 0); }); await foto(p, "6-cerca"); }

  p = await abrir(390, 844, { isMobile: true, hasTouch: true });
  for (const t of SOL.m1.gana.slice(0, 4)) await p.tap(`[data-new=${t}]`);
  ok("en el celular tocar agrega bloques", await p.locator("#wsp .blk").count() === 4);
  ok("en el celular nada se sale de la pantalla", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await foto(p, "4-celular");
  await p.tap("#mision details:last-child summary"); await foto(p, "5-celular-pista"); ok("en el celular la pista no tapa la granja", (await p.locator("#c3d").boundingBox()).height > 150, "granja muy baja");
  ok("sin errores", !errores.length, errores.slice(0, 4).join(" | ")); ok("sin pedir nada a internet", !red.length, red.join(" "));
  await nav.close(); console.log(fallas ? `\n${fallas} FALLA(S)` : "\n0 fallos"); process.exit(fallas ? 1 : 0);
})().catch((e) => { console.log("FALLA la prueba se cayó:", e.message); process.exit(1); });
