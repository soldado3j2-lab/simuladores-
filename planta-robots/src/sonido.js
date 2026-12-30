/* Sonidos hechos con código, sin archivos: motor de la banda, movimiento del brazo, pinza, avisos, alarma y premio */
export function crearSonido() {
  let ctx = null, sale, si = true, mot = null; try { si = localStorage.getItem("planta-robots.sonido") !== "no"; } catch { /* sin guardar */ }
  const abrir = () => { if (!si || ctx) return void (ctx?.state === "suspended" && ctx.resume()); try { ctx = new AudioContext(); sale = ctx.createGain(); sale.gain.value = 0.35; sale.connect(ctx.createDynamicsCompressor()).connect(ctx.destination); mot = [55, 92].map((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? "triangle" : "sawtooth"; o.frequency.value = f; g.gain.value = 0; o.connect(g).connect(sale); o.start(); return { o, g }; }); } catch { ctx = null; } };
  addEventListener("pointerdown", abrir, true); addEventListener("keydown", abrir, true);
  const nota = (f, d = 0.1, v = 0.2, tipo = "sine", en = 0, f2 = f) => { if (!ctx || !si) return; const t = ctx.currentTime + en, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(sale); o.start(t); o.stop(t + d + 0.02); };
  return {
    motores(banda, brazo) { if (!mot) return; mot[0].g.gain.setTargetAtTime(si ? banda * 0.06 : 0, ctx.currentTime, 0.05); mot[1].g.gain.setTargetAtTime(si && brazo ? 0.12 : 0, ctx.currentTime, 0.04); mot[1].o.frequency.setTargetAtTime(brazo ? 130 : 92, ctx.currentTime, 0.08); },
    pinza: () => nota(900, 0.05, 0.12, "square", 0, 500), aviso: () => { nota(1200, 0.05, 0.12); nota(1600, 0.06, 0.12, "sine", 0.06); }, bien: () => nota(520, 0.14, 0.18, "triangle", 0, 780), falla: () => { for (let i = 0; i < 3; i++) nota(420, 0.16, 0.2, "square", i * 0.24, 300); }, gana: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, 0.28, 0.2, "triangle", i * 0.12)),
    get si() { return si; }, cambiar() { si = !si; try { localStorage.setItem("planta-robots.sonido", si ? "si" : "no"); } catch { /* sin guardar */ } abrir(); return si; },
  };
}
