"use strict";
/* Pantalla «Aprende»: la lista de lecciones y cada lección con Entiende, Pruébalo, Ejercicios, Test y Misiones. El contenido está en 56-lecciones.js. */
const ap = { lec: null, pest: "entiende" };
const PEST_A = [["entiende", "Entiende"], ["prueba", "Pruébalo"], ["ejercicios", "Ejercicios"], ["test", "Test"], ["misiones", "Retos"]];
const lecDe = (id) => LECCIONES.find((l) => l.id === id), nota1 = (n) => String(n).replace(".", ",");

/* ---------- Bloques quietos, para leer ---------- */
const COMPARA = { "==": "=", "!=": "≠", "<": "<", ">": ">" }, valorTxt = (v) => (v.k === "num" ? nota1(v.n) : v.k === "var" ? esc(v.name) : v.k === "us" ? "distancia" : "pin " + nomPin(v.pin));
function bloquesFijos(L) {
  const b1 = (t) => `<b>${t}</b>`, pila = (P) => `<div class="pila">${P.map(uno).join("")}</div>`;
  const uno = (b) => {
    const cl = b.type === "mover" ? "out" : TIPOS[b.type][1];
    if (b.type === "mover") return `<div class="bq out">${b.i.n === 0 && b.d.n === 0 ? "detener ruedas" : `mover ruedas: izquierda ${b1(valorTxt(b.i))} derecha ${b1(valorTxt(b.d))}`}</div>`;
    if (b.type === "rep") return `<div class="bq c ${cl}"><div class="cab2">repetir ${b1(b.n)} veces</div>${pila(b.body)}<div class="pie"></div></div>`;
    if (b.type === "ifx") return `<div class="bq c ${cl}"><div class="cab2">si ${b1(valorTxt(b.cond.l))} ${b.cond.l.k === "dig" ? b1(b.cond.l.pin > 13 ? (b.cond.r.k === "baja" ? "ve pared" : "no ve nada") : b.cond.r.k === "alta" ? "ve negro" : "ve blanco") : COMPARA[b.cond.op] + " " + b1(valorTxt(b.cond.r))} entonces</div>${pila(b.then)}${b.other.length ? `<div class="cab2 m">si no</div>${pila(b.other)}` : ""}<div class="pie"></div></div>`;
    return `<div class="bq ${cl}">${b.type === "wait" ? `esperar ${b1(nota1(b.s))} segundos` : b.type === "set" ? `poner ${b1(esc(b.name))} en ${b1(valorTxt(b.v))}` : `sumar a ${b1(esc(b.name))} ${b1(b.n)}`}</div>`;
  };
  return L.map(uno).join("");
}
/* Lo mismo en Arduino: solo lo de adentro de loop() */
function arduinoDe(L) { const t = Codigo.generar(limpiarProg({ loop: L })).texto, i = t.indexOf("void loop() {"); return t.slice(i + 13, t.indexOf("\n}", i)).split("\n").filter((x) => x.trim()).map((x) => x.replace(/^ {2}/, "")).join("\n"); }

/* ---------- Pantallas ---------- */
const medalla = (q) => `<span class="nota ${q.completa ? "lista" : ""}">${q.empezada ? `<b>${nota1(q.nota)}</b> / 10` : "sin nota"}</span>`;
function hojaAprende() {
  const h = $("#hoja"); if (ap.lec) return hojaLeccion(h); const hay = LECCIONES.some((l) => notaDe(l, av.apr).empezada);
  h.innerHTML = `<div class="intro"><h2>Aprende cómo siente tu robot</h2><p>Nueve lecciones cortas. En cada una lees la idea, la pruebas en un simulador, la programas en cuatro ejercicios y respondes un test.</p>${avisoNota(hay)}</div>
    <ol class="mis lecs">${LECCIONES.map((l, i) => { const q = notaDe(l, av.apr); return `<li class="${q.completa ? "hecha" : ""}"><button data-lec="${l.id}"><i class="num">${q.completa ? "✓" : i + 1}</i><span><b>${l.titulo}</b><small>${l.pregunta}</small><small class="av2">Ejercicios ${q.prog} de ${q.ne} · test ${q.resp} de ${q.nt}</small></span>${medalla(q)}</button></li>`; }).join("")}</ol>`;
}
function hojaLeccion(h) {
  const l = ap.lec, q = notaDe(l, av.apr), i = LECCIONES.indexOf(l), P = { entiende: pEntiende, prueba: pPrueba, ejercicios: pEjercicios, test: pTest, misiones: pMisiones };
  h.innerHTML = `<div class="lec"><div class="cabL"><div><h2>${i + 1}. ${l.titulo}</h2><p>${l.pregunta}</p></div><div class="notaL">${medalla(q)}<small>test ${q.bien} de ${q.nt} · ejercicios ${q.prog} de ${q.ne}</small></div></div>
    <div class="seg pesL" role="group" aria-label="Partes de la lección">${PEST_A.map(([k, t]) => `<button data-pl="${k}" class="${ap.pest === k ? "on" : ""}" aria-pressed="${ap.pest === k}">${t}</button>`).join("")}</div><div id="cuerpoL">${P[ap.pest](l)}</div></div>`;
  if (ap.pest === "prueba") { const el = $("#sim"); SIMS[l.sim].crear(el); }
}
const sigueL = (k) => { const i = PEST_A.findIndex((p) => p[0] === k), s = PEST_A[i + 1]; return `<button class="ir corto" data-pl="${s[0]}">Seguir: ${s[1]}</button>`; };
function pEntiende(l) {
  const lista = (L) => `<ul>${L.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  return `<p class="pte"><b>Lo que ya sabes.</b> ${l.antes}</p>${l.entiende.map((c, i) => { const B = c.b && c.b(); return `<article class="caja idea"><h3>${i + 1}. ${c.h}</h3><p>${c.t}</p>${B ? `<div class="par2"><div class="fijo">${bloquesFijos(limpiarProg({ loop: B }).loop)}</div><div><small>En Arduino</small><pre>${esc(arduinoDe(B))}</pre></div></div>` : ""}<div class="ejs"><div><b>En la vida</b>${lista(c.vida)}</div><div><b>En el robot</b>${lista(c.robot)}</div></div></article>`; }).join("")}<p class="pte"><b>Lo que viene.</b> ${l.luego}</p>${sigueL("entiende")}`;
}
const pPrueba = (l) => `<article class="caja"><h3>${SIMS[l.sim].titulo}</h3><p>${SIMS[l.sim].que}</p><div id="sim"></div></article>${sigueL("prueba")}`;
const pEjercicios = (l) => `<p class="que">Usas un robot de clase que ya viene armado: el tuyo no cambia. Cada ejercicio ganado suma a la nota y puedes intentarlo las veces que quieras.</p><ol class="mis">${l.ej.map((e) => { const h = av.apr.ej[e.id]; return `<li class="${h ? "hecha" : ""}"><button data-mis="${e.id}"><i class="num">${h ? "✓" : l.ej.indexOf(e) + 1}</i><span><b>${e.nombre}</b><em class="niv ${e.nivel}">${NIVELES_A[e.nivel]}</em><small>${e.meta}</small></span></button></li>`; }).join("")}</ol>${sigueL("ejercicios")}`;
/* intento: lo último que se tocó en cada pregunta (solo para mostrarlo) */
const intento = {};
function pTest(l) {
  return `<p class="que">Para la nota cuenta <b>tu primera respuesta</b> de cada pregunta. Si fallas puedes volver a intentar para aprender.</p>${l.test.map((q, i) => {
    const k = l.id + ":" + (i + 1), ok = av.apr.ok[k], pri = av.apr.t[k], u = intento[k];
    return `<article class="caja preg"><h3>${i + 1}. ${q.p}</h3><div class="ops">${ordenTest(l.id, i).map((j) => `<button data-resp="${k}" data-j="${j}" ${ok ? "disabled" : ""} class="${ok && !j ? "bien" : !ok && u === j ? "mal" : ""}">${q.o[j]}</button>`).join("")}</div>${ok ? `<p class="av bien">${q.x} ${pri === 1 ? "La respondiste bien a la primera: suma a la nota." : "Esta vez no suma: contó la primera respuesta."}</p>` : pri === 0 ? '<p class="av">Todavía no. Vuelve a leer «Entiende» y prueba otra vez.</p>' : ""}</article>`;
  }).join("")}${sigueL("test")}`;
}
function pMisiones(l) {
  const s = LECCIONES[LECCIONES.indexOf(l) + 1];
  return `<p class="que">${l.mis.length ? "Aquí usas lo mismo, pero con tu propio robot." : "Esta lección no tiene reto: tu robot ya viene con los motores conectados. Te sirve para entender cómo está hecho por dentro."}</p><ol class="mis">${l.mis.map((id) => { const m = MISIONES.find((x) => x.id === id), i = MISIONES.indexOf(m), a = abierta(i), h = av.hechas.includes(id); return `<li class="${h ? "hecha" : ""}"><button data-mis="${id}" ${a ? "" : "disabled"}><i class="num">${h ? "✓" : i + 1}</i><span><b>${m.nombre}</b><small>${a ? m.meta : "Se abre al terminar el reto anterior."}</small></span></button></li>`; }).join("")}</ol>${s ? `<button class="ir corto" data-lec="${s.id}">Siguiente lección: ${s.titulo}</button>` : ""}`;
}

/* ---------- Un ejercicio en marcha ---------- */
const barraEjercicio = () => { const l = lecDe(mis.lec); return `<b>${l.titulo} · ${mis.nombre}</b><span>${mis.meta}</span><span class="der"><button data-pista-m="1">Pista</button><button data-otravez="1">Empezar de nuevo</button><button data-sal="aprende">Volver a la lección</button></span>`; };
/* Un ejercicio con varios casos: se ve uno, pero para ganar se prueban todos */
const casosEjercicio = () => (mis.campos.length < 2 ? "" : `<span class="casos" role="group" aria-label="Caso">${mis.campos.map((_, k) => `<button data-caso="${k}" class="${ed.caso === k ? "on" : ""}" aria-pressed="${ed.caso === k}" aria-label="Caso ${k + 1}">${k + 1}</button>`).join("")}</span>`);
function ejercicioGanado() {
  const e = mis, l = lecDe(e.lec), s = l.ej[l.ej.indexOf(e) + 1], ya = av.apr.ej[e.id]; av.apr.ej[e.id] = 1; guardar(); subePronto(); const q = notaDe(l, av.apr);
  $("#dlgC").innerHTML = `<h2>¡Ejercicio ganado!</h2><p class="logro">${e.nombre}</p><p>${e.campos.length > 1 ? `Funcionó en los ${e.campos.length} casos. ` : ""}${ya ? "Ya lo tenías: la nota no cambia." : `La nota de esta lección es <b>${nota1(q.nota)}</b> sobre 10.`}</p>${s ? `<button class="ir" data-mis="${s.id}">Siguiente: ${s.nombre}</button>` : '<button class="ir" data-pl="test">Ir al test</button>'}<button class="sec" data-pl="ejercicios">Volver a la lección</button>`; abreDlg();
}
function clicAprende(b, d) {
  if (d.lec != null) { ap.lec = lecDe(d.lec) || null; ap.pest = "entiende"; ir("aprende"); return true; }
  if (d.pl) { if ($("#dlg").open) $("#dlg").close(); if (mis && mis.lec) ap.lec = lecDe(mis.lec); ap.pest = d.pl; ir("aprende"); return true; }
  if (d.ir === "aprende" || d.sal === "aprende") { if (mis && mis.lec) { ap.lec = lecDe(mis.lec); ap.pest = "ejercicios"; } else if (pantalla === "aprende") ap.lec = null; ir("aprende"); return true; }
  if (d.resp) { const [id, n] = d.resp.split(":"), bien = d.j === "0"; if (!(d.resp in av.apr.t)) av.apr.t[d.resp] = bien ? 1 : 0; if (bien) av.apr.ok[d.resp] = 1; intento[d.resp] = +d.j; guardar(); subePronto(); const y = $("#hoja").scrollTop; hojaAprende(); $("#hoja").scrollTop = y; const f = document.querySelectorAll(".preg")[n - 1], g = f && (f.querySelector("button:not(:disabled)") || f); if (g && g.focus) g.focus({ preventScroll: true }); return true; }
  if (d.caso) { ed.caso = +d.caso; montarPista(); $("#cuenta").textContent = ""; info(); return true; }
  if (d.otravez) { delete av.prog[mis.id]; delete av.cabs[mis.id]; hist.c = []; hist.p = []; ed.sel = null; guardar(); ir(mis.donde); return true; }
  return false;
}

/* ---------- Simuladores ---------- */
/* Cada uno dibuja en «el» y se vuelve a calcular con cada cambio. Los controles llevan data-s: el nombre del dato */
function simBase(el, E, html, pinta) {
  el.innerHTML = html; const ve = () => pinta(E, (s) => el.querySelector(s));
  el.oninput = el.onchange = (e) => { const t = e.target, k = t.dataset.s; if (!k) return; E[k] = t.type === "checkbox" ? t.checked : t.tagName === "SELECT" ? t.value : +t.value; ve(); }; ve(); return ve;
}
const desliza = (k, t, a, b, v, p = 1) => `<label class="des"><span>${t}</span><b data-v="${k}">${v}</b><input type="range" data-s="${k}" min="${a}" max="${b}" step="${p}" value="${v}"></label>`, marcaS = (k, t, v) => `<label class="chk"><input type="checkbox" data-s="${k}" ${v ? "checked" : ""}>${t}</label>`;
const dice = (el, t, bien) => { el.className = "av" + (bien === true ? " bien" : bien === false ? " mal" : ""); el.innerHTML = t; };
const robotSvg = (x, y, a, c = "#2E6FCE", e = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${e})"><rect x="-13" y="-17" width="16" height="6" rx="2" fill="#2A2D33"/><rect x="-13" y="11" width="16" height="6" rx="2" fill="#2A2D33"/><rect x="-16" y="-11" width="34" height="22" rx="7" fill="${c}"/><path d="M8 -6 L16 0 L8 6Z" fill="#fff"/></g>`;
const SIMS = {
  energia: { titulo: "Quita y pon cables", que: "Quita un cable a la vez y mira qué se apaga. Trata de adivinar antes de tocar.", crear(el) {
    simBase(el, { mas: true, menos: true, orden: true, cruza: false }, `<div class="simF"><div>${marcaS("mas", "Cable + de la batería", 1)}${marcaS("menos", "Cable − de la batería (GND)", 1)}${marcaS("orden", "Orden del pin 5 a IN1", 1)}${marcaS("cruza", "Cables del motor intercambiados", 0)}</div><svg viewBox="0 0 440 210" role="img" aria-label="Batería, Arduino, controlador y motor"></svg></div><p class="av" aria-live="polite"></p>`, (E, $s) => {
      const en = E.mas && E.menos, gira = en && E.orden, c = (on, si, col) => (si ? `stroke="${on ? col : "#9aa3b8"}" stroke-width="5"` : 'stroke="#c9d0e2" stroke-width="3" stroke-dasharray="4 7"'), caja = (x, y, w, h, t, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${f}"/><text x="${x + w / 2}" y="${y + h / 2 + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${t}</text>`;
      $s("svg").innerHTML = `<g fill="none" stroke-linecap="round"><path d="M100 128H175" ${c(en, E.mas, "#D7262B")}/><path d="M100 164H175" ${c(en, E.menos, "#20242B")}/><path d="M230 68V112" ${c(gira, E.orden, "#8A4FD6")}/><path d="${E.cruza ? "M285 128L340 164M285 164L340 128" : "M285 128H340M285 164H340"}" ${c(gira, true, "#E08A00")}/></g>${caja(12, 112, 88, 68, "Batería", "#2B2F3A")}${caja(175, 112, 110, 68, "Controlador", en ? "#B3262E" : "#a9a3ad")}${caja(180, 20, 100, 48, "Arduino", en ? "#0B7F8E" : "#9fb0b8")}<text x="137" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#D7262B">+</text><text x="137" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#20242B">−</text><circle cx="380" cy="146" r="40" fill="#2A2D33"/><circle cx="380" cy="146" r="24" fill="${gira ? "#F5C518" : "#cfd5e4"}"/><text x="380" y="155" text-anchor="middle" font-size="27" font-weight="700" fill="#3b2618">${gira ? (E.cruza ? "↺" : "↻") : "·"}</text>`;
      dice($s(".av"), !en ? `Falta el ${!E.mas && !E.menos ? "+ y el −" : E.mas ? "−: la corriente sale, pero no puede volver" : "+: no sale corriente"}. No se enciende nada, ni siquiera el Arduino.` : !E.orden ? "Hay energía y todo está encendido, pero nadie le dice al controlador que mueva la rueda." : E.cruza ? "La rueda gira hacia atrás: la corriente entra por la otra pata del motor." : "La rueda gira hacia adelante: hay energía y hay orden.", gira && !E.cruza ? true : undefined);
    }); } },
  ruedas: { titulo: "¿Por dónde va el robot?", que: "Mueve los números de las dos ruedas. La línea es el camino que haría en 2 segundos.", crear(el) {
    simBase(el, { i: 150, d: 90 }, `<div class="simF"><div>${desliza("i", "Rueda izquierda", -255, 255, 150, 5)}${desliza("d", "Rueda derecha", -255, 255, 90, 5)}</div><svg viewBox="-160 -150 320 230" role="img" aria-label="Camino del robot"></svg></div><p class="av" aria-live="polite"></p>`, (E, $s) => {
      for (const k of ["i", "d"]) $s(`[data-v="${k}"]`).textContent = E[k]; const q = (v) => (Math.abs(v) < 40 ? 0 : v * 0.24), v = (q(E.i) + q(E.d)) / 2, w = (q(E.d) - q(E.i)) / 32; let x = 0, y = 0, a = Math.PI / 2, P = "M0 0"; for (let k = 0; k < 100; k++) { x += Math.cos(a) * v * 0.02; y += Math.sin(a) * v * 0.02; a += w * 0.02; P += `L${x.toFixed(1)} ${(-y).toFixed(1)}`; }
      $s("svg").innerHTML = `<path d="M-160 0H160M0 -150V80" stroke="#d6bf90" stroke-width="1.5"/>${robotSvg(0, 0, -90, "#c3cbe2")}<path d="${P}" fill="none" stroke="#23705d" stroke-width="4" stroke-dasharray="7 6"/>${robotSvg(x, -y, (-a * 180) / Math.PI)}`;
      const A = q(E.i), B = q(E.d); dice($s(".av"), !A && !B ? (E.i || E.d ? "Quieto: con tan poco PWM el motor no vence el roce." : "Quieto: las dos ruedas están en 0.") : A === B ? (A > 0 ? "Recto hacia adelante: las dos ruedas avanzan igual." : "Recto hacia atrás.") : Math.abs(A + B) < 0.01 ? `Gira en su sitio hacia la ${B > A ? "izquierda" : "derecha"}.` : `${A + B > 0 ? "Avanza" : "Retrocede"} y ${A + B > 0 ? `dobla a la ${B > A ? "izquierda: la rueda lenta es la izquierda" : "derecha: la rueda lenta es la derecha"}` : "se va curvando porque una rueda va más rápido que la otra"}.`);
    }); } },
  ver: { titulo: "¿Qué ve y qué decide?", que: "Mueve el robot de lado a lado sobre la línea. Mira primero lo que entregan los sensores y después qué parte del programa se cumple.", crear(el) {
    const B = [bSi(bNegro(2), bMover(0, 140), [bSi(bNegro(3), bMover(140, 0), bMover(150, 150))])];
    simBase(el, { p: 0 }, `<div class="simF"><div><svg viewBox="-110 -80 220 160" role="img" aria-label="Robot sobre la línea"></svg>${desliza("p", "Posición del robot", -6, 6, 0, 0.5)}<p class="viv"><span>Izquierdo<small>pin 2</small></span><b data-k="i"></b></p><p class="viv"><span>Derecho<small>pin 3</small></span><b data-k="d"></b></p></div><div class="fijo">${bloquesFijos(limpiarProg({ loop: B }).loop)}</div></div><p class="av" aria-live="polite"></p>`, (E, $s) => {
      const lee = (x) => Math.abs(x) <= 1.4, iz = lee(E.p - 2.5), de = lee(E.p + 2.5), z = 14, X = E.p * z; $s('[data-v="p"]').textContent = E.p === 0 ? "centro" : nota1(Math.abs(E.p)) + " cm a la " + (E.p > 0 ? "derecha" : "izquierda");
      $s("svg").innerHTML = `<rect x="${-1.2 * z}" y="-80" width="${2.4 * z}" height="160" fill="#15171b"/>${robotSvg(X, 28, -90, "#2E6FCE", 1.9)}${[[-2.5, iz], [2.5, de]].map(([o, v]) => `<circle cx="${X + o * z}" cy="-22" r="9" fill="${v ? "#4ce07a" : "#fff"}" stroke="#3b2618" stroke-width="3"/>`).join("")}`;
      for (const [k, v] of [["i", iz], ["d", de]]) { const b = $s(`[data-k="${k}"]`); b.textContent = v ? "NEGRO · ALTA" : "blanco · BAJA"; b.className = v ? "neg" : ""; }
      [...el.querySelectorAll(".fijo .bq.out")].forEach((b, n) => b.classList.toggle("usa", n === (iz ? 0 : de ? 1 : 2)));
      dice($s(".av"), iz ? "El robot se fue a la derecha y el sensor izquierdo pisó la línea: gira a la izquierda." : de ? "El robot se fue a la izquierda y el sensor derecho pisó la línea: gira a la derecha." : Math.abs(E.p) < 1.2 ? "La línea queda entre los dos sensores: va recto." : Math.abs(E.p) > 3 ? "Se pasó: ninguno ve la línea y el programa cree que todo va bien. Para esto sirve la próxima lección." : "Ningún sensor la ve todavía: sigue recto.");
    }); } },
  memoria: { titulo: "Contar bien una franja", que: "Cada toque es una vuelta del bucle y el robot avanza un poco. Compara las dos formas de contar.", crear(el) {
    const F = [[5, 9], [15, 17], [24, 31]], E = { x: 0, mal: 0, bien: 0, enc: 0 };
    const ve = simBase(el, E, `<svg viewBox="0 0 440 90" role="img" aria-label="Robot pasando sobre franjas"></svg><div class="dos"><button data-va="1">Una vuelta del bucle</button><button data-va="0">Volver al inicio</button></div><div class="par2 cajasV"><div><b>Sumar siempre que ve negro</b><p>franjas = <strong data-k="mal"></strong></p></div><div><b>Sumar solo si «encima» es 0</b><p>franjas = <strong data-k="bien"></strong> · encima = <strong data-k="enc"></strong></p></div></div><p class="av" aria-live="polite"></p>`, (E, $s) => {
      const negro = F.some(([a, b]) => E.x >= a && E.x <= b); $s("svg").innerHTML = `<rect width="440" height="90" fill="#f4f3ee"/>${F.map(([a, b]) => `<rect x="${a * 12 + 28}" width="${(b - a + 1) * 12}" height="90" fill="#15171b"/>`).join("")}${robotSvg(E.x * 12 + 16, 45, 0)}<circle cx="${E.x * 12 + 34}" cy="45" r="6" fill="${negro ? "#4ce07a" : "#fff"}" stroke="#3b2618" stroke-width="2.5"/>`;
      for (const k of ["mal", "bien", "enc"]) $s(`[data-k="${k}"]`).textContent = E[k];
      dice($s(".av"), E.x === 0 ? "El robot está en lo blanco. Dale vueltas al bucle." : negro ? (E.nueva ? "Empieza una franja: los dos suman 1. El segundo pone «encima» en 1 para no repetir." : "Sigue sobre la misma franja: el primero vuelve a sumar y el segundo ya no.") : E.x > 31 ? `Pasó 3 franjas. Un programa contó ${E.mal} y el otro, ${E.bien}.` : "Está en lo blanco: «encima» vuelve a 0, listo para la siguiente.", E.x > 31 ? true : undefined); el.querySelector('[data-va="1"]').disabled = E.x > 32;
    });
    el.onclick = (e) => { const b = e.target.closest("[data-va]"); if (!b) return; if (b.dataset.va === "0") Object.assign(E, { x: 0, mal: 0, bien: 0, enc: 0 }); else { E.x++; const n = F.some(([a, c]) => E.x >= a && E.x <= c); E.nueva = n && !E.enc; if (n) { E.mal++; if (!E.enc) { E.bien++; E.enc = 1; } } else E.enc = 0; } ve(); };
  } },
  fallas: { titulo: "Detective de robots", que: "Este robot no completa la pista y tiene una sola falla escondida. Haz pruebas y, cuando estés seguro, di cuál es. Mientras menos pruebas, mejor.", crear(el) {
    const PR = [["ard", "¿Prende el Arduino?"], ["iz", "Poner el sensor izquierdo sobre negro"], ["de", "Poner el sensor derecho sobre negro"], ["rueda", "Pedir «mover 150 y 150»"]];
    const N = { ard: "Sí, su luz está encendida.", iz: "El pin 2 marca ALTA.", de: "El pin 3 marca ALTA.", rueda: "Las dos ruedas giran hacia adelante." }, C = [
      ["Al sensor izquierdo le falta energía", { iz: "Ningún pin cambia. En vivo sale «—»." }], ["Los cables OUT de los sensores están cambiados", { iz: "Cambia el pin 3, no el 2.", de: "Cambia el pin 2, no el 3." }], ["Un motor tiene sus cables intercambiados", { rueda: "La derecha avanza y la izquierda retrocede: gira en su sitio." }], ["Falta el GND de la batería", { ard: "No, está apagado.", iz: "Nada: todo está apagado.", de: "Nada: todo está apagado.", rueda: "Ninguna rueda se mueve." }], ["La falla está en el programa", {}]];
    let f = -1, vistas = [], res = null; const nuevo = () => { let k; do k = Math.floor(Math.random() * C.length); while (k === f); f = k; vistas = []; res = null; ve(); };
    const ve = () => { el.innerHTML = `<div class="par2"><div><h4>Pruebas</h4>${PR.map(([k, t]) => `<button class="sec izq" data-pr="${k}">${t}${vistas.includes(k) ? `<br><small>${C[f][1][k] || N[k]}</small>` : ""}</button>`).join("")}</div><div><h4>¿Cuál es la falla?</h4>${C.map(([t], i) => `<button class="sec izq" data-dg="${i}" ${res && res.ok ? "disabled" : ""}>${t}</button>`).join("")}</div></div><p class="av ${res ? (res.ok ? "bien" : "mal") : ""}" aria-live="polite">${res ? res.t : vistas.length ? "¿Qué causa explica todo lo que viste?" : "Empieza con una prueba."}</p>${res && res.ok ? '<button class="sec" data-otro="1">Otro robot dañado</button>' : ""}`; };
    el.oninput = el.onchange = null; el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.pr) { if (!vistas.includes(d.pr)) vistas.push(d.pr); res = null; } else if (d.dg) { const g = +d.dg, no = vistas.find((k) => (C[g][1][k] || N[k]) !== (C[f][1][k] || N[k])); res = no ? { t: `No puede ser: con esa falla, «${PR.find((p) => p[0] === no)[1]}» habría dado otro resultado.` } : g === f ? { ok: true, t: `Correcto, con ${vistas.length} ${vistas.length === 1 ? "prueba" : "pruebas"}. ${f === 4 ? "Si todos los cables responden bien, queda el programa." : ""}${vistas.length < 1 ? "Aunque sin pruebas fue pura suerte." : ""}` } : { t: "Podría ser, pero con esas pruebas todavía no se sabe. Haz otra." }; } else if (d.otro) return nuevo(); ve(); };
    nuevo();
  } },
  distancia: { titulo: "El eco y el umbral", que: "Acerca la pared y cambia el umbral. ¿Cuándo cambia la respuesta?", crear(el) {
    simBase(el, { d: 70, u: 30 }, `<div class="simF"><div>${desliza("d", "Distancia real", 3, 120, 70)}${desliza("u", "Umbral del «si»", 5, 100, 30)}</div><svg viewBox="0 0 440 130" role="img" aria-label="Robot frente a una pared"></svg></div><p class="viv"><span>Tiempo del eco</span><b data-k="us"></b></p><p class="viv"><span>Cálculo</span><b data-k="cu"></b></p><p class="av" aria-live="polite"></p>`, (E, $s) => {
      for (const k of ["d", "u"]) $s(`[data-v="${k}"]`).textContent = E[k] + " cm"; const z = 3, x0 = 52, si = E.d < E.u, W = x0 + E.d * z; $s("svg").innerHTML = `<rect x="${x0}" y="22" width="${E.u * z}" height="78" fill="${si ? "#ddf5e4" : "#fff3cf"}"/><path d="M${x0 + E.u * z} 16V106" stroke="#b85a00" stroke-width="2.5" stroke-dasharray="6 5"/><text x="${x0 + E.u * z}" y="124" text-anchor="middle" font-size="14" fill="#b85a00">umbral</text>${robotSvg(33, 61, 0)}${[0.3, 0.55, 0.8].map((k) => { const r = E.d * z * k; return r > 8 ? `<path d="M${x0 + r * 0.95} ${61 - r * 0.22}Q${x0 + r * 1.05} 61 ${x0 + r * 0.95} ${61 + r * 0.22}" fill="none" stroke="#2e6fce" stroke-width="3"/>` : ""; }).join("")}<rect x="${W}" y="12" width="14" height="96" fill="#c9553d"/>`;
      $s('[data-k="us"]').textContent = E.d * 58 + " millonésimas de segundo"; $s('[data-k="cu"]').textContent = `${E.d * 58} ÷ 58 = ${E.d} cm`; dice($s(".av"), `¿${E.d} &lt; ${E.u}? <b>${si ? "Sí" : "No"}</b>. ${si ? "El robot se detiene." : "El robot sigue avanzando."}${E.d === E.u ? " Son iguales, y «menor que» no cuenta el empate." : ""}`, si ? true : undefined);
    }); } },
  pared: { titulo: "¿Regresa la luz?", que: "Mueve la pared y cambia el alcance. Después píntala de negro.", crear(el) {
    simBase(el, { d: 40, al: 15, ne: false }, `<div class="simF"><div>${desliza("d", "Distancia a la pared", 3, 60, 40)}${desliza("al", "Alcance del sensor", 5, 25, 15)}${marcaS("ne", "Pared negra", false)}</div><svg viewBox="0 0 440 130" role="img" aria-label="Robot con un infrarrojo frente a una pared"></svg></div><p class="viv"><span>Pin A0</span><b data-k="pin"></b></p><p class="av" aria-live="polite"></p>`, (E, $s) => {
      for (const k of ["d", "al"]) $s(`[data-v="${k}"]`).textContent = E[k] + " cm"; const z = 6, x0 = 54, W = x0 + E.d * z, llega = E.d <= E.al, si = llega && !E.ne, F = x0 + Math.min(E.d, E.al) * z;
      $s("svg").innerHTML = `<path d="M${x0} 61L${x0 + E.al * z} 40V82Z" fill="#ffd9c9"/><path d="M${x0} 55H${F}" stroke="#e2392c" stroke-width="4" stroke-dasharray="9 5"/>${si ? `<path d="M${F} 68H${x0 + 8}M${x0 + 18} 61L${x0 + 6} 68L${x0 + 18} 75" fill="none" stroke="#23705d" stroke-width="4"/>` : ""}${robotSvg(34, 61, 0)}<rect x="${W}" y="12" width="14" height="98" fill="${E.ne ? "#15171b" : "#c9553d"}"/>`;
      $s('[data-k="pin"]').textContent = si ? "BAJA · ve pared" : "ALTA · no ve nada"; dice($s(".av"), si ? "La luz llegó a la pared y <b>regresó</b>: hay pared." : llega ? "La luz llega, pero el negro <b>se la traga</b>: el robot cree que no hay nada y choca. Aquí conviene el ultrasónico." : "La pared está fuera del alcance: la luz no regresa.", si ? true : llega ? false : undefined);
    }); } },
  elegir: { titulo: "Tres sensores, el mismo lugar", que: "Escoge una situación y mira qué dice cada sensor. ¿Cuál te sirve ahí?", crear(el) {
    const C = [["Línea negra en el piso", 0, 1, 200, "abajo", "Solo el de abajo se entera: el dato está en el piso."], ["Pared blanca a 10 cm", 1, 0, 10, "arriba", "La ven los dos de arriba. El infrarrojo es más barato: usa un solo pin."], ["Pared negra a 10 cm", 0, 0, 10, "eco", "El infrarrojo no la ve. El sonido sí rebota en lo negro."], ["Rival a 60 cm", 0, 0, 60, "eco", "Está fuera del alcance del infrarrojo. El ultrasónico llega más lejos y dice cuánto falta."], ["Pasillo libre, piso blanco", 0, 0, 200, "", "Nadie avisa nada, y eso también es un dato: puedes seguir."]];
    simBase(el, { c: "0" }, `<label>Situación<select class="sel1" data-s="c">${C.map(([t], i) => `<option value="${i}">${t}</option>`).join("")}</select></label><div class="tres"></div><p class="av" aria-live="polite"></p>`, (E, $s) => {
      const [, a, b, cm, k, x] = C[+E.c]; $s(".tres").innerHTML = [["arriba", a ? "BAJA · ve pared" : "ALTA · no ve nada"], ["abajo", b ? "ALTA · ve negro" : "BAJA · ve blanco"], ["eco", cm > 199 ? "nada cerca" : cm + " cm"]].map(([q, t]) => `<div class="${q === k ? "si" : ""}">${iconoS(q)}<b>${SENSORES_T[q].n}</b><span>${t}</span></div>`).join(""); dice($s(".av"), x, k ? true : undefined);
    }); } },
  fuerza: { titulo: "¿Quién empuja a quién?", que: "Cambia el peso, las ruedas y el motor de los dos robots. Empuja de verdad la menor de las dos: la fuerza del motor o el agarre.", crear(el) {
    const op = (k, L, v) => `<select class="sel1" data-s="${k}">${L.map(([n, t]) => `<option value="${n}" ${n === v ? "selected" : ""}>${t}</option>`).join("")}</select>`, uno = (n, t, p, g, m) => `<div><h4>${t}</h4>${desliza("p" + n, "Peso", 400, 1000, p, 50)}<label>Ruedas${op("g" + n, [["0.4", "Finas: resbalan"], ["0.55", "Medianas"], ["0.7", "Anchas: agarran"]], g)}</label><label>Motor${op("m" + n, [["2", "Rápido, poca fuerza"], ["3.5", "Medio"], ["5.5", "Fuerte, lento"]], m)}</label><div class="fza" data-f="${n}"></div></div>`;
    simBase(el, { p1: 500, g1: "0.4", m1: "5.5", p2: 700, g2: "0.7", m2: "3.5" }, `<div class="par2">${uno(1, "Robot azul", 500, "0.4", "5.5")}${uno(2, "Robot rojo", 700, "0.7", "3.5")}</div><p class="av" aria-live="polite"></p>`, (E, $s) => {
      const R = [1, 2].map((n) => { const a = (+E["g" + n] * E["p" + n] * 9.8) / 1000, m = +E["m" + n], e = Math.min(a, m); $s(`[data-v="p${n}"]`).textContent = E["p" + n] + " g"; $s(`[data-f="${n}"]`).innerHTML = [["Motor", m, "#2e6fce"], ["Agarre", a, "#b85a00"], ["Empuje", e, "#23705d"]].map(([t, v, c]) => `<div class="fila"><p>${t}<b>${v.toFixed(1).replace(".", ",")} N</b></p><div class="barra"><i style="width:${Math.min(100, v * 14)}%;background:${c}"></i></div></div>`).join("") + `<p class="que">${m > a + 0.05 ? "Las ruedas patinan: le falta agarre." : a > m + 0.05 ? "No patina: lo limita el motor." : "Motor y agarre están parejos."}</p>`; return e; });
      const d = R[0] - R[1]; dice($s(".av"), Math.abs(d) < 0.15 ? "Quedan trabados: empujan casi igual." : `Gana el ${d > 0 ? "azul" : "rojo"} si chocan de frente y por el centro.`, undefined);
    }); } },
};
