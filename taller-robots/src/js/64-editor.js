"use strict";
/* Pantalla «Programar»: bloques a la izquierda y el robot probándose a la derecha, con los sensores en vivo. */
/* «si» que ya mira un sensor: s = de abajo, a = de arriba. Si se mueve a otro sensor, cambian también sus palabras */
const bloqueSi = (cual, r) => { const c = cableado(robotAct()), P = Object.keys(c.pinSensor), p = P.find((x) => c.pinSensor[x][0] === cual); return { type: "ifx", cond: { l: { k: "dig", pin: +p || (cual === "a" ? 14 : 2) }, op: "==", r: { k: r } }, then: [], other: [] }; };
const TIPOS = {
  mover: ["mover ruedas", "out", () => ({ type: "mover", i: { k: "num", n: 150 }, d: { k: "num", n: 150 } })],
  parar: ["detener ruedas", "out", () => ({ type: "mover", i: { k: "num", n: 0 }, d: { k: "num", n: 0 } })],
  wait: ["esperar", "ctrl", () => ({ type: "wait", s: 1 })],
  ifx: ["si… si no", "ctrl", () => { const p = Object.keys(cableado(robotAct()).pinSensor)[0]; return { type: "ifx", cond: { l: { k: "dig", pin: +p || 2 }, op: "==", r: { k: "alta" } }, then: [], other: [] }; }],
  ifn: ["si ve negro (abajo)", "ctrl", () => bloqueSi("s", "alta")],
  ifp: ["si hay pared (arriba)", "ctrl", () => bloqueSi("a", "baja")],
  ifd: ["si distancia <", "ctrl", () => ({ type: "ifx", cond: { l: { k: "us" }, op: "<", r: { k: "num", n: 30 } }, then: [], other: [] })],
  rep: ["repetir veces", "ctrl", () => ({ type: "rep", n: 3, body: [] })],
  set: ["poner variable", "var", () => ({ type: "set", name: variablesDe(progAct())[0] || "lado", v: { k: "num", n: 0 } })],
  add: ["sumar a variable", "var", () => ({ type: "add", name: variablesDe(progAct())[0] || "contador", n: 1 })],
  print: ["imprimir", "note", () => ({ type: "print", v: { k: "dig", pin: 2 } })],
};
const GRUPOS_T = [["Movimiento", ["mover", "parar"]], ["Sensores", ["ifn", "ifp", "ifd"]], ["Control", ["wait", "ifx", "rep"]], ["Variables", ["set", "add"]], ["Mostrar", ["print"]]];
const ed = { sel: null, pila: "loop", lento: false, arr: null, caso: 0, falta: null };
const fijoEd = () => !!(mis && mis.prog === "fijo");

/* ---------- Dibujo de los bloques ---------- */
const opc = (v, L) => L.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? " selected" : ""}>${esc(t)}</option>`).join("");
const etiquetaPin = (p, c, n) => { const s = c.pinSensor[p]; return s ? `pin ${nomPin(p)} · ${s[0] === "a" ? "arriba " + OJOS_R[+s[1]] : nombreSensor(s, n).replace(/^Sensor (del )?/, "") || "sensor"}` : "pin " + nomPin(p); };
function htmlBloques(p, r) {
  const c = cableado(r), V = variablesDe(p), dis = fijoEd() ? "disabled" : "", selPin = (v) => (r.ench ? PINES_S : PINES).filter((x) => !r.ench || c.pinSensor[x] || (v && v.pin === x)).map((x) => ["p:" + x, etiquetaPin(x, c, r.sensores)]), vars = (v) => [...new Set(v && v.k === "var" ? [...V, v.name] : V)].map((n) => ["v:" + n, n]);
  /* Un valor: número, o una variable si ya hay alguna. dig: 1 también lo que lee un pin y la distancia; 2 eso sin números; 3 solo la distancia */
  const val = (v, f, t, a, b, dig) => { const car = !!(mis && mis.carga), O = [...(car && dig ? sensaC().filter((s) => s[0] !== "u") : []), ...(dig && (!car || sensaC().some((s) => s[0] === "u")) ? [["u", "distancia en cm"]] : []), ...(dig && dig < 3 && !car ? selPin(v) : []), ...(dig === 2 ? [] : [["n", "número"]]), ...vars(v)], k = v.k === "num" ? "n" : v.k === "us" ? "u" : v.k === "col" ? "c" : v.k === "fue" ? "f" : v.k === "inc" ? "i" : v.k === "sen" ? "s:" + v.s : v.k === "dig" ? "p:" + v.pin : "v:" + v.name; return `${O.length > 1 ? `<select data-v="${f}" aria-label="${t}: tipo" ${dis} class="${v.k === "num" ? "mini" : ""}">${opc(k, O)}</select>` : O.length === 1 && v.k !== "num" ? `<span>${O[0][1]}</span>` : ""}${v.k === "num" ? `<input type="number" data-n="${f}" min="${a}" max="${b}" value="${v.n}" aria-label="${t}" ${dis}>` : ""}`; };
  const pila = (L, k) => `<div class="pila ${ed.pila === k && ed.sel == null ? "aqui" : ""}" data-p="${k}">${L.map(uno).join("") || '<span class="vacia">Pon bloques aquí</span>'}</div>`;
  const uno = (b) => {
    const cl = `data-b="${b.id}" class="bq ${b.type === "mover" ? "out" : TIPOS[b.type][1]} ${["ifx", "rep", "hasta"].includes(b.type) ? "c" : ""} ${ed.sel === b.id ? "sel" : ""}"`, n = (f, v, t, a, z, s = 1) => `<input type="number" data-n="${f}" min="${a}" max="${z}" step="${s}" value="${v}" aria-label="${t}" ${dis}>`;
    if (mis && mis.bajo) { const t = pintaO(b, { cl, dis, val, pila }); if (t) return t; }
    if (b.type === "mover") { const cero = b.i.k === "num" && b.d.k === "num" && !b.i.n && !b.d.n; return `<div ${cl}><span>${cero ? "detener ruedas:" : "mover ruedas:"}</span><span>izquierda</span>${val(b.i, "i", "Rueda izquierda", -255, 255)}<span>derecha</span>${val(b.d, "d", "Rueda derecha", -255, 255)}</div>`; }
    if (["linea", "recto", "gira", "pinza", "elev", "tolva", "mec"].includes(b.type)) return bloqueC(b, { cl, dis, val });
    if (b.type === "wait") return `<div ${cl}><span>esperar</span>${n("s", b.s, "Segundos", 0, 60, 0.1)}<span>segundos</span></div>`;
    if (b.type === "rep") return `<div ${cl}><div class="cab2"><span>repetir</span>${mis && mis.carga ? val(b.v || { k: "num", n: b.n }, "n", "Veces", 1, 1000) : n("n", b.n, "Veces", 1, 1000)}<span>veces</span></div>${pila(b.body, b.id + ":body")}<div class="pie"></div></div>`;
    if (b.type === "ifx") { const q = b.cond, dg = q.l.k === "dig"; return `<div ${cl}><div class="cab2"><span>si</span>${val(q.l, "cond.l", "Qué mira", 0, 0, 2)}${dg ? `<select data-co="1" aria-label="Color" ${dis}>${opc(q.r.k, (c.pinSensor[q.l.pin] || (q.l.pin > 13 ? "a" : "s"))[0] === "a" ? [["baja", "ve pared"], ["alta", "no ve nada"]] : [["alta", "ve negro"], ["baja", "ve blanco"]])}</select>` : q.l.k === "col" && q.r.k === "num" ? `<select data-cn="1" aria-label="Color" ${dis}>${opc(q.r.n, COLORES_OP)}</select>` : q.l.k === "fue" && q.r.k === "num" ? `<select data-cn="1" aria-label="Fuego" ${dis}>${opc(q.r.n, [["1", "sí"], ["0", "no"]])}</select>` : `<select data-op="x" data-cmp="1" aria-label="Comparación" ${dis}>${opc(q.op, [["==", "="], ["!=", "≠"], ["<", "<"], [">", ">"]])}</select>${val(q.r, "cond.r", "Con qué compara", -9999, 9999)}`}<span>entonces</span></div>${pila(b.then, b.id + ":then")}<div class="cab2 m"><span>si no</span></div>${pila(b.other, b.id + ":other")}<div class="pie"></div></div>`; }
    const nom = `<input type="text" data-t="name" maxlength="16" value="${esc(b.name || "")}" aria-label="Nombre de la variable" list="lvars" ${dis}>`;
    if (b.type === "set") return `<div ${cl}><span>poner</span>${nom}<span>en</span>${val(b.v, "v", "Valor", -9999, 9999, 3)}</div>`;
    if (b.type === "add") return `<div ${cl}><span>sumar a</span>${nom}${n("n", b.n, "Cantidad", -9999, 9999)}</div>`;
    return `<div ${cl}><span>imprimir</span>${val(b.v, "v", "Valor", -9999, 9999, 1)}</div>`;
  };
  const pm = (k, t) => `<select data-pm="${k}" aria-label="${t}" ${dis}>${opc(p.pm[k], PINES.map((x) => [x, x + (PINES_PWM.includes(x) ? "~" : "")]))}</select>`;
  const us = (k, t) => `<select data-us="${k}" aria-label="${t}" ${dis}>${opc(p.us[k], PINES.map((x) => [x, x]))}</select>`;
  return `<datalist id="lvars">${V.map((v) => `<option value="${esc(v)}">`).join("")}</datalist><p class="pm" ${r.ench ? "hidden" : ""}><b>Motores</b> izquierdo: pin ${pm(0, "Izquierdo adelante")} adelante, ${pm(1, "Izquierdo atrás")} atrás · derecho: pin ${pm(2, "Derecho adelante")} adelante, ${pm(3, "Derecho atrás")} atrás${r.dist || mideDistancia(p) ? ` · <b>Distancia</b> Trig: pin ${us(0, "Trig")}, Echo: pin ${us(1, "Echo")}` : ""}</p>
    <div class="bq c evt"><div class="cab2"><span>al empezar</span></div>${pila(p.setup, "setup")}<div class="pie"></div></div><div class="bq c evt"><div class="cab2"><span>por siempre</span></div>${pila(p.loop, "loop")}<div class="pie"></div></div>${mis && mis.bajo ? funsO(p, pila) : ""}`;
}
function pintaEditor() {
  const p = progAct(), r = robotAct(), h = $("#hoja"), y = h.querySelector("#bloques") ? h.querySelector("#bloques").scrollTop : 0, n = cuentaBloques(p), s = ed.sel != null;
  h.innerHTML = `<div class="barraC">${fijoEd() ? "<p>Este programa está bien: no se cambia. La falla está en las conexiones.</p>" : s ? `<p><button data-mb="sube">↑ Subir</button><button data-mb="baja">↓ Bajar</button><button data-mb="copia">Duplicar</button><button data-mb="quita">Quitar</button></p>` : `<p>${mis ? "" : `<span class="seg" role="group" aria-label="Programa">${[["prog", "Línea"], ["lab", "Laberinto"], ["sumo", "Sumo"]].map(([k, t]) => `<button data-slot="${k}" class="${slot === k ? "on" : ""}" aria-pressed="${slot === k}">${t}</button>`).join("")}</span> `}${mis && mis.tope ? `<b class="${n > mis.tope ? "malo" : ""}">${n} de ${mis.tope} bloques</b>` : n ? n + (n === 1 ? " bloque" : " bloques") : "Arrastra un bloque o tócalo para ponerlo."}</p>`}<span class="der">${fijoEd() ? "" : `<button data-deshacer="p" ${hist.p.length ? "" : "disabled"}>Deshacer</button>${mis && mis.prog === "aparte" ? "" : '<button data-ejemplos="1">Ejemplos</button>'}`}${mis && mis.carga && !mis.bajo ? "" : '<button data-ino="act">Ver código</button>'}</span></div><div id="bloques">${htmlBloques(p, r)}</div>`;
  h.querySelector("#bloques").scrollTop = y;
}
function ladoProgramar(el) {
  if (mis && mis.carga) return ladoProgC(el);
  const B = mis && mis.bloques; el.innerHTML = `${panelPasos("programar")}${fijoEd() ? `<h2>${esc(mis.nombre)}</h2><p class="que">${esc(mis.meta)}</p><button class="sec" ${mis.cabFijo ? "hidden" : ""} data-ir="conectar">Ver las conexiones</button>` : `<h2>Bloques</h2><div class="paleta">${GRUPOS_T.map(([t, L]) => { const q = L.filter((k) => !B || B.includes({ parar: "mover", ifn: "ifx", ifp: "ifx" }[k] || k)); return q.length ? `<h3><i style="background:${t === "Sensores" ? "#4cb5e6" : `var(--bq-${{ out: "mo", ctrl: "co", var: "va", note: "lo" }[TIPOS[q[0]][1]]})`}"></i>${t}</h3>${q.map((k) => `<button class="bq ${TIPOS[k][1]}" data-nuevo="${k}">${TIPOS[k][0]}</button>`).join("")}` : ""; }).join("")}</div>`}`;
}

/* ---------- Cambios al programa ---------- */
const enLista = (p, f) => { let R = null; const ir = (L, k) => L.forEach((b, i) => { if (R) return; if (f(b)) { R = { L, i, b, k }; return; } for (const c of ["then", "other", "body"]) if (b[c]) ir(b[c], b.id + ":" + c); }); ir(p.setup, "setup"); ir(p.loop, "loop"); (p.funs || []).forEach((f2, i) => ir(f2.body, "f" + i)); return R; };
const pilaDe = (p, k) => { if (k === "setup" || k === "loop") return p[k]; if (/^f\d$/.test(k)) { const f = (p.funs || [])[+k[1]]; return f && f.body; } const [id, c] = String(k).split(":"), q = enLista(p, (b) => b.id === +id); return q && q.b[c]; };
/* Guarda el programa cambiado; los bloques se vuelven a numerar y el elegido se conserva */
function pon(p, elegido) { let n = 0, s = null; recorreProg(p, (b) => { n++; if (b === elegido) s = n; }); ed.sel = s; if (s == null && !pilaDe(p, ed.pila)) ed.pila = "loop"; ponProg(p); }
const copiaProg = () => JSON.parse(JSON.stringify(progAct()));
function agrega(tipo, k, i) {
  const p = copiaProg(); const tope = p.rob === "libre" ? TOPE_BLOQUES_L : TOPE_BLOQUES; if (cuentaBloques(p) >= tope) return aviso(`Tu programa ya tiene ${tope} bloques`, "Quita algunos para seguir."); const b = TIPOS[tipo][2]();
  if (k == null) { const q = ed.sel != null && enLista(p, (x) => x.id === ed.sel); if (q) q.L.splice(q.i + 1, 0, b); else (pilaDe(p, ed.pila) || p.loop).push(b); } else pilaDe(p, k).splice(i, 0, b);
  pon(p, b);
}
function mueveBloque(id, k, i) { const p = copiaProg(), q = enLista(p, (b) => b.id === id), D = pilaDe(p, k); if (!q || !D) return; q.L.splice(q.i, 1); if (D === q.L && q.i < i) i--; D.splice(i, 0, q.b); pon(p, q.b); }
function botonBloque(que) {
  const p = copiaProg(), q = enLista(p, (b) => b.id === ed.sel); if (!q) return; const { L, i, b, k } = q;
  if (que === "quita") { L.splice(i, 1); ed.pila = k; return pon(p, L[i] || L[i - 1] || null); }
  if (que === "copia") { const c = JSON.parse(JSON.stringify(b)); L.splice(i + 1, 0, c); return pon(p, c); }
  const j = i + (que === "sube" ? -1 : 1);
  if (j >= 0 && j < L.length) { L.splice(i, 1); L.splice(j, 0, b); } else if (k.includes(":")) { const m = enLista(p, (x) => x.id === +k.split(":")[0]); L.splice(i, 1); m.L.splice(m.i + (que === "sube" ? 0 : 1), 0, b); } else if (k === "setup" && que === "baja") { L.splice(i, 1); p.loop.unshift(b); } else if (k === "loop" && que === "sube") { L.splice(i, 1); p.setup.push(b); } else return;
  pon(p, b);
}
/* Campos de un bloque */
function campoBloque(t) {
  const p = copiaProg(); if (t.dataset.pm) { const k = +t.dataset.pm, v = +t.value, j = p.pm.indexOf(v); if (j >= 0) p.pm[j] = p.pm[k]; p.pm[k] = v; return ponProg(p, false, true); }
  if (t.dataset.us) { const k = +t.dataset.us, v = +t.value; if (p.us[1 - k] === v) p.us[1 - k] = p.us[k]; p.us[k] = v; return ponProg(p, false, true); }
  const g = t.closest("[data-b]"), q = g && enLista(p, (b) => b.id === +g.dataset.b); if (t.dataset.ofn && campoO(t, p)) return ponProg(p, false, true); if (!q) return; const b = q.b, d = t.dataset, pone = (f, v) => { if (f.startsWith("cond.")) b.cond[f.slice(5)] = v; else b[f] = v; }; if (mis && mis.bajo && campoO(t, p, b, pone)) return ponProg(p, false, true);
  if (d.v) { const v = t.value; pone(d.v, v === "n" ? { k: "num", n: 0 } : v === "u" ? { k: "us" } : v === "c" ? { k: "col" } : v === "f" ? { k: "fue" } : v === "i" ? { k: "inc" } : v[0] === "p" ? { k: "dig", pin: +v.slice(2) } : { k: "var", name: v.slice(2) }); if (b.type === "rep") { if (b.n && b.n.k === "var") { b.v = b.n; b.n = 1; } else { delete b.v; b.n = 1; } } else if (d.v === "cond.l" && "cfi".includes(v)) { b.cond.op = "=="; b.cond.r = { k: "num", n: 1 }; } else if (d.v === "cond.l" && v === "u") { if (!["num", "var"].includes(b.cond.r.k)) { b.cond.r = { k: "num", n: 30 }; b.cond.op = "<"; } } else if (d.v === "cond.l") b.cond.r = v[0] === "p" ? { k: (cableado(robotAct()).pinSensor[+v.slice(2)] || "s")[0] === "a" ? "baja" : "alta" } : b.cond.r.k === "num" || b.cond.r.k === "var" ? b.cond.r : { k: "num", n: 0 }; }
  else if (d.h) b[b.type === "elev" ? "n" : "h"] = b.type === "elev" ? +t.value : t.value; else if (d.cn) { b.cond.op = "=="; b.cond.r = { k: "num", n: +t.value }; } else if (d.co) b.cond.r = { k: t.value }; else if (d.cmp) b.cond.op = t.value; else if (d.t) b[d.t] = t.value;
  else if (d.n) { const v = t.value === "" ? 0 : Number(t.value); if (d.n === "s" || (d.n === "n" && ["rep", "add"].includes(b.type))) b[d.n] = v; else pone(d.n, { k: "num", n: v }); }
  ponProg(p, false, true);
}
/* Un campo cambia justo cuando se toca otra cosa (por ejemplo «Probar»). Si se redibuja a mitad del clic, el clic se pierde: por eso se guarda ya y se dibuja apenas llega el clic. */
let tocando = false, finToque = 0;
function pintaLuego() { ed.luego = 1; if (!tocando) setTimeout(yaPinta, 0); }
function yaPinta() { if (!ed.luego) return; const C = () => [...document.querySelectorAll("#bloques input, #bloques select")], i = C().indexOf(document.activeElement); pintaProg(); const q = i >= 0 && C()[i]; if (q) q.focus(); }
document.addEventListener("pointerdown", () => { clearTimeout(finToque); tocando = true; }, true);
for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, () => { clearTimeout(finToque); finToque = setTimeout(() => { tocando = false; yaPinta(); }, 400); }, true);
document.addEventListener("click", () => { clearTimeout(finToque); tocando = false; yaPinta(); }, true);
/* ---------- Arrastrar (con mouse o lápiz; con el dedo se toca) ---------- */
document.addEventListener("pointerdown", (e) => {
  if (pantalla !== "programar" || e.button || fijoEd()) return; const t = e.target; if (t.closest("input,select,option")) return;
  const n = t.closest("[data-nuevo]"), b = t.closest("#bloques [data-b]"); if (!n && !b) return;
  if (e.pointerType !== "touch") { ed.arr = { x: e.clientX, y: e.clientY, tipo: n ? n.dataset.nuevo : null, id: b && !n ? +b.dataset.b : null, el: n || b, on: false }; if (b) e.preventDefault(); }
});
document.addEventListener("pointermove", (e) => {
  const a = ed.arr; if (!a) return; if (!a.on) { if (Math.hypot(e.clientX - a.x, e.clientY - a.y) < 6) return; a.on = true; a.f = a.el.cloneNode(true); a.f.className += " fantasma"; a.f.style.width = Math.min(420, a.el.offsetWidth) + "px"; document.body.append(a.f); if (a.id) a.el.classList.add("saca"); document.body.classList.add("arrastra"); document.body.classList.toggle("borra", !!a.id); }
  a.f.style.transform = `translate(${e.clientX - 18}px,${e.clientY - 14}px)`; const q = document.elementFromPoint(e.clientX, e.clientY), P = q && q.closest("#bloques .pila"); let h = document.querySelector(".hueco"); a.k = null;
  if (P && !(a.id && a.el.contains(P))) { const H = [...P.children].filter((x) => x.dataset.b && x !== a.el), s = H.find((x) => { const c = x.getBoundingClientRect(); return e.clientY < c.top + c.height / 2; }); if (!h) { h = document.createElement("div"); h.className = "hueco"; } P.insertBefore(h, s || null); a.k = P.dataset.p; const T = [...P.children].filter((x) => x.dataset.b); a.i = s ? T.indexOf(s) : T.length; } else if (h) h.remove();
  a.fuera = !q || !q.closest("#hoja"); /* soltar un bloque fuera de la hoja lo borra, como en Code Island */
});
const sueltaArr = (e) => {
  const a = ed.arr; ed.arr = null; if (!a || !a.on) return; a.f.remove(); document.body.classList.remove("arrastra", "borra"); const h = document.querySelector(".hueco"); if (h) h.remove(); a.el.classList.remove("saca"); ed.noClic = performance.now();
  if (e.type === "pointercancel") return; if (a.k != null) { if (a.tipo) agrega(a.tipo, a.k, a.i); else mueveBloque(a.id, a.k, a.i); } else if (a.id && a.fuera) { ed.sel = a.id; botonBloque("quita"); }
};
document.addEventListener("pointerup", sueltaArr); document.addEventListener("pointercancel", sueltaArr);
$("#hoja").addEventListener("click", (e) => {
  if (pantalla !== "programar" || fijoEd() || performance.now() - (ed.noClic || 0) < 80 || e.target.closest("input,select,button")) return; const b = e.target.closest("[data-b]"), P = e.target.closest(".pila");
  if (P && (!b || b.contains(P))) { ed.sel = null; ed.pila = P.dataset.p; } else if (b) { ed.sel = +b.dataset.b === ed.sel ? null : +b.dataset.b; } else { ed.sel = null; } pintaEditor();
});
/* Ctrl+Z deshace, como en Code Island */
document.addEventListener("keydown", (e) => { if (pantalla === "programar" && !fijoEd() && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !e.target.closest("input,select,dialog")) { e.preventDefault(); deshacer("p"); } });
document.addEventListener("keydown", (e) => { if (pantalla !== "programar" || fijoEd() || ed.sel == null || e.target.closest("input,select,dialog")) return; if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); botonBloque("quita"); } });

/* ---------- Prueba en vivo ---------- */
function infoProgramar(el) {
  if (mis && mis.carga) return infoProgC(el);
  const c = corredores[0], r = c.r, k = cableado(r), S = sensoresDe(r), O = ojosDe(r), id = campoAct();
  el.innerHTML = `<div class="ctl"><button class="ir ${corriendo ? "para" : ""}" id="bProbar">${corriendo ? "■ Detener" : "▶ Probar"}</button><button data-lento="1" class="${ed.lento ? "on" : ""}" aria-pressed="${ed.lento}">Lento</button>${mis && mis.lec ? casosEjercicio() : mis && mis.campo ? "" : `<select id="sPista" aria-label="Pista de prueba">${cual() === "lab" ? opc(id, [["lab1", "Corto"], ["lab2", "Largo"], ["lab3", "Con línea"], ["m_pasillo", "Pasillo"], ["m_pared", "Una pared"], ...(numLab(id) ? [[id, ARENAS[id].nombre]] : [])]) : opc(id, Object.entries(cual() === "sumo" ? ARENAS : PISTAS).filter(([, p]) => cual() !== "sumo" || (p.sumo && p.sumo !== "combate")).map(([a, p]) => [a, p.nombre]))}</select>`}</div>
    ${c.fin && !corriendo ? `<p class="av ${c.fin === "llego" && !ed.falta ? "bien" : ""}">${c.fin === "llego" ? (ed.falta && ed.falta.t) || (mis && !mis.lec && mis.campo && faltaEnMision(mis, r.prog, r)) || (com ? `¡Lo logró en ${coma(c.t, 1)} s!` : `¡Llegó en ${coma(c.t, 2)} s!`) : porque(c)}${c.fin === "llego" && ed.falta && ed.falta.k != null && ed.falta.k !== ed.caso ? ` <button class="sec corto" data-caso="${ed.falta.k}">Ver el caso ${ed.falta.k + 1}</button>` : ""}</p>` : ""}
    <h3>Sensores en vivo</h3>${r.ench || r.ojos ? `<div id="radar">${planoSvg(r)}</div>` : ""}${S.map((s) => { const n = "s" + s.pin, p = k.pinDe(n); return `<p class="viv"><span>${esc(r.ench ? mayus(nomSensor(n, r)) : nombreSensor(n, r.sensores))}<small>${p ? "pin " + nomPin(p) : "sin pin"}${k.sen[n] ? "" : " · apagado"}</small></span><b data-viv="${n}">–</b></p>`; }).join("")}${O.map((o) => { const p = k.pinDe(o.id); return `<p class="viv"><span>${mayus(nomSensor(o.id, r))}<small>${p ? "pin " + nomPin(p) : "sin enchufar"}</small></span><b data-viv="${o.id}">–</b></p>`; }).join("")}${r.dist ? `<p class="viv"><span>Distancia<small>${k.us && k.trig && k.echo ? `Trig ${nomPin(k.trig)}, Echo ${nomPin(k.echo)}` : "sin conectar"}</small></span><b data-viv="us">–</b></p>` : ""}
    <h3>Ruedas</h3>${[["i", "Izquierda"], ["d", "Derecha"]].map(([l, t]) => `<p class="viv"><span>${t}</span><i class="med2"><i data-rue="${l}"></i></i><b data-rut="${l}">0</b></p>`).join("")}<div id="vars"></div>`;
  vivo(true);
}
/* Se llama en cada cuadro: cambia textos y prende los bloques que se acaban de usar, sin volver a dibujar el panel */
function vivo(ya) {
  if (mis && mis.carga) return vivoProgC(ya);
  const c = corredores[0]; if (!c || pantalla !== "programar") return; const A = c.ard, on = corriendo;
  for (const q of c.sen) { const e = document.querySelector(`[data-viv="s${q.pin}"]`); if (e) { const t = !c.cto.sen["s" + q.pin] ? "—" : q.ve ? "NEGRO · ALTA" : "blanco · BAJA"; if (e.textContent !== t) { e.textContent = t; e.className = q.ve && c.cto.sen["s" + q.pin] ? "neg" : ""; } } }
  for (const o of c.ojos || []) { const e = document.querySelector(`[data-viv="${o.id}"]`), si = c.cto.sen[o.id], t = !si ? "—" : o.ve ? "PARED · BAJA" : "nada · ALTA"; if (e && e.textContent !== t) { e.textContent = t; e.className = o.ve && si ? "par" : ""; } }
  { const q = $("#radar"), f = [...c.sen.map((s) => (s.ve && c.cto.sen["s" + s.pin] ? "s" + s.pin : "")), ...(c.ojos || []).map((o) => (o.ve && c.cto.sen[o.id] ? o.id : ""))], j = f.join(); if (q && q._j !== j) { q._j = j; q.innerHTML = planoSvg(c.r, (id) => f.includes(id)); } }
  { const e = document.querySelector('[data-viv="us"]'), t = !c.cto.us || !c.cto.trig || !c.cto.echo ? "—" : c.dist == null || c.dist >= 200 ? "nada" : c.dist + " cm"; if (e && e.textContent !== t) e.textContent = t; }
  for (const [l, u] of [["i", c.ui || 0], ["d", c.ud || 0]]) { const e = document.querySelector(`[data-rue="${l}"]`), t = document.querySelector(`[data-rut="${l}"]`); if (e) { e.style.width = Math.abs(u) * 50 + "%"; e.style.left = u < 0 ? 50 - Math.abs(u) * 50 + "%" : "50%"; t.textContent = Math.round(u * 255); } }
  if (ya || (vivo.n = (vivo.n || 0) + 1) % 6 === 0) { const V = Object.entries(A.vars), h = (V.length ? "<h3>Variables</h3>" + V.map(([n, v]) => `<p class="viv"><span>${esc(n)}</span><b>${v}</b></p>`).join("") : "") + (A.monitor.length ? `<h3>Monitor serie</h3><pre class="mon">${esc(A.monitor.slice(-5).join("\n"))}</pre>` : ""), v = $("#vars"); if (v && v._h !== h) { v.innerHTML = h; v._h = h; } }
  document.querySelectorAll("#bloques [data-b]").forEach((e) => { const t = A.vistos.get(+e.dataset.b), q = on && t != null && A.reloj - t < 6e4; if (e._q !== q) { e._q = q; e.classList.toggle("usa", q); } });
}
function entraProgramar() { ladoProgramar($("#lado")); pintaEditor(); }
