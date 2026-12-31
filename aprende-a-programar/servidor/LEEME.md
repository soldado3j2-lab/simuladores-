# Instalar el servidor de cuentas (una vez por colegio)

Con esto cada alumno tiene **su usuario y su contraseña**, y su **grupo** guarda el progreso en **una hoja de cálculo de tu Google Drive**. Toma unos 10 minutos por colegio. Necesitas tu cuenta de Google (la del colegio o la personal).

> **Dos colegios = dos instalaciones.** Repite los pasos 1 a 3 para cada colegio, con una hoja distinta (por ejemplo «Aprende a programar · datos · Atenas» y «… · Colegio 2»). Cada hoja tiene su propia URL, sus cursos y su contraseña de profesor. Los datos de un colegio nunca se ven en el otro.

## 1. Crear la hoja de cálculo

1. Entra a [drive.google.com](https://drive.google.com) → **Nuevo → Hojas de cálculo de Google**.
2. Ponle de nombre **Aprende a programar · datos · <nombre del colegio>**.

## 2. Pegar el código

1. En la hoja: menú **Extensiones → Apps Script**. Se abre el editor.
2. Borra todo lo que hay en `Código.gs` y pega **todo** el contenido de `servidor/Codigo.gs` de este repositorio.
3. Guarda (💾 o Ctrl+S). Ponle de nombre al proyecto **Aprende a programar · servidor**.

## 3. Publicar como aplicación web

1. En el editor de Apps Script: **Implementar → Nueva implementación**.
2. En el engranaje ⚙️ elige **Aplicación web**.
3. Completa así:
   - Descripción: `servidor`
   - **Ejecutar como: Yo** (tu correo)
   - **Quién tiene acceso: Cualquier persona**
4. **Implementar**. La primera vez Google pide permisos: **Autorizar acceso → tu cuenta → Configuración avanzada → Ir a … (no seguro) → Permitir** (dice «no seguro» porque el script es tuyo y Google no lo revisó). Copia la **URL de la aplicación web**. Termina en `/exec`.
5. Para comprobar que funciona, abre esa URL en el navegador: debe decir «Servidor de «Aprende a programar» funcionando ✔».

> «Cualquier persona» es necesario para que la app de los alumnos pueda conectarse sin cuenta de Google. Nadie puede leer la hoja: solo pueden usar las acciones de la app, y para crear un grupo hace falta el código de un curso abierto.

## 4. Poner las URL en la app

1. Abre `config/servidor.txt` y escribe **una línea por colegio**: el nombre, una barra `|` y la URL.

   ```
   Atenas School | https://script.google.com/macros/s/AAAA…/exec
   Colegio 2 | https://script.google.com/macros/s/BBBB…/exec
   ```

2. Corre `python build.py`. Sale **un archivo por colegio**:
   - `dist/aprende-a-programar-atenas-school.html`
   - `dist/aprende-a-programar-colegio-2.html`

   Cada uno se conecta solo a la hoja de su colegio y muestra el nombre del colegio al entrar. El archivo general `dist/aprende-a-programar.html` queda **sin cuentas** (sirve como invitado). También sale una versión profe por colegio (no se sube a git).
3. En GitHub Pages, comparte con cada colegio el enlace de su archivo.

> Con un solo colegio basta una línea (con o sin nombre): entonces `dist/aprende-a-programar.html` ya trae las cuentas.

## 5. Primer uso (en cada colegio)

1. En la hoja de cálculo, menú **Aprende a programar → 2. Fijar o cambiar la contraseña de profesor** (mínimo 8 caracteres). Hasta que la pongas, nadie puede entrar al panel. Después abre **🧑‍🏫 Panel del profe** y entra con ella.
   - No hay que crear pestañas ni ejecutar nada: la hoja se llena sola.
   - Para cambiarla después (o si la olvidas, o se bloqueó por 10 intentos): el mismo menú.
2. **Crea un curso**, por ejemplo `8.º A`. Te da un código como `8A-K7QM`.
3. En cada grupo, **una persona** toca **👥 Entrar → Crear grupo** y escribe: el código del curso, el nombre del grupo, su nombre (nombre e inicial del apellido), su usuario y su contraseña.
4. Esa persona registra a sus compañeros: **👥 → ＋ Agregar compañero** → nombre, usuario y una **contraseña temporal** (la app sugiere una). Les entrega en un papel su usuario y su contraseña temporal. Máximo 6 por grupo.
5. Cada compañero entra en su computadora con **su usuario y la temporal**; la app le pide elegir **su propia contraseña**. Todos juegan el mismo progreso del grupo y se junta solo.
6. Cuando todos los grupos estén registrados, puedes **cerrar el registro** del curso (🔓 Cerrar registro): nadie crea grupos nuevos ni agrega compañeros con ese código.

## Actualización del 28 de diciembre de 2026: cuentas en todos los juegos

Con este `Codigo.gs`, la Granja, Kipu, las Fábricas y Equipos de Robots también guardan en la nube, con el mismo usuario. Hazlo **en la hoja de cada colegio**:

1. Menú **Aprende a programar → 3. Hacer una copia de seguridad**.
2. **Extensiones → Apps Script**, borra todo, pega el `Codigo.gs` nuevo y guarda (💾).
3. **Implementar → Administrar implementaciones → ✏️ → Versión: Nueva versión → Implementar**. La URL no cambia.
4. Entra a tu panel y abre la pestaña **✅ Cumplimiento**.

Los grupos, usuarios y avances que ya existen se quedan igual. La pestaña **Juegos** se crea sola. Mientras no lo pegues, esos juegos dicen «solo en esta PC» y no pierden nada: suben su avance después.

## Cumplimiento

En **Panel del profe → ✅ Cumplimiento** escoges el juego y qué revisar: sale quién cumplió (✓) y quién no (✗) cada actividad, y se descarga para Excel. Una raya (—) es un grupo que todavía no abre ese juego con su cuenta; en Code Island y el Taller, los grupos que jugaron antes de esta versión salen con raya hasta que vuelvan a entrar una vez.

**Avatar:** cada alumno arma el suyo en «Mi avatar» de la portada; se guarda como una app más (`avatar`) y no cuenta en Cumplimiento.

**Pistas:** si un grupo abre la pista de un ejercicio de las Fábricas, sale un aviso arriba de la pestaña Grupos y un 💡 junto al ejercicio en Cumplimiento. «Ya las vi» lo guarda; se recuerda en esa computadora.

Para quien programa: las actividades de los juegos de afuera están en `src/js/16-catalogo.js`; si cambia un juego, corre `node tools/catalogo.mjs` y `python build.py`.

## Seguridad

- **Contraseñas:** se guardan cifradas con sal; ni en la hoja se pueden leer. Con 10 intentos fallidos la cuenta se bloquea 5 minutos, también la del profesor.
- **Contraseña del profesor:** solo se pone desde la hoja. Antes, en una hoja nueva, quedaba la primera que alguien escribiera en la página.
- **Sesiones:** la del alumno dura 3 días y vive en la pestaña del navegador; «Salir» la cierra también en el servidor. La del profesor dura 12 horas.
- **Entre grupos:** un alumno solo lee y guarda lo de su grupo. Del resto de su curso ve el ranking (nombres y puntos).
- **Lo que no se puede evitar:** el juego corre en la PC del alumno, así que alguien que sepa programar podría mandar un avance falso **de su propio grupo**. Si algo te parece raro, pídele que lo muestre funcionando.
- **Lo que depende de ti:** no compartas la hoja de cálculo; usa una contraseña de profesor larga y distinta en cada colegio; cierra el registro del curso cuando todos tengan grupo; pide solo el nombre y la inicial del apellido.

## Monedas de los Desafíos

En **Panel del profe → 🪙 Monedas** ves qué grupos ganaron cada Desafío y cuáles monedas ya entregaste (toca la moneda para marcarla). Necesita el `Codigo.gs` de diciembre 2026 o más nuevo: si al tocar una moneda sale «Tu servidor tiene el código anterior», pega el código nuevo y publica una **Nueva versión** (abajo). La columna `monedas` de la pestaña Grupos se agrega sola.

## Agregar alumnos desde el panel

En **Panel del profe → Grupos**, cada grupo tiene el botón **«＋ Agregar alumno»** (hasta 6 por grupo). Escribes el nombre y el usuario, y el panel te da una contraseña temporal para entregarle; al entrar, el alumno elige la suya. Funciona aunque el registro del curso esté cerrado. Necesita el `Codigo.gs` del 16 de diciembre de 2026 o más nuevo: si sale «Tu servidor todavía no tiene esta función», pega el código nuevo y publica una **Nueva versión** (abajo).

## Entrega final (diciembre 2026): pega el código nuevo

El `Codigo.gs` de la entrega final trae mejoras para cuando **todo el curso juega a la vez**. Pégalo y publica una **Nueva versión** (abajo):

- **Menos espera:** abrir el mapa, el ranking y las tablas del panel ya no hacen fila; solo esperan turno las acciones que guardan algo.
- **Hojas que no crecen sin fin:** la pestaña **Registro** guarda las últimas 5000 acciones (borra solas las más viejas) y las sesiones vencidas se borran juntas.
- **Copia de seguridad en un clic:** menú **Aprende a programar → 3. Hacer una copia de seguridad** (queda en tu Drive con la fecha). Hazla al terminar cada parcial.
- **Notas en Excel:** en **Panel del profe → Grupos**, el botón **«📥 Descargar notas (Excel)»** baja un archivo con una fila por alumno (misiones de cada isla, estrellas, desafíos, puntos y último acceso). Este botón funciona con cualquier versión del servidor.

## Si cambias el código del servidor

Cuando el repositorio traiga un `Codigo.gs` nuevo, pégalo otra vez y luego:

1. **Implementar → Administrar implementaciones → ✏️ (editar)**.
2. Versión: **Nueva versión** → Implementar.
3. La URL no cambia.

## Cosas para saber

- **No edites a mano** las columnas `sal`, `hash`, `estado…` ni la pestaña Sesiones. Puedes mirar, filtrar y copiar todo lo que quieras.
- **No cambies el formato de las celdas.** Están como «texto sin formato» a propósito.
- **Copia de seguridad:** menú **Aprende a programar → 3. Hacer una copia de seguridad** (o Archivo → Hacer una copia), cuando quieras.
- **Sin internet:** la app funciona igual. Un alumno que ya entró antes en esa computadora puede entrar, y el progreso del grupo se sube cuando vuelve la conexión.
- **Contraseña olvidada:** Panel del profe → fila del grupo → 🔑 junto al nombre del alumno → le das la contraseña temporal y la app le pide una nueva. En el panel, «clave temporal» marca a quien todavía no elige la suya.
- **Integrantes y nombres:** Panel del profe → ✏️ (nombre del grupo o de un alumno) o ✕ (quitar a un alumno). Quien creó el grupo también agrega y quita compañeros desde su botón de cuenta. Si el profe quita a quien creó el grupo, el grupo pasa al integrante más antiguo.
- **Límites de Google (gratis):** alcanzan para un colegio (cada colegio usa su propia hoja). La app sube el progreso como máximo cada 20 segundos y solo si hubo cambios.
- **La página de vista previa en claude.ai no puede conectarse al servidor** (bloquea conexiones externas). Usa el archivo HTML o GitHub Pages.
