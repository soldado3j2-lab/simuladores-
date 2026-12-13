# Diseño: cuentas de alumnos, progreso en la nube y panel del profesor

Fecha: 13 de diciembre de 2026 · Estado: **para aprobar**

## Qué pidió el profesor

- Los alumnos crean su usuario con contraseña y su progreso queda guardado.
- El profesor ve todo en un lugar, arma equipos y ve el progreso por equipo.

Decisiones del profesor (13 de diciembre de 2026):

| Tema | Decisión |
|---|---|
| Dónde se guardan los datos | **Google Sheets** en la cuenta de Google del profesor, con un Apps Script como servidor |
| Quién crea las cuentas | **El alumno se registra** con un **código de curso** que da el profesor |
| Sin internet | **Juega y sube luego**: si ya entró antes en esa PC, juega sin conexión; el progreso se sube cuando vuelve la conexión |
| Equipos | Ver progreso por equipo, **ranking entre equipos** y **jugar en pareja** (las misiones de 2 jugadores cuentan para los dos) |

## Idea general

```
 App (HTML único, en el laboratorio o en GitHub Pages)
   │  progreso en localStorage (como hoy) ──► cola de envío
   │  cuando hay internet: POST https://script.google.com/macros/s/…/exec
   ▼
 Apps Script (código que yo escribo; el profesor lo pega una vez)
   ▼
 Hoja de cálculo «Aprende a programar · datos» del profesor
   pestañas: Cursos · Alumnos · Progreso · Equipos · Sesiones · Registro
```

La app **sigue funcionando sin internet y sin cuenta** (modo invitado, igual que hoy). La cuenta es lo que se agrega encima.

## Lo que ve el alumno

1. **Portada** con un botón arriba a la derecha: «👤 Entrar». Si nadie entró, se juega como **invitado**, igual que ahora.
2. **Entrar**: usuario + contraseña.
3. **Crear cuenta**: código de curso (por ejemplo `8A-2027`), nombre visible (nombre y la inicial del apellido), usuario (letras y números, 3–20) y contraseña (mínimo 6). No se pide correo.
4. Ya dentro, la portada dice «Hola, Ana P. · 8.º A · Equipo Cohetes» y un indicador: ☁️ guardado / ⏳ pendiente de subir / 📴 sin conexión.
5. **Primera vez que entra en una PC con progreso de invitado:** «¿Quieres pasar a tu cuenta las 12 misiones de esta computadora?» Sí o No.
6. **Ranking** (botón en el mapa): posiciones de los equipos de su curso. Cada equipo muestra el **promedio** de misiones por integrante, para que un equipo grande no gane solo por tener más gente.
7. **Jugar en pareja**: en las misiones de 2 jugadores (m7 y m8), la pestaña J2 tiene «Entrar como jugador 2». Cuando ganan, la misión cuenta para los dos. Si el J2 no entra, cuenta solo para el J1, como hoy.
8. «Salir» en el menú del usuario. En el laboratorio, la sesión se cierra sola al cerrar la pestaña, para que el siguiente alumno no juegue con la cuenta del anterior.

## Lo que ve el profesor

**Panel del profe** dentro de la app (en la portada: «🧑‍🏫 Panel»), con la contraseña de profesor:

- **Cursos:** crear un curso, que genera su código, y activarlo o cerrarlo para que no entren más registros.
- **Alumnos de un curso:** tabla con nombre, usuario, equipo, misiones por juego (8.º: 12/24 · Piloto 2/4…), última misión y último acceso. Se puede **restablecer la contraseña** (da una temporal), **mover de curso** y **borrar**.
- **Equipos:** crear, renombrar o borrar equipos dentro de un curso y arrastrar alumnos a cada equipo. Se ve el progreso de cada integrante y el total y el promedio del equipo.
- **Ranking** del curso (el mismo que ve el alumno).
- **Ver el programa de un alumno** en una misión, en modo de solo lectura, para revisar cómo lo resolvió.

Además, la **hoja de cálculo** queda en su Google Drive: puede abrirla, filtrarla o copiarla cuando quiera. Las columnas que tienen datos de la app (`estado`) **no deben editarse a mano**.

## Instalación (una sola vez, la hace el profesor con una guía paso a paso)

1. Crear una hoja de cálculo en blanco en su Google Drive.
2. Extensiones → Apps Script → pegar `servidor/Codigo.gs`, que se entrega en el repositorio.
3. Ejecutar `instalar()` una vez: crea las pestañas y pide la contraseña de profesor.
4. Implementar → Aplicación web → «Ejecutar como: yo» · «Acceso: cualquier persona» → copiar la URL.
5. Pegar la URL en `config/servidor.txt` y correr `python build.py`. La URL queda dentro del HTML, así que cada PC del laboratorio la tiene sin configurar nada.

Esto es gratis. Los límites de Google (unos 20 000 envíos al día y 30 alumnos a la vez) alcanzan para un colegio.

## Detalles técnicos

### Datos en la hoja

| Pestaña | Columnas |
|---|---|
| Cursos | codigo · nombre · activo · creado |
| Alumnos | usuario · nombre · curso · equipo · sal · hash · creado · ultimoAcceso · tempPass |
| Progreso | usuario · actualizado · resumen (misiones por juego) · estado (JSON del `store`, en trozos de 45 000 caracteres por celda) |
| Equipos | curso · equipo · color |
| Sesiones | token · usuario · rol · vence |
| Registro | fecha · usuario · acción (entrar, registrarse, subir; sirve para revisar problemas) |

### Contraseñas y sesiones

- La contraseña viaja por HTTPS y el servidor guarda solo `sha256(sal + contraseña)` repetido 1000 veces, con una sal distinta por alumno. Nadie, ni el profesor, puede leer la contraseña.
- Al entrar, el servidor da un **token** de 30 días que la app usa en cada envío.
- **Para entrar sin internet**, la PC guarda su propio verificador (`sha256` con otra sal local) y el último progreso. Solo sirve en una PC donde ese alumno ya entró antes con internet.
- Para frenar intentos al azar, después de 10 contraseñas erróneas el usuario queda bloqueado 5 minutos.
- Seguridad realista: esto basta para una clase, no para un banco. Un alumno con conocimientos podría inventar progreso desde la consola del navegador. Por eso el panel muestra el **registro** de cuándo se ganó cada misión, para detectar cosas raras.

### Guardar y sincronizar

- Cuentas de alumnos: cada cuenta usa su propia clave `robomisiones_u_<usuario>`. La clave `robomisiones_v1` sigue siendo la del invitado y no cambia, como pide la regla 8 de CLAUDE.md.
- Cada `save()` deja una marca de «pendiente». Cada 20 s, al ganar una misión y al salir, se sube el `store` entero si hay internet.
- **Mezcla de datos** (cuando el alumno jugó en dos PC): las misiones hechas se **suman**; el código de cada misión y «Mi robot» se quedan con la versión más reciente.
- Si el envío falla, se reintenta más tarde. Nunca se pierde lo que está en la PC.

### Ranking y parejas

- Cada misión hecha vale 1 punto y cada jefe vale 3. El puntaje del equipo es el **promedio** por integrante y el empate se resuelve por quién llegó primero.
- Pareja: al ganar con J2 conectado, la app envía «misión X hecha» también para el usuario J2. Para que J2 entre hace falta su contraseña.

### Archivos nuevos

| Archivo | Qué hace |
|---|---|
| `servidor/Codigo.gs` | Apps Script: `doPost` con las acciones `registrar`, `entrar`, `subir`, `bajar`, `ranking`, `profe.*`. La lógica va en funciones puras, sin `SpreadsheetApp`, para poder probarla |
| `servidor/LEEME.md` | guía de instalación con capturas |
| `src/js/16-cuentas.js` | sesión, pantalla de entrar o crear cuenta, cola de envío, mezcla y pareja |
| `src/js/17-panel.js` | panel del profesor |
| `config/servidor.txt` | URL del Apps Script; `build.py` la mete en `const SERVIDOR=…` |
| `tests/probar_servidor.js` | prueba la lógica del servidor en Node con una hoja simulada |
| `tests/probar_cuentas.py` | Playwright con un servidor falso: registro, entrar, sin internet, mezcla, pareja y panel |

### Cambio a la regla 1 de CLAUDE.md

«Funciona sin internet» se mantiene: todo el juego anda sin conexión. La excepción documentada es que **las cuentas usan internet cuando hay**, solo con `script.google.com`.

## Qué queda fuera (para después)

- El torneo en línea, donde cada alumno sube su programa para competir. Reutilizará estas cuentas.
- Iniciar sesión con Google: tus alumnos no tendrían que tener correo de Google.
- Exportar notas al sistema del colegio. Por ahora: copiar desde la hoja.

## Riesgos

- Yo **no puedo probar contra Google de verdad** desde aquí: mi entorno no tiene acceso a `script.google.com`. Pruebo la lógica con una hoja simulada y la app con un servidor falso que responde igual. La primera instalación real conviene hacerla juntos, con tu URL, y probar con 2 o 3 usuarios.
- Apps Script tarda entre 0,5 y 2 s por envío. Por eso todo se guarda primero en la PC y se sube en segundo plano: el juego nunca espera al servidor.
- **Datos de menores:** se guarda solo el nombre visible, el usuario y el curso, sin correo ni foto, en el Drive del profesor. Conviene avisar a la coordinación del colegio.

## Cambio pedido por el profesor (13 de diciembre de 2026): cuentas por equipo

El profesor pidió que el registro sea **por equipo**: cada equipo tiene integrantes y cualquiera de ellos entra con el mismo usuario y contraseña a la misma cuenta.

- La pestaña **Alumnos** desaparece. La pestaña **Equipos** tiene una fila por cuenta: `usuario, equipo, curso, integrantes, sal, hash, …`. Los integrantes van como texto separado por comas (1 a 6 nombres).
- **Crear equipo** (una persona del equipo): código del curso, nombre del equipo (único en el curso), integrantes, usuario y contraseña.
- Varios integrantes pueden estar dentro a la vez en distintas PC; cada uno tiene su sesión. El progreso se junta con la mezcla de siempre (conflicto → mezclar → subir) y, además, al abrir el mapa la app baja lo último del equipo.
- **Ranking:** equipos del curso por puntos (misión 1, jefe 3). Ya no hay promedio.
- Se quitan el **jugador 2** (los dos de la PC son del mismo equipo), la acción `hecha`, la cola `robomisiones_cola` y `profe.asignar` / `profe.equipo` (crear, renombrar o borrar equipos vacíos).
- **Panel:** pestañas Equipos (tabla con integrantes, progreso por juego, puntos y acciones 👀 ✏️ 🔑 🗑 «Mover a…») y Ranking.
