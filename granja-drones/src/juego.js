/* La pantalla: misiones, editor de bloques, código Arduino, equipo y ejecución. */
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], CLAVE = "granjaDrones.v2";

/* ---------- Lo guardado en esta computadora ---------- */
const leido = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } })();
const lista = (l) => (Array.isArray(l) ? l : []);
const guardado = { progs: leido.progs || {}, ganadas: lista(leido.ganadas), compras: lista(leido.compras), adornos: lista(leido.adornos), dron: leido.dron, mascota: leido.mascota, granero: leido.granero, record: +leido.record || 0 };
guardado.monedas = Number.isFinite(leido.monedas) ? leido.monedas : MISIONES.reduce((n, q) => n + (guardado.ganadas.includes(q.id) ? q.monedas : 0), 0); /* partidas de antes de la tienda */
function ganadas() { return MISIONES.filter((q) => guardado.ganadas.includes(q.id)).length; }
function tiene(cosas, k) { return Object.hasOwn(cosas, k) && (!cosas[k].precio || guardado.compras.includes(k)); }
const elegido = (cosas, k) => (tiene(cosas, k) ? k : Object.keys(cosas)[0]), mios = (cosas) => Object.keys(cosas).filter((k) => tiene(cosas, k));
const mapaDe = (m) => (m.mapa || campo(ganadas())).map((f) => [...f].map((t) => (ANIMALES[t] && !tiene(ANIMALES, t) ? "." : t)));
/* Los bloques de «Mi granja» llegan con lo que ya se aprendió y con lo que se compró */
const bloquesDe = (m) => m.bloques.filter((t) => !m.libre || (t === "rep" || t === "fila" ? ganadas() > 1 : t !== "alimentar" || mios(ANIMALES).length));
function guardar() { guardado.progs[M.id] = prog; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) { /* almacenamiento bloqueado: se juega igual, sin guardar */ } }
/* Rehace los bloques guardados y descarta lo que no exista o no toque en esta misión */
function limpiar(lista, m) {
  return (Array.isArray(lista) ? lista : []).filter((b) => b && bloquesDe(m).includes(b.type)).map((b) => {
    const d = Codigo.bloques[b.type], n = conId(d.nuevo());
    if (d.opciones && d.opciones().some(([v, , cerrado]) => v === b.op && !cerrado)) n.op = b.op;
    for (const k of ["n", "s"]) if (k in n && Number.isFinite(b[k])) n[k] = Math.max(0, Math.min(99, b[k]));
    if (n.body) n.body = limpiar(b.body, m);
    return n;
  });
}

let M = MISIONES[0], prog = { setup: [], loop: [] }, sigId = 1, corriendo = false, rapido = false, veloz = false, estado = null, mundo = null;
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
  mundo = Mundo3D.crear(c, escena(mapaDe(M), { nivel: ganadas() + 1, dron: elegido(DRONES, guardado.dron), mascota: elegido(MASCOTAS, guardado.mascota), granero: elegido(GRANEROS, guardado.granero), adornos: guardado.adornos, cultivos: mios(CULTIVOS), sonda: M.medir })); dibujos = 0;
  if (mundo) reiniciar(); else { $("#run").disabled = true; decir("Este navegador no puede mostrar gráficos 3D. Prueba con Chrome o Edge actualizado.", "mal"); }
}
let antes = 0, tFps = 0, dibujos = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); if (!mundo) return; const dt = Math.min(60, t - antes); antes = t;
  if (anim) { const a = anim, k = Math.max(0, Math.min(1, (t - a.t0) / a.ms)); a.paso(k); if (k === 1) { anim = null; a.ok(); } }
  if (ve.vuela) ve.giro += dt * 0.045;
  if (!quieto) { if (mundo.grupos.aspas) mundo.grupos.aspas.ry += dt * 0.0006; mundo.grupo("pato", { x: 256 + Math.cos(t / 4000) * 17, y: 160 + Math.sin(t / 4000) * 17, rz: t / 4000 - Math.PI / 2 }); }
  if (ve.sigue) { const dx = ve.x - 30 - ve.mx, dy = ve.y - 42 - ve.my, d = Math.hypot(dx, dy); if (d > 3) { const p = Math.min(d, dt * 0.16 * (veloz ? 3 : 1)); ve.mx += dx / d * p; ve.my += dy / d * p; ve.mrz = Math.atan2(dy, dx); ve.mz = Math.abs(Math.sin(t / 90)) * 5; } else ve.mz = 0; }
  celdas(t, 1 - Math.exp(-dt / 160)); posar(mundo, ve, t); mundo.cuadro();
  if (t - tFps > 1000) { $("#fps").textContent = `${Math.round((mundo._dibujos - dibujos) * 1000 / (t - tFps))} cuadros/s`; tFps = t; dibujos = mundo._dibujos; }
}
/* Las plantas y los animales se acercan poco a poco a lo que dice el estado */
function celdas(t, k) {
  const ir = (g, meta) => { const G = mundo.grupos[g], v = G.esc + ((meta || 0.001) - G.esc) * k; mundo.grupo(g, { esc: v, ver: v > 0.03 ? 1 : 0 }); };
  estado.mapa.forEach((fila, f) => fila.forEach((tipo, c) => {
    const i = f + "_" + c, q = estado.celdas[f][c], m = M.libre ? madurez(estado, f, c) : q.t === 2 && crecer ? 1 : 0;
    if (tipo === "T") { ir("brote" + i, q.t === 1 ? 0.55 : q.t === 2 && m < 1 ? 1 - m * 0.4 : 0); for (const p of mios(CULTIVOS)) ir(p + i, p === q.q && m > 0.25 ? 0.25 + m * 0.75 : 0); mundo.encender("tierra" + i, mundo.encendido["tierra" + i] + ((q.t === 2 ? 1 : 0) - mundo.encendido["tierra" + i]) * k); }
    if (ANIMALES[tipo]) { ir("comida" + i, q.t === 2 && m < 1 ? 1 : 0); ir("producto" + i, m === 1 ? 1 : 0); mundo.grupo("animal" + i, { z: 2 + (q.t && !quieto ? Math.abs(Math.sin(t / 220 + c + f)) * 3.5 : 0) }); }
  }));
}
function reiniciar() {
  estado = nuevoEstado(M, mapaDe(M), DRONES[elegido(DRONES, guardado.dron)]); $("#preg").hidden = true; $("#lineas").innerHTML = ""; crecer = false;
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
    const bajo = que === "recargar" ? ALTO - SUELO - 9 : que === "medir" ? 36 : 24;
    await animar(240, (k) => { ve.z = ALTO - suave(k) * bajo; });
    if (que === "sembrar" || que === "alimentar") await animar(400, (k) => { ve.semilla = k < 1 ? Math.max(0.01, k * k) : 0; });
    else if (que === "regar") await animar(700, (k) => { ve.gotas = k < 1 ? Math.max(0.01, (k * 2) % 1) : 0; });
    else await animar(que === "medir" ? 500 : 300, () => {});
    if (que === "medir") { const l = document.createElement("li"); l.textContent = estado.humedad; $("#lineas").append(l); l.scrollIntoView({ block: "nearest" }); numeros(); }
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
    if (gana(M, estado) && M.medir) { resaltar(); $("#resp").value = ""; $("#preg").hidden = false; $("#resp").focus(); } else if (gana(M, estado)) { resaltar(); crecer = true; await animar(1500, () => {}); cartel(); } else decir(loQueFalta(M, estado), "mal");
  } catch (e) {
    if (e === ALTO_PROGRAMA) { resaltar(); reiniciar(); } else if (e === FIN_DIA) { resaltar(); cartel(); } else decir(e.message, "mal");
  }
  corriendo = false; boton();
}
$("#preg").onsubmit = async (e) => {
  e.preventDefault(); $("#preg").hidden = true; const seca = masSeca(estado), n = +$("#resp").value;
  if (n !== seca.h) { decir(estado.celdas.flat().some((q) => q.h === n) ? "Esa planta tiene más agua que otra. Recuerda: mientras más alto el número, más seca está. Inicia otra vez." : "Ese número no salió en el monitor serie. Inicia otra vez y mira bien.", "mal"); return; }
  Object.assign(seca, { t: 2, desde: 0 }); crecer = true; await animar(1200, () => {}); cartel();
};
const nombresAbiertos = (n) => Object.entries(TIENDA).flatMap(([q, cosas]) => Object.values(cosas).filter((c) => c.desde === n).map((c) => (q === "granero" ? `granero ${c.nombre.toLowerCase()}` : c.nombre))).join(", ");
function cartel() {
  let titulo = "¡Misión cumplida!", texto = M.logro, premio, sig = MISIONES[MISIONES.indexOf(M) + 1];
  if (M.libre) {
    const mas = Math.max(0, estado.cosecha - guardado.record); sig = null; decir("");
    titulo = `Cosecha: ${estado.cosecha}`; texto = estado.turno >= DIA ? "Terminó el día en tu granja." : `Tu programa terminó y sobraron ${Math.floor(DIA - estado.turno)} turnos del día.`;
    premio = mas ? `¡Nuevo récord! Antes era ${guardado.record}: ganas ${mas} monedas.` : `Tu récord es ${guardado.record}. Mejora tu programa para superarlo y ganar monedas.`;
    guardado.record += mas; guardado.monedas += mas;
  } else if (guardado.ganadas.includes(M.id)) premio = "Ya habías cobrado el premio de esta misión.";
  else { guardado.ganadas.push(M.id); guardado.monedas += M.monedas; premio = `+${M.monedas} monedas. Tu granja sube al nivel ${ganadas() + 1} y en la tienda se abren: ${nombresAbiertos(ganadas())}.`; }
  guardar(); menu(); $("#gTit").textContent = titulo; $("#gTxt").textContent = texto; $("#premio").textContent = premio; $("#sig").hidden = !sig; if (sig) { $("#sig").textContent = sig.libre ? "Ir a mi granja" : "Siguiente misión"; $("#sig").onclick = () => abrir(sig.id); }
  $("#gano").hidden = false; (sig ? $("#sig") : $("#otra")).focus();
}
function boton() { const b = $("#run"); b.textContent = corriendo ? "■ Detener" : "▶ Iniciar"; b.classList.toggle("alto", corriendo); document.body.classList.toggle("corre", corriendo); $$("#misiones button,#bEquipo").forEach((n) => { n.disabled = corriendo || n.dataset.cerrada === "1"; }); }
$("#run").onclick = () => { if (!corriendo) iniciar(); else if (anim) { const a = anim; anim = null; a.no(ALTO_PROGRAMA); } };
$("#otra").onclick = () => { $("#gano").hidden = true; montar(); resaltar(); pintar(); };
$("#borrar").onclick = () => { if (!corriendo && (prog.setup.length || prog.loop.length) && confirm("¿Borrar todos los bloques?")) { prog = { setup: [], loop: [] }; cambiar(); } };
$("#verCod").onclick = () => { const c = $("#cod"); c.hidden = !c.hidden; $("#verCod").setAttribute("aria-pressed", String(!c.hidden)); };
$("#veloz").onclick = () => { veloz = !veloz; $("#veloz").setAttribute("aria-pressed", String(veloz)); };

/* ---------- Misiones y equipo ---------- */
function menu() {
  $("#bolsa").textContent = guardado.monedas;
  $("#misiones").innerHTML = MISIONES.map((q, i) => { const cerrada = !q.libre && i > 0 && !guardado.ganadas.includes(MISIONES[i - 1].id), hecha = guardado.ganadas.includes(q.id); return `<button data-m="${q.id}" data-cerrada="${cerrada ? 1 : 0}"${cerrada ? " disabled" : ""} class="${hecha ? "hecha" : ""}"${q === M ? ' aria-current="page"' : ""} aria-label="${q.libre ? "Mi granja" : `Misión ${i + 1}: ${q.titulo}${cerrada ? ", cerrada" : hecha ? ", ganada" : ""}`}" title="${q.titulo}">${q.libre ? "<span>Mi </span>granja" : i + 1}</button>`; }).join("");
}
$("#misiones").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b && !corriendo) abrir(b.dataset.m); };
function abrir(id) {
  M = MISIONES.find((q) => q.id === id); const p = guardado.progs[id] || {}; prog = { setup: limpiar(p.setup, M), loop: M.libre ? limpiar(p.loop, M) : [] };
  $("#mTit").textContent = M.titulo; $("#mCon").textContent = M.libre ? `Nivel ${ganadas() + 1} · ${M.concepto}` : `Misión ${MISIONES.indexOf(M) + 1} · ${M.concepto}`; $("#mMeta").textContent = M.meta; $("#mPre").textContent = M.pregunta; $("#mExp").innerHTML = M.explica + (M.libre ? tabla() : ""); $("#verCircuito").hidden = $("#serie").hidden = !M.medir; $("#mPis").textContent = M.pista; $$("details").forEach((d) => { d.open = false; });
  $("#nums").innerHTML = M.monitores.map((k) => `<div><dt>${ICONO[{ casilla: "avanzar", fila: "fila", semillas: "sembrar", agua: "regar", turno: "wait" }[k] || k]}${k}</dt><dd id="n-${k}"></dd></div>`).join("");
  $("#bpal").innerHTML = bloquesDe(M).map((t) => `<button class="blk ${Codigo.bloques[t].clase}" data-new="${t}">${ICONO[t]}${Codigo.bloques[t].paleta}</button>`).join("");
  $("#gano").hidden = true; decir(""); menu(); pintar(); montar();
}
const tabla = () => "<table><tr><th>Tienes<th>turnos<th>monedas" + [...mios(CULTIVOS).map((k) => CULTIVOS[k]), ...mios(ANIMALES).map((k) => ANIMALES[k])].map((c) => `<tr><td>${c.da || c.nombre}<td>${c.turnos}<td>${c.valor}`).join("") + "</table>";

/* ---------- Tienda ---------- */
const svg = (d) => `<svg viewBox="0 0 48 32" aria-hidden="true">${d}</svg>`, hoja = (d, c = "#5FA043") => `<path d="${d}" fill="${c}"/>`;
const cara = (c, o = "#FFFAEE") => svg(`<path d="M10 9 24 16 38 9M3 7h14M31 7h14M16 24l-3 5M32 24l3 5"/><rect x="14" y="11" width="20" height="13" rx="6" fill="${c}"/><path d="M20 17h.01M28 17h.01" stroke="${o}"/>`), ojos = '<path d="M20 14h.01M28 14h.01M22 20h4"/>';
const DIBUJO = {
  semillero: cara("#E2792B"), abejorro: cara("#F0B52B", "#3B2618"), nube: cara("#8DB9D3", "#3B2618"), colibri: cara("#2F9A78"), halcon: cara("#39424E"),
  perro: svg('<rect x="14" y="5" width="20" height="22" rx="9" fill="#C88A4E"/><path d="M14 8c-5 0-6 8-3 12M34 8c5 0 6 8 3 12" fill="#7A4A28"/>' + ojos), gato: svg('<path d="M14 14V4l6 4h8l6-4v10c0 8-4 13-10 13s-10-5-10-13z" fill="#A9ADB8"/>' + ojos), llama: svg('<path d="M18 9V2l4 4h4l4-4v7c3 6 1 20-6 20s-9-14-6-20z" fill="#F1E7D2"/>' + ojos),
  tomate: svg('<circle cx="24" cy="18" r="11" fill="#DB3B26"/>' + hoja("M24 9l-7-3 4 6 3-1 3 1 4-6z")), zanahoria: svg('<path d="M17 12h14l-7 18z" fill="#E8772A"/><path d="M24 12V3M24 12l-6-7M24 12l6-7" stroke="#4A8A35"/>'), maiz: svg('<path d="M24 3c6 4 6 18 0 25-6-7-6-21 0-25z" fill="#F2BE2E"/>' + hoja("M24 29c-9 0-11-8-11-14 6 2 10 7 11 14zM24 29c9 0 11-8 11-14-6 2-10 7-11 14z")),
  girasol: svg('<circle cx="24" cy="14" r="11" fill="#F4B81F"/><circle cx="24" cy="14" r="5" fill="#6B4024"/><path d="M24 25v6"/>'), frutilla: svg('<path d="M13 11c0-6 22-6 22 0 0 8-6 15-11 18-5-3-11-10-11-18z" fill="#D9291C"/>' + hoja("M15 8l9 4 9-4-6-5h-6z") + '<path d="M20 17h.01M28 17h.01M24 22h.01" stroke="#FFFAEE"/>'), calabaza: svg('<ellipse cx="24" cy="19" rx="15" ry="10" fill="#E88428"/><path d="M24 9v20M18 10c-4 5-4 13 0 18M30 10c4 5 4 13 0 18M24 9l2-6"/>'),
  G: svg('<path d="M13 20c0-8 9-6 12-9 0-6 9-6 9 0v6c0 12-21 14-21 3z" fill="#F6EEDB"/><path d="M34 11l5 2-5 2" fill="#E8912B"/><path d="M29 11h.01"/><path d="M27 6c1-4 5-3 5 0" fill="#CF3B2B"/>'), O: svg('<path d="M10 17c-3-6 4-10 8-7 3-5 11-4 12 0 6-1 8 6 4 9 0 6-7 7-9 5-4 3-9 2-10-1-4 0-6-3-5-6z" fill="#F6F0E4"/><circle cx="34" cy="14" r="5" fill="#3A322E"/><path d="M17 25v5M27 25v5"/>'), V: svg('<path d="M14 9l-5-3 1 6M34 9l5-3-1 6"/><path d="M14 8h20v12c0 5-4 9-10 9s-10-4-10-9z" fill="#F6F0E4"/><path d="M15 9h7v7h-7z" fill="#4B342A"/><ellipse cx="24" cy="24" rx="8" ry="5" fill="#E8A79A"/><path d="M29 14h.01M21 24h.01M27 24h.01"/>'),
  espanta: svg('<path d="M24 31V16M11 19h26"/><circle cx="24" cy="12" r="6" fill="#EBCB9A"/><path d="M14 8h20M18 8l2-6h8l2 6z" fill="#D9AC48"/><path d="M18 18h12v9H18z" fill="#3E7CB0"/>'), banderines: svg('<path d="M3 7c12 8 30 8 42 0"/><path d="M8 10l3 10 4-7zM20 13l4 11 4-11zM33 13l5 7 3-10z" fill="#D8466B"/>'), fuente: svg('<path d="M24 18V6M24 8c-6-4-9 1-9 6M24 8c6-4 9 1 9 6" stroke="#2F86A8"/><path d="M10 19h28l-4 10H14z" fill="#B8B09F"/>'), globo: svg('<path d="M24 2c9 0 13 6 11 11-2 5-6 7-7 10h-8c-1-3-5-5-7-10C11 8 15 2 24 2z" fill="#CF5638"/><path d="M21 23l1 3M27 23l-1 3M20 26h8v5h-8z" fill="#A8713C"/><path d="M24 2v21"/>'),
};
const casita = (c) => svg(`<path d="M10 14v15h28V14z" fill="${c}"/><path d="M6 15L24 3l18 12z" fill="#5A3526"/><path d="M19 29V19h10v10z" fill="#FFFAEE"/>`);
const ESTANTES = { dron: "Drones", cultivo: "Cultivos", animal: "Animales", mascota: "Mascotas", adorno: "Adornos", granero: "Color del granero" };
const barra = (t, v) => `<dt>${t}</dt><dd><i style="width:${Math.round(v * 100)}%"></i></dd>`;
let duda = "";
function tienda() {
  $("#saldo").textContent = `· ${guardado.monedas} monedas`;
  $("#estantes").innerHTML = Object.entries(TIENDA).map(([que, cosas]) => `<h3>${ESTANTES[que]}</h3><div class="cartas">${Object.entries(cosas).map(([k, c]) => {
    const mia = tiene(cosas, k), falta = c.precio - guardado.monedas, usa = que === "adorno" ? mia && guardado.adornos.includes(k) : ["dron", "mascota", "granero"].includes(que) && k === elegido(cosas, guardado[que]), fijo = mia && (que === "cultivo" || que === "animal");
    const est = !mia ? (!abierto(c, ganadas()) ? `Gana la misión ${c.desde}` : falta > 0 ? `${c.precio} · te faltan ${falta}` : duda === k ? `¿Comprar por ${c.precio}?` : `${c.precio} monedas`) : fijo ? "Ya es tuyo" : que === "adorno" ? (usa ? "Quitar" : "Poner") : usa ? "En uso" : "Usar";
    const datos = que === "dron" ? `<dl>${barra("veloz", 0.25 / c.mover)}${barra("semillas", c.semillas / 40)}${barra("agua", c.agua / 40)}</dl><span>${c.texto}</span>` : c.turnos ? `<span>${c.da ? `da ${c.da}: ` : ""}${c.valor} monedas en ${c.turnos} turnos</span>` : "";
    return `<button data-que="${que}" data-k="${k}"${fijo || (!mia && (falta > 0 || !abierto(c, ganadas()))) ? " disabled" : ""} class="${fijo ? "mia" : duda === k ? "duda" : ""}" aria-pressed="${usa}">${DIBUJO[k] || casita(c.color[0])}<b>${c.nombre.replace(/^las? /, "")}</b>${datos}<span class="est">${est}</span></button>`;
  }).join("")}</div>`).join("");
}
$("#bEquipo").onclick = () => { duda = ""; tienda(); $("#equipo").showModal(); };
/* El primer toque pregunta y el segundo compra: las monedas no se devuelven */
$("#estantes").onclick = (e) => {
  const b = e.target.closest("[data-k]"); if (!b) return; const { que, k } = b.dataset, c = TIENDA[que][k];
  if (!tiene(TIENDA[que], k)) { if (duda !== k) { duda = k; tienda(); return; } guardado.monedas -= c.precio; guardado.compras.push(k); if (que === "adorno") guardado.adornos.push(k); }
  else if (que === "adorno") guardado.adornos = guardado.adornos.includes(k) ? guardado.adornos.filter((q) => q !== k) : [...guardado.adornos, k];
  duda = ""; if (que !== "adorno") guardado[que] = k; guardar(); tienda();
};
$("#equipo").onclose = () => abrir(M.id);
$("#verCircuito").onclick = () => $("#circuito").showModal();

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
window.__granja = { ve, async probar(p) { rapido = true; prog = { setup: limpiar(p.setup, M), loop: limpiar(p.loop, M) }; pintar(); decir(""); await iniciar(); rapido = false; return { gana: !$("#gano").hidden, msg: $("#msg").textContent, cosecha: estado.cosecha, turno: estado.turno }; } };
