# Instalar el servidor de cuentas (una sola vez)

Con esto cada **equipo** puede crear su cuenta y guardar su progreso en **una hoja de cálculo de tu Google Drive**. Toma unos 10 minutos. Necesitas tu cuenta de Google (la del colegio o la personal).

## 1. Crear la hoja de cálculo

1. Entra a [drive.google.com](https://drive.google.com) → **Nuevo → Hojas de cálculo de Google**.
2. Ponle de nombre **Aprende a programar · datos**.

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

## 4. Publicar como aplicación web

1. En el editor de Apps Script: **Implementar → Nueva implementación**.
2. En el engranaje ⚙️ elige **Aplicación web**.
3. Completa así:
   - Descripción: `servidor`
   - **Ejecutar como: Yo** (tu correo)
   - **Quién tiene acceso: Cualquier persona**
4. **Implementar** → copia la **URL de la aplicación web**. Termina en `/exec`.
5. Para comprobar que funciona, abre esa URL en el navegador: debe decir «Servidor de «Aprende a programar» funcionando ✔».

> «Cualquier persona» es necesario para que la app de los alumnos pueda conectarse sin cuenta de Google. Nadie puede leer la hoja: solo pueden usar las acciones de la app, y para crear un equipo hace falta el código de un curso abierto.

## 5. Poner la URL en la app

1. Pega la URL en el archivo `config/servidor.txt`, en una sola línea.
2. Corre `python build.py`.
3. El nuevo `dist/aprende-a-programar.html` ya trae el botón **👥 Entrar con mi equipo** y el enlace **🧑‍🏫 Panel del profe** en la portada.

## 6. Primer uso

1. Abre la app → **🧑‍🏫 Panel del profe** → tu contraseña.
2. **Crea un curso**, por ejemplo `8.º A`. Te da un código como `8A-K7QM`.
3. En cada equipo, **una sola persona** toca **👥 Entrar con mi equipo → Crear equipo** y escribe: el código, el nombre del equipo, los integrantes (hasta 6), un usuario y una contraseña.
4. Los demás integrantes entran en su computadora con **el mismo usuario y contraseña**: todos juegan la misma cuenta y el progreso se junta solo.
5. Cuando todos los equipos estén registrados, puedes **cerrar el registro** del curso (🔓 Cerrar registro) para que nadie más entre con ese código.

## Si cambias el código del servidor

Cuando el repositorio traiga un `Codigo.gs` nuevo, pégalo otra vez y luego:

1. **Implementar → Administrar implementaciones → ✏️ (editar)**.
2. Versión: **Nueva versión** → Implementar.
3. La URL no cambia.

## Cosas para saber

- **No edites a mano** las columnas `sal`, `hash`, `estado…` ni la pestaña Sesiones. Puedes mirar, filtrar y copiar todo lo que quieras.
- **No cambies el formato de las celdas.** Están como «texto sin formato» a propósito.
- **Copia de seguridad:** Archivo → Hacer una copia, cuando quieras.
- **Sin internet:** la app funciona igual. Un equipo que ya entró antes en esa computadora puede entrar, y su progreso se sube cuando vuelve la conexión.
- **Contraseña olvidada:** Panel del profe → fila del equipo → 🔑 → le das la contraseña temporal al equipo y la app les pide una nueva.
- **Cambiar integrantes o el nombre del equipo:** Panel del profe → ✏️. El equipo también puede cambiar sus integrantes desde su botón de cuenta.
- **Límites de Google (gratis):** alcanzan para un colegio. La app sube el progreso como máximo cada 20 segundos y solo si hubo cambios.
- **La página de vista previa en claude.ai no puede conectarse al servidor** (bloquea conexiones externas). Usa el archivo HTML o GitHub Pages.
