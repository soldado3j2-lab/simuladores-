/* Revisa el creador en un navegador, por partes a la vez (alrededor de un minuto).   node prueba.mjs    CAPTURAS=carpeta guarda imágenes */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { mkdirSync } from "node:fs";
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const F = process.env.CAPTURAS; if (F) mkdirSync(F, { recursive: true }); let mal = 0; const ok = (b, t) => { console.log((b ? "✓ " : "✗ ") + t); if (!b) mal++; };
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const abre = async (w, h, o = {}) => { const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", ...o }), p = await c.newPage(); p.setDefaultTimeout(40000); p.malas = []; p.on("pageerror", (e) => p.malas.push(e.message)); await p.goto(new URL("index.html", import.meta.url).href); await p.waitForFunction("document.body.dataset.listo"); return p; };
const foto = (p, n) => F && p.screenshot({ path: `${F}/${n}.png` });
await Promise.all([
  (async () => { /* piezas: cada opción con cada especie se arma sin errores ni medidas rotas */
    const p = await abre(500, 400), r = await p.evaluate(() => __avatar.revisa()); ok(!r.fallas.length, `${r.n} muñecos distintos se arman bien ${r.fallas.slice(0, 5).join(" | ")}`); ok(!p.malas.length, "piezas sin errores " + p.malas.slice(0, 2));
  })(),
  (async () => { /* uso */
    const p = await abre(1366, 768), R = () => p.evaluate(() => JSON.parse(JSON.stringify(__avatar.r)));
    await p.click("[data-tab=especie]"); const a = await R(); await p.click("[data-op=jaguar]"); ok((await R()).especie === "jaguar" && (await R()).c.piel === "#F2B441", "cambiar de especie pone sus colores");
    await p.click("#deshacer"); ok(JSON.stringify(await R()) === JSON.stringify(a), "deshacer regresa todo"); await p.click("#rehacer"); ok((await R()).especie === "jaguar", "rehacer");
    await p.click("[data-tab=pelo]"); await p.click("[data-op=afro]"); await p.click('[data-k=pelo][data-col="#7B3FC4"]'); ok((await R()).pelo === "afro" && (await R()).c.pelo === "#7B3FC4", "peinado y color"); ok(await p.evaluate(() => [...document.querySelectorAll(".op")].every((o) => o.getBoundingClientRect().height > 130)), "las tarjetas muestran su nombre");
    await p.evaluate(() => { const i = document.querySelector("input[data-k=pelo]"); for (const v of ["#112233", "#445566"]) { i.value = v; i.dispatchEvent(new Event("input", { bubbles: true })); } i.dispatchEvent(new Event("change", { bubbles: true })); }); ok((await R()).c.pelo === "#445566", "cualquier color"); await p.click("#deshacer"); ok((await R()).c.pelo === "#7B3FC4", "un color propio se deshace en un paso");
    await foto(p, "pc"); await p.click("#azar"); const z = await R(); await p.reload(); await p.waitForFunction("document.body.dataset.listo"); ok(JSON.stringify(await R()) === JSON.stringify(z), "queda guardado al volver a entrar");
    await p.click("#listo"); ok((await p.getAttribute("#foto", "src")).length > 20000, "sale la foto"); await foto(p, "listo"); const [d] = await Promise.all([p.waitForEvent("download"), p.click("#bajar")]); ok(d.suggestedFilename() === "mi-avatar.png", "la foto se baja"); await p.click("#sigue");
    await p.evaluate(() => localStorage.setItem("avatar.v1", '{"especie":"<b>","pelo":7,"c":{"piel":"url(x)"}}')); await p.reload(); await p.waitForFunction("document.body.dataset.listo"); ok((await R()).especie === "persona", "un guardado dañado no rompe nada"); ok(!p.malas.length, "uso sin errores " + p.malas.slice(0, 2)); })(),
  (async () => { /* celular */
    for (const [w, h] of [[844, 390], [390, 844]]) { const p = await abre(w, h, { hasTouch: true, isMobile: true }); for (const t of ["cara", "ropa", "extras"]) { await p.tap(`[data-tab=${t}]`); const q = await p.evaluate(() => ({ ancho: document.documentElement.scrollWidth <= innerWidth, chicos: [...document.querySelectorAll("button,a")].filter((e) => e.offsetParent && !e.classList.contains("col") && Math.min(e.getBoundingClientRect().height, e.getBoundingClientRect().width) < 43).map((e) => e.textContent.trim() || e.id) })); ok(q.ancho && !q.chicos.length, `${w}×${h} ${t}: cabe y se toca bien ${q.chicos.slice(0, 4)}`); } await p.waitForFunction("__avatar.cola===0", null, { timeout: 30000 }).catch(() => {}); await foto(p, "celular-" + w); ok(!p.malas.length, "celular sin errores " + p.malas.slice(0, 2)); await p.close(); } })(),
]);
await b.close(); console.log(mal ? mal + " fallas" : "0 fallas"); process.exit(mal ? 1 : 0);
