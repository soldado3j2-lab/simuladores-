import { ROBOTS, Planta, limpiarProg, limpiarCables, codigoDe, dice, M } from "./planta.js";
import { MISIONES } from "./misiones.js"; import { crearMundo, COLOR } from "./mundo.js"; import { crearEditor, lugares } from "./editor.js"; import { crearSonido } from "./sonido.js";
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), copia = (x) => JSON.parse(JSON.stringify(x)), CLAVE = "planta-robots", son = crearSonido();
/* ---------- Lo guardado en esta computadora ---------- */
let G = { hechas: {}, trabajo: {}, tiempo: {} }; try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && typeof g === "object") for (const k in G) if (g[k] && typeof g[k] === "object") G[k] = g[k]; } catch { /* empieza de cero */ }
const grabar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(G)); } catch { /* sin guardar */ } };
let mi = null, progs = {}, cables = [], p = null, robot = "banda", ver = "banda", anda = false, vel = 1, sobra = 0, mapa = {}, hist = [], toma = 0, vistas = 0, nPista = 0, parado = false, antes = {};
const decir = (t) => { const a = $("#aviso"); a.textContent = t; a.classList.add("si"); clearTimeout(decir.t); decir.t = setTimeout(() => a.classList.remove("si"), 3200); };

const lienzo = document.createElement("canvas"); lienzo.setAttribute("aria-label", "La planta en 3D: una banda y un brazo"); let mundo = null; try { mundo = crearMundo(lienzo, (r) => { if (mi?.robots.includes(r)) mostrar(r); }); } catch { /* sin 3D: el resto sigue funcionando */ }
const ed = crearEditor({ avisar: decir, alCambiar: (r, q) => { progs[r] = q; guardarTrabajo(); alistar(); codigo(); } });
function guardarTrabajo() { G.trabajo[mi.id] = { progs: copia(progs), cables: copia(cables) }; grabar(); }

/* ---------- Inicio ---------- */
const sigue = () => MISIONES.find((m) => !G.hechas[m.id]) || MISIONES.at(-1);
function inicio() {
  anda = false; son.motores(0, 0); mi = null; document.body.dataset.ver = "inicio"; $("#inicio").hidden = false; $("#juego").hidden = true; $("#aMisiones").hidden = true; $("#titulo").textContent = "Planta de Robots"; const s = sigue();
  $("#misiones").innerHTML = MISIONES.map((m) => `<li><button data-m="${m.id}" class="${G.hechas[m.id] ? "hecha" : ""}${m === s ? " toca" : ""}"><b>${m.nombre}</b><span>${m.aprende}</span><i>${G.hechas[m.id] ? "Lista" : m === s ? "Sigue esta" : ""}</i></button></li>`).join(""); $("#seguir").textContent = Object.keys(G.hechas).length ? `Seguir: ${s.nombre}` : "Empezar";
  const m = { ...MISIONES[2], puesta: true }; p = new Planta(m, {}, [{ de: "banda.s1", a: "brazo.e1" }, { de: "brazo.s1", a: "banda.e1" }]); Object.assign(p, { giro: 38, alt: 1, pinza: 0 }); p.piezas.unshift({ x: -2.6, y: 0, e: "banda", n: 9, peso: 0.2 }); p.sal.banda.luz = p.sal.banda.s1 = 1; mundo?.usar(p); mundo?.poner($("#cartel"), true); scrollTo(0, 0);
}
/* ---------- Abrir una misión ---------- */
function abrir(id, nuevo = false) {
  mi = MISIONES.find((m) => m.id === id) || MISIONES[0]; const g = nuevo ? null : G.trabajo[mi.id] || (mi.de && G.hechas[mi.de] && G.trabajo[mi.de]) || null; progs = {}; for (const r of mi.robots) progs[r] = limpiarProg(g?.progs?.[r] || mi.da[r], r); cables = limpiarCables(g ? g.cables : mi.cables);
  document.body.dataset.ver = "juego"; document.body.dataset.uno = mi.robots.length === 1 ? "si" : ""; $("#inicio").hidden = true; $("#juego").hidden = false; $("#aMisiones").hidden = false; $("#titulo").textContent = mi.nombre; $("#que").textContent = mi.que; $("#aprende").textContent = mi.aprende; nPista = 0; $("#texPista").hidden = true; $("#pista").textContent = "Pista";
  mundo?.poner($("#escena"), false); $("#pest").innerHTML = [...mi.robots.map((r) => [r, ROBOTS[r].nombre]), ...(mi.robots.length > 1 ? [["cables", "Cables"]] : []), ["codigo", "Código"], ["senales", "Señales"]].map(([k, t]) => `<button role="tab" data-v="${k}" style="--r:${COLOR[k] || "#24272B"}">${t}</button>`).join("");
  robot = mi.robots[0]; armarSenales(); alistar(); mostrar(robot); scrollTo(0, 0);
}
function mostrar(v) {
  const cambia = ROBOTS[v] && (v !== robot || !$("#programa").children.length || mostrar.mi !== mi); ver = v; if (ROBOTS[v]) robot = v; if (cambia) { ed.abrir(robot, progs[robot], mi.bl); mostrar.mi = mi; } document.body.dataset.panel = v; $("#editor").hidden = !ROBOTS[v]; $("#cables").hidden = v !== "cables"; $("#codigo").hidden = v !== "codigo"; $("#editor").style.setProperty("--r", COLOR[robot]);
  for (const b of $("#pest").children) b.setAttribute("aria-selected", b.dataset.v === v); if (v === "cables") placas(); codigo(); if (p) ed.correr(anda || p.t ? mapa[robot]?.get(p.est[robot]?.b) || null : null);
}
const CPP = (t) => esc(t).replace(/(\/\/.*)$/gm, "<i>$1</i>").replace(/\b(const|int|void|if|else|while|for)\b/g, "<b>$1</b>"); function codigo() { $("#deQuien").textContent = `Esto es lo que va en el Arduino del robot «${ROBOTS[robot].nombre}». Cambia solo cuando mueves los bloques.`; $("#cpp").innerHTML = CPP(codigoDe(robot, limpiarProg(progs[robot], robot))); }

/* ---------- Correr ---------- */
function alistar() { anda = false; parado = false; sobra = 0; hist = []; toma = 0; vistas = 0; antes = {}; p = new Planta(mi, progs, cables); mapa = Object.fromEntries(mi.robots.map((r) => [r, lugares(p.prog[r])])); mundo?.usar(p); son.motores(0, 0); $("#premio").hidden = true; alarma(""); ed.correr(null); botones(); senales(); }
function alarma(tipo, t = "") { const a = $("#alarma"); a.className = tipo; a.textContent = t; }
function botones() { const f = p.fin || parado; $("#iniciar").textContent = f ? "Otra vez" : anda ? "Pausar" : p.t ? "Seguir" : "Iniciar"; $("#iniciar").classList.toggle("pausa", anda); $("#reiniciar").disabled = !p.t; $("#parada").disabled = !anda; $("#veloz b").textContent = `×${String(vel).replace(".", ",")}`; }
function acabar() {
  anda = false; son.motores(0, 0); botones(); if (p.fin === "falla") { son.falla(); return alarma("falla", p.nota); } son.gana(); alarma(""); const primera = !G.hechas[mi.id]; G.hechas[mi.id] = 1; const mejor = G.tiempo[mi.id]; if (!(mejor <= p.t)) G.tiempo[mi.id] = Math.round(p.t * 10) / 10; guardarTrabajo(); const i = MISIONES.indexOf(mi), otra = MISIONES[i + 1];
  $("#premio").innerHTML = `<h3>${primera ? "¡Funciona!" : "¡Otra vez funciona!"}</h3><p>${esc(p.nota)}</p>${mejor ? `<p>Tu mejor tiempo: ${String(G.tiempo[mi.id]).replace(".", ",")} s</p>` : ""}<div>${otra ? `<button class="grande" data-m="${otra.id}">Siguiente: ${otra.nombre}</button>` : ""}<button data-cierra>Quedarme aquí</button></div>`; $("#premio").hidden = false; $("#premio .grande")?.focus({ preventScroll: true });
}
function avanzar(dt) {
  sobra += Math.min(dt, 0.1) * vel; while (sobra >= M.DT && !p.fin) { p.paso(); sobra -= M.DT; if ((toma += M.DT) >= 0.1) { toma -= 0.1; hist.push(foto()); if (hist.length > 200) hist.shift(); } }
  for (; vistas < p.alarmas.length; vistas++) { const a = p.alarmas[vistas]; if (a.tipo === "falla") continue; alarma(a.tipo, a.texto); if (a.tipo === "bien") son.bien(); }
  const A = p.sal.brazo, av = Object.values(p.sal).map((s) => `${s.s1}${s.s2}`).join(""); if (antes.av !== undefined && av !== antes.av && av.includes("1")) son.aviso(); if (A && antes.pz !== undefined && antes.pz !== A.pinza) son.pinza(); son.motores(p.v / M.vb, !!A && !p.lee("brazo", "quieto")); antes = { av, pz: A?.pinza }; if (p.fin) acabar();
}
$("#iniciar").onclick = () => { if (p.fin || parado) alistar(); anda = !anda; if (!anda) son.motores(0, 0); $("#premio").hidden = true; botones(); }; $("#reiniciar").onclick = alistar; $("#veloz").onclick = () => { vel = vel === 1 ? 2 : vel === 2 ? 4 : vel === 4 ? 0.5 : 1; botones(); };
$("#parada").onclick = () => { if (!anda) return; anda = false; parado = true; son.motores(0, 0); son.falla(); alarma("falla", "Parada de emergencia: se cortó la energía de los motores. Revisa la planta y pulsa «Otra vez»."); botones(); };

/* ---------- Señales: qué entrada o salida está encendida ahora, y cómo cambió en los últimos 20 segundos ---------- */
const filas = (r) => [...Object.entries(ROBOTS[r].ent).map(([k, q]) => [k, q, "e"]), ...Object.entries(ROBOTS[r].sal).map(([k, q]) => [k, q, "s"])], foto = () => Object.fromEntries(mi.robots.map((r) => [r, Object.fromEntries(filas(r).map(([k, , t]) => [k, t === "e" ? p.lee(r, k) : p.sal[r][k]]))]));
function armarSenales() { $("#senales").innerHTML = mi.robots.map((r) => `<article style="--r:${COLOR[r]}" data-r="${r}"><header><h3>${ROBOTS[r].nombre}</h3><p class="paso"></p><span class="cta"></span></header><div class="tabla"><div class="col">${["e", "s"].map((t) => `<div class="gr"><h4>${t === "e" ? "Entradas" : "Salidas"}</h4>${filas(r).filter((f) => f[2] === t).map(([k, q]) => `<p data-k="${k}"><i></i><b>${q[0]}</b><span>${q[1]}</span></p>`).join("")}</div>`).join("")}</div><canvas aria-hidden="true"></canvas></div></article>`).join(""); }
function senales() {
  const f = foto(); for (const art of $("#senales").children) {
    const r = art.dataset.r, e = p.est[r], F = filas(r); for (const el of art.querySelectorAll("[data-k]")) el.classList.toggle("on", !!f[r][el.dataset.k]); const b = e.b, t = !p.t && !anda ? "Detenido" : !b ? "Sin programa que hacer" : b.t === "espera" ? `Esperando ${Math.max(0, e.timer).toFixed(1).replace(".", ",")} s` : dice(r, b) || "Trabajando"; const q = art.querySelector(".paso"); if (q.textContent !== t) q.textContent = t; q.classList.toggle("quieta", b?.t === "hasta" && p.t > 0); art.querySelector(".cta").textContent = mi.libre ? `Contador ${e.cuenta}` : "";
    const c = art.querySelector("canvas"), w = c.clientWidth, h = c.clientHeight; if (!w || !h) continue; const d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    x.strokeStyle = "#E3DFD5"; x.lineWidth = 1; x.beginPath(); for (let s = 0; s <= 20; s += 5) { const X = Math.round((w - 1) * (s / 20)) + 0.5; x.moveTo(X, 0); x.lineTo(X, h); } x.stroke(); const top = c.getBoundingClientRect().top;
    for (const [k] of F) { const R = art.querySelector(`[data-k="${k}"]`).getBoundingClientRect(), y0 = R.top - top, a = y0 + 5, z = y0 + R.height - 5, on = f[r][k]; x.strokeStyle = on ? COLOR[r] : "#8A8F94"; x.lineWidth = 2; x.beginPath(); hist.forEach((q, i) => { const X = ((200 - hist.length + i) / 200) * w, Y = q[r][k] ? a : z, v = i && hist[i - 1][r][k] !== q[r][k]; if (!i) x.moveTo(X, Y); else { if (v) x.lineTo(X, q[r][k] ? z : a); x.lineTo(X, Y); } }); x.stroke(); }
  }
  $("#reloj").textContent = `${p.t.toFixed(1).replace(".", ",")} s${mi.meta ? "" : ` · ${p.entregadas} de ${mi.piezas}`}`;
}

/* ---------- Cables ---------- */
let desde = null, tira = null; const nom = (t) => { const [r, k] = t.split("."); return `${ROBOTS[r].nombre}, ${(ROBOTS[r].ent[k] || ROBOTS[r].sal[k])[1]}`; };
function placas() {
  const [A, B] = mi.robots, borne = (r, k) => { const q = ROBOTS[r].sal[k] || ROBOTS[r].ent[k], id = `${r}.${k}`; return `<button data-t="${id}" class="borne ${k[0]}${desde === id ? " elegido" : ""}"><i></i><b>${q[0]}</b><span>${q[1]}</span></button>`; };
  $("#placas").innerHTML = `${[[A, ["s1", "s2", "e1", "e2"]], [B, ["e1", "e2", "s1", "s2"]]].map(([r, L]) => `<div class="placa" style="--r:${COLOR[r]}"><h3>${ROBOTS[r].nombre}</h3>${L.map((k) => borne(r, k)).join("")}</div>`).join("")}<svg aria-hidden="true"></svg>`;
  $("#puestos").innerHTML = cables.length ? cables.map((c, i) => `<li><span>${nom(c.de)} → ${nom(c.a)}</span><button data-q="${i}">Quitar</button></li>`).join("") : "<li>Todavía no hay cables. Sin cables, ningún robot se entera de lo que hace el otro.</li>"; hilos();
}
const punta = (t) => { const s = $("#placas").getBoundingClientRect(), b = $(`#placas [data-t="${t}"]`).getBoundingClientRect(), izq = t.split(".")[0] === mi.robots[0]; return [(izq ? b.right - 9 : b.left + 9) - s.left, b.top + b.height / 2 - s.top]; }, curva = ([a, b], [c, d]) => `M${a} ${b}C${a + (c > a ? 40 : -40)} ${b} ${c + (c > a ? -40 : 40)} ${d} ${c} ${d}`;
function hilos() { const s = $("#placas svg"); if (!s || $("#cables").hidden) return; s.innerHTML = cables.map((c) => { const [r, k] = c.de.split("."), on = p.sal[r]?.[k]; return `<path class="hilo${on ? " on" : ""}" d="${curva(punta(c.de), punta(c.a))}" stroke="${COLOR[r]}"/>`; }).join("") + (tira ? `<path class="hilo suelto" d="${curva(punta(tira.t), tira.xy)}" stroke="#24272B"/>` : ""); for (const b of document.querySelectorAll("#placas .borne")) { const [r, k] = b.dataset.t.split("."); b.classList.toggle("on", !!(k[0] === "e" ? p.lee(r, k) : p.sal[r][k])); } }
function unir(a, b) { const [s, e] = a.split(".")[1][0] === "s" ? [a, b] : [b, a], [r1, k1] = s.split("."), [r2, k2] = e.split("."); desde = null; if (k1[0] !== "s" || k2[0] !== "e") decir("Un cable va de un aviso que se envía a uno que llega."); else if (r1 === r2) decir("El cable tiene que llegar al otro robot."); else { cables = limpiarCables([...cables.filter((c) => c.a !== e), { de: s, a: e }]); guardarTrabajo(); alistar(); } placas(); }
let tira0 = null; const P = $("#placas"); P.addEventListener("pointerdown", (e) => { const b = e.target.closest(".borne"); if (b) tira0 = { t: b.dataset.t, x: e.clientX, y: e.clientY }; });
addEventListener("pointermove", (e) => { if (!tira0) return; if (!tira && Math.hypot(e.clientX - tira0.x, e.clientY - tira0.y) < 8) return; const s = P.getBoundingClientRect(); tira = { t: tira0.t, xy: [e.clientX - s.left, e.clientY - s.top] }; hilos(); });
const suelta = (e) => { if (!tira0) return; const t = tira0.t, fue = tira; tira0 = tira = null; if (!fue) return; const b = e.type === "pointerup" && document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".borne"); suelta.ya = true; setTimeout(() => (suelta.ya = false)); if (b && b.dataset.t !== t) unir(t, b.dataset.t); else hilos(); }; addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta);
P.addEventListener("click", (e) => { const b = e.target.closest(".borne"); if (!b || suelta.ya) return; const t = b.dataset.t; if (!desde) desde = t; else if (desde === t) desde = null; else return unir(desde, t); placas(); $(`#placas [data-t="${t}"]`).focus(); });
$("#puestos").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (!b) return; cables.splice(+b.dataset.q, 1); guardarTrabajo(); alistar(); placas(); });

/* ---------- Botones ---------- */
for (const c of ["#misiones", "#premio"]) $(c).addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (b) abrir(b.dataset.m); else if (e.target.closest("[data-cierra]")) $("#premio").hidden = true; });
$("#seguir").onclick = () => abrir(sigue().id); $("#aMisiones").onclick = inicio; $("#pest").onclick = (e) => { const b = e.target.closest("[data-v]"); if (b) mostrar(b.dataset.v); };
$("#pista").onclick = () => { const L = mi.pistas; $("#texPista").textContent = L[nPista % L.length]; $("#texPista").hidden = false; nPista++; $("#pista").textContent = L.length > 1 ? `Otra pista (${((nPista - 1) % L.length) + 1} de ${L.length})` : "Pista"; };
$("#deCero").onclick = () => { const b = $("#deCero"); if (b.dataset.s) { delete b.dataset.s; b.textContent = "De nuevo"; delete G.trabajo[mi.id]; grabar(); mostrar.mi = null; return abrir(mi.id, true); } b.dataset.s = 1; b.textContent = "¿Borrar todo?"; setTimeout(() => { delete b.dataset.s; b.textContent = "De nuevo"; }, 3000); };
const pSon = () => { $("#sonido").setAttribute("aria-pressed", son.si); $("#sonido").textContent = son.si ? "Sonido" : "Sin sonido"; }; $("#sonido").onclick = () => { son.cambiar(); pSon(); }; pSon(); addEventListener("resize", () => { if (mi) { senales(); hilos(); } });

let ult = performance.now(), cu = 0; function cuadro(t) { const dt = Math.min(0.1, (t - ult) / 1000); ult = t; if (mi && anda) { avanzar(dt); ed.correr(ROBOTS[ver] ? mapa[robot].get(p.est[robot].b) || null : null); if (++cu % 3 === 0 || p.fin) { senales(); hilos(); } } mundo?.dibujar(dt); requestAnimationFrame(cuadro); }
inicio(); requestAnimationFrame(cuadro); if (!mundo) decir("Este navegador no puede mostrar la planta en 3D. Mira las señales.");
/* Para las pruebas */
window.PLANTA = { abrir, inicio, mostrar, poner(q, c) { for (const r in q) progs[r] = limpiarProg(q[r], r); cables = limpiarCables(c); guardarTrabajo(); alistar(); mostrar.mi = null; mostrar(ver); }, get p() { return p; }, get progs() { return progs; }, get cables() { return cables; }, MISIONES };
