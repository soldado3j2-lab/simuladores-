/* La pantalla: une la simulación, el mundo 3D, el editor, la tienda y las lecciones. */
import { Sim, DT, DIR, informe, es, contar, contiene, limpiar, usaVar } from "./sim.js";
import { FABRICAS, MODULOS, PARES, TURNO, INICIO, NIVELES, PRECIO_NIVEL, GALPON, COLORES, KIT, KIT1, FRUTAS, FIGURAS, PINTURAS, TABLA, puntosDe, CAPAS, frutaN, sensoresDe, kitQuieto, fabDe, vale, etapas, texto, programables, TIPOS } from "./datos.js";
import { hacerCodigo, correrCodigo } from "./curso.js";
import { ZONAS, PASOS, DIF, zonaPasada, vieneDe } from "./lecciones.js";
import { tipoDe } from "./leche.js"; import { crearPaginas } from "./paginas.js"; import { TONO, PRODUCTO } from "./mapa.js"; import { evaluar } from "./evaluar.js"; import { crearMundo } from "./mundo.js"; import { crearEditor } from "./editor.js"; import { crearSonido } from "./sonido.js"; import { crearBanco } from "./banco.js"; import { lineaDe, programaDe, pinesDe } from "./tablero.js"; import { crearCable, PUENTE } from "./cable.js";
/* global SOLUCIONES */
const PROFE = SOLUCIONES, $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const copia = (x) => JSON.parse(JSON.stringify(x)), pesos = (n) => (n < 0 ? "−$" : "$") + es(Math.abs(n), Number.isInteger(n) ? 0 : 1), CLAVE = PROFE ? "fabricaChocolate.profe" : "fabricaChocolate.v1";

/* ---------- Avance guardado ---------- */
/* av es también la fábrica 1 (así se guardó desde el comienzo); av.f2 a av.f6 son las otras, cada una con su propia caja de dinero. Los programas se comparten */
const A = (a) => ({ a }), nuevaFabrica = (n) => ({ dinero: PROFE ? 99999 : INICIO, niveles: {}, galpon: 0, color: FABRICAS[n].color, colores: [FABRICAS[n].color], nombre: { 1: "Mi fábrica", 2: "Mi café", 3: "Mis jugos", 4: "Mis helados", 5: "Mis juguetes", 6: "Mis enlatados", 7: "Mi lechería" }[n], record: 0, total: 0, turnos: 0, sig: 6, mapa: [["tolva", 2, 3], ["cinta", 3, 3], ["cinta", 4, 3], ["cinta", 5, 3], ["camion", 6, 3]].map(([t, x, y], i) => ({ id: i + 1, t: t === "tolva" && n === 7 ? "cisterna" : t, x, y, d: 0 })) });
/* Con qué programa llega la máquina que recibe */
const PRIMEROS = { tolva: [A("soltar"), { a: "esperar", s: 2 }], cisterna: [A("bombear"), { a: "esperar", s: 2 }] };
const nuevoAvance = () => ({ v: 1, hechos: {}, progs: { ...PRIMEROS }, auto: {}, lec: {}, pro: {}, proOn: {}, actual: 1, f2: PROFE ? nuevaFabrica(2) : null, f3: PROFE ? nuevaFabrica(3) : null, f4: PROFE ? nuevaFabrica(4) : null, f5: PROFE ? nuevaFabrica(5) : null, f6: PROFE ? nuevaFabrica(6) : null, f7: PROFE ? nuevaFabrica(7) : null, ...nuevaFabrica(1) });
function leer() {
  const n = nuevoAvance(); try {
    const g = JSON.parse(localStorage.getItem(CLAVE)); if (!g || g.v !== 1) return n; const r = { ...n, ...g }; for (const k of [2, 3, 4, 5, 6, 7]) if (r["f" + k]) r["f" + k] = { ...nuevaFabrica(k), ...r["f" + k] };
    if (!r.progs.cisterna) r.progs.cisterna = PRIMEROS.cisterna; for (const k of Object.keys(r.progs)) { if (!programables.includes(k)) delete r.progs[k]; else r.progs[k] = limpiar(r.progs[k], k); }
    for (const k of Object.keys(r.pro)) { if (!MODULOS[k]?.pro) delete r.pro[k]; else r.pro[k] = limpiar(r.pro[k], k); }
    for (const f of [r, r.f2, r.f3, r.f4, r.f5, r.f6, r.f7]) if (f) { f.mapa = f.mapa.filter((m) => Object.hasOwn(MODULOS, m.t)); if (!GALPON[f.galpon]) f.galpon = 0; if (!COLORES[f.color]) f.color = "menta"; } if (![2, 3, 4, 5, 6, 7].includes(r.actual) || !r["f" + r.actual]) r.actual = 1; return r;
  } catch { return n; }
}
const av = leer(); let espera = 0; const guardar = () => { clearTimeout(espera); espera = setTimeout(guardarYa, 250); }, guardarYa = () => { try { localStorage.setItem(CLAVE, JSON.stringify(av)); } catch { /* sin espacio o bloqueado: se sigue jugando */ } }; addEventListener("pagehide", guardarYa);
const abierto = (zona) => !!PROFE || zonaPasada(zona, av.hechos), fabs = () => ({ 1: av, 2: av.f2, 3: av.f3, 4: av.f4, 5: av.f5, 6: av.f6, 7: av.f7 }), F = () => fabs()[av.actual], minus = (k) => FABRICAS[k].nombre.replace("Fábrica", "fábrica");
let fab = av.actual; // la que se ve: la del ejercicio o la propia
const tx = (t) => texto(t, fab), nom = (t) => tx(MODULOS[t].nombre);

/* Nivel avanzado: solo en la de enlatados. Cada máquina guarda sus dos programas, el normal y el de motores; aquí se escoge cuál usa */
const esPro = (t) => !!MODULOS[t].pro && (paso ? !!paso.pro : fab === 6 && !!av.proOn[t]);
const misProgs = () => new Proxy(av.progs, { get: (o, t) => (typeof t === "string" && Object.hasOwn(MODULOS, t) && esPro(t) ? (av.pro[t] ||= []) : o[t]), set: (o, t, v) => { if (Object.hasOwn(MODULOS, t) && esPro(t)) av.pro[t] = v; else o[t] = v; return true; } });
const activosPro = () => Object.fromEntries(Object.keys(av.pro).filter((t) => av.proOn[t]).map((t) => [t, av.pro[t]]));

/* ---------- Mundo ---------- */
const son = crearSonido();
const kit = kitQuieto(); // lo que marca el kit: controles de la pantalla o placa real
let W; try { W = crearMundo($("#lienzo")); } catch (e) { console.error(e); $("#escena").innerHTML = '<p style="padding:40px;font-size:20px">Esta computadora no puede mostrar gráficos 3D (WebGL 2). Prueba con Chrome o Edge actualizado, o activa la aceleración por hardware en su configuración.</p>'; throw e; }
let paso = null, sim, progs, corre = false, vel = 1, elegida = null, obra = null, vistos = 0, ultimaAlarma = 0; // paso = lección actual, o null en Mi fábrica
const editor = crearEditor({ alCambiar(t) { son.suena("bloque"); if (paso) { if (corre) detener(); av.lec[paso.id] = copia(Object.fromEntries(paso.edita.map((k) => [k, progs[k] || []]))); } else delete av.auto[esPro(t) ? t + "+" : t]; sim.reprogramar(t); guardar(); verKit(); ficha(); W.despertar(); } });
/* Taller: el mismo programa, en una línea pequeña con ese módulo solo. No cuenta tiempo ni dinero */
let banco = null; const enBanco = () => { const t = banco.t, p = { get [t]() { return progs[t]; } }; if (!MODULOS[t].fuente) p[fab === 7 ? "cisterna" : "tolvas"] = programaDe(fab, t, progs[t]); return p; };
function reiniciar() { const pros = Object.fromEntries(programables.map((t) => [t, esPro(t)])); if (banco) { sim = new Sim({ mapa: banco.mapa, progs: enBanco(), fab, pros }); const m = sim.m.find((q) => q.id === banco.cual); if (banco.mano) { m.mano2 = true; sim.arrancar(m); } m.frena = banco.frena; } else sim = new Sim({ mapa: paso ? paso.mapa || [] : F().mapa, progs, niveles: paso ? {} : F().niveles, fab, hoja: paso ? 0 : F().turnos, pros }); sim.kit = kit; vistos = 0; ultimaAlarma = 0; W.usar(sim); if (elegida) elegida = sim.m.find((m) => m.id === elegida.id) || null; W.marcar(elegida); $("#globos").replaceChildren(); carteles.clear(); }

/* ---------- Avisos ---------- */
let tAviso = 0; function aviso(t, mal) { if (t && mal) son.suena("aviso"); const a = $("#aviso"); a.hidden = !t; a.textContent = tx(t || ""); a.classList.toggle("mal", !!mal); clearTimeout(tAviso); if (t) tAviso = setTimeout(() => { a.hidden = true; }, 5200); }
const dinero = () => { $("#dinero").hidden = !!paso || !!banco; $("#dinero").textContent = pesos(Math.floor(F().dinero)); };
function pagar(n) { if (F().dinero < n) { aviso(`Te faltan ${pesos(Math.ceil(n - F().dinero))}. Trabaja otro turno para ganarlos.`, true); return false; } F().dinero -= n; son.suena("compra"); dinero(); guardar(); return true; }

/* ---------- Cambiar de lugar ---------- */
function abrirFabrica() { if (corre) detener(); banco = null; paso = null; fab = av.actual; progs = misProgs(); elegida = null; obra = null; document.body.className = "libre"; W.pintar(COLORES[F().color].c, fab); W.construir(GALPON[F().galpon], F().nombre, fab); reiniciar(); editor.cerrar(); const m = sim.m.find((q) => q.gen); if (m) elegir(m); pantalla(); }
/* Cada módulo programado antes llega con el programa del alumno: así la fábrica se arma uniendo sus partes */
let traidos = []; function traer(g) { const l = []; if (paso.edita && !PROFE) for (const t of paso.edita) if (!g[t]) { const q = vieneDe(paso, t).find((k) => av.hechos[k.id] && av.lec[k.id] && (av.lec[k.id][t] || []).length); if (q) { progs[t] = limpiar(copia(av.lec[q.id][t]), t); l.push(t); } } return l; }
function abrirPaso(id) {
  if (corre) detener(); banco = null; paso = PASOS.find((p) => p.id === id); fab = paso.fab; av.ult = id; guardar(); obra = null; elegida = null; document.body.className = "leccion"; progs = copia(paso.progs || {});
  const g = av.lec[id]; if (g && paso.edita) for (const t of paso.edita) if (g[t]) progs[t] = limpiar(g[t], t);
  traidos = traer(g || {});
  W.pintar(COLORES[FABRICAS[fab].color].c, fab); W.construir({ w: 10, h: 7 }, `Zona ${FABRICAS[fab].zonas.indexOf(paso.zona) + 1}`, fab); reiniciar(); editor.cerrar(); if (paso.edita) elegir(sim.m.find((m) => m.t === paso.edita[0])); pantalla();
}
function pantalla() {
  document.body.dataset.fab = fab; $("#banco").hidden = !banco; verPines(); panel.armar(); $("#tienda").hidden = !!paso || !!banco; $("#iniciar").hidden = !!banco || (!!paso && !paso.meta); W.fantasma(null); $("#obra").hidden = true; pag.juego({ banco, paso, fab }); aviso(""); boton(); tarjeta(); tienda(); verKit(); ficha(); marcador(); dinero(); encuadrar();
}
function verPines() { const t = banco ? banco.t : editor.tipo; editor.pines(t && (banco || esPro(t)) ? pinesDe(t, fab, esPro(t)) : []); }
const encuadrar = () => { const v = $("#vista").clientWidth, T = $("#tarjeta"), chico = v < 620; if (banco) return W.enfocar(sim.m.find((m) => m.id === banco.cual), T.hidden || chico ? 0 : T.offsetWidth + 14); W.encuadrar(T.hidden || chico || T.classList.contains("plegada") ? 0 : T.offsetWidth + 14, 0, paso ? 1 : 2); };
const boton = () => { const b = $("#iniciar"); b.textContent = corre ? "■ Detener" : paso ? "▶ Iniciar" : "▶ Iniciar turno"; b.classList.toggle("alto", corre); };

/* ---------- Correr ---------- */
function iniciar() { if (corre) return detener(); obraFuera(); reiniciar(); corre = true; son.suena("marcha"); aviso(""); boton(); ficha(); marcador(); }
function detener() { corre = false; sim.leds = { r: 0, a: 0, v: 0 }; verLed(); boton(); editor.iluminar(null); W.despertar(); ficha(); }
let acum = 0, tAnt = 0;
function bucle(t) {
  requestAnimationFrame(bucle); const dt = Math.min(0.25, (t - tAnt) / 1000 || 0); tAnt = t;
  if (corre) {
    acum += dt * vel; let n = 0; while (acum >= DT && corre && n++ < 60) { acum -= DT; sim.paso(); if (banco) panel.anotar(); else if (paso) { const r = evaluar(paso, sim); if (r.gano !== null) finLeccion(r); } else if (sim.t >= TURNO) finTurno(); }
    if (acum > 1) acum = 0; if (corre) { novedades(); marcador(); monitor(); verLed(); if (elegida) editor.iluminar(elegida.bloque); }
  }
  son.oir(sim, corre, elegida, !!banco); if (banco) panel.pintar();
  if (pag.enPagina) return; W.cuadro(t, corre ? vel : 0); seguir(); if (prueba) medirPrueba(t);
}
const globos = [], carteles = new Map();
function novedades() {
  for (; vistos < sim.ventas.length; vistos++) { const v = sim.ventas[vistos], m = sim.m.find((q) => q.id === v.id); son.venta(v.v); if (!m || globos.length > 14) continue; const n = document.createElement("span"); n.className = "venta"; n.textContent = v.v ? "+" + pesos(v.v) : "$0"; if (!v.v) n.style.color = "#8E2B17"; const p = W.enPantalla(m, 2.2); if (!p) continue; n.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`; $("#globos").append(n); globos.push(n); setTimeout(() => { n.remove(); globos.splice(globos.indexOf(n), 1); }, 1100); }
  if (sim.avisos.length > ultimaAlarma) { const a = sim.avisos[sim.avisos.length - 1]; ultimaAlarma = sim.avisos.length; const corta = (q, n) => a.txt.startsWith(q) && paso && !banco && (paso.meta.min || 1) < n; if (sim.m.some((m) => m.id === a.id && m.falla === a.txt)) son.suena("averia"); if (!corta("Caja incompleta", 6) && !corta("Tarima incompleta", 4)) aviso(a.txt, true); if (elegida && elegida.falla) ficha(); }
}
/* Carteles sobre las máquinas averiadas o sin programa */
function seguir() {
  for (const m of sim.m) { const tx = m.falla ? "Averiada" : m.gen && !m.mano2 && !(sim.progs[m.t] || []).length ? "Sin programa" : ""; let c = carteles.get(m.id); if (!tx) { if (c) { c.remove(); carteles.delete(m.id); } continue; } if (!c) { c = document.createElement("span"); $("#globos").append(c); carteles.set(m.id, c); } if (c.textContent !== tx) { c.textContent = tx; c.className = "cartelito" + (m.falla ? "" : " sin"); } const p = W.enPantalla(m, 3); c.hidden = !p; if (p) c.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`; }
  for (const [id, c] of carteles) if (!sim.m.some((m) => m.id === id)) { c.remove(); carteles.delete(id); }
}
let marcU = ""; function marcador() {
  let d; if (banco) d = []; else if (paso) { if (!paso.meta) d = []; else { const r = evaluar(paso, sim); d = [["Tiempo", Math.max(0, Math.ceil(paso.meta.s - sim.t)) + " s"], [tx({ tarima: "tarimas", caja: "cajas", barra: "barras", pasta: "pastas", pulpa: "frutas", pieza: "figuras", mojada: "figuras", llena: "latas" }[fab === 7 && paso.meta.e === "pasta" ? "grano" : paso.meta.e] || "sacos"), `${r.n} de ${paso.meta.n}`, 1]]; if (sim.derrames) d.push(["Derrames", sim.derrames]); } }
  else { d = corre || sim.t ? [["Tiempo", Math.max(0, Math.ceil(TURNO - sim.t)) + " s"], ["Ganancia", pesos(Math.round(sim.ganancia)), 1]] : [["Mejor turno", pesos(Math.round(F().record)), 1]]; if (sim.derrames) d.push(["Derrames", sim.derrames]); }
  const h = d.map(([a, b, c]) => `<div${c ? ' class="oro"' : ""}><dt>${a}</dt><dd>${b}</dd></div>`).join(""); if (h !== marcU) $("#marcador").innerHTML = marcU = h;
}

/* ---------- Finales ---------- */
/* Contador de rodillos: cada cifra gira hasta su número. El texto que se lee es el normal; lo que gira es solo adorno */
const rodillos = (t) => `<span class="rodillos">${[...String(t)].map((c, i) => (/\d/.test(c) ? `<i style="--d:${c};--i:${i}">${c}</i>` : `<u>${esc(c)}</u>`)).join("")}</span>`;
/* Ganar enciende los focos del letrero; un foco por ejercicio de la zona */
const premio = (si) => $("#fin").classList.toggle("premio", si), focos = (n, total) => `<div class="focos" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i${i < n ? ` class="on" style="--i:${i}"` : ""}></i>`).join("")}</div>`;
function finTurno() {
  detener(); son.suena("gana"); const g = Math.round(sim.ganancia), q0 = F(), nuevo = g > q0.record, i = informe(sim); q0.dinero = Math.max(0, q0.dinero + g); q0.turnos++; if (g > 0) q0.total += g; if (nuevo) q0.record = g; guardar(); dinero(); marcador();
  const cu = {}; sim.ventas.forEach((v) => { const q = (cu[v.e] ||= { n: 0, v: 0, q: 0 }); q.n++; q.v += v.v; q.q += v.q; }); const col = { trabaja: "#4E9A57", espera: "#8DB8DD", atasco: "#F2B632", averia: "#B23A22" };
  premio(g > 0); $("#fTit").textContent = nuevo && q0.turnos > 1 ? "¡Nuevo récord de tu fábrica!" : "Fin del turno";
  $("#fCuerpo").innerHTML = `<p class="gran">${rodillos(pesos(g))}</p><p>Vendiste ${pesos(Math.round(sim.ingresos))} y gastaste ${pesos(sim.gastos)} en ${fab === 4 ? "fruta" : fab === 6 ? "latas y atún" : fab === 7 ? "leche cruda" : tx("cacao")}${fab === 3 ? " y en lavar" : fab === 5 ? " y en limpiar colores" : ""}. Tu mejor turno: <b>${pesos(Math.round(q0.record))}</b>.</p><p class="cons">${esc(tx(i.consejo))}</p>${Object.keys(cu).length ? `<table><tr><th>Vendido</th><th>Cantidad</th><th>Calidad</th><th>Dinero</th></tr>${Object.entries(cu).map(([k, q]) => `<tr><td>${etapas(fab)[k].nombre}</td><td>${q.n}</td><td>${Math.round((q.q / q.n) * 100)} %</td><td>${pesos(Math.round(q.v))}</td></tr>`).join("")}</table>` : ""}${porSabor()}${Object.keys(i.tipos).length ? `<table><tr><th>Máquina</th><th>En qué pasó el tiempo</th></tr>${Object.entries(i.tipos).map(([t, q]) => `<tr><td>${nom(t)}${q.n > 1 ? " × " + q.n : ""}</td><td><span class="barrita">${Object.entries(col).map(([k, c]) => `<i style="width:${q[k]}%;background:${c}"></i>`).join("")}</span></td></tr>`).join("")}</table><p class="ley"><span><i style="background:${col.trabaja}"></i>trabaja</span><span><i style="background:${col.espera}"></i>espera</span><span><i style="background:${col.atasco}"></i>atascada</span><span><i style="background:${col.averia}"></i>averiada</span></p>` : ""}`;
  botones([["Seguir construyendo", "si", () => { reiniciar(); marcador(); ficha(); }]]); $("#fin").showModal();
}
/* Cuánto dejó cada sabor: para que decidan qué fruta conviene. Con varias en la misma paleta o caja, se cuenta como surtido */
function porSabor() {
  if (fab === 5) return porFigura(); if (fab === 6) return porLata(); if (fab === 7) return porLeche(); if (fab !== 4) return ""; const q = {}, de = (k) => (q[k] ||= { n: 0, v: 0, g: 0 }); for (const v of sim.ventas) { const k = v.fr === "salcedo" ? "surtido" : v.fr || "coco"; de(k).v += v.v; de(k).n++; } for (const [k, g] of Object.entries(sim.porFruta)) de(k).g += g; const l = Object.entries(q); if (l.length < 2 && l.every(([k]) => k === "coco")) return "";
  return `<table><tr><th>Sabor</th><th>Entró</th><th>Costó la fruta</th></tr>${l.sort((a, b) => b[1].v - a[1].v).map(([k, d]) => `<tr><td>${FRUTAS[k] ? FRUTAS[k].nombre : "surtido"}</td><td>${pesos(Math.round(d.v))}</td><td>${d.g ? pesos(d.g) : "–"}</td></tr>`).join("")}</table>`;
}
/* Juguetes: cuánto dejó cada figura y qué tan bien se siguió la hoja */
function porFigura() {
  const q = {}; for (const v of sim.ventas) { const d = (q[v.fr || ""] ||= { n: 0, v: 0 }); d.n++; d.v += v.v; } const l = Object.entries(q).filter(([k]) => k), P = sim.ventas.filter((v) => v.ped !== undefined);
  return (l.length ? `<table><tr><th>Figura</th><th>Ventas</th><th>Dinero</th></tr>${l.sort((a, b) => b[1].v - a[1].v).map(([k, d]) => `<tr><td>${FIGURAS[k] ? FIGURAS[k].nombre : "surtido"}</td><td>${d.n}</td><td>${pesos(Math.round(d.v))}</td></tr>`).join("")}</table>` : "") + (P.length ? `<p class="cons">Hoja de pedidos: ${Math.round((P.reduce((a, v) => a + v.ped, 0) / P.length) * 100)} % de los colores llegaron en su lugar.</p>` : "");
}
/* Enlatados: cuántas malas se botaron a tiempo y cuántas llegaron al cliente */
function porLata() { const b = sim.m.reduce((a, m) => a + (m.botadas || 0), 0), v = sim.ventas.filter((q) => q.mal && q.e !== "grano" && q.e !== "llena").length; return b || v ? `<p class="cons">${b ? `La revisión botó ${b} ${b > 1 ? "latas" : "lata"}. ` : ""}${v ? `El cliente recibió ${v} ${v > 1 ? "productos malos" : "producto malo"}.` : "Ninguna lata mala llegó al cliente."}</p>` : ""; }
/* Leche: cuánto dejó cada tipo, y cuántos lotes malos se devolvieron o se colaron */
function porLeche() {
  const q = {}; for (const v of sim.ventas) if (v.e !== "grano") { const d = (q[v.fr && TIPOS[v.fr] ? v.fr : ""] ||= { n: 0, v: 0 }); d.n++; d.v += v.v; } const l = Object.entries(q), b = sim.m.reduce((a, m) => a + (m.botadas || 0), 0), z = sim.ventas.filter((v) => v.mal).length;
  return (l.length > 1 || (l[0] && l[0][0]) ? `<table><tr><th>Leche</th><th>Ventas</th><th>Dinero</th></tr>${l.sort((x, y) => y[1].v - x[1].v).map(([k, d]) => `<tr><td>${k ? TIPOS[k].nombre : "sin estandarizar"}</td><td>${d.n}</td><td>${pesos(Math.round(d.v))}</td></tr>`).join("")}</table>` : "") + (b || z ? `<p class="cons">${b ? `La recepción devolvió ${b} ${b > 1 ? "lotes malos" : "lote malo"}. ` : ""}${z ? `El cliente recibió ${z} ${z > 1 ? "productos en mal estado" : "producto en mal estado"}.` : "Ninguna leche mala llegó al cliente."}</p>` : "");
}
function finLeccion(r) {
  detener(); marcador(); if (!r.gano) { aviso(r.porque, true); son.suena("pierde"); ficha(); return; }
  const antes = zonaPasada(paso.zona, av.hechos), n = PASOS.indexOf(PASOS.find((p) => p.id === paso.id)), sig = PASOS[n + 1]; premiar();
  const z = ZONAS.find((q) => q.n === paso.zona), abre = !antes && zonaPasada(paso.zona, av.hechos); son.suena(abre ? "zona" : "gana"); premio(true); $("#fTit").textContent = abre ? `¡Pasaste la zona ${FABRICAS[fab].zonas.indexOf(paso.zona) + 1} de ${FABRICAS[fab].corto.toLowerCase()}!` : "¡Lo lograste!";
  const est = PASOS.filter((p) => p.zona === paso.zona && p.meta), hechos = est.filter((p) => av.hechos[p.id]).length; $("#fCuerpo").innerHTML = focos(hechos, est.length) + (abre ? `<p class="cons">${z.abre.length ? `Ya puedes comprar en tu fábrica: <b>${z.abre.map(nom).join(", ")}</b>.` : z.gana} ${!fabs()[fab] ? `Primero compra la ${minus(fab)} en «Fábricas».` : !z.abre.length ? "" : "Tus programas de esta zona ya están allá."}</p>` : `<p>Llevas ${hechos} de ${est.length} ejercicios de esta zona.</p>${paso.pro && paso.tipo === "medio" && !paso.nolleva ? `<p class="cons">Tu programa avanzado ya está en tu fábrica de enlatados: toca la máquina y escoge <b>Avanzado</b>.</p>` : ""}`);
  botones([...(abre && [24, 28].includes(paso.zona) ? [["Ver mi diploma", "si", verDiploma]] : []), ...(sig && (sig.zona === paso.zona || zonaPasada(paso.zona, av.hechos)) ? [["Siguiente", "si", () => abrirPaso(sig.id)]] : []), ["Ver los ejercicios", "otra", () => pag.mundo(fab, (sig && sig.fab === fab ? sig : paso).id)], ["Ir a mi fábrica", sig ? "no" : "si", irFabrica]]); $("#fin").showModal();
}
/* Marca el ejercicio y lleva el programa ganado a la fábrica, salvo que el alumno ya tenga ahí uno propio */
function premiar() { av.hechos[paso.id] = 1; if (paso.progs && paso.tipo !== "aprende" && !paso.nolleva && ![9, 13, 19].includes(paso.zona)) for (const t of paso.edita) { const p = progs[t] || []; if (paso.pro) { if (p.length && (!(av.pro[t] || []).length || av.auto[t + "+"])) { av.pro[t] = copia(p); av.auto[t + "+"] = 1; } } else if (t !== "tolva" && p.length && (!(av.progs[t] || []).length || av.auto[t])) { av.progs[t] = copia(p); av.auto[t] = 1; } } guardar(); }
/* Al salir de un ejercicio se vuelve a la fábrica de ese producto, si ya la tiene */
const irFabrica = () => { if (paso && fabs()[paso.fab]) av.actual = paso.fab; abrirFabrica(); };
function botones(l) { $("#fBot").replaceChildren(...l.map(([t, c, f]) => { const b = document.createElement("button"); b.className = c; b.textContent = t; b.onclick = () => { $("#fin").close(); f(); }; return b; })); }
$("#fin").addEventListener("cancel", (e) => { e.preventDefault(); $("#fBot").firstElementChild.click(); });

/* ---------- Tarjeta ---------- */
/* En un celular acostado la tarjeta se puede plegar para ver la fábrica; en las demás pantallas ese botón no sale */
function tarjeta() { const T = $("#tarjeta"); pintaTarjeta(); T.classList.remove("plegada"); const b = document.createElement("button"); b.id = "plegar"; const pon = () => { const p = T.classList.contains("plegada"); b.textContent = p ? "Ver instrucciones" : "Ocultar"; b.setAttribute("aria-expanded", !p); }; b.onclick = () => { T.classList.toggle("plegada"); pon(); encuadrar(); }; pon(); T.append(b); }
function pintaTarjeta() {
  const T = $("#tarjeta"); T.hidden = false;
  if (banco) { T.innerHTML = `<p class="z">Taller</p><h2>${esc(nom(banco.t))}</h2><p>El módulo solo, con su placa Arduino. Abajo ves en qué pin va cada sensor y cada motor, y cuándo se activa.</p><p class="hacer"><b>${esPro(banco.t) ? "A mano, cada botón prende o apaga un pin, y todo va más despacio para que lo veas." : "Muévelo a mano para ver qué hace cada bloque, y después prueba tu programa."}</b></p><button class="sig">Volver ${paso ? "al ejercicio" : "a mi fábrica"}</button>`; T.querySelector(".sig").onclick = cerrarBanco; return; }
  if (paso) {
    const i = PASOS.findIndex((p) => p.id === paso.id), sig = PASOS[i + 1];
    T.innerHTML = `<p class="z"${DIF[paso.tipo] === tx(paso.tit) ? " hidden" : ""}>${paso.pro ? "Avanzado · " : ""}${DIF[paso.tipo]}</p><h2>${esc(tx(paso.tit))}</h2><p>${tx(paso.texto)}</p>${paso.hacer ? `<p class="hacer"><b>${tx(paso.hacer)}</b></p>` : ""}${traidos.length ? `<p class="traido">Ya vienen con tus programas: <b>${traidos.map((t) => nom(t).toLowerCase()).join(", ")}</b>.</p>` : ""}${paso.pista ? `<details><summary>Pista</summary><p>${esc(tx(paso.pista))}</p></details>` : ""}${paso.ops ? `<div class="ops">${paso.ops.map((o, k) => `<button data-o="${k}">${esc(tx(o))}</button>`).join("")}</div><p id="porque" hidden></p><button class="sig" hidden>Siguiente</button>` : ""}`;
    T.querySelectorAll("[data-o]").forEach((b) => { b.onclick = () => { const bien = +b.dataset.o === paso.ok; b.classList.add(bien ? "bien" : "mal"); const p = $("#porque"); p.hidden = false; p.textContent = bien ? tx(paso.porque) : "Piénsalo otra vez y prueba otra respuesta."; if (bien) { T.querySelectorAll("[data-o]").forEach((q) => { q.disabled = q !== b; }); premiar(); T.querySelector(".sig").hidden = false; } }; });
    const s = T.querySelector(".sig"); if (s) s.onclick = () => abrirPaso(sig.id); return;
  }
  const q = F(), mias = ZONAS.filter((z) => FABRICAS[fab].zonas.includes(z.n)), falta = mias.find((z) => !zonaPasada(z.n, av.hechos)), otra = !falta && FABRICAS[fab + 1] && !fabs()[fab + 1] && fab + 1; if (q.turnos > 2 && !falta && !otra) { T.hidden = true; return; }
  T.innerHTML = q.turnos === 0 ? `<h2>${fab === 1 ? "Tu fábrica está lista" : "Otra vez desde el comienzo"}</h2><p>${fab === 7 ? "La recepción manda la leche por la tubería y el camión la vende." : fab === 6 ? tx("La tolva suelta latas, las cintas las llevan y el camión las vende.") : tx("La tolva suelta cacao, las cintas lo llevan y el camión lo vende.")}</p><p class="hacer"><b>Toca «Iniciar turno» y mira cuánto ganas en dos minutos.</b></p><p>${fab === 1 ? tx("Después toca la tolva y cambia su programa para ganar más.") : fab === 2 ? "Tus programas de la otra fábrica también sirven aquí. En la tienda hay dos maneras de hacer cada proceso." : fab === 3 ? "Los mangos llegan mezclados: maduros, verdes y dañados. Aquí conviene separarlos antes de exprimir." : fab === 7 ? "La recepción bombea leche cruda, y cruda casi no vale. Con una tina ya vendes leche pasteurizada. Cuidado: algunos tanqueros la traen ácida." : fab === 6 ? tx("Esta tolva suelta latas vacías, y solas casi no valen. Con la enlatadora ya vendes atún; con las estaciones ganas el doble, porque las programas tú.") : fab === 5 ? tx("Esta tolva suelta tablones. Con una troqueladora ya sacas figuras; con la cortadora cuestan menos y las dibujas tú. Míralas en «Planos de las figuras».") : "El coco llega rallado y pasa directo al mezclador. Las otras frutas pagan más, pero hay que prepararlas: míralas en «Frutas y recetas»."}</p>`
    : falta ? `<h2>${GANCHO[falta.n][0]}</h2><p>${tx(GANCHO[falta.n][1])}</p><button class="sig">Ir a la zona ${mias.indexOf(falta) + 1}</button>` : otra ? `<h2>Sigue la ${minus(otra)}</h2><p>Cuesta ${pesos(FABRICAS[otra].precio)} y se paga con lo que ganes aquí. Mientras ahorras, puedes ir aprendiendo sus máquinas.</p><button class="sig">Ver las fábricas</button>` : `<h2>Tú decides qué construir</h2><p>Mira el informe de cada turno: dice qué máquina atrasa a las demás.</p>`;
  const b = T.querySelector(".sig"); if (b) b.onclick = () => (falta ? pag.mundo(fab, falta.pasos.find((p) => !av.hechos[p.id]).id) : verFabricas());
}
const GANCHO = {
  1: ["El cacao crudo vale poco", "Aprende a usar el <b>horno</b>: tostado vale tres veces más."], 2: ["Todavía vale más en caja", "Aprende a usar el <b>molino</b>, la <b>moldeadora</b> y el <b>brazo empacador</b>."],
  3: ["Un brazo a mitad de precio", "El <b>brazo por coordenadas</b> cuesta casi la mitad. A cambio, tú programas cada movimiento."], 4: ["Menos bloques, menos dinero", "Con <b>variables</b> la caja se llena con 15 bloques. Además abres la <b>dosificadora</b>."], 5: ["Que la fábrica sienta", "Con <b>sensores</b>, la tolva nunca derrama y el horno eléctrico tuesta más rápido."],
  6: ["No toda la fruta sirve", "Un mango dañado obliga a lavar el despulpador. Con <b>si… si no</b>, la <b>clasificadora</b> decide por dónde va cada uno."], 7: ["Embotellar sin parar", "Con dos límites, el <b>tanque</b> llena botellas todo el tiempo sin derramar ni vaciarse."], 8: ["El supermercado paga más", "Pero solo recibe lo que lleva el <b>robot seguidor de línea</b>. Aprende a manejar sus dos ruedas."], 9: ["Tu kit en la fábrica", "Un botón, una perilla y la luz de tu <b>kit</b> pueden mandar sobre cualquier máquina."],
  14: ["Cada fruta a su manera", "La mora solo se lava, la piña se pela fuerte y la guanábana casi con cariño. Mientras más trabajo da una fruta, más paga."], 15: ["Cuatro sabores en una paleta", "El <b>helado de Salcedo</b> lleva una capa de cada fruta. Con 4 sabores distintos vale 75 % más."],
  16: ["Dibuja con números", "La <b>cortadora</b> hace la figura que tú dibujes. Un avión paga casi tres veces lo que paga un cubo."], 17: ["Clientes con gustos", "Cada cliente pide su color. Con una <b>lista</b>, la pintadora sigue la hoja y la ventanilla paga hasta 60 % más."], 18: ["Ni frío ni caliente", "El <b>horno de pintura</b> seca casi tres veces más rápido, si lo corriges con una <b>cuenta</b>."], 19: ["La fábrica inteligente", "Dibujar, leer pedidos y corregir, todo a la vez. Aquí se usa todo lo que ya sabes."],
  20: ["Un módulo a la vez", "Empieza por el <b>brazo del almacén</b>: compra las latas al por mayor y las paga a menos de la mitad."], 21: ["Que la lata avise", "En la <b>estación de llenado</b> un sensor dice cuándo llegó y una balanza cuánto atún tiene."], 22: ["Bien cerrada", "La <b>estación de tapado</b> pone la tapa y la sella. Una lata tapada vale más del triple que una abierta."], 23: ["Ninguna mala", "La <b>estación de revisión</b> bota las latas falladas antes de que lleguen al cliente."], 24: ["La fábrica entera", "Une todos tus módulos: del estante al camión. Es el proyecto final."],
  25: ["Probar antes de aceptar", "Un lote ácido se corta con el calor y ensucia todo. En la <b>recepción</b> se toma una muestra y se decide."], 26: ["Tres veces más rápido", "El <b>pasteurizador de placas</b> calienta a 72 °C en segundos. Tú controlas el vapor y la válvula de retorno."], 27: ["La crema y la funda", "Con la <b>centrífuga</b> la leche vale hasta 60 % más, y la <b>enfundadora</b> la deja lista para la tienda."], 28: ["La planta entera", "Une todos tus módulos: del tanquero a la gaveta. Es el proyecto final."],
  10: ["Cuatro cajas valen más juntas", "El <b>brazo por ángulos</b> apila las cajas en una tarima. Programas cuánto gira y cuánto sube."], 11: ["Enséñale algo nuevo", "Con <b>mi bloque</b> creas tus propios bloques. Escribes los movimientos una vez y los usas donde quieras."], 12: ["Paletas sin parar", "El <b>congelador</b> no descansa, pero hay que cuidar la temperatura <b>y</b> la escarcha a la vez."], 13: ["Que se hablen entre ellas", "Con la <b>señal</b> una máquina le pide a otra. Y usas todos los sensores de tu <b>kit</b>."],
};

/* ---------- Ficha de la máquina elegida ---------- */
const puedeEditar = (t) => !paso || !paso.edita || paso.edita.includes(t);
function elegir(m) {
  elegida = m || null; W.marcar(elegida); if (m && m.gen) { if (editor.tipo !== m.t) { progs[m.t] ||= []; editor.abrir(m.t, progs[m.t], { fijo: !puedeEditar(m.t), fab, pro: esPro(m.t), repetir: paso ? paso.zona > 1 : abierto(1), vars: paso ? [4, 5, 17, 18, 19].includes(paso.zona) || paso.zona > 19 || (paso.zona > 3 && m.t === "brazoxy") || paso.zona === 11 || ["10d", "10e", "13d", "13e"].includes(paso.id) : abierto(3), si: paso ? paso.zona > 5 && ![10, 11].includes(paso.zona) : abierto(5), rhasta: paso ? !!paso.pro || [8, 14, 15, 18, 19].includes(paso.zona) || paso.zona > 21 : abierto(7), kit: paso ? paso.zona === 9 || !!paso.kit : abierto(8), kit2: paso ? !!paso.kit : abierto(12), senal: paso ? paso.zona === 13 && !paso.kit : abierto(12), frutas: fab === 4 && (paso ? paso.zona > 13 : abierto(11)), yo: paso ? !!paso.pro || [12, 13, 15].includes(paso.zona) : abierto(14), hoja: fab === 5 && (paso ? paso.zona > 16 : abierto(16)), cuenta: paso ? [18, 19, 26, 28].includes(paso.zona) : abierto(17), mio: paso ? !!paso.pro || [11, 14, 15, 16, 17, 19, 24, 27, 28].includes(paso.zona) || paso.id === "13e" || (paso.zona === 12 && m.t === "brazoxy") : abierto(10), todos: () => Object.fromEntries(programables.filter((t) => sim.m.some((q) => q.t === t)).map((t) => [t, progs[t] || []])) }); } verPines(); } else editor.cerrar(); editor.iluminar(null); ficha();
}
/* Lo que «ve» la máquina elegida: sensores, variables y dibujo de su caja o sus moldes */
let monU = ""; function monitor() {
  const m = elegida, M = $("#monitor"); let h = ""; if (m && m.gen) {
    const S = sensoresDe(m.t, fab, m.pro), L = [...Object.entries(S).filter(([k]) => k !== "fin" && (m.t !== "capas" || k === "hay" || m.tanques[k.slice(1)] || usaVar(progs[m.t] || [], k))).map(([k, q]) => [q[0], k === "fruta" ? frutaN(sim.sensor(m, k)) : sim.sensor(m, k) + q[1], ["sucio", "cascara", "pepas"].includes(k) ? [sim.sensor(m, k) / 125, 0, 0.02] : k[0] === "s" && FRUTAS[k.slice(1)] ? [sim.sensor(m, k) / CAPAS.tope, 4 / CAPAS.tope, 1] : k === "temperatura" && m.t === "congelador" ? [(m.temp + 35) / 45, 7 / 45, 27 / 45] : k === "escarcha" ? [m.escarcha / 100, 0, 0.8] : m.t === "hornop" ? (k === "temperatura" ? [m.temp / 100, 0.56, 0.64] : [m.seco / 100, 0.98, 1]) : k === "temperatura" && m.t === "pasteurizador" ? [m.temp / 100, 0.72, 0.8] : k === "temperatura" && m.t === "templadora" ? [m.temp / 60, 30 / 60, 33 / 60] : k === "temperatura" && m.t === "enfriadora" ? [m.temp / 210, 0, 40 / 210] : k === "temperatura" && m.t === "autoclave" ? [m.temp / 140, 116 / 140, 128 / 140] : k === "aspereza" ? [sim.sensor(m, k) / 100, 0, 0.02] : k === "grosor" ? [m.capa / 5, 0.4, 0.6] : k === "ester" ? [m.ester / 100, 0.98, 1] : k === "acidez" ? [sim.sensor(m, k) / 30, 14 / 30, 17 / 30] : k === "grasa" ? [sim.sensor(m, k) / 5, 0, 0] : k === "ml" ? [m.ml / 1400, 950 / 1400, 1080 / 1400] : k === "temperatura" ? [m.temp / 260, 140 / 260, 190 / 260] : k === "tueste" ? [m.tostado / 200, 0.475, 0.65] : k === "color" ? [sim.sensor(m, k) / 100, 0.6, 1] : k === "nivel" ? [m.nivel / 100, 0.05, 1] : k === "peso" ? [sim.sensor(m, k) / 200, 0.75, 0.85] : k === "cierre" ? [sim.sensor(m, k) / 150, 95 / 150, 125 / 150] : null]), ...["x", "y", "n"].filter((v) => usaVar(progs[m.t] || [], v)).map((v) => [v, es(m.vars[v])]), ...(contiene(progs[m.t] || [], "senal") || usaVar(progs[m.t] || [], "senal") ? [["señal", sim.senal]] : [])];
    if (m.t === "brazoang") { const k = m.act === "girar" && m.a1 ? m.k : 1, p = m.act === "girar" && m.a1 ? m.a0 : m.ang, q = m.act === "girar" && m.a1 ? m.a1 : m.ang, v = (c) => Math.round(p[c] + (q[c] - p[c]) * k); L.unshift(["base", v("b") + "°", [v("b") / 180, 0, 0]], ["altura", v("a") + "°", [v("a") / 90, 50 / 90, 1]]); }
    if (m.t === "hornop") L.push(["potencia", Math.round(m.pot), [m.pot / 100, 0, 0]]);
    if (m.t === "templadora") L.push(["tina", m.pot > 0 ? "calor" : m.pot < 0 ? "frío" : "cerrada"]);
    if (m.t === "autoclave") L.push(["latas", (m.canasta || []).length + " de 4"], ["válvula", m.pot > 0 ? "vapor" : m.pot < 0 ? "agua" : "cerrada"]);
    if (m.t === "descascaradora") L.push(["cáscara", m.dentro ? m.dentro.casc + " %" : "–", [m.dentro ? m.dentro.casc / 100 : 0, 0, 0.02]]);
    if (m.t === "lijadora") L.push(["fuerza", Math.round(m.pot), [m.pot / 100, 0, 0]]);
    if (m.t === "pasteurizador") L.push(["vapor", Math.round(m.pot), [m.pot / 100, 0, 0]], ["válvula", m.valv ? "adelante" : "retorno"]);
    if (m.t === "descremadora") L.push(["centrífuga", m.motor ? "prendida" : m.rev > 0.12 ? "frenando" : "detenida"], ["leche", m.dentro ? (TIPOS[tipoDe(m.dentro.gr)] || { nombre: "sin tipo" }).nombre : "–"]);
    if (m.t === "enfundadora") L.push(["fondo", m.sello ? "sellado" : "abierto"], ["lámina", m.lam ? "abajo" : "falta bajarla"]);
    if (m.t === "pintadora") L.push(["color", m.color ? `<i class="gota" style="background:${PINTURAS[m.color].c}"></i>${PINTURAS[m.color].nombre}` : "–"]);
    if (m.t === "cortadora") L.push(["punta", "x " + puntaDe(m).x.toFixed(0) + ", y " + puntaDe(m).y.toFixed(0)]);
    h = L.map(([a, b, r]) => `<div><dt>${a}</dt><dd>${b}</dd>${r ? `<span class="regla"><i style="left:${r[1] * 100}%;width:${(r[2] - r[1]) * 100}%"></i><b style="left:${Math.min(100, r[0] * 100).toFixed(0)}%"></b></span>` : ""}</div>`).join("");
    if (m.t === "cortadora") h += corteDe(m);
    if (contiene(progs[m.t] || [], "hoja")) h += hojaDe(m);
    if (m.t === "brazoxy") h += `<div class="cajita" aria-label="La caja vista desde arriba">${[1, 2].flatMap((y) => [1, 2, 3].map((x) => `<span class="${m.caja.some((c) => c.x === x && c.y === y) ? "llena" : ""}${m.pos && m.pos.x === x && m.pos.y === y ? " aqui2" : ""}">${x},${y}</span>`)).join("")}</div>`;
    if (m.t === "almacen") h += `<div class="cajita" aria-label="El estante visto de frente">${[2, 1].flatMap((y) => [1, 2, 3].map((x) => `<span class="${!m.np || m.estante[(y - 1) * 3 + x - 1] ? "llena" : ""}${!m.enCinta && m.pos.x === x && m.pos.y === y ? " aqui2" : ""}">${x},${y}</span>`)).join("")}</div>`;
    if (m.t === "pasteurizador") h += `<div class="banda" aria-label="Dónde va la leche"><i></i>${m.dentro ? `<b style="left:${(m.pos * 100).toFixed(0)}%"></b>` : ""}<small>placas · tubo a 72 °C · válvula</small></div>`;
    if (["llenado", "tapado", "revision"].includes(m.t)) h += `<div class="banda" aria-label="Dónde va la lata"><i></i>${m.lat ? `<b style="left:${(m.pp * 100).toFixed(0)}%"></b>` : ""}<small>${m.motor ? "banda en marcha" : "banda parada"}</small></div>`;
    if (m.tarima && (m.t === "brazoang" || m.t === "paletizador")) h += `<div class="tarimita" aria-label="La tarima vista de frente">${[1, 0].flatMap((p) => [0, 1].map((i) => `<span class="${m.tarima.some((c) => c.i === i && c.h === p) ? "llena" : ""}">${m.t === "brazoang" ? `${[100, 160][i]}, ${[10, 30][p]}` : `piso ${p + 1}`}</span>`)).join("")}</div>`;
    if (m.t === "dosificadora") h += `<div class="tubos">${m.llenos.map((v, i) => `<span class="${m.molde === i + 1 ? "aqui2" : ""}"><i style="height:${Math.min(100, v * 80).toFixed(0)}%"></i><b>${i + 1}</b></span>`).join("")}</div>`;
  }
  if (m && m.t === "ventanilla") h = hojaDe(m);
  if (h !== monU) { M.innerHTML = monU = h; M.hidden = !h; }
}
/* La tabla vista desde arriba: los cortes hechos y la punta. y crece hacia arriba, como en Matemática */
const rejilla = Array.from({ length: TABLA.w + 1 }, (_, i) => `<path d="M${i} 0V${TABLA.h}"/>`).join("") + Array.from({ length: TABLA.h + 1 }, (_, i) => `<path d="M0 ${i}H${TABLA.w}"/>`).join("");
const numeros = Array.from({ length: TABLA.w + 1 }, (_, i) => `<text x="${i}" y="${TABLA.h + 0.62}">${i}</text>`).join("") + Array.from({ length: TABLA.h + 1 }, (_, i) => `<text x="-0.42" y="${TABLA.h - i + 0.16}">${i}</text>`).join("");
const tablaSVG = (dentro, eti, clase = "") => `<svg class="tabla ${clase}" viewBox="-0.8 -0.4 ${TABLA.w + 1.2} ${TABLA.h + 1.2}" role="img" aria-label="${eti}"><rect width="${TABLA.w}" height="${TABLA.h}" rx=".15"/><g class="rej">${rejilla}</g><g class="num">${numeros}</g>${dentro}</svg>`;
const puntaDe = (m) => { const k = (m.act === "cortar" || m.act === "ir") && m.a0 ? m.k : 1, a = m.de0 || m.punta, b = k < 1 ? m.a0 : m.punta; return k < 1 ? { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k } : m.punta; };
const recta = (x, y, a, b) => `<path d="M${x.toFixed(2)} ${(TABLA.h - y).toFixed(2)}L${a.toFixed(2)} ${(TABLA.h - b).toFixed(2)}"/>`;
const corteDe = (m) => { const p = puntaDe(m); return `<div class="lienzoC">${tablaSVG(`<g class="cor">${m.cortes.map(([x, y, a, b]) => recta(x, y, x + a, y + b)).join("")}${m.act === "cortar" && m.de0 ? recta(m.de0.x, m.de0.y, p.x, p.y) : ""}</g><circle class="pun" cx="${p.x.toFixed(2)}" cy="${(TABLA.h - p.y).toFixed(2)}" r=".24"/>`, "El corte visto desde arriba")}</div>`; };
/* La hoja: la ventanilla marca el que toca vender; la máquina, el lugar que dice su n */
const hojaDe = (m) => { const i = m.t === "ventanilla" ? sim.ped + 1 : m.vars.n; return `<div class="hojaP" aria-label="Hoja de pedidos">${sim.hoja.map((c, k) => `<span class="${i === k + 1 ? "aqui2" : ""}" style="background:${PINTURAS[c].c}${c === 2 ? ";color:#3B2618" : ""}" title="${PINTURAS[c].nombre}"><small>${k + 1}</small>${c}</span>`).join("")}</div>`; };
/* ---------- El kit: controles de la pantalla o la placa de verdad ---------- */
const ID = (k) => "k" + k[1].toUpperCase() + k.slice(2), K = (k) => $("#" + ID(k)), esLlave = (k) => KIT[k][3] === 1;
$("#kBots").innerHTML = Object.keys(KIT).filter(esLlave).map((k) => `<button id="${ID(k)}"${k.startsWith("kboton") ? "" : ' class="llave"'}>${{ kboton: "Botón", kboton2: "Botón 2", kcerca: "Obstáculo", kinclina: "Inclinar" }[k]}</button>`).join("");
$("#kReglas").innerHTML = Object.keys(KIT).filter((k) => !esLlave(k)).map((k) => { const t = KIT[k][0].replace(" del kit", ""); return `<label>${t[0].toUpperCase() + t.slice(1)} <input type="range" id="${ID(k)}" min="0" max="${KIT[k][3]}"><b id="${"v" + ID(k).slice(1)}"></b></label>`; }).join("");
/* Solo se muestran los controles que hacen falta: los del ejercicio o los que usan los programas de la fábrica */
const enUso = (f) => sim.m.some((m) => m.gen && f(sim.progs[m.t] || [])), kitUsado = () => { const l = Object.keys(KIT).filter((k) => (paso && (paso.kit || (paso.zona === 9 ? KIT1 : [])).includes(k)) || enUso((p) => usaVar(p, k) || JSON.stringify(p).includes(`"s":"${k}"`))); return l.length ? l : cable.conectada || enUso((p) => contiene(p, "led") || contiene(p, "pito")) ? KIT1 : []; };
function pintaKit() { for (const k of Object.keys(KIT)) if (esLlave(k)) K(k).classList.toggle("on", !!kit[k]); else { K(k).value = kit[k]; $("#v" + ID(k).slice(1)).textContent = kit[k] + KIT[k][1]; } }
function verKit() { const l = kitUsado(), c = cable.datos; $("#kit").hidden = !l.length; for (const k of Object.keys(KIT)) { K(k).disabled = c; (esLlave(k) ? K(k) : K(k).parentElement).hidden = !l.includes(k); } const rojo = enUso((p) => /"l":"[ar]"/.test(JSON.stringify(p))); $("#kLeds").querySelectorAll("[data-l=a],[data-l=r]").forEach((q) => { q.hidden = !rojo; }); $("#kCable").textContent = cable.conectada ? "Desconectar" : "Conectar mi placa"; pintaKit(); }
let ledU = "", pitoU = 0; function verLed() {
  cable.leds(sim.leds); const n = JSON.stringify(sim.leds); if (n !== ledU) { ledU = n; $("#kLeds").querySelectorAll("[data-l]").forEach((q) => q.classList.toggle("on", !!sim.leds[q.dataset.l])); }
  if (sim.pitos !== pitoU) { if (sim.pitos > pitoU) { cable.pito(); if (!cable.conectada) son.suena("buzzer"); const p = $("#kPito"); p.classList.add("on"); setTimeout(() => p.classList.remove("on"), 200); } pitoU = sim.pitos; }
}
const cable = crearCable({ alLeer(q) { Object.assign(kit, q); pintaKit(); }, alCambiar(t) { if (!cable.datos) for (const k of Object.keys(KIT)) if (esLlave(k)) kit[k] = 0; $("#kMsj").textContent = t; verKit(); } });
$("#kCable").onclick = () => cable.tocar();
for (const k of Object.keys(KIT)) if (!esLlave(k)) K(k).oninput = (e) => { kit[k] = +e.target.value; pintaKit(); }; else if (!k.startsWith("kboton")) K(k).onclick = () => { kit[k] = kit[k] ? 0 : 1; pintaKit(); }; else {
  const b = K(k); let t0 = 0; const baja = () => { if (cable.datos || kit[k]) return; t0 = performance.now(); kit[k] = 1; pintaKit(); }, sube = () => { if (cable.datos || !kit[k]) return; setTimeout(() => { if (!cable.datos) kit[k] = 0; pintaKit(); }, Math.max(0, 160 - (performance.now() - t0))); }; /* un toque muy corto igual se alcanza a leer */
  b.addEventListener("pointerdown", baja); addEventListener("pointerup", sube); addEventListener("pointercancel", sube); b.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") baja(); }); b.addEventListener("keyup", sube); b.addEventListener("blur", sube);
}
$("#kPuente").onclick = () => { $("#puenteTxt").value = PUENTE; $("#puente").showModal(); $("#kCopia").focus(); $("#puenteTxt").scrollTop = 0; };
$("#kCopia").onclick = async () => { try { await navigator.clipboard.writeText(PUENTE); } catch { $("#puenteTxt").select(); document.execCommand("copy"); } $("#kCopia").textContent = "¡Copiado!"; setTimeout(() => { $("#kCopia").textContent = "Copiar el programa"; }, 2000); };
function ficha() {
  monitor(); const F = $("#ficha"), m = elegida, tipos = banco ? [banco.t] : programables.filter((t) => sim.m.some((q) => q.t === t)), pest = tipos.length > 1 || !m ? `<div class="pest" role="group" aria-label="Máquinas">${tipos.map((t) => `<button data-t="${t}" aria-pressed="${!!m && m.t === t}">${nom(t)}</button>`).join("")}</div>` : "";
  $("#cuerpo").hidden = !m || !m.gen; $("#solucion").hidden = !(PROFE && paso && paso.edita);
  if (!m) F.innerHTML = `${pest}<h2>${paso && !paso.meta ? "Responde la pregunta" : "Elige una máquina"}</h2><p>${paso && !paso.meta ? "Está en la tarjeta de la fábrica." : "Toca una máquina de la fábrica para ver su programa."}</p>`;
  else {
    const M = MODULOS[m.t], cuantos = sim.m.filter((q) => q.t === m.t).length;
    F.innerHTML = `${pest}${pest ? "" : `<h2>${nom(m.t)}</h2>`}${m.falla ? `<p class="falla">${esc(tx(m.falla))}</p>` : `<p>${tx(M.que)}</p>`}${m.gen && !puedeEditar(m.t) ? "<p><b>Aquí solo se mira:</b> esta máquina ya está programada.</p>" : ""}${!paso && !banco && fab === 6 && M.pro && (PROFE || av.proOn[m.t] || (av.pro[m.t] || []).length) ? `<div class="llave2 nivelP" role="group" aria-label="Nivel de programación"><button data-n="0" aria-pressed="${!esPro(m.t)}">Normal</button><button data-n="1" aria-pressed="${esPro(m.t)}">Avanzado</button></div>` : ""}${m.gen && !banco ? '<button id="fBanco">Probar en el taller</button>' : ""}${m.gen && cuantos > 1 ? `<p>Las ${cuantos} usan este mismo programa.</p>` : ""}${paso ? (paso.meta && paso.meta.bloques && puedeEditar(m.t) ? `<p>Bloques: <b>${contar(progs[m.t] || [])}</b> de ${paso.meta.bloques}</p>` : "") : banco ? "" : `<div class="linea"><button id="fGirar">Girar</button><button id="fMover">Mover</button><button id="fVender">Vender por ${pesos(venta(m.t))}</button></div>`}`;
    if ($("#fBanco")) $("#fBanco").onclick = () => abrirBanco(m.t);
    F.querySelectorAll("[data-n]").forEach((b) => { b.onclick = () => { if (corre) detener(); av.proOn[m.t] = b.dataset.n === "1"; av.progs[m.t] ||= []; guardar(); editor.cerrar(); reiniciar(); elegir(sim.m.find((q) => q.id === m.id)); }; });
    if (!paso && !banco) { $("#fGirar").onclick = () => { const q = mapa().find((k) => k.id === m.id); q.d = (q.d + 1) % 4; cambioMapa(); }; $("#fVender").onclick = () => vender(m); $("#fMover").onclick = () => { empezarObra(m.t, m); }; }
  }
  if (fab === 4 && (paso ? paso.zona > 13 : m && ["meson", "molino", "capas", "tolvas", "tolva"].includes(m.t))) { const b = document.createElement("button"); b.className = "receta"; b.textContent = "Ver las recetas de las frutas"; b.onclick = verFrutas; F.append(b); }
  if (fab === 5 && m && ["cortadora", "troqueladora"].includes(m.t)) { const b = document.createElement("button"); b.className = "receta"; b.textContent = "Ver los planos"; b.onclick = verPlanos; F.append(b); }
  F.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => elegir(sim.m.find((q) => q.t === b.dataset.t)); });
}
$("#solucion").onclick = () => { const s = PROFE[paso.id] || {}; for (const [t, p] of Object.entries(s)) { progs[t] = copia(p); sim.reprogramar(t); } const m = elegida; editor.cerrar(); elegir(m); aviso("Solución cargada en todas las máquinas de este ejercicio."); };

/* ---------- Taller ---------- */
const panel = crearBanco({ $, esc, tx, son, estado: () => ({ banco, sim, corre, fab, pro: !!banco && esPro(banco.t), m: banco && sim.m.find((q) => q.id === banco.cual) }),
  marcha() { if (corre && !banco.frena) return; banco.frena = false; const m = sim.m.find((q) => q.id === banco.cual); if (corre) m.frena = false; else iniciar(); },
  paro() { if (corre) { detener(); son.suena("paro"); } },
  unPaso() { const nuevo = !corre || sim.m.find((q) => q.id === banco.cual).falla; banco.frena = true; if (nuevo) { if (corre) detener(); iniciar(); } const m = sim.m.find((q) => q.id === banco.cual); if (nuevo) return; if (!m.frena) m.frena = true; else m.permiso = true; },
  modo(mano) { if (corre) detener(); banco.mano = mano; banco.frena = false; reiniciar(); elegir(sim.m.find((q) => q.id === banco.cual)); aviso(""); },
  orden(b) { let m = sim.m.find((q) => q.id === banco.cual); if (!corre || m.falla) { if (corre) detener(); iniciar(); m = sim.m.find((q) => q.id === banco.cual); m.gen.next(); } if (m.cola.length < 6) m.cola.push(b); } });
function abrirBanco(t) { if (corre) detener(); obraFuera(); banco = { t, mano: false, frena: false, ...lineaDe(t, fab) }; document.body.className = "leccion"; W.construir({ w: 10, h: 7 }, "Taller", fab); elegida = null; reiniciar(); elegir(sim.m.find((m) => m.id === banco.cual)); pantalla(); }
function cerrarBanco() { const t = banco.t; if (corre) detener(); banco = null; elegida = null; document.body.className = paso ? "leccion" : "libre"; if (paso) W.construir({ w: 10, h: 7 }, `Zona ${FABRICAS[fab].zonas.indexOf(paso.zona) + 1}`, fab); else W.construir(GALPON[F().galpon], F().nombre, fab); reiniciar(); elegir(sim.m.find((m) => m.t === t)); pantalla(); }

/* ---------- Tienda y construcción ---------- */
const mapa = () => F().mapa, venta = (t) => Math.floor(MODULOS[t].precio * 0.8);
const antes7 = (t, M) => (["cinta", "camion", "repartidor"].includes(t) ? 0 : M.fab === 7 ? 1 : 2); // en la de leche, sus máquinas van primero
function tienda() {
  if (paso) return; const T = $("#tienda"), pos = T.scrollLeft;
  T.innerHTML = Object.entries(MODULOS).filter(([t]) => vale(t, fab)).sort(([t, a], [u, b]) => (fab === 7 ? antes7(t, a) - antes7(u, b) : 0)).map(([t, M]) => { const ab = abierto(M.zona), par = misPares().find((p) => p.a === t || p.b === t); return `<button data-t="${t}" class="fichaM ${ab ? (F().dinero < M.precio ? "caro" : "") : "cerrado"}" aria-pressed="${!!obra && obra.t === t}" title="${esc(tx(M.que))}">${par ? `<em class="${par.a === t ? "facil" : "detalle"}">${par.a === t ? "fácil" : "detallada"}</em>` : ""}<img src="${W.fotos[t]}" alt=""><span>${nom(t)}</span><span class="p">${ab ? pesos(M.precio) : "Zona " + (FABRICAS[fab].zonas.indexOf(M.zona) + 1)}</span></button>`; }).join("") + (fab === 4 ? '<button class="especial" id="bFrutas">Frutas y recetas</button>' : "") + (fab === 5 ? '<button class="especial" id="bPlanos">Planos de las figuras</button>' : "") + (fab > 1 ? '<button class="especial" id="bPares">Comparar las dos maneras</button>' : "") + `<button class="especial" id="bMejoras">Mejoras, espacio y colores</button>`; T.scrollLeft = pos;
  T.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => { const t = b.dataset.t, M = MODULOS[t]; if (!abierto(M.zona)) return aviso(`Para comprar ${nom(t).toLowerCase()} primero pasa la zona ${FABRICAS[fab].zonas.indexOf(M.zona) + 1} en el mapa.`); if (obra && obra.t === t && !obra.mueve) return obraFuera(); empezarObra(t); }; }); $("#bMejoras").onclick = mejoras; if (fab > 1) $("#bPares").onclick = verPares; if (fab === 4) $("#bFrutas").onclick = verFrutas; if (fab === 5) $("#bPlanos").onclick = verPlanos;
}
const misPares = () => (fab === 1 ? [] : PARES.filter((p) => vale(p.a, fab) && vale(p.b, fab)));
function verPares() {
  $("#pTit").textContent = "Dos maneras de hacer cada proceso"; $("#pTit").nextElementSibling.textContent = "Las dos sirven y se pueden mezclar. Escoge según tu dinero y lo que sepas programar.";
  $("#pCuerpo").innerHTML = misPares().map((p) => `<h3>${tx(p.que)}</h3><div class="dos">${[[p.a, p.va, "Fácil"], [p.b, p.vb, "Detallada"]].map(([t, q, e]) => `<div><img src="${W.fotos[t]}" alt=""><div><b>${nom(t)}</b> · ${pesos(MODULOS[t].precio)}<br><small>${e}${abierto(MODULOS[t].zona) ? "" : `. Se abre en la zona ${FABRICAS[fab].zonas.indexOf(MODULOS[t].zona) + 1}`}</small></div><p>${tx(q)}</p></div>`).join("")}</div>`).join(""); $("#pares").showModal(); $("#pares").scrollTop = 0;
}
/* Recetario: cómo se prepara cada fruta, cuánto cuesta y cuánto paga. Cuál conviene lo descubren ellos */
function verFrutas() {
  const B = etapas(4).barra.valor; $("#pTit").textContent = "Frutas y recetas"; $("#pTit").nextElementSibling.textContent = "Cada fruta se trata a su manera. Las que dan más trabajo pagan más, pero también cuestan más y se demoran."; $("#pCuerpo").innerHTML = `<div class="dos frutas">${Object.entries(FRUTAS).sort((a, b) => a[1].v - b[1].v).map(([k, f]) => `<div><img src="${W.fotos["f_" + k]}" alt=""><div><b>${f.nombre[0].toUpperCase() + f.nombre.slice(1)}</b> · ${f.dif}<br><small>Cuesta ${pesos(f.costo)}. La paleta se vende en ${pesos(B * f.v)}.</small></div><ol>${f.como.map((q) => `<li>${q}</li>`).join("")}<li>Batir ${f.vueltas} vueltas en el mezclador.</li></ol></div>`).join("")}<div class="salcedo"><i aria-hidden="true"></i><div><b>Helado de Salcedo</b> · Para expertos<br><small>4 capas de fruta en la misma paleta.</small></div><p>Vale el promedio de sus frutas, y además: con 2 sabores distintos, 20 % más; con 3, 45 % más; con 4, 75 % más.</p></div></div>`; $("#pares").showModal(); $("#pares").scrollTop = 0;
}
/* Los planos muestran los puntos; pasarlos a cortes es trabajo del alumno */
function verPlanos() {
  const B = etapas(5).barra.valor; $("#pTit").textContent = "Planos de las figuras"; $("#pTit").nextElementSibling.textContent = "El punto verde es un buen lugar para empezar, y los números dicen el orden. Puedes cortar en otro orden: cuenta el dibujo terminado.";
  $("#pCuerpo").innerHTML = `<div class="dos planos">${Object.entries(FIGURAS).map(([k, f]) => { const p = puntosDe(k); return `<div><div><b>${f.nombre[0].toUpperCase() + f.nombre.slice(1)}</b> · ${f.dif}<br><small>${p.length} cortes. Terminada vale ${pesos(B * f.v)}.</small></div>${tablaSVG(`<path class="cor lleno" d="M${p.map(([x, y]) => x + " " + (TABLA.h - y)).join("L")}Z"/>${p.map(([x, y], i) => `<g class="pto${i ? "" : " ini"}"><circle cx="${x}" cy="${TABLA.h - y}" r=".27"/><text x="${x}" y="${TABLA.h - y + 0.13}">${i + 1}</text></g>`).join("")}`, "Plano: " + f.nombre)}</div>`; }).join("")}</div>`; $("#pares").showModal(); $("#pares").scrollTop = 0;
}
function empezarObra(t, mueve) { if (corre) detener(); if (sim.t) { reiniciar(); if (mueve) mueve = sim.m.find((m) => m.id === mueve.id); } obra = { t, d: mueve ? mueve.d : obra ? obra.d : 0, mueve }; $("#lienzo").classList.add("obra"); W.ctl.enableRotate = false; $("#obra").hidden = false; $("#obraTxt").textContent = mueve ? "Toca el nuevo lugar" : dibuja(t) ? "Arrastra para dibujar el camino" : `Toca dónde poner: ${nom(t).toLowerCase()}`; aviso(""); tienda(); marcador(); }
function obraFuera() { if (!obra) return; obra = null; $("#lienzo").classList.remove("obra"); W.ctl.enableRotate = true; $("#obra").hidden = true; W.fantasma(null); tienda(); }
const dibuja = (t) => t === "cinta" || t === "linea"; // se ponen arrastrando
const ocupada = (x, y) => mapa().find((m) => m.x === x && m.y === y);
function cambioMapa() { guardar(); const id = elegida && elegida.id; reiniciar(); elegida = null; if (id) elegir(sim.m.find((m) => m.id === id)); else ficha(); tienda(); marcador(); }
function poner(x, y, d) { const o = ocupada(x, y); if (obra.mueve) { if (o && o.id !== obra.mueve.id) return aviso("Ese lugar está ocupado.", true); const q = mapa().find((m) => m.id === obra.mueve.id); Object.assign(q, { x, y, d }); obraFuera(); cambioMapa(); return true; } if (o) { if (dibuja(obra.t) && o.t === obra.t) { o.d = d; cambioMapa(); return true; } aviso("Ese lugar está ocupado.", true); return false; } if (!pagar(MODULOS[obra.t].precio)) return false; const n = { id: F().sig++, t: obra.t, x, y, d }; mapa().push(n); elegida = null; cambioMapa(); if (MODULOS[n.t].acciones) elegir(sim.m.find((m) => m.id === n.id)); return true; }
function vender(m) { F().mapa = mapa().filter((q) => q.id !== m.id); F().dinero += venta(m.t); dinero(); elegida = null; W.marcar(null); editor.cerrar(); cambioMapa(); }
/* Ratón y dedo: tocar elige; en obra, tocar pone y arrastrar dibuja cintas en la dirección del dedo */
const L = $("#lienzo"); let toque = null;
const mostrarF = (c) => { if (!obra) return; if (!c) return W.fantasma(null); const o = ocupada(c.x, c.y); W.fantasma({ t: obra.t, x: c.x, y: c.y, d: obra.d, ok: !o || (obra.mueve && o.id === obra.mueve.id) || (dibuja(obra.t) && o.t === obra.t) }); };
L.addEventListener("pointerdown", (e) => { if (e.button) return; toque = { x: e.clientX, y: e.clientY, t: performance.now(), c: obra && W.casilla(e.clientX, e.clientY) }; if (obra && dibuja(obra.t) && toque.c) { W.ctl.enabled = false; } });
L.addEventListener("pointermove", (e) => {
  if (!obra) return; const c = W.casilla(e.clientX, e.clientY);
  if (toque && toque.c && dibuja(obra.t) && !obra.mueve && c && (e.buttons & 1) && (c.x !== toque.c.x || c.y !== toque.c.y)) { /* avanza casilla por casilla: cada una apunta a la siguiente */
    for (let i = 0; i < 20 && (c.x !== toque.c.x || c.y !== toque.c.y); i++) { const dx = c.x - toque.c.x, dy = c.y - toque.c.y, d = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3; obra.d = d; const o = ocupada(toque.c.x, toque.c.y); if (!o || o.t === obra.t) { if (poner(toque.c.x, toque.c.y, d) === false) break; } toque.c = { x: toque.c.x + DIR[d][0], y: toque.c.y + DIR[d][1] }; toque.dibujo = true; }
  }
  mostrarF(c);
});
addEventListener("pointerup", (e) => {
  W.ctl.enabled = true; if (!toque) return; const q = toque; toque = null; const quieto = Math.hypot(e.clientX - q.x, e.clientY - q.y) < 7;
  if (obra) { if (q.dibujo) { const o = q.c && ocupada(q.c.x, q.c.y); if (q.c && !o) poner(q.c.x, q.c.y, obra.d); } else if (quieto && q.c) poner(q.c.x, q.c.y, obra.d); else if (quieto) aviso("Ahí no hay espacio de la fábrica."); return; }
  if (quieto && e.target === L && !banco) { const m = W.tocada(e.clientX, e.clientY); if (m && (!paso || m.gen)) elegir(m); else if (!paso) elegir(null); }
});
L.addEventListener("pointerleave", () => W.fantasma(null)); L.addEventListener("contextmenu", (e) => { e.preventDefault(); });
const rotar = () => { if (obra) { obra.d = (obra.d + 1) % 4; aviso(`Ahora apunta ${["a la derecha", "hacia el frente", "a la izquierda", "hacia el fondo"][obra.d]}.`); } };
$("#rotar").onclick = rotar; $("#noObra").onclick = obraFuera;
addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT" || document.querySelector("dialog[open]")) return; if (e.key === "r" || e.key === "R") { if (obra) rotar(); else if (!paso && !banco && elegida) $("#fGirar").click(); } else if (e.key === "Escape") obraFuera(); });

/* ---------- Mejoras ---------- */
function mejoras() {
  const V = F(), C = $("#mCuerpo"), g = GALPON[V.galpon + 1], mios = Object.keys(PRECIO_NIVEL).filter((t) => V.mapa.some((m) => m.t === t));
  C.innerHTML = `<h3>Máquinas más rápidas</h3><p>La mejora vale para todas las de ese tipo.${fab > 2 ? "" : " Ojo: un tostador mejorado tuesta más rápido, así que tendrás que cambiar cuánto espera."}</p>${mios.map((t) => { const n = V.niveles[t] || 0, p = PRECIO_NIVEL[t][n]; return `<div class="fila"><img src="${W.fotos[t]}" alt=""><div><b>${nom(t)}</b>, nivel ${n + 1}<br>${p ? `${es(NIVELES[n], 2)}× → ${es(NIVELES[n + 1], 2)}× de velocidad` : "Ya es la más rápida"}</div>${p ? `<button data-n="${t}">${pesos(p)}</button>` : ""}</div>`; }).join("")}<h3>Más espacio</h3><div class="fila"><div>${g ? `Agranda el galpón a ${g.w} × ${g.h} casillas` : "Tu galpón ya es el más grande"}</div>${g ? `<button id="mG">${pesos(g.precio)}</button>` : ""}</div><h3>Color de las máquinas</h3><div class="cols">${Object.entries(COLORES).map(([k, c]) => `<button data-c="${k}" aria-pressed="${V.color === k}"><i style="background:${c.c}"></i>${c.nombre}${V.colores.includes(k) ? "" : " · " + pesos(c.precio)}</button>`).join("")}</div><h3><label for="nombre">Nombre de tu fábrica</label></h3><p><input id="nombre" maxlength="26" value="${esc(V.nombre)}" autocomplete="off"></p>`;
  const otra = () => { mejoras(); tienda(); }; C.querySelectorAll("[data-n]").forEach((b) => { b.onclick = () => { const t = b.dataset.n, n = V.niveles[t] || 0; if (V.dinero < PRECIO_NIVEL[t][n]) return falta(b); pagar(PRECIO_NIVEL[t][n]); V.niveles[t] = n + 1; cambioMapa(); otra(); }; });
  const falta = (b) => { b.textContent = "Te falta dinero"; }; if (g) $("#mG").onclick = (e) => { if (V.dinero < g.precio) return falta(e.target); pagar(g.precio); const dx = Math.floor((g.w - GALPON[V.galpon].w) / 2), dy = Math.floor((g.h - GALPON[V.galpon].h) / 2); V.galpon++; V.mapa.forEach((m) => { m.x += dx; m.y += dy; }); W.construir(g); cambioMapa(); otra(); };
  C.querySelectorAll("[data-c]").forEach((b) => { b.onclick = () => { const k = b.dataset.c; if (!V.colores.includes(k)) { if (V.dinero < COLORES[k].precio) return falta(b); pagar(COLORES[k].precio); V.colores.push(k); } V.color = k; guardar(); W.pintar(COLORES[k].c, fab); otra(); }; });
  $("#nombre").onchange = (e) => { V.nombre = e.target.value.trim() || "Mi fábrica"; guardar(); W.construir(GALPON[V.galpon], V.nombre); }; if (!$("#mejoras").open) $("#mejoras").showModal();
}

/* ---------- Lecciones ---------- */
/* Desde el mapa se entra a la fábrica que se está viendo, si ya es suya */
function miFabrica() { const f = pag.fabVista; if (pag.lugar !== "inicio" && fabs()[f]) av.actual = f; abrirFabrica(); }
/* Inicio, mapa y lista de ejercicios: están en paginas.js */
const pag = crearPaginas({ $, esc, av, abierto, minus, profe: !!PROFE, tx: texto, nom: (t, f) => texto(MODULOS[t].nombre, f), parar() { if (corre) detener(); obraFuera(); }, abrirPaso, abrirFabrica, cerrarBanco, verFabricas,
  miFabrica,
  hay(t, id) { if (id) abrirPaso(id); else abrirFabrica(); return programables.includes(t) && !!vale(t, fab); }, abrirBanco });
$("#bFabrica").onclick = miFabrica; $("#bFabricas").onclick = verFabricas;
/* ---------- El diploma ---------- */
/* Se gana con seis fábricas; al pasar la de leche, el diploma dice siete */
function verDiploma() {
  const hechas = Object.values(FABRICAS).filter((q) => abierto(q.zonas.at(-1))).map((q) => q.corto.toLowerCase());
  const hoja = () => { const Q = fabs(), l = PASOS.filter((p) => av.hechos[p.id]), n = (t) => l.filter((p) => (t === "pro" ? p.pro : p.tipo === t)).length; $("#dHoja").innerHTML = `<p class="feria">Gran feria industrial</p><h2>Diploma de automatización</h2><p>Este diploma es para</p><p class="nom" id="dNom">${esc(av.quien || "") || "&nbsp;"}</p><p>por programar ${hechas.length > 6 ? "siete" : "seis"} fábricas: ${hechas.slice(0, -1).join(", ")} y ${hechas.at(-1)}.<br>Usó repeticiones, variables, sensores, decisiones, funciones, señales, listas y control con cuentas.</p><div class="sellos">${Object.keys(FABRICAS).map((f) => `<svg viewBox="-24 -24 48 48" aria-hidden="true"><circle r="23" fill="${TONO[f]}"/><circle r="19.500" fill="#FFF6E4" stroke="#E3B04B" stroke-width="1.500"/><g transform="scale(.72)">${PRODUCTO[f]}</g></svg>`).join("")}</div><div class="logros"><span><b>${l.length} de ${PASOS.length}</b>pasos hechos</span>${[["dificil", "difíciles ★"], ["extremo", "extremos ★★"], ["pro", "motor por motor"]].map(([t, q]) => (n(t) ? `<span><b>${n(t)}</b>${q}</span>` : "")).join("")}${Object.values(Q).some((q) => q && q.record) ? `<span><b>${pesos(Math.round(Math.max(...Object.values(Q).map((q) => (q ? q.record : 0)))))}</b>mejor turno</span>` : ""}</div><p>${new Date().toLocaleDateString("es-EC", { day: "numeric", month: "long", year: "numeric" })}</p><div class="firmas"><span>Estudiante</span><span>Docente</span></div>`; };
  $("#dQuien").value = av.quien || ""; hoja(); $("#dQuien").oninput = (e) => { av.quien = e.target.value.trim(); guardar(); hoja(); }; $("#dImprime").onclick = () => print(); $("#diploma").showModal();
}
/* ---------- Las fábricas y la competencia ---------- */
function verFabricas() {
  if (corre) detener(); const Q = fabs();
  $("#gCuerpo").innerHTML = Object.entries(FABRICAS).map(([n, q]) => { const k = +n, f = Q[k], A0 = Q[k - 1], pasada = k > 1 && abierto(FABRICAS[k - 1].zonas.at(-1)), puede = f || (pasada && A0 && A0.dinero >= q.precio); return `<div class="fab f${k}"><b>${k}. ${q.nombre}</b><p>${q.que}</p>${f ? `<p>Mejor turno: <b>${pesos(Math.round(f.record))}</b> · En caja: <b>${pesos(Math.floor(f.dinero))}</b></p>` : `<p>${!pasada ? `Se abre al pasar las zonas de la ${minus(k - 1)}.` : !A0 ? `Primero compra la ${minus(k - 1)}.` : `Cuesta ${pesos(q.precio)} y se paga con la caja de la ${minus(k - 1)}, donde tienes ${pesos(Math.floor(A0.dinero))}. Empieza pequeña, con ${pesos(INICIO)}.`}</p>`}<button data-f="${k}"${puede ? "" : " disabled"}>${f ? (pag.lugar === "fabrica" && av.actual === k ? "Estás aquí" : "Entrar") : `Comprar por ${pesos(q.precio)}`}</button></div>`; }).join("") + `<div class="fab fD"><b>Tu diploma</b><p>${abierto(24) ? `Pasaste ${abierto(28) ? "las siete" : "seis"} fábricas. Ponle tu nombre e imprímelo.${abierto(28) ? "" : " Con la de leche dirá siete."}` : "Se gana al pasar las zonas de la fábrica de enlatados."}</p><button id="bDiploma"${abierto(24) ? "" : " disabled"}>Ver mi diploma</button></div>`; $("#bDiploma").onclick = () => { $("#fabricas").close(); verDiploma(); };
  $("#gCuerpo").querySelectorAll("[data-f]").forEach((b) => { b.onclick = () => { const k = +b.dataset.f; if (!fabs()[k]) { fabs()[k - 1].dinero -= FABRICAS[k].precio; av["f" + k] = nuevaFabrica(k); } av.actual = k; guardar(); $("#fabricas").close(); abrirFabrica(); }; });
  $("#quien").value = av.quien || ""; $("#copiar").textContent = "Copiar mi código"; $("#fabricas").showModal();
}
$("#copiar").onclick = async () => {
  const q = $("#quien").value.trim(); if (!q) { $("#quien").focus(); $("#copiar").textContent = "Falta tu nombre"; return; } av.quien = q; guardar(); const c = await hacerCodigo(q, fabs(), av.progs, activosPro());
  try { await navigator.clipboard.writeText(c); } catch { const t = document.createElement("textarea"); t.value = c; $("#fabricas").append(t); t.select(); document.execCommand("copy"); t.remove(); } $("#copiar").textContent = "¡Copiado!";
};
$("#comparar").onclick = async () => {
  const l = $("#codigos").value.split(/\s+/).filter(Boolean), r = [], malos = []; for (const [i, c] of l.entries()) { try { r.push(await correrCodigo(c)); } catch { malos.push(i + 1); } } r.sort((a, b) => b.total - a.total);
  $("#puestos").innerHTML = (r.length ? `<table><tr><th>Puesto</th><th>Nombre</th>${Object.values(FABRICAS).map((f) => `<th>${f.corto}</th>`).join("")}<th>Total por turno</th><th>Invertido</th></tr>${r.map((q, i) => `<tr><td>${i + 1}</td><td>${esc(q.quien)}</td>${Object.keys(FABRICAS).map((k) => `<td>${q.fab[k] === undefined ? "–" : pesos(q.fab[k])}</td>`).join("")}<td><b>${pesos(q.total)}</b></td><td>${pesos(q.inversion)}</td></tr>`).join("")}</table>` : "") + (malos.length ? `<p class="cons">No se pudo leer el código ${malos.join(", ")}. Pide que lo copien otra vez completo.</p>` : l.length ? "" : `<p class="cons">Pega al menos un código.</p>`);
};
$("#iniciar").onclick = iniciar;
const sonBoton = () => { const n = son.nivel, b = $("#son"), t = "Sonido: " + ["apagado", "suave", "fuerte"][n]; b.title = t; b.setAttribute("aria-label", t); b.innerHTML = `<svg viewBox="0 0 28 24" width="25" height="21" aria-hidden="true"><path d="M3 9h5l6-5v16l-6-5H3z" fill="#3B2618"/><g fill="none" stroke="#3B2618" stroke-width="2.4" stroke-linecap="round">${n ? '<path d="M18 9q2.500 3 0 6"/>' : '<path d="M18 9l6 6M24 9l-6 6"/>'}${n > 1 ? '<path d="M21.500 5.500q5.500 6.500 0 13"/>' : ""}</g></svg>`; }; sonBoton(); $("#son").onclick = () => { son.cambiar(); sonBoton(); };
$("#vel").onclick = () => { vel = vel === 1 ? 2 : vel === 2 ? 4 : 1; $("#vel").textContent = "×" + vel; };
$("#gIzq").onclick = () => W.girar(-0.4); $("#gDer").onclick = () => W.girar(0.4); $("#zMas").onclick = () => W.zoom(0.85); $("#zMen").onclick = () => W.zoom(1.18); $("#cIni").onclick = encuadrar;
$("#verCod").onclick = () => { const c = $("#codigo"); c.hidden = !c.hidden; $("#verCod").setAttribute("aria-pressed", !c.hidden); };

let tTam = 0; addEventListener("resize", () => { clearTimeout(tTam); tTam = setTimeout(encuadrar, 150); });

/* ---------- Prueba de velocidad: abrir con #velocidad al final de la dirección ---------- */
let prueba = null;
function pruebaVelocidad() {
  const g = GALPON[2], P = { tolva: [A("soltar"), { a: "esperar", s: 2.7 }], horno: [A("recibir"), A("encender"), { a: "esperar", s: 2.5 }, A("apagar"), A("entregar")], molino: [A("recibir"), { a: "repetir", n: 4, c: [A("girar")] }, A("entregar")], moldeadora: [A("recibir"), { a: "repetir", n: 4, c: [A("llenar")] }, { a: "esperar", s: 1.2 }, A("entregar")], brazo: [{ a: "repetir", n: 6, c: [A("tomar"), A("poner")] }, A("cerrar")] }, F = ["tolva", "cinta", "cinta", "horno", "cinta", "cinta", "molino", "cinta", "cinta", "moldeadora", "cinta", "cinta", "brazo", "cinta", "cinta", "camion"], mapa = [];
  for (let y = 0; y < g.h; y++) F.forEach((t, x) => mapa.push({ id: y * 100 + x, t, x, y, d: 0 })); fab = 1; W.pintar(COLORES.menta.c, 1); W.construir(g, "Prueba de velocidad", 1); progs = P; paso = { id: "prueba", mapa, tit: "Prueba de velocidad", zona: 1, tipo: "aprende", texto: `Fábrica llena: ${mapa.length} módulos trabajando a la vez. Espera 20 segundos sin tocar nada.` }; document.body.className = "leccion"; reiniciar(); paso.meta = { e: "caja", n: 1e9, s: 1e9 }; paso.edita = []; pantalla(); corre = true; boton(); prueba = { t0: 0, n: 0 };
}
function medirPrueba(t) { if (!prueba.t0) { prueba.t0 = t; prueba.n = 0; prueba.d0 = t; } prueba.n++; if (t - prueba.d0 > 20000) { const f = prueba.n / ((t - prueba.d0) / 1000), n = W.calidad; prueba = null; detener(); premio(false); $("#fTit").textContent = "Resultado de esta computadora"; $("#fCuerpo").innerHTML = `<p class="gran">${Math.round(f)} cuadros por segundo</p><p class="cons">${f >= 40 ? "Va muy bien, incluso con la fábrica llena." : f >= 24 ? "Se puede jugar bien con la fábrica llena." : "Va lenta con la fábrica llena. Avísale al profesor este resultado."}</p><p>Calidad de imagen usada: ${["alta", "media", "sin sombras", "baja"][n]}. Se ajusta sola.</p>`; botones([["Ir a mi fábrica", "si", abrirFabrica]]); $("#fin").showModal(); } }

document.fonts.load('800 40px "Baloo 2"').catch(() => {}).then(() => { if (location.hash === "#velocidad") { W.pintar(COLORES.menta.c); sim = new Sim({ mapa: [] }); pruebaVelocidad(); } else { const d = location.hash.slice(1); pag.mudo(abrirFabrica); pag.abrir(d); } requestAnimationFrame(bucle); });
window.__fabrica = { son, get banco() { return banco; }, abrirBanco, evaluar: () => (paso && paso.meta && !banco ? evaluar(paso, sim).gano : null), get sim() { return sim; }, get paso() { return paso; }, get kit() { return kit; }, av, W, PASOS, abrirPaso, abrirFabrica, pag, codigo: () => hacerCodigo(av.quien || "Yo", fabs(), av.progs, activosPro()) };
