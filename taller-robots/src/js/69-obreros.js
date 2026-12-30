"use strict";
/* Programar los robots de 47-obreros.js: sus bloques, «Mis bloques» y sus sensores en vivo. El resto de la pantalla es de 64-editor.js y 68-carga.js. */
const COND_O = (s) => { const d = SEN_O[s].dig; return { l: { k: "sen", s }, op: d ? "==" : s === "ldr" ? ">" : "<", r: d ? { k: "alta" } : { k: "num", n: { us: 30, ldr: 600, hum: 500 }[s] } }; };
const FUN_O = (i) => { const f = (progAct().funs || [])[i]; return { type: "usa", name: f ? f.name : "bloque" }; }, robO = () => ROBOTS_C[progC(mis.id).rob];
Object.assign(TIPOS, {
  serv: ["mover servo", "acc", () => ({ type: "serv", s: robO().serv[0], n: { k: "num", n: 90 } })], ...Object.fromEntries(Object.entries(SERV_O).map(([k, q]) => ["sv_" + k, ["servo " + q.n, "acc", () => ({ type: "serv", s: k, n: { k: "num", n: 90 } })]])),
  pone: ["encender", "acc", () => ({ type: "pone", s: robO().pone[0], v: 1 })], ...Object.fromEntries(Object.entries(PONE_O).flatMap(([k, q]) => [["on_" + k, ["encender " + q.n, "acc", () => ({ type: "pone", s: k, v: 1 })]], ["of_" + k, ["apagar " + q.n, "acc", () => ({ type: "pone", s: k, v: 0 })]]])),
  vuelta: ["paso a paso", "acc", () => ({ type: "vuelta", n: { k: "num", n: 2048 } })], luz: ["luz de color", "acc", () => ({ type: "luz", h: "rojo" })], lcd: ["mostrar en la LCD", "note", () => ({ type: "lcd", f: 0, t: "Dato", v: { k: "num", n: 0 } })],
  hasta: ["repetir hasta que…", "ctrl", () => ({ type: "hasta", cond: COND_O("izq"), body: [] })], ...Object.fromEntries(Object.keys(SEN_O).map((s) => ["si_" + s, ["si " + SEN_O[s].n + (SEN_O[s].dig ? "" : s === "ldr" ? " >" : " <"), "ctrl", () => ({ type: "ifx", cond: COND_O(s), then: [], other: [] })]])),
  usa: ["usar mi bloque", "fun", () => FUN_O(0)], ...Object.fromEntries(Array.from({ length: TOPE_FUNS }, (_, i) => ["usa_" + i, ["", "fun", () => FUN_O(i)]])),
});
const esO = () => !!(mis && mis.bajo);
{ const a = TIPOS.ifx[2], b = TIPOS.print[2]; TIPOS.ifx[2] = () => (esO() ? { type: "ifx", cond: COND_O("izq"), then: [], other: [] } : a()); TIPOS.print[2] = () => (esO() ? { type: "print", v: { k: "sen", s: robO().sen.at(-1) } } : b()); }
const gruposO = (R) => [["Ruedas", ["mover", "parar"]], ["Actuadores", [...(R.serv || []).map((s) => "sv_" + s), ...(R.pone || []).flatMap((s) => ["on_" + s, "of_" + s]), ...(R.pasos ? ["vuelta"] : []), ...(R.luz ? ["luz"] : [])]], ["Sensores", R.sen.map((s) => "si_" + s)], ["Control", ["wait", "ifx", "hasta", "rep"]], ["Variables", ["set", "add"]], ["Mostrar", [...(R.lcd ? ["lcd"] : []), "print"]]];
function ladoO() {
  const r = progC(mis.id).rob, R = ROBOTS_C[r], F = progAct().funs || [], pinta = { out: "mo", acc: "ac", ctrl: "co", var: "va", note: "lo" }; F.forEach((f, i) => { TIPOS["usa_" + i][0] = esc(f.name); });
  return `<h2>${R.nombre}</h2>${sinC(r).length ? `<p class="av">Le falta: ${sinC(r).map((k) => PARTES_C[k].n.toLowerCase()).join(", ")}.</p>` : ""}<p class="que">${R.que}</p><div class="paleta">${gruposO(R).map(([t, L]) => `<h3><i style="background:${t === "Sensores" ? "#4cb5e6" : `var(--bq-${pinta[TIPOS[L[0]][1]]})`}"></i>${t}</h3>${L.map((k) => `<button class="bq ${TIPOS[k][1]}" data-nuevo="${k}">${TIPOS[k][0]}</button>`).join("")}`).join("")}
    <h3><i style="background:var(--bq-fn)"></i>Mis bloques</h3>${F.length ? F.map((f, i) => `<button class="bq fun" data-nuevo="usa_${i}">${esc(f.name)}</button>`).join("") : '<p class="que">Junta varios bloques en uno, ponle nombre y úsalo las veces que quieras.</p>'}${F.length < TOPE_FUNS ? '<button class="sec" data-ofun="mas">+ Crear un bloque</button>' : ""}</div>`;
}
/* H: cl, dis, val, n y pila, las piezas del editor */
function pintaO(b, H) {
  const { cl, dis, val, pila } = H, R = robO(), sel = (f, v, L, t) => (L.length > 1 || !L.some(([k]) => String(k) === String(v)) ? `<select data-o="${f}" aria-label="${t}" ${dis}>${opc(v, L)}</select>` : `<b>${L[0][1]}</b>`);
  const cond = (c) => { const una = (l, op, r, x) => `${val(c[l], "cond." + l, "Qué mira", -9999, 9999, 2)}${c[l].k === "sen" && SEN_O[c[l].s].dig ? sel("cond." + r, c[r].k, [["alta", "ve negro"], ["baja", "ve blanco"]], "Color") : `${sel("cond." + op, c[op], [["==", "="], ["!=", "≠"], ["<", "<"], [">", ">"]], "Comparación")}${val(c[r], "cond." + r, "Con qué compara", -9999, 9999, 1)}`}`; return `${una("l", "op", "r")}${sel("cond.y", c.y || "", [["", "…"], ["y", "y"], ["o", "o"]], "Unir con otra condición: y, o")}${c.y ? una("l2", "op2", "r2") : ""}`; };
  if (b.type === "ifx") return `<div ${cl}><div class="cab2"><span>si</span>${cond(b.cond)}<span>entonces</span></div>${pila(b.then, b.id + ":then")}<div class="cab2 m"><span>si no</span></div>${pila(b.other, b.id + ":other")}<div class="pie"></div></div>`;
  if (b.type === "hasta") return `<div ${cl}><div class="cab2"><span>repetir hasta que</span>${cond(b.cond)}</div>${pila(b.body, b.id + ":body")}<div class="pie"></div></div>`;
  if (b.type === "serv") return `<div ${cl}><span>servo</span>${sel("s", b.s, R.serv ? R.serv.map((s) => [s, SERV_O[s].n]) : [], "Cuál servo")}<span>a</span>${val(b.n, "n", "Grados", 0, 180)}<span>grados</span></div>`;
  if (b.type === "pone") return `<div ${cl}>${sel("v", b.v, [[1, "encender"], [0, "apagar"]], "Encender o apagar")}${sel("s", b.s, (R.pone || []).map((s) => [s, PONE_O[s].n]), "Qué parte")}</div>`;
  if (b.type === "vuelta") return `<div ${cl}><span>paso a paso: girar</span>${val(b.n, "n", "Pasos: positivo baja, negativo sube", -8192, 8192)}<span>pasos</span></div>`;
  if (b.type === "luz") return `<div ${cl}><span>luz</span>${sel("h", b.h, Object.entries(LUZ_O).map(([k, q]) => [k, q[0]]), "Color de la luz")}</div>`;
  if (b.type === "lcd") return `<div ${cl}><span>LCD, fila</span>${sel("f", b.f, [[0, "1"], [1, "2"]], "Fila")}<input type="text" data-o="t" maxlength="10" value="${esc(b.t)}" aria-label="Texto" ${dis}>${val(b.v, "v", "Valor", -9999, 9999, 1)}</div>`;
  if (b.type === "usa") { const F = (progAct().funs || []).map((f) => [f.name, esc(f.name)]); return `<div ${cl}>${F.some(([n]) => n === b.name) ? "" : `<span>(sin hacer) ${esc(b.name)}</span>`}${F.length ? `<select data-o="name" aria-label="Cuál de mis bloques" ${dis}>${F.some(([n]) => n === b.name) ? "" : '<option value="">elige…</option>'}${opcEsc(b.name, progAct().funs.map((f) => f.name))}</select>` : ""}</div>`; }
  return "";
}
const opcEsc = (v, L) => opc(v, L.map((n) => [n, n]));
/* Los bloques propios van debajo de «por siempre», cada uno con su nombre */
const funsO = (p, pila) => (p.funs || []).map((f, i) => `<div class="bq c fun"><div class="cab2"><span>mi bloque</span><input type="text" data-ofn="${i}" maxlength="16" value="${esc(f.name)}" aria-label="Nombre de mi bloque"><button class="xf" data-ofun="${i}" aria-label="Quitar mi bloque ${esc(f.name)}">✕</button></div>${pila(f.body, "f" + i)}<div class="pie"></div></div>`).join("");
const renombra = (p, a, b) => recorreProg(p, (q) => { if (q.type === "usa" && q.name === a) q.name = b; });
function clicFun(d) {
  const p = copiaProg(); p.funs = p.funs || []; if (d === "mas") { let i = p.funs.length + 1; while (p.funs.some((f) => f.name === "bloque " + i)) i++; p.funs.push({ name: "bloque " + i, body: [] }); ed.sel = null; ed.pila = "f" + (p.funs.length - 1); ponProg(p); const e = document.querySelector(`[data-ofn="${p.funs.length - 1}"]`); if (e) { e.scrollIntoView({ block: "nearest" }); e.focus(); e.select(); } return; }
  const f = p.funs[+d]; if (!f) return; p.funs.splice(+d, 1); const quita = (L) => { for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; if (b.type === "usa" && b.name === f.name) L.splice(i, 1); else for (const q of [b.then, b.other, b.body]) if (q) quita(q); } }; quita(p.setup); quita(p.loop); p.funs.forEach((q) => quita(q.body)); ed.sel = null; ed.pila = "loop"; ponProg(p);
}
/* Un campo de estos bloques. Devuelve true si era suyo */
function campoO(t, p, b, pone) {
  const d = t.dataset; if (d.ofn) { const f = p.funs[+d.ofn], n = limpiaNombre(t.value); if (!f) return true; if (!p.funs.some((q) => q !== f && q.name === n)) { renombra(p, f.name, n); f.name = n; } return true; } if (!b) return false;
  if (d.o) {
    const c = b.cond, v = t.value; if (d.o === "cond.y") { if (!v) for (const k of ["y", "l2", "op2", "r2"]) delete c[k]; else { if (!c.y) { const q = COND_O("der"); Object.assign(c, { l2: q.l, op2: q.op, r2: q.r }); } c.y = v; } } else if (d.o === "cond.r" || d.o === "cond.r2") c[d.o.slice(5)] = { k: v }; else if (d.o.startsWith("cond.")) c[d.o.slice(5)] = v; else if (d.o === "name" && !v) return true; else b[d.o] = d.o === "v" || d.o === "f" ? +v : v; return true;
  }
  if (d.v && d.v.startsWith("cond.l")) { const x = d.v === "cond.l2" ? "2" : "", c = b.cond, v = t.value, de = c["l" + x], eraD = de.k === "sen" && SEN_O[de.s].dig; if (v[0] === "s") { const q = COND_O(v.slice(2)); c["l" + x] = q.l; if (SEN_O[q.l.s].dig ? !eraD : eraD || !["num", "var"].includes(c["r" + x].k)) { c["op" + x] = q.op; c["r" + x] = q.r; } } else { c["l" + x] = { k: "var", name: v.slice(2) }; if (eraD) c["r" + x] = { k: "num", n: 0 }; } return true; }
  if (d.v && t.value[0] === "s") { pone(d.v, { k: "sen", s: t.value.slice(2) }); return true; } return false;
}
const senO = () => robO().sen.map((s) => ["s:" + s, SEN_O[s].n]);

/* ---------- En vivo ---------- */
function infoO(el) {
  const c = corredores[0], R = c.R; el.innerHTML = `<div class="ctl"><button class="ir ${corriendo ? "para" : ""}" id="bProbar">${corriendo ? "■ Detener" : "▶ Probar"}</button><button data-lento="1" class="${ed.lento ? "on" : ""}" aria-pressed="${ed.lento}">Lento</button><label class="sorteoP">Sorteo <input id="nCar" type="number" min="1" max="999" value="${cg.num}" ${corriendo ? "disabled" : ""}></label></div>
    ${c.fin && !corriendo ? `<p class="av ${c.fin === "llego" ? "bien" : ""}"><b>${c.puntos} puntos</b> en ${coma(c.t, 1)} s. ${esc(porqueC(c))}</p>${c.fin === "llego" ? '<button class="ir" data-ccompite="1">Ir a competir</button><p class="que">Prueba también con otro sorteo: ¿funciona siempre?</p>' + sigueC(mis.id) : ""}` : ""}
    <p class="viv"><span>Puntos</span><b data-cpts="0">${c.puntos}</b></p><p class="que" data-cnota="0"></p>${R.lcd ? '<pre class="lcdO" data-lcd="1" aria-label="Pantalla LCD"></pre>' : ""}<h3>Sensores en vivo</h3>${R.sen.map((s) => `<p class="viv"><span>${mayusO(SEN_O[s].n)}<small>${pinO(s)}</small></span><b data-viv="${s}">–</b></p>`).join("")}
    <h3>Ruedas</h3>${[["i", "Izquierda"], ["d", "Derecha"]].map(([l, t]) => `<p class="viv"><span>${t}</span><i class="med2"><i data-rue="${l}"></i></i><b data-rut="${l}">0</b></p>`).join("")}<h3>Actuadores</h3>${[...(R.serv || []).map((s) => ["a_" + s, "Servo " + SERV_O[s].n, "pin " + SERV_O[s].pin]), ...(R.pone || []).map((s) => ["a_" + s, mayusO(PONE_O[s].n), "pin " + PONE_O[s].pin]), ...(R.pasos ? [["a_prof", "Sonda enterrada", "pines 8, 9, 10 y 12"]] : []), ...(R.luz ? [["a_luz", "Luz", "pines 12, 13 y A1"]] : [])].map(([k, t, p]) => `<p class="viv"><span>${t}<small>${p}</small></span><b data-viv="${k}">–</b></p>`).join("")}<div id="vars"></div>`; vivoProgC(true);
}
function vivoO(c, pon) {
  for (const s of c.R.sen) { const v = c.sen(s); pon(s, SEN_O[s].dig ? (c.tiene.has("linea") ? (v ? "NEGRO · ALTA" : "blanco · BAJA") : "—") : s === "us" ? (v >= 200 ? "nada · 200" : v + " cm") : String(v)); const e = SEN_O[s].dig && document.querySelector(`[data-viv="${s}"]`); if (e) e.className = v ? "neg" : ""; }
  for (const s in c.ang) pon("a_" + s, Math.round(c.ang[s]) + "°"); for (const s of c.R.pone || []) pon("a_" + s, c.on[s] ? "ENCENDIDO" : "apagado"); if (c.R.pasos) pon("a_prof", coma(c.prof, 1) + " cm"); pon("a_luz", LUZ_O[c.luz][0]);
  for (const [l, u] of [["i", c.pi / 255], ["d", c.pd / 255]]) { const e = document.querySelector(`[data-rue="${l}"]`), t = document.querySelector(`[data-rut="${l}"]`); if (e) { e.style.width = Math.abs(u) * 50 + "%"; e.style.left = u < 0 ? 50 - Math.abs(u) * 50 + "%" : "50%"; t.textContent = Math.round(u * 255); } }
  const q = document.querySelector("[data-lcd]"); if (q) { const t = c.lcd.map((l) => (l ? `${l[0]} ${l[1]}` : "").slice(0, 16).padEnd(16)).join("\n"); if (q.textContent !== t) q.textContent = t; }
}
/* En Armar, la parte elegida se mueve sola */
function demoO(c, si, on, dt) { c.pi = c.pd = 0; for (const s in c.ang) c.ang[s] = si(SERV_O[s].parte) ? on * { bandeja: 75, giro: 180, hombro: 90, garra: 90 }[s] : SERV_O[s].ini; if (si("garra") || si("ojo")) c.ang.hombro = 55; c.on.timbre = si("timbre") && on > 0.5 ? 1 : 0; c.on.bomba = si("riego") && on > 0.4 ? 1 : 0; c.prof = si("sonda") ? on * 6 : 0; c.luz = si("ojo") ? ["rojo", "verde", "azul"][Math.floor(cg.tp / 0.8) % 3] : "apagada"; c.lcd = si("pantalla") ? [["Hola", 1], null] : [null, null]; c.t += dt; }
