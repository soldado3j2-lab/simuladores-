"""
Pruebas de las cuentas de alumnos en el navegador: entrar, crear cuenta,
sesión, entrar sin internet, sincronización, pareja, ranking y panel del profesor.

    python tests/probar_cuentas.py

No usa internet: en cada página se carga la lógica real del servidor
(servidor/Codigo.gs) y se reemplaza fetch para la URL del servidor. Los
datos del «servidor» (la hoja de cálculo) viven aquí en Python, así que
dos contextos del navegador funcionan como dos computadoras distintas.
Con window.__sinRed = true se simula que no hay internet.

Variables opcionales:
    CHROME_PATH=/ruta/a/chrome   usa ese navegador en vez del de Playwright
"""
import os, sys, json, pathlib, traceback
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
HTML = (RAIZ / "src" / "index.html").as_uri()
URL = "https://script.google.com/macros/s/PRUEBA/exec"
CODIGO = (RAIZ / "servidor" / "Codigo.gs").read_text(encoding="utf-8")

INIT = r"""
window.SERVIDOR_PRUEBA = %(url)s;
window.__sinRed = false;
window.__pedidos = [];
(function(){
  %(codigo)s
  const memDB = T => ({
    filas: t => (T[t] || []).map(r => Object.assign({}, r)),
    agregar: (t, o) => { (T[t] = T[t] || []).push(Object.assign({}, o)); },
    actualizar: (t, i, o) => { T[t][i] = Object.assign({}, T[t][i], o); },
    borrar: (t, i) => { T[t].splice(i, 1); },
  });
  const azar = n => { let s = ''; while (s.length < n) s += Math.random().toString(16).slice(2); return s.slice(0, n); };
  // atiende un pedido con los datos compartidos (que viven en Python)
  // los pedidos se atienden de a uno, como hace LockService en Google
  let cadena = Promise.resolve();
  window.__srv = (p) => { const r = cadena.then(() => atender(p)); cadena = r.catch(() => {}); return r; };
  const atender = async (p) => {
    const D = JSON.parse(await window.__srvLeer() || '{"T":{},"props":{},"dt":0}');
    const env = {db: memDB(D.T), hash: s => window.sha256(s), azar, ahora: () => Date.now() + D.dt, lock: fn => fn(),
                 prop: k => D.props[k] || null, fijarProp: (k, v) => { D.props[k] = v; }};
    if (!D.props.profe_hash) fijarPassProfe(env, 'profe123');
    const r = JSON.parse(JSON.stringify(crearAPI(env).atender(p)));
    await window.__srvGuardar(JSON.stringify(D));
    return r;
  };
  const fetchReal = window.fetch;
  window.fetch = async (url, op) => {
    if (url !== window.SERVIDOR_PRUEBA) return fetchReal(url, op);
    const p = JSON.parse(op.body); window.__pedidos.push(p.accion);
    await new Promise(r => setTimeout(r, 5));
    if (window.__sinRed) throw new TypeError('Failed to fetch');
    const r = await window.__srv(p);
    return {ok: true, status: 200, json: async () => r, text: async () => JSON.stringify(r)};
  };
  navigator.sendBeacon = (url, body) => { if (url === window.SERVIDOR_PRUEBA && !window.__sinRed) { window.__pedidos.push('beacon'); window.__srv(JSON.parse(body)); } return true; };
})();
""" % {"url": json.dumps(URL), "codigo": CODIGO}

SERVIDOR = {"datos": None}


class Prueba:
    def __init__(self, browser):
        self.browser, self.contextos = browser, []
        SERVIDOR["datos"] = None
        self.errores = []

    def pc(self, con_servidor=True):
        """una computadora nueva (su propio localStorage)"""
        ctx = self.browser.new_context(viewport={"width": 1280, "height": 860})
        ctx.expose_function("__srvLeer", lambda: SERVIDOR["datos"])
        ctx.expose_function("__srvGuardar", lambda d: SERVIDOR.__setitem__("datos", d))
        if con_servidor:
            ctx.add_init_script(INIT)
        self.contextos.append(ctx)
        return ctx

    def pestana(self, ctx):
        page = ctx.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda e: self.errores.append(str(e)))
        page.goto(HTML)
        page.wait_for_function("typeof renderCourses === 'function'")
        return page

    def cerrar(self):
        for c in self.contextos:
            c.close()


# --- ayudas que corren en la página ---
def srv(page, p):
    return page.evaluate("p => window.__srv(p)", p)


def curso(page, nombre="8.º A"):
    tp = srv(page, {"accion": "profe.entrar", "pass": "profe123"})["token"]
    c = srv(page, {"accion": "profe.crearCurso", "token": tp, "nombre": nombre})
    return c["codigo"], tp


def crear_por_ui(page, codigo, usuario="ana", nombre="Ana P.", pw="secreto1"):
    page.click("#cuentaChip")
    page.click("#cTabCrear")
    page.fill("#cCodigo", codigo)
    page.fill("#cNombre", nombre)
    page.fill("#cUsuarioN", usuario)
    page.fill("#cPassN", pw)
    page.fill("#cPass2N", pw)
    page.click("#cBtnCrear")


def entrar_por_ui(page, usuario="ana", pw="secreto1"):
    page.click("#cuentaChip")
    page.fill("#cUsuario", usuario)
    page.fill("#cPass", pw)
    page.click("#cBtnEntrar")


def chip(page):
    return page.inner_text("#cuentaChip")


def esperar(page, js, msg, ms=4000):
    try:
        page.wait_for_function(js, timeout=ms)
    except Exception:
        raise AssertionError(msg + " (no se cumplió: " + js + ")")


def si(c, msg):
    if not c:
        raise AssertionError(msg)


def estado_srv(page, usuario):
    tp = srv(page, {"accion": "profe.entrar", "pass": "profe123"})["token"]
    return srv(page, {"accion": "profe.alumno", "token": tp, "usuario": usuario})


PRUEBAS = []
def prueba(fn):
    PRUEBAS.append(fn)
    return fn


# ============ tarea 3: entrar, crear cuenta, sesión ============
@prueba
def sin_servidor_no_hay_cuentas(t):
    p = t.pestana(t.pc(con_servidor=False))
    si(p.evaluate("SERVIDOR") == "", "SERVIDOR debería estar vacío")
    si(not p.is_visible("#cuentaChip"), "no debería verse el botón de cuenta")


@prueba
def crear_cuenta_con_codigo(t):
    p = t.pestana(t.pc())
    si(p.is_visible("#cuentaChip") and "Entrar" in chip(p), "botón Entrar: " + chip(p))
    codigo, _ = curso(p)
    crear_por_ui(p, codigo)
    esperar(p, "document.getElementById('cuentaChip').innerText.includes('Ana P.')", "el chip saluda a Ana")
    si("8.º A" in chip(p), "curso en el chip: " + chip(p))
    si(p.evaluate("SKEY_ACTUAL") == "robomisiones_u_ana", "usa el store de la cuenta")
    si(p.evaluate("$('modal').classList.contains('hidden')"), "el modal se cierra")


@prueba
def crear_cuenta_errores(t):
    p = t.pestana(t.pc())
    codigo, _ = curso(p)
    crear_por_ui(p, "NOEXISTE")
    esperar(p, "/código/i.test(document.getElementById('cErr').innerText)", "mensaje de código inválido")
    p.fill("#cCodigo", codigo); p.fill("#cPass2N", "otra123")
    p.click("#cBtnCrear")
    esperar(p, "/no coinciden/i.test(document.getElementById('cErr').innerText)", "contraseñas distintas")
    p.evaluate("window.__sinRed = true"); p.fill("#cPass2N", "secreto1"); p.click("#cBtnCrear")
    esperar(p, "/internet/i.test(document.getElementById('cErr').innerText)", "crear cuenta necesita internet")


@prueba
def recargar_conserva_sesion_otra_pestana_no(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p); crear_por_ui(p, codigo)
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana'", "entró")
    p.reload(); p.wait_for_function("typeof renderCourses === 'function'")
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && document.getElementById('cuentaChip').innerText.includes('Ana')", "sigue dentro al recargar")
    p2 = t.pestana(ctx)
    si(p2.evaluate("SKEY_ACTUAL") == "robomisiones_v1" and "Entrar" in chip(p2), "otra pestaña empieza como invitado")


@prueba
def entrar_y_contrasena_mala(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p)
    srv(p, {"accion": "registrar", "codigo": codigo, "nombre": "Beto", "usuario": "beto", "pass": "secreto1"})
    entrar_por_ui(p, "beto", "malmal")
    esperar(p, "/incorrect/i.test(document.getElementById('cErr').innerText)", "mensaje de contraseña mala")
    p.fill("#cPass", "secreto1"); p.click("#cBtnEntrar")
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_beto'", "entra con la buena")


@prueba
def entrar_sin_internet(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p)
    srv(p, {"accion": "registrar", "codigo": codigo, "nombre": "Beto", "usuario": "beto", "pass": "secreto1"})
    crear_por_ui(p, codigo); esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana'", "ana entra con internet")
    p2 = t.pestana(ctx)       # otra pestaña de la misma PC, sin internet
    p2.evaluate("window.__sinRed = true")
    entrar_por_ui(p2, "ana", "malmal")
    esperar(p2, "/incorrect/i.test(document.getElementById('cErr').innerText)", "sin internet, contraseña mala no entra")
    p2.fill("#cUsuario", "beto"); p2.fill("#cPass", "secreto1"); p2.click("#cBtnEntrar")
    esperar(p2, "/internet/i.test(document.getElementById('cErr').innerText)", "beto nunca entró en esta PC: necesita internet")
    p2.fill("#cUsuario", "ana"); p2.fill("#cPass", "secreto1"); p2.click("#cBtnEntrar")
    esperar(p2, "SKEY_ACTUAL === 'robomisiones_u_ana'", "ana entra sin internet")
    si("📴" in chip(p2), "indicador sin conexión: " + chip(p2))


@prueba
def pasar_progreso_de_invitado(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p)
    p.evaluate("store.done = {m1: true, m2: true}; save()")
    crear_por_ui(p, codigo)
    esperar(p, "/2 misiones/.test(document.getElementById('modalCard').innerText)", "pregunta si pasa las 2 misiones")
    p.click("#cImportarSi")
    esperar(p, "store.done.m1 && store.done.m2", "el progreso pasó a la cuenta")
    si(p.evaluate("JSON.parse(localStorage.getItem('robomisiones_v1')).done.m1"), "el invitado no se borra")
    esperar(p, "!cuenta.pendiente", "se sube")
    si(estado_srv(p, "ana")["estado"]["done"].get("m2"), "el servidor tiene m2")
    p.evaluate("cerrarSesion()")
    entrar_por_ui(p)
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana'", "vuelve a entrar")
    p.wait_for_timeout(200)
    si(not p.is_visible("#cImportarSi"), "no vuelve a preguntar")


# ============ tarea 4: mezcla y sincronización ============
@prueba
def mezclar_reglas(t):
    p = t.pestana(t.pc())
    r = p.evaluate("""() => {
      const a = {done: {m1: true}, code: {x: 'A1', y: 'A2'}, robot: [['RA'], []], vars: ['v1'], _t: 2, teacher: true, v: 3};
      const b = {done: {m2: true}, code: {x: 'B1', z: 'B3'}, robot: [['RB'], []], vars: ['v2'], _t: 1, teacher: false, v: 3};
      const m = mezclar(a, b), n = mezclar(b, a);
      return {m: [m.done, m.code, m.robot[0][0], m.vars, m.teacher, m._t], n: [n.done, n.code, n.robot[0][0], n.teacher]};
    }""")
    m, n = r["m"], r["n"]
    si(m[0] == {"m1": True, "m2": True}, "unión de misiones: %r" % m[0])
    si(m[1] == {"x": "A1", "y": "A2", "z": "B3"}, "código por misión de la más nueva: %r" % m[1])
    si(m[2] == "RA" and sorted(m[3]) == ["v1", "v2"] and m[4] is True and m[5] == 2, "robot, variables, teacher local: %r" % m)
    si(n[1] == {"x": "A1", "y": "A2", "z": "B3"} and n[2] == "RA" and n[3] is False, "al revés gana igual la más nueva; teacher local: %r" % n)


@prueba
def guardar_marca_pendiente_y_sube(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_por_ui(p, codigo)
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "entró y no hay pendiente")
    p.evaluate("store.done.m3 = true; save()")
    si(p.evaluate("cuenta.pendiente") and "⏳" in chip(p), "pendiente: " + chip(p))
    p.evaluate("sincronizar()")
    esperar(p, "!cuenta.pendiente && document.getElementById('cuentaChip').innerText.includes('☁️')", "subió")
    si(estado_srv(p, "ana")["estado"]["done"].get("m3"), "el servidor tiene m3")
    si("teacher" not in estado_srv(p, "ana")["estado"], "teacher no se sube")


@prueba
def sin_red_queda_pendiente(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_por_ui(p, codigo)
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "entró")
    p.evaluate("window.__sinRed = true; store.done.m4 = true; save(); sincronizar()")
    esperar(p, "document.getElementById('cuentaChip').innerText.includes('📴')", "indicador sin conexión")
    si(p.evaluate("cuenta.pendiente"), "sigue pendiente")
    si(not (estado_srv(p, "ana")["estado"] or {}).get("done", {}).get("m4"), "el servidor todavía no lo tiene")
    p.evaluate("window.__sinRed = false; sincronizar()")
    esperar(p, "!cuenta.pendiente", "sube cuando vuelve la red")
    si(estado_srv(p, "ana")["estado"]["done"].get("m4"), "ahora sí lo tiene")


@prueba
def dos_computadoras_se_mezclan(t):
    pa = t.pestana(t.pc()); codigo, _ = curso(pa); crear_por_ui(pa, codigo)
    esperar(pa, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "ana en la PC A")
    pb = t.pestana(t.pc()); entrar_por_ui(pb)
    esperar(pb, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "ana en la PC B")
    pa.evaluate("store.done.m1 = true; store.code.c1 = [['A'], []]; save(); sincronizar()")
    esperar(pa, "!cuenta.pendiente", "A sube")
    pb.evaluate("store.done.m2 = true; save(); sincronizar()")
    esperar(pb, "!cuenta.pendiente && store.done.m1", "B recibe lo de A al mezclar")
    d = estado_srv(pb, "ana")["estado"]
    si(d["done"].get("m1") and d["done"].get("m2") and d["code"].get("c1") == [["A"], []], "el servidor tiene todo: %r" % d)


@prueba
def sesion_vencida_pide_contrasena(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_por_ui(p, codigo)
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "entró")
    datos = json.loads(SERVIDOR["datos"]); datos["T"]["Sesiones"] = []; SERVIDOR["datos"] = json.dumps(datos)
    p.evaluate("store.done.m5 = true; save(); sincronizar()")
    esperar(p, "document.getElementById('cuentaChip').innerText.includes('🔑')", "pide volver a entrar")
    si(p.evaluate("store.done.m5 && cuenta.pendiente"), "no se pierde nada")
    p.click("#cuentaChip")
    p.fill("#cPass", "secreto1"); p.click("#cBtnEntrar")
    esperar(p, "!cuenta.pendiente", "sube después de volver a entrar")
    si(estado_srv(p, "ana")["estado"]["done"].get("m5"), "el servidor tiene m5")


@prueba
def ganar_sube_enseguida(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_por_ui(p, codigo)
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "entró")
    p.evaluate("GAME='robo'; openLevel(LEVELS[0], 0); closeModal(); startGame(); finishLevel('¡Bien!')")
    esperar(p, "!cuenta.pendiente", "subió al ganar")
    al = estado_srv(p, "ana")
    si(al["estado"]["done"].get("m1"), "el servidor tiene m1")
    tp = srv(p, {"accion": "profe.entrar", "pass": "profe123"})["token"]
    fila = srv(p, {"accion": "profe.alumnos", "token": tp, "curso": codigo})["alumnos"][0]
    si(fila["resumen"].get("robo") == 1 and fila["puntos"] == 1, "resumen y puntos: %r" % fila)

# ============ tarea 5: cambio de contraseña obligatorio y salir ============
@prueba
def contrasena_temporal_obliga_a_cambiar(t):
    p = t.pestana(t.pc()); codigo, tp = curso(p)
    srv(p, {"accion": "registrar", "codigo": codigo, "nombre": "Beto", "usuario": "beto", "pass": "secreto1"})
    tmp = srv(p, {"accion": "profe.resetPass", "token": tp, "usuario": "beto"})["temporal"]
    entrar_por_ui(p, "beto", tmp)
    esperar(p, "!!document.getElementById('cNueva')", "pide una contraseña nueva")
    si(p.evaluate("SKEY_ACTUAL") == "robomisiones_v1", "todavía no entra")
    p.fill("#cNueva", "nueva123"); p.fill("#cNueva2", "nueva12x"); p.click("#cBtnCambiar")
    esperar(p, "/no coinciden/i.test(document.getElementById('cErr').innerText)", "deben coincidir")
    p.fill("#cNueva2", "nueva123"); p.click("#cBtnCambiar")
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_beto'", "entra después de cambiarla")
    si(srv(p, {"accion": "entrar", "usuario": "beto", "pass": "nueva123"})["ok"], "la nueva sirve en el servidor")
    v = p.evaluate("(() => { const c = leerCuentas().beto; return hashPass(c.salLocal, 'nueva123') === c.verificador; })()")
    si(v, "el verificador local es de la contraseña nueva")


@prueba
def salir_sube_y_vuelve_a_invitado(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p)
    p.evaluate("store.done = {m1: true}; save()")
    crear_por_ui(p, codigo); esperar(p, "!!document.getElementById('cImportarSi')", "pregunta")
    p.click("text=No, gracias")
    esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "entró sin pasar el progreso")
    si(not p.evaluate("store.done.m1"), "no pasó el progreso de invitado")
    p.evaluate("window.__sinRed = true; store.done.m6 = true; save()")
    p.evaluate("window.__sinRed = false")
    p.click("#cuentaChip"); p.click("text=Salir de mi cuenta")
    esperar(p, "SKEY_ACTUAL === 'robomisiones_v1' && cuenta === null", "vuelve a invitado")
    si(p.evaluate("store.done.m1 && !store.done.m6"), "el invitado tiene su progreso de siempre")
    si(estado_srv(p, "ana")["estado"]["done"].get("m6"), "subió lo pendiente antes de salir")
    si(p.evaluate("JSON.parse(localStorage.getItem('robomisiones_u_ana')).done.m6"), "el progreso local de la cuenta queda")
    si("Entrar" in chip(p), "el chip dice Entrar")

# ============ tarea 6: jugar en pareja ============
def abrir_m7(p):
    p.evaluate("GAME='robo'; const i = LEVELS.findIndex(l => l.id === 'm7'); openLevel(LEVELS[i], i); closeModal()")


def pareja_lista(t):
    """ana entra en la PC; beto existe en el servidor; abre m7"""
    p = t.pestana(t.pc()); codigo, _ = curso(p)
    srv(p, {"accion": "registrar", "codigo": codigo, "nombre": "Beto R.", "usuario": "beto", "pass": "secreto2"})
    crear_por_ui(p, codigo); esperar(p, "SKEY_ACTUAL === 'robomisiones_u_ana' && !cuenta.pendiente", "ana entró")
    abrir_m7(p)
    return p


def j2_entra(p, usuario="beto", pw="secreto2"):
    p.click("#cParejaBtn")
    p.fill("#cpUsuario", usuario); p.fill("#cpPass", pw); p.click("#cpBtn")


@prueba
def boton_j2_solo_con_cuenta_y_en_misiones_de_2(t):
    p = t.pestana(t.pc())
    abrir_m7(p)
    si(not p.is_visible("#cParejaBtn"), "invitado: no hay botón de jugador 2")
    p2 = pareja_lista(t)
    si(p2.is_visible("#cParejaBtn") and "jugador 2" in p2.inner_text("#cParejaBtn"), "con cuenta: botón J2")
    p2.evaluate("openLevel(LEVELS[0], 0); closeModal()")
    si(not p2.is_visible("#cParejaBtn"), "misión de 1 jugador: no hay botón")


@prueba
def ganar_en_pareja_cuenta_para_los_dos(t):
    p = pareja_lista(t)
    j2_entra(p, "ana", "secreto1")
    esperar(p, "/jugador 1/.test(document.getElementById('cErr').innerText)", "J2 no puede ser el mismo J1")
    p.fill("#cpUsuario", "beto"); p.fill("#cpPass", "malmal"); p.click("#cpBtn")
    esperar(p, "/incorrect/i.test(document.getElementById('cErr').innerText)", "contraseña mala del J2")
    p.fill("#cpPass", "secreto2"); p.click("#cpBtn")
    esperar(p, "document.getElementById('cParejaBtn').innerText.includes('Beto R.')", "J2 conectado")
    si(p.evaluate("SKEY_ACTUAL") == "robomisiones_u_ana", "el J1 sigue siendo ana")
    p.evaluate("startGame(); finishLevel('¡Bien!')")
    esperar(p, "!cuenta.pendiente && JSON.parse(localStorage.getItem('robomisiones_cola') || '[]').length === 0", "se envió todo")
    eb, ea = estado_srv(p, "beto")["estado"], estado_srv(p, "ana")["estado"]
    si(eb and eb["done"].get("m7"), "m7 cuenta para beto: %r" % eb)
    si(ea and ea["done"].get("m7"), "y para ana: %r" % (ea and ea.get("done")))


@prueba
def pareja_sin_internet_queda_en_cola(t):
    p = pareja_lista(t)
    j2_entra(p); esperar(p, "document.getElementById('cParejaBtn').innerText.includes('Beto')", "J2 conectado")
    p.evaluate("window.__sinRed = true; startGame(); finishLevel('¡Bien!')")
    esperar(p, "JSON.parse(localStorage.getItem('robomisiones_cola') || '[]').length === 1", "queda en la cola")
    si(not (estado_srv(p, "beto")["estado"] or {}).get("done", {}).get("m7"), "todavía no llega")
    p.evaluate("window.__sinRed = false; enviarCola()")
    esperar(p, "JSON.parse(localStorage.getItem('robomisiones_cola') || '[]').length === 0", "se vacía la cola")
    si(estado_srv(p, "beto")["estado"]["done"].get("m7"), "llega a beto")


@prueba
def salir_del_nivel_desconecta_j2(t):
    p = pareja_lista(t)
    j2_entra(p); esperar(p, "document.getElementById('cParejaBtn').innerText.includes('Beto')", "J2 conectado")
    p.evaluate("renderMap(); show('map')")
    abrir_m7(p)
    si("jugador 2" in p.inner_text("#cParejaBtn") and p.evaluate("pareja === null"), "J2 desconectado al volver al mapa")

# ============ tarea 7: ranking para alumnos ============
@prueba
def ranking_de_equipos(t):
    p = t.pestana(t.pc()); codigo, tp = curso(p)
    p.evaluate("GAME='robo'; renderMap(); show('map')")
    si(not p.is_visible("#btnRanking"), "invitado: sin ranking")
    p.evaluate("show('home')")
    for eq in ["Cohetes", "Rayos"]:
        srv(p, {"accion": "profe.equipo", "token": tp, "curso": codigo, "accion2": "crear", "equipo": eq})
    for u, eq, pts in [("cata", "Cohetes", 6), ("dani", "Rayos", 4), ("eli", "Rayos", 4), ("fer", "Rayos", 4)]:
        tk = srv(p, {"accion": "registrar", "codigo": codigo, "nombre": u.capitalize(), "usuario": u, "pass": "secreto1"})["token"]
        srv(p, {"accion": "profe.asignar", "token": tp, "usuario": u, "equipo": eq})
        srv(p, {"accion": "subir", "token": tk, "estado": {"done": {}}, "resumen": {"puntos": pts}, "base": 0})
    entrar_por_ui(p, "dani"); esperar(p, "SKEY_ACTUAL === 'robomisiones_u_dani' && !cuenta.pendiente && !sincEnCurso", "dani entró y terminó de subir")
    p.wait_for_timeout(100)
    # un nombre con HTML metido a mano en la hoja no debe ejecutarse
    d = json.loads(SERVIDOR["datos"])
    for a in d["T"]["Alumnos"]:
        if a["usuario"] == "fer":
            a["nombre"] = "<img src=x onerror=window.__xss=1>"
    SERVIDOR["datos"] = json.dumps(d)
    p.evaluate("GAME='robo'; renderMap(); show('map')")
    si(p.is_visible("#btnRanking"), "con sesión: botón ranking")
    p.click("#btnRanking")
    esperar(p, "/Cohetes/.test(document.getElementById('modalCard').innerText)", "muestra el ranking")
    txt = p.inner_text("#modalCard")
    si(txt.index("Cohetes") < txt.index("Rayos"), "ordenado por promedio (Cohetes 6 > Rayos 4 aunque Rayos suma 12)")
    si(p.evaluate("!!document.querySelector('#modalCard .rk-mio')") and "Rayos" in p.inner_text("#modalCard .rk-mio"), "marca mi equipo")
    si("<img" in txt and p.evaluate("!document.querySelector('#modalCard img') && !window.__xss"), "los nombres van escapados")
    p.evaluate("closeModal(); window.__sinRed = true")
    p.click("#btnRanking")
    esperar(p, "/internet/i.test(document.getElementById('modalCard').innerText)", "sin internet avisa")

# ============ tarea 8: panel del profesor ============
def panel(p, pw="profe123"):
    p.click("#btnPanel")
    p.fill("#ppPass", pw); p.click("#ppBtn")


def con_alumnos(t):
    """PC con un curso 8.º A y dos alumnos (ana con progreso); devuelve la página, el código y un token de profe"""
    p = t.pestana(t.pc()); codigo, tp = curso(p)
    for u, n in [("ana", "Ana P."), ("beto", "Beto R.")]:
        srv(p, {"accion": "registrar", "codigo": codigo, "nombre": n, "usuario": u, "pass": "secreto1"})
    tk = srv(p, {"accion": "entrar", "usuario": "ana", "pass": "secreto1"})["token"]
    estado = p.evaluate("({done: {m1: true, m2: true, m3: true}, code: {c1: [[{id: 's1', x: 0, y: 0, blocks: [B('tecla', {key: 'ArrowRight'}), B('mover', {n: 7})].map(buildSpec)}], []]}, v: 3})")
    srv(p, {"accion": "subir", "token": tk, "estado": estado, "resumen": {"robo": 3, "puntos": 5}, "base": 0})
    return p, codigo, tp


@prueba
def panel_entrar_y_cursos(t):
    p = t.pestana(t.pc())
    si(p.is_visible("#btnPanel"), "botón del panel en la portada")
    panel(p, "malmal")
    esperar(p, "/incorrecta/i.test(document.getElementById('cErr').innerText)", "contraseña de profe mala")
    p.fill("#ppPass", "profe123"); p.click("#ppBtn")
    esperar(p, "document.getElementById('panel').classList.contains('active')", "abre el panel")
    p.fill("#pNuevoCurso", "8.º B"); p.click("#pCrearCurso")
    esperar(p, "/8\\.º B/.test(document.getElementById('pCursos').innerText)", "aparece el curso nuevo")
    esperar(p, "!!document.querySelector('#modalCard .p-codigo')", "muestra el código del curso nuevo")
    p.click("text=Listo")
    codigo = p.evaluate("document.querySelector('.p-curso').dataset.codigo")
    si(codigo in p.inner_text("#pCursos"), "se ve el código " + codigo)
    p.click(".p-curso .p-activo")
    esperar(p, "/cerrado/i.test(document.querySelector('.p-curso').innerText)", "se cierra")
    r = srv(p, {"accion": "registrar", "codigo": codigo, "nombre": "Zoe", "usuario": "zoe", "pass": "secreto1"})
    si(not r["ok"] and "cerrado" in r["error"], "curso cerrado no registra: %r" % r)
    p.reload(); p.wait_for_function("typeof renderCourses === 'function'")
    p.click("#btnPanel")
    esperar(p, "document.getElementById('panel').classList.contains('active')", "la sesión de profe sigue al recargar (sin pedir contraseña)")


@prueba
def panel_tabla_de_alumnos(t):
    p, codigo, _ = con_alumnos(t)
    panel(p); esperar(p, "!!document.querySelector('.p-curso')", "panel abierto")
    p.click(f".p-curso[data-codigo='{codigo}']")
    esperar(p, "!!document.querySelector('tr[data-u=ana]')", "tabla de alumnos")
    fila = p.inner_text("tr[data-u=ana]")
    total = p.evaluate("GAMES.robo.levels.length")
    si("Ana P." in fila and f"3/{total}" in fila and "\t5\t" in fila, "misiones por juego y puntos: %r" % fila)
    si(p.is_visible("tr[data-u=beto]"), "beto también")


@prueba
def panel_equipos_y_ranking(t):
    p, codigo, _ = con_alumnos(t)
    panel(p); esperar(p, "!!document.querySelector('.p-curso')", "panel abierto")
    p.click(f".p-curso[data-codigo='{codigo}']"); p.click("#pTabEquipos")
    p.fill("#pNuevoEquipo", "Cohetes"); p.click("#pCrearEquipo")
    esperar(p, "!!document.querySelector('.p-eq[data-eq=Cohetes]')", "equipo creado")
    p.click("#pTabAlumnos"); esperar(p, "!!document.querySelector('tr[data-u=ana] .p-equipo')", "tabla")
    p.select_option("tr[data-u=ana] .p-equipo", "Cohetes")
    esperar(p, "!!document.querySelector('tr[data-u=ana]') && document.querySelector('tr[data-u=ana] .p-equipo').value === 'Cohetes' && !document.querySelector('.p-cargando')", "asignado")
    p.click("#pTabRanking")
    esperar(p, "/Cohetes/.test(document.getElementById('pContenido').innerText) && /Ana P\\./.test(document.getElementById('pContenido').innerText)", "el ranking muestra el equipo con ana")
    p.click("#pTabEquipos"); esperar(p, "!!document.querySelector('.p-eq[data-eq=Cohetes] .p-eq-ren')", "lista de equipos")
    p.click(".p-eq[data-eq=Cohetes] .p-eq-ren"); p.fill("#pNombreNuevo", "Cometas"); p.click("#pConfirmar")
    esperar(p, "!!document.querySelector('.p-eq[data-eq=Cometas]')", "renombrado")
    p.click(".p-eq[data-eq=Cometas] .p-eq-borrar"); p.click("#pConfirmar")
    esperar(p, "!document.querySelector('.p-eq')", "borrado")


@prueba
def panel_reset_ver_mover_borrar(t):
    p, codigo, tp = con_alumnos(t)
    otro = srv(p, {"accion": "profe.crearCurso", "token": tp, "nombre": "8.º B"})["codigo"]
    panel(p); esperar(p, "!!document.querySelector('.p-curso')", "panel abierto")
    p.click(f".p-curso[data-codigo='{codigo}']"); esperar(p, "!!document.querySelector('tr[data-u=ana]')", "tabla")
    p.click("tr[data-u=ana] .p-ver")
    esperar(p, "!!document.querySelector('#pVerProg .stack')", "muestra los bloques de ana")
    si("7" in p.evaluate("[...document.querySelectorAll('#pVerProg input')].map(i => i.value).join(',')"), "mover 7")
    si(p.evaluate("[...document.querySelectorAll('#pVerProg input, #pVerProg select')].every(i => i.disabled)"), "solo lectura")
    p.evaluate("closeModal()")
    p.click("tr[data-u=beto] .p-reset"); p.click("#pConfirmar")
    esperar(p, "!!document.getElementById('pTemporal')", "muestra la contraseña temporal")
    tmp = p.inner_text("#pTemporal").strip()
    e = srv(p, {"accion": "entrar", "usuario": "beto", "pass": tmp})
    si(e["ok"] and e["debeCambiar"], "la temporal sirve y obliga a cambiar: %r" % e)
    p.evaluate("closeModal()")
    p.select_option("tr[data-u=beto] .p-mover", otro); p.click("#pConfirmar")
    esperar(p, "!document.querySelector('tr[data-u=beto]')", "beto se fue a otro curso")
    si(len(srv(p, {"accion": "profe.alumnos", "token": tp, "curso": otro})["alumnos"]) == 1, "está en 8.º B")
    p.click("tr[data-u=ana] .p-borrar")
    esperar(p, "/Ana P\\./.test(document.getElementById('modalCard').innerText)", "pide confirmar con el nombre")
    p.click("#pConfirmar")
    esperar(p, "!document.querySelector('tr[data-u=ana]')", "ana borrada")
    si(not srv(p, {"accion": "entrar", "usuario": "ana", "pass": "secreto1"})["ok"], "ya no puede entrar")


def main():
    solo = sys.argv[1:]
    malos = 0
    with sync_playwright() as pw:
        exe = os.environ.get("CHROME_PATH")
        browser = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        for fn in PRUEBAS:
            if solo and fn.__name__ not in solo:
                continue
            t = Prueba(browser)
            try:
                fn(t)
                if t.errores:
                    raise AssertionError("errores de JS: " + " | ".join(t.errores[:3]))
                print(f"  ✓ {fn.__name__}")
            except Exception as e:
                malos += 1
                msg = str(e).splitlines()[0] if str(e) else traceback.format_exc().splitlines()[-1]
                print(f"  ✗ {fn.__name__}   ({msg[:300]})")
            finally:
                t.cerrar()
        browser.close()
    print(f"\nPruebas de cuentas que fallan: {malos}")
    sys.exit(1 if malos else 0)


if __name__ == "__main__":
    main()
