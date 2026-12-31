"use strict";
/* Pantallas de «Más robots»: armar cada robot por partes, elegir prueba y sorteo, competir contra otro programa, programar con los bloques de cada robot y pasar el programa a otro grupo. */
/* Para el editor una prueba es como un reto con programa aparte: así usa los mismos bloques, deshacer y guardado */
const cargaDe = (p) => ({ ...p, carga: true, prog: "aparte", donde: "programar", pila: p.bajo ? "loop" : "setup", robot: { ench: {}, sensores: 0 }, inicial: () => limpiarProg({ rob: p.robots[0] }) });
const cg = { id: "c_entrega", num: 1, a: 0, b: 1, otros: [], mejor: {}, sin: {}, armar: null, parte: null, de: null };
const TOPE_C = 30;
const claveC = () => clave + "_carga";
/* lo superado también está en av.sup, que viaja con la cuenta */
function juntaC() { const mias = PRUEBAS_C.map((p) => p.id).filter((k) => cg.sup.includes(k) || av.sup.includes(k)); for (const k of mias) if (!cg.sup.includes(k)) cg.sup.push(k); if (mias.length > av.sup.length) { av.sup = mias; guardar(); } }
function leeC() { if (cg.de === clave) return juntaC(); cg.de = clave; const d = leeDatos(claveC()) || {}; cg.otros = (Array.isArray(d.otros) ? d.otros : []).slice(0, TOPE_C).map(limpiaC); cg.mejor = {}; for (const id of [...PRUEBAS_C.map((p) => p.id), ...suyasL(d.mejor)]) { const m = d.mejor && d.mejor[id]; if (m && Number.isFinite(m.p) && Number.isFinite(m.t)) cg.mejor[id] = { p: m.p, t: m.t }; } cg.sup = [...PRUEBAS_C.map((p) => p.id), ...suyasL(Object.fromEntries((Array.isArray(d.sup) ? d.sup : []).map((k) => [k, 1])))].filter((k) => Array.isArray(d.sup) && d.sup.includes(k)); cg.sin = {}; for (const [k, r] of Object.entries(ROBOTS_C)) { const s = d.sin && d.sin[k]; if (Array.isArray(s)) cg.sin[k] = r.partes.filter((p) => s.includes(p)); } cg.a = 0; cg.b = 1; juntaC(); }
const guardaC = () => { try { localStorage.setItem(claveC(), JSON.stringify({ otros: cg.otros, mejor: cg.mejor, sin: cg.sin, sup: cg.sup })); } catch (e) { /* bloqueado: vale solo en esta sesión */ } };
const esCarga = () => !enT && ((pantalla === "programar" && !!mis && !!mis.carga) || (pantalla === "correr" && modo === "carga"));
const progC = (id) => { const p = pruebaC(id), g = av.prog[id] || limpiarProg({ rob: p.robots[0] }); return p.robots.includes(g.rob) ? g : { ...g, rob: p.robots[0] }; };
const miE = () => limpiaE(av.prog.c_estilo || { color: mio.color }), mioC = (id) => { const g = progC(id), est = miE(); return { nombre: mio.nombre, color: est.color, est, rob: g.rob, prog: g, partes: partesDe(g.rob) }; }, listoC = (id) => cuentaBloques(progC(id)) > 0;
const recC = (o, id) => ({ nombre: o.nombre, color: o.est.color, est: o.est, rob: (o.p[id] || {}).rob || pruebaC(id).robots[0], prog: o.p[id] || limpiarProg({}) });
/* a: 0 el mío, n recibido n. b: 0 nadie, 1 y 2 los del Taller, 3 en adelante recibidos */
function contrinC() {
  leeC(); const id = cg.id; if (cg.a > cg.otros.length) cg.a = 0; if (cg.b > 2 + cg.otros.length) cg.b = 1; const a = cg.a ? recC(cg.otros[cg.a - 1], id) : mioC(id), b = !cg.b ? null : cg.b < 3 ? deRival(RIVALES_C[cg.b - 1], id) : recC(cg.otros[cg.b - 3], id);
  if (b && b.color === a.color) { b.color = COLORES.find((c) => c !== a.color && c !== "#F2F2EE"); b.est = { ...b.est, color: b.color }; } return b ? [a, b] : [a];
}
function montarCarga() {
  leeC(); if (verArmar()) return montarArmar();
  const pr = pantalla === "programar", id = pr ? mis.id : cg.id, L = (pr ? [mioC(id)] : contrinC()).map((r) => nuevoC(r, id, cg.num)); com = null; entre = 0;
  if (L.length > 1) { const y = mesaC(pruebaC(id))[1] / 2 + 6; L[0].oy = y; L[1].oy = -y; } montar(escenaCarga(L)); corredores = L; corriendo = false; hubo = false; acum = 0; ed.falta = null; if (!mundo) return; ponerCamara(L.length > 1 ? "arriba" : camara); pintarCorredores();
}
function camaraC() { mundo.inicial(); if (corredores[0].R.lib) { const l = $("#lienzo"), as = l.clientWidth / Math.max(1, l.clientHeight), W = corredores[0].W * 2, H = corredores[0].S.H, M = corredores[0].S.tramos[0].k === "M"; mundo.cam.dist = corredores.length > 1 ? Math.max((W * 1.66) / as, H * 3.07) : Math.max((W * 1.42) / as, H * 1.5) * (M ? 1.18 : 1); return; } const l = $("#lienzo"), as = l.clientWidth / Math.max(1, l.clientHeight), dos = corredores.length > 1; const alta = corredores[0].pr.filas.length > 1; mundo.cam.dist = dos ? Math.max((alta ? 330 : 290) / as, alta ? 405 : 252) : Math.max(262 / as, alta ? 205 : 150); }

/* ---------- Armar: poner cada parte y ver qué hace ---------- */
const verArmar = () => !!cg.armar && esCarga() && pantalla === "correr", pruebaDe = (rob) => (pruebaC(cg.id).robots.includes(rob) ? cg.id : PRUEBAS_C.find((p) => p.robots.includes(rob)).id), sinC = (rob) => cg.sin[rob] || [], partesDe = (rob) => ROBOTS_C[rob].partes.filter((p) => !sinC(rob).includes(p));
function montarArmar() {
  if (cg.armar === "libre") return montarArmarL(); const id = pruebaDe(cg.armar), cam = mundo && mundo._armar === cg.armar ? { ...mundo.cam } : null, c = nuevoC({ ...mioC(id), rob: cg.armar, prog: limpiarProg({}), partes: ROBOTS_C[cg.armar].partes }, id, 1);
  Object.assign(c, { x: 0, y: 0, a: 0, lleva: [], cosas: [], lomas: [], partesG: ROBOTS_C[cg.armar].partes }); com = null; corredores = [c]; corriendo = false; montar(escenaArmar(c)); if (!mundo) return; mundo._armar = cg.armar; if (cam) Object.assign(mundo.cam, cam); else if (innerWidth < 700) mundo.cam.dist *= 1.25; botonesCamara(); $("#cuenta").textContent = ""; demoC(0);
}
/* La parte elegida se mueve sola, para ver qué hace */
function demoC(dt) {
  const c = corredores[0]; if (!mundo || !c || !c.partesG) return; if (c.R.lib) return demoL(c, dt); const p = cg.parte, T = partesDe(cg.armar), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, si = (k) => p === k && T.includes(k) && (T.includes("bateria") || !["motores", "elevador"].includes(k)); c.tiene = new Set(T); cg.tp = (cg.tp || 0) + dt; const s = cg.tp, on = (Math.sin(s * 1.8 - Math.PI / 2) + 1) / 2;
  if (si("motores")) { c.gi += dt * 6; c.gd += dt * 6; } c.alto = si("elevador") ? on * ALTO_C[2] : 0; c.abre = si("pinza") ? on : 1; if (si("rodillo")) c.rod += dt * 10; c.vuelco = si("balde") ? on : 0; c.chorro = si("bomba") ? on : 0; c.pitch = si("inclina") ? (on - 0.5) * 0.35 : 0; c.h = si("inclina") ? 2 : 0;
  if (c.bajo) demoO(c, si, on, dt); colocarCarga(mundo, c, 0, (k) => { if (!T.includes(k)) return null; const f = cg.cae && cg.cae.p === k && !quieto ? Math.max(0, 1 - (s - cg.cae.t) / 0.45) : 0; return f * f * 24; }); for (const h of ["linea", "dist", "color", "llama", ...(c.R.partes.includes("lado") ? ["lado"] : [])]) mundo.grupo("h_" + h, { ver: p === h && T.includes(h) ? 1 : 0 });
}
function ladoArmar() {
  if (cg.armar === "libre") return ladoArmarL(); const rob = cg.armar, T = partesDe(rob), P = ROBOTS_C[rob].partes;
  return `<button class="sec volver" data-carmar="0">← Volver a competir</button><h2>Arma tu robot</h2><div class="dos pest2"><button class="sec ${cg.est ? "" : "on"}" data-cpest="0" aria-pressed="${!cg.est}">Partes</button><button class="sec ${cg.est ? "on" : ""}" data-cpest="1" aria-pressed="${!!cg.est}">Estilo</button></div><div class="op opC">${Object.entries(ROBOTS_C).filter((q) => !q[1].lib).map(([k, r]) => `<button data-carmar="${k}" class="${k === rob ? "on" : ""}" aria-pressed="${k === rob}">${r.nombre}</button>`).join("")}</div>${cg.est ? ladoEstilo() : `<p class="que">${ROBOTS_C[rob].que}</p>
    <h3>Sus partes <span>${T.length} de ${P.length} puestas</span></h3>${P.map((p) => `<button class="riv parteC ${cg.parte === p ? "on" : ""} ${T.includes(p) ? "" : "no"}" data-cparte="${p}" aria-pressed="${cg.parte === p}"><i class="mk">${T.includes(p) ? "✓" : "+"}</i><span>${PARTES_C[p].n}</span></button>`).join("")}
    <div class="dos"><button class="sec" data-ctodas="0">Desarmar todo</button><button class="sec" data-ctodas="1">Poner todas</button></div>`}`;
}
function infoArmar(el) {
  if (cg.armar === "libre" && !cg.est) return infoArmarL(el); if (cg.est) { const pr = pruebaC(pruebaDe(cg.armar)); el.innerHTML = `<h2>${esc(mio.nombre)}</h2><p class="que">El estilo se ve en todos los robots y viaja con tu código. No da ventaja: aquí gana el programa.</p><button class="sec" data-cazar="1">Sorpréndeme</button><button class="ir" data-cprog="${pr.id}">Programar en «${pr.nombre}»</button>`; return; }
  const rob = cg.armar, T = partesDe(rob), P = ROBOTS_C[rob].partes, p = cg.parte, q = p && parteC(p, rob), puesta = T.includes(p), listo = T.length === P.length, pr = pruebaC(pruebaDe(rob));
  el.innerHTML = `${q ? `<h2>${q.n}</h2>${q.kit ? '<p class="av bien kitO">Viene en el kit</p>' : ""}<h3>Qué hace</h3><p>${q.hace}</p>${q.usa ? `<h3>Bloques que la usan</h3><p>${q.usa[0].toUpperCase() + q.usa.slice(1)}.</p>` : ""}<h3>Si falta</h3><p>${q.sin}</p>${puesta ? `<button class="sec" data-cquita="${p}">Quitar esta parte</button>` : `<button class="ir" data-cparte="${p}">Poner esta parte</button>`}` : "<h2>Toca una parte</h2><p class=\"que\">Verás cómo se mueve, qué hace y con qué bloques se usa.</p>"}
    ${listo ? `<p class="av bien">Tu robot está completo.</p>` : `<p class="av">Le ${P.length - T.length === 1 ? "falta 1 parte" : `faltan ${P.length - T.length} partes`}. Puedes probarlo así y ver qué pasa.</p>`}<button class="ir" data-cprog="${pr.id}">Programar en «${pr.nombre}»</button>`;
}
const CAMPOS_E = [["cara", "Cara", CARAS_C], ["arriba", "Encima", ARRIBA_C], ["dibujo", "Dibujo", DIBUJO_C], ["aros", "Aros", AROS_C]], COLORES_E = [["color", "Color del chasis"], ["mec", "Color del mecanismo"], ["adorno", "Color de los adornos"], ["aro", "Color de los aros"]];
const NOMBRE_COL = ["rojo", "azul", "verde", "naranja", "morado", "turquesa", "rosado", "amarillo", "negro", "blanco"];
function ladoEstilo() {
  const e = miE(), cols = (k, t, sin) => `<h3>${t}</h3><div class="cols">${sin ? `<button class="sinC ${e[k] ? "" : "on"}" data-ce="${k}" data-v="" aria-label="${t}: ninguna" aria-pressed="${!e[k]}">✕</button>` : ""}${COLORES.map((c, i) => `<button data-ce="${k}" data-v="${c}" class="${e[k] === c ? "on" : ""}" style="background:${c}" aria-label="${t}: ${NOMBRE_COL[i]}" aria-pressed="${e[k] === c}"></button>`).join("")}</div>`;
  return `<h3>Nombre</h3><input class="nom" id="nomC" maxlength="16" aria-label="Nombre del robot" value="${esc(mio.nombre)}"><div class="numL on"><label for="numC">Número (0: sin número)</label><input id="numC" type="number" min="0" max="99" value="${e.num}"></div>${COLORES_E.slice(0, 2).map(([k, t]) => cols(k, t)).join("")}${CAMPOS_E.map(([k, t, T]) => `<h3>${t}</h3><div class="op opC">${Object.entries(T).map(([v, n]) => `<button data-ce="${k}" data-v="${v}" class="${e[k] === v ? "on" : ""}" aria-pressed="${e[k] === v}">${n}</button>`).join("")}</div>`).join("")}${COLORES_E.slice(2).map(([k, t]) => cols(k, t)).join("")}${cols("luz", "Luz de abajo", true)}`;
}
function ponE(c) { av.prog.c_estilo = limpiaE({ ...miE(), ...c }); guardar(); montarPista(); const y = $("#lado").scrollTop; lado(); info(); $("#lado").scrollTop = y; }
function azarE() { const u = (L) => L[Math.floor(Math.random() * L.length)], k = (T) => u(Object.keys(T)), e = { ...miE(), cara: k(CARAS_C), arriba: k(ARRIBA_C), dibujo: k(DIBUJO_C), aros: k(AROS_C), luz: u(["", ...COLORES.slice(0, 8)]) }; for (const [c] of COLORES_E) e[c] = u(COLORES); ponE(e); }
function clicArmar(d) {
  leeC(); if (d.carmar) { cg.armar = d.carmar === "0" ? null : d.carmar; cg.parte = null; cg.cae = null; cam0(); } else if (d.ctodas) { cg.sin[cg.armar] = d.ctodas === "1" ? [] : [...ROBOTS_C[cg.armar].partes]; cg.parte = null; guardaC(); }
  else if (d.cquita) { cg.sin[cg.armar] = [...sinC(cg.armar), d.cquita]; guardaC(); } else { const p = d.cparte, S = sinC(cg.armar); cg.parte = p; cg.tp = 0; cg.cae = { p, t: 0 }; if (S.includes(p)) { cg.sin[cg.armar] = S.filter((x) => x !== p); guardaC(); } else cg.cae = null; }
  if (d.carmar) { montarPista(); lado(); info(); $("#lado").scrollTop = 0; return; } const y = $("#lado").scrollTop; lado(); info(); $("#lado").scrollTop = y; const f = d.cparte && document.querySelector(`#lado [data-cparte="${d.cparte}"]`); if (f) f.focus({ preventScroll: true });
}
const cam0 = () => { if (mundo) mundo._armar = null; };

/* Prueba superada: el programa del estudiante la terminó sin errores, probando o compitiendo */
function superaC(c) { leeC(); if (c.esMas && c.fin === "llego" && !c.mal && !cg.sup.includes(c.pr.id)) { cg.sup.push(c.pr.id); guardaC(); juntaC(); if (cta) sincronizar(); } }
const sigueC = (id) => { const p = pruebaC(id), L = pruebasDe(p.lib), i = L.indexOf(p), q = i < 0 ? null : L[i + 1]; return q ? `<button class="sec" data-cprog="${q.id}">Siguiente: ${q.nombre}</button>` : ""; };

/* ---------- Competir ---------- */
function ladoCarga() {
  leeC(); if (cg.armar) return ladoArmar(); const dis = corriendo ? "disabled" : "", p = pruebaC(cg.id), g = progC(cg.id), m = cg.mejor[cg.id], falta = sinC(g.rob).length, R = [["Nadie", "Corre solo, para medir tu tiempo.", "#b5c5d8"], ...RIVALES_C.map((v) => [v.nombre, v.que, v.color]), ...cg.otros.map((o) => [o.nombre, o.p[cg.id] ? "Programa recibido" : "No trae programa para esta prueba", o.est.color])];
  return `<button class="sec volver" data-ir="niveles" ${dis}>← Elegir otra prueba</button><h2>${cg.sup.includes(p.id) ? "✓ " : ""}${p.lib ? nombreP(p) : p.nombre}</h2>${p.lib ? cuentoL(p) : `<p class="que">Nivel ${nivelC(p)} · ${p.robots.map((r) => ROBOTS_C[r].nombre).join(" o ")}</p>`}
    <p class="que">${p.meta}</p><button class="ir" data-cprog="${cg.id}" ${dis}>Programar</button><button class="sec" data-carmar="${g.rob}" ${dis}>${p.lib ? "Armar mi robot" : `Armar y personalizar: ${ROBOTS_C[g.rob].nombre}`}</button>${p.lib ? resumenL(g.arm) : ""}${falta ? `<p class="av">A tu robot le ${falta === 1 ? "falta 1 parte" : `faltan ${falta} partes`}.</p>` : ""}
    ${p.fijo ? (p.dibujo ? `<p class="que">El código de este laberinto es <b class="codD">${codigoLab(p, 1)}</b>.</p>` : "") : `<div class="numL on"><label for="nCar">${p.lab ? "Laberinto número" : "Sorteo número"}</label><input id="nCar" type="number" min="1" max="999" value="${cg.num}" ${dis}></div><p class="que">Con el mismo número, las cosas salen en el mismo lugar en todas las PC: tu profesor puede dictar uno para todo el curso.${p.id[0] === "x" || p.azar ? ` El código de este problema es <b>${codigoProblema(p.id, cg.num)}</b>.` : ""}</p>${p.azar ? `<button class="sec" data-cotro="1" ${dis}>Otro al azar</button>` : ""}`}
    ${cg.otros.length ? `<h3>Compite</h3><select class="sel1" id="cMio" aria-label="Quién compite" ${dis}>${[{ nombre: mio.nombre }, ...cg.otros].map((o, i) => `<option value="${i}" ${cg.a === i ? "selected" : ""}>${esc(o.nombre)} ${i ? "(recibido)" : "(el tuyo)"}</option>`).join("")}</select>` : ""}
    <h3>Contra</h3>${R.map(([n, t, c], i) => (cg.a && i === cg.a + 2 ? "" : `<button class="riv ${cg.b === i ? "on" : ""}" data-crival="${i}" aria-pressed="${cg.b === i}" ${dis}><i class="pto" style="background:${c}"></i><span>${esc(n)}<small>${t}</small></span></button>`)).join("")}
    <button class="ir ${corriendo ? "para" : ""}" id="bIr">${corriendo ? "■ Detener" : "▶ Competir"}</button>${m ? `<p class="av">Tu mejor resultado: <b>${m.p} puntos</b> en ${coma(m.t, 1)} s.</p>` : ""}
    <button class="sec" data-ctabla="${cg.id}" ${dis}>Tabla del curso</button><div class="dos"><button class="sec" data-ccomparte="1" ${dis}>Compartir mis programas</button><button class="sec" data-crecibe="1" ${dis}>Recibir programas</button></div>${cg.b > 2 ? `<button class="sec" data-cborra="${cg.b - 3}" ${dis}>Quitar a ${esc(cg.otros[cg.b - 3].nombre)}</button>` : ""}`;
}
const FIN_C = { llego: "Terminó todo.", termino: "Su programa terminó.", tiempo: "Se acabó el tiempo.", quieto: "Se quedó sin hacer nada." };
const porqueC = (c) => { const n = c.total, sin = n - c.bien - c.mal; return `${c.motivo || FIN_C[c.fin] || ""}${c.fin === "llego" ? "" : ` Logró ${c.bien} de ${n}${c.mal ? `, ${c.mal} ${c.mal === 1 ? "error" : "errores"}` : ""}${sin > 0 && c.fin !== "error" ? ` y le ${sin === 1 ? "faltó 1" : `faltaron ${sin}`}` : ""}.`}${c.nota && c.fin !== "llego" ? " " + c.nota : ""}`; };
const cuentaC = (c) => `<div class="res"><p><i class="pto" style="background:${c.r.color}"></i><b>${esc(c.r.nombre)}</b><span class="t"><b data-cpts="${corredores.indexOf(c)}">${c.puntos}</b> puntos</span></p><p class="q">${c.R.nombre} · <span data-cnota="${corredores.indexOf(c)}">${c.fin ? `${coma(c.t, 1)} s. ${esc(porqueC(c))}` : corriendo ? "" : "Lista."}</span></p></div>`;
function infoCarga(el) {
  if (cg.armar) return infoArmar(el); if (!corredores.length || !corredores[0].esMas) return; const [a, b] = corredores, g = hubo && b ? ganaC(a, b) : null;
  el.innerHTML = `<h2>${g === null ? "Marcador" : g < 0 ? "Empate" : `🏆 Gana ${esc(corredores[g].r.nombre)}`}</h2>${corredores.map(cuentaC).join("")}<p class="que">${corredores[0].ida >= 0 ? `Cada tramo, el de ida y el de vuelta, vale ${BIEN_C} puntos; cada error quita ${-MAL_C}.` : `Cada logro vale ${BIEN_C} puntos; cada error quita ${-MAL_C}.`} Si empatan, gana el que terminó en menos tiempo.</p>${hubo && !cg.a ? '<button class="sec" data-cprog="${cg.id}">Mejorar mi programa</button>' : ""}`;
}
/* En cada cuadro solo cambian los números y la última nota */
function vivoCarga() { corredores.forEach((c, k) => { const e = document.querySelector(`[data-cpts="${k}"]`), n = document.querySelector(`[data-cnota="${k}"]`); if (e && e.textContent !== String(c.puntos)) e.textContent = c.puntos; if (n && !c.fin && n.textContent !== c.nota) n.textContent = c.nota; }); }
function finCarga() {
  corriendo = false; hubo = true; med.ult = med.prueba; med.prueba = null; $("#cuenta").textContent = ""; const c = corredores[0], m = cg.mejor[cg.id]; if (!cg.a) superaC(c);
  if (!cg.a && c.puntos > 0 && (!m || c.puntos > m.p || (c.puntos === m.p && c.t < m.t))) { cg.mejor[cg.id] = { p: c.puntos, t: +c.t.toFixed(3) }; guardaC(); } lado(); info();
}

/* ---------- Tabla del curso ---------- */
function dlgTabla(q) {
  leeC(); const ids = q === "todas" ? pruebasDe(cg.lib).map((p) => p.id) : [q], G = [{ nombre: mio.nombre, color: miE().color, de: mioC }, ...cg.otros.map((o) => ({ nombre: o.nombre, color: o.est.color, de: (id) => o.p[id] && recC(o, id) }))], R = RIVALES_C.map((v) => ({ nombre: `${v.nombre} (Taller)`, color: v.color, de: (id) => deRival(v, id) })), L = [...G, ...R];
  /* Con muchos grupos son cientos de carreras: van por partes para que la página no se congele */
  const cola = L.flatMap((r) => ids.flatMap((id) => { const x = r.de(id); return x && cuentaBloques(x.prog) ? sorteosC(cg.num).map((s) => [x, id, s]) : []; })), turno = (cg.turno = {}); let hecho = 0;
  const sigue = () => {
    if (cg.turno !== turno || (hecho && !$("#dlg").open)) return; const t0 = performance.now(); while (hecho < cola.length && performance.now() - t0 < 60) corridaC(...cola[hecho++]); if (hecho >= cola.length) return muestraTabla(q, L, G, ids);
    const f = Math.round((hecho / cola.length) * 100); $("#dlgC").innerHTML = `<h2>Tabla del curso</h2><p class="que" role="status">Corriendo los robots: ${f} %</p><div class="barra"><i style="width:${f}%"></i></div>`; if (!$("#dlg").open) abreDlg(); setTimeout(sigue, 0);
  }; sigue();
}
function muestraTabla(q, L, G, ids) {
  const T = tablaC(L, ids, cg.num), F = T.filter((x) => x.hechas && x.i < G.length); let n = 0;
  cg.final = q !== "todas" && F.length > 1 ? [F[0].i, F[1].i] : null; $("#dlgC").innerHTML = `<h2>Tabla del curso</h2><div class="op opC"><button data-ctabla="${cg.id}" class="${q === "todas" ? "" : "on"}" aria-pressed="${q !== "todas"}">${pruebaC(cg.id).nombre}</button><button data-ctabla="todas" class="${q === "todas" ? "on" : ""}" aria-pressed="${q === "todas"}">Las ${pruebasDe(cg.lib).length} pruebas</button></div>
    <p class="que">Cada robot corre en tres sorteos: ${[0, 1, 2].map((k) => ((cg.num - 1 + k) % 999) + 1).join(", ")}. Se suman sus puntos; si empatan, gana el que tardó menos.</p><div class="tabC"><table><thead><tr><th>Lugar</th><th>Robot</th><th>Puntos</th><th>Tiempo</th></tr></thead><tbody>${T.map((x) => `<tr class="${x.i ? "" : "yo"}"><td>${x.hechas ? ++n : "–"}</td><td><i class="pto" style="background:${x.color}"></i>${esc(x.nombre)}</td><td><b>${x.hechas ? x.p : "–"}</b></td><td>${x.hechas ? coma(x.t, 1) + " s" : "Sin programa"}</td></tr>`).join("")}</tbody></table></div>
    ${cg.final ? '<button class="ir" data-cfinal="1">Ver la final: 1.º contra 2.º</button>' : cg.otros.length ? "" : '<p class="av">Para llenar la tabla, recibe los códigos de los otros grupos.</p>'}`; abreDlg();
}
function verFinal() { let [a, b] = cg.final; if (!b) [a, b] = [b, a]; cg.a = a; cg.b = b + 2; if ($("#dlg").open) $("#dlg").close(); cg.armar = null; correr(); }

/* ---------- Programar ---------- */
const SOLO_C = { ifcol: "color", iffue: "llama", ifinc: "inclina", ifd: "dist" };
const GRUPOS_C = [["Movimiento", ["linea", "recto", "gira"]], ["Pinza y elevador", ["pinza", "abre", "elev"], "grua"], ["Rodillo y balde", ["tolva", "vuelca"], "volqueta"], ["Bomba", ["agua"], "bombero"], ["Caja de cambios", ["fuerza", "veloz"], "todoterreno"], ["Sensores", ["ifcol", "iffue", "ifinc", "ifd"]], ["Control", ["wait", "ifx", "rep"]], ["Variables", ["set", "add"]], ["Mostrar", ["print"]]];
Object.assign(TIPOS, {
  linea: ["seguir la línea hasta…", "out", () => ({ type: "linea", h: "cruce" })], recto: ["avanzar cm", "out", () => ({ type: "recto", n: { k: "num", n: 10 } })], gira: ["girar", "out", () => ({ type: "gira", h: "der", n: { k: "num", n: 90 } })],
  pinza: ["cerrar pinza", "acc", () => ({ type: "pinza", h: "cierra" })], abre: ["abrir pinza", "acc", () => ({ type: "pinza", h: "abre" })], elev: ["elevador al piso", "acc", () => ({ type: "elev", n: 1 })], tolva: ["recoger", "acc", () => ({ type: "tolva", h: "recoge" })], vuelca: ["volcar", "acc", () => ({ type: "tolva", h: "vuelca" })],
  agua: ["echar agua", "acc", () => ({ type: "mec", h: "agua" })], fuerza: ["marcha de fuerza", "acc", () => ({ type: "mec", h: "fue" })], veloz: ["marcha de velocidad", "acc", () => ({ type: "mec", h: "vel" })],
  mec: ["mecanismo", "acc", () => ({ type: "mec", h: "agua" })], iffue: ["si hay fuego", "ctrl", () => ({ type: "ifx", cond: { l: { k: "fue" }, op: "==", r: { k: "num", n: 1 } }, then: [], other: [] })], ifinc: ["si inclinación =", "ctrl", () => ({ type: "ifx", cond: { l: { k: "inc" }, op: "==", r: { k: "num", n: 0 } }, then: [], other: [] })],
  ifcol: ["si el color es", "ctrl", () => ({ type: "ifx", cond: { l: { k: "col" }, op: "==", r: { k: "num", n: 1 } }, then: [], other: [] })],
});
/* Los de siempre que miran un pin, aquí miran el color */
{ const antes = TIPOS.ifx[2]; TIPOS.ifx[2] = () => (mis && mis.carga ? TIPOS[{ c: "ifcol", f: "iffue", i: "ifinc", u: "ifd" }[sensaC()[0][0]]][2]() : antes()); const pr = TIPOS.print[2]; TIPOS.print[2] = () => (mis && mis.carga ? { type: "print", v: { k: { c: "col", f: "fue", i: "inc", u: "us" }[sensaC()[0][0]] } } : pr()); const di = TIPOS.ifd[2]; TIPOS.ifd[2] = () => { const b = di(); if (mis && mis.carga) b.cond.r.n = 10; return b; }; }
/* Los sensores que un programa de este robot puede leer */
const sensaC = () => { if (mis.bajo) return [...senO(), ...(mis.lib ? senFaltaL() : [])]; const P = ROBOTS_C[progC(mis.id).rob].partes; return [["c", "color de adelante", "color"], ["f", "hay fuego", "llama"], ["i", "inclinación en grados", "inclina"], ["u", "distancia en cm", "dist"]].filter((s) => P.includes(s[2])).map((s) => [s[0], s[1]]); };
const COLORES_OP = [["0", "nada"], ...COLOR_C.slice(1).map((c, i) => [String(i + 1), c[0]])];
/* El dibujo de los bloques propios. H trae las piezas del editor (64-editor.js): cl, dis y val */
function bloqueC(b, H) {
  const sel = (L, t) => `<select data-h="1" aria-label="${t}" ${H.dis}>${opc(b.type === "elev" ? b.n : b.h, L)}</select>`;
  const r = progC(mis.id), p = mis; if (b.type === "linea") return `<div ${H.cl}><span>seguir la línea hasta</span>${sel(Object.entries(DONDE_L).filter(([k]) => k === b.h || (k === "cuesta" ? r.rob === "todoterreno" : k === "algo" ? r.rob !== "todoterreno" : k !== "cruce" || p.filas.length > 1)), "Hasta dónde")}</div>`; if (b.type === "recto") return `<div ${H.cl}><span>avanzar</span>${H.val(b.n, "n", "Centímetros", -200, 200)}<span>cm</span></div>`;
  if (b.type === "gira") return `<div ${H.cl}><span>girar a la</span>${sel([["izq", "izquierda"], ["der", "derecha"]], "Hacia dónde")}${H.val(b.n, "n", "Grados", 0, 360)}<span>grados</span></div>`;
  if (b.type === "elev") return `<div ${H.cl}><span>elevador a</span>${sel([[0, "abajo"], [1, "piso 1"], [2, "piso 2"]], "Altura")}</div>`; return `<div ${H.cl}><span>${{ cierra: "cerrar pinza", abre: "abrir pinza", recoge: "recoger", vuelca: "volcar", agua: "echar agua", vel: "marcha de velocidad", fue: "marcha de fuerza" }[b.h]}</span></div>`;
}
function ladoProgC(el) {
  if (mis.bajo) { el.innerHTML = ladoO(); return; }
  const r = progC(mis.id).rob, R = mis.robots;
  el.innerHTML = `<h2>${R.length > 1 ? "Tu robot" : ROBOTS_C[r].nombre}</h2>${sinC(r).length ? `<p class="av">Le falta: ${sinC(r).map((k) => PARTES_C[k].n.toLowerCase()).join(", ")}.</p>` : ""}${R.length > 1 ? `<div class="op">${R.map((k) => `<button data-crob="${k}" class="${k === r ? "on" : ""}" aria-pressed="${k === r}">${ROBOTS_C[k].nombre}</button>`).join("")}</div>` : ""}<p class="que">${ROBOTS_C[r].que}</p><div class="paleta">${GRUPOS_C.filter((g) => !g[2] || g[2] === r).map(([t, L, x]) => [t, L.filter((k) => !SOLO_C[k] || ROBOTS_C[r].partes.includes(SOLO_C[k])), x]).map(([t, L]) => `<h3><i style="background:${t === "Sensores" ? "#4cb5e6" : `var(--bq-${{ out: "mo", acc: "ac", ctrl: "co", var: "va", note: "lo" }[TIPOS[L[0]][1]]})`}"></i>${t}</h3>${L.map((k) => `<button class="bq ${TIPOS[k][1]}" data-nuevo="${k}">${TIPOS[k][0]}</button>`).join("")}`).join("")}</div>`;
}
const VIVO_C = [["color", "Color de adelante", "col"], ["llama", "Hay fuego", "fue"], ["inclina", "Inclinación", "inc"], ["dist", "Distancia", "us"], ["color", "Lleva", "lleva"], ["bomba", "Agua en el tanque", "agua"], ["caja", "Marcha", "mar"]];
function infoProgC(el) {
  const c = corredores[0]; if (!c || !c.esMas) return; if (c.bajo) return infoO(el);
  el.innerHTML = `<div class="ctl"><button class="ir ${corriendo ? "para" : ""}" id="bProbar">${corriendo ? "■ Detener" : "▶ Probar"}</button><button data-lento="1" class="${ed.lento ? "on" : ""}" aria-pressed="${ed.lento}">Lento</button><label class="sorteoP">Sorteo <input id="nCar" type="number" min="1" max="999" value="${cg.num}" ${corriendo ? "disabled" : ""}></label></div>
    ${c.fin && !corriendo ? `<p class="av ${c.fin === "llego" ? "bien" : ""}"><b>${c.puntos} puntos</b> en ${coma(c.t, 1)} s. ${esc(porqueC(c))}</p>${c.fin === "llego" ? '<button class="ir" data-ccompite="1">Ir a competir</button><p class="que">Prueba también con otro sorteo: ¿funciona siempre?</p>' + sigueC(mis.id) : ""}` : ""}
    <p class="viv"><span>Puntos</span><b data-cpts="0">${c.puntos}</b></p><p class="que" data-cnota="0"></p><h3>Sensores en vivo</h3>${VIVO_C.filter((v) => c.R.partes.includes(v[0])).map((v) => `<p class="viv"><span>${v[1]}</span><b data-viv="${v[2]}">–</b></p>`).join("")}<div id="vars"></div>`; vivoProgC(true);
}
function vivoProgC(ya) {
  const c = corredores[0]; if (!c || !c.esMas) return; const pon = (k, t) => { const e = document.querySelector(`[data-viv="${k}"]`); if (e && e.textContent !== t) e.textContent = t; }, q = c.color(), d = c.mide(), A = c.ard; if (c.bajo) { vivoO(c, pon); vivoCarga(); } else {
  pon("col", q ? COLOR_C[q][0] : "nada"); pon("us", d >= 200 ? "nada" : d + " cm"); pon("lleva", c.lleva.length ? c.lleva.map((x) => COLOR_C[x.col][0]).join(", ") : "nada"); vivoCarga();
  pon("fue", c.fuego() ? "sí" : "no"); pon("inc", c.inclina() + "°"); pon("agua", c.agua + " disparos"); pon("mar", c.marcha === "fue" ? "fuerza" : "velocidad"); }
  if (ya || (vivoProgC.n = (vivoProgC.n || 0) + 1) % 6 === 0) { const V = Object.entries(A.vars), h = (V.length ? "<h3>Variables</h3>" + V.map(([n, v]) => `<p class="viv"><span>${esc(n)}</span><b>${v}</b></p>`).join("") : "") + (A.monitor.length ? `<h3>Monitor serie</h3><pre class="mon">${esc(A.monitor.slice(-5).join("\n"))}</pre>` : ""), v = $("#vars"); if (v && v._h !== h) { v.innerHTML = h; v._h = h; } }
  document.querySelectorAll("#bloques [data-b]").forEach((e) => { const t = A.vistos.get(+e.dataset.b), on = corriendo && t != null && A.reloj - t < 6e4; if (e._q !== on) { e._q = on; e.classList.toggle("usa", on); } });
}
function programaC(id) { if (pruebaC(id)) cg.id = id; cg.lib = !!pruebaC(cg.id).lib; const rob = cg.armar; cg.armar = null; mis = cargaDe(pruebaC(cg.id)); hist.c = []; hist.p = []; ed.sel = null; ed.caso = 0; ed.pila = mis.pila; if (rob && mis.robots.includes(rob) && progC(cg.id).rob !== rob) { av.prog[cg.id] = limpiarProg({ ...progC(cg.id), rob }); guardar(); } ir("programar"); }

/* ---------- Compartir y recibir ---------- */
function dlgCompartirC() {
  if (mio.nombre === "Mi robot") return aviso("Primero ponle un nombre", 'Tu robot todavía se llama «Mi robot». Escribe un nombre inventado, no el tuyo.</p><button class="ir" data-cestilo="1">Ponerle nombre</button><p>'); const L = [...PRUEBAS_C, ...suyasL(av.prog).map(problemaL)].filter((p) => listoC(p.id)); if (!L.length) return aviso("Todavía no hay nada que compartir", "Programa al menos una prueba y vuelve aquí.");
  $("#dlgC").innerHTML = `<h2>Compartir los programas de ${esc(mio.nombre)}</h2><p>Pasa este código o el archivo al otro grupo. Competirán contra tu programa, pero no lo verán.</p><p class="av bien">Lleva: ${L.map((p) => p.nombre).join(", ")}.</p><textarea class="cod" id="cod" readonly aria-label="Código de los programas"></textarea><div class="dos"><button class="sec" data-copiar="1">Copiar código</button><button class="sec" data-archivo="1">Guardar archivo</button></div>`;
  $("#cod").value = empacaC({ nombre: mio.nombre, est: miE(), p: Object.fromEntries(L.map((p) => [p.id, progC(p.id)])) }); abreDlg(); $("#cod").scrollTop = 0;
}
function dlgRecibirC(msg, texto) { $("#dlgC").innerHTML = `<h2>Recibir programas</h2><p>Pega el código del otro grupo o elige su archivo.</p>${msg ? `<p class="av mal">${esc(msg)}</p>` : ""}<textarea class="cod" id="codC" aria-label="Código recibido" placeholder="TC1.…"></textarea><label class="archivo">O elige el archivo: <input type="file" id="arcC" accept=".txt,text/plain"></label><button class="ir" data-cabrir="1">Abrir</button>`; if (texto) $("#codC").value = texto; abreDlg(); }
function recibeC(t) {
  leeC(); const q = desempacaC(t); if (q.error) return dlgRecibirC(q.error, String(t || "").slice(0, 2000)); const r = q.r, i = cg.otros.findIndex((o) => o.nombre === r.nombre); if (!Object.keys(r.p).length) return dlgRecibirC("Ese código no trae ningún programa.");
  if (i < 0 && cg.otros.length >= TOPE_C) return aviso("Tu lista está llena", `Puedes guardar ${TOPE_C}. Quita uno para que entre otro.`); if (i < 0) cg.otros.push(r); else cg.otros[i] = r; guardaC(); cg.b = 3 + (i < 0 ? cg.otros.length - 1 : i); if (cg.a === cg.b - 2) cg.a = 0; montarPista(); lado(); info();
  aviso(i < 0 ? `Llegó ${esc(r.nombre)}` : `${esc(r.nombre)} se actualizó`, `Trae programa para: ${Object.keys(r.p).map((k) => pruebaC(k).nombre).join(", ")}.`);
}
function cambiaCarga(t) {
  if (cambiaL(t)) return true;
  if (t.id === "nCar") { cg.num = Math.max(1, Math.min(999, Math.round(Number(t.value)) || 1)); t.value = cg.num; montarPista(); if (pantalla !== "programar") lado(); info(); return true; }
  if (t.id === "nomC") { mio = limpiarMio({ ...mio, nombre: t.value }); t.value = mio.nombre; guardar(); info(); return true; } if (t.id === "numC") { ponE({ num: t.value }); return true; }
  if (t.id === "cMio") { cg.a = +t.value; if (cg.a && cg.b === cg.a + 2) cg.b = 0; montarPista(); lado(); info(); return true; }
  if (t.id === "arcC") { const f = t.files && t.files[0]; if (f && f.size > TOPE_CODC) dlgRecibirC("Ese archivo es demasiado grande: no trae programas de estos robots."); else if (f) f.text().then(recibeC, () => dlgRecibirC("No se pudo leer el archivo.")); return true; } return t.id === "codC";
}
function clicCarga(b, d) {
  if (clicNiveles(d)) return true; if (d.modo) { cg.armar = null; if (d.modo === "carga" || d.modo === "libre") { modo = "carga"; cg.lib = d.modo === "libre"; if (mis) salirMision("niveles"); else ir("niveles"); return true; } }
  if (d.carmar && mis) { cg.id = mis.id; cg.armar = d.carmar; cg.parte = null; cg.est = false; cam0(); modo = "carga"; salirMision("correr"); return true; } if (clicL(d)) return true;
  if (d.cotro) { cg.num = otroNum(); montarPista(); if (pantalla !== "programar") lado(); info(); return true; }
  if (d.ofun) clicFun(d.ofun); else if (d.crival) { cg.b = +d.crival; montarPista(); lado(); info(); } else if (d.cprog) programaC(d.cprog); else if (d.ce) ponE({ [d.ce]: d.v }); else if (d.cazar) azarE(); else if (d.cpest) { cg.est = d.cpest === "1"; cg.parte = null; lado(); info(); $("#lado").scrollTop = 0; } else if (d.cestilo) { if ($("#dlg").open) $("#dlg").close(); cg.armar = progC(cg.id).rob; cg.est = true; montarPista(); lado(); info(); } else if (d.ctabla) dlgTabla(d.ctabla); else if (d.cfinal) verFinal();
  else if (d.carmar || d.cparte || d.cquita || d.ctodas) clicArmar(d);
  else if (d.crob) { ponProg({ ...copiaProg(), rob: d.crob }); } else if (d.ccompite) { modo = "carga"; salirMision("correr"); } else if (d.ccomparte) dlgCompartirC(); else if (d.crecibe) dlgRecibirC(); else if (d.cabrir) recibeC($("#codC").value);
  else if (d.cborra) { cg.otros.splice(+d.cborra, 1); cg.a = 0; cg.b = 1; guardaC(); montarPista(); lado(); info(); }
  else if (b.id === "bIr" && esCarga() && !corriendo) { const L = contrinC(), no = L.findIndex((r) => !cuentaBloques(r.prog)); if (no < 0) return false; if (!no && !cg.a) { $("#dlgC").innerHTML = `<h2>Falta tu programa</h2><p>Todavía no programas «${pruebaC(cg.id).nombre}».</p><button class="ir" data-cprog="${cg.id}">Programar</button>`; abreDlg(); } else aviso(`${esc(L[no].nombre)} no puede competir aquí`, "No trae programa para esta prueba. Elige otra prueba u otro rival."); }
  else return false; if (d.cprog && $("#dlg").open) $("#dlg").close(); return true;
}
