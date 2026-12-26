/* La pantalla: une la simulación, el mundo 3D, el editor, la tienda y las lecciones. */
import { Sim, DT, DIR, informe, es, contar } from "./sim.js";
import { MODULOS, PRONTO, TURNO, INICIO, NIVELES, PRECIO_NIVEL, GALPON, COLORES, ETAPAS, programables } from "./datos.js";
import { ZONAS, PASOS, PAGA, DIF, OPCIONAL, zonaPasada } from "./lecciones.js";
import { evaluar } from "./evaluar.js"; import { crearMundo } from "./mundo.js"; import { crearEditor } from "./editor.js";
/* global SOLUCIONES */
const PROFE = SOLUCIONES, $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const copia = (x) => JSON.parse(JSON.stringify(x)), pesos = (n) => (n < 0 ? "−$" : "$") + es(Math.abs(n), Number.isInteger(n) ? 0 : 1), CLAVE = PROFE ? "fabricaChocolate.profe" : "fabricaChocolate.v1";

/* ---------- Avance guardado ---------- */
const A = (a) => ({ a }), nuevoAvance = () => ({ v: 1, dinero: PROFE ? 99999 : INICIO, hechos: {}, progs: { tolva: [A("soltar"), { a: "esperar", s: 2 }] }, lec: {}, niveles: {}, galpon: 0, color: "menta", colores: ["menta"], nombre: "Mi fábrica", record: 0, total: 0, turnos: 0, sig: 6, mapa: [["tolva", 2, 3], ["cinta", 3, 3], ["cinta", 4, 3], ["cinta", 5, 3], ["camion", 6, 3]].map(([t, x, y], i) => ({ id: i + 1, t, x, y, d: 0 })) });
const limpio = (l, t, h = 0) => (Array.isArray(l) && h < 6 ? l.filter((b) => b && (b.a === "esperar" || b.a === "repetir" || MODULOS[t].acciones.some((q) => q[0] === b.a))).slice(0, 80).map((b) => (b.a === "esperar" ? { a: b.a, s: +b.s || 0 } : b.a === "repetir" ? { a: b.a, n: +b.n || 0, c: limpio(b.c, t, h + 1) } : { a: b.a })) : []);
function leer() {
  const n = nuevoAvance(); try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (!g || g.v !== 1) return n; const r = { ...n, ...g }; for (const k of Object.keys(r.progs)) { if (!programables.includes(k)) delete r.progs[k]; else r.progs[k] = limpio(r.progs[k], k); } r.mapa = r.mapa.filter((m) => MODULOS[m.t]); if (!GALPON[r.galpon]) r.galpon = 0; if (!COLORES[r.color]) r.color = "menta"; return r; } catch { return n; }
}
const av = leer(); let espera = 0; const guardar = () => { clearTimeout(espera); espera = setTimeout(guardarYa, 250); }, guardarYa = () => { try { localStorage.setItem(CLAVE, JSON.stringify(av)); } catch { /* sin espacio o bloqueado: se sigue jugando */ } }; addEventListener("pagehide", guardarYa);
const abierto = (zona) => !!PROFE || zonaPasada(zona, av.hechos);

/* ---------- Mundo ---------- */
let W; try { W = crearMundo($("#lienzo")); } catch (e) { console.error(e); $("#escena").innerHTML = '<p style="padding:40px;font-size:20px">Esta computadora no puede mostrar gráficos 3D (WebGL 2). Prueba con Chrome o Edge actualizado, o activa la aceleración por hardware en su configuración.</p>'; throw e; }
let paso = null, sim, progs, corre = false, vel = 1, elegida = null, obra = null, vistos = 0, ultimaAlarma = 0; // paso = lección actual, o null en Mi fábrica
const editor = crearEditor({ alCambiar(t) { if (paso) { if (corre) detener(); av.lec[paso.id] = copia(Object.fromEntries(paso.edita.map((k) => [k, progs[k] || []]))); } sim.reprogramar(t); guardar(); ficha(); W.despertar(); } });
function reiniciar() { sim = new Sim({ mapa: paso ? paso.mapa || [] : av.mapa, progs, niveles: paso ? {} : av.niveles }); vistos = 0; ultimaAlarma = 0; W.usar(sim); if (elegida) elegida = sim.m.find((m) => m.id === elegida.id) || null; W.marcar(elegida); $("#globos").replaceChildren(); carteles.clear(); }

/* ---------- Avisos ---------- */
let tAviso = 0; function aviso(t, mal) { const a = $("#aviso"); a.hidden = !t; a.textContent = t || ""; a.classList.toggle("mal", !!mal); clearTimeout(tAviso); if (t) tAviso = setTimeout(() => { a.hidden = true; }, 5200); }
const dinero = () => { $("#dinero").textContent = pesos(Math.floor(av.dinero)); };
function pagar(n) { if (av.dinero < n) { aviso(`Te faltan ${pesos(Math.ceil(n - av.dinero))}. Trabaja un turno o pasa una lección.`, true); return false; } av.dinero -= n; dinero(); guardar(); return true; }

/* ---------- Cambiar de lugar ---------- */
function abrirFabrica() { if (corre) detener(); paso = null; progs = av.progs; elegida = null; obra = null; document.body.className = "libre"; W.pintar(COLORES[av.color].c); W.construir(GALPON[av.galpon], av.nombre); reiniciar(); editor.cerrar(); const m = sim.m.find((q) => q.gen); if (m) elegir(m); pantalla(); }
function abrirPaso(id) {
  if (corre) detener(); paso = PASOS.find((p) => p.id === id); av.ult = id; guardar(); obra = null; elegida = null; document.body.className = "leccion"; progs = copia(paso.progs || {});
  const g = av.lec[id]; if (g && paso.edita) for (const t of paso.edita) if (g[t]) progs[t] = limpio(g[t], t);
  W.pintar(COLORES.menta.c); W.construir({ w: 10, h: 7 }, `Zona ${paso.zona}`); reiniciar(); editor.cerrar(); if (paso.edita) elegir(sim.m.find((m) => m.t === paso.edita[0])); pantalla();
}
function pantalla() {
  $("#bFabrica").toggleAttribute("aria-current", !paso); $("#bLecciones").toggleAttribute("aria-current", !!paso); $("#tienda").hidden = !!paso; $("#iniciar").hidden = !!paso && !paso.meta; W.fantasma(null); $("#obra").hidden = true; aviso(""); boton(); tarjeta(); tienda(); ficha(); marcador(); dinero(); encuadrar();
}
const encuadrar = () => { const v = $("#vista").clientWidth, T = $("#tarjeta"), chico = v < 620; W.encuadrar(T.hidden || chico ? 0 : T.offsetWidth + 14, 0, !!paso); };
const boton = () => { const b = $("#iniciar"); b.textContent = corre ? "■ Detener" : paso ? "▶ Iniciar" : "▶ Iniciar turno"; b.classList.toggle("alto", corre); };

/* ---------- Correr ---------- */
function iniciar() { if (corre) return detener(); obraFuera(); reiniciar(); corre = true; aviso(""); boton(); ficha(); marcador(); }
function detener() { corre = false; boton(); editor.iluminar(null); W.despertar(); ficha(); }
let acum = 0, tAnt = 0;
function bucle(t) {
  requestAnimationFrame(bucle); const dt = Math.min(0.25, (t - tAnt) / 1000 || 0); tAnt = t;
  if (corre) {
    acum += dt * vel; let n = 0; while (acum >= DT && corre && n++ < 60) { acum -= DT; sim.paso(); if (paso) { const r = evaluar(paso, sim); if (r.gano !== null) finLeccion(r); } else if (sim.t >= TURNO) finTurno(); }
    if (acum > 1) acum = 0; if (corre) { novedades(); marcador(); if (elegida) editor.iluminar(elegida.bloque); }
  }
  W.cuadro(t, corre ? vel : 0); seguir(); if (prueba) medirPrueba(t);
}
const globos = [], carteles = new Map();
function novedades() {
  for (; vistos < sim.ventas.length; vistos++) { const v = sim.ventas[vistos], m = sim.m.find((q) => q.id === v.id); if (!m || globos.length > 14) continue; const n = document.createElement("span"); n.className = "venta"; n.textContent = v.v ? "+" + pesos(v.v) : "$0"; if (!v.v) n.style.color = "#8E2B17"; const p = W.enPantalla(m, 2.2); if (!p) continue; n.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`; $("#globos").append(n); globos.push(n); setTimeout(() => { n.remove(); globos.splice(globos.indexOf(n), 1); }, 1100); }
  if (sim.avisos.length > ultimaAlarma) { const a = sim.avisos[sim.avisos.length - 1]; ultimaAlarma = sim.avisos.length; aviso(a.txt, true); if (elegida && elegida.falla) ficha(); }
}
/* Carteles sobre las máquinas averiadas o sin programa */
function seguir() {
  for (const m of sim.m) { const tx = m.falla ? "Averiada" : m.gen && !(progs[m.t] || []).length ? "Sin programa" : ""; let c = carteles.get(m.id); if (!tx) { if (c) { c.remove(); carteles.delete(m.id); } continue; } if (!c) { c = document.createElement("span"); $("#globos").append(c); carteles.set(m.id, c); } if (c.textContent !== tx) { c.textContent = tx; c.className = "cartelito" + (m.falla ? "" : " sin"); } const p = W.enPantalla(m, 3); c.hidden = !p; if (p) c.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`; }
  for (const [id, c] of carteles) if (!sim.m.some((m) => m.id === id)) { c.remove(); carteles.delete(id); }
}
let marcU = ""; function marcador() {
  let d; if (paso) { if (!paso.meta) d = []; else { const r = evaluar(paso, sim); d = [["Tiempo", Math.max(0, Math.ceil(paso.meta.s - sim.t)) + " s"], [ETAPAS[paso.meta.e].nombre.replace(/ de chocolates?| crudo| tostado/, "").replace("cacao", "sacos").replace("caja", "cajas").replace("barra", "barras"), `${r.n} de ${paso.meta.n}`, 1]]; if (sim.derrames) d.push(["Derrames", sim.derrames]); } }
  else { d = corre || sim.t ? [["Tiempo", Math.max(0, Math.ceil(TURNO - sim.t)) + " s"], ["Ganancia", pesos(Math.round(sim.ganancia)), 1]] : [["Mejor turno", pesos(Math.round(av.record)), 1]]; if (sim.derrames) d.push(["Derrames", sim.derrames]); }
  const h = d.map(([a, b, c]) => `<div${c ? ' class="oro"' : ""}><dt>${a}</dt><dd>${b}</dd></div>`).join(""); if (h !== marcU) $("#marcador").innerHTML = marcU = h;
}

/* ---------- Finales ---------- */
function finTurno() {
  detener(); const g = Math.round(sim.ganancia), nuevo = g > av.record, i = informe(sim); av.dinero = Math.max(0, av.dinero + g); av.turnos++; if (g > 0) av.total += g; if (nuevo) av.record = g; guardar(); dinero(); marcador();
  const cu = {}; sim.ventas.forEach((v) => { const q = (cu[v.e] ||= { n: 0, v: 0, q: 0 }); q.n++; q.v += v.v; q.q += v.q; }); const col = { trabaja: "#4E9A57", espera: "#8DB8DD", atasco: "#F2B632", averia: "#B23A22" };
  $("#fTit").textContent = nuevo && av.turnos > 1 ? "¡Nuevo récord de tu fábrica!" : "Fin del turno";
  $("#fCuerpo").innerHTML = `<p class="gran">${pesos(g)}</p><p>Vendiste ${pesos(Math.round(sim.ingresos))} y gastaste ${pesos(sim.gastos)} en cacao. Tu mejor turno: <b>${pesos(Math.round(av.record))}</b>.</p><p class="cons">${esc(i.consejo)}</p>${Object.keys(cu).length ? `<table><tr><th>Vendido</th><th>Cantidad</th><th>Calidad</th><th>Dinero</th></tr>${Object.entries(cu).map(([k, q]) => `<tr><td>${ETAPAS[k].nombre}</td><td>${q.n}</td><td>${Math.round((q.q / q.n) * 100)} %</td><td>${pesos(Math.round(q.v))}</td></tr>`).join("")}</table>` : ""}${Object.keys(i.tipos).length ? `<table><tr><th>Máquina</th><th>En qué pasó el tiempo</th></tr>${Object.entries(i.tipos).map(([t, q]) => `<tr><td>${MODULOS[t].nombre}${q.n > 1 ? " × " + q.n : ""}</td><td><span class="barrita">${Object.entries(col).map(([k, c]) => `<i style="width:${q[k]}%;background:${c}"></i>`).join("")}</span></td></tr>`).join("")}</table><p class="ley"><span><i style="background:${col.trabaja}"></i>trabaja</span><span><i style="background:${col.espera}"></i>espera</span><span><i style="background:${col.atasco}"></i>atascada</span><span><i style="background:${col.averia}"></i>averiada</span></p>` : ""}`;
  botones([["Seguir construyendo", "si", () => { reiniciar(); marcador(); ficha(); }]]); $("#fin").showModal();
}
function finLeccion(r) {
  detener(); marcador(); if (!r.gano) { aviso(r.porque, true); ficha(); return; }
  const antes = zonaPasada(paso.zona, av.hechos), primera = !av.hechos[paso.id], n = PASOS.indexOf(PASOS.find((p) => p.id === paso.id)), sig = PASOS[n + 1]; premiar();
  const z = ZONAS.find((q) => q.n === paso.zona), abre = !antes && zonaPasada(paso.zona, av.hechos); $("#fTit").textContent = abre ? `¡Pasaste la zona ${paso.zona}!` : "¡Lo lograste!";
  $("#fCuerpo").innerHTML = `<p class="gran">${primera ? "+" + pesos(PAGA[paso.tipo]) : ""}</p><p>${primera ? "El dinero ya está en tu fábrica." : "Ya habías cobrado este ejercicio."}</p>${abre ? `<p class="cons">Ahora puedes comprar: <b>${z.abre.map((t) => MODULOS[t].nombre).join(", ")}</b>. Tus programas de esta zona ya están en tu fábrica.</p>` : ""}`;
  botones([...(sig && (sig.zona === paso.zona || zonaPasada(paso.zona, av.hechos)) ? [["Siguiente", "si", () => abrirPaso(sig.id)]] : []), ["Ir a mi fábrica", sig ? "no" : "si", abrirFabrica]]); $("#fin").showModal();
}
/* Paga una sola vez y lleva los programas ganados a la fábrica si ahí todavía no hay uno */
function premiar() { if (!av.hechos[paso.id]) { av.hechos[paso.id] = 1; av.dinero += PAGA[paso.tipo]; dinero(); } if (paso.progs && paso.tipo !== "aprende") for (const [t, p] of Object.entries(progs)) if (t !== "tolva" && !(av.progs[t] || []).length && p.length) av.progs[t] = copia(p); guardar(); }
function botones(l) { $("#fBot").replaceChildren(...l.map(([t, c, f]) => { const b = document.createElement("button"); b.className = c; b.textContent = t; b.onclick = () => { $("#fin").close(); f(); }; return b; })); }
$("#fin").addEventListener("cancel", (e) => { e.preventDefault(); $("#fBot").firstElementChild.click(); });

/* ---------- Tarjeta ---------- */
function tarjeta() {
  const T = $("#tarjeta"); T.hidden = false;
  if (paso) {
    const i = PASOS.findIndex((p) => p.id === paso.id), sig = PASOS[i + 1];
    T.innerHTML = `<p class="z">Zona ${paso.zona} · ${DIF[paso.tipo]}</p><h2>${esc(paso.tit)}</h2><p>${paso.texto}</p>${paso.hacer ? `<p class="hacer"><b>${paso.hacer}</b></p>` : ""}${paso.pista ? `<details><summary>Pista</summary><p>${esc(paso.pista)}</p></details>` : ""}${paso.ops ? `<div class="ops">${paso.ops.map((o, k) => `<button data-o="${k}">${esc(o)}</button>`).join("")}</div><p id="porque" hidden></p><button class="sig" hidden>Siguiente</button>` : ""}`;
    T.querySelectorAll("[data-o]").forEach((b) => { b.onclick = () => { const bien = +b.dataset.o === paso.ok; b.classList.add(bien ? "bien" : "mal"); const p = $("#porque"); p.hidden = false; p.textContent = bien ? paso.porque : "Piénsalo otra vez y prueba otra respuesta."; if (bien) { T.querySelectorAll("[data-o]").forEach((q) => { q.disabled = q !== b; }); premiar(); T.querySelector(".sig").hidden = false; } }; });
    const s = T.querySelector(".sig"); if (s) s.onclick = () => abrirPaso(sig.id); return;
  }
  const falta = ZONAS.find((z) => !zonaPasada(z.n, av.hechos)); if (av.turnos > 2 && !falta) { T.hidden = true; return; }
  T.innerHTML = av.turnos === 0 ? `<h2>Tu fábrica está lista</h2><p>La tolva suelta cacao, las cintas lo llevan y el camión lo vende.</p><p class="hacer"><b>Toca «Iniciar turno» y mira cuánto ganas en dos minutos.</b></p><p>Después toca la tolva y cambia su programa para ganar más.</p>` : falta ? `<h2>El cacao crudo vale poco</h2><p>${falta.n === 1 ? "Aprende a usar el <b>horno</b>: tostado vale tres veces más." : "Aprende a usar el <b>molino</b>, la <b>moldeadora</b> y el <b>brazo empacador</b> para vender cajas de chocolates."}</p><button class="sig">Ir a la zona ${falta.n}</button>` : `<h2>Tú decides qué construir</h2><p>Mira el informe de cada turno: dice qué máquina atrasa a las demás.</p>`;
  const b = T.querySelector(".sig"); if (b) b.onclick = () => abrirPaso(falta.pasos.find((p) => !av.hechos[p.id]).id);
}

/* ---------- Ficha de la máquina elegida ---------- */
const puedeEditar = (t) => !paso || !paso.edita || paso.edita.includes(t);
function elegir(m) {
  elegida = m || null; W.marcar(elegida); if (m && m.gen) { if (editor.tipo !== m.t) { progs[m.t] ||= []; editor.abrir(m.t, progs[m.t], { fijo: !puedeEditar(m.t), repetir: !!PROFE || !paso ? abierto(1) : paso.zona > 1, todos: () => Object.fromEntries(programables.filter((t) => sim.m.some((q) => q.t === t)).map((t) => [t, progs[t] || []])) }); } } else editor.cerrar(); editor.iluminar(null); ficha();
}
function ficha() {
  const F = $("#ficha"), m = elegida, tipos = programables.filter((t) => sim.m.some((q) => q.t === t)), pest = tipos.length > 1 || !m ? `<div class="pest" role="group" aria-label="Máquinas">${tipos.map((t) => `<button data-t="${t}" aria-pressed="${!!m && m.t === t}">${MODULOS[t].nombre}</button>`).join("")}</div>` : "";
  $("#cuerpo").hidden = !m || !m.gen; $("#solucion").hidden = !(PROFE && paso && paso.edita);
  if (!m) F.innerHTML = `${pest}<h2>${paso && !paso.meta ? "Responde la pregunta" : "Elige una máquina"}</h2><p>${paso && !paso.meta ? "Está en la tarjeta de la izquierda." : "Toca una máquina de la fábrica para ver su programa."}</p>`;
  else {
    const M = MODULOS[m.t], cuantos = sim.m.filter((q) => q.t === m.t).length;
    F.innerHTML = `${pest}<h2>${M.nombre}</h2>${m.falla ? `<p class="falla">${esc(m.falla)}</p>` : `<p>${M.que}</p>`}${m.gen && !puedeEditar(m.t) ? "<p><b>Aquí solo se mira:</b> esta máquina ya está programada.</p>" : ""}${m.gen && cuantos > 1 ? `<p>Las ${cuantos} usan este mismo programa.</p>` : ""}${paso ? (paso.meta && paso.meta.bloques && puedeEditar(m.t) ? `<p>Bloques: <b>${contar(progs[m.t] || [])}</b> de ${paso.meta.bloques}</p>` : "") : `<div class="linea"><button id="fGirar">Girar</button><button id="fMover">Mover</button><button id="fVender">Vender por ${pesos(venta(m.t))}</button></div>`}`;
    if (!paso) { $("#fGirar").onclick = () => { const q = av.mapa.find((k) => k.id === m.id); q.d = (q.d + 1) % 4; cambioMapa(); }; $("#fVender").onclick = () => vender(m); $("#fMover").onclick = () => { empezarObra(m.t, m); }; }
  }
  F.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => elegir(sim.m.find((q) => q.t === b.dataset.t)); });
}
$("#solucion").onclick = () => { const s = PROFE[paso.id] || {}; for (const [t, p] of Object.entries(s)) { progs[t] = copia(p); sim.reprogramar(t); } const m = elegida; editor.cerrar(); elegir(m); aviso("Solución cargada en todas las máquinas de este ejercicio."); };

/* ---------- Tienda y construcción ---------- */
const venta = (t) => Math.floor(MODULOS[t].precio * 0.8);
function tienda() {
  if (paso) return; const T = $("#tienda"), pos = T.scrollLeft;
  T.innerHTML = Object.entries(MODULOS).map(([t, M]) => { const ab = abierto(M.zona); return `<button data-t="${t}" class="${ab ? (av.dinero < M.precio ? "caro" : "") : "cerrado"}" aria-pressed="${!!obra && obra.t === t}" title="${esc(M.que)}"><img src="${W.fotos[t]}" alt=""><span>${M.nombre}</span><span class="p">${ab ? pesos(M.precio) : "Zona " + M.zona}</span></button>`; }).join("") + `<button class="especial" id="bMejoras">Mejoras, espacio y colores</button>` + PRONTO.map(([n, z]) => `<button class="pronto" disabled><span>${n}</span><span>Zona ${z}, pronto</span></button>`).join(""); T.scrollLeft = pos;
  T.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => { const t = b.dataset.t, M = MODULOS[t]; if (!abierto(M.zona)) return aviso(`Para comprar ${M.nombre.toLowerCase()} primero pasa la zona ${M.zona} en «Aprender».`); if (obra && obra.t === t && !obra.mueve) return obraFuera(); empezarObra(t); }; }); $("#bMejoras").onclick = mejoras;
}
function empezarObra(t, mueve) { if (corre) detener(); if (sim.t) { reiniciar(); if (mueve) mueve = sim.m.find((m) => m.id === mueve.id); } obra = { t, d: mueve ? mueve.d : obra ? obra.d : 0, mueve }; $("#lienzo").classList.add("obra"); W.ctl.enableRotate = false; $("#obra").hidden = false; $("#obraTxt").textContent = mueve ? "Toca el nuevo lugar" : t === "cinta" ? "Arrastra para dibujar el camino" : `Toca dónde poner: ${MODULOS[t].nombre.toLowerCase()}`; aviso(""); tienda(); marcador(); }
function obraFuera() { if (!obra) return; obra = null; $("#lienzo").classList.remove("obra"); W.ctl.enableRotate = true; $("#obra").hidden = true; W.fantasma(null); tienda(); }
const ocupada = (x, y) => av.mapa.find((m) => m.x === x && m.y === y);
function cambioMapa() { guardar(); const id = elegida && elegida.id; reiniciar(); elegida = null; if (id) elegir(sim.m.find((m) => m.id === id)); else ficha(); tienda(); marcador(); }
function poner(x, y, d) { const o = ocupada(x, y); if (obra.mueve) { if (o && o.id !== obra.mueve.id) return aviso("Ese lugar está ocupado.", true); const q = av.mapa.find((m) => m.id === obra.mueve.id); Object.assign(q, { x, y, d }); obraFuera(); cambioMapa(); return true; } if (o) { if (obra.t === "cinta" && o.t === "cinta") { o.d = d; cambioMapa(); return true; } aviso("Ese lugar está ocupado.", true); return false; } if (!pagar(MODULOS[obra.t].precio)) return false; const n = { id: av.sig++, t: obra.t, x, y, d }; av.mapa.push(n); elegida = null; cambioMapa(); if (MODULOS[n.t].acciones) elegir(sim.m.find((m) => m.id === n.id)); return true; }
function vender(m) { av.mapa = av.mapa.filter((q) => q.id !== m.id); av.dinero += venta(m.t); dinero(); elegida = null; W.marcar(null); editor.cerrar(); cambioMapa(); }
/* Ratón y dedo: tocar elige; en obra, tocar pone y arrastrar dibuja cintas en la dirección del dedo */
const L = $("#lienzo"); let toque = null;
const mostrarF = (c) => { if (!obra) return; if (!c) return W.fantasma(null); const o = ocupada(c.x, c.y); W.fantasma({ t: obra.t, x: c.x, y: c.y, d: obra.d, ok: !o || (obra.mueve && o.id === obra.mueve.id) || (obra.t === "cinta" && o.t === "cinta") }); };
L.addEventListener("pointerdown", (e) => { if (e.button) return; toque = { x: e.clientX, y: e.clientY, t: performance.now(), c: obra && W.casilla(e.clientX, e.clientY) }; if (obra && obra.t === "cinta" && toque.c) { W.ctl.enabled = false; } });
L.addEventListener("pointermove", (e) => {
  if (!obra) return; const c = W.casilla(e.clientX, e.clientY);
  if (toque && toque.c && obra.t === "cinta" && !obra.mueve && c && (e.buttons & 1) && (c.x !== toque.c.x || c.y !== toque.c.y)) { /* avanza casilla por casilla: cada una apunta a la siguiente */
    for (let i = 0; i < 20 && (c.x !== toque.c.x || c.y !== toque.c.y); i++) { const dx = c.x - toque.c.x, dy = c.y - toque.c.y, d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; obra.d = d; const o = ocupada(toque.c.x, toque.c.y); if (!o || o.t === "cinta") { if (poner(toque.c.x, toque.c.y, d) === false) break; } toque.c = { x: toque.c.x + DIR[d][0], y: toque.c.y + DIR[d][1] }; toque.dibujo = true; }
  }
  mostrarF(c);
});
addEventListener("pointerup", (e) => {
  W.ctl.enabled = true; if (!toque) return; const q = toque; toque = null; const quieto = Math.hypot(e.clientX - q.x, e.clientY - q.y) < 7;
  if (obra) { if (q.dibujo) { const o = q.c && ocupada(q.c.x, q.c.y); if (q.c && !o) poner(q.c.x, q.c.y, obra.d); } else if (quieto && q.c) poner(q.c.x, q.c.y, obra.d); else if (quieto) aviso("Ahí no hay espacio de la fábrica."); return; }
  if (quieto && e.target === L) { const m = W.tocada(e.clientX, e.clientY); if (m && (!paso || m.gen)) elegir(m); else if (!paso) elegir(null); }
});
L.addEventListener("pointerleave", () => W.fantasma(null)); L.addEventListener("contextmenu", (e) => { e.preventDefault(); });
const rotar = () => { if (obra) { obra.d = (obra.d + 1) % 4; aviso(`Ahora apunta ${["a la derecha", "hacia el frente", "a la izquierda", "hacia el fondo"][obra.d]}.`); } };
$("#rotar").onclick = rotar; $("#noObra").onclick = obraFuera;
addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT" || document.querySelector("dialog[open]")) return; if (e.key === "r" || e.key === "R") { if (obra) rotar(); else if (!paso && elegida) $("#fGirar").click(); } else if (e.key === "Escape") obraFuera(); });

/* ---------- Mejoras ---------- */
function mejoras() {
  const C = $("#mCuerpo"), g = GALPON[av.galpon + 1], mios = Object.keys(PRECIO_NIVEL).filter((t) => av.mapa.some((m) => m.t === t));
  C.innerHTML = `<h3>Máquinas más rápidas</h3><p>La mejora vale para todas las de ese tipo. Ojo: un horno mejorado tuesta más rápido, así que tendrás que cambiar cuánto espera.</p>${mios.map((t) => { const n = av.niveles[t] || 0, p = PRECIO_NIVEL[t][n]; return `<div class="fila"><img src="${W.fotos[t]}" alt=""><div><b>${MODULOS[t].nombre}</b>, nivel ${n + 1}<br>${p ? `${es(NIVELES[n], 2)}× → ${es(NIVELES[n + 1], 2)}× de velocidad` : "Ya es la más rápida"}</div>${p ? `<button data-n="${t}">${pesos(p)}</button>` : ""}</div>`; }).join("")}<h3>Más espacio</h3><div class="fila"><div>${g ? `Agranda el galpón a ${g.w} × ${g.h} casillas` : "Tu galpón ya es el más grande"}</div>${g ? `<button id="mG">${pesos(g.precio)}</button>` : ""}</div><h3>Color de las máquinas</h3><div class="cols">${Object.entries(COLORES).map(([k, c]) => `<button data-c="${k}" aria-pressed="${av.color === k}"><i style="background:${c.c}"></i>${c.nombre}${av.colores.includes(k) ? "" : " · " + pesos(c.precio)}</button>`).join("")}</div><h3><label for="nombre">Nombre de tu fábrica</label></h3><p><input id="nombre" maxlength="26" value="${esc(av.nombre)}" autocomplete="off"></p>`;
  const otra = () => { mejoras(); tienda(); }; C.querySelectorAll("[data-n]").forEach((b) => { b.onclick = () => { const t = b.dataset.n, n = av.niveles[t] || 0; if (av.dinero < PRECIO_NIVEL[t][n]) return falta(b); pagar(PRECIO_NIVEL[t][n]); av.niveles[t] = n + 1; cambioMapa(); otra(); }; });
  const falta = (b) => { b.textContent = "Te falta dinero"; }; if (g) $("#mG").onclick = (e) => { if (av.dinero < g.precio) return falta(e.target); pagar(g.precio); const dx = Math.floor((g.w - GALPON[av.galpon].w) / 2), dy = Math.floor((g.h - GALPON[av.galpon].h) / 2); av.galpon++; av.mapa.forEach((m) => { m.x += dx; m.y += dy; }); W.construir(g); cambioMapa(); otra(); };
  C.querySelectorAll("[data-c]").forEach((b) => { b.onclick = () => { const k = b.dataset.c; if (!av.colores.includes(k)) { if (av.dinero < COLORES[k].precio) return falta(b); pagar(COLORES[k].precio); av.colores.push(k); } av.color = k; guardar(); W.pintar(COLORES[k].c); otra(); }; });
  $("#nombre").onchange = (e) => { av.nombre = e.target.value.trim() || "Mi fábrica"; guardar(); W.construir(GALPON[av.galpon], av.nombre); }; if (!$("#mejoras").open) $("#mejoras").showModal();
}

/* ---------- Lecciones ---------- */
$("#bLecciones").onclick = () => {
  if (corre) detener(); $("#zonas").innerHTML = ZONAS.map((z) => { const ab = abierto(z.n - 1); return `<h3>Zona ${z.n}: ${z.nombre}</h3><p>${ab ? `<b>${z.concepto}.</b> Abre: ${z.abre.map((t) => MODULOS[t].nombre.toLowerCase()).join(", ")}.` : `Se abre al pasar la zona ${z.n - 1}.`}</p><div class="tar">${z.pasos.map((p) => `<button data-p="${p.id}" class="${av.hechos[p.id] ? "hecha" : ""}${paso && paso.id === p.id ? " ahora" : ""}"${ab ? "" : " disabled"}><small>${DIF[p.tipo]}${OPCIONAL.has(p.tipo) ? ", opcional" : ""}</small>${esc(p.tit)}<small>${av.hechos[p.id] ? "Hecho" : pesos(PAGA[p.tipo])}</small></button>`).join("")}</div>`; }).join("");
  $("#zonas").querySelectorAll("[data-p]").forEach((b) => { b.onclick = () => { $("#lecciones").close(); abrirPaso(b.dataset.p); }; }); $("#lecciones").showModal();
};
$("#bFabrica").onclick = () => { if (paso) abrirFabrica(); }; $("#iniciar").onclick = iniciar;
$("#vel").onclick = () => { vel = vel === 1 ? 2 : vel === 2 ? 4 : 1; $("#vel").textContent = "×" + vel; };
$("#gIzq").onclick = () => W.girar(-0.4); $("#gDer").onclick = () => W.girar(0.4); $("#zMas").onclick = () => W.zoom(0.85); $("#zMen").onclick = () => W.zoom(1.18); $("#cIni").onclick = encuadrar;
$("#verCod").onclick = () => { const c = $("#codigo"); c.hidden = !c.hidden; $("#verCod").setAttribute("aria-pressed", !c.hidden); };

let tTam = 0; addEventListener("resize", () => { clearTimeout(tTam); tTam = setTimeout(encuadrar, 150); });

/* ---------- Prueba de velocidad: abrir con #velocidad al final de la dirección ---------- */
let prueba = null;
function pruebaVelocidad() {
  const g = GALPON[2], P = { tolva: [A("soltar"), { a: "esperar", s: 2.7 }], horno: [A("recibir"), A("encender"), { a: "esperar", s: 2.5 }, A("apagar"), A("entregar")], molino: [A("recibir"), { a: "repetir", n: 4, c: [A("girar")] }, A("entregar")], moldeadora: [A("recibir"), { a: "repetir", n: 4, c: [A("llenar")] }, { a: "esperar", s: 1.2 }, A("entregar")], brazo: [{ a: "repetir", n: 6, c: [A("tomar"), A("poner")] }, A("cerrar")] }, F = ["tolva", "cinta", "cinta", "horno", "cinta", "cinta", "molino", "cinta", "cinta", "moldeadora", "cinta", "cinta", "brazo", "cinta", "cinta", "camion"], mapa = [];
  for (let y = 0; y < g.h; y++) F.forEach((t, x) => mapa.push({ id: y * 100 + x, t, x, y, d: 0 })); W.pintar(COLORES.menta.c); W.construir(g, "Prueba de velocidad"); progs = P; paso = { id: "prueba", mapa, tit: "Prueba de velocidad", zona: 0, tipo: "aprende", texto: `Fábrica llena: ${mapa.length} módulos trabajando a la vez. Espera 20 segundos sin tocar nada.` }; document.body.className = "leccion"; reiniciar(); paso.meta = { e: "caja", n: 1e9, s: 1e9 }; paso.edita = []; pantalla(); corre = true; boton(); prueba = { t0: 0, n: 0 };
}
function medirPrueba(t) { if (!prueba.t0) { prueba.t0 = t; prueba.n = 0; prueba.d0 = t; } prueba.n++; if (t - prueba.d0 > 20000) { const f = prueba.n / ((t - prueba.d0) / 1000), n = W.calidad; prueba = null; detener(); $("#fTit").textContent = "Resultado de esta computadora"; $("#fCuerpo").innerHTML = `<p class="gran">${Math.round(f)} cuadros por segundo</p><p class="cons">${f >= 40 ? "Va muy bien, incluso con la fábrica llena." : f >= 24 ? "Se puede jugar bien con la fábrica llena." : "Va lenta con la fábrica llena. Avísale al profesor este resultado."}</p><p>Calidad de imagen usada: ${["alta", "media", "sin sombras", "baja"][n]}. Se ajusta sola.</p>`; botones([["Ir a mi fábrica", "si", abrirFabrica]]); $("#fin").showModal(); } }

document.fonts.load('800 40px "Baloo 2"').catch(() => {}).then(() => { if (location.hash === "#velocidad") { W.pintar(COLORES.menta.c); sim = new Sim({ mapa: [] }); pruebaVelocidad(); } else abrirFabrica(); requestAnimationFrame(bucle); });
if (PROFE) document.title += " (profesor)"; window.__fabrica = { get sim() { return sim; }, get paso() { return paso; }, av, W, abrirPaso, abrirFabrica };
