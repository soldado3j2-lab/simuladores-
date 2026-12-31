"""
Pruebas de las cuentas de grupo en el navegador: crear grupo, agregar
compañeros con contraseña temporal, entrar cada uno con su usuario, sesión,
entrar sin internet, sincronización, varias PC del mismo grupo, ranking y
panel del profesor.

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
window.COLEGIOS_PRUEBA = window.__colegios || [{nombre: 'Colegio de Prueba', url: %(url)s}];
window.SERVIDOR_2 = window.SERVIDOR_PRUEBA + '2';   // el segundo colegio usa su propia hoja: T2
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
  window.__srv = (p, dos) => { const r = cadena.then(() => atender(p, dos)); cadena = r.catch(() => {}); return r; };
  const atender = async (p, dos) => {
    const antes = await window.__srvLeer(), G = JSON.parse(antes || '{}'), D = G[dos ? 'dos' : 'uno'] = G[dos ? 'dos' : 'uno'] || {T: {}, props: {}, dt: 0};
    const env = {db: memDB(D.T), hash: s => window.sha256(s), azar, ahora: () => Date.now() + D.dt, lock: fn => fn(),
                 prop: k => D.props[k] || null, fijarProp: (k, v) => { D.props[k] = v; }};
    if (!D.props.profe_hash) fijarPassProfe(env, 'profe123');
    const r = JSON.parse(JSON.stringify(crearAPI(env).atender(p)));
    // candado entre computadoras (LockService): si otra guardó mientras tanto, se atiende otra vez con lo nuevo
    if (!await window.__srvGuardar(antes, JSON.stringify(G))) return atender(p, dos);
    return r;
  };
  const fetchReal = window.fetch;
  window.fetch = async (url, op) => {
    const dos = url === window.SERVIDOR_2;
    if (url !== window.SERVIDOR_PRUEBA && !dos) return fetchReal(url, op);
    const p = JSON.parse(op.body); window.__pedidos.push(p.accion + (dos ? '@2' : ''));
    await new Promise(r => setTimeout(r, 5));
    if (window.__sinRed || (dos && window.__sinRed2)) throw new TypeError('Failed to fetch');
    const r = await window.__srv(p, dos);
    return {ok: true, status: 200, json: async () => r, text: async () => JSON.stringify(r)};
  };
  navigator.sendBeacon = (url, body) => { if (url === window.SERVIDOR_PRUEBA && !window.__sinRed) { window.__pedidos.push('beacon'); window.__srv(JSON.parse(body)); } return true; };
})();
""" % {"url": json.dumps(URL), "codigo": CODIGO}

SERVIDOR = {"datos": None}


def guardar_si_nadie_guardo(antes, nuevo):
    if SERVIDOR["datos"] != antes:
        return False
    SERVIDOR["datos"] = nuevo
    return True


class Prueba:
    def __init__(self, browser):
        self.browser, self.contextos = browser, []
        SERVIDOR["datos"] = None
        self.errores = []

    def pc(self, con_servidor=True, dos=False):
        """una computadora nueva (su propio localStorage). dos: la versión web, con los dos colegios"""
        ctx = self.browser.new_context(viewport={"width": 1280, "height": 860})
        ctx.expose_function("__srvLeer", lambda: SERVIDOR["datos"])
        ctx.expose_function("__srvGuardar", guardar_si_nadie_guardo)
        if dos:
            ctx.add_init_script("window.__colegios = [{nombre: 'Uno', url: %s}, {nombre: 'Dos', url: %s}];" % (json.dumps(URL), json.dumps(URL + "2")))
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


def dentro(u):
    """JS: la pestaña tiene la sesión de ese alumno y usa el progreso de su grupo"""
    return f"!!cuenta && cuenta.usuario === '{u}' && SKEY_ACTUAL === 'robomisiones_g_' + cuenta.grupo"


def crear_por_ui(page, codigo, usuario="ana", grupo="Cohetes", nombre="Ana P.", pw="secreto1"):
    page.click("#cuentaChip")
    page.click("#cTabCrear")
    page.fill("#cCodigo", codigo)
    page.fill("#cGrupo", grupo)
    page.fill("#cNombre", nombre)
    page.fill("#cUsuarioN", usuario)
    page.fill("#cPassN", pw)
    page.fill("#cPass2N", pw)
    page.click("#cBtnCrear")


def crear_y_entrar(page, codigo, usuario="ana", grupo="Cohetes", nombre="Ana P."):
    """crea el grupo por la interfaz y cierra el aviso de «grupo creado»"""
    crear_por_ui(page, codigo, usuario, grupo, nombre)
    esperar(page, dentro(usuario), "entró al crear el grupo")
    esperar(page, "/creado/.test(document.getElementById('modalCard').innerText)", "avisa que el grupo se creó")
    page.click("text=Después")


def entrar_por_ui(page, usuario="ana", pw="secreto1"):
    page.click("#cuentaChip")
    page.fill("#cUsuario", usuario)
    page.fill("#cPass", pw)
    page.click("#cBtnEntrar")


def chip(page):
    return page.inner_text("#cuentaChip")


def esperar(page, js, msg, ms=8000):
    try:
        page.wait_for_function(js, timeout=ms)
    except Exception:
        raise AssertionError(msg + " (no se cumplió: " + js + ")")


def si(c, msg):
    if not c:
        raise AssertionError(msg)


def tablas():
    return json.loads(SERVIDOR["datos"])["uno"]["T"]


def grupo_de(usuario):
    return next(a["grupo"] for a in tablas()["Alumnos"] if a["usuario"] == usuario)


def estado_srv(page, usuario):
    """lo que tiene el servidor del grupo de ese alumno (como lo ve el profe)"""
    tp = srv(page, {"accion": "profe.entrar", "pass": "profe123"})["token"]
    return srv(page, {"accion": "profe.grupo", "token": tp, "grupo": grupo_de(usuario)})


def registrar(page, codigo, usuario, grupo, nombre="Ana P.", pw="secreto1"):
    return srv(page, {"accion": "registrar", "codigo": codigo, "grupo": grupo, "nombre": nombre, "usuario": usuario, "pass": pw})


def agregar(page, token, usuario, nombre="Luis M.", temporal="temporal1"):
    return srv(page, {"accion": "agregar", "token": token, "usuario": usuario, "nombre": nombre, "temporal": temporal})


def entrar_con_temporal(page, usuario, temporal="temporal1", nueva="nueva123"):
    entrar_por_ui(page, usuario, temporal)
    esperar(page, "!!document.getElementById('cNueva')", "pide una contraseña propia")
    page.fill("#cNueva", nueva); page.fill("#cNueva2", nueva); page.click("#cBtnCambiar")
    esperar(page, dentro(usuario), usuario + " entra después de elegir su contraseña")


PRUEBAS = []
def prueba(fn):
    PRUEBAS.append(fn)
    return fn


# ============ crear grupo, agregar compañeros, entrar ============
@prueba
def sin_servidor_no_hay_cuentas(t):
    p = t.pestana(t.pc(con_servidor=False))
    if "script.google.com" in (RAIZ / "src" / "js" / "00-servidor.js").read_text(encoding="utf-8"):
        # config/servidor.txt ya trae la URL real de un colegio
        si(p.evaluate("SERVIDOR").startswith("https://script.google.com/"), "SERVIDOR con la URL del colegio")
        return
    si(p.evaluate("SERVIDOR") == "", "SERVIDOR debería estar vacío")
    si(not p.is_visible("#cuentaChip"), "no debería verse el botón de cuenta")


@prueba
def crear_grupo_y_agregar_companeros(t):
    pa = t.pestana(t.pc())
    si(pa.is_visible("#cuentaChip") and "Entrar" in chip(pa), "botón Entrar: " + chip(pa))
    codigo, _ = curso(pa)
    pa.click("#cuentaChip")
    si("Colegio de Prueba" in pa.inner_text("#modalCard"), "muestra el colegio")
    pa.click("text=Cancelar")
    crear_por_ui(pa, codigo, "ana", "Los Cohetes", "Ana P.")
    esperar(pa, dentro("ana"), "entra al crear el grupo")
    si("Ana P." in chip(pa) and "Los Cohetes" in chip(pa), "chip con nombre y grupo: " + chip(pa))
    esperar(pa, "/creado/.test(document.getElementById('modalCard').innerText)", "invita a agregar compañeros")
    pa.click("text=＋ Agregar compañero")
    si(len(pa.input_value("#cCompTemp")) >= 6, "sugiere una contraseña temporal")
    pa.fill("#cCompNombre", "Luis M."); pa.fill("#cCompUsuario", "Luis"); pa.fill("#cCompTemp", "temporal1")
    pa.click("#cBtnAgregar")
    esperar(pa, "!!document.getElementById('cDatoTemp')", "muestra los datos para el compañero")
    si(pa.inner_text("#cDatoUsuario") == "luis" and pa.inner_text("#cDatoTemp") == "temporal1", "usuario y temporal")
    pa.click("text=＋ Agregar otro")
    pa.fill("#cCompNombre", "Sofi R."); pa.fill("#cCompUsuario", "luis"); pa.fill("#cCompTemp", "temporal2")
    pa.click("#cBtnAgregar")
    esperar(pa, "/ya existe/i.test(document.getElementById('cErr').innerText)", "usuario repetido")
    pa.fill("#cCompUsuario", "sofi"); pa.click("#cBtnAgregar")
    esperar(pa, "!!document.getElementById('cDatoTemp')", "agrega a Sofi")
    pa.click("text=Listo")
    txt = pa.inner_text("#modalCard")
    si("Luis M." in txt and "Sofi R." in txt and "3 de 6" in txt, "el menú muestra a los integrantes: " + txt)
    al = {a["usuario"]: a for a in tablas()["Alumnos"]}
    si(al["luis"]["debeCambiar"] is True and al["ana"]["debeCambiar"] is False, "los agregados deben cambiar la clave")
    si(len({a["grupo"] for a in al.values()}) == 1, "los tres en el mismo grupo")
    # Luis entra en otra PC con su usuario y la temporal
    pb = t.pestana(t.pc())
    entrar_por_ui(pb, "luis", "temporal1")
    esperar(pb, "!!document.getElementById('cNueva')", "pide una contraseña propia")
    si(pb.evaluate("cuenta") is None, "todavía no entra")
    pb.fill("#cNueva", "luisClave"); pb.fill("#cNueva2", "luisClave"); pb.click("#cBtnCambiar")
    esperar(pb, dentro("luis"), "luis entra")
    si(pb.evaluate("SKEY_ACTUAL") == pa.evaluate("SKEY_ACTUAL"), "usa el mismo progreso de grupo que ana")
    si("Luis M." in chip(pb) and "Los Cohetes" in chip(pb), "chip de luis: " + chip(pb))
    pb.click("#cuentaChip")
    si(not pb.query_selector("#cAgregar") and not pb.query_selector(".c-quitar"), "luis no creó el grupo: no agrega ni quita")
    si("Ana P. creó el grupo" in pb.inner_text("#modalCard"), "dice quién creó el grupo")


@prueba
def crear_grupo_errores(t):
    p = t.pestana(t.pc())
    codigo, _ = curso(p)
    crear_por_ui(p, "NOEXISTE")
    esperar(p, "/código/i.test(document.getElementById('cErr').innerText)", "mensaje de código inválido")
    p.fill("#cCodigo", codigo); p.fill("#cNombre", "")
    p.click("#cBtnCrear")
    esperar(p, "/llena/i.test(document.getElementById('cErr').innerText)", "pide tu nombre")
    p.fill("#cNombre", "Ana P.")
    p.fill("#cPass2N", "otra123")
    p.click("#cBtnCrear")
    esperar(p, "/no coinciden/i.test(document.getElementById('cErr').innerText)", "contraseñas distintas")
    p.evaluate("window.__sinRed = true"); p.fill("#cPass2N", "secreto1"); p.click("#cBtnCrear")
    esperar(p, "/internet/i.test(document.getElementById('cErr').innerText)", "crear grupo necesita internet")


@prueba
def recargar_conserva_sesion_otra_pestana_no(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p); crear_y_entrar(p, codigo)
    p.reload(); p.wait_for_function("typeof renderCourses === 'function'")
    esperar(p, dentro("ana") + " && document.getElementById('cuentaChip').innerText.includes('Cohetes')", "sigue dentro al recargar")
    p2 = t.pestana(ctx)
    si(p2.evaluate("SKEY_ACTUAL") == "robomisiones_v1" and "Entrar" in chip(p2), "otra pestaña empieza como invitado")


@prueba
def entrar_y_contrasena_mala(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p)
    registrar(p, codigo, "beto", "Rayos", "Beto R.")
    entrar_por_ui(p, "beto", "malmal")
    esperar(p, "/incorrect/i.test(document.getElementById('cErr').innerText)", "mensaje de contraseña mala")
    p.fill("#cPass", "secreto1"); p.click("#cBtnEntrar")
    esperar(p, dentro("beto"), "entra con la buena")


@prueba
def entrar_sin_internet(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p)
    registrar(p, codigo, "beto", "Rayos")
    crear_y_entrar(p, codigo)
    p2 = t.pestana(ctx)       # otra pestaña de la misma PC, sin internet
    p2.evaluate("window.__sinRed = true")
    entrar_por_ui(p2, "ana", "malmal")
    esperar(p2, "/incorrect/i.test(document.getElementById('cErr').innerText)", "sin internet, contraseña mala no entra")
    p2.fill("#cUsuario", "beto"); p2.fill("#cPass", "secreto1"); p2.click("#cBtnEntrar")
    esperar(p2, "/internet/i.test(document.getElementById('cErr').innerText)", "beto nunca entró en esta PC: necesita internet")
    p2.fill("#cUsuario", "ana"); p2.fill("#cPass", "secreto1"); p2.click("#cBtnEntrar")
    esperar(p2, dentro("ana"), "ana entra sin internet")
    si("📴" in chip(p2), "indicador sin conexión: " + chip(p2))


@prueba
def pasar_progreso_de_invitado(t):
    ctx = t.pc(); p = t.pestana(ctx)
    codigo, _ = curso(p)
    p.evaluate("store.done = {m1: true, m2: true}; save()")
    crear_por_ui(p, codigo)
    esperar(p, "/2 misiones/.test(document.getElementById('modalCard').innerText)", "pregunta si pasa las 2 misiones")
    si("Cohetes" in p.inner_text("#modalCard"), "nombra al grupo")
    p.click("#cImportarSi")
    esperar(p, "store.done.m1 && store.done.m2", "el progreso pasó al grupo")
    si(p.evaluate("JSON.parse(localStorage.getItem('robomisiones_v1')).done.m1"), "el invitado no se borra")
    esperar(p, "!cuenta.pendiente", "se sube")
    si(estado_srv(p, "ana")["estado"]["done"].get("m2"), "el servidor tiene m2")
    # botón visible «Cerrar sesión» (pedido del profesor)
    p.evaluate("closeModal()")
    si(p.is_visible("#salirChip"), "se ve «Cerrar sesión»")
    p.click("#salirChip"); p.click("#modalCard .big")
    esperar(p, "!cuenta && /Entrar/.test(document.getElementById('cuentaChip').innerText)", "cerró la sesión")
    si(not p.is_visible("#salirChip"), "sin sesión no se ve «Cerrar sesión»")
    entrar_por_ui(p)
    esperar(p, dentro("ana"), "vuelve a entrar")
    p.wait_for_timeout(200)
    si(not p.is_visible("#cImportarSi"), "no vuelve a preguntar")


# ============ mezcla y sincronización ============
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
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    esperar(p, "!cuenta.pendiente", "no hay pendiente")
    p.evaluate("store.done.m3 = true; save()")
    si(p.evaluate("cuenta.pendiente") and "⏳" in chip(p), "pendiente: " + chip(p))
    p.evaluate("sincronizar()")
    esperar(p, "!cuenta.pendiente && document.getElementById('cuentaChip').innerText.includes('☁️')", "subió")
    si(estado_srv(p, "ana")["estado"]["done"].get("m3"), "el servidor tiene m3")
    si("teacher" not in estado_srv(p, "ana")["estado"], "teacher no se sube")


@prueba
def sin_red_queda_pendiente(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    esperar(p, "!cuenta.pendiente", "entró")
    p.evaluate("window.__sinRed = true; store.done.m4 = true; save(); sincronizar()")
    esperar(p, "document.getElementById('cuentaChip').innerText.includes('📴')", "indicador sin conexión")
    si(p.evaluate("cuenta.pendiente"), "sigue pendiente")
    si(not (estado_srv(p, "ana")["estado"] or {}).get("done", {}).get("m4"), "el servidor todavía no lo tiene")
    p.evaluate("window.__sinRed = false; sincronizar()")
    esperar(p, "!cuenta.pendiente", "sube cuando vuelve la red")
    si(estado_srv(p, "ana")["estado"]["done"].get("m4"), "ahora sí lo tiene")


@prueba
def dos_computadoras_se_mezclan(t):
    pa = t.pestana(t.pc()); codigo, _ = curso(pa); crear_y_entrar(pa, codigo)
    esperar(pa, "!cuenta.pendiente", "ana en la PC A")
    pb = t.pestana(t.pc()); entrar_por_ui(pb)
    esperar(pb, dentro("ana") + " && !cuenta.pendiente", "ana en la PC B")
    pa.evaluate("store.done.m1 = true; store.code.c1 = [['A'], []]; save(); sincronizar()")
    esperar(pa, "!cuenta.pendiente", "A sube")
    pb.evaluate("store.done.m2 = true; save(); sincronizar()")
    esperar(pb, "!cuenta.pendiente && store.done.m1", "B recibe lo de A al mezclar")
    d = estado_srv(pb, "ana")["estado"]
    si(d["done"].get("m1") and d["done"].get("m2") and d["code"].get("c1") == [["A"], []], "el servidor tiene todo: %r" % d)


@prueba
def lo_ganado_mientras_sube_no_espera(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    esperar(p, "!cuenta.pendiente && !sincEnCurso", "entró")
    p.evaluate("store.done.m1 = true; save(); sincronizar(); store.done.m2 = true; save(); sincronizar()")   # la segunda llega con la primera en camino
    esperar(p, "!cuenta.pendiente", "sube lo segundo sin esperar los 20 segundos")
    d = estado_srv(p, "ana")["estado"]["done"]; si(d.get("m1") and d.get("m2"), "el servidor tiene las dos: %r" % d)


@prueba
def sesion_vencida_pide_contrasena(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    esperar(p, "!cuenta.pendiente", "entró")
    datos = json.loads(SERVIDOR["datos"]); datos["uno"]["T"]["Sesiones"] = []; SERVIDOR["datos"] = json.dumps(datos)
    p.evaluate("store.done.m5 = true; save(); sincronizar()")
    esperar(p, "document.getElementById('cuentaChip').innerText.includes('🔑')", "pide volver a entrar")
    si(p.evaluate("store.done.m5 && cuenta.pendiente"), "no se pierde nada")
    p.click("#cuentaChip")
    p.fill("#cPass", "secreto1"); p.click("#cBtnEntrar")
    esperar(p, "!cuenta.pendiente", "sube después de volver a entrar")
    si(estado_srv(p, "ana")["estado"]["done"].get("m5"), "el servidor tiene m5")


@prueba
def ganar_sube_enseguida(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    esperar(p, "!cuenta.pendiente", "entró")
    p.evaluate("GAME='robo'; openLevel(LEVELS[0], 0); closeModal(); startGame(); finishLevel('¡Bien!')")
    esperar(p, "!cuenta.pendiente", "subió al ganar")
    si(estado_srv(p, "ana")["estado"]["done"].get("p1"), "el servidor tiene p1")
    tp = srv(p, {"accion": "profe.entrar", "pass": "profe123"})["token"]
    fila = srv(p, {"accion": "profe.grupos", "token": tp, "curso": codigo})["grupos"][0]
    si(fila["resumen"].get("robo") == 1 and fila["puntos"] == 1, "resumen y puntos: %r" % fila)

# ============ contraseña temporal del profe y salir ============
@prueba
def contrasena_temporal_obliga_a_cambiar(t):
    p = t.pestana(t.pc()); codigo, tp = curso(p)
    registrar(p, codigo, "beto", "Rayos")
    tmp = srv(p, {"accion": "profe.resetPass", "token": tp, "usuario": "beto"})["temporal"]
    entrar_por_ui(p, "beto", tmp)
    esperar(p, "!!document.getElementById('cNueva')", "pide una contraseña nueva")
    si(p.evaluate("SKEY_ACTUAL") == "robomisiones_v1", "todavía no entra")
    p.fill("#cNueva", "nueva123"); p.fill("#cNueva2", "nueva12x"); p.click("#cBtnCambiar")
    esperar(p, "/no coinciden/i.test(document.getElementById('cErr').innerText)", "deben coincidir")
    p.fill("#cNueva2", "nueva123"); p.click("#cBtnCambiar")
    esperar(p, dentro("beto"), "entra después de cambiarla")
    si(srv(p, {"accion": "entrar", "usuario": "beto", "pass": "nueva123"})["ok"], "la nueva sirve en el servidor")
    v = p.evaluate("(() => { const c = leerCuentas().beto; return hashPass(c.salLocal, 'nueva123') === c.verificador; })()")
    si(v, "el verificador local es de la contraseña nueva")


@prueba
def salir_sube_y_vuelve_a_invitado(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p)
    p.evaluate("store.done = {m1: true}; save()")
    crear_por_ui(p, codigo); esperar(p, "!!document.getElementById('cImportarSi')", "pregunta")
    p.click("text=No, gracias")
    esperar(p, dentro("ana") + " && !cuenta.pendiente", "entró sin pasar el progreso")
    si(not p.evaluate("store.done.m1"), "no pasó el progreso de invitado")
    clave = p.evaluate("SKEY_ACTUAL")
    p.evaluate("store.done.m6 = true; save()")
    p.click("#cuentaChip"); p.click("text=Salir de la cuenta")
    esperar(p, "SKEY_ACTUAL === 'robomisiones_v1' && cuenta === null", "vuelve a invitado")
    si(p.evaluate("store.done.m1 && !store.done.m6"), "el invitado tiene su progreso de siempre")
    si(estado_srv(p, "ana")["estado"]["done"].get("m6"), "subió lo pendiente antes de salir")
    si(p.evaluate(f"JSON.parse(localStorage.getItem('{clave}')).done.m6"), "el progreso local del grupo queda")
    si("Entrar" in chip(p), "el chip dice Entrar")

# ============ varios integrantes del mismo grupo ============
@prueba
def integrantes_comparten_progreso(t):
    pa = t.pestana(t.pc()); codigo, _ = curso(pa); crear_y_entrar(pa, codigo)
    esperar(pa, "!cuenta.pendiente", "ana entra en la PC A")
    si(agregar(pa, pa.evaluate("cuenta.token"), "luis")["ok"], "ana agrega a luis")
    pb = t.pestana(t.pc()); entrar_con_temporal(pb, "luis")
    esperar(pb, "!cuenta.pendiente && !sincEnCurso", "luis en la PC B")
    pb.wait_for_timeout(1700)       # pasa la subida automática del arranque
    esperar(pb, "!cuenta.pendiente && !sincEnCurso", "B quieta")
    pa.evaluate("GAME='robo'; openLevel(LEVELS[0], 0); closeModal(); startGame(); finishLevel('¡Bien!')")
    esperar(pa, "!cuenta.pendiente && !sincEnCurso", "ana gana y sube")
    si(not pb.evaluate("store.done.p1"), "B todavía no lo tiene")
    pb.evaluate("ultimaBajada = 0; GAME='robo'; renderMap(); show('map')")
    esperar(pb, "store.done.p1 === true", "al abrir el mapa, luis trae la misión que ganó ana")
    # en la misma PC: ana sale y entra luis; ve el mismo progreso
    pa.evaluate("stopGame(); closeModal(); cerrarSesion()")
    esperar(pa, "cuenta === null", "ana salió")
    entrar_por_ui(pa, "luis", "nueva123")
    esperar(pa, dentro("luis") + " && store.done.p1 === true", "luis entra en la PC A y ve el progreso del grupo")
    si(len(tablas()["Progreso"]) == 1, "una sola fila de progreso para el grupo")


@prueba
def avatar_de_cada_integrante(t):
    pa = t.pestana(t.pc()); codigo, _ = curso(pa); crear_y_entrar(pa, codigo)
    esperar(pa, "!cuenta.pendiente", "ana entra en la PC A")
    si(agregar(pa, pa.evaluate("cuenta.token"), "luis")["ok"], "ana agrega a luis")
    pb = t.pestana(t.pc()); entrar_con_temporal(pb, "luis")
    pb.wait_for_timeout(1700)
    esperar(pb, "!cuenta.pendiente && !sincEnCurso", "luis en la PC B")
    si(pa.evaluate("document.getElementById('btnMiRobot').textContent.includes('avatar')"), "el botón dice «Mi avatar» con cuenta")
    # cada uno arma su avatar en su PC (por la ventana, como un alumno)
    pa.evaluate("abrirAvatar(); document.querySelector('#modalCard [data-p=exploradora]').click(); closeModal(); sincronizar()")
    pb.evaluate("abrirAvatar(); document.querySelector('#modalCard [data-p=astronauta]').click(); closeModal(); sincronizar()")
    esperar(pa, "!cuenta.pendiente && !sincEnCurso", "A sube su avatar")
    esperar(pb, "!cuenta.pendiente && !sincEnCurso", "B sube su avatar")
    pa.evaluate("ultimaBajada = 0; traerDelGrupo()")
    esperar(pa, "store.looks && store.looks.luis && store.looks.luis.pj === 'astronauta'", "A trae el avatar de luis")
    si(pa.evaluate("look().pj") == "exploradora", "el avatar de ana no se pisó con el de luis")
    si(pa.evaluate("pjElegido({i:0})") == "pj_exploradora", "ana juega con su personaje")
    si(pa.evaluate("pjElegido({i:1})") is None, "sin elegir jugador 2, el 2 es el robot de siempre")
    pa.click("#cuentaChip")
    si(pa.locator("#modalCard .c-miembros .av-retrato").count() == 2, "la lista del grupo muestra el avatar de cada uno")
    pa.click("#modalCard [data-j2=luis]")
    esperar(pa, "jugador2() === 'luis'", "ana elige a luis como jugador 2")
    si(pa.evaluate("pjElegido({i:1})") == "pj_astronauta", "el jugador 2 usa el avatar de luis")
    # datos raros de otra PC: no se usan
    pa.evaluate("store.looks.luis = {pj:'<img onerror=alert(1)>', color:'x', marco:'\"><b>', insignia:'nada', acc:[1]}")
    si(pa.evaluate("JSON.stringify([lookDe(1).pj, lookDe(1).marco, lookDe(1).insignia])") == '["robot","papel","aprendiz"]', "un avatar inválido vuelve a los valores de siempre")


@prueba
def quitar_companero_desde_el_menu(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    tk = p.evaluate("cuenta.token")
    agregar(p, tk, "luis"); agregar(p, tk, "sofi", "Sofi R.")
    p.evaluate("ultimaBajada = 0; traerDelGrupo()")
    esperar(p, "cuenta.integrantes.length === 3", "trae a los integrantes nuevos")
    p.click("#cuentaChip")
    si(p.locator(".c-quitar").count() == 2, "puede quitar a los otros dos, no a sí misma")
    p.click(".c-quitar[data-u=luis]")
    esperar(p, "/Luis M\\./.test(document.getElementById('modalCard').innerText)", "pide confirmar con el nombre")
    p.click("#cQuitarSi")
    esperar(p, "!!document.getElementById('cAgregar') && !/Luis M\\./.test(document.getElementById('modalCard').innerText)", "vuelve al menú sin luis")
    si([a["usuario"] for a in tablas()["Alumnos"]] == ["ana", "sofi"], "luis se borró del servidor")
    si(not srv(p, {"accion": "entrar", "usuario": "luis", "pass": "temporal1"})["ok"], "luis ya no entra")


@prueba
def ya_no_hay_jugador_2(t):
    p = t.pestana(t.pc()); codigo, _ = curso(p); crear_y_entrar(p, codigo)
    p.evaluate("GAME='robo'; const i = LEVELS.findIndex(l => l.id === 'pc'); openLevel(LEVELS[i], i); closeModal()")
    si(not p.query_selector("#cParejaBtn"), "en una misión de 2 jugadores no aparece «Entrar como jugador 2»: es el mismo grupo")


# ============ ranking para los grupos ============
@prueba
def ranking_de_grupos(t):
    p = t.pestana(t.pc()); codigo, tp = curso(p)
    p.evaluate("GAME='robo'; renderMap(); show('map')")
    si(not p.is_visible("#btnRanking"), "invitado: sin ranking")
    p.evaluate("show('home')")
    for u, g, pts in [("cata", "Cohetes", 6), ("dani", "Rayos", 4), ("eli", "Abejas", 9)]:
        tk = registrar(p, codigo, u, g, u.capitalize() + " A.")["token"]
        agregar(p, tk, u + "2", u.capitalize() + " B.")
        srv(p, {"accion": "subir", "token": tk, "estado": {"done": {}}, "resumen": {"puntos": pts}, "base": 0})
    entrar_por_ui(p, "dani"); esperar(p, dentro("dani") + " && !cuenta.pendiente && !sincEnCurso", "dani entró y terminó de subir")
    p.wait_for_timeout(100)
    # un nombre con HTML metido a mano en la hoja no debe ejecutarse
    d = json.loads(SERVIDOR["datos"])
    for a in d["uno"]["T"]["Alumnos"]:
        if a["usuario"] == "cata":
            a["nombre"] = "<img src=x onerror=window.__xss=1>"
    SERVIDOR["datos"] = json.dumps(d)
    p.evaluate("GAME='robo'; renderMap(); show('map')")
    si(p.is_visible("#btnRanking"), "con sesión: botón ranking")
    p.click("#btnRanking")
    esperar(p, "/Cohetes/.test(document.getElementById('modalCard').innerText)", "muestra el ranking")
    txt = p.inner_text("#modalCard")
    si(txt.index("Abejas") < txt.index("Cohetes") < txt.index("Rayos"), "ordenado por puntos: " + txt)
    si("Dani A." in txt and "Dani B." in txt, "muestra los integrantes")
    si(p.evaluate("!!document.querySelector('#modalCard .rk-mio')") and "Rayos" in p.inner_text("#modalCard .rk-mio"), "marca mi grupo")
    si("<img" in txt and p.evaluate("!document.querySelector('#modalCard img') && !window.__xss"), "los nombres van escapados")
    p.evaluate("closeModal(); window.__sinRed = true")
    p.click("#btnRanking")
    esperar(p, "/internet/i.test(document.getElementById('modalCard').innerText)", "sin internet avisa")

# ============ panel del profesor ============
def panel(p, pw="profe123"):
    p.click("#btnPanel")
    p.fill("#ppPass", pw); p.click("#ppBtn")


def con_grupos(t):
    """PC con un curso 8.º A y dos grupos: Cohetes (ana y luis, con progreso) y Rayos (beto). Devuelve página, código, token de profe e ids"""
    p = t.pestana(t.pc()); codigo, tp = curso(p)
    ra = registrar(p, codigo, "ana", "Cohetes", "Ana P.")
    agregar(p, ra["token"], "luis", "Luis M.")
    rb = registrar(p, codigo, "beto", "Rayos", "Beto R.")
    estado = p.evaluate("({done: {m1: true, m2: true, m3: true}, code: {c1: [[{id: 's1', x: 0, y: 0, blocks: [B('tecla', {key: 'ArrowRight'}), B('mover', {n: 7})].map(buildSpec)}], []]}, v: 3})")
    srv(p, {"accion": "subir", "token": ra["token"], "estado": estado, "resumen": {"robo": 3, "puntos": 5}, "base": 0})
    return p, codigo, tp, ra["perfil"]["grupo"], rb["perfil"]["grupo"]


def abrir_curso(p, codigo, g):
    panel(p); esperar(p, "!!document.querySelector('.p-curso')", "panel abierto")
    p.click(f".p-curso[data-codigo='{codigo}']")
    esperar(p, f"!!document.querySelector('tr[data-g={g}]')", "tabla de grupos")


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
    r = registrar(p, codigo, "zoe", "Zetas")
    si(not r["ok"] and "cerrado" in r["error"], "curso cerrado no registra: %r" % r)
    p.reload(); p.wait_for_function("typeof renderCourses === 'function'")
    p.click("#btnPanel")
    esperar(p, "document.getElementById('panel').classList.contains('active')", "la sesión de profe sigue al recargar (sin pedir contraseña)")


@prueba
def panel_tabla_de_grupos(t):
    p, codigo, _, ga, gb = con_grupos(t)
    panel(p); esperar(p, "!!document.querySelector('.p-curso')", "panel abierto")
    si("2 grupos · 3 alumnos" in p.inner_text(f".p-curso[data-codigo='{codigo}']"), "el curso cuenta grupos y alumnos")
    p.click(f".p-curso[data-codigo='{codigo}']")
    esperar(p, f"!!document.querySelector('tr[data-g={ga}]')", "tabla de grupos")
    fila = p.inner_text(f"tr[data-g={ga}]")
    total = p.evaluate("GAMES.robo.levels.filter(l=>!l.revancha).length")
    si("Cohetes" in fila and "Ana P." in fila and "Luis M." in fila and "luis" in fila, "grupo, integrantes y usuarios: %r" % fila)
    si("clave temporal" in fila, "marca a luis con clave temporal: %r" % fila)
    si(f"3/{total}" in fila and "\t5\t" in fila, "misiones por juego y puntos: %r" % fila)
    si(p.is_visible(f"tr[data-g={gb}]"), "Rayos también")
    p.click("#pTabRanking")
    esperar(p, "/Cohetes/.test(document.getElementById('pContenido').innerText) && /Ana P\\./.test(document.getElementById('pContenido').innerText)", "el ranking muestra los grupos con integrantes")
    txt = p.inner_text("#pContenido")
    si(txt.index("Cohetes") < txt.index("Rayos"), "Cohetes (5) va antes que Rayos (0)")


@prueba
def panel_monedas(t):
    p, codigo, tp, ga, gb = con_grupos(t)
    r = srv(p, {"accion": "entrar", "usuario": "ana", "pass": "secreto1"})
    base = srv(p, {"accion": "bajar", "token": r["token"]}).get("actualizado", 0)
    x = srv(p, {"accion": "subir", "token": r["token"], "estado": {"done": {"dpr": True, "dcu": True}, "v": 3}, "resumen": {"robo": 2, "puntos": 10, "desafios": ["dpr", "dcu"]}, "base": base})
    si(x.get("ok"), "subir: %r" % x)
    abrir_curso(p, codigo, ga)
    p.click("#pTabMonedas")
    esperar(p, "document.querySelectorAll('.p-mon').length === 2", "dos monedas ganadas")
    si("Te faltan por entregar: 2" in p.inner_text("#pContenido"), "cuenta las pendientes")
    p.click(".p-mon[data-d=dpr]")
    esperar(p, "!!document.querySelector('.p-mon.ok[data-d=dpr]')", "queda entregada")
    si("Te faltan por entregar: 1" in p.inner_text("#pContenido"), "una pendiente")
    p.screenshot(path="/tmp/claude-0/s/620334738545/scratchpad/desafios/panel_monedas.png")


@prueba
def panel_caidas(t):
    p, codigo, tp, ga, gb = con_grupos(t)
    r = srv(p, {"accion": "entrar", "usuario": "ana", "pass": "secreto1"})
    base = srv(p, {"accion": "bajar", "token": r["token"]}).get("actualizado", 0)
    x = srv(p, {"accion": "subir", "token": r["token"], "estado": {"done": {"p1": True}, "caidas": {"p1": 4, "p2": 7, "x<b>": 2}, "v": 3}, "resumen": {"robo": 1, "puntos": 1, "caidas": 11}, "base": base})
    si(x.get("ok"), "subir: %r" % x)
    abrir_curso(p, codigo, ga)
    fila = p.inner_text(f"tr[data-g={ga}]")
    si("11" in fila and "por nivel" in fila, "columna de caídas en la tabla: %r" % fila)
    p.click(f"tr[data-g={ga}] .p-ver-caidas")
    esperar(p, "!!document.querySelector('.p-caidas')", "muestra las caídas por nivel")
    txt = p.inner_text(".p-caidas")
    si("total 11" in txt, "total: %r" % txt)
    filas = p.evaluate("[...document.querySelectorAll('.p-caidas tbody tr')].map(r => r.innerText)")
    si(len(filas) == 2 and "4" in filas[0] and "completado" in filas[0] and "7" in filas[1] and "todavía" in filas[1], "filas: %r" % filas)
    si(not p.query_selector(".p-caidas b"), "no dibuja HTML que venga del servidor")
    # en el juego: cuenta mientras no completa el nivel y no después
    n = p.evaluate("""() => { GAME = 'robo'; const L = GAMES.robo.levels, i = L.findIndex(l => l.id === 'p2'); openLevel(L[i], i); store.caidas = {}; delete store.done.p2;
      won = false; const pl = players[0]; pl.inv = 0; killPlayer(pl, 'pinchos'); pl.inv = 0; killPlayer(pl, 'pinchos'); const a = store.caidas.p2;
      store.done.p2 = true; pl.inv = 0; killPlayer(pl, 'pinchos'); return [a, store.caidas.p2]; }""")
    si(n == [2, 2], "cuenta en el juego: %r" % n)
    si(p.evaluate("mezclar({caidas:{p1:3}},{caidas:{p1:5,p2:1}}).caidas") == {"p1": 5, "p2": 1}, "al mezclar queda la cuenta más alta")
    si(p.evaluate("(store.caidas = {p1: 2, p2: 3}, calcResumen().caidas)") == 5, "el resumen lleva el total")


@prueba
def panel_agregar_alumno(t):
    p, codigo, tp, ga, gb = con_grupos(t)
    abrir_curso(p, codigo, ga)
    p.click(f"tr[data-g={gb}] .p-al-agregar")
    p.fill("#pAgNombre", "Mia R."); p.fill("#pAgUsuario", "luis"); p.click("#pConfirmar")
    esperar(p, "/existe/i.test(document.getElementById('cErr').innerText)", "no repite usuario")
    p.fill("#pAgUsuario", "Mia"); p.click("#pConfirmar")
    esperar(p, "!!document.getElementById('pTemporal')", "muestra la contraseña temporal")
    tmp = p.inner_text("#pTemporal").strip()
    e = srv(p, {"accion": "entrar", "usuario": "mia", "pass": tmp})
    si(e["ok"] and e["debeCambiar"] and e["perfil"]["grupo"] == gb, "mia entra al grupo Rayos: %r" % e)
    p.click("text=Listo")
    esperar(p, f"!!document.querySelector('tr[data-g={gb}] li[data-u=mia]')", "aparece en la tabla")


@prueba
def panel_editar_grupo_y_alumno(t):
    p, codigo, _, ga, gb = con_grupos(t)
    abrir_curso(p, codigo, ga)
    p.click(f"tr[data-g={ga}] .p-editar")
    p.fill("#pEqNombre", "Rayos"); p.click("#pConfirmar")
    esperar(p, "/nombre/i.test(document.getElementById('cErr').innerText)", "no deja repetir el nombre de otro grupo")
    p.fill("#pEqNombre", "Cometas"); p.click("#pConfirmar")
    esperar(p, f"!!document.querySelector('tr[data-g={ga}]') && /Cometas/.test(document.querySelector('tr[data-g={ga}]').innerText)", "renombrado")
    p.click(f"tr[data-g={ga}] li[data-u=luis] .p-al-editar")
    si(p.input_value("#pAlNombre") == "Luis M.", "trae el nombre")
    p.fill("#pAlNombre", "Luis Q."); p.click("#pConfirmar")
    esperar(p, f"!!document.querySelector('tr[data-g={ga}]') && /Luis Q\\./.test(document.querySelector('tr[data-g={ga}]').innerText)", "alumno editado")


@prueba
def panel_descargar_notas(t):
    p, codigo, _, ga, gb = con_grupos(t)
    abrir_curso(p, codigo, ga)
    si(p.is_visible("#pExportar"), "botón «Descargar notas»")
    with p.expect_download() as d:
        p.click("#pExportar")
    csv = open(d.value.path(), encoding="utf-8-sig").read().splitlines()
    si(csv[0].startswith("Grupo;Alumno;Usuario"), "encabezados: %r" % csv[0])
    filas = {f.split(";")[2]: f.split(";") for f in csv[1:]}
    si(set(filas) == {"ana", "luis", "beto"}, "una fila por alumno: %r" % list(filas))
    si(filas["ana"][0] == "Cohetes" and filas["ana"][3] == "3", "misiones del grupo: %r" % filas["ana"])
    x = p.evaluate("notasCSV([{nombre: '=HYPERLINK(1)', puntos: 0, resumen: {}, integrantes: [{nombre: 'A; \"b\"', usuario: 'u'}]}])")
    si("'=HYPERLINK" in x and '"A; ""b"""' in x, "sin fórmulas y con comillas: %r" % x[-80:])


@prueba
def panel_cumplimiento(t):
    p, codigo, _, ga, gb = con_grupos(t)
    ids = p.evaluate("(() => { const L = GAMES.robo.levels; return L.slice(0, 2).map(l => l.id); })()")
    tk = srv(p, {"accion": "entrar", "usuario": "ana", "pass": "secreto1"})
    srv(p, {"accion": "subir", "token": tk["token"], "estado": tk["estado"], "resumen": {"robo": 2, "hechas": ids, "taller": {"mis": 1, "de": 15, "hechas": ["parar"]}}, "base": tk["actualizado"]})
    malo = "<img src=x onerror=window.__xss=1>"
    r = srv(p, {"accion": "subirJuego", "token": tk["token"], "juego": "kipu", "estado": {"est": {}}, "base": 0,
                "resumen": {"hechas": ["c1", "c2", "c2_3", malo], "extra": [["Estrellas" + malo, malo], None, 5]}})
    si(r["ok"], "sube kipu: %r" % r)
    abrir_curso(p, codigo, ga); p.click("#pTabCumple"); esperar(p, "!!document.querySelector('.p-cumple')", "tabla de cumplimiento")
    fila = lambda g: p.eval_on_selector_all(f".p-cumple tr[data-g={g}] td", "l => l.slice(1).map(x => x.innerText.trim())")
    si(fila(ga)[0].startswith("2/"), "Code Island por partes: %r" % fila(ga)); si(set(fila(gb)) == {"—"}, "quien no ha entrado sale con raya: %r" % fila(gb))
    p.click(".p-cumple th [data-p='0']"); f = fila(ga); si(f[:3] == ["✓", "✓", "✗"], "una por una: %r" % f[:4]); si("1 de 2" in p.inner_text(".p-cumple tfoot"), "cuántos cumplen")
    p.select_option("#pcApp", "kipu"); si(fila(ga)[0] == "2/7", "Kipu por provincias: %r" % fila(ga)); p.select_option("#pcParte", index=1)
    f = fila(ga); si(f[1] == "✓" and f[2].split() == ["✓", "experto"] and f[3] == "✗", "Kipu dice en qué dificultad: %r" % f)
    pid = p.evaluate("CATALOGO.fabrica.partes[0][1][0][1]")
    srv(p, {"accion": "subirJuego", "token": tk["token"], "juego": "fabrica", "estado": {"v": 1}, "base": 0, "resumen": {"hechas": [pid], "pistas": [[pid, 1798700000000, 1], [malo, 5, 0], "x", None]}})
    p.click("#pTabEquipos"); esperar(p, "!!document.querySelector('.p-pistas.nuevas')", "aviso de pistas"); av = p.inner_text(".p-pistas")
    si("2 pistas nuevas" in av and "Cohetes" in av and "Zona 1" in av, "el aviso dice quién y cuál: %r" % av); p.click("#pPistasVistas")
    esperar(p, "!!document.querySelector('.p-pistas') && !document.querySelector('.p-pistas.nuevas')", "ya vistas")
    p.click("#pTabCumple"); esperar(p, "!!document.querySelector('.p-cumple')", "vuelve a cumplimiento"); p.select_option("#pcApp", "fabrica"); p.select_option("#pcParte", index=1)
    f = fila(ga); si("✓" in f[0] and "💡" in f[0] and "💡" not in f[1], "marca la pista en el ejercicio: %r" % f)
    p.select_option("#pcApp", "kipu"); p.select_option("#pcParte", index=1)
    csv = p.evaluate("(async () => cumpleCSV((await pLlamar('profe.grupos', {curso: pCurso})).grupos))()")
    si("Cohetes;Luis M.;luis;no cumplió;cumplió;cumplió en experto;no cumplió" in csv and "Rayos;Beto R.;beto;;" in csv, "Excel: %r" % csv[:400])
    for app in ("granja", "fabrica", "equipos", "taller"):
        p.select_option("#pcApp", app); si(p.locator(".p-cumple th").count() > 9, app + " tiene sus partes")
    si(fila(ga)[0] == "1/15", "misiones del Taller: %r" % fila(ga)[:2])
    p.wait_for_timeout(100); si(not p.evaluate("window.__xss"), "lo que manda un alumno no corre en el panel")


@prueba
def permiso_solo_en_la_pestana(t):
    ctx = t.pc(); p = t.pestana(ctx); codigo, _ = curso(p); registrar(p, codigo, "ana", "Cohetes")
    p.click("#cuentaChip"); p.fill("#cUsuario", "ana"); p.fill("#cPass", "secreto1"); p.click("#cBtnEntrar"); esperar(p, "!!cuenta && !!cuenta.token", "entra")
    tk = p.evaluate("cuenta.token"); si(tk not in p.evaluate("JSON.stringify(localStorage)"), "el permiso no queda en la PC")
    p.reload(); esperar(p, "!!cuenta && !!cuenta.token", "al recargar sigue adentro")
    p.evaluate("cerrarSesion()"); esperar(p, "!cuenta", "sale"); p.wait_for_timeout(200)
    r = srv(p, {"accion": "bajar", "token": tk}); si(r.get("codigo") == "sesion", "al salir, el permiso deja de servir: %r" % r)


@prueba
def panel_reset_ver_quitar_mover_borrar(t):
    p, codigo, tp, ga, gb = con_grupos(t)
    otro = srv(p, {"accion": "profe.crearCurso", "token": tp, "nombre": "8.º B"})["codigo"]
    abrir_curso(p, codigo, ga)
    p.click(f"tr[data-g={ga}] .p-ver")
    esperar(p, "!!document.querySelector('#pVerProg .stack')", "muestra los bloques del grupo")
    si("7" in p.evaluate("[...document.querySelectorAll('#pVerProg input')].map(i => i.value).join(',')"), "mover 7")
    si(p.evaluate("[...document.querySelectorAll('#pVerProg input, #pVerProg select')].every(i => i.disabled)"), "solo lectura")
    p.evaluate("closeModal()")
    p.click(f"tr[data-g={gb}] li[data-u=beto] .p-reset"); p.click("#pConfirmar")
    esperar(p, "!!document.getElementById('pTemporal')", "muestra la contraseña temporal")
    tmp = p.inner_text("#pTemporal").strip()
    e = srv(p, {"accion": "entrar", "usuario": "beto", "pass": tmp})
    si(e["ok"] and e["debeCambiar"], "la temporal sirve y obliga a cambiar: %r" % e)
    p.click("text=Listo")
    esperar(p, f"!!document.querySelector('tr[data-g={ga}] li[data-u=luis]')", "tabla de nuevo")
    p.click(f"tr[data-g={ga}] li[data-u=luis] .p-al-quitar"); p.click("#pConfirmar")
    esperar(p, f"!!document.querySelector('tr[data-g={ga}]') && !document.querySelector('tr[data-g={ga}] li[data-u=luis]')", "luis salió del grupo")
    p.click(f"tr[data-g={ga}] li[data-u=ana] .p-al-quitar"); p.click("#pConfirmar")
    esperar(p, "/único/i.test(document.getElementById('cErr').innerText)", "no deja el grupo vacío")
    p.evaluate("closeModal()")
    p.select_option(f"tr[data-g={gb}] .p-mover", otro); p.click("#pConfirmar")
    esperar(p, f"!document.querySelector('tr[data-g={gb}]')", "Rayos se fue a otro curso")
    si(len(srv(p, {"accion": "profe.grupos", "token": tp, "curso": otro})["grupos"]) == 1, "está en 8.º B")
    p.click(f"tr[data-g={ga}] .p-borrar")
    esperar(p, "/Cohetes/.test(document.getElementById('modalCard').innerText)", "pide confirmar con el nombre del grupo")
    p.click("#pConfirmar")
    esperar(p, f"!document.querySelector('tr[data-g={ga}]')", "grupo borrado")
    si(not srv(p, {"accion": "entrar", "usuario": "ana", "pass": "secreto1"})["ok"], "ya no puede entrar")


def en_dos(page, p):
    return page.evaluate("p => window.__srv(p, true)", p)


def grupo_en_dos(page, usuario, pw="secreto1"):
    tp = en_dos(page, {"accion": "profe.entrar", "pass": "profe123"})["token"]
    c = en_dos(page, {"accion": "profe.crearCurso", "token": tp, "nombre": "9.º B"})["codigo"]
    r = en_dos(page, {"accion": "registrar", "codigo": c, "grupo": "Rayos", "nombre": "Leo M.", "usuario": usuario, "pass": pw})
    si(r["ok"], "registra en el segundo colegio")
    return c


@prueba
def reconoce_solo_el_colegio(t):
    ctx = t.pc(dos=True); p = t.pestana(ctx); grupo_en_dos(p, "leo")
    p.click("#cuentaChip"); si("Uno" not in p.inner_text("#modalCard") and "Dos" not in p.inner_text("#modalCard"), "no habla de colegios"); p.evaluate("closeModal()")
    entrar_por_ui(p, "leo", "otraclave"); esperar(p, "/incorrectos/.test($('cErr').textContent)", "clave mala"); p.evaluate("closeModal()")
    entrar_por_ui(p, "leo"); esperar(p, dentro("leo") + " && COLEGIO === 'Dos'", "leo es del segundo colegio")
    p.evaluate("window.__pedidos.length = 0; store.done.m1 = true; save(); sincronizar()"); esperar(p, "!cuenta.pendiente", "sube")
    si(set(p.evaluate("window.__pedidos")) == {"subir@2"}, "solo le habla a su colegio")
    p.reload(); esperar(p, dentro("leo") + " && COLEGIO === 'Dos' && SERVIDOR === window.SERVIDOR_2", "al recargar sigue en su colegio")
    p.evaluate("cerrarSesion()"); esperar(p, "!cuenta && COLEGIO === ''", "salió"); p.evaluate("window.__pedidos.length = 0")
    entrar_por_ui(p, "leo"); esperar(p, dentro("leo"), "vuelve a entrar"); si("entrar" not in p.evaluate("window.__pedidos"), "la segunda vez va directo a su colegio")
    p.evaluate("cerrarSesion()"); esperar(p, "!cuenta", "salió"); p.evaluate("window.__sinRed = true")
    entrar_por_ui(p, "leo"); esperar(p, dentro("leo") + " && COLEGIO === 'Dos'", "sin internet también")


@prueba
def crear_grupo_segun_el_codigo(t):
    p = t.pestana(t.pc(dos=True)); c1, _ = curso(p); c2 = grupo_en_dos(p, "leo")
    crear_y_entrar(p, c2, "eva", "Soles", "Eva T."); si(p.evaluate("COLEGIO") == "Dos", "el código dice el colegio")
    q = t.pestana(t.pc(dos=True)); crear_y_entrar(q, c1); si(q.evaluate("COLEGIO") == "Uno", "y el otro también")
    r = t.pestana(t.pc(dos=True)); crear_por_ui(r, "XXX-9999", "iris", "Lunas"); esperar(r, "/código de curso no existe/.test($('cErr').textContent)", "código malo")


@prueba
def mismo_usuario_en_dos_colegios(t):
    p = t.pestana(t.pc(dos=True)); c1, _ = curso(p); grupo_en_dos(p, "ana", "distinta1"); crear_y_entrar(p, c1); p.evaluate("cerrarSesion()"); esperar(p, "!cuenta", "salió")
    entrar_por_ui(p, "ana", "distinta1"); esperar(p, dentro("ana") + " && COLEGIO === 'Dos' && cuenta.grupoNombre === 'Rayos' && !(cuenta.base > 0 && store.done.m1)", "la otra ana entra a lo suyo")
    q = t.pestana(t.pc(dos=True)); grupo_en_dos(q, "sol"); si(srv(q, {"accion": "registrar", "codigo": c1, "grupo": "Mares", "nombre": "Sol R.", "usuario": "sol", "pass": "secreto1"})["ok"], "otra sol")
    entrar_por_ui(q, "sol"); esperar(q, "/De qué colegio/.test($('modalCard').innerText)", "misma clave en los dos: pregunta"); q.click("#modalCard button:has-text('Dos')"); esperar(q, dentro("sol") + " && COLEGIO === 'Dos'", "entra al que dijo")


@prueba
def un_colegio_no_contesta(t):
    p = t.pestana(t.pc(dos=True)); c1, _ = curso(p); grupo_en_dos(p, "leo"); p.evaluate("window.__sinRed2 = true")
    entrar_por_ui(p, "leo"); esperar(p, "/internet/.test($('cErr').textContent)", "avisa de la conexión, no que la clave está mal"); p.evaluate("closeModal()")
    crear_y_entrar(p, c1); si(p.evaluate("COLEGIO") == "Uno", "el otro colegio sigue funcionando")


@prueba
def panel_elige_colegio(t):
    p = t.pestana(t.pc(dos=True)); grupo_en_dos(p, "leo"); p.evaluate("abrirPanel()")
    p.select_option("#ppColegio", "Dos"); p.fill("#ppPass", "profe123"); p.click("#ppBtn"); esperar(p, "/9.º B/.test($('pCursos').innerText)", "cursos del segundo")
    si(p.evaluate("window.__pedidos").count("profe.entrar") == 0, "no manda la contraseña al otro colegio")
    p.reload(); p.evaluate("abrirPanel()"); esperar(p, "/9.º B/.test($('pCursos').innerText)", "al recargar sigue en ese colegio")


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
