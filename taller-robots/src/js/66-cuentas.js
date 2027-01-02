"use strict";
/* Cuentas de grupo: las mismas de Code Island (../aprende-a-programar, servidor/Codigo.gs), con el mismo usuario y la misma contraseña. Es lo único que usa internet, y solo si alguien entra.
   El avance del grupo va en estado.taller, dentro del mismo progreso; el resto del estado es de Code Island y se devuelve tal como llegó. En el resumen va lo que ve el profesor en su panel.
   Sin internet se sigue con lo guardado en esta PC y se sube después. Las contraseñas nunca se guardan. */
const CLAVE_CTAS = "robomisiones_cuentas", CLAVE_SES = "robomisiones_sesion", CLAVE_TOK = "robomisiones_token", claveDe = (c) => "tallerRobots_g_" + c.grupo, MAX_GRUPO = 6;
let sinRedCon = null; /* entró sin internet: la contraseña escrita, solo en memoria, para pedir el permiso cuando vuelva la conexión */
let cta = null; /* la cuenta que entró en esta pestaña */
const red = { base: 0, ult: undefined, pend: false, va: false, baje: 0, estado: "ok", ver: 0, reloj: 0 }; /* ult: último estado que se vio en el servidor; estado: ok, sinred o reauth */

const SHA_K = (() => { const K = [], P = []; for (let n = 2; P.length < 64; n++) if (P.every((p) => n % p)) { P.push(n); K.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) >>> 0); } return K; })();
function sha256(texto) {
  const b = new TextEncoder().encode(String(texto)), n = ((b.length + 72) >> 6) << 6, m = new Uint8Array(n), v = new DataView(m.buffer), H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  m.set(b); m[b.length] = 128; v.setUint32(n - 4, b.length * 8);
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getUint32(o + i * 4); for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10)); }
    let [a, c, d, e, f, g, h, k] = H; for (let i = 0; i < 64; i++) { const t = (k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & h)) + SHA_K[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t) | 0; e = d; d = c; c = a; a = (t + u) | 0; }
    [a, c, d, e, f, g, h, k].forEach((x, i) => { H[i] = (H[i] + x) >>> 0; });
  }
  return H.map((x) => x.toString(16).padStart(8, "0")).join("");
}
const verificador = (sal, pass) => { let h = sal + "|" + pass; for (let i = 0; i < 1000; i++) h = sha256(sal + h); return h; };

/* ---------- Guardado en esta PC ---------- */
/* base, pendiente e importado son de Code Island: aquí ni se leen ni se cambian */
const sinRobo = ({ base, pendiente, importado, ...c }) => c;
const leeCtas = () => { const c = leeDatos(CLAVE_CTAS); return c && typeof c === "object" ? c : {}; };
function guardaCta() { if (!cta) return; try { const c = leeCtas(), g = c[cta.usuario]; c[cta.usuario] = { ...(g && g.colegio === cta.colegio ? g : {}), ...sinRobo(cta) }; /* el permiso del servidor (token) vive solo en esta pestaña: en una PC del laboratorio, el que sigue no lo encuentra */ localStorage.setItem(CLAVE_CTAS, JSON.stringify(c, (k, v) => (k === "token" ? undefined : v))); if (cta.token) sessionStorage.setItem(CLAVE_TOK, cta.token); else sessionStorage.removeItem(CLAVE_TOK); } catch (e) { /* bloqueado */ } }
const perfilDe = (p) => ({ nombre: String(p.nombre || ""), grupo: String(p.grupo || ""), grupoNombre: String(p.grupoNombre || ""), creador: !!p.creador, curso: String(p.curso || ""), cursoNombre: String(p.cursoNombre || ""), integrantes: (Array.isArray(p.integrantes) ? p.integrantes : []).filter((a) => a && typeof a === "object").map((a) => ({ usuario: String(a.usuario || ""), nombre: String(a.nombre || ""), creador: !!a.creador })) });
const leePend = () => { try { return localStorage.getItem(claveDe(cta) + "_pend") === "1"; } catch (e) { return false; } };
function ponPend(si) { red.pend = si; try { if (si) localStorage.setItem(claveDe(cta) + "_pend", "1"); else localStorage.removeItem(claveDe(cta) + "_pend"); } catch (e) { /* bloqueado */ } pintaCuenta(); }
/* Lo llama guardar() con cada cambio */
function alGuardar() { if (!cta) return; red.ver++; if (!red.pend) ponPend(true); }

/* ---------- Servidor ---------- */
const urlDe = (c) => (COLEGIOS.length === 1 ? COLEGIOS[0] : COLEGIOS.find((k) => c && k.nombre === c.colegio) || {}).url;
/* text/plain evita la consulta previa de CORS. Google atiende de a uno: con toda la clase puede tardar */
async function llamar(accion, datos, url = urlDe(cta)) {
  if (!url) return { ok: false, codigo: "sesion", error: "Vuelve a entrar." }; const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000);
  try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion, ...datos }), signal: ctl.signal }), j = await r.json(); return j && typeof j === "object" ? j : { ok: false, codigo: "red" }; } catch (e) { return { ok: false, codigo: "red", lento: ctl.signal.aborted }; } finally { clearTimeout(to); }
}
const errRed = (r) => (r.codigo !== "red" ? r.error || "No se pudo." : r.lento ? "El servidor del colegio está ocupado. Espera unos segundos y prueba otra vez." : navigator.onLine === false ? "No hay internet en esta PC." : "No se pudo conectar con el servidor del colegio. Espera unos segundos y prueba otra vez.");
/* El alumno no dice de qué colegio es: se pregunta a todos a la vez */
async function buscaColegio(accion, datos, antes) {
  const L = antes ? COLEGIOS.filter((k) => k.nombre === antes) : [], prueba = async (K) => Promise.all(K.map(async (k) => ({ k, r: await llamar(accion, datos, k.url) }))); let T = L.length ? await prueba(L) : []; if (!T.some((x) => x.r.ok)) T = await prueba(COLEGIOS); const si = T.filter((x) => x.r.ok);
  if (si.length) return { ...(si.length > 1 ? await cualColegio(si) : si[0]) }; return T.find((x) => x.r.codigo === "red") || T.find((x) => !/incorrectos|no existe/.test(x.r.error || "")) || T[0] || { r: { ok: false, codigo: "red" } };
}
const cualColegio = (L) => new Promise((ok) => { $("#dlgC").innerHTML = `<h2>¿De qué colegio eres?</h2><p>Hay dos estudiantes con ese usuario.</p>${L.map((x, i) => `<button class="sec" data-coleg="${i}">${esc(x.k.nombre)}</button>`).join("")}`; $("#dlgC").querySelectorAll("[data-coleg]").forEach((b) => { b.onclick = () => ok(L[+b.dataset.coleg]); }); abreDlg(); });

/* ---------- Mezclar lo de dos PC del mismo grupo ----------
   Lo ganado se suma; una pregunta fallada en cualquiera queda fallada; el robot y los programas, los más nuevos */
function mezclaT(a, b) {
  a = a && typeof a === "object" ? a : {}; b = b && typeof b === "object" ? b : {}; const nuevo = (b.t || 0) > (a.t || 0) ? b : a, viejo = nuevo === a ? b : a, A = limpiarAvance(a.av), B = limpiarAvance(b.av), N = nuevo === a ? A : B, V = nuevo === a ? B : A, t = { ...A.apr.t };
  for (const k in B.apr.t) t[k] = k in t ? Math.min(t[k], B.apr.t[k]) : B.apr.t[k]; const mejores = {}; for (const q of [a, b]) if (q.v === VERSION && q.mejores) for (const k in PISTAS) { const x = Number(q.mejores[k]); if (x > 0 && !(mejores[k] <= x)) mejores[k] = x; }
  const R = (b.tr || 0) > (a.tr || 0) ? b : a;
  return { v: VERSION, robot: limpiarPropio(R.robot), mejores, t: Math.max(a.t || 0, b.t || 0), tr: R.tr || 0, n: Math.max(a.n || 0, b.n || 0), av: limpiarAvance({ hechas: [...A.hechas, ...B.hechas], sumo: [...A.sumo, ...B.sumo], sup: [...A.sup, ...B.sup], prog: { ...V.prog, ...N.prog }, cabs: { ...V.cabs, ...N.cabs }, ench: N.ench || V.ench, apr: { t, ok: { ...A.apr.ok, ...B.apr.ok }, ej: { ...A.apr.ej, ...B.apr.ej } } }) };
}
/* Lo que llegó del servidor entra a esta PC sin perder lo de aquí */
function recibeNube(estado) {
  red.ult = estado && typeof estado === "object" ? estado : {}; const T = red.ult.taller; if (!T) return; const m = mezclaT(datosAct(), T), cambio = JSON.stringify(m.robot) !== JSON.stringify(mio), otro = JSON.stringify(limpiarAvance(m.av)) !== JSON.stringify(av), lista = otros;
  if (!cambio && !otro) return; ponDatos({ ...m, otros: lista }); escribe(); if (enT || corriendo || $("#dlg").open) return;
  if (["inicio", "misiones", "aprende"].includes(pantalla)) { const y = $("#hoja").scrollTop; if (!(pantalla === "aprende" && ap.lec && ap.pest === "prueba")) lado(); $("#hoja").scrollTop = y; } else if (cambio && !(mis && mis.robot)) { ir(pantalla); aviso("Tu grupo cambió el robot en otra PC", "Aquí está la versión más nueva."); }
}
function resumenRobo(e) {
  const o = (x) => (x && typeof x === "object" ? x : {}), hecho = o(e.done), prog = o(e.prog), ca = o(e.caidas), t = o(o(e.apr).t), r = { puntos: 0, desafios: [], hechas: [], prog: 0, caidas: 0 }, a = {};
  for (const g in ROBO.juegos) { r[g] = 0; for (const id in ROBO.juegos[g]) { const p = ROBO.juegos[g][id]; r.caidas += Math.max(0, Number(ca[id]) || 0); if (!hecho[id]) continue; r.hechas.push(id); if (!ROBO.rev.includes(id)) r[g]++; r.puntos += p + (prog[id] ? 1 : 0); r.prog += prog[id] ? 1 : 0; if (p === 5) r.desafios.push(id); } }
  for (const id in ROBO.lecs) { const [n, ej] = ROBO.lecs[id]; let bien = 0, algo = 0; for (let i = 1; i <= n; i++) { const k = id + ":" + i; if (k in t) algo++; if (t[k] === 1) bien++; } const h = ej.filter((x) => hecho[x]).length; if (algo + h) a[id] = Math.round((100 * (bien + h)) / Math.max(1, n + ej.length)) / 10; }
  if (Object.keys(a).length) r.apr = a; return r;
}
/* Los demás juegos de la página (../comun/cuentas.js) también van en estas cuentas: su parte del resumen se devuelve igual */
function resumenJuegosPag(u) { const J = Object.entries(u.juegos && typeof u.juegos === "object" ? u.juegos : {}).filter(([, j]) => j && j.res).map(([k, j]) => { const h = Array.isArray(j.res.hechas) ? j.res.hechas : (j.datos || {}).hechos; return [k, { mis: Number(j.res.mis) || 0, de: Number(j.res.de) || 0, ...(Array.isArray(h) ? { hechas: h.slice(0, 200).map(String) } : {}) }]; }); return J.length ? { juegos: Object.fromEntries(J) } : {}; }
/* Lo que se sube: el estado del servidor con nuestra parte puesta al día. Code Island deja en resRobo su propio resumen, para que aquí no se pierda; si el grupo jugó antes de que existiera, se calcula con la tabla de 06-robo.js */
function paquete() {
  const u = red.ult || {}, v = u.taller || {}, taller = { ...mezclaT(datosAct(), v), n: (v.n || 0) + 1, res: resumenTaller(av.hechas, av.apr, av.sup) }, R = u.resRobo && typeof u.resRobo === "object" ? u.resRobo : resumenRobo(u);
  return { estado: { ...u, taller }, resumen: { ...R, apr: { ...R.apr, ...taller.res.apr }, taller: { mis: taller.res.mis, de: taller.res.de, hechas: taller.res.hechas }, ...resumenJuegosPag(u) }, base: red.base };
}
async function sincronizar() {
  if (!cta || red.va) return; if (!cta.token && !sinRedCon) { red.estado = "reauth"; pintaCuenta(); return; } if (!red.pend && red.ult !== undefined) return; red.va = true; const yo = cta;
  try {
    if (!yo.token) { const r = await llamar("entrar", { usuario: yo.usuario, pass: sinRedCon }); if (cta !== yo) return; if (r.codigo === "red") { red.estado = "sinred"; return; } sinRedCon = null; if (!r.ok || r.debeCambiar) { red.estado = "reauth"; return; } yo.token = r.token; guardaCta(); }
    for (let i = 0; i < 4; i++) {
      const trae = red.ult === undefined, ver = red.ver, env = trae ? {} : paquete(), r = await llamar(trae ? "bajar" : "subir", { token: yo.token, ...env }); if (cta !== yo) return;
      if (r.codigo === "sesion") { yo.token = null; red.estado = "reauth"; guardaCta(); return; }
      if (r.codigo === "conflicto") { red.base = r.actualizado || 0; recibeNube(r.estado); continue; } if (!r.ok) { red.estado = "sinred"; return; }
      red.estado = "ok"; red.base = r.actualizado || 0; if (r.perfil) { Object.assign(yo, perfilDe(r.perfil)); guardaCta(); }
      if (trae) { red.baje = Date.now(); recibeNube(r.estado); if (!red.pend) return; continue; } red.ult = env.estado; if (red.ver === ver) ponPend(false); return;
    }
  } finally { red.va = false; pintaCuenta(); }
}
/* Al volver a Misiones o a Aprende se trae lo que hicieron los demás en otras PC, como mucho una vez por minuto */
function traeGrupo() { if (cta && cta.token && !red.va && red.ult !== undefined && Date.now() - red.baje > 60000) { red.ult = undefined; sincronizar(); } }
/* Después de ganar o responder algo se sube pronto; lo demás, cada 30 segundos */
function subePronto() { if (!cta) return; clearTimeout(red.reloj); red.reloj = setTimeout(sincronizar, 2500); }

/* ---------- Entrar y salir ---------- */
function abreSesion(c, r) {
  const inv = clave === CLAVE ? { ...datosAct(), otros } : leeDatos(CLAVE) || {}; if (r) { red.base = r.actualizado || 0; } cta = sinRobo(c); red.ult = undefined; red.baje = Date.now(); red.estado = r ? "ok" : "sinred"; red.ver = 0; try { sessionStorage.setItem(CLAVE_SES, c.usuario); } catch (e) { /* bloqueado */ }
  clave = claveDe(c); ponDatos(leeDatos(clave)); red.pend = leePend(); if (r) recibeNube(r.estado); quienes = todos().map((_, i) => i < 5); quienesL = [true, true, true, ...otros.map(() => false)]; guardaCta(); pintaCuenta(); mis = null; ap.lec = null; ver = 0; ir(pantalla === "aprende" ? "aprende" : "inicio"); if ($("#dlg").open) $("#dlg").close();
  const a = limpiarAvance(inv.av), n = a.hechas.length + Object.keys(a.apr.ej).length + Object.keys(a.apr.t).length, vacio = !av.hechas.length && !Object.keys(av.apr.t).length && !Object.keys(av.apr.ej).length;
  if (n && vacio) { $("#dlgC").innerHTML = `<h2>Hay avance en esta PC</h2><p>Alguien jugó aquí sin entrar (misiones: ${a.hechas.length}, ejercicios: ${Object.keys(a.apr.ej).length}, preguntas: ${Object.keys(a.apr.t).length}). ¿Lo hizo tu grupo?</p><button class="ir" id="bPasa">Sí, pasarlo a ${esc(c.grupoNombre)}</button><button class="sec" id="bNoPasa">No, empezar de cero</button>`; $("#bPasa").onclick = () => { ponDatos({ ...inv, t: Date.now(), tr: Date.now() }); guardar(); $("#dlg").close(); lado(); sincronizar(); }; $("#bNoPasa").onclick = () => $("#dlg").close(); abreDlg(); }
  sincronizar();
}
async function cierraSesion() {
  if (red.pend) await sincronizar(); clearTimeout(red.reloj); if (cta && cta.token) llamar("salir", { token: cta.token }); sinRedCon = null; try { sessionStorage.removeItem(CLAVE_SES); sessionStorage.removeItem(CLAVE_TOK); } catch (e) { /* bloqueado */ }
  cta = null; red.ult = undefined; red.pend = false; red.estado = "ok"; clave = CLAVE; ponDatos(leeDatos(CLAVE)); quienes = todos().map((_, i) => i < 5); quienesL = [true, true, true, ...otros.map(() => false)]; mis = null; ap.lec = null; ver = 0; pintaCuenta(); if ($("#dlg").open) $("#dlg").close(); ir("inicio");
}
function entroCon(usuario, pass, colegio, r) {
  if (r.debeCambiar) return pideClave(usuario, colegio, r); const sal = sha256(Math.random() + "|" + Date.now()).slice(0, 16), g = leeCtas()[usuario], mismo = g && g.colegio === colegio ? g : {}; sinRedCon = null;
  abreSesion({ ...mismo, usuario, colegio, token: r.token, salLocal: sal, verificador: verificador(sal, pass), ...perfilDe(r.perfil || {}) }, r);
}
const campoC = (id, t, mas = "") => `<label class="cam">${t}<input id="${id}" class="nom" ${mas}></label>`, CLAVE_IN = 'type="password" maxlength="64"';
function dlgCuenta(crear) {
  $("#dlgC").innerHTML = `<h2>${cta ? "Vuelve a entrar" : "Entra con tu grupo"}</h2><p class="que">${cta ? "Tu sesión se venció. Lo que hiciste está guardado en esta PC." : "Es el mismo usuario de Code Island. Con tu cuenta, el robot, las misiones y las notas te siguen a cualquier PC."}</p>${cta ? "" : `<div class="seg"><button data-ctab="0" class="${crear ? "" : "on"}">Ya tengo usuario</button><button data-ctab="1" class="${crear ? "on" : ""}">Crear grupo</button></div>`}
    <form id="fCta">${crear ? `<p class="que">Lo hace una sola persona del grupo. Después registra a sus compañeros.</p>${campoC("cCod", "Código del curso (te lo da tu profesor)", 'maxlength="12" autocapitalize="characters" autocomplete="off"')}${campoC("cGru", "Nombre del grupo", 'maxlength="40" autocomplete="off"')}${campoC("cNom", "Tu nombre y la inicial de tu apellido", 'maxlength="40" autocomplete="off"')}` : ""}${campoC("cUsu", "Tu usuario", `maxlength="20" autocapitalize="none" spellcheck="false" autocomplete="username" ${cta ? `value="${esc(cta.usuario)}" readonly` : ""}`)}${campoC("cCla", "Tu contraseña", CLAVE_IN + ` autocomplete="${crear ? "new" : "current"}-password"`)}${crear ? campoC("cCla2", "Repite la contraseña", CLAVE_IN + ' autocomplete="new-password"') : ""}<p class="err" role="alert"></p><button class="ir" type="submit">${crear ? "Crear grupo" : "Entrar"}</button></form>`;
  $("#fCta").onsubmit = (e) => { e.preventDefault(); (crear ? creaGrupo : entra)(); }; abreDlg(); $(cta ? "#cCla" : crear ? "#cCod" : "#cUsu").focus();
}
const errC = (t) => { const e = $("#dlgC .err"); if (e) e.textContent = t || ""; }, ocupa = (si) => { const b = $('#dlgC [type="submit"]'); if (b) { b.disabled = si; if (si) { b._t = b.textContent; b.textContent = "Conectando…"; } else if (b._t) b.textContent = b._t; } }, valC = (id) => $(id).value.trim();
async function entra() {
  const u = valC("#cUsu").toLowerCase(), pass = $("#cCla").value, g = leeCtas()[u]; if (!u || !pass) return errC("Escribe tu usuario y tu contraseña."); errC(); ocupa(true); const { k, r } = await buscaColegio("entrar", { usuario: u, pass }, g && g.colegio); ocupa(false);
  if (r.ok) return entroCon(u, pass, k.nombre, r); if (r.codigo !== "red") return errC(r.error || "No se pudo entrar.");
  /* sin internet: solo quien ya entró en esta PC */
  if (!g || !g.verificador || !g.grupo) return errC(errRed(r) + " Sin conexión solo entras en una PC donde ya entraste antes."); if (verificador(g.salLocal, pass) !== g.verificador) return errC("Usuario o contraseña incorrectos."); sinRedCon = pass; abreSesion({ ...g, token: null }, null);
}
async function creaGrupo() {
  const d = { codigo: valC("#cCod"), grupo: valC("#cGru"), nombre: valC("#cNom"), usuario: valC("#cUsu").toLowerCase(), pass: $("#cCla").value }; if (Object.values(d).some((x) => !x)) return errC("Llena todos los campos."); if (d.pass !== $("#cCla2").value) return errC("Las contraseñas no son iguales.");
  errC(); ocupa(true); const { k, r } = await buscaColegio("registrar", d); ocupa(false); if (!r.ok) return errC(errRed(r)); entroCon(d.usuario, d.pass, k.nombre, r); if (!$("#dlg").open) dlgGrupo();
}
/* Entró con una contraseña temporal: antes de seguir elige la suya */
function pideClave(u, colegio, r) {
  $("#dlgC").innerHTML = `<h2>Elige tu contraseña</h2><p>Entraste con una temporal. La nueva es solo tuya: no la compartas.</p><form id="fCta">${campoC("cCla", "Contraseña nueva (mínimo 6 caracteres)", CLAVE_IN + ' autocomplete="new-password"')}${campoC("cCla2", "Repítela", CLAVE_IN + ' autocomplete="new-password"')}<p class="err" role="alert"></p><button class="ir" type="submit">Guardar y entrar</button></form>`; $("#cCla").focus();
  $("#fCta").onsubmit = async (e) => { e.preventDefault(); const n = $("#cCla").value; if (n.length < 6) return errC("Debe tener al menos 6 caracteres."); if (n !== $("#cCla2").value) return errC("Las contraseñas no son iguales."); ocupa(true); const x = await llamar("cambiarPass", { token: r.token, nueva: n }, urlDe({ colegio })); ocupa(false); if (!x.ok) return errC(errRed(x)); entroCon(u, n, colegio, { ...r, debeCambiar: false }); };
}
function dlgGrupo(nuevo) {
  const I = cta.integrantes || [], lleno = I.length >= MAX_GRUPO;
  $("#dlgC").innerHTML = `<h2>${esc(cta.grupoNombre)}</h2><p>Entraste como <b>${esc(cta.nombre || cta.usuario)}</b>${cta.cursoNombre ? `, ${esc(cta.cursoNombre)}` : ""}. ${esc(textoRed())}</p>${nuevo ? `<p class="av bien">Dale estos datos a ${esc(nuevo[0])}. Usuario: <b>${esc(nuevo[1])}</b>. Contraseña temporal: <b>${esc(nuevo[2])}</b>. Al entrar elige la suya.</p>` : ""}<h3>Integrantes <span>${I.length} de ${MAX_GRUPO}</span></h3><ul class="lisT">${I.map((a) => `<li><div><b>${esc(a.nombre)}</b><small>${esc(a.usuario)}</small></div></li>`).join("")}</ul>
    ${cta.creador && !lleno ? `<h3>Registrar a un compañero</h3><form id="fCta">${campoC("cNom", "Su nombre y la inicial de su apellido", 'maxlength="40" autocomplete="off"')}${campoC("cUsu", "Su usuario", 'maxlength="20" autocapitalize="none" spellcheck="false" autocomplete="off"')}${campoC("cCla", "Contraseña temporal", 'maxlength="64" autocomplete="off"')}<p class="err" role="alert"></p><button class="ir" type="submit">Registrar</button></form>` : `<p class="que">${lleno ? "El grupo está completo." : "Solo quien creó el grupo registra a los demás."}</p>`}<button class="sec" data-csal="1">Salir de la cuenta</button>`; abreDlg();
  const f = $("#fCta"); if (!f) return; const L = "abcdefghjkmnpqrstuvwxyz23456789", h = sha256(Math.random() + "|" + Date.now()); $("#cCla").value = Array.from({ length: 6 }, (_, i) => L[parseInt(h.substr(i * 2, 2), 16) % L.length]).join("");
  f.onsubmit = async (e) => { e.preventDefault(); const n = valC("#cNom"), u = valC("#cUsu").toLowerCase(), t = valC("#cCla"); if (!n || !u || !t) return errC("Llena los tres campos."); if (!cta.token) return dlgCuenta(); ocupa(true); const r = await llamar("agregar", { token: cta.token, nombre: n, usuario: u, temporal: t }); ocupa(false); if (!r.ok) return errC(errRed(r)); if (r.perfil) { Object.assign(cta, perfilDe(r.perfil)); guardaCta(); } dlgGrupo([n, u, t]); };
}
const textoRed = () => (red.estado === "reauth" ? "Tu sesión se venció: vuelve a entrar para subir el avance." : red.estado === "sinred" ? "Sin conexión: el avance está en esta PC y se sube después." : red.pend || red.va ? "Hay avance por subir." : "Todo está guardado en la nube.");
function pintaCuenta() { const b = $("#bCuenta"); b.hidden = !COLEGIOS.length; b.innerHTML = cta ? `<b>${esc(cta.nombre || cta.usuario)}</b> · ${red.estado === "reauth" ? "vuelve a entrar" : red.estado === "sinred" ? "sin conexión" : red.pend ? "guardando…" : "guardado ✓"}` : "<b>Entrar</b>"; b.title = cta ? textoRed() : "Entra con tu grupo para guardar el avance y las notas"; }
const avisoNota = (hay) => (cta ? `<p class="que">Las notas son del grupo <b>${esc(cta.grupoNombre)}</b> y tu profesor las ve en su panel.</p>` : COLEGIOS.length ? `<p class="av">${hay ? "Estas notas están solo en esta PC." : "Sin entrar, las notas quedan solo en esta PC."} Para que lleguen a tu profesor, entra con tu grupo. <button class="sec corto" data-ctab="0">Entrar</button></p>` : '<p class="que">Las notas quedan guardadas en esta PC.</p>');
function clicCuenta(b, d) { if (b.id === "bCuenta") { if (cta && red.estado !== "reauth") dlgGrupo(); else dlgCuenta(); return true; } if (d.ctab) { dlgCuenta(d.ctab === "1"); return true; } if (d.csal) { cierraSesion(); return true; } return false; }

/* Si ya entró en esta pestaña (aquí o en Code Island), sigue adentro */
function restauraSesion() { let u = null; try { u = sessionStorage.getItem(CLAVE_SES); } catch (e) { /* bloqueado */ } const c = u && leeCtas()[u]; if (!c || !c.grupo || !urlDe(c)) return pintaCuenta(); try { c.token = sessionStorage.getItem(CLAVE_TOK) || c.token || null; } catch (e) { /* bloqueado */ } cta = sinRobo(c); guardaCta(); clave = claveDe(c); ponDatos(leeDatos(clave)); red.pend = leePend(); quienes = todos().map((_, i) => i < 5); quienesL = [true, true, true, ...otros.map(() => false)]; pintaCuenta(); setTimeout(sincronizar, 800); }
restauraSesion();
if (COLEGIOS.length) { setInterval(sincronizar, 30000); addEventListener("online", sincronizar); addEventListener("pagehide", () => { if (cta && cta.token && red.pend && red.ult !== undefined && navigator.sendBeacon) try { navigator.sendBeacon(urlDe(cta), JSON.stringify({ accion: "subir", token: cta.token, ...paquete() })); } catch (e) { /* se sube la próxima vez */ } }); }
