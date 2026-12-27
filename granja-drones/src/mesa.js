/* La mesa del taller: la placa grande, la cinta de tiempo y cómo corre y se revisa un programa sin dron. Los datos están en taller.js */
Object.assign(ICONO, { parpadear: icono("M12 8a4 4 0 1 0 .01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1"), nota: icono("M9 18V5l10-2v13M9 18a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0zM19 16a3 2.5 0 1 1-6 0 3 2.5 0 0 1 6 0z") });
Object.assign(FRASES, { parpadear: "enciende el LED medio segundo y lo apaga medio segundo.", nota: "suena esa nota durante ese tiempo. En Arduino es «tone»: el número alto suena más agudo." });
Codigo.bloque({
  tipo: "parpadear", clase: "gra", paleta: "parpadear", opciones: aparatos, nuevo: () => ({ type: "parpadear", op: aparatos()[0][0] }),
  html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO.parpadear}<span>parpadear</span>${lista1(b, "op", aparatos(), "LED")}${u.x(b)}</div>`,
  analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); info.func.add("// Medio segundo encendido y medio apagado\nvoid parpadear(int pin) {\n  digitalWrite(pin, HIGH);\n  delay(500);\n  digitalWrite(pin, LOW);\n  delay(500);\n}"); },
  codigo: (b, g, n) => g.linea(`parpadear(${APARATOS[b.op].pin});`, n, b.id),
  async ejecutar(b, x) { await x.env.dron("encender", b.op); await x.env.esperar(500); await x.env.dron("apagar", b.op); await x.env.esperar(500); },
});
const notas = () => Object.entries(NOTAS).map(([k, [t]]) => [k, t]);
Codigo.bloque({
  tipo: "nota", clase: "gra", paleta: "sonar nota", opciones: notas, nuevo: () => ({ type: "nota", op: "do", s: 0.5 }),
  html: (b, u) => `<div class="blk gra" data-b="${b.id}">${ICONO.nota}<span>sonar</span>${lista1(b, "op", notas(), "Nota")}<input class="fld num" data-f="s" type="number" min="0" step="0.1" value="${b.s}" aria-label="Segundos"><span>s</span>${u.x(b)}</div>`,
  codigo(b, g, n) { const ms = Math.round(b.s * 1000); g.linea(`tone(12, ${NOTAS[b.op][1]}, ${ms}); // ${NOTAS[b.op][0]}`, n, b.id); g.linea(`delay(${ms});`, n, b.id); },
  async ejecutar(b, x) { await x.env.dron("sonar", b.op, b.s); await x.env.esperar(Math.round(b.s * 1000)); await x.env.dron("callar"); },
});

/* Lo que entra: botones y perilla. Van entre el pin y GND con INPUT_PULLUP, así que presionado es LOW */
const deBotones = () => Object.keys(M.toca || {}).map((k) => [k, k === "boton1" ? "botón 1" : "botón 2"]), leds = (b) => lista1(b, "op", aparatos(), "LED"), pull = (k, info) => info.ini.add(`pinMode(${DIGITALES[k].pin}, INPUT_PULLUP);`);
const simple = (tipo, clase, paleta, frase, d) => {
  ICONO[tipo] = ICONO[d.icono]; FRASES[tipo] = frase;
  Codigo.bloque({ tipo, clase, paleta, ...d, html: (b, u) => `<div class="blk ${clase}${d.larga ? " larga" : ""}" data-b="${b.id}">${ICONO[tipo]}${d.dentro(b)}${u.x(b)}</div>`, codigo: (b, g, n) => g.linea(d.linea(b), n, b.id) });
};
simple("medirBoton", "note", "leer botón", "lee el botón y escribe 1 (suelto) o 0 (presionado) en el monitor serie. En Arduino es «digitalRead».", { icono: "si", opciones: deBotones, nuevo: () => ({ type: "medirBoton", op: deBotones()[0][0] }), dentro: (b) => `<span>leer</span>${lista1(b, "op", deBotones(), "Botón")}`, linea: (b) => `Serial.println(digitalRead(${DIGITALES[b.op].pin}));`, analizar(b, info) { info.serie = true; pull(b.op, info); }, ejecutar: (b, x) => x.env.anotar(entrada(b.op) ? 0 : 1) });
simple("luzBoton", "gra", "luz con botón", "enciende el LED si el botón está presionado; si no, lo apaga. Lo mira solo en ese instante.", { icono: "encender", opciones: aparatos, campos: () => ({ boton: deBotones() }), nuevo: () => ({ type: "luzBoton", op: aparatos()[0][0], boton: deBotones()[0][0] }), dentro: (b) => `${leds(b)}<span>con</span>${lista1(b, "boton", deBotones(), "Botón")}`, linea: (b) => `digitalWrite(${APARATOS[b.op].pin}, digitalRead(${DIGITALES[b.boton].pin}) == LOW);`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); pull(b.boton, info); }, ejecutar: (b, x) => x.env.dron(entrada(b.boton) ? "encender" : "apagar", b.op) });
simple("esperaBoton", "ctrl", "esperar botón", "detiene el programa hasta que alguien presiona ese botón.", { icono: "wait", opciones: deBotones, nuevo: () => ({ type: "esperaBoton", op: deBotones()[0][0] }), dentro: (b) => `<span>esperar</span>${lista1(b, "op", deBotones(), "Botón")}`, linea: (b) => `while (digitalRead(${DIGITALES[b.op].pin}) == HIGH) {}`, analizar: (b, info) => pull(b.op, info), async ejecutar(b, x) { while (!entrada(b.op)) await x.env.esperar(TIC); } });
simple("medirPerilla", "note", "leer perilla", "lee la perilla y escribe su número, de 0 a 1023, en el monitor serie. En Arduino es «analogRead».", { icono: "medir", nuevo: () => ({ type: "medirPerilla" }), dentro: () => "<span>leer perilla</span>", linea: () => "Serial.println(analogRead(A3));", analizar(b, info) { info.serie = true; }, ejecutar: (b, x) => x.env.anotar(entrada("perilla")) });
simple("brillo", "gra", "brillo", "pone el LED con ese brillo: 0 es apagado y 255 es todo. En Arduino es «analogWrite».", { icono: "luz", opciones: aparatos, numeros: ["v"], nuevo: () => ({ type: "brillo", op: aparatos()[0][0], v: 128 }), dentro: (b) => `<span>brillo</span>${leds(b)}<input class="fld num" data-f="v" type="number" min="0" max="255" value="${b.v}" aria-label="Brillo">`, linea: (b) => `analogWrite(${APARATOS[b.op].pin}, ${b.v});`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); }, ejecutar: (b, x) => x.env.dron("brillo", b.op, b.v) });
simple("brilloPerilla", "gra", "brillo con perilla", "lee la perilla y pone el LED con ese brillo. Divide para 4 porque 1023 es cuatro veces 255.", { icono: "luz", opciones: aparatos, nuevo: () => ({ type: "brilloPerilla", op: aparatos()[0][0] }), dentro: (b) => `<span>brillo</span>${leds(b)}<span>con perilla</span>`, linea: (b) => `analogWrite(${APARATOS[b.op].pin}, analogRead(A3) / 4);`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); }, ejecutar: (b, x) => x.env.dron("brillo", b.op, Math.floor(entrada("perilla") / 4)) });
simple("esperaPerilla", "ctrl", "esperar perilla", "espera tantas milésimas como diga la perilla: 500 es medio segundo.", { icono: "wait", nuevo: () => ({ type: "esperaPerilla" }), dentro: () => "<span>esperar lo que diga la perilla</span>", linea: () => "delay(analogRead(A3));", ejecutar: (b, x) => x.env.esperar(entrada("perilla")) });
/* Tres caminos o más: las preguntas van de arriba abajo y gana la primera que dice sí. En Arduino es «else if» */
ICONO.caminos = icono("M12 21v-6M12 15L4 8V3M12 15V3M12 15l8-7V3"); FRASES.caminos = "hace las preguntas de arriba abajo y toma el primer camino que diga sí. Si ninguno, el último. En Arduino es «else if».";
Codigo.bloque({
  tipo: "caminos", clase: "ctrl", paleta: "varios caminos", numeros: ["v1", "v2"], campos: () => Object.fromEntries([1, 2].flatMap((k) => camposPregunta(k, deMesa()))),
  nuevo: () => { const s = deMesa()[0][0]; return { type: "caminos", ...Object.fromEntries([1, 2].flatMap((k) => [["s" + k, s], ["no" + k, "es"], ["c" + k, "<"], ["v" + k, 500]])), body: [], mid: [], other: [] }; },
  html: (b, u) => `<div class="cblk ctrl preg" data-b="${b.id}"><div class="chd"><span>si</span>${htmlPregunta(b, 1, deMesa())}${u.x(b)}</div>${u.pila(b, "body")}<div class="chd sm"><span>si no, si</span>${htmlPregunta(b, 2, deMesa())}</div>${u.pila(b, "mid")}<div class="chd sm"><span>si no</span></div>${u.pila(b, "other")}<div class="cft"></div></div>`,
  /* El motor no entra en el camino del medio: sin esto, un LED que solo sale ahí quedaría sin pinMode */
  analizar(b, info) { for (const k of [1, 2]) SENSORES[b["s" + k]].analizar?.(info); analizarLista(b.mid, info); },
  codigo(b, g, n) { g.linea(`if (${codigoPregunta(b, 1)}) {`, n, b.id); g.lista(b.body, n + 1); g.linea(`} else if (${codigoPregunta(b, 2)}) {`, n); g.lista(b.mid, n + 1); if (b.other.length) { g.linea("} else {", n); g.lista(b.other, n + 1); } g.linea("}", n); },
  async ejecutar(b, x) { await x.correr(await x.env.decidir(b, [1]) ? b.body : await x.env.decidir(b, [2]) ? b.mid : b.other); },
});
const deMesa = () => sensoresDe(M).map((k) => [k, SENSORES[k].nombre]), unaLuz = () => [...aparatos(), ["ninguna", "ninguna"]];
simple("solo", "gra", "una sola luz", "enciende ese LED y apaga los demás.", { icono: "encender", opciones: unaLuz, nuevo: () => ({ type: "solo", op: unaLuz()[0][0] }), dentro: (b) => `<span>solo</span>${lista1(b, "op", unaLuz(), "LED")}`, linea: (b) => (b.op === "ninguna" ? "soloLuz(0); // ninguna" : `soloLuz(${APARATOS[b.op].pin});`),
  analizar(b, info) { for (const k of M.leds) info.escritos.add(APARATOS[k].pin); info.func.add(`// Enciende el LED de ese pin y apaga los demás\nvoid soloLuz(int pin) {\n${M.leds.map((k) => `  digitalWrite(${APARATOS[k].pin}, pin == ${APARATOS[k].pin});`).join("\n")}\n}`); },
  ejecutar(b, x) { for (const k of M.leds) x.env.dron(k === b.op ? "encender" : "apagar", k); } });
const COMPARA = { ">": (a, b) => a > b, "<": (a, b) => a < b, ">=": (a, b) => a >= b, "<=": (a, b) => a <= b, "=": (a, b) => a === b, "!=": (a, b) => a !== b };
const responde = (s, c, v, no) => (SENSORES[s].digital ? !!entrada(s) : COMPARA[c](valorDe(s), v)) !== (no === "no");
/* Quién mueve los botones y la perilla: el juego, con lo que está escrito en el ejercicio, o la mano del alumno desde que los toca. TIC: cada cuánto se vuelve a mirar */
const TIC = 50, entradasDe = (m) => [...Object.keys(m.toca || {}), ...(m.gira ? ["perilla"] : []), ...(m.alumbra ? ["luz"] : [])], SERIE = { perilla: "gira", luz: "alumbra" };
function entrada(k) {
  if (estado.mano) return estado.mano[k]; const s = estado.t / 1000;
  return k in SERIE ? M[SERIE[k]].filter(([t]) => t <= s).pop()[1] : M.toca[k].some(([a, b]) => a <= s && s < b) ? 1 : 0;
}

const suena = (m) => m.bloques.includes("nota") || m.bloques.includes("sonarDato"), PITO = "zumbador", COLOR = { rojo: "#E5432F", amarillo: "#F2B632", verde: "#4DB457", [PITO]: "#8A5BB8" }, FIN_TALLER = {};
/* Qué piezas hay en la mesa: las del ejercicio, siempre en el mismo sitio */
const filasDe = (m) => [...m.leds, ...(suena(m) ? [PITO] : [])], quien = (k) => (k === PITO ? "el zumbador" : APARATOS[k].nombre);
function montarTaller() {
  $("#taller").hidden = false; $("#taller").classList.toggle("par", !!M.equipo); $("#tablero").innerHTML = dibujarMesa(filasDe(M), entradasDe(M)); $("#run").disabled = false; reiniciarTaller(); montarMaqueta();
}
const NOMBRE = { boton1: "botón 1", boton2: "botón 2", perilla: "perilla", luz: "luz" };
function pintarEntradas() {
  for (const k of entradasDe(M)) {
    const v = entrada(k); $("#v-" + k).textContent = k in SERIE ? v : v ? 0 : 1; $("#e-" + k).classList.toggle("on", !(k in SERIE) && !!v);
    if (k === "luz") { $("#sol").setAttribute("transform", `translate(${v / 1023 * 74} 0)`); $("#e-luz").setAttribute("aria-valuenow", v); }
    if (k === "perilla") { const a = $("#aguja"); a.setAttribute("transform", `rotate(${v / 1023 * 270 - 135} ${a.dataset.x} ${a.dataset.y})`); $("#e-perilla").setAttribute("aria-valuenow", v); }
  }
}
/* Al tocar un control mientras corre, manda la mano: el programa sigue hasta «Detener» y no se califica */
let agarrada = null;
function mover(k, v) {
  if (!estado.mano) { estado.mano = Object.fromEntries(entradasDe(M).map((q) => [q, entrada(q)])); if (corriendo) decir("Ahora mandas tú. Toca «Detener» cuando termines; después «Iniciar» para que el juego lo revise."); else decir("Toca «Iniciar» y después usa los controles."); }
  estado.mano[k] = v; pintarEntradas();
}
const girar = (e) => { const r = $("#e-perilla circle").getBoundingClientRect(), a = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI; mover("perilla", Math.round((Math.max(-135, Math.min(135, a)) + 135) / 270 * 1023)); };
const alumbrar = (e) => { const r = $("#via").getBoundingClientRect(); mover("luz", Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 1023)); }, mueve = { perilla: girar, luz: alumbrar };
$("#tablero").addEventListener("pointerdown", (e) => { const g = e.target.closest("[data-ent]"); if (!g) return; e.preventDefault(); agarrada = g.dataset.ent; if (mueve[agarrada]) mueve[agarrada](e); else mover(agarrada, 1); });
addEventListener("pointermove", (e) => { if (mueve[agarrada] && M.taller) mueve[agarrada](e); });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { const k = agarrada; agarrada = null; if (k && !mueve[k] && M.taller && estado.mano) mover(k, 0); });
$("#tablero").addEventListener("keydown", (e) => {
  const g = e.target.closest("[data-ent]"); if (!g) return; const k = g.dataset.ent, d = { ArrowUp: 50, ArrowRight: 50, ArrowDown: -50, ArrowLeft: -50 }[e.key];
  if (mueve[k] ? d : /^( |Enter)$/.test(e.key)) { e.preventDefault(); if (!e.repeat || d) mover(k, d ? Math.max(0, Math.min(1023, entrada(k) + d)) : 1); }
});
$("#tablero").addEventListener("keyup", (e) => { const g = e.target.closest("[data-ent]"); if (g && !mueve[g.dataset.ent] && estado.mano) mover(g.dataset.ent, 0); });
/* estado.hechos: lo que ya pasó, [desde, hasta, pieza, nota]; estado.on: lo que está encendido ahora, desde cuándo */
function reiniciarTaller() { estado = { tabla: {}, vars: {}, relojes: {}, marca: 0, lista: null, taller: true, turno: 0, dos: false, otro: M.equipo && { vars: {}, relojes: {}, marca: 0, lista: null, turno: 0 }, mapa: [[]], celdas: [[]], dron: {}, t: 0, hechos: [], on: {}, cambio: false }; $("#preg").hidden = true; $("#lineas").innerHTML = ""; pintarTaller(); }
const tramosDe = (e) => [...e.hechos, ...Object.entries(e.on).map(([k, [t, n]]) => [t, e.t, k, n])];
function pintarTaller(prendida, falla) {
  const pide = cinta(M), fs = filasDe(M), W = 640, X = 92, esc = (W - X - 8) / pide.dura, y0 = 24 + (estado.mano ? 0 : entradasDe(M).length * 25), alto = pide.tramos.length ? 46 : 32, mios = tramosDe(estado);
  for (const n of $$("#p-placa,#p-placa2")) n.setAttribute("class", prendida ? "on" : ""); if (M.equipo) { $("#p-cable").classList.toggle("on", !!estado.dos); $("#letra").textContent = estado.dos ? estado.letra : ""; } for (const k of fs) { const g = $("#p-" + k), b = g.querySelector(".brillo"), v = estado.on[k] ? estado.on[k][1] : 0; g.classList.toggle("on", !!v); if (b) b.style.opacity = !v ? "" : v === true ? 1 : 0.15 + v / 300; g.style.setProperty("--n", v === true ? "100%" : `${35 + v / 4}%`); }
  pintarEntradas(); if (estado.mano) pide.tramos = [];
  if ($("#nota")) $("#nota").textContent = estado.on[PITO] ? "♪ " + NOTAS[estado.on[PITO][1]][0].split(" ")[0] : "pin 12";
  const barra = (a, b, y, h, k, n, c) => (b > a ? `<rect class="${c}" x="${X + a * esc}" y="${y}" width="${Math.max(1, (b - a) * esc)}" height="${h}" rx="3" fill="${COLOR[k]}" stroke="${COLOR[k]}"${typeof n === "number" && c === "mia" ? ` fill-opacity="${0.35 + n / 400}"` : ""}/>${n && n !== true && (b - a) * esc > 17 ? `<text x="${X + (a + b) / 2 * esc}" y="${y + h - 3}" text-anchor="middle" class="nn${typeof n === "number" ? " br" : ""}">${typeof n === "number" ? n : NOTAS[n][0].split(" ")[0]}</text>` : ""}` : "");
  /* Arriba, lo que entra: cuándo se presiona y qué número da la perilla */
  const entran = estado.mano ? "" : entradasDe(M).map((k, i) => { const y = 24 + i * 25, q = M[SERIE[k]], bs = q ? q.map(([t, v], j) => [t, j + 1 < q.length ? q[j + 1][0] : pide.dura / 1000, v]) : M.toca[k].map(([a, b]) => [a, b, ""]); return `<text x="4" y="${y + 15}" class="ff">${NOMBRE[k]}</text>${bs.map(([a, b, v]) => `<rect class="toque" x="${X + a * 1000 * esc}" y="${y + 1}" width="${(b - a) * 1000 * esc}" height="17" rx="3"/><text x="${X + (a + b) * 500 * esc}" y="${y + 14}" text-anchor="middle" class="nn">${v}</text>`).join("")}`; }).join("");
  const yT = y0 + fs.length * alto + 10;
  $("#cinta").innerHTML = `<svg viewBox="0 0 ${W} ${yT - 4 + altoTabla() + altoMemoria()}" role="img" aria-label="Cinta de tiempo">${Array.from({ length: Math.floor(pide.dura / 1000) + 1 }, (_, s) => `<path d="M${X + s * 1000 * esc} ${y0 - 4}V${y0 + fs.length * alto}" stroke="#D9C3A0" stroke-width="1.5"/><text x="${X + s * 1000 * esc}" y="15" text-anchor="middle" class="ss">${s}</text>`).join("")}<text x="4" y="15" class="ss">segundos</text>${entran}
    ${fs.map((k, i) => { const y = y0 + i * alto, n = pide.tramos.length; return `<text x="4" y="${y + (n ? 27 : 20)}" class="ff">${k}</text>${n ? pide.tramos.map(([a, b, l]) => [a, b, valorEn(l, k)]).reduce((r, q) => { const u = r[r.length - 1]; if (k !== PITO && u && u[1] === q[0] && u[2] === q[2]) u[1] = q[1]; else if (q[2]) r.push(q); return r; }, []).map(([a, b, v]) => barra(a, b, y + 3, 15, k, v, "meta")).join("") : ""}${mios.filter((q) => q[2] === k).map(([a, b, , nn]) => barra(a, b, y + (n ? 22 : 5), n ? 17 : 20, k, nn, "mia")).join("")}`; }).join("")}
    ${prendida || estado.t ? `<path d="M${X + (falla ?? estado.t) * esc} ${y0 - 6}V${y0 + fs.length * alto + 4}" stroke="${falla === undefined ? "#3B2618" : "#B23A22"}" stroke-width="${falla === undefined ? 3 : 5}"/>` : ""}${dibujarTabla(yT)}${dibujarMemoria(yT + altoTabla())}</svg>`;
  $("#leyenda").hidden = !pide.tramos.length;
}
/* La tabla de combinaciones: una columna por cada respuesta posible. Se llena sola con lo que hizo el LED cada vez que pasó esa combinación */
const altoTabla = () => (M.tabla ? (M.tabla.length + 1) * 22 + 6 : 0);
const NOMBRE_SIGNO = { ">=": "≥", "<=": "≤", "!=": "≠", ">": "&gt;", "<": "&lt;" }, rotuloDe = (q) => { const { s, c, v } = leerPregunta(q); return `${NOMBRE[s]}${c ? ` ${NOMBRE_SIGNO[c] || c} ${v}` : ""}`; };
const combinacion = () => M.tabla.reduce((n, q, i) => { const { s, c, v } = leerPregunta(q); return n + (responde(s, c, v) ? 1 << i : 0); }, 0);
function dibujarTabla(y) {
  if (!M.tabla) return ""; const n = 1 << M.tabla.length, x0 = 170, w = (640 - x0 - 8) / n, ahora = corriendo ? combinacion() : -1, sale = M.leds[0];
  return `<g class="tabla">${[...M.tabla.map(rotuloDe), sale].map((t, i) => `<text x="4" y="${y + i * 22 + 16}" class="ff">${t}</text>`).join("")}${Array.from({ length: n }, (_, k) => `<g data-combo="${k}"><rect x="${x0 + k * w + 2}" y="${y}" width="${w - 4}" height="${altoTabla() - 8}" rx="5" class="${k === ahora ? "ya" : ""}"/>${M.tabla.map((_, i) => `<text x="${x0 + (k + 0.5) * w}" y="${y + i * 22 + 16}" text-anchor="middle" class="nn">${k >> i & 1 ? "sí" : "no"}</text>`).join("")}${estado.tabla[k] === undefined ? `<text x="${x0 + (k + 0.5) * w}" y="${y + M.tabla.length * 22 + 16}" text-anchor="middle" class="nn">?</text>` : `<circle cx="${x0 + (k + 0.5) * w - 34}" cy="${y + M.tabla.length * 22 + 11}" r="7" fill="${estado.tabla[k] ? COLOR[sale] : "#fff"}" stroke="#3B2618" stroke-width="1.5"/><text x="${x0 + (k + 0.5) * w - 20}" y="${y + M.tabla.length * 22 + 16}" class="nn">${estado.tabla[k] ? "enciende" : "apagado"}</text>`}</g>`).join("")}</g>`;
}
/* Qué hace esa pieza en un tramo pedido: la nota, el brillo, true (encendida) o "" */
const valorEn = (l, k) => { const q = l.find((n) => (k === PITO ? n in NOTAS : n.split("@")[0] === k)); return !q ? "" : k === PITO ? q : +q.split("@")[1] || true; }, igual = (a, b) => (a === true ? 255 : a || 0) === (b === true ? 255 : b || 0);
/* Con dos Arduinos, cada pieza está en una sola placa */
const ACTUA = ["encender", "apagar", "parpadear", "nota", "solo", "cambiarLuz", "brillo"];
function suLado(b) {
  if (!estado.dos && ACTUA.includes(b.type)) throw new Error("Los LED y el zumbador están en el Arduino 2. Desde el Arduino 1 avísale con «enviar».");
  if (estado.dos && [b.s1, b.s2, b.op].some((k) => entradasDe(M).includes(k))) throw new Error("Los botones y los sensores están en el Arduino 1. Pregunta ahí y avisa con «enviar».");
}
const entornoTaller = {
  bloque: (b) => { resaltar(b.id); if (M.equipo) suLado(b); return esperarPaso(b); }, paso: () => {}, turno: () => estado.turno,
  /* La letra viaja por el cable. El que envía espera hasta que el otro termina, como en el programa de la placa */
  async enviar(op, x) { estado.letra = op; if (!rapido) sonar("mensaje"); await enviar(estado, op, prog.dos, async (l) => { pintarTaller(true); await x.correr(l); }); if (!rapido) pintarTaller(true); },
  dron(que, k, s) {
    const e = estado; if (que === "poner" || que === "sumar") { e.vars[k] = entero16((que === "sumar" ? e.vars[k] || 0 : 0) + s); return e; }
    if (que === "sonar" || que === "callar") { k = que === "sonar" ? k : ""; if (k && s && guardado.sonido) { const f = NOTAS[k][1]; SONIDOS.nota = [["square", f, f, 0, Math.max(0.05, s / (veloz ? 4 : 1)), 0.06]]; sonar("nota"); } prende(PITO, k); }
    else if (que === "brillo") prende(k, s);
    else { mandar(que === "encender" ? LEDS[k].letra : LEDS[k].letra.toLowerCase()); prende(k, que === "encender"); }
    if (!rapido) pintarTaller(true); return e;
  },
  decidir(b, ks) {
    const l = ks.map((k) => responde(b["s" + k], b["c" + k], b["v" + k], b["no" + k])), si = b.j === "o" && ks.length > 1 ? l.some(Boolean) : l.every(Boolean); respuesta = `La respuesta fue ${si ? "sí" : "no"}`; return si;
  },
  async esperar(ms) {
    if (M.tabla) estado.tabla[combinacion()] = !!estado.on[M.leds[0]];
    const t0 = estado.t, fin = Math.min(t0 + ms, cinta(M).dura); await animar(fin - t0, (k) => { estado.t = Math.round(t0 + (fin - t0) * k); if (!rapido) pintarTaller(true); });
    if (estado.t < cinta(M).dura) return; if (!estado.mano) throw FIN_TALLER;
    /* Con la mano no hay final: la cinta empieza otra vez */
    estado.t = 0; estado.hechos = []; for (const k in estado.on) estado.on[k][0] = 0; for (const k in estado.relojes) estado.relojes[k] -= fin; estado.marca -= fin; if (t0 + ms > fin) await this.esperar(t0 + ms - fin);
  },
  anotar(n) { const l = document.createElement("li"), o = $("#lineas"); l.textContent = n; o.append(l); if (o.children.length > 40) o.firstChild.remove(); o.scrollTop = o.scrollHeight; if (!rapido) sonar("sensor"); },
};
/* Prender lo que ya está prendido no cambia nada, salvo otra nota */
function prende(k, v) {
  const antes = estado.on[k]; if (antes && antes[1] === v) return; if (!antes && !v) return; estado.cambio = estado.cambio || (!!antes && antes[0] === estado.t);
  if (antes) { if (estado.t > antes[0]) estado.hechos.push([antes[0], estado.t, k, antes[1]]); delete estado.on[k]; } if (v) estado.on[k] = [estado.t, v];
}
/* Con «holgura» (segundos), no se mira justo después de un cambio pedido: con un botón, unos programas cambian al presionar y otros al soltar */
/* Compara las dos cintas cada décima. Devuelve el primer momento distinto, dicho con palabras */
function diferencia() {
  const { tramos, dura } = cinta(M), mios = tramosDe(estado);
  const cambios = M.holgura ? [0, ...tramos.flatMap(([a, b]) => [a, b])] : [];
  for (let t = 50; t < dura; t += 100) if (!cambios.some((c) => t >= c && t < c + M.holgura * 1000)) for (const k of filasDe(M)) {
    const p = tramos.find(([a, b, l]) => a <= t && t < b && valorEn(l, k)), m = mios.find(([a, b, q]) => q === k && a <= t && t < b), debia = p ? valorEn(p[2], k) : "", hizo = m ? m[3] : "", suena = (n) => (n ? `suena ${NOTAS[n][0]}` : "está en silencio"), debe = (n) => (n ? `debería sonar ${NOTAS[n][0]}` : "debería estar en silencio");
    if (k === PITO ? debia === (hizo || "") : igual(debia, hizo)) continue; const s = String((t - 50) / 1000).replace(".", ",");
    return { t: t - 50, texto: `En el segundo ${s}, ${quien(k)} ${k === PITO ? `${suena(hizo)} y ${debe(debia)}` : m && p ? `tiene brillo ${hizo === true ? 255 : hizo} y debería tener ${debia === true ? 255 : debia}` : `está ${m ? "encendido" : "apagado"} y debería estar ${m ? "apagado" : "encendido"}`}.` };
  }
  return null;
}
async function correrTaller() {
  const quedo = M.mesa && Object.fromEntries(entradasDe(M).map((k) => [k, entrada(k)])); corriendo = true; if (innerWidth < 800 && !acostado()) $("#escena").scrollIntoView(); reiniciarTaller(); if (M.mesa) estado.mano = quedo; decir(""); boton(); pintarTaller(true); let prisa = false;
  try {
    try {
      const I = Codigo.interprete(prog, entornoTaller); await I.setup();
      /* Una vuelta que no gasta tiempo no terminaría nunca: la placa la repite tan rápido que se ve como quedó */
      while (prog.loop.length) { const t = estado.t; estado.cambio = false; await I.loop(); if (estado.t === t) { if (entradasDe(M).length || estado.miraReloj || Object.keys(estado.relojes).length) { await entornoTaller.esperar(TIC); continue; } prisa = estado.cambio; break; } }
      resaltar(); for (;;) await entornoTaller.esperar(TIC * 10);
    } catch (e) { if (e !== FIN_TALLER) throw e; }
    resaltar(); const pide = M.cada && diferencia(), mal = pide && (prisa ? "«Por siempre» da vueltas sin esperar: el LED cambia tan rápido que no se nota. Pon «esperar»." : `${pide.texto}${prog.loop.length || !/[a-z]/.test(M.cada) ? "" : " En «por siempre» todavía no hay nada."}`);
    pintarTaller(true, mal ? pide.t : undefined);
    if (M.pagina !== undefined) {
      if (M.opciones) { const bien = eleccion === M.buena; decir(`${bien ? "¡Bien!" : "No era esa."} ${M.porque}`, bien ? "" : "mal"); acabada = true; }
      else { const falta = !M.reto || acabada ? "" : sinId(prog) === sinId(deInicio()) ? COMO_ANTES : mal; decir(falta || "Así se hace. Prueba lo que quieras o toca «Siguiente».", falta ? "mal" : ""); acabada = acabada || !falta; }
    } else if (mal) decir(mal, "mal"); else { await animar(500, () => {}); cartel(); }
  } catch (e) { if (e === ALTO_PROGRAMA) { resaltar(); if (estado.mano && M.pagina !== undefined && !M.reto && !M.opciones) acabada = true; reiniciarTaller(); if (M.mesa) { estado.mano = quedo; pintarTaller(); } decir(""); } else { pintarTaller(true); decir(e.message, "mal"); } }
  mandar("rav"); corriendo = porPasos = false; espera = null; boton(); pagina();
}
