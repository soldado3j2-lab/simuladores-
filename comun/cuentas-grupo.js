/* Cuentas de grupo para los juegos de la página: las mismas de Code Island y del Taller (servidor: aprende-a-programar/servidor/Codigo.gs).
   Cada juego guarda lo suyo en estado.juegos[juego] = { n, datos, res } y devuelve el resto del estado tal como llegó. res = { mis, de } es lo que ve el profesor en su panel.
   Sin internet se sigue con lo guardado en esta PC y se sube después. Las contraseñas nunca se guardan.
   COLEGIOS_ y ROBO_ los pone el build de cada juego. */
const COLEGIOS = (typeof window !== "undefined" && window.COLEGIOS_PRUEBA) || COLEGIOS_, CTAS = "robomisiones_cuentas", SES = "robomisiones_sesion", TOK = "robomisiones_token", MAX = 6;
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const lee = (k, d = localStorage) => { try { return JSON.parse(d.getItem(k)); } catch { return null; } }, pone = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* bloqueado */ } };

const K = (() => { const k = [], p = []; for (let n = 2; p.length < 64; n++) if (p.every((q) => n % q)) { p.push(n); k.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) >>> 0); } return k; })();
function sha(texto) { /* SHA-256: también funciona con el archivo abierto a doble clic */
  const b = new TextEncoder().encode(String(texto)), n = ((b.length + 72) >> 6) << 6, m = new Uint8Array(n), v = new DataView(m.buffer), H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k)); m.set(b); m[b.length] = 128; v.setUint32(n - 4, b.length * 8);
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getUint32(o + i * 4); for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10)); }
    let [a, c, d, e, f, g, h, k] = H; for (let i = 0; i < 64; i++) { const t = (k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t) | 0; e = d; d = c; c = a; a = (t + u) | 0; }
    [a, c, d, e, f, g, h, k].forEach((x, i) => { H[i] = (H[i] + x) >>> 0; });
  } return H.map((x) => x.toString(16).padStart(8, "0")).join("");
}
const verificador = (sal, clave) => { let h = sal + "|" + clave; for (let i = 0; i < 1000; i++) h = sha(sal + h); return h; }, perfil = (p) => ({ nombre: String(p.nombre || ""), grupo: String(p.grupo || ""), grupoNombre: String(p.grupoNombre || ""), creador: !!p.creador, curso: String(p.curso || ""), cursoNombre: String(p.cursoNombre || ""), integrantes: (Array.isArray(p.integrantes) ? p.integrantes : []).map(obj).map((a) => ({ usuario: String(a.usuario || ""), nombre: String(a.nombre || ""), creador: !!a.creador })) });

/* Lo de Code Island y el Taller en el resumen no se puede perder cuando sube otro juego. Code Island deja el suyo en resRobo; si el grupo jugó antes de que existiera, se calcula */
function resumenRobo(e) {
  const hecho = obj(e.done), prog = obj(e.prog), ca = obj(e.caidas), t = obj(obj(e.apr).t), r = { puntos: 0, desafios: [], hechas: [], prog: 0, caidas: 0 }, a = {};
  for (const g in ROBO_.juegos) { r[g] = 0; for (const id in ROBO_.juegos[g]) { const p = ROBO_.juegos[g][id]; r.caidas += Math.max(0, Number(ca[id]) || 0); if (!hecho[id]) continue; r.hechas.push(id); if (!ROBO_.rev.includes(id)) r[g]++; r.puntos += p + (prog[id] ? 1 : 0); r.prog += prog[id] ? 1 : 0; if (p === 5) r.desafios.push(id); } }
  for (const id in ROBO_.lecs) { const [n, ej] = ROBO_.lecs[id]; let bien = 0, algo = 0; for (let i = 1; i <= n; i++) { const k = id + ":" + i; if (k in t) algo++; if (t[k] === 1) bien++; } const h = ej.filter((x) => hecho[x]).length; if (algo + h) a[id] = Math.round((100 * (bien + h)) / Math.max(1, n + ej.length)) / 10; }
  if (Object.keys(a).length) r.apr = a; return r;
}
export function resumenTodo(estado) {
  const e = obj(estado), R = e.resRobo && typeof e.resRobo === "object" ? e.resRobo : resumenRobo(e), T = obj(obj(e.taller).res), r = { ...R }; if (e.taller?.res) { r.taller = { mis: Number(T.mis) || 0, de: Number(T.de) || 0, ...(Array.isArray(T.hechas) ? { hechas: T.hechas } : {}) }; r.apr = { ...obj(R.apr), ...obj(T.apr) }; }
  const J = Object.entries(obj(e.juegos)).filter(([, j]) => j?.res).map(([k, j]) => { const h = Array.isArray(j.res.hechas) ? j.res.hechas : obj(j.datos).hechos; return [k, { mis: Number(j.res.mis) || 0, de: Number(j.res.de) || 0, ...(Array.isArray(h) ? { hechas: h.slice(0, 200).map(String) } : {}) }]; }); if (J.length) r.juegos = Object.fromEntries(J); return r;
}

/* j = { juego, clave: dónde guarda el invitado, boton, datos(), poner(datos, nube: si llegó solo de otra PC), mezclar(a, b), resumen(datos) → {mis, de}, hay(datos) → "3 retos" o "" } */
export function crearCuentas(j) {
  let cta = null, base = 0, ult, pend = false, va = false, baje = 0, estado = "ok", ver = 0, reloj = 0; const suya = (c) => `${j.clave}_g_${c.grupo}`, clave = () => (cta ? suya(cta) : j.clave);
  const D = document.createElement("dialog"); D.className = "cuenta"; D.setAttribute("aria-label", "Cuenta"); document.body.append(D); D.addEventListener("click", (e) => { if (e.target === D || e.target.closest("[data-cierra]")) D.close(); }); const $ = (s) => D.querySelector(s), abre = (h) => { D.innerHTML = `<button class="cx" data-cierra aria-label="Cerrar">×</button>${h}`; if (!D.open) D.showModal(); };
  const ctas = () => obj(lee(CTAS)), guardaCta = () => { if (!cta) return; const c = ctas(), { base: _b, pendiente: _p, importado: _i, ...mia } = cta; const g = c[cta.usuario]; c[cta.usuario] = { ...(g?.colegio === cta.colegio ? g : {}), ...mia }; for (const u in c) if (c[u]) delete c[u].token; pone(CTAS, c); /* el permiso del servidor (token) vive solo en esta pestaña */ try { if (cta.token) sessionStorage.setItem(TOK, cta.token); else sessionStorage.removeItem(TOK); } catch { /* bloqueado */ } }, urlDe = (c) => (COLEGIOS.length === 1 ? COLEGIOS[0] : COLEGIOS.find((k) => k.nombre === c?.colegio))?.url;
  const ponPend = (si) => { pend = si; pone(suya(cta) + "_pend", si ? 1 : null); pinta(); };

  async function llamar(accion, datos, url = urlDe(cta)) { /* text/plain evita la consulta previa de CORS */
    if (!url) return { ok: false, codigo: "sesion", error: "Vuelve a entrar." }; const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000);
    try { const r = await (await fetch(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion, ...datos }), signal: ctl.signal })).json(); return r && typeof r === "object" ? r : { ok: false, codigo: "red" }; } catch { return { ok: false, codigo: "red", lento: ctl.signal.aborted }; } finally { clearTimeout(to); }
  }
  const queFalla = (r) => (r.codigo !== "red" ? r.error || "No se pudo." : navigator.onLine === false ? "No hay internet en esta PC." : r.lento ? "El servidor del colegio está ocupado. Espera unos segundos y prueba otra vez." : "No se pudo conectar con el servidor del colegio. Espera unos segundos y prueba otra vez.");
  async function busca(accion, datos, antes) { /* el alumno no dice de qué colegio es: se pregunta a todos a la vez */
    const prueba = (L) => Promise.all(L.map(async (k) => ({ k, r: await llamar(accion, datos, k.url) }))); let T = await prueba(COLEGIOS.filter((k) => k.nombre === antes)); if (!T.some((x) => x.r.ok)) T = await prueba(COLEGIOS); const si = T.filter((x) => x.r.ok);
    if (si.length > 1) return new Promise((ok) => { abre(`<h2>¿De qué colegio eres?</h2><p>Hay dos estudiantes con ese usuario.</p>${si.map((x, i) => `<button data-col="${i}">${esc(x.k.nombre)}</button>`).join("")}`); D.querySelectorAll("[data-col]").forEach((b) => { b.onclick = () => ok(si[+b.dataset.col]); }); }); return si[0] || T.find((x) => x.r.codigo === "red") || T.find((x) => !/incorrectos|no existe/.test(x.r.error || "")) || T[0];
  }

  /* ---- Subir y bajar ---- */
  const mio = () => obj(obj(ult).juegos)[j.juego];
  function recibe(e) { ult = obj(e); const m = mio(); if (!m?.datos) return; const a = j.datos(), q = j.mezclar(a, m.datos); if (JSON.stringify(q) !== JSON.stringify(a)) { j.poner(q, true); pone(clave(), q); } }
  function paquete() { const u = obj(ult), m = obj(mio()), datos = m.datos ? j.mezclar(j.datos(), m.datos) : j.datos(), e = { ...u, juegos: { ...obj(u.juegos), [j.juego]: { n: (Number(m.n) || 0) + 1, datos, res: j.resumen(datos) } } }; return { estado: e, resumen: resumenTodo(e), base }; }
  async function sincronizar() {
    if (!cta || va) return; if (!cta.token) { estado = "reauth"; return pinta(); } if (!pend && ult !== undefined) return; va = true; const yo = cta;
    try {
      for (let i = 0; i < 4; i++) {
        const trae = ult === undefined, v = ver, env = trae ? {} : paquete(), r = await llamar(trae ? "bajar" : "subir", { token: yo.token, ...env }); if (cta !== yo) return;
        if (r.codigo === "sesion") { yo.token = null; estado = "reauth"; return guardaCta(); } if (r.codigo === "conflicto") { base = r.actualizado || 0; recibe(r.estado); continue; } if (!r.ok) { estado = "sinred"; return; }
        estado = "ok"; base = r.actualizado || 0; if (r.perfil) { Object.assign(yo, perfil(r.perfil)); guardaCta(); } if (trae) { baje = Date.now(); recibe(r.estado); if (!pend) return; continue; } ult = env.estado; if (ver === v) ponPend(false); return;
      }
    } finally { va = false; pinta(); }
  }

  /* ---- Entrar y salir ---- */
  function abreSesion(c, r) {
    const inv = cta ? null : j.datos(); cta = { ...c }; ult = undefined; base = r?.actualizado || 0; baje = Date.now(); estado = r ? "ok" : "sinred"; ver = 0; try { sessionStorage.setItem(SES, c.usuario); } catch { /* bloqueado */ } guardaCta();
    j.poner(j.mezclar({}, lee(clave()))); pend = !!lee(suya(cta) + "_pend"); if (r) { recibe(r.estado); } if (D.open) D.close(); pinta(); const n = inv && j.hay(inv);
    if (n && !j.hay(j.datos())) { abre(`<h2>Hay avance en esta PC</h2><p>Alguien jugó aquí sin entrar: ${esc(n)}. ¿Lo hizo tu grupo?</p><button class="si" data-pasa>Sí, pasarlo a ${esc(cta.grupoNombre)}</button><button data-cierra>No, empezar de cero</button>`); $("[data-pasa]").onclick = () => { j.poner(j.mezclar(j.datos(), inv)); D.close(); cambio(); sincronizar(); }; } sincronizar();
  }
  async function salir() { const b = $("[data-sale]"); if (b) { b.disabled = true; b.textContent = "Guardando…"; } if (pend) await sincronizar(); clearTimeout(reloj); if (cta?.token) llamar("salir", { token: cta.token }); try { sessionStorage.removeItem(SES); sessionStorage.removeItem(TOK); } catch { /* bloqueado */ } cta = null; ult = undefined; pend = false; estado = "ok"; j.poner(j.mezclar({}, lee(j.clave))); if (D.open) D.close(); pinta(); }
  function entro(u, pass, colegio, r) { if (r.debeCambiar) return pideClave(u, colegio, r); const sal = sha(Math.random() + "|" + Date.now()).slice(0, 16), g = ctas()[u]; abreSesion({ ...(g?.colegio === colegio ? g : {}), usuario: u, colegio, token: r.token, salLocal: sal, verificador: verificador(sal, pass), ...perfil(r.perfil || {}) }, r); }
  const campo = (id, t, mas = "") => `<label>${t}<input id="${id}" ${mas}></label>`, CL = 'type="password" maxlength="64"', val = (id) => $(id).value.trim(), mal = (t = "") => { const e = $(".cerror"); if (e) e.textContent = t; }, ocupa = (si) => { const b = $("[type=submit]"); if (!b) return; b.disabled = si; if (si) { b.dataset.t = b.textContent; b.textContent = "Conectando…"; } else b.textContent = b.dataset.t; };
  function pideEntrar(crear) {
    const otra = !!cta; abre(`<h2>${otra ? "Vuelve a entrar" : "Entra con tu grupo"}</h2><p>${otra ? "Tu sesión se venció. Lo que hiciste está guardado en esta PC." : "Es el mismo usuario de Code Island y del Taller de Robots. Con él sigues en cualquier PC y tu profesor ve tu avance."}</p>${otra ? "" : `<div class="cdos"><button data-crear="" aria-pressed="${!crear}">Ya tengo usuario</button><button data-crear="1" aria-pressed="${!!crear}">Crear grupo</button></div>`}
      <form>${crear ? `<p>Lo hace una sola persona del grupo. Después registra a sus compañeros.</p>${campo("cCod", "Código del curso (te lo da tu profesor)", 'maxlength="12" autocapitalize="characters" autocomplete="off"')}${campo("cGru", "Nombre del grupo", 'maxlength="40" autocomplete="off"')}${campo("cNom", "Tu nombre y la inicial de tu apellido", 'maxlength="40" autocomplete="off"')}` : ""}${campo("cUsu", "Tu usuario", `maxlength="20" autocapitalize="none" spellcheck="false" autocomplete="username" ${otra ? `value="${esc(cta.usuario)}" readonly` : ""}`)}${campo("cCla", "Tu contraseña", `${CL} autocomplete="${crear ? "new" : "current"}-password"`)}${crear ? campo("cCla2", "Repite la contraseña", `${CL} autocomplete="new-password"`) : ""}<p class="cerror" role="alert"></p><button class="si" type="submit">${crear ? "Crear grupo" : "Entrar"}</button></form>`);
    D.querySelectorAll("[data-crear]").forEach((b) => { b.onclick = () => pideEntrar(!!b.dataset.crear); }); $("form").onsubmit = (e) => { e.preventDefault(); (crear ? creaGrupo : entra)(); }; $(otra ? "#cCla" : crear ? "#cCod" : "#cUsu").focus();
  }
  async function entra() {
    const u = val("#cUsu").toLowerCase(), pass = $("#cCla").value, g = ctas()[u]; if (!u || !pass) return mal("Escribe tu usuario y tu contraseña."); mal(); ocupa(true); const { k, r } = await busca("entrar", { usuario: u, pass }, g?.colegio); ocupa(false); if (r.ok) return entro(u, pass, k.nombre, r); if (r.codigo !== "red") return mal(r.error || "No se pudo entrar.");
    if (!g?.verificador || !g.grupo) return mal(queFalla(r) + " Sin conexión solo entras en una PC donde ya entraste antes."); if (verificador(g.salLocal, pass) !== g.verificador) return mal("Usuario o contraseña incorrectos."); abreSesion(g, null);
  }
  async function creaGrupo() { const d = { codigo: val("#cCod"), grupo: val("#cGru"), nombre: val("#cNom"), usuario: val("#cUsu").toLowerCase(), pass: $("#cCla").value }; if (Object.values(d).some((x) => !x)) return mal("Llena todos los campos."); if (d.pass !== $("#cCla2").value) return mal("Las contraseñas no son iguales."); mal(); ocupa(true); const { k, r } = await busca("registrar", d); ocupa(false); if (!r.ok) return mal(queFalla(r)); entro(d.usuario, d.pass, k.nombre, r); if (!D.open) grupo(); }
  function pideClave(u, colegio, r) { /* entró con una temporal: elige la suya */
    abre(`<h2>Elige tu contraseña</h2><p>Entraste con una temporal. La nueva es solo tuya: no la compartas.</p><form>${campo("cCla", "Contraseña nueva (mínimo 6 caracteres)", `${CL} autocomplete="new-password"`)}${campo("cCla2", "Repítela", `${CL} autocomplete="new-password"`)}<p class="cerror" role="alert"></p><button class="si" type="submit">Guardar y entrar</button></form>`); $("#cCla").focus();
    $("form").onsubmit = async (e) => { e.preventDefault(); const n = $("#cCla").value; if (n.length < 6) return mal("Debe tener al menos 6 caracteres."); if (n !== $("#cCla2").value) return mal("Las contraseñas no son iguales."); ocupa(true); const x = await llamar("cambiarPass", { token: r.token, nueva: n }, urlDe({ colegio })); ocupa(false); if (!x.ok) return mal(queFalla(x)); entro(u, n, colegio, { ...r, debeCambiar: false }); };
  }
  const como = () => (estado === "reauth" ? "Tu sesión se venció: vuelve a entrar para subir el avance." : estado === "sinred" ? "Sin conexión: el avance está en esta PC y se sube después." : pend || va ? "Hay avance por subir." : "Todo está guardado en la nube.");
  function grupo(nuevo) {
    const I = cta.integrantes || [], lleno = I.length >= MAX; abre(`<h2>${esc(cta.grupoNombre)}</h2><p>Entraste como <b>${esc(cta.nombre || cta.usuario)}</b>${cta.cursoNombre ? `, ${esc(cta.cursoNombre)}` : ""}. ${como()}</p>${nuevo ? `<p class="cbien">Dale estos datos a ${esc(nuevo[0])}. Usuario: <b>${esc(nuevo[1])}</b>. Contraseña temporal: <b>${esc(nuevo[2])}</b>. Al entrar elige la suya.</p>` : ""}<h3>Integrantes, ${I.length} de ${MAX}</h3><ul>${I.map((a) => `<li><b>${esc(a.nombre)}</b> ${esc(a.usuario)}</li>`).join("")}</ul>
      ${cta.creador && !lleno ? `<h3>Registrar a un compañero</h3><form>${campo("cNom", "Su nombre y la inicial de su apellido", 'maxlength="40" autocomplete="off"')}${campo("cUsu", "Su usuario", 'maxlength="20" autocapitalize="none" spellcheck="false" autocomplete="off"')}${campo("cCla", "Contraseña temporal", 'maxlength="64" autocomplete="off"')}<p class="cerror" role="alert"></p><button class="si" type="submit">Registrar</button></form>` : `<p>${lleno ? "El grupo está completo." : "Solo quien creó el grupo registra a los demás."}</p>`}<button data-sale>Salir de la cuenta</button>`);
    $("[data-sale]").onclick = salir; const f = $("form"); if (!f) return; const L = "abcdefghjkmnpqrstuvwxyz23456789", h = sha(Math.random() + "|" + Date.now()); $("#cCla").value = Array.from({ length: 6 }, (_, i) => L[parseInt(h.substr(i * 2, 2), 16) % L.length]).join("");
    f.onsubmit = async (e) => { e.preventDefault(); const n = val("#cNom"), u = val("#cUsu").toLowerCase(), t = val("#cCla"); if (!n || !u || !t) return mal("Llena los tres campos."); if (!cta.token) return pideEntrar(); ocupa(true); const r = await llamar("agregar", { token: cta.token, nombre: n, usuario: u, temporal: t }); ocupa(false); if (!r.ok) return mal(queFalla(r)); if (r.perfil) { Object.assign(cta, perfil(r.perfil)); guardaCta(); } grupo([n, u, t]); };
  }
  function pinta() { const b = j.boton; b.hidden = !COLEGIOS.length; b.innerHTML = cta ? `<b>${esc(cta.nombre || cta.usuario)}</b><small>${estado === "reauth" ? "vuelve a entrar" : estado === "sinred" ? "sin conexión" : pend ? "guardando…" : "guardado ✓"}</small>` : "<b>Entrar</b>"; b.title = cta ? como() : "Entra con tu grupo para guardar tu avance"; }
  j.boton.onclick = () => (cta && estado !== "reauth" ? grupo() : pideEntrar());
  function cambio() { pone(clave(), j.datos()); if (!cta) return; ver++; if (!pend) ponPend(true); }
  /* Si ya entró en esta pestaña, aquí o en otro juego, sigue adentro */
  { let u = null; try { u = sessionStorage.getItem(SES); } catch { /* bloqueado */ } const c = u && ctas()[u]; if (c?.grupo && urlDe(c)) { cta = { ...c }; try { cta.token = sessionStorage.getItem(TOK) || c.token || null; } catch { /* bloqueado */ } guardaCta(); pend = !!lee(suya(cta) + "_pend"); setTimeout(sincronizar, 500); } j.poner(j.mezclar({}, lee(clave()))); pinta(); }
  if (COLEGIOS.length) { setInterval(sincronizar, 30000); addEventListener("online", sincronizar); addEventListener("pagehide", () => { if (cta?.token && pend && ult !== undefined) try { navigator.sendBeacon(urlDe(cta), JSON.stringify({ accion: "subir", token: cta.token, ...paquete() })); } catch { /* se sube la próxima vez */ } }); }
  /* cambio(): después de guardar algo. pronto(): súbelo ya, por ejemplo al ganar. trae(): mira qué hizo el grupo en otras PC, como mucho una vez por minuto */
  return { cambio, pronto() { if (cta) { clearTimeout(reloj); reloj = setTimeout(sincronizar, 1500); } }, trae() { if (cta?.token && !va && ult !== undefined && Date.now() - baje > 60000) { ult = undefined; sincronizar(); } }, get cuenta() { return cta; }, get listo() { return !!cta && !pend && !va && ult !== undefined; }, sincronizar };
}
