"use strict";
/* La aplicación: qué pantalla se ve, el robot del estudiante, el 3D, las carreras y las misiones. */
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), coma = (n, d = 1) => n.toFixed(d).replace(".", ",");
const TOPE_OTROS = 12, CLAVE = "tallerRobots_v1", VERSION = 3; /* al cambiar las piezas o la física sube VERSION: el robot se conserva y los récords viejos se borran */
/* Robots de ejemplo: cada uno gana en una pista distinta (lo comprueba tests/probar_taller.js) */
const EJEMPLOS_R = [
  { nombre: "Rayo", color: "#E08A00", color2: "#2B2F3A", chasis: "ancho", ruedas: "finas", motores: "rapidos", bateria: "litio", apoyo: "bola", cara: "visor", arriba: "aleron", sensores: 2, separacion: 5, avance: 11, programa: "basico", giro: "cerrado", recta: 255, curva: 255 },
  { nombre: "Culebra", color: "#23A455", color2: "#F5C518", chasis: "largo", ruedas: "finas", motores: "medios", bateria: "litio", apoyo: "bola", cara: "sapo", arriba: "bandera", sensores: 3, separacion: 4, avance: 11, programa: "memoria", giro: "cerrado", recta: 255, curva: 255 },
  { nombre: "Pulga", color: "#7A3FC2", color2: "#E2559A", chasis: "compacto", ruedas: "medianas", motores: "fuertes", bateria: "litio", apoyo: "giratoria", cara: "antenas", material: "pintado", sensores: 3, separacion: 3, avance: 13, programa: "memoria", giro: "cerrado", recta: 255, curva: 255 },
  { nombre: "Oso", color: "#2E6FCE", color2: "#F2F2EE", chasis: "cuatro", ruedas: "grandes", motores: "fuertes", bateria: "pilas", cara: "monstruo", arriba: "jaula", sensores: 2, separacion: 4, avance: 15, programa: "basico", giro: "trompo", recta: 255, curva: 240 },
].map(limpiarRobot);
/* El robot del estudiante siempre tiene sus programas y sus cables, aunque estén vacíos */
const limpiarMio = (r) => { const q = limpiarRobot(r); q.prog = q.prog || limpiarProg({}); q.sumo = q.sumo || limpiarProg({}); q.lab = q.lab || limpiarProg({}); if (!q.ench) q.cables = q.cables || []; return q; };
/* El propio lleva la placa de sensores: uno guardado antes, con todos sus cables, conserva los pines de sus sensores */
const limpiarPropio = (r) => { const q = limpiarMio(r); return q.ench ? q : limpiarMio({ ...q, ench: enchDeCables(q) }); };
/* av: misiones hechas, programas de las misiones que llevan el suyo y cables del robot dañado */
let mio = limpiarPropio({}), mejores = {}, av = limpiarAvance(), otros = [], clave = CLAVE, tCambio = 0, tRobot = 0, robotVisto = ""; /* otros: robots recibidos; clave: dónde se guarda (la de esta PC o la del grupo que entró, 66-cuentas.js); tCambio y tRobot: cuándo cambió algo y cuándo cambió el robot */
function limpiarAvance(a) { a = a && typeof a === "object" ? a : {}; const q = { hechas: [], prog: {}, ench: a.ench && typeof a.ench === "object" ? limpiarEnch(a.ench, { sensores: 3 }) : null, sumo: RIVALES_S.map((r) => r.nombre).filter((n) => Array.isArray(a.sumo) && a.sumo.includes(n)), sup: PRUEBAS_C.map((p) => p.id).filter((k) => Array.isArray(a.sup) && a.sup.includes(k)) /* pruebas superadas de «Más robots» */ }; for (const m of MISIONES) { if (Array.isArray(a.hechas) && a.hechas.includes(m.id)) q.hechas.push(m.id); if (m.prog === "aparte" && a.prog && a.prog[m.id]) q.prog[m.id] = limpiarProg(a.prog[m.id]); }
  for (const p of PRUEBAS_C) if (a.prog && a.prog[p.id]) q.prog[p.id] = limpiarProg(a.prog[p.id]); for (const k of suyasL(a.prog)) q.prog[k] = limpiarProg({ ...a.prog[k], rob: "libre" });
  if (a.prog && a.prog.c_estilo) q.prog.c_estilo = limpiaE(a.prog.c_estilo); /* «Más robots»: programas y estilo viajan con la cuenta */
  /* Aprende: lo contestado y ganado, y el programa y los cables de cada ejercicio */
  q.apr = limpiarApr(a.apr); q.cabs = {}; for (const e of EJERCICIOS) { if (e.prog === "aparte" && a.prog && a.prog[e.id]) q.prog[e.id] = limpiarProg(a.prog[e.id]); if (!e.cabFijo && a.cabs && Array.isArray(a.cabs[e.id])) q.cabs[e.id] = limpiarCables(a.cabs[e.id], e.robot.sensores, "l298", e.robot.dist); } return q; }
/* Pone en uso un robot con su avance; lo que falta o está dañado queda como de fábrica */
function ponDatos(d) {
  d = d && typeof d === "object" ? d : {}; mio = limpiarPropio(d.robot); av = limpiarAvance(d.av); otros = Array.isArray(d.otros) ? d.otros.slice(0, TOPE_OTROS).map(limpiarMio) : []; mejores = {}; if (d.v === VERSION) for (const k in PISTAS) if (d.mejores && d.mejores[k] > 0) mejores[k] = Number(d.mejores[k]);
  tCambio = Number(d.t) || 0; tRobot = Number(d.tr) || 0; robotVisto = JSON.stringify(mio);
}
const leeDatos = (k) => { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; /* sin almacenamiento o dañado: se empieza con el robot de fábrica */ } };
ponDatos(leeDatos(clave));
const datosAct = () => ({ v: VERSION, robot: mio, mejores, av, t: tCambio, tr: tRobot }), escribe = () => { try { localStorage.setItem(clave, JSON.stringify({ ...datosAct(), otros })); } catch (e) { /* bloqueado: vale solo en esta sesión */ } };
const guardar = () => { const j = JSON.stringify(mio); tCambio = Date.now(); if (j !== robotVisto) { robotVisto = j; tRobot = tCambio; } escribe(); alGuardar(); };

let mis = null, pantalla = "inicio", ver = 0, idPista = "ovalo", idLab = "lab1", quienes = [true, true, true, true, true, ...otros.map(() => false)], quienesL = [true, true, true, ...otros.map(() => false)], modo = "carrera", slot = "prog", practica = "s_borde", com = null, duelo = [0, 0], entre = 0, pest = "ver", sep = 0, camara = "arriba", mundo = null, corredores = [], corriendo = false, espera = 0, acum = 0, hubo = false, girando = true;
const todos = () => [mio, ...EJEMPLOS_R, ...otros], esLab = () => modo === "laberinto" && !enT;
/* Quiénes pueden correr y quiénes están marcados: en el laberinto los de ejemplo son otros */
const candidatos = () => (esLab() ? [mio, ...EJEMPLOS_L, ...otros] : todos()), marcados = () => (esLab() ? quienesL : quienes), nEj = () => (esLab() ? EJEMPLOS_L : EJEMPLOS_R).length, enPista = () => (enT ? corrT() : candidatos().filter((_, i) => marcados()[i]));
/* Cada robot tiene tres programas: «prog» para seguir la línea, «lab» para el laberinto y «sumo» para el tablero. En una misión manda la misión; si no, el que se eligió en Programar */
const cual = () => (mis ? (["sumo", "lab"].includes(mis.prog) ? mis.prog : "prog") : slot);

/* ---------- El robot con el que se trabaja: el del estudiante, o el de la misión ---------- */
const progAct = () => (mis && mis.prog === "fijo" ? limpiarProg(mis.programa()) : mis && mis.prog === "aparte" ? av.prog[mis.id] || (mis.inicial ? mis.inicial() : limpiarProg({})) : mio[cual()]);
const robotAct = () => limpiarMio(mis && mis.robot ? { ...mis.robot, prog: progAct(), ...(mis.ench ? { ench: av.ench || mis.ench() } : mis.robot.ench ? {} : { cables: av.cabs[mis.id] || mis.cables() }) } : { ...mio, prog: progAct() });
const campoAct = () => (mis && (mis.campos ? mis.campos[ed.caso] : mis.campo)) || (cual() === "sumo" ? practica : cual() === "lab" ? idLab : idPista);
/* Deshacer: c = cables, p = programa */
const hist = { c: [], p: [] }, recuerda = (k, v) => { hist[k].push(JSON.stringify(v)); if (hist[k].length > 40) hist[k].shift(); };
function ponCables(L, sinHist) { const r = robotAct(); if (!sinHist) recuerda("c", r.cables); L = limpiarCables(L, r.sensores, r.controlador, r.dist); av.cabs[mis.id] = L; /* solo los ejercicios de Aprende se conectan cable por cable */ guardar(); ladoConectar($("#lado")); pintaTablero(); barraMision(); revisaMision(); }
/* Pines de los sensores: los del robot del estudiante o los del robot de la misión */
function ponEnch(e, sinHist) { const r = robotAct(); if (!sinHist) recuerda("c", r.ench); e = limpiarEnch(e, r); if (mis && mis.ench) av.ench = e; else mio = limpiarMio({ ...mio, ench: e }); guardar(); ladoConectar($("#lado")); pintaTablero(); barraMision(); revisaMision(); }
function ponProg(p, sinHist, campo) { if (!sinHist) recuerda("p", progAct()); p = limpiarProg(p); if (mis && mis.prog === "aparte") av.prog[mis.id] = p; else mio[cual()] = p; guardar(); if (campo) pintaLuego(); else pintaProg(); }
function pintaProg() { ed.luego = 0; if (pantalla !== "programar") return; if (corriendo || corredores[0]?.fin) corriendo = false; montarPista(); $("#cuenta").textContent = ""; entraProgramar(); info(); }
function deshacer(k) { const v = hist[k].pop(); if (!v) return; if (k === "c") { const q = JSON.parse(v); if (Array.isArray(q)) ponCables(q, true); else ponEnch(q, true); } else { ed.sel = null; ponProg(JSON.parse(v), true); } }

/* ---------- Misiones ---------- */
const estadoMis = () => { const r = robotAct(); return { r, prog: r.prog, c: cableado(r) }; };
const pasoListo = (s, k) => !!s.ok(k);
const pasosMis = () => (mis && mis.pasos) || [];
const siguientePaso = (P = pasosMis()) => { const k = estadoMis(); return P.find((s) => !pasoListo(s, k)) || {}; };
function panelPasos(donde) {
  if (!mis || !mis.pasos) return ""; const k = estadoMis(), P = pasosMis(), sig = siguientePaso(P), otro = sig.ve && sig.ve !== donde, L = donde === "programar" ? P.filter((s) => s === sig) : P, hechos = P.filter((s) => pasoListo(s, k)).length;
  return `<h2>Paso a paso</h2>${L.length < P.length ? `<p class="que">${hechos} de ${P.length} pasos listos${sig.t ? "" : ". Ahora toca Probar."}</p>` : ""}<ol class="pasos" style="counter-reset:p ${L.length === 1 ? P.indexOf(sig) : 0}">${L.map((s) => { const ok = pasoListo(s, k); return `<li class="${ok ? "ok" : s === sig ? "sig" : ""}">${s.t}</li>`; }).join("")}</ol>${otro ? `<button class="ir" data-ir="${sig.ve}">${{ programar: "Ir a programar", armar: "Ir a diseñar" }[sig.ve] || "Ir a conectar"}</button>` : !sig.t && donde === "conectar" && mis.campo ? '<button class="ir" data-ir="programar">Ir a probar</button>' : ""}`;
}
function barraMision() {
  const el = $("#mision"); el.hidden = !mis; if (!mis) return;
  if (mis.lec) { el.innerHTML = barraEjercicio(); return; } if (mis.carga) { el.innerHTML = `<b>${mis.nombre}</b><span>${mis.meta}</span><span class="der"><button data-pista-m="1">Pista</button></span>`; return; }
  el.innerHTML = `<b>Reto ${MISIONES.indexOf(mis) + 1} · ${mis.nombre}</b><span>${mis.meta}</span><span class="der">${mis.pista ? '<button data-pista-m="1">Pista</button>' : ""}</span>`;
}
/* Los de competir se abren al completar la primera vuelta a la línea, sin esperar al laberinto */
const abierta = (i) => i === 0 || (MISIONES[i].id === "carrera" && av.hechas.includes("seguir")) || av.hechas.includes(MISIONES[i - 1].id) || av.hechas.includes(MISIONES[i].id);
function empezar(id) { mis = MISIONES.find((m) => m.id === id) || EJERCICIOS.find((m) => m.id === id); hist.c = []; hist.p = []; ed.sel = null; ed.caso = 0; ed.pila = mis.id === "parar" || mis.pila ? "setup" : "loop"; if (mis.ench && av.hechas.includes(id)) av.ench = null; if (mis.modo) modo = mis.modo; ir(mis.donde); }
function salirMision(a) { if (mis && mis.lec) return ir(a || "aprende"); if (mis) slot = cual(); mis = null; hist.c = []; hist.p = []; ed.sel = null; ir(a || "misiones"); }
function cumplida() {
  if (mis.lec) return ejercicioGanado();
  const m = mis, i = MISIONES.indexOf(m), s = MISIONES[i + 1]; if (!av.hechas.includes(m.id)) av.hechas.push(m.id); guardar();
  $("#dlgC").innerHTML = `${celebra(miniArena(m), "Aprobado")}<h2>¡Reto cumplido!</h2><p class="logro">${m.nombre}</p><p><b>Lo que aprendiste:</b> ${m.aprende}</p>${s ? `<button class="ir" data-mis="${s.id}">Siguiente: ${s.nombre}</button>` : '<button class="ir" data-sal="correr">Seguir compitiendo</button>'}<button class="sec" data-sal="misiones">Ver el mapa de retos</button>`; abreDlg();
}
function revisaMision() { if (mis && mis.gana && !$("#dlg").open && mis.gana(estadoMis())) cumplida(); }
/* ¿Qué le falta al robot del estudiante para competir? */
const deModo = (r) => (modo === "sumo" ? deSumo(r) : modo === "laberinto" ? deLab(r) : r), falta = (r) => porQueNo(deModo(r));
function avisoFalta() { const L = falta(mio); slot = { sumo: "sumo", laberinto: "lab" }[modo] || "prog"; $("#dlgC").innerHTML = `<h2>A tu robot le falta algo para ${{ sumo: "el sumo", laberinto: "el laberinto" }[modo] || "competir"}</h2>${L.map(([t, a, b]) => `<p class="av mal">${t}<button class="sec" data-ir="${a}">${b}</button></p>`).join("")}${modo !== "carrera" ? `<p class="que">${modo === "sumo" ? "El sumo" : "El laberinto"} usa su propio programa: es distinto del de la línea.</p>` : '<p class="que">Mientras tanto puedes ver correr a los robots de ejemplo.</p>'}`; abreDlg(); }
const abreDlg = () => { if (!$("#dlg").open) $("#dlg").showModal(); };
const aviso = (t, d) => { $("#dlgC").innerHTML = `<h2>${t}</h2><p>${d}</p>`; abreDlg(); };

/* ---------- 3D ---------- */
function montar(def) {
  if (mundo) mundo.cerrar(); const c = document.createElement("canvas"); c.setAttribute("aria-label", "Vista 3D"); $("#lienzo").replaceChildren(c); mundo = Mundo3D.crear(c, def);
  if (!mundo) { $("#lienzo").innerHTML = '<p class="av mal" style="margin:20px">Esta PC no puede mostrar 3D (no tiene WebGL). Prueba con Chrome o Edge actualizado.</p>'; return; }
  const P = new Map(); let d0 = 0;
  c.onpointerdown = (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); girando = false; d0 = 0; };
  c.onpointermove = (e) => { const a = P.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { if (camara === "seguir" && pantalla !== "armar") mundo.cam.pitch = Math.max(0.2, Math.min(1.4, mundo.cam.pitch + dy * 0.006)); else mundo.girar(dx, dy); } else { const [u, v] = [...P.values()], d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (d0) mundo.acercar(d0 / d); d0 = d; } };
  c.onpointerup = c.onpointercancel = (e) => { P.delete(e.pointerId); d0 = 0; };
  c.addEventListener("wheel", (e) => { e.preventDefault(); mundo.acercar(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
}
function montarTaller() { const r = todos()[ver], cam = mundo && pantalla === "armar" && mundo._taller ? { ...mundo.cam } : null; montar(escenaTaller(r, sep)); if (!mundo) return; mundo._taller = true; if (cam) Object.assign(mundo.cam, cam); colocar3d(mundo, r, 0, { x: 0, y: 0, a: 0, gi: 0, gd: 0 }, sep); for (const s of sensoresDe(r)) prende(0, s.pin, Math.abs(s.y) * 100 < CINTA / 2 ? 1 : 0); for (const o of ojosDe(r)) prende(0, o.id, 0); }
const prende = (k, pin, v) => { mundo.encender(`s${k}_${pin}`, v); mundo.encender(`${typeof pin === "string" ? "h" : "o"}${k}_${pin}`, v); };
function montarPista() {
  if (esCarga()) return montarCarga();
  const pr = pantalla === "programar", su = !pr && modo === "sumo", id = pr ? campoAct() : su ? "s_combate" : esLab() ? idLab : idPista, tipo = pistaLista(id).sumo; let L = pr ? [robotAct()] : su ? enDuelo() : enPista(); com = null; entre = 0;
  if (tipo) { com = new Combate(su ? L.map(deSumo) : L, tipo); if (!su) L = com.R; } montar(escenaPista(id, L)); corredores = com ? com.L : L.map((r) => new Corredor(!pr && esLab() ? deLab(r) : r, pistaLista(id))); corriendo = false; hubo = false; acum = 0; ed.falta = null; if (!mundo) return; if (!pistaLista(id).abierta) mundo.grupo("linea", { ez: 0.05 }); ponerCamara(camara); pintarCorredores(); }
function pintarCorredores() { corredores.forEach((c, k) => { if (c.esMas) return colocarCarga(mundo, c, k); colocar3d(mundo, c.r, k, c); for (const s of c.sen) prende(k, s.pin, s.ve); for (const o of c.ojos) prende(k, o.id, o.ve); if (c.p.pared) mundo.grupo("pared", { x: c.paredX }); }); }
function ponerCamara(c) { camara = c; if (!mundo || pantalla === "armar" || verArmar()) return; if (esCarga() && c !== "seguir") { camaraC(); botonesCamara(); return; } if (c === "seguir" && com) { mundo.inicial(); mundo.cam.dist = 105; mundo.cam.pitch = 0.6; } else if (c === "seguir") { mundo.cam.dist = esCarga() && corredores[0].R.lib ? 125 : 95; mundo.cam.pitch = 0.55; const q = lider(); if (q) mundo.cam.yaw = q.a + Math.PI; } else { mundo.inicial(); const l = $("#lienzo"), as = l.clientWidth / Math.max(1, l.clientHeight); mundo.cam.dist = com ? Math.max(205 / as, 165) : Math.max((corredores[0] && corredores[0].p.mesa ? 450 : 400) / as, 300) * (corredores[0] && corredores[0].p.mesa ? 1.36 : 1) * (pantalla === "programar" ? 0.9 : 1); /* que quepa la mesa a lo ancho y a lo alto */ } botonesCamara(); }
const lider = () => { const L = corredores.filter((c) => !c.fin); return (L.length ? L : corredores).reduce((a, b) => (!a || b.avance > a.avance ? b : a), null); };
function botonesCamara() { if (verArmar()) { $("#camaras").innerHTML = ""; return; } const B = esCarga() && corredores.length > 1 ? [["arriba", "Las dos mesas"], ...(corredores[0].R.lib ? [["seguir", "De cerca"]] : [])] : pantalla !== "armar" ? [["arriba", com ? "Todo el tablero" : "Toda la pista"], ["seguir", com ? "De cerca" : pantalla === "programar" ? "Seguir" : "Seguir al primero"]] : []; $("#camaras").innerHTML = B.map(([k, t]) => `<button data-cam="${k}" class="${camara === k ? "on" : ""}">${t}</button>`).join("") + (pantalla === "programar" ? `<button data-amplia aria-pressed="${document.body.classList.contains("amplia")}" class="soloPc">${document.body.classList.contains("amplia") ? "Ver bloques" : "Ampliar"}</button>` : "") || [[0, "Armado"], [1, "Desarmado"]].map(([k, t]) => `<button data-sep="${k}" class="${sep === k ? "on" : ""}">${t}</button>`).join(""); }

/* ---------- Medidor de cuadros ---------- */
const med = { u: 0, L: [], min: 0, prueba: null };
function medir(t) {
  const d = t - med.u; med.u = t; if (d > 0 && d < 1000) { med.L.push(d); if (med.L.length > 60) med.L.shift(); if (med.prueba) med.prueba.push(d); }
  if (med.L.length > 20 && (medir.n = (medir.n || 0) + 1) % 20 === 0) { const f = 1000 / (med.L.reduce((a, b) => a + b, 0) / med.L.length); $("#fps").textContent = Math.round(f); $("#bPc").className = "chip " + (f < 24 ? "mal" : "bien"); }
}
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.1, (t - (cuadro.u || t)) / 1000); cuadro.u = t; medir(t); if (!mundo) return;
  if (cg.armar && esCarga() && pantalla === "correr") demoC(dt);
  else if (pantalla === "armar") { if (girando) mundo.cam.yaw += dt * 0.25; }
  else {
    if (corriendo) {
      if (espera > 0) { espera -= dt; const n = Math.ceil(espera); $("#cuenta").innerHTML = `<span>${n > 0 ? n : "¡Ya!"}</span>`; }
      else if (entre > 0) { entre -= dt; if (entre <= 0) { com.nueva(); corredores = com.L; info(); } }
      else { acum += dt * (pantalla === "programar" && ed.lento ? 0.25 : enT ? velT : 1); while (acum >= PASO) { acum -= PASO; if (com) com.paso(); else for (const c of corredores) c.paso(); } const vivos = corredores.filter((c) => !c.fin); $("#cuenta").innerHTML = com && pantalla === "correr" ? cartelSumo() : esCarga() && corredores.length > 1 ? `<span>${corredores.map((c) => c.puntos).join(" – ")} · ${coma(Math.max(...corredores.map((c) => c.t)), 1)} s</span>` : `<span>${coma(Math.max(...corredores.map((c) => c.t)), 1)} s</span>`; if (corredores.length - vivos.length !== cuadro.fines) { cuadro.fines = corredores.length - vivos.length; if (pantalla === "correr") info(); } if (!vivos.length) { if (com && com.gana === null && pantalla === "correr") entre = 2.4; else terminar(); } }
      if (mundo) pintarCorredores(); if (pantalla === "programar") vivo(); else if (esCarga()) vivoCarga();
    }
    if (camara === "seguir" && com) { const k = 1 - Math.exp(-dt * 4), c = mundo.cam, n = corredores.length; c.cx += (corredores.reduce((s, q) => s + q.x, 0) / n - c.cx) * k; c.cy += (corredores.reduce((s, q) => s + q.y, 0) / n - 3 - c.cy) * k; }
    else if (camara === "seguir") { const q = lider(); if (q) { const k = 1 - Math.exp(-dt * 5), c = mundo.cam; let g = q.a + Math.PI - c.yaw; g -= Math.round(g / (2 * Math.PI)) * 2 * Math.PI; c.yaw += g * k * 0.6; c.cx += (q.x - c.cx) * k; c.cy += (q.y + (q.oy || 0) - c.cy) * k; } }
  }
  mundo.cuadro();
}
function correr() { if (corriendo) { montarPista(); $("#cuenta").textContent = ""; lado(); info(); return; } montarPista(); corriendo = true; espera = 3; cuadro.fines = 0; med.prueba = []; lado(); info(); }
function probar() { if (corriendo) { montarPista(); $("#cuenta").textContent = ""; info(); return; } montarPista(); corriendo = true; espera = 0; cuadro.fines = 0; info(); }
function terminar() {
  if (pantalla === "programar") { corriendo = false; $("#cuenta").textContent = ""; const c = corredores[0]; if (esCarga()) superaC(c); if (mis && mis.lec && c.fin === "llego") ed.falta = faltaEjercicio(mis, c.r, c.t, ed.caso); info(); vivo(true); if (mis && mis.campo && c.fin === "llego" && !(mis.lec ? ed.falta : faltaEnMision(mis, c.r.prog, c.r))) cumplida(); return; }
  if (esCarga()) return finCarga(); if (com) return finSumo(); if (enT) finPartido(); corriendo = false; hubo = true; med.ult = med.prueba; med.prueba = null; $("#cuenta").textContent = ""; const y = corredores.find((c) => c.r === mio);
  if (y && y.fin === "llego" && !(mejores[idPista] <= y.t)) { mejores[idPista] = y.t; guardar(); } lado(); info(); if (mis && mis.id === "carrera" && y && y.fin === "llego" && corredores.some((c) => c !== y && (c.fin !== "llego" || c.t > y.t))) cumplida();
}

/* ---------- Paneles ---------- */
/* Tarjetas con el dibujo de cada pieza. «que» es la explicación de la elegida */
const pz = (campo, tabla, r, fijo, col = 3) => `<div class="pz c${col}">${Object.entries(tabla).map(([k, v]) => `<button data-op="${campo}" data-v="${k}" class="${r[campo] === k ? "on" : ""}" ${fijo ? "disabled" : ""} aria-pressed="${r[campo] === k}">${icono(campo, k, r)}<span>${v.nombre}</span><small>${v.cuesta != null ? v.cuesta + " puntos" : v.masa ? Math.round(v.masa * 1000) + " g" : "0 g"}</small></button>`).join("")}</div>${tabla[r[campo]].que ? `<p class="que">${tabla[r[campo]].que}.</p>` : ""}`;
const colores = (campo, t, r, fijo) => `<h3>${t}</h3><div class="cols">${COLORES.map((c) => `<button data-color="${c}" data-campo="${campo}" class="${c === r[campo] ? "on" : ""}" style="background:${c}" ${fijo ? "disabled" : ""} aria-label="Color ${c}"></button>`).join("")}</div>`;
const PEST = {
  ver: ["Sensores", (r, x) => pestSensores(r, x)],
  base: ["Base", (r, x) => `<h3>Chasis</h3>${pz("chasis", PIEZAS.chasis, r, x)}<h3>Batería</h3>${pz("bateria", PIEZAS.bateria, r, x)}<h3>Controlador de motores <span>ya viene conectado</span></h3>${pz("controlador", PIEZAS.controlador, r, x, 2)}<h3>Material <span>solo cambia el peso</span></h3>${pz("material", ESTILO.material, r, x)}`],
  mover: ["Ruedas", (r, x) => `<h3>Ruedas</h3>${pz("ruedas", PIEZAS.ruedas, r, x)}<h3>Motores</h3>${pz("motores", PIEZAS.motores, r, x)}<h3>Apoyo de adelante</h3>${es4(r) ? '<p class="que">El 4 × 4 se apoya en sus cuatro ruedas: no lleva.</p>' : pz("apoyo", PIEZAS.apoyo, r, x)}`],
  estilo: ["Estilo", (r, x) => `<p class="que">La cara y lo de encima no cuestan puntos, pero pesan: un robot más pesado arranca más lento.</p><h3>Cara</h3>${pz("cara", ESTILO.cara, r, x)}<h3>Encima</h3>${pz("arriba", ESTILO.arriba, r, x)}<h3>Adelante <span>sirve en el sumo</span></h3>${pz("herramienta", ESTILO.herramienta, r, x)}${r.herramienta === "nada" ? "" : '<p class="que">En las carreras va levantada y solo pesa.</p>'}${colores("color", "Color principal", r, x)}${colores("color2", "Color de los aros y detalles", r, x)}`],
};
const des = (campo, t, u, r, fijo) => `<label class="des"><span>${t}</span><b>${r[campo]}${u}</b><input type="range" data-des="${campo}" min="${RANGOS[campo][0]}" max="${RANGOS[campo][1]}" step="${RANGOS[campo][1] > 50 ? 5 : 1}" value="${r[campo]}" ${fijo ? "disabled" : ""}></label>`;
function lado() {
  const L = todos(), el = $("#lado"), propio = ver > EJEMPLOS_R.length;
  pintaNav();
  if (pantalla === "aprende") return hojaAprende(); if (pantalla === "inicio") return hojaInicio(); if (pantalla === "misiones") return hojaMapa(); if (pantalla === "niveles") return hojaNiveles(); if (pantalla === "torneo") return hojaTorneo(); if (pantalla === "conectar") return entraConectar(); if (pantalla === "programar") return entraProgramar();
  if (pantalla === "correr") {
    if (enT) { el.innerHTML = ladoPartido(); return; }
    if (modo === "carga") { el.innerHTML = ladoCarga(); return; } if (modo === "sumo") { el.innerHTML = ladoSumo(); return; } if (esLab()) { el.innerHTML = ladoLab(); return; }
    el.innerHTML = `<h2>Pista</h2><div class="op">${Object.entries(PISTAS).map(([k, p]) => `<button data-pista="${k}" class="${k === idPista ? "on" : ""}" ${corriendo ? "disabled" : ""}>${p.nombre}</button>`).join("")}</div><p class="que">${PISTAS[idPista].que}.</p>
      ${listaCorren()}
      <button class="ir ${corriendo ? "para" : ""}" id="bIr" ${enPista().length ? "" : "disabled"}>${corriendo ? "■ Detener" : "▶ Correr"}</button>
      <p class="que">Es contra reloj: los robots no se chocan entre ellos. Gana el que da la vuelta en menos tiempo.</p>${botonesCompartir()}`; return;
  }
  const r = L[ver], fijo = ver > 0;
  const elige = `<div class="rob">${L.map((q, i) => `<button data-ver="${i}" class="${i === ver ? "on" : ""}"><i class="pto" style="background:${q.color}"></i>${esc(i ? q.nombre : "Mi robot")}</button>`).join("")}</div>`;
  el.innerHTML = `${fijo ? elige : `<input class="nom" id="nom" maxlength="16" aria-label="Nombre del robot" value="${esc(r.nombre)}">`}
    ${propio ? `<p class="av">${esc(r.nombre)} llegó de otro grupo: puedes ver sus piezas, pero su programa es secreto.<button class="sec" data-borra="${ver}">Quitar este robot</button></p>` : fijo ? `<p class="av">${esc(r.nombre)} es un robot de ejemplo: míralo, pero no se cambia.<button class="sec" data-copia="1">Copiar sus piezas a mi robot</button><button class="sec" data-ino="1">Ver su código Arduino</button></p>` : ""}
    <div class="pest" role="tablist">${Object.entries(PEST).map(([k, [t]]) => `<button role="tab" data-pest="${k}" aria-selected="${k === pest}" class="${k === pest ? "on" : ""}">${t}</button>`).join("")}</div>${PEST[pest][1](r, fijo)}${fijo ? "" : `<h3>Mira otros robots</h3>${elige}${botonesCompartir()}`}`;
}
const barra = (t, v, max, txt) => `<div class="fila"><p>${t}<b>${txt}</b></p><div class="barra"><i style="width:${Math.max(4, Math.min(100, (v / max) * 100))}%"></i></div></div>`;
function porque(c) {
  if (c.motivo) return esc(c.motivo);
  if (c.fin === "llego" && c.p.lab) return c.choques ? `Rozó las paredes ${c.choques} ${c.choques === 1 ? "vez" : "veces"}.` : "Salió sin tocar ninguna pared."; if (c.fin === "llego") return `Velocidad máxima: ${Math.round(c.punta * 100)} cm/s.`;
  const k = Math.round(c.avance * 100);
  if (c.fin === "fuera") return c.p.abierta ? "Se salió de la mesa sin detenerse en la meta. Revisa cuánto tiempo avanza, hacia dónde gira y dónde se detiene." : `Se salió al ${k} % de la vuelta. Prueba menos velocidad en recta, un giro más cerrado o guardar en una variable dónde estaba la línea.`;
  if (c.fin === "quieto") return c.punta < 0.01 ? `No se movió. ${c.r.cables ? (cuentaBloques(c.r.prog, "mover") ? (mis && mis.sinRevision ? "Revisa la energía y los motores." : (revisar(c.r).L.find((q) => q.e === "mal" || q.e === "falta") || { t: "Sube la velocidad: con muy poca no arranca." }).t) : "Falta un bloque «mover ruedas» en el programa.") : ""}` : "Se detuvo antes de llegar a la meta. Cambia los tiempos o los giros y prueba otra vez.";
  if (c.fin === "perdido") return `Se quedó sin avanzar al ${k} % de la pista. Mira los sensores y las ruedas en vivo: ¿gira hacia el lado correcto?`;
  return `Se acabó el tiempo${c.p.abierta ? "" : ` al ${k} % de la vuelta`}.`;
}
function info() {
  const el = $("#info"); if (["inicio", "aprende", "misiones", "niveles", "conectar", "torneo"].includes(pantalla)) return; if (pantalla === "programar") return infoProgramar(el);
  if (pantalla === "armar") {
    const r = todos()[ver], f = fichaDe(r), giro = 0.0014 / f.inercia, $c = costo(r), mal = $c > PRESUPUESTO;
    el.innerHTML = `<h2>Ficha de ${esc(r.nombre)}</h2><div class="fila"><p>Presupuesto<b>${$c} de ${PRESUPUESTO}</b></p><div class="barra ${mal ? "mal" : ""}"><i style="width:${Math.min(100, ($c / PRESUPUESTO) * 100)}%"></i></div></div>
      ${mal ? `<p class="av mal">Te pasaste por ${$c - PRESUPUESTO} puntos. Cambia una pieza o quita un sensor para poder correr.</p>` : ""}
      ${sientePanel(r)}<details class="mas"><summary>Velocidad, fuerza y peso</summary>${barra("Velocidad máxima", f.vmax, 1.1, Math.round(f.vmax * 100) + " cm/s")}${barra("Arranque", f.empuje, 14, coma(f.empuje) + " m/s²")}${barra("Agarre en curvas", f.agarre - 0.4, 0.5, coma(f.agarre, 2))}${barra("Facilidad para girar", giro, 1, giro > 0.6 ? "alta" : giro > 0.33 ? "media" : "baja")}${barra("Paso por la tierra", 0.6 / f.tierra, 1, f.tierra < 0.9 ? "muy bueno" : f.tierra < 1.2 ? "bueno" : f.tierra < 1.7 ? "regular" : "malo")}
      <div class="fila"><p>Peso<b>${Math.round(f.masa * 1000)} g</b></p>${f.estilo > 0.02 ? `<p class="que">${Math.round(f.estilo * 1000)} g son de estilo.</p>` : ""}</div></details><button class="ir" data-ir="conectar">Ir a conectar</button>`; return;
  }
  if (esCarga()) return infoCarga(el); if (modo === "sumo") return infoSumo(el);
  const b = !enT && !esLab() && mejores[idPista], pos = [...corredores].sort((x, y) => (y.fin === "llego") - (x.fin === "llego") || (x.fin === "llego" ? x.t - y.t : y.avance - x.avance)), muestra = hubo || corriendo;
  el.innerHTML = `<h2>Resultados</h2>${muestra ? pos.map((c, i) => `<div class="res ${hubo && !i && c.fin === "llego" ? "gana" : ""}"><p><i class="pto" style="background:${c.r.color}"></i><b>${hubo && !i && c.fin === "llego" ? "🏆 " : ""}${esc(c.r.nombre)}</b><span class="t">${c.fin === "llego" ? coma(c.t, 2) + " s" : c.fin ? "No llegó" : "Corriendo…"}</span></p>${c.fin ? `<p class="q">${porque(c)}</p>` : ""}</div>`).join("") : `<p class="que">${enT ? "" : esLab() ? "Elige el laberinto y " : "Elige la pista y "}${enT ? "P" : "p"}resiona Correr.</p>${!enT && falta(mio).length ? `<p class="av">Tu robot todavía no puede entrar: ${esc(falta(mio)[0][0].replace(/^./, (c) => c.toLowerCase()))}</p><button class="sec" data-falta="1">Ver qué le falta</button>` : ""}`}
    ${b ? `<p class="av">Tu mejor tiempo en ${PISTAS[idPista].nombre}: <b>${coma(b, 2)} s</b></p>` : ""}${hubo && !enT ? '<button class="sec" data-ir="programar">Mejorar mi robot</button>' : ""}`;
}
/* partido: true si «correr» se abre para ver un partido del torneo */
function ir(p, partido) {
  if (!partido) sueltaT(); faena = null; if (mis && (p === "aprende" || (mis.lec && !["conectar", "programar"].includes(p)))) { mis = null; hist.c = []; hist.p = []; ed.sel = null; } if (mis && ["inicio", "misiones", "niveles", "torneo"].includes(p)) { slot = cual(); mis = null; hist.c = []; hist.p = []; ed.sel = null; } /* de un ejercicio se sale al ir a otra parte */ const no = p === "correr" && !enT && modo !== "carga" && falta(mio).length; if (p === "correr" && !enT) { if (modo !== "sumo") marcados()[0] = !no; if (no && mis) avisoFalta(); /* en un reto se explica enseguida; paseando por Competir basta la nota del panel */ }
  pantalla = p; girando = true; corriendo = false; document.body.dataset.p = p === "niveles" ? "misiones" : p; /* el mismo tapete */ $("#cuenta").textContent = ""; barraMision();
  if (p === "armar") montarTaller(); else if (p === "correr" || p === "programar") montarPista(); else { if (mundo) mundo.cerrar(); mundo = null; corredores = []; $("#lienzo").replaceChildren(); $("#info").innerHTML = ""; $("#lado").innerHTML = ""; }
  if (mundo) botonesCamara(); lado(); info(); for (const q of ["#lado", "#hoja", "#info"]) $(q).scrollTop = 0; if (p === "conectar") revisaMision(); if (["inicio", "misiones", "niveles", "aprende"].includes(p)) traeGrupo();
}

/* ---------- Clics ---------- */
function cambia(campo, v) { mio = limpiarMio({ ...mio, [campo]: v }); guardar(); const y = $("#lado").scrollTop; montarTaller(); lado(); info(); $("#lado").scrollTop = y; }
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if ($("#dlg").open && (d.ir || d.mis || d.sal || d.abre)) $("#dlg").close();
  if (d.falta) return avisoFalta(); if (clicCarga(b, d) || clicMapa(b, d) || clicTorneo(b, d) || clicSumo(b, d) || clicAprende(b, d) || clicCuenta(b, d)) return; if (d.ir) ir(d.ir); else if (d.mis) empezar(d.mis); else if (d.sal) salirMision(d.sal === "1" ? "" : d.sal); else if (d.pistaM) aviso("Pista", mis.pista);
  else if (d.deshacer) deshacer(d.deshacer); else if (d.vaciar) { if (robotAct().ench) ponEnch({}); else ponCables([]); } else if (d.quita) { const W = [...robotAct().cables]; W.splice(cx.cable, 1); cx.cable = -1; ponCables(W); } else if (d.colc) { const W = robotAct().cables.map((w) => [...w]); W[cx.cable][2] = d.colc; ponCables(W); }
  else if (d.rev != null) { cx.guia = d.rev ? d.rev.split("|") : []; pintaTablero(); }
  else if (d.nuevo) { if (performance.now() - (ed.noClic || 0) > 80) agrega(d.nuevo); } else if (d.mb) botonBloque(d.mb); else if (b.id === "bProbar") probar(); else if (d.lento) { ed.lento = !ed.lento; info(); }
  else if (d.ejemplos) { $("#dlgC").innerHTML = `<h2>Programas de ejemplo</h2><p>Reemplazan tu programa actual (puedes deshacer). Para competir tienes que cambiarlos.</p>${Object.entries(PROGRAMAS).filter(([, v]) => (v.sumo ? "sumo" : v.lab ? "lab" : "prog") === cual()).map(([k, v]) => `<button class="sec izq" data-abre="${k}"><b>${v.nombre}</b> · ${v.pide} ${v.pide === 1 ? "sensor" : "sensores"}${v.sumo ? " de abajo y el de distancia" : v.lab ? " de arriba" : " de abajo"}<br><small>${v.que}</small></button>`).join("")}`; abreDlg(); }
  else if (d.abre) { ed.sel = null; ponProg({ ...enMisPines(ejemploProg(d.abre), robotAct()), pm: progAct().pm, us: progAct().us }); }
  else if (b.id === "bIr") correr(); else if (b.id === "bPc") reporte(); else if (d.cam) ponerCamara(d.cam); else if (d.amplia !== undefined) { document.body.classList.toggle("amplia"); ponerCamara(camara); }
  else if (d.ver) { ver = +d.ver; montarTaller(); lado(); info(); }
  else if (d.pista) { idPista = d.pista; montarPista(); lado(); info(); }
  else if (d.ctl) { mio = limpiarMio({ ...mio, controlador: d.ctl }); hist.c = []; guardar(); entraConectar(); barraMision(); revisaMision(); } else if (d.op) cambia(d.op, d.v); else if (d.sen) cambia("sensores", +d.sen); else if (d.ojo) cambia("ojos", mio.ojos ^ (1 << +d.ojo)); else if (d.ojos) cambia("ojos", +d.ojos); else if (d.dist) cambia("dist", +d.dist); else if (d.color) cambia(d.campo, d.color);
  else if (d.pest) { pest = d.pest; lado(); $("#lado").scrollTop = 0; } else if (d.sep) { sep = +d.sep; mundo._taller = false; montarTaller(); botonesCamara(); }
  else if (d.copia) { mio = limpiarMio({ ...EJEMPLOS_R[ver - 1], nombre: mio.nombre, prog: mio.prog, sumo: mio.sumo, lab: mio.lab, dist: mio.dist, ojos: mio.ojos, alcance: mio.alcance, ench: mio.ench }); ver = 0; guardar(); montarTaller(); lado(); info(); }
  else if (d.ino) { const r = d.ino === "act" ? robotAct() : todos()[ver]; $("#dlgC").innerHTML = `<h2>Código Arduino de ${esc(r.nombre)}</h2><p>Es el mismo programa, listo para el Arduino IDE. Usa los mismos pines que tus conexiones. Negro = HIGH.</p><pre></pre><button class="sec" data-pc="1">Copiar</button>`; $("#dlgC pre").textContent = codigoIno(r); abreDlg(); }
  else if (d.pc) { const t = $("#dlgC pre").textContent, ok = () => { b.textContent = "✓ Copiado"; }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, () => marcar()); else marcar(); }
});
const marcar = () => { const s = getSelection(), r = document.createRange(); r.selectNodeContents($("#dlgC pre")); s.removeAllRanges(); s.addRange(r); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* queda seleccionado para copiar con Ctrl+C */ } $("[data-pc]").textContent = ok ? "✓ Copiado" : "Presiona Ctrl + C"; };
document.addEventListener("input", (e) => { const t = e.target; if (t.dataset.des) { t.parentNode.querySelector("b").textContent = t.value + (["separacion", "avance", "alcance"].includes(t.dataset.des) ? " cm" : ""); mio = limpiarMio({ ...mio, [t.dataset.des]: +t.value }); if (["separacion", "avance", "alcance"].includes(t.dataset.des)) { montarTaller(); const d = $("#planoS"); if (d) d.innerHTML = planoSvg(mio); } info(); } else if (t.id === "nom") { mio = limpiarMio({ ...mio, nombre: t.value }); guardar(); info(); } });
document.addEventListener("change", (e) => { const t = e.target; if (t.closest("#bloques")) return campoBloque(t); if (cambiaCarga(t) || cambiaSumo(t) || cambiaTorneo(t)) return; if (t.id === "sPista") { if (cual() === "sumo") practica = t.value; else if (cual() === "lab") idLab = t.value; else idPista = t.value; montarPista(); info(); return; } if (cambiaLab(t)) return; if (t.dataset.des) guardar(); if (t.dataset.q) { marcados()[+t.dataset.q] = t.checked; if (!+t.dataset.q && t.checked && falta(mio).length) { marcados()[0] = false; lado(); avisoFalta(); return; } if (t.checked && !puedeCorrer(+t.dataset.q)) return; montarPista(); lado(); info(); } });

/* ---------- Informe de la PC: lo que el profesor manda para decidir cuánto detalle puede tener el 3D ---------- */
function reporte() {
  const L = med.prueba && med.prueba.length > 60 ? med.prueba : med.ult; let gpu = "no se sabe"; try { const g = document.createElement("canvas").getContext("webgl"), x = g.getExtension("WEBGL_debug_renderer_info"); gpu = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); const q = g.getExtension("WEBGL_lose_context"); if (q) q.loseContext(); } catch (e) { /* sin WebGL */ }
  let t = "Todavía no hay medida: corre una carrera completa con todos los robots y vuelve aquí.", v = "";
  if (L && L.length > 60) { const o = [...L].sort((a, b) => a - b), prom = 1000 / (L.reduce((a, b) => a + b, 0) / L.length), peor = 1000 / o[Math.floor(o.length * 0.95)]; v = prom >= 45 ? "Va muy bien: aguanta más detalle." : prom >= 24 ? "Va bien: se puede jugar así." : "Va lento: hay que bajar el detalle."; t = `Taller de Robots 3D · prueba técnica\nCuadros por segundo: ${coma(prom, 0)} (en los peores momentos: ${coma(peor, 0)})\nCalidad del 3D: ${["completa", "sin sombras", "media", "mínima"][mundo ? mundo._calidad : 3]} · motor ${mundo ? mundo.motor : "ninguno"}\nTarjeta de video: ${gpu}\nProcesador: ${navigator.hardwareConcurrency || "?"} hilos · Memoria: ${navigator.deviceMemory ? navigator.deviceMemory + " GB o más" : "no se sabe"}\nPantalla: ${screen.width} × ${screen.height}`; }
  $("#dlgC").innerHTML = `<h2>¿Cómo corre en esta PC?</h2><p><b>${v}</b></p><pre></pre>${v ? '<button class="sec" data-pc="1">Copiar para enviarlo</button>' : ""}`; $("#dlgC pre").textContent = t; abreDlg();
}
