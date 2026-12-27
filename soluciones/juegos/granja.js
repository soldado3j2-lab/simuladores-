/* Granja de drones. La versión del profesor ya trae SOLUCIONES y el botón «Ver solución» */
window.SOLU = {
  lista() {
    const r = []; for (const i of RUTA) { const u = TODAS[i], g = "Unidad " + (RUTA.indexOf(i) + 1) + " · " + (u.concepto || u.lugar || "");
      for (const q of [...u.aprende, ...u.ejercicios]) if (SOLUCIONES[q.id]) r.push({ id: q.id, grupo: g, nombre: [q.pagina !== undefined ? "Aprende: arreglar el programa" : NIVELES[q.nivel] ? NIVELES[q.nivel].nombre : "", q.titulo].filter(Boolean).join(" · "),
        nota: q.id === "u4e" ? "Son dos programas: toca Iniciar y después «Ver la segunda parte»." : q.pregunta && typeof q.pregunta === "string" ? "Al final pregunta un número: sale de lo que midió el dron." : "" }); }
    return r;
  },
  abrir(id) { if (corriendo) $("#run").click(); const ya = () => { if (corriendo) return setTimeout(ya, 80); $("#gano").hidden = true; delete guardado.progs[id]; abrir(id); bSol.click(); }; ya(); },
};
