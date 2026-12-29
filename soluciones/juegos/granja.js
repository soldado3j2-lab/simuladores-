/* Granja del alumno: todo abierto y cada ejercicio con su solución. SOLS lo pone build.mjs */
cierre = () => "";
{
  const pon = (s) => { prog = Object.fromEntries(["setup", "loop", "fun", "dos"].map((k) => [k, limpiar(armar(s[k]), M)])); pintar(); $("#wsp").scrollTop = 0; }, abre = abrir, corre = iniciar; let parte = 0;
  abrir = function (id) { abre(id); parte = 0; const s = SOLS[id]; if (s) pon(id === "u4e" ? { setup: s.medir } : Array.isArray(s) ? { setup: s } : s); };
  /* «Agua para tres» son dos programas: el segundo sale de los números que midió el primero */
  iniciar = async function () {
    await corre(); if (M.id !== "u4e" || parte) return; const l = $$("#lineas li").map((n) => +n.textContent), { paso, seca, fin } = SOLS.u4e; if (l.length !== 8) return;
    parte = 1; pon({ setup: [0, 4].flatMap((f) => [...l.slice(f, f + 4).flatMap((n) => [paso, ...(n > 700 ? seca : [])]), ...fin]) });
  };
  if (fuera()) pintaP(); else abrir(M.id);
}
