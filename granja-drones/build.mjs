/* Une todo en granja-drones.html: un solo archivo, sin internet.   node build.mjs */
import { conCuentas } from "../comun/cuentas.mjs";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const leer = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const partes = {
  LETRA: leer("../aprende-a-programar/src/css/letra.css"), ESTILO: leer("src/estilo.css") + leer("src/feria.css"),
  JS: ["motor/codigo.js", "motor/mundo3d.js", "motor/banco.js", "motor/maquetas.js", "src/misiones.js", "src/taller.js", "src/biomas.js", "src/bloques.js", "src/kit.js", "src/granja.js", "src/fauna.js", "src/juego.js", "src/ayudas.js", "src/placa.js", "src/cable.js", "src/mesa.js", "src/memoria.js", "src/protoboard.js", "src/maquetas.js", "src/mimesa.js", "src/repasos.js", "src/letreros.js", "src/paginas.js", "src/arranque.js"].map(leer).join("\n"),
};
/* Los dibujos y la letra de los títulos van adentro del archivo, una sola vez */
const dentro = (f, tipo) => `url(data:${tipo};base64,${readFileSync(new URL("src/img/" + f, import.meta.url)).toString("base64")})`;
partes.ESTILO = partes.ESTILO.replace(/\/\*(PORTADA|MAPA|MAPA_ALTO|SIEMBRA|SIEMBRA_ALTA|LETRA_FERIA)\*\//g, (_, k) => ({ SIEMBRA: () => dentro("siembra.webp", "image/webp"), SIEMBRA_ALTA: () => dentro("siembraAlto.webp", "image/webp"), PORTADA: () => dentro("portada.webp", "image/webp"), MAPA: () => dentro("mapa.webp", "image/webp"), MAPA_ALTO: () => dentro("mapaAlto.webp", "image/webp"), LETRA_FERIA: () => dentro("caprasimo.woff2", "font/woff2") })[k]());
/* Las fotos de las tarjetas van adentro del archivo */
partes.JS = `const FOTOS_P = ${JSON.stringify(Object.fromEntries(["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "selva", "sabana", "pantano"].map((k) => [k, "data:image/webp;base64," + readFileSync(new URL(`src/img/${k}.webp`, import.meta.url)).toString("base64")])))};\n` + partes.JS;
/* El Banco apaga las sombras con más de 300 objetos; aquí el límite sube. Si la PC es lenta, el medidor del motor las apaga igual. */
const limite = "def.objetos.length > 300";
if (partes.JS.split(limite).length !== 2) throw new Error("mundo3d.js cambió: buscar dónde está ahora el límite de 300 objetos");
partes.JS = partes.JS.replace(limite, "def.objetos.length > 9000");
const lejos = "Math.min(1100, cam.dist)"; if (!partes.JS.includes(lejos)) throw new Error("mundo3d.js cambió: buscar el límite de distancia de la cámara");
partes.JS = partes.JS.replaceAll(lejos, "Math.min(2200, cam.dist)"); /* la granja es más grande que el banco */
/* El motor hace redondas las esferas y los cilindros aunque tengan otro ancho. Con «oval» se respeta: así los animales no salen gordos */
const forma = "const m = formaDe(o), c = hex(o.c)"; if (partes.JS.split(forma).length !== 2) throw new Error("mundo3d.js cambió: buscar dónde se arma cada forma");
partes.JS = partes.JS.replace(forma, "const m = formaDe(o); if (o.oval) { const k = o.t[1] / o.t[0]; for (let i = 1; i < m.v.length; i += 3) { m.v[i] *= k; m.n[i] /= k; } } const c = hex(o.c)");
/* Los bloques se ven igual que en Code Island y los demás juegos: ver ../comun/bloques.css */
partes.ESTILO += leer("../comun/bloques.css") + leer("../comun/granja.css");
const html = leer("src/pagina.html").replace(/\/\*(LETRA|ESTILO|JS)\*\//g, (_, k) => partes[k]);
writeFileSync(new URL("granja-drones.html", import.meta.url), conCuentas(html, "granja")); /* la del profesor, más abajo, va sin cuentas */
console.log("granja-drones.html:", (Buffer.byteLength(html) / 1000).toFixed(0), "KB");

/* La versión del profesor: el mismo juego con todo abierto. Está en .gitignore: no se publica. Su clave es otra para no tocar el avance de un alumno en la misma computadora */
const SOL = existsSync(new URL("soluciones.json", import.meta.url)) && JSON.parse(leer("soluciones.json"));
const profe = [
  ['CLAVE = "granjaDrones.v2"', 'CLAVE = "granjaDrones.profesor"'],
  ["const hecho = (q) =>", "guardado.aprendidas = TODAS.map((u, i) => i); guardado.ganadas = TODAS.flatMap((u) => u.ejercicios.map((q) => q.id)); guardado.monedas = 9999;\nconst hecho = (q) =>"],
  ['<button id="pSig"${acabada ? "" : " disabled"}>', '<button id="pSig">'],
  ['TITULO_JUEGO = "Granja de drones"', 'TITULO_JUEGO = "Granja de drones · Profesor"'], ["<title>Granja de drones</title>", "<title>Granja de drones · Profesor</title>"],
  ["</script></body>", `</script><script>const SOLUCIONES = ${JSON.stringify(SOL ? { ...SOL.nuevas, u4e: SOL.u4e } : {})};\n${leer("src/profesor.js")}</script></body>`],
].reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw new Error("Versión del profesor: no encuentro una sola vez " + a); return t.replace(a, () => b); }, html);
writeFileSync(new URL("granja-profesor.html", import.meta.url), profe);
console.log("granja-profesor.html: privado, no se publica" + (SOL ? "" : " (sin soluciones: falta soluciones.json)"));
