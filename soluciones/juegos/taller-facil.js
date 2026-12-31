/* Respuestas sencillas del Taller: programas cortos, con funciones de nombre claro y casi sin cuentas. Se cargan antes de taller.js, que las usa si existen.
   No son las más rápidas: sirven para explicar la idea. build.mjs arma con esto probar/taller-facil.html */
const FACIL_AJ = { L: [110, 0], G: [30, 2, 2, 12, 15], M: [130, 13, 8, 59, 85], R: [150, 60, 1] };
function facilL(mods) {
  const K = [...mods], hay = (s) => K.some((k) => s.includes(k)), bod = hay(BODEGA_L), giro = bod || hay("O");
  const sens = ["linea", ...(hay("MOT") ? ["frente"] : []), ...(hay("MR") ? ["lados"] : []), ...(hay("CE") ? ["color"] : []), ...(hay("F") ? ["camara"] : []), ...(giro ? ["giro"] : [])];
  const lento = hay("T"), arm = { forma: "redondo", tam: sens.length < 4 ? "chico" : sens.length < 6 ? "mediano" : "grande", ruedas: hay("P") ? "gruesas" : "lisas", motor: lento ? "fuertes" : "medios", frente: hay("E") ? "eleva" : hay("T") ? "garra" : bod ? "pinza" : "", sens };
  const T = TAMANOS_L[arm.tam], S = bPonO, U = bUsa, si = (s, op, n) => bCo(s, op, n), dos = { ...bVeN("li"), y: "y", l2: bS("ld"), op2: "==", r2: { k: "alta" } }, uno = { ...dos, y: "o" }, alto = [...bMover(0, 0), ...bEspera(0.2)];
  const ir = (cm, f = 100) => [...bMover(f, f), ...bEspera(Math.round((cm / ((veloL(arm) * Math.abs(f)) / 255)) * 20) / 20)], pinza = (n) => [bSv("pinza", n), ...bEspera(0.4)];
  const a = lento ? 150 : 110, v = lento ? 170 : bod ? 110 : FACIL_AJ.L[0], g = lento ? 60 : 50, mira = (n, r) => ({ name: "mirar " + n, body: [S("rumbo", r), U("girar")] });
  const funs = [
    { name: "seguir la línea", body: [bHasta(dos, [bSi(bVeN("li"), bMover(FACIL_AJ.L[1], v), [bSi(bVeN("ld"), bMover(v, FACIL_AJ.L[1]), bMover(v, v))])]), ...alto] },
    { name: "cruce", body: [U("seguir la línea"), ...ir(T.L - 1), ...alto] },
    ...(giro ? [{ name: "girar", body: [bHasta({ l: bS("ru"), op: ">", r: VA("rumbo") }, bMover(-g, g)), bHasta({ l: bS("ru"), op: "<", r: VA("rumbo") }, bMover(g, -g)), ...alto] }, mira("adelante", 0), mira("arriba", 90), mira("abajo", -90)] : []),
    ...(giro && hay("M") ? [{ name: "recto", body: [bSi({ l: bS("ru"), op: "<", r: VA("rumbo") }, bMover(a - FACIL_AJ.G[0], a), bMover(a, a - FACIL_AJ.G[0]))] }] : []),
    ...(bod ? [mira("atrás", 180), { name: "ir a la columna", body: [bHasta({ l: VA("estoy"), op: "==", r: VA("columna") }, [bSi({ l: VA("estoy"), op: "<", r: VA("columna") }, [U("mirar adelante"), U("cruce"), bSu("estoy")], [U("mirar atrás"), U("cruce"), bSu("estoy", -1)])])] }] : []),
  ];
  const P = K[0] === "M" ? [] : [U("cruce")], recto = giro ? [U("mirar adelante")] : [];
  for (const k of K) {
    if (k === "L" || k === "P") P.push(U("cruce"));
    if (k === "R") { const [a, b, c] = FACIL_AJ.R; P.push(bHasta(uno, [bCa("resta", bS("di"), "-", bS("dd")), bSi({ l: VA("resta"), op: ">", r: bNum(c) }, bMover(b, a), [bSi({ l: VA("resta"), op: "<", r: bNum(-c) }, bMover(a, b), bMover(a, a))])]), U("cruce"), ...recto); }
    if (k === "O") P.push(bR(3, [bHasta(si("df", "<", 9), [bSi(bVeN("li"), bMover(0, 130), [bSi(bVeN("ld"), bMover(130, 0), bMover(130, 130))])]), U("mirar arriba"), ...ir(arm.tam === "chico" ? 20 : 24), U("mirar adelante"), ...ir(40), U("mirar abajo"), bHasta(bVeN("lc"), bMover(100, 100)), ...ir(T.L), U("mirar adelante")]), U("cruce"));
    if (k === "M" && giro) { /* robot más ancho: por casillas, girando en ángulo recto */
      const [B, C2, ini, fin, sua] = FACIL_AJ.G, d = Math.round(15 - T.r), rec = (cm) => bR(Math.round((cm / ((veloL(arm) * (a - B / 2)) / 255)) / 0.05), [U("recto"), ...bEspera(0.05)]);
      P.push(S("rumbo", 0), ...(K[0] === "M" ? [bHasta(si("dd", "<", 14), [bSu("rumbo", 90), U("girar")])] : []) /* empieza adentro: primero busca una pared a su derecha */, bHasta(uno, [bSi(si("df", "<", Math.round(15 - T.L) + C2), [bSu("rumbo", 90), U("girar")], [
        bSi(si("dd", ">", 14), [rec(15 + T.r - 2 - ini), bSu("rumbo", -90), U("girar"), bR(rec(fin).n, [bSi({ l: bS("li"), op: "==", r: { k: "baja" } }, [U("recto"), ...bEspera(0.05)])])],
          [bSi(si("dd", "<", d - 1), bMover(a - sua, a), [bSi(si("dd", ">", d + 1), bMover(a, a - sua), [U("recto")])])])])]), U("cruce"), ...recto);
    } else if (k === "M") { const [a, d, f, b, c] = FACIL_AJ.M; P.push(...(K[0] === "M" ? [bHasta(si("dd", "<", 12), bMover(-c, c))] : []), bHasta(uno, [bSi(si("df", "<", f), bMover(-c, c), [bSi(si("dd", ">", d), bMover(a, b), bMover(b, a))])]), U("cruce"), ...recto); }
    if (BODEGA_L.includes(k)) {
      const s = k === "F" ? "fo" : "co", cosa = k === "T" ? si("df", "<", 9) : si(s, ">", 0);
      P.push(S("estoy", 0), S("turno", 1), bR(4, [
        S("columna", VA("turno")), U("ir a la columna"), U("mirar arriba"), U("seguir la línea"),
        bSi(cosa, [...(k === "T" || k === "E" ? [S("columna", 4)] : [bCa("columna", bS(s), "+", 1)]), ...(k === "E" ? [bSi(si("co", "==", 2), [S("piso", 90)], [S("piso", 180)])] : []), ...pinza(90),
          U("mirar abajo"), U("cruce"), U("ir a la columna"), U("mirar abajo"), ...(k === "E" ? [bSv("elevador", VA("piso")), ...bEspera(1.5)] : []), U("seguir la línea"), ...pinza(0), ...ir(12, -100), ...(k === "E" ? [bSv("elevador", 0)] : []), U("mirar arriba"), U("cruce")], [U("mirar abajo"), U("cruce")]),
        bSu("turno")]), S("columna", 5), U("ir a la columna"));
    }
  }
  P.push(...bMover(150, 150), ...bEspera(3), ...bMover(0, 0)); return { rob: "libre", arm, setup: P, loop: [], funs };
}
/* «Más robots»: [robot, al empezar, siempre, funciones]. Lo que no está aquí (y el laberinto con cámara y color a la vez) usa el programa de Cóndor, que ya es corto o no admite otro más simple */
const FACIL_C = (() => {
  const S = bPonO, U = bUsa, E = (s) => bEspera(s), si = (s, op, n) => bCo(s, op, n), va = (n, op, v) => ({ l: VA(n), op, r: typeof v === "object" ? v : bNum(v) }), luz = si("ldr", ">", 600);
  const marca = funMarca(150, 20), baja = [bSv("hombro", 90), ...E(0.4)], sube = [bSv("hombro", 0), ...E(0.35)];
  /* un solo color por vuelta: con ese foco encendido, solo brilla el cubo de ese color */
  const cubo = { name: "mirar cubo", body: [...baja, bSi(luz, [bSv("garra", 90), ...E(0.35)]), ...sube] }, deja = { name: "dejar", body: [bSv("giro", 180), ...E(0.4), ...baja, bSv("garra", 0), ...E(0.35), ...sube] };
  const lleva = { name: "llevar el cubo", body: [bSv("giro", 0), S("marca", 0), bR(6, [U("ir a la marca"), bSu("marca"), bSi(va("marca", "<", 4), [U("mirar cubo")]), bSi(va("marca", "==", VA("caja")), [U("dejar")]), U("salir")])] };
  const busca = { name: "buscar la caja", body: [bSv("giro", 180), S("marca", 0), bR(6, [U("ir a la marca"), bSu("marca"), bSi(va("marca", ">", 3), [...baja, bSi(luz, [S("caja", VA("marca"))]), ...sube]), U("salir")])] };
  const giraA = (g) => ({ name: "girar", body: [bHasta({ l: bS("rum"), op: ">", r: VA("rumbo") }, bMover(-g, g)), bHasta({ l: bS("rum"), op: "<", r: VA("rumbo") }, bMover(g, -g)), ...bMover(0, 0), ...E(0.25)] }), rumbo = (n) => [S("rumbo", n), U("girar")];
  const eje = (m, s, v, f) => [bHasta({ l: bS(s), op: ">", r: VA(v) }, [motI(m, f)]), bHasta({ l: bS(s), op: "<", r: VA(v) }, [motI(m, -f)]), motI(m, 0)];
  return {
    c_basura: ["volqueta", [bG("izq"), bL("fin"), S("color", 1), S("cruces", 4), bR(3, [
      bR(5, [bSi({ l: { k: "col" }, op: "==", r: VA("color") }, [bT("recoge")]), bG("der"), bL("cruce"), bG("izq")]), bG("izq"), { type: "rep", n: 1, v: VA("cruces"), body: [bL("cruce")] }, bG("izq"), bL("fin"), bG("izq", 180), bT("vuelca"),
      bL("fin"), bG("izq"), bL("fin"), bG("der"), bSu("color"), bSu("cruces", -2)])]],
    c_cuesta: RIVALES_C[0].p.c_cuesta, a_veloz: RIVALES_C[0].p.a_veloz,
    o_color: ["brazo", [["rojo", 4], ["verde", 5], ["azul", 6]].flatMap(([h, c]) => [bLz(h), S("caja", c), U("llevar el cubo")]).concat(bMover(0, 0)), [], [marca, funSale, cubo, deja, lleva]],
    o_cajas: ["brazo", ["rojo", "verde", "azul"].flatMap((h) => [bLz(h), U("buscar la caja"), U("llevar el cubo")]).concat(bMover(0, 0)), [], [marca, funSale, busca, cubo, deja, lleva]],
    a_rescate: ["rescatista", [bHasta(si("fre", "<", 8), [U("seguir la línea")]), U("esquivar"), bHasta(bDosN, [U("seguir la línea")]), ...bMover(110, 110), ...E(0.4), ...rumbo(26), bHasta(si("fre", "<", 5), [bSi(si("fre", "<", 70), bMover(100, 100), bMover(35, -35))]), ...bMover(0, 0), bSv("garra", 90), ...E(0.5), ...rumbo(0), bHasta(si("fre", "<", 10), bMover(140, 140)), ...bMover(0, 0), bSv("garra", 0)], [],
      [{ name: "seguir la línea", body: [sigueR(140, 40)] }, giraA(45), { name: "avanzar", body: [...bMover(110, 110), ...E(1.05)] }, { name: "esquivar", body: [...rumbo(-120), U("avanzar"), ...rumbo(-172), U("avanzar"), ...rumbo(-228), bHasta(bYa(bVeN("izq"), "o", bVeN("der")), bMover(80, 80)), ...bMover(80, 80), ...E(0.3), ...rumbo(-190)] }]],
    i_torre: ["pulpo", [S("toca", 1), bR(3, [S("x", 20), S("y", 8), U("ir"), bHasta({ l: bS("ojo"), op: "==", r: VA("toca") }, [bSu("x", 25), bSi(va("x", ">", 70), [S("x", 20), S("y", 36)]), U("ir")]), U("agarrar"), U("soltar"), bSu("toca")])], [], [{ name: "ir", body: [...eje("carro", "pox", "x", 90), ...eje("puente", "poy", "y", 90), ...E(0.3)] }, agarraP(200), sueltaP(90)]],
  };
})();
const facilDe = (q) => { const p = pruebaC(q); if (p.lab) return p.azar && p.azar[0] === "G" ? null : { rob: "libre", ...progLab(null, ideaLab(q), true) }; if (p.lib) { const f = facilL(p.mods); return f.arm.tam === "grande" ? null : f; } const v = FACIL_C[q]; return v ? { rob: v[0], setup: v[1], loop: v[2] || [], funs: v[3] || [] } : null; };
const progFacil = (q) => { const f = facilDe(q); return f && limpiarProg(f); };
