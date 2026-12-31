/* Arma index.html: un solo archivo, sin internet.   node build.mjs */
import { build } from "esbuild"; import { readFileSync, writeFileSync } from "node:fs";
const ruta = (f) => new URL(f, import.meta.url).pathname, leer = (f) => readFileSync(ruta(f), "utf8");
const letra = [500, 700].map((w) => `@font-face{font-family:"Rubik";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(ruta(`node_modules/@fontsource/rubik/files/rubik-latin-${w}-normal.woff2`)).toString("base64")}) format("woff2")}`).join("\n") + leer("../aprende-a-programar/src/css/letra.css").match(/@font-face\{font-family:'Baloo 2'[^}]*\}/)[0];
const r = await build({ entryPoints: [ruta("src/juego.js")], bundle: true, minify: true, format: "iife", target: "es2020", write: false, legalComments: "none", charset: "utf8" });
const partes = { LETRA: letra, ESTILO: leer("../comun/bloques.css") + leer("../comun/fabrica.css") + leer("src/estilo.css"), JS: "/* Incluye three.js, licencia MIT, © three.js authors. Letras Rubik y Baloo 2, licencia OFL */" + r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script") };
const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]); writeFileSync(ruta("index.html"), html); console.log("index.html", Math.round(html.length / 1024) + " KB");
