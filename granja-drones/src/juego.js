/* La pantalla: misiones, editor de bloques, código Arduino, equipo y ejecución. */
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], CLAVE = "granjaDrones.v2";

/* ---------- Lo guardado en esta computadora ---------- */
const leido = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } })();
const guardado = { progs: leido.progs || {}, ganadas: Array.isArray(leido.ganadas) ? leido.ganadas : [], dron: leido.dron, mascota: leido.mascota, record: +leido.record || 0 };
function ganadas() { return MISIONES.filter((q) => guardado.ganadas.includes(q.id)).length; }
const elegido = (lista, k) => (Object.hasOwn(lista, k) && abierto(lista[k], ganadas()) ? k : Object.keys(lista)[0]);
function guardar() { guardado.progs[M.id] = prog; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) { /* almacenamiento bloqueado: se juega igual, sin guardar */ } }
/* Rehace los bloques guardados y descarta lo que no exista o no toque en esta misión */
function limpiar(lista, m) {
  return (Array.isArray(lista) ? lista : []).filter((b) => b && m.bloques.includes(b.type)).map((b) => {
    const d = Codigo.bloques[b.type], n = conId(d.nuevo());
    if (d.opciones && d.opciones().some(([v, , cerrado]) => v === b.op && !cerrado)) n.op = b.op;
    for (const k of ["n", "s"]) if (k in n && Number.isFinite(b[k])) n[k] = Math.max(0, Math.min(99, b[k]));
    if (n.body) n.body = limpiar(b.body, m);
    return n;
  });
}

let M = MISIONES[0], prog = { setup: [], loop: [] }, sigId = 1, corriendo = false, rapido = false, veloz = false, estado = nuevoEstado(M), mundo = null;
const conId = (b) => ({ ...b, id: "b" + sigId++ });

/* ---------- Bloques: adaptado del editor del Banco (app.js) ---------- */
const ui = { x: (b) => `<button class="bx" data-x="${b.id}" aria-label="Quitar bloque">×</button>`, pila: (b, k) => `<div class="stk" data-stack="${b.id}">${b[k].map(htmlBloque).join("")}</div>` };
function htmlBloque(b) { return Codigo.bloques[b.type].html(b, ui); }
function buscar(id, listas = [prog.setup, prog.loop]) { for (const l of listas) for (let i = 0; i < l.length; i++) { if (l[i].id === id) return { l, i, b: l[i] }; const r = l[i].body && buscar(id, [l[i].body]); if (r) return r; } return null; }
const pila = (ref) => prog[ref] || buscar(ref).b.body;
const contar = (l) => l.reduce((n, b) => n + 1 + (b.body ? contar(b.body) : 0), 0);
function pintar() {
  const w = $("#wsp"), alto = w.scrollTop, raiz = (k, t) => `<div class="hat">${t}</div><div class="stk raiz" data-stack="${k}">${prog[k].map(htmlBloque).join("")}</div>`;
  w.innerHTML = raiz("setup", "al hacer clic en ▶") + (M.libre ? raiz("loop", "por siempre ↻") : ""); w.scrollTop = alto;
  if (!contar(prog.setup) && !contar(prog.loop)) $(".stk").innerHTML = `<p class="vacio">Arrastra o toca los bloques de arriba para armar tu programa.</p>`;
  const n = contar(prog.setup), c = $("#cuenta"); c.hidden = !M.maximo; c.textContent = `${n} de ${M.maximo}`; c.classList.toggle("pasado", n > M.maximo);
  $("#codigo").innerHTML = Codigo.generar(prog).lineas.map((l) => { const t = l.t.replace("Banco de Arduino", "Granja de drones").replace(/&/g, "&amp;").replace(/</g, "&lt;"); return `<span class="ln"${l.id ? ` data-l="${l.id}"` : ""}>${t.replace(/^(\s*)(\/\/.*)$|(#include|\bvoid\b|\bfor\b|\bint\b)|(\b\w+)(?=\()/g, (_, e, c, k, f) => c ? `${e}<i>${c}</i>` : k ? `<b>${k}</b>` : `<em>${f}</em>`) || " "}</span>`; }).join("");
}
function cambiar() { guardar(); pintar(); }
function poner(b, lista = prog.setup, i = lista.length) { lista.splice(i, 0, b); cambiar(); }
function quitar(id) { const q = buscar(id); q.l.splice(q.i, 1); }
function resaltar(id) { $$(".act").forEach((n) => n.classList.remove("act")); if (id) $$(`[data-b="${id}"],[data-l="${id}"]`).forEach((n) => { n.classList.add("act"); n.scrollIntoView({ block: "nearest" }); }); }

let A = null; const hueco = document.createElement("div"); hueco.className = "ph";
function agarrar(e, b, viejo) { if (corriendo || e.button) return; e.preventDefault(); A = { b, viejo, x: e.clientX, y: e.clientY, pid: e.pointerId, en: null }; }
addEventListener("pointermove", (e) => {
  if (!A || e.pointerId !== A.pid) return;
  if (!A.g) {
    if (Math.hypot(e.clientX - A.x, e.clientY - A.y) < 4) return;
    if (A.viejo) { quitar(A.b.id); pintar(); }
    const t = document.createElement("div"); t.innerHTML = htmlBloque(A.b); A.g = t.firstChild; A.g.classList.add("ghost"); document.body.append(A.g);
  }
  A.g.style.left = e.clientX - 20 + "px"; A.g.style.top = e.clientY - 20 + "px";
  hueco.remove(); A.en = null; const w = $("#wsp"), r = w.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
  if (e.clientY < r.top + 26) w.scrollTop -= 8; if (e.clientY > r.bottom - 26) w.scrollTop += 8;
  /* La pila más interna bajo el puntero; si no hay, la última que empieza más arriba */
  const s = $$("#wsp .stk").filter((n) => { const q = n.getBoundingClientRect(), z = n.classList.contains("raiz"); return e.clientY >= q.top - 8 && (z || (e.clientY <= q.bottom + 4 && e.clientX >= q.left - 14 && e.clientX <= q.right + 30)); }).pop() || $("#wsp .stk");
  const hijos = [...s.children].filter((n) => n.dataset.b); A.en = s.dataset.stack; A.i = hijos.filter((c) => { const q = c.getBoundingClientRect(); return e.clientY > q.top + q.height / 2; }).length;
  s.insertBefore(hueco, hijos[A.i] || null);
});
addEventListener("pointerup", (e) => { if (!A || e.pointerId !== A.pid) return; const a = A; A = null; hueco.remove(); if (a.g) { a.g.remove(); if (a.en) poner(a.b, pila(a.en), a.i); else cambiar(); } else if (!a.viejo) poner(a.b); });
addEventListener("pointercancel", () => { if (!A) return; const a = A; A = null; hueco.remove(); if (a.g) a.g.remove(); if (a.viejo && a.g) poner(a.b); });
const crear = (t) => conId(Codigo.bloques[t].nuevo());
$("#bpal").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-new]"); if (b) agarrar(e, crear(b.dataset.new)); });
$("#bpal").addEventListener("click", (e) => { const b = e.target.closest("[data-new]"); if (b && !e.detail && !corriendo) poner(crear(b.dataset.new)); }); /* detail 0: teclado */
$("#wsp").addEventListener("pointerdown", (e) => { const h = e.target.closest("[data-b]"); if (h && !e.target.closest("button,select,input")) agarrar(e, buscar(h.dataset.b).b, true); });
$("#wsp").addEventListener("click", (e) => { const x = e.target.closest("[data-x]"); if (x && !corriendo) { quitar(x.dataset.x); cambiar(); } });
$("#wsp").addEventListener("change", (e) => {
  const f = e.target.dataset.f, b = buscar(e.target.closest("[data-b]").dataset.b).b; if (corriendo) { pintar(); return; }
  b[f] = f === "op" ? e.target.value : Math.max(0, Math.min(99, f === "n" ? Math.round(+e.target.value) : +e.target.value)) || 0; cambiar();
});

/* ---------- Mundo y animaciones ---------- */
const ve = { giro: 0, gotas: 0, semilla: 0 };
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, suave = (k) => k * k * (3 - 2 * k), ALTO_PROGRAMA = {}, FIN_DIA = {};
let anim = null, crecer = false;
/* paso(k) recibe de 0 a 1 en «ms» milisegundos; al detener el programa la espera se corta con ALTO_PROGRAMA */
function animar(ms, paso) { if (rapido) { paso(1); return Promise.resolve(); } return new Promise((ok, no) => { anim = { t0: performance.now(), ms: veloz ? ms / 4 : ms, paso, ok, no }; }); }
/* Cambia el mundo entero: el lienzo también, porque cerrar() del motor suelta su tarjeta gráfica */
function montar() {
  if (mundo) mundo.cerrar(); const c = document.createElement("canvas"); c.setAttribute("aria-label", "Granja en 3D. Arrastra para girar y usa la rueda para acercar."); $("#lienzo").replaceChildren(c);
  mundo = Mundo3D.crear(c, escena(nuevoEstado(M, undefined, ganadas()).mapa, elegido(DRONES, guardado.dron), elegido(MASCOTAS, guardado.mascota))); dibujos = 0;
  if (mundo) reiniciar(); else { $("#run").disabled = true; decir("Este navegador no puede mostrar gráficos 3D. Prueba con Chrome o Edge actualizado.", "mal"); }
}
let antes = 0, tFps = 0, dibujos = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); if (!mundo) return; const dt = Math.min(60, t - antes); antes = t;
  if (anim) { const a = anim, k = Math.max(0, Math.min(1, (t - a.t0) / a.ms)); a.paso(k); if (k === 1) { anim = null; a.ok(); } }
  if (ve.vuela) ve.giro += dt * 0.045;
  if (!quieto) { mundo.grupos.aspas.ry += dt * 0.0006; mundo.grupo("pato", { x: 256 + Math.cos(t / 4000) * 17, y: 160 + Math.sin(t / 4000) * 17, rz: t / 4000 - Math.PI / 2 }); }
  if (ve.sigue) { const dx = ve.x - 30 - ve.mx, dy = ve.y - 42 - ve.my, d = Math.hypot(dx, dy); if (d > 3) { const p = Math.min(d, dt * 0.16 * (veloz ? 3 : 1)); ve.mx += dx / d * p; ve.my += dy / d * p; ve.mrz = Math.atan2(dy, dx); ve.mz = Math.abs(Math.sin(t / 90)) * 5; } else ve.mz = 0; }
  celdas(t, 1 - Math.exp(-dt / 160)); posar(mundo, ve, t); mundo.cuadro();
  if (t - tFps > 1000) { $("#fps").textContent = `${Math.round((mundo._dibujos - dibujos) * 1000 / (t - tFps))} cuadros/s`; tFps = t; dibujos = mundo._dibujos; }
}
/* Las plantas y los animales se acercan poco a poco a lo que dice el estado */
function celdas(t, k) {
  const ir = (g, meta) => { const G = mundo.grupos[g], v = G.esc + ((meta || 0.001) - G.esc) * k; mundo.grupo(g, { esc: v, ver: v > 0.03 ? 1 : 0 }); };
  estado.mapa.forEach((fila, f) => fila.forEach((tipo, c) => {
    const i = f + "_" + c, q = estado.celdas[f][c], m = M.libre ? madurez(estado, f, c) : q.t === 2 && crecer ? 1 : 0;
    if (tipo === "T") { ir("brote" + i, q.t === 1 ? 0.55 : q.t === 2 && m < 1 ? 1 - m * 0.4 : 0); for (const p in PLANTAS) ir(p + i, p === q.q && m > 0.25 ? 0.25 + m * 0.75 : 0); mundo.encender("tierra" + i, mundo.encendido["tierra" + i] + ((q.t === 2 ? 1 : 0) - mundo.encendido["tierra" + i]) * k); }
    if (ANIMALES[tipo]) { ir("comida" + i, q.t === 2 && m < 1 ? 1 : 0); ir("producto" + i, m === 1 ? 1 : 0); mundo.grupo("animal" + i, { z: 2 + (q.t && !quieto ? Math.abs(Math.sin(t / 220 + c + f)) * 3.5 : 0) }); }
  }));
}
function reiniciar() {
  estado = nuevoEstado(M, DRONES[elegido(DRONES, guardado.dron)], ganadas()); crecer = false;
  Object.assign(ve, { x: xDe(0), y: yDe(0, estado.mapa.length), z: SUELO + 9, rz: 0, inc: 0, gotas: 0, semilla: 0, vuela: false, sigue: false, ancho: estado.dron.ancho, mx: CASA[0], my: CASA[1], mz: 0, mrz: -0.9 }); numeros();
}
function numeros() { const v = { ...estado, casilla: estado.c, fila: estado.f + 1, turno: `${Math.min(DIA, Math.floor(estado.turno))}/${DIA}` }; for (const k of M.monitores) $("#n-" + k).textContent = v[k]; }
function decir(t, clase = "") { const m = $("#msg"); m.textContent = t; m.className = clase; m.hidden = !t; }

/* ---------- Ejecución ---------- */
async function gastar() { numeros(); if (M.libre && estado.turno >= DIA) throw FIN_DIA; }
const haciaElRumbo = (r) => { const d = Math.atan2(Math.sin(r - ve.rz), Math.cos(r - ve.rz)), r0 = ve.rz; return (k) => { ve.rz = r0 + d * Math.min(1, k * 2); }; };
async function dron(que, dato) {
  if (que === "mascota") { estado.turno++; await truco(dato); return gastar(); }
  const falla = hacer(estado, que, dato);
  if (falla) { if (!M.libre) throw new Error(falla); decir(falla, "mal"); await animar(450, (k) => { ve.inc = Math.sin(k * Math.PI * 4) * 0.12; }); return gastar(); }
  decir("");
  if (["avanzar", "mover", "fila"].includes(que)) {
    const x0 = ve.x, y0 = ve.y, x = xDe(estado.c), y = yDe(estado.f, estado.mapa.length), d = Math.hypot(x - x0, y - y0), girar = haciaElRumbo(d ? Math.atan2(y - y0, x - x0) : 0);
    await animar((350 + d * 4.5) * (estado.dron.mover < 1 ? 0.55 : 1), (k) => { const s = suave(k); ve.x = x0 + (x - x0) * s; ve.y = y0 + (y - y0) * s; girar(k); ve.inc = Math.sin(k * Math.PI) * 0.2; });
    if (que === "fila") { const g = haciaElRumbo(0); await animar(180, (k) => g(k)); }
  } else {
    const bajo = que === "recargar" ? ALTO - SUELO - 9 : 24;
    await animar(240, (k) => { ve.z = ALTO - suave(k) * bajo; });
    if (que === "sembrar" || que === "alimentar") await animar(400, (k) => { ve.semilla = k < 1 ? Math.max(0.01, k * k) : 0; });
    else if (que === "regar") await animar(700, (k) => { ve.gotas = k < 1 ? Math.max(0.01, (k * 2) % 1) : 0; });
    else await animar(300, () => {});
    await animar(220, (k) => { ve.z = ALTO - (1 - suave(k)) * bajo; });
  }
  return gastar();
}
async function truco(op) {
  const r0 = ve.mrz;
  if (op === "saltar") await animar(700, (k) => { ve.mz = Math.abs(Math.sin(k * Math.PI * 2)) * 26; });
  if (op === "girar") await animar(700, (k) => { ve.mrz = r0 + suave(k) * Math.PI * 2; ve.mz = Math.sin(k * Math.PI) * 8; });
  if (op === "seguir") { ve.sigue = true; await animar(250, () => {}); }
  if (op === "volver") { ve.sigue = false; const x = ve.mx, y = ve.my; await animar(800, (k) => { ve.mx = x + (CASA[0] - x) * k; ve.my = y + (CASA[1] - y) * k; ve.mz = Math.abs(Math.sin(k * 14)) * 5; ve.mrz = Math.atan2(CASA[1] - y, CASA[0] - x || 1); }); }
}
const entorno = {
  bloque: (b) => resaltar(b.id), dron, paso: () => animar(20, () => {}),
  async esperar(ms) { for (let r = ms / 1000; r > 0; r--) { estado.turno += Math.min(1, r); await animar(350, () => {}); await gastar(); } },
};
async function iniciar() {
  $("#gano").hidden = true; const n = contar(prog.setup) + contar(prog.loop);
  if (!n) { decir("Tu programa está vacío. Agrega un bloque para empezar.", "mal"); return; }
  if (n > M.maximo) { decir(`Tu programa tiene ${n} bloques y en la memoria del dron solo caben ${M.maximo}. ¿Qué parte se repite?`, "mal"); return; }
  corriendo = true; reiniciar(); decir(""); boton(); ve.vuela = true;
  try {
    await animar(700, (k) => { ve.z = SUELO + 9 + suave(k) * (ALTO - SUELO - 9); });
    const I = Codigo.interprete(prog, entorno); let t = -1;
    await I.setup();
    /* «por siempre» acaba con el día. Si una vuelta no gasta turnos no terminaría nunca, así que se corta */
    if (M.libre) while (prog.loop.length && estado.turno !== t) { t = estado.turno; await I.loop(); }
    if (M.libre) throw FIN_DIA;
    if (gana(M, estado)) { resaltar(); crecer = true; await animar(1500, () => {}); cartel(); } else decir(loQueFalta(estado), "mal");
  } catch (e) {
    if (e === ALTO_PROGRAMA) { resaltar(); reiniciar(); } else if (e === FIN_DIA) { resaltar(); cartel(); } else decir(e.message, "mal");
  }
  corriendo = false; boton();
}
function cartel() {
  let titulo = "¡Misión cumplida!", texto = M.logro, premio = M.premio, sig = MISIONES[MISIONES.indexOf(M) + 1];
  if (M.libre) {
    const mejor = estado.monedas > guardado.record; if (mejor) guardado.record = estado.monedas; sig = null; decir("");
    titulo = `${estado.monedas} monedas`; texto = estado.turno >= DIA ? "Terminó el día en tu granja." : `Tu programa terminó y sobraron ${Math.floor(DIA - estado.turno)} turnos del día.`; premio = mejor ? "¡Es tu nuevo récord!" : `Tu récord es ${guardado.record}. Cambia tu programa e inténtalo otra vez.`;
  } else if (guardado.ganadas.includes(M.id)) premio = "Ya habías ganado el premio de esta misión."; else guardado.ganadas.push(M.id);
  guardar(); menu(); $("#gTit").textContent = titulo; $("#gTxt").textContent = texto; $("#premio").textContent = premio; $("#sig").hidden = !sig; if (sig) { $("#sig").textContent = sig.libre ? "Ir a mi granja" : "Siguiente misión"; $("#sig").onclick = () => abrir(sig.id); }
  $("#gano").hidden = false; (sig ? $("#sig") : $("#otra")).focus();
}
function boton() { const b = $("#run"); b.textContent = corriendo ? "■ Detener" : "▶ Iniciar"; b.classList.toggle("alto", corriendo); document.body.classList.toggle("corre", corriendo); $$("#misiones button,#bEquipo").forEach((n) => { n.disabled = corriendo || n.dataset.cerrada === "1"; }); }
$("#run").onclick = () => { if (!corriendo) iniciar(); else if (anim) { const a = anim; anim = null; a.no(ALTO_PROGRAMA); } };
$("#otra").onclick = () => { $("#gano").hidden = true; reiniciar(); resaltar(); pintar(); };
$("#borrar").onclick = () => { if (!corriendo && (prog.setup.length || prog.loop.length) && confirm("¿Borrar todos los bloques?")) { prog = { setup: [], loop: [] }; cambiar(); } };
$("#verCod").onclick = () => { const c = $("#cod"); c.hidden = !c.hidden; $("#verCod").setAttribute("aria-pressed", String(!c.hidden)); };
$("#veloz").onclick = () => { veloz = !veloz; $("#veloz").setAttribute("aria-pressed", String(veloz)); };

/* ---------- Misiones y equipo ---------- */
function menu() {
  $("#misiones").innerHTML = MISIONES.map((q, i) => { const cerrada = !q.libre && i > 0 && !guardado.ganadas.includes(MISIONES[i - 1].id), hecha = guardado.ganadas.includes(q.id); return `<button data-m="${q.id}" data-cerrada="${cerrada ? 1 : 0}"${cerrada ? " disabled" : ""} class="${hecha ? "hecha" : ""}"${q === M ? ' aria-current="page"' : ""} aria-label="${q.libre ? "Mi granja" : `Misión ${i + 1}: ${q.titulo}${cerrada ? ", cerrada" : hecha ? ", ganada" : ""}`}" title="${q.titulo}">${q.libre ? "Mi granja" : i + 1}</button>`; }).join("");
}
$("#misiones").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b && !corriendo) abrir(b.dataset.m); };
function abrir(id) {
  M = MISIONES.find((q) => q.id === id); const p = guardado.progs[id] || {}; prog = { setup: limpiar(p.setup, M), loop: M.libre ? limpiar(p.loop, M) : [] };
  $("#mTit").textContent = M.titulo; $("#mCon").textContent = M.libre ? M.concepto : `Misión ${MISIONES.indexOf(M) + 1} · ${M.concepto}`; $("#mMeta").textContent = M.meta; $("#mPre").textContent = M.pregunta; $("#mExp").innerHTML = M.explica; $("#mPis").textContent = M.pista; $$("details").forEach((d) => { d.open = false; });
  $("#nums").innerHTML = M.monitores.map((k) => `<div><dt>${ICONO[{ casilla: "avanzar", fila: "fila", semillas: "sembrar", agua: "regar", turno: "wait" }[k] || k]}${k}</dt><dd id="n-${k}"></dd></div>`).join("");
  $("#bpal").innerHTML = M.bloques.map((t) => `<button class="blk ${Codigo.bloques[t].clase}" data-new="${t}">${ICONO[t]}${Codigo.bloques[t].paleta}</button>`).join("");
  $("#gano").hidden = true; decir(""); menu(); pintar(); montar();
}
const cara = { semillero: "#E2792B", nube: "#8DB9D3", colibri: "#2F9A78" };
const DIBUJO = {
  dron: (k) => `<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M10 9 24 16 38 9M3 7h14M31 7h14M16 24l-3 5M32 24l3 5"/><rect x="14" y="11" width="20" height="13" rx="6" fill="${cara[k]}"/><path d="M20 17h.01M28 17h.01"/></svg>`,
  mascota: (k) => `<svg viewBox="0 0 48 32" aria-hidden="true">${{ perro: '<rect x="14" y="5" width="20" height="22" rx="9" fill="#C88A4E"/><path d="M14 8c-5 0-6 8-3 12M34 8c5 0 6 8 3 12" fill="#7A4A28"/>', gato: '<path d="M14 14V4l6 4h8l6-4v10c0 8-4 13-10 13s-10-5-10-13z" fill="#8A8F9B"/>', llama: '<path d="M18 9V2l4 4h4l4-4v7c3 6 1 20-6 20s-9-14-6-20z" fill="#F1E7D2"/>' }[k]}<path d="M20 14h.01M28 14h.01M22 20h4"/></svg>`,
};
function equipo() {
  const n = ganadas(), fila = (que, lista) => Object.entries(lista).map(([k, q]) => { const si = abierto(q, n); return `<button data-que="${que}" data-k="${k}"${si ? "" : " disabled"} aria-pressed="${k === elegido(lista, guardado[que])}">${DIBUJO[que](k)}<b>${q.nombre}</b><span>${si ? q.texto || "" : `Gana la misión ${q.desde}`}</span></button>`; }).join("");
  $("#eDron").innerHTML = fila("dron", DRONES); $("#eMascota").innerHTML = fila("mascota", MASCOTAS);
}
$("#bEquipo").onclick = () => { equipo(); $("#equipo").showModal(); };
$("#equipo").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) { guardado[b.dataset.que] = b.dataset.k; guardar(); equipo(); $("#gano").hidden = true; montar(); } };

/* ---------- Cámara: un dedo gira, dos dedos o la rueda acercan ---------- */
const lienzo = $("#lienzo"), dedos = new Map();
lienzo.addEventListener("pointerdown", (e) => { lienzo.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); });
lienzo.addEventListener("pointermove", (e) => {
  const a = dedos.get(e.pointerId); if (!a || !mundo) return; const abre = () => { const [p, q] = [...dedos.values()]; return Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; };
  if (dedos.size === 1) { mundo.girar(e.clientX - a[0], e.clientY - a[1]); dedos.set(e.pointerId, [e.clientX, e.clientY]); }
  else { const d = abre(); dedos.set(e.pointerId, [e.clientX, e.clientY]); mundo.acercar(d / abre()); }
});
for (const n of ["pointerup", "pointercancel"]) lienzo.addEventListener(n, (e) => dedos.delete(e.pointerId));
lienzo.addEventListener("wheel", (e) => { e.preventDefault(); if (mundo) mundo.acercar(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
for (const [id, f] of [["cIzq", () => mundo.girar(50, 0)], ["cDer", () => mundo.girar(-50, 0)], ["cMas", () => mundo.acercar(0.85)], ["cMen", () => mundo.acercar(1.18)], ["cIni", () => mundo.inicial()]]) $("#" + id).onclick = () => { if (mundo) f(); };

/* ---------- Arranque: la primera misión sin ganar ---------- */
if (innerWidth < 800 || innerHeight < 700) $("#verCod").click();
abrir((MISIONES.find((q) => !guardado.ganadas.includes(q.id)) || M).id); requestAnimationFrame(cuadro);
/* Para prueba.cjs: corre un programa sin animar y dice cómo terminó */
window.__granja = { ve, async probar(p) { rapido = true; prog = { setup: limpiar(p.setup, M), loop: limpiar(p.loop, M) }; pintar(); decir(""); await iniciar(); rapido = false; return { gana: !$("#gano").hidden, msg: $("#msg").textContent, monedas: estado.monedas, turno: estado.turno }; } };
