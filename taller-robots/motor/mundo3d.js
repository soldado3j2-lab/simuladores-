/* Motor 3D propio: liviano, sin librerías y sin internet. Dibuja un mundo descrito solo con datos.
   Cada objeto: { f: forma, p: [x,y,z] (centro de la base), t: [ancho,fondo,alto], c: color,
                  rz: giro, id: para encender, ce: color encendido, luz: tamaño del halo, g: grupo que se mueve, sin: no da sombra,
                  a: opacidad (acrílico o vidrio, 0 a 1), tex: textura («pasto», «madera», «asfalto», «solar», «tapete», «aluminio»),
                  br: brillo (0 a 1), pts: puntos de un cable (f: «cable»), eje: «x» o «y» para cilindros acostados }
   Desde el 30-nov-2026 dibuja con WebGL2 (el mismo motor de Vista3D y de las maquetas del paquete visual): tono ACES,
   sombras suaves con mapa de sombras y PCF 3×3, transparencia de acrílico y vidrio, texturas de lienzo hechas en el momento.
   Si el computador no tiene WebGL2, usa el motor WebGL1 de antes (crear1) con la misma API. */
const Mundo3D = (() => {
  const hex = (c) => { const n = parseInt(String(c).slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
  const V = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nor: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
  /* ---------- Formas: devuelven triángulos con normal ---------- */
  function Malla() { const m = { v: [], n: [] }; m.tri = (a, b, c, na, nb, nc) => { const f = V.nor(V.cruz(V.sub(b, a), V.sub(c, a))); m.v.push(...a, ...b, ...c); m.n.push(...(na || f), ...(nb || f), ...(nc || f)); }; m.cuad = (a, b, c, d) => { m.tri(a, b, c); m.tri(a, c, d); }; return m; }
  /* Caja con el borde de arriba biselado (como Geo.box con sub=1 del motor de las diapositivas) */
  function caja(w, d, h, abajo) {
    const m = Malla(), x = w / 2, y = d / 2, b = Math.min(0.7, w * 0.12, d * 0.12, h * 0.3), s = h - b, X = x - b, Y = y - b;
    m.cuad([-x, -y, 0], [x, -y, 0], [x, -y, s], [-x, -y, s]); m.cuad([x, -y, 0], [x, y, 0], [x, y, s], [x, -y, s]); m.cuad([x, y, 0], [-x, y, 0], [-x, y, s], [x, y, s]); m.cuad([-x, y, 0], [-x, -y, 0], [-x, -y, s], [-x, y, s]);
    m.cuad([-x, -y, s], [x, -y, s], [X, -Y, h], [-X, -Y, h]); m.cuad([x, -y, s], [x, y, s], [X, Y, h], [X, -Y, h]); m.cuad([x, y, s], [-x, y, s], [-X, Y, h], [X, Y, h]); m.cuad([-x, y, s], [-x, -y, s], [-X, -Y, h], [-X, Y, h]);
    m.cuad([-X, -Y, h], [X, -Y, h], [X, Y, h], [-X, Y, h]); if (abajo) m.cuad([-x, y, 0], [x, y, 0], [x, -y, 0], [-x, -y, 0]);
    return m;
  }
  function cilindro(r, r2, h, abajo, n = 14, surco = 0) {
    const m = Malla(), R = (i, ra) => ra * (surco && i % 2 ? 1 - surco : 1), P = (i, ra, z) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * R(i, ra), Math.sin(a) * R(i, ra), z]; }, N = (i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a), Math.sin(a), (r - r2) / Math.max(h, 0.01)]; };
    for (let i = 0; i < n; i++) { const a = P(i, r, 0), b = P(i + 1, r, 0), c = P(i + 1, r2, h), d = P(i, r2, h), na = V.nor(N(i)), nb = V.nor(N(i + 1)); m.tri(a, b, c, na, nb, nb); m.tri(a, c, d, na, nb, na); if (r2 > 0.01) m.tri([0, 0, h], d, c); if (abajo) m.tri([0, 0, 0], b, a); }
    return m;
  }
  function esfera(r, h) {
    const m = Malla(), n = 12, k = 7, P = (i, j) => { const a = (i / n) * Math.PI * 2, b = (j / k) * Math.PI - Math.PI / 2; return [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)]; }, E = (u) => [u[0] * r, u[1] * r, (u[2] + 1) * (h / 2)];
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); m.tri(E(a), E(b), E(c), a, b, c); m.tri(E(a), E(c), E(d), a, c, d); }
    return m;
  }
  function techo(w, d, h) { const m = Malla(), x = w / 2, y = d / 2; m.cuad([-x, -y, 0], [x, -y, 0], [x, 0, h], [-x, 0, h]); m.cuad([x, y, 0], [-x, y, 0], [-x, 0, h], [x, 0, h]); m.tri([x, -y, 0], [x, y, 0], [x, 0, h]); m.tri([-x, y, 0], [-x, -y, 0], [-x, 0, h]); return m; }
  /* Cable: un tubo que sigue una curva de Bézier (4 puntos) o una línea quebrada, con puntos relativos a «p» */
  function cable(pts, r) {
    const m = Malla(), C = [];
    if (pts.length === 4) for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; C.push([0, 1, 2].map((j) => pts.reduce((s, q, z) => s + q[j] * k[z], 0))); }
    else C.push(...pts);
    const n = 6; let prev = null;
    for (let i = 0; i < C.length; i++) {
      const tng = V.nor(V.sub(C[Math.min(i + 1, C.length - 1)], C[Math.max(i - 1, 0)])), ref = Math.abs(tng[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a = V.nor(V.cruz(tng, ref)), b = V.cruz(tng, a);
      const anillo = Array.from({ length: n }, (_, j) => { const q = (j / n) * Math.PI * 2, nn = [a[0] * Math.cos(q) + b[0] * Math.sin(q), a[1] * Math.cos(q) + b[1] * Math.sin(q), a[2] * Math.cos(q) + b[2] * Math.sin(q)]; return { p: [C[i][0] + nn[0] * r, C[i][1] + nn[1] * r, C[i][2] + nn[2] * r], n: nn }; });
      if (prev) for (let j = 0; j < n; j++) { const A = prev[j], B = prev[(j + 1) % n], Cc = anillo[(j + 1) % n], D = anillo[j]; m.tri(A.p, B.p, Cc.p, A.n, B.n, Cc.n); m.tri(A.p, Cc.p, D.p, A.n, Cc.n, D.n); }
      prev = anillo;
    }
    return m;
  }
  const formaDe = (o) => { if (o.m) return o.m; const [w, d, h] = o.t, abajo = !!(o.g || o.eje); if (o.f === "cable") return cable(o.pts, (o.r || 1) / 2); if (o.f === "rueda") return cilindro(w / 2, w / 2, h, true, 22, 0.05); if (o.f === "cil") return cilindro(w / 2, (o.r2 == null ? w / 2 : o.r2 / 2), h, abajo); if (o.f === "esfera") return esfera(w / 2, h); if (o.f === "techo") return techo(w, d, h); return caja(w, d, h, abajo); };
  const TEXTURAS = ["pasto", "madera", "asfalto", "solar", "tapete", "aluminio"];
  /* Pasa la forma a su lugar en el mundo o en su grupo. Por vértice: posición, normal, color, brillo y textura (11 números) */
  function volcar(o, dest, cG) {
    const m = formaDe(o), c = hex(o.c), rz = ((o.rz || 0) * Math.PI) / 180, cz = Math.cos(rz), sz = Math.sin(rz), eje = o.eje, h = o.f === "cable" ? 0 : o.t[2], [px, py, pz] = o.p;
    const ax = ((o.rx || 0) * Math.PI) / 180, ay = ((o.ry || 0) * Math.PI) / 180, inc = (q) => { let [x, y, z] = q; if (ax) [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)]; if (ay) [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)]; return [x, y, z]; };
    const r0 = o.t[0] / 2, pon = (v) => { let [x, y, z] = inc(v); if (eje === "x") { [x, y, z] = [z - h / 2, y, -x + r0]; } else if (eje === "y") { [x, y, z] = [x, z - h / 2, -y + r0]; } return [x * cz - y * sz + px - cG[0], x * sz + y * cz + py - cG[1], z + pz - cG[2]]; };
    const giraN = (n) => { let [x, y, z] = inc(n); if (eje === "x") [x, y, z] = [z, y, -x]; else if (eje === "y") [x, y, z] = [x, z, -y]; return [x * cz - y * sz, x * sz + y * cz, z]; };
    const tot = h || 1, br = o.br ?? (o.a != null ? 0.85 : 0.22), tx = o.tex ? TEXTURAS.indexOf(o.tex) : -1;
    for (let i = 0; i < m.v.length; i += 3) { const q = pon([m.v[i], m.v[i + 1], m.v[i + 2]]), n = giraN([m.n[i], m.n[i + 1], m.n[i + 2]]), f = h ? 0.88 + 0.12 * Math.min(1, m.v[i + 2] / tot) : 1; dest.push(q[0], q[1], q[2], n[0], n[1], n[2], c[0] * f, c[1] * f, c[2] * f, br, tx); }
  }
  /* ---------- Matrices ---------- */
  const persp = (fov, as, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };
  const orto = (l, r, b, t, n, f) => [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1];
  const mira = (e, c, u) => { const z = V.nor(V.sub(e, c)), x = V.nor(V.cruz(u, z)), y = V.cruz(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; };
  const mul = (a, b) => { const r = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) r[c * 4 + i] += a[k * 4 + i] * b[c * 4 + k]; return r; };
  const inv = (m) => { const a = m.slice(), b = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; for (let c = 0; c < 4; c++) { let p = c; for (let r = c + 1; r < 4; r++) if (Math.abs(a[c * 4 + r]) > Math.abs(a[c * 4 + p])) p = r; if (p !== c) for (let k = 0; k < 4; k++) { [a[k * 4 + c], a[k * 4 + p]] = [a[k * 4 + p], a[k * 4 + c]]; [b[k * 4 + c], b[k * 4 + p]] = [b[k * 4 + p], b[k * 4 + c]]; } const d = a[c * 4 + c] || 1e-9; for (let k = 0; k < 4; k++) { a[k * 4 + c] /= d; b[k * 4 + c] /= d; } for (let r = 0; r < 4; r++) if (r !== c) { const f = a[c * 4 + r]; if (f) for (let k = 0; k < 4; k++) { a[k * 4 + r] -= f * a[k * 4 + c]; b[k * 4 + r] -= f * b[k * 4 + c]; } } } return b; };
  /* Matriz del grupo; con «o» (un arreglo de 16 que se reutiliza) no asigna memoria: así dibuja cada cuadro sin crear arreglos */
  const modelo = (g, o = new Array(16)) => { const cz = Math.cos(g.rz), sz = Math.sin(g.rz), cy = Math.cos(g.ry), sy = Math.sin(g.ry), cx = Math.cos(g.rx), sx = Math.sin(g.rx), e = g.esc, ez = g.ez, ee = e * ez; /* R = Rz * Ry * Rx, luego escala */
    o[0] = cz * cy * e; o[1] = sz * cy * e; o[2] = -sy * e; o[3] = 0; o[4] = (cz * sy * sx - sz * cx) * e; o[5] = (sz * sy * sx + cz * cx) * e; o[6] = cy * sx * e; o[7] = 0; o[8] = (cz * sy * cx + sz * sx) * ee; o[9] = (sz * sy * cx - cz * sx) * ee; o[10] = cy * cx * ee; o[11] = 0; o[12] = g.x; o[13] = g.y; o[14] = g.z; o[15] = 1; return o; };
  /* Calidad automática: guardado del nivel (0 a 3) de esta PC. Si el almacenamiento está bloqueado o trae algo raro se ignora: el 3D funciona igual, solo que sin recordar. */
  const CLAVE_CAL = "bancoArduino.calidad3d.v1";
  const leerNivel = () => { try { const v = localStorage.getItem(CLAVE_CAL); return /^[0-3]$/.test(v) ? +v : 0; } catch (e) { return 0; /* almacenamiento bloqueado (modo privado, política del colegio): se ignora */ } };
  const guardarNivel = (n) => { try { localStorage.setItem(CLAVE_CAL, String(n)); } catch (e) { /* almacenamiento bloqueado o lleno: se ignora, el nivel vale solo en esta sesión */ } };
  /* Cada escena abre un escalón mejor que lo guardado (3 → 2, 2 → 1, 1 → 0, 0 → 0): un rato lento de otra escena no deja borrosas a las demás para siempre, porque subir pide 10 s de cuadros seguidos y una escena tranquila casi no los da.
     Si la PC de verdad es lenta, el medidor la vuelve a bajar en cerca de un segundo. La usan las maquetas, la ciudad y Vista3D. */
  const nivelInicial = () => Math.max(0, leerNivel() - 1);
  /* Medidor de calidad (una pieza sola; lo usa también Vista3D, el 3D del protoboard, que se detiene en el nivel 2). Niveles: 0 completa, 1 sin sombras, 2 media resolución, 3 tope de 30 cuadros/s.
     Interfaz: medidor(piso, inicial, alCambiar(nivel, bajo), techo = 3) → { medir(ms), nivel }. «ms» es lo que tardó un cuadro dibujado desde el anterior; «techo» es el nivel más bajo de calidad que se permite.
     Baja un escalón si los últimos 15 cuadros promedian más de 40 ms. Sube uno tras 10 s de cuadros medidos con buen promedio (< 25 ms; en el nivel 3, < 37 ms porque el tope
     ya impide pasar de 30 cuadros/s). Si vuelve a bajar tras haber subido, la siguiente subida pide el doble de tiempo (10, 20, 40… hasta 160 s), para que una PC lenta no
     encienda y apague las sombras sin parar. Se ignora un hueco aislado de más de 250 ms (pestaña oculta, tarea larga de la CPU); desde el tercero seguido cuentan como 250 ms. El tiempo es la suma de los cuadros medidos,
     no el reloj: con la escena quieta no pasa nada, y las pruebas pueden simular segundos enteros. Sin asignar memoria por cuadro. */
  function medidor(piso, inicial, alCambiar, techo = 3) {
    const V15 = new Float64Array(15); let nivel = Math.max(piso, Math.min(techo, inicial)), pos = 0, lleno = 0, suma = 0, tR = 0, nR = 0, dobles = 0, largos = 0, subio = false;
    const cambia = (n, bajo) => { nivel = n; pos = lleno = suma = tR = nR = largos = 0; if (bajo) { if (subio) dobles = Math.min(4, dobles + 1); subio = false; } else subio = true; alCambiar(n, bajo); };
    return {
      get nivel() { return nivel; },
      medir(ms) {
        if (!(ms > 0)) { largos = 0; return; } /* cuadro sin medida (reloj reiniciado): rompe la racha de huecos */
        if (ms > 250) { if (++largos < 3) return; ms = 250; } else largos = 0; /* un hueco aislado se ignora; desde el tercero seguido cuentan como 250 ms (una PC que dibuja a 3 cuadros/s sí va lenta) */
        if (lleno === 15) suma -= V15[pos]; else lleno++; V15[pos] = ms; suma += ms; pos = (pos + 1) % 15; tR += ms; nR++;
        if (lleno === 15 && suma / 15 > 40) { if (nivel < techo) cambia(nivel + 1, true); else { pos = lleno = suma = tR = nR = 0; } return; }
        if (tR >= 10000 * (1 << dobles)) { const bueno = tR / nR < (nivel === 3 ? 37 : 25); tR = nR = 0; if (bueno && nivel > piso) cambia(nivel - 1, false); }
      },
    };
  }
  /* «msTope»: milisegundos entre dibujos que impone el nivel 3 (0 = sin tope); «dibujado(t)»: avisa que cuadro() dibujó de verdad empezando en t */
  const SIN_CAL = { nivel: () => 0, medir: () => {}, msTope: () => 0, dibujado: () => {} };
  /* Centro del halo en el mundo: la misma transformación del grupo que reciben sus objetos (m = su matriz, ya calculada en este cuadro). */
  const centroHalo = (q, G, m = G && modelo(G)) => { if (!G) return q.p; const x = q.p[0] - G.x0, y = q.p[1] - G.y0, z = q.p[2] - G.z0; return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; };
  const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  /* Por debajo de estos brillos no se dibuja: un haz de luz (de 0 a 1) con menos de UMBRAL_HAZ y un halo con menos de UMBRAL_HALO. Los usa dibujar() de los dos motores y la comparación de cuadro(): lo que no se dibuja tampoco obliga a dibujar. */
  const UMBRAL_HAZ = 0.01, UMBRAL_HALO = 0.02;
  const SOL = V.nor([0.45, 0.6, 1]);

  /* Escenas ya convertidas en triángulos: al volver a abrir una maqueta no se recalcula nada (carga bajo demanda) */
  const cacheEscenas = new WeakMap();
  function lotesDe(def) {
    let r = cacheEscenas.get(def); if (r) return r;
    const lotes = new Map(), grupos0 = {}, halos = [], ids = new Set();
    for (const o of def.objetos) {
      if (o.g && !grupos0[o.g]) { const b = def.grupos && def.grupos[o.g]; grupos0[o.g] = b ? [b[0], b[1], b[2]] : [0, 0, 0]; }
      const tr = o.a != null && o.a < 0.99 ? 1 : 0, k = (o.g || "") + "|" + (o.id || "") + "|" + (o.sin ? 1 : 0) + "|" + (o.ad || 0) + "|" + tr + "|" + (tr ? o.a : "");
      let l = lotes.get(k); if (!l) { l = { g: o.g, id: o.id, sin: !!o.sin || !!o.ad || !!tr, ad: o.ad || 0, tr, a: tr ? o.a : 1, ce: o.ce ? hex(o.ce) : null, d: [], cen: [0, 0, 0], k: 0 }; lotes.set(k, l); }
      volcar(o, l.d, o.g ? grupos0[o.g] : [0, 0, 0]); l.cen[0] += o.p[0]; l.cen[1] += o.p[1]; l.cen[2] += o.p[2]; l.k++;
      if (o.luz) halos.push({ id: o.id, g: o.g, r: o.luz, c: hex(o.ce || o.c), p: [o.p[0], o.p[1], o.p[2] + o.t[2] / 2] });
      if (o.id) ids.add(o.id);
    }
    /* Qué grupos pueden quedar sin aportar nada a la imagen aunque se muevan: los que solo tienen haces de luz (ad, sin transparencia). Por grupo se anotan los id de sus haces y de sus halos; mientras todos estén por debajo de UMBRAL_HAZ y UMBRAL_HALO el grupo no se ve (ver leer() en api). Se calcula una vez, aquí, no en cada cuadro. */
    const aporte = {};
    for (const l of lotes.values()) if (l.g) { const a = aporte[l.g] || (aporte[l.g] = { puro: true, haces: [], halos: [] }); if (l.ad && !l.tr) { if (l.id && !a.haces.includes(l.id)) a.haces.push(l.id); } else a.puro = false; }
    for (const q of halos) if (q.g && q.id && aporte[q.g] && !aporte[q.g].halos.includes(q.id)) aporte[q.g].halos.push(q.id);
    for (const g in aporte) if (!aporte[g].puro) delete aporte[g];
    r = { lotes: [...lotes.values()].map((l) => ({ ...l, d: new Float32Array(l.d), cen: l.cen.map((v) => v / l.k) })), grupos0, halos, ids: [...ids], aporte };
    cacheEscenas.set(def, r); return r;
  }

  /* ================= WebGL2 ================= */
  const VS2 = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in float aT;
uniform mat4 uVP, uM, uLVP;
out vec3 vW, vN, vL0; out vec4 vC; out vec4 vL; flat out float vT;
void main(){ vec4 w = uM * vec4(aP, 1.0); vW = w.xyz; vL0 = aP; vN = mat3(uM) * aN; vC = aC; vT = aT; vL = uLVP * w; gl_Position = uVP * w; }`;
  const FS2 = `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2DArray;
in vec3 vW, vN, vL0; in vec4 vC; in vec4 vL; flat in float vT; out vec4 o;
uniform vec3 uCam, uL, uCE; uniform float uE, uA, uDay, uSombra;
uniform sampler2DShadow uSh; uniform sampler2DArray uTx;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
void main(){
  vec3 base = pow(vC.rgb, vec3(2.2)); float gloss = vC.a;
  vec3 N = normalize(vN);
  if (vT > -0.5) { vec3 an = abs(N); vec2 uv = an.z > max(an.x, an.y) ? vL0.xy : an.x > an.y ? vL0.yz : vL0.xz; vec3 tx = pow(texture(uTx, vec3(uv / 48.0, vT)).rgb, vec3(2.2)); base = base * tx * 1.9; }
  vec3 E = normalize(uCam - vW), L = normalize(uL);
  float ndl = max(dot(N, L), 0.0), sh = 1.0;
  vec3 p = vL.xyz / vL.w * 0.5 + 0.5;
  if (uSombra > 0.5 && p.x > 0.0 && p.x < 1.0 && p.y > 0.0 && p.y < 1.0 && p.z < 1.0) {
    float bias = 0.0012 + 0.003 * (1.0 - ndl), s = 0.0, tx = 1.2 / 1024.0;
    for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) s += texture(uSh, vec3(p.xy + vec2(float(i), float(j))*tx, p.z - bias));
    sh = mix(0.12, 1.0, s / 9.0);
  }
  vec3 sky = mix(vec3(0.16, 0.20, 0.38), vec3(0.74, 0.82, 0.94), uDay);
  vec3 grd = mix(vec3(0.07, 0.08, 0.14), vec3(0.46, 0.43, 0.39), uDay);
  vec3 key = mix(vec3(0.22, 0.27, 0.46), vec3(1.0, 0.96, 0.90) * 2.0, uDay);
  vec3 amb = mix(grd, sky, N.z * 0.5 + 0.5) * 0.55;
  vec3 col = base * (amb + key * ndl * sh);
  vec3 H = normalize(L + E);
  float sp = pow(max(dot(N, H), 0.0), mix(12.0, 120.0, gloss)) * gloss * sh * step(0.001, ndl);
  float fr = pow(1.0 - max(dot(N, E), 0.0), 3.0) * gloss;
  col += key * sp * 0.55 + sky * fr * 0.3;
  col = mix(col, pow(uCE, vec3(2.2)) * 1.7, uE);
  float a = uA; if (a < 0.99) a = clamp(a + sp * 1.1 + fr * 0.45, 0.0, 1.0);
  o = vec4(pow(aces(col), vec3(1.0 / 2.2)), a);
}`;
  const VSD2 = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; uniform mat4 uLVP, uM; void main(){ gl_Position = uLVP * uM * vec4(aP, 1.0); }`;
  const FSD2 = `#version 300 es
precision highp float; void main(){}`;
  const VSA2 = `#version 300 es
precision highp float; layout(location=0) in vec3 aP; uniform mat4 uVP, uM; void main(){ gl_Position = uVP * uM * vec4(aP, 1.0); }`;
  const FSA2 = `#version 300 es
precision highp float; uniform vec3 uCE; uniform float uE; out vec4 o; void main(){ o = vec4(uCE * uE, 1.0); }`;
  const VSH2 = `#version 300 es
precision highp float; layout(location=0) in vec2 aQ; uniform mat4 uVP; uniform vec3 uC, uX, uY; uniform float uR; out vec2 vQ;
void main(){ vQ = aQ; gl_Position = uVP * vec4(uC + (uX * aQ.x + uY * aQ.y) * uR, 1.0); }`;
  const FSH2 = `#version 300 es
precision highp float; in vec2 vQ; uniform vec3 uCol; uniform float uA; out vec4 o;
void main(){ float d = 1.0 - length(vQ); if (d <= 0.0) discard; o = vec4(uCol * d * d * uA, 1.0); }`;

  /* Texturas de lienzo, una por capa (se dibujan una vez, sin imágenes) */
  function pintarTexturas() {
    const T = 256, cv = document.createElement("canvas"); cv.width = T; cv.height = T * TEXTURAS.length; const x = cv.getContext("2d");
    let sem = 7; const az = () => ((sem = (sem * 9301 + 49297) % 233280) / 233280);
    TEXTURAS.forEach((nom, k) => {
      const y0 = k * T; x.save(); x.beginPath(); x.rect(0, y0, T, T); x.clip(); x.translate(0, y0);
      if (nom === "pasto") { x.fillStyle = "#8a8a8a"; x.fillRect(0, 0, T, T); for (let i = 0; i < T; i += 32) { x.fillStyle = (i / 32) % 2 ? "#ffffff10" : "#00000010"; x.fillRect(i, 0, 32, T); } for (let i = 0; i < 1400; i++) { x.fillStyle = az() > 0.5 ? "#ffffff16" : "#00000018"; x.fillRect(az() * T, az() * T, 2, 3); } }
      if (nom === "madera") { x.fillStyle = "#8c8c8c"; x.fillRect(0, 0, T, T); for (let i = 0; i < T; i += 16) { x.fillStyle = "#00000022"; x.fillRect(0, i, T, 1.5); for (let j = 0; j < 6; j++) { x.strokeStyle = "#ffffff12"; x.beginPath(); x.moveTo(0, i + 4 + j * 2); x.bezierCurveTo(T / 3, i + 2 + j * 2 + az() * 4, (2 * T) / 3, i + 6 + j * 2 - az() * 4, T, i + 4 + j * 2); x.stroke(); } } }
      if (nom === "asfalto") { x.fillStyle = "#808080"; x.fillRect(0, 0, T, T); for (let i = 0; i < 3000; i++) { x.fillStyle = az() > 0.5 ? "#ffffff14" : "#0000001c"; x.fillRect(az() * T, az() * T, 1.5, 1.5); } }
      if (nom === "solar") { x.fillStyle = "#6a6a8a"; x.fillRect(0, 0, T, T); x.strokeStyle = "#ffffff55"; x.lineWidth = 2; for (let i = 0; i <= T; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, T); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(T, i); x.stroke(); } x.strokeStyle = "#ffffff22"; x.lineWidth = 1; for (let i = 8; i < T; i += 8) { x.beginPath(); x.moveTo(0, i); x.lineTo(T, i); x.stroke(); } }
      if (nom === "tapete") { x.fillStyle = "#8a8a8a"; x.fillRect(0, 0, T, T); x.strokeStyle = "#ffffff40"; x.lineWidth = 1.2; for (let i = 0; i <= T; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, T); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(T, i); x.stroke(); } x.strokeStyle = "#ffffff80"; x.lineWidth = 2.5; x.strokeRect(1, 1, T - 2, T - 2); }
      if (nom === "aluminio") { x.fillStyle = "#8f8f8f"; x.fillRect(0, 0, T, T); for (let i = 0; i < T; i++) { x.fillStyle = `rgba(255,255,255,${0.02 + az() * 0.06})`; x.fillRect(0, i, T, 1); } }
      x.restore();
    });
    return x.getImageData(0, 0, T, T * TEXTURAS.length);
  }
  let texturasPintadas = null;

  /* «opc.calidadPropia»: el mundo empieza en el piso de su escena, sin leer el nivel guardado, y baja o sube igual pero no escribe la clave. Lo pide el Constructor: al editar dibuja con dibujar(), que no mide, y cada cambio crea el mundo otra vez; con un nivel guardado quedaría borroso para siempre.
     «Probar» y el carro que gira sí miden (cuadro()), así que también bajan la calidad si hace falta. */
  function crear2(canvas, def, opc = {}) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, preserveDrawingBuffer: false }); if (!gl) return null;
    const prog = (vs, fs) => { const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    const P = prog(VS2, FS2), PD = prog(VSD2, FSD2), PA = prog(VSA2, FSA2), PH = prog(VSH2, FSH2);
    const E = lotesDe(def), encendido = {}, grupos = {};
    for (const id of E.ids) encendido[id] = 0;
    for (const [g, b] of Object.entries(E.grupos0)) grupos[g] = { x: b[0], y: b[1], z: b[2], x0: b[0], y0: b[1], z0: b[2], rz: 0, ry: 0, rx: 0, esc: 1, ez: 1, ver: 1 };
    const lotes = E.lotes.map((l) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, l.d, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 4, 24], [3, 1, 40]].forEach(([k, s, off]) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, s, gl.FLOAT, false, 44, off); }); gl.bindVertexArray(null); return { ...l, vao, n: l.d.length / 11 }; });
    const vq = gl.createVertexArray(); gl.bindVertexArray(vq); { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); } gl.bindVertexArray(null);
    /* Mapa de sombras 1024×1024 */
    const TS = 1024, shTex = gl.createTexture(), shFbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, shTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, TS, TS, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    /* Texturas (arreglo de capas) */
    if (!texturasPintadas) texturasPintadas = pintarTexturas();
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA, 256, 256, TEXTURAS.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, texturasPintadas.data); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.REPEAT);

    const cam0 = def.camara || {}, cam = { yaw: cam0.yaw ?? -2.2, pitch: cam0.pitch ?? 0.72, dist: cam0.dist ?? 520, cx: (cam0.centro || [0, 0])[0], cy: (cam0.centro || [0, 0])[1], cz: (cam0.centro || [0, 0, 0])[2] || 0 }, ini = { ...cam };
    const tam = def.tam || [500, 500]; let dia = 1, VP = null, ojo = [0, 0, 0], iVP = null, w = 0, h = 0;
    /* Calidad automática (computadoras del colegio): el medidor sube y baja el nivel; aquí se aplica (ver «medidor»).
       Las ciudades grandes (más de 300 objetos) tienen un piso de 1: empiezan sin sombras y no se les encienden. Solo la maqueta común guarda el nivel de la PC: la ciudad (la escena más pesada) y el Constructor (calidadPropia) lo usan pero no lo escriben,
       así un rato lento de una escena pesada no deja borrosas a las demás. La maqueta común guarda al abrir el intento de un escalón mejor (nivelInicial), así una PC con un mal rato llega a 0 en a lo más 3 aperturas aunque solo use escenas tranquilas. */
    const grande = def.objetos.length > (def.tope || 300), piso = grande ? 1 : 0, guarda = !grande && !opc.calidadPropia; let sombras = false, escala = 1, msTope = 0, tUlt = 0;
    const aplicar = (n) => { sombras = n < 1; escala = n >= 2 ? 0.5 : 1; msTope = n >= 3 ? 1000 / 30 : 0; };
    const med = medidor(piso, opc.calidadPropia ? piso : nivelInicial(), (n, bajo) => { aplicar(n); tUlt = 0; A.sucio(); if (guarda) guardarNivel(n); if (bajo) console.info("Mundo3D: calidad reducida para que corra fluido."); });
    if (guarda && med.nivel !== leerNivel()) guardarNivel(med.nivel);
    aplicar(med.nivel);
    /* La luz del sol ve toda la mesa desde arriba: una proyección ortográfica que cubre «tam» */
    const R = Math.hypot(tam[0], tam[1]) / 2 + 40, LVP = mul(orto(-R, R, -R, R, 1, 4 * R), mira([SOL[0] * 2 * R, SOL[1] * 2 * R, SOL[2] * 2 * R], [0, 0, 0], [0, 0, 1]));
    function actualizarCam() {
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch); ojo = [cam.cx + cam.dist * cp * Math.cos(cam.yaw), cam.cy + cam.dist * cp * Math.sin(cam.yaw), cam.cz + cam.dist * sp];
      VP = mul(persp((38 * Math.PI) / 180, w / Math.max(h, 1), Math.max(2, cam.dist * 0.05), cam.dist * 4 + 1500), mira(ojo, [cam.cx, cam.cy, cam.cz], [0, 0, 1])); iVP = inv(VP);
    }
    const visible = (l) => { const G = l.g ? grupos[l.g] : null; return !(G && !G.ver); };
    const mg = {}; /* matriz de cada grupo, una vez por cuadro (la usan sus lotes y sus halos); cada una es un arreglo fijo que se reescribe */
    for (const g in grupos) mg[g] = new Array(16);
    const M = (l) => (l.g ? mg[l.g] : I4);
    function dibujar() {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false; const DPR = Math.min(window.devicePixelRatio || 1, 1.5) * escala, W = Math.round(cw * DPR), H = Math.round(ch * DPR); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } w = cw; h = ch; actualizarCam(); for (const g in grupos) modelo(grupos[g], mg[g]);
      const t = Math.max(0, Math.min(1, dia / 0.6)), noche = 1 - t, sombra = sombras && t > 0.05;
      /* 1. Sombras: profundidad vista desde el sol */
      if (sombra) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, shFbo); gl.viewport(0, 0, TS, TS); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); gl.depthMask(true);
        gl.useProgram(PD.p); gl.uniformMatrix4fv(PD.u.uLVP, false, LVP);
        for (const l of lotes) { if (l.sin || !visible(l)) continue; gl.uniformMatrix4fv(PD.u.uM, false, M(l)); gl.bindVertexArray(l.vao); gl.drawArrays(gl.TRIANGLES, 0, l.n); }
        gl.cullFace(gl.BACK); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      /* 2. Escena */
      gl.viewport(0, 0, W, H);
      const cielo = [0.05 + (0.72 - 0.05) * t, 0.08 + (0.9 - 0.08) * t, 0.2 + (1 - 0.2) * t];
      gl.clearColor(cielo[0], cielo[1], cielo[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
      gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, VP); gl.uniformMatrix4fv(P.u.uLVP, false, LVP); gl.uniform3fv(P.u.uCam, ojo); gl.uniform3fv(P.u.uL, SOL); gl.uniform1f(P.u.uDay, t); gl.uniform1f(P.u.uSombra, sombra ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shTex); gl.uniform1i(P.u.uSh, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D_ARRAY, tx); gl.uniform1i(P.u.uTx, 1);
      const pinta = (l) => { gl.uniformMatrix4fv(P.u.uM, false, M(l)); const e = l.ce && l.id ? Math.max(0, Math.min(1, encendido[l.id])) : 0; gl.uniform1f(P.u.uE, e * 0.92); gl.uniform3fv(P.u.uCE, l.ce || [0, 0, 0]); gl.uniform1f(P.u.uA, l.a); gl.bindVertexArray(l.vao); gl.drawArrays(gl.TRIANGLES, 0, l.n); };
      for (const l of lotes) if (!l.ad && !l.tr && visible(l)) pinta(l);
      /* 3. Acrílico y vidrio: de atrás hacia adelante, sin escribir profundidad */
      const tr = lotes.filter((l) => l.tr && visible(l)).sort((a, b) => Math.hypot(b.cen[0] - ojo[0], b.cen[1] - ojo[1], b.cen[2] - ojo[2]) - Math.hypot(a.cen[0] - ojo[0], a.cen[1] - ojo[1], a.cen[2] - ojo[2]));
      if (tr.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); for (const l of tr) pinta(l); gl.depthMask(true); gl.enable(gl.CULL_FACE); }
      /* 4. Haces de luz: se suman a lo que hay detrás */
      gl.useProgram(PA.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.uniformMatrix4fv(PA.u.uVP, false, VP);
      for (const l of lotes) { if (!l.ad || !visible(l)) continue; const e = Math.max(0, Math.min(1, encendido[l.id] || 0)); if (e < UMBRAL_HAZ) continue; gl.uniformMatrix4fv(PA.u.uM, false, M(l)); gl.uniform3fv(PA.u.uCE, l.ce || [1, 1, 1]); gl.uniform1f(PA.u.uE, e * l.ad); gl.bindVertexArray(l.vao); gl.drawArrays(gl.TRIANGLES, 0, l.n); }
      /* 5. Halos de las luces */
      gl.useProgram(PH.p); gl.uniformMatrix4fv(PH.u.uVP, false, VP); gl.uniform3fv(PH.u.uX, V.nor([VP[0], VP[4], VP[8]])); gl.uniform3fv(PH.u.uY, V.nor([VP[1], VP[5], VP[9]])); gl.bindVertexArray(vq);
      for (const q of E.halos) { const e = q.id ? encendido[q.id] : 0; if (e < UMBRAL_HALO) continue; const G = q.g ? grupos[q.g] : null; if (G && !G.ver) continue; const c = centroHalo(q, G, G && mg[q.g]); gl.uniform3fv(PH.u.uC, c); gl.uniform1f(PH.u.uR, q.r); gl.uniform3fv(PH.u.uCol, q.c); gl.uniform1f(PH.u.uA, e * (0.55 + 0.45 * noche)); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
      return true;
    }
    /* Solo mide cuadro(): lo que pasó desde el cuadro dibujado anterior (0 si no hay uno seguido). Cuando un cuadro no dibuja, o se dibuja a la fuerza, se reinicia el reloj: solo cuentan los cuadros seguidos (un LED que parpadea no es una PC lenta) */
    const A = api(canvas, cam, ini, tam, () => VP, () => iVP, () => [w, h], dibujar, grupos, encendido, (v) => { dia = v; }, () => dia, () => { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); }, "webgl2", () => E.halos.map((q) => ({ id: q.id, p: centroHalo(q, q.g ? grupos[q.g] : null) })), () => { tUlt = 0; }, { nivel: () => med.nivel, medir: med.medir, msTope: () => msTope, dibujado: (t) => { const dt = tUlt ? t - tUlt : 0; tUlt = t; med.medir(dt); } }, E.aporte);
    return A;
  }
  /* ---------- Cámara y API común a los dos motores ---------- */
  function api(canvas, cam, ini, tam, gVP, giVP, gWH, dibujar0, grupos, encendido, ponerDia, leerDia, cerrar0, motor, halosMundo, alSaltar, cal = SIN_CAL, aporte = {}) {
    /* Dibujar solo cuando algo cambia: se compara lo que afecta la imagen (tamaño, cámara, grupos, luces y día) con lo de la última vez que se dibujó.
       Así también se notan los cambios hechos directo (mundo.cam.yaw = …, mundo.encendido[x] = …) y los lentos se acumulan. Arreglos fijos: sin memoria nueva por cuadro. */
    const CK = ["yaw", "pitch", "dist", "cx", "cy", "cz"], GK = ["x", "y", "z", "rx", "ry", "rz", "esc", "ez", "ver"], gids = Object.keys(grupos), eids = Object.keys(encendido), NS = 6 + CK.length + gids.length * GK.length + eids.length;
    /* Tolerancia de cada dato: lo que no se ve (menos de ~0,1 píxel o 1/255 de brillo) no dibuja; un cambio lento sí, al sumarse contra el último dibujo */
    const EPS = new Float64Array(NS), eps = (i, n, v) => { for (let k = 0; k < n; k++) EPS[i + k] = v[k % v.length]; };
    eps(0, 6, [0.5, 0.5, 0.5, 0.5, 1e-3, 4e-3]); eps(6, CK.length, [3e-4, 3e-4, 0.01, 0.01, 0.01, 0.01]);
    for (let g = 0; g < gids.length; g++) eps(6 + CK.length + g * GK.length, GK.length, [0.01, 0.01, 0.01, 3e-4, 3e-4, 3e-4, 1e-3, 1e-3, 0.5]);
    eps(6 + CK.length + gids.length * GK.length, eids.length, [4e-3]);
    const act = new Float64Array(NS), ult = new Float64Array(NS); let sucioF = true, cuenta = 0, tDib = 0;
    /* Un grupo que no aporta nada a la imagen cuenta como quieto: con «ver» en 0, o con solo haces de luz apagados y sin halos encendidos (los mismos umbrales con que dibujar() los salta), se anotan todos sus datos con 0 y moverlo no obliga a dibujar.
       Al volver a verse (o al encenderse) sus datos de ese cuadro ya no son 0: la comparación lo nota en ese mismo cuadro y dibujar() lo pone donde está ahora. Los id de sus haces y halos se calculan una vez, al crear (lotesDe). Sirve igual para WebGL1 (crear1). Sin memoria nueva por cuadro. */
    const quietud = gids.map((g) => aporte[g] || null);
    const sinAporte = (a) => { for (let k = 0; k < a.haces.length; k++) if (Math.max(0, Math.min(1, encendido[a.haces[k]] || 0)) >= UMBRAL_HAZ) return false; for (let k = 0; k < a.halos.length; k++) if (!(encendido[a.halos[k]] < UMBRAL_HALO)) return false; return true; };
    const leer = (d) => { let i = 0; d[i++] = canvas.clientWidth; d[i++] = canvas.clientHeight; d[i++] = canvas.width; d[i++] = canvas.height; d[i++] = window.devicePixelRatio || 1; d[i++] = leerDia(); for (let k = 0; k < CK.length; k++) d[i++] = cam[CK[k]]; for (let g = 0; g < gids.length; g++) { const G = grupos[gids[g]], q = quietud[g]; if (!G.ver || (q && sinAporte(q))) for (let k = 0; k < GK.length; k++) d[i++] = 0; else for (let k = 0; k < GK.length; k++) d[i++] = G[GK[k]] || 0; } for (let e = 0; e < eids.length; e++) d[i++] = encendido[eids[e]] || 0; };
    /* tDib: referencia del tope. Avanza un período fijo (no «desde este dibujo») para que el promedio sea 30/s a cualquier frecuencia de pantalla; tras una pausa se acerca al presente y nunca queda por delante de la hora (si no, rachas de cuadros seguidos lo adelantarían y el tope dejaría de funcionar). Si el reloj retrocede más de un período, se vuelve a permitir dibujar */
    const dibujar = (medido) => { sucioF = false; const t = performance.now(); if (!dibujar0()) { sucioF = true; return false; } const lim = cal.msTope(); tDib = lim ? Math.min(Math.max(tDib + lim, t - lim), t) : t; cuenta++; leer(ult); if (medido) cal.dibujado(t); return true; };
    /* Sin cambios, o lienzo de tamaño 0 (panel oculto): no se dibuja y el medidor reinicia su reloj. Con el tope de cuadros por segundo del nivel 3 un cuadro se salta
       SIN reiniciar el reloj (esa espera es lo normal) y el cambio queda pendiente para el siguiente cuadro permitido. Se deja 1 ms de margen para que el ruido del rAF no deje en 20 cuadros/s. */
    const cuadro = () => { leer(act); let c = sucioF; for (let i = 0; !c && i < NS; i++) if (!(Math.abs(act[i] - ult[i]) <= EPS[i])) c = true; if (!c) { if (alSaltar) alSaltar(); return; } const lim = cal.msTope(), d = performance.now() - tDib; if (lim && d > -lim && d < lim - 1) return; if (!dibujar(true) && alSaltar) alSaltar(); };
    const visto = () => { if (!document.hidden) sucioF = true; }; document.addEventListener("visibilitychange", visto);
    const cerrar = () => { document.removeEventListener("visibilitychange", visto); cerrar0(); };
    const limita = () => { cam.pitch = Math.max(0.2, Math.min(1.5, cam.pitch)); cam.dist = Math.max(40, Math.min(1100, cam.dist)); cam.cx = Math.max(-tam[0] / 2, Math.min(tam[0] / 2, cam.cx)); cam.cy = Math.max(-tam[1] / 2, Math.min(tam[1] / 2, cam.cy)); };
    const mover = (dx, dy) => { const h = gWH()[1], k = (cam.dist * 2 * Math.tan((19 * Math.PI) / 180)) / Math.max(h, 1), cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), sp = 1 / Math.max(0.35, Math.sin(cam.pitch)); cam.cx += (sy * dx - cy * dy * sp) * k; cam.cy += (-cy * dx - sy * dy * sp) * k; limita(); };
    const girar = (dx, dy) => { cam.yaw -= dx * 0.008; cam.pitch += dy * 0.006; limita(); };
    const acercar = (f) => { cam.dist *= f; limita(); };
    const proyectar = (p) => { const VP = gVP(), [w, h] = gWH(); if (!VP) return null; const x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13], c = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; if (c <= 0) return null; return [(x / c * 0.5 + 0.5) * w, (0.5 - (y / c) * 0.5) * h]; };
    /* Punto del suelo bajo el puntero */
    const sueloEn = (sx, sy) => { const iVP = giVP(), [w, h] = gWH(); if (!iVP) return null; const nx = (sx / w) * 2 - 1, ny = 1 - (sy / h) * 2, un = (z) => { const r = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) r[i] = iVP[i] * nx + iVP[4 + i] * ny + iVP[8 + i] * z + iVP[12 + i]; return [r[0] / r[3], r[1] / r[3], r[2] / r[3]]; }, a = un(-1), b = un(1), d = V.sub(b, a); if (Math.abs(d[2]) < 1e-6) return null; const k = -a[2] / d[2]; return k < 0 ? null : [a[0] + d[0] * k, a[1] + d[1] * k]; };
    /* dibujar() forzado (pruebas, Constructor): no se mide y reinicia el reloj del medidor, para que ni él ni el siguiente cuadro() cuenten el tiempo de alrededor */
    /* sinMedir(): reinicia el reloj del medidor sin dibujar, para que el próximo cuadro dibujado no mida lo que pasó antes. La usa app.js en un cuadro en que se rehízo el dibujo del circuito (arrastrar una pieza): lo que costó rehacerlo no es una PC lenta. Es la misma que usa un cuadro saltado. */
    return { dibujar: () => { dibujar(false); if (alSaltar) alSaltar(); }, sinMedir: () => { if (alSaltar) alSaltar(); }, cuadro, sucio: () => { sucioF = true; }, get _dibujos() { return cuenta; }, get _calidad() { return cal.nivel(); }, _medirCuadro: (ms) => cal.medir(ms), mover, girar, acercar, proyectar, sueloEn, cam, motor, inicial: () => Object.assign(cam, ini), grupo: (id, v) => { const g = grupos[id]; if (g) Object.assign(g, v); }, grupos, encender: (id, v) => { encendido[id] = v; }, encendido, ponerDia, get dia() { return leerDia(); }, cerrar, _halosPrueba: halosMundo };
  }

  /* ================= WebGL1 (respaldo para computadores sin WebGL2) ================= */
  const VS = `attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec3 vC;void main(){vC=aC;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;gl_Position=uVP*uM*vec4(aP,1.);}`;
  const FS = `precision mediump float;varying vec3 vN;varying vec3 vC;uniform vec3 uS;uniform vec3 uCS;uniform vec3 uCA;uniform vec3 uCB;uniform float uE;uniform vec3 uCE;uniform float uA;void main(){vec3 n=normalize(vN);float d=max(dot(n,uS),0.);float h=n.z*.5+.5;vec3 l=mix(uCB,uCA,h)+uCS*d;vec3 c=vC*l;gl_FragColor=vec4(mix(c,uCE,uE),uA);}`;
  const VSS = `attribute vec3 aP;uniform mat4 uVP;uniform mat4 uM;uniform vec3 uS;uniform vec2 uT;void main(){vec4 w=uM*vec4(aP,1.);float k=max(w.z,0.)/uS.z;gl_Position=uVP*vec4(clamp(w.x-uS.x*k,-uT.x,uT.x),clamp(w.y-uS.y*k,-uT.y,uT.y),.65,1.);}`;
  const FSS = `precision mediump float;uniform float uA;void main(){gl_FragColor=vec4(.05,.07,.16,uA);}`;
  const FSA = `precision mediump float;uniform vec3 uCE;uniform float uE;void main(){gl_FragColor=vec4(uCE*uE,1.);}`;
  const VSA = `attribute vec3 aP;uniform mat4 uVP;uniform mat4 uM;void main(){gl_Position=uVP*uM*vec4(aP,1.);}`;
  const VSH = `attribute vec2 aQ;uniform mat4 uVP;uniform vec3 uC;uniform vec3 uX;uniform vec3 uY;uniform float uR;varying vec2 vQ;void main(){vQ=aQ;gl_Position=uVP*vec4(uC+(uX*aQ.x+uY*aQ.y)*uR,1.);}`;
  const FSH = `precision mediump float;varying vec2 vQ;uniform vec3 uCol;uniform float uA;void main(){float d=1.-length(vQ);if(d<=0.)discard;gl_FragColor=vec4(uCol*d*d*uA,1.);}`;
  function crear1(canvas, def) {
    const gl = canvas.getContext("webgl", { antialias: true, stencil: true, alpha: false, preserveDrawingBuffer: false }); if (!gl) return null;
    const prog = (vs, fs) => { const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }, p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u, a: (x) => gl.getAttribLocation(p, x) }; };
    const P = prog(VS, FS), PS = prog(VSS, FSS), PH = prog(VSH, FSH), PA = prog(VSA, FSA);
    const E = lotesDe(def), encendido = {}, grupos = {};
    for (const id of E.ids) encendido[id] = 0;
    for (const [g, b] of Object.entries(E.grupos0)) grupos[g] = { x: b[0], y: b[1], z: b[2], x0: b[0], y0: b[1], z0: b[2], rz: 0, ry: 0, rx: 0, esc: 1, ez: 1, ver: 1 };
    const lotes = E.lotes.map((l) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, l.d, gl.STATIC_DRAW); return { ...l, b, n: l.d.length / 11 }; });
    const bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    const cam0 = def.camara || {}, cam = { yaw: cam0.yaw ?? -2.2, pitch: cam0.pitch ?? 0.72, dist: cam0.dist ?? 520, cx: (cam0.centro || [0, 0])[0], cy: (cam0.centro || [0, 0])[1], cz: (cam0.centro || [0, 0, 0])[2] || 0 }, ini = { ...cam };
    const tam = def.tam || [500, 500]; let dia = 1, VP = null, ojo = [0, 0, 0], iVP = null, w = 0, h = 0;
    const mg = {}; for (const g in grupos) mg[g] = new Array(16); /* arreglos fijos que se reescriben en cada cuadro */
    const M = (l) => (l.g ? mg[l.g] : I4), visible = (l) => { const G = l.g ? grupos[l.g] : null; return !(G && !G.ver); };
    function dibujar() {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return false; const DPR = Math.min(window.devicePixelRatio || 1, 1.5), W = Math.round(cw * DPR), H = Math.round(ch * DPR); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } w = cw; h = ch; gl.viewport(0, 0, W, H); for (const g in grupos) modelo(grupos[g], mg[g]);
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch); ojo = [cam.cx + cam.dist * cp * Math.cos(cam.yaw), cam.cy + cam.dist * cp * Math.sin(cam.yaw), cam.cz + cam.dist * sp]; VP = mul(persp((38 * Math.PI) / 180, w / Math.max(h, 1), Math.max(2, cam.dist * 0.05), cam.dist * 4 + 1500), mira(ojo, [cam.cx, cam.cy, cam.cz], [0, 0, 1])); iVP = inv(VP);
      const t = Math.max(0, Math.min(1, dia / 0.6)), noche = 1 - t, mez = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], cielo = mez([0.05, 0.08, 0.2], [0.72, 0.9, 1]);
      gl.clearColor(cielo[0], cielo[1], cielo[2], 1); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.depthMask(true);
      gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.uVP, false, VP); gl.uniform3fv(P.u.uS, SOL); gl.uniform3fv(P.u.uCS, mez([0.05, 0.06, 0.12], [0.46, 0.43, 0.37])); gl.uniform3fv(P.u.uCA, mez([0.2, 0.25, 0.42], [0.63, 0.66, 0.71])); gl.uniform3fv(P.u.uCB, mez([0.08, 0.09, 0.16], [0.46, 0.45, 0.48]));
      const aP = P.a("aP"), aN = P.a("aN"), aC = P.a("aC"); gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN); gl.enableVertexAttribArray(aC);
      const pinta = (l) => { gl.uniformMatrix4fv(P.u.uM, false, M(l)); const e = l.ce && l.id ? Math.max(0, Math.min(1, encendido[l.id])) : 0; gl.uniform1f(P.u.uE, e * 0.92); gl.uniform3fv(P.u.uCE, l.ce || [0, 0, 0]); gl.uniform1f(P.u.uA, l.a); gl.bindBuffer(gl.ARRAY_BUFFER, l.b); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 44, 0); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 44, 12); gl.vertexAttribPointer(aC, 3, gl.FLOAT, false, 44, 24); gl.drawArrays(gl.TRIANGLES, 0, l.n); };
      for (const l of lotes) if (!l.ad && !l.tr && visible(l)) pinta(l);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); for (const l of lotes) if (l.tr && visible(l)) pinta(l); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.disableVertexAttribArray(aN); gl.disableVertexAttribArray(aC);
      /* Sombras en el suelo: una sola capa para que no se oscurezcan al cruzarse */
      if (t > 0.05) { gl.useProgram(PS.p); gl.uniformMatrix4fv(PS.u.uVP, false, VP); gl.uniform3fv(PS.u.uS, SOL); gl.uniform1f(PS.u.uA, 0.3 * t); gl.uniform2f(PS.u.uT, tam[0] / 2, tam[1] / 2); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); const a = PS.a("aP"); gl.enableVertexAttribArray(a); for (const l of lotes) { if (l.sin || !visible(l)) continue; gl.uniformMatrix4fv(PS.u.uM, false, M(l)); gl.bindBuffer(gl.ARRAY_BUFFER, l.b); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 44, 0); gl.drawArrays(gl.TRIANGLES, 0, l.n); } gl.disable(gl.STENCIL_TEST); }
      gl.useProgram(PA.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.uniformMatrix4fv(PA.u.uVP, false, VP); { const a = PA.a("aP"); gl.enableVertexAttribArray(a); for (const l of lotes) { if (!l.ad || !visible(l)) continue; const e = Math.max(0, Math.min(1, encendido[l.id] || 0)); if (e < UMBRAL_HAZ) continue; gl.uniformMatrix4fv(PA.u.uM, false, M(l)); gl.uniform3fv(PA.u.uCE, l.ce || [1, 1, 1]); gl.uniform1f(PA.u.uE, e * l.ad); gl.bindBuffer(gl.ARRAY_BUFFER, l.b); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 44, 0); gl.drawArrays(gl.TRIANGLES, 0, l.n); } }
      gl.useProgram(PH.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.uniformMatrix4fv(PH.u.uVP, false, VP); gl.uniform3fv(PH.u.uX, V.nor([VP[0], VP[4], VP[8]])); gl.uniform3fv(PH.u.uY, V.nor([VP[1], VP[5], VP[9]])); const aq = PH.a("aQ"); gl.enableVertexAttribArray(aq); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.vertexAttribPointer(aq, 2, gl.FLOAT, false, 0, 0);
      for (const q of E.halos) { const e = q.id ? encendido[q.id] : 0; if (e < UMBRAL_HALO) continue; const G = q.g ? grupos[q.g] : null; if (G && !G.ver) continue; const c = centroHalo(q, G, G && mg[q.g]); gl.uniform3fv(PH.u.uC, c); gl.uniform1f(PH.u.uR, q.r); gl.uniform3fv(PH.u.uCol, q.c); gl.uniform1f(PH.u.uA, e * (0.55 + 0.45 * noche)); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      gl.depthMask(true); gl.disable(gl.BLEND);
      return true;
    }
    return api(canvas, cam, ini, tam, () => VP, () => iVP, () => [w, h], dibujar, grupos, encendido, (v) => { dia = v; }, () => dia, () => { const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); }, "webgl1", () => E.halos.map((q) => ({ id: q.id, p: centroHalo(q, q.g ? grupos[q.g] : null) })), undefined, undefined, E.aporte);
  }
  /* WebGL2 primero; si falla (computador antiguo), el motor de antes */
  /* Se prueba una sola vez en un lienzo aparte: un lienzo que ya pidió WebGL2 no puede volver a WebGL1 */
  let gl2ok = null;
  function probarGL2() {
    if (gl2ok !== null) return gl2ok; gl2ok = false;
    try { const cv = document.createElement("canvas"), gl = typeof WebGL2RenderingContext !== "undefined" && cv.getContext("webgl2"); if (gl) { for (const [vs, fs] of [[VS2, FS2], [VSD2, FSD2]]) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); } gl2ok = true; const e = gl.getExtension("WEBGL_lose_context"); if (e) e.loseContext(); } } catch (e) { console.warn("Mundo3D: sin WebGL2, se usa WebGL1.", e); }
    return gl2ok;
  }
  function crear(canvas, def, opc) {
    if (probarGL2()) { try { const m = crear2(canvas, def, opc); if (m) return m; } catch (e) { console.warn("Mundo3D WebGL2:", e); } }
    return crear1(canvas, def);
  }
  return { crear, crear1, crear2, medidor, leerNivel, nivelInicial };
})();
if (typeof module !== "undefined") module.exports = Mundo3D;

/* Solo Arduino: sin ELECTRONICA */
/* Solo Arduino: sin PROGRAMACION */
