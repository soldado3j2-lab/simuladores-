/* El avatar con cuentas: dos PC del mismo grupo contra la lógica real del servidor (Codigo.gs), en memoria y con usuarios inventados. No usa internet.
   node prueba-cuentas.mjs [carpeta de capturas]    Necesita ../comun/cuentas.mjs y haber corrido build.mjs */
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import { existsSync, readFileSync } from "node:fs"; import crypto from "node:crypto"; import { createServer } from "node:http";
if (!existsSync(new URL("../comun/cuentas.mjs", import.meta.url))) { console.log("NO SE PROBÓ: las cuentas todavía no están en esta carpeta"); process.exit(2); }
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const cap = process.argv[2], lee = (f) => readFileSync(new URL("../" + f, import.meta.url), "utf8"), U = "https://script.google.com/macros/s/PRUEBA"; let mal = 0; const ok = (c, m) => { if (!c) mal++; console.log((c ? "✓ " : "✗ ") + m); };
const { conCuentas } = await import("../comun/cuentas.mjs"), foto = lee("avatar/foto.js");
/* un juego de mentira con las cuentas y foto.js de verdad */
const juego = conCuentas(`<!DOCTYPE html><html><head><style></style></head><body><div id="mapa"><nav></nav></div><script>localStorage.getItem("granjaDrones.v2")</script></body></html>`, "granja").replace("</body>", () => `<script>${foto}</script></body>`);
const sirve = createServer((q, r) => { const u = q.url.split("?")[0]; r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); r.end(u === "/granja/" ? juego : u === "/avatar/" ? lee("avatar/index.html") : ""); }); await new Promise((r) => sirve.listen(0, "127.0.0.1", r)); const WEB = `http://127.0.0.1:${sirve.address().port}`;
const api = new Function(lee("aprende-a-programar/servidor/Codigo.gs") + ";return { crearAPI, fijarPassProfe }")(), err = [];
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
/* cada escena tiene su propio servidor, y las tres corren a la vez */
async function mundo(conAvatar) {
const T = {}, P = {}, pedidos = [];
const db = { filas: (t) => (T[t] || []).map((r) => ({ ...r })), agregar: (t, o) => { (T[t] = T[t] || []).push({ ...o }); }, actualizar: (t, i, o) => { T[t][i] = { ...T[t][i], ...o }; }, borrar: (t, i) => { T[t].splice(i, 1); } };
const env = { db, hash: (s) => crypto.createHash("sha256").update(s).digest("hex"), azar: (n) => crypto.randomBytes(n).toString("hex").slice(0, n), ahora: () => Date.now(), lock: (f) => f(), prop: (k) => P[k] || null, fijarProp: (k, v) => { P[k] = v; } }; api.fijarPassProfe(env, "profe123"); const a = api.crearAPI(env), at = (p) => JSON.parse(JSON.stringify(a.atender(p)));
const t0 = at({ accion: "profe.entrar", pass: "profe123" }).token, codigo = at({ accion: "profe.crearCurso", token: t0, nombre: "Curso A" }).codigo, reg = at({ accion: "registrar", codigo, grupo: "Los Pumas", nombre: "Ana P.", usuario: "ana1", pass: "secreta1" });
at({ accion: "agregar", token: reg.token, nombre: "Luis M.", usuario: "luis2", temporal: "tempo222" }); { const l = at({ accion: "entrar", usuario: "luis2", pass: "tempo222" }); at({ accion: "cambiarPass", token: l.token, nueva: "nueva222" }); }
const nube = () => { const f = (T.Juegos || []).find((x) => x.juego === "avatar"); return f ? JSON.parse(f.estado).av : {}; };
async function pc(tam = cap ? { width: 1000, height: 600 } : { width: 700, height: 400 }, mas = {}) {
  const c = await b.newContext({ viewport: tam, reducedMotion: "reduce", ...mas }), q = { c, sin: false }; c.setDefaultTimeout(20000); await c.exposeFunction("__srv", (p) => { if (q.sin) return null; p = JSON.parse(p); pedidos.push(p.accion + (p.juego ? ":" + p.juego : "")); return at(p); });
  await c.addInitScript((u) => { window.AVATAR_ESPERA = 300; window.AVATAR_SIN_MINIATURAS = true; window.COLEGIOS_PRUEBA = [{ nombre: "Colegio Uno", url: u }]; window.fetch = async (x, o) => { const r = await window.__srv(o.body); if (!r) throw new TypeError("Failed to fetch"); return { json: async () => r }; }; navigator.sendBeacon = (x, d) => { window.__srv(d); return true; }; }, U);
  const p = (q.p = await c.newPage()); p.on("pageerror", (e) => err.push(e.message)); p.on("request", (r) => { if (/script\.google/.test(r.url())) err.push("salió a internet"); }); return q;
}
if (conAvatar) at({ accion: "subirJuego", token: at({ accion: "entrar", usuario: "ana1", pass: "secreta1" }).token, juego: "avatar", estado: { av: { ana1: { especie: "jaguar", pelo: "cresta", c: {} }, luis2: { especie: "robot", c: {} } } }, resumen: {}, base: 0 });
return { T, pedidos, nube, pc };
}
const abre = async (q, donde) => { await q.p.goto(WEB + donde); await (donde === "/avatar/" ? q.p.waitForFunction("document.body.dataset.listo") : q.p.waitForSelector("#ctaB")); };
const entra = async (q, u, k, av = true) => { await q.p.click("#ctaB"); await q.p.fill("#ctaUsu", u); await q.p.fill("#ctaCla", k); await q.p.click('#ctaD [type="submit"]'); await q.p.waitForFunction(() => typeof CUENTAS !== "undefined" && CUENTAS.cta && CUENTAS.estado === "ok" && CUENTAS.R); if (av) await q.p.waitForFunction("document.body.dataset.listo"); await q.p.waitForTimeout(1500); };
const R = (q) => q.p.evaluate(() => ({ e: __avatar.r.especie, p: __avatar.r.pelo })), pon = async (q, tab, op) => { await q.p.click(`[data-tab=${tab}]`); await q.p.click(`[data-op=${op}]`); }, listo = async (q) => { await q.p.click("#listo"); await q.p.waitForFunction(() => /cuenta\. Tu foto|solo en esta PC|haya conexión/.test(document.querySelector("#mio").textContent)); const t = await q.p.textContent("#mio"); return t; };
const img = (n, q) => (cap ? q.p.screenshot({ path: `${cap}/cta-${n}.png` }) : 0), sigue = (q) => q.p.click("#sigue");

await Promise.all([
(async () => { const { nube, pc } = await mundo();
const [A, B] = await Promise.all([pc(), pc()]);
await abre(A, "/avatar/"); await pon(A, "especie", "jaguar"); ok(/solo en esta PC/.test(await listo(A)), "sin entrar avisa que queda solo en la PC"); await sigue(A);
await entra(A, "ana1", "secreta1"); ok((await R(A)).e === "jaguar", "lo que armó antes de entrar pasa a su cuenta"); ok(/tu cuenta/.test(await listo(A)) && nube().ana1.especie === "jaguar", "Listo lo sube al servidor"); await img("listo", A); await sigue(A);
await abre(B, "/avatar/"); await entra(B, "luis2", "nueva222"); ok((await R(B)).e === "persona" && !nube().luis2, "su compañero no recibe el avatar de Ana"); await pon(B, "especie", "robot");
/* los dos cambian a la vez */
await pon(A, "pelo", "cresta"); await Promise.all([listo(A), listo(B)]); await A.p.evaluate(() => CUENTAS.sincroniza()); const n = nube(); ok(n.ana1.especie === "jaguar" && n.ana1.pelo === "cresta" && n.luis2.especie === "robot", "dos integrantes a la vez: nadie pisa al otro");
ok((await B.p.locator("#grupo figure").count()) === 1 && (await B.p.textContent("#grupo")) === "Ana P.", "ve a su grupo con su nombre"); await img("grupo", B); await sigue(B); await sigue(A);
/* premios: los gana el grupo */
{ const M = (await import("./src/metas.js")).METAS.code.todas.map((g) => [g[0], 1]); await A.p.evaluate((d) => localStorage.setItem("robomisiones_v1", d), JSON.stringify({ done: Object.fromEntries(M) })); await abre(A, "/avatar/"); await A.p.waitForTimeout(1500); ok(!(await A.p.isVisible("#premio")), "el avance de otra persona en la PC no da premios"); await A.p.evaluate((d) => localStorage.setItem("robomisiones_g_" + CUENTAS.cta.grupo, d), JSON.stringify({ done: Object.fromEntries(M) })); await abre(A, "/avatar/"); await A.p.waitForSelector("#premio[open]"); await A.p.click("#pSi"); await listo(A); await sigue(A); ok(nube().ana1.sombrero === "isla", "gana el premio con el avance de su grupo"); await abre(B, "/avatar/"); await B.p.waitForTimeout(2500); await B.p.evaluate(() => CUENTAS.sincroniza(true)); await B.p.waitForFunction("document.body.dataset.listo"); await abre(B, "/avatar/"); await B.p.click("[data-tab=cabeza]"); ok((await B.p.locator("[data-op=isla]:not([data-cerrada])").count()) === 1, "su compañero también lo tiene, en otra PC"); }
/* la foto en los juegos: en la misma PC y en una nueva */
await abre(A, "/granja/"); await A.p.waitForSelector("#ctaB .fotoAv"); ok(!/👤/u.test(await A.p.textContent("#ctaB")) && /Ana P/.test(await A.p.textContent("#ctaB")), "la foto sale en el botón de otro juego"); await img("juego", A);
await A.c.close(); await B.c.close(); })(),
(async () => { const { T, pedidos, nube, pc } = await mundo(true);
const D = await pc(); await abre(D, "/granja/"); await entra(D, "ana1", "secreta1", false); await D.p.waitForSelector("#ctaB .fotoAv"); await D.p.waitForSelector("iframe", { state: "detached" }); ok(true, "en una PC nueva la foto llega sola, sin abrir el creador");
const cuantos = () => pedidos.filter((x) => x === "bajarJuego:avatar").length, n0 = cuantos(); await abre(D, "/granja/"); await D.p.waitForTimeout(1500); ok(cuantos() === n0, "en la misma sesión no vuelve a preguntar al servidor");
await abre(D, "/avatar/"); ok((await R(D)).p === "cresta", "su avatar le sigue a otra PC");
/* sin internet */
D.sin = true; await pon(D, "pelo", "afro"); ok(/haya conexión/.test(await listo(D)), "sin internet avisa y lo guarda en la PC"); await sigue(D); D.sin = false; await abre(D, "/avatar/"); await D.p.waitForTimeout(1500); await listo(D); ok(nube().ana1.pelo === "afro", "al volver la conexión se sube"); await sigue(D);
/* sale y entra otra persona en la misma PC */
await D.p.click("#ctaB"); await D.p.click("#ctaSal"); await D.p.waitForFunction(() => typeof CUENTAS !== "undefined" && !CUENTAS.cta && document.body.dataset.listo); ok((await R(D)).e === "persona", "al salir no queda el avatar de Ana"); await entra(D, "luis2", "nueva222"); ok((await R(D)).e === "robot", "el siguiente ve el suyo");
/* un dato dañado de otro integrante */
{ const f = T.Juegos.find((x) => x.juego === "avatar"), e = JSON.parse(f.estado); e.av.ana1 = { especie: "<img src=x onerror=alert(1)>", c: { piel: "url(x)" } }; f.estado = JSON.stringify(e); f.actualizado++; } await abre(D, "/avatar/"); await D.p.waitForTimeout(2000); await listo(D); ok((await D.p.locator("#grupo figure").count()) === 1, "un dato dañado del grupo no rompe nada"); await sigue(D);
ok(JSON.stringify(nube()).length < 3000 && !/data:image/.test(JSON.stringify(T)), "al servidor solo van ids y colores, no imágenes");
await D.c.close(); })(),
(async () => { const { pc } = await mundo(true);
await Promise.all([[390, 844], [844, 390]].map(async ([w, h]) => { const M = await pc({ width: w, height: h }, { hasTouch: true, isMobile: true }); await abre(M, "/avatar/"); await entra(M, "ana1", "secreta1"); const s = await M.p.evaluate(() => ({ a: document.documentElement.scrollWidth <= innerWidth, h: [...document.querySelectorAll("header>*")].every((e) => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= 0 && r.right <= innerWidth && (e.tagName === "H1" || r.height >= 43)); }), p: document.querySelector("#panel").getBoundingClientRect().height })); ok(s.a && s.h && s.p > 200, `${w}×${h}: la barra cabe con la cuenta ${JSON.stringify(s)}`); await img("celular-" + w, M); }));
})(),
]).catch((e) => ok(false, e.stack.split("\n").slice(0, 6).join(" ")));
ok(!err.length, "sin errores " + [...new Set(err)].slice(0, 3).join(" | ")); await b.close(); sirve.close(); console.log(mal + " fallas"); process.exit(mal ? 1 : 0);
