/*
Prueba la lógica del servidor de cuentas (servidor/Codigo.gs) sin Google.

    node tests/probar_servidor.js

Carga Codigo.gs en un contexto aislado, con una base de datos en memoria
en lugar de la hoja de cálculo, y prueba cada acción.
*/
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');

const CODIGO = path.join(__dirname, '..', 'servidor', 'Codigo.gs');

function cargar() {
  const ctx = vm.createContext({console});
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx, {filename: 'Codigo.gs'});
  return ctx;
}

// base de datos en memoria con la misma interfaz que el adaptador de la hoja
function memDB() {
  const T = {};
  return {
    filas: t => (T[t] || []).map(r => Object.assign({}, r)),
    agregar: (t, o) => { (T[t] = T[t] || []).push(Object.assign({}, o)); },
    actualizar: (t, i, o) => { T[t][i] = Object.assign({}, T[t][i], o); },
    borrar: (t, i) => { T[t].splice(i, 1); },
    _T: T,
  };
}

function entorno() {
  const props = {};
  const env = {
    db: memDB(),
    hash: s => crypto.createHash('sha256').update(s, 'utf8').digest('hex'),
    azar: n => { let s = ''; while (s.length < n) s += crypto.randomBytes(16).toString('hex'); return s.slice(0, n); },
    t: 1_800_000_000_000,
    ahora: () => env.t,
    lock: fn => fn(),
    prop: k => props[k] || null,
    fijarProp: (k, v) => { props[k] = v; },
  };
  return env;
}

const PRUEBAS = [];
const prueba = (nombre, fn) => PRUEBAS.push([nombre, fn]);
function igual(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg || ''}: esperaba ${JSON.stringify(b)}, llegó ${JSON.stringify(a)}`); }
function si(c, msg) { if (!c) throw new Error(msg); }

// arma un servidor con la contraseña de profe y un curso abierto
function montar() {
  const ctx = cargar(), env = entorno();
  ctx.fijarPassProfe(env, 'profe123');
  const api = ctx.crearAPI(env);
  const pedir = p => JSON.parse(JSON.stringify(api.atender(p)));
  const profe = pedir({accion: 'profe.entrar', pass: 'profe123'});
  si(profe.ok, 'profe.entrar: ' + profe.error);
  const curso = pedir({accion: 'profe.crearCurso', token: profe.token, nombre: '8.º A'});
  si(curso.ok, 'crearCurso: ' + curso.error);
  // cuenta de equipo: por defecto el equipo se llama como el usuario en mayúsculas
  const alta = (usuario, pass = 'secreto1', equipo, integrantes = ['Ana P.', 'Luis M.']) =>
    pedir({accion: 'registrar', codigo: curso.codigo, equipo: equipo === undefined ? usuario.toUpperCase() : equipo, integrantes, usuario, pass});
  return {ctx, env, api, pedir, tp: profe.token, codigo: curso.codigo, alta};
}

prueba('registrar un equipo con código válido da token y perfil con integrantes', () => {
  const {alta, codigo} = montar();
  const r = alta('cohetes', 'secreto1', 'Los Cohetes', ['Ana P.', 'Luis M.', 'Sofi R.']);
  si(r.ok, r.error); si(r.token, 'sin token');
  igual(r.perfil.usuario, 'cohetes'); igual(r.perfil.curso, codigo); igual(r.perfil.equipo, 'Los Cohetes');
  igual(r.perfil.integrantes, ['Ana P.', 'Luis M.', 'Sofi R.']);
  igual(r.perfil.cursoNombre, '8.º A');
});

prueba('integrantes: texto con comas o saltos, sin vacíos ni repetidos, de 1 a 6', () => {
  const {alta, env} = montar();
  const r = alta('aaa', 'secreto1', 'A', 'Ana P.,\n  luis m. , Luis M.,,');
  si(r.ok, r.error); igual(r.perfil.integrantes, ['Ana P.', 'luis m.']);
  igual(env.db._T.Equipos[0].integrantes, 'Ana P., luis m.', 'en la hoja van separados por comas');
  si(!alta('bbb', 'secreto1', 'B', []).ok, 'sin integrantes');
  si(!alta('ccc', 'secreto1', 'C', ['   ']).ok, 'integrante en blanco');
  si(!alta('ddd', 'secreto1', 'D', ['a', 'b', 'c', 'd', 'e', 'f', 'g']).ok, '7 integrantes');
  si(!alta('eee', 'secreto1', 'E', ['<b>x</b>']).ok, 'nombre con HTML');
});

prueba('código de curso inválido o cerrado: no registra', () => {
  const {pedir, tp, codigo, alta} = montar();
  const r1 = pedir({accion: 'registrar', codigo: 'NOEXISTE', equipo: 'X', integrantes: ['X'], usuario: 'xx1', pass: 'secreto1'});
  si(!r1.ok && /código/i.test(r1.error), 'código inválido: ' + JSON.stringify(r1));
  pedir({accion: 'profe.activarCurso', token: tp, codigo, activo: false});
  const r2 = alta('beto');
  si(!r2.ok && /cerrado/i.test(r2.error), 'curso cerrado: ' + JSON.stringify(r2));
});

prueba('el código de curso no distingue mayúsculas ni espacios', () => {
  const {pedir, codigo} = montar();
  const r = pedir({accion: 'registrar', codigo: '  ' + codigo.toLowerCase() + ' ', equipo: 'Rayos', integrantes: ['Ana'], usuario: 'ana', pass: 'secreto1'});
  si(r.ok, r.error);
});

prueba('usuario repetido o nombre de equipo repetido en el curso no se registra', () => {
  const {alta, pedir, tp} = montar();
  si(alta('ana', 'secreto1', 'Cohetes').ok, 'primero');
  const r = alta('ANA', 'secreto1', 'Otro');
  si(!r.ok && /ya existe/i.test(r.error), JSON.stringify(r));
  const n = alta('beto', 'secreto1', 'cohetes');
  si(!n.ok && /nombre/i.test(n.error), 'nombre repetido: ' + JSON.stringify(n));
  const c2 = pedir({accion: 'profe.crearCurso', token: tp, nombre: '8.º B'}).codigo;
  si(pedir({accion: 'registrar', codigo: c2, equipo: 'Cohetes', integrantes: ['Zoe'], usuario: 'zoe', pass: 'secreto1'}).ok, 'en otro curso sí se puede');
});

prueba('formato de usuario, contraseña y nombre del equipo', () => {
  const {alta} = montar();
  si(!alta('a b').ok, 'usuario con espacio');
  si(!alta('ab').ok, 'usuario corto');
  si(!alta('ana', '123').ok, 'contraseña corta');
  si(!alta('ana', 'secreto1', '').ok, 'nombre vacío');
  si(!alta('ana', 'secreto1', 'x'.repeat(41)).ok, 'nombre largo');
});

prueba('la contraseña no se guarda en claro', () => {
  const {alta, env} = montar();
  alta('ana', 'miClaveSuper');
  si(!JSON.stringify(env.db._T).includes('miClaveSuper'), 'la contraseña aparece en la hoja');
});

prueba('entrar: contraseña correcta, mala y usuario inexistente', () => {
  const {alta, pedir} = montar();
  alta('ana');
  si(pedir({accion: 'entrar', usuario: 'Ana', pass: 'secreto1'}).ok, 'correcta (usuario en mayúscula)');
  const m = pedir({accion: 'entrar', usuario: 'ana', pass: 'otra'});
  si(!m.ok && /incorrect/i.test(m.error), JSON.stringify(m));
  const n = pedir({accion: 'entrar', usuario: 'nadie', pass: 'secreto1'});
  si(!n.ok && /incorrect/i.test(n.error), 'mismo mensaje para no revelar usuarios: ' + JSON.stringify(n));
});

prueba('varios integrantes entran a la vez a la misma cuenta y comparten el progreso', () => {
  const {alta, pedir, env} = montar();
  alta('cohetes');
  const a = pedir({accion: 'entrar', usuario: 'cohetes', pass: 'secreto1'});
  const b = pedir({accion: 'entrar', usuario: 'cohetes', pass: 'secreto1'});
  si(a.ok && b.ok && a.token !== b.token, 'dos sesiones');
  const s = pedir({accion: 'subir', token: a.token, estado: {done: {m1: true}}, resumen: {puntos: 1}, base: 0});
  si(s.ok, s.error);
  igual(pedir({accion: 'bajar', token: b.token}).estado.done, {m1: true}, 'la otra PC ve lo mismo');
  env.t += 1000;
  const c = pedir({accion: 'subir', token: b.token, estado: {done: {m2: true}}, resumen: {}, base: 0});
  si(!c.ok && c.codigo === 'conflicto', 'la otra PC debe mezclar primero');
  si(pedir({accion: 'bajar', token: a.token}).ok, 'la primera sesión sigue viva');
});

prueba('10 contraseñas malas bloquean 5 minutos; luego se puede', () => {
  const {alta, pedir, env} = montar();
  alta('ana');
  for (let i = 0; i < 10; i++) pedir({accion: 'entrar', usuario: 'ana', pass: 'mala'});
  const b = pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'});
  si(!b.ok && /minutos/i.test(b.error), 'bloqueado: ' + JSON.stringify(b));
  env.t += 5 * 60 * 1000 + 1;
  si(pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'}).ok, 'después del bloqueo');
});

prueba('token vencido (30 días) pide entrar de nuevo', () => {
  const {alta, pedir, env} = montar();
  const {token} = alta('ana');
  si(pedir({accion: 'bajar', token}).ok, 'token nuevo');
  env.t += 31 * 24 * 3600 * 1000;
  const r = pedir({accion: 'bajar', token});
  si(!r.ok && r.codigo === 'sesion', JSON.stringify(r));
});

prueba('subir y bajar el estado; conflicto si otra PC subió después', () => {
  const {alta, pedir, env} = montar();
  const {token} = alta('ana');
  const s1 = pedir({accion: 'subir', token, estado: {done: {m1: true}}, resumen: {robo: 1}, base: 0});
  si(s1.ok, s1.error);
  env.t += 1000;
  const s2 = pedir({accion: 'subir', token, estado: {done: {m1: true, m2: true}}, resumen: {robo: 2}, base: s1.actualizado});
  si(s2.ok, 'subir con base al día: ' + s2.error);
  env.t += 1000;
  const c = pedir({accion: 'subir', token, estado: {done: {m3: true}}, resumen: {robo: 1}, base: s1.actualizado});
  si(!c.ok && c.codigo === 'conflicto', 'conflicto: ' + JSON.stringify(c));
  igual(c.estado.done, {m1: true, m2: true}, 'el conflicto trae lo guardado');
  igual(c.actualizado, s2.actualizado);
  const b = pedir({accion: 'bajar', token});
  igual(b.estado.done, {m1: true, m2: true});
});

prueba('un estado de 120 000 caracteres va y vuelve igual', () => {
  const {alta, pedir} = montar();
  const {token} = alta('ana');
  const grande = {done: {m1: true}, code: {x: 'á'.repeat(120000)}};
  si(pedir({accion: 'subir', token, estado: grande, resumen: {}, base: 0}).ok, 'subir grande');
  igual(pedir({accion: 'bajar', token}).estado, grande);
});

prueba('entrar devuelve el estado guardado', () => {
  const {alta, pedir} = montar();
  const {token} = alta('ana');
  pedir({accion: 'subir', token, estado: {done: {m5: true}}, resumen: {robo: 1}, base: 0});
  const r = pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'});
  igual(r.estado.done, {m5: true}); si(r.actualizado > 0, 'actualizado');
});

prueba('subir guarda los puntos que calcula la app', () => {
  const {alta, pedir, tp, codigo} = montar();
  const {token} = alta('ana');
  pedir({accion: 'subir', token, estado: {done: {m1: true, b1: true}}, resumen: {robo: 2, puntos: 4}, base: 0});
  const a = pedir({accion: 'profe.equipos', token: tp, curso: codigo}).equipos.find(x => x.usuario === 'ana');
  igual(a.puntos, 4); igual(a.resumen.robo, 2);
});

prueba('ranking de equipos del curso por puntos', () => {
  const {alta, pedir, tp} = montar();
  const tok = {};
  for (const [u, eq] of [['aa1', 'Cohetes'], ['bb1', 'Rayos'], ['cc1', 'Abejas']]) tok[u] = alta(u, 'secreto1', eq).token;
  const otro = pedir({accion: 'profe.crearCurso', token: tp, nombre: '8.º B'}).codigo;
  pedir({accion: 'registrar', codigo: otro, equipo: 'Lejanos', integrantes: ['X'], usuario: 'zz1', pass: 'secreto1'});
  pedir({accion: 'subir', token: tok.aa1, estado: {done: {}}, resumen: {puntos: 4}, base: 0});
  pedir({accion: 'subir', token: tok.bb1, estado: {done: {}}, resumen: {puntos: 9}, base: 0});
  const r = pedir({accion: 'ranking', token: tok.aa1});
  si(r.ok, r.error);
  igual(r.equipos.map(e => e.equipo), ['Rayos', 'Cohetes', 'Abejas'], 'por puntos; empate por nombre; solo su curso');
  igual(r.equipos[0].puntos, 9); igual(r.equipos[0].integrantes, ['Ana P.', 'Luis M.']);
  igual(r.miEquipo, 'aa1'); igual(r.curso, '8.º A');
  si(!('sal' in r.equipos[0]) && !('hash' in r.equipos[0]), 'el ranking no trae datos de la contraseña');
});

prueba('el equipo puede actualizar sus integrantes', () => {
  const {alta, pedir} = montar();
  const {token} = alta('ana');
  const r = pedir({accion: 'integrantes', token, integrantes: ['Ana P.', 'Nuevo Q.']});
  si(r.ok, r.error); igual(r.perfil.integrantes, ['Ana P.', 'Nuevo Q.']);
  igual(pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'}).perfil.integrantes, ['Ana P.', 'Nuevo Q.']);
  si(!pedir({accion: 'integrantes', token, integrantes: []}).ok, 'no puede quedar vacío');
});

prueba('un equipo no puede usar acciones de profesor', () => {
  const {alta, pedir, codigo} = montar();
  const {token} = alta('ana');
  for (const accion of ['profe.cursos', 'profe.equipos', 'profe.resetPass', 'profe.borrar', 'profe.editar']) {
    const r = pedir({accion, token, curso: codigo, usuario: 'ana'});
    si(!r.ok && r.codigo === 'permiso', accion + ': ' + JSON.stringify(r));
  }
  const p = pedir({accion: 'profe.entrar', pass: 'secreto1'});
  si(!p.ok, 'profe.entrar con contraseña de equipo');
});

prueba('acción desconocida o pedido raro: error sin romper', () => {
  const {pedir} = montar();
  si(!pedir({accion: 'borrarTodo'}).ok, 'acción desconocida');
  si(!pedir({}).ok, 'vacío');
  si(!pedir({accion: 'entrar'}).ok, 'sin datos');
  si(!pedir({accion: 'hecha'}).ok, 'la acción vieja de pareja ya no existe');
});

prueba('resetPass da temporal; al entrar debeCambiar; cambiarPass', () => {
  const {alta, pedir, tp} = montar();
  alta('ana');
  const r = pedir({accion: 'profe.resetPass', token: tp, usuario: 'ana'});
  si(r.ok && r.temporal && r.temporal.length >= 6, JSON.stringify(r));
  si(!pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'}).ok, 'la vieja ya no sirve');
  const e = pedir({accion: 'entrar', usuario: 'ana', pass: r.temporal});
  si(e.ok && e.debeCambiar === true, 'debeCambiar: ' + JSON.stringify(e));
  si(!pedir({accion: 'cambiarPass', token: e.token, nueva: '12'}).ok, 'nueva corta');
  si(pedir({accion: 'cambiarPass', token: e.token, nueva: 'nueva123'}).ok, 'cambiar');
  const e2 = pedir({accion: 'entrar', usuario: 'ana', pass: 'nueva123'});
  si(e2.ok && !e2.debeCambiar, 'después de cambiar');
});

prueba('profe: cursos, equipos con resumen, editar, mover, borrar y ver estado', () => {
  const {alta, pedir, tp, codigo} = montar();
  const c2 = pedir({accion: 'profe.crearCurso', token: tp, nombre: '8.º B'});
  si(c2.codigo !== codigo, 'códigos distintos');
  const cursos = pedir({accion: 'profe.cursos', token: tp}).cursos;
  igual(cursos.map(c => c.nombre), ['8.º A', '8.º B']);
  igual(cursos[0].equipos, 0);
  const {token} = alta('ana', 'secreto1', 'Cohetes');
  alta('beto', 'secreto1', 'Rayos');
  pedir({accion: 'subir', token, estado: {done: {m1: true}, code: {c1: [[1]]}}, resumen: {robo: 1, puntos: 1}, base: 0});
  const eq = pedir({accion: 'profe.equipos', token: tp, curso: codigo}).equipos;
  igual(eq.length, 2); igual(eq[0].equipo, 'Cohetes'); igual(eq[0].integrantes, ['Ana P.', 'Luis M.']); si(eq[0].ultimoAcceso > 0, 'ultimoAcceso');
  igual(pedir({accion: 'profe.equipo', token: tp, usuario: 'ana'}).estado.code, {c1: [[1]]});
  si(!pedir({accion: 'profe.editar', token: tp, usuario: 'ana', equipo: 'rayos'}).ok, 'no puede tomar el nombre de otro equipo');
  si(pedir({accion: 'profe.editar', token: tp, usuario: 'ana', equipo: 'Cometas', integrantes: 'Ana P., Sofi R.'}).ok, 'editar');
  const e2 = pedir({accion: 'profe.equipos', token: tp, curso: codigo}).equipos[0];
  igual([e2.equipo, e2.integrantes], ['Cometas', ['Ana P.', 'Sofi R.']]);
  si(pedir({accion: 'profe.editar', token: tp, usuario: 'ana', integrantes: ['Ana P.']}).ok, 'solo integrantes');
  igual(pedir({accion: 'profe.equipos', token: tp, curso: codigo}).equipos[0].equipo, 'Cometas', 'el nombre se queda');
  pedir({accion: 'registrar', codigo: c2.codigo, equipo: 'Rayos', integrantes: ['Z'], usuario: 'zoe', pass: 'secreto1'});
  si(!pedir({accion: 'profe.mover', token: tp, usuario: 'beto', curso: c2.codigo}).ok, 'en 8.º B ya hay unos Rayos');
  si(pedir({accion: 'profe.mover', token: tp, usuario: 'ana', curso: c2.codigo}).ok, 'mover');
  igual(pedir({accion: 'profe.equipos', token: tp, curso: c2.codigo}).equipos.length, 2);
  si(!pedir({accion: 'profe.mover', token: tp, usuario: 'ana', curso: 'NOEXISTE'}).ok, 'mover a curso inexistente');
  si(pedir({accion: 'profe.borrar', token: tp, usuario: 'ana'}).ok, 'borrar');
  igual(pedir({accion: 'profe.equipos', token: tp, curso: c2.codigo}).equipos.length, 1);
  si(!pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'}).ok, 'borrado no entra');
  si(!pedir({accion: 'bajar', token}).ok, 'su token deja de servir');
});

prueba('el registro guarda las acciones', () => {
  const {alta, pedir, env} = montar();
  const {token} = alta('ana');
  pedir({accion: 'subir', token, estado: {}, resumen: {}, base: 0});
  const acc = env.db.filas('Registro').map(r => r.accion);
  si(acc.includes('registrar') && acc.includes('subir'), JSON.stringify(acc));
});

/* --- adaptador de Google: se prueba con una hoja de cálculo falsa --- */
function googleFalso() {
  const hojas = {}, props = {}, leido = {n: 0};
  const hoja = nombre => {
    const filas = [];       // filas[0] = encabezados; todo se guarda como texto (formato «texto sin formato»)
    let formato = null;
    const h = {
      nombre, filas,
      getName: () => nombre,
      getLastRow: () => filas.length,
      getMaxRows: () => Math.max(1000, filas.length),
      setFrozenRows: () => h,
      appendRow: v => { filas.push(v.map(x => String(x))); return h; },
      deleteRow: r => { filas.splice(r - 1, 1); return h; },
      getRange: (r, c, nr, nc) => ({
        getValues: () => filas.slice(r - 1, r - 1 + nr).map(f => { const o = []; for (let j = 0; j < nc; j++) { const v = f[c - 1 + j] === undefined ? '' : f[c - 1 + j]; leido.n += String(v).length; o.push(v); } return o; }),
        setValues: vs => { vs.forEach((v, k) => { while (filas.length < r + k) filas.push([]); v.forEach((x, j) => { filas[r - 1 + k][c - 1 + j] = String(x); }); }); },
        setNumberFormat: f => { formato = f; },
        setFontWeight: () => {},
      }),
      _formato: () => formato,
    };
    return h;
  };
  const ss = {getSheetByName: n => hojas[n] || null, insertSheet: n => (hojas[n] = hoja(n))};
  return {
    hojas, props, leido,
    globales: {
      SpreadsheetApp: {getActiveSpreadsheet: () => ss},
      LockService: {getScriptLock: () => ({waitLock: () => {}, releaseLock: () => {}})},
      PropertiesService: {getScriptProperties: () => ({getProperty: k => props[k] || null, setProperty: (k, v) => { props[k] = String(v); }})},
      Utilities: {
        computeDigest: (alg, s) => [...crypto.createHash('sha256').update(s, 'utf8').digest()].map(b => b > 127 ? b - 256 : b),
        getUuid: () => crypto.randomUUID(),
        DigestAlgorithm: {SHA_256: 'SHA_256'}, Charset: {UTF_8: 'UTF_8'},
      },
      ContentService: {createTextOutput: t => ({t, setMimeType() { return this; }}), MimeType: {JSON: 'json'}},
    },
  };
}

prueba('Codigo.gs carga sin Google y tiene doPost, doGet, onOpen e instalar', () => {
  const ctx = cargar();
  for (const f of ['doPost', 'doGet', 'onOpen', 'instalar', 'envGoogle']) si(typeof ctx[f] === 'function', 'falta ' + f);
});

prueba('adaptador de Google: flujo completo por doPost con la hoja como texto', () => {
  const g = googleFalso();
  const ctx = vm.createContext(Object.assign({console}, g.globales));
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx);
  ctx.instalar(true);
  for (const t of ['Cursos', 'Equipos', 'Progreso', 'Sesiones', 'Registro']) {
    si(g.hojas[t], 'falta la pestaña ' + t);
    si(g.hojas[t]._formato() === '@', t + ' debe tener formato de texto');
  }
  igual(g.hojas.Equipos.filas[0].slice(0, 4), ['usuario', 'equipo', 'curso', 'integrantes'], 'encabezados');
  si(!g.hojas.Alumnos, 'ya no hay pestaña Alumnos');
  ctx.fijarPassProfe(ctx.envGoogle(), 'profe123');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  const tp = post({accion: 'profe.entrar', pass: 'profe123'}).token;
  si(tp, 'profe.entrar');
  const codigo = post({accion: 'profe.crearCurso', token: tp, nombre: '8.º A'}).codigo;
  for (const u of ['ana', 'beto', 'caro']) si(post({accion: 'registrar', codigo, equipo: u, integrantes: ['A ' + u, 'B ' + u], usuario: u, pass: 'secreto1'}).ok, 'registrar ' + u);
  const tk = post({accion: 'entrar', usuario: 'beto', pass: 'secreto1'}).token;
  const grande = {done: {m1: true}, code: {x: '=SUMA(A1)+' + 'ñ'.repeat(100000)}};
  si(post({accion: 'subir', token: tk, estado: grande, resumen: {robo: 1, puntos: 1}, base: 0}).ok, 'subir');
  igual(post({accion: 'bajar', token: tk}).estado, grande, 'el estado grande vuelve igual');
  si(post({accion: 'profe.borrar', token: tp, usuario: 'ana'}).ok, 'borrar la primera fila');
  si(post({accion: 'entrar', usuario: 'caro', pass: 'secreto1'}).ok, 'caro sigue en su fila después de borrar');
  const al = post({accion: 'profe.equipos', token: tp, curso: codigo}).equipos;
  igual(al.map(a => a.usuario), ['beto', 'caro']);
  igual(al[0].puntos, 1); igual(al[0].integrantes, ['A beto', 'B beto']);
  igual(post({accion: 'ranking', token: tk}).equipos.map(e => e.usuario), ['beto', 'caro']);
  si(JSON.parse(ctx.doPost({postData: {contents: 'no es json'}}).t).ok === false, 'pedido roto: error sin romper');
  si(/funcionando/i.test(ctx.doGet().t), 'doGet');
});

prueba('adaptador de Google: subir no lee el progreso completo de toda la clase', () => {
  const g = googleFalso();
  const ctx = vm.createContext(Object.assign({console}, g.globales));
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx);
  ctx.instalar(true); ctx.fijarPassProfe(ctx.envGoogle(), 'profe123');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  const tp = post({accion: 'profe.entrar', pass: 'profe123'}).token;
  const codigo = post({accion: 'profe.crearCurso', token: tp, nombre: '8.º A'}).codigo;
  const tk = {};
  for (let i = 0; i < 20; i++) {
    const u = 'alumno' + i;
    tk[u] = post({accion: 'registrar', codigo, equipo: 'Equipo ' + i, integrantes: ['A ' + i], usuario: u, pass: 'secreto1'}).token;
    si(post({accion: 'subir', token: tk[u], estado: {done: {m1: true}, code: {x: 'z'.repeat(60000)}}, resumen: {puntos: 1}, base: 0}).ok, 'subir ' + u);
  }
  const b = post({accion: 'bajar', token: tk.alumno5});
  g.leido.n = 0;
  si(post({accion: 'subir', token: tk.alumno5, estado: {done: {m1: true, m2: true}, code: {x: 'y'.repeat(60000)}}, resumen: {puntos: 2}, base: b.actualizado}).ok, 'subir');
  si(g.leido.n < 200000, `un subir leyó ${g.leido.n} caracteres (20 equipos × 60 000): debería leer solo el suyo`);
  g.leido.n = 0;
  igual(post({accion: 'profe.equipos', token: tp, curso: codigo}).equipos.length, 20);
  si(g.leido.n < 100000, `la tabla del profe leyó ${g.leido.n} caracteres: no necesita los programas`);
  g.leido.n = 0;
  igual(post({accion: 'ranking', token: tk.alumno5}).equipos.length, 20);
  si(g.leido.n < 100000, `el ranking leyó ${g.leido.n} caracteres: no necesita los programas`);
  igual(post({accion: 'bajar', token: tk.alumno5}).estado.code.x, 'y'.repeat(60000), 'el estado sigue bien');
  igual(post({accion: 'bajar', token: tk.alumno6}).estado.code.x, 'z'.repeat(60000), 'y el de los demás también');
});

let malos = 0;
for (const [nombre, fn] of PRUEBAS) {
  try { fn(); console.log('  ✓ ' + nombre); }
  catch (e) { malos++; console.log('  ✗ ' + nombre + '\n      ' + String(e && e.message || e).split('\n')[0]); }
}
console.log(`\nPruebas del servidor que fallan: ${malos}`);
process.exit(malos ? 1 : 0);
