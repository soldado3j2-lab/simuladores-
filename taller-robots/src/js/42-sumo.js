"use strict";
/* Sumo: dos robots que se empujan en un tablero redondo. Igual que en las carreras, paso fijo y nada al azar: el mismo combate siempre termina igual.
   Aquí el robot también resbala de lado, así que su velocidad es (vx, vy) en m/s; las posiciones van en centímetros.
   Cuentan el peso, el agarre, la fuerza, por dónde se golpea y la pieza de adelante. */
const RONDA_MAX = 60, TRABADO = 5, ENGANCHE = 10, PISO = 0.65, LADO = 0.5, ROZA = 0.2, /* tablero liso: agarra menos que la mesa; de lado las ruedas sostienen la mitad; roce entre robots */ RONDAS = 5, GANA_RONDAS = 2;
/* Lo que hace cada pieza de adelante cuando el robot empuja de frente. levanta: parte del peso que el rival pierde */
const FRENTE = { pala: { levanta: 0.28 }, montacargas: { levanta: 0.5, tarda: 0.35, centro: 4 }, pinza: { agarra: 1.6, descansa: 0.8, centro: 5 }, parachoques: { protege: true }, nada: {} };
/* Salidas de cada ronda [x, y, ángulo] del primer robot; el segundo sale al otro lado, igual y al revés */
const SALIDAS_S = [[0, -23, 0], [-23, 0, Math.PI], [-26, 0, 0], [0, 23, 0], [-24, 0, 0.9]];

class Luchador {
  constructor(r, pista, [x, y, a]) {
    this.r = r; this.p = pista; this.f = fichaDe(r); this.cto = cableado(r); this.sen = sensoresDe(r).map((s) => ({ ...s, ve: 0 })); Object.assign(this, { x, y, a, vx: 0, vy: 0, v: 0, w: 0, gi: 0, gd: 0, t: 0, n: 0, punta: 0, ui: 0, ud: 0, fin: "", motivo: "", rec: 0, z: 0, lev: 0, carga: 0, toca: 0, agarre: 0, cansa: 0, choco: false, dist: 200 });
    /* Lo que choca: un rectángulo con el chasis, las ruedas y la pieza de adelante */
    const m = medidas(r), h = r.avance > m.xf - 1 && r.avance < m.xf + 1.4 ? r.avance + 1 : m.xf, sale = { pala: 0.3, parachoques: 1.9, montacargas: 3, pinza: 5.4, nada: 0 }[r.herramienta];
    this.x0 = m.xr; this.x1 = r.herramienta === "nada" ? m.xf : h + sale; this.h = Math.max(m.via / 2 + m.aw / 2, ...m.H.map((q) => q[1])); this.ojo = m.xf - 0.5; this.F = FRENTE[r.herramienta]; this.rival = null;
    this.ojos = ojosEn(r).map((o) => ({ ...o, ve: 0 })); this.leerSensores(); this.ard = new Arduino(programaDe(r), (pin) => this.lee(pin), (p) => this.mide(p));
  }
  get avance() { return 0; }
  get medio() { const k = (this.x0 + this.x1) / 2; return [this.x + Math.cos(this.a) * k, this.y + Math.sin(this.a) * k]; }
  /* Distancia al rival: cinco rayos en un cono de 26 grados, desde la cara */
  ver(k = this.ojo, y = 0, gira = 0, cono = [-0.22, -0.11, 0, 0.11, 0.22]) {
    const o = this.rival; if (!o) return 200; const c = Math.cos(this.a), s = Math.sin(this.a), px = this.x + c * k - s * y, py = this.y + s * k + c * y, C = Math.cos(o.a), S = Math.sin(o.a), qx = (px - o.x) * C + (py - o.y) * S, qy = -(px - o.x) * S + (py - o.y) * C; let m = 200;
    for (const g of cono) { const b = this.a + gira + g - o.a, dx = Math.cos(b), dy = Math.sin(b); let t0 = 0, t1 = 200; for (const [q, d, lo, hi] of [[qx, dx, o.x0, o.x1], [qy, dy, -o.h, o.h]]) { if (Math.abs(d) < 1e-9) { if (q < lo || q > hi) t0 = 1e9; continue; } const u = (lo - q) / d, v = (hi - q) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t0 <= t1) m = Math.min(m, t0); }
    return Math.max(2, Math.floor(m));
  }
  verOjos() { for (const o of this.ojos) o.ve = this.ver(o.x, o.y, o.a, CONO_IR) < this.r.alcance ? 1 : 0; }
  mide(p) { return this.cto.mide(p) ? this.ver() : 200; }
  /* Motores, roce con el piso y agarre de lado: todo limitado por el peso que apoyan las ruedas */
  mueve(h) {
    const f = this.f; this.n++; this.t = this.n * h; this.leerSensores(); this.dist = this.cto.us ? this.ver() : 200; if (this.cto.ard) this.ard.hasta(this.t * 1e6);
    const c = Math.cos(this.a), s = Math.sin(this.a); let v = this.vx * c + this.vy * s, u = -this.vx * s + this.vy * c, w = this.w;
    const N = f.masa * G * (1 - this.lev) + this.carga, agarre = f.agarre * PISO, tope = (agarre * f.traccion * N) / 2, vi = v - (w * f.via) / 2, vd = v + (w * f.via) / 2, lim = (x, m) => Math.max(-m, Math.min(m, x));
    /* Con el motor apagado, los engranajes frenan la rueda */
    const F = (o, q) => lim((f.par * (o - q / f.vmax)) / f.radio - (Math.abs(o) < 0.05 ? lim((q * f.masa) / (2 * h), (f.par * 0.5) / f.radio) : 0), tope);
    const Fi = F((this.ui = this.cto.motor("i", this.ard.pwm)), vi), Fd = F((this.ud = this.cto.motor("d", this.ard.pwm)), vd);
    /* El roce de una rueda se reparte: si ya lo gasta en avanzar o patina, sostiene poco de lado */
    const usa = (Math.abs(Fi) + Math.abs(Fd)) / (2 * tope + 1e-9), queda = Math.max(0.35, Math.sqrt(Math.max(0, 1 - usa * usa)));
    v += ((Fi + Fd) / f.masa) * h; w += (((Fd - Fi) * f.via) / 2 / f.inercia) * h; w -= w * f.freno * h; w -= lim(w, ((agarre * N * 0.004) / f.inercia) * h);
    v -= lim(v, f.roce * (1 - this.lev) * h); u -= lim(u, ((agarre * LADO * N * queda) / f.masa) * h);
    this.v = v; this.w = w; this.vx = v * c - u * s; this.vy = v * s + u * c; this.gi += (vi / f.radio) * h; this.gd += (vd / f.radio) * h; if (v > this.punta) this.punta = v;
  }
  corre(h) { const dx = this.vx * h * 100, dy = this.vy * h * 100; this.x += dx; this.y += dy; this.a += this.w * h; this.rec += Math.hypot(dx, dy); }
}
Luchador.prototype.leerSensores = Corredor.prototype.leerSensores; Luchador.prototype.lee = Corredor.prototype.lee;

class Combate {
  /* robots: uno (práctica) o dos. modo: solo, buscar, empujar o combate */
  constructor(robots, modo = "combate") {
    this.modo = modo; this.p = pistaLista({ solo: "s_borde", buscar: "s_buscar", empujar: "s_empujar", combate: "s_combate" }[modo]); this.R = modo === "combate" ? robots : modo === "solo" ? [robots[0]] : [robots[0], QUIETO_S]; this.ronda = 0; this.puntos = [0, 0]; this.hist = []; this.gana = null; this.nueva();
  }
  nueva() {
    const [x, y, a] = SALIDAS_S[this.ronda % SALIDAS_S.length], S = { solo: [[0, 0, 0.6]], buscar: [[-22, -12, Math.PI], [22, 20, 0.4]], empujar: [[-28, -10, 2.4], [8, 16, 2]], combate: [[x, y, a], [-x, -y, a + Math.PI]] }[this.modo];
    this.ronda++; this.t = 0; this.n = 0; this.fin = ""; this.quietos = 0; this.pega = 0; this.L = this.R.map((r, i) => new Luchador(r, this.p, S[i])); if (this.L[1]) { this.L[0].rival = this.L[1]; this.L[1].rival = this.L[0]; } this.ref = this.L.map((q) => [q.x, q.y]);
  }
  paso() {
    if (this.fin) return; const h = PASO; this.n++; this.t = this.n * h; for (const q of this.L) q.mueve(h); if (this.L[1]) this.choque(h); for (const q of this.L) q.corre(h); this.juzga(h);
  }
  /* Rectángulo contra rectángulo: busca el eje donde menos se meten y reparte el empujón en los puntos que se tocan */
  choque(h) {
    const [A, B] = this.L, caja = (q) => { const c = Math.cos(q.a), s = Math.sin(q.a), k = (q.x0 + q.x1) / 2, l = (q.x1 - q.x0) / 2; return { q, c, s, cx: q.x + c * k, cy: q.y + s * k, l, h: q.h, V: [[q.x1, q.h], [q.x1, -q.h], [q.x0, -q.h], [q.x0, q.h]].map(([u, v]) => [q.x + c * u - s * v, q.y + s * u + c * v]) }; }, a = caja(A), b = caja(B), dx = b.cx - a.cx, dy = b.cy - a.cy;
    let mete = 1e9, nx = 0, ny = 0; for (const [ex, ey] of [[a.c, a.s], [-a.s, a.c], [b.c, b.s], [-b.s, b.c]]) { const r = (o) => o.l * Math.abs(o.c * ex + o.s * ey) + o.h * Math.abs(-o.s * ex + o.c * ey), d = dx * ex + dy * ey, m = r(a) + r(b) - Math.abs(d); if (m < mete - 1e-9) { mete = m; const g = d < 0 ? -1 : 1; nx = ex * g; ny = ey * g; } }
    A.lev = B.lev = A.carga = B.carga = 0; if (mete > 0) { this.pega += h; this.suelto = 0; } else if ((this.suelto += h) > 0.5) this.pega = 0;
    if (mete <= 0) { for (const q of this.L) { q.toca = 0; q.agarre = 0; if (q.cansa > 0) q.cansa -= h; } return; }
    const local = (o, x, y) => [(x - o.q.x) * o.c + (y - o.q.y) * o.s, -(x - o.q.x) * o.s + (y - o.q.y) * o.c], dentro = (o, [x, y]) => { const [u, v] = local(o, x, y); return u >= o.q.x0 - 0.15 && u <= o.q.x1 + 0.15 && Math.abs(v) <= o.h + 0.15; };
    let P = a.V.filter((v) => dentro(b, v)).concat(b.V.filter((v) => dentro(a, v))); if (!P.length) P = [[(a.cx + b.cx) / 2, (a.cy + b.cy) / 2]]; A.choco = B.choco = true;
    /* Quién empuja de frente y con qué */
    const mx = P.reduce((s, p) => s + p[0], 0) / P.length, my = P.reduce((s, p) => s + p[1], 0) / P.length, frente = (o, g) => { const [u, v] = local(o, mx, my); return (o.c * nx + o.s * ny) * g > 0.7 && u > o.q.x1 - 3 ? Math.abs(v) : -1; }, fa = frente(a, 1), fb = frente(b, -1);
    let pega = 0; for (const [q, o, fq, fo] of [[A, B, fa, fb], [B, A, fb, fa]]) {
      const T = q.F, centrado = fq >= 0 && (T.centro == null || fq <= T.centro), cubre = fo >= 0 && (o.F.protege || o.F.levanta === FRENTE.pala.levanta); q.toca = centrado ? q.toca + h : 0;
      if (T.levanta && centrado && !cubre) { const k = T.tarda ? Math.max(0, Math.min(1, (q.toca - T.tarda) / 0.4)) : 1; o.lev = T.levanta * k; q.carga = o.f.masa * G * o.lev * 0.8; }
      if (T.agarra) { if (q.cansa > 0) q.cansa -= h; else if (centrado || q.agarre > 0) { /* ya cerrada, sostiene aunque el rival se corra */ q.agarre += h; pega = 1; if (q.agarre > T.agarra) { q.agarre = 0; q.cansa = T.descansa; } } }
    }
    const ia = 1 / A.f.masa, ib = 1 / B.f.masa, ja = 1 / A.f.inercia, jb = 1 / B.f.inercia, tx = -ny, ty = nx, roza = pega ? 1.5 : ROZA, tira = pega ? 2.5 * h : 0; /* tira: cuánto jala la pinza (2,5 N) */
    const Q = P.map(([x, y]) => { const ax = (x - A.x) / 100, ay = (y - A.y) / 100, bx = (x - B.x) / 100, by = (y - B.y) / 100, k = (ex, ey) => 1 / (ia + ib + ja * (ax * ey - ay * ex) ** 2 + jb * (bx * ey - by * ex) ** 2); return { ax, ay, bx, by, kn: k(nx, ny), kt: k(tx, ty), jn: 0, jt: 0 }; });
    const da = (q, ex, ey, j) => { A.vx -= ex * j * ia; A.vy -= ey * j * ia; A.w -= (q.ax * ey - q.ay * ex) * j * ja; B.vx += ex * j * ib; B.vy += ey * j * ib; B.w += (q.bx * ey - q.by * ex) * j * jb; }, rel = (q, ex, ey) => (B.vx - B.w * q.by - A.vx + A.w * q.ay) * ex + (B.vy + B.w * q.bx - A.vy - A.w * q.ax) * ey;
    for (let k = 0; k < 10; k++) for (const q of Q) {
      let j = Math.max(-tira, q.jn - rel(q, nx, ny) * q.kn); da(q, nx, ny, j - q.jn); q.jn = j;
      const m = roza * Math.max(q.jn, tira); j = Math.max(-m, Math.min(m, q.jt - rel(q, tx, ty) * q.kt)); da(q, tx, ty, j - q.jt); q.jt = j;
    }
    if (pega) { /* las dos garras sujetan también contra el giro, con un límite (0,3 N·m) */ const g = Math.max(-0.3 * h, Math.min(0.3 * h, (B.w - A.w) / (ja + jb))); A.w += g * ja; B.w -= g * jb; }
    const c = (Math.max(0, mete - 0.05) * 0.35) / (ia + ib); A.x -= nx * c * ia; A.y -= ny * c * ia; B.x += nx * c * ib; B.y += ny * c * ib;
  }
  juzga(h) {
    const L = this.L, fuera = L.map((q) => { const [x, y] = q.medio; return x * x + y * y > SUMO_R * SUMO_R; }), y = L[0], fin = (f, m, g) => { this.fin = f; this.ganador = g; L.forEach((q, i) => { q.fin = this.modo === "combate" ? (g === i ? "llego" : "fuera") : f; q.motivo = m; }); };
    if (this.modo !== "combate") {
      if (fuera[0]) return fin("fuera", "Tu robot se salió del tablero. ¿Qué hace cuando un sensor ve blanco?");
      if (this.modo === "solo") { if (this.t >= 15) y.rec >= 200 ? fin("llego", "") : fin("quieto", `Se quedó adentro, pero casi no se movió: recorrió ${Math.round(y.rec)} de 200 cm.`); return; }
      if (this.modo === "buscar" ? y.choco : fuera[1]) return fin("llego", ""); if (this.t >= 25) fin("tiempo", this.modo === "buscar" ? "No encontró al rival en 25 segundos. Mira la distancia en vivo mientras gira." : y.choco ? "Lo tocó, pero no logró sacarlo. ¿Le falta fuerza, agarre o seguir empujando?" : "No llegó hasta el rival en 25 segundos."); return;
    }
    if (fuera[0] || fuera[1]) return this.anota(fuera[0] && fuera[1] ? -1 : fuera[0] ? 1 : 0, fuera[0] && fuera[1] ? "Los dos salieron al mismo tiempo." : null, fin);
    /* Nadie se mueve: no hace falta esperar el minuto completo */
    if (L.every((q, i) => Math.hypot(q.x - this.ref[i][0], q.y - this.ref[i][1]) < 1.5)) this.quietos += h; else { this.quietos = 0; this.ref = L.map((q) => [q.x, q.y]); }
    if (this.quietos > TRABADO) this.anota(-1, "Quedaron trabados.", fin); else if (this.pega > ENGANCHE) this.anota(-1, "Pasaron 10 segundos enganchados y nadie salió.", fin); else if (this.t >= RONDA_MAX) this.anota(-1, "Se acabó el minuto.", fin);
  }
  anota(g, m, fin) {
    if (g >= 0) { this.puntos[g]++; const o = this.L[1 - g]; m = o.choco ? `${this.R[1 - g].nombre} salió empujado.` : `${this.R[1 - g].nombre} se salió solo.`; } fin(g < 0 ? "empate" : "fuera", m, g); this.hist.push({ g, m, t: this.t });
    if (this.puntos.some((x) => x >= GANA_RONDAS) || this.ronda >= RONDAS) this.gana = this.puntos[0] === this.puntos[1] ? -1 : this.puntos[0] > this.puntos[1] ? 0 : 1;
  }
}
/* Combate completo sin pantalla */
function pelear(a, b) { const c = new Combate([limpiarRobot(a), limpiarRobot(b)]); for (;;) { while (!c.fin) c.paso(); if (c.gana !== null) return c; c.nueva(); } }

/* El muñeco de las prácticas: no tiene cables ni programa */
const QUIETO_S = limpiarRobot({ nombre: "Quieto", color: "#F2F2EE", color2: "#2B2F3A", chasis: "largo", ruedas: "medianas", motores: "medios", bateria: "pilas", cara: "gato", sensores: 1, avance: 9, prog: { loop: [] }, cables: [] });
/* Rivales de sumo: cada uno con una estrategia distinta */
const bRetro = (d, s = 0.35, g = 0.3) => [...bMover(-220, -220), ...bEspera(s), ...bMover(200 * d, -200 * d), ...bEspera(g)], bBorde = (no, s, g) => bSi(bBlanco(2), bRetro(1, s, g), [bSi(bBlanco(3), bRetro(-1, s, g), no)]);
const RIVALES_S = [
  { nombre: "Tortuga", que: "Espera girando despacio y solo empuja lo que tiene cerca", color: "#23A455", color2: "#8A6A4A", chasis: "ancho", ruedas: "anchas", motores: "medios", bateria: "pilas", apoyo: "patin", controlador: "l293", cara: "sapo", herramienta: "parachoques", sensores: 2, dist: 1, separacion: 7, avance: 11, prog: { loop: [bBorde([bSi(bCerca(35), bMover(170, 170), bMover(110, -110))])] } },
  { nombre: "Avispa", que: "Liviana y muy rápida: embiste de lejos", color: "#F5C518", color2: "#2B2F3A", chasis: "compacto", ruedas: "chicas", motores: "rapidos", bateria: "litio", apoyo: "bola", controlador: "l293", cara: "antenas", sensores: 2, dist: 1, separacion: 6, avance: 9, prog: { loop: [bBorde([bSi(bCerca(90), bMover(230, 230), bMover(200, -200))])] } },
  { nombre: "Cangrejo", que: "Agarra con su pinza y recuerda de qué lado vio al rival", color: "#D7262B", color2: "#F2F2EE", chasis: "redondo", ruedas: "anchas", motores: "fuertes", bateria: "pilas", apoyo: "bola", controlador: "l298", cara: "cuernos", herramienta: "pinza", sensores: 2, dist: 1, separacion: 6, avance: 10, prog: { setup: [{ type: "set", name: "visto", v: bNum(0) }], loop: [bBorde([bSi(bCerca(65), [...bMover(210, 210), { type: "set", name: "visto", v: bNum(1) }], [bSi({ l: { k: "var", name: "visto" }, op: "==", r: bNum(1) }, [...bMover(255, 90), ...bEspera(0.12), { type: "set", name: "visto", v: bNum(0) }], bMover(-170, 170))])])] } },
  { nombre: "Toro", que: "Pesado, con cuatro motores y pala: si te encuentra, te saca", color: "#8A4FD6", color2: "#E08A00", chasis: "cuatro", ruedas: "medianas", motores: "fuertes", bateria: "nueve", controlador: "l298", cara: "monstruo", herramienta: "pala", sensores: 2, dist: 1, separacion: 7, avance: 11, prog: { loop: [bBorde([bSi(bCerca(75), bMover(255, 255), bMover(170, -170))], 0.4, 0.4)] } },
].map((r) => Object.assign(limpiarRobot({ ...r, color: COLORES.includes(r.color) ? r.color : "#7A3FC2", color2: COLORES.includes(r.color2) ? r.color2 : "#F5C518" }), { que: r.que }));
