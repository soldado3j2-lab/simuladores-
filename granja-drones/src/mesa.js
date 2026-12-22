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

const PITO = "zumbador", COLOR = { rojo: "#E5432F", amarillo: "#F2B632", verde: "#4DB457", [PITO]: "#8A5BB8" }, FIN_TALLER = {};
/* Qué piezas hay en la mesa: las del ejercicio, siempre en el mismo sitio */
const filasDe = (m) => [...m.leds, ...(m.bloques.includes("nota") ? [PITO] : [])], quien = (k) => (k === PITO ? "el zumbador" : APARATOS[k].nombre);
function montarTaller() {
  const fs = filasDe(M), xs = fs.map((_, i) => 470 + (i - (fs.length - 1) / 2) * 92), hoyos = Array.from({ length: 19 }, (_, i) => [0, 1, 2, 3].map((j) => `<circle cx="${337 + i * 15}" cy="${204 + j * 13}" r="2.6"/>`).join("")).join("");
  const pin = (k) => (k === PITO ? 12 : APARATOS[k].pin), yPin = (n) => 60 + [13, 12, 10, 9, 8, "GND"].indexOf(n) * 29;
  const pieza = (k, x) => k === PITO
    ? `<g id="p-${k}"><path class="ondas" d="M${x - 40} 104q-12 22 0 44M${x + 40} 104q12 22 0 44M${x - 52} 94q-18 32 0 64M${x + 52} 94q18 32 0 64"/><path d="M${x - 10} 150v44M${x + 10} 150v44" stroke="#9AA0A6" stroke-width="4"/><circle cx="${x}" cy="126" r="31" fill="#2B2D33" stroke="#3B2618" stroke-width="3"/><circle cx="${x}" cy="126" r="8" fill="#0D0E10"/><text id="nota" x="${x}" y="76" text-anchor="middle" class="rot"></text></g>`
    : `<g id="p-${k}" style="--c:${COLOR[k]}"><circle class="brillo" cx="${x}" cy="112" r="66" fill="url(#g-${k})"/><path d="M${x - 9} 146v48M${x + 9} 146v48" stroke="#9AA0A6" stroke-width="4"/><path class="bulbo" d="M${x - 23} 142v-32a23 23 0 0 1 46 0v32z"/><rect x="${x - 28}" y="138" width="56" height="11" rx="4" class="bulbo"/><path d="M${x - 11} 116v-8a11 11 0 0 1 8-9" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="4" stroke-linecap="round"/></g>`;
  const cables = fs.map((k, i) => { const y = yPin(pin(k)), x = xs[i]; return `<path d="M262 ${y}C300 ${y} 292 ${272 + i * 10} ${Math.max(318, x - 70)} ${272 + i * 10}S${x - 9} ${270 + i * 10} ${x - 9} 250V208" stroke="${COLOR[k]}"/>${k === PITO ? "" : `<path d="M${x - 9} 216v24" stroke="#D9B98A" stroke-width="13" stroke-linecap="butt"/><path d="M${x - 9} 219v3m0 4v3m0 5v3" stroke="#8E2B17" stroke-width="13" stroke-linecap="butt"/>`}`; }).join("");
  $("#tablero").innerHTML = `<svg viewBox="0 0 640 310" role="img" aria-label="Placa Arduino con ${fs.map(quien).join(", ")}">${M.leds.map((k) => `<radialGradient id="g-${k}"><stop offset=".25" stop-color="${COLOR[k]}" stop-opacity=".9"/><stop offset="1" stop-color="${COLOR[k]}" stop-opacity="0"/></radialGradient>`).join("")}
    <rect x="22" y="20" width="246" height="248" rx="14" fill="#1C7A96" stroke="#3B2618" stroke-width="3"/><rect x="4" y="44" width="62" height="54" rx="4" fill="#C3C8CD" stroke="#3B2618" stroke-width="3"/><rect x="10" y="196" width="50" height="42" rx="4" fill="#26282C"/><rect x="104" y="150" width="52" height="96" rx="4" fill="#26282C"/><path d="M104 160h-7m7 14h-7m7 14h-7m7 14h-7m7 14h-7m7 14h-7M156 160h7m-7 14h7m-7 14h7m-7 14h7m-7 14h7m-7 14h7" stroke="#C3C8CD" stroke-width="5"/>
    <text x="84" y="66" fill="#fff" font-size="22" font-weight="800">Arduino</text><text x="84" y="88" fill="#CDE9F1" font-size="16" font-weight="600">UNO</text><circle id="p-placa" cx="92" cy="118" r="6"/><text x="104" y="123" fill="#CDE9F1" font-size="13">prendida</text>
    <rect x="240" y="44" width="24" height="180" rx="4" fill="#26282C"/>${[13, 12, 10, 9, 8, "GND"].map((n) => `<circle cx="252" cy="${yPin(n)}" r="6" fill="#C9A24A"/><text x="232" y="${yPin(n) + 6}" fill="#fff" font-size="16" font-weight="700" text-anchor="end">${n}</text>`).join("")}
    <rect x="318" y="190" width="306" height="68" rx="8" fill="#F4F0E6" stroke="#3B2618" stroke-width="3"/><g fill="#B9B1A0">${hoyos}</g>
    <g fill="none" stroke-width="6" stroke-linecap="round">${fs.length ? `<path d="M262 ${yPin("GND")}C290 ${yPin("GND")} 290 246 330 246H${xs[xs.length - 1] + 10}${xs.map((x) => `M${x + 10} 246V214`).join("")}" stroke="#26282C"/>` : ""}${cables}</g>
    ${fs.map((k, i) => pieza(k, xs[i])).join("")}</svg>`;
  $("#taller").hidden = false; $("#run").disabled = false; reiniciarTaller();
}
/* estado.hechos: lo que ya pasó, [desde, hasta, pieza, nota]; estado.on: lo que está encendido ahora, desde cuándo */
function reiniciarTaller() { estado = { taller: true, mapa: [[]], celdas: [[]], dron: {}, t: 0, hechos: [], on: {}, cambio: false }; $("#preg").hidden = true; pintarTaller(); }
const tramosDe = (e) => [...e.hechos, ...Object.entries(e.on).map(([k, [t, n]]) => [t, e.t, k, n])];
function pintarTaller(prendida, falla) {
  const pide = cinta(M), fs = filasDe(M), W = 640, X = 92, esc = (W - X - 8) / pide.dura, y0 = 24, alto = pide.tramos.length ? 46 : 32, mios = tramosDe(estado);
  $("#p-placa").setAttribute("class", prendida ? "on" : ""); for (const k of fs) $("#p-" + k).classList.toggle("on", k in estado.on);
  if ($("#nota")) $("#nota").textContent = estado.on[PITO] ? NOTAS[estado.on[PITO][1]][0] : "";
  const barra = (a, b, y, h, k, n, c) => (b > a ? `<rect class="${c}" x="${X + a * esc}" y="${y}" width="${Math.max(1, (b - a) * esc)}" height="${h}" rx="3" fill="${COLOR[k]}" stroke="${COLOR[k]}"/>${n && (b - a) * esc > 17 ? `<text x="${X + (a + b) / 2 * esc}" y="${y + h - 3}" text-anchor="middle" class="nn">${NOTAS[n][0].split(" ")[0]}</text>` : ""}` : "");
  $("#cinta").innerHTML = `<svg viewBox="0 0 ${W} ${y0 + fs.length * alto + 6}" role="img" aria-label="Cinta de tiempo">${Array.from({ length: Math.floor(pide.dura / 1000) + 1 }, (_, s) => `<path d="M${X + s * 1000 * esc} ${y0 - 4}V${y0 + fs.length * alto}" stroke="#D9C3A0" stroke-width="1.5"/><text x="${X + s * 1000 * esc}" y="15" text-anchor="middle" class="ss">${s}</text>`).join("")}<text x="4" y="15" class="ss">segundos</text>
    ${fs.map((k, i) => { const y = y0 + i * alto, n = pide.tramos.length; return `<text x="4" y="${y + (n ? 27 : 20)}" class="ff">${k}</text>${n ? pide.tramos.flatMap(([a, b, l]) => l.filter((q) => (k === PITO ? q in NOTAS : q === k)).map((q) => barra(a, b, y + 3, 15, k, k === PITO && q, "meta"))).join("") : ""}${mios.filter((q) => q[2] === k).map(([a, b, , nn]) => barra(a, b, y + (n ? 22 : 5), n ? 17 : 20, k, k === PITO && nn, "mia")).join("")}`; }).join("")}
    ${prendida || estado.t ? `<path d="M${X + (falla ?? estado.t) * esc} ${y0 - 6}V${y0 + fs.length * alto + 4}" stroke="${falla === undefined ? "#3B2618" : "#B23A22"}" stroke-width="${falla === undefined ? 3 : 5}"/>` : ""}</svg>`;
  $("#leyenda").hidden = !pide.tramos.length;
}
const entornoTaller = {
  bloque: (b) => { resaltar(b.id); return esperarPaso(b); }, paso: () => {},
  dron(que, k, s) {
    const e = estado; if (que === "sonar" || que === "callar") { k = que === "sonar" ? k : ""; if (k && s && guardado.sonido) { const f = NOTAS[k][1]; SONIDOS.nota = [["square", f, f, 0, Math.max(0.05, s / (veloz ? 4 : 1)), 0.06]]; sonar("nota"); } prende(PITO, k); }
    else { mandar(que === "encender" ? LEDS[k].letra : LEDS[k].letra.toLowerCase()); prende(k, que === "encender"); }
    if (!rapido) pintarTaller(true); return e;
  },
  async esperar(ms) {
    const t0 = estado.t, fin = Math.min(t0 + ms, cinta(M).dura); await animar(fin - t0, (k) => { estado.t = Math.round(t0 + (fin - t0) * k); if (!rapido) pintarTaller(true); });
    if (estado.t >= cinta(M).dura) throw FIN_TALLER;
  },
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
    const p = tramos.find(([a, b, l]) => a <= t && t < b && l.some((q) => (k === PITO ? q in NOTAS : q === k))), m = mios.find(([a, b, q]) => q === k && a <= t && t < b), nota = (p && p[2].find((q) => q in NOTAS)) || "", suena = (n) => (n ? `suena ${NOTAS[n][0]}` : "está en silencio"), debe = (n) => (n ? `debería sonar ${NOTAS[n][0]}` : "debería estar en silencio");
    if (k === PITO ? nota === ((m && m[3]) || "") : !p === !m) continue; const s = String((t - 50) / 1000).replace(".", ",");
    return { t: t - 50, texto: `En el segundo ${s}, ${quien(k)} ${k === PITO ? `${suena(m && m[3])} y ${debe(nota)}` : `está ${m ? "encendido" : "apagado"} y debería estar ${m ? "apagado" : "encendido"}`}.` };
  }
  return null;
}
async function correrTaller() {
  corriendo = true; reiniciarTaller(); decir(""); boton(); pintarTaller(true); let prisa = false;
  try {
    try {
      const I = Codigo.interprete(prog, entornoTaller); await I.setup();
      /* Una vuelta que no gasta tiempo no terminaría nunca: la placa la repite tan rápido que se ve como quedó */
      while (prog.loop.length) { const t = estado.t; estado.cambio = false; await I.loop(); if (estado.t === t) { prisa = estado.cambio; break; } }
      resaltar(); await entornoTaller.esperar(1e9);
    } catch (e) { if (e !== FIN_TALLER) throw e; }
    resaltar(); const pide = M.cada && diferencia(), mal = pide && (prisa ? "«Por siempre» da vueltas sin esperar: el LED cambia tan rápido que no se nota. Pon «esperar»." : `${pide.texto}${prog.loop.length || !/[a-z]/.test(M.cada) ? "" : " En «por siempre» todavía no hay nada."}`);
    pintarTaller(true, mal ? pide.t : undefined);
    if (M.pagina !== undefined) {
      if (M.opciones) { const bien = eleccion === M.buena; decir(`${bien ? "¡Bien!" : "No era esa."} ${M.porque}`, bien ? "" : "mal"); acabada = true; }
      else { const falta = !M.reto || acabada ? "" : sinId(prog) === sinId(deInicio()) ? COMO_ANTES : mal; decir(falta || "Así se hace. Prueba lo que quieras o toca «Siguiente».", falta ? "mal" : ""); acabada = acabada || !falta; }
    } else if (mal) decir(mal, "mal"); else { await animar(500, () => {}); cartel(); }
  } catch (e) { if (e === ALTO_PROGRAMA) { resaltar(); reiniciarTaller(); } else decir(e.message, "mal"); }
  mandar("rav"); corriendo = porPasos = false; espera = null; boton(); pagina();
}
