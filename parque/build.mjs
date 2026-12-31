/* Arma index.html (alumnos) y parque-profesor.html (privado): un solo archivo cada uno, sin internet.   node build.mjs */
import { build } from "esbuild"; import { existsSync, readFileSync, writeFileSync } from "node:fs";
const ruta = (f) => new URL(f, import.meta.url).pathname, leer = (f) => readFileSync(ruta(f), "utf8"), sol = existsSync(ruta("soluciones.json")) ? leer("soluciones.json") : null;
const shri = `/* Shrikhand, SIL Open Font License 1.1 */@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,${readFileSync(ruta("node_modules/@fontsource/shrikhand/files/shrikhand-latin-400-normal.woff2")).toString("base64")}) format("woff2")}`;
for (const [sale, profe] of [["index.html", false], ["parque-profesor.html", true]]) {
  if (profe && !sol) { console.log("Sin soluciones.json: no se arma la versión del profesor."); continue; }
  const r = await build({ entryPoints: [ruta("src/juego.js")], bundle: true, minify: true, format: "iife", target: "es2021", write: false, legalComments: "none", charset: "utf8", define: { SOLUCIONES: profe ? JSON.stringify(JSON.parse(sol)) : "null" } });
  const partes = { LETRA: leer("../aprende-a-programar/src/css/letra.css") + shri, ESTILO: leer("../comun/bloques.css") + leer("../comun/fabrica.css") + leer("src/estilo.css"), JS: "/* Incluye three.js, licencia MIT, © three.js authors */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") };
  const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]); writeFileSync(ruta(sale), html); console.log(sale, Math.round(html.length / 1024) + " KB");
}
