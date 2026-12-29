/* Lámina con muchos muñecos juntos, para revisar piezas a ojo.   node lamina.mjs salida.png "C.LISTOS.map((x) => x.r)" '{"cols":6}'    (C es el catálogo) */
import { build } from "esbuild"; import { createRequire } from "node:module"; import { execFileSync } from "node:child_process";
const req = createRequire(import.meta.url); let pw; try { pw = req("playwright"); } catch { pw = req(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim() + "/playwright"); }
const [sale = "capturas/lamina.png", que = "C.LISTOS.map((x) => x.r)", o = '{"cols":6}'] = process.argv.slice(2), r = await build({ entryPoints: [new URL("lamina.js", import.meta.url).pathname], bundle: true, format: "iife", write: false });
const b = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1800, height: 1400 } }); await p.setContent("<body></body>"); await p.addScriptTag({ content: r.outputFiles[0].text });
console.log(sale, JSON.stringify(await p.evaluate(`lamina(${que},${o})`))); await (await p.$("canvas")).screenshot({ path: sale }); await b.close();
