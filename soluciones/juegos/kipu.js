/* Kipu del alumno: cada nivel, en sus tres dificultades, se abre con su solución. SOLS lo pone build.mjs */
{ const abre = abrir; abrir = function (l) { if (SOLS[l.id]) DBS.prog[l.id] = copia(SOLS[l.id]); abre(l); }; }
