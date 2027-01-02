/* En el navegador, con ratón de verdad y la versión de los alumnos.   node prueba.mjs [alumno|bloques|soluciones|parque|parque3|montana|celular]   CAPTURAS=carpeta guarda imágenes */
import { createRequire } from "node:module"; import { existsSync, mkdirSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright"), parte = process.argv[2], CAP = process.env.CAPTURAS;
if (CAP) mkdirSync(CAP, { recursive: true });
let mal = 0; const ok = (c, t) => { console.log((c ? "✓ " : "✗ ") + t); if (!c) mal++; };
const U = new URL("index.html", import.meta.url).href + "?prueba", f = new URL("soluciones.json", import.meta.url), SOL = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function abre(ver, guardado) {
  const c = await b.newContext({ viewport: ver }), p = await c.newPage();p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => ok(false, "error: " + e.message)); p.on("console", (m) => m.type() === "error" && ok(false, "consola: " + m.text().slice(0, 200)));
  if (guardado) await p.addInitScript((g) => { if (!localStorage.getItem("parque")) localStorage.setItem("parque", g); }, JSON.stringify(guardado));
  await p.goto(U, { timeout: 40000 }); await p.waitForFunction(() => window.PARQUE, null, { timeout: 40000 });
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
  /* Los bloques que llegan con la rueda y el barco */
  async bloques() {
    if (!SOL) return console.log("Sin soluciones: se salta.");
    const p = await abre({ width: 1366, height: 768 }, { hechos: { a1: 1, e1: 1, e2: 1, a2: 1, e3: 1 }, progs: { e3: SOL.e3 }, parque: {} }); await p.click("#iJugar");
    ok((await p.locator('[data-at="rueda"]').isEnabled()) && (await p.locator('[data-at="barco"]').isDisabled()), "con el carrusel aprobado se abre la rueda, y el barco todavía no"); await p.click('[data-at="rueda"]'); await p.foto("mapa2");
    ok((await p.locator("[data-p]:not([disabled])").count()) === 1, "la rueda empieza por su primer paso"); await p.click("#mSeguir"); await p.click("#tSig");
    await p.click("#iniciar"); await p.corre(15); ok(/torcida/.test(await p.textContent("#aviso")), "rueda 1: explica por qué la puerta no abre");
    await p.locator('#programa [data-b="2"] .x').click(); await p.locator('#programa [data-b="1"]').click({ position: { x: 100, y: 12 } }); await p.click('#paleta [data-a="hasta"]'); ok((await p.locator('#programa [data-b="2"] select').first().inputValue()) === "cabina", "«esperar hasta que» entra después del elegido");
    await p.click("#iniciar"); await p.corre(50); ok(await p.locator("#fin[open]").count(), "rueda 1: ganado"); await p.foto("ganado2");
    const ir = (id) => p.evaluate((i) => { document.querySelector("#fin").close?.(); PARQUE.ir("paso", i); }, id), prog = (id) => p.evaluate((i) => PARQUE.D.progs[i], id);
    await ir("r4"); await p.click('#paleta [data-a="si"]'); const s = p.locator('#programa [data-b="0"]'); await s.locator("select[data-k=s]").selectOption("numero"); await s.locator("input[data-k=n]").fill("3"); await s.locator("input[data-k=n]").press("Enter"); await s.locator(".mas").click(); await s.locator("select[data-k=j]").selectOption("o"); await s.locator("input[data-k=n2]").fill("6"); await s.locator("input[data-k=n2]").press("Enter");
    await p.locator(".sino").click(); await p.click('#paleta [data-a="abrir"]'); await p.locator(".sino").click(); let b0 = (await prog("r4"))[0]; ok(b0.j === "o" && b0.n === 3 && b0.n2 === 6 && b0.s2 === "numero", "se arma una condición con «o»"); ok(b0.d.length === 1 && b0.d[0].a === "abrir" && !b0.c.length, "un bloque entra en el «si no»");
    { const de = await p.locator('#paleta [data-a="motor"]').boundingBox(), a = await p.locator('#programa .lista[data-l="0d"]').boundingBox(); await p.mouse.move(de.x + 20, de.y + 12); await p.mouse.down(); await p.mouse.move(a.x + 30, a.y + 3, { steps: 6 }); await p.mouse.up(); b0 = (await prog("r4"))[0]; ok(b0.d.length === 2 && b0.d[0].a === "motor", "se arrastra un bloque al «si no»"); } await p.foto("si");
    await p.click("#verCod"); const cod = await p.textContent("#cpp"); ok(/if \(numeroDeCabina\(\) == 3 \|\| numeroDeCabina\(\) == 6\)/.test(cod) && /else/.test(cod), "el código Arduino muestra el if con ||"); await p.click("#verCod");
    await ir("b5"); await p.click('#paleta [data-a="mio"]'); await p.click('#paleta [data-a="abrir"]'); await p.locator(".nom").fill("Paseo largo"); await p.locator(".nom").press("Enter"); await p.click('#paleta [data-a="usar:Paseo_largo"]'); let m = await prog("b5"); ok(m[0].f === "Paseo_largo" && m[0].c.length === 1 && m[1].a === "usar", "se crea un bloque propio, se le pone nombre y se usa");
    await p.locator(".nom").fill("motor"); await p.locator(".nom").press("Enter"); ok(/no se puede usar/.test(await p.textContent("#aviso")), "un nombre reservado se rechaza"); await p.locator(".nom").fill("sube"); await p.locator(".nom").press("Enter"); m = await prog("b5"); ok(m[0].f === "sube" && m[1].f === "sube", "al cambiar el nombre cambia también donde se usa");
    await p.click('#paleta [data-a="motor"]'); const mo = p.locator('#programa > .lista > .b input[data-k=n]').last(); await mo.fill("-50"); await mo.press("Enter"); ok(JSON.stringify(await prog("b5")).includes('"n":-50'), "el motor del barco acepta números negativos"); await p.foto("mio");
  },
  /* Cada solución, jugada en la pantalla */
  async soluciones() {
    if (!SOL) return console.log("Sin soluciones: se salta."); const p = await abre({ width: 1366, height: 768 });
    const mitad = process.argv[3]; for (const id of Object.keys(SOL).filter((i) => !mitad || mitad.includes(i[0]))) { await p.evaluate(([i, s]) => { document.querySelector("#fin").close(); PARQUE.D.progs[i] = s; PARQUE.ir("paso", i); }, [id, SOL[id]]); await p.click("#iniciar"); await p.corre(240); ok(await p.locator("#fin[open]").count(), `${id}: se gana en la pantalla`); }
    await p.foto("final");
  },
  async parque3() {
    if (!SOL) return console.log("Sin soluciones: se salta.");
    const h = Object.fromEntries("a1 e1 e2 a2 e3 ra1 r1 r2 ra2 r3 ba1 b1 b2 ba2".split(" ").map((k) => [k, 1])), p = await abre({ width: 1366, height: 768 }, { hechos: h, progs: { e3: SOL.e3, r3: SOL.r3 }, parque: { dinero: 1400, cosas: [], n: 0, turnos: 0, mejor: 0 } }); await p.click("#iParque");
    const L = [[-6.2, -9], [6.2, -9], [-16.4, -9], [16.4, -9], [-6.2, 3], [6.2, 3]], lugar = async (i) => { const q = await p.evaluate(([x, z]) => { const r = document.querySelector("#lienzo").getBoundingClientRect(), s = PARQUE.M.aPantalla(x, 0, z); return [s.x + r.left, s.y + r.top]; }, L[i]); await p.mouse.click(q[0], q[1]); };
    await p.click('[data-t="barco"]'); ok(/ejercicio 3 del barco/.test(await p.textContent("#aviso")), "el barco no se vende hasta ganar su ejercicio 3");
    await p.click('[data-t="rueda"]'); await lugar(4); await p.click('[data-t="carrusel"]'); await lugar(5); const c = await p.evaluate(() => PARQUE.D.parque); ok(c.dinero === 600 && c.cosas[0].prog.length === SOL.r3.length, "compra la rueda y viene con el programa del alumno"); await lugar(4); await p.foto("parque3");
    await p.evaluate((q) => { const P = PARQUE.D.parque; P.cosas.push({ id: "b1", t: "barco", l: 1, prog: q, pub: "joven" }, { id: "b2", t: "ruedaA", l: 0, prog: [{ a: "vuelta" }], pub: "todos" }, { id: "b3", t: "barcoA", l: 2, prog: [{ a: "vuelta" }], pub: "familia" }); PARQUE.ir("inicio"); PARQUE.ir("parque"); }, SOL.b3);
    await p.click("#iniciar"); await p.corre(60); await p.foto("tres"); await lugar(1); await p.foto("tresBarco"); await p.corre(61); ok(await p.locator("#fin[open]").count(), "el día termina con las tres atracciones"); ok(/Rueda/.test(await p.textContent("#fCuerpo")) && /Barco/.test(await p.textContent("#fCuerpo")), "el informe separa cada juego"); await p.foto("informe3");
  },
  async montana() {
    if (!SOL) return console.log("Sin soluciones: se salta.");
    const h = Object.fromEntries("a1 e1 e2 a2 e3 ra1 r1 r2 ra2 r3 ba1 b1 b2 ba2 b3".split(" ").map((k) => [k, 1])), p = await abre({ width: 1366, height: 768 }, { hechos: h, progs: { e3: SOL.e3 }, parque: { dinero: 1500, cosas: [], n: 0, turnos: 0, mejor: 0 } }); await p.click("#iJugar"); await p.click('[data-at="montana"]'); await p.foto("mapa4"); await p.click("#mSeguir"); await p.corre(14); await p.foto("ma1"); await p.click("#tSig");
    await p.click("#iniciar"); await p.corre(40); ok(/demasiado rápido/.test(await p.textContent("#aviso")), "montaña 1: explica la falla"); const s = p.locator('#programa [data-b="5"] select').first(); await s.selectOption("freno"); await p.click("#iniciar"); await p.corre(90); ok(await p.locator("#fin[open]").count(), "montaña 1: ganado"); await p.click("#fBot .si");
    await p.click("#iniciar"); await p.corre(20); ok(/mismo tramo/.test(await p.textContent("#aviso")) && (await p.locator(".culpa").count()) === 1, "montaña 2: el seguro para los trenes"); await p.foto("seguro"); await p.click('#paleta [data-a="cadena"]'); await p.click("#verCod"); ok(/analogWrite\(CADENA/.test(await p.textContent("#cpp")) && /digitalRead\(ANDEN\)/.test(await p.textContent("#cpp")), "el código Arduino usa la cadena y los sensores");
    await p.evaluate((q) => { PARQUE.ir("parque"); }); await p.click('[data-t="montana"]'); ok(/ejercicio 3 de la montaña/.test(await p.textContent("#aviso")), "no se vende hasta ganar su ejercicio 3"); await p.evaluate((q) => { PARQUE.D.hechos.m3 = 1; PARQUE.D.progs.m3 = q; PARQUE.ir("inicio"); PARQUE.ir("parque"); }, SOL.m3);
    const lugar = async (x, z) => { const q = await p.evaluate(([x, z]) => { const r = document.querySelector("#lienzo").getBoundingClientRect(), s = PARQUE.M.aPantalla(x, 0, z); return [s.x + r.left, s.y + r.top]; }, [x, z]); await p.mouse.click(q[0], q[1]); }, D = () => p.evaluate(() => PARQUE.D.parque);
    await p.click('[data-t="montana"]'); await lugar(-6.2, 3); let d = await D(); ok(d.dinero === 200 && d.cosas[0].prog.length === SOL.m3.length, "se compra y trae el programa del alumno"); await p.locator('[data-pieza="0"]').selectOption("salto"); d = await D(); ok(d.dinero === 40 && d.cosas[0].piezas[0] === "salto", "se cambia una parte y se paga"); await p.locator('[data-pieza="2"]').selectOption("rizo"); d = await D(); ok(d.dinero === 40 && /Te faltan/.test(await p.textContent("#aviso")), "sin dinero no se cambia"); await p.foto("via"); await p.locator('[data-pieza="0"]').selectOption("recta"); ok((await D()).dinero === 200, "al quitarla se devuelve");
    await p.click("#iniciar"); await p.corre(70); await p.foto("parque4"); await p.corre(51); ok(await p.locator("#fin[open]").count(), "el día termina con la montaña");
    const m = await abre({ width: 400, height: 800 }, { hechos: h, progs: {}, parque: {} }); await m.evaluate(() => PARQUE.ir("paso", "ma1")); await m.corre(12); await m.foto("cel5"); ok(await m.evaluate(() => document.documentElement.scrollWidth <= 400), "la montaña cabe en 400 px");
  },
  async celular() {
    const p = await abre({ width: 400, height: 800 }); await p.foto("cel1"); await p.click("#iJugar"); await p.foto("cel2"); await p.click("#mSeguir"); await p.click("#tSig"); await p.foto("cel3"); ok(await p.evaluate(() => document.documentElement.scrollWidth <= 400), "cabe en 400 px de ancho");
    const c = await abre({ width: 1100, height: 640 }); await c.click("#iJugar"); await c.click("#mSeguir"); await c.click("#tSig"); await c.foto("chica"); ok(true, "pantalla chica"); const m = await abre({ width: 400, height: 800 }, { hechos: { e3: 1, r3: 1 }, progs: {}, parque: {} }); await m.evaluate(() => PARQUE.ir("paso", "b1")); await m.foto("cel4"); ok(await m.evaluate(() => document.documentElement.scrollWidth <= 400), "el barco cabe en 400 px");
  },
};
for (const [k, g] of Object.entries(PARTES)) if (!parte || parte === k) await g();
await b.close(); process.exit(mal ? 1 : 0);
