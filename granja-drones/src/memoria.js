/* Talleres 12 a 16: lo que el programa guarda (variables, lista, relojes) y los bloques que lo usan. Van en estado: vars, lista, relojes y marca */
const MEMORIA = ["brillo", "pausa", "resta", "resto", "modo", "pos"], entero16 = (x) => (Math.trunc(x) << 16) >> 16;
for (const v of MEMORIA) SENSORES[v] = { nombre: v, expr: v, inicio: 1, desde: 99, analizar: (info) => info.glob.add(`int ${v} = 0;`) };
SENSORES.dato = { nombre: "dato", expr: "lista[pos]", inicio: 500, desde: 99, analizar: SENSORES.pos.analizar };
const guardada = (k) => VARIABLES.includes(k) || MEMORIA.includes(k), valorDe = (k) => (k === "dato" ? datoEn("pos") : guardada(k) ? estado.vars[k] || 0 : entrada(k)), usa = (k, info) => SENSORES[k]?.analizar?.(info);
Object.assign(ICONO, { calc: icono("M5 7h6M8 4v6M14 7h5M5 17h6M14 15h5M14 19h5"), lista: icono("M4 6h16v5H4zM9 6v5M15 6v5M12 20v-6M9 17l3-3 3 3"), reloj: icono("M12 4a8 8 0 1 0 .01 0M12 8v4l3 2M3 4l2-2M21 4l-2-2") });

/* Calcular: una variable = algo, un signo y otra cosa. «n255» es el número 255 */
const SIGNOS = [["+", "+"], ["-", "−"], ["*", "×"], ["/", "÷"], ["%", "resto"]], numeroFijo = (a) => (/^n\d+$/.test(a) ? +a.slice(1) : undefined);
const lados1 = () => [...deMesa(), ...(M.fijos || []).map((n) => ["n" + n, n])], lados2 = () => [["num", "número"], ...deMesa()];
simple("calc", "var", "calcular", "hace la cuenta y guarda el resultado en la variable. «÷» se queda con la parte entera, y «resto» es lo que sobra de la división.", {
  larga: true,
  icono: "calc", opciones: () => variables(), numeros: ["v"], campos: () => ({ a: lados1(), m: SIGNOS, b: lados2() }), nuevo: () => ({ type: "calc", op: variables()[0][0], a: deMesa()[0][0], m: "+", b: "num", v: 1 }),
  dentro: (b) => `${lista1(b, "op", variables(), "Variable")}<span>=</span>${lista1(b, "a", lados1(), "Primer dato")}${lista1(b, "m", SIGNOS, "Signo")}${lista1(b, "b", lados2(), "Segundo dato")}${b.b === "num" ? `<input class="fld num" data-f="v" type="number" min="0" max="1023" value="${b.v}" aria-label="Número">` : ""}`,
  linea: (b) => `${b.op} = ${numeroFijo(b.a) ?? SENSORES[b.a].expr} ${b.m} ${b.b === "num" ? b.v : SENSORES[b.b].expr};`, analizar(b, info) { for (const k of [b.op, b.a, b.b]) usa(k, info); },
  ejecutar(b) {
    const a = numeroFijo(b.a) ?? valorDe(b.a), c = b.b === "num" ? b.v : valorDe(b.b); if (!c && "/%".includes(b.m)) throw new Error("No se puede dividir para 0. Cambia el segundo número.");
    estado.vars[b.op] = entero16({ "+": a + c, "-": a - c, "*": a * c, "/": a / c, "%": a % c }[b.m]);
  },
});
const cortos = () => aparatos().map(([k, t]) => [k, t.replace("el LED ", "")]);
/* analogWrite solo mira los 8 bits de abajo: 256 vuelve a ser 0, igual que en la placa */
simple("brilloVar", "gra", "brillo con variable", "pone el LED con el brillo que guarda la variable. Solo llega a 255: si se pasa, vuelve a empezar desde 0.", { larga: true, icono: "luz", opciones: aparatos, campos: () => ({ de: variables() }), nuevo: () => ({ type: "brilloVar", op: aparatos()[0][0], de: variables()[0][0] }), dentro: (b) => `<span>brillo</span>${lista1(b, "op", cortos(), "LED")}<span>con</span>${lista1(b, "de", variables(), "Variable")}`, linea: (b) => `analogWrite(${APARATOS[b.op].pin}, ${b.de});`, analizar(b, info) { info.escritos.add(APARATOS[b.op].pin); usa(b.de, info); }, ejecutar: (b, x) => x.env.dron("brillo", b.op, valorDe(b.de) & 255) });
simple("esperaVar", "ctrl", "esperar variable", "espera tantas milésimas como guarda la variable: 500 es medio segundo.", { icono: "wait", opciones: () => variables(), nuevo: () => ({ type: "esperaVar", op: variables()[0][0] }), dentro: (b) => `<span>esperar</span>${lista1(b, "op", variables(), "Variable")}<span>milésimas</span>`, linea: (b) => `delay(${b.op});`, analizar: (b, info) => usa(b.op, info), ejecutar(b, x) { if (valorDe(b.op) < 0) throw new Error(`«${b.op}» vale ${valorDe(b.op)}, y no se puede esperar menos que nada.`); return x.env.esperar(valorDe(b.op)); } });

/* Recordar un estado */
simple("alternar", "var", "cambiar 0 ↔ 1", "si la variable vale 0 la pone en 1, y si vale 1 la pone en 0.", { icono: "calc", opciones: () => variables(), nuevo: () => ({ type: "alternar", op: variables()[0][0] }), dentro: (b) => `<span>cambiar</span>${lista1(b, "op", variables(), "Variable")}<span>0 ↔ 1</span>`, linea: (b) => `${b.op} = 1 - ${b.op};`, analizar: (b, info) => usa(b.op, info), ejecutar(b) { estado.vars[b.op] = 1 - valorDe(b.op); } });
simple("esperaSuelta", "ctrl", "esperar que suelte", "detiene el programa hasta que sueltan ese botón. Así una presión cuenta una sola vez.", { icono: "wait", opciones: deBotones, nuevo: () => ({ type: "esperaSuelta", op: deBotones()[0][0] }), dentro: (b) => `<span>esperar que suelte</span>${lista1(b, "op", deBotones(), "Botón")}`, linea: (b) => `esperarQueSuelte(${DIGITALES[b.op].pin});`,
  analizar(b, info) { pull(b.op, info); info.func.add("// El botón rebota al presionarlo y al soltarlo: por eso las dos pausas cortas\nvoid esperarQueSuelte(int pin) {\n  delay(50);\n  while (digitalRead(pin) == LOW) {}\n  delay(50);\n}"); },
  async ejecutar(b, x) { do await x.env.esperar(TIC); while (entrada(b.op)); await x.env.esperar(TIC); } });

/* Listas: M.lista dice de qué son (notas, leds o numeros) y cuántos datos tienen. «cual» es pos o un número fijo */
const MAX_LISTA = 8, puestos = () => Array.from({ length: M.lista.n }, (_, i) => "d" + i), posibles = () => ({ notas: notas(), leds: cortos() })[M.lista.tipo];
const cuales = () => [["pos", "pos"], ...puestos().map((_, i) => [String(i), i])], enCodigo = (k) => ({ notas: () => NOTAS[k][1], leds: () => APARATOS[k].pin, numeros: () => k })[M.lista.tipo]();
Codigo.bloque({
  tipo: "lista", clase: "var", paleta: "mi lista", numeros: Array.from({ length: MAX_LISTA }, (_, i) => "d" + i), campos: () => (posibles() ? Object.fromEntries(puestos().map((d) => [d, posibles()])) : {}),
  nuevo: () => ({ type: "lista", ...Object.fromEntries(puestos().map((d) => [d, posibles() ? posibles()[0][0] : 100])) }),
  html: (b, u) => `<div class="blk var larga" data-b="${b.id}">${ICONO.lista}<span>lista</span>${puestos().map((d, i) => `<span class="casillero"><i>${i}</i>${posibles() ? lista1(b, d, posibles(), "Dato " + i) : `<input class="fld num" data-f="${d}" type="number" min="0" max="1023" value="${b[d]}" aria-label="Dato ${i}">`}</span>`).join("")}${u.x(b)}</div>`,
  analizar(b, info) { info.glob.add(`int lista[] = {${puestos().map((d) => enCodigo(b[d])).join(", ")}};`); if (M.lista.tipo === "leds") for (const d of puestos()) info.escritos.add(APARATOS[b[d]].pin); },
  codigo: (b, g, n) => g.linea(`// La lista está arriba: datos del 0 al ${M.lista.n - 1}`, n, b.id),
  ejecutar(b) { if (estado.lista) throw new Error("La lista se crea una sola vez: deja un solo bloque «lista» y ponlo en «una vez al iniciar»."); estado.lista = puestos().map((d) => b[d]); },
});
function datoEn(cual) {
  if (!estado.lista) throw new Error("Todavía no hay lista. Pon «lista» en «una vez al iniciar»."); const i = cual === "pos" ? estado.vars.pos || 0 : +cual;
  if (!(i in estado.lista)) throw new Error(`«pos» vale ${i}, pero la lista solo tiene datos del 0 al ${estado.lista.length - 1}.`); return estado.lista[i];
}
Codigo.bloque({
  tipo: "paraCada", clase: "ctrl", paleta: "para cada dato", nuevo: () => ({ type: "paraCada", body: [] }), html: (b, u) => `<div class="cblk ctrl" data-b="${b.id}"><div class="chd"><span>para cada dato (pos)</span>${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>`,
  analizar: (b, info) => usa("pos", info), codigo(b, g, n) { g.linea(`for (pos = 0; pos < ${M.lista.n}; pos++) {`, n, b.id); g.lista(b.body, n + 1); g.linea("}", n); },
  async ejecutar(b, x) { let vueltas = 0; for (estado.vars.pos = 0; estado.vars.pos < M.lista.n; estado.vars.pos++) { if (++vueltas > 60) throw new Error("«Para cada dato» no termina nunca: algo de adentro devuelve «pos» al comienzo."); await x.correr(b.body); await x.env.paso(); } },
});
const conDato = (tipo, clase, paleta, frase, d) => simple(tipo, clase, paleta, frase, { opciones: cuales, ...d, nuevo: () => ({ type: tipo, op: "pos", ...(d.mas && d.mas()) }), dentro: (b) => `<span>${d.antes}</span>${lista1(b, "op", cuales(), "Cuál dato")}${d.luego ? d.luego(b) : ""}`, analizar(b, info) { if (b.op === "pos") usa("pos", info); if (d.pin) info.escritos.add(d.pin(b)); } });
conDato("sonarDato", "gra", "sonar dato", "suena la nota que está en ese lugar de la lista.", { icono: "nota", antes: "sonar dato", mas: () => ({ s: 0.5 }), luego: (b) => `<input class="fld num" data-f="s" type="number" min="0" step="0.1" value="${b.s}" aria-label="Segundos"><span>s</span>`, linea: (b) => `sonar(lista[${b.op}], ${Math.round(b.s * 1000)});`, async ejecutar(b, x) { await x.env.dron("sonar", datoEn(b.op), b.s); await x.env.esperar(Math.round(b.s * 1000)); await x.env.dron("callar"); } });
{ const d = Codigo.bloques.sonarDato, antes = d.analizar; d.analizar = (b, info) => { antes(b, info); info.func.add("// Suena esa nota y espera a que termine\nvoid sonar(int nota, int ms) {\n  tone(12, nota, ms);\n  delay(ms);\n}"); }; }
for (const [tipo, que, nivel] of [["encenderDato", "encender", "HIGH"], ["apagarDato", "apagar", "LOW"]]) conDato(tipo, "gra", que + " dato", `${que === "encender" ? "enciende" : "apaga"} el LED que está en ese lugar de la lista.`, { icono: que, antes: que + " dato", linea: (b) => `digitalWrite(lista[${b.op}], ${nivel});`, ejecutar: (b, x) => x.env.dron(que, datoEn(b.op)) });
conDato("brilloDato", "gra", "brillo con dato", "pone el LED con el brillo que está en ese lugar de la lista.", { larga: true, icono: "luz", campos: () => ({ led: aparatos() }), antes: "brillo con dato", mas: () => ({ led: aparatos()[0][0] }), luego: (b) => lista1(b, "led", cortos(), "LED"), pin: (b) => APARATOS[b.led].pin, linea: (b) => `analogWrite(${APARATOS[b.led].pin}, lista[${b.op}]);`, ejecutar: (b, x) => x.env.dron("brillo", b.led, datoEn(b.op) & 255) });
conDato("esperarDato", "ctrl", "esperar dato", "espera tantas milésimas como diga ese lugar de la lista.", { icono: "wait", antes: "esperar dato", linea: (b) => `delay(lista[${b.op}]);`, ejecutar: (b, x) => x.env.esperar(datoEn(b.op)) });

/* Tiempo sin parar: cada bloque tiene su reloj y nadie espera. En el código se numeran en el orden en que aparecen */
const rato = (b) => `<input class="fld num" data-f="s" type="number" min="0.1" step="0.1" value="${b.s}" aria-label="Segundos"><span>s</span>`, numeroReloj = (b, info) => { const l = (info.cuales ??= []); if (!l.includes(b.id)) l.push(b.id); return l.indexOf(b.id) + 1; };
const deTiempo = (tipo, clase, antes, d) => Codigo.bloque({ tipo, clase, ...d, html: (b, u) => `<div class="cblk ${clase}" data-b="${b.id}"><div class="chd"><span>${antes}</span>${rato(b)}${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>` });
deTiempo("cadaRato", "ctrl", "cada", {
  paleta: "cada cierto tiempo", nuevo: () => ({ type: "cadaRato", s: 0.5, body: [] }), analizar: (b, info) => info.glob.add(`unsigned long reloj${numeroReloj(b, info)} = 0;`),
  codigo(b, g, n) { const r = "reloj" + numeroReloj(b, g.info); g.linea(`if (millis() - ${r} >= ${Math.round(b.s * 1000)}) {`, n, b.id); g.linea(`${r} = millis();`, n + 1); g.lista(b.body, n + 1); g.linea("}", n); },
  async ejecutar(b, x) { const r = (estado.relojes[b.id] ??= 0); if (estado.t - r < Math.max(TIC, Math.round(b.s * 1000))) return; estado.relojes[b.id] = estado.t; await x.correr(b.body); },
});
simple("cambiarLuz", "gra", "cambiar LED", "si el LED está encendido lo apaga, y si está apagado lo enciende.", { icono: "parpadear", opciones: aparatos, nuevo: () => ({ type: "cambiarLuz", op: aparatos()[0][0] }), dentro: (b) => `<span>cambiar</span>${leds(b)}`, linea: (b) => `digitalWrite(${APARATOS[b.op].pin}, !digitalRead(${APARATOS[b.op].pin}));`, analizar: (b, info) => info.escritos.add(APARATOS[b.op].pin), ejecutar: (b, x) => x.env.dron(estado.on[b.op] ? "apagar" : "encender", b.op) });
const conMarca = (info) => info.glob.add("unsigned long marca = 0;");
simple("marcar", "var", "marcar la hora", "guarda la hora de este momento, como mirar el reloj al empezar.", { icono: "reloj", nuevo: () => ({ type: "marcar" }), dentro: () => "<span>marcar la hora</span>", linea: () => "marca = millis();", analizar: (b, info) => conMarca(info), ejecutar() { estado.marca = estado.t; } });
deTiempo("pasaron", "ctrl", "si ya pasaron", {
  paleta: "si ya pasaron", nuevo: () => ({ type: "pasaron", s: 2, body: [] }), analizar: (b, info) => conMarca(info), codigo(b, g, n) { g.linea(`if (millis() - marca >= ${Math.round(b.s * 1000)}) {`, n, b.id); g.lista(b.body, n + 1); g.linea("}", n); },
  async ejecutar(b, x) { estado.miraReloj = true; if (estado.t - estado.marca >= Math.round(b.s * 1000)) await x.correr(b.body); },
});
Object.assign(ICONO, { paraCada: ICONO.rep, cadaRato: ICONO.reloj, pasaron: ICONO.reloj });
Object.assign(FRASES, { lista: "guarda varios datos en orden. El primero está en el lugar 0. En Arduino es un «arreglo».", paraCada: "repite una vez por cada dato. «pos» empieza en 0 y sube solo.", cadaRato: "mira el reloj: si ya pasó ese tiempo, hace lo de adentro. Si no, sigue de largo sin esperar. En Arduino es «millis».", pasaron: "hace lo de adentro si ya pasó ese tiempo desde que marcaste la hora." });

/* Lo guardado se ve debajo de la cinta: una caja por variable y la lista con su lugar actual */
/* Con dos Arduinos, la cuenta puede estar en la memoria del segundo */
const valorVisto = (k) => estado.vars[k] ?? estado.otro?.vars[k] ?? 0;
const altoMemoria = () => ((M.vars || []).length ? 40 : 0) + (M.lista ? 52 : 0);
function dibujarMemoria(y) {
  const vs = M.vars || [], cajas = vs.map((k, i) => `<g data-var="${k}"><rect x="${92 + i * 130}" y="${y}" width="120" height="30" rx="6"/><text x="${100 + i * 130}" y="${y + 20}" class="ff">${k}</text><text x="${204 + i * 130}" y="${y + 20}" text-anchor="end" class="ff vv">${valorVisto(k)}</text></g>`).join("");
  const y2 = y + (vs.length ? 40 : 0), l = M.lista && (estado.lista || Array.from({ length: M.lista.n }, () => "?")), w = l && Math.min(80, 540 / l.length), p = estado.vars.pos || 0;
  return `<g class="tabla">${vs.length ? `<text x="4" y="${y + 20}" class="ff">guarda</text>${cajas}` : ""}${l ? `<text x="4" y="${y2 + 20}" class="ff">lista</text>${l.map((d, i) => `<g data-dato="${i}"><rect x="${92 + i * w}" y="${y2}" width="${w - 6}" height="28" rx="6" class="${estado.lista && vs.includes("pos") && i === p ? "ya" : ""}"/><text x="${92 + i * w + (w - 6) / 2}" y="${y2 + 19}" text-anchor="middle" class="nn">${M.lista.tipo === "notas" && d in NOTAS ? NOTAS[d][0].replace("agudo", "ag.") : d}</text><text x="${92 + i * w + (w - 6) / 2}" y="${y2 + 42}" text-anchor="middle" class="ss">${i}</text></g>`).join("")}` : ""}</g>`;
}
