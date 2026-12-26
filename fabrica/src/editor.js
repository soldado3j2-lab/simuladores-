/* Editor de bloques: un programa es una lista de { a, s | n, c }. Se arrastra, se toca para agregar, y se puede deshacer. */
import { MODULOS } from "./datos.js";
import { codigoDe } from "./sim.js";
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const CONTROL = [["esperar", "esperar", "Se queda quieta los segundos que digas."], ["repetir", "repetir", "Hace varias veces lo que tiene adentro."]];
const copia = (x) => JSON.parse(JSON.stringify(x)), nuevo = (a) => (a === "esperar" ? { a, s: 1 } : a === "repetir" ? { a, n: 3, c: [] } : { a });

export function crearEditor({ alCambiar }) {
  let tipo = null, prog = [], fijo = false, atras = [], adelante = [], conRepetir = true, sel = null, verTodo = false, todos = () => ({});
  const zona = $("#programa"), paleta = $("#paleta"), linea = document.createElement("div"); linea.className = "aqui";
  const texto = (a) => (CONTROL.find((c) => c[0] === a) || MODULOS[tipo].acciones.find((c) => c[0] === a) || [a, a, ""]);
  /* Camino de una lista: «» es la principal, «2.0» es la de adentro del bloque 0 del bloque 2 */
  const lista = (cam) => (cam === "" ? prog : cam.split(".").reduce((l, i) => l[+i].c, prog));
  const html = (l, cam) => `<div class="lista" data-l="${cam}">${l.map((b, i) => {
    const id = cam === "" ? String(i) : cam + "." + i, x = fijo ? "" : `<button class="x" aria-label="Quitar ${esc(texto(b.a)[1])}">×</button>`, dis = fijo ? " disabled" : "";
    if (b.a === "repetir") return `<div class="b ctrl con" data-b="${id}" tabindex="0"><div class="cab">repetir <input inputmode="numeric" maxlength="4" value="${b.n}" aria-label="Veces"${dis}> veces ${x}</div>${html(b.c, id)}<div class="pie"></div></div>`;
    if (b.a === "esperar") return `<div class="b ctrl" data-b="${id}" tabindex="0">esperar <input inputmode="decimal" maxlength="4" value="${String(b.s).replace(".", ",")}" aria-label="Segundos"${dis}> segundos ${x}</div>`;
    return `<div class="b acc" data-b="${id}" tabindex="0">${esc(texto(b.a)[1])} ${x}</div>`;
  }).join("")}</div>`;
  function pintar() {
    if (!tipo) return; zona.innerHTML = `<div class="gorro">${esc(MODULOS[tipo].nombre)}: siempre</div>${html(prog, "")}${prog.length ? "" : `<p class="vacio">${fijo ? "Sin programa." : "Todavía no sabe qué hacer. Toca o arrastra bloques hasta aquí."}</p>`}`;
    paleta.hidden = fijo; paleta.innerHTML = fijo ? "" : [...MODULOS[tipo].acciones.map((a) => [a, "acc"]), ...CONTROL.filter((c) => conRepetir || c[0] !== "repetir").map((a) => [a, "ctrl"])].map(([[a, t, q], k]) => `<button class="b ${k}" data-a="${a}" title="${esc(q)}">${esc(t)}</button>`).join("");
    $("#deshacer").disabled = !atras.length; $("#rehacer").disabled = !adelante.length; $("#editor").classList.toggle("fijo", fijo); codigo();
  }
  function codigo() {
    const P = todos(), ts = verTodo ? Object.keys(P) : [tipo], L = [];
    if (verTodo) { L.push("<i>// Código maestro: una parte por cada tipo de máquina</i>", "void loop() {", ...ts.map((t) => `  trabajar_${t}();`), "}", ""); }
    for (const t of ts) L.push(...codigoDe(t, P[t] || []).map((q) => esc(q.t).replace(/\b(void|int|for)\b/g, "<b>$1</b>").replace(/\b(\d+)\b/g, "<u>$1</u>")), "");
    $("#cpp").innerHTML = L.join("\n"); $("#verTodo").setAttribute("aria-pressed", verTodo);
  }
  const guardar = () => { atras.push(copia(prog)); if (atras.length > 60) atras.shift(); adelante = []; };
  const listo = () => { pintar(); alCambiar(tipo, prog); };
  const ir = (de, a) => { if (!de.length) return; a.push(copia(prog)); prog.splice(0, prog.length, ...de.pop()); listo(); };
  const quitar = (id) => { const p = id.split("."), i = +p.pop(); return lista(p.join(".")).splice(i, 1)[0]; };

  /* ---- Arrastrar ---- */
  let arr = null;
  const destino = (x, y) => { /* la lista más profunda que contiene el puntero y, dentro de ella, el lugar */
    const r = zona.getBoundingClientRect(); if (x < r.left - 10 || x > r.right + 30 || y < r.top - 10 || y > r.bottom + 10) return null;
    let mejor = zona.querySelector(".lista"); for (const l of zona.querySelectorAll(".con > .lista")) { if (l.closest(".llevado")) continue; const q = l.parentElement.getBoundingClientRect(), c = l.parentElement.querySelector(".cab").getBoundingClientRect(), f = l.nextElementSibling.getBoundingClientRect(); if (y > c.top + c.height * 0.6 && y < f.bottom - 4 && x > q.left - 8) mejor = l; }
    const h = [...mejor.children].filter((c) => c.classList.contains("b") && !c.classList.contains("llevado")); let i = h.findIndex((c) => { const q = c.getBoundingClientRect(); return y < q.top + q.height / 2; }); return { l: mejor, i: i < 0 ? h.length : i, antes: i < 0 ? null : h[i] };
  };
  $("#editor").addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".b"); if (!b || fijo || e.button || e.target.closest("input,.x")) return; const r = b.getBoundingClientRect();
    arr = { b, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, id: b.dataset.b, a: b.dataset.a, w: r.width };
  });
  addEventListener("pointermove", (e) => {
    if (!arr) return; if (!arr.f) { if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 6) return; arr.f = arr.b.cloneNode(true); arr.f.classList.add("volando"); arr.f.style.width = arr.w + "px"; document.body.append(arr.f); if (arr.id !== undefined) arr.b.classList.add("llevado"); }
    arr.f.style.transform = `translate(${e.clientX - arr.dx}px,${e.clientY - arr.dy}px)`; arr.d = destino(e.clientX, e.clientY); if (arr.d) arr.d.l.insertBefore(linea, arr.d.antes); else linea.remove(); e.preventDefault();
  }, { passive: false });
  const soltar = (e) => {
    if (!arr) return; const q = arr; arr = null; linea.remove(); if (!q.f) return; q.f.remove(); q.b.classList.remove("llevado"); q.b.dataset.movido = 1; setTimeout(() => delete q.b.dataset.movido); if (e.type === "pointercancel") return;
    if (q.id === undefined) { if (!q.d) return; guardar(); lista(q.d.l.dataset.l).splice(q.d.i, 0, nuevo(q.a)); return listo(); }
    guardar(); const meta = q.d && lista(q.d.l.dataset.l), n = quitar(q.id); if (meta) meta.splice(q.d.i, 0, n); listo();
  };
  addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
  paleta.addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (!b || b.dataset.movido) return; guardar(); (sel && zona.querySelector(`[data-b="${sel}"].con`) ? lista(sel) : prog).push(nuevo(b.dataset.a)); listo(); zona.scrollTop = zona.scrollHeight; });
  zona.addEventListener("click", (e) => { const b = e.target.closest(".b"); if (fijo) return; if (e.target.closest(".x")) { guardar(); quitar(b.dataset.b); sel = null; return listo(); } const c = e.target.closest(".con"); sel = c ? c.dataset.b : null; zona.querySelectorAll(".elegido").forEach((q) => q.classList.remove("elegido")); if (c) c.classList.add("elegido"); });
  zona.addEventListener("change", (e) => { const b = e.target.closest(".b"), p = b.dataset.b.split("."), i = +p.pop(), n = lista(p.join("."))[i]; const x = parseFloat(e.target.value.replace(",", ".")); if (!(x >= 0)) return pintar(); guardar(); const v = Math.min(99, x); if (n.a === "repetir") n.n = Math.round(v); else n.s = Math.round(v * 10) / 10; listo(); });
  zona.addEventListener("keydown", (e) => { if (fijo || e.target.tagName === "INPUT") return; const b = e.target.closest(".b"); if (!b || e.target !== b) return; const p = b.dataset.b.split("."), i = +p.pop(), l = lista(p.join(".")); if (e.key === "Delete" || e.key === "Backspace") { guardar(); l.splice(i, 1); listo(); } else if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) { const j = i + (e.key === "ArrowUp" ? -1 : 1); if (j < 0 || j >= l.length) return; guardar(); l.splice(j, 0, l.splice(i, 1)[0]); listo(); zona.querySelector(`[data-b="${[...p, j].join(".")}"]`).focus(); } else return; e.preventDefault(); });
  $("#deshacer").onclick = () => ir(atras, adelante); $("#rehacer").onclick = () => ir(adelante, atras); $("#verTodo").onclick = () => { verTodo = !verTodo; codigo(); };
  addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && tipo && !fijo && e.target.tagName !== "INPUT") { const k = e.key.toLowerCase(); if (k === "z") ir(atras, adelante); else if (k === "y") ir(adelante, atras); else return; e.preventDefault(); } });
  let ilum = null;
  return {
    abrir(t, p, opc = {}) { tipo = t; prog = p; fijo = !!opc.fijo; conRepetir = opc.repetir !== false; todos = opc.todos || (() => ({ [t]: prog })); atras = []; adelante = []; sel = null; pintar(); },
    cerrar() { tipo = null; }, get tipo() { return tipo; },
    /* Ilumina el bloque que está corriendo la máquina elegida */
    iluminar(b) { if (b === ilum && (!b || zona.querySelector(".corre"))) return; ilum = b; zona.querySelectorAll(".corre").forEach((q) => q.classList.remove("corre")); if (!b) return; const busca = (l, cam) => { for (let i = 0; i < l.length; i++) { const id = cam === "" ? String(i) : cam + "." + i; if (l[i] === b) return id; if (l[i].c) { const r = busca(l[i].c, id); if (r) return r; } } }; const id = busca(prog, ""), n = id && zona.querySelector(`[data-b="${id}"]`); if (n) n.classList.add("corre"); },
  };
}
