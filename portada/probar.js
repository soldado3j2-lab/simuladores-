/* Prueba la portada, la zona del profe y los enlaces cortos en un servidor local, como en GitHub Pages.
   node portada/probar.js [carpeta para capturas]                                                        */
const http = require("http"), fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const RAIZ = path.join(__dirname, ".."), FOTOS = process.argv[2], TIPO = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2" };
let mal = 0; const ok = (b, t) => { console.log((b ? "✓ " : "✗ ") + t); if (!b) mal++; };
const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split("?")[0]), f = path.join(RAIZ, u.replace(/^\/simuladores-/, ""));
  if (!u.startsWith("/simuladores-") || !f.startsWith(RAIZ) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  if (fs.statSync(f).isDirectory()) { if (!u.endsWith("/")) { r.writeHead(301, { Location: u + "/" }); return r.end(); } f = path.join(f, "index.html"); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } }
  r.writeHead(200, { "Content-Type": TIPO[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, async () => {
  const B = `http://localhost:${srv.address().port}/simuladores-/`, b = await chromium.launch();
  const nueva = async (w = 1366, h = 768) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }), p = await c.newPage(); p.malas = []; p.on("pageerror", (e) => p.malas.push(e.message)); p.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(B) ) p.malas.push(r.url()); }); return p; };
  const foto = (p, n) => FOTOS && p.screenshot({ path: path.join(FOTOS, n + ".png") });
  const llega = async (p, u, parte) => { await p.goto(B + u); await p.waitForURL((x) => String(x).includes(parte), { timeout: 15000 }).catch(() => {}); ok(p.url().includes(parte), `/${u} abre ${parte}`); };
  try {
    await Promise.all([
      (async () => { /* portada y Code Island */
        const p = await nueva(); await p.goto(B); await p.waitForTimeout(400); await foto(p, "portada");
        ok(!(await p.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length)), "las imágenes cargan");
        const L = await p.evaluate(() => [...document.querySelectorAll("main a")].map((a) => a.href)); for (const u of L) { const r = await p.request.get(u); if (!r.ok()) ok(false, "no abre " + u); } ok(L.length >= 4, `los ${L.length} enlaces de la portada abren`);
        await p.click(".robo a"); await p.waitForURL(/dist\/web\/$/); await p.waitForTimeout(800); ok(await p.locator("#aJuegos").isVisible() && await p.locator("#aJuegos").evaluate((a) => a.getBoundingClientRect().left < 40), "el juego tiene «← Juegos» en la esquina"); await foto(p, "robo");
        await p.click("#aJuegos"); await p.waitForURL(B); ok(true, "de Code Island se vuelve a la portada"); ok(!p.malas.length, "sin errores " + p.malas);
      })(),
      (async () => { /* Taller y torneo */
        const p = await nueva(); await p.goto(B); await p.click("text=Taller de Robots 3D"); await p.waitForURL(/taller-robots\.html/); await p.waitForTimeout(800); ok(await p.locator("#aJuegos").isVisible(), "el Taller abre y tiene «←»"); await foto(p, "taller");
        await p.click("#aJuegos"); await p.waitForURL(B); ok(true, "del Taller se vuelve a la portada");
        await p.goto(B + "profe/"); await p.click("text=Abrir el torneo"); await p.waitForTimeout(800); ok(await p.locator("#tTorneo.on").count() === 1, "la zona del profe abre el torneo");
        ok(!p.malas.length, "sin errores " + p.malas);
      })(),
      (async () => { /* zona del profe */
        const p = await nueva(); await p.goto(B + "profe/"); await p.waitForTimeout(300); if (FOTOS) await p.screenshot({ path: path.join(FOTOS, "profe.png"), fullPage: true });
        const L = await p.evaluate(() => [...document.querySelectorAll(".dir a")].map((a) => ["https://" + a.textContent, new URL(a.dataset.r, "https://soldado3j2-lab.github.io/simuladores-/").href, a.href])); ok(L.every(([t, u, h]) => t === u && h.replace(B, "").replace(/\/$/, "") === u.split("simuladores-/")[1]), "los enlaces escritos son los que abren");
        await p.click("text=Abrir mi panel"); await p.waitForTimeout(700); ok(await p.locator("#ppPass").isVisible() && await p.locator("#ppColegio option").count() === 2, "abre el panel y deja escoger el colegio");
        for (const [n, g] of [["Cocina Bot", "cocina"], ["Brawl Bots", "brawl"]]) { await p.goto(B + "profe/"); await p.click("text=" + n); await p.waitForTimeout(700); ok(await p.evaluate("GAME") === g, `abre ${n}`); }
        ok(!p.malas.length, "sin errores " + p.malas);
      })(),
      (async () => { /* enlaces cortos y tamaños de pantalla */
        const p = await nueva(); for (const u of ["octavo", "atenas", "intiyan"]) await llega(p, u, "/dist/web/"); await llega(p, "segundo", "taller-robots.html"); await llega(p, "taller", "taller-robots.html"); await llega(p, "granja", "granja-drones.html"); await llega(p, "kipu", "kipu-ecuador.html"); await llega(p, "fabrica", "/fabrica/"); await llega(p, "equipos", "/planta-robots/"); await llega(p, "robots", "/humanoide/");
        for (const [w, h] of [[390, 844], [1024, 640]]) { const q = await nueva(w, h); for (const u of ["", "profe/"]) { await q.goto(B + u); await q.waitForTimeout(200); ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `/${u} cabe en ${w} px`); if (FOTOS) await q.screenshot({ path: path.join(FOTOS, `${u ? "profe" : "portada"}-${w}.png`), fullPage: true }); }
          for (const [u, n] of [["octavo-", "aprende-a-programar/dist/web/"], ["taller-", "taller-robots/dist/taller-robots.html"]]) { await q.goto(B + n); await q.waitForTimeout(600); await foto(q, u + w); } }
        ok(!p.malas.length, "sin errores " + p.malas);
      })(),
    ]);
    /* Kipu por el Ecuador: va aparte porque su mapa 3D es pesado sin tarjeta gráfica. Los clics se dan desde la página para no esperar cada cuadro */
    { const p = await nueva(700, 420); await p.goto(B); await p.click("text=Kipu por el Ecuador"); await p.waitForURL(/kipu-ecuador\.html/); await p.waitForTimeout(1000); ok(await p.locator("#aJuegos").isVisible() && await p.locator("#bplay").isVisible(), "Kipu abre su mapa y tiene «← Juegos»"); await foto(p, "kipu");
      ok(await p.evaluate(() => { const c = q => document.querySelector(q).click(); c("#bplay"); c("[data-v=entrar]"); c("[data-v=jugar]"); return L.id === "c1"; }), "Kipu: inicio, mapa, provincia y primer nivel"); await p.evaluate(() => { for (let i = 0; i < 3; i++) document.getElementById("bhome").click(); }); ok(await p.locator("#aJuegos").isVisible(), "Kipu: del nivel se regresa hasta el inicio");
      await p.evaluate(() => document.getElementById("aJuegos").click()); await p.waitForURL(B); ok(true, "de Kipu se vuelve a la portada"); ok(!p.malas.length, "sin errores " + p.malas); }
    /* Fábricas 3D: también 3D pesado, va aparte */
    { const p = await nueva(1366, 768); await p.goto(B); await p.click("text=Fábricas 3D"); await p.waitForURL(/\/fabrica\//); await p.waitForFunction("window.__fabrica&&__fabrica.sim"); await p.evaluate(() => __fabrica.W.fijarCalidad(0)); ok(await p.locator("#aJuegos").isVisible() && await p.locator("#iJugar").isVisible(), "Fábricas 3D abre y tiene «← Juegos»"); await foto(p, "fabrica");
      ok(!(await p.title()).includes("profesor") && !(await p.locator("#solucion").isVisible()), "es la versión de los alumnos"); await p.evaluate(() => document.getElementById("aJuegos").click()); await p.waitForURL(B); ok(true, "de Fábricas 3D se vuelve a la portada"); ok(!p.malas.length, "sin errores " + p.malas); }
    /* Equipos de Robots: también 3D, va aparte */
    { const p = await nueva(1366, 768); await p.goto(B); await p.click("text=Equipos de Robots"); await p.waitForURL(/\/planta-robots\//); await p.waitForFunction("window.PLANTA"); ok(await p.locator("#barra a.ir").isVisible() && await p.locator(".planta").count() === 13, "Equipos de Robots abre con sus 13 grupos y tiene «← Juegos»"); await foto(p, "equipos");
      await p.evaluate(() => document.querySelector("#barra a.ir").click()); await p.waitForURL((u) => String(u).startsWith(B) && !String(u).includes("planta-robots")); ok(true, "de Equipos de Robots se vuelve a la portada"); ok(!p.malas.length, "sin errores " + p.malas); }
    /* Robots que repiten: también 3D, va aparte */
    { const p = await nueva(1366, 768); await p.goto(B); await p.click("text=Robots que repiten"); await p.waitForURL(/\/humanoide\//); await p.waitForFunction("window.HUMANOIDE"); ok(await p.locator("#aJuegos").isVisible() && await p.locator("#retos .robot").count() === 5, "Robots que repiten abre con sus 4 robots y tiene «← Juegos»");
      await p.evaluate(() => document.querySelector("#aJuegos").click()); await p.waitForURL((u) => String(u).startsWith(B) && !String(u).includes("humanoide")); ok(true, "de Robots que repiten se vuelve a la portada"); ok(!p.malas.length, "sin errores " + p.malas); }
  } catch (e) { ok(false, e.message); }
  await b.close(); srv.close(); console.log("Pruebas de la portada que fallan: " + mal); process.exit(mal ? 1 : 0);
});
