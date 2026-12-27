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
const enRobot = () => ["armar", "conectar", "programar"].includes(pantalla), enComp = () => pantalla === "correr" || pantalla === "torneo";
/* A dónde lleva «volver»: [texto, atributos del botón] */
function vuelve() {
  if (pantalla === "inicio") return null; if (enT) return ["Torneo", 'data-ir="torneo"']; if (mis) return mis.lec ? ["Lección", 'data-sal="aprende"'] : ["Retos", 'data-sal="misiones"'];
  if (pantalla === "aprende" && ap.lec) return ["Lecciones", 'data-lec=""']; return ["Inicio", 'data-ir="inicio"'];
}
function pintaNav() {
  const v = vuelve(), dentro = !!mis; $("#volver").innerHTML = v ? `<button id="bVolver" ${v[1]}>← ${v[0]}</button>` : ""; $("#aJuegos").hidden = !!v || !enLinea();
  $("#tabs").hidden = pantalla === "inicio" || dentro || !!enT; $("#bPc").hidden = !["armar", "programar", "correr"].includes(pantalla);
  for (const [id, on] of [["tMisiones", pantalla === "misiones"], ["tRobot", enRobot()], ["tCorrer", enComp()], ["tAprende", pantalla === "aprende"]]) { const b = $("#" + id); b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
  const S = $("#sub"), pasos = enRobot() || (dentro && !["carrera", "sumo"].includes(mis.modo || "")); S.hidden = !pasos && !(enComp() && !enT && !dentro); if (S.hidden) return;
  if (pasos) { const P = [["armar", "Diseñar", "tArmar"], ["conectar", "Conectar", "tConectar"], ["programar", "Programar", "tProgramar"]].filter(([k]) => !(mis && mis.robot && (k === "armar" || (k === "conectar" && (mis.cabFijo || mis.robot.ench))))); S.className = "pasosN"; S.innerHTML = P.map(([k, t, id], i) => `${i ? '<i aria-hidden="true">→</i>' : ""}<button id="${id}" data-ir="${k}" class="${pantalla === k ? "on" : ""}" ${pantalla === k ? 'aria-current="step"' : ""}><b>${i + 1}</b>${t}</button>`).join(""); if (P.length < 2) S.hidden = true; }
  else { S.className = "modosN"; S.innerHTML = [["carrera", "Seguir la línea"], ["laberinto", "Laberinto"], ["sumo", "Sumo"]].map(([k, t]) => `<button data-modo="${k}" class="${pantalla === "correr" && modo === k ? "on" : ""}" ${corriendo ? "disabled" : ""}>${t}</button>`).join("") + `<button id="tTorneo" data-ir="torneo" class="${pantalla === "torneo" ? "on" : ""}" ${corriendo ? "disabled" : ""}>Torneo del curso</button>`; }
}
/* En la página publicada hay otros juegos a dónde volver; en el archivo suelto, no */
const enLinea = () => /^https?:$/.test(location.protocol) && location.pathname.includes("/taller-robots/dist/");
/* La flecha «atrás» del navegador hace lo mismo que «volver» y no saca al estudiante del juego */
function cuidaAtras() {
  try { history.pushState({ taller: 1 }, ""); } catch (e) { return; /* el navegador no lo permite en archivos: queda el botón */ }
  addEventListener("popstate", () => { if ($("#dlg").open) $("#dlg").close(); const b = $("#bVolver"); if (b) { b.click(); history.pushState({ taller: 1 }, ""); } else history.back(); });
}

/* ---------- Inicio ---------- */
const siguienteReto = () => MISIONES.find((m, i) => abierta(i) && !av.hechas.includes(m.id));
function hojaInicio() {
  const n = av.hechas.length, s = siguienteReto();
  $("#hoja").innerHTML = `<div class="ini"><div class="iniF"><div class="foto"></div><h3>Los sensores de tu robot</h3><div class="sens3">${Object.entries(SENSORES_T).map(([k, q]) => `<button data-lec="${q.lec}">${iconoS(k)}<b>${q.n}</b><small>${q.corto}</small></button>`).join("")}</div></div>
    <div class="iniT"><p class="sobre">Diseña, programa y compite</p><h2>Taller de Robots 3D</h2><p class="lema">Escoge los sensores, dile a tu robot qué hacer con lo que sienten y sácalo del laberinto.</p>
      <div class="barra"><i style="width:${(n / MISIONES.length) * 100}%"></i></div><p class="cuentaR"><b>${n}</b> de ${MISIONES.length} retos</p>
      ${s ? `<button class="grande" data-mis="${s.id}">▶ ${n ? "Seguir" : "Empezar"}<small>${s.nombre}</small></button>` : '<button class="grande" data-ir="correr">▶ Competir</button>'}
      <div class="atajos"><button data-ir="misiones">🗺️ Retos</button><button data-ir="armar">🤖 Mi robot</button><button data-ir="correr">🏁 Competir</button><button data-ir="aprende">📘 Aprende</button></div></div></div>`;
}

/* ---------- Mapa de retos ---------- */
/* Vista desde arriba de un campo, dibujada con los mismos datos que usa la simulación */
function miniArena(m) {
  const id = m.campo || (m.modo === "sumo" ? "s_combate" : "ovalo"), p = pistaLista(id), [W, H] = p.mesa || MESA, svg = (d, w = W, h = H) => `<svg viewBox="${-w / 2} ${-h / 2} ${w} ${h}" aria-hidden="true"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="#fbf8ee"/>${d}</svg>`;
  if (p.sumo) return svg(`<circle r="54" fill="#fff" stroke="#8a5a2e" stroke-width="3"/><circle r="50" fill="#1b1d22"/><circle cx="-18" cy="6" r="9" fill="#e08a00"/>${p.sumo === "solo" ? "" : '<circle cx="20" cy="-10" r="9" fill="#2e6fce"/>'}`, 180, 128);
  if (!p.abierta) return svg(`<path d="M${p.curva.map(([x, y]) => x.toFixed(0) + " " + (-y).toFixed(0)).join("L")}Z" fill="none" stroke="#15171b" stroke-width="7"/>`);
  const l = (q, c, w) => `<path d="M${q[0]} ${-q[1]}L${q[2]} ${-q[3]}" stroke="${c}" stroke-width="${w}" stroke-linecap="square"/>`, s = p.salida;
  return svg(`${p.meta && !p.meta.negro && !p.pared ? `<circle cx="${p.meta.x}" cy="${-p.meta.y}" r="${p.meta.r}" fill="#7fce9a"/>` : ""}${p.cintas.map((q) => l(q, "#15171b", Math.max(q[4], 5))).join("")}${(p.muros || []).map((q) => l(q, "#b9772f", 7)).join("")}${p.pared ? l([p.pared.x, -40, p.pared.x, 40], p.pared.negra ? "#15171b" : "#c9553d", 10) : ""}<g transform="translate(${s.x} ${-s.y}) rotate(${(-s.a * 180) / Math.PI})"><rect x="-13" y="-10" width="28" height="20" rx="6" fill="#e08a00"/><path d="M4 -5L11 0L4 5Z" fill="#fff"/></g>`);
}
let retoVe = null;
function hojaMapa() {
  const Z = Object.keys(ZONAS), s = siguienteReto(), v = MISIONES.find((m) => m.id === retoVe) || s || MISIONES[0], iv = MISIONES.indexOf(v), n = av.hechas.length, hecho = av.hechas.includes(v.id);
  $("#hoja").innerHTML = `<div class="mapa"><div class="tapete">${Z.map((z, f) => { const L = MISIONES.filter((m) => m.zona === z); return `<section class="zona ${f % 2 ? "vuelta" : ""}"><h3>${ZONAS[z][0]}<small>${ZONAS[z][1]}</small></h3><ol>${L.map((m) => { const i = MISIONES.indexOf(m), h = av.hechas.includes(m.id), a = abierta(i); return `<li class="${h ? "hecha" : ""} ${a ? "" : "cerrada"} ${m === v ? "ve" : ""}"><button data-reto="${m.id}" aria-pressed="${m === v}" aria-label="Reto ${i + 1}: ${m.nombre}${h ? ", cumplido" : a ? "" : ", cerrado"}">${miniArena(m)}<b>${i + 1} · ${m.nombre}</b>${h ? '<i class="sello">✓</i>' : a ? "" : '<i class="sello">🔒</i>'}${m === s ? '<i class="roboM" aria-hidden="true">🤖</i>' : ""}</button></li>`; }).join("")}</ol></section>`; }).join("")}</div>
    <aside class="fichaR"><small>RETO ${iv + 1} DE ${MISIONES.length}</small><h2>${v.nombre}</h2><p>${v.meta}</p>${v.usa.length ? `<h3>Sensores que ayudan</h3><ul class="usaS">${v.usa.map((k) => `<li>${iconoS(k)}<span><b>${SENSORES_T[k].n}</b>${SENSORES_T[k].corto}</span></li>`).join("")}</ul>` : ""}
      ${abierta(iv) ? `<button class="ir" data-mis="${v.id}">${hecho ? "Repetir el reto" : "Ir al reto"} →</button>` : `<p class="av">🔒 Se abre al terminar «${v.id === "carrera" ? "Sigue la línea" : MISIONES[iv - 1].nombre}».</p>`}
      <div class="barra"><i style="width:${(n / MISIONES.length) * 100}%"></i></div><p class="que">${n} de ${MISIONES.length} retos cumplidos</p></aside></div>`;
}

/* ---------- Diseñar: los sensores ---------- */
/* El robot visto desde arriba, con lo que alcanza a ver cada sensor. La parte de adelante queda arriba */
function planoSvg(r, vivo) {
  const m = medidas(r), P = (x, y) => `${(-y).toFixed(1)} ${(-x).toFixed(1)}`, cx = (m.xf + m.xr) / 2, R = 46, H = cerrar(m.H), on = (id) => vivo && vivo(id);
  let d = `<path d="M-1.2 ${-R - cx}V${R - cx}" stroke="#15171b" stroke-width="2.4" opacity="${r.sensores ? 0.16 : 0}"/>`;
  for (const o of ojosEn(r)) { const q = r.alcance, k = 0.2, c = on(o.id); d += `<path d="M${P(o.x, o.y)}L${P(o.x + Math.cos(o.a - k) * q, o.y + Math.sin(o.a - k) * q)}L${P(o.x + Math.cos(o.a + k) * q, o.y + Math.sin(o.a + k) * q)}Z" fill="${c ? "#e2392c" : "#f2a65a"}" opacity="${c ? 0.75 : 0.5}"/>`; }
  if (r.dist) d += `<path d="M${P(m.xf, 0)}L${P(m.xf + 30, -8)}L${P(m.xf + 30, 8)}Z" fill="#23705d" opacity=".25"/>`;
  for (const s of [1, -1]) for (const e of ejesDe(r)) d += `<rect x="${s * (m.via / 2) - m.aw / 2}" y="${-e - m.R}" width="${m.aw}" height="${m.R * 2}" rx=".8" fill="#2a2d33"/>`;
  d += `<path d="M${H.map(([x, y]) => P(x, y)).join("L")}Z" fill="${r.color}" stroke="#3b2618" stroke-width=".7"/>`;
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
    <div class="numL ${m ? "on" : ""}"><label for="nLab">Laberinto número</label><input id="nLab" type="number" min="1" max="${SEMILLAS}" value="${num}" placeholder="27" ${dis}><label class="chk"><input id="cLin" type="checkbox" ${lin ? "checked" : ""} ${dis}>y después sigue la línea</label></div>
    <p class="que">Con el mismo número sale el mismo laberinto en todas las PC: tu profesor puede dictar uno para todo el curso.</p>${listaCorren()}
    <button class="ir ${corriendo ? "para" : ""}" id="bIr" ${enPista().length ? "" : "disabled"}>${corriendo ? "■ Detener" : "▶ Entrar al laberinto"}</button><p class="que">No se chocan entre ellos. Gana el que sale en menos tiempo.</p>${botonesCompartir()}`;
}
const ponLab = (id) => { idLab = id; montarPista(); hubo = false; lado(); info(); };
function cambiaLab(t) {
  if (t.id !== "nLab" && t.id !== "cLin") return false; const n = Math.max(1, Math.min(SEMILLAS, Math.round(Number($("#nLab").value)) || 1)); ponLab(($("#cLin").checked ? "lin:" : "lab:") + n); return true;
}

function clicMapa(b, d) {
  if (d.reto) { if (retoVe === d.reto && abierta(MISIONES.findIndex((m) => m.id === d.reto))) empezar(d.reto); else { retoVe = d.reto; const h = $("#hoja"), y = h.scrollTop; hojaMapa(); h.scrollTop = y; const q = h.querySelector(`[data-reto="${d.reto}"]`); if (q) q.focus({ preventScroll: true }); } return true; }
  if (d.lab) { ponLab(d.lab); return true; }
  if (d.enchufa) { ponEnch(enchufaTodo(robotAct())); return true; }
  return false;
}
