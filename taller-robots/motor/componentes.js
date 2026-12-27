/* Catálogo de componentes.
   Para agregar uno nuevo basta con otra entrada B.componente({...}) en este archivo:
   ahí se define su dibujo, su parte eléctrica, su panel, sus errores y, si los necesita, sus bloques. */
(function (B, Codigo) {
  B.comandos = {};
  const es = (n, d = 1) => Number(n).toLocaleString("es-EC", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false });
  const fmtI = (a) => { const m = Math.abs(a) * 1000; return m >= 1 ? es(m, 1) + " mA" : es(m, 2) + " mA"; };
  const fmtO = (o) => (o >= 1e6 ? es(o / 1e6, 1) + " MΩ" : o >= 1000 ? es(o / 1000, o >= 10000 ? 0 : 1) + " kΩ" : Math.round(o) + " Ω");
  B.fmt = { es, fmtI, fmtO };
  /* Voltaje mínimo para que suene el buzzer activo: lo usan la revisión, el sonido y el texto del aviso. */
  const BUZ_MIN = 2.4;
  /* Energía de los módulos, según la hoja de datos de cada uno. Se acepta la fuente que sea: los 5 V del Arduino o pilas
     en serie. El voltaje que se compara es el de las fuentes (3 pilas = 4,5 V) y no baja por la carga, así que 3 pilas siempre alcanzan los 4,5 V. Con menos del mínimo no funcionan; con más de 6 V se dañan.
       DHT11: 3,3 a 5,5 V.  HC-SR04: 4,5 a 5,5 V.  LCD 1602: 4,5 a 5,5 V.
       Los demás módulos del kit (IR, humedad, sonido, nivel de agua, paso a paso): de 3 a 5 V. */
  const V_MOD = 3, V_DHT = 3.3, V_HCSR = 4.5, V_LCD = 4.5;
  const fmtV = (v) => es(v, v % 1 ? 1 : 0);
  /* «falta: X» con uno, «faltan: X, Y» con varios */
  const faltaTxt = (l) => (l.length > 1 ? "faltan: " : "falta: ") + l.join(", ");
  const el = (nombre) => "El " + nombre.charAt(0).toLowerCase() + nombre.slice(1);
  /* ¿Llega a este módulo al menos su voltaje mínimo y su GND es el del Arduino? Sirve para que lea o responda */
  const alimentado = (U, nv, ng, min) => { const V = U.voltios(nv, ng); return ng === U.find("gnd") && V !== null && V >= min - 1e-6; };
  const medicion = (r) => es(Math.abs(r.vd), 2) + " V · " + fmtI(r.i);
  const trazo = (u, ok, no) => ({ stroke: u.sel ? "#1F6FB2" : no, "stroke-width": u.sel ? 3 : ok });
  const fila = (id) => { const h = B.holes.get(id); return [h.row, h.col]; };
  const tresPatas = (p) => { const [r, c] = fila(p.a); return [p.a, r + (c + 1), r + (c + 2)]; };
  const anclaTres = (h) => ({ a: h.row + Math.min(h.col, B.COLS - 2) });
  /* Piezas grandes: en el protoboard va un conector con los nombres; el cuerpo queda sobre la mesa, unido con una cinta de cables. */
  const COL_CINTA = ["#E8751A", "#2E6FCE", "#1F8A4C", "#8A4FD6", "#C9A227", "#0E9FAE", "#B5477E", "#6B7686"];
  const cajaConector = (patas) => (p) => { const L = patas(p), a = B.holes.get(L[0]), z = B.holes.get(L[L.length - 1]); return { x0: a.x - 11, x1: z.x + 11, y0: a.y - 19, y1: a.y + 7 }; };
  /* Módulos sueltos: no van en el protoboard; sus pines están en el borde de arriba del cuerpo y cada uno lleva su cable.
     Sus orificios se llaman "<id de la pieza>:<n.º de pin>" y se registran al ubicar los cuerpos. */
  const pinesSueltos = (p, n) => Array.from({ length: n }, (_, i) => p.id + ":" + i);
  const posPinSuelto = (p, i, n) => { const t = B.comps[p.type].tam(p); return { x: p._bx + t.w / 2 + (i - (n - 1) / 2) * B.P, y: p._by - 12 }; };
  B.registrarSueltos = (parts) => {
    for (const [id, h] of B.holes) if (h.kind === "mod") B.holes.delete(id);
    /* las piezas de dos patas (motor, pilas) sueltas usan sus pines como patas «a» y «b»: así el cálculo eléctrico no cambia */
    for (const p of parts) if (p.suelto && B.comps[p.type] && B.comps[p.type].forma === "dos") { p.a = p.id + (p.inv ? ":1" : ":0"); p.b = p.id + (p.inv ? ":0" : ":1"); }
    for (const p of parts) { if (!p.suelto || p._bx == null) continue; const d = B.comps[p.type], L = d.patas(p); L.forEach((id, i) => { const { x, y } = posPinSuelto(p, i, L.length); B.holes.set(id, { id, x, y, net: id, kind: "mod", label: d.corto + ": pin " + (d.etqPines ? d.etqPines[i] : i + 1) }); }); }
  };
  /* Circuitos escritos con el módulo enchufado al protoboard (formato anterior): el módulo pasa a ir suelto y cada
     cable que llegaba a la columna de uno de sus pines va directo a ese pin. Cambia «parts» y «wires» en el lugar.
     Si en esa columna también hay patas de otra pieza, se agrega un cable del pin a la columna para no perder la conexión. */
  const columna = (id) => { const h = B.holes.get(id); return h && h.kind === "bb" ? h.col + ("abcde".includes(h.row) ? "t" : "b") : null; };
  B.soltarModulos = (parts, wires, idDe = (p) => p.id) => {
    const pinDe = new Map(), puentes = [];
    for (const p of parts) {
      const d = B.comps[p.type]; if (!d || !d.puedeSuelto || p.suelto || !p.a) continue;
      const L = d.patas(p), id = idDe(p); L.forEach((h, i) => { const k = columna(h); if (k) { if (!pinDe.has(k)) pinDe.set(k, []); pinDe.get(k).push({ pin: id + ":" + i, hueco: h }); } });
      p.suelto = true; if (d.forma === "dos") { p.a = id + ":0"; p.b = id + ":1"; } else { delete p.a; delete p.b; }
    }
    if (!pinDe.size) return puentes;
    const conPatas = new Set(); for (const p of parts) if (!p.suelto) for (const h of B.legsOf(p)) { const k = columna(h); if (k && pinDe.has(k)) conPatas.add(k); }
    for (const w of wires) for (const e of ["a", "b"]) { const k = columna(w[e]); if (k && pinDe.has(k) && !conPatas.has(k)) w[e] = pinDe.get(k)[0].pin; }
    for (const [k, L] of pinDe) { if (conPatas.has(k)) for (const q of L) puentes.push({ a: q.pin, b: q.hueco, color: "#1F8A4C" }); else for (let i = 1; i < L.length; i++) puentes.push({ a: L[i].pin, b: L[0].pin, color: "#1F8A4C" }); }
    wires.push(...puentes);
    return puentes;
  };
  /* Si dos o más cables llegan a GND (o a 5 V) del Arduino, un solo cable va del Arduino a la línea − (o +) del protoboard
     y los demás se pasan a esa línea, a la altura de su pieza. Cambia «wires» en el lugar y agrega los cables nuevos al final.
     Devuelve { nuevos, cambiados } para rehacer los textos de los pasos. */
  B.porRieles = (parts, wires) => {
    const nuevos = [], cambiados = new Set(), usados = new Set();
    for (const w of wires) { usados.add(w.a); usados.add(w.b); }
    for (const p of parts) if (!p.suelto) for (const h of B.legsOf(p)) usados.add(h);
    const colDe = (id) => { const h = B.holes.get(id); if (!h) return 15; if (h.col) return h.col; return Math.max(1, Math.min(B.COLS, Math.round((h.x - B.colX(1)) / B.P) + 1)); };
    const arriba = (id) => { const h = B.holes.get(id); return !!h && h.kind === "bb" && "abcde".includes(h.row); };
    const libreEn = (riel, c) => { for (let d = 0; d < B.COLS; d++) for (const x of [c - d, c + d]) { if (x < 1 || x > B.COLS || (x - 1) % 6 === 5) continue; const id = riel + ":" + x; if (!usados.has(id)) { usados.add(id); return id; } } return null; };
    for (const [pin, s, color] of [["GND", "-", "#20242B"], ["5V", "+", "#D7262B"]]) {
      const esPin = (id) => { const h = B.holes.get(id); return !!h && h.kind === "pin" && h.pin === pin; };
      const lista = wires.filter((w) => esPin(w.a) || esPin(w.b));
      if (lista.length < 2) continue;
      /* El cable principal: del pin del Arduino a la línea de abajo */
      const fuente = B.pinHole(pin), principal = { a: fuente, b: libreEn("rb" + s, 3), color };
      let puente = null;
      for (const w of lista) {
        const k = esPin(w.a) ? "a" : "b", otro = w[k === "a" ? "b" : "a"], h = B.holes.get(otro);
        let riel;
        if (h && h.kind === "rail") { riel = h.net; w[k] = libreEn(riel, colDe(otro)) || w[k]; }
        else { riel = arriba(otro) ? "rt" + s : "rb" + s; w[k] = libreEn(riel, colDe(otro)); }
        cambiados.add(w);
        if (riel.startsWith("rt") && !puente) puente = { a: libreEn("rb" + s, 29), b: libreEn("rt" + s, 29), color };
      }
      nuevos.push(principal); if (puente) nuevos.push(puente);
    }
    wires.push(...nuevos);
    return { nuevos, cambiados };
  };
  /* Textos de un paso, para circuitos que no los traen: «Coloca la resistencia de 220 Ω», «Une el pin 13 con la pata + del LED rojo» */
  const ohmios = (r) => (r >= 1000 ? String(r / 1000).replace(".", ",") + " kΩ" : r + " Ω");
  B.nombrePieza = (p) => {
    const d = B.comps[p.type]; if (!d) return "la pieza";
    if (p.type === "res") return "la resistencia de " + ohmios(p.ohm || 220);
    if (p.type === "led") return "el LED " + (p.color || "rojo");
    const de = d.de ? d.de(p) : "de la pieza"; return de.startsWith("del ") ? "el " + de.slice(4) : de.startsWith("de ") ? de.slice(3) : de;
  };
  const delPieza = (p) => { const n = B.nombrePieza(p); return n.startsWith("el ") ? "del " + n.slice(3) : "de " + n; };
  B.textoPieza = (p) => {
    const n = B.nombrePieza(p), N = n[0].toUpperCase() + n.slice(1);
    if (p.suelto) return `Coloca ${n} junto al Arduino: no va en el protoboard, cada pin lleva su cable.`;
    if (p.type === "led") return `Coloca ${n}. Su pata + (la larga) va hacia la resistencia.`;
    if (p.type === "btn") return `Coloca ${n} en el centro del protoboard.`;
    if (p.type === "l293" || p.type === "hc595") return `Coloca ${n} en el centro del protoboard, con la muesca a la izquierda.`;
    return `Coloca ${n}.` || N;
  };
  B.textoHueco = (id, parts) => {
    const h = B.holes.get(id), m = /^(.+):(\d+)$/.exec(String(id));
    if (m && (!h || h.kind === "mod")) { const p = parts.find((x) => x.id === m[1]); if (p) { const d = B.comps[p.type]; return `el pin ${d.etqPines ? d.etqPines[+m[2]] : +m[2] + 1} ${delPieza(p)}`; } }
    if (!h) return "ese orificio";
    if (h.kind === "pin") return h.pin === "GND" ? "el pin GND del Arduino" : h.pin === "5V" ? "el pin 5 V del Arduino" : h.pin === "3V3" ? "el pin 3,3 V del Arduino" : "el pin " + h.pin;
    if (h.kind === "rail") return `la línea ${h.net.endsWith("+") ? "+ (5 V)" : "− (GND)"}${h.net.startsWith("rt") ? " de arriba" : ""} del protoboard`;
    const k = columna(id);
    for (const p of parts) {
      if (p.suelto) continue; const L = B.legsOf(p), i = L.findIndex((x) => columna(x) === k); if (i < 0) continue;
      if (p.type === "led") return `la pata ${i === 0 ? "+" : "−"} ${delPieza(p)}`;
      if (p.type === "res") return "una pata " + delPieza(p);
      if (p.type === "btn") return "un lado " + delPieza(p);
      return "una pata " + delPieza(p);
    }
    return "la columna " + h.col + " del protoboard";
  };
  B.textoCable = (w, parts) => `Une ${B.textoHueco(w.a, parts)} con ${B.textoHueco(w.b, parts)}.`;
  /* Orden para armar un circuito completo pieza por pieza: primero los cables de energía del protoboard,
     luego cada pieza seguida de los cables que ya se pueden poner, y al final lo que quede. */
  B.ordenArmado = (parts, wires) => {
    const pasos = [], puesto = new Set(), cols = new Set(), quedan = new Set(wires);
    const listo = (x) => { const h = B.holes.get(x); if (h && (h.kind === "pin" || h.kind === "rail")) return true; const m = /^(.+):(\d+)$/.exec(String(x)); if (m && (!h || h.kind === "mod")) return puesto.has(m[1]); return cols.has(columna(x)); };
    const soltar = () => { for (const w of [...quedan]) if (listo(w.a) && listo(w.b)) { pasos.push({ cable: w }); quedan.delete(w); } };
    soltar();
    for (const p of parts) { pasos.push({ pieza: p }); puesto.add(p.id); if (!p.suelto) for (const h of B.legsOf(p)) cols.add(columna(h)); soltar(); }
    for (const w of quedan) pasos.push({ cable: w });
    return pasos;
  };
  const cajaDe = (patas) => (p) => (p.suelto ? B.cajaCuerpo(p) : cajaConector(patas)(p));
  B.cajaCuerpo = (p) => { const d = B.comps[p.type]; if (!d.tam || (d.forma === "dos" && !p.suelto)) return null; const t = d.tam(p); return { x0: p._bx, y0: p._by, x1: p._bx + t.w, y1: p._by + t.h }; };
  /* Si el cuerpo no se ha movido a mano, busca un lugar libre arriba del protoboard. */
  B.colocarCuerpos = (parts, conArduino = true) => {
    const hechas = [], grandes = parts.filter((p) => B.comps[p.type] && B.comps[p.type].tam && (p.suelto || B.comps[p.type].forma !== "dos")), choca = (x, y, w, h) => hechas.some((o) => x < o.x + o.w + 8 && o.x < x + w + 8 && y < o.y + o.h + 8 && o.y < y + h + 8);
    for (const p of grandes) if (p.bx != null) { const t = B.comps[p.type].tam(p); p._bx = p.bx; p._by = p.by; hechas.push({ x: p.bx, y: p.by, w: t.w, h: t.h }); }
    /* Una fila libre cerca de los pines, y si no cabe, otra más lejos */
    const enFilaLibre = (x0, y0, w, h, dy) => { for (let y = y0; Math.abs(y - y0) < 3000; y += dy) for (let k = 0; k < 70; k++) { const x = x0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 20; if (x >= 4 && x + w <= 632 && !choca(x, y, w, h)) return { x, y }; } return { x: x0, y: y0 }; };
    /* Junto al Arduino: columnas a los lados, debajo del protoboard */
    const alLado = (x, y0, w, h) => { for (let y = y0; y + h <= 620; y += 8) if (!choca(x, y, w, h)) return { x, y }; return null; };
    for (const p of grandes) {
      if (p.bx != null) continue;
      if (p.suelto) { /* al lado del Arduino, debajo del protoboard; si no cabe, arriba del protoboard. 30 px arriba para los pines */
        const t = B.comps[p.type].tam(p), h = t.h + 30, lugar = (conArduino && (alLado(490, 380, t.w, h) || alLado(150 - t.w, 380, t.w, h))) || enFilaLibre(Math.max(4, 320 - t.w / 2), 8 - h, t.w, h, -20);
        p._bx = lugar.x; p._by = lugar.y + 30; hechas.push({ x: lugar.x, y: lugar.y, w: t.w, h }); continue;
      }
      const d = B.comps[p.type], t = d.tam(p), L = d.patas(p), a = B.holes.get(L[0]), z = B.holes.get(L[L.length - 1]), cx = (a.x + z.x) / 2, xc = Math.max(4, Math.min(632 - t.w, cx - t.w / 2));
      let lugar = null;
      if ("fghij".includes(a.row)) {
        if (!conArduino) lugar = enFilaLibre(xc, 380, t.w, t.h, 20);
        else if (t.w <= 165) { const izq = () => alLado(150 - t.w, 380, t.w, t.h), der = () => alLado(490, 380, t.w, t.h); lugar = cx < 310 ? izq() || der() : der() || izq(); }
      }
      if (!lugar) lugar = enFilaLibre(xc, 8 - t.h, t.w, t.h, -20);
      p._bx = lugar.x; p._by = lugar.y; hechas.push({ x: lugar.x, y: lugar.y, w: t.w, h: t.h });
    }
    B.registrarSueltos(parts);
  };
  function conector(p, g, u, { patas, etq, colores = {}, letra = 10 }) {
    if (p.suelto) { const L = patas(p); L.forEach((id, i) => { const q = B.holes.get(id); if (!q) return; const col = colores[i] || COL_CINTA[i % COL_CINTA.length]; u.el("rect", { x: q.x - 5, y: q.y - 2, width: 10, height: 14, rx: 2, fill: "#20242B" }, g); u.el("circle", { cx: q.x, cy: q.y, r: 3.6, fill: col, stroke: "#0006" }, g); u.txt(etq[i], q.x, q.y - 7, { fill: "#F3EFFC", "font-size": letra, "font-weight": 700, "text-anchor": "middle" }, g); }); return; }
    const L = patas(p), c = B.cajaCuerpo(p), cx = (c.x0 + c.x1) / 2, n = L.length, a = B.holes.get(L[0]), z = B.holes.get(L[n - 1]), arribaY = a.y - 17;
    L.forEach((l, i) => {
      const q = B.holes.get(l), tx = cx + (i - (n - 1) / 2) * B.P, ty = q.y > c.y1 ? c.y1 : q.y < c.y0 ? c.y0 : c.y1, col = colores[i] || COL_CINTA[i % COL_CINTA.length], k = (tx > q.x ? n - 1 - i : i) * 3, ym = ty > q.y ? Math.max(352, (q.y + ty) / 2 - 3 * n / 2) + k : (arribaY + ty) / 2 - k;
      u.el("path", { d: Math.abs(tx - q.x) < 0.5 ? `M${q.x} ${q.y}V${ty}` : `M${q.x} ${q.y}V${ym}H${tx}V${ty}`, fill: "none", stroke: col, "stroke-width": 3 }, g);
      u.el("circle", { cx: q.x, cy: q.y, r: 3.6, fill: col, stroke: "#0006" }, g);
    });
    u.el("rect", { x: a.x - 10, y: arribaY, width: z.x - a.x + 20, height: 13, rx: 2, fill: "#20242B", ...trazo(u, 0, "#0000") }, g);
    L.forEach((l, i) => u.txt(etq[i], B.holes.get(l).x, arribaY + 10, { fill: "#fff", "font-size": letra, "font-weight": 700, "text-anchor": "middle" }, g));
  }

  B.componente({
    tipo: "led", nombre: "LED", corto: "LED", forma: "dos", separacion: 1, rango: [1, 4], grosor: 14,
    icono: '<circle cx="20" cy="16" r="10" fill="#E5352B"/><path d="M14 26v8M26 26v6" stroke="#7D848D" stroke-width="3"/>',
    de: (p) => "del LED " + p.color,
    nuevo: () => ({ color: "rojo" }),
    colores: { rojo: "#E5352B", amarillo: "#F2C21E", verde: "#23A455", azul: "#2E7BE6" },
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), diode: true, vf: { rojo: 2, amarillo: 2.1, verde: 2.2, azul: 3 }[p.color || "rojo"], rs: 15, led: true }],
    campos: [{ campo: "color", tipo: "lista", id: "iCol", etq: "Color", opciones: [["rojo", "rojo"], ["amarillo", "amarillo"], ["verde", "verde"], ["azul", "azul"]] }, { accion: "invertir", id: "iRot", texto: "Invertir patas" }],
    dibujar(p, g, u) {
      const { t, a, b } = u.cuerpo(p, g), c = this.colores[p.color];
      u.el("circle", { "data-halo": 1, cx: 0, cy: 0, r: 28, fill: c, opacity: 0, style: "filter:blur(8px)" }, t);
      u.el("circle", { "data-body": 1, cx: 0, cy: 0, r: 11, fill: c, opacity: 0.55, ...trazo(u, 1.2, "#00000066") }, t);
      u.el("circle", { cx: -3.5, cy: -3.5, r: 3, fill: "#fff", opacity: 0.65 }, t);
      u.txt("+", a.x + (a.x === b.x ? 11 : -3), a.y + (a.x === b.x ? 4 : -9), { fill: "#B23A2E", "font-size": 15, "font-weight": 900, "text-anchor": "middle" }, g);
    },
    reiniciar(p) { p._b = 0; p.burned = false; },
    correr(p, r, c) {
      const meta = r.on ? Math.pow(Math.min(1, r.i / 0.015), 0.6) : 0;
      p._b = (p._b || 0) + (meta - (p._b || 0)) * (1 - Math.exp(-c.dt / c.tau));
      if (r.i > 0.04 && !p.burned) { p.burned = true; c.nota("burn" + p.id, "err", `¡Se quemó un LED ${p.color}! Pasaron ${fmtI(r.i)} y aguanta unos 20 mA. Agrégale una resistencia en serie. Al detener la simulación se repone.`); c.marcar(); }
      if (r.i > 0.025 && !p.burned) c.nota("alto" + p.id, "warn", `Al LED ${p.color} le pasan ${fmtI(r.i)} y lo normal es hasta 20 mA: brilla, pero se desgasta. Usa una resistencia más grande.`); else c.borrar("alto" + p.id);
      if (r.vd < -1) c.nota("rev" + p.id, "warn", `El LED ${p.color} está al revés: la pata con + debe ir hacia el lado positivo. Selecciónalo y presiona «Invertir patas».`);
    },
    pintar(p, g, r, c) {
      const b = c.corre ? p._b || 0 : 0, body = g.querySelector("[data-body]"), halo = g.querySelector("[data-halo]");
      if (p.burned) { body.setAttribute("fill", "#33373E"); body.setAttribute("opacity", 1); halo.setAttribute("opacity", 0); return; }
      body.setAttribute("fill", this.colores[p.color]); body.setAttribute("opacity", 0.55 + 0.45 * b); halo.setAttribute("opacity", b * 0.85);
    },
    medir: medicion,
    salida: (p) => (p.burned ? 0 : p._b || 0),
  });

  const BANDAS = ["#1B1B1B", "#7B4A1E", "#C62828", "#E8751A", "#F2C81E", "#2E9446", "#1F6FB2", "#7B57A8", "#8A8F96", "#F4F4F4"];
  /* Resistencias de película metálica como las del kit: 5 bandas (3 cifras, multiplicador y tolerancia marrón de 1 %) */
  const bandas = (o) => { let m = 0, v = o; while (v >= 1000) { v /= 10; m++; } while (v < 100) { v *= 10; m--; } const t = Math.round(v); return [BANDAS[Math.floor(t / 100)], BANDAS[Math.floor(t / 10) % 10], BANDAS[t % 10], m >= 0 ? BANDAS[m] : m === -1 ? "#C9A227" : "#B8BEC6", BANDAS[1]]; };
  B.bandasRes = bandas;
  B.componente({
    tipo: "res", nombre: "Resistencia", corto: "Resistencia", forma: "dos", separacion: 4, rango: [2, 10], grosor: 11,
    icono: '<path d="M2 20h36" stroke="#7D848D" stroke-width="3"/><rect x="8" y="13" width="24" height="14" rx="6" fill="#5B9BD5"/><path d="M12 13v14M16 13v14M20 13v14M24 13v14" stroke="#C62828" stroke-width="2"/><path d="M29 13v14" stroke="#7B4A1E" stroke-width="2"/>',
    de: () => "de la resistencia",
    nuevo: () => ({ ohm: 220 }),
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), g: 1 / p.ohm }],
    campos: [{ campo: "ohm", tipo: "lista", num: true, id: "iOhm", etq: "Valor", opciones: [220, 330, 1000, 10000, 100000].map((o) => [o, fmtO(o)]) }],
    dibujar(p, g, u) {
      const { t } = u.cuerpo(p, g);
      u.el("rect", { x: -19, y: -7, width: 38, height: 14, rx: 6, fill: "#5B9BD5", ...trazo(u, 1, "#2F6EA8") }, t);
      bandas(p.ohm).forEach((c, i) => u.el("rect", { x: -14 + i * 5.5 + (i === 4 ? 4.5 : 0), y: -7, width: 3.2, height: 14, fill: c }, t));
    },
    medir: medicion,
  });

  B.componente({
    tipo: "btn", nombre: "Pulsador", corto: "Pulsador", forma: "fija", presion: true,
    icono: '<rect x="8" y="8" width="24" height="24" rx="4" fill="#2A2E35"/><circle cx="20" cy="20" r="8" fill="#E5534A"/>',
    de: () => "del pulsador",
    nuevo: () => ({}),
    ancla: (h) => { const col = Math.min(h.col, B.COLS - 2); return { col, a: "e" + col }; },
    patas: (p) => [p.a, "f" + p.col, "e" + (p.col + 2), "f" + (p.col + 2)],
    internos: (p) => [[p.a, "f" + p.col], ["e" + (p.col + 2), "f" + (p.col + 2)]],
    electrico: (p, n) => (p.pressed ? [{ a: n(p.a), b: n("e" + (p.col + 2)), g: 100 }] : []),
    caja: (p) => ({ x0: B.colX(p.col) - 9, x1: B.colX(p.col + 2) + 9, y0: B.holes.get(p.a).y - 7, y1: B.holes.get("f" + p.col).y + 7 }),
    dibujar(p, g, u) {
      const x0 = B.colX(p.col), x1 = B.colX(p.col + 2), y0 = B.holes.get(p.a).y, y1 = B.holes.get("f" + p.col).y;
      for (const l of this.patas(p)) { const h = B.holes.get(l); u.el("circle", { cx: h.x, cy: h.y, r: 3, fill: "#AEB5BD" }, g); }
      u.el("rect", { x: x0 - 7, y: y0 - 5, width: x1 - x0 + 14, height: y1 - y0 + 10, rx: 4, fill: "#2A2E35", ...trazo(u, 1, "#000") }, g);
      u.el("circle", { "data-cap": 1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, r: 12, fill: p.pressed ? "#8E1F18" : "#E5534A", stroke: "#000a" }, g);
    },
    reiniciar(p) { p.pressed = false; },
    pintar(p, g) { g.querySelector("[data-cap]").setAttribute("fill", p.pressed ? "#8E1F18" : "#E5534A"); },
    medir: (r, p) => (p.pressed ? "Presionado: " + fmtI(r.i) : "Suelto"),
  });

  B.componente({
    tipo: "ldr", nombre: "Fotorresistencia (LDR)", corto: "LDR (luz)", forma: "dos", separacion: 1, rango: [1, 4], grosor: 14,
    icono: '<circle cx="20" cy="18" r="12" fill="#D99A3C"/><path d="M12 14h14v3H14v3h12v3H12" fill="none" stroke="#6B3E10" stroke-width="2"/>',
    de: () => "de la fotorresistencia",
    nuevo: () => ({ luz: 0.7 }),
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), g: 1 / B.ldrOhm(p.luz ?? 0.7) }],
    campos: [{ campo: "luz", tipo: "deslizador", id: "iLuz", etq: "Luz" }],
    dibujar(p, g, u) {
      const { t } = u.cuerpo(p, g);
      u.el("circle", { cx: 0, cy: 0, r: 12, fill: "#D99A3C", ...trazo(u, 1.2, "#8A5A1E") }, t);
      u.el("path", { d: "M-8 -4H5V-1H-6V2H6V5H-8", fill: "none", stroke: "#6B3E10", "stroke-width": 1.6 }, t);
    },
    medir: (r, p) => medicion(r) + " · " + fmtO(B.ldrOhm(p.luz ?? 0.7)),
  });

  B.componente({
    tipo: "buz", nombre: "Buzzer activo", corto: "Buzzer act.", forma: "dos", separacion: 1, rango: [1, 4], grosor: 14,
    icono: '<circle cx="20" cy="20" r="15" fill="#23272E"/><circle cx="20" cy="20" r="6" fill="#596069"/>',
    de: () => "del buzzer activo",
    nuevo: () => ({}),
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), diode: true, vf: 1, rs: 300 }],
    campos: [{ accion: "invertir", id: "iRot", texto: "Invertir patas" }],
    dibujar(p, g, u) {
      const { t, a, b } = u.cuerpo(p, g);
      u.el("circle", { cx: 0, cy: 0, r: 16, fill: "#23272E", ...trazo(u, 1, "#000") }, t);
      u.el("circle", { "data-ring": 1, cx: 0, cy: 0, r: 8, fill: "#596069" }, t);
      u.txt("+", a.x + (a.x === b.x ? 14 : -3), a.y + (a.x === b.x ? 4 : -13), { fill: "#B23A2E", "font-size": 15, "font-weight": 900, "text-anchor": "middle" }, g);
    },
    correr(p, r, c) { if (r.on && r.vd < BUZ_MIN) c.nota("bz" + p.id, "warn", `El buzzer activo recibe ${es(r.vd, 1)} V y necesita al menos ${es(BUZ_MIN, 1)} V para sonar. Agrega pilas en serie.`); else if (r.vd > 6.5) c.nota("bz" + p.id, "warn", `El buzzer activo recibe ${es(r.vd, 1)} V y es de unos 5 V: se puede dañar.`); else c.borrar("bz" + p.id); },
    pintar(p, g, r, c) { const on = c.corre && r && r.on && r.vd >= BUZ_MIN; if (on) c.buzz = true; g.querySelector("[data-ring]").setAttribute("fill", on ? (Math.floor(performance.now() / 60) % 2 ? "#F29A48" : "#C4501E") : "#596069"); },
    medir: medicion,
    salida: (p, r) => (r && r.on && r.vd >= BUZ_MIN ? 1 : 0),
  });

  B.componente({
    tipo: "pot", nombre: "Potenciómetro 10 kΩ", corto: "Potencióm.", forma: "fija",
    icono: '<rect x="7" y="9" width="26" height="22" rx="3" fill="#2E6FCE"/><circle cx="20" cy="20" r="8" fill="#F1F3F6"/><path d="M20 20V12" stroke="#2A2E35" stroke-width="3"/>',
    de: () => "del potenciómetro",
    nuevo: () => ({ pos: 0.5 }),
    ancla: anclaTres, patas: tresPatas,
    electrico(p, n) { const [a, w, b] = tresPatas(p), f = p.pos ?? 0.5; return [{ a: n(a), b: n(w), g: 1 / Math.max(1, 1e4 * f) }, { a: n(w), b: n(b), g: 1 / Math.max(1, 1e4 * (1 - f)) }]; },
    campos: [{ campo: "pos", tipo: "deslizador", id: "iPos", etq: "Giro" }],
    caja(p) { const [x, y] = [B.holes.get(p.a).x, B.holes.get(p.a).y]; return { x0: x - 12, x1: x + 48, y0: y - 42, y1: y + 7 }; },
    dibujar(p, g, u) {
      const [a] = tresPatas(p), h = B.holes.get(a);
      for (const l of tresPatas(p)) { const q = B.holes.get(l); u.el("circle", { cx: q.x, cy: q.y, r: 3, fill: "#AEB5BD" }, g); }
      u.el("rect", { x: h.x - 10, y: h.y - 40, width: 56, height: 36, rx: 4, fill: "#2E6FCE", ...trazo(u, 1, "#174A92") }, g);
      u.el("circle", { cx: h.x + 18, cy: h.y - 22, r: 13, fill: "#F1F3F6", stroke: "#8A8F96" }, g);
      u.el("path", { "data-ptr": 1, d: `M${h.x + 18} ${h.y - 22}v-11`, stroke: "#2A2E35", "stroke-width": 3, "stroke-linecap": "round" }, g);
      this.pintar(p, g);
    },
    pintar(p, g) { const h = B.holes.get(p.a); g.querySelector("[data-ptr]").setAttribute("transform", `rotate(${(p.pos - 0.5) * 270} ${h.x + 18} ${h.y - 22})`); },
    medir: (r, p) => "Giro " + Math.round((p.pos ?? 0.5) * 100) + " %",
  });

  B.componente({
    tipo: "servo", nombre: "Servomotor", corto: "Servo", forma: "fija", reservadas: ["GND", "5 V", "señal"],
    icono: '<rect x="6" y="14" width="28" height="18" rx="2" fill="#2E6FCE"/><circle cx="16" cy="14" r="5" fill="#F1F3F6"/><path d="M16 14 30 7" stroke="#F1F3F6" stroke-width="4" stroke-linecap="round"/>',
    de: () => "del servo",
    nuevo: () => ({}),
    ancla: anclaTres, patas: (p) => (p.suelto ? pinesSueltos(p, 3) : tresPatas(p)), etqPines: ["−", "+", "S"], puedeSuelto: true,
    electrico(p, n) { const [g, v] = this.patas(p); return [{ a: n(v), b: n(g), g: 1 / 1000 }]; },
    caja: cajaDe(tresPatas), tam: () => ({ w: 104, h: 62 }),
    dibujar(p, g, u) {
      conector(p, g, u, { patas: this.patas, etq: ["−", "+", "S"], colores: ["#7B4A1E", "#D7262B", "#E8751A"] });
      const x = p._bx, y = p._by, cu = u.el("g", { "data-cuerpo": 1 }, g), cx = x + 34, cy = y + 24;
      u.el("rect", { x: x + 4, y: y + 8, width: 96, height: 50, rx: 5, fill: "#2E6FCE", ...trazo(u, 1, "#174A92") }, cu);
      u.el("rect", { x: x + 2, y: y + 22, width: 100, height: 8, rx: 3, fill: "#174A92" }, cu);
      u.txt("Servo", x + 74, y + 48, { fill: "#fff", "font-size": 13, "font-weight": 700, "text-anchor": "middle" }, cu);
      u.el("circle", { cx, cy, r: 11, fill: "#F1F3F6", stroke: "#8A8F96" }, cu);
      u.el("path", { "data-brazo": 1, "data-cx": cx, "data-cy": cy, d: `M${cx} ${cy}h31`, stroke: "#F1F3F6", "stroke-width": 8, "stroke-linecap": "round" }, cu);
      this.pintar(p, g);
    },
    reiniciar(p) { p._ang = 0; },
    correr(p, r, c) {
      const [gnd, vcc, sen] = this.patas(p), netG = c.ultimo.netH(gnd), netV = c.ultimo.netH(vcc), netS = c.ultimo.netH(sen), servos = c.disp.servo || {}, pines = Object.keys(servos);
      if (!pines.length) return;
      if (c.ultimo.voltajeDe(netV) - c.ultimo.voltajeDe(netG) < 4) { c.nota("sv" + p.id, "warn", "El servo no tiene energía: conecta su cable + a 5 V y su cable − a GND."); return; }
      c.borrar("sv" + p.id);
      const pin = pines.find((k) => c.ultimo.find("p" + k) === netS);
      if (pin === undefined) { c.nota("sg" + p.id, "warn", `El servo no recibe señal: conecta su cable S al pin ${pines[0]}.`); return; }
      c.borrar("sg" + p.id);
      const meta = servos[pin], paso = 300 * c.dt, a = p._ang || 0;
      p._ang = Math.abs(meta - a) <= paso ? meta : a + Math.sign(meta - a) * paso;
    },
    pintar(p, g) { const e = g.querySelector("[data-brazo]"); e.setAttribute("transform", `rotate(${-(p._ang || 0)} ${e.dataset.cx} ${e.dataset.cy})`); },
    medir: (r, p) => "Ángulo " + Math.round(p._ang || 0) + "°",
    salida: (p) => p._ang || 0,
    bloques: [{
      tipo: "servo", grupo: "Salida", clase: "out", paleta: "mover servo",
      nuevo: () => ({ type: "servo", pin: 9, v: { k: "num", n: 90 } }),
      html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>mover servo del pin</span>${u.pin(b)}<span>a</span>${u.valor(b.v, "v")}<span>grados</span>${u.x(b)}</div>`,
      analizar(b, info) { const n = "servo" + b.pin; info.inc.add("#include <Servo.h>"); info.glob.add(`Servo ${n};`); info.ini.add(`${n}.attach(${b.pin});`); info.usados.add(n); if (!info.disp.some((d) => d[1] === b.pin)) info.disp.push(["servo", b.pin, 90]); },
      codigo: (b, g, n) => g.linea(`servo${b.pin}.write(${g.expr(b.v)});`, n, b.id),
      /* NaN cuenta como 0 (como Servo.write); en la placa real Servo.write toma valores desde 544 como microsegundos, y aquí el límite de 180 cubre solo ángulos a propósito. */
      *ejecutar(b, x) { const g = Math.trunc(x.valor(b.v)); x.env.dispositivo("servo", b.pin, Number.isNaN(g) ? 0 : Math.max(0, Math.min(180, g))); yield* x.env.paso(); },
    }],
  });

  /* ------------ Módulos con pines en fila: basta decir qué entrega cada pin ------------ */
  const enFila = (n) => ({
    ancla: (h) => ({ a: h.row + Math.min(h.col, B.COLS - n + 1) }),
    patas: (p) => { if (p.suelto) return pinesSueltos(p, n); const [r, c] = fila(p.a); return Array.from({ length: n }, (_, i) => r + (c + i)); },
  });
  function modulo({ pines, vcc, gnd, salidas, color = "#12355B", decorar, altura = 72, vmin = V_MOD, ...resto }) {
    const f = enFila(pines.length), ancho = Math.max(92, (pines.length - 1) * B.P + 30);
    B.componente({
      forma: "fija", ...f, ...resto, etqPines: pines, puedeSuelto: true,
      caja: cajaDe(f.patas), tam: () => ({ w: ancho, h: altura }),
      electrico(p, n, ctx) {
        const L = f.patas(p), nv = n(L[vcc]);
        const ng = n(L[gnd]), V = ctx.voltios(nv, ng);
        if (V === null || V < vmin - 1e-6) return [];
        const out = [{ a: nv, b: ng, g: 1 / 5000 }];
        for (const [i, v] of Object.entries(salidas(p))) out.push({ fuente: true, a: n(L[i]), v: v * V / 5, r: 150, ref: ng });
        return out;
      },
      correr(p, r, c) {
        const L = f.patas(p), U = c.ultimo, nv = U.netH(L[vcc]), ng = U.netH(L[gnd]);
        const V = U.voltios(nv, ng);
        if (V !== null && V < 0) c.nota("mod" + p.id, "err", `${el(resto.nombre)}: conectaste + y − al revés. Así se puede dañar: intercámbialos.`);
        else if (V === null || V === 0) c.nota("mod" + p.id, "warn", `${el(resto.nombre)} no tiene energía: conecta + a 5 V y − a GND.`);
        else if (V < vmin - 1e-6) c.nota("mod" + p.id, "warn", `${el(resto.nombre)} no tiene energía suficiente: necesita al menos ${fmtV(vmin)} V y aquí recibe ${es(V, 1)} V. Agrega pilas en serie.`);
        else if (V > 6) { if (!p.burned) { p.burned = true; c.marcar(); } c.nota("mod" + p.id, "err", `${el(resto.nombre)} es de 5 V y le llegaron ${es(V, 1)} V: se dañó. Usa 3 pilas de 1,5 V o el Arduino. Al detener la simulación se repone.`); }
        else c.borrar("mod" + p.id);
        if (resto.alCorrer) resto.alCorrer(p, r, c);
      },
      dibujar(p, g, u) {
        conector(p, g, u, { patas: f.patas, etq: pines, colores: { [vcc]: "#D7262B", [gnd]: "#20242B" }, letra: pines.some((e) => e.length > 2) ? 7.5 : 10 });
        const x = p._bx, y = p._by, cu = u.el("g", { "data-cuerpo": 1 }, g);
        u.el("rect", { x, y, width: ancho, height: altura, rx: 4, fill: color, ...trazo(u, 1, "#0006") }, cu);
        u.el("circle", { "data-led": 1, cx: x + ancho - 8, cy: y + 8, r: 3.5, fill: "#3B1512" }, cu);
        u.txt(resto.corto, x + ancho / 2, y + altura - 6, { fill: "#fff", "font-size": 11.5, "font-weight": 700, "text-anchor": "middle" }, cu);
        if (decorar) decorar(u, cu, x, y, ancho, altura, p);
      },
      pintar(p, g, r, c) { g.querySelector("[data-led]").setAttribute("fill", c.corre && r && r.i > 1e-4 ? "#FF4D42" : "#3B1512"); if (resto.alPintar) resto.alPintar(p, g, r, c); },
    });
  }
  const miniIcono = (cuerpo) => cuerpo;

  modulo({
    tipo: "ir", nombre: "Sensor de obstáculos IR", corto: "Obstáculos", pines: ["OUT", "−", "+"], vcc: 2, gnd: 1, color: "#14315E",
    icono: miniIcono('<rect x="7" y="16" width="26" height="16" rx="2" fill="#14315E"/><circle cx="13" cy="10" r="5" fill="#E8EDF2" stroke="#8A8F96"/><circle cx="26" cy="10" r="5" fill="#1C1F24"/>'),
    de: () => "del sensor de obstáculos", nuevo: () => ({ cerca: false }),
    salidas: (p) => ({ 0: p.cerca ? 0 : 5 }),
    campos: [{ campo: "cerca", tipo: "interruptor", id: "iCerca", si: "Hay un objeto cerca", no: "Sin objeto cerca" }],
    decorar(u, g, x, y) { u.el("circle", { cx: x + 28, cy: y + 26, r: 15, fill: "#E8EDF2", stroke: "#8A8F96" }, g); u.el("circle", { cx: x + 64, cy: y + 26, r: 15, fill: "#1C1F24", stroke: "#8A8F96" }, g); },
    medir: (r, p) => (p.cerca ? "Objeto cerca: OUT en BAJA" : "Sin objeto: OUT en ALTA"),
  });
  modulo({
    tipo: "suelo", nombre: "Sensor de humedad del suelo", corto: "Hum. suelo", pines: ["+", "−", "DO", "AO"], vcc: 0, gnd: 1, color: "#14315E", altura: 110,
    icono: miniIcono('<rect x="10" y="4" width="20" height="10" rx="2" fill="#14315E"/><path d="M15 14v22M25 14v22" stroke="#C9A227" stroke-width="4" stroke-linecap="round"/>'),
    de: () => "del sensor de humedad", nuevo: () => ({ hum: 0.2 }),
    salidas: (p) => ({ 2: p.hum > 0.5 ? 0 : 5, 3: 5 * (1 - 0.72 * p.hum) }),
    campos: [{ campo: "hum", tipo: "deslizador", id: "iHum", etq: "Humedad" }],
    decorar(u, g, x, y, an) { for (const d of [an / 2 - 16, an / 2 + 16]) u.el("path", { d: `M${x + d - 6} ${y + 72}V${y + 16}L${x + d} ${y + 6}L${x + d + 6} ${y + 16}V${y + 72}Z`, fill: "#D9B23C", stroke: "#8E7000" }, g); u.el("rect", { x: x + an / 2 - 28, y: y + 70, width: 56, height: 14, rx: 2, fill: "#0D2340" }, g); },
    medir: (r, p) => "Humedad " + Math.round(p.hum * 100) + " %",
  });
  modulo({
    tipo: "sonido", nombre: "Sensor de sonido", corto: "Sonido", pines: ["+", "−", "DO", "AO"], vcc: 0, gnd: 1, color: "#A5281F",
    icono: miniIcono('<rect x="6" y="14" width="28" height="18" rx="2" fill="#A5281F"/><circle cx="14" cy="23" r="6" fill="#C9CED6"/><rect x="24" y="17" width="6" height="8" fill="#2E6FCE"/>'),
    de: () => "del sensor de sonido", nuevo: () => ({ ruido: 0.1 }),
    salidas: (p) => ({ 2: p.ruido > 0.5 ? 5 : 0, 3: 0.4 + p.ruido * 4 }),
    campos: [{ campo: "ruido", tipo: "deslizador", id: "iRuido", etq: "Sonido" }],
    decorar(u, g, x, y) { u.el("circle", { cx: x + 30, cy: y + 28, r: 19, fill: "#C9CED6", stroke: "#8A8F96" }, g); u.el("circle", { cx: x + 30, cy: y + 28, r: 10, fill: "#3A3F47" }, g); u.el("rect", { x: x + 62, y: y + 16, width: 16, height: 24, rx: 2, fill: "#2E6FCE", stroke: "#174A92" }, g); },
    medir: (r, p) => "Sonido " + Math.round(p.ruido * 100) + " %",
  });
  modulo({
    tipo: "agua", nombre: "Sensor de nivel de agua", corto: "Nivel agua", pines: ["S", "+", "−"], vcc: 1, gnd: 2, color: "#A5281F", altura: 112,
    icono: miniIcono('<rect x="8" y="4" width="24" height="32" rx="2" fill="#A5281F"/><path d="M13 8v24M18 8v24M23 8v24M28 8v24" stroke="#E8C65A" stroke-width="2"/>'),
    de: () => "del sensor de agua", nuevo: () => ({ nivel: 0.2 }),
    salidas: (p) => ({ 0: p.nivel * 3.4 }),
    campos: [{ campo: "nivel", tipo: "deslizador", id: "iNivel", etq: "Nivel" }],
    decorar(u, g, x, y, an) { for (let i = 0; i < 7; i++) u.el("line", { x1: x + 16 + i * 10, y1: y + 8, x2: x + 16 + i * 10, y2: y + 88, stroke: "#E8C65A", "stroke-width": 4 }, g); },
    medir: (r, p) => "Nivel " + Math.round(p.nivel * 100) + " %",
  });
  modulo({
    tipo: "dht", nombre: "Sensor DHT11", corto: "DHT11", pines: ["S", "+", "−"], vcc: 1, gnd: 2, color: "#23272E", vmin: V_DHT,
    icono: miniIcono('<rect x="9" y="5" width="22" height="30" rx="3" fill="#35A7D6"/><path d="M13 11h14M13 17h14M13 23h14M13 29h14" stroke="#1F6F92" stroke-width="2.5"/>'),
    de: () => "del DHT11", nuevo: () => ({ temp: 24, hum: 60 }),
    salidas: () => ({}),
    campos: [{ campo: "temp", tipo: "deslizador", id: "iTemp", etq: "Temperatura", min: 0, max: 50, unid: " °C" }, { campo: "hum", tipo: "deslizador", id: "iHumA", etq: "Humedad", min: 20, max: 90, unid: " %" }],
    decorar(u, g, x, y) { u.el("rect", { x: x + 20, y: y + 6, width: 52, height: 46, rx: 4, fill: "#35A7D6", stroke: "#1F6F92" }, g); for (let i = 0; i < 5; i++) u.el("line", { x1: x + 26, y1: y + 14 + i * 7.5, x2: x + 66, y2: y + 14 + i * 7.5, stroke: "#1F6F92", "stroke-width": 3 }, g); },
    medir: (r, p) => Math.round(p.temp) + " °C · " + Math.round(p.hum) + " %",
    /* Responde a lecturas del bloque: devuelve undefined si este sensor no está en ese pin */
    sinDatos: (pin) => `El pin ${pin} no recibe datos del DHT11. Revisa sus tres cables: S al pin ${pin}, + a 5 V y − a GND. Si usas pilas, une su − al GND del Arduino.`,
    consultar(p, pin, dato, c) { const L = enFila(3).patas(p), U = c.ultimo; if (U.find("p" + pin) !== U.netH(L[0]) || !alimentado(U, U.netH(L[1]), U.netH(L[2]), V_DHT)) return undefined; return Math.round(dato === "t" ? p.temp : p.hum); },
  });
  const nombreDht = (pin) => "dht" + pin;
  const usarDht = (v, info) => { const n = nombreDht(v.pin); info.inc.add("// Necesita instalar la librería «DHT sensor library»"); info.inc.add("#include <DHT.h>"); info.glob.add(`DHT ${n}(${v.pin}, DHT11);`); info.ini.add(`${n}.begin();`); info.usados.add(n); };
  Codigo.valor({ k: "dhtT", grupo: "Sensores", etq: "temperatura DHT11", pines: [{ campo: "pin", def: 7, etq: "pin" }], flotante: true, analizar: usarDht, expr: (v) => `${nombreDht(v.pin)}.readTemperature()`, leer: (v, x) => x.env.consultar("dht", v.pin, "t") });
  Codigo.valor({ k: "dhtH", grupo: "Sensores", etq: "humedad DHT11", pines: [{ campo: "pin", def: 7, etq: "pin" }], flotante: true, analizar: usarDht, expr: (v) => `${nombreDht(v.pin)}.readHumidity()`, leer: (v, x) => x.env.consultar("dht", v.pin, "h") });

  B.componente({
    tipo: "ter", nombre: "Termistor 10 kΩ", corto: "Termistor", forma: "dos", separacion: 3, rango: [1, 6], grosor: 11,
    icono: '<path d="M2 20h36" stroke="#7D848D" stroke-width="3"/><path d="M20 20c-8 0-9-12 0-12s8 12 0 12Z" fill="#23272E"/>',
    de: () => "del termistor", nuevo: () => ({ temp: 25 }),
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), g: 1 / (1e4 * Math.exp(3950 * (1 / ((p.temp ?? 25) + 273.15) - 1 / 298.15))) }],
    campos: [{ campo: "temp", tipo: "deslizador", id: "iTemp", etq: "Temperatura", min: 0, max: 60, unid: " °C" }],
    dibujar(p, g, u) { const { t } = u.cuerpo(p, g); u.el("ellipse", { cx: 0, cy: 0, rx: 12, ry: 8, fill: "#23272E", ...trazo(u, 1, "#000") }, t); },
    medir: (r, p) => medicion(r) + " · " + fmtO(1e4 * Math.exp(3950 * (1 / ((p.temp ?? 25) + 273.15) - 1 / 298.15))),
  });
  B.componente({
    tipo: "tilt", nombre: "Sensor de inclinación", corto: "Inclinación", forma: "dos", separacion: 2, rango: [1, 6], grosor: 11,
    icono: '<path d="M2 20h36" stroke="#7D848D" stroke-width="3"/><rect x="11" y="12" width="18" height="16" rx="3" fill="#23272E"/>',
    de: () => "del sensor de inclinación", nuevo: () => ({ inclinado: false }),
    electrico: (p, n) => (p.inclinado ? [] : [{ a: n(p.a), b: n(p.b), g: 100 }]),
    campos: [{ campo: "inclinado", tipo: "interruptor", id: "iIncl", si: "Inclinado: circuito abierto", no: "Derecho: circuito cerrado" }],
    dibujar(p, g, u) { const { t } = u.cuerpo(p, g); u.el("rect", { x: -11, y: -8, width: 22, height: 16, rx: 3, fill: "#23272E", ...trazo(u, 1, "#000") }, t); u.el("circle", { "data-bola": 1, cx: 0, cy: 0, r: 4, fill: "#C9CED6" }, t); this.pintar(p, g); },
    pintar(p, g) { g.querySelector("[data-bola]").setAttribute("cx", p.inclinado ? 6 : -4); },
    medir: (r, p) => (p.inclinado ? "Abierto" : "Cerrado"),
  });
  B.componente({
    tipo: "bzp", nombre: "Buzzer pasivo", corto: "Buzzer pas.", forma: "dos", separacion: 1, rango: [1, 4], grosor: 14,
    icono: '<circle cx="20" cy="20" r="15" fill="#1F7A4C"/><circle cx="20" cy="20" r="6" fill="#596069"/>',
    de: () => "del buzzer pasivo", nuevo: () => ({}),
    /* Se conecta directo a un pin, como en las guías de los kits: su consumo queda dentro de lo que el pin entrega. */
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), g: 1 / 220 }],
    dibujar(p, g, u) { const { t } = u.cuerpo(p, g); u.el("circle", { cx: 0, cy: 0, r: 16, fill: "#1F7A4C", ...trazo(u, 1, "#000") }, t); u.el("circle", { "data-ring": 1, cx: 0, cy: 0, r: 8, fill: "#596069" }, t); },
    reiniciar(p) { p._f = 0; },
    correr(p, r, c) {
      const U = c.ultimo, tonos = c.disp.tono || {}, nets = [U.netH(p.a), U.netH(p.b)], k = Object.keys(tonos).find((q) => tonos[q] > 0 && U.llegaA("p" + q, nets));
      p._f = k !== undefined && Math.abs(r.i) > 1e-3 ? tonos[k] : 0;
      if (!p._f && Math.abs(r.i) > 1e-3) c.nota("bzp" + p.id, "warn", "El buzzer pasivo no suena solo con voltaje fijo: necesita un tono que cambie rápido. Con Arduino se usa el bloque «tocar tono»."); else c.borrar("bzp" + p.id);
    },
    pintar(p, g, r, c) { const on = c.corre && p._f > 0; if (on) c.tono = p._f; g.querySelector("[data-ring]").setAttribute("fill", on ? (Math.floor(performance.now() / 60) % 2 ? "#7CF2A4" : "#2E9446") : "#596069"); },
    medir: (r, p) => (p._f ? p._f + " Hz" : "En silencio"),
    salida: (p) => (p._f ? 1 : 0),
  });

  /* LED RGB de cátodo común: un LED de cada color en la misma cápsula */
  const filaRgb = enFila(4), VF_RGB = { r: 2, g: 3, b: 3 };
  B.componente({
    tipo: "rgb", nombre: "LED RGB", corto: "LED RGB", forma: "fija", ...filaRgb,
    icono: '<circle cx="20" cy="16" r="10" fill="#C9B6E8"/><path d="M12 25v9M17 25v11M23 25v9M28 25v9" stroke="#7D848D" stroke-width="2.5"/>',
    de: () => "del LED RGB", nuevo: () => ({}),
    caja(p) { const h = B.holes.get(p.a); return { x0: h.x - 12, x1: h.x + 66, y0: h.y - 42, y1: h.y + 7 }; },
    electrico(p, n) { const [r, k, gr, b] = filaRgb.patas(p), K = n(k); return [{ sub: "r", a: n(r), b: K, diode: true, vf: 2, rs: 15, led: true }, { sub: "g", a: n(gr), b: K, diode: true, vf: 3, rs: 15, led: true }, { sub: "b", a: n(b), b: K, diode: true, vf: 3, rs: 15, led: true }]; },
    dibujar(p, g, u) {
      const pat = filaRgb.patas(p), h = B.holes.get(p.a), cx = h.x + 27, COL = ["#E5352B", "#3A3F47", "#23A455", "#2E7BE6"], ETQ = ["R", "−", "G", "B"];
      pat.forEach((l, i) => { const q = B.holes.get(l); u.el("line", { x1: q.x, y1: q.y, x2: cx - 6 + i * 4, y2: h.y - 18, stroke: "#9AA3AE", "stroke-width": 2.5 }, g); u.el("circle", { cx: q.x, cy: q.y, r: 3.2, fill: COL[i] }, g); u.txt(ETQ[i], q.x, h.y + 15, { fill: COL[i], "font-size": 10, "font-weight": 800, "text-anchor": "middle" }, g); });
      u.el("circle", { "data-halo": 1, cx, cy: h.y - 26, r: 32, fill: "#000", opacity: 0, style: "filter:blur(9px)" }, g);
      u.el("circle", { "data-body": 1, cx, cy: h.y - 26, r: 15, fill: "#E8E4DC", ...trazo(u, 1.2, "#0005") }, g);
      u.el("circle", { cx: cx - 5, cy: h.y - 31, r: 3.5, fill: "#fff", opacity: 0.7 }, g);
    },
    reiniciar(p) { p._c = { r: 0, g: 0, b: 0 }; p.burned = false; },
    correr(p, r, c) {
      const sub = c.ultimo.sub[p.id] || {}; p._c = p._c || { r: 0, g: 0, b: 0 };
      for (const k of "rgb") { const e = sub[k] || { i: 0, on: false }, meta = e.on ? Math.pow(Math.min(1, e.i / 0.012), 0.6) : 0; p._c[k] += (meta - p._c[k]) * (1 - Math.exp(-c.dt / c.tau)); if (e.i > 0.04 && !p.burned) { p.burned = true; c.nota("burn" + p.id, "err", `¡Se quemó el LED RGB! Pasaron ${fmtI(e.i)}. Cada color necesita su propia resistencia. Al detener la simulación se repone.`); c.marcar(); } }
    },
    pintar(p, g, r, c) {
      const body = g.querySelector("[data-body]"), halo = g.querySelector("[data-halo]"), v = c.corre && !p.burned && p._c ? p._c : { r: 0, g: 0, b: 0 }, m = Math.max(v.r, v.g, v.b);
      if (p.burned) { body.setAttribute("fill", "#33373E"); halo.setAttribute("opacity", 0); return; }
      const col = `rgb(${Math.round(255 * v.r)},${Math.round(255 * v.g)},${Math.round(255 * v.b)})`;
      body.setAttribute("fill", m > 0.02 ? col : "#E8E4DC"); halo.setAttribute("fill", col); halo.setAttribute("opacity", m * 0.85);
    },
    medir: (r, p) => { const c = p._c || { r: 0, g: 0, b: 0 }, n = (x) => Math.round(x * 100); return `R ${n(c.r)} % · G ${n(c.g)} % · B ${n(c.b)} %`; },
  });

  /* Display de un dígito, cátodo común (5611AH): g f − a b arriba; e d − c dp abajo */
  const SEG = (c) => ({ g: "e" + c, f: "e" + (c + 1), a: "e" + (c + 3), b: "e" + (c + 4), e: "f" + c, d: "f" + (c + 1), c: "f" + (c + 3), p: "f" + (c + 4) });
  B.componente({
    tipo: "seg7", nombre: "Display de 7 segmentos", corto: "Display 7", forma: "fija",
    icono: '<rect x="8" y="3" width="24" height="34" rx="2" fill="#23272E"/><path d="M14 9h12M13 11v8M27 11v8M14 20h12M13 22v8M27 22v8M14 31h12" stroke="#FF4D42" stroke-width="2.6" stroke-linecap="round"/>',
    de: () => "del display", nuevo: () => ({}),
    ancla: (h) => { const col = Math.min(h.col, B.COLS - 4); return { col, a: "e" + col }; },
    patas: (p) => [0, 1, 2, 3, 4].flatMap((i) => ["e" + (p.col + i), "f" + (p.col + i)]),
    internos: (p) => [["e" + (p.col + 2), "f" + (p.col + 2)]],
    caja: (p) => ({ x0: B.colX(p.col) - 12, x1: B.colX(p.col + 4) + 12, y0: B.holes.get(p.a).y - 22, y1: B.holes.get("f" + p.col).y + 26 }),
    electrico(p, n) { const S = SEG(p.col), K = n("e" + (p.col + 2)); return Object.entries(S).map(([k, id]) => ({ sub: k, a: n(id), b: K, diode: true, vf: 2, rs: 15, led: true })); },
    dibujar(p, g, u) {
      const x0 = B.colX(p.col), x1 = B.colX(p.col + 4), y0 = B.holes.get(p.a).y, y1 = B.holes.get("f" + p.col).y, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = 15, h = 13;
      for (const l of this.patas(p)) { const q = B.holes.get(l); u.el("circle", { cx: q.x, cy: q.y, r: 3, fill: "#AEB5BD" }, g); }
      u.el("rect", { x: x0 - 10, y: y0 - 10, width: x1 - x0 + 20, height: y1 - y0 + 20, rx: 3, fill: "#23272E", ...trazo(u, 1, "#000") }, g);
      const etq = (t, c, y) => u.txt(t, B.colX(p.col + c), y, { fill: "#B23A2E", "font-size": 11, "font-weight": 800, "text-anchor": "middle", stroke: "#F1EEE5", "stroke-width": 3, "paint-order": "stroke" }, g);
      ["g", "f", "−", "a", "b"].forEach((t, c) => etq(t, c, y0 - 14)); ["e", "d", "−", "c", "p"].forEach((t, c) => etq(t, c, y1 + 23));
      const D = { a: [cx - w, cy - 2 * h, cx + w, cy - 2 * h], g: [cx - w, cy, cx + w, cy], d: [cx - w, cy + 2 * h, cx + w, cy + 2 * h], f: [cx - w - 2, cy - 2 * h + 2, cx - w - 2, cy - 2], b: [cx + w + 2, cy - 2 * h + 2, cx + w + 2, cy - 2], e: [cx - w - 2, cy + 2, cx - w - 2, cy + 2 * h - 2], c: [cx + w + 2, cy + 2, cx + w + 2, cy + 2 * h - 2] };
      for (const [k, [a, b, c, d]] of Object.entries(D)) u.el("line", { "data-seg": k, x1: a, y1: b, x2: c, y2: d, stroke: "#4A1512", "stroke-width": 6, "stroke-linecap": "round" }, g);
      u.el("circle", { "data-seg": "p", cx: cx + w + 12, cy: cy + 2 * h, r: 3.4, fill: "#4A1512" }, g);
    },
    reiniciar(p) { p._s = {}; p.burned = false; },
    correr(p, r, c) {
      const sub = c.ultimo.sub[p.id] || {}; p._s = p._s || {};
      for (const k of "abcdefgp") { const e = sub[k] || { i: 0, on: false }, meta = e.on ? Math.pow(Math.min(1, e.i / 0.004), 0.5) : 0; p._s[k] = (p._s[k] || 0) + (meta - (p._s[k] || 0)) * (1 - Math.exp(-c.dt / c.tau)); if (e.i > 0.04 && !p.burned) { p.burned = true; c.nota("burn" + p.id, "err", `¡Se quemó el display! Pasaron ${fmtI(e.i)} por un segmento. Agrégale una resistencia. Al detener la simulación se repone.`); c.marcar(); } }
    },
    pintar(p, g, r, c) { const v = c.corre && !p.burned && p._s ? p._s : {}; for (const n of g.querySelectorAll("[data-seg]")) { const b = v[n.dataset.seg] || 0, col = b > 0.05 ? `rgb(${Math.round(120 + 135 * b)},${Math.round(30 + 50 * b)},${Math.round(25 + 40 * b)})` : "#4A1512"; n.setAttribute(n.tagName === "circle" ? "fill" : "stroke", col); } },
    medir: (r, p) => { const v = p._s || {}, on = Object.keys(v).filter((k) => v[k] > 0.3 && k !== "p"); return "Segmentos: " + (on.sort().join(" ") || "ninguno"); },
    bloques: [{
      tipo: "display", grupo: "Salida", clase: "out", paleta: "mostrar en display",
      nuevo: () => ({ type: "display", desde: 2, v: { k: "num", n: 0 } }),
      html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>mostrar en display</span>${u.valor(b.v, "v")}<span>pines desde</span><select class="fld" data-f="desde" aria-label="Primer pin">${[2, 3, 4, 5, 6, 7].map((p) => `<option${p === b.desde ? " selected" : ""}>${p}</option>`).join("")}</select>${u.x(b)}</div>`,
      analizar(b, info) { for (let s = 0; s < 7; s++) info.escritos.add(b.desde + s); info.usados.add("DIGITOS7"); info.usados.add("mostrar7"); info.func.add("const byte DIGITOS7[10] = {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F};\n\nvoid mostrar7(int pinA, int n) {\n  byte patron = (n >= 0 && n <= 9) ? DIGITOS7[n] : 0;\n  for (int s = 0; s < 7; s++) {\n    digitalWrite(pinA + s, bitRead(patron, s));\n  }\n}"); },
      codigo: (b, g, n) => g.linea(`mostrar7(${b.desde}, ${g.expr(b.v)});`, n, b.id),
      *ejecutar(b, x) { const d = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f], n = (Math.trunc(x.valor(b.v)) << 16) >> 16, pat = n >= 0 && n <= 9 ? d[n] : 0; for (let s = 0; s < 7; s++) { const v = (pat >> s) & 1; x.salida[b.desde + s] = v; yield* x.env.escribir(b.desde + s, v); } yield* x.env.paso(); },
    }],
  });

  /* Bloques de PWM y tono */
  Codigo.bloque({
    tipo: "pwm", grupo: "Salida", clase: "out", paleta: "definir brillo",
    nuevo: () => ({ type: "pwm", pin: 9, v: { k: "num", n: 128 } }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>definir brillo del pin</span><select class="fld" data-f="pin" aria-label="Pin con PWM">${[3, 5, 6, 9, 10, 11].map((p) => `<option${p === b.pin ? " selected" : ""}>${p}</option>`).join("")}</select><span>en</span>${u.valor(b.v, "v")}<span>(0 a 255)</span>${u.x(b)}</div>`,
    analizar(b, info) { info.escritos.add(b.pin); },
    codigo: (b, g, n) => g.linea(`analogWrite(${b.pin}, ${g.expr(b.v)});`, n, b.id),
    *ejecutar(b, x) { const v = Math.trunc(x.valor(b.v)); if (v === 0) x.salida[b.pin] = 0; if (v === 255) x.salida[b.pin] = 1; yield* x.env.pwm(b.pin, v); yield* x.env.paso(); },
  });
  Codigo.bloque({
    tipo: "tono", grupo: "Salida", clase: "out", paleta: "tocar tono",
    nuevo: () => ({ type: "tono", pin: 8, v: { k: "num", n: 440 } }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>tocar tono en pin</span>${u.pin(b)}<span>a</span>${u.valor(b.v, "v")}<span>Hz</span>${u.x(b)}</div>`,
    codigo: (b, g, n) => g.linea(`tone(${b.pin}, ${g.expr(b.v)});`, n, b.id),
    *ejecutar(b, x) { const f = Math.trunc(x.valor(b.v)); x.env.dispositivo("tono", b.pin, f); x.env.pinSalida(b.pin, f > 0 ? 1 : 0); yield* x.env.paso(); },
  });
  Codigo.bloque({
    tipo: "sintono", grupo: "Salida", clase: "out", paleta: "parar tono",
    nuevo: () => ({ type: "sintono", pin: 8 }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>parar tono en pin</span>${u.pin(b)}${u.x(b)}</div>`,
    codigo: (b, g, n) => g.linea(`noTone(${b.pin});`, n, b.id),
    *ejecutar(b, x) { x.env.dispositivo("tono", b.pin, 0); x.env.pinSalida(b.pin, 0); yield* x.env.paso(); },
  });

  /* ------------ Kit grupal ------------ */
  /* HC-SR04: la distancia se elige en la pieza y el bloque la lee */
  modulo({
    tipo: "hcsr", nombre: "Sensor ultrasónico HC-SR04", corto: "Ultrasónico", pines: ["+", "T", "E", "−"], vcc: 0, gnd: 3, color: "#1F5FA8", vmin: V_HCSR,
    icono: '<rect x="3" y="11" width="34" height="18" rx="2" fill="#1F5FA8"/><circle cx="12" cy="20" r="7" fill="#C9CED6"/><circle cx="28" cy="20" r="7" fill="#C9CED6"/>',
    de: () => "del sensor ultrasónico", nuevo: () => ({ dist: 30 }),
    salidas: () => ({}),
    campos: [{ campo: "dist", tipo: "deslizador", id: "iDist", etq: "Distancia", min: 2, max: 200, unid: " cm" }],
    decorar(u, g, x, y) { for (const d of [25, 67]) { u.el("circle", { cx: x + d, cy: y + 27, r: 19, fill: "#C9CED6", stroke: "#7D848D" }, g); u.el("circle", { cx: x + d, cy: y + 27, r: 12, fill: "#3A3F47" }, g); } },
    medir: (r, p) => Math.round(p.dist) + " cm",
    consultar(p, q, dato, c) { const L = enFila(4).patas(p), U = c.ultimo; if (!alimentado(U, U.netH(L[0]), U.netH(L[3]), V_HCSR) || U.netH(L[1]) !== U.find("p" + q.trig) || U.netH(L[2]) !== U.find("p" + q.echo)) return undefined; return Math.round(p.dist); },
    sinDatos: (q) => `El sensor ultrasónico no responde. Revisa sus cables: T al pin ${q.trig}, E al pin ${q.echo}, + a 5 V y − a GND. Si usas pilas, une su − al GND del Arduino.`,
  });
  Codigo.valor({
    k: "dist", grupo: "Sensores", etq: "distancia en cm", pines: [{ campo: "trig", def: 9, etq: "T" }, { campo: "echo", def: 10, etq: "E" }],
    analizar(v, info) { info.escritos.add(v.trig); info.leidos.add(v.echo); info.usados.add("medirDistancia"); info.func.add("int medirDistancia(int trig, int echo) {\n  digitalWrite(trig, LOW);\n  delayMicroseconds(2);\n  digitalWrite(trig, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(trig, LOW);\n  return pulseIn(echo, HIGH, 30000) / 58;\n}"); },
    expr: (v) => `medirDistancia(${v.trig}, ${v.echo})`,
    leer(v, x) { x.salida[v.trig] = 0; if (x.env.pulso) x.env.pulso(v.trig); return x.env.consultar("hcsr", v, "d"); },
  });

  /* LCD1602 de 16 pines, en modo de 4 bits con los pines del ejemplo de Arduino */
  const filaLcd0 = enFila(16), filaLcd = { ...filaLcd0, patas: (p) => (p.suelto ? pinesSueltos(p, 16) : filaLcd0.patas(p)) }, ETQ_LCD = ["VSS", "VDD", "V0", "RS", "RW", "E", "D0", "D1", "D2", "D3", "D4", "D5", "D6", "D7", "A", "K"], MAPA_LCD = { RS: 12, E: 11, D4: 5, D5: 4, D6: 3, D7: 2 };
  B.comandos.lcd = (e, c) => { const s = e || { filas: [" ".repeat(16), " ".repeat(16)] }; if (c.limpiar) return { filas: [" ".repeat(16), " ".repeat(16)] }; const f = s.filas[c.fila].split(""); [...c.texto].forEach((ch, i) => { if (c.col + i < 16) f[c.col + i] = ch; }); s.filas[c.fila] = f.join(""); return s; };
  B.componente({
    tipo: "lcd", nombre: "Pantalla LCD1602", corto: "LCD 16x2", forma: "fija", ...filaLcd,
    icono: '<rect x="2" y="9" width="36" height="22" rx="2" fill="#1F7A4C"/><rect x="6" y="13" width="28" height="14" fill="#9CCB4F"/><path d="M9 18h9M9 23h14" stroke="#23331A" stroke-width="2.5"/>',
    de: () => "de la pantalla LCD", nuevo: () => ({}),
    caja: cajaDe(filaLcd0.patas), tam: () => ({ w: 300, h: 88 }), puedeSuelto: true, etqPines: ETQ_LCD,
    electrico(p, n) { const L = filaLcd.patas(p); return [{ a: n(L[1]), b: n(L[0]), g: 1 / 5000 }, { sub: "luz", a: n(L[14]), b: n(L[15]), diode: true, vf: 3, rs: 50, led: true }]; },
    dibujar(p, g, u) {
      conector(p, g, u, { patas: filaLcd.patas, etq: ETQ_LCD, colores: { 0: "#20242B", 1: "#D7262B", 14: "#D7262B", 15: "#20242B" }, letra: 7.5 });
      const x = p._bx, y = p._by, an = 300, cu = u.el("g", { "data-cuerpo": 1 }, g);
      u.el("rect", { x, y, width: an, height: 88, rx: 4, fill: "#1F7A4C", ...trazo(u, 1, "#0F4F31") }, cu);
      u.el("rect", { x: x + 12, y: y + 10, width: an - 24, height: 56, rx: 3, fill: "#20242B" }, cu);
      u.el("rect", { "data-fondo": 1, x: x + 16, y: y + 14, width: an - 32, height: 48, fill: "#4C5A28" }, cu);
      for (const f of [0, 1]) { const t = u.txt("", x + 20, y + 34 + f * 21, { "data-fila": f, fill: "#10180A", "font-size": 19, "font-family": "Consolas,'Courier New',monospace", "font-weight": 700, textLength: an - 40, lengthAdjust: "spacing", style: "white-space:pre" }, cu); t.textContent = " ".repeat(16); }
      u.txt("Pantalla LCD", x + an / 2, y + 80, { fill: "#fff", "font-size": 11.5, "font-weight": 700, "text-anchor": "middle" }, cu);
    },
    reiniciar(p) { p._ok = false; p._contr = 0; p._luz = false; p._vcc = false; },
    correr(p, r, c) {
      const U = c.ultimo, L = filaLcd.patas(p), net = (e) => U.netH(L[ETQ_LCD.indexOf(e)]), sub = U.sub[p.id] || {};
      p._luz = !!(sub.luz && sub.luz.on);
      const vLcd = U.voltios(net("VDD"), net("VSS")); p._vcc = vLcd !== null && vLcd >= V_LCD - 1e-6 && vLcd <= 6; const sinV = vLcd === null || Math.abs(vLcd) < 0.1;
      const faltan = []; if (net("VSS") !== U.find("gnd")) faltan.push("VSS a GND"); if (sinV) faltan.push("VDD a 5 V"); if (net("RW") !== U.find("gnd")) faltan.push("RW a GND");
      for (const [e, pin] of Object.entries(MAPA_LCD)) if (net(e) !== U.find("p" + pin)) faltan.push(`${e} al pin ${pin}`);
      p._ok = faltan.length === 0 && p._vcc && !!c.disp.lcd;
      if (c.disp.lcd && faltan.length) c.nota("lcd" + p.id, "warn", "La pantalla LCD no muestra nada porque " + faltaTxt(faltan) + "."); else c.borrar("lcd" + p.id);
      if (!sinV && !p._vcc && vLcd > 0 && vLcd < V_LCD) c.nota("lcdv" + p.id, "warn", `La pantalla LCD no tiene energía suficiente: necesita al menos ${fmtV(V_LCD)} V y aquí recibe ${es(vLcd, 1)} V. Agrega pilas en serie.`); else if (vLcd > 6) c.nota("lcdv" + p.id, "warn", `La pantalla LCD es de 5 V y aquí recibe ${es(vLcd, 1)} V: se puede dañar.`); else c.borrar("lcdv" + p.id);
      const v0 = net("V0"); if (U.flotante(v0)) { p._contr = 0; if (c.disp.lcd || p._vcc) c.nota("lcd0" + p.id, "warn", "El pin V0 de la pantalla controla el contraste: conéctalo al centro de un potenciómetro."); } else { c.borrar("lcd0" + p.id); p._contr = Math.max(0, Math.min(1, (2.2 - (U.voltajeDe(v0) - U.voltajeDe(net("VSS")))) / 1.2)); }
    },
    pintar(p, g, r, c) { const f = g.querySelector("[data-fondo]"); f.setAttribute("fill", c.corre && p._luz ? "#A9D94E" : "#4C5A28"); const hayTexto = c.disp && c.disp.lcd, filas = c.corre && p._ok && hayTexto ? c.disp.lcd.filas : c.corre && p._vcc && !hayTexto ? ["\u2588".repeat(16), " ".repeat(16)] : [" ".repeat(16), " ".repeat(16)]; for (const t of g.querySelectorAll("[data-fila]")) { const v = filas[+t.dataset.fila]; if (t.textContent !== v) t.textContent = v; t.setAttribute("opacity", c.corre ? p._contr || 0 : 0); } },
    medir: (r, p) => (p._ok ? "Conectada" : "Sin datos"),
  });
  const limpiarLcd = (t) => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "").slice(0, 16);
  const usarLcd = (b, info) => { info.inc.add("#include <LiquidCrystal.h>"); info.glob.add("LiquidCrystal lcd(12, 11, 5, 4, 3, 2);"); info.ini.add("lcd.begin(16, 2);"); info.usados.add("lcd"); };
  const lugarLcd = (b) => `<span>columna</span><select class="fld" data-f="col" aria-label="Columna">${[...Array(16).keys()].map((n) => `<option${n === b.col ? " selected" : ""}>${n}</option>`).join("")}</select><span>fila</span><select class="fld" data-f="fila" aria-label="Fila">${[0, 1].map((n) => `<option${n === b.fila ? " selected" : ""}>${n}</option>`).join("")}</select>`;
  Codigo.bloque({
    tipo: "lcdTexto", grupo: "Pantalla", clase: "pant", paleta: "escribir texto", nuevo: () => ({ type: "lcdTexto", texto: "Hola", col: 0, fila: 0 }),
    html: (b, u) => `<div class="blk pant" data-b="${b.id}"><span>LCD: escribir</span><input class="fld txt" data-f="texto" data-txt="1" maxlength="16" value="${String(b.texto).replace(/"/g, "&quot;")}" aria-label="Texto">${lugarLcd(b)}${u.x(b)}</div>`,
    analizar: usarLcd,
    codigo(b, g, n) { g.linea(`lcd.setCursor(${b.col}, ${b.fila});`, n, b.id); g.linea(`lcd.print("${limpiarLcd(b.texto).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}");`, n, b.id); },
    *ejecutar(b, x) { x.env.comando("lcd", { col: b.col, fila: b.fila, texto: limpiarLcd(b.texto) }); yield* x.env.paso(); },
  });
  Codigo.bloque({
    tipo: "lcdValor", grupo: "Pantalla", clase: "pant", paleta: "escribir valor", nuevo: () => ({ type: "lcdValor", v: { k: "ana", pin: 0 }, col: 0, fila: 1 }),
    html: (b, u) => `<div class="blk pant" data-b="${b.id}"><span>LCD: escribir</span>${u.valor(b.v, "v")}${lugarLcd(b)}${u.x(b)}</div>`,
    analizar: usarLcd,
    codigo(b, g, n) { g.linea(`lcd.setCursor(${b.col}, ${b.fila});`, n, b.id); g.linea(`lcd.print(${g.expr(b.v)});`, n, b.id); },
    *ejecutar(b, x) { const v = x.valor(b.v); x.env.comando("lcd", { col: b.col, fila: b.fila, texto: x.textoValor(b.v, v) }); yield* x.env.paso(); },
  });
  Codigo.bloque({
    tipo: "lcdLimpiar", grupo: "Pantalla", clase: "pant", paleta: "limpiar pantalla", nuevo: () => ({ type: "lcdLimpiar" }),
    html: (b, u) => `<div class="blk pant" data-b="${b.id}"><span>LCD: limpiar pantalla</span>${u.x(b)}</div>`,
    analizar: usarLcd,
    codigo: (b, g, n) => g.linea("lcd.clear();", n, b.id),
    *ejecutar(b, x) { x.env.comando("lcd", { limpiar: true }); yield* x.env.paso(); },
  });

  /* Chips de 16 patas sobre el canal central: patas 1 a 8 abajo, 16 a 9 arriba */
  const CHIP = { ancla: (h) => { const col = Math.min(h.col, B.COLS - 7); return { col, a: "e" + col }; }, patas: (p) => [...Array(8).keys()].flatMap((i) => ["e" + (p.col + i), "f" + (p.col + i)]), caja: (p) => ({ x0: B.colX(p.col) - 10, x1: B.colX(p.col + 7) + 10, y0: B.holes.get(p.a).y - 22, y1: B.holes.get("f" + p.col).y + 26 }) };
  const patilla = (p, n) => (n <= 8 ? "f" + (p.col + n - 1) : "e" + (p.col + 16 - n));
  const dibujarChip = (p, g, u, titulo, abajo, arriba) => {
    const x0 = B.colX(p.col), x1 = B.colX(p.col + 7), y0 = B.holes.get(p.a).y, y1 = B.holes.get("f" + p.col).y;
    for (const l of CHIP.patas(p)) { const q = B.holes.get(l); u.el("circle", { cx: q.x, cy: q.y, r: 3, fill: "#AEB5BD" }, g); }
    u.el("rect", { x: x0 - 8, y: y0 + 6, width: x1 - x0 + 16, height: y1 - y0 - 12, rx: 2, fill: "#20242B", ...trazo(u, 1, "#000") }, g);
    u.el("circle", { cx: x0 - 1, cy: (y0 + y1) / 2, r: 3.5, fill: "#596069" }, g);
    u.txt(titulo, (x0 + x1) / 2, (y0 + y1) / 2 + 4, { fill: "#D9DEE5", "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, g);
    const et = (t, i, y) => u.txt(t, x0 + i * B.P, y, { fill: "#B23A2E", "font-size": 8, "font-weight": 800, "text-anchor": "middle", stroke: "#F1EEE5", "stroke-width": 2.5, "paint-order": "stroke" }, g);
    arriba.forEach((t, i) => et(t, i, y0 - 10)); abajo.forEach((t, i) => et(t, i, y1 + 16));
  };

  /* L293D: maneja motores; sus salidas siguen a las entradas si EN está en ALTA */
  B.componente({
    tipo: "l293", nombre: "Driver de motores L293D", corto: "L293D", forma: "fija", ...CHIP,
    icono: '<rect x="8" y="9" width="24" height="22" rx="2" fill="#20242B"/><path d="M12 5v4M20 5v4M28 5v4M12 31v4M20 31v4M28 31v4" stroke="#AEB5BD" stroke-width="2.5"/>',
    de: () => "del L293D", nuevo: () => ({}),
    internos: (p) => [[patilla(p, 4), patilla(p, 5)], [patilla(p, 4), patilla(p, 12)], [patilla(p, 4), patilla(p, 13)]],
    electrico(p, n, ctx) {
      const ng = n(patilla(p, 4)), V = ctx.voltios(n(patilla(p, 16)), ng); if (V === null || V < 3 || V > 6) return [];
      const out = [{ a: n(patilla(p, 16)), b: ng, g: 1 / 2000 }], s = p._o || {}, VM = ctx.voltios(n(patilla(p, 8)), ng);
      if (VM === null || VM < 3) return out;
      for (const [k, np] of [["1", 3], ["2", 6], ["3", 11], ["4", 14]]) if (s["e" + k] !== undefined && s["e" + k]) out.push({ fuente: true, a: n(patilla(p, np)), v: s["q" + k] ? VM : 0, r: 3, ref: ng });
      return out;
    },
    dibujar(p, g, u) { dibujarChip(p, g, u, "L293D", ["EN1", "IN1", "O1", "−", "−", "O2", "IN2", "VM"], ["5V", "IN4", "O4", "−", "−", "O3", "IN3", "EN2"]); },
    reiniciar(p) { p._o = {}; },
    correr(p, r, c) {
      const U = c.ultimo, ng = U.netH(patilla(p, 4)), V = U.voltios(U.netH(patilla(p, 16)), ng), alto = (n) => U.voltajeDe(U.netH(patilla(p, n))) - U.voltajeDe(ng) > (V || 5) / 2; p._o = p._o || {};
      for (const [k, ent, en] of [["1", 2, 1], ["2", 7, 1], ["3", 10, 9], ["4", 15, 9]]) { p._o["q" + k] = alto(ent); p._o["e" + k] = alto(en); }
      const VM = U.voltios(U.netH(patilla(p, 8)), ng);
      if (V !== null && V > 6) { if (!p.burned) { p.burned = true; c.marcar(); } c.nota("l293" + p.id, "err", `El pin 5V del L293D recibió ${es(V, 1)} V y aguanta unos 5 V: se dañó. Los voltajes altos van solo en VM. Al detener la simulación se repone.`); }
      else if (V === null || V < 3) c.nota("l293" + p.id, "warn", "El L293D no tiene energía: conecta 5V a 5 V y uno de sus − a GND.");
      else if (VM === null || VM < 3) c.nota("l293" + p.id, "warn", "El L293D necesita energía para el motor: conecta VM a 5 V o a tus pilas.");
      else c.borrar("l293" + p.id);
      c.marcar();
    },
    medir: (r, p) => { const s = p._o || {}; return `O1 ${s.e1 ? (s.q1 ? "ALTA" : "BAJA") : "apagada"} · O2 ${s.e2 ? (s.q2 ? "ALTA" : "BAJA") : "apagada"}`; },
  });
  B.componente({
    tipo: "motor", nombre: "Motor DC", corto: "Motor DC", forma: "dos", separacion: 3, rango: [1, 8], grosor: 18,
    icono: '<circle cx="20" cy="20" r="14" fill="#AEB5BD"/><path d="M20 6v28M6 20h28" stroke="#596069" stroke-width="4"/>',
    de: () => "del motor", nuevo: () => ({}),
    patas: (p) => (p.suelto ? pinesSueltos(p, 2) : [p.a, p.b]), etqPines: ["1", "2"], puedeSuelto: true, tam: () => ({ w: 92, h: 70 }),
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), g: 1 / 30 }],
    campos: [{ accion: "invertir", id: "iRot", texto: "Invertir patas" }],
    dibujar(p, g, u) {
      if (p.suelto) { conector(p, g, u, { patas: this.patas, etq: ["1", "2"], colores: ["#D7262B", "#20242B"] }); const x = p._bx, y = p._by, cu = u.el("g", { "data-cuerpo": 1 }, g); u.el("rect", { x: x + 6, y: y + 4, width: 80, height: 62, rx: 8, fill: "#596069", ...trazo(u, 1, "#2C2F36") }, cu); const t = u.el("g", { transform: `translate(${x + 46} ${y + 35})` }, cu); u.el("circle", { cx: 0, cy: 0, r: 24, fill: "#AEB5BD", ...trazo(u, 1, "#596069") }, t); const a = u.el("g", { "data-aspa": 1 }, t); for (const d of [0, 120, 240]) u.el("path", { d: "M0 0L-6 -20Q0 -25 6 -20Z", fill: "#2E6FCE", transform: `rotate(${d})` }, a); u.el("circle", { cx: 0, cy: 0, r: 4, fill: "#20242B" }, t); u.txt("Motor", x + 46, y + 80, { fill: "#596069", "font-size": 11, "font-weight": 700, "text-anchor": "middle" }, cu); return; }
      const { t } = u.cuerpo(p, g); u.el("circle", { cx: 0, cy: 0, r: 20, fill: "#AEB5BD", ...trazo(u, 1, "#596069") }, t); const a = u.el("g", { "data-aspa": 1 }, t); for (const d of [0, 120, 240]) u.el("path", { d: "M0 0L-5 -16Q0 -20 5 -16Z", fill: "#2E6FCE", transform: `rotate(${d})` }, a); u.el("circle", { cx: 0, cy: 0, r: 3.5, fill: "#20242B" }, t); },
    reiniciar(p) { p._w = 0; p._giro = 0; },
    correr(p, r, c) {
      const meta = Math.max(-1.8, Math.min(1.8, r.vd / 5)); if (Math.abs(r.vd) > 6.5) c.nota("motV" + p.id, "warn", `El motor recibe ${es(Math.abs(r.vd), 1)} V y es de unos 3 a 6 V: gira muy rápido y se puede dañar.`); else c.borrar("motV" + p.id); p._w = (p._w || 0) + (meta - (p._w || 0)) * (1 - Math.exp(-c.dt / 0.2)); p._giro = ((p._giro || 0) + p._w * c.dt * 900) % 360;
      const U = c.ultimo, nets = B.legsOf(p).map((l) => U.netH(l)), k = Object.keys(c.pins || {}).find((q) => nets.includes(U.find("p" + q)));
      if (k !== undefined && Math.abs(r.i) > 0.04) c.nota("mot" + p.id, "err", `El motor está conectado directo al pin ${k} y le pide ${fmtI(r.i)}. Un pin solo da 40 mA: usa un L293D entre el Arduino y el motor.`); else c.borrar("mot" + p.id);
    },
    pintar(p, g) { const a = g.querySelector("[data-aspa]"); if (a) a.setAttribute("transform", `rotate(${p._giro || 0})`); },
    medir: (r, p) => { const w = p._w || 0; return Math.abs(w) < 0.03 ? "Detenido" : `${Math.round(Math.abs(w) * 100)} % · ${w > 0 ? "sentido A" : "sentido B"}`; },
    salida: (p) => p._w || 0,
  });

  /* 74HC595: recibe un número y lo muestra en sus 8 salidas */
  B.comandos.hc595 = (e, c) => c;
  B.componente({
    tipo: "hc595", nombre: "Registro 74HC595", corto: "74HC595", forma: "fija", ...CHIP,
    icono: '<rect x="8" y="9" width="24" height="22" rx="2" fill="#23272E"/><path d="M12 5v4M20 5v4M28 5v4M12 31v4M20 31v4M28 31v4" stroke="#C9A227" stroke-width="2.5"/>',
    de: () => "del 74HC595", nuevo: () => ({}),
    electrico(p, n, ctx) {
      const nv = n(patilla(p, 16)), ng = n(patilla(p, 8)), V = ctx.voltios(nv, ng); if (V === null || V < 3 || V > 6) return [];
      const out = [{ a: nv, b: ng, g: 1 / 5000 }];
      if (n(patilla(p, 13)) !== ng || n(patilla(p, 10)) !== nv) return out;
      const q = p._q || 0, sal = [15, 1, 2, 3, 4, 5, 6, 7];
      sal.forEach((np, i) => out.push({ fuente: true, a: n(patilla(p, np)), v: (q >> i) & 1 ? V : 0, r: 25, ref: ng }));
      return out;
    },
    dibujar(p, g, u) { dibujarChip(p, g, u, "74HC595", ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "−"], ["5V", "Q0", "DS", "OE", "ST", "SH", "MR", "Q7'"]); },
    reiniciar(p) { p._q = 0; p._sr = 0; p._sh = false; p._st = false; },
    correr(p, r, c) {
      const U = c.ultimo, net = (n) => U.netH(patilla(p, n));
      const V = U.voltios(net(16), net(8));
      if (V !== null && V > 6) { if (!p.burned) { p.burned = true; c.marcar(); } c.nota("hc" + p.id, "err", `El 74HC595 recibió ${es(V, 1)} V y aguanta unos 5 V: se dañó. Al detener la simulación se repone.`); return; }
      if (V === null || V < 3) { c.nota("hc" + p.id, "warn", "El 74HC595 no tiene energía: conecta 5V a 5 V y − a GND."); return; }
      if (net(13) !== net(8) || net(10) !== net(16)) { c.nota("hc" + p.id, "warn", "Para que el 74HC595 funcione conecta OE a GND y MR a 5 V."); return; }
      const m = c.disp.hc595;
      if (!m) { /* Sin Arduino: se mueve a mano con los flancos de SH y ST */ c.borrar("hc" + p.id); const alto = (n) => U.voltajeDe(net(n)) - U.voltajeDe(net(8)) > V / 2, sh = alto(11), st = alto(12); if (sh && !p._sh) p._sr = (((p._sr || 0) << 1) | (alto(14) ? 1 : 0)) & 255; if (st && !p._st && p._q !== (p._sr || 0)) { p._q = p._sr || 0; c.marcar(); } p._sh = sh; p._st = st; return; }
      if (net(14) !== U.find("p" + m.d) || net(11) !== U.find("p" + m.c) || net(12) !== U.find("p" + m.l)) { c.nota("hc" + p.id, "warn", `El 74HC595 no recibe datos: conecta DS al pin ${m.d}, SH al pin ${m.c} y ST al pin ${m.l}.`); return; }
      c.borrar("hc" + p.id); p._sr = m.v; /* con programa, lo que está «adentro» es el último byte enviado */ if (p._q !== m.v) { p._q = m.v; c.marcar(); }
    },
    medir: (r, p) => "Adentro: " + (p._sr || 0).toString(2).padStart(8, "0") + " · Salidas: " + (p._q || 0).toString(2).padStart(8, "0"),
  });
  Codigo.bloque({
    tipo: "registro", grupo: "Salida", clase: "out", paleta: "enviar al 74HC595",
    nuevo: () => ({ type: "registro", v: { k: "num", n: 1 }, d: 11, c: 12, l: 8 }),
    html: (b, u) => { const sel = (f, t) => `<span>${t}</span><select class="fld" data-f="${f}" aria-label="${t}">${[...Array(14).keys()].map((p) => `<option${p === b[f] ? " selected" : ""}>${p}</option>`).join("")}</select>`; return `<div class="blk out" data-b="${b.id}"><span>enviar</span>${u.valor(b.v, "v")}<span>al 74HC595:</span>${sel("d", "datos")}${sel("c", "reloj")}${sel("l", "latch")}${u.x(b)}</div>`; },
    analizar(b, info) { info.escritos.add(b.d); info.escritos.add(b.c); info.escritos.add(b.l); },
    codigo(b, g, n) { g.linea(`digitalWrite(${b.l}, LOW);`, n, b.id); g.linea(`shiftOut(${b.d}, ${b.c}, MSBFIRST, ${g.expr(b.v)});`, n, b.id); g.linea(`digitalWrite(${b.l}, HIGH);`, n, b.id); },
    *ejecutar(b, x) { x.salida[b.l] = 0; yield* x.env.escribir(b.l, 0); const v = Math.trunc(x.valor(b.v)) & 255; x.env.comando("hc595", { d: b.d, c: b.c, l: b.l, v }); x.salida[b.l] = 1; yield* x.env.escribir(b.l, 1); yield* x.env.paso(); },
  });

  /* Motor paso a paso 28BYJ-48 con su placa ULN2003 */
  const VEL_PASOS = 15, PASOS_VUELTA = 2048, MAPA_PASOS = [8, 9, 10, 11];
  B.comandos.pasos = (e, c) => ({ total: ((e && e.total) || 0) + c.n });
  modulo({
    tipo: "pap", nombre: "Motor paso a paso 28BYJ-48", corto: "Paso a paso", pines: ["IN1", "IN2", "IN3", "IN4", "+", "−"], vcc: 4, gnd: 5, color: "#1E7C5B", altura: 96,
    icono: '<circle cx="20" cy="17" r="12" fill="#AEB5BD"/><circle cx="20" cy="17" r="3" fill="#C9A227"/><rect x="8" y="30" width="24" height="7" rx="1" fill="#1E7C5B"/>',
    de: () => "del motor paso a paso", nuevo: () => ({}),
    salidas: () => ({}),
    decorar(u, g, x, y, an) { const cx = x + an / 2, cy = y + 28; u.el("circle", { cx, cy, r: 26, fill: "#AEB5BD", stroke: "#7D848D" }, g); u.el("circle", { cx, cy, r: 16, fill: "#D9DEE5" }, g); u.el("path", { "data-eje": 1, d: `M${cx} ${cy}V${cy - 15}`, stroke: "#C9A227", "stroke-width": 6, "stroke-linecap": "round", "data-cx": cx, "data-cy": cy }, g); for (let i = 0; i < 4; i++) u.el("circle", { "data-bob": i, cx: x + 9, cy: y + 10 + i * 12, r: 3.6, fill: "#3B1512" }, g); },
    reiniciar(p) { p._ang = 0; p._in = []; },
    alCorrer(p, r, c) {
      const U = c.ultimo, L = enFila(6).patas(p), m = c.disp.pasos; const vG = U.voltajeDe(U.netH(L[5])), vT = U.voltios(U.netH(L[4]), U.netH(L[5])) || 5; p._in = [0, 1, 2, 3].map((i) => U.voltajeDe(U.netH(L[i])) - vG > vT / 2); if (!m) { c.borrar("pap" + p.id); return; }
      const mal = MAPA_PASOS.map((n, i) => (U.netH(L[i]) !== U.find("p" + n) ? `IN${i + 1} al pin ${n}` : "")).filter(Boolean);
      if (mal.length) { c.nota("pap" + p.id, "warn", "El motor paso a paso no gira porque " + faltaTxt(mal) + "."); return; }
      c.borrar("pap" + p.id); const meta = (m.total * 360) / PASOS_VUELTA, a = p._ang || 0, d = 90 * c.dt; p._ang = Math.abs(meta - a) <= d ? meta : a + Math.sign(meta - a) * d;
    },
    alPintar(p, g, r, c) { for (const b of g.querySelectorAll("[data-bob]")) b.setAttribute("fill", c.corre && (p._in || [])[+b.dataset.bob] ? "#FF4D42" : "#3B1512"); const e = g.querySelector("[data-eje]"); e.setAttribute("transform", `rotate(${p._ang || 0} ${e.dataset.cx} ${e.dataset.cy})`); },
    medir: (r, p) => Math.round(p._ang || 0) + "°",
  });
  Codigo.bloque({
    tipo: "pasos", grupo: "Salida", clase: "out", paleta: "girar paso a paso",
    nuevo: () => ({ type: "pasos", v: { k: "num", n: 512 } }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>girar motor paso a paso</span>${u.valor(b.v, "v")}<span>pasos (2048 = 1 vuelta)</span>${u.x(b)}</div>`,
    analizar(b, info) { info.inc.add("#include <Stepper.h>"); info.glob.add(`Stepper motorPasos(${PASOS_VUELTA}, 8, 10, 9, 11);`); info.ini.add(`motorPasos.setSpeed(${VEL_PASOS});`); info.usados.add("motorPasos"); },
    codigo: (b, g, n) => g.linea(`motorPasos.step(${g.expr(b.v)});`, n, b.id),
    *ejecutar(b, x) { const n = (Math.trunc(x.valor(b.v)) << 16) >> 16; x.env.comando("pasos", { n }); yield* x.env.tiempo(Math.round((Math.abs(n) * 60000) / (PASOS_VUELTA * VEL_PASOS))); },
  });

  /* Teclado 4x4 */
  const TECLAS = "123A456B789C*0#D", MAPA_TEC = [9, 8, 7, 6, 5, 4, 3, 2], filaTec0 = enFila(8), filaTec = { ...filaTec0, patas: (p) => (p.suelto ? pinesSueltos(p, 8) : filaTec0.patas(p)) };
  B.componente({
    tipo: "teclado", nombre: "Teclado 4x4", corto: "Teclado 4x4", forma: "fija", ...filaTec, presion: true,
    icono: '<rect x="6" y="5" width="28" height="30" rx="2" fill="#23272E"/>' + [0, 1, 2].flatMap((f) => [0, 1, 2].map((c) => `<rect x="${10 + c * 7}" y="${9 + f * 8}" width="5" height="6" rx="1" fill="#E8EDF2"/>`)).join(""),
    de: () => "del teclado", nuevo: () => ({}),
    caja: cajaDe(filaTec0.patas), tam: () => ({ w: 158, h: 118 }), puedeSuelto: true, etqPines: ["F1", "F2", "F3", "F4", "C1", "C2", "C3", "C4"],
    /* Cada tecla es un interruptor entre una fila y una columna */
    electrico(p, n) { if (!(p._tecla >= 0)) return []; const L = filaTec.patas(p); return [{ a: n(L[Math.floor(p._tecla / 4)]), b: n(L[4 + (p._tecla % 4)]), g: 100 }]; },
    dibujar(p, g, u) {
      conector(p, g, u, { patas: filaTec.patas, etq: ["F1", "F2", "F3", "F4", "C1", "C2", "C3", "C4"] });
      const x = p._bx, y = p._by, cu = u.el("g", { "data-cuerpo": 1 }, g);
      u.el("rect", { x, y, width: 158, height: 118, rx: 5, fill: "#23272E", ...trazo(u, 1, "#000") }, cu);
      [...TECLAS].forEach((t, i) => { const tx = x + 7 + (i % 4) * 37, ty = y + 6 + Math.floor(i / 4) * 27; u.el("rect", { "data-tecla": i, x: tx, y: ty, width: 33, height: 24, rx: 3, fill: "ABCD".includes(t) ? "#E8751A" : "#E8EDF2" }, cu); u.txt(t, tx + 16.5, ty + 18, { fill: "#20242B", "font-size": 15, "font-weight": 800, "text-anchor": "middle" }, cu); });
    },
    alPresionar(p, x, y) { const col = Math.floor((x - p._bx - 5) / 37), fil = Math.floor((y - p._by - 4) / 27); p._tecla = col >= 0 && col < 4 && fil >= 0 && fil < 4 ? fil * 4 + col : -1; if (p._tecla >= 0) p._cola = TECLAS.charCodeAt(p._tecla); },
    alSoltar(p) { p._tecla = -1; },
    reiniciar(p) { p._tecla = -1; p._cola = 0; },
    pintar(p, g) { for (const r of g.querySelectorAll("[data-tecla]")) { const i = +r.dataset.tecla, base = "ABCD".includes(TECLAS[i]) ? "#E8751A" : "#E8EDF2"; r.setAttribute("fill", i === p._tecla ? "#FFC934" : base); } },
    medir: (r, p) => (p._tecla >= 0 ? "Tecla " + TECLAS[p._tecla] : "Sin presionar"),
    consultar(p, q, dato, c) { const U = c.ultimo, L = filaTec.patas(p); if (L.some((l, i) => U.netH(l) !== U.find("p" + MAPA_TEC[i]))) return undefined; const k = p._cola || 0; p._cola = 0; return k; },
    sinDatos: () => "El teclado no responde. Conecta F1 a F4 a los pines 9, 8, 7 y 6, y C1 a C4 a los pines 5, 4, 3 y 2.",
  });
  Codigo.valor({
    k: "tecla", grupo: "Sensores", etq: "tecla presionada", caracter: true,
    analizar(v, info) { info.inc.add("// Necesita instalar la librería «Keypad»"); info.inc.add("#include <Keypad.h>"); info.glob.add('char teclas[4][4] = {{\'1\', \'2\', \'3\', \'A\'}, {\'4\', \'5\', \'6\', \'B\'}, {\'7\', \'8\', \'9\', \'C\'}, {\'*\', \'0\', \'#\', \'D\'}};'); info.glob.add("byte pinesFilas[4] = {9, 8, 7, 6};"); info.glob.add("byte pinesColumnas[4] = {5, 4, 3, 2};"); info.glob.add("Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, 4, 4);"); ["teclas", "pinesFilas", "pinesColumnas", "teclado"].forEach((n) => info.usados.add(n)); },
    expr: () => "teclado.getKey()",
    leer: (v, x) => x.env.consultar("teclado", 0, "k"),
  });
  Codigo.valor({ k: "car", grupo: "Sensores", etq: "la tecla…", caracter: true, letras: TECLAS, nuevo: () => ({ k: "car", c: "1" }), expr: (v) => `'${v.c}'`, leer: (v) => v.c.charCodeAt(0) });

  /* Orden del panel de componentes */
  /* Ficha de cada pieza: qué es y para qué sirve cada pata. */
  B.fichas = {
    led: { que: "Se enciende cuando la corriente lo cruza en un solo sentido. Siempre lleva una resistencia.", patas: [["+", "Pata larga. Va hacia el lado positivo."], ["−", "Pata corta. Va hacia el negativo."]] },
    res: { que: "Limita la corriente. No tiene polaridad: se coloca en cualquier sentido.", patas: [] },
    btn: { que: "Une sus dos lados mientras lo mantienes presionado.", patas: [["Lado izquierdo", "Entra la corriente."], ["Lado derecho", "Sale cuando está presionado."]] },
    pot: { que: "Resistencia que cambia al girarla.", patas: [["Extremos", "Las dos patas de afuera."], ["Centro", "Su valor cambia con el giro."]] },
    rgb: { que: "Tres LED en una sola cápsula. Cada color lleva su propia resistencia.", patas: [["R", "Rojo."], ["−", "Común de los tres. Va al negativo."], ["G", "Verde."], ["B", "Azul."]] },
    buz: { que: "Suena con solo recibir energía, porque trae su propio circuito.", patas: [["+", "Hacia el lado positivo."], ["−", "Hacia el negativo."]] },
    bzp: { que: "Es solo una membrana. Necesita que el Arduino le envíe un tono.", patas: [["+", "Hacia la señal."], ["−", "Hacia el negativo."]] },
    seg7: { que: "Siete LED en forma de número. Comparten una pata común, que va al negativo por una resistencia.", patas: [["a a g", "Un segmento cada una."], ["−", "Pata común."]] },
    lcd: { que: "Muestra dos filas de 16 caracteres. El Arduino le envía el texto.", patas: [["VSS, VDD", "Energía: − y +."], ["V0", "Contraste. Va al centro de un potenciómetro."], ["RS, RW, E", "Control de la pantalla."], ["D0 a D7", "Datos. Con D4 a D7 es suficiente."], ["A, K", "Luz de fondo: + y −."]] },
    servo: { que: "Gira a un ángulo exacto, de 0° a 180°.", patas: [["−", "Negativo."], ["+", "5 V."], ["S", "Señal del Arduino."]] },
    motor: { que: "Gira con corriente. Si inviertes sus cables, gira al revés. No se conecta directo a un pin.", patas: [] },
    pap: { que: "Gira por pasos muy pequeños, activando sus bobinas en orden.", patas: [["IN1 a IN4", "Una por bobina."], ["+, −", "Energía del motor."]] },
    l293: { que: "Da a un motor la fuerza que un pin no puede dar, y cambia su sentido de giro.", patas: [["IN1 a IN4", "Señales de control."], ["O1 a O4", "Salidas hacia los motores."], ["EN1, EN2", "Activan cada lado."], ["5V", "Energía del chip."], ["VM", "Energía de los motores."], ["−", "Negativo."]] },
    hc595: { que: "Controla 8 salidas con solo 3 señales, enviando los datos de a uno.", patas: [["DS", "Dato que entra."], ["SH", "Reloj: empuja el dato."], ["ST", "Guarda: pasa todo a las salidas."], ["Q0 a Q7", "Salidas."], ["OE", "Va al negativo."], ["MR", "Va a 5 V."], ["5V, −", "Energía."]] },
    ldr: { que: "Su resistencia baja cuando recibe más luz. No tiene polaridad.", patas: [] },
    ter: { que: "Su resistencia baja cuando se calienta. No tiene polaridad.", patas: [] },
    tilt: { que: "Una bolita une sus patas cuando está derecho. Al inclinarlo, el camino se abre.", patas: [] },
    ir: { que: "Envía luz infrarroja y mira si rebota en un objeto cercano.", patas: [["OUT", "Baja a 0 V cuando ve algo."], ["−", "Negativo."], ["+", "5 V."]] },
    suelo: { que: "Las dos puntas se clavan en la tierra y miden qué tan húmeda está.", patas: [["+", "5 V."], ["−", "Negativo."], ["DO", "ALTA si la tierra está seca."], ["AO", "Valor de humedad, con muchos niveles."]] },
    sonido: { que: "Un micrófono con una placa que compara el sonido con un nivel. El tornillo azul ajusta ese nivel.", patas: [["+", "5 V."], ["−", "Negativo."], ["DO", "ALTA si el sonido supera el nivel."], ["AO", "Nivel de sonido, con muchos valores."]] },
    agua: { que: "Sus pistas quedan unidas por el agua: a más agua, más voltaje en S.", patas: [["S", "Valor del nivel."], ["+", "5 V."], ["−", "Negativo."]] },
    dht: { que: "Mide temperatura y humedad, y envía los datos al Arduino como un mensaje.", patas: [["S", "Datos, hacia un pin."], ["+", "5 V."], ["−", "Negativo."]] },
    hcsr: { que: "Mide distancias con un sonido que no podemos oír y el tiempo de su eco.", patas: [["+", "5 V."], ["T", "Trig: la orden de medir."], ["E", "Echo: devuelve el tiempo."], ["−", "Negativo."]] },
    teclado: { que: "16 teclas en una red: cada tecla une una fila con una columna.", patas: [["F1 a F4", "Filas."], ["C1 a C4", "Columnas."]] },
    pila9: { que: "Da 9 V. Es demasiado para módulos de 5 V, y el LED necesita una resistencia mayor.", patas: [["+", "Polo positivo, cable rojo."], ["−", "Polo negativo, cable negro."]] },
    pila15: { que: "Da 1,5 V. Unidas en serie, sus voltajes se suman.", patas: [["+", "Polo positivo, la punta dorada."], ["−", "Polo negativo."]] },
  };
  /* Pilas: se ponen las que quieras; una tras otra, sus voltios se suman. La pata a es el +. */
  const pila = (tipo, v, nombre, corto, r, icono, cuerpo) => B.componente({
    tipo, pila: v, nombre, corto, forma: "dos", separacion: 4, rango: [2, 10], grosor: v > 5 ? 18 : 13, icono, de: () => "de la pila", nuevo: () => ({}),
    patas: (p) => (p.suelto ? pinesSueltos(p, 2) : [p.a, p.b]), etqPines: ["+", "−"], puedeSuelto: true, tam: () => ({ w: 96, h: 50 }),
    electrico: (p, n) => [{ a: n(p.a), b: n(p.b), g: 1 / r, emf: v }],
    campos: [{ accion: "invertir", id: "iRot", texto: "Invertir patas" }],
    dibujar(p, g, u) {
      if (p.suelto) { conector(p, g, u, { patas: this.patas, etq: ["+", "−"], colores: ["#D7262B", "#20242B"] }); const x = p._bx, y = p._by, cu = u.el("g", { "data-cuerpo": 1 }, g), t = u.el("g", { transform: `translate(${x + 48} ${y + 26})` }, cu); cuerpo(u, t, trazo(u, 1, "#0008")); u.txt(v > 5 ? "9 V" : "1,5 V", x + 54, y + 31, { fill: "#fff", "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, cu); return; }
      const { t, a, b } = u.cuerpo(p, g), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      u.el("line", { x1: a.x, y1: a.y, x2: mx, y2: my, stroke: "#D7262B", "stroke-width": 3.5 }, g); u.el("line", { x1: b.x, y1: b.y, x2: mx, y2: my, stroke: "#20242B", "stroke-width": 3.5 }, g);
      g.appendChild(t); cuerpo(u, t, trazo(u, 1, "#0008"));
      u.txt(v > 5 ? "9 V" : "1,5 V", mx + (a.x < b.x ? 6 : a.x > b.x ? -6 : 0), my + 5, { fill: "#fff", "font-size": 14, "font-weight": 800, "text-anchor": "middle" }, g);
      const dy = a.x === b.x ? 0 : -12; u.txt("+", a.x, a.y + dy, { fill: "#B23A2E", "font-size": 15, "font-weight": 900, "text-anchor": "middle" }, g); u.txt("−", b.x, b.y + dy, { fill: "#20242B", "font-size": 15, "font-weight": 900, "text-anchor": "middle" }, g);
    },
    medir: (r2) => `${es(Math.abs(r2.vd), 2)} V · ${r2.i < -1e-4 ? "recibe" : "entrega"} ${fmtI(r2.i)}`,
  });
  pila("pila9", 9, "Pila de 9 V", "Pila 9 V", 1.7, '<rect x="9" y="11" width="22" height="26" rx="2" fill="#23272E"/><rect x="9" y="11" width="22" height="9" fill="#E8751A"/><rect x="12" y="5" width="6" height="6" fill="#AEB5BD"/><rect x="22" y="6" width="6" height="5" fill="#7D848D"/>', (u, t, tr) => { u.el("rect", { x: -29, y: -17, width: 58, height: 34, rx: 3, fill: "#23272E", ...tr }, t); u.el("rect", { x: -29, y: -17, width: 13, height: 34, rx: 3, fill: "#E8751A" }, t); });
  pila("pila15", 1.5, "Pila de 1,5 V", "Pila 1,5 V", 0.2, '<rect x="3" y="13" width="31" height="14" rx="2" fill="#23272E"/><rect x="3" y="13" width="11" height="14" rx="2" fill="#C9A227"/><rect x="34" y="17" width="3" height="6" fill="#AEB5BD"/>', (u, t, tr) => { u.el("rect", { x: -29, y: -12, width: 58, height: 24, rx: 4, fill: "#23272E", ...tr }, t); u.el("rect", { x: -29, y: -12, width: 13, height: 24, rx: 4, fill: "#C9A227" }, t); });
  B.gruposPanel = { "Alimentación": ["pila9", "pila15"], "Básicos": ["led", "res", "btn", "pot"], "Salidas": ["rgb", "buz", "bzp", "seg7", "lcd", "servo", "motor", "pap"], "Chips": ["l293", "hc595"], "Sensores": ["ldr", "ter", "tilt", "ir", "suelo", "sonido", "agua", "dht", "hcsr", "teclado"] };

  for (const d of Object.values(B.comps)) for (const b of d.bloques || []) Codigo.bloque(b);
})(typeof Banco !== "undefined" ? Banco : require("./motor.js"), typeof Codigo !== "undefined" ? Codigo : require("./codigo.js"));
