/* Kipu por el Ecuador. En los niveles con teclado, un robot de prueba aprieta las teclas programadas:
   «bot» en los fáciles y «guion» en los difíciles (los mismos de kipu-ecuador/tests) */
{
  const TECLAS = [["KeyD", "KeyA", "KeyW", "KeyS", "Space", "KeyE"], ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Enter", "KeyP"]];
  /* Cada función es un generador: pone las teclas y cede un cuadro */
  function* conBot(S, bots) {
    const e = [0, 0].map(() => ({ i: 0, n: 0, sube: 0 }));
    for (;;) {
      S.teclas.clear();
      S.bots.forEach((b, i) => {
        const P = bots[i] || [], q = e[i]; if (q.i >= P.length) return; const [k, a, c] = P.slice(q.i, q.i + 3), K = TECLAS[i]; q.n++; const sig = () => { q.i += 3; q.n = 0; };
        const ir = () => { const dx = a - b.x, dz = c - b.z; if (Math.abs(dx) > .07) S.teclas.add(dx > 0 ? K[0] : K[1]); if (Math.abs(dz) > .07) S.teclas.add(dz < 0 ? K[2] : K[3]); return Math.abs(dx) <= .07 && Math.abs(dz) <= .07; };
        if (k === "ir") { if (ir()) sig(); }
        else if (k === "salta") { if (!q.sube) { S.teclas.add(K[4]); if (b.suelo) q.v = 1; else if (q.v) q.sube = 1; } if (ir() && b.suelo && q.sube) { q.sube = q.v = 0; sig(); } }
        else if (k === "coge") { S.teclas.add(K[5]); if (q.n > 3) sig(); }
        else if (k === "abre") { if (S.open[a]) sig(); }
        else if (k === "pasa") { if (S.bots[1 - i].x > a) sig(); }
        else if (k === "tecla") { if (q.n <= 2) S.teclas.add(a); if (q.n > 8) sig(); }
        else if (k === "cierra") { if (!S.open[a]) sig(); }
        else if (k === "sube") { if (S.bots[1 - i].y > a) sig(); }
        else if (k === "balsa") { if (S.bal.lado === a && !S.bal.mov && q.n > 10) sig(); }
        else if (k === "hasta") { const [ej, v] = c, s = q.s0 ?? (q.s0 = Math.sign(v - b[ej]) || 1); if ((v - b[ej]) * s > .05) S.teclas.add(a); else { q.s0 = undefined; sig(); } }
        else if (k === "espera") { if (q.n > a) sig(); }
      });
      yield;
    }
  }
  function* conGuion(S, guion, progs) {
    const lim = 60 * 60, tm = (i, t, d) => { const h = progs[i].find((h) => h.t === "K" && h.b[0] && h.b[0].t === t && (!d || h.b[0].d === d) && h.b.filter((n) => n.t === "mv").length < 2); return h ? h.k : "-"; };
    for (const g of guion) {
      let f = 0; S.teclas.clear();
      if (g[0] === "f") { while (!g[1](S) && f++ < lim) yield; if (f >= lim) return; continue; }
      const [i, k, a, c, v] = g, b = S.bots[i];
      if (k === "t") { S.teclas.add(a); for (let j = 0; j < 4; j++) yield; S.teclas.clear(); if (c) for (let j = 0; j < c; j++) yield; else { let q = 0; while (q < 20 && f++ < lim) { yield; q = S.hilos.flat().length || S.msgs.length ? 0 : q + 1; } } continue; }
      if (k === "x") { for (let j = 0; j < 30; j++) yield; continue; }
      if (k === "m") { const s = Math.sign(v - b[c]) || 1; while ((v - b[c]) * s > .05 && f++ < 900) { S.teclas.clear(); for (const q of a.split(" ")) S.teclas.add(q); yield; } S.teclas.clear(); for (let j = 0; j < 25; j++) yield; if (f >= 900) return; continue; }
      let sube = 0;
      for (; f < 900; f++) { S.teclas.clear(); const dx = a - b.x, dz = c - b.z, lx = Math.abs(dx) < .07, lz = Math.abs(dz) < .07; if (k === "salta" && !sube) { S.teclas.add(tm(i, "sa")); if (!b.suelo) sube = 1; } if (lx && lz && b.suelo && (k === "ir" || sube)) break; if (!lx) S.teclas.add(tm(i, "mv", dx > 0 ? "der" : "izq")); if (!lz) S.teclas.add(tm(i, "mv", dz < 0 ? "fon" : "fre")); yield; }
      S.teclas.clear(); for (let j = 0; j < 6; j++) yield; if (f >= 900) return;
    }
  }
  let sola = false, de = null, gen = null; const paso = pasoTecla;
  pasoTecla = function (S) { if (sola) { if (de !== S) { de = S; gen = L.guion ? conGuion(S, L.guion, PR) : conBot(S, L.bot); } gen.next(); } return paso(S); };
  const todos = () => NIVELES.flatMap((l) => todasDe(l).filter(Boolean));
  window.SOLU = {
    lista() { return todos().map((l) => { const b = baseDe(l), t = SITIO[b.pr]; return { id: l.id, grupo: t ? t.nom : b.pr, nombre: b.n + (OTRAS[b.id] ? " · " + DIFIC[l.dif || 0] : ""), sola: 1, nota: l.modo === "tecla" ? "Se juega con el teclado. «Verla jugar» aprieta las teclas sola." : "" }; }); },
    abrir(id) { const l = todos().find((q) => q.id === id); sola = false; $("win").hidden = true; $("apr").hidden = true; DBS.dif = l.dif || 0; DBS.prog[id] = copia(l.sol); if (juego) parar(); abrir(l); PR = copia(l.sol); pintar(); },
    jugar() { $("win").hidden = true; if (juego) parar(); sola = L.modo === "tecla"; de = null; juegoPiezas = true; empezar(false); },
  };
  $("run").addEventListener("click", () => { sola = false; }, true); $("brst").addEventListener("click", () => { sola = false; }, true);
}
