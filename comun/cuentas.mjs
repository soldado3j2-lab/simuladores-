/* Pone las cuentas (cuentas.js y cuentas.css) en un juego ya armado, o las quita. Lo usan granja-drones/build.mjs, fabrica/build.mjs, aplicar.mjs (Kipu) y soluciones/build.mjs.
   En un juego ya armado:   node comun/cuentas.mjs <juego.html> <granja|kipu|fabrica|equipos>
   Para sumar un juego: su ficha en JUEGOS y su nombre en CATALOGO del panel (../aprende-a-programar/tools/catalogo.mjs). */
import { readFileSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
/* pistas: { id: { f: cuándo la abrió, antes: 1 si aún no lo ganaba } }, para el aviso del panel · clave: con qué nombre guarda el juego · boton: dónde va «Entrar» · hechas: lo cumplido, con los mismos nombres del catálogo · mezcla: cómo se junta lo de dos PC (M está en cuentas.js; lo que no se nombra se toma de quien lo cambió) */
const JUEGOS = {
  granja: { clave: "granjaDrones.v2", css: "#mapa nav #ctaB{margin-left:auto}", ficha: `{ id: "granja", boton: ["#mapa nav", "beforeend"],
  hechas: (e) => [...arrC(e.aprendidas).map((i) => "a" + i), ...arrC(e.ganadas)], extra: (e) => [["Monedas", Math.round(+e.monedas) || 0]],
  mezcla: (l, n, b, M) => ({ progs: M.mapa(l.progs, n.progs, b.progs), ganadas: M.lista(l.ganadas, n.ganadas), aprendidas: M.lista(l.aprendidas, n.aprendidas), compras: M.lista(l.compras, n.compras), album: M.lista(l.album, n.album), repasos: M.lista(l.repasos, n.repasos), adornos: M.puestos(l.adornos, n.adornos, b.adornos), record: M.mayor(l.record, n.record), records: M.mapa(l.records, n.records, b.records, M.mayor), robots: M.mapa(l.robots, n.robots, b.robots), monedas: M.suma(l.monedas, n.monedas, b.monedas) }) }` },
  kipu: { clave: "kipuecuador_v1", css: '#app[data-don="jugar"] #ctaB{display:none}', ficha: `{ id: "kipu", boton: ["#lname", "beforebegin"],
  hechas: (e) => [...Object.keys(objC(e.est)).filter((k) => e.est[k]), ...Object.keys(objC(e.apr)).filter((k) => e.apr[k]).map((k) => "a_" + k)], extra: (e) => [["Estrellas", Object.values(objC(e.est)).reduce((s, x) => s + (+x || 0), 0)]],
  mezcla: (l, n, b, M) => ({ est: M.mapa(l.est, n.est, b.est, M.mayor), prog: M.mapa(l.prog, n.prog, b.prog), apr: M.mapa(l.apr, n.apr, b.apr, M.mayor) }) }` },
  /* cada fábrica (dinero, máquinas y mapa) va entera: si dos PC la cambiaron a la vez, queda la que más ha ganado */
  fabrica: { clave: "fabricaChocolate.v1", css: "@media(max-width:760px){body:not([data-pag=inicio]) #ctaB{display:none}}body:not([data-pag]) #ctaB{display:none}", antes: `const FABS = [2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => "f" + n);`, ficha: `{ id: "fabrica", pistas: (e) => e.pistas, boton: ["header", "beforeend"],
  hechas: (e) => Object.keys(objC(e.hechos)).filter((k) => e.hechos[k]), extra: (e) => [["Dinero ganado", Math.round([e, ...FABS.map((k) => e[k])].reduce((s, f) => s + (f && +f.total || 0), 0))]],
  mezcla: (l, n, b, M) => {
    const C = ["dinero", "niveles", "galpon", "color", "colores", "nombre", "record", "total", "turnos", "sig", "mapa"], saca = (o) => (o && o.mapa ? Object.fromEntries(C.map((k) => [k, o[k]])) : undefined), ig = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    const F = (l, n, b) => (!l ? n : !n ? l : !b || (!ig(l, b) && !ig(n, b)) ? { ...((+l.total || 0) > (+n.total || 0) ? l : n), record: Math.max(+l.record || 0, +n.record || 0) } : ig(l, b) ? n : l), r = { ...F(saca(l), saca(n), saca(b)) };
    for (const k of FABS) r[k] = F(saca(l[k]), saca(n[k]), saca(b[k])) || null; const may = (x, y) => (typeof (x ?? y) === "number" ? Math.max(+x || 0, +y || 0) : x || y);
    return { ...r, hechos: M.mapa(l.hechos, n.hechos, b.hechos, may), progs: M.mapa(l.progs, n.progs, b.progs), auto: M.mapa(l.auto, n.auto, b.auto), lec: M.mapa(l.lec, n.lec, b.lec), pro: M.mapa(l.pro, n.pro, b.pro), proOn: M.mapa(l.proOn, n.proOn, b.proOn), arma: M.mapa(l.arma, n.arma, b.arma), pistas: M.mapa(l.pistas, n.pistas, b.pistas, (x, y) => (!x || !y ? x || y : { ...x, f: Math.min(+x.f || Infinity, +y.f || Infinity), v: Math.max(+x.v || 1, +y.v || 1), antes: x.antes || y.antes ? 1 : 0 })), actual: l.actual };
  } }` },
  /* Equipos de Robots se llama así en la página; su carpeta y su guardado son «planta-robots» */
  equipos: { clave: "planta-robots", css: "body[data-ver=juego] #ctaB{display:none}", ficha: `{ id: "equipos", boton: ["#sonido", "beforebegin"],
  hechas: (e) => Object.keys(objC(e.hechas)).filter((k) => e.hechas[k]), extra: () => [],
  mezcla: (l, n, b, M) => ({ hechas: M.mapa(l.hechas, n.hechas, b.hechas, (x, y) => x || y), trabajo: M.mapa(l.trabajo, n.trabajo, b.trabajo), tiempo: M.mapa(l.tiempo, n.tiempo, b.tiempo, (x, y) => (x && y ? Math.min(x, y) : x || y)), nombres: M.mapa(l.nombres, n.nombres, b.nombres, (x, y, z) => M.mapa(x, y, z)) }) }` },
};
export const colegios = () => leer("../aprende-a-programar/config/servidor.txt").split("\n").filter((x) => x.includes("|") && !x.trim().startsWith("#")).map((x) => x.split("|").map((y) => y.trim())).map(([nombre, url]) => ({ nombre, url }));
const una = (t, a, b) => { if (t.split(a).length !== 2) throw new Error("Cuentas: no encuentro una sola vez " + a); return t.replace(a, () => b); };
const INI = "<!--cuentas-->", FIN = "<!--/cuentas-->";
export function sinCuentas(html) { return html.replace(/<!--cuentas-->[\s\S]*?<!--\/cuentas-->\n?/g, "").replace(/CUENTAS\.clave\((["'][\w.]+["'])\)/g, "$1"); }
export function conCuentas(html, juego) {
  const J = JUEGOS[juego]; if (!J) throw new Error("Sin ficha de cuentas: " + juego); let t = sinCuentas(html);
  const re = new RegExp(`(["'])${J.clave.replace(/\./g, "\\.")}\\1`, "g"); if (!re.test(t)) throw new Error("Cuentas: el juego ya no guarda con " + J.clave); t = t.replace(re, (m) => `CUENTAS.clave(${m})`);
  const js = `const COLEGIOS_CTA = window.COLEGIOS_PRUEBA || ${JSON.stringify(colegios())};\nconst arrC = (x) => (Array.isArray(x) ? x : []), objC = (x) => (x && typeof x === "object" ? x : {});\n${J.antes || ""}const JUEGO_CTA = ${J.ficha};\n${leer("cuentas.js").replace('"use strict";\n', "")}CUENTAS.empieza();\n${leer("../avatar/foto.js")}`;
  if (/<\/script/i.test(js)) throw new Error("cuentas.js contiene </script"); const i = t.indexOf("<script", t.indexOf("<body")), h = t.lastIndexOf("</style>", i) + 8;
  if (i < 0 || h < 8) throw new Error("Cuentas: no encuentro el código del juego"); return t.slice(0, h) + `${INI}<style>\n${leer("cuentas.css")}${J.css}\n</style>${FIN}` + t.slice(h, i) + `${INI}<script>\n"use strict";\n${js}</script>${FIN}\n` + t.slice(i);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const [, , f, juego] = process.argv; if (!f || !juego) { console.error("Uso: node comun/cuentas.mjs <juego.html> <juego>"); process.exit(1); } writeFileSync(f, conCuentas(readFileSync(f, "utf8"), juego)); console.log("Listo:", f); }
