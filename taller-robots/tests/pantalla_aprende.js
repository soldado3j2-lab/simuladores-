const va = require("./ir_a.js");
/* Parte «aprende» de probar_pantalla.js: los 36 ejercicios jugados con la pantalla, el test y los simuladores */
module.exports = async ({ p, T, SA, ok, foto }) => {
  const abre = (id, pest) => p.evaluate(([id, pest]) => { if ($("#dlg").open) $("#dlg").close(); ap.lec = lecDe(id); ap.pest = pest; ir("aprende"); }, [id, pest]), rapido = () => p.evaluate(() => { const c = corredores[0]; for (let i = 0; i < 1e5 && !c.fin; i++) (com || c).paso(); });
  await va(p, "#tAprende"); ok((await p.$$("[data-lec]")).length === 9, "hay nueve lecciones"); await foto(p, "apr0"); const mal = [];
  for (const l of T.LECCIONES) {
    for (const e of l.ej) {
      await abre(l.id, "ejercicios"); await p.click(`[data-mis="${e.id}"]`);
      await p.evaluate((s) => { if (s.cables) { ir("conectar"); ponCables(s.cables); } if (s.prog || pantalla !== "programar") ir("programar"); if (s.prog) ponProg(s.prog); }, SA[e.id]);
      await p.click("#bProbar"); await rapido(); await p.waitForSelector("#dlg[open] .logro", { timeout: 8000 }).catch(async () => mal.push(e.id + ": " + (await p.textContent("#info")).slice(0, 160)));
    }
    await abre(l.id, "test"); for (let i = 1; i <= 5; i++) await p.click(`[data-resp="${l.id}:${i}"][data-j="0"]`);
  }
  ok(!mal.length, "los 36 ejercicios se ganan en la pantalla " + mal.join(" | ")); await va(p, "#tAprende"); ok((await p.$$(".nota.lista")).length === 9 && /10 \/ 10/.test(await p.textContent(".nota")), "todo bien es 10 en las nueve"); await foto(p, "apr1");
  await p.reload(); await p.waitForTimeout(400); await va(p, "#tAprende"); ok((await p.$$(".nota.lista")).length === 9, "las notas quedan guardadas"); ok(await p.evaluate(() => mio.prog.loop.length === 0 && !Object.keys(mio.ench).length), "los ejercicios no tocan el robot propio");

  /* Un programa que solo sirve en un caso */
  await abre("tr_ver", "ejercicios"); await p.click('[data-mis="tr_ver_1"]'); await p.click("[data-otravez]"); ok(await p.evaluate(() => !cuentaBloques(progAct())), "«Empezar de nuevo» limpia el ejercicio"); ok((await p.$$("[data-caso]")).length === 3, "un ejercicio con varios casos los muestra"); await p.click('[data-caso="1"]'); ok(await p.evaluate(() => ed.caso === 1), "y se pueden ver"); await p.click('[data-caso="0"]');
  const s = await p.evaluate(() => { const n = (x) => ({ k: "num", n: x }); for (let s = 0.6; s < 6; s += 0.2) { ponProg({ setup: [{ type: "mover", i: n(130), d: n(130) }, { type: "wait", s }, { type: "mover", i: n(0), d: n(0) }], loop: [{ type: "ifx", cond: { l: { k: "dig", pin: 2 }, op: "==", r: { k: "alta" } }, then: [{ type: "mover", i: n(0), d: n(0) }], other: [] }] }); if (correEn(robotAct(), mis.campos[0]).fin === "llego") return s; } return 0; });
  ok(s > 0, "hay un tiempo fijo que sirve en el primer caso"); await p.click("#bProbar"); await rapido(); await p.waitForSelector("#info .av"); ok(!(await p.$("#dlg[open]")) && !!(await p.$("#info .av [data-caso]")), "si solo sirve en un caso no se gana, y lleva al que falla"); await foto(p, "apr2");

  /* Simuladores */
  const dice = () => p.textContent("#sim .av"), pon = (k, v) => p.$eval(`[data-s="${k}"]`, (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, String(v));
  await abre("tr_energia", "prueba"); await p.click('[data-s="menos"]'); ok(/Falta el −/.test(await dice()), "sin GND nada se enciende");
  await abre("tr_ruedas", "prueba"); await pon("i", -150); await pon("d", 150); ok(/su sitio hacia la izquierda/.test(await dice()), "ruedas opuestas giran en su sitio");
  await abre("tr_ver", "prueba"); await pon("p", 2.5); ok(/gira a la izquierda/.test(await dice()) && (await p.$$eval(".fijo .bq.out", (L) => L.map((b) => +b.classList.contains("usa")).join(""))) === "100", "el sensor izquierdo marca su rama");
  await abre("tr_memoria", "prueba"); for (let i = 0; i < 33; i++) await p.click('[data-va="1"]'); ok(/contó 16 y el otro, 3/.test(await dice()), "con «encima» cuenta 3 franjas: " + (await dice()));
  await abre("tr_fallas", "prueba"); for (const k of ["ard", "iz", "de", "rueda"]) await p.click(`[data-pr="${k}"]`); for (let i = 0; i < 5 && !(await p.$("[data-otro]")); i++) await p.click(`[data-dg="${i}"]`); ok(/Correcto, con 4 pruebas/.test(await dice()), "con las cuatro pruebas se encuentra la falla");
  await abre("tr_pared", "prueba"); await pon("d", 10); ok(/regresó/.test(await dice()), "la luz regresa si la pared está cerca"); await p.click('[data-s="ne"]'); ok(/se la traga/.test(await dice()) && /ALTA/.test(await p.textContent('[data-k="pin"]')), "y no regresa si es negra"); await foto(p, "apr3");
  await abre("tr_elegir", "prueba"); await p.selectOption('[data-s="c"]', "2"); ok(/no la ve/.test(await dice()) && /Ultrasónico/.test(await p.textContent(".tres .si")), "en la pared negra sirve el ultrasónico"); await foto(p, "apr4");
  await abre("tr_distancia", "prueba"); await pon("d", 30); ok(/No.*iguales/.test(await dice()), "30 no es menor que 30");
  await abre("tr_sumo", "prueba"); await p.selectOption('[data-s="g1"]', "0.7"); await pon("p1", 900); ok(/Gana el azul/.test(await dice()), "con peso y agarre gana el motor fuerte");
};
