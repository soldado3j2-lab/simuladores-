"use strict";
/* Pantallas del robot libre: su mapa (practicar por separado, problemas y el problema del profesor) y el taller donde se le ponen las partes.
   Cada prueba guarda su propio robot junto con su programa: así un problema nuevo empieza con el chasis vacío y el estudiante decide qué necesita. */
Object.assign(cg, { lib: false, veL: null, sec: "chasis", letras: "" });
const armL = (id) => limpiaArm(progC(id).arm), vacioL = (a) => !a.ruedas && !a.motor && !a.frente && !a.sens.length;
const TABLA_L = { ruedas: RUEDAS_L, motor: MOTORES_L, frente: FRENTES_L, sens: SENSORES_L }, SECC_L = [["chasis", "Chasis"], ["mueve", "Movimiento"], ["mano", "Mano"], ["sens", "Sensores"], ["estilo", "Estilo"]];
const partesTxtL = (a) => [a.ruedas && RUEDAS_L[a.ruedas].n, a.motor && MOTORES_L[a.motor].n, a.frente && FRENTES_L[a.frente].n, ...a.sens.map((k) => SENSORES_L[k].n)].filter(Boolean).map((t) => t[0].toLowerCase() + t.slice(1));
const resumenL = (arm) => { const a = limpiaArm(arm); return `<p class="${vacioL(a) ? "av" : "que"}">${vacioL(a) ? "Tu robot es solo un chasis: todavía no lleva partes." : `Lleva: ${partesTxtL(a).join(", ")}.`}</p>`; };
const cuentoL = (p) => (p.cuento ? `<p>${p.cuento}</p>` : p.lab ? '<p class="que">Laberinto</p>' : p.profe ? '<p class="que">Problema de tu profesor</p>' : '<p class="que">Practica por separado</p>'), pistaL = (p) => (p.pista ? `<details class="mas"><summary>Pista</summary><p>${p.pista}</p></details>` : "");

/* ---------- Mapa ---------- */
/* Maqueta de la pista, con los datos del sorteo */
function miniL(p, num = 1) {
  const S = sorteoO(p.id, num), [W, H] = mesaC(p), T = [], w = W + 0.26 * H + 26, h = 0.66 * H + 52, COL = [["#F2E6C8", "#c9b48a"], ["#e2392c", "#a3201a"], ["#23a455", "#17703a"], ["#2e6fce", "#1c4a92"]], g = W > 300 ? 5 : 3.6, raya = (L) => `<path class="linea" d="M${L.map(([x, y]) => P3(x, y)).join("L")}" fill="none" stroke="#15171b" stroke-width="${g}" stroke-linejoin="round"/>`, caja = (x, y, a, b, alto, c, d) => T.push([y, prisma(rect3(x, y, a, b), 0, alto, c, d)]), piso2 = (x0, x1, c) => cara3([P3(x0, -H / 2), P3(x1, -H / 2), P3(x1, H / 2), P3(x0, H / 2)], c);
  let piso = prisma(rect3(0, 0, W + 6, H + 6), -7, 7, "#fff", "#b9c8d8", "#9fb2c6"); for (const t of S.tramos) piso += piso2(t.x0, t.x1, TINTE_L[t.k]); if (S.x0 > -W / 2) piso += piso2(-W / 2, S.x0, "#ffd9b0"); else piso += cara3(disco3(S.ini.x, S.ini.y, 13, 20).map((q) => P3(...q)), "#ffc78f"); if (S.ban) piso += cara3(rect3(...S.ban, 24, 24).map((q) => P3(...q)), "#23a455");
  const alto = Math.min(150, H); if (S.meta < W / 2) for (let i = 0; i < 4; i++) for (let j = 0; j < alto / 10; j++) if ((i + j) % 2) piso += cara3([P3(S.meta + i * 9, j * 10 - alto / 2), P3(S.meta + i * 9 + 9, j * 10 - alto / 2), P3(S.meta + i * 9 + 9, j * 10 - alto / 2 + 10), P3(S.meta + i * 9, j * 10 - alto / 2 + 10)], "#15171b");
  for (const q of S.piedras) { piso += piso2(q.x0, q.x1, "#c9bfae"); for (let i = 0; i < 34; i++) caja(q.x0 + 3 + ((i * 37) % 100) / 100 * (q.w - 6), ((i * 61) % 100) / 100 * (H - 10) - H / 2 + 5, 4, 5, 3, "#a39b8b", "#75706a"); }
  for (const [a, b, c, d] of S.rectas) piso += raya([[a, b], [c, d]]); for (const [x, y, u, v] of S.franjas) piso += raya(u > v ? [[x - u, y], [x + u, y]] : [[x, y - v], [x, y + v]]);
  for (const t of S.tramos) if (t.k === "L") piso += raya(Array.from({ length: 41 }, (_, i) => { const u = (i / 40) * (t.x1 - t.x0); return [t.x0 + u, t.y(u)]; }));
  for (const l of S.lomas) for (const [a, b] of [[l.x - l.w, l.x], [l.x, l.x + l.w]]) { const z = (x) => (x === l.x ? l.h : 0); T.push([H / 2, cara3([P3(a, -H / 2, z(a)), P3(b, -H / 2, z(b)), P3(b, H / 2, z(b)), P3(a, H / 2, z(a))], a === l.x ? "#6f9d5c" : "#a3cf90")]); }
  for (const [a, b, c, d] of S.muros.slice(0, -4)) { const l = Math.hypot(c - a, d - b), u = ((c - a) / l) * 1.6, v = ((d - b) / l) * 1.6; T.push([Math.min(b, d), prisma([[a - u + v, b - v - u], [c + u + v, d + v - u], [c + u - v, d + v + u], [a - u - v, b - v + u]], 0, 11, "#ffb469", "#cf6d16", "#e98a33")]); }
  for (const b of S.bloques) caja(b.x, b.y, b.w * 2, b.h * 2, 13, "#e2392c", "#a3201a");
  for (const z of S.zonas) { if (z.tipo === "E") for (const n of [0, 1, 2]) T.push([z.y - n * 0.1, prisma(rect3(z.x, z.y, 26, 12), n * 12, 3, "#e9c48d", "#b98a50")]); else caja(z.x, z.y, 24, 14, z.tipo === "T" ? 12 : 4, ...(z.tipo === "C" ? COL[z.col] : ["#7d8b9b", "#4d6079"])); }
  for (const q of S.cosas) { if (q.forma === "pelota") { const [X, Y] = P3(q.x, q.y, 6).split(" "); T.push([q.y, `<circle cx="${X}" cy="${Y}" r="6" fill="${COL[q.col][0]}"/>`]); } else if (q.forma === "lata") T.push([q.y, prisma(disco3(q.x, q.y, 5, 12), 0, 13, "#dfe5ea", COL[q.col][0])]); else if (q.forma === "caja") caja(q.x, q.y, 13, 13, 12, "#e9c48d", "#b98a50"); else caja(q.x, q.y, 9, 9, 9, ...COL[q.col]); }
  const [luz, rob] = robot3(S.ini.x, S.ini.y, 0, W > 300 ? 1.25 : 1.1, []); piso += luz; T.push([S.ini.y - 10, rob], S.ban ? [S.ban[1], bandera3(S.ban[0] + 8, S.ban[1] + 6, 1.2)] : [H / 2 - 4, bandera3(S.meta + 28, H / 2 - 4, 1.2)]);
  return `<svg class="are" viewBox="${-w / 2} ${-0.33 * H - 38} ${w} ${h}" aria-hidden="true">${piso}${T.sort((a, b) => b[0] - a[0]).map((q) => q[1]).join("")}</svg>`;
}
const nombreP = (p) => (p.lab ? nombreLab(p) : p.profe ? `Problema ${codigoProblema(p.id, cg.num)}` : p.nombre);
function hojaLibre() {
  if (cg.dibuja) return hojaDibujo(); leeC(); const L = pruebasDe(true), P = L.filter((p) => p.id[0] === "l"), X = L.filter((p) => p.id[0] === "x"), s = L.find((p) => !cg.sup.includes(p.id)), v = pruebaC(cg.veL) || s || L[0]; cg.id = v.id; const D = [...new Set([...suyasL(av.prog), ...(v.profe ? [v.id] : [])])].map(problemaL), Z = L.filter((p) => p.lab), a = armL(v.id), m = cg.mejor[v.id], n = L.filter((p) => cg.sup.includes(p.id)).length, q = cg.letras && leeProblema(cg.letras);
  const li = (p, i) => { const h = cg.sup.includes(p.id); return `<li class="${h ? "hecha" : ""} ${p === v ? "ve" : ""} ${p === s ? "sigue" : ""}"><button data-cpl="${p.id}" aria-pressed="${p === v}" aria-label="${nombreP(p)}${h ? ", superada" : ""}">${miniL(p, p.profe ? cg.num : 1)}<span>${i ? `<i>${i}</i>` : ""}<b>${p.profe ? nombreP(p) : p.nombre}</b></span></button>${h ? '<em class="sello">Hecho</em>' : ""}${p === s ? '<em class="aquiVas" aria-hidden="true">Aquí vas</em>' : ""}</li>`; };
  $("#hoja").innerHTML = `<div class="mapa libreM"><div class="tapete cinta">
    <section class="zona"><h3>Practica por separado<small>Una cosa a la vez. Arma un robot que sirva para cada una.</small></h3><ol>${P.map((p, i) => li(p, i + 1)).join("")}</ol></section>
    ${seccionLab(li, Z, D.filter((p) => p.lab), P.length + 1)}
    <section class="zona proL"><h3>El problema de tu profesor<small>Abre su código o junta tramos para crear uno.</small></h3>
      <div class="hazP"><div><label for="codP"><b>Código del problema</b></label><div class="fila"><input id="codP" maxlength="60" autocomplete="off" spellcheck="false" placeholder="MLC-17" value=""><button class="ir" data-labre="1">Abrir</button></div><p class="que" id="codPm" role="status"></p></div>
        <div><b>Crear un problema: hasta ${TOPE_TRAMOS} tramos</b><div class="letras">${Object.entries(TRAMOS_L).map(([k, t]) => `<button class="sec" data-llet="${k}" ${cg.letras.length >= TOPE_TRAMOS || noVaL(cg.letras + k) ? "disabled" : ""}>${t.n}</button>`).join("")}</div>${/[TFE]/.test(cg.letras) ? '<p class="que">Las cajas pesadas no van con ordenar por forma ni con la repisa: ninguna mano sirve para las dos cosas.</p>' : ""}
        ${q ? `<p>${metaL(cg.letras)}</p><div class="fila"><label class="sorteoP">Sorteo <input id="numP" type="number" min="1" max="999" value="${cg.num}"></label><b class="codG" id="codG">${codigoProblema(q.id, cg.num)}</b><button class="sec" data-lborra="1">Borrar</button><button class="ir" data-lcrea="1">Ver el problema</button></div><p class="que">Dicta ese código al curso: a todos les sale la misma pista.</p>` : ""}</div></div>
      ${D.some((p) => !p.lab) ? `<ol>${D.filter((p) => !p.lab).map((p) => li(p)).join("")}</ol>` : ""}</section>
    <section class="zona proL"><h3>Problemas<small>Un solo robot tiene que hacer todo.</small></h3><ol>${X.map((p, i) => li(p, P.length + Z.length + i + 1)).join("")}</ol></section></div>
    <aside class="cajetin fichaR">${miniL(v, v.profe ? cg.num : 1)}<div><p class="n">${v.lab ? "Laberinto" : v.profe ? "Problema de tu profesor" : v.id[0] === "x" ? "Problema" : "Práctica"}</p><h2>${nombreP(v)}</h2>${v.cuento ? `<p>${v.cuento}</p>` : ""}${v.dibujo ? `<p class="codD">${codigoLab(v, 1)}</p><button class="sec" data-labcambia="${v.id}">Cambiar este dibujo</button>` : ""}<h3>Qué tiene que hacer</h3><p>${v.meta}</p>${resumenL(a)}
      ${vacioL(a) ? `<button class="ir" data-carmar="libre">Armar mi robot</button><button class="sec" data-cprog="${v.id}">Programar</button>` : `<button class="ir" data-cprog="${v.id}">Programar</button><button class="sec" data-carmar="libre">Armar mi robot</button>`}<button class="sec" data-ccorre="1">Competir</button>${m ? `<p class="av">Tu mejor resultado: <b>${m.p} puntos</b> en ${coma(m.t, 1)} s.</p>` : ""}${pistaL(v)}
      <div class="barra" style="background:#e3ebf3"><i style="width:${(n / L.length) * 100}%"></i></div><p class="que" id="supC">${n} de ${L.length} superadas</p></div></aside></div>`;
}
function verMapaL(foco) { const h = $("#hoja"), y = h.scrollTop; hojaNiveles(); h.scrollTop = y; const q = foco && h.querySelector(foco); if (q) q.focus({ preventScroll: true }); }
function abreL(q) { cg.veL = q.id; cg.num = q.num; cg.letras = ""; verMapaL(); const e = document.querySelector(`[data-cpl="${q.id}"]`); if (e) { e.scrollIntoView({ block: "nearest" }); e.focus({ preventScroll: true }); } }
function clicMapaL(d) {
  if (clicLab(d)) return true;
  if (d.cpl) { if (cg.veL === d.cpl) { if (vacioL(armL(d.cpl))) return false; programaC(d.cpl); } else { cg.veL = d.cpl; verMapaL(`[data-cpl="${d.cpl}"]`); } return true; }
  if (d.labre) { const q = leeProblema($("#codP").value); if (q) abreL(q); else { $("#codPm").textContent = "Ese código no existe. Es como MLC-17, como LAB-MS-17 o empieza con DIB. Revisa cada letra."; $("#codP").focus(); } return true; }
  if (d.llet) { cg.letras = (cg.letras + d.llet).slice(0, TOPE_TRAMOS); verMapaL(`[data-llet="${d.llet}"]`); return true; } if (d.lborra) { cg.letras = ""; verMapaL("[data-llet]"); return true; } if (d.lcrea) { abreL({ id: "x_" + cg.letras, num: cg.num }); return true; } return false;
}

/* ---------- Armar ---------- */
const grupoL = (p) => { if (!p) return null; const [k, v] = p.split(":"); return k !== "sens" ? k : v === "frente" ? "frente_s" : v; };
function montarArmarL() {
  const r = mioC(cg.id), cam = mundo && mundo._armar === "libre" ? { ...mundo.cam } : null, c = nuevoC(r, cg.id, 1); Object.assign(c, { x: 0, y: 0, a: 0, oy: 0, lleva: [], cosas: [], lomas: [], partesG: partesL(c.arm) });
  com = null; corredores = [c]; corriendo = false; montar(escenaArmarL(c)); if (!mundo) return; mundo._armar = "libre"; if (cam) { const lejos = mundo.cam.dist, z = mundo.cam.cz; Object.assign(mundo.cam, cam); if (cg.cae === "frente" && c.arm.frente === "eleva") Object.assign(mundo.cam, { dist: Math.max(cam.dist, lejos), cz: z }); } else if (innerWidth < 700) mundo.cam.dist *= 1.25; botonesCamara(); $("#cuenta").textContent = ""; demoC(0);
}
/* La parte elegida se mueve sola y se ve lo que siente */
function demoL(c, dt) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches; cg.tp = (cg.tp || 0) + dt; const s = cg.tp, g = grupoL(cg.parte), on = (Math.sin(s * 1.8 - Math.PI / 2) + 1) / 2, a = c.arm;
  if (a.ruedas && (g === "ruedas" || g === "motor" || g === "vueltas") && !quieto) { const v = dt * (g === "motor" && a.motor ? MOTORES_L[a.motor].v / 12 : 4); c.gi += v; c.gd += v; } if ("pinza" in c.ang) c.ang.pinza = g === "frente" ? on * 90 : 0; c.alto = a.frente === "eleva" && g === "frente" ? on * ALTO_C[2] : 0; if (a.frente === "rodillo" && g === "frente" && !quieto) c.rod += dt * 8;
  colocarCarga(mundo, c, 0, (k) => { const f = cg.cae === k && !quieto ? Math.max(0, 1 - s / 0.45) : 0; return f * f * 24; }); for (const k of a.sens) { const h = k === "frente" ? "frente_s" : k; if (["giro", "vueltas"].includes(k)) continue; mundo.grupo("h_" + h, { ver: g === h ? 1 : 0 }); }
}
const opcL = (k, T, a) => Object.entries(T).map(([v, q]) => { const si = k === "sens" ? a.sens.includes(v) : a[k] === v, p = `${k}:${v}`; return `<button class="riv parteC ${cg.parte === p ? "on" : ""} ${si ? "" : "no"}" data-lp="${p}" aria-pressed="${si}"><i class="mk">${si ? "✓" : "+"}</i><span>${q.n}</span></button>`; }).join("");
function ladoArmarL() {
  const p = pruebaC(cg.id), a = armL(cg.id), sec = cg.sec, T = TAMANOS_L[a.tam], listo = { mueve: a.ruedas && a.motor, mano: a.frente, sens: a.sens.length };
  const otros = [...PRUEBAS_C.filter((q) => q.lib), ...suyasL(av.prog).map(problemaL)].filter((q) => q.id !== p.id && av.prog[q.id] && !vacioL(armL(q.id)));
  return `<button class="sec volver" data-carmar="0">← Volver a competir</button><h2>Arma tu robot</h2><p class="que"><b>${nombreP(p)}.</b> ${p.meta}</p><div class="op opC secL">${SECC_L.map(([k, t]) => `<button data-lsec="${k}" class="${sec === k ? "on" : ""}" aria-pressed="${sec === k}">${listo[k] ? "✓ " : ""}${t}</button>`).join("")}</div>${{
    chasis: () => `<h3>Forma</h3><div class="op opC">${Object.entries(FORMAS_L).map(([k, t]) => `<button data-lfor="${k}" class="${a.forma === k ? "on" : ""}" aria-pressed="${a.forma === k}">${t}</button>`).join("")}</div><h3>Tamaño</h3><div class="op">${Object.entries(TAMANOS_L).map(([k, t]) => `<button data-ltam="${k}" class="${a.tam === k ? "on" : ""}" aria-pressed="${a.tam === k}">${t.n}</button>`).join("")}</div><p class="que">${T.que}</p>${otros.length ? `<h3>Traer un robot que ya armaste</h3><select class="sel1" id="traeL" aria-label="Traer las partes de otra prueba"><option value="">elige…</option>${otros.map((q) => `<option value="${q.id}">El de «${nombreP(q)}»</option>`).join("")}</select>` : ""}${vacioL(a) ? "" : '<button class="sec" data-lnada="1">Quitar todas las partes</button>'}`,
    mueve: () => `<h3>Cómo se mueve</h3>${opcL("ruedas", RUEDAS_L, a)}<h3>Motores</h3>${opcL("motor", MOTORES_L, a)}`,
    mano: () => `<h3>Mano <span>lleva una</span></h3>${opcL("frente", FRENTES_L, a)}`,
    sens: () => `<h3>Sensores <span>${a.sens.length} de ${T.cabe}</span></h3>${opcL("sens", SENSORES_L, a)}`, estilo: () => ladoEstilo() }[sec]()}`;
}
const medidorL = (t, v, f, malo) => `<p class="viv"><span>${t}</span><b>${v}</b></p><div class="barra"><i style="width:${Math.round(Math.max(0, Math.min(1, f)) * 100)}%${malo ? ";background:#c9553d" : ""}"></i></div>`;
function infoArmarL(el) {
  const p = pruebaC(cg.id), a = armL(cg.id), T = TAMANOS_L[a.tam], [k, v] = (cg.parte || ":").split(":"), q = TABLA_L[k] && TABLA_L[k][v], si = q && (k === "sens" ? a.sens.includes(v) : a[k] === v), kg = masaL(a), vel = veloL(a), cj = FRENTES_L[a.frente] && FRENTES_L[a.frente].toma.includes("caja"), vc = veloL(a, COSAS_L.caja.masa);
  el.innerHTML = `${q ? `<h2>${q.n}</h2><h3>Qué hace</h3><p>${q.hace}</p><h3>Lo malo</h3><p>${q.malo}</p>${k === "frente" ? `<h3>Agarra</h3><p>${mayL(q.toma.map((f) => ({ cubo: "cubos", lata: "latas", pelota: "pelotas", caja: "cajas grandes" })[f]).join(", "))}.</p>` : ""}${k === "sens" ? `<h3>Bloques que te da</h3><p>${mayL(q.sen.map((s) => SEN_O[s].n).join(", "))}.</p>` : ""}${si ? `<button class="sec" data-lquita="${cg.parte}">Quitar esta parte</button>` : `<button class="ir" data-lp="${cg.parte}">Poner esta parte</button>`}` : '<h2>Tu robot</h2><p class="que">¿Qué tiene que hacer? ¿Qué necesita para lograrlo? Toca una parte para ponerla y ver para qué sirve.</p>'}
    <h3>Cómo va quedando</h3>${medidorL("Peso", coma(kg / 1000, 2) + " kg", kg / 2600)}${medidorL("Velocidad", Math.round(vel) + " cm/s", vel / 95, !vel)}${cj ? medidorL("Con una caja grande", Math.round(vc) + " cm/s", vc / 95, !vc) : ""}
    ${!a.ruedas || !a.motor ? `<p class="av">Así no se mueve: le ${!a.ruedas && !a.motor ? "faltan ruedas o patas, y motores" : a.ruedas ? "faltan los motores" : "falta con qué moverse"}.</p>` : vel ? "" : '<p class="av mal">Pesa demasiado para esos motores.</p>'}<button class="ir" data-cprog="${p.id}">Programar</button>`;
}
/* Cambia el robot de esta prueba. El programa no se toca */
function ponArmL(o) { av.prog[cg.id] = limpiarProg({ ...progC(cg.id), rob: "libre", arm: { ...armL(cg.id), ...o } }); guardar(); }
function repintaL(foco) { montarPista(); const y = $("#lado").scrollTop; lado(); info(); $("#lado").scrollTop = y; const e = foco && document.querySelector(`#lado ${foco}`); if (e) e.focus({ preventScroll: true }); }
/* Clics de estas pantallas. Devuelve true si era suyo */
function clicL(d) {
  if (d.ltrae != null) return traeL($("#traeB").value), true; if (cg.armar !== "libre" || pantalla !== "correr") return false; const a = armL(cg.id);
  if (d.lsec) { cg.sec = d.lsec; cg.est = d.lsec === "estilo"; cg.parte = null; lado(); info(); $("#lado").scrollTop = 0; const e = document.querySelector(`[data-lsec="${d.lsec}"]`); if (e) e.focus({ preventScroll: true }); return true; }
  if (d.lfor) { ponArmL({ forma: d.lfor }); repintaL(`[data-lfor="${d.lfor}"]`); return true; }
  if (d.ltam) { const t = TAMANOS_L[d.ltam], n = a.sens.length - t.cabe; if (n > 0) aviso("No caben tus sensores", `En el chasis ${t.n.toLowerCase()} entran ${t.cabe}. Quita ${n} primero.`); else { ponArmL({ tam: d.ltam }); repintaL(`[data-ltam="${d.ltam}"]`); } return true; }
  if (d.lnada) { cg.parte = null; ponArmL({ ruedas: "", motor: "", frente: "", sens: [] }); repintaL(); return true; }
  if (d.lquita) { const [k, v] = d.lquita.split(":"); ponArmL(k === "sens" ? { sens: a.sens.filter((s) => s !== v) } : { [k]: "" }); repintaL(`[data-lp="${d.lquita}"]`); return true; }
  if (d.lp) {
    const [k, v] = d.lp.split(":"), ya = k === "sens" ? a.sens.includes(v) : a[k] === v; cg.parte = d.lp; cg.tp = 0; cg.cae = null;
    if (!ya) { if (k === "sens" && a.sens.length >= TAMANOS_L[a.tam].cabe) { lado(); info(); aviso("Ya no caben más sensores", `Este chasis lleva ${TAMANOS_L[a.tam].cabe}. Quita uno o usa un chasis más grande.`); return true; } ponArmL(k === "sens" ? { sens: [...a.sens, v] } : { [k]: v }); cg.cae = grupoL(d.lp); } repintaL(`[data-lp="${d.lp}"]`); return true;
  }
  return false;
}
function cambiaL(t) {
  if (cambiaLb(t)) return true;
  if (t.id === "traeL") { if (pruebaC(t.value)) { const { forma, tam, ruedas, motor, frente, sens } = armL(t.value); cg.parte = null; ponArmL({ forma, tam, ruedas, motor, frente, sens }); repintaL("#traeL"); } return true; } if (t.id === "traeB" || t.id === "codP") return true;
  if (t.id === "numP") { cg.num = Math.max(1, Math.min(999, Math.round(Number(t.value)) || 1)); t.value = cg.num; $("#codG").textContent = codigoProblema("x_" + cg.letras, cg.num); return true; } return false;
}
document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "codP") clicMapaL({ labre: "1" }); });

/* ---------- Programar ---------- */
const usadosL = (p) => { const S = new Set(); recorreProg(p, (b) => { for (const v of [b.cond && b.cond.l, b.cond && b.cond.r, b.cond && b.cond.l2, b.cond && b.cond.r2, b.v, b.a, b.b]) if (v && v.k === "sen") S.add(v.s); }); return [...S]; };
/* Sensores que el programa lee y el robot ya no lleva: se ven en el bloque como «falta» */
const senFaltaL = () => { const R = robO(); return usadosL(progAct()).filter((s) => !R.sen.includes(s)).map((s) => ["s:" + s, "falta: " + SEN_O[s].n]); };
function faltanL(p) {
  const R = robotDe(p), S = new Set(), F = (k) => Object.values(FRENTES_L).find((f) => [...(f.serv || []), ...(f.pone || []), ...(f.motor || [])].includes(k)); let anda = false;
  for (const s of usadosL(p)) if (!R.sen.includes(s)) { const q = Object.values(SENSORES_L).find((k) => k.sen.includes(s)); S.add(q ? q.n : SEN_O[s].n); }
  recorreProg(p, (b) => { if (b.type === "mover") anda = true; const L = { serv: R.serv, pone: R.pone, motor: R.motor }[b.type]; if (["serv", "pone", "motor"].includes(b.type) && !(L || []).includes(b.s)) { const f = b.s === "elevador" ? FRENTES_L.eleva : F(b.s); S.add(b.s === "lado" ? RUEDAS_L.omni.n : f ? f.n : "Otra mano"); } });
  if (anda && !R.arm.ruedas) S.add("Ruedas o patas"); if (anda && !R.arm.motor) S.add("Motores"); return [...S];
}
function ladoProgL() { const p = pruebaC(mis.id), g = progAct(), F = faltanL(g); return `<p class="que"><b>${nombreP(p)}.</b> ${p.meta}</p><button class="sec" data-carmar="libre">Armar mi robot</button>${F.length ? `<p class="av">Tu programa usa partes que tu robot no lleva: ${F.map((t) => t[0].toLowerCase() + t.slice(1)).join(", ")}.</p>` : resumenL(g.arm)}${pistaL(p)}`; }
/* Lo practicado por separado sirve en un problema: trae el programa de otra prueba como «mis bloques» */
const conBloquesL = () => [...pruebasDe(true), ...suyasL(av.prog).map(problemaL)].filter((q) => q.id !== mis.id && listoC(q.id));
function traeBloquesL() { const L = conBloquesL(); return L.length ? `<h3>Traer lo que ya programaste</h3><select class="sel1" id="traeB" aria-label="De qué prueba">${L.map((q) => `<option value="${q.id}">${nombreP(q)}</option>`).join("")}</select><button class="sec" data-ltrae="1">Traer como mis bloques</button>` : ""; }
function traeL(id) {
  if (!pruebaC(id)) return; const p = copiaProg(), o = JSON.parse(JSON.stringify(progC(id))), corto = limpiaNombre({ l_linea: "linea", l_laberinto: "laberinto", l_carrera: "carrera", l_obstaculos: "obstaculos", l_terreno: "terreno", l_carga: "cajas", l_colores: "colores", l_formas: "formas", l_repisa: "repisa" }[id] || id.slice(2).toLowerCase()), cuerpo = o.loop.length ? o.loop : o.setup; p.funs = p.funs || []; const N = [...(o.funs || []), ...(cuerpo.length ? [{ name: corto, body: cuerpo }] : [])], hay = new Set(p.funs.map((f) => f.name)), M = new Map();
  if (p.funs.length + N.length > TOPE_FUNS) return aviso("No entran tantos bloques tuyos", `Caben ${TOPE_FUNS} y con estos serían ${p.funs.length + N.length}. Quita algunos primero.`); if (cuentaBloques(p) + cuentaBloques(o) > TOPE_BLOQUES_L) return aviso("Tu programa quedaría muy largo", `Caben ${TOPE_BLOQUES_L} bloques. Quita algunos primero.`);
  for (const f of N) { let n = f.name, i = 2; while (hay.has(n)) n = limpiaNombre(f.name.slice(0, 13) + i++); hay.add(n); M.set(f.name, n); } recorreProg({ setup: [], loop: [], funs: N }, (b) => { if (b.type === "usa" && M.has(b.name)) b.name = M.get(b.name); }); for (const f of N) p.funs.push({ name: M.get(f.name), body: f.body }); ed.sel = null; ponProg(p);
  aviso("Listo", `Llegaron ${N.length === 1 ? "1 bloque tuyo" : `${N.length} bloques tuyos`}. ${cuerpo.length ? `«${esc(M.get(corto) || corto)}» es lo que hacía tu robot en «${nombreP(pruebaC(id))}». ${o.loop.length ? "Repítelo hasta que termine ese tramo." : ""}` : ""}`);
}
