/* La pantalla: editor de bloques, código Arduino, misión y ejecución. */
const $ = (s) => document.querySelector(s), M = MISIONES[0], CLAVE = "granjaDrones.v1";
let prog = { setup: [], loop: [] }, sigId = 1, corriendo = false, rapido = false, estado = nuevoEstado(M);
const conId = (b) => ({ ...b, id: "b" + sigId++ });

/* ---------- Guardar en esta computadora ---------- */
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify({ [M.id]: prog.setup.map((b) => b.type) })); } catch (e) { /* almacenamiento bloqueado: se juega igual, sin guardar */ } }
function cargar() { try { return JSON.parse(localStorage.getItem(CLAVE))[M.id].filter((t) => M.bloques.includes(t)); } catch (e) { return []; } }

/* ---------- Bloques: adaptado del editor del Banco (app.js) ---------- */
const ui = { x: (b) => `<button class="bx" data-x="${b.id}" aria-label="Quitar bloque">×</button>` };
const htmlBloque = (b) => Codigo.bloques[b.type].html(b, ui);
const stk = () => $("#wsp .stk");
function pintar() {
  stk().innerHTML = prog.setup.map(htmlBloque).join("") || `<p class="vacio">Arrastra o toca los bloques de arriba para armar tu programa.</p>`;
  $("#codigo").innerHTML = Codigo.generar(prog).lineas.map((l) => { const t = l.t.replace("Banco de Arduino", "Granja de drones").replace(/&/g, "&amp;").replace(/</g, "&lt;"); return `<span class="ln"${l.id ? ` data-l="${l.id}"` : ""}>${t.replace(/^(\s*)(\/\/.*)$|(#include|\bvoid\b)|(\b\w+)(?=\()/g, (_, e, c, k, f) => c ? `${e}<i>${c}</i>` : k ? `<b>${k}</b>` : `<em>${f}</em>`) || " "}</span>`; }).join("");
}
function cambiar() { guardar(); pintar(); }
function poner(b, i = prog.setup.length) { prog.setup.splice(i, 0, b); cambiar(); }
function resaltar(id) { document.querySelectorAll(".act").forEach((n) => n.classList.remove("act")); if (id) document.querySelectorAll(`[data-b="${id}"],[data-l="${id}"]`).forEach((n) => { n.classList.add("act"); n.scrollIntoView({ block: "nearest" }); }); }

let A = null; const hueco = document.createElement("div"); hueco.className = "ph";
function agarrar(e, b, viejo) { if (corriendo || e.button) return; e.preventDefault(); A = { b, viejo, x: e.clientX, y: e.clientY, pid: e.pointerId, i: -1 }; }
addEventListener("pointermove", (e) => {
  if (!A || e.pointerId !== A.pid) return;
  if (!A.g) {
    if (Math.hypot(e.clientX - A.x, e.clientY - A.y) < 4) return;
    if (A.viejo) { prog.setup = prog.setup.filter((b) => b !== A.b); pintar(); }
    const t = document.createElement("div"); t.innerHTML = htmlBloque(A.b); A.g = t.firstChild; A.g.classList.add("ghost"); document.body.append(A.g);
  }
  A.g.style.left = e.clientX - 20 + "px"; A.g.style.top = e.clientY - 20 + "px";
  hueco.remove(); A.i = -1; const w = $("#wsp"), r = w.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
  if (e.clientY < r.top + 26) w.scrollTop -= 8; if (e.clientY > r.bottom - 26) w.scrollTop += 8;
  const hijos = [...stk().querySelectorAll(".blk")]; A.i = hijos.filter((c) => { const q = c.getBoundingClientRect(); return e.clientY > q.top + q.height / 2; }).length;
  stk().insertBefore(hueco, hijos[A.i] || null);
});
addEventListener("pointerup", (e) => { if (!A || e.pointerId !== A.pid) return; const a = A; A = null; hueco.remove(); if (a.g) { a.g.remove(); if (a.i >= 0) poner(a.b, a.i); else cambiar(); } else if (!a.viejo) poner(a.b); });
addEventListener("pointercancel", () => { if (!A) return; const a = A; A = null; hueco.remove(); if (a.g) a.g.remove(); if (a.viejo && a.g) poner(a.b); });
$("#bpal").innerHTML = M.bloques.map((t) => `<button class="blk ${Codigo.bloques[t].clase}" data-new="${t}">${ICONO[t]}${Codigo.bloques[t].paleta}</button>`).join("");
$("#bpal").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-new]"); if (b) agarrar(e, conId(Codigo.bloques[b.dataset.new].nuevo())); });
$("#bpal").addEventListener("click", (e) => { const b = e.target.closest("[data-new]"); if (b && !e.detail && !corriendo) poner(conId(Codigo.bloques[b.dataset.new].nuevo())); }); /* detail 0: teclado */
$("#wsp").addEventListener("pointerdown", (e) => { const h = e.target.closest("[data-b]"); if (h && !e.target.closest("button")) agarrar(e, prog.setup.find((b) => b.id === h.dataset.b), true); });
$("#wsp").addEventListener("click", (e) => { const x = e.target.closest("[data-x]"); if (x && !corriendo) { prog.setup = prog.setup.filter((b) => b.id !== x.dataset.x); cambiar(); } });

/* ---------- Mundo y animaciones ---------- */
const lienzo = $("#c3d"), mundo = Mundo3D.crear(lienzo, escena(M)), ve = { x: xDe(0), z: SUELO + 9, giro: 0, gotas: 0, semilla: 0, vuela: false };
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, suave = (k) => k * k * (3 - 2 * k), ALTO_PROGRAMA = {};
let anim = null;
/* paso(k) recibe de 0 a 1 en «ms» milisegundos; al detener el programa la espera se corta con ALTO_PROGRAMA */
function animar(ms, paso) { if (rapido) { paso(1); return Promise.resolve(); } return new Promise((ok, no) => { anim = { t0: performance.now(), ms, paso, ok, no }; }); }
let antes = 0, tFps = 0, dibujos = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(60, t - antes); antes = t;
  if (anim) { const a = anim, k = Math.max(0, Math.min(1, (t - a.t0) / a.ms)); a.paso(k); if (k === 1) { anim = null; a.ok(); } }
  if (ve.vuela) ve.giro += dt * 0.045; if (!quieto) { mundo.grupos.aspas.ry += dt * 0.0006; mundo.grupo("pato", { x: 256 + Math.cos(t / 4000) * 17, y: 160 + Math.sin(t / 4000) * 17, rz: t / 4000 - Math.PI / 2 }); }
  posar(mundo, ve, t); mundo.cuadro();
  if (t - tFps > 1000) { $("#fps").textContent = `${Math.round((mundo._dibujos - dibujos) * 1000 / (t - tFps))} cuadros/s`; tFps = t; dibujos = mundo._dibujos; }
}
const planta = (tipo, i, k) => mundo.grupo(tipo + i, { ver: k > 0 ? 1 : 0, esc: Math.max(0.01, k) });
function reiniciar() {
  estado = nuevoEstado(M); Object.assign(ve, { x: xDe(0), z: SUELO + 9, inc: 0, gotas: 0, semilla: 0, vuela: false });
  [...M.mapa].forEach((t, i) => { if (t === "T") { planta("brote", i, 0); planta("planta", i, 0); mundo.encender("tierra" + i, 0); } }); numeros();
}
function numeros() { for (const k of ["casilla", "semillas", "agua"]) $("#n-" + k).textContent = estado[k]; }
function decir(t, clase = "") { const m = $("#msg"); m.textContent = t; m.className = clase; m.hidden = !t; }

/* ---------- Ejecución ---------- */
async function dron(que) {
  const i = estado.casilla, falla = hacer(M, estado, que);
  if (falla) throw new Error(falla);
  if (que === "avanzar") await animar(700, (k) => { ve.x = xDe(i + suave(k)); ve.inc = Math.sin(k * Math.PI) * 0.22; });
  else {
    await animar(260, (k) => { ve.z = ALTO - suave(k) * 24; });
    if (que === "sembrar") { await animar(420, (k) => { ve.semilla = k < 1 ? Math.max(0.01, k * k) : 0; }); await animar(220, (k) => planta("brote", i, 0.45 * k)); }
    else await animar(800, (k) => { ve.gotas = k < 1 ? Math.max(0.01, (k * 2) % 1) : 0; mundo.encender("tierra" + i, k); planta("brote", i, 0.45 + 0.55 * k); });
    await animar(220, (k) => { ve.z = ALTO - (1 - suave(k)) * 24; });
  }
  numeros();
}
async function iniciar() {
  $("#gano").hidden = true;
  if (!prog.setup.length) { decir("Tu programa está vacío. Agrega un bloque para empezar.", "mal"); return; }
  corriendo = true; reiniciar(); decir(""); boton(); ve.vuela = true;
  try {
    await animar(700, (k) => { ve.z = SUELO + 9 + suave(k) * (ALTO - SUELO - 9); });
    await Codigo.interprete(prog, { bloque: (b) => resaltar(b.id), dron }).setup();
    if (gana(M, estado)) {
      resaltar(); await animar(1500, (k) => [...M.mapa].forEach((t, i) => { if (t !== "T") return; const q = Math.max(0, Math.min(1, k * 1.6 - i * 0.12)); planta("brote", i, 1 - q); planta("planta", i, q + Math.sin(q * Math.PI) * 0.18); }));
      $("#gano").hidden = false; $("#otra").focus();
    } else decir(loQueFalta(M, estado), "mal");
  } catch (e) { if (e !== ALTO_PROGRAMA) decir(e.message, "mal"); else { resaltar(); reiniciar(); } }
  corriendo = false; boton();
}
function boton() { const b = $("#run"); b.textContent = corriendo ? "■ Detener" : "▶ Iniciar"; b.classList.toggle("alto", corriendo); document.body.classList.toggle("corre", corriendo); }
$("#run").onclick = () => { if (!corriendo) iniciar(); else if (anim) { const a = anim; anim = null; a.no(ALTO_PROGRAMA); } };
$("#otra").onclick = () => { $("#gano").hidden = true; reiniciar(); resaltar(); };
$("#borrar").onclick = () => { if (!corriendo && prog.setup.length && confirm("¿Borrar todos los bloques?")) { prog.setup = []; cambiar(); } };
$("#verCod").onclick = () => { const c = $("#cod"); c.hidden = !c.hidden; $("#verCod").setAttribute("aria-pressed", String(!c.hidden)); };

/* ---------- Cámara: un dedo gira, dos dedos o la rueda acercan ---------- */
const dedos = new Map();
lienzo.addEventListener("pointerdown", (e) => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); });
lienzo.addEventListener("pointermove", (e) => {
  const a = dedos.get(e.pointerId); if (!a) return; const abre = () => { const [p, q] = [...dedos.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; };
  if (dedos.size === 1) { mundo.girar(e.clientX - a[0], e.clientY - a[1]); dedos.set(e.pointerId, [e.clientX, e.clientY]); }
  else { const d = abre(); dedos.set(e.pointerId, [e.clientX, e.clientY]); mundo.acercar(d / abre()); }
});
for (const n of ["pointerup", "pointercancel"]) lienzo.addEventListener(n, (e) => dedos.delete(e.pointerId));
lienzo.addEventListener("wheel", (e) => { e.preventDefault(); mundo.acercar(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
for (const [id, f] of [["cIzq", () => mundo.girar(50, 0)], ["cDer", () => mundo.girar(-50, 0)], ["cMas", () => mundo.acercar(0.85)], ["cMen", () => mundo.acercar(1.18)], ["cIni", () => mundo.inicial()]]) $("#" + id).onclick = f;

/* ---------- Arranque ---------- */
for (const [k, t] of [["casilla", "avanzar"], ["semillas", "sembrar"], ["agua", "regar"]]) $("#n-" + k).previousElementSibling.insertAdjacentHTML("afterbegin", ICONO[t]);
$("#mTit").textContent = M.titulo; $("#mCon").textContent = "Misión 1 · " + M.concepto; $("#mMeta").textContent = M.meta; $("#mExp").innerHTML = M.explica; $("#mPis").textContent = M.pista; $("#premio").textContent = M.premio;
if (innerWidth < 800 || innerHeight < 700) $("#verCod").click();
prog.setup = cargar().map((t) => conId({ type: t })); pintar();
if (mundo) { reiniciar(); requestAnimationFrame(cuadro); } else { $("#run").disabled = true; decir("Este navegador no puede mostrar gráficos 3D. Prueba con Chrome o Edge actualizado.", "mal"); }
/* Para prueba.cjs: corre una lista de bloques sin animar y dice si gana */
window.__granja = { mundo, ve, async probar(tipos) { rapido = true; prog.setup = tipos.map((t) => conId({ type: t })); pintar(); await iniciar(); rapido = false; return { gana: !$("#gano").hidden, msg: $("#msg").textContent }; } };
