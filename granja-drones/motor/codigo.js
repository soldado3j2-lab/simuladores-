/* Bloques: cada uno se define en un solo lugar (paleta, aspecto, código Arduino y ejecución).
   Los componentes pueden registrar los suyos con Codigo.bloque({...}). */
const Codigo = (() => {
  const RESERVADAS = new Set(("alignas alignof and asm auto bitand bitor bool break case catch char class compl const constexpr continue default delete do double else enum explicit extern false float for friend goto if include inline int long mutable namespace new noexcept not nullptr operator or private protected public register return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while xor "
    + "bitRead tone noTone pulseIn delayMicroseconds shiftOut lcd LiquidCrystal Stepper Keypad makeKeymap DHT DHT11 setup loop pinMode digitalWrite digitalRead analogRead analogWrite delay delayMicroseconds millis micros tone noTone map min max abs sq sqrt pow sin cos tan random bit word byte boolean String Serial Servo HIGH LOW INPUT OUTPUT INPUT_PULLUP A0 A1 A2 A3 A4 A5 A6 A7 SDA SCL LED_BUILTIN PI HALF_PI TWO_PI DEG_TO_RAD RAD_TO_DEG EULER SERIAL DISPLAY CHANGE RISING FALLING MSBFIRST LSBFIRST DEC HEX OCT BIN round").split(" "));
  const bloques = {}, valores = {};
  /* Melodías listas: para agregar una basta otra entrada. Cada nota es [frecuencia en Hz, milisegundos]; 0 Hz es silencio. */
  const N = { do: 262, re: 294, mi: 330, fa: 349, sol: 392, la: 440, si: 494, Do: 523, Re: 587, Mi: 659, Fa: 698, Sol: 784, La: 880, _: 0 };
  const frase = (t, ms) => t.trim().split(/\s+/).map((x) => { const [n, k] = x.split(":"); return [N[n], Math.round(ms * (+k || 1))]; });
  const melodias = {
    feria: { nombre: "Feria", notas: frase("Do Mi Sol Mi Do Mi Sol Mi Re Fa La Fa Re Fa Sol Fa Mi Sol Do Sol Mi Sol Do:2 _", 170) },
    estrellita: { nombre: "Estrellita", notas: frase("do do sol sol la la sol:2 fa fa mi mi re re do:2 sol sol fa fa mi mi re:2 sol sol fa fa mi mi re:2 do do sol sol la la sol:2 fa fa mi mi re re do:2", 300) },
    oda: { nombre: "Oda a la alegría", notas: frase("mi mi fa sol sol fa mi re do do re mi mi:1.5 re:.5 re:2 mi mi fa sol sol fa mi re do do re mi re:1.5 do:.5 do:2", 300) },
    cumple: { nombre: "Cumpleaños feliz", notas: frase("sol:.75 sol:.25 la sol Do si:2 sol:.75 sol:.25 la sol Re Do:2 sol:.75 sol:.25 Sol Mi Do si la:2 Fa:.75 Fa:.25 Mi Do Re Do:2", 400) },
    alarma: { nombre: "Alarma", notas: frase("La Mi La Mi", 300) },
  };
  const bloque = (d) => { bloques[d.tipo] = d; };
  /* Lo que se puede leer dentro de un bloque. Cada sensor puede registrar sus propias lecturas. */
  const valor = (d) => { valores[d.k] = d; };
  valor({ k: "num", expr: (v) => String(v.n), leer: (v) => (Number.isInteger(v.n) ? v.n : Math.fround(v.n)) });
  valor({ k: "alta", expr: () => "HIGH", leer: () => 1 });
  valor({ k: "baja", expr: () => "LOW", leer: () => 0 });
  valor({ k: "dig", expr: (v) => `digitalRead(${v.pin})`, leer: (v, x) => x.digital(v.pin), analizar: (v, info) => info.leidos.add(v.pin) });
  valor({ k: "ana", expr: (v) => `analogRead(A${v.pin})`, leer: (v, x) => x.env.leerAnalogico(v.pin) });
  valor({ k: "var", expr: (v, g) => g.info.nombres.get(v.name), leer: (v, x) => x.vars[v.name] ?? 0 });
  const hijos = (b) => [b.then, b.other, b.body].filter(Boolean);
  const recorrer = (lista, fn) => { for (const b of lista) { fn(b); hijos(b).forEach((l) => recorrer(l, fn)); } };
  const todos = (prog, fn) => { recorrer(prog.setup, fn); recorrer(prog.loop, fn); recorrer(prog.eventos || [], fn); };
  const lecturas = (b) => (b.cond ? [b.cond.l, b.cond.r] : b.v ? [b.v] : []);

  /* Convierte el nombre que escribió el estudiante en uno válido para Arduino. */
  function identificador(nombre, usados) {
    let n = String(nombre).replace(/ñ/g, "ni").replace(/Ñ/g, "Ni").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/[^A-Za-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || "variable";
    if (/^\d/.test(n)) n = "v" + n;
    if (RESERVADAS.has(n) || /^B[01]{1,8}$/.test(n)) n += "_";
    const base = n; let i = 2;
    while (usados.has(n)) n = base + "_" + i++;
    usados.add(n);
    return n;
  }

  /* Reúne variables, tipos, pines y lo que cada bloque necesita: lo mismo usan el código y la simulación. */
  function analizar(prog) {
    const nombres = new Map(), usados = new Set(), flotantes = new Set(), copias = [], escritos = new Set(), leidos = new Set();
    const info = { eventos: prog.eventos || [], melodias: new Set(), conMelodia: false, nombres, flotantes, usados, modos: {}, serie: false, ambos: [], chars: new Set(), inc: new Set(), glob: new Set(), func: new Set(), ini: new Set(), disp: [], escritos, leidos, copias };
    todos(prog, (b) => { const d = bloques[b.type]; if (d && d.analizar) d.analizar(b, info); for (const v of lecturas(b)) { const dv = valores[v.k]; if (dv && dv.analizar) dv.analizar(v, info); } });
    /* Si hay eventos o música, el programa nunca debe detenerse; estos nombres quedan apartados */
    info.reactivo = info.eventos.length > 0 || info.conMelodia;
    if (info.reactivo) { for (const n of ["esperar", "atender", "enEvento", "sePresiono", "melodiaActual", "totalNotas", "notaActual", "pinMelodia", "repetirMelodia", "inicioNota", "tocarMelodia", "pararMelodia", "sonarNota", "avanzarMelodia"]) usados.add(n); for (const id of Object.keys(melodias)) usados.add("melodia_" + id); info.eventos.forEach((_, i) => { for (const n of ["estadoBoton", "cambioBoton", "alPresionar", "ultimaVez", "cadaTiempo"]) usados.add(n + (i + 1)); }); }
    const nombrar = (n) => { if (!nombres.has(n)) nombres.set(n, identificador(n, usados)); };
    todos(prog, (b) => { if (b.type === "set" || b.type === "add") nombrar(b.name); for (const v of lecturas(b)) if (v.k === "var") nombrar(v.name); });
    for (let cambio = true; cambio;) { cambio = false; for (const [a, c] of copias) if (flotantes.has(c) && !flotantes.has(a)) { flotantes.add(a); cambio = true; } }
    for (const p of leidos) info.modos[p] = "in"; for (const p of escritos) info.modos[p] = "out";
    info.ambos = [...escritos].filter((p) => leidos.has(p));
    return info;
  }

  const pinesOrdenados = (modos) => Object.keys(modos).map(Number).sort((a, b) => a - b);

  const PERIODO = (b) => Math.max(1, Math.round(b.s * 1000));
  const ANTIRREBOTE = 30;
  /* Lo que permite atender botones, temporizadores y música sin detener el programa */
  function parteReactiva(g, linea) {
    const { info } = g, ev = info.eventos, texto = (t) => { for (const l of t.split("\n")) linea(l); linea(""); };
    if (info.conMelodia) {
      if (info.melodias.size) { linea("// Melodías: cada nota es frecuencia en Hz y duración en milisegundos"); for (const id of info.melodias) linea(`const int melodia_${id}[] = {${melodias[id].notas.map(([f, d]) => f + "," + d).join(", ")}};`); linea(""); }
      texto(`// Toca la melodía de fondo: el programa sigue trabajando
const int* melodiaActual = 0;
int totalNotas = 0;
int notaActual = 0;
int pinMelodia = 0;
bool repetirMelodia = false;
unsigned long inicioNota = 0;

void sonarNota() {
  int frecuencia = melodiaActual[notaActual * 2];
  int duracion = melodiaActual[notaActual * 2 + 1];
  if (frecuencia > 0) tone(pinMelodia, frecuencia, duracion - duracion / 10);
  else noTone(pinMelodia);
}

void tocarMelodia(int pin, const int* notas, int total, bool repetir) {
  if (melodiaActual) noTone(pinMelodia);
  melodiaActual = notas;
  totalNotas = total;
  notaActual = 0;
  pinMelodia = pin;
  repetirMelodia = repetir;
  inicioNota = millis();
  sonarNota();
}

void pararMelodia() {
  if (melodiaActual) noTone(pinMelodia);
  melodiaActual = 0;
}

void avanzarMelodia() {
  if (!melodiaActual) return;
  if (millis() - inicioNota < (unsigned long)melodiaActual[notaActual * 2 + 1]) return;
  inicioNota = millis();
  notaActual++;
  if (notaActual >= totalNotas) {
    if (!repetirMelodia) { pararMelodia(); return; }
    notaActual = 0;
  }
  sonarNota();
}`);
    }
    if (ev.some((b) => b.type === "cuando")) texto(`// Avisa una sola vez por cada presión y no cuenta los rebotes del botón
bool sePresiono(int pin, int &estado, unsigned long &cambio) {
  int lectura = digitalRead(pin);
  if (lectura != estado && millis() - cambio > ${ANTIRREBOTE}) {
    estado = lectura;
    cambio = millis();
    return estado == HIGH;
  }
  return false;
}`);
    if (ev.length) {
      ev.forEach((b, i) => { if (b.type === "cuando") linea(`int estadoBoton${i + 1} = LOW;`), linea(`unsigned long cambioBoton${i + 1} = 0;`); else linea(`unsigned long ultimaVez${i + 1} = 0;`); });
      linea("bool enEvento = false;"); linea(""); linea("void esperar(unsigned long ms);"); linea("");
      ev.forEach((b, i) => { linea(b.type === "cuando" ? `// Cuando presione el botón del pin ${b.pin}` : `// Cada ${String(b.s).replace(".", ",")} segundos`, 0, b.id); linea(`void ${b.type === "cuando" ? "alPresionar" : "cadaTiempo"}${i + 1}() {`, 0, b.id); g.lista(b.body, 1); linea("}"); linea(""); });
    }
    linea("// Se llama todo el tiempo: atiende lo que pase sin detener el programa");
    linea("void atender() {");
    if (info.conMelodia) linea("avanzarMelodia();", 1);
    if (ev.length) {
      linea("if (enEvento) return;", 1); linea("enEvento = true;", 1);
      ev.forEach((b, i) => { if (b.type === "cuando") linea(`if (sePresiono(${b.pin}, estadoBoton${i + 1}, cambioBoton${i + 1})) alPresionar${i + 1}();`, 1, b.id); else { linea(`if (millis() - ultimaVez${i + 1} >= ${PERIODO(b)}) {`, 1, b.id); linea(`ultimaVez${i + 1} = millis();`, 2, b.id); linea(`cadaTiempo${i + 1}();`, 2, b.id); linea("}", 1); } });
      linea("enEvento = false;", 1);
    }
    linea("}"); linea("");
    texto(`// Espera sin dejar de atender los botones y la música
void esperar(unsigned long ms) {
  unsigned long inicio = millis();
  while (millis() - inicio < ms) atender();
}`);
  }

  /* Devuelve las líneas del programa, cada una con el bloque al que pertenece. */
  function generar(prog) {
    const info = analizar(prog), L = [], usados = new Set([...info.usados, ...info.nombres.values()]);
    const linea = (t, n = 0, id = null) => L.push({ t: t ? "  ".repeat(n) + t : "", id });
    const g = {
      linea, info,
      expr: (v) => (valores[v.k] ? valores[v.k].expr(v, g) : "0"),
      contador() { for (const c of "ijkmnpqrstuvwxyz") if (!usados.has(c)) { usados.add(c); return c; } return identificador("contador_vueltas", usados); },
      soltar(c) { usados.delete(c); },
      lista(lista, n) { for (const b of lista) bloques[b.type].codigo(b, g, n); },
    };
    linea("// Creado con Banco de Arduino");
    if (info.inc.size) { for (const t of info.inc) linea(t); }
    linea("");
    if (info.glob.size || info.nombres.size) {
      for (const t of info.glob) linea(t);
      for (const [nombre, v] of info.nombres) linea(`${info.flotantes.has(nombre) ? "float" : info.chars.has(nombre) ? "char" : "int"} ${v} = 0;`);
      linea("");
    }
    for (const t of info.func) { for (const l of t.split("\n")) linea(l); linea(""); }
    if (info.reactivo) parteReactiva(g, linea);
    linea("void setup() {");
    if (info.serie) linea("Serial.begin(9600);", 1);
    if (info.serie && (0 in info.modos || 1 in info.modos)) linea("// Cuidado: los pines 0 y 1 también los usa el Monitor serie", 1);
    for (const p of info.ambos) linea(`// El pin ${p} se escribe y también se lee: queda como salida`, 1);
    for (const p of pinesOrdenados(info.modos)) linea(`pinMode(${p}, ${info.modos[p] === "out" ? "OUTPUT" : "INPUT"});`, 1);
    for (const t of info.ini) linea(t, 1);
    g.lista(prog.setup, 1);
    linea("}"); linea("");
    linea("void loop() {");
    if (info.reactivo) linea("atender();", 1);
    g.lista(prog.loop, 1);
    linea("}");
    return { lineas: L, texto: L.map((l) => l.t).join("\n") + "\n", info };
  }

  /* Texto que muestra Serial.println para este valor. */
  const textoSerie = (val, esFlotante) => (esFlotante || !Number.isInteger(val) ? val.toFixed(2) : String(val));
  const entero16 = (x) => (Math.trunc(x) << 16) >> 16;

  /* Ejecuta los bloques. "env" pone el mundo exterior: circuito, tiempo y monitor.
     env: bloque(b), escribir(pin, v), esperar(ms), leerDigital(pin), leerAnalogico(pin), imprimir(texto), dispositivo(nombre, pin, valor), paso() */
  function interprete(prog, env) {
    const info = analizar(prog), vars = {}, salida = {}, ahora = () => (env.ahora ? env.ahora() : 0);
    const estadoEv = info.eventos.map(() => ({ estado: 0, cambio: 0, ultima: 0 })); let enEvento = false, mel = null, t0 = 0;
    const reloj = () => ahora() - t0;
    const sonarNota = () => { const [f, d] = mel.notas[mel.i]; mel.fin = d - Math.trunc(d / 10); mel.suena = f > 0; env.dispositivo("tono", mel.pin, f); env.pinSalida(mel.pin, f > 0 ? 1 : 0); };
    const callar = () => { env.dispositivo("tono", mel.pin, 0); env.pinSalida(mel.pin, 0); mel.suena = false; };
    const x = { env, info, vars, salida,
      tocarMelodia(pin, id, repetir) { if (mel) callar(); mel = { pin, notas: (melodias[id] || melodias.feria).notas, i: 0, repetir, inicio: reloj() }; sonarNota(); },
      pararMelodia() { if (mel) callar(); mel = null; },
      avanzarMelodia() { if (!mel) return; const t = reloj(), d = mel.notas[mel.i][1]; if (t - mel.inicio >= d) { mel.inicio = t; mel.i++; if (mel.i >= mel.notas.length) { if (!mel.repetir) { x.pararMelodia(); return; } mel.i = 0; } sonarNota(); } else if (mel.suena && t - mel.inicio >= mel.fin) callar(); },
      async atender() {
        x.avanzarMelodia(); if (enEvento || !info.eventos.length) return; enEvento = true;
        try { for (let i = 0; i < info.eventos.length; i++) { const b = info.eventos[i], e = estadoEv[i]; if (b.type === "cuando") { const l = x.digital(b.pin); if (l !== e.estado && reloj() - e.cambio > ANTIRREBOTE) { e.estado = l; e.cambio = reloj(); if (l) await x.correr(b.body); } } else if (reloj() - e.ultima >= PERIODO(b)) { e.ultima = reloj(); await x.correr(b.body); } } } finally { enEvento = false; }
      },
      async esperar(ms) { if (!info.reactivo) { await env.esperar(ms); return; } const fin = reloj() + ms; while (reloj() < fin) { await x.atender(); await env.esperar(Math.min(10, Math.max(1, fin - reloj()))); } },
      fijar(n, v) { vars[n] = info.flotantes.has(n) ? Math.fround(v) : info.chars.has(n) ? (Math.trunc(v) << 24) >> 24 : entero16(v); },
      digital: (p) => (info.modos[p] === "out" ? salida[p] || 0 : env.leerDigital(p)),
      valor: (v) => (valores[v.k] ? valores[v.k].leer(v, x) : 0),
      esFlotante: (v) => (v.k === "var" ? info.flotantes.has(v.name) : !!(valores[v.k] && valores[v.k].flotante)),
      cumple(c) { const a = x.valor(c.l), d = x.valor(c.r); return c.op === "==" ? a === d : c.op === "!=" ? a !== d : c.op === "<" ? a < d : a > d; },
      esCaracter: (v) => (v.k === "var" ? info.chars.has(v.name) : !!(valores[v.k] && valores[v.k].caracter)),
      textoValor: (v, val) => (x.esCaracter(v) ? (val ? String.fromCharCode(val & 255) : "") : textoSerie(val, x.esFlotante(v))),
      textoSerie,
      async correr(lista) { for (const b of lista) { await env.bloque(b); await bloques[b.type].ejecutar(b, x); } },
    };
    return { correr: x.correr, info, async setup() { t0 = ahora(); for (const [n, p, v] of info.disp) env.dispositivo(n, p, v); await x.correr(prog.setup); }, async loop() { if (info.reactivo) await x.atender(); await x.correr(prog.loop); } };
  }

  /* Bloques base */
  bloque({ tipo: "write", grupo: "Salida", clase: "out", paleta: "definir pin", nuevo: () => ({ type: "write", pin: 13, val: 1 }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>definir pin</span>${u.pin(b)}<span>en</span><select class="fld" data-f="val" aria-label="Estado"><option value="1"${b.val ? " selected" : ""}>ALTA</option><option value="0"${b.val ? "" : " selected"}>BAJA</option></select>${u.x(b)}</div>`,
    analizar(b, info) { info.escritos.add(b.pin); },
    codigo: (b, g, n) => g.linea(`digitalWrite(${b.pin}, ${b.val ? "HIGH" : "LOW"});`, n, b.id),
    async ejecutar(b, x) { x.salida[b.pin] = b.val ? 1 : 0; await x.env.escribir(b.pin, x.salida[b.pin]); await x.env.paso(); } });
  bloque({ tipo: "wait", grupo: "Control", clase: "ctrl", paleta: "esperar", nuevo: () => ({ type: "wait", s: 1 }),
    html: (b, u) => `<div class="blk ctrl" data-b="${b.id}"><span>esperar</span><input class="fld num" data-f="s" type="number" min="0" step="0.1" value="${b.s}" aria-label="Segundos"><span>segundos</span>${u.x(b)}</div>`,
    codigo: (b, g, n) => g.linea(`${g.info.reactivo ? "esperar" : "delay"}(${Math.round(b.s * 1000)});`, n, b.id),
    async ejecutar(b, x) { await x.esperar(Math.round(b.s * 1000)); } });
  bloque({ tipo: "ifx", grupo: "Control", clase: "ctrl", paleta: "si… si no", nuevo: () => ({ type: "ifx", cond: { l: { k: "dig", pin: 2 }, op: "==", r: { k: "alta" } }, then: [], other: [] }),
    html: (b, u) => `<div class="cblk ctrl" data-b="${b.id}"><div class="chd"><span>si</span>${u.valor(b.cond.l, "cond.l")}<select class="fld" data-f="op" aria-label="Comparación">${[["==", "="], ["!=", "≠"], ["<", "<"], [">", ">"]].map(([v, t]) => `<option value="${v}"${v === b.cond.op ? " selected" : ""}>${t}</option>`).join("")}</select>${u.valor(b.cond.r, "cond.r")}<span>entonces</span>${u.x(b)}</div>${u.pila(b, "then")}<div class="chd sm"><span>si no</span></div>${u.pila(b, "other")}<div class="cft"></div></div>`,
    codigo(b, g, n) { g.linea(`if (${g.expr(b.cond.l)} ${b.cond.op} ${g.expr(b.cond.r)}) {`, n, b.id); g.lista(b.then, n + 1); if (b.other.length) { g.linea("} else {", n); g.lista(b.other, n + 1); } g.linea("}", n); },
    async ejecutar(b, x) { await x.correr(x.cumple(b.cond) ? b.then : b.other); await x.env.paso(); } });
  bloque({ tipo: "rep", grupo: "Control", clase: "ctrl", paleta: "repetir", nuevo: () => ({ type: "rep", n: 3, body: [] }),
    html: (b, u) => `<div class="cblk ctrl" data-b="${b.id}"><div class="chd"><span>repetir</span><input class="fld num" data-f="n" type="number" min="0" value="${b.n}" aria-label="Veces"><span>veces</span>${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>`,
    codigo(b, g, n) { const c = g.contador(); g.linea(`for (int ${c} = 0; ${c} < ${Math.ceil(b.n)}; ${c}++) {`, n, b.id); g.lista(b.body, n + 1); g.linea("}", n); g.soltar(c); },
    async ejecutar(b, x) { for (let i = 0; i < b.n; i++) { await x.correr(b.body); await x.env.paso(); } } });
  bloque({ tipo: "set", grupo: "Variables", clase: "var", paleta: "poner variable", nuevo: () => ({ type: "set", name: "contador", v: { k: "num", n: 0 } }),
    html: (b, u) => `<div class="blk var" data-b="${b.id}"><span>poner</span><input class="fld txt" data-f="name" value="${b.name}" aria-label="Nombre de la variable"><span>en</span>${u.valor(b.v, "v")}${u.x(b)}</div>`,
    analizar(b, info) { if (b.v.k === "num" && !Number.isInteger(b.v.n)) info.flotantes.add(b.name); if (b.v.k === "var") info.copias.push([b.name, b.v.name]); if (valores[b.v.k] && valores[b.v.k].flotante) info.flotantes.add(b.name); if (valores[b.v.k] && valores[b.v.k].caracter) info.chars.add(b.name); },
    codigo: (b, g, n) => g.linea(`${g.info.nombres.get(b.name)} = ${g.expr(b.v)};`, n, b.id),
    async ejecutar(b, x) { x.fijar(b.name, x.valor(b.v)); await x.env.paso(); } });
  bloque({ tipo: "add", grupo: "Variables", clase: "var", paleta: "sumar a variable", nuevo: () => ({ type: "add", name: "contador", n: 1 }),
    html: (b, u) => `<div class="blk var" data-b="${b.id}"><span>sumar a</span><input class="fld txt" data-f="name" value="${b.name}" aria-label="Nombre de la variable"><input class="fld num" data-f="n" type="number" value="${b.n}" aria-label="Cantidad">${u.x(b)}</div>`,
    analizar(b, info) { if (!Number.isInteger(b.n)) info.flotantes.add(b.name); },
    codigo(b, g, n) { const v = g.info.nombres.get(b.name); g.linea(`${v} = ${v} ${b.n < 0 ? "-" : "+"} ${Math.abs(b.n)};`, n, b.id); },
    async ejecutar(b, x) { x.fijar(b.name, (x.vars[b.name] ?? 0) + b.n); await x.env.paso(); } });
  bloque({ tipo: "print", grupo: "Mostrar", clase: "note", paleta: "imprimir", nuevo: () => ({ type: "print", v: { k: "ana", pin: 0 } }),
    html: (b, u) => `<div class="blk note" data-b="${b.id}"><span>imprimir</span>${u.valor(b.v, "v")}${u.x(b)}</div>`,
    analizar(b, info) { info.serie = true; },
    codigo: (b, g, n) => g.linea(`Serial.println(${g.expr(b.v)});`, n, b.id),
    async ejecutar(b, x) { const v = x.valor(b.v); await x.env.imprimir(x.textoValor(b.v, v)); await x.env.paso(); } });

  /* Bloques que no detienen el programa */
  bloque({ tipo: "cuando", evento: true, grupo: "Eventos", clase: "evt", paleta: "cuando presione un botón", nuevo: () => ({ type: "cuando", pin: 2, body: [] }),
    html: (b, u) => `<div class="hat evt" data-b="${b.id}"><div class="chd"><span>cuando presione el botón del pin</span>${u.pin(b)}${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>`,
    analizar(b, info) { info.leidos.add(b.pin); }, codigo() {}, async ejecutar() {} });
  bloque({ tipo: "cada", evento: true, grupo: "Eventos", clase: "evt", paleta: "cada cierto tiempo", nuevo: () => ({ type: "cada", s: 1, body: [] }),
    html: (b, u) => `<div class="hat evt" data-b="${b.id}"><div class="chd"><span>cada</span><input class="fld num" data-f="s" type="number" min="0.01" step="0.1" value="${b.s}" aria-label="Segundos"><span>segundos</span>${u.x(b)}</div>${u.pila(b, "body")}<div class="cft"></div></div>`,
    codigo() {}, async ejecutar() {} });
  bloque({ tipo: "melodia", grupo: "Salida", clase: "out", paleta: "tocar melodía", nuevo: () => ({ type: "melodia", m: "feria", pin: 8, repetir: 1 }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>tocar melodía</span><select class="fld" data-f="m" data-txt="1" aria-label="Melodía">${Object.entries(melodias).map(([k, d]) => `<option value="${k}"${k === b.m ? " selected" : ""}>${d.nombre}</option>`).join("")}</select><span>en pin</span>${u.pin(b)}<select class="fld" data-f="repetir" aria-label="Cuántas veces"><option value="1"${b.repetir ? " selected" : ""}>sin parar</option><option value="0"${b.repetir ? "" : " selected"}>una vez</option></select>${u.x(b)}</div>`,
    analizar(b, info) { if (!melodias[b.m]) b.m = "feria"; info.melodias.add(b.m); info.conMelodia = true; },
    codigo: (b, g, n) => g.linea(`tocarMelodia(${b.pin}, melodia_${b.m}, ${melodias[b.m].notas.length}, ${b.repetir ? "true" : "false"});`, n, b.id),
    async ejecutar(b, x) { x.tocarMelodia(b.pin, b.m, !!b.repetir); await x.env.paso(); } });
  bloque({ tipo: "paraMelodia", grupo: "Salida", clase: "out", paleta: "parar melodía", nuevo: () => ({ type: "paraMelodia" }),
    html: (b, u) => `<div class="blk out" data-b="${b.id}"><span>parar melodía</span>${u.x(b)}</div>`,
    analizar(b, info) { info.conMelodia = true; },
    codigo: (b, g, n) => g.linea("pararMelodia();", n, b.id),
    async ejecutar(b, x) { x.pararMelodia(); await x.env.paso(); } });

  return { generar, analizar, interprete, identificador, pinesOrdenados, bloque, bloques, valor, valores, melodias };
})();
if (typeof module !== "undefined") module.exports = Codigo;
