/* Solo en la versión del profesor: el botón «Ver solución». «SOLUCIONES» lo pone build.mjs desde soluciones.json, que es privado. */
const bSol = document.createElement("button"); bSol.id = "bSol"; $("#barra").insertBefore(bSol, $("#cuenta")); $("#barra").style.flexWrap = "wrap";
let mio = null, parte = 0; /* mio: el programa que había antes de ver la solución */
/* «Agua para tres» son dos programas: el segundo depende de los números que salieron al medir */
const medidas = () => (M.id === "u4e" ? $$("#lineas li").map((n) => +n.textContent) : []), otraParte = () => mio && parte === 1 && medidas().length === 8;
function solucionDe(id) {
  if (id !== "u4e") { const s = SOLUCIONES[id]; return Array.isArray(s) ? { setup: s } : s; }
  const { medir, paso, seca, fin } = SOLUCIONES.u4e, l = medidas(); if (!otraParte()) return { setup: medir };
  return { setup: [0, 4].flatMap((f) => [...l.slice(f, f + 4).flatMap((n) => [paso, ...(n > 700 ? seca : [])]), ...fin]) };
}
function rotulo() { bSol.hidden = !SOLUCIONES[M.id]; bSol.textContent = otraParte() ? "Ver la segunda parte" : mio ? "Volver a lo mío" : "Ver solución"; bSol.setAttribute("aria-pressed", String(!!mio)); }
bSol.onclick = () => {
  if (corriendo) return; $("#gano").hidden = true;
  if (mio && !otraParte()) { prog = mio; mio = null; cambiar(); decir("Este es el programa que tenías."); rotulo(); return; }
  const s = solucionDe(M.id); parte = mio ? 2 : 1; mio = mio || prog; prog = Object.fromEntries(["setup", "loop", "fun", "dos"].map((k) => [k, limpiar(armar(s[k]), M)])); pintar(); $("#wsp").scrollTop = 0;
  decir(M.id !== "u4e" ? "Esta es una solución. Puede haber otras." : parte === 1 ? "Son dos programas. Este mide: toca Iniciar y después «Ver la segunda parte»." : "Este riega las 3 que pasaron de 700."); rotulo();
};
{ const abre = abrir, corre = iniciar; abrir = (id) => { mio = null; abre(id); rotulo(); }; iniciar = async () => { await corre(); rotulo(); }; rotulo(); }
$("#fps").style.display = "block"; /* cuadros por segundo: para probar las computadoras del laboratorio */
