/* Tabla con la que el Taller calcula el resumen de Code Island de un grupo que todavía no lo guardó (src/js/06-robo.js).
   node tests/tabla_robo.js            comprueba que siga al día
   node tests/tabla_robo.js escribe    la vuelve a generar: hazlo si cambian las misiones o las lecciones de Code Island */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), f = path.join(__dirname, "../src/js/06-robo.js");
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto(require("url").pathToFileURL(path.join(__dirname, "../../aprende-a-programar/src/index.html")).href);
  const T = await p.evaluate(() => ({ juegos: Object.fromEntries(GAME_ORDER.map((g) => [g, Object.fromEntries(GAMES[g].levels.map((l) => [l.id, l.desafio || l.revancha ? 5 : l.boss ? 3 : 1]))])), rev: GAME_ORDER.flatMap((g) => GAMES[g].levels.filter((l) => l.revancha).map((l) => l.id)), lecs: Object.fromEntries(aprTodas().map((l) => [l.id, [l.ejercicios.length, typeof apEjerciciosDe === "function" ? apEjerciciosDe(l.id).map((x) => x.id) : []]])) }));
  const s = `"use strict";\n/* GENERADO por tests/tabla_robo.js: misiones de Code Island con sus puntos (5: Desafío o revancha) y lecciones con sus preguntas y ejercicios */\nconst ROBO = ${JSON.stringify(T)};\n`;
  if (process.argv[2] === "escribe") fs.writeFileSync(f, s); const bien = fs.existsSync(f) && fs.readFileSync(f, "utf8") === s;
  /* y la cuenta da lo mismo que en Code Island */
  const src = fs.readFileSync(path.join(__dirname, "../src/js/66-cuentas.js"), "utf8"), i = src.indexOf("function resumenRobo"), fn = new Function(s.slice(13) + src.slice(i, src.indexOf("\n}\n", i) + 2) + ";return resumenRobo")();
  const r = await p.evaluate(() => { const L = GAME_ORDER.flatMap((g) => GAMES[g].levels); L.forEach((l, i) => { if (i % 3) store.done[l.id] = true; if (i % 5 === 1) store.prog[l.id] = 1; if (i % 7 === 0) store.caidas[l.id] = i; }); const a = aprDatos(); aprTodas().forEach((l, i) => l.ejercicios.forEach((_, k) => { if (i % 2) a.t[l.id + ":" + (k + 1)] = k % 2; })); const c = resumenJuegos(); return [JSON.parse(JSON.stringify(store)), c]; });
  const orden = (x) => JSON.stringify(x, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v)), igual = orden(fn(r[0])) === orden(r[1]); await b.close();
  console.log((bien ? "✓" : "✗") + " la tabla de Code Island está al día"); console.log((igual ? "✓" : "✗") + " el resumen da lo mismo que en Code Island"); if (!igual) console.log(orden(fn(r[0])), "\n", orden(r[1])); process.exit(bien && igual ? 0 : 1);
})();
