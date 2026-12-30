/* Sonidos hechos con código: ningún archivo de audio. Mira la simulación y suena lo que cada máquina empieza a hacer.
   Nivel 0 apagado, 1 suave, 2 fuerte. Se guarda en esta computadora. */
const CLAVE = "fabrica.sonido", VOL = [0, 0.3, 0.8];
export function crearSonido() {
  let ctx = null, sale, ruidoB, fondo = null, nivel = 1, cuentas = 0; try { const g = localStorage.getItem(CLAVE); if (g !== null && VOL[+g] !== undefined) nivel = +g; } catch { /* sin guardar */ }
  /* El navegador solo deja sonar después de un toque o una tecla */
  const abrir = () => { if (!nivel) return; try { if (!ctx) { ctx = new AudioContext(); const c = ctx.createDynamicsCompressor(); sale = ctx.createGain(); sale.gain.value = VOL[nivel]; sale.connect(c).connect(ctx.destination); ruidoB = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = ruidoB.getChannelData(0); let s = 1; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823.5) - 1; } } if (ctx.state === "suspended") ctx.resume(); } catch { ctx = null; } };
  addEventListener("pointerdown", abrir, true); addEventListener("keydown", abrir, true);
  const listo = () => ctx && nivel && ctx.state === "running";
  const sube = (g, v, t, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.012, d / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };
  function tono(f, d = 0.12, v = 0.15, tipo = "sine", f2 = f, en = 0) { const t = ctx.currentTime + en, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); sube(g, v, t, d); o.connect(g).connect(sale); o.start(t); o.stop(t + d + 0.02); }
  function soplo(f, d = 0.15, v = 0.15, tipo = "bandpass", f2 = f, en = 0, q = 1) { const t = ctx.currentTime + en, o = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); o.buffer = ruidoB; o.loop = true; k.type = tipo; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f2, t + d); sube(g, v, t, d); o.connect(k).connect(g).connect(sale); o.start(t, (cuentas++ * 0.137) % 0.9); o.stop(t + d + 0.02); }
  const motor = (v, a = 150, b = 230, d = 0.22) => { tono(a, d, v * 0.4, "triangle", b); soplo(a * 6, d, v * 0.25, "bandpass", b * 6); }, clic = (v, f = 1500) => { tono(f, 0.03, v * 0.35, "square", f * 0.6); soplo(3800, 0.03, v * 0.4); }, aire = (v) => { soplo(2600, 0.16, v * 0.55, "highpass", 5200); tono(120, 0.07, v * 0.6, "sine", 70, 0.02); }, golpe = (v, f = 130) => { tono(f, 0.16, v, "sine", f * 0.4); soplo(700, 0.08, v * 0.5, "lowpass", 200); }, agua = (v, d = 0.25) => { soplo(900, d, v * 0.5, "bandpass", 1500); [420, 560, 480].forEach((f, i) => tono(f, 0.06, v * 0.22, "sine", f * 1.5, i * 0.06)); };
  const HACE = {
    recibir: (v) => tono(300, 0.09, v * 0.5, "sine", 440), subir: (v) => aire(v * 0.8), bajar: (v) => aire(v), entregar: (v) => { aire(v * 0.7); tono(440, 0.08, v * 0.35, "sine", 330, 0.05); }, soltar: (v) => { for (let i = 0; i < 6; i++) soplo(1300 + i * 170, 0.04, v * 0.35, "bandpass", 900, i * 0.035, 3); },
    girar: (v) => { soplo(240, 0.4, v * 0.8, "lowpass", 340); motor(v * 0.6, 90, 120, 0.36); }, llenar: agua, capa: agua, botella: (v) => { agua(v); tono(1250, 0.1, v * 0.16, "sine", 1700, 0.12); }, lavar: (v) => soplo(2200, 0.35, v * 0.5, "bandpass", 1700), empujar: aire, botar: aire, apartar: aire,
    mover: (v) => motor(v), ir: (v) => motor(v, 190, 280, 0.18), tomar: (v) => { motor(v * 0.8, 170, 210, 0.16); clic(v * 0.7, 900); }, poner: (v) => { motor(v * 0.8, 210, 170, 0.16); golpe(v * 0.35, 200); }, pinza: (v) => clic(v, 1100), quieta: (v) => clic(v, 1100), cerrar: (v) => { golpe(v * 0.6, 170); clic(v * 0.6); }, apilar: (v) => { motor(v, 130, 180, 0.4); golpe(v * 0.5, 110); },
    foto: (v) => { clic(v, 2400); soplo(5200, 0.06, v * 0.3, "highpass", 5200, 0.05); }, revisar: (v) => { tono(980, 0.07, v * 0.25, "sine", 980); tono(980, 0.07, v * 0.25, "sine", 980, 0.14); }, troquelar: (v) => { motor(v * 0.6, 100, 80, 0.3); }, cortar: (v) => { soplo(2900, 0.2, v * 0.4, "bandpass", 2300, 0, 6); tono(330, 0.18, v * 0.12, "sawtooth", 290); },
    romper: (v) => { motor(v, 90, 130, 0.35); for (let i = 0; i < 5; i++) soplo(1700 + i * 130, 0.03, v * 0.45, "bandpass", 1100, i * 0.06, 4); }, soplar: (v) => soplo(900, 0.2, v * 0.6, "bandpass", 2100),
    muestra: (v) => { agua(v * 0.6); tono(1500, 0.06, v * 0.2, "sine", 1900, 0.12); }, bombear: (v) => { agua(v); motor(v * 0.6, 80, 110, 0.4); }, devolver: (v) => { agua(v * 0.8); tono(260, 0.14, v * 0.3, "triangle", 180); }, tina: (v) => { soplo(900, 1.2, v * 0.3, "lowpass", 500); motor(v * 0.4, 60, 70, 0.8); }, envasar: (v) => { agua(v); aire(v * 0.6); },
    pintar: (v) => soplo(4200, 0.3, v * 0.4, "highpass", 3400), limpiar: (v) => agua(v, 0.4), secar: (v) => soplo(500, 0.6, v * 0.5, "bandpass", 850), preparar: (v) => motor(v, 110, 150, 0.5), enlatar: (v) => { motor(v, 100, 140, 0.5); golpe(v * 0.4); }, pelar: (v) => soplo(3300, 0.18, v * 0.35, "bandpass", 4500, 0, 5), pepas: (v) => clic(v, 700), congelar: (v) => [2100, 2600, 3100].forEach((f, i) => tono(f, 0.12, v * 0.1, "sine", f, i * 0.05)), paleta: (v) => { golpe(v * 0.4, 220); tono(1800, 0.14, v * 0.1, "sine", 2300, 0.06); }, sellar: (v) => { for (let i = 0; i < 4; i++) clic(v * 0.6, 1700); motor(v * 0.6, 240, 320, 0.2); }, sacar: (v) => golpe(v * 0.4, 240), pedir: (v) => { tono(660, 0.1, v * 0.3); tono(880, 0.14, v * 0.3, "sine", 880, 0.1); },
  };
  Object.assign(HACE, {
    mandar: (v) => { motor(v * 0.7, 120, 170, 0.35); clic(v * 0.5, 1000); }, avanzar: (v) => { motor(v * 0.5, 180, 220, 0.12); clic(v * 0.35, 1500); }, etiquetar: (v) => { clic(v, 2000); soplo(3600, 0.07, v * 0.3, "bandpass", 4200, 0.04, 3); }, compost: (v) => { soplo(900, 0.16, v * 0.4, "lowpass", 400); golpe(v * 0.3, 110); }, atar: (v) => { soplo(3000, 0.22, v * 0.3, "bandpass", 4200, 0, 4); clic(v * 0.7, 1300); }, armar: (v) => { motor(v * 0.7, 100, 160, 0.7); clic(v * 0.5, 1200); },
    gota: (v) => { clic(v, 1900); tono(620, 0.16, v * 0.3, "sine", 260, 0.04); }, prensar: (v) => { motor(v * 0.6, 90, 70, 0.4); golpe(v, 90); }, recocer: (v) => { soplo(420, 1.1, v * 0.35, "lowpass", 300); tono(1900, 0.2, v * 0.08, "sine", 1850, 0.8); },
    soldar: (v) => { for (let i = 0; i < 7; i++) soplo(3800 + (i % 3) * 900, 0.03, v * 0.55, "highpass", 2600, i * 0.022, 2); tono(110, 0.15, v * 0.25, "sawtooth", 105); }, instalar: (v) => { motor(v * 0.6, 200, 160, 0.14); golpe(v * 0.5, 160); clic(v * 0.7, 1500); }, montar: (v) => { for (const t of [0, 0.25, 0.5]) soplo(1500, 0.12, v * 0.35, "bandpass", 2100, t, 5); golpe(v * 0.5, 140); },
  }); HACE.soldartodo = (v) => { HACE.soldar(v); motor(v * 0.6, 150, 220, 0.6); };
  /* Nivel avanzado: suena al prender cada pin */
  const PIN = { der: "mover", izq: "mover", sube: "mover", baja: "mover", xmas: "ir", xmen: "ir", ymas: "ir", ymen: "ir", pinza: "pinza", piston: "bajar", botar: "botar", apartar: "apartar", iman: "pinza", giro: "sellar", tapadora: "cerrar", pedir: "pedir" };
  /* El silbato de vapor de la fábrica: tres notas juntas que suben un poquito, con su soplo */
  const silbato = () => { [587, 740, 880].forEach((f) => tono(f * 0.94, 0.42, 0.075, "triangle", f)); soplo(2400, 0.42, 0.09, "bandpass", 3000); };
  const JUEGO = {
    toque: () => clic(0.12, 1300), bloque: () => { tono(420, 0.05, 0.2, "triangle", 620); }, quita: () => tono(520, 0.07, 0.16, "triangle", 300), compra: () => { golpe(0.25, 180); tono(990, 0.08, 0.14, "triangle", 990, 0.06); tono(1320, 0.18, 0.14, "triangle", 1320, 0.13); }, marcha: () => { motor(0.4, 70, 190, 0.5); tono(523, 0.1, 0.12, "triangle"); tono(784, 0.16, 0.12, "triangle", 784, 0.1); }, paro: () => motor(0.35, 180, 60, 0.45),
    venta: () => { tono(1180, 0.07, 0.13, "triangle"); tono(1570, 0.2, 0.13, "triangle", 1570, 0.06); }, sinpaga: () => tono(210, 0.2, 0.14, "triangle", 140), aviso: () => { tono(330, 0.12, 0.14, "triangle"); tono(262, 0.18, 0.14, "triangle", 262, 0.12); }, averia: () => [0, 0.22, 0.44].forEach((t) => { tono(700, 0.1, 0.1, "square", 700, t); tono(520, 0.1, 0.1, "square", 520, t + 0.1); }),
    gana: () => { silbato(); [523, 659, 784, 1047].forEach((f, i) => { tono(f, i === 3 ? 0.6 : 0.16, 0.17, "triangle", f, 0.42 + i * 0.12); tono(f / 2, i === 3 ? 0.6 : 0.16, 0.09, "sine", f / 2, 0.42 + i * 0.12); }); }, zona: () => { [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tono(f, i === 6 ? 0.8 : 0.14, 0.16, "triangle", f, i * 0.11)); [262, 330, 392].forEach((f) => tono(f, 0.9, 0.07, "sine", f, 0.66)); }, pierde: () => [392, 349, 294].forEach((f, i) => tono(f, i === 2 ? 0.4 : 0.16, 0.14, "triangle", f, i * 0.16)), buzzer: () => tono(880, 0.2, 0.08, "square"),
  };
  const suena = (k) => { if (!listo()) return; JUEGO[k](); };
  /* El fondo: la banda que rueda y, si hay, una válvula abierta o un fuego */
  function ambiente(cintas, chorro, fuego) {
    if (!fondo) { if (!cintas && !chorro && !fuego) return; const hace = (tipo, f, q) => { const o = ctx.createBufferSource(), k = ctx.createBiquadFilter(), g = ctx.createGain(); o.buffer = ruidoB; o.loop = true; k.type = tipo; k.frequency.value = f; k.Q.value = q; g.gain.value = 0; o.connect(k).connect(g).connect(sale); o.start(); return g; }; fondo = { cinta: hace("lowpass", 170, 2), chorro: hace("bandpass", 1500, 0.8), fuego: hace("lowpass", 420, 0.6) }; }
    const t = ctx.currentTime; fondo.cinta.gain.setTargetAtTime(cintas ? 0.1 + Math.min(0.1, cintas * 0.006) : 0, t, 0.15); fondo.chorro.gain.setTargetAtTime(chorro ? 0.07 : 0, t, 0.03); fondo.fuego.gain.setTargetAtTime(fuego ? 0.07 : 0, t, 0.2);
  }
  const antes = new WeakMap(); let ultimo = 0, junto = 0;
  /* Una vez por cuadro. Con muchas máquinas suenan pocas a la vez, y la elegida suena más fuerte */
  function oir(sim, corre, elegida, solo) {
    if (!listo()) return; if (!corre) return ambiente(0, false, false); let cintas = 0, chorro = false, fuego = false; const t = ctx.currentTime; if (t - ultimo > 0.12) { ultimo = t; junto = 0; }
    for (const m of sim.m) {
      if (m.t === "cinta") { cintas++; continue; } if (!m.gen) continue; const cerca = m === elegida; if (m.motor && m.t !== "congelador") cintas += cerca ? 6 : 1; chorro ||= m.abierta && (cerca || !solo); fuego ||= m.fuego && (cerca || !solo);
      const a = antes.get(m) || [null, false, false, false], b = [m.act, !!m.abierta, !!m.fuego, !!m.motor]; const v = cerca ? 0.3 : solo ? 0.06 : 0.11;
      if (b[0] && (b[0] !== a[0] || m.k < a[4]) && HACE[b[0]] && (cerca || junto < 3)) { junto++; HACE[b[0]](v); } if (m.act === "troquelar" && m.k >= 0.45 && (a[4] ?? 0) < 0.45) golpe(v * 1.6, 90);
      if (m.pro) { const p = Object.keys(m.pines).filter((k) => m.pines[k]).join(); if (p !== a[5]) { const ya = (a[5] || "").split(","); for (const k of p.split(",")) if (k && !ya.includes(k) && PIN[k] && (cerca || junto < 3)) { junto++; HACE[PIN[k]](v); } } b[5] = p; }
      for (const i of [1, 2, 3]) if (b[i] !== a[i] && (cerca || junto < 3)) { junto++; clic(v, b[i] ? 1400 : 900); } b[4] = m.k || 0; antes.set(m, b);
    }
    ambiente(cintas, chorro, fuego);
  }
  let tVenta = 0; const venta = (v) => { if (!listo() || ctx.currentTime - tVenta < 0.09) return; tVenta = ctx.currentTime; JUEGO[v ? "venta" : "sinpaga"](); };
  document.addEventListener("visibilitychange", () => { if (ctx) document.hidden ? ctx.suspend() : nivel && ctx.resume(); });
  return { suena, oir, venta, get nivel() { return nivel; }, get estado() { return ctx ? ctx.state : "sin abrir"; }, get ctx() { return ctx; }, cambiar() { nivel = (nivel + 2) % 3; try { localStorage.setItem(CLAVE, nivel); } catch { /* sin guardar */ } abrir(); if (sale) sale.gain.value = VOL[nivel]; suena("compra"); return nivel; } };
}
