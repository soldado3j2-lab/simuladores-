/* Unas manos de mentira para el kit: lo mueven según el ejercicio. Las usan las dos pruebas (en el navegador se copia su texto) */
export function manos(s, id) {
  const k = s.kit, t = s.t; if (id === "13d") { const m = s.m.find((q) => q.t === "brazoang"), va = m.mano ? 100 : 0, listo = Math.abs(m.ang.b - va) < 3 && m.ang.a > 50; k.kperilla = Math.round((va / 180) * 1023); k.kboton = listo && !m.mano ? 1 : 0; k.kboton2 = listo && m.mano ? 1 : 0; return; }
  if (id === "19b") k.kinclina = 1; if (id === "24a") k.kboton = t > 1 && t < 1.5 ? 1 : 0;
  if (id[0] === "9") Object.assign(k, { kboton: Math.floor(t) % 2, kperilla: 800, kluz: Math.floor(t / 7) % 2 ? 100 : 800 });
}
