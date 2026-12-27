/* El panel del taller: los pines de la placa del módulo con su luz y su historia, y los botones para moverlo a mano. */
import { MODULOS, FRUTAS, FIGURAS, PINTURAS } from "./datos.js";
import { senales } from "./tablero.js";
const HIST = 240, CADA = 2; // muestras guardadas: 240 de 0,1 s son 24 segundos
export function crearBanco({ $, esc, tx, son, estado, marcha, paro, unPaso, modo, orden }) {
  let S = null, filas = [], n = 0, tipo = null, simU = null; const B = $("#banco");
  const numero = (v) => String(Math.round(v * 10) / 10).replace(".", ",").replace("-", "−");
  const fila = (q, c) => `<li class="${c}"><i class="luz"></i><code>${q.d}</code><span>${esc(tx(q.n))}</span><canvas width="150" height="15" aria-hidden="true"></canvas></li>`, medida = (q, c) => `<li class="${c} mide"><i></i><code>${q.d}</code><span>${esc(tx(q.n))}</span><b></b></li>`;
  const campo = (a, [k, eti, d]) => { const ops = { fr: Object.entries(FRUTAS).map(([v, q]) => [v, q.nombre]), fg: Object.entries(FIGURAS).map(([v, q]) => [v, q.nombre]), k: Object.entries(PINTURAS).map(([v, q]) => [v, q.nombre]) }[k]; return ops ? `<select data-k="${k}" aria-label="Cuál">${ops.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>` : `<label>${esc(eti)}<input data-k="${k}" value="${numero(d ?? (k === "dy" ? 0 : 1)).replace("−", "-")}" maxlength="5" autocomplete="off" aria-label="${esc(eti) || "Número"}"></label>`; };
  function armar() {
    const { banco, fab, pro } = estado(); if (!banco) { tipo = null; return; } S = senales(banco.t, fab, pro); tipo = banco.t; simU = null;
    B.innerHTML = `<div class="botonera"><button class="bm" data-o="marcha">Iniciar</button><button class="bp" data-o="paro">Detener</button><button class="b1" data-o="paso" title="Hace un solo bloque y se detiene en el siguiente">Un bloque</button><div class="llave2" role="group" aria-label="Modo"><button data-m="0">Con mi programa</button><button data-m="1">A mano</button></div><p id="bEst" role="status"></p></div>
      <div class="aMano">${pro ? Object.entries(MODULOS[tipo].pro.pines).map(([k, [t, q]]) => `<span class="orden"><button data-pin="${k}" aria-pressed="false" title="${esc(q)}">${esc(t)}</button></span>`).join("") : MODULOS[tipo].acciones.map(([a, t, , ps = []]) => `<span class="orden" data-a="${a}"><button title="${esc(tx(MODULOS[tipo].acciones.find((q) => q[0] === a)[2]))}">${esc(tx(t))}</button>${[...ps, ...(a === "soltar" && fab === 4 && MODULOS[tipo].fuente ? [["fr", ""]] : [])].map((p) => campo(a, p)).join("")}</span>`).join("")}</div>
      <div class="placaA"><section><h3>Sensores: lo que la placa lee</h3><ul>${S.ent.map((q) => fila(q, "en")).join("")}${S.entW.map((q) => medida(q, "en")).join("")}</ul></section><section><h3>Motores y válvulas: lo que la placa mueve</h3><ul>${S.sal.map((q) => fila(q, "sa")).join("")}${S.salW.map((q) => medida(q, "sa")).join("")}</ul></section></div>`;
    const li = B.querySelectorAll("li"), todas = [...S.ent.map((q) => [q, 0]), ...S.entW.map((q) => [q, 1]), ...S.sal.map((q) => [q, 0]), ...S.salW.map((q) => [q, 1])];
    filas = todas.map(([q, w], i) => ({ q, w, li: li[i], u: null, h: new Uint8Array(HIST), x: w ? null : li[i].querySelector("canvas").getContext("2d"), c: li[i].classList.contains("en") ? "#59E07A" : "#FFB52E" }));
    B.querySelectorAll("[data-o]").forEach((b) => { b.onclick = () => ({ marcha, paro, paso: unPaso })[b.dataset.o](); }); B.querySelectorAll("[data-m]").forEach((b) => { b.onclick = () => { son.suena("toque"); modo(b.dataset.m === "1"); pintar(); }; });
    B.querySelectorAll("[data-pin]").forEach((b) => { b.onclick = () => { const { m, corre } = estado(); orden({ a: "pin", p: b.dataset.pin, n: corre && m.pines[b.dataset.pin] ? 0 : 1 }); }; });
    B.querySelectorAll(".orden[data-a]").forEach((o) => { o.querySelector("button").onclick = () => { const b = { a: o.dataset.a }; for (const e of o.querySelectorAll("[data-k]")) { const k = e.dataset.k; if (k === "fr" || k === "fg") b[k] = e.value; else { const v = parseFloat(e.value.replace(",", ".")); b[k] = Number.isFinite(v) ? Math.max(-100, Math.min(1023, v)) : 1; if (e.tagName === "INPUT") e.value = String(b[k]).replace(".", ","); } } orden(b); }; });
    pintar();
  }
  /* Una muestra cada dos pasos de la simulación */
  let paso = 0; function anotar() { const { sim, m } = estado(); if (sim !== simU) { simU = sim; n = 0; paso = 0; } if (paso++ % CADA) return; for (const f of filas) if (!f.w) f.h[n % HIST] = f.q.f(m, sim) ? 1 : 0; n++; }
  let nU = -1, estU = ""; function pintar() {
    const { banco, sim, corre, m } = estado(); if (!banco || !m || !S) return; if (sim !== simU) { simU = sim; n = 0; paso = 0; nU = -1; }
    for (const f of filas) { const v = f.q.f(m, sim), t = f.w ? numero(v || 0) + (f.q.u || "") : !!v; if (t !== f.u) { f.u = t; if (f.w) f.li.querySelector("b").textContent = t; else f.li.classList.toggle("on", t); } }
    if (m.pro) for (const b of B.querySelectorAll("[data-pin]")) { const on = String(!!m.pines[b.dataset.pin]); if (b.getAttribute("aria-pressed") !== on) b.setAttribute("aria-pressed", on); }
    if (n !== nU) { nU = n; const desde = Math.max(0, n - 150); for (const f of filas) if (f.x) { const x = f.x; x.clearRect(0, 0, 150, 15); x.strokeStyle = f.c; x.lineWidth = 1.6; x.beginPath(); for (let i = desde; i < n; i++) { const y = f.h[i % HIST] ? 3 : 13; i === desde ? x.moveTo(0, y) : (x.lineTo(i - desde, f.h[(i - 1) % HIST] ? 3 : 13), x.lineTo(i - desde, y)); } x.stroke(); } }
    const e = [corre, banco.mano, banco.frena, m.falla ? "averia" : m.est].join(); if (e !== estU || !B.dataset.e) { estU = e; B.dataset.e = !corre ? "parado" : m.falla ? "averia" : m.est; B.classList.toggle("mano", banco.mano); B.querySelectorAll("[data-m]").forEach((b) => b.setAttribute("aria-pressed", String(+banco.mano) === b.dataset.m)); B.querySelector(".b1").hidden = banco.mano; B.querySelector('[data-o="marcha"]').disabled = corre && !banco.frena; B.querySelector('[data-o="paro"]').disabled = !corre;
      $("#bEst").textContent = !corre ? "Parado" : m.falla ? "Averiado" : banco.mano ? { trabaja: "Trabajando", espera: "Listo para otra orden", atasco: "La salida está ocupada" }[m.est] : banco.frena && !m.act ? "Esperando «Un bloque»" : { trabaja: "Trabajando", espera: "Esperando", atasco: "La salida está ocupada" }[m.est]; }
  }
  return { armar() { estU = ""; armar(); }, anotar, pintar };
}
