"use strict";
/* Pantalla de la prueba técnica: armar un robot, ponerlo a correr contra los de ejemplo y medir cómo va el 3D en esta PC. */
const $ = (s) => document.querySelector(s), esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), coma = (n, d = 1) => n.toFixed(d).replace(".", ",");
const CLAVE = "tallerRobots_v1", VERSION = 2; /* al cambiar las piezas o la física sube VERSION: el robot se conserva y los récords viejos se borran */
/* Robots de ejemplo: cada uno gana en una pista distinta (lo comprueba tests/probar_taller.js) */
const EJEMPLOS_R = [
  { nombre: "Rayo", color: "#E08A00", color2: "#2B2F3A", chasis: "ancho", ruedas: "finas", motores: "rapidos", bateria: "litio", apoyo: "bola", cara: "visor", arriba: "aleron", sensores: 2, separacion: 5, avance: 11, programa: "basico", giro: "cerrado", recta: 255, curva: 255 },
  { nombre: "Culebra", color: "#23A455", color2: "#F5C518", chasis: "largo", ruedas: "finas", motores: "medios", bateria: "litio", apoyo: "bola", cara: "sapo", arriba: "bandera", sensores: 3, separacion: 4, avance: 11, programa: "memoria", giro: "cerrado", recta: 255, curva: 255 },
  { nombre: "Pulga", color: "#7A3FC2", color2: "#E2559A", chasis: "compacto", ruedas: "medianas", motores: "fuertes", bateria: "litio", apoyo: "giratoria", cara: "antenas", material: "pintado", sensores: 3, separacion: 3, avance: 13, programa: "memoria", giro: "cerrado", recta: 255, curva: 255 },
  { nombre: "Oso", color: "#2E6FCE", color2: "#F2F2EE", chasis: "cuatro", ruedas: "grandes", motores: "fuertes", bateria: "pilas", cara: "monstruo", arriba: "jaula", sensores: 2, separacion: 4, avance: 15, programa: "basico", giro: "trompo", recta: 255, curva: 240 },
].map(limpiarRobot);
let mio = limpiarRobot({}), mejores = {};
try { const d = JSON.parse(localStorage.getItem(CLAVE) || "{}"); mio = limpiarRobot(d.robot); if (d.v === VERSION) for (const k in PISTAS) if (d.mejores && d.mejores[k] > 0) mejores[k] = Number(d.mejores[k]); } catch (e) { /* sin almacenamiento o dañado: se empieza con el robot de fábrica */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ v: VERSION, robot: mio, mejores })); } catch (e) { /* bloqueado: vale solo en esta sesión */ } };

let pantalla = "armar", ver = 0, idPista = "ovalo", quienes = [true, true, true, true, true], pest = "base", sep = 0, camara = "arriba", mundo = null, corredores = [], corriendo = false, espera = 0, acum = 0, hubo = false, girando = true;
const todos = () => [mio, ...EJEMPLOS_R], enPista = () => todos().filter((_, i) => quienes[i]);

/* ---------- 3D ---------- */
function montar(def) {
  if (mundo) mundo.cerrar(); const c = document.createElement("canvas"); c.setAttribute("aria-label", "Vista 3D"); $("#lienzo").replaceChildren(c); mundo = Mundo3D.crear(c, def);
  if (!mundo) { $("#lienzo").innerHTML = '<p class="av mal" style="margin:20px">Esta PC no puede mostrar 3D (no tiene WebGL). Prueba con Chrome o Edge actualizado.</p>'; return; }
  const P = new Map(); let d0 = 0;
  c.onpointerdown = (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); girando = false; d0 = 0; };
  c.onpointermove = (e) => { const a = P.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) { if (camara === "seguir" && pantalla === "correr") mundo.cam.pitch = Math.max(0.2, Math.min(1.4, mundo.cam.pitch + dy * 0.006)); else mundo.girar(dx, dy); } else { const [u, v] = [...P.values()], d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (d0) mundo.acercar(d0 / d); d0 = d; } };
  c.onpointerup = c.onpointercancel = (e) => { P.delete(e.pointerId); d0 = 0; };
  c.addEventListener("wheel", (e) => { e.preventDefault(); mundo.acercar(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
}
function montarTaller() { const r = todos()[ver], cam = mundo && pantalla === "armar" && mundo._taller ? { ...mundo.cam } : null; montar(escenaTaller(r, sep)); if (!mundo) return; mundo._taller = true; if (cam) Object.assign(mundo.cam, cam); colocar3d(mundo, r, 0, { x: 0, y: 0, a: 0, gi: 0, gd: 0 }, sep); for (const s of sensoresDe(r)) prende(0, s.pin, Math.abs(s.y) * 100 < CINTA / 2 ? 1 : 0); }
const prende = (k, pin, v) => { mundo.encender(`s${k}_${pin}`, v); mundo.encender(`o${k}_${pin}`, v); };
function montarPista() { const L = enPista(); montar(escenaPista(idPista, L)); corredores = L.map((r) => new Corredor(r, pistaLista(idPista))); corriendo = false; hubo = false; acum = 0; if (!mundo) return; mundo.grupo("linea", { ez: 0.05 }); ponerCamara(camara); pintarCorredores(); }
function pintarCorredores() { corredores.forEach((c, k) => { colocar3d(mundo, c.r, k, c); for (const s of c.sen) prende(k, s.pin, s.ve); }); }
function ponerCamara(c) { camara = c; if (!mundo || pantalla !== "correr") return; if (c === "seguir") { mundo.cam.dist = 95; mundo.cam.pitch = 0.55; const q = lider(); if (q) mundo.cam.yaw = q.a + Math.PI; } else { mundo.inicial(); const l = $("#lienzo"), as = l.clientWidth / Math.max(1, l.clientHeight); mundo.cam.dist = Math.max(400 / as, 300); /* que quepa la mesa a lo ancho y a lo alto */ } botonesCamara(); }
const lider = () => { const L = corredores.filter((c) => !c.fin); return (L.length ? L : corredores).reduce((a, b) => (!a || b.avance > a.avance ? b : a), null); };
function botonesCamara() { const B = pantalla === "correr" ? [["arriba", "Toda la pista"], ["seguir", "Seguir al primero"]] : []; $("#camaras").innerHTML = B.map(([k, t]) => `<button data-cam="${k}" class="${camara === k ? "on" : ""}">${t}</button>`).join("") || [[0, "Armado"], [1, "Desarmado"]].map(([k, t]) => `<button data-sep="${k}" class="${sep === k ? "on" : ""}">${t}</button>`).join(""); }

/* ---------- Medidor de cuadros ---------- */
const med = { u: 0, L: [], min: 0, prueba: null };
function medir(t) {
  const d = t - med.u; med.u = t; if (d > 0 && d < 1000) { med.L.push(d); if (med.L.length > 60) med.L.shift(); if (med.prueba) med.prueba.push(d); }
  if (med.L.length > 20 && (medir.n = (medir.n || 0) + 1) % 20 === 0) { const f = 1000 / (med.L.reduce((a, b) => a + b, 0) / med.L.length); $("#fps").textContent = Math.round(f); $("#bPc").className = "chip " + (f < 24 ? "mal" : "bien"); }
}
function cuadro(t) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.1, (t - (cuadro.u || t)) / 1000); cuadro.u = t; medir(t); if (!mundo) return;
  if (pantalla === "armar") { if (girando) mundo.cam.yaw += dt * 0.25; }
  else {
    if (corriendo) {
      if (espera > 0) { espera -= dt; const n = Math.ceil(espera); $("#cuenta").innerHTML = `<span>${n > 0 ? n : "¡Ya!"}</span>`; }
      else { acum += dt; while (acum >= PASO) { acum -= PASO; for (const c of corredores) c.paso(); } const vivos = corredores.filter((c) => !c.fin); $("#cuenta").innerHTML = `<span>${coma(Math.max(...corredores.map((c) => c.t)), 1)} s</span>`; if (corredores.length - vivos.length !== cuadro.fines) { cuadro.fines = corredores.length - vivos.length; info(); } if (!vivos.length) terminar(); }
      pintarCorredores();
    }
    if (camara === "seguir") { const q = lider(); if (q) { const k = 1 - Math.exp(-dt * 5), c = mundo.cam; let g = q.a + Math.PI - c.yaw; g -= Math.round(g / (2 * Math.PI)) * 2 * Math.PI; c.yaw += g * k * 0.6; c.cx += (q.x - c.cx) * k; c.cy += (q.y - c.cy) * k; } }
  }
  mundo.cuadro();
}
function correr() { if (corriendo) { montarPista(); $("#cuenta").textContent = ""; lado(); info(); return; } montarPista(); corriendo = true; espera = 3; cuadro.fines = 0; med.prueba = []; lado(); info(); }
function terminar() {
  corriendo = false; hubo = true; med.ult = med.prueba; med.prueba = null; $("#cuenta").textContent = ""; const y = corredores.find((c) => c.r === mio);
  if (y && y.fin === "llego" && !(mejores[idPista] <= y.t)) { mejores[idPista] = y.t; guardar(); } lado(); info();
}

/* ---------- Paneles ---------- */
/* Tarjetas con el dibujo de cada pieza. «que» es la explicación de la elegida */
const pz = (campo, tabla, r, fijo, col = 3) => `<div class="pz c${col}">${Object.entries(tabla).map(([k, v]) => `<button data-op="${campo}" data-v="${k}" class="${r[campo] === k ? "on" : ""}" ${fijo ? "disabled" : ""} aria-pressed="${r[campo] === k}">${icono(campo, k, r)}<span>${v.nombre}</span><small>${v.cuesta != null ? v.cuesta + " puntos" : v.masa ? Math.round(v.masa * 1000) + " g" : "0 g"}</small></button>`).join("")}</div>${tabla[r[campo]].que ? `<p class="que">${tabla[r[campo]].que}.</p>` : ""}`;
const colores = (campo, t, r, fijo) => `<h3>${t}</h3><div class="cols">${COLORES.map((c) => `<button data-color="${c}" data-campo="${campo}" class="${c === r[campo] ? "on" : ""}" style="background:${c}" ${fijo ? "disabled" : ""} aria-label="Color ${c}"></button>`).join("")}</div>`;
const PEST = {
  base: ["Base", (r, x) => `<h3>Chasis</h3>${pz("chasis", PIEZAS.chasis, r, x)}<h3>Batería</h3>${pz("bateria", PIEZAS.bateria, r, x)}<h3>Material <span>solo cambia el peso</span></h3>${pz("material", ESTILO.material, r, x)}`],
  mover: ["Ruedas", (r, x) => `<h3>Ruedas</h3>${pz("ruedas", PIEZAS.ruedas, r, x)}<h3>Motores</h3>${pz("motores", PIEZAS.motores, r, x)}<h3>Apoyo de adelante</h3>${es4(r) ? '<p class="que">El 4 × 4 se apoya en sus cuatro ruedas: no lleva.</p>' : pz("apoyo", PIEZAS.apoyo, r, x)}`],
  ver: ["Sensores", (r, x) => `<h3>Sensores IR <span>${CUESTA_SENSOR} puntos cada uno</span></h3><div class="op">${[1, 2, 3].map((n) => `<button data-sen="${n}" class="${r.sensores === n ? "on" : ""}" ${x ? "disabled" : ""}>${n}</button>`).join("")}</div>${r.sensores > 1 ? des("separacion", "Separación", " cm", r, x) : ""}${des("avance", "Distancia a las ruedas", " cm", r, x)}<p class="que">Lejos de las ruedas ven antes la curva, pero el robot se mueve más bruscamente. Los ojos se encienden cuando su sensor ve la línea.</p>`],
  estilo: ["Estilo", (r, x) => `<p class="que">No cuesta puntos, pero pesa: un robot más pesado arranca más lento.</p><h3>Cara</h3>${pz("cara", ESTILO.cara, r, x)}<h3>Encima</h3>${pz("arriba", ESTILO.arriba, r, x)}<h3>Adelante</h3>${pz("herramienta", ESTILO.herramienta, r, x)}${r.herramienta === "nada" ? "" : '<p class="que">En las carreras va levantada y solo pesa. Servirá para empujar y cargar en otros retos.</p>'}${colores("color", "Color principal", r, x)}${colores("color2", "Color de los aros y detalles", r, x)}`],
  codigo: ["Código", (r, x) => { const p = PROGRAMAS; return `<h3>Programa</h3><div class="op">${Object.entries(p).map(([k, v]) => `<button data-op="programa" data-v="${k}" class="${r.programa === k ? "on" : ""}" ${x || r.sensores < v.pide ? "disabled" : ""}>${v.nombre}<small>${v.pide === 1 ? "1 sensor" : v.pide + " sensores"}</small></button>`).join("")}</div><p class="que">${p[r.programa].que}</p>
    ${r.programa !== "zigzag" ? des("recta", "Velocidad en recta (PWM)", "", r, x) : ""}${des("curva", "Velocidad en curva (PWM)", "", r, x)}<h3>Tipo de giro</h3>${op("giro", GIROS, r, x)}<button class="sec" data-ino="1">Ver el código Arduino</button>`; }],
};
const op = (campo, tabla, r, fijo) => `<div class="op">${Object.entries(tabla).map(([k, v]) => `<button data-op="${campo}" data-v="${k}" class="${r[campo] === k ? "on" : ""}" ${fijo ? "disabled" : ""} aria-pressed="${r[campo] === k}">${v.nombre}${v.cuesta ? `<small>${v.cuesta} puntos</small>` : ""}</button>`).join("")}</div><p class="que">${tabla[r[campo]].que}.</p>`.replace("..</p>", ".</p>");
const des = (campo, t, u, r, fijo) => `<label class="des"><span>${t}</span><b>${r[campo]}${u}</b><input type="range" data-des="${campo}" min="${RANGOS[campo][0]}" max="${RANGOS[campo][1]}" step="${RANGOS[campo][1] > 50 ? 5 : 1}" value="${r[campo]}" ${fijo ? "disabled" : ""}></label>`;
function lado() {
  const L = todos(), el = $("#lado");
  $("#tArmar").classList.toggle("on", pantalla === "armar"); $("#tCorrer").classList.toggle("on", pantalla === "correr"); $("#ayuda").hidden = false;
  if (pantalla === "correr") {
    el.innerHTML = `<h2>Pista</h2><div class="op">${Object.entries(PISTAS).map(([k, p]) => `<button data-pista="${k}" class="${k === idPista ? "on" : ""}" ${corriendo ? "disabled" : ""}>${p.nombre}</button>`).join("")}</div><p class="que">${PISTAS[idPista].que}.</p>
      <h3>¿Quiénes corren?</h3>${L.map((r, i) => `<label class="chk"><input type="checkbox" data-q="${i}" ${quienes[i] ? "checked" : ""} ${corriendo ? "disabled" : ""}><i class="pto" style="background:${r.color}"></i>${esc(r.nombre)}${i ? "" : " <b>(el tuyo)</b>"}</label>`).join("")}
      <button class="ir ${corriendo ? "para" : ""}" id="bIr" ${enPista().length ? "" : "disabled"}>${corriendo ? "■ Detener" : "▶ Correr"}</button>
      <p class="que">Es contra reloj: los robots no se chocan entre ellos. Gana el que da la vuelta en menos tiempo.</p>`; return;
  }
  const r = L[ver], fijo = ver > 0;
  el.innerHTML = `<div class="rob">${L.map((q, i) => `<button data-ver="${i}" class="${i === ver ? "on" : ""}"><i class="pto" style="background:${q.color}"></i>${esc(i ? q.nombre : "Mi robot")}</button>`).join("")}</div>
    ${fijo ? `<p class="av">${esc(r.nombre)} es un robot de ejemplo: míralo, pero no se cambia.<button class="sec" data-copia="1">Copiar sus piezas a mi robot</button></p>` : `<input class="nom" id="nom" maxlength="16" aria-label="Nombre del robot" value="${esc(r.nombre)}">`}
    <div class="pest" role="tablist">${Object.entries(PEST).map(([k, [t]]) => `<button role="tab" data-pest="${k}" aria-selected="${k === pest}" class="${k === pest ? "on" : ""}">${t}</button>`).join("")}</div>${PEST[pest][1](r, fijo)}`;
}
const barra = (t, v, max, txt) => `<div class="fila"><p>${t}<b>${txt}</b></p><div class="barra"><i style="width:${Math.max(4, Math.min(100, (v / max) * 100))}%"></i></div></div>`;
function porque(c) {
  if (c.fin === "llego") return `Velocidad máxima: ${Math.round(c.punta * 100)} cm/s.`;
  const k = Math.round(c.avance * 100);
  if (c.fin === "fuera") return `Se salió al ${k} % de la vuelta. ${c.r.programa === "basico" ? "Cuando ningún sensor ve la línea, su programa sigue recto. Prueba menos velocidad en recta o un programa con memoria." : "Prueba menos velocidad o un giro más cerrado."}`;
  if (c.fin === "perdido") return `Se quedó dando vueltas al ${k} % de la pista. Prueba otra distancia de sensores o un giro más suave.`;
  return `Se acabó el tiempo al ${k} % de la vuelta.`;
}
function info() {
  const el = $("#info");
  if (pantalla === "armar") {
    const r = todos()[ver], f = fichaDe(r), giro = 0.0014 / f.inercia, $c = costo(r), mal = $c > PRESUPUESTO;
    el.innerHTML = `<h2>Ficha de ${esc(r.nombre)}</h2><div class="fila"><p>Presupuesto<b>${$c} de ${PRESUPUESTO}</b></p><div class="barra ${mal ? "mal" : ""}"><i style="width:${Math.min(100, ($c / PRESUPUESTO) * 100)}%"></i></div></div>
      ${mal ? `<p class="av mal">Te pasaste por ${$c - PRESUPUESTO} puntos. Cambia una pieza o quita un sensor para poder correr.</p>` : ""}
      ${barra("Velocidad máxima", f.vmax, 1.1, Math.round(f.vmax * 100) + " cm/s")}${barra("Arranque", f.empuje, 14, coma(f.empuje) + " m/s²")}${barra("Agarre en curvas", f.agarre - 0.4, 0.5, coma(f.agarre, 2))}${barra("Facilidad para girar", giro, 1, giro > 0.6 ? "alta" : giro > 0.33 ? "media" : "baja")}${barra("Paso por la tierra", 0.6 / f.tierra, 1, f.tierra < 0.9 ? "muy bueno" : f.tierra < 1.2 ? "bueno" : f.tierra < 1.7 ? "regular" : "malo")}
      <div class="fila"><p>Peso<b>${Math.round(f.masa * 1000)} g</b></p>${f.estilo > 0.02 ? `<p class="que">${Math.round(f.estilo * 1000)} g son de estilo.</p>` : ""}</div><p class="av">No hay un robot que gane en todas las pistas. ¿Para cuál armas el tuyo?</p><button class="ir" data-ir="correr">Ir a correr</button>`; return;
  }
  const b = mejores[idPista], pos = [...corredores].sort((x, y) => (y.fin === "llego") - (x.fin === "llego") || (x.fin === "llego" ? x.t - y.t : y.avance - x.avance)), muestra = hubo || corriendo;
  el.innerHTML = `<h2>Resultados</h2>${muestra ? pos.map((c, i) => `<div class="res ${hubo && !i && c.fin === "llego" ? "gana" : ""}"><p><i class="pto" style="background:${c.r.color}"></i><b>${hubo && !i && c.fin === "llego" ? "🏆 " : ""}${esc(c.r.nombre)}</b><span class="t">${c.fin === "llego" ? coma(c.t, 2) + " s" : c.fin ? "No llegó" : "Corriendo…"}</span></p>${c.fin ? `<p class="q">${porque(c)}</p>` : ""}</div>`).join("") : '<p class="que">Elige la pista y presiona Correr.</p>'}
    ${b ? `<p class="av">Tu mejor tiempo en ${PISTAS[idPista].nombre}: <b>${coma(b, 2)} s</b></p>` : ""}${hubo ? '<button class="sec" data-ir="armar">Mejorar mi robot</button>' : ""}`;
}
function ir(p) { if (p === "correr" && costo(mio) > PRESUPUESTO) { ver = 0; pantalla = "armar"; quienes[0] = false; $("#dlgC").innerHTML = `<h2>Tu robot se pasa del presupuesto</h2><p>Correrán solo los de ejemplo. Para que corra el tuyo, bájalo a ${PRESUPUESTO} puntos.</p>`; $("#dlg").showModal(); } else if (p === "correr") quienes[0] = true; pantalla = p; girando = true; $("#cuenta").textContent = ""; if (p === "correr") montarPista(); else { corriendo = false; montarTaller(); } botonesCamara(); lado(); info(); $("#lado").scrollTop = 0; }

/* ---------- Clics ---------- */
function cambia(campo, v) { mio = limpiarRobot({ ...mio, [campo]: v }); if (PROGRAMAS[mio.programa].pide > mio.sensores) mio.programa = mio.sensores === 1 ? "zigzag" : "basico"; guardar(); const y = $("#lado").scrollTop; montarTaller(); lado(); info(); $("#lado").scrollTop = y; }
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (b.id === "tArmar") ir("armar"); else if (b.id === "tCorrer") ir("correr"); else if (d.ir) ir(d.ir);
  else if (b.id === "bIr") correr(); else if (b.id === "bPc") reporte(); else if (d.cam) ponerCamara(d.cam);
  else if (d.ver) { ver = +d.ver; montarTaller(); lado(); info(); }
  else if (d.pista) { idPista = d.pista; montarPista(); lado(); info(); }
  else if (d.op) cambia(d.op, d.v); else if (d.sen) cambia("sensores", +d.sen); else if (d.color) cambia(d.campo, d.color);
  else if (d.pest) { pest = d.pest; lado(); $("#lado").scrollTop = 0; } else if (d.sep) { sep = +d.sep; mundo._taller = false; montarTaller(); botonesCamara(); }
  else if (d.copia) { mio = limpiarRobot({ ...EJEMPLOS_R[ver - 1], nombre: mio.nombre }); ver = 0; guardar(); montarTaller(); lado(); info(); }
  else if (d.ino) { $("#dlgC").innerHTML = `<h2>Código Arduino de ${esc(todos()[ver].nombre)}</h2><p>Es el mismo programa, listo para el Arduino IDE. Negro = ALTA. Motores en 5, 6, 9 y 10; sensores en 2, 3 y 4.</p><pre></pre>`; $("#dlgC pre").textContent = codigoIno(todos()[ver]); $("#dlg").showModal(); }
  else if (d.pc) { const t = $("#dlgC pre").textContent, ok = () => { b.textContent = "✓ Copiado"; }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, () => marcar()); else marcar(); }
});
const marcar = () => { const s = getSelection(), r = document.createRange(); r.selectNodeContents($("#dlgC pre")); s.removeAllRanges(); s.addRange(r); let ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* queda seleccionado para copiar con Ctrl+C */ } $("[data-pc]").textContent = ok ? "✓ Copiado" : "Presiona Ctrl + C"; };
document.addEventListener("input", (e) => { const t = e.target; if (t.dataset.des) { t.parentNode.querySelector("b").textContent = t.value + (["separacion", "avance"].includes(t.dataset.des) ? " cm" : ""); mio = limpiarRobot({ ...mio, [t.dataset.des]: +t.value }); if (["separacion", "avance"].includes(t.dataset.des)) montarTaller(); info(); } else if (t.id === "nom") { mio = limpiarRobot({ ...mio, nombre: t.value }); guardar(); info(); } });
document.addEventListener("change", (e) => { const t = e.target; if (t.dataset.des) guardar(); if (t.dataset.q) { quienes[+t.dataset.q] = t.checked; if (!+t.dataset.q && t.checked && costo(mio) > PRESUPUESTO) { quienes[0] = false; ir("correr"); return; } montarPista(); lado(); info(); } });

/* ---------- Informe de la PC: lo que el profesor manda para decidir cuánto detalle puede tener el 3D ---------- */
function reporte() {
  const L = med.prueba && med.prueba.length > 60 ? med.prueba : med.ult; let gpu = "no se sabe"; try { const g = document.createElement("canvas").getContext("webgl"), x = g.getExtension("WEBGL_debug_renderer_info"); gpu = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER); const q = g.getExtension("WEBGL_lose_context"); if (q) q.loseContext(); } catch (e) { /* sin WebGL */ }
  let t = "Todavía no hay medida: corre una carrera completa con los cuatro robots y vuelve aquí.", v = "";
  if (L && L.length > 60) { const o = [...L].sort((a, b) => a - b), prom = 1000 / (L.reduce((a, b) => a + b, 0) / L.length), peor = 1000 / o[Math.floor(o.length * 0.95)]; v = prom >= 45 ? "Va muy bien: aguanta más detalle." : prom >= 24 ? "Va bien: se puede jugar así." : "Va lento: hay que bajar el detalle."; t = `Taller de Robots 3D · prueba técnica\nCuadros por segundo: ${coma(prom, 0)} (en los peores momentos: ${coma(peor, 0)})\nCalidad del 3D: ${["completa", "sin sombras", "media", "mínima"][mundo ? mundo._calidad : 3]} · motor ${mundo ? mundo.motor : "ninguno"}\nTarjeta de video: ${gpu}\nProcesador: ${navigator.hardwareConcurrency || "?"} hilos · Memoria: ${navigator.deviceMemory ? navigator.deviceMemory + " GB o más" : "no se sabe"}\nPantalla: ${screen.width} × ${screen.height}`; }
  $("#dlgC").innerHTML = `<h2>¿Cómo corre en esta PC?</h2><p><b>${v}</b></p><pre></pre>${v ? '<button class="sec" data-pc="1">Copiar para enviarlo</button>' : ""}`; $("#dlgC pre").textContent = t; $("#dlg").showModal();
}
ir("armar"); requestAnimationFrame(cuadro);
