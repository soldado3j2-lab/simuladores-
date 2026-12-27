/* Editor de bloques: un programa es una lista de { a, s | n, c }. Se arrastra, se toca para agregar, y se puede deshacer. */
import { MODULOS, VARIABLES, KIT, KIT1, LEDS, FRUTAS, sensoresDe, texto as adaptar } from "./datos.js";
import { codigoDe, nombreMio } from "./sim.js";
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const CONTROL = [["esperar", "esperar", "Se queda quieta los segundos que digas."], ["repetir", "repetir", "Hace varias veces lo que tiene adentro."], ["var", "poner x", "Guarda un número en x, y o n."], ["sumar", "sumar a x", "Le suma un número a x, y o n."], ["hasta", "esperar hasta que", "Se queda esperando hasta que el sensor marque lo que digas."], ["si", "si… si no", "Mira una condición: si se cumple hace lo primero, y si no, lo segundo."], ["rhasta", "repetir hasta que", "Repite lo que tiene adentro hasta que se cumpla la condición."], ["led", "LED del kit", "Prende o apaga un LED de tu kit."], ["pito", "buzzer del kit", "Hace sonar un momento el buzzer de tu kit."], ["lee", "poner x en la perilla", "Guarda en una variable lo que marca un sensor del kit, repartido de 0 al número que digas."], ["senal", "poner la señal", "La señal es un número que ven todas las máquinas."], ["mio", "mi bloque", "Le enseñas algo nuevo a la máquina y le pones nombre."]];
const copia = (x) => JSON.parse(JSON.stringify(x));

export function crearEditor({ alCambiar }) {
  let tipo = null, prog = [], fijo = false, atras = [], adelante = [], conRepetir = true, conVars = false, conSi = false, conRHasta = false, conKit = false, conKit2 = false, conSenal = false, conYO = false, conMio = false, conFrutas = false, sino = null, fab = 1, sel = [], verTodo = false, todos = () => ({});
  const zona = $("#programa"), paleta = $("#paleta"), linea = document.createElement("div"); linea.className = "aqui";
  const propios = () => prog.filter((b) => b.a === "mio"), libre = () => { for (let i = 1; ; i++) if (!propios().some((b) => b.f === "bloque" + i)) return "bloque" + i; };
  const todosB = (l, f) => l.forEach((b) => { f(b); for (const k of ["c", "d"]) if (Array.isArray(b[k])) todosB(b[k], f); });
  const deFruta = () => conFrutas && MODULOS[tipo].fuente;
  const texto = (a) => a === "soltar" && deFruta() ? [a, "soltar fruta", "Suelta la fruta que escojas en la cinta de adelante."] : a.startsWith("usar:") ? [a, "hacer " + a.slice(5), "Hace lo que le enseñaste en ese bloque, con los números x, y que le des."] : (CONTROL.find((c) => c[0] === a) || (MODULOS[tipo].acciones.find((c) => c[0] === a) || [a, a, ""]).slice(0, 3).map((t) => adaptar(t, fab)));
  /* Lo que se puede comparar: los sensores de la máquina, el kit y las variables */
  const mide = (a) => [...Object.entries(sensoresDe(tipo, fab)).map(([k, q]) => [k, q[0]]), ...(conKit ? (conKit2 ? Object.keys(KIT) : KIT1).map((k) => [k, KIT[k][0]]) : []), ...(conSenal ? [["senal", "la señal"]] : []), ...(conVars && a !== "hasta" ? VARIABLES.map((v) => [v, v]) : [])];
  const nuevo = (a) => (a.startsWith("usar:") ? { a: "usar", f: a.slice(5), x: 1, y: 1 } : a === "mio" ? { a, f: libre(), c: [] } : a === "pito" ? { a } : a === "senal" ? { a, n: 1 } : a === "lee" ? { a, v: "x", s: "kperilla", n: 180 } : a === "si" || a === "rhasta" ? { a, s: mide(a)[0][0], op: a === "si" && mide(a)[0][0] !== "fruta" ? ">" : "=", n: a === "si" && !conSenal && !conKit2 && mide(a)[0][0] !== "fruta" ? 50 : 1, c: [], ...(a === "si" ? { d: [] } : {}) } : a === "led" ? { a, n: 1 } : a === "esperar" ? { a, s: 1 } : a === "repetir" ? { a, n: 3, c: [] } : a === "var" || a === "sumar" ? { a, v: "x", n: 1 } : a === "hasta" ? { a, s: mide(a)[0][0], op: tipo === "tolvas" ? "=" : ">", n: 0 } : Object.fromEntries([["a", a], ...((MODULOS[tipo].acciones.find((q) => q[0] === a) || [])[3] || []).map(([k, , d]) => [k, k === "fr" ? "coco" : tipo === "meson" ? d : 1]), ...(a === "soltar" && deFruta() ? [["fr", "mora"]] : [])]));
  /* Camino de una lista: «» es la principal, «2.0» es la de adentro del bloque 0 del bloque 2, y «2d» es el «si no» del bloque 2 */
  const lista = (cam) => (cam === "" ? prog : cam.split(".").reduce((l, i) => l[parseInt(i, 10)][i.endsWith("d") ? "d" : "c"], prog));
  const html = (l, cam) => `<div class="lista" data-l="${cam}">${l.map((b, i) => {
    const id = cam === "" ? String(i) : cam + "." + i, x = fijo ? "" : `<button class="x" aria-label="Quitar ${esc(texto(b.a)[1])}">×</button>`, dis = fijo ? " disabled" : "";
    const dato = (k, eti, w = "") => `<input data-k="${k}" class="${w}" maxlength="5" autocomplete="off" value="${esc(String(b[k]).replace(".", ","))}" aria-label="${eti}"${dis}>`, elige = (k, eti, l2) => `<select data-k="${k}" aria-label="${eti}"${dis}>${l2.map(([v, t]) => `<option value="${esc(v)}"${String(b[k]) === String(v) ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`, marca = sel.includes(id) ? " elegido" : "", abre = (c) => `<div class="b ${c}${marca}" data-b="${id}" tabindex="0">`, vars = VARIABLES.map((v) => [v, v]);
    const sabores = () => { const l2 = Object.entries(FRUTAS).map(([v, q]) => `<option value="${v}"${(b.fr || "coco") === v ? " selected" : ""}>${q.nombre}</option>`).join(""); return `<select data-k="fr" aria-label="Fruta"${dis}>${l2}</select>`; };
    if (b.a === "repetir") return `${abre("ctrl con")}<div class="cab">repetir ${dato("n", "Veces")} veces ${x}</div>${html(b.c, id)}<div class="pie"></div></div>`;
    const una = (z) => { const l2 = mide(b.a), q = b["s" + z]; if (!l2.some(([k]) => k === q)) l2.push([q, q === "senal" ? "la señal" : (KIT[q] || (MODULOS[tipo].sensores || {})[q] || [q])[0]]); return `${elige("s" + z, "Qué mira", l2)} ${elige("op" + z, "Comparación", [["<", "<"], [">", ">"], ["=", "="]])} ${q === "fruta" && typeof b["n" + z] === "number" ? elige("n" + z, "Fruta", Object.values(FRUTAS).map((f) => [f.n, f.nombre])) : dato("n" + z, "Límite")}`; };
    const compara = () => `${una("")}${conYO || b.j ? ` ${elige("j", "Otra condición: y, o", [["", "＋"], ["y", "y"], ["o", "o"]])}` : ""}${b.j ? ` <span class="otra">${una(2)}</span>` : ""}`;
    if (b.a === "si") return `${abre("cond con")}<div class="cab">si ${compara()} ${x}</div>${html(b.c, id)}<div class="cab sino${sino === id + "d" ? " elegido" : ""}" data-s="${id}d">si no</div>${html(b.d, id + "d")}<div class="pie"></div></div>`;
    if (b.a === "rhasta") return `${abre("cond con")}<div class="cab">repetir hasta que ${compara()} ${x}</div>${html(b.c, id)}<div class="pie"></div></div>`;
    if (b.a === "led") return `${abre("sensor")}LED ${conKit2 || b.l ? elige("l", "Color", Object.entries(LEDS).map(([k, q]) => [k, q[0]])) : "del kit"} ${elige("n", "Prendido o apagado", [[1, "prendido"], [0, "apagado"]])} ${x}</div>`;
    if (b.a === "esperar") return `${abre("ctrl")}esperar ${dato("s", "Segundos")} segundos ${x}</div>`;
    if (b.a === "var") return `${abre("dato")}poner ${elige("v", "Variable", vars)} en ${dato("n", "Valor")} ${x}</div>`;
    if (b.a === "sumar") return `${abre("dato")}sumar ${dato("n", "Cuánto")} a ${elige("v", "Variable", vars)} ${x}</div>`;
    if (b.a === "pito") return `${abre("sensor")}sonar el buzzer ${x}</div>`;
    if (b.a === "senal") return `${abre("aviso")}poner la señal en ${dato("n", "Valor")} ${x}</div>`;
    if (b.a === "lee") return `${abre("dato")}<span>poner ${elige("v", "Variable", vars)} en ${elige("s", "Sensor", Object.entries(KIT).filter(([, q]) => q[3] === 1023).map(([k, q]) => [k, q[0]]))}</span> de 0 a ${dato("n", "Hasta")} ${x}</div>`;
    if (b.a === "mio") return `${abre("mio con")}<div class="cab">mi bloque <input data-k="f" class="nombre" maxlength="12" autocomplete="off" spellcheck="false" value="${esc(b.f)}" aria-label="Nombre del bloque"${dis}> <i>recibe x, y</i> ${x}</div>${html(b.c, id)}<div class="pie"></div></div>`;
    if (b.a === "usar") return `${abre("mio")}hacer ${esc(b.f)} ${["x", "y"].map((k) => `<i>${k}</i> ${dato(k, k, "corto")}`).join(" ")} ${x}</div>`;
    if (b.a === "hasta") return `${abre("sensor")}<span>esperar hasta que</span> ${compara()} ${x}</div>`;
    const ps = (MODULOS[tipo].acciones.find((c) => c[0] === b.a) || [])[3] || [];
    if (b.a === "soltar" && deFruta()) return `${abre("acc")}soltar ${sabores()} ${x}</div>`;
    return `${abre("acc")}${esc(texto(b.a)[1])} ${ps.map(([k, e]) => k === "fr" ? sabores() : `${e ? `<i>${e}</i> ` : ""}${dato(k, e || "Número", "corto")}`).join(" ")} ${x}</div>`;
  }).join("")}</div>`;
  function pintar() {
    if (!tipo) return; zona.innerHTML = `<div class="gorro">${esc(adaptar(MODULOS[tipo].nombre, fab))}: siempre</div>${html(prog, "")}${prog.length ? "" : `<p class="vacio">${fijo ? "Sin programa." : "Todavía no sabe qué hacer. Toca o arrastra bloques hasta aquí."}</p>`}`;
    paleta.hidden = fijo; paleta.innerHTML = fijo ? "" : [...MODULOS[tipo].acciones.map((a) => [a, "acc"]), ...CONTROL.filter(([c]) => c === "esperar" || (c === "repetir" ? conRepetir : c === "hasta" ? Object.keys(sensoresDe(tipo, fab)).length || conKit || conSenal : c === "senal" ? conSenal : c === "mio" ? conMio : c === "pito" || c === "lee" ? conKit2 : c === "si" ? conSi && mide(c).length : c === "rhasta" ? conRHasta && mide(c).length : c === "led" ? conKit : conVars)).map((a) => [a, { hasta: "sensor", led: "sensor", si: "cond", rhasta: "cond", var: "dato", sumar: "dato", lee: "dato", pito: "sensor", senal: "aviso", mio: "mio" }[a[0]] || "ctrl"]), ...propios().map((b) => [["usar:" + b.f], "mio"])].map(([[a], k]) => [texto(a), k]).map(([[a, t, q], k]) => `<button class="b ${k}" data-a="${a}" title="${esc(q)}">${esc(t)}</button>`).join("");
    $("#duplicar").disabled = fijo || !sel.length; $("#deshacer").disabled = !atras.length; $("#rehacer").disabled = !adelante.length; $("#editor").classList.toggle("fijo", fijo); codigo();
  }
  function codigo() {
    const P = todos(), ts = verTodo ? Object.keys(P) : [tipo], L = [];
    if (verTodo) { L.push("<i>// Código maestro: una parte por cada tipo de máquina</i>", "void loop() {", ...ts.map((t) => `  trabajar_${t}();`), "}", ""); }
    for (const t of ts) L.push(...codigoDe(t, P[t] || []).map((q) => esc(q.t).replace(/\b(void|int|for|while|if|else)\b/g, "<b>$1</b>").replace(/(?<!&#?)\b(\d+)\b/g, "<u>$1</u>")), "");
    for (const t of ["senal = <u>0</u>;  //", "MORA = <u>1</u>,"]) { const s1 = L.findIndex((q) => q.includes(t)); for (let i = L.length; i-- > s1 + 1;) if (s1 >= 0 && L[i] === L[s1]) L.splice(i, 1); } /* la señal se declara una sola vez */
    $("#cpp").innerHTML = L.join("\n"); $("#verTodo").setAttribute("aria-pressed", verTodo);
  }
  const guardar = () => { atras.push(copia(prog)); if (atras.length > 60) atras.shift(); adelante = []; };
  const listo = () => { pintar(); alCambiar(tipo, prog); };
  const ir = (de, a) => { if (!de.length) return; a.push(copia(prog)); prog.splice(0, prog.length, ...de.pop()); sel = []; sino = null; listo(); };
  const quitar = (id) => { const p = id.split("."), i = +p.pop(); return lista(p.join(".")).splice(i, 1)[0]; };

  /* ---- Arrastrar ---- */
  let arr = null;
  const destino = (x, y) => { /* la lista más profunda que contiene el puntero y, dentro de ella, el lugar */
    const r = zona.getBoundingClientRect(); if (x < r.left - 10 || x > r.right + 30 || y < r.top - 10 || y > r.bottom + 10) return null;
    let mejor = zona.querySelector(".lista"); for (const l of zona.querySelectorAll(".con > .lista")) { if (l.closest(".llevado")) continue; const q = l.parentElement.getBoundingClientRect(), c = l.previousElementSibling.getBoundingClientRect(), f = l.nextElementSibling.getBoundingClientRect(); if (y > c.top + c.height * 0.6 && y < f.bottom - 4 && x > q.left - 8) mejor = l; }
    const h = [...mejor.children].filter((c) => c.classList.contains("b") && !c.classList.contains("llevado")); let i = h.findIndex((c) => { const q = c.getBoundingClientRect(); return y < q.top + q.height / 2; }); return { l: mejor, i: i < 0 ? h.length : i, antes: i < 0 ? null : h[i] };
  };
  $("#editor").addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".b"); if (!b || fijo || e.button || e.target.closest("input,select,.x")) return; const r = b.getBoundingClientRect();
    arr = { b, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: b.dataset.b, a: b.dataset.a, w: r.width };
  });
  addEventListener("pointermove", (e) => {
    if (!arr) return; if (!arr.f) { if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 6) return; arr.f = arr.b.cloneNode(true); arr.f.classList.add("volando"); arr.f.style.width = arr.w + "px"; document.body.append(arr.f); if (arr.id !== undefined) arr.b.classList.add("llevado"); }
    arr.f.style.transform = `translate(${e.clientX - arr.dx}px,${e.clientY - arr.dy}px)`; arr.d = destino(e.clientX, e.clientY); if (arr.d) arr.d.l.insertBefore(linea, arr.d.antes); else linea.remove(); e.preventDefault();
  }, { passive: false });
  const soltar = (e) => {
    if (!arr) return; const q = arr; arr = null; linea.remove(); if (!q.f) return; q.f.remove(); q.b.classList.remove("llevado"); q.b.dataset.movido = 1; setTimeout(() => delete q.b.dataset.movido); if (e.type === "pointercancel") return;
    sel = []; sino = null; if (q.id === undefined) { if (!q.d) return; guardar(); { const n = nuevo(q.a); if (n.a === "mio" && q.d.l.dataset.l !== "") prog.unshift(n); else lista(q.d.l.dataset.l).splice(q.d.i, 0, n); } return listo(); }
    guardar(); const mio = lista(q.id.split(".").slice(0, -1).join("."))[parseInt(q.id.split(".").pop(), 10)].a === "mio" && q.d && q.d.l.dataset.l !== "", meta = q.d && lista(q.d.l.dataset.l), n = quitar(q.id); if (mio) prog.unshift(n); else if (meta) meta.splice(q.d.i, 0, n); listo();
  };
  addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
  paleta.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b || b.dataset.movido) return; guardar(); const u = sel[sel.length - 1], n = nuevo(b.dataset.a); if (n.a === "mio") { prog.unshift(n); sel = ["0"]; sino = null; listo(); zona.scrollTop = 0; } else if (n.a === "usar" && u !== undefined && prog[parseInt(u, 10)].f === n.f && prog[parseInt(u, 10)].a === "mio") { prog.push(n); sel = [String(prog.length - 1)]; sino = null; listo(); zona.scrollTop = zona.scrollHeight; /* usarlo dentro de sí mismo no terminaría nunca: va al final */ } else if (sino) { lista(sino).push(n); listo(); } else if (u === undefined) { prog.push(n); listo(); zona.scrollTop = zona.scrollHeight; } else { const p = u.split("."), i = +p.pop(), l = lista(p.join(".")); if (l[i].c) l[i].c.push(n); else { l.splice(i + 1, 0, n); sel = [[...p, i + 1].join(".")]; } listo(); } });
  /* Tocar elige un bloque; con Shift se eligen todos los que están entre los dos. Lo nuevo entra después del elegido */
  zona.addEventListener("click", (e) => {
    if (fijo) return; const b = e.target.closest(".b"); if (e.target.closest(".x")) { guardar(); quitar(b.dataset.b); sel = []; sino = null; return listo(); } if (e.target.closest("input,select")) return; if (b && b.dataset.movido) return;
    const no = e.target.closest(".sino"), otro = no && sino !== no.dataset.s ? no.dataset.s : null; if (no || sino) { zona.querySelectorAll(".sino.elegido").forEach((q) => q.classList.remove("elegido")); sino = otro; if (no) { sel = []; zona.querySelectorAll(".elegido").forEach((q) => q.classList.remove("elegido")); $("#duplicar").disabled = true; if (sino) no.classList.add("elegido"); return; } }
    const antes = sel; if (!b) sel = []; else { const id = b.dataset.b, p = id.split("."), i = +p.pop(), base = p.join("."), q = sel.length ? sel[0].split(".") : null, k = q ? +q.pop() : 0; if (e.shiftKey && q && q.join(".") === base) { const [a, z] = [Math.min(i, k), Math.max(i, k)]; sel = Array.from({ length: z - a + 1 }, (_, n) => (base ? base + "." : "") + (a + n)); if (i < k) sel.reverse(); } else sel = sel.length === 1 && sel[0] === id ? [] : [id]; }
    if (antes.length || sel.length) { zona.querySelectorAll(".elegido").forEach((q) => q.classList.remove("elegido")); for (const id of sel) zona.querySelector(`[data-b="${id}"]`).classList.add("elegido"); $("#duplicar").disabled = !sel.length; }
  });
  function duplicar() { if (fijo || !sel.length) return; const ids = sel.map((q) => { const p = q.split("."); return [p.slice(0, -1).join("."), +p[p.length - 1]]; }).sort((a, b) => a[1] - b[1]), base = ids[0][0], l = lista(base), fin = ids[ids.length - 1][1] + 1; guardar(); l.splice(fin, 0, ...ids.map(([, i]) => copia(l[i]))); for (let i = fin; i < fin + ids.length; i++) if (l[i].a === "mio") { l[i].f = ""; l[i].f = libre(); } sel = ids.map((_, k) => (base ? base + "." : "") + (fin + k)); listo(); const n = zona.querySelector(`[data-b="${sel[sel.length - 1]}"]`); if (n) n.scrollIntoView({ block: "nearest" }); }
  $("#duplicar").onclick = duplicar;
  zona.addEventListener("change", (e) => {
    const b = e.target.closest(".b"), p = b.dataset.b.split("."), i = +p.pop(), n = lista(p.join("."))[i], k = e.target.dataset.k, t = e.target.value.trim().toLowerCase(); let v;
    if (k === "f") { const f = nombreMio(e.target.value); if (!f || propios().some((q) => q !== n && q.f === f)) return pintar(); guardar(); const antes = n.f; n.f = f; todosB(prog, (q) => { if (q.a === "usar" && q.f === antes) q.f = f; }); return listo(); }
    if (k === "j") { guardar(); if (e.target.value) { if (!n.j) { const l2 = mide(n.a), s = l2.find(([q]) => q !== n.s) || l2[0]; Object.assign(n, { s2: s[0], op2: ">", n2: 0 }); } n.j = e.target.value; } else for (const q of ["j", "s2", "op2", "n2"]) delete n[q]; return listo(); }
    if (e.target.tagName === "SELECT") v = (n.a === "led" && k === "n") || (n.op && /^n2?$/.test(k)) ? +e.target.value : e.target.value; else if (VARIABLES.includes(t) && n.a !== "esperar" && n.a !== "repetir") v = t; else { v = /^-?\d+([.,]\d+)?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN; if (Number.isNaN(v) || (v < 0 && !n.op && n.a !== "sumar" && n.a !== "var" && n.a !== "motores")) return pintar(); v = n.a === "repetir" ? Math.min(99, Math.round(v)) : n.op ? Math.max(-100, Math.min(1023, v)) : Math.max(-100, Math.min(n.a === "esperar" || n.a === "motores" ? 100 : 1023, Math.round(v * 10) / 10)); }
    guardar(); n[k] = v; if ((k === "s" || k === "s2") && v === "fruta") { const z = k.slice(1); n["op" + z] = "="; if (!Object.values(FRUTAS).some((f) => f.n === n["n" + z])) n["n" + z] = 1; } listo();
  });
  zona.addEventListener("keydown", (e) => { if (fijo || /INPUT|SELECT/.test(e.target.tagName)) return; const b = e.target.closest(".b"); if (!b || e.target !== b) return; const p = b.dataset.b.split("."), i = +p.pop(), l = lista(p.join(".")); if (e.key === "Delete" || e.key === "Backspace") { guardar(); if (sel.length > 1 && sel.includes(b.dataset.b)) { const ks = sel.map((q) => +q.split(".").pop()).sort((a, z) => z - a), l2 = lista(sel[0].split(".").slice(0, -1).join(".")); ks.forEach((q) => l2.splice(q, 1)); } else l.splice(i, 1); sel = []; listo(); } else if (e.key === "Enter" || e.key === " ") b.click(); else if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { const j = i + (e.key === "ArrowUp" ? -1 : 1); if (j < 0 || j >= l.length) return; guardar(); l.splice(j, 0, l.splice(i, 1)[0]); listo(); zona.querySelector(`[data-b="${[...p, j].join(".")}"]`).focus(); } else return; e.preventDefault(); });
  $("#deshacer").onclick = () => ir(atras, adelante); $("#rehacer").onclick = () => ir(adelante, atras); $("#verTodo").onclick = () => { verTodo = !verTodo; codigo(); };
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && tipo && !fijo && e.target.tagName !== "INPUT") { const k = e.key.toLowerCase(); if (k === "z") ir(atras, adelante); else if (k === "y") ir(adelante, atras); else if (k === "d" && sel.length) duplicar(); else return; e.preventDefault(); } });
  let ilum = null;
  return {
    abrir(t, p, opc = {}) { tipo = t; prog = p; fijo = !!opc.fijo; conRepetir = opc.repetir !== false; conVars = !!opc.vars; conSi = !!opc.si; conRHasta = !!opc.rhasta; conKit = !!opc.kit; conKit2 = !!opc.kit2; conSenal = !!opc.senal; conYO = !!opc.yo; conMio = !!opc.mio; conFrutas = !!opc.frutas; sino = null; fab = opc.fab || 1; todos = opc.todos || (() => ({ [t]: prog })); atras = []; adelante = []; sel = []; pintar(); },
    cerrar() { tipo = null; }, get tipo() { return tipo; },
    /* Ilumina el bloque que está corriendo la máquina elegida */
    iluminar(b) { if (b === ilum && (!b || zona.querySelector(".corre"))) return; ilum = b; zona.querySelectorAll(".corre").forEach((q) => q.classList.remove("corre")); if (!b) return; const busca = (l, cam) => { for (let i = 0; i < l.length; i++) { const id = cam === "" ? String(i) : cam + "." + i; if (l[i] === b) return id; for (const [l2, c2] of [[l[i].c, id], [l[i].d, id + "d"]]) if (Array.isArray(l2)) { const r = busca(l2, c2); if (r) return r; } } }; const id = busca(prog, ""), n = id && zona.querySelector(`[data-b="${id}"]`); if (n) n.classList.add("corre"); },
  };
}
