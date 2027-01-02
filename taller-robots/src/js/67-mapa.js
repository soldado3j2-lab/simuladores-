"use strict";
/* Cómo se mueve el estudiante: inicio, mapa de retos y barra de arriba. Igual que en Code Island: «volver» siempre está arriba a la izquierda y dice a dónde lleva;
   dentro de un reto solo se ven los pasos de ese reto. Aquí también está el diseño de los sensores y el modo Laberinto. */
const ZONAS = { abajo: ["Abajo: la línea", "Un infrarrojo que mira el piso distingue negro de blanco."], arriba: ["Arriba: las paredes", "Los infrarrojos de arriba avisan si hay algo cerca. El ultrasónico dice a cuántos centímetros."], competir: ["A competir", "Tu robot contra otros: carreras y sumo."] };
const SENSORES_T = {
  arriba: { n: "Infrarrojo arriba", c: "#c9553d", corto: "Ve paredes", sirve: "Para no chocar y para encontrar el camino en un laberinto.", como: "Manda luz infrarroja. Si hay una pared cerca, la luz regresa: BAJA. Si no regresa: ALTA.", cuando: "Cuando basta saber si hay algo cerca, sin importar a cuántos centímetros. No ve paredes negras.", lec: "tr_pared" },
  abajo: { n: "Infrarrojo abajo", c: "#2e6fce", corto: "Ve la línea", sirve: "Para seguir una línea y para no caerse del tablero de sumo.", como: "Es el mismo sensor, pero mira el piso. El blanco devuelve la luz: BAJA. El negro se la traga: ALTA.", cuando: "Cuando el camino está dibujado en el piso. De las paredes no se entera.", lec: "tr_ver" },
  eco: { n: "Ultrasónico", c: "#23705d", corto: "Mide distancia", sirve: "Para saber a cuántos centímetros está lo que tiene adelante.", como: "Manda un sonido que no oyes y mide cuánto tarda el eco en volver.", cuando: "Cuando necesitas un número, cuando la pared es negra o cuando buscas algo lejos.", lec: "tr_distancia" },
};
const iconoS = (k) => `<svg viewBox="0 0 40 40" class="icS" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="${SENSORES_T[k].c}"/>${{ arriba: '<rect x="8" y="14" width="13" height="12" rx="3" fill="#fff"/><path d="M24 20h8M29 16l4 4-4 4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', abajo: '<rect x="13" y="7" width="14" height="11" rx="3" fill="#fff"/><path d="M20 21v5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M9 31h22" stroke="#15171b" stroke-width="5" stroke-linecap="round"/>', eco: '<circle cx="12" cy="20" r="5" fill="#fff"/><path d="M20 13q5 7 0 14M26 9q8 11 0 22" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>' }[k]}</svg>`;

/* ---------- Barra de arriba ---------- */
const enRobot = () => ["armar", "conectar", "programar"].includes(pantalla), enComp = () => pantalla === "correr" || pantalla === "torneo" || pantalla === "niveles";
/* A dónde lleva «volver»: [texto, atributos del botón] */
function vuelve() {
  if (pantalla === "inicio") return null; if (enT) return ["Torneo", 'data-ir="torneo"']; if ((mis && mis.carga) || (pantalla === "correr" && modo === "carga")) return [cg.lib ? "Robot libre" : "Más robots", 'data-sal="niveles"']; if (mis) return mis.lec ? ["Lección", 'data-sal="aprende"'] : ["Retos", 'data-sal="misiones"'];
  if (pantalla === "aprende" && ap.lec) return ["Lecciones", 'data-lec=""']; return ["Inicio", 'data-ir="inicio"'];
}
function pintaNav() {
  const v = vuelve(), dentro = !!mis; $("#volver").innerHTML = v ? `<button id="bVolver" ${v[1]}>← ${v[0]}</button>` : ""; $("#aJuegos").hidden = !!v || !enLinea();
  $("#tabs").hidden = pantalla === "inicio" || dentro || !!enT; $("#bPc").hidden = location.hash !== "#pc" || !["armar", "programar", "correr"].includes(pantalla); /* el medidor es para el profesor: se abre con #pc al final de la dirección */
  for (const [id, on] of [["tMisiones", pantalla === "misiones"], ["tRobot", enRobot()], ["tCorrer", enComp()], ["tAprende", pantalla === "aprende"]]) { const b = $("#" + id); b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
  const S = $("#sub"), pasos = enRobot() || (dentro && !["carrera", "sumo"].includes(mis.modo || "")); S.hidden = !pasos && !(enComp() && !enT && !dentro); if (S.hidden) return;
  if (pasos) { const P = [["armar", "Diseñar", "tArmar"], ["conectar", "Conectar", "tConectar"], ["programar", "Programar", "tProgramar"]].filter(([k]) => !(mis && mis.robot && (k === "armar" || (k === "conectar" && (mis.cabFijo || mis.robot.ench))))); S.className = "pasosN"; S.innerHTML = P.map(([k, t, id], i) => `${i ? '<i aria-hidden="true">→</i>' : ""}<button id="${id}" data-ir="${k}" class="${pantalla === k ? "on" : ""}" ${pantalla === k ? 'aria-current="step"' : ""}><b>${i + 1}</b>${t}</button>`).join(""); if (P.length < 2) S.hidden = true; }
  else { S.className = "modosN"; S.innerHTML = [["libre", "Robot libre"], ["carrera", "Seguir la línea"], ["laberinto", "Laberinto"], ["sumo", "Sumo"], ["carga", "Más robots"]].map(([k, t]) => `<button data-modo="${k}" class="${(["libre", "carga"].includes(k) ? (pantalla === "niveles" || (pantalla === "correr" && modo === "carga")) && (k === "libre") === !!cg.lib : pantalla === "correr" && modo === k) ? "on" : ""}" ${corriendo ? "disabled" : ""}>${t}</button>`).join("") + `<button id="tTorneo" data-ir="torneo" class="${pantalla === "torneo" ? "on" : ""}" ${corriendo ? "disabled" : ""}>Torneo del curso</button>`; }
}
/* En la página publicada hay otros juegos a dónde volver; en el archivo suelto, no */
const enLinea = () => /^https?:$/.test(location.protocol) && location.pathname.includes("/taller-robots/dist/");
/* La flecha «atrás» del navegador hace lo mismo que «volver» y no saca al estudiante del juego */
function cuidaAtras() {
  try { history.pushState({ taller: 1 }, ""); } catch (e) { return; /* el navegador no lo permite en archivos: queda el botón */ }
  addEventListener("popstate", () => { if ($("#dlg").open) $("#dlg").close(); const b = $("#bVolver"); if (b) { b.click(); history.pushState({ taller: 1 }, ""); } else history.back(); });
}

/* ---------- Inicio ---------- */
const ico = (k) => `<svg class="ic" aria-hidden="true"><use href="#i-${k}"/></svg>`;
const siguienteReto = () => MISIONES.find((m, i) => abierta(i) && !av.hechas.includes(m.id));
/* Herramientas y sombra dibujadas sobre la base de corte: 1000 × 740 */
const REGLA = Array.from({ length: 41 }, (_, i) => `<path d="M${20 + i * 14} 0v${i % 10 ? (i % 5 ? 12 : 19) : 27}"/>`).join(""), NUM_R = [0, 10, 20, 30, 40].map((n) => `<text x="${20 + n * 14}" y="46">${n}</text>`).join("");
const DIBUJO_INI = `<svg viewBox="0 0 1000 740" aria-hidden="true">
  <g transform="translate(390 728) rotate(-2)" opacity=".98"><rect x="4" y="7" width="600" height="58" rx="4" fill="#0a254855"/><rect width="600" height="58" rx="4" fill="#dfe5ea"/><rect width="600" height="5" fill="#fff"/><g stroke="#14263f" stroke-width="2.4">${REGLA}</g><g font-family="Baloo 2, sans-serif" font-weight="700" font-size="19" fill="#14263f" text-anchor="middle">${NUM_R}</g></g>
  <g transform="translate(60 40) rotate(38)"><rect x="6" y="10" width="126" height="44" rx="20" fill="#0a254850"/><path d="M124 17h150l16 5v4l-16 5H124Z" fill="#0a254850" transform="translate(6 8)"/><path d="M122 17h150l18 4v6l-18 4H122Z" fill="#cfd6dd"/><path d="M122 17h150l18 4H122Z" fill="#f4f7fa"/><rect width="126" height="48" rx="21" fill="#ff8a1f"/><path d="M14 9h92M14 24h98M14 38h92" stroke="#c85c05" stroke-width="5" stroke-linecap="round"/><path d="M18 6h84" stroke="#ffc48a" stroke-width="4" stroke-linecap="round"/><rect x="112" y="6" width="17" height="36" rx="4" fill="#14263f"/></g>
  <g transform="translate(885 118)"><ellipse cx="7" cy="12" rx="78" ry="74" fill="#0a254850"/><circle r="74" fill="#e9cf83"/><circle r="74" fill="none" stroke="#c9a94f" stroke-width="3"/><circle r="62" fill="none" stroke="#d8ba62" stroke-width="2"/><circle r="52" fill="none" stroke="#d8ba62" stroke-width="2"/><circle r="42" fill="#fdf6e0"/><circle r="35" fill="#1d5c9e"/><path d="M-35 0a35 35 0 0 1 60-25" fill="none" stroke="#0a254880" stroke-width="7"/></g>
  <path d="M0 655H1000" stroke="#15171b" stroke-width="0"/><path d="M335 600Q520 690 780 610L955 500Q985 455 905 415L500 430Z" fill="#0a2548" opacity=".42"/>
</svg>`;
/* Rayitas que van de cada rótulo a su sensor */
const LLAMADAS = `<svg viewBox="0 0 1000 740" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4"><path d="M480 74L574 232"/><path d="M215 608L486 508"/><path d="M590 625L556 560"/></g><g fill="#ff9130" stroke="#fff" stroke-width="4"><circle cx="578" cy="238" r="9"/><circle cx="494" cy="505" r="9"/><circle cx="553" cy="553" r="9"/></g></svg>`;
function hojaInicio() {
  const n = av.hechas.length, s = siguienteReto();
  $("#hoja").innerHTML = `<div class="ini"><div class="pieza">${DIBUJO_INI}<div class="robotG" role="img" aria-label="Robot con tres infrarrojos arriba, dos abajo y un ultrasónico adelante"></div>${LLAMADAS}${Object.entries(SENSORES_T).map(([k, q]) => `<button class="rot ${k}" data-lec="${q.lec}">${iconoS(k)}<b>${q.n}</b><small>${q.corto}</small></button>`).join("")}</div>
    <div class="iniT cinta"><h2>Taller de Robots 3D</h2><p class="lema">Escoge los sensores, dile a tu robot qué hacer con lo que sienten y sácalo del laberinto.</p>
      <div class="barra"><i style="width:${(n / MISIONES.length) * 100}%"></i></div><p class="cuentaR"><b>${n}</b> de ${MISIONES.length} retos</p>
      ${s ? `<button class="grande" data-mis="${s.id}">${n ? "Seguir" : "Empezar"}<small>${s.nombre}</small></button>` : '<button class="grande" data-ir="correr">Competir</button>'}
      <div class="atajos"><button class="libreI" data-modo="libre">${ico("robot")}<span>Robot libre<small>Arma el tuyo con las partes que quieras</small></span></button><button data-ir="misiones">${ico("retos")}Retos</button><button data-ir="armar">${ico("robot")}Mi robot</button><button data-ir="correr">${ico("meta")}Competir</button><button data-ir="aprende">${ico("libro")}Aprende</button></div></div></div>`;
}

/* ---------- Mapa de retos ---------- */
/* Maqueta de un campo, dibujada con los mismos datos que usa la simulación. Se mira desde el frente y un poco desde arriba:
   P pasa de centímetros a la hoja; prisma dibuja un cuerpo con base B, desde z hasta z + h, solo con las caras que se ven */
const PZ = 0.72, P3 = (x, y, z = 0) => `${(x + 0.26 * y).toFixed(1)} ${(-0.66 * y - PZ * z).toFixed(1)}`, cara3 = (L, c, m = "") => `<path d="M${L.join("L")}Z" fill="${c}" ${m}/>`;
function prisma(B, z, h, arriba, lado, der = lado) {
  let d = ""; B.forEach(([x, y], i) => { const [u, v] = B[(i + 1) % B.length], nx = v - y, ny = x - u; if (nx * 0.26 - ny <= 0) return; d += cara3([P3(x, y, z), P3(u, v, z), P3(u, v, z + h), P3(x, y, z + h)], Math.abs(nx) > Math.abs(ny) ? der : lado); });
  return d + cara3(B.map(([x, y]) => P3(x, y, z + h)), arriba);
}
const rect3 = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]], disco3 = (x, y, r, n = 36) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * PI2), y + r * Math.sin((i / n) * PI2)]);
function robot3(x, y, a, k, usa, c1 = "#e2392c", c2 = "#a3201a") {
  const g = (B) => giraP(B, a).map(([u, v]) => [x + u * k, y + v * k]), en = (u, v, z) => { const [q] = g([[u, v]]); return P3(q[0], q[1], z * k); }; let luz = "", d = "";
  if (usa.includes("arriba")) for (const t of [0, -Math.PI / 2]) luz += cara3([en(9 * Math.cos(t), 9 * Math.sin(t), 0), en(38 * Math.cos(t - 0.22), 38 * Math.sin(t - 0.22), 0), en(38 * Math.cos(t + 0.22), 38 * Math.sin(t + 0.22), 0)], "#ff7a1a", 'class="luz" opacity=".6"');
  if (usa.includes("eco")) for (const r of [20, 28, 36]) luz += `<path class="luz" d="M${[-0.35, -0.17, 0, 0.17, 0.35].map((t) => en(r * Math.cos(t), r * Math.sin(t), 6)).join("L")}" fill="none" stroke="#1f7a4d" stroke-width="${2.4 * k}" stroke-linecap="round"/>`;
  if (usa.includes("abajo")) luz += cara3(giraP(disco3(12, 0, 7, 20), a).map(([u, v]) => P3(x + u * k, y + v * k)), "#2e6fce", 'class="luz" opacity=".75"');
  const ruedas = [1, -1].map((s) => [s, prisma(g(rect3(-4, s * 10.5, 13, 4)), 0, 12 * k, "#3a3f49", "#1d2026")]).sort(([s], [t]) => Math.cos(a) * (t - s)); /* primero la de atrás */
  d += ruedas[0][1] + prisma(g(rect3(0, 0, 27, 16)), 4 * k, 6 * k, "#e9c48d", "#b98a50") + prisma(g(rect3(0, 0, 25, 14)), 10 * k, 5 * k, c1, c2) + prisma(g(rect3(9, 0, 4, 9)), 15 * k, 6 * k, "#dce6f0", "#24508f", "#24508f") + ruedas[1][1] + [[-7, 4, "#35d06d"], [-7, -4, "#ffd23f"]].map(([u, v, c], i) => { const [q] = g([[u, v]]), [X, Y] = P3(q[0], q[1], 16 * k).split(" "); return `<circle class="led l${i}" cx="${X}" cy="${Y}" r="${2.2 * k}" fill="${c}"/>`; }).join("");
  return [luz, d];
}
const bandera3 = (x, y, k) => { const p = (u, z) => P3(x + u, y, z); return `<path class="linea" d="M${p(0, 0)}L${p(0, 40 * k)}" stroke="#14263f" stroke-width="${2.6 * k}" fill="none"/>` + cara3([p(0, 40 * k), p(24 * k, 33 * k), p(0, 25 * k)], "#ff9130"); };
function miniArena(m) {
  const id = m.campo || (m.modo === "sumo" ? "s_combate" : "ovalo"), p = pistaLista(id), usa = m.usa || [], hoja = (W, H, alto, d) => { const w = W + 0.26 * H + 26, h = 0.66 * H + alto + 30; return `<svg class="are" viewBox="${-w / 2} ${-0.33 * H - alto - 10} ${w} ${h}" aria-hidden="true">${d}</svg>`; };
  if (p.sumo) {
    const solo = p.sumo === "solo", a = robot3(solo ? 14 : -24, solo ? -6 : -4, solo ? 0.5 : 0, 1.25, usa), b = solo ? ["", ""] : robot3(26, 6, Math.PI, 1.25, [], "#2e6fce", "#1c4a92");
    return hoja(150, 118, 14, `<g transform="translate(0 6)">${cara3(disco3(5, -7, 57).map(([x, y]) => P3(x, y, -9)), "#0a2548", 'class="luz" opacity=".4"')}${prisma(disco3(0, 0, 55), -8, 8, "#fff", "#c08a4a")}${cara3(disco3(0, 0, 50).map(([x, y]) => P3(x, y)), "#1b1f27")}${a[0]}${b[1]}${a[1]}</g>`);
  }
  const [W, H] = p.mesa || MESA, k = W > 300 ? 1.35 : 1.15, s = p.salida, x0 = p.abierta ? s.x : s.x, y0 = s.y, raya = (L, w, fin = "") => `<path class="linea" d="M${L.map(([x, y]) => P3(x, y)).join("L")}${fin}" fill="none" stroke="#15171b" stroke-width="${w}" stroke-linejoin="round"/>`;
  const T = []; /* cuerpos con altura: del fondo hacia adelante */
  const [luz, rob] = robot3(x0, y0, s.a, k, usa); T.push([y0 - 8, rob]);
  for (const [x1, y1, x2, y2] of p.muros || []) { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / CASILLA)); for (let i = 0; i < n; i++) { const a = [x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n], b = [x1 + ((x2 - x1) * (i + 1)) / n, y1 + ((y2 - y1) * (i + 1)) / n], w = Math.abs(b[0] - a[0]) + 5, h = Math.abs(b[1] - a[1]) + 5; T.push([Math.min(a[1], b[1]), prisma(rect3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w, h), 0, 20, "#ffb469", "#cf6d16", "#e98a33")]); } }
  if (p.pared) T.push([-40, prisma(rect3(p.pared.x, 0, 10, 86), 0, 38, p.pared.negra ? "#3a3f49" : "#ffb469", p.pared.negra ? "#15171b" : "#cf6d16", p.pared.negra ? "#22262e" : "#e98a33")]);
  let piso = prisma(rect3(0, 0, W + 8, H + 8), -9, 9, "#fff", "#b9c8d8", "#9fb2c6"); if (p.abierta && p.meta && !p.meta.negro && !p.pared) { piso += cara3(disco3(p.meta.x, p.meta.y, p.meta.r).map(([x, y]) => P3(x, y)), "#8fdcae"); T.push([p.meta.y - 1, bandera3(p.meta.x, p.meta.y, k)]); }
  if (p.abierta) piso += p.cintas.map(([x1, y1, x2, y2, w]) => { const l = Math.hypot(x2 - x1, y2 - y1), q = Math.max(w, 6) / 2, u = (-(y2 - y1) / l) * q, v = ((x2 - x1) / l) * q; return cara3([[x1 + u, y1 + v], [x2 + u, y2 + v], [x2 - u, y2 - v], [x1 - u, y1 - v]].map(([x, y]) => P3(x, y)), "#15171b"); }).join(""); else piso += raya(p.curva, 7, "Z");
  return hoja(W, H, p.muros ? 16 : p.pared ? 12 : 6, piso + luz + T.sort((a, b) => b[0] - a[0]).map((q) => q[1]).join(""));
}
/* Al ganar: cae el sello, parpadean las luces del robot y saltan tuercas y tornillos. Dura segundo y medio y no se repite */
const PIEZAS_G = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * PI2 + (i % 3) * 0.2, d = 34 + ((i * 37) % 22), x = Math.cos(a) * d, y = Math.sin(a) * d * 0.8 - 8; return `<i style="--x:${x.toFixed(0)}cqw;--y:${y.toFixed(0)}cqh;--g:${(i % 2 ? -1 : 1) * (200 + ((i * 53) % 300))}deg;--r:${(i % 4) * 0.04}s"><svg viewBox="-12 -12 24 24">${i % 2 ? '<path d="M-10 0L-5 -9H5L10 0L5 9H-5Z" fill="#dfe5ea" stroke="#14263f" stroke-width="1.6"/><circle r="4.2" fill="#2a72b8" stroke="#14263f" stroke-width="1.6"/>' : '<path d="M-2.5 -4V11H2.5V-4Z" fill="#cfd6dd" stroke="#14263f" stroke-width="1.4"/><path d="M-2.500 1h5M-2.500 5h5" stroke="#14263f"/><path d="M-8 -4C-8 -12 8 -12 8 -4Z" fill="#ff9130" stroke="#14263f" stroke-width="1.6"/>'}</svg></i>`; }).join("");
const celebra = (dibujo, t) => `<div class="aprobado">${dibujo}<div class="saltan" aria-hidden="true">${PIEZAS_G}</div><b>${t}</b></div>`;
let retoVe = null;
function hojaMapa() {
  const Z = Object.keys(ZONAS), s = siguienteReto(), v = MISIONES.find((m) => m.id === retoVe) || s || MISIONES[0], iv = MISIONES.indexOf(v), n = av.hechas.length, hecho = av.hechas.includes(v.id);
  $("#hoja").innerHTML = `<div class="mapa"><div class="tapete cinta">${Z.map((z) => `<section class="zona"><h3>${ZONAS[z][0]}<small>${ZONAS[z][1]}</small></h3><ol>${MISIONES.filter((m) => m.zona === z).map((m) => { const i = MISIONES.indexOf(m), h = av.hechas.includes(m.id), a = abierta(i); return `<li class="${h ? "hecha" : ""} ${a ? "" : "cerrada"} ${m === v ? "ve" : ""} ${m === s ? "sigue" : ""}"><button data-reto="${m.id}" aria-pressed="${m === v}" aria-label="Reto ${i + 1}: ${m.nombre}${h ? ", cumplido" : a ? "" : ", cerrado"}">${miniArena(m)}<span><i>${i + 1}</i><b>${m.nombre}</b>${a ? "" : ico("candado")}</span></button>${h ? '<em class="sello">Hecho</em>' : ""}${m === s ? '<em class="aquiVas" aria-hidden="true">Aquí vas</em>' : ""}</li>`; }).join("")}</ol></section>`).join("")}</div>
    <aside class="cajetin fichaR">${miniArena(v)}<div><p class="n">Reto ${iv + 1} de ${MISIONES.length}</p><h2>${v.nombre}</h2><p>${v.meta}</p>${v.usa.length ? `<h3>Sensores que ayudan</h3><ul class="usaS">${v.usa.map((k) => `<li>${iconoS(k)}<span><b>${SENSORES_T[k].n}</b>${SENSORES_T[k].corto}</span></li>`).join("")}</ul>` : ""}
      ${abierta(iv) ? `<button class="ir" data-mis="${v.id}">${hecho ? "Repetir el reto" : "Ir al reto"}</button>` : `<p class="av">${ico("candado")}Se abre al terminar «${v.id === "carrera" ? "Sigue la línea" : MISIONES[iv - 1].nombre}».</p>`}
      <div class="barra"><i style="width:${(n / MISIONES.length) * 100}%"></i></div><p class="que">${n} de ${MISIONES.length} retos cumplidos</p></div></aside></div>`;
}

/* ---------- Diseñar: los sensores ---------- */
/* El robot visto desde arriba, con lo que alcanza a ver cada sensor. La parte de adelante queda arriba */
function planoSvg(r, vivo) {
  const m = medidas(r), P = (x, y) => `${(-y).toFixed(1)} ${(-x).toFixed(1)}`, cx = (m.xf + m.xr) / 2, R = 46, H = cerrar(m.H), on = (id) => vivo && vivo(id);
  let d = `<path d="M-1.2 ${-R - cx}V${R - cx}" stroke="#15171b" stroke-width="2.4" opacity="${r.sensores ? 0.16 : 0}"/>`;
  for (const o of ojosEn(r)) { const q = r.alcance, k = 0.2, c = on(o.id); d += `<path d="M${P(o.x, o.y)}L${P(o.x + Math.cos(o.a - k) * q, o.y + Math.sin(o.a - k) * q)}L${P(o.x + Math.cos(o.a + k) * q, o.y + Math.sin(o.a + k) * q)}Z" fill="${c ? "#e2392c" : "#f2a65a"}" opacity="${c ? 0.75 : 0.5}"/>`; }
  if (r.dist) d += `<path d="M${P(m.xf, 0)}L${P(m.xf + 30, -8)}L${P(m.xf + 30, 8)}Z" fill="#23705d" opacity=".25"/>`;
  for (const s of [1, -1]) for (const e of ejesDe(r)) d += `<rect x="${s * (m.via / 2) - m.aw / 2}" y="${-e - m.R}" width="${m.aw}" height="${m.R * 2}" rx=".8" fill="#2a2d33"/>`;
  d += `<path d="M${H.map(([x, y]) => P(x, y)).join("L")}Z" fill="${r.color}" stroke="#14263f" stroke-width=".7"/>`;
  if (r.dist) d += [1, -1].map((s) => `<circle cx="${s * 1.7}" cy="${-m.xf + 1}" r="1.4" fill="#fff" stroke="#23705d" stroke-width=".7"/>`).join("");
  for (const o of ojosEn(r)) d += `<circle cx="${-o.y * 0.86}" cy="${-(cx + (o.x - cx) * 0.86)}" r="1.5" fill="${on(o.id) ? "#ff3b30" : "#fff"}" stroke="#7a2417" stroke-width=".7"/>`;
  for (const s of sensoresDe(r)) d += `<circle cx="${-s.y * 100}" cy="${-s.x * 100}" r="1.5" fill="${on("s" + s.pin) ? "#15171b" : "#cfe1fb"}" stroke="#1d4c9e" stroke-width=".7"/>`;
  return `<svg viewBox="${-R} ${-R - cx} ${R * 2} ${R * 2}" aria-hidden="true">${d}</svg>`;
}
const saber = (k) => { const q = SENSORES_T[k]; return `<details class="saber"><summary>¿Para qué sirve, cómo funciona y cuándo usarlo?</summary><p><b>Para qué.</b> ${q.sirve}</p><p><b>Cómo.</b> ${q.como}</p><p><b>Cuándo.</b> ${q.cuando}</p></details>`; };
function pestSensores(r, x) {
  const dis = x ? "disabled" : "", n = ojosDe(r).length;
  return `<div class="grupoS"><h3>${iconoS("arriba")}<span class="t">Arriba: infrarrojos</span><span>${CUESTA_OJO} puntos cada uno</span></h3><p class="que">Toca hacia dónde quieres que miren.</p>
      <div class="aro"><div id="planoS">${planoSvg(r)}</div>${OJOS_R.map((t, k) => { const a = (k * Math.PI) / 4, si = (r.ojos >> k) & 1; return `<button data-ojo="${k}" class="${si ? "on" : ""}" aria-pressed="${!!si}" aria-label="Arriba ${t}" title="Arriba ${t}" style="left:${50 - Math.sin(a) * 42}%;top:${50 - Math.cos(a) * 42}%" ${dis}>${si ? "✓" : "+"}</button>`; }).join("")}</div>
      <div class="op"><button data-ojos="0" ${dis} class="${n ? "" : "on"}">Ninguno</button><button data-ojos="193" ${dis} class="${r.ojos === 193 ? "on" : ""}">3: adelante y derecha</button><button data-ojos="255" ${dis} class="${n === 8 ? "on" : ""}">Los 8</button></div>${n ? des("alcance", "Alcance", " cm", r, x) : ""}${saber("arriba")}</div>
    <div class="grupoS"><h3>${iconoS("abajo")}<span class="t">Abajo: infrarrojos</span><span>${CUESTA_SENSOR} puntos cada uno</span></h3><div class="op">${[0, 1, 2, 3].map((k) => `<button data-sen="${k}" class="${r.sensores === k ? "on" : ""}" ${dis}>${k}</button>`).join("")}</div>${r.sensores > 1 ? des("separacion", "Separación", " cm", r, x) : ""}${r.sensores ? des("avance", "Distancia a las ruedas", " cm", r, x) + '<p class="que">Lejos de las ruedas ven antes la curva, pero el robot se mueve más brusco.</p>' : ""}${saber("abajo")}</div>
    <div class="grupoS"><h3>${iconoS("eco")}<span class="t">Adelante: ultrasónico</span><span>${CUESTA_SENSOR} puntos</span></h3><div class="op">${[[0, "No"], [1, "Sí"]].map(([k, t]) => `<button data-dist="${k}" class="${r.dist === k ? "on" : ""}" ${dis}>${t}</button>`).join("")}</div>${saber("eco")}</div>`;
}
/* Qué puede sentir el robot y para qué le alcanza */
function sirvePara(r) {
  const o = r.ojos, frente = !!(o & 1) || !!r.dist, lado = !!(o & (2 | 4)) || !!(o & (64 | 128));
  return [["Seguir una línea", r.sensores > 1 ? "" : r.sensores ? "Con uno solo sigue el borde, no la línea." : "No tiene sensores abajo: no ve el piso."], ["Salir de un laberinto", frente && lado ? "" : frente ? "Ve la pared de adelante, pero no sabe a qué lado está el camino." : lado ? "Ve los lados, pero choca de frente." : "No tiene cómo ver las paredes."], ["Pelear en sumo", r.dist && r.sensores ? "" : r.sensores ? "No tiene cómo encontrar al rival de lejos." : "No ve el borde: se cae solo."]];
}
const sientePanel = (r) => `<h3>¿Para qué le alcanzan sus sensores?</h3><ul class="alcanza">${sirvePara(r).map(([t, no]) => `<li class="${no ? "no" : "si"}"><i>${no ? "✕" : "✓"}</i><span><b>${t}</b>${no ? `<small>${no}</small>` : ""}</span></li>`).join("")}</ul>`;

/* Un programa de ejemplo usa los pines de siempre: se cambian por los que tiene el robot del estudiante */
function enMisPines(p, r) {
  if (!r.ench) return p; const M = {}; for (const s in r.ench) if (PIN_IDEAL[s]) M[PIN_IDEAL[s]] = r.ench[s]; const q = JSON.parse(JSON.stringify(p));
  recorreProg(q, (b) => { for (const v of [b.cond && b.cond.l, b.v]) if (v && v.k === "dig" && M[v.pin]) v.pin = M[v.pin]; }); return q;
}

/* ---------- Competir: laberinto ---------- */
const listaCorren = () => `<h3>¿Quiénes corren?</h3>${candidatos().map((r, i) => `<label class="chk"><input type="checkbox" data-q="${i}" ${marcados()[i] ? "checked" : ""} ${corriendo ? "disabled" : ""}><i class="pto" style="background:${r.color}"></i><span>${esc(r.nombre)}${i ? (i > nEj() ? " <b>(recibido)</b>" : r.que ? `<small>${r.que}</small>` : "") : " <b>(el tuyo)</b>"}</span></label>`).join("")}`;
function ladoLab() {
  const m = numLab(idLab), dis = corriendo ? "disabled" : "", num = m ? +m[2] : "", lin = m && m[1] === "lin";
  return `<h2>Laberinto</h2><div class="op">${["lab1", "lab2", "lab3"].map((k) => `<button data-lab="${k}" class="${k === idLab ? "on" : ""}" ${dis}>${{ lab1: "Corto", lab2: "Largo", lab3: "Con línea" }[k]}</button>`).join("")}</div>
    <div class="numL ${m ? "on" : ""}"><label for="nLab">Laberinto número</label><input id="nLab" type="number" min="1" max="${SEMILLAS}" value="${num}" placeholder="27" ${dis}><label class="chk"><input id="cLin" type="checkbox" ${lin ? "checked" : ""} ${dis}>y después sigue la línea</label></div><button class="sec" data-labotro="1" ${dis}>Otro al azar</button>
    <p class="que">Con el mismo número sale el mismo laberinto en todas las PC: tu profesor puede dictar uno para todo el curso.</p>${listaCorren()}
    <button class="ir ${corriendo ? "para" : ""}" id="bIr" ${enPista().length ? "" : "disabled"}>${corriendo ? "■ Detener" : "▶ Entrar al laberinto"}</button><p class="que">No se chocan entre ellos. Gana el que sale en menos tiempo.</p>${botonesCompartir()}`;
}
const ponLab = (id) => { idLab = id; montarPista(); hubo = false; lado(); info(); };
function cambiaLab(t) {
  if (t.id !== "nLab" && t.id !== "cLin") return false; const n = Math.max(1, Math.min(SEMILLAS, Math.round(Number($("#nLab").value)) || 1)); ponLab(($("#cLin").checked ? "lin:" : "lab:") + n); return true;
}

function clicMapa(b, d) {
  if (d.reto) { if (retoVe === d.reto && abierta(MISIONES.findIndex((m) => m.id === d.reto))) empezar(d.reto); else { retoVe = d.reto; const h = $("#hoja"), y = h.scrollTop; hojaMapa(); h.scrollTop = y; const q = h.querySelector(`[data-reto="${d.reto}"]`); if (q) q.focus({ preventScroll: true }); } return true; }
  if (d.lab) { ponLab(d.lab); return true; } if (d.labotro) { const m = numLab(idLab); ponLab(`${(m ? m[1] === "lin" : idLab === "lab3") ? "lin" : "lab"}:${1 + Math.floor(Math.random() * SEMILLAS)}`); return true; }
  if (d.enchufa) { ponEnch(enchufaTodo(robotAct())); return true; }
  return false;
}
