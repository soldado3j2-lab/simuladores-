# Crea tu avatar

El alumno arma su personaje en 3D: especie, cuerpo, cara, pelo, sombrero, ropa, extras, pose y fondo. Se entrega `index.html`: un solo archivo, sin internet.
Se entra con el botón «Mi avatar» de la portada.

    npm install          una sola vez (three.js y esbuild)
    node build.mjs       arma index.html
    node prueba.mjs      prueba en navegador, cerca de un minuto. CAPTURAS=carpeta guarda imágenes
    node lamina.mjs salida.png "C.LISTOS.map((x) => x.r)" '{"cols":6}'     lámina para revisar piezas a ojo

| Archivo | Qué hace |
|---|---|
| `src/catalogo.js` | **Lo que se puede escoger**, los colores, las ideas listas y el azar |
| `src/formas.js` | La geometría. Pelo, sombrero y cara se calculan sobre la forma de la cabeza: por eso todo le queda a todas las especies |
| `src/muneco.js` | Arma el muñeco: cuerpo, especies, ropa, zapatos y poses |
| `src/cara.js` | Ojos, boca, cejas, detalles y dibujos de las telas, pintados en un lienzo |
| `src/piezas.js` | Peinados, sombreros y lentes |
| `src/extras.js` | Espalda, objetos de la mano y mascotas |
| `src/escena.js`, `src/iconos.js` | Luces y fondos; íconos |
| `src/cuenta.js` | Dónde se guarda: en la PC o en la cuenta |
| `src/retrato.js` | Miniaturas y fotos |
| `src/premios.js`, `metas.mjs` | Las piezas que se ganan y qué hay que hacer en cada juego |
| `foto.js` | La foto del avatar en el botón de la cuenta de los otros juegos |
| `src/app.js` | La pantalla: panel, miniaturas, deshacer, foto y guardado |

**Agregar una pieza:** una línea en `catalogo.js` y su dibujo, con el mismo id, en el archivo que toca. La prueba la arma con todas las especies.

**Usarlo en otro juego:** `new Muneco(receta)` da `.grupo` (unas 3 unidades de alto, pies en y = 0, mira a +z), `.anima(segundos)` y `.suelta()`.
La receta son solo ids y colores: no guarda nombres, textos ni fotos del alumno. `limpia(receta)` la deja siempre usable.

Si la PC va lenta, el juego quita primero las sombras y después baja la nitidez.

## Con las cuentas

El avatar es de cada estudiante, no del grupo. En el servidor va como una app más (`bajarJuego` y `subirJuego` con juego `avatar`): `{av: {usuario: receta}}`. No hay que cambiar `Codigo.gs`. No tiene `hechas`, así que no cuenta en Cumplimiento.

Al juntar la rama de las cuentas (`comun/cuentas.mjs`):
1. `node avatar/build.mjs`: detecta las cuentas y arma el creador con el botón «Entrar».
2. Poner `avatar/foto.js` en cada juego, una vez y después de su código de cuentas. En la Granja, Kipu y las Fábricas basta `conCuentas` de `comun/cuentas.mjs`: después de `CUENTAS.empieza();` agregar `${leer("../avatar/foto.js")}`. En Code Island y el Taller, al final de su propio código.
3. `node avatar/prueba-cuentas.mjs`: dos PC contra la lógica real del servidor, menos de un minuto. Sin las cuentas en la carpeta avisa que no probó nada.

`foto.js` toma la foto de la PC y, una vez por sesión, mira si cambió abriendo `avatar/?foto` escondido, entre 15 y 45 segundos después de entrar para que la clase no llame al servidor a la vez. Las fotos solo quedan en la PC: al servidor van ids y colores.

## Premios

Casi todo está libre. Seis piezas se ganan, una por cada juego terminado: Isla flotante (Code Island), Hélices de dron (Granja), Ojos de sensor (Taller), Kipu de nudos (Kipu), Fábrica con humo (Fábricas) y Casco de rescate (Equipos de Robots). El avance se lee de lo que cada juego guarda en la PC. Con cuenta, el premio es del grupo y se guarda en el servidor (`pre`).

- Si cambian los niveles de un juego: `node metas.mjs` y después `node build.mjs`. `node metas.mjs --revisa` solo dice si está al día.
- Para otro premio: un tercer dato en la pieza de `catalogo.js`, el juego en `premios.js` y su meta en `metas.mjs`.
- Equipos de Robots todavía no tiene cuentas: con la sesión abierta su premio se gana cuando las tenga (se espera `planta-robots_g_<grupo>`).
