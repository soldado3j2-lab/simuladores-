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
  Codigo.bloque({ tipo, clase, paleta, ...d, html: (b, u) => `<div class="blk ${clase}" data-b="${b.id}">${ICONO[tipo]}${d.dentro(b)}${u.x(b)}</div>`, codigo: (b, g, n) => g.linea(d.linea(b), n, b.id) });
};
simple("medirBoton", "note", "leer botón", "lee el botón y escribe 1 (suelto) o 0 (presionado) en el monitor serie. En Arduino es «digitalRead».", { icono: "si", opciones: deBotones, nuevo: () => ({ type: "medirBoton", op: deBotones()[0][0] }), dentro: (b) => `<span>leer</span>${lista1(b, "op", deBotones(), "Botón")}`, linea: (b) => `Serial.println(digitalRead(${DIGITALES[b.op].pin}));`, analizar(b, info) { info.serie = true; pull(b.op, info); }, ejecutar: (b, x) => x.env.anotar(entrada(b.op) ? 0 : 1) });
simple("luzBoton", "gra", "luz con botón", "enciende el LED si el botón está presionado; si no, lo apaga. Lo mira solo en ese instante.", { icono: "encender", opciones: aparatos, campos: () => ({ boton: deBotones() }), nuevo: () => ({ type: "luzBoton", op: aparatos()[0][0], boton: deBotones()[0][0] }), dentro: (b) => `${leds(b)}<span>con</span>${lista1(b, "boton", deBotones(), "Botón")}`, linea: (b) => `digitalWrite(${APARATOS[b.op].pin}, digitalRead(${DIGITALES[b.boton].pin}) == LOW);`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); pull(b.boton, info); }, ejecutar: (b, x) => x.env.dron(entrada(b.boton) ? "encender" : "apagar", b.op) });
simple("esperaBoton", "ctrl", "esperar botón", "detiene el programa hasta que alguien presiona ese botón.", { icono: "wait", opciones: deBotones, nuevo: () => ({ type: "esperaBoton", op: deBotones()[0][0] }), dentro: (b) => `<span>esperar</span>${lista1(b, "op", deBotones(), "Botón")}`, linea: (b) => `while (digitalRead(${DIGITALES[b.op].pin}) == HIGH) {}`, analizar: (b, info) => pull(b.op, info), async ejecutar(b, x) { while (!entrada(b.op)) await x.env.esperar(TIC); } });
simple("medirPerilla", "note", "leer perilla", "lee la perilla y escribe su número, de 0 a 1023, en el monitor serie. En Arduino es «analogRead».", { icono: "medir", nuevo: () => ({ type: "medirPerilla" }), dentro: () => "<span>leer perilla</span>", linea: () => "Serial.println(analogRead(A3));", analizar(b, info) { info.serie = true; }, ejecutar: (b, x) => x.env.anotar(entrada("perilla")) });
simple("brillo", "gra", "brillo", "pone el LED con ese brillo: 0 es apagado y 255 es todo. En Arduino es «analogWrite».", { icono: "luz", opciones: aparatos, numeros: ["v"], nuevo: () => ({ type: "brillo", op: aparatos()[0][0], v: 128 }), dentro: (b) => `<span>brillo</span>${leds(b)}<input class="fld num" data-f="v" type="number" min="0" max="255" value="${b.v}" aria-label="Brillo">`, linea: (b) => `analogWrite(${APARATOS[b.op].pin}, ${b.v});`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); }, ejecutar: (b, x) => x.env.dron("brillo", b.op, b.v) });
simple("brilloPerilla", "gra", "brillo con perilla", "lee la perilla y pone el LED con ese brillo. Divide para 4 porque 1023 es cuatro veces 255.", { icono: "luz", opciones: aparatos, nuevo: () => ({ type: "brilloPerilla", op: aparatos()[0][0] }), dentro: (b) => `<span>brillo</span>${leds(b)}<span>con perilla</span>`, linea: (b) => `analogWrite(${APARATOS[b.op].pin}, analogRead(A3) / 4);`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); }, ejecutar: (b, x) => x.env.dron("brillo", b.op, Math.floor(entrada("perilla") / 4)) });
simple("esperaPerilla", "ctrl", "esperar perilla", "espera tantas milésimas como diga la perilla: 500 es medio segundo.", { icono: "wait", nuevo: () => ({ type: "esperaPerilla" }), dentro: () => "<span>esperar lo que diga la perilla</span>", linea: () => "delay(analogRead(A3));", ejecutar: (b, x) => x.env.esperar(entrada("perilla")) });
/* Quién mueve los botones y la perilla: el juego, con lo que está escrito en el ejercicio, o la mano del alumno desde que los toca. TIC: cada cuánto se vuelve a mirar */
const TIC = 50, entradasDe = (m) => [...Object.keys(m.toca || {}), ...(m.gira ? ["perilla"] : [])];
function entrada(k) {
  if (estado.mano) return estado.mano[k]; const s = estado.t / 1000;
  return k === "perilla" ? M.gira.filter(([t]) => t <= s).pop()[1] : M.toca[k].some(([a, b]) => a <= s && s < b) ? 1 : 0;
}

const PITO = "zumbador", COLOR = { rojo: "#E5432F", amarillo: "#F2B632", verde: "#4DB457", [PITO]: "#8A5BB8" }, FIN_TALLER = {};
/* Qué piezas hay en la mesa: las del ejercicio, siempre en el mismo sitio */
const filasDe = (m) => [...m.leds, ...(m.bloques.includes("nota") ? [PITO] : [])], quien = (k) => (k === PITO ? "el zumbador" : APARATOS[k].nombre);
function montarTaller() {
  const fs = filasDe(M), xs = fs.map((_, i) => 470 + (i - (fs.length - 1) / 2) * 92), hoyos = Array.from({ length: 19 }, (_, i) => [0, 1, 2, 3].map((j) => `<circle cx="${337 + i * 15}" cy="${204 + j * 13}" r="2.6"/>`).join("")).join("");
  const es = entradasDe(M), pines = [13, 12, 10, 9, 8, ...(M.toca ? [5, 4] : []), "GND", ...(M.gira ? ["5V", "A3"] : [])], largo = pines.length * 29, alto = Math.max(310, es.length ? 406 : 0, largo + 94);
  const pin = (k) => (k === PITO ? 12 : APARATOS[k].pin), yPin = (n) => 60 + pines.indexOf(n) * 29;
  const pieza = (k, x) => k === PITO
    ? `<g id="p-${k}"><path class="ondas" d="M${x - 40} 104q-12 22 0 44M${x + 40} 104q12 22 0 44M${x - 52} 94q-18 32 0 64M${x + 52} 94q18 32 0 64"/><path d="M${x - 10} 150v44M${x + 10} 150v44" stroke="#9AA0A6" stroke-width="4"/><circle cx="${x}" cy="126" r="31" fill="#2B2D33" stroke="#3B2618" stroke-width="3"/><circle cx="${x}" cy="126" r="8" fill="#0D0E10"/><text id="nota" x="${x}" y="76" text-anchor="middle" class="rot"></text></g>`
    : `<g id="p-${k}" style="--c:${COLOR[k]}"><circle class="brillo" cx="${x}" cy="112" r="66" fill="url(#g-${k})"/><path d="M${x - 9} 146v48M${x + 9} 146v48" stroke="#9AA0A6" stroke-width="4"/><path class="bulbo" d="M${x - 23} 142v-32a23 23 0 0 1 46 0v32z"/><rect x="${x - 28}" y="138" width="56" height="11" rx="4" class="bulbo"/><path d="M${x - 11} 116v-8a11 11 0 0 1 8-9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/></g>`;
  const cables = fs.map((k, i) => { const y = yPin(pin(k)), x = xs[i]; return `<path d="M262 ${y}C300 ${y} 292 ${272 + i * 10} ${Math.max(318, x - 70)} ${272 + i * 10}S${x - 9} ${270 + i * 10} ${x - 9} 250V208" stroke="${COLOR[k]}"/>${k === PITO ? "" : `<path d="M${x - 9} 216v24" stroke="#D9B98A" stroke-width="13" stroke-linecap="butt"/><path d="M${x - 9} 219v3m0 4v3m0 5v3" stroke="#8E2B17" stroke-width="13" stroke-linecap="butt"/>`}`; }).join("");
  $("#tablero").innerHTML = `<svg viewBox="0 0 640 ${alto}" role="group" aria-label="Placa Arduino con ${[...fs.map(quien), ...es.map((k) => NOMBRE[k])].join(", ")}">${M.leds.map((k) => `<radialGradient id="g-${k}"><stop offset=".25" stop-color="${COLOR[k]}" stop-opacity=".9"/><stop offset="1" stop-color="${COLOR[k]}" stop-opacity="0"/></radialGradient>`).join("")}
    <rect x="22" y="20" width="246" height="${largo + 74}" rx="14" fill="#1C7A96" stroke="#3B2618" stroke-width="3"/><rect x="4" y="44" width="62" height="54" rx="4" fill="#C3C8CD" stroke="#3B2618" stroke-width="3"/><rect x="10" y="196" width="50" height="42" rx="4" fill="#26282C"/><rect x="104" y="150" width="52" height="96" rx="4" fill="#26282C"/><path d="M104 160h-7m7 14h-7m7 14h-7m7 14h-7m7 14h-7m7 14h-7M156 160h7m-7 14h7m-7 14h7m-7 14h7m-7 14h7m-7 14h7" stroke="#C3C8CD" stroke-width="5"/>
    <text x="84" y="66" fill="#fff" font-size="22" font-weight="800">Arduino</text><text x="84" y="88" fill="#CDE9F1" font-size="16" font-weight="600">UNO</text><circle id="p-placa" cx="92" cy="118" r="6"/><text x="104" y="123" fill="#CDE9F1" font-size="13">prendida</text>
    <rect x="240" y="44" width="24" height="${largo + 6}" rx="4" fill="#26282C"/>${pines.map((n) => `<circle cx="252" cy="${yPin(n)}" r="6" fill="#C9A24A"/><text x="232" y="${yPin(n) + 6}" fill="#fff" font-size="16" font-weight="700" text-anchor="end">${M.gira && (n === 9 || n === 10) ? "~" : ""}${n}</text>`).join("")}
    ${fs.length ? `<rect x="318" y="190" width="306" height="68" rx="8" fill="#F4F0E6" stroke="#3B2618" stroke-width="3"/><g fill="#B9B1A0">${hoyos}</g>` : ""}
    <g fill="none" stroke-width="6" stroke-linecap="round">${fs.length ? `<path d="M262 ${yPin("GND")}C290 ${yPin("GND")} 290 246 330 246H${xs[xs.length - 1] + 10}${xs.map((x) => `M${x + 10} 246V214`).join("")}" stroke="#26282C"/>` : ""}${cables}</g>
    ${fs.map((k, i) => pieza(k, xs[i])).join("")}${dibujoEntradas(es, yPin)}</svg>`;
  $("#taller").hidden = false; $("#run").disabled = false; reiniciarTaller();
}
const NOMBRE = { boton1: "botón 1", boton2: "botón 2", perilla: "perilla" };
function dibujoEntradas(es, yPin) {
  return es.map((k, i) => {
    const x = 400 + i * (es.length > 2 ? 92 : 124), y = 346, /* el primero entra por el lado; los demás pasan por debajo, para no tapar al vecino */
      hilo = (n, c, dx) => `<path d="M262 ${yPin(n)}${i ? `C300 ${yPin(n)} ${318 - dx} ${y + 20} 330 ${y + 47 + dx * 0.7}H${x - dx}V${y + 24}` : `C292 ${yPin(n)} 290 ${y + dx} ${x - 40} ${y + dx}H${x - 24}`}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`, rot = `<text x="${x}" y="${y - 38}" text-anchor="middle" class="ent">${NOMBRE[k]}</text><text id="v-${k}" x="${x + 36}" y="${y + 7}" class="val"></text>`;
    return k === "perilla"
      ? `${hilo("5V", "#D6402B", -10)}${hilo("GND", "#26282C", 0)}${hilo("A3", "#F0B429", 10)}<g id="e-perilla" class="entra" data-ent="perilla" role="slider" tabindex="0" aria-label="Perilla" aria-valuemin="0" aria-valuemax="1023"><rect x="${x - 31}" y="${y - 31}" width="62" height="62" rx="9" fill="#2558A6" stroke="#3B2618" stroke-width="3"/><circle cx="${x}" cy="${y}" r="24" fill="#F4F0E6" stroke="#3B2618" stroke-width="3"/><path id="aguja" d="M${x} ${y}V${y - 20}" data-x="${x}" data-y="${y}" stroke="#B23A22" stroke-width="6" stroke-linecap="round"/></g>${rot}`
      : `${hilo(DIGITALES[k].pin, "#3E8E4A", -8)}${hilo("GND", "#26282C", 8)}<g id="e-${k}" class="entra" data-ent="${k}" role="button" tabindex="0" aria-label="${NOMBRE[k]}"><rect x="${x - 29}" y="${y - 29}" width="58" height="58" rx="8" fill="#6B6F76" stroke="#3B2618" stroke-width="3"/><circle class="tapa" cx="${x}" cy="${y}" r="19" fill="#E5432F" stroke="#3B2618" stroke-width="3"/></g>${rot}`;
  }).join("");
}
function pintarEntradas() {
  for (const k of entradasDe(M)) {
    const v = entrada(k); $("#v-" + k).textContent = k === "perilla" ? v : v ? 0 : 1; $("#e-" + k).classList.toggle("on", k !== "perilla" && !!v);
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
$("#tablero").addEventListener("pointerdown", (e) => { const g = e.target.closest("[data-ent]"); if (!g) return; e.preventDefault(); agarrada = g.dataset.ent; if (agarrada === "perilla") girar(e); else mover(agarrada, 1); });
addEventListener("pointermove", (e) => { if (agarrada === "perilla" && M.taller) girar(e); });
for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { const k = agarrada; agarrada = null; if (k && k !== "perilla" && M.taller && estado.mano) mover(k, 0); });
$("#tablero").addEventListener("keydown", (e) => {
  const g = e.target.closest("[data-ent]"); if (!g) return; const k = g.dataset.ent, d = { ArrowUp: 50, ArrowRight: 50, ArrowDown: -50, ArrowLeft: -50 }[e.key];
  if (k === "perilla" ? d : /^( |Enter)$/.test(e.key)) { e.preventDefault(); if (!e.repeat || d) mover(k, d ? Math.max(0, Math.min(1023, entrada(k) + d)) : 1); }
});
$("#tablero").addEventListener("keyup", (e) => { const g = e.target.closest("[data-ent]"); if (g && g.dataset.ent !== "perilla" && estado.mano) mover(g.dataset.ent, 0); });
/* estado.hechos: lo que ya pasó, [desde, hasta, pieza, nota]; estado.on: lo que está encendido ahora, desde cuándo */
function reiniciarTaller() { estado = { taller: true, mapa: [[]], celdas: [[]], dron: {}, t: 0, hechos: [], on: {}, cambio: false }; $("#preg").hidden = true; $("#lineas").innerHTML = ""; pintarTaller(); }
const tramosDe = (e) => [...e.hechos, ...Object.entries(e.on).map(([k, [t, n]]) => [t, e.t, k, n])];
function pintarTaller(prendida, falla) {
  const pide = cinta(M), fs = filasDe(M), W = 640, X = 92, esc = (W - X - 8) / pide.dura, y0 = 24 + (estado.mano ? 0 : entradasDe(M).length * 25), alto = pide.tramos.length ? 46 : 32, mios = tramosDe(estado);
  $("#p-placa").setAttribute("class", prendida ? "on" : ""); for (const k of fs) { const g = $("#p-" + k), b = g.querySelector(".brillo"), v = estado.on[k] ? estado.on[k][1] : 0; g.classList.toggle("on", !!v); if (b) b.style.opacity = !v ? "" : v === true ? 1 : 0.15 + v / 300; g.style.setProperty("--n", v === true ? "100%" : `${35 + v / 4}%`); }
  pintarEntradas(); if (estado.mano) pide.tramos = [];
  if ($("#nota")) $("#nota").textContent = estado.on[PITO] ? NOTAS[estado.on[PITO][1]][0] : "";
  const barra = (a, b, y, h, k, n, c) => (b > a ? `<rect class="${c}" x="${X + a * esc}" y="${y}" width="${Math.max(1, (b - a) * esc)}" height="${h}" rx="3" fill="${COLOR[k]}" stroke="${COLOR[k]}"${typeof n === "number" && c === "mia" ? ` fill-opacity="${0.35 + n / 400}"` : ""}/>${n && n !== true && (b - a) * esc > 17 ? `<text x="${X + (a + b) / 2 * esc}" y="${y + h - 3}" text-anchor="middle" class="nn${typeof n === "number" ? " br" : ""}">${typeof n === "number" ? n : NOTAS[n][0].split(" ")[0]}</text>` : ""}` : "");
  /* Arriba, lo que entra: cuándo se presiona y qué número da la perilla */
  const entran = estado.mano ? "" : entradasDe(M).map((k, i) => { const y = 24 + i * 25, bs = k === "perilla" ? M.gira.map(([t, v], j) => [t, j + 1 < M.gira.length ? M.gira[j + 1][0] : pide.dura / 1000, v]) : M.toca[k].map(([a, b]) => [a, b, ""]); return `<text x="4" y="${y + 15}" class="ff">${NOMBRE[k]}</text>${bs.map(([a, b, v]) => `<rect class="toque" x="${X + a * 1000 * esc}" y="${y + 1}" width="${(b - a) * 1000 * esc}" height="17" rx="3"/><text x="${X + (a + b) * 500 * esc}" y="${y + 14}" text-anchor="middle" class="nn">${v}</text>`).join("")}`; }).join("");
  $("#cinta").innerHTML = `<svg viewBox="0 0 ${W} ${y0 + fs.length * alto + 6}" role="img" aria-label="Cinta de tiempo">${Array.from({ length: Math.floor(pide.dura / 1000) + 1 }, (_, s) => `<path d="M${X + s * 1000 * esc} ${y0 - 4}V${y0 + fs.length * alto}" stroke="#D9C3A0" stroke-width="1.5"/><text x="${X + s * 1000 * esc}" y="15" text-anchor="middle" class="ss">${s}</text>`).join("")}<text x="4" y="15" class="ss">segundos</text>${entran}
    ${fs.map((k, i) => { const y = y0 + i * alto, n = pide.tramos.length; return `<text x="4" y="${y + (n ? 27 : 20)}" class="ff">${k}</text>${n ? pide.tramos.map(([a, b, l]) => [a, b, valorEn(l, k)]).reduce((r, q) => { const u = r[r.length - 1]; if (k !== PITO && u && u[1] === q[0] && u[2] === q[2]) u[1] = q[1]; else if (q[2]) r.push(q); return r; }, []).map(([a, b, v]) => barra(a, b, y + 3, 15, k, v, "meta")).join("") : ""}${mios.filter((q) => q[2] === k).map(([a, b, , nn]) => barra(a, b, y + (n ? 22 : 5), n ? 17 : 20, k, nn, "mia")).join("")}`; }).join("")}
    ${prendida || estado.t ? `<path d="M${X + (falla ?? estado.t) * esc} ${y0 - 6}V${y0 + fs.length * alto + 4}" stroke="${falla === undefined ? "#3B2618" : "#B23A22"}" stroke-width="${falla === undefined ? 3 : 5}"/>` : ""}</svg>`;
  $("#leyenda").hidden = !pide.tramos.length;
}
/* Qué hace esa pieza en un tramo pedido: la nota, el brillo, true (encendida) o "" */
const valorEn = (l, k) => { const q = l.find((n) => (k === PITO ? n in NOTAS : n.split("@")[0] === k)); return !q ? "" : k === PITO ? q : +q.split("@")[1] || true; }, igual = (a, b) => (a === true ? 255 : a || 0) === (b === true ? 255 : b || 0);
const entornoTaller = {
  bloque: (b) => { resaltar(b.id); return esperarPaso(b); }, paso: () => {},
  dron(que, k, s) {
    const e = estado; if (que === "sonar" || que === "callar") { k = que === "sonar" ? k : ""; if (k && s && guardado.sonido) { const f = NOTAS[k][1]; SONIDOS.nota = [["square", f, f, 0, Math.max(0.05, s / (veloz ? 4 : 1)), 0.06]]; sonar("nota"); } prende(PITO, k); }
    else if (que === "brillo") prende(k, s);
    else { mandar(que === "encender" ? LEDS[k].letra : LEDS[k].letra.toLowerCase()); prende(k, que === "encender"); }
    if (!rapido) pintarTaller(true); return e;
  },
  async esperar(ms) {
    const t0 = estado.t, fin = Math.min(t0 + ms, cinta(M).dura); await animar(fin - t0, (k) => { estado.t = Math.round(t0 + (fin - t0) * k); if (!rapido) pintarTaller(true); });
    if (estado.t < cinta(M).dura) return; if (!estado.mano) throw FIN_TALLER;
    /* Con la mano no hay final: la cinta empieza otra vez */
    estado.t = 0; estado.hechos = []; for (const k in estado.on) estado.on[k][0] = 0; if (t0 + ms > fin) await this.esperar(t0 + ms - fin);
  },
  anotar(n) { const l = document.createElement("li"), o = $("#lineas"); l.textContent = n; o.append(l); if (o.children.length > 40) o.firstChild.remove(); o.scrollTop = o.scrollHeight; if (!rapido) sonar("sensor"); },
};
/* Prender lo que ya está prendido no cambia nada, salvo otra nota */
function prende(k, v) {
  const antes = estado.on[k]; if (antes && antes[1] === v) return; if (!antes && !v) return; estado.cambio = estado.cambio || (!!antes && antes[0] === estado.t);
  if (antes) { if (estado.t > antes[0]) estado.hechos.push([antes[0], estado.t, k, antes[1]]); delete estado.on[k]; } if (v) estado.on[k] = [estado.t, v];
}
/* Compara las dos cintas cada décima. Devuelve el primer momento distinto, dicho con palabras */
function diferencia() {
  const { tramos, dura } = cinta(M), mios = tramosDe(estado);
  for (let t = 50; t < dura; t += 100) for (const k of filasDe(M)) {
    const p = tramos.find(([a, b, l]) => a <= t && t < b && valorEn(l, k)), m = mios.find(([a, b, q]) => q === k && a <= t && t < b), debia = p ? valorEn(p[2], k) : "", hizo = m ? m[3] : "", suena = (n) => (n ? `suena ${NOTAS[n][0]}` : "está en silencio"), debe = (n) => (n ? `debería sonar ${NOTAS[n][0]}` : "debería estar en silencio");
    if (k === PITO ? debia === (hizo || "") : igual(debia, hizo)) continue; const s = String((t - 50) / 1000).replace(".", ",");
    return { t: t - 50, texto: `En el segundo ${s}, ${quien(k)} ${k === PITO ? `${suena(hizo)} y ${debe(debia)}` : m && p ? `tiene brillo ${hizo === true ? 255 : hizo} y debería tener ${debia === true ? 255 : debia}` : `está ${m ? "encendido" : "apagado"} y debería estar ${m ? "apagado" : "encendido"}`}.` };
  }
  return null;
}
async function correrTaller() {
  corriendo = true; if (entradasDe(M).length) $("#escena").scrollIntoView(); reiniciarTaller(); decir(""); boton(); pintarTaller(true); let prisa = false;
  try {
    try {
      const I = Codigo.interprete(prog, entornoTaller); await I.setup();
      /* Una vuelta que no gasta tiempo no terminaría nunca: la placa la repite tan rápido que se ve como quedó */
      while (prog.loop.length) { const t = estado.t; estado.cambio = false; await I.loop(); if (estado.t === t) { if (entradasDe(M).length) { await entornoTaller.esperar(TIC); continue; } prisa = estado.cambio; break; } }
      resaltar(); for (;;) await entornoTaller.esperar(TIC * 10);
    } catch (e) { if (e !== FIN_TALLER) throw e; }
    resaltar(); const pide = M.cada && diferencia(), mal = pide && (prisa ? "«Por siempre» da vueltas sin esperar: el LED cambia tan rápido que no se nota. Pon «esperar»." : `${pide.texto}${prog.loop.length || !/[a-z]/.test(M.cada) ? "" : " En «por siempre» todavía no hay nada."}`);
    pintarTaller(true, mal ? pide.t : undefined);
    if (M.pagina !== undefined) {
      if (M.opciones) { const bien = eleccion === M.buena; decir(`${bien ? "¡Bien!" : "No era esa."} ${M.porque}`, bien ? "" : "mal"); acabada = true; }
      else { const falta = !M.reto || acabada ? "" : sinId(prog) === sinId(deInicio()) ? COMO_ANTES : mal; decir(falta || "Así se hace. Prueba lo que quieras o toca «Siguiente».", falta ? "mal" : ""); acabada = acabada || !falta; }
    } else if (mal) decir(mal, "mal"); else { await animar(500, () => {}); cartel(); }
  } catch (e) { if (e === ALTO_PROGRAMA) { resaltar(); if (estado.mano && M.pagina !== undefined && !M.reto && !M.opciones) acabada = true; reiniciarTaller(); decir(""); } else decir(e.message, "mal"); }
  mandar("rav"); corriendo = porPasos = false; espera = null; boton(); pagina();
}
