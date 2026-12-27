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
      (async () => { /* portada y Robo Misiones */
        const p = await nueva(); await p.goto(B); await p.waitForTimeout(400); await foto(p, "portada");
        ok(!(await p.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).length)), "las imágenes cargan");
        const L = await p.evaluate(() => [...document.querySelectorAll("main a")].map((a) => a.href)); for (const u of L) { const r = await p.request.get(u); if (!r.ok()) ok(false, "no abre " + u); } ok(L.length >= 6, `los ${L.length} enlaces de la portada abren`);
        await p.click("text=INTIYAN"); await p.waitForURL(/web\/intiyan\.html$/); await p.waitForTimeout(800); ok(await p.locator("#aJuegos").isVisible() && await p.locator("#aJuegos").evaluate((a) => a.getBoundingClientRect().left < 40), "el juego tiene «← Juegos» en la esquina"); await foto(p, "robo");
        await p.click("#aJuegos"); await p.waitForURL(B); ok(true, "de Robo Misiones se vuelve a la portada"); await llega(p, "octavo", "intiyan.html"); ok(!p.malas.length, "sin errores " + p.malas);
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
        for (const n of ["Atenas School", "INTIYAN"]) { await p.goto(B + "profe/"); await p.click(`text=Panel de ${n}`); await p.waitForTimeout(700); ok(await p.locator("#ppPass").isVisible(), `abre el panel de ${n}`); }
        for (const [n, g] of [["Cocina Bot", "cocina"], ["Brawl Bots", "brawl"]]) { await p.goto(B + "profe/"); await p.click("text=" + n); await p.waitForTimeout(700); ok(await p.evaluate("GAME") === g, `abre ${n}`); }
        ok(!p.malas.length, "sin errores " + p.malas);
      })(),
      (async () => { /* enlaces cortos y tamaños de pantalla */
        const p = await nueva(); await llega(p, "octavo", "#robo"); await llega(p, "atenas", "atenas-school.html"); await llega(p, "octavo", "atenas-school.html"); await llega(p, "segundo", "taller-robots.html"); await llega(p, "taller", "taller-robots.html"); await llega(p, "granja", "granja-drones.html");
        for (const [w, h] of [[390, 844], [1024, 640]]) { const q = await nueva(w, h); for (const u of ["", "profe/"]) { await q.goto(B + u); await q.waitForTimeout(200); ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `/${u} cabe en ${w} px`); if (FOTOS) await q.screenshot({ path: path.join(FOTOS, `${u ? "profe" : "portada"}-${w}.png`), fullPage: true }); }
          for (const [u, n] of [["octavo-", "aprende-a-programar/dist/web/atenas-school.html"], ["taller-", "taller-robots/dist/taller-robots.html"]]) { await q.goto(B + n); await q.waitForTimeout(600); await foto(q, u + w); } }
        ok(!p.malas.length, "sin errores " + p.malas);
      })(),
    ]);
  } catch (e) { ok(false, e.message); }
  await b.close(); srv.close(); console.log("Pruebas de la portada que fallan: " + mal); process.exit(mal ? 1 : 0);
});
