/* Une todo en granja-drones.html: un solo archivo, sin internet.   node build.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const partes = {
  LETRA: leer("../aprende-a-programar/src/css/letra.css"), ESTILO: leer("src/estilo.css"),
  JS: ["motor/codigo.js", "motor/mundo3d.js", "src/misiones.js", "src/bloques.js", "src/granja.js", "src/juego.js"].map(leer).join("\n"),
};
const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]);
writeFileSync(new URL("granja-drones.html", import.meta.url), html);
console.log("granja-drones.html:", (Buffer.byteLength(html) / 1000).toFixed(0), "KB");
