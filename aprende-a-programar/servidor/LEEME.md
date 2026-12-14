# Instalar el servidor de cuentas (una vez por colegio)

Con esto cada alumno tiene **su usuario y su contraseña**, y su **grupo** guarda el progreso en **una hoja de cálculo de tu Google Drive**. Toma unos 10 minutos por colegio. Necesitas tu cuenta de Google (la del colegio o la personal).

> **Dos colegios = dos instalaciones.** Repite los pasos 1 a 4 para cada colegio, con una hoja distinta (por ejemplo «Aprende a programar · datos · Atenas» y «… · Colegio 2»). Cada hoja tiene su propia URL, sus cursos y su contraseña de profesor. Los datos de un colegio nunca se ven en el otro.

## 1. Crear la hoja de cálculo

1. Entra a [drive.google.com](https://drive.google.com) → **Nuevo → Hojas de cálculo de Google**.
2. Ponle de nombre **Aprende a programar · datos · <nombre del colegio>**.

## 2. Pegar el código

1. En la hoja: menú **Extensiones → Apps Script**. Se abre el editor.
2. Borra todo lo que hay en `Código.gs` y pega **todo** el contenido de `servidor/Codigo.gs` de este repositorio.
3. Guarda (💾 o Ctrl+S). Ponle de nombre al proyecto **Aprende a programar · servidor**.

## 3. Crear las pestañas y la contraseña de profesor

1. Vuelve a la pestaña de la hoja de cálculo y **recárgala** (F5). Aparece el menú **Aprende a programar**. Si no aparece, espera unos segundos y recarga de nuevo.
2. **Aprende a programar → 1. Instalar (crear las pestañas)**.
   - La primera vez Google pide permisos: **Continuar → elige tu cuenta → Configuración avanzada → Ir a Aprende a programar (no seguro) → Permitir**.
   - Dice «no seguro» porque el script es tuyo y Google no lo revisó; es normal.
3. **Aprende a programar → 2. Fijar o cambiar la contraseña de profesor**. Elige una de al menos 8 caracteres. Es la que usas para entrar al **Panel del profe**. No se puede ver después: si la olvidas, vuelve a fijar otra con este menú.

### Si no aparece el menú «Aprende a programar» (plan B)

Puedes hacer el paso 3 desde el editor de Apps Script:

1. Al inicio del código está la línea `var CLAVE_PROFE_NUEVA = '';`. Escribe tu contraseña de profesor entre las comillas, por ejemplo `var CLAVE_PROFE_NUEVA = 'MiClave2026';`, y guarda (Ctrl+S).
2. Arriba, al lado de **Depurar**, elige **instalarDesdeEditor** y toca **▶ Ejecutar**. Acepta los permisos igual que arriba.
3. Abajo, en el registro de ejecución, debe decir **«✔ Listo: contraseña de profesor guardada»**.
4. **Borra la contraseña** (deja `''`) y guarda otra vez. La contraseña ya quedó guardada cifrada.

Causas comunes de que no salga el menú: el código no se guardó; el proyecto se creó en script.google.com en vez de **Extensiones → Apps Script** desde la hoja; o hay **varias cuentas de Google abiertas** en el navegador (prueba en una ventana de incógnito con una sola cuenta).

## 4. Publicar como aplicación web

1. En el editor de Apps Script: **Implementar → Nueva implementación**.
2. En el engranaje ⚙️ elige **Aplicación web**.
3. Completa así:
   - Descripción: `servidor`
   - **Ejecutar como: Yo** (tu correo)
   - **Quién tiene acceso: Cualquier persona**
4. **Implementar** → copia la **URL de la aplicación web**. Termina en `/exec`.
5. Para comprobar que funciona, abre esa URL en el navegador: debe decir «Servidor de «Aprende a programar» funcionando ✔».

> «Cualquier persona» es necesario para que la app de los alumnos pueda conectarse sin cuenta de Google. Nadie puede leer la hoja: solo pueden usar las acciones de la app, y para crear un grupo hace falta el código de un curso abierto.

## 5. Poner las URL en la app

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

## 6. Primer uso (en cada colegio)

1. Abre el archivo del colegio → **🧑‍🏫 Panel del profe** → la contraseña de profesor de ese colegio.
2. **Crea un curso**, por ejemplo `8.º A`. Te da un código como `8A-K7QM`.
3. En cada grupo, **una persona** toca **👥 Entrar → Crear grupo** y escribe: el código del curso, el nombre del grupo, su nombre (nombre e inicial del apellido), su usuario y su contraseña.
4. Esa persona registra a sus compañeros: **👥 → ＋ Agregar compañero** → nombre, usuario y una **contraseña temporal** (la app sugiere una). Les entrega en un papel su usuario y su contraseña temporal. Máximo 6 por grupo.
5. Cada compañero entra en su computadora con **su usuario y la temporal**; la app le pide elegir **su propia contraseña**. Todos juegan el mismo progreso del grupo y se junta solo.
6. Cuando todos los grupos estén registrados, puedes **cerrar el registro** del curso (🔓 Cerrar registro): nadie crea grupos nuevos ni agrega compañeros con ese código.

## Si cambias el código del servidor

Cuando el repositorio traiga un `Codigo.gs` nuevo, pégalo otra vez y luego:

1. **Implementar → Administrar implementaciones → ✏️ (editar)**.
2. Versión: **Nueva versión** → Implementar.
3. La URL no cambia.

## Cosas para saber

- **No edites a mano** las columnas `sal`, `hash`, `estado…` ni la pestaña Sesiones. Puedes mirar, filtrar y copiar todo lo que quieras.
- **No cambies el formato de las celdas.** Están como «texto sin formato» a propósito.
- **Copia de seguridad:** Archivo → Hacer una copia, cuando quieras.
- **Sin internet:** la app funciona igual. Un alumno que ya entró antes en esa computadora puede entrar, y el progreso del grupo se sube cuando vuelve la conexión.
- **Contraseña olvidada:** Panel del profe → fila del grupo → 🔑 junto al nombre del alumno → le das la contraseña temporal y la app le pide una nueva. En el panel, «clave temporal» marca a quien todavía no elige la suya.
- **Integrantes y nombres:** Panel del profe → ✏️ (nombre del grupo o de un alumno) o ✕ (quitar a un alumno). Quien creó el grupo también agrega y quita compañeros desde su botón de cuenta. Si el profe quita a quien creó el grupo, el grupo pasa al integrante más antiguo.
- **Límites de Google (gratis):** alcanzan para un colegio (cada colegio usa su propia hoja). La app sube el progreso como máximo cada 20 segundos y solo si hubo cambios.
- **La página de vista previa en claude.ai no puede conectarse al servidor** (bloquea conexiones externas). Usa el archivo HTML o GitHub Pages.
