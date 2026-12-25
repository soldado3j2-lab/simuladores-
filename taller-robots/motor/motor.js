/* Geometría del banco y cálculo eléctrico. No depende de la página, para poder probarlo aparte. */
const Banco = (() => {
  const P = 18, BX = 24, BY = 16, COLS = 30, AX = 141, AY = 268;
  const colX = (c) => BX + 30 + (c - 1) * P;
  const ROWY = { a: 76, b: 94, c: 112, d: 130, e: 148, f: 184, g: 202, h: 220, i: 238, j: 256 };
  const RAILS = { "rt+": 22, "rt-": 40, "rb-": 292, "rb+": 310 };
  /* Como en el Arduino UNO real. Los pines nuevos (SCL, SDA, AREF, IOREF, RESET) tienen otro nombre de orificio
     para que los de siempre («A:t0» es GND de arriba) no cambien. «NC» no se conecta: solo se dibuja. */
  const TOP_PINS = ["SCL", "SDA", "AREF", "GND", 13, 12, 11, 10, 9, 8, null, 7, 6, 5, 4, 3, 2, 1, 0];
  const BOT_PINS = ["NC", "IOREF", "RESET", "3V3", "5V", "GND", "GND", "VIN", null, "A0", "A1", "A2", "A3", "A4", "A5"];
  const EXTRA = new Set(["SCL", "SDA", "AREF", "IOREF", "RESET"]);
  const holes = new Map();
  for (const r of "abcdefghij") for (let c = 1; c <= COLS; c++) {
    holes.set(r + c, { id: r + c, x: colX(c), y: BY + ROWY[r], net: "c" + c + ("abcde".includes(r) ? "t" : "b"), kind: "bb", row: r, col: c, label: "Columna " + c + ("abcde".includes(r) ? " (arriba)" : " (abajo)") });
  }
  for (const [r, y] of Object.entries(RAILS)) for (let c = 1; c <= COLS; c++) {
    if ((c - 1) % 6 === 5) continue;
    holes.set(r + ":" + c, { id: r + ":" + c, x: colX(c), y: BY + y, net: r, kind: "rail", col: c, label: "Riel " + (r.endsWith("+") ? "positivo (+)" : "negativo (−)") });
  }
  const pinNet = (n) => ({ GND: "gnd", "5V": "v5", "3V3": "v33", VIN: "vin", IOREF: "v5", SDA: "pA4", SCL: "pA5", AREF: "aref", RESET: "reset" })[n] || "p" + n;
  const pinLabel = (n) => (typeof n === "number" ? "Pin " + n : n === "3V3" ? "Pin 3,3 V" : n === "5V" ? "Pin 5 V" : "Pin " + n);
  const NC = [];
  const fila = (lista, x0, y, lado) => { let px = x0 + AX, k = 0; for (const n of lista) { if (n === null) { px += 9; continue; } if (n === "NC") { NC.push({ x: px, y: y + AY }); px += 15; continue; } const id = EXTRA.has(n) ? "A:" + lado + n : "A:" + lado + k++; holes.set(id, { id, x: px, y: y + AY, net: pinNet(n), kind: "pin", pin: n, label: pinLabel(n), side: lado }); px += 15; } };
  fila(TOP_PINS, 50, 118, "t"); fila(BOT_PINS, 73, 312, "b");
  const pinHole = (n) => { for (const h of holes.values()) if (h.kind === "pin" && h.pin === n) return h.id; return null; };

  const PIN_R = 25, SRC_R = 0.05, LEAK = 1e-9;
  const ldrOhm = (luz) => 1e6 * Math.pow(200 / 1e6, Math.max(0, Math.min(1, luz)));
  /* Catálogo: cada componente se registra en componentes.js */
  const comps = {};
  const componente = (d) => { comps[d.tipo] = d; };
  const legsOf = (p) => { const d = comps[p.type]; return d && d.patas ? d.patas(p) : [p.a, p.b]; };

  /* Une los orificios conectados por el protoboard y los cables. */
  function nets(c) {
    const par = new Map();
    const find = (a) => { if (!par.has(a)) par.set(a, a); let r = a; while (par.get(r) !== r) r = par.get(r); par.set(a, r); return r; };
    const uni = (a, b) => par.set(find(a), find(b));
    const netH = (id) => { const h = holes.get(id); return h ? h.net : id; }; /* un pin suelto aún sin dibujar es su propia red */
    for (const w of c.wires) uni(netH(w.a), netH(w.b));
    for (const p of c.parts) { const d = comps[p.type]; if (d && d.internos) for (const [a, b] of d.internos(p)) uni(netH(a), netH(b)); }
    return { find, netH: (id) => find(netH(id)) };
  }

  /* Calcula voltajes y corrientes del circuito.
     pins: { 13: {mode:"out", v:1} }. Devuelve voltajes por red y corriente de cada pieza. */
  function analizar(c, pins = {}, encendido = true, externos = []) {
    const { find, netH } = nets(c);
    const R = { short: false, v: {}, parts: {}, sub: {}, pinI: {}, sup: 0, sameNet: [], find, netH, voltios: () => null };
    if (!encendido) { for (const p of c.parts) R.parts[p.id] = { i: 0, vd: 0, on: false }; return R; }
    const gnd = find("gnd"), v5 = find("v5"), v33 = find("v33");
    if (v5 === gnd || v33 === gnd || v5 === v33) { R.short = true; for (const p of c.parts) R.parts[p.id] = { i: 0, vd: 0, on: false }; R.v[gnd] = 0; return R; }
    /* Fuentes que hay entre dos redes: el Arduino y las pilas, una tras otra. */
    const enlaces = [[gnd, v5, 5], [gnd, v33, 3.3]];
    for (const p of c.parts) { const d = comps[p.type]; if (d.pila && !p.burned && netH(p.a) !== netH(p.b)) enlaces.push([netH(p.b), netH(p.a), d.pila]); }
    R.voltios = (alto, bajo) => { const pot = new Map([[bajo, 0]]), q = [bajo]; while (q.length) { const u = q.pop(), vu = pot.get(u); for (const [m, s, v] of enlaces) { if (m === u && !pot.has(s)) { pot.set(s, vu + v); q.push(s); } if (s === u && !pot.has(m)) { pot.set(m, vu - v); q.push(m); } } } return pot.has(alto) ? pot.get(alto) : null; };
    const srcs = [{ n: v5, v: 5, r: SRC_R, tag: "v5" }, { n: v33, v: 3.3, r: SRC_R, tag: "v33" }];
    for (const [k, s] of Object.entries(pins)) if (s.mode === "out") srcs.push({ n: find("p" + k), v: s.v ? 5 : 0, r: PIN_R, tag: "p" + k, pin: +k });
    /* Señal que llega por un cable desde otro Arduino */
    for (const e of externos) srcs.push({ n: find(e.net), v: e.v, r: e.r, mod: true });
    const el = [];
    for (const p of c.parts) {
      if (p.burned) { R.parts[p.id] = { i: 0, vd: 0, on: false, burned: true }; continue; }
      const d = comps[p.type];
      if (d.forma === "dos" && netH(p.a) === netH(p.b)) { if (d.pila) R.pilaCorta = p.id; else R.sameNet.push(p.id); R.parts[p.id] = { i: 0, vd: 0, on: false }; continue; }
      const lista = d.electrico(p, netH, { gnd, v5, v33, voltios: R.voltios });
      if (!lista.length) R.parts[p.id] = { i: 0, vd: 0, on: false };
      for (const e of lista) { if (e.fuente) srcs.push({ n: e.a, v: e.v, r: e.r, mod: true, ref: e.ref }); else el.push({ id: p.id, on: false, ...e }); }
    }
    const idx = new Map();
    const add = (n) => { if (n !== gnd && !idx.has(n)) idx.set(n, idx.size); };
    for (const s of srcs) { add(s.n); if (s.ref !== undefined) add(s.ref); }
    for (const e of el) { add(e.a); add(e.b); }
    const N = idx.size;
    const solve = () => {
      const A = Array.from({ length: N }, () => new Float64Array(N + 1));
      const st = (n, m, g) => { const i = idx.get(n), j = idx.get(m); if (i !== undefined) A[i][i] += g; if (j !== undefined) A[j][j] += g; if (i !== undefined && j !== undefined) { A[i][j] -= g; A[j][i] -= g; } };
      const inj = (n, I) => { const i = idx.get(n); if (i !== undefined) A[i][N] += I; };
      for (let i = 0; i < N; i++) A[i][i] += LEAK;
      for (const s of srcs) { const g = 1 / s.r; if (s.ref !== undefined && s.ref !== gnd) { st(s.n, s.ref, g); inj(s.n, s.v * g); inj(s.ref, -s.v * g); } else if (s.n !== gnd) { A[idx.get(s.n)][idx.get(s.n)] += g; inj(s.n, s.v * g); } }
      for (const e of el) { if (e.diode) { if (e.on) { const g = 1 / e.rs; st(e.a, e.b, g); inj(e.a, e.vf * g); inj(e.b, -e.vf * g); } else st(e.a, e.b, LEAK); } else { st(e.a, e.b, e.g); if (e.emf) { inj(e.a, e.emf * e.g); inj(e.b, -e.emf * e.g); } } }
      for (let c0 = 0; c0 < N; c0++) { let piv = c0; for (let r = c0 + 1; r < N; r++) if (Math.abs(A[r][c0]) > Math.abs(A[piv][c0])) piv = r; [A[c0], A[piv]] = [A[piv], A[c0]]; const d = A[c0][c0] || 1e-15; for (let r = c0 + 1; r < N; r++) { const f = A[r][c0] / d; if (f) for (let k2 = c0; k2 <= N; k2++) A[r][k2] -= f * A[c0][k2]; } }
      const x = new Float64Array(N);
      for (let r = N - 1; r >= 0; r--) { let t = A[r][N]; for (let k2 = r + 1; k2 < N; k2++) t -= A[r][k2] * x[k2]; x[r] = t / (A[r][r] || 1e-15); }
      return x;
    };
    let x = N ? solve() : new Float64Array(0);
    const V = (n) => (n === gnd ? 0 : idx.has(n) ? x[idx.get(n)] : 0);
    for (let it = 0; it < 60 && el.some((e) => e.diode); it++) {
      let changed = false;
      for (const e of el) if (e.diode) { const vd = V(e.a) - V(e.b); const on = e.on ? vd > e.vf - 0.001 : vd > e.vf + 0.001; if (on !== e.on) { e.on = on; changed = true; break; } }
      if (!changed) break;
      x = solve();
    }
    for (const [n] of idx) R.v[n] = V(n);
    R.v[gnd] = 0;
    for (const e of el) {
      const vd = V(e.a) - V(e.b); let i;
      if (e.diode) i = e.on ? Math.max(0, (vd - e.vf) / e.rs) : 0; else if (e.emf) { i = (e.emf - vd) * e.g; if (Math.abs(i) > 1.5) R.pilaCorta = e.id; } else i = vd * e.g;
      if (!R.parts[e.id]) R.parts[e.id] = { i, vd, on: !!e.on, led: !!e.led };
      if (e.sub) (R.sub[e.id] ||= {})[e.sub] = { i, vd, on: !!e.on };
    }
    for (const s of srcs) { const i = (s.v - V(s.n)) / s.r; if (s.pin !== undefined) R.pinI[s.pin] = i; else if (!s.mod) R.sup += Math.max(0, i); }
    if (R.sup > 1) R.short = true;
    /* ¿Un pin de entrada está unido a algo que le dé un valor? */
    const adj = new Map(); const link = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
    for (const e of el) link(e.a, e.b);
    const fixed = new Set([gnd, v5, v33, ...srcs.map((s) => s.n)]);
    R.flotante = (n) => { const start = find(n); const seen = new Set([start]); const q = [start]; while (q.length) { const u = q.pop(); if (fixed.has(u)) return false; for (const m of adj.get(u) || []) if (!seen.has(m)) { seen.add(m); q.push(m); } } return true; };
    /* ¿Se llega de una red a otra pasando por piezas, sin cruzar 5 V ni GND? */
    R.llegaA = (desde, hasta) => { const ini = find(desde), seen = new Set([ini]), q = [ini], tope = new Set([gnd, v5, v33]); while (q.length) { const u = q.pop(); if (hasta.includes(u)) return true; if (tope.has(u)) continue; for (const m of adj.get(u) || []) if (!seen.has(m)) { seen.add(m); q.push(m); } } return false; };
    R.voltajeDe = (n) => V(find(n));
    return R;
  }
  /* Pilas unidas entre sí: cuántas son y cuántos voltios dan en total. */
  function gruposPilas(c) {
    const { netH } = nets(c), pilas = c.parts.filter((p) => comps[p.type] && comps[p.type].pila), vistas = new Set(), grupos = [];
    for (const ini of pilas) {
      if (vistas.has(ini)) continue;
      const pot = new Map([[netH(ini.b), 0]]), grupo = [], q = [ini]; vistas.add(ini);
      while (q.length) { const p = q.pop(), v = comps[p.type].pila, A = netH(p.a), N = netH(p.b); grupo.push(p); if (pot.has(N) && !pot.has(A)) pot.set(A, pot.get(N) + v); else if (pot.has(A) && !pot.has(N)) pot.set(N, pot.get(A) - v); for (const o of pilas) if (!vistas.has(o) && [netH(o.a), netH(o.b)].some((x) => x === A || x === N)) { vistas.add(o); q.push(o); } }
      if (grupo.length < 2) continue;
      const usos = new Map(); for (const p of grupo) for (const n of [netH(p.a), netH(p.b)]) usos.set(n, (usos.get(n) || 0) + 1);
      const libres = [...usos].filter(([, u]) => u === 1).map(([n]) => n), suma = grupo.reduce((t, p) => t + comps[p.type].pila, 0);
      if (libres.length === 2) { const total = Math.abs(pot.get(libres[0]) - pot.get(libres[1])); grupos.push({ pilas: grupo, total, modo: Math.abs(total - suma) < 0.01 ? "serie" : "enfrentadas" }); }
      else if (libres.length === 0 && usos.size === 2) grupos.push({ pilas: grupo, total: comps[grupo[0].type].pila, modo: grupo.every((p) => comps[p.type].pila === comps[grupo[0].type].pila) ? "paralelo" : "distintas" });
      else grupos.push({ pilas: grupo, total: null, modo: "mixto" });
    }
    return grupos;
  }
  return { gruposPilas, comps, componente, P, COLS, BX, BY, AX, AY, holes, pinHole, colX, ROWY, RAILS, legsOf, nets, analizar, ldrOhm, TOP_PINS, BOT_PINS, NC };
})();
if (typeof module !== "undefined") module.exports = Banco;
