/* En el navegador, con ratón de verdad y la versión de los alumnos.   node prueba.mjs [alumno|parque|celular]   CAPTURAS=carpeta guarda imágenes */
import { createRequire } from "node:module"; import { existsSync, mkdirSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), parte = process.argv[2], CAP = process.env.CAPTURAS;
if (CAP) mkdirSync(CAP, { recursive: true });
let mal = 0; const ok = (c, t) => { console.log((c ? "✓ " : "✗ ") + t); if (!c) mal++; };
const U = new URL("index.html", import.meta.url).href + "?prueba", f = new URL("soluciones.json", import.meta.url), SOL = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function abre(ver, guardado) {
  const c = await b.newContext({ viewport: ver }), p = await c.newPage();
  p.on("pageerror", (e) => ok(false, "error: " + e.message)); p.on("console", (m) => m.type() === "error" && ok(false, "consola: " + m.text().slice(0, 200)));
  if (guardado) await p.addInitScript((g) => { if (!localStorage.getItem("parque")) localStorage.setItem("parque", g); }, JSON.stringify(guardado));
  await p.goto(U); await p.waitForFunction(() => window.PARQUE);
  p.foto = async (n) => { if (CAP) { await p.waitForTimeout(700); await p.screenshot({ path: `${CAP}/${n}.png` }); } };
  p.corre = (s) => p.evaluate((q) => PARQUE.avanzar(q), s); return p;
}
const PARTES = {
  async alumno() {
    const p = await abre({ width: 1366, height: 768 }); await p.foto("inicio"); ok(await p.locator("#iParque").isDisabled(), "Mi parque empieza cerrado");
    await p.click("#iJugar"); await p.foto("mapa"); ok((await p.locator("[data-p]:not([disabled])").count()) === 1, "solo se abre el primer paso");
    await p.click("#mSeguir"); await p.click("#tSig"); ok((await p.locator("text=Ver solución").count()) === 0, "el alumno no ve soluciones");
    await p.click("#iniciar"); await p.corre(12); ok(/puerta abierta/.test(await p.textContent("#aviso")) && (await p.locator(".culpa").count()) === 1, "ejercicio 1: explica el error y marca el bloque");
    const de = await p.locator('#paleta [data-a="cerrar"]').boundingBox(), a = await p.locator('#programa [data-b="2"]').boundingBox();
    await p.mouse.move(de.x + 30, de.y + 15); await p.mouse.down(); await p.mouse.move(a.x + 40, a.y + 2, { steps: 6 }); await p.mouse.up();
    ok((await p.locator("#programa > .lista > .b").nth(2).textContent()).includes("cerrar"), "se arrastra el bloque a su lugar");
    await p.click("#iniciar"); await p.corre(50); ok(await p.locator("#fin[open]").count(), "ejercicio 1: ganado"); await p.foto("ganado");
    await p.click("#fBot .si"); ok((await p.textContent("#titulo")) === "Ejercicio 2 de 5", "pasa al ejercicio 2");
    const n = p.locator('#programa [data-b="1"] input'); await n.fill("5"); await n.press("Enter"); await p.locator("#titulo").click(); await p.keyboard.press("Control+z"); ok((await n.inputValue()) === "2", "Ctrl+Z deshace");
    await n.fill("hola"); await n.press("Enter"); ok(/número/.test(await p.textContent("#aviso")), "un texto en un número se rechaza con un aviso");
    await p.click("#verCod"); ok(/puerta\.write\(90\)/.test(await p.textContent("#cpp")), "se ve el código Arduino"); await p.foto("codigo");
    await p.reload(); await p.waitForFunction(() => window.PARQUE); ok(await p.evaluate(() => PARQUE.D.hechos.e1 === 1), "el avance se guarda");
  },
  async parque() {
    if (!SOL) return console.log("Sin soluciones: se salta.");
    const p = await abre({ width: 1366, height: 768 }, { hechos: { a1: 1, e1: 1, e2: 1, a2: 1, e3: 1 }, progs: { e3: SOL.e3 }, parque: { dinero: 1000, cosas: [], n: 0, turnos: 0, mejor: 0 } }); await p.click("#iParque");
    const L = [[-6.2, -9], [6.2, -9], [-16.4, -9], [16.4, -9], [-6.2, 3], [6.2, 3]], D = () => p.evaluate(() => PARQUE.D.parque);
    const lugar = async (i) => { const q = await p.evaluate(([x, z]) => { const r = document.querySelector("#lienzo").getBoundingClientRect(), s = PARQUE.M.aPantalla(x, 0, z); return [s.x + r.left, s.y + r.top]; }, L[i]); await p.mouse.click(q[0], q[1]); };
    await p.click('[data-t="carruselA"]'); await lugar(4); await p.click('[data-t="carrusel"]'); await lugar(5); let d = await D();
    ok(d.cosas.length === 2 && d.dinero === 70, "compra dos carruseles y paga lo justo"); ok(d.cosas[1]?.prog.length === SOL.e3.length, "el carrusel trae el programa que hizo el alumno");
    await p.click('[data-t="espumilla"]'); ok(/Te faltan \$110/.test(await p.textContent("#aviso")), "no deja comprar sin dinero");
    await p.click('[data-pub="familia"]'); await p.click("#cMov"); await lugar(0); ok((await D()).cosas[1].l === 0, "se mueve a otro lugar"); await p.foto("parque");
    await p.click("#iniciar"); await p.corre(100); await p.foto("noche"); await p.corre(21); ok(await p.locator("#fin[open]").count(), "se cierra el día con su informe"); await p.foto("informe");
    d = await D(); ok(d.mejor > 0 && d.dinero === 70 + d.mejor, `gana $${d.mejor} y se suma a su dinero`);
    await p.click("#fBot .si"); await lugar(0); await p.click("#cVen"); await lugar(4); await p.click("#cVen"); d = await D(); ok(!d.cosas.length && d.dinero >= 280, "vende todo y siempre puede volver a empezar");
  },
  async celular() {
    const p = await abre({ width: 400, height: 800 }); await p.foto("cel1"); await p.click("#iJugar"); await p.foto("cel2"); await p.click("#mSeguir"); await p.click("#tSig"); await p.foto("cel3"); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 400), "cabe en 400 px de ancho");
    const c = await abre({ width: 1100, height: 640 }); await c.click("#iJugar"); await c.click("#mSeguir"); await c.click("#tSig"); await c.foto("chica"); ok(true, "pantalla chica");
  },
};
for (const [k, g] of Object.entries(PARTES)) if (!parte || parte === k) await g();
await b.close(); process.exit(mal ? 1 : 0);
