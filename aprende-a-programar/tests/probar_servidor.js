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
  // un alumno crea su grupo: por defecto el grupo se llama como el usuario en mayúsculas
  const alta = (usuario, pass = 'secreto1', grupo, nombre = 'Ana P.', codigo = curso.codigo) =>
    pedir({accion: 'registrar', codigo, grupo: grupo === undefined ? usuario.toUpperCase() : grupo, nombre, usuario, pass});
  // el creador agrega a un compañero con contraseña temporal
  const sumar = (token, usuario, temporal = 'temporal1', nombre = 'Luis M.') => pedir({accion: 'agregar', token, usuario, temporal, nombre});
  return {ctx, env, api, pedir, tp: profe.token, codigo: curso.codigo, alta, sumar};
}
const tablas = env => env.db._T;

prueba('crear un grupo con código válido da token y perfil; quien lo crea es el creador', () => {
  const {alta, codigo, env} = montar();
  const r = alta('ana', 'secreto1', 'Los Cohetes', 'Ana P.');
  si(r.ok, r.error); si(r.token, 'sin token');
  igual([r.perfil.usuario, r.perfil.nombre, r.perfil.grupoNombre, r.perfil.curso, r.perfil.cursoNombre, r.perfil.creador],
        ['ana', 'Ana P.', 'Los Cohetes', codigo, '8.º A', true]);
  igual(r.perfil.integrantes, [{usuario: 'ana', nombre: 'Ana P.', creador: true}]);
  igual(tablas(env).Grupos.length, 1); igual(tablas(env).Alumnos.length, 1);
  si(/^G[A-Z2-9]{7}$/.test(r.perfil.grupo), 'id de grupo: ' + r.perfil.grupo);
});

prueba('código de curso inválido o cerrado: no registra', () => {
  const {pedir, tp, codigo, alta} = montar();
  const r1 = alta('xx1', 'secreto1', 'X', 'Xavi', 'NOEXISTE');
  si(!r1.ok && /código/i.test(r1.error), 'código inválido: ' + JSON.stringify(r1));
  pedir({accion: 'profe.activarCurso', token: tp, codigo, activo: false});
  const r2 = alta('beto');
  si(!r2.ok && /cerrado/i.test(r2.error), 'curso cerrado: ' + JSON.stringify(r2));
});

prueba('el código de curso no distingue mayúsculas ni espacios', () => {
  const {alta, codigo} = montar();
  si(alta('ana', 'secreto1', 'Rayos', 'Ana', '  ' + codigo.toLowerCase() + ' ').ok, 'minúsculas y espacios');
});

prueba('usuario repetido o nombre de grupo repetido en el curso no se registra', () => {
  const {alta, pedir, tp} = montar();
  si(alta('ana', 'secreto1', 'Cohetes').ok, 'primero');
  const r = alta('ANA', 'secreto1', 'Otro');
  si(!r.ok && /ya existe/i.test(r.error), JSON.stringify(r));
  const n = alta('beto', 'secreto1', 'cohetes');
  si(!n.ok && /nombre/i.test(n.error), 'nombre repetido: ' + JSON.stringify(n));
  const c2 = pedir({accion: 'profe.crearCurso', token: tp, nombre: '8.º B'}).codigo;
  si(alta('zoe', 'secreto1', 'Cohetes', 'Zoe', c2).ok, 'en otro curso sí se puede');
});

prueba('formato de usuario, contraseña y nombres', () => {
  const {alta} = montar();
  si(!alta('a b').ok, 'usuario con espacio');
  si(!alta('ab').ok, 'usuario corto');
  si(!alta('ana', '123').ok, 'contraseña corta');
  si(!alta('ana', 'secreto1', '').ok, 'nombre del grupo vacío');
  si(!alta('ana', 'secreto1', 'x'.repeat(41)).ok, 'nombre largo');
  si(!alta('ana', 'secreto1', 'Rayos', '').ok, 'sin el nombre del alumno');
  si(!alta('ana', 'secreto1', 'Rayos', '<b>x</b>').ok, 'nombre con HTML');
});

prueba('la contraseña (y la temporal) no se guardan en claro', () => {
  const {alta, sumar, env} = montar();
  const {token} = alta('ana', 'miClaveSuper');
  sumar(token, 'luis', 'tempoLuis9');
  const todo = JSON.stringify(tablas(env));
  si(!todo.includes('miClaveSuper') && !todo.includes('tempoLuis9'), 'una contraseña aparece en la hoja');
});

prueba('el creador agrega compañeros con contraseña temporal; al entrar deben cambiarla', () => {
  const {alta, sumar, pedir} = montar();
  const {token} = alta('ana', 'secreto1', 'Cohetes');
  const r = sumar(token, 'Luis', 'temporal1', 'Luis M.');
  si(r.ok, r.error);
  igual(r.perfil.integrantes.map(a => a.usuario), ['ana', 'luis']);
  const e = pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'});
  si(e.ok && e.debeCambiar === true, 'debeCambiar: ' + JSON.stringify(e));
  igual([e.perfil.grupoNombre, e.perfil.nombre, e.perfil.creador], ['Cohetes', 'Luis M.', false]);
  si(!pedir({accion: 'cambiarPass', token: e.token, nueva: '12'}).ok, 'nueva corta');
  si(pedir({accion: 'cambiarPass', token: e.token, nueva: 'luisClave'}).ok, 'cambiar');
  si(!pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).ok, 'la temporal ya no sirve');
  const e2 = pedir({accion: 'entrar', usuario: 'luis', pass: 'luisClave'});
  si(e2.ok && !e2.debeCambiar, 'después de cambiar');
});

prueba('agregar: solo el creador, usuario libre, máximo 6, temporal de 6 o más, curso abierto', () => {
  const {alta, sumar, pedir, tp, codigo} = montar();
  const {token} = alta('ana');
  alta('beto', 'secreto1', 'Rayos');
  const dup = sumar(token, 'beto');
  si(!dup.ok && /ya existe/i.test(dup.error), 'usuario de otro grupo: ' + JSON.stringify(dup));
  si(!sumar(token, 'luis', '123').ok, 'temporal corta');
  si(!sumar(token, 'luis', 'temporal1', '').ok, 'sin nombre');
  si(sumar(token, 'luis').ok, 'luis');
  const tl = pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).token;
  const noCreador = sumar(tl, 'sofi');
  si(!noCreador.ok && noCreador.codigo === 'permiso', 'un compañero no puede agregar: ' + JSON.stringify(noCreador));
  for (const u of ['sofi', 'teo', 'uma', 'val']) si(sumar(token, u).ok, 'agregar ' + u);
  const septimo = sumar(token, 'wil');
  si(!septimo.ok && /6/.test(septimo.error), '7 integrantes: ' + JSON.stringify(septimo));
  const {token: t2} = alta('caro', 'secreto1', 'Abejas');
  pedir({accion: 'profe.activarCurso', token: tp, codigo, activo: false});
  const cerrado = sumar(t2, 'dani');
  si(!cerrado.ok && /cerrado/i.test(cerrado.error), 'curso cerrado: ' + JSON.stringify(cerrado));
});

prueba('quitar: el creador saca a un compañero, que ya no entra; no puede quitarse a sí mismo', () => {
  const {alta, sumar, pedir} = montar();
  const {token} = alta('ana');
  sumar(token, 'luis');
  const tl = pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).token;
  si(!pedir({accion: 'quitar', token: tl, usuario: 'ana'}).ok, 'un compañero no puede quitar');
  si(!pedir({accion: 'quitar', token, usuario: 'ana'}).ok, 'no se quita a sí mismo');
  const {token: tb} = alta('beto', 'secreto1', 'Rayos');
  si(!pedir({accion: 'quitar', token: tb, usuario: 'luis'}).ok, 'no puede quitar a alguien de otro grupo');
  const r = pedir({accion: 'quitar', token, usuario: 'luis'});
  si(r.ok, r.error); igual(r.perfil.integrantes.map(a => a.usuario), ['ana']);
  si(!pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).ok, 'luis ya no entra');
  si(!pedir({accion: 'bajar', token: tl}).ok, 'su sesión se cierra');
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

prueba('cada integrante entra con su usuario y todos comparten el progreso del grupo', () => {
  const {alta, sumar, pedir, env} = montar();
  const {token: ta} = alta('ana');
  sumar(ta, 'luis');
  const tl = pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).token;
  pedir({accion: 'cambiarPass', token: tl, nueva: 'luisClave'});
  const s = pedir({accion: 'subir', token: ta, estado: {done: {m1: true}}, resumen: {puntos: 1}, base: 0});
  si(s.ok, s.error);
  const b = pedir({accion: 'bajar', token: tl});
  igual(b.estado.done, {m1: true}, 'luis ve lo que subió ana');
  igual(pedir({accion: 'entrar', usuario: 'luis', pass: 'luisClave'}).estado.done, {m1: true}, 'y al entrar también');
  env.t += 1000;
  const c = pedir({accion: 'subir', token: tl, estado: {done: {m2: true}}, resumen: {}, base: 0});
  si(!c.ok && c.codigo === 'conflicto', 'la otra PC debe mezclar primero');
  si(pedir({accion: 'subir', token: tl, estado: {done: {m1: true, m2: true}}, resumen: {puntos: 2}, base: c.actualizado}).ok, 'después de mezclar');
  igual(tablas(env).Progreso.length, 1, 'una sola fila de progreso por grupo');
  const {token: tb} = alta('beto', 'secreto1', 'Rayos');
  igual(pedir({accion: 'bajar', token: tb}).estado, null, 'otro grupo no ve ese progreso');
});

prueba('10 contraseñas malas bloquean 5 minutos solo a ese alumno', () => {
  const {alta, sumar, pedir, env} = montar();
  const {token} = alta('ana'); sumar(token, 'luis');
  for (let i = 0; i < 10; i++) pedir({accion: 'entrar', usuario: 'ana', pass: 'mala'});
  const b = pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'});
  si(!b.ok && /minutos/i.test(b.error), 'bloqueado: ' + JSON.stringify(b));
  si(pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).ok, 'su compañero sí entra');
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
  igual(pedir({accion: 'bajar', token}).estado.done, {m1: true, m2: true});
});

prueba('un estado de 120 000 caracteres va y vuelve igual', () => {
  const {alta, pedir} = montar();
  const {token} = alta('ana');
  const grande = {done: {m1: true}, code: {x: 'á'.repeat(120000)}};
  si(pedir({accion: 'subir', token, estado: grande, resumen: {}, base: 0}).ok, 'subir grande');
  igual(pedir({accion: 'bajar', token}).estado, grande);
});

prueba('subir guarda los puntos que calcula la app', () => {
  const {alta, pedir, tp, codigo} = montar();
  const {token, perfil} = alta('ana');
  pedir({accion: 'subir', token, estado: {done: {m1: true, b1: true}}, resumen: {robo: 2, puntos: 4}, base: 0});
  const g = pedir({accion: 'profe.grupos', token: tp, curso: codigo}).grupos.find(x => x.grupo === perfil.grupo);
  igual(g.puntos, 4); igual(g.resumen.robo, 2);
});

prueba('ranking de grupos del curso por puntos, con los nombres de los integrantes', () => {
  const {alta, sumar, pedir, tp} = montar();
  const tok = {};
  for (const [u, g] of [['aa1', 'Cohetes'], ['bb1', 'Rayos'], ['cc1', 'Abejas']]) tok[u] = alta(u, 'secreto1', g, u.toUpperCase() + ' A.').token;
  sumar(tok.bb1, 'bb2', 'temporal1', 'BB2 B.');
  const otro = pedir({accion: 'profe.crearCurso', token: tp, nombre: '8.º B'}).codigo;
  alta('zz1', 'secreto1', 'Lejanos', 'Z', otro);
  pedir({accion: 'subir', token: tok.aa1, estado: {done: {}}, resumen: {puntos: 4}, base: 0});
  pedir({accion: 'subir', token: tok.bb1, estado: {done: {}}, resumen: {puntos: 9}, base: 0});
  const r = pedir({accion: 'ranking', token: tok.aa1});
  si(r.ok, r.error);
  igual(r.grupos.map(e => e.nombre), ['Rayos', 'Cohetes', 'Abejas'], 'por puntos; empate por nombre; solo su curso');
  igual(r.grupos[0].puntos, 9); igual(r.grupos[0].integrantes, ['BB1 A.', 'BB2 B.']);
  igual(r.curso, '8.º A');
  si(r.miGrupo === r.grupos[1].grupo, 'marca mi grupo');
  const txt = JSON.stringify(r);
  si(!/sal|hash|bb2"/.test(txt.replace(/"grupos"/, '')), 'el ranking no trae usuarios ni datos de la contraseña: ' + txt);
});

prueba('un alumno no puede usar acciones de profesor', () => {
  const {alta, pedir, codigo} = montar();
  const {token, perfil} = alta('ana');
  for (const accion of ['profe.cursos', 'profe.grupos', 'profe.grupo', 'profe.resetPass', 'profe.borrarGrupo', 'profe.renombrar', 'profe.quitarAlumno', 'profe.mover', 'profe.agregarAlumno']) {
    const r = pedir({accion, token, curso: codigo, usuario: 'ana', grupo: perfil.grupo, nombre: 'X'});
    si(!r.ok && r.codigo === 'permiso', accion + ': ' + JSON.stringify(r));
  }
  si(!pedir({accion: 'profe.entrar', pass: 'secreto1'}).ok, 'profe.entrar con contraseña de alumno');
});

prueba('acción desconocida o pedido raro: error sin romper', () => {
  const {pedir} = montar();
  si(!pedir({accion: 'borrarTodo'}).ok, 'acción desconocida');
  si(!pedir({}).ok, 'vacío');
  si(!pedir({accion: 'entrar'}).ok, 'sin datos');
  si(!pedir({accion: 'integrantes'}).ok, 'la acción vieja de equipo ya no existe');
});

prueba('profe: resetPass de un alumno da temporal y cierra su sesión', () => {
  const {alta, pedir, tp} = montar();
  const {token} = alta('ana');
  const r = pedir({accion: 'profe.resetPass', token: tp, usuario: 'ana'});
  si(r.ok && r.temporal && r.temporal.length >= 6, JSON.stringify(r));
  si(!pedir({accion: 'bajar', token}).ok, 'la sesión vieja se cierra');
  si(!pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'}).ok, 'la vieja ya no sirve');
  const e = pedir({accion: 'entrar', usuario: 'ana', pass: r.temporal});
  si(e.ok && e.debeCambiar === true, 'debeCambiar: ' + JSON.stringify(e));
});

prueba('profe: cursos, grupos con integrantes, renombrar, editar alumno, quitar, mover, borrar', () => {
  const {alta, sumar, pedir, tp, codigo} = montar();
  const c2 = pedir({accion: 'profe.crearCurso', token: tp, nombre: '8.º B'});
  si(c2.codigo !== codigo, 'códigos distintos');
  let cursos = pedir({accion: 'profe.cursos', token: tp}).cursos;
  igual(cursos.map(c => c.nombre), ['8.º A', '8.º B']); igual(cursos[0].grupos, 0);
  const {token, perfil: pa} = alta('ana', 'secreto1', 'Cohetes', 'Ana P.');
  sumar(token, 'luis', 'temporal1', 'Luis M.');
  const {perfil: pb} = alta('beto', 'secreto1', 'Rayos', 'Beto R.');
  cursos = pedir({accion: 'profe.cursos', token: tp}).cursos;
  igual([cursos[0].grupos, cursos[0].alumnos], [2, 3]);
  pedir({accion: 'subir', token, estado: {done: {m1: true}, code: {c1: [[1]]}}, resumen: {robo: 1, puntos: 1}, base: 0});
  const gs = pedir({accion: 'profe.grupos', token: tp, curso: codigo}).grupos;
  igual(gs.length, 2); igual(gs[0].nombre, 'Cohetes'); igual(gs[0].creador, 'ana');
  igual(gs[0].integrantes.map(a => [a.usuario, a.nombre, a.debeCambiar]), [['ana', 'Ana P.', false], ['luis', 'Luis M.', true]]);
  si(gs[0].ultimoAcceso > 0 && gs[0].integrantes[0].ultimoAcceso > 0, 'ultimoAcceso');
  igual(gs[0].integrantes[1].ultimoAcceso, 0, 'luis todavía no entra');
  igual(pedir({accion: 'profe.grupo', token: tp, grupo: pa.grupo}).estado.code, {c1: [[1]]});
  si(!pedir({accion: 'profe.renombrar', token: tp, grupo: pa.grupo, nombre: 'rayos'}).ok, 'no puede tomar el nombre de otro grupo');
  si(pedir({accion: 'profe.renombrar', token: tp, grupo: pa.grupo, nombre: 'Cometas'}).ok, 'renombrar');
  si(pedir({accion: 'profe.editarAlumno', token: tp, usuario: 'luis', nombre: 'Luis Q.'}).ok, 'editar alumno');
  const g2 = pedir({accion: 'profe.grupos', token: tp, curso: codigo}).grupos[0];
  igual([g2.nombre, g2.integrantes[1].nombre], ['Cometas', 'Luis Q.']);
  // el profesor agrega un alumno: contraseña temporal, debe cambiarla al entrar; no repite usuario; máximo 6
  const ag = pedir({accion: 'profe.agregarAlumno', token: tp, grupo: pa.grupo, nombre: 'Mia R.', usuario: 'mia'});
  si(ag.ok && /^[a-z0-9]{6}$/.test(ag.temporal), 'profe agrega a mia: ' + JSON.stringify(ag));
  const em = pedir({accion: 'entrar', usuario: 'mia', pass: ag.temporal});
  si(em.ok && em.debeCambiar && em.perfil.grupo === pa.grupo, 'mia entra con la temporal y queda en el grupo');
  si(!pedir({accion: 'profe.agregarAlumno', token: tp, grupo: pa.grupo, nombre: 'Otra', usuario: 'mia'}).ok, 'no repite usuario');
  si(!pedir({accion: 'profe.agregarAlumno', token: tp, grupo: 'GNOEXISTE', nombre: 'Otra', usuario: 'otra'}).ok, 'grupo inexistente');
  for (const u of ['m2', 'm3', 'm4']) pedir({accion: 'profe.agregarAlumno', token: tp, grupo: pa.grupo, nombre: 'X ' + u, usuario: u + 'xx'});
  si(!pedir({accion: 'profe.agregarAlumno', token: tp, grupo: pa.grupo, nombre: 'Siete', usuario: 'siete'}).ok, 'máximo 6 integrantes');
  for (const u of ['mia', 'm2xx', 'm3xx', 'm4xx']) pedir({accion: 'profe.quitarAlumno', token: tp, usuario: u});
  // quitar al creador: el grupo pasa a luis
  si(pedir({accion: 'profe.quitarAlumno', token: tp, usuario: 'ana'}).ok, 'quitar a ana');
  igual(pedir({accion: 'profe.grupos', token: tp, curso: codigo}).grupos[0].creador, 'luis', 'luis queda a cargo');
  si(!pedir({accion: 'profe.quitarAlumno', token: tp, usuario: 'luis'}).ok, 'no se puede dejar el grupo vacío');
  alta('zoe', 'secreto1', 'Rayos', 'Zoe', c2.codigo);
  si(!pedir({accion: 'profe.mover', token: tp, grupo: pb.grupo, curso: c2.codigo}).ok, 'en 8.º B ya hay unos Rayos');
  si(pedir({accion: 'profe.mover', token: tp, grupo: pa.grupo, curso: c2.codigo}).ok, 'mover');
  igual(pedir({accion: 'profe.grupos', token: tp, curso: c2.codigo}).grupos.length, 2);
  si(!pedir({accion: 'profe.mover', token: tp, grupo: pa.grupo, curso: 'NOEXISTE'}).ok, 'mover a curso inexistente');
  const tl = pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).token;
  si(pedir({accion: 'profe.borrarGrupo', token: tp, grupo: pa.grupo}).ok, 'borrar grupo');
  igual(pedir({accion: 'profe.grupos', token: tp, curso: c2.codigo}).grupos.length, 1);
  si(!pedir({accion: 'entrar', usuario: 'luis', pass: 'temporal1'}).ok, 'sus integrantes ya no entran');
  si(!pedir({accion: 'bajar', token: tl}).ok, 'su token deja de servir');
  si(!pedir({accion: 'profe.grupo', token: tp, grupo: pa.grupo}).ok, 'el grupo ya no existe');
});

prueba('el registro guarda las acciones', () => {
  const {alta, sumar, pedir, env} = montar();
  const {token} = alta('ana');
  sumar(token, 'luis');
  pedir({accion: 'subir', token, estado: {}, resumen: {}, base: 0});
  const acc = env.db.filas('Registro').map(r => r.accion);
  si(acc.includes('registrar') && acc.includes('agregar') && acc.includes('subir'), JSON.stringify(acc));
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
      getLastColumn: () => (filas[0] || []).length,
      getMaxRows: () => Math.max(1000, filas.length),
      setFrozenRows: () => h,
      appendRow: v => { filas.push(v.map(x => String(x))); return h; },
      deleteRow: r => { filas.splice(r - 1, 1); h.borrados++; return h; },
      deleteRows: (r, n) => { filas.splice(r - 1, n); h.borrados++; return h; },
      borrados: 0,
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
  for (const t of ['Cursos', 'Grupos', 'Alumnos', 'Progreso', 'Sesiones', 'Registro']) {
    si(g.hojas[t], 'falta la pestaña ' + t);
    si(g.hojas[t]._formato() === '@', t + ' debe tener formato de texto');
  }
  igual(g.hojas.Alumnos.filas[0].slice(0, 3), ['usuario', 'nombre', 'grupo'], 'encabezados');
  si(!g.hojas.Equipos, 'ya no hay pestaña Equipos');
  ctx.fijarPassProfe(ctx.envGoogle(), 'profe123');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  const tp = post({accion: 'profe.entrar', pass: 'profe123'}).token;
  si(tp, 'profe.entrar');
  const codigo = post({accion: 'profe.crearCurso', token: tp, nombre: '8.º A'}).codigo;
  const gid = {};
  for (const u of ['ana', 'beto', 'caro']) { const r = post({accion: 'registrar', codigo, grupo: 'G ' + u, nombre: 'A ' + u, usuario: u, pass: 'secreto1'}); si(r.ok, 'registrar ' + u); gid[u] = r.perfil.grupo;
    si(post({accion: 'agregar', token: r.token, usuario: u + '2', temporal: 'temporal1', nombre: 'B ' + u}).ok, 'agregar a ' + u); }
  const tk = post({accion: 'entrar', usuario: 'beto2', pass: 'temporal1'}).token;
  const grande = {done: {m1: true}, code: {x: '=SUMA(A1)+' + 'ñ'.repeat(100000)}};
  si(post({accion: 'subir', token: tk, estado: grande, resumen: {robo: 1, puntos: 1}, base: 0}).ok, 'subir');
  igual(post({accion: 'bajar', token: tk}).estado, grande, 'el estado grande vuelve igual');
  si(post({accion: 'profe.borrarGrupo', token: tp, grupo: gid.ana}).ok, 'borrar el primer grupo');
  si(post({accion: 'entrar', usuario: 'caro2', pass: 'temporal1'}).ok, 'caro2 sigue en su fila después de borrar');
  const al = post({accion: 'profe.grupos', token: tp, curso: codigo}).grupos;
  igual(al.map(a => a.nombre), ['G beto', 'G caro']);
  igual(al[0].puntos, 1); igual(al[0].integrantes.map(a => a.nombre), ['A beto', 'B beto']);
  igual(post({accion: 'ranking', token: tk}).grupos.map(e => e.nombre), ['G beto', 'G caro']);
  igual(g.hojas.Alumnos.filas.length, 5, 'encabezado + 4 alumnos');
  si(JSON.parse(ctx.doPost({postData: {contents: 'no es json'}}).t).ok === false, 'pedido roto: error sin romper');
  si(/funcionando/i.test(ctx.doGet().t), 'doGet');
});

prueba('sin contraseña puesta en la hoja nadie se queda con el panel; al ponerla, las pestañas se crean solas', () => {
  const g = googleFalso();
  const ctx = vm.createContext(Object.assign({console}, g.globales));
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx);
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  const r = post({accion: 'profe.entrar', pass: 'intruso123'});
  si(!r.ok && /hoja de cálculo/.test(r.error), 'la primera contraseña que llega de internet no se acepta');
  ctx.fijarPassProfe(ctx.envGoogle(), 'profe12345');
  si(!post({accion: 'profe.entrar', pass: 'intruso123'}).ok, 'la otra no entra');
  const tp = post({accion: 'profe.entrar', pass: 'profe12345'}).token; si(tp, 'entra con la de la hoja');
  const codigo = post({accion: 'profe.crearCurso', token: tp, nombre: '8.º A'}).codigo;
  si(post({accion: 'registrar', codigo, grupo: 'G', nombre: 'Ana P', usuario: 'ana', pass: 'secreto1'}).ok, 'registrar sin instalar');
  for (const t of ['Cursos', 'Grupos', 'Alumnos']) si(g.hojas[t], 'se creó sola la pestaña ' + t);
});

prueba('contraseña de profesor: 10 fallos la bloquean 5 minutos', () => {
  const {pedir, env, tp} = montar(), mala = () => pedir({accion: 'profe.entrar', pass: 'noeslamia'});
  for (let i = 0; i < 9; i++) si(/incorrecta/.test(mala().error), 'fallo ' + i);
  si(/5 minutos/.test(mala().error), 'al décimo se bloquea');
  si(!pedir({accion: 'profe.entrar', pass: 'profe123'}).ok, 'bloqueada aunque sea la buena');
  si(pedir({accion: 'profe.cursos', token: tp}).ok, 'el panel que ya estaba abierto sigue');
  env.t += 5 * 60000 + 1; si(pedir({accion: 'profe.entrar', pass: 'profe123'}).ok, 'después de 5 minutos entra');
  for (let i = 0; i < 9; i++) mala(); si(pedir({accion: 'profe.entrar', pass: 'profe123'}).ok, 'al entrar bien la cuenta empieza de cero');
});

prueba('sesión de alumno: dura 3 días y «salir» la cierra en todas partes', () => {
  const {alta, pedir, env} = montar(), {token} = alta('ana'), otra = pedir({accion: 'entrar', usuario: 'ana', pass: 'secreto1'}).token;
  si(pedir({accion: 'salir', token}).ok, 'salir'); igual(pedir({accion: 'bajar', token}).codigo, 'sesion', 'ese permiso ya no sirve');
  si(pedir({accion: 'bajar', token: otra}).ok, 'la otra PC sigue'); si(pedir({accion: 'salir'}).ok && pedir({accion: 'bajar', token: otra}).ok, 'salir sin permiso no cierra nada');
  env.t += 3 * 24 * 3600e3 + 1; igual(pedir({accion: 'bajar', token: otra}).codigo, 'sesion', 'a los 3 días vuelve a entrar');
});

prueba('otras apps: cada una guarda en su fila, con conflicto entre dos PC, y el profe ve el resumen', () => {
  const {alta, sumar, pedir, env, tp, codigo} = montar(), {token} = alta('ana'); sumar(token, 'beto');
  const tb = pedir({accion: 'entrar', usuario: 'beto', pass: 'temporal1'}).token, S = (t, juego, estado, base = 0, resumen = {hechas: ['e1']}) => pedir({accion: 'subirJuego', token: t, juego, estado, resumen, base});
  igual([pedir({accion: 'bajarJuego', token, juego: 'granja'}).estado, pedir({accion: 'bajarJuego', token, juego: 'granja'}).actualizado], [null, 0], 'al comienzo no hay nada');
  const a = S(token, 'granja', {x: 1}); si(a.ok && a.actualizado, a.error); si(S(token, 'kipu', {k: 1}).ok, 'kipu'); si(pedir({accion: 'subir', token, estado: {done: {p1: true}}, resumen: {puntos: 1}, base: 0}).ok, 'Code Island');
  const c = S(tb, 'granja', {x: 2}); igual([c.codigo, c.estado, c.actualizado], ['conflicto', {x: 1}, a.actualizado], 'la otra PC recibe lo que hay');
  si(S(tb, 'granja', {x: 3}, a.actualizado, {hechas: ['e1', 'e2']}).ok, 'con la base buena sube');
  igual(pedir({accion: 'bajarJuego', token, juego: 'granja'}).estado, {x: 3}); igual(pedir({accion: 'bajarJuego', token, juego: 'kipu'}).estado, {k: 1}); igual(pedir({accion: 'bajar', token}).estado, {done: {p1: true}}, 'nada pisa a Code Island');
  const g = pedir({accion: 'profe.grupos', token: tp, curso: codigo}).grupos[0]; igual([g.juegos.granja.resumen, g.juegos.kipu.resumen, g.puntos], [{hechas: ['e1', 'e2']}, {hechas: ['e1']}, 1]);
  for (const j of ['', 'Granja', '../x', 'a', undefined]) si(!S(token, j, {}).ok, 'nombre malo: ' + j); si(!S(token, 'granja', null, 9e15).ok, 'estado vacío'); si(!S(token, 'granja', {}, 9e15, {t: 'x'.repeat(30000)}).ok, 'resumen enorme'); si(!S('nada', 'granja', {}).ok && !S(tp, 'granja', {}).ok, 'solo un alumno con sesión');
  for (let i = 0; i < 10; i++) si(S(token, 'app' + 'abcdefghij'[i], {}).ok, 'app ' + i); si(!S(token, 'otra', {}).ok, 'tope de apps por grupo');
  const d = alta('caro', 'secreto1', 'Otro'); igual(pedir({accion: 'bajarJuego', token: d.token, juego: 'granja'}).estado, null, 'otro grupo no ve lo de este'); S(d.token, 'granja', {x: 9});
  si(pedir({accion: 'profe.borrarGrupo', token: tp, grupo: g.grupo}).ok); igual(tablas(env).Juegos.map(r => r.estado), ['{"x":9}'], 'al borrar el grupo se va lo suyo');
});

prueba('otras apps en la hoja de Google: un estado grande vuelve igual y borrar filas no mezcla grupos', () => {
  const g = googleFalso(), ctx = vm.createContext(Object.assign({console}, g.globales)); vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx); ctx.fijarPassProfe(ctx.envGoogle(), 'profe123');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t), tp = post({accion: 'profe.entrar', pass: 'profe123'}).token, codigo = post({accion: 'profe.crearCurso', token: tp, nombre: 'A'}).codigo, L = {};
  for (const u of ['ana', 'beto', 'caro']) { L[u] = post({accion: 'registrar', codigo, grupo: 'G ' + u, nombre: 'A', usuario: u, pass: 'secreto1'}); for (const j of ['granja', 'kipu']) si(post({accion: 'subirJuego', token: L[u].token, juego: j, estado: {u, j, x: '=1+' + 'ñ'.repeat(100000)}, resumen: {hechas: [u]}, base: 0}).ok, 'subir ' + u); }
  si(post({accion: 'profe.borrarGrupo', token: tp, grupo: L.ana.perfil.grupo}).ok); igual(g.hojas.Juegos.filas.length, 5, 'encabezado + 4');
  for (const u of ['beto', 'caro']) for (const j of ['granja', 'kipu']) igual(post({accion: 'bajarJuego', token: L[u].token, juego: j}).estado, {u, j, x: '=1+' + 'ñ'.repeat(100000)}, u + j);
  si(g.hojas.Juegos._formato() === '@', 'texto: un «=» no se vuelve fórmula');
});

prueba('monedas: el profe marca entregada la moneda de un desafío; una hoja vieja gana la columna sola', () => {
  const g = googleFalso();
  const ctx = vm.createContext(Object.assign({console}, g.globales));
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx);
  // hoja de una versión anterior: Grupos sin la columna «monedas»
  const vieja = g.globales.SpreadsheetApp.getActiveSpreadsheet().insertSheet('Grupos');
  vieja.filas.push(['grupo', 'nombre', 'curso', 'creador', 'creado', 'ultimoAcceso']);
  ctx.fijarPassProfe(ctx.envGoogle(), 'profe12345');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  const tp = post({accion: 'profe.entrar', pass: 'profe12345'}).token;
  const codigo = post({accion: 'profe.crearCurso', token: tp, nombre: '8.º A'}).codigo;
  const r = post({accion: 'registrar', codigo, grupo: 'Cohetes', nombre: 'Ana P', usuario: 'ana', pass: 'secreto1'});
  igual(g.hojas.Grupos.filas[0][6], 'monedas', 'la columna nueva se agrega al final');
  si(post({accion: 'subir', token: r.token, estado: {done: {dp: true}}, resumen: {puntos: 5, desafios: ['dp']}, base: 0}).ok, 'subir');
  let gs = post({accion: 'profe.grupos', token: tp, curso: codigo}).grupos;
  igual(gs[0].resumen.desafios, ['dp'], 'el panel ve el desafío ganado');
  igual(gs[0].entregadas, [], 'todavía sin entregar');
  igual(post({accion: 'profe.moneda', token: tp, grupo: gs[0].grupo, desafio: 'dp', entregada: true}).entregadas, ['dp']);
  igual(post({accion: 'profe.grupos', token: tp, curso: codigo}).grupos[0].entregadas, ['dp'], 'queda guardada');
  igual(post({accion: 'profe.moneda', token: tp, grupo: gs[0].grupo, desafio: 'dp', entregada: false}).entregadas, [], 'se puede deshacer');
  si(!post({accion: 'profe.moneda', token: tp, grupo: gs[0].grupo, desafio: '<b>', entregada: true}).ok, 'id raro no');
  si(!post({accion: 'profe.moneda', token: r.token, grupo: gs[0].grupo, desafio: 'dp', entregada: true}).ok, 'un alumno no puede');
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
    tk[u] = post({accion: 'registrar', codigo, grupo: 'Grupo ' + i, nombre: 'A ' + i, usuario: u, pass: 'secreto1'}).token;
    si(post({accion: 'subir', token: tk[u], estado: {done: {m1: true}, code: {x: 'z'.repeat(60000)}}, resumen: {puntos: 1}, base: 0}).ok, 'subir ' + u);
  }
  const b = post({accion: 'bajar', token: tk.alumno5});
  g.leido.n = 0;
  si(post({accion: 'subir', token: tk.alumno5, estado: {done: {m1: true, m2: true}, code: {x: 'y'.repeat(60000)}}, resumen: {puntos: 2}, base: b.actualizado}).ok, 'subir');
  si(g.leido.n < 200000, `un subir leyó ${g.leido.n} caracteres (20 grupos × 60 000): debería leer solo el suyo`);
  g.leido.n = 0;
  igual(post({accion: 'profe.grupos', token: tp, curso: codigo}).grupos.length, 20);
  si(g.leido.n < 100000, `la tabla del profe leyó ${g.leido.n} caracteres: no necesita los programas`);
  g.leido.n = 0;
  igual(post({accion: 'ranking', token: tk.alumno5}).grupos.length, 20);
  si(g.leido.n < 100000, `el ranking leyó ${g.leido.n} caracteres: no necesita los programas`);
  igual(post({accion: 'bajar', token: tk.alumno5}).estado.code.x, 'y'.repeat(60000), 'el estado sigue bien');
  igual(post({accion: 'bajar', token: tk.alumno6}).estado.code.x, 'z'.repeat(60000), 'y el de los demás también');
});

prueba('candado: las consultas que solo leen no esperan; las que guardan sí', () => {
  const {alta, pedir, env, tp} = montar();
  const {token} = alta('ana');
  let veces = 0; env.lock = fn => { veces++; return fn(); };
  for (const acc of ['bajar', 'ranking']) si(pedir({accion: acc, token}).ok, acc);
  si(pedir({accion: 'profe.grupos', token: tp, curso: 'X'}).ok && pedir({accion: 'profe.cursos', token: tp}).ok, 'profe lee');
  igual(veces, 0, 'leer no usa el candado');
  si(pedir({accion: 'subir', token, estado: {done: {p1: true}}, resumen: {}, base: 0}).ok, 'subir');
  igual(veces, 1, 'guardar sí usa el candado');
  // si el progreso se lee a medio guardar (JSON roto), bajar se repite con el candado
  const T = tablas(env).Progreso[0], bueno = T.estado; T.estado = bueno.slice(0, 5);
  let arreglo = false; env.lock = fn => { veces++; T.estado = bueno; arreglo = true; return fn(); };
  const r = pedir({accion: 'bajar', token});
  si(r.ok && arreglo && r.estado && r.estado.done.p1, 'bajar se repite con candado: ' + JSON.stringify(r).slice(0, 120));
  si(pedir({accion: 'bajar', token, _sinCandado: false}).ok, 'el cliente no puede cambiar la bandera');
});

prueba('Registro con tope: al pasar de 5000 filas se borran las 1000 más viejas de una vez', () => {
  const g = googleFalso();
  const ctx = vm.createContext(Object.assign({console}, g.globales));
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx);
  ctx.instalar(true);
  const R = g.hojas.Registro;
  for (let i = 0; i < 5000; i++) R.filas.push([String(i), 'u', 'viejo', '']);
  ctx.fijarPassProfe(ctx.envGoogle(), 'profe12345');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  si(post({accion: 'profe.entrar', pass: 'profe12345'}).ok, 'entra (y anota su fila)');
  const n = R.filas.length - 1;
  si(n <= 4002 && n >= 4000, 'quedan unas 4000 filas: ' + n);
  igual(R.borrados, 1, 'una sola llamada para borrar');
  si(R.filas[R.filas.length - 1][2] === 'profe.entrar', 'lo nuevo se queda');
});

prueba('Sesiones vencidas se borran juntas al entrar', () => {
  const g = googleFalso();
  const ctx = vm.createContext(Object.assign({console}, g.globales));
  vm.runInContext(fs.readFileSync(CODIGO, 'utf8'), ctx);
  ctx.instalar(true);
  const S = g.hojas.Sesiones;
  for (let i = 0; i < 300; i++) S.filas.push(['t' + i, 'u' + i, 'alumno', '1']);
  ctx.fijarPassProfe(ctx.envGoogle(), 'profe12345');
  const post = p => JSON.parse(ctx.doPost({postData: {contents: JSON.stringify(p)}}).t);
  si(post({accion: 'profe.entrar', pass: 'profe12345'}).ok, 'entra');
  igual(S.filas.length, 2, 'encabezado + la sesión nueva');
  igual(S.borrados, 1, 'una sola llamada para 300 filas');
  si(typeof ctx.copiaSeguridad === 'function', 'menú: copia de seguridad');
});

let malos = 0;
for (const [nombre, fn] of PRUEBAS) {
  try { fn(); console.log('  ✓ ' + nombre); }
  catch (e) { malos++; console.log('  ✗ ' + nombre + '\n      ' + String(e && e.message || e).split('\n')[0]); }
}
console.log(`\nPruebas del servidor que fallan: ${malos}`);
process.exit(malos ? 1 : 0);
