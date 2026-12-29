/* Dibuja las ilustraciones de la feria con el motor del juego y las guarda en src/img/, con el lugar de cada letrero en src/letreros.js.
   node arte/feria.cjs   (antes, node build.mjs). Necesita playwright, y python3 con Pillow para pasar a WebP. */
const { chromium } = require("playwright"), fs = require("fs"), path = require("path"), os = require("os"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), T = fs.mkdtempSync(path.join(os.tmpdir(), "feria-")), CUADROS = { mapa: ["feria.mapaFeria(false)", 1600, 900], mapaAlto: ["feria.mapaFeria(true)", 780, 2080], portada: ["feria.portadaFeria()", 1600, 900] };
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] }), lugares = {};
  await Promise.all(Object.entries(CUADROS).map(async ([n, [que, w, h]]) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5 }); p.on("pageerror", (e) => console.log("ERROR", n, e.message)); await p.goto("file://" + path.join(R, "granja-drones.html")); await p.waitForTimeout(400); await p.addScriptTag({ content: `(() => { ${fs.readFileSync(path.join(__dirname, "feria.js"), "utf8")}\nwindow.feria = { mapaFeria, portadaFeria }; })();` });
    lugares[n] = await p.evaluate(async ([que, w, h]) => { window.requestAnimationFrame = () => 0; document.body.innerHTML = `<canvas style="position:fixed;inset:0;width:${w}px;height:${h}px"></canvas>`; const d = eval(que), m = Mundo3D.crear(document.querySelector("canvas"), d); for (let i = 0; i < 400; i++) m._medirCuadro(16); m.dibujar(); return d.letreros.map((q) => { const v = m.proyectar(q); return [+(v[0] / w * 100).toFixed(1), +(v[1] / h * 100).toFixed(1)]; }); }, [que, w, h]);
    await p.evaluate(() => 0); await p.screenshot({ path: path.join(T, n + ".png") });
  })); await b.close();
  execFileSync("python3", ["-c", `from PIL import Image\nimport sys\nfor n,q in (("mapa",72),("mapaAlto",70),("portada",72)):\n    i=Image.open(sys.argv[1]+"/"+n+".png").convert("RGB"); w,h=i.size; i.resize((w*2//3,h*2//3),Image.LANCZOS).save(sys.argv[2]+"/"+n+".webp",quality=q,method=6)`, T, path.join(R, "src/img")]);
  fs.writeFileSync(path.join(R, "src/letreros.js"), `/* Lo escribe arte/feria.cjs: dónde va el letrero de cada módulo sobre el mapa, en % (acostado y parado) */\nconst LETREROS = ${JSON.stringify([lugares.mapa, lugares.mapaAlto])};\n`); console.log(JSON.stringify(lugares));
})();
