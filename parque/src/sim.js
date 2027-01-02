/* El parque por dentro: gente, filas, carruseles y sus programas. No usa la pantalla ni el azar del navegador:
   con el mismo parque y el mismo programa siempre sale el mismo turno. */
import { via } from "./via.js"; import { TREN, TRAMOS, RUEDA, BARCO, SENS, MAS, base, DT, GENTE, CAR, PAGA, TURNO, PACIENCIA, LUGARES, SOLO, PORTON, TIENDA } from "./datos.js";
export const contar = (l) => l.reduce((s, b) => s + 1 + (b.c ? contar(b.c) : 0) + (b.d ? contar(b.d) : 0), 0);
export const contiene = (l, a) => l.some((b) => b.a === a || (b.c && contiene(b.c, a)) || (b.d && contiene(b.d, a)));
const A = (a, n) => (n === undefined ? { a } : { a, n }), W = (s) => ({ a: "esperar", s });
/* Lo que hace por dentro el carrusel automático: seguro y sin apuro */
const AUTO = [A("abrir"), W(10), A("cerrar"), A("timbre"), A("luces", 1), { a: "repetir", n: 3, c: [A("cambiar", 20), W(1.5)] }, W(12), { a: "repetir", n: 3, c: [A("cambiar", -20), W(1.5)] }, A("luces", 0), W(2)];
const H = (s, op, n) => ({ a: "hasta", s, op, n }), R = (n, ...c) => ({ a: "repetir", n, c }), PASA = [H("cabina", "=", 0), H("cabina", "=", 1)];
const AUTOS = { carrusel: AUTO, rueda: [A("luces", 1), R(8, A("motor", 25), ...PASA, A("motor", 0), W(1.5), A("abrir"), W(3), A("cerrar")), A("motor", 45), R(8, ...PASA)],
  barco: (h, f) => [A("abrir"), W(10.5), A("cerrar"), A("timbre"), A("luces", 1), { a: "rhasta", s: "altura", op: ">", n: h, c: [H("derecha", "=", 1), A("motor", f), H("derecha", "=", 0), A("motor", -f)] }, A("motor", 0), W(9), A("freno", 30), H("altura", "<", 3), A("freno", 0), A("luces", 0)] };
AUTOS.montana = [A("abrir"), W(9), A("cerrar"), A("timbre"), A("luces", 1), A("cadena", 60), A("motor", 40), H("freno", "=", 1), A("freno", 50), H("velocidad", "<", 1), W(2), A("freno", 0), H("anden", "=", 1), A("motor", 0), A("luces", 0), W(1)];
/* El barco automático trae tres: hasta dónde sube y con qué fuerza */
const TRES = { nino: [14, 25], familia: [40, 25], joven: [58, 40] };
const G = 180 / Math.PI;
/* Lugar de la fila: sale de la puerta hacia la izquierda y da la vuelta */
export const enFila = (l, i) => { const k = i % 14, f = Math.floor(i / 7) % 2; return { x: l.x - 0.75 - (f ? 6 - (k % 7) : k % 7) * 0.6, z: l.z + 5.1 + Math.min(2, Math.floor(i / 7)) * 0.62 }; };
export const puerta = (l, s = -1) => ({ x: l.x + s * 0.42, z: l.z + 4.05 });

export class Sim {
  /* juegos: [{ id, t, l: lugar, prog, pub, rapido }]; llegan: grupos fijos de un ejercicio; cosas: puestos y adornos */
  constructor({ juegos = [], cosas = [], llegan = null, semilla = 7, parque = false, limite = 0, rotas = null, pases = BARCO.pases, roce = BARCO.roce, trenes = 2, desde = "freno", frena = null, sinFreno = false }) {
    Object.assign(this, { t: 0, gente: [], cosas, parque, nac: 0, rep: 50, caja: 0, prox: 0.4, eventos: [], semilla, llegan, limite, rotas, pases, roce, frena, sinFreno });
    this.cuenta = { contento: 0, aburrido: 0, mareado: 0, asustado: 0, salen: 0, vueltas: 0, fueron: 0, sinjuego: 0, dulces: 0, vino: 0, dieron: 0 }; this.causas = {};
    this.juegos = juegos.map((j) => ({ ...j, lug: j.l === undefined ? SOLO : LUGARES[j.l], pub: j.pub || "todos", puerta: 0, meta: 0, v: 0, ang: 0, luz: 0, timbre: 0, sono: false, tarda: 0, asientos: Array(base(j.t) === "carrusel" ? CAR.puestos : base(j.t) === "montana" ? TREN.puestos * (j.t === "montanaA" ? 1 : trenes) : 16).fill(null), fila: [], hist: [], falla: null, vars: { x: 0, y: 0, n: 0 }, bloque: null, base: base(j.t), sin: 0, th: 0, om: 0, altura: 0, tope: 0, freno: 0, caben: 0, prende: 0, vueltas: 0, gana: 0, fueron: 0, reloj: 0, cuenta: { contento: 0, aburrido: 0, mareado: 0, asustado: 0 } }));
    this.juegos.forEach((j) => { if (j.base === "rueda") j.ang = -22.5; if (j.base === "montana") { j.via = via(j.piezas); j.cadena = 0; j.ocup = []; const I = j.via.ini; j.trenes = [{ s: TREN.marca, v: 0, quieto: 0 }]; if (j.asientos.length > TREN.puestos) { j.trenes.push({ s: desde === "subida" ? I.subida + TREN.largo + 0.6 : j.via.L - 1.1, v: 0, quieto: 0 }); if (desde === "freno") j.freno = 50; } } this.arrancar(j); });
    if (llegan) { let i = 0; for (const [t, n] of llegan) for (let k = 0; k < n; k++) { const j = this.juegos[0], p = this.nace(t); p.j = j; j.fila.push(p); p.st = "fila"; const q = enFila(j.lug, i++); p.x = q.x; p.z = q.z; } }
  }
  azar() { this.semilla = (this.semilla * 16807) % 2147483647; return this.semilla / 2147483647; }
  nace(t) { const p = { id: this.nac++, t, x: PORTON.x + (this.azar() - 0.5) * 2, z: PORTON.z, ruta: [], st: "llega", rep: 0, espera: 0, desde: 0, animo: null, dir: 0 }; this.gente.push(p); this.cuenta.vino++; return p; }
  avisar(tipo, d = {}) { this.eventos.push({ tipo, t: this.t, ...d }); if (this.eventos.length > 200) this.eventos.shift(); }
  /* Lo que marca cada sensor en este momento */
  sensor(j, s) {
    if (s in j.vars) return j.vars[s]; if (s === "fila") return j.fila.filter((p) => p.st === "fila").length;
    if (j.base === "rueda") { const q = this.cabina(j); return s === "cabina" ? +(Math.abs(q.off) <= RUEDA.sensor) : s === "cerca" ? +(q.off >= -RUEDA.cerca && q.off <= RUEDA.sensor) : s === "numero" ? q.i + 1 : s === "adentro" ? this.enCabina(j, q.i).filter(Boolean).length : s === "peso" ? this.peso(j) : 0; }
    if (j.base === "montana") { const q = this.enAnden(j); return s in TRAMOS ? +j.trenes.some((t) => this.toca(j, t, s)) : s === "anden" ? +(q >= 0) : s === "adentro" ? (q < 0 ? 0 : this.delTren(j, q).filter(Boolean).length) : s === "velocidad" ? Math.round(15 * Math.max(0, ...j.trenes.filter((t) => this.toca(j, t, "freno")).map((t) => t.v))) : 0; }
    if (s === "adentro") return j.asientos.filter(Boolean).length; if (s === "vueltas") return j.vueltas;
    return s === "derecha" ? +(j.om >= -1e-4) : s === "altura" ? j.altura : s === "angulo" ? j.th * G : s === "abajo" ? +(Math.abs(j.th * G) < BARCO.zona) : 0;
  }
  cumple(j, b, z = "") { const q = this.sensor(j, b["s" + z]), n = this.valor(j, b["n" + z]), op = b["op" + z], r = op === ">" ? q > n : op === "<" ? q < n : Math.abs(q - n) < 0.01; return z || !b.j ? r : b.j === "y" ? r && this.cumple(j, b, "2") : r || this.cumple(j, b, "2"); }
  /* ---- Montaña: qué tramos toca un tren, y cuál está en el andén ---- */
  toca(j, t, tr) { const { L, ini } = j.via, k = Object.keys(TRAMOS), a = ini[tr], b = ini[k[k.indexOf(tr) + 1]] ?? L, h = t.s, c = h - TREN.largo; return (h > a && c < b) || (c < 0 && c + L < b && h + L > a); }
  enAnden(j) { return j.trenes.findIndex((t) => Math.abs(t.s - TREN.marca) <= TREN.anden); }
  delTren(j, k) { return j.asientos.slice(k * TREN.puestos, (k + 1) * TREN.puestos); }
  /* La cabina más cercana a la plataforma, y a cuántos grados está */
  cabina(j) { const k = Math.round(j.ang / 45); return { i: ((k % 8) + 8) % 8, off: j.ang - k * 45 }; }
  enCabina(j, i) { return j.asientos.slice(i * 2, i * 2 + 2); }
  peso(j) { let x = 0, y = 0; j.asientos.forEach((p, k) => { if (p) { const a = (Math.floor(k / 2) * Math.PI) / 4; x += Math.cos(a); y += Math.sin(a); } }); return Math.round(Math.hypot(x, y) * 10) / 10; }
  /* Después de una falla, el operador lleva los trenes a su lugar y baja a la gente */
  ordena(j) { const I = j.via.ini; j.asientos.forEach((p, i) => p && this.bajar(j, i)); j.trenes.forEach((t, k) => Object.assign(t, { s: k ? j.via.L - 1.1 : TREN.marca, v: 0, quieto: 0 })); if (j.trenes[1]) j.freno = 50; }
  arrancar(j) { j.vars = { x: 0, y: 0, n: 0 }; j.hilo = this.siempre(j); j.dormir = j.hondo = 0; }
  *siempre(j) { if (!j.prog.length) while (true) yield; while (true) { yield* this.correr(j, j.prog); yield; } }
  valor(j, q) { const n = typeof q === "string" ? j.vars[q] ?? 0 : +q; return Number.isFinite(n) ? n : 0; }
  *correr(j, l, dentro = false) {
    for (const b of l) {
      if (!dentro) j.bloque = b;
      switch (b.a) {
        case "esperar": { let s = this.valor(j, b.s); while (s > 1e-6) { s -= DT; yield; } continue; }
        case "repetir": { const n = Math.min(99, Math.max(0, Math.round(this.valor(j, b.n)))); if (!b.c.length) yield; for (let i = 0; i < n; i++) yield* this.correr(j, b.c, dentro); if (!dentro) j.bloque = b; continue; }
        case "vuelta": yield* this.correr(j, j.base === "barco" ? AUTOS.barco(...(TRES[b.n] || TRES.familia)) : AUTOS[j.base], true); continue;
        case "hasta": while (!this.cumple(j, b)) yield; continue;
        case "si": { const v = this.cumple(j, b); yield; yield* this.correr(j, v ? b.c : b.d, dentro); continue; }
        case "rhasta": while (!this.cumple(j, b)) { yield; yield* this.correr(j, b.c, dentro); if (!dentro) j.bloque = b; } continue;
        case "mio": continue;
        case "usar": { const f = j.prog.find((q) => q.a === "mio" && q.f === b.f); yield; if (!f) continue; if ((j.hondo = (j.hondo || 0) + 1) < 9) { const x = j.vars.x; j.vars.x = this.valor(j, b.x); yield* this.correr(j, f.c, dentro); j.vars.x = x; } j.hondo--; continue; }
        case "var": j.vars[b.v] = this.valor(j, b.n); yield; continue;
        case "sumar": j.vars[b.v] = (j.vars[b.v] || 0) + this.valor(j, b.n); yield; continue;
        case "cuenta": { const p = this.valor(j, b.s), q = this.valor(j, b.n); j.vars[b.v] = b.op === "+" ? p + q : b.op === "-" ? p - q : b.op === "*" ? p * q : q ? p / q : 0; yield; continue; }
      }
      this.hacer(j, b); yield;
    }
  }
  hacer(j, b) {
    if (b.a === "cadena") { const n = Math.max(0, Math.min(100, this.valor(j, b.n))); if (n > j.cadena) this.avisar("motor", { j: j.id }); j.cadena = n; }
    else if (b.a === "abrir" && j.base !== "carrusel") { if (!j.puerta) this.avisar("abrir", { j: j.id }); j.puerta = 1; j.sono = false; j.tarda = 0.4; if (j.base === "rueda") { const q = this.cabina(j); if (j.v > 1) this.fallar(j, "girando", b); else if (Math.abs(q.off) > RUEDA.torcida) this.fallar(j, "torcida", b); else if (this.rotas && this.rotas.includes(q.i + 1)) this.fallar(j, "rota", b); } else if (j.base === "montana") { const q = this.enAnden(j); if (q < 0) this.fallar(j, "sintren", b); else if (j.trenes[q].v > 0.1) this.fallar(j, "rueda", b); } else if (j.altura > 4) this.fallar(j, "mece", b); }
    else if (b.a === "freno") j.freno = Math.max(0, Math.min(100, this.valor(j, b.n)));
    else if (b.a === "abrir") { if (!j.puerta) this.avisar("abrir", { j: j.id }); j.puerta = 1; j.sono = false; j.tarda = 0.4; if (j.v > 1) this.fallar(j, "abrio", b); }
    else if (b.a === "cerrar") { if (j.puerta) this.avisar("cerrar", { j: j.id }); j.puerta = 0; }
    else if (b.a === "timbre") { j.timbre = 0.8; j.sono = true; this.avisar("timbre", { j: j.id }); }
    else if (b.a === "luces") { if (!!j.luz !== !!b.n) this.avisar(b.n ? "luces" : "apaga", { j: j.id }); j.luz = b.n ? 1 : 0; }
    else if (b.a === "motor" || b.a === "cambiar") {
      const n = this.valor(j, b.n), antes = j.meta; j.meta = Math.max(j.base === "barco" ? -100 : 0, Math.min(100, b.a === "motor" ? n : j.meta + n)); if (j.meta > antes && !(j.base === "barco" && j.altura > 5)) this.avisar("motor", { j: j.id });
      if (j.meta && j.puerta) this.fallar(j, "arranco", b); else if (antes === 0 && j.meta > 0) { j.callado = !j.sono; if (j.v < 1) j.prende++; }
    }
  }
  /* El seguro para todo antes de un accidente: nadie se lastima, pero se asustan y hay que revisar la máquina */
  fallar(j, que, b) { j.falla = { que, b, queda: CAR.arreglo, i: j.base === "rueda" ? this.cabina(j).i + 1 : 0 }; j.meta = 0; if (j.base === "barco") j.freno = 60; if (j.base === "montana") j.cadena = 0; j.luz = 0; for (const p of j.asientos) if (p) { p.susto = true; p.dio = true; } this.caja -= CAR.multa; this.rep = Math.max(0, this.rep - 6); this.avisar("falla", { j: j.id }); }
  carrusel(j) {
    const paso = (j.falla ? 220 : CAR.rampa) * DT; j.v = j.v < j.meta ? Math.min(j.meta, j.v + paso) : Math.max(j.meta, j.v - paso);
    const giro = j.v * CAR.vuelta * (j.rapido ? 1.3 : 1) * DT; j.ang = (j.ang + giro * Math.PI * 2) % (Math.PI * 2); j.vueltas = j.v < 0.5 && j.puerta ? 0 : j.vueltas + giro;
    j.hist.push(j.v); if (j.hist.length > 400) j.hist.shift(); const hace1 = j.hist[Math.max(0, j.hist.length - 21)], salto = j.hist.length > 20 ? Math.abs(j.v - hace1) : 0, brusco = !j.falla && salto > (j.rapido ? CAR.bruscoRapido : CAR.brusco) + 0.01; j.brusco = brusco;
    for (const p of j.asientos) if (p && giro) { p.vu += giro; p.max = Math.max(p.max, j.v); if (p.vu > 0.4) p.dio = true; if (brusco && !p.brusco) p.brusco = true; if (j.v > GENTE[p.t].top) p.mareo += CAR.mareo * DT; if (j.luz && j.v > 20) p.luz = true; }
    /* Subir y bajar, de uno en uno, con la puerta abierta y la máquina quieta */
    if (j.puerta && j.v < 1) { j.tarda -= DT; if (j.tarda <= 0) { const i = j.asientos.findIndex((p) => p && p.dio); if (i >= 0) { this.bajar(j, i); j.tarda = CAR.baja; } else { const k = j.asientos.indexOf(null), p = j.fila[0]; if (k >= 0 && p && p.st === "fila" && !p.ruta.length) { j.fila.shift(); Object.assign(p, { st: "monta", asiento: k, desde: this.t, vu: 0, max: 0, mareo: 0, brusco: false, dio: false, susto: false, luz: false }); j.asientos[k] = p; this.acomodar(j); this.avisar("sube", { j: j.id }); j.tarda = CAR.sube; } else j.tarda = 0; } } }
  }
  /* Sube el primero de la fila al puesto k */
  subir(j, k, seg) { const p = j.fila[0]; if (k < 0 || !p || p.st !== "fila" || p.ruta.length) return (j.tarda = 0); j.fila.shift(); Object.assign(p, { st: "monta", asiento: k, desde: this.t, vu: 0, max: 0, mareo: 0, brusco: false, dio: false, susto: false, luz: false, cuelga: false, seguido: 0, mejor: 0, pases: 0 }); j.asientos[k] = p; this.acomodar(j); this.cuenta.suben = (this.cuenta.suben || 0) + 1; this.avisar("sube", { j: j.id }); j.tarda = seg; }
  rueda(j) {
    const paso = (j.falla ? 200 : RUEDA.rampa) * DT, i0 = Math.floor(j.ang / 45); j.v = j.v < j.meta ? Math.min(j.meta, j.v + paso) : Math.max(j.meta, j.v - paso); const g = j.v * RUEDA.grado * DT; j.ang += g; j.vueltas += g / 360; if (Math.floor(j.ang / 45) !== i0) this.avisar("cabina", { j: j.id });
    j.hist.push(j.v); if (j.hist.length > 400) j.hist.shift(); j.sin = this.peso(j); j.pesoMax = Math.max(j.pesoMax || 0, j.sin); if (this.limite && j.sin > this.limite && g && !j.falla) this.fallar(j, "peso", j.bloque);
    for (const p of j.asientos) if (p) { if (j.v < 0.5) p.seguido = 0; else { p.vu += g / 360; p.seguido += g / 360; p.mejor = Math.max(p.mejor, p.seguido); p.max = Math.max(p.max, j.v); if (p.vu > 0.97) p.dio = true; if (j.v > RUEDA.top) p.mareo += CAR.mareo * DT; if (j.luz) p.luz = true; } }
    if (j.puerta && j.v < 1 && !j.falla) { j.tarda -= DT; if (j.tarda <= 0) { const { i } = this.cabina(j), l = [i * 2, i * 2 + 1], s = l.find((k) => j.asientos[k] && j.asientos[k].dio); if (s !== undefined) { this.bajar(j, s); j.tarda = RUEDA.baja; } else this.subir(j, l.find((k) => !j.asientos[k]) ?? -1, RUEDA.sube); } }
  }
  barco(j) {
    const B = BARCO, n = j.asientos.filter(Boolean).length, m = 0.4 + (0.6 * n) / B.cupo, antes = j.th, h = DT / 4;
    for (let i = 0; i < 4; i++) { const toca = Math.abs(j.th * G) < B.zona; j.om += h * (-B.w * B.w * Math.sin(j.th) - (this.roce + j.freno * B.freno) * j.om + (toca ? ((j.meta / 100) * B.empuje) / m : 0)); j.th += h * j.om; }
    if (j.puerta && !j.falla) { j.om *= 0.8; j.th *= 0.8; } j.altura = Math.acos(Math.max(-1, Math.min(1, Math.cos(j.th) - (j.om * j.om) / (2 * B.w * B.w)))) * G; j.tope = Math.max(j.tope, j.altura); j.v = Math.min(100, Math.abs(j.om) * 60); j.hist.push(j.th * G); if (j.hist.length > 400) j.hist.shift();
    if (j.altura > B.tope && !j.falla) this.fallar(j, "alto", j.bloque); const cruza = antes * j.th < 0 && j.altura > 8; if (cruza) this.avisar("pasa", { j: j.id });
    for (const p of j.asientos) if (p) { const [a, b] = B.rango[p.t]; p.max = Math.max(p.max, j.altura); if (cruza && j.altura >= a) p.pases++; if (j.altura > b) p.mareo += CAR.mareo * DT; if (j.freno > B.suave && j.altura > 30 && !j.falla) p.brusco = true; if (p.max > 10) p.dio = true; if (j.luz && j.altura > 10) p.luz = true; }
    if (j.puerta && !j.falla) { j.tarda -= DT; if (j.tarda <= 0) { const i = j.asientos.findIndex((p) => p && p.dio); if (i >= 0) { this.bajar(j, i); j.tarda = B.baja; } else this.subir(j, j.asientos.indexOf(null), B.sube); } }
  }
  montana(j) {
    const T = TREN, { L, ini, alto } = j.via, orden = Object.keys(TRAMOS), frena = this.frena || [T.suave, T.veloz]; let rapido = 0;
    j.trenes.forEach((t, k) => {
      const c = t.s - T.largo / 2, cm = (c + L) % L, sube = cm >= ini.subida && cm < ini.recorrido, est = !sube && this.toca(j, t, "estacion"), fre = !sube && !est && t.s > ini.freno, hacia = (v, a) => { t.v = t.v < v ? Math.min(v, t.v + a * DT) : Math.max(v, t.v - a * DT); };
      if (j.falla) hacia(0, 9); else if (sube) hacia(j.cadena / T.cadena, T.jala); else if (est) hacia(j.meta / T.motor, T.jala); else if (fre) { const adentro = t.s - T.largo > ini.freno + 0.1; if (j.freno) hacia(adentro ? 0 : 0.6, j.freno / 10); else hacia(1.2, 1.2); } else { t.v += ((-T.g * (alto(t.s) - alto(t.s - T.largo))) / T.largo - T.roce * t.v) * DT; t.v = Math.max(t.v, 0.5); }
      const antes = t.s; t.s += t.v * DT; if (t.s >= L) t.s -= L; rapido = Math.max(rapido, t.v); t.quieto = t.v < 0.05 ? t.quieto + DT : 0;
      const gente = this.delTren(j, k); if (!j.falla) {
        const entra = orden.find((q) => (q === "estacion" ? t.s < antes : antes <= ini[q] && t.s > ini[q])); if (entra) { this.avisar(entra === "recorrido" ? "pasa" : "cabina", { j: j.id }); if (j.trenes.some((o) => o !== t && this.toca(j, o, entra))) { this.cual = TRAMOS[entra].toLowerCase(); this.fallar(j, "tramo", j.bloque); } else if (entra === "estacion" && t.v > T.entra) this.fallar(j, "embala", j.bloque); else if (entra === "estacion" && j.puerta) this.fallar(j, "arranco", j.bloque); if (entra === "freno") for (const p of gente) if (p) p.dio = true; }
        if (this.sinFreno && fre && t.quieto > 4) this.fallar(j, "calienta", j.bloque);
      }
      for (const p of gente) if (p) { if (fre && !j.falla && j.freno > frena[0] && t.v > frena[1]) p.brusco = true; if (!est && t.quieto > T.cuelga) p.cuelga = true; if (j.luz && t.v > 2) p.luz = true; p.max = Math.max(p.max, t.v); }
    });
    j.v = Math.min(100, rapido * 15); j.hist.push(j.v); if (j.hist.length > 400) j.hist.shift(); (j.ocup ||= []).push(orden.reduce((s, k, i) => s | (j.trenes.some((t) => this.toca(j, t, k)) << i), 0)); if (j.ocup.length > 400) j.ocup.shift();
    const q = this.enAnden(j); if (j.puerta && !j.falla && q >= 0 && j.trenes[q].v < 0.05) { j.tarda -= DT; if (j.tarda <= 0) { const g = this.delTren(j, q), i = g.findIndex((p) => p && p.dio), l = g.indexOf(null); if (i >= 0) { this.bajar(j, q * T.puestos + i); j.tarda = T.baja; } else this.subir(j, l < 0 ? -1 : q * T.puestos + l, T.sube); } }
  }
  juzgar(p, j) {
    if (p.susto) return ["asustado", "susto"];
    if (j.base === "rueda") return p.mareo >= 0.5 ? ["mareado", "veloz"] : p.mejor < 0.99 ? ["aburrido", "tirones"] : ["contento", ""];
    if (j.base === "montana") { const [a, b] = TREN.emo[p.t], e = j.via.emo; return p.brusco ? ["mareado", "tren"] : e > b ? ["mareado", "mucha"] : e < a ? ["aburrido", "poca"] : p.cuelga ? ["aburrido", "colgado"] : ["contento", ""]; }
    if (j.base === "barco") return p.brusco ? ["mareado", "frenazo"] : p.mareo >= 0.5 ? ["mareado", "muyalto"] : p.max < BARCO.rango[p.t][0] ? ["aburrido", "bajito"] : p.pases < this.pases ? ["aburrido", "corto"] : ["contento", ""]; const g = GENTE[p.t]; if (p.susto) return ["asustado", "susto"]; if (p.brusco) return ["mareado", "brusco"]; if (p.mareo >= 0.5) return ["mareado", "rapido"]; if (p.vu < CAR.vueltas - 0.01) return ["aburrido", "pocas"]; if (p.max < g.min) return ["aburrido", "lento"]; return ["contento", ""]; }
  bajar(j, i) {
    const p = j.asientos[i], [a, por] = this.juzgar(p, j), q = puerta(j.lug, 1); j.asientos[i] = null; j.cuenta[a]++; this.cuenta[a]++; this.cuenta.salen++; if (((j.base === "carrusel" && p.vu >= 1) || j.base === "montana") && !p.susto) this.cuenta.dieron++; if (por) { this.causas[por] = this.causas[por] || { n: 0, t: p.t, vu: p.vu, max: p.max, pases: p.pases, quieren: this.pases, frena: this.frena || [TREN.suave, TREN.veloz], emo: j.via?.emo }; this.causas[por].n++; }
    const plata = PAGA[a] + (a === "contento" ? MAS[j.base] + (j.via ? Math.floor((j.via.emo - 2) / 2) : 0) : 0) + (a === "contento" && p.luz && this.noche() > 0.5 ? 1 : 0); this.caja += plata; j.gana += plata; this.rep = Math.max(0, Math.min(100, this.rep + { contento: 0.9, aburrido: -0.5, mareado: -1.5, asustado: -2 }[a]));
    Object.assign(p, { st: "sale", animo: a, desde: this.t, x: q.x, z: q.z, rep: p.rep + 1, j: null }); this.avisar(a, { j: j.id, plata, x: q.x, z: q.z });
    if (this.parque && a === "contento") { const d = this.cosas.filter((c) => c.t === "espumilla"); if (d.length && this.azar() < 0.55) { const c = d[Math.floor(this.azar() * d.length)], l = LUGARES[c.l]; p.st = "dulce"; this.andar(p, { x: l.x + (this.azar() - 0.5) * 2.4, z: l.z + 2.6 }, l.camino); return; } if (p.rep < 2 && this.azar() < 0.4 && this.escoger(p)) return; }
    this.irse(p);
  }
  irse(p) { p.st = "sale"; this.andar(p, { x: PORTON.x + (p.id % 5 - 2) * 0.4, z: PORTON.z + 1 }, null); }
  acomodar(j) { j.fila.forEach((p, i) => { const q = enFila(j.lug, i); if (p.st === "fila") p.ruta = [q]; else { p.ruta[p.ruta.length - 1] = q; } }); }
  /* Caminar por los caminos: sale al de su fila, va al central y entra al otro */
  andar(p, fin, camino) { const de = this.parque ? LUGARES.reduce((m, l) => (Math.abs(l.camino - p.z) < Math.abs(m - p.z) ? l.camino : m), LUGARES[0].camino) : SOLO.camino, c = ((p.id * 7) % 11 - 5) * 0.13, r = []; const lejos = p.z < 13; if (camino === null) { if (lejos) r.push({ x: p.x + 0.8, z: de + c }, { x: c * 1.6, z: de + c }); } else { if (lejos && Math.abs(de - camino) > 0.1) r.push({ x: p.x + 0.8, z: de + c }, { x: c * 1.6, z: de + c }); else if (lejos) r.push({ x: p.x + 0.6, z: de + c }); if (!lejos) r.push({ x: c * 1.6, z: camino + c }); else if (Math.abs(de - camino) > 0.1) r.push({ x: c * 1.6, z: camino + c }); r.push({ x: fin.x, z: camino + c }); } r.push(fin); p.ruta = r; }
  escoger(p) {
    const van = this.juegos.filter((j) => (j.pub === "todos" || j.pub === p.t) && j.fila.length < 20 && j.prog.length); if (!van.length) return false;
    let mejor = van[0], m = 1e9; for (const j of van) { const q = j.fila.length + this.azar() * 7 + (j.falla ? 12 : 0); if (q < m) { m = q; mejor = j; } }
    p.j = mejor; p.st = "llega"; p.espera = 0; mejor.fila.push(p); this.andar(p, enFila(mejor.lug, mejor.fila.length - 1), mejor.lug.camino); return true;
  }
  noche() { return this.parque ? Math.max(0, Math.min(1, (this.t / TURNO - 0.35) / 0.4)) : this.nocheFija || 0; }
  paso() {
    this.t += DT;
    if (this.parque && this.t < TURNO - 6) { this.prox -= DT; if (this.prox <= 0) { const n = this.cosas.filter((c) => c.t === "farol").length, ritmo = Math.min(2, (0.3 + 0.16 * this.juegos.length + 0.1 * n * this.noche()) * (0.4 + this.rep / 80)); this.prox += 1 / ritmo; const r = this.azar(), p = this.gente.length < 130 && this.nace(r < 0.3 ? "nino" : r < 0.72 ? "familia" : "joven"); if (p && !this.escoger(p)) { this.cuenta.sinjuego++; p.animo = "perdido"; this.andar(p, { x: (this.azar() - 0.5) * 6, z: 9 }, 9.6); p.st = "mira"; } } }
    const aguanta = PACIENCIA + 10 * this.cosas.filter((c) => c.t === "jardin").length;
    for (const p of this.gente) {
      if (p.ruta.length) { const q = p.ruta[0], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), v = (p.st === "fila" ? 3 : 3.4) * DT; if (d <= v) { p.x = q.x; p.z = q.z; p.ruta.shift(); } else { p.x += (dx / d) * v; p.z += (dz / d) * v; p.dir = Math.atan2(dx, dz); } p.anda = true; if (p.ruta.length) continue; } else p.anda = false;
      if (p.st === "llega") { p.st = "fila"; p.dir = Math.PI; }
      else if (p.st === "fila") { p.dir = Math.PI; if (this.parque && (p.espera += DT) > aguanta) { const j = p.j; j.fila.splice(j.fila.indexOf(p), 1); this.acomodar(j); j.fueron++; this.cuenta.fueron++; this.rep = Math.max(0, this.rep - 1); p.animo = "cansado"; p.desde = this.t; this.avisar("cansado", { j: j.id }); this.irse(p); } }
      else if (p.st === "dulce") { p.st = "come"; p.desde2 = this.t; this.caja += 2; this.cuenta.dulces++; p.dulce = true; this.avisar("dulce", { x: p.x, z: p.z, plata: 2 }); }
      else if (p.st === "come") { if (this.t - p.desde2 > 2) this.irse(p); }
      else if (p.st === "mira") { p.st = "come"; p.desde2 = this.t; p.desde = this.t; }
      else if (p.st === "sale") p.fuera = true;
    }
    if (this.gente.some((p) => p.fuera)) this.gente = this.gente.filter((p) => !p.fuera);
    for (const j of this.juegos) {
      j.timbre = Math.max(0, j.timbre - DT);
      if (j.falla) { j.falla.queda -= DT; if (j.falla.queda <= 0) { j.falla = null; j.freno = 0; if (j.base === "montana") this.ordena(j); this.arrancar(j); j.puerta = 0; } } else j.hilo.next();
      this[j.base](j);
    }
  }
}
/* La simulación de un ejercicio */
export const simDe = (e, prog) => { const s = new Sim({ juegos: [{ id: "f0", t: e.at, prog }], llegan: e.llegan, limite: e.limite, rotas: e.rotas, pases: e.pases, roce: e.roce, trenes: e.trenes, desde: e.desde, frena: e.frena, sinFreno: e.sinFreno }); s.nocheFija = e.noche || 0; return s; };
/* Un turno completo de «Mi parque», sin pantalla */
export const armar = (P) => ({ parque: true, juegos: P.cosas.filter((c) => TIENDA[c.t].juego).map((c) => ({ id: c.id, t: c.t, l: c.l, prog: c.prog, pub: c.pub, rapido: c.rapido, piezas: c.piezas })), cosas: P.cosas });

/* Por qué falló, en palabras de alumno */
export const FALLAS = {
  girando: "La cabina se abrió cuando la rueda todavía se movía. Frena, espera un momento y después abre.",
  torcida: "La cabina quedó torcida y la puerta no abre. Tiene que parar justo en la plataforma: usa el sensor y llega despacio.",
  rota: "Se abrió una cabina que está en reparación. Fíjate en su número antes de parar.",
  peso: "La rueda se cargó demasiado de un lado y el motor no pudo más. Reparte a la gente en cabinas que no estén juntas.",
  tramo: "Dos trenes iban a quedar en el mismo tramo y el seguro paró todo. Antes de soltar un tren, espera a que el tramo de adelante esté libre.",
  embala: "El tren llegó a la estación demasiado rápido y el seguro lo detuvo. Hay que frenarlo antes, cuando pasa por el tramo freno.",
  sintren: "La puerta se abrió y no hay un tren en su lugar. Espera a que «tren en su lugar» marque 1 y apaga el motor.",
  rueda: "La puerta se abrió cuando el tren todavía se movía. Apaga el motor, espera un momento y después abre.",
  calienta: "Un tren se quedó parado más de 4 segundos en el freno y se recalentó. Hoy tiene que esperar en otro tramo.",
  mece: "La puerta se abrió cuando el barco todavía se balanceaba. Espera hasta que la altura sea menos de 3.",
  alto: "El barco pasó de 80 grados y el seguro lo frenó. Deja de empujar cuando ya esté arriba.", arranco: "El motor arrancó con la puerta abierta y el seguro paró todo. Cierra la puerta antes de prenderlo.", abrio: "La puerta se abrió cuando el carrusel todavía giraba y el seguro paró todo. Frena, espera un momento y después abre." };
const n1 = (n) => n.toLocaleString("es-EC", { maximumFractionDigits: 1 });
export const CAUSAS = {
  brusco: () => "Bajaron mareados: la velocidad cambió más de 25 en un segundo. Hazlo de a poco, con una espera entre cada cambio.",
  rapido: (c) => `Bajaron mareados: llegó a ${n1(c.max)} y ${GENTE[c.t].los} aguantan hasta ${GENTE[c.t].top}.`,
  pocas: (c) => `Se aburrieron: dieron ${n1(Math.floor(c.vu * 10) / 10)} vueltas y quieren 3. Deja que gire más tiempo.`,
  lento: (c) => `Se aburrieron: llegó a ${n1(c.max)} y ${GENTE[c.t].los} quieren por lo menos ${GENTE[c.t].min}.`,
  tirones: () => "Se aburrieron: la rueda paró a cada rato. Cuando esté llena, quieren una vuelta entera sin paradas.",
  veloz: () => `Bajaron mareados: la rueda no debe pasar de ${RUEDA.top}.`,
  tren: (c) => `Bajaron mareados: el freno pasó de ${c.frena[0]} cuando el tren todavía iba a más de ${Math.round(c.frena[1] * 15)}. Frena más suave.`,
  mucha: (c) => `Bajaron mareados: el recorrido tiene ${c.emo} de emoción y ${GENTE[c.t].los} aguantan hasta ${TREN.emo[c.t][1]}.`,
  poca: (c) => `Se aburrieron: el recorrido tiene ${c.emo} de emoción y ${GENTE[c.t].los} quieren por lo menos ${TREN.emo[c.t][0]}.`,
  colgado: () => `Se aburrieron: el tren se quedó parado más de ${TREN.cuelga} segundos en el camino.`,
  frenazo: () => `Bajaron mareados: el freno pasó de ${BARCO.suave} cuando el barco todavía iba alto. Frena más suave.`,
  muyalto: (c) => `Bajaron mareados: subió a ${Math.round(c.max)} grados y ${GENTE[c.t].los} aguantan hasta ${BARCO.rango[c.t][1]}.`,
  bajito: (c) => `Se aburrieron: subió a ${Math.round(c.max)} grados y ${GENTE[c.t].los} quieren por lo menos ${BARCO.rango[c.t][0]}.`,
  corto: (c) => `Se aburrieron: fue muy corto. ${GENTE[c.t].los[0].toUpperCase() + GENTE[c.t].los.slice(1)} quieren pasar ${c.quieren} veces por abajo cuando ya están sobre ${BARCO.rango[c.t][0]} grados.`,
  susto: () => "Se asustaron: el seguro paró un juego. Revisa el programa del que se quedó parado.",
};
/* Cómo va un ejercicio: null mientras sigue, o { bien, txt } */
export function evaluar(e, s) {
  const m = e.meta, j = s.juegos[0], c = s.cuenta;
  if (j.falla) return { bien: false, txt: FALLAS[j.falla.que], b: j.falla.b };
  if (m.bloques && contar(j.prog) > m.bloques) return { bien: false, txt: `Usaste ${contar(j.prog)} bloques y el máximo es ${m.bloques}. Busca lo que se repite.` };
  if (m.timbre && j.callado) return { bien: false, txt: "Arrancó sin avisar. Toca el timbre después de cerrar la puerta y antes de prender el motor.", b: j.bloque };
  if (m.luces && j.v > 30 && !j.luz) return { bien: false, txt: "Está girando a oscuras. Prende las luces antes de que tome velocidad.", b: j.bloque };
  if (m.luces && j.puerta && j.luz) return { bien: false, txt: "Las luces siguen prendidas con la puerta abierta. Apágalas antes de abrir.", b: j.bloque };
  if (m.contento) for (const q of ["brusco", "rapido", "lento", "pocas", "veloz", "tirones", "frenazo", "muyalto", "bajito", "corto", "tren", "mucha", "poca", "colgado"]) if (s.causas[q]) return { bien: false, txt: CAUSAS[q](s.causas[q]) };
  if ((m.contento && c.contento >= m.contento) || (m.dieron && c.dieron >= m.dieron) || (m.suben && c.suben >= m.suben) || (m.altura && j.tope >= m.altura)) return { bien: true };
  if (s.t >= m.s && m.suben) return { bien: false, txt: `Se acabó el tiempo: subieron ${c.suben || 0} de ${m.suben}.` + (j.vueltas < 0.5 ? " La rueda casi no se movió: al arrancar, el sensor todavía marca 1 por la misma cabina." : "") };
  if (s.t >= m.s && m.altura) return { bien: false, txt: `Se acabó el tiempo: el barco subió a ${Math.round(j.tope)} de ${m.altura} grados. Si empujas en contra, lo frenas.` };
  if (s.t >= m.s && j.base === "montana") { const q = j.trenes.find((t) => t.quieto > 8 && !s.toca(j, t, "estacion")), d = q && Object.keys(TRAMOS).find((k) => s.toca(j, q, k)); return { bien: false, txt: `Se acabó el tiempo: ${m.contento ? `${c.contento} de ${m.contento} salieron contentos` : `${c.dieron} de ${m.dieron} personas dieron su vuelta`}.` + (d ? ` Hay un tren parado en el tramo ${TRAMOS[d].toLowerCase()}${d === "subida" && !j.cadena ? ", y la cadena está apagada" : d === "freno" && j.freno ? ", con el freno puesto" : ""}.` : "") }; }
  if (s.t >= m.s) return { bien: false, txt: m.contento ? `Se acabó el tiempo: ${c.contento} de ${m.contento} salieron contentos.` : c.salen && !c.dieron ? "Bajaron sin dar ni una vuelta completa. Deja que gire más tiempo." : `Se acabó el tiempo: ${c.dieron} de ${m.dieron} personas dieron su vuelta.` };
  return null;
}
export const llevan = (e, s) => { const m = e.meta, c = s.cuenta; return m.contento ? ["Contentos", c.contento, m.contento] : m.suben ? ["Subieron", c.suben || 0, m.suben] : m.altura ? ["Altura", Math.round(s.juegos[0].tope), m.altura] : ["Dieron su vuelta", c.dieron, m.dieron]; };

/* De bloques a Arduino */
const num = (n) => String(n), PIN = {
  carrusel: ["#include <Servo.h>", "Servo puerta;              // pin 9", "const int MOTOR = 5;       // PWM", "const int TIMBRE = 8;", "const int LUCES = 7;"],
  rueda: ["#include <Servo.h>", "Servo puerta;              // pin 9", "const int MOTOR = 5;       // PWM", "const int CABINA = 2;      // infrarrojo en la plataforma", "const int CERCA = 3;       // infrarrojo un poco antes", "const int TIMBRE = 8;", "const int LUCES = 7;"],
  barco: ["#include <Servo.h>", "Servo puerta;              // pin 9", "const int MOTOR = 5;       // PWM", "const int SENTIDO = 4;     // HIGH derecha, LOW izquierda", "const int FRENO = 6;       // PWM", "const int ANGULO = A0;     // potenciómetro en el eje", "const int TIMBRE = 8;", "const int LUCES = 7;"],
};
PIN.montana = ["#include <Servo.h>", "Servo puerta;              // pin 9", "const int MOTOR = 5;       // PWM, llantas de la estación", "const int CADENA = 6;      // PWM", "const int FRENO = 10;      // PWM", "const int ESTACION = 2;    // un sensor en cada tramo", "const int SUBIDA = 3;", "const int RECORRIDO = 4;", "const int TRAMO_FRENO = 11;", "const int ANDEN = 12;      // infrarrojo frente a la puerta", "const int TIMBRE = 8;", "const int LUCES = 7;"];
const LEE = { estacion: "digitalRead(ESTACION)", subida: "digitalRead(SUBIDA)", recorrido: "digitalRead(RECORRIDO)", freno: "digitalRead(TRAMO_FRENO)", anden: "digitalRead(ANDEN)", velocidad: "velocidadEnElFreno()", cabina: "digitalRead(CABINA)", cerca: "digitalRead(CERCA)", numero: "numeroDeCabina()", fila: "personasEnFila()", adentro: "personasAdentro()", vueltas: "vueltas()", peso: "pesoDeUnLado()", angulo: "map(analogRead(ANGULO), 0, 1023, -90, 90)", altura: "altura()", derecha: "vaALaDerecha()", abajo: "pasaPorAbajo()" };
export function codigo(l, tipo = "carrusel") {
  const L = [...PIN[tipo], "int velocidad = 0;", "int x = 0, y = 0, n = 0;", "", ...(tipo === "barco" ? ["// de -100 a 100: el signo es el sentido", "void motor(int v) {", "  velocidad = constrain(v, -100, 100);", "  digitalWrite(SENTIDO, velocidad >= 0);", "  analogWrite(MOTOR, map(abs(velocidad), 0, 100, 0, 255));", "}"] : ["// velocidad de 0 a 100; el motor recibe de 0 a 255", "void motor(int v) {", "  velocidad = constrain(v, 0, 100);", "  analogWrite(MOTOR, map(velocidad, 0, 100, 0, 255));", "}"]), "", "void setup() {", "  puerta.attach(9);", "  pinMode(MOTOR, OUTPUT);", ...(tipo === "barco" ? ["  pinMode(SENTIDO, OUTPUT);", "  pinMode(FRENO, OUTPUT);"] : []), ...(tipo === "rueda" ? ["  pinMode(CABINA, INPUT);", "  pinMode(CERCA, INPUT);"] : []), ...(tipo === "montana" ? ["  pinMode(CADENA, OUTPUT);", "  pinMode(FRENO, OUTPUT);", ...["ESTACION", "SUBIDA", "RECORRIDO", "TRAMO_FRENO", "ANDEN"].map((q) => `  pinMode(${q}, INPUT);`)] : []), "  pinMode(TIMBRE, OUTPUT);", "  pinMode(LUCES, OUTPUT);", "}", ""]; let k = 0;
  const una = (b, z = "") => `${LEE[b["s" + z]] || b["s" + z]} ${b["op" + z] === "=" ? "==" : b["op" + z]} ${num(b["n" + z])}`, cond = (b) => una(b) + (b.j ? ` ${b.j === "y" ? "&&" : "||"} ${una(b, "2")}` : "");
  const f = (l2, h) => { const s = "  ".repeat(h); for (const b of l2) switch (b.a) {
    case "abrir": L.push(s + "puerta.write(90);   // abrir"); break; case "cerrar": L.push(s + "puerta.write(0);    // cerrar"); break;
    case "motor": L.push(`${s}motor(${num(b.n)});`); break; case "cambiar": L.push(`${s}motor(velocidad ${typeof b.n === "number" && b.n < 0 ? "- " + -b.n : "+ " + num(b.n)});`); break;
    case "freno": L.push(`${s}analogWrite(FRENO, map(${num(b.n)}, 0, 100, 0, 255));`); break;
    case "cadena": L.push(`${s}analogWrite(CADENA, map(${num(b.n)}, 0, 100, 0, 255));`); break;
    case "timbre": L.push(s + "tone(TIMBRE, 880, 400);"); break; case "luces": L.push(`${s}digitalWrite(LUCES, ${b.n ? "HIGH" : "LOW"});`); break;
    case "esperar": L.push(typeof b.s === "string" ? `${s}delay(${b.s} * 1000);` : `${s}delay(${Math.round(b.s * 1000)});`); break;
    case "hasta": L.push(`${s}while (!(${cond(b)})) { }`); break;
    case "si": L.push(`${s}if (${cond(b)}) {`); f(b.c, h + 1); if (b.d.length) { L.push(s + "} else {"); f(b.d, h + 1); } L.push(s + "}"); break;
    case "rhasta": L.push(`${s}while (!(${cond(b)})) {`); f(b.c, h + 1); L.push(s + "}"); break;
    case "usar": L.push(`${s}${b.f}(${num(b.x)});`); break; case "mio": break;
    case "var": L.push(`${s}${b.v} = ${num(b.n)};`); break; case "sumar": L.push(`${s}${b.v} = ${b.v} + ${num(b.n)};`); break; case "cuenta": L.push(`${s}${b.v} = ${num(b.s)} ${b.op} ${num(b.n)};`); break;
    case "vuelta": L.push(s + "funcionCompleta();   // ya viene hecha"); break;
    case "repetir": { const v = ["i", "j", "k", "m"][k % 4]; k++; L.push(`${s}for (int ${v} = 0; ${v} < ${num(b.n)}; ${v}++) {`); f(b.c, h + 1); L.push(s + "}"); k--; break; }
  } };
  const usa = (l2) => l2.some((b) => ["s", "s2"].some((q) => /[a-z]\(\)$/i.test(LEE[b[q]] || "")) || (b.c && usa(b.c)) || (b.d && usa(b.d))); if (usa(l)) L.splice(1, 0, `// Estas funciones ya vienen con la máquina: ${[...new Set(JSON.stringify(l).match(/"s2?":"\w+"/g).map((q) => LEE[q.split('"')[3]]).filter((q) => /[a-z]\(\)$/i.test(q || "")))].join(", ")}`);
  for (const b of l) if (b.a === "mio") { L.push(`void ${b.f}(int x) {`); f(b.c, 1); L.push("}", ""); }
  L.push("void loop() {"); f(l, 1); L.push("}"); return L;
}
