/* Prueba la pantalla con el HTML armado: node tests/probar_pantalla.js [carpeta de capturas]  (cerca de 45 s) */
const { chromium } = require("playwright"), path = require("path"), url = require("url").pathToFileURL(path.join(__dirname, "../dist/taller-robots.html")).href, cap = process.argv[2]; let fallos = 0;
const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) fallos++; };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), err = [], red = [];
  const abrir = async (o) => { const c = await b.newContext(o), p = await c.newPage(); p.on("pageerror", (e) => err.push(e.message)); p.on("request", (r) => { if (!/^(file|data|blob):/.test(r.url())) red.push(r.url()); }); await p.goto(url); await p.waitForTimeout(500); return p; };
  const foto = async (p, n) => { if (cap) await p.screenshot({ path: path.join(cap, n + ".png") }); };
  await Promise.all([(async () => { /* carrera completa en computadora */
    const p = await abrir({ viewport: { width: 1366, height: 768 } });
    await p.click('[data-op="ruedas"][data-v="grandes"]'); await p.click('[data-op="chasis"][data-v="ancho"]'); await p.click('[data-sen="3"]'); ok(/95 de 85/.test(await p.textContent("#info")) && /Te pasaste por 10/.test(await p.textContent("#info")), "avisa si se pasa del presupuesto");
    await foto(p, "armar"); await p.click("#tCorrer"); await p.click("#dlg form button"); ok(!(await p.isChecked('[data-q="0"]')), "un robot pasado de presupuesto no corre"); await p.click("#tArmar");
    await p.click('[data-sen="2"]'); await p.fill("#nom", "Cóndor <b>7"); ok((await p.textContent("#info h2")).includes("Cóndor b7"), "nombre limpio"); await p.click("[data-ino]"); ok(/analogWrite/.test(await p.textContent("#dlgC pre")), "muestra el código Arduino"); await p.click("#dlg form button");
    await p.click("#tCorrer"); await p.click("#bIr"); await p.waitForSelector(".res.gana", { timeout: 60000 }); await p.waitForTimeout(300); const t = await p.textContent("#info"); console.log("  ", t.replace(/\s+/g, " ").slice(0, 330));
    ok(/🏆 Rayo.*8,99 s/.test(t.replace(/\s+/g, " ")), "en pantalla Rayo hace el mismo tiempo que en la simulación (8,99 s)"); await foto(p, "ovalo"); await p.click("#bPc"); const r = await p.textContent("#dlgC pre"); ok(/Cuadros por segundo: \d+/.test(r) && /Tarjeta de video/.test(r), "informe de la PC"); console.log(r.replace(/^/gm, "   ")); await p.click("#dlg form button");
    await p.reload(); await p.waitForTimeout(400); ok((await p.inputValue("#nom")) === "Cóndor b7", "el robot queda guardado");
  })(), (async () => { /* celular */
    const p = await abrir({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await foto(p, "celular"); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "en celular nada se sale de la pantalla"); await p.click("#tCorrer"); await p.waitForTimeout(500); await foto(p, "celular2");
  })(), (async () => { const p = await abrir({ viewport: { width: 1024, height: 640 } }); await foto(p, "chica"); ok(await p.evaluate(() => document.querySelector("#lienzo").clientHeight > 200), "en 1024 × 640 el 3D tiene espacio"); })()]);
  ok(!red.length, "no pide nada a internet " + red.join(" ")); ok(!err.length, "sin errores de JavaScript " + err.join(" | ")); console.log("\nPruebas de pantalla que fallan: " + fallos); await b.close(); process.exit(fallos ? 1 : 0);
})();
