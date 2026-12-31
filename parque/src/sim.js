/* El parque por dentro: gente, filas, carruseles y sus programas. No usa la pantalla ni el azar del navegador:
   con el mismo parque y el mismo programa siempre sale el mismo turno. */
import { DT, GENTE, CAR, PAGA, TURNO, PACIENCIA, LUGARES, SOLO, PORTON, TIENDA } from "./datos.js";
export const contar = (l) => l.reduce((s, b) => s + 1 + (b.c ? contar(b.c) : 0), 0);
export const contiene = (l, a) => l.some((b) => b.a === a || (b.c && contiene(b.c, a)));
const A = (a, n) => (n === undefined ? { a } : { a, n }), W = (s) => ({ a: "esperar", s });
/* Lo que hace por dentro el carrusel automático: seguro y sin apuro */
const AUTO = [A("abrir"), W(10), A("cerrar"), A("timbre"), A("luces", 1), { a: "repetir", n: 3, c: [A("cambiar", 20), W(1.5)] }, W(12), { a: "repetir", n: 3, c: [A("cambiar", -20), W(1.5)] }, A("luces", 0), W(2)];
/* Lugar de la fila: sale de la puerta hacia la izquierda y da la vuelta */
export const enFila = (l, i) => { const k = i % 14, f = Math.floor(i / 7) % 2; return { x: l.x - 0.75 - (f ? 6 - (k % 7) : k % 7) * 0.6, z: l.z + 5.1 + Math.min(2, Math.floor(i / 7)) * 0.62 }; };
export const puerta = (l, s = -1) => ({ x: l.x + s * 0.42, z: l.z + 4.05 });

export class Sim {
  /* juegos: [{ id, t, l: lugar, prog, pub, rapido }]; llegan: grupos fijos de un ejercicio; cosas: puestos y adornos */
  constructor({ juegos = [], cosas = [], llegan = null, semilla = 7, parque = false }) {
    Object.assign(this, { t: 0, gente: [], cosas, parque, nac: 0, rep: 50, caja: 0, prox: 0.4, eventos: [], semilla, llegan });
    this.cuenta = { contento: 0, aburrido: 0, mareado: 0, asustado: 0, salen: 0, vueltas: 0, fueron: 0, sinjuego: 0, dulces: 0, vino: 0, dieron: 0 }; this.causas = {};
    this.juegos = juegos.map((j) => ({ ...j, lug: j.l === undefined ? SOLO : LUGARES[j.l], pub: j.pub || "todos", puerta: 0, meta: 0, v: 0, ang: 0, luz: 0, timbre: 0, sono: false, tarda: 0, asientos: Array(CAR.puestos).fill(null), fila: [], hist: [], falla: null, vars: { x: 0, y: 0, n: 0 }, bloque: null, prende: 0, vueltas: 0, gana: 0, fueron: 0, reloj: 0, cuenta: { contento: 0, aburrido: 0, mareado: 0, asustado: 0 } }));
    this.juegos.forEach((j) => this.arrancar(j));
    if (llegan) { let i = 0; for (const [t, n] of llegan) for (let k = 0; k < n; k++) { const j = this.juegos[0], p = this.nace(t); p.j = j; j.fila.push(p); p.st = "fila"; const q = enFila(j.lug, i++); p.x = q.x; p.z = q.z; } }
  }
  azar() { this.semilla = (this.semilla * 16807) % 2147483647; return this.semilla / 2147483647; }
  nace(t) { const p = { id: this.nac++, t, x: PORTON.x + (this.azar() - 0.5) * 2, z: PORTON.z, ruta: [], st: "llega", rep: 0, espera: 0, desde: 0, animo: null, dir: 0 }; this.gente.push(p); this.cuenta.vino++; return p; }
  avisar(tipo, d = {}) { this.eventos.push({ tipo, t: this.t, ...d }); if (this.eventos.length > 200) this.eventos.shift(); }
  arrancar(j) { j.vars = { x: 0, y: 0, n: 0 }; j.hilo = this.siempre(j); j.dormir = 0; }
  *siempre(j) { if (!j.prog.length) while (true) yield; while (true) { yield* this.correr(j, j.prog); yield; } }
  valor(j, q) { const n = typeof q === "string" ? j.vars[q] ?? 0 : +q; return Number.isFinite(n) ? n : 0; }
  *correr(j, l, dentro = false) {
    for (const b of l) {
      if (!dentro) j.bloque = b;
      switch (b.a) {
        case "esperar": { let s = this.valor(j, b.s); while (s > 1e-6) { s -= DT; yield; } continue; }
        case "repetir": { const n = Math.min(99, Math.max(0, Math.round(this.valor(j, b.n)))); if (!b.c.length) yield; for (let i = 0; i < n; i++) yield* this.correr(j, b.c, dentro); if (!dentro) j.bloque = b; continue; }
        case "vuelta": yield* this.correr(j, AUTO, true); continue;
        case "var": j.vars[b.v] = this.valor(j, b.n); yield; continue;
        case "sumar": j.vars[b.v] = (j.vars[b.v] || 0) + this.valor(j, b.n); yield; continue;
        case "cuenta": { const p = this.valor(j, b.s), q = this.valor(j, b.n); j.vars[b.v] = b.op === "+" ? p + q : b.op === "-" ? p - q : b.op === "*" ? p * q : q ? p / q : 0; yield; continue; }
      }
      this.hacer(j, b); yield;
    }
  }
  hacer(j, b) {
    if (b.a === "abrir") { if (!j.puerta) this.avisar("abrir", { j: j.id }); j.puerta = 1; j.sono = false; j.tarda = 0.4; if (j.v > 1) this.fallar(j, "abrio", b); }
    else if (b.a === "cerrar") { if (j.puerta) this.avisar("cerrar", { j: j.id }); j.puerta = 0; }
    else if (b.a === "timbre") { j.timbre = 0.8; j.sono = true; this.avisar("timbre", { j: j.id }); }
    else if (b.a === "luces") { if (!!j.luz !== !!b.n) this.avisar(b.n ? "luces" : "apaga", { j: j.id }); j.luz = b.n ? 1 : 0; }
    else if (b.a === "motor" || b.a === "cambiar") {
      const n = this.valor(j, b.n), antes = j.meta; j.meta = Math.max(0, Math.min(100, b.a === "motor" ? n : j.meta + n)); if (j.meta > antes) this.avisar("motor", { j: j.id });
      if (j.meta > 0 && j.puerta) this.fallar(j, "arranco", b); else if (antes === 0 && j.meta > 0) { j.callado = !j.sono; if (j.v < 1) j.prende++; }
    }
  }
  /* El seguro para todo antes de un accidente: nadie se lastima, pero se asustan y hay que revisar la máquina */
  fallar(j, que, b) { j.falla = { que, b, queda: CAR.arreglo }; j.meta = 0; j.luz = 0; for (const p of j.asientos) if (p) { p.susto = true; p.dio = true; } this.caja -= CAR.multa; this.rep = Math.max(0, this.rep - 6); this.avisar("falla", { j: j.id }); }
  carrusel(j) {
    j.timbre = Math.max(0, j.timbre - DT);
    if (j.falla) { j.falla.queda -= DT; if (j.falla.queda <= 0) { j.falla = null; this.arrancar(j); j.puerta = 0; } } else j.hilo.next();
    const paso = (j.falla ? 220 : CAR.rampa) * DT; j.v = j.v < j.meta ? Math.min(j.meta, j.v + paso) : Math.max(j.meta, j.v - paso);
    const giro = j.v * CAR.vuelta * (j.rapido ? 1.3 : 1) * DT; j.ang = (j.ang + giro * Math.PI * 2) % (Math.PI * 2); j.vueltas = j.v < 0.5 && j.puerta ? 0 : j.vueltas + giro;
    j.hist.push(j.v); if (j.hist.length > 400) j.hist.shift(); const hace1 = j.hist[Math.max(0, j.hist.length - 21)], salto = j.hist.length > 20 ? Math.abs(j.v - hace1) : 0, brusco = !j.falla && salto > (j.rapido ? CAR.bruscoRapido : CAR.brusco) + 0.01; j.brusco = brusco;
    for (const p of j.asientos) if (p && giro) { p.vu += giro; p.max = Math.max(p.max, j.v); if (p.vu > 0.4) p.dio = true; if (brusco && !p.brusco) p.brusco = true; if (j.v > GENTE[p.t].top) p.mareo += CAR.mareo * DT; if (j.luz && j.v > 20) p.luz = true; }
    /* Subir y bajar, de uno en uno, con la puerta abierta y la máquina quieta */
    if (j.puerta && j.v < 1) { j.tarda -= DT; if (j.tarda <= 0) { const i = j.asientos.findIndex((p) => p && p.dio); if (i >= 0) { this.bajar(j, i); j.tarda = CAR.baja; } else { const k = j.asientos.indexOf(null), p = j.fila[0]; if (k >= 0 && p && p.st === "fila" && !p.ruta.length) { j.fila.shift(); Object.assign(p, { st: "monta", asiento: k, desde: this.t, vu: 0, max: 0, mareo: 0, brusco: false, dio: false, susto: false, luz: false }); j.asientos[k] = p; this.acomodar(j); this.avisar("sube", { j: j.id }); j.tarda = CAR.sube; } else j.tarda = 0; } } }
  }
  juzgar(p) { const g = GENTE[p.t]; if (p.susto) return ["asustado", "susto"]; if (p.brusco) return ["mareado", "brusco"]; if (p.mareo >= 0.5) return ["mareado", "rapido"]; if (p.vu < CAR.vueltas - 0.01) return ["aburrido", "pocas"]; if (p.max < g.min) return ["aburrido", "lento"]; return ["contento", ""]; }
  bajar(j, i) {
    const p = j.asientos[i], [a, por] = this.juzgar(p), q = puerta(j.lug, 1); j.asientos[i] = null; j.cuenta[a]++; this.cuenta[a]++; this.cuenta.salen++; if (p.vu >= 1 && !p.susto) this.cuenta.dieron++; if (por) { this.causas[por] = this.causas[por] || { n: 0, t: p.t, vu: p.vu, max: p.max }; this.causas[por].n++; }
    const plata = PAGA[a] + (a === "contento" && p.luz && this.noche() > 0.5 ? 1 : 0); this.caja += plata; j.gana += plata; this.rep = Math.max(0, Math.min(100, this.rep + { contento: 0.9, aburrido: -0.5, mareado: -1.5, asustado: -2 }[a]));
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
      if (p.ruta.length) { const q = p.ruta[0], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), v = (p.st === "fila" ? 2.2 : 3.4) * DT; if (d <= v) { p.x = q.x; p.z = q.z; p.ruta.shift(); } else { p.x += (dx / d) * v; p.z += (dz / d) * v; p.dir = Math.atan2(dx, dz); } p.anda = true; if (p.ruta.length) continue; } else p.anda = false;
      if (p.st === "llega") { p.st = "fila"; p.dir = Math.PI; }
      else if (p.st === "fila") { p.dir = Math.PI; if (this.parque && (p.espera += DT) > aguanta) { const j = p.j; j.fila.splice(j.fila.indexOf(p), 1); this.acomodar(j); j.fueron++; this.cuenta.fueron++; this.rep = Math.max(0, this.rep - 1); p.animo = "cansado"; p.desde = this.t; this.avisar("cansado", { j: j.id }); this.irse(p); } }
      else if (p.st === "dulce") { p.st = "come"; p.desde2 = this.t; this.caja += 2; this.cuenta.dulces++; p.dulce = true; this.avisar("dulce", { x: p.x, z: p.z, plata: 2 }); }
      else if (p.st === "come") { if (this.t - p.desde2 > 2) this.irse(p); }
      else if (p.st === "mira") { p.st = "come"; p.desde2 = this.t; p.desde = this.t; }
      else if (p.st === "sale") p.fuera = true;
    }
    if (this.gente.some((p) => p.fuera)) this.gente = this.gente.filter((p) => !p.fuera);
    for (const j of this.juegos) this.carrusel(j);
  }
}
/* Un turno completo de «Mi parque», sin pantalla */
export const armar = (P) => ({ parque: true, juegos: P.cosas.filter((c) => TIENDA[c.t].juego).map((c) => ({ id: c.id, t: c.t, l: c.l, prog: c.prog, pub: c.pub, rapido: c.rapido })), cosas: P.cosas });

/* Por qué falló, en palabras de alumno */
export const FALLAS = { arranco: "El motor arrancó con la puerta abierta y el seguro paró todo. Cierra la puerta antes de prenderlo.", abrio: "La puerta se abrió cuando el carrusel todavía giraba y el seguro paró todo. Frena, espera un momento y después abre." };
const n1 = (n) => n.toLocaleString("es-EC", { maximumFractionDigits: 1 });
export const CAUSAS = {
  brusco: () => "Bajaron mareados: la velocidad cambió más de 25 en un segundo. Hazlo de a poco, con una espera entre cada cambio.",
  rapido: (c) => `Bajaron mareados: llegó a ${n1(c.max)} y ${GENTE[c.t].los} aguantan hasta ${GENTE[c.t].top}.`,
  pocas: (c) => `Se aburrieron: dieron ${n1(Math.floor(c.vu * 10) / 10)} vueltas y quieren 3. Deja que gire más tiempo.`,
  lento: (c) => `Se aburrieron: llegó a ${n1(c.max)} y ${GENTE[c.t].los} quieren por lo menos ${GENTE[c.t].min}.`,
  susto: () => FALLAS.arranco,
};
/* Cómo va un ejercicio: null mientras sigue, o { bien, txt } */
export function evaluar(e, s) {
  const m = e.meta, j = s.juegos[0], c = s.cuenta;
  if (j.falla) return { bien: false, txt: FALLAS[j.falla.que], b: j.falla.b };
  if (m.bloques && contar(j.prog) > m.bloques) return { bien: false, txt: `Usaste ${contar(j.prog)} bloques y el máximo es ${m.bloques}. Busca lo que se repite.` };
  if (m.timbre && j.callado) return { bien: false, txt: "El carrusel arrancó sin avisar. Toca el timbre después de cerrar la puerta y antes de prender el motor.", b: j.bloque };
  if (m.luces && j.v > 30 && !j.luz) return { bien: false, txt: "Está girando a oscuras. Prende las luces antes de que tome velocidad.", b: j.bloque };
  if (m.luces && j.puerta && j.luz) return { bien: false, txt: "Las luces siguen prendidas con la puerta abierta. Apágalas antes de abrir.", b: j.bloque };
  if (m.contento) for (const q of ["brusco", "rapido", "lento", "pocas"]) if (s.causas[q]) return { bien: false, txt: CAUSAS[q](s.causas[q]) };
  if ((m.contento && c.contento >= m.contento) || (m.dieron && c.dieron >= m.dieron)) return { bien: true };
  if (s.t >= m.s) return { bien: false, txt: m.contento ? `Se acabó el tiempo: ${c.contento} de ${m.contento} salieron contentos.` : c.salen && !c.dieron ? "Bajaron sin dar ni una vuelta completa. Deja que gire más tiempo." : `Se acabó el tiempo: ${c.dieron} de ${m.dieron} personas dieron su vuelta.` };
  return null;
}
export const llevan = (e, s) => (e.meta.contento ? s.cuenta.contento : s.cuenta.dieron);

/* De bloques a Arduino */
const esc = (n) => (typeof n === "string" ? n : String(n));
export const PINES = ["#include <Servo.h>", "Servo puerta;              // pin 9", "const int MOTOR = 5;       // PWM", "const int TIMBRE = 8;", "const int LUCES = 7;", "int velocidad = 0;", "int x = 0, y = 0, n = 0;"];
export function codigo(l) {
  const L = [...PINES, "", "// velocidad de 0 a 100; el motor recibe de 0 a 255", "void motor(int v) {", "  velocidad = constrain(v, 0, 100);", "  analogWrite(MOTOR, map(velocidad, 0, 100, 0, 255));", "}", "", "void setup() {", "  puerta.attach(9);", "  pinMode(MOTOR, OUTPUT);", "  pinMode(TIMBRE, OUTPUT);", "  pinMode(LUCES, OUTPUT);", "}", "", "void loop() {"]; let k = 0;
  const f = (l2, h) => { const s = "  ".repeat(h); for (const b of l2) switch (b.a) {
    case "abrir": L.push(s + "puerta.write(90);   // abrir"); break; case "cerrar": L.push(s + "puerta.write(0);    // cerrar"); break;
    case "motor": L.push(`${s}motor(${esc(b.n)});`); break; case "cambiar": L.push(`${s}motor(velocidad ${typeof b.n === "number" && b.n < 0 ? "- " + -b.n : "+ " + esc(b.n)});`); break;
    case "timbre": L.push(s + "tone(TIMBRE, 880, 400);"); break; case "luces": L.push(`${s}digitalWrite(LUCES, ${b.n ? "HIGH" : "LOW"});`); break;
    case "esperar": L.push(typeof b.s === "string" ? `${s}delay(${b.s} * 1000);` : `${s}delay(${Math.round(b.s * 1000)});`); break;
    case "var": L.push(`${s}${b.v} = ${esc(b.n)};`); break; case "sumar": L.push(`${s}${b.v} = ${b.v} + ${esc(b.n)};`); break; case "cuenta": L.push(`${s}${b.v} = ${esc(b.s)} ${b.op} ${esc(b.n)};`); break;
    case "vuelta": L.push(s + "funcionCompleta();   // ya viene hecha"); break;
    case "repetir": { const v = ["i", "j", "k", "m"][k % 4]; k++; L.push(`${s}for (int ${v} = 0; ${v} < ${esc(b.n)}; ${v}++) {`); f(b.c, h + 1); L.push(s + "}"); k--; break; }
  } }; f(l, 1); L.push("}"); return L;
}
