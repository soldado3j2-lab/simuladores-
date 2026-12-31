"use strict";
/* Pantallas de los laberintos: la sección del mapa, el generador al azar y el dibujante del profesor (59-laberintos.js) */
cg.lt = "M"; cg.lc = "S"; cg.dib = null; let usoD = "pared", curD = 0;
const nombreLab = (p) => (p.azar ? `Laberinto ${codigoLab(p, cg.num)}` : p.dibujo ? `Laberinto dibujado ${p.fijo.slice(-4)}` : p.nombre), otroNum = () => { let n = cg.num; while (n === cg.num) n = 1 + Math.floor(Math.random() * 999); return n; };
const elegirL = (k, T, v, a) => `<div class="fila">${Object.entries(T).map(([q, t]) => `<button class="sec" data-${k}="${q}" aria-pressed="${q === v}">${a(t)}</button>`).join("")}</div>`;
function seccionLab(li, L, D, i0) {
  const p = pruebaC(`m_${cg.lt}${cg.lc}`);
  return `<section class="zona"><h3>Laberintos<small>Tu robot empieza adentro. Cada uno pide una idea nueva.</small></h3><ol>${L.map((q, i) => li(q, i0 + i)).join("")}</ol>
    <div class="hazP labP"><div>${miniL(p, cg.num)}</div><div><b>Un laberinto al azar</b>${elegirL("labt", TAM_LAB, cg.lt, (t) => t.n)}${elegirL("labc", CLASE_LAB, cg.lc, (t) => t.n)}<p class="que">${CLASE_LAB[cg.lc].que}</p>
      <div class="fila"><button class="ir" data-labaz="1">Otro al azar</button><label class="sorteoP">Número <input id="numLb" type="number" min="1" max="999" value="${cg.num}"></label><b class="codG" id="codLb">${codigoLab(p, cg.num)}</b><button class="ir" data-labusa="1">Usar este</button></div><p class="que">Con el mismo código sale el mismo laberinto en todas las PC.</p>
      <div class="fila"><button class="sec" data-labdib="1">${cg.dib ? "Seguir dibujando mi laberinto" : "Dibujar un laberinto"}</button></div></div></div>${D.length ? `<ol class="masL">${D.map((q) => li(q)).join("")}</ol>` : ""}</section>`;
}

/* ---------- Dibujar ---------- */
const nuevoDib = (t) => { const { N, F } = TAM_LAB[t]; curD = 0; return labVacio(N, F, 0, { sale: F - 1 }); };
function estadoDib(g) {
  if (g.ini === g.ban) return { mal: "El robot ya está sobre la bandera. Muévelo a otra casilla." }; const d = distL(g)[g.ini]; if (d < 0) return { mal: "No hay camino del robot a la meta. Quita alguna pared." };
  const id = "d_" + empacaLab(g), i = ideaL(g); return { id, d: g.sale >= 0 ? d : d + 0, idea: IDEA_LAB[i.t] };
}
function planoDib(g) {
  const K = 60, W = g.N * K, H = g.F * K, y = (j) => H - j * K, E = []; let s = `<rect x="0" y="0" width="${W}" height="${H}" fill="#fff"/>`;
  for (let c = 0; c < g.N * g.F; c++) { const x = c % g.N, f = (c - x) / g.N; if (c === curD) s += `<rect class="cur" x="${x * K + 5}" y="${y(f + 1) + 5}" width="${K - 10}" height="${K - 10}" rx="4"/>`; if (x < g.N - 1) E.push([g.mv[c], (x + 1) * K, y(f), (x + 1) * K, y(f + 1)]); if (f < g.F - 1) E.push([g.mh[c], x * K, y(f + 1), (x + 1) * K, y(f + 1)]); }
  const cen = (c) => [((c % g.N) + 0.5) * K, y(Math.floor(c / g.N) + 0.5)], [a, b] = cen(g.ini);
  s += E.filter((e) => !e[0]).map(([, ...q]) => `<path class="no" d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}"/>`).join(""); if (g.ban >= 0) { const [u, v] = cen(g.ban); s += `<rect x="${u - 22}" y="${v - 22}" width="44" height="44" fill="#23a455"/><path d="M${u - 9} ${v + 15}V${v - 16}L${u + 15} ${v - 8}L${u - 9} ${v}" fill="#fff" stroke="#14263f" stroke-width="3" stroke-linejoin="round"/>`; }
  s += `<circle cx="${a}" cy="${b}" r="23" fill="#ffc78f"/><rect x="${a - 15}" y="${b - 11}" width="26" height="22" rx="4" fill="#e2392c" stroke="#14263f" stroke-width="3"/><path d="M${a + 11} ${b - 8}L${a + 20} ${b}L${a + 11} ${b + 8}Z" fill="#14263f"/>`;
  s += E.filter((e) => e[0]).map(([, ...q]) => `<path class="si" d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}"/>`).join(""); s += `<path class="si" d="M${W} ${g.sale >= 0 ? y(g.sale + 1) : 0}V0H0V${H}H${W}${g.sale >= 0 ? `V${y(g.sale)}` : "V0"}"/>`;
  if (g.sale >= 0) s += `<path d="M${W + 6} ${y(g.sale + 0.5)}h22m-10 -10l11 10l-11 10" fill="none" stroke="#23a455" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg id="dibL" data-n="${g.N}" tabindex="0" role="application" aria-label="Plano del laberinto. Con las flechas te mueves entre casillas. Mayúsculas y una flecha pone o quita la pared de ese lado. Enter pone el robot o la meta." viewBox="-8 -8 ${W + 46} ${H + 16}" style="min-width:${Math.round(g.N * 44)}px">${s}</svg>`;
}
const USOS_D = { pared: "Paredes", robot: "Robot", salida: "Salida", bandera: "Bandera" }, AYUDA_D = { pared: "Toca entre dos casillas para poner o quitar una pared.", robot: "Toca la casilla donde empieza el robot.", salida: "Toca la fila por donde se sale. La salida queda a la derecha.", bandera: "Toca la casilla adonde hay que llegar. Entonces ya no hay salida." };
function hojaDibujo() {
  const g = cg.dib, e = estadoDib(g), tam = Object.keys(TAM_LAB).find((k) => TAM_LAB[k].N === g.N);
  $("#hoja").innerHTML = `<div class="mapa libreM"><div class="tapete cinta"><section class="zona"><h3>Dibuja un laberinto<small>${AYUDA_D[usoD]}</small></h3>
    <div class="hazP dibP"><div class="fila">${Object.entries(USOS_D).map(([k, t]) => `<button class="sec" data-duso="${k}" aria-pressed="${k === usoD}">${t}</button>`).join("")}</div><div class="planoD">${planoDib(g)}</div></div></section></div>
    <aside class="cajetin fichaR"><div><button class="sec volver" data-labvuelve="1">← Volver al mapa</button><h2>Tu laberinto</h2>${e.mal ? `<p class="av mal" role="status">${e.mal}</p>` : `<p role="status">El camino más corto es de ${e.d} ${e.d === 1 ? "casilla" : "casillas"}.</p><p class="av bien">${e.idea}</p><h3>Código para tu curso</h3><p class="codD" id="codD">${codigoLab(pruebaC(e.id), 1)}</p><button class="sec" data-dcopia="1">Copiar el código</button><button class="ir" data-dusa="${e.id}">Usar este laberinto</button>`}
      <h3>Empezar de nuevo</h3>${elegirL("dtam", TAM_LAB, tam, (t) => t.n)}<button class="sec" data-dazar="1">Llenar al azar</button><button class="sec" data-dlimpia="1">Quitar las paredes</button><p class="que">Se escribe igual en «El problema de tu profesor». Con la misma pantalla puedes corregir uno: abre su código y toca «Cambiar este dibujo».</p></div></aside></div>`;
}
function repintaD(foco) { const h = $("#hoja"), y = h.scrollTop, q = h.querySelector(".planoD"), x = q ? q.scrollLeft : 0; hojaNiveles(); h.scrollTop = y; const n = h.querySelector(".planoD"); if (n) n.scrollLeft = x; const f = foco && h.querySelector(foco); if (f) f.focus({ preventScroll: true }); }
const cambiaPared = (c, d) => { const g = cg.dib, x = c % g.N, f = (c - x) / g.N; if (d === 0 && x < g.N - 1) g.mv[c] ^= 1; else if (d === 2 && x) g.mv[c - 1] ^= 1; else if (d === 1 && f < g.F - 1) g.mh[c] ^= 1; else if (d === 3 && f) g.mh[c - g.N] ^= 1; };
function ponCasilla(c) { const g = cg.dib; curD = c; if (usoD === "robot") g.ini = c; else if (usoD === "salida") { g.sale = Math.floor(c / g.N); g.ban = -1; } else if (usoD === "bandera") { g.ban = c; g.sale = -1; } }
function tocaPlano(e, s) {
  const m = s.getScreenCTM(); if (!m) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), g = cg.dib, u = p.x / 60, v = g.F - p.y / 60, x = Math.max(0, Math.min(g.N - 1, Math.floor(u))), f = Math.max(0, Math.min(g.F - 1, Math.floor(v))), c = f * g.N + x; curD = c;
  if (usoD === "pared") { const L = [x + 1 - u, f + 1 - v, u - x, v - f]; cambiaPared(c, L.indexOf(Math.min(...L))); } else ponCasilla(c); repintaD();
}
document.addEventListener("click", (e) => { const s = e.target.closest && e.target.closest("#dibL"); if (s && cg.dib) tocaPlano(e, s); });
document.addEventListener("keydown", (e) => {
  if (!cg.dib || !e.target.closest || !e.target.closest("#dibL")) return; const d = ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown"].indexOf(e.key), g = cg.dib; if (d < 0 && e.key !== "Enter") return; e.preventDefault();
  if (d < 0) ponCasilla(curD); else if (e.shiftKey) cambiaPared(curD, d); else { const x = (curD % g.N) + DIR_LAB[d][0], f = Math.floor(curD / g.N) + DIR_LAB[d][1]; if (x >= 0 && f >= 0 && x < g.N && f < g.F) curD = f * g.N + x; } repintaD("#dibL");
});
function clicLab(d) {
  if (d.labt) { cg.lt = d.labt; repintaD(`[data-labt="${d.labt}"]`); return true; } if (d.labc) { cg.lc = d.labc; repintaD(`[data-labc="${d.labc}"]`); return true; }
  if (d.labaz) { cg.num = otroNum(); repintaD("[data-labaz]"); return true; } if (d.labusa) { abreL({ id: `m_${cg.lt}${cg.lc}`, num: cg.num }); return true; }
  if (d.labdib) { cg.dibuja = true; cg.dib = cg.dib || nuevoDib("M"); repintaD(); $("#hoja").scrollTop = 0; return true; } if (d.labvuelve) { cg.dibuja = false; repintaD("[data-labdib]"); return true; }
  if (d.labcambia) { const g = abreLab(pruebaC(d.labcambia).fijo); cg.dib = { ...g, mv: g.mv.slice(), mh: g.mh.slice() }; curD = 0; cg.dibuja = true; repintaD(); $("#hoja").scrollTop = 0; return true; }
  if (!cg.dibuja) return false;
  if (d.duso) { usoD = d.duso; repintaD(`[data-duso="${d.duso}"]`); return true; } if (d.dtam) { cg.dib = nuevoDib(d.dtam); repintaD(`[data-dtam="${d.dtam}"]`); return true; }
  if (d.dazar) { const g = cg.dib, t = Object.keys(TAM_LAB).find((k) => TAM_LAB[k].N === g.N), al = (n) => Math.floor(Math.random() * n), q = azarL(t, g.ban >= 0 ? "B" : al(3) ? "S" : "I", al, (L) => { for (let i = L.length - 1; i > 0; i--) { const j = al(i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L; }); cg.dib = q; repintaD("[data-dazar]"); return true; }
  if (d.dlimpia) { cg.dib.mv.fill(0); cg.dib.mh.fill(0); repintaD("[data-dlimpia]"); return true; }
  if (d.dcopia) { const t = $("#codD").textContent, b = $("[data-dcopia]"), mano = () => { const s = getSelection(), r = document.createRange(); r.selectNodeContents($("#codD")); s.removeAllRanges(); s.addRange(r); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; } b.textContent = ok ? "✓ Copiado" : "Presiona Ctrl + C"; }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(() => { b.textContent = "✓ Copiado"; }, mano); else mano(); return true; }
  if (d.dusa) { cg.dibuja = false; abreL({ id: d.dusa, num: 1 }); return true; } return false;
}
function cambiaLb(t) { if (t.id !== "numLb") return false; cg.num = Math.max(1, Math.min(999, Math.round(Number(t.value)) || 1)); repintaD("#numLb"); return true; }
