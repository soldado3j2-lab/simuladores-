/* Pone la letra y los bloques de Code Island en un juego ya armado, justo antes de </head>. A Kipu le pone también las cuentas (cuentas.mjs). Se puede correr varias veces.
   node comun/aplicar.mjs <juego.html> <kipu|fabrica|granja|taller>
   La granja, el taller y la fábrica ya lo hacen en su build; Kipu se arma en otra rama y se corre después de armarlo. */
import { readFileSync, writeFileSync } from "node:fs"; import { conCuentas, sinCuentas } from "./cuentas.mjs";
const [, , f, juego] = process.argv, leer = (x) => readFileSync(new URL(x, import.meta.url), "utf8");
if (!f || !juego) { console.error("Uso: node comun/aplicar.mjs <juego.html> <juego>"); process.exit(1); }
const antes = sinCuentas(readFileSync(f, "utf8")).replace(/<style id="comun">[\s\S]*?<\/style>\n?/, ""), i = antes.indexOf("</head>"), j = antes.indexOf("</style>") + 8, en = i > 0 ? i : j;
if (en < 8) throw new Error("No encuentro dónde poner los estilos en " + f);
const letra = /font-family:\s*["']?Baloo 2/.test(antes.split("</style>")[0].split("@font-face")[1] || "") ? "" : leer("../aprende-a-programar/src/css/letra.css");
const sale = antes.slice(0, en) + `<style id="comun">\n${letra}\n${leer("bloques.css")}${leer(juego + ".css")}</style>\n` + antes.slice(en); writeFileSync(f, juego === "kipu" && !/-profe/.test(f) ? conCuentas(sale, juego) : sale); console.log("Listo:", f);
