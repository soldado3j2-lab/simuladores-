/* Va a una pantalla con los botones que usaría un estudiante: «volver» hasta ver las pestañas, la pestaña y el paso */
const DE = { "#tArmar": "#tRobot", "#tConectar": "#tRobot", "#tProgramar": "#tRobot", "#tTorneo": "#tCorrer" };
const ve = (p, q) => p.evaluate((q) => { const e = document.querySelector(q); return !!e && !!e.getClientRects().length; }, q);
module.exports = async (p, q) => {
  if (await ve(p, q)) return p.click(q); const tab = DE[q] || q;
  if (tab !== q && (await ve(p, tab))) { await p.click(tab); if (await p.$("#dlg[open]")) await p.click("#dlg form button"); return p.click(q); }
  for (let i = 0; i < 4 && !(await ve(p, "#tabs")); i++) { if (await ve(p, "#bVolver")) await p.click("#bVolver"); else await p.click('.atajos [data-ir="misiones"]'); }
  if (tab !== q) { await p.click(tab); if (await p.$("#dlg[open]")) await p.click("#dlg form button"); } if (!(await p.$eval(q, (e) => e.classList.contains("on")))) await p.click(q);
};
/* Abre un reto desde el mapa */
module.exports.reto = async (p, id) => { await module.exports(p, "#tMisiones"); await p.click(`[data-reto="${id}"]`); await p.click(`.fichaR [data-mis="${id}"]`); };
