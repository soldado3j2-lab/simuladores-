/* Cuentas de la Granja, Kipu y las Fábricas: dos PC del mismo grupo contra la lógica real del servidor (Codigo.gs), con los datos en memoria. No usa internet; los usuarios son inventados.
   node comun/prueba-cuentas.mjs [granja|kipu|fabrica] [carpeta de capturas] */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { readFileSync } from "node:fs"; import crypto from "node:crypto"; import { createServer } from "node:http";
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const cap = process.argv[3], lee = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"), U = "https://script.google.com/macros/s/PRUEBA"; let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? "✓ " : "✗ ") + m); };
/* cambia: gana la actividad n y m monedas · ve: lo que tiene el juego en la memoria */
const JUEGOS = {
  granja: { f: "granja-drones/granja-drones.html", suma: true, cambia: ([n, m]) => { guardado.ganadas.push("u" + n + "a"); guardado.monedas += m; escribir(); }, ve: () => ({ h: guardado.ganadas.length, m: guardado.monedas }) },
  kipu: { sinDinero: true, f: "kipu-ecuador/dist/kipu-ecuador.html", cambia: ([n]) => { DBS.est["c" + n] = 2; guardar(); }, ve: () => ({ h: Object.keys(DBS.est).length, m: 0 }) },
  equipos: { sinDinero: true, f: "planta-robots/index.html", cambia: ([n]) => { const k = CUENTAS.clave(), g = JSON.parse(localStorage.getItem(k) || '{"hechas":{},"trabajo":{},"tiempo":{},"nombres":{}}'); g.hechas["res" + n] = 1; localStorage.setItem(k, JSON.stringify(g)); }, ve: () => ({ h: Object.keys(JSON.parse(localStorage.getItem(CUENTAS.clave()) || '{"hechas":{}}').hechas).length, m: 0 }) },
  fabrica: { f: "fabrica/index.html", cambia: ([n, m]) => { const a = __fabrica.av; a.hechos[n + "a"] = 1; a.dinero += m; a.total += m; localStorage.setItem(CUENTAS.clave(), JSON.stringify(a)); }, ve: () => ({ h: Object.keys(__fabrica.av.hechos).length, m: __fabrica.av.dinero }) },
};
const tam = cap ? { width: 1280, height: 720 } : { width: 800, height: 500 }; /* chico: Kipu dibuja muy lento sin tarjeta de video */
const sirve = createServer((q, r) => { try { r.writeHead(200, { "content-type": "text/html" }); r.end(readFileSync(new URL(".." + q.url.split("?")[0], import.meta.url))); } catch { r.end(""); } }); await new Promise((r) => sirve.listen(0, "127.0.0.1", r)); const WEB = `http://127.0.0.1:${sirve.address().port}/`;
const api = new Function(lee("aprende-a-programar/servidor/Codigo.gs") + ";return { crearAPI, fijarPassProfe }")();
function servidor() {
  const T = {}, P = {}, S = { T, viejo: false }, db = { filas: (t) => (T[t] || []).map((r) => ({ ...r })), agregar: (t, o) => { (T[t] = T[t] || []).push({ ...o }); }, actualizar: (t, i, o) => { T[t][i] = { ...T[t][i], ...o }; }, borrar: (t, i) => { T[t].splice(i, 1); } };
  const env = { db, hash: (s) => crypto.createHash("sha256").update(s).digest("hex"), azar: (n) => crypto.randomBytes(n).toString("hex").slice(0, n), ahora: () => Date.now(), lock: (f) => f(), prop: (k) => P[k] || null, fijarProp: (k, v) => { P[k] = v; } }; api.fijarPassProfe(env, "profe123"); const a = api.crearAPI(env);
  S.at = (p) => (S.viejo && /Juego$|salir/.test(p.accion) ? { ok: false, error: "Acción desconocida.", codigo: "datos" } : JSON.parse(JSON.stringify(a.atender(p)))); return S;
}
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
async function prueba(j) {
  const J = JUEGOS[j], S = { [U]: servidor(), [U + "2"]: servidor() }, pedidos = [], err = [], di = (c, m) => ok(c, `${j}: ${m}`), t0 = S[U].at({ accion: "profe.entrar", pass: "profe123" }).token, codigo = S[U].at({ accion: "profe.crearCurso", token: t0, nombre: "Curso A" }).codigo;
  const grupo = () => S[U].at({ accion: "profe.grupos", token: t0, curso: codigo }).grupos[0];
  async function pc() {
    const c = await b.newContext({ viewport: tam }), q = { sin: false, pierde: false }; await c.exposeFunction("__srv", (u, p) => { if (q.sin) return null; p = JSON.parse(p); pedidos.push(p.accion); const r = S[u].at(p); if (q.pierde && p.accion === "subirJuego") { q.pierde = false; return null; } return r; });
    await c.addInitScript((u) => { window.COLEGIOS_PRUEBA = [{ nombre: "Colegio <Uno>", url: u }, { nombre: "Colegio Dos", url: u + "2" }]; window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 1500); /* se revisan las cuentas, no la imagen */ window.fetch = async (x, o) => { const r = await window.__srv(x, o.body); if (!r) throw new TypeError("Failed to fetch"); return { json: async () => r }; }; navigator.sendBeacon = (x, d) => { window.__srv(x, d); return true; }; }, U);
    const p = await c.newPage(); p.setDefaultTimeout(15000); p.on("pageerror", (e) => err.push(e.message)); p.on("request", (r) => { if (/script\.google/.test(r.url())) err.push("salió a internet"); }); Object.assign(q, { p, c, abre: async () => { await p.goto(WEB + J.f); await p.waitForSelector("#ctaB", { state: "attached" }); } }); await q.abre(); return q;
  }
  const listo = async (p) => { await p.waitForFunction(() => CUENTAS.cta && CUENTAS.estado === "ok" && CUENTAS.R.n, null, { timeout: 15000 }); await p.waitForTimeout(900); }, cambia = async (q, n, m = 0) => { await q.p.evaluate(J.cambia, [n, m]); }, sube = (q) => q.p.evaluate(() => CUENTAS.sincroniza()), ve = (q) => q.p.evaluate(J.ve), entra = async (p, u, c) => { await p.click("#ctaB"); await p.fill("#ctaUsu", u); await p.fill("#ctaCla", c); await p.click('#ctaD [type="submit"]'); };
  const foto = (p, n) => (cap ? p.screenshot({ path: `${cap}/${j}_${n}.png` }) : 0), recarga = async (q) => { await q.abre(); await listo(q.p); };

  const A = await pc(), a = A.p; await foto(a, "inicio"); await a.setViewportSize({ width: 390, height: 780 }); await a.waitForTimeout(300); await foto(a, "celular"); await a.setViewportSize(tam);
  const m0 = (await ve(A)).m; await cambia(A, 1, 10); await a.click("#ctaB"); await a.click(".ctaT button:nth-child(2)"); for (const [k, v] of [["Cod", codigo], ["Gru", "Los Pumas"], ["Nom", "Ana P."], ["Usu", "Ana1"], ["Cla", "secreta1"], ["Cla2", "secreta1"]]) await a.fill("#cta" + k, v); await foto(a, "crear"); await a.click('#ctaD [type="submit"]');
  await a.click("text=Sí, pasarlo"); await a.waitForSelector("#ctaSal"); await listo(a); await foto(a, "grupo"); di((await ve(A)).h === 1 && grupo().juegos[j].resumen.hechas.length === 1, "el avance de invitado pasa al grupo y llega al servidor");
  const guardado = await a.evaluate(() => JSON.stringify(localStorage)), tok = await a.evaluate(() => sessionStorage.getItem("robomisiones_token")); di(tok && !guardado.includes(tok) && !guardado.includes("secreta1"), "ni la contraseña ni el permiso quedan guardados en la PC");
  await a.fill("#ctaNom", "Luis M."); await a.fill("#ctaUsu", "luis2"); const tmp = await a.inputValue("#ctaCla"); await a.click('#ctaD [type="submit"]'); await a.waitForSelector(".ctaN"); await a.click(".ctaX");

  const B = await pc(), p2 = B.p; await entra(p2, "luis2", "malamala"); await p2.waitForFunction(() => /incorrectos/.test(document.querySelector(".ctaE").textContent)); await p2.fill("#ctaCla", tmp); await p2.click('#ctaD [type="submit"]'); await p2.waitForSelector("#ctaCla2"); await p2.fill("#ctaCla", "nueva222"); await p2.fill("#ctaCla2", "nueva222"); await p2.click('#ctaD [type="submit"]'); await listo(p2);
  di((await ve(B)).h === 1 && (await ve(B)).m === m0 + (J.sinDinero ? 0 : 10), "el compañero elige su contraseña y ve el avance del grupo en otra PC");

  /* Los dos a la vez */
  for (const q of [A, B]) await q.p.mouse.click(5, 400); await cambia(A, 2, 5); await cambia(B, 3, 7); await sube(A); await sube(B); await sube(A); let g = grupo().juegos[j]; di(g.resumen.hechas.length === 3, "lo que ganan dos PC a la vez se suma: " + g.resumen.hechas);
  await recarga(A); await recarga(B); const va = await ve(A), vb = await ve(B); di(va.h === 3 && vb.h === 3 && va.m === vb.m, "y las dos lo ven al abrir"); if (J.suma) di(va.m === m0 + 22, "las monedas de las dos se suman una sola vez: " + va.m);
  /* La respuesta se pierde, o el último envío sale al cerrar: no se cuenta dos veces */
  A.pierde = true; await cambia(A, 4, 100); await sube(A); di((await a.evaluate(() => CUENTAS.estado)) === "sinred", "si no hay respuesta, avisa"); await cambia(A, 5, 1); await recarga(A); await cambia(A, 6, 1000); await recarga(A); await recarga(A); await recarga(B); const x = await ve(A), y = await ve(B); di(x.h === 6 && y.h === 6 && x.m === y.m && x.m === va.m + (J.sinDinero ? 0 : 1101), `un envío repetido no suma dos veces: ${x.m} y ${y.m}`);
  /* Aviso si ya está jugando */
  await p2.mouse.click(5, 400); await cambia(A, 7); await sube(A); await p2.evaluate(() => CUENTAS.sincroniza(true)); await p2.waitForSelector("#ctaAviso"); await foto(p2, "aviso"); await p2.click("#ctaAviso button"); await p2.waitForTimeout(800); await listo(p2); di((await ve(B)).h === 7, "si el grupo avanza en otra PC sale el aviso, y al actualizar se ve");
  /* Sin internet */
  B.sin = true; await cambia(B, 8); await sube(B); di(/sin conexión/.test(await p2.textContent("#ctaB")), "sin internet avisa y sigue"); await B.abre(); di((await ve(B)).h === 8, "y no se pierde al cerrar"); B.sin = false; await p2.evaluate(() => CUENTAS.sincroniza(true)); di(grupo().juegos[j].resumen.hechas.length === 8, "al volver la conexión se sube");
  /* Los programas y lo demás de otra PC */
  di((await a.evaluate(() => { const M = CUENTAS.mezcla; const k = { kipu: "prog", equipos: "trabajo" }[JUEGO_CTA.id] || "progs"; return JSON.stringify(M({ [k]: { x: 1, y: 5 } }, { [k]: { x: 2, y: 1 } }, { [k]: { x: 1, y: 1 } })[k]); })) === '{"x":2,"y":5}', "de cada programa queda el que cambió");
  if (j === "fabrica") di((await a.evaluate(() => { const r = CUENTAS.mezcla({ pistas: { x: { d: "X", f: 9, v: 1, antes: 0 } }, f7: { mapa: [], total: 5 }, arma: { p: ["a"] } }, { pistas: { x: { d: "X", f: 4, v: 3, antes: 1 }, y: { d: "Y", f: 2, v: 1, antes: 0 } }, f7: null }, {}); return JSON.stringify([r.pistas.x.f, r.pistas.x.v, r.pistas.x.antes, !!r.pistas.y, r.f7.total, r.arma.p[0]]); })) === '[4,3,1,true,5,"a"]', "las pistas abiertas, las fábricas nuevas y la línea armada se juntan");
  if (j === "fabrica") { await recarga(A); await a.mouse.click(5, 400); await a.evaluate(() => { __fabrica.av.pistas = { "9a": { d: "x", f: 123, v: 1, antes: 1 } }; }); await cambia(A, 8); await sube(A); di(JSON.stringify(grupo().juegos[j].resumen.pistas) === '[["9a",123,1]]', "la pista llega al panel"); }
  /* Otro grupo en la misma PC, y salir */
  await recarga(A); const tA = await a.evaluate(() => sessionStorage.getItem("robomisiones_token")); await a.evaluate(() => document.querySelector("#ctaB").click()); await a.click("#ctaSal"); await a.waitForFunction(() => !sessionStorage.getItem("robomisiones_sesion")); await a.waitForTimeout(900); di(!(await a.evaluate(() => CUENTAS.cta)) && (await ve(A)).h === 1, "al salir, el avance del grupo ya no se ve"); di(S[U].at({ accion: "bajar", token: tA }).codigo === "sesion", "y el permiso deja de servir");
  A.sin = true; await entra(a, "ana1", "otraclave"); await a.waitForFunction(() => /incorrectos/.test(document.querySelector(".ctaE").textContent)); await a.fill("#ctaCla", "secreta1"); await a.click('#ctaD [type="submit"]'); await a.waitForFunction(() => typeof CUENTAS !== "undefined" && CUENTAS.cta); await a.waitForTimeout(700); di((await ve(A)).h === 8, "sin internet entra solo quien ya entró en esa PC, con su contraseña"); A.sin = false;
  /* Servidor sin actualizar */
  const C = await pc(); S[U].viejo = true; await cambia(C, 1); await entra(C.p, "luis2", "nueva222"); await C.p.waitForFunction(() => CUENTAS.cta && CUENTAS.estado === "viejo"); di(/solo en esta PC/.test(await C.p.textContent("#ctaB")), "con el servidor sin actualizar avisa que queda en la PC"); S[U].viejo = false;
  di(!err.length, "sin errores en la página " + [...new Set(err)].join(" | ")); for (const q of [A, B, C]) await q.c.close();
}
const solo = JUEGOS[process.argv[2]] ? [process.argv[2]] : Object.keys(JUEGOS);
await Promise.all(solo.map((j) => prueba(j).catch((e) => ok(false, `${j}: ${e.message.split("\n").slice(0, 3).join(" ")} ${e.stack.match(/prueba-cuentas\.mjs:\d+:\d+/)}`)))); await b.close(); sirve.close(); console.log("Fallan:", mal); process.exit(mal ? 1 : 0);
