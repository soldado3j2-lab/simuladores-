/* Arma index.html (alumnos) y fabrica-profesor.html (privado): un solo archivo cada uno, sin internet.   node build.mjs */
import { conCuentas } from "../comun/cuentas.mjs"; import { build } from "esbuild"; import { existsSync, readFileSync, writeFileSync } from "node:fs";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8"), ruta = (f) => new URL(f, import.meta.url).pathname;
const sol = existsSync(ruta("soluciones.json")) ? leer("soluciones.json") : null;
for (const [sale, profe] of [["index.html", false], ["fabrica-profesor.html", true]]) {
  if (profe && !sol) { console.log("Sin soluciones.json: no se arma la versión del profesor."); continue; }
  const r = await build({ entryPoints: [ruta("src/juego.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8", define: { SOLUCIONES: profe ? JSON.stringify(JSON.parse(sol)) : "null" } });
  const js = "/* Incluye three.js, licencia MIT, © three.js authors */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script"), partes = { LETRA: leer("../aprende-a-programar/src/css/letra.css"), ESTILO: leer("src/estilo.css") + leer("../comun/bloques.css") + leer("../comun/fabrica.css"), JS: js };
  const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]); writeFileSync(ruta(sale), profe ? html : conCuentas(html, "fabrica")); console.log(sale, Math.round(html.length / 1024) + " KB");
}
