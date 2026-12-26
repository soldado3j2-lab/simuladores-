/* Una solución por misión, para comprobar que se puede ganar. No va dentro del juego. */
const n = (x) => ({ k: "num", n: x }), M = (i, d) => ({ type: "mover", i: n(i), d: n(d) }), W = (s) => ({ type: "wait", s });
const negro = (pin, si, no) => ({ type: "ifx", cond: { l: { k: "dig", pin }, op: "==", r: { k: "alta" } }, then: si, other: no });
const blanco = (pin, si, no) => ({ type: "ifx", cond: { l: { k: "dig", pin }, op: "==", r: { k: "baja" } }, then: si, other: no }), cerca = (cm, si, no) => ({ type: "ifx", cond: { l: { k: "us" }, op: "<", r: n(cm) }, then: si, other: no });
const borde = (no) => [blanco(2, [M(-180, -180), W(0.35), M(170, -170), W(0.35)], [blanco(3, [M(-180, -180), W(0.35), M(-170, 170), W(0.35)], no)])];
module.exports = (T) => ({
  borde: () => ({ setup: [], loop: borde([M(150, 150)]) }),
  buscar: () => ({ setup: [], loop: borde([cerca(80, [M(180, 180)], [M(130, -130)])]) }),
  /* primero mira al rival y después el borde: así no deja de empujar justo al final */
  empujar: () => ({ setup: [], loop: [cerca(80, [M(255, 255)], borde([M(130, -130)]))] }),
  ruedas: () => ({ setup: [], loop: [M(150, 150)] }),
  /* cada robot necesita sus propios tiempos: se buscan probando, como hará el estudiante */
  parar: (r, gana, llega) => {
    const P = (a, g, b) => ({ setup: [M(150, 150), W(a), M(0, 150), W(g), M(150, 150), W(b), M(0, 0)], loop: [] }), busca = (f, a, b) => { for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (f(m)) b = m; else a = m; } return +b.toFixed(2); };
    const g = busca((x) => llega(P(0.8, x, 0.3)).a > Math.PI / 2, 0.05, 2), a = busca((x) => llega(P(x, g, 0.3)).x > 10, 0.2, 4), b = busca((x) => llega(P(a, g, x)).y > 36, 0.2, 4), p = P(a, g, b); return gana(p) ? p : null; },
  ver: () => ({ setup: [], loop: [negro(2, [M(0, 0)], [M(130, 130)])] }),
  seguir: () => ({ setup: [], loop: [negro(2, [M(0, 140)], [negro(3, [M(140, 0)], [M(150, 150)])])] }),
  memoria: () => T.ejemploProg("memoria"),
});
