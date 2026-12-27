# Cuentas de alumnos, sincronización y panel del profesor: plan de trabajo

> **Para agentes:** sub-skill necesaria: superpowers:executing-plans, tarea por tarea. Los pasos usan casillas `- [ ]`.

**Meta:** que los alumnos tengan cuenta con contraseña, que su progreso se guarde en una hoja de Google del profesor (y funcione sin internet), y que el profesor tenga un panel con cursos, alumnos, equipos y ranking.

**Arquitectura:**
- **Servidor:** `servidor/Codigo.gs`, un Apps Script pegado en la hoja del profesor.
  - La lógica (`API`) es JS puro que recibe un adaptador de tablas (`db`) y utilidades (`hash`, `azar`, `ahora`).
  - En Google, el adaptador usa `SpreadsheetApp` y `LockService`. En las pruebas es una tabla en memoria.
- **Cliente:**
  - `src/js/16-cuentas.js`: SHA-256 en JS puro, sesión, cuentas locales, mezcla, cola, sincronización, pareja y ranking.
  - `src/js/17-panel.js`: panel del profesor.
  - `03-almacenamiento.js` pasa a tener `normalizar(s)` y `usarStore(clave)`, para cambiar de store al entrar o salir.
- **Configuración:** `config/servidor.txt` → `build.py` escribe `src/js/00-servidor.js` (`const SERVIDOR=…`).
- **Pruebas de navegador:** inyectan `servidor/Codigo.gs` + un adaptador en memoria y reemplazan `fetch` para la URL de prueba. Así se prueba la lógica real del servidor sin red, y se puede simular «sin internet».

**Diseño que implementa:** `docs/archivo/superpowers/specs/2026-12-13-login-y-panel-design.md` (aprobado el 13 de diciembre de 2026: «dale todo», con el cierre de sesión al cerrar la pestaña).

## Restricciones globales
- **El juego funciona sin internet y sin cuenta.**
  - Si `SERVIDOR` está vacío, no aparece nada de cuentas.
  - Ninguna falla de red rompe el juego ni bloquea la pantalla.
- La clave del invitado sigue siendo `localStorage['robomisiones_v1']`, sin cambiar su forma.
  - Cada cuenta usa `robomisiones_u_<usuario>`, las cuentas locales `robomisiones_cuentas` y la cola `robomisiones_cola`.
  - Todo `localStorage` y `sessionStorage` va dentro de `try/catch`.
- La sesión vive en `sessionStorage` (se cierra al cerrar la pestaña). El token y el verificador para entrar sin internet viven en `robomisiones_cuentas`.
- Nunca se guarda la contraseña: solo `hash`, con 1000 vueltas de SHA-256 y sal.
- Lo que viene del servidor o de otros alumnos se escribe con `textContent` o se escapa con `esc()`.
- Textos en español de Ecuador, tuteando.
- Las suites existentes siguen en verde: `probar_soluciones` (dist y `--src`), `probar_progreso` y `test_assets`. Se suman `node tests/probar_servidor.js` y `python tests/probar_cuentas.py`.

## En qué fijarse al revisar
1. **Invitado intacto:** un alumno sin cuenta ve y guarda exactamente lo mismo que antes, en la misma clave. → tarea 2.
2. **Entrar sin internet** solo funciona en una PC donde ese usuario ya entró, y con la contraseña correcta. → tarea 3.
3. **Mezcla:** las misiones hechas se suman. El código de cada misión y «Mi robot» se quedan con la versión más nueva. Nada se pierde si falla un envío. → tareas 4 y 5.
4. **Pareja:** la misión cuenta para el J2 aunque el J2 no tenga su store cargado. → tarea 6.
5. **Ranking por promedio:** un equipo de 5 no le gana a uno de 2 solo por tener más gente. → tareas 1 y 7.
6. **Un alumno no puede usar acciones de profesor** con su token. → tarea 1.

---

### Tarea 1: lógica del servidor y su prueba en Node

**Archivos:** crear `servidor/Codigo.gs` y `tests/probar_servidor.js`.

**Interfaces:**
- `crearAPI(env)` → `{ atender(pedido) }`.
- `env = {db, hash(s), azar(n), ahora(), lock(fn)}`.
- `db`:
  - `filas(tabla)` → arreglo de objetos;
  - `agregar(tabla, obj)`;
  - `actualizar(tabla, i, obj)`;
  - `borrar(tabla, i)`.
- Tablas: Cursos, Alumnos, Progreso, Equipos, Sesiones y Registro, con las columnas del diseño. Alumnos suma `fallos` y `bloqueoHasta`; Progreso suma `puntos`.
- `atender({accion, ...})` → `{ok:true, ...}` o `{ok:false, error:'texto para el alumno', codigo}`.
- Acciones de alumno:
  - `registrar{codigo,nombre,usuario,pass}`;
  - `entrar{usuario,pass}` → `{token, perfil, estado, actualizado, debeCambiar}`;
  - `cambiarPass{token,nueva}`;
  - `subir{token, estado, resumen, base}` → `{actualizado}`, o `{ok:false, codigo:'conflicto', estado, actualizado}` si `base` es más vieja que lo guardado;
  - `bajar{token}`;
  - `hecha{token, misiones:[{id,juego,valor}]}`;
  - `ranking{token}`.
- Acciones de profesor (`profe.*`, con un token de rol `profe`):
  - `profe.entrar{pass}`, `profe.cursos`, `profe.crearCurso{nombre}`, `profe.activarCurso{codigo,activo}`;
  - `profe.alumnos{curso}`, `profe.alumno{usuario}`, `profe.resetPass{usuario}`, `profe.mover{usuario,curso}`, `profe.borrar{usuario}`;
  - `profe.equipos{curso}`, `profe.equipo{curso,accion:'crear'|'renombrar'|'borrar',equipo,nuevo}`, `profe.asignar{usuario,equipo}`, `profe.ranking{curso}`.
- El estado se guarda en trozos de 45 000 caracteres (columnas `estado`, `estado2`, … hasta 20).

**Pasos:**
- [ ] Escribir `tests/probar_servidor.js`, que carga `Codigo.gs` con `vm`, una base en memoria y `hash` con `crypto`. Casos:
  - código de curso inválido o cerrado;
  - usuario repetido;
  - usuario o contraseña con formato malo;
  - entrar con una contraseña mala;
  - 10 fallos → bloqueo de 5 min, que se vence;
  - token vencido;
  - `subir` con conflicto;
  - `hecha` suma puntos una sola vez;
  - ranking por promedio y empate;
  - un alumno no puede usar `profe.*`;
  - `resetPass` → `debeCambiar` → `cambiarPass`;
  - un estado de 120 000 caracteres va y vuelve igual.
- [ ] Verla fallar porque `Codigo.gs` no existe.
- [ ] Escribir la lógica y llegar a verde.
- [ ] Commit.

### Tarea 2: SHA-256 del cliente, URL del servidor y store intercambiable

**Archivos:**
- Crear: `src/js/16-cuentas.js` (por ahora solo `sha256`, `hashPass` y `esc`) y `config/servidor.txt` (vacío).
- Modificar: `03-almacenamiento.js`, `build.py`, `tools/assets_a_js.py` (escribe también `00-servidor.js`), `index.html` y `tests/probar_progreso.py`.

**Pasos:**
- [ ] Pruebas en `probar_progreso.py`:
  - `sha256('abc')` da el vector conocido;
  - `usarStore('robomisiones_u_ana')` deja el store del invitado intacto en `robomisiones_v1`;
  - volver a `robomisiones_v1` devuelve el progreso del invitado;
  - `normalizar` completa los campos que faltan.
- [ ] RED → escribir → GREEN.
- [ ] `SERVIDOR` sale de `config/servidor.txt`. `00-servidor.js` deja usar `window.SERVIDOR_PRUEBA` solo cuando existe.
- [ ] Commit.

### Tarea 3: entrar, crear cuenta, sesión y entrar sin internet

**Archivos:** `16-cuentas.js`, `index.html` (chip de usuario en la portada), `app.css`, `99-app.js` y `tests/probar_cuentas.py` (nuevo, con el arnés que inyecta el servidor).

**Pasos:**
- [ ] Pruebas:
  - crear cuenta con código → la portada dice «Hola, …»;
  - recargar la pestaña conserva la sesión, pero otra pestaña o un `sessionStorage` nuevo no;
  - sin internet, entra solo un usuario que ya entró antes en esa PC y con su contraseña;
  - una contraseña mala da un mensaje claro;
  - si `SERVIDOR` está vacío, no hay botón «Entrar»;
  - primera entrada con progreso de invitado → pregunta si lo pasa → «Sí» mezcla y no vuelve a preguntar.
- [ ] RED → escribir → GREEN.
- [ ] Commit.

### Tarea 4: mezcla y sincronización

**Pasos:**
- [ ] Pruebas:
  - `mezclar(a,b)`: unión de las misiones hechas, `code` por misión de la más nueva, «Mi robot» de la más nueva y `teacher` queda local;
  - `save()` marca pendiente y `sincronizar()` sube;
  - con el servidor caído queda pendiente y el indicador muestra 📴, y al volver sube;
  - conflicto de otra PC → mezcla y vuelve a subir;
  - token vencido → pide la contraseña sin perder nada;
  - ganar una misión sube enseguida.
- [ ] RED → escribir (temporizador de 20 s, `pagehide` con `sendBeacon` y enganche en `finishLevel`) → GREEN.
- [ ] Commit.

### Tarea 5: cambio de contraseña obligatorio y salir

- [ ] Pruebas:
  - después de `resetPass`, al entrar se pide una contraseña nueva;
  - «Salir» sube lo pendiente, vuelve al invitado y no borra el progreso local de la cuenta.
- [ ] RED → escribir → GREEN.
- [ ] Commit.

### Tarea 6: jugar en pareja

**Archivos:** `05-pantallas.js` (`renderTabs`), `10-motor.js` (`finishLevel`) y `16-cuentas.js`.

- [ ] Pruebas:
  - en m7, la pestaña J2 tiene «Entrar como jugador 2»;
  - al ganar con el J2 conectado, el servidor marca m7 para los dos;
  - sin internet, queda en la cola con el token del J2 y se envía después;
  - salir del nivel desconecta al J2.
- [ ] RED → escribir → GREEN.
- [ ] Commit.

### Tarea 7: ranking para alumnos

- [ ] Pruebas:
  - el botón «🏆 Ranking» del mapa aparece solo con sesión;
  - muestra los equipos del curso ordenados por promedio;
  - los nombres llegan escapados.
- [ ] RED → escribir → GREEN.
- [ ] Commit.

### Tarea 8: panel del profesor

**Archivos:** `src/js/17-panel.js`, `index.html` (pantalla `#panel`) y `app.css`.

- [ ] Pruebas:
  - entrar con la contraseña de profe;
  - crear un curso, que muestra su código;
  - cerrar el curso → registrarse falla;
  - la tabla de alumnos tiene misiones por juego;
  - crear un equipo y asignarle un alumno → el ranking cambia;
  - `resetPass` muestra la contraseña temporal;
  - ver el programa de un alumno (bloques en solo lectura);
  - mover y borrar alumnos, con confirmación.
- [ ] RED → escribir → GREEN.
- [ ] Commit.

### Tarea 9: adaptador de Google, guía de instalación, documentación y cierre

- [ ] `Codigo.gs`:
  - `doPost` y `doGet` («servidor funcionando»);
  - adaptador con `SpreadsheetApp` y `LockService`;
  - `onOpen` con el menú «Aprende a programar → Instalar / Cambiar contraseña de profe»;
  - `instalar()` crea las pestañas con sus encabezados.
- [ ] La prueba en Node revisa que el archivo carga en `vm` sin las variables globales de Google.
- [ ] `servidor/LEEME.md`: la guía paso a paso para el profesor.
- [ ] Documentación:
  - `CLAUDE.md`: regla 1 con la excepción de las cuentas, estructura, cómo probar y pendientes;
  - `docs/ARQUITECTURA.md`: cuentas, stores y archivos nuevos.
- [ ] Todas las suites en verde. Capturas de la portada con sesión, del diálogo de entrar, del ranking y del panel.
- [ ] Commit y push. Revisión final con `code-reviewer.md`.
