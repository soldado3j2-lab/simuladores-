/* =========================================================
   Aprende a programar · servidor de cuentas (Google Apps Script)

   Se pega en Extensiones → Apps Script de la hoja de cálculo del profesor.
   Guía de instalación: servidor/LEEME.md

   La lógica (crearAPI) no usa nada de Google: recibe un «entorno» con la
   base de datos y utilidades. Así se prueba en Node con
   tests/probar_servidor.js. El adaptador de Google está al final.
   ========================================================= */

var COLUMNAS = {
  Cursos: ['codigo', 'nombre', 'activo', 'creado'],
  Alumnos: ['usuario', 'nombre', 'curso', 'equipo', 'sal', 'hash', 'creado', 'ultimoAcceso', 'debeCambiar', 'fallos', 'bloqueoHasta'],
  Progreso: ['usuario', 'actualizado', 'puntos', 'resumen', 'estado'].concat(
    [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(function (n) { return 'estado' + n; })),
  Equipos: ['curso', 'equipo', 'color'],
  Sesiones: ['token', 'usuario', 'rol', 'vence'],
  Registro: ['fecha', 'usuario', 'accion', 'detalle'],
};
var TROZO = 45000;                       // caracteres por celda (el límite de Google es 50 000)
var DIA = 24 * 3600 * 1000;
var VUELTAS = 1000;                      // vueltas de SHA-256 para las contraseñas
var LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sin 0/O ni 1/I/L para que no se confundan

function hashPassCon(env, sal, pass) {
  var h = sal + '|' + pass;
  for (var i = 0; i < VUELTAS; i++) h = env.hash(sal + h);
  return h;
}

function fijarPassProfe(env, pass) {
  var sal = env.azar(16);
  env.fijarProp('profe_sal', sal);
  env.fijarProp('profe_hash', hashPassCon(env, sal, pass));
}

function crearAPI(env) {
  var db = env.db;

  function Err(error, codigo) { this.error = error; this.codigo = codigo || 'datos'; }
  function falla(error, codigo) { throw new Err(error, codigo); }
  function verdad(v) { return v === true || v === 'TRUE' || v === 'true'; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function texto(v) { return v === undefined || v === null ? '' : String(v); }
  function buscar(tabla, fn) { var f = db.filas(tabla); for (var i = 0; i < f.length; i++) if (fn(f[i])) return {i: i, fila: f[i]}; return null; }
  function anotar(usuario, accion, detalle) { db.agregar('Registro', {fecha: env.ahora(), usuario: usuario || '', accion: accion, detalle: detalle || ''}); }
  function legible(n) { var hex = env.azar(n * 2), s = ''; for (var i = 0; i < n; i++) s += LETRAS[parseInt(hex.substr(i * 2, 2), 16) % LETRAS.length]; return s; }

  function normUsuario(u) { return texto(u).trim().toLowerCase(); }
  function normCodigo(c) { return texto(c).trim().toUpperCase(); }
  function validarUsuario(u) { if (!/^[a-z0-9_]{3,20}$/.test(u)) falla('El usuario debe tener de 3 a 20 letras o números, sin espacios ni tildes.'); }
  function validarPass(p) { p = texto(p); if (p.length < 6 || p.length > 64) falla('La contraseña debe tener al menos 6 caracteres.'); return p; }
  function validarNombre(n, que) {
    n = texto(n).trim().replace(/\s+/g, ' ');
    if (!n || n.length > 40) falla((que || 'El nombre') + ' debe tener de 1 a 40 caracteres.');
    if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 .º°'-]+$/.test(n) || /^[-'.]/.test(n)) falla((que || 'El nombre') + ' solo puede tener letras, números, espacios y puntos.');
    return n;
  }

  /* --- estado en trozos --- */
  function leerEstado(fila) {
    if (!fila) return null;
    var s = texto(fila.estado);
    for (var n = 2; n <= 20; n++) s += texto(fila['estado' + n]);
    if (!s) return null;
    try { return JSON.parse(s); } catch (e) { return null; }
  }
  // pr = resultado de buscar('Progreso', …). Si la base separa las columnas pesadas (Google), se leen solo para esta fila
  function estadoDe(pr) {
    if (!pr) return null;
    return leerEstado(db.pesado ? Object.assign({}, pr.fila, db.pesado('Progreso', pr.i)) : pr.fila);
  }
  function trozos(estado) {
    var s = JSON.stringify(estado || {}), o = {};
    if (s.length > TROZO * 20) falla('Tu progreso es demasiado grande para guardarlo. Avísale al profesor.');
    o.estado = s.substr(0, TROZO);
    for (var n = 2; n <= 20; n++) o['estado' + n] = s.substr((n - 1) * TROZO, TROZO);
    return o;
  }
  function leerResumen(fila) { try { return JSON.parse(texto(fila && fila.resumen) || '{}') || {}; } catch (e) { return {}; } }

  /* --- sesiones --- */
  function nuevaSesion(usuario, rol) {
    var token = env.azar(40);
    db.agregar('Sesiones', {token: token, usuario: usuario, rol: rol, vence: env.ahora() + (rol === 'profe' ? DIA / 2 : 30 * DIA)});
    return token;
  }
  function limpiarSesiones() {
    var f = db.filas('Sesiones'), t = env.ahora();
    for (var i = f.length - 1; i >= 0; i--) if (num(f[i].vence) < t) db.borrar('Sesiones', i);
  }
  function sesion(p, rol) {
    var s = buscar('Sesiones', function (r) { return texto(r.token) && r.token === texto(p.token); });
    if (!s || num(s.fila.vence) < env.ahora()) falla('Tu sesión se venció. Vuelve a entrar.', 'sesion');
    if (rol === 'profe' && s.fila.rol !== 'profe') falla('Solo el profesor puede hacer esto.', 'permiso');
    if (rol === 'alumno' && s.fila.rol !== 'alumno') falla('Entra con una cuenta de alumno.', 'permiso');
    if (rol === 'alumno') {
      var a = buscar('Alumnos', function (r) { return r.usuario === s.fila.usuario; });
      if (!a) falla('Tu cuenta ya no existe. Habla con el profesor.', 'sesion');
      return a;
    }
    return s;
  }

  function cursoDe(codigo) { return buscar('Cursos', function (r) { return r.codigo === codigo; }); }
  function perfil(a) {
    var c = cursoDe(a.curso);
    return {usuario: a.usuario, nombre: a.nombre, curso: a.curso, cursoNombre: c ? c.fila.nombre : '', equipo: texto(a.equipo)};
  }
  function progresoDe(usuario) { return buscar('Progreso', function (r) { return r.usuario === usuario; }); }
  function guardarProgreso(usuario, campos) {
    var p = progresoDe(usuario);
    if (p) db.actualizar('Progreso', p.i, campos);
    else db.agregar('Progreso', Object.assign({usuario: usuario, actualizado: 0, puntos: 0, resumen: '{}'}, trozos({}), campos));
  }
  function marcaNueva(p) { return Math.max(env.ahora(), p ? num(p.fila.actualizado) + 1 : 0); }

  function ranking(curso) {
    var alumnos = db.filas('Alumnos').filter(function (a) { return a.curso === curso; });
    var equipos = db.filas('Equipos').filter(function (e) { return e.curso === curso; }).map(function (e) {
      var ints = alumnos.filter(function (a) { return a.equipo === e.equipo; }).map(function (a) {
        var p = progresoDe(a.usuario);
        return {nombre: a.nombre, puntos: p ? num(p.fila.puntos) : 0};
      });
      var total = ints.reduce(function (s, x) { return s + x.puntos; }, 0);
      return {equipo: e.equipo, color: texto(e.color), integrantes: ints, total: total, promedio: ints.length ? Math.round(total / ints.length * 10) / 10 : 0};
    });
    equipos.sort(function (a, b) { return b.promedio - a.promedio || b.total - a.total || (a.equipo < b.equipo ? -1 : 1); });
    return equipos;
  }

  var ACCIONES = {
    registrar: function (p) {
      var c = cursoDe(normCodigo(p.codigo));
      if (!c) falla('Ese código de curso no existe. Revísalo con tu profesor.');
      if (!verdad(c.fila.activo)) falla('Ese curso está cerrado para registros nuevos. Habla con tu profesor.');
      var nombre = validarNombre(p.nombre), usuario = normUsuario(p.usuario);
      validarUsuario(usuario); var pass = validarPass(p.pass);
      if (buscar('Alumnos', function (r) { return r.usuario === usuario; })) falla('Ese usuario ya existe. Elige otro.');
      var sal = env.azar(16), t = env.ahora();
      var a = {usuario: usuario, nombre: nombre, curso: c.fila.codigo, equipo: '', sal: sal, hash: hashPassCon(env, sal, pass),
               creado: t, ultimoAcceso: t, debeCambiar: false, fallos: 0, bloqueoHasta: 0};
      db.agregar('Alumnos', a);
      anotar(usuario, 'registrar', c.fila.codigo);
      return {token: nuevaSesion(usuario, 'alumno'), perfil: perfil(a), estado: null, actualizado: 0, debeCambiar: false};
    },

    entrar: function (p) {
      var usuario = normUsuario(p.usuario), pass = texto(p.pass);
      var a = buscar('Alumnos', function (r) { return r.usuario === usuario; });
      if (!a || !pass) falla('Usuario o contraseña incorrectos.');
      var t = env.ahora();
      if (num(a.fila.bloqueoHasta) > t) falla('Demasiados intentos. Espera ' + Math.ceil((num(a.fila.bloqueoHasta) - t) / 60000) + ' minutos y vuelve a probar.');
      if (hashPassCon(env, a.fila.sal, pass) !== a.fila.hash) {
        var fallos = num(a.fila.fallos) + 1;
        db.actualizar('Alumnos', a.i, fallos >= 10 ? {fallos: 0, bloqueoHasta: t + 5 * 60000} : {fallos: fallos});
        anotar(usuario, 'entrar-fallo', String(fallos));
        falla(fallos >= 10 ? 'Demasiados intentos. Espera 5 minutos y vuelve a probar.' : 'Usuario o contraseña incorrectos.');
      }
      db.actualizar('Alumnos', a.i, {fallos: 0, bloqueoHasta: 0, ultimoAcceso: t});
      limpiarSesiones();
      anotar(usuario, 'entrar');
      var pr = progresoDe(usuario);
      return {token: nuevaSesion(usuario, 'alumno'), perfil: perfil(a.fila), estado: estadoDe(pr),
              actualizado: pr ? num(pr.fila.actualizado) : 0, debeCambiar: verdad(a.fila.debeCambiar)};
    },

    cambiarPass: function (p) {
      var a = sesion(p, 'alumno'), nueva = validarPass(p.nueva), sal = env.azar(16);
      db.actualizar('Alumnos', a.i, {sal: sal, hash: hashPassCon(env, sal, nueva), debeCambiar: false});
      anotar(a.fila.usuario, 'cambiarPass');
      return {};
    },

    bajar: function (p) {
      var a = sesion(p, 'alumno'), pr = progresoDe(a.fila.usuario);
      return {perfil: perfil(a.fila), estado: estadoDe(pr), actualizado: pr ? num(pr.fila.actualizado) : 0};
    },

    subir: function (p) {
      var a = sesion(p, 'alumno'), u = a.fila.usuario, pr = progresoDe(u);
      if (pr && num(pr.fila.actualizado) > num(p.base))
        return {ok: false, codigo: 'conflicto', error: 'Hay progreso más nuevo de otra computadora.', estado: estadoDe(pr), actualizado: num(pr.fila.actualizado)};
      var estado = p.estado && typeof p.estado === 'object' ? p.estado : {}, resumen = p.resumen && typeof p.resumen === 'object' ? p.resumen : {};
      var antes = (estadoDe(pr) || {}).done || {}, nuevas = Object.keys(estado.done || {}).filter(function (k) { return !antes[k]; });
      var marca = marcaNueva(pr);
      guardarProgreso(u, Object.assign({actualizado: marca, puntos: num(resumen.puntos), resumen: JSON.stringify(resumen)}, trozos(estado)));
      db.actualizar('Alumnos', a.i, {ultimoAcceso: env.ahora()});
      if (!pr || nuevas.length) anotar(u, 'subir', nuevas.join(' '));
      return {actualizado: marca, perfil: perfil(a.fila)};
    },

    hecha: function (p) {
      var a = sesion(p, 'alumno'), u = a.fila.usuario, pr = progresoDe(u);
      var estado = estadoDe(pr) || {}, resumen = leerResumen(pr && pr.fila), puntos = pr ? num(pr.fila.puntos) : 0, nuevas = [];
      estado.done = estado.done || {};
      (Array.isArray(p.misiones) ? p.misiones : []).forEach(function (m) {
        var id = texto(m && m.id); if (!id || estado.done[id]) return;
        estado.done[id] = true; nuevas.push(id);
        var juego = texto(m.juego); if (juego) resumen[juego] = num(resumen[juego]) + 1;
        puntos += Math.max(0, Math.min(10, num(m.valor)));
      });
      if (!nuevas.length) return {};
      resumen.puntos = puntos;
      guardarProgreso(u, Object.assign({actualizado: marcaNueva(pr), puntos: puntos, resumen: JSON.stringify(resumen)}, trozos(estado)));
      anotar(u, 'hecha', nuevas.join(' '));
      return {};
    },

    ranking: function (p) {
      var a = sesion(p, 'alumno');
      return {equipos: ranking(a.fila.curso), miEquipo: texto(a.fila.equipo), curso: perfil(a.fila).cursoNombre};
    },

    /* --- profesor --- */
    'profe.entrar': function (p) {
      var sal = env.prop('profe_sal'), hash = env.prop('profe_hash');
      if (!sal || !hash) falla('Falta fijar la contraseña de profesor (menú «Aprende a programar» de la hoja).');
      if (hashPassCon(env, sal, texto(p.pass)) !== hash) { anotar('', 'profe-fallo'); falla('Contraseña de profesor incorrecta.'); }
      limpiarSesiones();
      anotar('', 'profe.entrar');
      return {token: nuevaSesion('', 'profe')};
    },
    'profe.cursos': function (p) {
      sesion(p, 'profe');
      var al = db.filas('Alumnos');
      return {cursos: db.filas('Cursos').map(function (c) {
        return {codigo: c.codigo, nombre: c.nombre, activo: verdad(c.activo), alumnos: al.filter(function (a) { return a.curso === c.codigo; }).length};
      })};
    },
    'profe.crearCurso': function (p) {
      sesion(p, 'profe');
      var nombre = validarNombre(p.nombre, 'El nombre del curso');
      var pre = nombre.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 3) || 'CUR', codigo;
      do { codigo = pre + '-' + legible(4); } while (cursoDe(codigo));
      db.agregar('Cursos', {codigo: codigo, nombre: nombre, activo: true, creado: env.ahora()});
      anotar('', 'profe.crearCurso', codigo);
      return {codigo: codigo};
    },
    'profe.activarCurso': function (p) {
      sesion(p, 'profe');
      var c = cursoDe(normCodigo(p.codigo)); if (!c) falla('Ese curso no existe.');
      db.actualizar('Cursos', c.i, {activo: !!p.activo});
      return {};
    },
    'profe.alumnos': function (p) {
      sesion(p, 'profe');
      return {alumnos: db.filas('Alumnos').filter(function (a) { return a.curso === normCodigo(p.curso); }).map(function (a) {
        var pr = progresoDe(a.usuario);
        return {usuario: a.usuario, nombre: a.nombre, equipo: texto(a.equipo), creado: num(a.creado), ultimoAcceso: num(a.ultimoAcceso),
                puntos: pr ? num(pr.fila.puntos) : 0, resumen: leerResumen(pr && pr.fila), actualizado: pr ? num(pr.fila.actualizado) : 0};
      })};
    },
    'profe.alumno': function (p) {
      sesion(p, 'profe');
      var a = buscar('Alumnos', function (r) { return r.usuario === normUsuario(p.usuario); }); if (!a) falla('Ese alumno no existe.');
      var pr = progresoDe(a.fila.usuario);
      return {perfil: perfil(a.fila), estado: estadoDe(pr), actualizado: pr ? num(pr.fila.actualizado) : 0};
    },
    'profe.resetPass': function (p) {
      sesion(p, 'profe');
      var a = buscar('Alumnos', function (r) { return r.usuario === normUsuario(p.usuario); }); if (!a) falla('Ese alumno no existe.');
      var temporal = legible(6).toLowerCase(), sal = env.azar(16);
      db.actualizar('Alumnos', a.i, {sal: sal, hash: hashPassCon(env, sal, temporal), debeCambiar: true, fallos: 0, bloqueoHasta: 0});
      cerrarSesionesDe(a.fila.usuario);
      anotar(a.fila.usuario, 'profe.resetPass');
      return {temporal: temporal};
    },
    'profe.mover': function (p) {
      sesion(p, 'profe');
      var a = buscar('Alumnos', function (r) { return r.usuario === normUsuario(p.usuario); }); if (!a) falla('Ese alumno no existe.');
      var c = cursoDe(normCodigo(p.curso)); if (!c) falla('Ese curso no existe.');
      db.actualizar('Alumnos', a.i, {curso: c.fila.codigo, equipo: ''});
      anotar(a.fila.usuario, 'profe.mover', c.fila.codigo);
      return {};
    },
    'profe.borrar': function (p) {
      sesion(p, 'profe');
      var u = normUsuario(p.usuario), a = buscar('Alumnos', function (r) { return r.usuario === u; }); if (!a) falla('Ese alumno no existe.');
      db.borrar('Alumnos', a.i);
      var pr = progresoDe(u); if (pr) db.borrar('Progreso', pr.i);
      cerrarSesionesDe(u);
      anotar(u, 'profe.borrar');
      return {};
    },
    'profe.equipos': function (p) {
      sesion(p, 'profe');
      var curso = normCodigo(p.curso), al = db.filas('Alumnos');
      return {equipos: db.filas('Equipos').filter(function (e) { return e.curso === curso; }).map(function (e) {
        return {equipo: e.equipo, color: texto(e.color), integrantes: al.filter(function (a) { return a.curso === curso && a.equipo === e.equipo; }).map(function (a) { return a.usuario; })};
      })};
    },
    'profe.equipo': function (p) {
      sesion(p, 'profe');
      var curso = normCodigo(p.curso); if (!cursoDe(curso)) falla('Ese curso no existe.');
      var eq = texto(p.equipo).trim();
      var existe = function (n) { return buscar('Equipos', function (e) { return e.curso === curso && texto(e.equipo).toLowerCase() === n.toLowerCase(); }); };
      var al = db.filas('Alumnos');
      if (p.accion2 === 'crear') {
        eq = validarNombre(eq, 'El nombre del equipo');
        if (existe(eq)) falla('Ya hay un equipo con ese nombre en el curso.');
        db.agregar('Equipos', {curso: curso, equipo: eq, color: texto(p.color)});
      } else if (p.accion2 === 'renombrar') {
        var e = existe(eq); if (!e) falla('Ese equipo no existe.');
        var nuevo = validarNombre(p.nuevo, 'El nombre del equipo');
        if (nuevo.toLowerCase() !== eq.toLowerCase() && existe(nuevo)) falla('Ya hay un equipo con ese nombre en el curso.');
        db.actualizar('Equipos', e.i, {equipo: nuevo});
        al.forEach(function (a, i) { if (a.curso === curso && a.equipo === e.fila.equipo) db.actualizar('Alumnos', i, {equipo: nuevo}); });
      } else if (p.accion2 === 'borrar') {
        var b = existe(eq); if (!b) falla('Ese equipo no existe.');
        db.borrar('Equipos', b.i);
        al.forEach(function (a, i) { if (a.curso === curso && a.equipo === b.fila.equipo) db.actualizar('Alumnos', i, {equipo: ''}); });
      } else falla('Acción de equipo desconocida.');
      anotar('', 'profe.equipo', p.accion2 + ' ' + eq);
      return {};
    },
    'profe.asignar': function (p) {
      sesion(p, 'profe');
      var a = buscar('Alumnos', function (r) { return r.usuario === normUsuario(p.usuario); }); if (!a) falla('Ese alumno no existe.');
      var eq = texto(p.equipo).trim();
      if (eq) {
        var e = buscar('Equipos', function (r) { return r.curso === a.fila.curso && texto(r.equipo).toLowerCase() === eq.toLowerCase(); });
        if (!e) falla('Ese equipo no existe en el curso del alumno.');
        eq = e.fila.equipo;
      }
      db.actualizar('Alumnos', a.i, {equipo: eq});
      return {};
    },
    'profe.ranking': function (p) {
      sesion(p, 'profe');
      return {equipos: ranking(normCodigo(p.curso))};
    },
  };

  function cerrarSesionesDe(usuario) {
    var f = db.filas('Sesiones');
    for (var i = f.length - 1; i >= 0; i--) if (f[i].usuario === usuario && f[i].rol === 'alumno') db.borrar('Sesiones', i);
  }

  return {
    atender: function (p) {
      p = p && typeof p === 'object' ? p : {};
      var fn = Object.prototype.hasOwnProperty.call(ACCIONES, p.accion) ? ACCIONES[p.accion] : null;
      if (!fn) return {ok: false, error: 'Acción desconocida.', codigo: 'datos'};
      try {
        return env.lock(function () {
          var r = fn(p) || {};
          if (r.ok === false) return r;
          r.ok = true; return r;
        });
      } catch (e) {
        if (e instanceof Err) return {ok: false, error: e.error, codigo: e.codigo};
        return {ok: false, error: 'Error del servidor: ' + (e && e.message || e), codigo: 'error'};
      }
    },
  };
}

/* =========================================================
   ADAPTADOR DE GOOGLE (solo corre dentro de Apps Script)
   Cada tabla es una pestaña de la hoja; la fila 1 tiene los encabezados.
   Todas las celdas usan formato «texto sin formato» (@) para que Google
   no convierta códigos o tokens en números ni textos con «=» en fórmulas.
   ========================================================= */
function hojaDe(nombre) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName(nombre), cols = COLUMNAS[nombre];
  if (!h) {
    h = ss.insertSheet(nombre);
    h.getRange(1, 1, h.getMaxRows(), cols.length).setNumberFormat('@');
    h.getRange(1, 1, 1, cols.length).setValues([cols]);
    h.getRange(1, 1, 1, cols.length).setFontWeight('bold');
    h.setFrozenRows(1);
  }
  return h;
}

// columnas pesadas (el progreso completo): no se leen al recorrer la tabla, solo para una fila con db.pesado()
function ligeras(t) { return COLUMNAS[t].filter(function (c) { return !/^estado/.test(c); }); }

function dbGoogle() {
  var cache = {};
  function cel(v) { return v === undefined || v === null ? '' : String(v); }
  function leer(t) {
    if (cache[t]) return cache[t];
    var h = hojaDe(t), n = h.getLastRow(), cols = ligeras(t);
    var vals = n > 1 ? h.getRange(2, 1, n - 1, cols.length).getValues() : [];
    cache[t] = vals.map(function (r) { var o = {}; cols.forEach(function (c, i) { o[c] = r[i]; }); return o; });
    return cache[t];
  }
  return {
    filas: function (t) { return leer(t).map(function (r) { return Object.assign({}, r); }); },
    pesado: function (t, i) {
      var cols = COLUMNAS[t], L = ligeras(t).length, o = {};
      if (cols.length === L) return o;
      var v = hojaDe(t).getRange(i + 2, L + 1, 1, cols.length - L).getValues()[0];
      cols.slice(L).forEach(function (c, j) { o[c] = v[j]; });
      return o;
    },
    agregar: function (t, o) {
      var L = leer(t), lig = {};
      hojaDe(t).getRange(L.length + 2, 1, 1, COLUMNAS[t].length).setValues([COLUMNAS[t].map(function (c) { return cel(o[c]); })]);
      ligeras(t).forEach(function (c) { lig[c] = o[c]; }); L.push(lig);
    },
    // escribe solo las columnas que cambian, en tramos seguidos
    actualizar: function (t, i, o) {
      var L = leer(t), cols = COLUMNAS[t], h = hojaDe(t);
      ligeras(t).forEach(function (c) { if (c in o) L[i][c] = o[c]; });
      var idx = Object.keys(o).map(function (k) { return cols.indexOf(k); }).filter(function (j) { return j >= 0; }).sort(function (a, b) { return a - b; });
      for (var a = 0; a < idx.length;) {
        var b = a; while (b + 1 < idx.length && idx[b + 1] === idx[b] + 1) b++;
        var vals = []; for (var j = idx[a]; j <= idx[b]; j++) vals.push(cel(o[cols[j]]));
        h.getRange(i + 2, idx[a] + 1, 1, vals.length).setValues([vals]);
        a = b + 1;
      }
    },
    borrar: function (t, i) { hojaDe(t).deleteRow(i + 2); leer(t).splice(i, 1); },
  };
}

function envGoogle() {
  var props = PropertiesService.getScriptProperties();
  return {
    db: dbGoogle(),
    hash: function (s) {
      return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
        .map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
    },
    azar: function (n) { var s = ''; while (s.length < n) s += Utilities.getUuid().replace(/-/g, ''); return s.slice(0, n); },
    ahora: function () { return Date.now(); },
    lock: function (fn) { var l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } },
    prop: function (k) { return props.getProperty(k); },
    fijarProp: function (k, v) { props.setProperty(k, v); },
  };
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// la app envía POST con un JSON en texto plano
function doPost(e) {
  var p;
  try { p = JSON.parse(e && e.postData && e.postData.contents); } catch (err) { return responder({ok: false, error: 'Pedido inválido.', codigo: 'datos'}); }
  return responder(crearAPI(envGoogle()).atender(p));
}

// abrir la URL en el navegador sirve para comprobar que el servidor está funcionando
function doGet() {
  return ContentService.createTextOutput('Servidor de «Aprende a programar» funcionando ✔');
}

/* --- menú de la hoja de cálculo --- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Aprende a programar')
    .addItem('1. Instalar (crear las pestañas)', 'instalar')
    .addItem('2. Fijar o cambiar la contraseña de profesor', 'menuPassProfe')
    .addToUi();
}

function instalar(silencioso) {
  Object.keys(COLUMNAS).forEach(hojaDe);
  if (silencioso === true) return;
  SpreadsheetApp.getUi().alert('Listo: se crearon las pestañas Cursos, Alumnos, Progreso, Equipos, Sesiones y Registro.\n\n' +
    'Siguiente paso: menú «Aprende a programar» → «2. Fijar o cambiar la contraseña de profesor».');
}

function menuPassProfe() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Contraseña de profesor', 'Escribe la contraseña para entrar al Panel del profe (mínimo 8 caracteres). Guárdala bien: no se puede ver después.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var pass = r.getResponseText();
  if (!pass || pass.length < 8) { ui.alert('La contraseña debe tener al menos 8 caracteres. No se cambió nada.'); return; }
  fijarPassProfe(envGoogle(), pass);
  ui.alert('Contraseña de profesor guardada.');
}
