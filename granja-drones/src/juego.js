/* La pantalla: misiones, editor de bloques, código Arduino, equipo y ejecución. */
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], CLAVE = "granjaDrones.v2";

/* ---------- Lo guardado en esta computadora ---------- */
const leido = (() => { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } })();
const lista = (l) => (Array.isArray(l) ? l : []);
const guardado = { progs: leido.progs || {}, ganadas: lista(leido.ganadas), aprendidas: lista(leido.aprendidas), compras: lista(leido.compras), adornos: lista(leido.adornos), dron: leido.dron, mascota: leido.mascota, granero: leido.granero, record: +leido.record || 0, records: leido.records || {}, robots: leido.robots || {}, album: lista(leido.album), lugar: leido.lugar, repasos: lista(leido.repasos), mesa: leido.mesa && Array.isArray(leido.mesa.piezas) ? leido.mesa : undefined, sonido: leido.sonido };
/* Partidas de antes de las unidades: la misión ganada cuenta como unidad pasada, y conserva sus monedas */
if (!leido.aprendidas) UNIDADES.forEach((u, i) => { if (guardado.ganadas.includes("m" + (i + 1))) { guardado.aprendidas.push(i); for (const q of u.ejercicios) if (q.nivel === "facil") guardado.ganadas.push(q.id); } });
guardado.monedas = Number.isFinite(leido.monedas) ? leido.monedas : EJERCICIOS.reduce((n, q) => n + (guardado.ganadas.includes(q.id) ? NIVELES[q.nivel].monedas : 0), 0);
const hecho = (q) => guardado.ganadas.includes(q.id), deNivel = (i, n) => TODAS[i].ejercicios.filter((q) => q.nivel === n);
const pasada = (i) => ["facil", "media"].every((n) => deNivel(i, n).every(hecho));
function ganadas() { return UNIDADES.filter((u, i) => pasada(i)).length; }
/* Qué falta para abrir un ejercicio o una página de «Aprende» ("" si ya está abierto) */
function cierre(q) {
  if (q.mesa) return guardado.aprendidas.includes(N_TALLER + 17) ? "" : "Termina «Aprende» del Taller 18"; if (q.libre) return !q.bioma || guardado.aprendidas.includes(deBioma(q.bioma)) ? "" : "Termina «Aprende»";
  const i = q.unidad, previa = i === UNIDADES.length ? 9 : RUTA[RUTA.indexOf(i) - 1]; if (hecho(q)) return ""; if (i && !pasada(previa) && !(previa >= N_TALLER && guardado.aprendidas.includes(i))) return previa < UNIDADES.length ? `Pasa la unidad ${previa + 1}` : `Pasa «${TODAS[previa].lugar}»`; /* la selva se abre con la unidad 10; quien ya había empezado una unidad antes de que existieran los talleres, sigue */ if (q.pagina !== undefined) return "";
  if (!guardado.aprendidas.includes(i)) return "Termina «Aprende»"; if (q.nivel === "facil") return ""; if (!deNivel(i, "facil").every(hecho)) return "Gana los fáciles"; if (q.nivel === "media") return "";
  if (!deNivel(i, "media").every(hecho)) return "Gana el medio"; return q.nivel === "extrema" && !deNivel(i, "dificil").every(hecho) ? "Gana el difícil" : "";
}
const deBioma = (b) => TODAS.findIndex((u) => u.bioma === b), nombreDe = (i) => TODAS[i].lugar || `Unidad ${i + 1}`;
function tiene(cosas, k) { return Object.hasOwn(cosas, k) && (!cosas[k].precio || guardado.compras.includes(k)); }
const elegido = (cosas, k) => (tiene(cosas, k) ? k : Object.keys(cosas)[0]), mios = (cosas) => Object.keys(cosas).filter((k) => tiene(cosas, k));
const robotDe = (b) => [guardado.robots[b], ...Object.keys(ROBOTS)].find((k) => ROBOTS[k] && ROBOTS[k].bioma === b && tiene(ROBOTS, k));
const mapaDe = (m) => m.bioma ? [["B"]] : (m.mapa || campo(ganadas())).map((f) => [...f].map((t) => (m.libre && ANIMALES[t] && !tiene(ANIMALES, t) ? "." : t)));
/* Los bloques de «Mi granja» llegan con lo que ya se aprendió y con lo que se compró */
const bloquesDe = (m) => m.bloques.filter((t) => !m.libre || m.bioma || m.kit || m.mesa || (t === "alimentar" ? mios(ANIMALES).length : ganadas() >= ({ rep: 2, fila: 3, si: 5, sino: 6, encender: 6, apagar: 6, siy: 7, hasta: 8, poner: 9, sumar: 9, mostrar: 9, entregar: 9, trabajar: 10, repn: 10, enviar: 11, recibir: 11 }[t] || 0)));
function guardar() { guardado.progs[M.id] = prog; escribir(); }
function escribir() { try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) { /* almacenamiento bloqueado: se juega igual, sin guardar */ } }
/* Rehace los bloques guardados y descarta lo que no exista o no toque en esta misión */
function limpiar(lista, m) {
  return (Array.isArray(lista) ? lista : []).filter((b) => b && bloquesDe(m).includes(b.type)).map((b) => {
    const d = Codigo.bloques[b.type], n = conId(d.nuevo());
    if (d.opciones && d.opciones().some(([v, , cerrado]) => v === b.op && !cerrado)) n.op = b.op;
    for (const k of ["n", "s"]) if (k in n && Number.isFinite(b[k])) n[k] = Math.max(0, Math.min(99, b[k]));
    for (const [k, l] of Object.entries(d.campos ? d.campos() : {})) if (l.some(([v]) => v === b[k])) n[k] = b[k];
    for (const k of d.numeros || []) if (Number.isFinite(b[k])) n[k] = Math.max(0, Math.min(1023, b[k]));
    for (const k of ["body", "mid", "other"]) if (n[k]) n[k] = limpiar(b[k], m);
    return n;
  });
}

let M = LIBRE, prog = { setup: [], loop: [], fun: [], dos: [] }, sigId = 1, corriendo = false, rapido = false, veloz = false, estado = null, mundo = null;
const conId = (b) => ({ ...b, id: "b" + sigId++ });

/* ---------- Bloques: adaptado del editor del Banco (app.js) ---------- */
const ui = { x: (b) => `<button class="bx" data-x="${b.id}" aria-label="Quitar bloque">×</button>`, pila: (b, k) => `<div class="stk" data-stack="${b.id}.${k}">${b[k].map(htmlBloque).join("")}</div>` };
function htmlBloque(b) { return Codigo.bloques[b.type].html(b, ui); }
function buscar(id, listas = [prog.setup, prog.loop, prog.fun, prog.dos]) { for (const l of listas) for (let i = 0; i < l.length; i++) { if (l[i].id === id) return { l, i, b: l[i] }; const r = buscar(id, ramas(l[i])); if (r) return r; } return null; }
const ramas = (b) => [b.body, b.mid, b.other].filter(Boolean);
const pila = (ref) => { const [id, k] = ref.split("."); return prog[ref] || buscar(id).b[k]; };
const contar = (l) => l.reduce((n, b) => n + 1 + ramas(b).reduce((s, q) => s + contar(q), 0), 0);
const total = () => contar(prog.setup) + contar(prog.loop) + contar(prog.fun) + contar(prog.dos);
/* El programa en Arduino. La receta se genera aparte como si fuera un programa y se copia como función antes de setup() */
function codigoDe() {
  const l = conReceta(Codigo.generar(prog.fun.length ? { ...prog, setup: [{ type: "usaReceta" }, ...prog.setup] } : prog).lineas); if (!prog.dos.length) return l;
  const d = Codigo.generar({ setup: [], loop: prog.dos }).lineas; d.splice(d.findIndex((q) => q.t === "void loop() {") + 1, 0, { t: "  if (!Serial.available()) return;" }, { t: "  char mensaje = Serial.read();" });
  return [{ t: `// ===== Arduino 1: ${M.taller ? "avisa" : "primer dron"} =====` }, ...l, { t: "" }, { t: `// ===== Arduino 2: ${M.taller ? "recibe" : "dron ayudante"} =====` }, ...(JSON.stringify(prog.dos).includes('"trabajar"') ? conReceta(d) : d)];
}
const explora = () => bloquesDe(M).includes("explorar");
function conReceta(l) {
  if (!prog.fun.length) return l;
  const f = Codigo.generar({ setup: prog.fun, loop: [] }).lineas, i = f.findIndex((q) => q.id), fin = f.findIndex((q) => q.t === "void loop() {"), en = l.findIndex((q) => q.t === "void setup() {");
  l.splice(en, 0, { t: explora() ? "void explorar(int x, int y) {" : `void ${miNombre()}(${conNumero() ? "int numero" : ""}) {` }, ...f.slice(i, fin - 1), { t: "" }); return l;
}
/* Pila que recibe los bloques al tocarlos en la paleta: se cambia tocando su letrero */
let destino = "setup";
function pintar() {
  const w = $("#wsp"), alto = w.scrollTop, receta = explora() || bloquesDe(M).includes("trabajar"), equipo = bloquesDe(M).includes("recibir"), varias = M.libre || M.taller || receta || equipo, raiz = (k, t, c) => `<div class="hat${varias && k === destino ? " aqui" : ""}" data-raiz="${k}">${t}${c ? ` <code>${c}()</code>` : ""}</div><div class="stk raiz" data-stack="${k}">${prog[k].map(htmlBloque).join("")}</div>`;
  w.innerHTML = raiz("setup", M.equipo ? "Arduino 1: una vez" : equipo && !M.libre ? "primer dron: una vez al iniciar" : "una vez al iniciar", "setup") + (M.libre || M.taller ? raiz("loop", M.equipo ? "Arduino 1: por siempre ↻" : "por siempre ↻", "loop") : "") + (receta ? raiz("fun", `mi bloque: <b>${explora() ? "explorar</b> (x, y)" : `${miNombre()}</b>${conNumero() ? " (número)" : ""}`}`) : "") + (equipo ? raiz("dos", M.equipo ? "Arduino 2: al recibir" : "dron ayudante") : ""); w.scrollTop = alto;
  if (!total()) $(".stk").innerHTML = `<p class="vacio">Arrastra o toca los bloques de arriba para armar tu programa.</p>`;
  const n = total(), c = $("#cuenta"); c.hidden = !M.maximo; c.textContent = `${n} de ${M.maximo}`; c.classList.toggle("pasado", n > M.maximo);
  $("#borrar").textContent = M.inicial || M.pagina !== undefined ? "Reiniciar" : "Borrar"; $("#codigo").innerHTML = codigoDe().map((l) => { const t = l.t.replace("Banco de Arduino", "Granja de drones").replace(/&/g, "&amp;").replace(/</g, "&lt;"); return `<span class="ln"${l.id ? ` data-l="${l.id}"` : ""}>${t.replace(/^(\s*)(\/\/.*)$|(#include|\bvoid\b|\bfor\b|\bint\b|\bconst\b|\bchar\b|\bbyte\b|\bwhile\b|\bif\b|\belse\b)|(\b\w+)(?=\()/g, (_, e, c, k, f) => c ? `${e}<i>${c}</i>` : k ? `<b>${k}</b>` : `<em>${f}</em>`) || " "}</span>`; }).join("");
  /* Primero se ve lo que armó el alumno; lo de más arriba (librerías, pines) sigue ahí */
  const pre = $("#codigo"), de = [...pre.children].find((n) => n.textContent.startsWith("void setup") || (prog.fun.length && n.textContent.startsWith(`void ${explora() ? "explorar" : miNombre()}(`))); pre.scrollTop = total() && de ? de.offsetTop - pre.offsetTop : 0;
}
function cambiar() { guardar(); pintar(); recordar(); }
/* Al tocar: «al recibir» va siempre al ayudante, y con su letrero elegido los demás entran en su último «al recibir» */
const donde = (b) => (b.type === "recibir" ? prog.dos : destino === "dos" && prog.dos.length && prog.dos[prog.dos.length - 1].body ? prog.dos[prog.dos.length - 1].body : prog[destino]);
function poner(b, lista = donde(b), i = lista.length) { lista.splice(i, 0, b); cambiar(); sonar("bloque"); $(`#wsp [data-b="${b.id}"]`).scrollIntoView({ block: "nearest" }); }
function quitar(id) { const q = buscar(id); q.l.splice(q.i, 1); }
/* En el celular, en los talleres se desliza la página entera: ir al bloque escondería la mesa */
function resaltar(id) { const quieta = innerWidth < 800 && !acostado() && document.body.classList.contains("en-taller"); $$(".act").forEach((n) => n.classList.remove("act")); if (id) $$(`[data-b="${id}"],[data-l="${id}"]`).forEach((n) => { n.classList.add("act"); if (!quieta) n.scrollIntoView({ block: "nearest" }); }); }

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
addEventListener("pointerup", (e) => { if (!A || e.pointerId !== A.pid) return; const a = A; A = null; hueco.remove(); if (a.g) { a.g.remove(); if (a.en) poner(a.b, pila(a.en), a.i); else cambiar(); } else if (!a.viejo) poner(a.b); else { resaltar(a.b.id); decir(frase(a.b)); } });
addEventListener("pointercancel", () => { if (!A) return; const a = A; A = null; hueco.remove(); if (a.g) a.g.remove(); if (a.viejo && a.g) poner(a.b); });
$("#bpal").addEventListener("click", (e) => { const g = e.target.closest("[data-grupo]"); if (g) { $("#bpal").dataset.ve = g.dataset.grupo; $$("[data-grupo]").forEach((b) => b.setAttribute("aria-pressed", String(b === g))); } });
const crear = (t) => conId(Codigo.bloques[t].nuevo());
$("#bpal").addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-new]"); if (b) agarrar(e, crear(b.dataset.new)); });
$("#bpal").addEventListener("click", (e) => { const b = e.target.closest("[data-new]"); if (b && !e.detail && !corriendo) poner(crear(b.dataset.new)); }); /* detail 0: teclado */
$("#wsp").addEventListener("pointerdown", (e) => { const h = e.target.closest("[data-b]"); const r = e.target.closest("[data-raiz]"); if (r && !corriendo) { destino = r.dataset.raiz; pintar(); return; } if (h && !e.target.closest("button,select,input")) agarrar(e, buscar(h.dataset.b).b, true); });
$("#wsp").addEventListener("click", (e) => { const x = e.target.closest("[data-x]"); if (x && !corriendo) { quitar(x.dataset.x); cambiar(); } });
$("#wsp").addEventListener("change", (e) => {
  const f = e.target.dataset.f, b = buscar(e.target.closest("[data-b]").dataset.b).b; if (corriendo) { pintar(); return; }
  b[f] = e.target.matches("select") ? e.target.value : Math.max(0, Math.min(+e.target.max || 99, f === "s" ? +e.target.value : Math.round(+e.target.value))) || 0; cambiar();
});

/* ---------- Mundo y animaciones ---------- */
/* V1 es el primer dron y V2 el ayudante; «ve» es el que está trabajando */
const V1 = { giro: 0, gotas: 0, semilla: 0 }, V2 = { giro: 0, gotas: 0, semilla: 0 }; let ve = V1;
/* Celular acostado: hay poco alto y la tarjeta de la misión tapa la granja, así que se abre y se cierra */
const acostado = () => innerHeight <= 500, tarjeta = (ver) => document.body.classList.toggle("sin-mision", !ver);
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, suave = (k) => k * k * (3 - 2 * k), ALTO_PROGRAMA = {}, FIN_DIA = {}, FIN_AYUDA = {};
let anim = null, crecer = false;
/* paso(k) recibe de 0 a 1 en «ms» milisegundos; al detener el programa la espera se corta con ALTO_PROGRAMA */
function animar(ms, paso) { if (rapido) { paso(1); return Promise.resolve(); } return new Promise((ok, no) => { anim = { t0: performance.now(), ms: veloz ? ms / 4 : ms, paso, ok, no }; }); }
/* Solo se dibujan los cultivos del programa: con 24 parcelas, tenerlos todos listos pesaría demasiado */
let montados = [], cosas = [], mira = "todo"; /* cosas: lo que hay en el bioma */
const deLista = (l) => l.flatMap((b) => (b.type === "sembrar" ? [b.op] : ramas(b).flatMap(deLista)));
const usados = () => [...new Set([...(M.libre || M.bioma ? [] : ["tomate"]), ...deLista(prog.setup), ...deLista(prog.loop), ...deLista(prog.fun), ...deLista(prog.dos)])];
const conDos = () => (M.libre && !M.bioma && !M.kit && ganadas() > 10 ? { ...M, dosDrones: true } : M);
/* Cambia el mundo entero: el lienzo también, porque cerrar() del motor suelta su tarjeta gráfica */
function montar() {
  if (mundo) mundo.cerrar(); $("#taller").hidden = true; document.body.classList.toggle("en-taller", !!M.taller); if (M.taller) { mundo = null; $("#lienzo").replaceChildren(); $("#vistas").hidden = true; montarTaller(); return; } montarMaqueta(); const c = document.createElement("canvas"); c.setAttribute("aria-label", "Granja en 3D. Arrastra para girar y usa la rueda para acercar."); $("#lienzo").replaceChildren(c);
  const mapa = deSuelo(mapaDe(M)); montados = usados(); $("#vistas").hidden = !M.libre || M.kit || mapa.length < 2;
  cosas = M.bioma ? cosasDe(M) : [];
  mundo = Mundo3D.crear(c, escena(mapa, M.bioma ? { bioma: M.bioma, cosas, decorados: guardado.adornos.filter((k) => DECORADOS[k] && DECORADOS[k].bioma === M.bioma), dron: robotDe(M.bioma), cultivos: [], adornos: [] } : { nivel: ganadas() + 1, libre: M.libre, dron: elegido(DRONES, guardado.dron), mascota: elegido(MASCOTAS, guardado.mascota), granero: elegido(GRANEROS, guardado.granero), adornos: guardado.adornos, cultivos: montados, sonda: sensoresDe(M).includes("humedad"), ayudante: !!(M.ayuda || conDos().dosDrones) })); dibujos = 0;
  if (mundo) { reiniciar(); armarLetreros(); pasea(0); celdas(0, 1); } else { $("#letreros").innerHTML = ""; $("#run").disabled = true; decir("Este navegador no puede mostrar gráficos 3D. Prueba con Chrome o Edge actualizado.", "mal"); }
}
const pasea = (t) => (M.bioma ? (pasearB(mundo, estado, cosas, t), gente(mundo, estado, t)) : pasear(mundo, estado.mapa, t));
let dia = 1, antes = 0, tFps = 0, dibujos = 0;
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(60, t - antes); antes = t;
  if (anim) { const a = anim, k = Math.max(0, Math.min(1, (t - a.t0) / a.ms)); a.paso(k); if (k === 1) { anim = null; a.ok(); } }
  if (!mundo) { if (M.taller) cuadroMaqueta(dt); return; } /* en el taller no hay granja */
  for (const v of [V1, V2]) if (v.vuela) v.giro += dt * 0.045;
  if (!quieto) { if (mundo.grupos.aspas) mundo.grupos.aspas.ry += dt * 0.0006; mundo.grupo("pato", { x: -446 + Math.cos(t / 5000) * 48, y: -92 + Math.sin(t / 5000) * 40, rz: t / 5000 - Math.PI / 2 }); pasea(t); sueltos(mundo, t); }
  if (V1.sigue) { const dx = V1.x - 30 - V1.mx, dy = V1.y - 42 - V1.my, d = Math.hypot(dx, dy); if (d > 3) { const p = Math.min(d, dt * 0.16 * (veloz ? 3 : 1)); V1.mx += dx / d * p; V1.my += dy / d * p; V1.mrz = Math.atan2(dy, dx); V1.mz = Math.abs(Math.sin(t / 90)) * 5; } else V1.mz = 0; }
  if (mira === "dron" && M.libre) { const k = 1 - Math.exp(-dt / 350); mundo.cam.cx += (-V1.x - mundo.cam.cx) * k; mundo.cam.cy += (-V1.y - mundo.cam.cy) * k; }
  /* Con faroles está anocheciendo; en «Mi granja» la noche llega con su reloj, cuando ya sabe encender las luces */
  { const meta = M.kit ? (valorKit.luz < OSCURO ? 0.12 : 1) : M.libre ? (ganadas() > 5 && clima(estado.turno).luz < OSCURO ? 0.12 : 1) : estado.mapa.flat().includes("F") ? 0.2 : 1; dia += (meta - dia) * (1 - Math.exp(-dt / 500)); mundo.ponerDia(dia); mundo.encender("focos", 1 - dia); mundo.encender("luzLibre", estado.on.luz ? 1 : 0); if (estado.on.ventilador && mundo.grupos.palaLibre) mundo.grupos.palaLibre.ry = t * 0.012; }
  /* Si los dos están en la misma casilla, el que espera se aparta para que se vean */
  V1.lado = (V1.lado || 0) + ((estado.dos && Math.hypot(V1.x - V2.x, V1.y - V2.y) < 80 ? 1 : 0) - (V1.lado || 0)) * (1 - Math.exp(-dt / 160));
  celdas(t, 1 - Math.exp(-dt / 160)); posar(mundo, V1, t, ve); if (estado.otro) posarDron(mundo, V2, t, "2"); mundo.cuadro(); if (M.bioma) letreros();
  if (t - tFps > 1000) { $("#fps").textContent = `${Math.round((mundo._dibujos - dibujos) * 1000 / (t - tFps))} cuadros/s`; tFps = t; dibujos = mundo._dibujos; }
}
/* Las plantas y los animales se acercan poco a poco a lo que dice el estado */
function celdas(t, k) {
  const ir = (g, meta) => { const G = mundo.grupos[g], v = G.esc + ((meta || 0.001) - G.esc) * k; mundo.grupo(g, { esc: v, ver: v > 0.03 ? 1 : 0 }); };
  if (M.bioma) return cambiosB(mundo, estado, cosas, t, ir);
  estado.mapa.forEach((fila, f) => fila.forEach((tipo, c) => {
    const i = f + "_" + c, q = estado.celdas[f][c], m = M.libre ? madurez(estado, f, c) : q.madura || (q.t === 2 && crecer) ? 1 : 0;
    if (tipo === "T") { ir("brote" + i, q.t === 1 ? 0.55 : q.t === 2 && m < 1 ? 1 - m * 0.4 : 0); for (const p of montados) ir(p + i, p === q.q && m > 0.25 ? 0.25 + m * 0.75 : 0); mundo.encender("tierra" + i, mundo.encendido["tierra" + i] + ((q.t === 2 ? 1 : 0) - mundo.encendido["tierra" + i]) * k); }
    if (tipo === "F") { ir("toldo" + i, q.luz < OSCURO ? 1 : 0); mundo.encender("luz" + i, mundo.encendido["luz" + i] + ((q.on ? 1 : 0) - mundo.encendido["luz" + i]) * k); }
    if (tipo === "W" && q.on) mundo.grupos["pala" + i].ry = t * 0.012;
    if (tipo === "S") { ir("techo" + i, q.on ? 1 : 0); ir("lluvia" + i, q.lluvia > LLUEVE ? 1 : 0); }
    if (tipo === "N") for (let n = 0; n < 6; n++) ir(`agua${i}_${n}`, q.nivel > n * 125 + 60 ? 1 : 0);
    if (ANIMALES[tipo]) { ir("comida" + i, q.t === 2 && m < 1 ? 1 : 0); ir("producto" + i, m === 1 || (!M.libre && q.listo) ? 1 : 0); }
  }));
}
/* Letreros del zoológico, encima del 3D: el nombre al pie de cada animal y, arriba, lo que le falta. La barra es su bienestar */
let placas = [];
function armarLetreros() {
  placas = cosas.flatMap(([que, c, f]) => { if (!FAUNA[que]) return []; const a = FAUNA[que], [x, y] = lugarB(c, f), p = document.createElement("div"), n = document.createElement("div"); p.className = "placa"; p.innerHTML = `<b>${mayus(sinArticulo(a.nombre))}</b>${M.libre ? "<i><u></u></i>" : ""}`; n.className = "pide"; return [{ p, n, a, c, f, x, y, alto: ALTURA[que] || 58 }]; });
  $("#letreros").replaceChildren(...placas.flatMap((q) => [q.p, q.n]));
}
function letreros() {
  const poner = (n, x, y, z, sube = "") => { const v = mundo.proyectar([-x, -y, z]); n.hidden = !v; if (v) n.style.transform = `translate(${v[0].toFixed(1)}px,${v[1].toFixed(1)}px) translate(-50%,${sube || "0"})`; return v; }, a = mundo.proyectar([0, 0, 0]), b = mundo.proyectar([-PASO_B, 0, 0]);
  $("#letreros").classList.toggle("lejos", !a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) < 58);
  for (const s of placas) {
    const q = estado.celdas[s.f][s.c], z = duerme(estado, s.a), fl = estado.libre ? falta(estado, q) : { come: M.bloques.includes("dar") && q.t !== 2, cuida: q.pide === "cuidar" ? !q.listo : M.ejemplo && M.bloques.includes("cuidar") && !q.cuidado && malB(q, s.a) };
    const clave = z ? "z" : `${fl.come ? 1 : 0}${fl.cuida ? 1 : 0}`; poner(s.p, s.x, s.y - 44, 0); poner(s.n, s.x + 8, s.y + 16, s.alto - 6, "-100%");
    if (clave !== s.clave) { s.clave = clave; const l = z ? ["duerme"] : [fl.come && s.a.come, fl.cuida && s.a.cuida].filter(Boolean); s.n.innerHTML = l.map((k) => FICHA[k]).join("") || (estado.libre ? FICHA.contento : ""); s.n.classList.toggle("bien", !l.length); const u = s.p.querySelector("u"); if (u) { const n = z ? 2 : 2 - l.length; u.style.width = [12, 55, 100][n] + "%"; u.className = "b" + n; } }
  }
}
/* Los robots de tierra no despegan */
const piso = () => (estado.dron.tierra ? 4 : SUELO + 9), arriba = () => (estado.dron.tierra ? 4 : ALTO);
function reiniciar() {
  if (M.taller) { reiniciarTaller(); return; }
  ve = V1; const D = M.bioma ? ROBOTS[robotDe(M.bioma)] : DRONES[elegido(DRONES, guardado.dron)]; estado = nuevoEstado(conDos(), mapaDe(M), M.kit ? { ...D, semillas: 999, agua: 999 } : D); if (M.kit) { Object.assign(estado, { kit: true, leds: {} }); pintarMesa(); } $("#preg").hidden = true; $("#lineas").innerHTML = ""; const [x, y] = lugar(estado.mapa, estado.f, estado.c); crecer = false;
  Object.assign(ve, { x, y, z: piso(), rz: 0, inc: 0, gotas: 0, semilla: 0, vuela: false, sigue: false, ancho: estado.dron.ancho, mx: CASA[0], my: CASA[1], mz: 0, mrz: -0.9 }); Object.assign(V2, { x: x - 64, y, z: SUELO + 9, rz: 0, inc: 0, gotas: 0, semilla: 0, vuela: false, ancho: false }); numeros();
}
/* Los marcadores son del primer dron; el agua, de quien riega */
function numeros() { const uno = estado.dos ? { ...estado, ...estado.otro } : estado, otro = estado.dos ? estado : estado.otro, v = { ...uno, lugar: `(${uno.c}, ${uno.f})`, puntos: uno.cosecha, casilla: uno.c, fila: uno.f + 1, turno: `${Math.min(DIA, Math.floor(uno.turno))}/${DIA}`, ...(M.ayuda && M.ayuda.includes("regar") && { agua: otro.agua }) }; for (const k of monitores(M)) $("#n-" + k).textContent = v[k]; }

function decir(t, clase = "") { const m = $("#msg"); m.textContent = t; m.className = clase; m.hidden = !t; if (clase === "mal") sonar("mal"); }

/* ---------- Ejecución ---------- */
async function gastar() { numeros(); if (M.libre && !M.kit && estado.turno >= DIA) throw estado.dos ? FIN_AYUDA : FIN_DIA; }
const haciaElRumbo = (r) => { const d = Math.atan2(Math.sin(r - ve.rz), Math.cos(r - ve.rz)), r0 = ve.rz; return (k) => { ve.rz = r0 + d * Math.min(1, k * 2); }; };
async function dron(que, dato, n) {
  if (que === "mascota") { estado.turno++; await truco(dato); return gastar(); }
  if (M.kit && (que === "pitar" || dato in LEDS)) { /* también en la placa, si está conectada */
    const on = que === "encender"; if (que === "pitar") { mandar("P"); sonar("mensaje"); decir("¡Piii!"); } else { const l = LEDS[dato].letra; mandar(on ? l : l.toLowerCase()); estado.leds[dato] = on; pintarMesa(); } return animar(que === "pitar" ? 200 : 40, () => {});
  }
  const falla = hacer(estado, que, dato, n);
  if (falla) { if (M.fijas && que === "regar" && estado.celdas[estado.f][estado.c].h <= 700) M.hs = null; if (!M.libre) throw new Error(falla); decir(falla, "mal"); await animar(450, (k) => { ve.inc = Math.sin(k * Math.PI * 4) * 0.12; }); return gastar(); }
  decir(""); sonar(SUENA[que]);
  if (que === "foto") retratado();
  if (["avanzar", "mover", "fila", "ir", "xy", "xyv"].includes(que)) {
    const x0 = ve.x, y0 = ve.y, [x, y] = lugar(estado.mapa, estado.f, estado.c), d = Math.hypot(x - x0, y - y0), girar = haciaElRumbo(d ? Math.atan2(y - y0, x - x0) : 0);
    await animar((350 + Math.min(d, 420) * 3.6) * (estado.dron.mover < 1 ? 0.55 : 1), (k) => { const s = suave(k); ve.x = x0 + (x - x0) * s; ve.y = y0 + (y - y0) * s; girar(k); ve.inc = Math.sin(k * Math.PI) * 0.2; });
    if (que === "fila") { const g = haciaElRumbo(0); await animar(180, (k) => g(k)); }
  } else if (["encender", "apagar", "cerrar", "abrir"].includes(que)) await animar(450, (k) => { ve.inc = Math.sin(k * Math.PI) * 0.1; });
  else if (["poner", "sumar", "mostrar", "xyDe"].includes(que)) { numeros(); await animar(M.libre ? 60 : 400, () => {}); }
  else if (que === "medir" && dato !== "humedad") { await animar(500, () => {}); apuntar(); await animar(250, () => {}); }
  else {
    if (que === "foto") { const g = haciaElRumbo(1.05); await animar(260, (k) => g(k)); $("#escena").classList.remove("flash"); void $("#escena").offsetWidth; $("#escena").classList.add("flash"); }
    const bajo = estado.dron.tierra ? 0 : que === "recargar" || que === "entregar" ? ALTO - SUELO - 9 : que === "medir" ? 36 : 24;
    await animar(240, (k) => { ve.z = arriba() - suave(k) * bajo; });
    if (que === "sembrar" || que === "alimentar" || que === "dar") await animar(400, (k) => { ve.semilla = k < 1 ? Math.max(0.01, k * k) : 0; });
    else if (que === "regar" || que === "bombear" || (que === "cuidar" && /bano|humedad/.test(dato))) await animar(700, (k) => { ve.gotas = k < 1 ? Math.max(0.01, (k * 2) % 1) : 0; });
    else await animar(que === "medir" ? 500 : 300, () => {});
    if (que === "medir") apuntar();
    await animar(220, (k) => { ve.z = arriba() - (1 - suave(k)) * bajo; });
  }
  return gastar();
}
/* La primera foto de cada especie entra al álbum */
function retratado() { const k = estado.celdas[estado.f][estado.c].animal; if (!guardado.album.includes(k)) { guardado.album.push(k); guardar(); decir(`Nueva especie en tu álbum: ${FAUNA[k].nombre}.`); } }
function apuntar() { const l = document.createElement("li"); l.textContent = estado.leido; $("#lineas").append(l); sonar("sensor"); l.scrollIntoView({ block: "nearest" }); numeros(); }
/* Responde la pregunta de un «si» con los sensores de donde está el dron, y la explica */
function juzgar(e, b, ks) {
  const r = ks.map((k) => { const s = b["s" + k], v = leer(e, s); if (typeof v === "string") throw new Error(v); return { v: cumple(b, k, v), t: `${SENSORES[s].corto || SENSORES[s].nombre} ${v} ${b["no" + k] === "no" ? "no es " : ""}${b["c" + k]} ${b["v" + k]}` }; });
  const si = b.j === "o" ? r.some((q) => q.v) : r.every((q) => q.v), sn = (q) => (q ? "sí" : "no");
  return { si, texto: r.length > 1 ? `¿${r[0].t}? ${sn(r[0].v)} · ¿${r[1].t}? ${sn(r[1].v)} → con «${b.j}»: ${sn(si)}` : `¿${r[0].t}? → ${sn(si)}` };
}
async function decidir(b, ks) {
  if (M.kit) { const j = juzgar(estado, b, ks); respuesta = j.texto; if (j.si) decir(j.texto); await animar(30, () => {}); return j.si; }
  const j = juzgar(estado, b, ks), baja = ks.some((k) => b["s" + k] === "humedad") && !M.libre; numeros(); respuesta = j.texto; if (M.libre) { decir(j.texto); await animar(260, () => {}); return j.si; }
  if (baja) await animar(240, (k) => { ve.z = ALTO - suave(k) * 36; });
  decir(j.texto); await animar(ks.length > 1 ? 1300 : 750, () => {}); if (baja) await animar(200, (k) => { ve.z = ALTO - (1 - suave(k)) * 36; });
  return j.si;
}
/* Ganar una vez puede ser suerte: se corre el mismo programa, sin dibujar, con otros números. Devuelve qué falló, o "" */
async function comprobar() {
  for (let i = 0; i < 25; i++) {
    const e = nuevoEstado(M, mapaDe(M), estado.dron), avisar = (op, x) => enviar(e, op, prog.dos, x.correr), nada = () => {};
    try { await Codigo.interprete(prog, { bloque: nada, paso: nada, decidir: (b, ks) => juzgar(e, b, ks).si, turno: () => e.turno, leer: (k) => e[k], enviar: avisar, dron: (que, dato, n) => { const f = hacer(e, que, dato, n); if (f) throw new Error(f); } }).setup(); } catch (x) { return x.message; }
    if (!gana(e)) return loQueFalta(M, e);
  }
  return "";
}
async function truco(op) {
  const r0 = V1.mrz;
  if (op === "saltar") await animar(700, (k) => { V1.mz = Math.abs(Math.sin(k * Math.PI * 2)) * 26; });
  if (op === "girar") await animar(700, (k) => { V1.mrz = r0 + suave(k) * Math.PI * 2; V1.mz = Math.sin(k * Math.PI) * 8; });
  if (op === "seguir") { V1.sigue = true; await animar(250, () => {}); }
  if (op === "volver") { V1.sigue = false; const x = V1.mx, y = V1.my; await animar(800, (k) => { V1.mx = x + (CASA[0] - x) * k; V1.my = y + (CASA[1] - y) * k; V1.mz = Math.abs(Math.sin(k * 14)) * 5; V1.mrz = Math.atan2(CASA[1] - y, CASA[0] - x || 1); }); }
}
const entorno = {
  async digital(k) { const v = leerKit(k) === 1; respuesta = `¿${DIGITALES[k].texto}? → ${v ? "sí" : "no"}`; if (v) decir(respuesta); await animar(30, () => {}); return v; },
  bloque: (b) => { resaltar(b.id); return esperarPaso(b); }, dron, decidir, turno: () => estado.turno, leer: (k) => estado[k],
  async enviar(op, x) {
    decir(`Mensaje: ${op}`); sonar("mensaje"); await animar(M.libre ? 120 : 450, () => {});
    try { await enviar(estado, op, prog.dos, async (l) => { ve = V2; decir(""); await x.correr(l); }); } catch (e) { if (e !== FIN_AYUDA) throw e; } finally { ve = V1; }
    await gastar();
  }, paso: () => animar(20, () => {}),
  async esperar(ms) { if (M.kit) return animar(ms, () => {}); for (let r = ms / 1000; r > 0; r--) { estado.turno += Math.min(1, r); await animar(350, () => {}); await gastar(); } },
};
async function iniciar() {
  $("#gano").hidden = true; const n = total();
  if (M.kit && modo === "programa") { decir("En tu placa está tu propio programa: ella manda. Presiona su botón RESET para empezar.", "mal"); porPasos = false; return; }
  if (!n) { decir("Tu programa está vacío. Agrega un bloque para empezar.", "mal"); return; }
  if (n > M.maximo) { decir(`Tu programa tiene ${n} bloques y en la memoria del dron solo caben ${M.maximo}. ¿Qué parte se repite?`, "mal"); return; }
  if (prog.dos.some((b) => b.type !== "recibir")) { decir(M.taller ? "En el Arduino 2 todo va dentro de un «al recibir»." : "En el dron ayudante todo va dentro de un «al recibir».", "mal"); return; }
  if (M.taller) { await correrTaller(); return; }
  if (usados().some((k) => !montados.includes(k))) { const c = { ...mundo.cam }; montar(); Object.assign(mundo.cam, c); }
  corriendo = true; reiniciar(); decir(""); boton(); V1.vuela = !estado.dron.tierra; V2.vuela = !!estado.otro;
  try {
    await animar(700, (k) => { V1.z = V2.z = piso() + suave(k) * (arriba() - piso()); });
    const I = Codigo.interprete(prog, entorno); let t = -1;
    await I.setup();
    /* «por siempre» acaba con el día. Si una vuelta no gasta turnos no terminaría nunca, así que se corta */
    if (M.kit) {
      for (let t0 = performance.now(); prog.loop.length && !rapido;) { await animar(20, () => {}); const t1 = performance.now(); estado.turno += (t1 - t0) / 1000; t0 = t1; await I.loop(); } /* un segundo es un turno: las plantas crecen mientras espera */
      resaltar(); decir("Tu programa terminó. Para que siga atento a los sensores, pon los bloques en «por siempre».");
    } else if (M.libre) while (prog.loop.length && estado.turno !== t) { t = estado.turno; await I.loop(); }
    if (M.libre && !M.kit) throw FIN_DIA;
    const suerte = M.libre ? "" : M.pagina === undefined && M.unidad > 3 && gana(estado) ? await comprobar() : "";
    if (M.kit) { /* sin premio: es para inventar */ } else if (suerte) { resaltar(); decir(`Con estos números salió, pero probé tu programa con otros y falló: ${suerte}`, "mal"); } else if (M.pagina !== undefined) { resaltar(); if (M.opciones) { const bien = eleccion === M.buena; decir(`${bien ? "¡Bien!" : "No era esa."} ${M.porque}`, bien ? "" : "mal"); acabada = true; } else { const falta = acabada ? "" : retoFalta(); decir(falta || "Así se hace. Prueba lo que quieras o toca «Siguiente».", falta ? "mal" : ""); acabada = acabada || !falta; } pagina(); } else if (gana(estado) && estado.celdas.flat().some((q) => q.pide === "medir")) { resaltar(); $("#preg label").textContent = `¿Qué número salió en la planta más ${M.humeda ? "húmeda" : "seca"}?`; $("#resp").value = ""; $("#preg").hidden = false; $("#resp").focus(); } else if (gana(estado)) { resaltar(); crecer = true; await animar(1500, () => {}); cartel(); } else decir(loQueFalta(M, estado), "mal");
  } catch (e) {
    if (e === ALTO_PROGRAMA) { resaltar(); reiniciar(); } else if (e === FIN_DIA) { resaltar(); cartel(); } else decir(e.message, "mal");
  }
  corriendo = porPasos = false; if (M.kit) mandar("rav"); espera = null; respuesta = ""; boton(); pagina(); /* si falló, «Siguiente» sigue cerrado */
}
/* Una página que pide un cambio no se pasa solo con «Iniciar» */
const COMO_ANTES = "Corrió igual que antes. Ahora te toca a ti: haz el cambio que pide la tarjeta y toca «Iniciar».";
const sinId = (p) => JSON.stringify(p, (k, v) => (k === "id" ? undefined : v));
function retoFalta() {
  if (!M.reto) return ""; if (sinId(prog) === sinId(deInicio())) return COMO_ANTES;
  return M.reto === true ? (gana(estado) ? "" : loQueFalta(M, estado)) : M.reto(estado) ? "" : "Vas bien, pero todavía no es eso. Lee otra vez la tarjeta.";
}
$("#preg").onsubmit = async (e) => {
  e.preventDefault(); $("#preg").hidden = true; const seca = buscada(M, estado), n = +$("#resp").value;
  if (n !== seca.h) { decir(estado.celdas.flat().some((q) => q.h === n) ? "Ese número salió, pero no es el que buscas. Recuerda: mientras más alto, más seca está la tierra. Inicia otra vez." : "Ese número no salió en el monitor serie. Inicia otra vez y mira bien.", "mal"); return; }
  Object.assign(seca, { t: 2, desde: 0 }); crecer = true; await animar(1200, () => {}); cartel();
};
const nombresAbiertos = (n, b) => Object.entries(TIENDA).flatMap(([q, cosas]) => Object.values(cosas).filter((c) => c.desde === n && c.bioma === b).map((c) => (q === "granero" ? `granero ${c.nombre.toLowerCase()}` : c.nombre))).join(", ");
function cartel() {
  let titulo = "¡Lo lograste!", texto = M.logro, premio, sig = null, otro = null;
  if (M.libre) {
    const b = M.bioma, antes = b ? guardado.records[b] || 0 : guardado.record, mas = Math.max(0, estado.cosecha - antes); decir("");
    titulo = `${b ? "Puntos" : "Cosecha"}: ${estado.cosecha}`; texto = estado.turno >= DIA ? `Terminó el día en tu ${b ? "reserva" : "granja"}.${b ? ` Llegaron ${estado.visitas} visitantes.` : ""}` : `Tu programa terminó y sobraron ${Math.floor(DIA - estado.turno)} turnos del día.${b ? ` Llegaron ${estado.visitas} visitantes.` : ""}`;
    premio = mas ? `¡Nuevo récord! Antes era ${antes}: ganas ${mas} monedas.` : `Tu récord es ${antes}. Mejora tu programa para superarlo y ganar monedas.`;
    if (b) guardado.records[b] = antes + mas; else guardado.record += mas; guardado.monedas += mas;
  } else {
    const n0 = pasada(M.unidad), u = TODAS[M.unidad], prox = u.ejercicios[u.ejercicios.indexOf(M) + 1], paga = NIVELES[M.nivel].monedas;
    if (hecho(M)) premio = "Ya habías cobrado las monedas de este ejercicio."; else { guardado.ganadas.push(M.id); guardado.monedas += paga; premio = `+${paga} monedas.`; }
    if (!n0 && pasada(M.unidad) && M.bioma) { titulo = `¡${u.lugar}: bioma pasado!`; premio += ` En la tienda se abren: ${nombresAbiertos(1, M.bioma)}.`; }
    else if (!n0 && pasada(M.unidad) && M.taller) { titulo = `¡${u.lugar} pasado!`; premio += " Ahora hazlo de verdad: arma el circuito con tu kit y toca «Mi placa»."; }
    else if (!n0 && pasada(M.unidad)) { titulo = `¡Unidad ${M.unidad + 1} pasada!`; premio += ` Tu granja sube al nivel ${ganadas() + 1} y en la tienda se abren: ${nombresAbiertos(ganadas())}.${ganadas() === UNIDADES.length ? " ¡Terminaste el curso! Tu diploma está en «Unidades»." : ""}`; }
    if (M.nivel === "facil") sig = [prox.id, "Siguiente"]; else { sig = u.reserva ? [u.reserva.id, "Ir a mi reserva"] : ["libre", "Ir a mi granja"]; const sigue = RUTA[RUTA.indexOf(M.unidad) + 1]; if (M.taller) sig = TODAS[sigue].bioma ? ["mesa", "Inventar en mi mesa"] : [`u${sigue + 1}-0`, nombreDe(sigue)]; if (prox) otro = [prox.id, `Probar el ${NIVELES[prox.nivel].nombre.toLowerCase()}`]; else if (sigue && !M.taller) otro = [`u${sigue + 1}-0`, nombreDe(sigue)]; }
  }
  { const k = M.libre ? -1 : moduloDe(M.unidad); if (k >= 0 && M.nivel === "media" && completo(k) && !guardado.repasos.includes(k)) otro = ["", `Repaso del módulo ${k + 1}`, () => repasar(k)]; }
  guardar(); menu(); $("#gTit").textContent = titulo; $("#gTxt").textContent = texto; $("#premio").textContent = premio;
  for (const [n, q] of [["#sig", sig], ["#extra", otro]]) { $(n).hidden = !q; if (q) { $(n).textContent = q[1]; $(n).onclick = q[2] || (() => abrir(q[0])); } }
  if (!M.libre && UNIDADES[9].ejercicios.includes(M) && titulo.startsWith("¡Unidad")) $("#premio").textContent += " Además se abre la selva: mírala en «Unidades».";
  $("#gano").hidden = false; sonar("gana"); (sig ? $("#sig") : $("#otra")).focus();
}
function boton() { const b = $("#run"); b.textContent = corriendo ? "■ Detener" : "▶ Iniciar"; b.classList.toggle("alto", corriendo); document.body.classList.toggle("corre", corriendo); if (corriendo && !M.kit) tarjeta(false); /* en «Mi kit» los botones están en la tarjeta y se usan mientras corre */ $("#bPaso").textContent = porPasos ? "Siguiente paso" : "Paso a paso"; $("#bPaso").classList.toggle("irA", porPasos); $("#bPaso").disabled = corriendo; $("#bPlaca").disabled = corriendo; $$("#misiones button,#bEquipo,#bAlbum,#pasos button,#paginas button").forEach((n) => { n.disabled = corriendo || n.dataset.cerrada === "1"; }); }
$("#run").onclick = () => { if (!corriendo) iniciar(); else if (espera) { const e = espera; espera = null; e.no(ALTO_PROGRAMA); } else if (oye && !anim) callar(); else if (anim) { const a = anim; anim = null; a.no(ALTO_PROGRAMA); } };
$("#otra").onclick = () => { $("#gano").hidden = true; montar(); resaltar(); pintar(); };
$("#borrar").onclick = () => { if (corriendo || !confirm($("#borrar").textContent === "Borrar" ? "¿Borrar todos los bloques?" : "¿Volver al programa del comienzo?")) return; prog = deInicio(); cambiar(); };
$("#verCod").onclick = () => { const c = $("#cod"); c.hidden = !c.hidden; $("#verCod").setAttribute("aria-pressed", String(!c.hidden)); };
$("#veloz").onclick = () => { veloz = !veloz; $("#veloz").setAttribute("aria-pressed", String(veloz)); };

/* ---------- Unidades, ejercicios y «Aprende» ---------- */
const deInicio = () => ({ setup: limpiar(armar(M.inicial || M.prog), M), loop: limpiar(armar(M.siempre), M), fun: limpiar(armar(M.fun), M), dos: limpiar(armar(M.dos), M) }), PAGINAS = TODAS.flatMap((u) => u.aprende);
const monitores = (m) => m.kit || m.taller ? [] : m.bioma ? [m.libre && "turno", "lugar", (m.bloques.includes("alimentar") || m.bloques.includes("dar")) && "comida", m.libre && "visitas", m.libre && "puntos", ...(m.libre ? ["cuenta"] : sensoresDe(m).filter((k) => k !== "x" && k !== "y")), ...(m.bloques.includes("xyv") && !m.libre ? ["x", "y"] : []), m.bloques.includes("mostrar") && !m.libre && "display"].filter(Boolean) : (m.libre ? ["turno", "semillas", "agua", "cosecha", ...(ganadas() > 8 ? ["canasta", "cuenta"] : [])] : [m.mapa.length > 1 && "fila", "casilla", m.bloques.includes("sembrar") && "semillas", m.bloques.includes("regar") && "agua", m.pedido && "canasta", ...sensoresDe(m), m.bloques.includes("mostrar") && "display"].filter(Boolean));
const ESTRELLA = { facil: "", media: "", dificil: "★", extrema: "★★" };
function boton1(q, corto) { const c = cierre(q), n = NIVELES[q.nivel]; return `<button data-m="${q.id}" data-cerrada="${c ? 1 : 0}"${c ? " disabled" : ""} class="n-${q.nivel}${hecho(q) ? " hecha" : ""}"${q === M ? ' aria-current="page"' : ""} title="${q.titulo}${c ? ". " + c : ""}">${corto ? n.nombre + ESTRELLA[q.nivel] : `<b>${n.nombre} ${ESTRELLA[q.nivel]}</b><span>${q.titulo}</span><span>${hecho(q) ? "Ganado" : c || `${n.monedas} monedas`}</span>`}</button>`; }
function menu() {
  $("#bolsa").textContent = guardado.monedas; $("#nUnidad").textContent = M.bioma ? TODAS[deBioma(M.bioma)].lugar : M.libre ? "Unidades" : nombreDe(M.unidad);
  { const b = $("#bLibre"), r = M.bioma && TODAS[deBioma(M.bioma)].reserva, c = r && cierre(r) ? 1 : 0; b.dataset.m = r ? r.id : "libre"; b.textContent = r ? "Mi reserva" : "Mi granja"; b.dataset.cerrada = c; b.disabled = !!c; b.title = c ? cierre(r) : ""; b.toggleAttribute("aria-current", !!M.libre && !M.kit && !M.mesa); $("#bKit").toggleAttribute("aria-current", !!M.kit); $("#bAlbum").hidden = !M.bioma; document.body.classList.toggle("bioma", !!M.bioma); }
  const p = $("#pasos"); p.hidden = !!M.libre; if (M.libre) return; const u = TODAS[M.unidad];
  p.innerHTML = `<button data-m="u${M.unidad + 1}-0" class="${guardado.aprendidas.includes(M.unidad) ? "hecha" : ""}"${M.pagina !== undefined ? ' aria-current="page"' : ""}>Aprende</button>` + u.ejercicios.map((q) => boton1(q, true)).join(""); const b = p.querySelector("[aria-current]"); p.scrollLeft = b.offsetLeft - p.offsetLeft - 60;
}
/* Las unidades de un lugar: la granja o un bioma */
let zona = "";
function mapaUnidades() {
  $("#zonas").innerHTML = [["", "Mi granja"], ...BIOMAS.map((u) => [u.bioma, u.lugar])].map(([b, t]) => { const c = b && cierre(TODAS[deBioma(b)].aprende[0]); return `<button data-zona="${b}" class="z-${b || "granja"}" aria-pressed="${b === zona}"><b>${t}</b><span>${b ? c || `${guardado.album.filter((k) => FAUNA[k] && FAUNA[k].bioma === b).length} de 12 especies` : `${ganadas()} de ${UNIDADES.length} unidades`}</span></button>`; }).join("");
  const r = zona ? TODAS[deBioma(zona)].reserva : M.bioma && LIBRE, cr = r && cierre(r);
  $("#lista").innerHTML = (zona ? "" : `<p><button data-m="kit" class="irA">Mi kit</button> Controla el dron con botones y sensores, en pantalla o con tu Arduino.</p><p><button data-m="mesa" class="irA"${cierre(MESA) ? " disabled" : ""}>Mi mesa</button> ${cierre(MESA) ? `Tu propio proyecto con el kit. ${cierre(MESA)}.` : "Escoge piezas de tu kit e inventa tu propio proyecto."}</p>`) + (r ? `<p><button data-m="${r.id}" class="irA"${cr ? " disabled" : ""}>${zona ? "Ir a mi reserva" : "Ir a mi granja"}</button>${cr ? ` Se abre al terminar «Aprende».` : ""}</p>` : "") + RUTA.map((i) => { const u = TODAS[i]; if ((u.bioma || "") !== zona) return ""; const c = cierre(u.aprende[0]), listo = guardado.aprendidas.includes(i); return `${zona ? "" : cabezaModulo(i)}<section class="${c ? "cerrada" : ""}"><h3>${zona ? "" : (u.lugar || i + 1) + ". "}${u.concepto}${pasada(i) ? ' <span class="ya">pasada</span>' : ""}</h3><div class="cartas"><button data-m="u${i + 1}-0"${c ? " disabled" : ""} class="${listo ? "hecha" : ""}"><b>Aprende</b><span>${u.aprende.length} pantallas</span><span>${listo ? "Visto" : c || "Empieza aquí"}</span></button>${u.ejercicios.map((q) => boton1(q)).join("")}</div></section>${zona ? "" : pieModulo(i)}`; }).join("");
}
const ir = (e) => { const b = e.target.closest("[data-m]"); if (b && !corriendo) { $("#mapa").close(); abrir(b.dataset.m); } };
$("#misiones").onclick = $("#pasos").onclick = $("#lista").onclick = ir;
/* Diploma: se dibuja aquí mismo. El nombre no se guarda en ninguna parte */
function diploma() {
  const c = $("#papel"), g = c.getContext("2d"), letra = getComputedStyle(document.body).fontFamily, t = (s, y, px, color = "#3B2618", peso = 700) => { g.font = `${peso} ${px}px ${letra}`; g.fillStyle = color; g.fillText(s, 600, y, 1040); }, opc = EJERCICIOS.filter((q) => NIVELES[q.nivel].opcional && hecho(q)).length;
  g.fillStyle = "#FFFAEE"; g.fillRect(0, 0, 1200, 820); g.lineWidth = 14; g.strokeStyle = "#2F7A45"; g.strokeRect(24, 24, 1152, 772); g.lineWidth = 3; g.strokeStyle = "#E2792B"; g.strokeRect(44, 44, 1112, 732); g.textAlign = "center";
  t("Granja de drones", 130, 40, "#75502F"); t("Diploma de programación", 215, 76, "#2F7A45", 800); t("Este diploma es para", 290, 32, "#75502F", 500); t($("#dNombre").value.trim() || "…", 385, 68, "#3B2618", 800); g.fillStyle = "#E2792B"; g.fillRect(260, 410, 680, 4);
  t("por programar una granja automática y pasar las 12 unidades:", 475, 32, "#3B2618", 500); t("secuencia, bucles, sensores, decisiones, variables, funciones y mensajes", 525, 32, "#3B2618", 600); t(`Retos opcionales ganados: ${opc} de ${EJERCICIOS.filter((q) => NIVELES[q.nivel].opcional).length}     Récord de cosecha: ${guardado.record}`, 600, 32, "#A8480F");
  g.fillRect(420, 700, 360, 3); t("Profesor de robótica", 740, 26, "#75502F", 500); t(new Date().toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" }), 655, 26, "#75502F", 500);
}
$("#dNombre").oninput = diploma; $("#bDiploma").onclick = () => { diploma(); $("#mapa").close(); $("#diploma").showModal(); };
$("#dGuardar").onclick = () => { const a = document.createElement("a"); a.download = "diploma-granja-de-drones.png"; a.href = $("#papel").toDataURL("image/png"); a.click(); };
$("#bUnidades").onclick = () => { $("#bDiploma").hidden = ganadas() < UNIDADES.length; zona = M.bioma || ""; mapaUnidades(); $("#mapa").showModal(); };
$("#zonas").onclick = (e) => { const b = e.target.closest("[data-zona]"); if (b) { zona = b.dataset.zona; mapaUnidades(); } };
let eleccion = -1, acabada = false;
/* Botones de una página de «Aprende»: responder (la respuesta corre el programa) y pasar a la siguiente */
function pagina() {
  document.body.classList.toggle("acabo", acabada); $("#verMision").textContent = "Ver misión"; const p = $("#paginas"); p.hidden = M.pagina === undefined; if (p.hidden) return; const u = TODAS[M.unidad], fin = M.pagina === u.aprende.length - 1;
  p.innerHTML = (M.dibujo ? `<div class="demo" aria-hidden="true"><i>avanzar</i><i>regar</i><b>sembrar</b></div>` : "") + (M.opciones ? `<div class="opciones">${M.opciones.map((t, i) => `<button data-op="${i}" class="${acabada && i === M.buena ? "bien" : i === eleccion ? "elegida" : ""}"${acabada ? " disabled" : ""}>${t}</button>`).join("")}</div>` : "") + `<div class="pie"><span>${M.pagina + 1} de ${u.aprende.length}</span><button id="pSig"${acabada ? "" : " disabled"}>${fin ? "A los ejercicios" : "Siguiente"}</button></div>`; if (acabada) $("#verMision").textContent = $("#pSig").textContent;
}
$("#paginas").onclick = (e) => {
  if (corriendo) return; const o = e.target.closest("[data-op]"); if (o) { eleccion = +o.dataset.op; prog = deInicio(); cambiar(); pagina(); iniciar(); return; }
  if (!e.target.closest("#pSig")) return; const u = TODAS[M.unidad], sig = u.aprende[M.pagina + 1];
  if (!sig && !guardado.aprendidas.includes(M.unidad)) { guardado.aprendidas.push(M.unidad); guardar(); } abrir(sig ? sig.id : u.ejercicios[0].id);
};
function abrir(id) {
  if (id === "mesa") prepararMesa(); M = [LIBRE, KIT, MESA, ...EJERCICIOS, ...PAGINAS, ...TALLER.flatMap((u) => u.ejercicios), ...BIOMAS.flatMap((u) => [u.reserva, ...u.ejercicios])].find((q) => q.id === id); guardado.lugar = M.bioma; escribir(); const p = guardado.progs[id], u = TODAS[M.unidad] || M, n = NIVELES[M.nivel]; eleccion = -1; acabada = false; if (M.fijas) M.hs = null;
  prog = p && M.pagina === undefined ? { setup: limpiar(p.setup, M), loop: M.libre || M.taller ? limpiar(p.loop, M) : [], fun: limpiar(p.fun, M), dos: limpiar(p.dos, M) } : deInicio(); if (!p && M.muestra) prog.setup = limpiar(armar(M.muestra), M); if (!p && M.kit) prog.loop = limpiar([{ type: "siKit", op: "boton1", body: [{ type: "ir", op: "planta3" }] }, { type: "siKit", op: "boton2", body: [{ type: "ir", op: "base" }] }], M); destino = M.kit || M.taller ? "loop" : "setup";
  $("#mTit").textContent = M.titulo; $("#mCon").textContent = M.bioma && !n ? (M.libre ? `${TODAS[deBioma(M.bioma)].lugar} · Crea tu propio programa` : u.lugar) : M.kit || M.mesa ? "Placa Arduino · Crea tu propio programa" : M.libre ? `Nivel ${ganadas() + 1} · Crea tu propio programa` : n ? `${n.nombre}${n.opcional ? " · Opcional" : ""} · ${M.mezcla ? "Mezcla " + M.mezcla : u.concepto}` : nombreDe(M.unidad); $("#mMeta").innerHTML = M.meta;
  $("#mPre").textContent = u.pregunta; $("#mExp").innerHTML = u.explica + (M.libre && !M.kit && !M.mesa ? (M.bioma ? tablaB() : (ganadas() < 3 ? GUIA : "") + tabla() + consejos()) : ""); $("#mPis").textContent = M.pista || ""; $$("#mision details").forEach((d) => { d.open = false; d.hidden = M.pagina !== undefined; }); armarMesa(); armarPiezas(); $("#verCircuito").hidden = (M.libre && !M.mesa) || !piezasDe().length; $("#verCircuito").textContent = M.unidad > 6 && !M.taller ? "Arma el circuito" : "Ver el circuito"; $("#serie").hidden = !M.bloques.some((t) => t.startsWith("medir"));
  $("#nums").innerHTML = monitores(M).map((k) => `<div><dt>${ICONO[{ casilla: "avanzar", fila: "fila", semillas: "sembrar", agua: "regar", turno: "wait" }[k] || k]}${{ temp: "grados" }[k] || k}</dt><dd id="n-${k}"${k === "display" ? ' class="siete"' : ""}></dd></div>`).join("");
  const muchos = bloquesDe(M).length > 16; $("#bpal").dataset.ve = muchos ? "dron" : "todo";
  $("#bpal").innerHTML = (muchos ? `<div class="grupos" role="group" aria-label="Grupos de bloques">${[["dron", M.mesa ? "Piezas" : "Dron"], ["control", "Control"], ["datos", ganadas() > 10 && !M.bioma ? "Datos y equipo" : "Datos y mi bloque"]].map(([k, t]) => `<button data-grupo="${k}" aria-pressed="${k === "dron"}">${t}</button>`).join("")}</div>` : "") + bloquesDe(M).map((t) => `<button class="blk ${Codigo.bloques[t].clase}" data-new="${t}">${ICONO[t]}${Codigo.bloques[t].paleta}</button>`).join("");
  $("#bpal").classList.toggle("muchos", bloquesDe(M).length > 11); mira = "todo"; tarjeta(true); document.body.classList.toggle("en-kit", !!M.kit); $("#irGranja").textContent = M.taller ? "Ver la placa" : "Ver la granja"; $("#gano").hidden = true; decir(""); menu(); pagina(); pintar(); olvidar(); $("#wsp").scrollTop = 0; montar(); marcarVista(); if (!p && M.muestra) decir("Este programa es un ejemplo: cultiva un tomate. Córrelo y después hazlo crecer.");
}
/* Vistas de «Mi granja» */
function marcarVista() { $$("#vistas button").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.v === mira)); b.hidden = M.bioma ? "huerto,animales".includes(b.dataset.v) : b.dataset.v === "animales" && !estado.mapa.some(deCorral); }); }
$("#verMision").onclick = () => acabada ? $("#pSig").click() : tarjeta(true); $("#irGranja").onclick = () => tarjeta(false);
/* Al girar el celular cambia el espacio: la cámara se acomoda */
matchMedia("(max-height:500px)").addEventListener("change", () => { if (mundo && !corriendo) { mundo.inicial(); if (mira !== "dron") Object.assign(mundo.cam, (({ dist, cx, cy }) => ({ dist, cx, cy }))(vista(estado.mapa, M.libre ? mira : "huerto"))); } else if (maqueta) encuadrar(); });
$("#vistas").onclick = (e) => { const b = e.target.closest("[data-v]"); if (!b || !mundo) return; mira = b.dataset.v; marcarVista(); mundo.inicial(); Object.assign(mundo.cam, mira === "dron" ? { dist: 560 } : vista(estado.mapa, mira)); };
const tablaB = () => "<table class='fichas'><tr><th>Animal<th>lugar<th>come<th>cuidado" + cosasDe(M).map(([k, x, y]) => { const a = FAUNA[k]; return `<tr><td>${sinArticulo(a.nombre)}${a.noche ? " (noche)" : ""}<td>(${x}, ${y})<td>${COMIDAS[a.come]}<td>${CUIDADOS[a.cuida].nombre}`; }).join("") + `</table><p><b>Monedas:</b> la primera foto de cada animal paga según la especie; darle comida o cuidarlo, la tercera parte. Cuando un animal tiene <b>todo</b> lo que necesita llegan visitantes, y cada uno paga ${PAGA}. Después de un rato vuelve a necesitar cosas. Viajar gasta turnos.</p>`;
const dib = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const FICHA = {
  fruta: dib('<path d="M12 7c-8-3-9 13-2 14 1 0 1-.5 2-.5s1 .5 2 .5c7-1 6-17-2-14z" fill="#DB3B26"/><path d="M12 7c0-3 1-4 3-5" />'), hojas: dib('<path d="M4 20C2 8 10 3 21 3c0 12-6 18-17 17z" fill="#4C9E50"/><path d="M4 20L15 9"/>'), pasto: dib('<path d="M3 21c0-7 1-11-1-15 5 3 6 7 6 11 0-7 1-11 4-15 1 5 0 9 1 15 1-5 3-9 8-11-3 5-3 9-3 15z" fill="#A9C24A"/>'),
  pescado: dib('<path d="M2 12c4-8 12-8 16-1l4-4v11l-4-5c-4 7-12 7-16-1z" fill="#6FB4D6"/><path d="M7 11h.01"/>'), carne: dib('<path d="M5 14C2 7 9 2 16 4c6 2 6 10 0 13-4 2-9 2-11-3z" fill="#C4543E"/><circle cx="13" cy="10" r="3" fill="#F6E7D8"/>'), insectos: dib('<ellipse cx="12" cy="14" rx="5" ry="7" fill="#7A4C2C"/><circle cx="12" cy="6" r="3" fill="#3B2618"/><path d="M7 11L3 8M7 15H2M8 19l-4 3M17 11l4-3M17 15h5M16 19l4 3"/>'),
  bano: dib('<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z" fill="#4AAAC8"/>'), calor: dib('<circle cx="12" cy="12" r="5" fill="#F2B632"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2"/>'), humedad: dib('<path d="M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 1 9z" fill="#DCEBF0"/><path d="M8 19v2M12 18v3M16 19v2"/>'), juego: dib('<circle cx="12" cy="12" r="9" fill="#E0402E"/><path d="M3 12c6-4 12-4 18 0M12 3c-4 6-4 12 0 18"/>'),
  contento: dib('<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 3-2 7-10 13z" fill="#D8466B"/>'), duerme: dib('<path d="M15 3a9 9 0 1 0 6 13A8 8 0 0 1 15 3z" fill="#F2D27A"/>'),
};
const GUIA = `<p>La primera vez hay un <b>ejemplo listo</b>: córrelo con «Iniciar» y después cámbialo.</p><ul>${[["mover", "una casilla hacia donde elijas"], ["ir a", "viaja directo a la base o a los corrales"], ["esperar", "deja pasar turnos para que la planta madure (1 segundo es 1 turno)"], ["recoger", "guarda lo que ya está maduro"], ["recargar", "llena semillas y agua, solo en la base"], ["por siempre", "repite lo que pongas debajo, todo el día"]].map(([a, b]) => `<li><b>${a}</b>: ${b}.</li>`).join("")}</ul>`;
const sinArticulo = (n) => n.replace(/^(las?|el) /, "");
const tabla = () => "<table><tr><th>Tienes<th>turnos<th>monedas" + [...mios(CULTIVOS).map((k) => CULTIVOS[k]), ...mios(ANIMALES).map((k) => ANIMALES[k])].map((c) => `<tr><td>${c.da || c.nombre}<td>${c.turnos}<td>${c.valor}`).join("") + "</table>";

/* ---------- Tienda ---------- */
const svg = (d) => `<svg viewBox="0 0 48 32" aria-hidden="true">${d}</svg>`, hoja = (d, c = "#5FA043") => `<path d="${d}" fill="${c}"/>`;
const cara = (c, o = "#FFFAEE") => svg(`<path d="M10 9 24 16 38 9M3 7h14M31 7h14M16 24l-3 5M32 24l3 5"/><rect x="14" y="11" width="20" height="13" rx="6" fill="${c}"/><path d="M20 17h.01M28 17h.01" stroke="${o}"/>`), ojos = '<path d="M20 14h.01M28 14h.01M22 20h4"/>';
const DIBUJO = {
  semillero: cara("#E2792B"), abejorro: cara("#F0B52B", "#3B2618"), nube: cara("#8DB9D3", "#3B2618"), colibri: cara("#2F9A78"), halcon: cara("#39424E"),
  perro: svg('<rect x="14" y="5" width="20" height="22" rx="9" fill="#C88A4E"/><path d="M14 8c-5 0-6 8-3 12M34 8c5 0 6 8 3 12" fill="#7A4A28"/>' + ojos), gato: svg('<path d="M14 14V4l6 4h8l6-4v10c0 8-4 13-10 13s-10-5-10-13z" fill="#A9ADB8"/>' + ojos), llama: svg('<path d="M18 9V2l4 4h4l4-4v7c3 6 1 20-6 20s-9-14-6-20z" fill="#F1E7D2"/>' + ojos),
  tomate: svg('<circle cx="24" cy="18" r="11" fill="#DB3B26"/>' + hoja("M24 9l-7-3 4 6 3-1 3 1 4-6z")), zanahoria: svg('<path d="M17 12h14l-7 18z" fill="#E8772A"/><path d="M24 12V3M24 12l-6-7M24 12l6-7" stroke="#4A8A35"/>'), maiz: svg('<path d="M24 3c6 4 6 18 0 25-6-7-6-21 0-25z" fill="#F2BE2E"/>' + hoja("M24 29c-9 0-11-8-11-14 6 2 10 7 11 14zM24 29c9 0 11-8 11-14-6 2-10 7-11 14z")),
  girasol: svg('<circle cx="24" cy="14" r="11" fill="#F4B81F"/><circle cx="24" cy="14" r="5" fill="#6B4024"/><path d="M24 25v6"/>'), frutilla: svg('<path d="M13 11c0-6 22-6 22 0 0 8-6 15-11 18-5-3-11-10-11-18z" fill="#D9291C"/>' + hoja("M15 8l9 4 9-4-6-5h-6z") + '<path d="M20 17h.01M28 17h.01M24 22h.01" stroke="#FFFAEE"/>'), calabaza: svg('<ellipse cx="24" cy="19" rx="15" ry="10" fill="#E88428"/><path d="M24 9v20M18 10c-4 5-4 13 0 18M30 10c4 5 4 13 0 18M24 9l2-6"/>'),
  P: svg('<path d="M9 19c5-3 8 0 13-2 1-4-1-7 1-10 3-4 10-3 10 3 0 4-2 5-1 9 0 11-20 12-23 0z" fill="#EFE8DA"/><path d="M33 9l7 2-7 3" fill="#E8A22B"/><path d="M28 9h.01"/>'), C: svg('<circle cx="24" cy="17" r="12" fill="#EFA9A4"/><path d="M14 9l-1-6 7 3M34 9l1-6-7 3" fill="#D98C8C"/><ellipse cx="24" cy="20" rx="6" ry="4" fill="#D98C8C"/><path d="M19 13h.01M29 13h.01M22 20h.01M26 20h.01"/>'), L: svg('<path d="M19 9V2l3 4h4l3-4v7c2 4 1 8 0 11v10H19V20c-1-3-2-7 0-11z" fill="#F1E7D2"/><path d="M21 12h.01M27 12h.01M22 17h4"/><path d="M19 24h10" stroke="#CF3B2B"/>'), K: svg('<path d="M18 30c0-9-3-13 1-20l3-8 4 5c6 4 8 8 9 13l-5 3-7-4c0 4 2 7 2 11z" fill="#9A5B32"/><path d="M25 12h.01"/><path d="M19 10c-5 4-5 12-4 20"/>'), A: svg('<ellipse cx="19" cy="9" rx="6" ry="5" fill="#FFFAEE"/><ellipse cx="29" cy="9" rx="6" ry="5" fill="#FFFAEE"/><ellipse cx="24" cy="19" rx="13" ry="8" fill="#F2B632"/><path d="M20 12v14M26 11v16"/><path d="M33 18h.01"/>'),
  faroles: svg('<path d="M24 30V14M19 30h10"/><path d="M18 5h12l-2 9h-8z" fill="#FFD98A"/><path d="M17 5l7-3 7 3"/>'), tractor: svg('<path d="M12 19V7h11v8h15v8H12z" fill="#CF3B2B"/><circle cx="16" cy="23" r="7" fill="#F2B632"/><circle cx="35" cy="25" r="5" fill="#F2B632"/><path d="M32 15V8"/>'),
  G: svg('<path d="M13 20c0-8 9-6 12-9 0-6 9-6 9 0v6c0 12-21 14-21 3z" fill="#F6EEDB"/><path d="M34 11l5 2-5 2" fill="#E8912B"/><path d="M29 11h.01"/><path d="M27 6c1-4 5-3 5 0" fill="#CF3B2B"/>'), O: svg('<path d="M10 17c-3-6 4-10 8-7 3-5 11-4 12 0 6-1 8 6 4 9 0 6-7 7-9 5-4 3-9 2-10-1-4 0-6-3-5-6z" fill="#F6F0E4"/><circle cx="34" cy="14" r="5" fill="#3A322E"/><path d="M17 25v5M27 25v5"/>'), V: svg('<path d="M14 9l-5-3 1 6M34 9l5-3-1 6"/><path d="M14 8h20v12c0 5-4 9-10 9s-10-4-10-9z" fill="#F6F0E4"/><path d="M15 9h7v7h-7z" fill="#4B342A"/><ellipse cx="24" cy="24" rx="8" ry="5" fill="#E8A79A"/><path d="M29 14h.01M21 24h.01M27 24h.01"/>'),
  sandia: svg('<path d="M5 9a19 19 0 0 0 38 0z" fill="#2F7D3A"/><path d="M9 9a15 15 0 0 0 30 0z" fill="#DB3B26"/><path d="M18 14h.01M24 18h.01M30 14h.01"/>'), uva: svg('<circle cx="18" cy="13" r="5" fill="#7A3E93"/><circle cx="28" cy="13" r="5" fill="#7A3E93"/><circle cx="23" cy="19" r="5" fill="#8E52A8"/><circle cx="23" cy="26" r="4" fill="#7A3E93"/><path d="M23 9V3"/>' + hoja("M23 7c5-6 11-4 12-1-4 4-9 4-12 1z")), pina: svg('<ellipse cx="24" cy="21" rx="8" ry="10" fill="#E3A02C"/><path d="M18 16l12 10M30 16L18 26"/>' + hoja("M24 12l-9-8 6 1 3-4 3 4 6-1z")),
  condor: cara("#26282C"), pelicano: cara("#F3ECDF", "#3B2618"), fragata: cara("#8E2436"), cacao: svg('<path d="M24 2v6"/><path d="M24 7c10 4 11 17 0 23-11-6-10-19 0-23z" fill="#D98A2B"/><path d="M24 8v21M19 11c-3 5-3 11 0 16M29 11c3 5 3 11 0 16"/>'), rosa: svg('<path d="M24 18v12"/>' + hoja("M24 27c-7 0-9-4-9-7 5 0 8 3 9 7z") + '<circle cx="24" cy="11" r="9" fill="#D8304F"/><path d="M19 11c0-6 10-6 10 0s-7 5-7 1 4-3 4 0"/>'),
  banano: svg('<path d="M10 6c2 16 14 22 28 17-3 7-28 9-33-14z" fill="#F2C832"/><path d="M10 6L8 2M14 8c4 9 11 13 22 14"/>'), robot: svg('<path d="M24 7V2M14 18h-4M38 18h-4"/><rect x="14" y="7" width="20" height="15" rx="4" fill="#B9C6CE"/><rect x="17" y="23" width="14" height="7" rx="2" fill="#E2792B"/><path d="M20 14h.01M28 14h.01M21 18h6"/>'),
  conejos: svg('<path d="M18 13C13 1 19 0 22 10M30 13c5-12-1-13-4-3" fill="#EFE8DA"/><circle cx="24" cy="19" r="10" fill="#EFE8DA"/><path d="M20 17h.01M28 17h.01M24 21v2"/>'), guacamayos: svg('<path d="M18 5c10-4 17 4 14 12-2 6-7 8-11 13-5-7-9-19-3-25z" fill="#D9342B"/><path d="M27 13c5 3 5 9-3 14z" fill="#2F6FB5"/><path d="M18 7c-6 1-7 6-4 8l5-3z" fill="#F2E3C0"/><path d="M22 9h.01"/>'), venados: svg('<path d="M17 9C9 8 9 3 10 1M31 9c8-1 8-6 7-8M13 6H8M35 6h5"/><path d="M16 9h16l-3 16c-2 5-8 5-10 0z" fill="#A8693A"/><path d="M20 15h.01M28 15h.01M24 25h.01"/>'),
  tortuga: svg('<path d="M8 22c0-18 26-18 26 0z" fill="#7A8A3E"/><path d="M34 20c1-8 9-8 9-3s-4 6-9 5z" fill="#A9B568"/><path d="M39 15h.01M12 22v6M29 22v6M15 15h12"/>'), oso: svg('<circle cx="14" cy="8" r="5" fill="#2E2826"/><circle cx="34" cy="8" r="5" fill="#2E2826"/><circle cx="24" cy="17" r="13" fill="#2E2826"/><circle cx="19" cy="15" r="4.5" fill="#E9D3A4"/><circle cx="29" cy="15" r="4.5" fill="#E9D3A4"/><ellipse cx="24" cy="23" rx="6" ry="4.5" fill="#E9D3A4"/><path d="M19 15h.01M29 15h.01M24 21h.01"/>'),
  bote: svg('<path d="M6 18h36l-6 10H12z" fill="#B98652"/><path d="M24 18V3l12 12H24" fill="#FFFAEE"/>'), puesto: svg('<path d="M8 13v16M40 13v16M8 21h32v8H8z" fill="#B98652"/><path d="M6 13l4-9h28l4 9z" fill="#D8466B"/><path d="M15 4l-2 9M24 4v9M33 4l2 9"/><path d="M15 19h.01M22 19h.01M30 19h.01"/>'), cuy: svg('<path d="M7 22c0-10 10-15 20-13 8 0 14 5 14 11 0 5-5 7-10 7H13c-4 0-6-2-6-5z" fill="#A8622F"/><path d="M29 9c8 0 12 5 12 11 0 5-5 7-10 7z" fill="#F3E9D8"/><path d="M34 16h.01M41 20h.01M27 8c-1-4 4-4 5 0"/>'),
  carreta: svg('<path d="M7 11h28v9H7zM35 16h9" fill="#B98652"/><circle cx="14" cy="24" r="6" fill="#E0A530"/><circle cx="29" cy="24" r="6" fill="#E0A530"/><path d="M11 11a5 5 0 0 1 10 0M21 11a5 5 0 0 1 10 0" fill="#EE8F2E"/>'), focos: svg('<path d="M3 6c12 9 30 9 42 0"/><circle cx="12" cy="17" r="5" fill="#F2B632"/><circle cx="24" cy="20" r="5" fill="#D8466B"/><circle cx="36" cy="17" r="5" fill="#3E86B5"/>'),
  espanta: svg('<path d="M24 31V16M11 19h26"/><circle cx="24" cy="12" r="6" fill="#EBCB9A"/><path d="M14 8h20M18 8l2-6h8l2 6z" fill="#D9AC48"/><path d="M18 18h12v9H18z" fill="#3E7CB0"/>'), banderines: svg('<path d="M3 7c12 8 30 8 42 0"/><path d="M8 10l3 10 4-7zM20 13l4 11 4-11zM33 13l5 7 3-10z" fill="#D8466B"/>'), fuente: svg('<path d="M24 18V6M24 8c-6-4-9 1-9 6M24 8c6-4 9 1 9 6" stroke="#2F86A8"/><path d="M10 19h28l-4 10H14z" fill="#B8B09F"/>'), globo: svg('<path d="M24 2c9 0 13 6 11 11-2 5-6 7-7 10h-8c-1-3-5-5-7-10C11 8 15 2 24 2z" fill="#CF5638"/><path d="M21 23l1 3M27 23l-1 3M20 26h8v5h-8z" fill="#A8713C"/><path d="M24 2v21"/>'),
};
const casita = (c) => svg(`<path d="M10 14v15h28V14z" fill="${c}"/><path d="M6 15L24 3l18 12z" fill="#5A3526"/><path d="M19 29V19h10v10z" fill="#FFFAEE"/>`);
Object.assign(DIBUJO, { explorador: cara("#4E8A4A"), libelula: cara("#2E9BE6"),
  cascada: svg('<path d="M6 30V8l10-5h16l10 5v22z" fill="#8D8578"/><path d="M18 5h12v25H18z" fill="#8FD3EA"/><path d="M22 8v18M26 11v17" stroke="#FFFAEE"/>'), casaArbol: svg('<path d="M21 20h6v11h-6z" fill="#7A5436"/><path d="M12 12h24v9H12z" fill="#D9B679"/><path d="M9 12L24 2l15 10z" fill="#3B7A46"/><path d="M21 21v-6h6v6"/>'),
  mirador: svg('<path d="M15 14l-4 17M33 14l4 17M13 23h22"/><path d="M12 11h24v5H12z" fill="#D9B679"/><path d="M9 9L24 1l15 8z" fill="#C9A24E"/>'), jeep: svg('<path d="M5 14h38v11H5z" fill="#8AA04A"/><path d="M12 14V5h18l5 9" fill="#CFEFF6"/><circle cx="14" cy="25" r="5" fill="#26282C"/><circle cx="35" cy="25" r="5" fill="#26282C"/>'),
  muelle: svg('<path d="M4 25c6-4 10 4 16 0s10 4 16 0 6 1 8 0v6H4z" fill="#4AAAC8"/><path d="M6 13h36v6H6z" fill="#B98652"/><path d="M12 19v9M24 19v9M36 19v9M18 13v6M30 13v6"/>'), canoa: svg('<path d="M3 13c10 8 32 8 42 0-3 15-39 15-42 0z" fill="#A8622F"/><path d="M14 3l18 24" stroke="#D9B679"/>') });
const ESTANTES = { robot: "Robots", fauna: "Animales que puedes traer", decorado: "Adornos", dron: "Drones", cultivo: "Cultivos", animal: "Animales", mascota: "Mascotas", adorno: "Adornos", granero: "Color del granero" };
const barra = (t, v) => `<dt>${t}</dt><dd><i style="width:${Math.round(v * 100)}%"></i></dd>`;
let duda = "", puesto = "";
/* Lo de la granja se abre por unidades; lo de un bioma, al terminar su «Aprende» o al pasarlo. "" si ya está abierto */
const cierreTienda = (c) => { if (!c.bioma) return abierto(c, ganadas()) ? "" : `Pasa la unidad ${c.desde}`; const i = deBioma(c.bioma), l = TODAS[i].lugar; return c.desde ? (pasada(i) ? "" : `Pasa «${l}»`) : guardado.aprendidas.includes(i) ? "" : `Termina «Aprende» de «${l}»`; };
const dibujo = (k, c) => ((FAUNA[k] === c || MAQUINA[k]) && retrato(k)) || DIBUJO[k] || casita(c.color[0]);
function tienda() {
  $("#puestos").innerHTML = [["", "Mi granja"], ...BIOMAS.map((u) => [u.bioma, u.lugar])].map(([b, t]) => `<button data-puesto="${b}" aria-pressed="${b === puesto}">${t}</button>`).join("");
  $("#saldo").textContent = `· ${guardado.monedas} monedas`;
  $("#estantes").innerHTML = Object.entries(TIENDA).filter(([, cosas]) => Object.values(cosas).some((c) => (c.bioma || "") === puesto)).map(([que, cosas]) => `<h3>${ESTANTES[que]}</h3><div class="cartas">${Object.entries(cosas).filter(([, c]) => (c.bioma || "") === puesto).map(([k, c]) => {
    const mia = tiene(cosas, k), falta = c.precio - guardado.monedas, cerrado = cierreTienda(c), pone = que === "adorno" || que === "decorado", usa = pone ? mia && guardado.adornos.includes(k) : que === "robot" ? k === robotDe(c.bioma) : ["dron", "mascota", "granero"].includes(que) && k === elegido(cosas, guardado[que]), fijo = mia && (que === "cultivo" || que === "fauna" || que === "animal");
    const est = !mia ? (cerrado || (falta > 0 ? `${c.precio} · te faltan ${falta}` : duda === k ? `¿Comprar por ${c.precio}?` : `${c.precio} monedas`)) : fijo ? "Ya es tuyo" : pone ? (usa ? "Quitar" : "Poner") : usa ? "En uso" : "Usar";
    const datos = que === "dron" ? `<dl>${barra("veloz", 0.25 / c.mover)}${barra("semillas", c.semillas / 40)}${barra("agua", c.agua / 40)}</dl><span>${c.texto}</span>` : que === "robot" ? `<dl>${barra("veloz", 0.5 / c.mover)}${barra("comida", c.comida / 8)}</dl><span>${c.texto}</span>` : que === "fauna" ? `<span class="ficha">${FICHA[c.come]}${COMIDAS[c.come]} ${FICHA[c.cuida]}${CUIDADOS[c.cuida].nombre}</span><span>foto ${c.valor}${c.noche ? " · de noche" : ""}</span>` : c.turnos ? `<span>${c.da ? `da ${c.da}: ` : ""}${c.valor} monedas en ${c.turnos} turnos</span>` : "";
    return `<button data-que="${que}" data-k="${k}"${fijo || (!mia && (falta > 0 || cerrado)) ? " disabled" : ""} class="${fijo ? "mia" : duda === k ? "duda" : ""}" aria-pressed="${usa}">${dibujo(k, c)}<b>${sinArticulo(c.nombre)}</b>${datos}<span class="est">${est}</span></button>`;
  }).join("")}</div>`).join("");
}
$("#puestos").onclick = (e) => { const b = e.target.closest("[data-puesto]"); if (b) { puesto = b.dataset.puesto; duda = ""; tienda(); } };
$("#bEquipo").onclick = () => { duda = ""; puesto = M.bioma || ""; tienda(); $("#equipo").showModal(); };
/* El primer toque pregunta y el segundo compra: las monedas no se devuelven */
$("#estantes").onclick = (e) => {
  const b = e.target.closest("[data-k]"); if (!b) return; const { que, k } = b.dataset, c = TIENDA[que][k], pone = que === "adorno" || que === "decorado";
  if (!tiene(TIENDA[que], k)) { if (duda !== k) { duda = k; tienda(); return; } guardado.monedas -= c.precio; guardado.compras.push(k); if (pone) guardado.adornos.push(k); }
  else if (pone) guardado.adornos = guardado.adornos.includes(k) ? guardado.adornos.filter((q) => q !== k) : [...guardado.adornos, k];
  duda = ""; if (que === "robot") guardado.robots[c.bioma] = k; else if (!pone && que !== "fauna") guardado[que] = k; guardar(); tienda();
};
$("#equipo").onclose = () => abrir(M.id);
/* Álbum de especies: se llena con las fotos que toma el robot */
let hojaDe = "";
function album() {
  const tengo = guardado.album.filter((k) => FAUNA[k]);
  $("#aCuenta").textContent = `· ${tengo.length} de ${Object.keys(FAUNA).length}`; $("#hojas").innerHTML = BIOMAS.map((u) => `<button data-hoja="${u.bioma}" aria-pressed="${u.bioma === hojaDe}">${u.lugar} ${tengo.filter((k) => FAUNA[k].bioma === u.bioma).length}/12</button>`).join("");
  $("#especies").innerHTML = Object.entries(FAUNA).filter(([, a]) => a.bioma === hojaDe).map(([k, a]) => { const si = tengo.includes(k); return `<figure class="${si ? "" : "falta"}">${retrato(k)}<figcaption><b>${si ? sinArticulo(a.nombre) : "¿Quién es?"}</b><span>${si ? a.dato : "Todavía no tienes su foto."}</span>${si ? `<span>Come ${COMIDAS[a.come]} y necesita ${CUIDADOS[a.cuida].necesita}.${a.noche ? " Despierto de noche." : ""}</span>` : ""}</figcaption></figure>`; }).join("");
}
$("#bAlbum").onclick = () => { hojaDe = M.bioma; album(); $("#album").showModal(); };
$("#hojas").onclick = (e) => { const b = e.target.closest("[data-hoja]"); if (b) { hojaDe = b.dataset.hoja; album(); } };
/* Los consejos llegan con los bloques que ya aprendió */
const consejos = () => [[5, "La tierra recién regada marca 320. Cuando la planta ya maduró o la parcela está vacía, marca 880. Con <b>si</b> el dron no pierde turnos en las que no lo necesitan."], [6, "La noche llega en el turno 110. De noche, con la luz encendida, cada cosecha vale 2 monedas más. De día, la luz encendida quita 1."], [7, "Con más de 30 grados <b>y</b> más de 70 de humedad del aire, el ventilador encendido da 2 monedas más por cosecha. En otro momento quita 1. En tu granja eso pasa entre los turnos 60 y 100."], [8, "El <b>nivel</b> es el agua que le queda al dron: lleno marca 1000 y vacío 0. Con <b>repetir hasta</b> puede trabajar hasta que se le acabe y volver solo a recargar."], [9, `El mercado compra canastas de ${CANASTA} productos y paga ${PREMIO} monedas más. Usa <b>entregar</b> en la base. Si lo intentas con menos, pierdes un turno: lleva la cuenta con una variable.`], [10, "Con <b>mi bloque</b> escribe una vez cómo se trabaja una fila y úsalo con el número que quieras."], [11, "Tienes un <b>segundo dron</b>. Trabaja al mismo tiempo que el primero: carga 12 semillas y 12 de agua, y también recarga en la base. Si le mandas otro mensaje antes de que termine, el primero lo espera."]].filter(([n]) => ganadas() >= n).map(([, t]) => `<p>${t}</p>`).join("");
/* El circuito de cada ejercicio: solo las piezas que usa. Cada cable: [pin del Arduino, color, pin de la pieza, para qué] */
const ROJO = "#D6402B", NEGRO = "#26282C", AMARILLO = "#F0B429", VERDE = "#3E8E4A", AZUL = "#3A72A8";
const alPin = (pin, t) => [[pin, VERDE, "una pata", t], ["GND", NEGRO, "la otra pata", "cierra el circuito"]], unLed = (nombre, color, pin) => ({ nombre: `LED ${nombre} y resistencia de 220 Ω`, color, cables: [[pin, AZUL, "220 Ω → +", "enciende o apaga"], ["GND", NEGRO, "pata corta", "cierra el circuito"]] });
const PIEZAS = {
  boton1: { nombre: "Botón 1", color: "#8E2B17", cables: alPin("4", "avisa si lo presionas") }, boton2: { nombre: "Botón 2", color: "#8E2B17", cables: alPin("5", "avisa si lo presionas") }, inclina: { nombre: "Sensor de inclinación", color: "#3A3230", cables: alPin("6", "avisa si se inclina") },
  obstaculo: { nombre: "Sensor de obstáculos", color: "#2558A6", cables: [["5V", ROJO, "VCC", "le da energía"], ["GND", NEGRO, "GND", "cierra el circuito"], ["7", VERDE, "OUT", "avisa si hay algo cerca"]] },
  perilla: { nombre: "Potenciómetro", color: "#6B4024", cables: [["5V", ROJO, "una punta", "le da energía"], ["A3", AMARILLO, "el centro", "por aquí llega el número"], ["GND", NEGRO, "otra punta", "cierra el circuito"]] },
  rojo: unLed("rojo", "#A83A32", "8"), amarillo: unLed("amarillo", "#B8862B", "9"), verde: unLed("verde", "#2F7A45", "10"), pito: { nombre: "Zumbador", color: "#26282C", cables: [["12", AZUL, "+", "por aquí suena"], ["GND", NEGRO, "−", "cierra el circuito"]] },
  suelo: { nombre: "Sensor de humedad", color: "#2558A6", cables: [["5V", ROJO, "VCC", "le da energía"], ["GND", NEGRO, "GND", "cierra el circuito"], ["A0", AMARILLO, "AO", "por aquí llega el número"]] },
  ldr: { nombre: "LDR y resistencia de 10 kΩ", color: "#8A5A35", cables: [["5V", ROJO, "LDR", "una pata del LDR"], ["A1", AMARILLO, "unión", "donde se juntan el LDR y la resistencia"], ["GND", NEGRO, "10 kΩ", "la otra pata de la resistencia"]] },
  dht: { nombre: "Sensor DHT11", color: "#2F86A8", cables: [["5V", ROJO, "VCC", "le da energía"], ["2", VERDE, "DATA", "manda los dos números"], ["GND", NEGRO, "GND", "cierra el circuito"]] },
  luz: { nombre: "LED y resistencia de 220 Ω", color: "#B8862B", cables: [["8", AZUL, "220 Ω → +", "enciende o apaga"], ["GND", NEGRO, "pata corta", "cierra el circuito"]] },
  nivel: { nombre: "Sensor de nivel de agua", color: "#A83A32", cables: [["5V", ROJO, "+", "le da energía"], ["GND", NEGRO, "−", "cierra el circuito"], ["A2", AMARILLO, "S", "por aquí llega el número"]] },
  lluvia: { nombre: "Sensor de lluvia (simulado)", color: "#6E6A62", cables: [["A3", AMARILLO, "S", "no viene en tu kit: prueba con el potenciómetro en su lugar"]] },
  servo: { nombre: "Servo del techo (simulado)", color: "#6E6A62", cables: [["A4", AZUL, "señal", "no viene en tu kit: solo existe en el juego"]] },
  zumbador: { nombre: "Zumbador", color: "#26282C", cables: [["13", AZUL, "+", "pita cada vez que sale un mensaje"], ["GND", NEGRO, "−", "cierra el circuito"]] },
  sonido: { nombre: "Sensor de sonido", color: "#A83A32", cables: [["5V", ROJO, "+", "le da energía"], ["GND", NEGRO, "G", "cierra el circuito"], ["A5", AMARILLO, "AO", "por aquí llega el número"]] },
  humo: { nombre: "Sensor de humo (simulado)", color: "#6E6A62", cables: [["A3", AMARILLO, "AO", "no viene en tu kit: prueba con el potenciómetro en su lugar"]] },
  otro: { nombre: "Otro Arduino (compañero)", color: "#1C7A96", cables: [["1", VERDE, "pin 0", "por aquí salen los mensajes. Desconéctalo para subir el programa"], ["0", AMARILLO, "pin 1", "por aquí llega la respuesta. Desconéctalo para subir el programa"], ["GND", NEGRO, "GND", "los dos comparten la tierra"]] },
  bomba: { nombre: "Bomba (simulada)", color: "#6E6A62", cables: [["10", AZUL, "señal", "no viene en tu kit: puedes poner un LED en su lugar"]] },
  display: { nombre: "Display de 7 segmentos", color: "#3A3230", cables: [...["3", "4", "5", "6", "7", "11", "12"].map((n, i) => [n, VERDE, `220 Ω → ${"abcdefg"[i]}`, `segmento ${"abcdefg"[i]}`]), ["GND", NEGRO, "común", "cátodo común: cierra el circuito"]] },
  ventilador: { nombre: "Ventilador (simulado)", color: "#6E6A62", cables: [["9", AZUL, "señal", "no viene en tu kit: puedes poner un LED en su lugar"]] },
};
const piezasDe = () => M.kit ? piezasKit().map((k) => PIEZAS[k]) : [...new Set([...sensoresDe(M).map((k) => SENSORES[k].pieza), ...aparatos().map(([k]) => k), M.bloques.includes("bombear") && "bomba", M.bloques.includes("cerrar") && "servo", M.bloques.includes("enviar") && !M.taller && "zumbador", M.bloques.includes("enviar") && "otro", M.bloques.includes("mostrar") && "display", suena(M) && "pito", ...Object.keys(M.toca || {}), M.gira && "perilla"])].filter(Boolean).map((k) => PIEZAS[k]);
/* El plano de una placa con sus piezas y la lista de cables */
function plano(ps, arma) {
  const pines = ["5V", "GND", "A0", "A1", "A2", "A3", "A4", "A5", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13"].filter((q) => ps.some((p) => p.cables.some((c) => c[0] === q)));
  let y = 8; const yPin = (q) => 74 + pines.indexOf(q) * 34, dibujo = ps.map((p) => { const y0 = y, h = 34 + p.cables.length * 27; y += h + 16; return p.cables.map(([a, c, b], i) => `<path d="M212 ${yPin(a)}C300 ${yPin(a)} 310 ${y0 + 42 + i * 27} 392 ${y0 + 42 + i * 27}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join("") + `<rect x="384" y="${y0}" width="248" height="${h}" rx="9" fill="${p.color}"/><text x="396" y="${y0 + 21}" fill="#fff" font-size="17" font-weight="700">${p.nombre}</text>` + p.cables.map(([, c, b], i) => `<circle cx="394" cy="${y0 + 42 + i * 27}" r="7" fill="${c}" stroke="#fff" stroke-width="2"/><text x="410" y="${y0 + 48 + i * 27}" fill="#fff" font-size="16">${b}</text>`).join(""); }).join(""), alto = Math.max(y, 100 + pines.length * 34);
  return `<svg viewBox="0 0 640 ${alto}" role="img" aria-label="Arduino UNO conectado a: ${ps.map((p) => p.nombre).join(", ")}"><rect x="12" y="16" width="210" height="${68 + pines.length * 34}" rx="12" fill="#1C7A96"/><rect x="0" y="34" width="52" height="42" rx="3" fill="#B9BEC4"/><text x="64" y="44" fill="#fff" font-size="19">Arduino UNO</text>${pines.map((q) => `<rect x="196" y="${yPin(q) - 11}" width="22" height="22" rx="3" fill="#26282C"/><text x="188" y="${yPin(q) + 6}" fill="#fff" font-size="17" text-anchor="end">${/^\d+$/.test(q) ? "pin " + q : q}</text>`).join("")}${dibujo}</svg>${arma ? ps.map((p) => `<h3>${p.nombre}</h3>${p.cables.map(([a, , b, t]) => `<label><input type="checkbox"> <b>${a} → ${b}</b> ${t}</label>`).join("")}`).join("") : `<ul>${ps.map((p) => `<li><b>${p.nombre}</b>: ${p.cables.map(([a, , b, t]) => `${a} → ${b} (${t})`).join("; ")}.</li>`).join("")}</ul>`}`;
}
/* Con dos Arduinos: en el primero, lo que siente; en el segundo, lo que actúa. El plano de «otro» es el mismo cable visto desde cada lado */
const repartidas = () => { const l = piezasDe(), siente = [PIEZAS.boton1, PIEZAS.boton2, PIEZAS.perilla, PIEZAS.ldr], otro = PIEZAS.otro; return [l.filter((p) => siente.includes(p) || p === otro), l.filter((p) => !siente.includes(p))]; };
function verCircuito(arma) {
  $("#planos").innerHTML = M.equipo ? repartidas().map((ps, i) => `<h3>Arduino ${i + 1}</h3>${plano(ps, arma)}`).join("") : plano(piezasDe(), arma);
  $("#cTit").textContent = arma ? "Ahora lo armas tú" : "El circuito ya está armado"; $("#cTxt").textContent = arma ? "Con la placa desconectada, arma este circuito en el protoboard de tu Banco de Arduino o con tu kit. Marca cada cable cuando lo pongas. El juego funciona igual si todavía no lo armas." : "En el juego ya está conectado y solo programas. Para verlo en la vida real, toca «Mi placa».";
  $("#circuito").showModal(); $("#circuito").scrollTop = 0;
}
$("#verCircuito").onclick = () => verCircuito(M.unidad > 6 && !M.taller);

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
