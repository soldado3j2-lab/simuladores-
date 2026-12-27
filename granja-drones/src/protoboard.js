/* El protoboard y el Arduino de los talleres. Los orificios son los del Banco (motor/banco.js) y las piezas están dibujadas como allá.
   Aquí nadie arma: cada pieza tiene su turno, de izquierda a derecha, y los cables buscan el camino con menos cruces. */
const BAJA = 26; /* el Arduino va un poco más abajo que en el Banco: por ese espacio pasan los cables */
const hoyo = (id) => { const h = Banco.holes.get(id); return h.kind === "pin" ? [h.x, h.y + BAJA] : [h.x, h.y]; }, delPin = (n) => hoyo(Banco.pinHole(n));
/* El riel tiene huecos cada cinco: si justo ahí no hay, sirve el de al lado */
const riel = (r, c) => `${r}:${(c - 1) % 6 === 5 ? (c < 30 ? c + 1 : c - 1) : c}`;
const fig = (q, a) => `<${q}${Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join("")}/>`, letrita = (t, x, y, tam, color, mas = "") => `<text x="${x}" y="${y}" font-size="${tam}" font-weight="700" fill="${color}" ${mas}>${t}</text>`;
const TABLA_UNO = (() => {
  const { BX: X, BY: Y, AX, AY, P, COLS } = Banco, W = COLS * P + 48, R = (x, y, width, height, rx, fill, stroke = "none") => fig("rect", { x, y, width, height, rx, fill, stroke }), medio = 'text-anchor="middle"', raya = (y, c) => `<path d="M${X + 18} ${Y + y}H${X + W - 18}" stroke="${c}" stroke-width="2"/>`, ROJO = "#D7262B", AZUL = "#2E6FCE";
  const pines = [...Banco.holes.values()].filter((h) => h.kind === "pin").map((h) => {
    const [x, y] = hoyo(h.id), ty = h.side === "t" ? y + 14 : y - 14, n = [3, 5, 6, 9, 10, 11].includes(h.pin) ? "~" + h.pin : h.pin;
    return R(x - 4, y - 4, 8, 8, 1, "#0D0F13", "#4A5058") + letrita(n, x, ty, 10.5, "#fff", `text-anchor="${h.side === "t" ? "end" : "start"}" transform="rotate(-90 ${x} ${ty})" dy="4"`);
  }).join("");
  const patitas = Array.from({ length: 14 }, (_, i) => `M${168 + i * 10} 190v46`).join("");
  return `<g transform="translate(${AX} ${AY + BAJA})">${R(30, 96, 310, 240, 12, "#0B7F8A", "#075F68")}${R(14, 162, 52, 58, 4, "#B8BEC6", "#7D848D")}${R(18, 262, 46, 48, 5, "#2A2E35")}<path d="${patitas}" stroke="#AEB5BD" stroke-width="4"/>${R(160, 196, 150, 34, 3, "#23272E")}${letrita("ATmega328P", 235, 217, 11, "#AEB5BD", medio)}${letrita("ARDUINO UNO", 168, 172, 18, "#fff")}<circle id="p-placa" cx="86" cy="247" r="6"/>${letrita("ON", 97, 251, 11, "#fff")}${R(42, 108, 280, 20, 2, "#20242B")}${R(65, 302, 257, 20, 2, "#20242B")}${R(38, 228, 18, 18, 2, "#C8CED6", "#7D848D")}<circle cx="47" cy="237" r="5.5" fill="#B3261E"/></g>${pines}
    ${R(X, Y, W, 332, 8, "#F1EEE5", "#CFC9B8")}${R(X + 10, Y + 160, W - 20, 12, 3, "#DAD5C6")}${raya(12, ROJO)}${raya(50, AZUL)}${raya(282, AZUL)}${raya(320, ROJO)}${[["+", 27, ROJO], ["−", 45, AZUL], ["−", 297, AZUL], ["+", 315, ROJO]].map(([t, y, c]) => letrita(t, X + 10, Y + y, 15, c, medio)).join("")}
    ${Object.entries(Banco.ROWY).map(([r, y]) => letrita(r, X + 13, Y + y + 4, 11, "#8A8574", medio)).join("")}${[1, 5, 10, 15, 20, 25, 30].map((c) => letrita(c, Banco.colX(c), Y + 275, 10, "#8A8574", medio)).join("")}
    <path d="${[...Banco.holes.values()].filter((h) => h.kind !== "pin").map((h) => `M${h.x - 3} ${h.y - 3}h6v6h-6z`).join("")}" fill="#3A3F47"/>`;
})();
/* Camino recto con esquinas redondas */
const camino = (ps) => ps.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`; if (i === ps.length - 1) return `L${x} ${y}`;
  const [xa, ya] = ps[i - 1], [xb, yb] = ps[i + 1], da = Math.hypot(x - xa, y - ya) || 1, db = Math.hypot(xb - x, yb - y) || 1, r = Math.min(6, da / 2, db / 2);
  return `L${x - (x - xa) / da * r} ${y - (y - ya) / da * r}Q${x} ${y} ${x + (xb - x) / db * r} ${y + (yb - y) / db * r}`;
}).join("");
/* Prueba los órdenes posibles de los carriles y se queda con el de menos cruces. Son seis cables como mucho */
function carriles(cs) {
  let mejor = null, menos = Infinity;
  const cruces = (o) => { let n = 0; for (let i = 0; i < o.length; i++) for (let j = 0; j < o.length; j++) if (i !== j) { const [a, b] = o[i], [c, d] = o[j], entre = (x) => x > Math.min(a, b) - 5 && x < Math.max(a, b) + 5; if (j < i && entre(c)) n++; if (j > i && entre(d)) n++; } return n; };
  const prueba = (hechos, faltan) => { if (!faltan.length) { const n = cruces(hechos); if (n < menos) { menos = n; mejor = hechos; } return; } faltan.forEach((c, i) => prueba([...hechos, c], faltan.filter((_, j) => j !== i))); };
  prueba([], cs); return mejor;
}
const COLUMNAS = (k) => (k === "luz" || (k in COLOR && k !== "perilla") ? 6 : 5), CABLE = { luz: "#B08900", boton1: "#1F8A4C", boton2: "#0F9AA7", perilla: "#E8751A" };
/* Cada pieza: dónde van sus patas, qué cable le llega del Arduino y cuál va al riel azul (GND) */
function mitad(fs, es, placa = "") {
  const todas = [...fs, ...es]; let c = Math.max(1, 1 + Math.ceil((30 - todas.reduce((n, k) => n + COLUMNAS(k), 0)) / 2)); const cortos = [], cs = [], cuerpos = [], largos = [];
  const X = Banco.colX, aRiel = (col, r = "rb-", color = "#26282C") => cortos.push([[hoyo("j" + col), hoyo(riel(r, col))], color]), /* Lo que se lee con número entra por abajo de la placa, y necesita 5V */ analogo = (k, pin, col) => { /* Con dos, cada una sube por su propio lado */ const n = largos.length, x = 506 - n * 11, y = 644 - n * 8; largos.push([[delPin(pin), [delPin(pin)[0], y], [x, y], [x, null], [X(col), null], hoyo("j" + col)], CABLE[k]]); }, de5V = () => [[delPin("5V"), [delPin("5V")[0], 652], [X(29), 652], hoyo("rb+:29")], "#D7262B"], pata = (id) => { const [x, y] = hoyo(id); return `<circle cx="${x}" cy="${y}" r="3.2" fill="#7D848D"/>`; };
  for (const k of todas) {
    const cx = X(c) + (COLUMNAS(k) - 2) * 9, esLed = k in COLOR && k !== PITO, pin = k === PITO ? 12 : esLed ? APARATOS[k].pin : k === "perilla" ? "A3" : k === "luz" ? "A1" : DIGITALES[k].pin;
    const cinta = (segundo) => `<rect x="${cx - COLUMNAS(k) * 9 + 3}" y="84" width="${COLUMNAS(k) * 18 - 6}" height="56" rx="3" fill="#F3E7C1" stroke="#D8C68F"/><text x="${cx}" y="107" text-anchor="middle" class="ent">${NOMBRE[k] || k}</text>${segundo}`, dice = (t, id = "") => `<text ${id} x="${cx}" y="131" text-anchor="middle" class="${id ? "val" : "pin"}">${t}</text>`, mide = `<text x="${cx}" y="131" text-anchor="middle" class="pin corto">${k in SERIE ? "" : "pin "}${pin} · <tspan id="v-${k}" class="val"></tspan></text>`;
    if (esLed) {
      const [rx, ry] = hoyo("h" + c), lx = X(c + 3) + 9, ly = hoyo("f1")[1]; cs.push([delPin(pin)[0], X(c), pin, "j" + c, COLOR[k]]); aRiel(c + 4);
      cuerpos.push(`${cinta(dice("pin " + pin))}<path d="M${rx} ${ry}H${X(c + 3)}" stroke="#9AA3AE" stroke-width="3"/>${pata("h" + c)}${pata("h" + (c + 3))}<rect x="${rx + 8}" y="${ry - 7}" width="38" height="14" rx="6" fill="#5B9BD5" stroke="#2F6EA8"/>${["#C62828", "#C62828", "#1B1B1B", "#1B1B1B", "#7B4A1E"].map((q, i) => `<path d="M${rx + 14.6 + i * 5.5 + (i === 4 ? 4.5 : 0)} ${ry - 7}v14" stroke="${q}" stroke-width="3.2"/>`).join("")}
        <g id="p-${k}" style="--c:${COLOR[k]}"><circle class="brillo" cx="${lx}" cy="${ly}" r="46" fill="url(#g-${k})"/>${pata("f" + (c + 3))}${pata("f" + (c + 4))}<circle class="bulbo" cx="${lx}" cy="${ly}" r="16"/><circle cx="${lx - 5}" cy="${ly - 5}" r="4" fill="#fff" opacity=".7"/></g>`);
    } else if (k === PITO) {
      const x = X(c + 1) + 9, y = hoyo("g1")[1]; cs.push([delPin(pin)[0], X(c + 1), pin, "j" + (c + 1), COLOR[k]]); aRiel(c + 2);
      cuerpos.push(`${cinta(dice("pin 12", 'id="nota"'))}<g id="p-${k}"><path class="ondas" d="M${x - 27} ${y - 14}q-8 14 0 28M${x + 27} ${y - 14}q8 14 0 28M${x - 36} ${y - 21}q-12 21 0 42M${x + 36} ${y - 21}q12 21 0 42"/><circle cx="${x}" cy="${y}" r="20" fill="#1F7A4C" stroke="#0E3F27"/><circle class="aro" cx="${x}" cy="${y}" r="9"/></g>`);
    } else if (k === "luz") {
      /* El LDR y su resistencia de 10 kΩ. El sol se desliza: a la izquierda es de noche */
      const [, y] = hoyo("f1"), [rx, ry] = hoyo("h" + (c + 2)), x = X(c + 1) + 9, xs = X(c + 1) - 4; aRiel(c + 1, "rb+", "#D7262B"); aRiel(c + 5); analogo(k, pin, c + 2);
      cuerpos.push(`${cinta(mide)}<path d="M${rx} ${ry}H${X(c + 5)}" stroke="#9AA3AE" stroke-width="3"/>${["f" + (c + 1), "f" + (c + 2), "h" + (c + 2), "h" + (c + 5)].map(pata).join("")}<rect x="${rx + 8}" y="${ry - 7}" width="38" height="14" rx="6" fill="#5B9BD5" stroke="#2F6EA8"/>${["#7B4A1E", "#1B1B1B", "#1B1B1B", "#C62828", "#7B4A1E"].map((q, i) => `<path d="M${rx + 14.6 + i * 5.5 + (i === 4 ? 4.5 : 0)} ${ry - 7}v14" stroke="${q}" stroke-width="3.2"/>`).join("")}
        <circle cx="${x}" cy="${y}" r="15" fill="#E9D9A8" stroke="#8A6A2A" stroke-width="2"/><path d="M${x - 8} ${y - 7}h14v5h-12v5h12v5h-14" fill="none" stroke="#B23A22" stroke-width="2.4"/>
        <g id="e-luz" class="entra" data-ent="luz" role="slider" tabindex="0" aria-label="Luz" aria-valuemin="0" aria-valuemax="1023"><rect x="${xs - 14}" y="${y - 56}" width="102" height="38" fill="#0000"/><rect id="via" x="${xs}" y="${y - 41}" width="74" height="8" rx="4" fill="#4A5568" stroke="#1B2430"/><g id="sol"><circle cx="${xs}" cy="${y - 37}" r="12" fill="#FFC93C" stroke="#8A5F12" stroke-width="2.5"/></g></g>`);
    } else if (k === "perilla") {
      const [x, y] = hoyo("h" + (c + 1)); aRiel(c + 1); aRiel(c + 3, "rb+", "#D7262B");
      analogo(k, pin, c + 2);
      cuerpos.push(`${cinta(mide)}${[1, 2, 3].map((q) => pata("h" + (c + q))).join("")}<g id="e-perilla" class="entra" data-ent="perilla" role="slider" tabindex="0" aria-label="Perilla" aria-valuemin="0" aria-valuemax="1023"><rect x="${x - 16}" y="${y - 70}" width="68" height="64" rx="6" fill="#2E6FCE" stroke="#174A92"/><circle cx="${x + 18}" cy="${y - 38}" r="25" fill="#F1F3F6" stroke="#8A8F96"/><path id="aguja" d="M${x + 18} ${y - 38}v-21" data-x="${x + 18}" data-y="${y - 38}" stroke="#B23A22" stroke-width="6" stroke-linecap="round"/></g>`);
    } else {
      const col = c + 1, x0 = X(col), x1 = X(col + 2), y0 = hoyo("e1")[1], y1 = hoyo("f1")[1]; cs.push([delPin(pin)[0], x0, pin, "j" + col, CABLE[k]]); aRiel(col + 2);
      cuerpos.push(`${cinta(mide)}${["e" + col, "f" + col, "e" + (col + 2), "f" + (col + 2)].map(pata).join("")}<g id="e-${k}" class="entra" data-ent="${k}" role="button" tabindex="0" aria-label="${NOMBRE[k]}, pin ${pin}"><rect x="${x0 - 14}" y="${y0 - 14}" width="${x1 - x0 + 28}" height="${y1 - y0 + 28}" fill="#0000"/><rect x="${x0 - 8}" y="${y0 - 6}" width="${x1 - x0 + 16}" height="${y1 - y0 + 12}" rx="4" fill="#2A2E35"/><circle class="tapa" cx="${(x0 + x1) / 2}" cy="${(y0 + y1) / 2}" r="16" fill="#E5534A" stroke="#000a"/></g>`);
    }
    c += COLUMNAS(k);
  }
  /* El cable de GND baja por la columna libre más cercana a su pin, para no quedar encima de otro */
  const usadas = [...cs.map((q) => q[1]), ...cortos.map(([ps]) => ps[0][0])], gnd = delPin("GND")[0], libre = [...Banco.holes.values()].filter((h) => h.id.startsWith("rb-") && usadas.every((x) => Math.abs(x - h.x) > 12)).sort((a, b) => Math.abs(a.x - gnd) - Math.abs(b.x - gnd))[0].id;
  cs.push([gnd, hoyo(libre)[0], "GND", libre, "#26282C"]);
  largos.forEach(([l], n) => cs.push([l[2][0], l[5][0], null, n, null]));
  const orden = carriles(cs), hilos = [...cortos, ...orden.map(([, , pin, id, color], i) => { const y = 356 + i * 8; if (!color) { largos[id][0][3][1] = largos[id][0][4][1] = y; return null; } const a = delPin(pin), b = hoyo(id); return [Math.abs(a[0] - b[0]) < 4 ? [a, b] : [a, [a[0], y], [b[0], y], b], color]; }).filter(Boolean), ...largos, ...(largos.length ? [de5V()] : [])];
  const dibujo = `${fs.filter((k) => k in LEDS).map((k) => `<radialGradient id="g-${k}"><stop offset=".25" stop-color="${COLOR[k]}" stop-opacity=".95"/><stop offset="1" stop-color="${COLOR[k]}" stop-opacity="0"/></radialGradient>`).join("")}${placa ? TABLA_UNO.replace("ARDUINO UNO", "ARDUINO " + placa).replace('id="p-placa"', `id="p-placa${placa > 1 ? placa : ""}"`) : TABLA_UNO}
    <g fill="none" stroke-linecap="round">${hilos.map(([ps, color]) => `<path d="${camino(ps)}" stroke="#0003" stroke-width="6.5" transform="translate(0 1.5)"/><path d="${camino(ps)}" stroke="${color}" stroke-width="4.6"/>`).join("")}</g>${hilos.map(([ps, color]) => [ps[0], ps[ps.length - 1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="#0006"/>`).join("")).join("")}${cuerpos.join("")}`;
  return { dibujo, largo: largos.length, libre: 356 + orden.length * 8 };
}
function dibujarMesa(fs, es) {
  const nombre = `Protoboard y Arduino con ${[...fs.map(quien), ...es.map((k) => NOMBRE[k])].join(", ")}`; if (!M.equipo) { const m = mitad(fs, es); return `<svg viewBox="8 8 604 ${m.largo ? 654 : 628}" role="group" aria-label="${nombre}">${m.dibujo}</svg>`; }
  /* Dos placas: una al lado de la otra o, en el celular parado, una debajo de la otra. TX va a RX, RX a TX, y los dos GND se unen */
  const abajo = innerWidth < 800 && !acostado(), dx = abajo ? 0 : 608, dy = abajo ? 660 : 0, a = mitad([], es, 1), b = mitad(fs, [], 2), gnd = [...Banco.holes.values()].filter((h) => h.kind === "pin" && h.pin === "GND" && h.side === "b").pop(), tierra = [gnd.x, gnd.y + BAJA], lado = abajo ? 600 : 606;
  const une = (p, q, ya, yb, x) => [p, [p[0], ya], [x, ya], [x, yb + dy], [q[0] + dx, yb + dy], [q[0] + dx, q[1] + dy]], cables = [[une(delPin(1), delPin(0), a.libre, b.libre, lado), "#E2792B"], [une(delPin(0), delPin(1), a.libre + 8, b.libre + 8, lado - 8), "#2E9E9A"], [une(tierra, tierra, 662, 662, lado + (abajo ? 8 : 0)), "#26282C"]], y = a.libre + (abajo ? 330 : 0), medio = abajo ? 575 : 606;
  return `<svg viewBox="8 8 ${604 + dx} ${662 + dy}" role="group" aria-label="Dos Arduinos conectados. ${nombre}">${a.dibujo}<g transform="translate(${dx} ${dy})">${b.dibujo}</g><g id="p-cable" fill="none" stroke-linecap="round">${cables.map(([ps, c], i) => `<path d="${camino(ps)}" stroke="#0003" stroke-width="6.5" transform="translate(0 1.5)"/><path${i ? "" : ' class="habla"'} d="${camino(ps)}" stroke="${c}" stroke-width="4.6"/>`).join("")}<g class="sobre"><circle cx="${medio}" cy="${y}" r="27" fill="#FFF3C9" stroke="#3B2618" stroke-width="4"/><text id="letra" x="${medio}" y="${y + 12}" text-anchor="middle" font-size="34" font-weight="800" fill="#3B2618" stroke="none"></text></g></g></svg>`;
}
