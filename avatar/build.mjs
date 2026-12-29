/* Arma index.html: un solo archivo, sin internet.   node build.mjs */
import { build } from "esbuild"; import { readFileSync, writeFileSync } from "node:fs";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8"), ruta = (f) => new URL(f, import.meta.url).pathname;
const r = await build({ entryPoints: [ruta("src/app.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8" });
const partes = { LETRA: leer("../aprende-a-programar/src/css/letra.css"), ESTILO: leer("src/estilo.css"), JS: "/* Incluye three.js, licencia MIT, © three.js authors */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") };
const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]); writeFileSync(ruta("index.html"), html); console.log("index.html", Math.round(html.length / 1024) + " KB");
