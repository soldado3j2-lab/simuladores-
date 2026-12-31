/* La pantalla: páginas, ejercicios, «Mi parque» y sus turnos. Lo que pasa en el parque está en sim.js */
import { GENTE, CAR, TURNO, INICIO, TIENDA, RAPIDO, LUGARES, DT, BLOQUES } from "./datos.js"; import { Sim, armar, evaluar, llevan, contar, FALLAS, CAUSAS } from "./sim.js";
import { PASOS, ATRACCIONES } from "./lecciones.js"; import { crearMundo } from "./mundo.js"; import { crearEditor } from "./editor.js"; import { crearSonido } from "./sonido.js";
const $ = (s) => document.querySelector(s), copia = (x) => JSON.parse(JSON.stringify(x)), SOL = SOLUCIONES, CLAVE = SOL ? "parque.profe" : "parque", esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nuevo = () => ({ hechos: {}, progs: {}, parque: { dinero: SOL ? 9999 : INICIO, cosas: [], mejor: 0, turnos: 0, n: 0 } });
let D = nuevo(); try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g && g.parque) D = { ...nuevo(), ...g, parque: { ...nuevo().parque, ...g.parque } }; } catch { /* empieza de nuevo */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(D)); } catch { /* sin guardar */ } };
const EJ = PASOS.filter((p) => !p.aprende), opcional = (p) => /★/.test(p.nivel || ""), abierto = (p) => !!SOL || PASOS.slice(0, PASOS.indexOf(p)).every((q) => D.hechos[q.id] || opcional(q)), parqueAbierto = () => !!SOL || !!D.hechos.e3;
const M = crearMundo($("#lienzo")), S = crearSonido(), Ed = crearEditor({ alCambiar: cambio, alTocar: (t) => avisar(t) });
let pag = "", paso = null, sim = null, corre = false, vel = 1, resto = 0, elegido = null, comprar = null, moviendo = null, informe = null, tAviso = 0;
document.fonts.load("20px Shrikhand", "Parque"); document.fonts.load("700 20px 'Baloo 2'");

function avisar(t, mal = false, dura = 6) { const a = $("#aviso"); a.hidden = !t; a.innerHTML = t || ""; a.classList.toggle("mal", mal); clearTimeout(tAviso); if (t && dura) tAviso = setTimeout(() => (a.hidden = true), dura * 1000); }
const plata = (n) => "$" + Math.round(n).toLocaleString("es-EC", { useGrouping: false });
function ir(a, id) {
  pag = a; corre = false; vel = 1; resto = 0; comprar = moviendo = elegido = null; Ed.cerrar(); avisar(""); $("#globos").innerHTML = ""; M.marcar(null); $("#vel").textContent = "×1";
  document.body.dataset.pag = a; $("#inicio").hidden = a !== "inicio"; $("#mapa").hidden = a !== "mapa"; $("#alto").hidden = a === "inicio"; M.corre = a !== "mapa";
  if (a === "inicio") { const p = EJ.find((e) => e.id === "e3"), f = (x, w, l) => [{ a: "abrir" }, { a: "esperar", s: 8 }, { a: "cerrar" }, { a: "luces", n: 1 }, { a: "repetir", n: x, c: [{ a: "cambiar", n: 20 }, { a: "esperar", s: 1 }] }, { a: "esperar", s: w }, { a: "repetir", n: x, c: [{ a: "cambiar", n: -20 }, { a: "esperar", s: 1 }] }, { a: "luces", n: 0 }]; sim = new Sim({ juegos: [{ id: "f0", t: "carrusel", prog: f(3, 14) }], llegan: [["familia", 12], ["nino", 12]] }); sim.nocheFija = 0.22; sim.sinfin = true; for (let i = 0; i < 12 / DT; i++) sim.paso(); M.cargar(sim, { solo: true }); M.vista("inicio", true); corre = true; pintarInicio(); }
  if (a === "mapa") { $("#atras").textContent = "← Inicio"; cabeza("", "Atracciones"); pintarMapa(); }
  if (a === "paso") { paso = PASOS.find((p) => p.id === id); $("#atras").textContent = "← Atracciones"; const n = EJ.indexOf(paso); cabeza("Carrusel", paso.aprende ? "Aprende" : `Ejercicio ${n + 1} de ${EJ.length}`); const prog = paso.aprende ? copia(paso.prog) : (D.progs[paso.id] ||= copia(paso.prog)); Ed.abrir(prog, { bloques: paso.bloques, fijo: paso.aprende, maximo: paso.meta?.bloques }); paso.actual = prog; tarjeta(); reponer(); M.vista("solo", true); if (paso.aprende) corre = true; }
  if (a === "parque") { $("#atras").textContent = "← Inicio"; cabeza("", "Mi parque"); reponer(); M.vista("parque", true); tienda(); escoger(null); if (!D.parque.cosas.length) avisar("Escoge un carrusel abajo y toca un círculo del parque para ponerlo.", false, 0); }
  botones(); location.hash = a === "inicio" ? "" : a === "paso" ? id : a;
}
const cabeza = (d, t) => { $("#donde").textContent = d; $("#donde").hidden = !d; $("#titulo").textContent = t; };
function botones() {
  const b = $("#iniciar"), e = pag === "paso" && !paso.aprende, p = pag === "parque"; b.hidden = !e && !p; b.disabled = p && !D.parque.cosas.some((c) => TIENDA[c.t].juego); b.textContent = corre ? "■ Parar" : p ? "▶ Abrir el parque" : "▶ Iniciar"; b.classList.toggle("alto", corre);
  $("#dinero").hidden = !p; $("#dinero").textContent = plata(D.parque.dinero + (corre && p ? sim.caja : 0)); $("#tienda").hidden = !p || corre; $("#tablero").hidden = p && !elegido; $("#tarjeta").hidden = pag !== "paso";
  const n = S.nivel; $("#son").innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${n ? '<path d="M16.5 9a4 4 0 0 1 0 6"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}${n > 1 ? '<path d="M19 6.5a8 8 0 0 1 0 11"/>' : ""}</svg>`; $("#son").setAttribute("aria-label", ["Sonido apagado", "Sonido suave", "Sonido fuerte"][n]);
}
function reponer() {
  if (pag === "parque") { sim = new Sim(armar(D.parque)); M.cargar(sim); } else { sim = new Sim({ juegos: [{ id: "f0", t: "carrusel", prog: paso.actual }], llegan: paso.llegan }); sim.nocheFija = paso.noche || 0; M.cargar(sim, { solo: true }); }
  resto = 0; Ed.iluminar(null);
}
function cambio() { document.querySelectorAll(".culpa").forEach((q) => q.classList.remove("culpa")); guardar(); if (pag === "paso") { if (corre || sim.t > 0) { corre = false; reponer(); avisar(""); botones(); } } }

/* ---- Inicio y atracciones ---- */
function pintarInicio() {
  const n = EJ.filter((e) => D.hechos[e.id]).length;
  $("#inicio").innerHTML = `<a class="juegos" id="aJuegos" href="../"${location.protocol === "file:" ? " hidden" : ""}>← Juegos</a><div class="cartel"><h1>Parque 3D</h1><p>Programa cada atracción, que la gente salga contenta y haz crecer tu propio parque.</p><button class="grande" id="iJugar">▶ ${n ? "Seguir jugando" : "Empezar a jugar"}</button><button class="claro" id="iParque"${parqueAbierto() ? "" : " disabled"}>Mi parque${parqueAbierto() ? "" : "<small>Se abre al ganar el ejercicio 3</small>"}</button>${n || D.parque.mejor ? `<p class="va">${n} de ${EJ.length} ejercicios${D.parque.mejor ? ` · tu mejor día: ${plata(D.parque.mejor)}` : ""}</p>` : ""}</div>`;
  $("#iJugar").onclick = () => ir("mapa"); $("#iParque").onclick = () => ir("parque");
}
const DIBUJO = {
  carrusel: '<path class="a" d="M8 26 40 8l32 18v6H8z"/><path class="b" d="M29 14 40 8l11 6 5 18H24z"/><path class="l" d="M16 32v28M40 32v28M64 32v28M8 62h64"/><path class="c" d="M12 48q2-8 9-6l5-6 3 7-4 3v6H14zM36 52q2-8 9-6l5-6 3 7-4 3v6H38z"/>',
  rueda: '<path class="l" d="M40 34 24 68M40 34l16 34M18 68h44"/><circle class="l" cx="40" cy="34" r="25"/><path class="l" d="M15 34h50M40 9v50M22 16l36 36M58 16 22 52"/><g class="a"><circle cx="40" cy="9" r="6"/><circle cx="40" cy="59" r="6"/></g><g class="c"><circle cx="15" cy="34" r="6"/><circle cx="65" cy="34" r="6"/></g><g class="b"><circle cx="22" cy="16" r="6"/><circle cx="58" cy="16" r="6"/><circle cx="22" cy="52" r="6"/><circle cx="58" cy="52" r="6"/></g>',
  barco: '<path class="l" d="M40 12 20 68M40 12l20 56M40 12 28 48M40 12l14 32"/><path class="c" d="M12 44q28 14 56-10-4 26-26 28T12 44z"/><circle class="a" cx="40" cy="12" r="5"/>',
  montana: '<path class="l" d="M6 66V46Q20 6 34 40q10 24 20-4 8-24 20 4v26M20 26v40M44 50v16M60 28v38"/><path class="a" d="M22 18l12 14-7 6-11-14z"/><path class="c" d="m35 33 7 11-8 5-6-10z"/>',
  show: '<path class="l" d="M10 64h60"/><path class="l" d="M40 60V30M40 30q-10-14-18 0M40 30q10-14 18 0M40 34q-20-8-26 14M40 34q20-8 26 14"/><path class="a" d="m40 6 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>',
};
function pintarMapa() {
  const sig = PASOS.find((p) => !D.hechos[p.id] && abierto(p)) || PASOS[PASOS.length - 1];
  $("#mapa").innerHTML = `<div class="dos"><div class="boletos">${ATRACCIONES.map((a, i) => `<div class="boleto${a.lista ? " activo" : ""}"><svg viewBox="0 0 80 74" aria-hidden="true">${DIBUJO[a.id]}</svg><div><h2>${a.nombre}</h2><p>${a.que}</p></div><span class="talon">${a.lista ? `${EJ.filter((e) => D.hechos[e.id]).length} de ${EJ.length}` : "Pronto"}</span></div>`).join("")}</div>
  <div class="hojaE"><h2>Carrusel</h2><p>Con los ejercicios 1, 2 y 3 se abre «Mi parque». Los dos últimos son un reto extra.</p><ol>${PASOS.map((p) => `<li><button data-p="${p.id}"${abierto(p) ? "" : " disabled"} class="${p.aprende ? "apr" : ""}${p === sig ? " sig" : ""}"><i>${D.hechos[p.id] ? "✓" : p.aprende ? "▷" : EJ.indexOf(p) + 1}</i><b>${p.nombre}</b><span>${p.aprende ? "Aprende" : p.nivel}</span></button></li>`).join("")}</ol><button class="grande" id="mSeguir">▶ ${D.hechos[sig.id] ? "Repetir el último" : "Seguir"}</button><button class="claro" id="mParque"${parqueAbierto() ? "" : " disabled"}>Mi parque</button></div></div>`;
  $("#mSeguir").onclick = () => ir("paso", sig.id); $("#mParque").onclick = () => ir("parque"); $("#mapa").querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => ir("paso", b.dataset.p)));
}

/* ---- Ejercicios ---- */
function tarjeta() {
  const p = paso; $("#tarjeta").innerHTML = `<p class="z">${p.aprende ? "Aprende" : p.nivel}</p><h2>${p.nombre}</h2>${p.txt.map((t) => `<p>${t}</p>`).join("")}${p.nota ? `<p class="nota">${p.nota}</p>` : ""}${p.hacer ? `<p class="hacer">${p.hacer}</p>` : ""}${p.pista ? `<details><summary>Una pista</summary><p>${p.pista}</p></details>` : ""}${p.aprende ? '<button class="si" id="tSig">Siguiente →</button>' : ""}`; $("#tarjeta").scrollTop = 0;
  $("#ficha").innerHTML = p.aprende ? "<h2>Míralo funcionar</h2><p>El programa ya está hecho y se está ejecutando.</p>" : `<h2>Tu programa</h2>${SOL ? '<div class="acc3"><button id="solucion">Ver solución</button></div>' : ""}<p>${p.bloques.length > 6 ? "Toca un bloque para agregarlo o arrástralo a su lugar. En los números también puedes escribir x." : "Toca un bloque para agregarlo o arrástralo a su lugar."}</p>`;
  if ($("#solucion")) $("#solucion").onclick = () => Ed.poner(SOL[p.id]); if (p.aprende) $("#tSig").onclick = () => { D.hechos[p.id] = 1; guardar(); ir("paso", PASOS[PASOS.indexOf(p) + 1].id); };
}
function terminar(r) {
  corre = false; botones(); if (!r.bien) { S.suena("pierde"); avisar(r.txt, true, 0); if (r.b) Ed.culpar(r.b); return; }
  const antes = parqueAbierto(); D.hechos[paso.id] = 1; guardar(); S.suena("gana"); const s = sim, i = PASOS.indexOf(paso), sig = PASOS[i + 1], abre = !antes && parqueAbierto();
  $("#fTit").textContent = "¡Lo lograste!"; $("#fCuerpo").innerHTML = `<p>${paso.meta.contento ? `<b>${s.cuenta.contento}</b> personas salieron contentas` : `<b>${s.cuenta.dieron}</b> personas dieron su vuelta`} en <b>${Math.round(s.t)}</b> segundos, con <b>${contar(paso.actual)}</b> bloques.</p>${paso.id === "e1" ? "<p>Todavía bajan aburridos porque va despacio. Eso se arregla más adelante.</p>" : ""}${abre ? "<p class='premio'>Se abrió «Mi parque». Ya puedes comprar tu primer carrusel, y viene con este programa.</p>" : ""}${!sig ? "<p class='premio'>Terminaste el carrusel. La rueda moscovita llega en la siguiente entrega.</p>" : ""}`;
  const bs = [sig && [sig.aprende ? "Aprender lo siguiente" : "Siguiente ejercicio", () => ir("paso", sig.id), "si"], (abre || !sig) && ["Ir a mi parque", () => ir("parque"), sig ? "no" : "si"], ["Quedarme aquí", () => {}, "no"]].filter(Boolean); dialogo(bs);
}
function dialogo(bs) { const B = $("#fBot"); B.innerHTML = ""; for (const [t, f, c] of bs) { const b = document.createElement("button"); b.className = c; b.textContent = t; b.onclick = () => { $("#fin").close(); f(); }; B.append(b); } $("#fin").showModal(); }

/* ---- Mi parque ---- */
let fotos = null; const juegosP = () => D.parque.cosas.filter((c) => TIENDA[c.t].juego), libre = (i) => !D.parque.cosas.some((c) => c.l === i);
function tienda() {
  if (!fotos) { fotos = {}; for (const t of Object.keys(TIENDA)) fotos[t] = M.foto(t); }
  $("#tienda").innerHTML = Object.entries(TIENDA).map(([t, q]) => `<button data-t="${t}" aria-pressed="${comprar === t}" class="${q.precio > D.parque.dinero ? "caro" : ""}" title="${q.que}"><img src="${fotos[t]}" alt=""><span>${q.nombre}</span><b>${plata(q.precio)}</b></button>`).join("");
  $("#tienda").querySelectorAll("button").forEach((b) => (b.onclick = () => { const t = b.dataset.t; moviendo = null; if (comprar === t) { comprar = null; avisar(""); } else if (TIENDA[t].precio > D.parque.dinero) { comprar = null; avisar(`Te faltan ${plata(TIENDA[t].precio - D.parque.dinero)}. Abre el parque para ganar más.`, true); } else { comprar = t; avisar(`${TIENDA[t].que} Toca un círculo libre para ponerlo.`, false, 0); } tienda(); marcas(); }));
}
const marcas = () => M.marcar(comprar || moviendo ? (i) => (libre(i) ? "#FFE27A" : null) : (i) => (elegido && elegido.l === i ? "#FFFFFF" : null));
function escoger(c) {
  elegido = c; marcas(); const F = $("#ficha"); $("#editor").classList.toggle("nada", !c || !TIENDA[c.t].juego); $("#tablero").hidden = !c || !TIENDA[c.t].juego;
  if (!c) { Ed.cerrar(); $("#programa").innerHTML = $("#paleta").innerHTML = ""; F.innerHTML = informe ? informeHtml() : `<h2>Tu parque</h2><p>Cada día dura 2 minutos, de la tarde a la noche. Gana quien haga más dinero en un solo día.</p><ul class="quien">${Object.values(GENTE).map((g) => `<li><i style="background:${g.color}"></i><b>${g.nombre}</b> ${g.min ? `de ${g.min} a ${g.top}` : `hasta ${g.top}`}</li>`).join("")}</ul><p>Todos quieren 3 vueltas. Un contento paga $4 y uno aburrido $2; un mareado, solo $1. De noche, con luces prendidas, los contentos dejan $1 más.</p><p>Toca un carrusel para programarlo.</p>`; return; }
  const q = TIENDA[c.t], fij = corre; let h = `<h2>${q.nombre}</h2>`;
  if (q.juego) { h += `<div class="pub" role="group" aria-label="Para quién">${[["todos", "Todos"], ...Object.entries(GENTE).map(([k, g]) => [k, g.nombre])].map(([k, t]) => `<button data-pub="${k}" aria-pressed="${(c.pub || "todos") === k}"${fij ? " disabled" : ""}>${t}</button>`).join("")}</div><p>${(c.pub || "todos") === "todos" ? "El letrero deja entrar a todos: niños, familias y jóvenes, mezclados." : `Solo entran ${GENTE[c.pub].los}: ${GENTE[c.pub].min ? `quieren entre ${GENTE[c.pub].min} y ${GENTE[c.pub].top}` : `aguantan hasta ${GENTE[c.pub].top}`}.`}${c.rapido ? " Con motor rápido, marea un cambio de más de 18 en un segundo." : ""}</p>`; } else h += `<p>${q.que}</p>`;
  if (!fij) h += `<div class="acc3">${c.t === "carrusel" && !c.rapido ? `<button id="cRap" title="Da 30 % más de vueltas, pero cambia de velocidad con más fuerza">Motor rápido ${plata(RAPIDO)}</button>` : ""}<button id="cMov">Mover</button><button id="cVen">Vender por ${plata(vale(c))}</button></div>`;
  F.innerHTML = h; F.querySelectorAll("[data-pub]").forEach((b) => (b.onclick = () => { c.pub = b.dataset.pub; guardar(); reponer(); escoger(c); }));
  if (!fij) { if ($("#cRap")) $("#cRap").onclick = () => { if (D.parque.dinero < RAPIDO) return avisar(`Te faltan ${plata(RAPIDO - D.parque.dinero)}.`, true); D.parque.dinero -= RAPIDO; c.rapido = true; S.suena("compra"); guardar(); reponer(); botones(); tienda(); escoger(c); avisar("Ahora da más vueltas en menos tiempo, pero 20 de golpe ya marea. Revisa tu programa."); }; $("#cMov").onclick = () => { moviendo = c; comprar = null; marcas(); avisar("Toca un círculo libre para llevarlo ahí.", false, 0); }; $("#cVen").onclick = () => { D.parque.cosas.splice(D.parque.cosas.indexOf(c), 1); D.parque.dinero += vale(c); if (!juegosP().length && D.parque.dinero < TIENDA.carrusel.precio) D.parque.dinero = TIENDA.carrusel.precio; S.suena("compra"); guardar(); reponer(); botones(); tienda(); escoger(null); }; }
  if (q.juego) Ed.abrir(c.prog, { bloques: c.t === "carruselA" ? ["vuelta", "esperar"] : Object.keys(BLOQUES).filter((b) => b !== "vuelta"), fijo: fij }); else Ed.cerrar();
}
const vale = (c) => Math.round((TIENDA[c.t].precio + (c.rapido ? RAPIDO : 0)) * 0.8);
function tocar(ev) {
  if (pag !== "parque") return; const i = M.donde(ev); if (i < 0) { if (!comprar && !moviendo) { informe = corre ? informe : null; escoger(null); } return; } const c = D.parque.cosas.find((q) => q.l === i);
  if (!corre && (comprar || moviendo)) { if (c) return avisar("Ese lugar ya está ocupado. Escoge un círculo amarillo.", true); let q = moviendo; if (q) q.l = i; else { D.parque.dinero -= TIENDA[comprar].precio; q = { id: "c" + D.parque.n++, t: comprar, l: i }; if (TIENDA[q.t].juego) q.prog = q.t === "carruselA" ? [{ a: "vuelta" }] : copia(D.hechos.e3 ? D.progs.e3 : SOL ? SOL.e3 : PASOS[0].prog), (q.pub = q.t === "carruselA" || juegosP().length === 0 ? "familia" : "todos"); D.parque.cosas.push(q); } S.suena("compra"); comprar = moviendo = null; avisar(""); guardar(); reponer(); botones(); tienda(); escoger(TIENDA[q.t].juego ? q : null); return; }
  if (c) escoger(c); else escoger(null);
}
function cerrarDia() {
  corre = false; const g = Math.max(-D.parque.dinero, Math.round(sim.caja)), mejor = g > D.parque.mejor; D.parque.dinero += g; D.parque.turnos++; if (mejor) D.parque.mejor = g; if (!juegosP().length && D.parque.dinero < TIENDA.carrusel.precio) D.parque.dinero = TIENDA.carrusel.precio; guardar(); S.suena("gana");
  informe = { g, mejor, c: { ...sim.cuenta }, causas: Object.entries(sim.causas).sort((a, b) => b[1].n - a[1].n), j: sim.juegos.map((j) => ({ id: j.id, gana: j.gana, c: { ...j.cuenta }, fueron: j.fueron, pub: j.pub })) }; reponer(); tienda(); botones(); escoger(null);
  $("#fTit").textContent = mejor ? "¡Tu mejor día!" : "Se cerró el parque"; $("#fCuerpo").innerHTML = informeHtml(true); dialogo([["Seguir", () => {}, "si"]]);
}
function informeHtml(grande) {
  const f = informe, c = f.c, L = []; const por = f.causas[0]; if (por) L.push(CAUSAS[por[0]](por[1])); if (c.sinjuego > c.vino * 0.2) L.push(`${c.sinjuego} personas no encontraron un juego para su edad. Compra otro carrusel o cambia un letrero.`); if (c.fueron > 5) L.push(`${c.fueron} se cansaron de la fila. Haz funciones más cortas, o compra otro carrusel.`); if (!L.length) L.push("Todo salió bien. Para ganar más, compra otro carrusel o acorta las esperas.");
  return `${grande ? "" : "<h2>El último día</h2>"}<p class="gana">${plata(f.g)}</p><ul class="caras">${[["contento", "contentos"], ["aburrido", "aburridos"], ["mareado", "mareados"], ["asustado", "asustados"]].filter(([k]) => c[k] || k === "contento").map(([k, t]) => `<li class="${k}"><b>${c[k]}</b> ${t}</li>`).join("")}</ul>${f.j.length > 1 ? `<table><tr><th>Carrusel</th><th>Contentos</th><th>Ganó</th></tr>${f.j.map((j, i) => `<tr><td>${i + 1}. ${j.pub === "todos" ? "Todos" : GENTE[j.pub].nombre}</td><td>${j.c.contento} de ${j.c.contento + j.c.aburrido + j.c.mareado + j.c.asustado}</td><td>${plata(j.gana)}</td></tr>`).join("")}</table>` : ""}${c.dulces ? `<p>Espumillas: ${plata(c.dulces * 2)}</p>` : ""}${L.map((t) => `<p class="nota">${t}</p>`).join("")}`;
}

/* ---- Cada cuadro ---- */
const marca = $("#marcador"), graf = $("#grafica"), gx = graf.getContext("2d"); let tG = 0, txtM = "", txtL = "", visto = 0;
function avanzar(n) { while (n-- > 0 && corre) { sim.paso(); if (pag === "paso" && !paso.aprende) { const r = evaluar(paso, sim); if (r) terminar(r); } else if (pag === "parque" && sim.t >= TURNO) cerrarDia(); else if (pag === "inicio" || (pag === "paso" && paso.aprende)) sinFin(); } }
M.alCuadro = (dt) => {
  if (corre) { resto += dt * vel; const n = Math.min(12, Math.floor(resto / DT)); resto = Math.min(resto - n * DT, DT); avanzar(n); }
  M.vel = corre ? vel : 0; S.mirar(sim, corre && pag !== "inicio" && sim.juegos.some((j) => j.luz)); if ((tG += dt) < 0.06) return; tG = 0; if (pag === "inicio" || pag === "mapa") return;
  const j = pag === "parque" ? elegido && sim.juegos.find((q) => q.id === elegido.id) : sim.juegos[0]; Ed.iluminar(corre && j && !j.falla ? j.bloque : null);
  const m = pag === "parque" ? (corre ? [["Tiempo", Math.max(0, Math.ceil(TURNO - sim.t)) + " s"], ["Contentos", sim.cuenta.contento], ["Fama", Math.round(sim.rep)]] : D.parque.mejor ? [["Mejor día", plata(D.parque.mejor)]] : []) : paso.aprende ? [] : [["Tiempo", Math.max(0, Math.ceil(paso.meta.s - sim.t)) + " s"], [paso.meta.contento ? "Contentos" : "Dieron su vuelta", `${llevan(paso, sim)} de ${paso.meta.contento || paso.meta.dieron}`]], h = m.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(""); if (h !== txtM) marca.innerHTML = txtM = h; if (corre && pag === "parque") { $("#dinero").textContent = plata(D.parque.dinero + sim.caja); globos(); }
  if (j) { const l = `<li class="${j.falla ? "mal" : j.puerta ? "abre" : ""}">${j.falla ? "Revisando" : j.puerta ? "Puerta abierta" : "Puerta cerrada"}</li><li>Adentro <b>${j.asientos.filter(Boolean).length}</b> de 12</li><li>Vueltas <b>${(Math.floor(j.vueltas * 10) / 10).toLocaleString("es-EC", { minimumFractionDigits: 1 })}</b></li>${Object.values(j.vars).some(Boolean) ? `<li>${Object.entries(j.vars).filter(([, v]) => v).map(([k, v]) => `${k} = <b>${Math.round(v * 10) / 10}</b>`).join(" · ")}</li>` : ""}`; if (l !== txtL) $("#lucesT").innerHTML = txtL = l; grafica(j); }
};
/* En las muestras y en la portada la fila no se acaba */
function sinFin() { const j = sim.juegos[0], t = pag === "inicio" ? ["familia", "nino", "joven"][sim.nac % 3] : null; if (paso && paso.id === "a3" && pag === "paso") { if (sim.t > 95) reponer(); return; } if (j.fila.length < 12) { const p = sim.nace(t || paso.llegan[0][0]); p.j = j; p.st = "llega"; j.fila.push(p); const k = j.fila.length - 1; sim.andar(p, { x: 0, z: 0 }, j.lug.camino); sim.acomodar(j); if (pag === "inicio") p.t = "nino" === t ? "nino" : "familia"; } }
function grafica(j) {
  const w = graf.clientWidth, h = graf.clientHeight, d = Math.min(2, devicePixelRatio); if (!w) return; if (graf.width !== Math.round(w * d)) { graf.width = Math.round(w * d); graf.height = Math.round(h * d); } const x = gx; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); const Y = (v) => h - 6 - (v / 100) * (h - 14), X = (i) => 30 + (i / 400) * (w - 34), H = j.hist, lim = j.rapido ? CAR.bruscoRapido : CAR.brusco;
  const ad = j.asientos.find(Boolean), g = ad && GENTE[ad.t]; if (g && (pag !== "parque" || j.pub !== "todos")) { x.fillStyle = "rgba(47,160,110,.22)"; x.fillRect(30, Y(g.top), w - 34, Y(g.min) - Y(g.top)); }
  x.font = "600 13px 'Baloo 2',sans-serif"; x.fillStyle = "#6B5A48"; x.textAlign = "right"; x.textBaseline = "middle"; x.strokeStyle = "rgba(59,38,24,.16)"; x.lineWidth = 1; for (const v of [0, 50, 100]) { x.fillText(v, 25, Y(v)); x.beginPath(); x.moveTo(30, Y(v)); x.lineTo(w - 4, Y(v)); x.stroke(); }
  x.lineWidth = 3; x.lineJoin = "round"; let rojo = null; const de = 400 - H.length; for (let i = 1; i < H.length; i++) { const r = i > 20 && Math.abs(H[i] - H[i - 20]) > lim; if (r !== rojo) { if (rojo !== null) x.stroke(); x.beginPath(); x.moveTo(X(de + i - 1), Y(H[i - 1])); x.strokeStyle = r ? "#D2381F" : "#12686B"; rojo = r; } x.lineTo(X(de + i), Y(H[i])); } if (rojo !== null) x.stroke();
}
function globos() { const G = $("#globos"); for (const e of sim.eventos) if (e.t > visto && e.plata) { if (G.children.length > 14) break; const p = M.aPantalla(e.x + (Math.random() - 0.5), 2.4, e.z), s = document.createElement("span"); s.textContent = "+$" + e.plata; s.style.left = p.x + "px"; s.style.top = p.y + "px"; s.onanimationend = () => s.remove(); G.append(s); } visto = sim.t; }

/* ---- Botones ---- */
$("#atras").onclick = () => ir(pag === "paso" ? "mapa" : "inicio");
$("#iniciar").onclick = () => { avisar(""); document.querySelectorAll(".culpa").forEach((q) => q.classList.remove("culpa")); if (corre) { corre = false; reponer(); } else { if (pag === "paso" && !paso.actual.length) return avisar("Todavía no hay programa. Agrega bloques primero.", true); if (pag === "paso" && paso.meta.bloques < contar(paso.actual)) return avisar(`Tienes ${contar(paso.actual)} bloques y el máximo es ${paso.meta.bloques}. Busca lo que se repite.`, true); reponer(); corre = true; visto = 0; comprar = moviendo = null; informe = null; if (pag === "parque") { const vacio = juegosP().find((c) => !c.prog.length); if (vacio) { corre = false; escoger(vacio); avisar("A este carrusel le falta su programa.", true); return botones(); } } } botones(); if (pag === "parque") escoger(elegido); $("#globos").innerHTML = ""; };
$("#vel").onclick = () => { vel = vel === 1 ? 2 : vel === 2 ? 4 : 1; $("#vel").textContent = "×" + vel; };
$("#son").onclick = () => { S.cambiar(); botones(); }; $("#gIzq").onclick = () => M.girar(-0.35); $("#gDer").onclick = () => M.girar(0.35); $("#zMas").onclick = () => M.acercar(0.8); $("#zMen").onclick = () => M.acercar(1.25); $("#cIni").onclick = () => M.vista(pag === "parque" ? "parque" : "solo");
$("#verCod").onclick = () => { const c = $("#codigo"), v = c.hidden; c.hidden = !v; $("#programa").hidden = v; $("#verCod").setAttribute("aria-pressed", v); $("#verCod").textContent = v ? "Bloques" : "Código"; };
{ let q = null; $("#lienzo").addEventListener("pointerdown", (e) => (q = [e.clientX, e.clientY])); $("#lienzo").addEventListener("pointerup", (e) => { if (q && Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 6) tocar(e); q = null; }); }
addEventListener("keydown", (e) => { if (e.key === "Escape" && (comprar || moviendo)) { comprar = moviendo = null; avisar(""); marcas(); tienda(); } });
if (/[?&]prueba/.test(location.search)) window.PARQUE = { M, ir, avanzar: (q) => avanzar(Math.round(q / DT)), get sim() { return sim; }, get D() { return D; }, set vel(v) { vel = v; }, get corre() { return corre; } };
const h = location.hash.slice(1), ph = PASOS.find((p) => p.id === h); ir(...(h === "mapa" ? ["mapa"] : h === "parque" && parqueAbierto() ? ["parque"] : ph && abierto(ph) ? ["paso", h] : ["inicio"]));
