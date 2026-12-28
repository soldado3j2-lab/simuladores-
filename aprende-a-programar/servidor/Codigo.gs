/* =========================================================
   Aprende a programar · servidor de cuentas (Google Apps Script)

   Se pega en Extensiones → Apps Script de la hoja de cálculo del profesor.
   Las pestañas se crean solas. La contraseña del profesor se pone desde la hoja:
   menú «Aprende a programar» → 2.
   Guía de instalación: servidor/LEEME.md

   La lógica (crearAPI) no usa nada de Google: recibe un «entorno» con la
   base de datos y utilidades. Así se prueba en Node con
   tests/probar_servidor.js. El adaptador de Google está al final.
   ========================================================= */

var COLUMNAS = {
  Cursos: ['codigo', 'nombre', 'activo', 'creado'],
  // un GRUPO de un curso: lo crea un alumno con el código del curso; todos sus integrantes comparten el progreso
  Grupos: ['grupo', 'nombre', 'curso', 'creador', 'creado', 'ultimoAcceso', 'monedas'],   // monedas: lista JSON de desafíos cuya moneda ya entregó el profe
  // cada ALUMNO tiene su usuario y su contraseña, y pertenece a un grupo
  Alumnos: ['usuario', 'nombre', 'grupo', 'sal', 'hash', 'creado', 'ultimoAcceso', 'debeCambiar', 'fallos', 'bloqueoHasta'],
  Progreso: ['grupo', 'actualizado', 'puntos', 'resumen', 'estado'].concat(
    [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(function (n) { return 'estado' + n; })),
  // lo de cada app nueva (granja, kipu, fabrica…) va en su propia fila: así ninguna escribe encima de otra. Code Island y el Taller siguen en Progreso
  Juegos: ['clave', 'grupo', 'juego', 'actualizado', 'resumen', 'estado'].concat(
    [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(function (n) { return 'estado' + n; })),
  Sesiones: ['token', 'usuario', 'rol', 'vence'],
  Registro: ['fecha', 'usuario', 'accion', 'detalle'],
};
var TROZO = 45000;                       // caracteres por celda (el límite de Google es 50 000)
var DIA = 24 * 3600 * 1000;
var VUELTAS = 1000;                      // vueltas de SHA-256 para las contraseñas
var LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sin 0/O ni 1/I/L para que no se confundan
var MAX_INTEGRANTES = 6;
var MAX_REGISTRO = 5000;                 // filas que guarda la pestaña Registro (al pasarlas, se borran las 1000 más viejas)
var RECORTE = 1000;
var MAX_JUEGOS = 12;                     // apps distintas que puede guardar un grupo en la pestaña Juegos
var DIAS_SESION = 3;                     // lo que dura la sesión de un alumno
// acciones que solo leen: no esperan el candado (ScriptLock), así no hacen fila cuando todo el curso entra a la vez
var SOLO_LEEN = {bajar: true, bajarJuego: true, ranking: true, 'profe.cursos': true, 'profe.grupos': true, 'profe.ranking': true};

function hashPassCon(env, sal, pass) {
  var h = sal + '|' + pass;
  for (var i = 0; i < VUELTAS; i++) h = env.hash(sal + h);
  return h;
}

function fijarPassProfe(env, pass) {
  var sal = env.azar(16);
  env.fijarProp('profe_sal', sal);
  env.fijarProp('profe_hash', hashPassCon(env, sal, pass));
  env.fijarProp('profe_fallos', '0'); env.fijarProp('profe_bloqueo', '0');
}

function crearAPI(env) {
  var db = env.db;

  function Err(error, codigo) { this.error = error; this.codigo = codigo || 'datos'; }
  function falla(error, codigo) { throw new Err(error, codigo); }
  function verdad(v) { return v === true || v === 'TRUE' || v === 'true'; }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function texto(v) { return v === undefined || v === null ? '' : String(v); }
  function buscar(tabla, fn) { var f = db.filas(tabla); for (var i = 0; i < f.length; i++) if (fn(f[i])) return {i: i, fila: f[i]}; return null; }
  // el Registro guarda lo último: al pasar de MAX_REGISTRO filas se borran las más viejas de una vez
  function anotar(usuario, accion, detalle) {
    db.agregar('Registro', {fecha: env.ahora(), usuario: usuario || '', accion: accion, detalle: detalle || ''});
    var n = db.cuantas ? db.cuantas('Registro') : db.filas('Registro').length;
    if (n > MAX_REGISTRO) borrarFilas('Registro', function (r, i) { return i < n - MAX_REGISTRO + RECORTE; });
  }
  // borra todas las filas que cumplen fn, en tramos seguidos (una sola llamada por tramo en Google)
  function borrarFilas(tabla, fn) {
    var f = db.filas(tabla), idx = [];
    for (var i = 0; i < f.length; i++) if (fn(f[i], i)) idx.push(i);
    if (!idx.length) return;
    if (db.borrarVarias) { db.borrarVarias(tabla, idx); return; }
    for (var j = idx.length - 1; j >= 0; j--) db.borrar(tabla, idx[j]);
  }
  function legible(n) { var hex = env.azar(n * 2), s = ''; for (var i = 0; i < n; i++) s += LETRAS[parseInt(hex.substr(i * 2, 2), 16) % LETRAS.length]; return s; }

  function normUsuario(u) { return texto(u).trim().toLowerCase(); }
  function normCodigo(c) { return texto(c).trim().toUpperCase(); }
  function validarUsuario(u) { if (!/^[a-z0-9_]{3,20}$/.test(u)) falla('El usuario debe tener de 3 a 20 letras o números, sin espacios ni tildes.'); }
  function validarPass(p, que) { p = texto(p); if (p.length < 6 || p.length > 64) falla((que || 'La contraseña') + ' debe tener al menos 6 caracteres.'); return p; }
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
    return estadoEn('Progreso', pr);
  }
  function estadoEn(tabla, pr) {
    if (!db.pesado) return leerEstado(pr.fila);
    var d = db.pesado(tabla, pr.i), id = COLUMNAS[tabla][0];
    if (texto(d[id]) !== texto(pr.fila[id])) falla('reintentar', 'reintentar');   // borraron una fila mientras se leía: esta ya es de otro grupo
    return leerEstado(d);
  }
  function trozos(estado) {
    var s = JSON.stringify(estado || {}), o = {};
    if (s.length > TROZO * 20) falla('El progreso del grupo es demasiado grande para guardarlo. Avísale al profesor.');
    o.estado = s.substr(0, TROZO);
    for (var n = 2; n <= 20; n++) o['estado' + n] = s.substr((n - 1) * TROZO, TROZO);
    return o;
  }
  function listaMonedas(g) { try { var l = JSON.parse(texto(g && g.monedas) || '[]'); return Array.isArray(l) ? l.map(texto).filter(Boolean) : []; } catch (e) { return []; } }
  function leerResumen(fila) { try { return JSON.parse(texto(fila && fila.resumen) || '{}') || {}; } catch (e) { return {}; } }

  /* --- búsquedas --- */
  function cursoDe(codigo) { return buscar('Cursos', function (r) { return r.codigo === codigo; }); }
  function alumnoDe(usuario) { usuario = normUsuario(usuario); return usuario ? buscar('Alumnos', function (r) { return r.usuario === usuario; }) : null; }
  function grupoDe(id) { id = texto(id); return id ? buscar('Grupos', function (r) { return r.grupo === id; }) : null; }
  function miembros(id) { return db.filas('Alumnos').filter(function (a) { return a.grupo === id; }); }
  function nombreOcupado(curso, nombre, salvo) {
    return buscar('Grupos', function (r) { return r.curso === curso && r.grupo !== salvo && texto(r.nombre).toLowerCase() === nombre.toLowerCase(); });
  }
  function perfil(al, gr) {
    var c = cursoDe(gr.curso);
    return {usuario: al.usuario, nombre: texto(al.nombre), grupo: gr.grupo, grupoNombre: texto(gr.nombre), curso: gr.curso, cursoNombre: c ? texto(c.fila.nombre) : '',
            creador: gr.creador === al.usuario,
            integrantes: miembros(gr.grupo).map(function (a) { return {usuario: a.usuario, nombre: texto(a.nombre), creador: a.usuario === gr.creador}; })};
  }
  // lo que un grupo guardó en una app: una fila por grupo y app
  function normJuego(j) { j = texto(j); if (!/^[a-z]{2,20}$/.test(j)) falla('App inválida.'); return j; }
  function juegoDe(grupo, juego) { var k = grupo + '/' + juego; return buscar('Juegos', function (r) { return r.clave === k; }); }
  function progresoDe(grupo) { return buscar('Progreso', function (r) { return r.grupo === grupo; }); }
  function guardarProgreso(grupo, campos) {
    var p = progresoDe(grupo);
    if (p) db.actualizar('Progreso', p.i, campos);
    else db.agregar('Progreso', Object.assign({grupo: grupo, actualizado: 0, puntos: 0, resumen: '{}'}, trozos({}), campos));
  }
  function marcaNueva(p) { return Math.max(env.ahora(), p ? num(p.fila.actualizado) + 1 : 0); }

  // todos los grupos de un curso, con sus integrantes y su progreso resumido (sin los programas)
  function gruposDe(curso) {
    var prog = {}, als = {}, jue = {};
    db.filas('Juegos').forEach(function (r) { (jue[r.grupo] = jue[r.grupo] || {})[r.juego] = {resumen: leerResumen(r), actualizado: num(r.actualizado)}; });
    db.filas('Progreso').forEach(function (r) { prog[r.grupo] = r; });
    db.filas('Alumnos').forEach(function (a) { (als[a.grupo] = als[a.grupo] || []).push(a); });
    return db.filas('Grupos').filter(function (g) { return g.curso === curso; }).map(function (g) {
      var pr = prog[g.grupo], l = als[g.grupo] || [];
      return {grupo: g.grupo, nombre: texto(g.nombre), creador: texto(g.creador), creado: num(g.creado), ultimoAcceso: num(g.ultimoAcceso),
              integrantes: l.map(function (a) { return {usuario: a.usuario, nombre: texto(a.nombre), ultimoAcceso: num(a.ultimoAcceso), debeCambiar: verdad(a.debeCambiar), creador: a.usuario === g.creador}; }),
              puntos: pr ? num(pr.puntos) : 0, resumen: leerResumen(pr), actualizado: pr ? num(pr.actualizado) : 0,
              entregadas: listaMonedas(g), juegos: jue[g.grupo] || {}};
    });
  }
  function ranking(curso) {
    var l = gruposDe(curso).map(function (g) { return {grupo: g.grupo, nombre: g.nombre, integrantes: g.integrantes.map(function (a) { return a.nombre; }), puntos: g.puntos}; });
    l.sort(function (a, b) { return b.puntos - a.puntos || (a.nombre.toLowerCase() < b.nombre.toLowerCase() ? -1 : 1); });
    return l;
  }

  /* --- sesiones: cada alumno tiene la suya --- */
  function nuevaSesion(usuario, rol) {
    var token = env.azar(40);
    db.agregar('Sesiones', {token: token, usuario: usuario, rol: rol, vence: env.ahora() + (rol === 'profe' ? DIA / 2 : DIAS_SESION * DIA)});
    return token;
  }
  function limpiarSesiones() {
    var t = env.ahora();
    borrarFilas('Sesiones', function (r) { return num(r.vence) < t; });
  }
  function cerrarSesionesDe(usuario) {
    borrarFilas('Sesiones', function (r) { return r.usuario === usuario && r.rol === 'alumno'; });
  }
  // rol 'alumno' devuelve {al, gr} (filas de Alumnos y Grupos)
  function sesion(p, rol) {
    var s = buscar('Sesiones', function (r) { return texto(r.token) && r.token === texto(p.token); });
    if (!s || num(s.fila.vence) < env.ahora()) falla('Tu sesión se venció. Vuelve a entrar.', 'sesion');
    if (rol === 'profe' && s.fila.rol !== 'profe') falla('Solo el profesor puede hacer esto.', 'permiso');
    if (rol === 'alumno') {
      if (s.fila.rol !== 'alumno') falla('Entra con tu usuario de alumno.', 'permiso');
      var al = alumnoDe(s.fila.usuario), gr = al && grupoDe(al.fila.grupo);
      if (!al || !gr) falla('Tu cuenta ya no existe. Habla con el profesor.', 'sesion');
      return {al: al, gr: gr};
    }
    return s;
  }
  function cursoAbierto(codigo) {
    var c = cursoDe(normCodigo(codigo));
    if (!c) falla('Ese código de curso no existe. Revísalo con tu profesor.');
    if (!verdad(c.fila.activo)) falla('El registro de ese curso está cerrado. Habla con tu profesor.');
    return c;
  }
  // crea la fila de un alumno (la contraseña se guarda solo como hash con sal)
  function nuevoAlumno(usuario, nombre, grupo, pass, temporal) {
    var sal = env.azar(16), t = env.ahora();
    var a = {usuario: usuario, nombre: nombre, grupo: grupo, sal: sal, hash: hashPassCon(env, sal, pass), creado: t, ultimoAcceso: temporal ? 0 : t,
             debeCambiar: !!temporal, fallos: 0, bloqueoHasta: 0};
    db.agregar('Alumnos', a);
    return a;
  }
  function quitarAlumno(al, gr) {
    db.borrar('Alumnos', al.i);
    cerrarSesionesDe(al.fila.usuario);
    // si se fue quien creó el grupo, el grupo pasa al integrante más antiguo
    if (gr.fila.creador === al.fila.usuario) {
      var resto = miembros(gr.fila.grupo);
      db.actualizar('Grupos', gr.i, {creador: resto.length ? resto[0].usuario : ''});
    }
  }
  function borrarGrupo(gr) {
    var id = gr.fila.grupo, f = db.filas('Alumnos');
    for (var i = f.length - 1; i >= 0; i--) if (f[i].grupo === id) { db.borrar('Alumnos', i); cerrarSesionesDe(f[i].usuario); }
    var g = grupoDe(id); if (g) db.borrar('Grupos', g.i);
    var pr = progresoDe(id); if (pr) db.borrar('Progreso', pr.i);
    borrarFilas('Juegos', function (r) { return r.grupo === id; });
  }
  function datosEntrada(al, gr) {
    var pr = progresoDe(gr.grupo);
    return {perfil: perfil(al, gr), estado: estadoDe(pr), actualizado: pr ? num(pr.fila.actualizado) : 0};
  }

  var ACCIONES = {
    // cierra la sesión de verdad: ese permiso ya no sirve en ninguna PC
    salir: function (p) {
      var k = texto(p.token); if (k) borrarFilas('Sesiones', function (r) { return r.token === k; });
      return {};
    },

    /* --- las demás apps: el mismo «subir y bajar» del progreso, pero cada una en su fila --- */
    bajarJuego: function (p) {
      var s = sesion(p, 'alumno'), pr = juegoDe(s.gr.fila.grupo, normJuego(p.juego)), estado = pr ? estadoEn('Juegos', pr) : null;
      if (pr && !estado && p._sinCandado) falla('reintentar', 'reintentar');
      return {estado: estado, actualizado: pr ? num(pr.fila.actualizado) : 0, perfil: perfil(s.al.fila, s.gr.fila)};
    },
    subirJuego: function (p) {
      var s = sesion(p, 'alumno'), g = s.gr.fila.grupo, juego = normJuego(p.juego), pr = juegoDe(g, juego), t = env.ahora();
      if (pr && num(pr.fila.actualizado) > num(p.base))
        return {ok: false, codigo: 'conflicto', error: 'Hay progreso más nuevo de otra computadora del grupo.', estado: estadoEn('Juegos', pr), actualizado: num(pr.fila.actualizado)};
      if (!p.estado || typeof p.estado !== 'object') falla('Progreso inválido.');
      if (!pr && db.filas('Juegos').filter(function (r) { return r.grupo === g; }).length >= MAX_JUEGOS) falla('Este grupo ya guarda demasiadas apps.');
      var res = JSON.stringify(p.resumen && typeof p.resumen === 'object' ? p.resumen : {}); if (res.length > 20000) falla('Resumen demasiado grande.');
      var campos = Object.assign({actualizado: marcaNueva(pr), resumen: res}, trozos(p.estado));
      if (pr) db.actualizar('Juegos', pr.i, campos); else { db.agregar('Juegos', Object.assign({clave: g + '/' + juego, grupo: g, juego: juego}, campos)); anotar(s.al.fila.usuario, 'subirJuego', juego); }
      db.actualizar('Alumnos', s.al.i, {ultimoAcceso: t}); db.actualizar('Grupos', s.gr.i, {ultimoAcceso: t});
      return {actualizado: campos.actualizado, perfil: perfil(s.al.fila, s.gr.fila)};
    },

    // un alumno crea su grupo con el código del curso: nombre del grupo, su nombre, su usuario y su contraseña
    registrar: function (p) {
      var c = cursoAbierto(p.codigo);
      var nombreG = validarNombre(p.grupo, 'El nombre del grupo'), nombre = validarNombre(p.nombre, 'Tu nombre'), usuario = normUsuario(p.usuario);
      validarUsuario(usuario); var pass = validarPass(p.pass);
      if (alumnoDe(usuario)) falla('Ese usuario ya existe. Elige otro.');
      if (nombreOcupado(c.fila.codigo, nombreG)) falla('Ya hay un grupo con ese nombre en tu curso. Elige otro nombre.');
      var id; do { id = 'G' + legible(7); } while (grupoDe(id));
      var t = env.ahora(), g = {grupo: id, nombre: nombreG, curso: c.fila.codigo, creador: usuario, creado: t, ultimoAcceso: t};
      db.agregar('Grupos', g);
      var a = nuevoAlumno(usuario, nombre, id, pass, false);
      anotar(usuario, 'registrar', c.fila.codigo + ' ' + id);
      return {token: nuevaSesion(usuario, 'alumno'), perfil: perfil(a, g), estado: null, actualizado: 0, debeCambiar: false};
    },

    // quien creó el grupo registra a un compañero con una contraseña temporal; al entrar, el compañero elige la suya
    agregar: function (p) {
      var s = sesion(p, 'alumno');
      if (s.gr.fila.creador !== s.al.fila.usuario) falla('Solo quien creó el grupo puede agregar compañeros.', 'permiso');
      cursoAbierto(s.gr.fila.curso);
      if (miembros(s.gr.fila.grupo).length >= MAX_INTEGRANTES) falla('Un grupo puede tener como máximo ' + MAX_INTEGRANTES + ' integrantes.');
      var nombre = validarNombre(p.nombre, 'El nombre del compañero'), usuario = normUsuario(p.usuario);
      validarUsuario(usuario); var temporal = validarPass(p.temporal, 'La contraseña temporal');
      if (alumnoDe(usuario)) falla('Ese usuario ya existe. Elige otro.');
      nuevoAlumno(usuario, nombre, s.gr.fila.grupo, temporal, true);
      anotar(s.al.fila.usuario, 'agregar', usuario);
      return {perfil: perfil(s.al.fila, s.gr.fila)};
    },

    // quien creó el grupo saca a un compañero (no a sí mismo)
    quitar: function (p) {
      var s = sesion(p, 'alumno');
      if (s.gr.fila.creador !== s.al.fila.usuario) falla('Solo quien creó el grupo puede quitar compañeros.', 'permiso');
      var otro = alumnoDe(p.usuario);
      if (!otro || otro.fila.grupo !== s.gr.fila.grupo) falla('Ese compañero no está en tu grupo.');
      if (otro.fila.usuario === s.al.fila.usuario) falla('No puedes quitarte a ti mismo. Habla con el profesor.');
      quitarAlumno(otro, s.gr);
      anotar(s.al.fila.usuario, 'quitar', otro.fila.usuario);
      return {perfil: perfil(s.al.fila, s.gr.fila)};
    },

    entrar: function (p) {
      var usuario = normUsuario(p.usuario), pass = texto(p.pass);
      var a = alumnoDe(usuario), gr = a && grupoDe(a.fila.grupo);
      if (!a || !gr || !pass) falla('Usuario o contraseña incorrectos.');
      var t = env.ahora();
      if (num(a.fila.bloqueoHasta) > t) falla('Demasiados intentos. Espera ' + Math.ceil((num(a.fila.bloqueoHasta) - t) / 60000) + ' minutos y vuelve a probar.');
      if (hashPassCon(env, a.fila.sal, pass) !== a.fila.hash) {
        var fallos = num(a.fila.fallos) + 1;
        db.actualizar('Alumnos', a.i, fallos >= 10 ? {fallos: 0, bloqueoHasta: t + 5 * 60000} : {fallos: fallos});
        anotar(usuario, 'entrar-fallo', String(fallos));
        falla(fallos >= 10 ? 'Demasiados intentos. Espera 5 minutos y vuelve a probar.' : 'Usuario o contraseña incorrectos.');
      }
      db.actualizar('Alumnos', a.i, {fallos: 0, bloqueoHasta: 0, ultimoAcceso: t});
      db.actualizar('Grupos', gr.i, {ultimoAcceso: t});
      limpiarSesiones();
      anotar(usuario, 'entrar');
      return Object.assign({token: nuevaSesion(usuario, 'alumno'), debeCambiar: verdad(a.fila.debeCambiar)}, datosEntrada(a.fila, gr.fila));
    },

    cambiarPass: function (p) {
      var s = sesion(p, 'alumno'), nueva = validarPass(p.nueva), sal = env.azar(16);
      db.actualizar('Alumnos', s.al.i, {sal: sal, hash: hashPassCon(env, sal, nueva), debeCambiar: false});
      anotar(s.al.fila.usuario, 'cambiarPass');
      return {};
    },

    bajar: function (p) {
      var s = sesion(p, 'alumno'), d = datosEntrada(s.al.fila, s.gr.fila);
      if (!d.estado && d.actualizado && p._sinCandado) falla('reintentar', 'reintentar');   // se leyó a medio guardar
      return d;
    },

    subir: function (p) {
      var s = sesion(p, 'alumno'), g = s.gr.fila.grupo, pr = progresoDe(g);
      if (pr && num(pr.fila.actualizado) > num(p.base))
        return {ok: false, codigo: 'conflicto', error: 'Hay progreso más nuevo de otra computadora del grupo.', estado: estadoDe(pr), actualizado: num(pr.fila.actualizado)};
      var estado = p.estado && typeof p.estado === 'object' ? p.estado : {}, resumen = p.resumen && typeof p.resumen === 'object' ? p.resumen : {};
      var antes = (estadoDe(pr) || {}).done || {}, nuevas = Object.keys(estado.done || {}).filter(function (k) { return !antes[k]; });
      var marca = marcaNueva(pr), t = env.ahora(), res = JSON.stringify(resumen); if (res.length > TROZO) falla('Resumen demasiado grande.');
      guardarProgreso(g, Object.assign({actualizado: marca, puntos: num(resumen.puntos), resumen: res}, trozos(estado)));
      db.actualizar('Alumnos', s.al.i, {ultimoAcceso: t});
      db.actualizar('Grupos', s.gr.i, {ultimoAcceso: t});
      if (!pr || nuevas.length) anotar(s.al.fila.usuario, 'subir', nuevas.join(' '));
      return {actualizado: marca, perfil: perfil(s.al.fila, s.gr.fila)};
    },

    ranking: function (p) {
      var s = sesion(p, 'alumno'), c = cursoDe(s.gr.fila.curso);
      return {grupos: ranking(s.gr.fila.curso), miGrupo: s.gr.fila.grupo, curso: c ? texto(c.fila.nombre) : ''};
    },

    /* --- profesor --- */
    'profe.entrar': function (p) {
      var sal = env.prop('profe_sal'), hash = env.prop('profe_hash');
      // la contraseña se pone solo desde la hoja: si se pusiera desde la página, el primero que llegara se quedaría con el panel
      if (!sal || !hash) falla('Todavía no hay contraseña de profesor. Ponla en la hoja de cálculo: menú «Aprende a programar» → «2. Fijar o cambiar la contraseña de profesor».');
      var t = env.ahora(), hasta = num(env.prop('profe_bloqueo'));
      if (hasta > t) falla('Demasiados intentos. Espera ' + Math.ceil((hasta - t) / 60000) + ' minutos y vuelve a probar.');
      if (hashPassCon(env, sal, texto(p.pass)) !== hash) {
        var fallos = num(env.prop('profe_fallos')) + 1, tope = fallos >= 10;
        env.fijarProp('profe_fallos', String(tope ? 0 : fallos)); if (tope) env.fijarProp('profe_bloqueo', String(t + 5 * 60000));
        anotar('', 'profe-fallo', String(fallos));
        falla(tope ? 'Demasiados intentos. Espera 5 minutos y vuelve a probar.' : 'Contraseña de profesor incorrecta.');
      }
      env.fijarProp('profe_fallos', '0');
      limpiarSesiones();
      anotar('', 'profe.entrar');
      return {token: nuevaSesion('', 'profe')};
    },
    'profe.cursos': function (p) {
      sesion(p, 'profe');
      var gs = db.filas('Grupos'), al = db.filas('Alumnos'), cursoDeGrupo = {};
      gs.forEach(function (g) { cursoDeGrupo[g.grupo] = g.curso; });
      return {cursos: db.filas('Cursos').map(function (c) {
        return {codigo: c.codigo, nombre: c.nombre, activo: verdad(c.activo),
                grupos: gs.filter(function (g) { return g.curso === c.codigo; }).length,
                alumnos: al.filter(function (a) { return cursoDeGrupo[a.grupo] === c.codigo; }).length};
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
    'profe.grupos': function (p) {
      sesion(p, 'profe');
      return {grupos: gruposDe(normCodigo(p.curso))};
    },
    'profe.grupo': function (p) {
      sesion(p, 'profe');
      var gr = grupoDe(p.grupo); if (!gr) falla('Ese grupo no existe.');
      var pr = progresoDe(gr.fila.grupo);
      return {grupo: gr.fila.grupo, nombre: texto(gr.fila.nombre), integrantes: miembros(gr.fila.grupo).map(function (a) { return {usuario: a.usuario, nombre: texto(a.nombre)}; }),
              estado: estadoDe(pr), actualizado: pr ? num(pr.fila.actualizado) : 0};
    },
    'profe.renombrar': function (p) {
      sesion(p, 'profe');
      var gr = grupoDe(p.grupo); if (!gr) falla('Ese grupo no existe.');
      var n = validarNombre(p.nombre, 'El nombre del grupo');
      if (nombreOcupado(gr.fila.curso, n, gr.fila.grupo)) falla('Ya hay un grupo con ese nombre en el curso.');
      db.actualizar('Grupos', gr.i, {nombre: n});
      anotar('', 'profe.renombrar', gr.fila.grupo + ' ' + n);
      return {};
    },
    'profe.editarAlumno': function (p) {
      sesion(p, 'profe');
      var a = alumnoDe(p.usuario); if (!a) falla('Ese alumno no existe.');
      var n = validarNombre(p.nombre, 'El nombre del alumno');
      db.actualizar('Alumnos', a.i, {nombre: n});
      anotar(a.fila.usuario, 'profe.editarAlumno', n);
      return {};
    },
    'profe.resetPass': function (p) {
      sesion(p, 'profe');
      var a = alumnoDe(p.usuario); if (!a) falla('Ese alumno no existe.');
      var temporal = legible(6).toLowerCase(), sal = env.azar(16);
      db.actualizar('Alumnos', a.i, {sal: sal, hash: hashPassCon(env, sal, temporal), debeCambiar: true, fallos: 0, bloqueoHasta: 0});
      cerrarSesionesDe(a.fila.usuario);
      anotar(a.fila.usuario, 'profe.resetPass');
      return {temporal: temporal};
    },
    // el profesor agrega un alumno a un grupo (aunque el registro del curso esté cerrado); le da una contraseña temporal
    'profe.agregarAlumno': function (p) {
      sesion(p, 'profe');
      var gr = grupoDe(p.grupo); if (!gr) falla('Ese grupo no existe.');
      if (miembros(gr.fila.grupo).length >= MAX_INTEGRANTES) falla('Un grupo puede tener como máximo ' + MAX_INTEGRANTES + ' integrantes.');
      var nombre = validarNombre(p.nombre, 'El nombre del alumno'), usuario = normUsuario(p.usuario);
      validarUsuario(usuario);
      if (alumnoDe(usuario)) falla('Ese usuario ya existe. Elige otro.');
      var temporal = legible(6).toLowerCase();
      nuevoAlumno(usuario, nombre, gr.fila.grupo, temporal, true);
      anotar(usuario, 'profe.agregarAlumno', gr.fila.grupo);
      return {temporal: temporal};
    },
    'profe.quitarAlumno': function (p) {
      sesion(p, 'profe');
      var a = alumnoDe(p.usuario); if (!a) falla('Ese alumno no existe.');
      var gr = grupoDe(a.fila.grupo);
      if (gr && miembros(gr.fila.grupo).length <= 1) falla('Es el único integrante: borra el grupo completo.');
      if (gr) quitarAlumno(a, gr); else { db.borrar('Alumnos', a.i); cerrarSesionesDe(a.fila.usuario); }
      anotar(a.fila.usuario, 'profe.quitarAlumno');
      return {};
    },
    'profe.mover': function (p) {
      sesion(p, 'profe');
      var gr = grupoDe(p.grupo); if (!gr) falla('Ese grupo no existe.');
      var c = cursoDe(normCodigo(p.curso)); if (!c) falla('Ese curso no existe.');
      if (nombreOcupado(c.fila.codigo, texto(gr.fila.nombre), gr.fila.grupo)) falla('En ese curso ya hay un grupo con el mismo nombre. Cámbiale el nombre primero.');
      db.actualizar('Grupos', gr.i, {curso: c.fila.codigo});
      anotar('', 'profe.mover', gr.fila.grupo + ' ' + c.fila.codigo);
      return {};
    },
    'profe.borrarGrupo': function (p) {
      sesion(p, 'profe');
      var gr = grupoDe(p.grupo); if (!gr) falla('Ese grupo no existe.');
      borrarGrupo(gr);
      anotar('', 'profe.borrarGrupo', gr.fila.grupo);
      return {};
    },
    // moneda de un desafío: el profe marca que ya la entregó (o lo deshace)
    'profe.moneda': function (p) {
      sesion(p, 'profe');
      var gr = grupoDe(p.grupo); if (!gr) falla('Ese grupo no existe.');
      var id = texto(p.desafio).slice(0, 20); if (!/^[a-z0-9_]+$/i.test(id)) falla('Desafío inválido.');
      var l = listaMonedas(gr.fila).filter(function (x) { return x !== id; });
      if (p.entregada) l.push(id);
      db.actualizar('Grupos', gr.i, {monedas: JSON.stringify(l)});
      anotar('', 'profe.moneda', gr.fila.grupo + ' ' + id + (p.entregada ? ' entregada' : ' pendiente'));
      return {entregadas: l};
    },
    'profe.ranking': function (p) {
      sesion(p, 'profe');
      return {grupos: ranking(normCodigo(p.curso))};
    },
  };

  return {
    atender: function (p) {
      p = p && typeof p === 'object' ? p : {};
      p._sinCandado = !!SOLO_LEEN[p.accion];
      var fn = Object.prototype.hasOwnProperty.call(ACCIONES, p.accion) ? ACCIONES[p.accion] : null;
      if (!fn) return {ok: false, error: 'Acción desconocida.', codigo: 'datos'};
      function correr() { var r = fn(p) || {}; if (r.ok === false) return r; r.ok = true; return r; }
      try {
        // las consultas que solo leen no hacen fila: así un curso entero puede abrir el mapa a la vez
        if (SOLO_LEEN[p.accion]) {
          try { return correr(); } catch (e) { if (!(e instanceof Err) || e.codigo !== 'reintentar') throw e; if (db.olvidar) db.olvidar(); }
        }
        p._sinCandado = false;
        return env.lock(correr);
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
var HOJA_REVISADA = {};
function hojaDe(nombre) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), h = ss.getSheetByName(nombre), cols = COLUMNAS[nombre];
  if (!h) {
    h = ss.insertSheet(nombre);
    h.getRange(1, 1, h.getMaxRows(), cols.length).setNumberFormat('@');
    h.getRange(1, 1, 1, cols.length).setValues([cols]);
    h.getRange(1, 1, 1, cols.length).setFontWeight('bold');
    h.setFrozenRows(1);
  } else if (!HOJA_REVISADA[nombre]) {
    // una hoja de una versión anterior: agrega al final los encabezados de las columnas nuevas
    var n = h.getLastColumn();
    if (n < cols.length) {
      h.getRange(1, n + 1, h.getMaxRows(), cols.length - n).setNumberFormat('@');
      h.getRange(1, n + 1, 1, cols.length - n).setValues([cols.slice(n)]);
      h.getRange(1, n + 1, 1, cols.length - n).setFontWeight('bold');
    }
  }
  HOJA_REVISADA[nombre] = true;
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
      var v = hojaDe(t).getRange(i + 2, 1, 1, cols.length).getValues()[0];
      cols.forEach(function (c, j) { o[c] = v[j]; });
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
    cuantas: function (t) { return leer(t).length; },
    olvidar: function () { cache = {}; },   // antes de repetir una lectura: las filas pudieron moverse
    // idx en orden creciente: borra de abajo hacia arriba, un deleteRows por tramo seguido
    borrarVarias: function (t, idx) {
      var h = hojaDe(t), L = leer(t);
      for (var b = idx.length - 1; b >= 0;) {
        var a = b; while (a > 0 && idx[a - 1] === idx[a] - 1) a--;
        h.deleteRows(idx[a] + 2, b - a + 1); L.splice(idx[a], b - a + 1);
        b = a - 1;
      }
    },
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
    lock: function (fn) { var l = LockService.getScriptLock(); l.waitLock(30000); try { return fn(); } finally { l.releaseLock(); } },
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
    .addItem('3. Hacer una copia de seguridad', 'copiaSeguridad')
    .addToUi();
}

// copia completa de la hoja (cursos, grupos, alumnos y progreso) en la misma carpeta de Drive, con la fecha
function copiaSeguridad() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var fecha = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH.mm');
  var copia = ss.copy('Copia de seguridad ' + fecha + ' · ' + ss.getName());
  var ui;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { console.log('✔ Copia: ' + copia.getUrl()); return; }
  ui.alert('Listo: se guardó la copia «' + copia.getName() + '» en tu Google Drive.\n\n' +
    'Si algún día se borra algo por error, abre esa copia: tiene todo como estaba hoy.');
}

function instalar(silencioso) {
  Object.keys(COLUMNAS).forEach(hojaDe);
  if (silencioso === true) return;
  var ui;
  try { ui = SpreadsheetApp.getUi(); } catch (e) { console.log('✔ Pestañas creadas.'); return; }
  ui.alert('Listo: se crearon las pestañas Cursos, Grupos, Alumnos, Progreso, Juegos, Sesiones y Registro.\n\n' +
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
