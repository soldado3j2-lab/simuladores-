/* Code Island. La versión profe ya carga la solución al abrir una misión, y trae la grabación de teclas */
window.SOLU = {
  todo() { return [...GAME_ORDER, "apr", ...JUEGOS_PAUSADOS].flatMap((g) => GAMES[g].levels.map((l, i) => ({ g, l, i }))).filter((q) => q.l.sol); },
  lista() { const antes = GAME, r = this.todo().map(({ g, l }) => { GAME = g; const w = GAMES[g].worlds[l.world] || {}, demo = Array.isArray(l.demo) && l.demo.length;
    return { id: g + "/" + l.id, juego: g === "robo" ? "" : GAMES[g].name, grupo: w.name || "", nombre: [etiquetaNivel(l), l.title].filter(Boolean).join(" · "), sola: demo ? 1 : 0, nota: l.editor ? "Es el editor de niveles: la solución es solo un ejemplo." : "" }; }); GAME = antes; return r; },
  busca(id) { return this.todo().find((q) => q.g + "/" + q.l.id === id); },
  abrir(id) { const q = this.busca(id); if (playing) stopGame(); GAME = q.g; openLevel(q.l, q.i); },
  jugar() { if (level && level.demo) demoIniciar(); },
};
