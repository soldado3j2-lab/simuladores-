"use strict";
/* Cuentas de grupo para los juegos que no las traen: la Granja, Kipu y las Fábricas. El mismo usuario de Code Island y del Taller (servidor: ../aprende-a-programar/servidor/Codigo.gs, acciones bajarJuego y subirJuego).
   Va antes del código del juego y casi no lo toca: el juego guarda como siempre en localStorage, solo que CUENTAS.clave() le da otra clave cuando hay un grupo adentro. Aquí se compara lo guardado, se sube y se junta con lo de otras PC.
   Lo de otra PC entra al abrir el juego; si llega mientras juegan, sale un aviso para actualizar. Sin internet se sigue jugando y se sube después.
   En localStorage quedan los datos de la cuenta y el avance; el permiso del servidor (token) vive solo en esta pestaña y la contraseña no se guarda. */
const CUENTAS = (() => {
  const CTAS = "robomisiones_cuentas", SES = "robomisiones_sesion", TOK = "robomisiones_token", PC = "cuentas_pc", ABRE = "cuentas_abre", MAX = 6, J = JUEGO_CTA;
  const obj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {}), arr = (x) => (Array.isArray(x) ? x : []), num = (x) => (Number.isFinite(+x) ? +x : 0), esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const lee = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const ses = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* bloqueado */ } return null; };
  const canon = (x) => JSON.stringify(x, (k, v) => (k === "_env" ? undefined : v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((q) => [q, v[q]])) : v)), igual = (a, b) => canon(a) === canon(b);

  /* ---------- Juntar dos PC ----------
     l: lo de esta PC · n: lo del servidor · b: lo de esta PC la última vez que se juntaron. Lo que aquí no cambió desde entonces se toma del servidor */
  const M = {
    uno: (l, n, b) => (l === undefined ? n : n === undefined ? l : b === undefined ? n : igual(l, b) ? n : l),
    mayor: (l, n) => Math.max(num(l), num(n)),
    suma: (l, n, b) => (b === undefined || n === undefined ? Math.max(num(l), num(n)) : Math.max(0, num(n) + num(l) - num(b))),
    mapa: (l, n, b, f = M.uno) => { l = obj(l); n = obj(n); b = obj(b); const r = {}; for (const k of new Set([...Object.keys(n), ...Object.keys(l)])) r[k] = f(l[k], n[k], b[k]); return r; },
    /* lo ganado nunca se pierde */
    lista: (l, n) => [...new Set([...arr(n), ...arr(l)])],
    /* lo que se pone y se quita */
    puestos: (l, n, b) => { l = arr(l); n = arr(n); b = arr(b); return [...new Set([...n.filter((x) => l.includes(x) || !b.includes(x)), ...l.filter((x) => n.includes(x) || !b.includes(x))])]; },
  };
  const mezcla = (l, n, b) => { if (!l) return n || {}; if (!n) return l; const h = J.mezcla(l, n, b || {}, M), r = { ...n, ...l, ...h }; for (const k of new Set([...Object.keys(n), ...Object.keys(l)])) if (!(k in h)) r[k] = M.uno(l[k], n[k], obj(b)[k]); for (const k in r) if (r[k] === undefined) delete r[k]; r._env = n._env; return r; };
  /* las más nuevas primero, hasta 150: [actividad, cuándo, 1 si todavía no la ganaba] */
  const pistas = (e) => Object.entries(obj(J.pistas(obj(e)))).filter(([, p]) => p && typeof p === "object").map(([k, p]) => [k.slice(0, 24), +p.f || 0, p.antes ? 1 : 0]).sort((a, b) => b[1] - a[1]).slice(0, 150);
  const hechas = (e) => (e ? [...new Set(J.hechas(e).map(String))] : []);

  /* ---------- La cuenta ---------- */
  const leeCtas = () => obj(lee(CTAS)), sinTok = (c) => JSON.parse(JSON.stringify(c, (k, v) => (k === "token" ? undefined : v)));
  let cta = null, K = "", K0 = "", R = {}, aIni = 0, va = false, tocado = false, estado = "ok", ultBajada = 0, ultHechas = 0;
  function guardaCta() { if (!cta) return; const T = leeCtas(), g = T[cta.usuario]; T[cta.usuario] = { ...(g && g.colegio === cta.colegio ? g : {}), ...cta }; /* el mismo usuario puede existir en otro colegio */ pon(CTAS, sinTok(T)); ses(TOK, cta.token || null); }
  const perfil = (p) => ({ nombre: String(p.nombre || ""), grupo: String(p.grupo || ""), grupoNombre: String(p.grupoNombre || ""), creador: !!p.creador, curso: String(p.curso || ""), cursoNombre: String(p.cursoNombre || ""), integrantes: arr(p.integrantes).filter((a) => a && typeof a === "object").map((a) => ({ usuario: String(a.usuario || ""), nombre: String(a.nombre || ""), creador: !!a.creador })) });
  /* base, pendiente e importado son de Code Island: aquí no se tocan */
  const mia = ({ base, pendiente, importado, ...c }) => c;
  { const u = ses(SES), T = leeCtas(), c = u && T[u]; if (c && c.grupo && COLEGIOS_CTA.some((k) => k.nombre === c.colegio)) { cta = mia(c); cta.token = ses(TOK) || c.token || null; guardaCta(); } else if (Object.values(T).some((x) => x && x.token)) pon(CTAS, sinTok(T)); }
  const sha = (() => {
    const P = [], C = []; for (let n = 2; P.length < 64; n++) if (P.every((p) => n % p)) { P.push(n); C.push(Math.floor((Math.cbrt(n) % 1) * 4294967296) >>> 0); }
    return (texto) => {
      const b = new TextEncoder().encode(String(texto)), n = ((b.length + 72) >> 6) << 6, m = new Uint8Array(n), v = new DataView(m.buffer), H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k)); m.set(b); m[b.length] = 128; v.setUint32(n - 4, b.length * 8);
      for (let o = 0; o < n; o += 64) {
        for (let i = 0; i < 16; i++) w[i] = v.getUint32(o + i * 4); for (let i = 16; i < 64; i++) { const x = w[i - 15], y = w[i - 2]; w[i] = w[i - 16] + (r(x, 7) ^ r(x, 18) ^ (x >>> 3)) + w[i - 7] + (r(y, 17) ^ r(y, 19) ^ (y >>> 10)); }
        let [a, c, d, e, f, g, h, k] = H; for (let i = 0; i < 64; i++) { const t = (k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & h)) + C[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t) | 0; e = d; d = c; c = a; a = (t + u) | 0; }
        [a, c, d, e, f, g, h, k].forEach((x, i) => { H[i] = (H[i] + x) >>> 0; });
      }
      return H.map((x) => x.toString(16).padStart(8, "0")).join("");
    };
  })();
  const verifica = (sal, pass) => { let h = sal + "|" + pass; for (let i = 0; i < 1000; i++) h = sha(sal + h); return h; }, azar = () => { const a = new Uint32Array(4); crypto.getRandomValues(a); return [...a].map((x) => x.toString(36)).join(""); };

  /* ---------- Servidor ---------- */
  const url = (c) => (COLEGIOS_CTA.find((k) => c && k.nombre === c.colegio) || {}).url;
  async function llama(accion, datos, u = url(cta)) {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 45000); /* Google atiende de a uno: con toda la clase puede tardar */
    try { const r = await fetch(u, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ accion, ...datos }), signal: ctl.signal }), j = await r.json(); return j && typeof j === "object" ? j : { ok: false, codigo: "red" }; } catch (e) { return { ok: false, codigo: "red", lento: ctl.signal.aborted }; } finally { clearTimeout(to); }
  }
  const error = (r) => (r.codigo !== "red" ? r.error || "No se pudo." : r.lento ? "El servidor del colegio está ocupado. Espera unos segundos y prueba otra vez." : navigator.onLine === false ? "No hay internet en esta PC." : "No se pudo conectar con el servidor del colegio. Espera unos segundos y prueba otra vez.");
  /* El alumno no dice de qué colegio es: se busca en todos */
  async function busca(accion, datos, antes) {
    const prueba = (L) => Promise.all(L.map(async (k) => ({ k, r: await llama(accion, datos, k.url) }))), L = COLEGIOS_CTA.filter((k) => k.nombre === antes); let T = L.length ? await prueba(L) : []; if (!T.some((x) => x.r.ok)) T = await prueba(COLEGIOS_CTA); const si = T.filter((x) => x.r.ok);
    if (si.length > 1) return new Promise((ok) => { abre(`<h2>¿De qué colegio eres?</h2><p>Hay dos estudiantes con ese usuario.</p>${si.map((x, i) => `<button class="cta2" data-c="${i}">${esc(x.k.nombre)}</button>`).join("")}`); D.querySelectorAll("[data-c]").forEach((b) => { b.onclick = () => ok(si[+b.dataset.c]); }); });
    return si[0] || T.find((x) => x.r.codigo === "red") || T.find((x) => !/incorrectos|no existe/.test(x.r.error || "")) || T[0];
  }

  /* ---------- Subir y bajar ---------- R: {n: lo del servidor, a: su marca, b: lo de aquí ya juntado con eso, env: el último envío} */
  const guardaR = () => pon(K + "_nube", R), pc = () => { let p = lee(PC); if (!p) { p = azar().slice(0, 8); pon(PC, p); } return p; };
  function recibe(r) {
    const n = r.estado && typeof r.estado === "object" ? r.estado : null; if (n && R.env && obj(n._env)[pc()] === R.env.id) R.b = R.env.l; /* ese envío sí llegó, aunque aquí no se supo: no se cuenta dos veces */
    R.env = null; if (!n) R.b = null; R.n = n; R.a = r.actualizado || 0; const bien = guardaR(), l = lee(K); if (r.perfil) { Object.assign(cta, perfil(r.perfil)); guardaCta(); }
    if (!n || R.a <= aIni) return false; const m = mezcla(l, n, R.b); if (l && igual(m, l)) return false; if (!tocado && bien) { location.reload(); return true; }
    const faltan = hechas(m).filter((h) => !hechas(l).includes(h)).length; if (faltan) avisa(faltan); return false;
  }
  function paquete() {
    const l = lee(K); if (!l) return null; const e = mezcla(l, R.n, R.b); if (R.n && igual(e, R.n)) return null; const id = azar().slice(0, 10), v = Object.entries(obj(obj(R.n)._env)).filter(([k]) => k !== pc()).slice(-15); e._env = { ...Object.fromEntries(v), [pc()]: id };
    return { l, id, e, datos: { token: cta.token, juego: J.id, estado: e, resumen: { hechas: hechas(e), extra: J.extra ? J.extra(e) : [], ...(J.pistas ? { pistas: pistas(e) } : {}) }, base: R.a || 0 } };
  }
  async function sincroniza(trae) {
    if (!cta || va || estado === "viejo") return; if (!cta.token) { estado = "entra"; return pinta(); } va = true; const yo = cta; if (R.env) trae = true; /* no se supo si el último envío llegó: primero se mira */
    try {
      for (let i = 0; i < 4; i++) {
        let r; if (trae) { r = await llama("bajarJuego", { token: yo.token, juego: J.id }); if (r.ok) { trae = false; ultBajada = Date.now(); estado = "ok"; if (recibe(r)) return; continue; } }
        else { const p = paquete(); if (!p) { estado = "ok"; return; } R.env = { id: p.id, l: p.l }; guardaR(); estado = "sube"; pinta(); r = await llama("subirJuego", p.datos); if (r.ok) { R = { n: p.e, a: r.actualizado, b: p.l, env: null }; guardaR(); estado = "ok"; if (r.perfil) { Object.assign(yo, perfil(r.perfil)); guardaCta(); } return; } }
        if (r.codigo === "conflicto") { estado = "ok"; if (recibe(r)) return; continue; }
        if (r.codigo === "sesion") { yo.token = null; guardaCta(); estado = "entra"; } else estado = /desconocida/i.test(r.error || "") ? "viejo" : r.codigo === "red" ? "sinred" : "error"; if (estado === "error") errU = r.error || ""; return;
      }
    } finally { va = false; pinta(); }
  }
  let errU = "";

  /* ---------- Pantallas ---------- */
  let D, B; const q = (s) => D.querySelector(s), val = (s) => q(s).value.trim();
  function abre(h) { D.innerHTML = `<button class="ctaX" aria-label="Cerrar">✕</button>${h}`; q(".ctaX").onclick = () => D.close(); if (!D.open) D.showModal(); }
  const campo = (id, t, mas = "") => `<label>${t}<input id="${id}" ${mas}></label>`, PW = 'type="password" maxlength="64"', US = 'maxlength="20" autocapitalize="none" spellcheck="false"', mal = (t) => { const e = q(".ctaE"); if (e) e.textContent = t || ""; };
  const ocupa = (si) => { const b = q('[type="submit"]'); if (!b) return; b.disabled = si; if (si) { b._t = b.textContent; b.textContent = "Conectando…"; } else if (b._t) b.textContent = b._t; }, forma = (f, h) => { q("form").onsubmit = (e) => { e.preventDefault(); h(); }; const i = f && q(f); if (i) i.focus(); };
  const TXT = { ok: () => "Todo está guardado en la nube.", sube: () => "Guardando…", entra: () => "Tu sesión se venció: vuelve a entrar para subir el avance.", sinred: () => "Sin conexión: el avance está en esta PC y se sube después.", viejo: () => "El servidor del colegio todavía no guarda este juego: el avance queda en esta PC. Avísale a tu profesor.", error: () => "No se pudo guardar en la nube: " + errU };
  function pinta() { if (!B) return; B.innerHTML = cta ? `👤 <b>${esc(cta.nombre || cta.usuario)}</b><i class="${estado}">${{ ok: "✓", sube: "…", entra: "entra otra vez", sinred: "sin conexión", viejo: "solo en esta PC", error: "sin guardar" }[estado]}</i>` : "👤 <b>Entrar</b>"; B.title = cta ? TXT[estado]() : "Entra con tu usuario para guardar tu avance"; }
  function avisa(n) { let a = document.getElementById("ctaAviso"); if (!a) { a = document.createElement("div"); a.id = "ctaAviso"; a.setAttribute("role", "status"); document.body.append(a); } a.innerHTML = `<span>Tu grupo ganó ${n === 1 ? "algo más" : n + " cosas más"} en otra PC.</span><button>Actualizar</button><button aria-label="Cerrar">✕</button>`; const [x, y] = a.querySelectorAll("button"); x.onclick = () => location.reload(); y.onclick = () => a.remove(); }
  function dEntrar(crear) {
    abre(`<h2>${cta ? "Vuelve a entrar" : "Entra con tu usuario"}</h2><p>${cta ? "Tu sesión se venció. Lo que hiciste está guardado en esta PC." : "Es el mismo usuario en todos los juegos. Tu avance se guarda y te sigue a cualquier PC."}</p>${cta ? "" : `<div class="ctaT"><button aria-pressed="${!crear}">Ya tengo usuario</button><button aria-pressed="${!!crear}">Crear grupo</button></div>`}
      <form>${crear ? `<p>Lo hace una sola persona del grupo. Después registra a sus compañeros.</p>${campo("ctaCod", "Código del curso (te lo da tu profesor)", 'maxlength="12" autocapitalize="characters" autocomplete="off"')}${campo("ctaGru", "Nombre del grupo", 'maxlength="40" autocomplete="off"')}${campo("ctaNom", "Tu nombre y la inicial de tu apellido", 'maxlength="40" autocomplete="off"')}` : ""}${campo("ctaUsu", "Tu usuario", `${US} autocomplete="username" ${cta ? `value="${esc(cta.usuario)}" readonly` : ""}`)}${campo("ctaCla", "Tu contraseña", `${PW} autocomplete="${crear ? "new" : "current"}-password"`)}${crear ? campo("ctaCla2", "Repite la contraseña", PW + ' autocomplete="new-password"') : ""}<p class="ctaE" role="alert"></p><button class="cta1" type="submit">${crear ? "Crear grupo" : "Entrar"}</button></form>`);
    D.querySelectorAll(".ctaT button").forEach((b, i) => { b.onclick = () => dEntrar(i === 1); }); forma(cta ? "#ctaCla" : crear ? "#ctaCod" : "#ctaUsu", crear ? creaGrupo : entra);
  }
  async function entra() {
    const u = val("#ctaUsu").toLowerCase(), pass = q("#ctaCla").value, g = leeCtas()[u]; if (!u || !pass) return mal("Escribe tu usuario y tu contraseña."); mal(); ocupa(true); const { k, r } = await busca("entrar", { usuario: u, pass }, g && g.colegio); ocupa(false);
    if (r.ok) return entro(u, pass, k.nombre, r); if (r.codigo !== "red") return mal(r.error || "No se pudo entrar.");
    if (!g || !g.verificador || !g.grupo) return mal(error(r) + " Sin conexión solo entras en una PC donde ya entraste antes."); if (verifica(g.salLocal, pass) !== g.verificador) return mal("Usuario o contraseña incorrectos.");
    ses(SES, u); ses(TOK, null); location.reload();
  }
  async function creaGrupo() {
    const d = { codigo: val("#ctaCod"), grupo: val("#ctaGru"), nombre: val("#ctaNom"), usuario: val("#ctaUsu").toLowerCase(), pass: q("#ctaCla").value }; if (Object.values(d).some((x) => !x)) return mal("Llena todos los campos."); if (d.pass !== q("#ctaCla2").value) return mal("Las contraseñas no son iguales.");
    mal(); ocupa(true); const { k, r } = await busca("registrar", d); ocupa(false); if (!r.ok) return mal(error(r)); ses(ABRE, "1"); entro(d.usuario, d.pass, k.nombre, r);
  }
  /* Entró: se baja lo de su grupo y el juego se abre otra vez con eso */
  async function entro(usuario, pass, colegio, r) {
    if (r.debeCambiar) return nuevaClave(usuario, colegio, r); const g = leeCtas()[usuario], sal = azar().slice(0, 16), c = { ...(g && g.colegio === colegio ? mia(g) : {}), usuario, colegio, token: r.token, salLocal: sal, verificador: verifica(sal, pass), ...perfil(r.perfil || {}) };
    abre("<h2>Abriendo tu avance…</h2>"); const kg = K0 + "_g_" + c.grupo, l = lee(kg), v = obj(lee(kg + "_nube")), x = await llama("bajarJuego", { token: c.token, juego: J.id }, url(c)), inv = lee(K0), nInv = hechas(inv).length;
    const antes = cta; cta = c; guardaCta(); cta = antes; ses(SES, usuario); ses(TOK, c.token);
    if (x.ok && !l) { if (x.estado) { pon(kg, x.estado); pon(kg + "_nube", { n: x.estado, a: x.actualizado, b: x.estado }); } else pon(kg + "_nube", { ...v, n: null, a: 0, b: null }); }
    if (antes || !nInv || hechas(l).length || !x.ok || hechas(x.estado).length) return location.reload();
    abre(`<h2>Hay avance en esta PC</h2><p>Alguien jugó aquí sin entrar y ganó ${nInv === 1 ? "una actividad" : nInv + " actividades"}. ¿Lo hizo tu grupo?</p><button class="cta1">Sí, pasarlo a ${esc(c.grupoNombre)}</button><button class="cta2">No, empezar de cero</button>`); q(".cta1").onclick = () => { pon(kg, inv); location.reload(); }; q(".cta2").onclick = () => location.reload(); D.onclose = () => location.reload();
  }
  function nuevaClave(u, colegio, r) {
    abre(`<h2>Elige tu contraseña</h2><p>Entraste con una temporal. La nueva es solo tuya: no la compartas.</p><form>${campo("ctaCla", "Contraseña nueva (mínimo 6 caracteres)", PW + ' autocomplete="new-password"')}${campo("ctaCla2", "Repítela", PW + ' autocomplete="new-password"')}<p class="ctaE" role="alert"></p><button class="cta1" type="submit">Guardar y entrar</button></form>`);
    forma("#ctaCla", async () => { const n = q("#ctaCla").value; if (n.length < 6) return mal("Debe tener al menos 6 caracteres."); if (n !== q("#ctaCla2").value) return mal("Las contraseñas no son iguales."); ocupa(true); const x = await llama("cambiarPass", { token: r.token, nueva: n }, url({ colegio })); ocupa(false); if (!x.ok) return mal(error(x)); entro(u, n, colegio, { ...r, debeCambiar: false }); });
  }
  function dGrupo(nuevo) {
    const I = cta.integrantes || [], lleno = I.length >= MAX;
    abre(`<h2>${esc(cta.grupoNombre)}</h2><p>Entraste como <b>${esc(cta.nombre || cta.usuario)}</b>${cta.cursoNombre ? `, ${esc(cta.cursoNombre)}` : ""}. ${esc(TXT[estado]())}</p>${nuevo ? `<p class="ctaN">Dale estos datos a ${esc(nuevo[0])}. Usuario: <b>${esc(nuevo[1])}</b>. Contraseña temporal: <b>${esc(nuevo[2])}</b>. Al entrar elige la suya.</p>` : ""}<h3>Integrantes: ${I.length} de ${MAX}</h3><ul>${I.map((a) => `<li><b>${esc(a.nombre)}</b> ${esc(a.usuario)}</li>`).join("")}</ul>
      ${cta.creador && !lleno ? `<h3>Registrar a un compañero</h3><form>${campo("ctaNom", "Su nombre y la inicial de su apellido", 'maxlength="40" autocomplete="off"')}${campo("ctaUsu", "Su usuario", US + ' autocomplete="off"')}${campo("ctaCla", "Contraseña temporal", 'maxlength="64" autocomplete="off"')}<p class="ctaE" role="alert"></p><button class="cta1" type="submit">Registrar</button></form>` : `<p>${lleno ? "El grupo está completo." : "Solo quien creó el grupo registra a los demás."}</p>`}<button class="cta2" id="ctaSal">Salir de la cuenta</button>`); q("#ctaSal").onclick = sal;
    if (!q("form")) return; const L = "abcdefghjkmnpqrstuvwxyz23456789", a = new Uint32Array(6); crypto.getRandomValues(a); q("#ctaCla").value = [...a].map((x) => L[x % L.length]).join("");
    forma("", async () => { const n = val("#ctaNom"), u = val("#ctaUsu").toLowerCase(), t = val("#ctaCla"); if (!n || !u || !t) return mal("Llena los tres campos."); if (!cta.token) return dEntrar(); ocupa(true); const r = await llama("agregar", { token: cta.token, nombre: n, usuario: u, temporal: t }); ocupa(false); if (!r.ok) return mal(error(r)); if (r.perfil) { Object.assign(cta, perfil(r.perfil)); guardaCta(); } dGrupo([n, u, t]); });
  }
  async function sal() { const b = q("#ctaSal"); b.disabled = true; b.textContent = "Saliendo…"; if (cta.token) { await sincroniza(); await llama("salir", { token: cta.token }); } ses(SES, null); ses(TOK, null); cta = null; location.reload(); }

  function empieza() {
    if (!COLEGIOS_CTA.length) return; D = document.createElement("dialog"); D.id = "ctaD"; for (const t of ["keydown", "keyup", "keypress", "pointerdown", "wheel"]) D.addEventListener(t, (e) => e.stopPropagation()); document.body.append(D);
    B = document.createElement("button"); B.id = "ctaB"; B.type = "button"; const [donde, lugar] = J.boton; document.querySelector(donde).insertAdjacentElement(lugar, B); B.onclick = (e) => { e.stopPropagation(); if (cta && estado !== "entra") dGrupo(); else dEntrar(); }; pinta();
    if (!cta) return; if (ses(ABRE)) { ses(ABRE, null); if (cta.creador) setTimeout(dGrupo, 1200); } /* algunos juegos cierran las ventanas al arrancar */ for (const t of ["pointerdown", "keydown"]) addEventListener(t, () => { tocado = true; }, { capture: true, once: true });
    setTimeout(() => sincroniza(true), 600); addEventListener("online", () => sincroniza(true)); setInterval(() => sincroniza(Date.now() - ultBajada > 180000), 45000 + Math.random() * 10000);
    /* al ganar algo se sube pronto */
    ultHechas = hechas(lee(K)).length; setInterval(() => { const n = hechas(lee(K)).length; if (n > ultHechas) sincroniza(); ultHechas = n; }, 4000);
    addEventListener("pagehide", () => { if (!cta || !cta.token || va || R.env || estado === "viejo" || !navigator.sendBeacon) return; const p = paquete(); if (!p) return; R.env = { id: p.id, l: p.l }; guardaR(); try { navigator.sendBeacon(url(cta), JSON.stringify({ accion: "subirJuego", ...p.datos })); } catch (e) { /* se sube la próxima vez */ } });
  }
  return {
    /* El juego pide aquí con qué clave guardar. Antes de dársela se junta lo de esta PC con lo del servidor */
    clave(k) {
      if (K0) return K; K0 = K = k; if (cta) { K = k + "_g_" + cta.grupo; R = obj(lee(K + "_nube")); aIni = R.a || 0; if (R.n) { const l = lee(K), m = mezcla(l, R.n, R.b); if (R.env) R.env.l = mezcla(R.env.l, R.n, R.b); R.b = R.n; if (pon(K, m)) guardaR(); else R = {}; } }
      return K;
    },
    empieza, sincroniza, mezcla, get cta() { return cta; }, get estado() { return estado; }, get R() { return R; },
  };
})();
