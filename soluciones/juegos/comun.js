/* Puente entre la página «Soluciones» y un juego: pide la lista, abre un ejercicio con su solución y lo hace jugar.
   Cada juego define antes  window.SOLU = { lista(), abrir(id), jugar?(id) } */
{
  const manda = (m) => { if (parent !== window) parent.postMessage({ solu: 1, ...m }, "*"); };
  const abre = (id) => { try { SOLU.abrir(id); manda({ abierto: id }); } catch (e) { manda({ abierto: id, error: String(e.message || e) }); throw e; } };
  addEventListener("message", (e) => { const d = e.data; if (parent === window || e.source !== parent || !d || !d.solu) return; if (d.abrir) abre(d.abrir); if (d.jugar) SOLU.jugar(d.jugar); });
  const h = decodeURIComponent(location.hash.slice(1)); if (h) setTimeout(() => abre(h), 50);
}
