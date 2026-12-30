/* Arma index.html: un solo archivo, sin internet.   node build.mjs
   Las cuentas salen de ../comun/cuentas.js. Si esa parte todavía no está en la carpeta, el creador se arma sin cuentas y guarda solo en la PC. */
import { build } from "esbuild"; import { existsSync, readFileSync, writeFileSync } from "node:fs";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8"), ruta = (f) => new URL(f, import.meta.url).pathname;
const r = await build({ entryPoints: [ruta("src/inicio.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8" });
let cuentas = "", ctacss = ""; const con = existsSync(ruta("../comun/cuentas.mjs"));
if (con) {
  const { colegios } = await import("../comun/cuentas.mjs");
  /* cada quien cambia solo lo suyo, así que juntar dos PC es juntar los avatares por usuario */
  cuentas = `<script>\n"use strict";\nconst COLEGIOS_CTA = window.COLEGIOS_PRUEBA || ${JSON.stringify(colegios())};\nconst JUEGO_CTA = { id: "avatar", boton: ["#listo", "beforebegin"], hechas: () => [], mezcla: (l, n, b, M) => ({ av: M.mapa(l.av, n.av, b.av), pre: M.lista(l.pre, n.pre) }) };\n${leer("../comun/cuentas.js").replace('"use strict";\n', "")}if (!location.search.includes("foto")) CUENTAS.empieza();\n</script>\n<script>\n${leer("foto.js")}</script>`;
  ctacss = leer("../comun/cuentas.css");
}
const partes = { LETRA: leer("../aprende-a-programar/src/css/letra.css").split("\n").filter((x) => !x.includes("Iconos CI")).join("\n"), ESTILO: leer("src/estilo.css"), CTACSS: ctacss, JS: "/* Incluye three.js, licencia MIT, © three.js authors */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") };
const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|CTACSS|JS)\*\//g, (_, k) => partes[k]).replace("<!--CUENTAS-->", () => cuentas); writeFileSync(ruta("index.html"), html); console.log("index.html", Math.round(html.length / 1024) + " KB", con ? "con cuentas" : "sin cuentas");
