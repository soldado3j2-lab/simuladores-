"use strict";
/* Pantalla «Conectar»: el tablero con todas las piezas. Se toca un punto y luego otro (o se arrastra) para poner un cable. */
const cx = { sel: null, cable: -1, guia: [], raton: null };
const TAB = [1000, 640];
/* Dónde queda cada punto: x, y, y hacia dónde sale el cable */
function puntosTablero(r) {
  const P = new Map(), e = (b) => etDrv(b, r.controlador), pon = (id, x, y, nx, ny, t) => P.set(id, { id, x, y, nx, ny, t });
  ["s2", "s3", "s4"].filter((s) => haySensor(s, r.sensores)).forEach((s) => { const x0 = (r.dist ? { s2: 36, s4: 150, s3: 264 } : { s2: 46, s4: 206, s3: 366 })[s]; ["+", "−", "OUT"].forEach((n, j) => pon(s + ":" + n, x0 + (r.dist ? 20 + j * 34 : 28 + j * 38), 104, 0, 1, n)); });
  if (r.dist) ["+", "Trig", "Echo", "−"].forEach((n, j) => pon("us:" + n, 399 + j * 36, 104, 0, 1, n)); /* con el sensor de distancia los demás se juntan para que quepa */
  for (let c = 1; c <= 10; c++) { const x = 566 + (c - 1) * 40; pon("r-:" + c, x, 112, 0, 1, "−"); pon("r+:" + c, x, 138, 0, 1, "+"); for (let f = 1; f <= 3; f++) pon(`c${c}:${f}`, x, 12 + f * 24, 0, 1, ""); }
  [...PINES].reverse().forEach((p, i) => pon("uno:" + p, 78 + i * 38, 262, 0, -1, String(p))); [["5V", "5V"], ["GND1", "GND"], ["GND2", "GND"], ["VIN", "VIN"]].forEach(([n, t], i) => pon("uno:" + n, 240 + i * 62, 430, 0, 1, t));
  [1, 2, 3, 4].forEach((k) => { pon("drv:IN" + k, 622 + (k - 1) * 40, 262, 0, -1, e("IN" + k)); pon("drv:OUT" + k, 774, 292 + (k - 1) * 36, 1, 0, e("OUT" + k)); }); pon("drv:+12V", 640, 430, 0, 1, e("+12V")); ctlDe(r.controlador).extra.forEach((x, i) => { pon("drv:X" + (i + 1), 614, 298 + i * 27, -1, 0, x[0]); P.get("drv:X" + (i + 1)).carril = 586 - i * 9; }); pon("drv:GND", 712, 430, 0, 1, "GND");
  pon("mi:+", 866, 226, -1, 0, "+"); pon("mi:−", 866, 264, -1, 0, "−"); pon("md:+", 866, 398, -1, 0, "+"); pon("md:−", 866, 436, -1, 0, "−"); pon("bat:+", 470, 566, 0, -1, "+"); pon("bat:−", 540, 566, 0, -1, "−");
  return P;
}
/* Los pines extra del controlador suben por el pasillo entre las dos placas, para no tapar los nombres */
const curvaCable = (a, b) => { if (b.carril) [a, b] = [b, a]; if (a.carril && b.id && b.y < 230) return `M${a.x} ${a.y}C${a.carril} ${a.y} ${a.carril} ${a.y} ${a.carril} ${a.y - 24}L${a.carril} 250C${a.carril} 180 ${b.x} ${b.y + 90} ${b.x} ${b.y}`; const l = Math.max(34, Math.min(120, Math.hypot(a.x - b.x, a.y - b.y) * 0.42)); return `M${a.x} ${a.y}C${a.x + a.nx * l} ${a.y + a.ny * l} ${b.x + b.nx * l} ${b.y + b.ny * l} ${b.x} ${b.y}`; };
const PLACA_C = { l298: ["#B3262E", "#23803F"], l293: ["#1F4FA8", "#15181E"], drv: ["#5E2F8F", "#15181E"], tb: ["#23613A", "#15181E"] };
function dibujoTablero(r, P, c) {
  const caja = (x, y, w, h, f, q = 10, m = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${m}/>`, txt = (x, y, t, q = "") => `<text x="${x}" y="${y}" ${q}>${t}</text>`, luz = (x, y, on, col = "#4CE07A") => `<circle cx="${x}" cy="${y}" r="6" fill="${on ? col : "#0005"}" ${on ? `style="filter:drop-shadow(0 0 5px ${col})"` : ""}/>`;
  let s = "";
  for (const id of ["s2", "s3", "s4"]) if (haySensor(id, r.sensores)) { const x = P.get(id + ":+").x - (r.dist ? 20 : 28), an = r.dist ? 108 : 132; s += caja(x, 22, an, 92, "#1D4C9E") + `<circle cx="${x + 34}" cy="44" r="11" fill="#E8EDF2"/><circle cx="${x + 62}" cy="44" r="11" fill="#15171B"/>` + luz(x + an - 18, 40, c.sen[id], "#FF6A5E") + txt(x + an / 2, 76, nombreSensor(id, r.sensores).replace("Sensor ", "").replace("del centro", "Centro").replace(/^./, (q) => q.toUpperCase()), 'class="n"'); }
  if (r.dist) s += caja(378, 22, 150, 92, "#1F5FA8") + [414, 492].map((x) => `<circle cx="${x}" cy="44" r="16" fill="#C9CED6" stroke="#7D848D"/><circle cx="${x}" cy="44" r="10" fill="#3A3F47"/>`).join("") + luz(453, 40, c.us) + txt(453, 76, "Distancia", 'class="n"');
  s += caja(536, 12, 424, 148, "#F7F7F3", 8, 'stroke="#C9CDD8"') + txt(800, 588, "Protoboard: un riel entero es un solo punto.", 'class="d"') + txt(800, 608, "Cada columna también.", 'class="d"') + `<path d="M548 98H948" stroke="#2E6FCE" stroke-width="2"/><path d="M548 152H948" stroke="#D7262B" stroke-width="2"/>` + txt(548, 117, "−", 'class="d" style="font-size:17px"') + txt(548, 143, "+", 'class="d" style="font-size:17px;fill:#b3261e"');
  s += caja(46, 234, 480, 224, "#0B7F8E", 12) + caja(62, 250, 450, 26, "#15181E", 5) + caja(218, 418, 230, 24, "#15181E", 5) + caja(30, 318, 56, 54, "#B9C0CA", 5) + caja(240, 340, 150, 30, "#15181E", 4) + txt(286, 322, "ARDUINO UNO", 'class="n" style="font-size:19px"') + luz(430, 355, c.ard) + txt(448, 360, "ON", 'class="n" style="text-anchor:start"');
  const k = ctlDe(r.controlador), nx = k.extra.length, [fondo, borne] = PLACA_C[r.controlador]; s += caja(596, 234, 196, 224, fondo, 12) + caja(606, 250, 152, 26, "#15181E", 5) + caja(764, 278, 22, 146, borne, 4) + caja(618, 418, 122, 24, borne, 4) + (nx ? caja(603, 286, 22, nx * 27 - 3, "#15181E", 4) : "");
  s += (r.controlador === "l298" ? caja(646, 304, 76, 66, "#23262E", 5) + `<path d="M656 304v66M668 304v66M680 304v66M692 304v66M704 304v66" stroke="#4a4f5c" stroke-width="4"/>` : r.controlador === "l293" ? `<path d="M676 300v68M716 300v68" stroke="#C9CDD8" stroke-width="7" stroke-dasharray="5 6"/>` + caja(679, 296, 34, 76, "#15181E", 3) + `<circle cx="696" cy="303" r="3.5" fill="#4a4f5c"/>` : `<path d="M678 312v44M714 312v44" stroke="#C9CDD8" stroke-width="6" stroke-dasharray="3 3.8"/>` + caja(681, 310, 30, 48, "#15181E", 3)) + txt(694, 388, "Controlador", 'class="n" style="font-size:11.5px"') + txt(694, 404, k.nombre, 'class="n"') + luz(776, 254, c.on[0] && c.on[1]);
  for (const [id, y, t] of [["mi", 204, "Motor izquierdo"], ["md", 376, "Motor derecho"]]) s += caja(866, y, 74, 84, COLOR_MOTOR[r.motores]) + caja(940, y + 14, 34, 56, "#C3C9D2", 6) + txt(908, y + 104, (es4(r) ? t.replace("Motor", "2 motores").replace("izquierdo", "izq.").replace("derecho", "der.") : t), 'class="d"');
  s += caja(420, 552, 170, 74, "#22262E") + caja(434, 590, 142, 26, { nueve: "#E8751A", pilas: "#D8B04A", litio: "#3B7DD8" }[r.bateria], 8) + txt(505, 609, "Batería: " + PIEZAS.bateria[r.bateria].nombre, 'class="d" style="fill:#14161c"');
  return s;
}
function pintaTablero() {
  const r = robotAct(), P = puntosTablero(r), c = cableado(r), W = r.cables, uso = new Set(W.flatMap((w) => [w[0], w[1]]));
  const cab = W.map((w, i) => { const a = P.get(w[0]), b = P.get(w[1]); if (!a || !b) return ""; const d = curvaCable(a, b); return `<g class="cab ${i === cx.cable ? "on" : ""}" data-cable="${i}"><path d="${d}" stroke="#fff" stroke-width="7"/><path d="${d}" stroke="${w[2]}" stroke-width="4.5"/><path d="${d}" stroke="transparent" stroke-width="14"/></g>`; }).join("");
  const pts = [...P.values()].map((p) => { const col = /^(r\+|bat:\+|drv:\+)|:5V|:VIN|:\+$/.test(p.id) ? "#F2645C" : /^r-|:−$|GND/.test(p.id) ? "#8FA0C4" : "#E9C46A", riel = /^[rc]\d*[+-]?:/.test(p.id) && !p.id.startsWith("drv"), ty = p.ny > 0 ? -13 : p.ny < 0 ? 21 : 4.5, tx = p.nx ? -p.nx * 17 : 0;
    return `<g class="pt ${uso.has(p.id) ? "uso" : ""} ${cx.sel === p.id ? "sel" : ""} ${cx.guia.includes(p.id) || cx.guia.some((g) => /^r[+-]/.test(g) && redDe(g) === redDe(p.id)) ? "guia" : ""}" data-pt="${p.id}" tabindex="${riel ? -1 : 0}" role="button" aria-label="${nombrePunto(p.id, r.sensores, r.controlador)}"><circle class="t" cx="${p.x}" cy="${p.y}" r="${riel ? 12 : 17}"/><circle class="c" cx="${p.x}" cy="${p.y}" r="${riel ? 5.5 : 8}" fill="${riel ? (p.id[0] === "r" ? col : "#5d6475") : col}"/>${riel ? "" : `<text x="${p.x + tx}" y="${p.y + ty}" ${p.nx ? `style="text-anchor:${p.nx > 0 ? "end" : "start"}"` : ""}>${p.t}${p.id.startsWith("uno:") && PINES_PWM.includes(+p.t) ? "~" : ""}</text>`}</g>`; }).join("");
  const w = W[cx.cable], barra = w ? `<b>Cable:</b> ${esc(nombrePunto(w[0], r.sensores, r.controlador))} → ${esc(nombrePunto(w[1], r.sensores, r.controlador))} <span class="cols">${COL_CABLE.map((k) => `<button data-colc="${k}" class="${k === w[2] ? "on" : ""}" style="background:${k}" aria-label="Color del cable"></button>`).join("")}</span><button data-quita="1">Quitar cable</button>` : cx.sel ? `<b>${esc(nombrePunto(cx.sel, r.sensores, r.controlador).replace(/^./, (q) => q.toUpperCase()))}</b> elegido. Ahora toca el otro punto.` : cx.msg ? `<span class="malo">${esc(cx.msg)}</span>` : "Toca un punto y luego otro para unirlos. Toca un cable para quitarlo.";
  const h = $("#hoja"), sx = h.scrollLeft, sy = h.scrollTop;
  h.innerHTML = `<div class="barraC"><p aria-live="polite">${barra}</p><span class="der"><button data-deshacer="c" ${hist.c.length ? "" : "disabled"}>Deshacer</button><button data-vaciar="c" ${W.length ? "" : "disabled"}>Quitar todos</button></span></div>
    <div class="tab3"><svg id="tablero" viewBox="0 0 ${TAB[0]} ${TAB[1]}" aria-label="Tablero de conexiones">${dibujoTablero(r, P, c)}${cab}<path id="hilo" fill="none"/>${pts}</svg></div>`; h.scrollLeft = sx; h.scrollTop = sy;
}
/* Color según lo que une: rojo para +, negro para −, y los demás van rotando */
const colorCable = (a, b, n) => { const mas = (p) => /^r\+|:\+$|\+12V|:5V|VIN/.test(p), menos = (p) => /^r-|:−$|GND/.test(p), motor = (p) => /^m[id]:|OUT\d/.test(p); if (motor(a) || motor(b)) return /:\+$/.test(a + "") || /:\+$/.test(b) ? COL_CABLE[0] : COL_CABLE[1]; return mas(a) || mas(b) ? COL_CABLE[0] : menos(a) || menos(b) ? COL_CABLE[1] : COL_CABLE[2 + (n % 6)]; };
function unir(a, b) {
  const r = robotAct(), W = r.cables; cx.sel = null; cx.cable = -1; cx.msg = "";
  if (a === b) return pintaTablero();
  if (redDe(a) === redDe(b)) { cx.msg = "Esos dos puntos ya están unidos por dentro: no hace falta un cable."; return pintaTablero(); }
  const lleno = [a, b].find((p) => W.filter((w) => w[0] === p || w[1] === p).length >= (DOBLES.has(p) ? 2 : 1));
  if (lleno) { cx.msg = `En ${nombrePunto(lleno, r.sensores, r.controlador)} ya no entra otro cable. Quita el que está, o reparte con el protoboard.`; return pintaTablero(); }
  ponCables([...W, [a, b, colorCable(a, b, W.length)]]);
}
/* ---------- Panel de la izquierda: guía de la misión y revisión ---------- */
const ICO = { ok: "✓", falta: "○", mal: "⚠", ojo: "👁" };
function ladoConectar(el) {
  const r = robotAct(), q = revisar(r), guia = mis && mis.pasos, L = guia ? q.L.filter((x) => x.e === "mal") : mis && mis.sinRevision ? [] : q.L;
  cx.guia = guia ? siguientePaso().p || [] : cx.guia;
  const cual = mis && mis.robot ? "" : `<h2>Controlador</h2><div class="ctls">${Object.entries(PIEZAS.controlador).map(([k, v]) => `<button data-ctl="${k}" class="${k === r.controlador ? "on" : ""}" aria-pressed="${k === r.controlador}">${v.nombre}<small>${v.cuesta} puntos</small></button>`).join("")}</div>${guia ? "" : `<p class="que">${ctlDe(r.controlador).que}.</p>`}`;
  el.innerHTML = `${guia ? "" : cual}${panelPasos("conectar")}${mis && mis.sinRevision ? '<h2>Busca las fallas</h2><p class="que">Aquí la revisión automática está apagada: te toca encontrarlas. Mira el tablero, prueba el robot en Programar y compara.</p>' : ""}${L.length ? `<h2>${guia ? "Cuidado" : q.listo ? "Todo conectado" : "Revisión"}</h2>${L.map((x, i) => `<button class="rev ${x.e}" data-rev="${x.p.join("|")}"><i>${ICO[x.e]}</i><span>${esc(x.t)}</span></button>`).join("")}` : ""}
    ${(mis && mis.lec) || (!guia && q.listo && !(mis && mis.sinRevision)) ? '<button class="ir" data-ir="programar">Ir a ' + (mis && mis.lec ? "probar" : "programar") + "</button>" : ""}${guia ? cual : ""}`;
}
function entraConectar() { cx.sel = null; cx.cable = -1; cx.msg = ""; cx.guia = []; ladoConectar($("#lado")); pintaTablero(); }
const puntoEn = (e) => { const q = document.elementFromPoint(e.clientX, e.clientY), g = q && q.closest && q.closest("[data-pt]"); return g ? g.dataset.pt : null; };
$("#hoja").addEventListener("pointerdown", (e) => {
  if (pantalla !== "conectar" || e.button) return; const g = e.target.closest("[data-pt]"), w = e.target.closest("[data-cable]"); if (!g && !w) { if (e.target.closest("svg")) { cx.sel = null; cx.cable = -1; cx.msg = ""; pintaTablero(); } return; }
  if (w && !g) { cx.cable = +w.dataset.cable === cx.cable ? -1 : +w.dataset.cable; cx.sel = null; cx.msg = ""; pintaTablero(); return; }
  const id = g.dataset.pt; if (cx.sel && cx.sel !== id) { unir(cx.sel, id); return; } cx.toca = cx.sel === id; cx.sel = id; cx.cable = -1; cx.msg = ""; cx.raton = e.pointerType === "touch" ? null : id; pintaTablero();
});
document.addEventListener("pointermove", (e) => {
  if (pantalla !== "conectar" || !cx.sel || e.pointerType === "touch") return; const s = $("#tablero"), h = $("#hilo"); if (!s || !h) return; const m = s.getScreenCTM(), P = puntosTablero(robotAct()).get(cx.sel); if (!m || !P) return;
  h.setAttribute("d", curvaCable(P, { x: (e.clientX - m.e) / m.a, y: (e.clientY - m.f) / m.d, nx: 0, ny: 0 }));
});
document.addEventListener("pointerup", (e) => { if (pantalla !== "conectar" || !cx.raton) return; const a = cx.raton, b = puntoEn(e); cx.raton = null; if (b && b !== a) unir(a, b); else if (b === a && cx.toca) { cx.sel = null; pintaTablero(); } });
$("#hoja").addEventListener("keydown", (e) => { const g = e.target.closest && e.target.closest("[data-pt]"); if (pantalla !== "conectar" || !g || (e.key !== "Enter" && e.key !== " ")) return; e.preventDefault(); const id = g.dataset.pt; if (cx.sel && cx.sel !== id) unir(cx.sel, id); else { cx.sel = cx.sel ? null : id; pintaTablero(); } const q = document.querySelector(`[data-pt="${CSS.escape(id)}"]`); if (q) q.focus(); });
